// Outdoor object kind 'lifeguard' (used by EXTRAS entries with type: 'lifeguard').
/* Photos 4f0921918b (Henry label, 2014), 012ae51c77 (2017), 5b8ae30625 (2016), 83df5276d3 (2015), a3b1e2a44e (2004), T032:
   tall white-painted wooden lifeguard chairs: four legs leaning in toward the top, a ladder of flat rungs up the front, X-braced sides,
   a seat with a back and arm rails on top. 4f0921918b shows them standing on the beach in winter snow, so they stay out all year
   (permanent structure, not seasonal gear). Not modelled: the red rescue tubes and seat cushions (moved around every day). */
import * as THREE from 'three';
import { PALETTE } from '../core/materials.js';

export function lifeguard(e, g) {   // e.list: [dx, dy, facingDeg (compass bearing the guard looks toward), dz = ground above the entry's map point, seat height]
  /* T136 (Ghost IMG_8303 / IMG_8306, Oct 2026): e.color (optional, default white): the chair on the swim dock's outer arm is a grey steel frame. */
  const M = new THREE.MeshStandardMaterial({ color: e.color ?? PALETTE.paint.white, roughness: 0.6 });
  const beam = (b, a, c, t = 0.09) => { const v = new THREE.Vector3().subVectors(c, a), m = new THREE.Mesh(new THREE.BoxGeometry(t, v.length(), t), M);
    m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); b.add(m); };
  const box = (b, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M); m.position.set(x, y, z); b.add(m); };
  for (const [dx, dy, face, dz = 0, H = 1.9] of e.list) { const b = new THREE.Group(); b.position.set(dx, dz, -dy); b.rotation.y = -THREE.MathUtils.degToRad(face);
    // local frame: the guard looks toward -z; legs from a 1.3 m square footing to a 0.8 m square under the seat
    const V = (x, y, z) => new THREE.Vector3(x, y, z), bw = 0.65, tw = 0.4;
    const foot = { fl: V(-bw, 0, -bw), fr: V(bw, 0, -bw), bl: V(-bw, 0, bw), br: V(bw, 0, bw) }, top = { fl: V(-tw, H, -tw), fr: V(tw, H, -tw), bl: V(-tw, H, tw), br: V(tw, H, tw) };
    for (const k of Object.keys(foot)) beam(b, foot[k], top[k], 0.1);
    const lerp = (a, c, t) => a.clone().lerp(c, t);
    for (let t = 0.15; t < 0.95; t += 0.18) beam(b, lerp(foot.fl, top.fl, t), lerp(foot.fr, top.fr, t), 0.07);   // front ladder rungs
    for (const [a, c] of [['fl', 'bl'], ['fr', 'br']]) {   // X-braced sides
      beam(b, lerp(foot[a], top[a], 0.05), lerp(foot[c], top[c], 0.55), 0.07); beam(b, lerp(foot[c], top[c], 0.05), lerp(foot[a], top[a], 0.55), 0.07);
      beam(b, lerp(foot[a], top[a], 0.55), lerp(foot[c], top[c], 0.55), 0.07); }
    beam(b, lerp(foot.bl, top.bl, 0.55), lerp(foot.br, top.br, 0.55), 0.07);
    box(b, 2 * tw + 0.35, 0.06, 2 * tw + 0.25, 0, H + 0.03, 0);   // seat board
    box(b, 2 * tw + 0.35, 0.5, 0.05, 0, H + 0.35, tw + 0.1);       // back
    for (const s of [-1, 1]) { box(b, 0.06, 0.06, 2 * tw + 0.2, s * (tw + 0.15), H + 0.35, 0.02); box(b, 0.06, 0.32, 0.06, s * (tw + 0.15), H + 0.19, -tw); }   // arm rails + front arm posts
    g.add(b); }
}
