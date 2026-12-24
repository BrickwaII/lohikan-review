// Ground tiles (T164): the two terrain meshes drawn as tiles that are skipped when off-screen and use fewer triangles far away.
/* Henry (Dec 5): "Speed shouldn't be the top priority, quality should be, but maybe we can make improvements by how the model is shown to the
   viewer." Until T164 the core (1.5 m) and outer (3.2 km) terrain were one mesh each: 3.6 M triangles in every view, also behind the camera.
   groundTiles() cuts a grid mesh into tiles of 128 x 128 cells. All tiles share the vertex positions and normals of the full mesh (nothing is
   copied or moved); each tile only has its own list of triangles per level, made the first time that level is wanted:
   - level 0 = exactly the triangles of the full mesh, so near the camera the picture is the same as before;
   - levels 1.. leave out vertices whose absence moves the surface by at most `tol` metres and changes its sunlight by a few percent (right-
     triangle meshes, as in Evans 1997 / mapbox "martini").
   A level is drawn only where its tolerance is under half a pixel (counted on a picture at least 1080 px high, sharper on sharper screens), so
   the change of level cannot be seen. No cracks: every tile keeps every vertex on its border at every level, so neighbours always share them.
   `pin` marks ground that something lies or stands on (roads, lawns, courts, buildings, the lake shore): there no level moves the surface more
   than PIN_M, less than the 0.12 m the roads are drawn above the ground.
   Drawing only: groundZ, walking, settling and every tool read the height arrays, not these meshes. Rays (dropping the walker on the map) test
   level 0. off() draws level 0 everywhere (Real photos, ?ground=0 for a comparison). The levels depend only on the camera position, its field of
   view and the picture height, so the same camera always gives the same picture. */
import * as THREE from 'three';
import { giveAway, dropIndex } from './slim.js';

const T = 128, N = T + 1, PIN_M = 0.04, NEVER = 1e9, MIN_PX = 0.5, REF_H = 1080;
let TRI = null;   // per triangle that can still be split, smallest last: its corners a, b and right-angle corner c, and as grid numbers: a, b, c, the middle m of a-b, the middles l, r of its short sides (-1 = its halves are the smallest)
const S = 14;
function triangles() {
  if (TRI) return TRI;
  const out = []; let row = [[0, 0, T, T, T, 0], [T, T, 0, 0, 0, T]];
  while (row.length) { const next = [];
    for (const t of row) { const [ax, ay, bx, by, cx, cy] = t; if ((ax + bx) & 1 || (ay + by) & 1) continue;
      const mx = (ax + bx) >> 1, my = (ay + by) >> 1, split = !((ax + cx) & 1 || (ay + cy) & 1);
      out.push(Math.min(ax, bx, cx), Math.min(ay, by, cy), Math.max(ax, bx, cx), Math.max(ay, by, cy), mx, my, ay * N + ax, by * N + bx, cy * N + cx, my * N + mx,
        split ? ((ay + cy) >> 1) * N + ((ax + cx) >> 1) : -1, split ? ((by + cy) >> 1) * N + ((bx + cx) >> 1) : -1, 0, 0);
      next.push([cx, cy, ax, ay, mx, my], [bx, by, cx, cy, mx, my]); }
    row = next; }
  return TRI = Int16Array.from(out);
}

/* mesh: a THREE.Mesh on a PlaneGeometry grid of nx x ny vertices. opts: tol = metres per level; pin, hidden = Uint8Array per vertex (hidden:
   a triangle with three hidden corners is never drawn); sun = direction to the sun. The mesh itself is taken out of the scene. */
export function groundTiles(scene, mesh, nx, ny, opts) {
  const g = mesh.geometry, P = g.attributes.position.array, NR = g.attributes.normal.array, { tol, pin, hidden, sun, slim } = opts, tri = triangles(), ns = g.attributes.normal.itemSize, nk = g.attributes.normal.normalized ? 1 / 127 : 1;   // T200: phones store directions in 4 bytes (core/slim.js)
  const light = new Float32Array(nx * ny); for (let i = 0; i < light.length; i++) light[i] = Math.max(0, (NR[ns * i] * sun.x + NR[ns * i + 1] * sun.y + NR[ns * i + 2] * sun.z) * nk);
  // sunlight error -> metres, so one number per vertex decides: 1.5% light counts like 6 cm, 7% like 1 m
  const lightErr = new Float32Array(2050); for (let i = 0; i < 2050; i++) lightErr[i] = 0.06 * Math.pow(i / 1024 / 0.015, 1.83);   // a table: this runs a million times at load
  const group = new THREE.Group(); group.name = 'ground ' + (mesh.name || ''); group.position.copy(mesh.position); group.updateMatrixWorld(true);
  const bits = new Uint8Array(N * N), HT = new Float32Array(N * N), LT = new Float32Array(N * N), PT = new Uint8Array(N * N), HD = new Uint8Array(N * N), stack = new Int32Array(6 * 64), tiles = [];
  const buf = new Uint32Array(T * T * 6); let n = 0;
  // the triangles of one level of a tile (0 = all, else tolerance t), made the first time that level is wanted (~1 ms) and kept
  const level0 = (o0, w, h) => { n = 0;
    for (let y = 0; y < h; y++) for (let x = 0, a = o0 + y * nx; x < w; x++, a++) {   // the same triangles as PlaneGeometry
      const b = a + nx, hb = hidden && hidden[b], hd = hidden && hidden[a + 1];
      if (!(hb && hd && hidden[a])) { buf[n] = a; buf[n + 1] = b; buf[n + 2] = a + 1; n += 3; } if (!(hb && hd && hidden[b + 1])) { buf[n] = b; buf[n + 1] = b + 1; buf[n + 2] = a + 1; n += 3; } }
    return buf.slice(0, n); };
  const coarse = (o0, w, h, E, t) => { n = 0; const at = (x, y) => o0 + y * nx + x;
    let s = 12; stack[0] = 0; stack[1] = 0; stack[2] = T; stack[3] = T; stack[4] = T; stack[5] = 0; stack[6] = T; stack[7] = T; stack[8] = 0; stack[9] = 0; stack[10] = 0; stack[11] = T;
    while (s) { s -= 6; const ax = stack[s], ay = stack[s + 1], bx = stack[s + 2], by = stack[s + 3], cx = stack[s + 4], cy = stack[s + 5];
      if ((ax >= w && bx >= w && cx >= w) || (ay >= h && by >= h && cy >= h)) continue;
      const mx = (ax + bx) >> 1, my = (ay + by) >> 1;
      if (!((ax + bx) & 1 || (ay + by) & 1) && E[my * N + mx] > t) { stack[s] = bx; stack[s + 1] = by; stack[s + 2] = cx; stack[s + 3] = cy; stack[s + 4] = mx; stack[s + 5] = my; stack[s + 6] = cx; stack[s + 7] = cy; stack[s + 8] = ax; stack[s + 9] = ay; stack[s + 10] = mx; stack[s + 11] = my; s += 12; }
      else { const a = at(ax, ay), b = at(bx, by), c = at(cx, cy); if (!(hidden && hidden[a] && hidden[b] && hidden[c])) { buf[n] = a; buf[n + 1] = b; buf[n + 2] = c; n += 3; } } }
    return buf.slice(0, n); };
  for (let ty = 0; ty < ny - 1; ty += T) for (let tx = 0; tx < nx - 1; tx += T) {
    const w = Math.min(T, nx - 1 - tx), h = Math.min(T, ny - 1 - ty), o0 = ty * nx + tx;
    let y0 = Infinity, y1 = -Infinity; HD.fill(0);
    for (let y = 0; y <= h; y++) for (let x = 0, i = o0 + y * nx, k = y * N; x <= w; x++, i++, k++) { const v = P[3 * i + 1]; HT[k] = v; LT[k] = light[i]; if (pin) PT[k] = pin[i]; if (hidden) HD[k] = hidden[i]; if (v < y0) y0 = v; if (v > y1) y1 = v; }
    if (hidden) { let all = 1; for (let y = 0; y <= h && all; y++) for (let x = 0; x <= w; x++) if (!HD[y * N + x]) { all = 0; break; } if (all) continue; }
    // error of leaving out each vertex, smallest triangles first; a vertex counts at least as much as the ones that need it
    const E = new Float32Array(N * N); bits.fill(0);
    for (let k = tri.length - S; k >= 0; k -= S) {
      if (tri[k] >= w || tri[k + 1] >= h) continue;   // outside the grid
      const mx = tri[k + 4], my = tri[k + 5], a = tri[k + 6], b = tri[k + 7], m = tri[k + 9], l = tri[k + 10], r = tri[k + 11], over = tri[k + 2] > w || tri[k + 3] > h;
      let e = 0; if (l >= 0) { e = E[l]; if (E[r] > e) e = E[r]; }
      if (over || mx === 0 || my === 0 || mx === w || my === h) e = NEVER;   // tile borders keep every vertex
      if (hidden) { let q = l >= 0 ? bits[l] | bits[r] : 0; if (over) q |= 3; else q |= (HD[a] ? 1 : 2) | (HD[b] ? 1 : 2) | (HD[tri[k + 8]] ? 1 : 2) | (HD[m] ? 1 : 2); bits[m] |= q; if (q === 3) e = NEVER; }
      if (e < NEVER) { let dz = HT[m] - (HT[a] + HT[b]) / 2, d = LT[m] - (LT[a] + LT[b]) / 2; if (dz < 0) dz = -dz; if (d < 0) d = -d;
        if (dz > PIN_M && pin && PT[m]) e = NEVER; else { if (dz > e) e = dz; const q = lightErr[Math.ceil(d * 1024)]; if (q > e) e = q; } }
      if (e > E[m]) E[m] = e;
    }
    const geo = new THREE.BufferGeometry(); for (const k of Object.keys(g.attributes)) geo.setAttribute(k, g.attributes[k]);
    const i0 = 3 * o0, i1 = 3 * (o0 + h * nx + w), box = new THREE.Box3(new THREE.Vector3(P[i0], y0, P[i0 + 2]), new THREE.Vector3(P[i1], y1, P[i1 + 2]));
    geo.boundingBox = box; geo.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    const o = new THREE.Mesh(geo, mesh.material); o.name = 'ground tile'; o.receiveShadow = mesh.receiveShadow; o.castShadow = false; o.matrixAutoUpdate = false; o.userData.noPanoPaint = true; group.add(o);
    const made = [], fresh = k => new THREE.BufferAttribute(k ? coarse(o0, w, h, E, tol[k - 1]) : level0(o0, w, h), 1), index = slim ? fresh : k => made[k] || (made[k] = fresh(k));   // T200: a phone keeps only the level it shows
    const tile = { o, geo, index, level: -1, box: box.clone().translate(group.position) }; tiles.push(tile);
    if (slim) o.raycast = () => {}; else o.raycast = function (rc, hits) { if (!rc.ray.intersectsBox(tile.box)) return; const was = geo.index; geo.index = index(0); THREE.Mesh.prototype.raycast.call(this, rc, hits); geo.index = was; };
  }
  scene.add(group); group.updateMatrixWorld(true); mesh.removeFromParent(); g.setIndex(null);   /* Henry (Dec 24, T200): the whole mesh's own list of triangles (20 MB each) is not drawn any more */
  const set = (t, k) => { if (t.level === k) return; t.level = k; if (slim) dropIndex(t.geo); t.geo.setIndex(t.index(k)); if (slim) giveAway(t.geo.index); };
  /* T200: on phones the page keeps no copy of the ground's corners: a ray (dropping the walker) walks down to the terrain heights instead. slim(x, z) = height there */
  if (slim) { for (const k of Object.keys(g.attributes)) giveAway(g.attributes[k]);
    const v = new THREE.Vector3(); if (opts.ray !== false) group.raycast = (rc, hits) => { const over = t => { rc.ray.at(t, v); return v.y - slim(v.x, v.z); }; let t0 = 0, f0 = over(0); if (f0 < 0) return;
      for (let i = 0; i < 4000; i++) { const t1 = t0 + Math.max(0.5, Math.min(60, f0 * 0.5)); if (t1 > 7000) return; const f1 = over(t1);
        if (f1 < 0) { let a = t0, b = t1; for (let q = 0; q < 24; q++) { const m = (a + b) / 2; if (over(m) < 0) b = m; else a = m; } if (b >= rc.near && b <= rc.far) hits.push({ distance: b, point: rc.ray.at(b, new THREE.Vector3()), object: tiles[0].o }); return; }
        t0 = t1; f0 = f1; } }; }
  for (const t of tiles) t.geo.setIndex(new THREE.BufferAttribute(new Uint32Array(0), 1));   // until the first update()
  const last = new THREE.Vector4(NaN); let on = true;
  return { group, tiles, tol,
    update(camera, height) { if (!on) return;
      const k = Math.max(REF_H, height) / (2 * Math.tan(camera.fov * Math.PI / 360)) / MIN_PX, p = camera.position;   // metres of distance per metre of tolerance
      if (last.x === p.x && last.y === p.y && last.z === p.z && last.w === k) return; last.set(p.x, p.y, p.z, k);
      for (const t of tiles) { const d = t.box.distanceToPoint(p); let q = 0; while (q < tol.length && tol[q] * k <= d) q++; set(t, q); } },
    on() { on = true; last.x = NaN; }, off() { on = false; for (const t of tiles) set(t, 0); } };
}

/* Henry (Dec 5): quality first (T164): roads, lawns and fields are one mesh per surface (0.8 M triangles in every view). surfaceTiles() cuts them into
   cells of `size` metres, same vertices and same order of triangles inside a cell, so the parts behind the camera are skipped. Shapes of one surface
   that overlap have the same photo at the same place, so it does not matter which cell is drawn first. Surfaces that share a drawing
   order (lawn and field; dirt and ruts; paved and concrete) were sorted by the distance of the whole mesh's centre: update() keeps exactly that. */
export function surfaceTiles(scene, meshes, size = 128, slim = false) {
  const types = [];
  for (const m of meshes) {
    const g = m.geometry, P0 = g.attributes.position.array, X = g.index?.array, nt = (X ? X.length : P0.length / 3) / 3, cells = new Map();   // T200: with shared corners (phones, core/slim.js) the index says which corner
    const P = X ? { x: (t, k) => P0[3 * X[3 * t + k]], z: (t, k) => P0[3 * X[3 * t + k] + 2] } : { x: (t, k) => P0[9 * t + 3 * k], z: (t, k) => P0[9 * t + 3 * k + 2] };
    for (let t = 0; t < nt; t++) { const k = Math.floor((P.x(t, 0) + P.x(t, 1) + P.x(t, 2)) / 3 / size) + ',' + Math.floor((P.z(t, 0) + P.z(t, 1) + P.z(t, 2)) / 3 / size); let c = cells.get(k); if (!c) cells.set(k, c = []); c.push(t); }
    if (!g.boundingSphere) g.computeBoundingSphere(); const tiles = [];
    for (const list of cells.values()) { const q = new THREE.BufferGeometry(); for (const k of Object.keys(g.attributes)) q.setAttribute(k, g.attributes[k]);   // shared, not copied
      const I = new Uint32Array(list.length * 3), box = new THREE.Box3(), v = new THREE.Vector3(); let j = 0; for (const t of list) for (let i = 3 * t; i < 3 * t + 3; i++) { const c = X ? X[i] : i; I[j++] = c; box.expandByPoint(v.set(P0[3 * c], P0[3 * c + 1], P0[3 * c + 2])); }
      q.setIndex(new THREE.BufferAttribute(I, 1)); q.boundingBox = box; q.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
      const o = new THREE.Mesh(q, m.material); o.name = m.name; o.receiveShadow = m.receiveShadow; o.renderOrder = m.renderOrder; o.userData.noPanoPaint = true; scene.add(o);   // Real photos skipped the ground by its size (> 120 m); a tile is smaller, so say it
      if (slim) { o.raycast = () => {}; giveAway(q.index); } tiles.push(o); }
    if (slim) { for (const k of Object.keys(g.attributes)) giveAway(g.attributes[k]); dropIndex(g); }   // T200
    types.push({ tiles, order: m.renderOrder, id: m.id, center: g.boundingSphere.center.clone().applyMatrix4(m.matrixWorld), depth: 0 }); m.removeFromParent(); }
  const f = new THREE.Vector3();
  return { types, update(camera) { camera.getWorldDirection(f); for (const t of types) t.depth = t.center.dot(f);
    for (const t of types) { let r = 0; for (const u of types) if (u !== t && u.order === t.order && (u.depth > t.depth || (u.depth === t.depth && u.id < t.id))) r++;
      const ro = t.order + r * 0.1; if (t.tiles[0].renderOrder !== ro) for (const o of t.tiles) o.renderOrder = ro; } } };
}
