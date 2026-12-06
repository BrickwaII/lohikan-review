# Textures (model/core/textures)

Every texture here comes from the camp's own photos or 360s. Henry (Dec 5 2026): "If possible improving the textures of
floors/ground/road/grass everywhere would be fantastic" (task T040). The `ground/` library was made in T040a; T040b-d apply it.

How the ground textures are made: `tools/textures/make_seamless.py` (recipes in `tools/textures/ground_recipes.json`; run
`python3 tools/textures/make_seamless.py recipe all` to rebuild). Sources are the top-down views under the 360s in
`/home/claude/wsdata/ground_ortho/sNN_near.jpg` (workspace-data branch): +-2.5 m around the camera foot, 1536 px. The light is
flattened, then the tile is grown by image quilting on a torus (blocks with minimum-error cuts), so it repeats with no seam and
no blend band. Pixels keep the source scale: 5 m / 1536 px = 3.26 mm/px if the camera was 1.8 m up, so a 1024 px tile is
about **3.3 m**. Camera heights vary (1.5-2.0 m), so tile sizes are good to about +-15% unless a known object was measured.
Crops: pixel boxes x0,y0,x1,y1 in `sNN_near.jpg`, all looked at: no people, feet, shadows, objects or the blurred patch under
the camera. Check sheet (3x3 tiling): `docs/realism/t040a_textures.jpg` (private repo only).

| texture | source (360 id, crop in sNN_near.jpg) | m per tile | size px | bytes | notes |
|---|---|---|---|---|---|
| dirt_road.jpg | camp photo of the road south of the pool (Nov 25 2026; "parade photo" in roads/NOTES.md) | ~3.5 | 512 | 74117 | Henry Nov 25: dirt roads keep this look. Not changed by T040a. |
| roof_shingle.jpg | 2025 Dining Hall drone frame (tools/textures/make_roof_shingle.py) | 4 | 512 | 63169 | roofs, not ground |
| ground/grass_lawn.jpg | s17 (Lower Office lawn), 0,920,1536,1536 | 3.3 | 1024 | 349063 | mowed lawn, late-afternoon light; colour drift flattened; white specks clipped |
| ground/grass_field.jpg | s38 (field), 4 boxes round the camera: 0,0,1536,440 / 0,1100,1536,1536 / 0,440,470,1100 / 1070,440,1536,1100 | 3.3 | 1024 | 271950 | lusher, longer field grass. A few block edges show at 1:1 where neighbouring blocks have different blur directions; fine from walk height |
| ground/grass_worn.jpg | s15 (ropes course), 600,0,1536,620 / 0,420,370,1000 / 820,880,1150,1200 | 3.3 | 1024 | 400249 | worn grass and bare dirt mix (small 0.3 m blocks so grass/dirt patches stay small) |
| ground/gravel.jpg (+ gravel_n.jpg normal, 559922 B) | s09 (gravel road by the tennis courts), 0,330,650,900 | 3.3 | 1024 | 407383 | sunlit gravel close to the camera (sharpest part) |
| ground/asphalt.jpg | grain: s09 gravel 0,900,1100,1536, desaturated and softened; colour: neutral grey 128,127,123 (s17's paved road reads 145,157,189 in evening shade, blue cast removed) | 3.3 | 1024 | 127663 | No 360 shows asphalt sharply (s17's road is 6-8 m away and smeared). Composite: real camp aggregate, grey set by hand. No repair patches yet (OPEN). |
| ground/concrete.jpg | s22 (pool deck), 230,230,480,1000 / 1040,230,1340,1000 | 3.3 | 1024 | 56788 | pool deck colour (tan, as in the 360). Expansion joints (~3.8 m apart in s22) left out: draw them in the model. For grey sidewalks re-run with `--mean` |
| ground/sand_beach.jpg | s27 (baseball infield), 4 boxes round the camera: 0,0,1536,600 / 0,940,1536,1536 / 0,600,620,940 / 920,600,1536,940 | 2.9 | 1024 | 100834 | grain from the infield; colour set to the viewer's current sand (214,196,156) because no 360 or clear photo shows the beach (OPEN). Scale from the pitcher's rubber (0.61 m) in s27 |
| ground/sand_infield.jpg | s27, same boxes | 2.9 | 1024 | 91191 | real infield colour, for T040d (baseball) |
| ground/forest_floor.jpg (+ forest_floor_n.jpg normal, 585254 B) | s16 (ropes course in the trees), 420,260,1050,480 / 380,900,1300,1420 | 3.3 | 1024 | 436563 | soil, leaves and twigs; sun flecks flattened (some soft light patches remain) |

Total of the new `ground/` files: 3,386,860 bytes (11 files incl. 2 normal maps), under the 8 MB phone budget.
Normal maps are OpenGL/three.js convention (+Y up), made from brightness; use a low `normalScale` (~0.5).
The tiles have flat light and no strong gradients, so they suit two-scale blending / stochastic tiling (T040b-c).

## Indoor floors (`floors/`, T040e, Dec 5 2026)

One texture per room, made from the floor right under that room's 360 (`/home/claude/wsdata/ground_ortho/sNN_near.jpg`,
+-2.5 m, 1536 px, ~3.26 mm/px at 1.8 m camera height). Plain floors: `tools/textures/make_seamless.py` recipes in
`tools/textures/floors_recipes.json` (`recipe all --recipes tools/textures/floors_recipes.json --out-dir model/core/textures/floors`).
Tile floors: `tools/textures/make_tile_floor.py recipe all` (real tiles cut at their joints and re-laid as an 8 x 8 mosaic, so the
grid repeats with no seam). Wired through `FLOOR_TEX` / `floorPlane()` in `core/materials.js`: buildings take
`interior.floorTex` / `interior.floorAreas` (core/building.js), the riding ring takes `floorTex` on its extras entry.
Every crop was looked at: no people, feet, shadows, furniture, mats, floor stickers, window glare or the camera patch.

| texture | source (360 id, crop in sNN_near.jpg) | m per tile | size px | bytes | used on | notes |
|---|---|---|---|---|---|---|
| floors/barn_ring_sand.jpg | s11 (indoor riding ring), 0,880,1536,1536 | 3.3 | 1024 | 338644 | equestrian indoor ring (kinds/arena.js) | hoof-printed sand/dirt; no block rotation (keeps the light direction of the relief) |
| floors/artcenter_concrete.jpg | s12 (Arts & Crafts), 0,1180,1536,1500 | 3.3 | 512 | 28304 | Art Center building floor (A&C + woodshop) | plain concrete, sources at half scale; paint splatters and the floor drain left out; colour = whole floor average (143,121,90). Control joints (~5.6 m apart in the 360) not drawn |
| floors/pottery_floor.jpg | s30 (Pottery), 120,0,1536,480 / 920,520,1536,980 | 3.3 | 512 | 44893 | Pottery (floorAreas, x 22.3..33.1) | clay-dusted concrete, pinkish as in the 360. Faint scored lines ~1.6 m apart left out (OPEN) |
| floors/rechall_vct.jpg | s18 (Rec Hall), 53 real tiles from cols 361..1471 x rows 510..1022 (camera patch + a 2-tile orange repair excluded) | 2.44 (8 x 8 tiles of 12 in) | 1024 | 114182 | Rec Hall floor | scale from the 12 in tile grid (the ortho reads them as ~0.28 m). Stage light makes the 360 orange, so the colour is toned to the model's floor colour #ddd2c2 (Henry: "white floor") |
| floors/dance_wood.jpg | s19 (dance studio), 780,900,1536,1536 (right of the floor seam, below the floor dots) | 3.3 | 1024 | 141350 | dance studio (sports-center/dance-studio.js) | narrow staggered strip planks; boards run toward the mirror as in the 360. The other half of the room (left of the seam in the 360) has wider wood-print planks: not used (question for Henry) |

| floors/band_carpet.jpg | s21 (Rec Hall rock band room), 785,190,990,470 (between the drum kit, cables and mic stand) | 1.67 | 512 | 20541 | band room (floorAreas, x 13.1..19.2, z -2.9..2.9; placeholder layout) | plain carpet; colour as in the top-down image (201,182,143), the 360 itself looks peachier |

Total of the new `floors/` files: 687,914 bytes (6 files).
