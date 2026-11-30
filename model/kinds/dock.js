// Outdoor object kind 'dock' (used by EXTRAS entries with type: 'dock').
import * as THREE from 'three';
import { PALETTE } from '../core/materials.js';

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
  }
