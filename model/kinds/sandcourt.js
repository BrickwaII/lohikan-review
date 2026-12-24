// Outdoor object kind 'sandcourt' (used by EXTRAS entries with type: 'sandcourt').
import * as THREE from 'three';
import { groundMaterial, scaleUV, GROUND_TEX } from '../core/materials.js';

let NET = null;
function netTex() {   // 4 x 4 net squares, white cords on black (alphaMap); mipmaps let it fade to a thin haze far away
    if (NET || typeof document === 'undefined') return NET; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#fff';
    for (let i = 0; i < 4; i++) { x.fillRect(i * 32, 0, 2, 128); x.fillRect(0, i * 32, 128, 2); }
    NET = new THREE.CanvasTexture(c); NET.wrapS = NET.wrapT = THREE.RepeatWrapping; NET.anisotropy = 8; return NET;
}

export function sandcourt(e, g) {   // sand volleyball court(s) with timber edging and nets
    const W = e.w, D = e.d, M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 1 });
    /* Henry (Dec 5, T040d): better ground textures everywhere. e.photo: real sand grain (ground/sand_volley.jpg, 2.9 m per tile) in the same colour as before (approved v5) */
    /* Henry (Dec 6, T043): "Volley ball sand is closer to beach sand, lighter than the baseball field": sand_volley.jpg is now light loose sand (s11 grain), 3.3 m per tile (GROUND_TEX) */
    /* Henry (Dec 23, T189), Ghost IMG_8261 (Oct 2026): the edging is thin pale weathered timber almost level with the grass, not a thick dark kerb. The sand was a level box 0.4 m over
       its centre (0.5 m over the grass on the south side), so a low edge was not possible: on the real terrain (core/settle.js calls underframe) sand and edging now follow the ground,
       still one closed surface (Henry: "reads as one surface"). Same outline, sand picture and colour as before. */
    const sandM = e.photo ? groundMaterial('sand_volley', { roughness: 1 }) : M(0xe3d3b0), timber = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1 }), UP = e.lift ?? 0.07, bed = new THREE.Group(); g.add(bed);
    const lay = gl => { for (const o of [...bed.children]) { bed.remove(o); o.geometry.dispose(); }
      const top = (x, z) => gl(x, z) + UP, tile = GROUND_TEX.sand_volley.tile, nx = Math.max(2, Math.round(W)), nz = Math.max(2, Math.round(D));
      const geo = new THREE.PlaneGeometry(W, D, nx, nz); geo.rotateX(-Math.PI / 2); { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, top(p.getX(i), p.getZ(i))); geo.computeVertexNormals(); }
      const sand = new THREE.Mesh(scaleUV(geo, W / tile, D / tile), sandM); sand.receiveShadow = true; sand.userData.offGround = true; bed.add(sand);
      // edging: boards ~3 m long and 0.14 m wide, their top 4 cm over the sand; outside face goes 0.3 m into the ground
      const pos = [], col = [], c = new THREE.Color(), quad = (p, q, r, s, k) => { for (const v of [p, q, r, p, r, s]) { pos.push(...v); col.push(c.r * k, c.g * k, c.b * k); } }, T = 0.14, C = [[-W / 2, -D / 2], [W / 2, -D / 2], [W / 2, D / 2], [-W / 2, D / 2]];
      C.forEach(([ax, az], s) => { const [bx, bz] = C[(s + 1) % 4], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, ox = uz, oz = -ux, nb = Math.round(L / 3), n = nb * 3;   // (ox, oz) points out of the court
        const at = (t, w, h) => { const x = ax + ux * t, z = az + uz * t; return [x + ox * w, top(x, z) + h, z + oz * w]; };
        for (let i = 0; i < n; i++) { const bd = Math.floor(i / 3), r = Math.abs(Math.sin((bd + 1) * 12.99 + s * 78.2) * 43758.5) % 1, r2 = (r * 7.3) % 1, gap = 0.012; c.setHex(0xa89c88).multiplyScalar(0.8 + 0.35 * r);
          const t0 = (s % 2 ? 0 : -T) + (L + (s % 2 ? 0 : 2 * T)) * i / n + (i % 3 ? 0 : gap), t1 = (s % 2 ? 0 : -T) + (L + (s % 2 ? 0 : 2 * T)) * (i + 1) / n - (i % 3 === 2 ? gap : 0), h = 0.035 + 0.015 * r2;
          quad(at(t0, T, h), at(t0, 0, h), at(t1, 0, h), at(t1, T, h), 1); quad(at(t0, T, -0.4), at(t0, T, h), at(t1, T, h), at(t1, T, -0.4), 0.72); quad(at(t0, 0, h), at(t0, 0, -0.1), at(t1, 0, -0.1), at(t1, 0, h), 0.6); } });
      const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); eg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); eg.computeVertexNormals(); timber.side = THREE.DoubleSide;
      const edge = new THREE.Mesh(eg, timber); edge.name = 'sand edging'; edge.receiveShadow = true; edge.userData.offGround = true; bed.add(edge); };
    lay(() => 0); g.userData.underframe = lay;
    /* Henry (Dec 23, T189): the net was one see-through grey sheet: now a mesh (10 cm squares, thin black cord, one small picture), a white band along the top and thin cords to the posts.
       IMG_8261: plain grey steel posts at the edge of the sand, no net up (camp closed). Top of the net 2.43 m (volleyball rule). */
    const cord = new THREE.MeshStandardMaterial({ color: 0x1d1d1d, alphaMap: netTex(), transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 0.9 }), band = M(0xf2f1ec), steel = new THREE.MeshStandardMaterial({ color: 0x8f9698, roughness: 0.55, metalness: 0.3 }), rope = M(0x3a3a38);
    const PZ = e.netPost ?? Math.min(6.4, D / 2 - 0.5), NL = 9.5, y0 = UP;
    for (const nx of e.nets || [0]) { const up = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.userData.offGround = true; g.add(o); return o; };
      for (const sg of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.65, 12), steel); p.position.set(nx, y0 + 1.275, sg * PZ); p.castShadow = true; g.add(p);
        for (const y of [2.4, 1.46]) up(new THREE.BoxGeometry(0.012, 0.012, PZ - NL / 2), rope, nx, y0 + y, sg * (PZ + NL / 2) / 2);
        up(new THREE.BoxGeometry(0.012, 1.0, 0.05), band, nx, y0 + 1.93, sg * NL / 2); }
      const net = up(scaleUV(new THREE.PlaneGeometry(NL, 0.94), NL / 0.4, 0.94 / 0.4), cord, nx, y0 + 1.92, 0); net.rotation.y = Math.PI / 2; net.name = 'volleyball net';
      up(new THREE.BoxGeometry(0.014, 0.07, NL), band, nx, y0 + 2.395, 0); up(new THREE.BoxGeometry(0.012, 0.03, NL), band, nx, y0 + 1.45, 0); }
  }
