// Every internal link of the built site resolves, and every anchor it names exists. Read from the files, no browser.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './pages.mjs';

function resolveFile(p) {
  const tries = p.endsWith('/') ? [`${p}index.html`] : [p, `${p}.html`, `${p}/index.html`];
  for (const t of tries) { const f = path.join(ROOT, decodeURIComponent(t)); if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile()) return f; }
  return null;
}
const idsCache = new Map();
function idsOf(file) {
  if (!idsCache.has(file)) idsCache.set(file, new Set([...fs.readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return idsCache.get(file);
}

export function checkLinks() {
  const htmlFiles = [];
  (function walk(d) { for (const f of fs.readdirSync(d)) { const a = path.join(d, f); if (fs.statSync(a).isDirectory()) { if (!['views', 'downloads', 'data'].includes(f) || d !== ROOT) walk(a); } else if (f.endsWith('.html')) htmlFiles.push(a); } })(ROOT);
  const problems = [];
  let links = 0, anchors = 0;
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');
    const here = '/' + path.relative(ROOT, file).replace(/\.html$/, '').replace(/(^|\/)index$/, '$1');
    for (const m of html.matchAll(/\s(?:href|src|srcset)="([^"]+)"/g)) {
      let url = m[1].replace(/&amp;/g, '&');
      if (/^(https?:|mailto:|data:|blob:)/.test(url)) continue;
      links++;
      const [beforeHash, hash] = url.split('#');
      const [p, query] = beforeHash.split('?');
      const target = p === '' ? file : resolveFile(p);
      if (!target) { problems.push(`${here}: ${url} does not resolve`); continue; }
      // the views load the record and the options the link names
      if (query) for (const [k, v] of new URLSearchParams(query)) if ((k === 'data' || k === 'options') && !resolveFile(v)) problems.push(`${here}: ${url} names ${k}=${v}, which does not exist`);
      if (hash && target.endsWith('.html') && !/[\\/](views|downloads)[\\/]/.test(target)) {
        anchors++;
        if (!idsOf(target).has(decodeURIComponent(hash))) problems.push(`${here}: ${url}: no element with id "${hash}"`);
      }
    }
  }
  return { pages: htmlFiles.length, links, anchors, problems };
}

if (process.argv[1] && process.argv[1].endsWith('links.mjs')) {
  const r = checkLinks();
  console.log(`${r.pages} pages, ${r.links} internal links, ${r.anchors} anchors: ${r.problems.length} problems`);
  for (const p of r.problems.slice(0, 50)) console.log('  ' + p);
  process.exit(r.problems.length ? 1 : 0);
}
