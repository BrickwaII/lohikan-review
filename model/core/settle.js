// Settle an outdoor object onto the real terrain (the viewer calls this once per EXTRAS object, after placing and turning it).
/* Henry (Dec 10, physics): "make sure there is some physics logic being applied, like making sure things wouldn't just fall over or
   straight down". The viewer stands each object at the terrain height of its centre point, so on a slope its downhill posts, legs, stair
   feet and slab edges hung in the air (tools/review/terrain_check.py, T059). This step gives every ground part (its bottom within 5 cm of
   the object's base) a footing down to the terrain under its lowest corner, like a real footing:
     - posts, legs, stringers and other small parts (both sides under FOOT_MAX) continue down in their own material and shape: they just get longer;
     - slabs, decks, floors and wall bottoms get a concrete plinth (PALETTE.concrete) of the same footprint;
   On the uphill side the footing simply disappears into the ground. Parts off the ground are untouched, and nothing is ever moved up.
   Tilted parts (rails, stair stringers set on a slope) are left alone; flat sheets laid down with a rotation (a patio plane) get a plinth just under them;
   upright sheets (a door plane on a shed wall) are carried by their wall and get none.
   A part marked userData.offGround by its kind (fence rails) is never a ground part.
   A sub-group marked userData.ground (each bench of a row, standing on its own dz) is its own base for the 5 cm ground-part test. Water objects are skipped. Cheap: a bounding box and five terrain
   samples per ground part. The extended parts are marked (userData.footed) so terrain_check.py checks their footing instead. */
import * as THREE from 'three';
import { PALETTE } from './materials.js';

export const SETTLE_SKIP = new Set(['dock', 'buoyline', 'iceberg', 'watertramp', 'ropeswing', 'waterslide_water']);   // water objects
const BASE = 0.05, TOL = 0.05, SINK = 0.05, FOOT_MAX = 1.0;
let concrete = null;

/* Henry (Dec 12, T105): buildings use the same hook for their porch stairs (core/building.js: flights reach the terrain); the viewer calls
   this for each kit building after placing it (buildings are not settled otherwise). gl(x, z) = terrain height in the group's own frame. */
export function runUnderframe(g, groundY) {
  if (typeof g.userData.underframe !== 'function') return false;
  g.updateMatrixWorld(true);
  const v = new THREE.Vector3(), q0 = g.position.y;
  g.userData.underframe((x, z) => { v.set(x, 0, z).applyMatrix4(g.matrixWorld); return groundY(v.x, v.z) - q0; });
  g.updateMatrixWorld(true); return true;
}

// g: the placed group (position + rotation.y set). groundY(x, z): terrain height in world y at world x, z. e: the EXTRAS entry.
// Returns how many footings were added.
export function settleToTerrain(g, groundY, e = {}) {
  if (SETTLE_SKIP.has(e.type) || e.settle === false) return 0;
  g.updateMatrixWorld(true);
  /* Henry (Dec 11, T075b): "there are wooden supports holding up the back" of the amphitheater stage. A kind that carries part of itself
     on its own timber frame over a slope (posts, beams, bracing sized to the real ground) sets g.userData.underframe = gl => {...}; it is
     called here first with gl(x, z) = terrain height in the object's own frame, builds the frame and marks the parts it carries
     (userData.offGround). Then the footing pass below runs as usual (the new posts already meet the ground, so they get nothing). */
  runUnderframe(g, groundY);
  const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), meshes = [];
  g.traverse(m => { if (m.isMesh && !m.userData.offGround && m.visible !== false && m.geometry && !(m.material && m.material.transparent && m.material.opacity < 0.5)) meshes.push(m); });
  const L = new THREE.Matrix4(), LI = new THREE.Matrix4(), mi = new THREE.Matrix4(), w = new THREE.Vector3(), up = new THREE.Vector3();
  const pos = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); let added = 0;
  for (const me of meshes) {
    const geo = me.geometry; if (!geo.boundingBox) geo.computeBoundingBox(); const gb = geo.boundingBox; if (!gb || gb.isEmpty()) continue;
    L.multiplyMatrices(inv, me.matrixWorld);
    const p = geo.parameters || {}, cyl = geo.type === 'CylinderGeometry', rb = p.radiusBottom ?? 0.5;
    let base = 0; for (let a = me.parent; a && a !== g; a = a.parent) if (a.userData.ground) { base = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().multiplyMatrices(inv, a.matrixWorld)).y; break; }   // a sub-object on its own ground (a bench in a row, with its own dz)
    const n = me.isInstancedMesh ? me.count : 1, feet = [];
    for (let i = 0; i < n; i++) {
      if (me.isInstancedMesh) { me.getMatrixAt(i, mi); LI.multiplyMatrices(L, mi); } else LI.copy(L);
      const b = gb.clone().applyMatrix4(LI); if (b.min.y > base + BASE) continue;                // not a ground part
      const sx = b.max.x - b.min.x, sz = b.max.z - b.min.z; if (sx < 0.02 && sz < 0.02) continue;
      LI.decompose(pos, q, sc); up.set(0, 1, 0).applyQuaternion(q);
      const flat = b.max.y - b.min.y < 0.03;                                                       // a flat ground sheet (patio, mat) laid down with a rotation
      if (!flat && Math.min(gb.max.x - gb.min.x, gb.max.z - gb.min.z) < 0.01 && Math.abs(up.y) > 0.995) continue;   // an upright sheet (a door or sign face on a wall): carried by its wall
      if (up.y < 0.995 && !flat) continue;                                                         // tilted or upside down: leave it
      let t = Infinity;
      for (const [x, z] of [[b.min.x, b.min.z], [b.max.x, b.min.z], [b.max.x, b.max.z], [b.min.x, b.max.z], [(b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2]]) {
        w.set(x, b.min.y, z).applyMatrix4(g.matrixWorld); t = Math.min(t, groundY(w.x, w.z) - w.y + b.min.y); }   // terrain in the group's frame
      if (b.min.y - t <= TOL) continue;                                                            // already meets the ground
      // footing in the part's own frame: same footprint (and shape for cylinders), from SINK under the lowest terrain up to the part's bottom
      if (up.y < 0.995) {   // flat sheet: a plinth under its footprint in the object's own axes
        feet.push({ m: new THREE.Matrix4().compose(new THREE.Vector3((b.min.x + b.max.x) / 2, (t - SINK + b.min.y - 0.01) / 2, (b.min.z + b.max.z) / 2), new THREE.Quaternion(), new THREE.Vector3(sx, b.min.y - 0.01 - t + SINK, sz)), small: Math.max(sx, sz) < FOOT_MAX, i, box: true }); continue; }
      const y0 = (t - SINK - pos.y) / sc.y, y1 = (b.min.y + 0.01 - pos.y) / sc.y, small = Math.max(sx, sz) < FOOT_MAX;
      const c = cyl ? new THREE.Vector3(0, (y0 + y1) / 2, 0) : new THREE.Vector3((gb.min.x + gb.max.x) / 2, (y0 + y1) / 2, (gb.min.z + gb.max.z) / 2);   // cylinders: around their axis
      const s = cyl ? new THREE.Vector3(2 * rb, y1 - y0, 2 * rb) : new THREE.Vector3(gb.max.x - gb.min.x, y1 - y0, gb.max.z - gb.min.z);
      feet.push({ m: new THREE.Matrix4().multiplyMatrices(LI, new THREE.Matrix4().compose(c, new THREE.Quaternion(), s)), small, i });
    }
    if (!feet.length) continue;
    // unit footing: 1 x 1 x 1 box, or a unit cylinder of the part's shape (same segments and arc), scaled per footing
    const unit = cyl ? new THREE.CylinderGeometry(0.5, 0.5, 1, p.radialSegments || 16, 1, false, p.thetaStart || 0, p.thetaLength ?? Math.PI * 2) : new THREE.BoxGeometry(1, 1, 1);
    const ubox = cyl ? new THREE.BoxGeometry(1, 1, 1) : unit;
    for (const small of [true, false]) for (const box of [false, true]) {
      const list = feet.filter(f => f.small === small && !!f.box === box); if (!list.length) continue;
      const mat = small ? me.material : (concrete ||= new THREE.MeshStandardMaterial({ color: PALETTE.concrete, roughness: 0.95 }));
      const im = new THREE.InstancedMesh(box ? ubox : unit, mat, list.length); list.forEach((f, k) => im.setMatrixAt(k, f.m)); im.instanceMatrix.needsUpdate = true;
      if (im.computeBoundingBox) im.computeBoundingBox(); if (im.computeBoundingSphere) im.computeBoundingSphere(); im.name = 'footing'; im.userData.footing = true; im.castShadow = im.receiveShadow = true; g.add(im); added += list.length; }
    if (me.isInstancedMesh) me.userData.footed = new Set([...(me.userData.footed || []), ...feet.map(f => f.i)]); else me.userData.footed = true;
  }
  return added;
}
