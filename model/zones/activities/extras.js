// activities: outdoor objects (built by model/kinds/<type>.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
export const EXTRAS = [
  { type: 'archery', name: 'Archery range', map: [1486.2, 1728.2], angleDeg: 149, len: 20, shed: [-12.6, -7.3, -0.68, '+z'], w: 22, d: 10 },   /* 25 Archery 360: shooting line with a rope on posts, white target backboard with 4 targets ~20 m away, small brown shed with a white door, split-rail fence; orientation inferred from Cooking appearing in the photo, so position is approximate */
    /* Henry (Dec 11, T075, form Q9: no concrete foundations; "if they look needed in the model, they are probably just a few meters from their correct locations"):
       real 360 s25 (taken on the shooting line): the shed stands ~6.6 m from the camera at bearing ~188 (door 0.9 m wide spans 7.8 deg; door top/bottom
       angles give the distance), on ground ~0.4-0.5 m below the camera's, its white door on the face toward the shooting line (~NNE), left of centre.
       Moved 1.2 m to match (was [-11.6, -7.9]) and given its own ground: dz -0.68 m = the terrain there below the range's map point (the range stands
       at the height of its centre, so the shed floated ~1.1 m and got a 1.1 m concrete footing; now ~0.3 m at the downhill back corner, the ground
       falls ~0.5 m across the shed). Door moved to the +z face (bearing 31). The real roof is a gable facing the line, not this pyramid (follow-up). */
  /* ATV track moved to paths.json (draped dirt surfaces traced on the NAIP 2015 aerial, Nov 17) */
  { type: 'dirttrack', name: 'ATV track tyre walls', map: [1757.4, 1707.3], angleDeg: 0, rows: 2, w: 50, d: 44, tyreRings: [{ c: [0, 0], a: 26.15, b: 22.35, ang: 15.7, gap: [170, 190], dz: [0.15, 0.16, 0.18, 0.22, 0.26, 0.29, 0.32, 0.33, 0.34, 0.35, 0.34, 0.32, 0.25, 0.18, 0.1, 0.03, -0.04, -0.16, -0.2, -0.23, -0.24, -0.29, -0.35, -0.41, -0.42, -0.39, -0.35, -0.3, -0.3, -0.29, -0.25, -0.2, -0.09, 0.01, 0.07, 0.11] }, { c: [0, 0], a: 20.45, b: 16.65, ang: 15.7, gap: [140, 194], dz: [0.15, 0.18, 0.22, 0.26, 0.28, 0.3, 0.32, 0.33, 0.33, 0.31, 0.29, 0.26, 0.2, 0.14, 0.08, 0.02, -0.06, -0.12, -0.15, -0.18, -0.2, -0.26, -0.32, -0.33, -0.34, -0.34, -0.31, -0.28, -0.27, -0.26, -0.23, -0.2, -0.12, -0.02, 0.04, 0.09] }] },   /* Henry (Dec 9): drew the quad track as two ovals on the model. The lanes are dirt in paths.json (tools/roads/upper_campus_dec9.py: outer lane 5 m wide on his outer oval, inner lane 3.5 m on his inner oval, grass between, gravel pad in front of the shed); these are the stacked tyre walls along both edges of the outer lane (real 360 s08 + photos 973a9c1486, 22a24f4521), open at the entrance from the shed pad (west). 2 tyres high (photos show 2-5); dz = ground under each ring every 10 deg */
  /* Henry (Dec 10 form, T061): the inner tyre wall "definitely isn't a complete one since there are little paths to go between the inside and outside loops": the wall between the lanes (2nd ring) is open at the west, parameter 140-194 deg, where the drone 360 s08 (projected straight down) and NAIP 2022 show it open and the dirt running from the shed pad into the inner loop (connector in paths.json, tools/roads/activity_tracks_dec11.py). s08 shows no tyres along the inner lane itself. */
  /* Henry (Dec 11, T094): "for activities like Quads/ATVs where there are pictures of the vehicles ... start creating assets of the larger features that are
     commonly in those locations". Default setup = the fleet parked between periods: youth quads (model/kinds/assets/quad.js) side by side on the gravel pad
     north of the ATV shed (gen_b018), backs to the shed, noses toward the pad and the track entrance, with the counsellor's green utility ATV at the east end.
     Fleet look from the 2013 "Quads and ATV's" promo video (frames 1eb26d169b, af834ba0d6: red youth quads, the shed with parked quads) and photos 7dff4999d1
     (two red quads parked on the gravel pad, numbers on white noses, tyre wall behind), e475f4a9b7 / b1f1b1fa96 (black nose, "10"), 8b8fbbda47 (2010, green
     utility ATV with racks leading the trail ride). GUESSES (OPEN in NOTES.md): how many quads (8 here; stickers go to at least 10), the exact parking row,
     and the noses-out direction. Real 360 s08 (drone) shows no parked quads (all on the track). */
  /* Henry (Dec 11): "Each year, the camp had different numbers and colors of quads, but usually it was somewhere around 4 to 6." Fleet cut from 8 to 5;
     the colour mix stays a guess. He believes the ATV shed had a helmet rack on the side (T096). */
  { type: 'props', name: 'ATV fleet (parked)', map: [1727.0, 1697.0], angleDeg: 0, items: [
    { asset: 'quad', at: [1720.0, 1696.6], heading: 90, variant: 'red', number: 1 },
    { asset: 'quad', at: [1721.4, 1696.6], heading: 90, variant: 'red', number: 2 },
    { asset: 'quadHD', at: [1722.8, 1696.6], heading: 90, variant: 'redblack', number: 3 },   /* Henry (Dec 12, T099 pilot; Dec 15 "as realistic as possible with blender"): quad 3 is the Blender quad (assets/quad, black nose like e475f4a9b7 / b1f1b1fa96) beside the procedural ones, so the atv area shows both; it falls back to the procedural quad if its files don't load */
    { asset: 'quad', at: [1724.2, 1696.6], heading: 90, variant: 'red', number: 4 },
    { asset: 'quad', at: [1725.6, 1696.6], heading: 90, variant: 'red', number: 5 },
    { asset: 'atvUtility', at: [1731.5, 1696.9], heading: 90 },
  ] },
  /* Henry (Dec 11, T094): dirt bikes next to the quads. Small Honda trail bikes (model/kinds/assets/dirtbike.js): 2012 banners 3dd561f463 ("NEW THIS SUMMER! Honda
     Dirt Bikes!!! Learn to ride a CR-50 or a CR-80", plates 9 and 5) and 645cdc3dad ("Honda CR-100's too!"); 6b5bb1e9fe (2017, "14C"), 29db989d5c (2018, "14B").
     Parked on their side stands at the west end of the ATV shed pad, beside the quads: GUESS (OPEN in NOTES.md). The bikes share the quad track and its shed in the
     2013 promo ("ATVs / DIRT BIKES" title over the track, 1eb26d169b) and in 66b1031cb0 / 921244b09b (2016) and f3ee502133 (2015); the dirt-bike loop below
     cabin 9 (Henry Dec 10, LOCKED) has no building to keep them in. */
  /* Henry (Dec 12, "start adding the blender tasks to our workflow"; T109, Dec 23): the four bikes and the utility ATV are now the Blender ones (assets/dirtbike,
     assets/atv-utility), same places. 14B is the small 50, not a 100: photo 29db989d5c shows its 10 inch wheels and the 50's bar with a padded cross tube. */
  { type: 'props', name: 'Dirt bikes (parked)', map: [1717.2, 1697.0], angleDeg: 0, items: [
    { asset: 'dirtbike', at: [1715.6, 1697.0], heading: 90, size: 100, number: '14C' },
    { asset: 'dirtbike', at: [1716.7, 1697.0], heading: 90, size: 50, number: '14B' },
    { asset: 'dirtbike', at: [1717.7, 1697.0], heading: 90, size: 80, number: 5 },
    { asset: 'dirtbike', at: [1718.6, 1697.0], heading: 90, size: 50, number: 9 },
  ] },
  /* Henry (Dec 10, form): the paintball field "has lots of blown-up barriers/objects"; Henry (Dec 11, T094): build the big items of each activity.
     Inflatable bunkers (model/kinds/assets/paintball.js) where the NAIP 2019 AND 2022 aerials both show a white 1.5-3 m blob (bright, low-saturation
     spots on the field, matched within 1.5 m between the two years: 21 of them, the same layout both years). Shape from the blob size (small = can,
     middle = dorito, big = brick) and the turn of each are GUESSES (the 2017 video frames 88419eb5d9 / 9ea29df23d show white cans and tall pointed ones).
     The dark objects on the aerials (blue barrels on their sides, 52dc400b13, and paint-splattered plywood boxes, c5a6c99d5d, 2017) are not placed (OPEN). */
  { type: 'props', name: 'Paintball bunkers', map: [1340.0, 1116.0], angleDeg: 0, items: [
    { asset: 'bunker', shape: 'brick', at: [1315.8, 1118.2], heading: 0 },   // NAIP 2019+2022 blob ~7.0 m2
    { asset: 'bunker', shape: 'dorito', at: [1318.8, 1129.8], heading: 67 },   // NAIP 2019+2022 blob ~4.0 m2
    { asset: 'bunker', shape: 'brick', at: [1320.2, 1109.8], heading: 134 },   // NAIP 2019+2022 blob ~7.5 m2
    { asset: 'bunker', shape: 'dorito', at: [1322.3, 1106.2], heading: 21 },   // NAIP 2019+2022 blob ~4.1 m2
    { asset: 'bunker', shape: 'dorito', at: [1327.2, 1114.6], heading: 88 },   // NAIP 2019+2022 blob ~4.0 m2
    { asset: 'bunker', shape: 'brick', at: [1329.2, 1127.4], heading: 155 },   // NAIP 2019+2022 blob ~6.5 m2
    { asset: 'bunker', shape: 'dorito', at: [1329.6, 1107.3], heading: 42 },   // NAIP 2019+2022 blob ~4.1 m2
    { asset: 'bunker', shape: 'dorito', at: [1333.5, 1113.4], heading: 109 },   // NAIP 2019+2022 blob ~4.0 m2
    { asset: 'bunker', shape: 'brick', at: [1334.5, 1101.6], heading: 176 },   // NAIP 2019+2022 blob ~7.4 m2
    { asset: 'bunker', shape: 'brick', at: [1334.9, 1119.7], heading: 63 },   // NAIP 2019+2022 blob ~6.4 m2
    { asset: 'bunker', shape: 'can', at: [1337.2, 1129.3], heading: 130 },   // NAIP 2019+2022 blob ~3.5 m2
    { asset: 'bunker', shape: 'can', at: [1339.0, 1109.2], heading: 17 },   // NAIP 2019+2022 blob ~3.9 m2
    { asset: 'bunker', shape: 'can', at: [1340.5, 1115.8], heading: 84 },   // NAIP 2019+2022 blob ~3.5 m2
    { asset: 'bunker', shape: 'dorito', at: [1343.6, 1114.1], heading: 151 },   // NAIP 2019+2022 blob ~4.4 m2
    { asset: 'bunker', shape: 'dorito', at: [1345.1, 1108.4], heading: 38 },   // NAIP 2019+2022 blob ~4.1 m2
    { asset: 'bunker', shape: 'can', at: [1351.0, 1116.9], heading: 105 },   // NAIP 2019+2022 blob ~3.9 m2
    { asset: 'bunker', shape: 'can', at: [1351.0, 1126.6], heading: 172 },   // NAIP 2019+2022 blob ~3.9 m2
    { asset: 'bunker', shape: 'can', at: [1356.8, 1118.3], heading: 59 },   // NAIP 2019+2022 blob ~3.9 m2
    { asset: 'bunker', shape: 'can', at: [1357.8, 1103.7], heading: 126 },   // NAIP 2019+2022 blob ~3.8 m2
    { asset: 'bunker', shape: 'dorito', at: [1363.2, 1123.4], heading: 13 },   // NAIP 2019+2022 blob ~4.1 m2
    { asset: 'bunker', shape: 'can', at: [1366.0, 1109.2], heading: 80 },   // NAIP 2019+2022 blob ~3.6 m2
  ] },
  { type: 'riflery', name: 'Riflery range', map: [1469.8, 1693.1], angleDeg: 185, len: 22, w: 36, d: 12, shack: { x: -10.25, len: 14, wid: 10, base: -0.5, floor: 0.42, eave: 2.65, ridge: 4.4 }, targetX: 11.95, targetGround: [0.55, 1.3], targets: 5, replaces: [[1480, 1694]], berm: { x0: 12.3, x1: 17.3, h: 3.6, half: 6 } },   /* Henry Nov 16: riflery is in a clearing in the woods north-west of the Rec Hall, reached by "the shortcut" from the back of Arts & Crafts. Layout (covered firing line at the path end, targets ~50 ft downrange) is a guess */
  /* Henry (Dec 10, form): "The riflery shack has a floor and a wall, kids lay down on a wooden floor to aim and fire at targets set up against a dirt barrier with the targets on it" (T076). No photo or 360 of riflery exists (360 s25 at archery only shows a pale grey roof through the trees at bearing ~207). The shack is the roofed building the LiDAR (no ground returns, 2.8 m eaves to a ~4.5 m E-W ridge) and NAIP 2010/2015/2019/2022 show at map x 1473-1487, y 1689-1699, right at the east end of the riflery clearing: 14 x 10 m, gable roof, wooden deck on posts, closed back and side walls, open toward the clearing (WSW). Targets 50 ft (15.2 m) from the open end on a dirt berm where the ground steps up ~1 m (DTM, x ~1458-1461). It replaces the small LiDAR blockout box there (replaces: viewer hides it). Range length and berm size are guesses (ask Henry). Origin = middle of the range; heights are relative to the viewer ground there (463.2). */
  /* 15 Outdoor Adventure + 16 Rock Climbing 360s; Henry 1:00 PM: in the woods at the end of a winding trail (~200-300 ft) from the NW side of Cabin 19; exact spot under the canopy is an estimate */
  /* Henry (Dec 23, T157): "it would probably be good to prioritize the use of blender to update the models to be more realistic." The two real 360s (s15, s16; 2013) and the 2019 LiDAR
     agree that the course stands ~105 m north of the old estimate, in the clearing around (1500, 1981), ~165 m from Cabin 19: one square climbing tower, seven poles with
     platforms, the gear shed and, up the cleared lane to the southwest, the two-level launch platform. Numbers: ropes-course.js; looks: assets/ropes-course/refs.md.
     w and d are tiny on purpose: they only set how far trees are kept away, and no tree may be removed. settle: false: the posts already go into the ground. */
  { type: 'ropescourse', part: 'tower', name: 'Rock climbing tower', map: [1488.3, 1971.8], angleDeg: 26.8, w: 0.01, d: 0.01, settle: false, gltf: { asset: 'ropes-course', files: ['ropes-course_lod0_tower.opt.glb', 'ropes-course_lod1_tower.opt.glb', 'ropes-course_lod2_tower.opt.glb'], lods: [0, 22, 60] } },
  { type: 'ropescourse', part: 'poles', name: 'High ropes course', map: [1499.75, 1978.8], angleDeg: 0, w: 0.01, d: 0.01, settle: false, gltf: { asset: 'ropes-course', files: ['ropes-course_lod0_poles.opt.glb', 'ropes-course_lod1_poles.opt.glb', 'ropes-course_lod2_poles.opt.glb'], lods: [0, 28, 70] } },
  { type: 'ropescourse', part: 'shed', name: 'Rocks & Ropes gear shed', map: [1526.0, 1976.5], angleDeg: 129, w: 0.01, d: 0.01, settle: false, gltf: { asset: 'ropes-course', files: ['ropes-course_lod0_shed.opt.glb', 'ropes-course_lod1_shed.opt.glb', 'ropes-course_lod2_shed.opt.glb'], lods: [0, 20, 60] } },
  { type: 'ropescourse', part: 'launch', name: 'Zip line launch platform', map: [1414.6, 1953.6], angleDeg: 0, w: 0.01, d: 0.01, settle: false, gltf: { asset: 'ropes-course', files: ['ropes-course_lod0_launch.opt.glb', 'ropes-course_lod1_launch.opt.glb', 'ropes-course_lod2_launch.opt.glb'], lods: [0, 22, 60] } },   /* that it is the zip line's start = OPEN (T157) */
  { type: 'ropescourse', part: 'deck', name: 'Ropes course lane deck (near)', map: [1462.3, 1972.9], angleDeg: 21, w: 0.01, d: 0.01, settle: false, gltf: { asset: 'ropes-course', files: ['ropes-course_lod0_deck.opt.glb', 'ropes-course_lod2_deck.opt.glb'], lods: [0, 40] } },   /* low grey deck in the lane, placed from both 360s (2013); also in ed7e8d30a1 (2019) */
  { type: 'ropescourse', part: 'deck', name: 'Ropes course lane deck (far)', map: [1447.3, 1951.5], angleDeg: 29, w: 0.01, d: 0.01, settle: false, gltf: { asset: 'ropes-course', files: ['ropes-course_lod0_deck.opt.glb', 'ropes-course_lod2_deck.opt.glb'], lods: [0, 40] } },   /* the second one, seen in s15 only: along its bearing to about +-5 m (OPEN) */
];
