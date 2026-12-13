#!/usr/bin/env node
// Builds the AWA website into website/public, from the content files in src/content (one per language), the
// page templates in src/pages, and the repository itself: the views, the examples' records, the specification,
// the governance files. Figures are computed here from the records, never typed.
//
//   node build.mjs            write website/public (and the Hosting headers in ../firebase.json)
//   node build.mjs --check    build into a temporary folder and compare it with website/public: exits 1 on a difference
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';
import { loadData } from './src/lib/data.mjs';
import { LANGS, COLLAPSE, documentFor, urlFor, SITE } from './src/lib/layout.mjs';
import { checkAll } from './src/lib/translations.mjs';
import { fill } from './src/lib/html.mjs';
import { formatters } from './src/lib/format.mjs';
import { PAGES } from './src/pages/index.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..');
const SRC = path.join(HERE, 'src');
const CHECK = process.argv.includes('--check');
const OUT = CHECK ? fs.mkdtempSync(path.join(os.tmpdir(), 'awa-site-')) : path.join(HERE, 'public.next');
const FINAL = path.join(HERE, 'public');

const sha = (buf, n = 10) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, n);
const b64 = (buf) => crypto.createHash('sha256').update(buf).digest('base64');
const write = (rel, content) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); };
// Text files are copied with LF line ends, so that a checkout with CRLF (Windows) builds the same site and the same script hashes
const TEXT = /\.(html|js|mjs|css|json|md|txt|svg|xml|csv)$/i;
const copy = (from, rel) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); if (TEXT.test(from)) fs.writeFileSync(f, fs.readFileSync(from, 'utf8').replace(/\r\n/g, '\n')); else fs.copyFileSync(from, f); };
function hashed(rel, content) { const ext = path.extname(rel); const name = `${rel.slice(0, -ext.length)}.${sha(content)}${ext}`; write(name, content); return name; }

// ---------------------------------------------------------------- content: four languages, the same keys
function flat(o, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(o)) {
    if (k.startsWith('_')) continue;
    if (v && typeof v === 'object' && !Array.isArray(v)) flat(v, `${prefix}${k}.`, out); else out[`${prefix}${k}`] = v;
  }
  return out;
}
const CONTENT = {};
for (const L of LANGS) CONTENT[L.code] = flat(JSON.parse(fs.readFileSync(path.join(SRC, 'content', `${L.code}.json`), 'utf8')));
{
  const problems = [];
  const en = Object.keys(CONTENT.en);
  for (const L of LANGS.slice(1)) {
    const keys = new Set(Object.keys(CONTENT[L.code]));
    for (const k of en) if (!keys.has(k)) problems.push(`${L.code}: missing ${k}`);
    for (const k of keys) if (!(k in CONTENT.en)) problems.push(`${L.code}: ${k} is not in en.json`);
    for (const k of en) if (Array.isArray(CONTENT.en[k]) !== Array.isArray(CONTENT[L.code][k]) || (Array.isArray(CONTENT.en[k]) && CONTENT.en[k].length !== CONTENT[L.code][k].length)) problems.push(`${L.code}: ${k} has another shape than in en.json`);
  }
  if (problems.length) { console.error(`The content files disagree:\n  ${problems.join('\n  ')}`); process.exit(1); }
}

// ---------------------------------------------------------------- data from the repository
const data = loadData(REPO);

// ---------------------------------------------------------------- assets
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const assets = { fonts: {}, img: {} };
for (const f of fs.readdirSync(path.join(SRC, 'fonts')).filter((x) => x.endsWith('.woff2')).sort()) assets.fonts[f] = hashed(`assets/fonts/${f}`, fs.readFileSync(path.join(SRC, 'fonts', f)));
for (const f of fs.readdirSync(path.join(SRC, 'img')).sort()) assets.img[f] = hashed(`assets/img/${f}`, fs.readFileSync(path.join(SRC, 'img', f)));
assets.social = assets.img['social.jpg'] || '';
// the home page's short film, one per language, and what its music is (src/media/teaser.json)
assets.media = {};
const MEDIA = path.join(SRC, 'media');
if (fs.existsSync(MEDIA)) for (const f of fs.readdirSync(MEDIA).filter((x) => x.endsWith('.mp4')).sort()) assets.media[f] = hashed(`assets/media/${f}`, fs.readFileSync(path.join(MEDIA, f)));
assets.teaser = fs.existsSync(path.join(MEDIA, 'teaser.json')) ? JSON.parse(fs.readFileSync(path.join(MEDIA, 'teaser.json'), 'utf8')) : {};
for (const f of fs.readdirSync(path.join(SRC, 'static'))) copy(path.join(SRC, 'static', f), f);

// fonts: Inter and Space Grotesk, Latin and Latin Extended (ë, ç, œ), variable weight
const RANGES = {
  latin: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
  'latin-ext': 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF',
};
const fontCss = [['Inter', 'Inter', '400 700'], ['Space Grotesk', 'SpaceGrotesk', '500 700']].flatMap(([family, file, weight]) => ['latin-ext', 'latin'].map((r) =>
  `@font-face{font-family:'${family}';font-style:normal;font-weight:${weight};font-display:swap;src:url(/${assets.fonts[`${file}-${r}.woff2`]}) format('woff2');unicode-range:${RANGES[r]}}`)).join('');
const collapseCss = LANGS.map((L) => `@media (max-width:${COLLAPSE[L.code] - 1}px){html[lang=${L.code}] .links,html[lang=${L.code}] .tools .gh,html[lang=${L.code}] .tools .lang{display:none}html[lang=${L.code}] .menu-btn{display:inline-flex}html[lang=${L.code}] .connect .long{display:none}html[lang=${L.code}] .connect .short{display:inline!important}}`).join('');
const cssSource = fontCss + fs.readFileSync(path.join(SRC, 'assets', 'site.css'), 'utf8').replace(/\r\n/g, '\n') + collapseCss;
assets.css = (await esbuild.transform(cssSource, { loader: 'css', minify: true, target: ['chrome110', 'firefox115', 'safari16'] })).code.trim();
assets.headScript = "(function(d){var e=d.documentElement;e.classList.remove('no-js');try{var t=localStorage.getItem('awa.theme');if(t==='light'||(t==='system'&&matchMedia('(prefers-color-scheme: light)').matches))e.setAttribute('data-theme','light')}catch(_){}})(document)";

async function bundle(entry, format, extra = {}) {
  const r = await esbuild.build({ entryPoints: [path.join(SRC, 'js', entry)], bundle: true, minify: true, format, target: ['es2020'], write: false, legalComments: 'eof', logLevel: 'error', ...extra });
  return r.outputFiles[0].contents;
}
assets.sceneWorker = hashed('assets/scene-worker.js', await bundle('scene/worker.js', 'iife'));
assets.sceneMain = hashed('assets/scene-main.js', await bundle('scene/main-thread.js', 'esm'));
assets.siteJs = hashed('assets/site.js', await bundle('site.js', 'esm', { define: { SCENE_WORKER: JSON.stringify('/' + assets.sceneWorker), SCENE_MAIN: JSON.stringify('/' + assets.sceneMain) }, external: ['/assets/*'] }));
write('assets/THIRD-PARTY.txt', `three.js 0.170.0 (MIT), bundled in ${assets.sceneWorker} and ${assets.sceneMain}:\n\n${fs.readFileSync(path.join(HERE, 'node_modules/three/LICENSE'), 'utf8')}\nInter and Space Grotesk (SIL Open Font License 1.1), in assets/fonts: see src/fonts/LICENSE.md in the repository.\n`);

// posters of the 3D scene, inline in the pages
const posters = {};
for (const f of fs.readdirSync(path.join(SRC, 'posters')).filter((x) => x.endsWith('.svg'))) posters[f.slice(0, -4)] = fs.readFileSync(path.join(SRC, 'posters', f), 'utf8').replace(/\r\n/g, '\n').trim(); // inlined in the pages: LF on every checkout
const anchors = JSON.parse(fs.readFileSync(path.join(SRC, 'posters', 'anchors.json'), 'utf8'));

// ---------------------------------------------------------------- the views, the records, the downloads
const VIS = path.join(REPO, 'tools/visualization');
const viewFiles = [];
(function walk(dir, rel) {
  for (const f of fs.readdirSync(dir).sort()) {
    const abs = path.join(dir, f), r = rel ? `${rel}/${f}` : f;
    if (fs.statSync(abs).isDirectory()) { walk(abs, r); continue; }
    if (/\.(mjs|md)$/.test(f) && !/DESIGN\.md$/.test(f)) continue;          // Node scripts and documentation stay in the repository
    if (/^(index|live)\.html$/.test(r)) continue;                          // the 2D/3D diagram and the live page load scripts from other hosts
    if (r === 'awa-open.js') continue;                                     // served whole, with its words and the map, under /open/ (below)
    copy(abs, `views/${r}`); viewFiles.push(r);
  }
})(VIS, '');
// the page that opens a folder of AWA documents: the index.html an assistant hands over loads this one script, from any
// address (file:// included), and its typefaces beside it (tools/visualization/awa-open.js). v1 is the page's format
const { open_bundle } = await import(pathToFileURL(path.join(VIS, 'awa-open-bundle.mjs')).href);
write('open/v1/awa-open.js', open_bundle());
copy(path.join(VIS, 'awa-fonts.css'), 'open/v1/awa-fonts.css');
for (const f of fs.readdirSync(path.join(VIS, 'fonts')).sort()) copy(path.join(VIS, 'fonts', f), `open/v1/fonts/${f}`);
const dataFiles = [];
const mirror = (rel) => { copy(path.join(REPO, rel), `data/${rel}`); dataFiles.push(rel); };
for (const E of Object.values(data.examples)) {
  mirror(E.recordPath);
  if (E.optionsPath) mirror(E.optionsPath);
  const recDir = path.join(REPO, E.dir, 'recommendations');
  if (fs.existsSync(recDir)) (function walk(d, rel) { for (const f of fs.readdirSync(d).sort()) { const a = path.join(d, f); if (fs.statSync(a).isDirectory()) walk(a, `${rel}/${f}`); else if (f.endsWith('.json')) mirror(`${rel}/${f}`); } })(recDir, `${E.dir}/recommendations`);
}
for (const f of ['valoria-life.DESIGN.md', 'valoria-life.svg', 'valoria-life-dark.svg']) mirror(`tools/visualization/brands/${f}`);
for (const [id, list] of Object.entries(data.dossiers)) for (const e of list) for (const f of Object.values(e.files)) copy(path.join(REPO, e.dir, f.file), `downloads/${id}/${f.file}`);
for (const [id, ev] of Object.entries(data.evidence)) if (ev.files) for (const f of ev.files) copy(path.join(REPO, ev.dir, f.name), `downloads/${id}/${f.name}`);
copy(path.join(REPO, 'docs/specification.md'), 'spec/specification.md');
for (const s of data.spec.schemas) copy(path.join(REPO, 'spec/json-schema', s.file), `spec/schemas/${s.file}`);

// ---------------------------------------------------------------- translations of the documents: each keeps its English structure
{
  const differing = checkAll(REPO);
  if (Object.keys(differing).length) {
    for (const [file, problems] of Object.entries(differing)) console.error(`${file}:\n  ${problems.slice(0, 20).join('\n  ')}`);
    throw new Error(`${Object.keys(differing).length} translation(s) differ from their English structure (node website/scripts/check-translation.mjs)`);
  }
}

// ---------------------------------------------------------------- pages
const pageList = [];
const routes = new Set(PAGES.flatMap((P) => (P.paths ? P.paths(data) : [P.path])));
for (const L of LANGS) {
  const dict = CONTENT[L.code];
  const t = (k) => { if (!(k in dict)) throw new Error(`No string ${k} in ${L.code}.json`); return dict[k]; };
  const f = formatters(L, t);
  for (const P of PAGES) {
    for (const p of (P.paths ? P.paths(data) : [P.path])) {
      if (p === '/404' && L.code !== 'en') continue; // one page not found, in the four languages
      const c = { lang: L.code, L, t, fill, data, posters, anchors, assets, url: (x) => urlFor(L.code, x), routes, REPO, tl: (lang, k) => CONTENT[lang][k], path: p, urlIn: (lang, x) => urlFor(lang, x), ...f };
      c.link = (h) => { const [p0, hash] = String(h).split('#'); return routes.has(p0) ? urlFor(L.code, p0) + (hash ? `#${hash}` : '') : h; };
      const page = P.page(c, p);
      c.page = { path: p, ...page };
      const html = documentFor(c, page.body);
      const file = p === '/' ? 'index.html' : p === '/404' ? '404.html' : `${p.slice(1)}.html`;
      write(L.prefix ? `${L.prefix.slice(1)}/${file}` : file, html);
      if (p !== '/404' && !page.noindex) pageList.push({ lang: L.code, path: p });
    }
  }
}

// sitemap and robots
{
  const paths = [...new Set(pageList.map((x) => x.path))];
  const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'];
  for (const p of paths) for (const L of LANGS) {
    xml.push(`<url><loc>${SITE}${urlFor(L.code, p)}</loc>${LANGS.map((x) => `<xhtml:link rel="alternate" hreflang="${x.code}" href="${SITE}${urlFor(x.code, p)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${urlFor('en', p)}"/></url>`);
  }
  xml.push('</urlset>', '');
  write('sitemap.xml', xml.join('\n'));
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /mcp\n\nSitemap: ${SITE}/sitemap.xml\n`);
}

// ---------------------------------------------------------------- Hosting headers: a content security policy that allows what each part loads
const inlineHashes = (html, tag) => [...html.matchAll(new RegExp(`<${tag}(?![^>]*\\bsrc=)(?![^>]*type="application/json")[^>]*>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => m[1]).filter((s) => s.trim()).map((s) => `'sha256-${b64(s)}'`);
const siteScripts = [`'sha256-${b64(assets.headScript)}'`];
const siteStyles = [`'sha256-${b64(assets.css)}'`];
const viewScripts = new Set(), downloadScripts = new Set();
for (const r of viewFiles.filter((x) => x.endsWith('.html'))) for (const h of inlineHashes(fs.readFileSync(path.join(OUT, 'views', r), 'utf8'), 'script')) viewScripts.add(h);
(function walk(d) { if (!fs.existsSync(d)) return; for (const f of fs.readdirSync(d)) { const a = path.join(d, f); if (fs.statSync(a).isDirectory()) walk(a); else if (f.endsWith('.html')) for (const h of inlineHashes(fs.readFileSync(a, 'utf8'), 'script')) downloadScripts.add(h); } })(path.join(OUT, 'downloads'));
const csp = (o) => Object.entries(o).map(([k, v]) => `${k} ${v}`.trim()).join('; ');
const common = { 'object-src': "'none'", 'base-uri': "'self'", 'form-action': "'self'", 'upgrade-insecure-requests': '' };
const SITE_CSP = csp({ 'default-src': "'self'", 'script-src': `'self' ${siteScripts.join(' ')}`, 'style-src': `'self' ${siteStyles.join(' ')}`, 'img-src': "'self' data:", 'font-src': "'self'", 'connect-src': "'self'", 'worker-src': "'self'", 'frame-src': "'self'", 'frame-ancestors': "'self'", 'manifest-src': "'self'", ...common });
const VIEWS_CSP = csp({ 'default-src': "'self'", 'script-src': `'self' ${[...viewScripts].sort().join(' ')}`, 'style-src': "'self' 'unsafe-inline' https://fonts.googleapis.com", 'img-src': "'self' data: blob:", 'font-src': "'self' data: https://fonts.gstatic.com", 'connect-src': "'self'", 'frame-src': "'self' blob:", 'frame-ancestors': "'self'", ...common });
const DOWNLOADS_CSP = csp({ 'default-src': "'none'", 'script-src': [...downloadScripts].sort().join(' ') || "'none'", 'style-src': "'unsafe-inline' https://fonts.googleapis.com", 'img-src': "'self' data:", 'font-src': 'https://fonts.gstatic.com', 'frame-ancestors': "'self'", 'base-uri': "'none'", 'form-action': "'none'" });
const security = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=(), browsing-topics=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];
const headers = [
  { source: '**', headers: [{ key: 'Content-Security-Policy', value: SITE_CSP }, ...security, { key: 'Cache-Control', value: 'public, max-age=300, must-revalidate' }] },
  { source: '/assets/**', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
  { source: '/views/**', headers: [{ key: 'Content-Security-Policy', value: VIEWS_CSP }, { key: 'Cache-Control', value: 'public, max-age=3600' }] },
  { source: '/data/**', headers: [{ key: 'Cache-Control', value: 'public, max-age=3600' }, { key: 'Access-Control-Allow-Origin', value: '*' }] },
  { source: '/downloads/**', headers: [{ key: 'Content-Security-Policy', value: DOWNLOADS_CSP }, { key: 'Cache-Control', value: 'public, max-age=3600' }] },
  { source: '/open/**', headers: [{ key: 'Cache-Control', value: 'public, max-age=3600' }, { key: 'Access-Control-Allow-Origin', value: '*' }, { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' }] },
  { source: '/spec/schemas/**', headers: [{ key: 'Cache-Control', value: 'public, max-age=3600' }, { key: 'Access-Control-Allow-Origin', value: '*' }] },
  { source: '/mcp', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
  { source: '/health', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
];
const fbPath = path.join(REPO, 'firebase.json');
const fb = JSON.parse(fs.readFileSync(fbPath, 'utf8'));
fb.hosting.headers = headers;
const fbText = JSON.stringify(fb, null, 2) + '\n';

// ---------------------------------------------------------------- finish: compare (--check) or replace public/
function listFiles(dir) { const out = []; (function walk(d, rel) { if (!fs.existsSync(d)) return; for (const f of fs.readdirSync(d).sort()) { const a = path.join(d, f), r = rel ? `${rel}/${f}` : f; if (fs.statSync(a).isDirectory()) walk(a, r); else out.push(r); } })(dir, ''); return out; }
if (CHECK) {
  const a = listFiles(OUT), b = listFiles(FINAL);
  const diffs = [];
  const sb = new Set(b);
  for (const f of a) { if (!sb.has(f)) diffs.push(`missing in public: ${f}`); else if (!fs.readFileSync(path.join(OUT, f)).equals(fs.readFileSync(path.join(FINAL, f)))) diffs.push(`differs: ${f}`); }
  const sa = new Set(a);
  for (const f of b) if (!sa.has(f)) diffs.push(`not made by the build: ${f}`);
  if (fs.readFileSync(fbPath, 'utf8') !== fbText) diffs.push('firebase.json: the Hosting headers differ from the build\'s');
  fs.rmSync(OUT, { recursive: true, force: true });
  if (diffs.length) { console.error(`website/public is not what the build makes (${diffs.length} differences). Run npm run build in website/ and commit.\n  ${diffs.slice(0, 40).join('\n  ')}`); process.exit(1); }
  console.log(`website/public is up to date: ${a.length} files, ${pageList.length} pages in ${LANGS.length} languages.`);
} else {
  fs.rmSync(FINAL, { recursive: true, force: true });
  fs.renameSync(OUT, FINAL);
  fs.writeFileSync(fbPath, fbText);
  console.log(`Built website/public: ${listFiles(FINAL).length} files, ${pageList.length} pages in ${LANGS.length} languages.`);
}
