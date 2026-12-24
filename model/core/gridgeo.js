/* Henry (Dec 5): "Speed shouldn't be the top priority, quality should be, but maybe we can make improvements by how the model is shown to the viewer."
   T181 (Dec 23): building the two terrain grids (1.2 M points) went through three.js' general code, one small object per point. The same grids and the same
   sunlight directions from plain loops, ~5x faster. Every number is the same, bit for bit (tools/tests/gridgeo_test.mjs). */
import * as THREE from 'three';

/* = new PlaneGeometry(width, height, nx-1, ny-1) turned flat (rotateX(-90 deg)), heights still 0, without normals: groundNormals() makes them once the heights are in */
export function groundGrid(width, height, nx, ny) {
  const P = new Float32Array(nx * ny * 3), UV = new Float32Array(nx * ny * 2), I = new Uint32Array((nx - 1) * (ny - 1) * 6), gx = nx - 1, gy = ny - 1, sw = width / gx, sh = height / gy, hw = width / 2, hh = height / 2;
  let i = 0, u = 0, k = 0;
  for (let y = 0; y < ny; y++) { const z = y * sh - hh, v = 1 - y / gy; for (let x = 0; x < nx; x++) { P[i] = x * sw - hw; P[i + 2] = z; i += 3; UV[u++] = x / gx; UV[u++] = v; } }
  for (let y = 0; y < gy; y++) for (let x = 0; x < gx; x++) { const a = x + nx * y, b = a + nx; I[k++] = a; I[k++] = b; I[k++] = a + 1; I[k++] = b; I[k++] = b + 1; I[k++] = a + 1; }
  const g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(I, 1)); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nx * ny * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(UV, 2));
  return g;
}

/* = geometry.computeVertexNormals() for a geometry with an index */
export function groundNormals(g) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array; N.fill(0);
  for (let t = 0; t < I.length; t += 3) { const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2];
    const bx = P[b], by = P[b + 1], bz = P[b + 2], cx = P[c] - bx, cy = P[c + 1] - by, cz = P[c + 2] - bz, ax = P[a] - bx, ay = P[a + 1] - by, az = P[a + 2] - bz;
    const x = cy * az - cz * ay, y = cz * ax - cx * az, z = cx * ay - cy * ax;
    N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z; }
  for (let i = 0; i < N.length; i += 3) { const x = N[i], y = N[i + 1], z = N[i + 2], s = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); N[i] = x * s; N[i + 1] = y * s; N[i + 2] = z * s; }
}
