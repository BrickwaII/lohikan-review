// Outdoor object kind 'ballfield' (used by EXTRAS entries with type: 'ballfield').
import * as THREE from 'three';
import { groundMaterial, scaleUV } from '../core/materials.js';

export function ballfield(e, g) {   // diamond with home plate at the origin, field toward local +x: dirt fan, chalk foul lines, bases, mound, backstop fence
    const P0 = new THREE.Group(); P0.position.y = e.lift || 0; g.add(P0); const R = e.r || 40, B = e.base || 20, M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, side: THREE.DoubleSide });
    /* Henry (Dec 5, T040d): better ground textures everywhere. e.photo: infield, home circle and mound use the real infield dirt under the 27 Baseball 360 (ground/sand_infield.jpg, 2.9 m per tile; scale from the 0.61 m pitcher's rubber) */
    const dirt = (geo, size) => e.photo ? [scaleUV(geo, size / 2.9, size / 2.9, -size / 5.8, -size / 5.8), groundMaterial('sand_infield', { roughness: 0.95, side: THREE.DoubleSide })] : null;
    const fan = new THREE.Mesh(...(dirt(new THREE.CircleGeometry(R, 48, -Math.PI / 4, Math.PI / 2), 2 * R) || [new THREE.CircleGeometry(R, 48, -Math.PI / 4, Math.PI / 2), M(0xc9ad80)])); fan.rotation.x = -Math.PI / 2; fan.position.y = 0.04; P0.add(fan);
    const home = new THREE.Mesh(...(dirt(new THREE.CircleGeometry(4, 24), 8) || [new THREE.CircleGeometry(4, 24), M(0xc9ad80)])); home.rotation.x = -Math.PI / 2; home.position.y = 0.04; P0.add(home);
    const chalk = M(0xf4f4f0); for (const sg of [-1, 1]) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(R * 1.6, 0.12), chalk); ln.rotation.x = -Math.PI / 2; ln.rotation.z = sg * Math.PI / 4; ln.position.set(Math.cos(sg * Math.PI / 4) * R * 0.8, 0.06, -Math.sin(sg * Math.PI / 4) * R * 0.8); P0.add(ln); }
    const d = B / Math.SQRT2; for (const [bx, bz] of [[d, -d], [2 * d, 0], [d, d]]) { const bs = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.4), chalk); bs.position.set(bx, 0.08, bz); P0.add(bs); }
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.45), chalk); plate.position.set(0, 0.06, 0); P0.add(plate);
    const mound = new THREE.Mesh(...(dirt(new THREE.CylinderGeometry(2.4, 2.8, 0.2, 24), 5.6) || [new THREE.CylinderGeometry(2.4, 2.8, 0.2, 24), M(0xb89a6c)])); mound.position.set(d, 0.1, 0); P0.add(mound);
    const fence = new THREE.MeshStandardMaterial({ color: 0x5a6266, metalness: 0.4, roughness: 0.6, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
    const bk = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 4, 24, 1, true, Math.PI + 0.5, Math.PI - 1.0), fence); bk.position.set(2, 2, 0); P0.add(bk);   // Henry Nov 25 (road tour stop 55): the backstop arc was swung 90 deg off to the side; it now curves behind home plate (local -x)
    /* Henry (Dec 9): "the baseball field ... all messed up". From above the backstop read as a loose grey arc on the grass. It is now a
       chain-link backstop that reads as a structure: steel posts ~3 m apart and a top rail on the same arc, and the mesh runs 2 m below
       home-plate level so it meets the bank behind home plate (the ground falls away there). Height 5 m (taller than the 4 m panel above,
       the 27 Baseball 360 shows the backstop well above head height); exact height is a guess. */
    if (e.backstopPosts) { const H = e.backstopH || 5, Rb = 9, a0 = Math.PI + 0.5, al = Math.PI - 1.0, steel = new THREE.MeshStandardMaterial({ color: 0x8c949a, metalness: 0.5, roughness: 0.5 });
      bk.geometry.dispose(); bk.geometry = new THREE.CylinderGeometry(Rb, Rb, H + 2, 32, 1, true, a0, al); bk.position.set(2, (H - 2) / 2, 0);
      const np = Math.round(Rb * al / 3); for (let k = 0; k <= np; k++) { const th = a0 + al * k / np, p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, H + 2, 8), steel);
        p.position.set(2 + Rb * Math.sin(th), (H - 2) / 2, Rb * Math.cos(th)); P0.add(p); }
      const ns = 24, at = k => new THREE.Vector3(2 + Rb * Math.sin(a0 + al * k / ns), H, Rb * Math.cos(a0 + al * k / ns));   // top rail: short straight tubes along the arc
      for (let k = 0; k < ns; k++) { const A = at(k), B = at(k + 1), r = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, A.distanceTo(B), 6), steel);
        r.position.copy(A).add(B).multiplyScalar(0.5); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); P0.add(r); } }
  }
