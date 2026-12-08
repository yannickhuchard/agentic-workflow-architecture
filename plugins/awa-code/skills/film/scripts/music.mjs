#!/usr/bin/env node
// Background music for a film made on this computer: finds a track in a public music bank whose licence allows it to
// be put under a video, downloads it with its credit, and film.mjs --music lays it under the film.
//
//   node music.mjs search --query "<mood words>" [--seconds 150] [--limit 10] [--json]
//   node music.mjs fetch --id <Openverse id> --out <folder>
//
// search asks Openverse (https://openverse.org, the Creative Commons search engine; no key, no account) for music and
// lists the tracks a film may use: CC0, the Public Domain Mark and CC BY, any version. NonCommercial and NoDerivatives
// are left out, and so is ShareAlike: a soundtrack synchronised with a video is an adaptation, so CC BY-SA would put
// the whole film under the same licence. With --seconds, tracks at least that long come first.
// fetch downloads that one track into the folder and writes music.json beside it: its title, its creator, its licence
// and the licence's address, its source page, the credit to show (title, author, source, licence), the file's SHA-256
// and its length. It refuses a track whose licence is not one of the three. Then:
//
//   node film.mjs --file portfolio.json --music <folder>
//
// The requests carry the words searched for and the track's id, nothing else: no name, no record, no address of this
// computer beyond what any request shows. Needs Node.js 18 or later; ffprobe (with ffmpeg) is used when it is there
// to read the track's real length.

import { spawnSync } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const API = 'https://api.openverse.org/v1/audio/';
const AGENT = 'awa-film/1 (+https://agentic-workflow-architecture.web.app)';
const MAX_BYTES = 60e6;                                       // a track of a few minutes is a few MB
const AUDIO = /\.(mp3|ogg|oga|opus|flac|wav|m4a|aac)$/i;
const USAGE = `Usage:
  node music.mjs search --query "<mood words>" [--seconds 150] [--limit 10] [--json]
  node music.mjs fetch --id <Openverse id> --out <folder>`;

/** The licences a film may carry without being shared under them: Openverse's codes, with their names and addresses */
export const LICENCES = {
    cc0: { name: () => 'CC0 1.0', url: () => 'https://creativecommons.org/publicdomain/zero/1.0/', at: /^https:\/\/creativecommons\.org\/publicdomain\/zero\// },
    pdm: { name: () => 'Public Domain Mark 1.0', url: () => 'https://creativecommons.org/publicdomain/mark/1.0/', at: /^https:\/\/creativecommons\.org\/publicdomain\/mark\// },
    by: { name: v => `CC BY ${v || '4.0'}`, url: v => `https://creativecommons.org/licenses/by/${v || '4.0'}/`, at: /^https:\/\/creativecommons\.org\/licenses\/by\/[\d.]+\/?$/ },
};

/** Whether a track's licence allows it under a film: why not, or null when it does */
export function refusal(track) {
    const code = String(track && track.license || '').toLowerCase();
    if (LICENCES[code]) return null;
    const why = [];
    if (/nc/.test(code)) why.push('NonCommercial: the film could not be used in business');
    if (/nd/.test(code)) why.push('NoDerivatives: a track laid under a film is an adaptation');
    if (/sa/.test(code)) why.push('ShareAlike: the whole film would have to be shared under the same licence');
    if (/sampling/.test(code)) why.push('a Sampling licence allows only samples to be taken');
    return `its licence is ${code ? code.toUpperCase() : 'unknown'}${why.length ? ` (${why.join('; ')})` : ''}; only CC0, the Public Domain Mark and CC BY are allowed`;
}

/** The licence's name and address, as the credit gives them */
export function licence(track) {
    const L = LICENCES[String(track.license).toLowerCase()];
    // The address Openverse gives, when it is Creative Commons' own page of that licence; else the one made here
    const given = typeof track.license_url === 'string' && L.at.test(track.license_url) ? track.license_url : null;
    return { name: L.name(track.license_version), url: given || L.url(track.license_version) };
}

/** The credit, in the form Creative Commons recommends: title, author, source, licence */
export function attribution(track) {
    const L = licence(track), title = `"${String(track.title || 'Untitled').trim()}"`;
    const by = track.creator ? ` by ${String(track.creator).trim()}` : '';
    const source = track.foreign_landing_url ? ` (${track.foreign_landing_url})` : '';
    const code = String(track.license).toLowerCase();
    if (code === 'cc0') return `${title}${by}${source}, dedicated to the public domain under ${L.name} (${L.url}).`;
    if (code === 'pdm') return `${title}${by}${source}, marked with the ${L.name} (${L.url}).`;
    return `${title}${by}${source}, licensed under ${L.name} (${L.url}).`;
}

/** Tracks a film may use, the long enough first when the film's length is given, at most limit */
export function candidates(results, { seconds, limit = 10 } = {}) {
    const allowed = (results || []).filter(t => t && t.id && !refusal(t) && !t.mature && typeof t.url === 'string');
    const s = Number(seconds) > 0 ? Number(seconds) * 1000 : 0;
    const long = s ? allowed.filter(t => t.duration >= s) : allowed;
    const short = s ? allowed.filter(t => !(t.duration >= s)).sort((a, b) => (b.duration || 0) - (a.duration || 0)) : [];
    return [...long, ...short].slice(0, Math.max(1, Math.min(20, Number(limit) || 10))).map(t => ({
        id: t.id, title: t.title, creator: t.creator || null, license: licence(t).name, license_url: licence(t).url,
        duration_s: t.duration ? Math.round(t.duration / 1000) : null, long_enough: s ? t.duration >= s : undefined,
        source_page: t.foreign_landing_url || null, provider: t.provider || t.source || null, genres: t.genres || [],
    }));
}

async function ask(url, fetcher) {
    const answer = await fetcher(url, { headers: { 'user-agent': AGENT, accept: 'application/json' } });
    if (!answer.ok) throw new Error(`Openverse answered ${answer.status} to ${url}.`);
    return answer.json();
}

/**
 * Searches Openverse for music whose licence allows it under a film. Openverse wants every word to match, so when the
 * words together find too few tracks, each word is searched alone (at most four), the tracks of the whole phrase first
 */
export async function search({ query, seconds, limit = 10, fetcher = globalThis.fetch } = {}) {
    if (!query || typeof query !== 'string' || !query.trim()) throw new Error('--query: a few words that say the mood, such as "calm piano" or "hopeful ambient".');
    const phrase = query.trim().replace(/\s+/g, ' ').slice(0, 200), words = phrase.split(' ');
    const found = [], asked = [], want = Math.max(1, Math.min(20, Number(limit) || 10));
    for (const q of [phrase, ...(words.length > 1 ? words.slice(0, 4) : [])]) {
        const params = new URLSearchParams({ q, category: 'music', license: Object.keys(LICENCES).join(','), page_size: '20', mature: 'false' });
        const answer = await ask(`${API}?${params}`, fetcher);
        asked.push(q);
        for (const t of answer.results || []) if (t && !found.some(x => x.id === t.id)) found.push(t);
        if (candidates(found, { seconds, limit: want }).filter(t => t.long_enough !== false).length >= want) break;
    }
    return { asked, tracks: candidates(found, { seconds, limit: want }) };
}

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EXT = { mp32: 'mp3', mp3: 'mp3', mpeg: 'mp3', ogg: 'ogg', oga: 'ogg', opus: 'opus', flac: 'flac', wav: 'wav', x_wav: 'wav', m4a: 'm4a', mp4: 'm4a', aac: 'aac' };
const slug = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'track';

/** The length of an audio file in seconds by ffprobe, null without it; false when ffprobe finds no sound in it */
function probe(file) {
    const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=codec_type:format=duration', '-of', 'json', file], { encoding: 'utf8' });
    if (r.error) return null;
    try {
        const j = JSON.parse(r.stdout);
        if (!(j.streams || []).some(s => s.codec_type === 'audio')) return false;
        return Math.round(Number(j.format.duration) * 10) / 10 || null;
    } catch { return false; }
}

/** Downloads one track into the folder and writes music.json; refuses a licence a film may not carry */
export async function fetch_track({ id, out, fetcher = globalThis.fetch, today = new Date().toISOString().slice(0, 10) } = {}) {
    if (!ID.test(String(id || ''))) throw new Error('--id is the id of an Openverse track, as search lists it (such as 5f7af4b0-3629-4345-83ae-9ca5bca2e9d9).');
    if (!out || typeof out !== 'string') throw new Error('--out is the folder to write the track and music.json into.');
    const track = await ask(`${API}${id.toLowerCase()}/`, fetcher);
    const no = refusal(track);
    if (no) throw new Error(`Refused: "${track.title}" cannot go under a film: ${no}.`);
    if (track.mature) throw new Error(`Refused: "${track.title}" is marked as mature content.`);
    if (typeof track.url !== 'string' || !/^https:\/\//.test(track.url)) throw new Error(`"${track.title}" has no https address to download.`);

    const answer = await fetcher(track.url, { headers: { 'user-agent': AGENT } });
    if (!answer.ok) throw new Error(`The track's host answered ${answer.status} to ${track.url}.`);
    const type = String(answer.headers.get('content-type') || '').toLowerCase();
    if (/text\/html|application\/json/.test(type)) throw new Error(`${track.url} answered ${type}, not a sound file.`);
    const size = Number(answer.headers.get('content-length'));
    if (size > MAX_BYTES) throw new Error(`The track is ${(size / 1e6).toFixed(0)} MB; a film's music is at most ${MAX_BYTES / 1e6} MB.`);
    const buf = Buffer.from(await answer.arrayBuffer());
    if (buf.length > MAX_BYTES) throw new Error(`The track is ${(buf.length / 1e6).toFixed(0)} MB; a film's music is at most ${MAX_BYTES / 1e6} MB.`);
    if (!buf.length) throw new Error(`${track.url} answered an empty file.`);

    const ext = EXT[String(track.filetype || '').toLowerCase().replace(/[^a-z0-9]/g, '_')] || EXT[(type.split('/')[1] || '').split(';')[0].trim().replace(/[^a-z0-9]/g, '_')] || 'mp3';
    fs.mkdirSync(out, { recursive: true });
    const file = `${slug(track.title)}.${ext}`;
    fs.writeFileSync(path.join(out, file), buf);
    const seconds = probe(path.join(out, file));
    if (seconds === false) { fs.rmSync(path.join(out, file)); throw new Error(`${track.url} is not a sound file ffprobe can read; nothing was kept.`); }

    const L = licence(track);
    const manifest = {
        awa_music: 1,
        id: track.id,
        title: track.title || 'Untitled',
        creator: track.creator || null,
        ...(track.creator_url ? { creator_url: track.creator_url } : {}),
        license: String(track.license).toLowerCase(),
        license_version: track.license_version || null,
        license_name: L.name,
        license_url: L.url,
        source_page: track.foreign_landing_url || null,
        provider: track.provider || track.source || null,
        attribution: attribution(track),
        file,
        bytes: buf.length,
        sha256: crypto.createHash('sha256').update(buf).digest('hex'),
        duration_s: seconds || (track.duration ? Math.round(track.duration / 1000) : null),
        found_with: 'Openverse (https://openverse.org)',
        openverse: track.detail_url || `${API}${track.id}/`,
        fetched: today,
    };
    fs.writeFileSync(path.join(out, 'music.json'), JSON.stringify(manifest, null, 2) + '\n');
    return manifest;
}

/** A music folder, checked: music.json, a licence a film may carry, a credit, and the file its SHA-256 names */
export function read_music(folder) {
    const where = path.join(folder, 'music.json');
    if (!fs.existsSync(where)) throw new Error(`--music: ${folder} has no music.json (written by music.mjs fetch).`);
    let m;
    try { m = JSON.parse(fs.readFileSync(where, 'utf8').replace(/^﻿/, '')); } catch (e) { throw new Error(`${where} is not JSON: ${e.message}`); }
    if (!m || m.awa_music !== 1) throw new Error(`${where} is not a music manifest written by music.mjs fetch.`);
    const no = refusal(m);
    if (no) throw new Error(`${where}: the track cannot go under a film: ${no}.`);
    if (typeof m.attribution !== 'string' || !m.attribution.trim()) throw new Error(`${where} has no attribution: the track cannot be used without its credit. Run music.mjs fetch again.`);
    if (typeof m.file !== 'string' || /[\\/]|^\.\.?$/.test(m.file) || !AUDIO.test(m.file)) throw new Error(`${where} names no sound file of the folder.`);
    const file = path.join(folder, m.file);
    if (!fs.existsSync(file)) throw new Error(`${m.file} is not in ${folder}.`);
    const sha = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    if (String(m.sha256 || '').toLowerCase() !== sha) throw new Error(`${m.file}: its SHA-256 is ${sha}, music.json says ${m.sha256 || 'none'}. Run music.mjs fetch again.`);
    return { ...m, path: file };
}

function args() {
    const argv = process.argv.slice(2), out = { _: [] };
    for (let i = 0; i < argv.length; i++) {
        if (!argv[i].startsWith('--')) { out._.push(argv[i]); continue; }
        const key = argv[i].slice(2);
        if (key === 'help') { console.log(USAGE); process.exit(0); }
        if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) { out[key] = true; continue; }
        out[key] = argv[++i];
    }
    return out;
}
function fail(message) { console.error(message); process.exit(2); }
const mmss = s => (s === null ? '?:??' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);

async function main() {
    const o = args();
    if (o._[0] === 'search') {
        if (o.seconds !== undefined && !(Number(o.seconds) > 0)) fail('--seconds is the film\'s length in seconds.');
        const { asked, tracks } = await search({ query: o.query === true ? '' : o.query, seconds: o.seconds, limit: o.limit });
        if (o.json) { console.log(JSON.stringify(tracks, null, 2)); return; }
        if (!tracks.length) { console.log(`No track a film may use for ${asked.map(q => `"${q}"`).join(', ')}. Try other words, such as "calm", "piano", "ambient", "hopeful", "acoustic".`); return; }
        console.log(`${tracks.length} tracks a film may use (CC0, Public Domain Mark, CC BY), searched for ${asked.map(q => `"${q}"`).join(', ')}:\n`);
        for (const t of tracks) {
            console.log(`${t.id}  ${mmss(t.duration_s)}${t.long_enough === false ? ' (shorter than the film: it loops)' : ''}  ${t.license}`);
            console.log(`  "${t.title}"${t.creator ? ` by ${t.creator}` : ''}${t.genres.length ? `  [${t.genres.join(', ')}]` : ''}`);
            console.log(`  ${t.source_page || ''}\n`);
        }
        console.log('Listen on the source page, then: node music.mjs fetch --id <id> --out <folder>');
    } else if (o._[0] === 'fetch') {
        const m = await fetch_track({ id: o.id === true ? '' : o.id, out: o.out === true ? '' : o.out });
        console.log(`${path.join(o.out, m.file)}: ${(m.bytes / 1e6).toFixed(1)} MB, ${mmss(Math.round(m.duration_s || 0))}, ${m.license_name}`);
        console.log(`${path.join(o.out, 'music.json')}: the credit the film shows is\n  ${m.attribution}`);
        console.log(`Then: node film.mjs ... --music ${o.out}`);
    } else fail(USAGE);
}

// Run as a command; imported by film.mjs and the tests, it only lends its functions
const self = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]).toLowerCase() === self.toLowerCase()) main().catch(error => fail(error.message));
