// One simulation, in a worker thread of its own (src/isolation.js starts it).
//
// The worker loads the SDK, says "ready", runs the one simulation it is then given, answers, and is
// terminated. Whatever the documents make the simulation do, the server's own thread is never blocked:
// if the simulation does not answer in time or outgrows its heap, the worker is stopped from outside.
import { parentPort } from 'node:worker_threads';

// Standard output belongs to the stdio transport, as in src/start.js: nothing written here reaches it
const debug = !!process.env.AWA_MCP_DEBUG;
console.log = console.info = console.debug = (...args) => { if (debug) console.error(...args); };
process.stdout.write = (chunk, ...rest) => (debug ? process.stderr.write(chunk, ...rest) : true);

const { load_sdk } = await import('./sdk.js');
await load_sdk();
const { simulate_workflow_run, simulate_journeys } = await import('./simulation.js');
const SIMULATIONS = { workflow: simulate_workflow_run, journeys: simulate_journeys };

parentPort.once('message', async ({ kind, args }) => {
    try {
        if (!SIMULATIONS[kind]) throw new Error(`No simulation is called "${kind}".`);
        parentPort.postMessage({ ok: true, result: await SIMULATIONS[kind](...args) });
    } catch (error) {
        parentPort.postMessage({ ok: false, error: { name: String(error?.name || 'Error'), message: String(error?.message ?? error), ...(error?.code ? { code: String(error.code) } : {}) } });
    }
});
parentPort.postMessage('ready');
