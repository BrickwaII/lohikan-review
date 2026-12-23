// Outdoor object kind 'boats' (EXTRAS entries with type: 'boats'): a fleet of small boats lying in the water at their dock.
/* Henry (Dec 11, T094): "start creating assets of the larger features that are commonly in those locations, so we can start including them."
   T096a: kayaks, paddleboards, canoes, pedal boats and jet skis. The detailed boats are Blender-built (assets/waterfront-boats/boats.py,
   same list, same frame) and come in through the entry's `gltf:`; this file draws the light stand-in that shows at once, that every Node
   check uses, and that stays if the .glb cannot load.
     list: [[kind, dx, dy, heading, colour], ...]  dx east / dy north in metres from the entry's map point; heading = the way the bow points,
     degrees counter-clockwise from east; kind = kayak | board | siton | guard | canoe | pedal | jetski.
   The entry's map point must lie on the lake (LiDAR water level 410.43); the drawn water is 0.05 m higher (lake.json 410.48).
   A whole fleet is one merged mesh with vertex colours = one draw call, so phones stay fast. Boats float: use settle: false. */
import * as THREE from 'three';

const WATER = 0.05, DARK = '#26282c', WHITE = '#e8e8e4', GREY = '#787c80';

// closed body between stations [x, half width, bottom, side, top]; a six-sided section, squared off at the ends
function body(o, st, col, side = col) {
  const ring = ([x, w, b, s, t]) => [[x, -w, s], [x, -w * 0.6, b], [x, w * 0.6, b], [x, w, s], [x, w * 0.7, t], [x, -w * 0.7, t]], R = st.map(ring);
  const quad = (a, b, c, d, k) => o.push([a, b, c, k], [a, c, d, k]);
  for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < 6; j++) quad(R[i][j], R[i][(j + 1) % 6], R[i + 1][(j + 1) % 6], R[i + 1][j], j > 2 ? col : side);
  for (const [r, f] of [[R[0], 1], [R[R.length - 1], 0]]) for (let j = 1; j < 5; j++) o.push(f ? [r[0], r[j + 1], r[j], side] : [r[0], r[j], r[j + 1], side]);
}
const block = (o, x0, x1, w, z0, z1, col, y = 0) => { const n = o.length; body(o, [[x0, w, z0, (z0 + z1) / 2, z1], [x1, w, z0, (z0 + z1) / 2, z1]], col); for (let i = n; i < o.length; i++) o[i] = [...o[i].slice(0, 3).map(p => [p[0], p[1] + y, p[2]]), o[i][3]]; };
const slim = (o, L, W, top, col) => body(o, [-1, -0.75, -0.35, 0, 0.35, 0.75, 1].map(t => [t * L / 2, Math.max(0.02, W / 2 * (1 - Math.abs(t) ** 2.2) ** 0.8), -0.09 + 0.2 * Math.abs(t) ** 3, 0.12 + 0.07 * t * t, top - (Math.abs(t) > 0.9 ? 0.03 : 0)]), col);
const KIND = {   // sizes measured on the 2025 drone frame and from the photos (assets/waterfront-boats/refs.md)
  kayak(o, c) { slim(o, 3.3, 0.74, 0.24, c); block(o, -0.5, 0.45, 0.22, 0.2, 0.25, c === '#f0a24a' ? '#be1e22' : '#602228'); block(o, -0.52, -0.44, 0.19, 0.2, 0.36, GREY); },
  board(o, c) { slim(o, 3.3, 0.8, 0.13, c); block(o, 0.42, 0.62, 0.1, 0.1, 0.137, GREY); },
  siton(o, c) { slim(o, 3.25, 0.76, 0.2, c); block(o, -0.95, -0.72, 0.26, 0.15, 0.29, c); block(o, 0.7, 0.95, 0.2, 0.15, 0.25, c); },
  guard(o, c) { slim(o, 3.5, 0.8, 0.22, c); block(o, -0.88, -0.8, 0.19, 0.2, 0.36, DARK); },
  canoe(o, c) {   // open: outer hull below, an inside floor above the water, gunwales
    const st = [-1, -0.8, -0.4, 0, 0.4, 0.8, 1].map(t => [t * 2.6, Math.max(0.02, 0.46 * (1 - Math.abs(t) ** 2.1) ** 0.85), 0.27 + 0.2 * t ** 4]);
    for (let i = 0; i + 1 < st.length; i++) { const [a, w, g] = st[i], [b, v, h] = st[i + 1];
      for (const s of [-1, 1]) { const T = [a, s * w, g], U = [b, s * v, h], P = [a, s * w * 0.6, -0.08], Q = [b, s * v * 0.6, -0.08], F = [a, s * w * 0.75, 0.05], H = [b, s * v * 0.75, 0.05];
        o.push(...(s > 0 ? [[P, U, Q, c], [P, T, U, c], [F, H, U, WHITE], [F, U, T, WHITE]] : [[P, Q, U, c], [P, U, T, c], [F, U, H, WHITE], [F, T, U, WHITE]])); }
      o.push([[a, -w * 0.75, 0.05], [b, -v * 0.75, 0.05], [b, v * 0.75, 0.05], c], [[a, -w * 0.75, 0.05], [b, v * 0.75, 0.05], [a, w * 0.75, 0.05], c]); }
    for (const x of [-1.75, -0.75, 0, 0.8, 1.55]) block(o, x - 0.06, x + 0.06, 0.45 * (1 - Math.abs(x / 2.6) ** 2.1) ** 0.85, 0.2, 0.25, WHITE); },
  pedal(o, c) { body(o, [[-1.15, 0.72, -0.1, 0.24, 0.3], [-0.9, 0.82, -0.12, 0.26, 0.3], [0.9, 0.82, -0.12, 0.26, 0.3], [1.15, 0.72, -0.1, 0.24, 0.3]], c); block(o, -1.16, 1.16, 0.83, 0.28, 0.4, WHITE);
    for (const y of [-0.4, 0.4]) { block(o, -0.55, -0.3, 0.3, 0.4, 0.92, WHITE, y); block(o, -0.3, 0.14, 0.29, 0.4, 0.5, WHITE, y); } block(o, 0.62, 1.06, 0.6, 0.4, 0.58, WHITE); },
  jetski(o, c) { body(o, [[-1.6, 0.56, -0.2, 0.26, 0.38], [0, 0.58, -0.22, 0.26, 0.4], [0.9, 0.42, -0.05, 0.34, 0.46], [1.6, 0.03, 0.3, 0.44, 0.5]], c === '#2b2f55' ? c : WHITE, c === '#c3202a' ? '#161618' : WHITE);
    body(o, [[0.18, 0.36, 0.36, 0.6, 0.9], [0.8, 0.3, 0.38, 0.55, 0.8], [1.42, 0.08, 0.42, 0.46, 0.5]], c); block(o, -1.18, 0.3, 0.22, 0.38, 0.76, DARK); block(o, 0.27, 0.36, 0.37, 0.95, 1.02, DARK); },
};

export function boats(e, g) {
  const P = [], C = [], col = new THREE.Color();
  for (const [kind, dx, dy, deg, colour] of e.list) {
    const T = []; KIND[kind](T, colour); const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
    for (const [a, b, d, k] of T) { col.set(k); for (const [x, y, z] of [a, b, d]) { P.push(dx + x * c - y * s, WATER + z, -(dy + x * s + y * c)); C.push(col.r, col.g, col.b); } }   // map north = local -z
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide })); m.name = 'boats'; m.userData.offGround = true;   // afloat: never a ground part (settle.js, terrain_check.py)
  g.add(m); return g;
}
