// Outdoor object kind 'steppingstones' (EXTRAS type: 'steppingstones'): flat flagstones set in the lawn, one after the other, as ONE mesh.
/* Henry (Dec 12, T111: "photo realistic to the overall fields and roads"; T111g, Dec 23): Ghost IMG_8256 (Oct 2026) shows a line of flat grey
   flagstones in the grass from the A-frame yard to the porch steps of Cabin 10: uneven outlines, tops about level with the short grass.
   e.stones: [dx, dy, across, along] per stone, map offsets from e.map (m); across = size square to the path, along = in the walking direction (the
   path runs along local +x). e.h = top above the terrain (0.045: just over the lawn), e.sink (0.12), e.color (PALETTE.stone name).
   On the real terrain (core/settle.js calls userData.underframe with the ground height in this frame) every stone lies on the ground, tilted with it. */
import * as THREE from 'three';
import { PALETTE } from '../core/materials.js';

const N = 9;   // corners per stone
const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };   // fixed numbers: the same stones every time

export function steppingstones(e, g) {
  const H = e.h ?? 0.045, base = new THREE.Color(PALETTE.stone[e.color || 'dryLight']);
  const M = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 });
  const geo = new THREE.BufferGeometry(), mesh = new THREE.Mesh(geo, M); mesh.name = 'stepping_stones'; mesh.receiveShadow = true; g.add(mesh);
  const build = (gl, sink) => {
    const P = [], C = [];
    (e.stones || []).forEach(([dx, dy, across, along], i) => {
      const t = 0.86 + 0.26 * rnd(i, 1), top = [], low = [];
      for (let k = 0; k < N; k++) {
        const a = (k + 0.5 * rnd(i, 10 + k)) / N * 2 * Math.PI, r = 0.88 + 0.2 * rnd(i, 30 + k), s = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));   // between an ellipse and a box
        const q = r * (0.45 + 0.55 / s) / 2, x = dx + Math.cos(a) * q * along, z = -dy + Math.sin(a) * q * across, y = gl(x, z);
        top.push([x, y + H, z]); low.push([x, y - sink, z]);
      }
      const mid = [dx, gl(dx, -dy) + H, -dy];
      const tri = (a, b, c, f) => { P.push(...a, ...b, ...c); for (let j = 0; j < 3; j++) C.push(base.r * f, base.g * f, base.b * f); };
      for (let k = 0; k < N; k++) { const j = (k + 1) % N;
        tri(mid, top[j], top[k], t); tri(top[k], top[j], low[j], t * 0.7); tri(top[k], low[j], low[k], t * 0.7); }
    });
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    geo.computeVertexNormals(); geo.computeBoundingBox(); geo.computeBoundingSphere();
  };
  build(() => 0, 0);                                         // flat ground (node checks): standing on y = 0
  g.userData.underframe = gl => build(gl, e.sink ?? 0.12);   // real terrain
  return g;
}
