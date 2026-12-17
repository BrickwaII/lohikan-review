// lower-office: outdoor objects (built by model/kinds/<type>.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
export const EXTRAS = [
  // Amphitheater stage shell (LiDAR b046 crown ~5.3 m above the ground; Ghost photos IMG_8253/IMG_8328 looking SE → it opens to the NW). Sizes estimated from the photos.
  { type: 'bandshell', name: 'Amphitheater stage', map: [1490.4, 1469.3],   /* Henry: it was already in the right place */ angleDeg: -54, r: 3.0, depth: 5, spring: 2.43, floorH: 0.22, apronD: 1.5, apronW: 3.45, apronCR: 1.2, wingL: 4.5, wingR: 2.2, wingH: 2.7, backDepth: 2.2, doorW: 1.0, posts: true,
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
    /* Hill benches (T075): not moved. Real 360 s17 shows the 3 red benches end to end along the hedge right where the model has them (within ~1 m; the
       row runs a little more to the SW, bearing ~215 vs 197), and the 2019 LiDAR shows the lawn there really falls ~0.25 m per metre along the row, so
       their downhill concrete ends reach ~0.3-0.4 m lower than the uphill ones (no concrete footing: only the pale ends get longer). Question for Henry. */
  { type: 'steps', name: 'Lower Office lawn steps', map: [1457.5, 1491.0], angleDeg: -31, len: 3.2, drop: 1.0, w: 1.6, landing: 1.2, cheeks: true, stone: true },   /* Henry (17 Amphitheater 360): stone steps from the Lower Office lawn down to the road; bearing ~115 deg, ~4 m from the 360 camera  */   /* Henry Nov 25 (road tour stop 8): the stairway belongs on the hill, not on the road; moved ~6 m west off the paved road (was 1463.7, 1489.0) */
    /* Photo s17 real 360 (T009, auto-2026-11-29): flagstone landing at the top of the stair, then a narrow flight (~1.5 m between the walls, was 2.8 m wide) between fieldstone cheek walls with flagstone caps level with the lawn, down to the road. Same place, direction and overall size (~3.2 x 2.6 m); drop 0.7 -> 1.0 m to match the model lawn-to-road slope here (the bottom end floated). */
  { type: 'benches', name: 'Amphitheater hill benches', map: [1453.9, 1485.5], angleDeg: 0, list: [[0.6, 2.0, 287, 0.69], [0, 0, 287], [-0.6, -2.0, 287, -0.87]] },   /* Henry: red benches on top of the hill looking down at the amphitheater (seen right of the steps in the 360) */
    /* Photo s17 real 360 (T009, auto-2026-11-29): this row is 3 red benches (concrete ends) in a line on the Lower Office lawn, starting ~3 m south of the stair top and running along the hedge at the top of the bank; backs to the hedge and road, seats facing the lawn. Was 4 benches 8-12 m south (map 1459.0, 1491.8 + offsets), out of sight from the 360 spot and at the road edge. Benches around the amphitheater bowl itself are still a question for Henry (amph-benches). */
  { type: 'chimney', name: 'Lower Office chimney', map: [1426.1, 1495.75], angleDeg: 0, h: 10.8, w: 1.4, d: 0.9 },   /* 36 Mountain Boarding 360: stone chimney rising up the west gable of the Lower Office above the deck */
];
