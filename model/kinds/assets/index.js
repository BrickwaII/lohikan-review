// Activity asset library (Henry, Dec 11, T094): reusable low-poly models of the big things that are usually at an activity (vehicles,
// boats, bunkers, ramps ...), built from the camp's photos with real dimensions and colours. Each builder returns a THREE.Group in its own
// frame: front toward local +x, standing on y = 0, metres. A zone places them with the 'props' kind (model/kinds/props.js):
//   { type: 'props', name, map, items: [{ asset: 'quad', at: [mapX, mapY], heading: 90, variant: 'red', number: 7 }, ...] }
// To add an asset: write its builder in this folder, give it real dimensions + a photo comment, and list it here. `size` = rough
// [length, height, width] in metres (checked by tools/review/kind_checks.mjs); `feet` = where it touches the ground ([x, z] in its frame),
// used to stand it on the real slope (pitch + roll).
import { quad, atvUtility } from './quad.js';
import { dirtbike } from './dirtbike.js';
import { bunker } from './paintball.js';

export const ASSETS = {
  quad: { build: quad, size: [1.50, 0.94, 0.95], feet: [[0.49, -0.375], [0.49, 0.375], [-0.495, -0.36], [-0.495, 0.36]] },
  atvUtility: { build: atvUtility, size: [1.93, 1.05, 1.07], feet: [[0.60, -0.42], [0.60, 0.42], [-0.59, -0.42], [-0.59, 0.42]] },
  bunker: { build: bunker, size: [1.8, 1.6, 1.2], feet: o => o.shape === 'brick' ? [[0.8, -0.5], [0.8, 0.5], [-0.8, -0.5], [-0.8, 0.5]] : [[0.4, -0.4], [0.4, 0.4], [-0.4, -0.4], [-0.4, 0.4]] },
  dirtbike: { build: dirtbike, size: [1.85, 1.15, 0.80], feet: o => { const k = { 50: 0.72, 80: 0.9 }[o.size] || 1; return [[0.62 * k, 0], [-0.62 * k, 0], [-0.12 * k, -0.30 * k]]; } },
};

export function buildAsset(name, o = {}) {
  const A = ASSETS[name]; if (!A) throw new Error(`unknown asset '${name}' (model/kinds/assets/index.js)`);
  const g = A.build(o); g.userData.asset = name; g.userData.feet = typeof A.feet === 'function' ? A.feet(o) : A.feet; return g;
}
