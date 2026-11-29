// Cabin interior assets (Henry, Nov 28 2026: "look at the photos and begin creating assets for objects that are inside
// cabins, mostly beds and cubbies").
// References: the 2013 360 tour "28 Boys Bunk" and "33 Girls Bunk" (LohikanArchive/360_tour/equirect) and the camp website
// cabin photos (wayback 2010/2012 cabin_photos: Senior Girls, Inter Girls, Inter Boys). What they show:
//  - Bunk beds: bright green painted round steel tube frames, 4 corner posts, two rails across each end at each level,
//    angle-iron side rails, thin mattresses (navy/grey covers) with each camper's own bedding on top. No ladders.
//  - Single beds: the same green frame, one level, low.
//  - Cubbies: open-front wooden shelf units, dark brown stain. Tall ones (~2 m, 5-6 shelves) stand between beds against
//    the walls; low ones (~0.85 m, 2 shelves) sit under windows and double as nightstands. Shelves full of folded clothes.
//  - Room: vertical knotty-pine panelling, white panelled ceiling with trim strips, 4 ft fluorescent fixtures, tan floor.
// Units: metres. Every builder returns a THREE.Group with its origin on the floor at the item's centre, long side along x,
// front (open side / pillow side) facing +z unless noted. Keep builders deterministic (seeded) so renders are stable.
import * as THREE from 'three';

const M = {};   // shared materials (one per colour) so many beds don't multiply materials
const mat = (c, o = {}) => { const k = c + JSON.stringify(o); return M[k] || (M[k] = new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: 0.8, metalness: 0, ...o })); };
export const FURN_COLORS = { frameGreen: '#2f9a3a', mattress: '#2c3a52', mattressGrey: '#59606a', cubby: '#4a3121', cubbyLight: '#6b4a2e' };
const box = (g, w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
const tube = (g, r, len, m, x, y, z, axis) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), m); t.position.set(x, y, z);
  if (axis === 'x') t.rotation.z = Math.PI / 2; else if (axis === 'z') t.rotation.x = Math.PI / 2; g.add(t); return t; };
function rng(seed) { let s = (seed * 9301 + 49297) % 233280 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// Bedding: a camper's quilt / sleeping bag (patterned canvas texture) + pillow. Colours from the photos: zebra, polka dots,
// plaid, tie-dye pinks, teal, navy sleeping bags.
const QUILTS = [['#2b2f6b', '#4a56a8', 'plaid'], ['#e8e2d6', '#111111', 'zebra'], ['#ef6aa8', '#ffffff', 'dots'], ['#2bb3a8', '#e9f6f3', 'stripes'],
  ['#1f3c66', '#d8d3c4', 'plaid'], ['#7a3fbf', '#f4c542', 'dots'], ['#3f6b3a', '#c9b07a', 'plaid'], ['#d9d4c8', '#8a8f99', 'stripes'], ['#c43b3b', '#1d1d1d', 'plaid']];
const QT = {};
function quiltTex(i) {
  if (QT[i] || typeof document === 'undefined') return QT[i] || null;
  const [a, b, kind] = QUILTS[i % QUILTS.length], c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b; g.strokeStyle = b;
  if (kind === 'plaid') { g.globalAlpha = 0.45; for (let k = 0; k < 128; k += 32) { g.fillRect(k, 0, 10, 128); g.fillRect(0, k, 128, 10); } }
  else if (kind === 'dots') for (let y = 8; y < 128; y += 24) for (let x = (y / 24 % 2) * 12 + 8; x < 128; x += 24) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
  else if (kind === 'zebra') { g.lineWidth = 7; for (let k = -128; k < 256; k += 22) { g.beginPath(); g.moveTo(k, 0); g.bezierCurveTo(k + 30, 40, k - 20, 80, k + 25, 128); g.stroke(); } }
  else { g.globalAlpha = 0.6; for (let k = 0; k < 128; k += 16) g.fillRect(0, k, 128, 6); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 3); return (QT[i] = t);
}
function bedding(g, L, W, y, seed, opt = {}) {
  const r = rng(seed); if (opt.bare || r() < (opt.emptyChance ?? 0.12)) return;   // some beds are just the bare mattress
  const qi = Math.floor(r() * QUILTS.length), t = quiltTex(qi);
  const qm = t ? new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }) : mat(QUILTS[qi][0], { roughness: 0.95 });
  const q = box(g, L - 0.3 - r() * 0.15, 0.09, W + 0.1, qm, 0.1, y + 0.045, 0); q.rotation.y = (r() - 0.5) * 0.08;   // a little crooked
  box(g, 0.32, 0.12, W * 0.7, mat(r() < 0.5 ? '#f2efe8' : '#e7b8c8', { roughness: 1 }), -L / 2 + 0.25, y + 0.06, (r() - 0.5) * 0.1);   // pillow at -x end
}

/** Green steel camp bunk bed. opts: {len 2.0, wid 0.95, low 0.36 (lower spring height), high 1.36 (upper spring height),
 *  post 1.72 (post height), color, mattress colour, seed, bare, single:true -> one level only} */
export function bunkBed(o = {}) {
  const g = new THREE.Group(); g.name = o.single ? 'single bed' : 'bunk bed';
  const L = o.len ?? 2.0, W = o.wid ?? 0.95, lo = o.low ?? 0.36, hi = o.high ?? 1.36, P = o.single ? (o.post ?? 0.78) : (o.post ?? 1.72), R = 0.022;
  const fm = mat(o.color || FURN_COLORS.frameGreen, { roughness: 0.55, metalness: 0.35 }), mm = mat(o.mattress || FURN_COLORS.mattress, { roughness: 0.6 });
  const levels = o.single ? [lo] : [lo, hi];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) tube(g, R, P, fm, sx * L / 2, P / 2, sz * W / 2);                 // corner posts
  for (const sx of [-1, 1]) {                                                                                           // end rails
    for (const y of levels) { tube(g, R * 0.8, W, fm, sx * L / 2, y + 0.02, 0, 'z'); tube(g, R * 0.8, W, fm, sx * L / 2, y + 0.3, 0, 'z'); }
    tube(g, R * 0.8, W, fm, sx * L / 2, P - 0.03, 0, 'z');
  }
  for (const y of levels) for (const sz of [-1, 1]) {                                                                   // angle-iron side rails + springs
    box(g, L, 0.045, 0.035, fm, 0, y, sz * (W / 2 - 0.005));
    box(g, L - 0.04, 0.01, W - 0.04, mat('#6f7378', { metalness: 0.5, roughness: 0.5 }), 0, y - 0.01, 0);
  }
  levels.forEach((y, k) => { box(g, L - 0.06, 0.1, W - 0.06, mm, 0, y + 0.06, 0); bedding(g, L - 0.06, W - 0.06, y + 0.11, (o.seed ?? 1) * 7 + k, o); });
  return g;
}
export const singleBed = (o = {}) => bunkBed({ ...o, single: true });

// Folded clothes / stuff on a shelf (random coloured stacks), to fill cubbies like the photos.
const CLOTHES = ['#d23b3b', '#2f6fd6', '#f2f2ee', '#3a3a3a', '#2e9e57', '#f2c12e', '#8b3fbf', '#e8742a', '#9fb7d9', '#e78fb3', '#6b6b6b', '#1f3c66'];
function stuff(g, x0, x1, y, d, r) {
  let x = x0 + 0.02;
  while (x < x1 - 0.12) { const w = 0.16 + r() * 0.12; if (x + w > x1 - 0.02) break; if (r() < 0.9) { const n = 2 + Math.floor(r() * 4);
      for (let k = 0; k < n; k++) box(g, w - 0.02, 0.045, d * (0.65 + r() * 0.2), mat(CLOTHES[Math.floor(r() * CLOTHES.length)], { roughness: 1 }), x + w / 2, y + 0.025 + k * 0.047, 0.02); }
    x += w + 0.01; }
}
/** Open-front wooden cubby (shelf unit). opts: {w 0.76, d 0.4, h 1.95, shelves 5, color, fill (0..1 how full), seed}.
 *  Origin: floor, centre; open front faces +z. */
export function cubby(o = {}) {
  const g = new THREE.Group(); g.name = 'cubby';
  const W = o.w ?? 0.76, D = o.d ?? 0.4, H = o.h ?? 1.95, n = o.shelves ?? 5, t = 0.022, wm = mat(o.color || FURN_COLORS.cubby, { roughness: 0.75 }), r = rng(o.seed ?? 3);
  for (const s of [-1, 1]) box(g, t, H, D, wm, s * (W / 2 - t / 2), H / 2, 0);   // sides
  box(g, W, t, D, wm, 0, H - t / 2, 0); box(g, W - 2 * t, 0.06, D - 0.03, wm, 0, 0.03, -0.015);   // top, toe kick
  box(g, W, H, 0.008, mat(o.back || '#3b2618'), 0, H / 2, -D / 2 + 0.004);   // back panel
  const step = (H - 0.06 - t) / n;
  for (let i = 0; i <= n - 1; i++) { const y = 0.06 + i * step; if (i) box(g, W - 2 * t, t, D - 0.01, wm, 0, y, 0.005); if ((o.fill ?? 0.95) > r()) stuff(g, -W / 2 + t, W / 2 - t, y + t / 2, D, r); }
  return g;
}
export const lowCubby = (o = {}) => cubby({ w: 0.86, h: 0.86, shelves: 2, ...o });   // the short ones under windows / as nightstands

/** 4 ft fluorescent ceiling fixture (two tubes). Origin at its top (hang from the ceiling at y = ceiling height). */
export function fluorescentLight(o = {}) {
  const g = new THREE.Group(); g.name = 'fluorescent light'; const L = o.len ?? 1.22;
  box(g, L, 0.05, 0.16, mat('#e9e6df'), 0, -0.025, 0);
  const lm = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6e0, emissiveIntensity: 1.2 });
  for (const z of [-0.035, 0.035]) tube(g, 0.014, L - 0.06, lm, 0, -0.065, z, 'x');
  return g;
}

// ---- bathroom fixtures (placeholders until Henry describes/photos the cabin bathrooms) ----
/** Toilet. Origin floor; back against -z. */
export function toilet(o = {}) { const g = new THREE.Group(); g.name = 'toilet'; const w = mat('#f4f4f0', { roughness: 0.3 });
  box(g, 0.38, 0.4, 0.5, w, 0, 0.2, 0.05); box(g, 0.42, 0.04, 0.5, mat('#e9e9e4', { roughness: 0.3 }), 0, 0.42, 0.06); box(g, 0.45, 0.38, 0.18, w, 0, 0.62, -0.2); return g; }
/** Wall sink with a mirror above. Origin floor; back against -z. */
export function sink(o = {}) { const g = new THREE.Group(); g.name = 'sink'; const w = mat('#f4f4f0', { roughness: 0.3 });
  box(g, 0.5, 0.15, 0.42, w, 0, 0.8, 0.0); box(g, 0.06, 0.72, 0.06, mat('#c9c9c9', { metalness: 0.6, roughness: 0.3 }), 0, 0.36, -0.05);
  box(g, 0.45, 0.6, 0.02, mat('#cfe0ea', { metalness: 0.4, roughness: 0.05 }), 0, 1.45, -0.2); return g; }
/** Toilet / shower stall partitions: three-sided cubicle, open (curtain or door) at +z. opts {w 0.9, d 1.5, h 1.8, curtain} */
export function stall(o = {}) { const g = new THREE.Group(); g.name = o.curtain ? 'shower' : 'stall'; const W = o.w ?? 0.9, D = o.d ?? 1.5, H = o.h ?? 1.8, pm = mat(o.color || '#c9c3b3', { roughness: 0.5 });
  for (const sx of [-1, 1]) box(g, 0.03, H, D, pm, sx * W / 2, 0.15 + H / 2, 0);
  if (o.curtain) { box(g, W, H - 0.2, 0.02, mat('#e8eef2', { roughness: 0.9 }), 0, 0.3 + (H - 0.2) / 2, D / 2 - 0.02); box(g, W - 0.1, 0.05, D - 0.1, mat('#d9d9d6'), 0, 0.025, 0); }
  else { box(g, W * 0.65, H - 0.1, 0.03, pm, -W * 0.17, 0.2 + (H - 0.1) / 2, D / 2); const t = toilet(); t.position.z = -D / 2 + 0.3; g.add(t); }
  return g; }

/** Double-acting (swing both ways) door panel, hinged at local x = -w/2, opened o.open degrees. Henry Nov 29: senior-cabin
 *  bathroom doors were double-hinge style, dark brown like the cabin outsides. */
export function swingDoor(o = {}) { const g = new THREE.Group(); g.name = 'swingDoor'; const W = o.w ?? 0.85, H = o.h ?? 2.0, m = mat(o.color || '#2a221c', { roughness: 0.8 });
  const leaf = new THREE.Group(); leaf.position.x = -W / 2; leaf.rotation.y = THREE.MathUtils.degToRad(o.open ?? 12); g.add(leaf);
  box(leaf, W - 0.02, H - 0.05, 0.04, m, W / 2, 0.05 + (H - 0.05) / 2, 0);
  for (const s of [-1, 1]) box(leaf, 0.12, 0.3, 0.01, mat('#b9b4a8', { metalness: 0.5, roughness: 0.4 }), W - 0.2, 1.1, s * 0.025);   // push plates
  return g; }

export const FURNITURE = { swingDoor, bunk: bunkBed, single: singleBed, cubby, lowCubby, light: fluorescentLight, toilet, sink, stall };

/** Place a list of items into a building: items = [{type:'bunk'|'single'|'cubby'|'lowCubby'|'light', x, z, rot (deg), y?, ...opts}]
 *  x/z in the building's local frame (metres from its centre), floor height F. Lights default to y = ceiling height opts.ceil. */
export function placeFurniture(root, F, items, seedBase = 1) {
  items.forEach((it, i) => {
    const fn = FURNITURE[it.type]; if (!fn) return;
    const o = fn({ seed: seedBase * 31 + i, ...it });
    o.position.set(it.x || 0, F + (it.y ?? (it.type === 'light' ? (it.ceil ?? 2.5) : 0)), it.z || 0); o.rotation.y = THREE.MathUtils.degToRad(it.rot || 0); root.add(o);
  });
}
