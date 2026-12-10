// Outdoor object kind 'dirttrack' (used by EXTRAS entries with type: 'dirttrack').
import * as THREE from 'three';

export function dirttrack(e, g) {   // dirt ribbons along ellipses [cx, cz, a, b, width, tyreEdges]; tyre walls as instanced rings
    const P0 = new THREE.Group(); P0.position.y = e.lift || 0; g.add(P0); const dirt = new THREE.MeshStandardMaterial({ color: 0xc8a982, roughness: 1, side: THREE.DoubleSide });
    const tyreGeo = new THREE.TorusGeometry(0.35, 0.13, 6, 10); tyreGeo.rotateX(Math.PI / 2); const tyres = [];
    for (const [cx, cz, A, B, W, edges] of e.loops || []) { const N = 200, pos = [], idx = [];
      for (let i = 0; i <= N; i++) { const t = i / N * Math.PI * 2, c = Math.cos(t), sn = Math.sin(t);
        let nx = c / A, nz = sn / B; const nl = Math.hypot(nx, nz); nx /= nl; nz /= nl; const x = cx + A * c, z = cz + B * sn;
        pos.push(x - nx * W / 2, 0.03, z - nz * W / 2, x + nx * W / 2, 0.03, z + nz * W / 2);
        if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
        if (edges) for (const sg of [-1, 1]) tyres.push([x + sg * nx * (W / 2 + 0.3), z + sg * nz * (W / 2 + 0.3)]); }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setIndex(idx); gg.computeVertexNormals(); P0.add(new THREE.Mesh(gg, dirt)); }
    /* Henry (Dec 9): the quad track is two oval lanes (his drawing) with stacked tyre walls along both edges of the outer lane
       (real 360 s08, photos 973a9c1486 / 22a24f4521). e.tyreRings: [{ c: [dx, dy] map offset of the centre from e.map, a, b (semi-axes, m),
       ang (deg, map frame, +x east, counter-clockwise), gap: [fromDeg, toDeg] (ellipse parameter range left open, e.g. the entrance),
       dz: ground height above e.map's ground every 360/dz.length deg of the parameter }]. Tyres ~0.72 m apart, e.rows high (default 2). */
    for (const r of e.tyreRings || []) { const ca = Math.cos(r.ang * Math.PI / 180), sa = Math.sin(r.ang * Math.PI / 180), n = r.dz.length;
      const per = Math.PI * (3 * (r.a + r.b) - Math.sqrt((3 * r.a + r.b) * (r.a + 3 * r.b))), N = Math.round(per / 0.72);
      for (let i = 0; i < N; i++) { const deg = i / N * 360; if (r.gap && deg >= r.gap[0] && deg <= r.gap[1]) continue;
        const t = deg * Math.PI / 180, x = r.a * Math.cos(t), y = r.b * Math.sin(t), dx = r.c[0] + x * ca - y * sa, dy = r.c[1] + x * sa + y * ca;
        const f = deg / 360 * n, k = Math.floor(f) % n, h = r.dz[k] * (1 - (f - Math.floor(f))) + r.dz[(k + 1) % n] * (f - Math.floor(f));
        tyres.push([dx, -dy, h]); } }
    if (tyres.length) { const rows = e.rows || 2, im = new THREE.InstancedMesh(tyreGeo, new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.9 }), tyres.length * rows); const m4 = new THREE.Matrix4(); let k = 0;
      for (const [x, z, h = 0] of tyres) for (let j = 0; j < rows; j++) { m4.makeTranslation(x, h + 0.13 + 0.26 * j, z); im.setMatrixAt(k++, m4); } P0.add(im); }
  }
