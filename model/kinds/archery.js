// Outdoor object kind 'archery' (used by EXTRAS entries with type: 'archery').
import * as THREE from 'three';
import { activitygear } from './activitygear.js';
import { PALETTE, sidingMaterial, paletteMaterial } from '../core/materials.js';   // Henry (Dec 13, T093): shed siding/trim from the camp palette

export function archery(e, g) {   // archery range along local +x: shooting line at -len/2, target board at +len/2 facing the shooters
    /* Henry (Dec 23): "prioritize the use of blender" (T198): e.part = 'range': the measured range of real 360 s25 (curtain, targets on easels, ropes, split-rail fence),
       Blender with a light stand-in; e.part = 'shed': only the shed, on its own ground. Without e.part: the old range below. */
    if (e.part === 'range') return activitygear({ ...e, part: 'archery' }, g);
    if (e.part !== 'shed') {
    const L = e.len || 20, M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide }), wd = M(0x6b5236);
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.7, 6.5), M(0xeeeeea)); board.position.set(L / 2, 1.05, 0); g.add(board);
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.0, 0.15), wd); p.position.set(L / 2 + 0.2, 1.0, sx * 3.1); g.add(p); }
    for (let k = 0; k < 4; k++) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c2 = cv.getContext('2d'); for (const [r, col] of [[64, '#f4f4f0'], [52, '#222'], [40, '#2b6cc4'], [28, '#d4302c'], [16, '#f2c12e']]) { c2.fillStyle = col; c2.beginPath(); c2.arc(64, 64, r, 0, 7); c2.fill(); }
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const t = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide })); t.rotation.y = -Math.PI / 2; t.position.set(L / 2 - 0.17, 1.15, -2.4 + k * 1.6); g.add(t); }
    for (let k = 0; k < 6; k++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), M(0x8a7a5a)); p.position.set(-L / 2, 0.45, -5 + k * 2); g.add(p); }
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 10, 4), M(0xe8e0c8)); rope.rotation.x = Math.PI / 2; rope.position.set(-L / 2, 0.85, 0); g.add(rope);
    for (const y of [0.5, 1.0]) { const r = new THREE.Mesh(new THREE.BoxGeometry(L, 0.09, 0.09), wd); r.position.set(0, y, 5.5); g.add(r); }
    for (let k = 0; k <= 8; k++) { const fp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 0.14), wd); fp.position.set(-L / 2 + k * L / 8, 0.57, 5.5); g.add(fp); }
    }
    /* Henry (Dec 11, T075, form Q9: "I don't think any of those buildings had foundations of concrete"): the shed stood at the range's
       centre height, ~1.1 m above the slope where it is, so it got a 1.1 m concrete footing. e.shed = [x, z, dz, door]: dz = the ground
       height at the shed above the range's map point, so the shed stands on its own ground (a sub-group marked userData.ground, see
       core/settle.js); door = '+x' (old default) or '+z' (real 360 s25: the white door faces the shooting line, roughly NNE). */
    if (e.shed) { const [sx, sz, sdz = 0, door = '+x'] = e.shed; const sg = new THREE.Group(); sg.position.set(sx, sdz, sz); sg.userData.ground = true; g.add(sg);
      /* Henry (Dec 13, T093, real 360 s25): the shed has a front gable over the door wall (not a pyramid roof): reddish-brown vertical boards,
         white corner boards and white fascia on the gable, a white door left of centre, notices on the wall right of the door, dark shingles,
         a green slatted bench along its right-hand side seen from the door (west in s25). Sizes read off s25 against the ~1.95 m door: ~2.3-2.4 m wide, eaves ~2.2 m,
         ridge ~2.75 m; depth not visible, kept at 2.4 m. The old box + pyramid is replaced (door = '+z' only; '+x' keeps the old side door). */
      const W2 = 1.2, D2 = 1.2, EH = 2.2, RH = 2.75, OV = 0.2, frontZ = door === '+z' ? 1 : 0;
      const sid = sidingMaterial('redbrown', 2.4, EH), white = paletteMaterial(PALETTE.trim.white), shingle = paletteMaterial(0x2e2c26);
      const sh = new THREE.Mesh(new THREE.BoxGeometry(2 * W2, EH, 2 * D2), sid); sh.position.set(0, EH / 2, 0); sg.add(sh);
      // gable ends: a triangular prism on top of the walls, ridge along z (over the door wall when door = '+z')
      const tri = new THREE.Shape([new THREE.Vector2(-W2, 0), new THREE.Vector2(W2, 0), new THREE.Vector2(0, RH - EH)]);
      const gab = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 2 * D2, bevelEnabled: false }), paletteMaterial(0x4e2f2c)); gab.position.set(0, EH, -D2); sg.add(gab);
      const ang = Math.atan2(RH - EH, W2), sl = (W2 + OV) / Math.cos(ang), T = 0.06;
      for (const sx of [-1, 1]) {   // roof slopes, overhanging OV at the eaves and the gable ends
        const r = new THREE.Mesh(new THREE.BoxGeometry(sl, T, 2 * D2 + 2 * OV), shingle); r.rotation.z = -sx * ang;
        r.position.set(sx * (W2 + OV) / 2, RH - (W2 + OV) / 2 * Math.tan(ang) + T / 2 / Math.cos(ang), 0); sg.add(r);
        for (const fz of [-1, 1]) { const fb = new THREE.Mesh(new THREE.BoxGeometry(sl, 0.16, 0.04), white); fb.rotation.z = -sx * ang; fb.position.set(r.position.x, r.position.y - 0.08, fz * (D2 + OV - 0.02)); sg.add(fb); }   // white fascia on the gables
        for (const cz of [-1, 1]) { const cb = new THREE.Mesh(new THREE.BoxGeometry(0.1, EH, 0.1), white); cb.position.set(sx * (W2 + 0.03), EH / 2, cz * (D2 + 0.03)); sg.add(cb); } }   // white corner boards
      if (frontZ) {
        const dr = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.95, 0.04), white); dr.position.set(-0.5, 0.98, D2 + 0.02); sg.add(dr);
        for (const [nx, ny, nw, nh, c] of [[0.35, 1.55, 0.36, 0.26, 0xf4f1e6], [0.33, 1.2, 0.2, 0.3, 0xc8343a], [0.33, 0.85, 0.24, 0.3, 0xf4f1e6], [0.75, 1.4, 0.18, 0.26, 0xf4f1e6], [0.75, 1.1, 0.16, 0.2, 0xf2e27a], [0.7, 0.85, 0.12, 0.17, 0xf4f1e6]]) {
          const n = new THREE.Mesh(new THREE.BoxGeometry(nw, nh, 0.01), paletteMaterial(c)); n.position.set(nx, ny, D2 + 0.006); sg.add(n); }   // notices on the door wall (s25)
        // bench along the right-hand side wall seen from the door (local +x, west in s25): green slats on two concrete ends
        const bm = paletteMaterial(0x2f4a36), cm = paletteMaterial(PALETTE.concrete);
        for (const bz of [-0.75, 0.75]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.1), cm); leg.position.set(W2 + 0.35, 0.21, bz); sg.add(leg); }
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 1.8), bm); seat.position.set(W2 + 0.35, 0.445, 0); sg.add(seat);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.4, 1.8), bm); back.position.set(W2 + 0.15, 0.7, 0); sg.add(back);
      } else { const dr = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.9), M(0xf2f0ea)); dr.position.set(1.21, 0.95, 0); dr.rotation.y = Math.PI / 2; sg.add(dr); } }

  }
