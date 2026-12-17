// Outdoor object kind 'pavilion' (used by EXTRAS entries with type: 'pavilion').
import * as THREE from 'three';
import { PALETTE } from '../core/materials.js';

export function pavilion_octagon(e, g) {   // octagonal gazebo (29 Bungee Trampoline 360): raised wood deck, 8 posts, brown shingle roof, white fascia, square cupola
    /* T136 (Henry Dec 17: "Correct on the bungee gazebo" = low deck about one step up, benches round the edge, no top rail; 360 s29, 2013).
       Options (defaults keep the old look): e.deckH = deck top above the ground (default 0.5; the deck body runs 0.3 m into the ground so a slope
       can't open a gap), e.rail = false drops the top rail on the closed sides, e.benchH = bench seat above the deck (default 0.45); benches then
       stand on two plank legs of their own. */
    const R = e.r || 5.0, eh = e.eave || 2.6, top = e.top || 4.6, M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide });
    const DH = e.deckH ?? 0.5, sink = e.deckH !== undefined ? 0.3 : 0, BH = e.benchH ?? 0.45, rail = e.rail !== false;
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(R, R, DH + sink, 8), M(0x7a6248)); deck.rotation.y = Math.PI / 8; deck.position.y = (DH - sink) / 2; g.add(deck);
    for (let k = 0; k < 8; k++) { const a2 = Math.PI / 8 + k * Math.PI / 4, px = Math.cos(a2) * (R - 0.25), pz = Math.sin(a2) * (R - 0.25);
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.2, eh, 0.2), M(0xa58a6a)); p.position.set(px, DH + eh / 2, pz); g.add(p);
      if (!(e.openSides || [2]).includes(k)) { const a3 = a2 + Math.PI / 8, sl = 2 * (R - 0.25) * Math.sin(Math.PI / 8), cx = Math.cos(a3) * (R - 0.25) * Math.cos(Math.PI / 8), cz = Math.sin(a3) * (R - 0.25) * Math.cos(Math.PI / 8);
        if (rail) { const rail = new THREE.Mesh(new THREE.BoxGeometry(sl, 0.08, 0.1), M(0xa58a6a)); rail.position.set(cx, 1.4, cz); rail.rotation.y = -a3 + Math.PI / 2; g.add(rail); }
        const bench = new THREE.Mesh(new THREE.BoxGeometry(sl - 0.3, 0.06, 0.4), M(0x8a7050)); bench.position.set(cx * 0.9, DH + BH, cz * 0.9); bench.rotation.y = -a3 + Math.PI / 2; g.add(bench);
        if (!rail) for (const s of [-1, 1]) { const off = s * (sl / 2 - 0.45), leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, BH - 0.03, 0.34), M(0x8a7050));   // plank legs (the benches stand free in s29)
          leg.position.set(cx * 0.9 - Math.sin(a3) * off, DH + (BH - 0.03) / 2, cz * 0.9 + Math.cos(a3) * off); leg.rotation.y = -a3 + Math.PI / 2; g.add(leg); } } }
    const fas = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.4, R + 0.4, 0.25, 8, 1, true), M(0xf1efe8)); fas.rotation.y = Math.PI / 8; fas.position.y = DH + eh; g.add(fas);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(R + 0.45, top - eh, 8, 1, true), M(0x8a6a4a)); roof.rotation.y = Math.PI / 8; roof.position.y = DH + eh + (top - eh) / 2; g.add(roof);
    const cup = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), M(0xf1efe8)); cup.position.y = DH + top - 0.05; g.add(cup);
    const cr = new THREE.Mesh(new THREE.ConeGeometry(0.8, 0.6, 4), M(0x8a6a4a)); cr.rotation.y = Math.PI / 4; cr.position.y = DH + top + 0.6; g.add(cr);
  }

export function pavilion(e, g) {   // open pavilion: posts, low rail, hip roof
    const W = e.w, D = e.d, eh = e.eave || 2.6, top = e.top || 4.4, M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide });
    const fl = new THREE.Mesh(new THREE.BoxGeometry(W, 0.3, D), M(0x8d8a83)); fl.position.y = 0.15; g.add(fl);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, eh, 0.22), M(PALETTE.wood.post)); p.position.set(sx * (W / 2 - 0.2), eh / 2, sz * (D / 2 - 0.2)); g.add(p); }
    for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) if (sx === 0) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.2, eh, 0.2), M(PALETTE.wood.post)); p.position.set(0, eh / 2, sz * (D / 2 - 0.2)); g.add(p); }
    const r = Math.hypot(W, D) / 2 + 0.5; const roof = new THREE.Mesh(new THREE.ConeGeometry(r, top - eh, 4, 1, true), M(0x5b4636)); roof.rotation.y = Math.PI / 4; roof.scale.set((W + 1) / (r * Math.SQRT2), 1, (D + 1) / (r * Math.SQRT2)); roof.position.y = eh + (top - eh) / 2; g.add(roof);
  }
