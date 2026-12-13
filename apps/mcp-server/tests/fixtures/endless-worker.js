// A worker that stands in for the simulator in tests/isolation.test.js and never ends its one task,
// in the ways a simulation could: a chain of promises that never yields, as a journey loop did before the
// runtime bounded it, a plain loop, or memory that grows.
import { parentPort } from 'node:worker_threads';

parentPort.once('message', ({ kind }) => {
    if (kind === 'microtasks') { const again = () => Promise.resolve().then(again); again(); }
    if (kind === 'spin') for (;;) { /* never yields */ }
    if (kind === 'grow') { const hoard = []; for (;;) hoard.push(new Array(100_000).fill(hoard.length)); }
});
parentPort.postMessage('ready');
