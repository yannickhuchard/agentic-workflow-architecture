#!/usr/bin/env node
// Makes the site's images from the real views, loaded with the examples' records: the cards, the film posters, the
// blueprints, the recommendations, the dossier spreads and the social card. Writes src/img/<name>.avif and .jpg.
// Needs a build of the site (for the views and the data), Playwright's Chromium and ffmpeg (AV1 and JPEG encoders).
// Run it when the views or the records change in a way that shows, then rebuild:  node scripts/capture-images.mjs
// ONLY=retail,ride makes only those examples' images; PW_CHANNEL=msedge (or chrome) uses an installed browser.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from '../test/serve.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '../src/img');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'awa-img-'));
const server = await serve(0);
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

const EX = {
  electricity: { rec: 'examples/electricity-onboarding/journeys.json', opt: 'examples/electricity-onboarding/views/story-options.json', story: '#story/0/1/0/30', card: '#run/0/1/1/4', recs: '#recommendations/handover-first-failure', dossier: 'electricity-onboarding/new-customer-onboarding.professional.html' },
  life: { rec: 'examples/life-insurance-savings/journeys.json', opt: 'examples/life-insurance-savings/views/story-options.json', story: '#story/0/0/0/999', card: '#story/0/0/0/40', recs: '#recommendations/handover-first-failure', dossier: 'life-insurance-savings/workplace-pension-savings.professional.html' },
  claims: { rec: 'examples/claims-journey/journeys.json', opt: null, story: '#story/1/1/0/999', card: '#atlas/0/0/0/0', recs: '#recommendations/remind-earlier-j2' },
  retail: { rec: 'examples/retail-omnichannel/journeys.json', opt: 'examples/retail-omnichannel/views/story-options.json', story: '#story/0/4/0/40', card: '#run/0/4/1/6', recs: '#recommendations/leave-payment', dossier: 'retail-omnichannel/order-to-doorstep.professional.html' },
  ride: { rec: 'examples/autonomous-ride/journeys.json', opt: 'examples/autonomous-ride/views/story-options.json', story: '#story/0/1/0/40', card: '#run/0/1/1/8', recs: '#recommendations/eta-before-confirming', dossier: 'autonomous-ride/driverless-ride.professional.html' },
};
const view = (x, hash, file = 'journey') => `${base}/views/${file}?data=/data/${x.rec}${x.opt ? `&options=/data/${x.opt}` : ''}${hash}`;
async function shot(url, name, { w, h, wait = 2500, before } = {}) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(wait);
  if (before) await before(page);
  const png = path.join(TMP, `${name}.png`);
  await page.screenshot({ path: png });
  await page.close();
  return png;
}
function encode(png, name, size) {
  const scale = size ? ['-vf', `scale=${size[0]}:${size[1]}:flags=lanczos`] : [];
  const run = (a) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', png, ...scale, ...a], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr); };
  run(['-q:v', '4', path.join(OUT, `${name}.jpg`)]);
  run(['-c:v', 'libaom-av1', '-still-picture', '1', '-crf', '30', '-b:v', '0', '-cpu-used', '6', path.join(OUT, `${name}.avif`)]);
  console.log(name, fs.statSync(path.join(OUT, `${name}.avif`)).size, fs.statSync(path.join(OUT, `${name}.jpg`)).size);
}

fs.mkdirSync(OUT, { recursive: true });
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
for (const [id, x] of Object.entries(EX)) {
  if (ONLY && !ONLY.includes(id)) continue;
  encode(await shot(view(x, x.card), `card-${id}`, { w: 1600, h: 760 }), `card-${id}`, [800, 380]);
  encode(await shot(view(x, x.story), `film-${id}`, { w: 1600, h: 1000 }), `film-${id}`, [1600, 1000]);
  encode(await shot(view(x, x.story), `blueprint-${id}`, { w: 1600, h: 900 }), `blueprint-${id}`, [1600, 900]);
  encode(await shot(view(x, x.recs), `recs-${id}`, { w: 1440, h: 900, wait: 3500 }), `recs-${id}`, [1200, 750]);
  if (x.dossier) {
    // two pages of the dossier, side by side, as on a desk
    const page = await browser.newPage({ viewport: { width: 1200, height: 750 }, deviceScaleFactor: 1, bypassCSP: true });
    await page.goto(`${base}/404.html`);   // a page of the same origin, so that the dossier may be framed
    await page.setContent(`<style>body{margin:0;background:#1e293b;display:flex;gap:18px;justify-content:center;align-items:center;height:750px}iframe{width:560px;height:720px;border:0;background:#fff;box-shadow:0 12px 40px rgba(0,0,0,.45)}</style><iframe src="${base}/downloads/${x.dossier}"></iframe><iframe src="${base}/downloads/${x.dossier}#glance"></iframe>`);
    await page.waitForTimeout(2500);
    const png = path.join(TMP, `dossier-${id}.png`); await page.screenshot({ path: png }); await page.close();
    encode(png, `dossier-${id}`, [1200, 750]);
  }
}
// the social card: the home page's first screen
encode(await shot(`${base}/`, 'social', { w: 1200, h: 630, wait: 4000 }), 'social', [1200, 630]);
fs.unlinkSync(path.join(OUT, 'social.avif'));
await browser.close(); server.close();
fs.rmSync(TMP, { recursive: true, force: true });
