#!/usr/bin/env node
// A static server for website/public that behaves as Firebase Hosting does for this site: cleanUrls, the headers of
// ../firebase.json (matched in order, later rules winning, as the Hosting emulator does), /404.html, and gzip.
// For the checks, when the Firebase emulator is not at hand:  node test/serve.mjs [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../public');
const FB = JSON.parse(fs.readFileSync(path.resolve(HERE, '../../firebase.json'), 'utf8')).hosting;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.avif': 'image/avif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.pdf': 'application/pdf', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.jsonl': 'application/x-ndjson' };

/** Firebase's glob: ** any path, * one segment */
function glob(pattern) {
  const re = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '\u0000').replace(/\*/g, '[^/]*').replace(/\u0000/g, '.*');
  return new RegExp(`^${re}$`);
}
const RULES = (FB.headers || []).map((r) => ({ re: glob(r.source), headers: r.headers }));

function resolve(urlPath) {
  const p = decodeURIComponent(urlPath);
  if (p.includes('..')) return null;
  const tries = p.endsWith('/') ? [`${p}index.html`] : [p, `${p}.html`, `${p}/index.html`];
  for (const t of tries) { const f = path.join(ROOT, t); if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile()) return f; }
  return null;
}

export function serve(port = 0) {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    let p = url.pathname;
    if (FB.cleanUrls && /\.html$/.test(p) && p !== '/404.html') { res.writeHead(301, { Location: p.replace(/(index)?\.html$/, '') + url.search }); res.end(); return; }
    let file = resolve(p), status = 200;
    if (!file) { file = path.join(ROOT, '404.html'); status = 404; }
    const headers = {};
    for (const r of RULES) if (r.re.test(p)) for (const h of r.headers) headers[h.key] = h.value;
    headers['Content-Type'] = TYPES[path.extname(file)] || 'application/octet-stream';
    let body = fs.readFileSync(file);
    if (/gzip/.test(req.headers['accept-encoding'] || '') && /text|json|javascript|svg|xml|markdown/.test(headers['Content-Type'])) { body = zlib.gzipSync(body); headers['Content-Encoding'] = 'gzip'; }
    headers['Content-Length'] = body.length;
    res.writeHead(status, headers); res.end(req.method === 'HEAD' ? undefined : body);
  });
  return new Promise((r) => server.listen(port, '127.0.0.1', () => r(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const s = await serve(Number(process.argv[2]) || 5000);
  console.log(`website/public on http://127.0.0.1:${s.address().port}`);
}
