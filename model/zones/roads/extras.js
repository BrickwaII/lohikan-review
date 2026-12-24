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
