// Circus indoor flying trapeze rig: crane bars, guy cables with pool noodles, floor anchors, net poles, the net (own group), the
// suspended board with its ladder, the fly bar (stowed at the board), the catch trap (stowed), safety lines, the catcher's rope ladder.
// Part of the Sports Center + Circus zone; called from ./circus-equipment.js. Read ./NOTES.md before changing.
// Local frame (data.js): x = east, y = up from the circus floor, z = south (m). Measured positions are written for cx0 = 10 (X() shifts them).
import * as THREE from 'three';
import { gltfAsset } from '../../kinds/gltf.js';   /* Henry (Dec 15, T108): the Blender rig replaces this one once its file is in */
import { CIRCUS_RIG_GLTF } from './data.js';

export function buildCircusTrapeze(k) {
  const { S, mat, T, inn, cx0 } = k;
  const X = x => x + (cx0 - 10);
  /* Henry (Dec 5 2026): "We should also focus on making the trapeze model accurate now" + "Use the library of photos to measure the sizes as best you can".
       Measured from the circus 360 (s07, camera solved from the room corners at x 27.52, z 1.40, 2.05 m up) with ~20 archive photos (2010-2018) for the shapes:
       - board: the orange ladder's foot is on the floor at (17.96, -1.31); its top meets the board edge seen at 22.7 deg up -> board top ~6.4 m (21 ft), platform
         ~1.3 x 1.8 m centred on z -4.0, front edge x 18.9; photos: plywood deck with a pipe rail, net hung below and behind it.
       - net: the black band seen edge-on runs 3.4-7.5 deg up (near/far edges) -> ~2.6 m high, z -2.0 to -6.0 (4 m wide, centred under the board), from x ~15 to
         ~35 (the east end is pulled up; 360 bearing 50-56 deg). The grey padded cable runs to a 2.7 m net post at (25.85, -0.02) (its base is on the floor in the 360).
       - catch side: a steel pipe ~10.5 m up across x 29.6-32.3 and the catcher's rope ladder at x ~31 -> catch trap pivot x ~31; fly bar pivot ~2.6 m east of the
         board so the bar reaches the board (4.0 m cables). Bar widths: fly bar 0.9 m, catch trap 1.1 m (standard rigs; photos agree).
       OPEN: exact board height and net length; whether the catch trap hangs from its own frame. */
  /* Henry (Dec 11 2026, T082): "spend more time updating the flying trapeze in the circus building to be much more realistic". Rebuilt part by part from the
     circus 360 s07 (same calibrated camera: x 27.52, z 1.40, 2.1 m up; positions from bearing + elevation, floor points from the 2.1 m camera height,
     high points at the truss underside ~10.5 m) and the archive photos (2016-2021). Henry's Dec 11 rules: anchor points, crane bars, board and ladder never moved;
     board, ladder and catch trap are permanent; the green pool noodles pad the cables from the anchor points to the crane bars; the lower (net) poles moved
     between years (this is the 360's layout); the net is up by default and is its own group (userData.circusSetup = 'trapezeNet') so Show mode (T087) can hide it.
     Kept from Dec 5: board top 6.4 m, deck 1.3 x 1.8 m at z -4.0, ladder foot, net 2.6 m high x 15-35, z -6..-2, east end pulled up, the post at (25.85, -0.02). */
  const rig = new THREE.Group(); rig.name = 'circus-flying-trapeze'; inn.add(rig);
  const steel = mat({ color: 0xd3d7da, metalness: 0.25, roughness: 0.45 }), galv = mat({ color: 0xb4b9bd, metalness: 0.3, roughness: 0.5 });   /* s07: the poles and pipes read light silver (a metal finish without reflections rendered near-black) */
  const cableM = new THREE.LineBasicMaterial({ color: 0x8c9196 }), ropeLineM = new THREE.LineBasicMaterial({ color: 0x1a1a1a });
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const line = (a, b, m = cableM, g = rig) => g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), m));
  /* thin cylinder from a to b (ropes thicker than a pixel, pipes, noodles) */
  const rod = (a, b, r, m, g = rig, seg = 8) => { const d = b.clone().sub(a), L = d.length(); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, seg), m);
    c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(c); return c; };
  const TRUSS_X0 = 10.53 + (cx0 - 10), TRUSS_DX = 0.605, CHORD = S.clereTop - 0.1 - 0.07;   /* truss bottom-chord underside (circus-nave.js) */
  const trussX = x => TRUSS_X0 + Math.round((x - TRUSS_X0) / TRUSS_DX) * TRUSS_DX;
  // floor anchor: steel plate bolted to the slab with an eye and a shackle
  const anchorM = mat({ color: 0x6d7175, metalness: 0.6, roughness: 0.5 });
  const anchor = (x, z) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.015, 0.2), anchorM); p.position.set(x, 0.008, z); rig.add(p);
    const eye = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 12), anchorM); eye.position.set(x, 0.055, z); rig.add(eye); return V(x, 0.07, z); };
  // turnbuckle: a short steel body on the cable ~0.25-0.6 m from its foot
  const turnbuckle = (a, b) => { const d = b.clone().sub(a).normalize(); rod(a.clone().addScaledVector(d, 0.25), a.clone().addScaledVector(d, 0.6), 0.014, galv); };
  // pool noodle: soft foam tube threaded on the cable from foot up (Henry Dec 11: kids running around don't hurt themselves)
  const noodle = (a, b, from, to, color) => { const d = b.clone().sub(a), L = d.length(); d.normalize();
    rod(a.clone().addScaledVector(d, from), a.clone().addScaledVector(d, Math.min(to, L - 0.1)), 0.033, mat({ color, roughness: 0.95, emissive: color, emissiveIntensity: 0.18 }), rig, 10); };
  const guy = (a, b, noodles = []) => { line(a, b); turnbuckle(a, b); for (const [f, t, c] of noodles) noodle(a, b, f, t, c); };
  const GREEN = 0xa6f03c, ORANGE = 0xf2742a, BLUE = 0x2f7fd6;

  const zc = -4.0, boardH = 6.4, bx0 = X(17.6), bx1 = X(18.9), netH = 2.6;
  /* Henry (Dec 12, T097): "the board is too far to the east, it needs to be moved back" (west). Moved along the s07 camera's line of sight to the board
     (bearing ~300, 22-24 deg up), so it still sits where the 360 shows it: 0.95 m west and 0.55 m north, which centres it under the fly crane
     (z -2.95..-6.15, centre -4.55: the fly bar swings to the board's middle), and so 0.45 m higher (top 6.85 m, ~22.5 ft) to keep its s07 angle.
     Deck now x 16.65-17.95. The ladder foot stays at its measured floor spot; its top follows the board. How far west is a GUESS: OPEN (Henry). */
  const zb = -4.55, boardH2 = 6.85, bxw0 = X(16.65), bxw1 = X(17.95);

  // ---- crane bars ----
  /* Henry (Dec 11, T082): the two crane bars in s07 (straight-up views, pipes just under the truss bottom chords, taken at 10.5 m): fly crane x 21.8,
     z -2.95..-6.15; catch crane x 30.2, z -3.2..-6.75. Both run north-south (across the swing), 2.5" galvanised pipe, each hung from the bottom chords of the
     two nearest trusses by short steel slings (V). Fly crane was 2.6 m in front of the board (x 21.5): s07 puts it at 21.8; catch pivot was x 31: s07 says 30.2. */
  const CRANE_Y = 10.5, cranes = { fly: { x: X(21.8), z0: -2.95, z1: -6.15 }, catch: { x: X(30.2), z0: -3.2, z1: -6.75 } };
  for (const c of Object.values(cranes)) {
    rod(V(c.x, CRANE_Y, c.z0), V(c.x, CRANE_Y, c.z1), 0.037, galv, rig, 12);
    for (const zz of [c.z0 + 0.15, c.z1 - 0.15]) for (const tx of [trussX(c.x - 0.3), trussX(c.x + 0.3)]) line(V(c.x, CRANE_Y + 0.03, zz), V(tx, CHORD, zz));
    for (const zz of [c.z0, c.z1]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 10), galv); cap.rotation.x = Math.PI / 2; cap.position.set(c.x, CRANE_Y, zz); rig.add(cap); }
  }

  // ---- anchor points + guy cables (pool noodles) ----
  /* Henry (Dec 11, T082): in s07 one floor anchor south of the net at (26.54, 6.0) (rope coil on it) takes three cables: a steep one to the catch crane's south
     end, one to the fly crane's south end, and a shallow one to the top of the net post at (25.85, -0.02). All three wear green pool noodles on their lower
     ~1.5-2.5 m (s07 bearings 186-250 deg; the projected lines match the noodles to ~2 deg). */
  const aS = anchor(X(26.54), 6.0), p1 = V(X(25.85), 2.77, -0.02);
  guy(aS, V(cranes.catch.x, CRANE_Y, cranes.catch.z0), [[0.3, 2.3, GREEN]]);
  guy(aS, V(cranes.fly.x, CRANE_Y, cranes.fly.z0), [[0.3, 2.4, GREEN]]);
  guy(aS, p1, [[0.3, 2.1, GREEN], [2.2, 4.0, GREEN]]);
  { const coil = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 18), mat({ color: 0xcfc3a5, roughness: 0.95 })); coil.rotation.x = Math.PI / 2; coil.position.set(aS.x - 0.25, 0.03, aS.z - 0.1); rig.add(coil); }
  /* OPEN (T082): the cranes' other guys (north and east/west) are not visible in s07 (hidden by the net and the truss web); none guessed. */

  // ---- lower poles (net poles): the 360's layout (Henry Dec 11: they moved between years) ----
  /* Henry (Dec 5 2026, "Yes"): only the one net post the 360 shows; the five guessed posts are gone. */
  /* Henry (Dec 11, T082): s07 shows four more thin poles standing on the floor with their bases visible (positions from the floor, +-0.5 m): west end (13.6, -3.2)
     2.7 m and (13.5, -7.9) 2.5 m; east end (35.7, -3.5) 3.0 m and (36.0, -8.25) 3.1 m. The two east poles have guys padded with orange/blue noodles running
     down east (anchor points a guess from where the cables leave the picture). One possible layout (Henry: the lower poles moved a lot between years). */
  const pole = (x, z, h, r = 0.03, m = steel) => { rod(V(x, 0, z), V(x, h, z), r, m, rig, 10);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(r * 3.5, r * 3.5, 0.02, 12), anchorM); base.position.set(x, 0.01, z); rig.add(base); return V(x, h, z); };
  pole(p1.x, p1.z, p1.y, 0.045);   // the big silver post near the 360 camera (the measured Dec 5 post)
  const pW1 = pole(X(13.6), -3.2, 2.7), pW2 = pole(X(13.5), -7.9, 2.5), pE1 = pole(X(35.7), -3.5, 3.0), pE2 = pole(X(36.0), -8.25, 3.1);
  guy(anchor(X(40.5), 3.5), pE1, [[0.3, 1.8, BLUE], [1.8, 3.4, ORANGE]]);
  guy(anchor(X(39.3), -5.8), pE2, [[0.3, 1.9, ORANGE], [1.9, 3.3, GREEN]]);

  // ---- the net: its own group, so Show mode (T087) can take it down ----
  /* Henry (Dec 11): the net is up in the default setup; only for a full circus show was it taken down. */
  /* Henry (Dec 15, T108): the net hangs straight in the interior (was a child of the rig): the rig below becomes the Blender asset's stand-in and is hidden
     once the file is in, while the net (not in the file: Show mode squashes it) must stay. Same frame, so nothing moves. */
  const net = new THREE.Group(); net.name = 'circus-trapeze-net'; net.userData.circusSetup = 'trapezeNet'; net.userData.hideIn = ['show']; inn.add(net);
  {
    const nx0 = X(15.0), nx1 = X(35.0), nz0 = -6.0, nz1 = -2.0, sag = 0.22, edgeY = netH + 0.1, sideY = netH + 0.65;
    const netTex = T(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#0d0d0d'; g.lineWidth = 5; for (let i = 0; i <= w; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, 26, 6);
    /* Henry (Dec 15, T117d): s07 north view: the bed reads as a fine dark mesh you see the wall and posts through; the model's was a coarse grid of
       thick black lines (7 px every 32 = a 10 cm mesh drawn as 3 cm cords). Now a ~5 cm mesh (5 px every 16): finer, and a little denser (~53 % cover,
       was ~39 %) because at the 360's grazing angle the real bed reads as an almost solid dark band (a first try at ~30 % vanished from s07's view). Mesh size is a GUESS from the 360 (cords not resolvable); OPEN. */
    const netM = new THREE.MeshStandardMaterial({ map: netTex, transparent: true, side: THREE.DoubleSide, roughness: 1 });
    /* Henry (Dec 11, T082): the bed sags between its edge ropes (s07: the black band is thicker in the middle; photos 2015-2016 show a slack bed),
       ~2.7 m at the edges, ~2.5 m mid-width, so ~2.6 m on average as measured on Dec 5. */
    const bed = new THREE.PlaneGeometry(nx1 - nx0, nz1 - nz0, 20, 8); bed.rotateX(-Math.PI / 2);
    { const p = bed.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getZ(i) / ((nz1 - nz0) / 2); p.setY(i, (edgeY - netH) - sag * (1 - u * u)); } bed.computeVertexNormals(); }
    const bedM = new THREE.Mesh(bed, netM); bedM.position.set((nx0 + nx1) / 2, netH, (nz0 + nz1) / 2); bedM.userData.noPanoPaint = true; net.add(bedM);   /* Henry (Dec 5): the real photo smeared across the see-through net as you walk under it */
    /* Henry (Dec 11, T082): the east end is hauled up much higher than the Dec 5 flap: s07 (bearing 43-69 deg, looking up north-east) shows the net's tail as
       a sheet rising from the bed's east end to the truss underside at about x 39.9-41.1, z -6.3..-3.8, tied up there by short lines. */
    { const tA = V(X(39.9), CHORD - 0.25, -6.2), tB = V(X(41.1), CHORD - 0.25, -3.6), g = new THREE.BufferGeometry(), b0 = V(nx1, edgeY, nz0), b1 = V(nx1, edgeY, nz1);
      g.setAttribute('position', new THREE.Float32BufferAttribute([...b0.toArray(), ...b1.toArray(), ...tB.toArray(), ...b0.toArray(), ...tB.toArray(), ...tA.toArray()], 3));
      const lu = (nz1 - nz0) / 0.77, lv = b0.distanceTo(tA) / 0.77;   // same mesh size as the bed (one texture tile = 0.77 m, 8 cells)
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, lu, 0, lu, lv, 0, 0, lu, lv, 0, lv], 2)); g.computeVertexNormals();
      const tm = netM.clone(); tm.map = netTex.clone(); tm.map.needsUpdate = true; tm.map.repeat.set(1, 1);
      const tail = new THREE.Mesh(g, tm); tail.userData.noPanoPaint = true; net.add(tail);
      rod(tA, tB, 0.014, mat({ color: 0x1b1b1b }), net, 6); for (const t of [tA, tB]) line(t, V(trussX(t.x), CHORD, t.z), ropeLineM, net);
      for (const [a, b] of [[b0, tA], [b1, tB]]) line(a, b, ropeLineM, net); }   // east end hauled up
    /* Henry (Dec 11, T082): rope work from s07 (looking north under the net) and the 2015-2016 photos: a heavy black edge rope round the bed, short tie lines with
       steel shackles every ~1.2 m from the edge rope up to a side cable ~0.55 m higher on both long sides (the shackled ropes seen above the net in s07), and the side cables running on to the end poles. */
    const edgeM = mat({ color: 0x1b1b1b, roughness: 0.9 }), shM = mat({ color: 0xb9bec2, metalness: 0.7, roughness: 0.3 });
    for (const zz of [nz0, nz1]) rod(V(nx0, edgeY, zz), V(nx1, edgeY, zz), 0.016, edgeM, net, 6);
    rod(V(nx0, edgeY, nz0), V(nx0, edgeY, nz1), 0.016, edgeM, net, 6);
    const shackle = (x, y, z) => { const s = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 5, 10), shM); s.position.set(x, y, z); s.rotation.y = Math.PI / 2; net.add(s); };
    for (const zz of [nz0, nz1]) { line(V(nx0, sideY, zz), V(nx1, sideY, zz), cableM, net);
      for (let x = nx0 + 0.6; x < nx1; x += 1.2) { line(V(x, edgeY, zz), V(x, sideY, zz), ropeLineM, net); shackle(x, sideY - 0.04, zz); } }
    /* white rope loops on the edge rope: in the 2015-2016 photos, not in s07 (the 360's year): left out of the default. */
    // side cables on to the end poles, and the near post's tie to the south side cable
    line(V(nx0, sideY, nz1), pW1, cableM, net); line(V(nx0, sideY, nz0), pW2, cableM, net);
    line(V(nx1, sideY, nz1), pE1, cableM, net); line(V(nx1, sideY, nz0), pE2, cableM, net);
    line(p1, V(p1.x, sideY, nz1), cableM, net);
  }

  /* Henry (Dec 5 2026): the thick grey padded cable added this morning showed up as a giant metal bar: removed. */
  /* Henry (Dec 5 2026): indoor rig, so the fly bar hangs straight from the trusses; only the catch side keeps its pipe (seen in the 360). */
  /* Henry (Dec 11, T082): s07 does show a pipe (crane bar) on the fly side too, and the grey padding is canvas round the post's guy fitting (not modelled: small). */
  // ---- the board ----
  /* Henry (Dec 11, T082): s07 shows the board HANGING from the trusses: a dark (black-painted) plank deck on a steel frame, held by cables from its corners
     with diagonal sway lines; nothing stands under it (the floor below it is bare in s07), so the four floor legs and the pipe rail of Dec 5 are gone.
     The 2016 photo (cb8d3d89df) shows a white steel upright at the front and a black net hung round the back of the deck (guessed ~1.5 m high on the back and
     both sides). Top 6.4 m and deck 1.3 x 1.8 m at z -4.0 kept from Dec 5. */
  {
    const deckM = mat({ color: 0x2a2826, roughness: 0.8 }), frameM = mat({ color: 0x3b3d40, metalness: 0.5, roughness: 0.5 }), white = mat({ color: 0xeeeeea, roughness: 0.5 });
    const bx0 = bxw0, bx1 = bxw1, zc = zb, boardH = boardH2;   /* Henry (Dec 12, T097): the board's new spot (above) */
    const dw = bx1 - bx0, dd = 1.8;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(dw, 0.05, dd), deckM); deck.position.set((bx0 + bx1) / 2, boardH - 0.025, zc); rig.add(deck);
    for (const dz of [-dd / 2, dd / 2]) { const f = new THREE.Mesh(new THREE.BoxGeometry(dw + 0.05, 0.08, 0.05), frameM); f.position.set((bx0 + bx1) / 2, boardH - 0.065, zc + dz); rig.add(f); }
    for (const xx of [bx0, bx1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, dd + 0.05), frameM); f.position.set(xx, boardH - 0.065, zc); rig.add(f); }
    /* Henry (Dec 11, T082): s07 shows only thin steel hanger cables from the deck corners to the truss chords and sway lines; the white front pipe and the back
       net of the 2016 photo (cb8d3d89df) are not there in the 360's year, so they are left out of the default. */
    for (const dz of [-dd / 2 + 0.05, dd / 2 - 0.05]) {
      for (const xx of [bx0 + 0.04, bx1 - 0.04]) line(V(xx, boardH, zc + dz), V(xx, CHORD, zc + dz));
      line(V(bx0 + 0.04, boardH, zc + dz), V(trussX(bx0 - 2.2), CHORD, zc + dz * 1.4));
      line(V(bx1 - 0.04, boardH, zc + dz), V(trussX(bx1 + 1.8), CHORD, zc + dz * 1.4));
    }
    // tie-off cleat post for the fly bar hook-up and the safety lines: a short steel stub at the deck's front corner
    rod(V(bx1 - 0.06, boardH, zc - dd / 2 + 0.08), V(bx1 - 0.06, boardH + 1.1, zc - dd / 2 + 0.08), 0.02, galv);

    // ---- back apron: the net round the back of the board ----
    /* Henry (Dec 12, T097): "the board is missing its back apron". Read as the black net hung round the back of the deck (2016 photo cb8d3d89df: a black
       net from the deck edge up ~1-2 m in a sagging curve behind the people; 2019 photo a894bd9676: the net rising high on the corner posts behind the board).
       Back edge and ~0.7 m of each side; top edge ~2.0 m above the deck at the back corners (tied to the hanger cables), sagging to ~1.2 m mid-back and
       ~1.4 m at the side ends; bottom on the deck frame. Heights and wrap length are GUESSES; whether 'back apron' means this net: OPEN (Henry). */
    { const apTex = T(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#0d0d0d'; g.lineWidth = 6; for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, 1, 1);
      const apM = new THREE.MeshStandardMaterial({ map: apTex, transparent: true, side: THREE.DoubleSide, roughness: 1 });
      const wrap = 0.7, zN = zc - dd / 2 - 0.03, zS = zc + dd / 2 + 0.03, xb = bx0 - 0.03, yb = boardH - 0.1, tile = 0.4;   // one texture tile = 0.4 m (8 meshes of 5 cm)
      const path = [], N = 10;
      for (let i = 0; i <= N; i++) { const t = i / N; path.push([xb + wrap * (1 - t), zN, 1.4 + 0.6 * t - 0.08 * Math.sin(Math.PI * t)]); }               // north side, front -> back
      for (let i = 1; i <= 2 * N; i++) { const t = i / (2 * N); path.push([xb, zN + (zS - zN) * t, 2.0 - 0.8 * Math.sin(Math.PI * t)]); }               // back, sagging
      for (let i = 1; i <= N; i++) { const t = i / N; path.push([xb + wrap * t, zS, 2.0 - 0.6 * t - 0.08 * Math.sin(Math.PI * t)]); }                   // south side, back -> front
      const pos = [], uv = [], idx = []; let run = 0;
      path.forEach(([x, z, top], i) => { if (i) run += Math.hypot(x - path[i - 1][0], z - path[i - 1][1]);
        pos.push(x, yb, z, x, boardH + top, z); uv.push(run / tile, 0, run / tile, (top + 0.1) / tile);
        if (i) { const a = 2 * i - 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
      const ag = new THREE.BufferGeometry(); ag.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ag.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ag.setIndex(idx); ag.computeVertexNormals();
      const apron = new THREE.Mesh(ag, apM); apron.name = 'circus-board-apron'; apron.userData.noPanoPaint = true; rig.add(apron);
      const edgeM2 = mat({ color: 0x1b1b1b, roughness: 0.9 });
      for (let i = 1; i < path.length; i++) rod(V(path[i - 1][0], boardH + path[i - 1][2], path[i - 1][1]), V(path[i][0], boardH + path[i][2], path[i][1]), 0.01, edgeM2, rig, 5);   // top edge rope
      // the back corners' tie lines up to the hanger cables' line (the apron hangs from them)
      for (const z of [zN, zS]) line(V(xb, boardH + 2.0, z), V(xb, CHORD, z), ropeLineM); }

    // ---- the ladder: orange fibreglass two-section extension ladder, foot measured on the floor, top lashed at the board's south edge ----
    /* Henry (Dec 11, T082): s07 (bearing 285-293) shows a two-section orange extension ladder: rails ~0.45 m apart, a fly section overlapping the base, silver
       D rungs ~0.3 m apart, feet on the floor at the measured spot. Was one section of orange boxes. */
    const foot = V(X(17.96), 0, -1.31), topP = V(bx1 - 0.3, boardH + 0.4, zc + 0.9), L = foot.distanceTo(topP);
    const ladM = mat({ color: 0xe0532a, roughness: 0.55 }), rungM = mat({ color: 0xc7ccd0, metalness: 0.6, roughness: 0.4 }), lad = new THREE.Group();
    const L1 = L * 0.58, L2 = L - L1 + 1.0;   // base section and fly section (1 m overlap)
    for (const dx of [-0.225, 0.225]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.03, L1, 0.075), ladM); r.position.set(dx, L1 / 2, 0); lad.add(r); }
    for (const dx of [-0.2, 0.2]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.03, L2, 0.065), ladM); r.position.set(dx, L - L2 / 2, -0.08); lad.add(r); }
    const rg = new THREE.CylinderGeometry(0.016, 0.016, 1, 8);
    for (let y = 0.3; y < L1 - 0.1; y += 0.3) { const st = new THREE.Mesh(rg, rungM); st.scale.y = 0.45; st.rotation.z = Math.PI / 2; st.position.set(0, y, 0); lad.add(st); }
    for (let y = L - L2 + 0.15; y < L - 0.1; y += 0.3) { const st = new THREE.Mesh(rg, rungM); st.scale.y = 0.4; st.rotation.z = Math.PI / 2; st.position.set(0, y, -0.08); lad.add(st); }
    for (const dx of [-0.225, 0.225]) { const ft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.12), mat({ color: 0x222222 })); ft.position.set(dx, 0.02, 0); lad.add(ft); }
    lad.position.copy(foot); lad.quaternion.setFromUnitVectors(V(0, 1, 0), topP.clone().sub(foot).normalize()); rig.add(lad);
  }

  // ---- fly bar, stowed at the board ----
  /* Henry (Dec 11): stowed = hooked back at the board as when not in use. Bar: white-taped steel bar ~0.95 m on two thin steel cables from the fly crane
     (photos 2016-2021: white tape, padded white thimbles at the bar ends); s07 shows its lines hanging straight down to the board. A hook-up line ties it
     to the front upright. Cable length from the crane to the bar ~4 m (Dec 5). */
  const tapeM = mat({ color: 0xf2f0ea, roughness: 0.6 });
  /* Henry (Dec 12, T097): the stowed fly bar follows the board to its new spot (bxw1, boardH2, zb) */
  const flyBar = new THREE.Vector3(bxw1 + 0.12, boardH2 + 1.45, zb);
  /* Henry (Dec 11, T085): seen from the board the stowed fly bar read as a giant white goal-post (0.28 m white uprights 60 mm thick at each end).
     Real size now: bar ~28 mm steel, white-taped; at each end a short taped sleeve (~36 mm, 0.07 m) over the bar-to-cable eye and a small steel thimble
     on the cable (fly-bar thimble padding is a thin tape wrap, photos 2016-2021). The cables start at the thimbles. */
  rod(V(flyBar.x, flyBar.y, zb - 0.46), V(flyBar.x, flyBar.y, zb + 0.46), 0.014, tapeM);
  { const thM = mat({ color: 0xb9bec2, metalness: 0.6, roughness: 0.35 });
    for (const s of [-1, 1]) { const zz = zb + s * 0.47, top = V(cranes.fly.x, CRANE_Y, zb + s * 0.55), d = top.clone().sub(V(flyBar.x, flyBar.y, zz)).normalize();
      const eye = V(flyBar.x, flyBar.y, zz).addScaledVector(d, 0.09);
      rod(V(flyBar.x, flyBar.y, zz), V(flyBar.x, flyBar.y, zz).addScaledVector(d, 0.07), 0.018, tapeM, rig, 8);   // taped sleeve over the end fitting
      const th = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.005, 5, 10), thM); th.position.copy(eye); th.lookAt(eye.clone().add(V(1, 0, 0))); rig.add(th);
      line(eye, top); } }
  line(V(flyBar.x, flyBar.y, zb), V(bxw1 - 0.06, boardH2 + 1.05, zb - 0.82), ropeLineM);

  // ---- catch trap, stowed ----
  /* Henry (Dec 11): the catch trap is permanent. s07 (looking up north-east): its two white ropes run from the catch crane west under the truss chords and are
     tied off up high around x ~24 (pulled out of the way), so the bar hangs up by the chords there. Thick white ropes (~25 mm), bar 1.1 m. */
  { const ropeW = mat({ color: 0xeeeae0, roughness: 0.9 }), tieX = X(24.0), tieY = 10.3;
    for (const s of [-1, 1]) rod(V(cranes.catch.x, CRANE_Y - 0.03, zc + s * 0.6), V(tieX, tieY, zc + s * 0.55), 0.013, ropeW, rig, 6);
    rod(V(tieX, tieY - 0.05, zc - 0.55), V(tieX, tieY - 0.05, zc + 0.55), 0.018, tapeM);
    for (const s of [-1, 1]) line(V(tieX, tieY, zc + s * 0.55), V(trussX(tieX), CHORD, zc + s * 0.55), ropeLineM); }

  // ---- safety (lunge) lines ----
  /* Henry (Dec 11, T082): s07 shows two light lines with yellow markers rising straight up from the board to a pulley block above it, and an orange rope through
     a pulley on the trusses at about (25.05, -3.45) over the net (2016 photo: yellow safety lines to the flyer's belt). Lunge rig: the lines run from the deck's
     tie-off post up to pulleys over the board, along under the chords to the pulleys over the net, and down to a tie-off on the near post where the spotter holds
     them. The run over the board is from s07; the second pulley over the net and the tie-off on the post are guesses. */
  { const pM = mat({ color: 0x55595d, metalness: 0.3 }), cols = [0xf07a2a, 0xe8d23a];
    const pulley = (x, z) => { const pul = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), pM); pul.rotation.x = Math.PI / 2; pul.position.set(x, CHORD - 0.08, z); rig.add(pul); return V(x, CHORD - 0.12, z); };
    /* Henry (Dec 12, T097): the pulleys over the board and the lines' start on the deck post move with the board (0.95 m west, 0.55 m north, 0.45 m up) */
    [[-3.75 - 0.55, -3.45], [-4.25 - 0.55, -4.95]].forEach(([zp, zn], i) => { const lm = new THREE.LineBasicMaterial({ color: cols[i] });
      const a = pulley(X(18.75 - 0.95), zp), b = pulley(X(25.05), zn);
      line(V(bxw1 - 0.06, boardH2 + 1.1, zb - 0.82), a, lm); line(a, b, lm); line(b, V(p1.x, 1.5, p1.z - 0.05), lm); }); }

  // ---- catcher's rope ladder: from the catch crane's north end down to the net's north edge (s07: white rungs, bottom at x ~28.6) ----
  { const a = V(X(28.6), netH + 0.65, -6.0), b2 = V(cranes.catch.x - 0.1, CRANE_Y - 0.05, -6.4), rM = new THREE.LineBasicMaterial({ color: 0xe8e4da });
    for (const dz of [-0.18, 0.18]) line(V(a.x, a.y, a.z + dz), V(b2.x, b2.y, b2.z + dz), rM);
    for (let t = 0.04; t < 1; t += 0.04) { const q = a.clone().lerp(b2, t); line(V(q.x, q.y, q.z - 0.18), V(q.x, q.y, q.z + 0.18), rM); } }

  /* Henry (Dec 15, T108): "continue the work of making the buildings as realistic as possible with blender". Everything above except the net is
     rebuilt in Blender at the same numbers (assets/circus-rig/circus_rig.py: piped crane bars with slings and beam clamps, turnbuckles, foam noodles
     with tape bands, the canvas sleeve + woven sling on the near post's guy (s07), the board's plywood deck on a steel angle frame, C-channel ladder
     rails with D rungs, pulley blocks...). This procedural rig is its stand-in: it is moved into a root at x = ox (data.js CIRCUS_RIG_GLTF) and
     hidden when the file arrives (still there for walk collisions and as the fallback). */
  inn.remove(rig);
  const hd = new THREE.Group(); hd.name = 'circus-rig (gltf)'; hd.position.set(X(CIRCUS_RIG_GLTF.ox), 0, 0); inn.add(hd); rig.position.x = -hd.position.x;
  gltfAsset(CIRCUS_RIG_GLTF.asset, rig, { root: hd, only: { '^part_(trapeze|downrights)$': CIRCUS_RIG_GLTF.part.trapeze }, lods: CIRCUS_RIG_GLTF.lods, eager: false, far: CIRCUS_RIG_GLTF.far, castShadow: false, receiveShadow: false });   // like the rest of the interior (T100)
  return { trapeze: hd, trapezeNet: net };
}
