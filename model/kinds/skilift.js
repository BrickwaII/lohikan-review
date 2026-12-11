// Outdoor object kind 'skilift' (used by EXTRAS entries with type: 'skilift').
import * as THREE from 'three';
import { PALETTE, STANDARD_SIDING, sidingMaterial } from '../core/materials.js';

export function skilift(e, g) {   /* hut plus a steel bullwheel frame; the lift line runs downhill to the south (local +z) */
    const M = (c, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), wood = M(0x6b4a30), roofM = M(0xd9d9d6, 0.6), steel = M(0x5f6366, 0.5);
    /* Henry (Dec 10, T064 reopened): with the platform raised to its 2019 LiDAR height (~1.3 m), the hut stands on it (e.deck.hutOnDeck): its walls
       keep the old 3.0 m above the platform and the siding runs on down to the ground. The LiDAR hut roof is ~4.4 m above the ground on its east
       half, which this matches (the old hut was ~3.1-3.6 m). Set hutOnDeck false to put the hut back on the ground. */
    const hb = e.deck && e.deck.hutOnDeck ? e.deck.top : 0;
    const hut = new THREE.Mesh(new THREE.BoxGeometry(4.0, 3.0 + hb, 5.5), sidingMaterial(STANDARD_SIDING, 5.5, 3.0 + hb));   /* Henry: camp-standard dark brown board siding */ hut.position.set(-2.2, (3.0 + hb) / 2, -1.0); g.add(hut);
    const rf = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.15, 6.1), roofM); rf.position.set(-2.2, 3.35 + hb, -1.0); rf.rotation.z = 0.12; g.add(rf);
    const dr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.0, 1.0), M(PALETTE.wood.door)); dr.position.set(-0.18, 1.0 + (e.deck ? e.deck.top : 0), 0.6); g.add(dr);
    /* Henry (Dec 10, T064): "the general hut of the skilift looks right, but there was a large wooden platform there connected to it".
       Level wooden deck from e.deck: rectangles [x0, x1, z0, z1] in this object's frame (+x east, +z south = down the lift line), boards on
       top at e.deck.top, posts on a ~1.8 m grid that model/core/settle.js extends down to the real ground on the downhill side.
       The hut's door (east wall) now opens onto the deck, so it starts at deck height. Size and place: a guess from 2019 LiDAR + NAIP 2022 (see ski-hill NOTES.md). */
    if (e.deck) {
      const top = e.deck.top, th = 0.06, boards = M(PALETTE.wood.weathered, 0.9), postM = M(PALETTE.wood.post);
      for (const [x0, x1, z0, z1] of e.deck.rects) {
        const dw = x1 - x0, dd = z1 - z0;
        const fl = new THREE.Mesh(new THREE.BoxGeometry(dw, th, dd), boards); fl.position.set((x0 + x1) / 2, top - th / 2, (z0 + z1) / 2); g.add(fl);
        for (const zz of [z0 + 0.04, z1 - 0.04]) { const j = new THREE.Mesh(new THREE.BoxGeometry(dw, 0.2, 0.08), postM); j.position.set((x0 + x1) / 2, top - th - 0.1, zz); g.add(j); }   // rim joists
        for (const xx of [x0 + 0.04, x1 - 0.04]) { const j = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, dd - 0.16), postM); j.position.set(xx, top - th - 0.1, (z0 + z1) / 2); g.add(j); }
        const nx = Math.max(1, Math.round(dw / 1.8)), nz = Math.max(1, Math.round(dd / 1.8));
        for (let i = 0; i <= nx; i++) for (let k = 0; k <= nz; k++) {
          const px = x0 + 0.1 + (dw - 0.2) * i / nx, pz = z0 + 0.1 + (dd - 0.2) * k / nz;
          if (px < -0.1 && px > -4.3 && pz > -3.8 && pz < 1.8) continue;   // no posts inside the hut
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, top - th - 0.2 + 0.01, 0.15), postM); post.position.set(px, (top - th - 0.2) / 2, pz); g.add(post);
        }
      }
      /* Henry (Dec 10, chat, T064 reopened): "the wooden platform is more angled at the front and back like /""""""""\" and "it's more like 20/30
         degrees off horizontal". e.deck.ramps: [x0, x1, zEdge, dir, deg, drop]: a board ramp from the flat top's edge at z = zEdge, sloping down
         at deg toward dir (+1 = south, down the lift line; -1 = north) until it has dropped `drop` m (to the ground there, measured from the
         terrain), then 0.3 m further so its toe sits in the ground. Boards with cross battens on two stringers; posts under the stringers
         reach down past the toe level (the hill hides them where the ground is higher). */
      for (const [x0, x1, ze, dir, deg, drop] of (e.deck.ramps || [])) {
        const a = deg * Math.PI / 180, ta = Math.tan(a), L = drop / ta + 0.3 / Math.sin(a), hyp = L / Math.cos(a), dw = x1 - x0, xm = (x0 + x1) / 2;
        const zAt = s => ze + dir * s, yAt = s => top - s * ta;                       // s = horizontal distance from the top edge
        const place = (m, s, dy) => { m.position.set(m.position.x, yAt(s) + dy / Math.cos(a), zAt(s)); m.rotation.x = dir * a; g.add(m); return m; };
        const slab = new THREE.Mesh(new THREE.BoxGeometry(dw, th, hyp), boards); slab.position.x = xm; place(slab, L / 2, -th / 2);
        for (let s = 0.25; s < L - 0.1; s += 0.45) { const b = new THREE.Mesh(new THREE.BoxGeometry(dw - 0.1, 0.03, 0.06), boards); b.position.x = xm; b.userData.offGround = true; place(b, s, 0.015); }   // cross battens (grip), carried by the ramp boards (not ground parts for settle.js / terrain_check)
        for (const xx of [x0 + 0.06, x1 - 0.06]) {
          const st = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, hyp), postM); st.position.x = xx; place(st, L / 2, -th - 0.1);
          const nP = Math.max(1, Math.floor((L - 0.6) / 1.6)), yLow = top - drop - 0.3;
          for (let k = 1; k <= nP; k++) { const s = L * k / (nP + 1), yTop = yAt(s) - th - 0.2; if (yTop - yLow < 0.15) continue;
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, yTop - yLow, 0.15), postM); post.position.set(xx, (yTop + yLow) / 2, zAt(s)); g.add(post); }
        }
      }
    }
    for (const sx of [-1, 1]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.6, 0.25), steel); post.position.set(1.6 + sx * 1.0, 2.3, 1.2); g.add(post); }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.25, 0.25), steel); beam.position.set(1.6, 4.5, 1.2); g.add(beam);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.08, 6, 24), steel); wheel.rotation.x = Math.PI / 2; wheel.position.set(1.6, 4.2, 2.2); g.add(wheel);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 1.1), steel); arm.position.set(1.6, 4.35, 1.65); g.add(arm);
    for (const sx of [-1.1, 1.1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 30, 4), M(0x222222)); c.rotation.x = Math.PI / 2 - 0.12; c.position.set(1.6 + sx, 2.4, 2.2 + 15); g.add(c); }
  }
