// Assets: the camp quads (ATVs). Front toward local +x, standing on y = 0, metres.
/* Henry (Dec 11, T094): "for activities like Quads/ATVs where there are pictures of the vehicles ... start creating assets".
   What the pictures show (private contact sheets, data/photo_review/atv.csv):
   - 2013 "Quads and ATV's" promo video (frames 1eb26d169b, 7c559718f4, af834ba0d6, 679d6b6a09) and photos 7dff4999d1 (IG 2019), daf686e2d2 (2016),
     e475f4a9b7 (2010), b1f1b1fa96 (2016), 55b3f38d87 (2014): the camper fleet is small youth sport quads (90 cc class, Honda TRX90X /
     Kawasaki KFX90 size: ~1.5 m long, ~0.95 m wide, ~0.95 m to the bars, seat ~0.66 m), RED plastics, knobby black tyres, silver/black
     A-arms, a pointed nose cowl that is white/silver (7dff4999d1, sticker "7") or black (e475f4a9b7 "10", b1f1b1fa96 "10") with a
     white number sticker on it, front bumper bar.
   - 2005-2010 photos (4f8b7bc796, c94872f55c, cedd12320d, 81802a5fcb, 8b8fbbda47): older YELLOW youth quads (Suzuki LT80 look: rounder
     fenders, black centre panel) next to red ones; one blue/white quad in 8d36783f42 (2006).
   - Trail ride 8b8fbbda47 (2010, "A Fleet of Honda Quads"): a bigger dark GREEN utility ATV with black front and rear racks leads the
     line (the counsellor's). Size class of a Honda Recon / Foreman: ~1.95 x 1.07 x 1.06 m. */
import * as THREE from 'three';
import { PALETTE } from '../../core/materials.js';
import { mat, box, rod, prism, wheel, plate } from './parts.js';

const V = PALETTE.vehicle;
export const QUAD_VARIANTS = {
  red: { body: V.red, nose: V.white, number: true },          // 2013-2019 fleet, white/silver nose (7dff4999d1)
  redblack: { body: V.red, nose: V.plastic, number: true },   // red with a black nose + white number plate (e475f4a9b7, b1f1b1fa96)
  yellow: { body: V.yellow, nose: V.plastic, number: false }, // 2005-2010 (4f8b7bc796)
  blue: { body: V.blue, nose: V.white, number: false },       // 8d36783f42 (2006), one seen
};

/* youth sport quad: TRX90X numbers (length 1.50, width 0.955, height 0.935, wheelbase 0.985, seat 0.66; tyres 19x7-8 front, 18x9.5-8 rear) */
export function quad(o = {}) {
  const g = new THREE.Group(), C = QUAD_VARIANTS[o.variant] || QUAD_VARIANTS.red;
  const body = mat(o.color ?? C.body, { rough: 0.45 }), nose = mat(C.nose, { rough: 0.45 }), blk = mat(V.plastic, { rough: 0.7 }), frame = mat(V.frame, { rough: 0.5, metal: 0.3 }),
    tyre = mat(V.rubber, { rough: 0.95 }), rim = mat(V.rim, { rough: 0.4, metal: 0.5 }), steel = mat(V.metal, { rough: 0.35, metal: 0.6 }), seat = mat(V.seat, { rough: 0.8 });
  const fx = 0.49, rx = -0.495, fz = 0.375, rzz = 0.36;
  for (const s of [-1, 1]) { wheel(g, fx, s * fz, 0.48, 0.18, { tyre, rim }); wheel(g, rx, s * rzz, 0.46, 0.235, { tyre, rim }); }
  box(g, frame, -0.60, 0.62, 0.15, 0.29, -0.11, 0.11);                     // frame spine
  rod(g, frame, [rx, 0.23, -rzz], [rx, 0.23, rzz], 0.025);                 // rear axle
  box(g, frame, fx - 0.05, fx + 0.05, 0.20, 0.26, -fz, fz);                // front A-arms / steering knuckles (one bar)
  box(g, mat(0x3a3b3d, { rough: 0.5, metal: 0.4 }), -0.22, 0.24, 0.17, 0.47, -0.15, 0.15);   // engine
  rod(g, steel, [-0.15, 0.36, 0.17], [-0.68, 0.46, 0.20], 0.028);          // exhaust pipe (right side)
  for (const s of [-1, 1]) box(g, blk, -0.18, 0.16, 0.25, 0.30, s > 0 ? 0.15 : -0.42, s > 0 ? 0.42 : -0.15);   // footwells / nerf bars
  // rear fender: a centre moulding under the seat and a shell over each rear wheel sweeping up to the tail (7dff4999d1)
  prism(g, body, [[-0.05, 0.42], [-0.62, 0.46], [-0.66, 0.55], [-0.05, 0.53]], -0.20, 0.20);
  for (const s of [-1, 1]) prism(g, body, [[0.0, 0.30], [-0.08, 0.50], [-0.30, 0.55], [-0.62, 0.58], [-0.80, 0.66], [-0.82, 0.60], [-0.70, 0.50], [-0.40, 0.47], [-0.22, 0.46], [-0.14, 0.30]],
    s > 0 ? 0.18 : -0.475, s > 0 ? 0.475 : -0.18);
  // front fender: a shell over each front wheel rising to a point at the front, and the pointed nose cowl between them (white or black, number sticker)
  for (const s of [-1, 1]) prism(g, body, [[0.08, 0.30], [0.16, 0.48], [0.36, 0.56], [0.58, 0.58], [0.76, 0.52], [0.78, 0.46], [0.62, 0.49], [0.40, 0.47], [0.24, 0.43], [0.20, 0.30]],
    s > 0 ? 0.16 : -0.47, s > 0 ? 0.47 : -0.16);
  prism(g, body, [[0.0, 0.50], [0.33, 0.52], [0.33, 0.64], [0.05, 0.69]], -0.16, 0.16);
  const N = prism(g, nose, [[0.28, 0.50], [0.72, 0.54], [0.70, 0.58], [0.48, 0.68], [0.32, 0.74]], -0.16, 0.16);
  { const P = N.geometry.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) * (1 - 0.6 * Math.max(0, (P.getX(i) - 0.30) / 0.42))); P.needsUpdate = true; N.geometry.computeVertexNormals(); }   // pointed in plan (7dff4999d1)
  if (C.number && o.number != null) { const p = plate(g, o.number, 0.14, 0.12, [0.595, 0.640, 0], Math.PI / 2); p.rotateX(-1.15); }   // number sticker on the nose
  prism(g, seat, [[-0.62, 0.56], [0.02, 0.56], [0.05, 0.69], [-0.10, 0.71], [-0.55, 0.69], [-0.64, 0.63]], -0.14, 0.14);
  // steering post, handlebar (0.62 m wide), grips; front bumper and rear grab bar
  rod(g, frame, [0.31, 0.52, 0], [0.24, 0.86, 0], 0.022);
  rod(g, steel, [0.22, 0.87, -0.31], [0.22, 0.87, 0.31], 0.012);
  for (const s of [-1, 1]) rod(g, blk, [0.22, 0.87, s * 0.24], [0.22, 0.87, s * 0.32], 0.018);
  rod(g, steel, [0.68, 0.26, -0.15], [0.77, 0.40, -0.15], 0.018); rod(g, steel, [0.68, 0.26, 0.15], [0.77, 0.40, 0.15], 0.018); rod(g, steel, [0.77, 0.40, -0.15], [0.77, 0.40, 0.15], 0.018);
  rod(g, steel, [0.60, 0.25, 0], [0.70, 0.27, 0], 0.016); rod(g, steel, [0.68, 0.26, -0.15], [0.68, 0.26, 0.15], 0.018);
  rod(g, blk, [-0.70, 0.56, -0.20], [-0.70, 0.56, 0.20], 0.016);
  for (const sd of [-1, 1]) { rod(g, steel, [fx - 0.02, 0.23, sd * 0.11], [fx - 0.02, 0.25, sd * 0.30], 0.02);             // silver front A-arms
    rod(g, mat(V.frame, { rough: 0.4, metal: 0.5 }), [fx - 0.06, 0.26, sd * 0.24], [fx - 0.14, 0.47, sd * 0.17], 0.024); }   // front shocks
  g.userData.asset = 'quad'; return g;
}

/* utility ATV with racks (the counsellor's, 8b8fbbda47, 2010): Honda Recon size (1.93 x 1.07 x 1.06 m, wheelbase 1.19, seat 0.77, 22-inch tyres) */
export function atvUtility(o = {}) {
  const g = new THREE.Group();
  const body = mat(o.color ?? V.green, { rough: 0.5 }), blk = mat(V.plastic, { rough: 0.7 }), frame = mat(V.frame, { rough: 0.5, metal: 0.3 }),
    tyre = mat(V.rubber, { rough: 0.95 }), rim = mat(V.rim, { rough: 0.4, metal: 0.5 }), seat = mat(V.seat, { rough: 0.8 }), lamp = mat(0xf2f0e0, { rough: 0.2 });
  const fx = 0.60, rx = -0.59, fz = 0.42, rzz = 0.42;
  for (const s of [-1, 1]) { wheel(g, fx, s * fz, 0.56, 0.18, { tyre, rim }); wheel(g, rx, s * rzz, 0.56, 0.25, { tyre, rim }); }
  box(g, frame, -0.75, 0.80, 0.18, 0.36, -0.13, 0.13);
  rod(g, frame, [rx, 0.28, -rzz], [rx, 0.28, rzz], 0.03);
  box(g, frame, fx - 0.06, fx + 0.06, 0.24, 0.31, -fz, fz);
  box(g, mat(0x3a3b3d, { rough: 0.5, metal: 0.4 }), -0.30, 0.30, 0.20, 0.58, -0.18, 0.18);
  for (const s of [-1, 1]) box(g, blk, -0.25, 0.22, 0.30, 0.36, s > 0 ? 0.18 : -0.50, s > 0 ? 0.50 : -0.18);   // floorboards
  // full fenders front and back (utility style: flat tops carrying the racks)
  prism(g, body, [[-0.05, 0.52], [-0.40, 0.55], [-0.90, 0.58], [-0.96, 0.70], [-0.80, 0.76], [-0.10, 0.70]], -0.53, 0.53);
  for (const s of [-1, 1]) prism(g, body, [[-0.25, 0.60], [-0.05, 0.60], [0.0, 0.34], [-0.16, 0.34]], s > 0 ? 0.34 : -0.53, s > 0 ? 0.53 : -0.34);
  prism(g, body, [[0.18, 0.54], [0.55, 0.56], [0.92, 0.55], [0.96, 0.64], [0.85, 0.72], [0.30, 0.72], [0.18, 0.66]], -0.53, 0.53);
  for (const s of [-1, 1]) prism(g, body, [[0.18, 0.64], [0.34, 0.60], [0.26, 0.34], [0.14, 0.34]], s > 0 ? 0.34 : -0.53, s > 0 ? 0.53 : -0.34);
  for (const s of [-1, 1]) box(g, lamp, 0.955, 0.965, 0.60, 0.66, s * 0.22 - 0.06, s * 0.22 + 0.06);   // headlights
  prism(g, body, [[-0.10, 0.68], [0.35, 0.70], [0.35, 0.82], [0.00, 0.86]], -0.19, 0.19);   // tank cover
  prism(g, seat, [[-0.72, 0.70], [0.02, 0.70], [0.04, 0.84], [-0.15, 0.86], [-0.68, 0.84], [-0.75, 0.78]], -0.17, 0.17);
  rod(g, frame, [0.36, 0.72, 0], [0.30, 1.00, 0], 0.025);
  rod(g, frame, [0.27, 1.02, -0.38], [0.27, 1.02, 0.38], 0.014);
  for (const s of [-1, 1]) rod(g, blk, [0.27, 1.02, s * 0.29], [0.27, 1.02, s * 0.39], 0.02);
  // black tube racks: front over the front fender, rear over the rear fender (photo 8b8fbbda47)
  const rack = (x0, x1, y, z) => { for (const s of [-1, 1]) rod(g, blk, [x0, y, s * z], [x1, y, s * z], 0.014);
    for (let x = x0; x <= x1 + 1e-6; x += (x1 - x0) / 4) rod(g, blk, [x, y, -z], [x, y, z], 0.011);
    for (const x of [x0, x1]) for (const s of [-1, 1]) rod(g, blk, [x, y - 0.06, s * z], [x, y, s * z], 0.012); };
  rack(0.45, 0.90, 0.80, 0.40); rack(-0.92, -0.32, 0.84, 0.42);
  rod(g, blk, [0.97, 0.36, -0.20], [0.97, 0.36, 0.20], 0.02); rod(g, blk, [0.80, 0.32, 0], [0.97, 0.36, 0], 0.02);   // front bumper
  g.userData.asset = 'atvUtility'; return g;
}
