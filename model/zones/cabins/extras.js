// cabins: outdoor objects (built by model/kinds/<type>.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
export const EXTRAS = [
  /* v8: Henry asked to remove the amphitheater split-rail fence until he gives guidance from another angle */ // { type: 'fence', name: 'Amphitheater split-rail fence', map: [1459.0, 1491.8], angleDeg: 0, color: '#8a6a48', rails: 2, h: 1.1, lines: [[[9.0, -3.3], [5.7, -5.7], [2.7, -7.5], [0, -8.8], [-2.4, -9.6]]] },   /* Henry: wooden split-rail fence along the far side of the road in front of the amphitheater */
  { type: 'tetherball', name: 'Tetherball (cabins 2 & 3)', map: [1393.5, 1496.75] },
  /* Henry (Dec 10, form Q3, LOCKED): "the tetherball activity site was the 3 outside the pool area on the south side, all in a row".
     Real 360 s22 (people removed), looking south past the pool fence: three pale tan dirt circles (~3 m across) with a pole and ball each, in one row
     parallel to the fence. Placed from the 360: bearings 158.5 / 184.9 / 214.1 deg from the camera (1612.7, 1605.1) and the angle below the horizon
     of each pole foot, with the camera ~1.8 m above the lawn (a guess: distance +-2 m). Pads ~3 m across, colour sampled from the 360 (lightened).
     The lawn slopes ~6 % down to the south here (LiDAR), so each pad follows the slope (padSlope). */
  { type: 'tetherball', name: 'Tetherball site by the pool (east)', map: [1617.2, 1593.6], padR: 1.5, padColor: 0xa89070, padSlope: [0, 0.052] },
  { type: 'tetherball', name: 'Tetherball site by the pool (middle)', map: [1611.7, 1593.8], padR: 1.5, padColor: 0xa89070, padSlope: [0, 0.06] },
  { type: 'tetherball', name: 'Tetherball site by the pool (west)', map: [1604.9, 1593.5], padR: 1.5, padColor: 0xa89070, padSlope: [-0.009, 0.061] },
  { type: 'gateway', name: 'Sr Girls Hill sign', map: [1818.65, 1622.65], angleDeg: 0, text: 'SR GIRLS HILL', span: 6.1, h: 5.0, post: 0.27, board: [3.4, 0.75], fence: [0, 0] },   /* Ghost IMG_8267 (heading 18 deg from 1805,1613): timber gateway sign + split-rail fence at the top of the bank; position estimated ~25 m along the heading */
    /* Henry (Dec 23, T178): "Make sure the fences are parallel to the road and don't intersect with it": the gateway's own fence stubs ran across the road, so they are gone
       (the fences on both sides are roadside entries in zones/roads/extras.js). Moved from 1812.5,1636.0 (an estimate) to where the 2019 LiDAR shows the beam:
       x 1815.1-1822.2 at y 1622.65, top 5.0 m over the road, posts ~6.1 m apart; board size from IMG_8269 and photo Oct 3 2026 4:38 PM. */
  { type: 'footbridge', name: 'Footbridge behind cabins 10 & 11', map: [1579.3, 1569.6], angleDeg: 52, len: 6.4, w: 1.5, dz0: 1.12, dz1: 1.35 },   /* Henry Nov 25: wooden bridge behind cabins 10 and 11 over the little stream/divot, on the way up the hill to the road and Sports Center. Spot = head of the gully in the 2019 LiDAR (bottom ~450.0 at x 1612); length and look are guesses, check on the road tour */
  /* Henry (Dec 19, T144): "the bridge is facing the wrong direction, and there should be a rough dirt patch for where people walkted up the hill from
     the bridge" + his drawing (1578,1568)-(1582,1573): it lay along the creek (angleDeg -3); now it crosses it on his line (52 deg, ~70 deg to the
     creek), as NAIP 2019/2022 and Ghost photo IMG_8257 (Oct 2026) show. Both deck ends rest on the banks (dz0 cabin side, dz1 hill side; origin = creek
     bed under the middle). Length 6.4 m = drawing + NAIP. The worn track is in paths.json (tools/roads/footbridge_track_t144.py). */
  /* Henry's bridge, T149 (Dec 22): look from Ghost photo IMG_8257 (Oct 2026), grey timber with crossed braces, see kinds/footbridge.js. Place, angle and
     length unchanged. 'base' (-1.2, legs down into the creek) dropped: in the photo the bridge spans from bank to bank without legs. */
  { type: 'culvert', name: 'Creek culvert under the main road', map: [1497.5, 1599.3], angleDeg: -35.0, len: 12, d: 0.9 },   /* Henry Nov 25: the creek from the Rec Hall goes under the road through a corrugated metal pipe, then runs straight behind cabins 10 & 11. Spot = where his drawn creek crosses the road */
  /* T130a (360 s10 Girls Campus, 2013): a concrete walk meets cabin 6's porch at the opening in its rail by the doors (no flight of stairs) and runs
     out to the dirt road. Length/width read off the 360 (~1.4 m wide, ~4 m to the road). */
  { type: 'walk', name: 'Cabin 6 walk', map: [1528.1, 1499.75], w: 1.4, lines: [[[0, 0], [0, 4.0]]], replaces: [[1542.0, 1515.6]] },
  /* Henry (Dec 19, T141: "Cabin 7 and 8 ... closer together"): cabin 8 moved ~10 m west (tools/gen_cabins.py), so the viewer no longer hid the
     plain 2019 LiDAR block b041 at its old spot (it hides blocks within 7 m of a building). 'replaces' (any extra can carry it, viewer
     index.*.html) hides that block; it sits on this walk entry only because it is the nearest cabin extra, the walk itself is unchanged. */
  /* T130a (Ghost 'Photo Oct 02 2026, 5 47 21 PM', catalog 7ff6f7d4d0): cabin 10's porch stair (west end) comes down onto a concrete walk. Only its
     first ~3 m is seen (it runs on toward the camera, west); where it goes after that is a guess left out. */
  /* T184 (Dec 23): the cabin itself was measured again (turned -6.5 deg, 3 m longer to the west), so its stair foot and this walk moved with it. Was map [1551.4, 1548.67]. */
  { type: 'walk', name: 'Cabin 10 walk', map: [1549.5, 1549.6], w: 1.8, lines: [[[0, 0], [-3.0, 0]]] },
  /* Henry (Dec 23, T163): "I'd like to see some work done on cabin 1 with the two teatherball courts and gaga pit in front of it" and "The tether ball
     courts are in front of the porch, in a row parallel to the cabin, the gag pit is off to the side closer to the dinning hall on the way around the
     corner to the tent and dining hall stairs".
     Places: NAIP 2019 and 2022 both show two pale round pads and the octagon exactly there (2015 the east pad and the pit; mean of the years, +-0.5 m;
     the row is set parallel to the cabin's long side, 355.2 deg). Ghost photos IMG_8289-8293 and Henry's own of Oct 3 2026 show all three close up
     (concrete pads, 3 in black pipes; brown board octagon, 4 bays a side, grey inside); 37da83a988 (2014) the east pad in front of the porch.
     Pads 3.8 m across (NAIP 3.7-4.2, photos 3.4-4.1). The pit is ~6 m wide (camera fit 5.5-6.4, NAIP 5.4 for the sand), wall ~0.7 m, turned like the
     Dining Hall (camera fits 165 +-10 deg). Blender detail: assets/cabin1-games; the plain kinds are the stand-in. */
  { type: 'tetherball', name: 'Tetherball court at Cabin 1 (west)', map: [1309.16, 1552.39], angleDeg: 0, padR: 1.9, padColor: 0xb3aca0, padSlope: [0, 0.075], padTop: 0.06, gltf: { asset: 'cabin1-games', files: ['cabin1-games_lod0_tetherball.opt.glb', 'cabin1-games_lod1_tetherball.opt.glb'], lods: [0, 25] } },
  { type: 'tetherball', name: 'Tetherball court at Cabin 1 (east)', map: [1316.14, 1551.81], angleDeg: 0, padR: 1.9, padColor: 0xb3aca0, padSlope: [0, 0.075], padTop: 0.06, gltf: { asset: 'cabin1-games', files: ['cabin1-games_lod0_tetherball.opt.glb', 'cabin1-games_lod1_tetherball.opt.glb'], lods: [0, 25] } },
  { type: 'gaga', name: 'Gaga pit at Cabin 1', map: [1321.8, 1547.1], angleDeg: -10, r: 3.24, h: 0.7, sink: 0.35, gltf: { asset: 'cabin1-games', files: ['cabin1-games_lod0_pit.opt.glb', 'cabin1-games_lod1_pit.opt.glb'], lods: [0, 30] } },
];
