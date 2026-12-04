// The 3D scene on the main thread, for browsers that cannot hand a canvas to a worker. It builds across frames and
// compiles its shaders with compileAsync, so that each task stays short.
import { createSceneCore } from './core.js';

export async function createMainScene(canvas, { width, height, dpr, state, opts }) {
  const nextFrame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  const core = await createSceneCore({ canvas, width, height, dpr, state, opts, makeCanvas: (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, step: nextFrame });
  return core;
}
