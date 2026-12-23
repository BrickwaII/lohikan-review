// rec-hall: objects from Blender files (T153). See ./NOTES.md before changing anything here.
export const EXTRAS = [
  /* Henry (Dec 23): "it would probably be good to prioritize the use of blender to update the models to be more realistic." T153: the measured inside
     detail of the hall (assets/rec-hall-gear/rec_hall_gear.py, sizes in its spec.json from the 360s s18 and s21, T113): draped valance and navy legs,
     stage pipe, bleacher frames and braces, end-wall steel and fan, high-bay lamps, front-of-house pipe, green heater, X cables, contact shadows on
     floor and ceiling, music-studio foam. It dresses the plain blocks in buildings.js, which stay as the fallback (?gltf=0 shows only them).
     The file is in viewer world coordinates; map is only the point the detail levels are measured from (the middle of the main hall). standIn: the Node checks
     need an object with a size; a 1 m curb piece hidden under the hall floor (the real fallback is the plain blocks in buildings.js). */
  { type: 'gltf', name: 'Rec Hall inside detail', map: [1490.4, 1646.4], angleDeg: 0, asset: 'rec-hall-gear', frame: 'world', settle: false, lods: [0, 30, 70], eager: false, far: 160, castShadow: false,
    standIn: { type: 'curb', h: 0.05, lines: [[[-0.5, 0], [0.5, 0]]] } },
];
