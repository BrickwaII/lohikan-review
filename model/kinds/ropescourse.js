// Outdoor object kind 'ropescourse' (used by EXTRAS entries with type: 'ropescourse').
/* Henry (Dec 23, T157): "it would probably be good to prioritize the use of blender to update the models to be more realistic." The course is now four
   Blender parts (assets/ropes-course); this file is their light stand-in (shown until the file is there, and without glTF), built from the same measured
   layout (zones/activities/ropes-course.js). e.part = 'tower' | 'poles' | 'shed' | 'launch' | 'deck'. The old guess (9 m three-sided pillar, ring of six poles)
   is gone: the real 360s and the LiDAR show a square tower and seven poles at other places. The next note is from the old builder, for when holds are placed by formula again. */
/* Henry (Dec 10, physics check): holds were set at the corner radius, so most floated up to ~0.7 m off the three flat faces; now each sits on its face */
import * as THREE from 'three';
import { ROPES as L } from '../zones/activities/ropes-course.js';

export function ropescourse(e, g) {
  const boxes = new Map(), cyls = new Map(), q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const put = (m, c, mat) => (m.get(c) || m.set(c, []).get(c)).push(mat);
  const box = (c, x0, x1, y0, y1, z0, z1) => put(boxes, c, new THREE.Matrix4().compose(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), new THREE.Quaternion(), V(x1 - x0, y1 - y0, z1 - z0)));
  const turned = (c, p, yaw, l, h, w) => put(boxes, c, new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromAxisAngle(Y, yaw), V(l, h, w)));   // l along the yawed x
  const bar = (c, a, b, w, h) => { const d = b.clone().sub(a); put(boxes, c, new THREE.Matrix4().compose(a.clone().lerp(b, 0.5), q.clone().setFromUnitVectors(X, d.clone().normalize()), V(d.length(), h, w))); };
  const cyl = (c, a, b, r) => { const d = b.clone().sub(a); put(cyls, c, new THREE.Matrix4().compose(a.clone().lerp(b, 0.5), q.clone().setFromUnitVectors(Y, d.clone().normalize()), V(r, d.length(), r))); };
  const RED = 0x683e38, SCULPT = 0x685446, LOG = 0x9c8a68, GREY = 0x8e8e8e, WOOD = 0xa88e6a, STEEL = 0x46484c, SHINGLE = 0x68645e, SIDING = 0x42302a, BENCH = 0xaa3e30, CONC = 0x9e988c, ROPE = 0xcec4ac;   // same colours as assets/ropes-course/ropes.py
  if (e.part === 'tower') {
    const T = L.tower, H = T.half, D = T.deck, R = T.roof, a = (90 - T.front) * Math.PI / 180, loc = (x, y) => { const dx = x - T.at[0], dy = y - T.at[1]; return [dx * Math.cos(a) + dy * Math.sin(a), dx * Math.sin(a) - dy * Math.cos(a)]; };
    box(RED, H - 0.09, H, -0.35, D, -H, H); box(RED, -H, -H + 0.09, -0.35, D, -H, H); box(RED, -H, H, -0.35, D, H - 0.09, H); box(WOOD, -H, H, D - 0.06, D, -H, H); box(SHINGLE, -T.roofHalf, T.roofHalf, R - 0.2, R, -T.roofHalf - 0.04, T.roofHalf - 0.04);
    for (const [x, z, y0] of [[H - 0.02, -H - 0.12, -0.5], [-H + 0.02, -H - 0.12, -0.5], [H - 0.16, H - 0.16, D - 0.4], [-H + 0.16, H - 0.16, D - 0.4]]) cyl(GREY, V(x, y0, z), V(x, R - 0.16, z), 0.12);
    box(SCULPT, -0.95, 0.95, 4.7, 7.5, H, H + 0.45); box(SCULPT, -0.15, 1.12, -0.35, 2.7, H, H + 0.45); box(SCULPT, -H - 0.3, -H, 1.8, 4.6, -1.1, 0.9); box(SCULPT, -H - 0.45, -H, 6.5, 7.8, -1.1, 0); box(SCULPT, H, H + 0.4, -0.35, 2.5, -0.17, 1.1); box(RED, H, H + 0.36, 6.75, 7.6, 0.48, 1.14); box(RED, H, H + 0.36, 6.32, 7.12, -1.04, -0.54);
    for (const z of [-0.72, 0.62]) box(WOOD, -H - 0.85, -H, D - 0.02, D + 0.04, z - 0.38, z + 0.38);
    const g0 = T.ground; { const [x, z] = loc(L.belay[0], L.belay[1]), y = L.belay[2] - g0; cyl(CONC, V(x, y - 0.2, z), V(x, y + 0.75, z), 0.3); }
    for (const [p, r] of L.edging) { const [x0, z0] = loc(p[0], p[1]), [x1, z1] = loc(r[0], r[1]); cyl(GREY, V(x0, p[2] - g0 + 0.03, z0), V(x1, r[2] - g0 + 0.02, z1), 0.08); }
    for (const [mx, my, hd, bg] of L.benches) { const [x, z] = loc(mx, my), t = (hd - T.front) * Math.PI / 180, y = bg - g0, at = (f, l) => [x + f * Math.cos(t) - l * Math.sin(t), z + f * Math.sin(t) + l * Math.cos(t)];
      { const [u, w] = at(0.05, 0); turned(LOG, V(u, y + 0.44, w), -t, 0.42, 0.035, 1.84); } { const [u, w] = at(-0.25, 0); turned(BENCH, V(u, y + 0.68, w), -t, 0.04, 0.32, 1.84); } for (const l of [-0.72, 0.72]) { const [u, w] = at(0, l); { const y0 = Math.max(-0.58, y - 0.06); turned(CONC, V(u, (y0 + y + 0.42) / 2, w), -t, 0.4, y + 0.42 - y0, 0.09); } } }
  } else if (e.part === 'poles') {
    const O = L.poles.P2.at, G = L.poles.P2.ground, pos = n => { const p = n === 'TOWER' ? L.tower.at : L.poles[n].at; return [p[0] - O[0], O[1] - p[1]]; }, dir = (a, b) => { const p = pos(a), r = pos(b), n = Math.hypot(r[0] - p[0], r[1] - p[1]); return [(r[0] - p[0]) / n, (r[1] - p[1]) / n]; }, at = (n, z) => { const p = pos(n); return V(p[0], z - G, p[1]); };
    for (const [n, p] of Object.entries(L.poles)) cyl(LOG, at(n, G - 0.5), at(n, p.top), p.r * 0.92);
    for (const p of L.platforms) { const d = dir(p.pole, p.toward), c = at(p.pole, p.z - 0.04); c.x += d[0] * p.off; c.z += d[1] * p.off; turned(WOOD, c, -Math.atan2(d[1], d[0]), p.l, 0.08, p.w); }
    for (const [a, za, b, zb, r] of [['P1', 493.62, 'P7', 493.72, 0.02], ['P1', 496.75, 'P7', 497, 0.012], ['P1', 499.9, 'P7', 500.2, 0.012], ['P3', 499.3, 'P4', 499.6, 0.012], ['P3', 494.18, 'P4', 494.05, 0.012], ['P3', 499.4, 'P7', 500.4, 0.012], ['P4', 502.1, 'P5', 502.1, 0.012], ['P5', 501.9, 'P6', 501.9, 0.012], ['P7', 500.4, 'TOWER', 500.3, 0.012]]) cyl(STEEL, at(a, za), at(b, zb), r);
    const row = (a, za, b, zb, n, t0, dt, l, w, along, hang) => { const d = dir(a, b), yaw = -Math.atan2(d[1], d[0]) + (along ? 0 : Math.PI / 2), p = at(a, za), r = at(b, zb); for (let i = 0; i < n; i++) { const c = p.clone().lerp(r, t0 + i * dt); turned(WOOD, c, yaw, l, 0.05, w); if (hang) cyl(ROPE, c, V(c.x, hang - G, c.z), 0.012); } };
    row('P1', 493.55, 'P7', 493.65, 8, 0.14, 0.1, 0.6, 0.5, false); row('P3', 496.4, 'P4', 496.6, 4, 0.22, 0.188, 1.3, 0.14, true, 499.5); row('P7', 496.9, 'TOWER', 497.9, 13, 0.13, 0.058, 0.72, 0.1, false, 500.4);
    for (const [t, y] of [[0.3, 496.1], [0.6, 495.6], [0.4, 494.25], [0.55, 493], [0.36, 491.9]]) { const d = dir('P5', 'P6'), p = at('P5', y).lerp(at('P6', y), t); turned(WOOD, p, -Math.atan2(d[1], d[0]), 1.3, 0.09, 0.09); cyl(ROPE, p, V(p.x, 501.9 - G, p.z), 0.012); }
    { const p = V(1498 - O[0], 0, O[1] - 1976.25); for (const s of [-0.17, 0.17]) cyl(ROPE, V(p.x + s, 0.5, p.z), V(p.x + s, 497 - G, p.z), 0.02); }
  } else if (e.part === 'shed') {
    const S = L.shed, g0 = S.ground, R = S.roof, xb = S.x0 + 0.35, [zw, ze] = S.wall, fl = S.floor - g0, xm = (S.x0 + S.x1) / 2;
    for (let i = 0; i < R.length - 1; i++) { const [za, ya] = R[i], [zb, yb] = R[i + 1], n = Math.hypot(zb - za, yb - ya); put(boxes, SHINGLE, new THREE.Matrix4().compose(V(xm, (ya + yb) / 2 - g0 - 0.06, (za + zb) / 2), new THREE.Quaternion().setFromAxisAngle(X, -Math.atan2(yb - ya, zb - za)), V(S.x1 - S.x0, 0.12, n))); }
    box(SIDING, xb, S.end, -0.55, R[3][1] - g0 - 0.15, zw, ze); box(GREY, xb, S.end - 0.1, -0.55, fl, S.porch, zw); for (let i = 0; i < 4; i++) { const x = xb + 0.06 + i * (S.end - 0.2 - xb) / 3; box(SIDING, x - 0.05, x + 0.05, fl, R[0][1] - g0 - 0.1, S.porch + 0.01, S.porch + 0.11); }
  } else if (e.part === 'launch') {
    const Q = L.launch, g0 = Q.ground, a = Q.lane * Math.PI / 180, dx = Math.sin(a), dz = -Math.cos(a);
    for (const k of ['upper', 'lower']) { const d = Q[k], x = d.c[0] - Q.at[0], z = Q.at[1] - d.c[1], y = d.z - g0; turned(GREY, V(x, y - 0.05, z), -Math.atan2(dz, dx), d.l, 0.1, d.w);
      for (const i of [-1, 1]) for (const j of [-1, 1]) { const u = i * (d.l / 2 - 0.12), v = j * (d.w / 2 - 0.12), px = x + dx * u - dz * v, pz = z + dz * u + dx * v; cyl(LOG, V(px, -0.55, pz), V(px, k === 'lower' ? d.rail - g0 : y - 0.05, pz), 0.11); } }
  } else if (e.part === 'deck') {   // one low platform of the lane, in its own frame (map point = its middle)
    const d = L.decks[0]; box(GREY, -d.s / 2, d.s / 2, -0.4, d.h, -d.s / 2, d.s / 2);
  }
  const add = (m, geo, off) => { for (const [c, list] of m) { const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.88 }), list.length); list.forEach((x, i) => im.setMatrixAt(i, x)); im.instanceMatrix.needsUpdate = true; if (off && off.includes(c)) im.userData.offGround = true; g.add(im); } };
  add(boxes, new THREE.BoxGeometry(1, 1, 1), e.part === 'tower' ? [LOG, BENCH] : null);   // seats and backs of benches that stand lower than the tower: carried by their legs
  add(cyls, new THREE.CylinderGeometry(1, 1, 1, 7));
}
