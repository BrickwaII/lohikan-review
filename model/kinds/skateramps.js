// Skate-park ramps for the 'courts' kind (e.ramps on the Skate park entry in zones/art-center/extras.js). Not a kind of its own:
// courts.js calls skateRamp() for every ramp. Each ramp is built in its own frame: local +x runs along the ramp's profile, y is up,
// z runs across its width; courts.js turns it with the entry's angle (rotation.y = deg: local +x points to bearing 90 - deg).
/* Henry (Dec 11, T095): "take a much closer look at the skate park and the ramps, the half pipe in the model looks super messed up."
   The old builder drew each transition as a self-crossing outline (the curve ran from the top of a vertical edge down to the floor,
   so every quarter pipe was a bent sheet with a hole in it), floors floated, and the half pipe had no decks or coping. Rebuilt as real
   profiles: every transition is a true circle arc from the flat (tangent) up to a near-vertical lip, riding surfaces are a swept strip
   (plywood / skatelite sheets 4 x 8 ft with seams), steel coping pipe at every lip, decks with railings, and closed side walls or open
   steel framing where the photos show it. Sources per ramp are in the comments of extras.js and the T095 task file. */
import * as THREE from 'three';
import { PALETTE, sidingTexture, SIDING_TILE } from '../core/materials.js';

const SHEET_W = 1.22, SHEET_L = 2.44;   // 4 x 8 ft sheets: seams across the width every 1.22 m, along the profile every 2.44 m
const texCache = new Map();
function sheetTexture(base, seam, grain) {   // riding-surface sheets: base colour, darker seams, faint grain / scuffs (deterministic)
  const key = `${base}:${seam}:${grain}`; if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  let s = 12345; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${grain},${0.03 + rnd() * 0.05})`; g.fillRect(rnd() * 256, rnd() * 512, 2 + rnd() * 30, 1 + rnd() * 2); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + rnd() * 0.04})`; g.fillRect(rnd() * 256, rnd() * 512, 30 + rnd() * 90, 2 + rnd() * 3); }   // wheel scuffs
  g.fillStyle = seam; g.fillRect(0, 0, 256, 3); g.fillRect(0, 0, 3, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  texCache.set(key, t); return t;
}
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
function materials() {
  return {
    /* Promo video "Camp Lohikan Skate Park" (Nov 2015) frames t24.8 / t94.9: the double half pipe rides on mid-grey sheets with visible seams */
    grey: std(0xffffff, { map: sheetTexture('#7b7f83', '#5d6064', '60,60,60'), side: THREE.DoubleSide }),
    /* real 360 s37 (2013) and Henry's Ghost photos (Oct 2026): the east quarter pipes and the funbox have brown plywood / skatelite tops */
    ply: std(0xffffff, { map: sheetTexture('#a8794e', '#7a5434', '90,60,30'), side: THREE.DoubleSide }),
    deck: std(0xffffff, { map: sheetTexture('#8d8a84', '#6c6a65', '60,60,60'), side: THREE.DoubleSide }),
    /* video 2015 t24.8: the half pipe's sides are vertical wooden boards, weathered brown (camp board siding, 'brown') */
    boards: std(0xffffff, { map: sidingTexture('brown'), side: THREE.DoubleSide }),
    /* 360 s37 + Ghost photos: modular ramps have dark steel side plates with a yellow edge stripe and dark steel railings with pickets */
    steelDark: std(0x2b2d2f, { metalness: 0.4, roughness: 0.6, side: THREE.DoubleSide }),
    steelGrey: std(0x8d9296, { metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide }),
    yellow: std(PALETTE.paint.yellow),
    coping: std(0xc4c8cb, { metalness: 0.8, roughness: 0.35 }),
    galv: std(PALETTE.fence.galvanizedPost, { metalness: 0.6, roughness: 0.45 }),
    frame: std(PALETTE.wood.natural),
  };
}

/* ---- profile: list of [u, y, tag] points along the top, u increasing; tag of a point = surface between it and the NEXT point ---- */
function arc(R, rise) {   // quarter-circle transition from the flat (tangent, slope 0) up to the lip; vertical extension when rise > R
  const tmax = rise >= R ? Math.PI / 2 : Math.acos(1 - rise / R), n = Math.max(6, Math.ceil(tmax / (Math.PI / 2) * 18)), pts = [];
  for (let i = 0; i <= n; i++) { const t = tmax * i / n; pts.push([R * Math.sin(t), R * (1 - Math.cos(t))]); }
  if (rise > R + 1e-3) pts.push([R, rise]);
  return pts;
}
class Profile {
  constructor(u0 = 0, y0 = 0) { this.p = [[u0, y0, 'ride']]; this.lips = []; }
  get u() { return this.p[this.p.length - 1][0]; }
  get y() { return this.p[this.p.length - 1][1]; }
  tag(t) { this.p[this.p.length - 1][2] = t; return this; }
  to(u, y, t = 'ride') { this.p.push([u, y, t]); return this; }
  flat(len, t = 'ride') { this.tag(t); return this.to(this.u + len, this.y, t); }
  up(R, rise) { this.tag('ride'); const u0 = this.u, y0 = this.y; for (const [a, b] of arc(R, rise).slice(1)) this.to(u0 + a, y0 + b, 'ride');
    this.lips.push([this.u, this.y, -1]); return this; }   // lip faces -u (the riding side is behind it)
  down(R, rise) { this.tag('ride'); const A = arc(R, rise), du = A[A.length - 1][0], u0 = this.u, y0 = this.y; this.lips.push([u0, y0, 1]);
    for (const [a, b] of A.slice(0, -1).reverse()) this.to(u0 + du - a, y0 - rise + b, 'ride');
    return this.to(u0 + du, y0 - rise, 'ride'); }
  bank(len, rise) { this.tag('ride'); return this.to(this.u + len, this.y + rise, 'ride'); }   // straight slope (funbox / bank)
  drop() { this.tag('none'); return this.to(this.u, 0, 'none'); }
}

// swept strip over the profile points (only segments whose start tag is in tags), from z0 to z1; uv in sheets (seams every 1.22 / 2.44 m)
function strip(pts, z0, z1, tags) {
  const pos = [], uv = [], idx = []; let s = 0, prev = null, n = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ua, ya, t] = pts[i], [ub, yb] = pts[i + 1]; const L = Math.hypot(ub - ua, yb - ya); if (!tags.includes(t) || L < 1e-6) { s += L; prev = null; continue; }
    if (prev === null) { pos.push(ua, ya, z0, ua, ya, z1); uv.push(z0 / SHEET_W, s / SHEET_L, z1 / SHEET_W, s / SHEET_L); prev = n; n++; }
    s += L; pos.push(ub, yb, z0, ub, yb, z1); uv.push(z0 / SHEET_W, s / SHEET_L, z1 / SHEET_W, s / SHEET_L);
    const a = prev * 2, c = n * 2; idx.push(a, a + 1, c, a + 1, c + 1, c); prev = n; n++;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// side wall = everything under the profile down to the pad (a simple polygon: the profile is a function of u, plus vertical drops)
function sideShape(pts) { const sh = new THREE.Shape(); sh.moveTo(pts[0][0], 0); for (const [u, y] of pts) sh.lineTo(u, y); sh.lineTo(pts[pts.length - 1][0], 0); sh.lineTo(pts[0][0], 0); return sh; }
function sideWall(pts, z, mat, uvScale = 1 / SIDING_TILE) {
  const g = new THREE.ShapeGeometry(sideShape(pts)); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * uvScale, uv.getY(i) * uvScale);
  const m = new THREE.Mesh(g, mat); m.position.z = z; return m;
}
const box = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; };
const rod = (r, len, mat, axis = 'z') => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), mat); if (axis === 'z') m.rotation.x = Math.PI / 2; else if (axis === 'x') m.rotation.z = Math.PI / 2; return m; };

function addSurface(g, P, z0, z1, mats, rideMat, deckMat) {
  g.add(new THREE.Mesh(strip(P.p, z0, z1, ['ride']), rideMat));
  g.add(new THREE.Mesh(strip(P.p, z0, z1, ['deck']), deckMat));
  for (const [u, y, s] of P.lips) { const c = rod(0.03, z1 - z0, mats.coping); c.position.set(u + s * 0.025, y - 0.012, (z0 + z1) / 2); g.add(c); }   // 2 3/8" coping pipe, set into the lip
}
// railing along a line at height y0: 'pipe' = galvanized posts + top and middle rail; 'bars' = dark steel with vertical pickets (Ghost photos)
function railing(g, mats, a, b, y0, style = 'pipe', H = 1.05) {
  const [ax, az] = a, [bx, bz] = b, L = Math.hypot(bx - ax, bz - az), ang = Math.atan2(bz - az, bx - ax), mat = style === 'bars' ? mats.steelDark : mats.galv;
  const grp = new THREE.Group(); grp.position.set(ax, y0, az); grp.rotation.y = -ang;
  const np = Math.max(1, Math.round(L / 1.8)); for (let i = 0; i <= np; i++) { const p = box(0.05, H, 0.05, mat, i / np * L, H / 2, 0); grp.add(p); }
  for (const hy of style === 'bars' ? [H - 0.025, 0.12] : [H - 0.025, H / 2]) { const r = style === 'bars' ? box(L, 0.04, 0.04, mat, L / 2, hy, 0) : rod(0.022, L, mat, 'x'); r.position.set(L / 2, hy, 0); grp.add(r); }
  if (style === 'bars') for (let x = 0.11; x < L - 0.05; x += 0.11) grp.add(box(0.018, H - 0.16, 0.018, mat, x, 0.12 + (H - 0.16) / 2, 0));
  g.add(grp);
}
/* ---------- the double half pipe (Henry Nov 25, LOCKED: two half pipes joined in the middle; south and middle walls ~8 ft,
   north wall ~10 ft against the NW corner). Local +u runs south -> north. */
function doubleHalf(o, M) {
  const g = new THREE.Group(), W = o.w || 7.3, F = o.flat ?? 0.5, hs = o.hs || 2.44, hm = o.hm || 2.44, hn = o.hn || 3.05, vert = 0.12;
  const P = new Profile(0, hs);
  P.flat(o.deckS || 1.2, 'deck').down(hs - F - vert, hs - F).flat(o.fs || 4.3)
   .up(hm - F - vert, hm - F).flat(o.deckM || 0.8, 'deck').down(hm - F - vert, hm - F).flat(o.fn || 4.2)
   .up(hn - F - 0.15, hn - F).flat(o.deckN || 1.2, 'deck');
  const L = P.u, z0 = -W / 2, z1 = W / 2; g.userData.length = L;
  addSurface(g, P, z0, z1, M, M.grey, M.deck);
  for (const z of [z0 - 0.06, z1 + 0.06]) g.add(sideWall(P.p, z, M.boards));                       // closed board sides (video 2015)
  for (const [u, h] of [[0, hs], [L, hn]]) { const b = box(0.06, h, W + 0.12, M.boards, u + (u ? 0.03 : -0.03), h / 2, 0); g.add(b); }   // closed back walls
  const cap = (u0, u1, h) => g.add(box(u1 - u0, 0.05, W + 0.16, M.frame, (u0 + u1) / 2, h + 0.025 - 0.05, 0));
  cap(0, o.deckS || 1.2, hs); cap(L - (o.deckN || 1.2), L, hn);
  // railings round the two end decks (video 2015 t24.8 / t35.0: rails on the tall north deck and the south deck)
  railing(g, M, [0.05, z0 - 0.05], [0.05, z1 + 0.05], hs, 'pipe');
  railing(g, M, [L - 0.05, z0 - 0.05], [L - 0.05, z1 + 0.05], hn, 'pipe');
  for (const z of [z0 - 0.05, z1 + 0.05]) { railing(g, M, [0.05, z], [(o.deckS || 1.2) - 0.1, z], hs, 'pipe'); }
  railing(g, M, [L - (o.deckN || 1.2) + 0.1, z0 - 0.05], [L - 0.05, z0 - 0.05], hn, 'pipe');
  /* LiDAR 2019 (nDSM) + video 2015 t35.0: stepped landings off the north deck on the east side, along the north fence (~2.5, 1.4 and
     1.05 m high, x 1441-1449), climbed by short stairs; levels are read off the LiDAR, the stairs between them are a guess. */
  /* T107 (Dec 22): the full-size 2015 video (t24.6-26.2, t34-36) settles what they are: low quarter pipes facing the court, side by side along the
     north fence, whose decks step down eastward from the north deck; board wall and rail at the east end, rail along the fence side, no stairs to
     the pad. Levels and lengths unchanged. (Was: open platforms on posts with a rail on the court side and stairs at the east end.) */
  if (o.steps) { let zc = z1 + 0.12, hPrev = hn; const u0 = L - (o.stepDepth || 2.2);
    for (const [len, h] of o.steps) {
      const Q = new Profile(0, 0); Q.up(Math.max(1.75, h * 0.8), h); const run = Q.u; Q.flat(L - u0, 'deck'); const q = new THREE.Group(); q.position.set(u0 - run, 0, zc);
      addSurface(q, Q, 0, len, M, M.grey, M.deck); q.add(sideWall(Q.p, 0, M.boards)); q.add(sideWall(Q.p, len, M.boards)); q.add(box(0.05, h, len, M.boards, Q.u, h / 2, len / 2)); g.add(q);
      const n = Math.max(1, Math.round((hPrev - h) / 0.19)), rise = (hPrev - h) / n, tr = Math.min(0.27, (len - 0.6) / n);   // steps down from the level before, across the deck
      for (let i = 1; i < n; i++) { const t = hPrev - i * rise - h; g.add(box(L - u0 - 0.02, t, tr, M.deck, (u0 + L) / 2, h + t / 2, zc + (i - 0.5) * tr)); }
      railing(g, M, [L - 0.02, zc], [L - 0.02, zc + len], h, 'pipe'); zc += len; hPrev = h; }
    railing(g, M, [u0 + 0.15, zc], [L - 0.05, zc], hPrev, 'pipe');
  }
  return g;
}

/* ---------- a row of quarter pipes sharing one deck (east end: Henry Nov 25 LOCKED: ~5 ft with a flat deck and guard rails).
   Real 360 s37 (2013) and Henry's Ghost photos (Oct 2026, private): two modular quarters side by side with a ~1 m gap, dark steel side
   plates with a yellow stripe, brown plywood / skatelite faces, one deck behind both, dark steel picket railings on the back and ends.
   The gap shows the open steel framing inside. Riding face toward -u. */
/* T107 (Dec 22, Henry's full-size Ghost photos Oct 2026 + the 2015 video from behind, t18.4): two separate units, the ~1 m gap between them is open
   to the ground, no shared deck; decks are brown sheets; rails on each unit's back and outer end only; a longer, flatter curve (radius ~2.65 m,
   lip at ~65 deg: curve to deck length about 2 : 1 in the photo; the 2019 LiDAR agrees). */
function quarterRow(o, M) {
  const g = new THREE.Group(), H = o.h || 1.52, R = o.r || 1.83, w = o.w || 2.44, gap = o.gap ?? 1.0, n = o.n || 2, deck = o.deck || 1.22;
  const P = new Profile(0, 0); P.up(R, H).flat(deck, 'deck'); P.drop(); const L = P.u, Wt = n * w + (n - 1) * gap, zs = -Wt / 2;
  const yAt = u => { const q = P.p; for (let k = 0; k < q.length - 1; k++) if (u >= q[k][0] && u <= q[k + 1][0] && q[k + 1][0] > q[k][0]) return q[k][1] + (q[k + 1][1] - q[k][1]) * (u - q[k][0]) / (q[k + 1][0] - q[k][0]); return H; };
  for (let i = 0; i < n; i++) { const a = zs + i * (w + gap), b = a + w; addSurface(g, P, a, b, M, M.ply, M.ply);
    g.add(box(0.03, H, w, M.steelDark, L - 0.015, H / 2, (a + b) / 2)); railing(g, M, [L - 0.04, a], [L - 0.04, b], H, 'bars');
    for (const [z, outer, s] of [[a, i === 0, -1], [b, i === n - 1, 1]]) {
      if (outer) {   // closed dark steel side plate with the yellow stripe along the curve (360 s37 / Ghost photos)
        g.add(sideWall(P.p, z + s * 0.015, M.steelDark, 1));
        const pts = P.p.filter(p => p[2] === 'ride'); for (let k = 0; k < pts.length - 1; k++) { const [u0, y0] = pts[k], [u1, y1] = pts[k + 1]; const L2 = Math.hypot(u1 - u0, y1 - y0); if (L2 < 1e-3) continue;
          if (Math.min(y0, y1) < 0.12) continue; const st = box(L2, 0.05, 0.012, M.yellow, (u0 + u1) / 2, (y0 + y1) / 2 - 0.045, z + s * 0.025); st.rotation.z = Math.atan2(y1 - y0, u1 - u0); g.add(st); }
      } else {   // side toward the gap left open: steel framing (bottom rail, struts up to the surface, deck post) seen through the gap
        g.add(box(L, 0.05, 0.05, M.steelGrey, L / 2, 0.025, z - s * 0.03));
        for (let u = 0.45; u < L - 0.1; u += 0.42) { const h = yAt(u) - 0.03; if (h > 0.08) g.add(box(0.04, h, 0.04, M.steelGrey, u, h / 2, z - s * 0.03)); }
        g.add(box(0.05, H, 0.05, M.steelGrey, L - 0.03, H / 2, z - s * 0.03));
      } }
  }
  // railings on both outer ends (Ghost photos)
  railing(g, M, [L - deck + 0.08, zs + 0.03], [L - 0.04, zs + 0.03], H, 'bars');
  railing(g, M, [L - deck + 0.08, zs + Wt - 0.03], [L - 0.04, zs + Wt - 0.03], H, 'bars');
  g.userData.length = L; return g;
}

/* ---------- funbox: banks up to a flat top, down the other side; rail along one edge (real 360 s37, 2013: black steel sides with a
   yellow stripe, plywood top, flat-bar rail) */
function funbox(o, M) {
  const g = new THREE.Group(), Lt = o.l || 4, Wd = o.w || 2.2, H = o.h || 0.6, bl = o.bank || 1.6;
  const P = new Profile(-Lt / 2 - bl, 0); P.bank(bl, H).flat(Lt, 'deck').bank(bl, -H);
  addSurface(g, P, -Wd / 2, Wd / 2, M, M.ply, M.ply);
  for (const z of [-Wd / 2 - 0.015, Wd / 2 + 0.015]) { g.add(sideWall(P.p, z, M.steelDark, 1)); g.add(box(Lt, 0.04, 0.012, M.yellow, 0, H - 0.06, z + Math.sign(z) * 0.01)); }
  for (const s of [-1, 1]) { const e = box(0.03, 0.03, Wd, M.coping, s * Lt / 2, H - 0.015, 0); g.add(e); }   // angle-iron edges where the banks meet the top
  const RL = Lt + 2.0, rh = H + 0.3, zr = Wd / 2 - 0.2; const r = box(RL, 0.05, 0.05, M.steelDark, 0, rh, zr); g.add(r);
  for (const dx of [-(RL / 2 - 0.1), RL / 2 - 0.1]) { const yb = Math.abs(dx) > Lt / 2 + bl ? 0 : Math.abs(dx) > Lt / 2 ? H * (1 - (Math.abs(dx) - Lt / 2) / bl) : H; g.add(box(0.05, rh - yb, 0.05, M.steelDark, dx, yb + (rh - yb) / 2, zr)); }
  return g;
}
/* ---------- launch ramp (kicker): a short curved transition with an open steel back (360 s37: grey steel kickers) */
function launch(o, M) {
  const g = new THREE.Group(), H = o.h || 0.6, R = o.r || 2.2, Wd = o.w || 1.4;
  const P = new Profile(0, 0); P.up(R, H); P.tag('none'); P.drop(); const L = P.u;
  const grp = new THREE.Group(); P.lips = []; addSurface(grp, P, -Wd / 2, Wd / 2, M, M.grey, M.grey);   // no coping on a kicker: a flat steel lip
  for (const z of [-Wd / 2 - 0.01, Wd / 2 + 0.01]) grp.add(sideWall(P.p, z, M.steelGrey, 1));
  grp.add(box(0.03, H, Wd, M.steelGrey, L - 0.015, H / 2, 0));
  grp.position.x = -L / 2; g.add(grp); return g;
}
/* ---------- grind box: black with steel angle edges and a yellow stripe (360 s37) */
function grindBox(o, M) {
  const g = new THREE.Group(), L = o.l || 3.0, H = o.h || 0.4, Wd = o.w || 1.0;
  g.add(box(L, H, Wd, M.steelDark, 0, H / 2, 0)); g.add(box(L, 0.012, Wd - 0.04, M.ply, 0, H + 0.006, 0));
  for (const z of [-Wd / 2, Wd / 2]) { g.add(box(L, 0.04, 0.04, M.coping, 0, H - 0.02, z)); g.add(box(L, 0.04, 0.01, M.yellow, 0, H - 0.1, z + Math.sign(z) * 0.006)); }
  return g;
}
/* ---------- flat-bar grind rail on two feet (360 s37) */
function rail(o, M) {
  const g = new THREE.Group(), L = o.l || 3.2, H = o.h || 0.4;
  g.add(box(L, 0.05, 0.05, M.steelDark, 0, H, 0));
  for (const dx of [-L / 2 + 0.2, L / 2 - 0.2]) { g.add(box(0.05, H - 0.025, 0.05, M.steelDark, dx, (H - 0.025) / 2, 0)); g.add(box(0.06, 0.01, 0.45, M.steelDark, dx, 0.005, 0)); }
  return g;
}

/* ---------- the small pieces, T107a (Dec 22). Henry (Dec 12): "The things like the skateboard ramps in particular look very jarring if they're not
   very accurate." Shapes from real 360 s37 (2013) and the full-size 2015 video; places and sizes from the 2019 LiDAR where it shows the piece.
   These are the stand-ins: assets/skate-ramps/ramps.py builds the detailed models from the same numbers in extras.js. In every piece +u (local x)
   runs along the ride and local +z is on its right. */
const block = (g, pts, z0, z1, top, side) => { g.add(new THREE.Mesh(strip(pts, z0, z1, ['ride']), top)); for (const z of [z0, z1]) g.add(sideWall(pts, z, side, 1));
  for (const p of [pts[0], pts[pts.length - 1]]) if (p[1] > 0.02) g.add(box(0.01, p[1], z1 - z0, side, p[0], p[1] / 2, (z0 + z1) / 2)); };
const ride = a => a.map(([u, y]) => [u, y, 'ride']);
/* funbox (360 s37, video t11 / t26 / t34.8): one wide bank-flat-bank box with a raised ledge along its left side and a square rail along the middle that
   bends down the bank. (Was: a narrower plain box with a straight rail.) */
function funboxLedge(o, M) {
  const g = new THREE.Group(), { w, top, bank, h, ledgeW, ledgeH, ledgeEnd, gap } = o, a = top / 2, e = a + bank, zl = -w / 2 - gap;
  block(g, ride([[-e, 0], [-a, h], [a, h], [e, 0]]), -w / 2, w / 2, M.ply, M.steelDark);
  block(g, ride([[-e, ledgeEnd], [-a, ledgeH], [a, ledgeH], [e, ledgeEnd]]), zl - ledgeW, zl, M.ply, M.steelDark);
  const yb = u => u < a ? h : h * (e - u) / bank, bar = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), m = box(d, 0.07, 0.07, M.steelDark, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0); m.rotation.z = Math.atan2(q[1] - p[1], q[0] - p[0]); g.add(m); };
  const r = o.railH, end = [e + 0.1, r - 0.06]; bar([-a - 0.04, h + r], [a, h + r]); bar([a, h + r], end);
  for (const u of [-a, a, a + bank * 0.66]) { const yt = u <= a ? h + r : h + r + (end[1] - h - r) * (u - a) / (end[0] - a); g.add(box(0.08, yt - yb(u), 0.08, M.steelDark, u, (yt + yb(u)) / 2, 0)); }
  return g;
}
/* small grey bank-flat-bank ramp with a raised ledge on its right side, cut off square at the far end (video t25.2, 360 s37) */
function ledgeBank(o, M) {
  const g = new THREE.Group(), { w, l, top, h, ledgeW, ledgeH } = o, b = (l - top) / 2;
  block(g, ride([[-l / 2, 0], [-top / 2, h], [top / 2, h], [l / 2, 0]]), -w / 2, w / 2, M.grey, M.steelGrey);
  block(g, ride([[-l / 2 + 0.45, ledgeH], [top / 2, ledgeH], [l / 2 + 0.05, 0]]), w / 2, w / 2 + ledgeW, M.grey, M.steelGrey); return g;
}
/* double-sided grey hump: hollow curves up to a rounded top (360 s37, video t18; LiDAR 2019: 0.44 m high) */
export function humpProfile(l, h, n) { const f = t => { t = Math.abs(t); return (t < 0.18 ? 0.856 - 3.94 * t * t : (1 - t) ** 1.6) / 0.856; }; return Array.from({ length: n + 1 }, (_, i) => { const t = 2 * i / n - 1; return [t * l / 2, h * f(t)]; }); }
function hump(o, M) { const g = new THREE.Group(); block(g, ride(humpProfile(o.l, o.h, 16)), -o.w / 2, o.w / 2, M.grey, M.steelGrey); return g; }
/* curved kicker with closed grey sides; u = 0 at its toe (360 s37) */
function kicker(o, M) { const g = new THREE.Group(); block(g, ride(arc(o.r, o.h)), -o.w / 2, o.w / 2, M.grey, M.steelGrey); return g; }
/* low grey platform (360 s37) */
function pad(o, M) { const g = new THREE.Group(); g.add(box(o.l, o.h, o.w, M.deck, 0, o.h / 2, 0)); return g; }
/* free-standing rails along given points [u, y], posts at o.posts with flat feet (360 s37, video t119) */
function barRail(o, M) {
  const g = new THREE.Group(), p = o.pts, t = o.t || 0.05, at = u => { for (let k = 0; k < p.length - 1; k++) if (u <= p[k + 1][0] + 1e-6) return p[k][1] + (p[k + 1][1] - p[k][1]) * (u - p[k][0]) / (p[k + 1][0] - p[k][0]); return p[p.length - 1][1]; };
  for (let k = 0; k < p.length - 1; k++) { const [a, b] = p[k], [c, d] = p[k + 1], m = box(Math.hypot(c - a, d - b), t, o.w || t, M.steelDark, (a + c) / 2, (b + d) / 2 - t / 2, 0); m.rotation.z = Math.atan2(d - b, c - a); g.add(m); }
  for (const u of o.posts) { const h = at(u) - t; g.add(box(0.05, h, 0.05, M.steelDark, u, h / 2, 0)); g.add(box(0.07, 0.012, 0.47, M.steelDark, u, 0.006, 0)); }
  return g;
}
/* south fence: low quarter pipe in two heights with light plywood decks, board end wall, timber rail behind (video t18, t25.2, t34.8). u = 0 at the toe */
function lowQuarter(o, M) {
  const g = new THREE.Group(); let z = -(o.w[0] + o.w[1]) / 2;
  o.w.forEach((w, i) => { const A = arc(o.r, o.h[i]); block(g, ride(A), z, z + w, M.grey, M.boards); const u = A[A.length - 1][0]; g.add(box(o.depth - u, o.h[i], w, M.boards, (u + o.depth) / 2, o.h[i] / 2, z + w / 2)); g.add(box(o.depth - u, 0.02, w, M.frame, (u + o.depth) / 2, o.h[i] + 0.01, z + w / 2));
    railing(g, M, [o.depth - 0.03, z], [o.depth - 0.03, z + w], o.h[i], 'pipe', 0.95); z += w; });
  return g;
}
/* south-west corner: low quarter pipe with a rail behind, a low platform, and a pair of curved ramps with banks down to the court
   (video t25.2, t34.8; 360 s37; LiDAR 2019). u = 0 at the back of the quarter pipe */
function bankSet(o, M) {
  const g = new THREE.Group(), a = arc(o.ra, o.hA - o.flatH), b = arc(o.rb, o.hB - o.flatH), ua = o.deck + a[a.length - 1][0], ub = ua + o.flat, uc = ub + b[b.length - 1][0];
  block(g, ride([[0, o.hA], ...a.slice().reverse().map(([u, y]) => [ua - u, y + o.flatH]), [ub, o.flatH]]), -o.wA / 2, o.wA / 2, M.grey, M.steelGrey);
  for (const s of [-1, 1]) { const z = s * o.wB / 4, h = o.wB / 4 - 0.03; block(g, ride([...b.map(([u, y]) => [ub + u, y + o.flatH]), [uc + o.crest, o.hB], [uc + o.crest + o.bank, 0]]), z - h, z + h, M.grey, M.steelGrey); }
  railing(g, M, [0.03, -o.wA / 2], [0.03, o.wA / 2], o.hA, 'pipe', 0.95); return g;
}
/* several pieces that share one glTF file: parts = [[x, z, deg, kind, sizes], ...] from the set's own middle */
function set(o, M) { const g = new THREE.Group(); for (const [x, z, deg, kind, p] of o.parts) { const q = skateRamp(kind, p); q.position.set(x, 0, z); q.rotation.y = THREE.MathUtils.degToRad(deg); g.add(q); } return g; }

let MATS = null;
export function skateRamp(kind, o = {}) {
  const M = MATS || (MATS = materials());
  const b = { doublehalf: doubleHalf, qrow: quarterRow, funbox, launch, box: grindBox, rail,
    funboxledge: funboxLedge, ledgebank: ledgeBank, hump, kicker, pad, barrail: barRail, lowquarter: lowQuarter, bankset: bankSet, set }[kind];
  if (!b) return null;
  const g = b(o, M); g.userData.skate = kind; return g;
}
