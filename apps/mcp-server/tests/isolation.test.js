// Journeys and workflows that would never end. The runtime's bounds (specification 13.1, 19.11) stop them at
// once and the call returns the record so far; a simulation that still never yields runs in a worker thread
// of its own (src/isolation.js), stopped from outside while the server's own thread answers other calls.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { connect, call, workflow, id } from './helpers.js';
import { LIMITS } from '../src/limits.js';

/** Challenged → Building → Challenged: the journey goes back while rework_needed is true */
function loop_journey() {
    const challenge = { ...workflow([{ name: 'Challenge' }]), name: 'Challenge' };
    const build = { ...workflow([{ name: 'Build' }]), name: 'Build' };
    const journey = {
        id: id(), name: 'Project', version: '1.0.0', subject: { name: 'Project', key: 'project_id' },
        stages: [
            { id: 'challenged', name: 'Challenged', on_enter: { start_workflow: challenge.id }, workflows: [challenge.id], complete_when: 'challenged == true',
                transitions: [{ to: 'building', condition: 'rework_needed == true' }, { to: 'done', is_default: true }] },
            { id: 'building', name: 'Building', on_enter: { start_workflow: build.id }, workflows: [build.id], complete_when: 'built == true', transitions: [{ to: 'challenged', is_default: true }] },
            { id: 'done', name: 'Done', workflows: [] },
        ],
        triggers: [{ event: 'project.opened', starts_journey: true, start_workflow: challenge.id }],
    };
    return { journeys: [journey], workflows: [challenge, build], events: [{ type: 'project.opened', data: { project_id: 'p-1' } }] };
}

/** The longest the server's thread went without running a timer, while the promise was pending */
async function longest_pause(promise) {
    let last = Date.now(), longest = 0;
    const timer = setInterval(() => { const now = Date.now(); longest = Math.max(longest, now - last); last = now; }, 50);
    try { return { value: await promise, longest: Math.max(longest, Date.now() - last) }; } finally { clearInterval(timer); }
}

const FIXTURE = new URL('./fixtures/endless-worker.js', import.meta.url);

test('a journey whose stages loop with nothing changed is stalled by the runtime at once, with its record so far', async t => {
    const client = await connect(t);
    // Build never says the rework is done: the journey would go back to Challenged for ever
    const outputs = { Challenge: { output: { challenged: true, rework_needed: true } }, Build: { output: { built: true } } };
    // An answer, not an error: the runtime stopped the loop, not the worker's deadline
    const result = await call(client, 'simulate_journey', { ...loop_journey(), simulated_outputs: outputs, return_record: true });
    assert.equal(result.isError, undefined, JSON.stringify(result.content));
    const [bound] = result.structuredContent.bounds_reached;
    assert.deepEqual({ ...bound, reason: undefined }, { journey: 'Project', subject_key: 'p-1', reason_code: 'loop', stopped_in: 'Challenged', stages: ['Building', 'Challenged', 'Building'], reason: undefined });
    assert.match(result.content[0].text, /Stopped by the runtime's bounds/);
    assert.match(result.content[0].text, /reset the facts that send the journey back/);
    // The record goes as far as the journey went: each workflow ran once
    assert.deepEqual(result.structuredContent.runs.map(r => [r.workflow, r.status]), [['Challenge', 'completed'], ['Build', 'completed']]);
    const instance = result.structuredContent.portfolio.journeys[0].instances[0].instance;
    assert.equal(instance.stalled, true);
});

test('scripted attempts do not end a journey loop: attempts are the retries of one execution', async t => {
    const client = await connect(t);
    const outputs = { Challenge: { attempts: [{ output: { challenged: true, rework_needed: true } }, { output: { challenged: true, rework_needed: false } }] }, Build: { output: { built: true } } };
    const result = await call(client, 'simulate_journey', { ...loop_journey(), simulated_outputs: outputs });
    assert.equal(result.isError, undefined);
    assert.equal(result.structuredContent.bounds_reached[0].reason_code, 'loop');
});

test('a journey loop that the redoing workflow resets is taken once and ends', async t => {
    const client = await connect(t);
    const outputs = { Challenge: { output: { challenged: true, rework_needed: true } }, Build: { output: { built: true, rework_needed: false } } };
    const result = await call(client, 'simulate_journey', { ...loop_journey(), simulated_outputs: outputs, return_record: true });
    assert.equal(result.isError, undefined, JSON.stringify(result.content));
    const instance = result.structuredContent.portfolio.journeys[0].instances[0].instance;
    assert.deepEqual(instance.stage_history.map(h => h.stage_id), ['challenged', 'building', 'challenged', 'done']);
    assert.deepEqual(result.structuredContent.runs.map(r => [r.workflow, r.status]), [['Challenge', 'completed'], ['Build', 'completed'], ['Challenge', 'completed']]);
    assert.equal(result.structuredContent.bounds_reached, undefined);
});

test('a loop whose rounds change the data is stopped by the runs one event may start', async t => {
    const client = await connect(t);
    const outputs = { Challenge: { output: { challenged: true, built: false, rework_needed: true } }, Build: { output: { built: true, challenged: false } } };
    const result = await call(client, 'simulate_journey', { ...loop_journey(), simulated_outputs: outputs });
    assert.equal(result.isError, undefined, JSON.stringify(result.content));
    const [bound] = result.structuredContent.bounds_reached;
    assert.equal(bound.reason_code, 'runs_per_operation');
    assert.deepEqual(bound.stages, ['Challenged', 'Building']);
    assert.equal(result.structuredContent.runs.length, LIMITS.runs_per_operation);
});

test('a journey whose workflow loops in parallel fails its run at the token bound, and the journey is stalled', async t => {
    const client = await connect(t);
    const a = id(), b = id(), c = id(), role = { id: id(), name: 'Loop', actor_type: 'application' };
    const activity = (x, name) => ({ id: x, name, role_id: role.id, actor_type: 'application' });
    const fork = {
        id: id(), name: 'Fork', version: '1.0.0', roles: [role], activities: [activity(a, 'A'), activity(b, 'B'), activity(c, 'C')],
        edges: [[a, b], [b, a], [a, c], [c, a]].map(([source_id, target_id]) => ({ id: id(), source_id, target_id })),
    };
    const journey = { id: id(), name: 'J', version: '1.0.0', subject: { name: 'S', key: 'k' }, stages: [{ id: 's', name: 'S', workflows: [fork.id] }], triggers: [{ event: 'go', starts_journey: true, start_workflow: fork.id }] };
    const heap = process.memoryUsage().heapUsed;
    const { value: result, longest } = await longest_pause(call(client, 'simulate_journey', { journeys: [journey], workflows: [fork], events: [{ type: 'go', data: { k: '1' } }], return_record: true }));
    assert.equal(result.isError, undefined, JSON.stringify(result.content));
    assert.deepEqual(result.structuredContent.runs.map(r => r.status), ['failed']);
    const instance = result.structuredContent.portfolio.journeys[0].instances[0].instance;
    assert.equal(instance.stalled, true);
    assert.ok(process.memoryUsage().heapUsed - heap < 64e6, 'the loop grew in the server\'s own heap');
    assert.ok(longest < 1000, `the server's thread paused ${longest} ms`);
});

// What the runtime's bounds do not cover is still stopped from outside: these workers stand in for a
// simulation that never yields, as the journey loop did before the runtime bounded it.
test('a simulation that never yields is terminated after its time, and the server answers other calls meanwhile', async t => {
    const client = await connect(t);
    const { run_isolated } = await import('../src/isolation.js');
    for (const kind of ['microtasks', 'spin']) {
        const started = Date.now();
        const endless = run_isolated(kind, [], FIXTURE);
        endless.catch(() => { });
        await new Promise(resolve => setTimeout(resolve, 1500));
        const before = Date.now();
        const other = await call(client, 'validate_document', { document: workflow([{ name: 'A' }]) });
        assert.equal(other.structuredContent.valid, true);
        assert.ok(Date.now() - before < 2000, `another call waited ${Date.now() - before} ms behind the simulation`);
        const { value: error, longest } = await longest_pause(endless.then(() => assert.fail('it ended'), e => e));
        const took = Date.now() - started;
        assert.equal(error.name, 'SimulationLimitError');
        // A chain of promises that never yields also keeps what it allocates: it may reach the memory cap first
        assert.match(error.message, kind === 'spin' ? new RegExp(`did not finish within ${LIMITS.simulation_ms / 1000} seconds`)
            : new RegExp(`did not finish within ${LIMITS.simulation_ms / 1000} seconds|more than ${LIMITS.simulation_heap_mb} MB of memory`));
        if (kind === 'spin') assert.ok(took >= LIMITS.simulation_ms, `${kind}: stopped after ${took} ms`);
        assert.ok(took < LIMITS.simulation_ms + 5000, `${kind}: stopped after ${took} ms`);
        assert.ok(longest < 1000, `${kind}: the server's thread paused ${longest} ms`);
    }
});

test('a simulation whose memory grows is stopped at its cap, not the server', async () => {
    const { run_isolated } = await import('../src/isolation.js');
    const heap = process.memoryUsage().heapUsed;
    const error = await run_isolated('grow', [], FIXTURE).then(() => assert.fail('it ended'), e => e);
    assert.match(error.message, new RegExp(`more than ${LIMITS.simulation_heap_mb} MB of memory|did not finish within`));
    assert.ok(process.memoryUsage().heapUsed - heap < 64e6, 'the memory grew in the server\'s own heap');
});

test('a process that has simulated exits when its work is done: the worker kept ready does not hold it', async () => {
    const helpers = fileURLToPath(new URL('./helpers.js', import.meta.url)).replaceAll('\\', '/');
    const script = `const { connect, call, workflow } = await import(${JSON.stringify('file:///' + helpers.replace(/^\//, ''))});
        const client = await connect(); const r = await call(client, 'simulate_workflow', { workflow: workflow([{ name: 'A' }]) });
        if (r.structuredContent.status !== 'completed') process.exit(3); await client.close();`;
    const child = spawn(process.execPath, ['--input-type=module', '-e', script], { stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    child.stdout.on('data', d => { output += d; }); child.stderr.on('data', d => { output += d; });
    const code = await new Promise(resolve => {
        const timer = setTimeout(() => { child.kill(); resolve('still running after 30 s'); }, 30_000);
        child.on('exit', c => { clearTimeout(timer); resolve(c); });
    });
    assert.equal(code, 0, output);
    assert.equal(output, '', 'nothing may be written to standard output or error');
});
