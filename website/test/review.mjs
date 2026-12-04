#!/usr/bin/env node
// Screenshots of every page, to look at: node test/review.mjs <out dir> [--langs en,fr] [--widths 1440,390] [--only /,/why]
// Writes <lang>-<page>-<width>.png (full page) and one contact sheet per language and width.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';
import { allPaths } from './pages.mjs';

const args = process.argv.slice(2);
const out = path.resolve(args[0] || 'review');
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1].split(',') : d; };
const langs = opt('langs', ['en', 'fr']), widths = opt('widths', ['1440', '390']).map(Number), only = opt('only', null);
fs.mkdirSync(out, { recursive: true });
const server = await serve(0);
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const sheets = {};
for (const lang of langs) for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w > 600 ? 900 : 844 }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
  const page = await ctx.newPage();
  for (const p of allPaths(lang)) {
    if (only && !only.includes(p.path)) continue;
    await page.goto(base + p.url, { waitUntil: 'load' });
    await page.waitForTimeout(p.path === '/' || p.path === '/how-it-works' ? 2500 : 300);
    // reveal everything that rises on scroll, so the picture shows the page as read
    await page.evaluate(() => document.querySelectorAll('.rv').forEach((e) => e.classList.add('in')));
    const name = `${lang}-${p.path === '/' ? 'home' : p.path.slice(1).replace(/\//g, '_')}-${w}.png`;
    await page.screenshot({ path: path.join(out, name), fullPage: true });
    (sheets[`${lang}-${w}`] ||= []).push(name);
  }
  await ctx.close();
}
// contact sheets: thumbnails of the tops of the pages, in an HTML page rendered to PNG
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
for (const [key, names] of Object.entries(sheets)) {
  const cells = names.map((n) => `<figure><img src="file://${path.join(out, n)}"><figcaption>${n}</figcaption></figure>`).join('');
  await page.setContent(`<style>body{margin:0;background:#222;font:12px sans-serif;color:#ddd;display:grid;grid-template-columns:repeat(6,1fr);gap:10px;padding:10px}figure{margin:0;height:420px;overflow:hidden;background:#000}img{width:100%;display:block}figcaption{padding:4px}</style>${cells}`);
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(out, `sheet-${key}.png`), fullPage: true });
}
await browser.close(); server.close();
console.log(`${Object.values(sheets).flat().length} screenshots in ${out}`);
