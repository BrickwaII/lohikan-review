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
    vents: [],
    /* Henry (Dec 12: "I want to get to the point where the two are basically the same"; T113d, Dec 13): 360 s18 (T112 row 8) shows the north long wall's white
       double glass door at x -5.7..-7.7, ~2.0 m wide (was a 1.8 m door at x +10, a guess). The south wall door could not be seen from s18 (people in
       front of it): left at x -10. */
    /* Henry (Dec 15, drawing data/feedback/henry_rec_hall_floor1_2026-12-15.png): one door in the north wall into the back stage, about 2/3 of the way
       from the stage line to the west end. Width drawn ~2.7 m, but the drawing draws every door ~2.5x too wide (the hall double door, measured 2.0 m, is
       drawn ~5 m): 1.1 m is a GUESS (T121). */
    /* Henry (Dec 17: "There are many missing stairs, or ones that are the wrong size, angle, or direction"; T130c, audit T130 #8): the south
       long-wall door at x -10 (1.8 m, a guess kept since T113d) stood 0.75 m above the ground with no steps. The evidence says it is not there:
       (1) the real 360 s18 (~2023) rectified south wall elevation (review_runs/t113/el_south.jpg, assets/area-rec-hall/spec.json south_note)
       shows windows only from x -19.3 to 5.2, with a window right at x -10.0; (2) Henry's Dec 15 drawing (data/feedback/
       henry_rec_hall_floor1_2026-12-15.png) has no south door (doors: north wall back stage, a pair on the north wall of the hall, the two
       east-end corners). So the door is removed instead of given steps. Was { side: -1, along: -10, w: 1.8 }. A south door west of x 5.2
       (back stage, not seen in s18) is not known: question for Henry. */
    /* Henry (Dec 12: "I want to get to the point where the two are basically the same"; T192, Dec 23): the 360 s18 shows the north doors as a white pair with small panes in the
       upper half (north wall elevation, T113); they were plain brown. The outside face in the same white is a GUESS (no photo of it). */
    doors: [{ side: +1, along: -6.7, w: 2.0, style: 'lite', color: '#e6e6e0' }, { side: +1, along: 15.1, w: 1.1 }],
    /* Henry (Dec 15): "the black box theater is on the second floor in the back, i believe it has a door way with stairs leading down to the ground at the
       back of the building". A doorway in the west (back) end wall at the black box floor (4.4 m), in the middle of the width (the only place with head
       room under the low gable), onto a small landing with a straight stair down along the wall to the south. Middle of the wall, landing size and
       the stair running south are GUESSES (T121; question rec-bb-back-stair). */
    winList: [{ wall: '+x', at: 0, y: 4.4, w: 1.0, h: 2.0, kind: 'door', opens: true, color: '#55595e' }],
    porches: [{ x0: 19.1, x1: 20.6, z0: -0.9, z1: 0.9, level: 4.4, open: true, rail: true, stairs: [{ edge: '-z', at: 19.85, width: 1.0 }] }],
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
      /* Henry (Dec 15, drawing): the music studio (the rock band room of 360 s21) is the room in the south-west of the back stage, so its carpet moved with it
         (was x 13.08..19.15, z -2.92..2.92). The recording studio next to it gets the same carpet (GUESS). */
      /* Henry (Dec 15: "the drawing i made isn't too scale, just a rough floorplan"; T123): the studio carpet shrinks with the room to the s21 360 size
         (inside ~4.45 m square, x 10.45-14.9, z -11.0..-6.55; was x 10.53-15.82, z -11.05..-3.08); the recording studio's carpet starts at the moved shared wall. */
/* Henry (Dec 15: "the drawing i made isn't too scale"; T125, Dec 16): the back-stage steel frame (x 11.5, T113c) has its white south post at the outer wall
         line (z -11.05..-10.4, widening upward): it stood 0.3-0.55 m inside the studio in front of the foam. The real s21 360 shows flat foam walls and no post,
         so the studio's foam is built in front of the steel: the studio moves 0.55 m north (foam faces z -10.375..-5.925, still ~4.45 m square as s21 shows).
         The room carpet follows it. */
      /* Henry (Dec 23: "it would probably be good to prioritize the use of blender to update the models to be more realistic"; T153): the hall floor reads neutral white in the clean 360 s18 east view and Henry
         called it a "white floor"; the tile photo has an orange cast from the stage light. Same tiles, tinted back to neutral round the blue bands. */
      floorAreas: [...[[-19.05, 7.32, -11.1, -7.93], [-19.05, 7.32, 7.625, 11.1], [-19.05, -17.08, -7.93, 7.625], [-17.08, 2.745, -7.32, 7.015], [3.355, 7.32, -7.93, 7.625]]
          .map(([x0, x1, z0, z1]) => ({ x0, x1, z0, z1, tex: 'rechall_vct', tint: '#dbe4f2' })),
        { x0: 10.53, x1: 14.82, z0: -10.375, z1: -6.08, tex: 'band_carpet' }, { x0: 14.98, x1: 19.0, z0: -11.05, z1: -6.88, tex: 'band_carpet' },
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
                /* T185 (Dec 23; Henry Dec 11: "a realistic journey through the camp, instead of just drifting through walls"): the floor ended 0.1 m short of the balcony door's
                   landing, so you fell through the gap in the doorway: a threshold closes it. */
                { x0: 19.0, x1: 19.12, z0: -0.5, z1: 0.5, y0: 4.2, y1: 4.4, color: '#2a2a2a' },
                /* Henry (Dec 23: "it would probably be good to prioritize the use of blender to update the models to be more realistic"; T153): the 360 s18 looks into a deep black stage, not at a flat curtain.
                   The flat black block that filled the opening is gone: the inside of the stage is lined black (south side, a masking flat on the north side, OPEN)
                   and two thin navy legs stand at the opening's edges. assets/rec-hall-gear (zones/rec-hall/extras.js) dresses them with draped cloth. */
                { x0: 7.48, x1: 10.22, z0: -3.42, z1: -3.38, y0: 0.91, y1: 4.2, color: '#1c1c1c' }, { x0: 7.48, x1: 10.22, z0: 4.26, z1: 4.3, y0: 0.91, y1: 4.2, color: '#1c1c1c' },
                { x0: 7.72, x1: 7.74, z0: -3.36, z1: -2.9, y0: 0.93, y1: 4.18, color: '#14224c' }, { x0: 7.72, x1: 7.74, z0: 2.45, z1: 2.91, y0: 0.93, y1: 4.18, color: '#14224c' },
                /* Henry (T113b, Dec 13; 360 s18): wood trim round the opening (posts + head) and the black valance hanging across its top (~0.75 m deep in the 360) */
                { x0: 7.17, x1: 7.33, z0: -3.52, z1: -3.4, y0: 0.88, y1: 4.72, color: '#8a5a32' },
                { x0: 7.17, x1: 7.33, z0: 2.95, z1: 3.07, y0: 0.88, y1: 4.72, color: '#8a5a32' },
                { x0: 7.17, x1: 7.33, z0: -3.52, z1: 3.07, y0: 4.6, y1: 4.72, color: '#8a5a32' },
                { x0: 7.14, x1: 7.2, z0: -3.4, z1: 2.95, y0: 3.8, y1: 4.6, color: '#1b1b1d' },       // valance
                /* Henry (v9 auto): s18 pin: "There should be two doors to bathrooms on the wall and a water fountain between them". In the s18 360 the
                   east end wall (behind the camera) has two single doors with EXIT signs, ~3.4 m either side of the centre (under the big fan), and the
                   bleachers stand between them, a little off the wall. So the bleachers are narrowed to fit between the doors (were 14 m wide, covering them). */
                /* Henry (Dec 12: "basically the same"; T113d, Dec 13): measured in the re-solved 360 s18 (T112 rows 6, 9c): the two end-wall doors with EXIT signs are
                   centred z about +5.6 and -5.8 (were +-3.4, read from a mis-placed camera); two aluminium bleacher units stand side by side ~2 m off the
                   wall (was one 4.8 m block 1.3 m off it); the end wall has the same cream / slate-blue split as the long walls, six small windows, two
                   inner posts and a 1.3 m wall fan centred 4.3 m up. Window and post positions (z +-1.5, +-4.4, +-7.4; posts +-3.2) and the bleacher
                   size (two 5.1 m units, 3 rows) are read by eye from the 360. The water fountain stays between the doors (Henry's s18 pin). */
                /* Henry (Dec 23: "it would probably be good to prioritize the use of blender to update the models to be more realistic"; T153): the 360 s18 shows open aluminium bleachers (planks on frames), not solid blocks:
                   same two units, rows and heights, now as seat and foot planks on legs; the frames, braces and back rail come from assets/rec-hall-gear. */
                ...[[-5.3, -0.15], [0.15, 5.3]].flatMap(([za, zb]) => [0, 1, 2].flatMap(r => [                 // two bleacher units (3 rows each), ~2 m off the east end wall
                  { x0: -17.06 + r * 0.6, x1: -16.83 + r * 0.6, z0: za, z1: zb, y0: 1.31 - r * 0.45, y1: 1.35 - r * 0.45, color: '#c3c7ca' },
                  ...(r < 2 ? [{ x0: -16.75 + r * 0.6, x1: -16.55 + r * 0.6, z0: za + 0.02, z1: zb - 0.02, y0: 1.02 - r * 0.45, y1: 1.05 - r * 0.45, color: '#8f9498' }] : []),
                  ...[za + 0.35, (za + zb) / 2, zb - 0.35].map(z => ({ x0: -16.965 + r * 0.6, x1: -16.935 + r * 0.6, z0: z - 0.015, z1: z + 0.015, y0: 0, y1: 1.31 - r * 0.45, color: '#8f9498' })) ])),
                ...Array.from({ length: 176 }, (_, i) => ({ x0: -19.015, x1: -18.99, z0: -11.0 + i * 0.125, z1: -11.0 + (i + 1) * 0.125, y0: 2.28, y1: 3.3, toCeiling: true, color: 'recHallBand' })),   // slate-blue band on the east end wall, following the gable
                ...[-7.4, -4.4, -1.5, 1.5, 4.4, 7.4].flatMap(z => [                                   // six small windows on the east end wall (inside face only: trim + pane)
                  { x0: -19.02, x1: -18.97, z0: z - 0.48, z1: z + 0.48, y0: 1.07, y1: 2.03, color: 'recHallTrim' },
                  { x0: -19.02, x1: -18.96, z0: z - 0.4, z1: z + 0.4, y0: 1.15, y1: 1.95, color: '#cfe0ea' } ]),
                ...[-3.2, 3.2].flatMap(z => [                                                         // two inner posts on the east end wall: white below the split, slate blue above
                  { x0: -19.0, x1: -18.85, z0: z - 0.1, z1: z + 0.1, y0: 0, y1: 2.28, color: 'recHallPost' },
                  { x0: -19.0, x1: -18.85, z0: z - 0.1, z1: z + 0.1, y0: 2.28, y1: 3.3, toCeiling: true, color: 'recHallPost' } ]),   // T153: white to the top (360 s18 east view, T113 elevation; was slate blue above the split)
                /* Henry (Dec 23: "it would probably be good to prioritize the use of blender to update the models to be more realistic"; T153): fan centre 4.02 m up (T113 elevation of the end wall: 3.4-4.65 m; was 4.3).
                   Plain stand-in; the housing with six blades and daylight behind them comes from assets/rec-hall-gear. */
                { x0: -19.0, x1: -18.9, z0: -0.66, z1: 0.66, y0: 3.36, y1: 4.68, color: '#d9dcdc' },   // wall fan: light metal frame
                { x0: -19.0, x1: -18.88, z0: -0.6, z1: 0.6, y0: 3.42, y1: 4.62, color: '#3b4046' },     //   dark opening
                { x0: -19.0, x1: -18.87, z0: -0.56, z1: 0.56, y0: 3.98, y1: 4.06, color: '#c9cdcf' },   //   blades (cross)
                { x0: -19.0, x1: -18.87, z0: -0.04, z1: 0.04, y0: 3.46, y1: 4.58, color: '#c9cdcf' },
                /* T153: white ledge along the wall split on the long walls and the end wall (s18: a white cap where the cream wall meets the slate-blue band) */
                ...[-1, 1].map(q => ({ x0: -19.0, x1: 7.32, z0: q > 0 ? 11.07 : -11.13, z1: q > 0 ? 11.13 : -11.07, y0: 2.25, y1: 2.31, color: 'recHallTrim' })),
                { x0: -19.02, x1: -18.97, z0: -11.1, z1: 11.1, y0: 2.25, y1: 2.31, color: 'recHallTrim' },
                { x0: -6.85, x1: -6.55, z0: 11.02, z1: 11.1, y0: 2.4, y1: 2.57, color: '#c8352d' },      // EXIT sign over the north double door (T113 north elevation)
                ...[-5.8, 5.6].flatMap(z => [                                                         // two bathroom doors on the east end wall (Henry, s18)
                  { x0: -19.02, x1: -18.97, z0: z - 0.55, z1: z + 0.55, y0: 0, y1: 2.25, color: '#55595e' },   // dark door frame
                  { x0: -19.0, x1: -18.94, z0: z - 0.45, z1: z + 0.45, y0: 0, y1: 2.1, color: '#e4e1d6' },     // door
                  { x0: -18.94, x1: -18.88, z0: z + 0.3, z1: z + 0.38, y0: 0.95, y1: 1.1, color: '#8c9094' },   // handle
                  { x0: -19.02, x1: -18.9, z0: z - 0.2, z1: z + 0.2, y0: 2.4, y1: 2.6, color: '#c8352d' } ]),   // EXIT sign
                { x0: -19.02, x1: -18.98, z0: -0.25, z1: 0.25, y0: 0.4, y1: 1.1, color: '#b9bdc0' },   // water fountain between the doors (Henry, s18): back plate
                { x0: -19.0, x1: -18.62, z0: -0.25, z1: 0.25, y0: 0.8, y1: 1.0, color: '#b9bdc0' },     //   basin
                { x0: -19.0, x1: -18.8, z0: -0.14, z1: 0.14, y0: 0.4, y1: 0.8, color: '#a3a7aa' },      //   skirt
                /* Henry (Dec 23: "it would probably be good to prioritize the use of blender to update the models to be more realistic"; T153): the 11 m black truss at x 5.7-5.9 is not in the clean 360 s18. What hangs there is
                   a thin pipe across the hall at x ~-2.9 with five spots aimed at the stage (T113, OPEN: always there or only for shows?). Lamps: assets/rec-hall-gear. */
                { x0: -2.91, x1: -2.89, z0: -4.2, z1: 4.3, y0: 4.84, y1: 4.86, color: '#25272a' },       // front-of-house lighting pipe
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
                /* Henry (Dec 15, drawing + "the sound proof recording studio area is in the backstage somewhere, idk its exact location or dimensions"; T121):
                   the placeholder band room (x 13-19.2, z -3..3) and sound booth (x 10.3-13, z -2..2) in the middle of the back stage are replaced by
                   the music studio in the south-west of the back stage (x 10.3-15.9, z -11.1..-3.0: ~1/3 of the width as drawn, depth scaled to the
                   LOCKED ~30 ft behind the stage) and a closed soundproof recording studio west of it in the corner (x 15.9-19.0, z -11.1..-6.8). The
                   recording studio's place and size are a GUESS: next to the band room because 360 s21 shows a lit sound-booth window in one band-room
                   wall (Henry LOCKED: "a small sound-booth room"). s21 also shows a ~4.5 m square room; the drawing's studio is larger (question). */
                /* Henry (Dec 15: "the drawing i made isn't too scale, just a rough floorplan"; T123, T113 follow-up 1): only the place comes from the drawing
                   (south-west of the back stage, west of the bathroom, next to the recording studio); the size comes from 360 s21, as in the Blender scene
                   assets/area-rec-hall (T113): ~4.5 m square inside (foam faces x 10.45-14.9, z -11.0..-6.55) under the 2.7 m ceiling. Was x 10.3-15.9,
                   z -11.1..-3.0 (~5.4 x 7.9 m inside, the drawing's size). The recording studio stays west of it: its east wall (the shared wall with the lit
                   window) moves from x 15.9 to 14.9, so it grows to ~4.0 x 4.2 m (still a GUESS). The strip x 10.3-14.9, z -6.55..-3.0 is open back stage again. */
                /* Henry (Dec 15: "the drawing i made isn't too scale"; T125, Dec 16): studio ceiling and the lit window (centred on the west wall in the s21 360)
                   move 0.55 m north with the room, so the back-stage frame post (x 11.5) stays hidden behind the south foam wall (s21 shows no post). */
                { x0: 10.3, x1: 14.9, z0: -11.1, z1: -6.0, y0: 2.7, y1: 2.76, color: '#a07a50' },    // music studio acoustic ceiling (s21: ~2.7 m)
                { x0: 14.9, x1: 19.0, z0: -11.1, z1: -6.8, y0: 2.7, y1: 2.76, color: '#a07a50' },    // recording studio ceiling
                { x0: 14.8, x1: 15.0, z0: -9.05, z1: -7.85, y0: 1.2, y1: 2.0, color: '#d9c49a' },      // lit window between the band room and the recording studio (s21)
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
               { x0: 7.4, z0: -3.4, x1: 7.4, z1: 2.95, y0: 4.4, h: 0.6, color: '#ebe6d6' },   // T153: only above the opening (it stood right behind the old flat curtain and closed the stage)
               /* Henry (Dec 15, drawing; T121): the back-of-stage wall south of the stage is now the bathroom's west wall (cream; was all black) */
               { x0: 10.3, z0: -11.1, x1: 10.3, z1: -3.5, h: 4.2, color: '#ebe6d6' },
               { x0: 10.3, z0: -3.5, x1: 10.3, z1: 8.0, h: 4.2, color: '#1c1c1c' },   // back of the stage
               /* Henry (Dec 15, drawing): the bathroom sits between the stage and the south wall, behind the proscenium wall's RESTROOMS doorway (360 s18):
                  x 7.4-10.3, z -11.1..-3.5. One room; whether the corner doorway (z -7.65) is a second bathroom or a passage is a question. */
               { x0: 7.4, z0: -3.5, x1: 10.3, z1: -3.5, h: 4.2, color: '#ebe6d6' },
               /* Henry (Dec 15, drawing; T121): music studio (black foam, 360 s21) with a door from the back stage in its north wall; recording studio west of it */
               /* Henry (Dec 15: "the drawing i made isn't too scale"; T123): studio walls moved in to the s21 size (north wall z -3.0 -> -6.55, shared wall x 15.9 -> 14.9); door stays at x 12.1 */
               /* Henry (Dec 15: "the drawing i made isn't too scale"; T125, Dec 16): s21 shows flat foam walls and no steel post, so the studio's south foam stands
                  in front of the back-stage frame post (x 11.5, z -11.05..-10.4): south foam z -11.0 -> -10.45, north wall + door -6.55 -> -6.0 (room keeps ~4.45 m square) */
               { x0: 10.45, z0: -11.1, x1: 10.45, z1: -6.075, h: 2.7, color: '#141414' },                                                      // foam lining on the bathroom side
               { x0: 10.3, z0: -6.0, x1: 11.65, z1: -6.0, h: 2.7, color: '#141414' }, { x0: 12.55, z0: -6.0, x1: 14.975, z1: -6.0, h: 2.7, color: '#141414' },   // music studio north wall (door at x 12.1)
               { x0: 14.9, z0: -11.1, x1: 14.9, z1: -6.0, h: 2.7, color: '#141414' },                                                          // music studio / recording studio wall
               /* Henry (Dec 15; 360 s21: black foam on every band-room wall): foam lining on the outer south wall in both rooms and the west wall of the recording studio */
               { x0: 10.45, z0: -10.45, x1: 14.825, z1: -10.45, h: 2.7, color: '#141414' }, { x0: 14.975, z0: -11.0, x1: 18.95, z1: -11.0, h: 2.7, color: '#262626' },
               { x0: 18.95, z0: -11.0, x1: 18.95, z1: -6.875, h: 2.7, color: '#262626' },
               { x0: 14.9, z0: -6.8, x1: 16.6, z1: -6.8, h: 2.7, color: '#262626' }, { x0: 17.5, z0: -6.8, x1: 19.0, z1: -6.8, h: 2.7, color: '#262626' },      // recording studio north wall (door at x 17.05)
               /* Henry (Dec 15): "on the sides of [the black box] are big closets". Upstairs (on the black box floor, 4.4 m) the low strips under the
                  sloping roof each side become closets: partitions at z +-3.6 from x 10.8 to the back wall, closet fronts at x 10.8, one closet door
                  opening each (x 14.4-15.4). Partition places and sizes are GUESSES (T121); the black box keeps the middle 7.2 m where the roof is highest. */
               ...[-3.6, 3.6].flatMap(z => [{ x0: 10.8, z0: z, x1: 14.4, z1: z, y0: 4.4, toRoof: true, color: '#1c1c1c' }, { x0: 15.4, z0: z, x1: 19.0, z1: z, y0: 4.4, toRoof: true, color: '#1c1c1c' }]),
               { x0: 10.8, z0: -11.1, x1: 10.8, z1: -3.6, y0: 4.4, toRoof: true, color: '#1c1c1c' }, { x0: 10.8, z0: 3.6, x1: 10.8, z1: 11.1, y0: 4.4, toRoof: true, color: '#1c1c1c' } ],
      /* Henry (Dec 15, drawing; T121): hinged doors into the music studio and the recording studio from the back stage */
      /* Henry (Dec 15: "the drawing i made isn't too scale"; T123): the studio door moves with the studio's north wall to z -6.55 (same x 12.1) */
      /* Henry (Dec 15: "the drawing i made isn't too scale"; T125, Dec 16): the studio door moves with the north wall to z -6.0 (same x 12.1) */
      doors: [{ n: '+z', x: 12.1, z: -6.0, w: 0.9, h: 2.0, color: '#2a2a2a' }, { n: '+z', x: 17.05, z: -6.8, w: 0.9, h: 2.0, color: '#2a2a2a' }] },
  },
];
