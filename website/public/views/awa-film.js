// AWA film: the storyboard of a storytelling film, written from a journey record
//
// The film follows one customer through their journey, goes down into the work behind the moments that
// matter (a guardrail, a refusal, a decision, a person asked), then widens to every customer, the measures and
// what to change first. The journey view plays it (awa-film-player.js).
//
// Every caption is a sentence the story builder wrote from the record, or a count over it. No model, no clock
// and no DOM: the same story and options give the same film.
//
//   const { storyboard } = require('./awa-film.js');            // or window.AWA_FILM in a page
//   const film = storyboard(build_story(portfolio, options), { record: portfolio, customer: 'APP-24002' });
(function (root) {
'use strict';

const DAY = 86400000, HOUR = 3600000, MIN = 60000;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
/** A text cut at a word, so that it stays readable in the time a caption has */
function cut(text, max) {
    const t = String(text ?? '').replace(/\s+/g, ' ').trim();
    if (t.length <= max) return t;
    const head = t.slice(0, max - 1), at = head.lastIndexOf(' ');
    return `${(at > max * .6 ? head.slice(0, at) : head).replace(/[\s,;:.“(]+$/, '')}…`;
}
/** How long a sentence stays on screen: time to see the picture, then to read */
const reading = text => clamp(1400 + String(text).split(/\s+/).length * 300, 2800, 7500);
const span = ms => ms >= 2 * DAY ? `${Math.round(ms / DAY)} days` : ms >= HOUR ? plural(Math.round(ms / HOUR), 'hour') : ms >= MIN ? plural(Math.round(ms / MIN), 'minute') : 'under a minute';

function measures_module() {
    if (typeof root.AWA_MEASURES !== 'undefined') return root.AWA_MEASURES;
    if (typeof require === 'function' && typeof __dirname === 'string') {
        const fs = require('fs'), path = require('path'), vm = require('vm'), ctx = {};
        vm.runInNewContext(`${fs.readFileSync(path.join(__dirname, 'awa-kpis.js'), 'utf8')}\n;this.M = AWA_MEASURES;`, ctx);
        return ctx.M;
    }
    return null;
}

// What a moment is worth on screen. Moments of a customer's journey, then steps of a run
const BEAT = { event: 5, told: 3, timeout: 6, stalled: 8, abandoned: 8, completed: 8, goal: 6, human_done: 4, run_failed: 7, run_cancelled: 5, undone: 5, partner: 1 };
const STEP = { guardrail: 8, refused: 8, outcome_failed: 7, tool_failed: 7, rejected: 6, model_decision: 6, human_wait: 5, undone: 5, decision: 4, reasoning: 4 };

/** The sentence of a moment as a caption: a decision says which rule decided, not the fields it wrote. Empty when it says nothing a viewer can use */
function caption(moment) {
    const text = String(moment.cap || '');
    if (moment.kind !== 'decision') return text;
    const rule = /^(.*? is decided by rule “.+?”)(?::|\.|$)/.exec(text);
    return rule ? `${rule[1]}.` : '';
}

/** Who acted, as the film's record names them */
function actor_of(moment, is_step) {
    const k = moment.kind;
    if (k === 'guardrail' || k === 'refused') return k;
    if (k === 'reasoning' || k === 'model_decision' || /^An AI agent /.test(moment.cap)) return 'agent';
    if (k === 'human_wait' || k === 'human_done') return 'person';
    if (is_step) return 'system';
    if (moment.lane === 'journey') return 'journey';
    if (moment.lane === 'world' && k === 'event') return !moment.tp || moment.tp.party === 'subject' ? 'customer' : 'partner';
    return 'system';
}

/** The customer whose journey has the most to show: the work, the moments that matter, and an ending reached */
function richest(journey) {
    let best = 0, score = -1;
    journey.instances.forEach((inst, i) => {
        const kinds = new Set(inst.runs.flatMap(r => r.steps.map(s => s.kind)).filter(k => STEP[k]));
        const s = Math.min(inst.beats.length, 60) / 4 + kinds.size * 4 + inst.runs.length * 2 + (inst.ending?.kind === 'completed' ? 6 : 0) + (inst.goals || []).filter(g => g.reached).length * 2;
        if (s > score) { score = s; best = i; }
    });
    return best;
}
const fold = t => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** Which journey and customer the film follows: those asked for, else the richest. Throws when one asked for is not there */
function choose(story, { journey, customer }) {
    let js = story.journeys.map((j, k) => k);
    if (journey) {
        js = js.filter(k => fold(story.journeys[k].name) === fold(journey) || story.journeys[k].id === journey);
        if (!js.length) throw new Error(`There is no journey “${journey}” in this record. Journeys: ${story.journeys.map(j => j.name).join(', ')}.`);
    }
    if (customer) {
        const is = (j, i) => fold(i.name) === fold(customer) || fold(i.id) === fold(customer) || fold(story.customers[i.c]?.id) === fold(customer);
        const found = js.flatMap(j => story.journeys[j].instances.flatMap((inst, i) => (is(j, inst) ? [{ j, i, size: inst.beats.length }] : [])));
        if (!found.length) throw new Error(`There is no customer “${customer}” in ${journey ? 'that journey' : 'this record'}.`);
        return found.sort((a, b) => b.size - a.size)[0];
    }
    const j = js.map(k => ({ k, n: Math.max(0, ...story.journeys[k].instances.map(i => i.beats.length + i.runs.length * 8)) })).sort((a, b) => b.n - a.n)[0].k;
    return { j, i: richest(story.journeys[j]) };
}

/** The measures the film ends on, by the code the measures page uses; a rate over few is shown as a count */
function measure_tiles(record, journey_id) {
    const M = measures_module(), J = (record?.journeys || []).find(x => x.definition.id === journey_id);
    if (!M || !J) return [];
    const R = M.compute_measures({ ...record, journeys: [J], runs: [] }), t = R.totals, few = 10;
    const rate = (key, label, of) => { const m = t[key]; return m && m.value !== null && m.n ? [label, m.n < few ? `${Math.round(m.value * m.n)} of ${m.n}` : `${Math.round(m.value * 100)}%`, m.n < few ? of : `${Math.round(m.value * m.n)} of ${m.n} ${of}`] : null; };
    const money = v => `${R.currency || ''} ${v >= 100 ? v.toFixed(0) : v >= 1 ? v.toFixed(2) : Number(v.toPrecision(2))}`.trim();
    const cost = t['journey.cost_per_journey'], long = t['journey.duration_median_ms'], stuck = t['journey.stalled_now'];
    return [
        rate('journey.completion_rate', 'Reached the end', 'journeys'), rate('journey.goal_attainment', 'Reached the goal', 'journeys'), rate('workflow.automation_rate', 'Done without a person', 'steps'),
        long && long.value !== null && long.n ? ['Time to the end', span(long.value), `median of ${long.n}`] : null,
        cost && cost.value ? ['Cost per journey', money(cost.value), `over ${plural(cost.n, 'journey')}`] : null,
        stuck && stuck.value !== null ? ['Stuck now', String(stuck.value), stuck.value ? 'someone needs to act' : 'nobody is waiting on us'] : null,
    ].filter(Boolean);
}

/**
 * The storyboard of a film.
 * @param story    what the story builder made (journey-story-builder.js)
 * @param options  {
 *   record?           the portfolio the story was built from: gives the closing measures
 *   recommendations?  a result of awa-recommendations.js: gives "what to change first"
 *   journey?, customer?   whom to follow, by name or id; default: the one with the most to show
 *   title?, opening?, closing?   the words of the opening and closing cards
 *   subject?          [singular, plural], what a customer is called
 *   seconds?          the length aimed at, 60 to 300; default 150
 *   simulated?        says on the cards that the record is simulated
 * }
 * @returns { title, journey, customer, duration_ms, chapters: [{ name, at }], scenes: [...] }
 *   A scene: { ms, at, chapter, say?, place?, sweep?, card?, tiles?, lines: [{ actor, when, text }], now?: { who, what, chips }, counts?: [[label, value]] }.
 *   `place` is a place of the journey view (level/journey/customer/run/position); `sweep` moves its last part from 0 to that many.
 */
function storyboard(story, options = {}) {
    if (!story?.journeys?.some(j => j.instances.length)) throw new Error('This record holds no journey yet: there is nothing to film.');
    const { j, i } = choose(story, options), J = story.journeys[j], I = J.instances[i];
    const noun = Array.isArray(options.subject) && options.subject.length === 2 ? options.subject.map(String) : ['customer', 'customers'];
    const target = clamp(Number(options.seconds) || 150, 60, 300) * 1000;
    const many = J.instances.length > 1, first = I.name.split(' ')[0].length > 2 ? I.name.split(' ')[0] : I.name;

    // ------------------------------------------------ the moments worth showing, in the order they happened
    const seen = new Set(), moments = [];
    const add = m => { if (!m.say || seen.has(m.say)) return; seen.add(m.say); moments.push(m); };
    // The film opens on the first thing the customer does or hears, not on a signal between systems
    const opens = Math.max(0, I.beats.findIndex(b => b.kind === 'event' || b.kind === 'told'));
    I.runs.forEach((run, r) => run.steps.forEach((s, k) => {
        if (STEP[s.kind]) add({ t: s.t, order: 1, kind: s.kind, worth: STEP[s.kind], say: caption(s), place: ['run', j, i, r, k].join('/'), actor: actor_of(s, true), when: s.when, run: r });
    }));
    I.beats.forEach((b, k) => {
        const ends = k === opens || k === I.beats.length - 1;
        if (BEAT[b.kind] || ends) add({ t: b.t, order: 0, kind: b.kind, worth: ends ? 99 : BEAT[b.kind], say: b.cap, place: ['story', j, i, 0, k].join('/'), actor: actor_of(b), when: b.when, beat: k });
    });
    moments.sort((a, b) => a.t - b.t || a.order - b.order || (a.beat ?? 0) - (b.beat ?? 0));

    // Room left for the customer once the cards and the wider views have theirs
    const wide = many ? clamp(J.all.length * 220, 7000, 12000) : 0;
    const others = 5500 + 7000 + (many ? 4500 + wide + 5000 : 0) + 4500 + (options.record ? 7500 : 0) + (options.recommendations ? 5000 : 0);
    let room = Math.max(target - others, 30000);
    const taken = new Set(), used = new Map(), stages = new Set();
    const stage_at = m => { let s = 0; for (const b of I.beats) { if (b.t > m.t) break; if (b.stage !== undefined) s = b.stage; } return m.beat !== undefined ? I.beats[m.beat].stage ?? s : s; };
    for (const m of moments) m.stage = stage_at(m);
    for (;;) {
        // The best moment left: the first of its kind and of its stage counts for more than one more of the same
        let best = null, score = 0;
        for (const m of moments) {
            if (taken.has(m)) continue;
            const s = m.worth - (m.worth === 99 ? 0 : (used.get(m.kind) || 0) * 1.6) + (stages.has(m.stage) ? 0 : 3);
            if (s > score) { score = s; best = m; }
        }
        if (!best) break;
        const ms = reading(cut(best.say, 170));
        if (ms > room && best.worth !== 99) break;
        taken.add(best); used.set(best.kind, (used.get(best.kind) || 0) + 1); stages.add(best.stage); room -= ms;
    }

    // ------------------------------------------------ the scenes
    const scenes = [], chapters = [];
    const chapter = name => { if (chapters[chapters.length - 1]?.name !== name) chapters.push({ name }); return chapters.length - 1; };
    const push = scene => scenes.push({ lines: [], ...scene, chapter: scene.chapter ?? chapters.length - 1 });
    const steps_before = t => I.runs.flatMap(r => r.steps).filter(s => s.t <= t);
    /** The journey so far, counted from the record up to a moment */
    const counts = t => {
        const s = steps_before(t), n = k => s.filter(x => x.kind === k).length;
        return [['Steps done', n('done')], ['Systems called', n('tool')], ['Asked of a person', n('human_wait')], ['Time passed', t > I.start ? span(t - I.start) : 'just started']];
    };
    const mood_word = v => v >= 1.5 ? 'delighted' : v >= .5 ? 'pleased' : v > -.5 ? 'neutral' : v > -1.5 ? 'unhappy' : 'upset';
    const now = m => {
        let mood = I.mood_start, ended = null;
        for (const b of I.beats) { if (b.t > m.t || (m.beat !== undefined && I.beats.indexOf(b) > m.beat)) break; if (typeof b.mood === 'number') mood = b.mood; if (['completed', 'abandoned', 'stalled'].includes(b.kind)) ended = b.kind; }
        const chips = [[J.stages[m.stage]?.name || '', 'acc']];
        if (ended) chips.push(ended === 'completed' ? ['complete', 'ok'] : ended === 'stalled' ? ['stalled: needs someone', 'wait'] : ['left', 'soft']);
        if (typeof mood === 'number') chips.push([`mood ${mood_word(mood)}`, mood >= .5 ? 'ok' : mood > -.5 ? 'soft' : 'wait']);
        return { who: I.name, what: I.summary ? cut(I.summary, 90) : J.name, chips: chips.filter(c => c[0]) };
    };

    const simulated = options.simulated ? 'Simulated record' : '';
    const title = cut(options.title || `${I.name}: ${J.name}`, 90);
    chapter('Opening');
    push({ ms: 5500, card: { tag: simulated || 'From the record', title, text: cut(options.opening || J.description || `${I.name}'s journey, from the first moment to the last.`, 320),
        points: ['The journey, moment by moment', ...(I.runs.length ? ['The work behind it'] : []), ...(many ? [`Every ${noun[0]}`] : [])] } });
    if (many) {
        const say = `${WORDS[J.instances.length] || J.instances.length} ${noun[1]} on this journey. We follow ${I.name}.`;
        push({ ms: reading(say), place: ['journey', j, i, 0, 0].join('/'), say, now: { who: I.name, what: J.name, chips: [] } });
    }
    let last_t = -Infinity;
    for (const m of moments.filter(x => taken.has(x))) {
        const named = J.stages[m.stage]?.name || J.name;
        // The record between the last moment shown and this one, as it was written
        const lines = I.beats.filter((b, k) => b.t > last_t && b.t <= m.t && !['stage_out', 'announced'].includes(b.kind) && b.cap !== m.say && (m.beat === undefined || k < m.beat))
            .map(b => ({ actor: actor_of(b), when: b.when, text: cut(b.cap, 120) })).filter((l, k, all) => !k || all[k - 1].text !== l.text).slice(-4);
        last_t = m.t;
        const say = cut(m.say, 170);
        // Chapters only move forward
        if (!chapters.some(c => c.name === named)) chapter(named);
        push({ ms: reading(say), place: m.place, say, lines: [...lines, { actor: m.actor, when: m.when, text: cut(m.say, 120) }], now: now(m), counts: counts(m.t) });
    }
    if (I.runs.length) {
        const r = I.runs.reduce((b, run, k) => (run.steps.length > I.runs[b].steps.length ? k : b), 0), run = I.runs[r], total = I.runs.reduce((n, x) => n + x.steps.length, 0);
        const say = I.runs.length > 1 ? `Behind ${first}'s journey: ${plural(I.runs.length, 'run')} and ${total} recorded steps. This is ${run.name}, whole.` : `Behind ${first}'s journey: ${run.name}, whole, in ${total} recorded steps.`;
        push({ ms: reading(say), place: ['run', j, i, r, run.steps.length - 1].join('/'), say, now: now(moments[moments.length - 1]), counts: counts(Infinity) });
        scenes[scenes.length - 1].counts[3] = ['Time passed', span((I.end || last_t) - I.start)];
    }
    const o = J.outcome || {}, under = J.instances.length - (o.completed || 0) - (o.stalled || 0) - (o.left || 0);
    const endings = [[o.completed, 'reached the end', 'ok'], [o.stalled, 'stuck', 'wait'], [o.left, 'left', 'soft'], [under, 'under way', 'acc']].filter(x => x[0] > 0);
    const everyone = { who: `${WORDS[J.instances.length] || J.instances.length} ${J.instances.length === 1 ? noun[0] : noun[1]}`, what: J.name, chips: endings.map(([n, w, tone]) => [`${n} ${w}`, tone]) };
    const moments_n = J.instances.reduce((n, x) => n + x.beats.length, 0), steps_n = J.instances.reduce((n, x) => n + x.runs.reduce((m, run) => m + run.steps.length, 0), 0);
    const all_counts = [['Journeys', J.instances.length], ['Runs', J.instances.reduce((n, x) => n + x.runs.length, 0)], ['Moments', moments_n], ['Recorded steps', steps_n]];
    if (many) {
        chapter(`Every ${noun[0]}`);
        push({ ms: wide, place: ['journey', j, 0, 0].join('/'), sweep: J.all.length, say: `Every ${noun[0]}, on the same calendar: the journeys fill in as they happened.`, now: { ...everyone, chips: [] }, counts: all_counts });
        const say = `How it ended: ${endings.map(([n, w]) => `${n} ${w}`).join(', ')}.`;
        push({ ms: reading(say) + 800, place: ['journey', j, 0, 0, J.all.length - 1].join('/'), say, now: everyone, counts: all_counts,
            lines: J.instances.slice(0, 12).map(x => ({ actor: 'journey', when: '', text: `${x.name}: ${cut(x.ending?.label || 'under way', 90)}` })) });
    }
    const tiles = options.record ? measure_tiles(options.record, J.id) : [];
    if (tiles.length) { chapter('Measures'); push({ ms: 7500, tiles, place: ['journey', j, 0, 0, J.all.length - 1].join('/'), counts: all_counts, say: 'The measures, computed from the same record.', now: everyone }); }
    const rec = (options.recommendations?.journeys || []).find(x => x.name === J.name)?.recommendations?.[0];
    if (rec) { chapter('What to change'); const say = `What to change first: ${String(rec.title).charAt(0).toLowerCase()}${cut(rec.title, 140).slice(1)}.`; push({ ms: reading(say) + 1500, place: 'recommendations', from: ['journey', j, 0, 0, J.all.length - 1].join('/'), say, now: everyone }); }
    chapter('Close');
    push({ ms: 7000, card: { tag: simulated || J.name, title: cut(options.closing || 'Everything you saw comes from the record', 90),
        text: options.simulated ? 'The journeys were simulated: no tool, model or production system was called. Open any moment to see the records behind it.' : 'Open any moment to see the records behind it.',
        points: [plural(moments_n, 'moment'), plural(steps_n, 'recorded step'), plural(J.instances.length, noun[0], noun[1])] } });

    let at = 0;
    for (const s of scenes) { s.at = at; s.ms = Math.round(s.ms); at += s.ms; }
    chapters.forEach((c, k) => { c.at = scenes.find(s => s.chapter === k)?.at ?? 0; });
    return { version: 1, title, journey: J.name, customer: I.name, simulated: !!options.simulated, duration_ms: at, chapters, scenes };
}

const api = { storyboard, measure_tiles };
root.AWA_FILM = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
