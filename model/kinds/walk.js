// Outdoor object kind 'walk' (EXTRAS type: 'walk'): a narrow paved footpath laid on the terrain, built like a curb (kinds/curb.js) but wide and low.
/* Photo p00617 (Oct 2026, T115f): a pale grey paved walk runs along the front of the Senior Dining Hall, at the foot of the porch stairs and
   in front of the flagpoles. e.lines (map offsets [dx, dy] from e.map, as for 'curb'), e.w = width (1.2), e.h = top above the terrain (0.1: over
   the short mown-lawn grass blades), e.sink (0.1). Follows the ground in ~1 m pieces. */
import { curb } from './curb.js';

export function walk(e, g) { return curb({ w: 1.2, h: 0.1, sink: 0.1, ...e }, g); }
