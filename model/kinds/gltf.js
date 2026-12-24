// Objects from glTF files built in Blender (assets/<name>/ in lohikan-3d: script -> .glb -> meshopt + KTX2; T098, T099 phase 2).
/* Henry (Dec 12, T099): free tools only, must run on phones from ~2022, stay on three.js.
   Henry (Dec 15): "continue the work of making the buildings as realistic as possible with blender". This is the one way a Blender
   asset reaches the web model: a single vehicle (the quad pilot) as well as a whole area scene later (amphitheater, circus, dining, T110b4).
   How it works:
   - The procedural three.js object stays as the STAND-IN: it is shown at once, used by every Node check (kind_checks, locks, regress
     object list) and by walk collisions, and it comes back if a file fails to load (missing on the server, old phone, offline).
   - Files: <base>/<name>/<name>_lod<i>.opt.glb, one per level of detail (or o.files). <base> = the model's assets/ folder next to
     kinds/ (deploy.sh copies $LOHI_HOME/assettools/out/<name>_lod*.opt.glb there); ?gltf=0 on the page turns all of it off.
   - Levels: THREE.LOD, level i shown from o.lods[i] metres (quad: 0 / 12 / 35). The coarsest level loads right after the page (small),
     finer levels only when the camera first comes within reach of them, so a phone that never walks to the ATV pad never downloads LOD0.
   - Decoders: meshopt (EXT_meshopt_compression, ~20 KB) and the KTX2/Basis transcoder (~600 KB wasm, from the same three@0.180.0 as the
     page) are only fetched when the first glTF file is wanted, and the transcoder only when a file really has KTX2 textures.
   - Each URL is loaded once; instances are clones that share geometry and textures. Variants: o.only = { regexp: shownName } shows one node
     of a family (quad number stickers: { '^number_\\d+$': 'number_3' }), o.colors = { materialName: hex } recolours a material (one copy per variant, shared).
   - Frames: 'local' (default): the file is in the object's own frame (front +x, up +y, standing on y = 0, like kinds/assets/*.js).
     'world': the file is in viewer world coordinates (area scenes from tools/assets/area_kit.py: Blender (map x - 1612, map y - 1606,
     elevation - 440), Z up, which the glTF exporter turns into the viewer frame); the loaded scene is moved by the inverse of the root's
     world matrix so it lands where it was modelled, wherever the entry's root was placed. Use settle: false for those.
   - The viewer calls gltfUpdate(camera, renderer) from scene.onBeforeRender (also covers render/regress/perf scripts) and gets
     window.__gltf = { roots, stats, idle() } for the tools. Roots are tagged userData.noMerge so batch.js / cull.js leave them alone. */
import * as THREE from 'three';
import { SLIM } from '../core/slim.js';

const CDN = 'https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/';   // same three as the viewer's importmap (render tools serve it locally)
const inBrowser = typeof window !== 'undefined' && typeof document !== 'undefined' && !!window.WebGLRenderingContext;
const query = inBrowser ? new URLSearchParams(location.search) : null;
export const GLTF = {
  base: (() => { try { return new URL('../assets/', import.meta.url).href; } catch (e) { return './assets/'; } })(),
  enabled: inBrowser && query.get('gltf') !== '0',
  hold: false,   // T200: true while Real photos is on: the photo is painted on what is loaded, so nothing is let go
  roots: [], stats: { requested: 0, loaded: 0, failed: 0, levels: 0, pending: 0 },
};
let renderer = null, loaderP = null, ktx2 = null, lastT = -1e9, gotRenderer;
const rendererP = new Promise(r => { gotRenderer = r; });   // KTX2Loader.detectSupport needs the renderer: files wait for the first render
const cache = new Map();          // url -> Promise<THREE.Object3D> (the loaded scene, never added to the scene itself)
const varMats = new Map();        // variant key -> recoloured material copy

export function gltfSetRenderer(r) { if (r && !renderer) { renderer = r; gotRenderer(r); } }

async function loader() {
  if (!loaderP) loaderP = (async () => {
    const [{ GLTFLoader }, { KTX2Loader }, { MeshoptDecoder }] = await Promise.all([
      import('three/addons/loaders/GLTFLoader.js'), import('three/addons/loaders/KTX2Loader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
    ktx2 = new KTX2Loader().setTranscoderPath(CDN + 'libs/basis/');   // the wasm is fetched on the first KTX2 texture only
    ktx2.detectSupport(await rendererP);
    await MeshoptDecoder.ready;
    return new GLTFLoader().setKTX2Loader(ktx2).setMeshoptDecoder(MeshoptDecoder);
  })();
  return loaderP;
}
function load(url) {
  if (!cache.has(url)) {
    GLTF.stats.requested++; GLTF.stats.pending++;
    const p = loader().then(l => l.loadAsync(url)).then(g => { GLTF.stats.loaded++; return g.scene; })
      .catch(e => { GLTF.stats.failed++; console.warn('gltf: could not load', url, '- keeping the procedural stand-in', e && e.message ? e.message : e); throw e; })
      .finally(() => { GLTF.stats.pending--; });
    cache.set(url, p);
  }
  return cache.get(url);
}

/* Henry (Dec 24, T200): "The model viewer keeps crashing when I try to move around it on" a phone: every detail that was ever near stayed in memory. On
   phones a finer level is let go again once the camera is more than twice as far as it was needed (LEAVE); the coarsest level always stays, and
   walking back loads the finer one again (from the browser's own store, no new download). */
const users = new Map(), LEAVE = 2;
function drop(url) {
  const k = (users.get(url) || 1) - 1; users.set(url, k); if (k > 0) return;
  const p = cache.get(url); cache.delete(url); users.delete(url);
  p?.then(s => s.traverse(m => { if (!m.isMesh) return; m.geometry.dispose(); for (const mt of [].concat(m.material)) for (const t of Object.values(mt)) if (t && t.isTexture) t.dispose(); })).catch(() => {});
}
function instance(src, o, name) {
  const g = src.clone(true);
  g.traverse(m => {
    if (o.only) for (const [fam, keep] of Object.entries(o.only)) if (new RegExp(fam).test(m.name)) m.visible = m.name === keep;
    if (!m.isMesh) return;
    if (o.colors) {
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      const out = mats.map(mt => {
        const c = mt && o.colors[mt.name]; if (c == null) return mt;
        const k = `${name}|${mt.uuid}|${c}`;
        if (!varMats.has(k)) { const cm = mt.clone(); cm.color.set(c); varMats.set(k, cm); }
        return varMats.get(k);
      });
      m.material = Array.isArray(m.material) ? out : out[0];
    }
    /* T108 (Dec 15, Henry: "as realistic as possible with blender"): o.receiveShadow false for assets inside a building: the viewer keeps the Sports Center's
       'interior' group out of the sun shadows (index.*.html T100), so an interior asset that received them sat in the roof's shadow, darker than the
       stand-in and the s07 photo */
    m.castShadow = o.castShadow !== false; m.receiveShadow = o.receiveShadow !== false;
  });
  return g;
}

/** gltfAsset(name, standIn, o) -> THREE.Group holding the stand-in now and the glTF levels once they arrive.
 *  o: lods [metres per level, finest first] (default [0, 12, 35]); files [file names per level] (default <name>_lod<i>.opt.glb);
 *     only, colors (variants, see above); frame 'local' | 'world'; reach (metres beyond a level's own range at which its file is fetched,
 *     default 25); eager (load the coarsest level at once, default true; false = only when the camera comes within o.far, default 400);
 *     gltf: false (stand-in only); root (a Group to fill instead of a new one: the kind below passes its own);
 *     keep (regexp source: stand-in meshes with a matching name stay visible once the glTF is in);
 *     castShadow / receiveShadow: false keeps the loaded meshes out of the sun shadows (interiors, T108). */
export function gltfAsset(name, standIn, o = {}) {
  const root = o.root || new THREE.Group(); if (!o.root) root.name = name + ' (gltf)';
  root.add(standIn); root.userData.gltf = name; root.userData.noMerge = true; root.userData.gltfState = 'stand-in';
  for (const k of ['feet', 'underframe']) if (standIn.userData[k] !== undefined) root.userData[k] = standIn.userData[k];
  if (!GLTF.enabled || o.gltf === false) return root;
  const dist = o.lods || [0, 12, 35], files = o.files || dist.map((_, i) => `${name}_lod${i}.opt.glb`); const reach = o.reach ?? 25;
/* Henry (Dec 24, T200): "Lower res is fine, accuracy shouldn't be lost entirely": the light setting has the same shapes as full (without the finest level the bleachers lost legs and braces) */
  const n = dist.length;
  const base = o.base || GLTF.base, url = i => base + name + '/' + files[i];
  const lod = new THREE.LOD(); lod.name = name + ' LODs';
  const got = new Array(n).fill(false), asked = new Array(n).fill(false);
  const p = new THREE.Vector3();
  /* Henry (Dec 15, T110b4): o.keep = regexp of stand-in mesh names that stay visible next to the glTF (the amphitheater stage keeps its
     procedural posts, pier blocks and wing skirts, which are sized to the viewer terrain when the object is settled, and its mural/signs). */
  const keep = o.keep ? new RegExp(o.keep) : null;
  const have = new Array(n);
  const add = (i, src) => {
    if (SLIM && !asked[i]) { drop(url(i)); return; }   // T200: the camera left again while it was loading
    const inst = instance(src, o, name);
    if (keep) inst.traverse(m => { if (m.isMesh) m.userData.offGround = true; });   // T110b4: the kept stand-in parts (posts, piers) meet the ground; the glTF only dresses the settled shape (terrain_check)
    if (o.frame === 'world') { root.updateMatrixWorld(true); inst.applyMatrix4(new THREE.Matrix4().copy(root.matrixWorld).invert()); }
    lod.addLevel(inst, dist[i], o.hysteresis ?? 0.1); got[i] = true; have[i] = inst; GLTF.stats.levels++;
    if (!lod.parent) { root.add(lod); root.userData.gltfState = 'gltf';
      if (keep) standIn.traverse(m => { if (m.isMesh && !keep.test(m.name)) m.visible = false; }); else standIn.visible = false; }
    standIn.traverse(m => { if (!keep || !keep.test(m.name)) m.castShadow = false; });   // hidden anyway; kept for raycasts (walk collisions) and as the fallback
    if (renderer) renderer.shadowMap.needsUpdate = true;
  };
  const want = i => {
    if (asked[i]) return; asked[i] = true; if (SLIM) users.set(url(i), (users.get(url(i)) || 0) + 1);
    load(url(i)).then(s => add(i, s)).catch(() => { if (!lod.parent) { root.userData.gltfState = 'failed'; asked.fill(true); } });   // the first file failed: stand-in for good, no more requests
  };
  const leave = i => { asked[i] = false; if (!got[i]) return; got[i] = false; GLTF.stats.levels--;
    const at = lod.levels.findIndex(l => l.object === have[i]); if (at >= 0) lod.levels.splice(at, 1); lod.remove(have[i]); have[i] = null; lod.levels.forEach((l, k) => { l.object.visible = k === lod.levels.length - 1; });   /* THREE.LOD does not look at a single level */ drop(url(i)); if (renderer) renderer.shadowMap.needsUpdate = true; };
  const entry = {
    root, name,
    update(cam) {   // fetch the levels the camera is within reach of (cheap: returns at once once everything is asked for)
      if (!SLIM && asked.every(Boolean)) return;
      root.getWorldPosition(p); const d = p.distanceTo(cam.position);
      if (!asked[n - 1] && d < (o.far ?? 400)) want(n - 1);
      for (let i = n - 2; i >= 0; i--) if (d < dist[i + 1] + reach) want(i); else if (SLIM && !GLTF.hold && asked[i] && got[n - 1] && root.userData.gltfState !== 'failed' && d > LEAVE * (dist[i + 1] + reach)) leave(i);
    },
  };
  if (o.eager !== false) want(n - 1);
  GLTF.roots.push(entry);
  return root;
}

/** the viewer calls this before every render of its main camera; works at most ~4 times a second */
export function gltfUpdate(camera, r) {
  if (!GLTF.enabled || !GLTF.roots.length) return;
  if (r) gltfSetRenderer(r);
  const t = performance.now(); if (t - lastT < 250) return; lastT = t;
  for (const e of GLTF.roots) e.update(camera);
}
/** resolves when no file is loading (tools: render, perf) */
export function gltfIdle() {
  return new Promise(res => { const tick = () => (GLTF.stats.pending > 0 ? setTimeout(tick, 100) : res(GLTF.stats)); tick(); });
}
if (inBrowser) window.__gltf = { roots: GLTF.roots, stats: GLTF.stats, idle: gltfIdle, base: GLTF.base, nearAll: cam => { lastT = -1e9; for (const e of GLTF.roots) e.update(cam); } };

/* Any other kind's EXTRAS entry can carry  gltf: { asset, lods, keep, ... }  (Henry Dec 15, T110b4): kinds/index.js then builds the entry as
   usual as the stand-in and wraps it here, so the entry keeps its type, map and angleDeg (LOCKED checks, kind_checks, settle unchanged).
   The file is in that kind's own frame (frame 'local'). First user: the Amphitheater stage (assets/amph-stage). */
export function gltfWrap(e, buildExtra) {
  const { gltf: G, ...rest } = e, root = new THREE.Group(); root.name = e.name;
  return gltfAsset(G.asset, buildExtra(rest), { ...G, root });
}

/* Outdoor object kind 'gltf' (an EXTRAS entry):
     { type: 'gltf', name, map: [x, y], angleDeg, asset: 'area-dining', lods: [0, 120], frame: 'world', settle: false,
       standIn: { type: 'pavilion', ... } }   // optional: any other kind's entry, built here as the stand-in (same map/angle)
   kinds/index.js passes its buildExtra so a stand-in can be any kind. */
export function gltf(e, g, buildExtra) {
  const s = e.standIn && buildExtra ? buildExtra({ map: e.map, angleDeg: e.angleDeg, name: e.name, ...e.standIn }) : new THREE.Group();
  gltfAsset(e.asset, s, { ...e, root: g });
  return g;
}
