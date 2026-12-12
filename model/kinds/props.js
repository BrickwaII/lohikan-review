// Outdoor object kind 'props': places a set of activity assets (model/kinds/assets/: quads, dirt bikes, ...) where they usually stand.
/* Henry (Dec 11, T094): "Similar to Circus I want you to start creating assets of the larger features that are commonly in those locations,
   so we can start including them." Like the circus (zones/sports-center/circus-modes.js) a set has a DEFAULT setup (where things are
   parked/stored between periods) and can list other setups ("modes", e.g. in use on the track) for later:
     { type: 'props', name: 'ATV fleet', map: [x, y], angleDeg: 0,
       modes: [{ id: 'default', label: 'Parked' }, ...],                    // optional; default = one 'default' mode
       items: [{ asset: 'quad', at: [mapX, mapY], heading: 90, variant: 'red', number: 7, modes: ['default'] }, ...] }
   at = camp-map metres (x east, y north); heading = the way the asset's front faces, degrees counter-clockwise from east (0 E, 90 N,
   180 W, 270 S), like angleDeg. Instead of `at`, x / z in the entry's own frame also work.
   On the real terrain each asset stands on its own ground: the viewer's settle step (core/settle.js) calls userData.underframe, which
   sets each asset's height from the terrain under its wheels/feet and tilts it to the slope (pitch + roll), so nothing floats or sinks
   and no footings are added under vehicles. The viewer finds the setup switcher at group.userData.propModes = { list, current, set(id) }. */
import * as THREE from 'three';
import { buildAsset } from './assets/index.js';

const D2R = Math.PI / 180;

export function props(e, g) {
  const th = (e.angleDeg || 0) * D2R, c = Math.cos(th), s = Math.sin(th), items = [];
  for (const it of e.items || []) {
    let x = it.x ?? 0, z = it.z ?? 0;
    if (it.at) { const wx = it.at[0] - e.map[0], wz = -(it.at[1] - e.map[1]); x = wx * c - wz * s; z = wx * s + wz * c; }   // map -> the entry's frame
    const a = buildAsset(it.asset, it), w = new THREE.Group(); w.add(a);
    w.position.set(x, 0, z); w.rotation.order = 'YXZ'; w.rotation.y = ((it.heading ?? 0) - (e.angleDeg || 0)) * D2R;
    w.userData.ground = true; w.userData.prop = it.asset; w.userData.modes = it.modes || ['default']; w.name = it.label || it.asset;
    g.add(w); items.push(w);
  }
  /* stand every asset on the terrain under its own feet (called by core/settle.js with gl(x, z) = terrain height in this group's frame) */
  g.userData.underframe = gl => {
    for (const w of items) {
      const feet = w.children[0].userData.feet || [[0.5, -0.4], [0.5, 0.4], [-0.5, -0.4], [-0.5, 0.4]], cy = Math.cos(w.rotation.y), sy = Math.sin(w.rotation.y);
      const h = feet.map(([fx, fz]) => gl(w.position.x + fx * cy + fz * sy, w.position.z - fx * sy + fz * cy));
      const mean = (sel) => { const v = h.filter((_, i) => sel(feet[i])); return v.length ? v.reduce((p, q) => p + q, 0) / v.length : null; };
      const xs = feet.map(f => f[0]), zs = feet.map(f => f[1]), span = (Math.max(...xs) - Math.min(...xs)) || 1, wid = Math.max(...zs) - Math.min(...zs);
      const front = mean(f => f[0] > 0.1), rear = mean(f => f[0] < -0.3), left = mean(f => f[1] < -0.1), right = mean(f => f[1] > 0.1);
      const pitch = front != null && rear != null ? Math.atan2(front - rear, span) : 0, roll = left != null && right != null && wid > 0.3 ? Math.atan2(left - right, wid) : 0;
      w.rotation.z = Math.max(-0.35, Math.min(0.35, pitch)); w.rotation.x = Math.max(-0.35, Math.min(0.35, roll));
      w.position.y = h.reduce((p, q) => p + q, 0) / h.length;   // the tilted asset's plane through the mean of its feet
    }
  };
  const list = e.modes || [{ id: 'default', label: 'Default' }];
  const api = { list, current: 'default', set(id) { if (!list.find(m => m.id === id)) return false; for (const w of items) w.visible = w.userData.modes.includes(id); api.current = id; return true; } };
  api.set('default'); g.userData.propModes = api;
}
