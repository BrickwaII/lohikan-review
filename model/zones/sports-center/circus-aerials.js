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
import { CIRCUS_POST } from './data.js';   /* T117a (Dec 13): post face from the measured post section */
import { CIRCUS_RIG_GLTF } from './data.js';   /* Henry (Dec 15, T108): the downrights come from the Blender rig file (assets/circus-rig) */
import { gltfAsset } from '../../kinds/gltf.js';

/* Henry (Dec 11, T085): positions from the circus 360 s07 (calibrated camera x 27.52, z 1.40, 2.1 m up, shift 238), with the 2014 show video
   (data/circus/setups.json, T086) where s07 says nothing. High points are taken at the truss bottom chords (10.83 m, as the T082 crane bars):
   a ray from the camera to a pipe top or a hang point is cut at that height, so the model matches s07 from the camera spot (setups.json used the
   old 13 m vault, which put everything ~20 % further away). Hang points are snapped to the nearest truss (0.605 m apart). 'post' = the south-wall
   post (CIRCUS_POSTS.south index) whose rope cleat (circus-nave.js, s07) takes the haul line. GUESS marks what no picture shows. */
export const CIRCUS_DOWNRIGHTS = [
  /* s07 (bearing 89.7, top 56.2 / foot 32.9 deg up): pipe with a cross clamp at its foot; two static trapezes on four thick white ropes hang from it */
  /* Henry (Dec 12, T097): "there are 3 downrights. The front one is 1 long and wide one that holds ... one triple trapeze, 1 single static trapeze, and 2 double
     static trapezes" (pre-2015 layout). 2014 show video (f0007, f0150, f0262, f0838): a horizontal rectangular pipe frame north of (in front of) the two
     thin downrights, hung on two vertical pipes inset from its ends; ropes hang from both long pipes. Size GUESS from the video: ~2.8 m east-west (two
     double bars side by side in f0838 fill it) x ~0.9 m; drop pipes ~1.2 m apart (snapped to the trusses). Centre and foot height kept from s07's
     downright A (later year: one pipe with a 1.5 m cross): OPEN. 'front' read as the end toward the audience / north side (OPEN). */
  { id: 'A', x: 33.36, z: 1.43, foot: 5.88, frame: { len: 2.8, wid: 0.9, drops: 2 } },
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
  /* Henry (Dec 12, T097): A's two s07 bars (staticA1/A2) are replaced by the pre-2015 kit on the front frame (Henry's list). Rope tops on the frame's long
     pipes (north z 0.98, south z 1.88). 2014 video: act 1 (f0007) the long TRIPLE bar on 4 ropes, ~3 m up; act 2 (f0150) one SINGLE bar ~3.5 m up; finale
     (f0838) the two DOUBLE bars side by side, hung high on short ropes ~1.3 m under the frame ("they are higher", Henry), "metal sticking out of the sides"
     = steel stubs past the rope eyes (0.12 m, GUESS). Bar lengths: triple 2.6 m, single 0.6 m, doubles 1.2 m (GUESS, standard sizes).
     Henry (Dec 12): "not usually dragged straight up and straight down ... pulled up and off to the side": stowed = the bar hauled up beside / above the
     frame and off to one side, its ropes hanging in slack U loops under it, a haul line from the bar up through a pulley on the chords further out and
     down to a tie-off on the frame (2014 f0262/f0727: rope loops out to both sides of the frame, taped bar ends pulled up near the ceiling). Which bar goes
     to which side is a GUESS. Crash-mat heights differ by 2 cm so mats of two acts down together do not flicker. */
  /* Henry (Dec 12, T101): "All the aerial equipment are hauled up by white ropes with hook loops on the end ... All the ropes have a pulley in the roof, then go
     back down to anchors on the wall ... always pulled up and to the side (or sometimes roughly straight up) but never to the wall, always towards the ceiling".
     Every apparatus now has `haul`: a white rope whose end loop + hook bites the apparatus (bar centre, lyra tab, silk/web tail), up to a pulley block on a
     truss bottom chord, then down to a cleat on a wall post (post = index along that wall, wall 'N' = north, default south). The haul replaces the T097
     tie-offs to the frame, the chords and the yellow post. Frame bars: the pulley sits 0.9 m further out to the bar's side above it (rope ~15-20 deg off
     vertical). Which wall post each rope goes to is a GUESS (nearest post on the side the bar is pulled to; s07 shows cleats only on south posts 3, 5, 9-11). */
  { id: 'tripleA', kind: 'staticTrapeze', mode: 'triple', on: 'A', tops: [[32.06, 1.88], [32.93, 1.88], [33.79, 1.88], [34.66, 1.88]], rope: 2.9,
    stowed: { side: [1, 0], out: 1.7, rise: 1.5, tilt: 8 }, haul: { post: 10 }, mat: [33.36, 1.88, 3.6, 2.0, 0.3] },
  { id: 'singleA', kind: 'staticTrapeze', on: 'A', tops: [[33.06, 1.88], [33.66, 1.88]], bar: 0.6, rope: 2.4,
    stowed: { side: [-1, 0], out: 1.3, rise: 1.3, tilt: 20 }, haul: { post: 8 }, mat: [33.36, 1.88, 2.4, 1.8, 0.32] },
  { id: 'doubleA1', kind: 'staticTrapeze', mode: 'double', on: 'A', tops: [[32.06, 0.98], [33.26, 0.98]], stubs: 0.12, rope: 1.3,
    stowed: { side: [0, -1], out: 0.85, rise: 0.75, tilt: 0 }, haul: { post: 9, wall: 'N' }, mat: [33.36, 0.98, 3.6, 2.2, 0.34] },
  { id: 'doubleA2', kind: 'staticTrapeze', mode: 'double', on: 'A', tops: [[33.46, 0.98], [34.66, 0.98]], stubs: 0.12, rope: 1.3,
    stowed: { side: [0, -1], out: 0.85, rise: 0.75, tilt: 0 }, haul: { post: 10, wall: 'N' }, mat: false },
  /* s07 (z3 crop): B's ropes run down south-east to a bar pulled aside at ~(36.1, 6.15), ~3.7 m up; haul line to the cleat on south post 10 (GUESS route) */
  { id: 'staticB', kind: 'staticTrapeze', on: 'B', tops: [[34.86, 4.06], [35.62, 4.06]], bar: 0.75, rope: 2.6,
    /* Henry (Dec 12, T101): the bar is held by a white haul rope from its centre up to a pulley on the chords just above it (slightly toward the wall), down to
       post 10's cleat; s07's bar spot kept (the 360's line to post 10 read as this rope's wall leg: GUESS) */
    stowed: { c: [36.1, 3.75, 6.15], tilt: 0 }, haul: { p: [36.3, 6.6], post: 10 } },
  /* s07 (c1 crop, bearing 135): the T spreader's two ropes droop south-east to a bar held up near the south wall by a line from the trusses, ~5.1 m up */
  /* Henry (Dec 11, T087): the bar on the high spreader gets its own "Spreader bar" mode (mode: 'spreader'); the other static bars come down in "Static trapeze" mode */
  { id: 'spreaderC', kind: 'staticTrapeze', on: 'C', tops: [[31.82, 4.21], [32.62, 4.21]], bar: 0.8, rope: 2.6,
    /* Henry (Dec 12, T101): white haul rope + hook from the bar's centre roughly straight up to a pulley on the chords, down to post 9's cleat (s07 route kept) */
    stowed: { c: [32.8, 5.1, 6.75], tilt: 0 }, haul: { p: [32.8, 6.75], post: 9 }, mode: 'spreader' },
  /* lyras (Henry Dec 11: two). s07: a 0.9 m white-taped hoop with a crossbar in front of the backstage-door bay (bearing 178.7, 12.3 deg wide ->
     ~4.2 m away), centre ~4.0 m up; the second in the south-west (bearing 236.7, 5.6 deg -> ~9.2 m), centre ~3.5 m. (setups.json put the first one
     against the wall at 6.3 m: its size in s07 says it hangs ~5.5 m in front of the wall.) Stowed = hauled up on a rope through the rigging point,
     the tail down to a post cleat. The 2014 video had the east lyra near the SE corner (x ~38-42): OPEN. */
  /* Henry (Dec 12, T097): lyras as in the 2014 show (Henry: "work out from the video how each looks down and stowed, and the angle the haul rope comes from";
     pre-2015 years). Down (f0007): two hoops in front of the south wall, east one at x ~40.6, west one at x ~28.9 (positions read between the south-wall
     posts; z ~6.5 from setups.json, +-1.5 m), bottom ~1.3 m. Stowed (f0262, f0727): each hoop pulled UP (~5 m, against the star wall below the blue band)
     and OUT toward its end of the building (east one to x ~42.4 by the SE corner, west one to x ~25.2), close in front of the wall (z ~9.6), the hoop
     turned edge-on to the camera. The hang rope runs on a slant from the ceiling point to the hoop; the haul tail from the point's pulley and a pull-aside
     line from the hoop's bottom come down to a cleat on the nearest post (posts 12 and 5; post 12 has no cleat in s07: GUESS). s07's later-year spots
     (27.6, 5.57) and (19.83, 6.45) are replaced: OPEN (which years?). */
  /* Henry (Dec 12, T101): "never to the wall, always towards the ceiling": the stowed hoop stays at its hang point's distance from the wall (z 6.5, was pulled
     to z 9.6 against the wall) and is hauled UP and OUT toward its end of the building by a white rope hooked on its tab, running up to a pulley on the chords
     ~0.5 m further out, then down to the post cleat (posts 5 and 12). Its own hang rope goes slack in a loop. 2014 f0262: both hoops hang ~5-6 m up, each
     ~2 m further toward its end wall than when down (f0007), seen nearly edge-on. Heights and offsets GUESS (+-0.5 m). */
  { id: 'lyraW', kind: 'lyra', hang: [28.9, 6.5], dia: 0.9, stowedAt: [27.1, 5.6, 6.5], haul: { p: [26.6, 6.5], post: 5 } },
  { id: 'lyraSW', kind: 'lyra', hang: [40.6, 6.5], dia: 0.9, stowedAt: [42.2, 5.6, 6.5], haul: { p: [42.7, 6.5], post: 12 } },
  /* red silks (Henry: red after 2015, "I think"). s07: one down to the floor at (20.6, 6.7), one tied up in a hanging loop at (18.3, 4.3) (fabric from
     ~7.6 m, loop bottom ~4.7 m, tied end ~1.8 m south). Default: both tied up in hanging loops like the second. */
  /* Henry (Dec 12, T097): "the silk should be in the main circus show area" (the years before 2015; s07's spots at x 18-21 by the flying trapeze are the later
     layout). 2014 video: down (f0695) two black silks ~1-2 m in front of the south wall at x ~37.6 and ~31.0 (between posts 9-10 and 7-8; crash mats at
     their feet); stowed (f0262, f0727) each pulled UP and SIDEWAYS toward the middle yellow post (post 9, x 34.4): the fabric falls from its point, swings
     down in a U swag (bottom ~4.6 m) and is tied off at ~7 m in front of that post with the tails hanging ~1.5 m (both silks tied at the same spot).
     Colour: black as in the 2014 video (Henry Dec 11: red after 2015 "I think"): OPEN. z 9.3 and the tie height are GUESSES (+-1 m). */
  /* Henry (Dec 12, T101): "The silks are not tied to the yellow post": the tie-off is gone. Each silk's tail is caught by the hook loop of its own white haul
     rope and pulled UP toward a pulley on the chords near the middle of the show area (the 2014 f0262 swags meet just west of the middle yellow post, ~5.5-6 m
     up, tails hanging below); the fabric hangs from its point in a U to the hook, ~1.5 m of tail below it. The ropes go down to the cleats of the red posts
     either side (8 and 10), not the yellow post. Hook spots, heights and posts GUESS (+-1 m). pre2015 = the 2014 black silks. */
  { id: 'silkA', kind: 'silks', hang: [37.6, 9.3], pre2015: true, hookAt: [35.1, 7.7, 9.1], loopLow: 5.2, haul: { p: [34.95, 9.0], post: 10 } },
  { id: 'silkB', kind: 'silks', hang: [31.0, 9.3], pre2015: true, hookAt: [33.7, 7.7, 9.1], loopLow: 5.2, haul: { p: [33.85, 9.0], post: 8 } },
  /* Spanish webs: s07 shows one thick white web from the trusses at (32.8, 1.75), down to the floor that day; the 2014 video has the second ~5 m east
     of it (GUESS (37.5, 3.5), +-2-3 m). Stowed = bottom pulled up and knotted (2014 frames 262, 727). */
  /* Henry (Dec 12, T097): the 2014 video (f0695) puts the two webs just outside the front frame's ends, ~1.5 m west and ~2.3 m east of it: the west web moves
     from s07's (32.8, 1.75) (inside the new frame) to x ~30.4 (GUESS +-1 m). Stowed "up and off to the side" (f0727): the east web's tail is pulled up into
     one big slack loop and tied to the frame's east end; the west web is bunched and tied off diagonally up toward the west (to a line from the chords). */
  /* Henry (Dec 12, T101): the webs' tails are hooked by a white haul rope and pulled up and out (west web to the west, east web to the east: 2014 f0262 shows
     the east web hanging diagonally just under the ceiling) to a pulley on the chords, the rope down to the nearest south post's cleat (7 and 11). No tie to
     the frame. Spots GUESS (+-1 m). */
  { id: 'webW', kind: 'spanishWeb', hang: [30.4, 1.75], hookAt: [29.3, 8.8, 1.75], lowY: 5.6, haul: { p: [29.1, 1.75], post: 7 } },
  { id: 'webE', kind: 'spanishWeb', hang: [37.5, 3.5], hookAt: [38.7, 8.6, 3.5], lowY: 5.3, haul: { p: [38.9, 3.5], post: 11 } },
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
    /* Henry (Dec 12, T097): pre-2015 silks in the show area: black / very dark navy in the 2014 video (red after 2015 "I think"): OPEN */
    silk2014: mat({ color: 0x15161d, roughness: 0.85 }),
    pad: mat({ color: 0x1d2d5c, roughness: 0.95 }),                       /* s07 (west view): navy padded span sets round the chords */
    crash: mat({ color: 0xc8262a, roughness: 0.85 }),
  };
  /* Henry (Dec 11, T087): down silks are flat fabric, not round tubes: a double-sided red strip (same colour as the stowed silks) */
  M.silkFlat = M.silk.clone(); M.silkFlat.side = THREE.DoubleSide;
  M.silkFlat2014 = M.silk2014.clone(); M.silkFlat2014.side = THREE.DoubleSide;   /* Henry (Dec 12, T097): same flat strips in the 2014 black */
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
  const cleat = (pi) => { const at = k.POSTS[1][pi]; return V(at, 1.7, k.NH - CIRCUS_POST.face - 0.04); };
  /* crash mat under a 'down' apparatus (2014 video: red vinyl crash mats ~0.3-0.5 m thick; GUESS 2.4 x 1.8 x 0.3) */
  const crashMat = (g, x, z, w = 2.4, d = 1.8, h = 0.3) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.crash);
    m.position.set(x, h / 2, z); m.userData.crashMat = true; g.add(m); };
  /* Henry (Dec 12, T097): the front downright's frame (see CIRCUS_DOWNRIGHTS A): centre, ends and the tie-off points used by the stowed haul lines */
  const frameOf = D => { const cx = trussX(X(D.x)), h = D.frame.len / 2, w = D.frame.wid / 2;
    return { cx, z: D.z, y: D.foot, x0: cx - h, x1: cx + h, z0: D.z - w, z1: D.z + w, drops: [trussX(cx - 0.6), trussX(cx + 0.6)] }; };
  /* Henry (Dec 12, T101): the haul rig. White rope (M.haul); hookEnd = the rope's tied end loop + a steel snap hook biting the apparatus at `at`; block = a
     pulley block hung under a rigging point on a chord, turned toward its wall cleat; wallCleat = the cleat on a wall post (s07 cleats on south posts 3, 5,
     9, 10, 11 are built in circus-nave.js; any other post gets one here, GUESS); haul() = the whole rig: hook -> pulley -> down to the wall cleat. With no
     hook (act down) the rope stays rigged and its hook end hangs ~1.2 m under the pulley. */
  M.haul = mat({ color: 0xf4f2ec, roughness: 0.9 });
  const S07_CLEATS = [3, 5, 9, 10, 11];
  const wallCleat = (g, H) => { const s = H.wall === 'N' ? -1 : 1, x = k.POSTS[s][H.post], zf = s * (k.NH - CIRCUS_POST.face);
    if (s < 0 || !S07_CLEATS.includes(H.post)) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.05), M.steel); b.position.set(x, 1.75, zf - s * 0.03); g.add(b);
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 16), M.haul); coil.position.set(x, 1.52, zf - s * 0.06); g.add(coil); }
    return V(x, 1.7, zf - s * 0.04); };
  const hookEnd = (g, at) => {
    const hk = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 5, 12, Math.PI * 1.5), M.steel); hk.position.copy(at).add(V(0, 0.03, 0)); g.add(hk);
    const eye = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 5, 14), M.haul); eye.position.copy(at).add(V(0, 0.11, 0)); g.add(eye);
    return at.clone().add(V(0, 0.16, 0)); };
  const block = (g, x, z, toward) => { const at = rigPoint(g, x, z), b = new THREE.Group(); b.position.copy(at).add(V(0, -0.1, 0));
    b.rotation.y = Math.atan2(toward.x - at.x, toward.z - at.z); g.add(b);
    for (const s of [-1, 1]) { const ch = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.16, 0.13), M.steel); ch.position.set(s * 0.022, 0, 0); b.add(ch); }
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.024, 14), M.steel); w.rotation.z = Math.PI / 2; b.add(w);
    return at.clone().add(V(0, -0.1, 0)); };
  const haul = (g, hookAt, H, px, pz) => { const cl = wallCleat(g, H), P = block(g, px, pz, cl);
    tube(g, [P, cl], 0.007, M.haul, 2);
    if (hookAt) tube(g, [hookEnd(g, hookAt), P], 0.007, M.haul, 2);
    else { const end = P.clone().add(V(0, -1.2, 0)); tube(g, [P, end.clone().add(V(0, 0.16, 0))], 0.007, M.haul, 2); hookEnd(g, end); }
    return P; };
  k._aerialTools = { V, X, CHORD, trussX, M, lineM, rod, line, tube, ribbon, sagPts, rigPoint, pulley, cleat, crashMat, frameOf, haul };
  return k._aerialTools;
}

/* ---- the permanent downrights (Henry Dec 11 LOCKED: part of the building setup in every mode) ---- */
function buildDownrights(k) {
  const { V, X, CHORD, trussX, M, rod, line, frameOf } = tools(k), swayM = new THREE.LineBasicMaterial({ color: 0x9a9fa3 });
  const g = new THREE.Group(); g.name = 'circus-downrights'; g.userData = { circusSetup: 'downrights', state: 'permanent' };
  for (const d of CIRCUS_DOWNRIGHTS) {
    if (d.frame) {   /* Henry (Dec 12, T097): the front downright = a long, wide pipe frame on two drop pipes (2014 video), sway lines from the drops to the trusses */
      const F = frameOf(d);
      for (const x of F.drops) { rod(g, V(x, CHORD, F.z), V(x, F.y, F.z), 0.03, M.galv, 12);
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.2), M.steel); plate.position.set(x, CHORD - 0.03, F.z); g.add(plate);
        for (const s of [-1, 1]) line(g, [V(x, F.y + 1.0, F.z), V(x, CHORD, F.z + s * 1.6)], swayM); }
      for (const z of [F.z0, F.z1]) rod(g, V(F.x0, F.y, z), V(F.x1, F.y, z), 0.027, M.galv, 10);          /* the two long pipes the ropes hang from */
      for (const x of [F.x0, ...F.drops, F.x1]) rod(g, V(x, F.y, F.z0), V(x, F.y, F.z1), 0.024, M.galv, 10);   /* end and middle cross pipes */
      for (const x of F.drops) { const cl = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.11), M.steel); cl.position.set(x, F.y + 0.03, F.z); g.add(cl); }
      for (const x of [F.x0, F.x1]) for (const z of [F.z0, F.z1]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), M.steel); c.position.set(x, F.y, z); g.add(c); }
      continue;
    }
    const x = trussX(X(d.x)), z = d.z, top = V(x, CHORD, z), foot = V(x, d.foot, z);
    rod(g, top, foot, 0.03, M.galv, 12);                                   /* 2" galvanised pipe */
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.2), M.steel); plate.position.set(x, CHORD - 0.03, z); g.add(plate);   /* beam clamp on the chord */
    const cl = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.11), M.steel); cl.position.set(x, d.foot + 0.04, z); g.add(cl);         /* foot clamp (s07) */
    /* sway braces: s07 shows thin steel lines from the pipe ~1 m above the foot up to the trusses on both sides (count GUESS: two) */
    for (const s of [-1, 1]) line(g, [V(x, d.foot + 1.0, z), V(trussX(x + s * 1.8), CHORD, z + s * 0.4)], swayM);
    if (d.cross) { const h = d.crossLen / 2; rod(g, V(x - h, d.foot, z), V(x + h, d.foot, z), d.spreader ? 0.03 : 0.024, M.galv, 10);
      for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), M.steel); cap.position.set(x + s * h, d.foot, z); g.add(cap); } }
  }
  /* Henry (Dec 15, T108): the Blender rig file's part_downrights (pipes, beam clamps, scaffold couplers, sway wires at the same numbers) replaces these
     once it is in; this group stays as the stand-in (same root at x = ox as the trapeze, data.js CIRCUS_RIG_GLTF; the file is loaded once). */
  const hd = new THREE.Group(); hd.name = 'circus-downrights (gltf)'; hd.position.set(X(CIRCUS_RIG_GLTF.ox), 0, 0); g.position.x = -hd.position.x;
  return gltfAsset(CIRCUS_RIG_GLTF.asset, g, { root: hd, only: { '^part_(trapeze|downrights)$': CIRCUS_RIG_GLTF.part.downrights }, lods: CIRCUS_RIG_GLTF.lods, eager: false, far: CIRCUS_RIG_GLTF.far, castShadow: false, receiveShadow: false });   // like the rest of the interior (T100)
}

/* ---- one apparatus in a state ---- */
export function buildCircusApparatus(k, id, state = 'stowed') {
  const A = CIRCUS_APPARATUS.find(a => a.id === id); if (!A) throw new Error('unknown circus apparatus ' + id);
  const { V, X, CHORD, trussX, M, rod, line, tube, ribbon, sagPts, rigPoint, pulley, cleat, crashMat, frameOf, haul } = tools(k);
  const g = new THREE.Group(); g.name = 'circus-' + id; g.userData = { circusSetup: A.kind, state, id };
  const down = state === 'down';
  /* Henry (Dec 12, T097): a small rope cleat where a post has none from s07 (e.g. post 12 for the east lyra): GUESS */
  const extraCleat = pi => { if ([3, 5, 9, 10, 11].includes(pi)) return; const c = cleat(pi);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.05), M.steel); b.position.set(c.x, 1.75, c.z + 0.01); g.add(b); };

  if (A.kind === 'staticTrapeze' && A.stowed.side) {
    /* Henry (Dec 12, T097): bars on the front frame. Rope eyes on the bar under each rope top (4 ropes for the triple); doubles get steel stubs past the eyes.
       Down: hung straight under the tops, crash mat under. Stowed: hauled up and off to one side (see CIRCUS_APPARATUS). */
    const D = CIRCUS_DOWNRIGHTS.find(d => d.id === A.on), F = frameOf(D), dx = F.cx - X(D.x);
    const tops = A.tops.map(([x, z]) => V(X(x) + dx, D.foot, z));
    const mid = tops[0].clone().lerp(tops[tops.length - 1], 0.5), along = tops[tops.length - 1].clone().sub(tops[0]).setY(0).normalize();
    const offs = tops.map(t => t.clone().sub(mid).dot(along)), half = A.bar ? A.bar / 2 : Math.max(...offs);
    const eyeOffs = tops.length === 2 && A.bar ? [-half, half] : offs;
    let c, dir;
    /* Henry (Dec 12, T101): the stowed spot is worked out in both states: the haul pulley over it stays rigged when the bar is down */
    const S = A.stowed, side = V(S.side[0], 0, S.side[1]).normalize(), cS = mid.clone().addScaledVector(side, S.out); cS.y = D.foot + S.rise;
    if (down) { c = mid.clone(); c.y = D.foot - A.rope; dir = along.clone(); }
    else { const t = THREE.MathUtils.degToRad(S.tilt || 0);
      c = cS.clone();
      dir = along.clone().multiplyScalar(Math.cos(t)).add(V(0, Math.sin(t), 0)).normalize(); }
    const eyes = eyeOffs.map(o => c.clone().addScaledVector(dir, o));
    for (let i = 0; i < tops.length; i++) { const L = tops[i].distanceTo(eyes[i]);
      if (down) tube(g, [tops[i], eyes[i]], 0.012, M.rope, 2);
      else tube(g, sagPts(tops[i], eyes[i], Math.max(0.15, (A.rope - L) * 0.6), 10), 0.012, M.rope, 20); }   /* slack U loops under the hauled-up bar */
    const e0 = c.clone().addScaledVector(dir, -half), e1 = c.clone().addScaledVector(dir, half);
    rod(g, e0, e1, 0.014, M.tape, 10);   /* ~28 mm steel bar, white tape */
    for (const e of eyes) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), M.tape); s.position.copy(e); g.add(s); }
    if (A.stubs) for (const s of [-1, 1]) { const a = s < 0 ? e0 : e1, b = a.clone().addScaledVector(dir, s * A.stubs); rod(g, a, b, 0.016, M.steel, 8);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), M.steel); cap.position.copy(b); g.add(cap); }   /* "metal sticking out of the sides" */
    if (down) { if (A.mat) crashMat(g, X(A.mat[0]) + dx, A.mat[1], A.mat[2], A.mat[3], A.mat[4]); }
    /* haul line: from the bar up to a pulley on the chords further out to the side, back down at a slant to a tie-off on the frame's nearest corner */
    /* Henry (Dec 12, T101): white haul rope hooked on the bar's centre, up to the pulley 0.9 m further out, then down to the wall post's cleat (not the frame) */
    haul(g, down ? null : c.clone().add(V(0, 0.015, 0)), A.haul, cS.x + side.x * 0.9, cS.z + side.z * 0.9);
  }

  else if (A.kind === 'staticTrapeze') {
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
      /* Henry (Dec 12, T101): every bar hangs on its white haul rope (hook on the bar's centre) from a roof pulley; the rope runs down to the wall cleat */
      haul(g, c.clone().add(V(0, 0.015, 0)), A.haul, X(A.haul.p[0]) + dx, A.haul.p[1]);
    }
    if (down) haul(g, null, A.haul, X(A.haul.p[0]) + dx, A.haul.p[1]);   /* Henry (Dec 12, T101): the haul rope stays rigged when the bar is down */
    rod(g, ends[0], ends[1], 0.014, M.tape, 10);   /* ~28 mm steel bar, white tape */
    for (const e of ends) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), M.tape); s.position.copy(e); g.add(s); }   /* taped rope eyes */
  }

  else if (A.kind === 'lyra') {
    const hook = rigPoint(g, X(A.hang[0]), A.hang[1]), r = A.dia / 2;
    const cy = down ? 1.3 + r : A.stowedY;   /* down: hoop bottom ~1.3 m (2014 video: 1.2-1.5 m) */
    /* Henry (Dec 12, T097): stowed = pulled up AND aside to A.stowedAt (2014 video), the hang rope on a slant; down = straight under the point */
    const c = !down && A.stowedAt ? V(X(A.stowedAt[0]), A.stowedAt[1], A.stowedAt[2]) : V(hook.x, cy, hook.z);
    /* hoop faces the s07 camera as it does in the 360 (both hoops read as near circles there); lyras swivel, so this is only that day's turn */
    /* Henry (Dec 12, T097): stowed against the wall the hoop turns edge-on to the 2014 camera (f0262): its plane follows the pull-aside line */
    const hg = new THREE.Group(); hg.position.copy(c); hg.rotation.y = !down && A.stowedAt ? Math.atan2(c.x - hook.x, c.z - hook.z) : Math.atan2(27.52 + (k.cx0 - 10) - c.x, 1.40 - c.z); g.add(hg);
    hg.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.016, 8, 40), M.lyra));   /* 25-32 mm tube, taped */
    rod(hg, V(-r * 0.75, r * 0.66, 0), V(r * 0.75, r * 0.66, 0), 0.012, M.lyra);   /* crossbar near the top */
    const tab = V(c.x, c.y + r + 0.08, c.z); rod(g, V(c.x, c.y + r, c.z), tab, 0.01, M.steel);   /* tab + swivel */
    if (down) { tube(g, [tab, hook], 0.008, M.rope, 2); crashMat(g, c.x, c.z, 2.0, 2.0); }
    else if (A.haul) { /* Henry (Dec 12, T101): the hoop hangs on the white haul rope hooked on its tab, pulled up and out to the roof pulley; its own hang rope
         (~8.3 m, point to tab) goes slack in a loop below the straight line (sag GUESS) */
      const L = hook.y - (1.3 + 2 * r + 0.08), d = hook.distanceTo(tab);
      tube(g, sagPts(hook, tab, Math.min(1.4, Math.max(0.2, (L - d) * 0.5)), 12), 0.008, M.rope, 24); }
    else if (A.stowedAt) { /* Henry (Dec 12, T097): slanted hang rope from the point's pulley to the hoop; haul tail from the pulley and a pull-aside line from
         the hoop's bottom both come down to the post's cleat (2014 f0262: a thin line runs from the stowed hoop toward the post) */
      const p = pulley(g, hook), cl = cleat(A.post); extraCleat(A.post);
      tube(g, [p, tab], 0.008, M.rope, 2); line(g, [p, cl]); line(g, [V(c.x, c.y - r, c.z), cl]); }
    else { const p = pulley(g, hook); line(g, [tab, p]); line(g, [p, cleat(A.post)]); }   /* hauled up through the point, tail to the post cleat */
    if (A.haul) haul(g, down ? null : tab, A.haul, X(A.haul.p[0]), A.haul.p[1]);
  }

  else if (A.kind === 'silks') {
    const hook = rigPoint(g, X(A.hang[0]), A.hang[1]);
    const r8 = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 14), M.steel); r8.position.copy(hook).add(V(0, -0.1, 0)); g.add(r8);   /* rescue 8 */
    /* folded fabric reads ~0.2-0.3 m wide: a flattened tube */
    /* Henry (Dec 12, T097): the 2014 show-area silks (A.tieAt) are black: OPEN */
    const silkM = A.tieAt ? M.silk2014 : M.silk, silkFlatM = A.tieAt ? M.silkFlat2014 : M.silkFlat;
    /* Henry (Dec 12, T101): the 2014 silks are marked pre2015 now (no tie-off any more) */
    const black = A.tieAt || A.pre2015, silkM2 = black ? M.silk2014 : M.silk, silkFlatM2 = black ? M.silkFlat2014 : M.silkFlat;
    const band = (pts, seg = 30) => { const t = tube(g, pts, 0.07, silkM2, seg); return t; };
    const top = V(hook.x, hook.y - 0.18, hook.z);
    /* s07: a thin rigging line from the point down to the fabric, which starts ~3 m lower (stowed: at loopTop) */
    if (!down && !A.tieAt && !A.hookAt) { tube(g, [top, V(hook.x, A.loopTop + 0.05, hook.z)], 0.006, M.steel, 2); top.y = A.loopTop + 0.1; }
    if (down) { /* Henry (Dec 11, T087): "make the down silks flat fabric (two hanging strips), not round tubes". The silk is folded at the rescue 8 into two
         tails, each a gathered strip ~0.3 m wide (GUESS), hanging side by side to the crash mat (top 0.3 m) and lying on it for the last ~0.5 m. The strips face
         the s07 camera, as the lyras do. */
      const toCam = V(27.52 + (k.cx0 - 10) - hook.x, 0, 1.40 - hook.z).normalize(), side = V(-toCam.z, 0, toCam.x);
      for (const s of [-1, 1]) { const o = (d) => side.clone().multiplyScalar(s * d);
        ribbon(g, [top, top.clone().add(o(0.17)).setY(top.y - 0.6), V(hook.x, 1.6, hook.z).add(o(0.2)), V(hook.x, 0.34, hook.z).add(o(0.26)), V(hook.x, 0.31, hook.z).add(o(0.3)).addScaledVector(toCam, 0.45)], 0.3, silkFlatM2, side, 48); }
      crashMat(g, hook.x, hook.z, 2.0, 2.0); }
    else if (A.hookAt) { /* Henry (Dec 12, T101): no tie-off: the tail is caught by the haul rope's hook and pulled up toward the roof pulley; the fabric falls
         from the point in a U swag and rises to the hook, the rest of the tail hangs below the hook */
      const T = V(X(A.hookAt[0]), A.hookAt[1], A.hookAt[2]), lowP = top.clone().lerp(T, 0.45); lowP.y = A.loopLow;
      band([top, top.clone().lerp(T, 0.08).setY(top.y - 2.0), top.clone().lerp(T, 0.28).setY(A.loopLow + 0.6), lowP, top.clone().lerp(T, 0.72).setY((A.loopLow + T.y) / 2 - 0.1), T], 48);
      band([T, V(T.x - 0.03, T.y - 0.8, T.z + 0.02), V(T.x - 0.05, T.y - 1.5, T.z + 0.04)], 8);   /* tail below the hook */
      const kn = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), silkM2); kn.position.copy(T); g.add(kn); }
    else if (A.tieAt) { /* Henry (Dec 12, T097): "pulled up and off to the side" (2014 f0262/f0727): the fabric falls from the point, swings down in a U swag
         and rises to the tie-off in front of the middle post, where both silks are tied; the tails hang below the tie */
      const T = V(X(A.tieAt[0]), A.tieAt[1], A.tieAt[2]), lowP = top.clone().lerp(T, 0.42); lowP.y = A.loopLow;
      band([top, top.clone().lerp(T, 0.08).setY(top.y - 2.2), top.clone().lerp(T, 0.25).setY(A.loopLow + 0.7), lowP, T.clone().lerp(top, 0.25).setY(A.loopLow + 0.9), T], 48);
      band([T, V(T.x + 0.04, T.y - 0.8, T.z + 0.02), V(T.x + 0.02, T.y - 1.5, T.z + 0.04)], 8);   /* tails */
      const kn = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), silkM); kn.position.copy(T); g.add(kn);
      line(g, [T, V(T.x, CHORD, T.z)]); }   /* the tie-off hangs on a line from the chords (GUESS: s07 has no post tie that high) */
    else { /* tied up in a hanging loop (s07 second silk; 2014 frames 7, 262, 727): fabric down from the point, a U loop, the tails tied off beside it */
      const [ox, oz] = A.loopTo, end = V(hook.x + ox, A.loopTop - 1.7, hook.z + oz);
      band([top, V(hook.x, A.loopTop, hook.z), V(hook.x + ox * 0.3, A.loopLow + 0.25, hook.z + oz * 0.3), V(hook.x + ox * 0.55, A.loopLow, hook.z + oz * 0.55), V(hook.x + ox * 0.85, A.loopLow + 0.45, hook.z + oz * 0.85), end], 40);
      band([end, V(end.x, end.y - 0.45, end.z + 0.03)], 4);   /* knotted tails */
      const kn = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), silkM); kn.position.copy(end); g.add(kn); }
    if (A.haul) haul(g, down ? null : V(X(A.hookAt[0]), A.hookAt[1] + 0.09, A.hookAt[2]), A.haul, X(A.haul.p[0]), A.haul.p[1]);   /* Henry (Dec 12, T101) */
  }

  else if (A.kind === 'spanishWeb') {
    const hook = rigPoint(g, X(A.hang[0]), A.hang[1]), top = V(hook.x, hook.y - 0.12, hook.z);
    const sw = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.1, 8), M.steel); sw.position.copy(hook).add(V(0, -0.06, 0)); g.add(sw);
    /* hand/foot loop near the top (2014 video) */
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.014, 6, 16), M.rope); loop.position.copy(top).add(V(0.17, -1.4, 0)); g.add(loop);
    if (down) { tube(g, [top, V(top.x, 0.5, top.z), V(top.x + 0.4, 0.02, top.z + 0.2)], 0.02, M.rope, 20); crashMat(g, top.x, top.z, 3.0, 1.5); }
    else if (A.hookAt) { /* Henry (Dec 12, T101): the tail hooked by the haul rope and pulled up and out toward the roof pulley: the web hangs from its point in
         a long slack loop up to the hook, knot + short tail below it (no tie to the frame or the chords) */
      const T = V(X(A.hookAt[0]), A.hookAt[1], A.hookAt[2]), lowP = top.clone().lerp(T, 0.45); lowP.y = A.lowY;
      tube(g, [top, top.clone().lerp(T, 0.1).setY(top.y - 2.0), top.clone().lerp(T, 0.3).setY(A.lowY + 0.5), lowP, top.clone().lerp(T, 0.75).setY((A.lowY + T.y) / 2), T], 0.02, M.rope, 48);
      const kn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M.rope); kn.position.copy(T); g.add(kn);
      tube(g, [T, V(T.x + 0.05, T.y - 0.7, T.z + 0.04)], 0.02, M.rope, 4); }
    else if (A.tieAt) { /* Henry (Dec 12, T097): "pulled up and off to the side" (2014 f0727): the web hangs from its point in a long slack loop and its tail is
         pulled up sideways and tied off (east web: to the front frame's east end; west web: high to the west on a line from the chords), knot + short tail */
      const F = A.tieAt === 'frameE' ? frameOf(CIRCUS_DOWNRIGHTS.find(d => d.frame)) : null;
      const T = F ? V(F.x1, F.y + 0.02, F.z) : V(X(A.tieAt[0]), A.tieAt[1], A.tieAt[2]), lowP = top.clone().lerp(T, 0.45); lowP.y = A.lowY;
      tube(g, [top, top.clone().lerp(T, 0.1).setY(top.y - 2.0), top.clone().lerp(T, 0.3).setY(A.lowY + 0.5), lowP, T.clone().lerp(top, 0.25).setY(Math.min(T.y, A.lowY + 0.8)), T], 0.02, M.rope, 48);
      const kn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M.rope); kn.position.copy(T); g.add(kn);
      tube(g, [T, V(T.x + 0.05, T.y - 0.55, T.z + 0.04)], 0.02, M.rope, 4);
      if (!F) line(g, [T, V(T.x, CHORD, T.z)]); }
    else { /* bottom end pulled up and knotted (s07 web in use that day; 2014: "bunched and knotted, hanging diagonally ~8-10 m up") */
      tube(g, [top, V(top.x, A.lowY + 1.0, top.z), V(top.x + 0.12, A.lowY, top.z + 0.05), V(top.x + 0.28, A.lowY + 0.6, top.z + 0.1), V(top.x + 0.12, A.knotY, top.z + 0.04)], 0.02, M.rope, 40);
      const kn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M.rope); kn.position.set(top.x + 0.1, A.knotY, top.z + 0.03); g.add(kn);
      tube(g, [V(top.x + 0.1, A.knotY, top.z + 0.03), V(top.x + 0.16, A.knotY - 0.5, top.z + 0.06)], 0.02, M.rope, 4); }
    if (A.haul) haul(g, down ? null : V(X(A.hookAt[0]), A.hookAt[1] + 0.06, A.hookAt[2]), A.haul, X(A.haul.p[0]), A.haul.p[1]);   /* Henry (Dec 12, T101) */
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
