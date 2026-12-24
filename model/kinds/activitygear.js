// Outdoor object kind 'activitygear' (T198): light stand-in of assets/activity-gear (Blender), shown until the file is there and used by the Node checks.
/* Henry (Dec 23): "it would probably be good to prioritize the use of blender to update the models to be more realistic." e.part = 'archery' | 'paintball';
   the places come from zones/activities/gear-layout.js (written by assets/activity-gear/layout.py; real 360 s25, NAIP 2019 + 2022, 2019 LiDAR).
   Everything is one mesh with vertex colours; it stands on the terrain part by part (heights in the layout), so it is not settled as a whole. */
import * as THREE from 'three';
import { ARCHERY_GEAR, PAINTBALL_GEAR } from '../zones/activities/gear-layout.js';

export function activitygear(e, g) {
  const pos = [], nor = [], col = [], V = (x, y, z) => new THREE.Vector3(x, y, z), up = V(0, 1, 0), c3 = new THREE.Color(), n3 = new THREE.Matrix3(), v = V(0, 0, 0);
  const add = (geo, m, hex) => { const q = geo.index ? geo.toNonIndexed() : geo, P = q.attributes.position, N = q.attributes.normal; c3.set(hex); n3.getNormalMatrix(m);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); col.push(c3.r, c3.g, c3.b); } };
  const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 8), W = p => V(p[0], p[2], -p[1]);   // Blender axes -> web axes
  const wall = (a, b, y0, y1, t, hex) => { const d = V(b.x - a.x, 0, b.z - a.z), L = d.length(); add(BOX, new THREE.Matrix4().compose(V((a.x + b.x) / 2, (y0 + y1) / 2, (a.z + b.z) / 2), new THREE.Quaternion().setFromAxisAngle(up, -Math.atan2(d.z, d.x)), V(L, y1 - y0, t)), hex); };
  const rod = (a, b, r, hex) => { const d = b.clone().sub(a); add(CYL, new THREE.Matrix4().compose(a.clone().lerp(b, 0.5), new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize()), V(r, d.length(), r)), hex); };
  if (e.part === 'archery') {
    const A = ARCHERY_GEAR, P = A.posts.map(W);
    P.forEach((p, i) => { rod(V(p.x, p.y - 0.3, p.z), V(p.x, A.posts[i][3], p.z), 0.08, 0x96928a); if (i) rod(V(P[i - 1].x, A.posts[i - 1][4], P[i - 1].z), V(p.x, A.posts[i][4], p.z), 0.035, 0x5c3a30); });
    const C = A.curtain.map(W); C.forEach((p, i) => { if (i) wall(C[i - 1], p, Math.min(C[i - 1].y, p.y), A.posts[1][4] - 0.2, 0.04, 0xcac6b4); });
    const along = P[3].clone().sub(P[0]).setY(0).normalize(), front = V(along.z, 0, -along.x); if (front.x > 0) front.negate();
    for (const t of A.targets) { const p = W(t), o = p.clone().setY(p.y + 0.98); [[0.61, 0xeeeeea, 0], [0.44, 0x3e76b2, 0.01], [0.22, 0xd0424a, 0.02], [0.11, 0xecce54, 0.03]].forEach(([r, h, k]) => rod(o.clone().addScaledVector(front, -0.15), o.clone().addScaledVector(front, k), r, h)); rod(p.clone().setY(p.y - 0.1), p.clone().setY(p.y + 0.4), 0.06, 0xb08a56); }
    for (const r of A.ropes) { const T = r.map(W); T.forEach((p, i) => { const q = p.clone().setY(p.y + 0.9); rod(p.clone().setY(p.y - 0.15), q, 0.02, 0x807a70); if (i) rod(T[i - 1].clone().setY(T[i - 1].y + 0.85), p.clone().setY(p.y + 0.85), 0.011, 0xe8e4d6); }); }
    const F = A.fence.map(W); F.forEach((p, i) => { rod(p.clone().setY(p.y - 0.4), p.clone().setY(p.y + 1.24), 0.08, 0x96928a); if (i) for (const h of [0.57, 1.0]) rod(F[i - 1].clone().setY(F[i - 1].y + h), p.clone().setY(p.y + h), 0.065, 0x9e998f); });
  } else {
    const B = PAINTBALL_GEAR;
    for (const [x, y, z, k, deg] of B.bales) { const p = V(x, z, -y), a = deg * Math.PI / 180, d = V(Math.cos(a), 0, -Math.sin(a)), s = V(d.z, 0, -d.x), white = 0xe4e4de;
      const lie = o => rod(o.clone().addScaledVector(d, -0.6).setY(o.y + 0.55), o.clone().addScaledVector(d, 0.6).setY(o.y + 0.55), 0.6, white), up1 = o => rod(o.clone().setY(o.y - 0.05), o.clone().setY(o.y + 1.15), 0.62, white);
      if (k === 'sag') rod(p.clone().setY(p.y - 0.1), p.clone().setY(p.y + 0.6), 0.8, 0xd2c8b8); else if (k === 'end') up1(p); else if (k === 'side') lie(p); else { lie(p.clone().addScaledVector(s, 0.66)); (k === 'pair' ? up1 : lie)(p.clone().addScaledVector(s, -0.66)); if (k === 'trio') up1(p.clone().addScaledVector(d, 1.28)); } }
    for (const [a, b] of B.walls) { const p = W(a), q = W(b); wall(p, q, Math.min(p.y, q.y) - 0.1, Math.max(p.y, q.y) + 1.25, 0.06, 0x988c7e); }
    for (const [x, y, z, n] of B.tyres) rod(V(x, z - 0.05, -y), V(x, z + 0.22 * n, -y), 0.4, 0x2c2b2a);
    for (const [x, y, z, deg] of B.barrels) { const a = deg * Math.PI / 180, d = V(Math.cos(a), 0, -Math.sin(a)), o = V(x, z + 0.27, -y); rod(o.clone().addScaledVector(d, -0.45), o.clone().addScaledVector(d, 0.45), 0.29, 0x2c5c8a); }
  }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })); m.name = e.part + ' gear'; m.userData.offGround = true;   // each piece carries its own ground height
  g.add(m); return g;
}
