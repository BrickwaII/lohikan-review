// Sports Center hall outside: roof, siding, west gable with the barn doors and SPORTS CENTER sign, west-end doors/windows, concrete walk + benches, south and north wall windows.
// Part of the Sports Center + Circus zone; called in order by ./index.js. Read ./NOTES.md before changing.
import * as THREE from 'three';
import { SIDING_TILE } from '../../core/materials.js';
import { redBench } from '../../kinds/benches.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { wallWithDoors, doorHole, holePath } from './doors.js';
import { buildFront, gymSignTexture } from './front.js';

export function buildHallExterior(k) {
  const { S, mat, T, siding, greenRoof, tex, holedWall, glassMat, quad, ext } = k;
    const x0 = S.westX0, x1 = S.westX1, H = S.halfW;
    const GZM = (-S.halfW + 0.1 - 10.5) / 2;   /* middle of the gym's end walls */
    const NWIN = []; for (let x = x0 + 2.5; x < x1 - 1.5; x += 3.2) NWIN.push(x);   /* north wall windows */
    for (const s of [-1, 1]) {
      ext.add(quad([x0, S.westEave, s * H], [x1, S.westEave, s * H], [x1, S.westRidge, 0], [x0, S.westRidge, 0], mat({ map: tex(greenRoof, 1, 1) }), [4, 4]));
      if (s < 0) ext.add(holedWall(x0, x1, 0, S.westEave, -H, NWIN.map(x => [x - 0.55, 1.05, x + 0.55, 1.95]), mat({ map: tex(siding, 4 / SIDING_TILE, 4 / SIDING_TILE) })));   /* v8: north wall windows are see-through */
      else ext.add(quad([x0, 0, s * H], [x1, 0, s * H], [x1, S.westEave, s * H], [x0, S.westEave, s * H], mat({ map: tex(siding, 4 / SIDING_TILE, 4 / SIDING_TILE) }), [4, 4]));
      // eave overhang shadow line
      const fas = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.25, 0.3), mat({ color: 0x2e241a })); fas.position.set((x0 + x1) / 2, S.westEave, s * (H + 0.1)); ext.add(fas);
    }
    // west gable end with big white X barn doors ("SPORTS CENTER" sign side)
    const sh = new THREE.Shape(); sh.moveTo(-H, 0); sh.lineTo(H, 0); sh.lineTo(H, S.westEave); sh.lineTo(0, S.westRidge); sh.lineTo(-H, S.westEave); sh.lineTo(-H, 0);
    { const hl = new THREE.Path(); hl.moveTo(-1.5, 0); hl.lineTo(-1.5, 3.7); hl.lineTo(1.5, 3.7); hl.lineTo(1.5, 0); hl.lineTo(-1.5, 0); sh.holes.push(hl); }   // open doorway into the hall (IMG_8261)
    for (const dz of [GZM - 2.0, GZM + 2.0]) { const h = new THREE.Path(); h.moveTo(dz - 0.45, 1.15); h.lineTo(dz + 0.45, 1.15); h.lineTo(dz + 0.45, 2.05); h.lineTo(dz - 0.45, 2.05); h.lineTo(dz - 0.45, 1.15); sh.holes.push(h); }   /* v8: gym windows open right through */
    for (const id of ['gym-west', 'canteen-west']) sh.holes.push(holePath(doorHole(id)));   /* Henry (Dec 11, T091): doorways behind the two small doors */
    const gw = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat({ map: tex(siding, 1 / SIDING_TILE, 1 / SIDING_TILE) })); gw.rotation.y = -Math.PI / 2; gw.position.x = x0; ext.add(gw);
    const doorM = mat({ color: 0x5a4430 }), xM = mat({ color: 0xf1efe8 });
    // two white-X sliding barn doors, slid open to either side of the doorway (Ghost photo IMG_8261)
    for (const dz of [-2.75, 2.75]) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.9, 2.5), mat({ map: tex(siding, 2.5 / SIDING_TILE, 3.9 / SIDING_TILE) }));   /* Henry (Dec 23, T189): IMG_8261: the same dark boards as the wall, only the X frame is white (was plain brown) */
      d.position.set(x0 - 0.12, 1.95, dz); ext.add(d);
      for (const a of [1, -1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, Math.hypot(3.6, 2.2)), xM); b.position.set(x0 - 0.2, 1.95, dz); b.rotation.x = a * Math.atan2(3.6, 2.2); ext.add(b); }
      for (const [fy, fh, fw] of [[0.08, 0.16, 2.5], [3.82, 0.16, 2.5]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.06, fh, fw), xM); f.position.set(x0 - 0.2, fy, dz); ext.add(f); }
      for (const fz of [-1.17, 1.17]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.06, 3.9, 0.16), xM); f.position.set(x0 - 0.2, 1.95, dz + fz); ext.add(f); } }
    { const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 8.2), mat({ color: 0x2a2018 })); rail.position.set(x0 - 0.1, 3.98, 0); ext.add(rail);
      const lin = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 3.0), mat({ color: 0x3b2c1e })); lin.position.set(x0 - 0.05, 3.85, 0); ext.add(lin); }
    // small doors and windows on the west end: north door (gymnastics side) and Henry's south door into the canteen
    { const tr = mat({ color: 0xf1efe8 }), gl = mat({ color: 0x23303a, roughness: 0.3 });
      for (const dz of [GZM, 16.4]) {   /* Henry (Dec 11, T091): the door panels are leaves on hinges now (data.js SC_DOORS, ./doors.js) */
        for (const [fy, fz, fhh, fww] of [[2.15, 0, 0.1, 1.15], [1.05, -0.52, 2.2, 0.1], [1.05, 0.52, 2.2, 0.1]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, fhh, fww), tr); f.position.set(x0 - 0.1, fy, dz + fz); ext.add(f); } }
      for (const dz of [GZM - 2.0, GZM + 2.0, 14.3, 18.6]) { const w = new THREE.Mesh(dz < 0 ? new THREE.PlaneGeometry(0.9, 0.9) : new THREE.BoxGeometry(0.08, 0.9, 0.9), dz < 0 ? glassMat() : gl); if (dz < 0) w.rotation.y = Math.PI / 2; w.position.set(x0 - 0.05, 1.6, dz); ext.add(w);
        if (dz < 0) { /* Henry (Dec 23, T189): the frame of the two gym windows was a solid white board that filled the see-through window; now four strips round it and a middle bar (IMG_8261) */
          for (const [y, z, h, l] of [[0.5, 0, 0.1, 1.1], [-0.5, 0, 0.1, 1.1], [0, 0.5, 0.9, 0.1], [0, -0.5, 0.9, 0.1], [0, 0, 0.9, 0.04]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, l), tr); f.position.set(x0 - 0.04, 1.6 + y, dz + z); ext.add(f); } continue; }
        const fr = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, 1.05), tr); fr.position.set(x0 - 0.03, 1.6, dz); ext.add(fr); }
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.35), mat({ map: gymSignTexture(T) })); pl.rotation.y = -Math.PI / 2; pl.position.set(x0 - 0.12, 2.52, GZM); ext.add(pl); }   /* Henry (Dec 23, T189): IMG_8261: GYMNASTICS CENTER on a dark board (was a blank white plate) */
    // concrete walk along the west end, with red benches on the south half
    { const walk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.8, 2 * H + 0.6), mat({ color: 0xb8b5ae, roughness: 0.95 })); walk.position.set(x0 - 1.3, -0.37, 0); ext.add(walk);   /* Henry (Dec 23, T189; no gaps): 0.8 m deep (was 0.5): its bottom hung up to 8 cm over the ground at the south half; top unchanged */
      /* T156b (Henry Dec 23: "it would probably be good to prioritize the use of blender to update the models to be more realistic"): Ghost IMG_8261
         (Oct 2026) shows three red benches on concrete ends here, right of the barn doors, backs to the wall: the Blender bench (kinds/benches.js).
         Same places, facing and 1.9 m length; the legs were brown wood. y = the walk's top */
      for (const bz of [6.5, 9.4, 12.3]) ext.add(redBench(x0 - 0.7, 0.03, bz, Math.PI / 2, 1.9)); }
    /* Henry (Dec 23, T189): the flat 9 x 1.4 m picture of ordinary letters is gone; Ghost IMG_8261 (Oct 2026) shows separate white board letters, a white board
       along the roof edge, lamps, shrubs and the little shed by the sand court: ./front.js */
    buildFront(k, x0);
    // square windows along the south wall
    const winM = mat({ color: 0x23303a, roughness: 0.3 });
    for (let x = x0 + 4; x < x1 - 2; x += 5) { const w = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 0.1), winM); w.position.set(x, 1.7, H + 0.06); ext.add(w); }
    // Henry (gymnastics 360): windows all along the north wall too: wood-framed, set high, visible from inside and out
    { const frameM = mat({ color: 0xc8954e, roughness: 0.7 }), glassM = mat({ color: 0xcfe3ef, roughness: 0.15, emissive: 0x8fb4c8, emissiveIntensity: 0.35 });
      for (const x of NWIN) { for (const [w, h, dx, dy] of [[1.3, 0.12, 0, 0.51], [1.3, 0.12, 0, -0.51], [0.12, 1.1, 0.6, 0], [0.12, 1.1, -0.6, 0], [0.05, 0.9, 0, 0]]) { const fr = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.42), frameM); fr.position.set(x + dx, 1.5 + dy, -H); ext.add(fr); }
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.9), glassMat()); gl.position.set(x, 1.5, -H); ext.add(gl);   /* Henry: lower (v5 rework); v8: transparent */ } }
  return { x0, x1, H, GZM, NWIN, sh, gw, doorM, xM, winM };
}
