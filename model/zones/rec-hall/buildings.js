// rec-hall: buildings (built by model/core/building.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
export const BUILDINGS = [
  {
    id: 'rec_hall', name: 'Rec Hall', lidar: 'b024',
    map: [1484.5, 1647.2], angleDeg: 172.2, groundZ: 459.26,
    len: 38.8, wid: 23.2, floor: 0.3, eave: 5.1, ridge: 6.8,
    profile: [[-11.6, 5.1], [0, 6.8], [11.6, 5.1]],
    /* Henry: the Rec Hall walls are corrugated metal, a material used only on this building */
    /* Henry (Dec 12: "I want to get to the point where the two are basically the same"; T113c, Dec 13): 360 s18 (T112, tile scale): the long-wall windows are
       0.8 x 0.8 m with the sill 1.15 m up and white trim (were 1.1 x 0.7 m, sill 1.0). Spacing unchanged (not measured). */
    roof: 'metal', siding: 'corrugated', sidingStyle: 'corrugated', trim: 'white', windows: { spacing: 2.6, w: 0.8, h: 0.8, sill: 1.15 },
    body: [[-19.1, 19.1, -11.2, 11.2]],
    porches: [],
    vents: [],
    /* Henry (Dec 12: "I want to get to the point where the two are basically the same"; T113d, Dec 13): 360 s18 (T112 row 8) shows the north long wall's white
       double glass door at x -5.7..-7.7, ~2.0 m wide (was a 1.8 m door at x +10, a guess). The south wall door could not be seen from s18 (people in
       front of it): left at x -10. */
    doors: [{ side: +1, along: -6.7, w: 2.0 }, { side: -1, along: -10, w: 1.8 }],
    assumptions: [
      'Size 38.8 × 23.2 m, low-pitched gable (eaves 5.1 m, ridge 6.8 m) from raw 2019 LiDAR inside the building outline (b024).',
      'Light-coloured metal roof with the ridge along the long side (NAIP 2010, 2015, 2019); a loop driveway circles it.',
      'The walls (brown boards), doors and windows are guesses; no clear exterior photo has been matched yet.',
      'From the 360° panorama ("26 Fencing"): a steel building with dark grey arched steel frames and a white panel ceiling; cream lower walls with a row of small windows, a dark grey upper band; a speckled light epoxy floor; a low stage with a wood front and a black curtain in a cream proscenium wall, doors on each side of it, a mural and a lighting truss; metal bleachers and a big wall fan at the far end; double glass doors on the long side near the stage. Frame spacing (~9.5 m) and door positions are estimates.',
      'Inside (Henry): white floor; a black raised stage on the west end; behind it a small backstage / music-production room; above the stage the black box theater (formerly the old dance room). Stage height 1.0 m, depths and the mezzanine height (3.4 m) are estimates. The Ghost photo of a stage with the "L" emblem under a wooden arched ceiling is probably this room. Fencing used the hall; the circus did too before 2008.',
    ],
    // local +x = west for this building. Interior from the "26 Fencing" 360° panorama + Henry.
    /* Henry (Dec 12: "basically the same"; T113c, Dec 13): measured in the re-solved 360 s18 (T112): steel frames 8.0 m apart with posts at x 3.5 and -4.5
       (so also -12.5, and 11.5 backstage), tapered knee frames (wide at the eave, thinner toward the ridge), slate blue with the post white below the
       wall split; cream lower wall to 2.28 m (was 1.9), slate-blue band above (was dark grey #4c5258); white window trim; white panel ceiling on white
       purlins that follow the roof (was a flat cream ceiling #efe9da). Was frames: { spacing: 9.5, color: '#3d4148' } = frames at x -9.6, -0.1, 9.4.
       Colours are the PALETTE.interior names in core/materials.js. Frame sizes (0.3 m at the foot, 0.8 m at the knee) and purlin spacing (~1.45 m) are read by eye. */
    interior: { floor: '#ddd2c2', wallLower: '#e3e0c8', wallUpper: 'recHallBand', split: 2.28, wallEnd: '#ebe6d6', ceiling: 'recHallCeiling', trim: 'recHallTrim',
      frames: { xs: [-12.5, -4.5, 3.5, 11.5], color: 'recHallFrame', postColor: 'recHallPost', split: 2.28, knee: { base: 0.3, knee: 0.8, depth: 0.85, ridge: 0.45, t: 0.25 } },
      purlins: { spacing: 1.45, size: 0.1, color: 'recHallPurlin' },
      /* Henry (Dec 5, T040e): floor from 360 s18: 12 in floor tiles (real tiles from the 360, toned to the light colour Henry described: "white floor") */
      floorTex: 'rechall_vct',
      /* Henry (Dec 5, T040e): rock band room floor from 360 s21 (plain carpet; the room's placement is still a placeholder) */
      /* Henry (Dec 12: "I want to get to the point where the two are basically the same"; T113e, Dec 13): the 360 s18 turned into a plan of the floor (re-solved
         pose from T112, 30 px/m) shows a border of blue 12 in tiles, two tiles (0.61 m) wide: along the south side at z -8.07..-7.46, along the north side
         at z 7.09..7.70, and across in front of the stage at x 2.83..3.44, meeting at square corners. T112's first reading was ~0.9 m wide; the plan gives
         two tiles. Placed at the measured spots like the stage and doors (T113b-d), so with the hall still 23 m wide in the model (T113a waits for Henry)
         the bands lie ~3.3 m off the model's long walls instead of the real ~1.2 m. East of x ~-6 the floor is hidden by people and glare: the bands are
         run on to x -17 as a GUESS and no east cross band is drawn. Not modelled: the checkerboard patch of tiles at the north door (x ~-7.3..-5.7,
         z ~7.5..8.5) and single odd tiles. The numbers below are those spots snapped to the model's tile joints (0.305 m grid, moves <= 0.15 m). Same tile photo, tinted (PALETTE.interior.recHallTileBlue). */
      floorAreas: [{ x0: 13.08, x1: 19.15, z0: -2.92, z1: 2.92, tex: 'band_carpet' },
        { x0: -17.08, x1: 3.355, z0: -7.93, z1: -7.32, tex: 'rechall_vct', tint: 'recHallTileBlue' },      // south band
        { x0: -17.08, x1: 3.355, z0: 7.015, z1: 7.625, tex: 'rechall_vct', tint: 'recHallTileBlue' },        // north band
        { x0: 2.745, x1: 3.355, z0: -7.32, z1: 7.015, tex: 'rechall_vct', tint: 'recHallTileBlue' }],     // across in front of the stage
      /* Henry Nov 23: ~30 ft from the back of the stage to the back (west) wall. Right of the stage (seen from the hall) is a small light/sound tech area,
         behind it (west) a stairway up to the black box theater; a stair down leads to the hallway to backstage and the music area (rock band room + a smaller
         sound-booth room with a window). The black box and music-area layouts are NOT known: the music rooms here are placeholders. */
      /* Henry (Dec 2 2026): "the depth of the stage is entirely missing". Measured from the calibrated s18 360 (T038): the stage front edge is at
         local x ~0.95 (6.5 m out from the proscenium, all along its width), about 1.0-1.15 m high, from z ~-5.6 to +6.3. Was x 5.3, 0.8 m high, 10.4 m wide. */
      /* Henry (Dec 2, later): "it only sticks out like 6 feet" (the 0.95 measurement came from a mis-placed s18 camera). Photo 277e840ea7
         ('Indoor Theater', 2010) and the '26 Fencing' 360 agree: wide and shallow. Front edge now 1.83 m in front of the proscenium (x 7.4). */
      /* Henry (Dec 12: "I want to get to the point where the two are basically the same"; T113b, Dec 13): measured in the re-solved s18 360 (T112, scale from the
         12 in floor tiles): the stage is 7.75 m wide (z -3.4..+4.35), 0.88 m high and sticks out 2.1 m (6.9 ft, still under Henry's 10 ft) in front of the
         proscenium wall; the opening is 6.35 m wide (z -3.4..+2.95, so the stage reaches 1.4 m past it on the right) and 4.6 m high with a wood trim.
         Was 11.9 m wide (z -5.6..6.3), 1.0 m high, 1.83 m out, opening 10 m x 5 m. The wall stays at x 7.4 (the 360 puts it ~2 m further east; that
         waits for Henry's answer on the 30 ft behind the stage, T112 question), so only widths and heights changed here. */
      blocks: [ { x0: 5.3, x1: 10.3, z0: -3.4, z1: 4.35, y0: 0, y1: 0.88, color: '#b98b55' },          // stage (wood front)
                { x0: 5.35, x1: 10.3, z0: -3.35, z1: 4.3, y0: 0.88, y1: 0.91, color: '#161616' },     // black stage deck
                { x0: 7.4, x1: 19.0, z0: -11.1, z1: 11.1, y0: 4.2, y1: 4.4, color: '#2a2a2a' },      // black box theater floor (above stage + back area)
                { x0: 7.2, x1: 7.5, z0: -3.4, z1: 2.95, y0: 0.71, y1: 4.6, color: '#0d0d0d' },       // black curtain (T113b: fills the measured opening)
                /* Henry (T113b, Dec 13; 360 s18): wood trim round the opening (posts + head) and the black valance hanging across its top (~0.75 m deep in the 360) */
                { x0: 7.17, x1: 7.33, z0: -3.52, z1: -3.4, y0: 0.88, y1: 4.72, color: '#8a5a32' },
                { x0: 7.17, x1: 7.33, z0: 2.95, z1: 3.07, y0: 0.88, y1: 4.72, color: '#8a5a32' },
                { x0: 7.17, x1: 7.33, z0: -3.52, z1: 3.07, y0: 4.6, y1: 4.72, color: '#8a5a32' },
                { x0: 7.12, x1: 7.2, z0: -3.4, z1: 2.95, y0: 3.85, y1: 4.6, color: '#1b1b1d' },       // valance
                /* Henry (v9 auto): s18 pin: "There should be two doors to bathrooms on the wall and a water fountain between them". In the s18 360 the
                   east end wall (behind the camera) has two single doors with EXIT signs, ~3.4 m either side of the centre (under the big fan), and the
                   bleachers stand between them, a little off the wall. So the bleachers are narrowed to fit between the doors (were 14 m wide, covering them). */
                /* Henry (Dec 12: "basically the same"; T113d, Dec 13): measured in the re-solved 360 s18 (T112 rows 6, 9c): the two end-wall doors with EXIT signs are
                   centred z about +5.6 and -5.8 (were +-3.4, read from a mis-placed camera); two aluminium bleacher units stand side by side ~2 m off the
                   wall (was one 4.8 m block 1.3 m off it); the end wall has the same cream / slate-blue split as the long walls, six small windows, two
                   inner posts and a 1.3 m wall fan centred 4.3 m up. Window and post positions (z +-1.5, +-4.4, +-7.4; posts +-3.2) and the bleacher
                   size (two 5.1 m units, 3 rows) are read by eye from the 360. The water fountain stays between the doors (Henry's s18 pin). */
                ...[[-5.3, -0.15], [0.15, 5.3]].flatMap(([za, zb]) => [                               // two bleacher units (3 rows each), ~2 m off the east end wall
                  { x0: -17.1, x1: -15.3, z0: za, z1: zb, y0: 0, y1: 0.45, color: '#9ea3a6' },
                  { x0: -17.1, x1: -15.9, z0: za, z1: zb, y0: 0.45, y1: 0.9, color: '#9ea3a6' },
                  { x0: -17.1, x1: -16.5, z0: za, z1: zb, y0: 0.9, y1: 1.35, color: '#9ea3a6' } ]),
                ...Array.from({ length: 176 }, (_, i) => ({ x0: -19.015, x1: -18.99, z0: -11.0 + i * 0.125, z1: -11.0 + (i + 1) * 0.125, y0: 2.28, y1: 3.3, toCeiling: true, color: 'recHallBand' })),   // slate-blue band on the east end wall, following the gable
                ...[-7.4, -4.4, -1.5, 1.5, 4.4, 7.4].flatMap(z => [                                   // six small windows on the east end wall (inside face only: trim + pane)
                  { x0: -19.02, x1: -18.97, z0: z - 0.48, z1: z + 0.48, y0: 1.07, y1: 2.03, color: 'recHallTrim' },
                  { x0: -19.02, x1: -18.96, z0: z - 0.4, z1: z + 0.4, y0: 1.15, y1: 1.95, color: '#cfe0ea' } ]),
                ...[-3.2, 3.2].flatMap(z => [                                                         // two inner posts on the east end wall: white below the split, slate blue above
                  { x0: -19.0, x1: -18.85, z0: z - 0.1, z1: z + 0.1, y0: 0, y1: 2.28, color: 'recHallPost' },
                  { x0: -19.0, x1: -18.85, z0: z - 0.1, z1: z + 0.1, y0: 2.28, y1: 3.3, toCeiling: true, color: 'recHallFrame' } ]),
                { x0: -19.0, x1: -18.9, z0: -0.72, z1: 0.72, y0: 3.58, y1: 5.02, color: '#d9dcdc' },   // wall fan: 1.3 m opening in a light metal frame, centre 4.3 m up
                { x0: -19.0, x1: -18.88, z0: -0.65, z1: 0.65, y0: 3.65, y1: 4.95, color: '#3b4046' },   //   dark opening
                { x0: -19.0, x1: -18.86, z0: -0.6, z1: 0.6, y0: 4.26, y1: 4.34, color: '#c9cdcf' },     //   blades (cross)
                { x0: -19.0, x1: -18.86, z0: -0.04, z1: 0.04, y0: 3.7, y1: 4.9, color: '#c9cdcf' },
                { x0: -19.0, x1: -18.84, z0: -0.12, z1: 0.12, y0: 4.18, y1: 4.42, color: '#8c9094' },   //   hub
                ...[-5.8, 5.6].flatMap(z => [                                                         // two bathroom doors on the east end wall (Henry, s18)
                  { x0: -19.02, x1: -18.97, z0: z - 0.55, z1: z + 0.55, y0: 0, y1: 2.25, color: '#55595e' },   // dark door frame
                  { x0: -19.0, x1: -18.94, z0: z - 0.45, z1: z + 0.45, y0: 0, y1: 2.1, color: '#e4e1d6' },     // door
                  { x0: -18.94, x1: -18.88, z0: z + 0.3, z1: z + 0.38, y0: 0.95, y1: 1.1, color: '#8c9094' },   // handle
                  { x0: -19.02, x1: -18.9, z0: z - 0.2, z1: z + 0.2, y0: 2.4, y1: 2.6, color: '#c8352d' } ]),   // EXIT sign
                { x0: -19.02, x1: -18.98, z0: -0.25, z1: 0.25, y0: 0.4, y1: 1.1, color: '#b9bdc0' },   // water fountain between the doors (Henry, s18): back plate
                { x0: -19.0, x1: -18.62, z0: -0.25, z1: 0.25, y0: 0.8, y1: 1.0, color: '#b9bdc0' },     //   basin
                { x0: -19.0, x1: -18.8, z0: -0.14, z1: 0.14, y0: 0.4, y1: 0.8, color: '#a3a7aa' },      //   skirt
                { x0: 5.7, x1: 5.9, z0: -5.5, z1: 5.5, y0: 4.6, y1: 4.75, color: '#222222' },       // lighting truss
                { x0: 7.6, x1: 9.4, z0: 6.0, z1: 7.2, y0: 0, y1: 1.0, color: '#2e2e2e' },          // light/sound tech desk, right of the stage
                { x0: 7.4, x1: 7.5, z0: 5.6, z1: 7.8, y0: 0, y1: 1.1, color: '#d8d2c2' },          // tech area low wall
                { x0: 7.60, x1: 10.3, z0: 8.2, z1: 9.6, y0: 0.00, y1: 0.30, color: '#6b5a48' },
                { x0: 7.79, x1: 10.3, z0: 8.2, z1: 9.6, y0: 0.30, y1: 0.60, color: '#6b5a48' },
                { x0: 7.98, x1: 10.3, z0: 8.2, z1: 9.6, y0: 0.60, y1: 0.90, color: '#6b5a48' },
                { x0: 8.17, x1: 10.3, z0: 8.2, z1: 9.6, y0: 0.90, y1: 1.20, color: '#6b5a48' },
                { x0: 8.36, x1: 10.3, z0: 8.2, z1: 9.6, y0: 1.20, y1: 1.50, color: '#6b5a48' },
                { x0: 8.55, x1: 10.3, z0: 8.2, z1: 9.6, y0: 1.50, y1: 1.80, color: '#6b5a48' },
                { x0: 8.74, x1: 10.3, z0: 8.2, z1: 9.6, y0: 1.80, y1: 2.10, color: '#6b5a48' },
                { x0: 8.93, x1: 10.3, z0: 8.2, z1: 9.6, y0: 2.10, y1: 2.40, color: '#6b5a48' },
                { x0: 9.12, x1: 10.3, z0: 8.2, z1: 9.6, y0: 2.40, y1: 2.70, color: '#6b5a48' },
                { x0: 9.31, x1: 10.3, z0: 8.2, z1: 9.6, y0: 2.70, y1: 3.00, color: '#6b5a48' },
                { x0: 9.50, x1: 10.3, z0: 8.2, z1: 9.6, y0: 3.00, y1: 3.30, color: '#6b5a48' },
                { x0: 9.69, x1: 10.3, z0: 8.2, z1: 9.6, y0: 3.30, y1: 3.60, color: '#6b5a48' },
                { x0: 9.88, x1: 10.3, z0: 8.2, z1: 9.6, y0: 3.60, y1: 3.90, color: '#6b5a48' },
                { x0: 10.07, x1: 10.3, z0: 8.2, z1: 9.6, y0: 3.90, y1: 4.20, color: '#6b5a48' },
                { x0: 13.0, x1: 19.2, z0: -3.0, z1: 3.0, y0: 0, y1: 0.03, color: '#b98a6a' },        // music room carpet (placeholder layout)
                { x0: 13.0, x1: 19.2, z0: -3.0, z1: 3.0, y0: 2.7, y1: 2.76, color: '#a07a50' },      // acoustic ceiling
                { x0: 13.06, x1: 13.12, z0: -0.7, z1: 0.7, y0: 1.2, y1: 2.0, color: '#d9c49a' },     // window into the sound booth
                /* Photo 277e840ea7 (2008) + s18 360 (~2023): the cream proscenium wall runs from long wall to long wall and right up to the ceiling
                   (it was only eave-high at the sides and 5 m over the opening, so the black box showed above it). Filled to the ceiling in ~0.12 m pieces
                   that follow the gable. Right of the stage only the part above 2.9 m is filled: the 360 shows a closed wall there with a doorway near
                   the corner, but Henry placed the tech desk there (LOCKED line), so the lower part stays open until he answers (question rec-stage-right). */
                /* Henry (T113b, Dec 13; 360 s18): pieces re-cut to the measured opening z -3.4..+2.95 (were -5.2 / +5.2); right of z 5.6 unchanged (tech desk, LOCKED) */
                ...[[-11.1, -3.4, 64, 3.5], [-3.4, 2.95, 52, 4.5], [2.95, 5.6, 22, 3.5], [5.6, 11.1, 44, 2.9]].flatMap(([za, zb, n, y0]) => Array.from({ length: n }, (_, i) => {
                  const z0 = za + (zb - za) * i / n, z1 = za + (zb - za) * (i + 1) / n;
                  return { x0: 7.325, x1: 7.475, z0, z1, y0, y1: y0 + 1, toCeiling: true, color: '#ebe6d6' }; })),   // ~0.12 m pieces; toCeiling: the kit sets the top just under the roof
                /* Photo 277e840ea7 (2008) + s18 360 (~2023): two tall narrow dark-framed windows high on the proscenium wall, one either side of the
                   curtain, ~0.7 m outside the opening. Height ~3.0-4.7 m read off the 360 (estimate). */
                /* Henry (T113b, Dec 13; 360 s18, T112 table row 7): the two tall windows are centred z -3.95 and +3.47, 0.65 m wide, 3.1-4.6 m up (were +-5.75, 3.0-4.7) */
                ...[-3.95, 3.47].flatMap(z => [
                  { x0: 7.29, x1: 7.33, z0: z - 0.325, z1: z + 0.325, y0: 3.1, y1: 4.6, color: '#8a5a32' },      // wood frame
                  { x0: 7.28, x1: 7.33, z0: z - 0.245, z1: z + 0.245, y0: 3.18, y1: 4.52, color: '#23272b' } ]),  // dark glass
                /* Photo 277e840ea7 (2008) + s18 360 (~2023): left of the stage (seen from the hall) the proscenium wall has two wood-framed doorways:
                   one next to the stage with a RESTROOMS sign over it and one near the corner with a small sign. Positions from the 360 angles (approx.). */
                /* Henry (T113b, Dec 13; 360 s18, T112 table row 7): doorways measured at z -4.66..-3.6 (RESTROOMS, by the stage) and z -8.2..-7.1 (corner);
                   were centred -6.15 / -9.4, 1.0 m wide. Doorway height 2.03 m in the 360 (frame top 2.1). */
                ...[-4.13, -7.65].flatMap(z => [
                  { x0: 7.29, x1: 7.33, z0: z - 0.55, z1: z + 0.55, y0: 0, y1: 2.1, color: '#8a5a32' },          // wood door frame
                  { x0: 7.28, x1: 7.33, z0: z - 0.47, z1: z + 0.47, y0: 0, y1: 2.03, color: '#4a443c' },        // open doorway (dark)
                  { x0: 7.28, x1: 7.33, z0: z - 0.25, z1: z + 0.25, y0: 2.3, y1: 2.45, color: '#f2f2ee' } ]) ], // small sign above
      /* Henry (T113b, Dec 13; 360 s18): proscenium wall pieces follow the measured opening z -3.4..+2.95 (were -5.2 / +5.2) */
      walls: [ { x0: 7.4, z0: -11.1, x1: 7.4, z1: -3.4, color: '#ebe6d6' }, { x0: 7.4, z0: 2.95, x1: 7.4, z1: 5.6, color: '#ebe6d6' },   // proscenium wall
               { x0: 7.4, z0: -3.4, x1: 7.4, z1: 2.95, h: 5.0, color: '#ebe6d6' },
               { x0: 10.3, z0: -11.1, x1: 10.3, z1: 8.0, h: 4.2, color: '#1c1c1c' },   // back of the stage
               { x0: 13.0, z0: -3.0, x1: 13.0, z1: 3.0, h: 2.7, color: '#141414' }, { x0: 13.0, z0: -3.0, x1: 19.2, z1: -3.0, h: 2.7, color: '#141414' }, { x0: 13.0, z0: 3.0, x1: 19.2, z1: 3.0, h: 2.7, color: '#141414' },   // rock band room (black foam), placeholder
               { x0: 10.3, z0: -2.0, x1: 13.0, z1: -2.0, h: 2.7, color: '#d8d2c2' }, { x0: 10.3, z0: 2.0, x1: 13.0, z1: 2.0, h: 2.7, color: '#d8d2c2' } ] },   // sound booth, placeholder
  },
];
