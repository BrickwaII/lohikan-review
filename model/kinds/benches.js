// Outdoor object kind 'benches' (used by EXTRAS entries with type: 'benches').
import * as THREE from 'three';
import { PALETTE } from '../core/materials.js';
import { GLTF } from './gltf.js';

export function benches(e) {   // park benches (red slats, pale legs) at map offsets [dx, dy, facingDeg (compass bearing the sitter looks toward), optional dz = that bench's ground height above the entry's map point, for a sloped lawn]
    if (e.style === 'plank') return benches_plank(e);   // T032: grey plank benches (waterfront lawn)
    if (e.style === 'plazarow') return benches_plazarow(e);   // T115e: Zeiger Plaza rows of long white tables with wooden benches (s13)
    const g0 = new THREE.Group(); const red = new THREE.MeshStandardMaterial({ color: 0xb24a3c, roughness: 0.8 }), leg = new THREE.MeshStandardMaterial({ color: 0xb9b1a1, roughness: 0.9 });   /* T156, Ghost IMG_8251 / IMG_8323 (Oct 2026): the ends are bare cast concrete, not cream (was 0xe8e2d4); the footings on the slope take this colour too */
    for (const [dx, dy, face, dz = 0] of e.list) { const b = new THREE.Group(); b.position.set(dx, dz, -dy); b.rotation.y = -THREE.MathUtils.degToRad(face); b.userData.ground = true;   // Henry (Dec 10, physics): each bench stands on its own ground (core/settle.js)
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.45), red); seat.position.set(0, 0.45, 0); b.add(seat);
      const bk = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, 0.05), red); bk.position.set(0, 0.75, 0.22); bk.rotation.x = 0.15; b.add(bk);
      for (const lx of [-0.8, 0.8]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.5), leg); l.position.set(lx, 0.22, 0.02); b.add(l); }
      g0.add(b); furnitureItem(b, 'bench_red'); }
    return g0; }

/* T156b (Henry Dec 23: "it would probably be good to prioritize the use of blender to update the models to be more realistic"): one red camp bench
   for kinds that place their own (kinds/pool.js, sports-center/hall-exterior.js). 360 s22 (pool) and IMG_8261 (Oct 2026, Sports Center west walk)
   show the same bench: red boards on cast concrete ends. Same frame as above: runs along x, back on local +z, the sitter faces -z; y = the floor it
   stands on, len = length over the boards. The plain slats and ends are the stand-in far away and for collisions (shape from T026, pool.js). */
let RED = null, ENDS = null;
export function redBench(x, y, z, rotY, len = 1.8) {
    RED ||= new THREE.MeshStandardMaterial({ color: PALETTE.paint.red, roughness: 0.85 }); ENDS ||= new THREE.MeshStandardMaterial({ color: 0xb9b1a1, roughness: 0.9 });   // T156: bare concrete, was cream 0xe8e2d4 on the pool benches
    const b = new THREE.Group(), box = (M, w, h, d, px, py, pz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M); m.position.set(px, py, pz); b.add(m); };
    b.name = 'red bench'; b.position.set(x, y, z); b.rotation.y = rotY; b.userData.ground = true;   // its own base for core/settle.js
    for (const sz of [-0.13, 0, 0.13]) box(RED, len, 0.05, 0.11, 0, 0.45, sz);   // seat slats
    for (const by of [0.62, 0.76, 0.9]) box(RED, len, 0.1, 0.04, 0, by, 0.24 + (by - 0.62) * 0.15);   // back slats
    for (const ex of [-(len / 2 - 0.08), len / 2 - 0.08]) { box(ENDS, 0.12, 0.42, 0.5, ex, 0.21, 0.02); box(ENDS, 0.12, 0.55, 0.1, ex, 0.7, 0.27); }
    furnitureItem(b, 'bench_red', [len / 1.8, 1, 1]);
    return b; }

/* Photo 83df5276d3 (2015), T032: the benches on the waterfront lawn are plain grey weathered wood: two thick seat planks, a two-plank
   back on tall posts and square post legs, about 2.4 m long. Same e.list format as above. */
export function benches_plank(e) {
    const g0 = new THREE.Group(), M = new THREE.MeshStandardMaterial({ color: PALETTE.wood.weathered, roughness: 0.9 }), L = e.len || 2.4;
    const box = (b, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M); m.position.set(x, y, z); b.add(m); };
    for (const [dx, dy, face, dz = 0] of e.list) { const b = new THREE.Group(); b.position.set(dx, dz, -dy); b.rotation.y = -THREE.MathUtils.degToRad(face); b.userData.ground = true;   // Henry (Dec 10, physics): each bench stands on its own ground (core/settle.js)
      for (const sz of [-0.12, 0.12]) box(b, L, 0.07, 0.22, 0, 0.45, sz);   // seat planks
      for (const by of [0.66, 0.86]) box(b, L, 0.16, 0.05, 0, by, 0.27);    // back planks
      for (const lx of [-L / 2 + 0.25, L / 2 - 0.25]) { box(b, 0.12, 0.42, 0.12, lx, 0.21, -0.12); box(b, 0.12, 0.95, 0.12, lx, 0.47, 0.22); box(b, 0.1, 0.08, 0.55, lx, 0.38, 0.05); }
      /* T156 (Henry Dec 23: "prioritize the use of blender to update the models to be more realistic"): 83df5276d3 (2015), 50e7ed122f (winter) and 360 s31
         show that these grey benches have the same cast concrete ends as the red ones, with bare boards; the Blender bench has them */
      g0.add(b); furnitureItem(b, 'bench_grey', [L / 2.4, 1, 1]); }
    return g0; }

/* Henry (Nov 25, LOCKED): Zeiger Plaza outside the Dining Hall has rows of benches. T115e, drone 360 s13 (2025): each row is a line of
   white-topped folding tables (~2.44 m sections, a small gap between them, thin metal legs near each end) with loose natural-wood benches
   (~2.4 m pieces, seat ~0.45 m) along the side the sitter sits on. e.list rows: [dx, dy, face, dz, len, bench] (face = compass bearing the
   sitter looks toward, i.e. across the table; dz = row height above the entry's map point when there is no terrain; len = row length;
   bench false = table only). Each table section stands on the ground by itself like the real folding tables: in the viewer the underframe
   hook (core/settle.js runUnderframe) sets every section on the terrain under its four corners, tilted with the lawn like a real folding
   table (a first try lifted them level to the highest corner: the viewer's lawn is steep and bumpy here, so the low legs became 1 m stilts). */
export function benches_plazarow(e) {
    const g0 = new THREE.Group(), white = new THREE.MeshStandardMaterial({ color: PALETTE.paint.white, roughness: 0.6 }),
      leg = new THREE.MeshStandardMaterial({ color: PALETTE.steel, roughness: 0.5, metalness: 0.3 }), wood = new THREE.MeshStandardMaterial({ color: PALETTE.wood.natural, roughness: 0.85 });
    const box = (b, M, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M); m.position.set(x, y, z); b.add(m); return m; };
    const SEC = 2.44, TW = 0.76, TH = 0.74, secs = [];
    for (const [dx, dy, face, dz = 0, len = 12, bench = true] of e.list) { const a = -THREE.MathUtils.degToRad(face), ca = Math.cos(a), sa = Math.sin(a);
      const n = Math.max(1, Math.round(len / SEC)), s = len / n;
      for (let k = 0; k < n; k++) { const cx = -len / 2 + s * (k + 0.5), b = new THREE.Group();
        b.position.set(dx + cx * ca, dz, -dy - cx * sa); b.rotation.y = a; b.userData.ground = true; b.userData.halfLen = s / 2;
        box(b, white, s - 0.04, 0.05, TW, 0, TH, 0);   // table top section
        for (const lx of [-s / 2 + 0.25, s / 2 - 0.25]) for (const lz of [-0.3, 0.3]) box(b, leg, 0.04, TH - 0.025, 0.04, lx, (TH - 0.025) / 2, lz);
        if (bench) { box(b, wood, s - 0.1, 0.05, 0.28, 0, 0.45, 0.62);   // bench on the sitter's side (local +z = behind the sitter)
          for (const lx of [-s / 2 + 0.2, s / 2 - 0.2]) box(b, wood, 0.06, 0.425, 0.24, lx, 0.2125, 0.62); }
        furnitureItem(b, bench ? 'table_bench' : 'table', [(s - 0.04) / 2.4, 1, 1]);   // T156
        g0.add(b); secs.push(b); } }
    g0.userData.underframe = gl => { for (const b of secs) { const h = b.userData.halfLen, a = b.rotation.y, ca = Math.cos(a), sa = Math.sin(a), Z0 = -0.38, Z1 = 0.76;
      const at = (lx, lz) => gl(b.position.x + lx * ca + lz * sa, b.position.z - lx * sa + lz * ca);
      const y00 = at(-h, Z0), y10 = at(h, Z0), y01 = at(-h, Z1), y11 = at(h, Z1), sx = (y10 + y11 - y00 - y01) / (4 * h), sz = (y01 + y11 - y00 - y10) / (2 * (Z1 - Z0));
      b.rotation.order = 'YXZ'; b.rotation.z = Math.atan(sx); b.rotation.x = -Math.atan(sz);   // a folding table stands on its four legs: it tilts with the lawn
      b.position.y = (y00 + y10 + y01 + y11) / 4 - sz * (Z0 + Z1) / 2; } };
    return g0; }

/* Camp furniture from Blender (assets/furniture-camp, T156): benches, folding tables, notice boards, flagpoles.
   Henry (Dec 23): "it would probably be good to prioritize the use of blender to update the models to be more realistic."
   The objects above (and kinds/flagpole.js, noticeboard.js) are built exactly as before and stay the stand-in: far from the camera, until the file
   has loaded, if it fails, with ?gltf=0, with Real photos on, and for walk collisions and every Node check. Each piece registers itself here with
   its own group, so its place, heading, count and tilt on the lawn always come from the entry. Within reach of the camera the plain meshes step
   aside (by layer, like core/parts.js) and one InstancedMesh per piece and level draws all of them: 1 file, 1 material, at most a few draw calls.
     furnitureItem(group, piece, [sx, sy, sz])   piece = a node family of the .glb: bench_red, bench_grey, table, table_bench, noticeboard, flagpole */
const FURN_FILE = 'furniture-camp/furniture-camp_lod0.opt.glb';
const REACH = { near: 16, far: 80 }, REACH_PHONE = { near: 9, far: 45 };   // m: finest level / Blender piece at all. far stays under core/batch.js `near` (100 m): closer than that the plain meshes are drawn one by one, not merged
const items = []; let furnState = 'idle', lib = null, instGroup = null, furnKey = null, lastCam = null, furnOff = false;

export function furnitureItem(obj, piece, scale = [1, 1, 1]) {
  if (!GLTF.enabled) return;
  if (!items.length) GLTF.roots.push({ root: obj, name: 'camp furniture', update: furnUpdate });
  items.push({ obj, piece, scale, level: -1, pos: null, plain: null });
}
export const furnitureInfo = () => ({ state: furnState, items: items.length, shown: items.filter(i => i.level >= 0).length, meshes: instGroup ? instGroup.children.map(m => [m.name, m.count, m.count * m.geometry.index.count / 3]) : [] });

async function furnLoad() {
  furnState = 'loading'; GLTF.stats.requested++; GLTF.stats.pending++;
  try {
    const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
    await MeshoptDecoder.ready;
    const scene = (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(GLTF.base + FURN_FILE)).scene; scene.updateMatrixWorld(true); lib = {};
    scene.traverse(o => { if (!o.isMesh) return; if (o.material.map) o.material.map.anisotropy = 8; lib[o.name] = { geometry: o.geometry, material: o.material, m: o.matrixWorld.clone() }; });   // matrixWorld undoes the meshopt quantisation
    furnState = 'ready'; GLTF.stats.loaded++;
  } catch (e) { furnState = 'failed'; GLTF.stats.failed++; console.warn('camp furniture: keeping the plain objects -', e && e.message ? e.message : e); }
  finally { GLTF.stats.pending--; }
  if (furnState === 'ready' && lastCam) furnUpdate(lastCam);
}

// the plain meshes of one piece on or off, by layer (31 = HIDDEN_LAYER, core/batch.js), handing them back in the state batch.js / cull.js left them
function plainShow(it, show) {
  if (!it.plain) { it.plain = []; it.obj.traverse(o => { if (o.isMesh && !o.isInstancedMesh) it.plain.push(o); }); }   // the footings (core/settle.js) are instanced: they stay
  const cells = window.__batch && window.__batch.enabled ? [...window.__batch.cells.values()] : [], small = window.__cull && window.__cull.enabled ? window.__cull.small : [];
  if (show && !it.hold) it.hold = it.plain.map(o => [cells.find(c => c.originals.includes(o)), small.find(s => s.o === o)]);
  it.plain.forEach((o, i) => o.layers.set(show && !(it.hold[i][0]?.near === false || it.hold[i][1]?.near === false) ? 0 : 31));
}
function furnClear() { for (const it of items) if (it.level >= 0) { plainShow(it, true); it.level = -1; } furnKey = null; if (instGroup) instGroup.visible = false; }

const M4 = new THREE.Matrix4(), S4 = new THREE.Matrix4();
function furnUpdate(camera) {
  lastCam = camera; const batch = window.__batch;
  if (batch && !batch.furnitureHook) { batch.furnitureHook = true; const off = batch.off, on = batch.on;   // Real photos paints the plain meshes one by one
    batch.off = () => { furnOff = true; furnClear(); off(); }; batch.on = () => { furnOff = false; on(); }; }
  if (furnOff || furnState === 'failed') return;
  const R = matchMedia('(pointer:coarse)').matches ? REACH_PHONE : REACH; let key = '', any = false; const want = [];
  for (const it of items) {
    if (!it.pos) { it.obj.updateWorldMatrix(true, false); it.pos = new THREE.Vector3().setFromMatrixPosition(it.obj.matrixWorld); it.pos.y += 1; }
    const d = it.pos.distanceTo(camera.position), l = d < R.near ? 0 : d < R.far ? 1 : -1; want.push(l); key += l + 1; any ||= l >= 0; }
  if (any && furnState === 'idle') { furnLoad(); return; }   // nothing is downloaded until a piece is in reach
  if (furnState !== 'ready' || key === furnKey) return;
  furnKey = key; batch?.update(camera); window.__cull?.update(camera);   // their layers for this camera first, then ours
  if (!instGroup) { let top = items[0].obj; while (top.parent) top = top.parent; instGroup = new THREE.Group(); instGroup.name = 'camp-furniture'; instGroup.userData.noPanoPaint = instGroup.userData.noPanoDepth = true; top.add(instGroup); }
  let swapped = false; const lists = {};
  items.forEach((it, i) => { const l = lib[it.piece + '_' + want[i]] ? want[i] : -1;
    if ((l >= 0) !== (it.level >= 0)) { plainShow(it, l < 0); swapped = true; } it.level = l; if (l >= 0) (lists[it.piece + '_' + l] ||= []).push(it); });
  for (const m of instGroup.children) m.visible = false;
  for (const [name, list] of Object.entries(lists)) {
    let m = instGroup.children.find(q => q.name === name);
    if (!m) { m = new THREE.InstancedMesh(lib[name].geometry, lib[name].material, items.filter(i => name.startsWith(i.piece + '_') && name.length === i.piece.length + 2).length); m.name = name; m.castShadow = m.receiveShadow = true;
      m.raycast = () => {}; m.userData.offGround = m.userData.noPanoPaint = m.userData.noPanoDepth = true; instGroup.add(m); }   // clicks and walk collisions keep testing the plain meshes
    list.forEach((it, i) => m.setMatrixAt(i, M4.copy(it.obj.matrixWorld).multiply(S4.makeScale(...it.scale)).multiply(lib[name].m)));
    m.count = list.length; m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); m.visible = true; }
  instGroup.visible = true; if (swapped && window.__renderer) window.__renderer.shadowMap.needsUpdate = true;
}
