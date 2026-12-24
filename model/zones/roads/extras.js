// roads: outdoor objects along the roads and lots (built by model/kinds/<type>.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
import { LINES } from './roadside-lines.js';   // T178: written by assets/roadside-fences/lines.py
export const EXTRAS = [
  /* Henry (Dec 12, T111i): "There is a curb at the [Infirmary] parking lot and behind the infirmary." (LOCKED, NOTES.md)
     Ghost IMG_8315 (Oct 2026, taken in the lot at 1473.8,1555.1 looking SW at the Infirmary's back): a grey concrete curb along the lot's
     south edge with the planted strip and the red maple between it and the Infirmary wall. Line 1 runs along that edge of the paved lot in
     paths.json (infirmary_lot, Henry's drawing Nov 25), 7 cm out from the asphalt, from the main road to the lot's west end.
     Line 2 is the curbed grass-and-trees island by the junction at the lot's NE corner (Henry Nov 25 road tour: "the grass-and-trees island
     with a curb by the junction is not road"): its two sides facing the lot and the rounded corner to the dirt road (lot outline, paths.json).
     OPEN (T111i): whether the curb also runs along the lot's north side (skate park), the island's side along the dirt road, and round the
     corner at the main road (1478,1541); where it ends at the west end. */
  { type: 'curb', name: 'Infirmary lot curbs', map: [1460.0, 1550.0], angleDeg: 0,
    lines: [
      [[16.5, -8.87], [-20.01, -1.18]],                                        // behind the Infirmary: (1476.5,1541.13) -> (1439.99,1548.82)
      [[18.07, 9.6], [18.07, 4.47], [21.21, 4.18], [21.66, 5.75], [22.5, 6.85], [24.35, 7.65]],   // island at the junction: (1478.07,1559.6) ... (1484.35,1557.65)
    ] },
  /* Henry (Dec 12, T111: "photo realistic to the overall fields and roads"; T111g, Dec 23): flat stepping stones in the grass from the A-frame yard to
     Cabin 10's porch steps. Ghost IMG_8256 (Oct 2026) laid flat on the 2019 LiDAR ground (camera from the cabin's west wall + GPS) gives the first 12
     stones (x 1512.9-1523.3); NAIP 2019 / 2021 / 2022 show the same thin pale line, within 0.5 m, on to the porch. Between x 1524 and 1548 grass
     hides most stones in the photo (three are seen): their spacing and sizes there are a guess. Ends at the 'Cabin 10 walk' (cabins zone). */
  { type: 'steppingstones', name: 'Stepping stones to Cabin 10', map: [1530, 1547.5], angleDeg: 0,
    stones: [[-17.14, -0.76, 0.76, 0.46], [-16.55, -0.87, 0.60, 0.50], [-15.86, -0.84, 0.70, 0.45], [-15.23, -0.75, 0.65, 0.44], [-14.60, -0.79, 0.55, 0.36],
             [-13.50, -0.68, 1.10, 0.62], [-12.68, -1.20, 0.36, 0.42], [-12.25, -0.57, 0.78, 0.62], [-10.89, -0.57, 0.98, 0.75], [-9.40, -0.41, 1.15, 0.72],
             [-7.87, -0.49, 0.65, 0.55], [-6.68, -0.75, 0.65, 0.55], [-5.60, -0.51, 0.80, 0.52], [-4.62, -0.38, 0.98, 0.54], [-3.52, -0.55, 0.75, 0.48], [-2.48,
             -0.32, 0.63, 0.58], [-1.59, -0.33, 0.89, 0.45], [-0.71, -0.43, 0.94, 0.60], [0.29, -0.14, 0.67, 0.43], [1.39, -0.14, 0.69, 0.61], [2.41, 0.01, 0.95,
             0.44], [3.29, 0.31, 0.87, 0.59], [4.18, 0.23, 0.63, 0.46], [5.21, 0.50, 0.77, 0.56], [6.31, 0.74, 0.98, 0.50], [7.30, 0.74, 0.78, 0.52], [8.17, 1.12,
             0.63, 0.54], [9.08, 1.21, 0.86, 0.48], [10.13, 1.15, 0.96, 0.58], [11.22, 1.40, 0.69, 0.45], [12.19, 1.25, 0.67, 0.60], [13.05, 1.31, 0.94, 0.43],
             [13.98, 1.55, 0.90, 0.61], [15.05, 1.65, 0.64, 0.44], [16.0, 1.95, 0.75, 0.59]] },   /* T184 (Dec 23): Cabin 10 and its walk were measured again (walk end now x 1546.5, y 1549.6): the last, guessed stones lead to it; the one that would lie under the walk is gone. Was [13.98, 1.48], [15.05, 1.30], [16.13, 1.49], [17.07, 1.54] */
  /* Henry (Dec 23): "Make sure you also start adding the fences on the sides of the road where appropriate" and
     Henry (Dec 23): "Make sure the fences are parallel to the road and don't intersect with it" (LOCKED, notes/camp-wide.md).
     T178: split-rail fences where pictures show them, two rails, posts ~3 m apart, ~1.1 m high. The lines follow the road edge in paths.json at the
     measured distance: change assets/roadside-fences/spec.json (sources per fence) and run lines.py there, also after every road change.
     roadside: true = checked in core/locks.mjs. Close-up detail from Blender (the rails of the Zeiger Plaza fence, T154).
     The Lower Office stretch is T179 (lower-office zone). */
  ...Object.entries({
    lake_west: 'Lake road rail fence (west of the booth)',
    lake_east: 'Lake road rail fence (east of the booth)',
    aframe_south: 'A-frame rail fence (main road)',
    aframe_north: 'Main road rail fence (north of the A-frame drive)',
    bungee_west: 'Bungee rail fence (road side, west)',
    bungee_east: 'Bungee rail fence (road side, by the courts)',
    srgirls_west: 'Sr Girls Hill rail fence (west side)',
    srgirls_east: 'Sr Girls Hill rail fence (east side)',
  }).map(([k, name]) => ({ type: 'fence', roadside: true, name, ...LINES[k], angleDeg: 0, color: 'wood.weathered', rails: 2, h: 1.1,
    gltf: { asset: 'roadside-fences', files: [0, 1, 2].map(l => `roadside-fences_lod${l}_${k}.opt.glb`), frame: 'world', lods: [0, 35, 90], eager: false, far: 260 } })),
];
