/* Henry (Dec 24, T200): "The model viewer keeps crashing when I try to move around it on" a phone. Phones close a page that needs more than about 1-1.5 GB,
   and the camp needed ~1.4 GB (measured on a phone-size page, tools/tests/phone_memory.py). These three functions store the same shapes in less
   memory. Only used on touch devices (or with ?slim=1; ?slim=0 turns it off): a computer keeps exactly what it had. Henry (Dec 5): quality first, so nothing is left out:
   - weld(): roads, lawns and fields were loose triangles, every corner stored ~6 times. Now each corner once. The light on them is averaged over the
     triangles that meet in a corner (as T180 already did for the pavement); on nearly flat ground that is the same picture. All-zero columns are dropped (WebGL reads 0 for them).
   - shareShapes(): beds, posts, doors... with exactly the same numbers use one copy;
   - shrink(): a ground photo wider than `max` is loaded at `max` (the far-away aerial only). */
import * as THREE from 'three';

const page = typeof window !== 'undefined' && typeof location !== 'undefined' && typeof matchMedia === 'function', ask = page ? new URLSearchParams(location.search) : null;
export const TOUCH = page && matchMedia('(pointer:coarse)').matches;
/** the same picture with less memory, on every device (Henry, Dec 24: "I'm also worried that the desktop version will also have similar issues, especially as we add more details"); ?slim=0 = the old way */
export const SLIM = page && ask.get('slim') !== '0';
/* Henry (Dec 24, T200): "refine the model to have a simpler version that works better on mobile". One model, two settings (menu button 'Detail', kept on this device;
   ?detail=light|full forces it, Quality: Low goes with light). Light is where phones and tablets start. Light loads less: ground, road and floor photos at 512 dots instead of
   1024, no picture wider than LIGHT_MAX, the far aerial at 1024. Every shape is the same as in Full (Henry, Dec 24: "Lower res is fine, accuracy shouldn't be lost entirely"). */
const saved = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
export const LIGHT = page && (() => { const d = ask.get('detail') || (/^(low)$/i.test(ask.get('quality') || '') ? 'light' : saved('lohi_detail')); return d === 'light' || d === 'full' ? d === 'light' : TOUCH || saved('lohi_quality') === 'low'; })();
export const LIGHT_MAX = 1536, PHOTO_MAX = LIGHT ? 512 : Infinity;
/** the Quality button: Low always goes with light; leaving Low gives back what this device had. True = the camp must be loaded again */
export function lowChanges(q) { if (q === 'low') { try { localStorage.removeItem('lohi_detail'); } catch (e) {} } const d = saved('lohi_detail'); return (q === 'low' || (d ? d === 'light' : TOUCH)) !== LIGHT; }
/** the button: the camp is loaded again at the other setting, same place */
export function setDetail(d, view) { try { if (d) localStorage.setItem('lohi_detail', d); sessionStorage.setItem('lohi_reopen', JSON.stringify({ n: [], v: view, at: Date.now() })); } catch (e) {}
  const u = new URL(location.href); u.searchParams.delete('detail'); if (/^low$/i.test(u.searchParams.get('quality') || '')) u.searchParams.delete('quality'); if (u.href === location.href) location.reload(); else location.replace(u.href); }

/** loose triangles -> shared corners; same triangles in the same order */
export function weld(geo) {
  if (geo.index) return geo;
  const A = geo.attributes, P = A.position.array, n = A.position.count, keys = Object.keys(A).filter(k => k !== 'normal');
  const U = keys.map(k => [new Uint32Array(A[k].array.buffer, A[k].array.byteOffset, A[k].array.length), A[k].itemSize]), same = (i, j) => { for (const [u, s] of U) for (let c = 0; c < s; c++) if (u[i * s + c] !== u[j * s + c]) return false; return true; };
  let size = 16; while (size < 2 * n) size *= 2; const tab = new Int32Array(size).fill(-1), mask = size - 1, p = U[keys.indexOf('position')][0], first = new Int32Array(n), I = new Uint32Array(n); let m = 0;
  for (let i = 0; i < n; i++) { let h = Math.imul(p[3 * i], 0x9E3779B1) ^ Math.imul(p[3 * i + 1], 0x5F356495) ^ Math.imul(p[3 * i + 2], 0x85EBCA77); h = (h ^ (h >>> 15)) & mask;
    for (;;) { const t = tab[h]; if (t < 0) { tab[h] = m; first[m] = i; I[i] = m++; break; } if (same(first[t], i)) { I[i] = t; break; } h = (h + 1) & mask; } }
  const g = new THREE.BufferGeometry(), N = new Float32Array(3 * m);
  for (const k of keys) { const s = A[k].itemSize, a = A[k].array, b = new Float32Array(m * s); let any = k === 'position'; for (let j = 0; j < m; j++) for (let c = 0; c < s; c++) { const v = b[j * s + c] = a[first[j] * s + c]; if (v !== 0) any = true; }
    if (any) g.setAttribute(k, new THREE.BufferAttribute(b, s)); }
  for (let t = 0; t < n; t += 3) { const a = 3 * t, ux = P[a + 3] - P[a], uy = P[a + 4] - P[a + 1], uz = P[a + 5] - P[a + 2], vx = P[a + 6] - P[a], vy = P[a + 7] - P[a + 1], vz = P[a + 8] - P[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (let k = 0; k < 3; k++) { const j = 3 * I[t + k]; N[j] += x; N[j + 1] += y; N[j + 2] += z; } }   // larger triangles count more, like computeVertexNormals
  for (let j = 0; j < N.length; j += 3) { const l = Math.hypot(N[j], N[j + 1], N[j + 2]); if (l > 0) { N[j] /= l; N[j + 1] /= l; N[j + 2] /= l; } else N[j + 1] = 1; }
  g.setAttribute('normal', packNormals(new THREE.BufferAttribute(N, 3))); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
}

/** meshes below `roots` whose shapes hold exactly the same numbers use one shape. Call when everything stands in its place (nothing edits shapes any more). */
export function shareShapes(roots) {
  const byKey = new Map(), done = new Map(); let saved = 0;
  const arrs = g => [g.index, ...Object.keys(g.attributes).sort().map(k => g.attributes[k])].map(a => a && a.array), raw = a => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
  const equal = (a, b) => { const A = arrs(a), B = arrs(b); return A.length === B.length && A.every((x, i) => { const y = B[i]; if (x === y) return true; if (!x || !y || x.constructor !== y.constructor || x.length !== y.length) return false; const p = raw(x), q = raw(y); for (let k = 0; k < p.length; k++) if (p[k] !== q[k]) return false; return true; }); };
  for (const root of roots) root.traverse(o => { const g = o.geometry; if (!o.isMesh || !g || o.isSkinnedMesh || o.userData.noShare) return;
    if (done.has(g)) { o.geometry = done.get(g); return; }
    const L = Object.values(g.attributes); if (!L.length || Object.keys(g.morphAttributes).length || L.some(a => !a.array || a.usage !== THREE.StaticDrawUsage) || g.isInstancedBufferGeometry) { done.set(g, g); return; }
    let h = 0; for (const a of arrs(g)) if (a) { const b = raw(a), w = Math.max(1, b.length >> 7); for (let i = 0; i < b.length; i += w) h = Math.imul(h ^ b[i], 0x01000193); h = Math.imul(h ^ b.length, 0x01000193); }
    const key = h + '|' + Object.keys(g.attributes).sort().map(k => k + g.attributes[k].itemSize + g.attributes[k].normalized).join() + '|' + g.drawRange.start + ',' + g.drawRange.count + '|' + JSON.stringify(g.groups) + '|' + JSON.stringify(g.userData), list = byKey.get(key) || [];
    const twin = list.find(q => equal(q, g)); if (twin) { for (const a of arrs(g)) if (a) saved += a.byteLength; g.dispose(); done.set(g, twin); o.geometry = twin; } else { list.push(g); byKey.set(key, list); done.set(g, g); } });
  return saved;
}

/** the picture at most `max` wide */
export function shrink(image, max) {
  if (!(image.width > max)) return image; const c = document.createElement('canvas'); c.width = max; c.height = Math.round(image.height * max / image.width);
  const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(image, 0, 0, c.width, c.height); return c;
}

/* Henry (Dec 24, T200), second round. The numbers of a shape live twice: in the page's memory and on the graphics chip. On phones:
   - packNormals / packUV: directions in 4 bytes instead of 12 (a turn of < 0.5 degree at most), photo places in 4 instead of 8 (0..1 only, the terrain);
   - compact(): the parts of a finished building: equal corners stored once, directions packed, photo places dropped where the surface has no photo;
   - giveAway(): once the chip has its copy, the page's copy is dropped (nothing reads it any more: ground, roads, merged copies);
   - dropIndex(): takes a list of triangles off the chip again (terrain detail levels that are no longer shown);
   - releasePictures(): photos and drawn pictures are unpacked in memory (4 bytes per dot); once the chip has them the page's copy goes. */
export function packNormals(a) { const n = a.count, s = a.array, q = new Int8Array(4 * n); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) q[4 * i + k] = Math.round(s[3 * i + k] * 127); return new THREE.BufferAttribute(q, 4, true); }
export function packUV(a) { const s = a.array, q = new Uint16Array(s.length); for (let i = 0; i < s.length; i++) q[i] = Math.round(s[i] * 65535); return new THREE.BufferAttribute(q, 2, true); }

const onChip = new WeakSet(), empty = a => { a.array = new a.array.constructor(0); };
/** remember when an attribute has reached the graphics chip, so giveAway() can be asked for later */
export function watch(a) { a.onUpload(() => onChip.add(a)); return a; }
export function giveAway(a) { if (!a || !a.array.length) return; if (onChip.has(a)) empty(a); else a.onUpload(() => { onChip.add(a); empty(a); }); }
export function dropIndex(g) { const A = g.attributes; g.attributes = {}; g.dispose(); g.attributes = A; g.index = null; }

const PHOTO = ['map', 'emissiveMap', 'bumpMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'alphaMap', 'aoMap', 'lightMap', 'displacementMap'];
export function compact(root) {
  root.traverse(o => { const g = o.geometry, m = o.material; if (!o.isMesh || o.isInstancedMesh || !g || g.index || Array.isArray(m) || m.isShaderMaterial || !g.attributes.normal) return;
    const A = g.attributes, keys = Object.keys(A); if (keys.some(k => !(A[k].array instanceof Float32Array)) || keys.length > 3) return;
    const use = keys.filter(k => k !== 'uv' || PHOTO.some(p => m[p])), U = use.map(k => [new Uint32Array(A[k].array.buffer, A[k].array.byteOffset, A[k].array.length), A[k].itemSize]), n = A.position.count;
    let size = 16; while (size < 2 * n) size *= 2; const tab = new Int32Array(size).fill(-1), first = new Int32Array(n), I = new Uint32Array(n); let c = 0;
    for (let i = 0; i < n; i++) { let h = 0; for (const [u, s] of U) for (let k = 0; k < s; k++) { h = Math.imul(h ^ u[i * s + k], 0x9E3779B1); h ^= h >>> 15; } h &= size - 1;
      for (;;) { const t = tab[h]; if (t < 0) { tab[h] = c; first[c] = i; I[i] = c++; break; } const f = first[t]; if (U.every(([u, s]) => { for (let k = 0; k < s; k++) if (u[f * s + k] !== u[i * s + k]) return false; return true; })) { I[i] = t; break; } h = (h + 1) & (size - 1); } }
    const q = new THREE.BufferGeometry(); q.userData = g.userData; q.name = g.name;
    for (const k of use) { const s = A[k].itemSize, a = A[k].array, b = new Float32Array(c * s); for (let j = 0; j < c; j++) for (let e = 0; e < s; e++) b[j * s + e] = a[first[j] * s + e]; const at = new THREE.BufferAttribute(b, s); q.setAttribute(k, k === 'normal' ? packNormals(at) : at); }
    q.setIndex(new THREE.BufferAttribute(c < 65536 ? new Uint16Array(I) : I, 1)); o.geometry = q; g.dispose(); });
}

/** pictures whose every use has reached the graphics chip: the unpacked copy in the page's memory goes. keep: textures something still reads. Returns bytes. */
export function releasePictures(scene, renderer, keep = []) {
  const by = new Map(), held = new Set(keep.filter(Boolean).map(t => t.source)), P = renderer.properties, seen = new Set(); let freed = 0;
  scene.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) { if (seen.has(m)) continue; seen.add(m); const T = Object.values(m); if (m.userData.u) for (const u of Object.values(m.userData.u)) T.push(u.value);
    for (const t of T) if (t && t.isTexture && t.source.data && !t.isDataTexture) { const d = t.isCompressedTexture ? t.source : t.source.data; if (!by.has(d)) by.set(d, new Set()); by.get(d).add(t); } } });
  for (const [d, set] of by) { const T = [...set]; if (T.some(t => held.has(t.source) || !P.has(t) || P.get(t).__version !== t.version || !P.get(t).__webglTexture)) continue;
    if (T[0].isCompressedTexture) { for (const t of T) { for (const m of t.mipmaps || []) if (m.data) { freed += m.data.byteLength; m.data = null; } } continue; }
    const w = d.naturalWidth || d.width, h = d.naturalHeight || d.height; if (!(w * h > 4096)) continue; freed += 4 * w * h;
    for (const t of T) t.source.data = null;
    if (d.tagName === 'CANVAS') d.width = d.height = 0; else if (d.tagName === 'IMG') { d.onload = d.onerror = null; d.removeAttribute('src'); } else d.close?.(); }
  return freed;
}

/** iPhones take the graphics chip away from a page that was in the background for a while. The page has given its copies away, so it opens again, at the same place. */
export function reopenAfterLoss(canvas, place) {
  const KEY = 'lohi_reopen'; let lost = false;
  const go = () => { if (!lost || document.hidden) return; lost = false; let n = [], t = Date.now(); try { n = (JSON.parse(sessionStorage.getItem(KEY)) || {}).n || []; } catch (e) {} n = n.filter(x => t - x < 180000); if (n.length > 1) return;   // twice in 3 minutes: stop, never a loop
    try { sessionStorage.setItem(KEY, JSON.stringify({ n: [...n, t], v: place(), at: t })); } catch (e) { return; } location.reload(); };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; setTimeout(go, 500); }); document.addEventListener('visibilitychange', () => setTimeout(go, 300));
  try { const s = JSON.parse(sessionStorage.getItem(KEY)); if (s && s.v && Date.now() - s.at < 60000) { sessionStorage.setItem(KEY, JSON.stringify({ n: s.n })); return s.v; } } catch (e) {} return null;
}
