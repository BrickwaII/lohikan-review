// Outdoor object kind 'dock' (used by EXTRAS entries with type: 'dock').
import * as THREE from 'three';
import { PALETTE } from '../core/materials.js';
import { lifeguard } from './lifeguard.js';

const pal = c => (typeof c === 'string' && c.includes('.') && !c.startsWith('#')) ? c.split('.').reduce((o, k) => o[k], PALETTE) : c;   // 'paint.white' -> PALETTE.paint.white

export function dock(e, g) {   /* wooden dock boards along map-offset segments (angleDeg 0: local x = dx, z = -dy), with posts into the water */
    /* Photos 3768af08f7 (2018), bc0fd7a8c8 (2018), 83df5276d3 (2015), a3b1e2a44e (2004), T032: the swim docks are white-painted plank
       sections FLOATING on the water (no piles), with tall white plastic posts standing up along the edge.
       Optional: e.color (deck colour: a PALETTE name like 'paint.white', or a hex number), e.float (no piles: a dark float body under the deck instead),
       e.posts = { every: m, h: m above the deck, side: 1 = right of each segment's direction on the map, -1 = left, 0 = both }.
       Entries without these keep the old brown deck on posts. */
    const W = e.wid || 2.4, Y = e.deck || 0.35, deckM = new THREE.MeshStandardMaterial({ color: pal(e.color) ?? 0xb59a74, roughness: 0.9 }), postM = new THREE.MeshStandardMaterial({ color: 0x5a4632 });
    const floatM = e.float ? new THREE.MeshStandardMaterial({ color: PALETTE.steel, roughness: 0.8 }) : null, wpM = e.posts ? new THREE.MeshStandardMaterial({ color: PALETTE.paint.white, roughness: 0.5 }) : null;
    for (const [[ax, ay], [bx, by]] of e.segs) { const x1 = ax, z1 = -ay, x2 = bx, z2 = -by, L = Math.hypot(x2 - x1, z2 - z1);
      const dk = new THREE.Mesh(new THREE.BoxGeometry(L + W * 0.5, 0.18, W), deckM); dk.position.set((x1 + x2) / 2, Y, (z1 + z2) / 2); dk.rotation.y = -Math.atan2(z2 - z1, x2 - x1); g.add(dk);
      const nx = -(z2 - z1) / L, nz = (x2 - x1) / L;   // unit normal: points to the RIGHT of the segment direction on the map (local z = -map dy)
      if (e.float) {   // floating: a darker float body just under the deck, sitting in the water
        const fb = new THREE.Mesh(new THREE.BoxGeometry(L + W * 0.5 - 0.2, 0.35, W - 0.3), floatM); fb.position.set((x1 + x2) / 2, Y - 0.26, (z1 + z2) / 2); fb.rotation.y = dk.rotation.y; g.add(fb);
      } else
      for (let t = 0; t <= 1.001; t += Math.max(0.15, 2.5 / L)) for (const sd of [-1, 1]) { const po = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.6, 6), postM); po.position.set(x1 + (x2 - x1) * t + sd * nx * (W / 2 - 0.15), Y - 0.7, z1 + (z2 - z1) * t + sd * nz * (W / 2 - 0.15)); g.add(po); }
      if (e.posts && L >= 4) { const P = e.posts, ph = P.h || 1.1, np = Math.max(1, Math.round(L / (P.every || 6))), sides = P.side ? [P.side] : [-1, 1];
        for (let k = 0; k <= np; k++) for (const sd of sides) { const t = k / np, wp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, ph, 8), wpM);
          wp.position.set(x1 + (x2 - x1) * t + sd * nx * (W / 2 - 0.12), Y + 0.09 + ph / 2, z1 + (z2 - z1) * t + sd * nz * (W / 2 - 0.12)); g.add(wp); } }
    }
    /* T136 (Henry Dec 17: "I guess the dock is gray"; Ghost IMG_8303 / IMG_8305 / IMG_8306, Oct 3 2026): fixed on the swim crib are stainless
       pool ladders (two curved handrails, steps down into the water) on the inner edge of each side arm near its outer corner, and a steel-frame
       lifeguard chair standing on the outer arm, looking in over the crib.
       e.ladders: [[seg index, t along it 0..1, side 1 = right of the segment's map direction / -1 = left]];
       e.chairs:  [[seg index, t, side (which way the guard looks: 1 right, -1 left), seat height]] (built by kinds/lifeguard.js, colour e.chairColor). */
    const segAt = (i, t) => { const [[ax, ay], [bx, by]] = e.segs[i], x1 = ax, z1 = -ay, x2 = bx, z2 = -by, L = Math.hypot(x2 - x1, z2 - z1);
      return { x: x1 + (x2 - x1) * t, z: z1 + (z2 - z1) * t, ux: (x2 - x1) / L, uz: (z2 - z1) / L, nx: -(z2 - z1) / L, nz: (x2 - x1) / L }; };
    if (e.ladders) { const lm = new THREE.MeshStandardMaterial({ color: PALETTE.stainless, metalness: 0.6, roughness: 0.3 }), top = Y + 0.09;
      for (const [i, t, sd] of e.ladders) { const s0 = segAt(i, t), P = (a, o, y) => new THREE.Vector3(s0.x + s0.ux * a + sd * s0.nx * o, y, s0.z + s0.uz * a + sd * s0.nz * o);   // a: along the arm, o: out from the centre line
        for (const a of [-0.28, 0.28]) {   // handrail: up from the deck, over the edge and down into the water
          const c = new THREE.CatmullRomCurve3([P(a, W / 2 - 0.35, top), P(a, W / 2 - 0.3, top + 0.55), P(a, W / 2 - 0.05, top + 0.8), P(a, W / 2 + 0.2, top + 0.55), P(a, W / 2 + 0.25, top - 0.2), P(a, W / 2 + 0.25, top - 1.3)]);
          g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 24, 0.022, 6, false), lm)); }
        for (const y of [-0.3, -0.6, -0.9]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.09), lm); st.position.copy(P(0, W / 2 + 0.25, top + y)); st.rotation.y = -Math.atan2(s0.uz, s0.ux); g.add(st); } } }
    if (e.chairs) for (const [i, t, sd, H = 1.1] of e.chairs) { const s0 = segAt(i, t), face = THREE.MathUtils.radToDeg(Math.atan2(sd * s0.nx, -sd * s0.nz));   // compass bearing of the inward normal (map dx = x, dy = -z)
      lifeguard({ color: e.chairColor ?? PALETTE.steel, list: [[s0.x, -s0.z, face, Y + 0.09, H]] }, g); }
  }
