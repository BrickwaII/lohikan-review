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
  /* T146 (Dec 19; T143 follow-up, Henry's Dec 19 map note: "the pool house/bathroom should be within the fence, but it might stick out from it?"):
     the house was the LiDAR blockout b025 (4.5 x 5.2 m), but the 2019 LiDAR roof returns run ~x 1620.5-1629.8 (9 m E-W with the eaves),
     y 1622.5-1628.2, ridge 3.8 m over the ground at x ~1625.0-1625.3, slopes ~0.5 down to ~1.3-1.6 m at both edges. Real 360 s22 (2013),
     confirmed by photos 63664d36ac (2012) and aeab70154d (2014): a gable house whose roof carries on east over a low east bay (dark door) and,
     on the west, a LOWER LEAN-TO with a shallower roof that starts under the main west eave (POOL RULES board + a dark doorway in its front,
     its low west wall in full view from the deck). Read off s22 (shift corrected ~5.5 deg so the ridge and both ends land on the LiDAR, the
     pano's shift is off by about that much here): lean-to west wall x ~1620.4, main SW corner (lean-to/main junction) ~1622.7, small notice
     board ~1623.7, white door ~1625.0 under the peak, dark door ~1627.6, east wall ~1629.4. Heights: s22 puts the lean-to eave a little
     under the camera (~1.4 m) and the junction ~2.2-2.4 m; LiDAR the same within 0.2 m. So: one body x 1620.6-1629.4 (wid 8.8, centre
     1625.0), N-S unchanged (front 1623.15 at the deck, back 1627.65), profile lean-to eave 1.3 -> junction 2.4 -> ridge 3.87 -> east eave 1.45.
     GUESSES: no inside wall between the lean-to and the house; door heights; the east bay is not drawn as its own wall (only the roof). */
  { id: 'pool_house', name: 'Pool house', lidar: 'b025', map: [1625.0, 1625.4], angleDeg: 90, groundZ: 458.07, len: 4.5, wid: 8.8, floor: 0.07, eave: 1.45, ridge: 3.87, terrainCut: { flat: 0, bank: 1.0, below: 0.03 },
    profile: [[-4.55, 1.3], [-2.3, 2.4], [0.2, 3.87], [4.7, 1.45]],   /* T146: local z (+ = east, from x 1625.0): lean-to eave (x 1620.45), main west eave over the junction (1622.7), ridge (1625.2), east eave (1629.7) */
    roof: 'grey', siding: 'darkbrown', trim: 'white', body: [[-2.25, 2.25, -4.4, 4.4]], porches: [],
    windows: { spacing: 3, h: 1.0, sill: 1.0, sides: [] },
    winList: [{ wall: '-x', at: -3.8, kind: 'door', y: 0.65, w: 0.85, h: 0.7, color: '#f1efe8' }   /* T146: POOL RULES board on the lean-to front (s22, 63664d36ac) */,
      { wall: '-x', at: -2.7, kind: 'door', w: 0.7, h: 1.75, color: '#231a14' }   /* T146: the dark doorway is in the lean-to (s22 x ~1621.9-1622.7, ~1.75 m tall against the 2 m white door), was at -1.95 of the old 5.2 m house; its frame stays under the lean-to roof (~2.0 m at its west jamb) */,
      { wall: '-x', at: -1.3, kind: 'door', y: 1.1, w: 0.5, h: 0.6, color: '#f1efe8' },
      { wall: '-x', at: 0.0, kind: 'door', w: 0.8, color: '#f1efe8' }   /* '#f1efe8' = PALETTE.trim.white (data files load without three, so no import) */,
      { wall: '-x', at: 2.6, kind: 'door', w: 0.75, h: 1.8, color: '#231a14' }   /* T146: dark door in the low east bay (s22: lower than the white door) */],
    assumptions: ['T026: pool house from photos 1e545d3ebf / aeab70154d / 63664d36ac and the s22 360 (dark-brown siding, white trim and door, gable end to the pool); size and position from LiDAR b025. Door widths and positions are read off the 360 and good to ~0.3 m.',
      'T146: real size 8.8 x 4.5 m walls (2019 LiDAR roof 9 m E-W) with the lower west lean-to and the low east bay under one asymmetric roof (s22, 63664d36ac, aeab70154d); positions along the front +-0.4 m (s22 shift corrected ~5.5 deg against the LiDAR).'] },
];
