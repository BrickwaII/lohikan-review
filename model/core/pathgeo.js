/* Henry (Dec 5): "Speed shouldn't be the top priority, quality should be, but maybe we can make improvements by how the model is shown to the viewer."
   T181 (Dec 23): the roads, lawns and fields took ~11 s of the page's load. Three fast forms of work the page already did; every number that comes
   out is the same as before, bit for bit (tools/tests/pathgeo_test.mjs compares them with the old formulas on the real paths.json):
   - outlineIndex: distance to an outline / inside test, looking only at the outline edges near the point instead of at all of them;
   - tessellate: three.js' TessellateModifier for bare positions, without its vector objects, normals and uvs (the page throws those away);
   - firstOf: which corners of a triangle soup are the same point, so each point is worked out once instead of once per triangle (~6x). */

/* rings: [[x,y],...] closed outlines (outer + holes). near(x,y,cap) = distance to the nearest edge; when that is >= cap any number >= cap may come back. */
export function outlineIndex(rings) {
  const SG = []; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const r of rings) for (let k = 0, n = r.length; k < n; k++) { const [ax, ay] = r[k], [bx, by] = r[(k + 1) % n]; SG.push(ax, ay, bx, by);
    x0 = Math.min(x0, ax); y0 = Math.min(y0, ay); x1 = Math.max(x1, ax); y1 = Math.max(y1, ay); }
  const S = Float64Array.from(SG), m = S.length / 4, w = x1 - x0, h = y1 - y0;
  const gc = Math.max(2, Math.sqrt(w * h / Math.max(1, m)) / 2), nx = Math.max(1, Math.ceil(w / gc)), ny = Math.max(1, Math.ceil(h / gc));
  const ci = (v, o, n) => Math.min(n - 1, Math.max(0, Math.floor((v - o) / gc))), cells = Array.from({ length: nx * ny }, () => []), rows = Array.from({ length: ny }, () => []);
  for (let j = 0; j < S.length; j += 4) { const i0 = ci(Math.min(S[j], S[j + 2]), x0, nx), i1 = ci(Math.max(S[j], S[j + 2]), x0, nx), j0 = ci(Math.min(S[j + 1], S[j + 3]), y0, ny), j1 = ci(Math.max(S[j + 1], S[j + 3]), y0, ny);
    for (let r = j0; r <= j1; r++) { rows[r].push(j); for (let c = i0; c <= i1; c++) cells[r * nx + c].push(j); } }
  const seen = new Int32Array(m); let stamp = 0;
  function near(px, py, cap = Infinity) {
    let dm = 1e18; const cx = Math.floor((px - x0) / gc), cy = Math.floor((py - y0) / gc); stamp++;
    for (let R = 0; ; R++) {
      for (let yy = Math.max(0, cy - R), ye = Math.min(ny - 1, cy + R); yy <= ye; yy++) { const full = R === 0 || yy === cy - R || yy === cy + R;
        for (let xx = cx - R; xx <= cx + R; xx += full ? 1 : 2 * R) { if (xx < 0 || xx >= nx) continue;
          const L = cells[yy * nx + xx];
          for (let q = 0; q < L.length; q++) { const j = L[q]; if (seen[j >> 2] === stamp) continue; seen[j >> 2] = stamp;
            const ax = S[j], ay = S[j + 1], ex = S[j + 2] - ax, ey = S[j + 3] - ay, l2 = ex * ex + ey * ey;
            const s = l2 > 0 ? Math.min(1, Math.max(0, ((px - ax) * ex + (py - ay) * ey) / l2)) : 0, qx = px - ax - s * ex, qy = py - ay - s * ey, d2 = qx * qx + qy * qy; if (d2 < dm) dm = d2; } } }
      // every edge not yet tested lies wholly outside the searched box: stop once the best is closer than the box's nearest open side
      let bd = 1e18; if (cx - R > 0) bd = Math.min(bd, px - (x0 + (cx - R) * gc)); if (cx + R < nx - 1) bd = Math.min(bd, x0 + (cx + R + 1) * gc - px);
      if (cy - R > 0) bd = Math.min(bd, py - (y0 + (cy - R) * gc)); if (cy + R < ny - 1) bd = Math.min(bd, y0 + (cy + R + 1) * gc - py);
      if (bd >= 1e18 || (bd > 1e-3 && (bd - 1e-3 >= cap || dm < (bd - 1e-3) * (bd - 1e-3)))) return Math.sqrt(dm); } }
  /* even-odd test; same corner order as the page's old inRings: a = this corner, b = the one before it */
  function inside(px, py) { if (!(py >= y0 && py <= y1 && px <= x1)) return false; let c = false; const L = rows[ci(py, y0, ny)];
    for (let q = 0; q < L.length; q++) { const j = L[q], bx = S[j], by = S[j + 1], ax = S[j + 2], ay = S[j + 3]; if ((ay > py) !== (by > py) && px < (bx - ax) * (py - ay) / (by - ay) + ax) c = !c; }
    return c; }
  return { near, inside };
}

/* p: flat triangle soup (x,y,z x 3 per triangle). Splits the longest side of every triangle longer than maxEdge, in the same order as TessellateModifier. */
export function tessellate(p, maxEdge, maxIterations) {
  const M = maxEdge * maxEdge; let src = p, more = true;
  for (let it = 0; more && it < maxIterations; it++) { more = false; const out = []; 
    for (let i = 0; i < src.length; i += 9) {
      const ax = src[i], ay = src[i + 1], az = src[i + 2], bx = src[i + 3], by = src[i + 4], bz = src[i + 5], cx = src[i + 6], cy = src[i + 7], cz = src[i + 8];
      let dx = ax - bx, dy = ay - by, dz = az - bz; const ab = dx * dx + dy * dy + dz * dz;
      dx = bx - cx; dy = by - cy; dz = bz - cz; const bc = dx * dx + dy * dy + dz * dz;
      dx = ax - cx; dy = ay - cy; dz = az - cz; const ac = dx * dx + dy * dy + dz * dz;
      if (!(ab > M || bc > M || ac > M)) { out.push(ax, ay, az, bx, by, bz, cx, cy, cz); continue; }
      more = true;
      if (ab >= bc && ab >= ac) { const mx = ax + (bx - ax) * 0.5, my = ay + (by - ay) * 0.5, mz = az + (bz - az) * 0.5; out.push(ax, ay, az, mx, my, mz, cx, cy, cz, mx, my, mz, bx, by, bz, cx, cy, cz); }
      else if (bc >= ab && bc >= ac) { const mx = bx + (cx - bx) * 0.5, my = by + (cy - by) * 0.5, mz = bz + (cz - bz) * 0.5; out.push(ax, ay, az, bx, by, bz, mx, my, mz, mx, my, mz, cx, cy, cz, ax, ay, az); }
      else { const mx = ax + (cx - ax) * 0.5, my = ay + (cy - ay) * 0.5, mz = az + (cz - az) * 0.5; out.push(ax, ay, az, bx, by, bz, mx, my, mz, mx, my, mz, bx, by, bz, cx, cy, cz); } }
    src = out; }
  return Float32Array.from(src);
}

/* for every vertex the number of the first vertex at exactly the same x,y (itself when it is the first) */
export function firstOf(p) {
  const n = p.length / 3, out = new Int32Array(n), u = new Uint32Array(p.buffer, p.byteOffset, p.length); let size = 16; while (size < 2 * n) size *= 2;
  const tab = new Int32Array(size).fill(-1), mask = size - 1;
  for (let i = 0; i < n; i++) { const a = u[3 * i], b = u[3 * i + 1]; let h = Math.imul(a, 0x9E3779B1) ^ Math.imul(b, 0x85EBCA77); h = (h ^ (h >>> 15)) & mask;
    for (;;) { const t = tab[h]; if (t < 0) { tab[h] = i; out[i] = i; break; } if (u[3 * t] === a && u[3 * t + 1] === b) { out[i] = t; break; } h = (h + 1) & mask; } }
  return out;
}
