// entrance: outdoor objects (built by model/kinds/<type>.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
export const EXTRAS = [
  // Lower field (Henry: pretty much just the soccer goals). Field extent from NAIP; goal positions are estimates.
  // { type: 'entrance', name: 'Camp entrance sign + security gate', map: [1355.0, 1283.5], angleDeg: 0, roadW: 6 },   (v7 placement, replaced Nov 25)
  { type: 'entrance', name: 'Security gate + CAMP LOHIKAN sign', map: [1342.8, 1280.5], angleDeg: 23.4, roadW: 5.6, parts: ['arm'], signX: 7.5 },   /* Henry (Nov 25 answer + road tour stop 2): the gate arm is before the CAMP LOHIKAN sign, on the left going up the hill; the box is small (~1 sq ft), set beside the road (not in it), arm ~3 ft up across the road. Angle = the hill road's direction here */
  { type: 'entrance', name: 'Guard booth', map: [1246.2, 1280.15], angleDeg: 234.5, parts: ['lakebooth'], gltf: { asset: 'lake-entrance', files: [0, 1, 2].map(l => `lake-entrance_lod${l}_booth.opt.glb`), lods: [0, 18, 55], eager: false, far: 220 } },   /* Henry (Nov 25): the guard booth is next to the lake entrance, on the south side of Wallerville Rd. Exact spot is a guess */   /* Henry (road 2 360): the CAMP LOHIKAN entrance sign and the security gate, ~11 m ENE of the 360 spot; look is a placeholder until photos are matched */
  /* Henry (Dec 23, T178/T182): "Make sure the fences are parallel to the road and don't intersect with it": the booth stood at the guess (1296.0, 1261.5), away from the
     lake road's fence. It is in the opening of that fence: 2019 LiDAR roof returns at (1246.2, 1280.15), top 2.78 m; 360 s02 and the photo of Oct 3 2026 1:50:23 PM show it
     there. Size and facing from that photo (camera solved, assets/lake-entrance/refs.md). Which side is open is a guess: the side of the walk. */
  /* Henry (Dec 23, T182): "it would probably be good to prioritize the use of blender to update the models to be more realistic." The "Welcome to LOHIKAN" sign on the lawn
     side of the lake road was missing: photos of Oct 3 2026 (1:31:08 - 1:31:32 PM), 2004, 2014 and 2023; both faces carry the words (2004 and 2014 were taken from the lawn).
     Spot, facing and roof from the 2019 LiDAR (ridge 4.83 m); it is not the CAMP LOHIKAN sign at the hill road below. */
  { type: 'entrance', name: 'Welcome to Lohikan sign (lake road)', map: [1264.87, 1267.9], angleDeg: 150, parts: ['lakesign'], gltf: { asset: 'lake-entrance', files: [0, 1, 2].map(l => `lake-entrance_lod${l}_sign.opt.glb`), lods: [0, 16, 60], eager: false, far: 220 } },
  /* Henry (Dec 12, T103): "the new photo dump included a lot of high quality pictures of the welcome sign ... i want to work on a detailed 3d model
     of it": the real sign (stone pillars, brick top, lantern, green board, hedge) replaces the placeholder board that was the 'sign' part of the
     entry above. Built in Blender (assets/welcome-sign), the plain shapes of kinds/entrance.js 'stonesign' stand in until the file loads.
     Same side of the road and same distance past the gate as before (Henry Nov 25: left going up the hill), 2.8 m further off the road because
     the real sign is 5.5 m long. It faces the way it really faces (bearing 251.5, LiDAR + compass).
     WAITING ON HENRY: his Oct 2026 photos and the 2019 LiDAR put the sign on the RIGHT going up, at map [1369.36, 1284.54] with the same angleDeg.
     If he agrees, only map changes (NOTES.md OPEN T103). */
  /* Henry (Dec 22, T103), asked "going up the hill, is the sign on the right or the left?": "Right". Moved from the left ([1346.3, 1290.8]) to the
     spot his Oct 2026 photos and the 2019 LiDAR give; same facing. The gate arm stays where it was (still before the sign). */
  { type: 'entrance', name: 'CAMP LOHIKAN sign', map: [1369.36, 1284.54], angleDeg: -161.5, parts: ['stonesign'], gltf: { asset: 'welcome-sign', lods: [0, 14, 45] } },
];
