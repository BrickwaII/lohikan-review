// Assets: paintball field bunkers. Front toward local +x, standing on y = 0, metres.
/* Henry (Dec 10, form): the paintball field "has lots of blown-up barriers/objects" = inflatable (air) bunkers. Henry (Dec 11, T094): build the
   big items of each activity. Seen: 2017 paintball video frames 88419eb5d9 (night field under lights: white inflatables, round cans and tall
   pointed ones) and 9ea29df23d (straight down: white round bunkers scattered over the field); NAIP 2019 + 2022 aerials: ~25 white 1.5-3 m
   blobs in the same places both years (positions: see the extras comment). Sizes are the usual air-bunker sizes (guesses): can
   (cylinder) 1.0 m across x 1.5 m, dorito (upright triangle) 1.3 m sides x 1.2 m, brick 1.8 x 1.2 x 1.2 m. White fabric, grey base seam. */
import * as THREE from 'three';
import { mat, box } from './parts.js';

export function bunker(o = {}) {
  const g = new THREE.Group(), white = mat(o.color ?? 0xeeeeea, { rough: 0.55 }), seam = mat(0x8d9094, { rough: 0.7 }), shape = o.shape || 'can';
  if (shape === 'can') {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.42, 16), white); c.position.y = 0.79; g.add(c);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.08, 16), seam); b.position.y = 0.04; g.add(b);
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2), white); t.scale.y = 0.16; t.position.y = 1.5; g.add(t);   // puffed top
  } else if (shape === 'dorito') {
    const r = 1.3 / Math.sqrt(3), c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, 1.12, 3), white); c.position.y = 0.64; g.add(c);   // upright triangle, slightly narrower at the top
    const b = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.02, r + 0.02, 0.08, 3), seam); b.position.y = 0.04; g.add(b);
  } else {   // brick
    box(g, white, -0.9, 0.9, 0.08, 1.2, -0.6, 0.6); box(g, seam, -0.92, 0.92, 0, 0.08, -0.62, 0.62);
  }
  return g;
}
