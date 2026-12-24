/* The new viewer menu (T199: T165, T166, T167, T170), a HIDDEN PREVIEW: loaded only with ?ui=new in the address. Without it this file is never fetched.
   Henry (Dec 23): "it's very clunky UI, especially when you're in the circus. If you're trying to modify the layout of the building and which mode it's in, it covers almost the entire screen on mobile."
   Henry (Dec 23): "For the ui changes, keep in mind that we might need to differentiate between the Mobile and desktop versions".
   Henry (Dec 23): "Ideally I also want to remove the "turn on realistic photo mode button": no such button here; ?realphotos=1 brings it back for our own comparing.
   Built from the recommended options 1A 2A 3A 4A (Henry has not picked yet), in the light camp green of the review site:
   - phone: five tabs at the bottom (Go to, Overview, Walk, Notes, Menu), everything else in sheets above them; circus acts as one row of chips above the tabs;
   - computer: one bar at the top with the same things as drop-downs; circus acts as a bar at the bottom.
   How it works: the page's own buttons stay in the page, out of sight, and still do the work: every control here presses one of them and reads its state back.
   So a change to what a button does needs no change here. The page hands over the few things it keeps to itself in init(H) (end of the page's script).
   Render tools hide the children of <body> with an inline display:none: everything new lives in one element (#nu), and nothing shown uses display !important. */
const CSS = `
  .nu{--bg:#fffdf8;--soft:#f2eee4;--ink:#1d2a22;--mute:#56665b;--line:#d9d3c4;--green:#1f4d33;--gold:#c8961e;--sb:env(safe-area-inset-bottom,0px);--st:env(safe-area-inset-top,0px);--sl:env(safe-area-inset-left,0px);--sr:env(safe-area-inset-right,0px);--tabs:calc(60px + var(--sb));--strip:0px;--kb:0px;--tap:44px;--vh:100vh}
  @supports (height:100dvh){ .nu{--vh:100dvh} }
  /* the old menus: out of sight, still pressed from here. #ui keeps a place, because the walker (pegman) starts 34 px under it */
  .nu #uiToggle,.nu #help,.nu #goPanel{visibility:hidden;pointer-events:none}
  .nu #ui{visibility:hidden;pointer-events:none;left:50%;right:auto;top:10px;width:0;height:0;padding:0;overflow:hidden}
  .nu #ui *{pointer-events:none}
  .nu #ui #walkBtn{position:absolute;left:0;top:0;width:0;padding:0;border:0}
  .nu-phone #ui{top:auto;bottom:calc(var(--tabs) + 76px)}
  .nu-desk #ui{top:112px}

  #nu{color:var(--ink);font-size:15px;line-height:1.3}
  #nu button,.nu .panel button,#circusUI button{font-family:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent;cursor:pointer}
  #nu :focus-visible,.nu .panel :focus-visible,#circusUI :focus-visible{outline:3px solid var(--gold);outline-offset:-2px}
  #nu [hidden]{display:none}
  #nu svg,#circusUI svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none;display:block}
  #nu a{color:var(--green)}

  /* phone tabs */
  #nuTabs{position:fixed;left:0;right:0;bottom:0;z-index:7;height:var(--tabs);box-sizing:border-box;padding:0 var(--sr) var(--sb) var(--sl);display:grid;grid-template-columns:repeat(5,1fr);background:var(--bg);border-top:1px solid var(--line)}
  #nuTabs button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:0;padding:0;border:0;border-top:3px solid transparent;background:none;color:var(--mute);font-size:12px}
  #nuTabs button.on{border-top-color:var(--gold);color:var(--ink);font-weight:700}
  #nuTabs .mid i{display:grid;place-items:center;width:52px;height:31px;border-radius:9px;background:var(--green);color:#fff}
  #nuTabs .mid{color:var(--ink)}
  .nu-desk #nuTabs,.nu-hide #nuTabs,.nu-phone .drawing #nuTabs{display:none}

  /* computer: top bar */
  #nuTop{position:fixed;left:0;right:0;top:0;height:52px;z-index:7;display:flex;align-items:stretch;gap:2px;padding:0 14px;background:var(--bg);border-bottom:1px solid var(--line)}
  #nuTop b{align-self:center;font-size:17px;margin-right:4px}#nuTop a{align-self:center;font-size:13px;margin-right:16px}
  #nuTop .lk{display:flex;align-items:center;gap:6px;border:0;border-bottom:3px solid transparent;border-top:3px solid transparent;background:none;color:var(--ink);font-size:14.5px;font-weight:600;padding:0 12px}
  #nuTop .lk:hover{background:var(--soft)}#nuTop .lk.on{border-bottom-color:var(--gold)}#nuTop .lk svg{width:18px;height:18px}
  #nuTop .sp{flex:1}
  #nuTop .main{align-self:center;height:36px;border-radius:8px;border:0;background:var(--green);color:#fff;font-size:14px;font-weight:600;padding:0 14px}
  .nu-phone #nuTop,.nu-hide #nuTop{display:none}

  /* sheets (phone) and drop-downs (computer) */
  .nuSheet{position:fixed;z-index:6;box-sizing:border-box;background:var(--bg);overflow:auto;overscroll-behavior:contain;padding:0 14px 14px;-webkit-overflow-scrolling:touch}
  .nu-phone .nuSheet{left:0;right:0;bottom:max(var(--tabs),var(--kb));max-height:min(calc(var(--vh)*.62),calc(var(--vh) - var(--tabs) - var(--st) - 8px),calc(var(--vh) - var(--kb) - 12px));border-radius:16px 16px 0 0;border-top:1px solid var(--line);box-shadow:0 -6px 24px #0003}
  .nu-desk .nuSheet{top:60px;width:320px;max-height:calc(var(--vh) - 130px);border:1px solid var(--line);border-radius:12px;box-shadow:0 10px 32px #0004;padding-top:10px;scrollbar-width:thin}
  .nu-desk .nuSheet.wide{width:420px}
  .nuHead{position:sticky;top:0;z-index:2;display:flex;align-items:center;min-height:52px;margin:0 -14px;padding:0 4px 0 16px;background:var(--bg);font-size:17px;font-weight:700;touch-action:none}
  .nuHead::before{content:'';position:absolute;top:6px;left:50%;width:40px;height:4px;margin-left:-20px;border-radius:2px;background:var(--line)}
  .nuHead span{flex:1}.nuHead button,#circusUI .nuX{display:grid;place-items:center;width:48px;height:48px;padding:0;border:0;background:none;color:var(--ink)}
  .nu-desk .nuHead{display:none}
  .nuSheet button.b{min-height:var(--tap);border-radius:9px;border:1px solid var(--line);background:var(--soft);color:var(--ink);font-size:14.5px;text-align:left;padding:4px 12px;width:100%}
  .nuSheet button.b:active{background:#e4decf}
  .nuSheet .two{display:grid;grid-template-columns:1fr 1fr;gap:7px}
  .nu-desk .nuSheet{--tap:36px}.nu-desk.nu-touch .nuSheet{--tap:44px}
  .nu-desk .nuSheet .sws{grid-template-columns:1fr;gap:5px}
  .nuSheet .sw{display:flex;align-items:center;justify-content:space-between;gap:8px}
  .nuSheet .sw small{display:block;color:var(--mute);font-size:12px}
  .nuSheet .sw::after{content:'';flex:none;width:38px;height:22px;border-radius:11px;background:radial-gradient(circle at 11px 11px,#fff 0 8px,#fff0 8.5px) #8b8f83}
  .nuSheet .sw[aria-checked=true]::after{background:radial-gradient(circle at 27px 11px,#fff 0 8px,#fff0 8.5px) #2f8a55}
  .nuSheet .full{grid-column:1/-1}
  .nuSheet h3{margin:14px 0 6px;font-size:13px;font-weight:600;color:var(--mute)}
  .nuSheet .sg{display:flex}
  .nuSheet .sg button{flex:1;min-height:var(--tap);margin-left:-1px;border:1px solid var(--line);background:var(--soft);color:var(--ink);font-size:14px;padding:0 4px}
  .nuSheet .sg button:first-child{border-radius:9px 0 0 9px;margin:0}.nuSheet .sg button:last-child{border-radius:0 9px 9px 0}
  .nuSheet .sg button.on{background:var(--green);border-color:var(--green);color:#fff;font-weight:600}
  .nuSheet details{border-top:1px solid var(--line)}.nuSheet details:first-of-type{border-top:0}
  .nuSheet summary{display:flex;align-items:center;justify-content:space-between;min-height:48px;font-weight:600;list-style:none;cursor:pointer}
  .nuSheet summary::-webkit-details-marker{display:none}.nuSheet summary::after{content:'\\25BE'}.nuSheet details[open]>summary::after{content:'\\25B4'}
  .nuSheet details>:last-child{margin-bottom:12px}.nuSheet summary+h3{margin-top:0}
  .nuFind{position:sticky;top:52px;z-index:1;background:var(--bg);padding:0 0 8px}.nu-desk .nuFind{top:-10px;padding-top:2px}
  .nu-desk .nuSheet.wide{padding-top:10px}
  .nuFind input{width:100%;box-sizing:border-box;height:46px;font:inherit;font-size:16px;padding:0 12px;border-radius:9px;border:1px solid #a9a594;background:#fff;color:var(--ink);-webkit-user-select:text;user-select:text}
  .nuHere{color:var(--mute);font-size:13.5px}

  /* circus acts: the page's own picker (it knows when you are at the circus), as one row of chips */
  .nu #circusUI{left:0;right:0;bottom:var(--tabs);max-width:none;height:60px;box-sizing:border-box;z-index:5;padding:0;border-radius:14px 14px 0 0;border:0;border-top:1px solid var(--line);background:var(--bg);color:var(--ink);display:none;align-items:center;touch-action:pan-x}
  .nu #circusUI.show.open{display:flex}
  .nu #circusUI .ptitle{display:none}
  #nuActs{flex:1;min-width:0;display:flex;gap:7px;overflow-x:auto;overscroll-behavior:contain;padding:0 22px 0 10px;scrollbar-width:none;-webkit-mask:linear-gradient(90deg,#000 calc(100% - 24px),#0000);mask:linear-gradient(90deg,#000 calc(100% - 24px),#0000)}
  .nu #nuActs,.nu #nuActs *{touch-action:pan-x}   /* sideways: more acts; down: close */
  #nuActs .seg{flex:none;flex-wrap:nowrap;gap:7px;margin:0 !important}
  .nu #circusUI .seg button{flex:none;height:44px;padding:0 15px;border-radius:22px;border:1px solid var(--line);background:var(--soft);color:var(--ink);font-size:14px;white-space:nowrap}
  .nu #circusUI .seg button.on{background:var(--green);border-color:var(--green);color:#fff;font-weight:600}
  .nu #circusUI .nuX{flex:none}
  #nuCircus{position:fixed;right:calc(10px + var(--sr));bottom:calc(var(--tabs) + 12px);z-index:4;display:flex;align-items:center;gap:7px;height:46px;padding:0 15px 0 12px;border-radius:23px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:14.5px;font-weight:600;box-shadow:0 2px 10px #0003}
  .nu-desk #nuCircus{bottom:16px;right:16px}
  .nu-desk #circusUI{left:50%;right:auto;transform:translateX(-50%);bottom:14px;width:max-content;max-width:calc(100vw - 32px);border:1px solid var(--line);border-radius:14px;box-shadow:0 4px 18px #0004}
  .nu .drawing #circusUI,.nu .dropping #circusUI,.nu-hide #circusUI,.nu .drawing #nuCircus,.nu .dropping #nuCircus,.nu-hide #nuCircus{visibility:hidden;pointer-events:none}

  .nu #stick{left:calc(18px + var(--sl));bottom:calc(var(--tabs) + 18px + var(--strip));transition:bottom .15s}
  .nu-desk #stick,.nu-hide #stick{bottom:calc(24px + var(--strip) + var(--sb))}
  .nu .drawing #stick{visibility:hidden}

  /* the line at the top: what to do now (choosing a spot), or the first-use hint */
  #nuTip{position:fixed;z-index:8;left:50%;transform:translateX(-50%);top:calc(10px + var(--st));width:max-content;max-width:min(calc(100vw - 20px),440px);box-sizing:border-box;display:flex;align-items:center;gap:12px;padding:8px 8px 8px 14px;border-radius:12px;background:var(--bg);border:1px solid var(--line);box-shadow:0 3px 16px #0004;font-size:14.5px}
  #nuTip ul{margin:0;padding:0;list-style:none}#nuTip li{margin:3px 0}
  #nuTip button{flex:none;min-width:64px;height:44px;border-radius:9px;border:0;background:var(--green);color:#fff;font-size:14px;font-weight:600}
  .nu-desk #nuTip{top:64px}
  #nuShow{position:fixed;z-index:8;right:calc(10px + var(--sr));bottom:calc(10px + var(--sb));display:grid;place-items:center;width:48px;height:48px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink)}
  html:not(.nu-hide) #nuShow{display:none}

  /* the page's own forms: Leave a note, All notes (and Adjust on our own page) */
  .nu .panel,.nu #adj{background:var(--bg);color:var(--ink);border-color:var(--line);z-index:8}
  .nu .panel{box-sizing:border-box;width:min(94vw,420px);padding:14px;font-size:15px}
  .nu .panel .ptitle{font-size:17px}.nu .panel .sub{font-size:13px;opacity:1;color:var(--mute)}
  .nu .panel button,.nu #adj button,.nu #adj select{min-height:44px;border-radius:9px;border:1px solid var(--line);background:var(--soft);color:var(--ink);padding:4px 14px}
  .nu .panel #noteSave{background:var(--green);border-color:var(--green);color:#fff;font-weight:600}
  .nu .panel input:not([type=checkbox]),.nu .panel textarea{font-size:16px !important;box-sizing:border-box;-webkit-user-select:text;user-select:text}   /* 16 px: an iPhone zooms the page into anything smaller */
  .nu .panel input[type=checkbox]{width:22px;height:22px;vertical-align:middle;margin:0 6px 0 0}
  .nu .panel #listBody>div{border-color:var(--line) !important}
  .nu-phone .panel{left:0;right:0;top:auto;bottom:max(var(--tabs),var(--kb));transform:none;width:auto;max-height:min(calc(var(--vh)*.62),calc(var(--vh) - var(--kb) - 12px));border-radius:16px 16px 0 0}
  .nu-phone .panel #listBody{max-height:none !important}
  .nu-phone #mkBar{bottom:calc(10px + var(--sb))}
  .nu .placelbl{background:#fffdf8e6;color:#1d2a22;border-color:#1f4d3355;font-size:12px;padding:2px 7px;font-weight:600}
  .nu .pinlbl{background:#1f4d33e6;border:1px solid #ffffff66;padding:3px 9px}
  @media (orientation:landscape){ .nu-phone{--tabs:calc(50px + var(--sb))}
    .nu-phone #nuTabs button{flex-direction:row;gap:6px}.nu-phone #nuTabs .mid i{width:40px;height:28px}
    .nu-phone .nuSheet,.nu-phone .panel{left:auto;right:var(--sr);width:min(460px,calc(100vw - 180px));max-height:calc(var(--vh) - var(--tabs) - 60px)} }
`;
const root = document.documentElement, $ = id => document.getElementById(id);
{ const s = document.createElement('style'); s.id = 'nuCss'; s.textContent = CSS; document.head.appendChild(s); root.classList.add('nu');
  const vp = document.querySelector('meta[name=viewport]'); if (vp && !/viewport-fit/.test(vp.content)) vp.content += ',viewport-fit=cover'; }   // iPhones: gives the safe areas their size

const ICON = { go: '<path d="M12 21s-7-6.2-7-11.500a7 7 0 0 1 14 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>', map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  walk: '<circle cx="13" cy="4" r="1.800"/><path d="M9 21l3-6-2-3 1-5 3 2 3 1M12 15l3 2 1 4M11 7l-3 2-1 3"/>', note: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  circ: '<path d="M12 3v3M12 6L3 13h18zM5 13v7h14v-7M10 20v-4h4v4"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>' };
const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (tag === 'button') e.type = 'button'; return e; };
const btn = (html, cls, f, label) => { const b = el('button', cls, html); b.onclick = () => f(b); if (label) b.setAttribute('aria-label', label); return b; };
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
const press = id => $(id)?.click(), has = id => { const b = $(id); return !!b && !b.hidden && b.style.display !== 'none'; }, isOn = id => !!$(id)?.classList.contains('on');
const coarse = matchMedia('(pointer:coarse)'), params = new URLSearchParams(location.search);

/** H = what the page hands over: { THREE, camera, orbit, mode(), areas, places, pins, buildings, groups: {places, pins, notes}, goArea, goFlyTo, currentView, showView, nearestPlace, worldToMap, groundZ, Z_BASE, pinCircus, speeds } */
export function init(H) {
  document.body.classList.remove('ui-hidden');   // the old "hide the menus" choice is for the old menus (it stays remembered there)
  const nu = el('div'); nu.id = 'nu'; document.body.appendChild(nu);
  for (const ev of ['keydown', 'keyup']) nu.addEventListener(ev, e => { if (e.key !== 'Escape' && e.target.matches('input')) e.stopPropagation(); });   // typing a place must not walk you away
  for (const p of document.querySelectorAll('.panel')) for (const ev of ['keydown', 'keyup']) p.addEventListener(ev, e => { if (e.key !== 'Escape') e.stopPropagation(); });
  const dropping = () => document.body.classList.contains('dropping'), stopDrop = () => { if (dropping()) press('walkBtn'); };
  const phone = () => root.classList.contains('nu-phone');

  /* ---------- sheets: one at a time ---------- */
  let sheet = null;
  function close(focus) { if (!sheet) return; const s = sheet; sheet = null; s.el.remove(); if (focus) s.from?.focus?.({ preventScroll: true }); sync(); }
  function open(id, title, kids, from) {
    const same = sheet?.id === id; close(); if (same) return; document.exitPointerLock?.(); stopDrop(); setActs(false); closeForms();
    const e = el('div', 'nuSheet' + (id === 'go' ? ' wide' : '')), h = el('div', 'nuHead', `<span>${title}</span>`); e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', title); e.tabIndex = -1;
    h.append(btn(ic('x'), '', () => close(true), 'Close')); e.append(h, ...kids); swipe(h, e, () => { if (sheet?.el === e) close(); }); nu.append(e); sheet = { id, el: e, from };
    if (!phone() && from) e.style.left = Math.max(10, Math.min(innerWidth - e.offsetWidth - 10, from.getBoundingClientRect().left)) + 'px';
    if (!coarse.matches) (e.querySelector('input') || e).focus({ preventScroll: true }); sync(); }
  /* pull down to close: the sheet follows the finger and closes when it lets go (removing it under the finger made phones lose the next tap) */
  function swipe(h, box, done) { const on = box === h ? window : h; let y = null, d = 0; h.addEventListener('pointerdown', e => { y = box === h || !e.target.closest('button') ? e.clientY : null; d = 0; if (y !== null && box !== h) h.setPointerCapture(e.pointerId); });
    on.addEventListener('pointermove', e => { if (y === null || !phone()) return; d = Math.max(0, e.clientY - y); box.style.transform = d > 6 ? `translateY(${d}px)` : ''; });
    const end = ok => () => { if (y === null) return; y = null; const go = ok && d > 34 && phone(); if (!go) box.style.transform = ''; else setTimeout(() => { box.style.transform = ''; done(); }, 30); }; on.addEventListener('pointerup', end(true)); on.addEventListener('pointercancel', end(false)); }
  const closeForms = () => { for (const id of ['notePanel', 'listPanel']) if ($(id)) $(id).style.display = 'none'; };
  /* a tap (not a drag) on the picture closes the sheet; a half-written note stays open */
  { let d = null; const pic = e => e.target.tagName === 'CANVAS'; addEventListener('pointerdown', e => { d = pic(e) ? [e.clientX, e.clientY] : null; }, true);
    addEventListener('pointerup', e => { if (d && sheet && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 8) close(); d = null; }, true); }
  addEventListener('keydown', e => { if (e.key !== 'Escape' || dropping()) return; if (sheet) close(true); else if ($('notePanel').style.display === 'block' || $('listPanel')?.style.display === 'block') closeForms(); else if (circus.classList.contains('open')) setActs(false); });

  /* ---------- parts of the menu ---------- */
  const sw = (name, get, set, note, cls = '') => { const b = btn(`<span>${name}${note ? `<small>${note}</small>` : ''}</span>`, 'b sw ' + cls, () => { set(); paint(); }), paint = () => b.setAttribute('aria-checked', String(!!get())); b.setAttribute('role', 'switch'); b.paint = paint; paint(); return b; };
  const old = (name, id, cls) => has(id) ? sw(name, () => isOn(id), () => press(id), '', cls) : null;
  const seg = (title, list, get, set) => { const g = el('div', 'sg'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', title); const paint = () => { for (const b of g.children) { const on = b._v === get(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); } };
    for (const [v, name] of list) { const b = btn(name, '', () => { set(v); paint(); setTimeout(paint, 300); }); b._v = v; g.append(b); } paint(); return [el('h3', '', title), g]; };
  const two = (cls, ...kids) => { const d = el('div', 'two ' + cls); d.append(...kids.filter(Boolean)); return d; };
  const banquet = () => params.get('mode') === 'banquet';
  function setBanquet() {   // the tables are part of the model as it is built (zones/dining/extras.js): load the page again, at the same spot
    try { sessionStorage.setItem('nu_view', JSON.stringify(H.currentView())); } catch (e) {}
    const p = new URLSearchParams(location.search); if (banquet()) p.delete('mode'); else p.set('mode', 'banquet'); location.search = p.toString(); }
  const shown = () => two('sws', old('Trees', 'treesBtn'), old('Shadows', 'shadowBtn'), old('Names', 'namesBtn'), old('360° spots', 'pinsBtn'), old('Notes on map', 'notesBtn'),
    old('Drone scans', 'photoBtn'), old('Drone fade', 'fadeBtn'), old('People', 'peopleBtn'), params.get('realphotos') === '1' ? old('Real photos', 'realBtn') : null,
    sw('Outdoor banquet', banquet, setBanquet, 'Tables on Zeiger Plaza. Loads the camp again.', 'full'));
  const year = () => seg('Aerial photo from', [...$('years').children].map(b => [b.dataset.y, b.dataset.y]), () => [...$('years').children].find(b => b.classList.contains('on'))?.dataset.y, y => [...$('years').children].find(b => b.dataset.y === y)?.click());
  const speedNow = () => $('speedBtn').textContent.replace('Speed: ', '');
  const walking = () => [...seg('Walking speed', H.speeds.map(s => [s, s[0].toUpperCase() + s.slice(1)]), speedNow, v => { for (let i = 0; i < H.speeds.length && speedNow() !== v; i++) press('speedBtn'); }),
    ...seg('Walls', [[true, 'Solid'], [false, 'Walk through']], () => window.__wallsSolid, v => { if (window.__wallsSolid !== v) press('wallsBtn'); })];
  const quality = () => seg('Picture quality', [['auto', 'Auto'], ['high', 'High'], ['low', 'Low']], () => window.__quality.mode, v => window.__quality.pick(v)).concat(seg('Detail', [['light', 'Light'], ['full', 'Full']], () => window.__detail.mode, v => window.__detail.set(v)));   /* Henry (Dec 24, T200): light / full */
  const noteKids = () => { const g = two('', btn('Leave a note here', 'b', () => { close(); press('noteBtn'); }), has('listBtn') ? btn('All notes', 'b', () => { close(); press('listBtn'); }) : null,
      has('drawBtn') ? btn('Draw on the map', 'b', () => { close(); setActs(false); press('drawBtn'); }) : null), n = old('Notes on map', 'notesBtn'); g.append(n); return [g]; };
  const back = document.querySelector('#ui a[href]')?.getAttribute('href');
  const last = () => { const g = two('', btn('How to move around', 'b', () => { close(); hint(H.mode(), true); }), btn('Hide all buttons', 'b', () => { close(); setActs(false); root.classList.add('nu-hide'); sync(); }), has('adjBtn') ? btn('Adjust drone scan', 'b', () => { close(); press('adjBtn'); }) : null);
    if (back && phone()) g.append(btn('Back to the review site', 'b full', () => { location.href = back; })); return g; };
  const fold = (name, kids, on) => { const d = el('details'); d.open = !!on; d.append(el('summary', '', name), ...kids); return d; };
  const menu = from => open('menu', 'Menu', [fold('Show', [shown(), ...year()], true), fold('Walking and quality', [...walking(), ...quality()]), fold('More', [last()])], from);

  /* ---------- Go to: search, groups, recent, you are here (T167) ---------- */
  const key = n => n.toLowerCase().replace(/^the /, '').replace(/ \(.*| - .*/, '').trim(), items = [], seen = new Set();
  const add = (name, k, go) => { const c = key(name); if (seen.has(c)) return; seen.add(c); items.push({ name, k, go, g: groupOf(name) }); };
  const GROUPS = ['Sports', 'Circus, arts and music', 'Water', 'Cabins', 'Main buildings', 'Fields and grounds'];
  const MAIN = ['circus', 'sports', 'dining', 'quad', 'rechall', 'art', 'waterfront', 'pool'];
  function groupOf(n) { return /cabin|condo/i.test(n) ? 'Cabins' : /waterf|water|pool/i.test(n) ? 'Water' : /circus|trapeze|art|dance|music|pottery|gymnast|cooking|rec hall/i.test(n) && !/dirt/i.test(n) ? 'Circus, arts and music'
    : /hall|office|canteen|infirm|lounge|cooler|laundry|mainten|patrol|parking|sheds/i.test(n) ? 'Main buildings' : /field|quad\b|lift|shortcut|amphi/i.test(n) ? 'Fields and grounds' : 'Sports'; }
  for (const [k, name] of H.areas) add(name, 'a:' + k, () => { H.goArea(k); hash('#area=' + k); });
  for (const [name, x, y] of [...H.places, ...H.pins.map(p => [p[1], p[2], p[3]])]) if (!/aerial|^(Dirtbikes|Pool Program|Dining Hall|Skate Park)$/i.test(name)) add(name, 'p:' + name, () => { H.goFlyTo([x, y]); hash(''); });
  items.push({ name: 'Circus set-up (Lyra, Silks, Show…)', k: 'a:circus-setup', g: 'Circus, arts and music', go: () => { H.goArea('circus'); hash('#area=circus'); H.pinCircus(); setActs(true); } });
  const hash = h => { try { history.replaceState(null, '', location.pathname + location.search + h); } catch (e) {} };
  const recent = () => { try { return JSON.parse(store('nu_recent') || '[]').map(k => items.find(i => i.k === k)).filter(Boolean); } catch (e) { return []; } };
  const goTo = it => { close(); stopDrop(); store('nu_recent', JSON.stringify([it.k, ...recent().map(i => i.k).filter(k => k !== it.k)].slice(0, 4))); it.go(); sync(); };
  function goSheet(from) {
    const find = el('div', 'nuFind', '<input type="search" placeholder="Find a place" aria-label="Find a place" autocomplete="off" enterkeyhint="go">'), list = el('div'), inp = find.firstChild;
    const grid = L => two('', ...L.map(i => btn(i.name.replace(/&/g, '&amp;'), 'b', () => goTo(i)))), byName = (a, b) => a.name.localeCompare(b.name, 'en', { numeric: true });
    const draw = () => { const q = inp.value.trim().toLowerCase(); list.replaceChildren();
      if (q) { const words = q.split(/\s+/), hit = items.filter(i => words.every(w => i.name.toLowerCase().includes(w))).sort((a, b) => (b.name.toLowerCase().startsWith(q) - a.name.toLowerCase().startsWith(q)) || byName(a, b)); draw.first = hit[0];
        list.append(hit.length ? grid(hit) : el('p', 'nuHere', 'No place with that name.')); return; }
      draw.first = null; const v = H.currentView(), near = H.nearestPlace(v.mx, v.my); if (near) list.append(el('div', 'nuHere', (H.mode() === 'walk' ? 'You are ' : 'You are looking at the camp ') + near));
      const r = recent(); if (r.length) list.append(el('h3', '', 'Recent'), grid(r));
      list.append(el('h3', '', 'Main places'), grid(MAIN.map(k => items.find(i => i.k === 'a:' + k)).filter(Boolean)));   // two taps for these, three for the rest
      for (const g of GROUPS) list.append(fold(g, [grid(items.filter(i => i.g === g).sort(byName))])); };
    inp.oninput = draw; inp.onkeydown = e => { if (e.key === 'Enter' && draw.first) goTo(draw.first); }; draw(); open('go', 'Go to', [find, list], from); }

  /* ---------- phone tabs and computer bar ---------- */
  const over = () => { close(); setActs(false); if (dropping()) stopDrop(); else press('flyBtn'); sync(); };
  const walk = () => { close(); closeForms(); if (H.mode() !== 'walk' || dropping()) { setActs(false); press('walkBtn'); } sync(); };   // while walking the tab only closes what is open: Overview leaves
  const T = {}, tabs = el('nav'); tabs.id = 'nuTabs'; tabs.setAttribute('aria-label', 'Main menu');
  for (const [k, name, f] of [['go', 'Go to', goSheet], ['map', 'Overview', over], ['walk', 'Walk', walk], ['note', 'Notes', b => open('note', 'Notes', noteKids(), b)], ['menu', 'Menu', menu]]) tabs.append(T[k] = btn((k === 'walk' ? `<i>${ic(k)}</i>` : ic(k)) + name, k === 'walk' ? 'mid' : '', f));
  const D = {}, top = el('nav', '', '<b>Camp Lohikan 3D</b>'); top.id = 'nuTop'; top.setAttribute('aria-label', 'Main menu'); if (back) { const a = el('a', '', 'Review site'); a.href = back; top.append(a); }
  for (const [k, name, f] of [['map', 'Overview', over], ['walk', 'Walk', walk], ['go', 'Go to ▾', goSheet], ['show', 'Show ▾', b => open('show', 'Show', [shown(), ...year()], b)], ['note', 'Notes ▾', b => open('note', 'Notes', noteKids(), b)],
    ['set', 'Settings ▾', b => open('set', 'Settings', [...walking(), ...quality(), el('h3', '', 'More'), last()], b)]]) top.append(D[k] = btn((k === 'map' || k === 'walk' ? ic(k) : '') + name, 'lk', f));
  top.append(el('span', 'sp'), btn('Leave a note', 'main', () => { close(); press('noteBtn'); }));
  const show = btn(ic('menu'), '', () => { root.classList.remove('nu-hide'); sync(); }, 'Show the buttons'); show.id = 'nuShow'; nu.append(tabs, top, show);

  /* ---------- circus acts ---------- */
  const circus = $('circusUI'), acts = el('div'); acts.id = 'nuActs'; acts.append($('circusModes'), $('circusShowRow')); circus.append(acts, btn(ic('x'), 'nuX', () => setActs(false), 'Close circus set-up'));
  $('circusShowRow').style.margin = '0'; { const stow = circus.querySelector('.reset'); if (stow) $('circusModes').prepend(stow); }   // All stowed, the acts, Show (net down)
  swipe(circus, circus, () => setActs(false));
  const pill = btn(ic('circ') + '<span>Circus set-up</span>', '', () => { close(); setActs(true); }); pill.id = 'nuCircus'; pill.hidden = true; nu.append(pill); let here = false;
  function setActs(on) { here = circus.classList.contains('show'); if (circus.classList.contains('open') !== on) circus.classList.toggle('open', on); sync(); }

  /* ---------- the line at the top: choose a spot, or the first-use hint (T170) ---------- */
  const tip = el('div'); tip.id = 'nuTip'; tip.setAttribute('role', 'status'); tip.hidden = true; nu.append(tip); let tipFor = '';
  const say = (why, html, label, f) => { tipFor = why; tip.replaceChildren(el('div', '', html), btn(label, '', f)); tip.hidden = false; }, hush = () => { tipFor = ''; tip.hidden = true; };
  const LINES = { fly: { t: ['Drag to turn the view', 'Two fingers: zoom and slide', 'Walk: tap a spot and you stand there'], m: ['Drag to turn, right-drag to slide', 'Wheel to zoom, W A S D to move', 'Walk: click a spot and you stand there'] },
    walk: { t: ['Left thumb on the circle: walk', 'Drag anywhere else: look around', 'Tap a door to open it'], m: ['Click the picture, then look with the mouse', 'W A S D or arrows to walk, Shift to run', 'Esc gives the mouse back'] } };
  function hint(mode, again) { if (!again && store('nu_hint_' + mode)) return; say('hint-' + mode, '<ul>' + LINES[mode][coarse.matches ? 't' : 'm'].map(l => `<li>${l}</li>`).join('') + '</ul>', 'Got it', () => { store('nu_hint_' + mode, '1'); hush(); }); }
  let used = 0; const uses = e => { if (tipFor.startsWith('hint-') && e.isTrusted && (e.target.tagName === 'CANVAS' || e.target.closest?.('#stick')) && ++used >= 3) { store('nu_hint_' + tipFor.slice(5), '1'); hush(); } };   // three drags or steps: you have got it
  addEventListener('pointerup', uses);

  /* ---------- a finger that the phone takes away (a call, a system swipe) must not leave you walking or turning ---------- */
  addEventListener('pointercancel', e => { const s = e.target.closest?.('#stick'); (s || window).dispatchEvent(new PointerEvent('pointerup', { pointerId: e.pointerId, bubbles: !!s, clientX: e.clientX, clientY: e.clientY })); });
  document.addEventListener('gesturestart', e => e.preventDefault());   // iPhone: a pinch over a button zoomed the whole page

  /* ---------- keep everything in step with the page ---------- */
  let wasMode = '', wasDrop = false;
  function sync() {
    const m = H.mode(), dr = dropping(), id = sheet?.id, on = { go: id === 'go', note: id === 'note', menu: id === 'menu', show: id === 'show', set: id === 'set', walk: (!id && m === 'walk') || dr, map: !id && m === 'fly' && !dr };
    for (const S of [T, D]) for (const k in S) { const v = !!on[k] || (S === D && ((k === 'walk' && m === 'walk') || (k === 'map' && m === 'fly' && !dr))); if (S[k].classList.contains('on') !== v) S[k].classList.toggle('on', v); const a = k === 'walk' || k === 'map' ? 'aria-pressed' : 'aria-expanded'; if (S[k].getAttribute(a) !== String(v)) S[k].setAttribute(a, v); }
    const at = circus.classList.contains('show'); if (at !== here) { here = at; circus.classList.toggle('open', at && !phone()); }   // a computer has room: the acts show as soon as you are there
    const op = at && circus.classList.contains('open'); pill.hidden = !at || op || !!sheet; const h = op && !dr ? (circus.offsetHeight || 60) + 'px' : '0px'; if (root.style.getPropertyValue('--strip') !== h) root.style.setProperty('--strip', h);
    if (dr !== wasDrop) { wasDrop = dr; if (dr) say('drop', coarse.matches ? 'Tap the spot where you want to stand, or drag the walker there.' : 'Click the spot where you want to stand, or drag the walker there.', 'Cancel', stopDrop); else if (tipFor === 'drop') hush(); }
    if (m !== wasMode && !dr) { wasMode = m; used = 0; if (tipFor.startsWith('hint-')) hush(); hint(m); } }
  new MutationObserver(sync).observe(circus, { attributes: true, attributeFilter: ['class'] }); new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  function layout() { const p = innerWidth < 760 || (coarse.matches && innerHeight < 500); if (p !== phone() || !root.classList.contains('nu-desk') && !p) { close(); root.classList.toggle('nu-phone', p); root.classList.toggle('nu-desk', !p); }
    root.classList.toggle('nu-touch', coarse.matches); sync(); }
  addEventListener('resize', layout); layout();
  if (window.visualViewport) { const v = window.visualViewport, f = () => root.style.setProperty('--kb', Math.max(0, Math.round(innerHeight - v.height - v.offsetTop)) + 'px'); v.addEventListener('resize', f); v.addEventListener('scroll', f); }   // the keyboard

  /* ---------- names: the nearest ones, never on top of each other, none while you are inside a building (they showed through the walls) ---------- */
  const v3 = new H.THREE.Vector3(), scBox = window.__sc ? new H.THREE.Box3().setFromObject(window.__sc) : null, pen = document.createElement('canvas').getContext('2d'), wide = new WeakMap(); pen.font = '600 12px system-ui,sans-serif';
  const width = o => { let w = wide.get(o); if (!w) { w = Math.min(190, pen.measureText(o.element.textContent).width + 22); wide.set(o, w); } return w; };
  /** the building the point is in (null = outdoors): the rooms' outlines of the building kit, and the Sports Center's box */
  function inside(p) { const [mx, my] = H.worldToMap(p); if (p.y + H.Z_BASE - H.groundZ(mx, my) > 9) return null; if (scBox?.containsPoint(p)) return scBox;
    for (const b of H.buildings) { const dx = mx - b.map[0], dy = my - b.map[1]; if (Math.abs(dx) > 60 || Math.abs(dy) > 60) continue; const a = (b.angleDeg || 0) * Math.PI / 180, x = dx * Math.cos(a) + dy * Math.sin(a), z = dx * Math.sin(a) - dy * Math.cos(a);
      for (const [x0, x1, z0, z1] of b.body || [[-b.len / 2, b.len / 2, -b.wid / 2, b.wid / 2]]) if (x > x0 && x < x1 && z > z0 && z < z1) return b; } return null; }
  function names() {
    const cam = H.camera, W = innerWidth, V = innerHeight, m = H.mode(), house = inside(cam.position), from = m === 'walk' ? cam.position : H.orbit.target, small = phone(), hid = root.classList.contains('nu-hide');
    const topY = small || hid ? 8 : 60, botY = (small && sheet ? sheet.el.getBoundingClientRect().top : V - (small && !hid ? 74 : 12)) - (parseFloat(root.style.getPropertyValue('--strip')) || 0), boxes = [], far = m === 'walk' ? 160 : 1e9;
    cam.updateMatrixWorld();
    const run = (group, max, room) => { if (!group.visible) return; const L = []; for (const o of group.children) { o.getWorldPosition(v3); const d = v3.distanceTo(from) * (o.visible ? 0.88 : 1);   // a name that is shown gives way only to one clearly nearer: no flicker
        if ((house && !(room && inside(v3) === house)) || d > far) { o.visible = false; continue; } v3.project(cam); if (v3.z > 1 || Math.abs(v3.x) > 1 || Math.abs(v3.y) > 1) { o.visible = false; continue; } L.push([d, o, (v3.x + 1) / 2 * W, (1 - v3.y) / 2 * V]); }
      L.sort((a, b) => a[0] - b[0]); let n = 0;
      for (const [, o, x, y] of L) { const w = width(o) / 2 + 3, b = [x - w, y - 14, x + w, y + 14], free = n < max && b[0] > 0 && b[2] < W && b[1] > topY && b[3] < botY && !boxes.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]); o.visible = free; if (free) { boxes.push(b); n++; } } };
    run(H.groups.places, small ? (m === 'walk' ? 5 : 9) : (m === 'walk' ? 9 : 20)); run(H.groups.notes, small ? 5 : 12, true); run(H.groups.pins, small ? (m === 'walk' ? 2 : 4) : (m === 'walk' ? 5 : 10)); }
  names(); setInterval(() => { if (!document.hidden) { sync(); names(); } }, 150);

  /* after switching the banquet tables: back to the same spot */
  try { const v = JSON.parse(sessionStorage.getItem('nu_view') || 'null'); sessionStorage.removeItem('nu_view'); if (v) H.showView(v); } catch (e) {}
  if (params.get('realphotos') === '1' && !isOn('realBtn')) press('realBtn');
  window.__uiNew = { inside: () => { const h = inside(H.camera.position); return h ? h.name || 'Sports Center' : null; }, items, close, sync, names, get sheet() { return sheet?.id || null; } };   // for tests
}
