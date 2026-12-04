// The AWA website's 3D workflow: the electricity onboarding workflow as three layers in depth (systems, AI agents,
// people), its activities as blocks, the flow as edges with tokens travelling, the customer journey arcing above.
// The same numbers as the SVG posters shown before this module loads and instead of it.
//
// This core runs where it is given a canvas: in a worker on an OffscreenCanvas (worker.js), or on the main thread
// when a browser cannot hand a canvas to a worker (main-thread.js). It builds itself across frames and compiles
// its shaders with compileAsync, so that no task blocks for long; it never touches the DOM: the HTML labels over
// the canvas are placed by the page from the positions it reports.
//
// Budget (board 21): at most 25 draw calls and 20,000 triangles; here about 15 and 2,000. Pixel ratio at most 1.75.
import {
  WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Color, BufferGeometry, BufferAttribute,
  DynamicDrawUsage, MeshBasicMaterial, DoubleSide, Mesh, LineBasicMaterial, LineSegments, BoxGeometry, MeshLambertMaterial,
  InstancedMesh, EdgesGeometry, LineDashedMaterial, Line, LineLoop, PointsMaterial, Points, CanvasTexture, SRGBColorSpace,
  AdditiveBlending, CatmullRomCurve3, TubeGeometry, Vector3, Matrix4,
} from 'three';

export const LAYERS = ['system', 'agent', 'person'];
const LCOLORS = ['#38bdf8', '#a855f7', '#fbbf24'];
// [id, layer, x, stage]
export const BLOCKS = [['b0', 0, 0.0, 0], ['b1', 1, 1.1, 1], ['b2', 0, 2.2, 1], ['b3', 2, 2.9, 1], ['b4', 1, 3.8, 2], ['b5', 2, 4.7, 2],
  ['b6', 0, 5.6, 3], ['b7', 0, 6.6, 4], ['b8', 0, 7.6, 5], ['b9', 1, 8.5, 6], ['b10', 0, 9.4, 6]];
export const EDGES = [[0, 1], [1, 2], [2, 3], [3, 4], [2, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10]];
const NEXT = { 0: [0], 1: [1], 2: [2, 4], 3: [3], 4: [5], 5: [6], 6: [7], 7: [8], 8: [9], 9: [10] }; // block → outgoing edges
const MOOD = [0.1, -0.25, 0.15, -0.45, 0.35, 0.45, 0.8];   // Tomás Reyes' mood by stage, inferred: it rises once the export is approved
const NSTAGES = 7, NB = BLOCKS.length, NE = EDGES.length, SEG = 24, GRID = 12;
export const NLABELS = 3 + NSTAGES + NB;
const C = (h) => new Color(h);
const BG = C('#0b0f19'), CARD = C('#1e293b'), OK = C('#10b981'), BAD = C('#ff4d4f'), GREY = C('#64748b'), WHITE = C('#ffffff'), PINK = C('#ff8a8c');
const LCOL = LCOLORS.map(C);

// easings of board 21
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t) => ((ax * t + bx) * t + cx) * t, Y = (t) => ((ay * t + by) * t + cy) * t, dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let t = x; for (let i = 0; i < 6; i++) { const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= (X(t) - x) / d; } return Y(Math.max(0, Math.min(1, t))); };
}
export const EASE = { out: bezier(0.2, 0.7, 0.2, 1), inout: bezier(0.65, 0, 0.35, 1), travel: bezier(0.4, 0, 0.2, 1), backOut: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }, linear: (t) => t };
const smooth = (t) => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const DEFAULT = { yaw: -0.55, pitch: 0.6, dist: 13.5, tx: 4.7, ty: 0, tz: 1.2, gap: 1.25, flat: 0, fold: 0, journey: 1, dim: 0, fitMix: 0, shiftY: 0, margin: 56, marginB: 56, threads: 1, mood: 0, arcGlow: 0, focus: -1, guard: -1, person: -1, fitB: null, labels: 'key', refW: 880 };
const LERPED = ['yaw', 'pitch', 'dist', 'tx', 'ty', 'tz', 'gap', 'flat', 'fold', 'journey', 'dim', 'fitMix', 'shiftY', 'margin', 'marginB', 'threads', 'mood', 'arcGlow'];
const DISCRETE = ['focus', 'guard', 'person', 'fitB', 'labels', 'stageLabels', 'tokenPin', 'tokenCount', 'tokensVisible', 'refW'];

function buf(n, size = 3) { return new BufferAttribute(new Float32Array(n * size), size).setUsage(DynamicDrawUsage); }

/**
 * createSceneCore({ canvas, makeCanvas, width, height, dpr, state, opts, step }) → Promise<core>
 * makeCanvas(w, h) gives a 2D canvas for textures (an OffscreenCanvas in a worker); step() yields to the event loop.
 */
export async function createSceneCore({ canvas, makeCanvas, width, height, dpr: dpr0, state: s0 = {}, opts = {}, step = () => Promise.resolve() }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  let W = Math.max(1, width), H = Math.max(1, height), maxDpr = opts.maxDpr || 1.75, dprIn = dpr0 || 1;
  renderer.setPixelRatio(Math.min(dprIn, maxDpr)); renderer.setSize(W, H, false);
  await step();

  const scene = new Scene();
  const camera = new PerspectiveCamera(40, W / H, 0.1, 200);
  camera.up.set(0, 0, 1);
  scene.add(new HemisphereLight(0xc7d2fe, 0x0b0f19, 1.6));
  const sun = new DirectionalLight(0xffffff, 1.4); sun.position.set(-4, -8, 12); scene.add(sun);
  const state = { ...DEFAULT, ...s0 }, target = { ...state };
  const t0 = opts.now ? opts.now() : performance.now();
  let fitScale = 1;
  const texture = (draw) => { const c = makeCanvas(64, 64); draw(c.getContext('2d')); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; };

  // Layers: three translucent slabs in one mesh, their outlines and grids in one set of lines
  const slabGeo = new BufferGeometry(); slabGeo.setAttribute('position', buf(12)); slabGeo.setAttribute('color', buf(12));
  slabGeo.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 8, 10, 11]);
  const slabMat = new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.07, depthWrite: false, side: DoubleSide });
  scene.add(new Mesh(slabGeo, slabMat));
  const SLV = 3 * (8 + GRID * 2);
  const slabLineGeo = new BufferGeometry(); slabLineGeo.setAttribute('position', buf(SLV)); slabLineGeo.setAttribute('color', buf(SLV));
  const slabLineMat = new LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.5 });
  scene.add(new LineSegments(slabLineGeo, slabLineMat));
  LAYERS.forEach((_, i) => { for (let v = 0; v < 4; v++) slabGeo.attributes.color.setXYZ(i * 4 + v, LCOL[i].r, LCOL[i].g, LCOL[i].b); });
  for (let i = 0; i < 3; i++) for (let v = 0; v < 8 + GRID * 2; v++) { const c = v < 8 ? LCOL[i] : LCOL[i].clone().multiplyScalar(0.3); slabLineGeo.attributes.color.setXYZ(i * (8 + GRID * 2) + v, c.r, c.g, c.b); }
  await step();

  // Blocks: one instanced box; their outlines, one set of lines; a check mark over each done block
  const boxGeo = new BoxGeometry(0.88, 0.88, 1);
  const blockMat = new MeshLambertMaterial({ color: 0xffffff, emissive: 0x111827, emissiveIntensity: 1 });
  const blocksMesh = new InstancedMesh(boxGeo, blockMat, NB); blocksMesh.instanceMatrix.setUsage(DynamicDrawUsage); scene.add(blocksMesh);
  const unitEdges = new EdgesGeometry(boxGeo).attributes.position, EV = unitEdges.count;
  const outGeo = new BufferGeometry(); outGeo.setAttribute('position', buf(NB * EV)); outGeo.setAttribute('color', buf(NB * EV));
  scene.add(new LineSegments(outGeo, new LineBasicMaterial({ vertexColors: true })));
  const blocks = BLOCKS.map(() => ({ done: 0, doneAt: -1e9, show: 0 }));
  const checkTex = texture((x) => { x.fillStyle = '#10b981'; x.beginPath(); x.arc(32, 32, 26, 0, 7); x.fill(); x.lineWidth = 7; x.strokeStyle = '#04261a'; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(19, 33); x.lineTo(28, 42); x.lineTo(45, 23); x.stroke(); });
  const checkGeo = new BufferGeometry(); checkGeo.setAttribute('position', buf(NB));
  const checkMat = new PointsMaterial({ map: checkTex, size: 0.28, transparent: true, depthWrite: false, depthTest: false });
  scene.add(new Points(checkGeo, checkMat));
  await step();

  // Edges between blocks; dashed threads from the journey down to the blocks
  const edgeGeo = new BufferGeometry(); edgeGeo.setAttribute('position', buf(NE * SEG * 2)); edgeGeo.setAttribute('color', buf(NE * SEG * 2));
  scene.add(new LineSegments(edgeGeo, new LineBasicMaterial({ vertexColors: true })));
  const edgePts = EDGES.map(() => Array.from({ length: SEG + 1 }, () => new Vector3()));
  const threadGeo = new BufferGeometry(); threadGeo.setAttribute('position', buf(NB * 2));
  const threads = new LineSegments(threadGeo, new LineDashedMaterial({ color: '#10b981', transparent: true, opacity: 0.3, dashSize: 0.06, gapSize: 0.14 })); scene.add(threads);

  // The journey: a tube and its glow, rebuilt when its shape changes; stage rings as points; the mood line under it
  const arcMat = new MeshBasicMaterial({ color: '#34d399' });
  const glowMat = new MeshBasicMaterial({ color: '#10b981', transparent: true, opacity: 0.16, depthWrite: false });
  let arc = null, glow = null, arcKey = '';
  const ringTex = texture((x) => { x.fillStyle = '#0b0f19'; x.beginPath(); x.arc(32, 32, 26, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = '#10b981'; x.stroke(); });
  const ringGeo = new BufferGeometry(); ringGeo.setAttribute('position', buf(NSTAGES));
  const ringMat = new PointsMaterial({ map: ringTex, size: 0.3, transparent: true, depthWrite: false, sizeAttenuation: true });
  const rings = new Points(ringGeo, ringMat); scene.add(rings);
  const MOODN = 60;
  const moodGeo = new BufferGeometry(); moodGeo.setAttribute('position', buf(MOODN));
  const moodLine = new Line(moodGeo, new LineDashedMaterial({ color: '#fbbf24', dashSize: 0.1, gapSize: 0.08, transparent: true, opacity: 0.9 })); scene.add(moodLine);
  await step();

  // A person's ring, opening around the block a person decides; a red diamond where a guardrail holds the work
  const RINGN = 48;
  const personGeo = new BufferGeometry(); personGeo.setAttribute('position', buf(RINGN));
  const personRing = new LineLoop(personGeo, new LineBasicMaterial({ color: '#fbbf24', transparent: true, opacity: 0.95 })); scene.add(personRing);
  const diamondTex = texture((x) => { x.translate(32, 32); x.rotate(Math.PI / 4); x.fillStyle = 'rgba(255,77,79,.25)'; x.fillRect(-17, -17, 34, 34); x.lineWidth = 5; x.strokeStyle = '#ff4d4f'; x.strokeRect(-17, -17, 34, 34); });
  const diamondGeo = new BufferGeometry(); diamondGeo.setAttribute('position', buf(1));
  const diamondMat = new PointsMaterial({ map: diamondTex, size: 0.5, transparent: true, depthWrite: false, depthTest: false });
  const diamond = new Points(diamondGeo, diamondMat); scene.add(diamond);

  // Tokens: points that travel along the edges
  const TOK = opts.tokens ?? 4;
  const dotTex = texture((x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(230,234,255,.95)'); g.addColorStop(0.35, 'rgba(150,160,250,.4)'); g.addColorStop(1, 'rgba(129,140,248,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const tokGeo = new BufferGeometry(); tokGeo.setAttribute('position', buf(TOK)); tokGeo.setAttribute('color', buf(TOK));
  const tokMat = new PointsMaterial({ map: dotTex, size: 0.7, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, sizeAttenuation: true });
  scene.add(new Points(tokGeo, tokMat));
  const tokens = Array.from({ length: TOK }, (_, i) => ({ edge: [0, 2, 5, 8][i % 4], t: (i * 0.37) % 1 }));
  await step();

  // Layout
  const L = (i, s) => lerp(i * s.gap, 0, smooth(s.flat));
  const Ly = (i, s) => lerp(0, (1 - i) * 2.3, smooth(s.flat));
  const hh = (s) => 0.42 * (1 - 0.5 * smooth(s.flat));
  let dropAt = -1;                                  // blocks drop in: 60 ms apart, 500 ms each, back-out
  const dropZ = (k, now) => { if (dropAt < 0) return 0; const p = clamp((now - dropAt - k * 60) / 500, 0, 1); return 3.2 * (1 - EASE.backOut(p)); };
  function blockPos(k, s, out, now = 0) {
    const [, li, x, st] = BLOCKS[k], f = smooth(s.fold);
    return out.set(lerp(x, 1.2 + st * 1.45, f), lerp(Ly(li, s), 0, f), lerp(L(li, s), 2 * s.gap + 0.9, f) + dropZ(k, now));
  }
  function stagePos(st, s, out) {
    const t = st / (NSTAGES - 1), f = smooth(s.fold);
    return out.set(1.2 + st * 1.45, 0, 2 * s.gap + lerp(1.7, 0.9, f) + 0.55 * Math.sin(Math.PI * t) * (1 - f * 0.6));
  }
  const tmp = new Vector3(), tmp2 = new Vector3(), col = new Color(), mat4 = new Matrix4();
  const tops = BLOCKS.map(() => new Vector3()), stages = Array.from({ length: NSTAGES }, () => new Vector3());
  const labelsOut = new Float32Array(NLABELS * 3 + NB * 2);

  function camFrom(s) {
    const off = new Vector3(s.dist * Math.cos(s.pitch) * Math.sin(s.yaw), -s.dist * Math.cos(s.pitch) * Math.cos(s.yaw), s.dist * Math.sin(s.pitch));
    camera.position.set(s.tx, s.ty, s.tz).add(off);
    camera.lookAt(s.tx, s.ty, s.tz);
    camera.aspect = W / H; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  // Fit: a 2D scale and offset after the projection, so that the points asked for fill the frame (as the posters do)
  const fitM = new Matrix4();
  function frameOf(pts, margin) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { p.project(camera); const px = (p.x + 1) * W / 2, py = (1 - p.y) * H / 2; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
    const m = margin * W / (state.refW || 880);
    return [Math.log(Math.max(0.05, Math.min((W - 2 * m) / (x1 - x0), (H - 2 * m) / (y1 - y0)))), (x0 + x1) / 2, (y0 + y1) / 2];
  }
  function fit(s) {
    const all = [];
    LAYERS.forEach((_, i) => { const z = L(i, s), y0 = Ly(i, s); for (const [x, y] of [[-2.3, y0 - 0.95], [10.3, y0 - 0.95], [10.3, y0 + 0.95], [-2.3, y0 + 0.95]]) all.push(new Vector3(x, y, z)); });
    if (s.journey > 0) for (let st = 0; st < NSTAGES; st++) all.push(stagePos(st, s, new Vector3()));
    let F = frameOf(all, s.margin);
    if (s.fitB && s.fitMix > 0.001) {
      const pts = [];
      for (const k of s.fitB) { blockPos(k, s, tmp); pts.push(tmp.clone().add(new Vector3(-0.5, -0.5, 0)), tmp.clone().add(new Vector3(0.5, 0.5, 0.4))); }
      const B = frameOf(pts, s.marginB ?? s.margin);
      F = F.map((v, i) => lerp(v, B[i], s.fitMix));
    }
    const sc = Math.exp(F[0]), cx = F[1], cy = F[2];
    fitScale = sc;
    fitM.set(sc, 0, 0, sc - 2 * sc * cx / W, 0, sc, 0, -sc + 2 * sc * cy / H + 2 * (s.shiftY || 0), 0, 0, 1, 0, 0, 0, 0, 1);
    camera.projectionMatrix.premultiply(fitM);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  function place(i, v, show, dx = 0, dy = 0) {
    const o = i * 3;
    if (!show) { labelsOut[o + 2] = 0; return; }
    tmp2.copy(v).project(camera);
    labelsOut[o] = (tmp2.x + 1) * W / 2 + dx; labelsOut[o + 1] = (1 - tmp2.y) * H / 2 + dy; labelsOut[o + 2] = show === true ? 1 : show;
  }

  const KEYS = [1, 3, 7];
  let ringOpenAt = -1, lastPerson = -1, guardAt = -1, lastGuard = -1;
  function layout(s, now, dt = 0) {
    camFrom(s); fit(s);
    const f = smooth(s.fold), a = 1 - f * 0.85;
    const sp = slabGeo.attributes.position, lp = slabLineGeo.attributes.position;
    LAYERS.forEach((_, i) => {
      const z = L(i, s), y0 = Ly(i, s), c = [[-2.3, y0 - 0.95], [10.3, y0 - 0.95], [10.3, y0 + 0.95], [-2.3, y0 + 0.95]];
      c.forEach(([x, y], v) => sp.setXYZ(i * 4 + v, x, y, z));
      let o = i * (8 + GRID * 2);
      for (let e = 0; e < 4; e++) { const [x1, y1] = c[e], [x2, y2] = c[(e + 1) % 4]; lp.setXYZ(o++, x1, y1, z); lp.setXYZ(o++, x2, y2, z); }
      for (let g = 0; g < GRID; g++) { const x = g - 1 - 0.4; lp.setXYZ(o++, x, y0 - 0.95, z); lp.setXYZ(o++, x, y0 + 0.95, z); }
      place(i, tmp.set(-2.05, y0 + 0.25, z), a > 0.3 ? a : false, 0, -12);
    });
    sp.needsUpdate = true; lp.needsUpdate = true; slabMat.opacity = 0.07 * a; slabLineMat.opacity = 0.5 * a;
    // blocks, their outlines and check marks
    const h = hh(s), op = outGeo.attributes.position, oc = outGeo.attributes.color, cp = checkGeo.attributes.position;
    let nChecks = 0;
    for (let k = 0; k < NB; k++) {
      blockPos(k, s, tmp, now);
      tops[k].set(tmp.x, tmp.y, tmp.z + h);
      mat4.makeScale(1, 1, h).setPosition(tmp.x, tmp.y, tmp.z + h / 2);
      blocksMesh.setMatrixAt(k, mat4);
      const b = blocks[k], li = BLOCKS[k][1];
      const dimmed = s.focus >= 0 && k !== s.focus ? 1 - s.dim : 1;
      const glowDone = opts.cycle === false ? 0 : clamp(1 - (now - b.doneAt) / 6000, 0, 1);
      const want = Math.max(b.done, glowDone > 0 ? 1 : 0);
      b.show = want > b.show ? Math.min(want, b.show + dt / 300) : Math.max(want, b.show - dt / 900);   // done: 300 ms, ease-out
      const done = dt === 0 ? want : EASE.out(b.show);
      if (dt === 0) b.show = want;
      const lift = 0.16 + done * 0.1 + (k === s.focus ? 0.2 : 0) + (k === s.person ? 0.25 : 0);
      col.copy(CARD).lerp(LCOL[li], lift).lerp(OK, done * 0.45).lerp(BG, 1 - dimmed);
      blocksMesh.setColorAt(k, col);
      const lc = LCOL[li].clone().lerp(OK, done * 0.6).lerp(BG, (1 - dimmed) * 0.9);
      for (let v = 0; v < EV; v++) {
        op.setXYZ(k * EV + v, tmp.x + unitEdges.getX(v), tmp.y + unitEdges.getY(v), tmp.z + h / 2 + unitEdges.getZ(v) * h);
        oc.setXYZ(k * EV + v, lc.r, lc.g, lc.b);
      }
      if (done > 0.5 && dimmed > 0.8 && s.fold < 0.6) cp.setXYZ(nChecks++, tops[k].x, tops[k].y, tops[k].z + 0.05);
      const show = s.labels === 'all' || (s.labels === 'key' && KEYS.includes(k)) || (Array.isArray(s.labels) && s.labels.includes(k));
      place(3 + NSTAGES + k, tops[k], show ? dimmed : false, 0, -14);
    }
    cp.needsUpdate = true; checkGeo.setDrawRange(0, nChecks); checkMat.size = 0.3 * camera.projectionMatrix.elements[5];
    blocksMesh.instanceMatrix.needsUpdate = true; blocksMesh.instanceColor.needsUpdate = true; op.needsUpdate = true; oc.needsUpdate = true;
    blocksMesh.computeBoundingSphere();
    // edges
    const ep = edgeGeo.attributes.position, ec = edgeGeo.attributes.color;
    for (let ei = 0; ei < NE; ei++) {
      const [a1, b1] = EDGES[ei], A = tops[a1], B = tops[b1], pts = edgePts[ei];
      for (let j = 0; j <= SEG; j++) { const t = j / SEG, q = smooth(t); pts[j].set(lerp(A.x, B.x, t), lerp(A.y, B.y, q), lerp(A.z, B.z, q)); }
      const lit = blocks[a1].show > 0.5 && blocks[b1].show > 0.5;
      const c = ei === s.guard ? BAD : lit ? OK : GREY;
      for (let j = 0; j < SEG; j++) {
        const v = (ei * SEG + j) * 2;
        ep.setXYZ(v, pts[j].x, pts[j].y, pts[j].z); ep.setXYZ(v + 1, pts[j + 1].x, pts[j + 1].y, pts[j + 1].z);
        const dash = ei === s.guard && j % 2 === 1 ? 0.25 : 1;
        ec.setXYZ(v, c.r * dash, c.g * dash, c.b * dash); ec.setXYZ(v + 1, c.r * dash, c.g * dash, c.b * dash);
      }
    }
    ep.needsUpdate = true; ec.needsUpdate = true;
    // the guardrail's diamond: pulses twice, 2 × 400 ms, when the guard appears
    if (s.guard !== lastGuard) { lastGuard = s.guard; guardAt = now; }
    diamond.visible = s.guard >= 0;
    if (diamond.visible) {
      const e = edgePts[s.guard], idx = 0.66 * SEG, i0 = Math.floor(idx);
      tmp.copy(e[i0]).lerp(e[i0 + 1], idx - i0);
      diamondGeo.attributes.position.setXYZ(0, tmp.x, tmp.y, tmp.z + 0.05); diamondGeo.attributes.position.needsUpdate = true;
      const p = (now - guardAt) / 400, pulse = p < 2 ? Math.sin(Math.PI * (p % 1)) * 0.6 : 0;
      diamondMat.size = (0.5 + (paused ? 0 : pulse) * 0.5) * camera.projectionMatrix.elements[5];
      diamondGeo.computeBoundingSphere();
    }
    // the person's ring: opens in 500 ms, ease-out
    if (s.person !== lastPerson) { lastPerson = s.person; ringOpenAt = now; }
    personRing.visible = s.person >= 0 && s.fold < 0.5;
    if (personRing.visible) {
      const r = 0.78 * EASE.out(clamp((now - ringOpenAt) / 500, 0, 1)), T = tops[s.person], pp = personGeo.attributes.position;
      for (let i = 0; i < RINGN; i++) { const a2 = (i / RINGN) * Math.PI * 2; pp.setXYZ(i, T.x + Math.cos(a2) * r, T.y + Math.sin(a2) * r * 0.9, T.z + 0.02); }
      pp.needsUpdate = true; personGeo.computeBoundingSphere();
    }
    // the journey
    for (let st = 0; st < NSTAGES; st++) stagePos(st, s, stages[st]);
    const key = [s.gap, s.fold].map((v) => v.toFixed(3)).join();
    if (key !== arcKey) {
      arcKey = key;
      const curve = new CatmullRomCurve3(stages.map((v) => v.clone()), false, 'centripetal');
      if (arc) { arc.geometry.dispose(); glow.geometry.dispose(); } else { arc = new Mesh(undefined, arcMat); glow = new Mesh(undefined, glowMat); scene.add(arc, glow); }
      arc.geometry = new TubeGeometry(curve, 72, 0.035, 6, false); glow.geometry = new TubeGeometry(curve, 72, 0.12, 6, false);
      // the mood line: under the arc, its height the customer's mood
      const mp = moodGeo.attributes.position, mc = new CatmullRomCurve3(stages.map((v, i) => new Vector3(v.x, v.y - 0.05, v.z - 0.62 + MOOD[i] * 0.42)), false, 'centripetal');
      for (let i = 0; i < MOODN; i++) { mc.getPoint(i / (MOODN - 1), tmp); mp.setXYZ(i, tmp.x, tmp.y, tmp.z); }
      mp.needsUpdate = true; moodLine.computeLineDistances(); moodGeo.computeBoundingSphere();
    }
    const jv = s.journey > 0.02;
    arc.visible = glow.visible = rings.visible = jv;
    glowMat.opacity = 0.16 + 0.22 * s.arcGlow; arcMat.color.set(s.arcGlow > 0.5 ? '#6ee7b7' : '#34d399');
    let nRings = 0;
    if (jv) { const n = arc.geometry.index.count, upto = Math.floor(n * clamp(s.journey, 0, 1) / 6) * 6; arc.geometry.setDrawRange(0, upto); glow.geometry.setDrawRange(0, upto); }
    for (let st = 0; st < NSTAGES; st++) {
      const on = jv && st / (NSTAGES - 1) <= s.journey + 1e-6;
      if (on) nRings = st + 1;
      ringGeo.attributes.position.setXYZ(st, stages[st].x, stages[st].y, stages[st].z);
      place(3 + st, stages[st], on && (s.stageLabels ? s.stageLabels.includes(st) : true), 0, -26);
    }
    ringGeo.attributes.position.needsUpdate = true; ringGeo.setDrawRange(0, nRings); ringMat.size = 0.3 * camera.projectionMatrix.elements[5];
    moodLine.visible = jv && s.mood > 0.01 && s.fold < 0.5;
    moodGeo.setDrawRange(0, Math.max(2, Math.round(MOODN * clamp(s.mood, 0, 1))));
    const tp = threadGeo.attributes.position;
    for (let k = 0; k < NB; k++) {
      const st = BLOCKS[k][3], on = jv && s.fold < 0.5 && st / (NSTAGES - 1) <= s.journey;
      const from = on ? tmp.copy(stages[st]).lerp(tops[k], 1 - clamp(s.threads, 0, 1)) : tops[k];
      tp.setXYZ(k * 2, from.x, from.y, from.z); tp.setXYZ(k * 2 + 1, tops[k].x, tops[k].y, tops[k].z);
    }
    tp.needsUpdate = true; threads.computeLineDistances(); threads.geometry.computeBoundingSphere();
    for (const g of [slabGeo, slabLineGeo, outGeo, edgeGeo, ringGeo, checkGeo]) g.computeBoundingSphere();
    for (let k = 0; k < NB; k++) { tmp2.copy(tops[k]).project(camera); labelsOut[NLABELS * 3 + k * 2] = (tmp2.x + 1) * W / 2; labelsOut[NLABELS * 3 + k * 2 + 1] = (1 - tmp2.y) * H / 2; }
  }

  let paused = !!opts.paused;
  function stepTokens(dt, now) {
    const tp = tokGeo.attributes.position, tc = tokGeo.attributes.color;
    let shown = 0;
    tokens.forEach((tk, i) => {
      if (state.tokenPin && state.tokenPin[i]) { [tk.edge, tk.t] = state.tokenPin[i]; }
      else if (!paused) {
        tk.t += dt / 1600;                                            // 1.6 s per edge
        if (tk.t >= 1) {
          const b = EDGES[tk.edge][1]; blocks[b].doneAt = now;
          const outs = NEXT[b]; tk.t = 0; tk.edge = outs ? outs[Math.floor(Math.random() * outs.length)] : 0;
          if (!outs) blocks.forEach((bl) => { bl.doneAt = -1e9; });
        }
        if (tk.edge === state.guard && tk.t > 0.62) tk.t = 0.62;       // the guardrail holds the work, 120 ms short of the diamond
      }
      if (state.tokensVisible === false || i >= (state.tokenCount ?? TOK)) return;
      const e = edgePts[tk.edge], idx = EASE.travel(tk.t) * SEG, i0 = Math.min(SEG - 1, Math.floor(idx));
      tmp.copy(e[i0]).lerp(e[i0 + 1], idx - i0);
      tp.setXYZ(shown, tmp.x, tmp.y, tmp.z);
      const c = state.guard === tk.edge ? PINK : WHITE; tc.setXYZ(shown, c.r, c.g, c.b);
      shown++;
    });
    tp.needsUpdate = true; tc.needsUpdate = true; tokGeo.setDrawRange(0, shown); tokGeo.computeBoundingSphere();
    tokMat.size = 0.7 * camera.projectionMatrix.elements[5];
  }

  // pointer tilt (±2°, a 300 ms spring) and the idle drift (±3° of yaw over 14 s, after 2 s without input)
  let tiltX = 0, tiltY = 0, ptx = 0, pty = 0, inside = false, lastInput = -1e9, driftAmp = 0;
  const tweens = {};
  let last = 0, jump = false;
  const stats = { frames: 0, slow: 0, degraded: false };
  function frame(now, once) {
    const dt = Math.min(64, now - (last || now)); last = now;
    const k = jump ? 1 : 1 - Math.pow(0.0009, dt / 1000);
    for (const key of LERPED) {
      const tw = tweens[key];
      if (tw) { const p = clamp((now - tw.start) / tw.ms, 0, 1); state[key] = lerp(tw.from, tw.to, tw.ease(p)); if (p >= 1) { delete tweens[key]; target[key] = tw.to; if (tw.done) tw.done(); } }
      else state[key] = lerp(state[key], target[key], k);
    }
    for (const key of DISCRETE) state[key] = target[key];
    jump = false;
    const sp = 1 - Math.pow(0.0005, dt / 1000);                   // about 300 ms to settle
    tiltX = lerp(tiltX, inside ? ptx : 0, sp); tiltY = lerp(tiltY, inside ? pty : 0, sp);
    driftAmp = lerp(driftAmp, !paused && !inside && now - lastInput > 2000 && opts.drift !== false ? 1 : 0, 1 - Math.pow(0.2, dt / 1000));
    const drift = driftAmp * 0.052 * Math.sin((now - t0) / 14000 * Math.PI * 2);
    const view = { ...state, yaw: state.yaw + drift + tiltX, pitch: state.pitch + tiltY };
    layout(view, now, once ? 0 : dt); stepTokens(dt, now);
    renderer.render(scene, camera);
    if (!once) {
      stats.frames++;
      if (dt > 24) stats.slow++; else stats.slow = Math.max(0, stats.slow - 0.5);
      if (stats.slow > 30 && !stats.degraded) { stats.degraded = true; target.tokenCount = Math.ceil(TOK / 2); maxDpr = 1; renderer.setPixelRatio(1); renderer.setSize(W, H, false); }
    }
    return labelsOut;
  }

  // compile every program before the first frame, without blocking (KHR_parallel_shader_compile where it exists)
  layout({ ...state }, t0);
  arc.visible = glow.visible = true; moodLine.visible = personRing.visible = diamond.visible = true;
  if (renderer.compileAsync) await renderer.compileAsync(scene, camera); else renderer.compile(scene, camera);
  await step();

  return {
    frame,
    resize(w, h, dpr) { W = Math.max(1, w); H = Math.max(1, h); dprIn = dpr || dprIn; renderer.setPixelRatio(Math.min(dprIn, maxDpr)); renderer.setSize(W, H, false); },
    set(patch, how = {}) {
      const now = opts.now ? opts.now() : performance.now();
      if (how.ms) {
        const ease = EASE[how.ease || 'inout'];
        let first = true;
        for (const key of LERPED) if (key in patch && patch[key] !== state[key]) { tweens[key] = { from: state[key], to: patch[key], start: now, ms: how.ms, ease, done: first ? how.done : null }; first = false; }
        if (first && how.done) how.done();
      } else for (const key of LERPED) if (key in patch) delete tweens[key];
      Object.assign(target, patch);
      if (how.jump) { for (const key of LERPED) if (key in patch && !tweens[key]) state[key] = patch[key]; jump = true; }
    },
    drop(now) { dropAt = now; },
    markDone(list) { blocks.forEach((b, k) => { b.done = list.includes(k) ? 1 : 0; }); },
    pause(p) { paused = p; },
    pointer(x, y, isIn, now) { inside = isIn; ptx = (x - 0.5) * 0.07; pty = (y - 0.5) * 0.05; lastInput = now; },
    info() { return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, frames: stats.frames, degraded: stats.degraded, dpr: renderer.getPixelRatio() }; },
  };
}
