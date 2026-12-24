// Circus floor, aisle ceilings and walls, weight-lifting room, backstage room, star-painted doors.
// Part of the Sports Center + Circus zone; called in order by ./index.js. Read ./NOTES.md before changing.
import * as THREE from 'three';
import { CIRCUS_DOORS } from './data.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { wallWithDoors, doorHole, holePath } from './doors.js';

export function buildCircusAisles(k) {
  const { S, mat, floorTex, woodBoards, starWall, tex, quad, inn, room, cx0, cx1, L, CX, H, NH, SOUTH_OPEN_X, NORTH_OPEN_X, POSTS } = k;
    // floor
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(L, 2 * H), mat({ map: tex(floorTex, L / 8, 2 * H / 8), roughness: 0.55 })); fl.rotation.x = -Math.PI / 2; fl.position.set(CX, 0.01, 0); room.add(fl);   /* T155: stand-in of the Blender floor */
    /* Henry (Dec 15, T117d): s07 shows a sealed, slightly polished slab with soft window reflections; roughness 0.55 (was 0.7) gives a faint sheen
       without mirror glare (the viewer's sky environment is not blocked indoors, so lower would read as wet). Slab extent unchanged (question for Henry, T117). */
    // aisle ceilings (underside of the lean-to roofs) in warm wood
    for (const s of [-1, 1]) inn.add(quad([cx0, S.aisleEave - 0.05, s * (H - 0.05)], [cx1, S.aisleEave - 0.05, s * (H - 0.05)], [cx1, S.aisleTop - 0.05, s * NH], [cx0, S.aisleTop - 0.05, s * NH], mat({ map: tex(woodBoards, 1, 1) }), [3, 3]));
    // aisle outer walls inside: wood with bright door openings
    for (const s of [-1, 1]) inn.add(wallWithDoors([s > 0 ? SOUTH_OPEN_X : cx0, s * (H - 0.06)], [s > 0 ? cx1 : NORTH_OPEN_X, s * (H - 0.06)], S.aisleEave, s > 0 ? ['weight-room'] : [], mat({ map: tex(woodBoards, 1, 1) }), [3, 3]));   /* Henry (Dec 11, T091): with the weight room doorway */
    /* Henry (v9 auto): north aisle wall open from NORTH_OPEN_X to the NE corner ("totally open, no wall"), so the door at CX + 3 is gone */
    for (const dx of [-11]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.6), mat({ color: 0x8a9a78, emissive: 0x3a4a2a, emissiveIntensity: 0.3 })); d.position.set(CX + dx, 1.3, -(H - 0.1)); inn.add(d); }
    { const d = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.7), mat({ color: 0x8a9a78, emissive: 0x3a4a2a, emissiveIntensity: 0.3 })); d.rotation.y = Math.PI; d.position.set(cx0 + 3.2, 1.35, H - 0.1); inn.add(d); }
    // weight-lifting room in the south aisle, east end (behind the doors): walls, rubber floor, benches and racks
    { const wx0 = cx1 - 11, wx1 = cx1 - 4.6, z0 = NH + 0.3, z1 = H - 0.3, wall = mat({ color: 0xe9e4d4 });
      const wf = new THREE.Mesh(new THREE.PlaneGeometry(wx1 - wx0, z1 - z0), mat({ color: 0x2a2a2a, roughness: 0.95 })); wf.rotation.x = -Math.PI / 2; wf.position.set((wx0 + wx1) / 2, 0.03, (z0 + z1) / 2); inn.add(wf);
      inn.add(quad([wx0, 0, z0], [wx1, 0, z0], [wx1, S.aisleTop - 0.1, z0], [wx0, S.aisleTop - 0.1, z0], wall, [3, 3]));
      inn.add(quad([wx0, 0, z0], [wx0, 0, z1], [wx0, S.aisleEave, z1], [wx0, S.aisleEave, z0], wall, [3, 3]));
      for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 0.35), mat({ color: 0x1e1e1e })); b.position.set(wx0 + 2 + k * 3, 0.45, (z0 + z1) / 2); inn.add(b);
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.0, 6), mat({ color: 0xaaaaaa, metalness: 0.8 })); bar.rotation.x = Math.PI / 2; bar.position.set(wx0 + 2 + k * 3, 1.05, (z0 + z1) / 2); inn.add(bar);
        for (const sg of [-1, 1]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 16), mat({ color: 0x111111 })); pl.rotation.x = Math.PI / 2; pl.position.set(wx0 + 2 + k * 3, 1.05, (z0 + z1) / 2 + sg * 0.85); inn.add(pl); } }
      const rack = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.0, 0.5), mat({ color: 0x333333, metalness: 0.5 })); rack.position.set(wx0 + 1.6, 0.5, z1 - 0.4); inn.add(rack); }   /* Henry (Dec 11, T091): the rack (a guess) stood right behind the doors, which open now: moved to the west end of the same wall (was wx1 - 1.6) */

    /* Henry 1:10 PM markup: circus backstage room west of the weight room and a storage closet/shed east of it, both in the south aisle */
    { const z0 = NH + 0.3, z1 = H - 0.3, wall = mat({ color: 0x3a2c22 }), wall2 = mat({ color: 0xe9e4d4 });
      const bx0 = cx1 - 21.2, bx1 = cx1 - 11.0;   /* backstage ~10 m (estimate) */
      /* Henry (Dec 11, T083): the backstage door opens (data.js opens: true): its room's north wall and the curtain get the same doorway, and the 0.3 m gap
         between the nave wall and this wall is lined (dark boards) so the doorway reads as one passage. (was: one wall quad and one 3 m curtain) */
      const bd = CIRCUS_DOORS.find(d => d.id === 'backstage' && d.opens);
      if (!bd) inn.add(quad([bx0, 0, z0], [bx1, 0, z0], [bx1, S.aisleTop - 0.1, z0], [bx0, S.aisleTop - 0.1, z0], wall, [3, 3]));
      else { const d0 = bd.x - bd.width / 2, d1 = bd.x + bd.width / 2, top = S.aisleTop - 0.1;
        inn.add(quad([bx0, 0, z0], [d0, 0, z0], [d0, top, z0], [bx0, top, z0], wall, [3, 3])); inn.add(quad([d1, 0, z0], [bx1, 0, z0], [bx1, top, z0], [d1, top, z0], wall, [3, 3]));
        inn.add(quad([d0, bd.height, z0], [d1, bd.height, z0], [d1, top, z0], [d0, top, z0], wall, [3, 3]));
        const lin = mat({ color: 0x2a2018 }); for (const x of [d0, d1]) inn.add(quad([x, 0, NH], [x, 0, z0], [x, bd.height, z0], [x, bd.height, NH], lin)); inn.add(quad([d0, bd.height, NH], [d1, bd.height, NH], [d1, bd.height, z0], [d0, bd.height, z0], lin)); }
      inn.add(quad([bx0, 0, z0], [bx0, 0, z1], [bx0, S.aisleEave, z1], [bx0, S.aisleEave, z0], wall, [3, 3]));
      if (!bd) { const curtain = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.2), mat({ color: 0x5a1020 })); curtain.position.set((bx0 + bx1) / 2, 1.6, z0 - 0.04); inn.add(curtain); }
      else { const c0 = (bx0 + bx1) / 2 - 1.5, c1 = (bx0 + bx1) / 2 + 1.5, d0 = bd.x - bd.width / 2, d1 = bd.x + bd.width / 2;
        for (const [a, b] of [[c0, Math.min(c1, d0)], [Math.max(c0, d1), c1]]) if (b - a > 0.05) { const cp = new THREE.Mesh(new THREE.PlaneGeometry(b - a, 3.2), mat({ color: 0x5a1020 })); cp.position.set((a + b) / 2, 1.6, z0 - 0.04); inn.add(cp); }
        if (bd.height < 3.2) { const cp = new THREE.Mesh(new THREE.PlaneGeometry(d1 - d0, 3.2 - bd.height), mat({ color: 0x5a1020 })); cp.position.set((d0 + d1) / 2, (3.2 + bd.height) / 2, z0 - 0.04); inn.add(cp); } }
      const bf = new THREE.Mesh(new THREE.PlaneGeometry(bx1 - bx0, z1 - z0), mat({ color: 0x3b2f26 })); bf.rotation.x = -Math.PI / 2; bf.position.set((bx0 + bx1) / 2, 0.025, (z0 + z1) / 2); inn.add(bf);
      for (let k = 0; k < 4; k++) { const rk = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.9, 0.5), mat({ color: 0x2a2a2a })); rk.position.set(bx0 + 1.5 + k * 2.3, 0.95, z1 - 0.35); inn.add(rk); }
      const sx0 = cx1 - 4.6, sx1 = cx1 - 0.3;   /* storage closet / shed */
      /* Henry (Dec 23, T091): the shed door opens (data.js opens: true): same doorway through the shed's wall, the 0.3 m gap lined (as at the backstage door) */
      const sdr = CIRCUS_DOORS.find(d => d.id === 'shed' && d.opens);
      if (!sdr) inn.add(quad([sx0, 0, z0], [sx1, 0, z0], [sx1, S.aisleTop - 0.1, z0], [sx0, S.aisleTop - 0.1, z0], wall2, [3, 3]));
      else { const d0 = sdr.x - sdr.width / 2, d1 = sdr.x + sdr.width / 2, h = sdr.height, top = S.aisleTop - 0.1, lin = mat({ color: 0x2a2018 });
        for (const [a, b, y] of [[sx0, d0, 0], [d1, sx1, 0], [d0, d1, h]]) inn.add(quad([a, y, z0], [b, y, z0], [b, top, z0], [a, top, z0], wall2, [3, 3]));
        for (const x of [d0, d1]) inn.add(quad([x, 0, NH], [x, 0, z0], [x, h, z0], [x, h, NH], lin)); inn.add(quad([d0, h, NH], [d1, h, NH], [d1, h, z0], [d0, h, z0], lin)); }
      inn.add(quad([sx0, 0, z0], [sx0, 0, z1], [sx0, S.aisleEave, z1], [sx0, S.aisleEave, z0], wall2, [3, 3]));
      /* Henry (Dec 23, T091): "no gaps": the east wall of the south aisle is drawn from outside only, so through the open shed door you looked straight out: boards on its inside */
      { const xe = cx1 - 0.04; inn.add(quad([xe, 0, z0], [xe, 0, H - 0.06], [xe, S.aisleEave - 0.05, H - 0.06], [xe, S.aisleTop - 0.1, z0], wall2, [3, 3])); }
      if (!sdr) { const sd = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), mat({ color: 0x6a5038 })); sd.position.set((sx0 + sx1) / 2, 1.1, z0 - 0.04); inn.add(sd); } }
    /* Henry (07 Circus pins): double doors in the nave's south wall into the backstage and into the circus shed; a door from the north aisle into gymnastics */
    /* Henry: the doors are star-painted and blend into the wall: draw only their outlines + a centre seam */
    /* (was: outlines at x 28.7 and 42.3, 1.8 x 2.45 m, two knobs at 1.1 m) */
    /* Henry (Dec 11, T084): doors from data.js CIRCUS_DOORS (backstage moved to x 27.9, shed to x 40.65, sizes from the circus 360 s07). Each leaf is its own
       group pivoting on its hinge jamb (userData: hinge, swing, openAngle about y) so T083 can swing it; closed here. The front is the same star texture as the
       wall bay behind it, lined up so only the thin outlines and the seam show (Henry: blends into the wall); the back is bare grey (seen edge-on in the
       2014 video when open). The wall behind stays closed (Henry Dec 11: the backstage is enclosed now). */
    { const ln = mat({ color: 0x0e1a3a }), back = mat({ color: 0x8d8c86 }), metal = mat({ color: 0xd0d0cc, metalness: 0.7, roughness: 0.4 }), starM = mat({ map: tex(starWall, 1, 1) });
      for (const d of CIRCUS_DOORS) {
        const s = d.wall === 'south' ? 1 : -1, zf = s * (NH - 0.05), x0 = d.x - d.width / 2, lw = d.width / d.leaves.length, h = d.height;
        const bayX0 = POSTS[s][d.bay];   /* the bay's star panel (circus-nave.js) starts its texture at this post: line the leaf stars up with it */
        const door = new THREE.Group(); door.name = 'circus-door-' + d.id; door.userData.door = d; inn.add(door);
        d.leaves.forEach((lf, li) => {
          const la = x0 + li * lw, lb = la + lw, hx = lf.hinge === 'west' ? la : lb, a = la - hx, b = lb - hx;
          const leaf = new THREE.Group(); leaf.name = door.name + '-leaf' + li; leaf.position.set(hx, 0, zf);
          leaf.userData = { hinge: lf.hinge, swing: lf.swing, width: lw, height: h, axis: 'y', openAngle: (lf.hinge === 'west' ? -1 : 1) * s * (lf.swing === 'in' ? 1 : -1) * Math.PI / 2, fixedDoor: !d.opens };   /* Henry (Dec 11, T083): fixedDoor = core/doors.js leaves it shut */
          const front = quad([a, 0, 0], [b, 0, 0], [b, h, 0], [a, h, 0], starM, [5, 5]); const uv = front.geometry.attributes.uv;
          for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) + (la - bayX0) / 5);
          front.userData.doorLeaf = true; leaf.add(front);   /* Henry (Dec 11, T091): the shut door stops the walker */
          leaf.add(quad([a, 0, s * 0.035], [b, 0, s * 0.035], [b, h, s * 0.035], [a, h, s * 0.035], back));
          const free = lf.hinge === 'west' ? b : a, hingeE = lf.hinge === 'west' ? a : b;
          for (const [w2, h2, x, y] of [[lw, 0.03, (a + b) / 2, h - 0.015], [0.03, h, hingeE, h / 2], [0.015, h, free, h / 2]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w2, h2, 0.02), ln); m.position.set(x, y, -s * 0.005); leaf.add(m); }
          if (li === 0) { const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.04), metal); bolt.position.set(free - Math.sign(b - a) * 0.04, d.latchY, -s * 0.02); leaf.add(bolt); }
          door.add(leaf);
        });
      } }
    /* Henry (07 Circus pins: a door from the north aisle into gymnastics; Dec 11, T091): it opens now and is the same door as the one in the middle of the gym's end wall
       (LOCKED), so the panel moved from z -16.5 to -15.45: data.js SC_DOORS gym-circus */
  return { fl };
}
