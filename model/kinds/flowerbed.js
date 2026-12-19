// Outdoor object kind 'flowerbed' (EXTRAS type: 'flowerbed'): a round or oval planted bed edged with a ring of fieldstones.
/* T115j (Dec 16; Henry Dec 12: "i want it to look like you are walking through the real camp"): real 360 s31 shows two beds either side of
   the Infirmary's centre door: a ring of grey-brown fieldstones laid on the concrete, dark mulch, and one dense mass of leafy perennials
   ~1.0-1.4 m high covered on top with white daisies. Local frame: e.rx = half length along local x, e.rz = half depth along local z
   (an ellipse), e.h = top of the plants above the ground (with the flowers), e.flowers = flower colour ('white' | 'pink'; none by default since Henry Dec 19).
   The plants are three strongly overlapping squashed domes (one mesh per lobe, cheap); flowers are drawn into their canvas texture,
   thicker on top. Stones: one InstancedMesh. Everything stands on y = 0; the mulch disc is sunk 0.1 m so a sloping ground leaves no gap. */
import * as THREE from 'three';
import { PALETTE } from '../core/materials.js';

function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9 >>> 0) / 4294967296); }

function plantTex(flower, r) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#2f4a1f'; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) { const v = r(); c.fillStyle = v < 0.5 ? '#3d5e27' : (v < 0.8 ? '#263d18' : '#4f7331'); c.fillRect(r() * 256, r() * 256, 3 + r() * 5, 2 + r() * 4); }   // leaves
  // sphere UVs: v = 1 at the top; daisies thick over the top ~third, fewer down the sides
  if (flower) for (let i = 0; i < 2600; i++) { const y = Math.pow(r(), 1.5) * 150; c.fillStyle = flower; c.beginPath(); c.arc(r() * 256, y, 1.8 + r() * 2.0, 0, 7); c.fill();
    if (r() < 0.5) { c.fillStyle = '#d9b13a'; c.fillRect(r() * 256, y, 1, 1); } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export function flowerbed(e, g) {
  const RX = e.rx ?? 1.5, RZ = e.rz ?? 1.2, H = e.h ?? 1.1, r = rng(Math.round((e.map?.[0] || 0) * 10) * 7919 + Math.round((e.map?.[1] || 0) * 10));
  /* Henry (Dec 19, map note at the Infirmary): "remove the white/snow from the bushes". The white daisy dots read as snow, so a bed is
     plain green leaves by default; e.flowers 'white' or 'pink' still draws flowers if Henry wants them somewhere. */
  const flower = e.flowers === 'pink' ? '#e9a7c4' : (e.flowers === 'white' ? '#f4f3ee' : null);
  // mulch: flat elliptic disc 0.12 m over the ground, 0.1 m below it
  const mulch = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.22, 40), new THREE.MeshStandardMaterial({ color: 0x3b2d22, roughness: 1 }));
  mulch.scale.set(RX - 0.1, 1, RZ - 0.1); mulch.position.y = 0.01; mulch.receiveShadow = true; g.add(mulch);
  // fieldstone edging: flattened rocks round the ellipse, touching
  const per = Math.PI * (3 * (RX + RZ) - Math.sqrt((3 * RX + RZ) * (RX + 3 * RZ))), n = Math.max(8, Math.round(per / 0.32));
  const sGeo = new THREE.IcosahedronGeometry(0.2, 0); sGeo.translate(0, 0.2, 0);
  const stones = new THREE.InstancedMesh(sGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, flatShading: true }), n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
  const tones = [PALETTE.stone.dry, PALETTE.stone.dryDark, PALETTE.stone.dryLight, 0x8a7a68];
  for (let i = 0; i < n; i++) { const a = (i + r() * 0.3) / n * Math.PI * 2;
    p.set(Math.cos(a) * RX, -0.02, Math.sin(a) * RZ); q.setFromEuler(new THREE.Euler(0, r() * 6.28, 0));
    s.set(0.75 + r() * 0.5, 0.35 + r() * 0.25, 0.65 + r() * 0.4); m.compose(p, q, s); stones.setMatrixAt(i, m);
    stones.setColorAt(i, col.set(tones[Math.floor(r() * tones.length)])); }
  stones.castShadow = stones.receiveShadow = true; g.add(stones);
  // the plant mass: 3-5 overlapping lobes inside the stones, tops at ~H
  const mat = new THREE.MeshStandardMaterial({ map: plantTex(flower, r), roughness: 0.9 });
  const lobes = 3, ax = Math.max(0.5, (RX - 0.25) * 0.62);   // three strongly overlapping domes read as one mound (s31)
  for (let k = 0; k < lobes; k++) {
    const cx = ((k / (lobes - 1)) * 2 - 1) * (RX - 0.25 - ax), hz = Math.sqrt(Math.max(0.15, 1 - (Math.abs(cx) / RX) ** 2));
    const az = (RZ - 0.25) * hz, hh = (H - 0.12) * (0.85 + 0.15 * hz) * (0.94 + r() * 0.08);
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat);   // dome: bottom on the mulch
    lobe.scale.set(ax, hh, az); lobe.position.set(cx, 0.12, 0); lobe.castShadow = lobe.receiveShadow = true; g.add(lobe);
  }
  return g;
}
