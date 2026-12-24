// Circus frame constants: extents, nave half-width, south opening, window rows.
// Part of the Sports Center + Circus zone; called in order by ./index.js. Read ./NOTES.md before changing.
import { CIRCUS_POSTS } from './data.js';
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

export function buildCircusFrame(k) {
  const { S } = k;

  // ---------- CIRCUS SECTION ----------
  const cx0 = S.circX0, cx1 = S.circX1, L = cx1 - cx0, CX = (cx0 + cx1) / 2, H = S.halfW, NH = S.naveHalf;
  const SOUTH_OPEN_X = cx1 - 21.2;
  const WIN_ROWS = [[4.0, 5.0], [S.clereTop - 3.0, S.clereTop - 1.0]];   /* end-wall window rows: low row above the opening, high row level with the clerestory */
  WIN_ROWS[0] = [5.2, 6.2];   /* Henry (v9 auto): "the second row of windows is a bit too low": in the circus 360 (s07) the low east-wall row sits ~5.2-6.2 m, with a plain blue band between it and the high row */
  /* Henry (Dec 11, T084): "making the cross beams on the walls, the doors in the walls, everything as accurate as possible". Wall bands measured in the
     circus 360 s07 (calibrated pose, heights from the elevation angles on the south wall 9.7 m away and the north wall 12.5 m away, +-0.2 m):
     star panels from the floor to ~6.1 m, plain blue vertical-board band ~6.1-8.1 m, ONE window band ~8.1-9.3 m (two panes high), star band ~9.3 m
     up to the top plate at 11 m. The red/yellow paint on the posts stops at the window band; above it the posts are bare wood. Was stars to 5.5,
     blue 5.5-8.0, windows 8.0-10.0. The end-wall high row uses the same band (east wall measured ~8.3-9.7 from 16 m away: OPEN). */
  const BANDS = { starTop: 6.1, win: [8.1, 9.3], paintTop: 8.1 };
  WIN_ROWS[1] = BANDS.win;
  /* Henry (Dec 5 2026): measured post positions (data.js CIRCUS_POSTS); corner posts 0.3 m in from the corners */
  const along = a => cx0 + 0.3 + a * (L - 0.6);
  const POSTS = { [-1]: CIRCUS_POSTS.north.at.map(along), [1]: CIRCUS_POSTS.south.at.map(along), firstRed: { [-1]: CIRCUS_POSTS.north.first === 'R', [1]: CIRCUS_POSTS.south.first === 'R' },
    east: CIRCUS_POSTS.east, west: CIRCUS_POSTS.west };
  const NORTH_OPEN_X = POSTS[-1][8];   /* Henry (Dec 5): the north wall's lower bays are open from post 8 (~29.4 m) to the NE corner */   /* lines up with the v8 13-bay north wall: post 8 (~30.9 m), where the open nave bays start */   /* Henry (v9 auto): "the area at the north end of the building should be totally open, no wall": the north aisle outer wall is open (posts only) from the dance studio's east end to the NE corner (grass seen through the open bays in s07) */
  const R = (NH * NH + S.vaultRise * S.vaultRise) / (2 * S.vaultRise), HALF = Math.asin(NH / R);
  const room = new THREE.Group(); room.name = 'circus-room';   /* Henry (Dec 23, T155): the parts of the room that the Blender file replaces (./circus-detail.js) */
  return { room, cx0, cx1, L, CX, H, NH, SOUTH_OPEN_X, NORTH_OPEN_X, WIN_ROWS, BANDS, R, HALF, POSTS };
}
