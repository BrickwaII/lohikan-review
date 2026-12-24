// Outdoor object kinds 'battingcage', 'bleacher' and 'fieldshelter' (T196): the permanent gear beside the sports fields.
/* Henry (Dec 23): "it would probably be good to prioritize the use of blender to update the models to be more realistic." The detailed objects are
   Blender files (assets/sports-gear); these few plain shapes, in the same frame and size, are what you see from far away or if a file cannot load. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE } from '../core/materials.js';

const box = (w, h, d, x, y, z, rx = 0) => new THREE.BoxGeometry(w, h, d).rotateX(rx).translate(x, y, z);
const add = (g, geos, color, o = {}) => { const m = new THREE.Mesh(mergeGeometries(geos, false), new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o })); g.add(m); geos.forEach(q => q.dispose()); return m; };
const posts = (g, list, color) => { for (const q of list) add(g, [q], color); };   // one mesh per post: core/settle.js gives each its own footing down to the lawn (merged they would read as one big slab)

/* 360 s27 (four white pipe hoops, dark net) + 2019 LiDAR (hoops 4.1 m high, 21 m from the first to the last). Long side = local x. */
export function battingcage(e, g) {
  const L = e.len || 21, W = 3.7, H = 4.1, geos = [], feet = [];
  for (let i = 0; i < 4; i++) { const x = -L / 2 + L * i / 3; feet.push(box(0.08, H, 0.08, x, H / 2, -W / 2), box(0.08, H, 0.08, x, H / 2, W / 2)); geos.push(box(0.08, 0.08, W, x, H - 0.04, 0)); }
  posts(g, feet, PALETTE.paint.white); add(g, geos, PALETTE.paint.white).userData.offGround = true;
  const net = add(g, [box(L * 2 / 3, H - 0.2, W - 0.2, L / 6, H / 2, 0)], PALETTE.fence.vinyl, { transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }); net.userData.offGround = true; net.castShadow = false;
}
/* Photo 64b804e8fb (2012: dark green boards, diagonal braces), 8c2e05d480 (2010) + 2019 LiDAR (place, 1.8 m high). Sitters face local +x. */
export function bleacher(e, g) {
  const L = 4.2, geos = [], feet = [];
  for (const [x, y] of [[0.62, 0.45], [-0.08, 0.88], [-0.78, 1.31]]) geos.push(box(0.5, 0.05, L, x, y, 0));
  for (const y of [1.55, 1.74]) geos.push(box(0.05, 0.14, L, -0.96, y, 0));
  for (const z of [-1.85, 0, 1.85]) for (const [x, h] of [[0.82, 0.42], [0.12, 0.85], [-0.58, 1.28], [-1.02, 1.8]]) feet.push(box(0.09, h, 0.09, x, h / 2, z));
  posts(g, feet, 0x2c463a); add(g, geos, 0x2c463a).userData.offGround = true;
}
/* 360 s35 (open timber shelter, maroon metal roof) + 2019 LiDAR (7.2 x 5.9 m roof, eaves 2.3 m, ridge 3.85 m). Ridge along local x. */
export function fieldshelter(e, g) {
  const L = 7.2, W = 5.9, E = 2.3, R = 3.85, a = Math.atan2(R - E, W / 2), ln = Math.hypot(R - E, W / 2), geos = [];
  add(g, [box(L - 0.3, 0.3, W - 0.7, 0, 0.05, 0)], PALETTE.concrete);
  for (const x of [-3.15, 0, 3.15]) for (const z of [-2.3, 2.3]) geos.push(box(0.16, 2.4, 0.16, x, 1.3, z));
  posts(g, geos, PALETTE.wood.post);
  const r = add(g, [box(L, 0.08, ln, 0, (E + R) / 2, W / 4, a), box(L, 0.08, ln, 0, (E + R) / 2, -W / 4, -a)], 0x7a4a4a); r.userData.offGround = true;
}
