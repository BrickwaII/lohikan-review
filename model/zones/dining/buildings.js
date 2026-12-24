// dining: buildings (built by model/core/building.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
export const BUILDINGS = [
  {
    id: 'dining', name: 'Dining Hall', lidar: 'b038',
    map: [1354.7, 1548.9], angleDeg: -10.1, groundZ: 446.95,
    len: 48.0, wid: 25.0,               // overall roof footprint (raw LiDAR cross-sections + NAIP), porch included
    floor: 1.3,                          // floor above lowest ground (stairs of ~8 steps in the drone frames)
    /* Henry (Dec 13, T090): the viewer used to raise this floor to ~2.7 m because the terrain under the hall (LiDAR ground interpolated from
       the road down to the plaza) is ~2.6 m higher on the north side; with the LiDAR eave at 4.4 m that left ~1.6 m of wall and doors cut off.
       The roof (LiDAR) and the ~8 porch steps (drone) both say floor ~1.3 m, so the hall sits in a cut on its uphill (road) side: the viewer
       lowers the terrain under the rooms to the floor (viewer/current/index.*.html, terrainCut). OPEN: how the north side really meets the
       ground (retaining wall, ditch?) is a guess. */
    /* Henry (Dec 19, T140 map note): "the porch breaks into the gound": the east-end porch (x 21-24) stood outside the cut, and at its north
       end the bank was up to 0.3 m over the deck (448.25). porches: true makes the viewer cut under the decked porches too (flat 1.5 m strip,
       1:1 bank), so the deck stands clear and the road stairs land on level ground at the porch's north step. The floor height is unchanged
       (T131 question: the photo p00617 deck may be ~0.6 m higher). */
    terrainCut: { flat: 1.5, bank: 1.0, porches: true },
    eave: 4.4, ridge: 7.4,
    // roof cross-section from the raw 2019 LiDAR (1 m bins): [across (m, + = porch side), height above lowest ground]
    /* Henry (Dec 19 map note, T115h): "i believe the dinning hall roof had 2 different angled sections, the main roof which is lined up with how
       you managed the front, and then the flatter area on the side". Planes fitted to the raw 2019 LiDAR (rms ~0.02 m): plaza side steep 0.39
       down to a break at z ~8.7 / 4.33 m, then a clearly flatter porch roof 0.13 to 3.9 m; road side one flatter plane 0.24 out to z -12.9 /
       4.13 m; ridge 7.42 m at z ~0.8. Was [[-12.5, 4.4], [0, 7.4], [8.0, 4.6], [12.0, 3.9]] (plaza 0.35 then 0.175: the two pitches were too
       alike, ridge 0.8 m too far north). OPEN: the LiDAR roof is turned ~1.2 deg against this frame, so these are mid-length values (the
       ridge drifts z 0.3 -> 1.15 from west to east); turning the hall would move the main stair Henry confirmed. */
    profile: [[-12.9, 4.13], [0.8, 7.42], [8.7, 4.33], [12.0, 3.9]],
    roof: 'grey', siding: 'darkbrown', trim: 'white',
    /* T115c (360 s24, summer tour before 2025; drone 360 s13, 2025): the walls are horizontal wavy-edge (waney) boards like the Lower Office,
       not vertical board and batten, and the dark boards run down to the grass: no lattice skirt under the kitchen front or the west gable
       (the kitchen front stands flush under the porch-roof eave, as the model has it; s24/s13 show bushes against it, not a skirt). White
       scalloped trim under the eaves (porch valance pattern, like the Senior Dining Hall) and along both gable rakes (s24: the west rake). */
    sidingStyle: 'liveedge', skirt: 'siding', eaveScallop: true, eaveScallopOff: 0.05, gableScallop: true,
    // body = enclosed rooms (x along the ridge, z across; +z = plaza side). Kitchen at the west end fills out to the porch line.
    /* T115c (2019 LiDAR, T115 A2 OPEN line in NOTES.md; spec assets/area-dining walls.west -25.0): the roof ends at lx -25.6 (solved s24/s13
       west gable peak lx -24.6 + ~1 m verge), so the west gable wall moves from -24 to -25 (roof edge -25.5 with the 0.5 m overhang). */
    body: [[-25, 12.5, -12.0, 8.0], [12.5, 21, -7.5, 8.0], [-25, -9.1, 8.0, 11.5]],
    // LiDAR: east of x≈12.5 the north wall steps in to z≈-7.5 and that roof section is steeper/lower; the cut-back corner is open,
    // except a low flat overhang (~3.9 m) at x 18–21 over two outdoor bathrooms (Henry).
    /* Henry (Dec 19 map note, T115h), 2019 LiDAR: the east block's road side is steep like the front (0.39) down to 4.1 m at z -7.5; its ridge and
       plaza side run straight on from the main block; its east roof edge is at x 22.35 (x1 + 0.5 overhang; was 21.5 -> 22.0). Profile was
       [[-7.5, 4.4], [0, 7.25], [8.0, 4.6], [12.0, 3.9]]. */
    /* Henry (Dec 19 map note): "i can see the inside if the dinning hall from here": the gap between the two roof heights at x 12.5 was open. */
    roofStepWall: true,
    roofParts: [{ x0: -25, x1: 12.5 }, { x0: 12.5, x1: 21.85, rakeMaxZ: 8.7, profile: [[-7.5, 4.1], [0.8, 7.42], [8.7, 4.33], [12.0, 3.9]] }],
    /* T115h (2019 LiDAR): the overhang over the bathrooms ends at z ~-10.4, 3.82 m up (it was drawn 1.4 m too deep), so the two sheds (sizes are
       guesses) move under it: z -10.9..-8.6 -> -10.05..-8.3, h 2.3 -> 2.2 (their tops used to stick through the overhang). */
    sheds: [{ x0: 17.9, x1: 19.5, z0: -10.05, z1: -8.3, y0: 1.45, h: 2.2, doors: [{ wall: '-x', at: -9.2 }] }, { x0: 19.6, x1: 21.0, z0: -10.05, z1: -8.3, y0: 1.45, h: 2.2, doors: [{ wall: '-z', at: 20.3 }] }],
    porches: [
      { x0: -9.1, x1: 21, z0: 8.0, z1: 12.0, rail: true, stairs: [{ edge: '+z', at: -7.5, width: 3.2, railWhite: true }] },          // plaza porch, starts at the main stairs
      /* T115c (360 s24 + drone 360 s13, 2025): the main stair's hand rails are white (porch rails stay brown: their look is T115h). Position and
         width unchanged (Henry confirmed the main stair position). */
      /* Henry (Dec 19 map note, T115h: "the flatter area on the side"), 2019 LiDAR: the nearly flat roof across the east end falls from 4.25 m at
         the gable (x 22.35) to 3.96 m at its outer edge x 24.95 (slope 0.11) and its south edge is flush with the main eave. roofH 4.3 -> 4.4 (at the
         wall x 21), roofDrop 0.25 -> 0.44, outer edge 24.3 -> 24.95 (roofOut), end overhangs 0.3 -> 0; it meets
         the plaza eave without a step and carries the same white scallops (photo p00617, Oct 2026). Deck, rails and stairs unchanged: whether
         the porch really wraps the end is a question for Henry. */
      { x0: 21, x1: 24, z0: -7.5, z1: 12.0, rail: true, roof: true, roofDir: '+x', roofH: 4.4, roofDrop: 0.44, roofOut: 0.95, roofSide: [0, 0], roofBlend: 22.35, stairs: [{ edge: '-z', at: 22.5, width: 2.0 },
        { edge: '+x', at: 3.0, width: 2.5, drop: 0.65, railWhite: true }] },   // wraps the east end, stairs down to the road (LiDAR: its own flat roof ~4.1 m)
      /* Henry (Dec 17, T131): "the dining hall needs stairs down to the sidewalk infront of the flagpoles". Ghost photo p00617 (catalog
         a2719e6fad, Oct 3 2026, solved pose T115d, ~62 m away, from the Cabin 4 deck) shows it under the east gable: one straight flight off
         the east-end porch running EAST (+x, towards the flagpoles) down to the concrete sidewalk, no landing, a hand rail on both sides
         (weathered white/grey like the porch posts). Measured on the photo with the solved camera (rays onto the porch edge plane x 24):
         rail to rail z ~1.75..4.4 -> centre z 3.0, width ~2.5 m (+-0.5; pose good to ~1 m); the flight projected back into the photo lines up
         with the real rails within ~0.3 m. Steps: 4 treads + the deck, 5 risers, deck ~1.15 m over the sidewalk (~75 px at 64 px/m). The
         model's deck here is 448.25 over the viewer terrain 447.6 at the foot, so the flight gets drop 0.65 (4 risers of ~0.16): projected
         into the photo the model deck sits ~0.6 m under the real one (question for Henry, NOTES.md; the hall floor is not changed here).
         Not seen in s13 (drone 360, 2025: looks at the south side) or s24/s31 (too far / trees). */
      /* T115h (2019 LiDAR): the bathroom overhang covers x 17.9-22.0, from 4.2 m at the wall down to 3.82 m at z -10.4 (was x 17.2-21.3, z -11.8,
         4.0 -> 3.7). */
      { x0: 17.5, x1: 21.4, z0: -10.4, z1: -7.5, noDeck: true, rail: false, roof: true, roofDir: '-z', roofH: 4.15, roofDrop: 0.33, roofOut: 0, roofSide: [-0.4, 0.6], stairs: [] },   // NE corner overhang over the outdoor bathrooms
    ],
    vents: [-4, 3],
    /* T115c (360 s24 + drone 360 s13, 2025): over the kitchen the roof carries three tall thin metal stacks close to the plaza-side eave, the
       westmost with a mushroom (turbine) cap, ~1.3-1.5 m apart, about a third of the way from the west gable to the stairs (s13 px scale on the
       kitchen front: lx -17.3 / -15.9 / -14.6; s24's rough pose puts them ~2 m further west), ~2 m above the roof. They replace the two short
       ridge vents guessed at x -20 / -16 (kitchenVents), which neither 360 shows. Heights and exact positions are read off rough poses (~1 m). */
    /* T154 (Dec 23; s13 again, 8 deg cut at 83 px/m): the pipes stand in front of the white trim, not behind the eave: they come out of the kitchen wall under it and
       end ~1.55 / 1.2 / 1.6 m above it; no cap dome in 2025 (s24, older, shows a round exhaust fan behind the west one). Was x -17.3 / -15.9 / -14.6, z 10.9,
       h 2.0 (mushroom) / 2.1 / 1.9. The detailed pipes (elbows, bands) are in assets/dining-plaza and wrap these. */
    stacks: [{ x: -17.4, z: 12.245, h: 1.5, r: 0.1 }, { x: -15.8, z: 12.245, h: 1.15, r: 0.1 }, { x: -14.85, z: 12.245, h: 1.55, r: 0.1 }],
    windows: { spacing: 3.0, h: 1.3, sill: 1.0 },
    doors: [{ side: +1, along: -7.5, w: 1.8 }, { side: +1, along: 8, w: 1.0 }, { side: -1, along: 14, w: 1.0 }, { side: -1, along: -18, w: 1.4 }],
    assumptions: [
      'Footprint ~48 × 25 m from raw 2019 LiDAR cross-sections and NAIP (the automatic outline under-sized it). Roof: ridge 7.4 m, north eave 4.4 m; the south slope breaks at ~8 m to a shallower porch roof ending at 3.9 m.',
      'Henry: the porch runs along the plaza side from the main stairs eastward, wraps around the east end and continues to the road with connecting stairs. The west end is the kitchen (no porch). Brown posts and railings, white scalloped eave trim (2025 drone video).',
      'Henry (Nov 15): the roof does not reach as far north along the whole length; in the corner there is a small overhang with two outdoor bathrooms. LiDAR confirms the north wall steps in to z≈-7.5 east of x≈12.5, with a low (~3.9 m) overhang at x 18–21; west of x 12.5 the north slope still reaches the eave at z≈-12.5 (4.3 m). Bathroom sizes and door sides are guesses.',
      'Henry confirmed the main plaza stairs position. The road stairs at the north-east corner and the 3 m depth of the east-end porch are estimates.',
      'Floor raised ~1.3 m on the downhill side (stairs visible); foundation shown as a dark lattice skirt.',
      'Two small metal roof vents on the ridge (drone video). Window count and spacing are guesses until close-up photos are matched.',
      'Colours: very dark brown board siding, grey asphalt shingles (2025). Earlier years may differ; check with 2001–2015 photos.',
      'T115c (360 s24 + drone 360 s13): horizontal wavy-edge boards down to the grass (no lattice skirt), white scalloped eave and gable trim, white main-stair rails, three kitchen stacks (one mushroom cap); west gable at the LiDAR roof end (-25).',
    ],
  },
  {
    id: 'senior_dining', name: 'Senior Dining Hall', lidar: 'b036',
    map: [1393.3, 1547.7], angleDeg: -9.5, groundZ: 448.11,
    len: 22.0, wid: 10.0, floor: 0.9, eave: 3.2, ridge: 5.4,
    /* T115f (2019 LiDAR cross-sections, 1 m bins in this frame): the ridge (5.4) sits on z 0 and the roof runs down to ~3.2 at z +-5.0 (the old
       +-3.5 / 3.8 roof was ~1.5 m too narrow); the front (porch-side) wall moves out to z 4.5 under a 0.5 m overhang. The north wall stays at
       z -3.5 (1.5 m overhang): north of it the LiDAR shows a low lean-to roof (~3.0, out to z -7.3) over ground the viewer has ~1.2-1.7 m
       higher, which would lift the whole floor; what is there is a question for Henry (OPEN in NOTES.md). */
    profile: [[-5.0, 3.2], [0, 5.4], [5.0, 3.2]],
    /* Photo p00617 (Oct 2026, from the Lower Office deck, T115d/T115f): sage-green roof, white scalloped trim under the eaves, white window
       frames, white porch posts and X railings. Was trim 'brown'. */
    roof: 'green', siding: 'darkbrown', trim: 'white', eaveScallop: true, railWhite: true,
    body: [[-11, 11, -3.5, 4.5]],
    // Henry: two small porches with stairs (not a full-length porch); the right one is centred on the flagpole.
    /* T115f: each porch has its own small gable roof (photo p00617; the LiDAR shows the two ridges running out from the wall): right porch
       ridge 4.0 at x 4.45, eaves ~3.25 at x 2.7 / 6.2, roof front z ~7.35; left porch (smaller) ridge 3.85 at x -8.6, eaves at x -10.0 / -6.85,
       front z ~7.5; east porch ridge 4.35 running east at z ~1.9, roof z 0.2..3.4 out to x ~14.6. Posts, rails and stairs white with X
       railings (p00617). The measured right porch is NOT centred on a flagpole (poles at x -2.1 and 0.8): question for Henry.
       The decks start 7 cm off the wall (z0 4.57 / x0 11.07) so the X-railing end posts stand outside the wall, not inside the room. */
    /* Henry (Dec 17, T130d): "There are also porches that are elevated too high or roofs too low. Identify images that capture each to lock
       onto the real values." Photo p00617 (Ghost, Oct 3 2026, catalog a2719e6fad / 6ac990be10, solved pose; heights read against the model's
       own projected deck/eave points for the pixel scale, ~90 px/m at the right porch, ~71 px/m at the left one):
       - left porch: eave ~2.05 m and ridge ~2.6-2.8 m over its deck; the model had 1.88 / 2.58 (the lowest porch roof in the T130 audit).
         roofH 3.85 -> 4.0 (eave 2.03 m over the deck, ridge 2.73 m, the same as the right porch). Was roofH 3.85. The 2019 LiDAR has
         ~3.8-3.87 there (the maple's crown hangs over it); the photo's low deck (below) suggests the real deck, not the roof, is lower.
       - right porch: eave ~1.9-2.0 m, ridge ~2.8 m over the deck: the model (2.03 / 2.73) already fits, unchanged.
       - both stairs come straight out south toward the lawn (as modelled) and fill the whole front between the two porch posts, the hand rails
         starting at the posts: ~2.2 m wide (post spacing ~2.3 m at both porches). Widths 1.6 -> 2.2 (right) and 1.4 -> 2.0 (left; 2.6 m deck).
       Not changed (OPEN in NOTES.md): the photo shows ~7 risers (~1.45 m) at the right stair and ~6 (~1.1 m) at the left one, the model builds
       ~10 (the viewer lifts the floor 0.9 -> 1.27 for the north ground and the flights reach the terrain at the foot). */
    porches: [
      { x0: 2.95, x1: 5.95, z0: 4.57, z1: 7.0, rail: true, railColor: true, railStyle: 'x', roof: true, roofType: 'gable', roofDir: '+z', roofH: 4.0, roofDrop: 0.7, roofBack: true, stairs: [{ edge: '+z', at: 4.45, width: 2.2 }] },
      { x0: -9.75, x1: -7.15, z0: 4.57, z1: 7.2, rail: true, railColor: true, railStyle: 'x', roof: true, roofType: 'gable', roofDir: '+z', roofH: 4.0, roofDrop: 0.7, roofBack: true, stairs: [{ edge: '+z', at: -8.45, width: 2.0 }] },
      { x0: 11.07, x1: 14.3, z0: 0.5, z1: 3.2, rail: true, railColor: true, railStyle: 'x', roof: true, roofType: 'gable', roofDir: '+x', roofH: 4.35, roofDrop: 0.8, stairs: [{ edge: '+x', at: 1.85, width: 1.3 }] },   // Henry: small extra porch on the east end ("the doctor's residence", senior staff housing)
    ],
    winList: [{ wall: '+x', at: 1.85, kind: 'door', w: 0.95 }],   // T115f: the east door moves with its porch (LiDAR, was at -0.9)
    vents: [], windows: { spacing: 2.6, h: 1.2, sill: 1.0 },
    doors: [{ side: +1, along: 4.45, w: 1.0 }, { side: +1, along: -8.45, w: 1.0 }],   // T115f: centred on the measured porches (were 4.8 / -5.3)
    assumptions: [
      'Footprint 22 × 7 m, eave 3.8 m and ridge 5.4 m from LiDAR; the outline is not very rectangular (68%), so the true shape probably has a wing or porch I have not modelled yet.',
      'Green shingle roof, dark brown siding (2025 drone video). Henry: two small porches with stairs to the ground; the right one is centred on the Flagpole Quad flagpole. The left porch position and both porch sizes are estimates.',
    ],
  },
  /* T115e (Zeiger Plaza): the small dark log shed on the plaza lawn west of the Dining Hall's main stairs. Seen in the drone 360 s13 (2025:
     gable end with the door facing the plaza (south), ridge running back towards the hall, white scalloped trim), in the older summer 360 s24
     (same shed, gable + door, left of the hedge; the T115 note "s24 shows no shed" came from a crop that cut it off) and as a ~4.1 m ridge in
     the 2019 LiDAR (roof cells x 1319.5-1327.5, y 1534.5-1540.5 above the viewer ground, ridge along north-south). Position and size from the
     LiDAR (walls = roof minus ~0.4 m overhang); door position from s13. OPEN: what it is used for and how old it is (question for Henry). */
  {
    id: 'plaza_shed', name: 'Zeiger Plaza shed', map: [1323.7, 1537.8], angleDeg: 78.2, groundZ: 447.05,
    /* T183 (Dec 23): turned and shortened after the 2019 LiDAR roof (103 of 106 points within 0.12 m): ridge along 78.2 deg (about square to the Dining Hall, was
       90), roof 5.8 x 7.6 m (was 7.6 x 7.6), eaves 2.85 m, ridge 4.5 m. Ghost 'Photo Oct 03 2026, 9 55 46 AM' (camera solved on this roof) gives the same walls. */
    len: 4.8, wid: 7.6, floor: 0.15, eave: 2.85, ridge: 4.5,
    /* T185 (Dec 23; Henry Dec 11: "a realistic journey through the camp, instead of just drifting through walls"): the viewer lifted this floor 0.6 m to the uphill ground, so the
       door sill hung 0.6-0.7 m over the grass and you could not step in. Real 360 s24 shows the door about one board above the grass, no step. The ground under the shed is
       cut to the floor instead (terrainCut, as the Dining Hall, T090). */
    terrainCut: { flat: 1.0, bank: 1.0, below: 0.08 },
    roof: 'grey', siding: 'darkbrown', trim: 'white', eaveScallop: true,
    /* T154 (360 s24, a clear view of the south gable; s13): the shed has the same horizontal wavy-edge boards as the Dining Hall, down to the grass, and scallops
       along the gable; it was drawn with upright boards on a lattice skirt. */
    sidingStyle: 'liveedge', skirt: 'siding', gableScallop: true,
    body: [[-2.55, 2.55, -3.45, 3.45]], porches: [],   /* T183: was 5.8 x 6.8 m */
    windows: { spacing: 3, h: 1.0, sill: 1.0, sides: [] },
    winList: [{ wall: '-x', at: 0.9, kind: 'door', w: 1.0, color: '#3d2a1c' },
      /* T183: Ghost 'Photo Oct 03 2026, 9 55 46 AM', IMG_8289-8291 (Oct 2026): a white shuttered opening in the north gable and one in the west wall */
      { wall: '+x', at: 0.15, y: 1.15, w: 1.25, h: 0.92, kind: 'door', color: '#e9e6dd', fixed: true, inside: false },
      { wall: '-z', at: -0.3, y: 1.1, w: 1.6, h: 0.98, kind: 'door', color: '#e9e6dd', fixed: true, inside: false }],   /* '#3d2a1c' = PALETTE.wood.door; -x = south gable, +z = east */
    assumptions: ['T115e: LiDAR 2019 roof (ridge ~451.5 = 4.5 m over the lowest ground 447.05) + drone 360 s13 (2025) + 360 s24: dark log shed, grey roof, white scalloped trim, door on the south gable a little east of centre. Wall sizes are the LiDAR roof minus a guessed 0.4 m overhang (~0.5 m).'] },
];
