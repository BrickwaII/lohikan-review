// Outdoor object kind 'noticeboard' (EXTRAS type: 'noticeboard'): a camp notice board on two posts under its own small gable roof.
/* Photo p00617 (Oct 2026, from the Lower Office deck, T115d/T115f): on the flagpole quad, between the Senior Dining Hall porches and the
   flagpoles, stand two notice boards: two white posts, a pale sage-green board framed in white, a little pale shingled gable roof with white
   trim whose ridge runs along the board (the gable end shows at the side). The 2019 LiDAR shows both roofs: ridge ~2.5 m, eaves ~2.15 m,
   ~2.1 m long and ~1.6-2.2 m deep. Local frame: the board runs along x and faces +z (both faces the same). e.w = roof length (2.1),
   e.d = roof depth (1.6), e.h = ridge (2.5), e.eave = eave height (2.15). The board's real size and colour are read from one photo. */
import * as THREE from 'three';
import { PALETTE } from '../core/materials.js';
import { furnitureItem } from './benches.js';

export function noticeboard(e, g) {
  const W = e.w ?? 2.1, D = e.d ?? 1.6, H = e.h ?? 2.5, EA = e.eave ?? 2.15, PW = W - 0.5;   // PW: post to post
  const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide });
  const white = mat(PALETTE.trim.white), board = mat(0xb9c6ad), roof = mat(0xc9c4b8);
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
  for (const s of [-1, 1]) box(0.1, EA + 0.4, 0.1, white, s * PW / 2, (EA - 0.4) / 2, 0);   // posts, 0.4 m into the ground
  box(PW - 0.1, 1.2, 0.05, board, 0, 1.05, 0);                                               // board 0.45-1.65 m
  for (const y of [0.42, 1.68]) box(PW, 0.07, 0.09, white, 0, y, 0);                         // white frame top/bottom
  box(PW, 0.1, 0.12, white, 0, EA - 0.08, 0);                                                // top beam under the roof
  const hd = D / 2, rl = Math.hypot(hd, H - EA), ang = Math.atan2(H - EA, hd);
  for (const s of [-1, 1]) { const p = box(W, 0.04, rl, roof, 0, (H + EA) / 2, s * hd / 2); p.rotation.x = s * ang;
    box(W + 0.02, 0.1, 0.04, white, 0, EA - 0.03, s * hd); }                                  // roof planes + white fascia at the eaves
  for (const s of [-1, 1]) for (const t of [-1, 1]) { const r = box(0.04, 0.12, rl + 0.04, white, s * (W / 2 + 0.01), (H + EA) / 2 - 0.02, t * hd / 2); r.rotation.x = t * ang; }   // rake trim at both gable ends
  /* T156 (Henry Dec 23: "prioritize the use of blender ... more realistic"): near the camera the Blender board (assets/furniture-camp, built at these
     default sizes from p00617) is drawn instead; a board with its own sizes keeps this one. */
  if (W === 2.1 && D === 1.6 && H === 2.5 && EA === 2.15) furnitureItem(g, 'noticeboard');
  return g;
}
