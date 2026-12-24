// Outdoor object kind 'arena' (used by EXTRAS entries with type: 'arena').
import * as THREE from 'three';
import { floorPlane } from '../core/materials.js';

export function arena(e, g) {   // open-sided riding ring (11 Equestrian Barn 360): posts each side, 2-rail wooden fence, dirt floor, curved wooden lamella ceiling; local x along the length
    const x0 = e.x0, x1 = e.x1, HW = e.hw, EH = e.eave || 6, RISE = e.rise || 4, L = x1 - x0, CX = (x0 + x1) / 2, M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 });
    const dirt = new THREE.Mesh(new THREE.BoxGeometry(L, 0.6, 2 * HW), M(0x8a7064)); dirt.position.set(CX, -0.2, 0); g.add(dirt);
    /* Henry (Dec 5 2026, T040e): e.floorTex = a photo floor from core/materials.js FLOOR_TEX (the ring's own sand from 360 s11), laid just over the dirt box */
    if (e.floorTex) { const sand = floorPlane(e.floorTex, x0, x1, -HW, HW, 0.105, { roughness: 0.9 }); g.add(sand);
      /* T197 (Dec 23; 360 s11 2013: sand from post to post, no grass): the ground under the ring is up to 9 cm higher than the flat sand along the
         south-east side and at the north end, so grass came through. On the real terrain (core/settle.js hook) the sand is a 1.2 m grid that rises just over those swells and stays flat elsewhere. */
      g.userData.underframe = gl => { const nx = Math.ceil(L / 1.2), nz = Math.ceil(2 * HW / 1.2), G = new THREE.PlaneGeometry(L, 2 * HW, nx, nz).rotateX(-Math.PI / 2).translate(CX, 0.105, 0), q = G.attributes.position, uv = G.attributes.uv, s0 = sand.geometry.attributes;
        const u = [s0.position.getX(0), s0.position.getX(1), s0.uv.getX(0), s0.uv.getX(1)], w = [s0.position.getZ(0), s0.position.getZ(2), s0.uv.getY(0), s0.uv.getY(2)];
        for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i); let t = -1e9; for (const a of [-0.9, 0, 0.9]) for (const b of [-0.9, 0, 0.9]) t = Math.max(t, gl(Math.min(x1, Math.max(x0, x + a)), Math.min(HW, Math.max(-HW, z + b))));
          q.setY(i, Math.max(0.105, t + 0.03)); uv.setXY(i, u[2] + (x - u[0]) * (u[3] - u[2]) / (u[1] - u[0]), w[2] + (z - w[0]) * (w[3] - w[2]) / (w[1] - w[0])); }
        G.computeVertexNormals(); sand.geometry.dispose(); sand.geometry = G; sand.userData.offGround = true; }; }
    const wood = M(0x7a5a3c), post = M(0x5e4632);
    /* T197 (Dec 23; 360 s11, 2013, camera 6.8 m from the north-west side): the posts stand 2.44 m apart (every second truss; it was 4 m), a header beam runs along
       their tops, and each knee brace goes from 3.9 m up the post up and INWARD to the truss 1.75 m in from the wall. They leaned outward before and touched neither post nor truss. */
    const px = [x0 + 0.2]; for (let x = x0 + 1.82; x < x1 - 0.5; x += 2.44) px.push(x); px.push(x1 - 0.2);
    const zp = HW - 0.2, KY = 3.9, KIN = 1.75, kl = Math.hypot(EH - KY, KIN - 0.1), ka = Math.atan2(KIN - 0.1, EH - KY);
    for (const [i, x] of px.entries()) for (const sz of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.2, EH, 0.2), post); p.position.set(x, EH / 2, sz * zp); g.add(p);
      if (i === 0 || i === px.length - 1) continue;
      const kb = new THREE.Mesh(new THREE.BoxGeometry(0.1, kl + 0.12, 0.14), post); kb.position.set(x + 0.12, (KY + EH) / 2, sz * (zp - (KIN + 0.1) / 2)); kb.rotation.x = -sz * ka; g.add(kb); }
    for (const sz of [-1, 1]) { const hb = new THREE.Mesh(new THREE.BoxGeometry(L, 0.28, 0.1), post); hb.position.set(CX, EH - 0.16, sz * (zp - 0.15)); g.add(hb); }
    for (const sz of [-1, 1]) for (const y of [0.6, 1.25]) { const r = new THREE.Mesh(new THREE.BoxGeometry(L, 0.12, 0.08), wood); r.position.set(CX, y, sz * (HW - 0.45)); g.add(r); }
    const R = (HW * HW + RISE * RISE) / (2 * RISE), HALF = Math.asin(HW / R);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const c2 = cv.getContext('2d'); c2.fillStyle = '#8a5a2e'; c2.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 16; i++) { c2.strokeStyle = '#e0a868'; c2.lineWidth = 6; c2.beginPath(); c2.moveTo(0, i * 32 + 16); c2.lineTo(512, i * 32 + 16); c2.stroke(); }   // purlins/planks along the length
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(L / 6, 4);
    { /* Henry (v5 rework): a triangular (gable) roof, no arches; trusses like the circus: flat bottom chord, triangular top, much more frequent */
      const tw = new THREE.MeshStandardMaterial({ color: 0xd9a868, roughness: 0.8, emissive: 0x6a4420, emissiveIntensity: 0.35 });
      const top = z => EH + RISE * (1 - Math.abs(z) / HW);
      const mem = (x, za, ya, zb, yb, t) => { const m = new THREE.Mesh(new THREE.BoxGeometry(t, t, Math.hypot(zb - za, yb - ya) + 0.04), tw); m.position.set(x, (ya + yb) / 2, (za + zb) / 2); m.rotation.x = -Math.atan2(yb - ya, zb - za); g.add(m); };
      for (let x = x0 + 0.6; x < x1 - 0.3; x += 1.22) {
        mem(x, -HW, EH, HW, EH, 0.14); mem(x, -HW, EH, 0, top(0) - 0.1, 0.13); mem(x, 0, top(0) - 0.1, HW, EH, 0.13); mem(x, 0, EH, 0, top(0) - 0.1, 0.09);
        for (const zq of [-HW / 2, HW / 2]) { mem(x, zq, EH, zq, top(zq) - 0.1, 0.08); mem(x, zq, EH, 0, (EH + top(0)) / 2, 0.08); } } }
    if (e.endDoor) { const dw = e.endDoor.w || 3.6, dh = e.endDoor.h || 3.8, dz = e.endDoor.z || 0;   // Henry: the big door in the end wall into the stall barn
      /* v8 (Henry): the door stands open (daylight down the stall-barn aisle) and the end wall runs right down to the ground */
      /* Henry (v8 redo, T005): "the door opening should be dead center. the inside wall should be brown like the rafter color, we should be able to see through the door".
         So: (1) the ring-side face of the end wall is rafter-brown boards from the ground up to the roof, with a real gap for the door (replaces the dark 2.2 m skirt);
         (2) the painted pale "daylight" panel is gone; instead you look through the opening down a stall-barn aisle (e.endDoor.aisle m long) to daylight at its far end.
         The stall barn (_generated gen_b002) has a solid end wall that can't be cut here, so a hidden "depth punch" (drawn before it, colour off) keeps that wall
         from painting over the aisle inside the door opening only. */
      const wallC = document.createElement('canvas'); wallC.width = wallC.height = 256; const w2 = wallC.getContext('2d'); w2.fillStyle = '#d9a868'; w2.fillRect(0, 0, 256, 256);
      w2.fillStyle = 'rgba(90,55,25,.45)'; for (let i = 0; i < 256; i += 32) w2.fillRect(i, 0, 3, 256);   // vertical boards ~25 cm
      const wtx = new THREE.CanvasTexture(wallC); wtx.colorSpace = THREE.SRGBColorSpace; wtx.wrapS = wtx.wrapT = THREE.RepeatWrapping; wtx.repeat.set(0.5, 0.5);
      const rafterWall = new THREE.MeshStandardMaterial({ map: wtx, roughness: 0.85, emissive: 0x6a4420, emissiveIntensity: 0.35, side: THREE.DoubleSide });   // same colour as the trusses (tw above)
      { const da = dz - dw / 2, db = dz + dw / 2, yb = -0.1, sh = new THREE.Shape();   // shape x = local z, shape y = height; door is a notch from the ground up
        sh.moveTo(-HW, yb); sh.lineTo(da, yb); sh.lineTo(da, dh); sh.lineTo(db, dh); sh.lineTo(db, yb); sh.lineTo(HW, yb); sh.lineTo(HW, EH); sh.lineTo(0, EH + RISE); sh.lineTo(-HW, EH); sh.lineTo(-HW, yb);
        const ew = new THREE.Mesh(new THREE.ShapeGeometry(sh), rafterWall); ew.rotation.y = -Math.PI / 2; ew.position.x = x1 - 0.25; g.add(ew); }
      /* T134a (Dec 17; Henry Dec 17: "porches that are elevated too high"; 360 s11 2013: the aisle is level with the ring): e.endDoor.aisleY (m over the ring's
         centre ground) puts the aisle floor seen through the door on the stall barn's floor when that floor is no longer lifted by the viewer. */
      if (e.endDoor.aisle) { const LA = e.endDoor.aisle, HA = Math.max(dh + 0.6, ((e.endDoor.farDoor || {}).h || 0) + 0.3) /* T158: the SW door is 4.5 m high (photos), so the aisle's top clears it */, Y0 = e.endDoor.aisleY ?? 0.16, xa = x1 - 0.24, xb = x1 + LA - 0.15, AX = (xa + xb) / 2;   // the barn aisle seen through the door
        const am = (c, ei) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, emissive: c, emissiveIntensity: ei, side: THREE.DoubleSide });
        const add = m => { m.renderOrder = -2; g.add(m); return m; };
        add(new THREE.Mesh(new THREE.BoxGeometry(xb - xa, 0.05, dw), am(0x7a6250, 0.15))).position.set(AX, Y0, dz);   // aisle floor (Y0: kept just above the barn's floor so nothing peeks under its walls from outside)
        /* Henry (Dec 10, form Q10, T071): floor types from pictures: the stall-barn photos (7ed6533ca0 2004, 510c021334 2016) show packed dirt with straw, so
           e.endDoor.aisleFloorTex lays the ring's own dirt (360 s11 photo floor) over the aisle floor */
        if (e.endDoor.aisleFloorTex) add(floorPlane(e.endDoor.aisleFloorTex, xa, xb, dz - dw / 2, dz + dw / 2, Y0 + 0.03, { roughness: 0.9 }));
        add(new THREE.Mesh(new THREE.BoxGeometry(xb - xa, 0.05, dw), am(0x4a3624, 0.2))).position.set(AX, HA, dz);    // loft floor over the aisle
        /* T158 (Dec 23; photos 1297045581 2015, 8436e471b9 2019, 360 s11 2013): beside the way in stand low stalls of grey horizontal boards with a pipe rail
           over them; above that the barn is open: posts with knee braces and trees behind, not solid orange walls. Drawn on the same two aisle walls. */
        const stallTex = (() => { const c = document.createElement('canvas'), H = HA - Y0, W = xb - xa, u = 58; c.width = 1024; c.height = 288; const g2 = c.getContext('2d'), px = v => v / W * 1024, py = v => 288 - v * u, R = i => { const q = Math.sin(i * 12.9898) * 43758.5453; return q - Math.floor(q); };
          g2.fillStyle = '#dbe6ea'; g2.fillRect(0, 0, 1024, 288);
          for (let i = 0; i < 420; i++) { const y = 0.9 + R(i) * 3.0, s = 9 + R(i + 500) * 20; g2.fillStyle = ['#4f6f37', '#5f8242', '#3c5a2e', '#79984f'][i % 4]; g2.beginPath(); g2.arc(R(i + 900) * 1024, py(y), s, 0, 7); g2.fill(); }   // trees
          g2.fillStyle = '#33271d'; g2.fillRect(0, 0, 1024, Math.max(0, py(H - 0.55)));   // dark under the roof
          g2.fillStyle = '#6f6253'; g2.fillRect(0, py(1.35), 1024, 288);   // stall boards
          for (let y = 0; y < 1.35; y += 0.19) { g2.fillStyle = `rgba(${R(y * 9) > 0.5 ? '255,240,215' : '0,0,0'},${0.05 + R(y * 31) * 0.1})`; g2.fillRect(0, py(y + 0.19), 1024, 0.19 * u); g2.fillStyle = '#2a2119'; g2.fillRect(0, py(y), 1024, 2); }
          g2.fillStyle = '#4a4d4f'; for (const y of [1.62, 1.95]) g2.fillRect(0, py(y), 1024, 4);   // pipe rails
          for (let x = 1.2, k = 0; x < W; x += 2.4, k++) { g2.strokeStyle = g2.fillStyle = '#6a543f'; g2.fillRect(px(x) - 6, 0, 12, 288); g2.lineWidth = 7; for (const d of [-1, 1]) { g2.beginPath(); g2.moveTo(px(x), py(2.7)); g2.lineTo(px(x + d * 1.0), py(H - 0.3)); g2.stroke(); }
            if (k % 2) { g2.strokeStyle = '#b4b8bb'; g2.lineWidth = 3; g2.fillStyle = '#241c16'; g2.fillRect(px(x + 0.25), py(1.35), px(1.5), 1.35 * u); for (let y = 0.2; y < 1.4; y += 0.22) { g2.beginPath(); g2.moveTo(px(x + 0.25), py(y)); g2.lineTo(px(x + 1.75), py(y)); g2.stroke(); } } }   // a tube gate in every other stall
          const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
        const stallM = new THREE.MeshStandardMaterial({ map: stallTex, roughness: 0.9, emissive: 0xffffff, emissiveMap: stallTex, emissiveIntensity: 0.4, side: THREE.DoubleSide });
        for (const sz of [-1, 1]) { const sw = add(new THREE.Mesh(new THREE.PlaneGeometry(xb - xa, HA - Y0), stallM)); sw.position.set(AX, (HA + Y0) / 2, dz + sz * dw / 2);   // stall fronts
          for (let x = xa + 1.5; x < xb - 0.5; x += 3.0) add(new THREE.Mesh(new THREE.BoxGeometry(0.18, HA - Y0, 0.12), am(0x4a3624, 0.2))).position.set(x, (HA + Y0) / 2, dz + sz * (dw / 2 - 0.06)); }   // stall posts every ~3 m
        const FD = e.endDoor.farDoor;
        if (!FD) { const day = add(new THREE.Mesh(new THREE.PlaneGeometry(dw, dh - Y0), am(0xe6eef2, 0.9))); day.rotation.y = Math.PI / 2; day.position.set(xb, (dh + Y0) / 2, dz); }   // daylight through the open far-end door (guess, see NOTES OPEN)
        if (!FD) { const lin = add(new THREE.Mesh(new THREE.PlaneGeometry(dw, HA - dh), am(0x8a5a2e, 0.3))); lin.rotation.y = Math.PI / 2; lin.position.set(xb, (dh + HA) / 2, dz); }   // wall above the far door
        const punch = new THREE.Mesh(new THREE.PlaneGeometry(dw, dh), new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }));
        punch.rotation.y = Math.PI / 2; punch.position.set(xa, dh / 2, dz); punch.renderOrder = -1; g.add(punch);
        if (FD) { /* Photo 7801cc6a01 (2019) + 1297045581 (2015) / Henry LOCKED "the end door is OPEN (light through it) and the end wall goes all the way to the ground":
             the OUTSIDE of the SW (EQUESTRIAN CENTER) gable shows one big open door centred under the sign, ~3.5 m wide x ~3.3 m high (scaled from the 23.7 m gable in 7801cc6a01).
             The barn's own end wall (_generated gen_b002) still can't be cut, so the same "depth punch" trick is used from outside: a colour-off plane just outside the wall,
             drawn after the aisle, hides the wall inside the door only. The far-end panels are one-sided so each side sees only its own "far end":
             from the ring you still see daylight at the SW door; from outside you look down the aisle to the ring (daylight + braced posts, as in 1297045581). */
          const fw = FD.w || dw, fh = FD.h || dh, xw = x1 + LA, xe = xw - 0.06 /* loft stops short of the wall (no z-fight); floor + bay sides run just past it (no gaps at the door edge) */, BAY = fw > dw ? 1.2 : 0, xs = xb - BAY, one = (c, ei) => { const m = am(c, ei); m.side = THREE.FrontSide; return m; };
          if (BAY) { add(new THREE.Mesh(new THREE.BoxGeometry(xw + 0.03 - xs, 0.05, fw), am(0x7a6250, 0.15))).position.set((xs + xw + 0.03) / 2, Y0, dz);   // entry bay just inside the wider outer door
            add(new THREE.Mesh(new THREE.BoxGeometry(xe - xs, 0.05, fw), am(0x4a3624, 0.2))).position.set((xs + xe) / 2, HA, dz);
            for (const sz of [-1, 1]) { const bs = add(new THREE.Mesh(new THREE.PlaneGeometry(xe - xs, HA - Y0), am(0x6f6253, 0.25 /* T158: weathered grey boards, was orange */))); bs.position.set((xs + xe) / 2, (HA + Y0) / 2, dz + sz * fw / 2);
              const rv = add(new THREE.Mesh(new THREE.PlaneGeometry(xw + 0.03 - xe, fh - Y0), am(0x6f6253, 0.25 /* T158: weathered grey boards, was orange */))); rv.position.set((xe + xw + 0.03) / 2, (fh + Y0) / 2, dz + sz * fw / 2);   // door reveal   // bay side walls
              const cn = add(new THREE.Mesh(new THREE.PlaneGeometry((fw - dw) / 2, HA - Y0), am(0x6f6253, 0.25 /* T158: weathered grey boards, was orange */))); cn.rotation.y = Math.PI / 2; cn.position.set(xs, (HA + Y0) / 2, dz + sz * (dw + fw) / 4); } }   // stall-front ends facing the door
          { const day = add(new THREE.Mesh(new THREE.PlaneGeometry(fw, fh - Y0), one(0xe6eef2, 0.9))); day.rotation.y = -Math.PI / 2; day.position.set(xb, (fh + Y0) / 2, dz); }   // ring side only: daylight through the open SW door
          { const lin = add(new THREE.Mesh(new THREE.PlaneGeometry(fw, HA - fh), am(0x6f6253, 0.25))); lin.rotation.y = Math.PI / 2; lin.position.set(xb, (fh + HA) / 2, dz); }   // wall above the SW door, inside
          { const rc = document.createElement('canvas'); rc.width = 256; rc.height = 256; const r2 = rc.getContext('2d');   // outside only: the ring seen down the aisle: daylight, trees, braced posts, pipe gate
            r2.fillStyle = '#dfe9ee'; r2.fillRect(0, 0, 256, 256); r2.fillStyle = '#7f9a6a'; r2.fillRect(0, 120, 256, 90); r2.fillStyle = '#8a7064'; r2.fillRect(0, 210, 256, 46);
            r2.strokeStyle = '#5e4632'; r2.lineWidth = 14; for (const px of [40, 216]) { r2.beginPath(); r2.moveTo(px, 256); r2.lineTo(px, 0); r2.stroke(); }
            r2.lineWidth = 8; r2.beginPath(); r2.moveTo(40, 70); r2.lineTo(100, 0); r2.moveTo(216, 70); r2.lineTo(156, 0); r2.stroke();
            r2.strokeStyle = '#c9ccd0'; r2.lineWidth = 4; for (const py of [200, 222]) { r2.beginPath(); r2.moveTo(0, py); r2.lineTo(256, py); r2.stroke(); }
            const rt = new THREE.CanvasTexture(rc); rt.colorSpace = THREE.SRGBColorSpace;
            const rm = new THREE.MeshStandardMaterial({ map: rt, roughness: 0.9, emissive: 0xffffff, emissiveMap: rt, emissiveIntensity: 0.6 });
            const ring = add(new THREE.Mesh(new THREE.PlaneGeometry(dw, dh - Y0), rm)); ring.rotation.y = Math.PI / 2; ring.position.set(xa + 0.03, (dh + Y0) / 2, dz);
            const top = add(new THREE.Mesh(new THREE.PlaneGeometry(dw, HA - dh), one(0x3b2f25, 0.2 /* T158: dark under the roof, was orange */))); top.rotation.y = Math.PI / 2; top.position.set(xa + 0.03, (dh + HA) / 2, dz); }
          const op = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh - Y0), new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }));   // outside depth punch
          op.rotation.y = Math.PI / 2; op.position.set(xw + 0.04, (fh + Y0) / 2, dz); op.renderOrder = -1; g.add(op);
          for (const sz of [-1, 1]) { const jb = new THREE.Mesh(new THREE.BoxGeometry(0.12, fh - Y0 + 0.12, 0.14), M(0x3a2a20)); jb.position.set(xw + 0.06, (fh + Y0 + 0.12) / 2, dz + sz * (fw / 2 + 0.07)); g.add(jb); }   // plain board door casing (no white trim on the door in the photos)
          const hb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, fw + 0.28), M(0x3a2a20)); hb.position.set(xw + 0.06, fh + 0.06, dz); g.add(hb); } }
      for (const sz of [-1, 1]) { const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.3, dh + 0.2, 0.2), M(0xcfc6b4)); jamb.position.set(x1 - 0.3, (dh + 0.2) / 2, dz + sz * (dw / 2 + 0.1)); g.add(jamb); }
      const hd2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, dw + 0.4), M(0xcfc6b4)); hd2.position.set(x1 - 0.3, dh + 0.1, dz); g.add(hd2); }
    for (const sz of [-1, 1]) { const sl = Math.hypot(HW, RISE); const pl = new THREE.Mesh(new THREE.PlaneGeometry(L, sl + 0.4), new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: 0.8, emissive: 0x7a4c24, emissiveIntensity: 0.7 }));
      pl.rotation.x = -Math.PI / 2 + sz * Math.atan2(RISE, HW); pl.position.set(CX, EH + RISE / 2 + 0.05, sz * HW / 2); g.add(pl); }   // gable roof planes
    if (e.jumps !== false) {   /* T197: s11 (2013) shows one jump with slatted wings; jumps: false = the zone places it itself (assets/riding-rings) */
    for (const jx of [CX - 8, CX + 6]) for (const sz of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.5, 0.6), M(0xf2f2f2)); st.position.set(jx, 0.75, sz * 1.8); g.add(st); }
    for (const jx of [CX - 8, CX + 6]) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.6, 6), M(0xf2f2f2)); pole.rotation.x = Math.PI / 2; pole.position.set(jx, 0.9, 0); g.add(pole); } }
  }
