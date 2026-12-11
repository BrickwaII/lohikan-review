// Outdoor object kind 'tetherball' (used by EXTRAS entries with type: 'tetherball').
import * as THREE from 'three';

export function tetherball(e, g) {   // pole, rope and ball on a worn dirt circle
    /* Henry (Dec 10, T065): optional padR / padColor for the pool-side activity site (360 s22: ~3 m pale tan circles); defaults = the old 3 m-radius brown pad */
    /* T065 render check: on the sloping lawn south of the pool a 6 cm pad vanished under the terrain on its uphill half, so a padR pad is a 0.4 m slab
       set into the ground with its top 0.18 m up: the viewer drapes the lawn/grass ground layers 0.12 m over the terrain (index.html), so a lower pad
       only shows faintly through the 85 % opaque lawn, and from a drone angle the lawn's own depth offset still won, so the pad also gets a stronger
       depth offset (like the viewer's paved roads) (old pads unchanged) */
    const pt = e.padR ? 0.4 : 0.06, py = e.padR ? (e.padTop ?? 0.18) - 0.2 : 0.03;
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(e.padR || 3.0, e.padR || 3.0, pt, 40), new THREE.MeshStandardMaterial(Object.assign({ color: e.padColor || 0x9a7b55, roughness: 1 }, e.padR ? { polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 } : {}))); pad.position.y = py;
    /* padSlope = [rise per m east, rise per m north] of the lawn under the pad (2019 LiDAR, core_height.json): the pad follows the slope, the pole stays plumb (angleDeg 0 only) */
    if (e.padSlope) { pad.rotation.x = Math.atan(e.padSlope[1]); pad.rotation.z = Math.atan(e.padSlope[0]); }
    g.add(pad);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 3.0, 10), new THREE.MeshStandardMaterial({ color: 0xc9c9c9, metalness: 0.6, roughness: 0.4 })); pole.position.y = 1.5; g.add(pole);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.9, 4), new THREE.MeshStandardMaterial({ color: 0xeeeeee })); rope.position.set(0.25, 2.05, 0); rope.rotation.z = 0.27; g.add(rope);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), new THREE.MeshStandardMaterial({ color: 0xe8d23a, roughness: 0.6 })); ball.position.set(0.5, 1.12, 0); g.add(ball);
  }
