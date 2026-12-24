// The simulation boundary.
//
// Documents come from a chat and are untrusted. This module is the only place
// that creates a WorkflowEngine or an AwaRuntime, and it creates them so that
// nothing a document names is ever executed:
//
//   - every actor type is replaced by the simulated actor below, so the SDK's
//     own actors (which call models, robots or wait on people) are never built;
//   - the engine runs with simulate: true, so its ToolRunner records tool calls
//     as simulated and never executes an http, jsonrpc, mcp, grpc, function or
//     command binding; commands are also refused by policy (allow_commands: false)
//     and are not even attempted;
//   - no model provider, API key, knowledge base, journal file, checkpoint
//     directory, runtime store, decision engine or event sink is supplied, so
//     the engine has nothing to call and nowhere to write;
//   - the clock is virtual: timers and retry delays advance it instead of waiting.
//
// tests/simulation-safety.test.js checks these properties. The server runs these functions in a
// worker thread of their own (src/isolation.js), which bounds what the limits below cannot see.
import { LIMITS } from './limits.js';
import { duration_ms } from './schemas.js';
import { load_sdk } from './sdk.js';

const ACTOR_TYPES = ['application', 'ai_agent', 'human', 'robot'];
const SILENT_LOGGER = { log_execution: async () => { } };

export class SimulationLimitError extends Error {
    constructor(message) { super(message); this.name = 'SimulationLimitError'; this.code = 'SIMULATION_LIMIT'; }
}

/** The SDK prints progress with console.log. Keep it out of standard output, which stdio transports own. */
let muted = 0;
const original_log = console.log;
async function quietly(work) {
    if (muted++ === 0 && !process.env.AWA_MCP_DEBUG) console.log = () => { };
    try { return await work(); } finally { if (--muted === 0) console.log = original_log; }
}

/** A virtual clock, in milliseconds */
export function virtual_clock(start) {
    let now = Number.isFinite(start) ? start : Date.now();
    return { now: () => now, advance: ms => { if (ms > 0) now += ms; return now; }, set: t => { if (t > now) now = t; return now; } };
}

/** Arguments that satisfy the required part of a tool's parameter schema, so that a simulated call can be recorded */
export function sample_arguments(schema, depth = 0) {
    if (!schema || typeof schema !== 'object' || depth > 4) return {};
    const value = (s, d) => {
        if (!s || typeof s !== 'object') return 'simulated';
        if (s.default !== undefined) return s.default;
        if (Array.isArray(s.enum) && s.enum.length) return s.enum[0];
        if (s.const !== undefined) return s.const;
        const type = Array.isArray(s.type) ? s.type[0] : s.type;
        if (type === 'number' || type === 'integer') return typeof s.minimum === 'number' ? s.minimum : 0;
        if (type === 'boolean') return false;
        if (type === 'array') return [];
        if (type === 'object') return sample_arguments(s, d + 1);
        if (type === 'null') return null;
        return 'simulated';
    };
    const properties = schema.properties && typeof schema.properties === 'object' ? schema.properties : {};
    const out = {};
    for (const name of Array.isArray(schema.required) ? schema.required : []) out[String(name)] = value(properties[name], depth);
    return out;
}

/**
 * The actor every activity gets. It returns what the caller scripted for the
 * activity (by name), or nothing. Tools the activity declares are called through
 * the engine's runner, which in simulation records the call and executes nothing.
 */
export function simulated_actor(outputs, clock, notes, outputs_of) {
    return {
        async execute(activity, inputs, context) {
            // What the subject of this run's journey has of its own, else what every subject gets
            const scripted = outputs_of?.(context?.run_id)?.[activity.name] ?? outputs?.[activity.name];
            const attempt = Number(inputs._attempt) || 1;
            const step = scripted?.attempts?.length ? scripted.attempts[Math.min(attempt, scripted.attempts.length) - 1] : scripted;
            if (step?.duration_ms) clock.advance(step.duration_ms);
            // Work that a person, an agent or a robot does takes time: without a scripted duration it counts for none
            else if (activity.actor_type !== 'application') notes.untimed?.add(activity.name);
            if (step?.error) throw Object.assign(new Error(String(step.error)), step.code ? { code: String(step.code) } : {});
            for (const tool of activity.tools || []) {
                if (tool.binding?.kind === 'command') { notes.commands_not_called.add(tool.name); continue; }
                if (context?.tools) await context.tools.call(tool.name, sample_arguments(tool.parameters));
            }
            // The same shapes "awa run --simulate --outputs" produces: the fields themselves, or { output, usage } when usage is scripted
            const output = { ...(step?.output || {}), _simulated: true };
            // What the script writes to contexts goes through the engine's own check of the activity's bindings (specification 22.3)
            const writes = step?.contexts && typeof step.contexts === 'object' ? { _context_writes: step.contexts } : {};
            return step?.usage ? { output, usage: { input_tokens: step.usage.input_tokens || 0, output_tokens: step.usage.output_tokens || 0 }, ...writes } : { ...output, ...writes };
        },
    };
}

/** The options every simulated engine is created with. Nothing here can reach outside the process. */
export function engine_options({ outputs = {}, tool_results = {}, pricing, clock, notes, outputs_of }) {
    const actor = simulated_actor(outputs, clock, notes, outputs_of);
    return {
        simulate: true,
        // Read by the engine for decision nodes decided by a model: { "<decision name>": { output: { option } } }
        simulated_outputs: outputs,
        actors: Object.fromEntries(ACTOR_TYPES.map(type => [type, actor])),
        tools: { allow_commands: false, simulated_results: tool_results },
        execution_logger: SILENT_LOGGER,
        verification_enabled: false,
        learn: false,
        verbose: false,
        now: clock.now,
        sleep: async ms => { clock.advance(ms); },
        ...(pricing ? { pricing_config: pricing } : {}),
    };
}

function check_run(engine, started) {
    if (Date.now() - started > LIMITS.wall_ms) throw new SimulationLimitError(`The simulation took longer than ${LIMITS.wall_ms / 1000} seconds and was stopped.`);
    if (engine.getTokens().length > LIMITS.tokens) throw new SimulationLimitError(`The run created more than ${LIMITS.tokens} tokens and was stopped. A loop that splits in parallel grows without end.`);
}

/**
 * Run one workflow in simulation.
 * @returns {{ status, events, steps, stopped?, delivered, timed_out, notes }}
 */
export async function simulate_workflow_run(workflow, { input = {}, outputs, tool_results, events = [], let_waits_time_out = false, pricing, start_time } = {}) {
    const { WorkflowEngine, business_event } = await load_sdk();
    const clock = virtual_clock(start_time);
    const notes = { commands_not_called: new Set() };
    return quietly(async () => {
        const engine = new WorkflowEngine(workflow, engine_options({ outputs, tool_results, pricing, clock, notes }));
        const started = Date.now();
        let steps = 0, stopped;
        const queue = [...events];
        const delivered = [], undelivered = [];
        let timed_out = 0;
        try {
            await engine.start(input);
            for (;;) {
                while (engine.getStatus() === 'running') {
                    if (steps >= LIMITS.steps) throw new SimulationLimitError(`The run did not end within ${LIMITS.steps} steps and was stopped. Check the workflow for a loop that never exits.`);
                    await engine.runStep(); steps++;
                    check_run(engine, started);
                }
                if (engine.getStatus() !== 'waiting_event') break;
                if (queue.length) {
                    const next = queue.shift();
                    if (next.after_ms) clock.advance(next.after_ms);
                    await engine.expireEvents(clock.now());
                    const taken = engine.getStatus() === 'waiting_event'
                        ? await engine.deliverEvent(business_event(next.type, next.data || {}, { source: '/awa-mcp/simulation', time: new Date(clock.now()).toISOString() })) : 0;
                    (taken ? delivered : undelivered).push(next.type);
                } else if (let_waits_time_out && engine.nextEventDeadline() !== undefined) {
                    clock.set(engine.nextEventDeadline() + 1);
                    timed_out += await engine.expireEvents(clock.now());
                } else break;
                // A delivered event or an expired wait leaves tokens active while the status still says waiting
                if (engine.getStatus() !== 'running') { await engine.runStep(); steps++; }
            }
        } catch (error) {
            if (!(error instanceof SimulationLimitError)) throw error;
            stopped = error.message;
            await engine.cancel('simulation limit reached').catch(() => { });
        }
        const journal = await engine.getEvents();
        return {
            status: stopped ? 'stopped' : engine.getStatus(), run_id: engine.getRunId(), steps, stopped,
            events: journal.slice(0, LIMITS.journal_events), truncated: journal.length > LIMITS.journal_events,
            delivered, undelivered: [...undelivered, ...queue.map(e => e.type)], timed_out,
            commands_not_called: [...notes.commands_not_called], priced: !!pricing,
        };
    });
}

/**
 * The journeys a bound of the runtime stopped (specification 19.11): a loop with nothing changed, too many runs in one
 * operation, a run that took too many steps. Their records go on as far as they went; the simulation is not stopped.
 */
function bounds_reached(runtime, journeys) {
    const names = new Map(journeys.map(j => [j.id, j]));
    const found = [];
    for (const instance of runtime.list_journey_instances()) {
        const definition = names.get(instance.journey_id);
        const stage_name = id => definition?.stages.find(s => s.id === id)?.name ?? id;
        for (const event of instance.events) {
            if (event.type !== 'journey.stalled' || !event.data?.reason_code) continue;
            found.push({
                journey: definition?.name, subject_key: instance.subject_key, reason_code: event.data.reason_code,
                stopped_in: stage_name(event.stage_id), stages: (event.data.stages || []).map(stage_name), reason: event.data.reason,
            });
        }
    }
    return found;
}

/**
 * Play business events through an in-memory runtime in simulation.
 * @returns {{ portfolio, played, stopped?, bounds_reached, commands_not_called }}
 */
/** The value at a dotted path of an event's data, as the runtime reads a journey's subject key */
const at_path = (data, path) => String(path || '').split('.').reduce((v, k) => (v && typeof v === 'object' ? v[k] : undefined), data);

/**
 * Let the simulated time pass until an instant, stopping at each moment something falls due on the way: a wait that runs out
 * on day 7 is followed on day 7, not on the day of the next event, and one that starts there can run out in its turn.
 */
async function pass_time(runtime, clock, until, stage_limit) {
    let timed_out = 0;
    for (let i = 0; i < LIMITS.steps; i++) {
        const due = [...runtime.list_runs().map(r => r.nextEventDeadline()), ...runtime.list_journey_instances().filter(i => i.status === 'active' && !i.stalled).map(stage_limit)].filter(d => d !== undefined && d + 1 > clock.now() && d + 1 < until);
        if (!due.length) break;
        clock.set(Math.min(...due) + 1);
        timed_out += (await runtime.tick(clock.now())).timed_out_runs.length;
    }
    clock.set(until);
    return { timed_out: timed_out + (await runtime.tick(clock.now())).timed_out_runs.length };
}

/** The waits that ran out, each with the event it waited for, whose it was and when */
const waits_ran_out = portfolio => (portfolio.journeys || []).flatMap(j => (j.instances || []).flatMap(i => (i.runs || []).flatMap(r => (r.events || []).filter(e => e.type === 'event.timed_out').map(e => ({
    event: e.data?.name || e.node_name, subject: i.instance?.data?.name || i.instance?.subject_key, workflow: (portfolio.workflows || []).find(w => w.id === r.workflow_id)?.name || 'a workflow', time: e.time,
})))));

/**
 * @param options.outputs_by_subject  { "<subject key>": { "<activity name>": step } }: what activities return in the runs of
 *                                    that subject's journeys, whichever event or wait moves them; other runs get outputs
 */
export async function simulate_journeys(workflows, journeys, events, { outputs, outputs_by_subject, tool_results, pricing, start_time, end_after_ms } = {}) {
    const { AwaRuntime, business_event } = await load_sdk();
    const clock = virtual_clock(start_time);
    const notes = { commands_not_called: new Set(), untimed: new Set() };
    const clock_notes = [];
    const subject_of = data => { for (const j of journeys) { const v = at_path(data, j.subject?.key); if (v !== undefined && v !== null) return String(v); } return undefined; };
    return quietly(async () => {
        // No store is given: everything the runtime knows lives in this object and is dropped when the call returns.
        // The runtime's own bounds stop a journey that would loop without end and record why (specification 19.11);
        // the worker thread (src/isolation.js) remains the guarantee for anything they do not cover.
        // Whose run it is comes from the journey the run belongs to, never from the event: an event may carry the keys of several journeys
        const run_subject = new Map(), scripted_apart = new Set();
        const outputs_of = run_id => {
            if (!outputs_by_subject || !run_id) return undefined;
            if (!run_subject.has(run_id)) {
                const instance = runtime.list_journey_instances().find(i => i.runs.some(r => r.run_id === run_id || runtime.get_run(r.run_id)?.hasSubworkflowRun(run_id)));
                if (!instance) return undefined;
                run_subject.set(run_id, instance.subject_key);
            }
            const subject = run_subject.get(run_id);
            const own = subject !== undefined && Object.hasOwn(outputs_by_subject, subject) ? outputs_by_subject[subject] : undefined;
            if (own) scripted_apart.add(subject);
            return own;
        };
        const runtime = new AwaRuntime({
            now: clock.now,
            limits: { runs_per_operation: LIMITS.runs_per_operation, steps_per_run: LIMITS.steps },
            engine: { ...engine_options({ outputs, tool_results, pricing, clock, notes, outputs_of }), limits: { tokens: LIMITS.tokens } },
        });
        for (const workflow of workflows) runtime.register_workflow(workflow);
        for (const journey of journeys) runtime.register_journey(journey);
        /** When a journey will have stayed longer in its stage than the stage allows */
        const stage_limit = instance => {
            const max = journeys.find(j => j.id === instance.journey_id)?.stages?.find(s => s.id === instance.stage_id)?.max_duration;
            const ms = max && duration_ms(max);
            return ms ? new Date(instance.stage_entered_at).getTime() + ms : undefined;
        };
        const started = Date.now();
        const played = [];
        let stopped;
        for (const [index, event] of events.entries()) {
            if (Date.now() - started > LIMITS.wall_ms) { stopped = `The simulation took longer than ${LIMITS.wall_ms / 1000} seconds and was stopped after ${index} of ${events.length} events.`; break; }
            let until = clock.now();
            if (event.at !== undefined) {
                // Time never goes backwards: an event given before the clock is played at the clock's time, and said so
                if (event.at < clock.now()) clock_notes.push(`The event "${event.type}" was given for ${new Date(event.at).toISOString()}, but the simulated clock was already at ${new Date(clock.now()).toISOString()} (moved by start_time, earlier events and the durations of scripted activities); it was played at ${new Date(clock.now()).toISOString()}. Give start_time before the first event, or use "after".`);
                until = Math.max(until, event.at);
            } else if (event.after_ms) until += event.after_ms;
            const passed = await pass_time(runtime, clock, until, stage_limit);
            const given_at = new Date(clock.now()).toISOString();
            const result = await runtime.publish(business_event(event.type, event.data || {}, {
                source: '/awa-mcp/simulation', time: given_at, ...(event.id ? { id: event.id } : {}),
            }));
            // The subjects of the journeys the event concerned; one that concerned none is named by the key it carries
            const subjects = [...new Set(result.journeys.map(id => runtime.list_journey_instances().find(i => i.id === id)?.subject_key).filter(k => k !== undefined))];
            const subject = subjects[0] ?? subject_of(event.data || {});
            played.push({
                type: event.type, ...(subject !== undefined ? { subject } : {}), ...(subjects.length > 1 ? { subjects } : {}), time: given_at, accepted: result.accepted,
                resumed_runs: result.resumed_runs.length, started_runs: result.started_runs.length, journeys: result.journeys.length,
                waits_timed_out_before: passed.timed_out,
                ...(result.runs_not_started?.length ? { runs_not_started: result.runs_not_started.length } : {}),
            });
        }
        if (end_after_ms && !stopped) await pass_time(runtime, clock, clock.now() + end_after_ms, stage_limit);
        const portfolio = await runtime.export_portfolio();
        return {
            portfolio: JSON.parse(JSON.stringify(portfolio)), played, stopped, waits_ran_out: waits_ran_out(portfolio).slice(0, 50), bounds_reached: bounds_reached(runtime, journeys).slice(0, 20),
            commands_not_called: [...notes.commands_not_called], clock_notes: clock_notes.slice(0, 10), scripted_apart: [...scripted_apart], untimed: [...notes.untimed].slice(0, 50),
        };
    });
}
