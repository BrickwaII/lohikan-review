// Shared kit for the Sports Center + Circus: materials, canvas textures, wall helpers (quad, holedWall), groups ext/inn/root.
// Everything here was the top of buildSportsCenter; each part file receives these through the kit object.
import * as THREE from 'three';
import { sidingTexture, STANDARD_SIDING } from '../../core/materials.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { SC } from './data.js';

function canvasTex(renderer, w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  if (renderer) t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }

export function makeKit(renderer, opts = {}) {
  const S = SC, root = new THREE.Group(); root.name = 'SportsCenter';
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mat = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, side: THREE.DoubleSide, ...o });
  const T = (w, h, d, rx, ry) => canvasTex(renderer, w, h, d, rx, ry);

  // ---------- textures ----------
  /* Henry: same dark brown board siding as every other camp building (shared texture from core/materials.js; one tile = SIDING_TILE m) */
  const siding = sidingTexture(STANDARD_SIDING);
  const roofTex = (base, dark) => T(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) { g.fillStyle = dark; g.fillRect(0, y, w, 2); for (let x = (y / 16 % 2) * 16; x < w; x += 32) g.fillRect(x, y, 2, 16); }
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.08})`; g.fillRect(rnd() * w, rnd() * h, 6, 3); } }, 1, 1);
  const greyRoof = roofTex('#5f6265', '#4f5255'), greenRoof = roofTex('#40594a', '#33483c');
  /* Henry (Dec 11, T084): star size and density from the circus 360 s07 (south wall, ~200 px/m crop): stars ~0.12-0.25 m tip to tip, about 5-6 % of the wall
     (was 110 stars of 0.08-0.18 m = ~2 %, so the model's walls read as sparse dots). One tile = 5 m. Own random sequence; the shared one is advanced exactly
     as before so the textures made after this one (floor, wood boards) don't change. */
  /* Henry (Dec 23, T155): stars counted again on the flattened star walls of s07: three stencil sizes (tips ~0.25, 0.15 and 0.06 m) on a darker navy. The list is the same
     as assets/circus-nave (spec.json stars.low), so the door leaves line up with the Blender walls. The shared random sequence is advanced exactly as before. */
  const starWall = T(512, 512, (g, w, h) => { g.fillStyle = '#184a86'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 330; i++) rnd();
    let ss = 2026; const r2 = () => (ss = (ss * 16807) % 2147483647) / 2147483647, NG = 15, SZ = [[0.14, 0.115, 0.14], [0.68, 0.066, 0.092], [1, 0.028, 0.04]];
    g.fillStyle = '#faf6e4'; for (let i = 0; i < NG * NG; i++) { const x = ((i % NG) + 0.1 + 0.8 * r2()) * w / NG, y = (Math.floor(i / NG) + 0.1 + 0.8 * r2()) * h / NG, q = r2(), z = SZ.find(e => q <= e[0]), r = (z[1] + (z[2] - z[1]) * r2()) / 5 * w, t = (r2() - 0.5) * 0.9;
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) if (Math.abs(x + dx - w / 2) < w / 2 + r && Math.abs(y + dy - h / 2) < h / 2 + r) { g.save(); g.translate(x + dx, y + dy); g.rotate(t); star(g, 0, 0, r); g.restore(); } } }, 1, 1);
  const clere = T(256, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(236,240,242,0.42)'; for (const [y0, y1] of [[0, h * 0.46], [h * 0.54, h]]) g.fillRect(0, y0, w, y1 - y0);
    g.fillStyle = '#e9eef2'; for (let x = 0; x <= w; x += w / 6) g.fillRect(x - 3, 0, 6, h); g.fillRect(0, 0, w, 5); g.fillRect(0, h - 5, w, 5); g.fillStyle = '#1f3f8c'; g.fillRect(0, h * 0.46, w, h * 0.08); }, 1, 1);   /* Henry: two rows of see-through windows */
  /* Henry (Dec 15, T117d: "as realistic as possible"): circus 360 s07 (clean, T117): the window panes read bright, near-white daylight (mean ~156 grey,
     neutral) with clear white frames, the model's were a faint blue tint (128,143,156). Panes now a neutral pale white at 0.42 (was blue at 0.22), still
     see-through as locked (outside / Sports Center visible through them), frame bars a little wider (6 px of a 6-pane bay tile, was 4). */
  /* T117d: the outside face of the long-wall window bands keeps the old faint blue glass (seen from outside, glass reads darker than from inside) */
  const clereExt = T(256, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(205,226,240,0.22)'; for (const [y0, y1] of [[0, h * 0.46], [h * 0.54, h]]) g.fillRect(0, y0, w, y1 - y0);
    g.fillStyle = '#e9eef2'; for (let x = 0; x <= w; x += w / 6) g.fillRect(x - 2, 0, 4, h); g.fillRect(0, 0, w, 4); g.fillRect(0, h - 4, w, 4); g.fillStyle = '#1f3f8c'; g.fillRect(0, h * 0.46, w, h * 0.08); }, 1, 1);
  const clereOut = T(256, 64, (g, w, h) => { g.fillStyle = '#2b3138'; g.fillRect(0, 0, w, h); g.fillStyle = '#6f8597'; for (let x = 0; x < w; x += w / 6) { g.fillRect(x + 4, 4, w / 6 - 8, h / 2 - 6); g.fillRect(x + 4, h / 2 + 2, w / 6 - 8, h / 2 - 6); } }, 1, 1);
  /* Henry (Dec 15, T117d): polished concrete from the circus 360 s07 (clean, T117) and the Blender match scene (Concrete034 look): the bare floor's mean
     colour already matches (s07 north floor 150,145,138 vs model 145,139,132) but the real slab is cloudy: large soft darker and lighter patches,
     trowel swirls and fine aggregate (std ~12 grey levels vs the model's 3). Same base colour and the same saw-cut joints every 4 m; own random sequence,
     and the shared one is advanced exactly as the old floor did (24000 calls) so the wood-board texture made after it doesn't change. */
  const floorTex = T(1024, 1024, (g, w, h) => { g.fillStyle = '#a6a29c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 24000; i++) rnd();
    let fs = 1508; const r3 = () => (fs = (fs * 16807) % 2147483647) / 2147483647;
    const blot = (x, y, r, rgb, a) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r); } };
    for (let i = 0; i < 90; i++) blot(r3() * w, r3() * h, 60 + r3() * 170, r3() < 0.5 ? '96,92,86' : '200,196,188', 0.10 + r3() * 0.12);   // cloudy patches (tile = 8 m)
    for (let i = 0; i < 260; i++) blot(r3() * w, r3() * h, 10 + r3() * 40, r3() < 0.6 ? '110,104,96' : '190,186,178', 0.06 + r3() * 0.10);  // smaller mottles
    g.lineWidth = 1.5; for (let i = 0; i < 70; i++) { const x = r3() * w, y = r3() * h, rr = 20 + r3() * 60; g.strokeStyle = `rgba(${r3() < 0.5 ? '120,116,108' : '185,181,172'},0.10)`; g.beginPath(); g.arc(x, y, rr, r3() * 6, r3() * 6 + 2.5); g.stroke(); }   // trowel swirls
    for (let i = 0; i < 9000; i++) { const v = 95 + r3() * 110 | 0; g.fillStyle = `rgba(${v},${v - 3},${v - 8},0.35)`; g.fillRect(r3() * w, r3() * h, 1.5, 1.5); }   // fine aggregate
    g.strokeStyle = 'rgba(60,58,55,.5)'; g.lineWidth = 2; for (let x = 0; x <= w; x += w / 2) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } }, 1, 1);
  const lamella = T(1024, 1024, (g, w, h) => { g.fillStyle = '#c69a62'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d6ad78'; g.lineWidth = 3; for (let y = 0; y < h; y += 20) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    const n = 4; for (const dir of [1, -1]) for (let i = -n; i <= 2 * n; i++) { g.strokeStyle = '#7f5326'; g.lineWidth = 24; g.beginPath(); g.moveTo(i * w / n, 0); g.lineTo(i * w / n + dir * w, h); g.stroke(); g.strokeStyle = '#b4803f'; g.lineWidth = 11; g.beginPath(); g.moveTo(i * w / n, 0); g.lineTo(i * w / n + dir * w, h); g.stroke(); } }, 1, 1);
  const woodBoards = T(256, 256, (g, w, h) => { g.fillStyle = '#b08455'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 24) { g.fillStyle = `rgba(80,50,20,${0.15 + rnd() * 0.15})`; g.fillRect(x, 0, 2, h); } }, 1, 1);
  /* Henry (Dec 15, T117d): circus roof deck from s07 (clean, T117; the Blender match scene used CC0 Chipboard001): OSB sheathing, many small pale
     and dark wood flakes (s07 roof deck mean 91,52,19 std 37; the model's plain boards 80,47,15 std 26). Same mean colour as woodBoards so the
     PALETTE.wood.roofDeckTint still gives the measured orange-brown; own random sequence, nothing else changes. 4 x 4 m per tile at uv [4,4]. */
  const osb = T(512, 512, (g, w, h) => { g.fillStyle = '#ad8456'; g.fillRect(0, 0, w, h);
    let os = 4242; const r4 = () => (os = (os * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 5200; i++) { const x = r4() * w, y = r4() * h, L = 6 + r4() * 22, t = 3 + r4() * 6, a = r4() * Math.PI, k = r4();
      g.fillStyle = k < 0.4 ? `rgba(210,170,115,${0.35 + r4() * 0.3})` : k < 0.75 ? `rgba(120,80,40,${0.3 + r4() * 0.3})` : `rgba(160,118,70,0.5)`;
      g.save(); g.translate(x, y); g.rotate(a); g.fillRect(-L / 2, -t / 2, L, t); g.restore(); }
    g.fillStyle = 'rgba(60,35,15,0.5)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h); }, 1, 1);   // panel joints
  const tex = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return c; };
  /* Henry (Dec 15, T117d): inside the circus the window bands are the brightest thing in s07 (blown-out daylight). The viewer lights the panes like any
     surface, so they read grey: the inside window materials glow by their own texture (emissiveMap = map: white bars and pale panes brighten, the
     thin blue mullion strip stays blue) at 0.35. Panes keep their alpha, so the outside still shows through (LOCKED: real openings). */
  const daylit = (m, k = 0.35) => { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = k; return m; };

  const M = {
    siding: (rx, ry) => mat({ map: tex(siding, rx, ry) }),
    star: (rx, ry) => mat({ map: tex(starWall, rx, ry) }),
    wood: (rx, ry) => mat({ map: tex(woodBoards, rx, ry) }),
    white: mat({ color: 0xf0eee6 }),
  };

  // helper: plane between two points along x, spanning y0..y1 at fixed z, or sloped roof planes
  /* v8: flat wall from xa..xb, y0..y1 at depth z, with rectangular holes [[hx0, hy0, hx1, hy1], ...] so windows are real openings */
  function holedWall(xa, xb, y0, y1, z, holes, material, uvs = 4) {
    const sh = new THREE.Shape(); sh.moveTo(xa, y0); sh.lineTo(xb, y0); sh.lineTo(xb, y1); sh.lineTo(xa, y1); sh.lineTo(xa, y0);
    for (const [a, b, c, d] of holes) { const h = new THREE.Path(); h.moveTo(a, b); h.lineTo(c, b); h.lineTo(c, d); h.lineTo(a, d); h.lineTo(a, b); sh.holes.push(h); }
    const g = new THREE.ShapeGeometry(sh); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / uvs, p.getY(i) / uvs);
    const m = new THREE.Mesh(g, material); m.position.z = z; return m;
  }
  const glassMat = () => mat({ color: 0xcfe3ef, roughness: 0.1, transparent: true, opacity: 0.22, depthWrite: false });
  function quad(p0, p1, p2, p3, material, uvScale = [1, 1]) {
    const g = new THREE.BufferGeometry();
    const P = [p0, p1, p2, p3]; const pos = new Float32Array([...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]]);
    const lu = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) / uvScale[0], lv = Math.hypot(p3[0] - p0[0], p3[1] - p0[1], p3[2] - p0[2]) / uvScale[1];
    const uv = new Float32Array([0, 0, lu, 0, lu, lv, 0, 0, lu, lv, 0, lv]);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals();
    return new THREE.Mesh(g, material);
  }
  const ext = new THREE.Group(); ext.name = 'exterior'; root.add(ext);
  const inn = new THREE.Group(); inn.name = 'interior'; root.add(inn);
  return { S, root, seed, rnd, mat, T, siding, roofTex, greyRoof, greenRoof, starWall, clere, clereExt, clereOut, floorTex, lamella, woodBoards, osb, tex, daylit, M, holedWall, glassMat, quad, ext, inn, renderer, opts };
}
