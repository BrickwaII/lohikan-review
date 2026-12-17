// pool: buildings (built by model/core/building.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
export const BUILDINGS = [
  /* Photos 1e545d3ebf (2012), aeab70154d (2014), 63664d36ac (2012) + the 22 Pool Program 360 (s22): the pool house is a small dark-brown
     board-sided shed with white trim, a grey shingle gable roof whose gable end faces the pool, right at the north deck edge (NE of the water).
     Its front (south gable, toward the pool) has, left to right as seen from the deck: a dark doorway with a white frame, a small white
     notice board, a white door under the gable peak, and a dark door/window with a white frame (s22 360). Size, eave and ridge and the
     footprint centre come from the 2019 LiDAR block b025 (23.5 m2, eave 2.5 m, ridge 3.8 m, gable roof), which this config replaces.
     T026: whether there was a second shed (1e545d3ebf shows two) is a question for Henry (pool-house-sheds).
     In the 360 the pool house floor is level with the deck. The model's deck stands 0.7 m above the LiDAR ground (pool extra lift: 0.7), so floor,
     eave and ridge are raised by the same 0.7 m (LiDAR eave 2.5 / ridge 3.8 above ground = walls 2.5 m and ridge 3.8 m above the deck). */
  /* Henry (Dec 17, T134b): "porches that are elevated too high". The deck is back at the lawn (458.14, s22 2013: deck flush with the lawn),
     so the pool house drops 0.67 m with it: floor 0.07 over groundZ 458.07 = the deck top, walls still 2.5 m and ridge 3.8 m over the floor
     (was floor 0.74, eave 3.24, ridge 4.54). terrainCut (as the Dining Hall/Art Center, T090) keeps the viewer from raising the floor to
     the highest LiDAR ground under the shed (458.18 + 0.08), which would leave a 0.1 m sill over the deck; s22 shows none. */
  { id: 'pool_house', name: 'Pool house', lidar: 'b025', map: [1625.3, 1625.4], angleDeg: 90, groundZ: 458.07, len: 4.5, wid: 5.2, floor: 0.07, eave: 2.57, ridge: 3.87, terrainCut: { flat: 0, bank: 1.0, below: 0.03 },
    roof: 'grey', siding: 'darkbrown', trim: 'white', body: [[-2.25, 2.25, -2.6, 2.6]], porches: [],
    windows: { spacing: 3, h: 1.0, sill: 1.0, sides: [] },
    winList: [{ wall: '-x', at: -1.95, kind: 'door', w: 0.7, color: '#231a14' }, { wall: '-x', at: -0.95, kind: 'door', y: 1.1, w: 0.5, h: 0.6, color: '#f1efe8' },
      { wall: '-x', at: 0.0, kind: 'door', w: 0.8, color: '#f1efe8' }   /* '#f1efe8' = PALETTE.trim.white (data files load without three, so no import) */, { wall: '-x', at: 1.6, kind: 'door', w: 0.7, color: '#231a14' }],
    assumptions: ['T026: pool house from photos 1e545d3ebf / aeab70154d / 63664d36ac and the s22 360 (dark-brown siding, white trim and door, gable end to the pool); size and position from LiDAR b025. Door widths and positions are read off the 360 and good to ~0.3 m.'] },
];
