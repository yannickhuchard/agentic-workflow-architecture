// AWA journey story builder
//
// Turns the record of several journeys (what AwaRuntime.export_portfolio() returns,
// or GET /api/v1/journeys/portfolio) into a story a view can play: for each
// journey instance the beats in causal order, each with one plain sentence, its
// touchpoint, technology, what changed hands and the mood; for each run its
// journal condensed into steps; and a layout for each workflow.
//
// One file, no dependencies. In a browser it defines window.AWA_build_story;
// in Node, require() it. Design: docs/ux/journey-visualisation-research.md.
(function (root) {
'use strict';

/**
 * @param sample   { as_of, workflows, transitions, journeys: [{ definition, instances: [{ instance, runs, subject_name?, summary? }] }], customers? }
 * @param options  {
 *   layouts?:      { [workflow name]: { [node name]: [column, row] } }   a hand layout, used when it places every node
 *   bands?:        { [workflow name]: [{ row, label }] }                 the rows where each band of a hand layout starts
 *   subject_name?: [path, ...]                                           paths in a journey instance's data whose values, joined by a space, name its subject
 *   sentences?:    { [event type]: (name, data) => [title, sentence] }
 * }
 */
// ---------------------------------------------------------------------------
// How wide a node's name is, without a browser: the builder also runs in Node.
// The width in pixels of each printable ASCII character at 12 px, semibold: the
// wider of Inter 600 and Arial bold, so that a name measured here never takes
// more room in the browser than it is given.
// ---------------------------------------------------------------------------
const GLYPH = [3.33, 4, 6.28, 7.72, 7.8, 12.05, 8.67, 3.91, 4.48, 4.48, 6.47, 8.07, 3.83, 5.58, 3.83, 4.55, 7.92, 6.67, 7.48, 7.63, 7.99, 7.55, 7.68, 6.91, 7.68, 7.68, 4, 4, 8.07, 8.07, 8.07, 7.33, 11.99,
    8.73, 8.67, 8.84, 8.67, 8, 7.33, 9.33, 8.95, 3.33, 6.96, 8.67, 7.33, 11.07, 9.11, 9.33, 8, 9.33, 8.67, 8, 7.92, 8.83, 8.73, 12.24, 8.64, 8.56, 7.83, 4.48, 4.55, 4.48, 7.01, 6.67,
    4.21, 6.89, 7.49, 6.99, 7.49, 7.1, 4.66, 7.51, 7.35, 3.33, 3.33, 6.83, 3.33, 10.8, 7.34, 7.33, 7.49, 7.49, 4.76, 6.67, 4.24, 7.35, 7.04, 10.07, 6.83, 7.06, 6.79, 5.46, 4.31, 5.46, 8.07];
const MARGIN = 1.05;                                             // a font that sets a little wider still fits
/** The width of one character: an accented letter as its letter, anything else outside ASCII as a wide one */
const glyph = ch => {
    const code = ch.codePointAt(0);
    if (code >= 32 && code < 127) return GLYPH[code - 32];
    const base = ch.normalize('NFD').charCodeAt(0);
    if (base >= 32 && base < 127) return GLYPH[base - 32];
    return code >= 0x2e80 ? 12 : 9;
};
const text_width = text => [...String(text)].reduce((w, ch) => w + glyph(ch), 0) * MARGIN;
/** The lines a name takes in a box whose text is `width` pixels wide, broken at spaces as a browser breaks it; a word too long for a line takes several */
function name_lines(name, width) {
    const space = glyph(' ') * MARGIN;
    let lines = 0, used = Infinity;
    for (const word of String(name).split(/\s+/).filter(Boolean)) {
        const w = text_width(word);
        if (used !== Infinity && used + space + w <= width) { used += space + w; continue; }
        if (w <= width) { lines++; used = w; continue; }
        const parts = Math.ceil(w / width); lines += parts; used = w - (parts - 1) * width;
    }
    return Math.max(lines, 1);
}
/** Activity boxes: 140 wide, then 164, 188 and so on up to 260; `inset` is the padding and border on both sides, around the text */
const ACTIVITY_W = { min: 140, step: 24, max: 260, inset: 23 };

/** The i18n module (awa-i18n.js): window.AWA_I18N in a page, beside this file in Node */
const i18n = () => root.AWA_I18N || (typeof require === 'function' ? require('./awa-i18n.js') : null);

function build_story(sample, options) {
    // The words of the story are in options.lang (English by default); options with "translations" are read in it
    const I18N = i18n(), lang = I18N.choose((options || {}).lang), T = I18N.translator(lang);
    options = I18N.localize(options || {}, lang);
    /** The subject's name from the instance's data, by the paths options.subject_name gives ("applicant.first_name") */
    const named = data => {
        if (!Array.isArray(options.subject_name) || !data) return undefined;
        const parts = options.subject_name.map(p => String(p).split('.').reduce((v, k) => (v === null || v === undefined ? undefined : v[k]), data)).filter(v => v !== undefined && v !== null && v !== '');
        return parts.length ? parts.join(' ') : undefined;
    };
    // The subjects: given, or found in the records
    const people = sample.customers || [...new Map(sample.journeys.flatMap(j => j.instances).map(e => [e.instance.subject_key, { id: e.instance.subject_key, name: e.subject_name || named(e.instance.data) || e.instance.data.name || e.instance.subject_key, persona: '' }])).values()];
    const MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR;
    const ms = iso => Date.parse(iso);
    /** "1 day 3 hours", "6 hours", "4 minutes", "40 seconds" */
    function span(d) {
        if (d >= DAY) { const days = Math.floor(d / DAY), hours = Math.round((d % DAY) / HOUR); return T('unit.day', { n: days }) + (hours && days < 4 ? ' ' + T('unit.hour', { n: hours }) : ''); }
        if (d >= HOUR) { const hours = Math.floor(d / HOUR), mins = Math.round((d % HOUR) / MIN); return T('unit.hour', { n: hours }) + (mins && hours < 3 ? ' ' + T('unit.minute', { n: mins }) : ''); }
        if (d >= MIN) return T('unit.minute', { n: Math.round(d / MIN) });
        return T('unit.second', { n: Math.max(1, Math.round(d / 1000)) });
    }
    const iso_span = text => { const m = /^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(text || ''); return m ? span((+m[1] || 0) * 7 * DAY + (+m[2] || 0) * DAY + (+m[3] || 0) * HOUR + (+m[4] || 0) * MIN + (+m[5] || 0) * 1000) : text; };
    const clock = t => new Date(t).toISOString().slice(11, 16);
    const date = t => T.date(t, 'day_month');
    const short = (text, n) => (text.length > n ? text.slice(0, n - 1).trimEnd() + '…' : text);

    // ---------------------------------------------------------------------------
    // Workflow layouts. A layout given by hand (options.layouts, by workflow name
    // and node name) reads better than one found by rule; without one, nodes are
    // placed by rule: columns by distance from the start, rows as needed.
    // ---------------------------------------------------------------------------
    const GRID = options.layouts || {};
    function auto_grid(workflow, nodes) {
        const handlers = new Set(workflow.activities.map(a => a.compensation && a.compensation.activity_id).filter(Boolean));
        const out = new Map(nodes.map(n => [n.id, []])), indeg = new Map(nodes.map(n => [n.id, 0]));
        for (const e of workflow.edges) if (out.has(e.source_id) && indeg.has(e.target_id)) { out.get(e.source_id).push(e.target_id); indeg.set(e.target_id, indeg.get(e.target_id) + 1); }
        // Longest path from a start, ignoring edges that would close a cycle
        const col = new Map(), visiting = new Set();
        const place = (id, c) => {
            if (visiting.has(id) || (col.get(id) ?? -1) >= c) return;
            col.set(id, c); visiting.add(id);
            for (const next of out.get(id)) place(next, c + 1);
            visiting.delete(id);
        };
        for (const n of nodes) if (indeg.get(n.id) === 0 && !handlers.has(n.id)) place(n.id, 0);
        for (const n of nodes) if (!col.has(n.id) && !handlers.has(n.id)) place(n.id, 0);
        const used = {}, grid = {};
        for (const n of nodes) {
            if (handlers.has(n.id)) continue;
            const c = col.get(n.id); used[c] = used[c] || 0;
            grid[n.name] = [c, used[c]++];
        }
        // An undo step sits under the step it undoes
        for (const a of workflow.activities) if (a.compensation) {
            const of = grid[a.name], handler = nodes.find(n => n.id === a.compensation.activity_id);
            if (of && handler) { used[of[0]] = Math.max(used[of[0]], of[1] + 1); grid[handler.name] = [of[0], used[of[0]]++]; }
        }
        return grid;
    }

    // Every activity box of a workflow has the same size: 140 by 72 holds a name of three lines of 12 px.
    // A name that needs a fourth line at that width widens every activity box of its workflow, by 24 at a time.
    const SIZE = { activity: [140, 72], event: [40, 40], decision: [64, 64] };
    const GAP_X = 32, ROW = 100, CELL = 72, TRACK = 30;
    const BANDS = options.bands || {};
    const activity_width = names => {
        for (let w = ACTIVITY_W.min; w < ACTIVITY_W.max; w += ACTIVITY_W.step) if (names.every(name => name_lines(name, w - ACTIVITY_W.inset) <= 3)) return w;
        return ACTIVITY_W.max;                                    // past that, the view cuts the name at three lines and shows it whole on hover
    };

    function layout(workflow) {
        const nodes = [
            ...workflow.activities.map(a => ({ id: a.id, name: a.name, kind: 'activity', actor: a.actor_type, handler: workflow.activities.some(b => b.compensation?.activity_id === a.id) })),
            ...workflow.events.map(e => ({ id: e.id, name: e.name, kind: 'event', sub: e.event_type, mode: e.event_definition?.mode === 'publish' ? 'publish' : e.event_type === 'message' || e.event_type === 'signal' ? 'wait' : e.event_type, timeout_edge: e.event_definition?.timeout_edge_id })),
            ...workflow.decision_nodes.map(d => ({ id: d.id, name: d.name, kind: 'decision' })),
        ];
        const size = { ...SIZE, activity: [activity_width(nodes.filter(n => n.kind === 'activity').map(n => n.name)), SIZE.activity[1]] };
        const hand = GRID[workflow.name] && nodes.every(n => GRID[workflow.name][n.name]);
        const grid = hand ? GRID[workflow.name] : auto_grid(workflow, nodes);
        // A long workflow may wrap into bands, each a row of columns of its own, read one at a time
        const band_def = Array.isArray(BANDS[workflow.name]) && BANDS[workflow.name].length ? [...BANDS[workflow.name]].sort((a, b) => a.row - b.row) : null;
        const band_at = r => { let k = 0; if (band_def) band_def.forEach((b, i) => { if (r >= b.row) k = i; }); return k; };
        const cols = Math.max(...nodes.map(n => grid[n.name][0])) + 1, rows = Math.max(...nodes.map(n => grid[n.name][1])) + 1;
        const top = TRACK, height = top + (rows - 1) * ROW + CELL + TRACK, row_top = r => top + r * ROW;
        const columns = band => {
            const mine = nodes.filter(n => band === undefined || band_at(grid[n.name][1]) === band);
            const last = Math.max(...mine.map(n => grid[n.name][0]));
            // A column with nothing in it (in a band) keeps the width of the narrowest node, so that the band keeps its shape
            const col_w = Array.from({ length: band === undefined ? cols : last + 1 }, (_, c) => Math.max(...mine.filter(n => grid[n.name][0] === c).map(n => size[n.kind][0]), band === undefined ? -Infinity : size.event[0]));
            const col_x = []; let x = 0;
            col_w.forEach((w, c) => {
                // In a band, two narrow columns side by side (events, decisions) leave room for their names
                if (band !== undefined && c > 0) x += Math.max(0, 108 - (col_w[c - 1] / 2 + GAP_X + w / 2));
                col_x.push(x); x += w + GAP_X;
            });
            return { col_w, col_x, width: x - GAP_X };
        };
        const geometry = band_def ? band_def.map((_, k) => columns(k)) : [columns()];
        const width = Math.max(...geometry.map(g => g.width));
        for (const n of nodes) {
            const [c, r] = grid[n.name], [w, h] = size[n.kind], k = band_def ? band_at(r) : 0, { col_w, col_x } = geometry[k];
            n.w = w; n.h = h; n.x = col_x[c] + (col_w[c] - w) / 2; n.y = row_top(r) + (CELL - h) / 2; n.c = c; n.r = r; n.band = k;
            n.cx = n.x + w / 2; n.cy = n.y + h / 2;
            n.gap_right = col_x[c] + col_w[c] + GAP_X / 2;                // the clear lane between this column and the next, in its band
        }
        const by_id = Object.fromEntries(nodes.map(n => [n.id, n]));
        const timeout_edges = new Set(nodes.map(n => n.timeout_edge).filter(Boolean));
        // Each band: its rows and its extent
        const bands = band_def ? band_def.map((b, k) => {
            const mine = nodes.filter(n => n.band === k);
            const r0 = Math.min(...mine.map(n => n.r)), r1 = Math.max(...mine.map(n => n.r));
            return { label: b.label || T('story.band', { n: k + 1 }), row: b.row, r0, r1, x0: 0, x1: geometry[k].width, y0: row_top(r0), y1: row_top(r1) + CELL };
        }) : null;
        const notes = [];

        // An edge is a chain of horizontal and vertical runs from the source's border to the target's
        const route = (a, b, timeout) => {
            const pts = [];
            if (bands && a.band !== b.band) {
                // To another band: down (or up) the lane beside the source's column, along the gap next to the target's band,
                // and into the target. A band further than the next one is reached round the left edge of the bands.
                // Above the names that events and decisions carry over them, below the names under them
                const into = b.band > a.band ? bands[b.band].y0 - 22 : bands[b.band].y1 + 10;
                const near = b.band === a.band + 1;
                pts.push([a.x + a.w, a.cy], [a.gap_right, a.cy]);
                if (near) pts.push([a.gap_right, into]);
                else {
                    const out = b.band > a.band ? bands[a.band].y1 + 22 : bands[a.band].y0 - 22, lane = -22;
                    pts.push([a.gap_right, out], [lane, out], [lane, into]);
                }
                pts.push([b.cx, into], [b.cx, b.band > a.band ? b.y : b.y + b.h]);
                if (b.band > a.band) notes.push({ band: a.band, x: a.gap_right - 6, y: bands[a.band].y1 + 6, text: T('story.band.to', { n: b.band + 1, name: b.name }), align: 'right' });
                notes.push({ band: b.band, x: b.cx + 8, y: b.band > a.band ? into - 16 : into + 4, text: T('story.band.from', { n: a.band + 1 }) });
            }
            // Back to an earlier column of the same row, in a banded layout: over a track above the row
            else if (bands && a.r === b.r && b.c < a.c) {
                const y = row_top(a.r) - 14;
                pts.push([a.cx, a.y], [a.cx, y], [b.cx, y], [b.cx, b.y]);
            }
            // A missed deadline leaves an event downwards, so that it never runs through the ordinary path
            else if (timeout && b.r > a.r && b.c > a.c) pts.push([a.cx, a.y + a.h], [a.cx, b.cy], [b.x, b.cy]);
            else if (a.r === b.r && b.c > a.c) pts.push([a.x + a.w, a.cy], [b.x, b.cy]);
            else if (a.c === b.c) pts.push([a.cx, a.r < b.r ? a.y + a.h : a.y], [b.cx, a.r < b.r ? b.y : b.y + b.h]);
            else if (b.c - a.c > 2 && a.r !== b.r) {
                // A long way: along a clear track above the top row or below the bottom row
                const up = a.r < b.r || a.r === 0, y = up ? a.y - 18 : a.y + a.h + 18;
                pts.push([a.cx, up ? a.y : a.y + a.h], [a.cx, y], [b.cx, y], [b.cx, up ? b.y : b.y + b.h]);
            } else if (b.c > a.c) {
                // Leave sideways, turn in the gap before the target's column, arrive sideways
                const turn = b.x - GAP_X / 2;
                pts.push([a.x + a.w, a.cy], [turn, a.cy], [turn, b.cy], [b.x, b.cy]);
            } else pts.push([a.cx, a.r < b.r ? a.y + a.h : a.y], [a.cx, b.cy], [a.cx < b.cx ? b.x : b.x + b.w, b.cy]);
            const segs = [];
            for (let i = 1; i < pts.length; i++) {
                const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
                if (x1 === x2 && y1 === y2) continue;
                const horizontal = y1 === y2;
                segs.push({ x: Math.round(Math.min(x1, x2)), y: Math.round(Math.min(y1, y2)), len: Math.round(Math.abs(horizontal ? x2 - x1 : y2 - y1)), dir: horizontal ? (x2 > x1 ? 'r' : 'l') : (y2 > y1 ? 'd' : 'u') });
            }
            return segs;
        };
        const edges = workflow.edges.map(e => {
            const a = by_id[e.source_id], b = by_id[e.target_id];
            const segs = route(a, b, timeout_edges.has(e.id)), last = segs.at(-1);
            const tip = last.dir === 'r' ? [last.x + last.len, last.y] : last.dir === 'l' ? [last.x, last.y] : last.dir === 'd' ? [last.x, last.y + last.len] : [last.x, last.y];
            return { id: e.id, a: nodes.indexOf(a), b: nodes.indexOf(b), segs, tip: { x: tip[0], y: tip[1], dir: last.dir }, kind: timeout_edges.has(e.id) ? 'timeout' : 'flow' };
        });
        // Compensation is an association, not a path a token takes
        for (const a of workflow.activities) if (a.compensation) {
            const from = by_id[a.id], to = by_id[a.compensation.activity_id];
            edges.push({ id: `comp:${a.id}`, a: nodes.indexOf(from), b: nodes.indexOf(to), segs: route(from, to), tip: null, kind: 'undo' });
        }
        // Several edges from one band to the same node of another say so once
        const said = new Set();
        const kept_notes = notes.filter(n => { const k = `${n.band}|${n.text}`; if (said.has(k)) return false; said.add(k); return true; });
        return { id: workflow.id, name: workflow.name, width, height, nodes, edges, by_id, bands, notes: kept_notes };
    }
    const layouts = sample.workflows.map(layout);
    const layout_of = id => layouts.find(l => l.id === id);

    // ---------------------------------------------------------------------------
    // A run's journal, condensed into steps
    // ---------------------------------------------------------------------------
    const STATE = { idle: 0, running: 1, waiting: 2, done: 3, failed: 4, undone: 5, skipped: 6 };

    function facts(output, n = 3) {
        const value = output && typeof output === 'object' && output.output && typeof output.output === 'object' ? output.output : output;
        if (!value || typeof value !== 'object') return '';
        return Object.entries(value).filter(([k, v]) => !k.startsWith('_') && k !== 'usage' && (typeof v !== 'object' || v === null)).slice(0, n)
            .map(([k, v]) => T('story.fact', { field: k.replace(/_/g, ' '), value: typeof v === 'string' ? T('story.quoted', { text: short(v, 60) }) : v === true ? T('ui.yes') : v === false ? T('ui.no') : v })).join(', ');
    }
    const message_of = output => { const v = output?.output?.message ?? output?.message; return typeof v === 'string' ? v : undefined; };

    function condense(run, customer_name, day0) {
        const lay = layout_of(run.workflow_id);
        const when = t => T('story.when', { day: Math.floor((t - day0) / DAY) + 1, time: clock(t) });
        const steps = [], state = lay.nodes.map(() => STATE.idle), lit = lay.edges.map(() => 0);
        const pending_edges = [], tool_calls = {}, notes = {}, guarded = new Set();   // notes: detail gathered for a node until its next step
        const ix = id => lay.nodes.findIndex(n => n.id === id);
        const push = (e, kind, cap, extra = {}) => {
            const n = e.node_id ? ix(e.node_id) : -1;
            const det = [...(notes[n] || []), ...(extra.det || [])]; delete notes[n];
            for (const edge of pending_edges.splice(0)) lit[edge] = 1;
            if (extra.state !== undefined && n >= 0) state[n] = extra.state;
            for (const [node, value] of extra.also || []) state[node] = value;
            steps.push({ seq: e.seq, t: ms(e.time), when: when(ms(e.time)), n, kind, cap, det, link: extra.link, ...(extra.actor ? { actor: extra.actor } : {}), ...(extra.event_id ? { event_id: extra.event_id } : {}), ...(extra.short !== undefined ? { short: extra.short } : {}), ns: state.join(''), es: lit.join(''),
                raw: { id: e.id, seq: e.seq, time: e.time, type: e.type, ...(e.node_name ? { node_name: e.node_name } : {}), ...(e.attempt ? { attempt: e.attempt } : {}), ...(e.data ? { data: e.data } : {}) } });   // the journal record itself, for a reader who must see the evidence and not its summary
            return steps.length - 1;
        };
        const note = (e, label, text) => { const n = ix(e.node_id); (notes[n] ||= []).push([label, text]); };

        for (const e of run.events) {
            const d = e.data || {}, name = e.node_name, node = e.node_id ? lay.by_id[e.node_id] : undefined;
            switch (e.type) {
                case 'run.started': push(e, 'begin', T('story.run.started', { workflow: lay.name, customer: customer_name })); break;
                case 'token.moved': { const edge = lay.edges.findIndex(x => x.id === d.edge_id); if (edge >= 0) pending_edges.push(edge); break; }
                case 'token.created': if (d.reason === 'parallel_split') note(e, T('story.det.flow'), T('story.flow.split')); break;
                case 'activity.started':
                    push(e, 'start', T('story.step.start', { actor: d.actor_type, name, attempt: e.attempt > 1 ? e.attempt : 1 }), { state: STATE.running, actor: d.actor_type });
                    break;
                case 'meta.recorded':
                    if (d.subject === 'model_selection') note(e, T('story.det.model'), `${d.decision.replace(/^Use model /, '')}. ${d.rationale}`);
                    else push(e, 'engine', T('story.engine', { decision: d.decision }), { det: d.rationale ? [[T('story.det.why'), d.rationale]] : [] });
                    break;
                case 'reasoning.recorded':
                    if (d.source === 'decision_model') { note(e, T('story.det.model_reason'), d.confidence ? T('story.det.reason_confidence', { reason: d.rationale, pct: Math.round(d.confidence * 100) }) : d.rationale); break; }
                    push(e, 'reasoning', T('story.reasoning', { rationale: d.rationale }), {
                        det: [...(d.plan || []).map((p, i) => [T('story.det.plan', { n: i + 1 }), p]), ...(d.alternatives_considered || []).map(a => [T('story.det.set_aside'), a]), ...(d.confidence ? [[T('story.det.confidence'), T.percent(Math.round(d.confidence * 100))]] : [])],
                    });
                    break;
                case 'tool.invoked': tool_calls[d.call_id] = d; break;
                case 'guardrail.triggered': {
                    // A guardrail is told as a step of its own; the call it stopped is not told again
                    const found = (d.categories || []).map(c => c.replace(/_/g, ' ')).join(', ') || d.check;
                    const where = T(`story.guardrail.${['tool_result', 'output', 'input'].includes(d.stage) ? d.stage : 'other'}`, { tool: d.tool, name });
                    push(e, 'guardrail', T('story.guardrail', { action: d.action, where, found }), {
                        det: [[T('story.det.guardrail'), d.name], [T('story.det.check'), d.check], [T('story.det.found'), found], [T('story.det.at'), (d.stage || '').replace(/_/g, ' ')], [T('story.det.action'), d.action]],
                    });
                    if (d.call_id) guarded.add(d.call_id);
                    break;
                }
                case 'authorization.decided':
                    if (d.decision === 'deny') push(e, 'refused', T('story.refused', { name, who: d.principal.id, reason: String(d.reason).replace(/_/g, ' ') }), { det: [[T('story.det.who'), `${d.principal.id} (${d.principal.kind})`], [T('story.det.action'), String(d.action).replace(/_/g, ' ')], ...(d.rule ? [[T('story.det.rule'), d.rule]] : []), ...(d.message ? [[T('story.det.why'), d.message]] : [])] });
                    else if (d.approval) note(e, T('story.det.approval'), T('story.approval', { who: d.principal.id, given: d.approval.given, required: d.approval.required }));
                    break;
                case 'tool.completed': case 'tool.failed': {
                    if (e.type === 'tool.failed' && guarded.has(d.call_id)) break;
                    const call = tool_calls[d.call_id] || d, b = call.binding || {};
                    const what = b.kind === 'http' ? `${b.method} ${call.link}` : b.kind === 'jsonrpc' ? `JSON-RPC ${call.link}` : call.link;
                    const ok = e.type === 'tool.completed';
                    push(e, ok ? 'tool' : 'tool_failed', T(ok ? 'story.tool.ok' : 'story.tool.failed', { name, tool: d.tool, error: d.error?.message }), {
                        link: call.link,
                        det: [[T('story.det.call'), what], ...(call.arguments ? [[T('story.det.arguments'), JSON.stringify(call.arguments)]] : []), [T('story.det.result'), ok ? short(JSON.stringify(d.result ?? {}), 140) : T('story.tool.status', { error: d.error?.message, status: d.status })], ...(call.documentation ? [[T('story.det.documented'), call.documentation]] : [])],
                    });
                    break;
                }
                case 'contract.checked':
                    if (d.passed) note(e, T('story.det.contract'), T('story.contract.ok'));
                    else push(e, 'rejected', T('story.contract.refused', { name }), { det: d.violations.map(v => [T(v.kind === 'output_schema' ? 'story.det.schema' : 'story.det.condition'), v.message]) });
                    break;
                case 'verification.completed':
                    if (d.verdict === 'pass') note(e, T('story.det.verification'), T('story.verification.ok', { criteria: (d.criteria || []).map(c => c.criterion_name).join(', ') }));
                    else push(e, 'rejected', T('story.verification.failed', { name }), { det: (d.criteria || []).filter(c => !c.passed).map(c => [c.criterion_name, c.evidence]) });
                    break;
                case 'activity.failed':
                    push(e, 'failed', T('story.failed', { name, again: d.retryable ? 'yes' : 'no', error: d.error.message }), { state: d.retryable ? STATE.waiting : STATE.failed, det: [[T('story.det.error_code'), d.error.code], [T('story.det.retryable'), T(d.retryable ? 'ui.yes' : 'ui.no')]] });
                    break;
                case 'activity.retry_scheduled': note(e, T('story.det.retry'), T('story.retry', { n: d.next_attempt })); break;
                case 'activity.dead_lettered': note(e, T('story.det.set_aside'), T('story.dead_letter', { n: d.attempts })); break;
                case 'activity.completed': {
                    const told = message_of(d.output), human = d.actor_type === 'human';
                    const what = facts(d.output);
                    push(e, 'done', human ? T('story.done.person', { name, after: d.waited_ms ? T('story.done.after', { span: span(d.waited_ms) }) : '', what: what ? T('story.done.what', { what }) : '' })
                        : T('story.done', { name, attempt: d.attempts > 1 ? T('story.done.attempt', { n: d.attempts }) : '', rest: told ? T('story.done.told', { customer: customer_name, text: short(told, 130) }) : what ? T('story.done.facts', { what }) : T('story.done.end') }),
                        { state: STATE.done, det: told ? [[T('story.det.message'), told]] : [] });
                    if (told) steps.at(-1).told = told;
                    break;
                }
                case 'token.joined': note(e, T('story.det.flow'), T('story.flow.joined')); break;
                case 'decision.evaluated': {
                    const inputs = Object.entries(d.inputs || {}).map(([k, v]) => `${k.replace(/_/g, ' ')} ${v}`).join(', ');
                    const rule = d.matched_rules?.[0];
                    const cap = d.method === 'model'
                        ? T('story.decision.model', { inputs, name, option: d.outputs.option, pct: Math.round(d.outputs.confidence * 100) })
                        : T('story.decision.rule', { name, rule: rule?.description ? T('story.decision.rule_name', { rule: rule.description }) : '', outputs: Object.entries(d.outputs || {}).map(([k, v]) => `${k} ${v}`).join(', ') });
                    // the short form a film shows: which rule decided, not the fields it wrote
                    const short_cap = d.method === 'model' ? undefined : rule?.description ? T('story.decision.rule_short', { name, rule: rule.description }) : '';
                    push(e, d.method === 'model' ? 'model_decision' : 'decision', cap, { state: STATE.done, short: short_cap, det: [[T('story.det.inputs'), inputs], ...(rule ? [[T('story.det.rule'), `${rule.input_entries.join(` ${T('ui.and')} `)}${rule.description ? ` (${rule.description})` : ''}`]] : [[T('story.det.rules'), T('story.det.none_matched')]]), ...(d.model ? [[T('story.det.allowed'), T('story.det.allowed_text')], [T('story.det.least_confidence'), T.percent(Math.round(d.model.min_confidence * 100))]] : [])] });
                    steps.at(-1).model = d.method === 'model';
                    break;
                }
                case 'timer.fired': push(e, 'timer', T('story.timer', { name }), { state: STATE.done }); break;
                case 'event.waiting':
                    push(e, 'wait', T('story.wait', { event: d.name, until: d.due_at ? T('story.wait.until', { date: date(ms(d.due_at)) }) : '' }), { state: STATE.waiting, det: [...(d.correlation_key ? [[T('story.det.matched'), `${d.correlation_key} = ${d.correlation_value}`]] : []), ...(d.due_at ? [[T('story.det.deadline'), `${date(ms(d.due_at))}, ${clock(ms(d.due_at))}`]] : [])] });
                    break;
                case 'event.received': push(e, 'received', T('story.received', { event: d.name }), { state: STATE.done, event_id: d.event_id, det: [[T('story.det.from'), d.source], [T('story.det.event_id'), d.event_id]] }); break;
                case 'event.timed_out': push(e, 'timeout', T('story.timed_out', { event: d.name }), { state: STATE.skipped }); steps.at(-1).event_name = d.name; break;
                case 'event.published': push(e, 'published', T('story.published', { event: d.name }), { state: STATE.done, det: [[T('story.det.event_id'), d.event_id], [T('story.det.data'), JSON.stringify(d.data)]] }); break;
                case 'token.waiting': push(e, 'human_wait', T('story.human_wait', { name }), { state: STATE.waiting }); break;
                case 'activity.compensated':
                    push(e, 'undone', T('story.undone', { name, undone: d.compensates_activity_name }), { state: STATE.done, also: [[lay.nodes.findIndex(n => n.id === d.compensates_activity_id), STATE.undone]] });
                    { const edge = lay.edges.findIndex(x => x.id === `comp:${d.compensates_activity_id}`); if (edge >= 0) { lit[edge] = 1; steps.at(-1).es = lit.join(''); } }
                    break;
                case 'token.completed': if (d.end_event) push(e, 'end', T('story.end', { name }), { state: STATE.done }); break;
                case 'token.cancelled': if (node) { state[ix(e.node_id)] = STATE.skipped; } break;
                case 'run.completed': push(e, 'outcome_ok', T('story.run.completed', { steps: d.steps, cost: d.cost ? T('story.run.cost', { tokens: d.input_tokens + d.output_tokens, cost: T.fixed(d.cost, 3) }) : '' })); break;
                case 'run.failed': push(e, 'outcome_failed', T('story.run.failed', { error: d.errors?.[0]?.message, undone: d.compensation?.attempted ? T('story.run.undone', { done: d.compensation.succeeded, n: d.compensation.attempted }) : '' })); break;
                case 'run.cancelled': push(e, 'outcome_cancelled', T('story.run.withdrawn', { reason: d.reason.replace(/^journey \w+: /, '').replace(/^The c/, 'the c') })); break;
                default: break;
            }
        }
        return steps;
    }

    // ---------------------------------------------------------------------------
    // A journey, as beats
    // ---------------------------------------------------------------------------
    /**
     * Sentences for particular business events, by type: (name, data) => [title, sentence], or as data,
     * { "title": "…", "sentence": "{name} uploads {documents, plural, one {# document} other {# documents}}." }, a message with
     * {name} and the event's data (with "translations" for other languages). Without one, the touchpoint's name is used.
     */
    const EVENT_SENTENCE = options.sentences || {};
    const flat = (data, at = '', out = {}) => { for (const [k, v] of Object.entries(data || {})) { if (v && typeof v === 'object' && !Array.isArray(v)) flat(v, `${at}${k}.`, out); else out[at + k] = v; } return out; };
    const sentence = (type, name, data) => {
        const s = EVENT_SENTENCE[type];
        if (typeof s === 'function') return s(name, data, T);
        if (s && typeof s === 'object' && typeof s.sentence === 'string') { const v = { ...flat(data), name }; return [T.format(s.title || type, v), T.format(s.sentence, v)]; }
        return null;
    };
    /** The tag on a box: who does the activity, or what kind of event it is; tk is the same as a key, for a view to say in its language */
    const tag_of = n => {
        const tk = n.kind === 'activity' ? (n.handler ? 'undo' : ['ai_agent', 'human', 'application', 'robot'].includes(n.actor) ? n.actor : 'application') : n.kind === 'decision' ? 'decision' : ['start', 'end', 'timer', 'wait', 'publish'].includes(n.mode) ? n.mode : 'event';
        return { tag: T(`story.tag.${tk}`), tk };
    };

    function tell(entry, definition) {
        const { instance, runs } = entry;
        const name = entry.subject_name || named(instance.data) || (people.find(p => p.id === instance.subject_key) || {}).name || instance.subject_key;
        // An event the subject does not send comes from the organisation's own systems
        const from_subject = new Set(definition.touchpoints.filter(t => t.on.event && t.direction === 'inbound' && t.party === 'subject').map(t => t.on.event));
        const day0 = Math.floor(ms(instance.started_at) / DAY) * DAY, start = ms(instance.started_at);
        const when = t => T('story.when', { day: Math.floor((t - day0) / DAY) + 1, time: clock(t) });
        const stage_name = id => definition.stages.find(s => s.id === id)?.name;
        // The stage a run serves is the one the journey instance records for it (spec 23), whatever stage the journey is in while the run goes on
        const run_list = runs.map(r => {
            const recorded = instance.runs.find(x => x.run_id === r.run_id);
            return { run_id: r.run_id, wf: layouts.findIndex(l => l.id === r.workflow_id), name: layout_of(r.workflow_id).name, stage: recorded.stage_id ?? r.stage_id, status: recorded.status, steps: condense(r, name, day0) };
        });
        const run_ix = id => run_list.findIndex(r => r.run_id === id);

        const beats = [];
        // The record is in causal order. Where a clock reading runs backwards, the order wins
        let latest = 0;
        const add = (order, t, lane, kind, title, cap, extra = {}) => { if (order % 1000 === 0) { t = latest = Math.max(latest, t); extra = { src: order / 1000, ...extra }; } beats.push({ order, t, lane, kind, title, cap, ...extra }); };
        const first_event = instance.events.findIndex(e => e.type === 'journey.event_received');
        const moods = [], contacts = [];
        instance.events.forEach((e, i) => {
            const d = e.data || {}, t = ms(e.time), order = i * 1000, r = e.run_id ? run_ix(e.run_id) : undefined;
            switch (e.type) {
                case 'journey.started': break;
                case 'journey.touchpoint': contacts.push({ i, t, r, d }); break;
                case 'journey.sentiment_changed': moods.push({ i, d }); break;
                case 'journey.event_received': {
                    const inner = d.source?.startsWith('urn:awa:run:');
                    const system = definition.touchpoints.length > 0 && !from_subject.has(d.name);
                    const [title, cap] = inner ? [T('story.announced.title', { event: d.name }), T('story.announced', { event: d.name })] : (sentence(d.name, name, d.data || {}) || [d.name, system ? T('story.event.received', { event: d.name }) : T('story.event.subject', { name, event: d.name })]);
                    // The event that began the journey is told first, although the record creates the journey a moment before it
                    add(i === first_event ? -1 : order, t, inner ? 'work' : system ? 'tech' : 'world', inner ? 'announced' : system ? 'signal' : 'event', title, cap, { outside: !inner, src: i, event_id: d.event_id, ...(!inner && !EVENT_SENTENCE[d.name] ? { plain: true } : {}) });
                    break;
                }
                case 'journey.stage_entered': add(order, t, 'journey', 'stage_in', d.stage_name, T('story.stage.entered', { stage: d.stage_name })); break;
                case 'journey.stage_completed': add(order, t, 'journey', 'stage_out', T('story.stage.completed.title', { stage: d.stage_name }), T('story.stage.completed', { stage: d.stage_name, span: span(d.duration_ms) })); break;
                case 'journey.run_started': add(order, t, 'work', 'run_in', d.workflow_name, T('story.workflow.started', { workflow: d.workflow_name }), { run: r, opens: r }); break;
                case 'journey.run_ended':
                    add(order, t, 'work', d.status === 'completed' ? 'run_out' : d.status === 'failed' ? 'run_failed' : 'run_cancelled', T('story.workflow.ended.title', { workflow: d.workflow_name, status: d.status }),
                        T(d.status === 'completed' ? 'story.workflow.finished' : d.status === 'failed' ? 'story.workflow.failed' : 'story.workflow.withdrawn', { workflow: d.workflow_name, error: d.error }), { run: r, opens: r });
                    break;
                case 'journey.goal_reached': add(order, t, 'journey', 'goal', T('story.goal.title', { goal: d.goal_name }), T('story.goal', { goal: d.goal_name, goal_lower: d.goal_name.toLowerCase() }), { goal: d.goal_name }); break;
                case 'journey.stalled': add(order, t, 'journey', 'stalled', T('story.stalled.title'), d.max_duration ? T('story.stalled.time', { stage: d.stage_name, span: span(d.in_stage_ms), max: iso_span(d.max_duration) }) : T('story.stalled.failed', { stage: d.stage_name || stage_name(e.stage_id), reason: d.reason || T('story.stalled.run_failed') }), { outside: !!d.max_duration }); break;
                case 'journey.completed': {
                    const missed = definition.goals.filter(g => !instance.goals_reached.includes(g.id)).map(g => g.name);
                    add(order, t, 'journey', 'completed', T('story.completed.title'), missed.length ? T('story.completed.missed', { missed: missed.join(', '), missed_lower: missed.map(g => g.toLowerCase()).join(', ') }) : T('story.completed'));
                    break;
                }
                case 'journey.abandoned': add(order, t, 'journey', 'abandoned', d.reason || T('story.abandoned.title'), T('story.abandoned', { reason: d.reason || '' })); break;
                default: break;
            }
        });

        // What happened inside the runs that the customer saw, or that changed the course of the journey
        run_list.forEach((run, r) => {
            // A step is told after the journey event that caused it: the start of the run, or the business event that woke it
            let after = instance.events.findIndex(e => e.type === 'journey.run_started' && e.run_id === run.run_id);
            run.steps.forEach((step, s) => {
                if (step.kind === 'received') { const id = step.event_id; const at = instance.events.findIndex(e => e.type === 'journey.event_received' && e.data.event_id === id); if (at >= 0) after = at; }
                const node = step.n >= 0 ? layouts[run.wf].nodes[step.n] : undefined;
                const order = after * 1000 + 1 + s, link = { run: r, opens: r, step: s };
                if (step.told) add(order, step.t, 'world', 'told', node.name, T('story.told', { name, text: short(step.told, 150) }), link);
                else if (step.kind === 'timeout') add(order, step.t, 'world', 'timeout', T('story.timeout.title'), T('story.timeout', { event: step.event_name, name }), { ...link, outside: true });
                else if (step.kind === 'human_wait') add(order, step.t, 'work', 'human_wait', T('story.human_wait.title', { node: node.name }), T('story.human_wait.beat', { node: node.name }), link);
                else if (step.kind === 'done' && node.actor === 'human') add(order, step.t, 'work', 'human_done', T('story.human_done.title', { node: node.name }), step.cap, { ...link, outside: true });
                else if (step.kind === 'model_decision') add(order, step.t, 'work', 'model_decision', T('story.model_decision.title', { node: node.name }), step.cap, link);
                else if (step.kind === 'undone') add(order, step.t, 'work', 'undone', node.name, step.cap, link);
            });
        });

        // Touchpoints: who was in contact, over what, and what changed hands (spec 19.8)
        for (const contact of contacts) {
            const d = contact.d;
            // A reference names one thing: a number or a text. A list or a record in its place is left out
            const named_one = ref => typeof ref === 'number' || (typeof ref === 'string' && !ref.includes('[object Object]'));
            const artefacts = (d.artefacts || []).map(a => (a.reference === undefined || named_one(a.reference) ? a : (({ reference, ...rest }) => rest)(a)));
            // A moment of truth (AEP 0005): the definition says which contacts decide how the party judges the organisation
            const defined = (definition.touchpoints || []).find(t => (d.touchpoint_id !== undefined && t.id === d.touchpoint_id) || (d.touchpoint_id === undefined && t.name === d.name));
            const tp = { name: d.name, party: d.party, direction: d.direction, channel: d.channel, technology: d.technology || '', artefacts, link: d.link, ...(defined && defined.moment_of_truth === true ? { truth: true } : {}) };
            const things = tp.artefacts.map(a => `${a.name.toLowerCase()}${a.reference ? ` ${a.reference}` : ''}`).join(', ');
            let beat = d.event_id ? beats.find(b => b.event_id === d.event_id)
                : d.party === 'subject' ? beats.find(b => b.run === contact.r && b.t === contact.t && b.step !== undefined && !b.tp) : undefined;
            if (!beat) {
                const partner = d.party !== 'subject';
                add(contact.i * 1000 + 0.5, contact.t, partner ? 'tech' : 'world', partner ? 'partner' : 'told', d.name,
                    partner ? T('story.partner', { party: d.party, technology: tp.technology, things: things ? T('story.partner.things', { things }) : '' }) : T('story.tp.subject', { name, tp: d.name, tp_lower: `${d.name.charAt(0).toLowerCase()}${d.name.slice(1)}` }), { run: contact.r, opens: contact.r });
                beat = beats.at(-1);
            }
            beat.tp = tp; beat.src = Math.max(beat.src ?? 0, contact.i);
            if (d.party === 'subject') beat.title = d.name;
            // An event told by no sentence of its own is told by its touchpoint: "Tomás Reyes uploads the documents."
            if (beat.plain && d.direction === 'inbound') beat.cap = T(d.party === 'subject' ? 'story.tp.subject' : 'story.tp.party', { name, party: d.party, tp: d.name, tp_lower: `${d.name.charAt(0).toLowerCase()}${d.name.slice(1)}` });
        }

        beats.sort((a, b) => a.order < 0 ? -1 : b.order < 0 ? 1 : a.t - b.t || a.order - b.order);

        // Mood: each change belongs to the moment that caused it. A wait is felt at the reply that ends it
        for (const mood of moods) {
            const sourced = beats.filter(b => b.src !== undefined);
            const target = mood.d.on === 'waited' ? sourced.filter(b => b.src > mood.i && b.tp).sort((a, b) => a.src - b.src)[0] : sourced.filter(b => b.src < mood.i).sort((a, b) => b.src - a.src)[0];
            if (!target) continue;
            target.mood_set = mood.d.value;
            (target.mood_why ||= []).push({ basis: mood.d.basis, reason: mood.d.reason || '', change: Math.round((mood.d.value - mood.d.previous) * 100) / 100 });
        }
        let mood = instance.events[0]?.data?.sentiment ?? definition.sentiment?.initial ?? null;
        const mood_start = mood;
        for (const b of beats) { if (b.mood_set !== undefined) mood = b.mood_set; b.mood = mood; delete b.mood_set; delete b.src; delete b.event_id; delete b.plain; }
        let stage = -1;
        beats.forEach((b, i) => {
            if (b.kind === 'stage_in') stage = definition.stages.findIndex(s => s.name === b.title);
            b.stage = Math.max(stage, 0); b.when = when(b.t);
            const gap = i ? b.t - beats[i - 1].t : 0;
            if (gap >= 30 * MIN) b.gap = T('story.later', { span: span(gap) });
            delete b.order;
        });
        run_list.forEach((run, r) => { const mine = beats.map((b, i) => (b.run === r ? i : -1)).filter(i => i >= 0); run.b0 = mine[0]; run.b1 = mine.at(-1); });

        const end_kind = instance.status === 'completed' ? 'completed' : instance.status === 'abandoned' ? 'abandoned' : instance.stalled ? 'stalled' : 'active';
        const end_label = end_kind === 'abandoned' ? beats.find(b => b.kind === 'abandoned')?.title || T('story.end.abandoned') : T(`story.end.${end_kind}`);
        return {
            id: instance.subject_key, name, summary: entry.summary || definition.description || '',
            mood_from: (sample.journeys.find(j => j.instances.some(e => e.instance.id === instance.events[0]?.data?.sentiment_carried_from)) || {}).definition?.name || null, claim: instance.data.claim_id || '', mood_start, mood_end: mood,
            ending: { kind: end_kind, label: end_label }, start,
            end: instance.ended_at ? ms(instance.ended_at) : beats.at(-1).t,
            goals: definition.goals.map(g => ({ name: g.name, reached: instance.goals_reached.includes(g.id) })),
            stages: instance.stage_history.map(h => ({ stage: definition.stages.findIndex(s => s.id === h.stage_id), from: ms(h.entered_at), to: h.left_at ? ms(h.left_at) : null })),
            beats, runs: run_list,
        };
    }

    // All journeys of one kind on one clock: the moments worth stopping at
    const KEY = new Set(['event', 'timeout', 'run_failed', 'goal', 'stalled', 'completed', 'abandoned', 'model_decision', 'human_done']);


    const journeys = sample.journeys.map(({ definition, instances }) => {
        const told = instances.filter(entry => entry.instance.events.length).map(entry => ({ c: people.findIndex(p => p.id === entry.instance.subject_key), ...tell(entry, definition) }));
        if (!told.length) return null;
        const t0 = Math.min(...told.map(c => c.start)), t1 = Math.max(...told.map(c => c.beats.at(-1).t));
        const all = told.flatMap((c, ci) => c.beats.map((b, bi) => ({ t: b.t, c: ci, b: bi, kind: b.kind, when: T('story.moment', { date: date(b.t), time: clock(b.t) }), cap: b.cap })).filter(x => KEY.has(x.kind))).sort((a, b) => a.t - b.t || a.c - b.c);
        for (const moment of all) {
            moment.counts = definition.stages.map((_, s) => {
                const count = { here: 0, done: 0, stalled: 0, left: 0 };
                for (const c of told) {
                    const seg = c.stages.find(x => x.stage === s && x.from <= moment.t);
                    if (!seg) continue;
                    const stalled_at = c.beats.find(b => b.kind === 'stalled' && b.stage === s)?.t, left_at = c.ending.kind === 'abandoned' ? c.end : undefined;
                    if (left_at !== undefined && left_at <= moment.t && (seg.to === null || seg.to >= left_at)) count.left++;
                    else if (seg.to !== null && seg.to <= moment.t) count.done++;
                    else if (stalled_at !== undefined && stalled_at <= moment.t) count.stalled++;
                    else count.here++;
                }
                return count;
            });
        }
        const uniq = list => [...new Set(list)];
        const moods = told.map(c => c.mood_end).filter(m => m !== null);
        return {
            id: definition.id, name: definition.name, description: definition.description, t0, t1,
            stages: definition.stages.map(s => ({ id: s.id, name: s.name, max: iso_span(s.max_duration) })), goals: definition.goals.map(g => g.name),
            scale: definition.sentiment ? { min: definition.sentiment.min, max: definition.sentiment.max } : null,
            // The rows of the technology and exchange lanes, in order of first use across the journey's definition
            technologies: uniq(definition.touchpoints.map(t => t.technology).filter(Boolean)),
            kinds: uniq(definition.touchpoints.flatMap(t => t.exchanges.map(x => definition.artefacts.find(a => a.id === x.artefact).kind))),
            outcome: { completed: told.filter(c => c.ending.kind === 'completed').length, stalled: told.filter(c => c.ending.kind === 'stalled').length, left: told.filter(c => c.ending.kind === 'abandoned').length, mood: moods.length ? Math.round(moods.reduce((a, b) => a + b, 0) / moods.length * 100) / 100 : null,
                goals: definition.goals.map(g => ({ name: g.name, reached: told.filter(c => c.goals.find(x => x.name === g.name).reached).length })) },
            instances: told, all,
        };
    });

    const kept = journeys.filter(Boolean);
    const story = {
        as_of: sample.as_of, lang,
        customers: people.map((p, i) => ({ ...p, life: kept.map((j, ji) => ({ j: ji, i: j.instances.findIndex(x => x.c === i) })).filter(x => x.i >= 0) })),
        transitions: (sample.transitions || []).map(t => ({ from: kept.findIndex(j => j.id === t.from), to: kept.findIndex(j => j.id === t.to), count: t.count })).filter(t => t.from >= 0 && t.to >= 0),
        workflows: layouts.map(l => ({
            name: l.name, width: l.width, height: l.height,
            nodes: l.nodes.map(n => ({ name: n.name, kind: n.kind, x: Math.round(n.x), y: Math.round(n.y), w: n.w, h: n.h, ...tag_of(n), mode: n.mode || n.actor || 'decision', ...(l.bands ? { band: n.band } : {}) })),
            edges: l.edges.map(e => ({ a: e.a, b: e.b, kind: e.kind, segs: e.segs, tip: e.tip })),
            // A banded layout: each band's label and extent, and where an edge leaves for, or arrives from, another band
            ...(l.bands ? { bands: l.bands.map(b => ({ label: b.label, x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1 })), notes: l.notes.map(n => ({ band: n.band, x: Math.round(n.x), y: Math.round(n.y), text: n.text, ...(n.align ? { align: n.align } : {}) })) } : {}),
        })),
        journeys: kept,
    };
    return story;
}

root.AWA_build_story = build_story;
if (typeof module !== 'undefined' && module.exports) module.exports = { build_story, name_lines, text_width };
})(typeof window !== 'undefined' ? window : globalThis);
