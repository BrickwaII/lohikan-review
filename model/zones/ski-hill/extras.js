// ski-hill: outdoor objects (built by model/kinds/<type>.js)
// map = position on the camp map; see notes in ./NOTES.md before changing anything here.
export const EXTRAS = [
  { type: 'skilift', name: 'Old ski lift (top station)', map: [1327.5, 1841.0], angleDeg: 0, w: 9, d: 20,
    deck: { top: 1.3, hutOnDeck: true, rects: [[-0.2, 3.6, -3.0, 2.75]],
            ramps: [[-0.2, 3.6, -3.0, -1, 28, 0.88], [-0.2, 2.2, 2.75, 1, 28, 3.51]] } },   /* Henry Nov 16: small lift structure at the top of the old Mount Tone ski slopes, standing until at least 2020. NAIP 2010/2015/2019 show a ~6 x 9 m white-roofed hut; 2019 LiDAR ~4 m tall at its west side */
    /* Henry (Dec 10, T064, review form): "the general hut of the skilift looks right, but there was a large wooden platform there connected to it".
       No photo or 360 of the lift exists. Size/place guessed from the 2019 LiDAR (no ground returns over a ~6 x 6.5 m block, x -2.5..+3.5,
       z -3.75..+2.75, plus a ~3 x 4.5 m tail south to z +7.25) and NAIP 2022 (that tail shows as light weathered boards): deck = the part of that
       footprint east of the hut (where the door is) + the tail out over the slope toward the lift line, ~1.6 m above the ground at its south end.
       top 0.45 m clears the ground on the uphill (north-east) corner. d 10 -> 12 keeps trees off the tail. */
    /* Henry (Dec 10, chat, T064 reopened): "the wooden platform is more angled at the front and back like /""""""""\" and "it's more like
       20/30 degrees off horizontal". The 2019 LiDAR surface (roads/stack.npz ndsm + dtm) shows the same profile: ground ~0.4 m (vs the hut's
       ground) at z -4.8, a ~26 deg rise to a flat top ~1.3 m from z -2.5 to +3.5, then a fall toward the lift line. So: flat top 1.3 m over the
       main block east of the hut (z -3.0..2.75), a 28 deg board ramp down to the ground at the north (front, uphill) end over the full width,
       and a 28 deg ramp down the lift line at the south (back) end where the tail was (it reaches the ground ~6.9 m out, at z ~9.6; the
       LiDAR's sloped surface stops at z ~7.7 but Henry says the ramps reach the ground). drop = top minus the terrain at the toe
       (core_height.json). The hut now stands on the platform (hutOnDeck). Front/back = along the lift line is an assumption (NOTES OPEN).
       d 12 -> 20 keeps trees off the ramps. */
];
