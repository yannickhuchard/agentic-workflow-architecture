// The dossier's writers for Node: reads a record and the journey's options (the replay reports and the brand they name
// by a path), and writes the HTML edition, the PDF (printed by Chromium, through Playwright when it is installed) and
// the DOCX (with its charts rendered by Chromium when Playwright is there, as tables only when it is not). Used by
// tools/dossier/dossier.mjs and by the SDK's "awa dossier" command, which carries this folder in dist/views.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const D = require('./awa-dossier.js'), HTML = require('./awa-dossier-html.js'), PRINT = require('./awa-dossier-print.js'), DOCX = require('./awa-dossier-docx.js'), BRAND = require('./awa-brand.js');

/** The options as a page reads them: replay reports and the brand given by a path are read beside the options file */
function readOptions(file) {
    if (!file) return { options: {}, brand: null };
    const dir = path.dirname(path.resolve(file)), options = JSON.parse(fs.readFileSync(file, 'utf8'));
    const rec = options.recommendations || {};
    if (typeof rec.replays === 'string') { const f = path.resolve(dir, rec.replays); rec.replays = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; }
    let brand = null;
    if (typeof options.brand === 'string') {
        const f = path.resolve(dir, options.brand), text = fs.readFileSync(f, 'utf8');
        brand = BRAND.read_brand(f.endsWith('.json') ? JSON.parse(text) : text);
        const logo = /^logo:\s*["']?([^"'\s]+)["']?/m.exec(text);
        if (logo && /\.svg$/i.test(logo[1]) && fs.existsSync(path.resolve(path.dirname(f), logo[1]))) brand.logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(path.dirname(f), logo[1])).toString('base64');
    } else if (options.brand && typeof options.brand === 'object') brand = BRAND.read_brand(options.brand);
    return { options, brand };
}

/** A picture's type and size, read from its bytes (PNG, JPEG or WebP): { mime, width, height }, or null */
function imageInfo(buf) {
    if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47 && buf.toString('latin1', 12, 16) === 'IHDR') return { mime: 'image/png', width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
        for (let i = 2; i + 9 < buf.length;) {
            if (buf[i] !== 0xff) { i++; continue; }
            const marker = buf[i + 1];
            if (marker === 0xff) { i++; continue; }
            if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue; }
            const len = buf.readUInt16BE(i + 2);
            if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { mime: 'image/jpeg', width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
            i += 2 + len;
        }
        return null;
    }
    if (buf.length > 30 && buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') {
        const kind = buf.toString('latin1', 12, 16);
        if (kind === 'VP8X') return { mime: 'image/webp', width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
        if (kind === 'VP8 ') return { mime: 'image/webp', width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
        if (kind === 'VP8L') { const b = buf.readUInt32LE(21); return { mime: 'image/webp', width: 1 + (b & 0x3fff), height: 1 + ((b >> 14) & 0x3fff) }; }
    }
    return null;
}

/**
 * An illustrations folder (made by tools/video/illustrate.mjs): illustrations.json and the AI pictures it names. Returns the
 * manifest with each item's picture as a data: URL (src), its type and its size, for build(). An item whose file is not in
 * the folder is left out with a warning; a file whose SHA-256 is not the manifest's is an error, so that a dossier made
 * from the folder is the same every time.
 */
function readIllustrations(dir, { warn = message => console.warn(`Warning: ${message}`) } = {}) {
    const file = path.join(dir, 'illustrations.json');
    if (!fs.existsSync(file)) throw new Error(`The illustrations folder ${dir} has no illustrations.json`);
    let man;
    try { man = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { throw new Error(`${file} is not JSON: ${e.message}`); }
    if (!man || man.awa_illustrations !== 1) throw new Error(`${file}: "awa_illustrations" must be 1`);
    if (typeof man.journey !== 'string' || !man.journey) throw new Error(`${file}: "journey" names the journey definition the pictures illustrate`);
    if (!Array.isArray(man.items)) throw new Error(`${file}: "items" is a list`);
    const items = [];
    man.items.forEach((it, i) => {
        const where = `illustrations.json, item ${i + 1}${it && typeof it.id === 'string' ? ` (${it.id})` : ''}`;
        if (!it || typeof it !== 'object') throw new Error(`${where}: an item is an object`);
        if (!['persona', 'stage', 'touchpoint'].includes(it.kind)) throw new Error(`${where}: "kind" is persona, stage or touchpoint`);
        if (it.kind !== 'persona' && (typeof it.ref !== 'string' || !it.ref)) throw new Error(`${where}: a ${it.kind} picture names its ${it.kind} in "ref"`);
        if (typeof it.file !== 'string' || !it.file || path.isAbsolute(it.file) || it.file.split(/[\\/]/).includes('..')) throw new Error(`${where}: "file" is the name of a file in the folder`);
        if (typeof it.caption !== 'string' || !it.caption.trim()) throw new Error(`${where}: "caption" is required: it is the picture's text alternative`);
        const f = path.join(dir, it.file);
        if (!fs.existsSync(f)) { warn(`${where}: ${it.file} is not in ${dir}; the dossier is made without it`); return; }
        const buf = fs.readFileSync(f), sha = crypto.createHash('sha256').update(buf).digest('hex');
        if (typeof it.sha256 !== 'string' || it.sha256.toLowerCase() !== sha) throw new Error(`${where}: the SHA-256 of ${it.file} is ${sha}, the manifest says ${typeof it.sha256 === 'string' ? it.sha256 : 'none'}`);
        const info = imageInfo(buf);
        if (!info || !info.width || !info.height) throw new Error(`${where}: ${it.file} is not a PNG, JPEG or WebP picture`);
        items.push({ ...it, src: `data:${info.mime};base64,${buf.toString('base64')}`, mime: info.mime, width: info.width, height: info.height });
    });
    return { ...man, items };
}

/** The PDF Chromium writes, with its dates and its document identifier made the same every time */
function steadyPdf(buf, asOf) {
    let s = buf.toString('latin1');
    const d = new Date(asOf), pad = n => String(n).padStart(2, '0');
    const stamp = `D:${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}`;
    s = s.replace(/\/(CreationDate|ModDate) \(D:[0-9]{14}([^)]*)\)/g, (m, k, rest) => { const v = (stamp + rest).slice(0, 2 + 14 + rest.length); return `/${k} (${v.padEnd(16 + rest.length, '0').slice(0, 16 + rest.length)})`; });
    s = s.replace(/<xmp:(CreateDate|ModifyDate|MetadataDate)>[^<]*<\/xmp:\1>/g, (m, k) => { const v = d.toISOString().replace(/\.\d{3}Z$/, '+00:00'); const old = m.length - `<xmp:${k}></xmp:${k}>`.length; return `<xmp:${k}>${v.padEnd(old).slice(0, old)}</xmp:${k}>`; });
    const body = s.replace(/\/ID \[<[0-9A-Fa-f]+> ?<[0-9A-Fa-f]+>\]/g, '');
    const id = crypto.createHash('md5').update(body, 'latin1').digest('hex').toUpperCase();
    s = s.replace(/\/ID \[<([0-9A-Fa-f]+)> ?<([0-9A-Fa-f]+)>\]/g, (m, a, b) => m.replace(a, id.slice(0, a.length).padEnd(a.length, '0')).replace(b, id.slice(0, b.length).padEnd(b.length, '0')));
    return Buffer.from(s, 'latin1');
}

/**
 * Chromium drops the space where a heading wraps when it writes a bookmark, and keeps the capitals of text-transform.
 * Each bookmark whose letters match a heading of the page is written again with the heading's own text, in an
 * incremental update at the end of the file (the original objects stay as they are).
 */
function fixOutline(buf, headings) {
    const s = buf.toString('latin1');
    const squash = t => t.replace(/\s+/g, '').toLowerCase();
    const byLetters = new Map(headings.map(h => [squash(h), h]));
    const decode = tok => {
        if (tok.startsWith('<')) { const hx = tok.slice(1, -1); let out = ''; const start = /^FEFF/i.test(hx) ? 4 : 0; for (let i = start; i + 3 < hx.length + 1; i += 4) out += String.fromCharCode(parseInt(hx.slice(i, i + 4), 16)); return out; }
        return tok.slice(1, -1).replace(/\\([()\\])/g, '$1');
    };
    const encode = t => '<FEFF' + [...t].map(c => c.charCodeAt(0).toString(16).padStart(4, '0').toUpperCase()).join('') + '>';
    const changed = [];
    const re = /(\d+) 0 obj\s*<<([\s\S]*?)>>\s*endobj/g;
    let m;
    while ((m = re.exec(s))) {
        const body = m[2], t = /\/Title\s*(<[0-9A-Fa-f]*>|\((?:\\.|[^\\)])*\))/.exec(body);
        if (!t || !/\/Parent/.test(body)) continue;
        const title = decode(t[1]), right = byLetters.get(squash(title));
        if (right && right !== title) changed.push([m[1], body.replace(t[1], encode(right))]);
    }
    if (!changed.length) return buf;
    const trailer = s.slice(s.lastIndexOf('trailer'));
    const size = /\/Size (\d+)/.exec(trailer)[1], rootRef = /\/Root (\d+ \d+ R)/.exec(trailer)[1], info = /\/Info (\d+ \d+ R)/.exec(trailer), id = /\/ID \[[^\]]*\]/.exec(trailer);
    const prev = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(s)[1];
    let out = s.endsWith('\n') ? s : s + '\n';
    const offsets = [];
    for (const [n, body] of changed) { offsets.push([n, Buffer.byteLength(out, 'latin1')]); out += `${n} 0 obj\n<<${body}>>\nendobj\n`; }
    const xref = Buffer.byteLength(out, 'latin1');
    out += 'xref\n' + offsets.map(([n, o]) => `${n} 1\n${String(o).padStart(10, '0')} 00000 n \n`).join('');
    out += `trailer\n<< /Size ${size} /Root ${rootRef}${info ? ` /Info ${info[1]}` : ''}${id ? ' ' + id[0] : ''} /Prev ${prev} >>\nstartxref\n${xref}\n%%EOF\n`;
    return Buffer.from(out, 'latin1');
}

function chromium(required) {
    try { return require('playwright').chromium; } catch (e) { if (required) throw new Error('The PDF needs Playwright: npm install playwright, then npx playwright install chromium'); return null; }
}

/** Render the charts of the HTML edition as images for the DOCX, with their text alternatives */
async function chartImages(browser, html) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    await page.setContent(html, { waitUntil: 'load' }); await page.evaluate(() => document.fonts && document.fonts.ready); await page.waitForTimeout(300);
    await page.addStyleTag({ content: 'header.bar,nav.rail{display:none!important}.doss{display:block!important}' });
    const out = {};
    const shoot = async (key, selector, altSel) => {
        const el = page.locator(selector).first(); if (!(await el.count())) return;
        const alt = await el.evaluate((n, a) => { const t = a ? n.querySelector(a) : n; return (t && (t.getAttribute('aria-label') || (t.querySelector('desc') || {}).textContent)) || n.textContent.slice(0, 200); }, altSel);
        const box = await el.boundingBox();
        out[key] = { png: await el.screenshot({ animations: 'disabled' }), width: Math.round(box.width), height: Math.round(box.height), alt: alt.trim() };
    };
    await shoot('cover', 'svg.cover-lines');
    // each chart by its key (data-chart), whatever the language of its title
    const figs = await page.locator('figure.chart').evaluateAll(fs => fs.map(f => f.dataset.chart || ''));
    const pick = key => { const i = figs.indexOf(key); return i < 0 ? null : shoot(key, `figure.chart >> nth=${i}`, '[role="img"]'); };
    for (const key of ['who', 'funnel', 'time', 'mood', 'people', 'tokens']) await pick(key);
    await shoot('recs', 'svg.mini-map');
    await page.close();
    return out;
}

/**
 * The print layout, measured: a first rendering carries a ruler with every text whose size the layout depends on
 * (a row of the blueprint, a table row, a label); Chromium measures them, and the second rendering places the pages
 * with those sizes. The page is left showing the final layout. Returns its HTML.
 */
async function printLayout(page, model, theme) {
    const settle = async html => { await page.setContent(html, { waitUntil: 'load' }); await page.evaluate(() => document.fonts && document.fonts.ready); };
    // a layout chosen with some sizes can ask for others (a shorter list, a smaller size): measure again until none is new
    const measured = {};
    for (let pass = 0; pass < 6; pass++) {
        await settle(PRINT.render(model, { theme, ruler: true, measured }));
        const got = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-ruler]')].map(n => { const r = n.getBoundingClientRect(); return [n.dataset.ruler, [Math.ceil(r.width * 10) / 10, Math.ceil(r.height * 10) / 10]]; })));
        const fresh = Object.keys(got).filter(k => !(k in measured));
        Object.assign(measured, got);
        if (!fresh.length) break;
    }
    const html = PRINT.render(model, { theme, measured });
    await settle(html);
    return html;
}

/**
 * The model of a dossier and its theme, from a record (a file or an object), the journey's options and the edition.
 * illustrations: an illustrations folder (or a manifest already read by readIllustrations): its AI pictures of the journey
 * go in the professional and the client editions; without it the dossier is what it always was.
 */
function buildModel({ record, optionsFile, edition = 'professional', customer, evidence, source, lang, illustrations, warn }) {
    const rec = typeof record === 'string' ? JSON.parse(fs.readFileSync(record, 'utf8')) : record;
    const { options, brand } = readOptions(optionsFile);
    const evFile = evidence || (typeof record === 'string' ? path.join(path.dirname(record), 'evidence/evidence-report.json') : null);
    const ev = evFile && fs.existsSync(evFile) ? JSON.parse(fs.readFileSync(evFile, 'utf8')) : null;
    const say = warn || (message => console.warn(`Warning: ${message}`));
    const ill = typeof illustrations === 'string' ? readIllustrations(illustrations, { warn: say }) : illustrations || null;
    const model = D.build(rec, options, { edition, customer, evidence: ev, source, lang, ...(ill ? { illustrations: ill } : {}) });
    if (ill) {
        const J = rec.journeys[0].definition, shown = model.illustrations ? model.illustrations.plates.length + (model.illustrations.persona ? 1 : 0) : 0;
        if (ill.journey !== J.id && ill.journey !== J.name) say(`the illustrations are of the journey ${ill.journey}, not of ${J.id} (${J.name}): the dossier has none`);
        else if (shown < ill.items.length) say(`${ill.items.length - shown} of the ${ill.items.length} illustrations name no stage or touchpoint of ${J.name}: they are left out`);
    }
    return { model, theme: D.theme(brand) };
}

/** Build a dossier and write the formats asked for. Returns { model, files } */
async function makeDossier({ record, optionsFile, edition = 'professional', customer, evidence, source, lang, illustrations, warn, formats = ['html'], out }) {
    const { model, theme } = buildModel({ record, optionsFile, edition, customer, evidence, source, lang, illustrations, warn });
    const files = {};
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const html = HTML.render(model, { theme });
    if (formats.includes('html')) { fs.writeFileSync(out + '.html', html); files.html = out + '.html'; }
    const pw = formats.includes('pdf') || formats.includes('docx') ? chromium(formats.includes('pdf')) : null;
    if (formats.includes('docx') && !pw) { fs.writeFileSync(out + '.docx', DOCX.render(model, { theme })); files.docx = out + '.docx'; }
    if (pw) {
        // PW_CHANNEL=msedge or chrome: an installed browser in place of Playwright's own Chromium
        const browser = await pw.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
        try {
            if (formats.includes('pdf')) {
                const page = await browser.newPage();
                const printed = await printLayout(page, model, theme);
                const headings = [...printed.matchAll(/<h[1-4][^>]*aria-label="([^"]*)"/g)].map(x => x[1].replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>'));
                const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true, outline: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
                fs.writeFileSync(out + '.pdf', steadyPdf(fixOutline(Buffer.from(pdf), headings), model.meta.as_of)); files.pdf = out + '.pdf';
                await page.close();
            }
            if (formats.includes('docx')) { const images = await chartImages(browser, html); fs.writeFileSync(out + '.docx', DOCX.render(model, { theme, images })); files.docx = out + '.docx'; }
        } finally { await browser.close(); }
    }
    return { model, files };
}


module.exports = { makeDossier, buildModel, printLayout, readOptions, readIllustrations, imageInfo, steadyPdf, fixOutline };
