// Outdoor object kind 'curb' (EXTRAS type: 'curb'): a low concrete curb along the edge of a paved lot or road.
/* Henry (Dec 12, T111i): "There is a curb at the [Infirmary] parking lot and behind the infirmary." Ghost IMG_8315 (Oct 2026, from the lot at
   1473.8,1555.1 looking at the Infirmary's back) shows it: a plain grey concrete curb ~15 cm above the asphalt, ~15 cm wide, with the planted
   strip behind it at about the curb's top.
   e.lines: polylines as map offsets [dx, dy] from e.map (like 'fence': angleDeg 0 -> local x = dx, local z = -dy). e.h = top above the terrain
   (default 0.27: the viewer draws paved shapes 0.12 m over the terrain, + a 0.15 m reveal), e.w = width (0.15), e.sink = depth below the terrain (0.1).
   Built in ~1 m pieces; on the real terrain (core/settle.js calls userData.underframe with the terrain height in this frame) every piece is
   set on the ground under it and tilted with the slope, so the curb follows the lot's fall (~2 m along the Infirmary). */
import * as THREE from 'three';
import { PALETTE } from '../core/materials.js';

export function curb(e, g) {
  const H = e.h ?? 0.27, W = e.w ?? 0.15, SINK = e.sink ?? 0.1, PIECE = 1.0;
  const M = new THREE.MeshStandardMaterial({ color: new THREE.Color(PALETTE.concrete).multiplyScalar(0.82), roughness: 0.95 });   // weathered, a little darker than new concrete (IMG_8315)
  const build = (gl, sink) => {
    for (const c of [...g.children]) { g.remove(c); if (c.geometry) c.geometry.dispose(); }
    for (const line of e.lines || []) for (let i = 1; i < line.length; i++) {
      const [ax, ay] = line[i - 1], [bx, by] = line[i], az = -ay, bz = -by, L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / PIECE)), ang = Math.atan2(bz - az, bx - ax);
      for (let k = 0; k < n; k++) {
        const t0 = k / n, t1 = (k + 1) / n, x0 = ax + (bx - ax) * t0, z0 = az + (bz - az) * t0, x1 = ax + (bx - ax) * t1, z1 = az + (bz - az) * t1;
        const h0 = gl(x0, z0), h1 = gl(x1, z1), l = L / n, pitch = Math.atan2(h1 - h0, l), hh = H + sink;
        const p = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(l, h1 - h0) + 0.02, hh, W), M);   // +2 cm: no gaps at the joints
        p.position.set((x0 + x1) / 2, (h0 + h1) / 2 - sink + hh / 2, (z0 + z1) / 2); p.rotation.set(0, -ang, pitch, 'YXZ'); p.receiveShadow = true; g.add(p);
      }
    }
  };
  build(() => 0, 0);                                // flat ground (node checks): standing on y = 0
  g.userData.underframe = gl => build(gl, SINK);    // real terrain: sunk SINK into the ground under each piece
  return g;
}
