// staff: outdoor objects (EXTRAS, built by model/kinds/<type>.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
export const EXTRAS = [
  /* T115b (Dec 15): real 360 s31 shows two dark wooden benches with backs against the Infirmary's ground-floor front wall, one just west of
     the centre door and one west of the left flower bed, both facing the lawn (south). Places along the wall are estimates from the 360. */
  /* Henry (Dec 19, map note near the Infirmary): "make the benches line up with the wwall of the building, they should be parallel".
     The wall runs WNW-ESE (building angleDeg -11.3; the T111i curb behind it rises ~11.9 deg going west), so its front faces bearing
     180 + 11.3 = 191.3; the old facing 168.7 had the sign the wrong way and turned both benches ~22.6 deg off the wall. Places unchanged. */
  { type: 'benches', style: 'plank', name: 'Infirmary front benches', map: [1450.30, 1530.67], angleDeg: 0,
    list: [[0, 0, 191.3], [-6.08, 1.22, 191.3]] },
  /* T115j (Dec 16; Henry Dec 12: "i want it to look like you are walking through the real camp"): real 360 s31 (pose T115i) shows two round
     beds either side of the centre door, stone-edged, on the concrete between the wall and the front walk, dense perennials topped with
     white daisies. Measured from s31 in the Infirmary frame (kit x along the wall, z out from it; ground-floor wall at z 5.1): west bed
     x -6.3..-1.35, front stones z ~8.4 (at the walk), in front of the bench by the door; east bed x 0.2..5.5 from the wall's planting to the
     walk (z ~5.45..8.55). Plant tops ~1.15 / ~1.35 m over the ground (silhouette in s31). Back edges and plant kinds are guesses. */
  /* Henry (Dec 19, map note near the Infirmary): "remove the white/snow from the bushes": the white daisy dots on top read as snow, so the
     beds are plain green now (kinds/flowerbed.js: no flowers unless an entry asks for them). */
  { type: 'flowerbed', name: 'Infirmary flower bed (west of the door)', map: [1447.99, 1529.35], angleDeg: -11.3, rx: 2.5, rz: 1.15, h: 1.15 },
  { type: 'flowerbed', name: 'Infirmary flower bed (east of the door)', map: [1454.58, 1528.39], angleDeg: -11.3, rx: 2.65, rz: 1.55, h: 1.35 },
  /* T172 (Dec 23; Henry Dec 23: "The upper office/condo buildings seem very off still and need a lot of support"): ground details on the Condo's EAST
     side, measured from Ghost IMG_8274/8275 (Oct 2026; camera poses solved against the 2019 LiDAR) and the LiDAR ground: the flagstone patio in
     front of the Cooler's green doors (467.65 m), the dry-stone walls that hold the bank on both sides of it, and the stone steps up the hill
     toward the rear deck and the upper fields. Wall heights 0.75 / 1.15 m from the LiDAR step (468.4 / 468.9 m on top). */
  { type: 'walk', name: 'The Cooler patio flagstones', map: [1644.33, 1746.7], angleDeg: 0, w: 0.93, h: 0.05, lines: [[[-2.52, 2.31], [3.21, 0.7]],[[-2.78, 1.4], [2.95, -0.21]],[[-3.03, 0.49], [2.69, -1.12]],[[-0.26, -1.28], [2.44, -2.04]],[[-0.51, -2.2], [2.18, -2.95]],[[-0.77, -3.11], [1.92, -3.87]]] },
  { type: 'fence', stone: true, name: 'The Cooler patio wall (road side)', map: [1644.33, 1746.7], h: 0.75, w: 0.7, out: 1, lines: [[[-1.36, -4.09, 0], [-0.97, -2.33, 0], [-1.15, -1.13, 0], [-2.84, -0.5, 0]]] },
  { type: 'fence', stone: true, name: 'The Cooler patio wall (hill side)', map: [1644.33, 1746.7], h: 1.15, w: 0.9, out: 1, lines: [[[-1.92, 2.77, 0.05], [-0.51, 2.27, 0], [1.19, 1.64, 0], [2.57, 1.77, 0.1]]] },
  { type: 'steps', name: 'Hill steps beside the Cooler', map: [1648.20, 1749.56], angleDeg: -91.7, len: 3.9, w: 1.7, drop: 1.2 },
  /* T172, 360 s23 + tour aerial 01: a pale concrete strip along the west side and the front left of the Upper Office. */
  { type: 'walk', name: 'Upper Office concrete walk', map: [1610.66, 1747.66], angleDeg: 0, w: 1.0, h: 0.06, lines: [[[-1.4, 10.9], [-2.47, 0.35], [-2.13, -0.19], [3.45, -0.75]], [[-1.54, 0.66], [1.35, 0.37]]] },
  /* T172, 360 s23 (pose solved, positions +-0.5 m) + tour aerial 01: three red benches on the lawn below the Condo, looking at the tennis courts. */
  { type: 'benches', name: 'Condo lawn benches', map: [1629.2, 1731.4], angleDeg: 0, list: [[-2.7, 0.4, 180], [0, 0, 180], [2.8, -0.2, 180]] },
];
