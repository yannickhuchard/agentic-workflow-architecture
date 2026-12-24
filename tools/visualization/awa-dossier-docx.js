// The dossier as a Word document (DOCX, Office Open XML), written directly with no dependency: real Heading 1 to 3
// styles, the brand's fonts and colours where Word allows, charts as images with alt text beside their data tables,
// table header rows that repeat, the document's language and title set, a reading order that follows the text, the
// customers' voices in a style of their own, page headers and page numbers. Node only (it uses zlib).
//
//   const { render } = require('./awa-dossier-docx.js');
//   const bytes = render(model, { theme, images: { cover: { png, width, height, alt } } });   // a Buffer
//
// The same model and images give the same bytes: the archive's dates and the document's dates are fixed to the record's
// as_of, and nothing random is written.
(function (root) {
'use strict';

const zlib = typeof require === 'function' ? require('zlib') : null;
const x = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
const hex = c => String(c || '#000000').replace('#', '').toUpperCase();
const DAY = 86400000, H = 3600000;
/** The dossier's words in the model's language (awa-dossier.js words()): set by render() */
let L = null;
const t = (key, params) => L.t(key, params);
const fmtH = ms => ms === null || ms === undefined ? '' : ms === 0 ? '0' : ms < H ? t('unit.min_short', { n: Math.round(ms / 60000) }) : ms < 48 * H ? t('unit.h_short', { n: Math.round(ms / H * 10) / 10 }) : t('unit.d_short', { n: L.dec(ms / DAY, 1) });
const days = p => (p ? (/^P(\d+)D$/.test(String(p)) ? t('rec.days', { n: Number(/^P(\d+)D$/.exec(String(p))[1]) }) : String(p).replace(/^P/, '')) : t('html.no_limit'));
const METHOD = k => (['replay', 'measured', 'estimate', 'pilot', 'replay-live'].includes(k) ? t(`method.${k}`) : k);
const n2 = v => (v === null || v === undefined ? v : L.lang === 'en' ? String(v) : L.t.plain(v));
const grouped = n => (L.lang === 'en' ? Number(n).toLocaleString('en-US') : L.num(n));
/** The language of the document, as Word writes it */
const wordLang = () => (L.lang === 'en' ? 'en-GB' : L.t.locale);

// ---------------------------------------------------------------- a zip archive with fixed dates
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = buf => { let c = 0xffffffff; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(files) {
    const locals = [], centrals = []; let offset = 0;
    const dosTime = 0, dosDate = (0 << 9) | (1 << 5) | 1;              // 1980-01-01 00:00: the same bytes every time
    for (const [name, data] of files) {
        const raw = Buffer.isBuffer(data) ? data : Buffer.from(data, 'utf8'), comp = zlib.deflateRawSync(raw, { level: 9 }), nm = Buffer.from(name, 'utf8'), crc = crc32(raw);
        const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6); lh.writeUInt16LE(8, 8); lh.writeUInt16LE(dosTime, 10); lh.writeUInt16LE(dosDate, 12); lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(comp.length, 18); lh.writeUInt32LE(raw.length, 22); lh.writeUInt16LE(nm.length, 26); lh.writeUInt16LE(0, 28);
        locals.push(lh, nm, comp);
        const ch = Buffer.alloc(46); ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0x0800, 8); ch.writeUInt16LE(8, 10); ch.writeUInt16LE(dosTime, 12); ch.writeUInt16LE(dosDate, 14); ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(comp.length, 20); ch.writeUInt32LE(raw.length, 24); ch.writeUInt16LE(nm.length, 28); ch.writeUInt32LE(offset, 42);
        centrals.push(ch, nm);
        offset += 30 + nm.length + comp.length;
    }
    const cd = Buffer.concat(centrals), end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
    return Buffer.concat([...locals, cd, end]);
}

// ---------------------------------------------------------------- WordprocessingML
const run = (text, rpr = '') => `<w:r>${rpr ? `<w:rPr>${rpr}</w:rPr>` : ''}<w:t xml:space="preserve">${x(text)}</w:t></w:r>`;
const para = (inner, style, ppr = '') => `<w:p><w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ''}${ppr}</w:pPr>${inner}</w:p>`;
const p = (text, style) => para(run(text), style);
const h = (level, text) => p(text, `Heading${level}`);
const bold = text => run(text, '<w:b/>');
const refRun = r => run(` ${r.run}·${r.seq}`, '<w:rStyle w:val="Reference"/>');
function table(head, rows, widths) {
    const total = 9360, ws = widths || head.map(() => Math.floor(total / head.length));
    const cell = (t, i, th) => `<w:tc><w:tcPr><w:tcW w:w="${ws[i]}" w:type="dxa"/></w:tcPr>${para(th ? bold(t) : run(t), th ? 'TableHeading' : 'TableText')}</w:tc>`;
    return `<w:tbl><w:tblPr><w:tblStyle w:val="DossierTable"/><w:tblW w:w="${total}" w:type="dxa"/><w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="1" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/></w:tblPr><w:tblGrid>${ws.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`
        + `<w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>${head.map((t, i) => cell(t, i, true)).join('')}</w:tr>`
        + rows.map(r => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${r.map((t, i) => cell(t, i, false)).join('')}</w:tr>`).join('') + '</w:tbl>' + p('', 'Spacer');
}
let pic = 0;
function image(rid, img) {
    pic++;
    const cx = Math.round(Math.min(img.max_in || 6.5, img.width / 110) * 914400), cy = Math.round(cx * img.height / img.width);
    return para(`<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${pic}" name="Figure ${pic}" descr="${x(img.alt)}" title="${x(img.title || '')}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${pic}" name="figure-${pic}.${img.ext || 'png'}" descr="${x(img.alt)}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`, 'Figure');
}

function styles(T) {
    const font = f => `<w:rFonts w:ascii="${x(f)}" w:hAnsi="${x(f)}" w:cs="${x(f)}" w:eastAsia="${x(f)}"/>`;
    const st = (id, name, ppr, rpr, extra = '') => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/>${extra}<w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr>${font(T.body)}<w:sz w:val="21"/><w:szCs w:val="21"/><w:color w:val="${hex(T.ink2)}"/><w:lang w:val="${wordLang()}" w:eastAsia="${wordLang()}" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
${st('Title', 'Title', '<w:spacing w:after="200"/>', `${font(T.display)}<w:b/><w:sz w:val="64"/><w:color w:val="${hex(T.ink)}"/>`)}
${st('Subtitle', 'Subtitle', '<w:spacing w:after="240"/>', `<w:sz w:val="26"/><w:color w:val="${hex(T.ink2)}"/>`)}
${st('Heading1', 'heading 1', '<w:keepNext/><w:pageBreakBefore/><w:spacing w:before="0" w:after="200"/><w:outlineLvl w:val="0"/>', `${font(T.display)}<w:b/><w:sz w:val="44"/><w:color w:val="${hex(T.ink)}"/>`, '<w:next w:val="Normal"/>')}
${st('Heading2', 'heading 2', '<w:keepNext/><w:spacing w:before="280" w:after="120"/><w:outlineLvl w:val="1"/>', `${font(T.display)}<w:b/><w:sz w:val="30"/><w:color w:val="${hex(T.ink)}"/>`, '<w:next w:val="Normal"/>')}
${st('Heading3', 'heading 3', '<w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="2"/>', `<w:b/><w:sz w:val="23"/><w:color w:val="${hex(T.accent)}"/>`, '<w:next w:val="Normal"/>')}
${st('Kicker', 'Kicker', '<w:keepNext/><w:spacing w:after="60"/>', `<w:b/><w:caps/><w:spacing w:val="20"/><w:sz w:val="18"/><w:color w:val="${hex(T.accent)}"/>`)}
${st('Voice', 'Customer voice', '<w:spacing w:after="160" w:line="360" w:lineRule="auto"/><w:ind w:left="360"/><w:pBdr><w:left w:val="single" w:sz="18" w:space="12" w:color="' + hex(T.accent) + '"/></w:pBdr>', `<w:rFonts w:ascii="Newsreader" w:hAnsi="Newsreader" w:cs="Georgia"/><w:sz w:val="25"/><w:color w:val="${hex(T.ink)}"/>`)}
${st('Quote', 'Quote', '<w:spacing w:before="200" w:after="240"/><w:ind w:left="360"/>', `<w:rFonts w:ascii="Newsreader" w:hAnsi="Newsreader" w:cs="Georgia"/><w:i/><w:sz w:val="40"/><w:color w:val="${hex(T.accent)}"/>`)}
${st('Caption', 'caption', '<w:spacing w:after="200"/>', `<w:sz w:val="18"/><w:color w:val="${hex(T.ink3)}"/>`)}
${st('Figure', 'Figure', '<w:keepNext/><w:spacing w:before="120" w:after="60"/>', '')}
${st('TableHeading', 'Table heading', '<w:spacing w:after="0"/>', `<w:b/><w:sz w:val="17"/><w:color w:val="${hex(T.ink)}"/>`)}
${st('TableText', 'Table text', '<w:spacing w:after="0"/>', '<w:sz w:val="18"/>')}
${st('Spacer', 'Spacer', '<w:spacing w:after="120"/>', '<w:sz w:val="8"/>')}
${st('Header', 'header', '', `<w:caps/><w:sz w:val="16"/><w:color w:val="${hex(T.ink3)}"/>`)}
${st('Footer', 'footer', '', `<w:sz w:val="16"/><w:color w:val="${hex(T.ink3)}"/>`)}
<w:style w:type="character" w:styleId="Reference"><w:name w:val="Journal reference"/><w:rPr><w:rFonts w:ascii="JetBrains Mono" w:hAnsi="JetBrains Mono" w:cs="Consolas"/><w:sz w:val="16"/><w:color w:val="${hex(T.accent)}"/></w:rPr></w:style>
<w:style w:type="table" w:styleId="DossierTable"><w:name w:val="Dossier table"/><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="8" w:color="${hex(T.ink)}"/><w:bottom w:val="single" w:sz="4" w:color="${hex(T.rule)}"/><w:insideH w:val="single" w:sz="4" w:color="${hex(T.rule)}"/></w:tblBorders><w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblStylePr w:type="firstRow"><w:rPr><w:b/></w:rPr><w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="${hex(T.tint)}"/></w:tcPr></w:tblStylePr></w:style>
</w:styles>`;
}

/** Render the DOCX of a dossier: a Buffer */
function render(m, opts = {}) {
    if (!zlib) throw new Error('awa-dossier-docx.js runs in Node');
    pic = 0;
    const DOSS = require('./awa-dossier.js');
    L = DOSS.words(m.lang, { journey: m.meta.journey, subject: m.meta.subject[0], subjects: m.meta.subject[1] });
    const T = opts.theme || DOSS.AWA_THEME, images = opts.images || {}, client = m.edition === 'client', S = m.meta.subject;
    const rels = [], media = [];
    const img = key => { const im = images[key]; if (!im || !im.png) return ''; const rid = `rIdImg${media.length + 1}`; media.push([`word/media/figure${media.length + 1}.png`, im.png]); rels.push(`<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/figure${media.length}.png"/>`); return image(rid, im); };
    const exts = new Set();
    // an AI illustration of the journey: its picture (alt text: its caption), its caption, and the label "Illustration generated by AI"
    const illustration = (it, maxIn) => {
        const mm = /^data:image\/(png|jpeg|webp);base64,(.*)$/.exec(it.src || ''); if (!mm) return '';
        const ext = mm[1] === 'jpeg' ? 'jpeg' : mm[1], n = media.length + 1, rid = `rIdImg${n}`;
        exts.add(ext); media.push([`word/media/illustration${n}.${ext}`, Buffer.from(mm[2], 'base64')]);
        rels.push(`<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/illustration${n}.${ext}"/>`);
        const w = it.width || 1200, hh = it.height || 800;
        return image(rid, { width: w, height: hh, alt: it.caption, title: t('ill.label'), max_in: maxIn, ext });
    };
    const pictures = () => {
        const I = m.illustrations; if (!I) return;
        b.push(h(2, t('ill.plate.title'))); b.push(p(t('ill.plate.note')));
        const one = (title, it, maxIn) => { b.push(para(bold(title) + (it.moment_of_truth ? run(` · ${t('ill.truth')}`) : ''), '', '<w:keepNext/>')); b.push(illustration(it, maxIn)); b.push(para(run(it.caption), '', '<w:keepNext/>')); b.push(p(t('ill.label'), 'Caption')); };
        if (I.persona) one(I.persona.title, I.persona, 2.6);
        for (const it of I.plates) one(it.kind === 'touchpoint' && it.stage ? `${it.title} (${it.stage})` : it.title, it, 4.2);
    };
    const b = [];
    // the cover
    b.push(p(client ? t('docx.kicker.client', { journey: m.meta.journey, journey_lower: m.meta.journey.toLowerCase() }) : t('docx.kicker'), 'Kicker'));
    b.push(p(client ? m.meta.client.name : m.meta.journey, 'Title'));
    b.push(p(client ? t('html.cover.lead.client') : m.meta.lead, 'Subtitle'));
    b.push(img('cover'));
    b.push(table([t('html.meta.scope'), t('html.meta.period'), t('print.meta.as_of'), t('html.meta.edition')], [[client ? t('docx.scope.client', { name: m.meta.client.name }) : t('docx.scope', { n: m.meta.workflows.length, customers: m.meta.customers, subjects: S[1], runs: m.meta.runs }), m.meta.period.text, `${m.meta.as_of_text}; ${t('print.meta.events', { run: grouped(m.meta.run_events), journey: m.meta.journey_events })}`, client ? t('print.meta.client') : t('print.meta.professional')]]));
    b.push(p(`${m.meta.source ? t('html.foot.source', { source: m.meta.source }) : ''}${m.meta.fictional} ${t('docx.reference')}`, 'Caption'));
    b.push(h(2, t('print.contents')));
    b.push(table([t('docx.col.chapter'), t('docx.col.holds')], m.contents.map(c => [`${c.n} ${c.title}`, c.sub]), [3200, 6160]));

    if (!client) {
        b.push(h(1, `01 ${t('dossier.ch.summary')}`)); b.push(p(m.summary.headline, 'Subtitle'));
        b.push(h(2, t('docx.figures')));
        b.push(table([t('docx.col.figure'), t('docx.col.count'), t('docx.col.says')], m.summary.figures.map(f => [f.show, f.unit, f.text]), [1800, 1600, 5960]));
        b.push(h(2, t('html.summary.findings')));
        m.summary.findings.forEach((f, i) => { b.push(h(3, `${i + 1}. ${f.title}`)); b.push(p(f.text)); });
        b.push(h(2, t('docx.first')));
        b.push(table([t('docx.col.no'), t('docx.col.recommendation'), t('html.col.owner'), t('docx.col.known_by')], m.summary.first.map(r => [String(r.rank), r.title, r.owner || '', METHOD(r.method)]), [700, 4660, 2400, 1600]));
    }
    const glance = () => {
        b.push(h(1, `02 ${t(client ? 'dossier.ch.client.glance' : 'dossier.ch.glance')}`));
        const st = m.glance.stages;
        b.push(p(client ? t('docx.glance.client') : t('docx.glance', { subjects: S[1] })));
        b.push(table([t('html.col.who'), ...st.map(s => s.name)], m.glance.rows.map(r => [`${r.name} (${t('html.glance.out', { status: r.status })}, ${t('unit.d_short', { n: L.dec(r.days, 1) })})`, ...r.cells.map(c => (c ? fmtH(c.ms) || '0' : ''))])));
        if (!client) { b.push(h(2, t('html.glance.stages'))); b.push(table([t('html.col.stage'), t('html.col.owner'), t('html.col.given'), t('html.col.median'), t('html.col.entered'), t('html.col.done'), t('html.col.stuck'), t('html.col.left')], st.map(s => [s.name, s.owner || '', days(s.max), s.median_ms === null || s.median_ms === undefined ? '' : fmtH(s.median_ms), String(s.entered), String(s.completed), String(s.stalled), String(s.abandoned)]))); }
    };
    if (!client) { glance(); pictures(); }
    b.push(h(1, client ? `01 ${t('dossier.ch.client.voices')}` : `03 ${t('dossier.ch.voices')}`));
    m.personas.forEach(pp => {
        b.push(h(2, `${pp.name}, ${pp.role}`));
        b.push(table([t('docx.col.fact'), t('docx.col.value')], pp.facts, [2800, 6560]));
        b.push(h(3, t('docx.own_words', { client: client ? 'yes' : 'no' })));
        for (const par of pp.story.paragraphs) b.push(para(par.map(s => run(s.text + ' ') + s.refs.map(refRun).join('') + run(' ')).join(''), 'Voice'));
        if (pp.story.quote) b.push(p(t('html.quote', { text: pp.story.quote.text }), 'Quote'));
        b.push(p(t('docx.voice.caption', { name: pp.name, sentences: pp.story.sentences, references: pp.story.references }), 'Caption'));
        b.push(h(3, t('html.voice.record')));
        b.push(table([t('docx.col.reference'), t('docx.col.when'), t('docx.col.happened')], pp.story.record.map(r => [r.ref, new Date(r.t).toISOString().slice(0, 16).replace('T', ' '), r.text]), [1500, 2000, 5860]));
    });
    if (client) { glance(); pictures(); }
    if (!client) {
        b.push(h(1, `04 ${t('dossier.ch.work')}`));
        b.push(p(`${m.work.workflows.map(w => t('docx.work.workflow', { name: w.name, activities: w.activities.length, runs: w.runs })).join('. ')}.`));
        b.push(h(2, t('html.work.who'))); b.push(img('who'));
        b.push(table([t('html.col.actor'), t('html.col.defined'), t('html.col.completed')], m.work.defined.map(r => [r.actor, String(r.count), String((m.work.completed.find(c => c.key === r.key) || {}).count || 0)])));
        b.push(h(2, t('html.work.controls'))); b.push(table([t('docx.col.control'), t('html.col.defined'), t('docx.col.in_record')], m.work.controls, [2400, 2400, 4560]));
        const A = m.analysis;
        b.push(h(1, `05 ${t('dossier.ch.analysis')}`));
        b.push(h(2, t('html.an.funnel', { subjects: S[1][0].toUpperCase() + S[1].slice(1) }))); b.push(img('funnel'));
        b.push(table([t('html.col.stage'), t('html.col.entered'), t('html.col.completed_short'), t('html.col.lost')], A.funnel.map(s => [s.name, String(s.entered), String(s.completed), String(s.lost)])));
        b.push(h(2, t('html.an.time'))); b.push(img('time'));
        b.push(table([t('html.col.stage'), t('html.col.given'), t('html.col.median'), t('html.col.share'), t('html.col.longest')], A.time.map(s => [s.name, days(s.max), fmtH(s.median_ms) || '0', L.pc(Math.round((s.share || 0) * 100)), `${fmtH(s.longest_ms)}${s.longest_who ? ', ' + s.longest_who : ''}`])));
        b.push(h(2, t('docx.an.mood'))); b.push(img('mood'));
        b.push(table([t('html.col.stage'), t('html.col.mean'), t('html.col.customers'), t('html.col.lowest')], A.mood.map(s => [s.name, s.mean === null ? t('dossier.no_value') : n2(s.mean), String(s.n), s.min === null ? '' : n2(s.min)])));
        b.push(p(A.mood_said ? t('docx.an.mood.said', { n: A.mood_said, of: A.mood_changes }) : t('docx.an.mood.none', { of: A.mood_changes }), 'Caption'));
        if (A.people.length) { b.push(h(2, t('docx.an.people'))); b.push(img('people')); b.push(table([t('html.col.customer'), t('html.col.step'), t('html.col.who'), t('html.col.waited'), t('html.col.refused_first')], A.people.map(x2 => [x2.name, x2.step, x2.who, t('unit.h_short', { n: L.dec((x2.waited_ms || 0) / H, 1) }), x2.refused ? `${x2.refused.who}, ${String(x2.refused.reason).replace(/_/g, ' ')}` : '']))); }
        if (A.cost) { b.push(h(2, t('html.an.tokens'))); b.push(img('tokens')); b.push(table([t('html.col.activity'), t('html.col.tokens'), t('html.col.share')], A.cost.tokens.map(y => [y.activity, grouped(y.tokens), L.pc(L.dec(y.tokens / A.cost.tokens_total * 100, 1))]))); b.push(p(t(!A.cost.priced ? 'dossier.cost_unpriced' : A.cost.people ? 'docx.an.cost_people' : 'docx.an.cost', { cost: L.dec(A.cost.total, 2), currency: m.meta.currency || '', per: L.dec(A.cost.per_journey, 3) }), 'Caption')); }
        if (A.trust && A.trust.length) { b.push(h(2, t('docx.an.trust'))); b.push(table([t('print.col.by'), t('print.col.what'), t('story.det.rule'), t('print.col.for'), t('html.meta.record')], A.trust.map(y => [y.by, y.what, y.rule, y.for, y.refs.join(' ')]))); }
    }
    b.push(h(1, client ? `03 ${t('dossier.ch.client.recommendations')}` : `06 ${t('dossier.ch.recommendations')}`));
    b.push(img('recs'));
    b.push(table([t('docx.col.no'), t('docx.col.recommendation'), t('print.col.kind'), t('html.col.owner'), t('print.col.impact'), t('print.col.effort'), t('print.col.effect')], m.recommendations.list.map(r => [String(r.rank), r.title, t(`kind.${r.kind}`), r.owner || '', L.dec(r.impact, 2), String(r.effort), METHOD(r.method)]), [600, 3400, 1100, 1800, 800, 760, 900]));
    for (const r of m.recommendations.list) {
        b.push(h(2, `${r.rank}. ${r.title}`));
        b.push(p(t('docx.rec.caption', { kind: t(`kind.${r.kind}`), stage: r.stage, owner: r.owner || t('docx.rec.no_owner'), rules: r.rules.join(', '), impact: n2(r.impact), effort: r.effort }), 'Caption'));
        b.push(p(r.finding)); if (r.action) b.push(para(bold(`${t('html.rec.action')} `) + run(r.action))); b.push(para(bold(`${t('docx.rec.expected', { method: METHOD(r.method) })} `) + run(r.effect)));
    }
    if (!m.recommendations.list.length) b.push(p(t('html.rec.none')));
    b.push(h(1, client ? `04 ${t('dossier.ch.client.appendix')}` : `07 ${t('dossier.ch.appendix')}`));
    if (m.compliance) {
        b.push(h(2, t('docx.notice'))); b.push(p(client ? t('html.ap.notice.client') : m.compliance.notice));
        if (!client) b.push(table([t('html.col.provision'), t('html.col.asks'), t('html.col.part'), t('html.col.in_record')], m.compliance.rows.map(r => [r.provision, r.asks, r.parts.join(', '), r.holds]), [1300, 3400, 1700, 2960]));
    }
    b.push(h(2, t('html.ap.glossary'))); b.push(table([t('docx.col.term'), t('docx.col.meaning'), t('docx.col.source')], m.glossary.map(g => [g.term, g.definition, /^https?:/.test(g.see || '') ? g.see.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] : g.see || '']), [2000, 5760, 1600]));
    if (m.recommendations.rules.length) { b.push(h(2, t(client ? 'print.ap.rules.client' : 'print.ap.rules'))); b.push(table([t('story.det.rule'), t('print.col.fires'), t('print.col.threshold')], m.recommendations.rules.map(r => [r.id, r.name, r.threshold]), [900, 5260, 3200])); }
    b.push(h(2, t('html.ap.method'))); for (const y of m.method) b.push(p(y));
    b.push(h(2, t('html.ap.sources'))); b.push(p(t('html.ap.sources.text', { sources: m.sources.join('; '), as_of: m.meta.as_of_text })));

    const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
    const body = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:document ${NS}><w:body>${b.join('')}<w:sectPr><w:headerReference w:type="default" r:id="rIdHeader"/><w:footerReference w:type="default" r:id="rIdFooter"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1300" w:right="1270" w:bottom="1300" w:left="1270" w:header="560" w:footer="560" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const header = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:hdr ${NS}>${para(run(`${t('dossier.title', { journey: m.meta.journey })} · ${t(client ? 'html.edition.client' : 'html.edition.professional')}`), 'Header')}</w:hdr>`;
    const footer = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:ftr ${NS}>${para(run(`${t('print.folio', { period: m.meta.period.text })} · ${t('print.page')} `) + '<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>' + run(` ${t('docx.of')} `) + '<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> NUMPAGES </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>', 'Footer')}</w:ftr>`;
    const when = new Date(m.meta.as_of).toISOString().replace(/\.\d{3}Z$/, 'Z');
    const files = [
        ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>${exts.has('jpeg') ? '<Default Extension="jpeg" ContentType="image/jpeg"/>' : ''}${exts.has('webp') ? '<Default Extension="webp" ContentType="image/webp"/>' : ''}<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>`],
        ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>`],
        ['docProps/core.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${x(m.meta.title)}</dc:title><dc:subject>${x(`${m.meta.journey}, ${t(client ? 'html.edition.client' : 'html.edition.professional')}`)}</dc:subject><dc:creator>${x(T.name)}</dc:creator><dc:description>${x(m.meta.lead)}</dc:description><dc:language>${wordLang()}</dc:language><cp:keywords>AWA, dossier, journey, recommendations</cp:keywords><dcterms:created xsi:type="dcterms:W3CDTF">${when}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${when}</dcterms:modified></cp:coreProperties>`],
        ['docProps/app.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>AWA dossier</Application><DocSecurity>0</DocSecurity></Properties>`],
        ['word/_rels/document.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdSettings" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/><Relationship Id="rIdHeader" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/><Relationship Id="rIdFooter" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>${rels.join('')}</Relationships>`],
        ['word/document.xml', body],
        ['word/styles.xml', styles(T)],
        ['word/settings.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:updateFields w:val="true"/><w:defaultTabStop w:val="720"/><w:themeFontLang w:val="${wordLang()}"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`],
        ['word/header1.xml', header],
        ['word/footer1.xml', footer],
        ...media,
    ];
    return zip(files);
}

const api = { render, zip, crc32 };
root.AWA_DOSSIER_DOCX = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
