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
];
