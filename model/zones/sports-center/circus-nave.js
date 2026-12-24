// Circus nave walls: bays (counts measured from the 360), open bays, braces, blue band, window band, star band, posts, rafters, trusses.
// Part of the Sports Center + Circus zone; called in order by ./index.js. Read ./NOTES.md before changing.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { CIRCUS_DOORS, CIRCUS_POST } from './data.js';
import { PALETTE } from '../../core/materials.js';

export function buildCircusNave(k) {
  /* Henry (Dec 23, T155): everything built here goes into `room`, the stand-in of the Blender room (./circus-detail.js); only the aisle rafters and rope cleats stay in the interior group */
  const { S, mat, starWall, clere, woodBoards, osb, tex, daylit, quad, inn: hall, room: inn, cx0, cx1, L, CX, H, NH, POSTS, BANDS } = k;
    // nave walls: lower star panels (some bays open to the aisle), upper star band, clerestory window band
    const NB = { '-1': 13, '1': 10 };   /* v8: posts measured in the circus 360: north wall ~2.6 m apart (13 bays), south ~3.4 m (10 bays) */
    const openBays = { '-1': [0, 8, 9, 10, 11, 12], '1': [0] }, openH = { '1': { 0: 2.7 } }, BR = { '1': [[4, 1], [6, -1]], '-1': [[2, -1], [6, 1], [8, -1]] };   /* v8 north: from the post at ~31 m east to the NE corner the lower bays are open (5 bays), blue diagonals in bays 2, 6 and 8 */   /* north: west bay + the east half open to the NE corner; south: only the west bay, a low opening; single blue diagonals where the 360 shows them */   /* Henry (07 Circus pins): south: west bay open, next one closed, backstage + shed bays closed with double doors; north: west bay and the NE corner bay open, middle bays star panels */
    /* Henry (v9 auto): v8 redo: "the very corner column is yellow" and "at least one more column in the section". Re-measured in s07 with the camera fixed by the east-wall posts
       (the real camera stands ~4 m west of the s07 pin): the north wall posts come out evenly every ~2.83 m from the NW corner to the NE corner = 12 bays, posts 0 and 12 yellow;
       the lower bays are open from post 6 (~27 m east) to the NE corner = 6 open bays; blue diagonals in bays 4 (rising east), 6 (falling east) and 11 (rising east) */
    /* Held back (orchestrator, run r20261128-1636): the 12-bay north wall contradicts the v8 LOCKED line and Henry asked for MORE columns; the model keeps v8's 13 bays until Henry answers question circus-north-bays.
       The re-fit values were: NB['-1'] = 12; openBays['-1'] = [0, 6, 7, 8, 9, 10, 11]; BR['-1'] = [[4, 1], [6, -1], [11, 1]] */
    /* Henry (Dec 5 2026): posts at the measured positions (POSTS from data.js CIRCUS_POSTS), not evenly split; bays are the gaps between posts.
       North 14 bays: west bay + bays 8-13 (from the post ~29.4 m east to the NE corner) open at the bottom; blue diagonals in bays 6 (rising east), 8 (falling) and 13 (rising).
       South 13 bays: the wide west bay is the low opening; diagonals in bays 5 (rising east) and 7 (falling east). Supersedes the v8 13/10-bay line (Henry: correct numbers everywhere). */
    NB['-1'] = POSTS[-1].length - 1; NB['1'] = POSTS[1].length - 1;
    openBays['-1'] = [0, 8, 9, 10, 11, 12, 13]; openBays['1'] = [0]; BR['-1'] = [[6, 1], [8, -1], [13, 1]]; BR['1'] = [[5, 1], [7, -1]];
    /* Henry (Dec 11, T084): "the cross beams on the walls ... as accurate as possible". In s07 the two blue diagonals beside the backstage-door bay make an A:
       their tops meet the door-bay posts (x 26.74 red, 29.30 yellow) at the bottom of the blue board band (~6.0 m), their feet the next posts at the floor
       (was topping out at 5.1 m). The north-wall diagonals in s07 also top out at ~6.0 m. Added the SE corner bay diagonal (s07 + the 2014 video):
       rising east to the corner. */
    BR['1'].push([12, 1]);
    const BR_TOP = BANDS.starTop - 0.1;
    for (const s of [-1, 1]) {
      const nb = NB[s], PX = POSTS[s];
      for (let i = 0; i < nb; i++) {
        const xa = i === 0 ? cx0 : PX[i], bay = (i === nb - 1 ? cx1 : PX[i + 1]) - xa;
        const y0 = openBays[s].includes(i) ? ((openH[s] || {})[i] ?? null) : 0;
        /* Henry (Dec 11, T083): a door that opens (data.js CIRCUS_DOORS with opens: true: the backstage door) gets a doorway exactly the size of its
           leaves through this bay; the star texture keeps the uncut panel's mapping, so the closed door looks the same. The rest of the wall stays closed. */
        const dw = y0 === 0 ? CIRCUS_DOORS.filter(d => d.opens && (d.wall === 'south' ? 1 : -1) === s && d.x > xa && d.x < xa + bay) : [];
        if (y0 !== null && dw.length) { const sh = new THREE.Shape(), d = dw[0], d0 = d.x - d.width / 2, d1 = d.x + d.width / 2;
          sh.moveTo(xa, 0); sh.lineTo(d0, 0); sh.lineTo(d0, d.height); sh.lineTo(d1, d.height); sh.lineTo(d1, 0); sh.lineTo(xa + bay, 0); sh.lineTo(xa + bay, BANDS.starTop); sh.lineTo(xa, BANDS.starTop); sh.lineTo(xa, 0);
          const g = new THREE.ShapeGeometry(sh), uv = g.attributes.uv, pp = g.attributes.position; for (let j = 0; j < uv.count; j++) uv.setXY(j, (pp.getX(j) - xa) / 5, pp.getY(j) / 5);
          const m = new THREE.Mesh(g, mat({ map: tex(starWall, 1, 1) })); m.position.z = s * NH; inn.add(m); }
        else if (y0 !== null) inn.add(quad([xa, y0, s * NH], [xa + bay, y0, s * NH], [xa + bay, BANDS.starTop, s * NH], [xa, BANDS.starTop, s * NH], mat({ map: tex(starWall, 1, 1) }), [5, 5]));   /* Henry (Dec 11, T084): stars up to ~6.1 m (s07), was S.aisleTop 5.5 */
        else { inn.add(quad([xa, S.aisleTop - 0.05, s * NH], [xa + bay, S.aisleTop - 0.05, s * NH], [xa + bay, BANDS.starTop, s * NH], [xa, BANDS.starTop, s * NH], mat({ color: 0x265286 }), [5, 5]));   /* Henry (Dec 11, T084): open bays: blue boards down to the aisle roof and a bright blue header at ~6 m (s07 north wall) */
          const hd = new THREE.Mesh(new THREE.BoxGeometry(bay, 0.22, 0.14), mat({ color: 0x2d56b8 })); hd.position.set(xa + bay / 2, BANDS.starTop - 0.11, s * (NH - 0.1)); inn.add(hd); }
        for (const [bi, dir] of BR[s] || []) if (bi === i) { const len = Math.hypot(bay, BR_TOP); const b = new THREE.Mesh(new THREE.BoxGeometry(len, 0.22, 0.14), mat({ color: 0x2d56b8 })); b.position.set(xa + bay / 2, BR_TOP / 2, s * (NH - 0.18)); b.rotation.z = dir * Math.atan2(BR_TOP, bay); inn.add(b); }
      }
      /* Henry (Dec 11, T084): bands at the heights measured in s07 (circus-frame.js BANDS): blue 6.1-8.1, windows 8.1-9.3, stars 9.3-11 (were 5.5-8, 8-10, 10-11) */
      inn.add(quad([cx0, BANDS.starTop, s * (NH - 0.02)], [cx1, BANDS.starTop, s * (NH - 0.02)], [cx1, BANDS.win[0], s * (NH - 0.02)], [cx0, BANDS.win[0], s * (NH - 0.02)], mat({ color: 0x265286 }), [5, 5]));   /* plain blue boards below the windows */
      inn.add(quad([cx0, BANDS.win[1], s * (NH - 0.02)], [cx1, BANDS.win[1], s * (NH - 0.02)], [cx1, S.clereTop, s * (NH - 0.02)], [cx0, S.clereTop, s * (NH - 0.02)], mat({ map: tex(starWall, 1, 1) }), [5, 5]));   /* star band above the windows */   /* Henry: a band of wall between the windows and the rafters; no stars up there */
      inn.add(quad([cx0, BANDS.win[0], s * (NH - 0.03)], [cx1, BANDS.win[0], s * (NH - 0.03)], [cx1, BANDS.win[1], s * (NH - 0.03)], [cx0, BANDS.win[1], s * (NH - 0.03)],
        daylit(mat({ map: tex(clere, nb, 1), transparent: true, depthWrite: false, side: s > 0 ? THREE.BackSide : THREE.FrontSide })), [L, BANDS.win[1] - BANDS.win[0]]));   /* Henry (Dec 15, T117d): panes glow like s07's daylight (kit.js daylit); drawn on the inside face only, so the glow doesn't show from outside */
      /* Henry (Dec 11, T084): the blue band in s07 is vertical boards: a rail at ~6.6 m and battens ~0.4 m apart up to the window sill */
      { const RAIL = 6.6, bm = mat({ color: 0x24489a }), rail = new THREE.Mesh(new THREE.BoxGeometry(L, 0.12, 0.05), bm); rail.position.set(CX, RAIL, s * (NH - 0.045)); inn.add(rail);
        const n = Math.floor(L / 0.4), bt = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, BANDS.win[0] - RAIL, 0.04), bm, n), o = new THREE.Object3D();
        for (let j = 0; j < n; j++) { o.position.set(cx0 + 0.2 + j * 0.4, (RAIL + BANDS.win[0]) / 2, s * (NH - 0.04)); o.updateMatrix(); bt.setMatrixAt(j, o.matrix); } inn.add(bt); }
      /* Henry (Dec 11, T084): s07 south wall: a thin horizontal panel joint at ~2.55 m across the closed bays (seen over the backstage door). OPEN: the north wall (not clear in s07). */
      if (s > 0) for (let i = 0; i < nb; i++) if (!openBays[s].includes(i)) { const xa = i === 0 ? cx0 : PX[i], xb = i === nb - 1 ? cx1 : PX[i + 1]; const sm = new THREE.Mesh(new THREE.BoxGeometry(xb - xa, 0.025, 0.01), mat({ color: 0x14285e })); sm.position.set((xa + xb) / 2, 2.55, s * (NH - 0.01)); inn.add(sm); }
      // posts (alternating red / yellow) and top beam
      for (let i = 0; i <= nb; i++) {
        const red = (i + (POSTS.firstRed[s] ? 1 : 0)) % 2 === 1;
        /* Henry (Dec 11, T084): in s07 the red/yellow paint stops at the window sill (~8.1 m); above it the posts are bare wood up to the top plate */
        /* Henry (Dec 12: "I want to get to the point where the two are basically the same"; T117a, Dec 13): in the 360 s07 the long-wall posts are ~0.25-0.3 m wide
           seen from 9.7 m (14-19 px at 1200 px / 95 deg, T116) and stay that slim seen at an angle; the model's were 0.42 x 0.42 m (25-35 px), so the
           walls read as stripes instead of star panels with slim posts. Section now data.js CIRCUS_POST (0.28 x 0.28), still standing 0.04 m off the
           wall line. Post positions, count and colours are unchanged (LOCKED, data.js CIRCUS_POSTS). Cleats and wall anchors follow the new face. */
        const POST_W = CIRCUS_POST.w, POST_D = CIRCUS_POST.d, POST_Z = s * (NH - 0.04 - POST_D / 2);
        const post = new THREE.Mesh(new THREE.BoxGeometry(POST_W, BANDS.paintTop, POST_D), mat({ color: red ? 0xd8262b : 0xf2d21f, roughness: 0.6 }));
        post.position.set(PX[i], BANDS.paintTop / 2, POST_Z); inn.add(post);
        { const wp = new THREE.Mesh(new THREE.BoxGeometry(POST_W, S.clereTop - BANDS.paintTop, POST_D), mat({ color: 0xa7773f, roughness: 0.8 })); wp.position.set(PX[i], (S.clereTop + BANDS.paintTop) / 2, POST_Z); inn.add(wp); }
        const rx = PX[i], inDance = s < 0 && rx > CX - 8.6 && rx < CX + 2.6;   /* rafters hidden above the dance-studio ceiling */
        const raf = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, H - NH), mat({ color: 0x7f5326 })); raf.visible = !inDance;
        raf.position.set(PX[i], (S.aisleTop + S.aisleEave) / 2 - 0.25, s * (NH + (H - NH) / 2)); raf.rotation.x = s * Math.atan2(S.aisleTop - S.aisleEave, H - NH); hall.add(raf);
      }
      /* Henry (Dec 11, T084): rope cleats with coiled rope tails on the south-wall posts (s07: posts 3, 5, 9, 10, 11 at x ~19.0, 24.2, 34.4, 37.0, 39.4, ~1.7 m up;
         the stowed lyra/silk lines tie off here in the default setup). OPEN: cleats on the north wall posts (hidden behind the net in s07). */
      if (s > 0) for (const pi of [3, 5, 9, 10, 11]) { const zf = s * (NH - CIRCUS_POST.face);   /* T117a: post face */
        const cl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.05), mat({ color: 0x4a4038, metalness: 0.3 })); cl.position.set(PX[pi], 1.75, zf - s * 0.03); hall.add(cl);
        const coil = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 16), mat({ color: 0xd9cfb4, roughness: 0.9 })); coil.position.set(PX[pi], 1.52, zf - s * 0.06); hall.add(coil); }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(L, 0.5, 0.5), mat({ color: 0x8e5f30 })); beam.position.set(CX, S.clereTop, s * (NH - 0.25)); inn.add(beam);
    }
    /* Henry Nov 16: no vault — triangular trusses (horizontal bottom chord at the clerestory top, angled top chords to the ridge, webs) under the gable roof */
    { /* Henry (Dec 12: "I want to get to the point where the two are basically the same"; T117b, Dec 13): colours sampled in the 360 s07 looking up:
         the timber is golden (brightest tenth ~177,126,70; the model's was 142,103,64) and the roof boards between are a dark orange-brown
         (~55-90, 22-45, 2-8; the model's were an olive 64,43,13). One timber tone and one board tint, named in core/materials.js PALETTE.wood. */
      const tmC = mat({ color: PALETTE.wood.roofTimber, emissive: 0x2a1a0c, emissiveIntensity: 0.45 }), yb = S.clereTop - 0.1, top = z => S.clereTop + (S.ridge - S.clereTop) * (1 - Math.abs(z) / NH) - 0.35;
      /* Henry (Dec 5 2026): "I don't want the ceiling to feel flat ... the view from the trapeze board (up high) [must] be accurate, including the roof/trusses".
         Real 3D trusses measured in the circus 360 (s07, straight-up view): 55 trusses ~0.605 m (2 ft) apart, the one over the camera at x ~27.5 m, bottom
         chords ~10.9 m up (the camera height check agrees). Each truss is a Fink ("W") truss of 2x6 chords and 2x4 webs: bottom chord wall to wall, top chords
         to the ridge, webs from the bottom-chord third points up to the top-chord midpoints and to the peak. Light 2x4 runners join the bottom chords along the
         building where the straight-up view shows them (~z -6.3, -4.2, 4.6, 6.0; positions OPEN). Supersedes the flat stand-in tried earlier the same morning. */
      const geo = {}, mem = (key, x, za, ya, zb, yb2, w, d) => { const len = Math.hypot(zb - za, yb2 - ya); const g = geo[key] || (geo[key] = new THREE.BoxGeometry(w, d, len));
        const m = new THREE.Mesh(g, tmC); m.position.set(x, (ya + yb2) / 2, (za + zb) / 2); m.rotation.x = -Math.atan2(yb2 - ya, zb - za); inn.add(m); };
      /* Henry: more rafters, thinner (~2 ft apart) */
      /* Henry (Dec 5 2026): "Try to fix the over head roof trusses": with Real photos on, the thin truss members never lined up with the photo's trusses and
         streaked as you walked. While real photos are on they are hidden and this smooth stand-in (a shallow gable from the bottom chords at the walls to ~12 m
         in the middle, roughly where most of the lattice is) takes the photo of the ceiling instead. Normal mode is unchanged. */
      /* Henry (Dec 5): hidden while Real photos are on (the proxy below takes the photo) */
      /* (replaced the same morning by the measured 3D trusses: Henry didn't want the ceiling to feel flat) */
      const zA = -NH + 0.3, zB = NH - 0.3, a = zB, b3 = a / 3, h2 = a / 2;
      const TRUSS_X0 = 10.53 + (cx0 - 10), TRUSS_DX = 0.605;
      for (let x = TRUSS_X0; x < cx1 - 0.25; x += TRUSS_DX) {
        mem('bc', x, zA, yb, zB, yb, 0.05, 0.14);                                   // bottom chord
        mem('tc', x, zA, yb, 0, top(0), 0.05, 0.14); mem('tc2', x, 0, top(0), zB, yb, 0.05, 0.14);   // top chords
        for (const sg of [-1, 1]) {
          mem('w1' + sg, x, sg * b3, yb, sg * h2, top(sg * h2) - 0.07, 0.04, 0.09);   // third point -> top-chord midpoint
          mem('w2' + sg, x, sg * b3, yb, 0, top(0) - 0.07, 0.04, 0.09);              // third point -> peak
        }
      }
      /* Henry (Dec 12, photoreal focus: "... circus ..."; "basically the same"; T117b, Dec 13): the 360 s07 turned into a straight-up plan of the ceiling
         (rays to the bottom-chord plane, 40 px/m) shows the 55 trusses ~0.61 m apart as built on Dec 5 (layout kept), but about twice the timber:
         - many more webs per truss than the four of the Dec 5 "W": added a king post, a web from each third point out to the top chord, and a
           second W in the outer thirds (bottom chord 2/3 point up to the top-chord midpoint and to its 5/6 point). The exact web pattern stays OPEN
           (the webs overlap in the 360); the count per truss (11) is what makes the far ceiling read as dense as the photo.
         - runners along the building on the bottom chords at z -8.9, -4.5, 1.75, 2.2, 4.5, 8.05 (thin) and three wide pale boards lying flat at
           z -6.6, -0.9 and 5.8 (the Dec 5 list -6.3, -4.2, 4.6, 6.0 was the same four read less exactly), +-0.2 m;
         - lines of bracing higher up on the webs (seen shifted toward the camera in the plan): one on the king posts, one on each inner web (heights GUESS);
         - four flat diagonal braces on the bottom chords: a V from the north wall at x ~26.2 in to z ~-7.4 at x ~18.2 and ~35, and a V from the wide
           south board (x ~26.2, z 6.0) out to z ~8.7-8.9 at the same x. The new webs are instanced (one draw call per web line). */
      { const xs = []; for (let x = TRUSS_X0; x < cx1 - 0.25; x += TRUSS_DX) xs.push(x);
        const o = new THREE.Object3D(), imem = (za, ya, zb, yb2, w, d) => { const len = Math.hypot(zb - za, yb2 - ya), im = new THREE.InstancedMesh(new THREE.BoxGeometry(w, d, len), tmC, xs.length);
          xs.forEach((x, i) => { o.position.set(x, (ya + yb2) / 2, (za + zb) / 2); o.rotation.set(-Math.atan2(yb2 - ya, zb - za), 0, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.frustumCulled = false; inn.add(im); };
        imem(0, yb, 0, top(0) - 0.07, 0.04, 0.09);                                           // king post
        for (const sg of [-1, 1]) { const b6 = a / 6, b23 = 2 * a / 3, b56 = 5 * a / 6;
          imem(sg * b3, yb, sg * b6, top(sg * b6) - 0.07, 0.04, 0.09);                       // third point -> top chord at 1/6
          imem(sg * b23, yb, sg * h2, top(sg * h2) - 0.07, 0.04, 0.09);                      // 2/3 point -> top-chord midpoint
          imem(sg * b23, yb, sg * b56, top(sg * b56) - 0.07, 0.04, 0.09); }                  // 2/3 point -> top chord at 5/6
        const paleC = mat({ color: PALETTE.wood.roofBoardPale, emissive: 0x3a2a14, emissiveIntensity: 0.6 });   /* the three wide boards are paler, newer wood in s07 */
        const run = (zz, y, w, d, m = tmC) => { const r = new THREE.Mesh(new THREE.BoxGeometry(cx1 - cx0 - 0.5, d, w), m); r.position.set(CX, y, zz); inn.add(r); };
        for (const zz of [-8.9, -4.5, 1.75, 2.2, 4.5, 8.05]) run(zz, yb - 0.11, 0.04, 0.09);     // thin runners under the chords
        for (const zz of [-6.6, -0.9, 5.8]) run(zz, yb + 0.09, 0.19, 0.04, paleC);                     // wide boards lying on the chords
        run(0.06, (yb + top(0)) / 2, 0.04, 0.09);                                               // bracing line on the king posts
        for (const sg of [-1, 1]) run(sg * (b3 / 2 + 0.06), (yb + top(0)) / 2 - 0.035, 0.04, 0.09);   // bracing lines on the inner webs (third point -> peak)
        for (const [xa, za, xb, zb2] of [[26.2, -NH + 0.3, 18.2, -7.4], [26.2, -NH + 0.3, 35, -7.4], [26.2, 6.0, 18.2, 8.7], [26.2, 6.0, 35, 8.9]]) {
          const len = Math.hypot(xb - xa, zb2 - za), b = new THREE.Mesh(new THREE.BoxGeometry(len, 0.04, 0.09), tmC);
          b.position.set((xa + xb) / 2, yb + 0.13, (za + zb2) / 2); b.rotation.y = -Math.atan2(zb2 - za, xb - xa); inn.add(b); } }
      /* T117b: the Dec 5 runner list (-6.3, -4.2, 4.6, 6.0) is superseded by the measured list above, so this loop is empty now */
      for (const zz of []) { const r = new THREE.Mesh(new THREE.BoxGeometry(cx1 - cx0 - 0.5, 0.09, 0.04), tmC); r.position.set(CX, yb - 0.11, zz); inn.add(r); }
      { const r = new THREE.Mesh(new THREE.BoxGeometry(cx1 - cx0 - 0.5, 0.14, 0.05), tmC); r.position.set(CX, top(0) - 0.05, 0); inn.add(r); }   // ridge board
      for (const sg of [-1, 1]) { const zz = sg * (NH - 0.2); inn.add(quad([cx0, top(zz) + 0.3, zz], [cx1, top(zz) + 0.3, zz], [cx1, top(0) + 0.3, 0], [cx0, top(0) + 0.3, 0], mat({ map: tex(osb, 1, 1), color: PALETTE.wood.roofDeckTint, emissive: 0x2a1203, emissiveIntensity: 0.5, side: THREE.DoubleSide }), [4, 4])); } }   /* T117b: board tint, see the colour note above */
      /* Henry (Dec 15, T117d): roof deck = OSB sheathing as in s07 (kit.js osb; was the plain board texture), same tint */
  return { NB, openBays, openH, BR };
}
