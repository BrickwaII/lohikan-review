// Outdoor object kind 'ballfield' (used by EXTRAS entries with type: 'ballfield').
import * as THREE from 'three';
import { groundMaterial, scaleUV, PALETTE } from '../core/materials.js';
import { chainLink } from '../core/chainlink.js';

export function ballfield(e, g) {   // diamond with home plate at the origin, field toward local +x: dirt fan, chalk foul lines, bases, mound, backstop fence
    const P0 = new THREE.Group(); P0.position.y = e.lift || 0; g.add(P0); const R = e.r || 40, B = e.base || 20, M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, side: THREE.DoubleSide });
    /* Henry (Dec 5, T040d): better ground textures everywhere. e.photo: infield, home circle and mound use the real infield dirt under the 27 Baseball 360 (ground/sand_infield.jpg, 2.9 m per tile; scale from the 0.61 m pitcher's rubber) */
    const dirt = (geo, size) => e.photo ? [scaleUV(geo, size / 2.9, size / 2.9, -size / 5.8, -size / 5.8), groundMaterial('sand_infield', { roughness: 0.95, side: THREE.DoubleSide })] : null;
    const fan = new THREE.Mesh(...(dirt(new THREE.CircleGeometry(R, 48, -Math.PI / 4, Math.PI / 2), 2 * R) || [new THREE.CircleGeometry(R, 48, -Math.PI / 4, Math.PI / 2), M(0xc9ad80)])); fan.rotation.x = -Math.PI / 2; fan.position.y = 0.04; P0.add(fan);
    const home = new THREE.Mesh(...(dirt(new THREE.CircleGeometry(4, 24), 8) || [new THREE.CircleGeometry(4, 24), M(0xc9ad80)])); home.rotation.x = -Math.PI / 2; home.position.y = 0.04; P0.add(home);
    const chalk = M(0xf4f4f0); for (const sg of [-1, 1]) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(R * 1.6, 0.12), chalk); ln.rotation.x = -Math.PI / 2; ln.rotation.z = sg * Math.PI / 4; ln.position.set(Math.cos(sg * Math.PI / 4) * R * 0.8, 0.06, -Math.sin(sg * Math.PI / 4) * R * 0.8); P0.add(ln); }
    const d = B / Math.SQRT2; for (const [bx, bz] of [[d, -d], [2 * d, 0], [d, d]]) { const bs = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.4), chalk); bs.position.set(bx, 0.08, bz); P0.add(bs); }
    /* photo 69e055ed73 (2007): home plate is the usual five-sided plate, its point toward the backstop; 360 s27: a white 0.61 x 0.15 m pitcher's rubber */
    const ps = new THREE.Shape([[0.216, 0.216], [0.216, -0.216], [0, -0.216], [-0.216, 0], [0, 0.216]].map(p => new THREE.Vector2(...p)));
    const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(ps, { depth: 0.04, bevelEnabled: false }), chalk); plate.rotation.x = -Math.PI / 2; plate.position.y = 0.04; P0.add(plate);
    const rubber = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.03, 0.61), chalk); rubber.position.set(d, 0.21, 0); P0.add(rubber);
    const mound = new THREE.Mesh(...(dirt(new THREE.CylinderGeometry(2.4, 2.8, 0.2, 24), 5.6) || [new THREE.CylinderGeometry(2.4, 2.8, 0.2, 24), M(0xb89a6c)])); mound.position.set(d, 0.1, 0); P0.add(mound);
    const fence = new THREE.MeshStandardMaterial({ color: 0x5a6266, metalness: 0.4, roughness: 0.6, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
    if (!e.backstop) {   // T060 (Dec 10): the old arc backstop below is kept only for a ballfield without e.backstop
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
    /* Henry (Dec 10): the backstop/batting cage "appears to maybe be too far back from the field and 'falling off the hill' try to find more
       imagery from more angles to position it correctly" (keep the Dec 9 field). The Dec 9 arc stood 7 m behind home plate with its wings
       out on the bank and its mesh running 2 m down the slope. The real 360 s27 (looking back at home) shows a straight-panel hooded backstop
       right behind home plate, on the same level grass as the plate: a centre panel between two tall posts (with a post in the middle) and two
       wing panels angled forward to an outer post on each side, low chain-link fences running on along the baselines from there, and a hood
       frame on top sloping up toward the field. Measured in s27 (angles relative to the plate): the centre posts stand ~20% further from the
       camera than the plate, the outer posts ~8% further, the outer posts span ~33 deg and the centre ones ~17 deg, the whole frame is ~3.8x
       wider than tall. The absolute size depends on the 360's camera height (not known), so the scale is set to fit the level ground behind
       home: centre panel 3.2 m behind the plate, 6 m wide; outer posts 5.5 m to each side, 1.3 m behind the plate line; posts 3.6 m (12 ft,
       a common backstop height); hood 1.2 m forward, rising 0.5 m. Dark (vinyl-coated look) steel like the s27 frame. Height and hood are
       estimates (question for Henry in fields/NOTES.md). e.backstop = { back, half, wingBack, wingHalf, h, hood, hoodRise }. */
    if (e.backstop) { const b = e.backstop, H = b.h || 3.6, Bk = -(b.back || 3.2), Hc = b.half || 3, Wb = -(b.wingBack || 1.3), Wh = b.wingHalf || 5.5, hood = b.hood || 1.2, rise = b.hoodRise ?? 0.5;
      const BS = new THREE.Group(); BS.name = 'backstop'; g.add(BS);   // on the group's base (terrain at home plate), not on the lifted field surface, so the posts reach the ground
      chainLink(BS, [[Wb, -Wh, Bk, -Hc], [Bk, -Hc, Bk, Hc], [Bk, Hc, Wb, Wh]], { h: H, y0: 0, style: 'vinyl', spacing: 3.0, mid: true });
      /* T196: the low fences along the baselines (360 s27: posts, top rail, open gap beside the backstop; 2019 LiDAR: the exact lines, 1.4 m high). b.side = [[x0, z0, x1, z1], ...] from home plate */
      if (b.side) chainLink(BS, b.side, { h: 1.4, y0: 0, style: 'galvanized', spacing: 3.4 });
      const steel = new THREE.MeshStandardMaterial({ color: PALETTE.fence.vinylPost, roughness: 0.5, metalness: 0.3 }), rr = 0.03;
      const tube = (A, B) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, A.distanceTo(B), 6), steel); r.position.copy(A).add(B).multiplyScalar(0.5);
        r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); r.userData.offGround = true; BS.add(r); };
      const V = (x, y, z) => new THREE.Vector3(x, y, z), fL = V(Bk + hood, H + rise, -Hc), fR = V(Bk + hood, H + rise, Hc);
      tube(V(Bk, H, -Hc), fL); tube(V(Bk, H, Hc), fR); tube(fL, fR); tube(V(Wb, H, -Wh), fL); tube(V(Wb, H, Wh), fR);   // hood: arms forward from the centre posts, front rail, braces from the outer posts (s27)
      const net = new THREE.MeshStandardMaterial({ color: PALETTE.fence.vinyl, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, roughness: 0.8 });
      const hd = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(hood, rise), 2 * Hc), net); hd.position.set(Bk + hood / 2, H + rise / 2, 0); hd.rotation.set(Math.PI / 2, 0, Math.atan2(rise, hood), 'ZXY'); hd.userData.offGround = true; BS.add(hd); }   // hood net: laid flat, then tilted up toward the field
  }
