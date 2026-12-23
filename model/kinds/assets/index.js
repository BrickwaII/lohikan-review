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
import { gltfAsset } from '../gltf.js';

export const ASSETS = {
  /* Henry (Dec 15, T099 phase 2): the Blender quad (assets/quad/quad.py, 3 LODs, meshopt + KTX2) with the procedural quad as stand-in and fallback;
     same frame, size and feet as 'quad' (assets/quad/spec.json: 1.506 x 0.941 x 0.967 m). Glyphs number_1..5 only; other numbers show a blank plate. */
  quadHD: { build: o => gltfAsset('quad', quad(o), { only: { '^number_\\d+$': `number_${o.number}` }, colors: o.variant === 'redblack' ? { nose_plastic: 0x1a1a1c } : null, lods: [0, 12, 35] }),
    size: [1.50, 0.94, 0.95], feet: [[0.49, -0.375], [0.49, 0.375], [-0.495, -0.36], [-0.495, 0.36]] },
  quad: { build: quad, size: [1.50, 0.94, 0.95], feet: [[0.49, -0.375], [0.49, 0.375], [-0.495, -0.36], [-0.495, 0.36]] },
  /* Henry (Dec 11-12: "start adding the blender tasks to our workflow"; T109, Dec 23): the Blender utility ATV (assets/atv-utility) over the T094 procedural
     one, which stays as stand-in and fallback. Only in the dark green of photo 8b8fbbda47: another colour keeps the procedural one. */
  atvUtility: { build: o => o.color != null ? atvUtility(o) : gltfAsset('atv-utility', atvUtility(o), { lods: [0, 12, 35] }), size: [1.905, 1.07, 1.03], feet: [[0.545, -0.43], [0.545, 0.43], [-0.585, -0.39], [-0.585, 0.39]] },
  bunker: { build: bunker, size: [1.8, 1.6, 1.2], feet: o => o.shape === 'brick' ? [[0.8, -0.5], [0.8, 0.5], [-0.8, -0.5], [-0.8, 0.5]] : [[0.4, -0.4], [0.4, 0.4], [-0.4, -0.4], [-0.4, 0.4]] },
  /* T109 (Dec 23): the Blender dirt bikes (assets/dirtbike, sizes 50 / 80 / 100, one file set per size) over the T094 procedural ones. number shows one of the
     camp's own plate numbers (5, 9, 14B, 14C); none = a plain white plate. The older yellow bike (7bbb261a56) stays procedural. */
  dirtbike: { build: o => { const z = [50, 80].includes(+o.size) ? +o.size : 100; return o.variant === 'yellow' ? dirtbike(o) : gltfAsset('dirtbike', dirtbike(o), { files: [0, 1, 2].map(l => `dirtbike_lod${l}_${z}.opt.glb`), only: { '^number_': `number_${o.number}` }, lods: [0, 10, 30] }); },
    size: [1.85, 1.15, 0.80], feet: o => { const [a, k] = { 50: [0.456, 0.8], 80: [0.605, 0.93] }[o.size] || [0.625, 1]; return [[a, 0], [-a, 0], [-0.12 * k, -0.30 * k]]; } },
};

export function buildAsset(name, o = {}) {
  const A = ASSETS[name]; if (!A) throw new Error(`unknown asset '${name}' (model/kinds/assets/index.js)`);
  const g = A.build(o); g.userData.asset = name; g.userData.feet = typeof A.feet === 'function' ? A.feet(o) : A.feet; return g;
}
