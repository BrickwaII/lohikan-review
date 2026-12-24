// Sports Center + Circus zone (one connected building): builds the whole thing by calling each part in order.
// Parts: hall-exterior, hall-interior, court, canteen, gymnastics, circus-frame, circus-shell, circus-aisles, circus-nave, circus-equipment (+ circus-trapeze, circus-aerials, circus-modes), dance-studio.
// Read ./NOTES.md (Henry's locked decisions) before changing any part.
import * as THREE from 'three';
import { SC, ASSUMPTIONS } from './data.js';
import { makeKit } from './kit.js';
import { buildHallExterior } from './hall-exterior.js';
import { buildHallInterior } from './hall-interior.js';
import { buildIndoorCourt } from './court.js';
import { buildCanteen } from './canteen.js';
import { buildGymnastics } from './gymnastics.js';
import { buildCircusFrame } from './circus-frame.js';
import { buildCircusShell } from './circus-shell.js';
import { buildCircusAisles } from './circus-aisles.js';
import { buildCircusNave } from './circus-nave.js';
import { buildCircusEquipment } from './circus-equipment.js';
import { hangCircusNave } from './circus-detail.js';
import { buildDanceStudio } from './dance-studio.js';
import { hangDoors } from './doors.js';
import { walkSolids } from './walk-solids.js';
export { SC, ASSUMPTIONS };

export function buildSportsCenter(renderer, opts = {}) {
  const kit = makeKit(renderer, opts);
  const { S, root, mat } = kit;
  { const fd = new THREE.Mesh(new THREE.BoxGeometry(S.circX1 - S.westX0 + 0.4, 1.6, 2 * S.halfW + 0.4), new THREE.MeshStandardMaterial({ color: 0x6f6b64, roughness: 0.95 })); fd.position.set((S.westX0 + S.circX1) / 2, -0.81, 0); root.add(fd); }
  const hall = { ...kit }, circus = { ...kit };
  const { inn } = kit, n0 = inn.children.length;   // T042j: see the note at the end
  Object.assign(hall, buildHallExterior(hall));
  Object.assign(hall, buildHallInterior(hall));
  Object.assign(hall, buildIndoorCourt(hall));
  Object.assign(hall, buildCanteen(hall));
  Object.assign(hall, buildGymnastics(hall));
  hangDoors(hall, 'outside', kit.ext); hangDoors(hall, 'hall', inn);   /* Henry (Dec 11, T091): every door on hinges */
  const n1 = inn.children.length;   // T042j: hall parts end here
  Object.assign(circus, buildCircusFrame(circus));
  Object.assign(circus, buildCircusShell(circus));
  Object.assign(circus, buildCircusAisles(circus));
  Object.assign(circus, buildCircusNave(circus));
  Object.assign(circus, buildCircusEquipment(circus));
  hangCircusNave(circus);   /* Henry (Dec 23, T155): the Blender room over its plain stand-in */
  const n2 = inn.children.length;   // T042j: circus parts end here
  Object.assign(circus, buildDanceStudio(circus));
  hangDoors(circus, 'dance', inn);
  /* Henry (Dec 5): quality first (T042j distance culling). The insides of the hall (court, canteen, gymnastics, hall ceilings) and of the dance
     studio are tagged userData.cullIn: the viewer skips drawing them when the camera is > ~45 m from the Sports Center, where its walls hide them.
     The circus inside is never tagged: its north aisle wall and east end are open, so the rig shows from far away. */
  const tag = o => o.traverse(q => { if (q.isMesh) q.userData.cullIn = true; });
  for (let i = n0; i < n1; i++) tag(inn.children[i]); for (let i = n2; i < inn.children.length; i++) tag(inn.children[i]);
  const things = [...inn.children]; root.userData.walkSolids = () => walkSolids(root, { ...circus, furniture: things });   /* Henry (Dec 11, T091): what stops the walker (never drawn) */
  return root;
}
