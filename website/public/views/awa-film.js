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
/** The words of the film, in the language storyboard() was asked for (awa-i18n.js) */
let T = null;
const i18n = () => root.AWA_I18N || (typeof require === 'function' ? require('./awa-i18n.js') : null);
const Count = n => (Number.isInteger(n) && n >= 0 && n <= 10 ? T.Word(n) : String(n));
/** A text cut at a word, so that it stays readable in the time a caption has */
function cut(text, max) {
    const t = String(text ?? '').replace(/\s+/g, ' ').trim();
    if (t.length <= max) return t;
    const head = t.slice(0, max - 1), at = head.lastIndexOf(' ');
    return `${(at > max * .6 ? head.slice(0, at) : head).replace(/[\s,;:.“(]+$/, '')}…`;
}
/** How long a sentence stays on screen: time to see the picture, then to read */
const reading = text => clamp(1400 + String(text).split(/\s+/).length * 300, 2800, 7500);
const span = ms => ms >= 2 * DAY ? T('unit.day', { n: Math.round(ms / DAY) }) : ms >= HOUR ? T('unit.hour', { n: Math.round(ms / HOUR) }) : ms >= MIN ? T('unit.minute', { n: Math.round(ms / MIN) }) : T('film.under_a_minute');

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
    if (typeof moment.short === 'string') return moment.short;
    const rule = /^(.*? is decided by rule “.+?”)(?::|\.|$)/.exec(text);
    return rule ? `${rule[1]}.` : '';
}

/** Who acted, as the film's record names them */
function actor_of(moment, is_step) {
    const k = moment.kind;
    if (k === 'guardrail' || k === 'refused') return k;
    if (k === 'reasoning' || k === 'model_decision' || moment.actor === 'ai_agent' || /^An AI agent /.test(moment.cap)) return 'agent';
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
        if (!js.length) throw new Error(T('film.no_journey', { journey, journeys: story.journeys.map(j => j.name).join(', ') }));
    }
    if (customer) {
        const is = (j, i) => fold(i.name) === fold(customer) || fold(i.id) === fold(customer) || fold(story.customers[i.c]?.id) === fold(customer);
        const found = js.flatMap(j => story.journeys[j].instances.flatMap((inst, i) => (is(j, inst) ? [{ j, i, size: inst.beats.length }] : [])));
        if (!found.length) throw new Error(T('film.no_customer', { customer, where: journey ? 'journey' : 'record' }));
        return found.sort((a, b) => b.size - a.size)[0];
    }
    const j = js.map(k => ({ k, n: Math.max(0, ...story.journeys[k].instances.map(i => i.beats.length + i.runs.length * 8)) })).sort((a, b) => b.n - a.n)[0].k;
    return { j, i: richest(story.journeys[j]) };
}

/** The measures the film ends on, by the code the measures page uses; a rate over few is shown as a count */
function measure_tiles(record, journey_id, lang) {
    if (lang || !T) T = i18n().translator(i18n().choose(lang));
    const M = measures_module(), J = (record?.journeys || []).find(x => x.definition.id === journey_id);
    if (!M || !J) return [];
    const R = M.compute_measures({ ...record, journeys: [J], runs: [] }), t = R.totals, few = 10;
    const rate = (key, label, of) => { const m = t[key]; return m && m.value !== null && m.n ? [T(label), m.n < few ? T('film.of', { count: Math.round(m.value * m.n), of: m.n }) : T.percent(Math.round(m.value * 100)), m.n < few ? T(of, { n: m.n }) : T('film.of_what', { count: Math.round(m.value * m.n), of: m.n, what: T(of, { n: m.n }) })] : null; };
    const money = v => `${R.currency || ''} ${v >= 100 ? T.fixed(v, 0) : v >= 1 ? T.fixed(v, 2) : T.plain(Number(v.toPrecision(2)))}`.trim();
    const cost = t['journey.cost_per_journey'], long = t['journey.duration_median_ms'], stuck = t['journey.stalled_now'];
    return [
        rate('journey.completion_rate', 'film.tile.reached_end', 'film.tile.journeys'), rate('journey.goal_attainment', 'film.tile.reached_goal', 'film.tile.journeys'), rate('workflow.automation_rate', 'film.tile.without_person', 'film.tile.steps'),
        long && long.value !== null && long.n ? [T('film.tile.time_to_end'), span(long.value), T('film.tile.median_of', { n: long.n })] : null,
        cost && cost.value ? [T('film.tile.cost'), money(cost.value), T('film.tile.over', { n: cost.n })] : null,
        stuck && stuck.value !== null ? [T('film.tile.stuck'), String(stuck.value), T(stuck.value ? 'film.tile.act' : 'film.tile.nobody')] : null,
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
 *   illustrations?    pictures of the journey (AEP 0005), as illustrations.json lists them with each picture's address
 *                     in src: { items: [{ kind: persona|stage|touchpoint, ref?, name?, src, caption }] }. The persona opens
 *                     the film, each stage's picture opens the stage, a moment of truth's picture sits beside it. Every
 *                     picture is marked as generated by AI
 * }
 * @returns { title, journey, customer, duration_ms, chapters: [{ name, at }], scenes: [...] }
 *   A scene: { ms, at, chapter, say?, place?, sweep?, card?, tiles?, pic?, inset?, lines: [{ actor, when, text }], now?: { who, what, chips }, counts?: [[label, value]] }.
 *   `pic` fills the stage with a picture, `inset` shows one beside the view: { src, caption, label }; a card may have a pic too.
 *   `place` is a place of the journey view (level/journey/customer/run/position); `sweep` moves its last part from 0 to that many.
 */
function storyboard(story, options = {}) {
    // The words are in options.lang, else in the story's language, else English
    const I18N = i18n();
    T = I18N.translator(I18N.choose(options.lang, story && story.lang));
    if (!story?.journeys?.some(j => j.instances.length)) throw new Error(T('film.empty'));
    // Pictures belong to one journey (their manifest names it): with none asked, the film tells that journey; pictures of
    // another journey than the one told are left out, so no stage or persona of one journey is shown in another
    const drawn = options.illustrations && typeof options.illustrations.journey === 'string' ? options.illustrations.journey : '';
    const of_drawn = x => !!drawn && (x.id === drawn || fold(x.name) === fold(drawn));
    const { j, i } = choose(story, { ...options, journey: options.journey || (story.journeys.some(of_drawn) ? drawn : undefined) }), J = story.journeys[j], I = J.instances[i];
    const noun = Array.isArray(options.subject) && options.subject.length === 2 ? options.subject.map(String) : [T('film.customer'), T('film.customers')];
    const target = clamp(Number(options.seconds) || 150, 60, 300) * 1000;
    const many = J.instances.length > 1, first = I.name.split(' ')[0].length > 2 ? I.name.split(' ')[0] : I.name;

    // ------------------------------------------------ pictures (AEP 0005): illustrations generated by AI, never records
    const ill = options.illustrations && Array.isArray(options.illustrations.items) && of_drawn(J) ? options.illustrations.items.filter(x => x && typeof x.src === 'string' && x.src) : [];
    const pic = it => (it ? { src: it.src, caption: cut(it.caption || '', 170), label: T('ill.label') } : null);
    const persona = pic(ill.find(x => x.kind === 'persona'));
    const stage_pics = new Map();
    (J.stages || []).forEach((s, k) => { const it = ill.find(x => x.kind === 'stage' && (x.ref === s.id || x.ref === s.name)); if (it) stage_pics.set(k, pic(it)); });
    const truth_pics = ill.filter(x => x.kind === 'touchpoint');
    const truth_pic = tp => (tp ? pic(truth_pics.find(x => (x.ref && x.ref === tp.id) || (x.name && x.name === tp.name))) : null);
    // A moment of truth: the journey marks the contact, or a picture was drawn of it
    const is_truth = b => !!(b.tp && (b.tp.truth || truth_pic(b.tp)));
    const STAGE_PIC = 4200, TRUTH = 9;

    // ------------------------------------------------ the moments worth showing, in the order they happened
    const seen = new Set(), moments = [];
    const add = m => { if (!m.say || seen.has(m.say)) return; seen.add(m.say); moments.push(m); };
    // The film opens on the first thing the customer does or hears, not on a signal between systems
    const opens = Math.max(0, I.beats.findIndex(b => b.kind === 'event' || b.kind === 'told'));
    I.runs.forEach((run, r) => run.steps.forEach((s, k) => {
        if (STEP[s.kind]) add({ t: s.t, order: 1, kind: s.kind, worth: STEP[s.kind], say: caption(s), place: ['run', j, i, r, k].join('/'), actor: actor_of(s, true), when: s.when, run: r });
    }));
    I.beats.forEach((b, k) => {
        const ends = k === opens || k === I.beats.length - 1, truth = is_truth(b);
        if (BEAT[b.kind] || ends || truth) add({ t: b.t, order: 0, kind: truth ? 'truth' : b.kind, worth: ends ? 99 : truth ? Math.max(TRUTH, BEAT[b.kind] || 0) : BEAT[b.kind], say: b.cap, place: ['story', j, i, 0, k].join('/'), actor: actor_of(b), when: b.when, beat: k, ...(truth ? { truth: true, inset: truth_pic(b.tp) } : {}) });
    });
    moments.sort((a, b) => a.t - b.t || a.order - b.order || (a.beat ?? 0) - (b.beat ?? 0));

    // Room left for the customer once the cards and the wider views have theirs
    const wide = many ? clamp(J.all.length * 220, 7000, 12000) : 0;
    const others = 5500 + 7000 + (many ? 4500 + wide + 5000 : 0) + 4500 + (options.record ? 7500 : 0) + (options.recommendations ? 5000 : 0) + stage_pics.size * STAGE_PIC;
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
        const ms = reading(cut(best.say, 170)) + (best.truth ? 1500 : 0);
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
        return [[T('film.count.steps'), n('done')], [T('film.count.systems'), n('tool')], [T('film.count.person'), n('human_wait')], [T('film.count.time'), t > I.start ? span(t - I.start) : T('film.count.just_started')]];
    };
    const mood_word = v => T(v >= 1.5 ? 'mood.delighted' : v >= .5 ? 'mood.pleased' : v > -.5 ? 'mood.neutral' : v > -1.5 ? 'mood.unhappy' : 'mood.upset');
    const now = m => {
        let mood = I.mood_start, ended = null;
        for (const b of I.beats) { if (b.t > m.t || (m.beat !== undefined && I.beats.indexOf(b) > m.beat)) break; if (typeof b.mood === 'number') mood = b.mood; if (['completed', 'abandoned', 'stalled'].includes(b.kind)) ended = b.kind; }
        const chips = [[J.stages[m.stage]?.name || '', 'acc']];
        if (ended) chips.push(ended === 'completed' ? [T('film.chip.complete'), 'ok'] : ended === 'stalled' ? [T('film.chip.stalled'), 'wait'] : [T('film.chip.left'), 'soft']);
        if (typeof mood === 'number') chips.push([T('film.chip.mood', { mood: mood_word(mood) }), mood >= .5 ? 'ok' : mood > -.5 ? 'soft' : 'wait']);
        return { who: I.name, what: I.summary ? cut(I.summary, 90) : J.name, chips: chips.filter(c => c[0]) };
    };

    const simulated = options.simulated ? T('film.simulated') : '';
    const title = cut(options.title || T('film.title', { name: I.name, journey: J.name }), 90);
    chapter(T('film.chapter.opening'));
    push({ ms: persona ? 6500 : 5500, card: { tag: simulated || T('film.from_record'), title, text: cut(options.opening || J.description || T('film.opening', { name: I.name }), 320), ...(persona ? { pic: persona } : {}),
        points: [T('film.point.journey'), ...(I.runs.length ? [T('film.point.work')] : []), ...(many ? [T('film.every', { noun: noun[0], nouns: noun[1] })] : [])] } });
    if (many) {
        const say = T('film.on_journey', { n: J.instances.length, N: Count(J.instances.length), nouns: noun[1], name: I.name });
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
        // Chapters only move forward. A stage with a picture opens on it, while the view moves to the moment underneath
        if (!chapters.some(c => c.name === named)) {
            chapter(named);
            const shown_pic = stage_pics.get(m.stage);
            if (shown_pic) { stage_pics.delete(m.stage); push({ ms: STAGE_PIC, place: m.place, pic: shown_pic, say: shown_pic.caption, now: now(m), counts: counts(m.t) }); }
        }
        const here = now(m);
        if (m.truth) here.chips.unshift([T('film.truth'), 'acc']);
        push({ ms: reading(say) + (m.truth ? 1500 : 0), place: m.place, say, lines: [...lines, { actor: m.actor, when: m.when, text: cut(m.say, 120) }], now: here, counts: counts(m.t), ...(m.inset ? { inset: m.inset } : {}) });
    }
    if (I.runs.length) {
        const r = I.runs.reduce((b, run, k) => (run.steps.length > I.runs[b].steps.length ? k : b), 0), run = I.runs[r], total = I.runs.reduce((n, x) => n + x.steps.length, 0);
        const say = I.runs.length > 1 ? T('film.behind.runs', { first, n: I.runs.length, total, run: run.name }) : T('film.behind.run', { first, total, run: run.name });
        push({ ms: reading(say), place: ['run', j, i, r, run.steps.length - 1].join('/'), say, now: now(moments[moments.length - 1]), counts: counts(Infinity) });
        scenes[scenes.length - 1].counts[3] = [T('film.count.time'), span((I.end || last_t) - I.start)];
    }
    const o = J.outcome || {}, under = J.instances.length - (o.completed || 0) - (o.stalled || 0) - (o.left || 0);
    const endings = [[o.completed, 'film.end.reached', 'ok'], [o.stalled, 'film.end.stuck', 'wait'], [o.left, 'film.end.left', 'soft'], [under, 'film.end.under_way', 'acc']].filter(x => x[0] > 0);
    const everyone = { who: T('film.everyone', { n: J.instances.length, N: Count(J.instances.length), noun: noun[0], nouns: noun[1] }), what: J.name, chips: endings.map(([n, w, tone]) => [T(w, { n }), tone]) };
    const moments_n = J.instances.reduce((n, x) => n + x.beats.length, 0), steps_n = J.instances.reduce((n, x) => n + x.runs.reduce((m, run) => m + run.steps.length, 0), 0);
    const all_counts = [[T('film.count.journeys'), J.instances.length], [T('film.count.runs'), J.instances.reduce((n, x) => n + x.runs.length, 0)], [T('film.count.moments'), moments_n], [T('film.count.recorded'), steps_n]];
    if (many) {
        chapter(T('film.every', { noun: noun[0], nouns: noun[1] }));
        push({ ms: wide, place: ['journey', j, 0, 0].join('/'), sweep: J.all.length, say: T('film.calendar', { noun: noun[0], nouns: noun[1] }), now: { ...everyone, chips: [] }, counts: all_counts });
        const say = T('film.how_ended', { of: J.instances.length, noun: noun[0], nouns: noun[1], endings: endings.map(([n, w]) => T(w, { n })).join(', ') });
        push({ ms: reading(say) + 800, place: ['journey', j, 0, 0, J.all.length - 1].join('/'), say, now: everyone, counts: all_counts,
            lines: J.instances.slice(0, 12).map(x => ({ actor: 'journey', when: '', text: T('film.line', { name: x.name, label: cut(x.ending?.label || T('film.under_way'), 90) }) })) });
    }
    const tiles = options.record ? measure_tiles(options.record, J.id) : [];
    if (tiles.length) { chapter(T('film.chapter.measures')); push({ ms: 7500, tiles, place: ['journey', j, 0, 0, J.all.length - 1].join('/'), counts: all_counts, say: T('film.measures'), now: everyone }); }
    const rec = (options.recommendations?.journeys || []).find(x => x.name === J.name)?.recommendations?.[0];
    if (rec) { chapter(T('film.chapter.change')); const say = T('film.change_first', { title_lower: `${String(rec.title).charAt(0).toLowerCase()}${cut(rec.title, 140).slice(1)}`, title: cut(rec.title, 140) }); push({ ms: reading(say) + 1500, place: 'recommendations', from: ['journey', j, 0, 0, J.all.length - 1].join('/'), say, now: everyone }); }
    chapter(T('film.chapter.close'));
    push({ ms: 7000, card: { tag: simulated || J.name, title: cut(options.closing || T('film.closing'), 90),
        text: T(options.simulated ? 'film.closing.simulated' : 'film.closing.text'),
        points: [T('film.point.moments', { n: moments_n }), T('film.point.steps', { n: steps_n }), T('film.point.customers', { n: J.instances.length, noun: noun[0], nouns: noun[1] })] } });

    let at = 0;
    for (const s of scenes) { s.at = at; s.ms = Math.round(s.ms); at += s.ms; }
    chapters.forEach((c, k) => { c.at = scenes.find(s => s.chapter === k)?.at ?? 0; });
    return { version: 1, lang: T.lang, title, journey: J.name, customer: I.name, simulated: !!options.simulated, ...(ill.length ? { illustrated: true } : {}), duration_ms: at, chapters, scenes };
}

const api = { storyboard, measure_tiles };
root.AWA_FILM = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
