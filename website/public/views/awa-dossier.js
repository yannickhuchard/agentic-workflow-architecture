// The dossier of a journey: one document of the journeys, the work behind them, the customers' stories in their
// own voice, the analysis and the recommendations. This module computes its content (the model); the HTML edition
// (awa-dossier-html.js), the print layout for the PDF (awa-dossier-print.js) and the DOCX (awa-dossier-docx.js)
// render it.
//
// The same input as the journey view: a portfolio export (awa journey export) and the view's options. No DOM, no
// clock, no randomness: the same record, options and edition give the same dossier, byte for byte.
//
//   const { build } = require('./awa-dossier.js');                       // or window.AWA_DOSSIER in a page
//   const model = build(record, options, { edition: 'professional' });   // or { edition: 'client', customer: 'ENR-26001' }
//
// The customers' stories are told in their own voice by templates: each sentence is written from journal records
// and carries their references ("J·28" is journey record 28 of that customer, "0093·74" event 74 of run 00000093).
// A template never states a feeling the record does not state, and a client edition names no other customer.
// options.dossier (all optional):
//   subject     ["household", "households"]          what a customer is called
//   lead        a sentence for the cover
//   personas    ["APP-24002", "APP-24008"]           the customers whose stories are told (the narrator picks otherwise)
//   say         { "<touchpoint id>": "I had a recommendation: the {plan} plan, about {estimated_annual_cost_eur} euros a year" }
//               a customer's words for a touchpoint, with values from the journey instance's data
//   facts       [{ "label": "Plan", "value": "{plan}" }]  the facts beside a persona's name
//   promise     "P21D"                                 the time the journey promises (default: the start workflow's service level)
//   fictional   "The households and the company are fictional."
(function (root) {
'use strict';

const DAY = 86400000, H = 3600000, MIN = 60000;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one', 'twenty-two', 'twenty-three', 'twenty-four', 'twenty-five', 'twenty-six', 'twenty-seven', 'twenty-eight', 'twenty-nine', 'thirty', 'thirty-one'];
/** The words of the dossier, in the language build() was asked for (awa-i18n.js); English until then */
let T = null;
const i18n = () => root.AWA_I18N || (typeof require === 'function' ? require('./awa-i18n.js') : null);
const EN = () => !T || T.lang === 'en';
const word = n => (!EN() ? T.word(n) : Number.isInteger(n) && n >= 0 && n < WORDS.length ? WORDS[n] : String(n));
const Word = n => { const w = word(n); return w[0].toUpperCase() + w.slice(1); };
/** A message of the catalogue in the dossier's language */
/** What every message may name without being given it: the journey, and the word for its customers */
let NAMED = {};
const tr = (key, params) => T(key, { ...NAMED, ...params });
const iso = s => Date.parse(s);
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
const num = n => (EN() ? Number(n).toLocaleString('en-US') : T.number(Number(n)));
const dec = (n, d) => (EN() ? Number(n).toFixed(d) : T.fixed(n, d));
const pc = n => (EN() ? `${n}%` : T.percent(n));
const pct = (a, b) => (b ? Math.round(a / b * 100) : 0);
const at = (obj, path) => String(path).split('.').reduce((v, k) => (v === null || v === undefined ? undefined : v[k]), obj);
const cap = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
const listOf = items => { const a = [...items]; if (!EN()) return T.list(a); return a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };
const median = a => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[Math.max(0, Math.ceil(s.length / 2) - 1)] : null; };
const duration = p => { const m = /^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(String(p || '')); return m && p !== 'P' ? ((+m[1] || 0) * 7 * DAY + (+m[2] || 0) * DAY + (+m[3] || 0) * H + (+m[4] || 0) * MIN + (+m[5] || 0) * 1000) : null; };
/** Dates and times in UTC, as the record keeps them */
const d = t => new Date(t);
const fmtDate = t => (EN() ? `${d(t).getUTCDate()} ${MONTHS[d(t).getUTCMonth()].slice(0, 3)} ${d(t).getUTCFullYear()}` : T.date(t, 'date'));
const fmtDay = t => (EN() ? `${d(t).getUTCDate()} ${MONTHS[d(t).getUTCMonth()].slice(0, 3)}` : T.date(t, 'day_month'));
const fmtLongDay = t => (EN() ? `${d(t).getUTCDate()} ${MONTHS[d(t).getUTCMonth()]}` : T.date(t, 'long_day'));
const weekday = t => (EN() ? WEEKDAYS[d(t).getUTCDay()] : T.date(t, 'weekday'));
const hhmm = t => d(t).toISOString().slice(11, 16);
const partOfDay = t => { const h = d(t).getUTCHours(); return h < 5 ? 'night' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'; };
/** A span of time as a person says it */
function span(ms) {
    if (ms === null || ms === undefined) return tr('dossier.span.none');
    if (ms < MIN) return tr('dossier.span.under_minute');
    if (ms < H) return tr('unit.minute', { n: Math.round(ms / MIN) });
    if (ms < 2 * DAY) { const h = r1(ms / H); return tr('dossier.span.hours', { n: h }); }
    return tr('dossier.span.days', { n: dec(r1(ms / DAY), 1) });
}
const short = ms => (ms === null || ms === undefined ? '' : ms === 0 ? '0' : ms < H ? tr('unit.min_short', { n: Math.round(ms / MIN) }) : ms < 2 * DAY ? tr('unit.h_short', { n: Number(String(r1(ms / H)).replace(/\.0$/, '')) }) : tr('unit.d_short', { n: dec(ms / DAY, 1) }));
/** A span in words, "fourteen days", "an hour": as a person says it */
const wordsSpan = ms => {
    const days = Math.round(ms / DAY); if (ms >= 2 * DAY) return tr('dossier.words.days', { n: days, w: word(days) });
    const h = Math.round(ms / H); if (ms >= 2 * H) return tr('dossier.words.hours', { n: h, w: word(h) }); if (ms >= H) return tr('dossier.words.hours', { n: 1, w: word(1) });
    const m = Math.round(ms / MIN); return tr('dossier.words.minutes', { n: m <= 1 ? 1 : m, w: word(m) });
};

function lib(name, global) {
    if (typeof root[global] !== 'undefined') return root[global];
    if (typeof require === 'function' && typeof __dirname === 'string') {
        const path = require('path');
        if (name === 'awa-kpis.js') { const fs = require('fs'), vm = require('vm'), ctx = {}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, name), 'utf8') + '\n;this.M = AWA_MEASURES;', ctx); return ctx.M; }
        return require(path.join(__dirname, name));
    }
    return null;
}

// ---------------------------------------------------------------- words in the first person
const IRREGULAR = { is: 'was', are: 'were', has: 'had', gets: 'got', gives: 'gave', chooses: 'chose', pays: 'paid', makes: 'made', sends: 'sent', takes: 'took', sees: 'saw', hears: 'heard', says: 'said', does: 'did', buys: 'bought', keeps: 'kept', lets: 'let', puts: 'put', leaves: 'left', finds: 'found', tells: 'told', writes: 'wrote', goes: 'went', comes: 'came', meets: 'met', knows: 'knew', reads: 'read', speaks: 'spoke', brings: 'brought', holds: 'held', wins: 'won', loses: 'lost', sells: 'sold', thinks: 'thought', feels: 'felt', understands: 'understood', becomes: 'became', begins: 'began', runs: 'ran', sits: 'sat', stands: 'stood' };
const DOUBLE = new Set(['cancels', 'signals', 'travels', 'labels', 'models', 'totals', 'stops', 'plans', 'admits', 'submits', 'commits', 'permits', 'regrets', 'prefers', 'refers', 'transfers', 'occurs', 'controls', 'patrols', 'enrols', 'compels', 'expels', 'propels']);
/** "Applies" → "applied", "Uploads" → "uploaded", "Is" → "was": a present third-person verb in the past */
function past(verb) {
    const v = verb.toLowerCase();
    if (IRREGULAR[v]) return IRREGULAR[v];
    if (DOUBLE.has(v)) { const stem = v.slice(0, -1); return stem + stem.slice(-1) + 'ed'; }
    if (/[^aeiou]ies$/.test(v)) return v.slice(0, -3) + 'ied';
    if (/(ss|sh|ch|x|zz|o)es$/.test(v)) return v.slice(0, -2) + 'ed';
    if (/es$/.test(v) && /[^aeiou][aeiou][^aeiouwxy]es$|[cgsvz]es$|[^aeiou]les$|ates$|ines$|ures$|ses$|izes$|yzes$|kes$|pes$|tes$|des$|nes$/.test(v)) return v.slice(0, -1) + 'd';
    if (/s$/.test(v)) return v.slice(0, -1) + (/e$/.test(v.slice(0, -1)) ? 'd' : 'ed');
    return v + 'ed';
}
const VERBY = /^(is|are|has|[a-z]+s)$/i;
/** A touchpoint's name, "Applies on the web form", as the customer says it: "I applied on the web form" (English names) */
function firstPerson(name) {
    const words = String(name || '').trim().split(/\s+/);
    if (!words.length || !VERBY.test(words[0]) || /ss$/.test(words[0].toLowerCase())) return tr('dossier.voice.tp', { name });
    const out = [past(words[0])];
    for (let i = 1; i < words.length; i++) {
        const w = words[i];
        if ((words[i - 1] === 'or' || words[i - 1] === 'and') && VERBY.test(w) && i > 1 && /^[a-z]+s$/.test(w) && !/ss$/.test(w) && i <= 4) out.push(past(w));
        else out.push(w.replace(/^(its|their)$/i, 'my').replace(/^(it|them)$/i, 'it'));
    }
    return 'I ' + out.join(' ');
}
/** A text of the options with values from the instance's data; values: the words for a value of the data (options.dossier.values) */
const fillData = (text, data, values = {}) => String(text || '').replace(/\{([a-zA-Z0-9_.]+)\}/g, (m, k) => {
    const v = at(data, k);
    if (v === undefined || v === null) return m;
    if (typeof v === 'number') return num(v);
    if (typeof v === 'string') return typeof values[v] === 'string' ? values[v] : v.replace(/_/g, ' ');
    return String(v);
});
/**
 * How each language puts the customer's words together. English reads a touchpoint's name as a verb ("Applies on the
 * web form" becomes "I applied on the web form"). The other languages say a touchpoint in the words the options give
 * (dossier.say, with translations), or name it: "j'ai vécu le moment « … »". German and Luxembourgish put the verb second
 * after a time ("Am nächsten Morgen lud ich …"): their words start with the verb, and without a time the subject comes first.
 */
const GRAMMAR = {
    en: { tp: name => firstPerson(name), notDone: name => firstPerson(name).replace(/^I /, 'I had not '), v2: false, afterColon: s => s.replace(/^So /, 'so ').replace(/^A (promise|person|second)/, 'a $1') },
    fr: { v2: false, afterColon: (s, named) => (named ? s : s.charAt(0).toLowerCase() + s.slice(1)) },
    de: { v2: true, afterColon: s => s },
    lb: { v2: true, afterColon: s => s },
};
const G = () => GRAMMAR[EN() ? 'en' : T.lang] || GRAMMAR.en;
const voiceTp = name => (G().tp ? G().tp(name) : tr('dossier.voice.tp', { name }));
const notDone = name => (G().notDone ? G().notDone(name) : tr('dossier.voice.not_done', { name }));
/** "lud ich die Unterlagen hoch" without a time before it: "Ich lud die Unterlagen hoch" */
const upright = body => (G().v2 ? body.replace(/^(\S+)\s+(\S+)/, '$2 $1') : body);
/** A sentence of the story: the time, then what the customer did */
const sentence = (when, body) => (!when ? `${cap(upright(body))}.` : G().v2 ? `${when} ${body}.` : `${when}, ${body}.`);

// ---------------------------------------------------------------- the record of one journey, read once
function read(record, options, jk, edition) {
    const MEASURES = lib('awa-kpis.js', 'AWA_MEASURES');
    const J = record.journeys[jk], D = J.definition;
    // every figure of a journey's dossier is that journey's own: its instances and the runs they started, never the
    // rest of the portfolio (a record of several journeys measures each alone)
    const M = MEASURES.compute_measures({ ...record, journeys: [J], runs: [] });
    const asOf = iso(record.as_of || M.as_of);
    const node = new Map(), actorOf = new Map(), roleName = new Map(), wfName = new Map();
    for (const w of record.workflows) {
        wfName.set(w.id, w.name);
        const roles = new Map((w.roles || []).map(r => [r.id, r]));
        for (const a of w.activities || []) { node.set(a.id, a.name); const r = roles.get(a.role_id) || {}; actorOf.set(a.id, a.actor_type || r.actor_type || 'application'); roleName.set(a.id, r.name || ''); }
        for (const e of w.events || []) node.set(e.id, e.name);
        for (const x of w.decision_nodes || []) node.set(x.id, x.name);
    }
    const named = data => { const paths = options.subject_name || []; if (!Array.isArray(paths) || !data) return undefined; const parts = paths.map(p => at(data, p)).filter(v => v !== undefined && v !== null && v !== ''); return parts.length ? parts.join(' ') : undefined; };
    const stages = (D.stages || []).map((s, i) => ({ id: s.id, name: s.name, owner: s.owner || null, max: s.max_duration || null, max_ms: duration(s.max_duration), index: i, description: s.description || '' }));
    const sById = Object.fromEntries(stages.map(s => [s.id, s]));
    const mj = (M.journeys || [])[0];
    const tpDef = new Map((D.touchpoints || []).map(t => [t.id, t]));
    const customers = J.instances.map((row, i) => {
        const x = row.instance, name = row.subject_name || named(x.data) || (x.data && x.data.name) || x.subject_key;
        const parts = String(name).split(/\s+/);
        const hist = (x.stage_history || []).map(h => ({ stage: h.stage_id, from: iso(h.entered_at), to: h.left_at ? iso(h.left_at) : null, ms: (h.left_at ? iso(h.left_at) : asOf) - iso(h.entered_at) }));
        const stageAt = t => { let s = hist.length ? hist[0].stage : null; for (const h of hist) if (h.from <= t) s = h.stage; return s; };
        const ev = x.events || [];
        const moods = ev.filter(e => e.type === 'journey.sentiment_changed').map(e => ({ seq: e.seq, t: iso(e.time), stage: e.stage_id, value: e.data.value, change: r2(e.data.value - e.data.previous), reason: e.data.reason, basis: e.data.basis }));
        const initial = (D.sentiment && typeof D.sentiment.initial === 'number') ? D.sentiment.initial : 0;
        const moodAt = t => { let v = initial; for (const m of moods) if (m.t <= t) v = m.value; return v; };
        const moodEnd = hist.map(h => ({ stage: h.stage, mood: moodAt(h.to || asOf) }));
        const tps = ev.filter(e => e.type === 'journey.touchpoint').map(e => ({ seq: e.seq, t: iso(e.time), stage: e.stage_id, id: e.data.touchpoint_id, name: e.data.name, party: e.data.party, direction: e.data.direction, channel: e.data.channel, technology: e.data.technology, artefacts: e.data.artefacts || [] }));
        const subj = tps.filter(t => t.party === 'subject');
        const marks = subj.map(t => ({ t: t.t, seq: t.seq }));
        if (x.status === 'active') marks.push({ t: asOf, seq: null });
        let silence = { ms: 0 };
        for (let k = 1; k < marks.length; k++) { const ms = marks[k].t - marks[k - 1].t; if (ms > silence.ms) silence = { ms, from: marks[k - 1].t, to: marks[k].t, seq_from: marks[k - 1].seq, seq_to: marks[k].seq, stage: stageAt((marks[k - 1].t + marks[k].t) / 2), open: marks[k].seq === null }; }
        const runs = row.runs.map((r, ri) => {
            const end = [...r.events].reverse().find(e => /^run\.(completed|failed|cancelled)$/.test(e.type));
            const costs = end ? { cost: +end.data.cost || 0, tokens: (+end.data.input_tokens || 0) + (+end.data.output_tokens || 0) } : { cost: 0, tokens: 0 };
            return { index: ri, run_id: r.run_id, short: String(r.run_id).slice(4, 8), workflow_id: r.workflow_id, workflow: wfName.get(r.workflow_id) || '', events: r.events, status: end ? end.type.slice(4) : 'in_progress', ...costs };
        });
        const started = iso(x.started_at), ended = x.ended_at ? iso(x.ended_at) : null;
        return {
            index: i, id: x.id, key: x.subject_key, name, first: parts[0], initials: (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase(),
            status: x.status, stage: x.stage_id, stalled: !!x.stalled, data: x.data || {}, events: ev,
            started, ended, days: r1(((ended || asOf) - started) / DAY), hist, moods, moodEnd, mood: x.sentiment, tps, subj, silence, runs, stageAt,
            cost: runs.reduce((a, r) => a + r.cost, 0), tokens: runs.reduce((a, r) => a + r.tokens, 0),
        };
    });
    return { record, J, D, jk, M, mj, asOf, node, actorOf, roleName, wfName, stages, sById, customers, tpDef, options, client: edition === 'client' };
}

// ---------------------------------------------------------------- what the journal says, event by event
function eventText(X, c, run, e) {
    const dd = e.data || {}, n = X.node.get(e.node_id) || dd.node_name || '';
    const who = p => (X.client ? tr('dossier.event.a_person') : cap(String((p && p.id) || tr('dossier.event.someone'))));
    switch (e.type) {
        case 'activity.failed': return tr('dossier.event.failed', { step: n, code: String((dd.error || {}).code || 'error').toLowerCase().replace(/_/g, ' ') });
        case 'activity.completed': return dd.principal && dd.principal.kind === 'person' ? tr('dossier.event.by_hand', { who: who(dd.principal), step: n }) : tr('dossier.event.done', { step: n });
        case 'activity.started': return tr('dossier.event.started', { step: n });
        case 'guardrail.triggered': return tr('dossier.event.guardrail', { name: dd.name, action: dd.action, what: dd.tool ? tr('dossier.event.guardrail.tool', { tool: dd.tool }) : n, check: dd.check ? ` (${String(dd.check).replace(/_/g, ' ')})` : '' });
        case 'contract.escalated': return tr('dossier.event.escalated', { step: n });
        case 'authorization.decided': return dd.decision === 'deny' ? tr('dossier.event.refused', { who: who(dd.principal), step: n, reason: String(dd.reason || '').replace(/_/g, ' ') }) : tr('dossier.event.allowed', { who: who(dd.principal), step: n });
        case 'event.timed_out': return tr('dossier.event.timed_out', { event: dd.name });
        case 'event.received': return tr('dossier.event.received', { event: dd.name });
        case 'activity.compensated': return tr('dossier.event.undo', { step: n, for: dd.compensates_activity_name ? tr('dossier.event.undo.for', { step: dd.compensates_activity_name }) : '' });
        case 'run.failed': return tr('dossier.event.run_failed', { workflow: run.workflow });
        case 'run.completed': return tr('dossier.event.run_completed', { workflow: run.workflow });
        case 'sla.breached': return tr('dossier.event.sla_breached', { name: dd.name });
        case 'sla.warning': return tr('dossier.event.sla_warning', { name: dd.name });
        case 'subworkflow.started': return tr('dossier.event.child', { step: n || tr('dossier.event.child_workflow') });
        default: return e.type.replace(/\./g, ' ');
    }
}
function journeyText(X, c, e) {
    const dd = e.data || {};
    switch (e.type) {
        case 'journey.touchpoint': return dd.name;
        case 'journey.stalled': return tr('dossier.jevent.stalled', { stage: (X.sById[e.stage_id] || {}).name || e.stage_id });
        case 'journey.abandoned': return tr('dossier.jevent.abandoned');
        case 'journey.completed': return tr('dossier.jevent.completed');
        case 'journey.goal_reached': return tr('dossier.jevent.goal', { goal: dd.goal_name || '' });
        case 'journey.stage_entered': return tr('dossier.jevent.enters', { stage: dd.stage_name || e.stage_id });
        case 'journey.sentiment_changed': return tr('dossier.jevent.mood', { value: `${dd.value > 0 ? '+' : ''}${EN() ? dd.value : T.plain(dd.value)}`, reason: dd.reason, basis: dd.basis === 'measured' ? 'said' : 'inferred' });
        case 'journey.event_received': return tr('dossier.jevent.received', { event: dd.name });
        default: return e.type.replace('journey.', '').replace(/_/g, ' ');
    }
}

// ---------------------------------------------------------------- narration: a customer's story in their own voice
/** The narrator's choice: a customer who went the whole way, and one who is stuck or failed */
function pickPersonas(X, options) {
    const want = ((options.dossier || {}).personas || []).map(k => X.customers.find(c => c.key === k || c.name === k)).filter(Boolean);
    if (want.length) return want.slice(0, 2);
    const whole = X.customers.filter(c => c.status === 'completed').sort((a, b) => b.hist.length - a.hist.length || b.runs.length - a.runs.length || b.subj.length - a.subj.length || a.index - b.index)[0];
    const stuck = X.customers.filter(c => c !== whole && (c.stalled || c.status === 'active' || c.runs.some(r => r.status === 'failed'))).sort((a, b) => (b.runs.some(r => r.status === 'failed') - a.runs.some(r => r.status === 'failed')) || b.days - a.days || a.index - b.index)[0]
        || X.customers.filter(c => c !== whole && c.status === 'abandoned')[0];
    return [whole, stuck].filter(Boolean);
}
const REASON = k => (['separation_of_duties', 'four_eyes', 'no_rule'].includes(k) ? tr(`dossier.reason.${k}`) : null);

/**
 * Tell one customer's story: paragraphs of sentences, each with its journal references, written by templates from the record.
 * Returns { paragraphs: [[{ text, refs }]], record: [{ ref, t, text }], quote, sentences, references }.
 */
function narrate(X, c, options) {
    const say = (options.dossier || {}).say || {}, values = (options.dossier || {}).values || {};
    const J = seq => ({ run: 'J', seq });
    const R = (run, seq) => ({ run: run.short, seq });
    const items = [];
    for (const t of c.subj) items.push({ kind: 'tp', t: t.t, tp: t, refs: [J(t.seq)] });
    const unseen = [];
    let told;
    for (const run of c.runs) {
        const ev = run.events;
        // a guardrail that withheld what the customer sent, once or more, at one step
        const blocks = new Map();
        for (const e of ev) if (e.type === 'guardrail.triggered' && (e.data || {}).action === 'block') { const k = `${e.node_id}|${e.data.name}`; if (!blocks.has(k)) blocks.set(k, []); blocks.get(k).push(e); }
        for (const list of blocks.values()) unseen.push({ kind: 'block', t: iso(list[0].time), list, run, refs: list.map(e => R(run, e.seq)) });
        for (const e of ev) {
            const dd = e.data || {};
            if (e.type === 'guardrail.triggered' && dd.action === 'redact') unseen.push({ kind: 'redact', t: iso(e.time), e, run, refs: [R(run, e.seq)] });
            if (e.type === 'contract.escalated') {
                const person = ev.filter(x => x.type === 'activity.completed' && x.node_id === e.node_id && x.data && x.data.principal && x.data.principal.kind === 'person' && x.seq > e.seq)[0];
                unseen.push({ kind: 'escalated', t: iso(e.time), e, person, run, refs: [R(run, e.seq), ...(person ? [R(run, person.seq)] : [])] });
            }
            if (e.type === 'authorization.decided' && dd.decision === 'deny' && e.node_id) {
                const next = ev.filter(x => x.seq > e.seq && x.node_id === e.node_id && ((x.type === 'authorization.decided' && x.data.decision === 'allow' && x.data.principal && x.data.principal.id !== (dd.principal || {}).id) || (x.type === 'activity.completed' && x.data && x.data.principal && x.data.principal.kind === 'person' && x.data.principal.id !== (dd.principal || {}).id)))[0];
                unseen.push({ kind: 'refused', t: iso(e.time), e, next, run, refs: [R(run, e.seq), ...(next ? [R(run, next.seq)] : [])] });
            }
            if (e.type === 'sla.breached') unseen.push({ kind: 'breach', t: iso(e.time), e, run, refs: [R(run, e.seq)] });
            if (e.type === 'event.timed_out') items.push({ kind: 'timeout', t: iso(e.time), e, run, refs: [R(run, e.seq)] });
            if (e.type === 'run.failed') {
                const undo = ev.filter(x => x.type === 'activity.compensated');
                items.push({ kind: 'failed', t: iso(e.time), e, run, undo, refs: [...undo.map(x => R(run, x.seq)), R(run, e.seq)] });
            }
        }
    }
    if (X.client) { told = toldToClient(X, unseen); told.sort((a, b) => a.t - b.t || a.refs[0].seq - b.refs[0].seq); }
    else { told = unseen; told.sort((a, b) => a.t - b.t); }
    items.sort((a, b) => a.t - b.t || (a.refs[0].seq - b.refs[0].seq));
    const sent = [];
    let last = null;
    let afterSilence = false;
    const when = (t, first) => {
        if (first) return tr('dossier.when.first', { weekday: weekday(t), part: partOfDay(t) });
        if (afterSilence) { afterSilence = false; return tr('dossier.when.on', { date: fmtLongDay(t) }); }
        const gap = t - last, sameDay = fmtDate(t) === fmtDate(last);
        if (gap < 2 * MIN) return '';
        if (gap < H) return cap(tr('dossier.when.later', { span: wordsSpan(gap) }));
        if (sameDay && gap < 6 * H) return cap(tr('dossier.when.later', { span: wordsSpan(gap) }));
        if (sameDay) return tr('dossier.when.same', { part: partOfDay(t) });
        if (Math.floor(t / DAY) - Math.floor(last / DAY) === 1) return tr('dossier.when.next', { part: partOfDay(t) });
        if (gap < 7 * DAY) return tr('dossier.when.days_later', { n: Math.round(gap / DAY), w: cap(word(Math.round(gap / DAY))) });
        return tr('dossier.when.on', { date: fmtLongDay(t) });
    };
    const tpSentence = (it, first) => {
        const w = when(it.t, first), own = say[it.tp.id] ? fillData(say[it.tp.id], c.data, values) : voiceTp(it.tp.name);
        const body = /\{[a-z_.]+\}/i.test(own) ? voiceTp(it.tp.name) : own;
        return sentence(w, body);
    };
    const paragraphs = [[], [], []];
    // 1. what I did and what came back to me, until the first thing done out of my sight
    const firstUnseen = told.length ? told[0].t : Infinity;
    const waitTp = name => (X.D.touchpoints || []).find(t => t.on && t.on.event === name && t.party === 'subject' && t.direction === 'inbound');
    let k = 0;
    for (; k < items.length; k++) {
        const it = items[k];
        if (it.t > firstUnseen || paragraphs[0].length >= 4) break;
        if (it.kind === 'tp') { paragraphs[0].push({ text: tpSentence(it, last === null), refs: it.refs }); last = it.t; }
        else if (it.kind === 'timeout') { const tp = waitTp(it.e.data.name); const W = it.run.events.find(e => e.type === 'event.waiting' && e.data.name === it.e.data.name); const ms = W ? iso(it.e.time) - iso(W.time) : null; paragraphs[0].push({ text: tp ? tr('dossier.voice.timeout', { not_done: notDone(tp.name), span: ms ? wordsSpan(ms) : tr('dossier.voice.time_given') }) : tr('dossier.voice.not_in_time', { event: it.e.data.name }), refs: it.refs }); last = it.t; }
    }
    // 2. what I did not see, the record shows
    const whoOf = p => cap(String((p && p.id) || tr('dossier.event.someone')));
    for (const u of told) {
        const step = X.node.get((u.e || u.list[0]).node_id) || '';
        // each sentence in the customer's voice (I) and about them (for the blueprint, with their first name)
        const say2 = (key, v = {}) => ({ text: tr(`dossier.voice.${key}`, v), about: tr(`dossier.about.${key}`, { ...v, first: c.first }) });
        let s;
        if (u.kind === 'checked by hand') s = say2(/document/i.test(step) ? 'by_hand_documents' : 'by_hand', { step });
        else if (u.kind === 'second person') s = say2(u.approval ? 'second_approval' : 'second_person', { step });
        else if (u.kind === 'block') {
            const g = u.list[0].data, n = u.list.length, times = n > 1 ? tr('dossier.voice.times', { n, w: word(n) }) : '';
            s = say2(g.check === 'prompt_injection' ? 'injection' : 'blocked', { name: g.name, step, times });
        } else if (u.kind === 'redact') s = say2('redacted', { what: listOf((u.e.data.categories || [tr('dossier.voice.personal_data')]).map(x => String(x).replace(/_/g, ' '))), from: step === '' ? tr('dossier.voice.a_message') : tr('dossier.voice.what_wrote', { step }) });
        else if (u.kind === 'escalated') s = u.person ? say2('escalated_person', { who: whoOf(u.person.data.principal), step, span: wordsSpan(iso(u.person.time) - iso(u.e.time)) }) : say2('escalated', { step });
        else if (u.kind === 'refused') s = { ...say2('refused', { who: whoOf(u.e.data.principal), step, reason: REASON(u.e.data.reason) || (u.e.data.reason ? String(u.e.data.reason).replace(/_/g, ' ') : tr('dossier.voice.policy_refused')), next: u.next ? tr('dossier.voice.refused_next', { who: whoOf(u.next.data.principal) }) : '' }), named: true };
        else if (u.kind === 'breach') s = say2('breach', { name: u.e.data.name });
        paragraphs[1].push({ text: s.text, about: s.about, named: !!s.named, refs: u.refs });
    }
    if (paragraphs[1].length) paragraphs[1][0].text = tr('dossier.voice.unseen', { sentence: G().afterColon(paragraphs[1][0].text, paragraphs[1][0].named) });
    // 3. the rest, the silence and the end
    const sil = c.silence;
    let silenceSaid = false;
    for (; k < items.length; k++) {
        const it = items[k];
        if (sil.ms >= 7 * DAY && !silenceSaid && sil.seq_from !== null && it.t > sil.from + DAY) {
            paragraphs[2].push({ text: tr('dossier.voice.silence', { span: wordsSpan(sil.ms), open: sil.open ? 'yes' : 'no' }), refs: [J(sil.seq_from), ...(sil.seq_to !== null ? [J(sil.seq_to)] : [])], silence: true });
            silenceSaid = true; last = sil.to; afterSilence = true;
        }
        if (it.kind === 'tp') {
            const again = paragraphs[2].find(x => x.tp === it.tp.id);
            if (again) { again.again.push(it.t); again.refs.push(...it.refs); again.text = tr('dossier.voice.again', { sentence: again.base.replace(/\.$/, ''), dates: listOf(again.again.map(fmtLongDay)), n: again.again.length }); last = it.t; continue; }
            const text = tpSentence(it, last === null);
            paragraphs[2].push({ text, base: text, again: [], tp: it.tp.id, refs: [...it.refs] }); last = it.t;
        }
        else if (it.kind === 'timeout') {
            const tp = waitTp(it.e.data.name), W = it.run.events.filter(e => e.type === 'event.waiting' && e.data.name === it.e.data.name && iso(e.time) <= iso(it.e.time)).pop(), ms = W ? iso(it.e.time) - iso(W.time) : null;
            paragraphs[2].push({ text: tp ? tr('dossier.voice.timeout', { not_done: notDone(tp.name), span: ms ? wordsSpan(ms) : tr('dossier.voice.time_given') }) : tr('dossier.voice.wait_ran_out', { date: fmtLongDay(it.t), on: ms ? tr('dossier.voice.span_on', { span: wordsSpan(ms) }) : '', event: it.e.data.name }), refs: it.refs });
            last = it.t;
        } else if (it.kind === 'failed') {
            const undo = it.undo.map(x => X.node.get(x.node_id) || (x.data || {}).node_name).filter(Boolean);
            paragraphs[2].push({ text: undo.length ? tr('dossier.voice.undo', { n: undo.length, w: word(undo.length), steps: listOf(undo) }) : tr('dossier.voice.run_failed', { workflow: it.run.workflow }), refs: it.refs });
            last = it.t;
        }
    }
    if (sil.ms >= 7 * DAY && !silenceSaid && sil.seq_from !== null) { paragraphs[2].push({ text: tr('dossier.voice.silence', { span: wordsSpan(sil.ms), open: sil.open ? 'yes' : 'no' }), refs: [J(sil.seq_from), ...(sil.seq_to !== null ? [J(sil.seq_to)] : [])], silence: true }); silenceSaid = true; }
    const lastOut = c.subj.filter(t => t.direction === 'outbound').pop();
    const failedAt = c.runs.map(r => r.events.find(e => e.type === 'run.failed' || e.type === 'event.timed_out')).filter(Boolean).map(e => iso(e.time)).pop();
    if (c.status === 'active' || c.stalled) {
        const what = EN() && /^Receives /.test(lastOut ? lastOut.name : '') ? lastOut.name.replace(/^Receives /, '') : lastOut ? tr('dossier.voice.quoted', { text: lastOut.name }) : '';
        if (lastOut && (!failedAt || lastOut.t < failedAt)) paragraphs[2].push({ text: tr('dossier.voice.nobody', { what }), refs: [J(lastOut.seq)], quote: tr('dossier.voice.nobody_quote') });
        const stall = c.events.filter(e => e.type === 'journey.stalled').pop();
        paragraphs[2].push({ text: tr('dossier.voice.still_waiting'), refs: [J(stall ? stall.seq : (c.events[c.events.length - 1] || {}).seq)] });
    } else if (c.status === 'abandoned') {
        const end = c.events.find(e => e.type === 'journey.abandoned');
        paragraphs[2].push({ text: tr('dossier.voice.ended'), refs: [J(end ? end.seq : (c.events[c.events.length - 1] || {}).seq)] });
    }
    const paras = paragraphs.filter(p => p.length);
    // the record beside the story: every reference, in order of time
    const allRefs = [], seen = new Set();
    for (const p of paras) for (const s of p) for (const r of s.refs) { const key = `${r.run}·${r.seq}`; if (!seen.has(key) && r.seq !== null && r.seq !== undefined) { seen.add(key); allRefs.push(r); } }
    const record = allRefs.map(r => {
        if (r.run === 'J') { const e = c.events.find(x => x.seq === r.seq); return e ? { ref: `J·${r.seq}`, run: 'J', seq: r.seq, t: iso(e.time), text: journeyText(X, c, e) } : null; }
        const run = c.runs.find(x => x.short === r.run), e = run && run.events.find(x => x.seq === r.seq);
        return e ? { ref: `${r.run}·${r.seq}`, run: r.run, seq: r.seq, t: iso(e.time), text: eventText(X, c, run, e) } : null;
    }).filter(Boolean).sort((a, b) => a.t - b.t || (a.run === 'J' ? 0 : 1) - (b.run === 'J' ? 0 : 1));
    const flat = paras.flat();
    const quoteS = flat.find(s => s.quote) || flat.find(s => s.silence) || flat[flat.length - 1];
    const quote = quoteS ? { text: quoteS.quote || quoteS.text, refs: quoteS.refs } : null;
    return { paragraphs: paras, record, quote, sentences: flat.length, references: flat.reduce((a, s) => a + s.refs.length, 0) };
}

/**
 * What a client edition tells of the work done out of the customer's sight: what they lived through, in plain words, and
 * never the mechanism behind it. A guardrail's action and an outcome contract's hand-over are internal; what the customer
 * lived is that a person did a step by hand. An authorization refusal is internal; what the customer lived is that a second
 * person, or a second approval, was needed. Each is told from the record of the person's decision, never from the record of
 * the guardrail, the contract or the refusal; what has no such record is left out.
 */
function toldToClient(X, unseen) {
    const out = [], seen = new Set();
    const personAt = (run, node, after) => run.events.find(x => x.type === 'activity.completed' && x.node_id === node && x.seq > after && x.data && x.data.principal && x.data.principal.kind === 'person');
    for (const u of unseen) {
        if (u.kind === 'breach') { out.push(u); continue; }
        if (u.kind === 'escalated' && u.person) {
            const k = `${u.run.short}|${u.person.seq}`;
            if (!seen.has(k)) { seen.add(k); out.push({ kind: 'checked by hand', t: iso(u.person.time), e: u.e, run: u.run, refs: [{ run: u.run.short, seq: u.person.seq }] }); }
        } else if (u.kind === 'refused') {
            const done = personAt(u.run, u.e.node_id, u.e.seq);
            if (!done) continue;
            const k = `${u.run.short}|${done.seq}`, approval = u.e.data.reason === 'four_eyes' || ((done.data || {}).approvals || []).length > 1;
            const same = out.find(x => x.kind === 'second person' && x.key === k);
            if (same) { same.approval = same.approval || approval; continue; }
            out.push({ kind: 'second person', key: k, approval, t: iso(done.time), e: u.e, run: u.run, refs: [{ run: u.run.short, seq: done.seq }] });
        }
        // a guardrail that blocked or redacted, and an escalation no person took: nothing the customer lived, nothing told
    }
    return out;
}

/** The facts beside a persona's name: from the options, else from the journey */
function personaFacts(X, c, options, edition, priced = true) {
    const given = (options.dossier || {}).facts;
    const out = [];
    if (Array.isArray(given)) for (const f of given) { const v = fillData(f.value, c.data, (options.dossier || {}).values || {}); if (!/\{[a-z_.]+\}/i.test(v)) out.push([f.label, v]); }
    out.push([tr('dossier.fact.with_us'), tr('dossier.fact.with_us.value', { days: dec(c.days, 1), status: c.status })]);
    out.push([tr('dossier.fact.touchpoints'), tr('dossier.fact.touchpoints.value', { all: c.tps.length, own: c.subj.length, first: c.first })]);
    if (edition === 'professional') out.push([tr(options.people_costed ? 'dossier.fact.models_people' : 'dossier.fact.models'), !priced ? tr('dossier.no_value') : EN() ? `${X.M.currency ? X.M.currency + ' ' : ''}${dec(c.cost, 3)}` : T.money(c.cost, X.M.currency, 3)]);
    return out;
}

/** The blueprint of a persona, top to bottom: what the customer saw beside what was done, by moment or, on a long journey, by stage */
function blueprint(X, c, story) {
    const rows = [];
    const actorWord = k => k || 'application';
    const done = c.runs.flatMap(r => r.events.filter(e => e.type === 'activity.completed').map(e => ({ t: iso(e.time), name: X.node.get(e.node_id) || '', actor: e.data && e.data.principal && e.data.principal.kind === 'person' ? 'human' : X.actorOf.get(e.node_id), ref: { run: r.short, seq: e.seq } })));
    const subj = c.subj;
    const byStage = subj.length > 12;
    if (byStage) {
        for (const h of c.hist) {
            const tps = subj.filter(t => t.stage === h.stage), work = done.filter(x => x.t >= h.from && x.t <= (h.to || X.asOf));
            rows.push({ t: h.from, sees: tps.slice(0, 3).map(t => t.name).join('; ') + (tps.length > 3 ? tr('dossier.blueprint.more_seen', { n: tps.length - 3 }) : ''), behind: summarizeWork(work, actorWord), refs: [...tps.slice(0, 2).map(t => ({ run: 'J', seq: t.seq })), ...work.slice(0, 1).map(x => x.ref)], stage: (X.sById[h.stage] || {}).name, mood: c.moodEnd.find(m => m.stage === h.stage).mood });
        }
    } else {
        subj.forEach((t, i) => {
            const next = subj[i + 1] ? subj[i + 1].t : (c.ended || X.asOf) + 1;
            const work = done.filter(x => x.t >= t.t && x.t < next);
            if (c.silence.ms >= 7 * DAY && c.silence.from === t.t) {
                rows.push({ t: t.t, sees: t.name, behind: summarizeWork(work.filter(x => x.t - t.t < DAY), actorWord), refs: [{ run: 'J', seq: t.seq }], mood: moodAt(c, t.t) });
                rows.push({ silence: true, ms: c.silence.ms, behind: summarizeWork(work.filter(x => x.t - t.t >= DAY), actorWord) || tr('dossier.blueprint.waiting'), refs: [] });
            } else rows.push({ t: t.t, sees: t.name, behind: summarizeWork(work, actorWord), refs: [{ run: 'J', seq: t.seq }, ...work.slice(-1).map(x => x.ref)], mood: moodAt(c, t.t) });
        });
        // what the customer did not see, at its moment
        for (const p of story.paragraphs[1] && story.paragraphs.length === 3 ? story.paragraphs[1] : []) {
            const rec = story.record.find(r => r.ref === `${p.refs[0].run}·${p.refs[0].seq}`);
            if (rec) rows.push({ t: rec.t, sees: null, behind: p.about, refs: p.refs, unseen: true, mood: moodAt(c, rec.t) });
        }
        rows.sort((a, b) => (a.t ?? (c.silence.from + 1)) - (b.t ?? (c.silence.from + 1)));
    }
    return { by_stage: byStage, rows: rows.slice(0, 14) };
}
const moodAt = (c, t) => { let v = 0; for (const m of c.moods) if (m.t <= t) v = m.value; return v; };
function summarizeWork(work, actorWord) {
    if (!work.length) return '';
    const by = new Map();
    for (const x of work) { const k = x.actor || 'application'; if (!by.has(k)) by.set(k, []); if (!by.get(k).includes(x.name)) by.get(k).push(x.name); }
    return [...by.entries()].map(([k, names]) => tr('dossier.blueprint.work', { names: listOf(names.slice(0, 3)), more: names.length > 3 ? tr('dossier.blueprint.more', { n: names.length - 3 }) : '', actor: k, n: names.length })).join('; ');
}

// ---------------------------------------------------------------- the whole dossier
/**
 * The customer a client edition is for: the one whose subject key or name is given. A client edition is never made for
 * a customer chosen in its place: without a match the build stops, and the error, written for the operator who makes the
 * dossier, lists the subject keys to choose from (never the customers' names).
 */
function clientOf(customers, wanted, journey) {
    const given = typeof wanted === 'string' ? wanted.trim() : '';
    const keys = tr('dossier.client.keys', { journey, keys: customers.map(c => c.key).join(', ') });
    if (!given) throw new Error(tr('dossier.client.none', { keys }));
    const byKey = customers.filter(c => c.key === given);
    if (byKey.length === 1) return byKey[0];
    const byName = customers.filter(c => c.name === given);
    if (byName.length === 1) return byName[0];
    if (byKey.length + byName.length > 1) throw new Error(tr('dossier.client.many', { given, w: word(byKey.length + byName.length), journey, keys }));
    throw new Error(tr('dossier.client.unknown', { given, journey, keys }));
}

/**
 * Build the dossier's content.
 * @param record   a portfolio export
 * @param options  the journey view's options (subject_name, glossary, brand, recommendations, dossier)
 * @param settings { edition: 'professional' | 'client', customer: subject key or name (a client edition needs one that matches), journey?: index,
 *                   evidence?: an evidence report (section 32), recommendations?: a result of awa-recommendations.js,
 *                   illustrations?: an illustrations folder's manifest, its pictures as data: URLs (awa-dossier-node.js),
 *                   source?: where the record comes from, as text, sections?: [chapter ids] }
 */
function build(record, options = {}, settings = {}) {
    // The dossier is written in settings.lang (else options.lang, else English); options with "translations" are read in it
    const I18N = i18n();
    T = I18N.translator(I18N.choose(settings.lang, (options || {}).lang));
    options = I18N.localize(options || {}, T.lang);
    const edition = settings.edition === 'client' ? 'client' : 'professional';
    const jk = settings.journey || 0;
    const X = read(record, options, jk, edition);
    const { D, M, mj, stages, customers } = X;
    const conf = options.dossier || {};
    const subj = Array.isArray(conf.subject) && conf.subject.length === 2 ? conf.subject : [tr('dossier.customer'), tr('dossier.customers')];
    NAMED = { journey: D.name, subject: subj[0], subjects: subj[1] };
    const N = customers.length;
    const recEngine = lib('awa-recommendations.js', 'AWA_RECOMMENDATIONS');
    // the recommendations are those of the journey view, computed from the whole record, each for its journey
    const recResult = settings.recommendations && (settings.recommendations.lang || 'en') === T.lang ? settings.recommendations : (recEngine ? recEngine.compute(record, { ...options, lang: T.lang }) : null);
    const recsAll = recResult ? ((recResult.journeys.find(j => j.name === D.name) || recResult.journeys[jk] || {}).recommendations || []) : [];
    const cur = M.currency ? M.currency + ' ' : '';
    const JM = mj.measures, TOT = M.totals;
    const client = edition === 'client' ? clientOf(customers, settings.customer, D.name) : null;
    const glossaryLib = (g => (g && g.in ? g.in(T.lang) : g))(lib('awa-glossary.js', 'AWA_GLOSSARY'));

    // the stages, with their measures
    const stageM = id => ((mj.stages || []).find(s => s.id === id || s.name === (X.sById[id] || {}).name) || { measures: {} }).measures;
    const stageRows = stages.map(s => {
        const m = stageM(s.id), entered = (m['stage.entered'] || {}).value || 0, conv = (m['stage.conversion'] || {}).value;
        const stays = customers.flatMap(c => c.hist.filter(h => h.stage === s.id).map(h => ({ c, ms: h.ms, open: !h.to })));
        const longest = stays.reduce((a, x) => (x.ms > (a ? a.ms : -1) ? x : a), null);
        const moods = customers.flatMap(c => c.moodEnd.filter(h => h.stage === s.id).map(h => h.mood));
        const breach = m['stage.breach_rate'] || {};
        return { ...s, entered, completed: conv === null || conv === undefined ? 0 : Math.round(conv * ((m['stage.conversion'] || {}).n || entered)),
            median_ms: (m['stage.duration_median_ms'] || {}).value, longest_ms: longest ? longest.ms : null, longest_who: longest ? longest.c.first : null, longest_open: longest ? longest.open : false,
            stalled: breach.value !== null && breach.value !== undefined ? Math.round(breach.value * breach.n) : 0, abandoned: (m['stage.abandoned'] || {}).value || 0,
            mood_mean: moods.length ? r2(moods.reduce((a, b) => a + b, 0) / moods.length) : null, mood_n: moods.length, mood_min: moods.length ? Math.min(...moods) : null };
    });

    // the work: who does what, defined and done
    const wfIds = [...new Set(customers.flatMap(c => c.runs.map(r => r.workflow_id)))];
    const wfs = record.workflows.filter(w => wfIds.includes(w.id));
    const ACTOR = k => tr(`dossier.actors.${['application', 'ai_agent', 'human', 'robot'].includes(k) ? k : 'other'}`, { k });
    const defined = {}, completed = {};
    for (const w of wfs) for (const a of w.activities || []) { if (a.compensation_for || /^(Refund|Cancel|Undo)/.test(a.name) && false) continue; const k = X.actorOf.get(a.id); defined[k] = (defined[k] || 0) + 1; }
    for (const c of customers) for (const r of c.runs) for (const e of r.events) if (e.type === 'activity.completed') { const k = e.data && e.data.principal && e.data.principal.kind === 'person' ? 'human' : X.actorOf.get(e.node_id); completed[k] = (completed[k] || 0) + 1; }
    const people = customers.flatMap(c => c.runs.flatMap(r => r.events.filter(e => e.type === 'activity.completed' && e.data && e.data.principal && e.data.principal.kind === 'person').map(e => {
        const refused = r.events.find(x => x.type === 'authorization.decided' && x.data.decision === 'deny' && x.node_id === e.node_id && x.seq < e.seq);
        return { customer: c.index, name: c.name, first: c.first, step: X.node.get(e.node_id), who: cap(e.data.principal.id), waited_ms: e.data.waited_ms || null, run: r.short, seq: e.seq, refused: refused ? { who: cap(refused.data.principal.id), reason: refused.data.reason } : null };
    })));
    const tokensBy = [];
    for (const w of wfs) { const m = (M.workflows || []).find(x => x.name === w.name); if (m) for (const a of m.activities) if ((a.measures['activity.tokens'] || {}).value) tokensBy.push({ activity: a.name, workflow: w.name, tokens: a.measures['activity.tokens'].value }); }
    tokensBy.sort((a, b) => b.tokens - a.tokens || (a.activity < b.activity ? -1 : 1));
    const tokensTotal = wfs.reduce((s, w) => { const m = (M.workflows || []).find(x => x.name === w.name); return s + (m ? ((m.measures['workflow.input_tokens'] || {}).value || 0) + ((m.measures['workflow.output_tokens'] || {}).value || 0) : 0); }, 0);
    const runsAll = customers.flatMap(c => c.runs.map(r => ({ c, r })));
    const contracts = runsAll.flatMap(({ r }) => r.events.filter(e => e.type === 'contract.checked'));
    const guards = runsAll.flatMap(({ c, r }) => r.events.filter(e => e.type === 'guardrail.triggered').map(e => ({ c, r, e })));
    const refusals = runsAll.flatMap(({ c, r }) => r.events.filter(e => e.type === 'authorization.decided' && e.data.decision === 'deny').map(e => ({ c, r, e })));
    const escalations = runsAll.flatMap(({ c, r }) => r.events.filter(e => e.type === 'contract.escalated').map(e => ({ c, r, e })));
    const slaEvents = runsAll.flatMap(({ c, r }) => r.events.filter(e => e.type === 'sla.warning' || e.type === 'sla.breached').map(e => ({ c, r, e })));
    const compensations = runsAll.flatMap(({ c, r }) => r.events.filter(e => e.type === 'activity.compensated').map(e => ({ c, r, e })));
    const runEvents = runsAll.reduce((a, { r }) => a + r.events.length, 0), journeyEvents = customers.reduce((a, c) => a + c.events.length, 0);

    // the promise: what the journey's options say it promises, and nothing else. The service level of a workflow is about
    // that workflow: an hour to confirm an order is not a promise about the whole journey
    const startWf = record.workflows.find(w => (D.triggers || []).some(t => t.start_workflow === w.id)) || wfs[0];
    const promiseIso = conf.promise || null, promiseMs = duration(promiseIso);
    const promiseName = promiseIso && startWf && startWf.sla && startWf.sla.target_time === promiseIso ? startWf.sla.name : null;
    const past = promiseMs ? customers.filter(c => c.days * DAY > promiseMs) : [];
    const completedN = customers.filter(c => c.status === 'completed').length, abandonedN = customers.filter(c => c.status === 'abandoned').length, activeN = N - completedN - abandonedN;
    const goal = (D.goals || [])[0];
    const goalRows = record.journeys[jk].instances;
    // The goal is named with the count of those who completed only when they are the same people; otherwise it has its own count
    const reachedGoal = goal ? goalRows.filter(i => (i.instance.goals_reached || []).includes(goal.id)) : [];
    const goalIsEnd = !!goal && goalRows.every(i => (i.instance.status === 'completed') === (i.instance.goals_reached || []).includes(goal.id));
    const goalText = !goal ? '' : goalIsEnd ? tr('dossier.figure.goal', { goal: goal.name }) : tr('dossier.figure.goal_apart', { goal: goal.name, count: reachedGoal.length, of: N });
    // A record that holds no cost was given no rates: that is no value, not a cost of zero in a currency nobody chose
    const priced = settings.priced ?? ((TOT['workflow.cost'] || {}).value || 0) > 0;
    const asOf = X.asOf, start = Math.min(...customers.map(c => c.started));

    // figures, each with the measure it is
    const fig = (id, value, n, text, show, unit) => ({ measure: id, value, n, text, show, unit });
    const fpy = TOT['workflow.first_pass_yield'], cpr = TOT['workflow.contract_pass_rate'], dur = JM['journey.duration_median_ms'], moodEnd = JM['journey.mood_end'], measured = JM['journey.mood_measured_share'];
    const figures = [
        fig('journey.completion_rate', JM['journey.completion_rate'].value, N, tr('dossier.figure.reached', { n: completedN, subjects: subj[1], goal: goalText }), tr('dossier.of', { count: completedN, of: N }), pc(pct(completedN, N))),
        fig('journey.duration_median_ms', dur.value, dur.n, tr('dossier.figure.median'), dur.value !== null ? tr('unit.d_short', { n: dec(dur.value / DAY, 1) }) : tr('dossier.no_value'), `n = ${dur.n}`),
        promiseMs ? fig('workflow.sla_warnings', past.length, N, tr('dossier.figure.promise', { n: past.length, days: Math.round(promiseMs / DAY) }), tr('dossier.of', { count: past.length, of: N }), pc(pct(past.length, N))) : fig('journey.stall_rate', JM['journey.stall_rate'].value, N, tr('dossier.figure.stalled', { n: Math.round(JM['journey.stall_rate'].value * N) }), tr('dossier.of', { count: Math.round(JM['journey.stall_rate'].value * N), of: N }), ''),
        fig('workflow.first_pass_yield', fpy.value, fpy.n, tr('dossier.figure.right_first_time'), tr('dossier.of', { count: Math.round(fpy.value * fpy.n), of: fpy.n }), pc(pct(Math.round(fpy.value * fpy.n), fpy.n))),
        fig('journey.cost_per_journey', priced ? JM['journey.cost_per_journey'].value : null, N, tr(!priced ? 'dossier.figure.cost_none' : options.people_costed ? 'dossier.figure.cost_people' : 'dossier.figure.cost'), !priced ? tr('dossier.no_value') : EN() ? `${cur.replace('EUR ', '€')}${(JM['journey.cost_per_journey'].value || 0).toFixed(3)}` : T.money(JM['journey.cost_per_journey'].value || 0, M.currency, 3), `n = ${N}`),
        fig('journey.mood_end', moodEnd.value, moodEnd.n, tr('dossier.figure.mood', { said: measured.value ? tr('dossier.figure.mood.said', { pct: pc(pct(Math.round(measured.value * measured.n), measured.n)) }) : tr('dossier.figure.mood.none') }), moodEnd.value === null ? tr('dossier.no_value') : `${moodEnd.value > 0 ? '+' : ''}${dec(moodEnd.value, 2)}`, `n = ${moodEnd.n}`),
    ];

    // the personas and their stories
    const chosen = client ? [client] : pickPersonas(X, options);
    const personas = chosen.map((c, i) => {
        const story = narrate(X, c, options), plan = blueprint(X, c, story);
        for (const p of story.paragraphs) for (const x of p) { delete x.about; delete x.named; }   // what only the blueprint reads
        const recsFor = recsAll.filter(r => r.customers.some(x => x.key === c.key) && (!client || r.kind !== 'cost'));
        const hasLeft = c.status === 'abandoned';
        return {
            key: c.key, name: c.name, first: c.first, initials: c.initials, index: c.index, status: c.status, stuck: c.status === 'active' || c.stalled || c.runs.some(r => r.status === 'failed'),
            role: i === 0 && !client ? tr('dossier.role.whole') : client ? tr('dossier.role.yours') : hasLeft ? tr('dossier.role.ended_early') : tr('dossier.role.stuck', { stage: (X.sById[c.stage] || {}).name || c.stage }),
            stage: (X.sById[c.stage] || {}).name || c.stage, days: c.days, facts: personaFacts(X, c, options, edition, priced), story, blueprint: plan,
            silence: c.silence.ms ? { days: r1(c.silence.ms / DAY), from: c.silence.from, to: c.silence.to, stage: (X.sById[c.silence.stage] || {}).name || null, open: !!c.silence.open } : null,
            hist: c.hist.map(h => ({ stage: h.stage, name: (X.sById[h.stage] || {}).name, from: h.from, to: h.to, ms: h.ms })),
            tps: c.subj.map(t => ({ t: t.t, name: t.name, direction: t.direction, seq: t.seq })), moods: c.moods.map(m => ({ t: m.t, value: m.value, change: m.change, reason: m.reason, basis: m.basis, seq: m.seq })),
            started: c.started, ended: c.ended, runs: c.runs.map(r => ({ short: r.short, workflow: r.workflow, status: r.status })),
            decisions: people.filter(p => p.customer === c.index).length, refused: client ? null : refusals.filter(x => x.c === c).length, cost: edition === 'professional' && priced ? c.cost : null,
            recommendations: recsFor.map(r => ({ rank: r.rank, id: r.id, title: r.title })),
            undo: c.runs.flatMap(r => r.events.filter(e => e.type === 'activity.compensated').map(e => X.node.get(e.node_id) || '')),
        };
    });

    // the summary's three findings
    const silenceRec = recsAll.find(r => r.type === 'silence');
    const findings = [];
    if (silenceRec) {
        const f = silenceRec.findings.find(x => x.rule === 'R10');
        findings.push({ title: tr('dossier.finding.silence.title', { stage: silenceRec.stage_name }), text: tr('dossier.finding.silence', { all: f.count === f.of ? 'yes' : 'no', count: f.count, of: f.of, subjects: subj[1], stage: silenceRec.stage_name, median: Math.round(f.median_days), longest: Math.round(f.longest_days) }), viz: { kind: 'silence', values: silenceRec.customers.map(x => ({ first: x.first, days: x.silent_days || 0 })).sort((a, b) => a.days - b.days), threshold: 7 } });
    } else if (recsAll[0]) findings.push({ title: recsAll[0].title, text: recsAll[0].finding, viz: null });
    if (people.length) {
        const waits = people.map(p => p.waited_ms).filter(Number.isFinite);
        const nWho = [...new Set(people.map(p => p.who))].length, nSteps = [...new Set(people.map(p => p.step))].length;
        findings.push({ title: tr('dossier.finding.people.title', { n: people.length, w: word(people.length) }), text: tr('dossier.finding.people', { n: nWho, w: cap(word(nWho)), steps: nSteps, ws: word(nSteps), wait: waits.length ? tr('dossier.finding.people.wait', { span: span(median(waits)) }) : '' }) + (refusals.length ? tr('dossier.finding.people.refused', { n: refusals.length, w: cap(word(refusals.length)) }) : ''), viz: { kind: 'people', values: people.map(p => ({ who: p.who, hours: (p.waited_ms || 0) / H })) } });
    }
    const actions = () => listOf(Object.entries(guards.reduce((a, g) => { a[g.e.data.action] = (a[g.e.data.action] || 0) + 1; return a; }, {})).map(([k, v]) => tr('dossier.guard_action', { n: v, action: k })));
    if (edition === 'professional' && contracts.length) findings.push({ title: tr('dossier.finding.safeguards.title', { met: contracts.filter(e => e.data.passed).length, of: contracts.length }), text: tr('dossier.finding.safeguards', { met: contracts.filter(e => e.data.passed).length, of: contracts.length, missed: contracts.length - contracts.filter(e => e.data.passed).length }) + (guards.length ? tr('dossier.finding.safeguards.guards', { n: guards.length, actions: actions() }) : ''), viz: { kind: 'contracts', met: contracts.filter(e => e.data.passed).length, of: contracts.length, escalated: escalations.length, guards: guards.length } });
    const headline = tr('dossier.headline', { n: completedN, of: N }) + (silenceRec ? tr('dossier.headline.waiting', { longest: Math.round(Math.max(...customers.map(c => c.silence.ms || 0)) / DAY) }) : '');

    // the chapters
    const allStages = stageRows;
    const timed = stageRows.filter(s => s.max_ms);
    const evidence = settings.evidence || null;
    const term = id => (glossaryLib && glossaryLib.terms ? glossaryLib.terms.find(t => t.id === id) : null);
    const glossary = [...((options.glossary || []).filter(g => g && typeof g.term === 'string' && typeof g.definition === 'string').map(g => ({ term: g.term, definition: g.definition, see: typeof g.see === 'string' ? g.see : tr('dossier.this_journey') }))),
        ...['journey', 'stage', 'touchpoint', 'mood', 'run', 'outcome-contract', 'guardrail', 'separation-of-duties', 'four-eyes', 'service-level', 'compensation', 'counterfactual-replay', 'recommendation', 'impact', 'effort', 'right-first-time']
            .filter(id => !client || ['journey', 'stage', 'touchpoint', 'mood', 'service-level', 'recommendation'].includes(id))
            .map(term).filter(Boolean).map(g => ({ term: g.term, definition: g.definition, see: g.see }))];
    const model = {
        version: 1, edition, lang: T.lang,
        meta: {
            title: client ? tr('dossier.title.client', { journey: D.name, name: client.name }) : tr('dossier.title', { journey: D.name }), journey: D.name, description: D.description || '', goal: goal ? goal.name : null,
            subject: subj, customers: N, workflows: wfs.map(w => w.name), runs: runsAll.length, run_events: runEvents, journey_events: journeyEvents,
            as_of: asOf, as_of_text: tr('dossier.as_of', { date: fmtDate(asOf), time: hhmm(asOf) }), period: { from: start, to: asOf, text: tr('dossier.period', { from: fmtDate(start), to: fmtDate(asOf) }), days: Math.round((asOf - start) / DAY) },
            source: settings.source || null, fictional: conf.fictional || tr('dossier.fictional', { subjects: subj[1] }),
            lead: conf.lead ? conf.lead.replace(/\{Count\}/g, Word(N)).replace(/\{count\}/g, word(N)) : tr('dossier.lead', { customers: N, stages: stages.length }),
            promise: promiseMs ? { days: Math.round(promiseMs / DAY), name: promiseName } : null, currency: M.currency || null,
            client: client ? { key: client.key, name: client.name, first: client.first } : null,
        },
        cover: { lines: customers.map(c => ({ name: client && c !== client ? null : c.name, first: client && c !== client ? null : c.first, initials: client && c !== client ? null : c.initials, status: c.status, days: c.days, featured: chosen.includes(c), stuck: c.status === 'active' || c.stalled, silence: c.silence.ms >= 7 * DAY ? { from_days: r1((c.silence.from - c.started) / DAY), to_days: r1((c.silence.to - c.started) / DAY) } : null })) },
        summary: { headline, figures: edition === 'client' ? figures.filter(f => f.measure !== 'journey.cost_per_journey') : figures, findings, first: recsAll.slice(0, 3).map(r => ({ rank: r.rank, title: r.title, owner: r.owner, customers: r.customers.length, rules: r.rules, method: r.effect.method })) },
        glance: {
            stages: allStages.map(s => ({ id: s.id, name: s.name, owner: s.owner, max: s.max, max_ms: s.max_ms, median_ms: s.median_ms, entered: s.entered, completed: s.completed, stalled: s.stalled, abandoned: s.abandoned })),
            rows: customers.filter(c => !client || c === client).map(c => ({ name: c.name, first: c.first, initials: c.initials, featured: chosen.includes(c), status: c.status, stuck: c.status === 'active' || c.stalled, days: c.days, stage: c.stage,
                cells: stages.map(s => { const h = c.hist.filter(x => x.stage === s.id); if (!h.length) return null; const ms = h.reduce((a, x) => a + x.ms, 0); return { stage: s.id, ms, open: h.some(x => !x.to), mood: (c.moodEnd.find(m => m.stage === s.id) || {}).mood ?? null }; }) })),
        },
        personas,
        work: {
            workflows: wfs.slice().sort((a, b) => (b === startWf) - (a === startWf)).map(w => ({ name: w.name, description: w.description || '', activities: (w.activities || []).map(a => ({ name: a.name, actor: X.actorOf.get(a.id), undo: !!(a.compensates || a.compensation_for || /^(Refund|Cancel)/.test(a.name)) })),
                bands: ((options.bands || {})[w.name] || []).map(b => b.label), runs: runsAll.filter(x => x.r.workflow_id === w.id).length, sla: w.sla ? { name: w.sla.name, target: w.sla.target_time } : null })),
            defined: Object.entries(defined).map(([k, v]) => ({ actor: ACTOR(k), key: k, count: v })), completed: Object.entries(completed).map(([k, v]) => ({ actor: ACTOR(k), key: k, count: v })),
            controls: [
                [tr('dossier.control.contracts'), tr('dossier.control.contracts.defined', { n: wfs.reduce((a, w) => a + (w.activities || []).filter(x => x.outcome_contract).length, 0) }), tr('dossier.control.contracts.did', { met: contracts.filter(e => e.data.passed).length, of: contracts.length, n: escalations.length })],
                [tr('dossier.control.guardrails'), tr('dossier.control.guardrails.defined', { n: new Set(guards.map(g => g.e.data.name)).size }), tr('dossier.control.guardrails.did', { n: guards.length, actions: listOf(Object.entries(guards.reduce((a, g) => { a[g.e.data.action] = (a[g.e.data.action] || 0) + 1; return a; }, {})).map(([k, v]) => tr('dossier.guard_action', { n: v, action: k }))) || tr('dossier.none') })],
                [tr('dossier.control.authorization'), tr('dossier.control.authorization.defined', { n: refusals.length }), refusals.length ? listOf(refusals.map(x => `${cap(x.e.data.principal.id)} (${REASON(x.e.data.reason) || String(x.e.data.reason).replace(/_/g, ' ')})`)) : tr('dossier.control.authorization.none')],
                [tr('dossier.control.sla'), tr('dossier.control.sla.defined', { n: wfs.filter(w => w.sla).length + wfs.reduce((a, w) => a + (w.activities || []).filter(x => x.sla).length, 0) }), tr('dossier.control.sla.did', { warnings: slaEvents.filter(x => x.e.type === 'sla.warning').length, breaches: slaEvents.filter(x => x.e.type === 'sla.breached').length })],
                [tr('dossier.control.compensation'), tr('dossier.control.compensation.defined', { n: compensations.length }), compensations.length ? listOf([...new Set(compensations.map(x => x.c.first))]) : tr('dossier.control.compensation.none')],
            ],
        },
        analysis: {
            funnel: allStages.map(s => ({ name: s.name, entered: s.entered, completed: s.completed, lost: s.entered - s.completed, side: s.entered < Math.max(...allStages.map(x => x.entered)) && allStages.indexOf(s) > 0 && allStages[allStages.indexOf(s) + 1] && allStages[allStages.indexOf(s) + 1].entered > s.entered })),
            time: timed.map(s => ({ name: s.name, max: s.max, max_ms: s.max_ms, median_ms: s.median_ms, share: s.median_ms !== null && s.median_ms !== undefined ? s.median_ms / s.max_ms : null, longest_ms: s.longest_ms, longest_share: s.longest_ms !== null ? s.longest_ms / s.max_ms : null, longest_who: client ? null : s.longest_who, longest_open: s.longest_open })),
            mood: allStages.map(s => ({ name: s.name, mean: s.mood_mean, n: s.mood_n, min: s.mood_min, values: customers.flatMap(c => c.moodEnd.filter(h => h.stage === s.id).map(h => h.mood)) })),
            mood_said: measured.value ? Math.round(measured.value * measured.n) : 0, mood_changes: customers.reduce((a, c) => a + c.moods.length, 0),
            people: client ? people.filter(p => p.customer === client.index).map(p => ({ ...p, who: null, refused: null })) : people,
            cost: edition === 'professional' && (priced || tokensTotal) ? { priced, people: !!options.people_costed, total: (TOT['workflow.cost'] || {}).value || 0, per_journey: JM['journey.cost_per_journey'].value, by_customer: customers.map(c => ({ first: c.first, initials: c.initials, cost: c.cost, completed: c.status === 'completed' })), tokens: tokensBy.slice(0, 4), tokens_total: tokensTotal } : null,
            right_first_time: wfs.map(w => { const rs = runsAll.filter(x => x.r.workflow_id === w.id && (!client || x.c === client)); return { workflow: w.name, runs: rs.map(({ c, r }) => ({ initials: c.initials, first: c.first, ok: r.status === 'completed' && !r.events.some(e => e.type === 'activity.failed' || e.type === 'activity.compensated') })) }; }),
            trust: edition === 'professional' ? [
                ...guards.map(g => ({ by: tr('dossier.trust.guardrail'), what: tr('dossier.trust.acted', { action: g.e.data.action }), rule: g.e.data.name, for: g.c.first, refs: [`${g.r.short}·${g.e.seq}`] })),
                ...escalations.map(x => ({ by: tr('dossier.trust.contract'), what: tr('dossier.trust.handed'), rule: X.node.get(x.e.node_id), for: x.c.first, refs: [`${x.r.short}·${x.e.seq}`] })),
                ...refusals.map(x => ({ by: tr('dossier.trust.policy'), what: tr('dossier.trust.refused', { who: cap(x.e.data.principal.id) }), rule: REASON(x.e.data.reason) || String(x.e.data.reason).replace(/_/g, ' '), for: x.c.first, refs: [`${x.r.short}·${x.e.seq}`] })),
            ] : null,
            contracts: { met: contracts.filter(e => e.data.passed).length, of: contracts.length },
            first_pass_yield: { value: fpy.value, n: fpy.n, ok: Math.round(fpy.value * fpy.n) },
        },
        recommendations: {
            // a client edition: the recommendations of the customer's own journey, without internal cost, each action said
            // without the internal mechanism behind it
            list: (client ? recsAll.filter(r => r.customers.some(x => x.key === client.key) && r.kind !== 'cost') : recsAll).map(r => ({
                rank: r.rank, id: r.id, title: r.title, kind: r.kind, stage: r.stage_name, owner: r.owner, rules: r.rules, trigger: client ? null : r.trigger, impact: r.impact, effort: r.effort, priority: r.priority,
                customers: client ? 1 : r.customers.length, who: client ? [client.first] : r.customers.map(x => x.first), finding: client ? clientText(r, client) : r.finding, action: client ? clientAction(r.action) : r.action,
                method: r.effect.method, effect: client ? tr('dossier.client.effect') : r.effect.text, before: client ? null : r.effect.before || null, after: client ? null : r.effect.after || null, origin: r.origin,
            })),
            total: recsAll.length, rules: recResult ? recResult.rules.map(x => ({ id: x.id, name: x.name, threshold: x.threshold })) : [],
            thresholds: recResult ? recResult.thresholds : null,
            empty: recResult ? Object.values((recResult.journeys.find(j => j.name === D.name) || {}).checks || {}).filter(c => !recsAll.some(r => r.stage === c.stage) && c.entered).map(c => c.name) : [],
        },
        compliance: evidence ? complianceOf(evidence, edition) : null,
        glossary,
        method: [tr('dossier.method.measures'), tr('dossier.method.words', { client: edition === 'client' ? 'yes' : 'no' }), tr('dossier.method.recommendations')],
        sources: [settings.source, evidence ? tr('dossier.source.evidence') : null, tr('dossier.source.definitions'), tr('dossier.source.options')].filter(Boolean),
        stats: { figures: 0, tables: 0, sentences: personas.reduce((a, p) => a + p.story.sentences, 0), references: personas.reduce((a, p) => a + p.story.references, 0) },
    };
    if (edition === 'client') {
        // a client edition: one customer's own story, no internal cost, no agents' internals, no other customer
        model.analysis.trust = null; model.analysis.cost = null;
        model.analysis.right_first_time = model.analysis.right_first_time.filter(w => w.runs.length);
        // the controls, the findings over every customer and the first recommendations of the portfolio are the professional's
        model.work.controls = [];
        model.summary.findings = [];
        // the rules behind the customer's own recommendations, those that name no internal mechanism
        const fired = new Set(model.recommendations.list.flatMap(r => r.rules));
        model.recommendations.rules = model.recommendations.rules.filter(r => fired.has(r.id) && !internal().test(r.name));
        model.summary.first = model.recommendations.list.slice(0, 3).map(r => ({ rank: r.rank, title: r.title, owner: r.owner, customers: 1, rules: r.rules, method: r.method }));
    }
    model.contents = contentsOf(model);
    // AI illustrations of the journey, only when a folder of them is given (awa-dossier-node.js readIllustrations): without
    // one the model has no "illustrations" and every output is what it was
    if (settings.illustrations) { const ill = illustrationsOf(X, settings.illustrations); if (ill) model.illustrations = ill; }
    return model;
}
/**
 * The illustrations of the journey: AI pictures made from the journey's definition (never from a customer's record), each
 * shown with the label "Illustration generated by AI" and its caption as alt text. given is the folder's manifest
 * (illustrations.json) with each item's picture as a data: URL in src (and its width and height); it is used only when
 * its journey is this journey (the definition's id, or its name). The portrait of the person the journey is for, then the
 * pictures in stage order: each stage's picture, then its touchpoints' pictures, a touchpoint under the stage it happens in
 * most often in the record (touchpoints the record never saw come last).
 */
function illustrationsOf(X, given) {
    const D = X.D, items = given && Array.isArray(given.items) ? given.items : [];
    if (!items.length || (given.journey !== D.id && given.journey !== D.name)) return null;
    const ok = it => it && typeof it.src === 'string' && /^data:image\/(png|jpeg|webp);base64,/.test(it.src) && typeof it.caption === 'string';
    // A caption that opens with what the page already says beside the picture (its title, "Moment of truth") is shown without it
    const bare = (caption, ...heads) => { let t = caption; for (let h; (h = heads.find(x => x && t.toLowerCase().startsWith(`${x} · `.toLowerCase()))); ) t = t.slice(h.length + 3); return t.trim() || caption; };
    const pic = (it, title, stage) => ({ id: String(it.id || ''), kind: it.kind, ref: it.ref || null, title, stage: stage || null, caption: bare(it.caption.trim(), title, tr('ill.truth'), tr('ill.persona')), src: it.src,
        width: Number(it.width) > 0 ? Number(it.width) : null, height: Number(it.height) > 0 ? Number(it.height) : null, moment_of_truth: it.moment_of_truth === true });
    const of = (kind, ref) => items.filter(it => it.kind === kind && it.ref === ref && ok(it));
    // the stage a touchpoint happens in: the one the record sees it in most often (the earlier stage on a tie)
    const seen = new Map();
    for (const c of X.customers) for (const tp of c.tps) if (tp.stage && X.sById[tp.stage]) { const n = seen.get(tp.id) || {}; n[tp.stage] = (n[tp.stage] || 0) + 1; seen.set(tp.id, n); }
    const stageOf = id => { const n = seen.get(id); if (!n) return null; return Object.keys(n).sort((a, b) => n[b] - n[a] || X.sById[a].index - X.sById[b].index)[0]; };
    const tps = (D.touchpoints || []).filter(tp => tp && tp.id);
    const plates = [];
    for (const s of X.stages) {
        for (const it of of('stage', s.id)) plates.push(pic(it, s.name, s.name));
        for (const tp of tps) if (stageOf(tp.id) === s.id) for (const it of of('touchpoint', tp.id)) plates.push(pic(it, tp.name || tp.id, s.name));
    }
    for (const tp of tps) if (!stageOf(tp.id)) for (const it of of('touchpoint', tp.id)) plates.push(pic(it, tp.name || tp.id, null));
    const portrait = items.find(it => it.kind === 'persona' && ok(it));
    if (!portrait && !plates.length) return null;
    return { lang: typeof given.lang === 'string' ? given.lang : null, generator: typeof given.generator === 'string' ? given.generator : null, created: typeof given.created === 'string' ? given.created : null,
        persona: portrait ? pic(portrait, tr('ill.persona'), null) : null, plates };
}
/** The internal mechanism a client edition does not name, by language: guardrails, contracts, the authorization policy, models and tokens */
const INTERNAL = {
    en: /guardrail|prompt injection|outcome contract|\bbudgets?\.|\bthe polic(y|ies) (allows|permits|refuses|refused)\b|separation of duties|four eyes|\btokens?\b|\bmodel tiers?\b|\blighter model\b/i,
    fr: /garde-fou|injection d.instructions|contrat de résultat|\bbudgets?\b|\bla politique (autorise|permet|refuse|a refusé)|séparation des (tâches|fonctions)|quatre yeux|\bjetons?\b|\bniveaux? de modèle\b|\bmodèle plus léger\b/i,
    de: /Leitplanke|Prompt-Injection|Ergebnisvertrag|\bBudgets?\b|\bdie Richtlinie (erlaubt|gestattet|verweigert)|Funktionstrennung|Vier-Augen|\bTokens?\b|\bModellstufen?\b|\bleichteren? Modell/i,
    lb: /Leitplank|Prompt-Injektioun|Resultatskontrakt|\bBudgeten?\b|\bd'Richtlinn (erlaabt|refuséiert)|Funktiounstrennung|Véier-Aen|\bTokenen?\b|\bModellstuf|\bméi liichte[nm]? Modell/i,
};
const internal = () => INTERNAL[EN() ? 'en' : T.lang] || INTERNAL.en;
/** A recommendation's action for a client: its sentences that name no internal mechanism, or nothing */
const clientAction = text => String(text || '').split(EN() ? /(?<=\.)\s+(?=[A-Z“])/ : /(?<=\.)\s+(?=[\p{Lu}“«„])/u).filter(x => !internal().test(x)).join(' ');
const clientText = (r, client) => { const me = r.customers.find(x => x.key === client.key) || {}; return tr('dossier.client.rests', { silence: me.silent_days ? tr('dossier.client.rests.silence', { days: Math.round(me.silent_days), stage: r.stage_name }) : '' }); };
function complianceOf(ev, edition) {
    const S = Object.fromEntries((ev.parts || []).map(p => [p.id, p.summary || {}]));
    const line = id => {
        const s = S[id] || {};
        switch (id) {
            case 'operation': return tr('dossier.ev.operation', { n: s.runs, completed: s.completed, failed: s.failed });
            case 'models': return tr('dossier.ev.models', { n: (s.models || []).length, selections: s.selections });
            case 'oversight': return tr('dossier.ev.oversight', { n: s.human_decisions, escalations: s.escalations, four_eyes: s.four_eyes });
            case 'outcomes': return tr('dossier.ev.outcomes', { passed: s.contracts_passed, of: s.contracts });
            case 'refusals': return tr('dossier.ev.refusals', { n: s.refusals, authorization: s.authorization, guardrails: s.guardrails });
            case 'failures': return tr('dossier.ev.failures', { n: s.attempts_failed, runs: s.runs_failed, journeys: s.journeys_stalled });
            case 'compensations': return tr('dossier.ev.compensations', { n: s.compensations, failed: s.failed });
            case 'service_levels': return tr('dossier.ev.service_levels', { warnings: s.warnings, breaches: s.breaches });
            case 'tools': return tr('dossier.ev.tools', { n: s.calls, targets: s.targets });
            case 'data': return tr('dossier.ev.data', { n: num((s.payloads || {}).full || 0) });
            case 'retention': return tr('dossier.ev.retention', { events: num(s.events || 0), journey_events: s.journey_events });
            case 'guardrails': return tr('dossier.ev.guardrails', { n: s.triggered, actions: Object.entries(s.by_action || {}).filter(([, v]) => v).map(([k, v]) => `${v} ${k.replace(/_/g, ' ')}`).join(', ') });
            default: return '';
        }
    };
    const refs = ((ev.frameworks || []).find(f => f.id === 'eu-ai-act') || { references: [] }).references;
    const rows = refs.map(r => {
        const parts = (ev.parts || []).filter(p => (p.serves || []).includes(r.id));
        return { provision: r.label, asks: r.title, parts: parts.map(p => p.id.replace(/_/g, ' ')), holds: parts.slice(0, 2).map(p => line(p.id)).filter(Boolean).join('; ') };
    }).filter(r => r.parts.length);
    return { notice: ev.notice, framework: tr('dossier.ev.framework'), rows: edition === 'client' ? [] : rows,
        parts: (ev.parts || []).map(p => ({ id: p.id, title: p.title, line: line(p.id), statements: (p.statements || []).length })), short: edition === 'client' };
}
function contentsOf(m) {
    const client = m.edition === 'client';
    return client
        ? [{ n: '01', id: 'voices', title: tr('dossier.ch.client.voices'), sub: tr('dossier.ch.client.voices.sub') }, { n: '02', id: 'glance', title: tr('dossier.ch.client.glance'), sub: tr('dossier.ch.client.glance.sub') }, { n: '03', id: 'recommendations', title: tr('dossier.ch.client.recommendations'), sub: tr('dossier.ch.client.recommendations.sub') }, { n: '04', id: 'appendix', title: tr('dossier.ch.client.appendix'), sub: tr('dossier.ch.client.appendix.sub') }]
        : [{ n: '01', id: 'summary', title: tr('dossier.ch.summary'), sub: tr('dossier.ch.summary.sub') },
            { n: '02', id: 'glance', title: tr('dossier.ch.glance'), sub: tr('dossier.ch.glance.sub', { stages: m.glance.stages.length, ws: cap(word(m.glance.stages.length)), customers: m.meta.customers, wc: word(m.meta.customers), subjects: m.meta.subject[1] }) },
            { n: '03', id: 'voices', title: tr('dossier.ch.voices'), sub: tr('dossier.ch.voices.sub', { names: listOf(m.personas.map(p => p.name)), n: m.personas.length }) },
            { n: '04', id: 'work', title: tr('dossier.ch.work'), sub: tr('dossier.ch.work.sub', { n: m.work.workflows.length, w: cap(word(m.work.workflows.length)) }) },
            { n: '05', id: 'analysis', title: tr('dossier.ch.analysis'), sub: tr('dossier.ch.analysis.sub') },
            { n: '06', id: 'recommendations', title: tr('dossier.ch.recommendations'), sub: tr('dossier.ch.recommendations.sub', { n: m.recommendations.list.length, w: cap(word(m.recommendations.list.length)) }) },
            { n: '07', id: 'appendix', title: tr('dossier.ch.appendix'), sub: tr('dossier.ch.appendix.sub', { compliance: m.compliance ? 'yes' : 'no' }) }];
}

// ---------------------------------------------------------------- the look: AWA's tokens (design brief, section 4), or a company's brand
const AWA_THEME = { name: 'AWA', tagline: 'Agentic Workflow Architecture', logo: null, display: 'Space Grotesk', body: 'Inter', mode: 'dark',
    paper: '#FFFFFF', paper2: '#F2F3F7', ink: '#0B0F19', ink2: '#3A4456', ink3: '#5A6476', rule: '#D5D9E2', accent: '#4338CA', tint: '#E7E9FD', line: '#6366F1',
    night: '#0B0F19', night2: '#111827', night3: '#1E293B', on: '#F8FAFC', on2: '#CBD5E1', on3: '#94A3B8', acc_n: '#A5B4FC', acc_n2: '#818CF8',
    ok: '#047857', wait: '#A15C07', bad: '#C81E1E', run: '#7E22CE', sky: '#0369A1', ok_n: '#34D399', wait_n: '#FBBF24', bad_n: '#FF6B6D', run_n: '#C084FC', sky_n: '#38BDF8',
    k_speed: '#0369A1', k_quality: '#6D28D9', k_cost: '#A15C07', k_trust: '#047857', k_experience: '#BE185D' };
const hex2 = c => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '')); if (!m) return null; const n = parseInt(m[1], 16); return { r: n >> 16, g: (n >> 8) & 255, b: n & 255 }; };
const toHex = c => '#' + [c.r, c.g, c.b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
const contrast = (a, b) => { const x = lum(hex2(a)), y = lum(hex2(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mix = (a, b, t) => { const x = hex2(a), y = hex2(b); return toHex({ r: x.r + (y.r - x.r) * t, g: x.g + (y.g - x.g) * t, b: x.b + (y.b - x.b) * t }); };
/** Darken (toward black) or lighten a colour until it reads at `ratio` on `on` */
const reach = (c, on, ratio, toward) => { let x = c; for (let i = 0; i < 40 && contrast(x, on) < ratio; i++) x = mix(x, toward, 0.06); return x; };
/** The dossier's tokens for a brand read by awa-brand.js (read_brand), or AWA's own */
function theme(brand) {
    if (!brand || brand === 'awa' || !brand.colors) return AWA_THEME;
    const top = (brand.colors && brand.colors.top) || {}, h = k => (top[k] ? toHex(top[k]) : null);
    const primary = h('primary') || AWA_THEME.accent, paper = h('surface') || '#FFFFFF';
    const dark = lum(hex2(paper)) < 0.2;
    if (dark) return { ...AWA_THEME, name: brand.name || 'Brand', tagline: brand.description || '', logo: brand.logo_dark || brand.logo || null, display: (brand.fonts || {}).heading || AWA_THEME.display, body: (brand.fonts || {}).body || AWA_THEME.body };
    const ink = h('on-surface') || '#0F172A';
    const accent = reach(primary, paper, 4.6, '#000000'), night = reach(primary, '#FFFFFF', 7, '#000000');
    const ink3 = reach(mix(ink, paper, 0.45), paper, 4.6, '#000000');
    return { ...AWA_THEME, name: brand.name || 'Brand', tagline: brand.description || '', logo: brand.logo || null, display: (brand.fonts || {}).heading || AWA_THEME.display, body: (brand.fonts || {}).body || AWA_THEME.body, mode: 'light',
        paper, paper2: h('surface-container') || '#FFFFFF', ink, ink2: reach(h('on-surface-variant') || mix(ink, paper, 0.25), paper, 7, '#000000'), ink3, rule: mix(ink, paper, 0.84),
        accent, tint: mix(primary, '#FFFFFF', 0.86), line: accent, night, night2: mix(night, '#FFFFFF', 0.06), night3: mix(night, '#FFFFFF', 0.14),
        on: '#FFFFFF', on2: reach(mix(primary, '#FFFFFF', 0.8), night, 4.6, '#FFFFFF'), on3: reach(mix(primary, '#FFFFFF', 0.8), night, 4.6, '#FFFFFF'), acc_n: '#FFFFFF', acc_n2: mix(primary, '#FFFFFF', 0.8) };
}

/** Every sentence of every story, with its references: what a test or the narrator's contract checks */
function sentences(model) { return model.personas.flatMap(p => p.story.paragraphs.flat().map(s => ({ persona: p.key, text: s.text, refs: s.refs }))); }

/**
 * The dossier's formatting in one language, for the writers (awa-dossier-html.js, -print.js, -docx.js): its messages
 * (t), and its spans, dates and numbers. `named` is what every message may name: the journey and its customers. Sets the module's language, as build() does.
 */
function words(lang, named = {}) {
    const I18N = i18n();
    T = I18N.translator(I18N.choose(lang));
    NAMED = named;
    return { lang: T.lang, t: Object.assign((key, params) => T(key, { ...named, ...params }), T), span, short, fmtDate, fmtDay, fmtLongDay, hhmm, word, Word, num, dec, list: listOf, pc };
}
const api = { build, theme, contrast, AWA_THEME, words, narrate: (record, options, key, lang) => { T = i18n().translator(i18n().choose(lang)); const X = read(record, options || {}, 0); return narrate(X, X.customers.find(c => c.key === key) || X.customers[0], options || {}); }, sentences, firstPerson, past, span, short, fmtDate, fmtDay, hhmm, word };
root.AWA_DOSSIER = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
