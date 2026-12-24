// Outdoor object kind 'ropeswing' (used by EXTRAS entries with type: 'ropeswing').
import * as THREE from 'three';

export function ropeswing(e, g) {   /* lakeside rope swing: two tall leaning timber poles along local z with a crossbar, a hanging rope with a knot/bar, and a small wooden launch platform on the shore side (-x); local +x faces the water */
    if (e.frame) return swingFrame(e, g);
    const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }), wood = M(0x6b5a44), H = e.h || 8, S = (e.span || 5) / 2;
    for (const sz of [-1, 1]) { const L = Math.hypot(H, 0.5); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, L, 8), wood); p.position.set(0, H / 2, sz * (S + 0.25)); p.rotation.x = sz * Math.atan2(0.5, H); g.add(p); }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2 * S + 0.6, 8), wood); bar.rotation.x = Math.PI / 2; bar.position.set(0, H - 0.1, 0); g.add(bar);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, H - 2.2, 5), M(0xd8cfb4)); rope.position.set(0.6, H - 0.1 - (H - 2.2) / 2, 0); rope.rotation.z = Math.atan2(0.6, H - 2.2); g.add(rope);
    const knot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.6), M(0x8a7a5a)); knot.position.set(1.2, 2.1, 0); g.add(knot);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 1.6), M(0x7a6448)); deck.position.set(-0.4, 0.55, 0); g.add(deck);
    for (const [dx, dz] of [[-1, -0.7], [-1, 0.7], [0.2, -0.7], [0.2, 0.7]]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.6, 0.12), wood); lg.position.set(dx + 0.05, 0.25, dz); g.add(lg); }
  }

/* T096b (Dec 23): the swing as measured. e.frame = { feet, tops, deck, table } in the entry's own frame ([x to the lake, height, z]): the 2019 LiDAR has the two
   legs leaning out over the lake and the bar 8.7 m up. Light stand-in of assets/rope-swing (Blender, same numbers in its spec.json). */
function swingFrame(e, g) {
  const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }), wood = M(0x7e7466), V = p => new THREE.Vector3(...p), F = e.frame;
  const pole = (a, b, r, m, n = 6) => { const d = b.clone().sub(a), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), n), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(o); };
  F.feet.forEach((f, i) => { const a = V(f), b = V(F.tops[i]); pole(a.clone().lerp(b, -0.05), a.clone().lerp(b, 1.07), 0.14, wood); });
  const [a, b] = F.tops.map(V), mid = a.clone().lerp(b, 0.5); pole(a.clone().lerp(b, -0.15), a.clone().lerp(b, 1.15), 0.11, M(0xa8a49c)); pole(mid, new THREE.Vector3(mid.x, 0.9, mid.z), 0.025, M(0xc4ba96), 4);
  const box = ([x0, z0, x1, z1, lo, hi], m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, hi - lo, z1 - z0), m); o.position.set((x0 + x1) / 2, (lo + hi) / 2, (z0 + z1) / 2); g.add(o); };
  box(F.deck, wood); box(F.table, M(0xaaa69c)); return g;
}
