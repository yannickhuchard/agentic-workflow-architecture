// Rate limiting per client, and the optional API keys that lift a client to a higher budget.
//
// Public mode only: on the loopback the server serves one person and nothing is limited.
// Each instance keeps its own buckets in memory (the service is stateless), so the ceiling
// across a deployment is the limit times the number of instances.
//
// A client is known by the address the outermost trusted proxy saw. Behind Firebase Hosting
// and Cloud Run, X-Forwarded-For reads "<entries the client sent>, <client>, <Hosting>":
// Hosting writes the client's address, then Cloud Run's front end appends the address of
// Hosting, which reached it. With AWA_MCP_RATE_TRUSTED_PROXIES=2 the server reads the second
// entry from the right: the one Hosting wrote. Entries further left are what the client sent
// and are never read. A request that reaches the run.app address directly has one entry fewer;
// the server then reads the leftmost one, which Cloud Run's front end wrote. A client that
// calls run.app directly and adds an entry of its own is still charged by the address that
// Cloud Run's front end saw (the peer budget below), so a forged entry buys little.
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import net from 'node:net';
import { RATE_DEFAULTS } from './limits.js';

const HASH = /^[0-9a-f]{64}$/;
const number = (env, name, fallback, min, max) => {
    if (env[name] === undefined || env[name] === '') return fallback;
    const value = Number(env[name]);
    if (!Number.isFinite(value) || value < min || value > max) throw new Error(`${name} must be a number between ${min} and ${max}.`);
    return value;
};

/** SHA-256 of a key, as AWA_MCP_API_KEYS holds it */
export const key_hash = key => createHash('sha256').update(String(key), 'utf8').digest('hex');
/** A new API key: 32 random bytes, base64url, with a prefix that says what it is */
export const new_key = () => `awa_${randomBytes(32).toString('base64url')}`;

/**
 * The rate-limit settings, from the environment. Rate limiting applies in public mode only.
 *
 *   AWA_MCP_RATE_LIMIT              on | off. Default on in public mode; always off on the loopback.
 *   AWA_MCP_RATE_PER_MINUTE         requests a minute per client. Default 60.
 *   AWA_MCP_RATE_BURST              requests a client may send at once before the rate applies. Default 20.
 *   AWA_MCP_RATE_HEAVY_PER_MINUTE   calls a minute per client to the tools that run a simulation. Default 20.
 *   AWA_MCP_RATE_HEAVY_BURST        their burst. Default 10.
 *   AWA_MCP_RATE_KEY_FACTOR         how many times the anonymous budget a client with an API key gets. Default 10.
 *   AWA_MCP_RATE_PEER_FACTOR        how many times the anonymous budget one forwarding address gets. Default 10; 0 turns it off.
 *   AWA_MCP_RATE_TRUSTED_PROXIES    proxies in front of the server that append to X-Forwarded-For. Default 1
 *                                   (Cloud Run's front end); 2 behind Firebase Hosting; 0 reads the socket address.
 *   AWA_MCP_API_KEYS                comma-separated SHA-256 hashes (hex) of the API keys. Never the keys themselves.
 */
export function rate_config_from_env(env = process.env, mode = 'public') {
    const switch_ = (env.AWA_MCP_RATE_LIMIT || 'on').toLowerCase();
    if (!['on', 'off'].includes(switch_)) throw new Error('AWA_MCP_RATE_LIMIT must be on or off.');
    const hashes = (env.AWA_MCP_API_KEYS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    for (const hash of hashes) if (!HASH.test(hash)) throw new Error('AWA_MCP_API_KEYS takes the SHA-256 hashes of the keys (64 hexadecimal characters each), never the keys. "npm run key:new" prints a key and its hash.');
    return {
        enabled: mode === 'public' && switch_ === 'on',
        per_minute: number(env, 'AWA_MCP_RATE_PER_MINUTE', RATE_DEFAULTS.per_minute, 1, 100_000),
        burst: number(env, 'AWA_MCP_RATE_BURST', RATE_DEFAULTS.burst, 1, 100_000),
        heavy_per_minute: number(env, 'AWA_MCP_RATE_HEAVY_PER_MINUTE', RATE_DEFAULTS.heavy_per_minute, 1, 100_000),
        heavy_burst: number(env, 'AWA_MCP_RATE_HEAVY_BURST', RATE_DEFAULTS.heavy_burst, 1, 100_000),
        key_factor: number(env, 'AWA_MCP_RATE_KEY_FACTOR', RATE_DEFAULTS.key_factor, 1, 1000),
        peer_factor: number(env, 'AWA_MCP_RATE_PEER_FACTOR', RATE_DEFAULTS.peer_factor, 0, 1000),
        trusted_proxies: number(env, 'AWA_MCP_RATE_TRUSTED_PROXIES', RATE_DEFAULTS.trusted_proxies, 0, 8),
        key_hashes: hashes.map(h => Buffer.from(h, 'hex')),
    };
}

/** An address as a bucket name: IPv4 as is, IPv4-mapped IPv6 as IPv4, IPv6 by its /64 (one subscriber holds a whole /64) */
export function address_key(text) {
    let value = String(text || '').trim();
    if (value.startsWith('[')) value = value.slice(1, value.indexOf(']') > 0 ? value.indexOf(']') : undefined);
    else if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(value)) value = value.replace(/:\d+$/, '');
    value = value.replace(/%.*$/, '');
    if (/^::ffff:\d{1,3}(\.\d{1,3}){3}$/i.test(value)) value = value.slice(7);
    if (net.isIPv4(value)) return value;
    if (!net.isIPv6(value)) return undefined;
    const [head, tail = ''] = value.toLowerCase().split('::');
    const left = head ? head.split(':') : [], right = value.includes('::') && tail ? tail.split(':') : [];
    const groups = value.includes('::') ? [...left, ...Array(8 - left.length - right.length).fill('0'), ...right] : left;
    return `${groups.slice(0, 4).map(g => g.replace(/^0+(?=.)/, '')).join(':')}::/64`;
}

/**
 * Who sent a request: { client, peer }. client is the address the outermost trusted proxy saw;
 * peer the address the nearest proxy saw (undefined when it is the same entry).
 * With no trusted proxy, or no X-Forwarded-For, the socket's address is used.
 */
export function client_address(req, trusted_proxies) {
    const socket = address_key(req.socket?.remoteAddress) || 'unknown';
    if (!trusted_proxies) return { client: socket };
    const header = req.headers['x-forwarded-for'];
    const entries = (Array.isArray(header) ? header.join(',') : String(header || '')).split(',').map(s => s.trim()).filter(Boolean);
    if (!entries.length) return { client: socket };
    // The rightmost entries were written by the trusted proxies. A request that skipped one has fewer: read the leftmost then.
    const index = Math.max(0, entries.length - trusted_proxies);
    const client = address_key(entries[index]), peer = address_key(entries[entries.length - 1]);
    if (!peer) return { client: socket };
    return { client: client || peer, ...(index !== entries.length - 1 && client && client !== peer ? { peer } : {}) };
}

/** Which API key a request carries, by its position in AWA_MCP_API_KEYS, or -1. Every hash is compared, in constant time */
export function key_index(req, hashes) {
    if (!hashes.length) return -1;
    const match = /^Bearer\s+(\S{1,512})$/i.exec(String(req.headers.authorization || ''));
    if (!match) return -1;
    const presented = createHash('sha256').update(match[1], 'utf8').digest();
    let found = -1;
    for (let i = 0; i < hashes.length; i++) if (timingSafeEqual(presented, hashes[i]) && found < 0) found = i;
    return found;
}

/** Calls that run the simulator: they cost about ten times what the other tools do (README.md, Rate limits) */
const SIMULATORS = new Set(['simulate_workflow', 'simulate_journey']);
const PLAYS = new Set(['show_journeys', 'show_dashboard', 'show_film', 'show_map', 'make_dossier']);
export function is_heavy(message) {
    if (!message || message.method !== 'tools/call') return false;
    const name = message.params?.name, args = message.params?.arguments;
    if (SIMULATORS.has(name)) return true;
    return PLAYS.has(name) && !!args && typeof args === 'object' && ('journeys' in args || 'workflows' in args || 'events' in args);
}

/**
 * Token buckets in memory. A bucket is forgotten once it has filled up again: then it holds
 * nothing a new one would not. So an address is kept for at most the time a bucket takes to refill.
 */
export class RateLimiter {
    constructor(config, { now = () => Date.now(), max_buckets = 50_000 } = {}) {
        this.config = config; this.now = now; this.max_buckets = max_buckets;
        this.buckets = new Map();
        this.sweeper = setInterval(() => this.sweep(), 10_000); this.sweeper.unref?.();
    }
    close() { clearInterval(this.sweeper); }

    /** Budgets of one client: anonymous, or lifted by an API key */
    budget(kind, factor = 1) {
        const c = this.config;
        return kind === 'heavy' ? { rate: c.heavy_per_minute * factor / 60_000, burst: c.heavy_burst * factor } : { rate: c.per_minute * factor / 60_000, burst: c.burst * factor };
    }

    /** Take one token from each bucket named, or none: { ok } or { ok: false, retry_after (seconds), which } */
    take(entries) {
        const now = this.now(), state = [];
        for (const { name, rate, burst } of entries) {
            const held = this.buckets.get(name);
            const tokens = held ? Math.min(burst, held.tokens + (now - held.at) * rate) : burst;
            state.push({ name, rate, burst, tokens });
        }
        const short = state.filter(s => s.tokens < 1);
        if (short.length) {
            const wait = Math.max(...short.map(s => (1 - s.tokens) / s.rate));
            return { ok: false, retry_after: Math.max(1, Math.ceil(wait / 1000)), which: short[0].name.split(':')[0] };
        }
        for (const s of state) {
            this.buckets.delete(s.name);
            this.buckets.set(s.name, { tokens: s.tokens - 1, at: now, full_at: now + (s.burst - s.tokens + 1) / s.rate });
        }
        if (this.buckets.size > this.max_buckets) this.sweep(now);
        return { ok: true };
    }

    /** Forget the buckets that are full again; if still too many, the ones touched longest ago */
    sweep(now = this.now()) {
        for (const [name, bucket] of this.buckets) if (bucket.full_at <= now) this.buckets.delete(name);
        for (const name of this.buckets.keys()) { if (this.buckets.size <= this.max_buckets) break; this.buckets.delete(name); }
    }

    /**
     * Charge one request. kind is 'request' (every POST /mcp) or 'heavy' (a call that runs the simulator).
     * A client with an API key is charged by its key, not its address.
     */
    charge(req, kind) {
        const c = this.config, key = key_index(req, c.key_hashes);
        const { client, peer } = client_address(req, c.trusted_proxies);
        const entries = [];
        if (key >= 0) entries.push({ name: `${kind}:key:${key}`, ...this.budget(kind, c.key_factor) });
        else entries.push({ name: `${kind}:ip:${client}`, ...this.budget(kind) });
        if (peer && c.peer_factor > 0) entries.push({ name: `${kind}:peer:${peer}`, ...this.budget(kind, c.peer_factor) });
        return { ...this.take(entries), keyed: key >= 0 };
    }
}
