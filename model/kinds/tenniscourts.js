// Outdoor object kind 'tenniscourts' (used by EXTRAS entries with type: 'tenniscourts').
import * as THREE from 'three';
import { PALETTE, groundMaterial, groundTexture, GROUND_TEX, scaleUV, paintedTexture } from '../core/materials.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { chainLink } from '../core/chainlink.js';
import { gltfAsset } from './gltf.js';

/* T196: one mesh per colour (and per ground / off-ground part), so the ~150 posts and rails are a few draw calls. The posts stand on the court slab (which has its own footing), so none of them is a ground part */
export function mergeByMaterial(src) {
  const out = new THREE.Group(), by = new Map(); src.updateMatrixWorld(true);
  src.traverse(m => { if (!m.isMesh) return; const t = m.material, k = [t.color?.getHex(), t.opacity, !!t.alphaMap, m.geometry.type === 'PlaneGeometry', !!m.userData.offGround].join(); if (!by.has(k)) by.set(k, { mat: t, off: m.userData.offGround, geos: [] });
    const q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); by.get(k).geos.push(q.applyMatrix4(m.matrixWorld)); });
  for (const { mat, off, geos } of by.values()) { const m = new THREE.Mesh(mergeGeometries(geos, false), mat); if (off) m.userData.offGround = true; out.add(m); }
  return out;
}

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
    /* T196 (Henry Dec 23: Blender first; 360 s23, IMG_8276 Oct 2026): the nets (sagging black mesh, white headband and centre strap, dark posts) and the twin floodlights are
       one Blender file for the whole complex (assets/sports-gear, piece 'tennis', built from e.courts and e.lights of this entry: rerun its build.sh after moving one).
       The plain nets and poles below are the stand-in: seen from far away, or if the file cannot load. */
    const courtMeshes = [], netGeos = [], postGeos = [], gear = new THREE.Group();
    for (const [x, z, rot] of e.courts || []) { const cg = new THREE.Group(); cg.position.set(x, 0.46, z); cg.rotation.y = THREE.MathUtils.degToRad(rot);
      const c = pcm ? new THREE.Mesh(new THREE.PlaneGeometry(CL, CW), pcm) : new THREE.Mesh(new THREE.PlaneGeometry(26, 12), cm); c.rotation.x = -Math.PI / 2; cg.add(c); courtMeshes.push(c);
      netGeos.push(new THREE.PlaneGeometry(12.8, 0.95).rotateY(Math.PI / 2 + cg.rotation.y).translate(x, 0.94, z));
      for (const sz of [-1, 1]) postGeos.push(new THREE.CylinderGeometry(0.04, 0.04, 1.07, 6).translate(0, 0.53, sz * 6.4).rotateY(cg.rotation.y).translate(x, 0.46, z));
      g.add(cg); }
    const runs = [[0, -D / 2, W, 0], [0, D / 2, W, 0], [-W / 2, 0, D, Math.PI / 2], [W / 2, 0, D, Math.PI / 2]]; if (e.divider !== undefined) runs.push([0, e.divider, W, 0]);
    /* Photo 2f86d4647a (2015) / 1f091d12d7 (2001) / 23 Tennis 360: full-height chain-link fences also run between individual courts. e.cross = [[x, z0, z1], ...] (local metres) */
    for (const [cx, z0, z1] of e.cross || []) runs.push([cx, (z0 + z1) / 2, Math.abs(z1 - z0), Math.PI / 2]);
    /* 360 s23 + IMG_8276 (Oct 2026): real chain-link you see the courts through (was a flat grey sheet): galvanized posts every 3 m, a top rail and a rail half way up.
       Height 3.05 m (10 ft) above the courts: 2019 LiDAR, fence tops 3.0-3.15 m. */
    const FY = 0.45, FH = 3.05, fenceG = new THREE.Group(), lines = [];
    for (const [fx, fz, fw, rot] of runs) { if (rot) { lines.push([fx, fz - fw / 2, fx, fz + fw / 2]); continue; }
      /* 360 s23: every back court has its own gate in the middle fence. e.gates = [x, ...] on the divider (local metres): taller posts with ball caps, a 2.05 m door, mesh above it. */
      let x0 = fx - fw / 2; const gs = fz === e.divider ? [...(e.gates || [])].sort((p, q) => p - q) : [];
      for (const gx of gs) { lines.push([x0, fz, gx - 0.55, fz]); x0 = gx + 0.55; }
      lines.push([x0, fz, fx + fw / 2, fz]); }
    chainLink(fenceG, lines, { h: FH, y0: FY, base: FY - 0.1, style: 'galvanized', spacing: 3.0, mid: true, postR: 0.035 });
    for (const gx of e.gates || []) { const z = e.divider;
      chainLink(fenceG, [[gx - 0.55, z, gx + 0.55, z]], { h: FH - 2.12, y0: FY + 2.12, style: 'galvanized', spacing: 1.1, postR: 0.02 });   // mesh above the door
      chainLink(fenceG, [[gx - 0.46, z, gx + 0.46, z]], { h: 2.0, y0: FY + 0.05, style: 'galvanized', spacing: 0.92, postR: 0.02, mid: true });   // the door
      const pg = []; for (const s of [-0.55, 0.55]) pg.push(new THREE.CylinderGeometry(0.05, 0.05, FH + 0.22, 10).translate(gx + s, FY - 0.1 + (FH + 0.22) / 2, z), new THREE.SphereGeometry(0.065, 10, 6).translate(gx + s, FY + FH + 0.15, z));
      pg.push(new THREE.BoxGeometry(0.92, 0.035, 0.035).translate(gx, FY + 0.07, z), new THREE.BoxGeometry(0.05, 0.14, 0.1).translate(gx + 0.48, FY + 1.05, z));   // door sill bar, latch
      fenceG.add(new THREE.Mesh(mergeGeometries(pg.map(p => p.toNonIndexed()), false), new THREE.MeshStandardMaterial({ color: PALETTE.fence.galvanizedPost, roughness: 0.5, metalness: 0.3 }))); }
    g.add(mergeByMaterial(fenceG));
    if (!e.lights) for (const [lx, lz] of [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]]) { const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 9, 8), M(0x8c949a)); lp.position.set(lx, 4.5, lz); g.add(lp);
      const hd = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.3), M(0xd8dadb)); hd.position.set(lx, 9.0, lz); g.add(hd); }
    /* Photos 3d93f9ef53 (2012), 2f86d4647a (2015), f7ad9ef805 (2014) / 23 Tennis 360: the light poles stand along the fences and inside the complex
       (not at the corners), each with a crossbar carrying TWO lamp heads aimed into the courts. e.lights = [[x, z], ...] (local metres). */
    for (const [lx, lz] of e.lights || []) { const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 10, 8), M(PALETTE.steel)); lp.position.set(lx, 5.45, lz); gear.add(lp);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.08), M(PALETTE.steel)); bar.position.set(lx, 10.3, lz); gear.add(bar);
      const aim = lz > 0 ? -1 : 1;   // lamps face the middle of the complex
      for (const sx of [-0.8, 0.8]) { const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.2, 0.4, 10), M(PALETTE.concrete)); hd.position.set(lx + sx, 10.35, lz + aim * 0.12); hd.rotation.x = aim * 1.1; gear.add(hd); } }
    if (netGeos.length) { gear.add(new THREE.Mesh(mergeGeometries(netGeos, false), netM), new THREE.Mesh(mergeGeometries(postGeos, false), M(0x222222)));
      gear.updateMatrixWorld(true); g.add(e.gear ? gltfAsset('sports-gear', mergeByMaterial(gear), e.gear) : gear); }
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
