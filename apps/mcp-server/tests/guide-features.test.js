// Guided to every feature (2026-12-24 beginners' test): what AWA offers is announced, each addition works as given,
// what is left is said, and there is an end. And the three answers that misled: times, the goal's count, a cost of zero.
import test from 'node:test';
import assert from 'node:assert/strict';
import { connect, call, text_of } from './helpers.js';
import { FEATURES, GOALS, additions, templates } from '../src/guide.js';

const html_of = result => result.content.find(c => c.type === 'resource').resource.text;

test('every tool is named by the guide, and every feature says how to get it', async t => {
    const client = await connect(t, { isolate: false });
    const names = (await client.listTools()).tools.map(x => x.name).filter(n => n !== 'get_started');
    const steps = Object.values(GOALS).flatMap(g => g.steps).join('\n'), how = Object.values(FEATURES).map(f => f.how).join('\n');
    for (const name of names) { assert.ok(steps.includes(name), `no goal names ${name}`); assert.ok(how.includes(name), `no feature names ${name}`); }
    for (const word of ['pricing', 'brand', 'outcome contract', 'guardrails', 'moment_of_truth', 'sla']) assert.ok(steps.includes(word), `no goal speaks of ${word}`);
    for (const f of Object.values(FEATURES)) { const goal = /goal (\w+)/.exec(f.how); if (goal) assert.ok(GOALS[goal[1]], goal[1]); }
});

test('goal next says what is left, that a journey is complete, and when to stop', async t => {
    const client = await connect(t, { isolate: false });
    const nothing = await call(client, 'get_started', { goal: 'next' });
    assert.match(text_of(nothing), /Still needed for a complete journey \(the files come last[^\n]*\):\n- map/);
    assert.equal(nothing.structuredContent.finished, false);
    const essential = Object.keys(FEATURES).filter(k => FEATURES[k].essential);
    const complete = await call(client, 'get_started', { goal: 'next', done: essential });
    assert.match(text_of(complete), /The journey is complete/);
    assert.match(text_of(complete), /a choice, not a step/);
    assert.equal(complete.structuredContent.finished, true);
    assert.deepEqual(complete.structuredContent.left.essential, []);
    assert.ok(complete.structuredContent.left.optional.includes('contracts'));
    const all = await call(client, 'get_started', { goal: 'next', done: Object.keys(FEATURES) });
    assert.match(text_of(all), /it is finished, list what the user has, and stop/);
    assert.equal(all.structuredContent.everything_done, true);
    assert.ok((await call(client, 'get_started', { goal: 'next', done: ['unknown'] }).catch(e => ({ isError: true, e }))).isError);
});

test('each addition of goal improve is valid where it says it goes, and shows in a simulation', async t => {
    const client = await connect(t, { isolate: false });
    const given = (await call(client, 'get_started', { goal: 'improve' })).structuredContent.additions;
    assert.deepEqual(Object.keys(given), Object.keys(additions()));
    const { workflow, journey, simulation } = templates(), a = Object.fromEntries(Object.entries(given).map(([k, v]) => [k, v.json]));
    Object.assign(workflow.activities[0], a.outcome_contract, a.retry);
    Object.assign(workflow, a.guardrail, a.sla);
    Object.assign(journey.touchpoints[1], a.moment_of_truth);
    journey.sentiment.rules = [a.sentiment_rule];
    assert.match(text_of(await call(client, 'validate_document', { document: workflow })), /is valid\./);
    assert.match(text_of(await call(client, 'validate_document', { document: journey, workflows: [workflow] })), /is valid\./);
    const failing = structuredClone(a.failing_attempt), last = failing['Check the request'].attempts[1];
    Object.assign(last, a.usage); last.output.note = 'write to ana@example.com';
    const args = { journeys: [journey], workflows: [workflow], ...simulation, simulated_outputs: { ...simulation.simulated_outputs, ...failing }, simulated_outputs_by_subject: undefined, pricing: a.pricing, brand: a.brand };
    const played = await call(client, 'simulate_journey', { ...args, return_record: true });
    assert.ok(!played.isError, text_of(played));
    const record = JSON.stringify(played.structuredContent.portfolio);
    assert.match(record, /guardrail\.triggered/); assert.match(record, /activity\.failed/); assert.doesNotMatch(record, /ana@example\.com/);
    const dossier = await call(client, 'make_dossier', args);
    assert.ok(!dossier.isError, text_of(dossier));
    // The rates given cost people's time: the dossier says so, and no longer that it is not costed
    assert.match(text_of(dossier), /average cost of one journey in models, tools and people’s time, at the rates given/);
    assert.doesNotMatch(html_of(dossier), /is not counted/);
    const tokens_only = { ...args, pricing: { ...a.pricing, human_cost_per_hour: undefined } };
    assert.match(text_of(await call(client, 'make_dossier', tokens_only)), /in models and tools; people’s time is not counted/);
    // The record kept is shown again, and the answer says the way on
    const again = await call(client, 'show_journeys', { portfolio: played.structuredContent.portfolio });
    assert.match(text_of(again), /Next: show_dashboard with this portfolio/);
});

test('a stage that spans a run is told to have its own workflow, and that a published event does not separate the times', async t => {
    const client = await connect(t, { isolate: false });
    const { workflow, journey } = templates();
    journey.stages[1].complete_when = 'confirmed == true';
    const text = text_of(await call(client, 'validate_document', { document: journey, workflows: [workflow] }));
    assert.match(text, /on_enter\.start_workflow/);
    assert.match(text, /does not separate the times/);
    assert.doesNotMatch(text, /or let the workflow publish/);
});

test('work without a scripted duration is said to make its stage measure short', async t => {
    const client = await connect(t, { isolate: false });
    const { workflow, journey, simulation } = templates();
    const args = { journeys: [journey], workflows: [workflow], ...simulation };
    assert.doesNotMatch(text_of(await call(client, 'simulate_journey', args)), /No duration was scripted/);
    const untimed = structuredClone(args); delete untimed.simulated_outputs['Review the request'].duration;
    const result = await call(client, 'simulate_journey', untimed);
    assert.match(text_of(result), /No duration was scripted for "Review the request"/);
    assert.deepEqual(result.structuredContent.untimed, ['Review the request']);
    assert.match(text_of(await call(client, 'show_dashboard', untimed)), /No duration was scripted for "Review the request"/);
});

test('the dossier gives the goal its own count when it is not that of the journeys ended, and no cost without rates', async t => {
    const client = await connect(t, { isolate: false });
    const { workflow, journey, simulation } = templates();
    // Both customers finish; only the one whose request was complete at once reaches the goal
    journey.goals = [{ id: 'at-once', name: 'Served at once', expression: 'verdict == "complete"' }];
    const events = [...simulation.events, { type: 'feedback.given', data: { customer_id: 'C-002', satisfied: false }, after: 'PT1H' }];
    const args = { journeys: [journey], workflows: [workflow], ...simulation, events };
    for (const [lang, apart, none] of [['en', /customers completed the journey; 1 of 2 reached the goal “Served at once”/, /no value for the average cost of one journey/], ['fr', /1 sur 2 ont atteint le but «\sServed at once\s»/, /aucune valeur pour le coût moyen d'un parcours/], ['de', /1 von 2 erreichten das Ziel/, /kein Wert für die mittleren Kosten/], ['lb', /1 vun 2 hunn d'Zil/, /kee Wäert fir d'Käschten/]]) {
        const result = await call(client, 'make_dossier', { ...args, lang });
        assert.ok(!result.isError, text_of(result));
        assert.match(text_of(result), apart); assert.match(text_of(result), none);
        assert.doesNotMatch(html_of(result), /0[.,]000|NaN|undefined/);
    }
    // When those who finish are those who reach the goal, the two are one figure
    const one = structuredClone(args); one.journeys[0].goals = [{ id: 'heard', name: 'Heard', expression: 'satisfied exists' }];
    assert.match(text_of(await call(client, 'make_dossier', one)), /2 of 2 customers completed the journey and reached its goal, “Heard”/);
});

test('a wait that runs out between two events is followed on its day, and named with whose it was', async t => {
    const client = await connect(t, { isolate: false });
    const { workflow, journey, simulation } = templates();
    // The request waits twice for an answer, seven days each time, before the confirmation
    const [start, end] = workflow.events, confirm = workflow.activities[2], id = n => `7d3f2a10-0000-4000-8000-00000000000${n}`;
    const wait = (n, name) => ({ id: id(n), name, event_type: 'message', event_definition: { name: 'answer.given', correlation_key: 'customer_id', timeout: 'P7D', timeout_edge_id: id(n + 4) } });
    workflow.events = [start, wait(1, 'Wait for the answer'), wait(2, 'Wait after the reminder'), end];
    workflow.activities = [confirm]; workflow.decision_nodes = [];
    workflow.edges = [
        { id: id(3), source_id: start.id, target_id: id(1) }, { id: id(4), source_id: id(1), target_id: confirm.id }, { id: id(5), source_id: id(1), target_id: id(2), label: 'no answer' },
        { id: id(7), source_id: id(2), target_id: confirm.id }, { id: id(6), source_id: id(2), target_id: confirm.id, label: 'still no answer' }, { id: id(8), source_id: confirm.id, target_id: end.id }];
    const [first] = simulation.events, day = n => new Date(Date.UTC(2027, 0, 4 + n, 9)).toISOString();
    const events = [{ ...first, at: day(0) }, { type: 'request.submitted', data: { customer_id: 'C-002', name: 'Tom Weber' }, at: day(17) }];
    const args = { journeys: [journey], workflows: [workflow], start_time: day(0), events, simulated_outputs: { 'Confirm to the customer': simulation.simulated_outputs['Confirm to the customer'] } };
    const result = await call(client, 'simulate_journey', { ...args, return_record: true });
    assert.ok(!result.isError, text_of(result));
    assert.deepEqual(result.structuredContent.waits_ran_out.map(w => [w.subject, w.time.slice(0, 10)]), [['Ana Reyes', '2027-01-11'], ['Ana Reyes', '2027-01-18']]);
    assert.match(text_of(result), /the wait for "answer\.given" of Ana Reyes, in "Handle a request", on 2027-01-11 09:00/);
    // The stage has five days: the journey is stalled on the fifth, not on the day of the next event
    const stalled = result.structuredContent.portfolio.journeys[0].instances.flatMap(i => i.instance.events).filter(e => /stalled|overdue/.test(e.type));
    assert.equal(stalled[0]?.time.slice(0, 10), '2027-01-09', JSON.stringify(stalled));
    // The same wait of one stage is one recommendation, and a workflow's service level is not the journey's promise
    workflow.sla = { name: 'Confirmed within an hour', target_time: 'PT1H' };
    const dossier = await call(client, 'make_dossier', args), html = html_of(dossier);
    assert.ok(!dossier.isError, text_of(dossier));
    assert.doesNotMatch(html, /promised|0-day/);
    const titles = [...html.matchAll(/<h[34][^>]*>([^<]*answer\.given[^<]*)</g)].map(m => m[1]);
    assert.equal(new Set(titles).size, titles.length, titles.join(' | '));
});
