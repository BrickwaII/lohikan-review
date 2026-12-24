// Boxes that stop and carry the walker but are never drawn (T091): a stand-in "mesh" for the viewer's walk colliders.
/* Henry (Dec 11): "a realistic journey through the camp, instead of just drifting through walls." Testing drawn meshes, or even the ~4,000 triangles of simple boxes, cost
   ~5 ms a step on a slow phone; the exact ray-box test below does the same in a few hundredths of that. A box is one-sided like a wall seen from outside: a ray that starts
   inside it passes, so someone dropped inside a wall or a table can walk out. boxes = [[x0, x1, y0, y1, z0, z1]] in the frame of `world` (a Matrix4 without scale). */
import * as THREE from 'three';

export function walkBoxes(name, boxes, world) {
  const B = Float64Array.from(boxes.flat()), g = new THREE.BufferGeometry(), m = new THREE.Mesh(g, undefined), all = new THREE.Box3(), inv = new THREE.Matrix4().copy(world).invert(), ray = new THREE.Ray(), nb = new THREE.Box3();
  for (const [x0, x1, y0, y1, z0, z1] of boxes) all.union(nb.set(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1)));
  g.boundingBox = all; g.boundingSphere = all.getBoundingSphere(new THREE.Sphere());
  m.name = name; m.userData.boxes = boxes; m.matrixAutoUpdate = false; m.matrix.copy(world); m.matrixWorld.copy(world);
  m.raycast = (rc, hits) => {
    ray.copy(rc.ray).applyMatrix4(inv); const o = [ray.origin.x, ray.origin.y, ray.origin.z], d = [ray.direction.x, ray.direction.y, ray.direction.z];
    for (let i = 0; i < B.length; i += 6) {
      let t0 = -Infinity, t1 = rc.far, ax = 0, miss = false;
      for (let a = 0; a < 3 && !miss; a++) { const lo = B[i + 2 * a], hi = B[i + 2 * a + 1];
        if (Math.abs(d[a]) < 1e-12) { miss = o[a] < lo || o[a] > hi; continue; }
        let p = (lo - o[a]) / d[a], q = (hi - o[a]) / d[a]; if (p > q) { const r = p; p = q; q = r; } if (p > t0) { t0 = p; ax = a; } if (q < t1) t1 = q; miss = t0 > t1; }
      if (miss || t0 < rc.near || t0 < 0) continue;
      const n = new THREE.Vector3(); n.setComponent(ax, -Math.sign(d[ax])); hits.push({ distance: t0, point: rc.ray.at(t0, new THREE.Vector3()), object: m, face: { a: 0, b: 0, c: 0, normal: n, materialIndex: 0 } });
    } };
  return m;
}
