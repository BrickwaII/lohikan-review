/* Henry (Dec 9/13 2026, T119): "Draw on the model". On Dec 9 Henry drew the upper-campus roads and the quad track on a
   SCREENSHOT of the model, and we had to solve the screenshot's camera from the place labels to get coordinates
   (tools/drawing/). He wants to draw directly on the live model and turn the view while reviewing.

   This module is the whole feature; both viewer pages (viewer/current/index.local.html and index.public.html) load it with
   one call at the end of the page, and tools/deploy.sh ships it with model/core/.

   - A "Draw" button (added to the page's button row) opens a small bar: Move / Line / Free / Oval / Pin, five colours,
     Undo, Clear, a note for the last drawing, Copy, Link.
   - While a drawing tool is on, the left mouse button / one finger draws instead of moving the map. Two fingers
     (zoom + turn), the mouse wheel and the right mouse button still move the view; "Move" gives one-finger moving back.
   - Every point is cast onto what you see (buildings and objects, trees ignored) or onto the ground only, and stored as
     camp-map metres [x east, y north, h elevation]: the same map coordinates as the model data and window.__mapToWorld.
   - Strokes are 3D lines draped 0.4 m above the surface, so they stay put when the view turns.
   - Each drawing = {id, type, color, note, pts:[[x,y,h],...], camera:'#look=...', area, where, snap, created}.
     It is kept in this browser (localStorage 'lrv_draw'), saved to the review sheet inside the reviewer's own document
     as `draw` (same way as the model notes `world`; the Apps Script backend stores the document as it is, so it needed
     no change), and can always be taken out with Copy (JSON) or Link (#draw=...).
   - tools/drawing/fetch_drawings.py reads all three forms (sheet export, link, JSON) and writes map-coordinate JSON.

   Nothing here runs until the page calls initMarkup(); no Math.random at load (the render tools seed it for trees). */
import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

export const MARKUP_COLORS = [['orange', '#ff8a1f'], ['blue', '#2f8bff'], ['red', '#ff3b30'], ['yellow', '#ffe14d'], ['white', '#ffffff']];
const TYPES = ['line', 'free', 'ellipse', 'pin'], TYPE_CH = { line: 'l', free: 'f', ellipse: 'e', pin: 'p' };
const LIFT = 0.4;          // metres above the surface: clear of the ground and of most grass blades (at 0.3 the grass made lines look dotted)
const ELLIPSE_N = 48;      // points stored for an oval

/* Review areas (id, centre x, y, radius) from model/zones/<zone>/areas.json, so a drawing can say which area it is in.
   Refresh with: python3 tools/drawing/fetch_drawings.py --update-areas   (the tool also re-checks the area itself). */
/*AREAS-BEGIN*/
const AREAS = [["atv",1757,1707,30],["archery",1486,1728,30],["riflery",1470,1693,20],["ropes",1458,1872,40],["paintball",1337,1116,55],["lasertag",1315,1529,30],["golf",1512,1404,40],["dirtbikes",1572,1428,25],["ac",1391,1588,20],["woodshop",1411,1587,20],["media-arts",1615,1754,20],["pottery",1418,1583,20],["skate",1458,1585,25],["tetherball",1611,1594,12],["cabin-1",1307,1565,12],["cabin-2-3",1387,1498,12],["cabin-4",1423,1543,12],["cabin-5",1430,1492,10],["cabin-6",1528,1496,12],["cabin-7",1520,1526,12],["cabin-8",1542,1516,12],["cabin-9",1582,1506,12],["cabin-10",1563,1554,12],["cabin-11",1587,1554,12],["cabin-12",1538,1724,12],["cabin-13",1554,1737,12],["cabin-14",1576,1748,12],["cabin-15",1595,1754,12],["cabin-16",1505,1760,12],["cabin-17",1526,1774,12],["cabin-18",1549,1786,12],["cabin-19",1522,1809,12],["cabin-20",1699,1642,12],["cabin-21",1701,1663,12],["cabin-22",1810,1676,12],["cabin-23",1855,1677,12],["cabin-24",1886,1671,12],["dh",1355,1543,38],["sr-dining",1393,1548,20],["quad",1395,1528,35],["entrance",1325,1272,35],["horses",2010,1905,60],["baseball",1704,1760,34],["soccer",1884,1602,58],["lacrosse",1790,1834,45],["middle-field",1945,1810,60],["lower-office",1438,1498,20],["amphitheater",1475,1480,35],["mountainboard",1422,1462,30],["pool",1614,1613,25],["rec-hall",1485,1647,35],["skilift",1328,1841,30],["shortcut",1440,1640,20],["sc",1762,1610,20],["circus",1792,1610,20],["dance",1786,1627,20],["gym",1744,1626,20],["basketball",1683,1571,30],["volleyball",1689,1601,20],["gaga",1661,1601,15],["bungee",1645,1563,20],["infirmary",1453,1536,22],["upper-office",1616,1757,20],["condo",1634,1758,22],["staff-lounge",1621,1753,20],["a-frame",1498,1530,18],["cooler",1641,1747,20],["staff-parking",1286,1610,20],["laundry",1301,1584,18],["maint",1334,1610,18],["cooking",1512,1706,20],["tennis",1618,1679,45],["waterfront",1220,1255,55],["waterslide",1243,1190,20],["watertramp",1182,1226,22],["ropeswing",1228,1191,15],["jetski",1185,1145,20]];
/*AREAS-END*/

/* ---------- pure helpers (no viewer needed; mirrored in tools/drawing/fetch_drawings.py) ---------- */
const r2 = v => Math.round(v * 100) / 100;
export function nearestArea(x, y) {   // the area whose edge is nearest (inside wins); '' when more than 60 m outside every area
  let best = '', bd = 60; for (const [id, ax, ay, r] of AREAS) { const d = Math.hypot(x - ax, y - ay) - r; if (d < bd) { bd = d; best = id; } } return best;
}
const centroid = pts => { let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } return [x / pts.length, y / pts.length]; };

/* Link form: draw=1.<item>~<item>...   item = <type letter l|f|e|p><colour index or xRRGGBB><points>[!<note>]
   points = base64url of zigzag varints: x, y, h of the first point in decimetres, then the change to each next point. */
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function b64enc(bytes) { let s = ''; for (let i = 0; i < bytes.length; i += 3) { const a = bytes[i], b = bytes[i + 1], c = bytes[i + 2];
  s += B64[a >> 2] + B64[((a & 3) << 4) | ((b ?? 0) >> 4)]; if (b !== undefined) s += B64[((b & 15) << 2) | ((c ?? 0) >> 6)]; if (c !== undefined) s += B64[c & 63]; } return s; }
function b64dec(s) { const out = []; let acc = 0, bits = 0; for (const ch of s) { const v = B64.indexOf(ch); if (v < 0) continue; acc = (acc << 6) | v; bits += 6; if (bits >= 8) { bits -= 8; out.push((acc >> bits) & 255); } } return out; }
function packPts(pts) { const bytes = []; let prev = [0, 0, 0];
  for (const p of pts) { const q = [Math.round(p[0] * 10), Math.round(p[1] * 10), Math.round((p[2] || 0) * 10)];
    for (let k = 0; k < 3; k++) { const d = q[k] - prev[k]; let z = d >= 0 ? d * 2 : -d * 2 - 1; while (z >= 128) { bytes.push((z % 128) | 128); z = Math.floor(z / 128); } bytes.push(z); }
    prev = q; }
  return b64enc(bytes); }
function unpackPts(s) { const bytes = b64dec(s), vals = []; let z = 0, mul = 1;
  for (const b of bytes) { z += (b & 127) * mul; if (b & 128) { mul *= 128; continue; } vals.push(z % 2 ? -(z + 1) / 2 : z / 2); z = 0; mul = 1; }
  const pts = []; const prev = [0, 0, 0];
  for (let i = 0; i + 2 < vals.length; i += 3) { for (let k = 0; k < 3; k++) prev[k] += vals[i + k]; pts.push([prev[0] / 10, prev[1] / 10, prev[2] / 10]); }
  return pts; }
const noteEnc = t => encodeURIComponent(t).replace(/~/g, '%7E').replace(/!/g, '%21').replace(/'/g, '%27');
export function encodeDrawings(list) {
  return '1.' + list.filter(d => d && d.pts && d.pts.length).map(d => { const ci = MARKUP_COLORS.findIndex(c => c[1] === d.color);
    return (TYPE_CH[d.type] || 'l') + (ci >= 0 ? ci : 'x' + String(d.color || '#ff8a1f').replace('#', '').padEnd(6, '0').slice(0, 6)) + packPts(d.pts) + (d.note ? '!' + noteEnc(d.note) : ''); }).join('~');
}
export function decodeDrawings(str) {
  const out = []; if (!str || !str.startsWith('1.')) return out;
  for (const item of str.slice(2).split('~')) { if (item.length < 3) continue;
    const type = TYPES.find(t => TYPE_CH[t] === item[0]); if (!type) continue;
    let rest, color; if (item[1] === 'x') { color = '#' + item.slice(2, 8); rest = item.slice(8); } else { color = (MARKUP_COLORS[+item[1]] || MARKUP_COLORS[0])[1]; rest = item.slice(2); }
    const k = rest.indexOf('!'); let note = ''; if (k >= 0) { try { note = decodeURIComponent(rest.slice(k + 1)); } catch (e) { note = rest.slice(k + 1); } rest = rest.slice(0, k); }
    const pts = unpackPts(rest); if (!pts.length) continue; const [cx, cy] = centroid(pts);
    out.push({ id: 'k' + out.length + '_' + rest.slice(0, 10), type, color, note, pts, camera: '', area: nearestArea(cx, cy), created: '' }); }
  return out;
}
export function drawHashOf(hash) { const m = /(?:^#|[;&])draw=([^;&]*)/.exec(hash || ''); return m ? m[1] : ''; }

/* Ramer-Douglas-Peucker on map metres: a freehand drag gives a point every few pixels; keep the shape within `tol`. */
function simplify(pts, tol) { if (pts.length < 3) return pts.slice(); const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let far = -1, fd = tol; const A = pts[a], B = pts[b], dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], L = dx * dx + dy * dy + dz * dz;
    for (let i = a + 1; i < b; i++) { const P = pts[i]; let t = L ? ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy + (P[2] - A[2]) * dz) / L : 0; t = Math.max(0, Math.min(1, t));
      const d = Math.hypot(P[0] - A[0] - t * dx, P[1] - A[1] - t * dy, P[2] - A[2] - t * dz); if (d > fd) { fd = d; far = i; } }
    if (far > 0) { keep[far] = 1; st.push([a, far], [far, b]); } }
  return pts.filter((p, i) => keep[i]); }

const ICON = {   // 16 px line icons, drawn with the button's text colour
  move: '<path d="M8 1.5v13M1.5 8h13M8 1.5 6 3.5M8 1.5l2 2M8 14.5l-2-2M8 14.5l2-2M1.5 8l2-2M1.5 8l2 2M14.5 8l-2-2M14.5 8l-2 2"/>',
  line: '<path d="M2.5 12.5 6 5l4.5 5 3-6.5"/><circle cx="2.5" cy="12.5" r="1.3" fill="currentColor"/><circle cx="6" cy="5" r="1.3" fill="currentColor"/><circle cx="10.5" cy="10" r="1.3" fill="currentColor"/><circle cx="13.5" cy="3.5" r="1.3" fill="currentColor"/>',
  free: '<path d="M1.5 10.5c2-6 4.5-6 5 -2s3 4.5 4.5 0 2.5-4 3.5-3"/>',
  ellipse: '<ellipse cx="8" cy="8" rx="6.3" ry="4.2"/>',
  pin: '<path d="M8 14.5S3.5 9.7 3.5 6.300a4.5 4.5 0 0 1 9 0C12.5 9.7 8 14.5 8 14.500Z"/><circle cx="8" cy="6.3" r="1.5" fill="currentColor"/>',
};
const svg = k => `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const CSS = `
  #mkBar{position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:7;display:none;flex-direction:column;gap:6px;width:max-content;max-width:min(calc(100vw - 20px),400px);box-sizing:border-box}
  body.drawing #mkBar{display:flex}
  body.drawing #help{display:none !important}
  body.drawing:not(.mk-move) canvas{cursor:crosshair}
  #mkBar .seg{align-items:center}
  #mkBar [hidden]{display:none !important}
  #mkBar .seg button{font-size:12.5px;padding:6px 9px;display:inline-flex;align-items:center;gap:5px;line-height:1.1}
  #mkBar .seg button:disabled{opacity:.4;cursor:default}
  #mkBar .mkDot{width:28px;height:28px;padding:0;border-radius:50%;border:2px solid #0f1d14;box-shadow:0 0 0 1px #ffffff40}
  #mkBar .mkDot.on{box-shadow:0 0 0 2px #fff}
  #mkBar .mkGap{flex:1 1 0;min-width:2px}
  #mkNote{flex:1 1 120px;min-width:0;font:inherit;font-size:13px;border-radius:8px;border:1px solid #ffffff30;padding:6px 8px;background:#fff;color:#111;-webkit-user-select:text;user-select:text}
  #mkBar .sub{line-height:1.35}
  .mklbl{background:#0f1d14e6;color:#fff;font-size:12px;padding:2px 7px;border-radius:8px;border:1px solid #ffffff55;max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:-24px}
`;
const HINT = {
  move: 'Move the map as usual. Pick a tool to draw again.',
  line: ['Click each corner of the line. Double-click or Enter to finish.', 'Tap each corner of the line. Tap the last corner again, or Finish line, to end it.'],
  free: ['Drag to draw. Right mouse button and wheel still move the view.', 'Drag one finger to draw. Two fingers zoom and turn.'],
  ellipse: ['Drag a box: the oval fills it.', 'Drag one finger across: the oval fills the box. Two fingers zoom and turn.'],
  pin: ['Click a spot to mark it.', 'Tap a spot to mark it.'],
};

/* ---------- the viewer part ---------- */
export function initMarkup(o) {
  const { scene, camera, renderer, orbit, mapToWorld, worldToMap, groundZ } = o;
  const canvas = renderer.domElement, isTouch = matchMedia('(pointer:coarse)').matches;
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const Y0 = mapToWorld(0, 0, 0).y;                       // world y of elevation 0
  const elevOf = v => v.y - Y0;
  const newId = () => { const a = new Uint32Array(2); (globalThis.crypto || {}).getRandomValues?.(a); return 'd' + (a[0] || Date.now()).toString(36) + (a[1] || performance.now() | 0).toString(36); };

  /* --- state --- */
  let active = false, tool = 'move', color = MARKUP_COLORS[0][1], snap = LS('lrv_draw_snap') === 'ground' ? 'ground' : 'model';
  let mine = []; try { const s = JSON.parse(LS('lrv_draw') || '[]'); if (Array.isArray(s)) mine = s.filter(d => d && Array.isArray(d.pts) && d.pts.length); } catch (e) { }
  let linked = [], shared = [], showShared = LS('lrv_draw_others') !== '0';
  let cur = null;            // drawing in progress: {type, pts, hover?}
  let lastTap = null;        // screen spot of the last corner of the line in progress
  let statusText = '';

  /* --- scene objects --- */
  const root = new THREE.Group(); root.name = 'markup'; root.visible = false; scene.add(root);
  const gMine = new THREE.Group(), gLinked = new THREE.Group(), gShared = new THREE.Group(), gCur = new THREE.Group(); root.add(gShared, gLinked, gMine, gCur);
  const noRay = obj => { obj.raycast = () => { }; return obj; };
  const dotTex = new Map();
  function dotTexture(col) { if (!dotTex.has(col)) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
      g.beginPath(); g.arc(32, 32, 24, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 7; g.strokeStyle = '#10201a'; g.stroke(); g.beginPath(); g.arc(32, 32, 28.5, 0, 7); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke();
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; dotTex.set(col, t); } return dotTex.get(col); }
  function dot(p, col, size) {   // a round marker that keeps its size on screen
    const s = noRay(new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(col), sizeAttenuation: false, depthTest: false, transparent: true })));
    s.scale.setScalar(size); s.renderOrder = 31; s.position.copy(mapToWorld(p[0], p[1], Math.max(p[2], groundZ(p[0], p[1])) + LIFT)); return s; }
  function drape(pts, closed) {   // points every ~1.5 m that follow the ground between the stored points (heights above ground carried along)
    const P = closed ? [...pts, pts[0]] : pts, out = []; const push = (x, y, off) => { const w = mapToWorld(x, y, groundZ(x, y) + Math.max(0, off) + LIFT); out.push(w.x, w.y, w.z); };
    for (let i = 0; i < P.length; i++) { const b = P[i], ob = b[2] - groundZ(b[0], b[1]); if (i === 0) { push(b[0], b[1], ob); continue; }
      const a = P[i - 1], oa = a[2] - groundZ(a[0], a[1]), len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.min(240, Math.max(1, Math.ceil(len / 1.5)));
      for (let k = 1; k <= n; k++) { const t = k / n; push(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, oa + (ob - oa) * t); } }
    return out; }
  function lineObj(pts, col, closed, width) {   // solid where it is in view + a faint copy that shows through hills, trees and roofs
    const g = new THREE.Group(); const pos = drape(pts, closed); if (pos.length < 6) return g;
    const geo = new LineGeometry(); geo.setPositions(pos);
    const m1 = new LineMaterial({ color: col, linewidth: width, worldUnits: false, depthTest: true }), m2 = new LineMaterial({ color: col, linewidth: width, worldUnits: false, depthTest: false, depthWrite: false, transparent: true, opacity: 0.5 });
    const a = noRay(new Line2(geo, m2)), b = noRay(new Line2(geo, m1)); a.renderOrder = 29; b.renderOrder = 30; a.frustumCulled = b.frustumCulled = false; g.add(a, b); return g; }
  function drawingObj(d, opt = {}) {
    const g = new THREE.Group(), w = opt.width || 4;
    if (d.type === 'pin' || d.pts.length === 1) g.add(dot(d.pts[0], d.color, 0.034));
    else g.add(lineObj(d.pts, d.color, d.type === 'ellipse', w));
    const text = (opt.who ? opt.who + ': ' : '') + (d.note || '');
    if (text) { const el = document.createElement('div'); el.className = 'mklbl'; el.textContent = text.slice(0, 80); el.title = text; el.style.borderColor = d.color;
      const p = d.pts[0], lab = new CSS2DObject(el); lab.position.copy(mapToWorld(p[0], p[1], Math.max(p[2], groundZ(p[0], p[1])) + LIFT)); g.add(lab); }
    return g; }
  function dispose(g) { g.traverse(x => { if (x.isCSS2DObject) x.element.remove(); if (x.geometry && x.isLine2) x.geometry.dispose(); if (x.material && (x.isLine2 || x.isSprite)) x.material.dispose(); }); g.clear(); }
  function rebuild(g, list, opt) { dispose(g); for (const d of list) g.add(drawingObj(d, typeof opt === 'function' ? opt(d) : opt)); }
  const redrawMine = () => rebuild(gMine, mine);
  const redrawLinked = () => rebuild(gLinked, linked);
  const redrawShared = () => { rebuild(gShared, showShared ? shared : [], d => ({ width: 2.5, who: d.who })); };
  function redrawCur() { dispose(gCur); if (!cur || !cur.pts.length) return;
    const pts = cur.hover ? [...cur.pts, cur.hover] : cur.pts;
    if (pts.length > 1) gCur.add(lineObj(pts, color, cur.type === 'ellipse', 4));
    if (cur.type === 'line') for (const p of cur.pts) gCur.add(dot(p, color, 0.02)); }

  /* --- screen point -> map point --- */
  const rc = new THREE.Raycaster(), ndc = new THREE.Vector2(), tmp = new THREE.Vector3(); if (o.hiddenLayer) rc.layers.enable(o.hiddenLayer);   // T200: on phones a far building's merged copy is only on the graphics chip: the ray tests its original parts
  let solids = null;      // meshes a ray can land on (collected once per stroke): everything you can see except trees and the terrain
  function collectSolids() { const out = []; const walk = x => { if (!x.visible || x === root) return;
      if (x.isMesh && !x.isInstancedMesh && !x.isLine2 && x.geometry && x.geometry.attributes && x.geometry.attributes.position) {
        const n = x.geometry.attributes.position.count, m = x.material, faint = m && !Array.isArray(m) && m.transparent && m.opacity < 0.3;
        if (n <= 20000 && !faint) out.push(x); }   // the terrain / road sheets (huge meshes) are covered by the height field below, which is much faster
      for (const c of x.children) walk(c); }; walk(scene); return out; }
  function groundHit(ray) {   // march the ray down to the terrain height field, then bisect
    const o3 = ray.origin, d3 = ray.direction; const above = t => { tmp.copy(d3).multiplyScalar(t).add(o3); const [mx, my] = worldToMap(tmp); return elevOf(tmp) - groundZ(mx, my); };
    let t0 = 0, f0 = above(0); if (f0 < 0) return null;
    for (let i = 0; i < 4000; i++) { const t1 = t0 + Math.max(0.5, Math.min(60, f0 * 0.5)); if (t1 > 7000) return null; const f1 = above(t1);
      if (f1 < 0) { let a = t0, b = t1; for (let k = 0; k < 24; k++) { const m = (a + b) / 2; if (above(m) < 0) b = m; else a = m; } return (a + b) / 2; }
      t0 = t1; f0 = f1; }
    return null; }
  function pick(cx, cy) {   // client pixel -> [x, y, h] in map metres, or null (sky)
    const r = canvas.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    camera.updateMatrixWorld(); rc.setFromCamera(ndc, camera); rc.far = 7000;
    let t = groundHit(rc.ray);
    if (snap === 'model') { if (!solids) solids = collectSolids(); let h = null; try { h = rc.intersectObjects(solids, false)[0]; } catch (e) { }
      if (h && (t === null || h.distance < t)) { const [mx, my] = worldToMap(h.point); return [r2(mx), r2(my), r2(elevOf(h.point))]; } }
    if (t === null) return null;
    tmp.copy(rc.ray.direction).multiplyScalar(t).add(rc.ray.origin); const [mx, my] = worldToMap(tmp); return [r2(mx), r2(my), r2(groundZ(mx, my))]; }
  function cameraLook() {   // the view as the viewer's own #look= link (eye x, y, height above its ground, target x, y)
    const [ex, ey] = worldToMap(camera.position), [tx, ty] = worldToMap(orbit.target), f = v => +v.toFixed(1);
    return '#look=' + [f(ex), f(ey), f(elevOf(camera.position) - groundZ(ex, ey)), f(tx), f(ty)].join(','); }

  /* --- finishing, undo, clear --- */
  function commit(type, pts) {
    const [cx, cy] = centroid(pts);
    const d = { id: newId(), type, color, note: '', pts: pts.map(p => [r2(p[0]), r2(p[1]), r2(p[2])]), camera: cameraLook(), area: nearestArea(cx, cy), where: o.nearestPlace ? o.nearestPlace(cx, cy) : '', snap, created: new Date().toISOString() };
    mine.push(d); cur = null; redrawCur(); redrawMine(); noteEl.value = ''; changed(); return d; }
  function finishLine() { if (cur && cur.type === 'line' && cur.pts.length >= 2) commit('line', cur.pts); else { cur = null; redrawCur(); } paint(); }
  function cancelCur() { cur = null; redrawCur(); paint(); }
  function undo() { lastTap = null; if (cur && cur.type === 'line' && cur.pts.length) { cur.pts.pop(); cur.hover = null; if (!cur.pts.length) cur = null; redrawCur(); paint(); return; }
    if (cur) return cancelCur(); if (mine.length) { mine.pop(); redrawMine(); noteEl.value = (mine[mine.length - 1] || {}).note || ''; changed(); } }
  let clearArmed = 0;
  function clearAll(force) { if (!force && Date.now() - clearArmed > 4000) { clearArmed = Date.now(); paint(); setTimeout(paint, 4100); return; }
    clearArmed = 0; cur = null; mine = []; redrawCur(); redrawMine(); changed(); }

  /* --- saving: this browser always; the review sheet when the page has one (public page) --- */
  let saveT = null;
  function changed() { LS('lrv_draw', JSON.stringify(mine)); if (o.api && o.getDoc) { statusText = 'Saving…'; clearTimeout(saveT); saveT = setTimeout(flush, 1500); } else statusText = ''; paint(); }
  async function flush() { saveT = null; if (!o.api || !o.getDoc) return;
    /* merge into this reviewer's own document (shared with the review site), never overwrite their other notes */
    const doc = o.getDoc(); doc.draw = mine; doc.at = new Date().toISOString(); LS('lrv_data', JSON.stringify(doc)); LS('lrv_dirty', '1');
    try { const r = await fetch(o.api, { method: 'POST', body: JSON.stringify({ action: 'save', id: o.me.id, token: o.me.token, data: doc }) }); const j = await r.json(); if (!j.ok) throw new Error(j.error || 'failed');
      LS('lrv_dirty', ''); o.onSaved?.(doc); statusText = 'Saved to the review sheet.'; }
    catch (e) { statusText = 'Kept in this browser (will upload when you next open the review site). Copy or Link also work.'; }
    paint(); }
  /* the page hands over every reviewer's document after it pulls the notes: other people's drawings become an overlay */
  let pulled = false;
  function setShared(reviews, tri) { const out = [], onSheet = new Set(); tri = tri || {}; if (!reviews) return;
    for (const x of reviews || []) { if (!x || !x.data || !Array.isArray(x.data.draw)) continue; const isMe = o.me && x.id === o.me.id;
      for (const d of x.data.draw) { if (!d || !Array.isArray(d.pts) || !d.pts.length) continue;
        if (isMe) { onSheet.add(d.id); if (!pulled && !mine.some(q => q.id === d.id)) mine.push(d); continue; }
        if (['done', 'invalid'].includes((tri[x.id + '|d|' + d.id] || {}).s)) continue;
        out.push({ ...d, who: x.data.name || 'A reviewer' }); } }
    if (!pulled) { pulled = true; LS('lrv_draw', JSON.stringify(mine)); redrawMine(); }
    shared = out; redrawShared();
    /* a drawing that is here but not on the sheet (drawn offline, or another open tab of the review site saved an older copy of the document): send it again */
    if (o.api && !saveT && mine.some(d => !onSheet.has(d.id))) { statusText = 'Saving…'; saveT = setTimeout(flush, 1500); }
    paint(); }

  /* --- out: JSON and link --- */
  const exportObj = () => ({ kind: 'lohikan-drawings', v: 1, coords: 'camp map metres: x east, y north, h elevation (viewer groundZ datum)', drawings: mine });
  const linkHash = () => { const look = (mine.length ? mine[mine.length - 1].camera : '') || cameraLook(); return look + ';draw=' + encodeDrawings(mine); };
  const linkUrl = () => location.href.split('#')[0] + linkHash();
  async function toClipboard(text) { try { await navigator.clipboard.writeText(text); return true; } catch (e) { }
    try { const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;left:-999px;top:0;user-select:text;-webkit-user-select:text'; document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; } catch (e) { return false; } }
  function flash(msg) { statusText = msg; paint(); }

  /* --- toolbar --- */
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const btn = document.createElement('button'); btn.id = 'drawBtn'; btn.type = 'button'; btn.textContent = '🖍 Draw'; btn.title = 'Draw on the model: lines, ovals and pins that are saved with their map position';
  const before = document.getElementById('noteBtn'); if (before && before.parentNode) before.parentNode.insertBefore(btn, before); else document.querySelector('#ui .seg:last-child')?.appendChild(btn);
  const bar = document.createElement('div'); bar.id = 'mkBar'; bar.className = 'card';
  bar.innerHTML = `<div class="seg" id="mkTools">${[['move', 'Move'], ['line', 'Line'], ['free', 'Free'], ['ellipse', 'Oval'], ['pin', 'Pin']].map(([k, n]) => `<button type="button" data-tool="${k}">${svg(k)}${n}</button>`).join('')}</div>
    <div class="seg">${MARKUP_COLORS.map(([n, c]) => `<button type="button" class="mkDot" data-col="${c}" style="background:${c}" title="${n}" aria-label="${n}"></button>`).join('')}<span class="mkGap"></span><button type="button" id="mkFinish" class="on" hidden>Finish line</button><button type="button" id="mkUndo">Undo</button><button type="button" id="mkClear">Clear</button></div>
    <div class="seg"><input id="mkNote" maxlength="300" placeholder="Note for the last drawing (optional)" autocomplete="off"></div>
    <div class="seg"><button type="button" id="mkCopy" title="Copy the drawings as text (map coordinates) to paste into a message">Copy</button><button type="button" id="mkLink" title="Copy a link that reopens these drawings">Link</button><button type="button" id="mkSnap" title="What a point lands on: buildings and objects too, or the ground only (through roofs)"></button><button type="button" id="mkOthers" hidden></button><button type="button" id="mkKeep" hidden title="Make the drawings from the link your own, so you can add to them and save them"></button><span class="mkGap"></span><button type="button" id="mkClose">Close</button></div>
    <div class="sub" id="mkHint"></div>`;
  document.body.appendChild(bar);
  const $ = id => bar.querySelector('#' + id), noteEl = $('mkNote');
  function paint() {
    btn.classList.toggle('on', active); document.body.classList.toggle('drawing', active); document.body.classList.toggle('mk-move', active && tool === 'move');
    bar.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === tool));
    bar.querySelectorAll('[data-col]').forEach(b => b.classList.toggle('on', b.dataset.col === color));
    $('mkFinish').hidden = !(cur && cur.type === 'line' && cur.pts.length >= 2);
    $('mkUndo').disabled = !cur && !mine.length; $('mkClear').disabled = !mine.length && !cur; $('mkClear').textContent = clearArmed && Date.now() - clearArmed < 4000 ? 'Clear all?' : 'Clear';
    $('mkCopy').disabled = $('mkLink').disabled = !mine.length; noteEl.disabled = !mine.length;
    $('mkSnap').textContent = snap === 'model' ? 'Lands on: model' : 'Lands on: ground';
    $('mkKeep').hidden = !linked.length; $('mkKeep').textContent = `Keep ${linked.length} from link`;
    $('mkOthers').hidden = !shared.length; $('mkOthers').textContent = `Others (${shared.length})`; $('mkOthers').classList.toggle('on', showShared);
    const h = HINT[tool], n = mine.length, seen = linked.length ? ` ${linked.length} from the link.` : '';
    $('mkHint').textContent = (Array.isArray(h) ? h[isTouch ? 1 : 0] : h) + (n ? ` ${n} drawing${n > 1 ? 's' : ''}.` : '') + seen + (statusText ? ' ' + statusText : '');
  }
  function setTool(t) { if (cur) finishOrDrop(); lastTap = null; tool = t; if (t !== 'move') LS('lrv_draw_tool', t);
    /* Henry (Dec 13): with a drawing tool on, one finger / the left button draws instead of moving the map; two fingers,
       the wheel and the right button still zoom and turn. "Move" puts the map controls back exactly as they were. */
    if (active && t !== 'move') { orbit.mouseButtons.LEFT = -1; orbit.touches.ONE = -1; } else { orbit.mouseButtons.LEFT = keep.LEFT; orbit.touches.ONE = keep.ONE; }
    paint(); }
  const finishOrDrop = () => { if (cur && cur.type === 'line' && cur.pts.length >= 2) commit('line', cur.pts); else { cur = null; redrawCur(); } };
  const keep = { LEFT: orbit.mouseButtons.LEFT, ONE: orbit.touches.ONE };
  function setActive(on, startTool) { if (on === active) { if (on && startTool) setTool(startTool); return; }
    if (on && o.isWalking?.()) o.toOverview?.();
    active = on; root.visible = on; if (!on) finishOrDrop();
    setTool(on ? (startTool || LS('lrv_draw_tool') || 'free') : 'move'); statusText = ''; paint(); }
  btn.onclick = () => setActive(!active);
  $('mkClose').onclick = () => setActive(false);
  bar.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => setTool(b.dataset.tool));
  bar.querySelectorAll('[data-col]').forEach(b => b.onclick = () => { color = b.dataset.col; redrawCur(); paint(); });
  $('mkFinish').onclick = finishLine; $('mkUndo').onclick = undo; $('mkClear').onclick = () => clearAll(false);
  $('mkSnap').onclick = () => { snap = snap === 'model' ? 'ground' : 'model'; LS('lrv_draw_snap', snap); paint(); };
  $('mkOthers').onclick = () => { showShared = !showShared; LS('lrv_draw_others', showShared ? '1' : '0'); redrawShared(); paint(); };
  $('mkCopy').onclick = async () => flash(await toClipboard(JSON.stringify(exportObj())) ? 'Copied: paste it into a message.' : 'Could not copy here; use Link.');
  $('mkLink').onclick = async () => { const u = linkUrl(); try { history.replaceState(null, '', linkHash()); } catch (e) { } flash(await toClipboard(u) ? 'Link copied.' : 'The link is now in the address bar.'); };
  $('mkKeep').onclick = () => { for (const d of linked) mine.push({ ...d, id: newId(), created: d.created || new Date().toISOString() }); linked = []; redrawLinked(); redrawMine(); noteEl.value = (mine[mine.length - 1] || {}).note || ''; changed(); };
  noteEl.addEventListener('input', () => { const d = mine[mine.length - 1]; if (!d) return; d.note = noteEl.value.slice(0, 300); rebuild(gMine, mine); changed(); });
  for (const ev of ['keydown', 'keyup', 'keypress']) noteEl.addEventListener(ev, e => { if (ev === 'keydown' && e.key === 'Enter') noteEl.blur(); e.stopPropagation(); });   // typing must not drive the walk keys
  /* leaving for a walk ends drawing (the walker needs the one-finger drag) */
  document.getElementById('walkBtn')?.addEventListener('click', () => setActive(false));

  /* --- pointer input on the 3D view --- */
  const downs = new Map(); let stroke = null, multi = false, raf = 0;
  const drawing = () => active && tool !== 'move' && !(o.isWalking?.());
  const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; redrawCur(); }); };
  function ellipsePts(x0, y0, x1, y1) { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = Math.abs(x1 - x0) / 2, ry = Math.abs(y1 - y0) / 2, pts = [];
    for (let i = 0; i < ELLIPSE_N; i++) { const a = i / ELLIPSE_N * Math.PI * 2, p = pick(cx + rx * Math.cos(a), cy + ry * Math.sin(a)); if (p) pts.push(p); } return pts; }
  canvas.addEventListener('pointerdown', e => {
    if (active && o.isWalking?.()) { setActive(false); return; }
    if (!drawing()) return; downs.set(e.pointerId, 1);
    if (downs.size > 1) { multi = true; if (stroke) { stroke = null; if (cur && cur.type !== 'line') cur = null; else if (cur) cur.hover = null; redrawCur(); } return; }   // second finger: this is a zoom/turn, not a stroke
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    solids = null; stroke = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), lx: e.clientX, ly: e.clientY };
    if (tool === 'free') { const p = pick(e.clientX, e.clientY); cur = { type: 'free', pts: p ? [p] : [] }; }
    else if (tool === 'ellipse') cur = { type: 'ellipse', pts: [] };
  });
  canvas.addEventListener('pointermove', e => {
    if (!drawing() || multi) return;
    if (!stroke) { if (tool === 'line' && cur && cur.pts.length && e.pointerType === 'mouse') { cur.hover = pick(e.clientX, e.clientY); later(); } return; }   // rubber band to the mouse
    if (e.pointerId !== stroke.id) return;
    if (tool === 'free' && cur) { const evs = e.getCoalescedEvents?.() || []; for (const c of (evs.length ? evs : [e])) { if (Math.hypot(c.clientX - stroke.lx, c.clientY - stroke.ly) < 3) continue; stroke.lx = c.clientX; stroke.ly = c.clientY; const p = pick(c.clientX, c.clientY); if (p) cur.pts.push(p); } later(); }
    else if (tool === 'ellipse' && cur) { if (Math.hypot(e.clientX - stroke.x, e.clientY - stroke.y) > 8) { cur.pts = ellipsePts(stroke.x, stroke.y, e.clientX, e.clientY); later(); } }
    else if (tool === 'line' && cur && cur.pts.length) { cur.hover = pick(e.clientX, e.clientY); later(); }
  });
  const up = e => {
    downs.delete(e.pointerId); if (!downs.size && multi) { multi = false; stroke = null; return; }
    if (!stroke || e.pointerId !== stroke.id) return; const s = stroke; stroke = null; if (!drawing() || e.type === 'pointercancel') { if (cur && cur.type !== 'line') cancelCur(); return; }
    const moved = Math.hypot(e.clientX - s.x, e.clientY - s.y);
    if (tool === 'free') { const pts = cur ? simplify(cur.pts, 0.25) : []; if (pts.length >= 2 && moved + cur.pts.length > 6) commit('free', pts); else cancelCur(); }
    else if (tool === 'ellipse') { const pts = moved > 8 ? ellipsePts(s.x, s.y, e.clientX, e.clientY) : []; if (pts.length >= ELLIPSE_N / 2) commit('ellipse', pts); else cancelCur(); }
    else if (tool === 'pin') { const p = pick(e.clientX, e.clientY); if (p) commit('pin', [p]); }
    else if (tool === 'line') {
      if (lastTap && cur && cur.pts.length >= 2 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 14) { lastTap = null; finishLine(); return; }   // double-click / double-tap, or a later tap, on the last corner ends the line (never a doubled point)
      if (lastTap && cur && cur.pts.length === 1 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 14) return;   // a second tap on the first corner: not a zero-length line
      const p = pick(e.clientX, e.clientY); if (!p) return; if (!cur || cur.type !== 'line') cur = { type: 'line', pts: [] };
      cur.pts.push(p); cur.hover = null; lastTap = { x: e.clientX, y: e.clientY }; redrawCur(); }
    paint(); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  addEventListener('keydown', e => { if (!active || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '')) return;
    if (e.key === 'Enter') finishLine(); else if (e.key === 'Escape') { if (cur) cancelCur(); else setTool('move'); } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); } });

  /* --- open a #draw= link (alone or after #look=...;) --- */
  function loadLink(str) { const got = decodeDrawings(str); const sig = d => d.type + d.pts.length + ':' + d.pts[0].map(v => v.toFixed(1)) + ':' + d.pts[d.pts.length - 1].map(v => v.toFixed(1));
    const look = /(?:^#|;)(look=[-0-9.,]+)/.exec(location.hash); for (const d of got) d.camera = look ? '#' + look[1] : '';
    const have = new Set(mine.map(sig)); linked = got.filter(d => !have.has(sig(d))); redrawLinked(); paint(); return got; }
  { const h = drawHashOf(location.hash); if (h) { const got = loadLink(h); if (got.length) { setActive(true, 'move');
      if (!/(?:^#|;)look=/.test(location.hash) && !o.isWalking?.()) {   // no view in the link: look at the drawings from the south, high enough to see them all
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const d of got) for (const p of d.pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, s = Math.max(30, x1 - x0, y1 - y0), t = mapToWorld(cx, cy, groundZ(cx, cy)); orbit.target.copy(t); camera.position.set(t.x, t.y + s * 0.9, t.z + s * 0.7); orbit.update(); } } } }
  paint();

  const api = { on: t => setActive(true, t), off: () => setActive(false), tool: setTool, color: c => { color = c; paint(); }, snap: s => { snap = s; paint(); },
    list: () => mine, linked: () => linked, shared: () => shared, state: () => ({ active, tool, color, snap, cur: cur ? { type: cur.type, n: cur.pts.length } : null, status: statusText }),
    pick, cameraLook, undo, clear: () => clearAll(true), finish: finishLine, encode: () => encodeDrawings(mine), link: linkUrl, export: exportObj, load: loadLink, setShared, flush, nearestArea };
  window.__markup = api; return api;
}
