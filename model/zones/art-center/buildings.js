// art-center: buildings (built by model/core/building.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
export const BUILDINGS = [
  {
    id: 'art_center', name: 'Art Center + Pottery', lidar: 'b029',
    map: [1390.58, 1588.48], angleDeg: -8.5, groundZ: 452.01,
    len: 67.1, wid: 15.0, floor: 0.25, eave: 3.4, ridge: 5.8,   /* Henry (v9 auto): the viewer was already lifting this floor to ~0.58 m (ground under the building is higher than groundZ), which pushed the pottery ceiling up and opened the gap Henry saw; the real floor height is written here so the inside heights below are measured from it */
    /* Henry (Dec 17: "porches that are elevated too high ... Identify images that capture each to lock onto the real values"; T130c, audit T130 #10):
       the real 360 s12 (Arts & Crafts; a ceiling mural reads 'Lohikan 2021') shows the concrete slab running out flush onto the flagstone patio under
       the open pavilion, no step anywhere along the open south side; 360 s30 shows the pottery floor at the same level. The model floor was 0.59 m
       (lifted to 0.62 by the viewer over the LiDAR's highest ground point, the NW corner), ~0.4 m above the patio, and the back doors stood
       0.36-0.44 m (pottery door 0.62 m) above the ground with no steps. The LiDAR ground along the open side (just outside, under the pavilion roof)
       is 0.22-0.25 m above groundZ, so the floor is set to 0.25 m and the terrain under the rooms is cut to just under it (terrainCut, as the
       Dining Hall, T090: no viewer floor lift); the NW corner's 0.5 m of ground is banked back up outside the wall. Was floor 0.59 (line above), no terrainCut.
       The roof keeps its LiDAR heights, so the rooms are ~0.35 m taller inside (pottery ceiling stays 2.5 m over its floor). */
    terrainCut: { flat: 1.0, bank: 1.0, below: 0.03 },
    profile: [[-8.0, 3.2], [0.5, 5.8], [7.0, 3.6]],   /* raw 2019 LiDAR b029 cross-section (Nov 16 recheck): eaves at z -8 / +7, ridge ~z 0.5 */
    /* Henry: the Art Center uses the same dark brown siding as the rest of camp */
    roof: 'grey', siding: 'darkbrown', trim: 'brown',
    body: [[-33.2, 33.2, -7.8, 6.8]],
    porches: [],
    windows: { spacing: 3.2, h: 1.3, sill: 1.0, sides: ['+z'] },   /* Henry: no windows on the back (north) wall — it is all closets */
    /* Henry (Dec 13, T092): the 1.8 m door that stood at along 18 on the south side is gone: it was an early guess ('doors facing the road ... are
       guesses') from before Henry said the Arts & Crafts south side is completely open (openLong below, x -33.2..19.2), so it stood as a flat panel in
       the open with no wall; real 360 s12 shows that east end of the open side open to the outside, no door. The pottery door (along 27) stays. */
    /* Henry (Dec 17, T130e, LOCKED in NOTES): "The arts centers back wall doors are only closet doors, there is an opening to the back of the buildings
       on the east side, in front of the wood shop, that goes to the back and the short cut, but there is no door there." The six back (north) wall doors
       are gone from the outside: the five closet doors (along -26, -18.5, -11, -3.5, 4; real 360 s12 shows them as brown doors in white frames, flush in
       the flat pale green back wall) are now inward-facing door panels on the wall's inside face (interior blocks below); the closets behind them are not
       drawn (the LiDAR eave, z -8, leaves no room behind the wall). The back-right corner door (along 17.6, w 1.0) is now a doorless opening (openLong
       side -1 below). Was: doors [{ side: -1, along: -26 / -18.5 / -11 / -3.5 / 4, w: 0.9 }, { side: -1, along: 17.6, w: 1.0 }] (lines kept below). */
    doors: [{ side: 1, along: 27, w: 1.8 }],
    /* was: { side: -1, along: -26, w: 0.9 }, { side: -1, along: -18.5, w: 0.9 }, { side: -1, along: -11, w: 0.9 }, { side: -1, along: -3.5, w: 0.9 }, { side: -1, along: 4, w: 0.9 },   closet doors along the back wall (12 Art Center 360)
            { side: -1, along: 17.6, w: 1.0 }   back-right corner door out to "the shortcut" path behind Arts & Crafts, around the Rec Hall hill to riflery */
    openLong: [{ side: 1, x0: -33.2, x1: 19.2, post: 4 }, /* Henry Nov 16: the Arts & Crafts south side has no wall — completely open to the covered strip */
      /* Henry (Dec 17, T130e): the opening "on the east side, in front of the wood shop, that goes to the back and the short cut ... no door there":
         a 1.9 m gap in the back wall at the Arts & Crafts NE corner, right against the woodshop wall (x 19.2), where Henry's Nov 16 layout put the
         "back-right corner door out to the shortcut" and the shortcut path (paths.json, traced from his sketch) leaves the back wall. One post at the
         west jamb (x 17.35), the woodshop wall is the east jamb. OPEN: width, and whether it is a gap in the back wall (this) or a covered passage;
         full height to the eave (no header) is a guess. The LiDAR (b029) shows one unbroken roof over x 10..33.5, so no gap between buildings. */
      { side: -1, x0: 17.2, x1: 19.1, post: 99 }],
    assumptions: [
      'One long building 67 × 11.4 m (eaves ~4 m, ridge 5.8 m) from raw 2019 LiDAR (b029). The Art Center and Pottery pins both fall on it, so it is modelled as one activity building; please confirm which rooms are inside.',
      'Doors facing the road (south side, per NAIP) are guesses, as are the brown siding and grey roof (NAIP shows a grey roof).',
      'Inside (Henry): Pottery is at the east end, connected but completely walled off; next to it, inside Arts & Crafts, is a woodshop room; the rest is the Arts & Crafts room. Room lengths (pottery 11 m, woodshop 8 m) are estimates.',
    ],
    interior: { floor: '#9a8a74', wallLower: '#c9dca0', wallUpper: '#c9dca0', split: 1.0, ceiling: '#c0935a',   /* 30 Pottery 360: pale green walls, plywood ceiling, concrete floor */
      /* Henry (Dec 5, T040e): floor from 360 s12 (Arts & Crafts concrete, whole building incl. the woodshop); Pottery gets its own floor from 360 s30
         (clay-dusted concrete, still concrete as LOCKED). ~3.3 m per repeat from the 360 camera height. */
      floorTex: 'artcenter_concrete', floorAreas: [{ x0: 22.28, x1: 33.12, z0: -7.72, z1: 6.72, tex: 'pottery_floor' }],
      walls: [ { x0: 22.2, z0: -7.8, x1: 22.2, z1: 6.8, color: '#c9dca0' }, { x0: 19.2, z0: -7.8, x1: 19.2, z1: 6.8, color: '#c9dca0' },   /* T193: pale green like the back wall, real 360 s12 (the woodshop side keeps its white facing, Henry) */
               /* Henry (LOCKED, art-center NOTES): pale green walls; Dec 10 area review: the pottery partitions (wall to the woodshop, kiln room, closet) set no colour and took the kit's beige '#cdbf9f'; the real 360 s30 shows every wall pale green, so they get the same green as the outside walls' inner faces (wallLower/wallUpper). The Arts & Crafts/woodshop wall (x 19.2) is left as it was. */
               /* Henry (v5 rework): two small rooms in the back (north) corners of pottery, kiln room + closet, with the space between them running back to the end wall */
               { x0: 25.4, z0: -7.8, x1: 25.4, z1: -4.2, h: 2.6, color: '#c9dca0' }, { x0: 22.2, z0: -4.2, x1: 25.4, z1: -4.2, h: 2.6, color: '#c9dca0' },
               { x0: 30.0, z0: -7.8, x1: 30.0, z1: -4.2, h: 2.6, color: '#c9dca0' }, { x0: 30.0, z0: -4.2, x1: 33.2, z1: -4.2, h: 2.6, color: '#c9dca0' } ],   /* Henry (v9 auto, "the gap is still there"): corner-room walls end inside the ceiling (2.6 m) instead of poking up through it and the roof */   /* Henry: the woodshop is a ~10 ft deep shop across the whole east end of Arts & Crafts (x 19.2..22.2), entered by a door near the south end of the pale green wall */
      /* T193 (Dec 23; real 360 s30 and s12): the furniture blocks of pottery (3 wheels, 2 tables, shelf), the trophy cases and the picnic tables and sinks moved out of this list into the
         Blender asset assets/art-center-inside (extras.js 'Art Center inside'); Henry's comments on them stay here. Walls, ceiling, doors, windows and the kiln stay blocks. */
      blocks: [
                /* east wall (Henry photo): six glass trophy cases, a WOODSHOP sign and the woodshop door near the south end */   /* T193: now in assets/art-center-inside, same six places; only the door stays a block */
                { x0: 19.1, x1: 19.18, y0: 0, y1: 2.05, z0: 4.6, z1: 5.5, color: '#efe9da' },
                /* Henry (Dec 10, form Q11, T072): "i think the inside of woodshop had white walls, its a small rectagular room between the main A&C area and pottery".
                   No photo of the woodshop inside yet. Thin white (PALETTE.paint.white) facings on the woodshop side only: the Arts & Crafts side of the x 19.2 wall and the
                   pottery side of the x 22.2 wall (LOCKED pale green) keep their colours. The south facing leaves the window at x 20.8 open; the north/south facings run up to
                   the inner wall finish top (the room has no ceiling of its own). */
                { x0: 19.28, x1: 19.29, y0: 0, y1: 2.56, z0: -7.7, z1: 6.7, color: '#f4f1e6' }, { x0: 22.11, x1: 22.12, y0: 0, y1: 2.56, z0: -7.7, z1: 6.7, color: '#f4f1e6' },
                { x0: 19.29, x1: 22.11, y0: 0, y1: 2.6, z0: -7.715, z1: -7.705, color: '#f4f1e6' },
                { x0: 19.29, x1: 20.25, y0: 0, y1: 3.0, z0: 6.705, z1: 6.715, color: '#f4f1e6' }, { x0: 21.35, x1: 22.11, y0: 0, y1: 3.0, z0: 6.705, z1: 6.715, color: '#f4f1e6' },
                { x0: 20.25, x1: 21.35, y0: 0, y1: 1.0, z0: 6.705, z1: 6.715, color: '#f4f1e6' }, { x0: 20.25, x1: 21.35, y0: 2.3, y1: 3.0, z0: 6.705, z1: 6.715, color: '#f4f1e6' },
                /* Henry (30 Pottery 360): flat plywood ceiling closing pottery off from Arts & Crafts; kiln-room door; windows on the back wall, east end and two on the south wall */
                { x0: 21.95, x1: 33.18, y0: 2.5, y1: 2.62, z0: -7.78, z1: 6.78, color: '#b8874e' },   /* v8: thicker and tucked into every wall so there is no gap to see through */   // flat ceiling, level, overlapping the walls (Henry: flush)
                /* Henry (v9 auto, "the gap is still there"): at 2.74 m over the real floor the ceiling sat ABOVE the top of the wall to Arts & Crafts (gap with the trusses showing) and poked out through the north roof and the east end. Now 2.5-2.62 m: the partition top (2.57 m) runs into it, its top stays under the roof at the north wall, and its edges stop inside the outer walls. */
                { x0: 25.47, x1: 25.52, y0: 0, y1: 2.1, z0: -6.5, z1: -5.5, color: '#8a5a34' }, { x0: 29.88, x1: 29.93, y0: 0, y1: 2.1, z0: -6.5, z1: -5.5, color: '#8a5a34' },   // corner-room doors
                /* Henry (v8 redo): "the doors to each room should be facing each other towards the middle of the north wall, not towards the south wall": kiln-room door on its east side, closet door on its west side, both opening into the space between the rooms (were on the south faces at z -4.2) */
                { x0: 28.45, x1: 29.85, y0: 0.95, y1: 2.25, z0: -7.79, z1: -7.71, color: '#8a5a34' }, { x0: 28.57, x1: 29.73, y0: 1.07, y1: 2.13, z0: -7.72, z1: -7.66, color: '#d9ecf5' },   /* v8: back window moved into the right-hand corner */
                { x0: 33.11, x1: 33.19, y0: 0.95, y1: 2.25, z0: 0.2, z1: 1.6, color: '#8a5a34' }, { x0: 33.06, x1: 33.12, y0: 1.07, y1: 2.13, z0: 0.32, z1: 1.48, color: '#d9ecf5' },
                { x0: 33.11, x1: 33.19, y0: 0.95, y1: 2.25, z0: -3.7, z1: -2.3, color: '#8a5a34' }, { x0: 33.06, x1: 33.12, y0: 1.07, y1: 2.13, z0: -3.58, z1: -2.42, color: '#d9ecf5' },   /* v8 (Henry): a second east window, one either side */
                { x0: 22.7, x1: 23.7, y0: 0, y1: 1.1, z0: -7.3, z1: -6.3, color: '#8c8f93' }, { x0: 22.8, x1: 23.6, y0: 1.1, y1: 1.25, z0: -7.2, z1: -6.4, color: '#5d6064' },   /* v8: kiln in the back (kiln) room */
                /* Henry (Dec 17, T130e): "The arts centers back wall doors are only closet doors": the five back-wall doors face inward only, as door panels
                   on the inside face of the back wall (inner finish at z -7.72): a white-ish frame and a brown leaf, as in real 360 s12 (2021 or later; doors
                   in white frames flush in the pale green back wall). They do not open (the closets behind are not drawn). Positions = the old outside doors. */
                /* T193 (Dec 23): the three eastern closet doors stand where real 360 s12 (2021 or later) shows them, 2.6, 6.6 and 12.3 m from the NE corner (were -11, -3.5, 4, the old guesses);
                   still closet doors only (Henry, LOCKED) and clear of the doorless opening at x 17.2..19.1. The two western ones are not readable in the 360 and stay. */
                ...[-26, -18.5, 6.9, 12.6, 16.6].flatMap(a => [{ x0: a - 0.53, x1: a + 0.53, y0: 0, y1: 2.18, z0: -7.715, z1: -7.695, color: '#e8e4d8' },
                                                           { x0: a - 0.45, x1: a + 0.45, y0: 0, y1: 2.1, z0: -7.715, z1: -7.68, color: '#8a6a4a' }]),
                /* Henry: one row of picnic tables with benches along the walls (back + left), tie-dye sinks in the back-left corner; the rest is open floor */
              ],
      trusses: { x0: -32.6, x1: 18.8, spacing: 1.22, color: '#6e4a2a' }, ceilingBanners: { x0: -32.4, x1: -2, under: true } },
  },
];
