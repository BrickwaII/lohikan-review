// Camp-wide materials: ONE place for the colours and textures that repeat all over camp.
// Henry: most buildings are the exact same dark brown wood on the outside of the walls, so every building, closet,
// shed and hut takes its outside walls from here. Change a colour here and the whole camp follows.
// Use the names (PALETTE.wood.post, sidingMaterial('darkbrown'), ...) instead of raw hex colours in zone code.
import * as THREE from 'three';
import { shrink, PHOTO_MAX } from './slim.js';

export const PALETTE = {
  // outside wall boards: [board colour, gap/batten colour]. 'darkbrown' is the camp standard.
  siding: { darkbrown: ['#2a221c', '#1f1915'], brown: ['#5a4330', '#47342a'], charcoal: ['#262220', '#141210'],
            redbrown: ['#4e2f2c', '#3e2422'],   // Henry (Dec 13, T093): the archery shed's reddish-brown boards (real 360 s25)
            corrugated: ['#b8a582', '#958463'] },   // Henry: the Rec Hall alone has corrugated metal walls, painted tan outside
  // roofs: [base, line colour]
  roof: { grey: ['#7a7c7e', '#68696b'], green: ['#4a6553', '#3c5444'], metal: ['#d4d6d6', '#b9bcbd'] },
  trim: { white: 0xf1efe8, brown: 0x4a3426, dark: 0x2e241c },
  wood: { post: 0x4a3826, door: 0x3d2a1c, bench: 0x6b5236, stain: 0x6a4a2c, natural: 0x9b7b52, weathered: 0x857a6c,
    bridgeDeck: 0xb8a699, bridgeTimber: 0x88857f,   // T149 (Ghost IMG_8257, Oct 2026): footbridge behind cabins 10/11 (Henry's map note Dec 19): pale pinkish, foot-worn planks; grey posts, rails and braces
    roofTimber: 0xc4853a, roofDeckTint: 0xffb070, roofBoardPale: 0xdcbb80 },   // Henry (Dec 12 photoreal focus; T117b, Dec 13): circus roof from the 360 s07: golden truss timber; tint that turns the wood-board texture into the dark orange-brown roof boards   // weathered: grey-brown outdoor deck boards and rails (boathouse deck, photos 657b5e3bf8 / 83041367b7, T030)
  paint: { red: 0xd23b2f, yellow: 0xf2c12e, blue: 0x2f6fd6, green: 0x3fb36b, white: 0xf4f1e6,
    railing: 0xe6e2d8 },   // Henry (Dec 23, T171): "Make all the railings white." Every porch, deck and stair railing (the painted white the Lower Office and Infirmary rails already had)
  block: { face: 0x77787a, joint: 0x9a9b9a },   // T183 (Ghost 'Photo Oct 03 2026, 1 31 16 PM'): grey split-face concrete block with paler joints (the building behind the Welcome to Lohikan sign)
  concrete: 0xbfc4c8, steel: 0x5f6366, glass: 0xcfe3ef,
  stainless: 0xc9cdd0,   // T136 (Ghost IMG_8306, Oct 2026): bright stainless swim-dock ladders
  stone: { dry: 0x8b8781, dryDark: 0x6d6964, dryLight: 0xa39e96 },   // T115e (drone 360 s13, 2025): grey flat fieldstone of the Zeiger Plaza dry-stone wall
  /* Henry (Dec 12: model and 360 "basically the same"; T113c, Dec 13): Rec Hall interior colours read from the real 360 s18 (~2023): slate-blue upper wall band,
     darker slate-blue steel frames with white posts below the wall split, white panel ceiling and purlins, white window trim. interior.* values in a
     building config may be these names (core/building.js looks them up). */
  interior: { recHallBand: '#6f828c', recHallFrame: '#465668', recHallPost: '#eceee8', recHallCeiling: '#eceeea', recHallPurlin: '#fafaf6', recHallTrim: '#f1efe8', recHallTileBlue: '#96c4ff' }   /* recHallTileBlue (T113e): tint over the pale tile photo = the blue tiles of the floor border in 360 s18 */,
  /* Henry (Dec 10 area review, T056): chain-link fences (core/chainlink.js): bare galvanized steel at the skate park (real 360 s37) and pool (s22),
     black vinyl-coated mesh and black posts round the basketball courts (s14). */
  fence: { galvanized: 0xb8bec1, galvanizedPost: 0x9ba2a6, vinyl: 0x263029, vinylPost: 0x151816 },
  /* Henry (Dec 11, T094): activity assets (model/kinds/assets/): the camp's vehicles and gear. Colours read from the photos/video frames:
     the red youth quads (2013 promo video, photos 7dff4999d1 / e475f4a9b7 / b1f1b1fa96), the older yellow ones (4f8b7bc796, 2005-2010),
     the green utility ATV leading trail rides (8b8fbbda47, 2010). */
  vehicle: { red: 0xc8262a, yellow: 0xf0b81c, green: 0x2f5a2c, blue: 0x2b55b8, white: 0xeeeeea, plastic: 0x1c1c1e, rubber: 0x1a1a1a,
             frame: 0x2a2a2c, metal: 0xa9adb1, seat: 0x151515, rim: 0xc9ccd0 },
};
export const STANDARD_SIDING = 'darkbrown';
// One siding texture tile covers SIDING_TILE metres of wall, so boards are the same width on every building.
export const SIDING_TILE = 3;

// Deterministic noise so the shared textures look the same on every page load.
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

/** Siding texture (one tile = SIDING_TILE m). pattern: 'board' (vertical board and batten, the camp standard), 'liveedge' (Lower Office)
 *  or 'corrugated' (ribbed metal, Rec Hall only). */
export function sidingTexture(style = STANDARD_SIDING, pattern = 'board') {
  const [a, b] = PALETTE.siding[style] || PALETTE.siding[STANDARD_SIDING];
  return once(`siding:${style}:${pattern}`, () => { const rnd = rng(7);
    if (pattern === 'corrugated') return canvasTex(256, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h);   // vertical ribs ~7.5 cm apart
      for (let x = 0; x < w; x += 6) { const gr = g.createLinearGradient(x, 0, x + 6, 0); gr.addColorStop(0, b); gr.addColorStop(0.5, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(x, 0, 6, h); }
      for (let y = 0; y < h; y += 64) { g.fillStyle = `rgba(0,0,0,${0.05 + rnd() * 0.05})`; g.fillRect(0, y, w, 1); } });
    return pattern === 'liveedge' ? canvasTex(256, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h);   // horizontal waney-edge boards (Lower Office photos)
      for (let y = 0; y < h; y += 26) { const ph = rnd() * 6, f = 1 + rnd() * 2; g.fillStyle = b; g.beginPath(); g.moveTo(0, y);
        for (let x = 0; x <= w; x += 8) g.lineTo(x, y + 4 + Math.sin(x / w * Math.PI * 2 * f + ph) * 3.5); g.lineTo(w, y); g.fill();
        g.fillStyle = `rgba(255,235,210,${0.03 + rnd() * 0.05})`; g.fillRect(0, y + 9, w, 3); } })
    : canvasTex(256, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 28) { g.fillStyle = b; g.fillRect(x, 0, 4, h); g.fillStyle = `rgba(255,235,210,${0.02 + rnd() * 0.04})`; g.fillRect(x + 4, 0, 24, h); } }); });
}
/** Concrete block wall (T183, Ghost 'Photo Oct 03 2026, 1 31 16 PM'): 4 blocks of 0.406 m by 8 courses of 0.203 m = 1.625 m a repeat, running bond. */
export function blockTexture() { return once('block', () => { const rnd = rng(23), hex = c => '#' + c.toString(16).padStart(6, '0');
  return canvasTex(512, 512, (g, w, h) => { g.fillStyle = hex(PALETTE.block.joint); g.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { const x = c * 128 + (r % 2) * 64, y = r * 64, v = rnd();
      g.fillStyle = hex(PALETTE.block.face); g.fillRect(x + 2, y + 2, 124, 60); g.fillStyle = v > 0.5 ? `rgba(255,255,255,${(v - 0.5) * 0.14})` : `rgba(0,0,0,${(0.5 - v) * 0.22})`; if (!(r % 2 && (c === -1 || c === 3))) g.fillRect(x + 2, y + 2, 124, 60);
      for (let i = 0; i < 26; i++) { const q = rnd(); g.fillStyle = q > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; g.fillRect(x + 4 + rnd() * 100, y + 4 + rnd() * 44, 6 + rnd() * 16, 4 + rnd() * 10); } } }); }); }
/** Roof texture: shingles (grey/green) or standing-seam metal.
 *  Henry (Nov 25): the grey shingle roof is the real Dining Hall roof (2025 drone footage, tools/textures/make_roof_shingle.py)
 *  and every building with a grey shingle roof uses it. The procedural pattern below shows until the photo texture loads.
 *  Anything that clones this texture must call trackClone(tex, clone) so the clone refreshes when the photo arrives
 *  (kept outside userData: Texture.clone() JSON-copies userData, and a list of textures there blows up). */
const ROOF_PHOTO = { grey: 'textures/roof_shingle.jpg' };
const CLONES = new Map();
/* Henry (Dec 24, T200): photos still on their way; core/slim.js must not give a picture away before its photo is drawn into it */
let onTheWay = 0; export const photosPending = () => onTheWay;
function photo(src, then) { const im = new Image(); onTheWay++; im.onload = () => { onTheWay--; then(shrink(im, PHOTO_MAX)); }; im.onerror = () => { onTheWay--; }; im.src = new URL(src, import.meta.url).href; return im; }
export function trackClone(tex, c) { if (CLONES.has(tex)) CLONES.get(tex).push(c); return c; }
export function roofTexture(style = 'grey') {
  const t = roofTextureBase(style);
  if (ROOF_PHOTO[style] && !CLONES.has(t) && typeof Image !== 'undefined') {
    CLONES.set(t, []);
    photo(ROOF_PHOTO[style], img => { const c = t.image; c.width = c.height = 512; c.getContext('2d').drawImage(img, 0, 0, 512, 512);
      t.needsUpdate = true; for (const k of CLONES.get(t)) k.needsUpdate = true; });
  }
  return t;
}
function roofTextureBase(style) {
  const [a, b] = PALETTE.roof[style] || PALETTE.roof.grey;
  return once(`roof:${style}`, () => style === 'metal'
    ? canvasTex(256, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { g.fillStyle = b; g.fillRect(x, 0, 5, h); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 5, 0, 3, h); } })
    : canvasTex(256, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { g.fillStyle = b; g.fillRect(0, y, w, 2); for (let x = (y / 16 % 2) * 16; x < w; x += 32) g.fillRect(x, y, 2, 16); }
        const rnd = rng(11); for (let i = 0; i < 500; i++) { const v = rnd(); g.fillStyle = v > .5 ? `rgba(255,255,255,${(v - .5) * .12})` : `rgba(0,0,0,${v * .14})`; g.fillRect(rnd() * w, rnd() * h, 14, 7); } }));
}
/** A repeat of a shared texture (cheap clone that shares the image). */
export function repeat(tex, rx, ry) { const c = tex.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return trackClone(tex, c); }
/** Siding material for a wall w metres wide and h metres tall (boards come out the same width everywhere). */
export function sidingMaterial(style = STANDARD_SIDING, w = SIDING_TILE, h = SIDING_TILE, opts = {}) {
  return new THREE.MeshStandardMaterial({ map: repeat(sidingTexture(style, opts.pattern), w / SIDING_TILE, h / SIDING_TILE), roughness: 0.88, metalness: 0, ...(opts.side ? { side: opts.side } : {}) });
}
/** Plain coloured material from a palette value (or any hex). */
export function paletteMaterial(color, opts = {}) { return new THREE.MeshStandardMaterial({ color, roughness: 0.88, metalness: 0, ...opts }); }

/* Henry (Dec 5 2026, T040e): "If possible improving the textures of floors/ground/road/grass everywhere would be fantastic".
 * Photo floors made from the floor under each building's 360 (sources, crops and sizes: textures/README.md; recipes:
 * tools/textures/floors_recipes.json). tile = metres per texture repeat, color = the texture's average colour, shown until
 * the photo has loaded. Texture direction: image x runs along a floor's local x (rot: 90 turns it to local z).
 * One shared texture and one material per (texture, glow) for the whole camp; floorPlane() sets the UVs in metres so
 * every floor piece lines up and no clone is needed. */
export const FLOOR_TEX = {
  barn_ring_sand: { src: 'textures/floors/barn_ring_sand.jpg', tile: 3.3, color: '#796662' },      // 360 s11 (indoor riding ring)
  artcenter_concrete: { src: 'textures/floors/artcenter_concrete.jpg', tile: 3.3, color: '#8f7959' }, // 360 s12 (Arts & Crafts)
  pottery_floor: { src: 'textures/floors/pottery_floor.jpg', tile: 3.3, color: '#94756c' },         // 360 s30 (Pottery)
  rechall_vct: { src: 'textures/floors/rechall_vct.jpg', tile: 2.44, color: '#ddd1c1' },             // 360 s18 (Rec Hall), 8 x 8 tiles of 12 in
  dance_wood: { src: 'textures/floors/dance_wood.jpg', tile: 3.3, color: '#ae793a' },                // 360 s19 (dance studio)
  band_carpet: { src: 'textures/floors/band_carpet.jpg', tile: 1.67, color: '#c9b68f' },             // 360 s21 (Rec Hall rock band room)
  /* Henry (Dec 5, T040f): floors for rooms whose 360 did not give a T040e floor: cabins (360 s28, yellow painted floor between the bunks,
     shared by every generated cabin via tools/gen_cabins.py) and Cooking (360 s32, painted concrete; set in data/photo_overrides.json b015).
     512 px at ~6.5 mm/px = ~3.3 m per repeat; brightness detail from the 360, colour smoothed (textures/README.md). */
  cabin_paint: { src: 'textures/floors/cabin_paint.jpg', tile: 3.3, color: '#c89648' },              // 360 s28 (a cabin), colour toned toward the 2010/2012 cabin photos
  cooking_floor: { src: 'textures/floors/cooking_floor.jpg', tile: 3.3, color: '#7a663c' },          // 360 s32 (Cooking)
};
const FLOOR_MATS = new Map();
export function floorTexture(name) {
  const F = FLOOR_TEX[name]; if (!F) return null;
  return once(`floor:${name}`, () => { const t = canvasTex(4, 4, (g, w, h) => { g.fillStyle = F.color; g.fillRect(0, 0, w, h); });
    if (typeof Image !== 'undefined') photo(F.src, img => { t.image = img; t.needsUpdate = true; });
    return t; });
}
/** Material for a photo floor; glow = emissive share (building interiors use 0.35 so rooms read as lit). */
export function floorMaterial(name, glow = 0, opts = {}) {
  /* Henry (Dec 12 photoreal focus; T113e, Dec 13): opts.tint = a colour multiplied into the photo floor (the Rec Hall's blue tile bands are the same
     12 in tiles in blue). Floors without a tint get the same material as before (same cache key). */
  const key = `${name}:${glow}:${opts.roughness ?? 0.85}` + (opts.tint ? ':' + opts.tint : '');
  if (!FLOOR_MATS.has(key)) { const map = floorTexture(name), tint = opts.tint ? new THREE.Color(opts.tint) : null;
    FLOOR_MATS.set(key, new THREE.MeshStandardMaterial({ map, roughness: opts.roughness ?? 0.85, metalness: 0, ...(tint ? { color: tint } : {}), ...(glow ? { emissive: tint || 0xffffff, emissiveMap: map, emissiveIntensity: glow } : {}) })); }
  return FLOOR_MATS.get(key);
}
/** Flat floor piece x0..x1 / z0..z1 at height y in its parent's frame, UVs in metres of that frame (rot 90: texture x along z). */
export function floorPlane(name, x0, x1, z0, z1, y, opts = {}) {
  const F = FLOOR_TEX[name], s = 1 / F.tile, g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const x = p.getX(i), z = p.getZ(i); if (opts.rot === 90) uv.setXY(i, z * s, x * s); else uv.setXY(i, x * s, -z * s); }
  return new THREE.Mesh(g, floorMaterial(name, opts.glow || 0, opts));
}

/* Henry (Dec 5 2026, T040d): "If possible improving the textures of floors/ground/road/grass everywhere would be fantastic".
 * Sports surfaces from the camp's own 360s (sources, crops, sizes: textures/README.md; recipes: tools/textures/sports_recipes.json):
 * tennis acrylic (360 s23), basketball acrylic green + terracotta (360 s14), infield dirt (360 s27), pool deck concrete (360 s22),
 * volleyball sand (s27 grain in the approved volleyball colour). tile = metres per texture repeat, color = average colour, shown
 * until the photo has loaded. groundMaterial() = plain tiled photo (set UVs in metres with scaleUV); paintedTexture() = a court
 * drawn on a canvas with the photo grain as the paint and lines at their measured positions (redrawn once the photos load). */
export const GROUND_TEX = {
  tennis_blue: { src: 'textures/ground/tennis_blue.jpg', tile: 8.3, color: '#164e6f' },     // 360 s23, inside a front court (8.1 mm/px from the 1.37 m alley)
  tennis_green: { src: 'textures/ground/tennis_green.jpg', tile: 8.3, color: '#42543d' },   // 360 s23, the green strip between two courts
  court_green: { src: 'textures/ground/court_green.jpg', tile: 3.6, color: '#94926b' },     // 360 s14 (basketball), 3.55 mm/px from the 6 ft centre circle
  court_red: { src: 'textures/ground/court_red.jpg', tile: 1.8, color: '#d1826a' },         // 360 s14, inside the centre circle
  sand_infield: { src: 'textures/ground/sand_infield.jpg', tile: 2.9, color: '#dabb7b' },   // 360 s27 (baseball infield), T040a
  sand_volley: { src: 'textures/ground/sand_volley.jpg', tile: 3.3, color: '#e5d7b6' },     // T040d: s27 grain, approved volleyball colour (no 360 of the volleyball sand); T043: s11 loose sand, see below
  /* Henry (Dec 6, T043): "Volley ball sand is closer to beach sand, lighter than the baseball field": sand_volley.jpg is now loose sand grain from the
     indoor riding ring 360 (s11, real camp sand, ~3.3 m per tile; was the s27 infield grain at 2.9 m) toned to a light beach sand (229,215,182). Gaga pits keep their darker plain colour (LOCKED). */
  concrete: { src: 'textures/ground/concrete.jpg', tile: 3.3, color: '#b59872' },           // 360 s22 (pool deck), T040a
};
const GIMG = new Map();
function groundImage(name, cb) {
  let e = GIMG.get(name);
  if (e && e.img && !(e.img.naturalWidth || e.img.width)) e = null;   /* T200: the graphics chip has it and the page gave its copy away: read it again (the 2010 tennis surface is painted when its button is pressed) */
  if (!e) { e = { img: null, cbs: [] }; GIMG.set(name, e);
    if (typeof Image !== 'undefined') photo(GROUND_TEX[name].src, im => { e.img = im; const c = e.cbs; e.cbs = []; for (const f of c) f(); }); }
  if (e.img) cb(); else e.cbs.push(cb);
}
export function groundTexture(name) {
  const F = GROUND_TEX[name];
  return once(`ground:${name}`, () => { const t = canvasTex(4, 4, (g, w, h) => { g.fillStyle = F.color; g.fillRect(0, 0, w, h); });
    groundImage(name, () => { t.image = GIMG.get(name).img; t.needsUpdate = true; }); return t; });
}
const GROUND_MATS = new Map();
export function groundMaterial(name, opts = {}) {
  const key = `${name}:${opts.roughness ?? 0.9}:${opts.side ?? 0}`;
  if (!GROUND_MATS.has(key)) GROUND_MATS.set(key, new THREE.MeshStandardMaterial({ map: groundTexture(name), roughness: opts.roughness ?? 0.9, metalness: 0, ...(opts.side ? { side: opts.side } : {}) }));
  return GROUND_MATS.get(key);
}
/** Scale (and shift) a geometry's UVs so a groundMaterial tile comes out at its real size: su = metres across the UV range / tile. */
export function scaleUV(geom, su, sv, ou = 0, ov = 0) { const uv = geom.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su + ou, uv.getY(i) * sv + ov); return geom; }
/** A court painted on a canvas: draw(g, w, h, paint) where paint(name, pxPerMetre) is a photo-grain fill (or the plain colour before load). */
export function paintedTexture(key, w, h, names, draw) {
  return once(`paint:${key}`, () => {
    const paint = g => (name, ppm) => { const e = GIMG.get(name); if (!e || !e.img || !(e.img.naturalWidth || e.img.width)) return GROUND_TEX[name].color;
      const p = g.createPattern(e.img, 'repeat'), s = ppm * GROUND_TEX[name].tile / e.img.width; p.setTransform(new DOMMatrix([s, 0, 0, s, 0, 0])); return p; };
    const t = canvasTex(w, h, (g) => draw(g, w, h, paint(g))); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 16;
    let left = names.length;
    for (const n of names) groundImage(n, () => { if (--left === 0) { const g = t.image.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, w, h, paint(g)); t.needsUpdate = true; } });
    return t; });
}
