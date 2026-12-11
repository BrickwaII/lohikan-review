// Gymnastics room (walled off, north side): partition + murals, end walls, doors, windows, tumble track, mats, beams, bars.
// Part of the Sports Center + Circus zone; called in order by ./index.js. Read ./NOTES.md before changing.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

export function buildGymnastics(k) {
  const { mat, T, tex, holedWall, glassMat, quad, inn, H, ceilY, GZ, gx0, gx1, fl } = k;
    // ---- gymnastics room (walled off): partition to the ceiling, white ceiling, blue mats, rod floor, beams, bars ----
    { const ph = ceilY(GZ) - 0.05;
      const partTex = T(256, 256, (g, w, h) => { g.fillStyle = '#efe6c4'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9b73a'; g.fillRect(0, 0, w, h * 0.35); for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(120,90,40,.35)'; g.fillRect(x, 0, 3, h); } });
      /* Instagram 3855568119322750579 / 1248737213601453088 / 3728789413217285297: the hall side of the wall is covered with years of painted plywood cabin murals ('WANTED', years, logos), three rows high */
      { const mw = gx1 - gx0, rows = 4, ph2 = 1.55, cols = Math.round(mw / 2.45);   /* Henry: color war banners ~5 ft tall x 8 ft wide */
        const muralWall = T(2048, 384, (g, w, h) => { const pal = ['#d23b2f', '#f2c12e', '#2f6fd6', '#2e9e57', '#e8742a', '#8b3fbf', '#f4f1e6', '#1d1d1d', '#7fc6e8', '#c8a04a'];
          const cw = w / cols, rh = h / rows; let sd = 11; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
          const words = ['MADRID \'01', 'PARIS 2002', 'SYDNEY', 'OLYMPICS \'07', 'PATRIOTS', 'AZTECS', 'WIZARDS', 'MARTIANS', 'SUMMERFEST', 'KNIGHTS \'07', 'MONSOON', 'NEW ORLEANS', 'BARBARIANS', 'ROME', 'WANTED', 'SPARTANS', 'PIRATES', 'NINJAS'];
          for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = c * cw, y = r * rh; g.fillStyle = pal[(rr() * pal.length) | 0]; g.fillRect(x + 1, y + 1, cw - 2, rh - 2);
            g.fillStyle = pal[(rr() * pal.length) | 0]; if (rr() < 0.5) { g.beginPath(); g.arc(x + cw / 2, y + rh * 0.55, rh * 0.25, 0, 7); g.fill(); } else g.fillRect(x + cw * 0.15, y + rh * 0.35, cw * 0.7, rh * 0.4);
            if (rr() < 0.6) { g.fillStyle = rr() < 0.5 ? '#111' : '#fff'; g.font = `bold ${Math.round(rh * 0.16)}px sans-serif`; g.textAlign = 'center'; g.fillText(words[(rr() * words.length) | 0], x + cw / 2, y + rh * 0.24); } } });
        const mm = new THREE.Mesh(new THREE.PlaneGeometry(mw, rows * ph2), mat({ map: muralWall, emissive: 0x222222, emissiveIntensity: 0.3 })); mm.position.set((gx0 + gx1) / 2, 1.2 + rows * ph2 / 2, GZ + 0.09); inn.add(mm); }
      for (const side of [1, -1]) inn.add(quad([gx0, 0, GZ + side * 0.05], [gx1, 0, GZ + side * 0.05], [gx1, ph, GZ + side * 0.05], [gx0, ph, GZ + side * 0.05], mat({ map: tex(partTex, 1, 1) }), [4, ph]));
      // east end wall of the room with a door
      const eh = ceilY(-H + 0.5);
      const mint = mat({ color: 0xa9d8c0, roughness: 0.9 }), zm = (-H + 0.1 + GZ) / 2;   /* v8 (Henry): both end walls smooth mint, door in the middle with a window either side */
      const endHoles = [[zm - 0.55, 0.0, zm + 0.55, 2.15], [zm - 2.6, 1.0, zm - 1.4, 2.0], [zm + 1.4, 1.0, zm + 2.6, 2.0]];
      for (const xe of [gx1, gx0]) { const ew = holedWall(-H + 0.1, GZ, 0, ph, 0, endHoles.map(([a, b, c, d]) => [a, b, c, d]), mint); ew.position.z = 0; ew.rotation.y = -Math.PI / 2; ew.position.x = xe; inn.add(ew);
        for (const dz of [-2.0, 2.0]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.0), glassMat()); gl.rotation.y = Math.PI / 2; gl.position.set(xe, 1.5, zm + dz); inn.add(gl);
          for (const [hh, ww, dy, dzz] of [[0.08, 1.3, 0.54, 0], [0.08, 1.3, -0.54, 0], [1.1, 0.08, 0, 0.62], [1.1, 0.08, 0, -0.62]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.14, hh, ww), mat({ color: 0xf2f0ea })); f.position.set(xe, 1.5 + dy, zm + dz + dzz); inn.add(f); } } }
      const door = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), mat({ color: 0xf2f0ea })); door.position.set(gx1 - 3, 1.1, GZ + 0.08); inn.add(door);   /* door through the partition into the hall */
      fl(gx0, gx1, -H + 0.2, GZ, mat({ color: 0xc9a77c }), 0.025);
      fl(gx0 + 1, gx1 - 1, -H + 1, GZ - 0.6, mat({ color: 0x2f62c8 }), 0.06);
      { const TX = -22.5, TZ = GZ - 0.35 - 1.3, TL = 17;   /* Henry (v6): tumble track right against the tall partition, ending ~4 m east of the 360 camera */
        const top = new THREE.Mesh(new THREE.BoxGeometry(TL, 0.45, 1.9), mat({ color: 0x1b1b1b })); top.position.set(TX, 0.225, TZ); inn.add(top);
        const red = mat({ color: 0xc8262a }); for (const dz of [-1.12, 1.12]) { const e = new THREE.Mesh(new THREE.BoxGeometry(TL + 0.7, 0.62, 0.36), red); e.position.set(TX, 0.31, TZ + dz); inn.add(e); }
        for (const dx of [-(TL / 2 + 0.2), TL / 2 + 0.2]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.62, 2.6), red); e.position.set(TX + dx, 0.31, TZ); inn.add(e); } }
      /* Henry (v6): the doors at both ends of the gym room (white), plus the partition door seen from the gym side */
      for (const [x, z, ry] of [[gx1 - 0.06, zm, -Math.PI / 2], [gx0 + 0.06, zm, Math.PI / 2]]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), mat({ color: 0xf2f0ea, side: THREE.DoubleSide })); d.rotation.y = ry; d.position.set(x, 1.05, z); inn.add(d);
        const fr = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 2.2), mat({ color: 0x8a6440, side: THREE.DoubleSide })); fr.rotation.y = ry; fr.position.set(x + (ry < 0 ? 0.01 : -0.01), 1.1, z); inn.add(fr); }
      { const d2 = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), mat({ color: 0xf2f0ea })); d2.rotation.y = Math.PI; d2.position.set(gx1 - 3, 1.1, GZ - 0.08); inn.add(d2); }
      /* Henry (Dec 10, form Q6): "Keep all the equipment, most of the equipment was pretty permanent, specially the tumble track" (T070).
         The fixed equipment, read from the gymnastics 360 s34 (people removed): a red landing block at the tumble track's end near the camera,
         a wooden rings frame (post up to the ceiling, beam out to the partition, two rings on straps), parallel bars, a steel uneven-bars frame,
         a pommel horse beside the track, and three suede balance beams (waist-high, knee-high, floor) on the mats. Soft movable blocks (the
         yellow '1' vault box) are left out. Positions are measured in the TRACK's frame (u = metres along the track away from its landing end,
         v = metres out from the partition) so they stay with Henry's LOCKED track. NOTE: in the 360 the track runs EAST from ~4 m west of the
         camera, the model's (locked) track runs WEST from ~4 m east of it; MIR = -1 mirrors the 360 layout to match the locked track (ask Henry). */
      { const LX = -13.12, MIR = -1, P = (u, v) => [LX + MIR * u, GZ - v];   // LX = outer face of the track's landing-end pad
        const Y0 = 0.06;                                                       // top of the blue floor mats
        const suede = mat({ color: 0xa47b52, roughness: 0.95 }), steel = mat({ color: 0xc9ccce, metalness: 0.6, roughness: 0.4 }), blueF = mat({ color: 0x2a58b8 }),
          redPad = mat({ color: 0xc8262a }), wood = mat({ color: 0xc9a46c, roughness: 0.8 }), leather = mat({ color: 0x6b4a2e, roughness: 0.7 }), strap = mat({ color: 0x2a2a2a });
        const box = (w, h, d, m, x, y, z, ry = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.y = ry; inn.add(b); return b; };
        const post = (r, y0, y1, m, x, z) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, 10), m); c.position.set(x, (y0 + y1) / 2, z); inn.add(c); return c; };
        const rail = (r, a, b, y, m) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 10), m);
          c.rotation.z = Math.PI / 2; c.rotation.y = -Math.atan2(dz, dx); c.rotation.order = 'YZX'; c.position.set((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2); inn.add(c); return c; };
        // landing block at the track's end + a raised blue landing mat beyond it (360 s34, bearings 240-270)
        { const [x, z] = P(-0.75, 1.65); box(1.5, 0.7, 1.7, redPad, x, Y0 + 0.35, z); const [x2, z2] = P(-2.6, 1.9); box(2.2, 0.2, 2.6, blueF, x2, Y0 + 0.1, z2); }
        // balance beams: 5 m suede beam on two blue legs with floor feet; top heights 1.0 m, 0.5 m, and a floor beam (360 s34, bearings 30-120)
        for (const [a, b, top] of [[[5, 5.8], [10, 4.9], 1.0], [[5.5, 7.5], [10.5, 7.1], 0.5], [[13, 5.3], [18, 5.3], 0.2]]) {
          const A = P(...a), B = P(...b), dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz), ry = -Math.atan2(dz, dx), ux = dx / L, uz = dz / L;
          box(L, 0.16, 0.1, suede, (A[0] + B[0]) / 2, Y0 + top - 0.08, (A[1] + B[1]) / 2, ry);
          if (top < 0.3) box(L * 0.95, top - 0.16, 0.3, blueF, (A[0] + B[0]) / 2, Y0 + (top - 0.16) / 2, (A[1] + B[1]) / 2, ry);   // floor beam: on a padded base
          else for (const t of [0.6, L - 0.6]) { const x = A[0] + ux * t, z = A[1] + uz * t;
            box(0.08, top - 0.16 - 0.06, 0.08, blueF, x, Y0 + 0.06 + (top - 0.22) / 2, z, ry);   // leg
            box(0.1, 0.06, 1.1, blueF, x, Y0 + 0.03, z, ry); } }                                // foot across the beam
        // pommel horse beside the track (360 s34, bearing ~110): leather body with two handles on one pedestal
        { const [x, z] = P(13, 3.4); box(1.6, 0.3, 0.36, leather, x, Y0 + 0.97, z); for (const d of [-0.22, 0.22]) { box(0.04, 0.12, 0.3, wood, x + d, Y0 + 1.18, z); }
          post(0.07, Y0 + 0.04, Y0 + 0.82, steel, x, z); box(0.9, 0.04, 0.6, steel, x, Y0 + 0.02, z); }
        // parallel bars (360 s34, bearings 280-310): two 3.5 m wooden rails 0.45 m apart at 1.6 m on blue steel uprights and a floor frame
        { const y = 1.6; for (const v of [5.5, 5.95]) { rail(0.025, P(-1, v), P(2.5, v), Y0 + y, wood);
            for (const u of [0.1, 1.4]) { const [x, z] = P(u, v); post(0.03, Y0 + 0.08, Y0 + y - 0.02, blueF, x, z); } }
          for (const v of [5.5, 5.95]) { const [x, z] = P(0.75, v); box(1.8, 0.08, 0.12, blueF, x, Y0 + 0.04, z); }
          for (const u of [-0.1, 1.6]) { const [x, z] = P(u, 5.725); box(0.12, 0.08, 0.9, blueF, x, Y0 + 0.04, z); } }
        // wooden rings frame (360 s34, bearing ~265): a post from the floor to the ceiling, a beam out to the partition at ~3.1 m, two rings on straps
        { const [x, z] = P(-1.0, 4.2), zA = -H + 0.15, yW = 2.55, yP = ceilY(GZ) - 0.05, ceil = yW + (yP - yW) * (z - zA) / (GZ - zA);
          box(0.14, ceil, 0.14, wood, x, ceil / 2, z); box(0.09, 0.2, 4.2 + 0.05, wood, x, 3.1, (z + GZ - 0.05) / 2);
          for (const v of [0.6, 1.1]) { const zz = GZ - v; box(0.04, 3.0 - 1.45, 0.01, strap, x, (3.0 + 1.45) / 2, zz);
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.014, 8, 20), wood); ring.position.set(x, 1.36, zz); ring.rotation.y = Math.PI / 2; inn.add(ring); } }
        // steel uneven bars (360 s34, ~10 m beyond the rings): high bar 2.5 m, low bar 1.7 m, 2.4 m wide, on floor plates (guy wires left out)
        { for (const [u, y] of [[-8, 2.5], [-6.6, 1.7]]) { rail(0.02, P(u, 2.0), P(u, 4.4), Y0 + y, wood);
            for (const v of [2.0, 4.4]) { const [x, z] = P(u, v); post(0.04, Y0 + 0.05, Y0 + y + 0.04, steel, x, z); } }
          for (const v of [2.0, 4.4]) { const a = P(-8.3, v), b = P(-6.3, v); box(Math.abs(a[0] - b[0]), 0.05, 0.25, steel, (a[0] + b[0]) / 2, Y0 + 0.025, a[1]); } }
      }
      for (let k = 0; k < 10; k++) { const wm = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.9, 0.12), mat({ color: k % 3 ? 0x2f62c8 : 0x2a58b8 })); wm.position.set(-27 + k * 1.9, 0.95, GZ - 0.15); wm.visible = (-27 + k * 1.9) > -13.5; inn.add(wm); }   /* row of blue wall mats along the partition */
      // windows along the north outer wall (seen in the gymnastics 360°)
      /* v8: the old opaque window panels are gone; the north windows are real openings (NWIN) */
    }
  return {  };
}
