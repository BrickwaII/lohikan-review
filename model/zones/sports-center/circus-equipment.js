// Circus floor mats, aerial apparatus lines, indoor flying trapeze rig.
// Part of the Sports Center + Circus zone; called in order by ./index.js. Read ./NOTES.md before changing.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

export function buildCircusEquipment(k) {
  const { S, mat, T, inn, cx0, CX, NH } = k;
    // mats
    const blue = mat({ color: 0x2a5ac8 }), red = mat({ color: 0xd2302c }), yel = mat({ color: 0xf2c51f });
    const box = (w, h, d, m, x, z, ry = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, h / 2, z); b.rotation.y = ry; inn.add(b); };
    /* layout from the circus 360 (07 Circus): the camera spot near CX+2.5, z 0.7 is bare concrete; mats sit on the south half */
    /* Henry (Dec 2 2026): with 'Real photos' on, the real mats were smeared across bare floor because the model's mats were elsewhere.
       Re-placed from a top-down floor image made from the calibrated 07 Circus 360 (tools/realism, T038; raised blocks corrected for their height).
       Local coords: x = map x - 1762.1, z = 1610.6 - map y. bx(x0, x1, z0, z1, h, mat) places a block by its edges. */
    const pink = mat({ color: 0xdc6f86 }), navy = mat({ color: 0x2346a8 });
    const bx = (x0, x1, z0, z1, h, m) => box(x1 - x0, h, z1 - z0, m, (x0 + x1) / 2, (z0 + z1) / 2);
    /* Henry (Dec 5 2026): "I also want all the extra mats to be removed from the model" (LOCKED: permanent structure only, no mats).
       The mat blocks above are gone; the floor is bare concrete. */

    // aerial apparatus hanging from the vault: silks, lyra hoops, static trapezes
    const lineM = new THREE.LineBasicMaterial({ color: 0xdddddd });
    const line = (a, b) => inn.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), lineM));
    const top = (x, z) => S.clereTop - 0.1;   /* rigging hangs from the truss bottom chords */
    /* Henry: no hanging equipment for now (silks/hoops get raised and lowered); only the flying trapeze, which is always up */
    // indoor flying trapeze along the north side (board at the west end, net, fly bar, catch trap)
    /* Henry (Dec 5 2026): "We should also focus on making the trapeze model accurate now" + "Use the library of photos to measure the sizes as best you can".
       Measured from the circus 360 (s07, camera solved from the room corners at x 27.52, z 1.40, 2.05 m up) with ~20 archive photos (2010-2018) for the shapes:
       - board: the orange ladder's foot is on the floor at (17.96, -1.31); its top meets the board edge seen at 22.7 deg up -> board top ~6.4 m (21 ft), platform
         ~1.3 x 1.8 m centred on z -4.0, front edge x 18.9; photos: plywood deck with a pipe rail, net hung below and behind it.
       - net: the black band seen edge-on runs 3.4-7.5 deg up (near/far edges) -> ~2.6 m high, z -2.0 to -6.0 (4 m wide, centred under the board), from x ~15 to
         ~35 (the east end is pulled up; 360 bearing 50-56 deg). The grey padded cable runs to a 2.7 m net post at (25.85, -0.02) (its base is on the floor in the 360).
       - catch side: a steel pipe ~10.5 m up across x 29.6-32.3 and the catcher's rope ladder at x ~31 -> catch trap pivot x ~31; fly bar pivot ~2.6 m east of the
         board so the bar reaches the board (4.0 m cables). Bar widths: fly bar 0.9 m, catch trap 1.1 m (standard rigs; photos agree).
       OPEN: exact board height and net length; whether the catch trap hangs from its own frame. */
    {
      const steel = mat({ color: 0xbfc4c8, metalness: 0.6, roughness: 0.35 }), pad = mat({ color: 0x8d8a82, roughness: 0.9 });
      const zc = -4.0, netH = 2.6, nx0 = 15.0 + (cx0 - 10), nx1 = 35.0 + (cx0 - 10), nz0 = -6.0, nz1 = -2.0, boardH = 6.4, pivH = 10.5;
      const bx0 = 17.6 + (cx0 - 10), bx1 = 18.9 + (cx0 - 10), xFly = bx1 + 2.6, xCatch = 31.0 + (cx0 - 10), flyL = 4.0, catchL = 3.2;
      const netTex = T(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 4; for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, 26, 6);
      const netM = new THREE.MeshStandardMaterial({ map: netTex, transparent: true, side: THREE.DoubleSide, roughness: 1 });
      const net = new THREE.Mesh(new THREE.PlaneGeometry(nx1 - nx0, nz1 - nz0), netM);
      net.rotateX(-Math.PI / 2); net.position.set((nx0 + nx1) / 2, netH, (nz0 + nz1) / 2); net.userData.noPanoPaint = true; inn.add(net);   /* Henry (Dec 5): the real photo smeared across the see-through net as you walk under it */
      { const end = new THREE.Mesh(new THREE.PlaneGeometry(nz1 - nz0, 2.2), netM.clone()); end.position.set(nx1 + 0.45, netH + 1.0, (nz0 + nz1) / 2);
        end.rotation.set(0, Math.PI / 2, 0); end.rotateX(-0.45); end.userData.noPanoPaint = true; inn.add(end); }   // east end pulled up
      // perimeter cables and net posts (one measured, the rest placed symmetrically around the net)
      const cab = (a, b) => line(new THREE.Vector3(...a), new THREE.Vector3(...b));
      cab([nx0, netH, nz0], [nx1, netH, nz0]); cab([nx0, netH, nz1], [nx1, netH, nz1]); cab([nx0, netH, nz0], [nx0, netH, nz1]);
      for (const [x, z] of [[nx0 - 0.4, nz1 + 2.0], [25.85 + (cx0 - 10), -0.02], [nx1 - 0.4, nz1 + 2.0], [nx0 - 0.4, nz0 - 2.0], [25.85 + (cx0 - 10), nz0 - 2.0], [nx1 - 0.4, nz0 - 2.0]]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, netH + 0.1, 10), steel); p.position.set(x, (netH + 0.1) / 2, z); inn.add(p);
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.45), mat({ color: 0x8a5a3a })); base.position.set(x, 0.03, z); inn.add(base);
        cab([x, netH + 0.1, z], [Math.min(Math.max(x, nx0), nx1), netH, z > zc ? nz1 : nz0]);
      }
      { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.6, 10), pad); const a = new THREE.Vector3(25.85 + (cx0 - 10), netH + 0.1, -0.02), b2 = new THREE.Vector3(bx1 + 1.5, netH + 0.4, nz1);
        m.scale.y = a.distanceTo(b2) / 2.6; m.position.copy(a).add(b2).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b2.clone().sub(a).normalize()); inn.add(m); }   // grey padded net cable by the post (360)
      // the board: plywood deck on a steel frame, pipe rail, legs to the floor
      const deck = new THREE.Mesh(new THREE.BoxGeometry(bx1 - bx0, 0.08, 1.8), mat({ color: 0x9a7a4a })); deck.position.set((bx0 + bx1) / 2, boardH - 0.04, zc); inn.add(deck);
      for (const dz of [-0.85, 0.85]) for (const xx of [bx0 + 0.05, bx1 - 0.05]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, boardH, 8), steel); leg.position.set(xx, boardH / 2, zc + dz); inn.add(leg); }
      { const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.8, 8), steel); rail.rotation.x = Math.PI / 2; rail.position.set(bx0 + 0.05, boardH + 1.0, zc); inn.add(rail);
        for (const dz of [-0.85, 0.85]) { const r2 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, bx1 - bx0 - 0.2, 8), steel); r2.rotation.z = Math.PI / 2; r2.position.set((bx0 + bx1) / 2 - 0.1, boardH + 1.0, zc + dz); inn.add(r2);
          const up = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 8), steel); up.position.set(bx0 + 0.05, boardH + 0.5, zc + dz); inn.add(up); } }
      // orange extension ladder: foot measured on the floor, top on the board's south edge
      { const foot = new THREE.Vector3(17.96 + (cx0 - 10), 0, -1.31), topP = new THREE.Vector3(bx1 - 0.3, boardH + 0.4, zc + 0.9); const L = foot.distanceTo(topP);
        const ladM = mat({ color: 0xe0532a }), lad = new THREE.Group();
        for (const dx of [-0.22, 0.22]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.06, L, 0.08), ladM); r.position.set(dx, L / 2, 0); lad.add(r); }
        for (let y = 0.3; y < L; y += 0.3) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.04), ladM); st.position.set(0, y, 0); lad.add(st); }
        lad.position.copy(foot); const dir = topP.clone().sub(foot); lad.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()); inn.add(lad); }
      // rig pipes under the trusses and the two bars
      for (const [x, w] of [[xFly, 2.4], [xCatch, 3.0]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, w, 10), steel); p.rotation.x = Math.PI / 2; p.position.set(x, pivH, zc); inn.add(p);
        for (const dz of [-w / 2 + 0.1, w / 2 - 0.1]) cab([x, pivH, zc + dz], [x, top(x, zc + dz), zc + dz]); }
      const bar = (x, y, w) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, w, 10), steel); m.rotation.x = Math.PI / 2; m.position.set(x, y, zc); inn.add(m);
        for (const dz of [-w / 2, w / 2]) cab([x, y, zc + dz], [x, pivH, zc + dz * 1.15]); };
      bar(xFly, pivH - flyL, 0.9);        // fly bar hanging at rest
      bar(xCatch, pivH - catchL, 1.1);    // catch trap
      // catcher's rope ladder from the net up to the catch trap (seen in the 360 at x ~31)
      { const a = new THREE.Vector3(xCatch - 0.4, netH, nz0 + 0.3), b2 = new THREE.Vector3(xCatch - 0.2, pivH - 0.3, zc - 1.2);
        for (const dz of [-0.2, 0.2]) cab([a.x, a.y, a.z + dz], [b2.x, b2.y, b2.z + dz]);
        for (let t = 0.05; t < 1; t += 0.05) { const q = a.clone().lerp(b2, t); cab([q.x, q.y, q.z - 0.2], [q.x, q.y, q.z + 0.2]); } }
      // safety lines: two lines from a pulley above the fly bar down to the board
      for (const dz of [-0.6, 0.6]) cab([xFly + 1.0, top(xFly + 1.0, zc + dz), zc + dz], [bx1, boardH + 0.3, zc + dz]);
    }
  return { blue, red, yel, box, lineM, line, top };
}
