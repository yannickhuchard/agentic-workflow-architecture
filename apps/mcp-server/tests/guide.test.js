// The guided way through AWA in a chat (2026-12-15 end-to-end test): a start, starter documents that pass, the next steps
// in every answer, the reasons of what failed, one subject's own case, and a dossier made from documents.
import test from 'node:test';
import assert from 'node:assert/strict';
import { connect, call, text_of } from './helpers.js';
import { templates } from '../src/guide.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

test('get_started gives the steps of a goal, starter documents that pass, and fresh ids', async t => {
    const client = await connect(t, { isolate: false });
    const result = await call(client, 'get_started', { goal: 'model' });
    assert.ok(!result.isError);
    const text = text_of(result);
    assert.match(text, /show_map/); assert.match(text, /validate_document/); assert.match(text, /simulate_journey/);
    const { templates: tpl, ids, rules } = result.structuredContent;
    assert.ok(ids.length >= 20 && ids.every(id => UUID.test(id)));
    assert.ok(rules.some(r => /UUID/.test(r)));
    const workflow = await call(client, 'validate_document', { document: tpl.workflow });
    assert.match(text_of(workflow), /is valid/);
    assert.match(text_of(workflow), /Next: show_workflow/);
    const journey = await call(client, 'validate_document', { document: tpl.journey, workflows: [tpl.workflow] });
    assert.match(text_of(journey), /is valid/);
    // Every goal is listed without one
    const all = await call(client, 'get_started', {});
    for (const goal of ['model', 'check', 'simulate', 'measure', 'present', 'hand_over', 'explore']) assert.match(text_of(all), new RegExp(`goal ${goal}`));
});

test('the server offers prompts that start the guided way', async t => {
    const client = await connect(t, { isolate: false });
    const { prompts } = await client.listPrompts();
    assert.deepEqual(prompts.map(p => p.name).sort(), ['hand_over_files', 'improve_document', 'model_my_journey', 'promote_journey', 'summarize_for', 'what_next']);
    const prompt = await client.getPrompt({ name: 'model_my_journey', arguments: { description: 'member onboarding', lang: 'fr' } });
    assert.match(prompt.messages[0].content.text, /get_started/);
    assert.match(prompt.messages[0].content.text, /member onboarding/);
    assert.match(prompt.messages[0].content.text, /Answer in fr/);
});

test('a document with ids that are not UUIDs gets fresh ones and the way to fix it', async t => {
    const client = await connect(t, { isolate: false });
    const { workflow } = templates();
    const broken = structuredClone(workflow);
    broken.activities[0].id = 'check';
    const result = await call(client, 'validate_document', { document: broken });
    assert.match(text_of(result), /must be a UUID/);
    assert.match(text_of(result), /Next: replace the 1 id that is not a UUID/);
    assert.ok(result.structuredContent.uuids.every(id => UUID.test(id)));
});

test('validation remarks on data that a route or a stage reads and nothing produces', async t => {
    const client = await connect(t, { isolate: false });
    const { workflow, journey } = templates();
    const reads = structuredClone(workflow);
    reads.decision_nodes[0].decision_table.inputs[0].name = 'score';
    const w = await call(client, 'validate_document', { document: reads });
    assert.match(text_of(w), /reads "score", which no activity declares among its outputs/);
    const waits = structuredClone(journey);
    waits.stages[0].complete_when = 'signed == true';
    const j = await call(client, 'validate_document', { document: waits, workflows: [workflow] });
    assert.match(text_of(j), /reads "signed" \(stage "Request", complete_when\).*which no workflow of the journey declares/);
    // What an event brings is fine to read, but nothing tells the validator so: the template's follow-up reads "satisfied"
    assert.match(text_of(await call(client, 'validate_document', { document: journey, workflows: [workflow] })), /satisfied/);
});

test('simulate_journey plays one subject\'s own case, and the answer says the way on', async t => {
    const client = await connect(t, { isolate: false });
    const { workflow, journey, simulation } = templates();
    const result = await call(client, 'simulate_journey', { journeys: [journey], workflows: [workflow], ...simulation });
    assert.ok(!result.isError, text_of(result));
    const runs = result.structuredContent.runs;
    assert.equal(runs.length, 2);
    // C-002's request was found incomplete, so it went to a person: the outputs by subject were used for C-002 only
    const played = result.structuredContent.events_played;
    assert.deepEqual(played.map(p => p.subject), ['C-001', 'C-002', 'C-001']);
    assert.match(text_of(result), /Simulated:/);
    assert.match(text_of(result), /Next: /);
});

test('a run that fails says why in the journey simulation, with the hint', async t => {
    const client = await connect(t, { isolate: false });
    const { workflow, journey, simulation } = templates();
    const result = await call(client, 'simulate_journey', { journeys: [journey], workflows: [workflow], events: simulation.events.slice(0, 1) });
    const text = text_of(result);
    assert.match(text, /1 run failed: Handle a request for C-001 at "Check the request" \(CONTRACT_VIOLATION\)/);
    assert.match(text, /simulated_outputs_by_subject/);
    assert.equal(result.structuredContent.failures[0].code, 'CONTRACT_VIOLATION');
});

test('an event given before the simulated clock is said to have been played later', async t => {
    const client = await connect(t, { isolate: false });
    const { workflow, journey, simulation } = templates();
    const events = [{ ...simulation.events[0], at: '2026-03-02T09:00:00Z' }, { ...simulation.events[1], after: undefined, at: '2026-03-01T09:00:00Z' }];
    const result = await call(client, 'simulate_journey', { journeys: [journey], workflows: [workflow], events, simulated_outputs: simulation.simulated_outputs, start_time: '2026-03-01T00:00:00Z' });
    assert.match(text_of(result), /was given for 2026-03-01T09:00:00.000Z, but the simulated clock was already at/);
});

test('simulate_workflow says why the run went its way and what each actor gave', async t => {
    const client = await connect(t, { isolate: false });
    const { workflow, simulation } = templates();
    const result = await call(client, 'simulate_workflow', { workflow, simulated_outputs: { ...simulation.simulated_outputs, 'Check the request': { output: { verdict: 'incomplete' } } } });
    const text = text_of(result);
    assert.match(text, /Why this way: Complete\? → Review the request \(decision\)/);
    assert.match(text, /Review the request \(human\) gave \{"approved":true\}/);
});

test('show_workflow tells the steps in its text for a host without the view', async t => {
    const client = await connect(t, { isolate: false });
    const { workflow } = templates();
    const text = text_of(await call(client, 'show_workflow', { workflow }));
    assert.match(text, /Its steps: /);
    assert.match(text, /Check the request \(Request assistant, ai_agent\)/);
});

test('make_dossier is made from documents and events, for the journey named, with its outline in the answer', async t => {
    const client = await connect(t, { isolate: false });
    const { workflow, journey, simulation } = templates();
    const result = await call(client, 'make_dossier', { journeys: [journey], workflows: [workflow], ...simulation, lang: 'fr' });
    assert.ok(!result.isError, text_of(result));
    assert.equal(result.structuredContent.journey, 'Customer request');
    assert.ok(result.structuredContent.outline.sections.length >= 4);
    assert.match(result.structuredContent.outline.file, /^customer-request-dossier-professional\.html$/);
    assert.ok(result.content.some(c => c.type === 'resource'));
    // The claims example: the journey asked for, not the first
    const claim = await call(client, 'make_dossier', { use_claims_example: true, journey: 'Motor Claim' });
    assert.equal(claim.structuredContent.journey, 'Motor Claim');
    const missing = await call(client, 'make_dossier', { use_claims_example: true, journey: 'Nothing' });
    assert.ok(missing.isError); assert.match(text_of(missing), /There are: Policy Purchase, Motor Claim, Policy Renewal/);
});

test('load_claims_example with a document gives that document without the whole example, and points to get_started', async t => {
    const client = await connect(t, { isolate: false });
    const result = await call(client, 'load_claims_example', { document: 'claim-intake.workflow' });
    assert.doesNotMatch(text_of(result), /six|customers/i);
    assert.match(text_of(result), /get_started/);
    assert.ok(result.structuredContent.document.content);
    const whole = await call(client, 'load_claims_example', {});
    assert.match(text_of(whole), /Next: .*get_started/);
});

test('the film tells its storyboard in the language asked for', async t => {
    const client = await connect(t, { isolate: false });
    const en = await call(client, 'show_film', { use_claims_example: true, journey: 'Motor Claim' });
    const fr = await call(client, 'show_film', { use_claims_example: true, journey: 'Motor Claim', lang: 'fr' });
    assert.notDeepEqual(fr.structuredContent.chapters, en.structuredContent.chapters);
    assert.match(text_of(fr), /not a video file/);
});

test('a stage that waits for what only an earlier stage\'s workflow gives is remarked on', async t => {
    const client = await connect(t, { isolate: false });
    const { workflow, journey } = templates();
    const spans = structuredClone(journey);
    spans.stages[1].complete_when = 'confirmed == true';
    const text = text_of(await call(client, 'validate_document', { document: spans, workflows: [workflow] }));
    assert.match(text, /stage "Follow-up", complete_when waits for data that only "Handle a request" gives/);
});

// The second end-to-end test (2026-12-15): what a host without views, or a goal that writes nothing, still needs

test('get_started gives each goal what it needs: templates to write, the page and its fields to hand over, the user\'s language', async t => {
    const client = await connect(t, { isolate: false });
    const present = (await call(client, 'get_started', { goal: 'present', lang: 'fr' }));
    assert.equal(present.structuredContent.templates, undefined, 'presenting writes no document');
    assert.equal(present.structuredContent.handover_page, undefined);
    assert.match(text_of(present), /The user writes in French/);
    const hand = (await call(client, 'get_started', { goal: 'hand_over' })).structuredContent;
    assert.match(hand.handover_page, /awa-data/);
    assert.match(hand.handover_data.escaping, /u003c/);
    assert.match(hand.handover_data.files, /names only/);
    const model = (await call(client, 'get_started', { goal: 'model' })).structuredContent;
    assert.ok(model.templates && model.ids.length >= 40 && /new on every call/.test(model.ids_note));
});

test('simulate_journey says the way each subject went and who was scripted apart', async t => {
    const client = await connect(t, { isolate: false });
    const { workflow, journey, simulation } = templates();
    const result = await call(client, 'simulate_journey', { journeys: [journey], workflows: [workflow], ...simulation });
    const text = text_of(result);
    assert.match(text, /Each one's way: Ana Reyes: Handle a request completed \(Check the request → Confirm to the customer\)/);
    assert.match(text, /Tom Weber \(scripted apart\): Handle a request completed \(Check the request → Review the request → Confirm to the customer\)/);
    assert.deepEqual(result.structuredContent.scripted_apart, ['C-002']);
    // An event is dated when it was given, not when the work it started ended
    const played = result.structuredContent.events_played;
    assert.ok(Date.parse(played[1].time) <= Date.parse(played[2].time));
});

test('show_workflow says each decision rule, and does not assume a view', async t => {
    const client = await connect(t, { isolate: false });
    const { workflow } = templates();
    const result = await call(client, 'show_workflow', { workflow });
    assert.match(text_of(result), /Decision rules: Complete\?: verdict = "complete" → confirm \(to Confirm to the customer\); Complete\?: otherwise → review \(to Review the request\)/);
    assert.doesNotMatch(text_of(result), /Shown as a graph in the view/);
    assert.equal(result.structuredContent.decision_rules.length, 2);
});

test('show_dashboard on a simulation without rates gives no cost, names the longest stage, and takes pricing', async t => {
    const client = await connect(t, { isolate: false });
    const { workflow, journey, simulation } = templates();
    const plain = await call(client, 'show_dashboard', { journeys: [journey], workflows: [workflow], ...simulation });
    assert.equal(plain.structuredContent.currency, undefined);
    assert.equal(plain.structuredContent.totals['workflow.cost'].value, null);
    assert.match(text_of(plain), /The longest stage of each journey: Customer request: /);
    const priced = await call(client, 'show_dashboard', { journeys: [journey], workflows: [workflow], ...simulation, pricing: { currency: 'EUR', software_cost_per_execution: 0.5 } });
    assert.ok(!priced.isError, text_of(priced));
    assert.equal(priced.structuredContent.currency, 'EUR');
    for (const tool of ['show_film', 'make_dossier', 'show_journeys']) {
        const r = await call(client, tool, { journeys: [journey], workflows: [workflow], ...simulation, pricing: { currency: 'EUR', software_cost_per_execution: 0.5 } });
        assert.ok(!r.isError, `${tool}: ${text_of(r)}`);
    }
});

test('show_map says the map stage by stage, for a host without the view', async t => {
    const client = await connect(t, { isolate: false });
    const map = { title: 'Adhésion', stages: ['Demande', 'Signature'], lanes: [{ name: 'Adhérent', cells: ['Remplit le formulaire', 'Signe'] }, { name: 'Agent IA', cells: ['Vérifie les pièces', null] }] };
    const text = text_of(await call(client, 'show_map', { map }));
    assert.match(text, /1\. Demande: Adhérent: Remplit le formulaire; Agent IA: Vérifie les pièces \| 2\. Signature: Adhérent: Signe/);
    assert.match(text, /if they are presenting/);
});

test('a subject\'s own outputs go to the runs of that subject\'s journey, whatever keys the event carries and in whatever order the journeys are given', async t => {
    const client = await connect(t, { isolate: false });
    // Two journeys told apart by their subject: the customer, and the claim. Both start on the same event, which carries both keys
    const a = templates(), b = templates();
    b.workflow.name = 'Handle the claim'; b.journey.name = 'Claim'; b.journey.subject = { ...b.journey.subject, name: 'claim', key: 'claim_id' };
    const events = [{ type: 'request.submitted', data: { customer_id: 'C-001', claim_id: 'K-9', name: 'Ana Reyes' } }];
    const simulated_outputs = a.simulation.simulated_outputs;
    const own = a.simulation.simulated_outputs_by_subject['C-002'];
    const reviewed = r => Object.fromEntries(r.structuredContent.ways.map(w => [w.journey, w.runs.some(x => x.activities.includes('Review the request'))]));
    for (const order of [[a, b], [b, a]]) {
        const args = { journeys: order.map(x => x.journey), workflows: order.map(x => x.workflow), events, simulated_outputs };
        const claim = await call(client, 'simulate_journey', { ...args, simulated_outputs_by_subject: { 'K-9': own } });
        assert.ok(!claim.isError, text_of(claim));
        assert.deepEqual(reviewed(claim), { 'Customer request': false, Claim: true });
        assert.deepEqual(claim.structuredContent.scripted_apart, ['K-9']);
        assert.deepEqual([...claim.structuredContent.events_played[0].subjects].sort(), ['C-001', 'K-9']);
        const customer = await call(client, 'simulate_journey', { ...args, simulated_outputs_by_subject: { 'C-001': own } });
        assert.deepEqual(reviewed(customer), { 'Customer request': true, Claim: false });
    }
});

test('a subject\'s own outputs hold in the runs its workflow calls, and in a run another event or a wait moves on', async t => {
    const client = await connect(t, { isolate: false });
    const { workflow, journey, simulation } = templates();
    const id = () => crypto.randomUUID();
    // The template's workflow, called through two levels of call activities, after a wait that runs out
    const caller = (name, called, wait) => {
        const role = id(), start = id(), hold = id(), step = id();
        return {
            id: id(), name, version: '1.0.0', awa_version: '1.1', roles: [{ id: role, name: 'Operator', actor_type: 'application' }],
            activities: [{ id: step, name: `Call ${called.name}`, role_id: role, actor_type: 'application', is_expandable: true, expansion_workflow_id: called.id }],
            events: wait ? [
                { id: start, name: 'Asked', event_type: 'start', event_definition: { kind: 'message', name: 'request.submitted' } },
                { id: hold, name: 'Papers', event_type: 'intermediate', event_definition: { kind: 'message', name: 'papers.received', correlation_key: 'customer_id', timeout: 'P1D' } },
            ] : [],
            edges: wait ? [{ id: id(), source_id: start, target_id: hold }, { id: id(), source_id: hold, target_id: step }] : [],
        };
    };
    const middle = caller('Middle', workflow, false), outer = caller('Outer', middle, true);
    const moved = JSON.parse(JSON.stringify(journey).replaceAll(workflow.id, outer.id));
    const result = await call(client, 'simulate_journey', {
        journeys: [moved], workflows: [outer, middle, workflow], events: simulation.events.slice(0, 2),
        simulated_outputs: simulation.simulated_outputs, simulated_outputs_by_subject: simulation.simulated_outputs_by_subject, then_wait: 'P3D',
    });
    assert.ok(!result.isError, text_of(result));
    assert.deepEqual(result.structuredContent.scripted_apart, ['C-002'], text_of(result));
});
