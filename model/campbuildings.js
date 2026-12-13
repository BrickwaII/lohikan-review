// Facade kept so existing imports keep working. The model now lives in:
//   core/building.js  - the building kit (builds any building from a config)
//   kinds/<type>.js   - one builder per outdoor-object kind (pool, fence, benches, ...)
//   zones/<zone>/     - the data for each area of camp (positions, sizes, Henry's decisions) + NOTES.md
export { buildCampBuilding } from './core/building.js';
export { buildExtra } from './kinds/index.js';
export { EXTRAS, BUILDINGS } from './zones/index.js';
export { settleToTerrain, runUnderframe } from './core/settle.js';   // Henry (Dec 10, physics): ground parts meet the terrain (T059)
export { makeDoors } from './core/doors.js';   // Henry (Dec 11, T083): doors that open and close
export { batchStatic, HIDDEN_LAYER } from './core/batch.js';   // Henry (Dec 5): quality first; fewer draw calls, same picture (T042b)
export { distanceCull } from './core/cull.js';   // Henry (Dec 13): "Let me know if adding culling ... would help": far interiors / tiny details not drawn (T042j)
