// Circus equipment: calls the flying trapeze rig (./circus-trapeze.js) and the aerial rigging (./circus-aerials.js); north-wall floodlights, wall clock.
// Part of the Sports Center + Circus zone; called in order by ./index.js. Read ./NOTES.md before changing.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { buildCircusTrapeze } from './circus-trapeze.js';
import { buildCircusAerials } from './circus-aerials.js';
import { attachCircusModes } from './circus-modes.js';
import { CIRCUS_POST } from './data.js';   /* T117a (Dec 13): post face from the measured post section */

export function buildCircusEquipment(k) {
  const { S, mat, T, inn, cx0, CX, NH, POSTS } = k;
    // mats
    const blue = mat({ color: 0x2a5ac8 }), red = mat({ color: 0xd2302c }), yel = mat({ color: 0xf2c51f });
    const box = (w, h, d, m, x, z, ry = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, h / 2, z); b.rotation.y = ry; inn.add(b); };
    /* layout from the circus 360 (07 Circus): the camera spot near CX+2.5, z 0.7 is bare concrete; mats sit on the south half */
    /* Henry (Dec 2 2026): with 'Real photos' on, the real mats were smeared across bare floor because the model's mats were elsewhere.
       Re-placed from a top-down floor image made from the calibrated 07 Circus 360 (tools/realism, T038; raised blocks corrected for their height).
       Local coords: x = map x - 1762.1, z = 1610.6 - map y. bx(x0, x1, z0, z1, h, mat) places a block by its edges. */
    const pink = mat({ color: 0xdc6f86 }), navy = mat({ color: 0x2346a8 });
    const bx = (x0, x1, z0, z1, h, m) => box(x1 - x0, h, z1 - z0, m, (x0 + x1) / 2, (z0 + z1) / 2);
    /* Henry (Dec 5 2026): "I also want all the extra mats to be removed from the model" (LOCKED: permanent structure only, no mats).
       The mat blocks above are gone; the floor is bare concrete. */

    // aerial apparatus hanging from the vault: silks, lyra hoops, static trapezes
    const lineM = new THREE.LineBasicMaterial({ color: 0xdddddd });
    const line = (a, b) => inn.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), lineM));
    const top = (x, z) => S.clereTop - 0.1;   /* rigging hangs from the truss bottom chords */
    /* Henry: no hanging equipment for now (silks/hoops get raised and lowered); only the flying trapeze, which is always up */
    // indoor flying trapeze along the north side: built in ./circus-trapeze.js
    /* Henry (Dec 11 2026, T082): the flying trapeze rig moved to circus-trapeze.js and rebuilt part by part (crane bars, noodle-padded guys, anchors, poles,
       net group, hanging board, ladder, stowed fly bar and catch trap, safety lines). The Dec 5 notes moved with it. */
    const { trapeze, trapezeNet } = buildCircusTrapeze(k);
    /* Henry (Dec 11 2026, T085, LOCKED default setup): every aerial apparatus hangs from its fixed point, pulled up / aside with ropes; downrights and the
       high spreader are permanent. Built in ./circus-aerials.js (each apparatus its own group with a 'down' state for T087's modes). */
    const { aerials } = buildCircusAerials(k);
    /* Henry (Dec 11 2026, T087): circus modes (Default, Lyra, Silks, Static trapeze, Spreader bar, Spanish web, Show) switch the aerials and the trapeze net;
       the viewer's "Circus setup" picker and #circus=<mode> call aerials.userData.circusModes.set(). Built in the default setup (nothing changes until switched). */
    attachCircusModes(k, aerials, trapezeNet);

    // ---- lighting ----
    /* Henry (Dec 11, T085): s07 (looking north) shows rectangular floodlights (grey housings, white lens) bolted to the top of the north-wall posts just under
       the top plate, ~10.4-10.5 m up, a conduit running down the post: on the red posts 3, 5, 7, 9 and 11 (x ~17.5-36.5; bearings fit to within 0.7 m).
       None on the south-wall post tops in s07. OPEN: posts 1 and 13 (out of view / unclear), and whether they aim straight down or across. */
    { const hM = mat({ color: 0x8d9296, metalness: 0.4, roughness: 0.5 }), lensM = mat({ color: 0xf4f1e4, emissive: 0xfff6dc, emissiveIntensity: 0.25, roughness: 0.3 }), cM = mat({ color: 0x3a3c3e });
      const zf = -(NH - CIRCUS_POST.face);
      for (const pi of [3, 5, 7, 9, 11]) { const x = POSTS[-1][pi], lg = new THREE.Group(); lg.position.set(x, 10.45, zf + 0.12); lg.rotation.x = 0.45; inn.add(lg);
        const hs = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.12), hM); lg.add(hs);
        const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), lensM); ln.position.z = 0.061; lg.add(ln);
        const br = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.08), hM); br.position.set(x, 10.28, zf + 0.04); inn.add(br);
        const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.2, 6), cM); cd.position.set(x + 0.12, 9.6, zf + 0.015); inn.add(cd); } }

    // ---- wall clock ----
    /* Henry (Dec 11, T085): s07 (looking south) shows a round wall clock (white face, black rim, ~0.38 m) on the south wall west of the backstage door, in the bay
       between posts 5 and 6, ~2.0 m up (bearing 191.1, 1.2 deg down, 9.6 m away -> x ~25.7). */
    { const cx = 25.66 + (cx0 - 10), cz = NH - 0.04;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 28), mat({ color: 0x1b1b1b, roughness: 0.6 })); rim.rotation.x = Math.PI / 2; rim.position.set(cx, 2.0, cz - 0.025); inn.add(rim);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.165, 28), mat({ color: 0xf6f5f0, roughness: 0.5 })); face.rotation.y = Math.PI; face.position.set(cx, 2.0, cz - 0.052); inn.add(face);
      const handM = mat({ color: 0x111111 });
      for (const [len, ang] of [[0.1, 2.4], [0.14, -0.6]]) { const hd = new THREE.Mesh(new THREE.BoxGeometry(0.012, len, 0.004), handM); hd.position.set(cx - Math.sin(ang) * len / 2, 2.0 + Math.cos(ang) * len / 2, cz - 0.056); hd.rotation.z = ang; inn.add(hd); } }
  return { blue, red, yel, box, lineM, line, top, trapeze, trapezeNet, aerials };
}
