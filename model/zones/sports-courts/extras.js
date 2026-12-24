// sports-courts: outdoor objects (built by model/kinds/<type>.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
export const EXTRAS = [
  // ---- Sports Center zone (NAIP 2019 outlines; Ghost photos IMG p00653/p00428/p00301) ----
  { type: 'courts', name: 'Basketball courts', map: [1682.5, 1567.0], angleDeg: 0, w: 55, d: 30, n: 3, pad: 0.35, photo: true, fence: 'vinyl', gates: [[-27.2, -26.0], [26.0, 27.2]] },   /* Henry (Dec 10 area review, T056): real 360 s14 shows the court fence black vinyl-coated chain-link with black posts */   /* Henry (Dec 5, T040d): better ground textures everywhere. photo: green courts, terracotta keys/centre circle and surround from the 14 Basketball 360, lines measured in its top-down view (84 x 50 ft high-school court) */
    /* Henry (Dec 10, form Q12, T074): "i think the basketball court got pushed north ... too close to volleyball and needs to be moved south a bit, look at the raw google map data".
       The 2019 LiDAR (nDSM) shows the 3 m fence itself: north run y 1582.0, south run y 1552.0 (west x 1657.0, east x 1712.0), and the north backboards at y 1578.5;
       NAIP 2019/2022 show the terracotta surround ending at ~1582.5, a grass strip, the dirt road ~1585-1591 and the volleyball sand from ~1593. So the fence is 30 m
       deep (was 31) and centred at y 1567.0: moved 3.5 m south (was 1570.5; fence was 1555-1586), 10.5 m clear of the volleyball sand (was 6.5 m). The LiDAR also puts
       the court 2 m further EAST (centre x 1684.5; mid hoops at x 1684.5 / 1702) but that would pull the west fence off the bungee closet (LOCKED: against the
       fence, at the gazebo edge), so x is unchanged and asked. Gates (Henry "i think", s14 360 shows a gate frame with paired posts at the NW corner):
       1.2 m openings in the north fence 0.3 m in from the far west and far east corners. */
  { type: 'sandcourt', name: 'Volleyball (sand)', map: [1688.5, 1599.5], angleDeg: 0, w: 41, d: 14, nets: [0], pad: 0.4, photo: true },   /* sand extent from the 2019 aerial: x 1668-1709, y 1592.5-1606.5 (Henry: v5 made it run too long) */   // pad above the 0.25 m slope so the sand reads as one surface (Henry)   // Henry: one net
    /* Henry (Dec 23, T189): IMG_8261 (Oct 2026): low pale edging, almost level with the grass: kinds/sandcourt.js lays sand and edging on the real ground now (7 cm over it), so pad is not used any more; the net is a real mesh */
    /* Henry (Dec 5, T040d): better ground textures everywhere. photo: real sand grain (from the 27 Baseball 360 infield; no 360 shows the volleyball sand) in the same approved colour, so the gaga pits stay a touch darker */
  { type: 'gaga', name: 'Gaga court', map: [1660.5, 1600.5], angleDeg: 0, r: 3.6, h: 0.8 },   // Henry: octagonal gaga court at the end of the volleyball area (round feature in NAIP)
  { type: 'bungee', name: 'Bungee Trampoline', map: [1641.0, 1569.0], angleDeg: 0, h: 8, r: 4.2 },
  { type: 'pavilion', name: 'Bungee pavilion', map: [1649.6, 1555.6], angleDeg: 22.5, w: 8.1, d: 9.3, eave: 2.92, top: 5.12, octagon: true, r: 4.4, openSides: [2, 5], deckH: 0.18, rail: false },   /* Henry (v6): turned so a corner faces the bungee 360; the bench side toward the trampolines is open */
    /* Henry (Dec 17): "Correct on the bungee gazebo" (LOCKED), answering "is the deck just one step up, with benches round the edge and no top rail?"; 360 s29 (2013), T136:
       deck top 0.18 m above the grass (was 0.5), no top rail, free-standing plank benches on the closed sides (kinds/pavilion.js deckH / rail).
       eave 2.6 -> 2.92 and top 4.8 -> 5.12 keep the roof, fascia and cupola at the same height above the ground as before (only the deck moved down). */
  { type: 'closet', name: 'Bungee storage closet', map: [1654.53, 1557.2], angleDeg: 270, w: 1.1, d: 0.9, h: 2.2 },   /* v8 (Henry): right at the gazebo's edge between the basketball fence and the gazebo, door opening toward the gazebo */   /* Henry (29 Bungee 360): the brown storage closet by the fence */
  /* Henry (v8 redo, T007): "the closet should be touching the fence/wall of the basketball courts, the back of it should be perfectly parallel with the fence."
     The fence it backs onto is the courts' WEST fence: 'Basketball courts' map x 1682.5 - w/2 27.5 = x 1655.0, running due north-south (angleDeg 0) from y 1555 to 1586.
     angleDeg 270 turns the door (local +z) due west toward the gazebo and the back (local -z) due east, so the back is exactly parallel to that fence;
     map x 1654.53 + d/2 0.45 puts the back face at x 1654.98 (2 cm off the wire so the faces don't flicker). y 1557.2 sits it just north of the gazebo's
     east corner, ~0.5 m off the gazebo deck and clear of its roof edge, matching the real 29 Bungee 360 (closet against the fence, beside the gazebo). */
  /* Henry (Dec 23, T156/T156b): "it would probably be good to prioritize the use of blender to update the models to be more realistic": red camp benches the October 2026 photos show here and the
     model did not have (T185), the Blender bench of kinds/benches.js. [dx, dy, bearing the sitter looks toward].
     Ghost IMG_8258 (camera solved on the gazebo roof and the bungee mast of the 2019 LiDAR): one on the bungee lawn north-east of the mast, looking south-south-west at the
     bungee, back to the road; about +-1.5 m. */
  { type: 'benches', name: 'Red bench by the bungee', map: [1647.5, 1574.0], angleDeg: 0, list: [[0, 0, 205]] },
  /* Ghost IMG_8261 (camera solved on the Sports Center's west gable, the shed roof in the 2019 LiDAR and the court's corners): one north of the sand court, left of the little shed,
     and one on its south side by the net post, both looking onto the sand; about +-0.7 m north, +-1 m south (kept between the road's edge and the sand). */
  { type: 'benches', name: 'Red benches at the sand court', map: [1691.1, 1599.5], angleDeg: 0, list: [[2.0, 8.2, 180], [-2.0, -8.7, 0]] },
];
