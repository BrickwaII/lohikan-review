// Outdoor object kind 'solids' (EXTRAS type: 'solids'): plain boxes at a fixed height, for furniture inside a building whose real look is a Blender file.
/* T067 (Henry Dec 10, form Q4/Q5: the rooms of the Upper Office): the boxes are the stand-in of a gltf entry: what you see until the file is there, or if it
   cannot load. One mesh, one draw call. (The viewer's walk mode only tests buildings, not outdoor objects, so you can walk through them, like every other EXTRAS object.)
   e.elev = height of the building's floor over sea level (the entry's own spot on the terrain does not matter); e.boxes = [[x0, x1, z0, z1, y0, y1, colour]] in the
   entry's frame (x right, z front, metres over e.elev). In the Node checks the boxes stand on y = 0. */
import * as THREE from 'three';
import { walkBoxes } from '../core/walkboxes.js';

export function solids(e, g) {
  const pos = [], nor = [], col = [], idx = [], c = new THREE.Color();
  for (const [x0, x1, z0, z1, y0, y1, hex] of e.boxes) {
    const b = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), o = pos.length / 3; c.set(hex);
    pos.push(...b.attributes.position.array); nor.push(...b.attributes.normal.array); idx.push(...Array.from(b.index.array, i => i + o)); for (let i = 0; i < 24; i++) col.push(c.r, c.g, c.b);
  }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G.setIndex(idx);
  const m = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })); m.name = 'solids'; g.add(m);
  if (e.elev != null) g.userData.underframe = () => { m.userData.offGround = true; m.updateWorldMatrix(true, false); const p = new THREE.Vector3().setFromMatrixPosition(m.matrixWorld); m.position.y += (e.elev - 440) - p.y; m.updateMatrixWorld(true); };   // on the real terrain: up to the floor
  /* Henry (Dec 11, T091): "instead of just drifting through walls": the furniture stops the walker: the same boxes, never drawn, at least 1 m high (the walker steps over
     anything under 0.45 m; what starts above 1 m hangs over your head and is left out). Replaces the note above that you walk through them. */
  g.userData.walkSolids = () => { m.updateWorldMatrix(true, false); const low = e.boxes.filter(b => b[4] < 1 && b[5] > 0.45); return low.length ? [walkBoxes('furniture', low.map(([x0, x1, z0, z1, , y1]) => [x0, x1, 0, Math.max(1, y1), z0, z1]), m.matrixWorld)] : []; };
  return g;
}
