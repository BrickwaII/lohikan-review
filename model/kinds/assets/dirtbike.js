// Asset: a camp dirt bike, parked on its side stand (leaning to its left). Front toward local +x, standing on y = 0, metres.
/* Henry (Dec 11, T094): dirt bikes next after the quads. What the pictures show (private contact sheets, area dirtbikes/atv):
   - 2012 banners 3dd561f463 ("NEW THIS SUMMER! Honda Dirt Bikes!!! Learn to ride a CR-50 or a CR-80", bikes numbered 9 and 5) and
     645cdc3dad ("Honda CR-100's too!"); photos 66b1031cb0 / 921244b09b (2016), 6b5bb1e9fe (2017, "14C"), 29db989d5c (2018, "14B"),
     141a662232 (2011): small Honda trail bikes, RED frame/tank and front fender, WHITE side panels and rear fender on the newer ones,
     a white number plate on the front with a black number, black seat, wire wheels with knobby tyres.
   - 7bbb261a56 (2010): a yellow bike (Suzuki-yellow tank and fender) in the woods (older fleet).
   Sizes (Honda's published numbers): CRF50F 1.30 x 0.80 m, seat 0.55, 10-inch wheels; CRF80F 1.68 m, seat 0.72, 16/14-inch; CRF100F
   1.82 x 1.03 m, seat 0.79, 19/16-inch wheels. size: '50' | '80' | '100' (default 100). */
import * as THREE from 'three';
import { PALETTE } from '../../core/materials.js';
import { mat, box, rod, prism, wheel, plate } from './parts.js';

const V = PALETTE.vehicle;
const SIZES = { 50: { s: 0.72, fd: 0.44, rd: 0.44 }, 80: { s: 0.90, fd: 0.58, rd: 0.54 }, 100: { s: 1.0, fd: 0.66, rd: 0.60 } };

export function dirtbike(o = {}) {
  const S = SIZES[o.size] || SIZES[100], k = S.s, yellow = o.variant === 'yellow';
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b);   // b: the upright bike; it leans on the stand
  const red = mat(yellow ? V.yellow : V.red, { rough: 0.45 }), white = mat(yellow ? V.yellow : V.white, { rough: 0.45 }), blk = mat(V.plastic, { rough: 0.7 }),
    frame = mat(yellow ? V.frame : V.red, { rough: 0.45, metal: 0.2 }), tyre = mat(V.rubber, { rough: 0.95 }), rim = mat(V.rim, { rough: 0.35, metal: 0.6 }),
    steel = mat(V.metal, { rough: 0.35, metal: 0.6 }), seat = mat(V.seat, { rough: 0.8 }), eng = mat(0x4a4b4e, { rough: 0.5, metal: 0.4 });
  const fx = 0.62 * k, rx = -0.62 * k, fr = S.fd / 2, rr = S.rd / 2, P = (x, y) => [x * k, y * k];
  wheel(b, fx, 0, S.fd, 0.08 * k + 0.02, { tyre, rim }); wheel(b, rx, 0, S.rd, 0.10 * k + 0.02, { tyre, rim });
  // front forks (rake ~27 deg) up to the steering head; swingarm back to the rear axle
  const head = [0.40 * k, 0.86 * k];
  for (const s of [-1, 1]) rod(b, steel, [fx, fr, s * 0.05], [head[0], head[1], s * 0.05], 0.022 * k + 0.006);
  for (const s of [-1, 1]) rod(b, frame, [rx, rr, s * 0.06], [-0.05 * k, 0.36 * k, s * 0.06], 0.02);
  // frame: down tube, backbone, seat rail
  rod(b, frame, [head[0], head[1] - 0.05, 0], [0.10 * k, 0.30 * k, 0], 0.025); rod(b, frame, [head[0], head[1], 0], [-0.10 * k, 0.66 * k, 0], 0.025);
  rod(b, frame, [-0.10 * k, 0.66 * k, 0], [-0.55 * k, 0.74 * k, 0], 0.018);
  box(b, eng, -0.15 * k, 0.18 * k, 0.24 * k, 0.52 * k, -0.11 * k, 0.11 * k);                 // engine
  rod(b, steel, [0.12 * k, 0.40 * k, 0.10 * k], [-0.62 * k, 0.62 * k, 0.12 * k], 0.025 * k + 0.005);   // exhaust (right side)
  prism(b, red, [P(0.02, 0.66), P(0.34, 0.76), P(0.36, 0.86), P(0.05, 0.82)], -0.12 * k, 0.12 * k);   // tank
  prism(b, seat, [P(-0.62, 0.74), P(0.05, 0.72), P(0.12, 0.80), P(-0.10, 0.82), P(-0.62, 0.80)], -0.11 * k, 0.11 * k);
  for (const s of [-1, 1]) prism(b, white, [P(-0.10, 0.58), P(-0.40, 0.66), P(-0.42, 0.76), P(-0.08, 0.72)], s > 0 ? 0.10 * k : -0.13 * k, s > 0 ? 0.13 * k : -0.10 * k);   // side panels
  prism(b, white, [P(-0.45, 0.74), P(-0.85, 0.80), P(-0.92, 0.84), P(-0.50, 0.80)], -0.09 * k, 0.09 * k);   // rear fender
  prism(b, red, [[fx - 0.20 * k, fr * 2 + 0.06], [fx + 0.25 * k, fr * 2 + 0.02], [fx + 0.27 * k, fr * 2 + 0.05], [fx - 0.18 * k, fr * 2 + 0.10]], -0.07 * k, 0.07 * k);   // front fender
  // handlebar (0.78 m wide on the 100), grips, front number plate (white, black number: 3dd561f463, 6b5bb1e9fe)
  rod(b, steel, [head[0] - 0.04, head[1] + 0.12 * k, -0.39 * k], [head[0] - 0.04, head[1] + 0.12 * k, 0.39 * k], 0.011);
  rod(b, steel, [head[0], head[1], 0], [head[0] - 0.04, head[1] + 0.12 * k, 0], 0.014);
  for (const s of [-1, 1]) rod(b, blk, [head[0] - 0.04, head[1] + 0.12 * k, s * 0.30 * k], [head[0] - 0.04, head[1] + 0.12 * k, s * 0.39 * k], 0.018);
  if (o.number != null) { const p = plate(b, o.number, 0.20 * k, 0.17 * k, [head[0] + 0.07, head[1] - 0.02, 0], Math.PI / 2); p.rotateX(-0.45); }
  box(b, white, head[0] + 0.03, head[0] + 0.06, head[1] - 0.12 * k, head[1] + 0.06 * k, -0.10 * k, 0.10 * k);   // plate backing
  // lean ~9 deg to the left (-z) on the side stand; the stand from the frame under the seat down to the ground
  b.rotation.x = -0.16; b.updateMatrix();
  const top = new THREE.Vector3(-0.05 * k, 0.30 * k, -0.10 * k).applyMatrix4(b.matrix);
  rod(g, mat(V.frame, { rough: 0.5, metal: 0.3 }), [top.x, top.y, top.z], [-0.12 * k, 0.012, -0.30 * k], 0.012);
  box(g, mat(V.frame, { rough: 0.5, metal: 0.3 }), -0.12 * k - 0.03, -0.12 * k + 0.03, 0, 0.012, -0.30 * k - 0.02, -0.30 * k + 0.02);   // stand foot
  return g;
}
