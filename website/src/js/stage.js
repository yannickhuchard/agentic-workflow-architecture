// The stages of Home and How it works: the pinned hero, the principle and the flight into the run view; the six
// beats. The 3D scene loads after LCP, on idle, only with WebGL 2, without Save-Data or reduced data, without
// reduced motion and with at least 4 GB of memory when the browser says; everyone else keeps the SVG posters,
// which say what the scene says. Durations and easings are board 21's.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const params = new URLSearchParams(location.search);
const LAYER_OF = [0, 1, 0, 2, 1, 2, 0, 0, 0, 1, 0];
const LAYERS = ['system', 'agent', 'person'];
const NSTAGES = 7, NB = 11, NLABELS = 3 + NSTAGES + NB;
/** The order in which stage names claim their place: the outcome (the last), the start, then the rest */
const stageOrder = [NSTAGES - 1, ...Array.from({ length: NSTAGES - 1 }, (_, i) => i)];

export function canAfford(reduced) {
  if (params.has('nogl')) return false;
  if (reduced.matches) return false;
  if (navigator.connection?.saveData || matchMedia('(prefers-reduced-data: reduce)').matches) return false;
  if (navigator.deviceMemory && navigator.deviceMemory < 4) return false;
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

/** After the largest contentful paint and the load event, when the browser is idle */
function whenIdleAfterLcp(fn) {
  let lcp = false, loaded = document.readyState === 'complete', fired = false;
  const go = () => { if (fired || !lcp || !loaded) return; fired = true; const run = () => document.fonts.ready.then(fn); 'requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 2000 }) : setTimeout(run, 300); };
  try { new PerformanceObserver((l) => { if (l.getEntries().length) { lcp = true; go(); } }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch { lcp = true; }
  setTimeout(() => { lcp = true; go(); }, 3000); // a browser that reports no LCP
  if (!loaded) addEventListener('load', () => { loaded = true; go(); }, { once: true }); else go();
}

/** The scene's host on the main thread: a worker when the browser can hand it a canvas, else the main thread */
async function loadScene({ canvas, overlay, strings, state, opts, mark }) {
  // HTML labels over the canvas: crisp, translated, and named for screen readers by the caption beside the scene
  overlay.innerHTML = '';
  const mk = (cls, html) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.opacity = 0; overlay.appendChild(d); return d; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const els = [
    ...LAYERS.map((k) => mk(`lab layer l-${k}`, `<i></i>${esc(strings[`layer.${k}`])}`)),
    ...Array.from({ length: NSTAGES }, (_, i) => mk('lab stg', esc(strings[`stage.${i}`]))),
    ...Array.from({ length: NB }, (_, k) => mk(`lab block l-${LAYERS[LAYER_OF[k]]}`, `<b>${esc(strings[`word.${LAYERS[LAYER_OF[k]]}`])}</b>${esc(strings[`block.${k}`])}`)),
  ];
  let anchors = new Float32Array(NB * 2);
  const shown = new Float32Array(NLABELS).fill(-1);
  const S0 = LAYERS.length, wid = new Float32Array(NSTAGES), hide = new Uint8Array(NLABELS);
  const apply = (L) => {
    // stage names that would overlap one already kept are left out (on a narrow screen the arc is short)
    const kept = [];
    for (const j of stageOrder) {
      const i = S0 + j; hide[i] = 0;
      if (!(L[i * 3 + 2] > 0)) continue;
      const w = wid[j] || (wid[j] = els[i].offsetWidth), x = L[i * 3], y = L[i * 3 + 1];
      if (kept.some((k) => Math.abs(k.x - x) < (k.w + w) / 2 + 8 && Math.abs(k.y - y) < 18)) hide[i] = 1; else kept.push({ x, y, w });
    }
    for (let i = 0; i < NLABELS; i++) {
      const o = hide[i] ? 0 : L[i * 3 + 2];
      if (o !== shown[i]) { els[i].style.opacity = o; shown[i] = o; }
      if (o > 0) els[i].style.transform = `translate(${L[i * 3].toFixed(1)}px, ${L[i * 3 + 1].toFixed(1)}px)`;
    }
    anchors = L.subarray(NLABELS * 3);
  };
  const size = () => { const r = canvas.getBoundingClientRect(); return { width: Math.max(1, Math.round(r.width)), height: Math.max(1, Math.round(r.height)), dpr: devicePixelRatio || 1 }; };
  const callbacks = new Map(); let ids = 0;
  let api;
  const useWorker = !params.has('mainthread') && 'transferControlToOffscreen' in HTMLCanvasElement.prototype && typeof Worker !== 'undefined';
  mark('scene:import');
  if (useWorker) {
    const worker = new Worker(SCENE_WORKER); // eslint-disable-line no-undef
    const off = canvas.transferControlToOffscreen();
    const ready = new Promise((resolve, reject) => {
      worker.onmessage = (e) => {
        const m = e.data;
        if (m.type === 'labels') apply(m.labels);
        else if (m.type === 'ready') { apply(m.labels); resolve(m); }
        else if (m.type === 'done') { const f = callbacks.get(m.id); callbacks.delete(m.id); f && f(); }
        else if (m.type === 'info') { const f = callbacks.get('info'); callbacks.delete('info'); f && f(m.info); }
      };
      worker.onerror = (e) => reject(e);
    });
    worker.postMessage({ type: 'init', canvas: off, ...size(), state, opts }, [off]);
    const info = await ready;
    window.AWA_SITE.sceneMode = 'worker'; window.AWA_SITE.sceneBuildMs = info.buildMs;
    const post = (m) => worker.postMessage(m);
    api = {
      set(patch, how = {}) { const h = { ...how }; if (how.done) { const id = ++ids; callbacks.set(id, how.done); h.done = id; } post({ type: 'set', patch, how: h }); },
      markDone: (list) => post({ type: 'markDone', list }), pause: (p) => post({ type: 'pause', paused: p }), visible: (v) => post({ type: 'visible', visible: v }),
      pointer: (x, y, inside) => post({ type: 'pointer', x, y, inside }), resize: () => post({ type: 'resize', ...size() }), drop: () => post({ type: 'drop' }),
      info: () => new Promise((r) => { callbacks.set('info', r); post({ type: 'info' }); }),
    };
  } else {
    const { createMainScene } = await import(SCENE_MAIN); // eslint-disable-line no-undef
    const core = await createMainScene(canvas, { ...size(), state, opts });
    window.AWA_SITE.sceneMode = 'main';
    let running = false, visible = true;
    const loop = (t) => { if (!running) return; apply(core.frame(t)); if (!visible || document.hidden) { running = false; return; } requestAnimationFrame(loop); };
    const start = () => { if (running) return; running = true; requestAnimationFrame(loop); };
    apply(core.frame(performance.now(), true)); start();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
    api = {
      set(patch, how) { core.set(patch, how); start(); }, markDone: (l) => core.markDone(l), pause: (p) => core.pause(p), visible: (v) => { visible = v; if (v) start(); },
      pointer: (x, y, inside) => core.pointer(x, y, inside, performance.now()), resize: () => { const s = size(); core.resize(s.width, s.height, s.dpr); apply(core.frame(performance.now(), true)); }, drop: () => { core.drop(performance.now()); start(); },
      info: async () => core.info(),
    };
  }
  new ResizeObserver(() => api.resize()).observe(canvas);
  new IntersectionObserver((es) => api.visible(es[0].isIntersecting), { threshold: 0 }).observe(canvas);
  document.addEventListener('visibilitychange', () => api.visible(!document.hidden));
  const host = canvas.parentElement;
  host.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); api.pointer((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, true); });
  host.addEventListener('pointerleave', () => api.pointer(0.5, 0.5, false));
  api.anchor = (k) => ({ x: anchors[k * 2], y: anchors[k * 2 + 1] });
  return api;
}

/** Labels over a poster (no WebGL, reduced motion, or before the 3D arrives), at the anchors the poster was drawn with */
function posterLabels(ov, sceneEl, spec, strings, few) {
  if (!ov || !spec) return;
  const r = sceneEl.getBoundingClientRect(), s = Math.min(r.width / spec.w, r.height / spec.h), ox = (r.width - spec.w * s) / 2, oy = (r.height - spec.h * s) / 2;
  ov.textContent = '';
  const add = (cls, [x, y], html) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.transform = `translate(${(ox + x * s).toFixed(1)}px, ${(oy + y * s).toFixed(1)}px)`; ov.appendChild(d); return d; };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  for (const [i, p] of Object.entries(spec.layers)) add(`lab layer l-${LAYERS[i]}`, p, `<i></i>${esc(strings[`layer.${LAYERS[i]}`])}`);
  const kept = [];
  for (const j of stageOrder) {
    const p = spec.stages[j]; if (!p || (few && j !== 0 && j !== NSTAGES - 1)) continue;
    const d = add('lab stg', [p[0], p[1] - 14], esc(strings[`stage.${j}`])), x = ox + p[0] * s, y = oy + (p[1] - 14) * s, w = d.offsetWidth;
    if (kept.some((k) => Math.abs(k.x - x) < (k.w + w) / 2 + 8 && Math.abs(k.y - y) < 18)) d.remove(); else kept.push({ x, y, w });
  }
  for (const [k, p] of Object.entries(spec.blocks)) if (!few || k === '1') add(`lab block l-${LAYERS[LAYER_OF[k]]}`, [p[0], p[1] - 26], `<b>${esc(strings[`word.${LAYERS[LAYER_OF[k]]}`])}</b>${esc(strings[`block.${k}`])}`);
}

function posters(ctx, page) {
  const { $, $$, S } = ctx;
  const sceneEl = $('#scene'), ov = $('#scene .ov');
  let current = null;
  const show = (name) => {
    const more = $('#more-posters');
    if (more && name !== 'rest' && name !== 'b0') { $('#scene .poster').append(more.content); more.remove(); }
    $$('#scene .poster svg').forEach((s) => { const on = s.dataset.poster === name; s.classList.toggle('on', on); if (page === 'home') s.style.display = on ? '' : 'none'; });
    current = name;
    if (!sceneEl.classList.contains('gl')) posterLabels(ov, sceneEl, S.posters[name], S.scene, innerWidth <= 900 && page === 'home');
  };
  addEventListener('resize', () => { if (current && !sceneEl.classList.contains('gl')) show(current); });
  const anchor = (name, k) => { const P = S.posters[name], r = sceneEl.getBoundingClientRect(), s = Math.min(r.width / P.w, r.height / P.h); return { x: (r.width - P.w * s) / 2 + P.blocks[k][0] * s, y: (r.height - P.h * s) / 2 + P.blocks[k][1] * s }; };
  return { show, anchor, get current() { return current; } };
}

// ---------------------------------------------------------------- Home
const ZOOM = { tx: 2.2, ty: 0, tz: 2.0, yaw: -0.3, pitch: 0.42, dist: 11.5, gap: 2.1, journey: 0, fitMix: 1, fitB: [0, 1, 2, 3], marginB: 150, margin: 56 };
const REST = { tx: 4.7, ty: 0, tz: 1.2, yaw: -0.55, pitch: 0.6, dist: 13.5, gap: 1.25, journey: 1, fitMix: 0, fitB: [0, 1, 2, 3], margin: 56, marginB: 150 };
const FLAT = { yaw: -0.12, pitch: 1.12, dist: 13, tx: 4.7, ty: 0, tz: 0.4, flat: 1, journey: 0, fitMix: 0, gap: 1.25, margin: 44, dim: 0, focus: -1, labels: [0, 1, 2, 3, 4, 5, 9, 10], person: -1 };

// ---------------------------------------------------------------- Home's story: the short film and the conversation with an assistant
// Both follow Pause motion and reduced motion: the film then waits for Play, the conversation is shown whole.
function story(ctx) {
  const { $, $$, S, reduced } = ctx;
  const still = () => reduced.matches || ctx.paused;
  const setBtn = (b, icon, label) => { if (!b) return; b.querySelector('span').textContent = label; if (b.classList.contains('vbtn')) b.title = label; b.querySelector('svg').innerHTML = icon; };
  const ICON = { play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14"/>', vol: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>', mute: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/>', replay: '<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v5h5"/>' };
  const O = S.open || {}, D = S.demo || {};

  // the short film: muted, it plays while in view; sound on asks for it
  const video = $('#teaser-video'), vPlay = $('#teaser-play'), vSound = $('#teaser-sound');
  let inView = false, wantPlay = true;
  const showPlay = () => { const on = video && !video.paused; setBtn(vPlay, on ? ICON.pause : ICON.play, on ? O.pause : O.play); };
  const showSound = () => { setBtn(vSound, video.muted ? ICON.vol : ICON.mute, video.muted ? O.sound : O.mute); };
  const tryPlay = () => { if (!video) return; video.preload = 'auto'; video.play().catch(() => {}).finally(showPlay); };
  if (video) {
    if (still()) wantPlay = false;
    showPlay(); showSound();
    video.addEventListener('play', showPlay); video.addEventListener('pause', showPlay);
    new IntersectionObserver((es) => es.forEach((e) => { inView = e.isIntersecting; if (inView && wantPlay) tryPlay(); else if (!inView && !video.paused) video.pause(); }), { threshold: 0.35 }).observe(video);
    vPlay.addEventListener('click', () => { if (video.paused) { wantPlay = true; tryPlay(); } else { wantPlay = false; video.pause(); } });
    vSound.addEventListener('click', () => { video.muted = !video.muted; showSound(); if (!video.muted && video.paused) { wantPlay = true; tryPlay(); } });
  }

  // the conversation: one message after the other, then Replay
  const chat = $('#chat'), msgs = $('#chat .msgs'), ctl = $('#chat-ctl');
  let timer = 0, step = 0, playing = false;
  const items = chat ? $$('.m', chat) : [];
  const WAIT = { u: 1300, t: 750, w: 1000, a: 1600 };
  const kind = (el) => (el.classList.contains('u') ? 'u' : el.classList.contains('t') ? 't' : el.classList.contains('w') ? 'w' : 'a');
  const showAll = () => { clearTimeout(timer); playing = false; chat?.classList.remove('play'); items.forEach((el) => el.classList.add('on')); if (ctl) { ctl.hidden = false; setBtn(ctl, ICON.replay, D.replay); } };
  function next() {
    if (step >= items.length) { playing = false; setBtn(ctl, ICON.replay, D.replay); return; }
    const el = items[step++]; el.classList.add('on');
    msgs.scrollTo({ top: msgs.scrollHeight, behavior: 'smooth' });
    timer = setTimeout(next, WAIT[kind(el)]);
  }
  function play() {
    clearTimeout(timer); step = 0; playing = true;
    items.forEach((el) => el.classList.remove('on')); chat.classList.add('play'); msgs.scrollTop = 0;
    ctl.hidden = false; setBtn(ctl, ICON.pause, D.pause);
    timer = setTimeout(next, 400);
  }
  if (chat) {
    $$('.host').forEach((b) => b.addEventListener('click', () => {
      $$('.host').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      chat.dataset.host = b.dataset.host; $('.chat-bar .name', chat).textContent = b.textContent;
    }));
    ctl.addEventListener('click', () => { if (playing) showAll(); else if (still()) showAll(); else play(); });
    if (still()) showAll();
    else new IntersectionObserver((es, ob) => es.forEach((e) => { if (e.isIntersecting) { ob.disconnect(); if (still()) showAll(); else play(); } }), { threshold: 0.35 }).observe(chat);
  }
  return { pause(p) { if (p) { wantPlay = false; video?.pause(); if (playing) showAll(); } } };
}

export function home(ctx) {
  const { $, $$, S, reduced, mark } = ctx;
  ctx.onScene(story(ctx));
  const P = posters(ctx, 'home');
  const sceneEl = $('#scene'), pin = $('#pin'), hero = $('#intro'), pr = $('#principle'), proof = $('#proof'), contract = $('#contract'), inside = $('#inside'), runview = $('#runview');
  let scene = null, flying = false, beat = 0, arcUntil = 0;
  const narrow = () => innerWidth <= 900;
  P.show('rest');

  function update() {
    if (narrow()) { [hero, pr, proof].forEach((el) => { el.style.opacity = ''; el.style.transform = ''; el.style.pointerEvents = ''; }); return; }
    const p = clamp((scrollY - pin.offsetTop) / Math.max(1, pin.offsetHeight - innerHeight), 0, 1);
    const out = smooth(0.06, 0.2, p), inn = smooth(0.18, 0.3, p), z = smooth(0.12, 0.42, p);
    hero.style.opacity = 1 - out; hero.style.transform = `translateY(${-30 * out}px)`; hero.style.pointerEvents = out > 0.5 ? 'none' : '';
    hero.inert = out > 0.5;
    proof.style.opacity = 1 - out; proof.inert = out > 0.5;
    pr.style.opacity = inn; pr.style.transform = `translateY(${24 * (1 - inn)}px)`; pr.style.pointerEvents = inn > 0.5 ? 'auto' : 'none';
    $('#rail').style.opacity = inn; $('#rail i').style.transform = `scaleY(${clamp((p - 0.3) / 0.7, 0, 1)})`;
    beat = inn < 0.5 ? 0 : p < 0.55 ? 1 : p < 0.78 ? 2 : 3;
    $$('#principle .beat').forEach((b) => b.classList.toggle('on', +b.dataset.beat === beat));
    contract.classList.toggle('on', beat >= 1 && !flying);
    inside.classList.toggle('on', beat === 3 && !flying); inside.inert = !(beat === 3 && !flying);
    if (flying) return;
    if (scene) {
      const s = {}; for (const k in REST) s[k] = Array.isArray(REST[k]) ? REST[k] : lerp(REST[k], ZOOM[k], z);
      s.focus = z > 0.5 ? 1 : -1; s.dim = 0.45 * smooth(0.3, 0.45, p); s.labels = z > 0.5 ? [1] : 'key'; s.person = z > 0.5 ? -1 : 3;
      if (performance.now() < arcUntil && z < 0.01) delete s.journey;   // the arc is still drawing
      scene.set(s, { jump: true });
      scene.markDone(beat === 3 ? [0, 1] : []);
    } else P.show(z > 0.5 ? 'zoom' : 'rest');
    placeContract();
  }
  function placeContract() {
    if (!contract.classList.contains('on')) return;
    const r = sceneEl.getBoundingClientRect(), st = $('#stage').getBoundingClientRect();
    const a = scene ? scene.anchor(1) : P.anchor('zoom', 1);
    contract.style.left = `${Math.min(r.left - st.left + a.x + 70, st.width - 350)}px`; contract.style.top = `${Math.max(80, r.top - st.top + a.y - 170)}px`;
  }
  let frame = null;
  function fly(into) {
    flying = into; document.body.classList.toggle('flying', into); document.body.classList.remove('landed');
    runview.classList.toggle('on', into); contract.classList.remove('on'); inside.classList.remove('on');
    const still = reduced.matches || !scene;
    if (into) {
      // the real journey view loads behind the flight, and takes over at 900 ms
      if (!frame) { frame = document.createElement('iframe'); frame.title = $('#run-open').textContent.trim(); frame.src = $('#run-open').href; frame.loading = 'eager'; runview.append(frame); }
      const t0 = performance.now();
      const land = () => setTimeout(() => { if (flying) { document.body.classList.add('landed'); frame.classList.add('on'); } }, Math.max(0, (still ? 200 : 900) - (performance.now() - t0)));
      if (frame.dataset.loaded) land(); else frame.addEventListener('load', () => { frame.dataset.loaded = '1'; land(); }, { once: true });
      if (scene && !still) scene.set(FLAT, { ms: 900, ease: 'inout' }); else if (scene) scene.set(FLAT, { jump: true }); else P.show('flat');
      $('#back').focus();
    } else {
      frame?.classList.remove('on');
      if (scene && !still) scene.set({ ...ZOOM, flat: 0, focus: 1, dim: 0.45, labels: [1] }, { ms: 700, ease: 'inout', done: update });
      else if (scene) scene.set({ ...ZOOM, flat: 0 }, { jump: true });
      else P.show('zoom');
      inside.focus(); update();
    }
  }
  inside.addEventListener('click', () => fly(true));
  $('#back').addEventListener('click', () => fly(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && flying) fly(false); });
  let ticking = false;
  const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; update(); }); };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
  (function follow() { if (contract.classList.contains('on')) placeContract(); requestAnimationFrame(follow); })();
  update();
  if (canAfford(reduced)) whenIdleAfterLcp(async () => {
    const state = narrow() ? { person: 3, labels: [1], stageLabels: [0, 6], journey: 0 } : { person: 3, journey: 0 };
    scene = await loadScene({ canvas: $('#scene canvas'), overlay: $('#scene .ov'), strings: S.scene, state, opts: { paused: ctx.paused }, mark });
    window.AWA_SITE.scene = scene; ctx.onScene(scene);
    requestAnimationFrame(() => {
      sceneEl.classList.add('gl'); mark('scene:first-frame');
      scene.set({ journey: 1 }, { ms: 1200, ease: 'inout' }); arcUntil = performance.now() + 1250;   // the journey arc draws, 1.2 s
      update();
    });
  });
}

// ---------------------------------------------------------------- How it works: six beats over one pinned scene
const BASE = { gap: 1.25, flat: 0, fold: 0, journey: 1, dim: 0, focus: -1, guard: -1, person: -1, fitMix: 0, margin: 30, marginB: 30, shiftY: 0, labels: [], tokensVisible: true, tokenPin: null, threads: 1, mood: 0, arcGlow: 0, refW: 860 };
const BEATS = [
  { ...BASE, yaw: -0.5, pitch: 0.6, dist: 13.5, tx: 4.7, ty: 0, tz: 1.2, gap: 1.6, done: [] },
  { ...BASE, yaw: -0.3, pitch: 0.45, dist: 10.5, tx: 1.5, ty: 0, tz: 1.6, journey: 0, dim: 0.5, focus: 1, fitMix: 1, fitB: [0, 1, 2, 3], marginB: 200, labels: [1], done: [0] },
  { ...BASE, yaw: -0.3, pitch: 0.45, dist: 10.5, tx: 1.5, ty: 0, tz: 1.6, journey: 0, dim: 0.5, focus: 1, guard: 1, fitMix: 1, fitB: [0, 1, 2, 3], marginB: 200, labels: [1], tokenPin: [[1, 0.62]], done: [0] },
  { ...BASE, yaw: -0.35, pitch: 0.5, dist: 11, tx: 3.2, ty: 0, tz: 2.2, journey: 0, dim: 0.45, focus: 3, person: 3, fitMix: 1, fitB: [1, 2, 3, 4, 5], marginB: 200, labels: [3], done: [0, 1, 2] },
  { ...BASE, yaw: -0.42, pitch: 0.5, dist: 13.5, tx: 4.7, ty: 0, tz: 1.2, fold: 0.45, mood: 1, arcGlow: 1, done: [0, 1, 2, 3, 4, 5, 6, 7, 8] },
  { ...BASE, yaw: -0.06, pitch: 0.32, dist: 12, tx: 5, ty: 0, tz: 3, fold: 1, mood: 1, arcGlow: 1, fitMix: 1, fitB: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], marginB: 40, shiftY: 0.3, tokensVisible: false, done: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
];

export function how(ctx) {
  const { $, $$, S, reduced, mark } = ctx;
  const P = posters(ctx, 'how');
  const story = $('#story'), sceneEl = $('#scene'), hstage = $('#hstage'), jlist = $('#jlist');
  let scene = null, beat = -1, dropped = false;
  const narrow = () => innerWidth <= 900;
  function setBeat(i, how) {
    if (i === beat) return;
    const before = beat; beat = i;
    $$('#beats button').forEach((b) => { if (+b.dataset.b === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    $$('#bars i').forEach((b, k) => b.classList.toggle('on', k <= i));
    $$('.fcard').forEach((c) => c.classList.toggle('on', +c.dataset.card === i));
    jlist.classList.toggle('on', i === 5 && (how === 'button' || !scene || reduced.matches));
    if (scene) {
      const { done, ...st } = BEATS[i];
      const still = reduced.matches;
      if (i === 4 && !still) { // the journey above: the arc brightens, the threads draw (800 ms), the mood line draws left to right
        const { threads, mood, ...cam } = st;
        scene.set(cam, { ms: how === 'jump' ? 1 : 900 });
        scene.set({ threads: 0, mood: 0 }, { jump: true });
        scene.set({ threads: 1 }, { ms: 800, ease: 'out' }); scene.set({ mood: 1 }, { ms: 1400, ease: 'out' });
      } else if (i === 5 && how !== 'button' && !still && !narrow()) {
        const { fold, ...rest } = st; scene.set(rest, { ms: 900 }); scrub();     // the fold follows the scroll
      } else if (i === 5 && !still) {
        scene.set(st, { ms: 900, done: () => jlist.classList.add('on') });
      } else scene.set(st, still ? { jump: true } : { ms: how === 'jump' ? 1 : 900 });
      scene.markDone(done);
      if (i === 0 && !dropped && !still) { dropped = true; scene.drop(); scene.set({ journey: 0 }, { jump: true }); scene.set({ journey: 1 }, { ms: 1200, ease: 'inout' }); }
    } else P.show('b' + i);
    if (before === -1) return;
    requestAnimationFrame(placeCards);
  }
  function placeCards() {
    const card = $(`.fcard[data-card="${beat}"]`); if (!card) return;
    const k = beat === 3 ? 3 : 1, r = sceneEl.getBoundingClientRect(), hr = hstage.getBoundingClientRect();
    const a = scene ? scene.anchor(k) : P.anchor('b' + beat, k);
    if (!a || Number.isNaN(a.x)) return;
    const w = card.offsetWidth, h = card.offsetHeight;
    card.style.left = `${clamp(r.left - hr.left + a.x + 60, 10, hr.width - w - 10)}px`;
    card.style.top = `${clamp(r.top - hr.top + a.y - h - 40, 10, hr.height - h - 60)}px`;
  }
  const progress = () => clamp((scrollY - story.offsetTop) / Math.max(1, story.offsetHeight - innerHeight), 0, 0.9999);
  function scrub() { // beat 6: the fold is scrubbed by the scroll; at the end the journey view takes over (400 ms)
    if (!scene || beat !== 5 || narrow() || reduced.matches) return;
    const f = clamp((progress() * 6 - 5) / 0.75, 0, 1);
    scene.set({ fold: f }, { jump: true });
    jlist.classList.toggle('on', f > 0.97);
  }
  function onScroll() { if (narrow()) return; setBeat(Math.floor(progress() * 6)); scrub(); }
  let ticking = false;
  addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); }, { passive: true });
  addEventListener('resize', onScroll);
  $$('#beats button').forEach((b) => b.addEventListener('click', () => {
    const i = +b.dataset.b;
    if (narrow()) { setBeat(i, 'button'); return; }
    const y = story.offsetTop + (i + (i === 5 ? 0.95 : 0.5)) / 6 * (story.offsetHeight - innerHeight);
    scrollTo({ top: y, behavior: reduced.matches ? 'auto' : 'smooth' });
    setBeat(i, 'button');
  }));
  $('#beats').addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return; e.preventDefault();
    // From the button that has the focus: while the page is still scrolling to it, beat follows the scroll and lags behind
    const from = +e.target.closest('button').dataset.b;
    const n = $(`#beats button[data-b="${clamp(from + d, 0, 5)}"]`); n.focus(); n.click();
  });
  (function follow() { placeCards(); requestAnimationFrame(follow); })();
  P.show('b0'); setBeat(0, 'jump'); onScroll();
  if (canAfford(reduced)) whenIdleAfterLcp(async () => {
    const { done, ...st } = BEATS[Math.max(0, beat)];
    scene = await loadScene({ canvas: $('#scene canvas'), overlay: $('#scene .ov'), strings: S.scene, state: { ...st, journey: 0 }, opts: { paused: ctx.paused }, mark });
    window.AWA_SITE.scene = scene; ctx.onScene(scene);
    const b = beat; beat = -1;
    requestAnimationFrame(() => { sceneEl.classList.add('gl'); mark('scene:first-frame'); setBeat(b, 'jump'); if (b !== 0) scene.set({ journey: BEATS[b].journey }, { jump: true }); });
  });
}
