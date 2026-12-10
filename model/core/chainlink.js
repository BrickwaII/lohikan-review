// Shared chain-link fence: one builder for every chain-link run (basketball courts, skate park, pool; T056).
/* Henry (Dec 10 area review, T056): the fences in the real 360s s37 (skate), s14 (basketball) and s22 (pool) are clearly visible
   chain-link with steel posts about every 3 m (10 ft), a top rail and, on the 3 m court fences, a middle rail about half way up.
   The old fences were plain grey see-through sheets (opacity 0.3-0.35) that almost vanished at walk height (courts) or read as a
   grey sheet (pool). Here the mesh is ONE tiled alpha texture on a plane per run (a 2-inch diamond tile, mipmapped so it fades to an
   even haze at a distance, like the real mesh), not thousands of wires. Posts go down to the run's base; rails and mesh are carried by
   the posts (userData.offGround, so core/settle.js only gives footings to the posts). */
import * as THREE from 'three';
import { PALETTE, scaleUV } from './materials.js';

const DIAMOND = 0.06;   // metres per texture tile (one diamond: real 2-inch mesh measured corner to corner is ~5-6 cm)
let ALPHA = null;
function alphaTex() {   // white wire lines on black: used as an alphaMap (green channel), so mipmaps average to the right density
  if (ALPHA) return ALPHA;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#fff'; x.lineWidth = 10; x.lineCap = 'square';
  for (const o of [-64, 0, 64]) { x.beginPath(); x.moveTo(o, 0); x.lineTo(o + 64, 64); x.stroke(); x.beginPath(); x.moveTo(o + 64, 0); x.lineTo(o, 64); x.stroke(); }
  ALPHA = new THREE.CanvasTexture(c); ALPHA.wrapS = ALPHA.wrapT = THREE.RepeatWrapping; ALPHA.anisotropy = 8; return ALPHA;
}
/* style: 'galvanized' (bare steel, light grey: s37 skate park, s22 pool) or 'vinyl' (black vinyl-coated mesh and black posts: s14 basketball). */
const STYLE = {
  galvanized: { mesh: PALETTE.fence.galvanized, post: PALETTE.fence.galvanizedPost, opacity: 0.85 },
  vinyl: { mesh: PALETTE.fence.vinyl, post: PALETTE.fence.vinylPost, opacity: 1.0 },
};
const MATS = new Map();
function mats(style) {
  if (!MATS.has(style)) { const s = STYLE[style] || STYLE.galvanized;
    MATS.set(style, { mesh: new THREE.MeshStandardMaterial({ color: s.mesh, alphaMap: alphaTex(), transparent: true, opacity: s.opacity, side: THREE.DoubleSide, depthWrite: false, roughness: 0.6, metalness: 0.2 }),
      steel: new THREE.MeshStandardMaterial({ color: s.post, roughness: 0.5, metalness: 0.3 }) }); }
  return MATS.get(style);
}

/** Add chain-link runs to group g. runs: [[ax, az, bx, bz], ...] in g's local metres (y up).
 *  o: { h: fence height (m), y0: top of the surface the fence stands on, base: where the posts start (default y0), style, spacing (post spacing, m),
 *       mid: true for a middle rail, postR, railR }. */
export function chainLink(g, runs, o = {}) {
  const h = o.h || 3.0, y0 = o.y0 || 0, base = o.base ?? y0, sp = o.spacing || 3.05, pr = o.postR || 0.03, rr = o.railR || 0.021, M = mats(o.style || 'galvanized');
  const top = y0 + h, rails = [top - rr]; if (o.mid) rails.push(y0 + h * 0.5);
  for (const [ax, az, bx, bz] of runs) { const L = Math.hypot(bx - ax, bz - az), ang = Math.atan2(bz - az, bx - ax), mx = (ax + bx) / 2, mz = (az + bz) / 2;
    const pnl = new THREE.Mesh(scaleUV(new THREE.PlaneGeometry(L, h - 0.05), L / DIAMOND, (h - 0.05) / DIAMOND), M.mesh); pnl.position.set(mx, y0 + 0.05 + (h - 0.05) / 2, mz); pnl.rotation.y = -ang; pnl.userData.offGround = true; g.add(pnl);
    for (const y of rails) { const r = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, L, 6), M.steel); r.rotation.order = 'YXZ'; r.rotation.set(0, -ang, Math.PI / 2); r.position.set(mx, y, mz); r.userData.offGround = true; g.add(r); }
    const np = Math.max(1, Math.round(L / sp)); for (let k = 0; k <= np; k++) { const t = k / np, ph = top + 0.04 - base;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr, ph, 8), M.steel); p.position.set(ax + (bx - ax) * t, base + ph / 2, az + (bz - az) * t); g.add(p); } }
}
