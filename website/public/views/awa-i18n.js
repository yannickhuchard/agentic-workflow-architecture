// AWA i18n: the words of the views, the dossier and the glossary in English (the source and the default), French,
// German and Luxembourgish.
//
// One file, no dependency. In a browser it defines window.AWA_I18N and reads the catalogues that i18n/<lang>.js
// define (window.AWA_I18N_CATALOGUES); in Node, require() it and it loads them from i18n/ beside it. The lookup and
// the formatting need no DOM; the language switcher at the end is for pages.
//
//   const I18N = require('./awa-i18n.js');
//   const t = I18N.translator('fr');
//   t('dossier.figure.reached', { count: 3, of: 6 })          // a message of the catalogue, with its values
//   t.date(Date.parse('2026-12-03'), 'day_month')             // "3 déc." in the language's locale, in UTC
//   t.list(['Léa', 'Marc', 'Ana'])                             // "Léa, Marc et Ana"
//
// Messages are ICU-like: {name}, {n, plural, =0 {…} one {# …} other {# …}} (categories from Intl.PluralRules, # the
// number), {k, select, a {…} other {…}} and {n, number}. A key missing in a language falls back to English and is
// noted (I18N.missing()); a key missing everywhere gives an empty text, never the key. In a select, a value that is
// missing or empty chooses the option __none. tools/visualization/i18n.check.mjs
// checks the catalogues.
(function (root) {
'use strict';

/** The languages, in the order a switcher lists them, with their names in their own language */
const LANGS = ['en', 'fr', 'de', 'lb'];
const NAMES = { en: 'English', fr: 'Français', de: 'Deutsch', lb: 'Lëtzebuergesch' };
/** The locale of each language: Luxembourg's for French, German and Luxembourgish, British English for English */
const LOCALES = { en: 'en-GB', fr: 'fr-LU', de: 'de-LU', lb: 'lb-LU' };
/** Where a runtime's Intl has no data for a locale, the closest one it may have (Chromium has none for lb-LU) */
const CLOSEST = { 'en-GB': ['en'], 'fr-LU': ['fr-BE', 'fr'], 'de-LU': ['de-AT', 'de'], 'lb-LU': ['lb', 'de-LU', 'de'] };
const DECIMAL = { en: '.', fr: ',', de: ',', lb: ',' };
/** Luxembourgish month and weekday names, for a runtime whose Intl has no lb data (the same as ICU's lb data) */
const LB = {
    months: ['Januar', 'Februar', 'Mäerz', 'Abrëll', 'Mee', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
    short: ['Jan.', 'Feb.', 'Mäe.', 'Abr.', 'Mee', 'Juni', 'Juli', 'Aug.', 'Sep.', 'Okt.', 'Nov.', 'Dez.'],
    weekdays: ['Sonndeg', 'Méindeg', 'Dënschdeg', 'Mëttwoch', 'Donneschdeg', 'Freideg', 'Samschdeg'],
};

// ---------------------------------------------------------------- the catalogues
const store = root.AWA_I18N_CATALOGUES || (root.AWA_I18N_CATALOGUES = {});
function catalogue(lang) {
    if (store[lang]) return store[lang];
    if (LANGS.includes(lang) && typeof require === 'function' && typeof __dirname === 'string') {
        try { store[lang] = require(require('path').join(__dirname, 'i18n', `${lang}.js`)); } catch (error) { store[lang] = null; }
    }
    return store[lang] || null;
}
/** The languages whose catalogue is there */
const available = () => LANGS.filter(l => catalogue(l));

// ---------------------------------------------------------------- choosing the language
const ALIAS = { ltz: 'lb', lu: 'lb', fra: 'fr', fre: 'fr', deu: 'de', ger: 'de', eng: 'en', gsw: 'de' };
/** "fr-BE" → "fr", "lb-LU" → "lb", "LTZ" → "lb"; null for a language AWA does not have */
function norm(tag) {
    if (typeof tag !== 'string' || !tag.trim()) return null;
    const p = tag.trim().toLowerCase().split(/[-_]/)[0], l = ALIAS[p] || p;
    return LANGS.includes(l) && catalogue(l) ? l : null;
}
/** The first of the candidates AWA has a catalogue for, in order: each a tag or a list of tags. English otherwise */
function choose(...candidates) {
    for (const c of candidates) for (const tag of Array.isArray(c) ? c : [c]) { const l = norm(tag); if (l) return l; }
    return 'en';
}

// ---------------------------------------------------------------- Intl, with the closest locale when one is missing
const notes = new Set();
const resolved = {};
/** The locale `kind` (DateTimeFormat, NumberFormat, PluralRules, ListFormat) uses for a language here */
function localeFor(lang, kind) {
    const want = LOCALES[lang] || 'en-GB', key = `${kind}|${want}`;
    if (resolved[key] !== undefined) return resolved[key];
    const has = loc => { try { return !!(Intl[kind] && Intl[kind].supportedLocalesOf([loc]).length); } catch (error) { return false; } };
    let got = has(want) ? want : null;
    if (!got) {
        got = (CLOSEST[want] || []).find(has) || null;
        notes.add(got ? `${want}: Intl.${kind} has no data here; ${got} is used` : `${want}: Intl.${kind} has no data here; AWA's own tables are used`);
    }
    resolved[key] = got;
    return got;
}
const cache = new Map();
const intl = (kind, locale, opts) => { const k = `${kind}|${locale}|${JSON.stringify(opts)}`; if (!cache.has(k)) cache.set(k, new Intl[kind](locale, opts)); return cache.get(k); };
function plural(lang, n) {
    const loc = localeFor(lang, 'PluralRules');
    if (loc) return intl('PluralRules', loc, {}).select(n);
    return n === 1 ? 'one' : 'other';
}

// ---------------------------------------------------------------- numbers, dates, lists
/** A number as it is written in a sentence: no grouping, the language's decimal sign (English: exactly as String(n)) */
const plain = (lang, n) => (typeof n === 'number' && lang !== 'en' ? String(n).replace('.', DECIMAL[lang] || '.') : String(n));
/** n.toFixed(d) with the language's decimal sign */
const fixed = (lang, n, d) => plain(lang, Number(n).toFixed(d)).replace('.', DECIMAL[lang] || '.');
/** A number with the language's grouping and decimal signs, by Intl.NumberFormat */
function number(lang, n, opts = {}) {
    const loc = localeFor(lang, 'NumberFormat');
    if (loc) return intl('NumberFormat', loc, opts).format(n);
    return String(n);
}
/** A share in percent: "12%" in English, "12 %" with a no-break space in French, German and Luxembourgish */
const percent = (lang, p) => `${plain(lang, p)}${lang === 'en' ? '' : ' '}%`;
/** An amount of money with its currency, by Intl.NumberFormat (a code, "EUR", or nothing) */
function money(lang, amount, currency, digits) {
    const opts = digits === undefined ? {} : { minimumFractionDigits: digits, maximumFractionDigits: digits };
    if (currency && /^[A-Z]{3}$/.test(currency)) { try { return number(lang, amount, { style: 'currency', currency, ...opts }); } catch (error) { /* an unknown code is written as text */ } }
    return `${currency ? currency + ' ' : ''}${number(lang, amount, opts)}`;
}
const DATE_STYLES = {
    day_month: { day: 'numeric', month: 'short' },
    date: { day: 'numeric', month: 'short', year: 'numeric' },
    long_day: { day: 'numeric', month: 'long' },
    long_date: { day: 'numeric', month: 'long', year: 'numeric' },
    weekday: { weekday: 'long' },
    month_year: { month: 'long', year: 'numeric' },
    time: { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' },
};
/** A date in UTC, as the record keeps it, in one of DATE_STYLES */
function date(lang, t, style = 'date') {
    const d = new Date(t);
    if (style === 'time') return d.toISOString().slice(11, 16);
    const loc = localeFor(lang, 'DateTimeFormat');
    if (lang === 'lb' && loc !== 'lb-LU' && loc !== 'lb') {
        const day = d.getUTCDate(), m = d.getUTCMonth(), y = d.getUTCFullYear();
        return { day_month: `${day}. ${LB.short[m]}`, date: `${day}. ${LB.short[m]} ${y}`, long_day: `${day}. ${LB.months[m]}`, long_date: `${day}. ${LB.months[m]} ${y}`, weekday: LB.weekdays[d.getUTCDay()], month_year: `${LB.months[m]} ${y}` }[style] || `${day}. ${LB.short[m]} ${y}`;
    }
    return intl('DateTimeFormat', loc || 'en-GB', { ...(DATE_STYLES[style] || DATE_STYLES.date), timeZone: 'UTC' }).format(d);
}
/** "a, b and c": the language's word for "and"; in Luxembourgish "an" before a vowel or n, d, t, z, h, else "a" (the n-rule) */
function list(lang, items) {
    const a = [...items].map(String);
    if (a.length <= 1) return a[0] || '';
    const and = lang === 'lb' ? (/^[aeiouäëéöüdhntzAEIOUÄËÉÖÜDHNTZ"„“0-9]/.test(a[a.length - 1]) ? 'an' : 'a') : ({ en: 'and', fr: 'et', de: 'und' }[lang] || 'and');
    return `${a.slice(0, -1).join(', ')} ${and} ${a[a.length - 1]}`;
}

// ---------------------------------------------------------------- messages
const parsed = new Map();
/** Parse an ICU-like message into parts: text, { arg }, { arg, type, options }, { hash } */
function parse(src) {
    if (parsed.has(src)) return parsed.get(src);
    let i = 0;
    const fail = why => { throw new Error(`Message "${src.slice(0, 60)}": ${why} at ${i}`); };
    const ws = () => { while (/\s/.test(src[i] || '')) i++; };
    const word = () => { ws(); const m = /^[=\p{L}\p{N}_.-]+/u.exec(src.slice(i)); if (!m) fail('a name is expected'); i += m[0].length; ws(); return m[0]; };
    function text(inner, hash) {
        const parts = []; let buf = '';
        while (i < src.length) {
            const ch = src[i];
            if (ch === '}' && inner) break;
            if (ch === '{') { if (buf) parts.push(buf); buf = ''; i++; parts.push(arg(hash)); continue; }
            if (ch === '#' && hash) { if (buf) parts.push(buf); buf = ''; parts.push({ hash: true }); i++; continue; }
            buf += ch; i++;
        }
        if (buf) parts.push(buf);
        return parts;
    }
    function arg(hash) {
        const name = word();
        if (src[i] === '}') { i++; return { arg: name }; }
        if (src[i] !== ',') fail('"," or "}" is expected');
        i++;
        const type = word();
        if (type === 'number') { let style = ''; if (src[i] === ',') { i++; style = word(); } if (src[i] !== '}') fail('"}" is expected'); i++; return { arg: name, type, style }; }
        if (type !== 'plural' && type !== 'select') fail(`unknown type ${type}`);
        if (src[i] !== ',') fail('"," is expected');
        i++;
        const options = {};
        for (;;) {
            ws();
            if (src[i] === '}') { i++; break; }
            const key = word();
            if (src[i] !== '{') fail('"{" is expected');
            i++;
            options[key] = text(true, type === 'plural' || hash);
            if (src[i] !== '}') fail('"}" is expected');
            i++;
        }
        if (!options.other) fail(`${type} needs "other"`);
        return { arg: name, type, options };
    }
    const out = text(false, false);
    parsed.set(src, out);
    return out;
}
const value = (lang, v) => (v === undefined || v === null ? '' : typeof v === 'number' ? plain(lang, v) : String(v));
function render(lang, parts, params, n) {
    let out = '';
    for (const p of parts) {
        if (typeof p === 'string') out += p;
        else if (p.hash) out += value(lang, n);
        else if (!p.type) out += value(lang, params[p.arg]);
        else if (p.type === 'number') out += typeof params[p.arg] === 'number' ? number(lang, params[p.arg], p.style === 'integer' ? { maximumFractionDigits: 0 } : {}) : value(lang, params[p.arg]);
        else if (p.type === 'plural') { const x = Number(params[p.arg]); out += render(lang, p.options[`=${x}`] || p.options[plural(lang, x)] || p.options.other, params, x); }
        else { const raw = params[p.arg], v = raw === undefined || raw === null || raw === '' ? '__none' : String(raw); out += render(lang, Object.prototype.hasOwnProperty.call(p.options, v) ? p.options[v] : p.options.other, params, n); }
    }
    return out;
}
/** Format a message text (not a key) with its values */
const format = (lang, message, params = {}) => render(lang, parse(String(message)), params || {}, undefined);

const lost = new Map();                                      // key → the languages it was missing in
function note(lang, key) {
    if (!lost.has(key)) lost.set(key, new Set());
    if (lost.get(key).has(lang)) return;
    lost.get(key).add(lang);
    if (typeof console !== 'undefined' && root.AWA_I18N_QUIET !== true) console.warn(`AWA i18n: "${key}" has no ${lang} text${lang === 'en' ? '' : '; the English one is used'}`);
}
/** The message of a key, falling back to English; null when there is none */
function message(lang, key) {
    const c = catalogue(lang), m = c && c.messages ? c.messages[key] : undefined;
    if (m !== undefined) return m;
    note(lang, key);
    if (lang !== 'en') { const e = catalogue('en'); if (e && e.messages[key] !== undefined) return e.messages[key]; }
    return null;
}
const has = (lang, key) => { const c = catalogue(lang); return !!(c && c.messages && c.messages[key] !== undefined); };
/** The text of a key in a language, with its values */
function t(lang, key, params) { const m = message(lang, key); return m === null ? '' : format(lang, m, params); }

/** A function bound to one language: t(key, params), with its formatting helpers */
function translator(lang) {
    lang = LANGS.includes(lang) && catalogue(lang) ? lang : 'en';
    const f = (key, params) => t(lang, key, params);
    Object.assign(f, {
        lang, locale: LOCALES[lang], has: key => has(lang, key),
        format: (msg, params) => format(lang, msg, params), plain: n => plain(lang, n), fixed: (n, d) => fixed(lang, n, d), number: (n, o) => number(lang, n, o),
        percent: p => percent(lang, p), money: (a, c, d) => money(lang, a, c, d), date: (x, style) => date(lang, x, style), list: items => list(lang, items),
        plural: n => plural(lang, n),
        /** The words for 0 to 31 ("no", "one", …), from the catalogue; a number when there is no word */
        word: n => { const w = String(message(lang, 'num.words') || '').split('|'); return Number.isInteger(n) && n >= 0 && n < w.length && w[n] ? w[n] : plain(lang, n); },
        Word: n => { const w = f.word(n); return w.charAt(0).toUpperCase() + w.slice(1); },
    });
    return f;
}

// ---------------------------------------------------------------- what options and built objects carry in other languages
/**
 * An object with a "translations" member ({ "fr": { ...the same members, in French } }) read in one language: a copy
 * in which the members the language gives replace the others, at any depth. A journey's options use it for their
 * glossary, their recommendations and the dossier's words.
 */
function localize(v, lang) {
    if (Array.isArray(v)) return v.map(x => localize(x, lang));
    if (!v || typeof v !== 'object') return v;
    const out = {};
    for (const [k, x] of Object.entries(v)) if (k !== 'translations') out[k] = localize(x, lang);
    const tr = v.translations && typeof v.translations === 'object' && !Array.isArray(v.translations) ? v.translations[lang] : null;
    if (tr && typeof tr === 'object') merge(out, localize(tr, lang));
    return out;
}
function merge(into, from) {
    for (const [k, x] of Object.entries(from)) {
        if (x && typeof x === 'object' && !Array.isArray(x) && into[k] && typeof into[k] === 'object' && !Array.isArray(into[k])) merge(into[k], x);
        else into[k] = x;
    }
    return into;
}
/** What differs between two builds of the same thing in two languages: [[path, value]], the smallest parts that differ */
function overlay(base, other) {
    const out = [];
    const walk = (a, b, path) => {
        if (a === b) return;
        const obj = x => x && typeof x === 'object';
        if (!obj(a) || !obj(b) || Array.isArray(a) !== Array.isArray(b)) { out.push([path, b]); return; }
        if (Array.isArray(a)) { if (a.length !== b.length) out.push([path, b]); else a.forEach((x, k) => walk(x, b[k], [...path, k])); return; }
        const ka = Object.keys(a), kb = Object.keys(b);
        if (ka.length !== kb.length || ka.some((k, n) => k !== kb[n])) { out.push([path, b]); return; }
        for (const k of ka) walk(a[k], b[k], [...path, k]);
    };
    walk(base, other, []);
    return out;
}
/** A copy of base with an overlay laid over it */
function apply(base, changes) {
    if (!Array.isArray(changes) || !changes.length) return base;
    const out = JSON.parse(JSON.stringify(base));
    for (const [path, v] of changes) {
        if (!path.length) return JSON.parse(JSON.stringify(v));
        let at = out;
        for (const k of path.slice(0, -1)) { if (!at || typeof at !== 'object') break; at = at[k]; }
        if (at && typeof at === 'object') at[path[path.length - 1]] = v;
    }
    return out;
}

// ---------------------------------------------------------------- pages: the language of a page and its switcher
/** The language a page shows: ?lang=, then the options' "lang", then the browser's languages, then English */
function forPage(options) {
    let param = null, browser = [];
    try { param = new URLSearchParams(root.location.search).get('lang'); } catch (error) { /* no address */ }
    try { browser = root.navigator ? (root.navigator.languages && root.navigator.languages.length ? [...root.navigator.languages] : [root.navigator.language]) : []; } catch (error) { /* no navigator */ }
    return choose(param, options && options.lang, browser);
}
/** Whether the page's address names the language */
const named = () => { try { return !!norm(new URLSearchParams(root.location.search).get('lang')); } catch (error) { return false; } };
/** Write the language into the page: <html lang>, and ?lang= in the address (keeping the place after #), so that a copied link keeps it */
function setPage(lang, { address = true } = {}) {
    if (typeof document === 'undefined') return;
    const changed = document.documentElement.lang !== lang;
    document.documentElement.lang = lang;
    // what is drawn around a view (a host's bridge) hears that the language changed, and says its own words again
    if (changed) { try { document.dispatchEvent(new CustomEvent('awa:lang', { detail: { lang } })); } catch (error) { /* an old browser: the view still changes */ } }
    // a page written into a frame (srcdoc, about:srcdoc) has no address of its own to carry the language
    if (!address || root.location.protocol === 'about:') return;
    try {
        const u = new URL(root.location.href);
        if (u.searchParams.get('lang') === lang) return;
        u.searchParams.set('lang', lang);
        root.history.replaceState(root.history.state, '', u.pathname + u.search + u.hash);
    } catch (error) { /* an address that cannot change (a page written into a frame) keeps its language in the page */ }
}
/** An address with ?lang= set: a link to another view that keeps the language */
function withLang(url, lang) {
    try { const base = typeof root.location !== 'undefined' ? root.location.href : 'http://x/'; const u = new URL(url, base); u.searchParams.set('lang', lang); return /^[a-z]+:/i.test(url) ? u.href : u.pathname.split('/').pop() + u.search + u.hash; }
    catch (error) { return url; }
}

/**
 * Say a page's fixed words in a language: an element with data-i18n gets the message as its text, data-i18n-html as
 * its markup (the catalogue's own, never a record's), data-i18n-label as its aria-label, data-i18n-title as its title,
 * data-i18n-placeholder as its placeholder.
 */
function translateDom(rootEl, tr) {
    const all = sel => [...rootEl.querySelectorAll(sel)];
    for (const el of all('[data-i18n]')) el.textContent = tr(el.dataset.i18n);
    for (const el of all('[data-i18n-html]')) el.innerHTML = tr(el.dataset.i18nHtml);
    for (const el of all('[data-i18n-label]')) el.setAttribute('aria-label', tr(el.dataset.i18nLabel));
    for (const el of all('[data-i18n-title]')) el.title = tr(el.dataset.i18nTitle);
    for (const el of all('[data-i18n-placeholder]')) el.placeholder = tr(el.dataset.i18nPlaceholder);
}

const STYLE = `.awa-lang{position:relative;flex:none;display:inline-block}
.awa-lang-b{height:32px;min-width:44px;padding:0 8px 0 10px;border-radius:var(--radius,8px);border:1px solid color-mix(in srgb,currentColor 22%,transparent);background:none;color:inherit;font:inherit;font-size:13px;font-weight:600;letter-spacing:.04em;cursor:pointer;display:inline-flex;align-items:center;gap:4px}
.awa-lang-b:hover{background:color-mix(in srgb,currentColor 8%,transparent)}
.awa-lang-b:focus-visible,.awa-lang-m button:focus-visible{outline:2px solid var(--focus,var(--accent,#818cf8));outline-offset:2px}
.awa-lang-b svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2.5}
.awa-lang-m{position:absolute;right:0;top:calc(100% + 6px);z-index:50;min-width:180px;padding:4px;border-radius:var(--radius,8px);background:var(--panel,var(--surface,#111827));color:var(--text,inherit);border:1px solid color-mix(in srgb,currentColor 18%,transparent);box-shadow:0 12px 32px rgba(0,0,0,.35);display:flex;flex-direction:column}
.awa-lang-m[hidden]{display:none}
.awa-lang-m button{display:flex;align-items:center;gap:8px;width:100%;height:32px;padding:0 10px;border:0;border-radius:6px;background:none;color:inherit;font:inherit;font-size:14px;text-align:left;cursor:pointer;white-space:nowrap}
.awa-lang-m button:hover,.awa-lang-m button:focus{background:color-mix(in srgb,currentColor 10%,transparent)}
.awa-lang-m button i{width:14px;font-style:normal;font-weight:700}
.awa-lang-m button small{margin-left:auto;opacity:.7;font-size:11px;letter-spacing:.06em}`;
/**
 * The language switcher: a small button with the language's code that opens the list of languages, each in its own
 * language. Keyboard: Enter, Space or the down arrow opens it on the current language; the arrows, Home and End move;
 * Enter or Space chooses; Escape closes it and gives the focus back; Tab closes it.
 * @param options { lang, onChange(lang), label: the accessible name of the button ("Language") }
 */
function switcher({ lang, onChange, label = 'Language' }) {
    const doc = root.document;
    if (!doc.getElementById('awa-lang-style')) { const s = doc.createElement('style'); s.id = 'awa-lang-style'; s.textContent = STYLE; doc.head.appendChild(s); }
    const box = doc.createElement('div'); box.className = 'awa-lang';
    const id = `awa-lang-m${Math.random().toString(36).slice(2, 8)}`;
    box.innerHTML = `<button type="button" class="awa-lang-b" aria-haspopup="menu" aria-expanded="false" aria-controls="${id}"></button><div class="awa-lang-m" id="${id}" role="menu" hidden></div>`;
    const button = box.firstElementChild, menu = box.lastElementChild;
    let current = lang, labelText = label;
    const items = () => [...menu.querySelectorAll('[role="menuitemradio"]')];
    function draw() {
        button.innerHTML = `<span aria-hidden="true">${current.toUpperCase()}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`;
        button.setAttribute('aria-label', `${labelText}: ${NAMES[current]}`); button.title = `${labelText}: ${NAMES[current]}`;
        menu.setAttribute('aria-label', labelText);
        menu.innerHTML = available().map(l => `<button type="button" role="menuitemradio" tabindex="-1" lang="${l}" data-lang="${l}" aria-checked="${l === current}"><i aria-hidden="true">${l === current ? '✓' : ''}</i>${NAMES[l]}<small aria-hidden="true">${l.toUpperCase()}</small></button>`).join('');
    }
    const open = focusLast => { menu.hidden = false; button.setAttribute('aria-expanded', 'true'); const all = items(); (focusLast ? all[all.length - 1] : all.find(b => b.dataset.lang === current) || all[0]).focus(); };
    const close = back => { if (menu.hidden) return; menu.hidden = true; button.setAttribute('aria-expanded', 'false'); if (back) button.focus(); };
    const pick = l => { close(true); if (l !== current) { current = l; draw(); if (onChange) onChange(l); } };
    button.addEventListener('click', () => (menu.hidden ? open() : close(true)));
    button.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); open(e.key === 'ArrowUp'); }
        else if ((e.key === 'Enter' || e.key === ' ') && menu.hidden) { e.preventDefault(); e.stopPropagation(); open(); }
    });
    menu.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b) pick(b.dataset.lang); });
    menu.addEventListener('keydown', e => {
        const all = items(), k = all.indexOf(doc.activeElement);
        e.stopPropagation();
        if (e.key === 'ArrowDown') { e.preventDefault(); all[(k + 1) % all.length].focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); all[(k - 1 + all.length) % all.length].focus(); }
        else if (e.key === 'Home') { e.preventDefault(); all[0].focus(); }
        else if (e.key === 'End') { e.preventDefault(); all[all.length - 1].focus(); }
        else if (e.key === 'Escape') { e.preventDefault(); close(true); }
        else if (e.key === 'Tab') close(false);
        else if ((e.key === 'Enter' || e.key === ' ') && k >= 0) { e.preventDefault(); pick(all[k].dataset.lang); }
    });
    doc.addEventListener('click', e => { if (!box.contains(e.target)) close(false); });
    draw();
    /** Say the switcher's words in another language, or show another language as chosen */
    box.update = ({ lang: l, label: text } = {}) => { if (l) current = l; if (text) labelText = text; draw(); };
    return box;
}

const api = { LANGS, NAMES, LOCALES, catalogue, available, norm, choose, localeFor, plural, plain, fixed, number, percent, money, date, list, parse, format, message, has, t, translator,
    localize, overlay, apply, forPage, named, setPage, withLang, switcher, translateDom,
    /** The keys that were looked up and missing, by language: { key: [langs] } */
    missing: () => Object.fromEntries([...lost].map(([k, v]) => [k, [...v]])),
    /** What this runtime's Intl lacks, and what is used in its place */
    fallbacks: () => { for (const l of LANGS) for (const k of ['DateTimeFormat', 'NumberFormat', 'PluralRules']) localeFor(l, k); return [...notes]; } };
root.AWA_I18N = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
