// dining: outdoor objects (built by model/kinds/<type>.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
/* Henry (Dec 23, LOCKED): "do not include any tables on the Ziegler plaza, the camp usually is not hosting an out door dining event, even it it's present
   in some pictures, you can share this as a hard rule, or make it a mode for the area to switch to "outdoor banquet mode"". Entries with a `mode` belong to
   an event and are left out of EXTRAS, so the default model never builds them (nothing to draw, bump into or replace with Blender furniture).
   MODE_EXTRAS always lists them (kind_checks.mjs builds them there). Test: open the viewer with ?mode=banquet. The viewer switch comes later (T176). */
const MODE = typeof location !== 'undefined' && location.search ? new URLSearchParams(location.search).get('mode') : null;
const ALL = [
  { type: 'flagpole', name: 'Flagpole (left)', map: [1389.95, 1540.46], height: 5.4, base: 0.15 },
  { type: 'flagpole', name: 'Flagpole (right)', map: [1392.74, 1539.44], height: 5.4, base: 0.15 },
  /* Photo p00617 (Oct 2026, T115d/T115f; camera solved on the Lower Office deck, rays.py): both poles ~5.4 m (left 5.4 with its finial in view,
     right ~5.2 with a blurred top), feet 2.97 m apart at the points above (was 8 m at 1390.6,1541.3 / 1393.8,1540.7); straight in the lawn, no
     concrete pad. Which flags fly (US, or the coloured ones in the photo) is a question for Henry: the flags are unchanged. */
  { type: 'noticeboard', name: 'Notice board (left, quad)', map: [1387.18, 1541.12], angleDeg: -9.5 },
  { type: 'noticeboard', name: 'Notice board (right, quad)', map: [1393.13, 1540.33], angleDeg: -9.5 },
  /* Photo p00617 (Oct 2026, T115f): two little roofed notice boards between the Senior Dining Hall porches and the flagpoles, the left one left of
     the left pole, the right one just behind/right of the right pole. Placed on their 2019 LiDAR roofs (ridges ~2.5 m at SDH-frame x -4.95 /
     +1.05, z ~7.4), facing the lawn like the building (-9.5 deg). */
  /* Photo p00617 (Oct 2026, T115f): a pale paved walk runs along the Senior Dining Hall front at the foot of the porch stairs, in front of the
     flagpoles (SDH frame z ~9.8, x -11..8, 1.2 m wide). Its width, its west end towards the Dining Hall and where it goes east (it bends towards
     the camera, i.e. the Lower Office) are guesses: OPEN. */
  /* Henry (Dec 16, T128, LOCKED): "there is not supposed to be a patio in front of the the senior dining hall at all, it is just a sidewalk and a
     grassy patch ... so its dirt, so remove it all". The 'Senior Dining Hall front walk' object (kinds/walk.js, on top of the paths.json patio)
     is gone: the one sidewalk is now the paths.json concrete walk 'Senior Dining Hall sidewalk (T128)' on this same line (p00617 + NAIP 2019/2022,
     tools/roads/sdh_no_patio_t128.py), from the Dining Hall's east porch to the quad diagonal walk. */
  { type: 'benches', style: 'plazarow', mode: 'banquet', name: 'Zeiger Plaza table rows', map: [1309.6, 1514.0], list: [[8.20, -2.60, 8, 0, 14.00], [8.20, -1.00, 8, 0, 14.00], [8.20, 0.50, 8, 0, 14.00], [8.20, 2.10, 8, 0, 14.00], [8.20, 3.60, 8, 0, 14.00], [-9.60, 0.40, 0, 0, 16.00], [-9.60, 2.00, 0, 0, 16.00], [-9.35, 3.50, 0, 0, 15.50], [-6.35, 5.10, 0, 0, 9.50], [-7.50, 6.70, 0, 0, 2.44, false]] },
  /* Henry (Nov 25, LOCKED): Zeiger Plaza is the lawn outside the Dining Hall overlooking the lake, with rows of benches. T115e, drone 360 s13
     (2025, solved camera, rays.py): two blocks either side of a ~3 m aisle at x ~1309: east block 5 rows x ~1311-1325 (rows at -8 deg),
     west block 4 rows x ~1292-1308 (the back one shorter) + one single table behind it; white folding-table tops with loose wooden benches
     on the south side. The s13 ground rays land 4-9 m too far south (rough pose; the 2019 LiDAR puts the stone wall and the shed further
     north), so the rows keep their s13 layout but are placed between the LiDAR wall and the LiDAR shed (y scaled 0.92 from fence->shed);
     ~2 m. Row ends, the west block's angle (0 deg here; rays gave +4..-12) and whether the tables stay out all summer are OPEN. */
  { type: 'fence', name: 'Zeiger Plaza rail fence (lake side)', map: [1319.9, 1507.4], color: 'wood.weathered', rails: 2, h: 1.1, lines: [[[-33.8, 14.8, 0.43], [-33.3, 10.2, 0.32], [-31.1, 5.4, -0.04], [-29.0, 3.8, -0.17], [-23.5, 2.1, -0.25], [-14.7, 1.0, -0.11], [-5.8, 0.4, -0.02], [0.0, 0.0, 0.00], [5.6, 0.7, 0.09], [8.3, 1.7, 0.03], [14.0, 3.5, -0.13], [16.7, 6.1, 0.18], [20.0, 8.3, 0.28], [25.2, 10.9, 0.11], [29.4, 12.2, -0.10]]],
    gltf: { asset: 'dining-plaza', files: ['dining-plaza_lod0_fence.opt.glb', 'dining-plaza_lod1_fence.opt.glb', 'dining-plaza_lod2_fence.opt.glb'], frame: 'world', lods: [0, 50, 110], eager: false, far: 260 } },
  /* Henry (Dec 23): "it would probably be good to prioritize the use of blender to update the models to be more realistic." T154: this fence, the stone wall,
     the tent and the planting along the kitchen are drawn from Blender files (assets/dining-plaza, sizes and sources in its spec.json). Lines, sizes, heights
     and post places are unchanged; the plain objects here stay as the fallback (?gltf=0). */
  /* Henry (Nov 25, LOCKED): a split-rail fence along the lake side of Zeiger Plaza. T115e: line from s13 ground rays (west part, this run;
     east part, T115 Blender rays) shows it just inside the stone wall: grey weathered posts with two rails, curving north at the west end
     towards the spruces and north-east at the east end towards the tent. Placed 2.2 m inside the LiDAR wall line (below) so it stands on
     the viewer's plaza level; dz = viewer ground (core_height.json) at each point above the map point. */
  { type: 'fence', stone: true, name: 'Zeiger Plaza dry-stone wall', map: [1320.0, 1505.2], h: 1.4, w: 1.6, out: 1, lines: [[[-36.0, 16.8, 1.28], [-35.5, 11.8, 1.03], [-33.0, 6.3, 0.11], [-30.0, 4.0, -0.30], [-24.0, 2.1, -0.42], [-15.0, 1.0, -0.36], [-6.0, 0.4, -0.10], [0.0, 0.0, 0.00], [6.0, 0.7, -0.12], [9.0, 1.8, 0.01], [15.0, 3.8, -0.20], [18.0, 6.6, 0.33], [21.0, 8.6, 0.48], [26.0, 11.1, 0.42], [30.0, 12.3, 0.63]]],
    gltf: { asset: 'dining-plaza', files: ['dining-plaza_lod0_wall.opt.glb', 'dining-plaza_lod1_wall.opt.glb', 'dining-plaza_lod2_wall.opt.glb'], frame: 'world', lods: [0, 55, 120], eager: false, far: 260 } },
  /* Drone 360 s13 (2025), T115e: a curved dry-stone retaining wall of big flat grey stones just outside (downhill of) the split-rail fence,
     the long-grass slope to the lake below it. Position from the 2019 LiDAR ground: a ~2 m step (plaza flat at ~446.6, the slope below)
     runs (1284,1522)-(1287,1511.5)-(1296,1507.3)-(1320,1505.2)-(1329,1507)-(1341,1513.8)-(1350,1517.5), fading east of x ~1344; the s13 rays
     put it 6-14 m further south (rough pose). The viewer terrain smooths the step over ~3-4 m: the stones stand 1.4 m over the ground at the
     line and step out downhill to cover the ramp. */
  { type: 'tent', name: 'Dining Hall tent', map: [1353.75, 1527.5], angleDeg: -10.1, len: 19, dep: 12, w: 20, d: 13, stripes: true,
    gltf: { asset: 'dining-plaza', files: ['dining-plaza_lod0_tent.opt.glb', 'dining-plaza_lod1_tent.opt.glb', 'dining-plaza_lod2_tent.opt.glb'], frame: 'world', lods: [0, 35, 90], eager: false, far: 260 } },   /* Henry Nov 16: frame tent south of the Dining Hall over a stone patio, white or red/white striped; NAIP 2010/2015 show a ~19 x 12 m red/white striped tent here, 2019 just the patio with red tables */
  { type: 'flowerbed', name: 'Dining Hall kitchen hedge', map: [1333.33, 1539.55], angleDeg: -10.1, rx: 3.6, rz: 0.65, h: 1.55, settle: false,
    gltf: { asset: 'dining-plaza', files: ['dining-plaza_lod0_kitchen.opt.glb', 'dining-plaza_lod1_kitchen.opt.glb', 'dining-plaza_lod2_kitchen.opt.glb'], frame: 'world', lods: [0, 40, 100], eager: false, far: 260 } },
  /* T154, drone 360 s13 (2025) + 360 s24 (summer, before 2025): a green hedge along the kitchen front between the shed and the blue spruce (hall frame x -23..-15.8,
     z 12.95). The Blender file also holds the small plants there: yellow ones left of the main stair and round the spruce, a green one right of the stair, the small
     pad at the stair foot, and the three kitchen pipes (over the plain ones of buildings.js `stacks`). Places +-0.5 m from the photo scale. */
  { type: 'woodstairs', name: 'Stairs from the road down to the Dining Hall', map: [1378.84, 1556.13], angleDeg: -100.1, len: 6.5, w: 1.6, dzTop: 0.66, dzBot: -1.13 },   /* Henry Nov 25 (road tour stop 12): a stairway from the road down the bank to the Dining Hall. Line follows the pin (SSW from the road); look is a guess */   /* T134c (Henry Nov 25 line kept; Henry Dec 17 "many missing stairs, or ones that are the wrong size, angle, or direction"; audit T134 #9): lift 0.3 dropped: the top step floated 0.33 m. kinds/woodstairs.js now cuts the flight into the bank on the viewer terrain; the bank is steep in the top half and nearly flat in the bottom half, so the lower treads are long (whether the real flight stops at the foot of the bank is a question for Henry). */
  /* Henry (Dec 19, T140 map note): "The stairs from the road to the dining hall are not lined up striaght" (and "i can see the inside if the
     dinning hall from here"): the flight ran SSW at bearing 208 and its foot ended at hall frame (20.7, -4.6), i.e. inside the east-section
     room, so walking down it put the camera through the wall. Now it runs square to the hall (bearing 190 down = the hall's cross axis, angleDeg
     -100.1) on the axis of the east-end porch's north stair (hall frame x 22.5), from the top of the bank at the road's edge (z -14.6, map 1379.4, 1559.3; flat from there to the road) down
     to the porch step (z -8.1). Henry's Nov 25 pin (1378, 1553.8) is 0.4 m off the new line, on the flight. No photo or 360 shows this stair (T134c
     search; road05 is a model 360): the exact width and step count are still guesses. Was map [1378.0, 1553.8], angleDeg -118, len 9.0. */
];
export const MODE_EXTRAS = ALL.filter(e => e.mode);
export const EXTRAS = ALL.filter(e => !e.mode || e.mode === MODE);
