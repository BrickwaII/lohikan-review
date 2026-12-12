// Outdoor object kind 'outdoortrapeze': the old outdoor flying trapeze rig on the lawn west of the pool (T104).
/* Henry (Dec 12): Facebook photo f346f40cc3 is "the old outdoor trapeze, which used to be to the west of the pool"; "we should probably add the
   outdoor trapeze". Henry (Nov 25): it stood on the grassy area west of the pool and was taken down later.
   Where and how big, from the imagery (all map metres, x east / y north):
   - 2019 LiDAR (non-ground returns, lidar_core_nonground.npz): two steel structures still standing on the swing line:
       north (board end): a platform 6.6-6.85 m above the ground over x 1568.6-1570.5, y 1624.3-1625.8, and top returns 9.33-9.42 m at
       (1568.9, 1625.2), (1570.4, 1625.0), (1569.5, 1624.3) = the board's two-upright frame with its top bar ~2.7 m over the board;
       south: a crossbar 8.73-8.88 m up from x 1567.1 to 1569.9 at y ~1604.4 (a second two-upright frame ~3 m wide).
   - NAIP 2010 / 2011 / 2015 (summer): a pale strip = the net, N-S, x ~1567.7-1569.9, y 1608.2-1626.9 in 2015 (0.5 m pixels; 2010-2011 show it
     running ~5 m further south, to ~1602). Not there in NAIP 2013 (1 June, before camp) or 2017 (October): the net came down off-season.
   - photo f346f40cc3 (Facebook, on or before 2020): galvanised pipe frame of two uprights and a top bar behind a wooden board, an aluminium
     straight ladder up to the board, a light (white) net hanging upright by the board, many guy cables, the fly bar on two cables from further out.
   - real 360 s22 (pool deck, white-slide era ~2010-2013), looking west: four two-upright frames on the line (board, fly, catch, tail) and the
     net's south end hauled up to the tail frame's top bar (see the frames below).
   - Instagram 21f6e1b007 (Henry: outdoor trapeze, winter, posted 2014-03-01): two bare two-upright pipe frames standing in the snow (no net).
   Built in its own frame: x across the swing (east), z along the swing from the board (north end, z < 0) toward the far frame (south, z > 0).
   On the real terrain every foot stands on its own ground: core/settle.js calls userData.underframe with the terrain height in this frame and
   the rig is rebuilt on it (heights above ground are LiDAR heights at each structure). Not measured, GUESSED (OPEN, T104): net width (2.6 m)
   and pole spacing, guy anchor spots, the size of the upright net by the board, the ladder spot, the years it stood. No catch trap or fly-bar
   details beyond the bar: none can be read at the 360's distance (~45 m). */
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function outdoortrapeze(e, g) {
  const build = gl => {
    for (const c of [...g.children]) { g.remove(c); c.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    const rig = new THREE.Group(); rig.name = 'outdoor-flying-trapeze'; g.add(rig);
    const steel = new THREE.MeshStandardMaterial({ color: 0xc9ced1, metalness: 0.3, roughness: 0.45 });   // f346f40cc3: light silver galvanised pipe
    const dark = new THREE.MeshStandardMaterial({ color: 0x6d7175, metalness: 0.5, roughness: 0.5 });
    const cableM = new THREE.LineBasicMaterial({ color: 0x8c9196 }), ropeM = new THREE.LineBasicMaterial({ color: 0x1a1a1a });
    const line = (a, b, m = cableM) => rig.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), m));
    const rod = (a, b, r, m = steel, seg = 8) => { const d = b.clone().sub(a), L = d.length(); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, seg), m);
      c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); rig.add(c); return c; };
    const post = (x, z, h, r) => { const y0 = gl(x, z); rod(V(x, y0, z), V(x, y0 + h, z), r, steel, 12);
      const bp = new THREE.Mesh(new THREE.BoxGeometry(r * 5, 0.04, r * 5), dark); bp.position.set(x, y0 + 0.02, z); rig.add(bp); return V(x, y0 + h, z); };
    const anchor = (x, z) => { const y0 = gl(x, z), p = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 0.25), dark); p.position.set(x, y0 + 0.03, z); rig.add(p); return V(x, y0 + 0.08, z); };
    const guy = (a, x, z) => line(a, anchor(x, z));

    const zB = e.boardZ ?? -10.3, zS = e.farZ ?? 10.3;                 // board centre and tail frame along the swing line (LiDAR 2019)
    const boardH = e.boardH ?? 6.7, topN = e.topN ?? 9.4, topS = e.topS ?? 8.85, wN = 0.8, wS = 1.45;
    const zUp = zB - 0.35;                                              // the board frame's uprights stand at the back half of the deck
    const gB = gl(0, zB);
    const frame = (z, h, w) => { const l = post(-w, z, h, 0.06), r = post(w, z, h, 0.06), t = Math.max(l.y, r.y);
      rod(V(-w - 0.1, t, z), V(w + 0.1, t, z), 0.05); return { l: V(-w, t, z), r: V(w, t, z), y: t, z }; };

    // ---- board frame: two uprights + top bar (LiDAR tops 9.3-9.4 m, f346f40cc3, 360 s22: the frame with the upright net) ----
    const N = frame(zUp, topN, wN), ty = N.y;
    // the board: steel-framed plywood deck clamped to the uprights at 6.7 m (LiDAR 6.6-6.85 m), with the narrow take-off board out front (f346f40cc3)
    const y = gB + boardH, deckM = new THREE.MeshStandardMaterial({ color: 0x8a6a45, roughness: 0.85 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, 1.1), deckM); deck.position.set(0, y - 0.03, zUp + 0.05); rig.add(deck);
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.06, 0.55), deckM); tongue.position.set(0, y - 0.03, zUp + 0.6 + 0.275); rig.add(tongue);
    for (const dz of [-0.5, 0.6]) rod(V(-1.0, y - 0.09, zUp + dz), V(1.0, y - 0.09, zUp + dz), 0.035, steel);   // deck frame cross pipes
    for (const s of [-1, 1]) rod(V(s * 0.3, y - 0.09, zUp + 0.6), V(s * 0.3, y - 0.09, zUp + 1.15), 0.03, steel);
    for (const s of [-1, 1]) line(V(s * 1.0, y, zUp + 0.6), V(s * wN, ty - 0.1, zUp));   // deck hanger cables up to the top bar
    // hand rail at the back of the deck and the fly bar hook-up post at the front corner
    rod(V(-wN, y + 1.0, zUp - 0.02), V(wN, y + 1.0, zUp - 0.02), 0.025, steel);
    rod(V(0.9, y, zUp + 0.55), V(0.9, y + 1.1, zUp + 0.55), 0.02, steel);

    // ---- the other three frames: fly frame, catch frame, tail frame (real 360 s22, looking west: four pipe frames on the line) ----
    /* Henry (Dec 12, T104) / real 360 s22 (white-slide era, ~2010-2013): from the pool deck the rig shows four two-upright frames: the board frame with
       the upright net (bearing ~294), a frame with a top bar at ~288 (y ~1619: the fly crane, ~5.5 m in front of the board), one at ~278 (y ~1611: the
       catch frame) and the tail frame at ~269 (y 1604.4, also in the 2019 LiDAR), with the net's south end hauled up in a slope to its top bar.
       Heights from the 360 elevation angles, scaled to the two LiDAR frames (the 360 reads ~1.2 m high on both): fly frame ~9.5 m, catch ~8.8 m.
       The fly and catch frames are not in the 2019 LiDAR (taken down by then?): OPEN. Positions along the line +-0.5 m, widths ~2.8 m (as the tail frame). */
    const F = frame(e.flyZ ?? -4.3, e.topFly ?? 9.5, 1.4), C = frame(e.catchZ ?? 3.5, e.topCatch ?? 8.8, 1.4), S = frame(zS, topS, wS), ts = S.y;
    // top cables from frame top to frame top along both sides (the faint lines between the tops in s22 and f346f40cc3)
    for (const [a, b] of [[N, F], [F, C], [C, S]]) { rod(a.l, b.l, 0.009, steel, 5); rod(a.r, b.r, 0.009, steel, 5); }
    // fly bar, stowed at the board: white-taped bar on two cables from the fly frame's top bar, tied back to the hook-up post
    const tape = new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.6 }), fb = V(0, y + 1.45, zUp + 1.2);
    rod(V(-0.47, fb.y, fb.z), V(0.47, fb.y, fb.z), 0.016, tape);
    for (const s of [-1, 1]) rod(V(s * 0.47, fb.y, fb.z), V(s * 0.55, F.y - 0.05, F.z), 0.006, steel, 4);
    line(fb, V(0.9, y + 1.05, zUp + 0.55), ropeM);

    // ---- net: bed ~2.5 m up on poles, from behind the board (NAIP 2015: y 1626.9) to y ~1609.7, then its tail hauled up to the tail frame (s22) ----
    /* width 2.6 m: the NAIP pale strip is 2.2 m (2015) to ~3 m (2010) wide and the frames (2.8-2.9 m) straddle it; bed height from s22 (~2.3-2.5 m) */
    const nz0 = e.netZ0 ?? zB - 1.9, nz1 = e.netZ1 ?? 5.0, hw = e.netHalfW ?? 1.3, netH = e.netH ?? 2.5, sag = 0.25;
    const netTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
      c.clearRect(0, 0, 128, 128); c.fillStyle = 'rgba(226, 226, 220, 0.22)'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#dcdcd5'; c.lineWidth = 4; /* f346f40cc3 + s22: the net reads light grey-white (white nylon), from the pool deck almost a solid white band; NAIP shows it as a pale strip */ for (let i = 0; i <= 128; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 128); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(128, i); c.stroke(); }
      const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
    const netM = new THREE.MeshStandardMaterial({ map: netTex, transparent: true, side: THREE.DoubleSide, roughness: 1, depthWrite: false });   // see-through: the viewer gives transparent meshes no sun shadow (T100)
    const nx = 8, nzN = Math.round((nz1 - nz0) / 1.5), bed = new THREE.PlaneGeometry(2 * hw, nz1 - nz0, nx, nzN); bed.rotateX(-Math.PI / 2);
    { const p = bed.attributes.position, uv = bed.attributes.uv;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) + (nz0 + nz1) / 2, u = x / hw, w = (z - nz0) / (nz1 - nz0);
        p.setY(i, gl(x, z) + netH - sag * (1 - u * u) * Math.sin(Math.PI * Math.min(1, Math.max(0, w))) ** 0.3); p.setZ(i, z);
        uv.setXY(i, (x + hw) / 0.8, (z - nz0) / 0.8); }   // one texture tile = 0.8 m (8 meshes of 10 cm)
      bed.computeVertexNormals(); }
    const bedM = new THREE.Mesh(bed, netM); bedM.userData.noPanoPaint = true; rig.add(bedM);
    // the tail: from the bed's south end up to just under the tail frame's top bar (s22: a white band sagging in a curve from net level up to the frame top)
    { const yT = ts - 0.15, b0 = V(-hw, gl(-hw, nz1) + netH, nz1), b1 = V(hw, gl(hw, nz1) + netH, nz1), t0 = V(-wS + 0.1, yT, zS), t1 = V(wS - 0.1, yT, zS);
      const n = 10, sagT = 0.9, P = (a, c, t) => a.clone().lerp(c, t).add(V(0, -sagT * 4 * t * (1 - t), 0)), pos = [], uv = [], idx = [], L = b0.distanceTo(t0) / 0.8;
      for (let i = 0; i <= n; i++) { const t = i / n, l = P(b0, t0, t), r = P(b1, t1, t); pos.push(...l.toArray(), ...r.toArray()); uv.push(0, t * L, 2 * hw / 0.8, t * L);
        if (i) { const k = 2 * i - 2; idx.push(k, k + 1, k + 3, k, k + 3, k + 2); } }
      const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); tg.setIndex(idx); tg.computeVertexNormals();
      const tail = new THREE.Mesh(tg, netM); tail.userData.noPanoPaint = true; rig.add(tail);
      const edge2 = new THREE.MeshStandardMaterial({ color: 0xbdbdb5, roughness: 0.9 });
      for (const [a, c] of [[b0, t0], [b1, t1]]) for (let i = 1; i <= n; i++) rod(P(a, c, (i - 1) / n), P(a, c, i / n), 0.015, edge2, 5);
      rod(t0, t1, 0.015, edge2, 5);
      for (const t of [t0, t1]) line(t, V(t.x, ts, zS), ropeM); }
    // edge rope round the bed and the net poles (corners + every ~5.7 m along both sides), each guyed out to a ground anchor
    const edge = new THREE.MeshStandardMaterial({ color: 0xbdbdb5, roughness: 0.9 }), nPoles = Math.round((nz1 - nz0) / 5.5);
    const ez = []; for (let k = 0; k <= nPoles; k++) ez.push(nz0 + (nz1 - nz0) * k / nPoles);
    for (const s of [-1, 1]) {
      for (let k = 1; k < ez.length; k++) rod(V(s * hw, gl(s * hw, ez[k - 1]) + netH, ez[k - 1]), V(s * hw, gl(s * hw, ez[k]) + netH, ez[k]), 0.015, edge, 5);
      ez.forEach((z, k) => { const px = s * (hw + 0.1), top = post(px, z, netH + 0.45, 0.04);
        rod(V(s * hw, gl(s * hw, z) + netH, z), V(px, top.y - 0.1, z), 0.008, edge, 4);   // tie from the edge rope to the pole top
        guy(top, s * (hw + 2.6), z + (k === 0 ? -1.2 : 0)); });
    }
    rod(V(-hw, gl(-hw, nz0) + netH, nz0), V(hw, gl(hw, nz0) + netH, nz0), 0.015, edge, 5);
    // the net hanging upright from the board frame's top bar behind the board (s22: a light net panel between the frame's uprights under its top bar;
    // f346f40cc3: a light net hung by the board, from above the flyers' heads down past the board); hangs down to the bed. Width and bottom GUESSED.
    { const zN = zUp - 0.62, w = wN - 0.05, y1 = ty - 0.25, y0 = gl(0, zN) + netH, pg = new THREE.PlaneGeometry(2 * w, y1 - y0);
      const uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * w / 0.8, uv.getY(i) * (y1 - y0) / 0.8);
      const m = new THREE.Mesh(pg, netM); m.position.set(0, (y0 + y1) / 2, zN); m.userData.noPanoPaint = true; rig.add(m);
      rod(V(-w, y1, zN), V(w, y1, zN), 0.012, edge, 5); for (const s of [-1, 1]) line(V(s * w, y1, zN), V(s * wN, ty, zUp), ropeM); }

    // ---- ladder: aluminium straight ladder up the board's east side, from the lawn outside the net to the deck edge (f346f40cc3: a steep ladder by the board) ----
    { const al = new THREE.MeshStandardMaterial({ color: 0xc3c7ca, metalness: 0.45, roughness: 0.4 }), zl = zUp + 0.1, footX = hw + 1.0;
      const foot = V(footX, gl(footX, zl), zl), top = V(1.0, y + 0.9, zl), L = foot.distanceTo(top), lad = new THREE.Group();
      for (const dz of [-0.22, 0.22]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.08, L, 0.03), al); r.position.set(0, L / 2, dz); lad.add(r); }   // rails side by side across z: the climber faces west
      for (let t = 0.3; t < L - 0.1; t += 0.3) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.025, 0.44), al); st.position.set(0, t, 0); lad.add(st); }
      lad.position.copy(foot); lad.quaternion.setFromUnitVectors(V(0, 1, 0), top.clone().sub(foot).normalize()); rig.add(lad); }

    // ---- guy cables from the frame tops to ground anchors (f346f40cc3 shows many): back-stays at the board end, fore-stays at the tail, side guys ----
    for (const s of [-1, 1]) {
      const side = f => (s < 0 ? f.l : f.r);
      guy(side(N), s * 3.2, zUp - 6.5); guy(side(S), s * 3.6, zS + 6.5);
      for (const f of [N, F, C, S]) guy(side(f), s * 6.5, f.z + (f === N ? -1.0 : f === S ? 1.0 : 0));
    }
  };
  build(() => 0);
  g.userData.underframe = gl => build(gl);
}
