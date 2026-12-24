// Outdoor object kind 'pool' (used by EXTRAS entries with type: 'pool').
import * as THREE from 'three';
import { PALETTE, groundMaterial, scaleUV, paintedTexture } from '../core/materials.js';
import { chainLink } from '../core/chainlink.js';
import { redBench } from './benches.js';

const DECK = 0.05;   // top of the concrete deck in the pool's own frame (box 0.6 thick centred on -0.25)

export function pool(e, g) {   // outdoor pool: deck, recessed water with brick coping, lane rope, slide, lifeguard chair, benches, chain-link fence
    const P0 = new THREE.Group(); P0.position.y = e.lift || 0; g.add(P0); const W = e.w, D = e.d, [PW, PD] = e.water, PX = e.waterX || 0, M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
    const dm = M(0xc9b79c), x0 = PX - PW / 2, x1 = PX + PW / 2;   /* deck as a frame round the water so the water shows */
    /* Henry (Dec 5, T040d): better ground textures everywhere. e.photo: the deck is the real tan concrete under the 22 Pool 360 (ground/concrete.jpg, UVs in metres).
       The 360 shows saw-cut joints straight across the south deck, from the coping to the lawn, about 3.6 m apart (3.2-3.9 m depending on the
       camera height) and ~2 cm wide, one ~1.7 m west and one ~1.9 m east of the camera: drawn across both long decks at local x = 0.6 + 3.6 k. The end decks are
       not close to any 360, so they get plain concrete (no joints guessed). */
    const JT = 3.6, jtex = e.photo ? paintedTexture('pooldeck', 1024, 1024, ['concrete'], (g, w, h, paint) => { g.fillStyle = paint('concrete', w / JT); g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(58,44,30,0.6)'; g.fillRect(0, 0, 6, h); g.fillStyle = 'rgba(255,245,230,0.10)'; g.fillRect(6, 0, 2, h); }) : null;
    if (jtex) jtex.wrapS = jtex.wrapT = THREE.RepeatWrapping;
    const jmat = jtex ? new THREE.MeshStandardMaterial({ map: jtex, roughness: 0.9 }) : null;
    /* Henry (Dec 6, T043): "I believe so" (joints across the end decks too): the two end decks get the same 2 cm saw-cuts, same 3.6 m spacing,
       running across the deck (from the coping out to the edge, along local x) at local z = 3.6 k (one on the pool's centre line; no 360 shows
       where they really are, so the positions are a guess, OPEN in zones/pool/NOTES.md). Same painted concrete, line turned 90 degrees. */
    const jtexE = e.photo ? paintedTexture('pooldeck_end', 1024, 1024, ['concrete'], (g, w, h, paint) => { g.fillStyle = paint('concrete', w / JT); g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(58,44,30,0.6)'; g.fillRect(0, 0, w, 6); g.fillStyle = 'rgba(255,245,230,0.10)'; g.fillRect(0, 6, w, 2); }) : null;
    if (jtexE) jtexE.wrapS = jtexE.wrapT = THREE.RepeatWrapping;
    const jmatE = jtexE ? new THREE.MeshStandardMaterial({ map: jtexE, roughness: 0.9 }) : null;
    let di = 0; for (const [cx, cz, w, d] of [[(-W / 2 + x0) / 2, 0, x0 + W / 2, D], [(x1 + W / 2) / 2, 0, W / 2 - x1, D], [PX, (-D / 2 - PD / 2) / 2, PW, D / 2 - PD / 2], [PX, (D / 2 + PD / 2) / 2, PW, D / 2 - PD / 2]]) { const long = di++ >= 2;
      const geo = new THREE.BoxGeometry(w, 0.6, d); if (e.photo) long ? scaleUV(geo, w / JT, d / JT, (cx - w / 2 - 0.6) / JT, 0) : scaleUV(geo, w / JT, d / JT, (cx - w / 2) / JT, -(d / 2) / JT);   // T043: end decks in joint units too, v = -z / JT, so a joint at z = 3.6 k
      const dk = new THREE.Mesh(geo, e.photo ? (long ? jmat : jmatE) : dm); dk.position.set(cx, -0.25, cz); P0.add(dk); }
    const basin = new THREE.Mesh(new THREE.BoxGeometry(PW, 0.2, PD), M(0x3fa9c2)); basin.position.set(PX, -1.6, 0); P0.add(basin);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(PW, PD), new THREE.MeshStandardMaterial({ color: 0x5fd0dc, emissive: 0x2a9fb0, emissiveIntensity: 0.35, roughness: 0.15, metalness: 0.1 })); water.rotation.x = -Math.PI / 2; water.position.set(PX, -0.05, 0); P0.add(water);
    const brick = M(0xa8402e); for (const [bx, bz, bw, bd] of [[PX, -PD / 2 - 0.3, PW + 1.2, 0.6], [PX, PD / 2 + 0.3, PW + 1.2, 0.6], [PX - PW / 2 - 0.3, 0, 0.6, PD], [PX + PW / 2 + 0.3, 0, 0.6, PD]]) { const b2 = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.08, bd), brick); b2.position.set(bx, 0.06, bz); P0.add(b2); }
    /* Photos 60b343ca6d (2016), 28247cc68c + the s22 360 (T026): a dark-blue tile band runs round the water just inside the red-brick coping */
    { const tb = M(PALETTE.paint.blue); for (const [bx, bz, bw, bd] of [[PX, -PD / 2 + 0.09, PW, 0.18], [PX, PD / 2 - 0.09, PW, 0.18], [x0 + 0.09, 0, 0.18, PD - 0.36], [x1 - 0.09, 0, 0.18, PD - 0.36]]) { const t2 = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.02, bd), tb); t2.position.set(bx, -0.035, bz); P0.add(t2); } }
    for (const lz of [-PD / 6, PD / 6]) { const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, PW, 8), new THREE.MeshStandardMaterial({ color: 0x2f5fc4 })); rope.rotation.z = Math.PI / 2; rope.position.set(PX, 0.0, lz); P0.add(rope); }
    const wht = M(0xf2f2f2), red = M(0xb3342a);
    /* slide, center stand and lifeguard tower placed from the 22 Pool Program 360 (bearing + dip from camera at map 1612.7,1605.1) */
    { const sl = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 2.9), wht); sl.position.set(-4.35, 1.35, -7.5); sl.rotation.x = 0.71; P0.add(sl);
      for (const sx of [-0.42, 0.42]) { const rl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.25, 2.9), wht); rl.position.set(-4.35 + sx, 1.5, -7.5); rl.rotation.x = 0.71; P0.add(rl);
        const lp = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.4, 0.07), wht); lp.position.set(-4.4 + sx * 0.8, 1.2, -9.1); lp.rotation.x = -0.12; P0.add(lp); }
      for (let k = 1; k <= 6; k++) { const rg = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.05), wht); rg.position.set(-4.4, k * 0.36, -9.1 - (k * 0.36 - 1.2) * 0.12); P0.add(rg); }
      const pl = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.6), wht); pl.position.set(-4.4, 2.3, -8.9); P0.add(pl); }
    { const sx0 = 0.1, sz0 = -7.9; for (const dx of [-0.3, 0.3]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.1, 0.06), wht); lg.position.set(sx0 + dx, 1.05, sz0); P0.add(lg); }
      for (let k = 1; k <= 5; k++) { const rg = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.04), wht); rg.position.set(sx0, k * 0.36, sz0); P0.add(rg); }
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.5), wht); seat.position.set(sx0, 2.1, sz0 + 0.15); P0.add(seat); }
    { const tx0 = 16.8, tz0 = 1.9, g2 = new THREE.Group(); g2.position.set(tx0, 0, tz0); P0.add(g2);
      for (const dx of [-0.75, 0.75]) for (const dz of [-0.75, 0.75]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.9, 0.1), wht); lg.position.set(dx * 0.85, 0.95, dz * 0.85); lg.rotation.z = -dx * 0.08; lg.rotation.x = dz * 0.08; g2.add(lg); }
      for (const y of [0.5, 1.1]) for (const dz of [-0.65, 0.65]) { const br = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.06), wht); br.position.set(0, y, dz); g2.add(br); }
      const deck = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 1.3), wht); deck.position.set(0, 1.9, 0); g2.add(deck);
      for (const [rx, rz, rw, rd] of [[0, -0.62, 1.3, 0.05], [0, 0.62, 1.3, 0.05], [0.62, 0, 0.05, 1.3]]) { const rr = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.05, rd), wht); rr.position.set(rx, 2.55, rz); g2.add(rr);
        for (const t of [-0.6, 0.6]) { const pp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.65, 0.05), wht); pp.position.set(rw > rd ? t : rx, 2.22, rw > rd ? rz : t); g2.add(pp); } }
      const ch2 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.55), M(0xf4f4f0)); ch2.position.set(0.1, 2.2, 0); g2.add(ch2);
      for (let k = 1; k <= 5; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.9), wht); st.position.set(0.95 - k * 0.04, k * 0.34, 0); g2.add(st); }
      /* Henry (Dec 10, physics check): the chair's steps hung in the air; two ladder rails from the ground to the seat now carry them. */
      for (const z of [-0.45, 0.45]) { const rl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.95, 0.06), wht); rl.position.set(0.95 - 0.12, 0.97, z); rl.rotation.z = 0.04 / 0.34 * 0.5; g2.add(rl); } }
    for (const [bx, bz, ry] of [[W / 2 - 1.5, -3, Math.PI / 2], [W / 2 - 1.5, 3, Math.PI / 2]]) {   /* T185: the two west-end ones that were in this list moved to the measured places below */   /* the two south-deck benches that were here faced away from the pool: replaced by the 4 below (T006) */ 
      /* Photos 60b343ca6d, 50e0957f51, afe2069a23 (2015-2016) + the s22 360 (T026): every red pool bench is the same type, red slats with pale concrete
         end pedestals and a slatted backrest. Same place and facing as before (back on local -z); whether these end benches stay is question pool-end-benches. */
      /* T156b (Henry Dec 23: "prioritize the use of blender to update the models to be more realistic"): the Blender bench (kinds/benches.js redBench, 360 s22);
         same places and facing. It has its back on local +z, hence + PI; it stands on the deck's top (0.05), its legs were 5 cm inside the concrete */
      P0.add(redBench(bx, DECK, bz, ry + Math.PI)); }
    /* Henry (T006, Nov 28): "the benches on the south end of the pool model are facing the wrong way and there should be 4 of them" / "the benches still face away from the pool".
       The south end is the deck on the 360 camera's side (s22 stands on the south deck; the pool house is north). The real 360 shows 4 red-slat benches with pale
       concrete ends in a row along the outer (south) edge of that deck, backs to the lawn, seats facing north across the deck to the water. Measured from the 360
       (bearing + dip, camera 1.6 m): all ~2 m south of the camera, at about 7.7 m west, 0.9 m west, 5.3 m east and 12.1 m east of it along the pool.
       Each bench's back-rest is on its +z (south) side, so the sitter faces -z (north), toward the pool. */
    for (const bx of [-8.4, -1.6, 4.5, 11.4]) P0.add(redBench(bx, DECK, D / 2 - 0.75, 0));   // T156b (Henry Dec 23): the Blender bench; s22 shows these four from close up
    /* Henry (T006, Nov 28: "there should be 4 of them", about the south end, which stays as it is) judged the benches by the real 360, so the other two sides follow it too
       (T185, Dec 23): 360 s22 shows three in front of the tent at the west end (bearings 278.7, 296.6, 308.4 from the camera) and, on the north deck, one left of the slide (336.3) and a
       row of three in front of the pool house's west part (22.1, 28.2, 34.0), all on the outer edge of the deck with their backs to the lawn. NAIP 2019 shows the
       same red strips at the west end and the north deck (the row then stood ~3 m further west). Placed from the bearings on the deck's edge, about +-0.7 m.
       The west end had two at bz -3 / 3. The benches on the east end are not in s22: still question pool-end-benches, not touched. */
    for (const bz of [6.85, 1.2, -3.4]) P0.add(redBench(-W / 2 + 0.75, DECK, bz, -Math.PI / 2));   // west end, facing east to the water
    for (const bx of [-9.9, 4.9, 7.1, 9.3]) P0.add(redBench(bx, DECK, -D / 2 + 0.75, Math.PI));   // north deck, facing south to the water
    /* Henry (Dec 10 area review, T056): the real 360 s22 shows a low galvanized chain-link fence (posts about every 3 m, a top rail, no middle rail)
       whose top rail stays below the camera's eye level: about 4 ft (1.22 m). The model's fence was a 1.8 m translucent grey sheet that rose
       above eye height. Same place as before (deck edge; the real south fence stands further out on the lawn, question pool-south-fence, not moved).
       Posts reach down to the deck's underside, like the deck itself. Shared builder core/chainlink.js. */
    /* Henry (Dec 19 map note, T143): "the pool house/bathroom should be within the fence, but it might stick out from it? (like the fence on each
       side of it". e.fence = { north: local z of the north run, gap: [x0, x1] where the run stops at the pool house's side walls }: the north run
       moves out onto the lawn and meets the house on each side, and the west/east runs are carried out to it. Without e.fence: the deck edge. */
    const FN = (e.fence && e.fence.north) ?? -D / 2, FG = e.fence && e.fence.gap;
    const northRuns = FG ? [[-W / 2, FN, FG[0], FN], [FG[1], FN, W / 2, FN]] : [[-W / 2, FN, W / 2, FN]];
    chainLink(P0, [...northRuns, [-W / 2, D / 2, W / 2, D / 2], [-W / 2, FN, -W / 2, D / 2], [W / 2, FN, W / 2, D / 2]], { h: 1.22, y0: 0.05, base: -0.55, style: 'galvanized' });
      /* v8 (Henry, pool 360): the 4 benches stand on the far (east) end deck past the end of the pool, in a row, facing back along the lanes toward the pool */
    /* T156b (Henry Dec 23): these four were plain brown planks; no photo shows a brown bench here, every pool bench in 360 s22 and 60b343ca6d / 50e0957f51 /
       afe2069a23 is the red one on concrete ends, so they get it too. Place, facing (back on the east side) and 2.4 m length unchanged; whether they
       stood here at all is still question pool-end-benches (s22 shows none on this deck). */
    for (const bz of [-7.2, -2.4, 2.4, 7.2]) P0.add(redBench(PX + PW / 2 + 3.4, DECK, bz, Math.PI / 2, 2.4));
  }
