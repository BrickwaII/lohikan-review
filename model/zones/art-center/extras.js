// art-center: outdoor objects (built by model/kinds/<type>.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
export const EXTRAS = [
  { type: 'lamellaroof', name: 'Art Center open pavilion', map: [1383.09, 1578.99], angleDeg: -8.5, len: 36, dep: 7.0, w: 36, d: 7.0, h: 3.5, rise: 0.8, open: ['+z', '-x', '+x'], murals: 0, flat: true, mesh: true },   /* 12 Art Center 360 + LiDAR b029: flat ~3.4 m roof south of the main gable (local x -24..12, z 5.7..14), open to the south, curved wooden lamella underside with painted ceiling panels, concrete floor */
  { type: 'courts', name: 'Skate park (old courts)', map: [1457.8, 1584.75], angleDeg: 0, w: 50.6, d: 27.5, n: 2, pad: 0.25, hoops: false, surround: 0x6f8f6c, lanes: true, ramps: [
      [-20.35, 6.09, 90, 'doublehalf', { w: 7.3, flat: 0.5, hs: 2.44, hm: 2.44, hn: 3.05, deckS: 1.2, fs: 4.33, deckM: 0.8, fn: 4.2, deckN: 1.2, stepDepth: 2.2, steps: [[2.7, 2.5], [2.2, 1.4], [2.2, 1.05]], gltf: { asset: 'skate-halfpipe', lods: [0, 22, 60] } }],
      [18.22, -5.43, 12, 'qrow', { n: 2, w: 2.44, gap: 1.0, h: 1.52, r: 2.65, deck: 1.22, gltf: { asset: 'skate-quarters', lods: [0, 14, 45] } }],
      [2.2, 4.75, 0, 'set', { parts: [   /* T107a: the small pieces, x east / z south of map (1460, 1580) */
        [1.5, -4.35, 30, 'funboxledge', { w: 2.44, top: 1.4, bank: 2.25, h: 0.58, ledgeW: 0.38, ledgeH: 0.9, ledgeEnd: 0.42, gap: 0.1, railH: 0.32 }],
        [-9.7, -1.5, 100, 'ledgebank', { w: 0.95, l: 2.7, top: 0.6, h: 0.32, ledgeW: 0.18, ledgeH: 0.5 }],
        [-7.64, 3.0, 8, 'hump', { l: 2.35, w: 1.2, h: 0.45 }],
        [6.34, 1.28, 221, 'kicker', { w: 1.5, h: 0.6, r: 1.4 }],
        [1.65, 1.0, 2, 'box', { l: 2.55, w: 0.55, h: 0.35 }],
        [8.95, -3.4, 0, 'barrail', { pts: [[-0.95, 0.3], [0.95, 0.3]], posts: [-0.7, 0.7], t: 0.05, w: 0.1 }],
        [10.7, 3.6, 188, 'barrail', { pts: [[0, 0.45], [1.5, 0.45], [3.0, 0.15], [4.3, 0.15]], posts: [0.03, 1.5, 4.2] }],
        [-6.2, 8.35, 0, 'barrail', { pts: [[-2.05, 0.35], [2.05, 0.35]], posts: [-2.0, 0, 2.0] }],
        [-1.65, -17.4, 3, 'pad', { l: 2.7, w: 1.3, h: 0.18 }]], gltf: { asset: 'skate-street', lods: [0, 24, 60] } }],
      [-16.8, 10.75, 0, 'set', { parts: [   /* T107a: the south-west corner, x east / z south of map (1441, 1574) */
        [-6.87, 1.13, 23, 'bankset', { deck: 0.8, ra: 1.38, hA: 0.91, wA: 3.68, flat: 3.1, flatH: 0.19, rb: 1.6, hB: 0.82, wB: 3.1, crest: 0.3, bank: 1.95 }],
        [4.1, -0.05, -94.4, 'lowquarter', { w: [1.62, 2.14], h: [1.11, 0.92], r: 1.68, depth: 2.7 }]], gltf: { asset: 'skate-southwest', lods: [0, 22, 60] } }]] },
    /* Henry (v6): ramps re-placed and re-sized from the 37 Skate Park 360: half pipe on the west end, two tall wooden quarter pipes at the east end, funbox with a rail near the middle, launch, box, rail and kickers */   /* 37 Skate Park 360 + NAIP 2019: old basketball courts (green with red keys) used as a skate park with portable ramps, boxes and rails; ramp spots are approximate */   /* Henry Nov 25 (answers): the half pipe is two half pipes joined in the middle; south and middle walls ~8 ft, the north wall against the NW corner ~10 ft. Quarter pipes ~5 ft with a flat deck and guard rails. The ramps stayed in the same spots every summer once added. (Was: [-20.8, -3.25, 90, 'half', r 1.6, w 5, flat 3.5]; quarter pipes r 2.2) */
    /* Henry (Dec 11, T095): "take a much closer look at the skate park and the ramps, the half pipe in the model looks super messed up."
       Ramps rebuilt (kinds/skateramps.js) and the two big ones re-placed from the 2019 LiDAR (nDSM), the promo video "Camp Lohikan Skate Park"
       (Nov 2015, drone frames t24.8 / t33.6 / t35.0, ground frame t94.9), real 360 s37 (2013) and Henry's Ghost photos (Oct 2026, private):
       - double half pipe: one structure against the west fence, x 1433.7-1441.2 (7.3 m riding width, LiDAR 8 m with the sides),
         y 1578.7-1598.25 (LiDAR 1578.7-1599.2; the model's north fence is at 1598.5, so it stops there). South deck, south bay, middle
         hump with coping both sides at y ~1588.2 (LiDAR crest 1588.3), north bay, tall north deck. Flats are raised ~0.5 m (LiDAR 0.5-0.8 m;
         the video shows a board band along the flat). Heights keep Henry's LOCKED 8 / 8 / 10 ft (LiDAR: south deck ~2.2 m, north ~3.0 m,
         middle only ~1.7-1.9 m: question for Henry). Grey sheet surfaces and weathered board sides from the video. Stepped landings
         east of the north deck from LiDAR (2.5 / 1.4 / 1.05 m). Was 6 m wide, x 1433.8-1439.8, y 1579.5-1598, floors on the pad.
       - east quarter pipes: one pair on a shared deck, lips ~x 1478.3, y 1587.4-1593.3, turned 12 deg (LiDAR shows the row slanting, north
         end further west; 360 s37 bearings 59-83 deg agree). Were two separate quarters 7 m apart against the east fence.
       - the west grind box moved from (-20.3, 5.8) to (-14.6, 4.6): the half pipe's south deck now stands where it was (360 s37 still sees
         it at bearing ~260 deg). Smaller pieces otherwise stay where the 360 put them (OPEN). */
    /* Henry (Dec 12, T107): "The things like the skateboard ramps in particular look very jarring if they're not very accurate." The double half pipe
       and the east quarter pipes now show Blender models (assets/skate-ramps, gltf below); heights and places unchanged. Quarter pipes: radius
       1.83 -> 2.65 m (Ghost photos Oct 2026: long flat curve, lip at ~65 deg), so the toe starts 0.6 m further west while lips and decks stay where
       they were (was [18.8, -5.55]). Low quarters off the north deck instead of open platforms (2015 video t24.6-26.2, t34-36). */
    /* Henry (Dec 12, T107a): "The things like the skateboard ramps in particular look very jarring if they're not very accurate." The small pieces are
       rebuilt and moved to measured places. Funbox, small bank with ledge, hump and the south-west corner stand where the 2019 LiDAR (raw points over
       the pad plane) shows them, and the 2015 drone video (t34.8) and 360 s37 (2013) agree within ~1 m. s37 was solved against them: it was taken at
       about (1463.9, 1583.2), not at our spot (1455.2, 1581.7), which is why the old places were wrong. Grind box, kicker, three rails and the low
       platform come from s37 only (2013; the 2019 LiDAR doesn't show them there): guesses about later years. The south-west ramps stand 0.65 m (west
       set) and 0.95 m (south quarter) further north than the LiDAR: the model's pad and fence end about 1 m short on that side.
       Was: [-5.2, 0, 40, 'funbox', { l: 4, w: 2.2, h: 0.6 }], [-1.1, 10.9, 90, 'launch'], [-8.5, 11.0, 0, 'box'], [1.6, 12.1, 0, 'rail'],
       [-19.5, 9.2, 180, 'launch'], [-17.6, 7.6, 180, 'launch'], [-14.6, 4.6, 90, 'box'] (the two western launches were the south-west set, misread). */
  { type: 'woodstairs', name: 'Arts & Crafts hill stairs', map: [1376.0, 1570.5], angleDeg: -90, len: 7.0, w: 1.6, dzTop: 0.72, dzBot: -1.03 },   /* Henry Nov 25: wooden stairs from Arts & Crafts down the hill to the road by the Dining Hall. Placed on the steepest stretch of the bank south of the pavilion (LiDAR: ~1.75 m drop over 7 m); exact line is a guess, check on the road tour */   /* T134c (Henry Nov 25 line kept; Henry Dec 17 "many missing stairs, or ones that are the wrong size, angle, or direction"; audit T134 #7): lift 0.45 dropped: the top and bottom steps floated 0.48 / 0.41 m over the ground. kinds/woodstairs.js now cuts the flight into the bank on the viewer terrain (top and bottom treads level with the ground, equal risers, each tread level with the slope at its uphill edge). Same map point, bearing and length. */
];
