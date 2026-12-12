// Circus setups ("modes"): switches the aerial apparatus (./circus-aerials.js) between stowed and down, and the flying-trapeze net (./circus-trapeze.js)
// up or down. Part of the Sports Center + Circus zone; attached by ./circus-equipment.js. Read ./NOTES.md before changing.
// The viewer finds the switcher on the 'circus-aerials' group: userData.circusModes = { list, current, set(id, { animate }) }.
import * as THREE from 'three';
import { CIRCUS_APPARATUS } from './circus-aerials.js';

/* Henry (Dec 11, LOCKED): the circus building gets modes. DEFAULT = every aerial apparatus hanging from its fixed point, pulled up / aside with ropes, and the
   trapeze net up. Other modes bring ONE kind down, with crash mats below (e.g. "Lyra mode": the lyras down with mats under them). SHOW = the trapeze net taken
   down (audience space); the board, ladder, catch trap, cranes and padded cables stay. Downrights and the static trapezes' hang points are permanent in every
   mode (their bars stay hung on them, stowed unless it is their mode). The spreader bar (downright C) has its own mode. */
/* Henry (Dec 12, T097): "Show mode ... should work together" with the aerial acts: the setups are not exclusive. The entries below with a 'down' kind are ACTS
   (any number can be down at once); Show is a toggle for the net. Default = no acts, net up. */
export const CIRCUS_MODES = [
  { id: 'default', label: 'Default', down: null, net: true },
  { id: 'lyra', label: 'Lyra', down: 'lyra', net: true },
  { id: 'silks', label: 'Silks', down: 'silks', net: true },
  { id: 'static', label: 'Static trapeze', down: 'static', net: true },
  /* Henry (Dec 12, T097): the front frame's triple trapeze and its two double static trapezes are acts of their own (2014 show: act 1 triple, finale doubles);
     'Static trapeze' now brings down the single bar on the frame + the bar on downright B */
  { id: 'triple', label: 'Triple trapeze', down: 'triple', net: true },
  { id: 'double', label: 'Double trapezes', down: 'double', net: true },
  { id: 'spreader', label: 'Spreader bar', down: 'spreader', net: true },
  { id: 'web', label: 'Spanish web', down: 'web', net: true },
  /* Henry (Dec 11): "only for a full circus SHOW was the trapeze net taken down"; aerials stay stowed. GUESS: the four lower net poles and the catcher's rope
     ladder stay (Henry: the lower poles moved between years; not known whether they came out for shows): OPEN. */
  { id: 'show', label: 'Show', down: null, net: false },
];
const KIND_MODE = { staticTrapeze: 'static', lyra: 'lyra', silks: 'silks', spanishWeb: 'web' };
export const apparatusMode = a => a.mode || KIND_MODE[a.kind];
/* Henry (Dec 12, T097): "Show mode ... should work together" with the acts: a setup is a SET of acts (each brings its kind down) plus Show (net down) on or off.
   Setup strings: 'default', 'show', 'lyra', 'lyra+show', 'triple+double+show' ... (old single-mode links keep working). */
export const CIRCUS_ACTS = CIRCUS_MODES.filter(m => m.down).map(m => ({ id: m.id, label: m.label }));
export function parseSetup(str) {
  const acts = new Set(); let show = false;
  for (const p of String(str || 'default').toLowerCase().split(/[+ ,]+/)) { if (p === 'show') show = true; else if (CIRCUS_ACTS.some(a => a.id === p)) acts.add(p); else if (p && p !== 'default') return null; }
  return { acts, show };
}
export const setupName = ({ acts, show }) => [...CIRCUS_ACTS.map(a => a.id).filter(id => acts.has(id)), ...(show ? ['show'] : [])].join('+') || 'default';

/* ---- a short tween (~1 s): parts grow down from their top / shrink up into it; crash mats grow from the floor; the net squashes to the floor ---- */
const raf = globalThis.requestAnimationFrame ? f => globalThis.requestAnimationFrame(f) : null;
const ease = t => t * t * (3 - 2 * t);
const MIN = 0.001;
function squash(o, pivotY, s) { s = Math.max(MIN, s); o.scale.y = s; o.position.y = pivotY * (1 - s); }
function topOf(o) { o.updateWorldMatrix(true, true); const b = new THREE.Box3();
  o.traverse(c => { if ((c.isMesh || c.isLine) && !c.userData.crashMat) b.expandByObject(c); });
  if (b.isEmpty()) return 0; const p = b.getCenter(new THREE.Vector3()); p.y = b.max.y; return o.parent.worldToLocal(p).y; }

export function attachCircusModes(k, aerials, net) {
  const running = new Set();
  const tween = (ms, step, done) => { if (!raf || !ms) { step(1); done && done(); return; }
    const t0 = performance.now(), job = { finish: () => { running.delete(job); step(1); done && done(); } }; running.add(job);
    const f = () => { if (!running.has(job)) return; const t = Math.min(1, (performance.now() - t0) / ms); step(ease(t)); if (t < 1) raf(f); else job.finish(); }; raf(f); };
  /* mats leave the apparatus group during the tween (so they rise from the floor, not from the rigging point) and go back after */
  const pullMats = g => { const m = []; g.traverse(c => { if (c.userData.crashMat) m.push(c); }); for (const c of m) { c.userData._y = c.position.y; aerials.add(c); } return m; };
  const putMats = (g, m) => { for (const c of m) { c.scale.y = 1; c.position.y = c.userData._y; g.add(c); } };
  const matScale = (m, s) => { for (const c of m) { s = Math.max(MIN, s); c.scale.y = s; c.position.y = c.userData._y * s; } };
  const shadows = (from, to) => { let sh = null; from.traverse(c => { if (c.isMesh && sh === null) sh = c.castShadow; });
    if (sh) to.traverse(c => { if (c.isMesh) c.castShadow = c.receiveShadow = true; }); };

  const swap = ms => (old, n, drop) => { shadows(old, n);
    const goingDown = n.userData.state === 'down', pO = topOf(old), pN = topOf(n), mO = pullMats(old), mN = pullMats(n);
    squash(n, pN, 0); matScale(mN, 0);
    tween(ms, t => {
      /* going down: the stowed part folds up into its point in the first third, the down part lowers over the whole time; going up: the reverse */
      const tOut = goingDown ? Math.min(1, t * 3) : t, tIn = goingDown ? t : Math.max(0, t * 3 - 2);
      squash(old, pO, 1 - tOut); matScale(mO, 1 - tOut); squash(n, pN, tIn); matScale(mN, tIn);
    }, () => { squash(old, pO, 1); putMats(old, mO); drop(); squash(n, pN, 1); putMats(n, mN); });
  };

  /* Henry (Dec 12, T097): set() takes a setup string ('lyra+show'; one mode id as before); acts and show are independent. state = { acts: [...], show } */
  const api = { list: CIRCUS_MODES.map(m => ({ id: m.id, label: m.label })), acts: CIRCUS_ACTS, current: 'default', state: { acts: [], show: false },
    set(id, opts = {}) {
      const S = parseSetup(id); if (!S) return false;
      const { acts } = S; const netUp = !S.show;   // Henry (Dec 12): Show (net down) is independent of the acts
      for (const j of [...running]) j.finish();   // a click during a switch: finish the last one first
      const ms = opts.animate ? (opts.ms || 1000) : 0;
      for (const a of CIRCUS_APPARATUS) aerials.userData.setState(a.id, acts.has(apparatusMode(a)) ? 'down' : 'stowed', { onSwap: swap(ms) });
      if (net && netUp !== net.visible) {
        if (netUp) { net.visible = true; squash(net, 0, 0); tween(ms, t => squash(net, 0, t)); }
        else tween(ms, t => squash(net, 0, 1 - t), () => { net.visible = false; squash(net, 0, 1); });
      }
      api.current = setupName(S); api.state = { acts: [...acts], show: S.show }; return true;
    },
    /* toggle one act or Show on top of the current setup */
    toggle(part, opts = {}) { const S = parseSetup(api.current);
      if (part === 'show') S.show = !S.show; else if (S.acts.has(part)) S.acts.delete(part); else S.acts.add(part);
      return api.set(setupName(S), opts); } };
  aerials.userData.circusModes = api;
  return api;
}
