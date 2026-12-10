// Outdoor object kind 'benches' (used by EXTRAS entries with type: 'benches').
import * as THREE from 'three';
import { PALETTE } from '../core/materials.js';

export function benches(e) {   // park benches (red slats, pale legs) at map offsets [dx, dy, facingDeg (compass bearing the sitter looks toward), optional dz = that bench's ground height above the entry's map point, for a sloped lawn]
    if (e.style === 'plank') return benches_plank(e);   // T032: grey plank benches (waterfront lawn)
    const g0 = new THREE.Group(); const red = new THREE.MeshStandardMaterial({ color: 0xb24a3c, roughness: 0.8 }), leg = new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.8 });
    for (const [dx, dy, face, dz = 0] of e.list) { const b = new THREE.Group(); b.position.set(dx, dz, -dy); b.rotation.y = -THREE.MathUtils.degToRad(face); b.userData.ground = true;   // Henry (Dec 10, physics): each bench stands on its own ground (core/settle.js)
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.45), red); seat.position.set(0, 0.45, 0); b.add(seat);
      const bk = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, 0.05), red); bk.position.set(0, 0.75, 0.22); bk.rotation.x = 0.15; b.add(bk);
      for (const lx of [-0.8, 0.8]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.5), leg); l.position.set(lx, 0.22, 0.02); b.add(l); }
      g0.add(b); }
    return g0; }

/* Photo 83df5276d3 (2015), T032: the benches on the waterfront lawn are plain grey weathered wood: two thick seat planks, a two-plank
   back on tall posts and square post legs, about 2.4 m long. Same e.list format as above. */
export function benches_plank(e) {
    const g0 = new THREE.Group(), M = new THREE.MeshStandardMaterial({ color: PALETTE.wood.weathered, roughness: 0.9 }), L = e.len || 2.4;
    const box = (b, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M); m.position.set(x, y, z); b.add(m); };
    for (const [dx, dy, face, dz = 0] of e.list) { const b = new THREE.Group(); b.position.set(dx, dz, -dy); b.rotation.y = -THREE.MathUtils.degToRad(face); b.userData.ground = true;   // Henry (Dec 10, physics): each bench stands on its own ground (core/settle.js)
      for (const sz of [-0.12, 0.12]) box(b, L, 0.07, 0.22, 0, 0.45, sz);   // seat planks
      for (const by of [0.66, 0.86]) box(b, L, 0.16, 0.05, 0, by, 0.27);    // back planks
      for (const lx of [-L / 2 + 0.25, L / 2 - 0.25]) { box(b, 0.12, 0.42, 0.12, lx, 0.21, -0.12); box(b, 0.12, 0.95, 0.12, lx, 0.47, 0.22); box(b, 0.1, 0.08, 0.55, lx, 0.38, 0.05); }
      g0.add(b); }
    return g0; }
