// sports-courts: outdoor objects (built by model/kinds/<type>.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
export const EXTRAS = [
  // ---- Sports Center zone (NAIP 2019 outlines; Ghost photos IMG p00653/p00428/p00301) ----
  { type: 'courts', name: 'Basketball courts', map: [1682.5, 1570.5], angleDeg: 0, w: 55, d: 31, n: 3, pad: 0.35, photo: true, fence: 'vinyl' },   /* Henry (Dec 10 area review, T056): real 360 s14 shows the court fence black vinyl-coated chain-link with black posts */   /* Henry (Dec 5, T040d): better ground textures everywhere. photo: green courts, terracotta keys/centre circle and surround from the 14 Basketball 360, lines measured in its top-down view (84 x 50 ft high-school court) */
  { type: 'sandcourt', name: 'Volleyball (sand)', map: [1688.5, 1599.5], angleDeg: 0, w: 41, d: 14, nets: [0], pad: 0.4, photo: true },   /* sand extent from the 2019 aerial: x 1668-1709, y 1592.5-1606.5 (Henry: v5 made it run too long) */   // pad above the 0.25 m slope so the sand reads as one surface (Henry)   // Henry: one net
    /* Henry (Dec 5, T040d): better ground textures everywhere. photo: real sand grain (from the 27 Baseball 360 infield; no 360 shows the volleyball sand) in the same approved colour, so the gaga pits stay a touch darker */
  { type: 'gaga', name: 'Gaga court', map: [1660.5, 1600.5], angleDeg: 0, r: 3.6, h: 0.8 },   // Henry: octagonal gaga court at the end of the volleyball area (round feature in NAIP)
  { type: 'bungee', name: 'Bungee Trampoline', map: [1641.0, 1569.0], angleDeg: 0, h: 8, r: 4.2 },
  { type: 'pavilion', name: 'Bungee pavilion', map: [1649.6, 1555.6], angleDeg: 22.5, w: 8.1, d: 9.3, eave: 2.6, top: 4.8, octagon: true, r: 4.4, openSides: [2, 5] },   /* Henry (v6): turned so a corner faces the bungee 360; the bench side toward the trampolines is open */
  { type: 'closet', name: 'Bungee storage closet', map: [1654.53, 1557.2], angleDeg: 270, w: 1.1, d: 0.9, h: 2.2 },   /* v8 (Henry): right at the gazebo's edge between the basketball fence and the gazebo, door opening toward the gazebo */   /* Henry (29 Bungee 360): the brown storage closet by the fence */
  /* Henry (v8 redo, T007): "the closet should be touching the fence/wall of the basketball courts, the back of it should be perfectly parallel with the fence."
     The fence it backs onto is the courts' WEST fence: 'Basketball courts' map x 1682.5 - w/2 27.5 = x 1655.0, running due north-south (angleDeg 0) from y 1555 to 1586.
     angleDeg 270 turns the door (local +z) due west toward the gazebo and the back (local -z) due east, so the back is exactly parallel to that fence;
     map x 1654.53 + d/2 0.45 puts the back face at x 1654.98 (2 cm off the wire so the faces don't flicker). y 1557.2 sits it just north of the gazebo's
     east corner, ~0.5 m off the gazebo deck and clear of its roof edge, matching the real 29 Bungee 360 (closet against the fence, beside the gazebo). */
];
