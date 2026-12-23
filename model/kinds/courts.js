// Outdoor object kind 'courts' (used by EXTRAS entries with type: 'courts').
import * as THREE from 'three';
import { PALETTE, groundMaterial, scaleUV, paintedTexture } from '../core/materials.js';
import { chainLink } from '../core/chainlink.js';
import { skateRamp } from './skateramps.js';
import { gltfAsset } from './gltf.js';

export function courts(e, g) {   // outdoor basketball courts (colours from the 14 Basketball 360): terracotta surround and keys, sage-green green playing surfaces, white lines, hoops at both ends, chain-link fence
    const W = e.w, D = e.d, n = e.n || 3, pad = e.pad || 0.15, M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
    /* Henry (Dec 5, T040d): better ground textures everywhere. e.photo: terracotta surround = real acrylic from the 14 Basketball 360 (ground/court_red.jpg, 1.8 m per tile) */
    const base = new THREE.Mesh(scaleUV(new THREE.BoxGeometry(W, pad + 1, D), W / 1.8, D / 1.8), e.photo ? groundMaterial('court_red', { roughness: 0.85 }) : M(e.surround || 0xc0735f)); base.position.y = pad / 2 - 0.5; g.add(base);
    if (e.tint) {   // T107b: same paint as the red strips and keys (linear factors on the photo grain) on the top only; the slab's sides are bare concrete, not red walls on the downhill sides
      const top = new THREE.Mesh(scaleUV(new THREE.PlaneGeometry(W, D), W / 1.8, D / 1.8), base.material.clone()); top.material.color.setRGB(...e.tint.base); top.rotation.x = -Math.PI / 2; top.position.y = pad; top.userData.offGround = true; g.add(top);
      base.material = M(PALETTE.concrete); base.position.y -= 0.02; }
    const cw = W / n; let pw = Math.min(15, cw - 2.4), pl = Math.min(28, D - 2.4);
    /* Henry (Dec 5, T040d): the top-down view under the 14 Basketball 360 measures the court against its 6 ft centre circle: 12 ft key,
       free-throw semicircle and 19 ft 9 in three-point arc meeting at the same point, and that point is 5.2 m from the half-court line, so
       the court is 84 ft (25.6 m) long, a high-school court (50 ft = 15.24 m wide). Hoops: post just behind the baseline, rim 1.575 m inside it
       (the 360 shows the posts behind the baselines), so the lines centre on the rims. */
    if (e.photo) { pw = Math.min(15.24, cw - 2.4); pl = Math.min(25.6, D - 2.4); }
    /* T107b (Dec 22, Henry: "Three courts"): e.court = measured court size, spacing, middle and line sizes (skate park). Replaces the old e.lanes option
       (red lane arcs on a green surround), a misreading of the red strips between the courts in 360 s37. */
    const C = e.court || {}, pitch = C.pitch || cw, ox = C.x || 0, oz = C.z || 0; if (C.w) { pw = C.w; pl = C.l; }
    const lines = document.createElement('canvas'); lines.width = 256; lines.height = 480; const x = lines.getContext('2d');
    x.fillStyle = '#6f8f6c'; x.fillRect(0, 0, 256, 480); x.strokeStyle = '#f4f4f0'; x.lineWidth = 4; x.strokeRect(4, 4, 248, 472); x.beginPath(); x.moveTo(4, 240); x.lineTo(252, 240); x.stroke();
    x.beginPath(); x.arc(128, 240, 30, 0, 7); x.stroke(); for (const [yy, sg] of [[4, 1], [476, -1]]) { x.fillStyle = '#c0735f'; x.fillRect(98, yy, 60, sg * 97); x.strokeRect(98, Math.min(yy, yy + sg * 97), 60, 97); x.beginPath(); x.arc(128, yy + sg * 97, 30, 0, 7); x.stroke(); x.beginPath(); x.arc(128, yy + sg * 26, 112, sg > 0 ? 0 : Math.PI, sg > 0 ? Math.PI : 2 * Math.PI); x.stroke(); }
    const t0 = new THREE.CanvasTexture(lines); t0.colorSpace = THREE.SRGBColorSpace;
    /* Henry (Dec 5, T040d): e.photo: the court painted with the real green and terracotta acrylic grain from the 14 Basketball 360 (ground/court_green.jpg,
       court_red.jpg): terracotta keys, free-throw semicircles (toward mid-court) and centre circle as in the 360; white lines 5 cm wide at high-school positions. */
    const PPM = 1024 / pw, t = e.photo ? paintedTexture(`bball:${pw}:${pl}${e.court ? ':own' : ''}`, 1024, Math.round(pl * PPM), ['court_green', 'court_red'], (g, w, h, paint) => {
      const P = v => v * PPM, cx = w / 2;
      /* T107b: e.tint = this court's own paint colours (the grain and brightness stay the acrylic photo's); without it F is a plain grain fill */
      const F = (name, f) => { g.fillStyle = paint(name, PPM); f(); if (e.tint) { g.globalCompositeOperation = 'color'; g.fillStyle = e.tint[name]; f(); g.globalCompositeOperation = 'source-over'; } };
      F('court_green', () => g.fillRect(0, 0, w, h));
      const { kw = 3.66, kl = 5.79, rr = 1.83, r3 = 6.02, hb = 1.575 } = C, lw = 0.05;
      F('court_red', () => { g.beginPath(); g.arc(cx, h / 2, P(rr), 0, 2 * Math.PI); g.fill(); });
      for (const [y0, sg] of [[0, 1], [h, -1]]) F('court_red', () => { g.beginPath(); g.rect(cx - P(kw / 2), Math.min(y0, y0 + sg * P(kl)), P(kw), P(kl)); g.fill(); g.beginPath(); g.arc(cx, y0 + sg * P(kl), P(rr), sg > 0 ? 0 : Math.PI, sg > 0 ? Math.PI : 2 * Math.PI); g.fill(); });
      g.strokeStyle = '#efebe2'; g.lineWidth = P(lw); const S = (f) => { g.beginPath(); f(); g.stroke(); };
      S(() => g.rect(P(lw / 2), P(lw / 2), w - P(lw), h - P(lw))); S(() => { g.moveTo(0, h / 2); g.lineTo(w, h / 2); }); S(() => g.arc(cx, h / 2, P(rr - lw / 2), 0, 2 * Math.PI));
      for (const [y0, sg] of [[0, 1], [h, -1]]) { const yb = y0 + sg * P(hb), yf = y0 + sg * P(kl - lw / 2);
        S(() => g.rect(cx - P(kw / 2 - lw / 2), Math.min(y0, yf), P(kw - lw), Math.abs(yf - y0)));
        S(() => g.arc(cx, yf, P(rr - lw / 2), sg > 0 ? 0 : Math.PI, sg > 0 ? Math.PI : 2 * Math.PI));
        S(() => { g.moveTo(cx - P(r3), y0); g.lineTo(cx - P(r3), yb); g.arc(cx, yb, P(r3), sg > 0 ? Math.PI : Math.PI, sg > 0 ? 0 : 2 * Math.PI, sg > 0); g.lineTo(cx + P(r3), y0); }); } }) : t0;
    for (let i = 0; i < n; i++) { const cx = ox + pitch * (i - (n - 1) / 2);
      const c = new THREE.Mesh(new THREE.PlaneGeometry(pw, pl), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); c.rotation.x = -Math.PI / 2; c.position.set(cx, pad + 0.01, oz); g.add(c);
      if (e.hoops !== false) for (const sg of [-1, 1]) { const z = sg * (pl / 2 + (e.photo ? 0.6 : 0.4)), ho = e.photo ? 1.275 : 0;   // Henry (Dec 5, T040d): photo courts reach the rim out 1.575 m inside the baseline
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.3, 8), M(0x2c3e50)); post.position.set(cx, pad + 1.65, z); g.add(post);
        const bb = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.05, 0.05), M(0xf2f2f2)); bb.position.set(cx, pad + 3.35, z - sg * (0.55 + ho)); g.add(bb);
        if (ho) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.55 + ho), M(0x2c3e50)); arm.position.set(cx, pad + 3.2, z - sg * (0.55 + ho) / 2); g.add(arm); }
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.02, 6, 16), M(0xe0601b)); rim.rotation.x = Math.PI / 2; rim.position.set(cx, pad + 3.05, z - sg * (0.85 + ho)); g.add(rim); } }
    /* Henry (Dec 10 area review, T056): the real 360s s37 (skate park) and s14 (basketball) show a clearly visible ~3 m (10 ft) chain-link
       fence: posts about every 3 m, a top rail and a middle rail about half way up; s14's is black vinyl-coated (black mesh and posts), s37's
       bare galvanized steel. Was a 0.35-opacity grey sheet with posts only every court width, almost invisible at walk height.
       Shared builder core/chainlink.js; e.fence = 'vinyl' | 'galvanized' (default). */
    /* Henry (Dec 10, form Q12): "Basketball, i think it had entrances on the north end, all the way on the east and west sides, im not sure" (T074).
       e.gates = [[x0, x1], ...]: openings in the north (local -z) fence between local x0 and x1; the fence runs stop at a post on each side. */
    const north = []; let gx = -W / 2; for (const [a, b] of [...(e.gates || [])].sort((p, q) => p[0] - q[0])) { if (a > gx) north.push([gx, -D / 2, a, -D / 2]); gx = b; }
    if (gx < W / 2) north.push([gx, -D / 2, W / 2, -D / 2]);
    /* T107b: e.fenceN = the north fence stands this far outside the paving, on the grass (skate park: LiDAR 2019, 2015 video) */
    const fN = e.fenceN || 0, fence = { h: 3.05, y0: pad, base: 0, style: e.fence || 'galvanized', mid: true }, side = [[-W / 2, D / 2, W / 2, D / 2], [-W / 2, -D / 2 - fN, -W / 2, D / 2], [W / 2, -D / 2 - fN, W / 2, D / 2]];
    if (fN) for (const r of north) { r[1] -= fN; r[3] -= fN; }
    chainLink(g, [...north, ...side], fence);
    /* T107b: bare hoop posts [x, z, sign text?] (skate park: 2015 video, 360 s37, Ghost photos Oct 2026) */
    for (const [px, pz, sign] of e.posts || []) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.15, pad + 3.5, 0.15), M(0x1d1e20)); p.position.set(px, (pad + 3.5) / 2, pz); g.add(p);
      if (sign) { const sc = document.createElement('canvas'); sc.width = 256; sc.height = 128; const q = sc.getContext('2d'); q.fillStyle = '#3f6b45'; q.fillRect(0, 0, 256, 128); q.fillStyle = '#f4f4f0'; q.font = 'bold 58px sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(sign, 128, 68, 236);
        const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace; const b = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 0.03), M(0x3f6b45)); b.position.set(px, pad + 3.3, pz + 0.1); b.userData.offGround = true; g.add(b);
        const f = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshStandardMaterial({ map: st, roughness: 0.8 })); f.position.set(px, pad + 3.3, pz + 0.12); f.userData.offGround = true; g.add(f); } }
    /* light poles with twin flood heads at two fence corners (14 Basketball 360) */
    for (const [lx, lz] of [[-W / 2, -D / 2], [W / 2, D / 2]]) { const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 9, 8), M(0x8c949a)); lp.position.set(lx, pad + 4.5, lz); g.add(lp);
      for (const sg of [-1, 1]) { const hd = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.3), M(0xd8dadb)); hd.position.set(lx + sg * 0.35, pad + 9.0, lz); g.add(hd); } }
    /* skate-park features on the court: quarter pipes, launch ramps, grind boxes and rails */
    /* Henry (Dec 11, T095): "the half pipe in the model looks super messed up". The ramp shapes now come from kinds/skateramps.js (true
       circle-arc transitions, coping, decks, railings, side walls / framing). The old builder's notes, kept (heights are now o.hs, o.hm, o.hn
       in metres above the pad; guard rails are drawn by skateramps.js railing()): */
    /* Henry: the half pipe on the west side */
    // Henry Nov 25: guard rails around the deck
    // Henry Nov 25: two half pipes joined in the middle; walls (south, middle, north) heights from o.rs, o.rm, o.rn
    for (const [rx, rz, rdeg, kind, o = {}] of e.ramps || []) { const rg = skateRamp(kind, o); if (!rg) continue;
      /* Henry (Dec 12, T107): "The things like the skateboard ramps in particular look very jarring if they're not very accurate." A ramp with
         o.gltf = { asset, lods } shows its Blender model (assets/skate-ramps); the procedural ramp stays as stand-in, for the checks and for walking. */
      const rr = o.gltf ? gltfAsset(o.gltf.asset, rg, o.gltf) : rg;
      rr.position.set(rx, pad, rz); rr.rotation.y = THREE.MathUtils.degToRad(rdeg); g.add(rr); }
  }
