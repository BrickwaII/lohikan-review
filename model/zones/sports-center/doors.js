// Hinged doors of the Sports Center + Circus (T091): the list is SC_DOORS in ./data.js, the two star-painted circus doors stay in ./circus-aisles.js.
// Part of the Sports Center + Circus zone; called by ./index.js. Read ./NOTES.md before changing.
/* Henry (Dec 11): "we will need to start working on doors ... so that we can have a realistic journey through the camp, instead of just drifting through walls."
   The flat door panels are leaves on hinges now (convention: core/doors.js), in a doorway that goes through every layer of the wall. While all doors of a group
   are shut one merged copy draws them (userData.closedCopy, like the building kit), so shut doors cost one draw call for the outside and one per part inside. */
import * as THREE from 'three';
import { SC_DOORS } from './data.js';

const LEAF = 0.045, RY = { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 };
const RIGHT = { '+z': 'east', '+x': 'north', '-z': 'west', '-x': 'south' };   // the jamb on the right-hand side, seen from the front

// boxes with a colour per side, merged into one geometry
function boxes() {
  const pos = [], nor = [], col = [], c = new THREE.Color(), v = new THREE.Vector3(), n = new THREE.Vector3();
  return {
    add(x0, x1, y0, y1, z0, z1, front, back = front, m = null) {
      const b = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2).toNonIndexed(), p = b.attributes.position, q = b.attributes.normal;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); n.fromBufferAttribute(q, i); if (m) { v.applyMatrix4(m); }
        c.set(n.z < -0.5 ? back : front); if (m) n.transformDirection(m); pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); col.push(c.r, c.g, c.b); } },
    mesh(material, name) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const o = new THREE.Mesh(g, material); o.name = name; return o; },
  };
}

export function hangDoors(k, part, parent) {
  const list = SC_DOORS.filter(d => d.part === part); if (!list.length) return;
  const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), trim = boxes(), shut = boxes(), leaves = new THREE.Group(); leaves.name = 'doors ' + part;
  for (const d of list) {
    const fg = new THREE.Group(); fg.name = 'sc-door ' + d.id; fg.position.set(d.x, 0, d.z); fg.rotation.y = RY[d.front]; fg.updateMatrix(); leaves.add(fg);
    const nl = d.leaves || 1, lw = d.w / nl, back = d.back ?? d.color;
    for (let i = 0; i < nl; i++) {
      const sg = nl === 2 ? (i ? -1 : 1) : d.hinge === RIGHT[d.front] ? -1 : 1;   // +1 = the leaf runs to the right from its hinge
      const leaf = new THREE.Group(); leaf.name = fg.name + ' leaf' + i; leaf.position.set(-sg * d.w / 2, 0, 0); leaf.updateMatrix();
      leaf.userData = { hinge: d.hinge, hingeSign: sg, swing: d.swing, width: lw, height: d.h, axis: 'y', openAngle: sg * (d.swing === 'in' ? 1 : -1) * Math.PI / 2 };
      const one = boxes(), M = fg.matrix.clone().multiply(leaf.matrix), kx = sg * (lw - 0.07), free = nl === 2 ? lw : lw - 0.004;   // two leaves meet without a slit (a walker straight at the seam slipped through)
      for (const [b, m] of [[one, null], [shut, M]]) { b.add(Math.min(0.004 * sg, sg * free), Math.max(0.004 * sg, sg * free), 0.012, d.h - 0.004, -LEAF, 0, d.color, back, m);
        if (nl === 2) b.add(sg > 0 ? lw - 0.02 : -lw, sg > 0 ? lw : 0.02 - lw, 0.02, d.h - 0.01, -LEAF - 0.002, 0.002, 0x201811, 0x201811, m);   // the dark joint between two leaves
        for (const [z0, z1] of [[0, 0.05], [-LEAF - 0.05, -LEAF]]) b.add(kx - 0.025, kx + 0.025, 0.97, 1.02, z0, z1, 0xb9b4a6, 0xb9b4a6, m); }   // knobs
      const mesh = one.mesh(paint, 'leaf'); mesh.userData.doorLeaf = true; mesh.visible = false; leaf.add(mesh); fg.add(leaf);
    }
    // the doorway: jambs and lintel through the wall (depth d.deep), trim round it on both faces
    const w = d.w / 2, D = d.deep, m = fg.matrix;
    trim.add(-w - 0.04, -w, 0, d.h + 0.04, -D, -0.002, d.jamb, d.jamb, m); trim.add(w, w + 0.04, 0, d.h + 0.04, -D, -0.002, d.jamb, d.jamb, m); trim.add(-w, w, d.h, d.h + 0.04, -D, -0.002, d.jamb, d.jamb, m);
    trim.add(-w, w, -0.03, 0.014, -D, 0, d.jamb, d.jamb, m);   // sill: no slit under the shut door
    for (const [c, z0, z1] of [[d.trimFront, 0, 0.02], [d.trimBack, -D - 0.02, -D]]) if (c != null) { const t = 0.08;
      trim.add(-w - t, -w, 0, d.h + t, z0, z1, c, c, m); trim.add(w, w + t, 0, d.h + t, z0, z1, c, c, m); trim.add(-w, w, d.h, d.h + t, z0, z1, c, c, m); }
  }
  const closed = shut.mesh(paint, 'doors ' + part + ' shut'); closed.userData = { doorsClosed: true, noCollide: true }; leaves.userData = { closedCopy: closed };
  const g = new THREE.Group(); g.name = 'sc-doors ' + part; g.add(trim.mesh(paint, 'doorways ' + part), closed, leaves); parent.add(g);
}

/* An upright wall from [x, z] a to b with doorways: doors = the ids of SC_DOORS that cut it. top = height, or [height at a, height at b]. The texture runs exactly as on
   kit.js quad (metres / uvScale), so the wall around the doorway looks as before. */
export function wallWithDoors(a, b, top, doors, material, uvScale = [1, 1], y0 = 0) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, [ta, tb] = Array.isArray(top) ? top : [top, top], pos = [], uv = [];
  const T = s => ta + (tb - ta) * s / L, P = (s, y) => { pos.push(a[0] + ux * s, y, a[1] + uz * s); uv.push(s / uvScale[0], y / uvScale[1]); };
  const piece = (s0, s1, yb) => { if (s1 - s0 < 1e-4) return; P(s0, yb); P(s1, yb); P(s1, T(s1)); P(s0, yb); P(s1, T(s1)); P(s0, T(s0)); };
  let s = 0; for (const h of doors.map(id => SC_DOORS.find(d => d.id === id)).map(d => ({ d, c: (d.x - a[0]) * ux + (d.z - a[1]) * uz })).sort((p, q) => p.c - q.c)) {
    piece(s, h.c - h.d.w / 2, y0); piece(h.c - h.d.w / 2, h.c + h.d.w / 2, Math.max(y0, h.d.h)); s = h.c + h.d.w / 2; }
  piece(s, L, y0);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  return new THREE.Mesh(g, material);
}
// a doorway as a hole [u0, y0, u1, y1] in a flat shape whose x runs along the wall (sign = -1 when the shape's x runs the other way)
export const doorHole = (id, sign = 1) => { const d = SC_DOORS.find(q => q.id === id), c = sign * (d.front[1] === 'x' ? d.z : d.x); return [c - d.w / 2, 0.01, c + d.w / 2, d.h]; };
export const holePath = ([a, b, c, d]) => { const h = new THREE.Path(); h.moveTo(a, b); h.lineTo(c, b); h.lineTo(c, d); h.lineTo(a, d); h.lineTo(a, b); return h; };
