// Circus building outside + end walls: aisle roofs, clerestory walls and windows, east end opening and posts, window rows, gable boards, shared west wall with the Sports Center.
// Part of the Sports Center + Circus zone; called in order by ./index.js. Read ./NOTES.md before changing.
import * as THREE from 'three';
import { SIDING_TILE } from '../../core/materials.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { wallWithDoors, doorHole, holePath } from './doors.js';

export function buildCircusShell(k) {
  const { S, root, mat, T, siding, greyRoof, starWall, clere, clereExt, woodBoards, tex, daylit, quad, ext, inn, room, cx0, cx1, L, CX, H, NH, SOUTH_OPEN_X, NORTH_OPEN_X, WIN_ROWS, BANDS, POSTS } = k;
    for (const s of [-1, 1]) {
      // exterior: aisle lean-to roof, clerestory wall with windows, nave gable roof
      ext.add(quad([cx0, S.aisleEave, s * H], [cx1, S.aisleEave, s * H], [cx1, S.aisleTop, s * NH], [cx0, S.aisleTop, s * NH], mat({ map: tex(greyRoof, 1, 1) }), [4, 4]));
      { const xw = s > 0 ? SOUTH_OPEN_X : cx0, xe = s > 0 ? cx1 : NORTH_OPEN_X;   /* Henry (v9 auto): north aisle wall open (posts only) from NORTH_OPEN_X to the NE corner (was cx1 - 4.9) */ ext.add(wallWithDoors([xw, s * H], [xe, s * H], S.aisleEave, s > 0 ? ['weight-room'] : [], mat({ map: tex(siding, 4 / SIDING_TILE, 4 / SIDING_TILE) }), [4, 4]));
        if (s < 0) for (let kk = 0; kk <= 5; kk++) { const px = NORTH_OPEN_X + kk * (cx1 - 0.2 - NORTH_OPEN_X) / 5; const pp = new THREE.Mesh(new THREE.BoxGeometry(0.25, S.aisleEave, 0.25), mat({ color: 0x3a2c1e })); pp.position.set(px, S.aisleEave / 2, s * H); ext.add(pp); }   /* Henry: the north-east corner panels are open */   /* Henry (v9 auto): posts every ~2.9 m along the open stretch (was 3 posts in the last 4.9 m) */
        if (s < 0) { const hd = new THREE.Mesh(new THREE.BoxGeometry(cx1 - NORTH_OPEN_X, 0.3, 0.3), mat({ color: 0x3a2c1e })); hd.position.set((NORTH_OPEN_X + cx1) / 2, S.aisleEave - 0.15, s * H); ext.add(hd); } }
      ext.add(quad([cx0, S.ridge, 0], [cx1, S.ridge, 0], [cx1, S.clereTop, s * NH], [cx0, S.clereTop, s * NH], mat({ map: tex(greyRoof, 1, 1) }), [4, 4]));
      /* Henry (Dec 11, T084): outside, the clerestory window band at the same height as inside (BANDS.win 8.1-9.3, was 8-10) */
      const cw = quad([cx0, S.aisleTop, s * (NH + 0.05)], [cx1, S.aisleTop, s * (NH + 0.05)], [cx1, BANDS.win[0], s * (NH + 0.05)], [cx0, BANDS.win[0], s * (NH + 0.05)], mat({ map: tex(siding, 4 / SIDING_TILE, 4 / SIDING_TILE) }), [4, 4]);   // double-sided: the inner star wall must never show outside
      if (s < 0) cw.geometry.scale(1, 1, 1);
      ext.add(cw);
      ext.add(quad([cx0, BANDS.win[1], s * (NH + 0.05)], [cx1, BANDS.win[1], s * (NH + 0.05)], [cx1, S.clereTop, s * (NH + 0.05)], [cx0, S.clereTop, s * (NH + 0.05)], mat({ map: tex(siding, 4 / SIDING_TILE, 4 / SIDING_TILE) }), [4, 4]));
      const cwin = quad([cx0, BANDS.win[0], s * (NH + 0.06)], [cx1, BANDS.win[0], s * (NH + 0.06)], [cx1, BANDS.win[1], s * (NH + 0.06)], [cx0, BANDS.win[1], s * (NH + 0.06)], mat({ map: tex(clereExt, L / 3.4, 1), transparent: true, depthWrite: false, side: THREE.DoubleSide }), [L, BANDS.win[1] - BANDS.win[0]]);   /* see-through from outside too */   /* T117d: outside glass keeps the old faint tint (kit.js clereExt) */
      ext.add(cwin);
      // big doors in the aisle outer walls (light comes in at ground level in the 360° photo)
      if (s < 0) for (const dx of [-11]) { const d = new THREE.Mesh(new THREE.BoxGeometry(5, 2.6, 0.15), mat({ color: 0x3a2c1e })); d.position.set(CX + dx, 1.3, s * (H + 0.08)); ext.add(d); }
      else { // Henry: south wall closed except an entrance near the Sports Center and doors into the weight-lifting area toward the east end
        /* Henry Nov 16: the south aisle wall is open from the Sports Center to the backstage (posts only) */ for (let x = cx0 + 0.2; x < SOUTH_OPEN_X; x += 3.2) { const pp = new THREE.Mesh(new THREE.BoxGeometry(0.25, S.aisleEave, 0.25), mat({ color: 0x3a2c1e })); pp.position.set(x, S.aisleEave / 2, H - 0.12); ext.add(pp); }
        /* Henry (Dec 11, T091): the two weight room door panels are leaves on hinges now: data.js SC_DOORS weight-room */
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.4), mat({ map: T(256, 44, (g, w, h) => { g.fillStyle = '#f1efe8'; g.fillRect(0, 0, w, h); g.fillStyle = '#222'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.fillText('WEIGHT ROOM', w / 2, 32); }) })); sign.position.set(cx1 - 6, 2.5, H + 0.16); ext.add(sign); }
    }
    // end walls: stepped profile (aisle eave → aisle top → clerestory → gable ridge)
    function endProfile(withVault) {
      const sh = new THREE.Shape(); sh.moveTo(-H, 0); sh.lineTo(H, 0); sh.lineTo(H, S.aisleEave); sh.lineTo(NH, S.aisleTop); sh.lineTo(NH, S.clereTop);
      sh.lineTo(0, S.ridge); sh.lineTo(-NH, S.clereTop); sh.lineTo(-NH, S.aisleTop); sh.lineTo(-H, S.aisleEave); sh.lineTo(-H, 0); return sh;
    }
    // east end (faces the soccer field): big door in the middle
    {
      /* Henry: the east wall doesn't reach the floor: open along the bottom across the nave and the north-east corner */
      /* v8 (Henry): open along the bottom ~2.8 m, a raised section in the middle, two rows of windows cut right through the wall */
      /* Henry (v9 auto): v8 redo: "the walls should probably go a bit lower" and "the middle section with the taller opening is the wrong size": in s07 the side bays open to ~2.6 m,
         the middle bay (between the two yellow posts at z = +-2.25, 4.5 m wide) opens to ~4.5 m, just under the low window row; the north aisle end is open right up to its roof (no wall) */
      const sh = endProfile(); const hole = new THREE.Path(); const hx0 = -(NH - 0.3), hx1 = H - 0.3, hh = 2.6, hm = 4.5, mz = POSTS.east.z[4];   /* Henry (Dec 5): the tall middle bay is between the two measured yellow posts (+-1.92 m) */
      hole.moveTo(hx0, 0.01); hole.lineTo(hx1, 0.01); hole.lineTo(hx1, S.aisleEave - 0.08); hole.lineTo(NH + 0.05, S.aisleTop - 0.12); hole.lineTo(NH + 0.05, hh); hole.lineTo(mz, hh); hole.lineTo(mz, hm); hole.lineTo(-mz, hm); hole.lineTo(-mz, hh); hole.lineTo(hx0, hh); hole.lineTo(hx0, 0.01); sh.holes.push(hole);
      for (const [y0, y1] of WIN_ROWS) { const w = new THREE.Path(); w.moveTo(-NH + 0.4, y0); w.lineTo(NH - 0.4, y0); w.lineTo(NH - 0.4, y1); w.lineTo(-NH + 0.4, y1); w.lineTo(-NH + 0.4, y0); sh.holes.push(w); }
      const g = new THREE.ShapeGeometry(sh); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 4, p.getY(i) / 4);
      const wOut = new THREE.Mesh(g, mat({ map: tex(siding, 4 / SIDING_TILE, 4 / SIDING_TILE), side: THREE.FrontSide })); wOut.rotation.y = Math.PI / 2; wOut.position.x = cx1 + 0.02; ext.add(wOut);
      const wIn = new THREE.Mesh(g.clone(), mat({ map: tex(starWall, 0.8, 0.8), side: THREE.BackSide }));   /* Henry (Dec 11, T084): same star size as the long walls (5 m texture tile; was 0.12 = 33 m tile, giant sparse stars unlike s07) */ wIn.rotation.y = Math.PI / 2; wIn.position.x = cx1 - 0.02; room.add(wIn);   /* T155: `room` = replaced by the Blender room (./circus-detail.js) */
      for (const [za, zb, y] of [[-NH, -mz, hh], [mz, NH - 0.3, hh], [-mz, mz, hm]]) { const lt = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, zb - za), mat({ color: 0x2e241a })); lt.position.set(cx1, y, (za + zb) / 2); ext.add(lt); }
      /* Henry (v9 auto): "the columns are in the wrong places still (we need more of them)": s07 shows 8 full-height posts between the yellow nave corner posts (10 bays), symmetric about the middle:
         z = +-2.25 yellow (the taller middle bay between them), +-4.25 red, +-7.05 yellow, +-9.9 red (corner posts are the long walls' end posts); two short posts stay at the open north aisle end */
      /* Henry (Dec 5 2026): east-wall posts at the positions measured in the circus 360 (data.js CIRCUS_POSTS.east) */
      for (const [zz, col] of POSTS.east.z.map((z, i) => [z, POSTS.east.colors[i] === 'R' ? 0xd8262b : 0xf2d21f])) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, BANDS.paintTop, 0.4), mat({ color: col, roughness: 0.6 })); p.position.set(cx1 - 0.25, BANDS.paintTop / 2, zz); room.add(p);
        const wp = new THREE.Mesh(new THREE.BoxGeometry(0.4, S.clereTop - BANDS.paintTop, 0.4), mat({ color: 0xa7773f, roughness: 0.8 })); wp.position.set(cx1 - 0.25, (S.clereTop + BANDS.paintTop) / 2, zz); room.add(wp); }   /* Henry (Dec 11, T084): paint stops at the high window sill, bare wood above (s07 east wall) */
      for (const zz of [-H + 0.3, -15.6]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, S.aisleEave, 0.3), mat({ color: 0x3a2c1e })); p.position.set(cx1 - 0.2, S.aisleEave / 2, zz); inn.add(p); }
      /* Henry (v9 auto): plain blue boards between the two window rows on the east wall (s07), not stars */
      { const bb = new THREE.Mesh(new THREE.PlaneGeometry(2 * NH - 0.8, WIN_ROWS[1][0] - WIN_ROWS[0][1]), mat({ color: 0x265286 })); bb.rotation.y = -Math.PI / 2; bb.position.set(cx1 - 0.045, (WIN_ROWS[0][1] + WIN_ROWS[1][0]) / 2, 0); room.add(bb); }
    }
    /* Henry: both end walls have the two rows of clerestory windows and a plain band below the rafters; the star pattern does not continue into the gable */
    /* Henry: both end walls have the two rows of windows (real openings, glass you can see through) and a plain band below the rafters */
    for (const [xw, dir, rows] of [[cx1 - 0.06, -1, WIN_ROWS], [cx0 + 0.12, 1, WIN_ROWS.slice(1)]]) for (const [y0, y1] of rows) {
      const wb = new THREE.Mesh(new THREE.PlaneGeometry(2 * NH - 0.8, y1 - y0), daylit(mat({ map: tex(clere, 7, 1), transparent: true, depthWrite: false, side: THREE.DoubleSide }))); wb.rotation.y = dir * Math.PI / 2; wb.position.set(xw, (y0 + y1) / 2, 0); room.add(wb); }   /* Henry (Dec 15, T117d): end-wall panes glow like s07's daylight (kit.js daylit) */
    /* Henry (Dec 23, T173): no gaps: the east wall's panes sit 8 cm behind the outside face, so at a slant you looked in past their edges: wood strips close the window sides */
    for (const [y0, y1] of WIN_ROWS) { const e = NH - 0.4, wm = mat({ color: 0x7f5326 });
      for (const y of [y0, y1]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 2 * e), wm); r.rotation.x = -Math.PI / 2; r.position.set(cx1 - 0.02, y, 0); ext.add(r); }
      for (const z of [-e, e]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.09, y1 - y0), wm); r.position.set(cx1 - 0.02, (y0 + y1) / 2, z); ext.add(r); } }
    /* Henry (Dec 23, T173): the same at the circus west end above the hall roof: its panes sit 16 cm behind the outside face, and the end wall stopped 5 cm short of the
       clerestory walls (an open upright slit at both corners) */
    { const [y0, y1] = WIN_ROWS[1], e = NH - 0.4, wm = mat({ color: 0x7f5326 });
      for (const y of [y0, y1]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 2 * e), wm); r.rotation.x = -Math.PI / 2; r.position.set(cx0 + 0.04, y, 0); ext.add(r); }
      for (const z of [-e, e]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.18, y1 - y0), wm); r.position.set(cx0 + 0.04, (y0 + y1) / 2, z); ext.add(r); }
      for (const s2 of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.1, S.clereTop - S.aisleTop, 0.1), mat({ map: tex(siding, 0.1 / SIDING_TILE, 1) })); r.position.set(cx0 + 0.02, (S.clereTop + S.aisleTop) / 2, s2 * (NH + 0.01)); ext.add(r); } }
    /* Henry (Dec 5 2026): "the blue doesn't continue into the rafters": the gable above the top wall beam is bare wood like the roof boards (was plain navy). */
    for (const [xw, dir] of [[cx1 - 0.05, -1], [cx0 + 0.07, 1]]) {   /* no stars in the gable: wood boards, flush with the wall (was plain navy boards in the gable) */
      const tri = new THREE.Shape(); tri.moveTo(-NH, S.clereTop); tri.lineTo(NH, S.clereTop); tri.lineTo(0, S.ridge); tri.lineTo(-NH, S.clereTop);
      const tg = new THREE.Mesh(new THREE.ShapeGeometry(tri), mat({ map: tex(woodBoards, 0.25, 0.25), emissive: 0x2a1a0c, emissiveIntensity: 0.5, side: dir < 0 ? THREE.BackSide : THREE.FrontSide })); tg.rotation.y = Math.PI / 2; tg.position.x = xw; inn.add(tg); }
    // shared wall with the Sports Center (x = cx0), from the circus 360° looking west: the lower ~4.6 m between the nave posts is
    // OPEN framing (posts, diagonal braces, low wooden knee walls / benches, one full-height walk-through), so you can see straight
    // into the Sports Center (its hanging flags are visible). Above that: a band of blue boards, then star panels up to the vault.
    {
      const OPEN_TOP = 4.6, BAND_TOP = 6.4;
      const sh = endProfile();
      const hole = new THREE.Path(); hole.moveTo(-NH + 0.3, 0.01); hole.lineTo(NH - 0.3, 0.01); hole.lineTo(NH - 0.3, OPEN_TOP); hole.lineTo(-NH + 0.3, OPEN_TOP); hole.lineTo(-NH + 0.3, 0.01); sh.holes.push(hole);
      { const [y0, y1] = WIN_ROWS[1]; const w = new THREE.Path(); w.moveTo(-NH + 0.4, y0); w.lineTo(NH - 0.4, y0); w.lineTo(NH - 0.4, y1); w.lineTo(-NH + 0.4, y1); w.lineTo(-NH + 0.4, y0); sh.holes.push(w); }   /* v8: the high window row goes right through */
      sh.holes.push(holePath(doorHole('gym-circus', -1)));
      const g = new THREE.ShapeGeometry(sh); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 3, p.getY(i) / 3);
      const wIn = new THREE.Mesh(g, mat({ map: tex(starWall, 0.6, 0.6) }));   /* Henry (Dec 11, T091): with the gymnastics doorway in the north aisle (the hole pushed above) */   /* Henry (Dec 11, T084): same star size as the long walls (5 m tile; was 0.35 = 8.6 m) */ wIn.rotation.y = Math.PI / 2; wIn.position.x = cx0 + 0.04; inn.add(wIn);
      const wOut = new THREE.Mesh(g.clone(), mat({ map: tex(woodBoards, 1, 1) })); wOut.rotation.y = Math.PI / 2; wOut.position.x = cx0 - 0.04; root.add(wOut);
      /* Henry (Dec 23, T155): "more realistic": the circus blue bands are 0x265286 now (was 0x1f3f8c, too purple beside the 360 s07), the same as the Blender room */
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.12, BAND_TOP - OPEN_TOP, 2 * NH - 0.6), mat({ color: 0x265286 })); band.position.set(cx0 + 0.08, (OPEN_TOP + BAND_TOP) / 2, 0); inn.add(band);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 2 * NH), mat({ color: 0x7f5326 })); head.position.set(cx0, OPEN_TOP, 0); root.add(head);
      /* Henry (Dec 5 2026): 5 bays at the measured post positions (data.js CIRCUS_POSTS.west), NW corner post yellow, SW red; posts run up to the windows like the photo */
      const WZ = POSTS.west.at.map(a => -NH + 0.3 + a * (2 * NH - 0.6)), nOpen = WZ.length - 1;
      for (let k = 0; k <= nOpen; k++) {
        const z = WZ[k], bw = k < nOpen ? WZ[k + 1] - z : 0;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, S.clereTop - 3.0, 0.3), mat({ color: k % 2 ? 0xd8262b : 0xf2d21f })); post.position.set(cx0 + 0.12, (S.clereTop - 3.0) / 2, z); root.add(post);
        if (k < nOpen) {
          if (k !== 2) {   // knee wall + bench in every bay except one walk-through (the middle bay)
            const knee = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.05, bw - 0.3), mat({ map: tex(woodBoards, 1, 1) })); knee.position.set(cx0, 0.52, z + bw / 2); root.add(knee);
            const bench = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, bw - 0.4), mat({ color: 0xd9b25a })); bench.position.set(cx0 + 0.35, 0.45, z + bw / 2); inn.add(bench);
          }
          if (k === 0 || k === nOpen - 1) { const len = Math.hypot(bw, OPEN_TOP - 1.1); const br = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, len), mat({ color: 0x7f5326 }));
            br.position.set(cx0, 1.1 + (OPEN_TOP - 1.1) / 2, z + bw / 2); br.rotation.x = (k === 0 ? 1 : -1) * Math.atan2(OPEN_TOP - 1.1, bw); root.add(br); }
        }
      }
      /* Henry (Dec 23, T173): "make sure their aren't gaps that you can see the inside from ... between the wall and ceilings". The hall's roof is higher than the circus
         aisle roofs, and nothing closed the hall's east gable above them: from the soccer field side you looked in over the aisle roofs, 55 m through the hall.
         Now the outside siding runs from the aisle roof up to the hall roof (inside the nave the gable is behind the shared wall, unchanged). */
      { const hallY = z => S.westEave + (S.westRidge - S.westEave) * (1 - Math.abs(z) / H), aisleY = z => S.aisleTop + (S.aisleEave - S.aisleTop) * (Math.abs(z) - NH) / (H - NH);
        const zE = (() => { for (let z = H; z > NH; z -= 0.01) if (hallY(z) > aisleY(z)) return z; return NH; })();
        for (const s2 of [-1, 1]) { const g = new THREE.Shape(); g.moveTo(s2 * NH, aisleY(NH) - 0.08); g.lineTo(s2 * zE, aisleY(zE) - 0.08); g.lineTo(s2 * zE, hallY(zE)); g.lineTo(s2 * NH, hallY(NH)); g.lineTo(s2 * NH, aisleY(NH) - 0.08);
          const gm = new THREE.ExtrudeGeometry(g, { depth: 0.04, bevelEnabled: false }), uv = gm.attributes.uv, p = gm.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 4, p.getY(i) / 4);
          const w = new THREE.Mesh(gm, mat({ map: tex(siding, 4 / SIDING_TILE, 4 / SIDING_TILE) })); w.rotation.y = -Math.PI / 2; w.position.set(cx0 + 0.02, -0.004, 0); ext.add(w); } }   // 4 cm thick across the line where both roofs end, so no 2 cm slit is left beside it
      // the aisles beside the nave stay closed at the shared wall (boards both sides)
      for (const s2 of [-1, 1]) inn.add(wallWithDoors([cx0 + 0.05, s2 * NH], [cx0 + 0.05, s2 * (H - 0.1)], [S.aisleTop, S.aisleEave], s2 < 0 ? ['gym-circus'] : [], mat({ map: tex(woodBoards, 1, 1) }), [3, 3]));
    }
  return { endProfile };
}
