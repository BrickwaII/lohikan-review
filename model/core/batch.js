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
/* Henry (Dec 5), T164: same rule (quality first, only cells > 100 m away), more merged; this replaces the "never merged" list above for the
   closed-door copies, circus parts, prop modes and instanced meshes (see LIVE_KEYS). About 1,350 far meshes were still drawn one by one because
   nearly every wall and roof had its own copy of the same photo (another repeat) or its own colour. In a merged copy now
   - the colour of the material is stored per vertex (the shader multiplies both anyway: the same number on screen);
   - the repeat / offset / turn of the photo is worked into the UVs, so all walls with the same photo share one texture;
   - rows of equal parts (InstancedMesh: fence posts, benches, lamps) are written out one by one.
   Something larger than 40 m (a fence round a field) gets a cell of its own, so it does not make its neighbours count as near. */
import * as THREE from 'three';
import { giveAway, packNormals } from './slim.js';

export const HIDDEN_LAYER = 31;
const CELL = 64;
// userData keys of objects that change at runtime (their whole subtree is left alone)
const DYNAMIC_KEYS = ['openAngle', 'doorLeaf', 'circusModes', 'circusSetup', 'setState', 'apparatus', 'modes', 'hideIn', 'crashMat', 'noMerge', 'realOnly', 'state'];
/* Henry (Dec 5), T164: things that can change but nearly always stand still (the circus acts and net, the parked fleets and paintball bunkers with
   their prop modes) are merged too, but watched: `live` cells remember where each part was and that it was showing. Before every frame a far live
   cell is compared with that; the moment one part is hidden, moved, swapped or animated, the whole cell draws its original meshes again, until
   everything is back as it was. Each building's copy of its closed doors is watched the same way (it hides when a door opens). Door leaves, the tennis year
   surface and glTF objects (openAngle, doorLeaf, noMerge, realOnly) are still never merged. */
const LIVE_KEYS = new Set(['circusModes', 'circusSetup', 'setState', 'apparatus', 'modes', 'hideIn', 'crashMat', 'state']);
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
const MAPS = ['map', 'emissiveMap', 'bumpMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'alphaMap', 'aoMap', 'lightMap', 'displacementMap', 'specularMap', 'envMap', 'gradientMap'];
const IDENT = new THREE.Matrix3();
/* What a merged copy needs to know about a material: { key, uv }. Materials with the same key look the same once colour is per vertex and uv (the
   3 x 3 photo transform, null = none) is worked into the UVs. Photos with different transforms in one material, or on a second UV set: old rule. */
function farLook(m) {
  const maps = MAPS.filter(k => m[k] && m[k].isTexture), full = materialKey(m); if (full.startsWith('u:')) return { key: full, uv: null, color: false };
  let uv = null, ok = !m.envMap && !m.displacementMap;
  for (const k of maps) { const t = m[k]; if (t.channel || t.isDataTexture || t.isVideoTexture || t.isCompressedTexture) { ok = false; break; } if (t.matrixAutoUpdate) t.updateMatrix(); if (!uv) uv = t.matrix; else if (!uv.equals(t.matrix)) { ok = false; break; } }
  if (!ok || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshBasicMaterial)) return { key: full, uv: null, color: false };
  /* most painted parts carry a faint glow of their own colour (emissive = colour x 0.35, the kit's stand-in for bounced light): then the glow is taken
     from the vertex colour too (farMaterial adds one line to the shader), otherwise every paint colour would need its own draw call */
  const glow = !!m.emissive && m.emissive.equals(m.color) && m.emissive.getHex() !== 0 && !m.vertexColors;
  const parts = [m.type, 'glow=' + glow]; for (const f of full.split(';').slice(1)) { const k = f.slice(0, f.indexOf('=')); if (k === 'color' || k === 'vertexColors' || (glow && k === 'emissive') || maps.includes(k)) continue; parts.push(f); }
  for (const k of maps) { const t = m[k]; parts.push(k + '=' + [t.source.uuid, t.version > 0, t.mapping, t.wrapS, t.wrapT, t.magFilter, t.minFilter, t.anisotropy, t.format, t.internalFormat, t.type, t.generateMipmaps, t.premultiplyAlpha, t.flipY, t.unpackAlignment, t.colorSpace].join('/')); }
  return { key: 'far ' + parts.join(';'), uv: uv ? uv.clone() : null, color: true, maps, glow };
}
// the material of a merged copy: white x vertex colour, photos without a transform (they follow the original: photos arrive after the build)
function farMaterial(m, look) {
  if (!look.color) return m;
  const c = m.clone(); c.color.set(0xffffff); c.vertexColors = true; c.name = m.name;
  if (look.glow) { c.emissive.set(0xffffff); c.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance *= vColor;'); }; c.customProgramCacheKey = () => 'batchGlow'; }
  for (const k of look.maps) { const t = m[k], q = t.clone(); q.offset.set(0, 0); q.repeat.set(1, 1); q.center.set(0, 0); q.rotation = 0; q.matrixAutoUpdate = true; q.updateMatrix();
    Object.defineProperty(q, 'version', { get: () => t.version, set() {} }); c[k] = q; }
  return c;
}
function layoutKey(o) {   // attributes the merged copy keeps; null = leave this mesh alone
  const g = o.geometry, A = g.attributes;
  if (g.morphAttributes && Object.keys(g.morphAttributes).length) return null;
  if (g.drawRange.start !== 0 || g.drawRange.count !== Infinity) return null;
  if (!A.position || A.tangent || (o.material.vertexColors && A.color && A.color.itemSize !== 3)) return null;
  return (A.normal ? 'n' : '') + (A.uv ? 'u' : '') + (o.material.vertexColors && A.color ? 'c' : '');
}
const MAX_INST_TRIS = 30000;
function mergedGeometry(list, cellM) {   // list: { o, look }
  const A0 = list[0].o.geometry.attributes, hasN = !!A0.normal, look0 = list[0].look, hasUV = !!A0.uv && !(look0.color && !look0.maps.length), hasC = look0.color || (list[0].o.material.vertexColors && !!A0.color);
  let nv = 0, ni = 0; for (const { o } of list) { const g = o.geometry, k = o.isInstancedMesh ? o.count : 1; nv += g.attributes.position.count * k; ni += (g.index ? g.index.count : g.attributes.position.count) * k; }
  const P = new Float32Array(nv * 3), N = hasN ? new Float32Array(nv * 3) : null, U = hasUV ? new Float32Array(nv * 2) : null, C = hasC ? new Float32Array(nv * 3) : null, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  const v = new THREE.Vector3(), w = new THREE.Vector2(), rel = new THREE.Matrix4(), im = new THREE.Matrix4(), nm = new THREE.Matrix3(), base = new THREE.Color(), ic = new THREE.Color(); let at = 0, it = 0;
  for (const { o, look } of list) {
    const g = o.geometry, { position, normal, uv, color } = g.attributes, n = position.count, idx = g.index, cnt = idx ? idx.count : n, uvM = look.uv && !look.uv.equals(IDENT) ? look.uv : null, vc = o.material.vertexColors && color ? color : null;
    for (let q = 0, k = o.isInstancedMesh ? o.count : 1; q < k; q++) {
      rel.multiplyMatrices(cellM, o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(q, im); rel.multiply(im); }
      if (look.color) base.copy(o.material.color); else base.setRGB(1, 1, 1, THREE.LinearSRGBColorSpace);
      if (o.isInstancedMesh && o.instanceColor) { o.getColorAt(q, ic); base.multiply(ic); }
      if (N) nm.getNormalMatrix(rel);
      for (let i = 0; i < n; i++) { const a = at + i;
        v.fromBufferAttribute(position, i).applyMatrix4(rel).toArray(P, 3 * a);
        if (N) v.fromBufferAttribute(normal, i).applyNormalMatrix(nm).toArray(N, 3 * a);
        if (U) { w.fromBufferAttribute(uv, i); if (uvM) w.applyMatrix3(uvM); w.toArray(U, 2 * a); }
        if (C) { C[3 * a] = base.r * (vc ? vc.getX(i) : 1); C[3 * a + 1] = base.g * (vc ? vc.getY(i) : 1); C[3 * a + 2] = base.b * (vc ? vc.getZ(i) : 1); } }
      const flip = rel.determinant() < 0;   // mirrored parts: keep their faces facing out (three.js flips the front face for them when drawn alone)
      for (let i = 0; i < cnt; i++) { const j = flip && i % 3 ? i + (i % 3 === 1 ? 1 : -1) : i; I[it++] = at + (idx ? idx.getX(j) : j); }
      at += n; }
  }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(P, 3)); if (N) m.setAttribute('normal', new THREE.BufferAttribute(N, 3)); if (U) m.setAttribute('uv', new THREE.BufferAttribute(U, 2)); if (C) m.setAttribute('color', new THREE.BufferAttribute(C, 3));
  m.setIndex(new THREE.BufferAttribute(I, 1)); return m;
}
function mergeable(o) {
  if (!o.isMesh || (o.isInstancedMesh && (o.morphTexture || (o.geometry && (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * o.count > MAX_INST_TRIS))) || o.isSkinnedMesh || o.isBatchedMesh || o.children.length) return false;
  if (Array.isArray(o.material) || !o.material || !o.geometry) return false;
  const m = o.material;
  if (m.transparent || m.visible === false || m.colorWrite === false || m.depthWrite === false || m.depthTest === false) return false;
  if (o.renderOrder !== 0 || o.layers.mask !== 1 || o.frustumCulled === false) return false;
  if (o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender || o.onAfterRender !== THREE.Object3D.prototype.onAfterRender) return false;
  return true;
}
export function batchStatic(scene, roots, opts = {}) {
  const cellSize = opts.cell || CELL, near = opts.near ?? 100;
  /* T164: opts.nearRoots = Map(root -> metres): a root with its own distance (its parts then get cells of their own). Not below 80 m for anything whose
     plain parts are swapped for Blender ones near the camera (core/parts.js, kinds/benches.js). */
  const nearOf = root => (opts.nearRoots && opts.nearRoots.get(root)) ?? near;
  /* Henry (Dec 5): quality first (T042j): opts.skipKeys = more userData keys to leave unmerged; the viewer passes ['cullIn'] when distance
     culling is on, so building interiors stay separate meshes that model/core/cull.js can hide far from their building. */
  const skipKeys = DYNAMIC_KEYS.concat(opts.skipKeys || []);
  const groups = new Map(), looks = new Map(), farMats = new Map(), sphere = new THREE.Sphere();
  for (const root of roots) {
    root.updateMatrixWorld(true);
    const closedCopies = new Set(); root.traverse(o => { if (o.userData && o.userData.closedCopy) closedCopies.add(o.userData.closedCopy); });
    const walk = (o, live) => {
      if (o.visible === false) return; if (closedCopies.has(o)) live = 'door';   // a building's merged copy of its closed doors: hidden the moment one opens (core/doors.js)
      const u = o.userData; if (u) for (const k of skipKeys) if (u[k] !== undefined) { if (LIVE_KEYS.has(k)) live = live || true; else return; }
      if (mergeable(o)) {
        const lk = layoutKey(o);
        if (lk !== null) {
          let look = looks.get(o.material); if (!look) { look = farLook(o.material); looks.set(o.material, look); }
          if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); sphere.copy(o.boundingSphere); } else { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); sphere.copy(g.boundingSphere); }
          sphere.applyMatrix4(o.matrixWorld);
          if (o.isInstancedMesh && ((!look.color || look.glow) && o.instanceColor || !(sphere.radius >= 0))) return;
          const cx = Math.floor(sphere.center.x / cellSize), cz = Math.floor(sphere.center.z / cellSize), big = (sphere.radius > 40 ? 'big' : '') + (live === 'door' ? 'door ' : live ? 'live' + root.id + ' ' : '') + (nearOf(root) !== near ? 'r' + root.id + ' ' : '');
          const key = big + cx + ',' + cz + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + '|' + (look.color && !look.maps.length ? lk.replace('u', '') : lk).replace(look.color ? 'c' : '-', '') + '|' + look.key;
          let e = groups.get(key); if (!e) { e = { cx, cz, big, live, m: nearOf(root), look, mat: o.material, meshes: [], cast: o.castShadow, receive: o.receiveShadow }; groups.set(key, e); }
          e.meshes.push(o);
        }
      }
      for (const c of o.children) walk(c, live);
    };
    walk(root, false);
  }
  const group = new THREE.Group(); group.name = 'staticBatch'; group.userData.noPanoPaint = true;
  const originals = [], cells = new Map(), cellM = new THREE.Matrix4();
  let before = 0;
  for (const e of groups.values()) {
    before += e.meshes.length;
    if (e.meshes.length < 2) continue;   // a lone mesh stays as it is
    const ox = (e.cx + 0.5) * cellSize, oz = (e.cz + 0.5) * cellSize; cellM.makeTranslation(-ox, 0, -oz);
    const merged = mergedGeometry(e.meshes.map(o => ({ o, look: looks.get(o.material) })), cellM);
    let mat = farMats.get(e.look.key); if (!mat) { mat = farMaterial(e.mat, e.look); farMats.set(e.look.key, mat); }
    merged.computeBoundingSphere(); merged.computeBoundingBox();
    const mesh = new THREE.Mesh(merged, mat); mesh.position.set(ox, 0, oz); mesh.castShadow = e.cast; mesh.receiveShadow = e.receive;
    mesh.name = 'batch ' + e.cx + ',' + e.cz; mesh.userData.batch = e.meshes.length; mesh.matrixAutoUpdate = false; mesh.updateMatrix();
    if (opts.slim) { const A = merged.attributes; if (A.normal) merged.setAttribute('normal', packNormals(A.normal)); for (const k of Object.keys(A)) giveAway(A[k]); giveAway(merged.index); mesh.raycast = () => {}; }   /* Henry (Dec 24, T200): phones: only the graphics chip keeps the merged copies; rays test the original parts */
    group.add(mesh);
    const ck = e.big + e.cx + ',' + e.cz; let c = cells.get(ck); if (!c) { c = { box: new THREE.Box3(), merged: [], originals: [], near: null, live: e.live ? [] : null, m: e.m }; cells.set(ck, c); }
    c.merged.push(mesh); c.box.union(merged.boundingBox.clone().translate(mesh.position));
    for (const o of e.meshes) { originals.push(o); c.originals.push(o); if (c.live) c.live.push(o.matrixWorld.toArray()); }
  }
  group.matrixAutoUpdate = false; scene.add(group); group.updateMatrixWorld(true);
  /* Henry (Dec 5): "no visible quality loss" up close. A merged mesh is the same geometry, but its vertices are rounded a little differently
     (sub-millimetre), which can flip a few pixels where two surfaces overlap exactly (z-fighting) or on 1-pixel edges. So the merged copy is used only
     for cells farther than NEAR metres from the camera (overview, distant buildings); every cell near the camera draws its original meshes exactly as
     before. update(camera) is called before each frame of the main camera. */
  let enabled = false;
  const setCell = (c, n) => { if (c.near === n) return; c.near = n; for (const o of c.originals) o.layers.set(n ? 0 : HIDDEN_LAYER); for (const m of c.merged) m.visible = !n; };
  const asBuilt = c => c.originals.every((o, i) => { const a = o.matrixWorld.elements, b = c.live[i]; for (let k = 0; k < 15; k++) if (Math.abs(a[k] - b[k]) > 1e-5) return false;
    for (let p = o; p !== scene; p = p.parent) if (!p || !p.visible) return false; return true; });
  const api = {
    group, originals, cells, near, stats: { meshesConsidered: before, merged: originals.length, batches: group.children.length, cells: cells.size },
    get enabled() { return enabled; },
    update(camera) { if (!enabled) return; const p = camera.position; for (const c of cells.values()) setCell(c, c.box.distanceToPoint(p) < c.m || (!!c.live && !asBuilt(c))); },
    on() { if (enabled) return; enabled = true; group.visible = true; for (const c of cells.values()) c.near = null; for (const c of cells.values()) setCell(c, !!c.live && !asBuilt(c)); },
    off() { if (!enabled) return; enabled = false; for (const c of cells.values()) setCell(c, true); group.visible = false; },
  };
  api.on();
  return api;
}
