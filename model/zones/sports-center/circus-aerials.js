// Circus aerial rigging (not the flying trapeze): downrights with the high spreader, static trapezes, lyras, silks, Spanish webs, their ceiling
// rigging points, pulleys and haul lines to the wall-post cleats. Part of the Sports Center + Circus zone; called from ./circus-equipment.js.
// Read ./NOTES.md before changing. Local frame (data.js): x = east, y = up from the circus floor, z = south (m). Positions are written for
// cx0 = 10 (X() shifts them).
//
// Setups ("modes", Henry Dec 11 LOCKED): the DEFAULT setup has every aerial apparatus hanging from its fixed point, pulled up / up-and-aside with
// ropes ('stowed'). Each apparatus is its own group with userData { circusSetup: <kind>, state, id }. buildCircusApparatus(k, id, state) builds
// one in 'stowed' or 'down' (hung low / to the floor, crash mat under it); the aerials group's userData.setState(id, state) swaps one in place
// (for T087's mode picker). The downrights and the high spreader are permanent (userData.state 'permanent').
import * as THREE from 'three';

/* Henry (Dec 11, T085): positions from the circus 360 s07 (calibrated camera x 27.52, z 1.40, 2.1 m up, shift 238), with the 2014 show video
   (data/circus/setups.json, T086) where s07 says nothing. High points are taken at the truss bottom chords (10.83 m, as the T082 crane bars):
   a ray from the camera to a pipe top or a hang point is cut at that height, so the model matches s07 from the camera spot (setups.json used the
   old 13 m vault, which put everything ~20 % further away). Hang points are snapped to the nearest truss (0.605 m apart). 'post' = the south-wall
   post (CIRCUS_POSTS.south index) whose rope cleat (circus-nave.js, s07) takes the haul line. GUESS marks what no picture shows. */
export const CIRCUS_DOWNRIGHTS = [
  /* s07 (bearing 89.7, top 56.2 / foot 32.9 deg up): pipe with a cross clamp at its foot; two static trapezes on four thick white ropes hang from it */
  { id: 'A', x: 33.36, z: 1.43, foot: 5.88, cross: 'x', crossLen: 1.5 },
  /* s07 (bearing 109, foot 18.8 deg): plain clamp at the foot, one static trapeze */
  { id: 'B', x: 35.24, z: 4.06, foot: 4.88, cross: null },
  /* s07 (bearing 120.9, foot 26.7 deg): the T: a ~0.9 m horizontal spreader pipe (east-west) at the foot. Henry Dec 11: "the high spreader and the
     downrights are always in the same positions". The 2014 video shows ONE high spreader frame (~2.5-3 m, 4 ropes) and TWO downrights instead: OPEN. */
  { id: 'C', x: 32.22, z: 4.21, foot: 4.86, cross: 'x', crossLen: 0.9, spreader: true },
];

export const CIRCUS_APPARATUS = [
  /* static trapezes: rope tops on the downright feet, 0.6-0.75 m bars, ~2.4 m ropes (GUESS: standard static trapeze); stowed bar from s07 */
  /* s07 (z4 crop): A's two bars hoisted almost upright toward the north (bearing 76-78), ~6.8 and ~5.2 m up, by thin lines from the trusses */
  /* Henry (Dec 11, T087 modes): A's two bars hang side by side when down, so they share one wider crash mat (two mats would overlap): GUESS 3.2 x 1.8 m */
  { id: 'staticA1', kind: 'staticTrapeze', on: 'A', tops: [[32.68, 1.43], [33.28, 1.43]], bar: 0.6, rope: 2.4,
    stowed: { c: [33.0, 6.6, 0.15], tilt: 70, hoist: 'top' }, mat: [33.36, 1.43, 3.2, 1.8] },
  { id: 'staticA2', kind: 'staticTrapeze', on: 'A', tops: [[33.44, 1.43], [34.04, 1.43]], bar: 0.6, rope: 2.4,
    stowed: { c: [33.55, 5.2, 0.3], tilt: 65, hoist: 'top' }, mat: false },
  /* s07 (z3 crop): B's ropes run down south-east to a bar pulled aside at ~(36.1, 6.15), ~3.7 m up; haul line to the cleat on south post 10 (GUESS route) */
  { id: 'staticB', kind: 'staticTrapeze', on: 'B', tops: [[34.86, 4.06], [35.62, 4.06]], bar: 0.75, rope: 2.6,
    stowed: { c: [36.1, 3.75, 6.15], tilt: 0, post: 10 } },
  /* s07 (c1 crop, bearing 135): the T spreader's two ropes droop south-east to a bar held up near the south wall by a line from the trusses, ~5.1 m up */
  /* Henry (Dec 11, T087): the bar on the high spreader gets its own "Spreader bar" mode (mode: 'spreader'); the other static bars come down in "Static trapeze" mode */
  { id: 'spreaderC', kind: 'staticTrapeze', on: 'C', tops: [[31.82, 4.21], [32.62, 4.21]], bar: 0.8, rope: 2.6,
    stowed: { c: [32.8, 5.1, 6.75], tilt: 0, hoist: 'centre', post: 9 }, mode: 'spreader' },
  /* lyras (Henry Dec 11: two). s07: a 0.9 m white-taped hoop with a crossbar in front of the backstage-door bay (bearing 178.7, 12.3 deg wide ->
     ~4.2 m away), centre ~4.0 m up; the second in the south-west (bearing 236.7, 5.6 deg -> ~9.2 m), centre ~3.5 m. (setups.json put the first one
     against the wall at 6.3 m: its size in s07 says it hangs ~5.5 m in front of the wall.) Stowed = hauled up on a rope through the rigging point,
     the tail down to a post cleat. The 2014 video had the east lyra near the SE corner (x ~38-42): OPEN. */
  { id: 'lyraW', kind: 'lyra', hang: [27.6, 5.57], dia: 0.9, stowedY: 3.96, post: 5 },
  { id: 'lyraSW', kind: 'lyra', hang: [19.83, 6.45], dia: 0.9, stowedY: 3.53, post: 3 },
  /* red silks (Henry: red after 2015, "I think"). s07: one down to the floor at (20.6, 6.7), one tied up in a hanging loop at (18.3, 4.3) (fabric from
     ~7.6 m, loop bottom ~4.7 m, tied end ~1.8 m south). Default: both tied up in hanging loops like the second. */
  { id: 'silkA', kind: 'silks', hang: [20.63, 6.67], loopTop: 7.6, loopLow: 4.7, loopTo: [0.2, 1.8] },
  { id: 'silkB', kind: 'silks', hang: [18.34, 4.28], loopTop: 7.6, loopLow: 4.7, loopTo: [0.2, 1.8] },
  /* Spanish webs: s07 shows one thick white web from the trusses at (32.8, 1.75), down to the floor that day; the 2014 video has the second ~5 m east
     of it (GUESS (37.5, 3.5), +-2-3 m). Stowed = bottom pulled up and knotted (2014 frames 262, 727). */
  { id: 'webW', kind: 'spanishWeb', hang: [32.8, 1.75], knotY: 7.2, lowY: 5.4 },
  { id: 'webE', kind: 'spanishWeb', hang: [37.5, 3.5], knotY: 7.6, lowY: 5.8 },
];

/* materials and helpers shared by every builder (made once per kit) */
function tools(k) {
  if (k._aerialTools) return k._aerialTools;
  const { S, mat, cx0 } = k;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const X = x => x + (cx0 - 10);
  const TRUSS_X0 = 10.53 + (cx0 - 10), TRUSS_DX = 0.605, CHORD = S.clereTop - 0.1 - 0.07;   /* truss bottom-chord underside (circus-nave.js) */
  const trussX = x => TRUSS_X0 + Math.round((x - TRUSS_X0) / TRUSS_DX) * TRUSS_DX;
  const M = {
    galv: mat({ color: 0xc9cdd0, metalness: 0.3, roughness: 0.45 }),      /* s07: the downrights read light silver */
    steel: mat({ color: 0x9da2a6, metalness: 0.6, roughness: 0.35 }),
    rope: mat({ color: 0xebe4d2, roughness: 0.95 }),                      /* thick cotton trapeze ropes / webs (s07: cream white) */
    tape: mat({ color: 0xf2f0ea, roughness: 0.6 }),
    lyra: mat({ color: 0xeeeae2, roughness: 0.7 }),                       /* s07: hoop wrapped in white rope/tape */
    silk: mat({ color: 0xd5161c, roughness: 0.8 }),                       /* s07: bright red */
    pad: mat({ color: 0x1d2d5c, roughness: 0.95 }),                       /* s07 (west view): navy padded span sets round the chords */
    crash: mat({ color: 0xc8262a, roughness: 0.85 }),
  };
  /* Henry (Dec 11, T087): down silks are flat fabric, not round tubes: a double-sided red strip (same colour as the stowed silks) */
  M.silkFlat = M.silk.clone(); M.silkFlat.side = THREE.DoubleSide;
  const lineM = new THREE.LineBasicMaterial({ color: 0xd8d2c2 });
  const rod = (g, a, b, r, m, seg = 8) => { const d = b.clone().sub(a), L = d.length(); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, seg), m);
    c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(c); return c; };
  const line = (g, pts, m = lineM) => g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), m));
  /* a rope through points (smooth), real thickness */
  const tube = (g, pts, r, m, seg = 24) => { const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 6, false), m); g.add(t); return t; };
  /* a flat strip (fabric) of width w through points; `side` = the direction its width lies along (kept square to the curve) */
  const ribbon = (g, pts, w, m, side, seg = 30) => { const c = new THREE.CatmullRomCurve3(pts), pos = [], idx = [];
    for (let i = 0; i <= seg; i++) { const t = i / seg, p = c.getPoint(t), tg = c.getTangent(t), s = side.clone().addScaledVector(tg, -side.dot(tg)).normalize();
      pos.push(...p.clone().addScaledVector(s, -w / 2).toArray(), ...p.clone().addScaledVector(s, w / 2).toArray());
      if (i) { const a = 2 * i - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const r = new THREE.Mesh(geo, m); g.add(r); return r; };
  /* hanging rope between a and b, sagging by `sag` at mid-span */
  const sagPts = (a, b, sag, n = 8) => { const out = []; for (let i = 0; i <= n; i++) { const t = i / n; const p = a.clone().lerp(b, t); p.y -= sag * 4 * t * (1 - t); out.push(p); } return out; };
  /* rigging point on the chords: navy padded span set round the bottom chord, a shackle and a swivel under it; returns the hook point */
  const rigPoint = (g, x, z) => { const tx = trussX(x);
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.3), M.pad); p.position.set(tx, CHORD + 0.03, z); g.add(p);
    const sw = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 8), M.steel); sw.position.set(tx, CHORD - 0.08, z); g.add(sw);
    const sh = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 5, 10), M.steel); sh.position.set(tx, CHORD - 0.17, z); g.add(sh);
    return V(tx, CHORD - 0.2, z); };
  /* pulley block under a rigging point (haul lines) */
  const pulley = (g, at) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 12), M.steel); w.rotation.x = Math.PI / 2; w.position.copy(at).add(V(0, -0.05, 0)); g.add(w); return at.clone().add(V(0, -0.08, 0)); };
  /* south-wall post cleat (circus-nave.js: posts 3, 5, 9, 10, 11 at 1.75 m, front face NH - 0.46) */
  const cleat = (pi) => { const at = k.POSTS[1][pi]; return V(at, 1.7, k.NH - 0.25 - 0.21 - 0.04); };
  /* crash mat under a 'down' apparatus (2014 video: red vinyl crash mats ~0.3-0.5 m thick; GUESS 2.4 x 1.8 x 0.3) */
  const crashMat = (g, x, z, w = 2.4, d = 1.8, h = 0.3) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.crash);
    m.position.set(x, h / 2, z); m.userData.crashMat = true; g.add(m); };
  k._aerialTools = { V, X, CHORD, trussX, M, lineM, rod, line, tube, ribbon, sagPts, rigPoint, pulley, cleat, crashMat };
  return k._aerialTools;
}

/* ---- the permanent downrights (Henry Dec 11 LOCKED: part of the building setup in every mode) ---- */
function buildDownrights(k) {
  const { V, X, CHORD, trussX, M, rod, line } = tools(k), swayM = new THREE.LineBasicMaterial({ color: 0x9a9fa3 });
  const g = new THREE.Group(); g.name = 'circus-downrights'; g.userData = { circusSetup: 'downrights', state: 'permanent' };
  for (const d of CIRCUS_DOWNRIGHTS) {
    const x = trussX(X(d.x)), z = d.z, top = V(x, CHORD, z), foot = V(x, d.foot, z);
    rod(g, top, foot, 0.03, M.galv, 12);                                   /* 2" galvanised pipe */
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.2), M.steel); plate.position.set(x, CHORD - 0.03, z); g.add(plate);   /* beam clamp on the chord */
    const cl = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.11), M.steel); cl.position.set(x, d.foot + 0.04, z); g.add(cl);         /* foot clamp (s07) */
    /* sway braces: s07 shows thin steel lines from the pipe ~1 m above the foot up to the trusses on both sides (count GUESS: two) */
    for (const s of [-1, 1]) line(g, [V(x, d.foot + 1.0, z), V(trussX(x + s * 1.8), CHORD, z + s * 0.4)], swayM);
    if (d.cross) { const h = d.crossLen / 2; rod(g, V(x - h, d.foot, z), V(x + h, d.foot, z), d.spreader ? 0.03 : 0.024, M.galv, 10);
      for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), M.steel); cap.position.set(x + s * h, d.foot, z); g.add(cap); } }
  }
  return g;
}

/* ---- one apparatus in a state ---- */
export function buildCircusApparatus(k, id, state = 'stowed') {
  const A = CIRCUS_APPARATUS.find(a => a.id === id); if (!A) throw new Error('unknown circus apparatus ' + id);
  const { V, X, CHORD, trussX, M, rod, line, tube, ribbon, sagPts, rigPoint, pulley, cleat, crashMat } = tools(k);
  const g = new THREE.Group(); g.name = 'circus-' + id; g.userData = { circusSetup: A.kind, state, id };
  const down = state === 'down';

  if (A.kind === 'staticTrapeze') {
    const D = CIRCUS_DOWNRIGHTS.find(d => d.id === A.on), dx = trussX(X(D.x)) - X(D.x);   // follow the downright's truss snap
    const tops = A.tops.map(([x, z]) => V(X(x) + dx, D.foot, z));
    const h = A.bar / 2;
    let ends;
    if (down) {   /* hung straight under the rope tops, bar ~2.4-2.6 m below them; crash mat under */
      const c = tops[0].clone().lerp(tops[1], 0.5); c.y = D.foot - A.rope;
      const dir = tops[1].clone().sub(tops[0]).setY(0).normalize();
      ends = [c.clone().addScaledVector(dir, -h), c.clone().addScaledVector(dir, h)];
      for (let i = 0; i < 2; i++) tube(g, [tops[i], ends[i]], 0.012, M.rope, 2);
      if (A.mat) crashMat(g, X(A.mat[0]) + dx, A.mat[1], A.mat[2], A.mat[3]); else if (A.mat !== false) crashMat(g, c.x, c.z);
    } else {      /* stowed: bar pulled up/aside (s07), the two ropes sag between the downright foot and the bar ends */
      const [cx, cy, cz] = A.stowed.c, c = V(X(cx) + dx, cy, cz), t = THREE.MathUtils.degToRad(A.stowed.tilt);
      const along = tops[1].clone().sub(tops[0]).setY(0).normalize();
      const dir = along.clone().multiplyScalar(Math.cos(t)).add(V(0, Math.sin(t), 0)).normalize();
      ends = [c.clone().addScaledVector(dir, -h), c.clone().addScaledVector(dir, h)];
      for (let i = 0; i < 2; i++) { const L = tops[i].distanceTo(ends[i]); tube(g, sagPts(tops[i], ends[i], Math.max(0.15, (A.rope - L) * 0.6), 10), 0.012, M.rope, 20); }
      /* the hoist line: from the bar (its top end or its middle) up to a pulley under a rigging point straight above; the tail runs down to a post cleat (GUESS route) */
      const from = A.stowed.hoist === 'top' ? ends[1] : c;
      if (A.stowed.hoist) { const p = pulley(g, rigPoint(g, from.x, from.z)); line(g, [from, p]); if (A.stowed.post != null) line(g, [p, cleat(A.stowed.post)]); }
      else if (A.stowed.post != null) line(g, [c, cleat(A.stowed.post)]);
    }
    rod(g, ends[0], ends[1], 0.014, M.tape, 10);   /* ~28 mm steel bar, white tape */
    for (const e of ends) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), M.tape); s.position.copy(e); g.add(s); }   /* taped rope eyes */
  }

  else if (A.kind === 'lyra') {
    const hook = rigPoint(g, X(A.hang[0]), A.hang[1]), r = A.dia / 2;
    const cy = down ? 1.3 + r : A.stowedY;   /* down: hoop bottom ~1.3 m (2014 video: 1.2-1.5 m) */
    const c = V(hook.x, cy, hook.z);
    /* hoop faces the s07 camera as it does in the 360 (both hoops read as near circles there); lyras swivel, so this is only that day's turn */
    const hg = new THREE.Group(); hg.position.copy(c); hg.rotation.y = Math.atan2(27.52 + (k.cx0 - 10) - c.x, 1.40 - c.z); g.add(hg);
    hg.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.016, 8, 40), M.lyra));   /* 25-32 mm tube, taped */
    rod(hg, V(-r * 0.75, r * 0.66, 0), V(r * 0.75, r * 0.66, 0), 0.012, M.lyra);   /* crossbar near the top */
    const tab = V(c.x, c.y + r + 0.08, c.z); rod(g, V(c.x, c.y + r, c.z), tab, 0.01, M.steel);   /* tab + swivel */
    if (down) { tube(g, [tab, hook], 0.008, M.rope, 2); crashMat(g, c.x, c.z, 2.0, 2.0); }
    else { const p = pulley(g, hook); line(g, [tab, p]); line(g, [p, cleat(A.post)]); }   /* hauled up through the point, tail to the post cleat */
  }

  else if (A.kind === 'silks') {
    const hook = rigPoint(g, X(A.hang[0]), A.hang[1]);
    const r8 = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 14), M.steel); r8.position.copy(hook).add(V(0, -0.1, 0)); g.add(r8);   /* rescue 8 */
    /* folded fabric reads ~0.2-0.3 m wide: a flattened tube */
    const band = (pts, seg = 30) => { const t = tube(g, pts, 0.07, M.silk, seg); return t; };
    const top = V(hook.x, hook.y - 0.18, hook.z);
    /* s07: a thin rigging line from the point down to the fabric, which starts ~3 m lower (stowed: at loopTop) */
    if (!down) { tube(g, [top, V(hook.x, A.loopTop + 0.05, hook.z)], 0.006, M.steel, 2); top.y = A.loopTop + 0.1; }
    if (down) { /* Henry (Dec 11, T087): "make the down silks flat fabric (two hanging strips), not round tubes". The silk is folded at the rescue 8 into two
         tails, each a gathered strip ~0.3 m wide (GUESS), hanging side by side to the crash mat (top 0.3 m) and lying on it for the last ~0.5 m. The strips face
         the s07 camera, as the lyras do. */
      const toCam = V(27.52 + (k.cx0 - 10) - hook.x, 0, 1.40 - hook.z).normalize(), side = V(-toCam.z, 0, toCam.x);
      for (const s of [-1, 1]) { const o = (d) => side.clone().multiplyScalar(s * d);
        ribbon(g, [top, top.clone().add(o(0.17)).setY(top.y - 0.6), V(hook.x, 1.6, hook.z).add(o(0.2)), V(hook.x, 0.34, hook.z).add(o(0.26)), V(hook.x, 0.31, hook.z).add(o(0.3)).addScaledVector(toCam, 0.45)], 0.3, M.silkFlat, side, 48); }
      crashMat(g, hook.x, hook.z, 2.0, 2.0); }
    else { /* tied up in a hanging loop (s07 second silk; 2014 frames 7, 262, 727): fabric down from the point, a U loop, the tails tied off beside it */
      const [ox, oz] = A.loopTo, end = V(hook.x + ox, A.loopTop - 1.7, hook.z + oz);
      band([top, V(hook.x, A.loopTop, hook.z), V(hook.x + ox * 0.3, A.loopLow + 0.25, hook.z + oz * 0.3), V(hook.x + ox * 0.55, A.loopLow, hook.z + oz * 0.55), V(hook.x + ox * 0.85, A.loopLow + 0.45, hook.z + oz * 0.85), end], 40);
      band([end, V(end.x, end.y - 0.45, end.z + 0.03)], 4);   /* knotted tails */
      const kn = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), M.silk); kn.position.copy(end); g.add(kn); }
  }

  else if (A.kind === 'spanishWeb') {
    const hook = rigPoint(g, X(A.hang[0]), A.hang[1]), top = V(hook.x, hook.y - 0.12, hook.z);
    const sw = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.1, 8), M.steel); sw.position.copy(hook).add(V(0, -0.06, 0)); g.add(sw);
    /* hand/foot loop near the top (2014 video) */
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.014, 6, 16), M.rope); loop.position.copy(top).add(V(0.17, -1.4, 0)); g.add(loop);
    if (down) { tube(g, [top, V(top.x, 0.5, top.z), V(top.x + 0.4, 0.02, top.z + 0.2)], 0.02, M.rope, 20); crashMat(g, top.x, top.z, 3.0, 1.5); }
    else { /* bottom end pulled up and knotted (s07 web in use that day; 2014: "bunched and knotted, hanging diagonally ~8-10 m up") */
      tube(g, [top, V(top.x, A.lowY + 1.0, top.z), V(top.x + 0.12, A.lowY, top.z + 0.05), V(top.x + 0.28, A.lowY + 0.6, top.z + 0.1), V(top.x + 0.12, A.knotY, top.z + 0.04)], 0.02, M.rope, 40);
      const kn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M.rope); kn.position.set(top.x + 0.1, A.knotY, top.z + 0.03); g.add(kn);
      tube(g, [V(top.x + 0.1, A.knotY, top.z + 0.03), V(top.x + 0.16, A.knotY - 0.5, top.z + 0.06)], 0.02, M.rope, 4); }
  }
  return g;
}

/* ---- the default setup: permanent downrights + every apparatus stowed ---- */
export function buildCircusAerials(k) {
  /* Henry (Dec 11, T085): "every aerial apparatus hanging from its fixed point (ceiling truss or downright), pulled up / up-and-aside with ropes to keep
     it out of the way" (LOCKED default setup; 2014 show frames 236-572 + s07). Downrights and the high spreader permanent; lyras, silks, webs, static
     trapezes stowed. T087 switches one to 'down' with setState(id, 'down'). */
  const g = new THREE.Group(); g.name = 'circus-aerials'; k.inn.add(g);
  g.add(buildDownrights(k));
  const parts = {};
  for (const a of CIRCUS_APPARATUS) { parts[a.id] = buildCircusApparatus(k, a.id, 'stowed'); g.add(parts[a.id]); }
  g.userData.apparatus = CIRCUS_APPARATUS.map(a => ({ id: a.id, kind: a.kind }));
  /* T087: opts.onSwap(old, new, drop) lets the mode switcher (./circus-modes.js) animate the change before the old group is dropped */
  const drop = old => { g.remove(old); old.traverse(o => { if (o.geometry) o.geometry.dispose(); }); };
  g.userData.part = id => parts[id];
  g.userData.setState = (id, state, opts = {}) => { const old = parts[id]; if (!old) return null; if (old.userData.state === state && !opts.force) return old;
    const n = buildCircusApparatus(k, id, state); parts[id] = n; g.add(n);
    if (opts.onSwap) opts.onSwap(old, n, () => drop(old)); else drop(old); return n; };
  return { aerials: g };
}
