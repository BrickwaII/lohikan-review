// art-center: outdoor objects (built by model/kinds/<type>.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
export const EXTRAS = [
  /* T193 (Dec 23): the inside of the Art Center. Henry (kept): one row of picnic tables with benches along the back and left walls, tie-dye sinks in the back-left corner, the rest open floor; the doorless
     opening to the back in front of the woodshop stays free. Real 360 s30 (pottery, 2013): potter's wheels, tables, benches, red shelf, sink, shelves, boards, lights. Real 360 s12 (Arts & Crafts, 2021 or
     later): green trophy wall with six white-framed cases, activity signs, painted boards, table colours, work benches, tube lights. GUESSES: how many tables west of the camera, the west half's sign places,
     and all spacing north-south (the model's rooms are deeper than the 360s show). The woodshop is empty: no picture. Source of every place: assets/art-center-inside; boxes = the stand-in and what stops the walker. */
  { type: 'solids', name: 'Art Center inside', map: [1390.58, 1588.48], angleDeg: -8.5, elev: 452.26, gltf: { asset: 'art-center-inside', frame: 'world', lods: [0, 48], eager: false, far: 75, reach: 4, castShadow: false, receiveShadow: false },
    boxes: [
      [18.84, 19.12, -6.95, 4.42, 0, 2.84, '#c9dca0'], [18.41, 18.67, -4, -1.8, 0, 0.94, '#8a6a44'], [-25.6, -23.2, -6.15, -5.35, 0, 0.83, '#7a5a3c'], [-25.55, -23.25, -5.18, -4.88, 0, 0.52, '#9b7b52'], [-25.55, -23.25, -6.62, -6.32, 0, 0.52, '#9b7b52'],
      [-22.35, -19.95, -6.15, -5.35, 0, 0.83, '#7a5a3c'], [-22.3, -20, -5.18, -4.88, 0, 0.52, '#9b7b52'], [-22.3, -20, -6.62, -6.32, 0, 0.52, '#9b7b52'], [-19.1, -16.7, -6.15, -5.35, 0, 0.83, '#7a5a3c'], [-19.05, -16.75, -5.18, -4.88, 0, 0.52, '#9b7b52'],
      [-19.05, -16.75, -6.62, -6.32, 0, 0.52, '#9b7b52'], [-15.85, -13.45, -6.15, -5.35, 0, 0.83, '#7a5a3c'], [-15.8, -13.5, -5.18, -4.88, 0, 0.52, '#9b7b52'], [-15.8, -13.5, -6.62, -6.32, 0, 0.52, '#9b7b52'], [-12.6, -10.2, -6.15, -5.35, 0, 0.83, '#7a5a3c'],
      [-12.55, -10.25, -5.18, -4.88, 0, 0.52, '#9b7b52'], [-12.55, -10.25, -6.62, -6.32, 0, 0.52, '#9b7b52'], [-9.35, -6.95, -6.15, -5.35, 0, 0.83, '#7a5a3c'], [-9.3, -7, -5.18, -4.88, 0, 0.52, '#9b7b52'], [-9.3, -7, -6.62, -6.32, 0, 0.52, '#9b7b52'],
      [-6.1, -3.7, -6.15, -5.35, 0, 0.83, '#7a5a3c'], [-6.05, -3.75, -5.18, -4.88, 0, 0.52, '#9b7b52'], [-6.05, -3.75, -6.62, -6.32, 0, 0.52, '#9b7b52'], [-2.85, -0.45, -6.15, -5.35, 0, 0.83, '#7a5a3c'], [-2.8, -0.5, -5.18, -4.88, 0, 0.52, '#9b7b52'],
      [-2.8, -0.5, -6.62, -6.32, 0, 0.52, '#9b7b52'], [0.4, 2.8, -6.15, -5.35, 0, 0.83, '#7a5a3c'], [0.45, 2.75, -5.18, -4.88, 0, 0.52, '#9b7b52'], [0.45, 2.75, -6.62, -6.32, 0, 0.52, '#9b7b52'], [3.65, 6.05, -6.15, -5.35, 0, 0.83, '#7a5a3c'],
      [3.7, 6, -5.18, -4.88, 0, 0.52, '#9b7b52'], [3.7, 6, -6.62, -6.32, 0, 0.52, '#9b7b52'], [6.9, 9.3, -6.15, -5.35, 0, 0.83, '#7a5a3c'], [6.95, 9.25, -5.18, -4.88, 0, 0.52, '#9b7b52'], [6.95, 9.25, -6.62, -6.32, 0, 0.52, '#9b7b52'],
      [-31.5, -30.7, -3.6, -1.2, 0, 0.83, '#7a5a3c'], [-30.53, -30.23, -3.55, -1.25, 0, 0.52, '#9b7b52'], [-31.97, -31.67, -3.55, -1.25, 0, 0.52, '#9b7b52'], [-31.5, -30.7, -0.4, 2, 0, 0.83, '#7a5a3c'], [-30.53, -30.23, -0.35, 1.95, 0, 0.52, '#9b7b52'],
      [-31.97, -31.67, -0.35, 1.95, 0, 0.52, '#9b7b52'], [-31.5, -30.7, 2.8, 5.2, 0, 0.83, '#7a5a3c'], [-30.53, -30.23, 2.85, 5.15, 0, 0.52, '#9b7b52'], [-31.97, -31.67, 2.85, 5.15, 0, 0.52, '#9b7b52'], [-32.75, -30.65, -7.56, -6.84, 0, 0.97, '#9aa0a6'],
      [-30.4, -28.3, -7.56, -6.84, 0, 0.97, '#9aa0a6'], [12.9, 15.3, -5.35, -4.45, 0, 0.97, '#5c4a3a'], [15.15, 16.05, -1.9, 0.1, 0, 0.97, '#5c4a3a'], [14.33, 15.47, 1.95, 3.05, 0, 1.12, '#788e9a'], [17.75, 18.85, 6.1, 6.6, 0, 1.82, '#4e3426'],
      [16.8, 17.6, 6.2, 6.5, 0, 1.87, '#8a4a2a'], [32.07, 32.83, -0.17, 0.47, 0, 0.62, '#6b3a34'], [32.02, 32.78, 1.43, 2.07, 0, 0.62, '#6b3a34'], [31.67, 32.53, 3.52, 4.38, 0, 0.62, '#6b3a34'], [30.98, 32.22, -2.28, -1.52, 0, 0.87, '#3e3c3e'],
      [31.95, 32.95, -4.1, -3.5, 0, 0.99, '#e8e4d6'], [30.85, 31.85, -4.06, -3.66, 0, 1.12, '#7a7c7e'], [30.09, 30.75, -4.07, -3.73, 0, 1.02, '#8a4a2a'], [27.3, 29.4, -3.86, -3.14, 0, 1.37, '#8a4a2a'], [29.64, 30.56, -1.8, -1.3, 0, 0.99, '#6e3a2c'],
      [26.1, 28.9, -1.27, -0.12, 0, 0.83, '#7a5a3c'], [26.15, 28.85, -1.71, -1.41, 0, 0.52, '#9b7b52'], [26.15, 28.85, 0.01, 0.31, 0, 0.52, '#9b7b52'], [23.78, 24.62, 3.15, 5.05, 0, 0.83, '#7a5a3c'], [23.33, 23.63, 3.25, 4.95, 0, 0.52, '#9b7b52'],
      [24.77, 25.07, 3.25, 4.95, 0, 0.52, '#9b7b52'], [23.78, 24.62, -0.35, 1.55, 0, 0.83, '#7a5a3c'], [23.33, 23.63, -0.25, 1.45, 0, 0.52, '#9b7b52'], [24.77, 25.07, -0.25, 1.45, 0, 0.52, '#9b7b52'], [29.3, 30.1, 4.25, 5.75, 0, 0.89, '#7a5a3c'],
      [29.23, 30.18, 3.83, 4.17, 0, 0.91, '#8a4a2a'], [28.72, 29.08, 4.17, 4.53, 0, 0.53, '#a03030'], [29.27, 29.63, 3.17, 3.53, 0, 0.53, '#a03030'], [22.5, 23.9, 6.22, 6.58, 0, 1.65, '#1e4234'], [24.12, 25.38, 6.3, 6.6, 0, 1.02, '#8a4a2a'],
      [31.7, 32.2, 6.17, 6.63, 0, 1.07, '#7e8082'], [31.04, 31.36, 6.14, 6.46, 0, 0.69, '#a03030'], [32.51, 32.89, 6.06, 6.44, 0, 0.67, '#a03030'], [24.27, 25.23, -4.09, -3.87, 0, 1.52, '#8a4a2a'], [22.8, 24.1, -4.09, -3.79, 0, 1.67, '#8a4a2a']] },
  { type: 'lamellaroof', name: 'Art Center open pavilion', map: [1383.09, 1578.99], angleDeg: -8.5, len: 36, dep: 7.0, w: 36, d: 7.0, h: 3.5, rise: 0.8, open: ['+z', '-x', '+x'], murals: 0, flat: true, mesh: true },   /* 12 Art Center 360 + LiDAR b029: flat ~3.4 m roof south of the main gable (local x -24..12, z 5.7..14), open to the south, curved wooden lamella underside with painted ceiling panels, concrete floor */
  { type: 'courts', name: 'Skate park (old courts)', map: [1458.06, 1583.27], angleDeg: -3.1, w: 49.8, d: 29.15, n: 3, pad: 0.38, hoops: false, photo: true, fenceN: 1.2, tint: { court_green: '#80987f', court_red: '#d47e80', base: [1.03, 0.94, 1.5] },
      court: { w: 14.6, l: 24.8, pitch: 15.77, x: -0.1, z: -1.03, kw: 3.6, kl: 4.5, rr: 1.8, r3: 5.95, hb: 0.36 },
      posts: [[-0.1, -15.1], [0.2, 13.1], [15.67, -14.9, 'SAFETY!']], ramps: [
      [-20.22, 5.73, 90, 'doublehalf', { w: 7.3, flat: 0.5, hs: 2.44, hm: 2.44, hn: 3.05, deckS: 1.2, fs: 4.33, deckM: 0.8, fn: 4.2, deckN: 1.2, stepDepth: 2.2, steps: [[2.7, 2.5], [2.2, 1.4], [2.2, 1.05]], gltf: { asset: 'skate-halfpipe', lods: [0, 22, 60] } }],
      [16.52, -6.32, 28.1, 'qrow', { n: 2, w: 2.44, gap: 1.0, h: 1.52, r: 2.65, deck: 1.22, gltf: { asset: 'skate-quarters', lods: [0, 14, 45] } }],
      [2.11, 3.16, 3.1, 'set', { parts: [   /* T107a: the small pieces, x east / z south of map (1460, 1580) */
        [1.5, -4.35, 30, 'funboxledge', { w: 2.44, top: 1.4, bank: 2.25, h: 0.58, ledgeW: 0.38, ledgeH: 0.9, ledgeEnd: 0.42, gap: 0.1, railH: 0.32 }],
        [-9.7, -1.5, 100, 'ledgebank', { w: 0.95, l: 2.7, top: 0.6, h: 0.32, ledgeW: 0.18, ledgeH: 0.5 }],
        [-7.64, 3.0, 8, 'hump', { l: 2.35, w: 1.2, h: 0.45 }],
        [6.34, 1.28, 221, 'kicker', { w: 1.5, h: 0.6, r: 1.4 }],
        [1.65, 1.0, 2, 'box', { l: 2.55, w: 0.55, h: 0.35 }],
        [8.95, -3.4, 0, 'barrail', { pts: [[-0.95, 0.3], [0.95, 0.3]], posts: [-0.7, 0.7], t: 0.05, w: 0.1 }],
        [10.7, 3.6, 188, 'barrail', { pts: [[0, 0.45], [1.5, 0.45], [3.0, 0.15], [4.3, 0.15]], posts: [0.03, 1.5, 4.2] }],
        [-6.2, 8.35, 0, 'barrail', { pts: [[-2.05, 0.35], [2.05, 0.35]], posts: [-2.0, 0, 2.0] }],
        [-1.65, -16.8, 3, 'pad', { l: 2.7, w: 1.3, h: 0.18 }]], gltf: { asset: 'skate-street', lods: [0, 24, 60] } }],
      [-16.53, 10.18, 3.1, 'set', { parts: [   /* T107a: the south-west corner, x east / z south of map (1441, 1574) */
        [-6.87, 1.78, 23, 'bankset', { deck: 0.8, ra: 1.38, hA: 0.91, wA: 3.68, flat: 3.1, flatH: 0.19, rb: 1.6, hB: 0.82, wB: 3.1, crest: 0.3, bank: 1.95 }],
        [4.1, 0.9, -94.4, 'lowquarter', { w: [1.62, 2.14], h: [1.11, 0.92], r: 1.68, depth: 2.7 }]], gltf: { asset: 'skate-southwest', lods: [0, 22, 60] } }]] },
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
    /* Henry (Dec 22, T107b): "Move the skip arc half pipe if you need to. Same with the quarter pipe. Also, the 2 quarter pipes are not connected on the
       top." ("skip arc" = skate park) and, asked about the paint: "Three courts". Everything below is measured; heights stay LOCKED (8 / 8 / 10 ft, 5 ft).
       - Pad and fence: the real court is turned 3.1 deg (LiDAR 2019 fence points on all four sides; NAIP 2019 / 2022). Fence corners now fit the LiDAR
         (south fence y 1570.1 at the west end, 1567.3 at the east end; north fence 1.2 m outside the paving, on grass, as in the 2015 drone frames).
         Was map [1457.8, 1584.75], angleDeg 0, w 50.6, d 27.5.
       - Quarter pipes: toe line middle (1474.9, 1588.69), ride axis turned 25 deg on the map. LiDAR surface fit is best at 24-28 deg, NAIP 2019 / 2022 and
         360 s37 agree. Was (1476.02, 1590.18), 12 deg. Two separate units, nothing between them on top.
       - Half pipe: turned with the pad (3.1 deg) and its middle 0.65 m further east, along its length unchanged. Was (1437.45, 1578.66), 0 deg.
       - South-west set 0.65 m and south quarter pipe 0.95 m back to their LiDAR places. The other small pieces keep their map places
         (3.1 deg in the entry only undoes the pad's turn).
       - court: three courts 14.6 x 24.8 m side by side, red strips 1.17 m wide between them and red all round, from the 2015 drone frame t34.8
         (homography, 1.5 px) scaled and placed on NAIP 2010 / 2019 / 2022; red keys and centre circles (360 s37, Ghost photos Oct 2026). Was n: 2 with red lane arcs.
       - tint: the green and rose-red of 360 s37 and the video, not the warmer basketball-court paint. pad 0.38 (was 0.25): the 2019 ground rises 0.35 m
         toward the north-east corner and showed through the paving there.
       - low platform 0.6 m south: 360 s37 shows it across the middle court's north baseline.
       - posts: bare black hoop posts (no backboard or rim in any picture): middle court north and south (2015 video, s37), east court north with the green
         SAFETY! sign (Ghost photos Oct 2026; a round yellow sign in 2013). */
  { type: 'woodstairs', name: 'Arts & Crafts hill stairs', map: [1376.0, 1570.5], angleDeg: -90, len: 7.0, w: 1.6, dzTop: 0.72, dzBot: -1.03 },   /* Henry Nov 25: wooden stairs from Arts & Crafts down the hill to the road by the Dining Hall. Placed on the steepest stretch of the bank south of the pavilion (LiDAR: ~1.75 m drop over 7 m); exact line is a guess, check on the road tour */   /* T134c (Henry Nov 25 line kept; Henry Dec 17 "many missing stairs, or ones that are the wrong size, angle, or direction"; audit T134 #7): lift 0.45 dropped: the top and bottom steps floated 0.48 / 0.41 m over the ground. kinds/woodstairs.js now cuts the flight into the bank on the viewer terrain (top and bottom treads level with the ground, equal risers, each tread level with the slope at its uphill edge). Same map point, bearing and length. */
];
