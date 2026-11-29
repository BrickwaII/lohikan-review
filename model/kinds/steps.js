// Outdoor object kind 'steps' (used by EXTRAS entries with type: 'steps').
import * as THREE from 'three';

export function steps(e) {   // flagstone steps down along local +x by e.drop over e.len (origin = mid-height); low stone walls flank the bottom end (Henry: the stonework)
    // Optional (T009): e.landing = depth (m) of a flat flagstone landing at the top (-x) end, as wide as the stair plus its walls;
    // e.cheeks = stone side walls with flagstone caps running the whole flight, caps level with the top (replace the bottom blocks).
    /* Photo s17 real 360 (Lower Office lawn): the stair top is a flagstone landing; the flight drops to the road between two
       fieldstone cheek walls capped with flagstones, their caps level with the lawn all the way down to the road. */
    const g0 = new THREE.Group(); const fl = new THREE.MeshStandardMaterial({ color: 0x9b958a, roughness: 0.95 }), sw = new THREE.MeshStandardMaterial({ color: 0x7d7468, roughness: 1 });
    const D = e.drop, n = Math.max(2, Math.round(D / 0.17)), W = e.w || 2.4, Ld = e.landing || 0, L = e.len - Ld, x0 = -e.len / 2 + Ld, CW = 0.5;
    const flag = (x, y, z, sx, sz, k) => { const fs = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.02, sz), new THREE.MeshStandardMaterial({ color: [0xa7a196, 0x928b80, 0xb0aa9f][k % 3], roughness: 0.95 })); fs.position.set(x, y, z); g0.add(fs); };
    for (let k = 0; k < n; k++) { const top = D / 2 - k * D / n, h = top + D / 2 + 0.3; const t = new THREE.Mesh(new THREE.BoxGeometry(L / n + 0.02, h, W), fl); t.position.set(x0 + (k + 0.5) * L / n, top - h / 2, 0); g0.add(t);
      for (let j = 0; j < 3; j++) flag(x0 + (k + 0.5) * L / n, top + 0.01, -W / 3 + j * W / 3, L / n - 0.06, W / 3 - 0.06, k + j); }
    if (Ld > 0) { const LW = W + 2 * CW, h = D + 0.3, s = new THREE.Mesh(new THREE.BoxGeometry(Ld, h, LW), fl); s.position.set(-e.len / 2 + Ld / 2, D / 2 - h / 2, 0); g0.add(s);
      const nx = Math.max(1, Math.round(Ld / 0.65)), nz = Math.max(1, Math.round(LW / 0.65));
      for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) flag(-e.len / 2 + (a + 0.5) * Ld / nx, D / 2 + 0.01, -LW / 2 + (b + 0.5) * LW / nz, Ld / nx - 0.05, LW / nz - 0.05, a + 2 * b); }
    if (e.cheeks) { for (const sz of [-1, 1]) { const h = D + 0.63, w = new THREE.Mesh(new THREE.BoxGeometry(L, h, CW), sw); w.position.set(x0 + L / 2, D / 2 + 0.03 - h / 2, sz * (W / 2 + CW / 2)); g0.add(w);
        const nc = Math.max(1, Math.round(L / 0.65)); for (let c = 0; c < nc; c++) flag(x0 + (c + 0.5) * L / nc, D / 2 + 0.04, sz * (W / 2 + CW / 2), L / nc - 0.04, CW + 0.04, c + (sz > 0 ? 1 : 0)); } }
    else for (const sz of [-1, 1]) for (let j = 0; j < 3; j++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55 + (j % 2) * 0.08, 0.5), sw); st.position.set(e.len / 2 - 0.25 - j * 0.48, -D / 2 + 0.25, sz * (W / 2 + 0.28)); g0.add(st); }
    return g0; }
