// Distance culling (T042j): skip drawing what cannot be seen from where the camera is, with no visible change near the camera.
/* Henry (Dec 5): "Speed shouldn't be the top priority, quality should be, but maybe we can make improvements by how the model is shown to the
   viewer." Henry (Dec 13): "Let me know if adding culling to the 3d model viewer site would help, and if so add it".
   three.js already skips what is off-screen (frustum culling). This adds two distance rules, worked out from the camera position only, so a
   given camera always gets the same picture (regress / review renders stay valid):
   1. Building interiors (meshes tagged userData.cullIn by core/building.js and the Sports Center: furniture, bunks, blocks, trusses, frames,
      partition walls, the hall/court/canteen/gym/dance-studio insides; NOT the circus, whose walls are partly open, and NOT inner wall finish,
      floors or ceilings): drawn only when the camera is within INTERIOR_M (45 m) of the building's bounding box. Farther away the walls hide them.
   2. Small outdoor details (meshes with a bounding sphere under SMALL_R = 0.6 m that core/batch.js did not merge): drawn only within SMALL_M
      (150 m), where they are a few pixels at most.
   Hidden meshes are moved to the layer the camera does not draw (HIDDEN_LAYER, as batch.js does), never `visible = false`, so the buttons,
   circus modes and door logic that switch `visible` are not disturbed, and walk collisions (which test HIDDEN_LAYER too) still work.
   The lists are collected once after the build; update(camera) is a short loop over them, run only when the camera has moved.
   off() draws everything again (Real photos does this while it paints); the viewer page turns it off with ?cull=0. */
import * as THREE from 'three';
import { HIDDEN_LAYER } from './batch.js';

export const INTERIOR_M = 45, SMALL_M = 150, SMALL_R = 0.6;
const DYNAMIC_KEYS = ['openAngle', 'doorLeaf', 'circusModes', 'circusSetup', 'setState', 'apparatus', 'modes', 'hideIn', 'crashMat', 'noMerge', 'realOnly', 'state'];

export function distanceCull(roots, opts = {}) {
  const owned = new Set(opts.batch ? opts.batch.originals : []);   // meshes batch.js merged: it already handles them by distance
  const interiorM = opts.interiorM ?? INTERIOR_M, smallM = opts.smallM ?? SMALL_M, smallR = opts.smallR ?? SMALL_R;
  const units = [], small = [], sphere = new THREE.Sphere();
  for (const root of roots) {
    root.updateMatrixWorld(true);
    // 1. interiors: one unit per building (the root: a kit building, an outdoor object, the Sports Center), box = the whole building
    const ins = []; root.traverse(o => { if (o.isMesh && o.userData.cullIn && !o.children.length && o.layers.mask === 1 && !owned.has(o)) ins.push(o); });
    if (ins.length) units.push({ box: new THREE.Box3().setFromObject(root), meshes: ins, near: null });
    // 2. small details: skip anything that moves or changes (same keys as batch.js), interiors and batch-owned meshes
    const walk = o => {
      const u = o.userData; if (u) for (const k of DYNAMIC_KEYS) if (u[k] !== undefined) return;
      if (o.isMesh && !o.isInstancedMesh && !o.children.length && !o.userData.cullIn && !owned.has(o) && o.layers.mask === 1 && o.frustumCulled !== false && o.geometry) {
        const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
        sphere.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
        if (sphere.radius < smallR) small.push({ o, c: sphere.center.clone(), r: sphere.radius, near: null });
      }
      for (const c of o.children) walk(c);
    };
    walk(root);
  }
  let enabled = false; const last = new THREE.Vector3(NaN, NaN, NaN);
  const show = (list, n) => { for (const o of list) o.layers.set(n ? 0 : HIDDEN_LAYER); };
  const api = {
    units, small, stats: { interiorUnits: units.length, interiorMeshes: units.reduce((a, u) => a + u.meshes.length, 0), smallMeshes: small.length, hidden: 0 },
    get enabled() { return enabled; },
    update(camera) {
      if (!enabled) return; const p = camera.position; if (p.equals(last)) return; last.copy(p);
      let hid = 0;
      for (const u of units) { const n = u.box.distanceToPoint(p) < interiorM; if (n !== u.near) { u.near = n; show(u.meshes, n); } if (!n) hid += u.meshes.length; }
      for (const s of small) { const n = s.c.distanceTo(p) - s.r < smallM; if (n !== s.near) { s.near = n; s.o.layers.set(n ? 0 : HIDDEN_LAYER); } if (!n) hid++; }
      api.stats.hidden = hid;
    },
    on() { if (enabled) return; enabled = true; last.set(NaN, NaN, NaN); for (const u of units) u.near = null; for (const s of small) s.near = null; },
    off() { if (!enabled) return; enabled = false; for (const u of units) { u.near = true; show(u.meshes, true); } for (const s of small) { s.near = true; s.o.layers.set(0); } },
  };
  api.on();
  return api;
}
