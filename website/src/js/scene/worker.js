// The 3D scene in a worker, on an OffscreenCanvas: three.js parses, builds and renders off the main thread, so the
// page's main thread has no long task from it (the prototype's open issue). The page places the HTML labels from
// the positions this worker posts after each frame.
import { createSceneCore } from './core.js';

let core = null, running = false, visible = true, raf = 0;
const now = () => performance.now();
const tick = (fn) => (self.requestAnimationFrame ? self.requestAnimationFrame(fn) : setTimeout(() => fn(now()), 16));
function loop(t) {
  if (!running) return;
  const labels = core.frame(t);
  self.postMessage({ type: 'labels', labels });
  if (!visible) { running = false; return; }
  raf = tick(loop);
}
function start() { if (running || !core) return; running = true; tick(loop); }

self.onmessage = async (e) => {
  const m = e.data;
  if (m.type === 'init') {
    const t0 = now();
    core = await createSceneCore({
      canvas: m.canvas, width: m.width, height: m.height, dpr: m.dpr, state: m.state, opts: { ...m.opts, now },
      makeCanvas: (w, h) => new OffscreenCanvas(w, h), step: () => new Promise((r) => setTimeout(r, 0)),
    });
    const labels = core.frame(now(), true);
    self.postMessage({ type: 'ready', labels, buildMs: now() - t0 });
    start();
    return;
  }
  if (!core) return;
  if (m.type === 'resize') { core.resize(m.width, m.height, m.dpr); if (!running) self.postMessage({ type: 'labels', labels: core.frame(now(), true) }); }
  else if (m.type === 'set') { core.set(m.patch, { ...m.how, done: m.how && m.how.done ? () => self.postMessage({ type: 'done', id: m.how.done }) : undefined }); start(); }
  else if (m.type === 'markDone') core.markDone(m.list);
  else if (m.type === 'pause') core.pause(m.paused);
  else if (m.type === 'visible') { visible = m.visible; if (visible) start(); }
  else if (m.type === 'pointer') core.pointer(m.x, m.y, m.inside, now());
  else if (m.type === 'drop') { core.drop(now()); start(); }
  else if (m.type === 'info') self.postMessage({ type: 'info', info: core.info() });
};
