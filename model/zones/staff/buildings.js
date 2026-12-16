// staff: buildings (built by model/core/building.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
/* T115b (Dec 15): the Infirmary (LiDAR b039) left the generated set (tools/gen_generic.py, zones/_generated) and is written here by hand,
   because its look (recessed upper floor behind a balcony under the main roof) is beyond the generic config. gen_generic.py has b039 in
   its DONE list, and zones/index.js drops any generated building whose LiDAR id a hand-written zone building already uses.
   Henry (earlier, kept from data/photo_overrides.json b039): "the Infirmary has a porch/balcony on the second floor along the front (south),
   reached on the west side by a short stairway from the back (north) of the west end." */
export const BUILDINGS = [
  {
    id: 'staff_infirmary', name: 'Infirmary', lidar: 'b039',
    map: [1453.16, 1535.81], angleDeg: -11.3, groundZ: 447.68,   // same frame as the old generated building (LiDAR b039)
    /* T115b (Dec 15), raw 2019 LiDAR roof points (lidar_core_nonground.npz, 0.5 m bins in this frame): main roof x -14.5..+14.6 and
       z -6.0..+5.6 (eaves), ridge 7.08 m at z -0.25, eaves ~5.1 (back) / ~5.0 (front). Walls 0.5 m inside the eaves: 28.2 x 10.6 m.
       Real 360 s31 + Henry-labelled photo 4774612204 (2015, 'infirmary / Outside'): two storeys; the ground floor is at lawn level and
       reaches the front under the balcony; the upper floor is set back behind a balcony with white posts and white X railing under the
       main roof. The old generated building stood on a floor raised to ~1.7 m (the ground rises ~1.7 m to the back) behind a blank wall. */
    len: 28.2, wid: 11.6, floor: 0.25, eave: 5.1, ridge: 7.08,
    /* T115b: the building sits in the slope like the 360 shows (ground floor at the front lawn); the terrain under the rooms is lowered to
       the floor with a steep bank at the back (Ghost IMG_8315, Oct 2026, from the lot: the back wall's lower windows sit just over the
       ground). How the back really meets the ground is OPEN (NOTES.md). */
    terrainCut: { flat: 0, bank: 1.5 },
    profile: [[-6.0, 5.1], [-0.25, 7.08], [5.6, 5.0]],
    roof: 'grey', siding: 'darkbrown', trim: 'white', railWhite: true, storeys: 2, skirt: 'siding',
    // body = the two-storey part; its front wall (z 2.9) is the upper floor's wall behind the balcony. The ground floor under the
    // balcony (z 2.9..5.1) is the next building, 'staff_infirmary_front'.
    body: [[-14.1, 14.1, -5.5, 2.9]],
    windows: { spacing: 3.0, h: 1.2, sill: 0.9, sides: ['-z'] },   // back: two rows (Ghost IMG_8315)
    doors: [],
    /* T115b: upper-floor windows and two doors onto the balcony (360 s31 shows rooms opening onto it; the exact bays are a guess, the two
       doors keep the old estimate at x = -6 / +6); a door from the west deck into the upper floor (old estimate). */
    winList: [
      ...[-12.3, -9.2, -3.0, 0, 3.0, 9.2, 12.3].map(at => ({ wall: '+z', at, y: 3.65, w: 1.1, h: 1.2 })),
      { wall: '+z', at: -6.0, y: 2.75, kind: 'door', w: 0.95, h: 2.0, color: '#c9b48a' },
      { wall: '+z', at: 6.0, y: 2.75, kind: 'door', w: 0.95, h: 2.0, color: '#c9b48a' },
      { wall: '-x', at: 1.5, y: 2.75, kind: 'door', w: 0.95, h: 2.0 },
    ],
    porches: [
      /* T115b: the front balcony, under the main roof (LiDAR eave at z 5.6), white posts and X railing (360 s31, photo 4774612204) */
      { x0: -14.1, x1: 14.1, z0: 2.9, z1: 5.1, level: 2.75, rail: true, railStyle: 'x', railColor: true, roof: false, stairs: [] },
      /* T115b: LiDAR shows a strip at ~3.0-3.5 m west of the main roof (x -15.9..-14.5): the balcony continues round the west end as an
         uncovered deck; Henry: reached by a short stairway from the back (north) of the west end (drop to the higher back ground). */
      { x0: -15.9, x1: -14.1, z0: -5.5, z1: 5.1, level: 2.75, open: true, rail: true, railStyle: 'x', railColor: true, roof: false,
        stairs: [{ edge: '-z', at: -15.0, width: 1.2, drop: 1.3 }] },
    ],
    assumptions: [
      'T115b (Dec 15): size, roof and eaves from raw 2019 LiDAR (b039); balcony, white X railing, ground floor at lawn level from 360 s31 and photo 4774612204 (2015).',
      'Guesses: balcony depth 2.2 m, upper-floor bays, the west deck width and the stair spot.',
    ],
  },
  {
    /* T115b (Dec 15): the Infirmary's ground floor under the balcony (360 s31; photo 4774612204, 2015): a wall of white-trimmed windows
       flush with the balcony's edge and a wooden double door in the middle (photo 4774612204 shows it centred). Built as its own kit
       building because the kit's walls always run up to the roof; its flat top sits just under the balcony deck of 'staff_infirmary',
       its white front trim is the balcony's fascia. */
    id: 'staff_infirmary_front', name: 'Infirmary (ground floor under the balcony)',
    map: [1453.16, 1535.81], angleDeg: -11.3, groundZ: 447.68,
    len: 28.2, wid: 2.2, floor: 0.25, eave: 2.82, ridge: 2.83,
    terrainCut: { flat: 0, bank: 1.5 },
    profile: [[2.92, 2.82], [4.0, 2.83], [5.1, 2.82]],
    roofParts: [{ x0: -13.6, x1: 13.6 }],   // + the kit's 0.5 m overhang = flush with the end walls (no ledge)
    roof: 'grey', siding: 'darkbrown', trim: 'white', skirt: 'siding',
    body: [[-14.1, 14.1, 2.92, 5.1]],
    windows: { spacing: 3.4, h: 1.1, sill: 0.95, w: 1.2, sym: true, sides: ['+z'] },   // 360 s31: eight windows, four each side of the door
    doors: [],
    winList: [{ wall: '+z', at: 0, kind: 'door', w: 1.6, h: 2.05, color: '#a8693c', leaves: 2 }],   // 360 s31: wooden double door with glass panes
    porches: [],
    assumptions: ['T115b (Dec 15): ground floor under the Infirmary balcony; window bays and the door size from 360 s31 (approximate).'],
  },
];
