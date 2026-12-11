// Outdoor object kind 'riflery' (used by EXTRAS entries with type: 'riflery').
import * as THREE from 'three';
import { PALETTE, STANDARD_SIDING, sidingMaterial, paletteMaterial } from '../core/materials.js';

/* Henry (Dec 10, review form): "The riflery shack has a floor and a wall, kids lay down on a wooden floor to aim and fire at targets set
   up against a dirt barrier with the targets on it" (T076). Local frame: shooting toward +x.
     e.shack  = { x: centre of the shack along x, len (x), wid (z), base: y of the lowest ground under it, floor: deck top above the origin,
                  eave, ridge: heights above the origin }: a wooden deck on posts, closed back (-x) and side walls in the camp's dark
                  brown boards, a gable roof; the end toward the range (+x) is open below the eaves.
     e.targetX  = the target line; e.targetGround = [ground at z = -wid/2, ground at z = +wid/2] there (the range rises toward the berm);
     e.targets  = how many target frames; e.berm = { x0, x1, h, half }: a dirt berm (trapezoid section) from y = 0 (the part under the
                  hillside is hidden in the ground) up to h, x0..x1 at its foot, z = -half..half.
   Sizes and positions come from the LiDAR/NAIP building next to the riflery clearing (extras.js); the range length is a guess. */
export function riflery(e, g) {
    const S = e.shack || { x: -10, len: 6, wid: 8, base: 0, floor: 0.4, eave: 2.6, ridge: 3.6 };
    const wood = paletteMaterial(PALETTE.wood.natural), post = paletteMaterial(PALETTE.wood.post), deckM = paletteMaterial(PALETTE.wood.weathered);
    const roofM = paletteMaterial(PALETTE.roof.grey[0]), trimM = paletteMaterial(PALETTE.trim.white);
    const box = (w, h, d, m, x, y, z, parent = g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); parent.add(b); return b; };
    // ---- the shack: its own ground base (the lowest ground under it) so its posts reach the ground on the downhill side
    const sh = new THREE.Group(); sh.position.set(S.x, S.base, 0); sh.userData.ground = true; g.add(sh);
    const hl = S.len / 2, hw = S.wid / 2, fl = S.floor - S.base, ev = S.eave - S.base, rg = S.ridge - S.base, wallH = ev - fl;
    for (let x = -hl + 0.15; x <= hl - 0.1; x += (S.len - 0.3) / Math.round((S.len - 0.3) / 2.3))   // deck posts on a ~2.3 m grid
      for (let z = -hw + 0.15; z <= hw - 0.1; z += (S.wid - 0.3) / Math.round((S.wid - 0.3) / 2.3)) box(0.16, fl - 0.2, 0.16, post, x, (fl - 0.2) / 2, z, sh);
    for (const z of [-hw + 0.15, 0, hw - 0.15]) box(S.len, 0.08, 0.2, post, 0, fl - 0.16, z, sh);   // joists' carrying beams
    box(S.len, 0.08, S.wid, deckM, 0, fl - 0.04, 0, sh);                                              // the wooden floor the kids lie on
    // walls: back (-x) full height with a door, both long sides; the range end (+x) open below the eave
    const back = box(0.12, wallH, S.wid, sidingMaterial(STANDARD_SIDING, S.wid, wallH), -hl + 0.06, fl + wallH / 2, 0, sh);
    box(0.02, 2.0, 0.9, paletteMaterial(PALETTE.wood.door), -hl - 0.01, fl + 1.0, 0, sh);
    { const n = Math.max(1, Math.round(fl / 0.2)), rh = fl / n; for (let i = 1; i <= n; i++) box(0.3 * i, rh, 1.2, wood, -hl - 0.15 * i, (n - i) * rh + rh / 2, 0, sh); }   // steps down from the door
    for (const s of [-1, 1]) box(S.len, wallH, 0.12, sidingMaterial(STANDARD_SIDING, S.len, wallH), 0, fl + wallH / 2, s * (hw - 0.06), sh);
    for (const s of [-1, 1]) box(0.14, wallH, 0.14, post, hl - 0.07, fl + wallH / 2, s * (hw - 0.19), sh);   // corner posts at the open end
    box(0.14, 0.2, S.wid - 0.24, post, hl - 0.07, ev - 0.1, 0, sh);                                          // header over the opening
    // gable triangles (both ends) and the roof
    const tri = new THREE.Shape([new THREE.Vector2(-hw, 0), new THREE.Vector2(hw, 0), new THREE.Vector2(0, rg - ev)]);
    const tg = new THREE.ExtrudeGeometry(tri, { depth: 0.12, bevelEnabled: false }); tg.rotateY(Math.PI / 2);
    for (const x of [-hl + 0.0, hl - 0.12]) { const t = new THREE.Mesh(tg, sidingMaterial(STANDARD_SIDING, S.wid, rg - ev)); t.position.set(x, ev, 0); sh.add(t); }
    const ov = 0.35, run = hw + ov, rise = (rg - ev) * run / hw, sl = Math.hypot(run, rise), ang = Math.atan2(rise, run);
    for (const s of [-1, 1]) { const r = box(S.len + 0.5, 0.08, sl, roofM, 0, 0, 0, sh); r.rotation.x = s * ang; r.position.set(0, rg - rise / 2 + 0.05, s * run / 2); }
    box(S.len + 0.5, 0.06, 0.06, trimM, 0, rg + 0.06, 0, sh);
    // ---- the berm (dirt barrier) and the target frames set against it
    const B = e.berm || { x0: e.len || 16, x1: (e.len || 16) + 5, h: 2.6, half: 6 };
    const bs = new THREE.Shape([new THREE.Vector2(B.x0, 0), new THREE.Vector2(B.x1, 0), new THREE.Vector2(B.x1 - 1.2, B.h), new THREE.Vector2(B.x0 + 1.8, B.h)]);
    const bg = new THREE.ExtrudeGeometry(bs, { depth: 2 * B.half, bevelEnabled: false }); bg.translate(0, 0, -B.half);
    g.add(new THREE.Mesh(bg, paletteMaterial(0x7a5c3e, { roughness: 1 })));
    const tx = e.targetX ?? B.x0 - 0.4, [gS, gN] = e.targetGround || [0, 0], n = e.targets || 5, span = 2 * B.half - 2.5;
    const paper = paletteMaterial(PALETTE.paint.white), ink = paletteMaterial(0x111111), ring = paletteMaterial(PALETTE.paint.red);
    for (let i = 0; i < n; i++) { const z = -span / 2 + span * (n > 1 ? i / (n - 1) : 0.5), gz = gS + (gN - gS) * (z + B.half) / (2 * B.half);
      for (const dz of [-0.4, 0.4]) box(0.08, gz + 1.5, 0.08, wood, tx, (gz + 1.5) / 2, z + dz);               // posts set into the ground
      box(0.04, 0.75, 0.75, wood, tx - 0.05, gz + 1.05, z);                                                   // target board
      box(0.01, 0.5, 0.5, paper, tx - 0.075, gz + 1.05, z);
      const r1 = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), ring); r1.rotation.y = -Math.PI / 2; r1.position.set(tx - 0.082, gz + 1.05, z); g.add(r1);
      const bull = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), ink); bull.rotation.y = -Math.PI / 2; bull.position.set(tx - 0.085, gz + 1.05, z); g.add(bull); }
}
