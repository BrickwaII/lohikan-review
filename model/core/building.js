// Building kit: builds any building from a config object (walls, roofs, porches, windows, interiors).
// Camp Lohikan — building kit + per-building configs (Dining Hall, Senior Dining Hall, …)
// Each building is modelled in a local frame: x = along the ridge (long axis), y = up, z = across (+z = the porch side by default).
// Origin = footprint centre at the LOWEST ground under the footprint (LiDAR ground_z). The kit adds a foundation skirt so
// sloping ground never shows a gap. Placement uses the regularised LiDAR footprint (data/blockout_reg/buildings.json).

// Henry: two flagpoles stand between the two Senior Dining porches (not in the middle of the quad)
import * as THREE from 'three';
import { PALETTE, sidingTexture, blockTexture, roofTexture, STANDARD_SIDING, trackClone, floorPlane } from './materials.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { placeFurniture } from './furniture.js';
import { registerParts } from './parts.js';

/* Henry (Dec 24, T200): every cabin drew its own deck boards, lattice and trim, dot for dot the same (30 MB on the graphics chip): equal pictures are one picture now */
const PICTURES = new Map();
function samePicture(c, src) {
  let d; try { d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; } catch (e) { return src; } if (!d || d.length !== c.width * c.height * 4) return src;
  let a = 0, b = 5381; const u = new Uint32Array(d.buffer, d.byteOffset, d.length >> 2); for (let i = 0; i < u.length; i++) { a = Math.imul(a ^ u[i], 0x01000193) ^ (a >>> 13); b = Math.imul(b, 33) ^ u[i] ^ (b >>> 7); }
  const k = [c.width, c.height, a, b].join(); if (!PICTURES.has(k)) PICTURES.set(k, src); else c.width = c.height = 0; return PICTURES.get(k);
}
export function canvasTex(renderer, w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.source = samePicture(c, t.source); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (renderer) t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
}

export function buildCampBuilding(cfg, renderer) {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // window positions along a wall; cfg.windows.sym = centred on the wall (Henry Nov 29: cabins are perfectly symmetric)
  const winXs = (xa, xb, sp) => { const o = [];
    if ((cfg.windows || {}).sym) { const n = Math.max(1, Math.floor((xb - xa - 2.6) / sp) + 1), c = (xa + xb) / 2; for (let i = 0; i < n; i++) o.push(c + (i - (n - 1) / 2) * sp); }
    else for (let x = xa + 1.6; x < xb - 1.0; x += sp) o.push(x);
    return o; };
  const OPEN_IN = [];   /* windows/doors on the outer walls, echoed on the inner wall finish so they show from inside */
  const mat = o => new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0, side: THREE.DoubleSide, ...o });
  const T = (w, h, d) => canvasTex(renderer, w, h, d);
  const rep = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return trackClone(t, c); };   // clones refresh when a photo texture loads (materials.js)
  /* T115f (photo p00617): the white scalloped valance pattern, shared by the eave trim (cfg.eaveScallop) and gable porch fronts; made once, on demand */
  let SCALLOP = null; const scallopTex = () => SCALLOP || (SCALLOP = T(256, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#ece9e1'; g.fillRect(0, 0, w, h * 0.45); for (let x = 0; x < w; x += 32) { g.beginPath(); g.arc(x + 16, h * 0.45, 14, 0, Math.PI); g.fill(); } }));
  /* Henry: most buildings share the same dark brown board siding outside: siding and roof textures come from the camp-wide core/materials.js */
  const siding = sidingTexture(cfg.siding || STANDARD_SIDING, cfg.sidingStyle || 'board');
  const shingles = roofTexture(cfg.roof || 'grey');
  const deck = T(256, 256, (g, w, h) => { g.fillStyle = '#6b5440'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 20) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, y, w, 2); } });
  const lattice = T(128, 128, (g, w, h) => { g.fillStyle = '#141110'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2c241d'; g.lineWidth = 6;
    for (let i = -w; i < 2 * w; i += 24) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); } });
  /* T159 (Dec 23) made cabin 22's porch wood weathered grey after Ghost IMG_8271/8273 through an option cfg.timber. Henry (Dec 23, T171) corrected it: "No cabins
     are grey, 22 isn't, they are all brown. Make all the railings white." So there is no grey-wood option any more (a leftover cfg.timber is ignored): posts, stilts
     and braces are dark brown everywhere, and every railing (M.rail: rail posts, top and bottom rails, X's, bars, hand rails) is white on every building. */
  const white = cfg.trim === 'white', trimC = white ? 0xece9e1 : 0x3a2a1c, postC = PALETTE.wood.post;
  const M = { roof: mat({ map: rep(shingles, cfg.len / 4, cfg.wid / 4) }), trim: mat({ color: trimC }), post: mat({ color: postC }), win: mat({ color: 0xbfd8e6, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false }),   /* Henry: windows you can see through (the walls have real holes) */
    winFrame: mat({ color: white ? 0xe8e4da : 0x6a5a48 }), door: mat({ color: 0x2c2118 }), deck: mat({ map: rep(deck, 4, 1) }), skirt: mat({ map: rep(lattice, 8, 1) }),
    vent: mat({ color: 0x9aa0a6, metalness: 0.6, roughness: 0.4 }), rail: mat({ color: PALETTE.paint.railing }), siding: (rx, ry) => mat({ map: rep(siding, rx, ry) }) };
  M.railW = M.rail;   /* T171: every rail is white now; T115c was: */ /* T115c (Dining Hall 360 s24/s13): a stair with s.railWhite gets white hand rails on its own */
  /* T137 (Henry Dec 17; Ghost IMG_8254, concrete Lower Office step): porch-stair material by PALETTE name; none = M.deck (unchanged) */
  const STEPM = {}; const stepMat = name => { if (!name) return M.deck; if (STEPM[name]) return STEPM[name];
    const c = name.split('.').reduce((o, k) => (o == null ? o : o[k]), PALETTE); if (typeof c !== 'number') throw new Error(`stair material '${name}' is not a PALETTE colour`);
    return (STEPM[name] = mat({ color: c, roughness: 0.95 })); };
  const root = new THREE.Group(); root.name = cfg.name;
  const L = cfg.len, W2 = cfg.wid / 2, F = cfg.floor;
  const PROF = cfg.profile || [[-W2, cfg.eave], [0, cfg.ridge], [W2, cfg.eave]];
  const roofY = z => { if (z <= PROF[0][0]) return PROF[0][1]; for (let i = 1; i < PROF.length; i++) { const [z0, h0] = PROF[i - 1], [z1, h1] = PROF[i]; if (z <= z1) return h0 + (h1 - h0) * (z - z0) / (z1 - z0); } return PROF[PROF.length - 1][1]; };
  const zLo = PROF[0][0], zHi = PROF[PROF.length - 1][0];
  const BODY = cfg.body || [[-L / 2, L / 2, zLo + 0.5, zHi - 0.5]];
  // roof sections along the ridge, each with its own cross-section (e.g. a lower or narrower east end)
  const PARTS = (cfg.roofParts || [{ x0: -L / 2, x1: L / 2, profile: PROF }]).map(q => ({ ...q, profile: q.profile || PROF }));
  const ry = (P, z) => { if (z <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) { const [z0, h0] = P[i - 1], [z1, h1] = P[i]; if (z <= z1) return h0 + (h1 - h0) * (z - z0) / (z1 - z0); } return P[P.length - 1][1]; };
  const profAt0 = x => (PARTS.find(q => x >= q.x0 - 1e-6 && x <= q.x1 + 1e-6) || { profile: PROF }).profile;
  /* T183 (Ghost 'Photo Oct 03 2026, 1 31 11 PM' + 2019 LiDAR, the block building behind the "Welcome to Lohikan" sign): a HIP roof. cfg.hip = metres from
     each roof end to the ridge's end. len and the profile are then the roof's real edges (no extra 0.5 m overhang). Near the ends the roof is lower than
     the gable profile, so the walls below follow the profile cut off at the hip plane's height. */
  const HIPE = cfg.hip ? Math.min(PROF[0][1], PROF[PROF.length - 1][1]) : 0, HIPR = cfg.hip ? Math.max(...PROF.map(p => p[1])) : 0;
  const profAt = !cfg.hip ? profAt0 : x => { const cap = HIPE + (HIPR - HIPE) * Math.max(0, Math.min(1, (L / 2 - Math.abs(x)) / cfg.hip)), P = PROF, o = [];
    for (let i = 0; i < P.length; i++) { if (i > 0 && (P[i - 1][1] - cap) * (P[i][1] - cap) < 0) { const t = (cap - P[i - 1][1]) / (P[i][1] - P[i - 1][1]); o.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, cap]); } o.push([P[i][0], Math.min(cap, P[i][1])]); }
    return o; };
  const roofYx = (x, z) => ry(profAt(x), z);
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); root.add(b); return b; };
  /* Henry (Dec 23, T152): "it would probably be good to prioritize the use of blender to update the models to be more realistic." Every plain box
     below that has a detailed Blender version (assets/parts-kit) also notes a part in REC, with the box's own position, size and colour; core/parts.js
     draws the parts near the camera and the plain boxes everywhere else. Nothing about where or how big things are is decided here.
     beam() = box() that is a sawn timber; part() = any other part (rot = Euler angles or a Matrix4 already placed). */
  const REC = [], hexOf = m => m.color.getHex(), glowOf = m => (m.emissive && m.emissive.getHex() ? m.emissiveIntensity : 0);
  const asPlain = o => { o.traverse(q => { if (q.isMesh) q.userData.partPlain = true; }); return o; };
  const beam = (w, h, d, m, x, y, z) => { const b = asPlain(box(w, h, d, m, x, y, z)); REC.push({ p: 'beam', of: b, s: [w, h, d], c: hexOf(m), jitter: true }); return b; };   // `of`: turned after it is made, so its matrix is read at the end
  const pm4 = (x, y, z, rx = 0, ry2 = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry2, rz, 'YXZ')), new THREE.Vector3(1, 1, 1));
  const part = (p, m, s, c, o = {}) => { REC.push({ p, m, s, c, ...o }); };
  const tim = (w, h, d, m, x, y, z, rx, ry2, rz) => part('beam', pm4(x, y, z, rx, ry2, rz), [w, h, d], hexOf(m), { jitter: true });   // a timber with no plain box of its own
  const LOOK = partLook(cfg);
  /* Photo IMG_8273 (Oct 2026, cabin 22), 360 s09 (cabin 13), IMG_8254 (Lower Office): windows stand in a flat white 'picture frame' of ~0.13 m boards
     (head and sill run through) with real sashes in the opening: two sliding panes at the cabins, an upper and lower sash at the offices. The opening
     (w x h) and the pane are the config's. T = the group frame on the wall: x along it, y up, z out. */
  const winParts = (T, w, h, o = {}) => { const at = m => T.clone().multiply(m), c = hexOf(M.winFrame);
    if (o.t && Math.abs(o.t - 0.1) > 0.005) { const t = o.t; for (const [bw, bh, x, y] of [[w + 2 * t, t, 0, h / 2 + t / 2], [w + 2 * t, t, 0, -h / 2 - t / 2], [t, h, -w / 2 - t / 2, 0], [t, h, w / 2 + t / 2, 0]]) part('beam', at(pm4(x, y, 0.045)), [bw, bh, 0.06], c); }
    else part('win_casing', at(pm4(0, 0, 0)), [w, h, 0.05], c);
    const [gc, gr] = o.grid || [1, 1], kind = o.slider ? 'sash_slider' : !o.grid ? LOOK.window : gr === 2 && gc === 1 ? 'sash_hung' : 'sash_fixed';
    part(kind, at(pm4(0, 0, 0)), [w, h, 0.05], LOOK.sash ?? c);
    if (kind === 'sash_fixed') { for (let i = 1; i < gc; i++) part('beam', at(pm4(-w / 2 + w * i / gc, 0, 0.03)), [0.035, h - 0.06, 0.035], c); for (let j = 1; j < gr; j++) part('beam', at(pm4(0, -h / 2 + h * j / gr, 0.03)), [w - 0.06, 0.035, 0.036], c); } };
  /* a door leaf of any kind: its outer and inner half (each in its own colour), a knob on both sides, three hinges on the side it swings to. T = the leaf
     group's own frame (hinge at x = 0, bottom at y = 0, outer face at z = 0); sg = +1 when the leaf runs toward +x from its hinge; leaf = the swinging group */
  const doorParts = (T, sg, w, h, LT, style, front, back, swing, leaf) => { const at = m => T.clone().multiply(m), cx = sg * w / 2, zm = -LT / 2, o = { leaf };
    for (const [m, turn] of [[front, 0], [back, Math.PI]]) { const f = at(pm4(cx, h / 2, zm, 0, turn)), S = [w, h, LT / 2];
      if (style === 'lite' && w > 0.7 && h > 1.6) { part('door_lite', f, S, hexOf(m), { ...o, g: glowOf(m) }); part('door_lite_glass', f, S, PALETTE.trim.dark, o); part('door_lite_bars', f, S, PALETTE.trim.white, o); }
      else part('door_flat', f, S, hexOf(m), { ...o, g: glowOf(m) });
      if (h > 1.5) part('knob', at(pm4(sg * (w - 0.07), Math.min(0.98, h * 0.5), turn ? -LT : 0, 0, turn)), [1, 1, 1], PALETTE.steel, o); }
    const zh = swing === 'in' ? -LT - 0.003 : 0.003; for (const f of [0.12, 0.5, 0.88]) part('hinge', at(pm4(0, h * f, zh, 0, 0, sg > 0 ? 0 : Math.PI)), [1, 1, 1], PALETTE.steel, o); };
  /* scalloped trim (photo p00617, Oct 2026: round tongues about 0.3 m apart; the plain strip's texture had them every 0.15 m): repeats of ~0.6 m along a strip whose
     middle-top line is T (x along it, y up), top edge at y = 0 */
  const scallops = (T, len, off = 0) => { const n = Math.max(1, Math.round(len / 0.6)), L1 = len / n; for (let i = 0; i < n; i++) part('scallop', T.clone().multiply(pm4(-len / 2 + (i + 0.5) * L1, -0.15, off)), [L1, 0.3, 0.02], hexOf(M.trim)); };
  const quad = (pts, m) => { const g = new THREE.BufferGeometry(); const p = pts.flat();
    g.setAttribute('position', new THREE.Float32BufferAttribute([...p.slice(0, 9), ...p.slice(0, 3), ...p.slice(6, 12)], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); g.computeVertexNormals(); const q = new THREE.Mesh(g, m); root.add(q); return q; };
  const inBody = (x, z) => BODY.some(([a, b, c, d]) => x > a + 0.01 && x < b - 0.01 && z > c + 0.01 && z < d - 0.01);
  /* Henry (Dec 11, T083a): "we will need to start working on doors, and have them open and close (not instantaneously, we'll want a small animation,
     so that we can have a realistic journey through the camp, instead of just drifting through walls." Every ground-floor door (cfg.doors and winList
     kind 'door') gets a real doorway through the wall (DCUT, cut below) and a leaf on a hinge (addLeaves, after the walls), using the circus doors'
     convention (T084: leaf group on its hinge jamb, userData {hinge, swing, width, height, axis 'y', openAngle}); core/doors.js swings them.
     Data may say d.hinge 'left'|'right' (seen from outside), d.swing 'in'|'out', d.double / d.leaves 2. OPEN defaults (Dec 11): hinge on the left
     seen from outside, swinging in, one leaf (two when the opening is 1.5 m or wider). A leaf is never taller than its doorway (a wall lower than
     the door, e.g. where the viewer raised a floor over the terrain, used to let the flat door panel stick up through the roof). Not opened: doors with inside:false (no room behind),
     upper-floor doors (y > 0.3), trim strips (h < 1.5), d.fixed, and any door whose wall piece could not be cut; those stay flat panels as before. */
  const EXT = { x0: Math.min(...BODY.map(b => b[0])), x1: Math.max(...BODY.map(b => b[1])), z0: Math.min(...BODY.map(b => b[2])), z1: Math.max(...BODY.map(b => b[3])) };
  const DCUT = [], cutOf = new Map();
  for (const d of cfg.doors || []) { if (d.fixed) continue; const zs = BODY.filter(([a, b]) => d.along > a && d.along < b).map(r => d.side > 0 ? r[3] : r[2]); if (!zs.length) continue;
    const c = { n: d.side > 0 ? '+z' : '-z', c: d.side > 0 ? Math.max(...zs) : Math.min(...zs), a0: d.along - d.w / 2, a1: d.along + d.w / 2, y0: F, y1: F + 2.1, used: false }; DCUT.push(c); cutOf.set(d, c); }
  /* Henry (Dec 10, form Q13, T069): an upper-floor door with opens: true (senior cabins' gable doors into the staff rooms, which now exist
     inside) gets a doorway and a hinged leaf like a ground-floor door. */
  const openableWin = o => o.kind === 'door' && o.inside !== false && !o.fixed && ((o.y ?? 0) < 0.3 || o.opens === true) && (o.h || 2.1) >= 1.5;
  /* T067 (Henry Dec 10, form Q4/Q5: the rooms of the Upper Office; photo 2550fcaef2, Oct 2026: from the Media Arts room you see the trees through the two front windows):
     a winList window with see: true is a real hole through the outer wall and the inner finish. Windows without it are built exactly as before. */
  const seeWin = o => o.see === true && o.kind !== 'door';
  for (const o of cfg.winList || []) if (openableWin(o) || seeWin(o)) { const w = o.w || 1.0, h = o.h || (seeWin(o) ? 1.4 : 2.1), Y = F + (o.y ?? (seeWin(o) ? 0.9 : 0));
    const c = { n: o.wall, c: { '+x': EXT.x1, '-x': EXT.x0, '+z': EXT.z1, '-z': EXT.z0 }[o.wall], a0: o.at - w / 2, a1: o.at + w / 2, y0: Y, y1: Y + h, used: false }; DCUT.push(c); cutOf.set(o, c); }
  const cutsOn = (n, c, a, b) => DCUT.filter(k => k.n === n && Math.abs(k.c - c) < 0.02 && k.a0 < b - 0.01 && k.a1 > a + 0.01);
  for (const op of cfg.openLong || []) { const zz = op.side > 0 ? BODY[0][3] - 0.12 : BODY[0][2] + 0.12; for (let x = op.x0 + 0.15; x <= op.x1; x += (op.post || 4)) beam(0.22, roofYx(x, zz) - F, 0.22, M.post, Math.min(x, op.x1 - 0.15), (F + roofYx(x, zz)) / 2, zz); }
  // ---- body rooms: skirt, walls (only where they face outside), gable ends
  /* Henry (Dec 23, T173): no gaps. The glass sits 4 cm in front of the hole in the wall, so along the wall you looked in past its edge: four narrow strips close the 4 cm all round. */
  const reveal = (x, y, w, h, z, out) => { const a = x - w / 2, b = x + w / 2, c = y + h, q = z + out * 0.04;
    for (const [p0, p1] of [[[a, y], [b, y]], [[b, y], [b, c]], [[b, c], [a, c]], [[a, c], [a, y]]]) quad([[...p0, z], [...p1, z], [...p1, q], [...p0, q]], M.winFrame); };
  for (const [x0, x1, z0, z1] of BODY) {
    // long walls (constant z) — split into 1 m pieces so shared walls between rooms disappear
    /* Henry (Dec 12: model and 360 "basically the same"; T113c, Dec 13): cfg.windows.w = window width (default 1.1 m as before). Rec Hall 360 s18: 0.8 x 0.8 m. */
    const WW = (cfg.windows || {}).w || 1.1;
    for (const [z, out] of [[z0, -1], [z1, +1]]) { let a = null;
      const flush = (xa, xb) => { if (xb - xa < 0.05) return; for (const op of cfg.openLong || []) if (op.side === out && op.x0 < xb && op.x1 > xa) { flush(xa, Math.max(xa, op.x0)); flush(Math.min(xb, op.x1), xb); return; } const cuts = [xa, ...PARTS.map(q => q.x0).filter(v => v > xa + 0.05 && v < xb - 0.05), xb];
        const wOn = ((cfg.windows || {}).sides || ['+z', '-z']).includes(out > 0 ? '+z' : '-z'), wc0 = cfg.windows || { h: 1.2, sill: 1, spacing: 3 }, WX = [];
        if (wOn) for (const x of winXs(xa, xb, wc0.spacing || 3)) if (!(cfg.doors || []).some(d => Math.abs(d.along - x) < d.w / 2 + 0.9 && Math.sign(d.side) === out)) WX.push(x);
        for (let k = 1; k < cuts.length; k++) { const ca = cuts[k - 1], cb = cuts[k], tp = roofYx((ca + cb) / 2, z), dk = cutsOn(out > 0 ? '+z' : '-z', z, ca, cb).sort((p, q) => p.a0 - q.a0),
            here = WX.filter(x => x - WW / 2 - 0.01 > ca + 0.02 && x + WW / 2 + 0.01 < cb - 0.02 && !dk.some(c => x + WW / 2 + 0.01 > c.a0 && x - WW / 2 - 0.01 < c.a1));
          if (!here.length && !dk.length) { quad([[ca, F, z], [cb, F, z], [cb, tp, z], [ca, tp, z]], M.siding((cb - ca) / 3, (tp - F) / 3)); continue; }
          const sh = new THREE.Shape();
          if (!dk.length) { sh.moveTo(ca, F); sh.lineTo(cb, F); sh.lineTo(cb, tp); sh.lineTo(ca, tp); sh.lineTo(ca, F); }   // wall piece with real window holes
          else { /* Henry (Dec 11, T083a): doorways are notches up from the floor (raised doors: holes); the texture keeps the uncut piece's mapping */
            const pts = [], notch = dk.filter(c => c.y0 <= F + 0.01), holes = dk.filter(c => c.y0 > F + 0.01), top = c => Math.min(c.y1, tp - 0.03);
            pts.push([ca, notch.length && notch[0].a0 <= ca + 1e-3 ? top(notch[0]) : F]);
            for (const c of notch) { const n0 = Math.max(ca, c.a0), n1 = Math.min(cb, c.a1); if (n0 > ca + 1e-3) pts.push([n0, F], [n0, top(c)]); if (n1 < cb - 1e-3) pts.push([n1, top(c)], [n1, F]); else pts.push([cb, top(c)]); }
            if (pts[pts.length - 1][0] < cb - 1e-3) pts.push([cb, F]); pts.push([cb, tp], [ca, tp]);
            sh.moveTo(...pts[0]); for (const p of pts.slice(1)) sh.lineTo(...p); sh.lineTo(...pts[0]);
            for (const c of holes) { const n0 = Math.max(ca + 0.02, c.a0), n1 = Math.min(cb - 0.02, c.a1), hl = new THREE.Path(); hl.moveTo(n0, c.y0); hl.lineTo(n0, top(c)); hl.lineTo(n1, top(c)); hl.lineTo(n1, c.y0); hl.lineTo(n0, c.y0); sh.holes.push(hl); }
            for (const c of dk) { c.used = true; c.ytop = Math.min(c.ytop ?? c.y1, top(c)); } }
          for (const x of here) for (const yo of ((cfg.storeys || 1) > 1 && F + 2.7 + wc0.sill + wc0.h < roofYx(x, z) - 0.2 ? [0, 2.7] : [0])) { const y0 = F + wc0.sill + yo, y1 = y0 + wc0.h; if (y1 > tp - 0.1) continue;
            const hl = new THREE.Path(); hl.moveTo(x - WW / 2, y0); hl.lineTo(x - WW / 2, y1); hl.lineTo(x + WW / 2, y1); hl.lineTo(x + WW / 2, y0); hl.lineTo(x - WW / 2, y0); sh.holes.push(hl); }
          const sg = new THREE.ShapeGeometry(sh); const uv = sg.attributes.uv, pp = sg.attributes.position, u0 = here.length ? 0 : ca, v0 = here.length ? 0 : F; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pp.getX(i) - u0) / 3, (pp.getY(i) - v0) / 3);
          const wm = new THREE.Mesh(sg, M.siding(1, 1)); wm.position.z = z; root.add(wm); }
        const top = roofYx((xa + xb) / 2, z);
        if (!cfg.stilts) quad([[xa, -1.5, z], [xb, -1.5, z], [xb, F, z], [xa, F, z]], cfg.skirt === 'siding' ? M.siding((xb - xa) / 3, (F + 1.5) / 3) : M.skirt); else quad([[xa, F - 0.25, z], [xb, F - 0.25, z], [xb, F, z], [xa, F, z]], M.post);
        if (!((cfg.windows || {}).sides || ['+z', '-z']).includes(out > 0 ? '+z' : '-z')) return;
        for (const x of winXs(xa, xb, (cfg.windows || { spacing: 3 }).spacing)) { if ((cfg.doors || []).some(d => Math.abs(d.along - x) < d.w / 2 + 0.9 && Math.sign(d.side) === out)) continue;
          /* T185 (Henry Dec 11, T083: "a realistic journey through the camp"): no generic window across a doorway of winList either (its glass hung in the open doorway of building b054 and stopped the walker) */
          if (cutsOn(out > 0 ? '+z' : '-z', z, x - WW / 2, x + WW / 2).some(c => c.y0 < F + ((cfg.windows || {}).sill ?? 1) + ((cfg.windows || {}).h ?? 1.2))) continue;
          const wc = cfg.windows || { h: 1.2, sill: 1 }; const w = new THREE.Mesh(new THREE.PlaneGeometry(WW, wc.h), M.win); w.position.set(x, F + wc.sill + wc.h / 2, z + out * 0.04); root.add(w); OPEN_IN.push({ x, y: F + wc.sill + wc.h / 2, z, w: WW, h: wc.h, nx: 0, nz: out }); reveal(x, F + wc.sill, WW, wc.h, z, out);
          asPlain(box(WW + 0.2, 0.09, 0.06, M.winFrame, x, F + wc.sill, z + out * 0.06)); asPlain(box(WW + 0.2, 0.09, 0.06, M.winFrame, x, F + wc.sill + wc.h, z + out * 0.06));
          winParts(pm4(x, F + wc.sill + wc.h / 2, z, 0, out > 0 ? 0 : Math.PI), WW, wc.h);
          if ((cfg.storeys || 1) > 1 && F + 2.7 + wc.sill + wc.h < roofYx(x, z) - 0.2) { const w2 = w.clone(); w2.position.y += 2.7; root.add(w2); reveal(x, F + 2.7 + wc.sill, WW, wc.h, z, out); asPlain(box(WW + 0.2, 0.09, 0.06, M.winFrame, x, F + 2.7 + wc.sill, z + out * 0.06)); winParts(pm4(x, F + 2.7 + wc.sill + wc.h / 2, z, 0, out > 0 ? 0 : Math.PI), WW, wc.h); } } };
      for (let x = x0; x <= x1 + 1e-6; x += 0.5) { const outside = !inBody(Math.min(x + 0.25, x1 - 0.01), z + out * 0.3); if (outside && a === null) a = x; if ((!outside || x + 0.5 > x1 + 1e-6) && a !== null) { flush(a, outside ? Math.min(x + 0.5, x1) : x); a = null; } } }
    // end walls (constant x) with the roof profile on top
    for (const [x, out] of [[x0, -1], [x1, +1]]) { const P = profAt(x - out * 0.1); const yb = cfg.stilts ? F - 0.25 : (cfg.skirt === 'siding' ? -1.5 : F);
      const runs = []; let a = null; for (let zz = z0; zz <= z1 + 1e-6; zz += 0.25) { const open = zz < z1 - 1e-6 && !inBody(x + out * 0.3, Math.min(zz + 0.125, z1 - 0.01)); if (open && a === null) a = zz; if (!open && a !== null) { runs.push([a, Math.min(zz, z1)]); a = null; } }
      if (a !== null) runs.push([a, z1]);   // close a run that reaches the far corner when the width isn't a multiple of the step
      for (const [za, zb] of runs) { const sh = new THREE.Shape(); sh.moveTo(za, yb); sh.lineTo(zb, yb); sh.lineTo(zb, ry(P, zb));
        for (const [pz] of [...P].reverse()) if (pz > za && pz < zb) sh.lineTo(pz, ry(P, pz)); sh.lineTo(za, ry(P, za)); sh.lineTo(za, yb);
        for (const c of cutsOn(out > 0 ? '+x' : '-x', x, za, zb)) { if (c.a0 < za + 0.02 || c.a1 > zb - 0.02) continue;   /* Henry (Dec 11, T083a): doorway through the end wall */
          const y0 = Math.max(c.y0, yb + 0.02), y1 = Math.min(c.y1, ry(P, c.a0) - 0.03, ry(P, c.a1) - 0.03), hl = new THREE.Path(); hl.moveTo(c.a0, y0); hl.lineTo(c.a0, y1); hl.lineTo(c.a1, y1); hl.lineTo(c.a1, y0); hl.lineTo(c.a0, y0); sh.holes.push(hl); c.used = true; c.ytop = Math.min(c.ytop ?? c.y1, y1); }
        const g = new THREE.ShapeGeometry(sh); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 3, p.getY(i) / 3);
        const m = new THREE.Mesh(g, M.siding(1, 1)); m.rotation.y = -Math.PI / 2; m.position.x = x; root.add(m);
        /* Henry (Dec 23, T173): "make sure their aren't gaps that you can see the inside from between the wall and ground". Only the two long walls had the lattice
           skirt from the floor down into the ground; under the end walls you looked in under the floor. Now all four sides have it. */
        if (!cfg.stilts && yb === F) quad([[x, -1.5, za], [x, -1.5, zb], [x, F, zb], [x, F, za]], M.skirt); } }
    /* Henry (Dec 23, T173): no gaps. The outside parts of a wall are found in 0.5 m steps, which left a slit up to 0.5 m wide beside a room that starts between two
       steps (Dining Hall, the corner at x -9.1). The leftover strips are closed exactly here; the wall pieces and their windows stay where they were. */
    for (const [z, out] of [[z0, -1], [z1, +1]]) { const es = [x0, x1, ...BODY.flatMap(r => [r[0], r[1]])].filter(v => v >= x0 && v <= x1).sort((p, q) => p - q);
      for (let i = 1; i < es.length; i++) { const ea = es[i - 1], eb = es[i], zo = z + out * 0.3; if (eb - ea < 0.02 || inBody((ea + eb) / 2, zo)) continue;
        for (const [n, v] of [[1, ea], [-1, eb]]) { if (Math.abs(v - x0) < 1e-6 || Math.abs(v - x1) < 1e-6) continue; const g = x0 + Math.floor((v - x0) / 0.5 + 1e-6) * 0.5; if (v - g < 0.005 || !inBody(g + 0.25, zo)) continue; const sa = n > 0 ? v : g, sb = n > 0 ? Math.min(g + 0.5, x1) : v;   // that whole step counted as inside
          if (sb - sa > 0.005 && !(cfg.openLong || []).some(o => o.side === out && o.x0 < sb && o.x1 > sa)) quad([[sa, cfg.stilts ? F - 0.25 : -1.5, z], [sb, cfg.stilts ? F - 0.25 : -1.5, z], [sb, roofYx(sb, z), z], [sa, roofYx(sa, z), z]], M.siding((sb - sa) / 3, (roofYx(v, z) + 1.5) / 3)); } } }
  }
  /* T152 (Ghost IMG_8271/8273, Oct 2026, cabin 22; 360 s09 cabin 13): every deck post carries two diagonal knee braces up to the floor beam. They were meant to be
     diagonal here too, but the two rotations cancelled and they lay flat like cross bars; same length and place, now leaning out and up; end posts brace inward only (nothing sticks out past the deck). */
  if (cfg.stilts) { const stilt = (x0, x1, z0, z1) => { for (let x = x0 + 0.15; x <= x1 - 0.1; x += Math.max(1.8, (x1 - x0 - 0.3) / Math.round((x1 - x0) / 2.6))) for (const z of [z0 + 0.15, z1 - 0.15]) {
        beam(0.2, F + 1.5, 0.2, M.post, x, (F - 1.5) / 2, z);
        for (const sx of [-1, 1]) { if (x + sx * 0.7 < x0 || x + sx * 0.7 > x1) continue; const b = beam(0.09, 0.09, 1.1, M.post, x + sx * 0.38, F - 0.45, z); b.rotation.set(-Math.PI / 4, sx * Math.PI / 2, 0, 'YXZ'); } } };
    /* T194 (Dec 23; Ghost IMG_8271-8273, Oct 2026, under cabin 22): from below a raised cabin's floor is dark wood; the model showed the orange indoor floor and the
       furniture's bottoms. A dark board 2 cm under the floor, in the posts' colour and merged with them (no extra draw call). */
    for (const [x0, x1, z0, z1] of BODY) quad([[x0, F - 0.02, z0], [x1, F - 0.02, z0], [x1, F - 0.02, z1], [x0, F - 0.02, z1]], M.post);
    for (const [x0, x1, z0, z1] of BODY) stilt(x0, x1, z0, z1); for (const P of cfg.porches || []) if (!P.level) stilt(P.x0, P.x1, P.z0, P.z1); }
  /* Henry (Dec 11, T083a): door leaves. Each door is a group on the wall's outer face (local +z = out, +x = right seen from outside) holding one or two
     leaf groups on their hinge jambs. The leaf's outer face is exactly where the old flat door panel was, so a closed door looks the same from outside;
     its inside face takes the interior door colour (the old inside panel) in buildings with finished inner walls. Leaves are kept out of the merged
     building mesh (they move); a merged copy of the closed leaves draws them while all are shut (core/doors.js), so closed doors cost no draw calls. */
  const LEAVES = new THREE.Group(); LEAVES.name = 'doors';
  const finished = !!(cfg.interior && (cfg.interior.wallLower || cfg.interior.wallUpper)), LEAF_T = 0.045;
  const addLeaves = (d, n, at, c, Y, off, w, h, front, back) => {
    const fg = new THREE.Group(); fg.name = 'door-' + n + '-' + at.toFixed(2); fg.rotation.y = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 }[n];
    const o = off; if (n === '+z') fg.position.set(at, Y, c + o); else if (n === '-z') fg.position.set(at, Y, c - o); else if (n === '+x') fg.position.set(c + o, Y, at); else fg.position.set(c - o, Y, at);
    const nl = Array.isArray(d.leaves) ? d.leaves.length : (d.double || d.leaves === 2 || w >= 1.5 ? 2 : 1), lw = w / nl, swing = d.swing || 'in';
    for (let i = 0; i < nl; i++) { const left = nl === 2 ? i === 0 : (d.hinge || 'left') === 'left', sg = left ? 1 : -1;
      const leaf = new THREE.Group(); leaf.name = fg.name + '-leaf' + i; leaf.position.set(nl === 2 ? (i === 0 ? -w / 2 : w / 2) : sg * -w / 2, 0, 0);
      leaf.userData = { hinge: left ? 'left' : 'right', hingeSign: sg, swing, width: lw, height: h, axis: 'y', openAngle: sg * (swing === 'in' ? 1 : -1) * Math.PI / 2 };
      const m = new THREE.Mesh(new THREE.BoxGeometry(lw, h, LEAF_T), front); m.position.set(sg * lw / 2, h / 2, -LEAF_T / 2); m.userData.doorLeaf = true; leaf.add(m);
      if (back !== front) { const b = new THREE.Mesh(new THREE.PlaneGeometry(lw, h), back); b.rotation.y = Math.PI; b.position.set(sg * lw / 2, h / 2, -LEAF_T - 0.001); b.userData.doorLeaf = true; leaf.add(b); }
      doorParts(new THREE.Matrix4(), sg, lw, h, LEAF_T, d.style || LOOK.door, front, back, swing, leaf);   /* T152 */
      fg.add(leaf); }
    LEAVES.add(fg); };
  const backMat = c => finished ? mat({ color: new THREE.Color(c || '#8a6a4a'), emissive: new THREE.Color(c || '#8a6a4a'), emissiveIntensity: 0.35 }) : null;
  // doors on the outer long walls (T192: d.color = the leaf's own colour, both faces; the Rec Hall's white north doors, 360 s18)
  for (const d of cfg.doors || []) { const zs = BODY.filter(([a, b]) => d.along > a && d.along < b).map(r => d.side > 0 ? r[3] : r[2]); if (!zs.length) continue;
    const z = d.side > 0 ? Math.max(...zs) : Math.min(...zs);
    /* Henry (Dec 23, T173): no gaps: the shut leaf stands 5 mm clear of the wall, an upright hairline of daylight at both sides from close by; a jamb closes sides and top */
    if ((cutOf.get(d) || {}).used) { const hh = Math.min(2.1, cutOf.get(d).ytop - F), jz = z + d.side * 0.024;
      for (const sx of [-1, 1]) box(0.012, hh, 0.052, M.winFrame, d.along + sx * (d.w / 2 + 0.006), F + hh / 2, jz); box(d.w + 0.024, 0.012, 0.052, M.winFrame, d.along, F + hh + 0.006, jz);
      addLeaves(d, d.side > 0 ? '+z' : '-z', d.along, z, F, 0.05, d.w, hh, d.color ? mat({ color: new THREE.Color(d.color) }) : M.door, backMat(d.color) || M.door); part('door_casing', pm4(d.along, F + hh / 2, z, 0, d.side > 0 ? 0 : Math.PI), [d.w, hh, 0.07], hexOf(M.winFrame)); OPEN_IN.push({ x: d.along, y: F + hh / 2, z, w: d.w, h: hh, nx: 0, nz: Math.sign(d.side), door: true, leaf: true }); continue; }
    const p = new THREE.Mesh(new THREE.PlaneGeometry(d.w, 2.1), M.door); p.position.set(d.along, F + 1.05, z + d.side * 0.05); root.add(p); part('door_casing', pm4(d.along, F + 1.05, z, 0, d.side > 0 ? 0 : Math.PI), [d.w, 2.1, 0.07], hexOf(M.winFrame)); OPEN_IN.push({ x: d.along, y: F + 1.05, z, w: d.w, h: 2.1, nx: 0, nz: Math.sign(d.side), door: true }); }
  // ---- explicit windows / doors on any wall: {wall:'+x'|'-x'|'+z'|'-z', at, y (sill above floor), w, h, grid:[cols,rows], kind:'door', color}
  if (cfg.winList) { const ex = { x0: Math.min(...BODY.map(b => b[0])), x1: Math.max(...BODY.map(b => b[1])), z0: Math.min(...BODY.map(b => b[2])), z1: Math.max(...BODY.map(b => b[3])) };
    for (const o of cfg.winList) { const g = new THREE.Group(); const w = o.w || 1.0, h = o.h || (o.kind === 'door' ? 2.1 : 1.4), y = o.y ?? (o.kind === 'door' ? 0 : 0.9);
      const leafy = !seeWin(o) && (cutOf.get(o) || {}).used, paneM = o.kind === 'door' ? mat({ color: new THREE.Color(o.color || '#2c2118'), emissive: new THREE.Color(o.color || '#2c2118'), emissiveIntensity: 0.25 }) : M.win;
      const hl = leafy ? Math.min(h, cutOf.get(o).ytop - F - y) : h;
      if (leafy) addLeaves(o, o.wall, o.at, { '+x': ex.x1, '-x': ex.x0, '+z': ex.z1, '-z': ex.z0 }[o.wall], F + y, 0.02, w, hl, paneM, backMat(o.color) || paneM);   /* Henry (Dec 11, T083a): the pane becomes a leaf */
      else { const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), paneM); pane.position.set(0, h / 2, 0.02); g.add(pane); }
      const fixedLite = o.kind === 'door' && o.fixed && o.style === 'lite';   /* T186 (s36, the "5" door): a shut door that keeps its flat panel can still show its 9 small panes */
      if (fixedLite) { const gl = asPlain(new THREE.Mesh(new THREE.PlaneGeometry(w * 0.55, h * 0.36), mat({ color: PALETTE.trim.dark }))); gl.position.set(0, h * 0.7, 0.03); g.add(gl); }
      const detail = w >= 0.3 && !(o.kind === 'door' && h < 1.5);   /* T152: slivers (trim strips) and hatches keep their plain frame */
      const fr = (fw, fh, fx, fy) => { const b = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.07), M.winFrame); b.position.set(fx, fy, 0.05); if (detail) b.userData.partPlain = true; g.add(b); };
      const t = o.frame ?? 0.1; fr(w + 2 * t, t, 0, -t / 2); fr(w + 2 * t, t, 0, h + t / 2); fr(t, h, -w / 2 - t / 2, h / 2); fr(t, h, w / 2 + t / 2, h / 2);
      /* T183 (photo 2550fcaef2 / Ghost IMG_8628, Oct 2026, the Upper Office's front windows from inside; IMG_8315/8316, the Infirmary's back): two panes side by
         side that slide past each other. slider: true on a window draws that instead of one pane over the other; windows without it stay as they were. */
      const slider = o.slider === true && o.kind !== 'door';
      const [gc, gr] = o.grid || (o.kind === 'door' ? [1, 1] : slider ? [2, 1] : [1, 2]); for (let i = 1; i < gc; i++) fr(0.06, h, -w / 2 + w * i / gc, h / 2); for (let j = 1; j < gr; j++) fr(w, 0.06, 0, h * j / gr);
      const Y = F + y; if (o.wall === '+x') { g.position.set(ex.x1, Y, o.at); g.rotation.y = Math.PI / 2; } else if (o.wall === '-x') { g.position.set(ex.x0, Y, o.at); g.rotation.y = -Math.PI / 2; }
      else if (o.wall === '+z') g.position.set(o.at, Y, ex.z1); else { g.position.set(o.at, Y, ex.z0); g.rotation.y = Math.PI; }
      root.add(g);
      if (fixedLite) { g.updateMatrix(); doorParts(g.matrix.clone().multiply(pm4(-w / 2, 0, 0.055)), 1, w, h, LEAF_T, 'lite', paneM, paneM, 'in'); }
      if (detail) { g.updateMatrix(); const mid = g.matrix.clone().multiply(pm4(0, h / 2, 0));   /* T152 */
        if (o.kind !== 'door') winParts(mid, w, h, { t, grid: o.grid || [gc, gr], slider });
        else { if (Math.abs(t - 0.1) < 0.005) part('door_casing', mid, [w, h, 0.05], hexOf(M.winFrame)); else for (const [bw, bh, x, y] of [[w + 2 * t, t, 0, h / 2 + t / 2], [t, h, -w / 2 - t / 2, 0], [t, h, w / 2 + t / 2, 0]]) part('beam', mid.clone().multiply(pm4(x, y, 0.045)), [bw, bh, 0.07], hexOf(M.winFrame));
          if (Y > F + 0.05) part('beam', mid.clone().multiply(pm4(0, -h / 2 - t / 2, 0.045)), [w + 2 * t, t, 0.07], hexOf(M.winFrame)); } }   // raised doors keep their sill board
      /* Henry (Dec 10 area review, T057): inside: false = the opening leads into a room the model does not have yet (senior cabins' 2nd-floor
         staff-room doors in the gable ends), so it gets no inside face: no door hanging in the air on the main room's wall. */
      if (o.inside !== false) { const nx = o.wall === '+x' ? 1 : o.wall === '-x' ? -1 : 0, nz = o.wall === '+z' ? 1 : o.wall === '-z' ? -1 : 0; OPEN_IN.push({ x: g.position.x, y: Y + hl / 2, z: g.position.z, w, h: hl, nx, nz, door: o.kind === 'door', color: o.color, leaf: !!leafy, see: seeWin(o) }); } } }
  /* T183 (Ghost 'Photo Oct 03 2026, 1 31 08 / 11 / 16 PM', the building behind the "Welcome to Lohikan" sign): the lower storey is grey split-face concrete block,
     3 cm proud of the boards above it (the 2019 LiDAR even hit the ledge). cfg.lowerWall = { top: height over the building's ground }: a block skin round the four
     outer walls, down into the ground, with a hole for every door and window of cfg.winList / cfg.doors (one-room bodies only). */
  /* T184 (Ghost IMG_8256 + 'Photo Oct 02 2026, 5 49 19 PM', cabins 10 and 11): below a straight seam 0.25 m under the floor the walls are smooth painted dark brown
     panels down to the ground, on all sides. lowerWall.panel: true = that instead of the concrete block. */
  if (cfg.lowerWall) { const PANEL = !!cfg.lowerWall.panel, top = cfg.lowerWall.top, E3 = 0.03, bm = PANEL ? mat({ color: PALETTE.siding.darkbrown[0], roughness: 0.8 }) : mat({ map: rep(blockTexture(), 1, 1), roughness: 0.95 }), hol = [...(cfg.winList || []).map(o => { const w = o.w || 1.0, h = o.h || (o.kind === 'door' ? 2.1 : 1.4), y = F + (o.y ?? (o.kind === 'door' ? 0 : 0.9)); return [o.wall, o.at - w / 2, o.at + w / 2, y, y + h]; }),
      ...(cfg.doors || []).map(d => [d.side > 0 ? '+z' : '-z', d.along - d.w / 2, d.along + d.w / 2, F, F + 2.1])];
    for (const [n, c, a0, a1, ry3] of [['+z', EXT.z1, EXT.x0, EXT.x1, 0], ['-z', EXT.z0, EXT.x0, EXT.x1, 0], ['+x', EXT.x1, EXT.z0, EXT.z1, 1], ['-x', EXT.x0, EXT.z0, EXT.z1, 1]]) { const sg = n[0] === '+' ? 1 : -1, sh = new THREE.Shape();
      sh.moveTo(a0 - E3, -1.5); sh.lineTo(a1 + E3, -1.5); sh.lineTo(a1 + E3, top); sh.lineTo(a0 - E3, top); sh.lineTo(a0 - E3, -1.5);
      for (const [w, h0, h1, y0, y1] of hol) { if (w !== n || y0 > top - 0.05) continue; const q = new THREE.Path(), yt = Math.min(y1, top - 0.02); q.moveTo(h0, y0); q.lineTo(h0, yt); q.lineTo(h1, yt); q.lineTo(h1, y0); q.lineTo(h0, y0); sh.holes.push(q); }
      const g = new THREE.ShapeGeometry(sh), uv = g.attributes.uv, pp = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / 1.625, pp.getY(i) / 1.625);
      const m = new THREE.Mesh(g, bm); if (ry3) { m.rotation.y = -Math.PI / 2; m.position.x = c + sg * E3; } else m.position.z = c + sg * E3; root.add(m);
      const lm = PANEL ? bm : mat({ color: PALETTE.block.face }); if (ry3) box(E3, 0.02, a1 - a0 + 2 * E3, lm, c + sg * E3 / 2, top - 0.01, (a0 + a1) / 2); else box(a1 - a0, 0.02, E3, lm, (a0 + a1) / 2, top - 0.01, c + sg * E3 / 2); } }
  /* T183 (same photos; Ghost IMG_8315/8316, Oct 2026, the Infirmary): white upright boards on the outside corners. cfg.cornerBoards = { y0, w, corners: ['+x-z', ...] } */
  if (cfg.cornerBoards) { const { y0 = F, w = 0.14, corners = ['+x+z', '+x-z', '-x+z', '-x-z'] } = cfg.cornerBoards, t = 0.03;
    for (const c of corners) { const sx = c[0] === '+' ? 1 : -1, sz = c[2] === '+' ? 1 : -1, x = sx > 0 ? EXT.x1 : EXT.x0, z = sz > 0 ? EXT.z1 : EXT.z0, y1 = roofYx(x - sx * 0.02, z) - 0.02, h = y1 - y0;
      box(w + t, h, t, M.winFrame, x + sx * (t - (w + t) / 2), (y0 + y1) / 2, z + sz * t / 2); box(t, h, w, M.winFrame, x + sx * t / 2, (y0 + y1) / 2, z - sz * w / 2); } }
  /* T186 (real 360 s36, the front of Cabin 5 under the Lower Office's deck). All y over the building's ground.
     cfg.closets = [{ x0, x1, z1, y0, y1 }]: a boarded cupboard against the '+z' wall, its whole front a dark door with white corner posts and three pale hinges.
     cfg.slabs = [{ x0, x1, z0, z1, y }]: a flat paved step, y = its top. cfg.wallBenches = [{ at, y, len }]: a weathered plank bench with a back, against the '+z' wall. */
  for (const c of cfg.closets || []) { const bm = mat({ color: PALETTE.siding.darkbrown[0], roughness: 0.8 }), z0 = EXT.z1, w = c.x1 - c.x0, h = c.y1 - c.y0, ym = (c.y0 + c.y1) / 2;
    box(w, h, c.z1 - z0, bm, (c.x0 + c.x1) / 2, ym, (z0 + c.z1) / 2); for (const x of [c.x0 + 0.05, c.x1 - 0.05]) beam(0.1, h, 0.1, M.rail, x, ym, c.z1 + 0.01);
    box(0.012, h - 0.1, 0.01, mat({ color: PALETTE.trim.dark }), c.x1 - 0.42, ym, c.z1 + 0.003); for (const t of [0.2, 0.55, 0.93]) box(0.26, 0.05, 0.02, M.rail, c.x0 + 0.33, c.y1 - 2.15 * (1 - t) - 0.05, c.z1 + 0.01); }
  for (const s of cfg.slabs || []) box(s.x1 - s.x0, 0.8, s.z1 - s.z0, stepMat('concrete'), (s.x0 + s.x1) / 2, s.y - 0.4, (s.z0 + s.z1) / 2);
  for (const b of cfg.wallBenches || []) { const wm = mat({ color: PALETTE.wood.weathered }), z = EXT.z1 + 0.22, n = 0.045;
    for (let i = 0; i < 3; i++) beam(b.len, n, 0.12, wm, b.at, b.y + 0.43, z + i * 0.14); for (let i = 0; i < 3; i++) beam(b.len, 0.11, n, wm, b.at, b.y + 0.56 + i * 0.135, z - 0.08);
    for (const s of [-1, 1]) { const x = b.at + s * (b.len / 2 - 0.12); beam(0.09, 1.2, 0.07, wm, x, b.y + 0.28, z - 0.03); beam(0.09, 0.8, 0.09, wm, x, b.y + 0.005, z + 0.27); beam(0.07, 0.09, 0.36, wm, x, b.y + 0.36, z + 0.13); } }
  /* T184 (Ghost IMG_8256, Oct 2026): the "10" plate and the "SUN MOUNTAIN" board on cabin 10's west end. cfg.signs = [{ wall, at, y (centre over the floor), w, h, text,
     bg, fg, octagon }]: a thin board on an outer wall with painted letters. */
  for (const o of cfg.signs || []) { const tex = T(256, Math.max(32, Math.round(256 * o.h / o.w)), (g, w, h) => { g.fillStyle = o.bg || '#ece9e1'; g.fillRect(0, 0, w, h); g.fillStyle = o.fg || '#141210'; g.textAlign = 'center'; g.textBaseline = 'middle';
      let fs = h * 0.8; g.font = `bold ${fs}px sans-serif`; const tw = g.measureText(o.text).width; if (tw > w * 0.9) fs *= w * 0.9 / tw; g.font = `bold ${fs}px sans-serif`; g.fillText(o.text, w / 2, h * 0.53); });
    const a = o.w / 2, b = o.h / 2, c = o.octagon ? Math.min(a, b) * 0.4 : 0, sh = new THREE.Shape(); sh.moveTo(-a + c, -b); for (const [x, y] of [[a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]]) sh.lineTo(x, y);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }), uv = g.attributes.uv, pp = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pp.getX(i) + a) / o.w, (pp.getY(i) + b) / o.h);
    const m = new THREE.Mesh(g, mat({ map: tex })), out = o.wall[0] === '+' ? 1 : -1; if (o.wall[1] === 'x') { m.position.set((out > 0 ? EXT.x1 : EXT.x0) + out * 0.05, F + o.y, o.at); m.rotation.y = out * Math.PI / 2; } else { m.position.set(o.at, F + o.y, (out > 0 ? EXT.z1 : EXT.z0) + out * 0.05); if (out < 0) m.rotation.y = Math.PI; } root.add(m); }
  /* T184 (Ghost 'Photo Oct 02 2026, 5 49 19 PM', cabin 10's back eave): the white ends of the rafters show under the eave. cfg.rafterTails = [{ side: '-z' | '+z', x0, x1, step }]:
     short white timbers from the wall out to the eave, in the trim material (no extra draw call). */
  for (const o of cfg.rafterTails || []) { const sg = o.side === '-z' ? -1 : 1, zw = sg < 0 ? EXT.z0 : EXT.z1, ze = sg < 0 ? zLo : zHi, n = Math.max(1, Math.round((o.x1 - o.x0) / (o.step || 0.6)));
    for (let i = 0; i <= n; i++) { const x = o.x0 + (o.x1 - o.x0) * i / n, y0 = roofYx(x, zw), y1 = roofYx(x, ze - sg * 0.02), d = Math.abs(ze - zw) + 0.04, t = beam(0.06, 0.14, Math.hypot(d, y1 - y0), M.trim, x, (y0 + y1) / 2 - 0.09, (zw + ze) / 2); t.rotation.x = -sg * Math.atan2(y1 - y0, d); } }
  /* T184 (Ghost IMG_8255, Oct 2026, the A-Frame): a white board with scallops hangs across the open front gable at the roof edge, in front of the set-back wall.
     cfg.gableBand = { end: '-x' | '+x', y (height over the building's ground) }; it runs from roof slope to roof slope. */
  if (cfg.gableBand) { const o = cfg.gableBand, sg = o.end === '+x' ? 1 : -1, x = sg * (L / 2 + 0.44); let za = 0, zb = 0; while (za > zLo && roofY(za) > o.y + 0.1) za -= 0.02; while (zb < zHi && roofY(zb) > o.y + 0.1) zb += 0.02;
    beam(0.06, 0.14, zb - za, M.trim, x, o.y, (za + zb) / 2); const v = new THREE.Mesh(new THREE.PlaneGeometry(zb - za, 0.24), mat({ map: rep(scallopTex(), (zb - za) / 1.2, 1), transparent: true, alphaTest: 0.5 }));
    v.position.set(x + sg * 0.035, o.y - 0.17, (za + zb) / 2); v.rotation.y = sg * Math.PI / 2; root.add(asPlain(v)); v.updateMatrix(); scallops(v.matrix.clone().multiply(pm4(0, 0.12, 0)), zb - za); }
  // ---- small sheds (e.g. outdoor bathrooms): {x0,x1,z0,z1,h,y0, doors:[{wall,at}]}
  for (const S of (cfg.sheds || []).filter(S => S.solid)) { const y0 = S.y0 ?? 0, h = S.h || 2.4, w = S.x1 - S.x0, d = S.z1 - S.z0, sx = (S.x0 + S.x1) / 2, sz = (S.z0 + S.z1) / 2;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.siding(w / 3, h / 3)); b.position.set(sx, y0 + h / 2, sz); root.add(b); box(w + 0.3, 0.12, d + 0.3, M.roof, sx, y0 + h + 0.06, sz);
    for (const o of S.doors || []) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 2.0), M.door); const e = 0.02;
      if (o.wall === '+z') p.position.set(o.at, y0 + 1.0, S.z1 + e); else if (o.wall === '-z') { p.position.set(o.at, y0 + 1.0, S.z0 - e); p.rotation.y = Math.PI; }
      else if (o.wall === '+x') { p.position.set(S.x1 + e, y0 + 1.0, o.at); p.rotation.y = Math.PI / 2; } else { p.position.set(S.x0 - e, y0 + 1.0, o.at); p.rotation.y = -Math.PI / 2; } root.add(p); } }
  /* Henry (Dec 13, T092; T083a: "have them open and close ... instead of just drifting through walls"): sheds were solid boxes with a flat door
     panel. Now (unless S.solid) each shed is four board walls (0.08 m) with a real doorway for every door, a hinged leaf like the kit doors
     (addLeaves: hinge left seen from outside, swing in, the T083 defaults), a concrete floor, a white toilet at the back (outdoor bathrooms)
     and a dark skirt 0.6 m down from the floor so it never shows a gap over sloping or cut ground. Door 0.8 x 2.0 m as before. */
  for (const S of (cfg.sheds || []).filter(S => !S.solid)) { const y0 = S.y0 ?? 0, h = S.h || 2.4, w = S.x1 - S.x0, d = S.z1 - S.z0, sx = (S.x0 + S.x1) / 2, sz = (S.z0 + S.z1) / 2, ST = 0.08, DW = 0.8, DH = 2.0;
    box(w + 0.3, 0.12, d + 0.3, M.roof, sx, y0 + h + 0.06, sz);
    box(w, 0.6, d, M.skirt, sx, y0 - 0.3, sz); box(w - 2 * ST, 0.06, d - 2 * ST, mat({ color: PALETTE.concrete }), sx, y0 + 0.03, sz);
    const back = { '+z': '-z', '-z': '+z', '+x': '-x', '-x': '+x' };
    for (const [n, c, a0, a1] of [['+z', S.z1, S.x0, S.x1], ['-z', S.z0, S.x0, S.x1], ['+x', S.x1, S.z0, S.z1], ['-x', S.x0, S.z0, S.z1]]) {
      const ds = (S.doors || []).filter(o => o.wall === n && o.at - DW / 2 > a0 + 0.05 && o.at + DW / 2 < a1 - 0.05).sort((p, q) => p.at - q.at), pcs = []; let a = a0;
      for (const o of ds) { pcs.push([a, o.at - DW / 2, y0, y0 + h], [o.at - DW / 2, o.at + DW / 2, y0 + DH, y0 + h]); a = o.at + DW / 2; }
      pcs.push([a, a1, y0, y0 + h]);
      const inw = (n[0] === '+' ? -1 : 1) * ST / 2;
      for (const [p0, p1, q0, q1] of pcs) { if (p1 - p0 < 0.01 || q1 - q0 < 0.01) continue; const L2 = p1 - p0, H2 = q1 - q0;
        if (n[1] === 'z') box(L2, H2, ST, M.siding(L2 / 3, H2 / 3), (p0 + p1) / 2, (q0 + q1) / 2, c + inw); else box(ST, H2, L2, M.siding(L2 / 3, H2 / 3), c + inw, (q0 + q1) / 2, (p0 + p1) / 2); }
      for (const o of ds) addLeaves(o, n, o.at, c, y0, 0, DW, DH, M.door, M.door);
      if (ds.length) {   // toilet against the wall opposite the (first) door
        const o = ds[0], bn = back[n], bc = { '+z': S.z1, '-z': S.z0, '+x': S.x1, '-x': S.x0 }[bn] + (bn[0] === '+' ? -1 : 1) * (ST + 0.3), wt = mat({ color: PALETTE.paint.white });
        const at = Math.min(Math.max(o.at, a0 + 0.35), a1 - 0.35);
        if (n[1] === 'z') { box(0.4, 0.42, 0.6, wt, at, y0 + 0.21, bc); } else { box(0.6, 0.42, 0.4, wt, bc, y0 + 0.21, at); } } } }
  // ---- free-standing straight stairways: {from:[x,z], to:[x,z], y0, y1, width} (y relative to the floor F)
  for (const st of cfg.stairways || []) { const [ax, az] = st.from, [bx, bz] = st.to, Y0 = F + st.y0, Y1 = F + st.y1, run = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round((Y1 - Y0) / 0.19)), ang = Math.atan2(bz - az, bx - ax), wdt = st.width || 1.1;
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; part('tread', pm4(ax + (bx - ax) * t, Y0 + (Y1 - Y0) * (i + 1) / n - 0.0225, az + (bz - az) * t, 0, -ang + Math.PI / 2), [wdt, 0.045, run / n + 0.04], PALETTE.wood.bench, { jitter: true }); const s2 = asPlain(box(run / n + 0.05, 0.06, wdt, M.deck, ax + (bx - ax) * t, Y0 + (Y1 - Y0) * (i + 1) / n - 0.03, az + (bz - az) * t)); s2.rotation.y = -ang; }
    for (const sd of [-1, 1]) { const ox = -Math.sin(ang) * sd * wdt / 2, oz = Math.cos(ang) * sd * wdt / 2, ln = Math.hypot(run, Y1 - Y0);
      for (const hy of [0.0, 0.95]) { const r = beam(ln, hy ? 0.07 : 0.22, hy ? 0.07 : 0.06, hy ? M.rail : M.post, (ax + bx) / 2 + ox, (Y0 + Y1) / 2 + hy, (az + bz) / 2 + oz); r.rotation.order = 'YZX'; r.rotation.y = -ang; r.rotation.z = Math.atan2(Y1 - Y0, run); }
      /* IMG_8274/8275 (Oct 2026, the Condo's stairs): a middle rail under the hand rail and a post at both ends of each side */
      const rM = M.rail; tim(ln, 0.09, 0.04, rM, (ax + bx) / 2 + ox, (Y0 + Y1) / 2 + 0.5, (az + bz) / 2 + oz, 0, -ang, Math.atan2(Y1 - Y0, run));
      for (const t of [0.04, 0.96]) tim(0.09, 1.0, 0.09, rM, ax + (bx - ax) * t + ox, Y0 + (Y1 - Y0) * t + 0.42, az + (bz - az) * t + oz, 0, -ang);
      if (st.y0 > 0.3) beam(0.15, Y0 + 1.5, 0.15, M.post, ax + ox, (Y0 - 1.5) / 2, az + oz); } }
  // ---- roof: one plane per profile segment, full length + overhang; gable trim at both ends; eave trim; ridge cap
  const oh = 0.5; const xMin = Math.min(...PARTS.map(q => q.x0)), xMax = Math.max(...PARTS.map(q => q.x1));
  if (cfg.hip) { /* T183: see profAt above. Two long slopes, two end slopes, fascia boards on all four edges and the boarded soffit the photo shows under them. */
    const a = -L / 2, b = L / 2, z0 = PROF[0][0], z1 = PROF[PROF.length - 1][0], e = HIPE, r = HIPR, zr = PROF.reduce((u, v) => v[1] > u[1] ? v : u)[0], ra = a + cfg.hip, rb = b - cfg.hip;
    const slope = (pts, along, up) => { const g = new THREE.BufferGeometry(), ix = pts.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]; g.setAttribute('position', new THREE.Float32BufferAttribute(ix.flatMap(i => pts[i]), 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(ix.flatMap(i => [along(pts[i]) / L, up(pts[i]) / cfg.wid * 2]), 2)); g.computeVertexNormals(); root.add(new THREE.Mesh(g, M.roof)); };
    slope([[a, e, z0], [b, e, z0], [rb, r, zr], [ra, r, zr]], p => p[0], p => p[2] - z0); slope([[a, e, z1], [b, e, z1], [rb, r, zr], [ra, r, zr]], p => p[0], p => z1 - p[2]);
    slope([[a, e, z0], [a, e, z1], [ra, r, zr]], p => p[2], p => p[0] - a); slope([[b, e, z0], [b, e, z1], [rb, r, zr]], p => p[2], p => b - p[0]);
    for (const z of [z0, z1]) beam(L + 0.06, 0.2, 0.06, M.trim, 0, e - 0.09, z); for (const x of [a, b]) beam(0.06, 0.2, z1 - z0, M.trim, x, e - 0.09, (z0 + z1) / 2);
    const so = mat({ color: PALETTE.wood.weathered }), W = EXT; for (const [w, d, x, z] of [[L, W.z0 - z0, 0, (W.z0 + z0) / 2], [L, z1 - W.z1, 0, (W.z1 + z1) / 2], [W.x0 - a, W.z1 - W.z0, (W.x0 + a) / 2, (W.z0 + W.z1) / 2], [b - W.x1, W.z1 - W.z0, (W.x1 + b) / 2, (W.z0 + W.z1) / 2]]) box(w, 0.02, d, so, x, e - 0.17, z); }
  else for (const q of PARTS) { const P = q.profile, a = q.x0 - (q.x0 <= xMin + 1e-6 ? oh : 0), b = q.x1 + (q.x1 >= xMax - 1e-6 ? oh : 0), cxp = (a + b) / 2;
    for (let i = 1; i < P.length; i++) { const [z0, h0] = P[i - 1], [z1, h1] = P[i];
      quad([[a, h0, z0], [b, h0, z0], [b, h1, z1], [a, h1, z1]], M.roof);
      for (const x of [a, b]) { if (x === b && q.rakeMaxZ != null && z0 >= q.rakeMaxZ - 1e-6) continue;   /* T115h (photo p00617): the east rake board stops where the flat end roof takes over */
        if (PARTS.some(o => o !== q && Math.abs((x === a ? o.x1 : o.x0) - (x === a ? q.x0 : q.x1)) < 1e-6 && ry(o.profile, (z0 + z1) / 2) >= ry(P, (z0 + z1) / 2) - 0.05)) continue;
        const len = Math.hypot(z1 - z0, h1 - h0); const t = beam(0.12, 0.24, len, M.trim, x, (h0 + h1) / 2 - 0.05, (z0 + z1) / 2); t.rotation.x = -Math.atan2(h1 - h0, z1 - z0); } }
    /* Henry (Dec 17, T130f): "roofs too low ... you can't walk under it". Photo p00617 (Oct 2026): at the Senior Dining Hall's porches the
       porch's own gable roof takes over the eave: no main eave board or scallops cross the porch opening, you walk straight in to the door.
       Here the main fascia and eave scallops ran on through every gable porch with roofBack, ~0.25-0.5 m under the eave, i.e. ~1.5 m over
       the porch deck in the viewer. They now stop at the porch roof's sides (the porch roof's span along the eave, 0.3 m overhang). */
    const eaveRuns = z => { const gaps = (cfg.porches || []).filter(Q => Q.roof && Q.roofType === 'gable' && Q.roofBack && (Q.roofDir || '+z')[1] === 'z' && ((Q.roofDir || '+z')[0] === '+') === (z > 0)).map(Q => [Q.x0 - 0.3, Q.x1 + 0.3]).sort((u, w) => u[0] - w[0]);
      const out = []; let s0 = a; for (const [g0, g1] of gaps) { if (g1 <= s0 || g0 >= b) continue; if (g0 > s0 + 0.05) out.push([s0, g0]); s0 = Math.max(s0, g1); } if (b > s0 + 0.05) out.push([s0, b]); return out; };
    if (!q.noEave)   /* T184: a roof part that runs into another building's roof (the A-Frame's south wing) has no board along its edges */
      for (const [z, h] of [P[0], P[P.length - 1]]) for (const [ra, rb] of eaveRuns(z)) beam(rb - ra, 0.28, 0.1, M.trim, (ra + rb) / 2, h - 0.1, z);
    /* Photo p00617 (Oct 2026, T115f): the Senior Dining Hall's eaves carry a white scalloped trim board under the fascia all along the
       building. cfg.eaveScallop: a scalloped white strip (the porch valance pattern) hangs ~0.3 m under both eave edges of every roof part. */
    if (cfg.eaveScallop) for (const [z, h] of [P[0], P[P.length - 1]]) for (const [ra, rb] of eaveRuns(z)) { const v = new THREE.Mesh(new THREE.PlaneGeometry(rb - ra, 0.34), mat({ map: rep(scallopTex(), (rb - ra) / 1.2, 1), transparent: true, alphaTest: 0.5 }));
      v.position.set((ra + rb) / 2, h - 0.36, z + Math.sign(z) * (cfg.eaveScallopOff || 0)); root.add(asPlain(v)); scallops(pm4((ra + rb) / 2, h - 0.19, z + Math.sign(z) * (cfg.eaveScallopOff || 0)), rb - ra); }   /* T115c: eaveScallopOff moves it out past a porch valance on the same line (Dining Hall) */
    /* T115c (Dining Hall 360 s24): cfg.gableScallop: the same white scalloped strip under the rake trim of both outer gable ends. */
    if (cfg.gableScallop) for (const x of [a, b]) { if (x > xMin - oh + 1e-6 && x < xMax + oh - 1e-6) continue;
      for (let i = 1; i < P.length; i++) { if (x === b && q.rakeMaxZ != null && P[i - 1][0] >= q.rakeMaxZ - 1e-6) continue; const [z0, h0] = P[i - 1], [z1, h1] = P[i], al = Math.atan2(h1 - h0, z1 - z0), len = Math.hypot(z1 - z0, h1 - h0);
        const v = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.3), mat({ map: rep(scallopTex(), len / 1.2, 1), transparent: true, alphaTest: 0.5 }));
        v.rotation.set(0, -Math.PI / 2, al, 'YZX'); v.position.set(x + (x < cxp ? -0.08 : 0.08), (h0 + h1) / 2 - 0.05 - 0.27 * Math.cos(al), (z0 + z1) / 2 + 0.27 * Math.sin(al)); root.add(asPlain(v)); v.updateMatrix(); scallops(v.matrix.clone().multiply(pm4(0, 0.15, 0)), len); } }
    const tp = P.reduce((u, v) => v[1] > u[1] ? v : u); box(b - a, 0.18, 0.5, mat({ color: 0x3d4043 }), cxp, tp[1] + 0.05, tp[0]); }
  /* Henry (Dec 19 map note, T115h): "i can see the inside if the dinning hall from here". Where two roof parts of different height meet over
     connected rooms (Dining Hall x 12.5) nothing closed the upright gap between the two roofs, so from the road and from above you looked
     in through a long triangle up to ~1.3 m high. cfg.roofStepWall (opt-in) closes it with the outside siding. */
  if (cfg.roofStepWall) for (const q of PARTS) for (const o of PARTS) { if (Math.abs(q.x1 - o.x0) > 1e-6) continue; const x = q.x1;
    const hi = z => Math.max(ry(q.profile, z), ry(o.profile, z)), lo = z => Math.min(ry(q.profile, z), ry(o.profile, z)), zs = [];
    const cand = BODY.flatMap(r => [r[2] + 0.012, r[3] - 0.012]); for (let z = zLo; z <= zHi; z += 0.25) cand.push(z);   // room corners too, so no slit is left beside the end walls
    for (const z of cand.sort((u, w) => u - w)) if (inBody(x - 0.1, z) && inBody(x + 0.1, z)) zs.push(z);
    for (let i = 1; i < zs.length; i++) { const u = zs[i - 1], w = zs[i]; if (w - u > 0.26 || Math.max(hi(u) - lo(u), hi(w) - lo(w)) < 0.02) continue;
      quad([[x, lo(u) - 0.05, u], [x, lo(w) - 0.05, w], [x, hi(w), w], [x, hi(u), u]], M.siding(0.08, Math.max(0.05, (hi(u) - lo(u)) / 3))); } }
  const top = PROF.reduce((a, b) => b[1] > a[1] ? b : a);
  for (const x of [...(cfg.vents || []), ...(cfg.kitchenVents || [])]) { const z = top[0] + 1.2; const v = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.0, 12), M.vent); v.position.set(x, roofY(z) + 0.4, z); root.add(v);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 12), M.vent); c.position.set(x, roofY(z) + 0.95, z); root.add(c); }
  /* T115c (Dining Hall 360 s24 + drone 360 s13): cfg.stacks = tall thin metal pipes through the roof: {x, z, h above the roof, r, cap 'mushroom'} */
  for (const s of cfg.stacks || []) { const y = roofYx(s.x, s.z), r = s.r || 0.1, p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, s.h + 0.3, 10), M.vent); p.position.set(s.x, y - 0.15 + (s.h + 0.3) / 2, s.z); root.add(p);
    if (s.cap === 'mushroom') { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.32, 14), M.vent); k.position.set(s.x, y + s.h + 0.16, s.z); root.add(k);
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.vent); d.position.set(s.x, y + s.h + 0.32, s.z); root.add(d); } }
  // ---- porches: deck, skirt, posts + railing on the outer edges, white valance, small roof if not under the main roof, stairs
  const FLIGHTS = [];
  const steps = Math.max(2, Math.round(F / 0.18)), rise = F / steps, run = 0.28;
  /* T115h: height of an east-end porch roof with P.roofBlend (= x of the main roof's edge): its own nearly flat plane, but never above the main
     porch roof where that slopes down to the shared plaza eave, and tucked just under the main roof up to its edge. */
  const blendY = (P, x, z) => { const y = P.roofH - (P.roofDrop ?? 0.4) * (x - P.x0) / (P.x1 + (P.roofOut ?? 0.3) - P.x0), m = roofYx(P.x0, z);
    return x < P.roofBlend - 1e-6 ? Math.min(y, m - 0.04) : z > 0 ? Math.min(y, m) : y; };
  for (const P of cfg.porches || []) { const { x0, x1, z0, z1 } = P; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; const F = cfg.floor + (P.level || 0);
    const steps = Math.max(2, Math.round(F / 0.18)), rise = F / steps, run = 0.28;
    if (!P.noDeck) box(x1 - x0, 0.15, z1 - z0, M.deck, cx, F - 0.07, cz);
    if (P.stilts) for (let x = x0 + 0.15; x <= x1 - 0.1; x += Math.max(1.6, (x1 - x0 - 0.3) / Math.max(1, Math.round((x1 - x0) / 2.4)))) for (let z = z0 + 0.15; z <= z1 - 0.1; z += Math.max(1.6, (z1 - z0 - 0.3) / Math.max(1, Math.round((z1 - z0) / 2.4)))) {
      beam(0.18, F + 1.5, 0.18, M.post, x, (F - 1.5) / 2, z); for (const sx of [-1, 1]) { if (x + sx * 0.7 < x0 || x + sx * 0.7 > x1) continue; const b = beam(0.08, 0.08, 1.0, M.post, x + sx * 0.34, F - 0.42, z); b.rotation.set(-Math.PI / 4, sx * Math.PI / 2, 0, 'YXZ'); } }
    /* T186 (real 360 s36): the deck stands on white posts and is open underneath (no lattice skirt). P.pillars = [[x, z, top of its round concrete pier over the building's
       ground (optional)], ...]. */
    for (const [px, pz, pier] of P.pillars || []) { const yb = pier ?? -1.5; beam(0.18, F - 0.15 - yb, 0.18, M.rail, px, (F - 0.15 + yb) / 2, pz);
      if (pier != null) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, pier + 1.5, 16), stepMat('concrete')); c.position.set(px, (pier - 1.5) / 2, pz); root.add(c); } }
    if (P.level && !P.noPosts) for (const [px, pz] of [[x0 + 0.2, z0 + 0.2], [x1 - 0.2, z0 + 0.2], [x0 + 0.2, z1 - 0.2], [x1 - 0.2, z1 - 0.2]]) beam(0.2, F + 1.5, 0.2, M.post, px, (F - 1.5) / 2, pz);
    const under = !P.roof; const ceilAt = (x, z) => under ? roofY(z) : P.roofBlend != null ? blendY(P, x, z) - 0.05 : (P.roofH ? P.roofH - (P.roofDrop ?? 0.4) - 0.05 : F + 2.7);
    // outer edges = edges not touching the body
    const edges = [['+z', [x0, z1], [x1, z1]], ['-z', [x0, z0], [x1, z0]], ['+x', [x1, z0], [x1, z1]], ['-x', [x0, z0], [x0, z1]]]
      .filter(([e, a, b]) => { const mx = (a[0] + b[0]) / 2 + (e === '+x' ? .3 : e === '-x' ? -.3 : 0), mz = (a[1] + b[1]) / 2 + (e === '+z' ? .3 : e === '-z' ? -.3 : 0); return !inBody(mx, mz) && !(cfg.porches || []).some(Q => Q !== P && mx > Q.x0 && mx < Q.x1 && mz > Q.z0 && mz < Q.z1); });
    for (const [e, a, b] of edges) { const horiz = e[1] === 'z'; const len = horiz ? b[0] - a[0] : b[1] - a[1]; const inset = 0.2 * (e[0] === '+' ? -1 : 1);
      const at = t => horiz ? [t, a[1] + inset] : [a[0] + inset, t]; const t0 = horiz ? a[0] : a[1], t1 = t0 + len;
      if (!P.level && !cfg.stilts && !P.stilts && !P.noDeck && !P.pillars) quad(horiz ? [[x0, -1.5, a[1]], [x1, -1.5, a[1]], [x1, F - 0.15, a[1]], [x0, F - 0.15, a[1]]] : [[a[0], -1.5, z0], [a[0], -1.5, z1], [a[0], F - 0.15, z1], [a[0], F - 0.15, z0]], M.skirt);
      /* Henry (Dec 12, T105): "I cannot enter cabins". With an even number of post bays a porch post stood in the middle of the stair opening
         (junior cabins' centred stairs, senior front stairs) and blocked the way up. A post that would fall in a stair opening moves to its nearer side. */
      /* T183: P.openings [{edge, at, width}] = a gap in the railing where a free-standing stairway (cfg.stairways) arrives, without adding a porch stair */
      const EXITS = [...(P.stairs || []), ...(P.openings || [])];
      const sgap = EXITS.filter(s => s.edge === e).map(s => [s.at - s.width / 2, s.at + s.width / 2]);
      const offGap = t => { for (const [g0, g1] of sgap) if (t > g0 - 0.12 && t < g1 + 0.12) return t - g0 < g1 - t ? g0 - 0.12 : g1 + 0.12; return t; };
      const n = Math.max(1, Math.round(len / (P.postStep || (P.open ? 1.8 : 3.2)))); if (!P.noPosts && P.railStyle !== 'bench') for (let k = 0; k <= n; k++) { const [px, pz] = at(offGap(t0 + 0.15 + (len - 0.3) * k / n)); const pt = P.open ? F + 1.0 : ceilAt(px, pz), pb = P.noDeck ? -1.5 : F; beam(P.open ? 0.12 : 0.2, pt - pb, P.open ? 0.12 : 0.2, P.railColor || P.open ? M.rail : M.post, px, (pb + pt) / 2, pz); }   /* Henry (Dec 23, T171): rail posts white (also the ~1 m posts of a small landing without a rail between them); posts that carry a roof stay brown unless railColor */
      const gaps = EXITS.filter(s => s.edge === e).map(s => [s.at - s.width / 2, s.at + s.width / 2]).sort((p, q) => p[0] - q[0]);
      /* T186 (real 360 s36 + Ghost 'Photo Oct 02 2026, 5 34 34 PM', the Lower Office's lake-side deck): a low white railing: a wide flat board at seat height (people sit
         on it) on square posts ~1.35 m apart, no middle rail and no bars. P.railStyle 'bench', P.railH = its height (default 0.58 m). */
      if (P.rail && P.railStyle === 'bench') { const hR = P.railH ?? 0.58, io = 0.12 * (e[0] === '+' ? -1 : 1), q = t => horiz ? [t, a[1] + io] : [a[0] + io, t]; let s0 = t0;
        for (const g of [...gaps, [t1, t1]]) { const sa = s0, sb = g[0]; s0 = g[1]; if (sb - sa < 0.3) continue; const L2 = sb - sa, [mx, mz] = q((sa + sb) / 2), k = Math.max(1, Math.round((L2 - 0.12) / 1.35));
          beam(horiz ? L2 : 0.2, 0.05, horiz ? 0.2 : L2, M.rail, mx, F + hR - 0.025, mz); for (let i = 0; i <= k; i++) { const [px, pz] = q(sa + 0.06 + (L2 - 0.12) * i / k); beam(0.1, hR - 0.05, 0.1, M.rail, px, F + (hR - 0.05) / 2, pz); } } }
      if (P.pillars) beam(horiz ? len : 0.05, 0.22, horiz ? 0.05 : len, M.rail, horiz ? (t0 + t1) / 2 : a[0], F - 0.12, horiz ? a[1] : (t0 + t1) / 2);   /* T186: the white board along the deck's edge (s36) */
      if (P.rail && P.railStyle !== 'bench') { let s0 = t0; for (const g of [...gaps, [t1, t1]]) { const sa = s0, sb = g[0]; s0 = g[1]; if (sb - sa < 0.3) continue;
        const [mx, mz] = at((sa + sb) / 2); const L2 = sb - sa; asPlain(box(horiz ? L2 : 0.09, 0.09, horiz ? 0.09 : L2, M.rail, mx, F + 0.95, mz));
        const on = t => { const [ax, az] = at(t); return (cfg.porches || []).some(Q => Q !== P && (Q.level || 0) === (P.level || 0) && Q.rail && ax > Q.x0 - 0.01 && ax < Q.x1 + 0.01 && az > Q.z0 - 0.01 && az < Q.z1 + 0.01); };
        const RA = sa === t0 && on(t0 - 0.05) ? 0 : 0.12, RB = sb === t1 && on(t1 + 0.05) ? 0 : 0.12, la = L2 - RA - RB, [mx1, mz1] = at(sa + RA + la / 2);   /* T152: the detailed rails end inside the corner posts (0.15 m from the corner) instead of poking out past them; where the next porch carries the rail on, they run through */
        { const rM = M.rail; tim(horiz ? la : 0.13, 0.035, horiz ? 0.13 : la, rM, mx1, F + 0.9775, mz1); tim(horiz ? la : 0.04, 0.09, horiz ? 0.04 : la, rM, mx1, F + 0.915, mz1); tim(horiz ? la : 0.05, 0.07, horiz ? 0.05 : la, rM, mx1, F + 0.1, mz1); }   /* IMG_8273: the top rail is a board on edge under a flat cap (top at the same height as the plain rail) */
        asPlain(box(horiz ? L2 : 0.06, 0.06, horiz ? 0.06 : L2, M.rail, mx, F + 0.1, mz));
        if (P.railStyle === 'x') { const nseg = Math.max(1, Math.round(L2 / 1.6)), sl = L2 / nseg; for (let k = 0; k < nseg; k++) { const [cx2, cz2] = at(sa + sl * (k + 0.5)); const dl = Math.hypot(sl, 0.85), ang = Math.atan2(0.85, sl);
            for (const sg of [1, -1]) { const lap = sg * 0.018, s2 = la / nseg, a2 = Math.atan2(0.72, s2), d2 = Math.hypot(s2, 0.72), [px2, pz2] = at(sa + RA + s2 * (k + 0.5)); tim(horiz ? d2 : 0.036, 0.085, horiz ? 0.036 : d2, M.rail, px2 + (horiz ? 0 : lap), F + 0.5, pz2 + (horiz ? lap : 0), horiz ? 0 : sg * a2, 0, horiz ? sg * a2 : 0);   /* IMG_8273: 2x4 braces lapped at the crossing */
              const d = asPlain(box(horiz ? dl : 0.06, 0.07, horiz ? 0.06 : dl, M.rail, cx2, F + 0.52, cz2)); if (horiz) d.rotation.z = sg * ang; else d.rotation.x = sg * ang; }
            const [ex, ez] = at(sa + sl * k); asPlain(box(0.1, 0.9, 0.1, M.rail, ex, F + 0.5, ez));
            const ends = k === 0 ? (sa > t0 + 0.01 ? [0] : []) : [k]; if (k === nseg - 1 && sb < t1 - 0.01) ends.push(nseg);   /* a post at the stair opening; at a corner the porch post is already there */
            for (const e2 of ends) { const [qx, qz] = at(sa + RA + la * e2 / nseg); tim(0.09, 0.9, 0.09, M.rail, qx, F + 0.47, qz); } } }
        else for (let t = sa + 0.12; t < sb; t += 0.14) { const [bx, bz] = at(t); asPlain(box(0.035, 0.85, 0.035, M.rail, bx, F + 0.52, bz)); if (t > sa + RA && t < sb - RB) tim(0.035, 0.85, 0.035, M.rail, bx, F + 0.52, bz); } } }
      /* Henry (Dec 17, T130f): "porches that are elevated too high or roofs too low ... you can't walk under it". Photo p00617 (Oct 2026,
         Senior Dining Hall): the scalloped trim sits right at the eave line and you walk under it freely. The valance under a main-roof
         porch edge was 0.55 m tall from 0.03 m under the roof down to its scallop tips ~0.39 m under it, so the clear height at the porch
         front was ~0.4 m less than the roof. Now it is the same 0.3 m strip as the gable porches (the p00617 valance): top at the roof line,
         scallop tips 0.2 m under it. P.valanceDrop (m, default 0) hangs it lower where a photo shows a deeper header (none so far). */
      if (white && under && !P.open) { const val = T(256, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#ece9e1'; g.fillRect(0, 0, w, h * 0.45); for (let x = 0; x < w; x += 32) { g.beginPath(); g.arc(x + 16, h * 0.45, 14, 0, Math.PI); g.fill(); } });
        const [mx, mz] = at((t0 + t1) / 2); const [ox, oz] = horiz ? [0, a[1] - inset] : [a[0] - inset, 0]; const vy = ceilAt(horiz ? mx : a[0], horiz ? a[1] : mz) - 0.16 - (P.valanceDrop || 0);
        const v = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.3), mat({ map: rep(val, len / 1.2, 1), transparent: true, alphaTest: 0.5 })); v.position.set(horiz ? mx : a[0], vy, horiz ? a[1] : mz); if (!horiz) v.rotation.y = Math.PI / 2; root.add(asPlain(v)); v.updateMatrix(); scallops(v.matrix.clone().multiply(pm4(0, 0.15, 0)), len); }
      for (const s of (P.stairs || []).filter(s => s.edge === e)) { const sg = e[0] === '+' ? 1 : -1; const D = Math.min(F, s.drop ?? F), y0 = F - D;   // drop = height down to the local ground
        const steps = Math.max(1, Math.round(D / 0.18)), rise = D / steps;
        const srM = M.rail;   /* T171 */
        /* Henry (Dec 17, T137): "many missing stairs, or ones that are the wrong size ... Identify images that capture each to lock onto the real values".
           Ghost IMG_8254 (Oct 2026) shows the Lower Office east step in concrete, but every porch step was drawn in deck wood. s.material = a
           core/materials.js PALETTE name ('concrete', or a dotted one like 'stone.dry') draws that flight (and its terrain extension) in that
           colour; without it the steps stay deck wood exactly as before. */
        const stM = stepMat(s.material);
        FLIGHTS.push({ horiz, sg, at: s.at, edge: horiz ? a[1] : a[0], width: s.width, rise, run, steps, y0, F, railM: srM, stepM: stM, open: !s.material, D });   /* T105: extended to the terrain by userData.underframe below */
        for (let i = 0; i < steps; i++) { const d = run * (steps - i), ext = i === 0 ? 1.0 : 0, h = rise + ext, yc = y0 + rise * (i + 0.5) - ext / 2; const b = horiz ? box(s.width, h, d, stM, s.at, yc, a[1] + sg * d / 2) : box(d, h, s.width, stM, a[0] + sg * d / 2, yc, s.at); if (!s.material) asPlain(b); }   // Henry Nov 25 (road tour stop 34): the bottom step runs 1 m into the ground so stairs always reach it on sloping ground
        if (D > 0.5) for (const side of [-1, 1]) { const ln = Math.hypot(run * steps, D); const r = horiz ? box(0.08, 0.08, ln, srM, s.at + side * s.width / 2, y0 + D / 2 + 0.9, a[1] + sg * run * steps / 2) : box(ln, 0.08, 0.08, srM, a[0] + sg * run * steps / 2, y0 + D / 2 + 0.9, s.at + side * s.width / 2);
          asPlain(r); if (horiz) r.rotation.x = sg * Math.atan2(D, run * steps); else r.rotation.z = -sg * Math.atan2(D, run * steps); } } }
    if (P.roof && !(P.level && F + 2.8 > roofY(cz) - 0.2)) { const h0 = P.roofH ?? F + 2.8, h1 = h0 - (P.roofDrop ?? 0.4); const d = P.roofDir || '+z';
      /* Henry (Dec 10 area review, T057): the porch roof's 0.3 m side overhang reached through the wall into the room wherever the porch
         side touches the body (senior cabins 16-24: the end porches' roofs crossed the main room at ~2.5 m as a thin black line, seen in
         every in_ view). An overhang only sticks out on a side that is open air; a side against the body stops at the wall. */
      const touch = (ax, az, bx, bz) => [0.1, 0.3, 0.5, 0.7, 0.9].some(t => inBody(ax + (bx - ax) * t, az + (bz - az) * t));
      /* Henry (Dec 19 map note on the Dining Hall roof, T115h): opt-in for flat porch roofs whose edges are measured (2019 LiDAR):
         P.roofOut = overhang past the outer porch edge, P.roofSide = [low side, high side] overhang along the porch. Default 0.3 m as before. */
      const RO = P.roofOut ?? 0.3, [sa, sb] = P.roofSide || [0.3, 0.3];
      const oxa = touch(x0 - 0.15, z0, x0 - 0.15, z1) ? 0 : sa, oxb = touch(x1 + 0.15, z0, x1 + 0.15, z1) ? 0 : sb;
      const oza = touch(x0, z0 - 0.15, x1, z0 - 0.15) ? 0 : sa, ozb = touch(x0, z1 + 0.15, x1, z1 + 0.15) ? 0 : sb;
      /* Photo p00617 (Oct 2026, T115f) + 2019 LiDAR: the Senior Dining Hall's porches each stand under their own small GABLE roof (white rake
         boards, a white header with the scalloped valance across the front, scallops under both side eaves), not a lean-to. P.roofType 'gable':
         the ridge runs out from the wall in the roofDir direction at P.roofH, the eaves sit roofDrop lower over the porch sides (+0.3 m overhang);
         P.roofBack (porches on a long wall): the porch roof carries on past the wall line over the main roof slope as far as it stays above it,
         i.e. up to the two valley lines where the planes meet (a triangle each side), so the ridge runs into the main roof as in the photo and
         nothing shows under the main roof from inside. */
      if (P.roofType === 'gable') { const sgn = d[0] === '+' ? 1 : -1, alongX = d[1] === 'x', ov = 0.3;
        const wall = alongX ? (sgn > 0 ? x0 : x1) : (sgn > 0 ? z0 : z1), uE = (alongX ? x1 - x0 : z1 - z0) + ov, hw = (alongX ? z1 - z0 : x1 - x0) / 2 + ov, cv = alongX ? cz : cx;
        const L = (u, y, v) => alongX ? [wall + sgn * u, y, cv + v] : [cv + v, y, wall + sgn * u];
        for (const s of [-1, 1]) quad([L(0, h0, 0), L(uE, h0, 0), L(uE, h1, s * hw), L(0, h1, s * hw)], M.roof);
        if (P.roofBack && !alongX) { const hW = roofYx(cx, wall); let uR = 0; while (uR < 6 && roofYx(cx, wall - sgn * (uR + 0.05)) < h0) uR += 0.05;
          const vS = hw * Math.max(0, Math.min(1, (h0 - hW) / (h0 - h1)));
          if (uR > 0 && vS > 0) for (const s of [-1, 1]) { const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([...L(0, h0, 0), ...L(-uR, h0, 0), ...L(0, h0 - (h0 - h1) * vS / hw, s * vS)], 3));
            tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2)); tri.computeVertexNormals(); root.add(new THREE.Mesh(tri, M.roof)); } }
        const rl = Math.hypot(hw, h0 - h1), ra = Math.atan2(h0 - h1, hw);
        for (const s of [-1, 1]) { const [mx, my, mz] = L(uE + 0.03, (h0 + h1) / 2 - 0.08, s * hw / 2);
          if (alongX) { const t = beam(0.08, 0.3, rl, M.trim, mx, my, mz); t.rotation.x = s * ra; } else { const t = beam(rl, 0.3, 0.08, M.trim, mx, my, mz); t.rotation.z = -s * ra; } }
        const val = (len, p, rotY) => { const v = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.3), mat({ map: rep(scallopTex(), len / 1.2, 1), transparent: true, alphaTest: 0.5 })); v.position.set(...p); if (rotY) v.rotation.y = Math.PI / 2; root.add(asPlain(v)); v.updateMatrix(); scallops(v.matrix.clone().multiply(pm4(0, 0.15, 0)), len); };
        /* Henry (Dec 17, T130f): "roofs too low ... you can't walk under it"; photo p00617 (Oct 2026): the SDH porch fronts' white header and
           scallops sit at the eave line and people walk under them freely. The header hung from 0.09 to 0.31 m under the eave and the
           valance's scallop tips ~0.5 m under it, leaving ~1.5 m at the stair tops. Now the header runs from 0.08 m above to 0.14 m under the
           eave line (its top hides in the gable) and the valances hang from the eave line, scallop tips 0.2 m under it (side scallops too).
           P.valanceDrop (m, default 0): hang header + valances lower where a photo shows a deeper header (none so far). */
        const vd = P.valanceDrop || 0, uF = uE - ov - 0.2, fw = 2 * hw - 2 * ov; const [hx, hy, hz] = L(uF, h1 - 0.03 - vd, 0);
        /* T195 (Ghost IMG_8271-8273, Oct 2026, Cabins 22 and 23): the door porches have no white header: the gable triangle is closed with the brown siding and a light flat
           ceiling runs from it back to the wall at eave height. P.gableBoard (opt-in). */
        if (P.gableBoard) { const uB = uE - 0.12, tg = new THREE.BufferGeometry(), sm = M.siding(1, 1).clone(); sm.side = THREE.DoubleSide; tg.setAttribute('position', new THREE.Float32BufferAttribute([...L(uB, h1, -hw), ...L(uB, h1, hw), ...L(uB, h0, 0)], 3));
          tg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2 * hw / 3, 0, hw / 3, (h0 - h1) / 3], 2)); tg.computeVertexNormals(); root.add(new THREE.Mesh(tg, sm));
          box(alongX ? uB : 2 * hw, 0.03, alongX ? 2 * hw : uB, M.trim, ...L(uB / 2, h1 - 0.005, 0)); }
        else beam(alongX ? 0.12 : fw, 0.22, alongX ? fw : 0.12, M.trim, hx, hy, hz);   // header across the front
        /* T130a (360 s09 2013, Ghost IMG_8273 Oct 2026): the cabins' small entry gables have plain white trim, no scalloped valance: P.plainGable */
        if (!P.plainGable) { val(fw, L(uF + 0.08, h1 - 0.15 - vd, 0), alongX);   // valance across the front
          if (white) for (const s of [-1, 1]) val(uE, L(uE / 2, h1 - 0.15 - vd, s * hw), !alongX); }   // scallops under the side eaves
      }
      else if (d === '+z') { quad([[x0 - oxa, h0, z0], [x1 + oxb, h0, z0], [x1 + oxb, h1, z1 + RO], [x0 - oxa, h1, z1 + RO]], M.roof); beam(x1 - x0 + oxa + oxb, 0.2, 0.1, M.trim, cx + (oxb - oxa) / 2, h1 - 0.08, z1 + RO); }
      else if (d === '-z') { quad([[x0 - oxa, h0, z1], [x1 + oxb, h0, z1], [x1 + oxb, h1, z0 - RO], [x0 - oxa, h1, z0 - RO]], M.roof); beam(x1 - x0 + oxa + oxb, 0.2, 0.1, M.trim, cx + (oxb - oxa) / 2, h1 - 0.08, z0 - RO); }
      /* Photo p00617 (Oct 2026) + drone 360 s13 (2025) + 2019 LiDAR, T115h: the Dining Hall's flat east-end roof runs out from under the gable,
         meets the plaza eave without a step and carries the same white scallops along its outer edge and round both corners (opt-in). */
      else if (P.roofBlend != null && d === '+x') { const X1 = x1 + RO, Z0 = z0 - oza, Z1 = z1 + ozb, n = Math.ceil((Z1 - Z0) / 0.25), zs = Array.from({ length: n + 1 }, (_, i) => Z0 + (Z1 - Z0) * i / n), xe = P.roofBlend;
        for (const [xa, xb] of [[x0, xe - 1e-3], [xe, (xe + X1) / 2], [(xe + X1) / 2, X1]]) { const pos = [], uv = [], ix = [];
          for (const z of zs) for (const x of [xa, xb]) { pos.push(x, blendY(P, x, z), z); uv.push((z - Z0) / (Z1 - Z0) * 0.5, (x - x0) / (X1 - x0) * 0.15); }
          for (let i = 0; i < n; i++) { const k = 2 * i; ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const gn = g.toNonIndexed(); gn.computeVertexNormals(); root.add(new THREE.Mesh(gn, M.roof)); }
        const edge = (ax, az, bx, bz, ox, oz) => { const ya = blendY(P, ax, az), yb = blendY(P, bx, bz), ln = Math.hypot(bx - ax, bz - az), ym = (ya + yb) / 2, along = Math.abs(bx - ax) > 0.01, al = Math.atan2(yb - ya, ln);
          const t = beam(along ? ln : 0.1, 0.2, along ? 0.1 : ln, M.trim, (ax + bx) / 2, ym - 0.08, (az + bz) / 2), v = new THREE.Mesh(new THREE.PlaneGeometry(ln, 0.34), mat({ map: rep(scallopTex(), ln / 1.2, 1), transparent: true, alphaTest: 0.5 }));
          v.position.set((ax + bx) / 2 + ox, ym - 0.3, (az + bz) / 2 + oz); if (along) { t.rotation.z = al; v.rotation.z = al; } else { t.rotation.x = -al; v.rotation.set(0, -Math.PI / 2, al, 'YZX'); } root.add(asPlain(v)); v.updateMatrix(); scallops(v.matrix.clone().multiply(pm4(0, 0.17, 0)), ln); };
        const zc = zs.find(z => z > 0 && blendY(P, X1, z) < blendY(P, X1, 0) - 1e-6) ?? Z1 - 1;   // where the plaza eave slope takes over
        edge(X1, Z0, X1, zc, 0.06, 0); edge(X1, zc, X1, Z1, 0.06, 0); edge(xe, Z0, X1, Z0, 0, -0.06); edge(xe, Z1, X1, Z1, 0, 0.06); }
      else if (d === '+x') { quad([[x0, h0, z0 - oza], [x0, h0, z1 + ozb], [x1 + RO, h1, z1 + ozb], [x1 + RO, h1, z0 - oza]], M.roof);
        /* T184 (Ghost IMG_8254, Oct 2026, the Lower Office's east porch): a white header on the posts with the white rafter ends sticking out over it, and only a thin
           board on the roof edge. P.rafterTails = metres between them (opt-in, '+x' porch roofs; same trim material, no extra draw call); P.postStep = metres between posts. */
        if (P.rafterTails) { const xh = x1 - 0.2, sl = (h0 - h1) / (x1 + RO - x0), yh = h0 - sl * (xh - x0), n = Math.max(1, Math.round((z1 - z0 - 0.3) / P.rafterTails)), ln = x1 + RO - xh + 0.1;
          beam(0.1, 0.17, z1 - z0 - 0.1, M.trim, xh, yh - 0.17, cz); beam(0.03, 0.06, z1 - z0 + oza + ozb, M.trim, x1 + RO, h1 - 0.02, cz + (ozb - oza) / 2);
          for (let i = 0; i <= n; i++) { const xm = (xh - 0.1 + x1 + RO) / 2, t = beam(ln, 0.1, 0.06, M.trim, xm, h0 - sl * (xm - x0) - 0.07, z0 + 0.15 + (z1 - z0 - 0.3) * i / n); t.rotation.z = -Math.atan(sl); } }
        else beam(0.1, 0.2, z1 - z0 + oza + ozb, M.trim, x1 + RO, h1 - 0.08, cz + (ozb - oza) / 2); }
      else { quad([[x1, h0, z0 - oza], [x1, h0, z1 + ozb], [x0 - RO, h1, z1 + ozb], [x0 - RO, h1, z0 - oza]], M.roof); beam(0.1, 0.2, z1 - z0 + oza + ozb, M.trim, x0 - RO, h1 - 0.08, cz + (ozb - oza) / 2); } }
  }
  /* Henry (Dec 10 area review, T054): buildings without an `interior` block had no floor at all, so through a door, a window or an
     in_ review view you saw grass and joists. Every such building gets a plain floor slab over its BODY rooms at the floor height F,
     built like the interior floor below (0.06 m box, soft built-in light), in a neutral grey-brown wood (PALETTE.wood.weathered).
     No furniture: cabins 4/10/11 stay unfurnished ("Henry Nov 29: skip 4/10/11"). Every building made by this kit has walls round
     its BODY (open sides are the separate 'arena'/'pavilion' extras), so all of them get it.
     The slab is a dark unlit board (PALETTE.wood.post) with the pale floor as a thin top layer: on the downhill side, where the terrain
     drops below the skirt, the underside shows from outside and must stay dark like the shadow under the building was before. */
  /* Henry (Dec 10, form Q10): "Most buildings had wooden floors ... the barn, sheds, laundry probably were all concrete (same with circus). try to
     determine the floor types from pictures" (T071). cfg.floorFinish = 'concrete' | 'dirt' (set in data/photo_overrides.json; default: wood). */
  const FLOOR_FINISH = { concrete: PALETTE.concrete, dirt: 0x7a6250 };
  if (!cfg.interior) { const fc = new THREE.Color(FLOOR_FINISH[cfg.floorFinish] ?? PALETTE.wood.weathered);
    const fm = mat({ color: fc, emissive: fc, emissiveIntensity: 0.35 }), um = mat({ color: PALETTE.wood.post, roughness: 1 });
    /* Henry (Dec 23, T173): no gaps: the slab runs to the walls (it stopped 5 cm short all round, an open slit seen from under the cabins on stilts) */
    for (const [x0, x1, z0, z1] of BODY) { box(x1 - x0 - 0.01, 0.05, z1 - z0 - 0.01, um, (x0 + x1) / 2, F + 0.025, (z0 + z1) / 2);
      box(x1 - x0 - 0.01, 0.01, z1 - z0 - 0.01, fm, (x0 + x1) / 2, F + 0.055, (z0 + z1) / 2); } }
  // ---- interior: floor, solid blocks (stages, mezzanines) and partition walls
  /* Henry (T113c, Dec 13): interior colours may be PALETTE.interior names ('recHallBand') instead of raw hex, so shared colours live in core/materials.js */
  if (cfg.interior) { const I = cfg.interior, cm = {}; const named = c => (typeof c === 'string' && (PALETTE.interior || {})[c]) || c; const cmat = c0 => { const c = named(c0); return cm[c] || (cm[c] = mat({ color: new THREE.Color(c), emissive: new THREE.Color(c), emissiveIntensity: 0.35 })); };   // interiors get soft built-in light
    // finishes: two-tone inner walls and a ceiling under the roof planes
    if (I.wallLower || I.wallUpper) for (const [x0, x1, z0, z1] of BODY) { const e = 0.08, sp = I.split || 1.3;
      const segs = (zz, a, b, side) => { let r = [[a, b]]; for (const op of cfg.openLong || []) if (op.side === side) r = r.flatMap(([u, v]) => (op.x1 <= u || op.x0 >= v) ? [[u, v]] : [[u, op.x0], [op.x1, v]].filter(([p1, p2]) => p2 - p1 > 0.05)); return r.map(([u, v]) => [zz, u, v]); };
      for (let [z, a, b] of [...segs(z0 + e, x0 + e, x1 - e, -1), ...segs(z1 - e, x0 + e, x1 - e, 1)]) { const top = roofY(z) - 0.05;
        /* inner wall finish with real holes where the outer wall has windows (Henry: windows should be see-through from inside too) */
        const band = (y0, y1, c) => { const hs = OPEN_IN.filter(o => !o.door && o.nz && Math.abs(o.z - z) < 0.6 && o.x - o.w / 2 > a + 0.02 && o.x + o.w / 2 < b - 0.02).filter(o => o.y - o.h / 2 < y1 && o.y + o.h / 2 > y0); if (!hs.length) { quad([[a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z]], cmat(c)); return; }
          const sh = new THREE.Shape(); sh.moveTo(a, y0); sh.lineTo(b, y0); sh.lineTo(b, y1); sh.lineTo(a, y1); sh.lineTo(a, y0);
          for (const o of hs) { const ya = Math.max(y0 + 0.01, o.y - o.h / 2), yb = Math.min(y1 - 0.01, o.y + o.h / 2), hl = new THREE.Path(); hl.moveTo(o.x - o.w / 2, ya); hl.lineTo(o.x - o.w / 2, yb); hl.lineTo(o.x + o.w / 2, yb); hl.lineTo(o.x + o.w / 2, ya); hl.lineTo(o.x - o.w / 2, ya); sh.holes.push(hl); }
          const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), cmat(c)); m.material.side = THREE.DoubleSide; m.position.z = z; root.add(m); };
        /* Henry (Dec 11, T083a): doorways with a leaf go through the inner finish too: the finish is split round them, with a lintel over the door */
        const dl = OPEN_IN.filter(o => o.leaf && o.nz && Math.abs(o.z - z) < 0.6 && o.x + o.w / 2 > a && o.x - o.w / 2 < b).sort((p, q) => p.x - q.x);
        if (!dl.length) { band(F, F + sp, I.wallLower || I.wallUpper); band(F + sp, top, I.wallUpper || I.wallLower); }
        else { const A0 = a, B0 = b; let u = A0;
          for (const [s0, s1] of [...dl.map(o => [o.x - o.w / 2, o.x + o.w / 2]), [B0, B0]]) { if (s0 - u > 0.02) { a = u; b = s0; band(F, F + sp, I.wallLower || I.wallUpper); band(F + sp, top, I.wallUpper || I.wallLower); } u = Math.max(u, s1); }
          for (const o of dl) { const d0 = Math.max(A0, o.x - o.w / 2), d1 = Math.min(B0, o.x + o.w / 2), yt = o.y + o.h / 2;
            for (const [y0, y1, c] of [[F, F + sp, I.wallLower || I.wallUpper], [F + sp, top, I.wallUpper || I.wallLower]]) if (y1 > yt + 0.01) quad([[d0, Math.max(y0, yt), z], [d1, Math.max(y0, yt), z], [d1, y1, z], [d0, y1, z]], cmat(c)); }
          a = A0; b = B0; } }
      for (const x of [x0 + e, x1 - e]) { const sh = new THREE.Shape(); sh.moveTo(z0 + e, F); sh.lineTo(z1 - e, F); sh.lineTo(z1 - e, roofY(z1 - e) - 0.05);
        for (const [pz] of [...PROF].reverse()) if (pz > z0 && pz < z1) sh.lineTo(pz, roofY(pz) - 0.05); sh.lineTo(z0 + e, roofY(z0 + e) - 0.05); sh.lineTo(z0 + e, F);
        for (const o of OPEN_IN) if ((o.leaf || o.see) && o.nx === (x < (x0 + x1) / 2 ? -1 : 1) && Math.abs(o.x - (x < (x0 + x1) / 2 ? x0 : x1)) < 0.3 && o.z - o.w / 2 > z0 + e + 0.02 && o.z + o.w / 2 < z1 - e - 0.02) {   /* Henry (Dec 11, T083a): doorway */
          const hl = new THREE.Path(), ya = Math.max(F + 0.01, o.y - o.h / 2),
            /* T185 (Henry Dec 11, T083a: doorways go through the inner finish too): a doorway high in a gable (Rec Hall balcony door) reached above the roof line; a hole that leaves the shape is not cut, so the finish closed the doorway */
            yb = Math.min(o.y + o.h / 2, roofY(o.z - o.w / 2) - 0.08, roofY(o.z + o.w / 2) - 0.08); hl.moveTo(o.z - o.w / 2, ya); hl.lineTo(o.z - o.w / 2, yb); hl.lineTo(o.z + o.w / 2, yb); hl.lineTo(o.z + o.w / 2, ya); hl.lineTo(o.z - o.w / 2, ya); sh.holes.push(hl); }
        const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), cmat(I.wallEnd || I.wallLower || '#e8e2d0')); m.rotation.y = -Math.PI / 2; m.position.x = x; root.add(m); } }
    if (I.wallLower || I.wallUpper) { const glassIn = mat({ color: 0xcfe2ee, transparent: true, opacity: 0.18, depthWrite: false }), trimIn = mat({ color: new THREE.Color(named(I.trim || '#b07a3c')) });
      for (const o of OPEN_IN) { const d = 0.11, px = o.x - o.nx * d, pz = o.z - o.nz * d, ry = o.nx ? -o.nx * Math.PI / 2 : (o.nz > 0 ? Math.PI : 0);
        if (!o.leaf) { const pane = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.h), o.door ? mat({ color: new THREE.Color(o.color || '#8a6a4a'), emissive: new THREE.Color(o.color || '#8a6a4a'), emissiveIntensity: 0.35 }) : glassIn); pane.position.set(px, o.y, pz); pane.rotation.y = ry; root.add(pane); }
        else { const jg = new THREE.Group(); jg.position.set(o.x, o.y, o.z); jg.rotation.y = ry; root.add(jg);   /* Henry (Dec 11, T083a): the leaf is the inside face now; trim lines the doorway between the outer wall and the inner finish */
          for (const [bw, bh, bx, by] of [[0.01, o.h, o.w / 2 + 0.005, 0], [0.01, o.h, -o.w / 2 - 0.005, 0], [o.w, 0.01, 0, o.h / 2 + 0.005]]) { const j = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.1), trimIn); j.position.set(bx, by, 0.05); jg.add(j); } }
        const fg = new THREE.Group(); fg.position.set(px + o.nx * 0.02, o.y, pz + o.nz * 0.02); fg.rotation.y = ry; root.add(fg);   // trim as a frame (four bars), not a solid board, so the window stays see-through
        for (const [bw, bh, bx, by] of [[o.w + 0.16, 0.08, 0, o.h / 2 + 0.04], [o.w + 0.16, 0.08, 0, -o.h / 2 - 0.04], [0.08, o.h, o.w / 2 + 0.04, 0], [0.08, o.h, -o.w / 2 - 0.04, 0]]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.03), trimIn); bar.position.set(bx, by, 0); fg.add(bar); } } }
    /* T195 (Ghost IMG_8273, Oct 2026, Cabin 23): the inside ceiling ran on past the walls to the roof's edge and showed as a bright white strip over the doors, where no eave
       board hides it. cfg.ceilIn (opt-in) stops it at the walls. */
    const CZ = cfg.ceilIn ? [Math.min(...BODY.map(b => b[2])), Math.max(...BODY.map(b => b[3]))] : null, CP = CZ ? [CZ[0], ...PROF.map(p => p[0]).filter(z => z > CZ[0] && z < CZ[1]), CZ[1]].map(z => [z, ry(PROF, z)]) : PROF;
    if (I.ceiling) for (let i = 1; i < CP.length; i++) { const [z0, h0] = CP[i - 1], [z1, h1] = CP[i]; const [bx0, bx1] = [Math.min(...BODY.map(b => b[0])), Math.max(...BODY.map(b => b[1]))];
      quad([[bx0, h0 - 0.18, z0], [bx1, h0 - 0.18, z0], [bx1, h1 - 0.18, z1], [bx0, h1 - 0.18, z1]], cmat(I.ceiling)); }
    /* Henry (Dec 5): quality first (T042j distance culling). Interior contents (frames, purlins, furniture, blocks, trusses, ceiling banners,
       partition walls) are tagged userData.cullIn so the viewer can skip drawing them when the camera is > ~45 m from the building, where the
       walls hide them. The inner wall finish, window trim, floors and ceiling are NOT tagged: through a door or window they stay exactly as
       before, so you never see through a building. Buildings with open long sides (openLong) are never tagged (their inside shows from afar). */
    const cin0 = root.children.length;
    if (I.frames) { const fm = cmat(I.frames.color || '#3a3d42'); const [bx0, bx1] = [Math.min(...BODY.map(b => b[0])), Math.max(...BODY.map(b => b[1]))]; const zA = BODY[0][2] + 0.25, zB = BODY[0][3] - 0.25;
      /* Henry (Dec 12: model and 360 "basically the same"; T113c, Dec 13; Rec Hall 360 s18): frames.xs = the frames' measured x positions (instead of even
         spacing); frames.knee = { base, knee, depth, ridge, t } builds each frame as a tapered knee frame (post widening up to the eave, rafter
         thinning toward the ridge) as in the 360; frames.postColor + frames.split paint the post below the wall split (white in the 360).
         Without these keys the frames are built exactly as before. */
      const FX = I.frames.xs || (() => { const r = []; for (let x = bx0 + I.frames.spacing; x < bx1 - 1; x += I.frames.spacing) r.push(x); return r; })();
      const dmat = c => { const m = cmat(c).clone(); m.side = THREE.DoubleSide; return m; }, kUp = I.frames.knee ? dmat(I.frames.color || '#3a3d42') : null, kLo = I.frames.knee ? dmat(I.frames.postColor || I.frames.color || '#3a3d42') : null;
      for (const x of FX) {
        if (I.frames.knee) { const K = I.frames.knee, t = K.t || 0.25, wb = K.base || 0.3, wk = K.knee || 0.8, dk = K.depth || 0.85, dr = K.ridge || 0.45, top = z => roofY(z) - 0.2;
          let rz = PROF[0][0], rh = -1e9; for (const [pz, ph] of PROF) if (ph > rh) { rh = ph; rz = pz; }
          for (const [zw, d] of [[zA - 0.1, 1], [zB + 0.1, -1]]) { const zk = zw + d * wk, yk = top(zk) - dk, inner = y => zw + d * (wb + (wk - wb) * (y - F) / (yk - F)), ys = Math.min(F + (I.frames.split ?? 1e9), yk);
            for (const [pts, m] of [[[[zw, ys], [zw, top(zw)], [rz, top(rz)], [rz, top(rz) - dr], [zk, yk], [inner(ys), ys]], kUp], [[[zw, F], [zw, ys], [inner(ys), ys], [inner(F), F]], kLo]]) {
              const sh = new THREE.Shape(); sh.moveTo(...pts[0]); for (const q of pts.slice(1)) sh.lineTo(...q); sh.lineTo(...pts[0]);
              const fr = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false }), m); fr.rotation.y = -Math.PI / 2; fr.position.x = x + t / 2; root.add(fr); } }
          continue; }
        for (const z of [zA, zB]) box(0.3, roofY(z) - F - 0.4, 0.35, fm, x, (F + roofY(z) - 0.4) / 2, z);
        for (let i = 1; i < PROF.length; i++) { const z0 = Math.max(PROF[i - 1][0], zA), z1 = Math.min(PROF[i][0], zB); if (z1 <= z0) continue; const h0 = roofY(z0) - 0.45, h1 = roofY(z1) - 0.45;
          const r = box(0.3, 0.45, Math.hypot(z1 - z0, h1 - h0), fm, x, (h0 + h1) / 2, (z0 + z1) / 2); r.rotation.x = -Math.atan2(h1 - h0, z1 - z0); } } }
    /* Henry (T113c, Dec 13; Rec Hall 360 s18: white panel ceiling on white purlins that follow the roof): interior.purlins = { spacing, size, color }
       = square bars along the building under the ceiling, evenly spaced down each roof slope. */
    if (I.purlins) { const Pu = I.purlins, pm = cmat(Pu.color || '#f2f2ec'), s = Pu.size || 0.1, [bx0, bx1] = [Math.min(...BODY.map(b => b[0])), Math.max(...BODY.map(b => b[1]))], [bz0, bz1] = [Math.min(...BODY.map(b => b[2])), Math.max(...BODY.map(b => b[3]))];
      for (let i = 1; i < PROF.length; i++) { const [z0, h0] = PROF[i - 1], [z1, h1] = PROF[i], n = Math.max(1, Math.round(Math.hypot(z1 - z0, h1 - h0) / (Pu.spacing || 1.5)));
        for (let k = i > 1 ? 1 : 0; k <= n; k++) { const f = k / n, z = z0 + (z1 - z0) * f; if (z < bz0 + 0.3 || z > bz1 - 0.3) continue; box(bx1 - bx0 - 0.3, s, s, pm, (bx0 + bx1) / 2, h0 + (h1 - h0) * f - 0.18 - s / 2, z); } } }
    const cin1 = root.children.length;   // T042j: end of frames + purlins
    /* Henry (Dec 23, T173): the floor runs to the walls, as above (it stopped 5 cm short: an open slit seen from under the cabins on stilts) */
    for (const [x0, x1, z0, z1] of BODY) box(x1 - x0 - 0.01, 0.06, z1 - z0 - 0.01, cmat(I.floor || '#8a7a66'), (x0 + x1) / 2, F + 0.03, (z0 + z1) / 2);
    /* Henry (Dec 5 2026, T040e): photo floors from the building's 360. interior.floorTex = 'name' | { tex, rot } covers the whole floor;
       interior.floorAreas = [{ x0, x1, z0, z1, tex, rot }] gives one room its own floor. Thin planes 5-10 mm over the coloured floor box (kept, so
       its edges look the same); buildings without these options are built exactly as before. Names: FLOOR_TEX in core/materials.js. */
    if (I.floorTex) { const ft = typeof I.floorTex === 'string' ? { tex: I.floorTex } : I.floorTex;
      for (const [x0, x1, z0, z1] of BODY) root.add(floorPlane(ft.tex, x0 + 0.05, x1 - 0.05, z0 + 0.05, z1 - 0.05, F + 0.065, { rot: ft.rot, glow: 0.35 })); }
    /* Henry (Dec 12 photoreal focus; T113e, Dec 13): a floor area may carry tint: a colour or PALETTE.interior name multiplied into its texture (Rec Hall blue tile bands). */
    for (const A of I.floorAreas || []) root.add(floorPlane(A.tex, A.x0, A.x1, A.z0, A.z1, F + 0.07, { rot: A.rot, glow: 0.35, ...(A.tint ? { tint: named(A.tint) } : {}) }));
    const cin2 = root.children.length;   // T042j: furniture, blocks, trusses, banners, partition walls start here
    /* Henry Nov 28: cabin interior assets (bunks, cubbies, lights) from core/furniture.js: interior.furniture = [{type, x, z, rot, ...}] */
    /* Henry (Dec 10, form Q13, T069): underRoof: true = a ceiling light hung from the sloped ceiling right above it (staff rooms under the
       senior cabins' roof). Worked out here because the viewer may raise the floor F over the terrain, which a fixed height cannot know. */
    if (I.furniture) placeFurniture(root, F, I.furniture.map(it => it.underRoof ? { ...it, ceil: roofYx(it.x, it.z) - 0.18 - F - 0.01 } : it), (cfg.id || '').length + 1);
    const bannerMat = (bg, k) => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const c2 = cv.getContext('2d'); const pal = ['#d23b2f', '#2f6fd6', '#f2c12e', '#2e9e57', '#8b3fbf', '#e8742a', '#f4f1e6', '#111111'];
      c2.fillStyle = bg; c2.fillRect(0, 0, 256, 160); c2.strokeStyle = '#f4f1e6'; c2.lineWidth = 6; c2.strokeRect(4, 4, 248, 152);
      for (let i = 0; i < 4; i++) { c2.fillStyle = pal[(k * 3 + i * 5) % pal.length]; if ((k + i) % 2) { c2.beginPath(); c2.arc(40 + ((k * 37 + i * 61) % 180), 70 + ((k * 13 + i * 29) % 60), 14 + ((k + i) % 4) * 6, 0, 7); c2.fill(); } else c2.fillRect(20 + ((k * 29 + i * 47) % 170), 60 + ((k * 17 + i * 23) % 60), 30 + (i * 9) % 30, 18); }
      const words = ['SUMMERFEST', 'OLYMPICS', 'PIRATES', 'WIZARDS', 'AZTECS', 'KNIGHTS', 'SPARTANS', 'NINJAS', 'MARTIANS', 'PATRIOTS', 'ROME', 'SYDNEY'];
      c2.fillStyle = bg === '#f4f1e6' || bg === '#f2c12e' ? '#111' : '#fff'; c2.font = 'bold 30px sans-serif'; c2.textAlign = 'center'; c2.fillText(words[k % words.length], 128, 42); c2.font = 'bold 22px sans-serif'; c2.fillText(String(2001 + (k * 7) % 15), 128, 148);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.3, side: THREE.DoubleSide }); };
    let bk = 0; for (const b of I.blocks || []) { if (b.banner) { const bm = bannerMat(b.color, bk++); bm.side = THREE.FrontSide; for (const ry of [0, Math.PI]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(b.x1 - b.x0, b.y1 - b.y0), bm); pl.rotation.y = ry; pl.position.set((b.x0 + b.x1) / 2, F + (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2 + (ry ? -0.01 : 0.01)); root.add(pl); } continue; }
      /* T022 (Photo 277e840ea7): toCeiling: true = the block's top meets the ceiling (0.165 m under the roof at its lower end). The viewer can raise F
         above the terrain, so a fixed y1 cannot know where the roof is. */
      const by1 = b.toCeiling ? Math.min(roofY(b.z0), roofY(b.z1)) - F - 0.165 : b.y1;
      box(b.x1 - b.x0, by1 - b.y0, b.z1 - b.z0, b.glass ? mat({ color: 0xcfe2ee, transparent: true, opacity: 0.18, depthWrite: false }) : cmat(b.color), (b.x0 + b.x1) / 2, F + (b.y0 + by1) / 2, (b.z0 + b.z1) / 2); }

    /* Henry Nov 16: these halls have triangular trusses (horizontal bottom chord, angled top chords up to the ridge, web members), no arches */
    if (I.trusses) { const T = I.trusses, tm = cmat(T.color || '#7a5530'), zA = BODY[0][2] + 0.2, zB = BODY[0][3] - 0.2, yb = Math.min(roofY(zA), roofY(zB)) - (T.drop || 0.35);
      let rz = PROF[0][0], rh = -1e9; for (const [pz, ph] of PROF) if (ph > rh) { rh = ph; rz = pz; }
      const seg = (x, za, ya, zb, yb2, t = 0.16) => { const r = box(t, t, Math.hypot(zb - za, yb2 - ya), tm, x, (ya + yb2) / 2, (za + zb) / 2); r.rotation.x = -Math.atan2(yb2 - ya, zb - za); };
      for (let x = T.x0; x <= T.x1 + 0.01; x += T.spacing) { const topY = z => roofY(z) - 0.3;
        seg(x, zA, yb, zB, yb, 0.2); seg(x, zA, yb, rz, topY(rz), 0.2); seg(x, rz, topY(rz), zB, yb, 0.2);
        seg(x, rz, yb, rz, topY(rz)); for (const f of [0.5]) { const zl = zA + (rz - zA) * f, zr = rz + (zB - rz) * f; seg(x, zl, yb, rz, topY(rz) * 0.5 + yb * 0.5); seg(x, zr, yb, rz, topY(rz) * 0.5 + yb * 0.5); seg(x, zl, yb, zl, yb + (topY(zl) - yb)); seg(x, zr, yb, zr, yb + (topY(zr) - yb)); } } }
    /* color war banners mounted flat on the sloped ceiling (12 Art Center 360) */
    if (I.ceilingBanners) { const CB = I.ceilingBanners, pal = ['#3fb36b', '#f2c12e', '#e8578f', '#4d8fd6', '#f07c2a', '#9b59b6', '#f4f1e6', '#d23b2f'];
      if (CB.under) { const zA = BODY[0][2] + 0.3, zB = BODY[0][3] - 0.3, yb = Math.min(roofY(BODY[0][2] + 0.2), roofY(BODY[0][3] - 0.2)) - ((I.trusses || {}).drop || 0.35) - 0.13, nz = Math.floor((zB - zA) / 2.45);
        for (let x = CB.x0; x + 1.5 <= CB.x1; x += 1.55) for (let r = 0; r < nz; r++) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.4), bannerMat(pal[(bk * 5) % pal.length], bk++)); pl.rotation.x = Math.PI / 2;
          pl.position.set(x + 0.75, yb, zA + (zB - zA - nz * 2.45) / 2 + r * 2.45 + 1.2); root.add(pl); } }
      else
      for (let i = 1; i < PROF.length; i++) { const [z0, h0] = PROF[i - 1], [z1, h1] = PROF[i]; const sl = Math.hypot(z1 - z0, h1 - h0); if (sl < 1.6) continue; const nr = Math.floor(sl / 1.6);
        for (let x = CB.x0; x + 2.4 <= CB.x1; x += 2.5) for (let r = 0; r < nr; r++) { const t = (r + 0.5) / nr, zc = z0 + (z1 - z0) * t, hc = h0 + (h1 - h0) * t - 0.24;
          const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), bannerMat(pal[(bk * 5) % pal.length], bk++)); pl.position.set(x + 1.2, hc, zc);
          const aS = z1 >= z0 ? Math.atan2(h1 - h0, z1 - z0) : Math.atan2(h0 - h1, z0 - z1); pl.rotation.x = Math.PI / 2 - aS; root.add(pl); } } }
    /* Henry (Dec 10, form Q13, T069): walls of an upper floor (senior cabins' staff rooms): y0 = the wall's foot above the floor F (default 0);
       toRoof: true = the top follows the sloped roof along the wall (0.1 m under the roof, so it meets the ceiling with no gap and never
       pokes out of the roof). Walls without these keys are built exactly as before. */
    for (const w of I.walls || []) { const len = Math.hypot(w.x1 - w.x0, w.z1 - w.z0), y0 = w.y0 || 0, ang = Math.atan2(w.z1 - w.z0, w.x1 - w.x0);
      if (w.toRoof && len > 0.01) { const at = t => [w.x0 + (w.x1 - w.x0) * t / len, w.z0 + (w.z1 - w.z0) * t / len];
        const ts = [len, ...(Math.abs(w.z1 - w.z0) > 1e-6 ? PROF.map(([pz]) => (pz - w.z0) / (w.z1 - w.z0) * len).filter(t => t > 0.01 && t < len - 0.01).sort((p, q) => q - p) : []), 0];
        const sh = new THREE.Shape(); sh.moveTo(0, F + y0); sh.lineTo(len, F + y0); for (const t of ts) sh.lineTo(t, roofYx(...at(t)) - 0.1); sh.lineTo(0, F + y0);
        const g = new THREE.ExtrudeGeometry(sh, { depth: 0.15, bevelEnabled: false }); g.translate(0, 0, -0.075);
        const m = new THREE.Mesh(g, cmat(w.color || '#cdbf9f')); m.position.set(w.x0, 0, w.z0); m.rotation.y = -ang; root.add(m); continue; }
      const h = w.h || (Math.min(roofY(w.z0), roofY(w.z1)) - F - 0.1 - y0);
      const m = box(len, h, 0.15, cmat(w.color || '#cdbf9f'), (w.x0 + w.x1) / 2, F + y0 + h / 2, (w.z0 + w.z1) / 2); m.rotation.y = -ang; }
    if (!(cfg.openLong || []).length) { const tag = o => o.traverse(q => { if (q.isMesh) q.userData.cullIn = true; });   // T042j (see cin0 above)
      for (let i = cin0; i < cin1; i++) tag(root.children[i]); for (let i = cin2; i < root.children.length; i++) tag(root.children[i]); }
    /* Henry (Dec 10, form Q13, T069): inner doors on hinges (T083 convention, core/doors.js opens them in walk mode): interior.doors =
       [{ n: '+x'|'-x'|'+z'|'-z' (the side treated as "outside"; swing 'in' opens away from it), x, z (middle of the doorway on the wall line),
       y0 (above F), w, h, hinge, swing, color }]. The leaf is never taller than the roof allows at that spot. */
    for (const d of I.doors || []) { const y0 = d.y0 || 0, w = d.w || 0.8, alongX = d.n === '+z' || d.n === '-z';
      const ends = alongX ? [[d.x - w / 2, d.z], [d.x + w / 2, d.z]] : [[d.x, d.z - w / 2], [d.x, d.z + w / 2]];
      const h = Math.min(d.h || 2.0, Math.min(...ends.map(([x, z]) => roofYx(x, z) - 0.18 - F - y0 - 0.05)));
      const dm = mat({ color: new THREE.Color(d.color || '#8a6a4a'), emissive: new THREE.Color(d.color || '#8a6a4a'), emissiveIntensity: 0.35 });
      addLeaves(d, d.n, alongX ? d.x : d.z, alongX ? d.z : d.x, F + y0, 0.02, w, h, dm, dm); } }
  /* Henry (Dec 12, T105): "I cannot enter cabins to check them". The porch deck stops at the wall line and the room floor starts 5 cm inside it,
     so in walk mode you fell through that strip to the ground under the building at every doorway. Every opening ground-floor door gets a
     threshold board across the doorway, flush with the room floor (deck brown, 0.3 m deep, centred on the wall line). */
  for (const c of DCUT) { if (!c.used || c.y0 > F + 0.01) continue; const along = c.n[1] === 'z', w = c.a1 - c.a0, m = (c.a0 + c.a1) / 2;
    box(along ? w : 0.3, 0.12, along ? 0.3 : w, M.deck, along ? m : c.c, F - 0.06 + 0.005, along ? c.c : m); }
  root.userData = { cfg };
  root.updateMatrixWorld(true); for (const q of REC) if (q.of) { q.m = q.of.matrixWorld.clone(); delete q.of; }   // T152: timbers turned after they were made
  for (const S of FLIGHTS) REC.push(...flightParts(S, 0));
  const out = mergeByMaterial(root); root.clear();   /* Henry (Dec 24, T200): the loose parts (45,000 in the whole camp, ~200 MB) stayed in memory for as long as the page was open, held by the functions below */
  /* Henry (Dec 12, T105): "some stairs do not go all the way to the ground when they should". Porch stairs were built down to the building's
     origin (its lowest LiDAR ground); where the terrain at the stair foot is lower (a downhill stair, or the viewer's terrain under the LiDAR
     value) the flight hung in the air and its first step was too high to climb. The viewer now calls userData.underframe(gl) once the building
     stands in camp (gl(x, z) = terrain height in the building's own frame, model/core/settle.js runUnderframe): each flight gets more steps of
     the same rise and run, outward, until its bottom tread meets the terrain at the foot (at most 16), and the lowest step still runs at least
     1 m into the ground (Henry Nov 25, LOCKED) and down below the lowest terrain under the flight. userData.stairFeet keeps each flight's foot
     (local x, z, top of its lowest tread) for tools/review/terrain_check.py. Without a terrain (node checks, the cabin page) nothing changes. */
  out.userData.stairFeet = FLIGHTS.map(S => ({ ...stairFoot(S, 0), extra: 0 }));
  if (FLIGHTS.length) out.userData.underframe = gl => {
    const ext = new THREE.Group(), rails = new THREE.Group(); out.userData.stairFeet = [];
    for (const S of FLIGHTS) { const { horiz, sg, at, edge, width, rise, run, steps, y0 } = S;
      const P = (d, t) => horiz ? [at + t, edge + sg * d] : [edge + sg * d, at + t];   // d out from the porch edge, t across the flight
      const tAt = d => Math.min(...[-width / 2 + 0.1, 0, width / 2 - 0.1].map(t => gl(...P(d, t))));
      let k = 0; while (k < 16 && gl(...P(run * (steps + k) + 0.2, 0)) < y0 - rise * k - 0.12) k++;
      if (k) { for (let i = REC.length - 1; i >= 0; i--) if (REC[i].fl === S) REC.splice(i, 1); REC.push(...flightParts(S, k)); }   // T152: the detailed flight reaches the ground too
      const N = steps + k, yb = y0 - rise * k; let low = Infinity; for (let i = 0; i <= 6; i++) low = Math.min(low, tAt(run * N * i / 6 + (i === 6 ? 0.1 : 0)));
      const bottom = Math.min(yb - 1.0, low - 0.3);
      // the new lowest layers (full depth of the longer flight), the lowest one reaching down to `bottom`; the old flight above is unchanged
      const layer = (d, top, b0) => { const mesh = new THREE.Mesh(new THREE.BoxGeometry(horiz ? width : d, top - b0, horiz ? d : width), S.stepM || M.deck); if (S.open) mesh.userData.partPlain = true; const [cx, cz] = P(d / 2, 0); mesh.position.set(cx, (top + b0) / 2, cz); ext.add(mesh); };
      for (let j = 0; j < k; j++) layer(run * (N - j), yb + rise * (j + 1), j === 0 ? bottom : yb + rise * j);   // the new lowest steps
      if (!k && bottom < y0 - 1.0 - 1e-3) layer(run * steps, y0 - 1.0, bottom);                                 // no new step, but the ground under the flight falls away: carry it down
      if (k) for (const side of [-1, 1]) { const ln = Math.hypot(run * k, rise * k), [cx, cz] = P(run * (steps + k / 2), side * width / 2);
        const r = new THREE.Mesh(new THREE.BoxGeometry(horiz ? 0.08 : ln, 0.08, horiz ? ln : 0.08), S.railM); r.userData.partPlain = true; r.position.set(cx, y0 - rise * k / 2 + 0.9, cz);
        if (horiz) r.rotation.x = sg * Math.atan2(rise, run); else r.rotation.z = -sg * Math.atan2(rise, run); rails.add(r); }
      out.userData.stairFeet.push({ ...stairFoot(S, k), extra: k }); }
    if (ext.children.length) { const m = mergeByMaterial(ext); m.name = 'stair-extensions'; out.add(m); }
    if (rails.children.length) { const m = mergeByMaterial(rails); m.name = 'stair-extension-rails'; m.traverse(o => { if (o.isMesh) o.userData.offGround = true; }); out.add(m); } };   // handrails: held by the steps, not ground parts (settle.js / terrain_check.py)
  if (LEAVES.children.length) { const closed = mergeByMaterial(LEAVES); closed.name = 'doors-closed'; closed.userData = { doorsClosed: true };   /* Henry (Dec 11, T083a): see addLeaves */
    closed.traverse(o => { if (o.isMesh) o.userData.noCollide = true; }); LEAVES.traverse(o => { if (o.isMesh) o.visible = false; });
    LEAVES.userData = { closedCopy: closed }; out.add(closed, LEAVES); }
  registerParts(out, REC, renderer);
  return out;
}

/* T152: what the doors and windows of a building look like, from photos. Only the look: sizes and places are in the configs.
   - cabins 16-24: dark bronze two-pane sliders, plain slab doors (Ghost IMG_8271-8273, Oct 2026: cabin 22; the others are assumed the same)
   - cabins 1-15: white two-pane sliders, plain slab doors (360 s09, 2013: cabins 12-14; 1-11 assumed the same)
   - Infirmary: 9-pane half-glass steel doors (360 s31)
   - everything else: plain slab doors (IMG_8254 Lower Office, IMG_8274 Condo upstairs, p00617 Senior Dining Hall), white upper + lower sashes (IMG_8254, 360 s31).
   A door in a config may say style: 'lite' | 'flat'. */
function partLook(cfg) {
  const id = String(cfg.id || ''), n = /^cabin(\d+)(?:_\w+)?$/.exec(id);   // T184: 'cabin10_w' = a wing of cabin 10
  if (n) return { door: 'flat', window: 'sash_slider', sash: +n[1] >= 16 ? PALETTE.trim.dark : undefined };
  return { door: id.startsWith('staff_infirmary') ? 'lite' : 'flat', window: 'sash_hung', sash: undefined };
}

/* T152: a porch flight as built: plank treads with no risers on side stringers, hand rail + middle rail and a foot post each side (Ghost IMG_8271/8273 cabin 22,
   p00617 Senior Dining Hall, 360 s09 cabin 13). Treads sit exactly where the plain steps' tops are (same count, rise, run, width); k = steps the
   terrain added. Flights with their own material (concrete, T137) stay solid steps. */
function flightParts(S, k) {
  const { horiz, sg, at, edge, width, rise, run, steps, F, railM } = S, N = steps + k, out = [], q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  // flight frame: x across, y up, z down the flight; origin at the porch edge, height of the deck
  const T = new THREE.Matrix4().compose(horiz ? new THREE.Vector3(at, F, edge) : new THREE.Vector3(edge, F, at), q.setFromAxisAngle(Y, horiz ? (sg > 0 ? 0 : Math.PI) : sg * Math.PI / 2), one);
  const add = (p, x, y, z, rx, s, c) => out.push({ p, m: T.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), rx), one)), s, c, jitter: true, fl: S });
  const al = Math.atan2(rise, run), len = Math.hypot(rise, run) * N, rc = railM.color.getHex(), wood = PALETTE.wood.bench;
  if (S.open) {
    for (let i = 1; i <= N; i++) add('tread', 0, -rise * (i - 1) - 0.0225, run * (i - 0.5) + 0.01, 0, [width, 0.045, run + 0.02], wood);
    const L = len + 0.1, m = L / 2 - 0.05; for (const x of [-width / 2 + 0.05, width / 2 - 0.05, ...(width > 1.9 ? [0] : [])]) add('beam', x, -Math.sin(al) * m - 0.045 - 0.12, Math.cos(al) * m, al, [0.045, 0.24, L], wood); }
  if (S.D > 0.5 || k) for (const x of [-width / 2, width / 2]) {
    const zm = run * N / 2, ym = -rise * N / 2; add('beam', x, ym + 0.9, zm, al, [0.05, 0.09, len], rc); add('beam', x, ym + 0.48, zm, al, [0.04, 0.085, len], rc);
    const zf = run * N - 0.08, yf = -rise * zf / run; add('beam', x, yf + 0.9 - 0.625, zf, 0, [0.09, 1.25, 0.09], rc); if (N > 9) add('beam', x, ym + 0.9 - 0.55, zm, 0, [0.09, 1.1, 0.09], rc); }
  return out;
}

// T105: a porch flight's foot with k extra steps: the point ~0.2 m out from its lowest step (local x, z) and the top of that step (local y)
function stairFoot(S, k) { const d = S.run * (S.steps + k) + 0.2; return { x: S.horiz ? S.at : S.edge + S.sg * d, z: S.horiz ? S.edge + S.sg * d : S.at, y: S.y0 - S.rise * (k - 1), rise: S.rise }; }

// collapse a building's hundreds of small meshes into one mesh per material (fast on phones)
export function mergeByMaterial(root) {
  root.updateMatrixWorld(true); const groups = new Map();
  root.traverse(o => { if (!o.isMesh) return; let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals(); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    /* Henry (Dec 5): quality first (T042j): interior contents (userData.cullIn) merge into their own mesh per material, so the viewer can hide
       them far from the building; same geometry and material, so the picture is the same. */
    const cin = !!o.userData.cullIn, pl = !!o.userData.partPlain, key = (cin ? 'in:' : '') + (pl ? 'plain:' : '') + o.material.uuid;   /* T152: boxes with a detailed version stay together, apart from the rest */ if (!groups.has(key)) groups.set(key, { m: o.material, gs: [], cin, pl }); groups.get(key).gs.push(g); });
  const out = new THREE.Group(); out.name = root.name; out.userData = root.userData;
  for (const { m, gs, cin, pl } of groups.values()) { const merged = mergeGeometries(gs, false); if (merged) { const mesh = new THREE.Mesh(merged, m); if (cin) mesh.userData.cullIn = true; if (pl) mesh.userData.partPlain = true; out.add(mesh); } }
  return out;
}
