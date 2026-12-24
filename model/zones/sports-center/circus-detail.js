// The inside of the circus from Blender (T155): star walls, posts, blue band, windows, braces, roof timber, deck, floor. The plain web parts are its stand-in.
// Part of the Sports Center + Circus zone; circus-shell, circus-aisles and circus-nave put their parts in `room`, index.js calls hangCircusNave last. Read ./NOTES.md first.
import * as THREE from 'three';
import { CIRCUS_NAVE_GLTF as G } from './data.js';
import { gltfAsset } from '../../kinds/gltf.js';

/* Stand-in parts that look the same become one mesh (T155): it is drawn while the file loads and from far away, and glTF roots are left out of core/batch.js. */
function mergeAlike(group) {
  const sets = new Map(), v = new THREE.Vector3(), nm = new THREE.Matrix3(); group.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(group.matrixWorld).invert(), M = new THREE.Matrix4();
  group.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !m.visible || !m.geometry.attributes.uv) return; const t = m.material, x = t.map, k = [t.type, t.color.getHex(), t.roughness, t.metalness, t.side, t.transparent, t.depthWrite, t.emissive.getHex(), t.emissiveIntensity, !!t.emissiveMap, x ? x.source.uuid + x.repeat.toArray() : ''].join('|');
    if (!sets.has(k)) sets.set(k, []); sets.get(k).push(m); });
  for (const L of sets.values()) { if (L.length < 2 || L[0].material.transparent) continue; const pos = [], nor = [], uvs = [];
    for (const m of L) { const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; M.multiplyMatrices(inv, m.matrixWorld); nm.getNormalMatrix(M);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); uvs.push(u.getX(i), u.getY(i)); } m.parent.remove(m); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); group.add(new THREE.Mesh(g, L[0].material)); }
}

/* Henry (Dec 23, T155): "it would probably be good to prioritize the use of blender to update the models to be more realistic." Same sizes, places, colours and openings as
   the plain parts (all LOCKED lines hold); the file adds what the circus 360 s07 shows on them. Doors, cleats, clock, floodlights, rig, aerials and the net stay as they are. */
export function hangCircusNave(k) {
  const { room, inn, cx0 } = k; mergeAlike(room);
  const hd = new THREE.Group(); hd.name = 'circus-nave (gltf)'; hd.position.set(G.ox + (cx0 - 10), 0, 0); inn.add(hd); room.position.x = -hd.position.x;
  return gltfAsset(G.asset, room, { root: hd, lods: G.lods, eager: false, far: G.far, castShadow: false, receiveShadow: false });
}
