// Outdoor object kind 'bandshell' (used by EXTRAS entries with type: 'bandshell').
import * as THREE from 'three';
import { PALETTE } from '../core/materials.js';

/* Henry (Dec 15, T110b4): the parts named 'stage post|beam|brace|pier|wing skirt|mural|sign' stay visible when the Blender stage
   (assets/amph-stage, gltf option keep in lower-office/extras.js) is loaded over this procedural one; everything else is its stand-in. */
/* Henry (Dec 17, T135): the apron outline in the stage frame (x toward the back, z lateral): from the shell front (x = -d/2) out to a
   straight front at x = -d/2 - apronD, half-width apronW, rounded corners of radius apronCR. Same numbers as assets/amph-stage/stage.py. */
export function apronShape(e, d) {
  const x0 = -d / 2, x1 = x0 - e.apronD, w = e.apronW ?? 3.45, c = Math.min(e.apronCR ?? 1.2, e.apronD, w), sh = new THREE.Shape();
  // shape (u, v) = stage (x, z); the caller turns it with rotation.x = +90 deg, which maps (u, v, w) -> (u, -w, v)
  sh.moveTo(x0, -w); sh.lineTo(x1 + c, -w); sh.absarc(x1 + c, -w + c, c, -Math.PI / 2, -Math.PI, true); sh.lineTo(x1, w - c);
  sh.absarc(x1 + c, w - c, c, Math.PI, Math.PI / 2, true); sh.lineTo(x0, w); sh.lineTo(x0, -w); return sh;
}
/* T192 (Dec 23): the sunburst on the back wall, in the pixel frame of a straightened look at Ghost IMG_8327 (x 43..951 = 4.16 m, y 50..808): only the measured shapes and colours, drawn anew */
function muralArt(x, w) {
  const K = w / 908, X = 498, Y = 523, blue = '#4a68d8', navy = '#14245e', gold = '#f0bd2e', white = '#eee8dc', P = (a, r) => [X + r * Math.sin(a), Y - r * Math.cos(a)], D = Math.PI / 180;   // a from straight up
  const poly = (c, ...q) => { x.fillStyle = c; x.beginPath(); q.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fill(); };
  const disc = (c, r) => { x.fillStyle = c; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); };
  x.save(); x.scale(K, K); x.translate(-43, -50); x.fillStyle = white; x.fillRect(0, 0, 1100, 1000);
  for (let i = -21; i <= 20; i++) { const a = i * 6.7 * D + 3.35 * D, h = 1.75 * D; poly(blue, P(a - h, 366), P(a - h, 404), P(a + h, 404), P(a + h, 366)); }
  for (let i = -13; i <= 13; i++) { const [cx, cy] = P(i * 9.65 * D, 428), t = i * 4 * D; poly(gold, ...Array.from({ length: 10 }, (_, k) => { const q = t + k * Math.PI / 5, r = k % 2 ? 8.5 : 21; return [cx + r * Math.sin(q), cy - r * Math.cos(q)]; })); }
  disc(gold, 361); disc(navy, 327);
  for (let i = -5; i <= 5; i++) { const a = i * 12.4 * D; poly(i % 2 ? white : gold, P(a - 6.3 * D, 196), P(i * 8.4 * D, 326), P(a + 6.3 * D, 196)); }                        // rays of the upper half
  for (const q of [-1, 1]) { const m = (px, py) => [X + q * (px - X), py];                                                                           // both sides, mirrored
    poly(white, m(296, 466), m(245, 318), m(212, 366), m(188, 420), m(173, 484)); poly(navy, m(299, 462), m(262, 318), m(222, 352)); poly(gold, m(290, 460), m(196, 402), m(178, 455)); poly(navy, m(300, 467), m(172, 482), m(172, 487), m(300, 471));
    [[170, 487], [177, 535], [178, 583], [200, 630], [222, 673], [250, 714], [288, 749]].forEach(([tx, ty], k) => { const a = (-79 - k * 11.6) * D; poly(k % 2 ? white : gold, m(...P(a - 5.8 * D, 196)), m(tx, ty), m(...P(a + 5.8 * D, 196))); });
    poly(white, m(498, 716), m(462, 722), m(268, 787), m(335, 812), m(498, 812)); }
  x.save(); x.beginPath(); x.rect(0, 740, 1100, 100); x.clip(); x.lineWidth = 34; x.strokeStyle = gold; x.beginPath(); x.arc(X, Y, 344, 0, 7); x.stroke(); x.restore();   // the gold ring runs on to the floor
  poly(navy, [464, 718], [497, 808], [528, 718]); poly(gold, [468, 720], [497, 801], [524, 720]);
  disc(navy, 200); disc(white, 165);
  poly('#5a4a22', [441, 391], [486, 391], [486, 561], [569, 561], [569, 607], [441, 607]); poly(gold, [443, 393], [484, 393], [484, 563], [567, 563], [567, 605], [443, 605]);
  x.fillStyle = '#3c3444'; x.font = 'bold 50px Georgia, serif'; x.textAlign = 'center'; x.fillText('1957', 503, 674, 134); x.restore();
}
/* T192 (Dec 23): the theater sign, in the pixel frame of Ghost IMG_8328 (board x 30..660), drawn anew */
function signArt(x, w) {
  const ink = '#15161a', pale = '#e6e4da', E = (c, X, Y, a, b, r = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(X, Y, a, b, r, 0, 7); x.fill(); };
  const curve = (c, lw, ...q) => { x.strokeStyle = c; x.lineWidth = lw; x.lineCap = 'round'; x.beginPath(); x.moveTo(q[0], q[1]); x.quadraticCurveTo(q[2], q[3], q[4], q[5]); x.stroke(); };
  x.save(); x.scale(w / 630, w / 630); x.translate(-28, -80); x.fillStyle = pale; x.fillRect(0, 0, 700, 800);
  x.lineWidth = 14; x.strokeStyle = ink; x.beginPath(); x.arc(343, 395, 293, 0, 7); x.stroke();
  x.fillStyle = ink; x.beginPath(); x.arc(327, 409, 212, Math.PI / 2, Math.PI * 1.5); x.closePath(); x.fill();                                                    // black half disc
  for (const [c, q] of [[pale, -1], [ink, 1]]) { x.fillStyle = c; x.beginPath(); x.moveTo(327, 292); x.lineTo(327 + q * 116, 292); x.lineTo(327 + q * 116, 420); x.quadraticCurveTo(327 + q * 104, 530, 327, 565); x.closePath(); x.fill(); }   // mask
  curve(ink, 9, 240, 372, 268, 352, 303, 372); E(ink, 275, 395, 29, 12); curve(ink, 5, 247, 382, 275, 366, 303, 386); curve(ink, 5, 255, 412, 278, 420, 300, 410);           // left eye, black on white
  curve(pale, 10, 346, 368, 375, 348, 410, 364); E(pale, 380, 398, 31, 17);                                                                                          // right eye, white on black
  curve(ink, 7, 308, 448, 308, 470, 326, 468); curve(pale, 6, 330, 466, 340, 470, 346, 460); curve(ink, 9, 280, 492, 306, 490, 326, 494); curve(pale, 9, 328, 494, 350, 488, 372, 493); curve(ink, 7, 304, 510, 314, 517, 325, 517); curve(pale, 7, 329, 517, 338, 515, 344, 508);
  x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 62px Georgia, serif';
  const arc = (t, r, a0, a1, up) => [...t].forEach((ch, i) => { const a = (a0 + (a1 - a0) * i / (t.length - 1)) * Math.PI / 180; x.save(); x.translate(343 + r * Math.sin(a), 395 - r * Math.cos(a)); x.rotate(up ? a : a + Math.PI); x.fillText(ch, 0, 0); x.restore(); });
  arc('CAMP LOHIKAN', 250, -84, 84, true); x.font = 'bold 50px Georgia, serif'; arc('THEATER', 256, 218, 142, false); x.restore();
}
export function bandshell(e, g) {   // Amphitheater stage: half-barrel shell opening toward local -x, side entryways to a backstage area, half-round apron flush with the stage
    const r = e.r || 3.0, d = e.depth || 5, s = e.spring || 2.2, fh = e.floorH || 0.45, M = o => new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide, ...o });
    const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
    const wood = M({ color: 0xb59468 }), dark = M({ color: 0x2b231d }), deck = M({ color: 0x7a4a30 }), inside = M({ color: 0x1c1714 });
    const carried = [];   // parts the timber under-frame holds up over the slope (e.posts, T075b)
    carried.push(add(new THREE.BoxGeometry(d, fh, 2 * r), deck, 0, fh / 2, 0));                              // stage floor inside the shell
    /* Henry (Dec 17, T135): "The amphitheater stage is not high off the ground, maybe 8 inches?" With e.apronD the apron is the
       measured one: a STRAIGHT front e.apronD in front of the shell, e.apronW either side of the centre line, corners rounded to
       e.apronCR (Ghost IMG_8253 from the road + IMG_8327/8328 at the stage, Oct 2026, solved poses; numbers in lower-office/extras.js).
       Without it, the old half-round apron of radius apronR. */
    if (e.apronD) { const ap = apronShape(e, d); const geo = new THREE.ExtrudeGeometry(ap, { depth: fh, bevelEnabled: false, curveSegments: 10 });
      const m = add(geo, deck, 0, fh, 0); m.rotation.x = Math.PI / 2; m.name = 'stage apron'; }   // shape (x, z) lifted to the deck top, extruded down fh
    else { const apR = e.apronR || r + 0.3; add(new THREE.CylinderGeometry(apR, apR, fh, 40, 1, false, Math.PI, Math.PI), deck, -d / 2, fh / 2, 0); }   // half-round apron, flush with the stage
    const slats = tex(512, 256, (x, w, h) => { x.fillStyle = '#9a7650'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 16) { x.fillStyle = 'rgba(40,25,15,.55)'; x.fillRect(i, 0, 3, h); } });
    const vault = add(new THREE.CylinderGeometry(r, r, d, 32, 1, true, 0, Math.PI), M({ map: slats, side: THREE.BackSide }), 0, fh + s, 0); vault.rotation.z = Math.PI / 2;
    const outer = add(new THREE.CylinderGeometry(r + 0.15, r + 0.15, d, 32, 1, true, 0, Math.PI), M({ color: 0x241d18, side: THREE.FrontSide }), 0, fh + s, 0); outer.rotation.z = Math.PI / 2;
    // side walls under the springline, each with an open entryway (no door) near the front leading backstage
    /* T192 (Dec 23): e.doorBack: the north-east (-z) entryway is at the back corner beside the sunburst, as Ghost IMG_8253, 8327 and 8328 (Oct 2026) all show it; the other one stays near the front */
    const dw = e.doorW || 1.0, dh = Math.min(s - 0.1, 2.1);
    for (const z of [-r, r]) { const d0 = z < 0 && e.doorBack ? d / 2 - 0.15 - dw : -d / 2 + 0.5, d1 = d0 + dw;
      add(new THREE.BoxGeometry(d0 + d / 2, s, 0.15), wood, (-d / 2 + d0) / 2, fh + s / 2, z);
      add(new THREE.BoxGeometry(d / 2 - d1, s, 0.15), wood, (d1 + d / 2) / 2, fh + s / 2, z);
      add(new THREE.BoxGeometry(dw, s - dh, 0.15), wood, (d0 + d1) / 2, fh + dh + (s - dh) / 2, z);
    }
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r + 0.08, 0.12, 6, 32, Math.PI), dark); rim.rotation.y = Math.PI / 2; rim.position.set(-d / 2, fh + s, 0); g.add(rim);
    /* Henry (Dec 11): "i want it to look like you are walking through the real camp". T192 (Dec 23): the sunburst redrawn after Ghost IMG_8327/8328 (Oct 2026): blue dashes and gold stars round a
       gold ring, navy / white / gold rays, navy ring, L, 1957. A drawing in plain shapes (muralArt below), no photo. The painted panel has its measured size, 4.16 m wide with a half-round top
       (T110: solved corners; was the whole back wall, 6 m), on dark brown boards. */
    const mw = 2.08, ms = 304 / 454 * mw, sh = new THREE.Shape(); sh.moveTo(-mw, 0); sh.lineTo(mw, 0); sh.lineTo(mw, ms); sh.absarc(0, ms, mw, 0, Math.PI, false); sh.lineTo(-mw, 0);
    const bg = new THREE.ShapeGeometry(sh, 24); const uv = bg.attributes.uv, pp = bg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pp.getX(i) + mw) / (2 * mw), pp.getY(i) / (ms + mw));
    const mural = tex(1024, 855, muralArt); mural.anisotropy = 4;
    const back = new THREE.Mesh(bg, M({ map: mural })); back.name = 'stage mural'; back.rotation.y = -Math.PI / 2; back.position.set(d / 2, fh, 0); g.add(back);
    { const ro = r + 0.1, bs = new THREE.Shape(); bs.moveTo(-ro, 0); bs.lineTo(ro, 0); bs.lineTo(ro, s); bs.absarc(0, s, ro, 0, Math.PI, false); bs.lineTo(-ro, 0);   // T192: half-round like the shell (its square corners stood out above the shell from behind)
      const bk = new THREE.Mesh(new THREE.ExtrudeGeometry(bs, { depth: 0.08, bevelEnabled: false, curveSegments: 16 }), M({ color: 0x3a261b })); bk.rotation.y = -Math.PI / 2; bk.position.set(d / 2 + 0.11, fh, 0); g.add(bk); }   // Henry: the L isn't visible from behind: plain boards behind the sunburst
    // backstage enclosure: the board wing walls are its front; side walls, back wall and a flat roof around/behind the shell
    /* T192 (Dec 23): the 'Camp Lohikan Theater' signs redrawn after Ghost IMG_8328 (Oct 2026): half black, half white face mask inside a black ring (signArt below) */
    const emb = tex(512, 512, signArt); emb.anisotropy = 4;
    const wh = e.wingH || 2.7, xw = -d / 2 + 0.6, xb = d / 2 + (e.backDepth ?? 0.6), roof = M({ color: 0x3a3836 });
    const wings = [], wL = e.wingL ?? e.wing ?? 4.5, wR = e.wingR ?? e.wing ?? 4.5;   // -z and +z wing lengths
    for (const [sg, wl] of [[-1, wL], [1, wR]]) { const zo = sg * (r + 0.15 + wl);
      wings.push([add(new THREE.BoxGeometry(0.15, wh, wl), dark, xw, wh / 2, sg * (r + 0.15 + wl / 2)), sg * (r + 0.15 + wl / 2), wl]);   // front (wing) wall
      carried.push(add(new THREE.BoxGeometry(xb - xw, wh, 0.15), dark, (xw + xb) / 2, wh / 2, zo));           // side wall
      const sg2 = add(new THREE.PlaneGeometry(1.2, 1.2), M({ map: emb }), xw - 0.09, 1.7, sg * (r + 0.15 + Math.min(1.2, wl / 2))); sg2.rotation.y = -Math.PI / 2; sg2.name = 'stage sign'; }
    const zl = -(r + 0.15 + wL), zr = r + 0.15 + wR;
    // backstage floor: wooden planks (gappier than the smooth stage), all the way round behind the shell
    const planks = tex(256, 256, (x, w, h) => { x.fillStyle = '#3a2a1e'; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { x.fillStyle = `rgb(${120 + (y * 7) % 30},${84 + (y * 5) % 20},${56 + (y * 3) % 14})`; x.fillRect(0, y + 3, w, 26); for (let k = 0; k < 3; k++) { x.fillStyle = 'rgba(30,20,12,.5)'; x.fillRect(((y * 37 + k * 90) % w), y + 3, 3, 26); } } });
    planks.wrapS = planks.wrapT = THREE.RepeatWrapping; planks.repeat.set((xb - xw) / 2.5, (zr - zl) / 2.5);
    carried.push(add(new THREE.BoxGeometry(xb - xw, fh * 0.9, zr - zl), M({ map: planks }), (xw + xb) / 2, fh * 0.45 - 0.02, (zl + zr) / 2));
    carried.push(add(new THREE.BoxGeometry(0.15, wh, zr - zl), dark, xb, wh / 2, (zl + zr) / 2));             // back wall
    /* Henry (Dec 11, T075b): "i think the ground at the back of the amphitheatre actually does begin to slope down and there are wooden
       supports holding up the back." So the T075 earth terrace is gone (the ground falls as the 2019 LiDAR has it: level under the apron and
       the front half of the stage, then down to ~0.8-2.4 m below the deck along the back wall, lowest at the SW back corner) and the back of
       the stage + backstage deck stands on a timber frame: post rows across the stage (local x), a beam on each row under the deck, posts on
       small precast pier blocks, X-bracing on the outer faces where the posts are tall. No photo of the back/underside was found
       (catalog, photo_review/amphitheater.csv, Ghost photos Oct 2026, 360 s17, show videos), so every size here is a GUESS: 6x6 posts
       (0.15 m), 0.25 m deep beams, rows ~1.6 m apart and posts ~1.9 m apart, 2x6 bracing. Built when the object is settled on the
       terrain (model/core/settle.js calls g.userData.underframe with the ground height in this frame). */
    if (e.posts) {
      const P = e.posts === true ? {} : e.posts, ps = P.size ?? 0.15, bd = P.beam ?? 0.25, yTop = -0.02, yB = yTop - bd, MIN = P.min ?? 0.12;
      const timber = M({ color: PALETTE.wood.post }), brMat = M({ color: PALETTE.wood.stain }), pier = M({ color: PALETTE.concrete, roughness: 0.95 });
      const rows = P.rows ?? [xb - 0.1, xb - 1.7, xb - 3.3, xb - 4.9], z0 = zl + 0.1, z1 = zr - 0.1, nz = Math.max(1, Math.ceil((z1 - z0) / (P.step ?? 1.9)));
      g.userData.underframe = gl => {
        const low = (x, z, h) => Math.min(...[[0, 0], [-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]) => gl(x + a, z + b)));
        const high = (x, z, h) => Math.max(...[[0, 0], [-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]) => gl(x + a, z + b)));
        const posts = new Map();   // "i,k" -> {x, z, foot}
        rows.forEach((x, i) => { let any = false;
          for (let k = 0; k <= nz; k++) { const z = z0 + (z1 - z0) * k / nz, gr = low(x, z, ps / 2);
            if (yB - gr < MIN) continue;   // the ground is up at the deck here: it carries it
            const foot = gr + 0.06;                                                         // top of the pier block, just above the ground
            add(new THREE.BoxGeometry(0.35, high(x, z, 0.175) - gr + 0.16, 0.35), pier, x, (gr - 0.1 + high(x, z, 0.175) + 0.06) / 2, z).name = 'stage pier';   // precast pier block, sunk 0.1 m
            const pl = add(new THREE.BoxGeometry(ps, yB - foot, ps), timber, x, (yB + foot) / 2, z); pl.name = 'stage post';
            posts.set(i + ',' + k, { x, z, foot }); any = true; }
          if (any) { const bm = add(new THREE.BoxGeometry(0.12, bd, z1 - z0 + ps), timber, x, yTop - bd / 2, (z0 + z1) / 2); bm.userData.offGround = true; bm.name = 'stage beam'; } });
        const brace = (A, B, off) => {   // X-brace between two neighbouring posts, on the face given by off (a small outward shift)
          for (const [p, q] of [[A, B], [B, A]]) { const a = new THREE.Vector3(p.x + off.x, yB - 0.05, p.z + off.z), b = new THREE.Vector3(q.x + off.x, q.foot + 0.2, q.z + off.z);
            const L = a.distanceTo(b), m = new THREE.Mesh(off.x ? new THREE.BoxGeometry(0.04, L, 0.14) : new THREE.BoxGeometry(0.14, L, 0.04), brMat); m.position.copy(a).add(b).multiplyScalar(0.5);
            m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); m.userData.offGround = true; m.name = 'stage brace'; g.add(m); } };
        const tall = p => yB - p.foot > (P.braceMin ?? 0.8);
        for (let k = 0; k < nz; k++) { const A = posts.get('0,' + k), B = posts.get('0,' + (k + 1)); if (A && B && tall(A) && tall(B)) brace(A, B, { x: ps / 2 + 0.03, z: 0 }); }   // back face
        for (const [k, s] of [[0, -1], [nz, 1]]) for (let i = 0; i < rows.length - 1; i++) { const A = posts.get(i + ',' + k), B = posts.get(i + 1 + ',' + k); if (A && B && tall(A) && tall(B)) brace(A, B, { x: 0, z: s * (ps / 2 + 0.03) }); }   // side faces
        for (const [w, zc, wl] of wings) { let gm = Infinity; for (let t = -0.5; t <= 0.5; t += 0.125) gm = Math.min(gm, gl(xw, zc + t * wl));   // wing walls on the gentle front slope: their boards simply run down to the grass
          if (gm < -0.03) { add(new THREE.BoxGeometry(0.15, 0.06 - gm, wl), dark, xw, (gm - 0.05) / 2 + 0.005, zc).name = 'stage wing skirt'; w.userData.offGround = true; } }
        for (const c of carried) c.userData.offGround = true;   // the frame carries these now: no concrete plinth under them (settle.js)
      };
    }
    if (e.firePit) add(new THREE.CylinderGeometry(0.8, 0.9, 0.3, 16), M({ color: 0x5b5752 }), -d / 2 - 6.5, 0.15, 0);
  }
