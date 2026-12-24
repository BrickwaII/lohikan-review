// What stops and carries the walker in the Sports Center + Circus (T091): plain boxes that are never drawn, plus the door leaves.
// Part of the Sports Center + Circus zone; index.js puts it on root.userData.walkSolids, the viewer adds the meshes to its walk colliders. Read ./NOTES.md first.
/* Henry (Dec 11): "a realistic journey through the camp, instead of just drifting through walls." The walker tests ~350 plain boxes (core/walkboxes.js) here, not the ~2,400 drawn parts or
   the Blender files. Boxes are one-sided: from outside they stop you, someone dropped inside a wall can walk out. Every gap below is a door (data.js) or an opening that is
   really open: barn doorway (Ghost IMG_8261 / 8308), canteen gaps, circus walk-through and west bay, NE corner, bottom of the east wall, south aisle (Henry, NOTES.md). */
import { walkBoxes } from '../../core/walkboxes.js';
import { SC_DOORS, CIRCUS_DOORS } from './data.js';
import { SHED } from './front.js';

const TALL = 4;   // walls end above the 3 m a dropped walker is looked for from, so nobody lands on a wall
export function walkSolids(root, k) {
  const { S, cx0, cx1, H, NH, SOUTH_OPEN_X, NORTH_OPEN_X, POSTS, furniture } = k, X0 = S.westX0;
  const door = id => { const d = SC_DOORS.find(q => q.id === id), c = d.front[1] === 'x' ? d.z : d.x; return [c - d.w / 2, c + d.w / 2]; }, star = id => { const d = CIRCUS_DOORS.find(q => q.id === id); return [d.x - d.width / 2, d.x + d.width / 2]; };
  const walls = [], floors = [], box = (...b) => b;
  const split = (a, b, gaps) => { const o = []; let s = a; for (const [p, q] of gaps.sort((u, v) => u[0] - v[0])) { if (p > s) o.push([s, p]); s = q; } if (b > s) o.push([s, b]); return o; };
  const wx = (x0, x1, z0, z1, gaps = [], h = TALL) => { for (const [a, b] of split(x0, x1, gaps)) walls.push(box(a, b, 0, h, z0, z1)); };   // a wall running east-west
  const wz = (z0, z1, x0, x1, gaps = [], h = TALL) => { for (const [a, b] of split(z0, z1, gaps)) walls.push(box(x0, x1, 0, h, a, b)); };   // a wall running north-south
  const post = (x, z, w = 0.25) => walls.push(box(x - w / 2, x + w / 2, 0, TALL, z - w / 2, z + w / 2));

  // ---- hall: outside walls, gym partition, canteen
  const GZ = -10.5, CZ = 11.6, RZ = 15.2, E0 = 9.66, E1 = cx0 + 0.13;
  wx(X0, cx0, H - 0.17, H + 0.05); wx(X0, NORTH_OPEN_X, -H - 0.05, -H + 0.17);
  wz(-H, H, X0 - 0.12, X0 + 0.3, [door('gym-west'), door('canteen-west'), [-1.5, 1.5]]); for (const s of [-1, 1]) wz(Math.min(s * 1.5, s * 4), Math.max(s * 1.5, s * 4), X0 - 0.23, X0);   // + the two barn doors, slid open
  wx(X0, cx0, GZ - 0.08, GZ + 0.11, [door('gym-court')]);
  wx(X0, E0, CZ - 0.08, CZ + 0.08, [[-24.9, -23.1], [-4.9, -3.1]], 1.26);   // the 4 ft wall between court and canteen, two walk-through gaps
  wx(-15, E0, RZ - 0.05, RZ + 0.05, [door('canteen-room'), door('women'), door('men')]); for (const x of [-15, 0.3, 7]) wz(RZ, H, x - 0.04, x + 0.04);
  for (const z of [H - 2.15, CZ + 2]) for (let x = X0 + 1.45; x < (z > 16 ? -15.5 : 6.7); x += 4.8) post(x, z, 0.15);   // canteen.js: posts of the booth rows
  // ---- wall shared with the circus: open framing with knee walls and one walk-through in the nave, closed in the aisles
  wz(-H, -NH + 0.3, E0, E1, [door('gym-circus')]); wz(NH - 0.3, H, E0, E1);
  { const Z = POSTS.west.at.map(a => -NH + 0.3 + a * (2 * NH - 0.6)); Z.forEach((z, i) => { walls.push(box(cx0 - 0.03, cx0 + 0.27, 0, TALL, z - 0.15, z + 0.15)); if (i < Z.length - 1 && i !== 2) wz(z, Z[i + 1], cx0 - 0.08, cx0 + 0.08, [], 1.05); }); }
  // ---- circus nave: the closed bays, all posts, the two blue diagonals that stand in open bays
  { const N = POSTS[-1], P = POSTS[1]; wx(N[1], N[8], -NH - 0.03, -NH + 0.03); wx(P[1], cx1, NH - 0.03, NH + 0.03, [star('backstage'), star('shed')]);
    for (const x of N) post(x, -NH + 0.18, 0.28); for (const x of P) post(x, NH - 0.18, 0.28); for (const z of POSTS.east.z) post(cx1 - 0.25, z, 0.4);
    for (const [i, dir] of [[8, -1], [13, 1]]) { const xb = i === 13 ? cx1 : N[i + 1], b = xb - N[i]; for (let y = 0; y < 2.4; y += 0.4) { const x = dir > 0 ? N[i] + b * (y + 0.2) / 6 : xb - b * (y + 0.2) / 6; walls.push(box(x - 0.2, x + 0.2, y, y + 0.4, -NH + 0.11, -NH + 0.25)); } } }
  for (const [x, z] of [[25.85, -0.02], [13.6, -3.2], [13.5, -7.9], [35.7, -3.5], [36, -8.25]]) post(x, z, 0.16);   // the steel posts of the trapeze net (circus-trapeze.js)
  wz(NH - 0.3, H, cx1 - 0.05, cx1 + 0.05);   // the east wall reaches the floor only in the south aisle
  // ---- aisles: dance studio, backstage, weight room, shed, posts of the open stretches
  { const x0 = 18.5, x1 = 29.5; wx(x0, x1, -NH - 0.33, -NH - 0.05); for (const [x, id] of [[x0, 'dance-west'], [x1, 'dance-east']]) wz(-H, -NH, x - 0.05, x + 0.05, [door(id)]); }
  wx(SOUTH_OPEN_X, cx1, NH + 0.25, NH + 0.35, [star('backstage'), star('shed')]); wx(SOUTH_OPEN_X, cx1, H - 0.08, H + 0.1, [door('weight-room')]); for (const x of [SOUTH_OPEN_X, cx1 - 11, cx1 - 4.6]) wz(NH + 0.3, H, x - 0.04, x + 0.04);
  for (const id of ['backstage', 'shed']) for (const [x, s] of star(id).map((v, i) => [v, i ? 1 : -1])) wz(NH, NH + 0.3, Math.min(x, x + s * 0.04), Math.max(x, x + s * 0.04));   // sides of the two passages
  for (let i = 0; i <= 5; i++) post(NORTH_OPEN_X + i * (cx1 - 0.2 - NORTH_OPEN_X) / 5, -H); for (const z of [-H + 0.3, -15.6]) post(cx1 - 0.2, z, 0.3); for (let x = cx0 + 0.2; x < SOUTH_OPEN_X; x += 3.2) post(x, H - 0.12);
  { const [mx, my] = SHED.map, x = mx - 1761.4, z = 1610.6 - my; walls.push(box(x - SHED.w / 2, x + SHED.w / 2, -1, TALL, z - SHED.d, z)); }   /* Henry (Dec 23, T189): the little shed at the sand court (front.js) */
  // ---- floor: the slab, the walk at the west end; a half step round both (the ground lies 0.4-0.6 m lower)
  floors.push(box(X0 - 0.05, cx1 + 0.2, -1.6, 0.02, -H - 0.2, H + 0.2), box(X0 - 2.6, X0, -0.47, 0.03, -H - 0.3, H + 0.3), box(X0 - 3.0, cx1 + 0.6, -1.6, -0.24, -H - 0.7, H + 0.7));

  /* Furniture (second step of T091): the drawn boxes of tables, booths, counters, machines, gym equipment and racks stop the walker too, as upright blocks
     (the walker steps over anything lower than 0.45 m). */
  const things = []; for (const m of furniture || []) { if (!m.isMesh || !m.visible || !/^(Box|Cylinder)Geometry$/.test(m.geometry.type)) continue; m.updateMatrix(); if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    const { min, max } = m.geometry.boundingBox.clone().applyMatrix4(m.matrix); if (min.y > 1 || max.y < 0.46 || (min.x > 11 && Math.abs((min.z + max.z) / 2) < NH)) continue;
    if (m.geometry.type[0] === 'C' && (max.y - min.y < 0.8 || max.x - min.x > 0.3 || max.z - min.z > 0.3)) continue;   // of the round parts only the uprights of the gym bars
    things.push(box(min.x, max.x, 0, TALL, min.z, max.z)); }

  root.updateMatrixWorld(true); const out = [walkBoxes('sc-floor', floors, root.matrixWorld), walkBoxes('sc-walls', walls, root.matrixWorld), walkBoxes('sc-furniture', things, root.matrixWorld)];
  root.traverse(o => { if (o.isMesh && o.userData.doorLeaf) out.push(o); });
  return out;
}
