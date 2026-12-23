// Outdoor object kind 'footbridge' (EXTRAS type: 'footbridge').
// Wooden plank footbridge along local +x, length e.len, width e.w. Deck ends sit e.dz0 / e.dz1 above the origin
// (origin = ground at the bridge middle, so the deck can slope from bank to bank).
/* Henry's footbridge (T149, Dec 22): look from Ghost photos IMG_8257 and 'Oct 02 2026, 5 49 19 PM' (Oct 2026): grey weathered timber, pale pinkish
   plank deck, a deep pale side board (stringer), and on each side a rail of 5 posts (a short bay at each end, two long bays between) with two
   crossed braces in every bay. A thick handrail on top follows the slope of the deck and dips toward the end posts. The posts stand on the side
   boards, only the end posts are set in the banks (before: brown, 4 legs in the creek, level rails). One brace is broken in the photo: drawn whole.
   Sizes are read off the photos (guesses, +-0.15 m): e.bay = short end bay, e.railH = rail height, e.railDrop = how much lower the ends are. */
import * as THREE from 'three';
import { PALETTE, paletteMaterial } from '../core/materials.js';

export function footbridge(e, g) {
  const L = e.len, W = e.w || 1.5, z0 = e.dz0 ?? 0.5, z1 = e.dz1 ?? 0.5, bay = e.bay ?? 1.05, H = e.railH ?? 1.05, drop = e.railDrop ?? 0.17;
  const tone = (c, k) => paletteMaterial(new THREE.Color(c).multiplyScalar(k), { roughness: 0.95 });
  const grey = [1, 0.88, 1.1].map(k => tone(PALETTE.wood.bridgeTimber, k)), deck = [1, 0.93, 1.05, 0.97].map(k => tone(PALETTE.wood.bridgeDeck, k));
  const side = tone(PALETTE.wood.bridgeDeck, 0.84);
  const zAt = x => z0 + (z1 - z0) * (x / L + 0.5);
  const beam = (a, b, h, t, z, m) => {   // a straight timber from a to b ([x, y] of its middle line), h deep, t thick, in the plane z
    const dx = b[0] - a[0], dy = b[1] - a[1], o = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(dx, dy), h, t), m);
    o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); o.rotation.z = Math.atan2(dy, dx); g.add(o);
  };
  const slope = Math.atan2(z1 - z0, L), n = Math.round(Math.hypot(L, z1 - z0) / 0.145);
  for (let k = 0; k < n; k++) {          // planks across the deck, a hair apart
    const x = -L / 2 + (k + 0.5) * L / n, p = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.04, W), deck[(k * 7 + (k >> 2)) % 4]);
    p.position.set(x, zAt(x), 0); p.rotation.z = slope; g.add(p);
  }
  const px = [-L / 2 + 0.05, -L / 2 + bay, 0, L / 2 - bay, L / 2 - 0.05];
  const top = px.map((x, i) => zAt(x) + H - (i === 0 || i === 4 ? drop : 0)), foot = x => zAt(x) - 0.24;
  for (const s of [-1, 1]) {
    beam([-L / 2, zAt(-L / 2) - 0.17], [L / 2, zAt(L / 2) - 0.17], 0.3, 0.07, s * (W / 2 - 0.035), side);   // side board
    px.forEach((x, i) => { const b = i === 0 || i === 4 ? zAt(x) - 0.7 : foot(x) - 0.05;
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, top[i] - b, 0.09), grey[i % 2]); p.position.set(x, (top[i] + b) / 2, s * (W / 2 + 0.045)); g.add(p); });
    for (let i = 0; i < 4; i++) {        // handrail piece and the two crossed braces of each bay, one outside and one inside the posts
      const a = px[i], b = px[i + 1], pad = 0.08, out = i === 0 ? -0.12 : 0, end = i === 3 ? 0.12 : 0, k = (top[i + 1] - top[i]) / (b - a);
      beam([a + out, top[i] + 0.03 + k * out], [b + end, top[i + 1] + 0.03 + k * end], 0.07, 0.15, s * (W / 2 + 0.045), grey[2]);
      beam([a + pad, top[i] - 0.06], [b - pad, foot(b)], 0.09, 0.04, s * (W / 2 + 0.11), grey[(i + 1) % 3]);
      beam([b - pad, top[i + 1] - 0.06], [a + pad, foot(a)], 0.09, 0.04, s * (W / 2 + 0.02), grey[i % 3]);
    }
  }
  return g;
}
