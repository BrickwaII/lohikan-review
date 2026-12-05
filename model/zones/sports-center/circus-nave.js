// Circus nave walls: bays (counts measured from the 360), open bays, braces, blue band, window band, star band, posts, rafters, trusses.
// Part of the Sports Center + Circus zone; called in order by ./index.js. Read ./NOTES.md before changing.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

export function buildCircusNave(k) {
  const { S, mat, starWall, clere, woodBoards, tex, quad, inn, cx0, cx1, L, CX, H, NH, POSTS } = k;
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
    for (const s of [-1, 1]) {
      const nb = NB[s], PX = POSTS[s];
      for (let i = 0; i < nb; i++) {
        const xa = i === 0 ? cx0 : PX[i], bay = (i === nb - 1 ? cx1 : PX[i + 1]) - xa;
        const y0 = openBays[s].includes(i) ? ((openH[s] || {})[i] ?? null) : 0; if (y0 !== null) inn.add(quad([xa, y0, s * NH], [xa + bay, y0, s * NH], [xa + bay, S.aisleTop, s * NH], [xa, S.aisleTop, s * NH], mat({ map: tex(starWall, 1, 1) }), [5, 5]));
        for (const [bi, dir] of BR[s] || []) if (bi === i) { const len = Math.hypot(bay, S.aisleTop - 0.4); const b = new THREE.Mesh(new THREE.BoxGeometry(len, 0.22, 0.14), mat({ color: 0x2d56b8 })); b.position.set(xa + bay / 2, (S.aisleTop - 0.4) / 2, s * (NH - 0.18)); b.rotation.z = dir * Math.atan2(S.aisleTop - 0.4, bay); inn.add(b); }
      }
      inn.add(quad([cx0, S.aisleTop, s * (NH - 0.02)], [cx1, S.aisleTop, s * (NH - 0.02)], [cx1, S.clereTop - 3.0, s * (NH - 0.02)], [cx0, S.clereTop - 3.0, s * (NH - 0.02)], mat({ color: 0x1f3f8c }), [5, 5]));   /* plain blue boards below the windows */
      inn.add(quad([cx0, S.clereTop - 1.0, s * (NH - 0.02)], [cx1, S.clereTop - 1.0, s * (NH - 0.02)], [cx1, S.clereTop, s * (NH - 0.02)], [cx0, S.clereTop, s * (NH - 0.02)], mat({ map: tex(starWall, 1, 1) }), [5, 5]));   /* star band above the windows */   /* Henry: a band of wall between the windows and the rafters; no stars up there */
      inn.add(quad([cx0, S.clereTop - 3.0, s * (NH - 0.03)], [cx1, S.clereTop - 3.0, s * (NH - 0.03)], [cx1, S.clereTop - 1.0, s * (NH - 0.03)], [cx0, S.clereTop - 1.0, s * (NH - 0.03)],
        mat({ map: tex(clere, nb, 1), transparent: true, depthWrite: false, side: THREE.DoubleSide }), [L, 2.0]));
      // posts (alternating red / yellow) and top beam
      for (let i = 0; i <= nb; i++) {
        const red = (i + (POSTS.firstRed[s] ? 1 : 0)) % 2 === 1;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.42, S.clereTop, 0.42), mat({ color: red ? 0xd8262b : 0xf2d21f, roughness: 0.6 }));
        post.position.set(PX[i], S.clereTop / 2, s * (NH - 0.25)); inn.add(post);
        const rx = PX[i], inDance = s < 0 && rx > CX - 8.6 && rx < CX + 2.6;   /* rafters hidden above the dance-studio ceiling */
        const raf = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, H - NH), mat({ color: 0x7f5326 })); raf.visible = !inDance;
        raf.position.set(PX[i], (S.aisleTop + S.aisleEave) / 2 - 0.25, s * (NH + (H - NH) / 2)); raf.rotation.x = s * Math.atan2(S.aisleTop - S.aisleEave, H - NH); inn.add(raf);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(L, 0.5, 0.5), mat({ color: 0x8e5f30 })); beam.position.set(CX, S.clereTop, s * (NH - 0.25)); inn.add(beam);
    }
    /* Henry Nov 16: no vault — triangular trusses (horizontal bottom chord at the clerestory top, angled top chords to the ridge, webs) under the gable roof */
    { const tmC = mat({ color: 0xb7793c, emissive: 0x2a1a0c, emissiveIntensity: 0.45 }), yb = S.clereTop - 0.1, top = z => S.clereTop + (S.ridge - S.clereTop) * (1 - Math.abs(z) / NH) - 0.35;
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
      for (const zz of [-6.3, -4.2, 4.6, 6.0]) { const r = new THREE.Mesh(new THREE.BoxGeometry(cx1 - cx0 - 0.5, 0.09, 0.04), tmC); r.position.set(CX, yb - 0.11, zz); inn.add(r); }
      { const r = new THREE.Mesh(new THREE.BoxGeometry(cx1 - cx0 - 0.5, 0.14, 0.05), tmC); r.position.set(CX, top(0) - 0.05, 0); inn.add(r); }   // ridge board
      for (const sg of [-1, 1]) { const zz = sg * (NH - 0.2); inn.add(quad([cx0, top(zz) + 0.3, zz], [cx1, top(zz) + 0.3, zz], [cx1, top(0) + 0.3, 0], [cx0, top(0) + 0.3, 0], mat({ map: tex(woodBoards, 1, 1), emissive: 0x2a1a0c, emissiveIntensity: 0.5, side: THREE.DoubleSide }), [4, 4])); } }
  return { NB, openBays, openH, BR };
}
