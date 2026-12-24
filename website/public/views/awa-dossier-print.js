// The dossier's print layout: the pages of the design (A4 portrait, 794 × 1123 px at 96 px per inch), night pages and
// paper pages, running heads and folios, varied layouts, for Chromium to print as a tagged PDF. It renders the model of
// awa-dossier.js; it computes nothing itself. Headings are real headings (they become the PDF's bookmarks), tables have
// header rows, every chart has a text alternative and its numbers in a table or in the text, and what only decorates
// (running heads, folios, monograms, lines) is hidden from assistive technology so that Chromium marks it as an artifact.
//
//   const { render } = require('./awa-dossier-print.js');
//   const html = render(model, { theme: AWA_DOSSIER.theme(brand) });
(function (root) {
'use strict';

const DAY = 86400000, H = 3600000;
const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const col = k => 64 + (k - 1) * 57, span = n => n * 57 - 18;
const block = (x, y, w, cls, inner, extra = '', tag = 'div') => `<${tag} class="abs ${cls}" style="left:${x}px;top:${y}px;width:${w}px;${extra}">${inner}</${tag}>`;
const box = (x, y, w, inner, extra = '') => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;${extra}">${inner}</div>`;
/** The dossier's words in the model's language (awa-dossier.js words()): set by render() */
let L = null;
const t = (key, params) => L.t(key, params);
const fmtH = ms => ms === null || ms === undefined ? '' : ms === 0 ? '0' : ms < H ? t('unit.min_short', { n: Math.round(ms / 60000) }) : ms < 48 * H ? t('unit.h_short', { n: Math.round(ms / H * 10) / 10 }) : t('unit.d_short', { n: L.dec(ms / DAY, 1) });
const days = p => (p ? (/^P(\d+)D$/.test(String(p)) ? t('rec.days', { n: Number(/^P(\d+)D$/.exec(String(p))[1]) }) : String(p).replace(/^P/, '')) : t('html.no_limit'));
/** A stage's time given, short: "14 d" */
const daysShort = p => (p && /^P(\d+)D$/.test(String(p)) ? t('unit.d_short', { n: Number(/^P(\d+)D$/.exec(String(p))[1]) }) : days(p));
const pc = n => L.pc(n);
const n2 = v => (v === null || v === undefined ? v : L.lang === 'en' ? String(v) : L.t.plain(v));
const grouped = n => (L.lang === 'en' ? Number(n).toLocaleString('en-US') : L.num(n));
const ref = r => `<span class="ref">${esc(typeof r === 'string' ? r : `${r.run}·${r.seq}`)}</span>`;
const refs = list => (list || []).map(ref).join('');
const word = n => (Number.isInteger(n) && n >= 0 && n <= 12 ? L.word(n) : String(n));
const Word = n => { const w = word(n); return w[0].toUpperCase() + w.slice(1); };
const MOOD = (T, v) => v === null || v === undefined ? T.ink3 : v >= 0.5 ? T.ok : v > -0.5 ? T.ink3 : v > -1 ? T.wait : T.bad;
const kindShape = (k, cx, cy, r, fill, stroke = 'none', sw = 0) => {
    const s = stroke !== 'none' ? ` stroke="${stroke}" stroke-width="${sw}"` : '';
    if (k === 'quality') return `<rect x="${cx - r * 0.86}" y="${cy - r * 0.86}" width="${r * 1.72}" height="${r * 1.72}" rx="${r * 0.25}" fill="${fill}"${s}/>`;
    if (k === 'cost') return `<path d="M${cx} ${cy - r} L${cx + r} ${cy} L${cx} ${cy + r} L${cx - r} ${cy}Z" fill="${fill}"${s}/>`;
    if (k === 'trust') { const p = [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 3 * i - Math.PI / 2; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' '); return `<polygon points="${p}" fill="${fill}"${s}/>`; }
    if (k === 'experience') return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${s}/><circle cx="${cx}" cy="${cy}" r="${r * 0.42}" fill="none" stroke="#fff" stroke-width="${Math.max(1.5, r * 0.22)}"/>`;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${s}/>`;
};
/**
 * Sizes of texts the layout depends on. A first rendering (opts.ruler) carries every text asked for in a hidden ruler;
 * Chromium measures them (awa-dossier-node.js) and a second rendering gets the sizes back (opts.measured), keyed by a
 * hash of what was measured. Without measures (a test, a page without Chromium) the sizes are estimated.
 *   h(html, { cls, style, width })  the height of a block of that width
 *   w(html, { cls, style })         the width of a text on one line
 *   rows(table, width)              the heights of the header and of each body row of a table of that width
 */
function measurer(opts) {
    const got = opts.measured || null, asks = new Map();
    const hash = t => { let a = 5381, b = 52711; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = (a * 33) ^ c; b = (b * 31) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
    const plain = html => String(html).replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, 'x');
    const sizeOf = o => o.size || 12, lhOf = o => o.lh || Math.round(sizeOf(o) * 1.35);
    const ask = (kind, html, o) => { const k = hash(`${kind}|${o.cls || ''}|${o.style || ''}|${o.width || ''}|${html}`); if (!asks.has(k)) asks.set(k, { kind, html, o }); return k; };
    return {
        h(html, o = {}) {
            const k = ask('h', html, o), m = got && got[k];
            if (m) return m[1];
            const perLine = Math.max(1, Math.floor((o.width || 300) / (sizeOf(o) * 0.53)));
            return Math.max(1, String(html).split(/<br\s*\/?>|<\/p>|<\/li>|<\/div>/).filter(x => plain(x).trim()).reduce((a, x) => a + Math.ceil(plain(x).length / perLine), 0)) * lhOf(o);
        },
        w(html, o = {}) {
            const k = ask('w', html, o), m = got && got[k];
            return m ? m[0] : plain(html).length * sizeOf(o) * 0.55;
        },
        rows(table, width, o = {}) {
            const k = ask('t', table, { ...o, width }), m = got && got[k + ':head'];
            const n = (table.match(/<tr[\s>]/g) || []).length - 1;
            if (m) return { head: m[1], rows: Array.from({ length: n }, (_, i) => (got[`${k}:${i}`] || [0, 24])[1]) };
            return { head: 22, rows: [...table.split('<tbody>')[1].matchAll(/<tr[\s>][\s\S]*?<\/tr>/g)].map(r => Math.max(24, 12 + 16 * Math.max(...[...r[0].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map(c => Math.ceil(plain(c[1]).length / 34))))) };
        },
        /** The ruler of the first rendering: every text asked for, at its width, out of sight */
        ruler() {
            if (!opts.ruler) return '';
            let out = '';
            for (const [k, { kind, html, o }] of asks) {
                if (kind === 't') { let i = 0; const t = html.replace(/<thead>([\s\S]*?)<\/thead>/, (x, inner) => `<thead data-ruler="${k}:head">${inner}</thead>`).replace(/<tbody>([\s\S]*)<\/tbody>/, (x, inner) => `<tbody>${inner.replace(/<tr(?=[\s>])/g, () => `<tr data-ruler="${k}:${i++}"`)}</tbody>`); out += `<div class="${o.cls || ''}" style="position:absolute;left:0;top:0;width:${o.width}px;${o.style || ''}">${t}</div>`; }
                else out += `<div data-ruler="${k}" class="${o.cls || ''}" style="position:absolute;left:0;top:0;${kind === 'w' ? 'width:auto;white-space:nowrap' : `width:${o.width}px`};${o.style || ''}">${html}</div>`;
            }
            return `<section class="pg ruler" aria-hidden="true" style="position:absolute;left:0;top:0;visibility:hidden">${out}</section>`;
        },
    };
}

const METHOD = k => (['replay', 'measured', 'estimate', 'pilot', 'replay-live'].includes(k) ? t(`method.${k}`) : k);

function css(T) {
    const vars = Object.entries(T).filter(([, v]) => typeof v === 'string' && /^#/.test(v)).map(([k, v]) => `--${k}:${v}`).join(';');
    const D = `'${T.display}', 'Space Grotesk', Inter, system-ui, sans-serif`, B = `'${T.body}', Inter, system-ui, sans-serif`;
    return `@page{size:A4;margin:0}
html,body{margin:0;padding:0;background:#fff}
:root{${vars}}
.pg{position:relative;width:794px;height:1123px;overflow:hidden;background:var(--paper);color:var(--ink);font:400 14px/20px ${B};font-feature-settings:"cv11";break-after:page;page-break-after:always;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg:last-child{break-after:auto;page-break-after:auto}
.pg.night{background:var(--night);color:var(--on)}
.pg *{box-sizing:border-box}
h1,h2,h3,h4,p,ol,ul,figure,table{margin:0;padding:0}
h1,h2,h3,h4{white-space:pre-wrap}
.abs{position:absolute}
.rh{position:absolute;left:64px;right:64px;top:30px;display:flex;justify-content:space-between;font:600 11.5px/14px ${B};letter-spacing:.12em;text-transform:uppercase;color:var(--ink3)}
.night .rh,.night .fo{color:var(--on3)}
.fo{position:absolute;left:64px;right:64px;bottom:34px;display:flex;justify-content:space-between;align-items:baseline;font:500 11.5px/14px ${B};color:var(--ink3)}
.fo b{font:600 14px/14px ${D};color:var(--ink)}
.night .fo b{color:var(--on)}
.ov{font:600 11.5px/14px ${B};letter-spacing:.12em;text-transform:uppercase;color:var(--accent)}
.night .ov{color:var(--acc_n)}
.d1{font:600 72px/70px ${D};letter-spacing:-.03em}
.d2{font:600 48px/50px ${D};letter-spacing:-.025em}
.h1{font:600 32px/37px ${D};letter-spacing:-.015em}
.h2{font:600 20px/26px ${D};letter-spacing:-.005em}
.h3{font:600 15px/20px ${B}}
.lead{font:400 16px/24px ${B};color:var(--ink2)}
.night .lead{color:var(--on2)}
.body{font:400 14px/20px ${B};color:var(--ink2)}
.night .body{color:var(--on2)}
.small{font:400 12px/16px ${B};color:var(--ink2)}
.night .small{color:var(--on2)}
.cap{font:400 11.5px/15px ${B};color:var(--ink3)}
.night .cap{color:var(--on3)}
.lab{font:600 11.5px/14px ${B};letter-spacing:.12em;text-transform:uppercase;color:var(--ink3)}
.night .lab{color:var(--on3)}
.num3{font:600 26px/28px ${D};letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.voice{font:400 17px/27px Newsreader,Georgia,serif;font-variation-settings:"opsz" 16;color:var(--on)}
.voice p{margin:0 0 12px}
.quote{font:italic 400 32px/40px Newsreader,Georgia,serif;font-variation-settings:"opsz" 48;letter-spacing:-.01em}
.ref{font:500 11px/14px 'JetBrains Mono',ui-monospace,monospace;color:var(--accent);white-space:nowrap}
.night .ref{color:var(--acc_n)}
.voice .ref{margin-left:5px;vertical-align:2px}
.ref + .ref{margin-left:6px}
.tnum{font-variant-numeric:tabular-nums}
.rule{height:1px;background:var(--rule)}
table.t{border-collapse:collapse;width:100%;font:400 12px/16px ${B};font-variant-numeric:tabular-nums;color:var(--ink2)}
table.t th{font:600 11px/14px ${B};letter-spacing:.06em;text-transform:uppercase;color:var(--ink3);text-align:left;padding:0 8px 6px 0;border-bottom:1.5px solid var(--ink)}
table.t tbody th{font:600 12px/16px ${B};letter-spacing:0;text-transform:none;color:var(--ink);border-bottom:1px solid var(--rule);padding:6px 8px 6px 0;vertical-align:top}
table.t td{padding:6px 8px 6px 0;border-bottom:1px solid var(--rule);vertical-align:top}
table.t .r{text-align:right}
table.t td b{color:var(--ink);font-weight:600}
table.t caption{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
table.t.tight{font-size:11px;line-height:14px}table.t.tight th{font-size:10px;letter-spacing:.03em}table.t.tight tbody th{font-size:11px;line-height:14px;padding:4px 6px 4px 0}table.t.tight td{padding:4px 6px 4px 0}
.sum{border-left:3px solid var(--accent);padding:2px 0 2px 12px}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
svg text{font-family:${B}}`;
}

function shell(T, m, pages) {
    return `<!doctype html>
<html lang="${esc(m.lang || 'en')}">
<head>
<meta charset="utf-8">
<title>${esc(m.meta.title)}</title>
<meta name="description" content="${esc(m.meta.lead)}">
<meta name="author" content="${esc(T.name)}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;family=Space+Grotesk:wght@500;600;700&amp;family=Newsreader:ital,opsz,wght@0,6..72,400;1,6..72,400&amp;family=JetBrains+Mono:wght@500&amp;display=block">
<style>${css(T)}${m.illustrations ? `
.ill-pic{overflow:hidden;border-radius:6px;background:var(--paper2)}
.ill-pic img{display:block}
.ill-label{position:absolute;left:6px;bottom:6px;padding:2px 6px;border-radius:4px;background:rgba(11,15,25,.88);color:#F8FAFC;font:600 9.5px/12px '${T.body}', Inter, system-ui, sans-serif;letter-spacing:.02em;white-space:nowrap}` : ''}</style>
</head>
<body>
<main>
${labelled(pages.join('\n'))}
</main>
</body>
</html>
`;
}

/** Headings carry their text as a label, so that a heading that wraps, or is set in capitals, gives a clean bookmark */
const labelled = html => html.replace(/<(h[1-4])([^>]*)>([\s\S]*?)<\/\1>/g, (m, tag, attrs, inner) => {
    if (/aria-label=/.test(attrs)) return m;
    const text = inner.replace(/<br\s*\/?>/g, ' ').replace(/<span class="vh">[^<]*<\/span>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    return `<${tag}${attrs} aria-label="${esc(text)}">${inner}</${tag}>`;
});

/** Render the print layout of a dossier */
function render(m, opts = {}) {
    const DOSS = root.AWA_DOSSIER || (typeof require === 'function' ? require('./awa-dossier.js') : {});
    const T = opts.theme || DOSS.AWA_THEME;
    L = DOSS.words(m.lang, { journey: m.meta.journey, subject: m.meta.subject[0], subjects: m.meta.subject[1] });
    const english = L.lang === 'en';   // English is laid out as it always was; the fitting below is for longer words
    const client = m.edition === 'client';
    const head = (left, right) => `<div class="rh" aria-hidden="true"${headFit(left, right)}><span>${esc(left)}</span><span>${esc(right === undefined ? t('dossier.title', { journey: m.meta.journey }) : right)}</span></div>`;
    const M = measurer(opts), LIMIT = 1062;
    /** The running head on one line: tighter, then smaller, when the two texts would meet */
    const SNUG = 0.98;   // a text made smaller does not shrink exactly in proportion: the hinting of the type differs from one system to another
    const headFit = (left, right) => {
        const two = [left, right === undefined ? t('dossier.title', { journey: m.meta.journey }) : right].map(esc), tight = 'white-space:nowrap;letter-spacing:.04em';
        const sum = style => two.reduce((a, x) => a + M.w(x, { cls: 'lab', style, size: 11.5 }), 0), nat = sum(''), close = sum(tight);
        return nat <= 636 ? '' : ` style="${tight};font-size:${Math.max(8, Math.min(11.5, Math.floor(11.5 * 636 * SNUG / close * 2) / 2))}px"`;
    };
    /** A small label kept on one line above what follows it: tighter, then smaller, when its words are wider than its room */
    const fitLab = (html, w) => { const tight = 'white-space:nowrap;letter-spacing:.04em', nat = M.w(html, { cls: 'lab', size: 11.5 }), w2 = M.w(html, { cls: 'lab', style: tight, size: 11.5 }); if (nat <= w) return ''; return w2 <= w ? tight : `${tight};font-size:${Math.max(8, Math.floor(11.5 * w * SNUG / w2 * 2) / 2)}px`; };
    /** A page title on one line, smaller when its words are wider than its room; a longer one on two lines of the same height */
    const oneLine = (html, w) => { const nat = M.w(html, { cls: 'h1', size: 32 }); if (nat <= w) return ''; const f = Math.floor(32 * w * SNUG / nat * 2) / 2; return f >= 22 ? `font-size:${f}px;line-height:${Math.round(f * 1.16)}px;white-space:nowrap` : 'font-size:20px;line-height:23px'; };
    /** A page title on as many lines as it needs, at the largest size whose lines stay within the height it is given */
    const fitHead = (html, w, room) => {
        const sizes = [32, 29, 26, 24, 22, 20, 18], css1 = f => (f === 32 ? '' : `font-size:${f}px;line-height:${Math.round(f * 1.16)}px`);
        const hs = sizes.map(f => M.h(html, { cls: 'h1', style: css1(f), width: w, size: f, lh: Math.round(f * 1.16) }));   // every size asked of the ruler, always
        const k = hs.findIndex(h => h <= room), i = k < 0 ? sizes.length - 1 : k;
        return { style: css1(sizes[i]), h: hs[i] };
    };
    /** A title of a list kept on one line, down to 15 px */
    const fitTitle = (html, w) => { const nat = M.w(html, { cls: 'h2', size: 20 }); return nat <= w ? '' : `font-size:${Math.max(15, Math.floor(20 * w * SNUG / nat * 2) / 2)}px`; };
    /** A text at the largest of the given sizes whose lines stay within a height */
    const fitText = (html, w, room, cls, sizes) => { const hs = sizes.map(([size, lh], i) => M.h(html, { cls, style: i ? `font-size:${size}px;line-height:${lh}px` : '', width: w, size, lh })), k = hs.findIndex(h => h <= room), i = k < 0 ? sizes.length - 1 : k; return { style: i ? `font-size:${sizes[i][0]}px;line-height:${sizes[i][1]}px` : '', h: hs[i] }; };
    /** The size and the spacing of a line of an SVG, for the width it has */
    const svgFit = (text, w, size, gap = 0, weight = 400) => { const at = g => M.w(esc(text), { style: `font:${weight} ${size}px ${T.body};letter-spacing:${g}px`, size }), wide = at(gap), close = at(0); return wide <= w ? `font-size="${size}"${gap ? ` letter-spacing="${gap}"` : ''}` : `font-size="${close <= w ? size : Math.max(8.5, Math.floor(size * w * SNUG / close * 2) / 2)}"`; };
    /**
     * A block of the page. A small label (lab, ov) that says who and what it is about is often wider than its room: it is set
     * tighter, then smaller, and below 9.5 px on two lines that grow upwards, so that what follows it keeps its place.
     */
    const P = (x, y, w, cls, html, style = '', tag = 'div') => {
        if ((cls !== 'lab' && cls !== 'ov') || /white-space|font-size/.test(style)) return block(x, y, w, cls, html, style, tag);
        const nat = M.w(html, { cls: 'lab', size: 11.5 }), close = M.w(html, { cls: 'lab', style: 'white-space:nowrap;letter-spacing:.04em', size: 11.5 });
        if (nat <= w) return block(x, y, w, cls, html, style, tag);
        const f = Math.floor(11.5 * w / close * 2) / 2, add = c => (style ? `${style};${c}` : c);
        return f >= 9.5 ? block(x, y, w, cls, html, add(`white-space:nowrap;letter-spacing:.04em;font-size:${Math.min(11.5, f)}px`), tag) : block(x, y - 10, w, cls, html, add('letter-spacing:.03em;font-size:10.5px;line-height:12px'), tag);
    };
    // page numbers are known once every page is laid out: a reference is written as a mark and replaced at the end
    const PAGE_AT = {}, pageOf = id => `\u0001${id}\u0002`, mark = id => { PAGE_AT[id] = PAGE_AT[id] || pages.length + 1; };
    let folioN = 0, lastSide = 'right';
    const nextSide = () => (lastSide === 'left' ? 'right' : 'left');
    /** The rows of a table on pages: as many as fit from firstTop, the rest from nextTop on the pages after; what follows the table (tailH) stays with its last rows */
    const splitRows = (heights, firstTop, nextTop, headH, tailH) => {
        const parts = [[]], room = LIMIT - 8;
        let y = firstTop + headH;
        heights.forEach((h, i) => { if (y + h > room && parts[parts.length - 1].length) { parts.push([]); y = nextTop + headH; } parts[parts.length - 1].push(i); y += h; });
        while (y + tailH > room) {
            const last = parts[parts.length - 1];
            if (last.length > 1 || parts.length === 1) { const moved = [last.pop()]; while (last.length > 1 && (parts.length === 1 ? firstTop : nextTop) + headH + last.reduce((a, i) => a + heights[i], 0) + tailH > room) moved.unshift(last.pop()); parts.push(moved); y = nextTop + headH + moved.reduce((a, i) => a + heights[i], 0); }
            else break;
        }
        return parts.filter((p, k) => p.length || k === 0);
    };
    const folio = side => { folioN++; lastSide = side || 'right'; const n = String(folioN).padStart(2, '0'); const per = esc(t('print.folio', { period: m.meta.period.text })); return `<div class="fo" aria-hidden="true">${side === 'left' ? `<b class="tnum">${n}</b><span>${per}</span>` : `<span>${per}</span><b class="tnum">${n}</b>`}</div>`; };
    const page = (inner, night, label, style = '') => `<section class="pg${night ? ' night' : ''}" aria-label="${esc(label)}"${style ? ` style="${style}"` : ''}>${inner}</section>`;
    const pages = [];
    const N = m.meta.customers, S = m.meta.subject;
    const personas = m.personas;

    // ------------------------------------------------------------ 1 cover: the customers as lines as long as their days
    {
        folioN++;
        const lines = m.cover.lines, maxDays = Math.max(28, ...lines.map(l => l.days)) + 1;
        const capText = client ? t('html.cover.legend.client') : t('print.cover.legend', { subjects: S[1] });
        const capH = M.h(esc(capText), { cls: 'cap', width: span(10), size: 11.5, lh: 15 });
        // the lines and their caption end above the rule at 930
        const x0 = 104, x1 = 732, sc = (x1 - x0) / maxDays, n = lines.length, y0 = client ? 520 : 438, dy = Math.max(12, Math.min(46, Math.floor(380 / Math.max(1, n)), Math.floor((914 - capH - 74 - y0) / Math.max(1, n - 1))));
        const ox = 40, oy = y0 + dy * (n - 1) / 2;
        const featuredCol = l => (l.stuck ? T.wait_n : T.acc_n);
        let svg = '';
        const ticks = []; for (let d = 0; d <= maxDays; d += maxDays > 120 ? 30 : maxDays > 60 ? 14 : 7) ticks.push(d);
        for (const d of ticks) { const x = x0 + d * sc; svg += `<line x1="${x.toFixed(1)}" y1="${y0 - 34}" x2="${x.toFixed(1)}" y2="${y0 + dy * (n - 1) + 30}" stroke="rgba(255,255,255,.09)"/><text x="${x.toFixed(1)}" y="${y0 + dy * (n - 1) + 50}" fill="${T.on3}" font-size="11.5" text-anchor="middle">${d ? d : esc(t('html.cover.day0'))}</text>`; }
        if (m.meta.promise) { const x = x0 + m.meta.promise.days * sc; svg += `<line x1="${x.toFixed(1)}" y1="${y0 - 34}" x2="${x.toFixed(1)}" y2="${y0 + dy * (n - 1) + 30}" stroke="${T.wait_n}" stroke-width="1.5" stroke-dasharray="4 5"/><text x="${(x + 8).toFixed(1)}" y="${y0 - 22}" fill="${T.wait_n}" font-weight="600" font-size="11.5">${esc(t('html.cover.promise', { n: m.meta.promise.days }))}</text>`; }
        const desc = [];
        lines.forEach((l, i) => {
            const y = y0 + i * dy, feat = l.featured, colr = feat ? featuredCol(l) : T.on3, sw = feat ? 3 : 1.8, xe = x0 + l.days * sc;
            svg += `<path d="M${ox} ${oy} C ${ox + 34} ${oy}, ${x0 - 30} ${y}, ${x0} ${y}" fill="none" stroke="${colr}" stroke-width="${sw}" stroke-linecap="round" opacity="${feat ? 1 : 0.8}"/>`;
            if (l.silence) {
                const xs = x0 + l.silence.from_days * sc, xt = Math.min(xe, x0 + l.silence.to_days * sc);
                svg += `<line x1="${x0}" y1="${y}" x2="${xs.toFixed(1)}" y2="${y}" stroke="${colr}" stroke-width="${sw}" stroke-linecap="round"/><line x1="${xs.toFixed(1)}" y1="${y}" x2="${xt.toFixed(1)}" y2="${y}" stroke="${colr}" stroke-width="${sw}" stroke-dasharray="2 6" stroke-linecap="round"/>`;
                if (xt < xe) svg += `<line x1="${xt.toFixed(1)}" y1="${y}" x2="${xe.toFixed(1)}" y2="${y}" stroke="${colr}" stroke-width="${sw}" stroke-linecap="round"/>`;
                svg += `<circle cx="${xs.toFixed(1)}" cy="${y}" r="3.2" fill="${T.night}" stroke="${colr}" stroke-width="1.6"/>`;
            } else svg += `<line x1="${x0}" y1="${y}" x2="${Math.max(xe, x0 + 3).toFixed(1)}" y2="${y}" stroke="${colr}" stroke-width="${sw}" stroke-linecap="round"/>`;
            if (l.status === 'completed') svg += `<circle cx="${xe.toFixed(1)}" cy="${y}" r="5.5" fill="${T.night}" stroke="${T.ok_n}" stroke-width="2.2"/><circle cx="${xe.toFixed(1)}" cy="${y}" r="2" fill="${T.ok_n}"/>`;
            else if (l.status === 'abandoned') svg += `<rect x="${(xe - 4).toFixed(1)}" y="${y - 5}" width="10" height="10" rx="1.5" fill="${T.on3}"/>`;
            else svg += `<rect x="${(xe - 5).toFixed(1)}" y="${y - 6}" width="12" height="12" rx="2" fill="${T.wait_n}"/>`;
            const label = esc(t('html.cover.line', { status: l.status, days: L.dec(l.days, 1) }));
            if (l.name) svg += `<text x="${x0 + 8}" y="${y - 9}" fill="${feat ? T.on : T.on2}" font-size="12" font-weight="${feat ? 600 : 500}">${esc(l.name)}</text>`;
            const lw = M.w(label, { style: `font:500 12.5px '${T.display}', 'Space Grotesk', sans-serif`, size: 12.5 }), before = xe + 12 + lw > 794 - 24;
            svg += `<text x="${(before ? xe - 12 : xe + 12).toFixed(1)}" y="${before ? y - 9 : y + 4}"${before ? ' text-anchor="end"' : ''} fill="${feat ? T.on : T.on2}" font-family="'${T.display}', 'Space Grotesk', sans-serif" font-size="12.5" font-weight="500">${label}</text>`;
            desc.push(`${l.name || t(client ? 'print.cover.a_colleague' : 'html.cover.a_customer')}: ${label}`);
        });
        svg += `<circle cx="${ox}" cy="${oy}" r="5" fill="${T.acc_n}"/>`;
        const chart = `<svg class="abs" style="left:0;top:0" width="794" height="1123" viewBox="0 0 794 1123" role="img" aria-label="${esc(t('print.cover.alt', { n: N, lines: desc.join('; ') }) + (m.meta.promise ? t('print.cover.alt.promise', { n: lines.filter(l => l.days > m.meta.promise.days).length, days: m.meta.promise.days }) : ''))}">${svg}</svg>`;
        const brandMark = T.logo ? `<img src="${esc(T.logo)}" alt="" style="height:28px;vertical-align:middle">` : `<span style="font:700 20px/20px '${T.display}';letter-spacing:-.01em">${esc(T.name === 'AWA' ? 'AWA' : T.name)}</span>`;
        const meta = client
            ? [[t('html.meta.for'), esc(m.meta.client.name)], [t('html.meta.journey'), esc(m.meta.journey)], [t('html.meta.period'), esc(m.meta.period.text)], [t('html.meta.edition'), esc(t('print.meta.client'))]]
            : [[t('html.meta.scope'), esc(t('print.meta.scope', { n: m.meta.workflows.length })) + `<br>${esc(t('print.meta.scope.runs', { customers: N, subjects: S[1], runs: m.meta.runs }))}`], [t('html.meta.period'), esc(t('dossier.period', { from: '\u0003', to: '\u0004' })).replace('\u0003', esc(L.fmtDate(m.meta.period.from))).replace(/ (\S+) \u0004/, ' $1<br>\u0004').replace('\u0004', esc(L.fmtDate(m.meta.period.to)))], [t('print.meta.as_of'), `${esc(m.meta.as_of_text)}<br>${esc(t('print.meta.events', { run: grouped(m.meta.run_events), journey: m.meta.journey_events }))}`], [t('html.meta.edition'), esc(t('print.meta.professional'))]];
        const inner = chart
            + P(64, 44, 360, '', `${brandMark}<span class="cap" style="margin-left:10px">${esc(T.tagline || '')}</span>`, '', 'div')
            + P(430, 47, 300, 'lab', esc(t('print.cover.edition', { client: client ? 'yes' : 'no' })), 'text-align:right')
            + P(64, 112, 666, 'ov', esc(client ? t('html.cover.kicker.client', { journey: m.meta.journey, journey_lower: m.meta.journey.toLowerCase() }) : t('html.cover.kicker')), '', 'p')
            + P(62, 138, 680, 'd1', esc(client ? `${m.meta.client.name}` : m.meta.journey), m.meta.journey.length > 26 && !client ? 'font-size:58px;line-height:60px' : '', 'h1')
            + P(64, client ? 220 : 290, span(9), 'lead', esc(client ? t('html.cover.lead.client') : m.meta.lead), ['color:var(--on2)', client ? '' : fitText(esc(m.meta.lead), span(9), y0 - 46 - 290, 'lead', [[16, 24], [15, 21], [14, 19], [13, 17]]).style].filter(Boolean).join(';'), 'p')
            + P(64, y0 + dy * (n - 1) + 74, span(10), 'cap', esc(capText), '', 'p')
            + `<div class="abs" aria-hidden="true" style="left:64px;top:930px;width:666px;height:1px;background:rgba(255,255,255,.14)"></div>`
            + `<dl class="abs" style="left:64px;top:952px;width:666px;display:grid;grid-template-columns:repeat(4,1fr);gap:18px;margin:0">${meta.map(([a, b]) => `<div><dt class="lab" style="margin-bottom:6px">${a}</dt><dd class="small" style="color:var(--on2);margin:0">${b}</dd></div>`).join('')}</dl>`
            + P(64, 1060, 666, 'cap', esc(`${m.meta.source ? t('html.foot.source', { source: m.meta.source }) : ''}${m.meta.fictional}`), '', 'p');
        pages.push(page(inner, true, t('html.cover')));
    }

    // ------------------------------------------------------------ 2 contents and reading paths
    {
        const ch = m.contents;
        const pg2 = pageOf;
        let rows = '';
        ch.forEach((c, i) => {
            const y = (client ? 330 : 486) + i * 74;
            rows += `<li class="abs" style="left:64px;top:${y}px;width:666px;height:66px;list-style:none"><span class="abs" aria-hidden="true" style="left:0;top:0;font:500 44px/44px '${T.display}';letter-spacing:-.03em;color:var(--accent)">${c.n}</span>`
                + `<h3 class="abs h2" style="left:${col(3) - 64}px;top:0;width:${span(8)}px;${fitTitle(esc(c.title), span(8))}"><span class="vh">${c.n} </span>${esc(c.title)}</h3><p class="abs small" style="left:${col(3) - 64}px;top:27px;width:${span(8)}px;${fitText(esc(c.sub), span(8), 36, 'small', [[12, 16], [11.5, 15], [11, 14], [10.5, 12]]).style}">${esc(c.sub)}</p>`
                + `<span class="abs tnum" style="left:${col(11) - 64}px;top:4px;width:${span(2)}px;text-align:right;font:500 20px/26px '${T.display}'"><span class="vh">${esc(t('print.page'))} </span>${pg2(c.id)}</span><span class="abs rule" aria-hidden="true" style="left:${col(3) - 64}px;top:63px;width:${span(10)}px"></span></li>`;
        });
        const paths = client ? [] : [[t('print.path.decide.time'), t('print.path.decide'), t('print.path.decide.who'), t('print.path.decide.what'), `${pg2('summary')} · ${pg2('recommendations')}`, 'var(--accent)'],
            [t('print.path.improve.time'), t('print.path.improve'), t('print.path.improve.who'), t('print.path.improve.what'), t('print.path.range', { from: pg2('summary'), to: pg2('recommendations') }), 'var(--ok)'],
            [t('print.path.verify.time'), t('print.path.verify'), t('print.path.verify.who'), t('print.path.verify.what'), t('print.path.journal', { page: pg2('appendix') }), 'var(--run)']].map(p => p.map((x, i) => (i < 4 ? esc(x) : x)));
        const cards = paths.map((p, i) => `<div class="abs" style="left:${col(1 + i * 4)}px;top:176px;width:${span(4)}px;height:236px;border-top:3px solid ${p[5]};padding-top:14px"><p class="lab" style="color:${p[5]}">${p[0]}</p><h3 class="h1" style="margin-top:10px">${p[1]}</h3><p class="body" style="margin-top:8px">${p[2]}</p><p class="small" style="margin-top:12px;color:var(--ink)">${p[3]}</p><p style="margin-top:10px;font:500 13px/18px 'JetBrains Mono';color:${p[4] ? p[5] : ''}">${esc(t('print.p'))} ${p[4]}</p></div>`).join('');
        const firstRef = personas[0] && personas[0].story.record.find(r => r.run !== 'J');
        const inner = head(t('print.contents'), '')
            + P(64, 84, 666, 'ov', esc(t(client ? 'print.contents.ov.client' : 'print.contents.ov')), '', 'p')
            + P(64, 108, 666, 'h1', esc(t(client ? 'print.contents.h.client' : 'print.contents.h')), fitHead(esc(t(client ? 'print.contents.h.client' : 'print.contents.h')), 666, 56).style, 'h2')
            + (client ? P(64, 176, span(10), 'lead', esc(t('print.contents.lead.client')), '', 'p') : cards)
            + P(64, client ? 284 : 440, 666, 'lab', esc(t('html.chapters')), '', 'p') + `<ol class="abs" style="left:0;top:0;margin:0;padding:0">${rows}</ol>`
            + `<div class="abs" style="left:64px;top:1004px;width:666px;padding:12px 14px;background:var(--paper2);border-radius:6px"><p class="small" style="color:var(--ink)"><b style="font-weight:600">${esc(t('print.reference'))}</b> ${esc(t('print.reference.journey', { ref: '\u0001' })).replace('\u0001', ref('J·37'))}${firstRef ? ` ${esc(t('print.reference.run', { ref: '\u0001', seq: firstRef.seq, run: firstRef.run })).replace('\u0001', ref(firstRef.ref))}` : ''} ${esc(t('print.reference.invents'))}</p></div>`
            + folio('left');
        pages.push(page(inner, false, t('print.contents')));
    }

    // ------------------------------------------------------------ 3 executive summary
    if (!client) {
        // the headline, then the figures, then the findings: each starts below the one before, where the design puts it when the words allow
        const headline = fitHead(esc(m.summary.headline), span(12), 100), tileTop = Math.max(222, Math.ceil(108 + headline.h + 14));
        const tilePitch = Math.max(92, Math.ceil(10 + 28 + 6 + Math.max(...m.summary.figures.map(f => M.h(esc(f.text), { cls: 'small', width: span(4), size: 12, lh: 16 }))) + 8));
        const findTop = Math.max(428, tileTop + Math.ceil(m.summary.figures.length / 3) * tilePitch + 14);
        const tiles = m.summary.figures.map((f, i) => `<div class="abs" style="left:${col(1 + (i % 3) * 4)}px;top:${tileTop + Math.floor(i / 3) * tilePitch}px;width:${span(4)}px;border-top:1px solid var(--ink);padding-top:10px"><p style="display:flex;align-items:baseline;gap:8px"><span class="num3">${esc(f.show)}</span><span class="cap tnum">${esc(f.unit)}</span></p><p class="small" style="margin-top:6px">${esc(f.text)}</p></div>`).join('');
        const viz = f => {
            if (!f.viz) return '';
            if (f.viz.kind === 'silence') { const v = f.viz.values, mx = Math.max(...v.map(x => x.days), 1), w = span(4); return `<svg width="${w}" height="${v.length * 11 + 28}" role="img" aria-label="${esc(t('print.viz.silence', { list: v.map(x => `${x.first} ${Math.round(x.days)}`).join(', ') }))}"><g transform="translate(0,8)">${v.map((x, i) => `<rect x="0" y="${i * 11}" width="${(x.days / mx * (w - 4)).toFixed(1)}" height="7" rx="1.5" fill="${i === v.length - 1 ? T.wait : T.accent}"/>`).join('')}<line x1="${(f.viz.threshold / mx * (w - 4)).toFixed(1)}" y1="-6" x2="${(f.viz.threshold / mx * (w - 4)).toFixed(1)}" y2="${v.length * 11}" stroke="${T.ink}" stroke-dasharray="2 3"/></g><text x="${(f.viz.threshold / mx * (w - 4) + 4).toFixed(1)}" y="${v.length * 11 + 24}" font-size="11.5" fill="${T.ink3}">${esc(t('rec.days', { n: f.viz.threshold }))}</text><text x="${w}" y="${v.length * 11 + 24}" text-anchor="end" font-size="11.5" fill="${T.wait}" font-weight="600">${esc(v[v.length - 1].first)}, ${Math.round(v[v.length - 1].days)}</text></svg>`; }
            if (f.viz.kind === 'people') { const v = f.viz.values.slice(0, 8), step = Math.min(34, (span(4) - 22) / Math.max(1, v.length - 1)); return `<svg width="${span(4)}" height="100" role="img" aria-label="${esc(t('print.viz.people', { n: v.length, list: v.map(x => t('print.viz.people.item', { who: x.who, hours: L.dec(x.hours, 1) })).join(', ') }))}">${v.map((x, i) => `<g transform="translate(${+(i * step).toFixed(1)},0)"><circle cx="11" cy="22" r="10" fill="${T.wait}"/><text x="11" y="26" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${esc(x.who[0])}</text><rect x="4" y="40" width="14" height="${Math.min(40, x.hours * 12).toFixed(0)}" fill="${T.wait}" opacity=".35"/></g>`).join('')}<text x="0" y="96" font-size="11.5" fill="${T.ink3}">${esc(t('print.viz.hours'))}</text></svg>`; }
            if (f.viz.kind === 'contracts') { const w = span(4); return `<svg width="${w}" height="96" role="img" aria-label="${esc(t('print.viz.contracts.alt', { met: f.viz.met, of: f.viz.of }))}"><rect x="0" y="16" width="${w}" height="16" rx="3" fill="${T.tint}"/><rect x="0" y="16" width="${(w * f.viz.met / Math.max(1, f.viz.of)).toFixed(0)}" height="16" rx="3" fill="${T.ok}"/><text x="0" y="52" ${svgFit(t('print.viz.contracts', { met: f.viz.met, of: f.viz.of }), w, 11.5)} fill="${T.ink2}">${esc(t('print.viz.contracts', { met: f.viz.met, of: f.viz.of }))}</text><text x="0" y="70" ${svgFit(t('print.viz.handed', { n: f.viz.escalated }), w, 11.5)} fill="${T.ink2}">${esc(t('print.viz.handed', { n: f.viz.escalated }))}</text><text x="0" y="88" ${svgFit(t('print.viz.guards', { n: f.viz.guards }), w, 11.5)} fill="${T.ink2}">${esc(t('print.viz.guards', { n: f.viz.guards }))}</text></svg>`; }
            return '';
        };
        // the findings, each as tall as its text or its chart; the first recommendations below, as tall as the longest
        // (a language with longer words: a title on two lines pushes its text down, and the texts get smaller until the
        // first recommendations fit below them)
        let fy = findTop, fh = '';
        const vizH = f => (!f.viz ? 0 : f.viz.kind === 'silence' ? f.viz.values.length * 11 + 28 : f.viz.kind === 'people' ? 100 : 96);
        const findings = ([size, lh, style, tsize, tlh, least]) => {
            const FW = span(7), ts = tsize === 20 ? '' : `font-size:${tsize}px;line-height:${tlh}px`;
            fy = findTop;
            fh = m.summary.findings.map((f, i) => {
                const y = fy, th = M.h(esc(f.title), { cls: 'h2', style: ts, width: FW, size: tsize, lh: tlh }), bh = M.h(esc(f.text), { cls: 'body', style, width: FW, size, lh });
                fy += Math.ceil(Math.max(least, Math.max(th, tlh) + 4 + bh + (least > 120 ? 24 : 14), vizH(f) + 12));
                return `<div class="abs" aria-hidden="true" style="left:64px;top:${y - 6}px;font:500 56px/56px '${T.display}';color:var(--accent)">${i + 1}</div>` + P(col(2), y, FW, 'h2', esc(f.title), ts, 'h3') + P(col(2), y + Math.ceil(Math.max(tlh, th)) + 4, FW, 'body', esc(f.text), style, 'p') + box(col(9), y + 2, span(4), viz(f));
            }).join('');
        };
        const card = r => `<p style="display:flex;justify-content:space-between;gap:8px"><span class="lab" style="color:var(--accent)">${esc(t('print.no', { n: r.rank }))}</span><span class="cap" style="text-align:right">${esc((r.owner || '').split(' and ')[0])}</span></p><h4 class="h3" style="margin-top:8px;color:var(--ink)">${esc(r.title)}</h4><p class="cap" style="margin-top:8px;color:var(--ink2)">${esc(t('print.card.who', { n: r.customers, rules: r.rules.filter(x => x !== 'domain').join(', ') }))}</p><p class="cap" style="margin-top:2px;color:var(--ink2)">${esc(t('print.card.effect', { method: r.method }))}</p>`;
        const cardH = Math.max(150, ...m.summary.first.map(r => Math.ceil(M.h(card(r), { width: span(4) - 28 })) + 26));
        for (const size of [[14, 20, '', 20, 26, 134], [13, 18.5, 'font-size:13px;line-height:18.5px', 20, 26, 106], [13, 18.5, 'font-size:13px;line-height:18.5px', 17, 21, 100], [12, 16.5, 'font-size:12px;line-height:16.5px', 16, 20, 96], [11.5, 15.5, 'font-size:11.5px;line-height:15.5px', 15, 19, 90], [11, 14, 'font-size:11px;line-height:14px', 14, 17, 84], [10.5, 13, 'font-size:10.5px;line-height:13px', 13, 16, 80]]) { findings(size); if (fy + 24 <= LIMIT - cardH) break; }
        const recY = Math.max(880, fy + 24), recTop = Math.min(recY, LIMIT - cardH);
        const rc = m.summary.first.map((r, i) => `<div class="abs" style="left:${col(1 + i * 4)}px;top:${recTop}px;width:${span(4)}px;height:${cardH}px;background:var(--tint);border-radius:6px;padding:12px 14px">${card(r)}</div>`).join('');
        const inner = head(`01 · ${t('dossier.ch.summary')}`) + P(64, 84, 666, 'ov', esc(`01 ${t('dossier.ch.summary')}`), '', 'p') + P(64, 108, span(12), 'h1', esc(m.summary.headline), headline.style, 'h2')
            + `<div class="abs" style="left:0;top:0"><h3 class="vh">${esc(t('html.summary.figures'))}</h3>${tiles}</div>` + `<div class="abs" style="left:0;top:0"><h3 class="vh">${esc(t('html.summary.findings'))}</h3>${fh}</div>`
            + P(64, recTop - 24, 666, 'lab', esc(t('print.first', { page: '\u0005' })).replace('\u0005', pageOf('recommendations')), '', 'h3') + rc + folio();
        mark('summary'); pages.push(page(inner, false, t('print.summary')));
    }

    // ------------------------------------------------------------ 4 the journey at a glance
    const glancePage = () => {
        const st = m.glance.stages, rowsAll = m.glance.rows, gx = 214, cw = (col(12) + 39 - gx) / st.length;
        // a stage's name in its column: a word too wide for the column is broken with a hyphen, at a hyphen it has or
        // between two consonants, and read aloud whole
        const hs = `font-size:${st.length > 7 ? 10.5 : 12}px;line-height:14px`, hw = cw - 4, fitsH = t => M.w(esc(t), { cls: 'h3', style: hs, size: 11 }) <= hw;
        const isV = c => /[aeiouyàâäéèêëîïôöùûü]/i.test(c);
        const breakWord = wd => {
            if (fitsH(wd)) return [wd];
            const at = [];
            for (let k = wd.length - 2; k >= 2; k--) if (wd[k - 1] === '-') at.push([k, 0]); else if (!isV(wd[k - 1]) && !isV(wd[k]) && /[a-z]/i.test(wd[k - 1] + wd[k])) at.push([k, 1]); else if (isV(wd[k - 1]) && !isV(wd[k])) at.push([k, 2]);
            at.sort((a, b) => a[1] - b[1] || b[0] - a[0]);
            for (const [k] of at) { const head = wd.slice(0, k).replace(/-$/, '') + '-', rest = wd.slice(k); if (fitsH(head)) return [head, ...breakWord(rest)]; }
            return [wd];
        };
        const headHtml = s => { const parts = s.name.split(' ').map(breakWord), broken = parts.some(x => x.length > 1); return `<p class="h3" style="${hs}">${!broken ? esc(s.name) : `<span aria-hidden="true">${parts.map(x => x.map(esc).join('<br>')).join(' ')}</span><span class="vh">${esc(s.name)}</span>`}</p><p class="cap" style="margin-top:3px">${esc(days(s.max))}</p>`; };
        const headH = Math.max(0, ...st.map(s => M.h(headHtml(s), { width: hw, size: 11, lh: 14 })));
        const y0 = Math.max(262, Math.ceil(196 + headH + 8));
        const rh = Math.min(48, Math.floor(400 / Math.max(1, rowsAll.length)));
        const headCells = st.map((s, i) => P(gx + i * cw, 196, hw, '', headHtml(s))).join('');
        // a pill's time, smaller when it would run past the pill's end
        const pillSize = label => { const f = cw < 70 ? 10 : 11.5, room = cw - 8 - 16 - 5, tw = M.w(esc(label), { style: `font:500 ${f}px ${T.body}`, size: f }); return tw <= room ? f : Math.max(8, Math.floor(f * room / tw * 2) / 2); };
        let svg = '', names = '';
        rowsAll.forEach((r, ri) => {
            const y = y0 + ri * rh, cy = y + 16;
            const idx = r.cells.map((c, i) => (c ? i : -1)).filter(i => i >= 0), last = idx.length ? Math.max(...idx) : 0;
            svg += `<line x1="${(gx + cw / 2).toFixed(1)}" y1="${cy}" x2="${(gx + last * cw + cw / 2).toFixed(1)}" y2="${cy}" stroke="${T.ink}" stroke-width="1.5"/>`;
            r.cells.forEach((c, i) => {
                if (!c) return;
                const x = gx + i * cw + 3, w = cw - 8, colr = MOOD(T, c.mood), stuck = r.stuck && st[i].id === r.stage;
                const label = stuck ? t('html.glance.stuck') : (st[i].max_ms === null && r.status === 'completed' && i === st.length - 1 ? t('print.glance.done') : fmtH(c.ms));
                svg += `<rect x="${x.toFixed(1)}" y="${cy - 11}" width="${w.toFixed(1)}" height="22" rx="11" fill="${stuck ? '#FEF3C7' : '#fff'}" stroke="${colr}" stroke-width="${stuck ? 2.2 : 1.4}" stroke-dasharray="${stuck ? '4 3' : '0'}"/><circle cx="${(x + 9).toFixed(1)}" cy="${cy}" r="3.5" fill="${colr}"/><text x="${(x + 16).toFixed(1)}" y="${cy + 4}" font-size="${pillSize(label)}" font-weight="500" fill="${T.ink}">${esc(label)}</text>`;
            });
            const out = [esc(t('html.glance.out', { status: r.status })), r.status === 'completed' ? T.ok : r.status === 'abandoned' ? T.ink3 : T.wait];
            // the name, then how the journey ended and its days: on one line when they fit beside each other, on two
            // when the row is tall enough, and the days left to the cover's lines otherwise
            const nameFs = Math.max(10.5, Math.min(12.5, Math.floor(12.5 * 114 / Math.max(1, M.w(esc(r.name), { cls: 'h3', style: 'font-size:12.5px', size: 12.5 })) * 2) / 2));
            const dtxt = esc(t('unit.d_short', { n: L.dec(r.days, 1) }));
            const ended = `<span class="cap" style="color:${out[1]};font-weight:600">${out[0]}</span>`, dd = `<span class="cap">${dtxt}</span>`;
            const oneLine = M.w(`${ended}<span class="cap"> · ${dtxt}</span>`, { size: 11.5 }) <= 114;
            const status = oneLine ? `${ended}<span class="cap"> · ${dtxt}</span>` : rh >= 46 ? `${ended}<br>${dd}` : ended;
            names += P(64, y + 2, 148, '', `<p style="display:flex;gap:8px;align-items:${oneLine ? 'center' : 'flex-start'}"><span aria-hidden="true" style="width:26px;height:26px;border-radius:50%;background:${r.featured ? T.accent : T.paper2};color:${r.featured ? '#fff' : T.ink};font:600 11px/26px ${T.body};text-align:center;flex:none">${esc(r.initials)}</span><span style="line-height:15px"><span class="h3" style="font-size:${nameFs}px;line-height:15px;white-space:nowrap">${esc(r.name)}</span><br>${status}</span></p>`);
        });
        const alt = rowsAll.map(r => `${r.name}: ${r.cells.map((c, i) => c ? `${st[i].name} ${fmtH(c.ms) || '0'}` : null).filter(Boolean).join(', ')}`).join('. ');
        const legend = [[esc(t('print.mood.good')), T.ok], [esc(t('html.mood.neutral')), T.ink3], [esc(t('print.mood.low')), T.wait], [esc(t('print.mood.very_low')), T.bad]].map(([w, c]) => `<span style="display:inline-flex;align-items:center;gap:6px;margin-right:16px"><span aria-hidden="true" style="width:9px;height:9px;border-radius:50%;background:${c}"></span>${w}</span>`).join('');
        const trs = st.map(s => `<tr><th scope="row">${esc(s.name)}</th><td>${esc(s.owner || '')}</td><td class="r">${esc(daysShort(s.max))}</td><td class="r">${s.median_ms === null || s.median_ms === undefined ? '' : fmtH(s.median_ms)}</td><td class="r">${s.entered}</td><td class="r">${s.completed}</td><td class="r">${s.stalled}</td><td class="r">${s.abandoned}</td></tr>`).join('');
        // the table of the stages: below the rows, pulled up when its words make it taller (a language with long
        // words), and set tighter when even then it would reach the folio
        const stageTable = tight => `<table class="t${tight ? ' tight' : ''}"><caption>${esc(t('html.glance.stages'))}</caption><thead><tr><th scope="col">${esc(t('html.col.stage'))}</th><th scope="col">${esc(t('html.col.owner'))}</th><th scope="col" class="r">${esc(t('html.col.given'))}</th><th scope="col" class="r">${esc(t('html.col.median'))}</th><th scope="col" class="r">${esc(t('html.col.entered'))}</th><th scope="col" class="r">${esc(t('html.col.done'))}</th><th scope="col" class="r">${esc(t('html.col.stuck'))}</th><th scope="col" class="r">${esc(t('html.col.left'))}</th></tr></thead><tbody>${trs}</tbody></table>`;
        const tableH = tight => { const r = M.rows(stageTable(tight), 666); return r.head + r.rows.reduce((a, b) => a + b, 0); };
        const below = y0 + rowsAll.length * rh + 60;
        let tight = false, tableY = Math.max(690, below);
        if (!client && tableY + 24 + tableH(false) > LIMIT) { tableY = Math.max(below - 20, LIMIT - 24 - tableH(false)); if (tableY + 24 + tableH(false) > LIMIT) { tight = true; tableY = Math.max(below - 20, Math.min(tableY, LIMIT - 24 - tableH(true))); } }
        const gname = t(client ? 'dossier.ch.client.glance' : 'dossier.ch.glance');
        const glead = esc(client ? t('print.glance.lead.client') : t('print.glance.lead', { subjects: S[1] }));
        const gtitle = esc(client ? t('print.glance.h.client', { N: Word(st.length), n: st.length }) : t('print.glance.h', { n: st.length, customers: N }));
        const inner = head(`02 · ${gname}`) + P(64, 84, 666, 'ov', esc(`02 ${gname}`), '', 'p')
            + P(64, 108, span(8), 'h1', gtitle, fitHead(gtitle, span(8), 78).style, 'h2')
            + P(col(9), 112, span(4), 'small', glead, fitText(glead, span(4), 78, 'small', [[12, 16], [11, 14], [10.5, 13]]).style, 'p')
            + headCells + `<svg class="abs" style="left:0;top:0" width="794" height="1123" role="img" aria-label="${esc(alt)}">${svg}</svg>` + names
            + P(gx, y0 + rowsAll.length * rh + 6, 520, 'cap', legend, '', 'p')
            + (client ? '' : P(64, tableY, 666, 'lab', esc(t('html.glance.stages')), '', 'h3') + box(64, tableY + 24, 666, stageTable(tight)))
            + (client ? box(64, 640, 666, `<table class="t"><caption>${esc(t('print.glance.yours'))}</caption><thead><tr><th scope="col">${esc(t('html.col.stage'))}</th><th scope="col">${esc(t('html.col.owner'))}</th><th scope="col" class="r">${esc(t('html.col.given'))}</th><th scope="col" class="r">${esc(t('print.col.your_time'))}</th></tr></thead><tbody>${st.map((s, i) => { const c = rowsAll[0].cells[i]; return c ? `<tr><th scope="row">${esc(s.name)}</th><td>${esc(s.owner || '')}</td><td class="r">${esc(daysShort(s.max))}</td><td class="r">${fmtH(c.ms)}</td></tr>` : ''; }).join('')}</tbody></table>`) : '')
            + folio('left');
        return page(inner, false, gname);
    };
    // ------------------------------------------------------------ the journey in pictures (AI illustrations, when given): one page, two when there are many
    // The portrait of the person the journey is for beside the title, then the pictures in rows of two or three, each
    // with the label "Illustration generated by AI" on it, its stage or touchpoint above and its caption below
    const picturesPages = () => {
        const I = m.illustrations;
        if (!I) return;
        const gname = t(client ? 'dossier.ch.client.glance' : 'dossier.ch.glance'), title = esc(t('ill.plate.title')), note = esc(t('ill.plate.note')), label = esc(t('ill.label'));
        const lang = I.lang && I.lang !== m.lang ? ` lang="${esc(I.lang)}"` : '';
        const ratio = it => (it.width && it.height ? it.height / it.width : 2 / 3);
        // a picture as large as its box allows: its own proportions, or within a box of the paper's tint when taller than the box
        const pic = (it, x, y, w, h) => `<div class="abs ill-pic" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><img src="${esc(it.src)}" alt="${esc(it.caption)}"${lang} style="width:${w}px;height:${h}px;object-fit:contain"><span class="ill-label">${label}</span></div>`;
        const where = it => `${esc(it.title)}${it.moment_of_truth ? ` · <span style="color:var(--wait)">${esc(t('ill.truth'))}</span>` : ''}`;
        const P0 = I.persona, pw = span(4), px = col(9), tw = P0 ? span(8) : 666;
        let top = '', headBottom = Math.ceil(162 + M.h(note, { cls: 'body', width: tw, size: 14, lh: 20 }));
        if (P0) {
            const ih = Math.min(Math.round(pw * ratio(P0)), 250), capH = M.h(esc(P0.caption), { cls: 'small', width: pw, size: 12, lh: 16 });
            top = P(px, 84, pw, 'lab', esc(P0.title), fitLab(esc(P0.title), pw), 'h3') + pic(P0, px, 108, pw, ih) + P(px, 108 + ih + 8, pw, 'small', `<span${lang}>${esc(P0.caption)}</span>`, '', 'p');
            headBottom = Math.max(headBottom, Math.ceil(108 + ih + 8 + capH));
        }
        // the rows of pictures
        const list = I.plates, cols = list.length <= 4 ? 2 : 3, w = span(12 / cols), maxH = cols === 2 ? 230 : 150, gap = 26;
        const cells = list.map(it => {
            const wh = M.h(where(it), { cls: 'lab', width: w, size: 11.5, lh: 14 }), ih = Math.min(Math.round(w * ratio(it)), maxH), ch = M.h(esc(it.caption), { cls: 'small', width: w, size: 12, lh: 16 });
            return { it, wh, ih, ch };
        });
        const rows = [];
        // a row's pictures and captions start on one line: below the tallest stage name, below the tallest picture
        for (let i = 0; i < cells.length; i += cols) { const r = cells.slice(i, i + cols), wh = Math.max(...r.map(c => c.wh)), ih = Math.max(...r.map(c => c.ih)); rows.push({ r, wh, ih, h: Math.ceil(wh + 6 + ih + 8 + Math.max(...r.map(c => c.ch))) }); }
        const room = LIMIT - 8, out = [[]];
        let y = headBottom + 30;
        for (const row of rows) { if (y + row.h > room && out[out.length - 1].length) { out.push([]); y = 166; } out[out.length - 1].push({ ...row, y }); y += row.h + gap; }
        const place = part => part.map(({ r, y: ry, wh, ih }) => r.map((c, k) => { const x = col(1 + k * (12 / cols)); return P(x, ry, w, 'lab', where(c.it), 'white-space:normal', 'p') + pic(c.it, x, ry + wh + 6, w, c.ih) + P(x, ry + wh + 6 + ih + 8, w, 'small', `<span${lang}>${esc(c.it.caption)}</span>`, '', 'p'); }).join('')).join('');
        const rh = `02 · ${gname}`;
        const inner = head(rh) + P(64, 84, 666, 'ov', esc(`02 ${gname}`), '', 'p') + P(64, 108, tw, 'h1', title, oneLine(title, tw), 'h2')
            + P(64, 162, tw, 'body', note, '', 'p') + top + place(out[0]) + folio(nextSide());
        pages.push(page(inner, false, t('ill.plate.title')));
        out.slice(1).forEach(part => {
            const more = esc(t('print.continued.h', { title: t('ill.plate.title') }));
            pages.push(page(head(rh) + P(64, 84, 666, 'ov', esc(t('print.continued', { title: `02 ${gname}` })), '', 'p') + P(64, 108, 666, 'h1', more, oneLine(more, 666), 'h2') + place(part) + folio(nextSide()), false, t('print.continued.h', { title: t('ill.plate.title') })));
        });
    };
    if (!client) { mark('glance'); pages.push(glancePage()); picturesPages(); }

    // ------------------------------------------------------------ 5 to 8 the personas: their voice, then the record
    personas.forEach((p, pi) => {
        const accent = p.stuck ? T.wait_n : T.acc_n;
        const story = p.story;
        const prose = story.paragraphs.map(par => `<p>${par.map(s => `${esc(s.text)}${s.refs.map(ref).join('')}`).join(' ')}</p>`).join('');
        const longText = story.paragraphs.flat().reduce((a, s) => a + s.text.length, 0);
        const voiceEnd = `<p class="cap" style="margin-top:18px;font-family:${T.body};color:var(--on3)">${esc(t('print.voice.end', { name: p.name, sentences: story.sentences, references: story.references }))}</p>`;
        // the story's size: by its length, then smaller while the measured story would run past the page
        const sizes = ['', 'font-size:15.5px;line-height:24px', 'font-size:14px;line-height:21px', 'font-size:13px;line-height:19.5px', 'font-size:12px;line-height:18px'];
        let fsi = longText > 2600 ? 2 : longText > 1800 ? 1 : 0;
        while (fsi < sizes.length - 1 && 96 + M.h(prose + voiceEnd, { cls: 'voice', style: sizes[fsi], width: span(6) + 18, size: [17, 15.5, 14, 13, 12][fsi], lh: [27, 24, 21, 19.5, 18][fsi] }) > LIMIT) fsi++;
        const fs = sizes[fsi];
        const facts = p.facts.map(([a, b]) => `<div style="display:grid;grid-template-columns:110px 1fr;gap:10px;padding:7px 0;border-top:1px solid rgba(255,255,255,.14)"><dt class="cap">${esc(a)}</dt><dd class="small" style="color:var(--on);margin:0">${esc(b).replace(/ (r\.l\.|S\.A\.|GmbH|Ltd\.?|plc)(?=\W|$)/g, '\u00a0$1')}</dd></div>`).join('');
        const chapterHead = client ? `01 · ${t('dossier.ch.client.voices')}` : `03 · ${t('dossier.ch.voices')}`;
        const count = client ? '' : `${p.name} · ${t('dossier.of', { count: pi + 1, of: personas.length })}`;
        // the monogram keeps clear of the story: two wide letters are set smaller
        const monoW = M.w(esc(p.initials), { style: `font:600 250px/200px '${T.display}';letter-spacing:-.06em`, size: 250 });
        const monoFs = Math.min(250, Math.floor(250 * (col(7) - 18 - 46 - 34) / Math.max(1, monoW)));
        const mono = `<div class="abs" aria-hidden="true" style="left:46px;top:82px;font:600 ${monoFs}px/200px '${T.display}';letter-spacing:-.06em;color:transparent;-webkit-text-stroke:1.6px ${accent}">${esc(p.initials)}</div>`;
        const factsH = M.h(`<dl style="margin:0">${facts}</dl>`, { width: span(5), size: 12, lh: 36 });
        const [qo, qc] = t('html.quote', { text: '\u0001' }).split('\u0001'), quoteHtml = story.quote ? `<span aria-hidden="true">${esc(qo)}</span>${esc(story.quote.text)}<span aria-hidden="true">${esc(qc)}</span>` : '';
        const quoteY = Math.max(724, Math.ceil(476 + factsH + 26)), vnote = esc(t('print.voice.note', { client: client ? 'yes' : 'no', first: p.first })), vnoteH = M.h(vnote, { cls: 'cap', width: span(5), size: 11.5, lh: 15 });
        const quoteFit = story.quote ? fitText(quoteHtml, span(5), LIMIT - vnoteH - 16 - quoteY, 'quote', [[32, 40], [28, 35], [24, 30], [21, 26], [18, 22], [16, 20], [14, 18]]) : { style: '', h: 0 };
        const noteY = Math.min(Math.max(830, Math.ceil(quoteY + quoteFit.h + 16)), Math.floor(LIMIT - vnoteH));
        const line = `<svg class="abs" aria-hidden="true" style="left:0;top:0" width="794" height="560"><path d="M0 312 C 140 312, 190 298, 352 298" fill="none" stroke="${accent}" stroke-width="2.5"/><circle cx="352" cy="298" r="6" fill="${T.night}" stroke="${p.stuck ? T.wait_n : T.ok_n}" stroke-width="2.2"/></svg>`;
        const voice = line + head(chapterHead, count) + mono
            + P(64, 334, 330, 'ov', esc(cap2(p.role)), [`color:${accent}`, fitLab(esc(cap2(p.role)), 318)].filter(Boolean).join(';'), 'p')
            + P(64, 358, 300, 'd2', esc(p.name), '', 'h2')
            + `<dl class="abs" style="left:64px;top:476px;width:${span(5)}px;margin:0">${facts}</dl>`
            + (story.quote ? P(64, quoteY, span(5), 'quote', quoteHtml, ['margin:0', `color:${accent}`, quoteFit.style].filter(Boolean).join(';'), 'blockquote') : '')
            + P(64, noteY, span(5), 'cap', vnote, '', 'p')
            + `<div class="abs voice" style="left:${col(7) - 18}px;top:96px;width:${span(6) + 18}px;${fs}"><h3 class="vh">${esc(t('print.voice.vh', { name: p.name, client: client ? 'yes' : 'no' }))}</h3>${prose}${voiceEnd}</div>`
            + folio('left');
        mark('voices'); pages.push(page(voice, true, t('print.voice.h', { name: p.name, client: client ? 'yes' : 'no' })));

        // the record: a blueprint top to bottom, the moments that mattered, the numbers
        const bp = p.blueprint.rows;
        const X_T = 64, X_C = 124, X_S = 292, X_B = 312, W_C = 150, W_B = 250;
        // the heads of the columns (English as it always was): the mood's word ends at the line of the moods, and what the
        // customer sees gives it room
        const bpHeads = p => {
            if (L.lang === 'en') return P(X_C, 198, W_C, 'lab', esc(t('print.bp.sees', { first: p.first })), '', 'p') + P(X_B, 198, W_B, 'lab', esc(t('print.bp.behind')), '', 'p') + P(X_S - 40, 198, 40, 'lab', esc(t('print.bp.mood')), `text-align:right;color:${T.ok}`, 'p');
            const moodW = Math.ceil(M.w(esc(t('print.bp.mood')), { cls: 'lab', size: 11.5 }) + 2), moodX = Math.min(X_S - 40, X_S - moodW);
            const seesW = Math.max(60, moodX - 8 - X_C), sees = esc(t('print.bp.sees', { first: p.first }));
            const small = 'white-space:nowrap;letter-spacing:.06em;font-size:10px', seesNat = M.w(sees, { cls: 'lab', size: 11.5 }), seesSmall = M.w(sees, { cls: 'lab', style: small, size: 10 });   // both asked of the ruler, always
            const f = Math.min(10, Math.floor(10 * seesW / seesSmall * 2) / 2);
            const seesSize = seesNat <= seesW ? '' : f >= 8.5 ? `white-space:nowrap;letter-spacing:.06em;font-size:${f}px` : 'letter-spacing:.04em;font-size:9.5px;line-height:11px';   // two short lines, above the first moment
            return P(X_C, 198, seesNat <= seesW ? W_C : seesW, 'lab', sees, seesSize, 'p') + P(X_B, 198, W_B, 'lab', esc(t('print.bp.behind')), '', 'p') + P(moodX, 198, Math.max(40, moodW), 'lab', esc(t('print.bp.mood')), `text-align:right;color:${T.ok}`, 'p');
        };
        const dateOf = r => (r.t ? L.fmtDay(r.t) : '');
        const seesHtml = r => r.sees ? `<span style="color:var(--ink)">${esc(r.stage ? t('story.fact', { field: r.stage, value: '' }) : '')}${esc(r.sees)}</span>` : `<span class="cap" style="font-style:italic">${esc(t('print.bp.not_seen', { first: p.first }))}</span>`;
        const behindHtml = r => `${esc(r.behind || '')}<span style="display:block;margin-top:3px">${refs(r.refs)}</span>`;
        // each moment as tall as its longer column, measured; the moments that do not fit leave a line that says so
        const rowH = r => r.silence ? 96 : Math.ceil(Math.max(M.h(seesHtml(r), { cls: 'small', width: W_C, size: 12, lh: 16 }), M.h(behindHtml(r), { cls: 'small', width: W_B, size: 12, lh: 16 }) + 4, 34));
        const heights = bp.map(rowH), MORE = 22;
        let gap = 10;
        if (226 + heights.reduce((a, h) => a + h + gap, 0) > LIMIT + gap) gap = 6;
        let shown = bp.length;
        while (shown > 1 && 226 + heights.slice(0, shown).reduce((a, h) => a + h + gap, 0) + (shown < bp.length ? MORE : 0) > LIMIT + gap) shown--;
        let y = 226, out = '';
        const spine = [];
        for (const [ri, r] of bp.slice(0, shown).entries()) {
            if (r.silence) {
                const hgt = 96;
                out += `<div class="abs" aria-hidden="true" style="left:${X_T}px;top:${y}px;width:${X_B + W_B - X_T}px;height:${hgt}px;background:repeating-linear-gradient(180deg,transparent 0 11px,var(--paper2) 11px 12px)"></div>`
                    + P(X_C, y + 26, W_C, '', `<p class="h2" style="color:var(--wait)">${esc(r.ms >= 2 * DAY ? cap2(t('dossier.words.days', { n: Math.round(r.ms / DAY), w: word(Math.round(r.ms / DAY)) })) : fmtH(r.ms))}</p><p class="small">${esc(t('print.bp.without', { first: p.first }))}</p>`)
                    + P(X_B, y + 30, W_B, 'small', esc(r.behind || t('dossier.blueprint.waiting')), '', 'p');
                spine.push([y, y + hgt, 0]); y += hgt + gap; continue;
            }
            const hgt = heights[ri];
            out += P(X_T, y, 56, '', `<p class="h3" style="font-size:12.5px;line-height:16px">${esc(dateOf(r))}</p><p class="cap tnum">${esc(r.t ? new Date(r.t).toISOString().slice(11, 16) : '')}</p>`)
                + P(X_C, y, W_C, 'small', seesHtml(r))
                + P(X_B, y, W_B, 'small', behindHtml(r), 'color:var(--ink2)');
            spine.push([y, y + hgt, r.mood || 0]); y += hgt + gap;
        }
        if (shown < bp.length) { const last = [...bp].reverse().find(r => r.t); out += P(X_C, y, X_B + W_B - X_C, 'small', esc(t('print.bp.more', { n: bp.length - shown, w: word(bp.length - shown), to: last ? t('print.bp.more.to', { date: dateOf(last) }) : '' })), 'color:var(--ink3);font-style:italic', 'p'); }
        const pts = spine.flatMap(([a, b, mv]) => [[X_S + mv * 10, a + 6], [X_S + mv * 10, b - 4]]);
        const spineSvg = `<svg class="abs" aria-hidden="true" style="left:0;top:0" width="794" height="1123"><line x1="${X_S}" y1="226" x2="${X_S}" y2="${y - gap}" stroke="${T.rule}"/>${pts.length ? `<path d="M${pts.map(([x, yy]) => `${x.toFixed(1)} ${yy.toFixed(1)}`).join(' L')}" fill="none" stroke="${T.ok}" stroke-width="2.2" stroke-dasharray="5 4"/><circle cx="${pts[pts.length - 1][0].toFixed(1)}" cy="${pts[pts.length - 1][1].toFixed(1)}" r="4.5" fill="#fff" stroke="${T.ok}" stroke-width="2"/>` : ''}</svg>`;
        const momentLi = mm => `<li style="padding:9px 0;border-top:1px solid var(--rule);list-style:none"><p class="lab" style="color:${mm.colr === 'ok' ? T.ok : mm.colr === 'wait' ? T.wait : T.run}"><span aria-hidden="true">${mm.sign}</span> ${esc(t(`print.moment.${mm.kind}`))}</p><p class="small" style="color:var(--ink);margin-top:4px">${esc(mm.text)}</p><p style="margin-top:4px">${refs(mm.refs)}</p></li>`;
        const nums = [[L.dec(p.days, 1), t('print.nums.days')], [String(p.tps.length), t('print.nums.touchpoints', { first: p.first })], [String(p.runs.length), ''], [String(p.decisions), t('print.nums.decisions', { n: p.decisions, refused: p.refused || 0 })], ...(p.cost !== null && p.cost !== undefined ? [[L.lang === 'en' ? `${m.meta.currency === 'EUR' ? '€' : ''}${p.cost.toFixed(3)}` : L.t.money(p.cost, m.meta.currency, 3), t(m.analysis && m.analysis.cost && m.analysis.cost.people ? 'print.nums.models_people' : 'print.nums.models')]] : [])];
        const numHtml = list => list.map(([a, b]) => `<div style="padding:6px 0;border-top:1px solid var(--rule)"><dt class="num3" style="font-size:22px;line-height:24px">${esc(a)}</dt><dd class="cap" style="color:var(--ink2);margin:0">${esc(b)}</dd></div>`).join('');
        const anySaid = p.moods.some(x => x.basis === 'measured');
        const moodNote = esc(t('print.mood.note', { said: anySaid ? 'yes' : 'no', first: p.first, client: client ? 'yes' : 'no' }));
        // the right column: what mattered, the numbers, the note on mood, each below the one before; the list of runs
        // names as many workflows as fit, and says how many more
        const RW = span(3), allMoments = momentsOf(p).slice(0, 4), runsLine = k => t('print.nums.runs', { n: p.runs.length, list: p.runs.slice(0, k).map(r => r.workflow).join(', '), more: k < p.runs.length ? t('print.nums.runs.more', { and: k ? 'yes' : 'no', n: p.runs.length - k }) : '' });
        const noteH = M.h(moodNote, { cls: 'cap', width: RW, size: 11.5, lh: 15 });
        let nMom = allMoments.length, kRuns = p.runs.length, momH, numsY, nn, numsH;
        const layoutRight = () => {
            momH = M.h(`<ul style="margin:0;padding:0">${allMoments.slice(0, nMom).map(momentLi).join('')}</ul>`, { width: RW, size: 12, lh: 70 });
            numsY = Math.max(600, Math.ceil(130 + momH + 30));
            nn = numHtml(nums.map(([a, b], i) => (i === 2 ? [a, runsLine(kRuns)] : [a, b])));
            numsH = M.h(`<dl style="margin:0">${nn}</dl>`, { width: RW, size: 11.5, lh: 50 });
            return Math.max(940, numsY + 22 + numsH + 14) + noteH <= LIMIT;
        };
        while (!layoutRight() && (kRuns > 0 || nMom > 1)) { if (kRuns > 0) kRuns--; else nMom--; }
        const moodY = Math.max(940, Math.ceil(numsY + 22 + numsH + 14));
        const record = head(`${client ? '01' : '03'} · ${t('print.bp.head', { name: p.name })}`) + P(64, 84, 640, 'ov', esc(t('print.bp.ov')), '', 'p')
            + P(64, 108, span(9), 'h1', esc(recordTitle(p)), fitHead(esc(recordTitle(p)), span(9), 78).style, 'h2')
            + bpHeads(p)
            + spineSvg + `<div class="abs" style="left:0;top:0"><h3 class="vh">${esc(t('print.bp.moments', { first: p.first }))}</h3>${out}</div>`
            + P(col(10), 108, span(3), 'lab', esc(t('print.bp.mattered')), '', 'h3') + `<ul class="abs" style="left:${col(10)}px;top:130px;width:${span(3)}px;margin:0;padding:0">${allMoments.slice(0, nMom).map(momentLi).join('')}</ul>`
            + P(col(10), numsY, span(3), 'lab', esc(t('print.bp.numbers')), '', 'h3') + `<dl class="abs" style="left:${col(10)}px;top:${numsY + 22}px;width:${span(3)}px;margin:0">${nn}</dl>`
            + P(col(10), moodY, span(3), 'cap', moodNote, '', 'p')
            + folio();
        pages.push(page(record, false, t('print.bp.page', { name: p.name })));
    });
    if (client) { mark('glance'); pages.push(glancePage()); picturesPages(); }

    // ------------------------------------------------------------ 9 the workflow
    if (!client) {
        const w0 = m.work.workflows[0], TAGC = { application: T.ink2, ai_agent: T.accent, human: T.wait, robot: T.sky, undo: T.ink3 };
        const TAG = k => t(`story.tag.${['application', 'ai_agent', 'human', 'robot', 'undo'].includes(k) ? k : 'event'}`).toLocaleUpperCase(L.t.locale);
        const groups = m.work.workflows.map(w => ({ name: w.name, acts: w.activities }));
        const KIND = k => (['application', 'ai_agent', 'human', 'robot', 'undo'].includes(k) ? t(`story.tag.${k}`) : t('print.step'));
        const title = m.work.workflows.length > 2 ? t('print.work.title', { N: Word(m.work.workflows.length), n: m.work.workflows.length }) : (w0 ? w0.name : m.meta.journey);
        const titleWide = M.w(esc(title), { cls: 'd2', size: 48 }) > span(10);   // asked of the ruler in every language
        const titleStyle = `color:${T.on};${title.length > 30 || (L.lang !== 'en' && titleWide) ? 'font-size:38px;line-height:42px' : ''}`;
        const summary = esc(`${m.work.workflows.map(w => t('print.work.workflow', { name: w.name, activities: w.activities.length, bands: w.bands.length, w: word(w.bands.length), runs: w.runs })).join('. ')}.`);
        const sumY = Math.max(226, Math.ceil(116 + M.h(esc(title), { cls: 'd2', style: titleStyle, width: span(10), size: 48, lh: 50 }) + 10));
        const band = Math.max(276, Math.ceil(sumY + M.h(summary, { cls: 'small', width: span(10), size: 12, lh: 16 }) + 18));
        // the steps: each workflow's activities as cards when they fit above who does what and the controls; as a
        // flowing list of named tags when they do not, as many per workflow as fit, with how many more
        const cg0 = m.work.controls.map(([a, b, c]) => `<div style="border-top:1.5px solid var(--ink);padding-top:8px"><h4 class="h3" style="font-size:13.5px">${esc(a)}</h4><p class="cap" style="color:var(--accent);font-weight:600;margin-top:2px">${esc(b)}</p><p class="cap" style="color:var(--ink2);margin-top:3px">${esc(c)}</p></div>`).join('');
        const controlsH = M.h(`<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px 18px">${cg0}</div>`, { width: 666, size: 11.5, lh: 70 });
        const stepsTop = band + 54, stepsBudget = LIMIT - 16 - (148 + controlsH) - 8 - stepsTop;
        const cardsH = groups.reduce((a, g) => { const acts = g.acts.slice(0, 15); return a + 26 + (Math.floor((acts.length - 1) / 5) + 1) * 54 + 12 + (g.acts.length > 15 ? 18 : 0); }, 0);
        const tag = a => { const k = a.undo ? 'undo' : a.actor; return `<li style="list-style:none;display:inline-block;margin:0 4px 4px 0;padding:2px 7px 2px 6px;border:1px ${a.undo ? 'dashed' : 'solid'} ${T.rule};border-left:3px ${a.undo ? 'dashed' : 'solid'} ${TAGC[k] || T.ink2};border-radius:4px;background:#fff;font:500 10.5px/14px ${T.body};color:${T.ink}"><span class="vh">${esc(KIND(k))}: </span>${esc(a.name)}</li>`; };
        const tagList = (g, c) => `<ul style="margin:0;padding:0;font-size:0">${g.acts.slice(0, c).map(tag).join('')}${g.acts.length > c ? `<li style="list-style:none;display:inline-block;margin:0 4px 4px 0;padding:3px 2px;font:400 10.5px/14px ${T.body};color:${T.ink3}">${esc(t('print.and_more', { n: g.acts.length - c }))}</li>` : ''}</ul>`;
        // a card's name on two lines: smaller when it needs it, and shortened (the whole name read aloud) when even that is not enough
        const cardName = name => {
            const at = (t, f) => M.h(esc(t), { width: 100, style: `font:600 ${f}px/13px ${T.body}`, size: f, lh: 13 }) <= 27;
            const span_ = (f, inner) => `<span style="display:block;font:600 ${f}px/13px ${T.body};color:${T.ink};margin-top:3px;overflow:hidden;max-height:27px">${inner}</span>`;
            if (at(name, 11)) return span_(11, esc(name));
            if (at(name, 10)) return span_(10, esc(name));
            const words = name.split(' ');
            let k = words.length - 1;
            while (k > 1 && !at(words.slice(0, k).join(' ').replace(/[,;:]$/, '') + '…', 10)) k--;
            return span_(10, `<span aria-hidden="true">${esc(words.slice(0, k).join(' ').replace(/[,;:]$/, ''))}…</span><span class="vh">${esc(name)}</span>`);
        };
        let y = stepsTop, out = '';
        if (cardsH <= stepsBudget) {
            groups.forEach((g, gi) => {
                const acts = g.acts.slice(0, 15);
                out += `<div class="abs" aria-hidden="true" style="left:64px;top:${y - 4}px;font:500 28px/28px '${T.display}';color:var(--accent)">${gi + 1}</div>` + P(96, y, 600, 'h3', esc(g.name), '', 'h3');
                const yy = y + 26;
                out += `<ul class="abs" style="left:96px;top:${yy}px;width:640px;margin:0;padding:0">${acts.map((a, i) => { const k = a.undo ? 'undo' : a.actor; return `<li style="position:absolute;left:${(i % 5) * 127}px;top:${Math.floor(i / 5) * 54}px;width:119px;height:48px;list-style:none;border:1.4px ${a.undo ? 'dashed' : 'solid'} ${TAGC[k] || T.ink2};border-radius:6px;padding:5px 8px;background:#fff"><span style="display:block;font:700 9.5px/11px ${T.body};letter-spacing:.07em;color:${TAGC[k] || T.ink2}">${esc(TAG(a.undo ? 'undo' : a.actor))}</span>${cardName(a.name)}</li>`; }).join('')}</ul>`;
                y = yy + (Math.floor((acts.length - 1) / 5) + 1) * 54 + 12 + (g.acts.length > 15 ? 18 : 0);
                if (g.acts.length > 15) out += P(96, y - 26, 500, 'cap', esc(t('print.and_more_steps', { n: g.acts.length - 15 })), '', 'p');
            });
        } else {
            const kinds = [...new Set(groups.flatMap(g => g.acts.map(a => (a.undo ? 'undo' : a.actor))))];
            out += P(64, y - 4, 666, 'cap', kinds.map(k => `<span style="display:inline-flex;align-items:center;gap:5px;margin-right:14px"><span aria-hidden="true" style="width:3px;height:12px;background:${TAGC[k] || T.ink2}"></span>${esc(KIND(k))}</span>`).join(''), '', 'p');
            y += 20;
            // as many lines of tags for each workflow as fit, the same for all; on its lines, as many tags as they hold
            const listH = (g, c) => M.h(tagList(g, c), { width: 634, size: 10.5, lh: 22 }), line = listH({ acts: groups[0].acts.slice(0, 1) }, 1);
            const capsFor = L => groups.map(g => { let c = g.acts.length; while (c > 1 && listH(g, c) > line * L + 2) c--; return c; });
            let L = 4, caps = capsFor(L);
            while (L > 1 && groups.reduce((a, g, i) => a + 22 + listH(g, caps[i]) + 8, 0) > stepsBudget - 20) caps = capsFor(--L);
            // one line each and still too tall (longer words in the title above): the workflows draw closer
            const gap = !english && stepsTop + 20 + groups.reduce((a, g, i) => a + 22 + Math.ceil(listH(g, caps[i])) + 8, 0) + 4 + 148 + controlsH > LIMIT ? 2 : 8;
            groups.forEach((g, gi) => {
                out += `<div class="abs" aria-hidden="true" style="left:64px;top:${y - 2}px;font:500 20px/20px '${T.display}';color:var(--accent)">${gi + 1}</div>` + P(96, y, 600, 'h3', `${esc(g.name)} <span class="cap" style="font-weight:400">· ${esc(t('print.steps', { n: g.acts.length }))}</span>`, '', 'h3');
                out += box(96, y + 22, 634, tagList(g, caps[gi]));
                y += 22 + Math.ceil(listH(g, caps[gi])) + gap;
            });
            y += 4;
        }
        const stack = (rows, w) => { const tot = rows.reduce((a, r) => a + r.count, 0) || 1; let x = 0; return rows.map(r => { const ww = r.count / tot * w; const s = `<rect x="${x.toFixed(1)}" y="0" width="${Math.max(0, ww - 2).toFixed(1)}" height="20" fill="${TAGC[r.key] || T.ink2}"/>`; x += ww; return s; }).join(''); };
        // a legend near the width of its bar is set smaller and held to its measured width: the glyph "■" can come from
        // another font in the chart than in the ruler
        const legAttrs = rows => { const nat = M.w(leg(rows), { style: `font:400 11.5px '${T.body}', Inter, system-ui, sans-serif`, size: 11.5 }); if (nat <= 280) return 'font-size="11.5"'; const fs = Math.max(8.5, Math.min(11.5, Math.floor(11.5 * 300 / nat * 2) / 2)); return `font-size="${fs}" textLength="${Math.min(300, nat * fs / 11.5).toFixed(0)}" lengthAdjust="spacingAndGlyphs"`; };
        const leg = rows => rows.map(r => `<tspan fill="${TAGC[r.key] || T.ink2}">■</tspan> ${esc(r.actor)} <tspan font-weight="700" fill="${T.ink}">${r.count}</tspan>`).join(' · ');
        const defN = m.work.defined.reduce((a, r) => a + r.count, 0), doneN = m.work.completed.reduce((a, r) => a + r.count, 0);
        const lower = s => (L.lang === 'de' || L.lang === 'lb' ? s : s.toLowerCase());
        const bars = `<svg width="666" height="74" role="img" aria-label="${esc(t('print.work.alt', { defined: m.work.defined.map(r => t('html.work.who.by', { n: r.count, actor: lower(r.actor) })).join(', '), completed: m.work.completed.map(r => t('html.work.who.by', { n: r.count, actor: lower(r.actor) })).join(', ') }))}"><text x="0" y="11" ${svgFit(t('print.work.defined', { n: defN }), 305, 11.5, 1.2, 600)} font-weight="600" fill="${T.ink3}">${esc(t('print.work.defined', { n: defN }))}</text><g transform="translate(0,20)">${stack(m.work.defined, 309)}</g><text x="0" y="66" ${legAttrs(m.work.defined)} fill="${T.ink2}">${leg(m.work.defined)}</text><text x="357" y="11" ${svgFit(t('print.work.completed', { n: doneN }), 305, 11.5, 1.2, 600)} font-weight="600" fill="${T.ink3}">${esc(t('print.work.completed', { n: doneN }))}</text><g transform="translate(357,20)">${stack(m.work.completed, 309)}</g><text x="357" y="66" ${legAttrs(m.work.completed)} fill="${T.ink2}">${leg(m.work.completed)}</text></svg>`;
        const cg = cg0, tightC = y + 148 + controlsH > LIMIT;   // longer words above: the controls draw closer
        const top = `<div class="abs" aria-hidden="true" style="left:0;top:0;width:794px;height:${band}px;background:var(--night)"></div><svg class="abs" aria-hidden="true" style="left:0;top:0" width="794" height="${band}">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${470 + i * 26} ${band} C ${520 + i * 26} ${200 - i * 6}, ${600 + i * 10} ${120 + i * 12}, 794 ${110 + i * 12}" fill="none" stroke="${T.acc_n2}" stroke-opacity="${(0.14 + i * 0.06).toFixed(2)}" stroke-width="1.5"/>`).join('')}</svg>`
            + `<div class="rh" aria-hidden="true" style="color:${T.on3}"><span>04 · ${esc(t('dossier.ch.work'))}</span><span>${esc(t('dossier.title', { journey: m.meta.journey }))}</span></div>`
            + P(64, 92, 666, 'ov', esc(`04 ${t('dossier.ch.work')}`), `color:${T.acc_n}`, 'p') + P(62, 116, span(10), 'd2', esc(title), titleStyle, 'h2')
            + P(64, sumY, span(10), 'small', summary, `color:${T.on2}`, 'p');
        const inner = top + P(64, band + 24, 666, 'lab', esc(t('print.work.steps')), '', 'h3') + out
            + P(64, y + 8, 666, 'lab', esc(t('html.work.who')), '', 'h3') + box(64, y + 32, 666, bars)
            + P(64, y + (tightC ? 114 : 124), 666, 'lab', esc(t('html.work.controls')), '', 'h3') + box(64, y + (tightC ? 134 : 148), 666, `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:${tightC ? 6 : 14}px 18px">${cg}</div>`) + folio('left');
        mark('work'); pages.push(page(inner, false, t('dossier.ch.work')));
    }

    // ------------------------------------------------------------ 10 and 11 analysis: where the days go; cost, quality, mood and trust
    // The analysis is a sequence of blocks (A to H), each measured, laid on as many pages as they need: a block keeps
    // the place the design gives it while the pages run as designed, and moves down, or to the next page, when the
    // blocks before it are taller. A page's title names what is on it.
    if (!client) {
        const A = m.analysis, w = span(6), sumBox = text => `<div class="sum"><p class="small" style="color:var(--ink)"><b style="font-weight:600">${esc(t('print.in_short'))}</b> ${text}</p></div>`;
        const sumH = (text, width) => M.h(sumBox(text), { width, size: 12, lh: 16 }) + 4;
        // a label on an axis, on one or two lines of at most maxW; a word too wide is shortened (the tables have it whole)
        const axisLines = (text, maxW, size, weight = 400) => {
            const st = `font:${weight} ${size}px ${T.body}`, fits = t => M.w(esc(t), { style: st, size }) <= maxW;
            const short = wd => { if (fits(wd)) return wd; for (let k = wd.length - 1; k >= 3; k--) if (fits(wd.slice(0, k) + '.')) return wd.slice(0, k) + '.'; return wd.slice(0, 3) + '.'; };
            const words = text.split(' ').map(short), lines = [''];
            for (const wd of words) { const cand = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${wd}` : wd; if (fits(cand) || !lines[lines.length - 1]) lines[lines.length - 1] = cand; else lines.push(wd); }
            if (lines.length > 2) { let l2 = lines.slice(1).join(' '); while (l2.length > 2 && !fits(l2 + '…')) l2 = l2.slice(0, -1).trim(); return [lines[0], l2 + '…']; }
            return lines;
        };
        const blocks = [];

        // A · entering each stage: the bars, and beside them the summary and the table
        {
            const maxIn = Math.max(1, ...A.funnel.map(s => s.entered));
            const label = s => { const st = `font:500 11.5px ${T.body}`; if (M.w(esc(s.name), { style: st, size: 11.5 }) <= 108) return s.name; let t = s.name; while (t.length > 3 && M.w(esc(t + '…'), { style: st, size: 11.5 }) > 108) t = t.slice(0, -1); return t.trim() + '…'; };
            const fun = A.funnel.map((s, i) => { const y = i * 24, bw = s.entered / maxIn * (w - 130); return `<text x="0" y="${y + 14}" font-size="11.5" fill="${T.ink}" font-weight="500">${esc(label(s))}</text><rect x="116" y="${y + 2}" width="${w - 130}" height="15" fill="${T.paper2}"/><rect x="116" y="${y + 2}" width="${bw.toFixed(1)}" height="15" fill="${s.side ? '#fff' : T.accent}" stroke="${T.accent}" stroke-width="${s.side ? 1.5 : 0}" stroke-dasharray="${s.side ? '3 2' : '0'}"/><text x="${(116 + bw + 6).toFixed(1)}" y="${y + 14}" font-family="'${T.display}', 'Space Grotesk', sans-serif" font-size="13" font-weight="600" fill="${T.ink}">${s.entered}</text>`; }).join('');
            const ftab = `<table class="t" style="font-size:11.5px"><caption>${esc(t('print.an.funnel.caption'))}</caption><thead><tr><th scope="col">${esc(t('html.col.stage'))}</th><th scope="col" class="r">${esc(t('print.col.in'))}</th><th scope="col" class="r">${esc(t('print.col.out'))}</th><th scope="col" class="r">${esc(t('html.col.lost'))}</th></tr></thead><tbody>${A.funnel.map(s => `<tr><th scope="row" style="padding:3px 8px 3px 0;font-weight:500">${esc(s.name)}</th><td class="r" style="padding:3px 8px 3px 0">${s.entered}</td><td class="r" style="padding:3px 8px 3px 0">${s.completed}</td><td class="r" style="padding:3px 0">${s.lost}</td></tr>`).join('')}</tbody></table>`;
            const sumF = esc(t('html.an.funnel.summary', { first: A.funnel[0].entered, first_stage: A.funnel[0].name, last: A.funnel[A.funnel.length - 1].entered, last_stage: A.funnel[A.funnel.length - 1].name }) + A.funnel.filter(s => s.lost).map(s => t('html.an.funnel.lost', { n: s.lost, stage: s.name })).join(''));
            const tabY = Math.max(82, Math.ceil(sumH(sumF, span(5)) + 18)), tr = M.rows(ftab, span(5)), tabH = tr.head + tr.rows.reduce((a, b) => a + b, 0);
            blocks.push({ id: 'A', phrase: 'days', page: 0, y: 168, h: Math.max(24 + A.funnel.length * 24 + 6, tabY + tabH), html: y => P(64, y, 309, 'lab', esc(t('html.an.funnel', { subjects: cap2(S[1]) })), '', 'h3') + box(64, y + 24, w, `<svg width="${w}" height="${A.funnel.length * 24 + 6}" role="img" aria-label="${esc(t('html.an.funnel.alt', { subjects: cap2(S[1]), list: A.funnel.map(s => `${s.name} ${s.entered}`).join(', ') }) + '.')}">${fun}</svg>`)
                + box(col(8), y, span(5), sumBox(sumF)) + box(col(8), y + tabY, span(5), ftab) });
        }
        // B · time used of the time given; a label that would meet the next is set on the other side of its mark
        {
            const W = 420, gs = A.time, RH = gs.length > 7 ? 32 : 34;
            // the median's share sits after its bar, and after the mark of the longest stay when that mark would cross it
            const pctX = (mw, lx, marked, t) => { const x = 150 + mw + 5, tw = M.w(t, { style: `font:600 11.5px ${T.body}`, size: 11.5 }); return marked && lx > x - 3 && lx < x + tw + 3 ? lx + 5 : x; };
            const tg = gs.map((s, i) => {
                const y = i * RH, med = s.share || 0, longest = s.longest_share || 0, lx = 150 + W * Math.min(longest, 1.1), mw = Math.max(W * Math.min(med, 1.1), 2);
                const lt = t('print.an.longest', { pct: pc(Math.round(longest * 100)), who: s.longest_who ? ` (${s.longest_who}${s.longest_open ? t('html.an.time.waiting') : ''})` : '' }), ltw = M.w(esc(lt), { style: `font:400 11.5px ${T.body}`, size: 11.5 });
                const right = lx + 6 + ltw <= 150 + W - 4 || lx - 6 - ltw < 150;
                return `<text x="0" y="${y + 15}" font-size="12" font-weight="500" fill="${T.ink}">${esc(s.name)}</text><text x="0" y="${y + 29}" font-size="11.5" fill="${T.ink3}">${esc(t('print.an.given', { days: days(s.max) }))}</text><rect x="150" y="${y + 6}" width="${W}" height="14" fill="${T.paper2}"/><rect x="150" y="${y + 6}" width="${mw.toFixed(1)}" height="14" fill="${T.accent}"/>${med >= 0.02 ? `<text x="${pctX(mw, lx, longest > 0.05, pc(Math.round(med * 100))).toFixed(1)}" y="${y + 17}" font-size="11.5" fill="${T.accent}" font-weight="600">${pc(Math.round(med * 100))}</text>` : ''}${longest > 0.05 ? `<line x1="${lx.toFixed(1)}" y1="${y + 1}" x2="${lx.toFixed(1)}" y2="${y + 25}" stroke="${longest >= 1 ? T.bad : T.ink}" stroke-width="2"/><text x="${(right ? lx + 6 : lx - 6).toFixed(1)}" y="${y + 30}" text-anchor="${right ? 'start' : 'end'}" font-size="11.5" fill="${longest >= 1 ? T.bad : T.ink2}">${esc(lt)}</text>` : ''}`;
            }).join('') + `<line x1="${150 + W}" y1="-4" x2="${150 + W}" y2="${gs.length * RH}" stroke="${T.ink}" stroke-dasharray="3 3"/><text x="${150 + W - 4}" y="-8" text-anchor="end" font-size="11.5" fill="${T.ink}">${esc(t('print.an.all_time'))}</text>`;
            const tH = gs.length * RH + 30;
            const top = gs.slice().sort((a, b) => (b.share || 0) - (a.share || 0))[0];
            const sumT = top ? t('print.an.time.summary', { stage: top.name, median: top.median_ms ? fmtH(top.median_ms) : t('dossier.span.none'), given: days(top.max), all: top.longest_share >= 1 ? (top.longest_who ? t('print.an.time.all.who', { who: top.longest_who }) : t('print.an.time.all')) : '' }) + ' ' + gs.filter(s => s.longest_share > 1).map(s => t('print.an.time.past', { stage: s.name, who: s.longest_who || t('print.an.one_customer') })).join(' ') : '';
            const sumTxt = `${esc(sumT)} ${esc(t('print.an.stage_times', { page: '\u0005' })).replace('\u0005', pageOf('stagetimes'))}`;
            const sH = sumH(sumTxt, 666);
            blocks.push({ id: 'B', phrase: 'days', page: 0, y: 470, h: 30 + tH + 6 + sH, html: y => P(64, y, 666, 'lab', esc(t('html.an.time')), '', 'h3') + box(64, y + 30, 666, `<svg width="666" height="${tH}" viewBox="0 -18 666 ${tH}" role="img" aria-label="${esc(t('print.an.time.alt', { list: gs.map(s => t('print.an.time.alt.item', { stage: s.name, pct: pc(Math.round((s.share || 0) * 100)), longest: pc(Math.round((s.longest_share || 0) * 100)) })).join('; ') }))}">${tg}</svg>`)
                + box(64, y + 30 + tH + 6, 666, sumBox(sumTxt)) });
        }
        // C · where people step in
        {
            const hdr = [[t('html.col.customer'), 0], [t('html.col.step'), 128], [t('html.col.who'), 372], [t('html.col.waited'), 440], [t('print.col.refused'), 580]].map(([x, p]) => [esc(x.toLocaleUpperCase(L.t.locale)), p]);
            const ppl = A.people.slice(0, 7);
            const pp = hdr.map(([t, x]) => `<text x="${x}" y="10" font-size="11.5" font-weight="600" fill="${T.ink3}" letter-spacing="1">${t}</text>`).join('') + ppl.map((p, i) => { const y = 24 + i * 22, h = (p.waited_ms || 0) / H, wt = t('unit.h_short', { n: L.dec(h, 1) }), bw = Math.max(2, Math.min(120, h * 28, p.refused ? 574 - 446 - M.w(wt, { style: `font:400 11.5px ${T.body}`, size: 11.5 }) : 120)), wx = 440 + bw + 6; return `<text x="0" y="${y + 12}" font-size="12" fill="${T.ink}" font-weight="500">${esc(p.name)}</text><text x="128" y="${y + 12}" font-size="11.5" fill="${T.ink2}">${esc((p.step || '').length > 36 ? p.step.slice(0, 35) + '…' : p.step)}</text><text x="372" y="${y + 12}" font-size="12" fill="${T.ink}">${esc(p.who)}</text><rect x="440" y="${y + 2}" width="${bw.toFixed(1)}" height="12" fill="${T.wait}"/><text x="${wx.toFixed(1)}" y="${y + 12}" font-size="11.5" fill="${T.ink2}">${wt}</text>${p.refused ? `<text x="580" y="${y + 12}" font-size="11.5" font-weight="600" fill="${T.bad}">✕ ${esc(p.refused.who)}</text>` : ''}`; }).join('');
            const waits = A.people.map(p => p.waited_ms).filter(Number.isFinite).sort((a, b) => a - b), medW = waits.length ? waits[Math.max(0, Math.ceil(waits.length / 2) - 1)] : null;
            const sumP = t('print.an.people', { decisions: A.people.length, people: new Set(A.people.map(p => p.who)).size, wait: medW !== null ? t('print.an.people.wait', { median: fmtH(medW), n: waits.length }) : '' }) + (A.people.some(p => p.refused) ? t('print.an.people.refused', { N: Word(A.people.filter(p => p.refused).length) }) : '');
            const chartH = 30 + ppl.length * 22, sY = Math.max(200, 24 + chartH + 14);
            if (ppl.length) blocks.push({ id: 'C', phrase: 'people', page: 0, y: 800, h: sY + sumH(esc(sumP), 666), html: y => P(64, y, 666, 'lab', esc(t('print.an.people.h')), '', 'h3') + box(64, y + 24, 666, `<svg width="666" height="${chartH}" role="img" aria-label="${esc(sumP)}">${pp}</svg>`)
                + box(64, y + sY, 666, sumBox(esc(sumP))) });
        }
        // Without rates there is no cost to draw (the summary says why): what follows moves up into the room of the two charts
        const up = !A.cost && m.edition === 'professional' ? 202 : 0;
        // D and E · cost per customer; where the model tokens go
        const cs = A.cost ? A.cost.by_customer : [];
        if (A.cost) {
            const mx = Math.max(...cs.map(c => c.cost), 0.0001) * 1.15, bw = (w - 20) / Math.max(1, cs.length);
            let costSvg = cs.map((c, i) => { const h = c.cost / mx * 120, x = 10 + i * bw; return `<rect x="${(x + 4).toFixed(1)}" y="${(130 - h).toFixed(1)}" width="${Math.max(2, bw - 8).toFixed(1)}" height="${h.toFixed(1)}" fill="${c.completed ? T.accent : T.on3}"/><text x="${(x + bw / 2).toFixed(1)}" y="${(124 - h).toFixed(1)}" text-anchor="middle" font-size="${cs.length > 9 ? 9 : 11}" fill="${T.ink}">${L.dec(c.cost * 100, 1)}</text><text x="${(x + bw / 2).toFixed(1)}" y="148" text-anchor="middle" font-size="${cs.length > 9 ? 9 : 11}" fill="${T.ink2}">${esc(c.initials)}</text>`; }).join('');
            const meanY = 130 - A.cost.per_journey / mx * 120; costSvg += `<line x1="0" y1="${meanY.toFixed(1)}" x2="${w}" y2="${meanY.toFixed(1)}" stroke="${T.ink}" stroke-dasharray="3 3"/>`;
            const parts = A.cost.tokens.map(t => [t.activity, t.tokens]); const others = A.cost.tokens_total - parts.reduce((a, p) => a + p[1], 0); if (others > 0) parts.push([t('print.an.others'), others]);
            const colors = [T.accent, T.line, T.acc_n2, T.acc_n, T.tint]; let x = 0;
            // a colour nearly as light as the paper gets an outline, so that its share and its key still show
            const lum = c => { const h = String(c).replace('#', ''); if (!/^[0-9a-f]{6}$/i.test(h)) return 0; const f = k => { const v = parseInt(h.slice(k, k + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(0) + 0.7152 * f(2) + 0.0722 * f(4); };
            const faint = c => (Math.max(lum(c), lum(T.paper)) + 0.05) / (Math.min(lum(c), lum(T.paper)) + 0.05) < 1.25;
            const tokSvg = parts.map(([nm, v], i) => { const ww = v / Math.max(1, A.cost.tokens_total) * w, c = colors[i % colors.length]; const s = `<rect x="${x.toFixed(1)}" y="0" width="${Math.max(0, ww - 1.5).toFixed(1)}" height="20" fill="${c}"${faint(c) ? ` stroke="${T.ink3}" stroke-width="1"` : ''}/>`; x += ww; return s; }).join('') + parts.map(([nm, v], i) => `<text x="0" y="${44 + i * 17}" font-size="11.5" fill="${T.ink2}"><tspan fill="${colors[i % colors.length]}"${faint(colors[i % colors.length]) ? ` stroke="${T.ink3}" stroke-width="0.8"` : ''}>■</tspan> ${esc(nm)} <tspan font-weight="600" fill="${T.ink}">${grouped(v)}</tspan> · ${pc(L.dec(v / Math.max(1, A.cost.tokens_total) * 100, 1))}</text>`).join('');
            const tokH = Math.max(44 + 17 * 5, 44 + 17 * parts.length), note = esc(t(!A.cost.priced ? 'dossier.cost_unpriced' : A.cost.people ? 'print.an.cost.note_people' : 'print.an.cost.note', { cost: L.dec(A.cost.total, 2), currency: m.meta.currency || '' }));
            const noteY = Math.max(156, 26 + tokH + 4), noteH = M.h(note, { cls: 'cap', width: w, size: 11.5, lh: 15 });
            blocks.push({ id: 'D', phrase: 'cost', page: 1, y: 166, h: Math.max(24 + 154, noteY + noteH), html: y => (A.cost.priced ? P(64, y, 309, 'lab', esc(t('print.an.cost.h', { mean: L.dec(A.cost.per_journey * 100, 1) })), '', 'h3') + box(64, y + 24, w, `<svg width="${w}" height="154" role="img" aria-label="${esc(t(A.cost.people ? 'print.an.cost.alt_people' : 'print.an.cost.alt', { list: cs.map(c => `${c.first} ${L.dec(c.cost * 100, 1)}`).join(', '), mean: L.dec(A.cost.per_journey * 100, 1) }))}">${costSvg}</svg>`) : '')
                + P(col(7), y, w, 'lab', esc(t('html.an.tokens')), '', 'h3') + box(col(7), y + 26, w, `<svg width="${w}" height="${tokH}" role="img" aria-label="${esc(t('print.an.tokens.alt', { total: grouped(A.cost.tokens_total), list: A.cost.tokens.map(x => `${x.activity} ${grouped(x.tokens)}`).join(', ') }))}">${tokSvg}</svg>`)
                + box(col(7), y + noteY, w, `<p class="cap" style="color:var(--ink2)">${note}</p>`) });
        }
        // F · right first time: a workflow's name on one or two lines; the marks closer together when there are many runs
        {
            const rows = A.right_first_time, most = Math.max(1, ...rows.map(r => Math.min(12, r.runs.length)));
            // room for the count at the end of a row: 46 px as English needs it, more for longer words ("6 von 8")
            const countW = Math.max(46, ...rows.map(r => Math.ceil(M.w(esc(t('dossier.of', { count: r.runs.filter(x => x.ok).length, of: r.runs.length })), { style: `font:600 14px '${T.display}'`, size: 14 }) + 8)));
            const stepX = Math.min(27, Math.floor((w - 112 - (L.lang === 'en' ? 46 : countW)) / most)), rad = Math.min(10, (stepX - 2) / 2);
            let yy = 0;
            const rft = rows.map(row => {
                const good = row.runs.filter(r => r.ok).length, nameL = axisLines(row.workflow, 102, 12, 500), y = yy, rowH = nameL.length > 1 ? 44 : 40; yy += rowH;
                const cy = y + 11 + (nameL.length > 1 ? 4 : 0);
                return `<text x="0" y="${y + (nameL.length > 1 ? 12 : 16)}" font-size="12" font-weight="500" fill="${T.ink}">${nameL.map((l, i) => `<tspan x="0" dy="${i ? 14 : 0}">${esc(l)}</tspan>`).join('')}</text>${row.runs.slice(0, 12).map((r, i) => { const cx = 112 + rad + i * stepX; return r.ok ? `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="${T.ok}"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="${rad < 9.5 ? 8.5 : 9.5}" font-weight="700" fill="#fff">${esc(r.initials)}</text>` : `<circle cx="${cx}" cy="${cy}" r="${rad - 1}" fill="#fff" stroke="${T.bad}" stroke-width="2"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="${rad < 9.5 ? 8.5 : 9.5}" font-weight="700" fill="${T.bad}">${esc(r.initials)}</text>`; }).join('')}<text x="${112 + Math.min(12, row.runs.length) * stepX + 4}" y="${cy + 5}" font-family="'${T.display}', 'Space Grotesk', sans-serif" font-size="14" font-weight="600" fill="${T.ink}">${esc(t('dossier.of', { count: good, of: row.runs.length }))}</text>`;
            }).join('');
            const rftH = yy;
            const sumQ = esc(t('print.an.quality', { ok: A.first_pass_yield.ok, n: A.first_pass_yield.n, met: A.contracts.met, of: A.contracts.of }));
            blocks.push({ id: 'F', phrase: 'quality', page: 1, y: 368 - up, h: Math.max(26 + rftH + 4, 16 + sumH(sumQ, w)), html: y => P(64, y, 309, 'lab', esc(t('print.an.quality.h')), '', 'h3') + box(64, y + 26, w, `<svg width="${w}" height="${rftH + 4}" role="img" aria-label="${esc(t('print.an.quality.alt', { list: rows.map(r => `${r.workflow} ${t('dossier.of', { count: r.runs.filter(x => x.ok).length, of: r.runs.length })}`).join('; ') }))}">${rft}</svg>`)
                + box(col(7), y + 16, w, sumBox(sumQ)) });
        }
        // G · mood at the end of each stage; the stage names on one or two lines, shortened when a word is too wide
        {
            const mw = 666, n = A.mood.length, mxp = i => 62 + i * (mw - 96) / Math.max(1, n - 1), myp = v => 80 - v * 34, fz = n > 7 ? 9.5 : 11.5;
            const pitch = n > 1 ? (mw - 96) / (n - 1) : mw, names = A.mood.map(s => axisLines(s.name.length > 14 && n <= 7 ? s.name.split(' ')[0] : s.name, Math.min(pitch - 6, 120), fz));
            const two = names.some(l => l.length > 1), mh = 170;
            let ms = [-2, -1, 0, 1, 2].map(v => `<line x1="30" y1="${myp(v)}" x2="${mw}" y2="${myp(v)}" stroke="${v ? T.rule : T.on3}"/><text x="22" y="${myp(v) + 4}" text-anchor="end" font-size="11.5" fill="${T.ink3}">${v > 0 ? '+' : ''}${v}</text>`).join('');
            A.mood.forEach((s, i) => { ms += `<text x="${mxp(i).toFixed(1)}" y="${mh}" text-anchor="middle" font-size="${fz}" fill="${T.ink2}">${names[i].map((l, k) => `<tspan x="${mxp(i).toFixed(1)}" dy="${k ? fz + 2 : 0}">${esc(l)}</tspan>`).join('')}</text>`; const counts = {}; s.values.forEach(v => { counts[v] = (counts[v] || 0) + 1; }); Object.entries(counts).forEach(([v, c]) => { for (let k = 0; k < c; k++) ms += `<circle cx="${(mxp(i) + (k - (c - 1) / 2) * 7).toFixed(1)}" cy="${myp(+v).toFixed(1)}" r="3" fill="#fff" stroke="${MOOD(T, +v)}" stroke-width="1.5"/>`; }); });
            const withMean = A.mood.map((s, i) => [i, s.mean]).filter(x => x[1] !== null);
            ms += `<polyline points="${withMean.map(([i, v]) => `${mxp(i).toFixed(1)},${myp(v).toFixed(1)}`).join(' ')}" fill="none" stroke="${T.accent}" stroke-width="2.5" stroke-dasharray="6 4"/>${withMean.map(([i, v]) => `<circle cx="${mxp(i).toFixed(1)}" cy="${myp(v).toFixed(1)}" r="4.5" fill="${T.accent}"/>`).join('')}`;
            const lowest = A.mood.filter(s => s.min !== null).sort((a, b) => a.min - b.min)[0];
            const endMean = A.mood[A.mood.length - 1].mean;
            const sumM = esc(t('print.an.mood', { stage: lowest ? lowest.name : t('print.an.no_stage'), min: lowest ? n2(lowest.min) : '', end: endMean !== null ? (endMean > 0 ? '+' : '') + n2(endMean) : t('dossier.no_value'), said: A.mood_said, of: A.mood_changes }));
            const svgH = mh + 6 + (two ? fz + 2 : 0), sY = Math.max(206, 26 + svgH + 4);
            blocks.push({ id: 'G', phrase: 'mood', page: 1, y: 494 - up, h: sY + sumH(sumM, 666), html: y => P(64, y, 666, 'lab', esc(t('print.an.mood.h')), '', 'h3') + box(64, y + 26, 666, `<svg width="${mw}" height="${svgH}" role="img" aria-label="${esc(t('print.an.mood.alt', { list: A.mood.map(s => `${s.name} ${s.mean === null ? t('dossier.no_value') : n2(s.mean)}`).join(', ') }))}">${ms}</svg>`)
                + box(64, y + sY, 666, sumBox(sumM)) });
        }
        // H · trust events
        {
            const trust = (A.trust || []).slice(0, 8);
            const table = `<table class="t"><caption>${esc(t('print.an.trust.caption'))}</caption><thead><tr><th scope="col">${esc(t('print.col.by'))}</th><th scope="col">${esc(t('print.col.what'))}</th><th scope="col">${esc(t('story.det.rule'))}</th><th scope="col">${esc(t('print.col.for'))}</th><th scope="col">${esc(t('html.meta.record'))}</th></tr></thead><tbody>${trust.map(x => `<tr><th scope="row">${esc(x.by)}</th><td>${esc(x.what)}</td><td>${esc(x.rule)}</td><td>${esc(x.for)}</td><td style="white-space:nowrap">${refs(x.refs)}</td></tr>`).join('')}</tbody></table>`;
            if (trust.length) { const tr = M.rows(table, 666); blocks.push({ id: 'H', phrase: 'trust', page: 1, y: 784 - up, h: 24 + tr.head + tr.rows.reduce((a, b) => a + b, 0), html: y => P(64, y, 666, 'lab', esc(t('print.an.trust.h')), '', 'h3') + box(64, y + 24, 666, table) }); }
        }
        // the blocks on pages
        const laid = [[]];
        let cur = 0, yc = 0;
        for (const b of blocks) {
            let y = cur === b.page && b.y >= yc - 4 ? b.y : yc ? yc + 24 : 166;
            if (y + b.h > LIMIT && laid[cur].length) { laid.push([]); cur++; y = Math.max(166, cur === b.page ? b.y : 0); }
            laid[cur].push([b, y]); yc = y + b.h;
        }
        const titleOf = list => { let ph = [...new Set(list.map(([b]) => b.phrase))]; if (ph.includes('days')) ph = ph.filter(x => x !== 'people'); return cap2(L.list(ph.map(x => t(`print.an.phrase.${x}`)))); };
        laid.forEach((list, k) => {
            const inner = head(`05 · ${t('dossier.ch.analysis')}`) + P(64, 84, 666, 'ov', esc(`05 ${t('dossier.ch.analysis')} · ${t('dossier.of', { count: k + 1, of: laid.length })}`), '', 'p') + P(64, 108, 666, 'h1', esc(titleOf(list)), oneLine(esc(titleOf(list)), 666), 'h2')
                + list.map(([b, y]) => b.html(y)).join('') + folio(k === 0 ? 'left' : nextSide());
            mark('analysis'); pages.push(page(inner, false, t('print.an.page', { title: titleOf(list), title_lower: titleOf(list).toLowerCase() })));
        });
    }

    // ------------------------------------------------------------ 12 recommendations
    {
        const RECS = m.recommendations.list;
        const mw = span(5), mh = 300, padL = 30, padB = 30;
        const ymax = Math.max(2, Math.ceil(Math.max(0, ...RECS.map(r => r.impact)) * 2) / 2);
        const X = e => padL + 10 + (e - 0.35) / 3.1 * (mw - 50), radOf = r => 6 + Math.sqrt(r.customers) * 3.4;
        // the marks keep clear of the corner labels at the bottom: when one would touch them, the scale starts higher
        const spreadX = r => { const list = RECS.filter(x => x.effort === r.effort).sort((a, b) => a.rank - b.rank), k = list.indexOf(r); return X(+r.effort) + (k - (list.length - 1) / 2) * 23; };
        const lowLab = [[padL + 8, padL + 8 + M.w(esc(t('map.quick')), { style: `font:600 11.5px ${T.body};letter-spacing:1px`, size: 11.5 })], [mw - 18 - M.w(esc(t('map.later')), { style: `font:600 11.5px ${T.body};letter-spacing:1px`, size: 11.5 }), mw - 18]];
        const touches = Yf => RECS.some(r => { const cx = spreadX(r), rad = radOf(r); return Yf(r.impact) + rad > mh - padB - 8 - 11 && lowLab.some(([a, b]) => cx + rad > a - 2 && cx - rad < b + 2); });
        const Y0 = v => mh - padB - v / ymax * (mh - 50), Y = touches(Y0) ? v => mh - padB - 26 - v / ymax * (mh - 76) : Y0;
        let svg = `<rect x="${padL}" y="20" width="${mw - 40}" height="${mh - 50}" fill="${T.paper2}"/><rect x="${padL}" y="20" width="${(X(2.5) - padL).toFixed(1)}" height="${(Y(1) - 20).toFixed(1)}" fill="${T.tint}"/><line x1="${X(2.5).toFixed(1)}" y1="20" x2="${X(2.5).toFixed(1)}" y2="${mh - padB}" stroke="#fff" stroke-width="2"/><line x1="${padL}" y1="${Y(1).toFixed(1)}" x2="${mw - 10}" y2="${Y(1).toFixed(1)}" stroke="#fff" stroke-width="2"/>`;
        for (const [k, x, y, a, c] of [['map.do_first', padL + 8, 36, 'start', T.accent], ['map.plan', mw - 18, 36, 'end', T.ink3], ['map.quick', padL + 8, mh - padB - 8, 'start', T.ink3], ['map.later', mw - 18, mh - padB - 8, 'end', T.ink3]]) svg += `<text x="${x}" y="${y}" text-anchor="${a}" font-size="11.5" font-weight="600" letter-spacing="1" fill="${c}">${esc(t(k))}</text>`;
        for (const [e, l] of [[1, 'map.low'], [2, 'map.medium'], [3, 'map.high']]) svg += `<text x="${X(e).toFixed(1)}" y="${mh - 10}" text-anchor="middle" font-size="11.5" fill="${T.ink2}">${esc(t(l))}</text>`;
        svg += `<text x="${((mw + padL) / 2).toFixed(0)}" y="${mh + 12}" text-anchor="middle" font-size="11.5" font-weight="600" letter-spacing="1" fill="${T.ink3}">${esc(t('map.effort'))}</text><text x="12" y="${mh / 2}" transform="rotate(-90 12 ${mh / 2})" text-anchor="middle" font-size="11.5" font-weight="600" letter-spacing="1" fill="${T.ink3}">${esc(t('map.impact'))}</text>`;
        for (let v = 0.5; v < ymax; v += 0.5) svg += `<text x="${padL - 4}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="${T.ink3}">${n2(v)}</text>`;
        const byE = {}; RECS.forEach(r => (byE[r.effort] = byE[r.effort] || []).push(r));
        for (const [e, list] of Object.entries(byE)) { list.sort((a, b) => a.rank - b.rank); list.forEach((r, k) => { const cx = X(+e) + (k - (list.length - 1) / 2) * 23, cy = Y(r.impact), rad = radOf(r); svg += `<g class="mark">${kindShape(r.kind, +cx.toFixed(1), +cy.toFixed(1), +rad.toFixed(1), T['k_' + r.kind] || T.accent, '#fff', 1.5)}</g>` + `<text x="${cx.toFixed(1)}" y="${(cy - rad - 4).toFixed(1)}" text-anchor="middle" font-family="'${T.display}', 'Space Grotesk', sans-serif" font-size="12" font-weight="700" fill="${T.ink}">${r.rank}</text>`; }); }
        const alt = t('print.rec.alt', { n: RECS.length, list: RECS.map(r => t('print.rec.alt.item', { rank: r.rank, impact: n2(r.impact), effort: r.effort })).join('; ') });
        const legend = ['experience', 'quality', 'trust', 'speed', 'cost'].filter(k => !client || k !== 'cost').map(k => `<span style="display:inline-flex;align-items:center;gap:5px;margin-right:12px;white-space:nowrap"><svg width="14" height="14" aria-hidden="true">${kindShape(k, 7, 7, 5.5, T['k_' + k])}</svg>${esc(t(`kind.${k}`))}</span>`).join('');
        const r1 = RECS[0];
        const feat = r1 ? `<p style="display:flex;align-items:flex-end;gap:14px"><span aria-hidden="true" style="font:500 72px/60px '${T.display}';letter-spacing:-.04em;color:var(--accent)">${r1.rank}</span><span class="lab" style="color:var(--accent);padding-bottom:4px"><span class="vh">${esc(t('print.rec.vh', { n: r1.rank }))} </span>${esc(t(r1.priority >= 0.5 ? 'print.rec.do_first' : 'print.rec.first'))} · ${esc(t(`kind.${r1.kind}`))}<br>${esc(r1.owner || '')} · ${esc(t('print.rec.rules', { rules: r1.rules.filter(x => x !== 'domain').join(', ') }))}</span></p><h3 class="h1" style="margin-top:12px;font-size:25px;line-height:30px">${esc(r1.title)}</h3><p class="small" style="margin-top:10px;color:var(--ink2)">${esc(r1.finding)}</p>${r1.action ? `<p class="small" style="margin-top:12px;color:var(--ink)"><b style="font-weight:600">${esc(t('html.rec.action'))}</b> ${esc(r1.action)}</p>` : ''}<p class="small" style="margin-top:8px;color:var(--ink)"><b style="font-weight:600">${esc(t('print.rec.expected', { method: METHOD(r1.method) }))}</b> ${esc(r1.effect)}</p>` : `<h3 class="h2">${esc(t('print.rec.none'))}</h3><p class="small">${esc(t('print.rec.none.text', { client: client ? 'yes' : 'no' }))}</p>`;
        const rest = RECS.slice(1, 25);
        const rowHtml = r => `<tr><td><b style="font:600 15px '${T.display}';color:var(--accent)">${r.rank}</b></td><th scope="row" style="font-weight:600">${esc(r.title)}<span class="cap" style="display:block;margin-top:2px;font-weight:400;color:var(--ink3)">${esc(client ? r.finding : `${r.who.length > 3 ? t('print.rec.customers', { n: r.who.length }) : r.who.join(', ')} · ${r.trigger || r.rules.join(', ')}`)}</span></th><td>${esc(t(`kind.${r.kind}`))}</td><td>${esc((r.owner || '').split(' and ')[0])}</td><td class="r">${L.dec(r.impact, 2)}</td><td class="r">${r.effort}</td><td>${esc(METHOD(r.method))}</td></tr>`;
        const table = (list, more) => `<table class="t" style="font-size:11.5px"><caption>${esc(t('print.rec.caption', { more: more ? 'yes' : 'no' }))}</caption><thead><tr><th scope="col">#</th><th scope="col">${esc(t('print.rec.col.what'))}</th><th scope="col">${esc(t('print.col.kind'))}</th><th scope="col">${esc(t('html.col.owner'))}</th><th scope="col" class="r">${esc(t('print.col.impact'))}</th><th scope="col" class="r">${esc(t('print.col.effort'))}</th><th scope="col">${esc(t('print.col.effect'))}</th></tr></thead><tbody>${list.map(rowHtml).join('')}</tbody></table>`;
        const tail = `${m.recommendations.empty.length && !client ? `<p class="cap" style="margin-top:8px">${esc(t('html.rec.empty', { stages: m.recommendations.empty.join(', ') }))}</p>` : ''}${RECS.length > 25 ? `<p class="cap" style="margin-top:4px">${esc(t('print.rec.more', { n: RECS.length - 25 }))}</p>` : ''}`;
        // the table starts below the featured recommendation and the map's notes, and runs on to a page of its own when it is long
        const legendH = M.h(legend, { cls: 'cap', width: mw, size: 11.5, lh: 15 }), impactNote = esc(t('print.rec.impact', { n: N }));
        const noteY = Math.max(534, Math.ceil(490 + legendH + 14)), notesEnd = client ? 490 + legendH : noteY + M.h(impactNote, { cls: 'cap', width: mw, size: 11.5, lh: 15 });
        const tabLab = Math.max(616, Math.ceil(160 + M.h(feat, { width: span(6), size: 12, lh: 18 }) + 24), Math.ceil(notesEnd + 24));
        const tr = rest.length ? M.rows(table(rest), 666) : { head: 0, rows: [] };
        const parts = rest.length ? splitRows(tr.rows, tabLab + 24, 166, tr.head, tail ? M.h(tail, { width: 666, size: 11.5, lh: 15 }) + 4 : 0) : [[]];
        const title = esc(client ? t('dossier.ch.client.recommendations.sub') : t('html.rec.h')), rname = client ? `03 ${t('dossier.ch.client.recommendations')}` : `06 ${t('dossier.ch.recommendations')}`, rname2 = client ? `03 · ${t('dossier.ch.client.recommendations')}` : `06 · ${t('dossier.ch.recommendations')}`;
        const inner = head(rname2) + P(64, 84, 666, 'ov', esc(rname), '', 'p') + P(64, 108, 666, 'h1', title, oneLine(title, 666), 'h2')
            + box(64, 162, mw, `<svg width="${mw}" height="${mh + 20}" role="img" aria-label="${esc(alt)}">${svg}</svg>`) + P(64, 490, mw, 'cap', legend, '', 'p')
            + (client ? '' : P(64, noteY, mw, 'cap', impactNote, '', 'p'))
            + box(col(7), 160, span(6), feat)
            + (rest.length ? P(64, tabLab, 400, 'lab', esc(t('print.rec.then')), fitLab(esc(t('print.rec.then')), 400), 'h3') + box(64, tabLab + 24, 666, `${table(parts[0].map(i => rest[i]))}${parts.length === 1 ? tail : ''}`) : '') + folio(nextSide());
        mark('recommendations'); pages.push(page(inner, false, t(client ? 'dossier.ch.client.recommendations' : 'dossier.ch.recommendations')));
        parts.slice(1).forEach((part, k) => {
            const more = head(rname2) + P(64, 84, 666, 'ov', esc(t('print.continued', { title: rname })), '', 'p') + P(64, 108, 666, 'h1', esc(t('print.continued.h', { title: client ? t('dossier.ch.client.recommendations.sub') : t('html.rec.h') })), oneLine(esc(t('print.continued.h', { title: client ? t('dossier.ch.client.recommendations.sub') : t('html.rec.h') })), 666), 'h2')
                + box(64, 166, 666, `${table(part.map(i => rest[i]), true)}${k === parts.length - 2 ? tail : ''}`) + folio(nextSide());
            pages.push(page(more, false, t('print.continued.h', { title: t(client ? 'dossier.ch.client.recommendations' : 'dossier.ch.recommendations') })));
        });
    }

    // ------------------------------------------------------------ 13 compliance; the table runs on to the next page when it is long
    if (!client && m.compliance) {
        const C = m.compliance;
        const rowHtml = r => `<tr><th scope="row" style="white-space:nowrap">${esc(r.provision)}</th><td>${esc(r.asks)}</td><td style="font-family:'JetBrains Mono';font-size:11px;color:var(--accent)">${esc(r.parts.join(', '))}</td><td>${esc(r.holds)}</td></tr>`;
        const table = (list, more) => `<table class="t" style="font-size:11px"><caption>${esc(t('print.ap.caption', { more: more ? 'yes' : 'no' }))}</caption><thead><tr><th scope="col">${esc(t('html.col.provision'))}</th><th scope="col">${esc(t('html.col.asks'))}</th><th scope="col">${esc(t('html.col.part'))}</th><th scope="col">${esc(t('html.col.in_record'))}</th></tr></thead><tbody>${list.map(rowHtml).join('')}</tbody></table>`;
        const notice = `<p class="small" style="color:var(--ink)"><b style="font-weight:600">${esc(t('html.ap.notice'))}</b> ${esc(C.notice)}</p>`;
        const intro = esc(t('print.ap.intro', { framework: C.framework }));
        const introY = Math.max(290, Math.ceil(164 + M.h(notice, { width: 666 - 35, size: 12, lh: 16 }) + 27 + 12)), tabY = Math.max(346, Math.ceil(introY + M.h(intro, { cls: 'small', width: span(11), size: 12, lh: 16 }) + 10));
        const tr = M.rows(table(C.rows), 666), parts = splitRows(tr.rows, tabY, 166, tr.head, 0);
        const apx = `07 · ${t('dossier.ch.appendix')}`;
        const inner = head(apx) + P(64, 84, 666, 'ov', esc(t('print.ap.ov')), '', 'p') + P(64, 108, 666, 'h1', esc(t('html.ap.ai_act')), oneLine(esc(t('html.ap.ai_act')), 666), 'h2')
            + `<div class="abs" style="left:64px;top:164px;width:666px;padding:12px 16px;border:1.5px solid var(--ink);border-radius:4px">${notice}</div>`
            + P(64, introY, span(11), 'small', intro, '', 'p')
            + box(64, tabY, 666, table(parts[0].map(i => C.rows[i]))) + folio(nextSide());
        mark('appendix'); pages.push(page(inner, false, t('print.ap.page')));
        parts.slice(1).forEach(part => {
            const more = head(apx) + P(64, 84, 666, 'ov', esc(t('print.continued.h', { title: t('print.ap.ov') })), '', 'p') + P(64, 108, 666, 'h1', esc(t('print.continued.h', { title: t('html.ap.ai_act') })), oneLine(esc(t('print.continued.h', { title: t('html.ap.ai_act') })), 666), 'h2')
                + box(64, 166, 666, table(part.map(i => C.rows[i]), true)) + folio(nextSide());
            pages.push(page(more, false, t('print.continued.h', { title: t('print.ap.page') })));
        });
    }

    // ------------------------------------------------------------ 14 glossary, method, sources: the right column runs top to bottom, the colophon above the folio
    {
        const terms = m.glossary.filter(t => t.definition.length < 190).slice(0, 6);
        const tgOf = list => list.map(t => `<div style="padding:7px 0;border-top:1px solid var(--rule)"><dt style="display:flex;justify-content:space-between;gap:6px"><b class="h3" style="font-size:12px;line-height:16px">${esc(t.term)}</b><span class="ref">${esc(String(t.see || '').length > 14 ? '' : t.see)}</span></dt><dd class="cap" style="color:var(--ink2);margin:2px 0 0">${esc(t.definition)}</dd></div>`).join('');
        let tg = tgOf(terms);
        const rules = m.recommendations.rules.map(r => `<tr><th scope="row" style="padding:4px 6px 4px 0;font-family:'JetBrains Mono';font-size:11px;color:var(--accent)">${r.id}</th><td style="padding:4px 6px 4px 0"><b>${esc(r.name)}</b></td><td class="r" style="padding:4px 0">${esc(r.threshold)}</td></tr>`).join('');
        const stt = m.glance.stages.map(s => `<tr><th scope="row" style="padding:4px 6px 4px 0;font-weight:500">${esc(s.name)}</th><td class="r" style="padding:4px 6px 4px 0">${esc(daysShort(s.max))}</td><td class="r" style="padding:4px 0">${s.median_ms === null || s.median_ms === undefined ? '' : fmtH(s.median_ms)}</td></tr>`).join('');
        const rulesTable = `<table class="t" style="font-size:11px"><caption>${esc(t(client ? 'print.ap.rules.caption.client' : 'print.ap.rules.caption'))}</caption><thead><tr><th scope="col">${esc(t('story.det.rule'))}</th><th scope="col">${esc(t('print.col.fires'))}</th><th scope="col" class="r">${esc(t('print.col.threshold'))}</th></tr></thead><tbody>${rules}</tbody></table>`;
        const glossOf = g => `<dl style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0 18px;margin:0">${g}</dl>`, below = g => Math.ceil(188 + M.h(glossOf(g), { width: 666, size: 11.5, lh: 100 }) + 22);
        const few = tgOf(terms.slice(0, 3)), belowAll = below(tg), belowFew = below(few);   // both asked of the ruler, always
        let rulesY = Math.max(456, belowAll);
        const stTable = `<table class="t" style="font-size:11px"><caption>${esc(t('print.ap.st.caption'))}</caption><thead><tr><th scope="col">${esc(t('html.col.stage'))}</th><th scope="col" class="r">${esc(t('html.col.given'))}</th><th scope="col" class="r">${esc(t('html.col.median'))}</th></tr></thead><tbody>${stt}</tbody></table>`;
        const yourRecord = `<p class="small" style="color:var(--ink)"><b style="font-weight:600">${esc(t('print.ap.your_record'))}</b> ${esc(t('print.ap.your_record.text', { evidence: m.compliance ? 'yes' : 'no' }))}</p>`;
        const colophon = esc(t('print.ap.colophon', { display: T.display, body: T.body, fictional: m.meta.fictional }));
        const colY0 = Math.min(1040, Math.floor(LIMIT - M.h(colophon, { cls: 'cap', width: 666, size: 11.5, lh: 15 })));
        // the table of the rules ends above the colophon: closer lines when longer words make it taller
        const tablesOf = [rulesTable, ...[[2, 10.5, 13], [1, 10, 12], [0, 9.5, 11]].map(([pad, size, lh]) => rulesTable.replace(/padding:4px/g, `padding:${pad}px`).replace(/font-size:11px/g, `font-size:${size}px`).replace(/<t([hd])([^>]*)style="/g, `<t$1$2style="line-height:${lh}px;`))];
        const tallOf = tablesOf.map(x => { const r = M.rows(x, span(6)); return r.head + r.rows.reduce((a, b) => a + b, 0); });
        const narrowY = Math.min(1040, Math.floor(LIMIT - M.h(colophon, { cls: 'cap', width: span(6), size: 11.5, lh: 15 })));   // the colophon in the left column alone
        const method = esc(m.method.join(' ')), sources = esc(t('print.ap.sources', { sources: m.sources.join('; '), as_of: m.meta.as_of_text }));
        const methodH = M.h(method, { cls: 'cap', width: span(6), size: 11.5, lh: 15 }), sourcesH = M.h(sources, { cls: 'cap', width: span(6), size: 11.5, lh: 15 });
        const yourH = client ? M.h(yourRecord, { width: span(6) - 31, size: 12, lh: 16 }) : 0, st = client ? null : M.rows(stTable, span(6));
        let methodY, sourcesY, colW, colY, rulesFit;
        const arrange = () => {
            const ry = client ? Math.ceil(Math.max(660, rulesY + 204) + yourH + 27 + 20) : Math.ceil(rulesY + 22 + st.head + st.rows.reduce((a, b) => a + b, 0) + 24);
            methodY = Math.max(client ? 760 : 790, ry); colW = 666; colY = colY0;
            sourcesY = Math.max(client ? 900 : 950, Math.ceil(methodY + 22 + methodH + 8));
            // longer words (another language): the right column moves up as far as what is above it allows, then the colophon
            // keeps to the left column and the right one runs down to the folio
            const over = sourcesY + sourcesH - colY;
            if (over > 0) { methodY = Math.max(ry, methodY - over); sourcesY = Math.max(Math.ceil(methodY + 22 + methodH + 8), sourcesY - over); }
            if (sourcesY + sourcesH > colY) { colW = span(6); colY = narrowY; }
            const at = tallOf.findIndex(h => rulesY + 22 + h + 8 <= colY);
            rulesFit = tablesOf[at < 0 ? tablesOf.length - 1 : at];
            return at >= 0;
        };
        if (!arrange()) { tg = few; rulesY = belowFew; arrange(); }   // three terms in place of six leave the rules their room
        const inner = head(client ? `04 · ${t('dossier.ch.client.appendix')}` : `07 · ${t('dossier.ch.appendix')}`) + P(64, 84, 666, 'ov', esc(client ? `04 ${t('dossier.ch.client.appendix')}` : t('print.ap.ov2')), '', 'p') + P(64, 108, 666, 'h1', esc(t('print.ap.h')), oneLine(esc(t('print.ap.h')), 666), 'h2')
            + P(64, 166, 300, 'lab', esc(t('html.ap.glossary')), '', 'h3') + `<dl class="abs" style="left:64px;top:188px;width:666px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:0 18px;margin:0">${tg}</dl>`
            + (m.recommendations.rules.length ? P(64, rulesY, 330, 'lab', esc(t(client ? 'print.ap.rules.client' : 'print.ap.rules')), fitLab(esc(t(client ? 'print.ap.rules.client' : 'print.ap.rules')), 330), 'h3') + box(64, rulesY + 22, span(6), rulesFit) : '')
            + (client ? '' : P(col(7), rulesY, 300, 'lab', esc(t('print.ap.stage_times')), '', 'h3') + box(col(7), rulesY + 22, span(6), stTable))
            + P(col(7), sourcesY, span(6), 'cap', sources, 'color:var(--ink2)', 'p')
            + P(col(7), methodY, span(6), 'lab', esc(t('html.ap.method')), '', 'h3') + P(col(7), methodY + 22, span(6), 'cap', method, 'color:var(--ink2)', 'p')
            + (client ? `<div class="abs" style="left:${col(7)}px;top:${Math.max(660, rulesY + 204)}px;width:${span(6)}px;padding:12px 14px;border:1.5px solid var(--ink);border-radius:4px">${yourRecord}</div>` : '')
            + P(64, colY, colW, 'cap', colophon, '', 'p') + folio(nextSide());
        mark('appendix'); mark('stagetimes'); pages.push(page(inner, false, t('print.ap.page2')));
    }
    const done = pages.map(p => p.replace(/\u0001(\w+)\u0002/g, (x, id) => String(PAGE_AT[id] || '').padStart(2, '0')));
    if (opts.ruler) done.push(M.ruler());
    return shell(T, m, done);
}
const cap2 = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
function recordTitle(p) {
    const work = p.hist.filter(h => h.name).length;
    if (p.silence && p.silence.days >= 7) return t('print.bp.title.silence', { first: p.first, stuck: p.stuck ? 'yes' : 'no', days: Math.round(p.silence.days) });
    return t('print.bp.title', { first: p.first, n: work, days: L.dec(p.days, 1) });
}
function momentsOf(p) {
    const out = [];
    const inferred = mo => (mo.basis === 'measured' ? '' : t('print.moment.inferred'));
    for (const mo of p.moods) out.push(mo.change > 0 ? { sign: '▲', kind: 'Delight', colr: 'ok', text: `${mo.reason}${inferred(mo)}`, refs: [`J·${mo.seq}`] } : { sign: '▼', kind: 'Pain', colr: 'wait', text: `${mo.reason}${inferred(mo)}`, refs: [`J·${mo.seq}`] });
    if (p.silence && p.silence.days >= 7) out.push({ sign: '▼', kind: 'Pain', colr: 'wait', text: t('print.moment.silence', { days: Math.round(p.silence.days), in: p.silence.stage ? t('print.moment.in', { stage: p.silence.stage }) : '' }), refs: [] });
    const unseen = p.story.paragraphs.length === 3 ? p.story.paragraphs[1] : [];
    const intro = t('dossier.voice.unseen', { sentence: '' });
    for (const s of unseen.slice(0, 2)) out.push({ sign: '●', kind: 'Unseen', colr: 'run', text: cap2(s.text.startsWith(intro) ? s.text.slice(intro.length) : s.text), refs: s.refs.map(r => `${r.run}·${r.seq}`) });
    const order = { Unseen: 1, Pain: 0, Delight: 2 };
    return out.sort((a, b) => order[a.kind] - order[b.kind]).slice(0, 4);
}

const api = { render };
root.AWA_DOSSIER_PRINT = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
