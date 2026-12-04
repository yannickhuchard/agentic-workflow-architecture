// The pages of the built site, read from its sitemap: the checks and the review visit exactly what was built.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');
const SITE = 'https://agentic-workflow-architecture.web.app';
const LANGS = ['en', 'fr', 'de', 'lb'];

export function allPaths(lang) {
  const xml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].replace(SITE, ''));
  return urls.filter((u) => (lang === 'en' ? !/^\/(fr|de|lb)\//.test(u) : u.startsWith(`/${lang}/`)))
    .map((u) => ({ url: u, path: lang === 'en' ? u : u.replace(`/${lang}`, '') || '/' }));
}
export { LANGS, ROOT };
