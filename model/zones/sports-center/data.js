// Camp Lohikan — Sports Center (west: gymnastics/sports hall, east: Circus building, built 2008)
// Local frame: x = east (m), y = up, z = south. Origin = E 475172, N 4633315 (UTM 18N), at floor level.
// Dimensions from 2019 LiDAR cross-sections; finishes from the 360° tour + ~1,100 camp photos.
// Sports Center + Circus zone data: SC = the building's measured dimensions (local frame, metres).

export const SC = {
  E0: 475172, N0: 4633315,
  westX0: -44, westX1: 10,      // west section 54 m (green roof)
  circX0: 10, circX1: 44,       // circus section 34 m (grey roof)
  halfW: 20.5,                  // outer walls at N 4633294.5 / 4633335.5
  westEave: 2.8, westRidge: 11.0,
  aisleEave: 3.0, aisleTop: 5.5, // circus side aisles (lean-to roofs)
  naveHalf: 11.1,               // clerestory walls at N 4633303.9 / 4633326.1
  /* Henry (Dec 5 2026): 10.75 -> 11.1 from the corner fit of the post survey (CIRCUS_POSTS below). */
  /* Henry (Dec 4 2026): "Do the circus building size". Was 12.5 (LiDAR roof step); three photo checks of the circus 360
     put the inner long walls closer: top-down floor image ~10.75 m from the centre line, wall-top angles ~21-23 m wide,
     depth map ~19.5 m. 10.75 = the most direct (floor image) measurement. Outer walls (halfW) unchanged; aisles widen. */
  clereTop: 11.0, ridge: 15.7, vaultRise: 2.3,
};
/* Henry (Dec 5 2026): "I don't want the doubled posts, I want the correct numbers everywhere and the real spacing needs to be
   replicated." Measured in the circus 360 (s07): every red/yellow post's compass bearing, the four inside corners, and a camera
   pose solved from the corners (inside length 33.7 m from the LiDAR -> inside width 22.2 m, so naveHalf 11.1).
   Positions are along each wall, west->east (long walls) or north->south (end walls), as a share of the wall (0 = first corner, 1 = last).
   North: 14 even bays (15 posts, both corner posts yellow). South: 13 bays, the west bay wider (14 posts, SW corner red, SE yellow).
   East: 8 posts between the corners, symmetric, a wide middle bay between two yellow posts. West: 5 bays (corners yellow N, red S). */
/* Henry (Dec 12: "I want to get to the point where the two are basically the same"; T117a, Dec 13): long-wall post section from the 360 s07 (T116):
   ~0.25-0.3 m wide seen head-on from 9.7 m, and just as slim seen at an angle toward the ends of the wall, so the section is about square.
   w = width along the wall, d = depth into the room, face = distance of the post's room-side face from the wall line NH (0.04 m gap + d).
   Was 0.42 x 0.42 with the face at 0.46. Positions, count and colours (CIRCUS_POSTS below) are LOCKED and unchanged. */
export const CIRCUS_POST = { w: 0.28, d: 0.28, face: 0.32 };
export const CIRCUS_POSTS = {
  north: { at: Array.from({ length: 15 }, (_, i) => i / 14), first: 'Y' },
  south: { at: [0, 0.1066, 0.1913, 0.2617, 0.3385, 0.4158, 0.4922, 0.5689, 0.6462, 0.7206, 0.7988, 0.8702, 0.9484, 1], first: 'R' },
  east: { z: [-8.61, -6.14, -3.69, -1.92, 1.92, 3.69, 6.14, 8.61], colors: 'RYRYYRYR' },
  west: { at: [0, 0.2097, 0.4087, 0.5935, 0.8065, 1], first: 'Y' },
};

/* Henry (Dec 15 2026, T108): "continue the work of making the buildings as realistic as possible with blender". The circus rig (flying trapeze +
   the three downrights) is a Blender asset (assets/circus-rig in lohikan-3d: circus_rig.py + spec.json -> circus-rig_lod{0,1,2}.opt.glb) placed by
   model/kinds/gltf.js; the procedural rig (circus-trapeze.js, circus-aerials.js buildDownrights) stays as its stand-in (Node checks, first seconds,
   ?gltf=0, a failed load). The file is the interior frame shifted by ox (spec.json origin_x): its root sits at x = ox (cx0 = 10) so the LOD distances
   are measured from the middle of the rig. One file, two parts: part_trapeze under the trapeze stand-in, part_downrights under the downrights.
   LOD0 within 40 m (the whole nave), LOD1 to 90 m, LOD2 beyond; nothing is fetched until the camera is within ~150 m. */
export const CIRCUS_RIG_GLTF = { asset: 'circus-rig', ox: 27.0, lods: [0, 40, 90], far: 150, part: { trapeze: 'part_trapeze', downrights: 'part_downrights' } };

/* Henry (Dec 23, T155): "prioritize the use of blender to update the models to be more realistic": the circus room itself (star walls, posts, windows, roof timber, floor) is
   a Blender asset too (assets/circus-nave), hung in ./circus-detail.js over the plain parts. Root in the middle of the room: LOD0 inside, LOD1 to 90 m, LOD2 beyond. */
export const CIRCUS_NAVE_GLTF = { asset: 'circus-nave', ox: 27.0, lods: [0, 32, 90], far: 150 };

/* Henry (Dec 11, T084): doors in the circus nave walls, measured in the circus 360 s07 (calibrated pose) and the 2014 show video (T086, data/circus/setups.json).
   x = door centre along the wall (m, local frame), width/height of the doorway, bay = the south-wall bay (between posts bay and bay+1, from the SW corner).
   Each leaf: hinge = the jamb it hangs on ('west'/'east'), swing = 'in' (into the south aisle room behind the wall, away from the nave) or 'out'; T083 animates them.
   Doors are static (closed) here. Henry (Dec 11): the backstage doors are plain swing doors, two leaves swinging inward; the wall behind stays closed. */
export const CIRCUS_DOORS = [
  /* Henry (Dec 11): backstage door moved from x 28.7 to ~27.9: s07 puts the leaves at x 27.2-28.6 (seam 27.9), top ~2.08 m with a light bolt at the top of the
     seam; the 2014 video puts the centre at ~28.0 and shows the west leaf swung in on its outer (west) jamb (frame 920). */
  /* Henry (Dec 11, T083): opens: true = the leaves swing (core/doors.js) and the nave wall gets a doorway the size of the door into the backstage room.
     The shed door stays shut (no opens): the model has no doorway behind it yet. */
  { id: 'backstage', wall: 'south', bay: 6, x: 27.9, width: 1.42, height: 2.08, latchY: 2.0, opens: true,
    leaves: [{ hinge: 'west', swing: 'in' }, { hinge: 'east', swing: 'in' }] },
  /* Henry (Dec 11, T084): shed door in the bay x 39.4-42.0 (was x 42.3): s07 shows a star-painted double door from x ~39.75 to ~41.55 (seam ~40.6), top ~2.25 m,
     latch at the seam ~1.25 m. OPEN: hinge sides and swing direction not visible (guess: like the backstage door, outer jambs, swinging in). */
  /* Henry (Dec 23, T091): "this is another set of double doors which opens up to the circus shed": it opens now (opens: true): doorway through the star wall (web wall and
     the Blender room, assets/circus-nave spec.json doorways) and the shed's own wall. */
  { id: 'shed', wall: 'south', bay: 11, x: 40.65, width: 1.8, height: 2.25, latchY: 1.25, opens: true,
    leaves: [{ hinge: 'west', swing: 'in' }, { hinge: 'east', swing: 'in' }] },
];

/* Henry (Dec 11, T091): "a realistic journey through the camp, instead of just drifting through walls": every other door of the building, as leaves on hinges (./doors.js).
   x, z = middle of the doorway on the leaf's front face; front = the side the front face looks to; w, h = doorway (the size of the flat panel it replaces);
   hinge = the jamb it hangs on; swing 'in' = away from the front side, 'out' = toward it; deep = thickness of the wall the doorway goes through.
   part = the group that draws it: outside, hall (inside, drawn near the building only), dance. Evidence per door; hinge and swing are OPEN unless a photo is named. */
export const SC_DOORS = [
  // Ghost IMG_8261 (Oct 2026): door under the GYMNASTICS CENTER sign, handle on the right = hinge on the north jamb. 360 s34: seen from inside, a window on each side
  { id: 'gym-west', part: 'outside', x: -44.11, z: -15.45, front: '-x', w: 0.95, h: 2.1, deep: 0.46, hinge: 'north', swing: 'in', color: 0x9a7a55, back: 0xf2f0ea, jamb: 0x8a6440, trimBack: 0x8a6440 },
  // Henry's south door into the canteen. IMG_8261: handle on the left = hinge south; IMG_8314 (Oct 2026): a push bar inside, so it opens outward
  { id: 'canteen-west', part: 'outside', x: -44.11, z: 16.4, front: '-x', w: 0.95, h: 2.1, deep: 0.38, hinge: 'south', swing: 'out', color: 0x9a7a55, jamb: 0x6e5236, trimBack: 0x6e5236 },
  // Henry's floor plan of Nov 16: a door in the gym's south wall. Place along the wall and hinge: guess
  { id: 'gym-court', part: 'hall', x: 6.7, z: -10.39, front: '+z', w: 1.2, h: 2.2, deep: 0.19, hinge: 'west', swing: 'in', color: 0xf2f0ea, jamb: 0x8a6440, trimFront: 0x8a6440, trimBack: 0x8a6440 },
  // Henry: "from here you should see a door to gymnastics" (the open NW bay of the circus). LOCKED: in the middle of the gym's end wall. 360 s34: standing open with no leaf
  // to be seen in the gym, so it swings out into the aisle
  { id: 'gym-circus', part: 'hall', x: 10.13, z: -15.45, front: '+x', w: 1.0, h: 2.1, deep: 0.47, hinge: 'north', swing: 'out', color: 0xf1efe8, back: 0xf2f0ea, jamb: 0x8a6440, trimBack: 0x8a6440 },
  // Henry's floor plan of Nov 16: the canteen room and the women's and men's bathrooms on the corner. Places along the wall and hinges: guess
  { id: 'canteen-room', part: 'hall', x: -0.7, z: 15.16, front: '-z', w: 0.9, h: 2.05, deep: 0.08, hinge: 'east', swing: 'in', color: 0x8a6a4a, jamb: 0x6e5236, trimFront: 0x6e5236, trimBack: 0x6e5236 },
  { id: 'women', part: 'hall', x: 3.65, z: 15.16, front: '-z', w: 0.9, h: 2.05, deep: 0.08, hinge: 'east', swing: 'in', color: 0x8a6a4a, jamb: 0x6e5236, trimFront: 0x6e5236, trimBack: 0x6e5236 },
  { id: 'men', part: 'hall', x: 8.35, z: 15.16, front: '-z', w: 0.9, h: 2.05, deep: 0.08, hinge: 'east', swing: 'in', color: 0x8a6a4a, jamb: 0x6e5236, trimFront: 0x6e5236, trimBack: 0x6e5236 },
  // Henry 01:05: doors on the east and west walls, about in the middle. 360 s19: white doors in wood trim, handle north, hinges on the south jamb seen from inside = swinging in
  { id: 'dance-west', part: 'dance', x: 18.46, z: -15.8, front: '-x', w: 0.9, h: 2.05, deep: 0.08, hinge: 'south', swing: 'in', color: 0xf6f4ee, jamb: 0xc08a4c, trimFront: 0xc08a4c, trimBack: 0xc08a4c },
  { id: 'dance-east', part: 'dance', x: 29.54, z: -15.8, front: '+x', w: 0.9, h: 2.05, deep: 0.08, hinge: 'south', swing: 'in', color: 0xf6f4ee, jamb: 0xc08a4c, trimFront: 0xc08a4c, trimBack: 0xc08a4c },
  // Henry: doors into the weight-lifting area toward the east end of the south wall. Two leaves; hinge and swing: guess
  { id: 'weight-room', part: 'outside', x: 38, z: 20.65, front: '+z', w: 2.44, h: 2.2, deep: 0.22, leaves: 2, hinge: 'outer', swing: 'in', color: 0x5a4430, jamb: 0x3a2c1e },
];

export const ASSUMPTIONS = [
  'Shape and heights come from the 2019 LiDAR (±0.3 m). Finishes come from the 360° tour and ~20 photos you confirmed in the photo review, 2001–2023.',
  'Sports Center (from you): the arena (indoor basketball court / hockey rink) is walled off from the canteen and from the gymnastics room.',
  'Court area (from your confirmed photos): blue painted floor with white court lines and an orange multi-use ring, roller-hockey goals, a curved wood-slat ceiling with trusses, flags of many countries hanging overhead, and banners/murals on the walls. The court runs east–west in the west part of the hall; that orientation is a guess.',
  'Canteen (Ghost photo IMG_8314 + you): a long drop-ceiling room along the south wall, walled off from the arena (two doorways), booths, ping-pong tables and foosball, with the snack counter at the east end by your Canteen pin. Doorway positions are guesses.',
  'Floor (you): grey concrete with white lines everywhere in the arena — it is an indoor basketball court / hockey rink.',
  'Circus south wall (you): closed, with an entrance near the Sports Center and doors into the weight-lifting area toward the east end. The weight room layout is a guess.',
  'Gymnastics room (from the gymnastics 360°): a long room along the north wall, west of your Gymnastics pin, with a white curved ceiling, windows along the outer wall, a tall cream/yellow board partition, blue mats, a rod floor, beams and bars. Its exact length and door position are guesses.',
  'Wall shared by the Sports Center and the circus (from the circus 360° looking west): the bottom ~4.6 m across the nave is open framing with posts, low wooden knee walls and benches, and one walk-through bay, so you can see the Sports Center flags through it. Above that is a blue board band, then star panels up to the vault. The number of bays and which one is the walk-through are estimates.',
  'Circus nave: a curved lamella (diamond-lattice) wooden vault under a plain gable roof. Posts alternate red and yellow with blue X-braces, the walls are navy with white stars, and a band of clerestory windows runs under the vault.',
  'The indoor flying trapeze runs along the north side, with the board at the west end. Its exact length and heights are estimates.',
  'Dance studio (360° photo): curved white ceiling, cream walls with wood-trimmed windows on both long sides, one giant mirror along the whole south wall (facing the circus) over a low step, wood floor, ballet barre, white doors, blue benches. Entered from the circus north aisle (a "DANCE" sign is visible there in the circus 360°); its exact position is a guess.',
  'Exterior: dark brown board siding. The circus roof is grey and the Sports Center roof is green (2025 drone video). White X barn doors and a "SPORTS CENTER" sign on the west end.',
];
