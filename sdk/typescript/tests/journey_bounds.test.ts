// Work that does not end (spec 13.1 and 19.11): one operation of a host, and one run, are bounded,
// and a journey stopped by a bound is stalled with a reason a person can act on.
import { describe, it, expect } from 'vitest';
import { randomUUID as uuidv4 } from 'crypto';
import { WorkflowEngine } from '../src/runtime/workflow_engine';
import { AwaRuntime, DEFAULT_RUNS_PER_OPERATION, cycle_of } from '../src/runtime/runtime';
import { business_event } from '../src/runtime/business_event';
import { JourneyDefinitionSchema, JourneyInstance } from '../src/runtime/journey';
import { activity, edge, workflow, scripted, silent_logger } from './helpers';

const quiet = { sleep: async () => { }, execution_logger: silent_logger };
const ev = (name: string, event_type: string, definition: Record<string, unknown> = {}) =>
    ({ id: uuidv4(), name, event_type, event_definition: definition });

/** Challenged -> Building -> Challenged while rework is needed, Done otherwise */
function rework_journey() {
    const challenge = workflow([activity('Challenge')], [], { name: 'Challenge' });
    const build = workflow([activity('Build')], [], { name: 'Build' });
    const journey = JourneyDefinitionSchema.parse({
        id: uuidv4(), name: 'Project', version: '1.0.0', subject: { name: 'project', key: 'project_id' },
        stages: [
            { id: 'challenged', name: 'Challenged', on_enter: { start_workflow: challenge.id }, workflows: [challenge.id], complete_when: 'challenged == true',
              transitions: [{ to: 'building', condition: 'rework_needed == true' }, { to: 'done', is_default: true }], owner: 'Architecture board' },
            { id: 'building', name: 'Building', on_enter: { start_workflow: build.id }, workflows: [build.id], complete_when: 'built == true',
              transitions: [{ to: 'challenged', is_default: true }] },
            { id: 'done', name: 'Done' },
        ],
        triggers: [{ event: 'project.opened', starts_journey: true, start_workflow: challenge.id }],
    });
    return { challenge, build, journey };
}

function host(script: Parameters<typeof scripted>[0], limits?: { runs_per_operation?: number; steps_per_run?: number }, engine: Record<string, unknown> = {}) {
    const s = scripted(script);
    const d = rework_journey();
    const runtime = new AwaRuntime({ engine: { actors: s.actors, ...quiet, ...engine }, ...(limits ? { limits } : {}) })
        .register_workflow(d.challenge).register_workflow(d.build).register_journey(d.journey);
    return { runtime, s, ...d };
}

const stalls = (instance: JourneyInstance) => instance.events.filter(e => e.type === 'journey.stalled');
const path_of = (instance: JourneyInstance) => instance.stage_history.map(h => h.stage_id).join('>');

describe('A loop with nothing changed (spec 19.11)', () => {
    it('stalls the journey the first time it would come back to a stage, and returns at once', async () => {
        const { runtime, s } = host({ Challenge: { challenged: true, rework_needed: true }, Build: { built: true } });
        const started = Date.now();
        const result = await runtime.publish(business_event('project.opened', { project_id: 'p-1' }));
        expect(Date.now() - started).toBeLessThan(2000);
        expect(result.accepted).toBe(true);

        const instance = runtime.list_journey_instances()[0];
        expect(instance.status).toBe('active');
        expect(instance.stalled).toBe(true);
        expect(instance.stage_id).toBe('challenged');
        // Each workflow ran once: nothing is started from an evaluation that loops
        expect(s.actor.calls.map(c => c.activity)).toEqual(['Challenge', 'Build']);
        expect(instance.runs.map(r => r.status)).toEqual(['completed', 'completed']);
        const [stall] = stalls(instance);
        expect(stall.data).toMatchObject({ reason_code: 'loop', stages: ['building', 'challenged', 'building'], stage_name: 'Challenged', owner: 'Architecture board' });
        expect(String(stall.data.reason)).toContain('Building → Challenged → Building');
        expect(String(stall.data.reason)).toContain('reset the facts');
        expect(stalls(instance)).toHaveLength(1);
    });

    it('lets a journey whose workflow resets the facts take the loop once and leave', async () => {
        const { runtime, s } = host({ Challenge: { challenged: true, rework_needed: true }, Build: { built: true, rework_needed: false } });
        await runtime.publish(business_event('project.opened', { project_id: 'p-1' }));
        const instance = runtime.list_journey_instances()[0];
        expect(path_of(instance)).toBe('challenged>building>challenged>done');
        expect(instance.stalled).toBe(false);
        expect(stalls(instance)).toHaveLength(0);
        expect(s.actor.calls.map(c => c.activity)).toEqual(['Challenge', 'Build', 'Challenge']);
    });

    it('stops a cycle of stages that are complete as soon as entered, with no workflow at all', async () => {
        const journey = JourneyDefinitionSchema.parse({
            id: uuidv4(), name: 'Ping', version: '1.0.0', subject: { name: 'customer', key: 'customer_id' },
            stages: [
                { id: 'a', name: 'A', complete_when: 'go == true', transitions: [{ to: 'b' }] },
                { id: 'b', name: 'B', complete_when: 'go == true', transitions: [{ to: 'a' }] },
            ],
            triggers: [{ event: 'started', starts_journey: true }],
        });
        const runtime = new AwaRuntime({ engine: quiet }).register_journey(journey);
        await runtime.publish(business_event('started', { customer_id: 'c-1', go: true }));
        const instance = runtime.list_journey_instances()[0];
        expect(stalls(instance).map(e => e.data.stages)).toEqual([['a', 'b', 'a']]);
        expect(instance.stage_id).toBe('b');
        expect(instance.status).toBe('active');
    });

    it('goes round again only as far as the bound lets it when the next event comes', async () => {
        const { runtime, s } = host({ Challenge: { challenged: true, rework_needed: true }, Build: { built: true } });
        await runtime.publish(business_event('project.opened', { project_id: 'p-1' }));
        await runtime.publish(business_event('project.opened', { project_id: 'p-1', note: 'again' }));
        const instance = runtime.list_journey_instances()[0];
        expect(stalls(instance)).toHaveLength(2);
        expect(s.actor.calls.length).toBeLessThanOrEqual(4);
    });
});

describe('Runs per operation (spec 19.11)', () => {
    // Each round changes the data, so no evaluation loops: only the bound on runs stops it
    const alternating = { Challenge: { challenged: true, built: false, rework_needed: true }, Build: { built: true, challenged: false } };

    it('stalls the journey when one operation has started as many runs as it may', async () => {
        const { runtime } = host(alternating, { runs_per_operation: 12 });
        const started = Date.now();
        await runtime.publish(business_event('project.opened', { project_id: 'p-1' }));
        expect(Date.now() - started).toBeLessThan(3000);
        const instance = runtime.list_journey_instances()[0];
        expect(instance.runs).toHaveLength(12);
        expect(instance.stalled).toBe(true);
        expect(stalls(instance).map(e => e.data)).toEqual([expect.objectContaining({ reason_code: 'runs_per_operation', limit: 12, stages: ['challenged', 'building'] })]);
    });

    it('has a default of 100 runs', async () => {
        expect(DEFAULT_RUNS_PER_OPERATION).toBe(100);
        const { runtime } = host(alternating);
        await runtime.publish(business_event('project.opened', { project_id: 'p-1' }));
        expect(runtime.list_journey_instances()[0].runs).toHaveLength(100);
    });

    it('counts each operation apart: the next event may start runs again', async () => {
        const { runtime } = host(alternating, { runs_per_operation: 6 });
        await runtime.publish(business_event('project.opened', { project_id: 'p-1' }));
        await runtime.publish(business_event('project.opened', { project_id: 'p-1', note: 'again' }));
        const instance = runtime.list_journey_instances()[0];
        expect(instance.runs).toHaveLength(12);
        expect(stalls(instance)).toHaveLength(2);
    });

    it('names only the loop, not the stages passed through once on the way in', async () => {
        // Opened once, then Building <-> Challenged, each round changing the data
        const open = workflow([activity('Open')], [], { name: 'Open' });
        const build = workflow([activity('Build')], [], { name: 'Build' });
        const challenge = workflow([activity('Challenge')], [], { name: 'Challenge' });
        const journey = JourneyDefinitionSchema.parse({
            id: uuidv4(), name: 'Project', version: '1.0.0', subject: { name: 'project', key: 'project_id' },
            stages: [
                { id: 'opened', name: 'Opened', on_enter: { start_workflow: open.id }, workflows: [open.id], complete_when: 'opened == true', transitions: [{ to: 'building' }] },
                { id: 'building', name: 'Building', on_enter: { start_workflow: build.id }, workflows: [build.id], complete_when: 'built == true', transitions: [{ to: 'challenged' }] },
                { id: 'challenged', name: 'Challenged', on_enter: { start_workflow: challenge.id }, workflows: [challenge.id], complete_when: 'challenged == true',
                  transitions: [{ to: 'building', condition: 'rework_needed == true' }, { to: 'done', is_default: true }] },
                { id: 'done', name: 'Done' },
            ],
            triggers: [{ event: 'project.opened', starts_journey: true, start_workflow: open.id }],
        });
        const s = scripted({ Open: { opened: true }, Build: { built: true, challenged: false }, Challenge: { challenged: true, built: false, rework_needed: true } });
        const runtime = new AwaRuntime({ engine: { actors: s.actors, ...quiet }, limits: { runs_per_operation: 12 } })
            .register_workflow(open).register_workflow(build).register_workflow(challenge).register_journey(journey);
        await runtime.publish(business_event('project.opened', { project_id: 'p-1' }));
        const [stall] = stalls(runtime.list_journey_instances()[0]);
        expect(stall.data).toMatchObject({ reason_code: 'runs_per_operation', limit: 12, stages: ['building', 'challenged'] });
        expect(String(stall.data.reason)).toContain('It went round Building, Challenged.');
        expect(String(stall.data.reason)).not.toContain('Opened');
    });

    it('says when nothing repeats: the operation simply starts more runs than it may', async () => {
        // Five stages in a line, each starting a workflow when entered: no stage is reached twice
        const flows = ['A', 'B', 'C', 'D', 'E'].map(name => workflow([activity(name)], [], { name }));
        const journey = JourneyDefinitionSchema.parse({
            id: uuidv4(), name: 'Line', version: '1.0.0', subject: { name: 'project', key: 'project_id' },
            stages: [...flows.map((w, i) => ({ id: w.name.toLowerCase(), name: `Stage ${w.name}`, on_enter: { start_workflow: w.id }, workflows: [w.id], complete_when: `${w.name.toLowerCase()} == true` })), { id: 'end', name: 'End' }],
            triggers: [{ event: 'project.opened', starts_journey: true, start_workflow: flows[0].id }],
        });
        const s = scripted(Object.fromEntries(flows.map(w => [w.name, { [w.name.toLowerCase()]: true }])));
        const runtime = new AwaRuntime({ engine: { actors: s.actors, ...quiet }, limits: { runs_per_operation: 3 } });
        for (const w of flows) runtime.register_workflow(w);
        runtime.register_journey(journey);
        await runtime.publish(business_event('project.opened', { project_id: 'p-1' }));
        const [stall] = stalls(runtime.list_journey_instances()[0]);
        expect(stall.data).toMatchObject({ reason_code: 'runs_per_operation', limit: 3, stages: ['a', 'b', 'c'] });
        expect(String(stall.data.reason)).toContain('passed through Stage A, Stage B, Stage C without repeating a stage');
        expect(String(stall.data.reason)).toContain('limits.runs_per_operation');
        expect(String(stall.data.reason)).not.toContain('went round');
    });

    it('finds the loop in the stages where runs started', () => {
        expect(cycle_of(['opened', 'building', 'challenged', 'building', 'challenged'])).toEqual({ stages: ['building', 'challenged'], loop: true });
        expect(cycle_of(['challenged', 'building', 'challenged'])).toEqual({ stages: ['challenged', 'building'], loop: true });
        // A stage that starts several runs in a row is not a loop
        expect(cycle_of(['a', 'a', 'b', 'b', 'c'])).toEqual({ stages: ['a', 'b', 'c'], loop: false });
        expect(cycle_of(['a', 'a', 'b', 'a'])).toEqual({ stages: ['a', 'b'], loop: true });
        expect(cycle_of(['x'])).toEqual({ stages: ['x'], loop: false });
    });

    it('does not start workflows outside a journey past the bound, and says which', async () => {
        // Two workflows that start on each other's event, for ever
        const ping_out = ev('Ping', 'message', { name: 'pong', mode: 'publish', data: [] });
        const ping_in = ev('Start', 'start', { name: 'ping' });
        const a = activity('Ping');
        const ping = workflow([a], [edge(ping_in, a), edge(a, ping_out)], { name: 'Ping', events: [ping_in, ping_out] });
        const pong_out = ev('Pong', 'message', { name: 'ping', mode: 'publish', data: [] });
        const pong_in = ev('Start', 'start', { name: 'pong' });
        const b = activity('Pong');
        const pong = workflow([b], [edge(pong_in, b), edge(b, pong_out)], { name: 'Pong', events: [pong_in, pong_out] });
        const runtime = new AwaRuntime({ engine: { ...scripted(), ...quiet }, limits: { runs_per_operation: 10 } })
            .register_workflow(ping).register_workflow(pong);
        const result = await runtime.publish(business_event('ping'));
        expect(runtime.list_runs()).toHaveLength(10);
        expect(result.runs_not_started).toEqual([ping.id]);
    });
});

describe('Steps per run (spec 19.11)', () => {
    it('leaves a run that never settles as it is, and stalls its journey once, naming the run', async () => {
        // Build loops back on itself through a second activity and never ends
        const first = activity('Build'); const again = activity('Check');
        const build = workflow([first, again], [edge(first, again), edge(again, first)], { name: 'Build' });
        const challenge = workflow([activity('Challenge')], [], { name: 'Challenge' });
        const journey = JourneyDefinitionSchema.parse({
            id: uuidv4(), name: 'Project', version: '1.0.0', subject: { name: 'project', key: 'project_id' },
            stages: [
                { id: 'challenged', name: 'Challenged', workflows: [challenge.id], complete_when: 'challenged == true' },
                { id: 'building', name: 'Building', on_enter: { start_workflow: build.id }, workflows: [build.id], complete_when: 'built == true' },
            ],
            triggers: [{ event: 'project.opened', starts_journey: true, start_workflow: challenge.id }],
        });
        const s = scripted({ Challenge: { challenged: true } });
        const runtime = new AwaRuntime({ engine: { actors: s.actors, ...quiet }, limits: { steps_per_run: 40 } })
            .register_workflow(challenge).register_workflow(build).register_journey(journey);
        await runtime.publish(business_event('project.opened', { project_id: 'p-1' }));
        const instance = runtime.list_journey_instances()[0];
        const run = instance.runs.find(r => r.workflow_name === 'Build')!;
        expect(run.status).toBe('running');
        expect(stalls(instance).map(e => ({ ...e.data, run_id: e.run_id }))).toEqual([expect.objectContaining({ reason_code: 'steps_per_run', limit: 40, stages: ['building'], run_id: run.run_id })]);

        // Letting time pass continues it, for as many steps again, and records nothing more while it is stalled for it
        const before = s.actor.count('Build');
        await runtime.tick();
        expect(s.actor.count('Build')).toBeGreaterThan(before);
        expect(stalls(runtime.list_journey_instances()[0]).filter(e => e.data.reason_code === 'steps_per_run').length).toBeLessThanOrEqual(2);
    });
});

describe('Tokens under way (spec 13.1)', () => {
    /** A loop that splits in parallel: every pass doubles the tokens */
    function fork() {
        const a = activity('Split'); const b = activity('Left'); const c = activity('Right');
        return workflow([a, b, c], [edge(a, b), edge(a, c), edge(b, a), edge(c, a)], { name: 'Fork' });
    }

    it('fails the token that would split past the bound, with TOKEN_LIMIT_EXCEEDED', async () => {
        const engine = new WorkflowEngine(fork(), { ...scripted(), ...quiet, limits: { tokens: 64 } });
        await engine.start();
        expect(await engine.run(10_000)).toBe('failed');
        const failed = engine.getTokens().find(t => t.status === 'failed')!;
        expect(failed.getData('_error_code')).toBe('TOKEN_LIMIT_EXCEEDED');
        expect(engine.getTokens().length).toBeLessThan(200);
        const events = await engine.getEvents();
        expect(events.some(e => e.type === 'token.failed' && JSON.stringify(e.data).includes('TOKEN_LIMIT_EXCEEDED'))).toBe(true);
    });

    it('has a default of 1000 tokens under way, and keeps memory bounded', async () => {
        const engine = new WorkflowEngine(fork(), { ...scripted(), ...quiet });
        await engine.start();
        const heap = process.memoryUsage().heapUsed;
        expect(await engine.run(10_000)).toBe('failed');
        const under_way = engine.getTokens().filter(t => ['active', 'waiting', 'joining'].includes(t.status)).length;
        expect(under_way).toBe(0);
        expect(engine.getTokens().length).toBeLessThanOrEqual(2048);
        expect(process.memoryUsage().heapUsed - heap).toBeLessThan(256 * 1024 * 1024);
    });

    it('stalls the journey whose run it fails', async () => {
        const wf = fork();
        const journey = JourneyDefinitionSchema.parse({
            id: uuidv4(), name: 'Fork', version: '1.0.0', subject: { name: 'customer', key: 'customer_id' },
            stages: [{ id: 'open', name: 'Open', workflows: [wf.id], complete_when: 'done == true' }],
            triggers: [{ event: 'opened', starts_journey: true, start_workflow: wf.id }],
        });
        const runtime = new AwaRuntime({ engine: { ...scripted(), ...quiet, limits: { tokens: 32 } } }).register_workflow(wf).register_journey(journey);
        await runtime.publish(business_event('opened', { customer_id: 'c-1' }));
        const instance = runtime.list_journey_instances()[0];
        expect(instance.runs.map(r => r.status)).toEqual(['failed']);
        expect(instance.stalled).toBe(true);
    });
});
