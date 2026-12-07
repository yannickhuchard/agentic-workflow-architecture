// Checks website/public before Firebase Hosting serves it (the hosting predeploy hook in ../firebase.json), with no
// dependency, so it runs wherever the deploy runs:
//
//   node website/predeploy.mjs
//
// - no text file has a carriage return: a checkout that turned the committed LF into CRLF (core.autocrlf on Windows)
//   would serve other bytes than the build made, and inline scripts whose hash is no longer in the Content-Security-Policy;
// - every inline script of every page, and the inline stylesheet of the site's pages, has its hash in the Hosting
//   headers of firebase.json.
//
// It exits 1 and names the files when either is not so; nothing is deployed then.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(HERE, 'public'), FIREBASE = path.join(HERE, '..', 'firebase.json');
const TEXT = /\.(html|css|js|mjs|json|md|txt|svg|xml|csv|webmanifest)$/i;

const files = [];
(function walk(d, rel) {
  for (const f of fs.readdirSync(d).sort()) {
    const a = path.join(d, f), r = rel ? `${rel}/${f}` : f;
    if (fs.statSync(a).isDirectory()) walk(a, r); else files.push(r);
  }
})(PUBLIC, '');

const headers = fs.readFileSync(FIREBASE, 'utf8');
const listed = new Set(headers.match(/'sha256-[A-Za-z0-9+/=]+'/g) || []);
const hash = (s) => `'sha256-${crypto.createHash('sha256').update(s, 'utf8').digest('base64')}'`;
const inline = (html, tag) => [...html.matchAll(new RegExp(`<${tag}(?![^>]*\\bsrc=)(?![^>]*type="application/(?:ld\\+)?json")[^>]*>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => m[1]).filter((s) => s.trim());

const problems = [];
if (headers.includes('\r')) problems.push('firebase.json has CRLF line endings');
for (const f of files.filter((x) => TEXT.test(x))) {
  const text = fs.readFileSync(path.join(PUBLIC, f), 'utf8');
  if (text.includes('\r')) { problems.push(`${f}: carriage returns (CRLF), not the committed bytes`); continue; }
  if (!f.endsWith('.html')) continue;
  for (const s of inline(text, 'script')) if (!listed.has(hash(s))) problems.push(`${f}: an inline script whose hash ${hash(s)} is not in firebase.json`);
  // The views and the downloads allow inline styles; the site's pages list their one stylesheet by its hash
  if (!/^(views|downloads)\//.test(f)) for (const s of inline(text, 'style')) if (!listed.has(hash(s))) problems.push(`${f}: an inline stylesheet whose hash ${hash(s)} is not in firebase.json`);
}

if (problems.length) {
  console.error(`website/public is not ready to deploy (${problems.length} problem${problems.length === 1 ? '' : 's'}):\n  ${problems.slice(0, 30).join('\n  ')}\n` +
    'Restore it as committed (git -c core.autocrlf=false checkout -- website/public firebase.json), or run npm run build in website/ and commit.');
  process.exit(1);
}
console.log(`website/public is ready to deploy: ${files.length} files, no CRLF, every inline script by its hash in firebase.json.`);
