// Checks the catalogues of the views and the dossier (tools/visualization/i18n/<lang>.js) against the English one:
// every key in every language, or listed as an explicit fallback; no key the code never asks for; the same
// placeholders as the English message; every plural form the language needs; the glossary in every language.
//
//   node tools/visualization/i18n.check.mjs
//
// A message may use a variant of an English placeholder that the code passes alongside it: {x} for {x_lower} (German
// and Luxembourgish keep capitals), {nouns} for {noun}, or the count {n} of a list it names.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..');
const require = createRequire(import.meta.url);
const I18N = require('./awa-i18n.js');
const glossary = require('./awa-glossary.js');
const failures = [];
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${what}`); if (!ok) failures.push(what); };

const en = I18N.catalogue('en').messages;
const others = I18N.LANGS.filter(l => l !== 'en');

/** The placeholders of a message, and its plurals with their options */
function shape(src) {
    const names = new Set(), plurals = [];
    const walk = nodes => { for (const n of nodes) if (n && typeof n === 'object') { if (n.arg) names.add(n.arg); if (n.type === 'plural') plurals.push(n); for (const o of Object.values(n.options || {})) walk(o); } };
    walk(I18N.parse(src));
    return { names, plurals };
}
/** What a translation may put in place of an English placeholder */
const VARIANTS = { noun: ['nouns'] };
const same = (key, a, b) => {
    const norm = x => x.replace(/_lower$/, '');
    const A = new Set([...a].map(norm)), B = new Set([...b].map(norm));
    for (const x of B) if (!A.has(x) && !(Object.entries(VARIANTS).some(([k, v]) => A.has(k) && v.includes(x))) && !(x === 'n' && ['names', 'dates'].some(l => A.has(l)))) return false;
    for (const x of A) if (!B.has(x) && !(VARIANTS[x] || []).some(v => B.has(v))) return false;
    return true;
};

// 1. every message parses
let bad = 0;
for (const lang of I18N.LANGS) for (const [k, v] of Object.entries(I18N.catalogue(lang).messages)) { try { I18N.parse(v); } catch (e) { bad++; console.log(`      ${lang} ${k}: ${e.message}`); } }
check(bad === 0, `every message of ${I18N.LANGS.length} catalogues parses`);

// 2. every key in every language, or an explicit fallback
const glossKeys = new Set([...glossary.groups.map(g => `gloss.group.${g.id}`), ...glossary.terms.flatMap(t => ['term', 'def', 'aliases'].map(f => `gloss.${t.id}.${f}`))]);
for (const lang of others) {
    const c = I18N.catalogue(lang), m = c.messages, fallback = new Set(c.fallback || []);
    const missing = Object.keys(en).filter(k => !(k in m) && !fallback.has(k));
    const extra = Object.keys(m).filter(k => !(k in en) && !glossKeys.has(k));
    const gloss = [...glossKeys].filter(k => !(k in m) && !fallback.has(k));
    if (missing.length) console.log(`      ${lang} misses ${missing.slice(0, 8).join(', ')}${missing.length > 8 ? ' …' : ''}`);
    if (extra.length) console.log(`      ${lang} has keys English does not: ${extra.slice(0, 8).join(', ')}`);
    check(!missing.length, `${I18N.NAMES[lang]}: all ${Object.keys(en).length} English keys${fallback.size ? `, ${fallback.size} falling back to English by choice` : ''}`);
    check(!extra.length, `${I18N.NAMES[lang]}: no key English does not have`);
    check(!gloss.length, `${I18N.NAMES[lang]}: the glossary's ${glossary.terms.length} terms and ${glossary.groups.length} groups${gloss.length ? `, missing ${gloss.slice(0, 4).join(', ')}` : ''}`);
}

// 3. the same placeholders, and every plural form the language needs
for (const lang of others) {
    const m = I18N.catalogue(lang).messages, rules = new Intl.PluralRules(I18N.localeFor(lang, 'PluralRules') || 'en');
    const needed = new Set(); for (let n = 0; n <= 1000; n++) needed.add(rules.select(n));
    const diff = [], forms = [];
    for (const [k, v] of Object.entries(m)) {
        if (!(k in en)) continue;
        const E = shape(en[k]), L = shape(v);
        if (!same(k, E.names, L.names)) diff.push(`${k} {${[...E.names].join(',')}} ≠ {${[...L.names].join(',')}}`);
        for (const p of L.plurals) {
            // a plural English writes with exact numbers and "other" alone says the same words for every count
            const e = E.plurals.find(x => x.arg === p.arg);
            if (e && Object.keys(e.options).every(o => o === 'other' || o.startsWith('='))) continue;
            for (const cat of needed) if (!(cat in p.options)) forms.push(`${k} (${p.arg}: ${cat})`);
        }
    }
    for (const d of diff.slice(0, 6)) console.log(`      ${lang} ${d}`);
    check(!diff.length, `${I18N.NAMES[lang]}: the same placeholders as English`);
    for (const f of forms.slice(0, 6)) console.log(`      ${lang} plural misses ${f}`);
    check(!forms.length, `${I18N.NAMES[lang]}: every plural has the forms ${[...needed].join(', ')}`);
}

// 4. no key the code never asks for. A key is asked for by its name in quotes, or by a prefix the code completes
const sources = [
    ...fs.readdirSync(here).filter(f => /\.(js|html|mjs)$/.test(f) && !/\.check\.mjs$/.test(f)).map(f => path.join(here, f)),
    ...['tools/dossier/dossier.mjs', 'tools/dossier/make-dossiers.mjs'].map(f => path.join(root, f)),
    // the MCP widgets' bridges say their own words from the same catalogues
    ...(fs.existsSync(path.join(root, 'apps/mcp-server/src/widgets')) ? fs.readdirSync(path.join(root, 'apps/mcp-server/src/widgets')).filter(f => f.endsWith('.js')).map(f => path.join(root, 'apps/mcp-server/src/widgets', f)) : []),
].filter(f => fs.existsSync(f));
const text = sources.map(f => fs.readFileSync(f, 'utf-8')).join('\n');
const literal = new Set(), prefixes = new Set();
for (const m of text.matchAll(/['"`]([a-z][a-z0-9_]*(?:\.[A-Za-z0-9_\-]+)+)['"`]/g)) literal.add(m[1]);
for (const m of text.matchAll(/[`]([a-z][a-z0-9_]*(?:\.[A-Za-z0-9_\-]+)*\.)\$\{/g)) prefixes.add(m[1]);
for (const m of text.matchAll(/['"]([a-z][a-z0-9_]*(?:\.[A-Za-z0-9_\-]+)*\.)['"]\s*\+/g)) prefixes.add(m[1]);
const unused = Object.keys(en).filter(k => !literal.has(k) && ![...prefixes].some(p => k.startsWith(p)));
for (const k of unused.slice(0, 10)) console.log(`      unused ${k}`);
check(!unused.length, `every English key is asked for by the code (${Object.keys(en).length} keys, ${prefixes.size} prefixes completed at run time)`);

// 5. a missing key falls back to English, and the fallback is reported
globalThis.AWA_I18N_QUIET = true;
const fell = I18N.t('fr', 'no.such.key.for.the.check', {}), said = I18N.t('fr', 'ui.language'), lost = I18N.missing()['no.such.key.for.the.check'] || [];
check(said !== en['ui.language'] && fell === '' && lost.includes('fr'), 'a missing key falls back to English (or to nothing, when English has none) and is reported by I18N.missing()');

// 6. what each catalogue holds, and the locales this runtime uses
for (const lang of I18N.LANGS) {
    const c = I18N.catalogue(lang), n = Object.keys(c.messages).length;
    const locs = ['DateTimeFormat', 'NumberFormat', 'PluralRules'].map(k => `${k} ${I18N.localeFor(lang, k) || 'own tables'}`).join(', ');
    console.log(`      ${lang}: ${n} messages; ${I18N.LOCALES[lang]}: ${locs}${c.review ? `; ${c.review}` : ''}`);
}
for (const note of I18N.fallbacks()) console.log(`      ${note}`);

console.log(failures.length ? `\n${failures.length} check(s) failed` : '\nall checks passed');
process.exit(failures.length ? 1 : 0);
