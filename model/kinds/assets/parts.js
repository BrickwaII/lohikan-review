// Small geometry helpers shared by the activity assets (model/kinds/assets/*.js). Every asset is built in its own frame:
// front toward local +x, left toward -z, standing on y = 0, metres. Low-poly on purpose (a fleet of them sits in the scene).
/* Henry (Dec 11, T094): "start creating assets of the larger features that are commonly in those locations, so we can start including them". */
import * as THREE from 'three';

const mats = new Map();
// one shared material per colour/finish (so ten quads use the same few materials)
export function mat(color, { rough = 0.6, metal = 0, map = null, key = '' } = {}) {
  const k = `${color}|${rough}|${metal}|${key}`;
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, map }));
  return mats.get(k);
}

export function box(g, M, x0, x1, y0, y1, z0, z1) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), M); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.add(m); return m;
}

// a tube/rod from point a to point b ([x, y, z]), radius r
export function rod(g, M, a, b, r = 0.015, seg = 6) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, seg), M); m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); g.add(m); return m;
}

// a side profile (points [x, y] in the x-y plane) extruded across the vehicle, z from z0 to z1
export function prism(g, M, pts, z0, z1) {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, steps: 1 }); geo.translate(0, 0, z0);
  const m = new THREE.Mesh(geo, M); g.add(m); return m;
}

// a wheel standing on the ground: tyre (diameter d, width w) with a rim, axle along z, centred at x, z
export function wheel(g, x, z, d, w, { tyre, rim, knobby = true } = {}) {
  const r = d / 2, T = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, knobby ? 14 : 18), tyre);
  T.rotation.x = Math.PI / 2; T.position.set(x, r, z); g.add(T);
  const R = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, w + 0.01, 10), rim);
  R.rotation.x = Math.PI / 2; R.position.set(x, r, z); g.add(R);
  return T;
}

// a number sticker / plate face: a small canvas texture with a number on it (white plate, black number unless given)
const plates = new Map();
export function numberTex(text, { bg = '#f4f4f0', fg = '#111111' } = {}) {
  const k = `${text}|${bg}|${fg}`; if (plates.has(k)) return plates.get(k);
  let t = null;
  try {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = bg; x.fillRect(0, 0, 64, 64); x.fillStyle = fg; x.font = `bold ${String(text).length > 2 ? 28 : String(text).length > 1 ? 36 : 44}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(String(text), 32, 35); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  } catch (err) { t = null; }
  plates.set(k, t); return t;
}
export function plate(g, text, w, h, pos, rotY = 0, opts = {}) {
  const tex = numberTex(text, opts), M = tex ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }) : mat(0xf4f4f0);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M); m.position.set(...pos); m.rotation.y = rotY; m.userData.offGround = true; g.add(m); return m;
}
