// equestrian: outdoor objects (built by model/kinds/<type>.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
export const EXTRAS = [
  { type: 'arena', name: 'Equestrian indoor ring (open sides)', map: [2025.55, 1930.72], angleDeg: -115.7, x0: -38.0, x1: 20.5, hw: 12.25, eave: 6.0, rise: 2.6, w: 77, d: 25, endDoor: { w: 3.0, h: 3.4, z: 0, aisle: 17.65, aisleY: -0.03, farDoor: { w: 3.7, h: 4.5 }, aisleFloorTex: 'barn_ring_sand' }, floorTex: 'barn_ring_sand' },   /* 11 Equestrian Barn 360: open-sided ring; stall barn (b002 body) at the SW end */
    /* T134a (Dec 17; Henry Dec 17: "porches that are elevated too high"; 360 s11 2013: the stall-barn aisle opens onto the ring at the same level): the stall barn (gen_b002) now keeps its 0.15 m floor (terrainCut, data/photo_overrides.json b002) instead of the viewer's 0.39 m lift; aisleY -0.03 (the ring centre's ground is 0.22 m over the barn's groundZ) puts the aisle floor seen through the end door on that floor. */
    /* Henry (Dec 5, T040e): floor from 360 s11 (the ring's hoof-printed sand/dirt, top-down under the camera, ~3.3 m per repeat) */
    /* Henry (Dec 10, form Q10, T071): he guessed the barn floor was concrete; the stall-barn photos (7ed6533ca0 2004, 510c021334 2016) show packed dirt with straw, so the aisle seen through the end door gets the same dirt (endDoor.aisleFloorTex). The rest of the stall barn floor (generated gen_b002) gets floorFinish 'dirt' at the next tools/gen_generic.py run. */
  /* Henry (v8 redo, T005): "the door opening should be dead center" -> endDoor z 0 (was 2.5); aisle = stall-barn length (b002 body x 20.5..38.15) so you can see through the door */
  /* Photo 7801cc6a01 (2019) / 1297045581 (2015) / Henry LOCKED (SW end door OPEN, wall to the ground), T025: farDoor = the open door on the OUTSIDE of the SW (EQUESTRIAN CENTER) gable,
     centred under the sign, ~3.5 x 3.3 m (scaled from the 23.7 m gable width in 7801cc6a01). What is seen through it (aisle + loft vs open braced framing) is still the T005 guess. */
  { type: 'signboard', name: 'Equestrian Center sign', map: [2008.81, 1895.94], angleDeg: -25.7, text: 'EQUESTRIAN CENTER', y: 6.585, w: 15.6, h: 1.75,
    gltf: { asset: 'barn-front', lods: [0, 26, 75], reach: 20, far: 450 } },   /* 04 Equestrian Aerial 360: white-lettered sign high on the SW gable of the stall barn */
  /* Photo 7801cc6a01 (2019) / 1297045581 (2015), T025: the sign is much bigger than first guessed: ~60% of the gable width (~14.5 m x 1.9 m), centred over the door,
     its bottom ~1.2 m above the door top and its top level with the eaves (was 7.5 x 1.0 m at 8.4 m). */
  /* Henry (Dec 23): "it would probably be good to prioritize the use of blender to update the models to be more realistic." T158: assets/barn-front (Blender) dresses the whole
     SW gable in this entry's frame: cut-out letters and horse head in a frame, white rake boards, siding seams, grey door posts, two tube gates standing open, four red benches,
     peg racks, DANGER board and lesson cards. The plain sign board stays as the stand-in until the file loads.
     Measured again from the 2013 aerial 360 (35.2 px/m on the 23.7 m LiDAR gable), 360 s11 (door seen at 41 m) and 1297045581 (against the gate): the door is ~3.7 m wide x 4.5 m
     high (was 3.5 x 3.3), the sign 15.6 x 1.75 m with its middle 6.7 m over the barn's base (was 14.5 x 1.9 m at 5.7 m). */
  { type: 'fence', name: 'Equestrian outdoor rings fence', map: [1992.5, 1860.0], angleDeg: 0, lines: [[[-23.0, 45.5], [13.75, 27.5], [-11.25, -27.0], [-50.0, -9.5], [-23.0, 45.5]], [[13.75, 27.5], [50.0, 12.0], [25.0, -43.75], [-11.25, -27.0]]], color: '#f4f4f0', rails: 3 },   /* two white 3-rail fenced paddocks SW of the barn, traced from NAIP 2019 and seen in the 04 Equestrian Aerial 360 */
];
