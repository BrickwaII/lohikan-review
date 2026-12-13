// Static batching (T042b): fewer draw calls by drawing many small static meshes that look the same as one merged mesh.
/* Henry (Dec 5): "Speed shouldn't be the top priority, quality should be, but maybe we can make improvements by how the model is shown to the
   viewer." Quality first: nothing is simplified or removed. After the camp is built, the viewer calls batchStatic(): every static, opaque mesh of the
   kit buildings, outdoor objects and the Sports Center is copied into one merged mesh per (64 m cell x identical material x vertex layout), with
   the same vertices, normals, UVs and material settings, so the picture is the same; only the number of draw calls drops (overview ~8,200 -> ~3,400). Merged copies are drawn only for cells
   farther than ~100 m from the camera; near the camera the original meshes are drawn exactly as before (see update() below).
   The original meshes stay in the scene, untouched and still `visible`, for walk collisions, door logic and the tools; they are only moved to a
   layer the camera does not draw (HIDDEN_LAYER). Raycasters that test the originals (walk collisions) enable that layer.
   Never merged (stay exactly as they were): anything that moves or changes at runtime (door leaves and the closed-door copies, circus apparatus,
   the trapeze net, crash mats, prop modes, the tennis surface that changes with the year buttons, anything tagged userData.noMerge), anything
   hidden when the batch is built, transparent / depth-only / renderOrder meshes (their drawing order matters), multi-material, instanced and
   skinned meshes, meshes with children. batch.off() puts every original back (Real photos does this: it paints per original mesh); batch.on()
   merges again. The viewer page skips batching with ?batch=0. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const HIDDEN_LAYER = 31;
const CELL = 64;
// userData keys of objects that change at runtime (their whole subtree is left alone)
const DYNAMIC_KEYS = ['openAngle', 'doorLeaf', 'circusModes', 'circusSetup', 'setState', 'apparatus', 'modes', 'hideIn', 'crashMat', 'noMerge', 'realOnly', 'state'];
const SKIP_PROPS = new Set(['uuid', 'name', 'id', 'version', '_listeners']);

function arr(v) { return Array.prototype.join.call(v.toArray ? v.toArray() : v, ','); }
function texSig(t) {
  return ['T', t.source && t.source.uuid, t.mapping, t.channel, t.wrapS, t.wrapT, t.magFilter, t.minFilter, t.anisotropy, t.format, t.internalFormat, t.type,
    arr(t.offset), arr(t.repeat), arr(t.center), t.rotation, t.matrixAutoUpdate, t.matrixAutoUpdate ? '' : arr(t.matrix.elements), t.generateMipmaps,
    t.premultiplyAlpha, t.flipY, t.unpackAlignment, t.colorSpace, JSON.stringify(t.userData || {}), t.isCanvasTexture || t.isDataTexture || t.isVideoTexture ? t.uuid : ''].join('/');
}
// A key that is equal only for materials that draw exactly the same (all own settings compared; anything unusual falls back to the object itself)
export function materialKey(m) {
  if (m.isShaderMaterial || m.isRawShaderMaterial) return 'u:' + m.uuid;
  const parts = [m.type];
  for (const k of Object.keys(m).sort()) {
    if (SKIP_PROPS.has(k)) continue;
    const v = m[k];
    if (typeof v === 'function') return 'u:' + m.uuid;   // customised onBeforeCompile / customProgramCacheKey: never shared
    let s;
    if (v === null || v === undefined || typeof v !== 'object') s = String(v);
    else if (v.isColor) s = 'c' + v.r + ',' + v.g + ',' + v.b;
    else if (v.isTexture) s = texSig(v);
    else if (v.isVector2 || v.isVector3 || v.isVector4 || v.isEuler || v.isMatrix3 || v.isMatrix4 || v.isQuaternion) s = arr(v);
    else if (Array.isArray(v)) { if (v.length) return 'u:' + m.uuid; s = '[]'; }
    else { try { s = JSON.stringify(v); } catch (e) { return 'u:' + m.uuid; } }
    parts.push(k + '=' + s);
  }
  return parts.join(';');
}
function layoutKey(g) {
  if (g.morphAttributes && Object.keys(g.morphAttributes).length) return null;
  if (g.drawRange.start !== 0 || g.drawRange.count !== Infinity) return null;
  const ks = Object.keys(g.attributes).sort(), out = [];
  for (const k of ks) { const a = g.attributes[k]; if (a.isInterleavedBufferAttribute || !a.array) return null; out.push(k + a.itemSize + a.array.constructor.name + (a.normalized ? 'n' : '')); }
  return out.join(',') + (g.index ? '|I' + g.index.array.constructor.name : '|N');
}
function mergeable(o) {
  if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || o.children.length) return false;
  if (Array.isArray(o.material) || !o.material || !o.geometry) return false;
  const m = o.material;
  if (m.transparent || m.visible === false || m.colorWrite === false || m.depthWrite === false || m.depthTest === false) return false;
  if (o.renderOrder !== 0 || o.layers.mask !== 1 || o.frustumCulled === false) return false;
  if (o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender || o.onAfterRender !== THREE.Object3D.prototype.onAfterRender) return false;
  return true;
}
function flipWinding(g) {
  if (g.index) { const a = g.index.array; for (let i = 0; i + 2 < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } return; }
  for (const k of Object.keys(g.attributes)) { const at = g.attributes[k], a = at.array, s = at.itemSize;
    for (let i = 0; i + 2 < at.count; i += 3) for (let c = 0; c < s; c++) { const t = a[(i + 1) * s + c]; a[(i + 1) * s + c] = a[(i + 2) * s + c]; a[(i + 2) * s + c] = t; } }
}

export function batchStatic(scene, roots, opts = {}) {
  const cellSize = opts.cell || CELL;
  /* Henry (Dec 5): quality first (T042j): opts.skipKeys = more userData keys to leave unmerged; the viewer passes ['cullIn'] when distance
     culling is on, so building interiors stay separate meshes that model/core/cull.js can hide far from their building. */
  const skipKeys = DYNAMIC_KEYS.concat(opts.skipKeys || []);
  const groups = new Map(), matKeys = new Map(), sphere = new THREE.Sphere();
  for (const root of roots) {
    root.updateMatrixWorld(true);
    const closedCopies = new Set(); root.traverse(o => { if (o.userData && o.userData.closedCopy) closedCopies.add(o.userData.closedCopy); });
    const walk = o => {
      if (o.visible === false || closedCopies.has(o)) return;
      const u = o.userData; if (u) for (const k of skipKeys) if (u[k] !== undefined) return;
      if (mergeable(o)) {
        const lk = layoutKey(o.geometry);
        if (lk) {
          let mk = matKeys.get(o.material); if (mk === undefined) { mk = materialKey(o.material); matKeys.set(o.material, mk); }
          const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
          sphere.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
          const cx = Math.floor(sphere.center.x / cellSize), cz = Math.floor(sphere.center.z / cellSize);
          const key = cx + ',' + cz + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + '|' + lk + '|' + mk;
          let e = groups.get(key); if (!e) { e = { cx, cz, mat: o.material, meshes: [], cast: o.castShadow, receive: o.receiveShadow }; groups.set(key, e); }
          e.meshes.push(o);
        }
      }
      for (const c of o.children) walk(c);
    };
    walk(root);
  }
  const group = new THREE.Group(); group.name = 'staticBatch'; group.userData.noPanoPaint = true;
  const originals = [], cells = new Map(), rel = new THREE.Matrix4(), cellM = new THREE.Matrix4();
  let before = 0;
  for (const e of groups.values()) {
    before += e.meshes.length;
    if (e.meshes.length < 2) continue;   // a lone mesh stays as it is
    const ox = (e.cx + 0.5) * cellSize, oz = (e.cz + 0.5) * cellSize; cellM.makeTranslation(-ox, 0, -oz);
    const gs = [];
    for (const o of e.meshes) {
      const g = o.geometry.clone(); rel.multiplyMatrices(cellM, o.matrixWorld); g.applyMatrix4(rel);
      if (rel.determinant() < 0) flipWinding(g);   // mirrored parts: keep their faces facing out (three.js flips the front face for them when drawn alone)
      g.groups.length = 0; g.userData = {}; gs.push(g);
    }
    const merged = mergeGeometries(gs, false); for (const g of gs) g.dispose();
    if (!merged) continue;
    merged.computeBoundingSphere(); merged.computeBoundingBox();
    const mesh = new THREE.Mesh(merged, e.mat); mesh.position.set(ox, 0, oz); mesh.castShadow = e.cast; mesh.receiveShadow = e.receive;
    mesh.name = 'batch ' + e.cx + ',' + e.cz; mesh.userData.batch = e.meshes.length; mesh.matrixAutoUpdate = false; mesh.updateMatrix();
    group.add(mesh);
    const ck = e.cx + ',' + e.cz; let c = cells.get(ck); if (!c) { c = { box: new THREE.Box3(), merged: [], originals: [], near: null }; cells.set(ck, c); }
    c.merged.push(mesh); c.box.union(merged.boundingBox.clone().translate(mesh.position));
    for (const o of e.meshes) { originals.push(o); c.originals.push(o); }
  }
  group.matrixAutoUpdate = false; scene.add(group); group.updateMatrixWorld(true);
  /* Henry (Dec 5): "no visible quality loss" up close. A merged mesh is the same geometry, but its vertices are rounded a little differently
     (sub-millimetre), which can flip a few pixels where two surfaces overlap exactly (z-fighting) or on 1-pixel edges. So the merged copy is used only
     for cells farther than NEAR metres from the camera (overview, distant buildings); every cell near the camera draws its original meshes exactly as
     before. update(camera) is called before each frame of the main camera. */
  const near = opts.near ?? 100;
  let enabled = false;
  const setCell = (c, n) => { if (c.near === n) return; c.near = n; for (const o of c.originals) o.layers.set(n ? 0 : HIDDEN_LAYER); for (const m of c.merged) m.visible = !n; };
  const api = {
    group, originals, cells, near, stats: { meshesConsidered: before, merged: originals.length, batches: group.children.length, cells: cells.size },
    get enabled() { return enabled; },
    update(camera) { if (!enabled) return; const p = camera.position; for (const c of cells.values()) setCell(c, c.box.distanceToPoint(p) < near); },
    on() { if (enabled) return; enabled = true; group.visible = true; for (const c of cells.values()) c.near = null; for (const c of cells.values()) setCell(c, false); },
    off() { if (!enabled) return; enabled = false; for (const c of cells.values()) setCell(c, true); group.visible = false; },
  };
  api.on();
  return api;
}
