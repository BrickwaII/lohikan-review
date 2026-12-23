// Outdoor object kind 'courts' (used by EXTRAS entries with type: 'courts').
import * as THREE from 'three';
import { groundMaterial, scaleUV, paintedTexture } from '../core/materials.js';
import { chainLink } from '../core/chainlink.js';
import { skateRamp } from './skateramps.js';
import { gltfAsset } from './gltf.js';

export function courts(e, g) {   // outdoor basketball courts (colours from the 14 Basketball 360): terracotta surround and keys, sage-green green playing surfaces, white lines, hoops at both ends, chain-link fence
    const W = e.w, D = e.d, n = e.n || 3, pad = e.pad || 0.15, M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
    /* Henry (Dec 5, T040d): better ground textures everywhere. e.photo: terracotta surround = real acrylic from the 14 Basketball 360 (ground/court_red.jpg, 1.8 m per tile) */
    const base = new THREE.Mesh(scaleUV(new THREE.BoxGeometry(W, pad + 1, D), W / 1.8, D / 1.8), e.photo ? groundMaterial('court_red', { roughness: 0.85 }) : M(e.surround || 0xc0735f)); base.position.y = pad / 2 - 0.5; g.add(base);
    const cw = W / n; let pw = Math.min(15, cw - 2.4), pl = Math.min(28, D - 2.4);
    /* Henry (Dec 5, T040d): the top-down view under the 14 Basketball 360 measures the court against its 6 ft centre circle: 12 ft key,
       free-throw semicircle and 19 ft 9 in three-point arc meeting at the same point, and that point is 5.2 m from the half-court line, so
       the court is 84 ft (25.6 m) long, a high-school court (50 ft = 15.24 m wide). Hoops: post just behind the baseline, rim 1.575 m inside it
       (the 360 shows the posts behind the baselines), so the lines centre on the rims. */
    if (e.photo) { pw = Math.min(15.24, cw - 2.4); pl = Math.min(25.6, D - 2.4); }
    if (e.lanes) { const lc = document.createElement('canvas'); lc.width = 1024; lc.height = Math.round(1024 * D / W); const l2 = lc.getContext('2d'); const sx = lc.width / W;   /* 37 Skate Park 360: red lane arcs wrapping around each court on the green surround */
      l2.clearRect(0, 0, lc.width, lc.height); l2.strokeStyle = '#c0605a'; l2.lineWidth = 2.2 * sx;
      for (let i = 0; i < n; i++) { const cx = (cw * (i + 0.5)) * sx, cy = lc.height / 2; for (const sg of [-1, 1]) { l2.beginPath(); l2.ellipse(cx, cy + sg * (pl / 2 - 3) * sx, (pw / 2 + 0.6) * sx, 6.5 * sx, 0, sg < 0 ? Math.PI : 0, sg < 0 ? 2 * Math.PI : Math.PI); l2.stroke(); } }
      l2.strokeStyle = '#ffffff'; l2.lineWidth = 0.12 * sx; for (let i = 0; i < n; i++) { const cx = (cw * (i + 0.5)) * sx, cy = lc.height / 2; for (const sg of [-1, 1]) { l2.beginPath(); l2.ellipse(cx, cy + sg * (pl / 2 - 3) * sx, (pw / 2 + 1.7) * sx, 7.6 * sx, 0, sg < 0 ? Math.PI : 0, sg < 0 ? 2 * Math.PI : Math.PI); l2.stroke(); } }
      const lt = new THREE.CanvasTexture(lc); lt.colorSpace = THREE.SRGBColorSpace; const lp = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: lt, transparent: true, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -1 })); lp.rotation.x = -Math.PI / 2; lp.position.y = pad + 0.005; g.add(lp); }
    const lines = document.createElement('canvas'); lines.width = 256; lines.height = 480; const x = lines.getContext('2d');
    x.fillStyle = '#6f8f6c'; x.fillRect(0, 0, 256, 480); x.strokeStyle = '#f4f4f0'; x.lineWidth = 4; x.strokeRect(4, 4, 248, 472); x.beginPath(); x.moveTo(4, 240); x.lineTo(252, 240); x.stroke();
    x.beginPath(); x.arc(128, 240, 30, 0, 7); x.stroke(); for (const [yy, sg] of [[4, 1], [476, -1]]) { x.fillStyle = '#c0735f'; x.fillRect(98, yy, 60, sg * 97); x.strokeRect(98, Math.min(yy, yy + sg * 97), 60, 97); x.beginPath(); x.arc(128, yy + sg * 97, 30, 0, 7); x.stroke(); x.beginPath(); x.arc(128, yy + sg * 26, 112, sg > 0 ? 0 : Math.PI, sg > 0 ? Math.PI : 2 * Math.PI); x.stroke(); }
    const t0 = new THREE.CanvasTexture(lines); t0.colorSpace = THREE.SRGBColorSpace;
    /* Henry (Dec 5, T040d): e.photo: the court painted with the real green and terracotta acrylic grain from the 14 Basketball 360 (ground/court_green.jpg,
       court_red.jpg): terracotta keys, free-throw semicircles (toward mid-court) and centre circle as in the 360; white lines 5 cm wide at high-school positions. */
    const PPM = 1024 / pw, t = e.photo ? paintedTexture(`bball:${pw}:${pl}`, 1024, Math.round(pl * PPM), ['court_green', 'court_red'], (g, w, h, paint) => {
      const P = v => v * PPM, cx = w / 2; g.fillStyle = paint('court_green', PPM); g.fillRect(0, 0, w, h);
      const kw = 3.66, kl = 5.79, rr = 1.83, r3 = 6.02, hb = 1.575, lw = 0.05;
      g.fillStyle = paint('court_red', PPM); g.beginPath(); g.arc(cx, h / 2, P(rr), 0, 2 * Math.PI); g.fill();
      for (const [y0, sg] of [[0, 1], [h, -1]]) { g.fillRect(cx - P(kw / 2), Math.min(y0, y0 + sg * P(kl)), P(kw), P(kl)); g.beginPath(); g.arc(cx, y0 + sg * P(kl), P(rr), sg > 0 ? 0 : Math.PI, sg > 0 ? Math.PI : 2 * Math.PI); g.fill(); }
      g.strokeStyle = '#efebe2'; g.lineWidth = P(lw); const S = (f) => { g.beginPath(); f(); g.stroke(); };
      S(() => g.rect(P(lw / 2), P(lw / 2), w - P(lw), h - P(lw))); S(() => { g.moveTo(0, h / 2); g.lineTo(w, h / 2); }); S(() => g.arc(cx, h / 2, P(rr - lw / 2), 0, 2 * Math.PI));
      for (const [y0, sg] of [[0, 1], [h, -1]]) { const yb = y0 + sg * P(hb), yf = y0 + sg * P(kl - lw / 2);
        S(() => g.rect(cx - P(kw / 2 - lw / 2), Math.min(y0, yf), P(kw - lw), Math.abs(yf - y0)));
        S(() => g.arc(cx, yf, P(rr - lw / 2), sg > 0 ? 0 : Math.PI, sg > 0 ? Math.PI : 2 * Math.PI));
        S(() => { g.moveTo(cx - P(r3), y0); g.lineTo(cx - P(r3), yb); g.arc(cx, yb, P(r3), sg > 0 ? Math.PI : Math.PI, sg > 0 ? 0 : 2 * Math.PI, sg > 0); g.lineTo(cx + P(r3), y0); }); } }) : t0;
    for (let i = 0; i < n; i++) { const cx = -W / 2 + cw * (i + 0.5);
      const c = new THREE.Mesh(new THREE.PlaneGeometry(pw, pl), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); c.rotation.x = -Math.PI / 2; c.position.set(cx, pad + 0.01, 0); g.add(c);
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
    chainLink(g, [...north, [-W / 2, D / 2, W / 2, D / 2], [-W / 2, -D / 2, -W / 2, D / 2], [W / 2, -D / 2, W / 2, D / 2]], { h: 3.05, y0: pad, base: 0, style: e.fence || 'galvanized', mid: true });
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
