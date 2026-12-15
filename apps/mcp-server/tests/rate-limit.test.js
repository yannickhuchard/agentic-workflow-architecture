// Rate limits per client in public mode, the address a client is known by, and the API keys that lift the limits.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { config_from_env, listen } from '../src/http.js';
import { RateLimiter, rate_config_from_env, client_address, address_key, key_hash, new_key, key_index, is_heavy } from '../src/rate-limit.js';
import { RATE_DEFAULTS } from '../src/limits.js';
import { PACKAGE_ROOT } from '../src/sdk.js';
import { read } from './helpers.js';

const PUBLIC = { AWA_MCP_PUBLIC_URL: 'https://awa.example/mcp' };
async function start(t, env = {}) {
    const server = await listen(config_from_env({ AWA_MCP_PORT: '0', ...env }));
    t.after(() => new Promise(resolve => { server.closeAllConnections(); server.close(resolve); }));
    return server;
}
function post(server, body, headers = {}) {
    return new Promise((resolve, reject) => {
        const req = http.request({ host: '127.0.0.1', port: server.address().port, method: 'POST', path: '/mcp', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers } }, res => {
            const parts = []; res.on('data', c => parts.push(c)); res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, text: Buffer.concat(parts).toString('utf8') }));
        });
        req.on('error', reject); req.end(body);
    });
}
const rpc = (method, params = {}, id = 1) => JSON.stringify({ jsonrpc: '2.0', id, method, params });
const list = rpc('tools/list');
const from = (address, extra = {}) => ({ host: 'awa.example', 'x-forwarded-for': address, ...extra });
const fake_req = (xff, remote = '10.0.0.1', headers = {}) => ({ headers: { ...(xff === undefined ? {} : { 'x-forwarded-for': xff }), ...headers }, socket: { remoteAddress: remote } });

test('a bucket holds the burst, refills at the rate, and is forgotten once full again', () => {
    let now = 1_000_000;
    const limiter = new RateLimiter(rate_config_from_env({ AWA_MCP_RATE_PER_MINUTE: '60', AWA_MCP_RATE_BURST: '3' }), { now: () => now });
    const req = fake_req('203.0.113.7');
    for (let i = 0; i < 3; i++) assert.equal(limiter.charge(req, 'request').ok, true, `request ${i + 1} of the burst`);
    const refused = limiter.charge(req, 'request');
    assert.equal(refused.ok, false); assert.equal(refused.retry_after, 1); assert.equal(refused.which, 'request');
    assert.equal(limiter.charge(fake_req('203.0.113.8'), 'request').ok, true, 'another client has its own bucket');
    now += 1000; assert.equal(limiter.charge(req, 'request').ok, true, 'one token a second at 60 a minute');
    assert.equal(limiter.charge(req, 'request').ok, false);
    now += 10_000; for (let i = 0; i < 3; i++) assert.equal(limiter.charge(req, 'request').ok, true, 'refilled, but never beyond the burst');
    assert.equal(limiter.charge(req, 'request').ok, false);
    assert.equal(limiter.buckets.size, 2);
    now += 3000; limiter.sweep();
    assert.equal(limiter.buckets.size, 0, 'full buckets are forgotten: no address is kept longer than a bucket takes to refill');
    limiter.close();
});

test('the number of buckets is bounded', () => {
    let now = 0;
    const limiter = new RateLimiter(rate_config_from_env({}), { now: () => now, max_buckets: 100 });
    for (let i = 0; i < 1000; i++) limiter.charge(fake_req(`198.51.${i >> 8}.${i & 255}`), 'request');
    assert.ok(limiter.buckets.size <= 101, `${limiter.buckets.size} buckets`);
    limiter.close();
});

test('the client address: the entry the outermost trusted proxy wrote, never one the client wrote', () => {
    // Behind Firebase Hosting and Cloud Run: "<client's own entries>, <client written by Hosting>, <Hosting written by Cloud Run>"
    assert.deepEqual(client_address(fake_req('203.0.113.7, 66.249.1.2'), 2), { client: '203.0.113.7', peer: '66.249.1.2' });
    assert.deepEqual(client_address(fake_req('6.6.6.6, 1.1.1.1, 203.0.113.7, 66.249.1.2'), 2), { client: '203.0.113.7', peer: '66.249.1.2' }, 'entries the client sent are not read');
    // Straight to run.app: one entry fewer, written by Cloud Run's front end
    assert.deepEqual(client_address(fake_req('203.0.113.7'), 2), { client: '203.0.113.7' });
    // Straight to run.app with a forged entry: the forged entry is read, but the real address is charged too, as the peer
    assert.deepEqual(client_address(fake_req('6.6.6.6, 203.0.113.7'), 2), { client: '6.6.6.6', peer: '203.0.113.7' });
    // Cloud Run alone: the rightmost entry
    assert.deepEqual(client_address(fake_req('6.6.6.6, 203.0.113.7'), 1), { client: '203.0.113.7' });
    // No trusted proxy, or no header: the socket's address
    assert.deepEqual(client_address(fake_req('6.6.6.6', '192.0.2.1'), 0), { client: '192.0.2.1' });
    assert.deepEqual(client_address(fake_req(undefined, '::ffff:192.0.2.1'), 2), { client: '192.0.2.1' });
    assert.deepEqual(client_address(fake_req('not-an-address, also-not', '192.0.2.1'), 2), { client: '192.0.2.1' }, 'unreadable entries fall back to the socket');
    // Several header lines are one list; ports and brackets are removed; IPv6 counts by its /64
    assert.deepEqual(client_address({ headers: { 'x-forwarded-for': ['6.6.6.6', '203.0.113.7:4711, 66.249.1.2'] }, socket: {} }, 2), { client: '203.0.113.7', peer: '66.249.1.2' });
    assert.equal(address_key('2001:db8:aa:bb:1:2:3:4'), '2001:db8:aa:bb::/64');
    assert.equal(address_key('[2001:db8:aa:bb::9]:443'), '2001:db8:aa:bb::/64');
    assert.equal(address_key('2001:db8::1'), '2001:db8:0:0::/64');
    assert.equal(address_key('2001:0db8:0000:00bb::1'), address_key('2001:db8:0:bb::2'));
    assert.equal(address_key('fe80::1%eth0'), 'fe80:0:0:0::/64');
    for (const bad of ['', 'unknown', '999.1.1.1', '1.2.3', '<script>', '1.2.3.4, 5.6.7.8']) assert.equal(address_key(bad), undefined, bad);
});

test('which calls are heavy: those that run the simulator', () => {
    const call = (name, args = {}) => ({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } });
    for (const name of ['simulate_workflow', 'simulate_journey']) assert.equal(is_heavy(call(name)), true, name);
    for (const name of ['show_journeys', 'show_dashboard', 'show_film', 'show_map', 'make_dossier']) {
        assert.equal(is_heavy(call(name, { journeys: [], workflows: [], events: [] })), true, `${name} with events to simulate`);
        assert.equal(is_heavy(call(name, { use_claims_example: true })), false, `${name} on the example`);
        assert.equal(is_heavy(call(name, { portfolio: {} })), false, `${name} on a portfolio`);
    }
    for (const name of ['get_started', 'validate_document', 'show_workflow', 'load_claims_example', 'make_dossier', 'plan_illustrations']) assert.equal(is_heavy(call(name)), false, name);
    assert.equal(is_heavy(call('show_map', { map: { title: 'A', stages: ['B'], lanes: [] } })), false, 'show_map with a map written by the caller');
    assert.equal(is_heavy({ method: 'tools/list' }), false); assert.equal(is_heavy(null), false);
});

test('the configuration: defaults, refusals, and off on the loopback', () => {
    const local = config_from_env({ AWA_MCP_RATE_LIMIT: 'on' });
    assert.equal(local.rate.enabled, false, 'never on the loopback');
    const open = config_from_env(PUBLIC).rate;
    assert.equal(open.enabled, true);
    assert.deepEqual({ per_minute: open.per_minute, burst: open.burst, heavy_per_minute: open.heavy_per_minute, heavy_burst: open.heavy_burst, key_factor: open.key_factor, peer_factor: open.peer_factor, trusted_proxies: open.trusted_proxies },
        { ...RATE_DEFAULTS });
    assert.equal(config_from_env({ ...PUBLIC, AWA_MCP_RATE_LIMIT: 'off' }).rate.enabled, false);
    assert.throws(() => config_from_env({ ...PUBLIC, AWA_MCP_RATE_LIMIT: 'maybe' }), /on or off/);
    assert.throws(() => config_from_env({ ...PUBLIC, AWA_MCP_RATE_PER_MINUTE: '-1' }), /AWA_MCP_RATE_PER_MINUTE/);
    assert.throws(() => config_from_env({ ...PUBLIC, AWA_MCP_RATE_TRUSTED_PROXIES: 'two' }), /AWA_MCP_RATE_TRUSTED_PROXIES/);
    // A key in clear is refused, and the message does not repeat it
    const key = new_key();
    assert.throws(() => config_from_env({ ...PUBLIC, AWA_MCP_API_KEYS: key }), error => /SHA-256 hashes/.test(error.message) && !error.message.includes(key));
    assert.equal(config_from_env({ ...PUBLIC, AWA_MCP_API_KEYS: ` ${key_hash(key).toUpperCase()} , ${key_hash('other')}` }).rate.key_hashes.length, 2);
});

test('over HTTP: 429 with Retry-After and a JSON-RPC error a client can show; each client has its own budget', async t => {
    const server = await start(t, { ...PUBLIC, AWA_MCP_RATE_BURST: '2', AWA_MCP_RATE_PER_MINUTE: '6', AWA_MCP_RATE_TRUSTED_PROXIES: '2' });
    for (let i = 0; i < 2; i++) assert.equal((await post(server, list, from('203.0.113.7, 66.249.1.2'))).status, 200);
    const refused = await post(server, list, from('203.0.113.7, 66.249.1.3'));
    assert.equal(refused.status, 429);
    assert.equal(refused.headers['retry-after'], '10', 'at 6 a minute, one request every 10 seconds');
    assert.match(refused.headers['content-type'], /application\/json/);
    const body = JSON.parse(refused.text);
    assert.equal(body.jsonrpc, '2.0'); assert.equal(body.error.code, -32029);
    assert.match(body.error.message, /^Too many requests from this client: retry in 10 seconds\./);
    assert.equal(body.error.data.retry_after_seconds, 10);
    // The client's own entries do not make it someone else
    assert.equal((await post(server, list, from('1.2.3.4, 203.0.113.7, 66.249.1.2'))).status, 429, 'a forged leftmost entry changes nothing');
    assert.equal((await post(server, list, from('198.51.100.9, 66.249.1.2'))).status, 200, 'another client is served');
    assert.equal((await post(server, list, { host: 'awa.example' })).status, 200, 'without the header, the socket address is the client: here the loopback, a new one');
});

test('over HTTP: calls that run the simulator draw on a stricter budget', async t => {
    const server = await start(t, { ...PUBLIC, AWA_MCP_RATE_HEAVY_BURST: '1', AWA_MCP_RATE_HEAVY_PER_MINUTE: '2', AWA_MCP_RATE_TRUSTED_PROXIES: '2' });
    const simulate = id => rpc('tools/call', { name: 'simulate_workflow', arguments: { workflow: read('examples/order-processing/order-processing.awa.json'), simulated_outputs: read('examples/order-processing/simulation.json') } }, id);
    const me = from('203.0.113.7, 66.249.1.2');
    // A first simulation by another client starts the simulator, so that the time between the two calls below is
    // mostly that of one simulation. Retry-After counts down from 30 seconds while it runs: a busy machine, or a
    // worker still loading the SDK (src/isolation.js), can take a second of it
    assert.equal((await post(server, simulate(0), from('198.51.100.9, 66.249.1.3'))).status, 200);
    const first = await post(server, simulate(1), me);
    assert.equal(first.status, 200); assert.equal(JSON.parse(first.text).result.structuredContent.status, 'completed');
    const second = await post(server, simulate('call-2'), me);
    assert.equal(second.status, 429); assert.ok(['29', '30'].includes(second.headers['retry-after']), `Retry-After: ${second.headers['retry-after']}`);
    const body = JSON.parse(second.text);
    assert.equal(body.id, 'call-2', 'the error answers the call it refuses');
    assert.match(body.error.message, /^Too many simulations from this client/); assert.equal(body.error.data.limit, 'heavy');
    assert.equal((await post(server, list, me)).status, 200, 'the other requests are still served');
    const example = rpc('tools/call', { name: 'show_dashboard', arguments: { use_claims_example: true } });
    assert.equal((await post(server, example, me)).status, 200, 'a view of the example runs no simulation');
});

test('over HTTP: a forwarding address gets a wider budget of its own, so forged entries buy little', async t => {
    // Straight to run.app, with a different forged entry each time: each looks like a new client, but the address Cloud Run saw is charged too
    // One request a minute: no token comes back while the test runs, however slow the machine
    const server = await start(t, { ...PUBLIC, AWA_MCP_RATE_BURST: '2', AWA_MCP_RATE_PER_MINUTE: '1', AWA_MCP_RATE_PEER_FACTOR: '2', AWA_MCP_RATE_TRUSTED_PROXIES: '2' });
    const statuses = [];
    for (let i = 0; i < 6; i++) statuses.push((await post(server, list, from(`10.9.9.${i}, 203.0.113.7`))).status);
    assert.deepEqual(statuses, [200, 200, 200, 200, 429, 429]);
});

test('on the loopback nothing is limited', async t => {
    const server = await start(t, { AWA_MCP_RATE_BURST: '1', AWA_MCP_RATE_LIMIT: 'on' });
    for (let i = 0; i < 30; i++) assert.equal((await post(server, list, { 'x-forwarded-for': '203.0.113.7' })).status, 200, `request ${i + 1}`);
});

test('API keys: a key whose hash is configured lifts the budget; a wrong key or none keeps the anonymous one; nothing is logged', async t => {
    const key = new_key(), other = new_key(), hash = key_hash(key);
    const written = [];
    const originals = { out: process.stdout.write, err: process.stderr.write, log: console.log, error: console.error, warn: console.warn, info: console.info };
    process.stdout.write = function (chunk, ...rest) { written.push(String(chunk)); return originals.out.call(this, chunk, ...rest); };
    process.stderr.write = function (chunk, ...rest) { written.push(String(chunk)); return originals.err.call(this, chunk, ...rest); };
    for (const name of ['log', 'error', 'warn', 'info']) console[name] = (...args) => { written.push(args.join(' ')); };
    t.after(() => { process.stdout.write = originals.out; process.stderr.write = originals.err; for (const name of ['log', 'error', 'warn', 'info']) console[name] = originals[name]; });

    // One request a minute (five with the key): no token comes back while the test runs, however slow the machine
    const server = await start(t, { ...PUBLIC, AWA_MCP_RATE_BURST: '2', AWA_MCP_RATE_PER_MINUTE: '1', AWA_MCP_RATE_KEY_FACTOR: '5', AWA_MCP_RATE_PEER_FACTOR: '0', AWA_MCP_RATE_TRUSTED_PROXIES: '2', AWA_MCP_API_KEYS: `${key_hash('someone else')},${hash}` });
    const answers = async headers => { const statuses = []; for (let i = 0; i < 12; i++) statuses.push((await post(server, list, headers)).status); return statuses; };
    const keyed = await answers(from('203.0.113.7, 66.249.1.2', { authorization: `Bearer ${key}` }));
    assert.deepEqual(keyed, [...Array(10).fill(200), 429, 429], 'five times the burst of 2');
    assert.deepEqual(await answers(from('198.51.100.1, 66.249.1.2', { authorization: `Bearer ${other}` })), [200, 200, ...Array(10).fill(429)], 'a wrong key is anonymous');
    assert.deepEqual(await answers(from('198.51.100.2, 66.249.1.2', { authorization: `Basic ${Buffer.from(`u:${key}`).toString('base64')}` })), [200, 200, ...Array(10).fill(429)], 'only a bearer key counts');
    assert.deepEqual(await answers(from('198.51.100.3, 66.249.1.2')), [200, 200, ...Array(10).fill(429)], 'no key: the public server stays usable, within the anonymous budget');
    // The key's budget follows the key, not the address
    assert.equal((await post(server, list, from('192.0.2.50, 66.249.1.2', { authorization: `Bearer ${key}` }))).status, 429);
    const all = written.join('\n');
    for (const secret of [key, other, hash]) assert.ok(!all.includes(secret), 'neither a key nor its hash is written anywhere');
    assert.equal(key_index(fake_req(undefined, '1.1.1.1', { authorization: `bearer ${key}` }), [Buffer.from(hash, 'hex')]), 0, 'the scheme is read without regard to case');
});

test('npm run key:new prints a key and the hash of that key', () => {
    const out = execFileSync(process.execPath, [path.join(PACKAGE_ROOT, 'scripts/new-key.mjs')], { encoding: 'utf8' });
    const key = /^\s+(awa_[A-Za-z0-9_-]{43})$/m.exec(out)?.[1], hash = /^\s+([0-9a-f]{64})$/m.exec(out)?.[1];
    assert.ok(key && hash, out); assert.equal(key_hash(key), hash);
    assert.notEqual(execFileSync(process.execPath, [path.join(PACKAGE_ROOT, 'scripts/new-key.mjs')], { encoding: 'utf8' }), out, 'a new key each time');
});
