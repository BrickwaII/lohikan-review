// Outdoor object kind 'benches' (used by EXTRAS entries with type: 'benches').
import * as THREE from 'three';
import { PALETTE } from '../core/materials.js';

export function benches(e) {   // park benches (red slats, pale legs) at map offsets [dx, dy, facingDeg (compass bearing the sitter looks toward), optional dz = that bench's ground height above the entry's map point, for a sloped lawn]
    if (e.style === 'plank') return benches_plank(e);   // T032: grey plank benches (waterfront lawn)
    if (e.style === 'plazarow') return benches_plazarow(e);   // T115e: Zeiger Plaza rows of long white tables with wooden benches (s13)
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

/* Henry (Nov 25, LOCKED): Zeiger Plaza outside the Dining Hall has rows of benches. T115e, drone 360 s13 (2025): each row is a line of
   white-topped folding tables (~2.44 m sections, a small gap between them, thin metal legs near each end) with loose natural-wood benches
   (~2.4 m pieces, seat ~0.45 m) along the side the sitter sits on. e.list rows: [dx, dy, face, dz, len, bench] (face = compass bearing the
   sitter looks toward, i.e. across the table; dz = row height above the entry's map point when there is no terrain; len = row length;
   bench false = table only). Each table section stands on the ground by itself like the real folding tables: in the viewer the underframe
   hook (core/settle.js runUnderframe) sets every section on the terrain under its four corners, tilted with the lawn like a real folding
   table (a first try lifted them level to the highest corner: the viewer's lawn is steep and bumpy here, so the low legs became 1 m stilts). */
export function benches_plazarow(e) {
    const g0 = new THREE.Group(), white = new THREE.MeshStandardMaterial({ color: PALETTE.paint.white, roughness: 0.6 }),
      leg = new THREE.MeshStandardMaterial({ color: PALETTE.steel, roughness: 0.5, metalness: 0.3 }), wood = new THREE.MeshStandardMaterial({ color: PALETTE.wood.natural, roughness: 0.85 });
    const box = (b, M, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M); m.position.set(x, y, z); b.add(m); return m; };
    const SEC = 2.44, TW = 0.76, TH = 0.74, secs = [];
    for (const [dx, dy, face, dz = 0, len = 12, bench = true] of e.list) { const a = -THREE.MathUtils.degToRad(face), ca = Math.cos(a), sa = Math.sin(a);
      const n = Math.max(1, Math.round(len / SEC)), s = len / n;
      for (let k = 0; k < n; k++) { const cx = -len / 2 + s * (k + 0.5), b = new THREE.Group();
        b.position.set(dx + cx * ca, dz, -dy - cx * sa); b.rotation.y = a; b.userData.ground = true; b.userData.halfLen = s / 2;
        box(b, white, s - 0.04, 0.05, TW, 0, TH, 0);   // table top section
        for (const lx of [-s / 2 + 0.25, s / 2 - 0.25]) for (const lz of [-0.3, 0.3]) box(b, leg, 0.04, TH - 0.025, 0.04, lx, (TH - 0.025) / 2, lz);
        if (bench) { box(b, wood, s - 0.1, 0.05, 0.28, 0, 0.45, 0.62);   // bench on the sitter's side (local +z = behind the sitter)
          for (const lx of [-s / 2 + 0.2, s / 2 - 0.2]) box(b, wood, 0.06, 0.425, 0.24, lx, 0.2125, 0.62); }
        g0.add(b); secs.push(b); } }
    g0.userData.underframe = gl => { for (const b of secs) { const h = b.userData.halfLen, a = b.rotation.y, ca = Math.cos(a), sa = Math.sin(a), Z0 = -0.38, Z1 = 0.76;
      const at = (lx, lz) => gl(b.position.x + lx * ca + lz * sa, b.position.z - lx * sa + lz * ca);
      const y00 = at(-h, Z0), y10 = at(h, Z0), y01 = at(-h, Z1), y11 = at(h, Z1), sx = (y10 + y11 - y00 - y01) / (4 * h), sz = (y01 + y11 - y00 - y10) / (2 * (Z1 - Z0));
      b.rotation.order = 'YXZ'; b.rotation.z = Math.atan(sx); b.rotation.x = -Math.atan(sz);   // a folding table stands on its four legs: it tilts with the lawn
      b.position.y = (y00 + y10 + y01 + y11) / 4 - sz * (Z0 + Z1) / 2; } };
    return g0; }
