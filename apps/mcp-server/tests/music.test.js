// The film's music (tools/video/music.mjs): which licences a film may carry, the credit, and the folder film.mjs reads.
// No network: Openverse and the track's host are answered here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { refusal, attribution, licence, candidates, search, fetch_track, read_music } from '../../../tools/video/music.mjs';

const ID = '80359328-fde4-4d1c-9212-2f2d4de9e32b';
const track = (extra = {}) => ({
    id: ID, title: 'High hopes', creator: 'zero-project', license: 'by', license_version: '3.0', license_url: 'https://creativecommons.org/licenses/by/3.0/',
    foreign_landing_url: 'https://www.jamendo.com/track/1776518', url: 'https://prod-1.storage.jamendo.com/?trackid=1776518&format=mp32', provider: 'jamendo',
    filetype: 'mp32', duration: 306000, mature: false, ...extra,
});
/** A second of silence as a WAV file: a sound file ffprobe reads, when it is there */
function wav() {
    const rate = 8000, data = Buffer.alloc(rate * 2), h = Buffer.alloc(44);
    h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
    h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
    return Buffer.concat([h, data]);
}
/** A fetch that answers from a table of addresses, and remembers what it was asked */
function fake(table) {
    const asked = [];
    const fetcher = async (url, init = {}) => {
        asked.push({ url: String(url), headers: init.headers || {} });
        const body = table(String(url));
        if (body === undefined) return { ok: false, status: 404, headers: new Map(), json: async () => ({}), arrayBuffer: async () => new ArrayBuffer(0) };
        const buf = Buffer.isBuffer(body) ? body : Buffer.from(JSON.stringify(body));
        return { ok: true, status: 200, headers: new Map([['content-type', Buffer.isBuffer(body) ? 'audio/wav' : 'application/json'], ['content-length', String(buf.length)]]), json: async () => JSON.parse(buf), arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length) };
    };
    return { fetcher, asked };
}
const scratch = () => fs.mkdtempSync(path.join(os.tmpdir(), 'awa-music-test-'));

test('only CC0, the Public Domain Mark and CC BY may go under a film; NonCommercial, NoDerivatives and ShareAlike are refused', () => {
    for (const license of ['cc0', 'pdm', 'by', 'BY']) assert.equal(refusal({ license }), null, license);
    for (const license of ['by-sa', 'by-nc', 'by-nd', 'by-nc-sa', 'by-nc-nd', 'sampling+', 'nc-sampling+', '', undefined]) assert.ok(refusal({ license }), String(license));
    assert.match(refusal({ license: 'by-sa' }), /ShareAlike: the whole film would have to be shared under the same licence/);
    assert.match(refusal({ license: 'by-nd' }), /NoDerivatives/);
    assert.match(refusal({ license: 'by-nc-sa' }), /NonCommercial.*ShareAlike/);
    // Any version of CC BY, by its own address
    assert.deepEqual(licence(track({ license_version: '2.0', license_url: null })), { name: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0/' });
    assert.equal(licence(track({ license_url: 'https://example.com/licence' })).url, 'https://creativecommons.org/licenses/by/3.0/', 'an address that is not Creative Commons\' own is not shown');
    assert.equal(licence(track({ license: 'cc0', license_url: 'https://creativecommons.org/licenses/by-sa/4.0/' })).url, 'https://creativecommons.org/publicdomain/zero/1.0/', 'nor the address of another licence');
});

test('the credit names the title, the author, the source and the licence', () => {
    assert.equal(attribution(track()), '"High hopes" by zero-project (https://www.jamendo.com/track/1776518), licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/).');
    assert.equal(attribution(track({ license: 'cc0', license_version: '1.0', license_url: null })), '"High hopes" by zero-project (https://www.jamendo.com/track/1776518), dedicated to the public domain under CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/).');
    assert.equal(attribution(track({ license: 'pdm', creator: null, license_url: null })), '"High hopes" (https://www.jamendo.com/track/1776518), marked with the Public Domain Mark 1.0 (https://creativecommons.org/publicdomain/mark/1.0/).');
});

test('candidates leave out what a film may not carry, and put tracks as long as the film first', () => {
    const results = [
        track({ id: 'a', duration: 90000 }), track({ id: 'b', license: 'by-sa' }), track({ id: 'c', duration: 200000, license: 'cc0' }),
        track({ id: 'd', license: 'by-nc' }), track({ id: 'e', duration: 120000 }), track({ id: 'f', mature: true }), track({ id: 'g', duration: null, license: 'pdm' }),
    ];
    assert.deepEqual(candidates(results, { seconds: 150 }).map(t => t.id), ['c', 'e', 'a', 'g']);
    assert.deepEqual(candidates(results).map(t => t.id), ['a', 'c', 'e', 'g']);
    const [c] = candidates(results, { seconds: 150, limit: 1 });
    assert.deepEqual(c, { id: 'c', title: 'High hopes', creator: 'zero-project', license: 'CC0 1.0', license_url: 'https://creativecommons.org/publicdomain/zero/1.0/', duration_s: 200, long_enough: true, source_page: 'https://www.jamendo.com/track/1776518', provider: 'jamendo', genres: [] });
});

test('search asks Openverse for music under the three licences, sends no more than the words, and tries each word when the phrase finds too few', async () => {
    const { fetcher, asked } = fake(url => {
        const q = new URL(url).searchParams.get('q');
        if (q === 'hopeful ambient') return { result_count: 1, results: [track({ id: 'x', duration: 300000 })] };
        if (q === 'hopeful') return { result_count: 3, results: [track({ id: 'x', duration: 300000 }), track({ id: 'y', license: 'by-nc-sa' }), track({ id: 'z', duration: 250000, license: 'cc0' })] };
        return { result_count: 0, results: [] };
    });
    const found = await search({ query: '  hopeful   ambient ', seconds: 150, limit: 2, fetcher });
    assert.deepEqual(found.asked, ['hopeful ambient', 'hopeful']);
    assert.deepEqual(found.tracks.map(t => t.id), ['x', 'z']);
    for (const { url, headers } of asked) {
        const u = new URL(url);
        assert.equal(u.origin + u.pathname, 'https://api.openverse.org/v1/audio/');
        assert.equal(u.searchParams.get('category'), 'music');
        assert.equal(u.searchParams.get('license'), 'cc0,pdm,by');
        assert.ok(Number(u.searchParams.get('page_size')) <= 20, 'anonymous requests may ask for 20 at most');
        assert.deepEqual(Object.keys(headers).sort(), ['accept', 'user-agent']);
        assert.match(headers['user-agent'], /^awa-film\//);
    }
    await assert.rejects(search({ query: ' ', fetcher }), /--query/);
});

test('fetch downloads the track, writes music.json with its credit and SHA-256, and film.mjs reads it back', async () => {
    const out = scratch(), sound = wav();
    const { fetcher, asked } = fake(url => (url === `https://api.openverse.org/v1/audio/${ID}/` ? track({ filetype: 'wav', duration: 1000 }) : url.startsWith('https://prod-1.storage.jamendo.com/') ? sound : undefined));
    const m = await fetch_track({ id: ID, out, fetcher, today: '2026-12-08' });
    assert.equal(asked.length, 2);
    assert.equal(m.file, 'high-hopes.wav');
    assert.equal(m.sha256, crypto.createHash('sha256').update(sound).digest('hex'));
    assert.equal(m.license_name, 'CC BY 3.0');
    assert.equal(m.source_page, 'https://www.jamendo.com/track/1776518');
    assert.equal(m.attribution, attribution(track()));
    assert.equal(m.duration_s, 1);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(out, 'music.json'), 'utf8')), m);
    const read = read_music(out);
    assert.equal(read.path, path.join(out, 'high-hopes.wav'));
    assert.equal(read.attribution, m.attribution);
});

test('fetch refuses a track under NonCommercial, NoDerivatives or ShareAlike, and keeps nothing of it', async () => {
    for (const license of ['by-sa', 'by-nc', 'by-nd', 'by-nc-nd']) {
        const out = scratch();
        const { fetcher, asked } = fake(url => (url.includes('/v1/audio/') ? track({ license }) : wav()));
        await assert.rejects(fetch_track({ id: ID, out, fetcher }), /^Error: Refused: "High hopes" cannot go under a film/);
        assert.equal(asked.length, 1, 'the track itself is never downloaded');
        assert.deepEqual(fs.readdirSync(out), []);
    }
    const { fetcher } = fake(() => track({ mature: true }));
    await assert.rejects(fetch_track({ id: ID, out: scratch(), fetcher }), /mature/);
    const none = fake(() => track());
    await assert.rejects(fetch_track({ id: '../etc', out: scratch(), fetcher: none.fetcher }), /--id/);
    assert.equal(none.asked.length, 0);
});

test('film.mjs refuses a music folder that was changed: its file, its licence, its credit', () => {
    const folder = scratch(), sound = wav();
    fs.writeFileSync(path.join(folder, 'bed.wav'), sound);
    const good = { awa_music: 1, title: 'High hopes', license: 'by', license_version: '3.0', attribution: attribution(track()), file: 'bed.wav', sha256: crypto.createHash('sha256').update(sound).digest('hex') };
    const write = m => fs.writeFileSync(path.join(folder, 'music.json'), JSON.stringify(m));
    write(good);
    assert.equal(read_music(folder).title, 'High hopes');
    write({ ...good, license: 'by-sa' }); assert.throws(() => read_music(folder), /cannot go under a film.*ShareAlike/);
    write({ ...good, license: 'by-nc' }); assert.throws(() => read_music(folder), /NonCommercial/);
    write({ ...good, attribution: ' ' }); assert.throws(() => read_music(folder), /no attribution/);
    write({ ...good, sha256: '0'.repeat(64) }); assert.throws(() => read_music(folder), /SHA-256/);
    write({ ...good, file: '../bed.wav' }); assert.throws(() => read_music(folder), /names no sound file/);
    write({ ...good, file: 'notes.txt' }); assert.throws(() => read_music(folder), /names no sound file/);
    write({ ...good, awa_music: undefined }); assert.throws(() => read_music(folder), /not a music manifest/);
    fs.writeFileSync(path.join(folder, 'music.json'), '{'); assert.throws(() => read_music(folder), /not JSON/);
    assert.throws(() => read_music(scratch()), /no music\.json/);
});
