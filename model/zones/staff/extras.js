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
  /* T187 (Dec 23): the camp bell on its stone base, on the lawn below the Upper Office. Ghost IMG_8276/8277/8278 (Oct 2 2026): the three camera
     places were solved together against the 2019 LiDAR (tennis light poles, court fence corner; fit within ~1.5 px of 1500), and the raw 2019 LiDAR
     has five returns on the stone cap at this very spot (467.24-467.42 m), so the place holds to ~0.2 m. The phone's own compass was ~75 degrees off.
     Black cast-iron bell (mouth ~65 cm) in a yoke, big four-spoke wheel on the east side, 1.31 m square base with flat cap stones 0.53 m up.
     Blender: assets/camp-bell; the boxes are the plain stand-in. */
  { type: 'solids', name: 'Camp bell', map: [1616.34, 1730.74], angleDeg: -5.8, gltf: { asset: 'camp-bell', files: ['camp-bell_lod0_bell.opt.glb', 'camp-bell_lod1_bell.opt.glb'], lods: [0, 14], eager: false, far: 90 },
    boxes: [[-0.6, 0.6, -0.6, 0.6, -0.3, 0.46, '#75797a'], [-0.655, 0.655, -0.655, 0.655, 0.46, 0.53, '#85827a'], [-0.35, 0.07, -0.05, 0.37, 0.7, 1.13, '#32353e'], [-0.485, -0.45, 0, 0.32, 0.53, 0.97, '#222328'], [0.25, 0.285, 0, 0.32, 0.53, 0.97, '#222328']] },
  /* T187: the low eight-sided wooden pit beside the bell (IMG_8276; NAIP 2019 and 2022 show its pale sand disc at the same place). Same boards, battens and cap as the
     Cabin 1 pit, 6.45 m across the flats, rim level at 467.0 m (measured on its four near corners). What it was used for is a question for Henry;
     the sand inside is taken from the aerials, its level is a guess. */
  { type: 'gaga', name: 'Wooden pit by the camp bell', map: [1601.89, 1729.11], angleDeg: -19.1, r: 3.45, h: 0.57, sink: 0.35, gltf: { asset: 'camp-bell', files: ['camp-bell_lod0_pit.opt.glb', 'camp-bell_lod1_pit.opt.glb'], lods: [0, 30], eager: false, far: 200 } },
  /* T067 (Dec 23). Henry (Dec 10, form Q4): "the left door is to media arts, which has 3 main rooms, first a square room holding video games and the like, then it leads to
     another small hallway shaped room, which is the email room, basically a table with 4 or so tables on it for kids to email their families, then to the left of that room
     is the radio/photography room. that room also has a closet or two". Q5: "a square room circled by couches/chairs. Then there is a door to the next room ... "the evening
     program office" ... even had a vending machine added. To the back right of that room is the true upper office, a smaller room that had like 3/4 desk areas ... in the back
     of the entire upper office there is a bathroom and one more lounge area". Walls, doors and ceiling: data/photo_overrides.json b008 interior.
     Photo 2550fcaef2 (Oct 2026): the video-game room's counter along the front and west wall, big brown table, V-cut benches, brown floor, dark window casings, ceiling lamp.
     GUESSES: all furniture in the other rooms (which pieces: Henry's words; how many, where, what colour: guessed). assets/upper-office-inside/spec.json is the source of
     every place; boxes = the same places as plain stand-ins. Loaded only within 40 m of the building. */
  { type: 'solids', name: 'Upper Office inside', map: [1617.05, 1757.56], angleDeg: -5.8, elev: 470.1, gltf: { asset: 'upper-office-inside', frame: 'world', lods: [0, 16], eager: false, far: 40, reach: 4, castShadow: false, receiveShadow: false },
    boxes: [
      [-6.02, -2.04, 8.64, 9.22, 0, 0.81, '#8c644e'], [-6.02, -5.66, 5, 8.64, 0, 0.81, '#8c644e'], [-3.95, -1.51, 6, 7.22, 0, 0.8, '#8c644e'], [-3.65, -1.85, 5.48, 5.76, 0, 0.42, '#8c644e'],
      [-3.65, -1.85, 7.48, 7.76, 0, 0.42, '#8c644e'], [-0.91, -0.21, -4.5, 0.9, 0, 0.74, '#96704a'], [-1.34, -0.9, -4.07, -3.63, 0, 0.84, '#3c3e44'], [-1.34, -0.9, -2.72, -2.28, 0, 0.84, '#3c3e44'],
      [-1.34, -0.9, -1.37, -0.93, 0, 0.84, '#3c3e44'], [-1.34, -0.9, -0.02, 0.42, 0, 0.84, '#3c3e44'], [-6.01, -5.31, -2.8, -1, 0, 0.74, '#96704a'], [-5.24, -4.8, -2.12, -1.68, 0, 0.84, '#3c3e44'],
      [-5.1, -3.1, -5.18, -4.48, 0, 0.74, '#96704a'], [5.12, 6, 4.35, 6.35, 0, 0.84, '#5c626c'], [5.12, 6, 6.5, 8.5, 0, 0.84, '#5c626c'], [1.9, 3.9, 8.32, 9.2, 0, 0.84, '#5c626c'],
      [2.35, 4.35, 3.4, 4.28, 0, 0.84, '#5c626c'], [0, 0.88, 4.83, 5.77, 0, 0.84, '#5c626c'], [0, 0.88, 6.12, 7.07, 0, 0.84, '#5c626c'], [5.22, 5.98, 2.09, 3.01, 0, 1.83, '#344a70'],
      [2.4, 4.4, 2.32, 3.2, 0, 0.84, '#5c626c'], [5.25, 6, -0.45, 1.15, 0, 0.74, '#96704a'], [4.8, 5.24, 0.13, 0.57, 0, 0.84, '#3c3e44'], [5.29, 5.99, -3, -1.5, 0, 0.75, '#96704a'],
      [5.29, 5.99, -5.1, -3.6, 0, 0.75, '#96704a'], [2.51, 3.21, -3.25, -1.75, 0, 0.75, '#96704a'], [2.51, 3.21, -5.1, -3.6, 0, 0.75, '#96704a'], [4.78, 5.22, -2.47, -2.03, 0, 0.84, '#3c3e44'],
      [4.78, 5.22, -4.57, -4.13, 0, 0.84, '#3c3e44'], [3.28, 3.72, -2.72, -2.28, 0, 0.84, '#3c3e44'], [3.28, 3.72, -4.57, -4.13, 0, 0.84, '#3c3e44'], [-5.5, -3.5, -9.24, -8.36, 0, 0.84, '#5c626c'],
      [-4.4, -2.4, -6.24, -5.36, 0, 0.84, '#5c626c'], [-5.99, -5.11, -7.38, -6.43, 0, 0.84, '#5c626c'], [0.75, 2.25, -9.23, -8.53, 0, 0.75, '#96704a'], [1.28, 1.72, -8.42, -7.98, 0, 0.84, '#3c3e44']] },
];
