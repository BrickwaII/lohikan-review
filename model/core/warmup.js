/* Henry (Dec 5): "Speed shouldn't be the top priority, quality should be, but maybe we can make improvements by how the model is shown to the viewer."
   T181 (Dec 23): the page was blank while it built the camp, and then froze for another 7-13 s: the first picture made the graphics driver build ~50
   shaders in one go (~0.1 s each) and took 230 MB of shapes at once. The graphics chip had nothing to do while the camp was being built, so now both
   work at the same time:
   - breathe(): the page calls it between the steps of building the camp. It lets the browser draw the progress line and gives the graphics chip its next small job;
   - preview(): the first picture, the bare ground (the real ground shapes with fewer triangles), shown until the camp is ready;
   - prime(): looks through what was just built for kinds of surface (shader + drawing state + shape layout) that were never drawn and draws one
     example of each in a single corner pixel, under the preview, one at a time and only when the chip has finished the one before;
   - send(): hands shapes and pictures to the graphics chip in portions, also between the steps of building;
   - render(): the viewer's own loop until everything has been drawn once. The ground, roads, trees and merged buildings are there from its first frame; rest()
     queued everything else (small separate parts, largest first, and rare surfaces), which appears in portions while you can already move. The sun's
     shadows come last.
   Nothing is left out: when it is done the picture is the one that was always drawn, and this file switches itself off.
   Render and check scripts don't use it (they call renderer.render themselves and get the whole picture at once, as before). */
import * as THREE from 'three';

const chan = new MessageChannel(), waiting = []; chan.port1.onmessage = () => waiting.shift()?.();
const nextTask = () => new Promise(r => { waiting.push(r); chan.port2.postMessage(0); });   // like setTimeout(0), without its 4 ms minimum
const matsOf = o => o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
const drawable = o => o.isMesh || o.isLine || o.isPoints || o.isSprite;
const variant = o => (o.isInstancedMesh ? (o.instanceColor ? 'ic' : 'i') : '') + (o.geometry?.attributes.color?.itemSize === 4 ? 'a' : '');   // what three.js builds a separate shader for, per object
/* a part that waits for its turn is skipped when `cam` draws; walking, clicking and the code that hides far parts (batch.js, cull.js) see it as usual */
class Waiting extends THREE.Layers { constructor(own, cam) { super(); this.mask = own.mask; this.own = own; this.cam = cam; } test(l) { return l !== this.cam.layers && super.test(l); } }
const arrive = o => { if (o.layers instanceof Waiting) { o.layers.own.mask = o.layers.mask; o.layers = o.layers.own; } };
/* a stand-in with the same shape, material and place, for a call that must not walk into the object's children */
const shallow = o => { const s = Object.create(o); s.children = []; s.frustumCulled = false; s.visible = true; s.layers = new THREE.Layers(); return s; };

export function warmup(renderer, scene, camera, opts = {}) {
  const gl = renderer.getContext(), PORTION_MS = 100, SLICE_MS = 30;
  const compiled = new WeakSet(), asking = new WeakSet();     // materials whose shader is ready / being built
  const kinds = new Set(), seenMat = new WeakSet(), seenGeo = new WeakSet(), layouts = new WeakMap(), looks = new WeakMap();
  const queue = [], queued = new Set(), shapes = [], pictures = [], sent = new WeakSet(), gone = new WeakSet(); let pre = null, cam0 = null;
  let fence = null, markT = 0, lastMs = 0, mainMs = 0, base = 1e9, per = 1, used = 0, skipped = 0, clean = 0, sunOn = false, done = false, breath = performance.now(), resolve;
  const finished = new Promise(r => { resolve = r; }), stats = { first: 0, primed: 0, uploads: 0, late: 0, ready: 0, done: 0 };

  /* the page must always open, also when a graphics chip never reports back (T181, main session Dec 23): every wait has an end. After it the rest is drawn the old way. */
  const FENCE_MS = 3000, START_MS = 25000, FILL_MS = 60000, within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
  /** true when the graphics chip has finished everything asked before the last mark() */
  let mute = 0;   // a chip that twice did not answer is not asked again: a short pause instead
  const idle = () => { if (!fence) return true; if (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) { if (performance.now() - markT < (mute > 1 ? 60 : FENCE_MS)) return false; mute++; } gl.deleteSync(fence); fence = null; lastMs = performance.now() - markT; return true; };
  const mark = () => { if (fence) gl.deleteSync(fence); fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); markT = performance.now(); };
  const settled = async () => { while (!idle()) await new Promise(r => setTimeout(r, 4)); };

  const layout = g => { let s = layouts.get(g); if (s === undefined) { s = (g.index ? g.index.array.constructor.name : '-') + Object.entries(g.attributes).map(([k, a]) => k + a.itemSize + (a.normalized ? 'n' : '') + ((a.array || a.data?.array)?.constructor.name || '')).sort().join(); layouts.set(g, s); } return s; };
  const look = m => { let s = looks.get(m); if (s === undefined) { s = [m.type, m.transparent, m.depthWrite, m.depthTest, m.colorWrite, m.polygonOffset, m.blending, m.alphaTest > 0, m.alphaToCoverage, m.flatShading, m.vertexColors, m.fog, m.wireframe, ...['map', 'alphaMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'bumpMap', 'lightMap'].map(k => m[k] ? 1 : 0), m.customProgramCacheKey()].join(); looks.set(m, s); } return s; };
  const kindOf = (m, o, g, side = m.side) => side + '|' + variant(o) + '|' + look(m) + '|' + layout(g);
  const twice = m => m.transparent && m.side === THREE.DoubleSide && !m.forceSinglePass;   // three.js draws these as a back and a front pass

  const direct = renderer.renderBufferDirect;
  /* every draw of a frame passes here while render() below is in charge */
  let allow = 0, urgent = false; const late = [];
  function gated(cam, sc, geo, mat, obj, group) {
    const depth = sc === null;                                // the sun shadow pass
    if (!depth && seenMat.has(mat) && seenGeo.has(geo)) return direct.call(this, cam, sc, geo, mat, obj, group);
    if (!depth && !compiled.has(mat)) { skipped++; if (!asking.has(mat)) { asking.add(mat); late.push([mat, obj]); } return; }
    const k = (depth ? 'depth|' : '') + kindOf(mat, obj, geo);
    if (!kinds.has(k)) { if (allow <= 0 || queued.has(k)) { skipped++; if (!depth && !queued.has(k)) urgent = true; return; }   // queued: pump() draws its example first
       allow--; used++; kinds.add(k); stats.late++; }
    if (!depth) { seenGeo.add(geo); if (!mat.transparent) seenMat.add(mat); }   // see-through two-sided surfaces change side while drawing: always looked up
    return direct.call(this, cam, sc, geo, mat, obj, group);
  }
  const askLate = () => { if (!late.length) return; dress([]); for (const [m, o] of late.splice(0)) renderer.compileAsync(shallow(o), camera, side).then(() => compiled.add(m)); };   // e.g. a Blender object that just loaded

  /* a scene of its own with the real lights, so its shaders are the camp's */
  const side = new THREE.Scene(); side.matrixWorldAutoUpdate = false; let lights = null;
  const dress = list => { side.fog = scene.fog; side.background = scene.background; side.environment = scene.environment; side.environmentIntensity = scene.environmentIntensity;
    if (!lights) { lights = []; scene.updateMatrixWorld(); scene.traverseVisible(o => { if (o.isLight) lights.push(shallow(o)); }); for (let n = lights.filter(l => l.isPointLight).length; n < (opts.pointLights || 0); n++) lights.push(new THREE.PointLight(0, 0)); }
    side.children = [...lights, ...list]; };
  /* ask for the shaders of the queued examples, all at once: the driver builds them side by side */
  let expect = !!opts.preview; const ask = () => { if (expect) return; dress([]); for (const e of queue) if (!e.asked) { e.asked = true; renderer.compileAsync(e.o, camera, side).catch(() => {}).then(() => { e.ready = true; }); } };
  const showPreview = () => { if (!pre) return; dress(pre); renderer.render(side, cam0); if (!stats.first) stats.first = Math.round(performance.now()); };

  /* hand over shapes without drawing them: a portion = at most 80 shapes (each costs the driver ~1 ms, whatever its size) or 12 MB */
  const box = new THREE.Scene(); box.matrixWorldAutoUpdate = false;
  const bytes = o => { let b = o.isInstancedMesh ? o.instanceMatrix.array.byteLength : 0; for (const a of [o.geometry.index, ...Object.values(o.geometry.attributes)]) { const arr = a && (a.array || a.data?.array); if (arr && !sent.has(arr)) { sent.add(arr); b += arr.byteLength; } } return b; };
  function sendSome() {
    const part = [], back = []; let b = 0, n = 0; while (shapes.length && n < 80 && b < 12e6) { const o = shapes.shift(), q = bytes(o); b += q; if (q) n++; part.push(shallow(o)); if (o.layers instanceof Waiting) back.push(o); }
    box.children = part; const ac = renderer.autoClear; renderer.autoClear = false; renderer.renderBufferDirect = () => {};
    try { renderer.render(box, cam0 || camera); } finally { renderer.renderBufferDirect = direct; renderer.autoClear = ac; box.children = []; } back.forEach(arrive); stats.uploads++; }

  /* one small job for the graphics chip, if it is free: draw an example whose shader is ready (all are asked for at once, so the driver builds them side by side); else pictures and shapes */
  function pump(needed) {   // needed: leave examples the first full picture can do without for later
    if (!idle()) return false;
    if (expect) { if (!pre) return false; showPreview(); expect = false; mark(); ask(); return true; }   // the first picture goes before everything else
    const at = queue.findIndex(q => q.ready && (q.must || !needed)); if (needed && at < 0 && queue.some(q => q.must)) return false; let any = false, drew = false;
    if (at >= 0) { const e = queue.splice(at, 1)[0], px = renderer.getPixelRatio(); dress([e.o]); renderer.setScissor(0, 0, 1 / px, 1 / px); renderer.setScissorTest(true);
      try { renderer.render(side, cam0 || camera); } finally { renderer.setScissorTest(false); } stats.primed++; any = drew = true; for (const k of e.kinds) kinds.add(k); }
    else { const t0 = performance.now(); let k = 0; while (pictures.length && k++ < 32 && performance.now() - t0 < 20) { renderer.initTexture(pictures.shift()); any = true; }
      if (!any && shapes.length) { sendSome(); any = drew = true; } }
    if (!any) return false;
    if (drew && stats.first) showPreview();   // the browser forgets the old picture whenever something is drawn: put the preview back over it
    mark(); return true;
  }

  const api = { stats, finished, get done() { return done; }, breathing: true,
    /** meshes to show first, from this camera */
    async preview(meshes, from) { cam0 = from; cam0.updateMatrixWorld(true); const L = meshes.map(m => { m.updateMatrixWorld(true); return shallow(m); }); dress(L); await renderer.compileAsync(side, cam0); pre = L; },
    /** the first picture failed: go on without it */
    noPreview() { expect = false; ask(); },
    lightsChanged() { lights = null; },
    /** between two steps of building: at most every SLICE_MS */
    async breathe(say) { if (performance.now() - breath < SLICE_MS) return; if (say) opts.say?.(say); pump(); await nextTask(); breath = performance.now(); },
    /** kinds of surface below `root` that were never drawn: get their shaders built in the background and queue one example each */
    prime(root, must) {
      root.traverse(o => { if (!drawable(o) || !o.geometry || o.userData.noPrime) return; const g = o.geometry, n = g.attributes.position?.count; if (!n) return;
        for (const m of matsOf(o)) { if (!m.visible) continue; const k = kindOf(m, o, g); if (queued.has(k)) { if (must) { const e = queue.find(x => x.kinds.includes(k) || x.key === k); if (e) e.must = true; } continue; } queued.add(k);
          const e = { o: shallow(o), key: k, must, ready: false, kinds: twice(m) ? [kindOf(m, o, g, THREE.BackSide), kindOf(m, o, g, THREE.FrontSide)] : [k] }; for (const q of e.kinds) queued.add(q); if (Array.isArray(o.material)) e.o.material = m; queue.push(e);
          } });
      if (must) queue.sort((a, b) => !!b.must - !!a.must); ask(); },
    /** shapes (and the pictures on them) below `root` that the camera draws: queued for the graphics chip. `inView`: only what is in the picture now */
    send(root, inView) {
      const fr = inView && new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      const walk = o => { if (!o.visible) return;
        if (drawable(o) && o.geometry && o.layers.test(camera.layers) && !gone.has(o) && (!fr || !o.frustumCulled || fr.intersectsObject(o))) { gone.add(o); shapes.push(o);
          for (const m of matsOf(o)) if (!sent.has(m)) { sent.add(m); for (const k of ['map', 'alphaMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap']) { const t = m[k]; if (t && !sent.has(t) && t.image && (t.image.complete !== false)) { sent.add(t); pictures.push(t); } } } }
        for (const c of o.children) walk(c); }; walk(root); },
    /** wait until everything needed for the first full picture is done (prime(.., true) and the shapes sent so far) */
    async drained(onProgress) { const must = () => queue.reduce((a, e) => a + !!e.must, 0), all = () => must() * 100 + pictures.length * 10 + shapes.length, N = Math.max(1, all()), t0 = performance.now();
      while ((must() || pictures.length || shapes.length || !idle()) && performance.now() - t0 < START_MS) { if (pump(true)) { onProgress?.(1 - Math.min(1, all() / N)); await nextTask(); } else await new Promise(r => setTimeout(r, 2)); } },
    /** something large that is loaded separately (the Blender trees) has arrived: before everything else that waits */
    first(root) { if (done) return; const had = shapes.length; api.prime(root, true); api.send(root); shapes.unshift(...shapes.splice(had)); return api.compile([root]); },
    /** the page is ready: everything in view that was not sent yet comes in portions from now on, largest first */
    rest() { expect = false; const had = shapes.length; api.prime(scene); api.send(scene, true); const list = shapes.splice(had), R = new Map(), v = new THREE.Vector3();
      for (const o of list) { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); R.set(o, (o.isInstancedMesh ? 1e6 : 0) + (g.boundingSphere?.radius || 0) * v.setFromMatrixScale(o.matrixWorld).x); o.layers = new Waiting(o.layers, camera); }
      list.sort((a, b) => R.get(b) - R.get(a)); shapes.push(...list); pre = null; opts.rested?.(); api.compile().catch(e => console.warn('shaders', e)); },
    /** tie every material to its shader (nearly all exist by now), in short steps */
    async compile(roots = [scene]) {
      const todo = new Map(); for (const root of roots) root.traverse(o => { if (drawable(o)) for (const m of matsOf(o)) if (!compiled.has(m)) { const k = m.uuid + variant(o); if (!todo.has(k)) { asking.add(m); todo.set(k, [m, o]); } } });
      const L = [...todo.values()], jobs = [], probe = new THREE.Object3D(); dress([]);
      for (let i = 0; i < L.length; i += 24) { dress([]); const part = L.slice(i, i + 24); probe.children = part.map(x => shallow(x[1])); jobs.push(renderer.compileAsync(probe, camera, side).then(() => { for (const [m] of part) compiled.add(m); })); await api.breathe(); }
      await within(Promise.all(jobs), START_MS); },
    /** one frame of the viewer's loop */
    render() {
      if (done) return renderer.render(scene, camera);
      if (!stats.ready) stats.ready = Math.round(performance.now());
      if (performance.now() - stats.ready > FILL_MS) { for (const o of shapes.splice(0)) arrive(o); scene.traverse(arrive); queue.length = pictures.length = 0; done = true; pre = null; if (opts.sun) { opts.sun.shadow.autoUpdate = true; renderer.shadowMap.needsUpdate = true; } /* T200: `sun` is only made further down: this line stopped with an error on slow devices */ stats.done = Math.round(performance.now()); stats.gaveUp = true; resolve(stats); return renderer.render(scene, camera); }
      const now = urgent && idle(); if (!now) pump(); urgent = false;   // what arrived late (the Blender trees) goes before the small parts
      const free = now || idle() && !queue.length && !shapes.length && !pictures.length, sun = opts.sun, sh = renderer.shadowMap, t0 = performance.now();
      if (free && !now && used) { const c = lastMs + mainMs; base = Math.min(base, c); per = c - base < PORTION_MS * 0.5 ? Math.min(16, per * 2) : c - base > PORTION_MS * 1.5 ? Math.max(1, per >> 1) : per; used = 0; }   // base = what a frame costs without anything new
      allow = now ? 1 : free ? per : 0; skipped = 0;
      const hold = sun && sun.castShadow && !sunOn; if (hold) { sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = false; }   // the sun's shadows come last
      renderer.renderBufferDirect = gated; try { renderer.render(scene, camera); } finally { renderer.renderBufferDirect = direct; }
      if (sun && sun.castShadow && !hold && skipped) sh.needsUpdate = true;   // a shadow may be missing: draw the shadow map again next time
      askLate(); if (free && used) { mainMs = performance.now() - t0; mark(); }
      if (skipped || queue.length || shapes.length || pictures.length) clean = 0; else if (hold) { sunOn = true; sun.shadow.autoUpdate = true; sh.needsUpdate = true; clean = 0; }
      else if (++clean > 2 && idle()) { done = true; pre = null; if (sun) sun.shadow.autoUpdate = true; stats.done = Math.round(performance.now()); resolve(stats); }
    },
  };
  return api;
}
