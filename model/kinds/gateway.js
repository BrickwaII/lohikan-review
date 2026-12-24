// Outdoor object kind 'gateway' (used by EXTRAS entries with type: 'gateway').
import * as THREE from 'three';

export function gateway(e, g) {   // timber gateway: two posts, crossbeam, hanging name board, split-rail fence either side (local x along the fence)
    /* T178 (Ghost IMG_8269 + photo Oct 3 2026 4:38 PM, 2019 LiDAR): e.span = distance between the posts, e.h = top of the beam, e.board = [w, h] of the name board, e.post = post thickness; e.fence: [0, 0] = no stubs (the roadside fences are their own entries). Defaults as before. */
    const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 }), wd = M(0x5a4634), span = e.span || 3.2, ph = e.h || 3.4, pw = e.post || 0.22, [bw, bh] = e.board || [1.9, 0.48];
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pw), wd); p.position.set(sx * span / 2, ph / 2, 0); g.add(p); }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(span + 1.0, pw, pw), wd); beam.position.set(0, ph - pw / 2, 0); g.add(beam);
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c2 = cv.getContext('2d'); c2.fillStyle = '#3b2f26'; c2.fillRect(0, 0, 256, 64); c2.fillStyle = '#e8e2d2'; { let px = 34; do c2.font = `bold ${px}px Georgia, serif`; while (c2.measureText(e.text || '').width > 236 && --px > 12); }   /* T178: the name was cut off at both ends ("R GIRLS HIL"): shrink it to fit */
     c2.textAlign = 'center'; c2.fillText(e.text || '', 128, 44);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.06), [wd, wd, wd, wd, new THREE.MeshStandardMaterial({ map: tx }), new THREE.MeshStandardMaterial({ map: tx })]); board.position.set(0, ph - pw - 0.18 - bh / 2, 0); g.add(board);
    /* Henry (Dec 10, physics check): the name board hung in mid-air under the beam; two short hangers now tie it to the beam. */
    for (const sx of [-bw * 0.37, bw * 0.37]) { const hg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.04), wd); hg.position.set(sx, ph - pw - 0.08, 0); g.add(hg); }
    for (const sx of [-1, 1]) { const run = (e.fence || [8, 8])[sx < 0 ? 0 : 1], x0 = sx * span / 2; if (!run) continue;
      for (let d = 0; d <= run + 0.01; d += 2.4) { const fp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 0.14), wd); fp.position.set(x0 + sx * d, 0.57, 0); g.add(fp); }
      for (const y of [0.45, 0.95]) { const r = new THREE.Mesh(new THREE.BoxGeometry(run, 0.09, 0.09), wd); r.position.set(x0 + sx * run / 2, y, 0); g.add(r); } }
  }
