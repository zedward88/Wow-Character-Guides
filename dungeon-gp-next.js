/* Dungeon Guide, shared by the character guides: pick a dungeon, see how to get there, the dungeon map with
   numbered bosses, a tip per boss, and the quests to pick up before you go (each opens inline via quests.js).
   Data: data/dungeon_guides.json (built by tools/dungeon_guides.py from QuestieDB WoW Forever + quests.json).
   Maps: Wowhead. Usage: dungeonGuide(element, {cls:'Warrior', level:24, key:'w'})
   Add ?dgpins=1 to the page URL to place boss pins: pick a boss in the list, click the map, copy the JSON. */
(function () {
  const BASE = 'https://zedward88.github.io/Wow-Character-Guides/';
  /* map zoom helper (mapzoom.js), loaded once from the same folder as this file */
  const MZBASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  const mzReady = cb => { if (window.MZ) return cb(); (window.MZQ = window.MZQ || []).push(cb); if (!document.getElementById('mz-js') && MZBASE) { const s = document.createElement('script'); s.id = 'mz-js'; s.src = MZBASE + 'mapzoom.js?v=2'; s.onload = () => (window.MZQ || []).splice(0).forEach(f => f()); document.head.appendChild(s) } };
  mzReady(() => { });
  const MAP = z => 'https://wow.zamimg.com/images/wow/classicplus/maps/enus/zoom/' + z + '.jpg';
  const WH = 'https://www.wowhead.com/forever/';
  const DV = '24';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v) } catch (e) { return null } };
  let DATA = null;
  const load = () => DATA || (DATA = fetch(BASE + 'data/dungeon_guides.json?v=' + DV).then(r => r.ok ? r.json() : null).catch(() => null));
  const IMG = {};
  const probe = src => IMG[src] || (IMG[src] = new Promise(res => { const i = new Image(); i.onload = () => res(i.naturalWidth > 0); i.onerror = () => res(false); i.src = src }));
  const colour = (l, pl) => { if (!pl || !l) return 'y'; const d = l - pl; return d >= 5 ? 'r' : d >= 3 ? 'o' : d >= -2 ? 'y' : d >= -(pl < 20 ? 6 : pl < 40 ? 8 : 10) ? 'gr' : 'g' };

  const CSS = `
.dgg{display:grid;gap:14px}.dgg section.ds{border:1px solid var(--line,#ccd);border-radius:12px;background:var(--panel,#fff);padding:12px 14px;min-width:0}
.dgg h3{margin:0 0 6px;font-size:19px}.dgg h4{margin:0 0 6px;font-size:15px}.dgg .sub{font-size:13px;color:var(--mute,#667);margin:0 0 8px}
.dgg .chips{display:flex;flex-wrap:wrap;gap:6px}.dgg .chips button{border:1px solid var(--line,#ccd);background:var(--panel,#fff);color:inherit;border-radius:999px;padding:5px 11px;font:inherit;font-size:13px;cursor:pointer;line-height:1.25}
.dgg .chips button small{opacity:.7;margin-left:4px}.dgg .chips button.in{border-color:#d4a20b;background:rgba(240,194,90,.16)}.dgg .chips button.on{background:#173d73;color:#fff;border-color:#173d73}.dgg .chips button.on small{opacity:.9}
.dgg .chips button .nw{font-size:10px;font-weight:700;color:#8a5a00;margin-left:4px}.dgg .chips button.on .nw{color:#ffd56a}
.dgg .tag{display:inline-block;font-size:11px;font-weight:700;border-radius:4px;padding:1px 6px;margin-left:6px;vertical-align:1px;white-space:nowrap}
.dgg .tag.in{background:#e3f6df;color:#1d6b12}.dgg .tag.out{background:rgba(127,127,127,.18)}.dgg .tag.new{background:#fff1c9;color:#7a5200}.dgg .tag.cl{background:rgba(192,139,255,.22)}.dgg .tag.unsure{background:#fde2e2;color:#8a1c1c}.dgg .tag.both{background:rgba(74,163,255,.16)}
.dgg .hd p{margin:4px 0;font-size:14px}.dgg .bt{border:1px solid var(--line,#ccd);background:var(--panel,#fff);color:inherit;border-radius:8px;padding:3px 9px;font:inherit;font-size:13px;cursor:pointer;white-space:nowrap}.dgg .bt:hover{background:rgba(255,209,0,.15)}
.dgg .mapw{position:relative;line-height:0;border-radius:10px;overflow:hidden;border:1px solid var(--line,#ccd);background:#14110c}.dgg .mapw img{width:100%;height:auto;display:block}
.dgg .zw{position:relative;overflow:hidden;border-radius:10px;border:1px solid var(--line,#ccd);background:#14110c;margin:0 auto;cursor:zoom-in;user-select:none}.dgg .zs{position:relative;pointer-events:none}.dgg .zw.big{position:fixed;z-index:9000;left:2vw;top:4vh;overflow:auto;cursor:grab;box-shadow:0 0 0 100vmax rgba(0,0,0,.75)}.dgg .zw.big .zx{position:fixed;right:calc(2vw + 12px);top:calc(4vh + 12px);z-index:9100}.dgg .zw.big .zh{position:fixed;left:calc(2vw + 10px);bottom:calc(4vh + 10px);z-index:9100}.dgg .zx{display:none;position:absolute;right:10px;top:10px;z-index:9;border:1px solid #c9a24a;background:rgba(20,17,12,.9);color:#ffd56a;font:700 14px system-ui,sans-serif;border-radius:8px;padding:6px 10px;cursor:pointer}.dgg .zw.big .zx{display:block}.dgg .zw .zh{position:absolute;right:8px;bottom:8px;z-index:7;background:rgba(0,0,0,.65);color:#fff;font:12px system-ui,sans-serif;padding:3px 8px;border-radius:6px;pointer-events:none}
.dgg .bnm{position:absolute;z-index:1;transform:translate(14px,-50%);background:rgba(20,17,12,.55);color:#ffe9a8;font:600 11.5px/1.2 system-ui,sans-serif;padding:2px 6px;border-radius:5px;white-space:nowrap;pointer-events:none;text-shadow:0 1px 2px #000}.dgg .bnm.lf{transform:translate(calc(-100% - 14px),-50%)}.dgg .zw.big .bnm{font-size:13px}
@keyframes dgfl{0%,100%{box-shadow:0 1px 3px rgba(0,0,0,.8)}25%,75%{box-shadow:0 0 0 6px #ffd100,0 0 18px 6px #ffd100}50%{box-shadow:0 0 0 2px #ffd100}}.dgg .bp.fl{animation:dgfl 1.4s ease 1;z-index:5}
.dgg .zl{position:absolute;left:0;top:0;transform-origin:0 0;line-height:0}.dgg .zl img{width:100%;height:auto;display:block;pointer-events:none;-webkit-user-drag:none}
.dgg .zc{position:absolute;right:8px;top:8px;z-index:7;display:flex;flex-direction:column;gap:4px}.dgg .zc button{width:30px;height:30px;border-radius:8px;border:1px solid #c9a24a;background:rgba(20,17,12,.88);color:#ffd56a;font:700 17px/1 system-ui,sans-serif;cursor:pointer;padding:0}.dgg .zc button:hover{background:#3a2c10}
.dgg .bp.wd{outline:2px dashed #7fd0ff;outline-offset:2px}.dgg ol.bl .mv{font-size:13px;margin-top:2px;color:#2a6f97}.dgg .tag.wd{background:rgba(127,208,255,.25);color:#1b5c80}.dgg .ro{font-size:13px;margin:10px 0 4px;padding:6px 9px;border-left:3px solid #d4a20b;background:rgba(255,209,0,.08);border-radius:4px}
.dgg .stabs{display:flex;gap:6px;flex-wrap:wrap;border-bottom:2px solid #d4a20b;padding-bottom:0}.dgg .stabs button{border:1px solid var(--line,#ccd);border-bottom:0;background:var(--panel,#fff);color:inherit;border-radius:10px 10px 0 0;padding:8px 14px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;margin-bottom:-2px}.dgg .stabs button.on{background:#173d73;color:#fff;border-color:#173d73}.dgg .sp{display:none}.dgg .sp.on{display:block}
.dgg .ent{position:absolute;width:0;height:0;z-index:3;pointer-events:none}.dgg .ent i{position:absolute;left:-8px;top:-8px;width:16px;height:16px;border-radius:50%;background:#2e7d32;border:2px solid #c8f7c5;box-sizing:border-box;box-shadow:0 0 0 2px rgba(0,0,0,.6),0 0 10px #7dff7a}.dgg .ent b{position:absolute;left:11px;top:-9px;background:#1b5e20;color:#fff;border:1px solid #a5d6a7;border-radius:5px;font:700 10.5px/1 system-ui,sans-serif;padding:3px 5px;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.8)}
.dgg .lb{margin:0 0 14px}.dgg .lb h4{display:flex;align-items:center;gap:8px;margin:0 0 6px;font-size:15px}.dgg .lb h4 .n{width:22px;height:22px;border-radius:50%;background:#8b1a1a;color:#fff;font:700 12px/18px system-ui,sans-serif;text-align:center;border:2px solid #ffd100;box-sizing:border-box}.dgg .lb.opt h4 .n{background:#4a4a4a;border-color:#c9c9c9}
.dgg .lg{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:6px}.dgg .lit{display:grid;grid-template-columns:36px 1fr;gap:8px;align-items:center;border:1px solid var(--line,#e3e6ee);border-radius:8px;padding:5px 7px;cursor:default;background:var(--panel,#fff)}.dgg .lit:hover,.dgg .lit.on{border-color:#d4a20b;background:rgba(255,209,0,.08)}
.dgg a.lit.nf{text-decoration:none;color:inherit;border-style:dashed}.dgg .lit img{width:36px;height:36px;border-radius:5px;border:2px solid #555;box-sizing:border-box}.dgg .lit .in{font-weight:700;font-size:14px;line-height:1.2}.dgg .lit .it{font-size:12px;color:var(--mute,#667)}
.dgg .q-UNCOMMON{color:#1a8f00}.dgg .q-RARE{color:#0062c4}.dgg .q-EPIC{color:#8e2fd0}.dgg .q-LEGENDARY{color:#d26a00}.dgg .q-COMMON{color:inherit}.dgg img.b-UNCOMMON{border-color:#1eff00}.dgg img.b-RARE{border-color:#0070dd}.dgg img.b-EPIC{border-color:#a335ee}
.dgg .itip{position:fixed;z-index:50;width:290px;background:rgba(10,12,30,.96);border:1px solid #8a8fa8;border-radius:6px;padding:8px 10px;color:#fff;font:13px/1.4 system-ui,sans-serif;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.6)}.dgg .itip .tn{font-size:15px;font-weight:700}.dgg .itip .r{display:flex;justify-content:space-between}.dgg .itip .g{color:#1eff00}.dgg .itip .y{color:#ffd100}.dgg .itip .dim{color:#bbb}
.dgg .itip .t-POOR{color:#9d9d9d}.dgg .itip .t-COMMON{color:#fff}.dgg .itip .t-UNCOMMON{color:#1eff00}.dgg .itip .t-RARE{color:#4aa3ff}.dgg .itip .t-EPIC{color:#c66bff}
.dgg .tag.hi{background:#fde2e2;color:#8a1c1c}.dgg details.sh{margin-top:6px;font-size:13px}.dgg details.sh summary{cursor:pointer;color:var(--mute,#667)}
.dgg .bis{display:inline-block;margin-top:3px;font-size:11.5px;font-weight:700;border-radius:4px;padding:1px 6px;background:rgba(23,61,115,.1);color:#173d73}.dgg .bis.gd{background:#e3f6df;color:#1d6b12}.dgg .bis.top{background:#fff1c9;color:#7a5200}.dgg .bis.up{background:#ffe8cc;color:#8a4b00}.dgg .bis{white-space:normal;line-height:1.3}.dgg .bis.no{background:rgba(127,127,127,.14);color:var(--mute,#667);font-weight:600}.dgg .bis.alt{background:#e4eefc;color:#2a5a9c;font-weight:600}
.dgg .tag.chq{background:#fff1c9;color:#7a5200}
.dgg .gv.chn{margin-top:4px;padding:5px 9px;border-left:3px solid #d6a12a;background:#fff8e3;color:#5c4100;border-radius:4px;font-size:13px}
.dgg .gol{position:absolute;z-index:3;transform:translate(-50%,-50%);width:22px;height:22px;padding:0;border:2px solid #ffd56a;background:#3a2c10 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 2v16M15 2v16M5 5h10M5 9h10M5 13h10M5 17h10' stroke='%23ffd56a' stroke-width='1.6' fill='none'/%3E%3C/svg%3E") center/14px no-repeat;border-radius:5px;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.8)}.dgg .gol b{position:absolute;right:-9px;top:-9px;background:#ffd56a;color:#3a2c10;border-radius:50%;width:15px;height:15px;font:800 10px/15px system-ui,sans-serif;text-align:center}.dgg .gol:hover,.dgg .gol.hl{transform:translate(-50%,-50%) scale(1.4);z-index:6;box-shadow:0 0 0 4px rgba(255,213,106,.6)}
.dgg .gl{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 6px;font-size:13px}.dgg .gl>span{color:var(--mute,#667)}.dgg .gli{border:1px solid #c9a24a;background:#fff8e6;color:#5a3d00;border-radius:7px;padding:3px 8px;font:inherit;font-size:13px;cursor:pointer}.dgg .gli:hover{background:#ffe9b0}.dgg .gli b{display:inline-block;background:#3a2c10;color:#ffd56a;border-radius:50%;width:16px;height:16px;line-height:16px;text-align:center;font-size:10px;margin-right:3px}
.dgg .spa{position:absolute;transform:translate(-50%,-50%);border:2px dashed #ffd56a;border-radius:50%;background:rgba(255,213,106,.12);pointer-events:none;z-index:1;height:0}.dgg .spa em{position:absolute;left:50%;top:100%;transform:translate(-50%,4px);white-space:nowrap;font:700 11px/1.2 system-ui,sans-serif;font-style:normal;color:#ffe9a8;background:rgba(20,17,12,.75);padding:2px 6px;border-radius:5px}
.dgg .zh{position:absolute;left:8px;bottom:6px;z-index:7;font:12px/1.2 system-ui,sans-serif;color:#d8c9a3;background:rgba(20,17,12,.75);padding:3px 7px;border-radius:6px;pointer-events:none}
.dgg .key{display:flex;flex-wrap:wrap;gap:14px;font-size:13px;color:var(--mute,#667);margin:8px 0 2px;align-items:center}.dgg .key i{display:inline-block;width:16px;height:16px;border-radius:50%;border:2px solid #ffd100;background:#8b1a1a;vertical-align:-4px;margin-right:5px;box-sizing:border-box}.dgg .key i.o{background:#4a4a4a;border-color:#c9c9c9}
.dgg .wings{margin:8px 0 0;padding-top:8px;border-top:1px dashed var(--line,#ccd)}.dgg .wings b{font-size:13px;margin-right:6px}
.dgg .epin{position:absolute;font-size:22px;line-height:1;transform:translate(-50%,-100%);filter:drop-shadow(0 2px 2px rgba(0,0,0,.7));pointer-events:none}
.dgg .bp{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;border:2px solid #ffd100;background:#8b1a1a;color:#fff;font:700 11px/16px system-ui,sans-serif;text-align:center;padding:0;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.8);z-index:2}
.dgg .bp.opt{background:#4a4a4a;border-color:#c9c9c9}.dgg .bp.hl,.dgg .bp:hover{transform:scale(1.35);z-index:4}
.dgg .dtip{position:absolute;z-index:8;max-width:240px;background:rgba(20,17,12,.94);color:#f3e6c4;border:1px solid #c9a24a;border-radius:8px;padding:6px 9px;font:13px/1.35 system-ui,sans-serif;pointer-events:none;transform:translate(-50%,calc(-100% - 14px));white-space:normal}
.dgg .dtip b{color:#ffd56a}
.dgg .mg{display:grid;grid-template-columns:1fr;gap:12px}.dgg ol.bl{display:grid;grid-template-columns:1fr 1fr;column-gap:18px}
@media(max-width:820px){.dgg ol.bl{grid-template-columns:1fr}}
.dgg .fl{margin-bottom:6px}.dgg .fl button{padding:3px 10px}
.dgg .nomap{border:1px dashed var(--line,#ccd);border-radius:10px;padding:18px 12px;text-align:center;color:var(--mute,#667);font-size:14px;line-height:1.4}
.dgg ol.bl{margin:0;padding:0;list-style:none}.dgg ol.bl li{display:grid;grid-template-columns:26px 1fr;gap:8px;padding:7px 4px;border-bottom:1px solid var(--line,#e3e6ee);cursor:pointer}.dgg ol.bl li:hover{background:rgba(255,209,0,.10)}.dgg ol.bl li.on{outline:2px solid #d4a20b;background:rgba(255,209,0,.16)}
.dgg ol.bl .n{width:22px;height:22px;border-radius:50%;background:#8b1a1a;color:#fff;font:700 12px/22px system-ui,sans-serif;text-align:center;border:2px solid #ffd100;box-sizing:border-box;line-height:18px}.dgg ol.bl li.opt .n{background:#4a4a4a;border-color:#c9c9c9}
.dgg ol.bl .bn{font-weight:700}.dgg ol.bl .bn a{color:inherit}.dgg ol.bl .tp{font-size:13px;color:var(--mute,#667);margin-top:2px}.dgg ol.bl .lvl{font-size:12px;color:var(--mute,#667);font-weight:400;margin-left:4px}
.dgg .q{display:grid;grid-template-columns:36px 1fr;gap:8px;padding:7px 6px;border-bottom:1px solid var(--line,#e3e6ee)}
.dgg .lv{font-weight:700;text-align:center;border-radius:6px;padding:2px 0;align-self:start;font-size:13px}.dgg .lv.g{background:#ccc;color:#333}.dgg .lv.gr{background:#7fbf7f;color:#063}.dgg .lv.y{background:#f0d36a;color:#4a3a00}.dgg .lv.o{background:#f0a35a;color:#4a2200}.dgg .lv.r{background:#e57373;color:#400}
.dgg .qn{font-weight:700;background:none;border:0;padding:0;font:inherit;font-weight:700;color:var(--q3,#0059b8);cursor:pointer;text-align:left;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:2px}
.dgg .gv{font-size:13px;color:var(--mute,#667);margin-top:2px}.dgg .gv .bt{padding:1px 6px;font-size:12px;margin-left:4px}
.dgg .qh{margin:12px 0 4px;font-size:14px;text-transform:uppercase;letter-spacing:.04em;color:var(--gold,#9a6b00)}.dgg .qh:first-of-type{margin-top:0}
.dgg .dqp{border:2px solid #d4a20b;border-radius:10px;margin:6px 0 10px;padding:8px 10px;background:var(--panel,#fff)}.dgg .dqph{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;gap:8px}
.dgg .emx{position:absolute;right:8px;top:8px;z-index:5;border:1px solid #c9a24a;background:rgba(20,17,12,.88);color:#ffd56a;font:700 13px system-ui,sans-serif;border-radius:8px;padding:5px 9px;cursor:pointer;line-height:1.2}.dgg .emap{margin:8px 0;max-width:720px}.dgg .emap .cap{font-size:13px;color:var(--mute,#667);margin:4px 0 0;line-height:1.3}
.dgg .pe{font:12px/1.3 ui-monospace,monospace;width:100%;min-height:70px;margin-top:6px}
@media(max-width:600px){.dgg section.ds{padding:10px}.dgg h3{font-size:17px}.dgg .chips button{padding:5px 9px;font-size:12.5px}}
`;
  const addCss = () => { if (document.getElementById('dgg-css')) return; const s = document.createElement('style'); s.id = 'dgg-css'; s.textContent = CSS; document.head.appendChild(s) };

  const zmap = (z, x, y, cap, cl) => `<div class="emap"><div class="mapw" data-zoom="" data-zoomkeep=".emx">${cl ? '<button type="button" class="emx" title="Close this map">✕ Close map</button>' : ''}<img loading="lazy" src="${MAP(z)}" alt="Map of ${esc(cap)}" onerror="this.closest('.emap').querySelector('.cap').insertAdjacentHTML('beforeend',' (The map image did not load.)')">${x != null ? `<span class="epin" style="left:${x}%;top:${y}%">📍</span>` : ''}</div><p class="cap">${esc(cap)}</p></div>`;


  // Loot by boss: every boss's drops (no trash), hover an item for its in-game card.
  // Item stats as WoW Forever has them (data/item_fix.json, from Wowhead Forever tooltips): some of our item data came
  // from Classic, or missed equip lines. Applied to every item list before anything is scored.
  let FIX = null, FIXV = null; const loadFix = () => FIX || (FIX = fetch(BASE + 'data/item_fix.json?v=' + DV).then(r => r.ok ? r.json() : null).then(j => (FIXV = (j && j.items) || {})).catch(() => ({})));
  const fixObj = (id, it, F) => { const f = F[id]; if (!f || !it || it._fx || (f.n && it.n && f.n !== it.n)) return; it._fx = 1; it.stats = f.stats; it.spells = (f.spells || []).filter(x => !/^Use:/.test(x)).concat((it.spells || []).filter(x => /^Use:/.test(String(x)))); if (f.armor) it.armor = f.armor; if (f.dps) { it.dps = f.dps; it.dmg = f.dmg; it.spd = f.spd } if (f.rl && !it.rl) it.rl = f.rl };
  const fixTup = (id, t, F) => { const f = F[id]; if (!f || !Array.isArray(t) || t._fx || t[0] !== f.n) return; t._fx = 1; if (f.t4) t[4] = f.t4; t[5] = f.stats; t[6] = (f.spells || []).filter(x => !/^Use:/.test(x)); if (!t[7] && f.rl) t[7] = f.rl };
  let LOOT = null;
  let LOOTV = null; const GDN = { hot: 'Hall of Thanes', dm: 'The Deadmines', stocks: 'The Stockade', bfd: 'Blackfathom Deeps', exc: 'Excavation Site: Wetlands', dal: 'City of Dalaran', gnome: 'Gnomeregan', smgy: 'SM Graveyard', smlib: 'SM Library', smarm: 'SM Armory', smcath: 'SM Cathedral', drown: 'The Drowned City', wc: 'Wailing Caverns', sfk: 'Shadowfang Keep', rfk: 'Razorfen Kraul', rfd: 'Razorfen Downs', ulda: 'Uldaman' }; for (const k in window.L60 || {}) GDN[k] = window.L60[k][0];
const loadLoot = () => LOOT || (LOOT = Promise.all([fetch(BASE + 'data/dungeon_loot.json?v=' + DV).then(r => r.ok ? r.json() : null).catch(() => null), loadFix()]).then(([L, F]) => { LOOTV = L; if (L && L.items) for (const [id, it] of Object.entries(L.items)) fixObj(id, it, F); return L }));
  const money = c => { if (!c) return ''; const g = Math.floor(c / 10000), si = Math.floor(c / 100) % 100, co = c % 100; return (g ? g + 'g ' : '') + (si ? si + 's ' : '') + (co ? co + 'c' : '') };
  const itipHtml = it => `<div class="tn t-${it.q}">${esc(it.n)}</div>${it.bind ? `<div>${esc(it.bind)}</div>` : ''}${it.unique ? `<div>${esc(it.unique)}</div>` : ''}${it.slot || it.type ? `<div class="r"><span>${esc(it.slot || '')}</span><span>${esc(it.type || '')}</span></div>` : ''}${it.dmg ? `<div class="r"><span>${esc(it.dmg)}</span><span>${esc(it.spd || '')}</span></div><div>${esc(it.dps || '')}</div>` : ''}${it.armor ? `<div>${esc(it.armor)}</div>` : ''}${(it.stats || []).map(x => `<div>${esc(x)}</div>`).join('')}${it.dur ? `<div>${esc(it.dur)}</div>` : ''}${it.req ? `<div>${esc(it.req)}</div>` : ''}${(it.spells || []).map(x => `<div class="g">${esc(x)}</div>`).join('')}${it.desc ? `<div class="y">"${esc(it.desc)}"</div>` : ''}${it.sell ? `<div class="dim">Sells for ${money(it.sell)}</div>` : ''}`;

  // % of best in slot, using the guide's own gear score (opt.gear = {gsc, I, wl, cls}).
  const SLOTMAP = { Head: 'Head', Neck: 'Neck', Shoulder: 'Shoulder', Back: 'Back', Chest: 'Chest', Robe: 'Chest', Wrist: 'Wrist', Hands: 'Hands', Waist: 'Waist', Legs: 'Legs', Feet: 'Feet', Finger: 'Rings', Trinket: 'Trinket', 'One-Hand': 'Weapon', 'Two-Hand': 'Weapon', 'Main Hand': 'Weapon', 'Off Hand': 'Shield', 'Held In Off-hand': 'Shield', Shield: 'Shield', Ranged: 'Ranged', 'Ranged Right': 'Ranged', Thrown: 'Ranged', Relic: 'Ranged' };
  const ARMOR = { warrior: ['Cloth', 'Leather', 'Mail', 40], paladin: ['Cloth', 'Leather', 'Mail', 40], hunter: ['Cloth', 'Leather', 40], shaman: ['Cloth', 'Leather', 40], druid: ['Cloth', 'Leather'], rogue: ['Cloth', 'Leather'], mage: ['Cloth'], priest: ['Cloth'], warlock: ['Cloth'] };
  const WEAP = { warrior: 'Axe Mace Sword Polearm Staff Dagger Fist Weapon Bow Crossbow Gun Thrown Shield', paladin: 'Axe Mace Sword Polearm Shield', hunter: 'Axe Sword Polearm Staff Dagger Fist Weapon Bow Crossbow Gun Thrown', shaman: 'Axe Mace Staff Dagger Fist Weapon Shield', druid: 'Mace Staff Dagger Fist Weapon', rogue: 'Dagger Sword Mace Fist Weapon Bow Crossbow Gun Thrown', mage: 'Dagger Sword Staff Wand Held In Off-hand', priest: 'Dagger Mace Staff Wand Held In Off-hand', warlock: 'Dagger Sword Staff Wand Held In Off-hand' };
  // Weapon kinds these classes can only use one-handed (a Mage can't use a two-handed sword).
  const ONEH = { mage: 'Sword Dagger', warlock: 'Sword Dagger', priest: 'Mace Dagger', rogue: 'Sword Mace Dagger Fist Weapon', paladin: '', druid: 'Dagger Fist Weapon' };
  const canUse = (cls, lvl, slot, type) => {
    if (!cls || !ARMOR[cls]) return true; type = type || '';
    if (['Cloth', 'Leather', 'Mail', 'Plate'].includes(type)) { if (slot === 'Back') return true; const a = ARMOR[cls]; if (a.includes(type)) return true; const up = { Leather: 'Mail', Mail: 'Plate', Cloth: 'Leather' }; const top = a.filter(x => typeof x === 'string').pop(); return typeof a[a.length - 1] === 'number' && lvl >= a[a.length - 1] && up[top] === type }
    if (['Weapon', 'Shield', 'Ranged'].includes(SLOTMAP[slot] || slot)) { if (!type || type === 'Miscellaneous' || type === 'Held In Off-hand' || slot === 'Held In Off-hand') return true; const t = type === 'Shields' ? 'Shield' : type; if (slot === 'Two-Hand' && (ONEH[cls] || '').includes(t)) return false; return WEAP[cls].includes(t) || (t === 'Held In Off-hand' && /Held/.test(WEAP[cls])) }
    return true;
  };
  // What each guide's spec should actually aim for (a Protection Warrior doesn't want a staff).
  const SPEC = {
    warrior: { name: 'Protection', armor: lv => lv >= 40 ? ['Plate'] : ['Mail'], hands: ['One-Hand', 'Main Hand'], wtypes: 'Axe Mace Sword Dagger Fist Weapon', off: ['Shield'], ranged: 'Bow Gun Crossbow Thrown' },
    paladin: { name: 'Protection', armor: lv => lv >= 40 ? ['Plate'] : ['Mail'], hands: ['One-Hand', 'Main Hand'], wtypes: 'Axe Mace Sword', off: ['Shield'], ranged: '' },
    hunter: { name: 'Beast Mastery', armor: lv => lv >= 40 ? ['Mail', 'Leather'] : ['Leather'], hands: ['Two-Hand', 'One-Hand', 'Main Hand'], wtypes: 'Axe Sword Polearm Staff Dagger Fist Weapon', off: [], ranged: 'Bow Gun Crossbow' },
    shaman: { name: 'Enhancement', armor: lv => lv >= 40 ? ['Mail'] : ['Leather'], hands: ['Two-Hand'], wtypes: 'Axe Mace Staff', off: [], ranged: '',
      // The guide also keeps a healing kit for family runs: healing gear gets 'For healing' instead of 'Not for'.
      alt: { role: 'healing', armor: lv => lv >= 40 ? ['Mail', 'Leather'] : ['Leather'], hands: ['Two-Hand', 'One-Hand', 'Main Hand'], wtypes: 'Axe Mace Staff Dagger Fist Weapon', off: ['Shield', 'Held In Off-hand'] } },
    mage: { name: 'Frost', armor: () => ['Cloth'], hands: ['Two-Hand', 'One-Hand', 'Main Hand'], wtypes: 'Staff Dagger Sword', off: ['Held In Off-hand'], ranged: 'Wand' },
    druid: { name: 'Balance', armor: () => ['Cloth', 'Leather'], hands: ['Two-Hand', 'One-Hand', 'Main Hand'], wtypes: 'Staff Mace Dagger', off: ['Held In Off-hand'], ranged: '' },
  };
  const isTarget = (cls, lvl, it) => { const S = SPEC[cls]; if (!S) return true; const sl = SLOTMAP[it.slot], t = it.type || '';
    if (['Cloth', 'Leather', 'Mail', 'Plate'].includes(t) && sl !== 'Back') return S.armor(lvl).includes(t);
    if (sl === 'Weapon') return S.hands.includes(it.slot) && S.wtypes.includes(t);
    if (sl === 'Shield') return (it.slot === 'Held In Off-hand' || t === 'Held In Off-hand') ? S.off.includes('Held In Off-hand') : (t === 'Shield' || t === 'Shields') ? S.off.includes('Shield') : false;
    if (sl === 'Ranged') return !!S.ranged && S.ranged.includes(t);
    return true };
  // Stat family check: a melee spec doesn't want a caster item (Spirit, Intellect, spell power) just because it has a bit of Stamina, and a caster doesn't want Agility/Strength gear.
  const MELEE = new Set(['warrior', 'paladin', 'hunter', 'shaman']);
  const statFit = (cls, stats, spells) => {
    if (!SPEC[cls] || cls === 'paladin') return true; stats = stats || []; spells = spells || [];
    const num = re => stats.reduce((a, x) => { const m = re.exec(x); return a + (m ? +(/\+?(\d+)/.exec(x) || [0, 0])[1] : 0) }, 0);
    const casterN = num(/Intellect|Spirit|Spell Power|Healing|mana/i) + spells.filter(x => /\bspells?\b|healing|\bmana\b/i.test(x) && !/received|taken|resist|against|interrupt/i.test(x)).length * 10;
    const meleeHit = stats.some(x => /Strength|Agility|Attack Power|Defense|Block|Parry|Dodge/i.test(x)) || spells.some(x => !/spell/i.test(x) && /Attack Power|Defense|block|parry|dodge|critical strike|chance to hit/i.test(x));
    if (MELEE.has(cls)) return meleeHit || casterN === 0 || num(/Stamina/i) > casterN;
    return casterN > 0 || !meleeHit;
  };
  // A second role the guide plans for (e.g. a Shaman who heals family runs): caster/healing gear of a kind that role uses.
  const altFit = (cls, lvl, it) => { const A = (SPEC[cls] || {}).alt; if (!A) return null; const st = (it.stats || []).join(' ') + ' ' + (it.spells || []).join(' ');
    if (!/Intellect|Spirit|healing|\bmana\b|Spell Power|spells/i.test(st)) return null; if (/Strength|Agility|Attack Power/i.test(st) && !/Intellect|healing|Spell Power|spells/i.test(st)) return null; const sl = SLOTMAP[it.slot], t = it.type || '';
    if (['Cloth', 'Leather', 'Mail', 'Plate'].includes(t) && sl !== 'Back' && !A.armor(lvl).includes(t)) return null;
    if (sl === 'Weapon' && !(A.hands.includes(it.slot) && A.wtypes.includes(t))) return null;
    if (sl === 'Shield' && !(A.off.includes(t === 'Shields' ? 'Shield' : t) || A.off.includes(it.slot))) return null;
    return A.role };
  // Healing value of an item (for a guide's healing kit): healing power counts most, then mana per 5, Intellect, Spirit, Stamina.
  const healScore = (stats, spells) => { let v = 0; const all = (stats || []).concat(spells || []);
    for (const x of all) { const n = +((/(\d+)/.exec(x) || [0, 0])[1]);
      if (/healing done|damage and healing|Spell Power|\+\d+ Healing/i.test(x) && !/received|taken/i.test(x)) v += n;
      else if (/mana (?:per|every) 5/i.test(x)) v += 2 * n;
      else if (/^\+?\d+ Intellect/i.test(x)) v += 0.8 * n;
      else if (/^\+?\d+ Spirit/i.test(x)) v += 0.4 * n;
      else if (/^\+?\d+ Stamina/i.test(x)) v += 0.25 * n }
    return v };
  // Who an item IS good for (shown with "Not for <spec>", so people learn what each piece is meant for).
  const goodFor = it => {
    const txt = (it.stats || []).join(' ') + ' ' + (it.spells || []).join(' '), has = k => new RegExp(k, 'i').test(txt);
    const caster = has('Intellect|Spirit|spell|healing|mana'), agi = has('Agility'), str = has('Strength'), t = it.type || '', sl = it.slot || '';
    if (t === 'Cloth') return caster ? 'Mages, Priests and Warlocks' : 'cloth wearers (Mages, Priests, Warlocks)';
    if (t === 'Leather') return caster ? 'Druids, and Shamans before 40' : agi || str ? 'Rogues, Feral Druids, and Hunters before 40' : 'leather wearers (Rogues, Druids)';
    if (t === 'Mail') return caster ? 'Shamans after 40 and healing Paladins' : agi ? 'Hunters after 40' : 'Warriors and Paladins before 40';
    if (t === 'Plate') return 'Warriors and Paladins after 40';
    if (t === 'Wand' || sl === 'Held In Off-hand') return 'Mages, Priests and Warlocks';
    if (/Bow|Gun|Crossbow/.test(t)) return 'Hunters';
    if (t === 'Staff') return caster ? 'casters: Mages, Priests, Druids, Shamans' : 'Druids and Hunters';
    if (sl === 'Two-Hand') { if (t === 'Sword') return caster ? 'Retribution and healing Paladins' : 'Arms and Fury Warriors, Retribution Paladins' + (agi ? ', Hunters' : ''); if (t === 'Polearm') return 'Arms and Fury Warriors, Retribution Paladins, Hunters'; return caster ? 'healing Paladins and Shamans' : 'Arms and Fury Warriors, Retribution Paladins, Enhancement Shamans' + (agi && t === 'Axe' ? ', Hunters' : '') }
    if (t === 'Dagger') return caster ? 'Mages, Priests and Warlocks' : 'Rogues';
    if (t === 'Fist Weapon') return 'Rogues and Enhancement Shamans';
    if (t === 'Shield' || t === 'Shields') return caster ? 'Shamans and healing Paladins' : 'tanks: Protection Warriors and Paladins';
    return caster ? 'casters and healers' : agi ? 'Rogues and Hunters' : str ? 'melee fighters' : '';
  };
  const tup = it => [it.n, 0, it.slot, it.type, [it.armor, it.dps ? (/\(/.test(it.dps) ? it.dps : '(' + it.dps + ')') : ''].filter(Boolean).join(', '), it.stats || [], it.spells || [], it.rl || 0];
  // One item pool for every "% BIS": dungeon loot + crafts + quest rewards. Quest rewards carry no level of their own, so they count from the quest's start level.
  const fullPool = (G, L, A) => { if (FIXV && G && G.I && !G.I._fxd) { Object.defineProperty(G.I, '_fxd', { value: 1 }); for (const [id, t] of Object.entries(G.I)) fixTup(id, t, FIXV) } const items = Object.assign({}, L ? L.items : {}); if (A) { for (const [id, c] of Object.entries(A.c || {})) items['c' + id] = c[3].rl ? c[3] : Object.assign({}, c[3], { rl: c[1] > 225 ? 35 : c[1] > 150 ? 20 : c[1] > 75 ? 10 : 5 });
    for (const [id, it] of Object.entries(A.qi || {})) { const qs = (A.q[id] || []).filter(x => qok(x[0]) && (!x[4].length || x[4].includes(G.cls))); if (!qs.length) continue; items['q' + id] = Object.assign({}, it, { rl: Math.max(it.rl || 0, Math.min(...qs.map(x => Math.max(x[3] || 0, (x[2] || 0) - 4)))) }) } }
    const lvn = {}; for (const it of Object.values(items)) if (it && it.n && it.rl && !(it.n in lvn)) lvn[it.n] = it.rl; Object.defineProperty(items, '_lvn', { value: lvn, enumerable: false }); return items };
  const bisMaker = (G, L) => {
    if (!G || !G.gsc) return null; const cls = String(G.cls || '').toLowerCase(); const cache = {};
    const dpsOf = t => +((/([\d.]+)\s*damage per second/i.exec(t[4] || '') || /^\(?([\d.]+)/.exec(/damage per second/i.test(t[4] || '') ? t[4] : '') || [0, 0])[1]) || 0;
    const ignoresDps = {}; ['Weapon', 'Ranged'].forEach(sl => { ignoresDps[sl] = MELEE.has(cls) && !G.gsc(['x', 0, sl === 'Weapon' ? 'One-Hand' : 'Ranged', '', '(20.0 damage per second)', [], [], 0], sl) });
    const score = (t, sl, lv) => G.gsc(t, sl, lv) + (ignoresDps[sl] && (G.gsc(t, sl, lv) || !/Intellect|Spirit|spell|healing/i.test((t[5] || []).join(' ') + (t[6] || []).join(' '))) ? dpsOf(t) : 0);
    const pool = []; for (const [id, t] of Object.entries(G.I || {})) { const sl = SLOTMAP[t[2]]; if (!sl) continue; let lv = +(G.wl ? G.wl(id) : t[7]) || 0; if (!lv) lv = (L.items && L.items._lvn && L.items._lvn[t[0]]) || 99; pool.push({ sl, lv, t, type: t[3], inv: t[2], k: 'g' + id }) }
    // The guide's own item data is WoW Forever's (some loot entries came from older Classic data and miss Forever's stats): prefer it by name.
    const GBY = {}; for (const t of Object.values(G.I || {})) if (t && t[0] && !GBY[t[0]]) GBY[t[0]] = t;
    const fx = it => { const g = it && GBY[it.n]; return g && (g[5] || []).length + (g[6] || []).length ? Object.assign({}, it, { stats: g[5] || [], spells: g[6] || [] }) : it };
    for (const [k0, it0] of Object.entries(L.items)) { if (GBY[it0.n]) continue; const it = it0, sl = SLOTMAP[it.slot]; if (sl) pool.push({ sl, lv: it.rl || 0, t: tup(it), type: it.type, inv: it.slot, k: k0 }) }
    const best = (sl, lvl) => { const k = sl + '|' + lvl; if (k in cache) return cache[k]; let b = 0; for (const p of pool) if (p.sl === sl && p.lv <= lvl && canUse(cls, lvl, p.inv, p.type) && isTarget(cls, lvl, { slot: p.inv, type: p.type }) && (cls === 'warrior' && /Shield/.test(p.type || '') || statFit(cls, p.t[5], p.t[6]))) { const v = score(p.t, sl, lvl); if (v > b) { b = v; cache['e|' + k] = p } } return cache[k] = b };
    const altBest = (sl, lvl) => { const k = 'alt|' + sl + '|' + lvl; if (k in cache) return cache[k]; let b = 0; for (const p of pool) if (p.sl === sl && p.lv <= lvl && canUse(cls, lvl, p.inv, p.type) && altFit(cls, lvl, { slot: p.inv, type: p.type, stats: p.t[5], spells: p.t[6] })) b = Math.max(b, healScore(p.t[5], p.t[6])); return cache[k] = b };
    const eqBest = sl => Math.max(0, ...(G.eq || []).filter(e => e[0] === sl).map(e => G.gsc(e[1], sl)));
    const fn = (it, pl) => { it = fx(it); const sl = SLOTMAP[it.slot]; if (!sl) return null; const lvl = Math.max(pl || 0, it.rl || 0); const spec = (SPEC[cls] || {}).name || 'your spec'; if (!canUse(cls, lvl, it.slot, it.type)) return { no: 1, gf: goodFor(it) }; const sc = score(tup(it), sl, lvl); const tiny = !it.dps && !it.armor && !(it.spells || []).some(x => /^Equip/i.test(x)) && (it.stats || []).reduce((a, x) => a + +((/\+(\d+)/.exec(x) || [0, 0])[1]), 0) <= 2; if (!sc || tiny) return { zero: 1, spec, it };
      if (!isTarget(cls, lvl, it) || (!(cls === 'warrior' && /Shield/.test(it.type || '')) && !statFit(cls, it.stats, it.spells))) { const ar = altFit(cls, lvl, it); if (ar) { const hv = healScore(it.stats, it.spells), hb = Math.max(altBest(sl, lvl), hv); return { alt: ar, spec, pct: hb ? Math.round(hv / hb * 100) : 0, at: lvl, above: (it.rl || 0) > (pl || 0) } } return { off: 1, spec, gf: goodFor(it) } }
      const b = Math.max(best(sl, lvl), sc); return { pct: Math.round(sc / b * 100), at: lvl, above: (it.rl || 0) > (pl || 0) } };
    fn.bestOf = (sl, lvl) => { best(sl, lvl); return cache['e|' + sl + '|' + lvl] || null }; return fn;
  };
  const bisTag = r => !r ? '' : r.alt ? `<span class="bis alt" title="Not for ${r.spec}, but your guide keeps a ${r.alt} kit. The % compares it with the best ${r.alt} gear of this kind, by healing power, then mana per 5, Intellect, Spirit and Stamina.">For ${r.alt} · ${r.pct >= 100 ? 'best' : r.pct + '% of best'} ${r.alt} ${r.above ? 'at level ' + r.at : 'at your level (' + r.at + ')'}</span>` : r.no ? `<span class="bis no">Your class can't use${r.gf ? ' · good for ' + r.gf : ''}</span>` : r.zero ? `<span class="bis no">Not worth it for ${r.spec}${goodFor(r.it || {}) ? ' · good for ' + goodFor(r.it) : ''}</span>` : r.off ? `<span class="bis no" title="Wrong kind of item for ${r.spec}: wrong armor type or weapon style">Not for ${r.spec}${r.gf ? ` · good for ${r.gf}` : ''}</span>` : r.above ? `<span class="bis ${r.pct >= 100 ? 'top' : ''}">${r.pct >= 100 ? 'Best in slot' : r.pct + '% of best'} at level ${r.at}</span>` : `<span class="bis ${TC(r.pct)}">${r.pct >= 100 ? 'Best in slot' : r.pct + '% of best'} at your level (${r.at})</span>`;
  const DEFICON = it => { const t = it.type || '', sl = it.slot || '', c = it.cls || '';
    if (c === 'Recipe') return 'inv_scroll_03'; if (/Gem/.test(c + t)) return 'inv_misc_gem_01'; if (c === 'Quest') return 'inv_misc_note_01'; if (c === 'Key') return 'inv_misc_key_03'; if (/Bag|Container/.test(c + sl)) return 'inv_misc_bag_07';
    const W = { Sword: 'inv_sword_04', Axe: 'inv_axe_01', Mace: 'inv_mace_01', Dagger: 'inv_weapon_shortblade_01', Staff: 'inv_staff_01', Polearm: 'inv_spear_01', Bow: 'inv_weapon_bow_01', Gun: 'inv_weapon_rifle_01', Crossbow: 'inv_weapon_crossbow_01', Wand: 'inv_wand_01', Shield: 'inv_shield_01', 'Fist Weapon': 'inv_gauntlets_04', Thrown: 'inv_throwingknife_01' }; if (W[t]) return W[t];
    const S = { Head: 'inv_helmet_01', Shoulder: 'inv_shoulder_01', Chest: 'inv_chest_cloth_01', Robe: 'inv_chest_cloth_01', Back: 'inv_misc_cape_01', Wrist: 'inv_bracer_01', Hands: 'inv_gauntlets_01', Waist: 'inv_belt_01', Legs: 'inv_pants_01', Feet: 'inv_boots_01', Finger: 'inv_jewelry_ring_01', Neck: 'inv_jewelry_necklace_01', Trinket: 'inv_misc_orb_01', 'Held In Off-hand': 'inv_misc_orb_02' }; return S[sl] || 'inv_misc_questionmark' };
  const ICO = n => 'https://wow.zamimg.com/images/wow/icons/medium/' + n + '.jpg';
  const lootTab = (el, d, J, G) => {
    if (el.dataset.done === d.k) return; el.dataset.done = d.k;
    Promise.all([loadLoot(), loadAlt()]).then(([L, A]) => {
      const B = L && L.d[d.k];
      if (!B || !B.length) { el.innerHTML = '<p class="sub">No loot list for this dungeon yet.</p>'; return }
      const I = L.items, pl = window.__dgLevel || 0; const BIS = bisMaker(G, { items: fullPool(G, L, A) });
      const row = id => { const it = I[id]; if (!it) return ''; const rq = it.rl; return `<div class="lit" data-i="${id}" tabindex="0"><img class="b-${it.q}" loading="lazy" src="${ICO(it.icon || DEFICON(it))}" onerror="this.onerror=null;this.src='${ICO(DEFICON(it))}'" alt=""><div><div class="in q-${it.q}">${esc(it.n)}</div><div class="it">${esc((it.slot === 'Non-equippable' ? [it.cls === 'Recipe' ? 'Recipe' : it.cls, it.type] : [it.slot, it.type]).filter((x, i, a) => x && a.indexOf(x) === i).join(' · '))}${rq ? ` · level ${rq}` : ''}${rq && pl && rq > pl ? ` <span class="tag hi">${rq - pl} level${rq - pl > 1 ? 's' : ''} to go</span>` : ''}</div>${BIS ? bisTag(BIS(it, pl)) : ''}</div></div>` };
      el.innerHTML = `<p class="sub">Every boss's drops in run order${B.some(b => b.n === 'Trash mobs') ? ', then what the trash mobs can drop' : ', without trash'}. Hover (or tap) an item to see its in-game card.${BIS ? ` <b>% of best</b> uses your spec's gear score (${esc((G.label || '').toLowerCase()) || 'your stat priorities'}): only items your spec should aim for get a %, compared with the best of that kind for your level (or for the item's level, if you can't wear it yet). Items that are the wrong kind for your spec, whatever their stats (for a Protection Warrior or Paladin: leather or cloth armor, two-handed weapons and staves), say "Not for" your spec.` : ''} Item details from Blizzard's WoW Forever data; drop lists from the Dungeon Codex add-on${window.L60 ? ', QuestieDB and wowtbc.gg' : ''}.</p>` + B.map(b => `<div class="lb${b.opt ? ' opt' : ''}"><h4>${b.i ? `<span class="n">${b.i}</span>` : '<span class="n">★</span>'}${esc(b.n)}${b.rare ? '<span class="tag wd">Rare</span>' : ''}</h4>${b.loot.length ? `<div class="lg">${b.loot.map(row).join('')}</div>` : ((b.nf && b.nf.length) || (b.shared && b.shared.length) ? '' : '<p class="sub">No special loot.</p>')}${b.nf && b.nf.length ? `<p class="sub" style="margin:8px 0 4px">${b.nf.length} new WoW Forever item${b.nf.length > 1 ? 's' : ''} we know this boss drops, but we don't have the details yet (we add them a few at a time):</p><div class="lg">${b.nf.map(x => `<a class="lit nf" href="${WH}item=${x}" target="_blank" rel="noopener"><img src="${ICO('inv_misc_questionmark')}" alt=""><div><div class="in">Item ${x}</div><div class="it">Details coming · opens Wowhead in a new tab</div></div></a>`).join('')}</div>` : ''}${b.shared && b.shared.length ? `<details class="sh"><summary>Also can drop: ${b.shared.length} shared dungeon drops</summary><div class="lg" style="margin-top:6px">${b.shared.map(row).join('')}</div></details>` : ''}</div>`).join('');
      let tip = el.closest('.dgg').querySelector('.itip'); if (!tip) { tip = document.createElement('div'); tip.className = 'itip'; tip.style.display = 'none'; el.closest('.dgg').appendChild(tip) }
      const show = (li, ev) => { const it = I[li.dataset.i]; tip.innerHTML = itipHtml(it); tip.style.display = 'block'; const r = li.getBoundingClientRect(); let x = r.right + 8, y = r.top; if (x + 300 > window.innerWidth) x = Math.max(4, r.left - 300); tip.style.left = x + 'px'; tip.style.top = Math.max(4, Math.min(y, window.innerHeight - tip.offsetHeight - 8)) + 'px' };
      el.addEventListener('mouseover', e => { const li = e.target.closest('.lit[data-i]'); if (li) show(li, e) });
      el.addEventListener('mouseout', e => { if (e.target.closest('.lit')) tip.style.display = 'none' });
      el.addEventListener('click', e => { const li = e.target.closest('.lit[data-i]'); if (!li) return; const on = li.classList.contains('on'); el.querySelectorAll('.lit.on').forEach(x => x.classList.remove('on')); if (on) { tip.style.display = 'none'; return } li.classList.add('on'); show(li, e) });
      window.addEventListener('scroll', () => { tip.style.display = 'none' }, { passive: true });
    });
  };

  // Gear verdicts outside the dungeon guide (quest rewards): the guide page sets window.GEARCTX.
  const TC = p => p >= 100 ? 'top' : p >= 90 ? 'gd' : p >= 70 ? '' : 'lo';
  const RI = () => { const r = String(window.HPROLE || '').split('+')[0]; return r === 'tank' ? '🛡️' : r === 'heal' ? '<span class="hpl">✚</span>' : '⚔️' };
  const GCSS = `.gtag{display:inline-block;margin:2px 8px 2px 0;font:700 11.5px/1.3 system-ui,sans-serif;border-radius:4px;padding:1px 6px;background:rgba(23,61,115,.1);color:#173d73;vertical-align:1px}.gtag.gd{background:#e3f6df;color:#1d6b12}.gtag.top{background:#fff1c9;color:#7a5200}.gtag.no{background:rgba(127,127,127,.14);color:#556;font-weight:600}.gtag.alt{background:#e4eefc;color:#2a5a9c;font-weight:600}`;
  const withRl = it => { if (!it || it.rl != null) return it; const m = /(\d+)/.exec(it.req || ''); return Object.assign({}, it, { rl: m ? +m[1] : 0 }) };
  window.gearTag = it => {
    const G = window.GEARCTX; if (!G || !it || !G.gsc) return '';
    if (!document.getElementById('gtag-css')) { const st = document.createElement('style'); st.id = 'gtag-css'; st.textContent = GCSS; document.head.appendChild(st) }
    if (!window.__gearM) { window.__gearM = bisMaker(G, { items: {} }); Promise.all([loadLoot(), loadAlt()]).then(([L, A]) => { if (L) window.__gearM = bisMaker(G, { items: fullPool(G, L, A) }) }) }
    return bisTag(window.__gearM(withRl(it), +G.level || 0)).replace(/class="bis/g, 'class="gtag');
  };


  // Gear compare on the guide's own tabs (My plan, By level, By dungeon): each item gets its % of best in slot,
  // and the best thing your own professions can make for that slot around that level (and, on By dungeon, the best quest reward).
  // Uses the guide's own gear score (window.GEARCTX) and data/gear_alt.json (crafts and quest rewards, WoW Forever data).
  let ALT = null;
  let PSD = null, PSP = null; const loadPS = () => PSP || (PSP = fetch(BASE + 'data/pattern_src.json?v=' + DV + '&d=' + new Date().toISOString().slice(0, 10)).then(r => r.ok ? r.json() : null).then(d => (PSD = d)).catch(() => null));
  // Where a pattern really comes from: short words for lists, a full line with a map link for cards
  const psOf = pid => (PSD && pid && PSD[pid]) || null;
  const psShort = pid => { const p = psOf(pid); if (!p) return 'pattern not from a trainer'; return { favor: "pattern for Merchant's Favor", vendor: 'buy the pattern', drop: 'pattern drops from ' + (p[1].replace(/^Drops from /, '').split(' in ')[0]), world: 'pattern is a rare drop', dungeon: 'pattern is a rare dungeon boss drop', quest: 'pattern from a quest', mixed: 'pattern drops or a vendor sells it', none: 'pattern source not known yet' }[p[0]] || p[1] };
  const psWhy = pid => { const p = psOf(pid); if (!p) return 'its pattern isn\'t taught by a trainer'; return { favor: "its pattern costs Merchant's Favor", vendor: 'you buy its pattern from a vendor', drop: 'its pattern drops from ' + p[1].replace(/^Drops from /, '').split(' in ')[0], world: 'its pattern is a rare drop', dungeon: 'its pattern is a rare dungeon boss drop', quest: 'its pattern comes from a quest', mixed: 'its pattern drops or a vendor sells it', none: 'its pattern source isn\'t known yet' }[p[0]] || p[1] };
  const psFull = pid => { const p = psOf(pid); if (!p) return 'Not taught by a trainer.'; const t = esc(p[1]); if (p[2] && window.trainerMap) { const m = p[2]; return t.replace(esc(m.n), `<a class="gcmap" data-v="${esc(JSON.stringify(m))}">📍 <b>${esc(m.n)}</b></a>`) } return t };
  let QGD = null, QGP = null; const loadQG = () => QGP || (QGP = fetch(BASE + 'data/quest_givers.json?v=' + DV + '&d=' + new Date().toISOString().slice(0, 10)).then(r => r.ok ? r.json() : null).then(d => (QGD = d)).catch(() => null));
  // A quest inside the guide: its name opens a quest card here; the giver's name opens the map
  const QSKIP = /Razorfen|Shadowfang|Wailing Caverns|Ragefire|Durotar|Mulgore|Tirisfal|Silverpine|Orgrimmar|Thunder Bluff|Undercity|Ruins of Lordaeron/;
  const qok = qid => !(QGD && QGD[qid] && QSKIP.test((QGD[qid][4] || '') + ' ' + (QGD[qid][9] || '')));
  const qref = (qid, name, full) => { const g = QGD && QGD[qid]; const nm = name || (g && g[0]) || 'Quest'; const sh = full ? nm : nm.length > 24 ? nm.slice(0, 22) + '…' : nm;
    const who = g && g[3] ? ` from ${g[5] && window.trainerMap ? `<a class="gcmap" data-v="${esc(JSON.stringify({ n: g[3], sub: 'Starts ' + nm, zn: g[4], z: g[5], x: g[6], y: g[7], id: g[8] }))}">📍 <b>${esc(g[3])}</b></a>` : '<b>' + esc(g[3]) + '</b>'}${g[4] ? ' (' + esc(g[4]) + ')' : ''}` : '';
    return `<a class="gqlink" href="#" data-qid="${qid}" title="${esc(nm)}">${esc(sh)}</a>${who}` };
  let gqEl = null; const qcard = (a) => { const g = QGD && QGD[a.dataset.qid]; if (!g) return; if (!gqEl) { gqEl = document.createElement('div'); gqEl.className = 'gqpop'; document.body.appendChild(gqEl); gqEl.addEventListener('click', e => { const mp = e.target.closest('.gcmap'); if (mp) { gqEl.style.display = 'none'; window.trainerMap(JSON.parse(mp.dataset.v)) } else if (e.target.closest('.gqx')) gqEl.style.display = 'none' }) }
    gqEl.innerHTML = `<button class="gqx" type="button">✕</button><div class="gqn">📜 ${esc(g[0])}</div><div class="gcd">Recommended level ${g[1]}${g[2] ? ' · start level ' + g[2] : ''}${g[4] ? ' · ' + esc(g[4]) : ''}</div>${g[3] ? `<div class="gqw">Starts with ${g[5] && window.trainerMap ? `<a class="gcmap" data-v="${esc(JSON.stringify({ n: g[3], sub: 'Starts ' + g[0], zn: g[4], z: g[5], x: g[6], y: g[7], id: g[8] }))}">📍 <b>${esc(g[3])}</b></a>` : '<b>' + esc(g[3]) + '</b>'}${g[6] ? ` at ${g[6]}, ${g[7]}` : ''}</div>` : ''}${g[9] ? `<div class="gqt">${esc(g[9])}</div>` : ''}${document.getElementById('t-qst') ? `<button type="button" class="gqgo" data-qid="${esc(a.dataset.qid)}">Open this quest on your Quests tab →</button>` : ''}`;
    gqEl.style.display = 'block'; const r = a.getBoundingClientRect(); gqEl.style.left = Math.max(8, Math.min(r.left, innerWidth - gqEl.offsetWidth - 8)) + 'px'; gqEl.style.top = (r.bottom + 6 + gqEl.offsetHeight < innerHeight ? r.bottom + 6 : Math.max(8, r.top - gqEl.offsetHeight - 6)) + 'px' };
  // A quest name opens that quest on the guide's Quests tab (with its details, map and chain); the small card is the fallback
  const toQuestTab = qid => { const t = document.getElementById('t-qst'); if (!t) return false; document.querySelectorAll('.gccmp,.gqpop,.gccard').forEach(x => x.style.display = 'none'); window.__qOpen = String(qid); t.click(); if (window.questOpen) setTimeout(() => { try { window.questOpen(String(qid)) } catch (x) { } }, 60); scrollTo({ top: 0, behavior: 'smooth' }); return true };
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('.gqlink'); if (a) { e.preventDefault(); e.stopPropagation(); loadQG().then(() => qcard(a)) } const go = e.target.closest && e.target.closest('.gqgo'); if (go) { e.preventDefault(); e.stopPropagation(); toQuestTab(go.dataset.qid) } }, true);
  let ALTV = null; let ALTN = null;
  const craftOf = id => (ALTV && ALTV.c && ALTV.c[id]) || null;
  const craftIdByName = n => { if (!ALTV) return ''; if (!ALTN) { ALTN = {}; for (const [id, c] of Object.entries(ALTV.c || {})) if (c[3] && !ALTN[c[3].n]) ALTN[c[3].n] = id } return ALTN[n] || '' };
  const mineNow = () => { const m = {}; ((window.GEARCTX || {}).profs || []).forEach(p => { if (PSHORT[p.n]) m[p.n] = +p.cur || 0 }); return m };
  // Where a craft lives in this guide: the profession's leveling guide, with its row lit up when it's listed there
  const goCraft = id => { const c = craftOf(id); const tp = document.getElementById('t-prof'); if (!c || !tp) return; try { localStorage.setItem('gprof', c[0]); localStorage.setItem('gprofsub', 'level') } catch (e) { } document.querySelectorAll('.gccmp,.gqpop,.gccard').forEach(x => x.style.display = 'none'); tp.click(); scrollTo({ top: 0 });
    let n = 0; const find = () => { const t = document.querySelector(`#main a.pmi[data-i="${id}"]`); if (!t) { if (++n < 15) setTimeout(find, 150); return } const row = t.closest('tr') || t; row.scrollIntoView({ block: 'center', behavior: 'smooth' }); row.classList.add('gflash'); setTimeout(() => row.classList.remove('gflash'), 2600) }; setTimeout(find, 150) };
  const openCraft = (id, a) => { if (!craftOf(id)) return false; const tag = { dataset: { gc: String(id) }, getBoundingClientRect: () => a.getBoundingClientRect() }; loadAlt().then(A2 => A2 && gcShow(tag, A2, window.GEARCTX || {}, mineNow())); return true };
  document.addEventListener('click', e => { const g = e.target.closest && e.target.closest('.gcgo'); if (g) { e.preventDefault(); e.stopPropagation(); goCraft(g.dataset.gcp) } }, true);
  // Clicking a craftable item opens it in this guide (its leveling-guide row, or its craft card) instead of Wowhead
  document.addEventListener('click', e => { if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || !e.target.closest) return; const a = e.target.closest('a.item[data-id], a.gcitem[data-gc], a.gccl'); if (!a) return; const id = a.dataset.gcl || a.dataset.gc || a.dataset.id; if (!craftOf(id)) return; if (openCraft(id, a)) { e.preventDefault(); e.stopPropagation() } }, true);
  const loadAlt = () => ALT || (ALT = Promise.all([fetch(BASE + 'data/gear_alt.json?v=' + DV + '&d=' + new Date().toISOString().slice(0, 10)).then(r => r.ok ? r.json() : null).catch(() => null), loadFix()]).then(([A, F]) => { if (A) { for (const [id, c] of Object.entries(A.c || {})) fixObj(id, c[3], F); for (const [id, it] of Object.entries(A.qi || {})) fixObj(id, it, F) } ALTV = A; return A }));
  const GP_CSS = `#main .box .gpmkh{font-size:16px;font-weight:800;color:#1f3a6b;background:rgba(214,161,42,.13);border-left:3px solid #d6a12a;border-radius:3px;padding:2px 8px;margin:12px 0 6px;line-height:1.35;letter-spacing:.1px}#main .box .gpmkh span{display:inline;font-size:12px;font-weight:500;opacity:.75;margin-left:4px;color:inherit}#main .box.gfull .gpmkh{border-top:0}#main .box .gwg>.gpmkh{font-size:14px;padding:1px 8px;margin:8px 0 5px}.gfav{display:inline-flex;white-space:nowrap;align-items:center;gap:4px;font:700 12px/1.2 system-ui,sans-serif;background:#f6d77a;color:#4a3300;border:1px solid #c99a1e;border-radius:999px;padding:3px 9px;margin:3px 6px 3px 0;cursor:pointer}.gfav:hover{background:#f1c94f}.gccard .gcgo{margin-top:8px;font:700 12px/1 system-ui,sans-serif;background:#1f3a6b;color:#fff;border:0;border-radius:5px;padding:7px 10px;cursor:pointer;width:100%}.gflash,.gflash td{background:rgba(255,213,106,.35)!important;outline:2px solid #c9a24a}.gccmp a.gccl{color:inherit;text-decoration:underline dotted;text-underline-offset:3px}.wwtip{margin:2px 0 4px;font:13px/1.4 system-ui,sans-serif;color:#fff}.wwtip .wwtn{font-weight:800;font-size:14px}.wwtip .wwtn.q0{color:#9d9d9d}.wwtip .wwtn.q1{color:#fff}.wwtip .wwtn.q2{color:#1eff00}.wwtip .wwtn.q3{color:#0070dd}.wwtip .wwtn.q4{color:#a335ee}.wwtip .wwtr{display:flex;justify-content:space-between;gap:10px;white-space:nowrap}.wwtip .wwtb{font-weight:700;color:#fff}.wwtip .wwtw{color:#fff}.wwtip .wwtg{color:#1eff00}.wwtd{font:800 12px/1 system-ui,sans-serif;padding:2px 6px;border-radius:4px;background:rgba(255,255,255,.12);color:#e6ecff}.wwtd.up{color:#1eff00}.wwtd.dn{color:#ff5a4f}.boxes .box.gwpn{grid-column:1/-1;columns:3 240px;column-gap:24px}.boxes .box.gwpn>h3{column-span:all}.gwpn .gwg,.gwpo .gwg{break-inside:avoid;margin-bottom:8px}.gwpn .gwg>.gpmkh,.gwpo .gwg>.gpmkh{margin-top:0}.gwpn .it{break-inside:avoid}.gqlink{font-weight:700;text-decoration:underline}.gqpop{position:fixed;z-index:10001;display:none;max-width:340px;background:#14110c;color:#f3e6c4;border:1px solid #6b5a33;border-radius:8px;padding:9px 12px 10px;font:12.5px/1.45 system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.5)}.gqpop .gqn{font-weight:800;color:#ffd56a;margin-right:18px}.gqpop .gqw{margin:5px 0;color:#ffd56a}.gqpop .gqw a,.gccmp .gqlink,.gccard .gqlink{color:#fff}.gqpop .gqt{opacity:.85;margin-top:4px}.gqpop .gqgo{margin-top:8px;font:700 12px/1 system-ui,sans-serif;background:#1f3a6b;color:#fff;border:0;border-radius:5px;padding:7px 10px;cursor:pointer;width:100%}.gqpop .gqgo:hover{background:#142a52}.gqpop .gqx{position:absolute;top:4px;right:6px;background:none;border:0;color:#f3e6c4;font-size:14px;cursor:pointer}.gqpop .gcmap,.gccmp .gcmap{color:#fff;cursor:pointer;text-decoration:underline}.boxes .box>h3{font:800 14.5px/1.3 Inter,system-ui,sans-serif!important;color:#1b2433!important;text-transform:uppercase;letter-spacing:.05em;border-bottom:2px solid #c9a24a;padding-bottom:4px}.gcmc .gcme{font-size:10.5px;font-weight:800;color:#14110c;background:#ffd56a;border-radius:3px;padding:0 5px;display:inline-block;margin-bottom:3px}.gcmpb{margin-left:6px;font:700 10.5px/1 Inter,system-ui,sans-serif;background:#1f3a6b;color:#fff;border:0;border-radius:4px;padding:3px 6px;cursor:pointer;vertical-align:1px}.gcmpb:hover{background:#142a52}.gcme.oth{background:#9fb6d9!important}.gccmp .gclv{font-size:11px;opacity:.7}.gccmp a{color:#9fd0ff}.gccmp .gcsrc a{color:#fff;text-decoration:underline}.gccmp .gcwhy{font-size:11.5px;font-style:italic;color:#cfe6c4;margin-top:4px}.gccmp .gcsrc{margin-top:5px;padding-top:5px;border-top:1px solid rgba(255,213,106,.35);color:#ffd56a;font-weight:700;font-size:12px}.gccmp{position:fixed;z-index:9999;display:none;max-width:min(940px,96vw);background:#14110c;color:#f3e6c4;border:1px solid #6b5a33;border-radius:8px;padding:9px 12px;font:12.5px/1.4 system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.5)}.gccmp .gcmh{font-weight:700;color:#ffd56a;margin-bottom:6px}.gccmp .gcmh span{font-weight:400;opacity:.7;margin-left:6px}.gcmr{display:flex;gap:8px;overflow-x:auto}.gcmc{flex:0 0 185px;border:1px solid rgba(255,255,255,.12);border-radius:6px;padding:6px 7px}.gcmc.cur{border:2px solid #ffd56a;box-shadow:0 0 10px rgba(255,213,106,.45);background:rgba(255,213,106,.07)}.gccmp .gcn{font-weight:700}.gccmp .gcn.q2{color:#1eff00}.gccmp .gcn.q3{color:#3d9bff}.gccmp .gcn.q4{color:#c77dff}.gccmp .gcs{color:#fff;margin:3px 0}.gccmp .gcd{opacity:.72;font-size:11.5px}.gccmp .gtag{margin:3px 0;background:rgba(255,255,255,.14);color:#e6ecff}.hpl{color:#e01e1e;font-weight:900;font-size:1.1em;line-height:1}.gtag.top{background:#1d6b12!important;color:#fff!important}.gtag.gd{background:#d4f0cd!important;color:#14560c!important}.gtag.lo{background:#ffe8cc;color:#8a4b00}.cr .gtag{margin:0 2px;padding:0 5px;font-size:11px}.gp{display:flex;flex-wrap:wrap;gap:3px 6px;margin:3px 0 1px;font:12px/1.35 system-ui,sans-serif}.gp .gtag{margin:0}.gp .cr{display:inline-block;border-radius:4px;padding:1px 6px;background:rgba(127,127,127,.1);color:#444;cursor:help}.gp .cr.up{background:#fff1c9;color:#7a5200;font-weight:600}.gp .cr.now{box-shadow:inset 0 0 0 1px #c9a24a}.gp .cr b{font-weight:700}.gcitem{font-weight:600;text-decoration:underline dotted;text-underline-offset:2px}.gcitem.gq2{color:#1a7f00}.gcitem.gq3{color:#0062c4}.gcitem.gq4{color:#8a2be2}.gccard{position:fixed;z-index:9999;display:none;max-width:330px;background:#14110c;color:#f3e6c4;border:1px solid #6b5a33;border-radius:8px;padding:9px 12px;font:13px/1.45 system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.5)}.gccard a{color:#ffd56a}.gccard .gcmap{cursor:pointer;text-decoration:underline dotted;text-underline-offset:2px}.gccard .gcn{font-weight:700;font-size:14px}.gccard .gcn.q2{color:#1eff00}.gccard .gcn.q3{color:#3d9bff}.gccard .gcn.q4{color:#c77dff}.gccard .gcd{opacity:.72;font-size:12px}.gccard .gcs{color:#fff}.gccard .gq{color:#1eff00}.gccard .gch{margin-top:6px;font-weight:700;color:#ffd56a;text-transform:uppercase;font-size:11px;letter-spacing:.04em}.gccard .gcv{padding-left:6px}.gpmk{margin-top:10px;padding-top:8px;border-top:1px dashed rgba(127,127,127,.35)}.gpmkh{font-weight:700;font-size:13px;margin:0 0 4px}.gpmkh span{font-weight:400;opacity:.7}@media(min-width:900px){.boxes.gfl{grid-auto-flow:row dense}.boxes .box.gfull{grid-column:1/span 2;columns:2 280px;column-gap:24px}.box.gfull>h3,.box.gfull .gpmkh{column-span:all}.box.gfull .it{break-inside:avoid}.box.gfull .gpmk{display:contents}.box.gfull .gpmkh{margin-top:12px;padding-top:8px;border-top:1px dashed rgba(127,127,127,.35)}}`;
  const untup = (t, rl) => { const parts = String(t[4] || '').split(/\s*\|\s*|,\s*/); return { n: t[0], slot: t[2], type: t[3], armor: parts.filter(x => /Armor|Block/.test(x)).join(', ') || undefined, dps: parts.find(x => /damage per second/.test(x)), dmg: parts.find(x => /Damage$/.test(x)), spd: parts.find(x => /^Speed /.test(x)), stats: t[5] || [], spells: t[6] || [], rl: +rl || 0 } };
  const PSHORT = { Blacksmithing: 'Blacksmithing', Leatherworking: 'Leatherworking', Tailoring: 'Tailoring', Engineering: 'Engineering' };
  const SRCW = { T: 'from your trainer', V: 'pattern from a vendor', P: 'pattern not from a trainer' }, SRCS = { T: 'trainer', V: 'buy pattern', P: 'find the pattern' };

  // Hover card for a craft or quest rival: stats, where to learn it, and map links to the trainer or pattern vendor.
  const RKN = ['', 'Apprentice', 'Journeyman', 'Expert', 'Artisan'], rkOf = n => n <= 75 ? 1 : n <= 150 ? 2 : n <= 225 ? 3 : 4;
  const trFor = (A, prof, learn) => ((A.tr || {})[prof] || []).find(t => t[7] >= rkOf(learn));
  const gcMoney = c => { if (!c) return ''; const g = Math.floor(c / 10000), si = Math.floor(c / 100) % 100, co = c % 100; return [g && g + 'g', si && si + 's', co && co + 'c'].filter(Boolean).join(' ') };
  const gcSpot = (n, sub, zn, z, x, y, id) => window.trainerMap && z ? `<a class="gcmap" data-v="${esc(JSON.stringify({ n, sub, zn, z, x, y, id }))}">📍 <b>${esc(n)}</b></a>` : `<b>${esc(n)}</b>`;
  const WTQ = { POOR: 0, COMMON: 1, UNCOMMON: 2, RARE: 3, EPIC: 4 };
let FIXN = null; const fixByName = n => { if (!FIXV) return null; if (!FIXN) { FIXN = {}; for (const [k, v] of Object.entries(FIXV)) if (v && v.n) FIXN[v.n] = v } return FIXN[n] || null };
const dpsNum = it => { const m = /([\d.]+) damage per second/.exec((it && it.dps) || ''); return m ? +m[1] : 0 };
// An item drawn the way WoW draws its tooltip: quality-coloured name, slot and type, damage and speed, DPS, armor, stats, level, then green effects
const wowTip = (it, o) => { o = o || {}; if (!it) return ''; const q = typeof it.q === 'string' ? (WTQ[it.q] ?? 2) : (it.q ?? 2); const f = (!it.dmg || !it.spd) ? fixByName(it.n) : null;
  const dmg = it.dmg || (f && f.dmg), spd = it.spd || (f && f.spd), dps = it.dps || (f && f.dps); const slot = it.slot === 'Held In Off-hand' ? 'Held In Off-hand' : it.slot;
  let h = `<div class="wwtn q${q}">${esc(it.n)}</div>` + (it.bind ? `<div class="wwtw">${esc(it.bind)}</div>` : '');
  if (slot || it.type) h += `<div class="wwtr"><span>${esc(slot || '')}</span><span>${esc(it.type || '')}</span></div>`;
  if (dmg || spd) h += `<div class="wwtr wwtb"><span>${esc(dmg || '')}</span><span>${esc(spd || '')}</span></div>`;
  if (dps) h += `<div class="wwtb">${esc(dps)}</div>`;
  if (it.armor) h += String(it.armor).split(/,\s*/).map(x => `<div class="wwtw">${esc(x)}</div>`).join('');
  h += (it.stats || []).map(x => `<div class="wwtw">${esc(x)}</div>`).join('');
  if (it.rl) h += `<div class="wwtw">Requires Level ${it.rl}</div>`;
  h += (it.spells || []).map(x => `<div class="wwtg">${esc(x)}</div>`).join('');
  return `<div class="wwtip">${h}</div>` };
const gcItem0 = it => `<div class="gcn q${it.q || 2}">${esc(it.n)}</div><div class="gcd">${esc([it.slot, it.type].filter(Boolean).join(' · '))}${it.rl ? ' · wear at ' + it.rl : ''}</div>${it.armor ? `<div>${esc(it.armor)}</div>` : ''}${it.dps ? `<div>${esc(it.dps)}</div>` : ''}${(it.stats || []).map(x => `<div class="gcs">${esc(x)}</div>`).join('')}${(it.spells || []).map(x => `<div class="gcs gq">${esc(x)}</div>`).join('')}`;
  const gcItem = it => wowTip(it);
  let gcEl = null, gcT = 0;
  const gcShow = (tag, A, G, mine) => {
    if (!gcEl) { gcEl = document.createElement('div'); gcEl.className = 'gccard'; document.body.appendChild(gcEl); gcEl.addEventListener('mouseenter', () => clearTimeout(gcT)); gcEl.addEventListener('mouseleave', () => { gcT = setTimeout(() => gcEl.style.display = 'none', 250) }); gcEl.addEventListener('click', e => { const m = e.target.closest('.gcmap'); if (m) { gcEl.style.display = 'none'; window.trainerMap(JSON.parse(m.dataset.v)) } }); addEventListener('scroll', () => { if (gcEl) gcEl.style.display = 'none' }, { passive: true }) }
    let h = '';
    if (tag.dataset.gc) { const c = A.c[tag.dataset.gc]; if (!c) return; const [prof, learn, src, it, ven, pid] = c; const have = mine[prof] || 0;
      h = gcItem(it) + `<div class="gch">Learn it</div><div>${esc(prof)} ${learn} · you have ${have}${have >= learn ? ' ✓' : ' (' + (learn - have) + ' to go)'}</div>`;
      if (src === 'T') { const T = (A.tr[prof] || []).filter(t => t[7] >= rkOf(learn)).slice(0, 4); h += `<div>From a trainer who teaches ${RKN[rkOf(learn)]} ${esc(prof)}${rkOf(learn) < 4 ? ' or higher' : ''}${T.length ? ':' : '. We have no spot for one yet.'}</div>` + T.map(t => `<div class="gcv">${gcSpot(t[0], t[1], t[2], t[3], t[4], t[5], t[6])} <span class="gcd">· ${esc(t[1])} · ${esc(t[2])} ${t[4]}, ${t[5]}</span></div>`).join('') }
      else if (src === 'V' && ven) h += `<div>Buy the pattern${ven[0] ? ' for ' + gcMoney(ven[0]) : ''} from:</div>` + ven[1].map(v => `<div class="gcv">${gcSpot(v[0], v[1], v[2], v[3], v[4], v[5], v[6])} <span class="gcd">· ${esc(v[2])} ${v[4]}, ${v[5]}</span></div>`).join('');
      else h += `<div>Pattern: ${psFull(pid)}</div>`;
      const sp0 = (A.spec || {})[tag.dataset.gc], spc = sp0 && [sp0[0].replace(' (Blacksmithing)', ''), sp0[1]], an = x => (/^[AEIOU]/.test(x) ? 'an ' : 'a ') + esc(x); if (spc) h += `<div class="gch">Specialization</div><div>${spc[1] === 1 ? `Only ${an(spc[0])} specialist can make it.` : spc[1] === 2 ? `In the original game only ${an(spc[0])} specialist can make it. Not confirmed for WoW Forever.` : `Going by its name, this needs the ${esc(spc[0])} specialization. Not confirmed yet.`}</div>`;
      if (document.getElementById('t-prof')) h += `<button type="button" class="gqgo gcgo" data-gcp="${esc(tag.dataset.gc)}">📈 Open ${esc(prof)} in this guide</button>`;
    } else if (tag.dataset.gd) { const L = LOOTV; const it = L && L.items && L.items[tag.dataset.gd]; if (!it) return; let where = '';
      for (const [dk, bosses] of Object.entries(L.d || {})) for (const bo of bosses) if (!where && (bo.loot || []).map(String).includes(String(tag.dataset.gd))) where = `${esc(GDN[dk] || dk)}: <b>${esc(bo.n)}</b>${bo.rare ? ' (rare, not always there)' : ''}`;
      h = gcItem(it) + `<div class="gch">Dungeon drop</div><div>${where || 'Dungeon drop'}</div>`
    } else if (tag.dataset.gq) { const it = A.qi[tag.dataset.gq]; if (!it) return; const q = (A.q[tag.dataset.gq] || []).find(x => String(x[0]) === tag.dataset.gqq) || [];
      h = gcItem(it) + `<div class="gch">Quest reward</div><div>${qref(q[0], q[1], true)}</div><div class="gcd">Recommended level ${q[2] || '?'}${q[3] ? ', start level ' + q[3] : ''}. Click the quest for its details, or the name to see them on the map.</div>` }
    gcEl.innerHTML = h; gcEl.style.display = 'block'; const r = tag.getBoundingClientRect(); const w = gcEl.offsetWidth, hh = gcEl.offsetHeight;
    let x = r.right + 8; if (x + w > innerWidth - 8) x = Math.max(8, r.left - w - 8); gcEl.style.left = x + 'px'; gcEl.style.top = Math.max(8, Math.min(r.top, innerHeight - hh - 8)) + 'px';
  };
  let gpM = null, gpKey = '';
  window.gpSlot = s => SLOTMAP[s] || '';
  window.gearPlus = (root, mode) => {
    const G = window.GEARCTX; if (!G || !G.gsc || !root) return;
    if (!document.getElementById('gp-css')) { const st = document.createElement('style'); st.id = 'gp-css'; st.textContent = GCSS + GP_CSS; document.head.appendChild(st) }
    Promise.all([loadLoot(), loadAlt(), loadQG(), loadPS(), loadFix()]).then(([L, A, , , F]) => { if (F && G.I && !G.I._fxd) { Object.defineProperty(G.I, '_fxd', { value: 1 }); for (const [id, t] of Object.entries(G.I)) fixTup(id, t, F); gpM = null }
      if (!root.isConnected) return;
      const cls = String(G.cls || '').toLowerCase(), pl = +G.level || 0;
      if (!gpM || gpKey !== cls) { const items = fullPool(G, L, A); gpM = bisMaker(G, { items }); gpKey = cls }
      const M = gpM; const LOOTD = L;
      const mine = {}; (G.profs || []).forEach(p => { if (PSHORT[p.n]) mine[p.n] = +p.cur || 0 });
      if (A) for (const i of A.bop || []) if (A.c[i] && !(A.c[i][0] in mine)) delete A.c[i];   // binds when picked up: only its crafter can wear it
      const pctOf = (it, lvl) => { const r = M(it, lvl); return r && r.pct != null && !r.alt ? r : null };
      const craftFor = (sl, lvl, skip) => { if (!A) return null; let b = null; for (const [id, c] of Object.entries(A.c)) { const [prof, learn, src, it] = c; if (!(prof in mine) || id === skip || SLOTMAP[it.slot] !== sl || it.rl > lvl || it.rl < lvl - 12) continue; const r = pctOf(it, lvl); if (!r || r.pct < 60) continue; const eff = r.pct - (src === 'P' ? 10 : 0); if (!b || eff > b.eff) b = { id, prof, learn, src, it, pct: r.pct, eff, pid: c[5] } } return b };
      const questFor = (sl, lvl, skip) => { if (!A) return null; let b = null; for (const [id, qs] of Object.entries(A.q)) { if (id === skip) continue; const it = A.qi[id]; if (!it || SLOTMAP[it.slot] !== sl) continue; const q = qs.find(x => qok(x[0]) && (!x[4].length || x[4].includes(G.cls)) && x[3] <= lvl && x[2] >= lvl - 8); if (!q) continue; const r = pctOf(Object.assign({}, it, { rl: Math.max(it.rl || 0, q[3]) }), lvl); if (r && r.pct >= 60 && (!b || r.pct > b.pct)) b = { id, q, it, pct: r.pct } } return b };
      const rowLevel = el => { const tr = el.closest('tr'); const td = tr && tr.querySelector('td.lvl'); const m = td && /(\d+)/.exec(td.textContent); return m ? +m[1] : 0 };
      const isCraft = id => !!(A && A.c[id]);
      root.querySelectorAll('.it').forEach(el => {
        if (el.querySelector(':scope > .gp')) return;
        const a = el.querySelector('a.item[data-id]'); if (!a) return; const id = a.dataset.id; const t = G.I && G.I[id]; if (!t || !SLOTMAP[t[2]]) return;
        const rl = +(G.wl ? G.wl(id) : t[7]) || +t[7] || 0; const it = untup(t, rl); const sl = SLOTMAP[it.slot];
        const brl = (() => { const b = el.closest('.bracket'); const m = b && /(\d+)/.exec((b.querySelector('h2') || {}).textContent || ''); return m ? +m[1] : 0 })(); const lvl = mode === 'mine' ? Math.max(pl, rl, brl) : mode === 'enh' ? (rowLevel(el) || rl || pl) : (rl || pl);
        const r = M(it, lvl); const parts = [];
        if (r && r.pct != null && !r.alt) parts.push(`<span class="gtag ${TC(r.pct)}" title="Compared with the best ${sl.toLowerCase()} for you at level ${lvl}, using this guide's gear score: ${esc(G.label || '')}">${RI()} ${r.pct >= 100 ? 'BIS' : r.pct + '% BIS'} at ${lvl}</span>`);
        else if (r && r.alt) parts.push(`<span class="gtag ${TC(r.pct)}" title="Scored for ${r.alt}">${/heal/i.test(r.alt) ? '<span class="hpl">✚</span> Healing' : esc(r.alt)} · ${r.pct >= 100 ? 'BIS' : r.pct + '% BIS'}</span>`);
        const ip = r && r.pct != null && !r.alt ? r.pct : 0;
        el.dataset.gsl = sl; el.dataset.gpct = ip;
        const c = isCraft(id) ? null : craftFor(sl, lvl, id);
        if (c) { const can = mine[c.prof] >= c.learn; const short = c.prof === 'Blacksmithing' ? 'BS' : c.prof === 'Leatherworking' ? 'LW' : c.prof === 'Tailoring' ? 'Tailor' : 'Eng';
          if (c.pct >= ip - 10) parts.push(`<span class="cr${can ? ' now' : ''}" data-gc="${c.id}" data-gl="${lvl}" tabindex="0">🔨 Craft rival: <b>${esc(c.it.n)}</b> <span class="gtag ${TC(c.pct)}">${c.pct >= 100 ? 'BIS' : c.pct + '% BIS'}</span> · ${short} ${c.learn}${can ? ' ✓' : ''} · ${(c.src === 'P' ? psShort(c.pid) : SRCS[c.src]) || ''}</span>`) }
        if (mode === 'dg') { const q = questFor(sl, lvl, id); if (q && q.pct >= ip - 10) parts.push(`<span class="cr" data-gq="${q.id}" data-gqq="${q.q[0]}" data-gl="${lvl}" tabindex="0">📜 Quest rival: <b>${esc(q.it.n)}</b> <span class="gtag ${TC(q.pct)}">${q.pct >= 100 ? 'BIS' : q.pct + '% BIS'}</span></span>`) }
        if (!parts.length) return;
        const box = document.createElement('span'); box.className = 'gp'; box.innerHTML = parts.join('');
        el.appendChild(box);
      });
      // My plan: a "Compare" button next to each item opens every option for that slot at this level or below, best on the left, your pick outlined
      root._cmp = { pctOf, A, LOOTD, G, mine, pl, mode, M };
      if (mode === 'arm') { const byName = {}; for (const [id, t] of Object.entries(G.I || {})) if (Array.isArray(t)) byName[t[0]] = id;
        const AS = { Head: 'Head', Neck: 'Neck', Shoulder: 'Shoulder', Back: 'Back', Chest: 'Chest', Wrist: 'Wrist', Hands: 'Hands', Waist: 'Waist', Legs: 'Legs', Feet: 'Feet', 'Ring 1': 'Rings', 'Ring 2': 'Rings', 'Trinket 1': 'Trinket', 'Trinket 2': 'Trinket', Trinket: 'Trinket', Weapon: 'Weapon', 'Main hand': 'Weapon', 'Off hand': 'Shield', Shield: 'Shield', Ranged: 'Ranged', Relic: 'Ranged' };
        root.querySelectorAll('table.gpt tbody tr').forEach(tr => { if (tr.dataset.gpx) return; tr.dataset.gpx = 1; const td = tr.children; if (td.length < 3) return; const slt = (td[0].firstChild && td[0].firstChild.textContent || '').trim(); const sl = AS[slt]; if (!sl) return;
          const w = td[1].querySelector('span[class^="q"]'); let worn = '';
          if (w) { worn = w.textContent.trim(); const id = byName[worn]; if (id) { const a = document.createElement('a'); a.className = 'item ' + w.className; a.dataset.id = id; a.href = 'https://www.wowhead.com/forever/item=' + id; a.target = '_blank'; a.rel = 'noopener'; a.textContent = worn; w.replaceWith(a) } }
          const sa = td[2].querySelector('a.item'); const b = document.createElement('button'); b.type = 'button'; b.className = 'gcmpb'; b.textContent = '⇄ Compare'; b.title = 'Compare every option for this slot at your level';
          b.dataset.sl = sl; b.dataset.lvl = pl; b.dataset.cur = sa ? sa.textContent.trim() : worn; b.dataset.wear = worn; b.dataset.cid = sa ? sa.dataset.id : byName[worn] || '';
          if (sa) sa.after(b); else td[2].appendChild(b) }) }
      if (mode === 'mine') root.querySelectorAll('.boxes .it[data-gsl] > a.item').forEach(a => { if (a.parentElement.querySelector(':scope > .gcmpb')) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'gcmpb'; b.textContent = '⇄ Compare'; b.title = 'Compare every option for this slot'; const lv = a.nextElementSibling && a.nextElementSibling.classList.contains('lv') ? a.nextElementSibling : a; lv.after(b) });
      if (!root._cmpOn) { root._cmpOn = 1; let cEl = null, cT = 0;
        const QN = { POOR: 0, COMMON: 1, UNCOMMON: 2, RARE: 3, EPIC: 4 };
        const DGN = { hot: 'Hall of Thanes', dm: 'Deadmines', stocks: 'Stockade', bfd: 'Blackfathom Deeps', exc: 'Excavation Site', dal: 'City of Dalaran', gnome: 'Gnomeregan', smgy: 'SM Graveyard', smlib: 'SM Library', smarm: 'SM Armory', smcath: 'SM Cathedral', drown: 'Drowned City', wc: 'Wailing Caverns', sfk: 'Shadowfang Keep', rfk: 'Razorfen Kraul', rfd: 'Razorfen Downs', ulda: 'Uldaman' };
        const DGRX = [['Hall of Thanes', 'hot'], ['Deadmines', 'dm'], ['Stockade', 'stocks'], ['Blackfathom', 'bfd'], ['Excavation', 'exc'], ['Dalaran', 'dal'], ['Gnomeregan', 'gnome'], ['Graveyard', 'smgy'], ['Library', 'smlib'], ['Armory', 'smarm'], ['Cathedral', 'smcath'], ['Drowned City', 'drown'], ['Wailing Caverns', 'wc'], ['Shadowfang', 'sfk'], ['Razorfen Kraul', 'rfk'], ['Razorfen Downs', 'rfd'], ['Uldaman', 'ulda']];
        const DLV = { hot: [13, 18], dm: [15, 26], stocks: [22, 30], bfd: [22, 28], exc: [24, 28], dal: [28, 33], gnome: [29, 38], smgy: [28, 32], smlib: [33, 41], smarm: [32, 38], smcath: [35, 42], drown: [35, 40], wc: [15, 24], sfk: [20, 30], rfk: [29, 38], rfd: [37, 46], ulda: [41, 51] };
        for (const k in window.L60 || {}) { const x = window.L60[k]; DGN[k] = x[1]; DGRX.push([x[3], k]); DLV[k] = x[2] } // level 40-60 dungeons (lvl60.js)
        const dlink = (k, t) => `<a class="gdlink" data-dk="${k}" href="#">${esc(t)}</a>`;
        const linkify = txt => { let h = esc(txt);
          if (QGD) { if (!QGD._byName) { QGD._byName = {}; for (const [k, v] of Object.entries(QGD)) if (Array.isArray(v) && v[0] && !QGD._byName[v[0]]) QGD._byName[v[0]] = k }
            const m = /quests?:? ([^.(·,]+?)(?= \(| ·|,|\.|$)/i.exec(txt); const nm = m && m[1].trim(); const qid = nm && QGD._byName[nm];
            if (qid) { const e = esc(nm); const i = h.indexOf(e); if (i >= 0) return h.slice(0, i) + qref(qid, nm, true) + h.slice(i + e.length) } } for (const [n, k] of DGRX) { const i = h.indexOf(n); if (i >= 0) { h = h.slice(0, i) + dlink(k, n) + h.slice(i + n.length); break } } return h };
        const dgSrc = id => { const D = window.DGREF; if (!D || !id) return ''; id = +id; for (const d of D) for (const r of d.rows || []) { if (![r.e, r.h].some(v => Array.isArray(v) && v.includes(id))) continue; const t = String(d.t || '').trim(); return /^Quest: /.test(r.b) ? `${t} quest: ${r.b.slice(7)}` : `${t}: ${r.b}` } return '' };
        const short = n => n.length > 24 ? n.slice(0, 22) + '…' : n;
        const buildC = btn => { const X = root._cmp; if (!X || !X.A) return null; const it0 = btn.closest('.it') || btn.closest('tr'); const sl = btn.dataset.sl || (it0 && it0.dataset.gsl); if (!sl || !it0) return; const ca = it0.querySelector('.it > a.item') || it0.querySelector('a.item'); const curId = btn.dataset.cid || (ca && ca.dataset.id); const curName = btn.dataset.cur || (ca ? ca.textContent.trim() : ''); const wearName = btn.dataset.wear || '';
          const br = btn.closest('.bracket'); const m = br && /(\d+)/.exec((br.querySelector('h2') || {}).textContent || ''); const lvl = btn.dataset.lvl ? +btn.dataset.lvl : X.mode === 'mine' ? Math.max(X.pl, m ? +m[1] : 0) : m ? +m[1] : X.pl;
          const INFO = {};
          for (const c of Object.values(X.A.c)) { const [prof, learn, src, it, ven, ppid] = c; if (INFO[it.n]) continue; const gm = (window.GROUPCRAFT || []).find(g => g[0] === prof); const me = prof in X.mine; INFO[it.n] = { ty: me ? (src === 'P' ? 'mypat' : learn <= X.mine[prof] ? 'mycraft' : 'mycraftlater') : 'craft', pat: src === 'P', ven: src === 'V' ? (ven && ven[0]) || 1 : 0, prof, learn, ppid, maker: me ? 'you' : gm ? gm[1] : 'someone with ' + prof + ' ' + learn, html: `🔨 ${esc(prof)} ${learn} (${me ? 'you make it' : gm ? 'ask ' + esc(gm[1]) : 'ask a ' + esc(prof.toLowerCase()) + ' player or check the AH'}) · ${src === 'T' ? (trFor(X.A, prof, learn) ? 'trainer: ' + gcSpot(...trFor(X.A, prof, learn).slice(0, 7)) : 'taught by a trainer') : src === 'V' && ven && ven[1] && ven[1][0] ? 'pattern from ' + gcSpot(...ven[1][0].slice(0, 7)) + (ven[0] ? ' (' + gcMoney(ven[0]) + ')' : '') : 'pattern: ' + psFull(ppid)}` } }
          if (X.LOOTD && X.LOOTD.d) for (const [dk, bosses] of Object.entries(X.LOOTD.d)) { if (!DGN[dk]) continue; for (const bo of bosses) for (const iid of bo.loot || []) { const it = X.LOOTD.items[iid]; if (it && !INFO[it.n]) INFO[it.n] = { ty: 'dungeon', rare: !!bo.rare, dk, dlv: DLV[dk], boss: bo.n } } }
          const C = []; const seen = new Set(); const NOTE = (it0.innerText || ''); const add = (n, it, o) => { if (!it || seen.has(n)) return; if (INFO[n]) { const h = INFO[n].html && /^(Craft|You make|Make now|Source not listed|Leatherworking|Blacksmithing|Tailoring|Engineering)/.test(String(o.html).replace(/<[^>]+>/g, '')) ? INFO[n].html : o.html; o = Object.assign(o, INFO[n]); o.html = h; if (n === curName && /make (it )?now|you can make|you have the pattern/i.test(NOTE) && /craft/.test(o.ty + '') === false && o.ty === 'mypat') { o.ty = 'mycraft'; o.pat = false } } const r = X.pctOf(it, Math.max(lvl, it.rl || 0)); if (!r) return; seen.add(n); C.push(Object.assign({ n, it, pct: r.pct }, o)) };
          const SRC = window.SRCREF || {}, PL = window.PLREF || {};
          { const t = (X.G.I || {})[curId]; if (Array.isArray(t)) { const note = btn.dataset.wear !== undefined ? (curName === wearName ? 'You wear this now' : '') : (it0.innerText || '').split('\n').map(x => x.trim()).filter(Boolean)[1] || ''; const s = String(SRC[curId] || note).split(/(?<!Mr|Dr)\. /)[0]; add(t[0], untup(t, +(PL[curId] || t[7] || 0)), { q: t[1], ty: /quest/i.test(s) ? 'quest' : /craft|you make|make now/i.test(s) ? 'mycraft' : DGRX.some(d => s.includes(d[0])) ? 'dungeon' : 'other', html: linkify(s), rare: /rare boss|\(rare/i.test(s), dk: (DGRX.find(d => s.includes(d[0])) || [])[1], dlv: DLV[(DGRX.find(d => s.includes(d[0])) || [])[1]] }) } }
          { const qi = btn.dataset.qi; const it = qi && (X.A.qi[qi] || (window.QRI || {})[qi]); if (it && SLOTMAP[it.slot] === sl) { const QX = { POOR: 0, COMMON: 1, UNCOMMON: 2, RARE: 3, EPIC: 4 }; const q = typeof it.q === 'string' ? QX[it.q] : it.q; add(it.n, Object.assign({}, it, { q, rl: Math.min(+it.rl || 0, lvl) }), { q, ty: 'quest', html: '📜 Quest reward' + (btn.dataset.qn ? ': ' + esc(btn.dataset.qn) : '') }) } }
          if (wearName && wearName !== curName) { for (const [id, t] of Object.entries(X.G.I || {})) if (Array.isArray(t) && t[0] === wearName) { add(t[0], untup(t, +(PL[id] || t[7] || 0)), { q: t[1], ty: 'worn', html: 'You wear this now' + (INFO[t[0]] ? '<br>' + INFO[t[0]].html : '') }); break } }
          for (const [id, t] of Object.entries(X.G.I || {})) { if (!Array.isArray(t) || SLOTMAP[t[2]] !== sl) continue; const w = +(PL[id] || t[7] || 0); if (w > lvl || w < lvl - 12) continue; const s = String(SRC[id] || dgSrc(id) || '').split(/(?<!Mr|Dr)\. /)[0]; add(t[0], untup(t, w), { q: t[1], ty: /quest/i.test(s) ? 'quest' : /craft/i.test(s) ? 'craft' : DGRX.some(d => s.includes(d[0])) ? 'dungeon' : 'other', html: linkify(s || 'Source not listed'), rare: /rare boss|\(rare/i.test(s), dk: (DGRX.find(d => s.includes(d[0])) || [])[1], dlv: DLV[(DGRX.find(d => s.includes(d[0])) || [])[1]] }) }
          for (const [id, c] of Object.entries(X.A.c)) { const [prof, learn, src, it, ven, pid] = c; if (SLOTMAP[it.slot] !== sl || it.rl > lvl || it.rl < lvl - 12) continue; const gm = (window.GROUPCRAFT || []).find(g => g[0] === prof); const me = prof in X.mine; const who = me ? 'you make it' : gm ? 'ask ' + esc(gm[1]) : 'ask a crafter or check the AH';
            let how = ''; if (src === 'T') { const t = trFor(X.A, prof, learn); how = t ? 'trainer: ' + gcSpot(t[0], t[1], t[2], t[3], t[4], t[5], t[6]) : 'from a trainer' } else if (src === 'V' && ven && ven[1] && ven[1][0]) { const v = ven[1][0]; how = 'pattern from ' + gcSpot(v[0], v[1], v[2], v[3], v[4], v[5], v[6]) + (ven[0] ? ' (' + gcMoney(ven[0]) + ')' : '') } else how = 'pattern: ' + psFull(pid);
            add(it.n, it, { q: it.q, ty: me ? (learn <= X.mine[prof] ? 'mycraft' : 'mycraftlater') : 'craft', pat: src === 'P', ven: src === 'V' ? (ven && ven[0]) || 1 : 0, prof, learn, maker: me ? 'you' : gm ? gm[1] : 'someone with ' + prof + ' ' + learn, html: `🔨 ${esc(prof)} ${learn} (${who}) · ${how}` }) }
          for (const [id, qs] of Object.entries(X.A.q)) { const it = X.A.qi[id]; if (!it || SLOTMAP[it.slot] !== sl) continue; const q = qs.find(x => qok(x[0]) && (!x[4].length || x[4].includes(X.G.cls)) && x[3] <= lvl && x[2] >= lvl - 8 && x[2] <= lvl + 4); if (q) add(it.n, Object.assign({}, it, { rl: Math.max(it.rl || 0, q[3]) }), { q: it.q, ty: 'quest', ql: q[2], html: `📜 Quest: ${qref(q[0], q[1])} · recommended level ${q[2]}` }) }
          if (X.LOOTD && X.LOOTD.d) for (const [dk, bosses] of Object.entries(X.LOOTD.d)) { if (!DGN[dk]) continue; for (const bo of bosses) for (const iid of bo.loot || []) { const it = X.LOOTD.items[iid]; if (!it || SLOTMAP[it.slot] !== sl || (it.rl || 0) > lvl || (it.rl || 0) < lvl - 12) continue; add(it.n, it, { q: QN[it.q], ty: 'dungeon', rare: !!bo.rare, dk, dlv: (DLV[dk] || [0, 0]), boss: bo.n, html: `🏰 ${dlink(dk, DGN[dk])}: ${esc(bo.n)}${bo.rare ? ' (rare boss)' : ''}` }) } }
          // The item every % is measured against always shows here, wherever it comes from.
          { const bo = X.M && X.M.bestOf && X.M.bestOf(sl, lvl); if (bo && !seen.has(bo.t[0])) { const k = bo.k, id = k.replace(/^[gcq]/, ''); let o = { q: bo.t[1] || 2, ty: 'other', html: 'Source not listed' };
            if (k[0] === 'g') { const s0 = String(SRC[id] || dgSrc(id) || '').split(/(?<!Mr|Dr)\. /)[0]; o = { q: bo.t[1], ty: /quest/i.test(s0) ? 'quest' : /craft/i.test(s0) ? 'craft' : DGRX.some(d => s0.includes(d[0])) ? 'dungeon' : 'other', html: linkify(s0 || 'Source not listed'), dk: (DGRX.find(d => s0.includes(d[0])) || [])[1] }; o.dlv = DLV[o.dk] }
            else if (k[0] === 'q') { const q = (X.A.q[id] || [])[0]; if (q) o = { q: (X.A.qi[id] || {}).q ?? 2, ty: 'quest', ql: q[2], html: `📜 Quest: ${qref(q[0], q[1])} · recommended level ${q[2]}` } }
            else if (k[0] !== 'c' && X.LOOTD && X.LOOTD.d) { const li = X.LOOTD.items[id]; for (const [dk, bosses] of Object.entries(X.LOOTD.d)) for (const bb of bosses) if ((bb.loot || []).map(String).includes(id)) o = { q: li ? QN[li.q] : 2, ty: 'dungeon', rare: !!bb.rare, dk, dlv: DLV[dk] || [0, 0], boss: bb.n, html: `🏰 ${DGN[dk] ? dlink(dk, DGN[dk]) : esc(dk)}: ${esc(bb.n)}${bb.rare ? ' (rare boss)' : ''}` } }
            add(bo.t[0], untup(bo.t, bo.lv), o) } }
          C.sort((a, b) => b.pct - a.pct); return { X, C, it0, sl, lvl, curName, wearName, br, cEl0: 0 } };
        root._buildC = buildC;
        const show = btn => { const P = buildC(btn); if (!P) return; let { X, C, it0, sl, lvl, curName, wearName, br } = P; const ARMW = btn.dataset.wear !== undefined && wearName && C.some(c => c.n === wearName); const SUG = ARMW && curName !== wearName ? curName : ''; if (ARMW) curName = wearName;
          const ci = C.findIndex(c => c.n === curName); let top;
          if (ci < 0) top = C.slice(0, 6); else { const better = C.slice(0, ci); const keep = better.slice(0, 5); top = [...keep, C[ci], ...C.slice(ci + 1, ci + (keep.length >= 4 ? 2 : 4))] }
          if (SUG && !top.some(c => c.n === SUG)) { const sc = C.find(c => c.n === SUG); if (sc) { top.push(sc); top.sort((a, b) => b.pct - a.pct) } }
          if (!top.length) return;
          const how = c => c.ty === 'mypat' ? 'you can make it once you have the pattern (' + psShort(c.ppid) + ')' : c.ty === 'quest' ? 'a quest reward' : c.ty === 'mycraft' ? 'you can make it now' : c.ty === 'mycraftlater' ? `you can make it at ${esc(c.prof)} ${c.learn}` : c.ty === 'craft' ? `${esc(c.maker || 'someone with the profession')} can make it` : c.ty === 'dungeon' ? `${c.rare ? 'a rare boss in ' : 'drops in '}${DGN[c.dk] || 'a dungeon'}` : '';
          const cost = c => c.rare ? 'drops from a rare boss that isn\'t always there' : c.pat ? psWhy(c.ppid || c.pid) : c.ven ? `needs a pattern bought for ${gcMoney(c.ven) || 'gold'}` : c.ty === 'craft' ? `needs ${esc(c.maker || 'a crafter')} to make it` : c.ty === 'mycraftlater' ? `needs ${esc(c.prof)} ${c.learn} first` : c.ty === 'dungeon' ? `drops from ${c.boss ? esc(c.boss) : 'a boss'} in ${DGN[c.dk] || 'a dungeon'}${c.dlv && c.dlv[0] ? ' (' + c.dlv[0] + '–' + c.dlv[1] + ')' : ''}` : c.ty === 'quest' && c.ql > lvl ? `is from a level ${c.ql} quest` : '';
          const OTHER = new Set([...(br && /Ring|Trinket/.test(sl) ? [...br.querySelectorAll(`.it[data-gsl="${sl}"] > a.item`)].map(a => a.textContent.trim()) : !br && /Ring|Trinket/.test(sl) ? [...root.querySelectorAll(`.gcmpb[data-sl="${sl}"]`)].filter(x => x !== btn).map(x => x.dataset.wear || '') : [])].filter(n => n && n !== curName)); const CB = C.filter(x => !OTHER.has(x.n));
          const why = c => { const ix = CB.indexOf(c); const b = CB[0];
            if (ix === 0) { const e = c.ty === 'mypat' ? ', once you have the pattern (' + psShort(c.ppid) + ')' : c.ty === 'mycraft' ? ', and you can make it now' : c.ty === 'quest' ? ', and it\'s a quest reward' : c.ty === 'dungeon' && !c.rare ? `, from ${DGN[c.dk] || 'a dungeon'}` : ''; return (c.pct < 100 ? 'The best option the guide knows for this slot at this level' : OTHER.size ? 'Best stats after your other pick' : 'Best stats') + e + '.' }
            const gap = b.pct - c.pct; const bc = cost(b);
            if (gap <= 8 && bc) return `Almost as good: ${c.pct}% BIS, close to ${b.n} (${b.pct >= 100 ? 'BIS' : b.pct + '% BIS'}), but ${bc}. This one${how(c) ? ': ' + how(c) : ' is easier to get'}.`;
            if (bc && (b.rare || b.pat || b.ven || b.ty === 'craft' || b.ty === 'mycraftlater')) return `${c.pct}% BIS. ${b.n} is better (${b.pct >= 100 ? 'BIS' : b.pct + '% BIS'}) but ${bc}. This one is the easier upgrade${how(c) ? ': ' + how(c) : ''}. Grab ${b.n} if you get the chance.`;
            if (c.ty === 'dungeon' && b.ty === 'dungeon' && c.dlv && b.dlv && c.dlv[0] < b.dlv[0]) return `${c.pct}% BIS. ${b.n} is better (${b.pct >= 100 ? 'BIS' : b.pct + '% BIS'}) but drops in a harder dungeon (${DGN[b.dk]}, ${b.dlv[0]}–${b.dlv[1]}). This one drops in ${DGN[c.dk]} (${c.dlv[0]}–${c.dlv[1]}), where you are now.`;
            return bc ? `${c.pct}% BIS. ${b.n} is better (${b.pct >= 100 ? 'BIS' : b.pct + '% BIS'}) but ${bc}. This one: ${how(c)}.` : `${c.pct}% BIS. ${b.n} is better (${b.pct >= 100 ? 'BIS' : b.pct + '% BIS'}${how(b) ? ', ' + how(b) : ''}), so go for it. Until then, this one${how(c) ? ': ' + how(c) : ' works'}.` };
          if (!cEl) { cEl = document.createElement('div'); cEl.className = 'gccmp'; document.body.appendChild(cEl); cEl.addEventListener('mouseenter', () => clearTimeout(cT)); cEl.addEventListener('mouseleave', () => { cT = setTimeout(() => cEl.style.display = 'none', 300) });
            cEl.addEventListener('click', e => { const mp = e.target.closest('.gcmap'); if (mp) { cEl.style.display = 'none'; window.trainerMap(JSON.parse(mp.dataset.v)); return } const dl = e.target.closest('.gdlink'); if (dl) { e.preventDefault(); cEl.style.display = 'none'; try { localStorage.setItem('dgsel_' + (window.DGKEY || ''), dl.dataset.dk) } catch (x) { } const t = document.getElementById('t-dguide'); if (t) { t.click(); scrollTo({ top: 0, behavior: 'smooth' }) } } }) }
          cEl.innerHTML = `<div class="gcmh">${esc(sl)} options you can wear at level ${lvl} <span>best on the left · ${RI()} scored for how you play</span></div><div class="gcmr">` + top.map(c => `<div class="gcmc${c.n === curName ? ' cur' : ''}">${c.n === curName ? `<div class="gcme">${btn.dataset.wear !== undefined ? (c.n === wearName ? 'You wear' : 'Suggested') : 'Your pick'}</div>` : c.n === SUG ? `<div class="gcme oth">${btn.dataset.qi ? 'This quest reward' : btn.dataset.fromcmp ? 'Best you can get' : 'Suggested, from My plan'}</div>` : c.n === wearName ? '<div class="gcme oth">You wear</div>' : OTHER.has(c.n) ? `<div class="gcme oth">${br ? 'Your other pick' : 'In your other slot'}</div>` : ''}${wowTip(Object.assign({}, c.it, { n: c.n, q: c.q ?? c.it.q }))}<span class="gtag ${TC(c.pct)}">${c.pct >= 100 ? 'BIS' : c.pct + '% BIS'}</span>${(() => { const cc = top.find(x => x.n === curName); if (!cc || cc === c) return ''; const a = dpsNum(c.it), b = dpsNum(cc.it); if (!a || !b) return ''; const d = Math.round((a - b) * 10) / 10; return d ? ` <span class="wwtd ${d > 0 ? 'up' : 'dn'}">${d > 0 ? '+' : ''}${d} DPS</span>` : ' <span class="wwtd">same DPS</span>' })()}${c.n === curName ? `<div class="gcwhy">${esc(why(c))}</div>` : ''}<div class="gcsrc">${c.html}</div></div>`).join('') + '</div>';
          cEl.querySelectorAll('.gcmc .wwtn').forEach(nm => { const id = craftIdByName(nm.textContent.trim()); if (id) nm.innerHTML = `<a class="gccl" data-gcl="${id}" href="#" title="Open it in this guide">${nm.innerHTML}</a>` });
          cEl.style.display = 'block'; const r = btn.getBoundingClientRect(); const w = cEl.offsetWidth, h = cEl.offsetHeight;
          cEl.style.left = Math.max(8, Math.min(r.left - 40, innerWidth - w - 8)) + 'px'; cEl.style.top = (r.bottom + 8 + h < innerHeight ? r.bottom + 8 : Math.max(8, r.top - h - 8)) + 'px' };
        root.addEventListener('mouseover', e => { const b = e.target.closest('.gcmpb'); if (b && root.contains(b)) { clearTimeout(cT); show(b) } });
        root.addEventListener('mouseout', e => { if (e.target.closest('.gcmpb') && cEl) { clearTimeout(cT); cT = setTimeout(() => cEl.style.display = 'none', 350) } });
        root.addEventListener('click', e => { const b = e.target.closest('.gcmpb'); if (b && root.contains(b)) { e.preventDefault(); clearTimeout(cT); show(b) } });
      }
      // Armory gear score: "You have the best" must agree with Compare, which looks at every craft, quest and dungeon drop, not only the plan's picks.
      if (mode === 'arm' && root._buildC) { const tb = root.querySelector('table.gpt'); if (tb && !tb.dataset.gpfix) { tb.dataset.gpfix = 1; let dl = 0;
        tb.querySelectorAll('tbody tr').forEach(tr => { const ok = tr.querySelector('.gpok'), btn = tr.querySelector('.gcmpb'); if (!ok || !btn) return;
          const P = root._buildC(btn); if (!P || !P.C.length) return; const worn = P.C.find(c => c.n === P.wearName); if (!worn) return; let best = P.C[0];
          if (/Rings|Trinket/.test(btn.dataset.sl)) { const pair = [...tb.querySelectorAll(`.gcmpb[data-sl="${btn.dataset.sl}"]`)]; const wornAll = pair.map(x => x.dataset.wear); const taken = pair.filter(x => x !== btn && x.dataset.fromcmp).map(x => x.dataset.cur); const top2 = P.C.slice(0, 2).map(c => c.n); if (top2.includes(worn.n)) return; best = P.C.find(c => !wornAll.includes(c.n) && !taken.includes(c.n)); if (!best) return }
          if (best.n === worn.n || best.pct <= worn.pct) return;
          const td = tr.children[2]; const q = best.q != null ? best.q : 2; ok.outerHTML = `<span class="gcitem gq${q}">${esc(best.n)}</span><div class="gps">${best.html || ''}</div>`;
          btn.dataset.cur = best.n; btn.dataset.cid = ''; btn.dataset.fromcmp = 1; const p = Math.round(worn.pct / best.pct * 100); const m = tr.querySelector('.gpm'); if (m) { m.dataset.p = p; const bar = m.querySelector('div'); if (bar) { bar.style.width = p + '%'; bar.style.background = p >= 90 ? '#3e9a28' : p >= 60 ? '#d6a12a' : '#c2452f' } const sp = m.querySelector('span'); if (sp) sp.textContent = p + '%' } const we = (G.eq || []).find(e => e[1] && e[1][0] === worn.n); const es = we ? G.gsc(we[1], we[0]) || 0 : 0; if (es) dl += es * best.pct / worn.pct - es });
        if (dl) { const n = root.querySelector('.gpn'); const v0 = n ? +n.textContent.replace('%', '') : 0; const have = (G.eq || []).reduce((a, e) => a + (e[1] ? G.gsc(e[1], e[0]) || 0 : 0), 0);
          if (n && v0 && have) { const v = Math.round(have / (have * 100 / v0 + dl) * 100); n.textContent = v + '%'; const f = root.querySelector('.gpbar .wfill'); if (f) { f.dataset.w = v; f.style.width = v + '%' } } } } }
      if (!root._gc) { root._gc = 1;
        root.addEventListener('mouseover', e => { const t = e.target.closest('[data-gc],[data-gq],[data-gd]'); if (t && root.contains(t)) { clearTimeout(gcT); Promise.all([loadAlt(), loadLoot()]).then(([A2]) => gcShow(t, A2 || { c: {}, q: {}, qi: {}, tr: {} }, G, mine)) } });
        root.addEventListener('mouseout', e => { if (e.target.closest('[data-gc],[data-gq],[data-gd]')) { clearTimeout(gcT); gcT = setTimeout(() => { if (gcEl) gcEl.style.display = 'none' }, 300) } });
        root.addEventListener('click', e => { const t = e.target.closest('.cr[data-gc],.cr[data-gq],.cr[data-gd]'); if (t) { e.preventDefault(); Promise.all([loadAlt(), loadLoot()]).then(([A2]) => gcShow(t, A2 || { c: {}, q: {}, qi: {}, tr: {} }, G, mine)) } });
      }
      // My plan: under each crafting profession box, the gear you could make for yourself at your level that beats what you wear.
      const firstBox = mode === 'mine' && A && [...root.querySelectorAll('.box')].find(bx => { const h = bx.querySelector('h3'); return h && /^\W*Gear\b/.test(h.textContent.trim()) });
      if (mode === 'mine') root.querySelectorAll('.boxes').forEach(bs => { const g = [...bs.children].find(bx => { const h = bx.querySelector('h3'); return h && /^\W*Gear\b/.test(h.textContent.trim()) }); if (!g || g.classList.contains('gfull')) return; const n = bs.children.length - 1; if (n < 2) return; g.classList.add('gfull'); g.style.gridRow = 'span ' + n; bs.classList.add('gfl') });
      if (firstBox && !firstBox.dataset.gpx) { firstBox.dataset.gpx = 1; [firstBox].forEach(bx => {
        const profs = Object.keys(mine).filter(p => ['Blacksmithing','Leatherworking','Tailoring','Engineering'].includes(p));
        const eqPct = {}; (G.eq || []).forEach(([esl, t]) => { if (!t) return; const r = M(untup(t, t[7]), pl); if (r && r.pct != null && !r.alt) eqPct[esl] = Math.max(eqPct[esl] || 0, r.pct) });
        const planPct = {}; (bx.closest('.bracket') || bx).querySelectorAll('.it[data-gsl]').forEach(x => { planPct[x.dataset.gsl] = Math.max(planPct[x.dataset.gsl] || 0, +x.dataset.gpct || 0) });
        const sec = (bx.closest('.bracket') || bx).cloneNode(true); sec.querySelectorAll('.gp').forEach(x => x.remove()); const have = sec.textContent; const by = {};
        for (const [id, c] of Object.entries(A.c)) { const [prof, learn, src, it] = c; if (!profs.includes(prof) || it.rl > pl || it.rl < pl - 10 || learn > mine[prof] + 15 || have.includes(it.n)) continue; const sl = SLOTMAP[it.slot]; if (!sl) continue; const r = pctOf(it, pl); if (!r || r.pct < 60 || r.pct <= (eqPct[sl] || 0) || r.pct <= (planPct[sl] || 0)) continue; const k = sl + (src === 'P' ? '|p' : ''); if (!by[k] || r.pct > by[k].pct) by[k] = { id, prof, learn, src, it, pct: r.pct, pid: c[5] } }
        Object.keys(by).filter(k => k.endsWith('|p')).forEach(k => { const o = by[k.slice(0, -2)]; if (o && o.pct >= by[k].pct - 10) delete by[k] });
        const L = Object.values(by).sort((a, b) => (a.src === 'P') - (b.src === 'P') || (a.learn > mine[a.prof]) - (b.learn > mine[b.prof]) || b.pct - a.pct);
        if (L.length) { const d = document.createElement('div'); d.className = 'gpmk';
        d.innerHTML = `<div class="gpmkh">🔨 Gear you can make for yourself <span title="Crafts for level ${pl} that beat what you wear now, scored with this guide's gear score">(beats what you wear)</span></div>` + L.map(c => { const can = mine[c.prof] >= c.learn; const sl = SLOTMAP[c.it.slot]; return `<span class="it"><span class="sl">${esc(sl)}</span> <a class="gcitem gq${c.it.q || 2}" data-gc="${c.id}" data-gl="${pl}" href="https://www.wowhead.com/forever/item=${c.id}" target="_blank" rel="noopener">${esc(c.it.n)}</a> <span class="lv">Lv ${c.it.rl}</span><br><span class="src">${esc(c.prof)} ${c.learn}${can ? ' ✓' : ' (' + (c.learn - mine[c.prof]) + ' to go)'} · ${c.src === 'P' ? '<b>' + esc(psShort(c.pid)) + '</b>' : c.src === 'V' ? 'buy the pattern' : 'from your trainer'} · ${eqPct[sl] ? 'you wear ' + eqPct[sl] + '% BIS now' : 'fills an empty slot'}</span><span class="gp"><span class="gtag ${TC(c.pct)}">${RI()} ${c.pct >= 100 ? 'BIS' : c.pct + '% BIS'} at ${pl}</span></span></span>` }).join('');
        bx.appendChild(d); }

        // Quest gear that beats what you wear and isn't in this section yet
        const best = sl => Math.max(eqPct[sl] || 0, planPct[sl] || 0);
        const QB = {}; for (const [id, qs] of Object.entries(A.q)) { const it = A.qi[id]; const sl = it && SLOTMAP[it.slot]; if (!sl || have.includes(it.n)) continue; const q = qs.find(x => qok(x[0]) && (!x[4].length || x[4].includes(G.cls)) && x[3] <= pl && x[2] >= pl - 8 && x[2] <= pl + 4); if (!q) continue; const r = pctOf(Object.assign({}, it, { rl: Math.max(it.rl || 0, q[3]) }), pl); if (!r || r.pct < 60 || r.pct <= best(sl)) continue; if (!QB[sl] || r.pct > QB[sl].pct) QB[sl] = { id, q, it, pct: r.pct, sl } }
        const QL = Object.values(QB).sort((a, b) => b.pct - a.pct);
        if (QL.length) { const d = document.createElement('div'); d.className = 'gpmk';
          d.innerHTML = `<div class="gpmkh">📜 Quest gear <span>(beats what you wear; hover for where to pick up the quest)</span></div>` + QL.map(c => `<span class="it"><span class="sl">${esc(c.sl)}</span> <a class="gcitem gq${c.it.q || 2}" data-gq="${c.id}" data-gqq="${c.q[0]}" data-gl="${pl}" href="https://www.wowhead.com/forever/item=${c.id}" target="_blank" rel="noopener">${esc(c.it.n)}</a> <span class="lv">Lv ${Math.max(c.it.rl || 0, c.q[3])}</span><br><span class="src">Quest: ${qref(c.q[0], c.q[1], true)} · recommended level ${c.q[2]}, start level ${c.q[3]} · ${eqPct[c.sl] ? 'you wear ' + eqPct[c.sl] + '% BIS now' : 'fills an empty slot'}</span><span class="gp"><span class="gtag ${TC(c.pct)}">${RI()} ${c.pct >= 100 ? 'BIS' : c.pct + '% BIS'} at ${pl}</span></span></span>`).join('');
          bx.appendChild(d) }
        // Dungeon gear: drops from Alliance-side dungeons at your level that beat what you wear
        const DGN = {"hot": ["Hall of Thanes", [13, 18]], "dm": ["The Deadmines", [15, 26]], "stocks": ["The Stockade", [22, 30]], "bfd": ["Blackfathom Deeps", [22, 28]], "exc": ["Excavation Site: Wetlands", [24, 28]], "dal": ["City of Dalaran", [28, 33]], "gnome": ["Gnomeregan", [29, 38]], "smgy": ["Scarlet Monastery: Graveyard", [28, 32]], "smlib": ["Scarlet Monastery: Library", [33, 41]], "smarm": ["Scarlet Monastery: Armory", [32, 38]], "smcath": ["Scarlet Monastery: Cathedral", [35, 42]], "drown": ["The Drowned City", [35, 40]]}, QN = { POOR: 0, COMMON: 1, UNCOMMON: 2, RARE: 3, EPIC: 4 }; const DB = {}; if (window.L60) { DGN.rfd = ['Razorfen Downs', [37, 46]]; DGN.ulda = ['Uldaman', [41, 51]]; for (const k in window.L60) DGN[k] = [window.L60[k][0], window.L60[k][2]] }
        if (LOOTD && LOOTD.d) for (const [dk, bosses] of Object.entries(LOOTD.d)) { const dn = DGN[dk]; if (!dn || dn[1][0] > pl + 2 || dn[1][1] < pl) continue;
          for (const bo of bosses) for (const iid of bo.loot || []) { const it = LOOTD.items[iid]; const sl = it && SLOTMAP[it.slot]; if (!sl || (it.rl || 0) > pl + 2 || have.includes(it.n)) continue; const r = pctOf(it, Math.max(pl, it.rl || 0)); if (!r || r.pct < 60 || r.pct <= best(sl)) continue; if (!DB[sl] || r.pct > DB[sl].pct) DB[sl] = { id: iid, it, pct: r.pct, sl, dn, bo } } }
        const DL = Object.values(DB).sort((a, b) => b.pct - a.pct);
        if (DL.length) { const d = document.createElement('div'); d.className = 'gpmk';
          d.innerHTML = `<div class="gpmkh">⚔️ Dungeon gear <span>(drops at your level that beat what you wear)</span></div>` + DL.map(c => `<span class="it"><span class="sl">${esc(c.sl)}</span> <a class="gcitem gq${QN[c.it.q] ?? 2}" data-gd="${c.id}" href="https://www.wowhead.com/forever/item=${c.id}" target="_blank" rel="noopener">${esc(c.it.n)}</a> <span class="lv">Lv ${c.it.rl || '?'}</span><br><span class="src">${esc(c.dn[0])} (levels ${c.dn[1][0]}–${c.dn[1][1]}): ${esc(c.bo.n)}${c.bo.rare ? ' (rare, not always there)' : ''} · ${eqPct[c.sl] ? 'you wear ' + eqPct[c.sl] + '% BIS now' : 'fills an empty slot'}</span><span class="gp"><span class="gtag ${TC(c.pct)}">${RI()} ${c.pct >= 100 ? 'BIS' : c.pct + '% BIS'} at ${pl}</span></span></span>`).join('');
          bx.appendChild(d) }
        // Gear others in your group can make for you (their profession, not yours)
        const GC = (window.GROUPCRAFT || []).filter(g => !(g[0] in mine)); const ob = {};
        if (GC.length) for (const [id, c] of Object.entries(A.c)) { const [prof, learn, src, it] = c; const mk = GC.find(g => g[0] === prof); if (!mk || it.rl > pl || it.rl < pl - 10 || learn > mk[2] + 15 || have.includes(it.n)) continue; const sl = SLOTMAP[it.slot]; if (!sl) continue; const r = pctOf(it, pl); if (!r || r.pct < 60 || r.pct <= best(sl)) continue; const k = sl; if (!ob[k] || (src === 'P') < (ob[k].src === 'P') || ((src === 'P') === (ob[k].src === 'P') && r.pct > ob[k].pct)) ob[k] = { id, prof, learn, src, it, pct: r.pct, mk, pid: c[5] } }
        const OL = Object.values(ob).sort((a, b) => b.pct - a.pct);
        if (OL.length) { const d = document.createElement('div'); d.className = 'gpmk';
          d.innerHTML = `<div class="gpmkh">🤝 Gear others can make for you <span>(bring them the materials)</span></div>` + OL.map(c => { const can = c.mk[2] >= c.learn; const sl = SLOTMAP[c.it.slot]; return `<span class="it"><span class="sl">${esc(sl)}</span> <a class="gcitem gq${c.it.q || 2}" data-gc="${c.id}" data-gl="${pl}" href="https://www.wowhead.com/forever/item=${c.id}" target="_blank" rel="noopener">${esc(c.it.n)}</a> <span class="lv">Lv ${c.it.rl}</span><br><span class="src">Ask ${esc(c.mk[1])}: ${esc(c.prof)} ${c.learn}${can ? ' ✓' : ' (they are at ' + c.mk[2] + ')'} · ${c.src === 'P' ? 'only if they have the pattern (' + esc(psShort(c.pid)) + ')' : c.src === 'V' ? (can ? 'they buy the pattern from a vendor' : 'pattern from a vendor') : (can ? 'they can make it now' : 'trainer recipe')} · ${eqPct[sl] ? 'you wear ' + eqPct[sl] + '% BIS now' : 'fills an empty slot'}</span><span class="gp"><span class="gtag ${TC(c.pct)}">${RI()} ${c.pct >= 100 ? 'BIS' : c.pct + '% BIS'} at ${pl}</span></span></span>` }).join('');
          bx.appendChild(d) }
      }); }
      // My plan: later levels get their own "Gear you can make" list too, counting on your skill going up about 5 points a level.
      if (mode === 'mine' && A && firstBox && !firstBox.dataset.gpmk2) { firstBox.dataset.gpmk2 = 1;
        const profs = Object.keys(mine).filter(p => ['Blacksmithing','Leatherworking','Tailoring','Engineering'].includes(p));
        if (profs.length) { const own = {}; const addOwn = (sl, it) => { if (sl && it) (own[sl] = own[sl] || []).push(it) }; (G.eq || []).forEach(([esl, t]) => { if (t) addOwn(esl, untup(t, t[7])) });
          const baseAt = (sl, lv) => Math.max(0, ...(own[sl] || []).map(it => { const r = M(it, lv); return r && r.pct != null && !r.alt ? r.pct : 0 }));
          const shown = new Set([...root.querySelectorAll('.gpmk [data-gc]')].map(a => a.textContent.trim())); let prevL = pl;
          [...root.querySelectorAll('section.bracket')].forEach(br => { const h2 = br.querySelector('h2'); const bl = +((h2 && h2.textContent.match(/Level\s+(\d+)/)) || [])[1] || 0;
            br.querySelectorAll('.it[data-gsl]').forEach(x => { const a = x.querySelector('a.item[data-id]'); const t = a && G.I && G.I[a.dataset.id]; if (t) addOwn(x.dataset.gsl, untup(t, +(G.wl ? G.wl(a.dataset.id) : t[7]) || +t[7] || 0)) });
            if (!bl || bl <= pl) { prevL = Math.max(prevL, bl); return }
            const bx = [...br.querySelectorAll('.box')].find(b => { const h = b.querySelector('h3'); return h && /^\W*Gear\b/.test(h.textContent.trim()) }); if (!bx || bx.querySelector('.gpmk2')) return;
            const have = br.textContent; const by = {}; const proj = pr => Math.min(300, (mine[pr] || 0) + Math.max(0, bl - pl) * 5);
            for (const [id, c] of Object.entries(A.c)) { const [prof, learn, src, it] = c; if (!profs.includes(prof) || it.rl > bl || it.rl <= prevL - 2 || it.rl < bl - 8 || learn > proj(prof) || shown.has(it.n) || have.includes(it.n)) continue; const sl = SLOTMAP[it.slot]; if (!sl) continue; const r = pctOf(it, bl); if (!r || r.pct < 60 || r.pct <= baseAt(sl, bl)) continue; const k = sl + (src === 'P' ? '|p' : ''); if (!by[k] || r.pct > by[k].pct) by[k] = { id, prof, learn, src, it, pct: r.pct, pid: c[5], was: baseAt(sl, bl) } }
            Object.keys(by).filter(k => k.endsWith('|p')).forEach(k => { const o = by[k.slice(0, -2)]; if (o && o.pct >= by[k].pct - 10) delete by[k] });
            const L = Object.values(by).sort((a, b) => (a.src === 'P') - (b.src === 'P') || b.pct - a.pct); prevL = bl; if (!L.length) return;
            L.forEach(c => { shown.add(c.it.n); addOwn(SLOTMAP[c.it.slot], c.it) });
            const d = document.createElement('div'); d.className = 'gpmk gpmk2';
            d.innerHTML = `<div class="gpmkh">🔨 Gear you can make for yourself <span title="Crafts for level ${bl} that beat what you'd wear by then, counting on your skill going up about 5 points a level">(by level ${bl})</span></div>` + L.map(c => { const sl = SLOTMAP[c.it.slot]; const now = mine[c.prof] >= c.learn; return `<span class="it"><span class="sl">${esc(sl)}</span> <a class="gcitem gq${c.it.q || 2}" data-gc="${c.id}" data-gl="${bl}" href="https://www.wowhead.com/forever/item=${c.id}" target="_blank" rel="noopener">${esc(c.it.n)}</a> <span class="lv">Lv ${c.it.rl}</span><br><span class="src">${esc(c.prof)} ${c.learn}${now ? ' ✓ (you can learn it now)' : ' (you have ' + mine[c.prof] + ')'} · ${c.src === 'P' ? '<b>' + esc(psShort(c.pid)) + '</b>' : c.src === 'V' ? 'buy the pattern' : 'from your trainer'} · ${c.was ? 'your plan has ' + c.was + '% BIS here' : 'fills an empty slot'}</span><span class="gp"><span class="gtag ${TC(c.pct)}">${RI()} ${c.pct >= 100 ? 'BIS' : c.pct + '% BIS'} at ${bl}</span></span></span>` }).join('');
            bx.appendChild(d) }) } }
      // Merchant's Favor: give those items a gold tag instead of burying it in the text. The tag opens the Merchant's Favor tab.
      if (mode === 'mine' || mode === 'enh' || mode === 'dg') root.querySelectorAll('.it .src').forEach(sr => { if (sr.dataset.mf) return; sr.dataset.mf = 1; const h0 = sr.innerHTML; if (!/Merchant(?:'|&#39;|’)s Favor/.test(h0)) return;
        const V = ['Daniel Stitchsong', 'Stondry Darkhammer', 'Mivin Shadowweave', 'Fritz Fizzle']; const who = V.find(v => h0.includes(v)) || ''; const cost = (h0.match(/(\d+) Merchant/) || [])[1] || '';
        const parts = h0.split(/(\.\s+|\s+·\s+|;\s+)/); let cut = false; const keep = [];
        for (let i = 0; i < parts.length; i += 2) { const c = parts[i]; if (/Merchant(?:'|&#39;|’)s Favor/.test(c) && c.replace(/<[^>]+>/g, '').length < 140 && (who ? c.includes(who) || /^\s*(<b>)?pattern for Merchant/.test(c) : /^\s*(<b>)?pattern for Merchant/.test(c))) { cut = true; continue } keep.push(c, parts[i + 1] || '') }
        let h = keep.join('').replace(/(\.\s+|\s+·\s+|;\s+)$/, m => m.includes('.') ? '.' : ''); if (cut) sr.innerHTML = h;
        const it = sr.closest('.it'); let gp = it.querySelector(':scope > .gp'); if (!gp) { gp = document.createElement('span'); gp.className = 'gp'; it.appendChild(gp) }
        gp.insertAdjacentHTML('afterbegin', `<button type="button" class="gfav" title="Pattern costs Merchant's Favor${who ? ': ' + esc(who) + ', Three Corners (Redridge)' : ''}. Click to open the Merchant's Favor tab">🪙 ${cost ? cost + ' ' : ''}Merchant's Favor${who ? ' · Redridge' : ''}</button>`) });
      if (!root._gfav) { root._gfav = 1; root.addEventListener('click', e => { const b = e.target.closest('.gfav'); if (!b) return; e.preventDefault(); const t = document.getElementById('t-mf'); if (t) { t.click(); scrollTo({ top: 0 }) } }) }
      // My plan: weapons, shields and off-hands get their own box under Gear, split by where they come from
      if (mode === 'mine') root.querySelectorAll('section.bracket').forEach(br => { if (br.dataset.gpw) return; const bs = br.querySelector('.boxes'); if (!bs) return;
        const hb = re => [...bs.children].find(bx => { const h = bx.querySelector(':scope > h3'); return h && re.test(h.textContent.trim()) });
        const gear = hb(/^\W*Gear\b/); if (!gear) return; br.dataset.gpw = 1;
        const WB = [...bs.children].filter(bx => { const h = bx.querySelector(':scope > h3'); return h && /weapon|bow, gun/i.test(h.textContent) }); if (WB.length > 1) return; const own = WB[0] || null;
        const WS = ['Weapon', 'Shield', 'Off hand', 'Ranged'];
        const slOf = el => el.dataset.gsl || ((el.querySelector(':scope > .sl') || {}).textContent || '').trim();
        const isW = el => { const s = slOf(el); return WS.includes(s) || s === 'Off hand' };
        const catOf = el => { const t = ((el.querySelector(':scope > .src') || {}).textContent || '').trim();
          if (/^(You make|Make now|Make at|You have the pattern|Pattern:)|\(you make it\)|^(Leatherworking|Blacksmithing|Tailoring|Engineering) \d/i.test(t)) return 'craft';
          if (/\bquest\b/i.test(t)) return 'quest';
          if (/Deadmines|Stockade|Blackfathom|Excavation|Dalaran|Gnomeregan|Graveyard|Library|Armory|Cathedral|Drowned City|Wailing|Shadowfang|Razorfen|Uldaman|Hall of Thanes|Scarlet|Krol'dok|Farrak|Maraudon|Alcaz|Sunken Temple|Blackrock|Dire Maul|Blackmaw|Shaper's|Stratholme|Scholomance/i.test(t)) return 'dungeon';
          return 'other' };
        const G0 = { dungeon: [], quest: [], craft: [], group: [], other: [] };
        [...gear.querySelectorAll(':scope > .it')].filter(isW).forEach(el => G0[catOf(el)].push(el));
        gear.querySelectorAll(':scope > .gpmk').forEach(d => { const h = (d.querySelector('.gpmkh') || {}).textContent || ''; const k = /make for yourself/.test(h) ? 'craft' : /Quest gear/.test(h) ? 'quest' : /Dungeon gear/.test(h) ? 'dungeon' : /others can make/.test(h) ? 'group' : 'other';
          d.querySelectorAll(':scope > .it').forEach(el => { if (isW(el)) { el.classList.add('gwx'); G0[k].push(el) } }) });
        if (own) own.querySelectorAll(':scope > .it').forEach(el => G0[catOf(el)].push(el));
        const n = Object.values(G0).reduce((a, v) => a + v.length, 0); if (!n) return;
        const LBL = { dungeon: '⚔️ Dungeon drops', quest: '📜 Quest rewards', craft: '🔨 You make', group: '🤝 Your group makes', other: '🛒 Other sources' };
        let box = own; if (box) { box.querySelectorAll(':scope > .src').forEach(x => x.remove()); box.classList.add('gwpo') } else { box = document.createElement('div'); box.className = 'box gwpn'; box.innerHTML = '<h3>Weapons</h3>' }
        for (const k of Object.keys(LBL)) { if (!G0[k].length) continue; const g = document.createElement('div'); g.className = 'gwg'; g.innerHTML = `<div class="gpmkh">${LBL[k]}</div>`; G0[k].forEach(el => g.appendChild(el)); box.appendChild(g) }
        gear.querySelectorAll(':scope > .gpmk').forEach(d => { if (!d.querySelector(':scope > .it')) d.remove() });
        [gear].forEach(bx => { if (bx && !bx.querySelector('.it')) { if (!bx.querySelector(':scope > .src')) bx.insertAdjacentHTML('beforeend', '<span class="src">—</span>') } });
        if (own) return; bs.appendChild(box);
        if (gear.classList.contains('gfull')) { const k = bs.children.length - 2; if (k >= 2) gear.style.gridRow = 'span ' + k; else { gear.classList.remove('gfull'); gear.style.gridRow = '' } } });
    });
  };
  // Run it whenever the guide draws My plan, By level or By dungeon.
  const gpWatch = () => { const main = document.getElementById('main'); if (!main || main._gp) return; main._gp = 1; let t = 0;
    const run = () => { const sel = document.querySelector('[role=tab][aria-selected=true][id^="t-"]'); const k = sel && sel.id.slice(2); if (k === 'mine' || k === 'enh' || k === 'dg' || k === 'arm' || k === 'qst') window.gearPlus(main, k) };
    new MutationObserver(() => { clearTimeout(t); t = setTimeout(run, 60) }).observe(main, { childList: true, subtree: true }); run() };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', gpWatch); else setTimeout(gpWatch, 0);

  window.dungeonGuide = function (root, opt) {
    opt = opt || {}; addCss();
    const pl = +opt.level || 0, key = 'dgsel_' + (opt.key || 'x'); window.__dgLevel = pl;
    const cls = String(opt.cls || '').toLowerCase();
    const edit = /[?&]dgpins=1/.test(location.search);
    root.innerHTML = '<div class="dgg"><section class="ds"><p class="sub">Loading the dungeon guide…</p></section></div>';
    load().then(J => {
      if (!J) { root.innerHTML = '<div class="dgg"><section class="ds"><p class="sub">The dungeon guide did not load. Check your connection and reload the page.</p></section></div>'; return }
      const D = J.d.slice().sort((a, b) => a.lv[0] - b.lv[0] || a.lv[1] - b.lv[1]);
      const inR = d => pl && pl >= d.lv[0] - 2 && pl <= d.lv[1];
      let cur = store(key); if (!D.find(d => d.k === cur)) cur = (D.find(inR) || D.find(d => d.lv[0] >= pl) || D[0]).k;
      const g = document.createElement('div'); g.className = 'dgg'; root.innerHTML = ''; root.appendChild(g);
      const chipsHtml = []; const seenG = {};
      D.forEach(d => {
        if (d.grp) {
          if (seenG[d.grp]) return; seenG[d.grp] = 1;
          const W = D.filter(x => x.grp === d.grp); const lo = Math.min(...W.map(x => x.lv[0])), hi = Math.max(...W.map(x => x.lv[1]));
          chipsHtml.push(`<button type="button" role="tab" data-g="${esc(d.grp)}" data-k="${(W.find(inR) || W[0]).k}" class="${W.some(inR) ? 'in' : ''}">${esc(d.grp)}<small>${lo}–${hi} · ${W.length} wings</small></button>`); return
        }
        chipsHtml.push(`<button type="button" role="tab" data-k="${d.k}" class="${inR(d) ? 'in' : ''}">${esc(d.n)}<small>${d.lv[0]}–${d.lv[1]}</small>${d.forever ? '<span class="nw">NEW</span>' : ''}</button>`);
      });
      const pick = `<section class="ds"><h3>Dungeon guide</h3><p class="sub">Pick a dungeon. ${pl ? `Gold ones fit your level (${pl}).` : ''} Each one shows how to get there, the map with its bosses, and the quests to grab first.</p><div class="chips" role="tablist">${chipsHtml.join('')}</div></section><div class="dbody"></div>`;
      g.innerHTML = pick;
      const body = g.querySelector('.dbody');
      const sel = k => { cur = k; store(key, k); const dd = D.find(d => d.k === k); if (dd.grp) store(key + '_' + dd.grp, k); g.querySelectorAll('.chips button[role=tab]').forEach(b => { const on = b.dataset.g ? b.dataset.g === dd.grp : b.dataset.k === k; if (b.dataset.g && on) b.dataset.k = k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on) }); draw(dd) };
      g.querySelector('.chips').addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; if (b.dataset.g) { const w = store(key + '_' + b.dataset.g); sel(D.find(d => d.k === w && d.grp === b.dataset.g) ? w : b.dataset.k); return } sel(b.dataset.k) });

      const draw = d => {
        const e0 = d.entrance[0];
        const rng = inR(d) ? '<span class="tag in">Your level</span>' : pl && pl < d.lv[0] - 2 ? `<span class="tag out">${d.lv[0] - 2 - pl} level${d.lv[0] - 2 - pl > 1 ? 's' : ''} to go</span>` : '';
        const bosses = d.bosses.map((b, i) => Object.assign({ i: i + 1 }, b));
        const nrm = x => String(x).toLowerCase().replace(/[^a-z0-9]/g, '');
        if (d.fl && d.fl.length) bosses.forEach(b => { b.xy = null; d.fl.some((f, i) => { const k = Object.keys(f.pins).find(n => nrm(n) === nrm(b.n) || nrm(b.n).includes(nrm(n)) || nrm(n).includes(nrm(b.n))); if (k) { b.xy = [f.pins[k][0], f.pins[k][1], i + 1]; return true } return false }) });
        const pinned = bosses.filter(b => b.xy);
        const cq = d.quests.filter(q => !q.cls || q.cls === 'class' || q.cls.toLowerCase() === cls || !['warrior', 'paladin', 'hunter', 'rogue', 'priest', 'shaman', 'mage', 'warlock', 'druid'].includes(q.cls.toLowerCase()));
        const hid = d.quests.length - cq.length;
        const qrow = q => {
          const gv = q.giver || {};
          const where = gv.t === 'item' ? `Starts from <b>${esc(gv.n)}</b>, found inside the dungeon` : gv.t === 'obj' ? `Starts at <b>${esc(gv.n)}</b>${gv.zn ? ' in ' + esc(gv.zn) : ''}` : gv.n ? `Pick it up from <b>${esc(gv.n)}</b>${gv.zn ? ', ' + esc(gv.zn) : ''}${gv.p ? ' ' + gv.p[0] + ', ' + gv.p[1] : ''}` : 'Quest giver not known';
          const pinb = gv.p && gv.z ? `<button type="button" class="bt" data-gz="${gv.z}" data-gx="${gv.p[0]}" data-gy="${gv.p[1]}" data-gn="${esc(gv.n + ', ' + gv.zn + ' ' + gv.p[0] + ', ' + gv.p[1])}" title="Show on the map">📍 Map</button>` : '';
          const side = q.side === 'A' ? '' : q.side === 'both' ? '<span class="tag both">Both factions</span>' : '<span class="tag unsure">Not sure it is Alliance</span>';
          const ctag = q.cls && q.cls !== 'class' ? `<span class="tag cl">${esc(q.cls)} only</span>` : q.cls === 'class' ? '<span class="tag cl">Class quest</span>' : '';
          const name = q.json ? `<button type="button" class="qn" data-q="${q.id}">${esc(q.n)}</button>` : `<a href="${WH}quest=${q.id}" target="_blank" rel="noopener">${esc(q.n)}</a> <span class="tag out" title="Not in this site's quest list yet: opens Wowhead">Wowhead</span>`;
          const pre = q.pre && q.pre.length ? `<div class="gv">Do first: ${q.pre.map(p => esc(p.n || ('quest ' + p.id))).join(', ')}</div>` : '';
          return `<div class="q" data-qr="${q.id}"><span class="lv ${colour(q.l, pl)}" title="Quest level">${q.l || '?'}</span><div>${name}${side}${ctag}<div class="gv">${where}${pinb}${q.r ? ` · needs level ${q.r}` : ''}</div>${pre}</div></div>`;
        };
        const bef = cq.filter(q => q.before), ins = cq.filter(q => !q.before);
        const qhtml = !cq.length ? '<p class="sub">No quests found for this dungeon.</p>' :
          (bef.length ? `<h4 class="qh">Pick up before you go (${bef.length})</h4>${bef.map(qrow).join('')}` : '') +
          (ins.length ? `<h4 class="qh">Starts inside the dungeon (${ins.length})</h4>${ins.map(qrow).join('')}` : '');
        body.innerHTML = `<div class="dgg">
<section class="ds hd"><h3>${esc(d.grp || d.n)}${d.wn ? ': ' + esc(d.wn) : ''}${d.forever ? '<span class="tag new">New in WoW Forever</span>' : ''}</h3>${d.grp ? `<div class="chips wsel" style="margin:2px 0 8px"><b style="font-size:13px;align-self:center">Wing:</b>${D.filter(x => x.grp === d.grp).sort((a, b) => a.lv[0] - b.lv[0]).map(x => `<button type="button" data-w="${x.k}" class="${x.k === d.k ? 'on' : inR(x) ? 'in' : ''}">${esc(x.wn)}<small>${x.lv[0]}–${x.lv[1]}</small></button>`).join('')}</div>` : ''}
<p><b>Levels ${d.lv[0]}–${d.lv[1]}</b>${rng}</p>
${e0 ? `<p><b>Entrance:</b> ${esc(e0.zn)} ${e0.x}, ${e0.y} <button type="button" class="bt" data-ent="1">📍 Entrance map</button></p>` : ''}
<p><b>Getting there:</b> ${esc(d.how)}${d.route ? ' ' + esc(d.route) : ''}</p><div class="entbox"></div></section>
<div class="stabs" role="tablist"><button type="button" data-st="map">🗺️ Map and bosses</button><button type="button" data-st="loot">💰 Loot by boss</button><button type="button" data-st="qst">📜 Quests (${cq.length})</button></div>
<section class="ds sp" data-sp="map"><h3>Map and bosses</h3><div class="fl chips"></div><div class="mbox"><div class="nomap">Loading the map…</div></div>
${d.map === null ? '<div class="key" style="display:none">' : '<div class="key">'}<span><i></i>Main boss</span><span><i class="o"></i>Optional boss (rare, or off the main path)</span><span><i style="outline:2px dashed #7fd0ff;outline-offset:1px"></i>Moves around</span><span><i style="background:rgba(255,213,106,.25);border:2px dashed #b8860b"></i>Spawns in one of several spots (dashed ring)</span><span><i style="background:#2e7d32;border-color:#c8f7c5"></i>Entrance: where you zone in</span><span><b style="border:1px solid #c9a24a;background:#3a2c10;color:#ffd56a;border-radius:4px;padding:0 4px;font-size:11px">A</b> Stairs to another floor: the list above the map says where each one goes</span><span>Click a spot on the map to zoom in there. Hover a number for the boss fight tips.</span></div>${edit ? '<textarea class="pe" readonly placeholder="Pin editor: pick a boss in the list, then click the map."></textarea>' : ''}
${(d.walk || []).length ? `<h4 class="qh">The way through</h4><ol style="margin:4px 0 12px 20px">${d.walk.map(x => `<li style="margin:4px 0">${esc(x)}</li>`).join('')}</ol>` : ''}<p class="ro"><b>Numbers = run order.</b> ${d.forever ? 'This is the order early WoW Forever guides go through the dungeon (not confirmed in game yet).' : 'This is the order most dungeon guides go through it: start at 1 and work up. Gray ones are optional.'}</p><ol class="bl">${bosses.map(b => `<li data-b="${b.i}" class="${b.opt ? 'opt' : ''}"><span class="n">${b.i}</span><div><div class="bn">${b.id ? `<a href="${WH}npc=${b.id}" target="_blank" rel="noopener">${esc(b.n)}</a>` : esc(b.n)}${b.lv ? `<span class="lvl">level ${b.lv[0]}${b.lv[1] && b.lv[1] !== b.lv[0] ? '–' + b.lv[1] : ''}</span>` : ''}${b.opt ? '<span class="tag out">Optional</span>' : ''}${b.mv ? `<span class="tag wd">${{ w: 'Wanders', r: 'Rare', e: 'Event', s: 'Several spots' }[b.mv[0]]}</span>` : ''}${pinned.length && !b.xy ? '<span class="tag out" title="No fixed spot on the map">Not on map</span>' : ''}</div><div class="tp">${esc(b.tip)}</div>${b.mv ? `<div class="mv">${b.mv[0] === 'w' ? '↻ ' : ''}${esc(b.mv[1])}</div>` : ''}</div></li>`).join('')}</ol>
<p class="sub" style="margin-top:8px">${d.fl && d.fl.length ? `${esc(d.pinsrc || J.pinsrc || '')}. Spots use the game's own map coordinates.${d.fl.length > 1 ? ' Pick a floor above the map; the numbers on each button are the bosses on that floor.' : ''}` : pinned.length ? `${J.pinsrc ? esc(J.pinsrc) + '.' : ''} Spots are close, not exact.` : d.map || !d.forever ? ' Boss spots are not marked on the map yet.' : ''}</p></section>
<section class="ds sp" data-sp="loot"><h3>Loot by boss</h3><div class="lootb"><p class="sub">Loading the loot…</p></div></section>
<section class="ds sp" data-sp="qst"><h3>Quests for this dungeon</h3><p class="sub">Each line shows where you pick the quest up and its level. Grab the "before you go" ones first, so you finish them in one run. Tap 📍 Map to see the spot, or the quest name for the full details. ⛓ marks a quest chain: the list shows the quest you do inside the dungeon. Tap its name to see every step of the chain, starting from step 1.${hid ? ` ${hid} quest${hid > 1 ? 's' : ''} for other classes hidden.` : ''}</p>${qhtml}</section></div>`;

        const subKey = key + '_sub';
        const showSub = t => { body.querySelectorAll('.stabs button').forEach(b => b.classList.toggle('on', b.dataset.st === t)); body.querySelectorAll('.sp').forEach(x => x.classList.toggle('on', x.dataset.sp === t)); store(subKey, t); if (t === 'loot') lootTab(body.querySelector('.lootb'), d, J, opt.gear); if (t === 'map' && window.dispatchEvent) setTimeout(() => window.dispatchEvent(new Event('resize')), 0) };
        body.querySelector('.stabs').addEventListener('click', e => { const b = e.target.closest('[data-st]'); if (b) showSub(b.dataset.st) });
        showSub(['map', 'loot', 'qst'].includes(store(subKey)) ? store(subKey) : 'map');
        if (window.questChains) window.questChains().then(CH => { const seen = {}; body.querySelectorAll('.q[data-qr]').forEach(row => { const c = CH(row.dataset.qr); if (!c) return;
          const nm = row.querySelector('.qn'), f = c.fq;
          // Show the quest you actually do in the dungeon, and say it's part of a chain (tap it to see every step).
          if (c.pos > 1 && f) { const g = f.g; const from = g ? (g.t === 'item' ? `, which you get from the item <b>${esc(g.n)}</b>` : ` from <b>${esc(g.n)}</b>${g.zn ? ', ' + esc(g.zn) : ''}`) : '';
            const note = document.createElement('div'); note.className = 'gv chn'; note.innerHTML = `⛓ This is step ${c.pos} of a ${c.len}-step chain. It starts with <b>${esc(f.n)}</b>${from}. <b>Tap the quest name</b> to see every step and where to start.`;
            const gvd = row.querySelector('.gv'); if (gvd) gvd.after(note); else row.appendChild(note) }
          const t = document.createElement('span'); t.className = 'tag chq'; t.title = 'Part of a quest chain: tap the quest name to see every step'; t.textContent = c.pos > 1 ? `⛓ Chain quest: step ${c.pos} of ${c.len}` : `⛓ Chain quest: step 1 of ${c.len}`; (nm || row.querySelector('a')).after(t) }) }).catch(() => {});
        // entrance map
        const eb = body.querySelector('.entbox');
        const eBtn = body.querySelector('[data-ent]');
        if (eBtn) eBtn.addEventListener('click', () => { if (eb.innerHTML) { eb.innerHTML = ''; return } eb.innerHTML = zmap(e0.z, e0.x, e0.y, d.n + ' entrance: ' + e0.zn + ' ' + e0.x + ', ' + e0.y) + (d.entrance[1] ? `<p class="sub">There is a second entrance at ${esc(d.entrance[1].zn)} ${d.entrance[1].x}, ${d.entrance[1].y}.</p>` : '') });

        // instance map: base image, plus floors that exist
        const mbox = body.querySelector('.mbox'), fl = body.querySelector('.fl');
        const cands = d.fl && d.fl.length ? d.fl.map((f, i) => { const on = bosses.filter(b => b.xy && b.xy[2] === i + 1).map(b => b.i); return { f: i + 1, src: /^https?:/.test(f.src) ? f.src : BASE + f.src + '?v=' + DV, lab: f.lab + (d.fl.length > 1 && on.length ? ' · ' + on.join(', ') : ''), drawn: 1, ent: f.ent, go: f.go || [] } }) : d.map === null ? [] : [{ f: 0, src: MAP(d.map || d.z), lab: 'Map' }].concat([1, 2, 3, 4, 5, 6, 7, 8].map(n => ({ f: n, src: MAP((d.map || d.z) + '-' + n), lab: 'Level ' + n })));
        let floor = null, selB = null;
        const tipEl = document.createElement('div'); tipEl.className = 'dtip'; tipEl.style.display = 'none';
        const crop = d.fl && d.fl.length ? (d.fl[0].crop || [0, 0, 100, 100]) : (J.crops || {})[String(d.map || d.z)] || [0, 0, 100, 100];
        const tipFor = b => `<b>${b.i}. ${esc(b.n)}</b><br>${esc(b.tip)}${b.mv ? `<br><i>${esc(b.mv[1])}</i>` : ''}`;
        const placeTip = p => { const zw = mbox.querySelector('.zw'); if (!zw) return; const r = zw.getBoundingClientRect(), q = p.getBoundingClientRect(); const b = bosses[p.dataset.b - 1]; tipEl.innerHTML = tipFor(b); tipEl.style.left = (q.left + q.width / 2 - r.left + zw.scrollLeft) + 'px'; const top = q.top - r.top; tipEl.style.top = (top < 90 ? q.bottom - r.top : top) + zw.scrollTop + 'px'; tipEl.style.transform = top < 90 ? 'translate(-50%,10px)' : ''; tipEl.style.display = 'block' };
        const showMap = c => {
          floor = c.f;
          fl.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.f === c.f));
          const pins = bosses.filter(b => b.xy && (b.xy[2] || 0) === c.f);
          const [x0, y0, x1, y1] = crop, cw = x1 - x0, ch = y1 - y0;
          mbox.innerHTML = `${(c.go || []).length ? `<div class="gl"><span>Stairs on this floor:</span>${c.go.map((g, k) => `<button type="button" class="gli" data-go="${g[2]}" data-gk="${k}"><b>${'ABCDEFGH'[k]}</b> to ${esc(g[3])}</button>`).join('')}</div>` : ''}<div class="zw"><div class="zs"></div><div class="zl"><img src="${c.src}" alt="Map of ${esc(d.n)}">${(c.drawn ? c.ent || [] : c.f === 0 ? d.ent_xy || [] : []).map(e => `<span class="ent" style="left:${e[0]}%;top:${e[1]}%"><i></i><b>ENTRANCE</b></span>`).join('')}${(c.go || []).map((g, k) => `<button type="button" class="gol" data-go="${g[2]}" data-gk="${k}" style="left:${g[0]}%;top:${g[1]}%" aria-label="Stairs ${'ABCDEFGH'[k]}: to ${esc(g[3])}"><b>${'ABCDEFGH'[k]}</b></button>`).join('')}${pins.filter(b => b.area).map(b => `<span class="spa" style="left:${b.area[0]}%;top:${b.area[1]}%;width:${b.area[2] * 2}%;padding-top:${b.area[2] * 2}%"><em>${b.i}: one of ${b.area[3] || 'several'} spots</em></span>`).join('')}${pins.map(b => `<button type="button" class="bp${b.opt ? ' opt' : ''}${b.mv && b.mv[0] === 'w' ? ' wd' : ''}" data-b="${b.i}" style="left:${b.xy[0]}%;top:${b.xy[1]}%" aria-label="${b.i}. ${esc(b.n)}">${b.i}</button>`).join('')}</div><button type="button" class="zx" title="Close the big map">✕ Close</button><span class="zh">Click a spot to zoom in there</span></div>`;
          const zw = mbox.querySelector('.zw'), zs = zw.querySelector('.zs'), zl = zw.querySelector('.zl'), img = zl.querySelector('img'); zw.appendChild(tipEl); tipEl.style.display = 'none';
          let zf = null;
          const fit = () => {
            const W = img.naturalWidth || 772, Hh = img.naturalHeight || 515, ar = W * cw / (Hh * ch);
            const big = zw.classList.contains('big');
            const fw = Math.min(zw.parentElement.clientWidth, Math.max(260, window.innerHeight * 0.72) * ar);
            let w, vw, vh;
            if (big) { vw = window.innerWidth * 0.96; vh = window.innerHeight * 0.92; w = Math.max(Math.min(vw, vh * ar), fw * 2.6); zw.style.width = vw + 'px'; zw.style.height = vh + 'px' }
            else { w = fw; zw.style.width = w + 'px'; zw.style.height = (w / ar) + 'px' }
            const h = w / ar; zs.style.width = w + 'px'; zs.style.height = h + 'px';
            const lw = w * 100 / cw, lh = lw * Hh / W; zl.style.width = lw + 'px'; zl.style.transform = `translate(${-x0 / 100 * lw}px,${-y0 / 100 * lh}px)`;
            if (big && zf) { zw.scrollLeft = zf[0] * w - vw / 2; zw.scrollTop = zf[1] * h - vh / 2; zf = null }
            if (tipEl.style.display === 'block') { const p = zl.querySelector('.bp.hl'); p ? placeTip(p) : (tipEl.style.display = 'none') }
          };
          const setBig = (on, e) => { if (on && e) { const r = zw.getBoundingClientRect(); zf = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] } zw.classList.toggle('big', on); zw.querySelector('.zh').textContent = on ? 'Drag or scroll to move around · ✕ or Esc to close' : 'Click a spot to zoom in there'; tipEl.style.display = 'none'; if (!on) { zw.scrollLeft = 0; zw.scrollTop = 0 } fit() };
          let dragP = null, dragged = 0;
          zw.addEventListener('mousedown', e => { if (!zw.classList.contains('big') || e.target.closest('.bp,.zx')) return; dragP = [e.clientX, e.clientY]; dragged = 0; e.preventDefault() });
          window.addEventListener('mousemove', e => { if (!dragP) return; const dx = e.clientX - dragP[0], dy = e.clientY - dragP[1]; dragged += Math.abs(dx) + Math.abs(dy); zw.scrollLeft -= dx; zw.scrollTop -= dy; dragP = [e.clientX, e.clientY] });
          window.addEventListener('mouseup', () => { dragP = null });
          if (img.complete && img.naturalWidth) fit(); else img.addEventListener('load', fit);
          window.addEventListener('resize', () => { if (zw.isConnected) fit() });
          document.addEventListener('keydown', e => { if (e.key === 'Escape' && zw.classList.contains('big')) setBig(false) });
          const glist = mbox.querySelector('.gl');
          if (glist) { glist.addEventListener('click', e => { const b = e.target.closest('.gli'); if (!b) return; const tc = cands.find(x => x.f === +b.dataset.go); if (tc) showMap(tc) });
            glist.addEventListener('mouseover', e => { const b = e.target.closest('.gli'); zl.querySelectorAll('.gol').forEach(g => g.classList.toggle('hl', !!b && g.dataset.gk === b.dataset.gk)) });
            glist.addEventListener('mouseout', () => zl.querySelectorAll('.gol').forEach(g => g.classList.remove('hl'))) }
          zw.addEventListener('mouseover', e => { const p = e.target.closest('.bp'); if (p) { placeTip(p); return } const g = e.target.closest('.gol'); if (g) { const r = zw.getBoundingClientRect(), q = g.getBoundingClientRect(); const go = c.go[+g.dataset.gk]; tipEl.innerHTML = `<b>Stairs ${'ABCDEFGH'[+g.dataset.gk]}</b><br>Go to ${esc(go[3])}<br><i>Click to go there</i>`; tipEl.style.left = (q.left + q.width / 2 - r.left + zw.scrollLeft) + 'px'; const top = q.top - r.top; tipEl.style.top = (top < 90 ? q.bottom - r.top : top) + zw.scrollTop + 'px'; tipEl.style.transform = top < 90 ? 'translate(-50%,10px)' : ''; tipEl.style.display = 'block' } });
          zw.addEventListener('mouseout', e => { if (e.target.closest('.gol')) tipEl.style.display = 'none' });
          zw.addEventListener('mouseout', e => { const p = e.target.closest('.bp'); if (p && !p.classList.contains('hl')) tipEl.style.display = 'none' });
          zw.addEventListener('click', e => {
            if (e.target.closest('.zx')) { setBig(false); return }
            const gl = e.target.closest('.gol'); if (gl) { const tc = cands.find(x => x.f === +gl.dataset.go); if (tc) { showMap(tc); mbox.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) } return }
            if (dragged > 5) { dragged = 0; return }
            const p = e.target.closest('.bp');
            if (p && !edit) { hl(+p.dataset.b, true); placeTip(p); return }
            if (edit && selB) { const r = zl.getBoundingClientRect(); const x = Math.round((e.clientX - r.left) / r.width * 1000) / 10, y = Math.round((e.clientY - r.top) / r.height * 1000) / 10; selB.xy = c.f ? [x, y, c.f] : [x, y]; showMap(c); const ta = body.querySelector('.pe'); ta.value = JSON.stringify({ [d.k]: bosses.map(b => [b.n, b.xy]) }); return }
            if (!zw.classList.contains('big')) setBig(true, e);
          });
        };
        const hl = (i, scroll) => { body.querySelectorAll('ol.bl li').forEach(li => li.classList.toggle('on', +li.dataset.b === i)); body.querySelectorAll('.bp').forEach(p => p.classList.toggle('hl', +p.dataset.b === i)); if (scroll) { const li = body.querySelector(`ol.bl li[data-b="${i}"]`); li && li.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) } };
        body.querySelector('ol.bl').addEventListener('click', e => {
          if (e.target.closest('a')) return; const li = e.target.closest('li'); if (!li) return; const b = bosses[li.dataset.b - 1]; selB = b; hl(b.i);
          if (b.xy && (b.xy[2] || 0) !== floor) { const c = cands.find(c => c.f === (b.xy[2] || 0)); if (c) { showMap(c); hl(b.i) } }
          const p = body.querySelector(`.bp[data-b="${b.i}"]`); if (p) { tipEl.style.display = 'none'; mbox.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); p.classList.remove('fl'); void p.offsetWidth; p.classList.add('fl') }
        });
        const want = d.k;
        Promise.all(cands.map(c => probe(c.src))).then(ok => {
          if (cur !== want) return;
          const have = cands.filter((c, i) => ok[i]);
          if (!have.length) { mbox.innerHTML = `<div class="nomap">${d.forever ? (d.imap || []).length ? `We can't show the map of this new dungeon inside the guide yet. ${d.imap.map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener">Open the map with boss spots${d.imap.length > 1 ? ', part ' + (i + 1) : ''}</a>`).join(' · ')} (warcraftdb.com, new tab).` : 'Map and boss positions are not available yet for this new WoW Forever dungeon.' : 'The dungeon map did not load.'}<br>The boss list ${d.forever ? 'is' : 'still works and is'} in run order.</div>`; return }
          if (have.length > 1) { fl.innerHTML = have.map(c => `<button type="button" data-f="${c.f}">${c.lab}</button>`).join(''); fl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showMap(have.find(c => c.f === +b.dataset.f)) }) }
          const entF = have.find(c => c.ent && c.ent.length), first = bosses.find(b => b.xy); showMap(entF || (first && have.find(c => c.f === (first.xy[2] || 0))) || have[0]);
        });

      };
      // quests: inline details and giver map
      body.addEventListener('click', e => {
        const wb = e.target.closest('[data-w]'); if (wb) { sel(wb.dataset.w); return }
        const gz = e.target.closest('[data-gz]');
        if (gz) { const row = gz.closest('.q'); const nx = row.nextElementSibling; if (nx && nx.classList.contains('emap')) { nx.remove(); return } row.insertAdjacentHTML('afterend', zmap(gz.dataset.gz, +gz.dataset.gx, +gz.dataset.gy, gz.dataset.gn, true)); return }
        const zc = e.target.closest('.emx'); if (zc) { const em = zc.closest('.emap'); if (em) em.remove(); return }
        const a = e.target.closest('.qn[data-q]'); if (!a) return;
        const id = a.dataset.first || a.dataset.q, host = a.closest('.q'); const open = body.querySelector('.dqp'); const same = open && open.dataset.q === id; if (open) open.remove(); if (same) return;
        const box = document.createElement('div'); box.className = 'dqp'; box.dataset.q = id;
        box.innerHTML = '<div class="dqph"><b>Quest details</b><button type="button" class="bt">Close</button></div><div class="dqpb"></div>'; host.after(box);
        box.querySelector('.dqph button').addEventListener('click', () => box.remove());
        if (window.questTab) window.questTab(box.querySelector('.dqpb'), { cls: opt.cls, level: pl, key: 'dgq', single: id });
        else box.querySelector('.dqpb').innerHTML = `Quest details are still loading. <a href="${WH}quest=${id}" target="_blank" rel="noopener">Open on Wowhead</a>`;
        box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      sel(cur);
    });
  };
})();
