// Detailed building parts from Blender (assets/parts-kit, T152): doors, window frames, posts and rails, stair treads, scalloped trim.
/* Henry (Dec 23): "While we have extra compute time it would probably be good to prioritize the use of blender to update the models to be more
   realistic." One small .glb holds every part once; every kit building (core/building.js) draws them, so all cabins and offices gain at once.
   How it works:
   - The building kit still builds its plain boxes exactly as before. They are the stand-in: what you see until the file has loaded, whenever the
     camera is far (NEAR_M), when it fails to load, with ?gltf=0, with Real photos on, and what walk collisions, door taps and every Node check use.
     The boxes that have a detailed version are kept in their own merged meshes (userData.partPlain) so they can be switched off together.
   - For each of them the kit notes a part: { p: part name, m: matrix in the building's frame, s: [width, height, depth], c: colour, g: glow, leaf }.
     Positions, sizes, openings, floor heights and stair counts therefore always come from the configs, never from here.
   - Buildings within NEAR_M of the camera draw their parts instead. One InstancedMesh per part name serves the whole camp (at most ~14 draw calls,
     whatever the number of buildings). A part is stretched like a nine-slice in the vertex shader (per-instance iSize): frame boards, bevels and
     sash bars keep their real width at any opening size.
   - The viewer needs no code for this: parts are one entry in GLTF.roots (kinds/gltf.js), whose gltfUpdate() it calls before every render. */
import * as THREE from 'three';
import { GLTF } from '../kinds/gltf.js';

export const NEAR_M = 70, NEAR_PHONE_M = 45;   // must stay under core/batch.js `near` (100 m): closer than that a building draws its own meshes, not the merged copies
const FILE = 'parts-kit/parts-kit_lod0.opt.glb';
const B = [];                      // kit buildings that have parts
let gl = null, lib = null, group = null, state = 'idle', lastCam = null, nearKey = null, current = [], off = false, hooked = false;

/** core/building.js: a finished building with its list of parts. root.userData.partPlain = its merged plain meshes. */
export function registerParts(root, recs, renderer) {
  root.userData.parts = recs; gl = renderer || gl;
  if (!GLTF.enabled) return;
  B.push({ root, box: null, near: false, plain: null });
  if (!hooked) { hooked = true; GLTF.roots.push({ root, name: 'building parts', update }); }
}
export const partsInfo = () => ({ state, near: current.length, buildings: B.length, meshes: group ? group.children.map(m => [m.name, m.count, m.count * m.geometry.index.count / 3]) : [] });

async function load() {
  state = 'loading'; GLTF.stats.requested++; GLTF.stats.pending++;
  try {
    const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
    await MeshoptDecoder.ready;
    lib = library((await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(GLTF.base + FILE)).scene);
    state = 'ready'; GLTF.stats.loaded++;
  } catch (e) { state = 'failed'; GLTF.stats.failed++; console.warn('building parts: keeping the plain boxes -', e && e.message ? e.message : e); }
  finally { GLTF.stats.pending--; }
  if (state === 'ready' && lastCam) update(lastCam);
}

/* one geometry per part: positions with the stretch taken out (position = p - w * base) and the stretch weights as attribute aW, so the shader's
   position + aW * iSize gives the part at any size */
function library(scene) {
  scene.updateMatrixWorld(true); const geos = {}; let grain = null;
  scene.traverse(o => { if (!o.isMesh) return; let n = o; while (n && !n.userData.part) n = n.parent; if (!n) return;
    const { part, base, margin, fixed } = n.userData, src = o.geometry, g = new THREE.BufferGeometry(), v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
    if (o.material.map) grain = o.material.map;
    const P = src.attributes.position, N = src.attributes.normal, C = src.attributes.color, n0 = P.count, pos = new Float32Array(n0 * 3), nor = new Float32Array(n0 * 3), col = new Float32Array(n0 * 3).fill(1), w = new Float32Array(n0 * 3);
    let zmin = Infinity; for (let i = 0; i < n0; i++) zmin = Math.min(zmin, v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).z);
    for (let i = 0; i < n0; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); const q = v.toArray();
      if (!fixed) for (let k = 0; k < 3; k++) { let t;
        if (k === 2 && zmin > -0.004) t = margin[2] && q[2] > margin[2] ? 1 : 0;                       // stands on the wall plane: only its front moves out
        else t = Math.max(-1, Math.min(1, q[k] / (base[k] / 2 - margin[k]))) / 2;
        w[3 * i + k] = t; q[k] -= t * base[k]; }
      pos.set(q, 3 * i); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize().toArray(nor, 3 * i);
      if (C) for (let k = 0; k < 3; k++) col[3 * i + k] = C.getComponent(i, k);
    }
    for (const [k, a] of [['position', pos], ['normal', nor], ['color', col], ['aW', w]]) g.setAttribute(k, new THREE.BufferAttribute(a, 3));
    g.setIndex(src.index ? Array.from(src.index.array) : Array.from({ length: n0 }, (_, i) => i));
    g.userData = { grain: n.userData.grain || 0 }; geos[part] = g; });
  if (grain) { grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.anisotropy = 4; grain.colorSpace = THREE.NoColorSpace; grain.needsUpdate = true; }
  return { geos, ...materials(grain) };
}

const VERT = `attribute vec3 iSize; attribute vec3 aW; attribute vec2 iFx; varying vec2 vFx; varying vec2 vGrain;\n`;
const STRETCH = `vec3 transformed = position + aW * iSize;`;
/* timber grain runs along the longest side of each part, in real metres (1.6 x 0.32 m tile), shifted per part so no two posts match */
const GRAIN = `vFx = iFx; { vec3 s = iSize, p = transformed, n = abs(normal); float a, b;
  if (s.x >= s.y && s.x >= s.z) { a = p.x; b = n.y > n.z ? p.z : p.y; } else if (s.y >= s.z) { a = p.y; b = n.x > n.z ? p.z : p.x; } else { a = p.z; b = n.x > n.y ? p.y : p.x; }
  float h = fract(sin(dot(instanceMatrix[3].xyz, vec3(12.99, 78.23, 37.72))) * 437.5); vGrain = vec2(a / 1.6 + h * 7.0, b / 0.32 + h * 3.0); }`;
function materials(grain) {
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, vertexColors: true });
  mat.onBeforeCompile = s => { s.uniforms.grainMap = { value: grain };
    s.vertexShader = VERT + s.vertexShader.replace('#include <begin_vertex>', STRETCH + GRAIN);
    s.fragmentShader = 'uniform sampler2D grainMap; varying vec2 vFx; varying vec2 vGrain;\n' + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= mix(vec3(1.0), texture2D(grainMap, vGrain).rgb, vFx.y);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vFx.x;'); };   // the kit's door colours carry a soft built-in light
  mat.customProgramCacheKey = () => 'parts-kit';
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 iSize; attribute vec3 aW;\n' + s.vertexShader.replace('#include <begin_vertex>', STRETCH); };
  depth.customProgramCacheKey = () => 'parts-kit-depth';
  return { mat, depth };
}

function meshFor(name, n) {
  let m = group.children.find(q => q.name === name);
  if (m && m.instanceMatrix.count >= n) return m;
  if (m) { group.remove(m); m.geometry.dispose(); m.dispose(); }
  const cap = Math.ceil(n * 1.5) + 8, g = new THREE.BufferGeometry(), src = lib.geos[name];
  for (const k of Object.keys(src.attributes)) g.setAttribute(k, src.attributes[k]); g.setIndex(src.index);
  g.setAttribute('iSize', new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3)); g.setAttribute('iFx', new THREE.InstancedBufferAttribute(new Float32Array(cap * 2), 2));
  m = new THREE.InstancedMesh(g, lib.mat, cap); m.name = name; m.customDepthMaterial = lib.depth; m.frustumCulled = false; m.castShadow = true; m.receiveShadow = false;
  m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
  m.raycast = () => {};                                        // clicks and walk collisions keep testing the plain boxes
  m.userData.offGround = m.userData.noPanoPaint = m.userData.noPanoDepth = true; group.add(m); return m;
}

// plain boxes of a building on or off: by layer, like core/batch.js and core/cull.js (never `visible`), so their own rules keep working
function plain(b, show) {
  if (!b.plain) { b.plain = []; b.root.traverse(o => { if (o.isMesh && o.userData.partPlain && !o.userData.doorLeaf) b.plain.push(o); }); }
  const batch = window.__batch, far = batch && batch.enabled ? b.hold || (b.hold = holders(b, batch)) : null;
  for (const o of b.plain) { const cell = far && far.get(o); o.layers.set(show ? (cell && cell.near === false ? 31 : 0) : 31); }   // 31 = HIDDEN_LAYER (core/batch.js)
  b.root.userData.partsNear = !show; if (b.root.userData.showDoors) b.root.userData.showDoors();
}
function holders(b, batch) { const m = new Map(), mine = new Set(b.plain); for (const c of batch.cells.values()) for (const o of c.originals) if (mine.has(o)) m.set(o, c); return m; }

const inst = new THREE.Matrix4(), col = new THREE.Color();
function matrixOf(b, r) { return inst.multiplyMatrices(r.leaf ? r.leaf.matrixWorld : b.root.matrixWorld, r.m); }
/** core/doors.js: a leaf has moved: its door, glass, knobs and hinges move with it */
export function leafMoved(leaf) { if (!leaf.userData.partAt) return;
  for (const [m, i, r] of leaf.userData.partAt) { m.setMatrixAt(i, inst.multiplyMatrices(leaf.matrixWorld, r.m)); m.instanceMatrix.needsUpdate = true; } }

function fill() {
  const lists = new Map();
  for (const b of current) for (const r of b.root.userData.parts) { if (r.leaf) r.leaf.userData.partAt = []; if (!lib.geos[r.p]) continue; if (!lists.has(r.p)) lists.set(r.p, []); lists.get(r.p).push([b, r]); }
  for (const m of group.children) m.count = 0;
  for (const [name, l] of lists) { const m = meshFor(name, l.length), S = m.geometry.attributes.iSize, F = m.geometry.attributes.iFx; m.count = l.length;
    l.forEach(([b, r], i) => { matrixOf(b, r); m.setMatrixAt(i, inst); S.setXYZ(i, ...r.s); F.setXY(i, r.g || 0, r.grain ?? lib.geos[name].userData.grain);
      const e = inst.elements, j = 0.94 + 0.12 * (Math.abs(Math.sin(e[12] * 12.9 + e[13] * 78.2 + e[14] * 37.7) * 437.5) % 1); col.set(r.c); if (r.jitter) col.multiplyScalar(j);   // timbers differ a little, always the same way
      m.setColorAt(i, col); if (r.leaf) r.leaf.userData.partAt.push([m, i, r]); });
    m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = S.needsUpdate = F.needsUpdate = true; }
  for (const m of group.children) m.visible = m.count > 0;
}

function update(camera) {
  lastCam = camera; const batch = window.__batch, cull = window.__cull;
  if (batch && !batch.partsHook) { batch.partsHook = true; const o = batch.off, n = batch.on;   // Real photos paints the plain meshes one by one: parts step aside while it is on
    batch.off = () => { off = true; clear(); o(); }; batch.on = () => { off = false; n(); }; }
  if (off || state === 'failed') return;
  const R = matchMedia('(pointer:coarse)').matches ? NEAR_PHONE_M : NEAR_M, p = camera.position, near = [];
  for (const b of B) { if (!b.root.parent) continue; if (!b.box) { b.root.updateMatrixWorld(true); b.box = new THREE.Box3().setFromObject(b.root); } if (b.box.distanceToPoint(p) < R) near.push(b); }
  if (near.length && state === 'idle') { load(); return; }   // nothing is downloaded until a building is in reach
  if (state !== 'ready') return;
  const key = near.map(b => B.indexOf(b)).join(','); if (key === nearKey) return; nearKey = key;
  if (!group) { group = new THREE.Group(); group.name = 'building-parts'; group.userData.noPanoPaint = group.userData.noPanoDepth = true; }
  if (near.length && !group.parent) near[0].root.parent.add(group);
  batch?.update(camera); cull?.update(camera);               // settle their layers for this camera first, then switch ours
  for (const b of current) if (!near.includes(b)) plain(b, true);
  const was = current; current = near; fill();
  for (const b of current) if (!was.includes(b)) plain(b, false);
  group.visible = true; if (gl) gl.shadowMap.needsUpdate = true;
}
function clear() { for (const b of current) plain(b, true); current = []; nearKey = null; if (group) group.visible = false; }
