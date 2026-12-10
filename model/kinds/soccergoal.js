// Outdoor object kind 'soccergoal' (used by EXTRAS entries with type: 'soccergoal').
import * as THREE from 'three';

export function soccergoal(e, g) {   // full-size goal (7.3 × 2.44 m) with a net box behind it, facing local +x
    /* Henry (Dec 9 2026): "the soccer goals on the lower field are flipped upside down". The side stays ran from the foot of each post UP to
       the back (rotation.z had the wrong sign) and the net roof sat flat at crossbar height, so every goal read as upside down. Now: posts +
       crossbar at the front, stays from the TOP of each post DOWN to a ground bar at the back, the net slopes from the crossbar to that bar,
       triangular side nets. Checked by tools/review/kind_checks.mjs (KIND_TESTS.soccergoal). */
    const M = new THREE.MeshStandardMaterial({ color: e.small ? 0xe8682a : 0xf4f4f4, roughness: 0.5 }), W = e.small ? 1.83 : 7.32, H = e.small ? 1.83 : 2.44, D = e.small ? 1.6 : 2.0;   /* small: 6 x 6 ft lacrosse goal */
    const L = Math.hypot(D, H);
    for (const z of [-W / 2, W / 2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, H, 8), M); p.position.set(0, H / 2, z); g.add(p);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, L, 6), M); b.position.set(-D / 2, H / 2, z); b.rotation.z = -Math.atan2(D, H); g.add(b); }   // top end at the post top (x 0, y H), foot at the back (x -D, y 0)
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, W, 8), M); bar.rotation.x = Math.PI / 2; bar.position.set(0, H, 0); g.add(bar);
    const ground = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, W, 6), M); ground.rotation.x = Math.PI / 2; ground.position.set(-D, 0.04, 0); g.add(ground);   // back ground bar
    const net = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false });
    const quad = (pts, idx) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); geo.setIndex(idx); geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, net)); };
    quad([[0, H, -W / 2], [0, H, W / 2], [-D, 0, W / 2], [-D, 0, -W / 2]], [0, 1, 2, 0, 2, 3]);   // sloped back net: crossbar down to the ground bar
    for (const z of [-W / 2, W / 2]) quad([[0, 0, z], [0, H, z], [-D, 0, z]], [0, 1, 2]);   // side nets (triangles)
  }
