// Every simulation runs in a worker thread of its own, which is terminated when it is done.
//
// How long a simulation runs depends on what the documents say, and documents come from an untrusted
// chat. The runtime bounds what one business event may set off (specification 19.11) and the tokens of a
// run (13.1), and the simulation checks its time between events; but code that never yields cannot be
// interrupted from inside its own thread, and the next unbounded path would block the server's. So every
// simulation runs in another thread:
//
//   - past LIMITS.simulation_ms, the worker is terminated, which stops even code that never yields;
//   - its heap is capped at LIMITS.simulation_heap_mb, so a loop that grows stops the worker, not the server;
//   - LIMITS.simulations_at_once bound how many run in one process;
//   - it gets none of the server's environment, so no key the server holds can reach a simulation;
//   - each worker runs one simulation, so nothing one call leaves behind is seen by the next.
//
// One worker is kept ready with the SDK loaded, so that a call does not wait for it to load.
import { Worker } from 'node:worker_threads';
import { LIMITS } from './limits.js';
import { SimulationLimitError, simulate_workflow_run, simulate_journeys } from './simulation.js';

const SCRIPT = new URL('./simulation-worker.js', import.meta.url);
const LOOP_HINT = 'Check for a loop that never exits. In a journey: stages that send it back while their conditions stay true; journey data accumulates, so the workflow that redoes the work must reset the facts that send the journey back. In a workflow: a loop that splits in parallel.';

/** A worker that loads the SDK and waits for its one simulation */
function spawn(script = SCRIPT) {
    const worker = new Worker(script, {
        // None of the server's environment, its keys included. Standard output, which belongs to the stdio
        // transport, is not taken from the worker: the worker drops what is written to its own.
        env: process.env.AWA_MCP_DEBUG ? { AWA_MCP_DEBUG: process.env.AWA_MCP_DEBUG } : {},
        // Not the flags the server was started with (--inspect, --input-type...): the worker needs none
        execArgv: [],
        // Past this heap the worker stops with ERR_WORKER_OUT_OF_MEMORY; the server's own heap is untouched
        resourceLimits: { maxOldGenerationSizeMb: LIMITS.simulation_heap_mb, maxYoungGenerationSizeMb: 32 },
    });
    const slot = { worker, exited: false };
    slot.ready = new Promise((resolve, reject) => {
        worker.once('message', message => (message === 'ready' ? resolve() : reject(new Error('The simulator did not start.'))));
        worker.once('error', reject);
        worker.once('exit', code => reject(new Error(`The simulator stopped before it started (exit code ${code}).`)));
    });
    slot.ready.catch(() => { });
    // An error is read by whoever waits for this worker; without a listener it would stop the server
    worker.on('error', () => { });
    worker.once('exit', () => { slot.exited = true; });
    // A worker kept ready must not keep the process alive; one at work is referenced again
    worker.unref();
    return slot;
}

let spare;
/** Have a worker loading or ready for the next simulation */
function prepare() {
    if (!spare || spare.exited) spare = spawn();
}
let running = 0;
const waiting = [];
/**
 * Wait for a turn among the simulations that may run at once. The wait is bounded so that a simulation
 * still has its full time before the call's own limit (LIMITS.tool_ms): past it the caller has had its answer.
 */
async function turn() {
    if (running < LIMITS.simulations_at_once) { running++; return; }
    await new Promise((resolve, reject) => {
        const go = () => { clearTimeout(timer); resolve(); };
        const timer = setTimeout(() => {
            waiting.splice(waiting.indexOf(go), 1);
            reject(new SimulationLimitError('The server is busy with other simulations and none finished in time. Try again in a moment.'));
        }, LIMITS.tool_ms - LIMITS.simulation_ms);
        waiting.push(go);
    });
}
/** Give the turn to the next simulation waiting, or free it */
function end_turn() {
    const next = waiting.shift();
    if (next) next(); else running--;
}

function within(promise, ms, error) {
    let timer;
    const late = new Promise((_, reject) => { timer = setTimeout(() => reject(error()), ms); });
    return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

/** The worker's answer to one simulation, or the reason it gave none */
function answer(worker, kind, args) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new SimulationLimitError(`The simulation did not finish within ${LIMITS.simulation_ms / 1000} seconds and was stopped. ${LOOP_HINT}`)), LIMITS.simulation_ms);
        const settle = then => value => { clearTimeout(timer); then(value); };
        worker.once('message', settle(message => {
            if (message?.ok) return resolve(message.result);
            const { name = 'Error', message: text = 'The simulation failed.', code } = message?.error || {};
            reject(Object.assign(new Error(text), { name }, code ? { code } : {}));
        }));
        worker.once('error', settle(error => reject(error?.code === 'ERR_WORKER_OUT_OF_MEMORY'
            ? new SimulationLimitError(`The simulation needed more than ${LIMITS.simulation_heap_mb} MB of memory and was stopped. ${LOOP_HINT}`)
            : error)));
        worker.once('exit', settle(code => reject(new Error(`The simulator stopped unexpectedly (exit code ${code}).`))));
        try { worker.postMessage({ kind, args }); } catch (error) { settle(reject)(error); }
    });
}

/**
 * Run one simulation of src/simulation.js in a worker thread of its own.
 * @param script  another worker script in place of the simulator, for the tests of this module: one that never yields
 */
export async function run_isolated(kind, args, script) {
    await turn();
    let slot;
    try {
        if (script) slot = spawn(script);
        else { slot = spare && !spare.exited ? spare : spawn(); spare = undefined; }
        // The next call finds its worker loaded while this one runs
        prepare();
        slot.worker.ref();
        await within(slot.ready, LIMITS.simulation_ms, () => new Error('The simulator did not start in time: the computer it runs on is busy. Nothing is wrong with the documents; call the tool again.'));
        return await answer(slot.worker, kind, args);
    } finally {
        // Terminated before the turn is given back, so that no more than simulations_at_once ever hold memory
        if (slot) await slot.worker.terminate().catch(() => { });
        prepare();
        end_turn();
    }
}

/**
 * The simulations a server uses: in worker threads (the default), or in this thread, for a test that
 * watches what the simulation itself does from inside the process.
 */
export function simulator({ isolate = true } = {}) {
    if (!isolate) return { simulate_workflow_run, simulate_journeys };
    prepare();
    return {
        simulate_workflow_run: (...args) => run_isolated('workflow', args),
        simulate_journeys: (...args) => run_isolated('journeys', args),
    };
}
