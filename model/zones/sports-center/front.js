// Sports Center front (west gable) as you see it walking up from the sand court: cut-out letters, white rake boards, wall lamps, the planting along the wall, the little board shed.
// Part of the Sports Center + Circus zone; called by ./hall-exterior.js. Read ./NOTES.md before changing.
/* Henry (Dec 23, T189; "it would probably be good to prioritize the use of blender to update the models to be more realistic"): the front after Ghost IMG_8261 (Oct 2 2026, from the
   sand court). Camera solved on the ridge, the north eave, both small doors and the barn doors (3-12 px of 4032); places below are read off the photo squared up on the gable plane.
   Local frame: x east, y up, z south; the gable is the plane x = x0, the viewer in front of it sees +z to the right. */
import * as THREE from 'three';
import { PALETTE, STANDARD_SIDING, sidingMaterial, paletteMaterial } from '../../core/materials.js';

/* IMG_8261: every letter is made of straight boards ~0.15 m wide, mitred at the bends (angular, Greek looking). Centre lines as [z, y], ends cut square; closed: the O. */
const LETTERS = [
  [[-3.73, 8.09], [-4.16, 7.81], [-3.72, 7.32], [-4.21, 6.99]],   // S
  [[-3.49, 8.15], [-3.51, 6.92]], [[-3.43, 8.08], [-3.03, 7.87], [-3.03, 7.76], [-3.42, 7.53]],   // P
  { closed: [[-2.54, 8.09], [-2.44, 8.09], [-2.13, 7.54], [-2.45, 6.98], [-2.55, 6.98], [-2.86, 7.54]] },   // O
  [[-1.86, 8.15], [-1.87, 6.91]], [[-1.79, 8.08], [-1.40, 7.84], [-1.40, 7.73], [-1.80, 7.52]], [[-1.75, 7.51], [-1.40, 6.91]],   // R
  [[-1.34, 8.08], [-0.70, 8.09]], [[-1.01, 8.05], [-1.02, 6.92]],   // T
  [[-0.26, 8.09], [-0.68, 7.79], [-0.25, 7.32], [-0.72, 6.97]],   // S
  [[0.99, 8.16], [0.63, 7.54], [1.00, 6.92]],   // C
  [[1.23, 8.18], [1.23, 6.92]], [[1.23, 8.11], [1.61, 8.10]], [[1.25, 7.56], [1.54, 7.55]], [[1.23, 6.99], [1.62, 6.99]],   // E
  [[1.77, 8.16], [1.77, 6.92]], [[1.81, 8.11], [2.40, 6.95]], [[2.44, 8.15], [2.44, 6.92]],   // N
  [[2.60, 8.09], [3.24, 8.08]], [[2.92, 8.04], [2.92, 6.92]],   // T
  [[3.39, 8.15], [3.39, 6.92]], [[3.39, 8.09], [3.76, 8.09]], [[3.40, 7.55], [3.68, 7.55]], [[3.39, 6.99], [3.77, 6.99]],   // E
  [[3.92, 8.15], [3.93, 6.92]], [[3.97, 8.08], [4.41, 7.84], [4.41, 7.76], [3.99, 7.50]], [[4.02, 7.49], [4.40, 6.92]],   // R
];

/* boards standing off the wall: every line becomes a band `w` wide with mitred corners, `t` thick, front face at x = xf (towards -x) */
function lettersGeometry(lines, w, xf, t) {
  const pos = [], tri = (a, b, c) => pos.push(...a, ...b, ...c), face = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  lines.forEach((L, k) => { const closed = !!L.closed, P = L.closed || L, n = P.length, A = [], B = [], off = k % 4 * 0.002;   // 2 mm steps: crossing boards never share a face
    for (let i = 0; i < n; i++) { const p = P[i], a = closed || i > 0 ? P[(i - 1 + n) % n] : null, b = closed || i < n - 1 ? P[(i + 1) % n] : null;
      const dir = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [(v[0] - u[0]) / l, (v[1] - u[1]) / l]; }, d0 = a ? dir(a, p) : dir(p, b), d1 = b ? dir(p, b) : d0;
      const nx = -(d0[1] + d1[1]), ny = d0[0] + d1[0], l = Math.hypot(nx, ny), m = w / 2 / Math.max(0.35, (nx * -d0[1] + ny * d0[0]) / l);
      A.push([p[0] + nx / l * m, p[1] + ny / l * m]); B.push([p[0] - nx / l * m, p[1] - ny / l * m]); }
    const F = q => [xf - off, q[1], q[0]], K = q => [xf + t, q[1], q[0]];
    for (let i = 0; i < (closed ? n : n - 1); i++) { const j = (i + 1) % n; face(F(A[i]), F(A[j]), F(B[j]), F(B[i])); face(K(A[i]), K(A[j]), F(A[j]), F(A[i])); face(F(B[i]), F(B[j]), K(B[j]), K(B[i])); }
    if (!closed) for (const [i, s] of [[0, 1], [n - 1, 0]]) s ? face(F(A[i]), F(B[i]), K(B[i]), K(A[i])) : face(K(A[i]), K(B[i]), F(B[i]), F(A[i])); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals(); return g;
}

/* ---- planting: a dark lumpy core with many small sprig cards round it, one mesh for all the shrubs ---- */
const rng = seed => { let s = seed >>> 0; return () => { s = s + 0x6d2b79f5 >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
function sprigTexture() {   // one juniper / yew sprig: a stalk with side twigs covered in short needles, tip up
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = rng(8261); x.fillStyle = 'rgba(96,112,72,0)'; x.fillRect(0, 0, 256, 256); x.lineCap = 'round';
  const twig = (x0, y0, a, len) => { for (let d = 0; d < len; d += 3) { const px = x0 + Math.sin(a) * d, py = y0 - Math.cos(a) * d, k = 15 * (1 - 0.6 * d / len); for (const s of [-1, 1]) { const b = a + s * (0.5 + r() * 0.6), v = 120 + r() * 115 | 0;
      x.strokeStyle = `rgb(${v * 0.92 | 0},${v},${v * 0.8 | 0})`; x.lineWidth = 3.2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.sin(b) * k, py - Math.cos(b) * k); x.stroke(); } } };
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) twig(128 + (r() - 0.5) * 6, 236 - i * 23, s * (0.95 - i * 0.05), 96 - i * 8); twig(128, 250, 0, 236);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/* s: { at: [x, z], y0, r: [rx, rz], h, shape: 'hedge' | 'cone' | 'round' | 'spread', col, card (m), n } */
function planting(list) {
  const r = rng(189), core = { p: [], c: [], n: [] }, leaf = { p: [], c: [], n: [], u: [] }, col = new THREE.Color(), V = (x, y, z) => new THREE.Vector3(x, y, z), up = V(0, 1, 0);
  for (const s of list) { const [cx, cz] = s.at, [rx, rz] = s.r, base = new THREE.Color(s.col), ph = r() * 6;
    const at = (a, v) => {   // point of the surface: a = round it, v = 0 foot .. 1 top
      const e = s.shape === 'hedge' ? 0.32 : 1, ca = Math.cos(a), sa = Math.sin(a), sq = q => Math.sign(q) * Math.pow(Math.abs(q), e);
      const w = s.shape === 'cone' ? Math.pow(1 - v, 0.72) * (v < 0.12 ? 0.86 + v * 1.2 : 1) : s.shape === 'spread' ? (v < 0.45 ? 0.62 + v * 0.84 : Math.sqrt(Math.max(0, 1 - ((v - 0.45) / 0.55) ** 2))) : s.shape === 'hedge' ? (v < 0.82 ? 0.95 + 0.05 * Math.sin(v * 3.4) : Math.sqrt(Math.max(0, 1 - ((v - 0.82) / 0.18) ** 2))) : Math.sqrt(Math.max(0, 1 - Math.max(0, (v - 0.3) / 0.7) ** 2)) * (0.85 + Math.min(v, 0.3) * 0.5);
      const lump = 1 + (s.lump ?? 0.07) * (Math.sin(a * 5 + ph + v * 6) + Math.sin(a * 9 - v * 11 + ph * 2)) * 0.7, hh = s.h * (s.shape === 'hedge' ? 1 + (s.rise || 0) * ca : 1);
      return V(cx + rx * sq(sa) * w * lump, s.y0 + hh * v, cz + rz * sq(ca) * w * lump); };
    const nor = (a, v) => { const d = 0.02, p = at(a, v), n = at(a + d, v).sub(p).cross(at(a, Math.min(1, v + d)).sub(p)); if (n.lengthSq() < 1e-12) return up.clone(); n.normalize(); const o = V(p.x - cx, 0.1, p.z - cz); return n.dot(o) < 0 ? n.negate() : n; };
    const NA = s.shape === 'hedge' ? 28 : 14, NV = 7, k = 0.93;
    for (let i = 0; i < NA; i++) for (let j = 0; j < NV; j++) { const q = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].map(([m, l]) => { const p = at(m / NA * 2 * Math.PI, l / NV); return V(cx + (p.x - cx) * k, s.y0 + (p.y - s.y0) * k, cz + (p.z - cz) * k); });
      for (const m of [0, 1, 2, 0, 2, 3]) { core.p.push(q[m].x, q[m].y, q[m].z); const o = V(q[m].x - cx, (q[m].y - s.y0) * 0.6, q[m].z - cz).normalize(), g = 0.3 + 0.18 * (q[m].y - s.y0) / s.h; core.n.push(o.x, o.y, o.z); core.c.push(base.r * g, base.g * g, base.b * g); } }
    for (let i = 0; i < s.n; i++) { const v = 1 - Math.pow(r(), s.shape === 'cone' ? 0.62 : 0.8), a = s.shape === 'hedge' && r() < 0.88 ? (q => Math.atan2(-Math.sqrt(1 - q * q), q))((q => Math.sign(q) * Math.pow(Math.abs(q), 1 / 0.32))(r() * 2 - 1)) : s.shape === 'spread' && r() < 0.6 ? -r() * Math.PI : r() * 2 * Math.PI, p = at(a, Math.min(0.985, v)), n = nor(a, Math.min(0.97, v)), size = s.card * (0.7 + 0.6 * r());
      const grow = n.clone().multiplyScalar(s.out ?? 0.55).addScaledVector(up, s.up ?? 0.7).add(V(r() - 0.5, r() * 0.4 - 0.2, r() - 0.5).multiplyScalar(0.8)).normalize();   // which way the sprig grows
      const side = grow.clone().cross(n).add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.7)); side.addScaledVector(grow, -side.dot(grow)).normalize();
      p.addScaledVector(grow, -size * 0.45); const h = size * 0.5, c0 = p.clone().addScaledVector(side, -h), c1 = p.clone().addScaledVector(side, h), c2 = c1.clone().addScaledVector(grow, size), c3 = c0.clone().addScaledVector(grow, size);
      const g = (0.62 + 0.5 * r()) * (0.72 + 0.38 * v); col.copy(base).multiplyScalar(g * 1.9); if (r() < 0.2) { col.r *= 1.16; col.g *= 1.08; }
      const ln = n.clone().addScaledVector(up, 0.5).normalize();
      for (const [q, U, W] of [[c0, 0, 0], [c1, 1, 0], [c2, 1, 1], [c0, 0, 0], [c2, 1, 1], [c3, 0, 1]]) { leaf.p.push(q.x, Math.max(q.y, s.y0 - 0.05), q.z); leaf.u.push(U, W); leaf.n.push(ln.x, ln.y, ln.z); leaf.c.push(col.r, col.g, col.b); } } }
  const mesh = (d, m, name) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(d.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(d.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(d.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(d.u || new Float32Array(d.p.length / 3 * 2), 2)); const o = new THREE.Mesh(g, m); o.name = name; o.castShadow = o.receiveShadow = true; return o; };
  const g = new THREE.Group(); g.name = 'Sports Center planting';
  g.add(mesh(core, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), 'shrub cores'), mesh(leaf, new THREE.MeshStandardMaterial({ map: sprigTexture(), vertexColors: true, roughness: 0.95, alphaTest: 0.4, side: THREE.DoubleSide }), 'shrub sprigs'));
  return g;
}

/* IMG_8261 + the 2019 LiDAR roof at map (1695, 1608) (T185): the little dark board shed on the grass north of the sand court, beside the red bench. Front looks south to the sand; about
   1.4 x 1.3 m, 1.65 m high in front, ~1.1 m at the back, grey roll roofing, two board doors: the left one shut, the right one standing open with its bare inside showing (as in the photo).
   What is inside is not known: left empty. Sizes +-0.15 m. Frame: x = along the front, z = 0 front face, y = 0 ground. */
export const SHED = { map: [1695.0, 1607.4], w: 1.4, d: 1.3, front: 1.6, back: 1.02 };
function shed() {
  const g = new THREE.Group(), { w, d, front, back } = SHED, B = 0.3, t = 0.04; g.name = 'Little shed at the sand court';
  const add = (geo, m, x, y, z, ry = 0, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.castShadow = o.receiveShadow = true; g.add(o); return o; }, box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
  const wall = sidingMaterial(STANDARD_SIDING, w, front), inside = paletteMaterial(0x4a2c1c), bare = paletteMaterial(0x8d7660), roof = paletteMaterial(0x6d6e6a), edge = paletteMaterial(0xb9bcb8);
  const side = new THREE.Shape(); side.moveTo(0, -B); side.lineTo(d, -B); side.lineTo(d, back); side.lineTo(0, front); side.lineTo(0, -B);   // shape x = depth from the front
  for (const s of [-1, 1]) { const e = new THREE.ExtrudeGeometry(side, { depth: t, bevelEnabled: false }), uv = e.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w, uv.getY(i) / front); add(e, wall, s < 0 ? -w / 2 : w / 2 - t, 0, 0, Math.PI / 2); }
  add(box(w - 2 * t, back + B, t), wall, 0, (back - B) / 2, -d + t / 2);
  add(box(w - 2 * t, front - 1.22, t), wall, 0, (front + 1.22) / 2, -t / 2);   // board over the doors
  add(box(w - 2 * t - 0.01, 1.0, 0.01), inside, 0, 0.5, -d + t + 0.012); for (const s of [-1, 1]) add(box(0.01, 1.0, d - 0.12), inside, s * (w / 2 - t - 0.008), 0.5, -d / 2);
  add(box(w - 2 * t, 0.4, d - 0.1), inside, 0, -0.17, -d / 2);   // floor boards
  add(box(0.78, 1.2, 0.035), wall, -w / 2 + 0.41, 0.62, 0.002);   // left door, shut
  { const p = new THREE.Group(); p.position.set(w / 2 - 0.02, 0.62, 0.03); p.rotation.y = THREE.MathUtils.degToRad(128); g.add(p);   // right door, hinged on the right jamb, standing open
    for (const [m, z] of [[wall, 0.012], [bare, -0.012]]) { const o = new THREE.Mesh(box(0.58, 1.2, 0.022), m); o.position.set(-0.29, 0, z); o.castShadow = true; p.add(o); } }
  const a = Math.atan2(front - back, d), L = d / Math.cos(a) + 0.24; add(box(w + 0.2, 0.05, L), roof, 0, (front + back) / 2 + 0.035, -d / 2, 0, -a);
  add(box(w + 0.21, 0.07, 0.02), edge, 0, front + 0.035 + 0.11 * Math.sin(a), 0.11 * Math.cos(a) + 0.01);   // pale metal strip on the front edge
  return g;
}

export function buildFront(k, x0) {
  const { S, ext, T, mat } = k, H = S.halfW, white = mat({ color: 0xe6e5df });
  // letters: white boards standing 4 cm off the siding
  { const m = new THREE.Mesh(lettersGeometry(LETTERS, 0.15, x0 - 0.09, 0.05), white); m.name = 'SPORTS CENTER letters'; m.castShadow = true; ext.add(m); }
  // IMG_8261: a white board up both slopes of the gable, a thin dark drip edge over it; ends just past the eaves. The roof itself is unchanged (camp-wide decision)
  { const ang = Math.atan2(S.westRidge - S.westEave, H), n = [Math.cos(ang), Math.sin(ang)], over = 0.35, dark = mat({ color: 0x3a3a38 });
    for (const s of [-1, 1]) for (const [x1, x2, top, th, m] of [[x0 - 0.16, x0 - 0.02, 0.02, 0.24, white], [x0 - 0.19, x0 + 0.02, 0.05, 0.03, dark]]) {   // vertical end at the ridge, so the two sides meet without a gap
      const yR = S.westRidge + top / n[0], yE = S.westEave - over * n[1] / n[0] + top / n[0], v = th / n[0], sh = new THREE.Shape(); sh.moveTo(0, yR); sh.lineTo(s * (H + over), yE); sh.lineTo(s * (H + over), yE - v); sh.lineTo(0, yR - v); sh.lineTo(0, yR);
      const o = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: x2 - x1, bevelEnabled: false }), m); o.rotation.y = -Math.PI / 2; o.position.x = x2; o.castShadow = true; ext.add(o); } }
  // three floodlights on the gable
  { const body = mat({ color: 0x6b655a }), glass = mat({ color: 0xa79f8c, roughness: 0.4 });
    for (const [z, y] of [[-10.4, 6.35], [0.07, 6.4], [10.26, 6.05]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.4), body); b.position.set(x0 - 0.2, y, z); b.rotation.z = 0.25; ext.add(b); const f = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.34), glass); f.position.set(x0 - 0.335, y - 0.035, z); f.rotation.z = 0.25; ext.add(f); const a = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.08), body); a.position.set(x0 - 0.05, y - 0.12, z); ext.add(a); } }
  /* planting, all from IMG_8261: clipped dark hedge between the gymnastics door and the barn doors with a taller juniper behind its right end, cone-shaped spruce at the barn door, round bush
     right of the barn doors, cone between the right window and the canteen door, wide juniper at the north corner. The model's barn doors are 1 m wider than the photo's, so the plants
     next to them stand that much further out. The kinds are read by eye. */
  const Y = 0.02, X = x0;
  ext.add(planting([
    { shape: 'hedge', at: [X - 0.95, -9.55], y0: Y, r: [0.72, 4.45], h: 1.42, rise: 0.12, col: 0x24401c, card: 0.34, n: 1500, lump: 0.025, out: 0.8, up: 0.35 },
    { shape: 'spread', at: [X - 0.75, -6.55], y0: Y, r: [0.62, 1.45], h: 3.1, col: 0x27481f, card: 0.62, n: 420, lump: 0.16, out: 0.9, up: 0.6 },
    { shape: 'cone', at: [X - 0.85, -4.75], y0: Y, r: [0.64, 0.64], h: 2.42, col: 0x51683a, card: 0.26, n: 420, lump: 0.05, out: 0.45, up: 0.8 },
    { shape: 'round', at: [X - 0.95, 4.5], y0: Y, r: [0.8, 1.05], h: 1.75, col: 0x3c5c28, card: 0.4, n: 520, lump: 0.1, out: 0.9, up: 0.25 },
    { shape: 'cone', at: [X - 0.85, 15.0], y0: Y, r: [0.7, 0.7], h: 2.8, col: 0x35542a, card: 0.24, n: 640, lump: 0.05, out: 0.45, up: 0.8 },
    { shape: 'spread', at: [X - 1.45, -19.3], y0: -0.1, r: [1.25, 2.1], h: 2.15, col: 0x223c1b, card: 0.6, n: 420, lump: 0.14, out: 0.9, up: 0.5 },
  ]));
  { const soil = mat({ color: 0x3b2d22, roughness: 1 }); for (const [z, l] of [[-9.05, 10.1], [4.5, 1.9], [15.0, 1.2], [-19.0, 3.2]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, l), soil); b.position.set(X - 0.85, 0.03, z); b.receiveShadow = true; ext.add(b); } }
  { const s = shed(), [mx, my] = SHED.map; s.position.set(mx - 1761.4, -0.24, 1610.6 - my); ext.add(s); }   // (1761.4, 1610.6) = this frame's origin on the camp map; the ground there lies 0.2-0.25 m under the hall floor
}
/* IMG_8261: dark board with pale letters GYMNASTICS CENTER over the north door (1.4 x 0.35 m) */
export const gymSignTexture = T => T(512, 128, (g, w, h) => { g.fillStyle = '#d9d6cb'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2521'; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = '#d9d6cb'; g.font = 'bold 62px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GYMNASTICS CENTER', w / 2, h / 2 + 3, w - 56); });
