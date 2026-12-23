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
  { type: 'gateway', name: 'Sr Girls Hill sign', map: [1812.5, 1636.0], angleDeg: -18, text: 'SR GIRLS HILL', fence: [9, 7] },   /* Ghost IMG_8267 (heading 18 deg from 1805,1613): timber gateway sign + split-rail fence at the top of the bank; position estimated ~25 m along the heading */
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
  { type: 'walk', name: 'Cabin 10 walk', map: [1551.4, 1548.67], w: 1.8, lines: [[[0, 0], [-3.0, 0]]] },
];
