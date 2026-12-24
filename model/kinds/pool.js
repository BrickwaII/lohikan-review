// Outdoor object kind 'pool' (used by EXTRAS entries with type: 'pool').
import * as THREE from 'three';
import { PALETTE, groundMaterial, scaleUV, paintedTexture } from '../core/materials.js';
import { chainLink } from '../core/chainlink.js';
import { redBench } from './benches.js';
import { gltfAsset } from './gltf.js';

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
    /* T188 (Dec 23), real 360 s22 (2013): dark blue lane lines on the pool floor show through it (six, 2.35 m apart, read off
       the 360 with the water's refraction taken out, +-0.3 m; that they stop 1.5 m short of the ends with a cross bar is the usual pattern, only seen at the west end).
       The lines are painted into the water's own picture, so they cannot flicker against it. The water stays at -0.05: any lower and the lawn under the deck's edge shows. */
    const WY = -0.05, lines = paintedTexture('poolwater', 1024, 512, [], (g, w, h) => { const X = v => (v - x0) / PW * w, Z = v => (v + PD / 2) / PD * h, r = (a, b, c, d) => g.fillRect(X(a), Z(b), X(c) - X(a), Z(d) - Z(b));
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#4f8fc4';
      for (let k = 0; k < 6; k++) { const z = 6.1 - 2.35 * k; r(x0 + 1.5, z - 0.13, x1 - 1.5, z + 0.13); for (const x of [x0 + 1.5, x1 - 1.76]) r(x, z - 0.45, x + 0.26, z + 0.45); } });
    const water = new THREE.Mesh(new THREE.PlaneGeometry(PW, PD), new THREE.MeshStandardMaterial({ color: 0x5fd0dc, map: lines, emissive: 0x2a9fb0, emissiveMap: lines, emissiveIntensity: 0.35, roughness: 0.15, metalness: 0.1 })); water.rotation.x = -Math.PI / 2; water.position.set(PX, WY, 0); P0.add(water);
    /* Photos 60b343ca6d (2016), 28247cc68c + the s22 360 (T026): a dark-blue tile band runs round the water just inside the red-brick coping */
    /* T188 (Dec 23): the coping was one plain red band 0.6 m wide with a flat blue strip lying on the water. s22 (2013), 7e2e2c6176 (2015) and 28247cc68c (2015) show single red
       bricks laid across the edge, 0.40 m long and 14.5 cm apart, pale joints, a rounded nose over the water, a pale mortar line along the deck, and under
       them an upright band of small dark blue tiles down to the water. One mesh, one picture, mitred corners. */
    P0.add(coping(x0, x1, PD / 2, WY));
    /* s22: white depth / no-diving tiles set in the coping and round white skimmer lids in the deck, seen on the south side only; what is written on them cannot be read in s22 */
    { const lid = M(0xe9e6dc); for (const [x, z] of [[-4.5, PD / 2 + 0.2], [5.5, PD / 2 + 0.2]]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.03, 0.3), lid); t.position.set(x, DECK + 0.012, z); P0.add(t); }
      for (const x of [-6.5, 1.55, 8.6]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 20), lid); c.position.set(x, DECK - 0.005, 7.5); P0.add(c); } }
    const wht = M(0xf2f2f2), red = M(0xb3342a);
    /* slide, center stand and lifeguard tower placed from the 22 Pool Program 360 (bearing + dip from camera at map 1612.7,1605.1) */
    /* T188 (Dec 23; Henry Dec 23: "it would probably be good to prioritize the use of blender to update the models to be more realistic"): slide, lane rope and
       ladder rails are the Blender asset assets/pool-gear (every number and its source in its spec.json), all from s22 (2013). The slide is moulded and swings east and back as it
       comes down, on one fat post, with a ladder and two round hand loops; its top stands ~1.4 m further west and its mouth right behind the coping. (It was a straight board at x -4.35.)
       One rope with blue and white floats, a red one here and there, along the south lanes: s22 and aeab70154d (2014) show one; the two plain blue bars at z +-PD/6 are gone.
       Bent steel ladder rails near both ends of the south side and the east end of the north side. Slide era: question pool-slide-era.
       The plain shapes below are the stand-in (far away, collisions, no glTF). */
    { const sg = new THREE.Group(), box = (p, w, h, d, x, y, z, m = wht) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); p.add(b); return b; };
      const ch = new THREE.Group(); ch.position.set(-5.2, 1.03, -7.95); ch.rotation.y = Math.atan2(1.5, 2.0); sg.add(ch); const tilt = new THREE.Group(); tilt.rotation.x = 0.63; ch.add(tilt);
      box(tilt, 0.66, 0.08, 3.1, 0, 0, 0); for (const sx of [-0.34, 0.34]) box(tilt, 0.05, 0.3, 3.1, sx, 0.13, 0);
      box(sg, 0.15, 1.7, 0.15, -5.93, 0.85, -8.6); box(sg, 0.6, 0.05, 0.45, -6.04, 1.96, -9.13);
      for (const sx of [-0.27, 0.27]) box(sg, 0.06, 2.55, 0.06, -6.04 + sx, 1.275, -9.5); for (let k = 1; k <= 6; k++) box(sg, 0.54, 0.04, 0.1, -6.04, 0.3 * k, -9.5);
      const rm = [M(0x1c54b2), M(0xecece4)]; for (let k = -13; k < 12; k++) { const a = Math.max(x0 + 0.3, -0.94 + 1.15 * k), b = Math.min(x1 - 0.3, -0.94 + 1.15 * (k + 1)); if (b > a) box(sg, b - a, 0.1, 0.1, (a + b) / 2, WY - DECK, 4.65, rm[(k + 26) % 2]); }
      const gear = gltfAsset('pool-gear', sg, { lods: [0, 32, 90], eager: false, far: 260, reach: 12 }); gear.position.y = DECK; P0.add(gear); }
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

/* T188: the brick coping and the tile band under it (360 s22, 2013): one profile swept round the water x0..x1, -hz..hz; WY = water height */
const PITCH = 0.145, NB = 8;   // m from brick to brick; bricks per picture
function coping(x0, x1, hz, WY) {
    const top = DECK + 0.022;   // [metres out from the water's edge, height, v in the picture]: tiles up, under the nose, round it, brick top, mortar line, down into the deck
    const prof = [[-0.015, WY - 0.03, 0], [-0.015, 0.01, 0.3], [-0.025, 0.012, 0.32], [-0.03, top - 0.022, 0.36], [-0.015, top - 0.004, 0.4], [0.02, top, 0.45], [0.38, top, 0.9], [0.39, top - 0.008, 0.92], [0.43, top - 0.012, 0.98], [0.432, DECK - 0.02, 1]];
    const P = [], U = [], I = [], C = [[x0, hz, -1, 1], [x1, hz, 1, 1], [x1, -hz, 1, -1], [x0, -hz, -1, -1]];
    for (let s = 0; s < 4; s++) { const A = C[s], B = C[(s + 1) % 4], ax = B[0] - A[0], az = B[1] - A[1], L = Math.hypot(ax, az), tx = ax / L, tz = az / L, n0 = P.length / 3, rep = Math.round(L / PITCH) / NB;
      for (const [o, y, v] of prof) for (const Q of [A, B]) { const x = Q[0] + Q[2] * o, z = Q[1] + Q[3] * o; P.push(x, y, z); U.push(((x - A[0]) * tx + (z - A[1]) * tz) / L * rep, v); }   // u runs along the side, so the joints stay square to it and the corners are mitred
      for (let k = 0; k < prof.length - 1; k++) { const a = n0 + 2 * k; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const tex = paintedTexture('poolcoping', 1024, 512, [], (c, w, h) => { const Y = v => (1 - v) * h, bw = w / NB; let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
      c.fillStyle = '#c9c2b2'; c.fillRect(0, 0, w, h);   // mortar
      for (let i = 0; i < NB; i++) { const q = 0.92 + 0.16 * rnd(); c.fillStyle = `rgb(${174 * q | 0},${70 * q | 0},${48 * q | 0})`; c.fillRect(i * bw + 6, Y(0.905), bw - 12, Y(0.32) - Y(0.905));
        for (let k = 0; k < 90; k++) { c.fillStyle = rnd() < 0.5 ? 'rgba(90,25,15,0.16)' : 'rgba(255,190,160,0.10)'; c.fillRect(i * bw + 6 + rnd() * (bw - 20), Y(0.34 + 0.55 * rnd()), 3 + 8 * rnd(), 3 + 5 * rnd()); } }
      const n = 24, tw = w / n, th = (Y(0) - Y(0.3)) / 4; c.fillStyle = '#b9c2cc'; c.fillRect(0, Y(0.3), w, h - Y(0.3));
      for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const q = 0.8 + 0.4 * rnd(); c.fillStyle = `rgb(${24 * q | 0},${46 * q | 0},${104 * q | 0})`; c.fillRect(i * tw + 2, Y(0.3) + j * th + 2, tw - 4, th - 4); } });
    if (tex) tex.wrapS = THREE.RepeatWrapping;
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, color: tex ? 0xffffff : 0xa8402e, roughness: 0.8 })); m.name = 'brick coping'; return m;
}
