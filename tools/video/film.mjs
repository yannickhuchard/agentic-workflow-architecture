#!/usr/bin/env node
// Makes the film of a journey record as a video file (MP4, 1920 x 1080): the same film the journey view plays with its
// Film button and the MCP tool show_film shows in a conversation, rendered frame by frame on this computer.
//
//   node film.mjs --file portfolio.json [--out film.mp4] [--journey <name>] [--customer <name or id>] [--lang en|fr|de|lb]
//                 [--seconds 60..300] [--brand <DESIGN.md or brand.json>] [--options <options.json>] [--theme dark|light]
//                 [--fps 25] [--simulated] [--views <folder or address>] [--browser chromium|chrome|msedge]
//
// --file is a portfolio export, the JSON written by "awa journey export" (a record of journeys, their workflows and runs),
// or the address of one. --example claims, electricity or life films one of AWA's fictional examples instead.
// The film is drawn by the real journey view in a browser driven by Playwright, on a clock the recorder moves itself:
// each frame is the film at exactly its instant, so the video is smooth and the same on a slow computer as on a fast one.
// ffmpeg encodes the frames as they come, without writing them to disk.
//
// The views come from the repository when this file sits in it (tools/visualization), else from the AWA website
// (--views https://agentic-workflow-architecture.web.app/views/). Either way the record, the brand and the options are
// handed to the page by the recorder itself: they never leave this computer.
//
// Needs Node.js 18 or later, ffmpeg on the PATH, and Playwright: "npm install playwright" then "npx playwright install
// chromium" in any folder, or PLAYWRIGHT_MODULE=<path of an installed playwright>. With --browser chrome or msedge,
// Playwright drives the browser already installed instead of downloading Chromium.

import { spawn, spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const HOSTED = 'https://agentic-workflow-architecture.web.app/views/';
const ORIGIN = 'https://awa-film.invalid';                   // the page's own origin: every request to it is answered here
const W = 1920, H = 1080;                                     // the film's frame; the player's controls sit below it
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.md': 'text/markdown; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const EXAMPLES = { claims: 'claims-journey', electricity: 'electricity-onboarding', life: 'life-insurance-savings' };
const USAGE = 'Usage: node film.mjs --file <portfolio.json or its address> | --example claims|electricity|life [--out film.mp4] [--journey <name>] [--customer <name or id>] [--lang en|fr|de|lb] [--seconds 60..300] [--brand <file>] [--options <file>] [--theme dark|light] [--fps 25] [--simulated] [--views <folder or address>] [--browser chromium|chrome|msedge]';

function args() {
    const out = { out: 'film.mp4', fps: 25, theme: 'dark', browser: 'chromium' };
    const argv = process.argv.slice(2);
    for (let i = 0; i < argv.length; i++) {
        if (!argv[i].startsWith('--')) fail(`Unexpected argument ${argv[i]}.\n${USAGE}`);
        const key = argv[i].slice(2);
        if (key === 'help') { console.log(USAGE); process.exit(0); }
        if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) { out[key] = true; continue; }
        out[key] = argv[++i];
    }
    if (out.example !== undefined) {
        if (!EXAMPLES[out.example]) fail(`--example is one of ${Object.keys(EXAMPLES).join(', ')}.`);
        out.file = `https://agentic-workflow-architecture.web.app/data/examples/${EXAMPLES[out.example]}/journeys.json`;
        out.simulated = true;
    }
    if (!out.file || out.file === true) fail(USAGE);
    out.fps = Number(out.fps);
    if (!(out.fps >= 10 && out.fps <= 60)) fail('--fps must be between 10 and 60.');
    if (out.seconds !== undefined && !(Number(out.seconds) >= 60 && Number(out.seconds) <= 300)) fail('--seconds must be between 60 and 300.');
    if (!['dark', 'light'].includes(out.theme)) fail('--theme is dark or light.');
    if (!['chromium', 'chrome', 'msedge'].includes(out.browser)) fail('--browser is chromium, chrome or msedge.');
    for (const key of ['file', 'brand', 'options']) if (out[key] !== undefined && !/^https:\/\//.test(out[key]) && !fs.existsSync(out[key])) fail(`--${key}: ${out[key]} does not exist.`);
    return out;
}
function fail(message) { console.error(message); process.exit(2); }

/** Playwright, from PLAYWRIGHT_MODULE, this folder or the current one */
function playwright() {
    const tries = [process.env.PLAYWRIGHT_MODULE, 'playwright', 'playwright-core'].filter(Boolean);
    for (const from of [import.meta.url, pathToFileURL(path.join(process.cwd(), 'x.js')).href]) {
        const require = createRequire(from);
        for (const name of tries) { try { return require(name); } catch { /* next */ } }
    }
    fail('Playwright is needed: run "npm install playwright" and "npx playwright install chromium" (or use --browser chrome or msedge), or set PLAYWRIGHT_MODULE to the path of an installed playwright.');
}

/** Where the views come from: a folder (the repository's) or the AWA website */
function views_source(asked) {
    if (asked && /^https?:\/\//.test(asked)) return { url: asked.endsWith('/') ? asked : asked + '/' };
    const folder = asked || path.resolve(here, '../visualization');
    if (fs.existsSync(path.join(folder, 'journey.html'))) return { folder };
    if (asked) fail(`--views: ${asked} has no journey.html.`);
    return { url: HOSTED };
}

async function main() {
    const o = args();
    if (spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status !== 0) fail('ffmpeg is needed on the PATH (https://ffmpeg.org/download.html).');
    const source = views_source(o.views === true ? undefined : o.views);
    // The record, the brand and the options, read here: from this computer, or once from the address given
    const read = async name => (/^https:\/\//.test(name) ? Buffer.from(await (await fetch(name)).arrayBuffer()) : fs.readFileSync(name));
    const ASSET = /\.(svg|png|jpe?g|webp|gif|json|md|css|woff2?)$/i;
    async function beside(rel) {
        if (!ASSET.test(rel)) return null;
        for (const base of [o.brand, o.options].filter(Boolean)) {
            if (/^https:\/\//.test(base)) { const answer = await fetch(new URL(rel, base)).catch(() => null); if (answer && answer.ok) return Buffer.from(await answer.arrayBuffer()); continue; }
            const folder = path.resolve(path.dirname(base)), file = path.resolve(folder, rel);
            if (file.startsWith(folder + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile()) return fs.readFileSync(file);
        }
        return null;
    }
    const own = { '/__awa/record.json': await read(o.file), ...(o.options ? { '/__awa/options.json': await read(o.options) } : {}), ...(o.brand ? { [`/__awa/brand${path.extname(o.brand)}`]: await read(o.brand) } : {}) };

    const { chromium } = playwright();
    const browser = await chromium.launch(o.browser === 'chromium' ? {} : { channel: o.browser });
    let encoder;
    try {
        const context = await browser.newContext({ viewport: { width: W, height: 1136 }, deviceScaleFactor: 1, colorScheme: o.theme, reducedMotion: 'no-preference' });
        // Every request goes to the page's own origin and is answered here: the record from this computer, the views from
        // their folder or the website. Nothing else is fetched
        await context.route('**/*', async route => {
            const url = new URL(route.request().url());
            if (url.origin !== ORIGIN) return route.abort();
            const local = own[url.pathname];
            if (local) return route.fulfill({ status: 200, contentType: TYPES[path.extname(url.pathname)] || 'application/octet-stream', body: local });
            if (url.pathname.startsWith('/__awa/')) {
                // A file the brand or the options name beside themselves, such as a logo: from their folder or their address
                const found = await beside(decodeURIComponent(url.pathname.slice('/__awa/'.length)));
                return found ? route.fulfill({ status: 200, contentType: TYPES[path.extname(url.pathname)] || 'application/octet-stream', body: found }) : route.fulfill({ status: 404, body: '' });
            }
            if (!url.pathname.startsWith('/views/')) return route.fulfill({ status: 404, body: '' });
            const rel = decodeURIComponent(url.pathname.slice('/views/'.length));
            if (source.folder) {
                const file = path.resolve(source.folder, rel);
                if (!file.startsWith(path.resolve(source.folder) + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return route.fulfill({ status: 404, body: '' });
                return route.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
            }
            const answer = await fetch(new URL(rel, source.url));
            return route.fulfill({ status: answer.status, contentType: TYPES[path.extname(rel)] || answer.headers.get('content-type') || 'application/octet-stream', body: Buffer.from(await answer.arrayBuffer()) });
        });
        const page = await context.newPage();
        const problems = [];
        page.on('pageerror', error => problems.push(error.message));
        const query = new URLSearchParams({ data: '/__awa/record.json', ...(o.lang ? { lang: o.lang } : {}), ...(o.options ? { options: '/__awa/options.json' } : {}), ...(o.brand ? { brand: `/__awa/brand${path.extname(o.brand)}` } : {}) });
        await page.goto(`${ORIGIN}/views/journey.html?${query}`);
        try {
            // ready() once the record given is shown, error() if the view could not load it
            await page.waitForFunction(() => window.AWA_film && (window.AWA_film.ready() || (window.AWA_film.error && window.AWA_film.error())), null, { timeout: 60_000, polling: 250 });
        } catch {
            problems.push('the view did not finish loading in 60 seconds');
        }
        const failed = await page.evaluate(() => (window.AWA_film && window.AWA_film.error && window.AWA_film.error()) || null).catch(() => null);
        if (failed) problems.unshift(failed);
        if (!(await page.evaluate(() => !!(window.AWA_film && window.AWA_film.ready())).catch(() => false)))
            throw new Error(`The journey view did not show the record${problems.length ? ': ' + problems.join('; ') : ''}. Is ${o.file} a portfolio export ("awa journey export")?`);

        // From here the page's clock moves only when the recorder moves it
        await page.clock.install();
        await page.clock.pauseAt(new Date(Date.now() + 60_000));
        const film = await page.evaluate(given => {
            const film = window.AWA_film.play(given);
            return { title: film.title, journey: film.journey, customer: film.customer, duration_ms: film.duration_ms };
        }, { journey: o.journey, customer: o.customer, seconds: o.seconds ? Number(o.seconds) : undefined, simulated: o.simulated === true ? true : undefined });
        const step = 1000 / o.fps, frames = Math.ceil((film.duration_ms + 1000) / step);
        console.log(`${film.title}: ${Math.round(film.duration_ms / 1000)} s, ${frames} frames at ${o.fps} per second, to ${o.out}`);

        encoder = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(o.fps), '-c:v', 'mjpeg', '-i', '-',
            '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', o.out], { stdio: ['pipe', 'inherit', 'inherit'] });
        const encoded = new Promise((resolve, reject) => { encoder.on('error', reject); encoder.on('close', code => (code === 0 ? resolve() : reject(new Error(`ffmpeg stopped with code ${code}`)))); });
        const write = buffer => new Promise(resolve => (encoder.stdin.write(buffer) ? resolve() : encoder.stdin.once('drain', resolve)));

        const started = Date.now();
        for (let f = 0; f < frames; f++) {
            if (f) await page.clock.runFor(step);
            // CSS animations and transitions run on the browser's own time: each is set to how long it has run on the film's
            await page.evaluate(() => {
                const now = performance.now(), first = window.__awa_film_seen || (window.__awa_film_seen = new WeakMap());
                for (const a of document.getAnimations()) { if (!first.has(a)) first.set(a, now); a.pause(); a.currentTime = now - first.get(a); }
            });
            await write(await page.screenshot({ type: 'jpeg', quality: 92, clip: { x: 0, y: 0, width: W, height: H } }));
            if (f % (o.fps * 10) === 0 && f) {
                const left = (Date.now() - started) / f * (frames - f) / 1000;
                console.log(`  ${Math.round(f / frames * 100)} %, about ${Math.ceil(left / 60)} min left`);
            }
        }
        encoder.stdin.end();
        await encoded;
        if (problems.length) console.warn(`The page reported: ${problems.join('; ')}`);
        console.log(`Written ${o.out} (${(fs.statSync(o.out).size / 1e6).toFixed(1)} MB) in ${Math.round((Date.now() - started) / 1000)} s.`);
    } finally {
        if (encoder && encoder.exitCode === null && !encoder.stdin.writableEnded) encoder.kill();
        // Some browsers take their time to close on Windows: the video is written by then
        await Promise.race([browser.close(), new Promise(resolve => setTimeout(resolve, 5000))]);
    }
}

main().then(() => process.exit(0), error => { console.error(error.message); process.exit(1); });
