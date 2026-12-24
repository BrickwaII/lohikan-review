// Realistic trees (T151): the Blender tree set (assets/trees-camp: maple, oak, spruce, pine) drawn over the same trees.json list.
/* Henry (Dec 23): "While we have extra compute time it would probably be good to prioritize the use of blender to update the models to be more realistic."
   Henry (Dec 12, T124): "i want it to look like you are walking through the real camp".
   The viewer first builds the old trees (round crowns, cones) exactly as before; they are the stand-in while the files load and stay for good if a file
   fails, with ?gltf=0 or with ?trees=old. This module then draws every tree of the same list at the same spot, height and crown radius:
     near  (LOD0): modelled trunk, limbs and leaf cards;   mid (LOD1): the same tree with few large cards;
     far:  one camera-facing card per tree with a picture of the Blender tree from the camera's height (5 pictures from level to straight above, blended).
   Levels cross-fade with a dither, on the GPU, from each tree's own distance. Near and mid lists hold only trees in reach AND in view (24 m cells).
   Colours: the old per-tree colours (position hash, T081) tint the leaves; bark keeps its own colour (told apart by the texture's hue).
   All meshes are children of the old crowns mesh, so every tool that hides the trees (crowns.visible = false) hides these too. No shadows, as before (T100).
   T160 (Dec 23): the trees now throw a dappled shadow on the ground (see 'cast' below) and free-standing leafy trees carry leaves lower (TREES.lawn). */
import * as THREE from 'three';
import { GLTF } from '../kinds/gltf.js';

const LEAF_MEAN = [0.115, 0.205, 0.045];   // mean linear colour of every leaf cell in the atlas (assets/trees-camp/trees.py LEAF_MEAN)
export const TREES = {
  gain: 1.12, cardGain: 0.86, glow: [0.15, 0.07],                                // leaf brightness on top of the old crown colour: makes up for the shade inside the modelled crowns. glow: sunlight coming through the leaves, so the side away from the sun is not black (360s s31, s17)
  desktop: { near: 40, mid: 120 }, phone: { near: 20, mid: 65 },   // m; the last 10 % of each range is the cross-fade
  tint: { broadleaf: [1.06, 0.98, .74], spruce: [1.45, 1.35, .62], pine: [1.3, 1.25, .75] },   // the real 360s (s10, s17, s31, s36) show yellower greens than the old flat colours
  shapes: { broadleaf: [['maple_a', .22], ['maple_b', .2], ['maple_c', .2], ['oak_a', .19], ['oak_b', .19]], spruce: [['spruce_a', .55], ['spruce_b', .45]], pine: [['pine_a', .5], ['pine_b', .5]] },   // GUESS: trees.json only knows broadleaf / spruce / pine; which shape a tree gets comes from its position hash
  order: ['maple_a', 'maple_b', 'maple_c', 'oak_a', 'oak_b', 'spruce_a', 'spruce_b', 'pine_a', 'pine_b'],   // columns of the card picture = spec.json shapes
  elev: 5, margin: 1.05, cell: 24,
  /* T160 (Henry Dec 5: "quality first"): leafy trees standing free on the lawns carry leaves lower than the woods' trees: real 360s s10, s17, s36 show the
     lowest leaves at ~0.1-0.3 of the height, s31 at ~0.37 (the model had 0.42 everywhere). GUESS: the value per tree (position hash inside 'low'); never under
     'clear' metres, never beside a building (T139: crowns must not push into rooms). */
  lawn: { low: [.18, .36], clear: 2.2, touch: 1.5, build: 1 }, bottom: .42,
  shade: { holes: .3, size: 2.4 },   // T160: sun flecks in the tree shadows (360 s10: dappled shade on the road): share of holes, flecks per metre
};

async function files() {
  const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
  await MeshoptDecoder.ready; const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  return async l => { GLTF.stats.requested++; GLTF.stats.pending++;   // counted with the other Blender files, so the render tools wait for them (gltfIdle)
    try { const g = await L.loadAsync(`${GLTF.base}trees-camp/trees-camp_lod${l}.opt.glb`); GLTF.stats.loaded++; return g.scene; }
    catch (e) { GLTF.stats.failed++; throw e; } finally { GLTF.stats.pending--; } };
}
/** plain float geometry in unit-tree space (the files are quantised, with the scale on the node) */
function unitGeometry(m) {
  m.updateWorldMatrix(true, false); const s = m.geometry, out = new THREE.BufferGeometry(), v = new THREE.Vector3(), n = s.attributes.position.count, N3 = new THREE.Matrix3().getNormalMatrix(m.matrixWorld);
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), A = new Float32Array(n), a = s.attributes;
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(m.matrixWorld).toArray(P, i * 3); v.fromBufferAttribute(a.normal, i).applyMatrix3(N3).normalize().toArray(N, i * 3); U[i * 2] = a.uv.getX(i); U[i * 2 + 1] = a.uv.getY(i); A[i] = a.color ? a.color.getX(i) : 1; }
  out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('uv', new THREE.BufferAttribute(U, 2)); out.setAttribute('aShade', new THREE.BufferAttribute(A, 1));
  out.setIndex(s.index); return out;
}
const firstMap = o => { let t = null; o.traverse(m => { if (m.isMesh && m.material.map) t = m.material.map; }); return t; };

/* T160: moves the crown bottom from TREES.bottom to 'low' (0 = leave it); the top stays */
const LOWER = `float crownDown(float y, float low){ return low <= 0. ? y : y < ${TREES.bottom} ? y*low/${TREES.bottom} : low + (y-${TREES.bottom})*(1.-low)/${(1 - TREES.bottom).toFixed(2)}; }
float crownUp(float y, float low){ return low <= 0. ? y : y < low ? y*${TREES.bottom}/low : ${TREES.bottom} + (y-low)*${(1 - TREES.bottom).toFixed(2)}/(1.-low); }\n`;
const DITHER = `float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(0.06711056,0.00583715)))); }\n`;
/* leaf pixels are green (g > r), bark is not: only leaves take the tree's colour. Alpha: raised with the mip level (small leaves would thin out with
   distance), then sharpened to one pixel for the multisample edge. */
const SURFACE = `
  { vec2 q = uvT*texSize; float mip = max(0., .5*log2(max(max(dot(dFdx(q),dFdx(q)), dot(dFdy(q),dFdy(q))), 1e-8)));
    float al = tx.a*(1.+min(mip,4.)*mipGain); al = clamp((al-.45)/max(fwidth(al),.02)+.5, 0., 1.); if (al < .04) discard;
    float leaf = smoothstep(-.04, .10, (tx.g-tx.r)/(tx.g+tx.r+1e-4));
    vec3 lc = vColor*tx.rgb/vec3(${LEAF_MEAN.map(x => x.toFixed(4)).join(',')})*gain;
    diffuseColor = vec4(diffuse*mix(tx.rgb*1.5, lc, leaf)*vShadeT, al); totalEmissiveRadiance += diffuseColor.rgb*leaf*glow; }`;

function material(map, P, card) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff, side: card ? THREE.FrontSide : THREE.DoubleSide }); if (P.lambert) P.lambert(m.color);
  /* T160 (Dec 23; Henry Dec 5: "quality first"): the pale speckled rims on every crown. alphaToCoverage smooths the cut-out edges, but its alpha (< 1) also landed in the
     canvas, whose empty part lets the page's pale blue background (#9fc3e0) shine through: 8-14 % of the pixels of the opening view. This blending writes the colour as before and
     leaves the canvas's own alpha (1) alone. Same frame time (measured against a control); an opaque canvas (alpha: false) fixed it too but cost ~1 ms a frame. */
  m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.ZeroFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor;
  m.alphaToCoverage = true; map.anisotropy = 4; const u = m.userData.u = { tMap: { value: map }, texSize: { value: new THREE.Vector2(map.image.width, map.image.height) }, gain: { value: TREES.gain * (card ? TREES.cardGain : 1) }, mipGain: { value: card ? .12 : .22 }, glow: { value: card ? TREES.glow[1] : TREES.glow[0] }, fade: { value: new THREE.Vector4(0, 0, 1e6, 1e6) } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform vec4 fade; ${LOWER} varying vec2 vUvT; varying float vShadeT; varying vec2 vFadeT; ` + (card ? `attribute vec3 aCard; varying vec3 vR, vU, vD; varying vec4 vCell; varying vec2 vQ, vLow;` : `attribute float aShade;`))
      .replace('#include <project_vertex>', `
      vec3 tb = instanceMatrix[3].xyz; float tr = length(instanceMatrix[0].xyz), th = length(instanceMatrix[1].xyz); vec3 tc = tb + vec3(0., th*.5, 0.), D = cameraPosition - tc; float dist = length(D); D /= max(dist, 1e-3);
      vFadeT = vec2(fade.y > 0. ? smoothstep(fade.x, fade.y, dist) : 1., 1. - smoothstep(fade.z, fade.w, dist)); vShadeT = 1.; vUvT = uv;` + (card ? `
      float se = clamp(D.y, 0., 1.), ce = sqrt(1. - se*se); vec3 Dh = length(D.xz) > 1e-3 ? normalize(vec3(D.x, 0., D.z)) : vec3(0., 0., 1.), R = vec3(Dh.z, 0., -Dh.x), DD = Dh*ce + vec3(0., se, 0.), U = cross(DD, R);
      vec4 mvPosition = viewMatrix*vec4(tc + R*position.x*tr*${TREES.margin} + U*position.y*(th*.5*ce + tr*se)*${TREES.margin}, 1.);
      float f = asin(se)/1.5707963*${(TREES.elev - 1).toFixed(1)}, f0 = min(floor(f), ${(TREES.elev - 2).toFixed(1)}); vQ = position.xy; vLow = vec2(instanceMatrix[0].w, ce*ce);
      vec2 cu = vec2((aCard.y*position.x*.5 + .5 + aCard.x)/${TREES.order.length.toFixed(1)}, position.y*.5 + .5); vCell = vec4(cu, f0/${TREES.elev.toFixed(1)}, f - f0);
      vR = (viewMatrix*vec4(R, 0.)).xyz; vU = (viewMatrix*vec4(U, 0.)).xyz; vD = (viewMatrix*vec4(DD, 0.)).xyz + (viewMatrix*vec4(0., aCard.z, 0., 0.)).xyz;`
        : ` vShadeT = aShade; transformed.y = crownDown(transformed.y, instanceMatrix[0].w); vec4 mvPosition = modelViewMatrix*vec4((instanceMatrix*vec4(transformed, 1.)).xyz, 1.);`) + `
      gl_Position = projectionMatrix*mvPosition; if (vFadeT.x <= 0. || vFadeT.y <= 0. || th < .01) gl_Position = vec4(0., 0., 2., 1.);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D tMap; uniform vec2 texSize; uniform float gain, mipGain, glow; varying vec2 vUvT, vFadeT; varying float vShadeT;\n` + (card ? 'varying vec3 vR, vU, vD; varying vec4 vCell; varying vec2 vQ, vLow;\n' + LOWER : '') + DITHER)
      .replace('#include <map_fragment>', `{ float g = ign(gl_FragCoord.xy); if (g >= vFadeT.y || g < 1. - vFadeT.x) discard; }\n` + (card ? 'vec2 uvT = vec2(vCell.x, 1. - mix(vCell.y, crownUp(vCell.y, vLow.x), vLow.y)*' + (1 / TREES.elev).toFixed(6) + ' - vCell.z); vec4 tx = mix(texture2D(tMap, uvT), texture2D(tMap, uvT - vec2(0., ' + (1 / TREES.elev).toFixed(6) + ')), vCell.w);' : 'vec2 uvT = vUvT; vec4 tx = texture2D(tMap, uvT);') + SURFACE)
      .replace('#include <color_fragment>', '')
      .replace('#include <normal_fragment_begin>', (card ? 'vec3 normal = normalize(vR*vQ.x + vU*vQ.y*.9 + vD*(sqrt(max(0., 1. - dot(vQ, vQ)*.9)) + .15));' : 'vec3 normal = normalize(vNormal);') + ' vec3 nonPerturbedNormal = normal;');   // crown normals (round or cone shape), never flipped on the back of a card
  };
  m.customProgramCacheKey = () => 'trees3d' + (card ? 'C' : 'N'); return m;
}

/* T160: what the sun sees: one card per tree, turned to the sun, with the far picture's outline; drawn into the shadow map only.
   sun = direction to the sun (world). Holes: a fixed noise per tree, so sun flecks don't crawl when the shadow box moves. */
function shadowMaterial(map, sun) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); const el = Math.asin(Math.min(1, Math.max(0, sun.y))), se = Math.sin(el), ce = Math.cos(el), f = el / (Math.PI / 2) * (TREES.elev - 1), row = Math.round(f);
  m.onBeforeCompile = s => { s.uniforms.tMap = { value: map }; s.uniforms.sunD = { value: sun };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 sunD; attribute vec3 aCard; varying vec2 vUvT, vW; varying float vLow;').replace('#include <project_vertex>', `
      float tr = length(instanceMatrix[0].xyz), th = length(instanceMatrix[1].xyz); vec3 R = normalize(vec3(sunD.z, 0., -sunD.x)), U = cross(sunD, R); vec2 half2 = vec2(tr, th*.5*${ce.toFixed(4)} + tr*${se.toFixed(4)})*${TREES.margin};
      vec4 mvPosition = viewMatrix*vec4(instanceMatrix[3].xyz + vec3(0., th*.5, 0.) + R*position.x*half2.x + U*position.y*half2.y, 1.); gl_Position = projectionMatrix*mvPosition; if (th < .01) gl_Position = vec4(0., 0., 2., 1.);
      vUvT = vec2((aCard.y*position.x*.5 + .5 + aCard.x)/${TREES.order.length.toFixed(1)}, position.y*.5 + .5); vW = position.xy*half2*${TREES.shade.size.toFixed(2)} + aCard.x*17.; vLow = instanceMatrix[0].w;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D tMap; varying vec2 vUvT, vW; varying float vLow;\n${LOWER}
      float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1.,0.)), f.x), mix(h2(i+vec2(0.,1.)), h2(i+vec2(1.,1.)), f.x), f.y); }`)
      .replace('#include <map_fragment>', `{ float v = mix(vUvT.y, crownUp(vUvT.y, vLow), ${(ce * ce).toFixed(4)}); if (texture2D(tMap, vec2(vUvT.x, 1. - (v + ${row.toFixed(1)})/${TREES.elev.toFixed(1)})).a < .45 || (vUvT.y > .2 && vn(vW) < ${(TREES.shade.holes).toFixed(2)})) discard; }`); };
  m.customProgramCacheKey = () => 'trees3dS'; return m;
}

/** inst = window.__treeInst; o = { mapToWorld, hash (position hash, T081), lambert (viewer light scale for Lambert materials), phone, sun (direction to the sun, null = no tree shadows), redrawShadows(), built (mx, my, r) => is a building that near } */
export async function realTrees(inst, o) {
  if (!GLTF.enabled || new URLSearchParams(location.search).get('trees') === 'old') return null;
  const { T, trunks, crowns, cones, coniIdx } = inst, n = T.length, R = o.phone ? TREES.phone : TREES.desktop, NS = TREES.order.length;
  const load = await files(), [s1, s2] = await Promise.all([load(1), load(2)]);
  const atlas = firstMap(s1), pictures = firstMap(s2); pictures.wrapS = pictures.wrapT = THREE.ClampToEdgeWrapping;
  // --- one record per tree: same place, height and radius as the old trees
  const shape = new Uint8Array(n), yaw = new Float32Array(n), P = new Float32Array(n * 3), C = new Float32Array(n * 3), hid = new Uint8Array(n), c = new THREE.Color(), k2 = new Map(coniIdx.map((i, k) => [i, k]));
  const CARD = new Float32Array(n * 3), LOW = new Float32Array(n), byCell = new Map(), cellM = TREES.cell;
  for (let i = 0; i < n; i++) {
    const [mx, my, gz, h, r, kind] = T[i], w = o.mapToWorld(mx, my, gz); P[i * 3] = w.x; P[i * 3 + 1] = w.y; P[i * 3 + 2] = w.z;
    let u = o.hash(mx, my, 4), list = TREES.shapes[kind] || TREES.shapes.broadleaf, s = list[list.length - 1][0]; for (const [nm, p] of list) { if (u < p) { s = nm; break; } u -= p; }
    shape[i] = TREES.order.indexOf(s); yaw[i] = o.hash(mx, my, 5) * Math.PI * 2;
    if (k2.has(i)) cones.getColorAt(k2.get(i), c); else crowns.getColorAt(i, c); { const t = TREES.tint[kind] || TREES.tint.broadleaf; c.r *= t[0]; c.g *= t[1]; c.b *= t[2]; } c.toArray(C, i * 3);   // T124 darkened the flat cone faces; the modelled spruce has its own shade
    CARD[i * 3] = shape[i]; CARD[i * 3 + 1] = o.hash(mx, my, 6) < .5 ? -1 : 1; CARD[i * 3 + 2] = kind === 'spruce' ? .45 : kind === 'pine' ? .6 : .12;
    const key = Math.floor(w.x / cellM) + ',' + Math.floor(w.z / cellM); let q = byCell.get(key); if (!q) byCell.set(key, q = { idx: [], box: new THREE.Box3() }); q.idx.push(i);
    q.box.expandByPoint(new THREE.Vector3(w.x - r, w.y - .7, w.z - r)); q.box.expandByPoint(new THREE.Vector3(w.x + r, w.y + h, w.z + r));
  }
  // --- T160: leafy trees standing free (at most one crown touching theirs, no building beside them) carry their leaves lower
  if (o.built) for (let i = 0; i < n; i++) { const [mx, my, , h, r, kind] = T[i]; if (kind === 'spruce' || kind === 'pine') continue; let touch = 0; const a = Math.floor(P[i * 3] / cellM), b = Math.floor(P[i * 3 + 2] / cellM);
    for (let da = -1; da < 2 && touch < 2; da++) for (let db = -1; db < 2; db++) for (const j of byCell.get((a + da) + ',' + (b + db))?.idx || []) if (j !== i && Math.hypot(P[j * 3] - P[i * 3], P[j * 3 + 2] - P[i * 3 + 2]) < r + T[j][4] + TREES.lawn.touch) touch++;
    if (touch > 1 || o.built(mx, my, r + TREES.lawn.build)) continue; const [l0, l1] = TREES.lawn.low, v = Math.max(l0 + (l1 - l0) * o.hash(mx, my, 7), TREES.lawn.clear / h); if (v < TREES.bottom - .02) LOW[i] = v; }
  const cells = [...byCell.values()], root = new THREE.Object3D(); root.name = 'trees3d';
  const finish = m => { m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.raycast = () => {}; m.userData.noPanoDepth = m.userData.noPanoPaint = true; root.add(m); return m; };
  // --- far: one card per tree, one draw call; the vertex shader drops the ones the mid level shows
  const quad = new THREE.BufferGeometry(); quad.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); quad.setAttribute('normal', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]), 3)); quad.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(8), 2)); quad.setIndex([0, 1, 2, 0, 2, 3]);
  quad.setAttribute('aCard', new THREE.InstancedBufferAttribute(CARD, 3));
  const far = new THREE.InstancedMesh(quad, material(pictures, o, true), n); far.name = 'trees far'; far.renderOrder = 2; far.instanceColor = new THREE.InstancedBufferAttribute(C, 3);
  const setFar = () => { const a = far.instanceMatrix.array; a.fill(0); for (let i = 0; i < n; i++) { if (hid[i]) continue; const [, , , h, r] = T[i]; a[i * 16] = r; a[i * 16 + 3] = LOW[i]; a[i * 16 + 5] = h; a[i * 16 + 10] = r; a[i * 16 + 12] = P[i * 3]; a[i * 16 + 13] = P[i * 3 + 1]; a[i * 16 + 14] = P[i * 3 + 2]; a[i * 16 + 15] = 1; } far.instanceMatrix.needsUpdate = true; };
  setFar(); finish(far);
  /* T160: tree shadows. T100 left them out because 18,000 modelled trees in the shadow map would double a phone's frame time. This mesh is one card (2 triangles) per
     tree in ONE draw call, and it has instances only while the shadow map is drawn (which happens when the shadow box moves, not every frame); in the picture itself it draws nothing. */
  let cast = null; if (o.sun) { cast = new THREE.InstancedMesh(quad, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false, depthWrite: false }), n); cast.instanceMatrix = far.instanceMatrix; cast.name = 'trees shadow';
    cast.customDepthMaterial = shadowMaterial(pictures, o.sun.clone().normalize()); finish(cast); cast.castShadow = true; cast.count = 0; cast.onBeforeShadow = () => { cast.count = n; }; cast.onAfterShadow = () => { cast.count = 0; }; }
  // --- near and mid: one instanced mesh per shape and level, lists rebuilt when the camera moves or turns to other cells
  const count = new Array(NS).fill(0); for (const s of shape) count[s]++;
  const level = (scene, order) => { const mat = material(atlas, o, false), M = []; scene.traverse(m => { if (!m.isMesh) return; const nm = TREES.order.findIndex(s => m.name.startsWith(s)); if (nm < 0) return;
      const g = unitGeometry(m), im = new THREE.InstancedMesh(g, mat, count[nm] || 1); im.count = 0; im.name = 'trees ' + m.name; im.renderOrder = order; im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array((count[nm] || 1) * 3), 3);
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.instanceColor.setUsage(THREE.DynamicDrawUsage); M[nm] = finish(im); }); if (M.filter(Boolean).length !== NS) throw new Error('trees-camp: shapes missing'); return { M, mat }; };
  const L1 = level(s1, 1); let L0 = null;
  const ranges = () => { const nr = L0 ? R.near : 0; if (L0) L0.mat.userData.u.fade.value.set(0, 0, nr * .9, nr); L1.mat.userData.u.fade.value.set(nr * .9, nr, R.mid * .9, R.mid); far.material.userData.u.fade.value.set(R.mid * .9, R.mid, 1e6, 1e6); };
  ranges();
  const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), cp = new THREE.Vector3(), last = new THREE.Vector3(1e9, 0, 0), SL = 2; let sig = -1, dirty = true; const stats = { near: 0, mid: 0, builds: 0 };
  const put = (m, i) => { const j = m.count++, a = m.instanceMatrix.array, k = j * 16, [, , , h, r] = T[i], cs = Math.cos(yaw[i]) * r, sn = Math.sin(yaw[i]) * r;
    a[k] = cs; a[k + 1] = 0; a[k + 2] = -sn; a[k + 3] = LOW[i]; a[k + 4] = 0; a[k + 5] = h; a[k + 6] = 0; a[k + 7] = 0; a[k + 8] = sn; a[k + 9] = 0; a[k + 10] = cs; a[k + 11] = 0; a[k + 12] = P[i * 3]; a[k + 13] = P[i * 3 + 1]; a[k + 14] = P[i * 3 + 2]; a[k + 15] = 1;
    const q = m.instanceColor.array; q[j * 3] = C[i * 3]; q[j * 3 + 1] = C[i * 3 + 1]; q[j * 3 + 2] = C[i * 3 + 2]; };
  /* three.js calls update(camera) of any object marked isLOD while it collects what to draw, before the children are uploaded: right for every camera (walk loop, render tools) */
  root.isLOD = true; root.autoUpdate = true; root.update = cam => {
    cam.getWorldPosition(cp); fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let h = 7; const vis = [];
    for (let q = 0; q < cells.length; q++) { const b = cells[q].box; if (b.distanceToPoint(cp) < R.mid + SL && fr.intersectsBox(b)) { vis.push(q); h = Math.imul(h ^ q, 16777619) >>> 0; } }
    if (!dirty && h === sig && cp.distanceTo(last) < SL) return; sig = h; last.copy(cp); dirty = false; stats.near = stats.mid = 0; stats.builds++;
    for (const l of [L0, L1]) if (l) for (const m of l.M) m.count = 0;
    const nr = L0 ? R.near : 0, a0 = (nr + SL) ** 2, a1 = Math.max(0, nr * .9 - SL) ** 2, a2 = (R.mid + SL) ** 2;
    for (const q of vis) for (const i of cells[q].idx) { if (hid[i]) continue; const d = (P[i * 3] - cp.x) ** 2 + (P[i * 3 + 1] + T[i][3] * .5 - cp.y) ** 2 + (P[i * 3 + 2] - cp.z) ** 2;
      if (L0 && d < a0) { put(L0.M[shape[i]], i); stats.near++; } if (d >= a1 && d < a2) { put(L1.M[shape[i]], i); stats.mid++; } }
    for (const l of [L0, L1]) if (l) for (const m of l.M) { m.visible = m.count > 0; for (const [at, w] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) { at.clearUpdateRanges(); at.addUpdateRange(0, m.count * w); at.needsUpdate = m.count > 0; } }
  };
  // --- swap: the old trees stay built (hidden: no instances) as the fallback
  const old = [trunks, crowns, cones].filter(Boolean).map(m => [m, m.count]); crowns.add(root); for (const [m] of old) m.count = 0;
  const real = { root, stats, far, cast, low: LOW, TREES, ranges: R, setRanges(near, mid) { R.near = near; R.mid = mid; ranges(); dirty = true; }, hide(h) { hid.set(h); setFar(); dirty = true; o.redrawShadows?.(); }, old() { crowns.remove(root); for (const [m, k] of old) m.count = k; } };
  inst.real = real; window.__trees3d = real;
  load(0).then(s0 => { L0 = level(s0, 0); ranges(); dirty = true; real.L0 = L0; }).catch(e => console.warn('trees: near level not loaded, the mid level stays', e && e.message || e));
  real.L1 = L1; return real;
}
