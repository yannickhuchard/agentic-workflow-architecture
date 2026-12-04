#!/usr/bin/env node
// Measures LCP, CLS and total blocking time against the research's budgets (LCP ≤ 2.0 s and CLS ≤ 0.05 on a
// throttled phone), and the 3D scene's cost on the main thread: in its worker, on the main thread (the fallback),
// and, with --before <dir>, the motion prototype it was ported from.
//   node test/perf.mjs [--before ../path/to/prototype] [--out perf.json]
// Profiles: "desktop" 1440×900, no throttling; "desktop, CPU 4× slower"; "phone" 390×844 at 2×, CPU 4× slower,
// Slow 4G (150 ms round trip, 1.6 Mbit/s down, 750 kbit/s up). WebGL runs on the CPU here (SwiftShader).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const server = await serve(0);
const base = `http://127.0.0.1:${server.address().port}`;
let before = null;
if (opt('before')) { // the prototype, as plain files
  const root = path.resolve(opt('before'));
  before = http.createServer((req, res) => { const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)); const f = fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, 'index.html') : p; if (!fs.existsSync(f)) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f)); });
  await new Promise((r) => before.listen(0, '127.0.0.1', r));
}
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-features=WebGLDraftExtensions'] });
const PROFILES = {
  desktop: { viewport: { width: 1440, height: 900 }, cpu: 1 },
  'desktop, CPU 4x slower': { viewport: { width: 1440, height: 900 }, cpu: 4 },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, cpu: 4, net: { latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 } },
};

async function measure(url, profileName, { waitScene = true } = {}) {
  const P = PROFILES[profileName];
  const ctx = await browser.newContext({ viewport: P.viewport, deviceScaleFactor: P.deviceScaleFactor || 1, isMobile: !!P.isMobile, hasTouch: !!P.hasTouch });
  await ctx.addInitScript(() => {
    window.__perf = { long: [], lcp: 0, lcpEl: '', cls: 0 };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__perf.long.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__perf.lcp = e.startTime; window.__perf.lcpEl = e.element ? `${e.element.tagName.toLowerCase()}${e.element.className ? '.' + String(e.element.className).split(' ')[0] : ''} “${(e.element.textContent || '').trim().slice(0, 40)}”` : ''; } }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  if (P.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: P.cpu });
  if (P.net) await cdp.send('Network.emulateNetworkConditions', { offline: false, ...P.net });
  const t0 = Date.now();
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  const loadMs = Date.now() - t0;
  let sceneMs = null;
  if (waitScene) {
    try { await page.waitForFunction(() => document.querySelector('#scene.gl, .scene.gl') || (window.AWA_SITE && window.AWA_SITE.marks && window.AWA_SITE.marks['scene:first-frame']), null, { timeout: 60000 }); sceneMs = await page.evaluate(() => (window.AWA_SITE?.marks?.['scene:first-frame'] ?? performance.getEntriesByName('scene:first-frame')[0]?.startTime ?? null)); } catch { /* no scene on this page or this profile */ }
  }
  await page.waitForTimeout(4000); // the scene's first seconds of work, after its first frame
  const r = await page.evaluate(() => {
    const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0;
    const tbt = window.__perf.long.filter(([s]) => s >= fcp).reduce((a, [, d]) => a + Math.max(0, d - 50), 0);
    const res = performance.getEntriesByType('resource');
    const kb = (f) => Math.round(res.filter(f).reduce((a, e) => a + (e.transferSize || 0), 0) / 1024);
    const nav = performance.getEntriesByType('navigation')[0];
    return { fcp: Math.round(fcp), lcp: Math.round(window.__perf.lcp), lcpElement: window.__perf.lcpEl, cls: +window.__perf.cls.toFixed(4), tbt: Math.round(tbt), longTasks: window.__perf.long.length, longest: Math.round(Math.max(0, ...window.__perf.long.map(([, d]) => d))), mode: window.AWA_SITE?.sceneMode || null,
      firstLoadKB: Math.round((nav?.transferSize || 0) / 1024) + kb((e) => !/scene|views|data/.test(e.name)), sceneKB: kb((e) => /scene/.test(e.name)), jsKB: kb((e) => /\.js/.test(e.name) && !/scene/.test(e.name)) };
  });
  await ctx.close();
  return { url: url.replace(/^http:\/\/127\.0\.0\.1:\d+/, ''), profile: profileName, loadMs, sceneFirstFrame: sceneMs && Math.round(sceneMs), ...r };
}

const runs = [];
const go = async (label, url, profile, o) => { const r = await measure(url, profile, o); r.label = label; runs.push(r); console.log(`${label.padEnd(34)} ${profile.padEnd(24)} LCP ${String(r.lcp).padStart(5)} ms  CLS ${r.cls}  TBT ${String(r.tbt).padStart(4)} ms  long tasks ${r.longTasks} (longest ${r.longest} ms)  scene ${r.mode || '-'} ${r.sceneFirstFrame ?? '-'} ms  first load ${r.firstLoadKB} KB (JS ${r.jsKB} KB), 3D ${r.sceneKB} KB`); };
if (before) for (const prof of ['desktop', 'desktop, CPU 4x slower', 'phone']) {
  await go('before: prototype home', `http://127.0.0.1:${before.address().port}/index.html`, prof);
  await go('before: prototype how it works', `http://127.0.0.1:${before.address().port}/how-it-works.html`, prof);
}
for (const prof of ['desktop', 'desktop, CPU 4x slower', 'phone']) {
  await go('after: home, scene in a worker', `${base}/`, prof);
  await go('after: home, scene on the main thread', `${base}/?mainthread`, prof);
  await go('after: how it works, worker', `${base}/how-it-works`, prof);
}
for (const u of ['/fr/', '/de/examples/electricity-onboarding', '/spec', '/use', '/lb/compliance']) await go(`phone: ${u}`, base + u, 'phone', { waitScene: false });
await browser.close(); server.close(); before?.close();
const budgets = { lcp: 2000, cls: 0.05 };
const phone = runs.filter((r) => r.profile === 'phone' && !r.label.startsWith('before'));
const over = phone.filter((r) => r.lcp > budgets.lcp || r.cls > budgets.cls);
const out = { measured: new Date().toISOString(), note: 'Headless Chromium, WebGL on the CPU (SwiftShader); local server with gzip, HTTP/1.1. TBT: the sum of the parts over 50 ms of every long task after FCP, until 4 s after the scene\'s first frame.', budgets, runs };
if (opt('out')) fs.writeFileSync(opt('out'), JSON.stringify(out, null, 1));
console.log(over.length ? `\n${over.length} phone runs over budget` : `\nEvery phone run within LCP ≤ ${budgets.lcp} ms and CLS ≤ ${budgets.cls}`);
process.exit(over.length ? 1 : 0);
