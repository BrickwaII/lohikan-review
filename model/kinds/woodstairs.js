// Outdoor object kind 'woodstairs' (EXTRAS type: 'woodstairs').
// Timber hillside stairs going DOWN along local +x: top tread at e.dzTop, bottom at e.dzBot (both relative to the origin,
// which sits on the ground at the middle). Landscape-timber risers with gravel treads plus a simple post-and-rail handrail.
/* T134c (Henry Dec 17: "There are many missing stairs, or ones that are the wrong size, angle, or direction"; audit T134 #7/#9): the flight
   used to be one straight line from dzTop to dzBot raised by e.lift (0.25-0.45 m) so no tread sank into the smoothed terrain, which left the
   top and bottom steps floating 0.3-0.5 m over the ground (Arts & Crafts hill stairs, Dining Hall road stairs). Now the stair is cut into the
   bank like real landscape-timber steps: in the viewer core/settle.js calls g.userData.underframe with the real terrain in this frame, and the
   flight is rebuilt from it: the top tread is level with the ground at the top end, the bottom tread level with the ground at the foot, the
   risers are equal (n = drop / e.rise, default 0.18 m) and each riser stands where the ground has come down to the tread below it, so every
   tread is level with the bank at its uphill edge and at most about one riser over it at its front (the timber riser face shows, gravel fill
   underneath; tread runs vary with the slope; a flat stretch becomes one long gravel tread). No tread sinks into the grass. The handrail
   follows the treads. e.lift is no longer used. Without terrain (node checks) the ground is the straight dzTop..dzBot line.
   g.userData.stairEnds / stairTreads (this frame) let tools/review/terrain_check.py check the ends against the terrain. */
import * as THREE from 'three';
import { PALETTE } from '../core/materials.js';

export const MIN_RUN = 0.3;   // shortest tread (m)

// tread layout over ground heights gs[i] at xs[i] (i = 0 top .. N foot): [{x0, x1, h}], top first
export function stairLayout(xs, gs, rise = 0.18) {
  const N = xs.length - 1, L = xs[N] - xs[0], top = gs[0], bot = Math.min(gs[N], top), D = top - bot;
  const n = Math.max(1, Math.round(D / rise)), h = k => top - k * D / n;
  const env = []; let m = Infinity; for (const v of gs) env.push(Math.max(bot, m = Math.min(m, v)));   // the ground, never rising again downhill
  const cross = y => { for (let i = 1; i <= N; i++) if (env[i] <= y) { const a = env[i - 1], b = env[i]; return xs[i - 1] + (a === b ? 0 : (a - y) / (a - b)) * (xs[i] - xs[i - 1]); } return xs[N]; };
  const X = [xs[0]]; for (let k = 1; k <= n; k++) X.push(Math.max(cross(h(k)), X[k - 1] + MIN_RUN));   // riser k where the ground has come down to tread k
  const minRun = Math.min(MIN_RUN, L / (n + 1));
  for (let k = n; k >= 1; k--) X[k] = Math.min(X[k], xs[N] - (n - k + 1) * minRun, k < n ? X[k + 1] - minRun : Infinity);
  for (let k = 1; k <= n; k++) X[k] = Math.max(X[k], X[k - 1] + minRun * 0.5);
  X.push(xs[N]);
  return Array.from({ length: n + 1 }, (_, k) => ({ x0: X[k], x1: X[k + 1], h: h(k) }));
}

export function woodstairs(e, g) {
  const L = e.len, W = e.w || 1.6, rise = e.rise || 0.18;
  const timber = new THREE.MeshStandardMaterial({ color: e.color || 0x6e4f33, roughness: 0.95 });
  const gravel = new THREE.MeshStandardMaterial({ color: 0x8c8070, roughness: 1 });
  const build = gl => {
    for (const c of [...g.children]) { g.remove(c); c.geometry?.dispose(); }
    const N = Math.max(4, Math.ceil(L / 0.1)), xs = [], gs = [];
    for (let i = 0; i <= N; i++) { const x = -L / 2 + L * i / N; xs.push(x); gs.push((gl(x, -W / 2) + gl(x, 0) + gl(x, W / 2)) / 3); }
    const T = stairLayout(xs, gs, rise);
    T.forEach((t, k) => {
      let lo = Infinity; for (let i = 0; i <= N; i++) if (xs[i] >= t.x0 - 1e-6 && xs[i] <= t.x1 + 1e-6) lo = Math.min(lo, gs[i]);
      const dep = Math.max(0.3, t.h - lo + 0.15), run = t.x1 - t.x0;   // gravel fill down into the ground under the whole tread
      const fill = new THREE.Mesh(new THREE.BoxGeometry(run, dep, W), gravel); fill.position.set((t.x0 + t.x1) / 2, t.h - dep / 2, 0); g.add(fill);
      const up = k ? T[k - 1].h : t.h + 0.03;   // timber riser at the tread's uphill edge, up to the tread above (the top one is an edging board)
      const riser = new THREE.Mesh(new THREE.BoxGeometry(0.14, up - t.h + dep, W + 0.1), timber); riser.position.set(t.x0 + 0.07, (up + t.h - dep) / 2, 0); g.add(riser);
    });
    const zAt = x => (T.find(t => x <= t.x1 + 1e-6) || T[T.length - 1]).h;
    /* Henry (Dec 23, T171): "Make all the railings white." The hand rail and its posts; the timber risers stay wood. */
    const railM = new THREE.MeshStandardMaterial({ color: PALETTE.paint.railing, roughness: 0.88 });
    if (e.rail !== false) for (const s of (e.rails || [1])) {
      const np = Math.max(2, Math.round(L / 1.8) + 1), P = [];
      for (let k = 0; k < np; k++) {
        const x = -L / 2 + 0.2 + k * (L - 0.4) / (np - 1), z = zAt(x); P.push([x, z + 0.95]);
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.3, 0.1), railM); p.position.set(x, z + 0.35, s * (W / 2 + 0.1)); g.add(p);
      }
      for (let k = 1; k < np; k++) { const [xa, ya] = P[k - 1], [xb, yb] = P[k];
        const r = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(xb - xa, yb - ya) + 0.06, 0.07, 0.07), railM);
        r.position.set((xa + xb) / 2, (ya + yb) / 2, s * (W / 2 + 0.1)); r.rotation.z = Math.atan2(yb - ya, xb - xa); r.userData.offGround = true; g.add(r); }
    }
    g.userData.stairEnds = [{ x: -L / 2, z: 0, y: T[0].h }, { x: L / 2, z: 0, y: T[T.length - 1].h }];
    g.userData.stairTreads = T;
  };
  const dzTop = e.dzTop ?? 0.8, dzBot = e.dzBot ?? -0.8;
  build(x => dzTop + (dzBot - dzTop) * (x / L + 0.5));   // flat-file fallback: the straight line between the given end heights
  g.userData.underframe = gl => build(gl);
  return g;
}
