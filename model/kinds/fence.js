// Outdoor object kind 'fence' (used by EXTRAS entries with type: 'fence').
import * as THREE from 'three';
import { PALETTE } from '../core/materials.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { chainLink } from '../core/chainlink.js';
/* Photo 4f0921918b (Henry label, 2014) + 0436daf862 (2016), T032: split-rail fences on sloping lawns. Optional per-point ground height:
   a line point may be [dx, dy, dz] (dz = ground height there above the entry's map point); rails tilt to follow it. e.color may be a
   PALETTE name like 'wood.weathered'. Points without dz and '#hex' colours work as before. */
const pal = c => (typeof c === 'string' && c.includes('.') && !c.startsWith('#')) ? c.split('.').reduce((o, k) => o[k], PALETTE) : c;

export function fence(e, g) {   // post-and-rail fence along polylines given as map offsets [dx, dy] from e.map (angleDeg 0: local x = dx, local z = -dy)
    const col = pal(e.color) || '#f4f4f0', M = new THREE.MeshStandardMaterial({ color: new THREE.Color(col), roughness: 0.7, emissive: new THREE.Color(col), emissiveIntensity: 0.15 }), n = e.rails || 3, h = e.h || 1.3;
    if (e.stone) return drystone(e, g);   // T115e: dry-stone wall (Zeiger Plaza) along the same kind of line
    if (e.chain && e.link) {   /* T196: real chain-link (core/chainlink.js); points [dx, dy, dz] as above: each piece stands level at the higher of its two ends, its posts reach down to the lower one */
      for (const line of e.lines || []) for (let i = 1; i < line.length; i++) { const [ax, ay, ah = 0] = line[i - 1], [bx, by, bh = 0] = line[i], pc = new THREE.Group();
        chainLink(pc, [[ax, -ay, bx, -by]], { h, y0: 0, base: -0.25, style: e.link, spacing: 3.0, mid: h > 2 }); const L = Math.hypot(bx - ax, by - ay), sh = new THREE.Matrix4();   // follow the slope: shear every part by the ground's rise along the run
        const kx = (bh - ah) / L * (bx - ax) / L, kz = -(bh - ah) / L * (by - ay) / L; sh.set(1, 0, 0, 0, kx, 1, kz, ah - kx * ax + kz * ay, 0, 0, 1, 0, 0, 0, 0, 1);
        for (const m of [...pc.children]) { m.updateMatrix(); if (m.geometry.type === 'PlaneGeometry' || m.userData.offGround) { m.geometry.applyMatrix4(m.matrix).applyMatrix4(sh); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); } else m.position.y += ah + (bh - ah) * (((m.position.x - ax) * (bx - ax) - (m.position.z + ay) * (by - ay)) / (L * L)); g.add(m); } }
    } else if (e.chain) {   // chain-link: see-through mesh panel, top rail, steel posts every ~3 m
      const mesh = new THREE.MeshStandardMaterial({ color: 0x5a6266, metalness: 0.4, roughness: 0.6, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }), steel = new THREE.MeshStandardMaterial({ color: 0x8c949a, metalness: 0.5, roughness: 0.5 });
      for (const line of e.lines || []) for (let i = 1; i < line.length; i++) { const [ax, ay] = line[i - 1], [bx, by] = line[i], az = -ay, bz = -by, L = Math.hypot(bx - ax, bz - az), ang = Math.atan2(bz - az, bx - ax);
        const pnl = new THREE.Mesh(new THREE.PlaneGeometry(L, h), mesh); pnl.position.set((ax + bx) / 2, h / 2, (az + bz) / 2); pnl.rotation.y = -ang; g.add(pnl);
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, L, 6), steel); tr.rotation.z = Math.PI / 2; tr.rotation.y = -ang; tr.position.set((ax + bx) / 2, h, (az + bz) / 2); tr.userData.offGround = true; g.add(tr);
        const np = Math.max(1, Math.round(L / 3)); for (let k = 0; k <= np; k++) { const t = k / np, p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, h + 0.05, 6), steel); p.position.set(ax + (bx - ax) * t, (h + 0.05) / 2, az + (bz - az) * t); g.add(p); } }
    } else
    for (const line of e.lines || []) for (let i = 1; i < line.length; i++) { const [ax, ay, ah = 0] = line[i - 1], [bx, by, bh = 0] = line[i], az = -ay, bz = -by, L = Math.hypot(bx - ax, bz - az), ang = Math.atan2(bz - az, bx - ax), L3 = Math.hypot(L, bh - ah), pitch = Math.atan2(bh - ah, L);
      for (let k = 0; k < n; k++) { const r = new THREE.Mesh(new THREE.BoxGeometry(L3, 0.1, 0.05), M); r.position.set((ax + bx) / 2, (ah + bh) / 2 + h * (k + 1) / n - 0.05, (az + bz) / 2); r.rotation.set(0, -ang, pitch); r.userData.offGround = true; g.add(r); }   /* Henry (Dec 10, physics): rails never stand on the ground; only the posts get footings (core/settle.js) */
      const np = Math.max(1, Math.round(L / 2.5)); for (let k = 0; k <= np; k++) { const t = k / np, p = new THREE.Mesh(new THREE.BoxGeometry(0.12, h + 0.1, 0.12), M); p.position.set(ax + (bx - ax) * t, ah + (bh - ah) * t + (h + 0.1) / 2, az + (bz - az) * t); g.add(p); } }
  }

/* Henry (Nov 25, LOCKED: Zeiger Plaza has a split-rail fence along the lake side) + drone 360 s13 (2025), T115e: below the fence a curved
   dry-stone retaining wall of big flat grey fieldstones laid in 2-3 rough courses, the lower courses sticking out further downhill.
   e.stone: true; e.lines as for the fence (points [dx, dy, dz]); e.h = height of the top above the ground line (default 0.8), e.w = depth
   (default 1.3); e.out = which side is downhill (+1 = right of the line direction, -1 = left). Stones are random but the same every load (seeded).
   All stones are merged into three meshes (three shades) and sunk 0.35 m: they are not ground parts (core/settle.js gives them no footing). */
function drystone(e, g) {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const h = e.h || 0.8, W = e.w || 1.3, out = e.out || 1, parts = [[], [], []], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler();
  for (const line of e.lines || []) for (let i = 1; i < line.length; i++) { const [ax, ay, ah = 0] = line[i - 1], [bx, by, bh = 0] = line[i], az = -ay, bz = -by, L = Math.hypot(bx - ax, bz - az), ang = Math.atan2(bz - az, bx - ax);
    const nx = -Math.sin(ang) * out, nz = Math.cos(ang) * out;   // unit vector to the downhill side (in x/z)
    const courses = Math.max(2, Math.round(h / 0.3) + 1);
    for (let t = 0; t < L; t += 0.55 + rnd() * 0.3) { const f = t / L, px = ax + (bx - ax) * f, pz = az + (bz - az) * f, py = ah + (bh - ah) * f;
      for (let c = 0; c < courses; c++) { const sl = 0.65 + rnd() * 0.55, sd = W * (0.35 + 0.25 * rnd()), sh = 0.22 + rnd() * 0.12, off = (W / 2 - sd / 2) * (c === 0 ? 1 : 1 - c / courses) - W * 0.15 * c / courses;
        const geo = new THREE.BoxGeometry(sl, sh, sd); eu.set((rnd() - 0.5) * 0.18, -ang + (rnd() - 0.5) * 0.35, (rnd() - 0.5) * 0.18); q.setFromEuler(eu);
        m4.compose(new THREE.Vector3(px + nx * off, py - 0.35 + (h + 0.35) * (c + 0.5) / courses, pz + nz * off), q, new THREE.Vector3(1, 1, 1)); geo.applyMatrix4(m4);
        parts[Math.floor(rnd() * 3)].push(geo); } } }
  [PALETTE.stone.dry, PALETTE.stone.dryDark, PALETTE.stone.dryLight].forEach((col, k) => { if (!parts[k].length) return;
    const m = new THREE.Mesh(mergeGeometries(parts[k], false), new THREE.MeshStandardMaterial({ color: col, roughness: 0.95 })); m.userData.offGround = true; g.add(m); parts[k].forEach(p => p.dispose()); });
  return g;
}
