// Outdoor object kind 'entrance' (used by EXTRAS entries with type: 'entrance').
import * as THREE from 'three';

export function entrance(e, g) {   // camp entrance: big CAMP LOHIKAN sign on two posts beside the road, a small guard booth and a red/white gate arm across the road (local x along the road)
    // Henry (Nov 25): e.parts picks what this entry builds, so the gate+sign (on the hill road) and the guard booth (south side of
    // Wallerville Rd by the lake entrance) can sit in different places. Local +x = uphill driving direction, -z = driver's left.
    const parts = e.parts || ['sign', 'booth', 'arm'];
    if (e.parts) return entranceParts(e, g, parts);
    const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }), wd = M(0x5a4634), RW = e.roadW || 6;
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 160; const c2 = cv.getContext('2d'); c2.fillStyle = '#2f4a2c'; c2.fillRect(0, 0, 512, 160); c2.strokeStyle = '#e8d9a8'; c2.lineWidth = 8; c2.strokeRect(8, 8, 496, 144);
    c2.fillStyle = '#f2e6c0'; c2.font = 'bold 64px serif'; c2.textAlign = 'center'; c2.fillText('CAMP LOHIKAN', 256, 92); c2.font = '28px serif'; c2.fillText('Lake Como, PA', 256, 134);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const sm = new THREE.MeshStandardMaterial({ map: tx });
    const sg = new THREE.Group(); sg.position.set(-3, 0, RW / 2 + 2.5); g.add(sg);
    for (const sx of [-1.9, 1.9]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.6, 0.25), wd); p.position.set(sx, 1.3, 0); sg.add(p); }
    const bd = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.15, 0.12), [wd, wd, wd, wd, sm, sm]); bd.position.set(0, 1.9, 0); bd.rotation.y = Math.PI / 2 * 0; sg.add(bd); sg.rotation.y = Math.PI / 2 - 0.5;
    const bth = new THREE.Group(); bth.position.set(4, 0, -(RW / 2 + 1.8)); g.add(bth);
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 2.0), M(0xf1eee6)); body.position.y = 1.2; bth.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 2.4), M(0x3b3b3b)); roof.position.y = 2.5; bth.add(roof);
    for (const [x, z] of [[0, 1.01], [1.11, 0]]) { const w = new THREE.Mesh(new THREE.BoxGeometry(x ? 0.04 : 1.4, 0.8, x ? 1.2 : 0.04), new THREE.MeshStandardMaterial({ color: 0xbfd8e6, transparent: true, opacity: 0.4 })); w.position.set(x, 1.55, z); bth.add(w); }
    const arm = new THREE.Group(); arm.position.set(4.8, 1.0, -(RW / 2 + 0.4)); g.add(arm);
    const pst = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.0, 0.3), M(0x444444)); pst.position.y = -0.5; arm.add(pst);
    for (let k = 0; k < 6; k++) { const seg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, (RW + 0.4) / 6), M(k % 2 ? 0xffffff : 0xd8262b)); seg.position.set(0, 0, (k + 0.5) * (RW + 0.4) / 6); arm.add(seg); }
    return g; }

function entranceParts(e, g, parts) {
    const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }), wd = M(0x5a4634), RW = e.roadW || 6;
    if (parts.includes('arm')) {   // Henry (Nov 25): small ~1 sq ft box on the left edge of the road, arm ~3 ft (0.9 m) up across the road
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.0, 0.32), M(0xd8c33a)); box.position.set(0, 0.5, -(RW / 2 + 0.35)); g.add(box);
      for (let k = 0; k < 6; k++) { const L = RW + 0.2, seg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, L / 6), M(k % 2 ? 0xffffff : 0xd8262b));
        seg.position.set(0, 0.9, -(RW / 2 + 0.2) + (k + 0.5) * L / 6); g.add(seg); }
    }
    if (parts.includes('sign')) {  // Henry (Nov 25): the CAMP LOHIKAN sign is just past the gate, on the left going up the hill
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 160; const c2 = cv.getContext('2d'); c2.fillStyle = '#2f4a2c'; c2.fillRect(0, 0, 512, 160); c2.strokeStyle = '#e8d9a8'; c2.lineWidth = 8; c2.strokeRect(8, 8, 496, 144);
      c2.fillStyle = '#f2e6c0'; c2.font = 'bold 64px serif'; c2.textAlign = 'center'; c2.fillText('CAMP LOHIKAN', 256, 92); c2.font = '28px serif'; c2.fillText('Lake Como, PA', 256, 134);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const sm = new THREE.MeshStandardMaterial({ map: tx });
      const sg = new THREE.Group(); sg.position.set(e.signX ?? 7, 0, -(RW / 2 + 2.5)); sg.rotation.y = Math.PI / 2 - 0.6; g.add(sg);   // board angled to face drivers coming up
      for (const sx of [-1.9, 1.9]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.6, 0.25), wd); p.position.set(sx, 1.3, 0); sg.add(p); }
      const bd = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.15, 0.12), [wd, wd, wd, wd, sm, sm]); bd.position.y = 1.9; sg.add(bd);
    }
    /* Henry (Dec 12, T103): "a lot of high quality pictures of the welcome sign ... i want to work on a detailed 3d model of it". 'stonesign' = the real
       sign in plain shapes (two tapered stone pillars, brick top and lantern on the left one, caps, beam, green board, hedge), sizes from
       assets/welcome-sign/spec.json. It is the stand-in of the Blender asset welcome-sign (extras.js), same frame: front +x, viewer's right -z. */
    if (parts.includes('stonesign')) stoneSign(g, M);
    if (parts.includes('booth')) { // guard booth (origin = booth centre)
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 2.0), M(0xf1eee6)); body.position.y = 1.2; g.add(body);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 2.4), M(0x3b3b3b)); roof.position.y = 2.5; g.add(roof);
      for (const [x, z] of [[0, -1.01], [1.11, 0], [-1.11, 0]]) { const w = new THREE.Mesh(new THREE.BoxGeometry(x ? 0.04 : 1.4, 0.8, x ? 1.2 : 0.04), new THREE.MeshStandardMaterial({ color: 0xbfd8e6, transparent: true, opacity: 0.4 })); w.position.set(x, 1.55, z); g.add(w); }
    }
    return g;
}

function stoneSign(g, M) {
    const stone = M(0x7a6a58), conc = M(0x968e82), brick = M(0xa85248), beam = M(0x9e9280), green = M(0x1e3e38), hedge = M(0x4a5a2c), white = M(0xcdcdc6);
    const add = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; }, box = (a, b, c) => new THREE.BoxGeometry(a, b, c), R2 = Math.SQRT2;
    const taper = (w0, w1, y0, y1, m, z) => add(new THREE.CylinderGeometry(w1 * R2, w0 * R2, y1 - y0, 4, 1, false, Math.PI / 4), m, 0, (y0 + y1) / 2, z);
    for (const [z, top, brk] of [[2.1715, 3.14, true], [-2.1715, 2.425, false]]) {
      add(box(1.1, 0.67, 1.1), conc, 0, -0.215, z); taper(0.5, 0.415, 0.13, brk ? 2.517 : top, stone, z); if (brk) taper(0.398, 0.377, 2.517, top, brick, z);
      add(box(0.81, 0.07, 0.81), conc, 0, top + 0.035, z);
    }
    add(box(0.15, 0.204, 3.63), beam, 0, 2.206, 0);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 158; const c2 = cv.getContext('2d'); c2.fillStyle = '#1e3e38'; c2.fillRect(0, 0, 512, 158); c2.fillStyle = '#cda548'; c2.font = 'bold 60px serif'; c2.textAlign = 'center'; c2.fillText('CAMP LOHIKAN', 256, 62, 470); c2.fillStyle = '#c41e2a'; c2.fillRect(80, 118, 350, 24);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const face = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 });
    add(box(0.05, 0.923, 2.997), [face, green, green, green, green, green], -0.012, 1.5335, -0.022);
    for (const z of [1.32, 0, -1.19]) add(box(0.02, 0.12, 0.02), white, -0.012, 2.05, z);
    add(box(0.4, 1.22, 3.4), stone, 0, 0.1, 0); add(box(0.7, 1.42, 3.8), hedge, 0.6, 0.16, 0.1035);   // a little inside the Blender shapes, so any footing settle.js adds under them stays hidden
    add(new THREE.CylinderGeometry(0.05, 0.07, 0.26, 8), white, 0, 3.33, 2.1715); add(box(0.216, 0.44, 0.216), white, 0, 3.665, 2.1715); add(new THREE.CylinderGeometry(0.05, 0.22, 0.16, 4, 1, false, Math.PI / 4), white, 0, 3.96, 2.1715);
}
