// tennis: outdoor objects (built by model/kinds/<type>.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
export const EXTRAS = [
  { type: 'tenniscourts', name: 'Tennis courts', map: [1617.6, 1679.1], angleDeg: -1.5, w: 111.3, d: 56.3, divider: -8.15, courts: [[-35.6, -16.7, 0], [1.2, -16.7, 0], [37.7, -16.7, 0], [-46.85, 10.6, 90], [-33.53, 10.6, 90], [-20.21, 10.6, 90], [-6.89, 10.6, 90], [6.43, 10.6, 90], [19.75, 10.6, 90], [33.07, 10.6, 90], [46.39, 10.6, 90]],
    /* Photo 2f86d4647a (2015) / 1f091d12d7 (2001) / 23 Tennis 360: each of the 3 north courts is fenced off from its neighbour (cross fences from the divider to the north fence, in the gaps between courts). The 8 south courts have no fences between them in the 360. */
    cross: [[-17.2, -28.15, -8.15], [19.45, -28.15, -8.15]],
    /* 23 Tennis 360 (approx 2013; poles also in 3d93f9ef53 2012, 2f86d4647a 2015, f7ad9ef805 2014): 7 twin-head poles, none at the corners: 4 along the south fence,
       2 along the north fence, 1 inside the complex just north of the divider. Positions from 360 bearings, about +-4 m (OPEN, asked Henry). */
    lights: [[-36, 27.9], [-12, 27.9], [12, 27.9], [36, 27.9], [-32, -27.9], [30, -27.9], [1.2, -9.4]],
    /* Henry (Dec 5, T040d): better ground textures everywhere. photo: courts and surround use the real acrylic from the 23 Tennis 360 (blue play areas exactly inside the lines, green beyond), lines at regulation positions as in the 360. */
    /* 360 s23 (T196): one gate per back court in the middle fence: the middle one at that court's net, the outer two just past the cross fences (read off the 360 by counting posts, about +-1.5 m) */
    gates: [-19.0, 1.2, 21.3],
    gear: { files: ['sports-gear_lod0_tennis.opt.glb', 'sports-gear_lod1_tennis.opt.glb'], lods: [0, 110], eager: false, far: 190, reach: 0 },   /* T196: nets and floodlights from Blender (assets/sports-gear) */
    photo: true },   /* 23 Tennis 360 + NAIP 2019: 3 courts (E-W) in the north row, 8 courts (N-S) in the south row, blue on green, chain-link fences, light poles */
];
