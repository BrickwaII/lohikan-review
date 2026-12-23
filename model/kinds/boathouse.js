// Outdoor object kind 'boathouse' (used by EXTRAS entries with type: 'boathouse').
// The trim the building kit can't do on the boathouse (generic building gen_b049): white block letters on the lake wall, white corner boards,
// the lake-side plank deck with a 2-rail railing on a concrete waterline foundation, and the PA horn.
// The entry must use the same map + angleDeg as gen_b049, so this group shares the building's local frame:
// x = along the ridge, y = up from the building's groundZ, z = across (-z = the lake-facing long wall).
import * as THREE from 'three';
import { PALETTE } from '../core/materials.js';

/* Photo 657b5e3bf8 (2025) + 83041367b7 (Henry label, 2023), T030: thin straight-stroke capitals; the O is a six-sided ring and the C is a '<'.
   Strokes are [x0, y0, x1, y1] in a 1 x 1 letter box (I is narrow). */
const GLYPHS = {
  L: [[0, 0, 0, 1], [0, 0, 0.85, 0]],
  O: [[0.5, 1, 0, 0.78], [0, 0.78, 0, 0.22], [0, 0.22, 0.5, 0], [0.5, 0, 1, 0.22], [1, 0.22, 1, 0.78], [1, 0.78, 0.5, 1]],
  C: [[1, 1, 0, 0.5], [0, 0.5, 1, 0]],
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]],
  I: [[0.5, 0, 0.5, 1]],
  K: [[0, 0, 0, 1], [0, 0.5, 1, 1], [0, 0.5, 1, 0]],
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.42, 0.78, 0.42]],
  N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]],
};

export function boathouse(e, g) {
  const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
  /* Henry (Dec 23, T171): "Make all the railings white." railM = every railing piece on the lake deck, land porch and ramp (was the weathered deck wood of 83041367b7) */
  const railM = M(PALETTE.paint.railing), white = M(PALETTE.trim.white), wood = M(PALETTE.wood.weathered), dark = M(PALETTE.wood.stain), conc = M(PALETTE.concrete), horn = M(PALETTE.steel);
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
  const { x0, x1, zLake, zLand, floor: F } = e, water = e.water ?? 0;

  /* Photo 657b5e3bf8 (2025) + 83041367b7 (2023), T030: big white letters LOCH LOHIKAN across the middle of the lake wall, their tops just under the eave.
     Read from the lake (looking +z), left-to-right runs toward -x. */
  { const L = e.letters || {}, H = L.h || 1.3, w = L.w || 0.38, gap = L.gap || 0.12, sp = L.space || 0.45, t = L.stroke || 0.1, top = L.top, text = L.text || 'LOCH LOHIKAN';
    const adv = ch => ch === ' ' ? sp - gap : (ch === 'I' ? 0.12 : w);
    const total = [...text].reduce((s, ch, i) => s + adv(ch) + (i ? gap : 0), 0);
    let xl = (L.center || 0) + total / 2; const y0 = top - H, z = zLake - 0.04;
    for (const ch of text) { const cw = adv(ch);
      for (const [a, b, c, d] of GLYPHS[ch] || []) { const ax = xl - a * cw, ay = y0 + b * H, bx = xl - c * cw, by = y0 + d * H, len = Math.hypot(bx - ax, by - ay);
        const s = box(len + t, t, 0.04, white, (ax + bx) / 2, (ay + by) / 2, z); s.rotation.z = Math.atan2(by - ay, bx - ax); }
      xl -= cw + gap; } }

  /* Photo 83041367b7 (Henry label, 2023), T030: white corner boards at the building corners, up to the white fascia. */
  for (const [x, z, top] of [[x0, zLake, e.eaveLake], [x1, zLake, e.eaveLake], [x0, zLand, e.eaveLand], [x1, zLand, e.eaveLand]]) {
    const ox = Math.sign(x) * 0.04, oz = Math.sign(z) * 0.04, yb = F - 0.2, yt = top - 0.18; box(0.2, yt - yb, 0.2, white, x + ox, (yb + yt) / 2, z + oz); }   // stop under the roof so the board doesn't poke through it

  /* Photos 657b5e3bf8 (2025), 83041367b7 (2023), 301d4c12d3 (2016), T030: a plank deck along the whole lake wall, on a concrete wall at the waterline,
     with a 2-rail wooden railing (top rail + one middle rail, posts ~1.8 m apart). 301d4c12d3 shows the railing turning back to the wall at the
     far (+x) end; at the beach (-x) end the deck meets the shore (f9ecbcae78), so that end is left open. Width ~1.8 m is a guess. */
  { const D = e.deck || {}, dw = D.w || 1.8, xa = x0 - (D.over ?? 0.4), xb = x1 + (D.over ?? 0.4), zo = zLake - dw, cx = (xa + xb) / 2, len = xb - xa, zc = (zLake + zo) / 2;
    box(len, 0.08, dw, wood, cx, F - 0.04, zc);                                         // deck boards
    for (let x = xa + 0.14; x < xb; x += 0.14) box(0.012, 0.081, dw, dark, x, F - 0.04, zc);   // board gaps (boards run across the deck)
    box(len, 0.28, 0.08, dark, cx, F - 0.22, zo + 0.04);                                 // rim board
    const cb = water - 0.6, ct = F - 0.36;                                               // concrete from below the water up to under the rim
    box(len, ct - cb, 0.35, conc, cx, (cb + ct) / 2, zo + 0.3); box(0.35, ct - cb, dw - 0.3, conc, xb - 0.18, (cb + ct) / 2, zLake - (dw - 0.3) / 2);
    const post = (x, z) => box(0.11, 1.28, 0.11, railM, x, F + 0.36, z), rail = (x, z, lx, lz) => { box(lx, 0.06, lz, railM, x, F + 1.0, z); box(lx, 0.09, lz, railM, x, F + 0.5, z); };
    const n = Math.max(1, Math.round(len / 1.8)), zr = zo + 0.07; for (let k = 0; k <= n; k++) post(xa + 0.06 + (len - 0.12) * k / n, zr);
    rail(cx, zr, len, 0.12);
    const m = Math.max(1, Math.round((dw - 0.1) / 1.8)); for (let k = 1; k <= m; k++) post(xb - 0.06, zr + (dw - 0.1) * k / m);   // return at the +x end
    rail(xb - 0.06, (zr + zLake) / 2, 0.12, zLake - zr); }

  /* T134a (Dec 17; Henry Dec 17: "There are many missing stairs ... Identify images that capture each to lock onto the real values"):
     Ghost IMG_8302 + IMG_8304 (Oct 3 2026) show the land (SE, -x) gable: a plank deck the width of the gable in front of the white garage
     door, at the door sill, joined to the lake deck at the lake corner; a 2-rail railing (top + middle rail) on its outer edge that returns
     to the wall at the NE (+z) corner; open space under it on posts; and a plank RAMP down to the lawn through a gap in the railing in front
     of the door's lake-side half, with a sloping handrail on its NE side. Deck depth (~1.8 m), ramp width/length and the gap are read off the
     photos (approximate). The photos put the deck only ~0.6 m over the lawn and ~0.8-1.0 m over the water, the model's floor is 1.5 m over
     the lake: asked Henry (boathouse-floor), not changed, so the ramp here is steeper than the real one. */
  if (e.landDeck) { const L = e.landDeck, dw = L.w || 1.8, D0 = e.deck || {}, lw = D0.w || 1.8, xa = x0 - dw, za = zLake - lw, zb = zLand, cz = (za + zb) / 2, len = zb - za, xc = (x0 + xa) / 2;
    box(dw, 0.08, len, wood, xc, F - 0.04, cz);                                          // deck boards (run along x, out from the wall)
    for (let z = za + 0.14; z < zb; z += 0.14) box(dw, 0.081, 0.012, dark, xc, F - 0.04, z);
    box(0.08, 0.28, len, dark, xa + 0.04, F - 0.22, cz);                                 // rim board
    const yb = L.postBottom ?? -0.6, post = (x, z) => { box(0.11, F - yb, 0.11, wood, x, (F + yb) / 2, z); box(0.11, 1.06, 0.11, railM, x, F + 0.53, z); };   // T171: wood leg under the deck, white rail post above
    const rail = (x, z, lx, lz) => { box(lx, 0.06, lz, railM, x, F + 1.0, z); box(lx, 0.09, lz, railM, x, F + 0.5, z); };
    const R = L.ramp || null, g0 = R ? R.at - R.w / 2 : 0, g1 = R ? R.at + R.w / 2 : 0, xr = xa + 0.07;
    for (const [s0, s1] of R ? [[za, g0], [g1, zb]] : [[za, zb]]) { const n = Math.max(1, Math.round((s1 - s0) / 1.8));   // outer railing, gap at the ramp
      for (let k = 0; k <= n; k++) post(xr, s0 + 0.06 + (s1 - s0 - 0.12) * k / n); rail(xr, (s0 + s1) / 2, 0.12, s1 - s0); }
    { const xe = x0 - (D0.over ?? 0.4); post(xe, za + 0.07); rail((xa + xe) / 2, za + 0.07, xe - xa, 0.12); }   // lake-side corner: joins the lake deck's railing
    post(xa + dw / 2, zb - 0.06); post(x0 - 0.06, zb - 0.06); rail((xa + x0) / 2, zb - 0.06, dw, 0.12);   // return to the wall at the NE corner
    for (let z = za + 1.8; z < zb - 0.9; z += 1.8) box(0.11, F - yb, 0.11, wood, x0 - 0.3, (F + yb) / 2, z);   // inner row of deck posts
    if (R) { const run = R.len, drop = R.drop, ang = Math.atan2(drop, run), sl = Math.hypot(run, drop), rx = xa - run / 2;   // plank ramp, top at the deck edge
      const rp = box(sl, 0.07, R.w, wood, rx, F - drop / 2 - 0.035, R.at); rp.rotation.z = ang;
      for (let t = 0.3; t < sl; t += 0.45) { const c = box(0.04, 0.03, R.w, dark, xa - t * Math.cos(ang), F - t * Math.sin(ang) + 0.005, R.at); c.rotation.z = ang; }   // cleats
      const hr = box(sl, 0.06, 0.06, railM, rx, F - drop / 2 + 0.9, g1 + 0.04); hr.rotation.z = ang;   // sloping handrail on the NE side
      for (const t of [0.05, 0.5, 0.95]) { const px = xa - run * t, py = F - drop * t; box(0.09, 0.95, 0.09, railM, px, py + 0.45, g1 + 0.04); } } }

  /* Photo 83041367b7 (Henry label, 2023) + 657b5e3bf8 (2025), T030: a grey PA horn on a short bracket high on the lake wall, just under the eave,
     toward the beach (-x) end, to the right of the letters seen from the lake. */
  if (e.horn) { const [hx, hy] = e.horn; box(0.08, 0.08, 0.4, horn, hx, hy, zLake - 0.2);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.07, 0.55, 14, 1, true), horn); c.material.side = THREE.DoubleSide;
    c.rotation.x = -Math.PI / 2 - 0.25; c.position.set(hx, hy - 0.05, zLake - 0.62); g.add(c); }
}
