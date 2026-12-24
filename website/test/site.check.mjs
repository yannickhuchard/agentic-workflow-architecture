#!/usr/bin/env node
// The website's checks, in Chromium through Playwright, against the built site served as Hosting serves it.
//   node test/site.check.mjs [--base http://127.0.0.1:5000] [--langs en,fr,de,lb] [--widths 1440,390] [--report file.json]
// Every page in every language at each width: no console error and no content security policy violation, no
// horizontal scroll, no text overflowing its box, no controls overlapping, axe-core finds no WCAG 2.2 A or AA
// violation. Then: links and anchors (read from the files), reduced motion, no WebGL, the 3D scene, copying,
// the language menu by keyboard, the views and the film opened from the example pages.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';
import { allPaths, LANGS } from './pages.mjs';
import { checkLinks } from './links.mjs';

const require = createRequire(import.meta.url);
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

// Waits until every transition and animation that has an end has ended: a fixed wait races them on a slow machine,
// and axe would measure the contrast of text still fading in
const SETTLED = () => Promise.all(document.getAnimations().filter((a) => a.effect && Number.isFinite(a.effect.getComputedTiming().endTime)).map((a) => a.finished.catch(() => null)));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const langs = opt('langs', LANGS.join(',')).split(','), widths = opt('widths', '1440,390').split(',').map(Number);
const server = opt('base') ? null : await serve(0);
const base = opt('base') || `http://127.0.0.1:${server.address().port}`;
const MCP = 'https://agentic-workflow-architecture.web.app/mcp';
const failures = [];
const fail = (where, what) => { failures.push(`${where}: ${what}`); };
const report = { base, pages: {}, special: {} };

// ---------------------------------------------------------------- 1. links and anchors
const L = checkLinks();
report.links = { pages: L.pages, links: L.links, anchors: L.anchors, problems: L.problems.length };
for (const p of L.problems) fail('links', p);
console.log(`links: ${L.pages} pages, ${L.links} internal links, ${L.anchors} anchors, ${L.problems.length} problems`);

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

function watch(page, where) {
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message.slice(0, 200)}`));
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) errors.push(`${r.status()} ${r.url()}`); });
  return errors;
}
// What a reader sees: no horizontal scroll, nothing overflowing its box, no controls on top of each other
const LAYOUT = () => {
  const out = [], vw = document.documentElement.clientWidth;
  const name = (e) => `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ''}${e.className && typeof e.className === 'string' ? `.${e.className.trim().split(/\s+/).slice(0, 2).join('.')}` : ''} “${(e.textContent || '').trim().slice(0, 40)}”`;
  if (document.documentElement.scrollWidth > vw + 1) out.push(`horizontal scroll: ${document.documentElement.scrollWidth} > ${vw}`);
  const shown = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (!(r.width > 0 && r.height > 0) || cs.visibility === 'hidden') return false; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x); if (+c.opacity === 0 || c.display === 'none') return false; } return true; };
  const inScroller = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const c = getComputedStyle(x); if (/(auto|scroll)/.test(c.overflowX) || x.tagName === 'PRE') return true; } return false; };
  for (const e of document.querySelectorAll('h1, h2, h3, h4, p, li, button, a.btn, .chip, .stat b, .tile b, td, th, label, figcaption, .crumbs, .links a, .lcard, .pill, nav a')) {
    if (e.closest('.ov, .sr, svg, template') || !shown(e) || inScroller(e)) continue;
    const cs = getComputedStyle(e);
    if (cs.display === 'inline') continue;
    if (e.scrollWidth > e.clientWidth + 2) out.push(`text overflows its box: ${name(e)} (${e.scrollWidth} > ${e.clientWidth})`);
    const r = e.getBoundingClientRect();
    if (r.right > vw + 1 && !e.closest('.scene, .stage .card-float')) out.push(`beyond the right edge: ${name(e)}`);
  }
  for (const box of document.querySelectorAll('.top .in, .row, .chips, .tabs, .stats, .tiles, .grid2, .grid3, .grid4, .grid5, .proof, .head-split, .crumbs, .links, .tools, .links-cards, .kv, .groups, .split, .steps, .beats, .roadmap ol, .dl .ed, .rec')) {
    if (!shown(box) || box.closest('[hidden]')) continue;
    const kids = [...box.children].filter((k) => shown(k) && !['absolute', 'fixed'].includes(getComputedStyle(k).position));
    for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) {
      const a = kids[i].getBoundingClientRect(), b = kids[j].getBoundingClientRect();
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > 2 && h > 2) out.push(`overlap in ${name(box).slice(0, 40)}: ${name(kids[i])} and ${name(kids[j])}`);
    }
  }
  return [...new Set(out)];
};

// ---------------------------------------------------------------- 2. every page, every language, each width
let pagesChecked = 0;
for (const lang of langs) for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w > 600 ? 900 : 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`)); });
  const page = await ctx.newPage();
  for (const p of allPaths(lang)) {
    const where = `${p.url} @${w}`;
    const errors = watch(page, where);
    await page.goto(base + p.url, { waitUntil: 'load' });
    await page.waitForTimeout(p.path === '/' || p.path === '/how-it-works' ? 1500 : 150);
    await page.evaluate(() => document.querySelectorAll('.rv').forEach((e) => e.classList.add('in')));
    await page.waitForTimeout(100);
    await page.evaluate(SETTLED);
    const layout = await page.evaluate(LAYOUT);
    await page.evaluate(AXE);
    const axe = await page.evaluate(async () => {
      const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations'] });
      return r.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} × ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`);
    });
    const csp = await page.evaluate(() => window.__csp);
    const lang2 = await page.evaluate(() => document.documentElement.lang);
    page.removeAllListeners('console'); page.removeAllListeners('pageerror'); page.removeAllListeners('response');
    const r = { errors, csp, layout, axe };
    report.pages[where] = { errors: errors.length, csp: csp.length, layout: layout.length, axe: axe.length };
    if (lang2 !== lang) fail(where, `html lang is ${lang2}`);
    for (const e of errors) fail(where, `console: ${e}`);
    for (const e of csp) fail(where, `CSP: ${e}`);
    for (const e of layout) fail(where, e);
    for (const e of axe) fail(where, `axe: ${e}`);
    pagesChecked++;
    if (r.errors.length + r.csp.length + r.layout.length + r.axe.length) console.log(`✗ ${where}: ${r.errors.length} errors, ${r.csp.length} CSP, ${r.layout.length} layout, ${r.axe.length} axe`);
  }
  await ctx.close();
  console.log(`${lang} @${w}: done`);
}

// ---------------------------------------------------------------- 3. the states and the interactions
async function special(name, fn) {
  try { const r = await fn(); report.special[name] = r ?? 'ok'; console.log(`✓ ${name}${r && r !== 'ok' ? `: ${JSON.stringify(r)}` : ''}`); }
  catch (e) { fail(name, e.message.split('\n')[0]); report.special[name] = `FAILED: ${e.message.split('\n')[0]}`; console.log(`✗ ${name}: ${e.message.split('\n')[0]}`); }
}
const assert = (c, m) => { if (!c) throw new Error(m); };
const desktop = { viewport: { width: 1440, height: 900 } };

await special('3D scene in a worker (home, how it works)', async () => {
  const out = {};
  for (const u of ['/', '/how-it-works']) {
    const ctx = await browser.newContext(desktop); const page = await ctx.newPage(); const errors = watch(page, u);
    await page.goto(base + u, { waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('#scene.gl'), null, { timeout: 15000 });
    await page.waitForTimeout(1500);
    const info = await page.evaluate(async () => ({ mode: window.AWA_SITE.sceneMode, info: await window.AWA_SITE.scene.info(), labels: [...document.querySelectorAll('#scene .ov .lab')].filter((l) => +l.style.opacity > 0).length }));
    assert(info.mode === 'worker', `scene mode ${info.mode}`); assert(info.labels > 0, 'no label shown over the scene');
    assert(info.info.calls <= 25 && info.info.triangles <= 20000, `budget: ${info.info.calls} draw calls, ${info.info.triangles} triangles`);
    assert(!errors.length, errors.join('; '));
    out[u] = info; await ctx.close();
  }
  return out;
});
await special('3D scene on the main thread (fallback)', async () => {
  const ctx = await browser.newContext(desktop); const page = await ctx.newPage(); const errors = watch(page, 'main');
  await page.goto(`${base}/?mainthread`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('#scene.gl'), null, { timeout: 15000 });
  const mode = await page.evaluate(() => window.AWA_SITE.sceneMode);
  assert(mode === 'main', `mode ${mode}`); assert(!errors.length, errors.join('; ')); await ctx.close();
  return { mode };
});
for (const [name, opts, url] of [['reduced motion: posters, no 3D', { ...desktop, reducedMotion: 'reduce' }, ''], ['no WebGL: posters with their labels', desktop, '?nogl']]) {
  await special(name, async () => {
    const out = {};
    for (const u of ['/', '/how-it-works', '/fr/', '/de/how-it-works']) {
      const ctx = await browser.newContext(opts); const page = await ctx.newPage(); const errors = watch(page, u);
      await page.goto(base + u + url, { waitUntil: 'load' }); await page.waitForTimeout(3500);
      const s = await page.evaluate(() => ({ gl: !!document.querySelector('#scene.gl'), poster: [...document.querySelectorAll('#scene .poster svg')].filter((x) => x.getBoundingClientRect().width > 0 && getComputedStyle(x).display !== 'none').length, labels: document.querySelectorAll('#scene .ov .lab').length, sceneMode: window.AWA_SITE.sceneMode || null }));
      assert(!s.gl && !s.sceneMode, `${u}: the 3D scene loaded`); assert(s.poster >= 1, `${u}: no poster`); assert(s.labels >= 3, `${u}: ${s.labels} labels over the poster`);
      if (u === '/how-it-works') { // the beats still work, as posters
        await page.click('#beats button[data-b="3"]'); await page.waitForTimeout(800);
        const on = await page.evaluate(() => document.querySelector('#scene .poster svg.on')?.dataset.poster);
        assert(on === 'b3', `beat 4 shows poster ${on}`);
      }
      assert(!errors.length, errors.join('; '));
      out[u] = s; await ctx.close();
    }
    return out;
  });
}
await special('copy the MCP address (button, toast, live region)', async () => {
  const ctx = await browser.newContext({ ...desktop, permissions: ['clipboard-read', 'clipboard-write'] }); const page = await ctx.newPage();
  await page.goto(`${base}/`, { waitUntil: 'load' });
  await page.click('#hero .copy button');
  await page.waitForTimeout(300);
  const r = await page.evaluate(async () => ({ clip: await navigator.clipboard.readText(), toast: document.getElementById('toast').textContent, role: document.getElementById('toast').getAttribute('role'), live: document.getElementById('toast').getAttribute('aria-live'), label: document.querySelector('#hero .copy [data-label]').textContent }));
  assert(r.clip === MCP, `clipboard holds ${r.clip}`); assert(r.toast && r.role === 'status' && r.live === 'polite', 'no polite announcement'); assert(r.label !== 'Copy', 'the button does not say Copied');
  await ctx.close(); return r;
});
await special('the language menu by keyboard keeps the page and the anchor', async () => {
  const ctx = await browser.newContext(desktop); const page = await ctx.newPage();
  await page.goto(`${base}/examples/claims#measures`, { waitUntil: 'load' });
  await page.focus('.lang > button'); await page.keyboard.press('Enter');
  const focused = await page.evaluate(() => document.activeElement?.dataset.lang);
  assert(focused === 'en', `focus on ${focused}`);
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
  const next = await page.evaluate(() => document.activeElement?.dataset.lang);
  assert(next === 'de', `arrow keys reach ${next}`);
  await page.keyboard.press('Escape');
  assert(await page.evaluate(() => document.activeElement === document.querySelector('.lang > button')), 'Escape does not return the focus to the button');
  await page.keyboard.press('Enter'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
  await page.waitForURL(/\/fr\/examples\/claims/);
  const r = await page.evaluate(() => ({ url: location.pathname + location.hash, lang: document.documentElement.lang }));
  assert(r.url === '/fr/examples/claims#measures' && r.lang === 'fr', JSON.stringify(r));
  await ctx.close(); return r;
});
await special('the mobile menu: opens, traps the focus, closes on Escape', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const page = await ctx.newPage();
  await page.goto(`${base}/de/`, { waitUntil: 'load' });
  await page.click('.menu-btn'); await page.waitForTimeout(400);
  const open = await page.evaluate(() => ({ open: document.getElementById('sheet').classList.contains('open'), focus: document.getElementById('sheet').contains(document.activeElement) }));
  assert(open.open && open.focus, JSON.stringify(open));
  for (let i = 0; i < 20; i++) await page.keyboard.press('Tab');
  assert(await page.evaluate(() => document.getElementById('sheet').contains(document.activeElement) || document.activeElement.classList.contains('menu-btn')), 'the focus left the menu');
  await page.keyboard.press('Escape');
  assert(await page.evaluate(() => !document.getElementById('sheet').classList.contains('open') && document.activeElement.classList.contains('menu-btn')), 'Escape does not close it');
  await ctx.close(); return 'ok';
});
await special('How it works: every beat is a button, and the arrow keys move between them', async () => {
  const ctx = await browser.newContext(desktop); const page = await ctx.newPage();
  await page.goto(`${base}/how-it-works`, { waitUntil: 'load' });
  await page.focus('#beats button[data-b="0"]');
  // Pressed again while the page is still scrolling to the beat before: no press is lost, whatever the machine's speed
  const settled = async (want) => {
    const state = () => page.evaluate(() => ({ current: document.querySelector('#beats button[aria-current]')?.dataset.b, focus: document.activeElement?.dataset.b }));
    let last = -1;
    for (let i = 0; i < 40; i++) { const y = await page.evaluate(() => scrollY); if (y === last && (await state()).current === want) break; last = y; await page.waitForTimeout(250); }
    const r = await state();
    assert(r.current === want && r.focus === want, `beat ${want} expected: ${JSON.stringify(r)}`);
    return r;
  };
  for (let i = 0; i < 5; i++) { await page.keyboard.press('ArrowDown'); await page.waitForTimeout(120); }
  const down = await settled('5');
  for (let i = 0; i < 3; i++) { await page.keyboard.press('ArrowUp'); await page.waitForTimeout(120); }
  const up = await settled('2');
  await ctx.close(); return { down, up };
});
await special('the views open from the example pages with their records, in the page\'s language', async () => {
  const out = {};
  for (const [slug, lang, journey] of [['electricity-onboarding', 'fr', 'New Customer Onboarding'], ['life-insurance-savings', 'en', 'Workplace Pension Savings'], ['claims', 'de', 'Motor Claim']]) {
    const ctx = await browser.newContext(desktop); const page = await ctx.newPage();
    await page.goto(`${base}${lang === 'en' ? '' : `/${lang}`}/examples/${slug}`, { waitUntil: 'load' });
    const href = await page.getAttribute('#live .lcard', 'href');
    assert(href.includes(`lang=${lang}`) && href.includes('data=/data/'), `link ${href}`);
    const [view] = await Promise.all([ctx.waitForEvent('page'), page.click('#live .lcard')]);
    const errors = watch(view, slug);
    await view.waitForLoadState('load'); await view.waitForTimeout(3000);
    const r = await view.evaluate(() => ({ source: document.getElementById('source')?.textContent || '', text: document.body.innerText.slice(0, 4000) }));
    assert(r.source.includes('/data/examples/'), `the view shows ${r.source}`);
    assert(r.text.includes(journey), `the view does not show ${journey}`);
    assert(!errors.length, errors.join('; '));
    // the measures page too
    const dash = await page.getAttribute('#live .lcard:last-child', 'href');
    const v2 = await ctx.newPage(); const e2 = watch(v2, 'dashboard');
    await v2.goto(base + dash, { waitUntil: 'load' }); await v2.waitForTimeout(2500);
    assert(!e2.length, e2.join('; '));
    out[slug] = { source: r.source, dashboard: dash.split('?')[0] };
    await ctx.close();
  }
  return out;
});
await special('the film plays in the journey view on the example page', async () => {
  const ctx = await browser.newContext(desktop); const page = await ctx.newPage(); const errors = watch(page, 'film');
  await page.goto(`${base}/examples/electricity-onboarding`, { waitUntil: 'load' });
  await page.click('[data-film-start]');
  await page.waitForFunction(() => window.AWA_SITE.film === 'open', null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  const frame = page.frames().find((f) => f.url().includes('/views/journey'));
  const r = await frame.evaluate(() => ({ source: document.getElementById('source')?.textContent, dialog: !!document.querySelector('[role=dialog], .film, #film, .fp') }));
  assert(r.source.includes('electricity-onboarding'), `film source ${r.source}`);
  assert(!errors.length, errors.join('; '));
  await ctx.close(); return r;
});
await special('the flight into the run view loads the real journey view', async () => {
  const ctx = await browser.newContext(desktop); const page = await ctx.newPage(); const errors = watch(page, 'flight');
  await page.goto(`${base}/`, { waitUntil: 'load' });
  await page.evaluate(() => { const p = document.getElementById('pin'); scrollTo(0, p.offsetTop + 0.85 * (p.offsetHeight - innerHeight)); });
  await page.waitForTimeout(800); await page.click('#inside'); await page.waitForTimeout(3500);
  const r = await page.evaluate(() => ({ landed: document.body.classList.contains('landed'), frame: document.querySelector('#runview iframe')?.src || '' }));
  assert(r.landed && r.frame.includes('#run/'), JSON.stringify(r));
  await page.keyboard.press('Escape'); await page.waitForTimeout(900);
  assert(await page.evaluate(() => !document.body.classList.contains('flying')), 'Escape does not fly back');
  assert(!errors.length, errors.join('; '));
  await ctx.close(); return r;
});
await special('pause motion stops the scene and is remembered', async () => {
  const ctx = await browser.newContext(desktop); const page = await ctx.newPage();
  await page.goto(`${base}/`, { waitUntil: 'load' });
  // the button is in the pinned scene, below the opening: go there as a reader would, and let the scene settle
  await page.evaluate(() => window.scrollTo(0, document.getElementById('pin').offsetTop));
  await page.waitForTimeout(800);
  await page.click('#pause');
  const r = await page.evaluate(() => ({ pressed: document.getElementById('pause').getAttribute('aria-pressed'), paused: document.body.classList.contains('paused') }));
  await page.reload({ waitUntil: 'load' });
  const kept = await page.evaluate(() => document.body.classList.contains('paused'));
  assert(r.pressed === 'true' && r.paused && kept, JSON.stringify({ ...r, kept }));
  await ctx.close(); return { ...r, kept };
});
await special('light theme: pages render and pass axe', async () => {
  const ctx = await browser.newContext(desktop); const page = await ctx.newPage();
  await page.goto(`${base}/spec`, { waitUntil: 'load' });
  await page.click('[data-theme-set="light"]');
  const out = {};
  for (const u of ['/spec', '/fr/compliance', '/use', '/de/examples/life-insurance-savings', '/spec/read']) {
    await page.goto(base + u, { waitUntil: 'load' }); await page.evaluate(() => document.querySelectorAll('.rv').forEach((e) => e.classList.add('in'))); await page.waitForTimeout(100); await page.evaluate(SETTLED);
    assert(await page.evaluate(() => document.documentElement.dataset.theme === 'light'), `${u} is not light`);
    await page.evaluate(AXE);
    const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations'] })).violations.map((x) => `${x.id}: ${x.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
    assert(!v.length, `${u}: ${v.join('; ')}`); out[u] = 0;
  }
  await ctx.close(); return out;
});
await special('headers: content security policy, nosniff, referrer, permissions, caching', async () => {
  const get = async (u) => { const r = await fetch(base + u); return Object.fromEntries(r.headers); };
  const home = await get('/'), view = await get('/views/journey'), asset = await get('/' + fs.readFileSync(path.resolve('public/index.html'), 'utf8').match(/src="\/(assets\/site\.[^"]+)"/)[1]);
  assert(/script-src 'self' 'sha256-/.test(home['content-security-policy']) && !/unsafe-inline/.test(home['content-security-policy'].split('style-src')[0]), 'site CSP');
  assert(/style-src 'self' 'unsafe-inline' https:\/\/fonts.googleapis.com/.test(view['content-security-policy']), 'views CSP');
  assert(home['x-content-type-options'] === 'nosniff' && home['referrer-policy'] && home['permissions-policy'], 'security headers');
  assert(/immutable/.test(asset['cache-control']) && /max-age=300/.test(home['cache-control']), 'cache headers');
  return { home: home['cache-control'], asset: asset['cache-control'] };
});

await browser.close(); server?.close();
report.summary = { pagesChecked, failures: failures.length };
if (opt('report')) fs.writeFileSync(opt('report'), JSON.stringify({ ...report, failures }, null, 1));
console.log(`\n${pagesChecked} page loads (${langs.length} languages × ${widths.length} widths), ${failures.length} failures`);
for (const f of failures.slice(0, 80)) console.log('  ✗ ' + f);
process.exit(failures.length ? 1 : 0);
