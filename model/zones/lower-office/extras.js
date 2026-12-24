// lower-office: outdoor objects (built by model/kinds/<type>.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
export const EXTRAS = [
  // Amphitheater stage shell (LiDAR b046 crown ~5.3 m above the ground; Ghost photos IMG_8253/IMG_8328 looking SE → it opens to the NW). Sizes estimated from the photos.
  { type: 'bandshell', name: 'Amphitheater stage', map: [1490.4, 1469.3],   /* Henry: it was already in the right place */ angleDeg: -54, r: 3.0, depth: 5, spring: 2.43, floorH: 0.22, apronD: 1.5, apronW: 3.45, apronCR: 1.2, wingL: 4.5, wingR: 2.2, wingH: 2.7, backDepth: 2.2, doorW: 1.0, doorBack: true, posts: true,
    gltf: { asset: 'amph-stage', lods: [0, 35, 110], keep: '^stage (post|beam|brace|pier|wing skirt|mural|sign)$' } },   // Henry: no benches; right wall shorter; half-round apron flush with the stage; open-air backstage behind (no roof) with an open entryway on each side; no fire pit
    /* Henry (Dec 11, T075, form Q9: "I don't think any of those buildings had foundations of concrete"): the stage stays put (LOCKED), so the GROUND was fixed:
       the ~2.4 m concrete footing at the backstage's south corner came from the LiDAR DTM, which has no ground returns under the shell/backstage roofs and
       just slopes down to the south there. A level earth terrace at the stage height (440.44 m, the ground at the stage centre) under the whole
       footprint, with a 4 m grass bank down to the natural slope: tools/roads/flat_areas.json 'amphitheater_stage' (evidence there). */
    /* Henry (Dec 11, T075b): "i think the ground at the back of the amphitheatre actually does begin to slope down and there are wooden supports
       holding up the back." The T075 terrace ('amphitheater_stage' in tools/roads/flat_areas.json) is REMOVED, so the ground is the 2019 LiDAR
       again: level (+-0.1 m) under the apron and the front half of the stage, then falling to ~0.8-2.4 m below the deck along the back wall.
       posts: the back of the stage and the backstage deck stand on a timber frame of posts, beams and X-bracing on small pier blocks
       (model/kinds/bandshell.js). No photo of the back was found; the frame sizes are a guess (OPEN in NOTES.md). The stage did not move. */
    /* Henry (Dec 14, T110b1): "Yes, turn it". angleDeg -35 -> -54: the stage turned 19 deg about its centre to the bearing measured in
       T110 phase A (360 s17 + Ghost IMG_8253/IMG_8327 with solved camera poses; mural, both signs and the LiDAR shell top agree). Position
       unchanged (LOCKED). Edge match vs the real images: s17 0.594 -> 0.613, IMG_8327 0.302 -> 0.369 (IMG_8253 ~same); turning -16 instead was worse.
       The other phase-A measurements (deck 0.65 m, doorways at the back corners, NE wing ~9.5 m) are NOT applied here: still OPEN. */
    /* Henry (Dec 12): "i want it to look like you are walking through the real camp all rendered naturally". T110b4: gltf = the Blender
       build of THIS entry (assets/amph-stage: same shape, read from this line by its build.sh; CC0 wood/shingle detail in the colours
       measured off the Ghost photos, baked ambient occlusion, 3 levels of detail, meshopt + KTX2). The procedural stage above stays as the
       stand-in (shown at once, used by the checks, back if the file fails; ?gltf=0 shows only it). Its posts, pier blocks, wing skirts,
       mural and signs stay visible (keep): the posts fit the viewer terrain, and no photo-made texture goes on the site. The Blender-scene
       measurements still waiting on Henry (deck 0.65 m, one back doorway, straight front, grass build-up, Lower Office saltbox) are NOT in it. */
    /* Henry (Dec 17, T135, LOCKED): "The amphitheater stage is not high off the ground, maybe 8 inches? We should have so much content
       of it, especially from the scraped videos." floorH 0.45 -> 0.22, spring 2.2 -> 2.43 (the shell, rim, mural and walls keep their
       height over the ground: only the deck comes down), half-round apron (apronR 3.3) -> apronD/apronW/apronCR. Measured (T135):
       - deck ~0.2-0.27 m over the lawn: IMG_8253 (Ghost, Oct 2 2026, solved pose) fascia ~15 px against the 1.22 m 'Camp Lohikan Theater'
         signs ~0.17 m + grass; IMG_8327 (Oct 3 2026) black skirt ~0.26 m (plywood sheet seams for scale); IMG_8328 (Oct 3 2026) deck corner
         at the SW wing ~0.23-0.27 m over the grass (wing boards/sign for scale), a seated adult's feet on the grass. Henry's 8 in wins: 0.22.
       - front STRAIGHT, parallel to the shell front, ~1.5 m out (IMG_8327 edge fits 1.4-1.6 m with its solved pose; IMG_8253 1.6 m),
         ends rounded back to the shell legs, about as wide as the shell outside (~6.9 m: IMG_8253). Corner radius 1.2 m is a guess.
       - no steps at the front or ends (IMG_8253, IMG_8327, IMG_8328; 2025 Big Sing video frame t750 s: plain deck, nothing on it).
       The scraped videos (2025 Big Sing, 2025 Closing Ceremonies, 2020 '3rd 2 Weeks' t32.3) film the deck from the seated audience:
       they confirm the plain painted deck, the plywood side walls and the 1957 sunburst but hide the front edge behind heads. */
    /* Henry (Dec 23): "it would probably be good to prioritize the use of blender to update the models to be more realistic." T192, after Ghost IMG_8253, 8327, 8328 (Oct 2026): sunburst and
       theater signs redrawn as they are painted; the ceiling inside the shell falls and narrows from the front arch to the sunburst, on rafters, with its stage lamps; doorBack: the north-east
       entryway is at the back corner beside the sunburst (still one on each side). Place, bearing, deck height and the outside of the shell unchanged. */
    /* Hill benches (T075): not moved. Real 360 s17 shows the 3 red benches end to end along the hedge right where the model has them (within ~1 m; the
       row runs a little more to the SW, bearing ~215 vs 197), and the 2019 LiDAR shows the lawn there really falls ~0.25 m per metre along the row, so
       their downhill concrete ends reach ~0.3-0.4 m lower than the uphill ones (no concrete footing: only the pale ends get longer). Question for Henry. */
  { type: 'steps', name: 'Lower Office lawn steps', map: [1464.35, 1499.81], angleDeg: -31, len: 3.2, drop: 1.0, w: 1.6, landing: 1.2, cheeks: true, stone: true },   /* Henry (17 Amphitheater 360): stone steps from the Lower Office lawn down to the road; bearing ~115 deg, ~4 m from the 360 camera  */   /* Henry Nov 25 (road tour stop 8): the stairway belongs on the hill, not on the road; moved ~6 m west off the paved road (was 1463.7, 1489.0) */
    /* Photo s17 real 360 (T009, auto-2026-11-29): flagstone landing at the top of the stair, then a narrow flight (~1.5 m between the walls, was 2.8 m wide) between fieldstone cheek walls with flagstone caps level with the lawn, down to the road. Same place, direction and overall size (~3.2 x 2.6 m); drop 0.7 -> 1.0 m to match the model lawn-to-road slope here (the bottom end floated). */
    /* Henry (Dec 23, T175): "The benches by the lower office are in the wrong place". The steps came along: real order along the bank from north to south
       is bench, tree, steps, tree, 3 benches (360 s17 and Ghost IMG_8251, Oct 2 2026). Steps and benches had been placed from a wrong camera spot for s17: solved on
       the Lower Office gable and the stage (T110) it is 1459.9, 1501.8, not 1453.9, 1492. That puts the middle of the flight at ~1464.2, 1499.9: the old place
       was 11 m off. Same bearing (~120). The 2019 LiDAR agrees: the hedge along the bank ends right beside it (1464, 1497).
       Set ~1 m back up its own line and shorter (3.2 -> 2.65) so the foot stops at the edge of the model's paved road, which runs ~1.5 m too far west here
       (LOCKED: on the hill, not in the road), and the landing clears the model's tree at 1461.6, 1501.1. Was 1457.5, 1491.0. */
    /* Henry (Dec 23, T179): "Make sure the fences are parallel to the road and don't intersect with it". The road here was corrected ~1.5-2.5 m to the east (T162, LiDAR + aerials),
       so the steps stand at their measured place now, full length (3.2 again), foot on the verge 0.4 m from the road. Was 1463.28, 1500.44, len 2.65 (T175). */
  { type: 'benches', name: 'Lower Office lawn benches', map: [1459.9, 1495.9], angleDeg: 0, list: [[0.02, 0.04, 312, -0.13], [-1.21, -1.35, 311, -0.13], [-2.44, -2.74, 312, -0.14]] },   /* Henry: red benches on top of the hill looking down at the amphitheater (seen right of the steps in the 360) */
    /* Photo s17 real 360 (T009, auto-2026-11-29): this row is 3 red benches (concrete ends) in a line on the Lower Office lawn, starting ~3 m south of the stair top and running along the hedge at the top of the bank; backs to the hedge and road, seats facing the lawn. Was 4 benches 8-12 m south (map 1459.0, 1491.8 + offsets), out of sight from the 360 spot and at the road edge. Benches around the amphitheater bowl itself are still a question for Henry (amph-benches). */
    /* Henry (Dec 23, T175): "The benches by the lower office are in the wrong place" and "Make sure the red benches don't look like they are falling off the hill".
       Three groups, each from two or more pictures; camera spots solved together (360 s17, a summer after the 2016 mural; Ghost IMG_8251 and IMG_8253, Oct 2 2026) with the
       road fence posts and the LiDAR ground as fixed points:
       1. Lawn row, 3 benches: s17 + IMG_8251 agree within ~0.5 m: end to end along the hedge, backs to the road, sitters facing the office (~306), on the FLAT lawn.
          It stood ~10 m further south-west on the falling bank (map 1453.9, 1485.5, then called 'Amphitheater hill benches'; the ground fell 1.2 m along the row).
       2. One bench by the road fence, north of the steps, facing the office lawn (s17 + IMG_8251).
       3. Two curved rows round the top of the amphitheater bank, facing the stage: Henry (v5): "there are red benches on top of the hill circling the
          amphitheater, and they are missing". Front row: 10 counted in IMG_8253. Back row: 8 is a best fit (7-9; no picture shows its middle and both ends at once).
          Place good to ~1 m at the west end, 1-2 m at the east end. Older photos (2006-14) show the audience on the grass there.
       Each bench is turned along the slope (up to ~20 deg from the measured line at the east end), so the ground under its two ends differs by less than 5 cm.
       The 4th number is the height of the lowest of its four feet: no foot hangs, no leg is stretched; the uphill feet stand ~10 cm in the turf. */
  { type: 'benches', name: 'Lower Office bench by the road fence', map: [1463.5, 1504.8], angleDeg: 0, list: [[0.0, -0.02, 288, -0.07]] },
  { type: 'benches', name: 'Amphitheater hill benches', map: [1474.4, 1491.0], angleDeg: 0, list: [   // front row, west to east
    [-1.7, -0.7, 160, -0.07], [0.02, 0.01, 162, -0.04], [1.82, 0.48, 167, -0.06], [3.67, 0.69, 174, -0.09], [5.53, 0.63, 187, -0.13],
    [7.36, 0.34, 190, -0.18], [9.16, -0.13, 189, -0.25], [10.92, -0.73, 190, -0.35], [12.64, -1.44, 191, -0.47], [14.34, -2.2, 195, -0.58]] },
  { type: 'benches', name: 'Amphitheater hill benches (back row)', map: [1478.8, 1493.4], angleDeg: 0, list: [   // west to east
    [-0.01, 0.27, 165, -0.0], [1.85, 0.31, 188, -0.02], [3.68, 0.01, 190, -0.07], [5.46, -0.56, 189, -0.15], [7.17, -1.28, 190, -0.25],
    [8.86, -2.06, 188, -0.37], [10.56, -2.81, 192, -0.47], [12.32, -3.42, 190, -0.55]] },
  /* Henry (Dec 23, T179): "Make sure you also start adding the fences on the sides of the road where appropriate, and the stone walls by the woad next to the lower office"
     and "Make sure the fences are parallel to the road and don't intersect with it". The fence he had removed in v8 ("remove this fence, it is all wrong") stood in the wrong
     place; these places come from solved pictures (360 s17, Ghost IMG_8251-8253; ends and errors in assets/lower-office-road/refs.md), set parallel to the edge of the
     paths.json road by assets/lower-office-road/lines.py (rerun it when the road changes). Drawn from Blender files; the plain objects stay as the fallback (?gltf=0).
     Guess: how high the wall looks from the road (no picture shows that side). */
  /* T185 (Dec 23): lines and heights from lines.py again after the lane to Cabins 6-9 moved ~3 m south (2019 LiDAR). Henry: "Make sure the fences are parallel to the road and
     don't intersect with it": the piece north of the walk ends 0.7 m sooner so it stays clear of that lane. */
  { type: 'fence', name: 'Lower Office road stone wall', map: [1466.14, 1500.12], angleDeg: 0, roadside: true, stone: true, h: 0.35, w: 0.46, out: -1, lines: [[[0.0, 0.0, 0.0], [1.15, 2.36, 0.28], [2.26, 4.71, 0.59], [3.35, 7.08, 1.02], [4.43, 9.47, 1.1], [5.49, 11.88, 1.49], [6.51, 14.27, 1.79], [7.53, 16.67, 2.02], [8.57, 19.08, 2.28]]],
    gltf: { asset: 'lower-office-road', files: ['lower-office-road_lod0_wall.opt.glb', 'lower-office-road_lod1_wall.opt.glb', 'lower-office-road_lod2_wall.opt.glb'], frame: 'world', lods: [0, 35, 90], eager: false, far: 260 } },
  { type: 'fence', name: 'Lower Office road fence (office side)', map: [1467.05, 1503.37], angleDeg: 0, roadside: true, color: 'wood.weathered', rails: 2, h: 1.1, lines: [[[0.0, 0.0, 0.0], [1.06, 2.27, 0.15], [2.11, 4.55, 0.52], [3.14, 6.84, 0.68], [4.15, 9.14, 0.95], [5.13, 11.45, 1.22], [6.11, 13.76, 1.49], [7.11, 16.07, 1.71]]],
    gltf: { asset: 'lower-office-road', files: ['lower-office-road_lod0_fence_office.opt.glb', 'lower-office-road_lod1_fence_office.opt.glb', 'lower-office-road_lod2_fence_office.opt.glb'], frame: 'world', lods: [0, 35, 90], eager: false, far: 260 } },
  { type: 'fence', name: 'Lower Office road fence (amphitheater side)', map: [1465.86, 1483.13], angleDeg: 0, roadside: true, color: 'wood.weathered', rails: 2, h: 1.1, lines: [[[0.0, 0.0, 0.0], [1.44, 2.36, 0.37], [2.86, 4.75, 0.74], [4.22, 7.16, 1.07], [5.52, 9.58, 1.37], [6.8, 12.04, 1.66], [8.04, 14.52, 1.92], [9.23, 17.02, 2.14]]],
    gltf: { asset: 'lower-office-road', files: ['lower-office-road_lod0_fence_amphitheater.opt.glb', 'lower-office-road_lod1_fence_amphitheater.opt.glb', 'lower-office-road_lod2_fence_amphitheater.opt.glb'], frame: 'world', lods: [0, 35, 90], eager: false, far: 260 } },
  { type: 'fence', name: 'Lower Office road fence (north of the walk)', map: [1477.79, 1506.03], angleDeg: 0, roadside: true, color: 'wood.weathered', rails: 2, h: 1.1, lines: [[[0.0, 0.0, 0.0], [1.12, 2.54, 0.32], [2.22, 5.06, 0.79]]],
    gltf: { asset: 'lower-office-road', files: ['lower-office-road_lod0_fence_north.opt.glb', 'lower-office-road_lod1_fence_north.opt.glb', 'lower-office-road_lod2_fence_north.opt.glb'], frame: 'world', lods: [0, 35, 90], eager: false, far: 260 } },
  { type: 'chimney', name: 'Lower Office chimney', map: [1426.15, 1491.92], angleDeg: 0, h: 9.75, w: 0.85, d: 0.69, block: '#3a2d27' },   /* 36 Mountain Boarding 360: stone chimney rising up the west gable of the Lower Office above the deck */
  /* T186 (Dec 23; 360 s36 squared up to the lake-side wall): the chimney stands at the building's south-west corner, its lake face level with the wall, 0.7 x 0.85 m, top ~453.1 m,
     dark brown painted blocks. Was 1426.1, 1495.75 (middle of the west end), 1.4 x 0.9 m, 1.5 m taller, grey fieldstone. */
];
