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
| ground/grass_rough.jpg (T046) | s20 (unmown field), 0,0,1536,440 / 1000,440,1536,1100 / 0,440,440,1000 / 0,1100,1536,1536 (lens-flare spot at x 470-530, y 480-620 and the camera patch left out) | 3.3 | 1024 | 422313 | Henry Dec 6: "The rest will get taller." Taller rough summer grass for the unmown 'field' class of the land-cover mask (replaces grass_field there): long laid-over blades, clover, dry tan bits. Toned to 110,121,47 (lawn 98,127,49), contrast 1.25, clip-sigma 2.5, `--grass-chroma 6` (new option: toning to a grass mean turned the white clover flowers lilac; bluish specks take the colour around them). Near the walker the viewer also draws grass blades on this class (terrain block, `Henry (Dec 6, T046)`). |
| ground/grass_worn.jpg | s15 (ropes course), 600,0,1536,620 / 0,420,370,1000 / 820,880,1150,1200 | 3.3 | 1024 | 400249 | worn grass and bare dirt mix (small 0.3 m blocks so grass/dirt patches stay small) |
| ground/gravel.jpg (+ gravel_n.jpg normal, 559922 B) | s09 (gravel road by the tennis courts), 0,330,650,900 | 3.3 | 1024 | 407383 | sunlit gravel close to the camera (sharpest part) |
| ground/asphalt.jpg | grain: s09 gravel 0,900,1100,1536, desaturated and softened; colour: neutral grey 128,127,123 (s17's paved road reads 145,157,189 in evening shade, blue cast removed) | 3.3 | 1024 | 127663 | No 360 shows asphalt sharply (s17's road is 6-8 m away and smeared). Composite: real camp aggregate, grey set by hand. No repair patches yet (OPEN). |
| ground/concrete.jpg | s22 (pool deck), 230,230,480,1000 / 1040,230,1340,1000 | 3.3 | 1024 | 56788 | pool deck colour (tan, as in the 360). Expansion joints (~3.8 m apart in s22) left out: draw them in the model. For grey sidewalks re-run with `--mean` |
| ground/concrete_walk.jpg (T115j, Dec 16) | ground/concrete.jpg (s22 grain), toned: every pixel shifted by (target - mean), mean 181,152,114 -> 211,190,157 | 3.3 | 1024 | 70236 | sidewalks/patios ('concrete' in paths.json). 360 s31: the Infirmary walk is ~2.3x the lawn's brightness (R) and clearly paler than the worn dirt beside it; with the pool-deck tan it rendered as dark as the model's dirt roads (render walk/lawn 1.7x). Colour shift by eye, saw-cut joints not drawn |
| ground/sand_beach.jpg | s27 (baseball infield), 4 boxes round the camera: 0,0,1536,600 / 0,940,1536,1536 / 0,600,620,940 / 920,600,1536,940 | 2.9 | 1024 | 100834 | grain from the infield; colour set to the viewer's current sand (214,196,156) because no 360 or clear photo shows the beach (OPEN). Scale from the pitcher's rubber (0.61 m) in s27 |
| ground/sand_infield.jpg | s27, same boxes | 2.9 | 1024 | 91191 | real infield colour, for T040d (baseball) |
| ground/forest_floor.jpg (+ forest_floor_n.jpg normal, 585254 B) | s16 (ropes course in the trees), 420,260,1050,480 / 380,900,1300,1420 | 3.3 | 1024 | 436563 | soil, leaves and twigs; sun flecks flattened (some soft light patches remain) |
| ground/forest_floor.jpg since T111h (Dec 23) | s16 leaf litter + s15 low green plants (recipes woods_litter, woods_green), mixed by tools/textures/make_woods_floor.py | 3.3 | 1024 | 428831 | replaces the soil version above: the real woods floor (360s s15 / s16) is about half green. forest_floor_n.jpg is still the old one and still unused |

Total of the new `ground/` files: 3,386,860 bytes (11 files incl. 2 normal maps), under the 8 MB phone budget.
### Land-cover mask (T040c, Dec 5 2026)

T111h (Dec 23): core only, the land classes now run to the lake shore and 3 m under the water, `landcover_core_str.png` B = distance to the shore
(0 = 6 m inland, 255 = 2 m out; the viewer draws the bare waterline strip from it), and the outer 3.5 m of the real woods are rough grass (brush).

`ground/landcover_core.png` (1024 x 990 px RGB, ~1.46 m/px over the core drape, 253,354 B) + `ground/landcover_core_str.png`
(512 x 495 grey, 41,122 B), and `ground/landcover_outer.png` (256 x 256 RGB, ~12.6 m/px over the outer aerial, 65,962 B) +
`ground/landcover_outer_str.png` (128 x 128 grey, 7,284 B), made by `tools/textures/landcover_mask.py` from the draped 2019 aerial
(core_2019.jpg / aerial_2019.jpg, so they line up with what reviewers see), the LiDAR trees (trees.json crowns -> canopy cover),
lake.json and the LiDAR building footprints (buildings_reg_meta.json). Classes: lawn (grass_lawn: open grass within ~22 m of a
building) / field (grass_field: open grass further away) / worn (grass_worn: tan/brown bare ground; also a little on grey ground) /
forest floor (forest_floor: canopy cover, lumpy dark aerial texture). All images are opaque (no alpha: Safari/iOS keeps images
premultiplied, so data under alpha 0 would be lost): RGB = share of lawn / field / worn in 1/31 steps, forest floor = 1 - (R+G+B);
the `_str` grey image = how much photo at all (0 = plain aerial: water, pavement, roofs). The viewer filters them linearly and reads
only the 2 strongest classes per pixel (terrain block in index.*.html, "Henry (Dec 5, T040c)"). Rebuild:
`python3 tools/textures/landcover_mask.py [MODEL_DIR] [OUT_DIR] --debug /tmp/dbg` (classes_core.png in the debug folder is a colour
picture of the classes: yellow lawn, green field, brown worn, dark green forest, blue = aerial only).

T043 (Dec 6 2026, Henry: "Under trees is usually grass." / "Correct grass near buildings cabins is usually mowed short, or fields, or the hill
below the lower office to the lake. The rest will get taller."): lawn = mown (near buildings ~22 m, ~30 m round cabins with the gaps between
cabins filled, the paths.json fields and lawns + the zones' courts / pool / ball field, the Lower Office hill polygon LO_HILL), field = the
taller rough grass everywhere else open; LiDAR canopy within ~25 m of a building (3-10 m for a building alone in thick woods, 6 m round fields
and the hill) is grass, forest floor only beyond ~38 m. The `_str` images are RGB now (R = strength as before, G = grass under camp trees,
B = 0). Model positions come from model/zones (node) + paths.json. Sizes after T043: landcover_core.png 250,435 B, _str 78,074 B;
landcover_outer.png 66,079 B, _str 10,638 B.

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

### T040f additions (Dec 6 2026): rooms whose 360 gave no T040e floor

Same tool and recipe file (`floors_recipes.json`). These floors are plain paint, so two new `make_seamless.py` options keep only the
360's brightness detail and smooth its colour (the 360 JPEG colour blotches made a patchwork): `--flat-final-chroma` and
`--chroma-blur 40`; `--clip-sigma` removes single paint chips. Sources are small (a few aisles / one strip), so they are used at half
scale (512 px, ~6.5 mm/px, ~3.3 m per repeat). Crops looked at: no people, feet, beds, bags, toys, shadows or the camera patch.
Archive photo thumbs (384 px) are too small for floor textures; they were only used to check colour (cabins).

| texture | source (360 id, crop in sNN_near.jpg) | m per tile | size px | bytes | used on | notes |
|---|---|---|---|---|---|---|
| floors/cabin_paint.jpg | s28 (a cabin, number unknown), 600,0,810,420 / 590,1050,940,1330 / 1050,560,1400,690 (aisles between bunks) | 3.3 | 512 | 13254 | every generated cabin interior (tools/gen_cabins.py floorTex) | yellow painted floor. Mean colour 200,150,72: between the 360 (208,148,56, warm light) and photos 090f8547b3 (2010) / 30e8f9d786 (2012), which show painted boards in a paler tan (OPEN) |
| floors/cooking_floor.jpg | s32 (Cooking), 0,340,460,520 / 1100,360,1536,490 (strip between the wall and the counter) | 3.3 | 512 | 12064 | Cooking (data/photo_overrides.json b015; shows after gen_generic.py is re-run) | olive-tan painted concrete, colour = the 360's floor average 122,102,60; soft source (the 360 is blurry there) |

New bytes: 25,318 (2 files). Not done (no usable source): gymnastics (s34: mats cover the floor), dining hall (no interior in the model; s13 is a drone shot).

## Sports surfaces (T040d, Dec 5 2026)

Made with `tools/textures/make_seamless.py` from `tools/textures/sports_recipes.json`
(`python3 tools/textures/make_seamless.py recipe all --recipes tools/textures/sports_recipes.json`), sources
`/home/claude/wsdata/ground_ortho/sNN_near.jpg`. Every crop was looked at: no people, shadows, lines, nets or the camera patch.
Wired through `GROUND_TEX` / `groundMaterial()` / `paintedTexture()` in `core/materials.js`: the courts are drawn on a canvas with the
photo grain as the paint and the lines at their measured positions (kinds/tenniscourts.js, kinds/courts.js, entries with `photo: true`).
Scales come from court markings in the same image (not from the camera height): tennis 8.1 mm/px from the 1.37 m doubles alley (the s23
camera was ~4 m up), basketball 3.55 mm/px from the 6 ft centre-circle radius.

| texture | source (360 id, crop in sNN_near.jpg) | m per tile | size px | bytes | used on | notes |
|---|---|---|---|---|---|---|
| ground/tennis_blue.jpg | s23 (tennis), 0,0,395,710 / 0,755,415,1405 (inside a front court) | 8.3 | 1024 | 85319 | tennis courts (blue play areas) | the 360's hue, toned to mean 22,78,112 (the 360 reads 15,55,78 in dim evening light; brightened ~1.45x to the model's old court brightness) |
| ground/tennis_green.jpg | s23, 620,0,880,600 / 650,920,930,1400 (green strip between two courts) | 8.3 | 1024 | 72457 | tennis surround | toned to mean 66,85,61 (360: 45,58,42), same ~1.45x |
| ground/court_green.jpg | s14 (basketball), 0,0,1536,230 / 0,1310,1536,1536 / 0,240,220,740 / 1300,240,1536,740 | 3.6 | 1024 | 78467 | basketball courts (green) | colour as in the 360 (bright midday) |
| ground/court_red.jpg | s14, 500,380,1030,610 / 500,930,1030,1160 (inside the centre circle) | 1.8 | 512 | 23442 | basketball keys, centre circle, surround | colour as in the 360; after quilting, a one-off high-pass (subtract a 24 px wrap-around blur of the colour) removed blocky colour patches |
| ground/sand_volley.jpg | s27 grain (same area as sand_infield, the chalk line at the centre left out) | 2.9 | 1024 | 108579 | volleyball sand | toned to the approved volleyball colour 227,211,176 (no 360 or close photo shows the volleyball sand: OPEN). The gaga pits keep their darker plain colour |
| ground/sand_volley.jpg (T043, replaces the row above) | s11 (indoor riding ring), 4 boxes round the camera: 0,0,1536,600 / 0,940,1536,1536 / 0,600,600,940 / 940,600,1536,940 (recipe in tools/textures/sports_recipes.json) | 3.3 | 1024 | 300295 | volleyball sand | Henry Dec 6: "Volley ball sand is closer to beach sand, lighter than the baseball field": loose kicked-up sand grain (real camp sand), contrast 0.45, toned to light beach sand 229,215,182. Gaga pits unchanged |
| ground/sand_infield.jpg | (T040a) | 2.9 | | | baseball infield, home circle, mound | |
| ground/concrete.jpg | (T040a) | 3.3 | | | pool decks; on the two long decks drawn on a 3.6 m canvas with a 2 cm saw-cut joint (grain 9% larger there) | joints from s22: across the south deck ~3.6 m apart (3.2-3.9 m depending on camera height) |

New bytes: 368,264 (5 files). Runtime canvases: one 2048 x 945 tennis court (shared by all 11 courts), one 1024 x 1720 basketball court (shared by the 3 courts), one 1024 x 1024 pool deck.
