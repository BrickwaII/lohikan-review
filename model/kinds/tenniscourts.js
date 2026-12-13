// Outdoor object kind 'tenniscourts' (used by EXTRAS entries with type: 'tenniscourts').
import * as THREE from 'three';
import { PALETTE, groundMaterial, groundTexture, GROUND_TEX, scaleUV, paintedTexture } from '../core/materials.js';

export function tenniscourts(e, g) {   // tennis complex: green surround, blue courts with white lines and nets, outer chain-link fence + a divider, corner light poles
    const W = e.w, D = e.d, M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
    /* Henry (Dec 5, T040d): better ground textures everywhere. The green surround is the real green acrylic from the 23 Tennis 360 (ground/tennis_green.jpg, 8.3 m per tile). */
    const base = new THREE.Mesh(scaleUV(new THREE.BoxGeometry(W, 1.0, D), W / 8.3, D / 8.3), e.photo ? groundMaterial('tennis_green', { roughness: 0.85 }) : M(0x2f4a33)); base.position.y = -0.05; g.add(base);   // top at +0.45: the north row sits ~0.15 m higher (Henry: back courts looked cut off)
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 240; const c2 = cv.getContext('2d'); c2.fillStyle = '#22406e'; c2.fillRect(0, 0, 512, 240); c2.strokeStyle = '#f4f4f0'; c2.lineWidth = 4;
    const px = 512 / 26, X0 = (26 - 23.77) / 2 * px, Y0 = (12 - 10.97) / 2 * 240 / 12, sx = 23.77 * px, sy = 10.97 * 240 / 12, sing = 1.37 * 240 / 12, svc = 6.4 * px;
    c2.strokeRect(X0, Y0, sx, sy); c2.beginPath(); c2.moveTo(X0, Y0 + sing); c2.lineTo(X0 + sx, Y0 + sing); c2.moveTo(X0, Y0 + sy - sing); c2.lineTo(X0 + sx, Y0 + sy - sing);
    c2.moveTo(256 - svc, Y0 + sing); c2.lineTo(256 - svc, Y0 + sy - sing); c2.moveTo(256 + svc, Y0 + sing); c2.lineTo(256 + svc, Y0 + sy - sing); c2.moveTo(256 - svc, 120); c2.lineTo(256 + svc, 120); c2.stroke();
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const cm = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 });
    /* Henry (Dec 5, T040d): with e.photo the court is painted with the real blue acrylic grain from the 23 Tennis 360 (ground/tennis_blue.jpg).
       The 360 (top-down view under s23) shows the blue ending at the outside edge of the lines (doubles sidelines and baselines), green beyond,
       so the blue plane is exactly 23.77 x 10.97 m. Lines at the regulation positions the 360 matches (alley 1.37 m, service lines 6.40 m
       from the net, centre service line, 10 cm centre marks), 5 cm wide, baselines 10 cm. Colours: the 360's hue, brightened ~1.45x
       (it was taken in dim evening light) to the model's old court brightness. Blue/green is the ~2015+ look (T001f: red/green until ~2013-15). */
    const CL = 23.77, CW = 10.97, PPM = 2048 / CL;
    /* Henry (Dec 6, T043): "Tennis use the new colors, but we can have a setting to show an older version maybe." The court drawing is shared by the
       blue (default) and the old green court (2010 year button, see the end of this function); only the paint differs. */
    const drawCourt = (paint, name) => (g, w, h) => {
      g.fillStyle = paint(name, PPM); g.fillRect(0, 0, w, h); g.fillStyle = '#e8eae6'; const L = (x0, y0, x1, y1) => g.fillRect(x0 * PPM, y0 * PPM, (x1 - x0) * PPM, (y1 - y0) * PPM);
      const lw = 0.05, bw = 0.10, al = 1.37, sv = 6.40;
      L(0, 0, bw, CW); L(CL - bw, 0, CL, CW);                       // baselines
      L(0, 0, CL, lw); L(0, CW - lw, CL, CW);                       // doubles sidelines
      L(0, al, CL, al + lw); L(0, CW - al - lw, CL, CW - al);       // singles sidelines
      L(CL / 2 - sv - lw / 2, al, CL / 2 - sv + lw / 2, CW - al); L(CL / 2 + sv - lw / 2, al, CL / 2 + sv + lw / 2, CW - al);   // service lines
      L(CL / 2 - sv, CW / 2 - lw / 2, CL / 2 + sv, CW / 2 + lw / 2);   // centre service line
      L(bw, CW / 2 - lw / 2, bw + 0.10, CW / 2 + lw / 2); L(CL - bw - 0.10, CW / 2 - lw / 2, CL - bw, CW / 2 + lw / 2); };   // centre marks
    const ptx = e.photo ? paintedTexture('tennis', 2048, Math.round(CW * PPM), ['tennis_blue'], (g, w, h, paint) => drawCourt(paint, 'tennis_blue')(g, w, h)) : null;
    const pcm = ptx ? new THREE.MeshStandardMaterial({ map: ptx, roughness: 0.8 }) : null;
    const netM = new THREE.MeshStandardMaterial({ color: 0x111111, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
    const courtMeshes = [];
    for (const [x, z, rot] of e.courts || []) { const cg = new THREE.Group(); cg.position.set(x, 0.46, z); cg.rotation.y = THREE.MathUtils.degToRad(rot);
      const c = pcm ? new THREE.Mesh(new THREE.PlaneGeometry(CL, CW), pcm) : new THREE.Mesh(new THREE.PlaneGeometry(26, 12), cm); c.rotation.x = -Math.PI / 2; cg.add(c); courtMeshes.push(c);
      const net = new THREE.Mesh(new THREE.PlaneGeometry(12.8, 0.95), netM); net.rotation.y = Math.PI / 2; net.position.y = 0.48; cg.add(net);
      for (const sz of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.07, 6), M(0x222222)); p.position.set(0, 0.53, sz * 6.4); cg.add(p); }
      g.add(cg); }
    const fence = new THREE.MeshStandardMaterial({ color: 0x5a6266, metalness: 0.4, roughness: 0.6, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
    const runs = [[0, -D / 2, W, 0], [0, D / 2, W, 0], [-W / 2, 0, D, Math.PI / 2], [W / 2, 0, D, Math.PI / 2]]; if (e.divider !== undefined) runs.push([0, e.divider, W, 0]);
    /* Photo 2f86d4647a (2015) / 1f091d12d7 (2001) / 23 Tennis 360: full-height chain-link fences also run between individual courts. e.cross = [[x, z0, z1], ...] (local metres) */
    for (const [cx, z0, z1] of e.cross || []) runs.push([cx, (z0 + z1) / 2, Math.abs(z1 - z0), Math.PI / 2]);
    for (const [fx, fz, fw, rot] of runs) { const f = new THREE.Mesh(new THREE.PlaneGeometry(fw, 3.0), fence); f.position.set(fx, 1.6, fz); f.rotation.y = rot; g.add(f);
      const n = Math.round(fw / 3); for (let k = 0; k <= n; k++) { const t = -fw / 2 + fw * k / n, fp = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.1, 6), M(0x4a5054)); fp.position.set(rot ? fx : fx + t, 1.55, rot ? fz + t : fz); g.add(fp); } }
    if (!e.lights) for (const [lx, lz] of [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]]) { const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 9, 8), M(0x8c949a)); lp.position.set(lx, 4.5, lz); g.add(lp);
      const hd = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.3), M(0xd8dadb)); hd.position.set(lx, 9.0, lz); g.add(hd); }
    /* Photos 3d93f9ef53 (2012), 2f86d4647a (2015), f7ad9ef805 (2014) / 23 Tennis 360: the light poles stand along the fences and inside the complex
       (not at the corners), each with a crossbar carrying TWO lamp heads aimed into the courts. e.lights = [[x, z], ...] (local metres). */
    for (const [lx, lz] of e.lights || []) { const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 10, 8), M(PALETTE.steel)); lp.position.set(lx, 5.45, lz); g.add(lp);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.08), M(PALETTE.steel)); bar.position.set(lx, 10.3, lz); g.add(bar);
      const aim = lz > 0 ? -1 : 1;   // lamps face the middle of the complex
      for (const sx of [-0.8, 0.8]) { const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.2, 0.4, 10), M(PALETTE.concrete)); hd.position.set(lx + sx, 10.35, lz + aim * 0.12); hd.rotation.x = aim * 1.1; g.add(hd); } }
      /* Henry (Dec 6, T043): "Tennis use the new colors, but we can have a setting to show an older version maybe." Blue courts on green stay the
       default (2015 and 2019 year buttons). The viewer's 2010 year button (it already switches the aerial photo) also shows the older surface the
       2001-2012 photos show (T001f): green play areas on a red/brick surround, same lines. Built only the first time 2010 is picked. The real
       change year is unknown (about 2013-15, question tennis-resurface-year), so 2015 shows blue. The viewer sends 'campyear' events. */
    if (e.photo && typeof window !== 'undefined') {
      let old = null; const blue = { base: base.material, court: pcm };
      const setEra = y => { const red = String(y) === '2010';
        if (red && !old) { const rt = groundTexture('court_red').clone(); rt.wrapS = rt.wrapT = THREE.RepeatWrapping; rt.repeat.set(8.3 / GROUND_TEX.court_red.tile, 8.3 / GROUND_TEX.court_red.tile);   // base UVs are in 8.3 m units
          old = { base: new THREE.MeshStandardMaterial({ map: rt, color: 0xb8867a, roughness: 0.85 }),   // court_red (basketball terracotta grain) darkened to brick red
                  court: new THREE.MeshStandardMaterial({ map: paintedTexture('tennis_old', 2048, Math.round(CW * PPM), ['tennis_green'], (g, w, h, paint) => drawCourt(paint, 'tennis_green')(g, w, h)), roughness: 0.8 }) }; }
        const m = red ? old : blue; base.material = m.base; for (const c of courtMeshes) c.material = m.court; };
      /* Henry (Dec 5): quality first (T042b): these meshes change material with the year buttons, so the static batcher (core/batch.js) leaves them alone */
      base.userData.noMerge = true; for (const c of courtMeshes) c.userData.noMerge = true;
      window.addEventListener('campyear', ev => setEra(ev.detail));
      if (window.__campYear) setEra(window.__campYear);
    }
}
