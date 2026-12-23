// Doors that open and close (T083b). Runtime only: finds every door leaf in the scene and swings it with a short ease.
/* Henry (Dec 11): "we will need to start working on doors, and have them open and close (not instantaneously, we'll want a small animation,
   so that we can have a realistic journey through the camp, instead of just drifting through walls."
   Leaf convention (T084 circus doors, T083a building kit): a leaf is a Group whose origin is on its hinge jamb; it swings about its local y axis.
   leaf.userData = { hinge, swing, width, height, axis: 'y', openAngle } (openAngle in radians, added to the closed rotation.y).
   Leaves of one door (double doors) share a parent group. A kit building's leaves are hidden while every leaf of that building is closed:
   a merged copy of the closed leaves (group.userData.closedCopy) draws them instead, so closed doors cost no extra draw calls.
   Defaults (OPEN for Henry, Dec 11): open when the walker comes within ~1.5 m heading toward the door, 0.7 s ease, close ~3 s after the walker
   has gone by; a tap/click on a door toggles it (a door you shut stays shut until you walk away from it). */
import * as THREE from 'three';
import { leafMoved } from './parts.js';

const OPEN_S = 0.7, CLOSE_AFTER = 3.0, NEAR = 1.5, AWAY = 2.2, MANUAL_RESET = 5.0;
const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

export function makeDoors() {
  const doors = [];   // { leaves: [{ leaf, closed, angle }], centre: Vector3 (world, bottom middle), t, target, away, manual, kit }
  const byLeaf = new Map(); const meshes = [];
  const tmp = new THREE.Vector3();

  function add(root) {
    root.updateMatrixWorld(true);
    const groups = new Map();
    root.traverse(o => { const u = o.userData; if (u && typeof u.openAngle === 'number' && u.axis === 'y' && !u.fixedDoor) { const p = o.parent; if (!groups.has(p)) groups.set(p, []); groups.get(p).push(o); } });
    for (const [parent, leaves] of groups) {
      const c = new THREE.Vector3(); let n = 0;
      for (const leaf of leaves) { const u = leaf.userData; const sgn = u.hingeSign ?? (u.hinge === 'east' || u.hinge === 'right' ? -1 : 1);
        c.add(leaf.localToWorld(tmp.set(sgn * u.width / 2, 0, 0))); n++; }
      c.multiplyScalar(1 / n);
      let kit = null; for (let p = parent; p; p = p.parent) if (p.userData && p.userData.closedCopy) { kit = p; break; }
      const d = { leaves: leaves.map(leaf => ({ leaf, closed: leaf.rotation.y, angle: leaf.userData.openAngle })), centre: c, t: 0, target: 0, away: 0, manual: null, kit, name: parent.name };
      doors.push(d);
      if (kit) for (let p = kit; p; p = p.parent) if (p.userData.parts) p.userData.showDoors = () => showKit(kit);
      for (const leaf of leaves) { byLeaf.set(leaf, d); leaf.traverse(m => { if (m.isMesh) meshes.push(m); }); }
    }
  }

  // a kit building shows its separate leaves while any of its doors is not shut, its merged closed copy otherwise
  function showKit(kit) {
    const any = doors.some(d => d.kit === kit && (d.t > 0 || d.target > 0));
    /* Henry (Dec 23, T152): near the camera the Blender door parts (core/parts.js) are drawn instead of the plain leaves and their closed copy */
    let detailed = false; for (let p = kit; p; p = p.parent) if (p.userData.partsNear) detailed = true;
    kit.userData.closedCopy.visible = !any && !detailed;
    kit.traverse(o => { if (o.isMesh && o.userData.doorLeaf) o.visible = any && !detailed; });
  }

  /* Henry (Dec 12, T105): the leaf's world matrix is refreshed right away, so the walker's collision rays see where the leaf is now (not where
     it was at the last frame drawn; a scripted walk that draws no frames was stopped by doors that had already opened) */
  function set(d, t) { d.t = t; const e = ease(t); for (const L of d.leaves) { L.leaf.rotation.y = L.closed + L.angle * e; L.leaf.updateMatrixWorld(true); leafMoved(L.leaf); } }
  function start(d, target) { if (d.target === target) return; d.target = target; if (d.kit) showKit(d.kit); }

  /* walker: { foot: world Vector3, dir: world Vector3 (unit, horizontal) or null when standing still, speed: m/s } or null (not walking) */
  function update(dt, walker) {
    for (const d of doors) {
      if (walker) {
        const dx = d.centre.x - walker.foot.x, dz = d.centre.z - walker.foot.z, dist = Math.hypot(dx, dz), dy = Math.abs(walker.foot.y - d.centre.y);
        const near = dy < 1.2 && dist < Math.max(NEAR, (walker.speed || 0) * 0.45);
        if (d.manual !== null) { if (dist > MANUAL_RESET) d.manual = null; }
        else if (near && walker.dir && (dx * walker.dir.x + dz * walker.dir.z) > 0.2 * dist) { start(d, 1); d.away = 0; }
        else if (d.target === 1) {
          if (dist > AWAY || dy >= 1.2) { d.away += dt; if (d.away > CLOSE_AFTER) start(d, 0); } else d.away = 0;
        }
      }
      if (d.t !== d.target) { set(d, d.target > d.t ? Math.min(1, d.t + dt / OPEN_S) : Math.max(0, d.t - dt / OPEN_S)); if (d.t === 0 && d.kit) showKit(d.kit); }
    }
  }

  function toggle(obj) { let o = obj; while (o && !byLeaf.has(o)) o = o.parent; const d = o && byLeaf.get(o); if (!d) return false;
    start(d, d.target ? 0 : 1); d.manual = d.target; d.away = 0; return true; }

  // for renders: put doors (all, or the ones whose name / centre match) at an exact opening amount 0..1
  function pose(t, filter) { for (const d of doors) if (!filter || filter(d)) { d.target = t > 0 ? 1 : 0; set(d, t); if (d.kit) showKit(d.kit); } }

  return { add, update, toggle, pose, doors, meshes };
}
