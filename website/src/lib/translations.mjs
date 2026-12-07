// Translations of the repository's Markdown documents, for the site's pages in French, German and Luxembourgish.
//
// A translation lives at docs/translations/<lang>/<path of the English file>, e.g. docs/translations/fr/docs/specification.md,
// and starts with:
//
//   ---
//   translation_of: docs/specification.md
//   source_sha256: <the SHA-256 of the English file the translation was made from>
//   title: <a title, for a document whose English front matter has one (the blog)>
//   ---
//
// The English text is the reference: the specification is normative only in English. A translation keeps the English
// document's structure exactly (structure() and compare() below): the same headings, at the same depths, with the same
// numbers; the same code blocks, character for character; the same links and inline code. Its headings take the anchors
// of the English ones, so every link into a document, from GitHub or from another page, lands at the same place in
// every language. When the English file changes after a translation was made, the page says so and links the English.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Marked } from 'marked';

export const TRANSLATED_LANGS = ['fr', 'de', 'lb'];

export const translationFile = (lang, file) => `docs/translations/${lang}/${file}`;

export const sha256 = (text) => crypto.createHash('sha256').update(text, 'utf8').digest('hex');
// A document as committed: a checkout on Windows may turn its line endings into CRLF
const read = (file) => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

/** The front matter of a Markdown text, and the text after it */
export function frontMatter(text) {
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(text);
  const front = {};
  if (!fm) return { front, body: text };
  for (const line of fm[1].split('\n')) { const m = /^(\w+):\s*"?(.*?)"?$/.exec(line); if (m) front[m[1]] = m[2]; }
  return { front, body: text.slice(fm[0].length) };
}

/** The translation of a repository file into a language, or null: { text (without front matter), front, stale } */
export function readTranslation(REPO, lang, file) {
  if (!lang || lang === 'en') return null;
  const at = path.join(REPO, translationFile(lang, file));
  if (!fs.existsSync(at)) return null;
  const { front, body } = frontMatter(read(at));
  const english = read(path.join(REPO, file));
  return { text: body, front, file: translationFile(lang, file), stale: front.source_sha256 !== sha256(english) };
}

/** The number a heading starts with: "5.1", "12", or an appendix's letter ("Appendix A." → "A"); '' for none */
export function headingNumber(text) {
  const m = /^(\d+(?:\.\d+)*)\.?\s/.exec(text) || /^\S+\s([A-Z])\.\s/.exec(text);
  return m ? m[1] : '';
}

/** What a translation must keep of its English document */
export function structure(markdown) {
  const tokens = new Marked({ gfm: true }).lexer(frontMatter(markdown).body);
  const out = { headings: [], code: [], links: [], inline: [], tables: [] };
  const walk = (list) => {
    for (const tok of list || []) {
      if (tok.type === 'heading') out.headings.push({ depth: tok.depth, number: headingNumber(tok.text), text: tok.text });
      if (tok.type === 'code') out.code.push(tok.text);
      if (tok.type === 'codespan') out.inline.push(tok.text);
      if (tok.type === 'link') out.links.push(tok.href);
      if (tok.type === 'table') {
        out.tables.push(tok.header.length);
        for (const cell of [...tok.header, ...tok.rows.flat()]) walk(cell.tokens);
      }
      if (tok.tokens) walk(tok.tokens);
      if (tok.items) walk(tok.items);
    }
  };
  walk(tokens);
  return out;
}

const counts = (list) => list.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
function differs(name, en, tr, problems, show = (x) => x) {
  const a = counts(en), b = counts(tr);
  for (const [x, n] of a) if ((b.get(x) || 0) < n) problems.push(`${name} missing in the translation: ${show(x)}`);
  for (const [x, n] of b) if ((a.get(x) || 0) < n) problems.push(`${name} not in the English: ${show(x)}`);
}

/** The ways a translation's structure differs from its English document's: [] when it keeps it */
export function compare(english, translation) {
  const en = structure(english), tr = structure(translation), problems = [];
  if (en.headings.length !== tr.headings.length) problems.push(`${tr.headings.length} headings, the English has ${en.headings.length}`);
  en.headings.forEach((h, i) => {
    const t = tr.headings[i];
    if (!t) return;
    if (t.depth !== h.depth || t.number !== h.number) problems.push(`heading ${i + 1}: "${'#'.repeat(t.depth)} ${t.text}" stands where the English has "${'#'.repeat(h.depth)} ${h.text}"`);
  });
  if (en.code.length !== tr.code.length) problems.push(`${tr.code.length} code blocks, the English has ${en.code.length}`);
  en.code.forEach((c, i) => { if (tr.code[i] !== undefined && tr.code[i] !== c) problems.push(`code block ${i + 1} differs from the English: it must be kept exactly`); });
  differs('link', en.links, tr.links, problems);
  differs('inline code', en.inline, tr.inline, problems, (x) => `\`${x}\``);
  if (en.tables.join() !== tr.tables.join()) problems.push(`tables (columns): ${tr.tables.join(', ')}; the English: ${en.tables.join(', ')}`);
  return problems;
}

/** Every translation in the repository, checked against its English document: { file: problems[] } for those that differ */
export function checkAll(REPO) {
  const root = path.join(REPO, 'docs/translations'), found = {};
  if (!fs.existsSync(root)) return found;
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.md') ? [path.join(dir, e.name)] : []));
  for (const at of walk(root)) {
    const rel = path.relative(REPO, at), [, , lang, ...rest] = rel.split(path.sep), file = rest.join('/');
    if (rest.length === 0 || file === 'README.md' && rest.length === 1) continue;
    const problems = [];
    if (!TRANSLATED_LANGS.includes(lang)) problems.push(`${lang} is not a language of the site`);
    const english = path.join(REPO, file);
    if (!fs.existsSync(english)) { found[rel] = [`no English document at ${file}`]; continue; }
    const { front } = frontMatter(read(at));
    if (front.translation_of !== file) problems.push(`translation_of says "${front.translation_of || ''}", the file translates ${file}`);
    if (!/^[0-9a-f]{64}$/.test(front.source_sha256 || '')) problems.push('source_sha256 is missing');
    problems.push(...compare(read(english), read(at)));
    if (problems.length) found[rel] = problems;
  }
  return found;
}
