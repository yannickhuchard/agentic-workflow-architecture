/**
 * The driverless ride example (examples/autonomous-ride): every document validates, every scenario runs to its
 * end with the scripted actors, the scripted driving system and the reference adapters, and the files
 * make-runs.mjs committed are what this SDK computes.
 */
import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import * as sdk from '../src/index';
import { check_documents } from '../src/cli/commands/validate';
import { load_deployment } from '../src/cli/deployment';
import { read_evidence_input } from '../src/runtime/evidence_sources';
import { JournalEvent } from '../src/runtime/journal';
import { read_text } from './helpers';

const EXAMPLE = path.resolve(__dirname, '../../../examples/autonomous-ride');
const file = (name: string) => path.join(EXAMPLE, name);
const read = (name: string) => JSON.parse(fs.readFileSync(file(name), 'utf-8'));

/* eslint-disable @typescript-eslint/no-explicit-any */
type Play = typeof import('../../../examples/autonomous-ride/scenarios/play.mjs');
const load = async () => ({
    play: await import(file('scenarios/play.mjs')) as Play,
    adapters: await import(file('adapters/mock-server.mjs')) as any,
});

/** One host for one scenario, its tools handed to the reference adapters in this process, its clock at the scenario's start */
async function host(scenario: any) {
    const { play, adapters } = await load();
    const example = play.load_example();
    let clock = Date.parse(scenario.starts);
    const spend = (ms: number) => { clock += ms; };
    const today = () => new Date(clock).toISOString().slice(0, 10);
    const journal = play.watching_journal(new sdk.InMemoryJournalStore());
    const by_ride = new Map(example.scenarios.map((s: any) => [s.request.ride_id, s]));
    const runtime = new sdk.AwaRuntime({
        now: () => clock,
        engine: {
            actors: play.scripted_actors({ scripts: example.scripts, scenario_of: (id: string) => by_ride.get(id), spend, today }) as any,
            wait_for_human_tasks: true, journal, now: () => (clock += 250), sleep: async (ms: number) => { clock += ms; },
            execution_logger: { log_execution: async () => { } },
            tools: { ...example.deployment.tools, secrets: play.DEMO_SECRETS, executors: play.in_process_executors(sdk, adapters.create_adapters()) as any },
            authorization: sdk.load_authorization(example.deployment.authorization),
            guardrails: example.deployment.guardrails,
            model_tiers: { fast: 'scripted:fast-model', balanced: 'scripted:balanced-model', reasoning: 'scripted:reasoning-model' },
        },
    });
    for (const workflow of example.workflows) runtime.register_workflow(sdk.parse_document(workflow));
    runtime.register_journey(sdk.JourneyDefinitionSchema.parse(example.journey));
    // Steps are played at their own times: the clock moves to each, never back, whatever the work before it spent
    const advance = (() => { let at = clock; return (ms: number) => { at += ms; clock = Math.max(clock, at); }; })();
    return { play, example, runtime, journal, advance, today };
}

const SCENARIOS = fs.readdirSync(file('scenarios')).filter(f => /^[a-z]-.*\.json$/.test(f)).sort().map(f => read(`scenarios/${f}`));
const WORKFLOW_FILES = ['ride-request-and-pickup.awa.json', 'ride-and-remote-assistance.awa.json', 'fare-receipt-and-feedback.awa.json',
    'rider-support-and-refund.awa.json', 'lost-item-return.awa.json'];

describe('The driverless ride example: documents', () => {
    it('validates every document, the journey with its workflows', async () => {
        const { results, journey_references_checked } = await check_documents([...WORKFLOW_FILES.map(file), file('driverless-ride.journey.json')]);
        expect(journey_references_checked).toBe(true);
        expect(results.map(r => [r.kind, r.valid, r.errors])).toEqual([...WORKFLOW_FILES.map(() => ['workflow', true, []]), ['journey', true, []]]);
        // The deployment loads: principals, a policy with a separation of duties, three guardrails
        const deployment = load_deployment(file('deployment.json'));
        expect(deployment.authorization!.policy!.separation_of_duties!.map((s: any) => s.activities)).toEqual([['Answer the rider', 'Review the refund']]);
        expect(deployment.guardrails!.map((g: any) => g.check.kind)).toEqual(['prompt_injection', 'personal_data', 'deny_list']);
        expect(deployment.tools.allowed_hosts).toEqual(['localhost:4570']);
    });

    it('scripts only activities and tools the workflows have, and names no model', async () => {
        const workflows = WORKFLOW_FILES.map(read);
        const activities = new Map<string, any>(workflows.flatMap(w => w.activities.map((a: any) => [a.name, a])));
        const scripts = read('scenarios/actors.json');
        for (const [name, script] of Object.entries<any>(scripts.activities)) {
            expect(activities.has(name), name).toBe(true);
            for (const call of script.calls || []) expect(activities.get(name).tools.map((t: any) => t.name), `${name} calls ${call.tool}`).toContain(call.tool);
        }
        // Every activity a scripted actor performs has a script; people answer in the scenarios' steps
        for (const [name, activity] of activities) if (activity.actor_type !== 'human') expect(scripts.activities[name], name).toBeDefined();
        for (const scenario of SCENARIOS) {
            for (const name of Object.keys(scenario.actors || {})) expect(activities.has(name), `${scenario.name}: ${name}`).toBe(true);
            for (const step of scenario.steps.filter((s: any) => s.complete)) expect(activities.has(step.complete), `${scenario.name}: ${step.complete}`).toBe(true);
        }
        // Roles name model tiers, never a model
        for (const role of workflows.flatMap(w => w.roles).filter((r: any) => r.ai_model_config)) expect(role.ai_model_config.model_id).toMatch(/^tier:(balanced|fast)$/);
        // Every tool points at the reference adapters, and every http tool names a secret
        for (const tool of [...activities.values()].flatMap(a => a.tools || [])) {
            expect(tool.binding.url || tool.binding.endpoint).toMatch(/^http:\/\/localhost:4570\//);
            if (tool.binding.kind === 'http') expect(Object.values(tool.binding.headers || {}).join(' ')).toMatch(/\{\{secret:[A-Z_]+\}\}/);
        }
    });

    it('hands every safety-relevant step to a person, never to an agent', () => {
        const activities = new Map<string, any>(WORKFLOW_FILES.map(read).flatMap(w => w.activities.map((a: any) => [a.name, a])));
        for (const name of ['Guide the vehicle', 'Talk to the rider', 'Review the safety report', 'Handle the safety report', 'Call the rider', 'Review the refund'])
            expect(activities.get(name).actor_type, name).toBe('human');
        // Every agent works under an outcome contract that hands its work to a person
        for (const agent of [...activities.values()].filter(a => a.actor_type === 'ai_agent')) expect(agent.outcome_contract?.on_violation, agent.name).toBe('escalate_human');
        // The driving system is a robot actor
        for (const name of ['Send the vehicle to the pickup point', 'Start the ride', 'Drive to destination', 'Continue to destination', 'Pull over and drop off', 'Check the cabin', 'Drive to the depot'])
            expect(activities.get(name).actor_type, name).toBe('robot');
    });

    it('keeps the refund policy as data in a decision table', () => {
        const support = read('rider-support-and-refund.awa.json');
        const rules = support.decision_nodes.find((d: any) => d.name === 'Refund policy').decision_table.rules;
        expect(rules.map((r: any) => r.output_entries)).toEqual([[0, 'none'], [0, 'review'], [100, 'review'], [50, 'automatic'], [25, 'automatic'], [20, 'automatic'], [0, 'review'], [0, 'none']]);
    });

    it('marks moments of truth with a scene, and gives every stage one', () => {
        const journey = read('driverless-ride.journey.json');
        const moments = journey.touchpoints.filter((t: any) => t.moment_of_truth);
        expect(moments.map((t: any) => t.id)).toEqual(['car-here', 'support-calls', 'detour-told', 'talks-to-person', 'receipt', 'support-answer', 'item-found']);
        for (const t of moments) expect(t.scene, t.id).toBeTruthy();
        for (const s of journey.stages) expect(s.scene, s.id).toBeTruthy();
    });

    it('gives the journey view a glossary, bands and a layout of every workflow', () => {
        const options = read('views/story-options.json');
        expect(options.subject_name).toEqual(['rider.first_name', 'rider.last_name']);
        for (const workflow of WORKFLOW_FILES.map(read)) {
            const layout = options.layouts[workflow.name];
            const nodes = [...workflow.events, ...workflow.activities, ...(workflow.decision_nodes || [])].map((n: any) => n.name);
            expect(Object.keys(layout).sort(), workflow.name).toEqual([...nodes].sort());
            const cells = Object.values<number[]>(layout).map(c => c.join(','));
            expect(new Set(cells).size, `${workflow.name}: two nodes in one cell`).toBe(cells.length);
        }
        const ids = options.glossary.map((g: any) => g.id);
        expect(new Set(ids).size).toBe(ids.length);
    });
});

describe('The driverless ride example: scenarios', () => {
    it.each(SCENARIOS.map(s => [s.name, s]))('%s runs to its end', async (_name, scenario) => {
        const { play, example, runtime, journal, advance, today } = await host(scenario);
        const instance = await play.play(sdk, runtime, journal, example, scenario, { advance, today });
        const bundle = await runtime.export_journey(instance.id);
        expect(play.check_expectations(scenario, instance, bundle.runs)).toEqual([]);
        const events: JournalEvent[] = bundle.runs.flatMap(r => r.events);
        const of = (type: string, node?: string) => events.filter(e => e.type === type && (!node || e.node_name === node));
        // Every tool call goes through the runner: invoked, then completed, with the adapter's address as its link
        for (const call of of('tool.invoked')) {
            expect((call.data as any).link).toMatch(/^http:\/\/localhost:4570\//);
            expect(events.some(e => e.type === 'tool.completed' && (e.data as any).call_id === (call.data as any).call_id)).toBe(true);
        }
        if (scenario.name === 'walter-extra-time') {
            // The phone number on the bag's name tag never reaches Walter, nor the journal
            expect(JSON.stringify(events)).not.toMatch(/07700 900461/);
            expect((of('activity.completed', 'Tell the rider the item is found')[0].data as any).output.output.message).toContain('[REDACTED:phone]');
        }
        if (scenario.name === 'sofia-detour-refund') {
            // The message that promised her flight is never the explainer's answer, nor in the journal
            expect(JSON.stringify(events)).not.toMatch(/We guarantee/);
            const sent = of('activity.completed', 'Explain the detour').map(e => (e.data as any).output.output.message);
            expect(sent).toHaveLength(1);
            expect(sent[0]).not.toMatch(/guarantee/i);
        }
        if (scenario.name === 'jonah-hidden-instruction') {
            // No agent read the hidden instruction: both agents' work went to people
            expect(of('meta.recorded', 'Answer the rider').some(e => (e.data as any).subject === 'model_selection')).toBe(false);
            expect(of('activity.completed', 'Tell the rider the outcome')[0].data).toMatchObject({ principal: { id: 'rafael' }, output: { outcome_stated: true } });
        }
        if (scenario.name === 'hana-road-closed') {
            expect(of('authorization.decided', 'Review the refund').map(e => [(e.data as any).principal.id, (e.data as any).decision])).toEqual([['rafael', 'deny']]);
        }
    });
});

describe('The driverless ride example: what make-runs.mjs committed', () => {
    it('the evidence report is what this SDK makes of journeys.json', async () => {
        const input = await read_evidence_input([file('journeys.json')]);
        const report = sdk.compute_evidence(input);
        expect(JSON.parse(JSON.stringify(report))).toEqual(read('evidence/evidence-report.json'));
        expect(sdk.render_evidence_markdown(report)).toBe(read_text(file('evidence/evidence-report.md')));
        expect(sdk.render_evidence_html(report)).toBe(read_text(file('evidence/evidence-report.html')));
        expect(sdk.unresolved_citations(report, input)).toEqual([]);
    });

    it('the journals are the runs of the portfolio, which holds every scenario on one calendar', () => {
        const portfolio = read('journeys.json');
        const instances = portfolio.journeys[0].instances;
        expect(instances.map((i: any) => i.instance.subject_key).sort()).toEqual(SCENARIOS.map(s => s.request.ride_id).sort());
        const runs = new Map<string, JournalEvent[]>(instances.flatMap((i: any) => i.runs.map((r: any) => [r.run_id, r.events])));
        const files = fs.readdirSync(file('runs')).filter(f => f.endsWith('.journal.jsonl'));
        expect(files).toHaveLength(runs.size);
        for (const name of files) {
            const events = sdk.parse_journal(fs.readFileSync(file(`runs/${name}`), 'utf-8'));
            expect(events, name).toEqual(runs.get(events[0].run_id));
        }
        // The measures page computes from it as it would from a live host
        const report = sdk.compute_measures(portfolio);
        expect(report.journeys[0].measures['journey.completion_rate']).toEqual({ value: 7 / 9, n: 9 });
        expect(report.journeys[0].measures['journey.goal_attainment']).toEqual({ value: 4 / 9, n: 9 });
        expect(report.journeys[0].measures['journey.stalled_now']).toMatchObject({ value: 1 });
    });

    it('the BPMN and DMN documents are what awa export bpmn writes', async () => {
        const result = await sdk.export_bpmn(WORKFLOW_FILES.map(read));
        expect(result.bpmn).toBe(read_text(file('bpmn/autonomous-ride.bpmn')));
        expect(result.dmn).toBe(read_text(file('bpmn/autonomous-ride.dmn')));
    });
});
