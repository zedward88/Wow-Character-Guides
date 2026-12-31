/* Quest Guide tab, shared by every character guide.
   Data: quests.json, built from QuestieDB (WoW Forever), https://github.com/Questie/QuestieDB (GPLv3).
   Usage: questTab(element, {cls:'Mage', level:24, key:'m'}) */
(function () {
  const BASE = 'https://zedward88.github.io/Wow-Character-Guides/';
  /* map zoom helper (mapzoom.js), loaded once from the same folder as this file */
  const MZBASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  const mzReady = cb => { if (window.MZ) return cb(); (window.MZQ = window.MZQ || []).push(cb); if (!document.getElementById('mz-js') && MZBASE) { const s = document.createElement('script'); s.id = 'mz-js'; s.src = MZBASE + 'mapzoom.js?v=2'; s.onload = () => (window.MZQ || []).splice(0).forEach(f => f()); document.head.appendChild(s) } };
  mzReady(() => { });
  const MAP = z => 'https://wow.zamimg.com/images/wow/classicplus/maps/enus/zoom/' + z + '.jpg';
  const WH = 'https://www.wowhead.com/forever/';
  let DATA = null, loading = null;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v) } catch (e) { return null } };

  const CSS = `.qsingle .bh,.qsingle .bar,.qsingle .list,.qsingle .qg>.note{display:none!important}.qsingle .cols{display:block!important}.qsingle .bracket{border:0;margin:0;padding:0;box-shadow:none}
.qg{display:grid;gap:14px}
.qg .bar{display:flex;flex-wrap:wrap;gap:10px;align-items:end}
.qg .fld{display:flex;flex-direction:column;gap:4px;position:relative}
.qg .fld select{font:inherit;padding:9px 10px;border:1px solid var(--line,#ccd);border-radius:10px;background:#fff;color:inherit;max-width:170px}
.qg .fld label{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--mute,#667)}
.qg input[type=text]{font:inherit;padding:8px 10px;border-radius:8px;border:1px solid var(--line,#ccd);min-width:230px;background:var(--panel,#fff);color:var(--ink,#123)}
.qg .dd{position:absolute;top:100%;left:0;right:0;z-index:20;max-height:280px;overflow:auto;background:var(--panel,#fff);border:1px solid var(--line,#ccd);border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.18);display:none}
.qg .dd button{display:flex;justify-content:space-between;width:100%;text-align:left;border:0;background:none;padding:7px 10px;font:inherit;color:inherit;cursor:pointer}
.qg .dd button:hover,.qg .dd button.on{background:rgba(74,163,255,.15)}
.qg .dd .n{opacity:.6;font-size:12px}
.qg .sub{display:flex;gap:6px;flex-wrap:wrap}
.qg .sub button{border:1px solid var(--line,#ccd);background:var(--panel,#fff);color:inherit;border-radius:999px;padding:6px 14px;font:inherit;font-weight:600;cursor:pointer}
.qg .sub button[aria-selected=true]{background:#173d73;color:#fff;border-color:#173d73}
.qg .cols{display:grid;grid-template-columns:minmax(190px,.75fr) minmax(0,1.6fr);gap:12px;align-items:start}
@media(max-width:600px){.qg .cols{grid-template-columns:1fr}.qg .list{max-height:260px!important}}
.qg .list{border:1px solid var(--line,#ccd);border-radius:12px;overflow:auto;max-height:calc(100vh - 40px);position:sticky;top:10px;background:var(--panel,#fff)}
.qg .list button{display:grid;grid-template-columns:34px 1fr;gap:8px;align-items:center;width:100%;text-align:left;border:0;border-bottom:1px solid var(--line,#e3e6ee);background:none;padding:8px 10px;font:inherit;color:inherit;cursor:pointer}
.qg .list button:hover{background:rgba(74,163,255,.08)}
.qg .list button.on{background:rgba(240,194,90,.22)}
.qg .lv{font-weight:800;text-align:center;border-radius:6px;padding:2px 0;font-size:13px}
.qg .c-red{color:#c0392b}.qg .c-org{color:#d35400}.qg .c-yel{color:#b7950b}.qg .c-grn{color:#1e8449}.qg .c-gry{color:#888}
.qg .xp{font-size:12px;opacity:.7;white-space:nowrap}
.qg .tagc{font-size:11px;font-weight:700;border-radius:4px;padding:1px 5px;background:rgba(192,139,255,.2);margin-left:6px}
.qg .det{border:1px solid var(--line,#ccd);border-radius:12px;background:var(--panel,#fff);padding:16px}
.qg .det h3{margin:0 0 4px;font-size:22px}
.qg .meta{display:flex;flex-wrap:wrap;gap:8px 16px;font-size:14px;margin-bottom:10px;opacity:.9}
.qg .sum{font-size:16px;margin:8px 0 12px;padding:10px 12px;border-left:4px solid #f0c25a;background:rgba(240,194,90,.1);border-radius:6px}
.qg .hu{margin:0 0 12px;padding:10px 12px;border-radius:8px;background:rgba(231,76,60,.08);border-left:4px solid #e67e22}.qg .hu ul{margin:4px 0 4px;padding-left:20px}.qg .hu li{margin:2px 0}.qg .hu a[data-go]{font-weight:700;cursor:pointer;text-decoration:underline}
.qg .steps{margin:0 0 12px;padding-left:20px}.qg .steps li{margin:4px 0}
.qg .map{position:relative;border-radius:10px;overflow:hidden;border:1px solid var(--line,#ccd);background:#222}
.qg .map img{display:block;width:100%;height:auto}.qg .map .zh{position:absolute;left:8px;bottom:8px;z-index:6;background:rgba(20,17,12,.85);color:#ffd56a;border:1px solid #c9a24a;font:600 12px/1.2 system-ui,sans-serif;padding:6px 9px;border-radius:7px;cursor:pointer}
.qg .map.big{position:fixed;z-index:9000;left:50%;top:50%;transform:translate(-50%,-50%);width:min(96vw,150vh);box-shadow:0 0 0 100vmax rgba(0,0,0,.7)}.qg .map.big .ic{width:24px;height:24px}.qg .map.big .ic.big{width:38px;height:38px}
.qg .ic{position:absolute;width:18px;height:18px;transform:translate(-50%,-50%);filter:drop-shadow(0 0 1.5px #000)}.qg .ic svg,.qg .li svg{width:100%;height:100%;display:block}
.qg .ic.big{width:30px;height:30px;z-index:3}
.qg .li{display:inline-block;width:18px;height:18px;vertical-align:-4px;margin-right:4px;filter:drop-shadow(0 0 1px #000)}
.qg .mtabs{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.qg .mtabs button{border:1px solid var(--line,#ccd);background:var(--panel,#fff);color:inherit;border-radius:8px;padding:5px 10px;font:inherit;font-size:13px;cursor:pointer}.qg .mtabs button.on{background:#173d73;color:#fff}
.qg .ex{font-size:13px;opacity:.85;display:block;margin-top:2px}
.qg .chainl{margin:0 0 12px;padding:10px 12px;border:2px solid #d4a20b;border-radius:10px;background:rgba(240,194,90,.10)}.qg .chb,.qg .chl{background:#fff1c9;color:#7a5200;border-radius:5px;padding:1px 7px;font-weight:700}.qg .chl{font-size:11.5px;margin-left:6px;white-space:nowrap}.qg .chainl h4{margin:0 0 6px;font-size:15px}.qg .chainl ol{margin:0;padding-left:22px}.qg .chainl li{margin:3px 0}.qg .chainl li.cur{font-weight:800;background:rgba(240,194,90,.25);border-radius:4px;padding:0 4px}.qg .chainl a{cursor:pointer;text-decoration:underline}
.qg .legend{display:flex;flex-wrap:wrap;gap:12px;font-size:13px;margin:8px 0}
.qg .legend i{display:inline-block;width:10px;height:10px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 2px #000;margin-right:5px;vertical-align:-1px}
.qg .chain{font-size:14px;margin-top:10px}
.qg .chain a{cursor:pointer;text-decoration:underline}
.qg .qh{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap}.qg .wh{display:inline-block;font-weight:700;font-size:14px;padding:6px 12px;border-radius:8px;background:#173d73;color:#fff;text-decoration:none;white-space:nowrap}.qg .wh:hover{background:#1d4f8f}
.qg .empty{padding:18px;opacity:.75}
.qg .note{font-size:13px;opacity:.8}
.qg .rwi{display:inline-block;margin:2px 12px 2px 0}.qg .rw{margin:0 0 12px;padding:10px 12px;border:1px solid var(--line,#ccd);border-radius:10px}.qg .rw h4{margin:0 0 6px;font-size:15px}.qg .rw .row{margin:3px 0}.qg .rw .rwl>b{display:block;margin-bottom:4px}.qg .rw .rwl .rwi{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:5px 0 5px 18px}.qg .rw .rwl .rwi a.it{margin:0}.qg .rw .gcmpb{font-size:11px}.qtt{position:fixed}.qtt .whtt .indent{padding-left:0}.qg .cg{color:#c9a227;font-weight:700}.qg .cs{color:#8a8a8a;font-weight:700}.qg .cc{color:#b0683a;font-weight:700}
.qtt{position:fixed;z-index:9999;max-width:300px;background:#0b1526;color:#eee;border:1px solid #6d7a99;border-radius:6px;padding:8px 10px;font-size:13px;line-height:1.35;pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,.5);display:none}`;
  const SVG = {
    start: '<svg viewBox="0 0 24 24"><path d="M10 2h4l-1 13h-2z" fill="#ffd200" stroke="#3a2a00" stroke-width="1.3"/><circle cx="12" cy="19.5" r="2.4" fill="#ffd200" stroke="#3a2a00" stroke-width="1.3"/></svg>',
    end: '<svg viewBox="0 0 24 24"><path d="M7 7.5a5 5 0 1 1 7.5 4.3c-1.5.9-1.9 1.6-1.9 3.2h-3c0-2.6.9-3.9 2.8-5a2 2 0 1 0-2.9-2.5z" fill="#ffd200" stroke="#3a2a00" stroke-width="1.2"/><circle cx="11.6" cy="19.6" r="2.2" fill="#ffd200" stroke="#3a2a00" stroke-width="1.2"/></svg>',
    kill: '<svg viewBox="0 0 24 24"><path d="M4 3l9 9-2 2L2 5V3z M20 3l-9 9 2 2 9-9V3z" fill="#e8e8e8" stroke="#222" stroke-width="1"/><path d="M6 15l3 3-3 3-2-1 1-2-2-1z M18 15l-3 3 3 3 2-1-1-2 2-1z" fill="#c0392b" stroke="#222" stroke-width="1"/></svg>',
    loot: '<svg viewBox="0 0 24 24"><path d="M8 6c0-2 2-3 4-3s4 1 4 3l-1 1H9z" fill="#c9a26b" stroke="#2b1a08" stroke-width="1"/><path d="M6 8h12l2 11c0 2-2 3-8 3s-8-1-8-3z" fill="#a8742f" stroke="#2b1a08" stroke-width="1.2"/><path d="M9 8l3 3 3-3" fill="none" stroke="#f0d08a" stroke-width="1.2"/></svg>',
    use: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="#5dade2" stroke="#0b2a40" stroke-width="1.2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3" stroke="#5dade2" stroke-width="2.4" stroke-linecap="round"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="#0b2a40" stroke-width=".6"/></svg>'
  };
  const KIND = { kill: 'kill', credit: 'kill', use: 'use', collect: 'loot' };
  const KLABEL = { kill: 'Kill', loot: 'Loot', use: 'Click / use' };

  let HOW = null;   // item id: one line on where a quest item comes from when no enemy or object is listed (levels 1-60 data)
  function load() {
    if (DATA) return Promise.resolve(DATA);
    if (!loading) loading = Promise.all([fetch(BASE + (window.QUESTS_JSON || 'quests.json')).then(r => r.json()), fetch(BASE + 'data/quest_rewards.json').then(r => r.ok ? r.json() : null).catch(() => null), fetch(BASE + 'data/dungeons.json').then(r => r.ok ? r.json() : []).catch(() => []), fetch(BASE + 'data/routes.json').then(r => r.ok ? r.json() : {}).catch(() => ({}))]).then(([d, rw, dg, rt]) => { d.rw = rw || { q: {}, items: {} }; d.dg = dg || []; d.routes = rt || {}; DATA = d; HOW = d.how || null; return d });
    return loading;
  }
  const QC = { POOR: '#9d9d9d', COMMON: '#e8e8e8', UNCOMMON: '#1eff00', RARE: '#0070dd', EPIC: '#a335ee', LEGENDARY: '#ff8000' };
  const QCL = { POOR: '#7a7a7a', COMMON: '#333', UNCOMMON: '#1a8a00', RARE: '#0062c4', EPIC: '#8a2bd1', LEGENDARY: '#d96c00' };
  const coins = v => { if (!v) return ''; const g = Math.floor(v / 10000), s = Math.floor(v / 100) % 100, c = v % 100; return [g ? `<span class="cg">${g}g</span>` : '', s ? `<span class="cs">${s}s</span>` : '', c ? `<span class="cc">${c}c</span>` : ''].filter(Boolean).join(' ') };
  let TT = null;
  const itemTip = it => `<div style="color:${QC[it.q] || '#fff'};font-weight:700">${esc(it.n)}</div>${it.bind ? `<div>${esc(it.bind)}</div>` : ''}${it.slot || it.type ? `<div style="display:flex;justify-content:space-between;gap:16px"><span>${esc(it.slot || '')}</span><span>${esc(it.type || '')}</span></div>` : ''}${it.dmg ? `<div style="display:flex;justify-content:space-between;gap:16px"><span>${esc(it.dmg)}</span><span>${esc(it.spd || '')}</span></div><div>${esc(it.dps || '')}</div>` : ''}${it.armor ? `<div>${esc(it.armor)}</div>` : ''}${(it.stats || []).map(s => `<div>${esc(s)}</div>`).join('')}${it.req ? `<div>${esc(it.req)}</div>` : ''}${(it.spells || []).map(s => `<div style="color:#1eff00">${esc(s)}</div>`).join('')}${it.desc ? `<div style="color:#ffd100">"${esc(it.desc)}"</div>` : ''}<div style="opacity:.6;margin-top:4px;font-size:11px">Click for Wowhead</div>`;
  function colour(ql, pl) {
    if (!pl) return 'c-yel';
    const d = ql - pl;
    if (d >= 5) return 'c-red'; if (d >= 3) return 'c-org'; if (d >= -2) return 'c-yel';
    const grey = pl <= 5 ? 0 : pl <= 39 ? pl - Math.floor(pl / 10) - 5 : pl - Math.floor(pl / 5) - 1;
    return ql > grey ? 'c-grn' : 'c-gry';
  }
  function verb(o) {
    if (o.do === 'kill') return 'Kill ' + (o.txt || o.n);
    if (o.do === 'credit') return o.txt || ('Complete: ' + o.n);
    if (o.do === 'use') return (o.txt || 'Use ' + o.n);
    if (o.do === 'collect') {
      const f = (o.from || []).map(x => x.n).filter((v, i, a) => a.indexOf(v) === i);
      if (!f.length && HOW) return 'Collect ' + o.n + ' (' + (HOW[o.id] || 'no source listed yet') + ')';
      return 'Collect ' + o.n + (f.length ? ' (from ' + f.slice(0, 4).join(', ') + (f.length > 4 ? ', …' : '') + ')' : '');
    }
    return o.n;
  }
  function loc(w, zones) {
    if (!w) return '';
    const p = w.p && w.p[0];
    const z = w.z && zones[w.z];
    return esc(w.n) + (z || p ? ' <span class="note">(' + [z, p ? p[0].toFixed(0) + ', ' + p[1].toFixed(0) : ''].filter(Boolean).join(' ') + ')</span>' : '');
  }


  // Chain info for other tabs (the dungeon guide): resolves to id => {first, pos, len} or null.
  // Items as WoW Forever shows them: icon, rarity colour, game tooltip (Wowhead's Forever data). Shared with My zone (zone.js).
  // Each item is looked up once and kept in this browser.
  if (!window.whItem) { const WHK = 'whi_forever_v1'; let C = {}; try { C = JSON.parse(localStorage.getItem(WHK) || '{}') } catch (x) { }
    const T = {}; const ICO = (ic, sz) => `https://wow.zamimg.com/images/wow/icons/${sz || 'medium'}/${ic}.jpg`;
    const QN = { POOR: 0, COMMON: 1, UNCOMMON: 2, RARE: 3, EPIC: 4, LEGENDARY: 5 };
    const get = id => T[id] || (T[id] = fetch('https://nether.wowhead.com/forever/tooltip/item/' + id).then(r => r.ok ? r.json() : null).then(j => { if (j && j.name) { C[id] = [+j.quality || 0, String(j.icon || ''), j.name]; try { localStorage.setItem(WHK, JSON.stringify(C)) } catch (x) { } } return j }).catch(() => null));
    const e = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const link = (id, it, cls) => { const w = C[id]; const q = w ? w[0] : it ? (QN[it.q] ?? (typeof it.q === 'number' ? it.q : 1)) : 1; const n = w ? w[2] : it ? it.n : 'Item ' + id; const ic = w ? w[1] : '';
      return `<a class="it wchip wq${q}${w ? '' : ' wpend'}${cls ? ' ' + cls : ''}" data-it="${id}" href="https://www.wowhead.com/forever/item=${id}" target="_blank" rel="noopener"><span class="wic"${ic ? ` style="background-image:url(${ICO(e(ic))})"` : ''}></span><span class="wn">${e(n)}</span></a>` };
    const fill = root => root.querySelectorAll('a.wchip.wpend').forEach(a => { a.classList.remove('wpend'); const id = a.dataset.it; get(id).then(() => { const w = C[id]; if (!w) return; a.className = a.className.replace(/\bwq\d\b/, 'wq' + w[0]); const ic = a.querySelector('.wic'); if (ic && w[1]) ic.style.backgroundImage = `url(${ICO(w[1])})`; const nm = a.querySelector('.wn'); if (nm) nm.textContent = w[2] }) });
    const clean = h => String(h).replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '').replace(/<a\b[^>]*>/gi, '<span>').replace(/<\/a>/gi, '</span>');
    // Show the game tooltip in TT for link a; fallback(q) gives the stored tooltip while Wowhead answers.
    const hover = (TT, a, fallback) => { const id = a.dataset.it; const w = C[id]; const head = w && w[1] ? `<span class="tic" style="background-image:url(${ICO(e(w[1]), 'large')})"></span>` : ''; TT.classList.add('wtt');
      const f = fallback && fallback(w ? Object.keys(QN).find(k => QN[k] === w[0]) : null); if (f) { TT.innerHTML = head + f; TT.style.display = 'block' }
      get(id).then(j => { if (!j || !j.tooltip || !a.matches(':hover')) return; TT.innerHTML = head + `<div class="whtt">${clean(j.tooltip)}</div>`; TT.style.display = 'block' }) };
    const st = document.createElement('style'); st.textContent = "a.wchip{display:inline-flex;align-items:center;gap:6px;background:#15171d;border:1px solid #3b404c;border-radius:6px;padding:2px 9px 2px 2px;margin:2px 8px 2px 0;font-weight:700;text-decoration:none;vertical-align:middle;line-height:1.3}a.wchip:hover{border-color:#8a8f9c}a.wchip .wic{width:24px;height:24px;border-radius:4px;background:#2a2d35 center/cover no-repeat;border:1px solid currentColor;flex:none}a.wchip.sm{padding:1px 7px 1px 1px;font-size:.95em}a.wchip.sm .wic{width:18px;height:18px}.wq0{color:#9d9d9d}.wq1{color:#ffffff}.wq2{color:#1eff00}.wq3{color:#0070dd}.wq4{color:#a335ee}.wq5{color:#ff8000}a.wchip.wq3 .wn{color:#3a9bff}.wtt{min-width:240px;max-width:320px}.wtt .tic{float:left;width:40px;height:40px;margin:-2px 8px 4px -2px;border-radius:5px;border:1px solid #6d7a99;background:#222 center/cover}.wtt .whtt table{border-collapse:collapse;width:100%;margin:0;background:none}.wtt .whtt *{border:0!important;background:none;box-shadow:none}.wtt .whtt td,.wtt .whtt th{padding:0;vertical-align:top;text-align:left;font-weight:400;line-height:1.35}.wtt .whtt th{text-align:right;padding-left:18px;white-space:nowrap}.wtt .whtt .q0{color:#9d9d9d}.wtt .whtt .q1{color:#fff}.wtt .whtt .q2{color:#1eff00}.wtt .whtt .q3{color:#0070dd}.wtt .whtt .q4{color:#a335ee}.wtt .whtt .q5{color:#ff8000}.wtt .whtt .q{color:#ffd100}.wtt .whtt b{font-weight:700}"; document.head.appendChild(st);
    window.whItem = { cache: C, get, link, fill, hover, QN } }
  window.questChains = () => load().then(D => { const Q = D.q, ids = Object.keys(Q); return i => {
    i = String(i); if (!Q[i]) return null;
    const first = x => { let c = String(x), g = 0; while (g++ < 20) { const p = (Q[c].pre || []).map(String).find(y => Q[y]); if (!p) break; c = p } return c };
    const nextOf = x => { const q = Q[x]; if (q.next && Q[q.next]) return String(q.next); return ids.find(y => (Q[y].pre || []).map(String).includes(String(x))) || null };
    const out = [first(i)]; let g = 0; while (g++ < 20) { const n = nextOf(out[out.length - 1]); if (!n || out.includes(n)) break; out.push(n) }
    if (!out.includes(i) || out.length < 2) return null; const f = Q[out[0]], gq = (f.s || [])[0] || {}; return { first: out[0], pos: out.indexOf(i) + 1, len: out.length, ids: out, fq: { n: f.n, l: f.l, r: f.r, g: gq.n ? { n: gq.n, t: gq.t, z: gq.z, zn: D.zones[gq.z] || '', p: gq.p && gq.p[0] } : null } } } });

  window.questTab = function (root, opt) {
    opt = opt || {};
    const K = 'q' + (opt.key || '');
    if (!document.getElementById('qg-css')) { const s = document.createElement('style'); s.id = 'qg-css'; s.textContent = CSS; document.head.appendChild(s) }
    const WHI = window.whItem.cache, whGet = window.whItem.get, wfill = () => window.whItem.fill(root);
    if (!root._wmo) { root._wmo = new MutationObserver(() => { clearTimeout(root._wt); root._wt = setTimeout(wfill, 30) }); root._wmo.observe(root, { childList: true, subtree: true }) }
    root.innerHTML = '<div class="empty">Loading quests…</div>';
    load().then(D => {
      const Z = D.zones, Q = D.q;
      const ids = Object.keys(Q);
      const NAMES = {}; ids.forEach(i => { const n = Q[i].n; if (n && n.length > 6) (NAMES[n] = NAMES[n] || []).push(i) });
      const NAMEL = Object.keys(NAMES).sort((a, b) => b.length - a.length);
      const RW = D.rw.q, RI = D.rw.items;
      const QN = { POOR: 0, COMMON: 1, UNCOMMON: 2, RARE: 3, EPIC: 4, LEGENDARY: 5 };
      const ilink = id => window.whItem.link(id, RI[id]);
      window.QRI = RI;
      const cmpB = (id, qi) => { const it = RI[id]; const sl = it && window.gpSlot ? window.gpSlot(it.slot) : ''; if (!sl) return ''; const G = window.GEARCTX || {}; const worn = (G.eq || []).find(e => e[0] === sl && e[1]); const w = WHI[id]; const lv = Math.max(+pl || 0, +(Q[qi] && Q[qi].l) || 0);
        return `<button type="button" class="gcmpb" data-sl="${esc(sl)}" data-qi="${id}" data-qn="${esc(Q[qi] ? Q[qi].n : '')}" data-cur="${esc(w ? w[2] : it.n)}" data-wear="${worn ? esc(worn[1][0]) : ''}" data-lvl="${lv}" title="Compare with what you wear and every other option for this slot">⇄ Compare</button>` };
      const rewards = i => { const r = RW[i]; if (!r) return ''; const rows = [];
        const gt = id => window.gearTag && RI[id] && RI[id].slot && RI[id].slot !== 'Non-equippable' ? window.gearTag(RI[id]) : '';
        if (r.items && r.items.length) rows.push(`<div class="row rwl"><b>You get:</b>${r.items.map(id => `<span class="rwi it">${ilink(id)}${cmpB(id, i)}${gt(id)}</span>`).join('')}</div>`);
        if (r.choice && r.choice.length) rows.push(`<div class="row rwl"><b>Choose one:</b>${r.choice.map(id => `<span class="rwi it">${ilink(id)}${cmpB(id, i)}${gt(id)}</span>`).join('')}</div>`);
        if (r.money) rows.push(`<div class="row"><b>Money:</b> ${coins(r.money)}</div>`);
        if (r.rep && r.rep.length) rows.push(`<div class="row"><b>Reputation:</b> ${r.rep.map(x => esc(x[0]) + ' +' + x[1]).join(', ')}</div>`);
        return rows.length ? `<div class="rw"><h4>Rewards</h4>${rows.join('')}</div>` : '' };
      const linkQ = (t, q) => { const used = []; for (const n of NAMEL) { if (n === q.n) continue; const e = esc(n); if (t.includes(e) && !used.some(u => u.includes(e))) { const id = NAMES[n].find(x => Q[x].z == q.z) || NAMES[n][0]; t = t.replace(e, `<a data-go="${id}" title="Open this quest">${e}</a>`); used.push(e) } } return t };
      const pl = opt.level || 0;
      let mode = store(K + 'mode') || 'zone';
      let zone = '';
      let band = window.L60 ? store(K + 'band') || 'near' : 'near'; // level range on the 1-60 guides: near, all, or '10-19'
      let sel = store(K + 'sel') || '';
      let search = '';
      // zones with counts
      const zc = {}; ids.forEach(i => { const q = Q[i]; if (!q.cat && q.z) zc[q.z] = (zc[q.z] || 0) + 1 });
      const zlist = Object.keys(zc).filter(z => Z[z]).sort((a, b) => Z[a].localeCompare(Z[b]));
      const classQ = ids.filter(i => Q[i].cat === opt.cls);
      const profQ = ids.filter(i => Q[i].cat && !['Warrior', 'Warlock', 'Paladin', 'Mage', 'Rogue', 'Hunter', 'Priest', 'Druid', 'Shaman'].includes(Q[i].cat));

      function rows() {
        let r;
        const s = search.trim().toLowerCase();
        if (s) r = ids.filter(i => (Q[i].n || '').toLowerCase().includes(s) && (!Q[i].cat || Q[i].cat === opt.cls || profQ.includes(i)));
        else if (mode === 'class') r = classQ;
        else if (mode === 'prof') r = profQ;
        else if (zone) r = ids.filter(i => Q[i].z == zone && !Q[i].cat);
        else if (band !== 'near') { const [a, b] = band === 'all' ? [0, 99] : band.split('-').map(Number); r = ids.filter(i => !Q[i].cat && (Q[i].l || 0) >= a && (Q[i].l || 0) <= b) }
        else r = ids.filter(i => !Q[i].cat && (!pl || (Q[i].l >= pl - 2 && Q[i].l <= pl + 3)));
        return r.sort((a, b) => Q[a].l - Q[b].l || (Q[a].n || '').localeCompare(Q[b].n || ''));
      }
      function draw() {
        store(K + 'mode', mode); store(K + 'zone', zone);
        const r = rows();
        if (!r.includes(sel)) sel = r[0] || '';
        store(K + 'sel', sel);
        const listHTML = r.length ? r.map(i => {
          const q = Q[i];
          return `<button data-q="${i}" class="${i === sel ? 'on' : ''}"><span class="lv ${colour(q.l, pl)}">${q.l}</span><span>${qname(i)}${(search || mode !== 'zone' || !zone) && q.z && Z[q.z] ? ' <span class="note">· ' + esc(Z[q.z]) + '</span>' : ''}${q.cat ? '<span class="tagc">' + esc(q.cat) + '</span>' : ''}${(c => c.length > 1 ? '<span class="chl" title="Part of a quest chain">⛓ ' + (c.indexOf(String(i)) + 1) + '/' + c.length + '</span>' : '')(chainOf(i))}${((RW[i] && RW[i].xp) || q.xp) ? '<span class="xp"> · ' + ((RW[i] && RW[i].xp) || q.xp).toLocaleString() + ' XP</span>' : ''}</span></button>`
        }).join('') : `<div class="empty">${mode === 'class' && !search ? (opt.cls === 'Shaman' ? 'Alliance Shaman class quests are not in the quest database yet. Check with your class trainer, or search Wowhead.' : 'No ' + esc(opt.cls) + ' class quests in levels ' + (window.L60 ? '1–60' : '10–40') + '.') : 'No quests match.'}</div>`;
        root.querySelector('.list').innerHTML = listHTML;
        root.querySelector('.det').innerHTML = detail(sel);
        root.querySelectorAll('.sub button').forEach(b => b.setAttribute('aria-selected', b.dataset.m === mode && !search));
        root.querySelector('#qzone').value = mode === 'zone' ? (Z[zone] || '') : '';
      }
      let mz = null;
      function chainOf(i) {
        const first = x => { let c = String(x), g = 0; while (g++ < 20) { const p = (Q[c].pre || []).map(String).find(y => Q[y]); if (!p) break; c = p } return c };
        const nextOf = x => { const q = Q[x]; if (q.next && Q[q.next]) return String(q.next); return ids.find(y => (Q[y].pre || []).map(String).includes(String(x))) || null };
        const out = [first(i)]; let g = 0;
        while (g++ < 20) { const n = nextOf(out[out.length - 1]); if (!n || out.includes(n)) break; out.push(n) }
        return out.includes(String(i)) ? out : [String(i)];
      }
      const PART = {};
      const partOf = i => { if (i in PART) return PART[i]; const n = Q[i].n; if (!NAMES[n] || NAMES[n].length < 2) return (PART[i] = 0); const c = chainOf(i).filter(x => Q[x].n === n); return (PART[i] = c.length > 1 ? c.indexOf(String(i)) + 1 : 0) };
      const qname = i => esc(Q[i].n) + (partOf(i) ? ` <span class="note">(part ${partOf(i)})</span>` : '');
      function detail(i) {
        const q = Q[i];
        if (!q) return '<div class="empty">Pick a quest on the left.</div>';
        const zn = z => Z[z] || 'another zone';
        // "Getting there" line for a zone other than where the quest is picked up
        const home = (q.s[0] && q.s[0].z) || q.z;
        const route = z => { const R = (DATA && DATA.routes) || {}; return z && home && z != home && R[z] ? `<span class="ex">Getting there: ${esc(R[z])}</span>` : '' };
        const at = w => w && w.p && w.p.length ? ' at ' + w.p[0][0].toFixed(0) + ', ' + w.p[0][1].toFixed(0) : '';
        // markers per zone
        const M = {}; const add = (z, m) => { if (!z) return; (M[z] = M[z] || []).push(m) };
        const st = q.s.find(w => w.p && w.p.length), en = q.e.find(w => w.p && w.p.length);
        if (st) add(st.z, { k: 'start', n: st.n, p: [st.p[0]], big: 1 });
        if (en) add(en.z, { k: 'end', n: en.n, p: [en.p[0]], big: 1 });
        const objZones = [];
        const steps = [];
        if (q.s.length) {
          const w = q.s[0];
          if (w.t === 'item') steps.push(`<b>Start:</b> this quest starts from an item, <b>${esc(w.n)}</b>. Right-click it in your bags.`);
          else steps.push(`<span class="li">${SVG.start}</span><b>Start here:</b> talk to <b>${esc(w.n)}</b> in ${esc(zn(w.z))}${at(w)}.<span class="ex">Click <b>1. Pick up</b> above the map: the yellow ! marks the spot.</span>`);
        }
        q.o.forEach(o => {
          const k = KIND[o.do] || 'use';
          const DGL = (DATA && DATA.dg) || [];
          const inDun = w => DGL.find(d => d.id == w.z || (d.alt || []).includes(+w.z));
          const raw = o.do === 'collect' ? (o.from || []) : [o];
          const srcs = raw.filter(w => w.p && w.p.length).concat(raw.filter(w => !(w.p && w.p.length) && inDun(w)).map(w => { const d = inDun(w); const l = d.loc[0]; return { n: w.n + ' (inside ' + d.n + ': this is the entrance)', z: l[0], p: [[l[1], l[2]]], dun: d.n } }));
          srcs.forEach(w => { add(w.z, { k, n: w.n, p: w.p }); if (!objZones.includes(w.z)) objZones.push(w.z) });
          const zs = [...new Set(srcs.map(w => w.z))].map(zn);
          const DUNG = /Caverns|Deadmines|Stockade|Blackfathom|Gnomeregan|Razorfen|Scarlet|Uldaman|Shadowfang|Hall of Thanes|Excavation Site|City of Dalaran|Drowned City|Maraudon|Zul'Farrak|Sunken Temple|Blackrock|Dire Maul|Scholomance|Stratholme/;
          const where = zs.length ? ` <span class="ex">Click <b>Objectives</b> above the map: they're the ${KLABEL[k].toLowerCase()} icons in ${esc(zs.join(' and '))}.</span>` : (q.z && Z[q.z] && DUNG.test(Z[q.z]) ? ` <span class="ex">They're inside the ${esc(Z[q.z])} dungeon, so they aren't on the zone map.</span>` : '');
          if (o.do === 'collect') {
            const f = [...new Set((o.from || []).map(x => x.n))];
            const fq = (o.from || []).filter(x => x.t === 'qst'), fv = (o.from || []).filter(x => x.t === 'vendor');
            const dn = [...new Set(srcs.filter(x => x.dun).map(x => x.dun))];
            if (fq.length) steps.push(`<span class="li">${SVG.loot}</span><b>Collect:</b> ${esc(o.n)}. You get it as the reward from another quest: ${fq.map(x => `<b>${esc(x.qn)}</b>, from <b>${esc(x.n)}</b> in ${esc(zn(x.z))}${at(x)}`).join(', or ')}. <b>Pick that quest up first</b>: what you need for it won't drop or can't be looted without it.${where}`);
            else if (fv.length) steps.push(`<span class="li">${SVG.loot}</span><b>Collect:</b> ${esc(o.n)}. Buy it from a vendor: ${fv.slice(0, 3).map(x => `<b>${esc(x.n)}</b> in ${esc(zn(x.z))}${at(x)}`).join(', ')}${fv.length > 3 ? ' and others' : ''}.${where}`);
            else steps.push(`<span class="li">${SVG.loot}</span><b>Collect:</b> ${esc(o.n)}${f.length ? ', from ' + esc(f.slice(0, 5).join(', ')) + (f.length > 5 ? ' and more' : '') : HOW && !dn.length ? '. ' + esc(HOW[o.id] || 'No source listed yet') : ''}${dn.length ? ' inside ' + esc(dn.join(' and ')) : ''}.${where}`);
          } else if (o.do === 'kill' || o.do === 'credit') steps.push(`<span class="li">${SVG.kill}</span><b>Kill:</b> ${esc(o.txt || o.n)}.${where}`);
          else steps.push(`<span class="li">${SVG.use}</span><b>Do:</b> ${esc(o.txt || 'Use ' + o.n)}.${where}`);
        });
        { let seen = false; for (let n = 0; n < steps.length; n++) { if (steps[n].includes('dungeon, so they aren')) { if (seen) steps[n] = steps[n].replace(/ <span class="ex">They're inside the [^<]*<\/span>/, ''); seen = true } } }
        if (q.trig) steps.push(`<b>Do:</b> ${esc(q.trig)}.`);
        if (q.e.length) {
          const w = q.e[0];
          const other = st && w.z && w.z != st.z;
          steps.push(`<span class="li">${SVG.end}</span><b>Hand in:</b> to <b>${esc(w.n)}</b> in ${esc(zn(w.z))}${at(w)}.<span class="ex">${other ? `That's in a different zone. Click <b>Hand in</b> above the map to see where.` : 'Click <b>Hand in</b> above the map: the yellow ? marks the spot.'}</span>${other ? route(w.z) : ''}`);
        }
        // three map views: pick up, objectives, hand in
        const views = [];
        if (st) views.push({ l: '1. Pick up', z: st.z, f: 'start' });
        objZones.forEach((z, x) => views.push({ l: '2. Objectives' + (objZones.length > 1 ? ' (' + zn(z) + ')' : ''), z, f: 'obj' }));
        if (en) views.push({ l: (views.some(v => v.f === 'obj') ? '3' : '2') + '. Hand in', z: en.z, f: 'end' });
        if (mz == null || !views[mz]) mz = 0;
        const v = views[mz];
        const focus = m => !v ? true : v.f === 'obj' ? !['start', 'end'].includes(m.k) : m.k === v.f;
        const icons = v ? (M[v.z] || []).map(m => m.p.map(p => `<span class="ic${m.big ? ' big' : ''}" style="left:${p[0]}%;top:${p[1]}%;opacity:${focus(m) ? 1 : .35}" title="${esc((m.k === 'start' ? 'Pick up: ' : m.k === 'end' ? 'Hand in: ' : '') + m.n)}">${SVG[m.k]}</span>`).join('')).join('') : '';
        const cap = v ? (v.f === 'start' ? `Pick up from <b>${esc(st.n)}</b> (yellow !), ${esc(zn(v.z))}.` : v.f === 'end' ? `Hand in to <b>${esc(en.n)}</b> (yellow ?), ${esc(zn(v.z))}.` : `Where to go in ${esc(zn(v.z))}: the icons show the mobs and objects you need.`) + route(v.z) : '';
        const chain = chainOf(i);
        return `<div class="qh"><h3>${qname(i)}</h3><a class="wh" href="${WH}quest=${i}" target="_blank" rel="noopener">Open on Wowhead (comments) →</a></div>
<div class="meta"><span>Quest level <b class="${colour(q.l, pl)}">${q.l}</b></span><span>Pick up from level <b>${q.r || q.l}</b></span>${(RW[i] && RW[i].xp) || q.xp ? `<span><b>${((RW[i] && RW[i].xp) || q.xp).toLocaleString()}</b> XP</span>` : ''}${q.z && Z[q.z] ? `<span>${esc(Z[q.z])}</span>` : ''}${q.cat ? `<span>${esc(q.cat)} quest</span>` : ''}${chain.length > 1 ? `<span class="chb">⛓ Chain quest: step ${chain.indexOf(String(i)) + 1} of ${chain.length}</span>` : ''}${q.rep ? '<span>Repeatable</span>' : ''}</div>
${chain.length > 1 ? `<div class="chainl"><h4>⛓ Quest chain: this is step ${chain.indexOf(String(i)) + 1} of ${chain.length}</h4><p class="note" style="margin:0 0 6px">Do these in order. Click any step to open it.</p><ol>${chain.map(x => `<li class="${x === String(i) ? 'cur' : ''}">${x === String(i) ? qname(x) + ' ◀ you are here' : `<a data-go="${x}">${qname(x)}</a>`} <span class="note">level ${Q[x].l}${Q[x].z && Z[Q[x].z] && Q[x].z != q.z ? ', ' + esc(Z[Q[x].z]) : ''}</span></li>`).join('')}</ol></div>` : ''}
${q.txt ? `<div class="sum">${esc(q.txt)}</div>` : ''}
${rewards(i)}
${q.tip && q.tip.length ? `<div class="hu"><b>Heads up</b><ul>${q.tip.map(t => `<li>${linkQ(esc(t), q)}</li>`).join('')}</ul><span class="note">From ${q.tsrc ? `<a href="${q.tsrc[1]}" target="_blank" rel="noopener">${esc(q.tsrc[0])}</a>` : `<a href="https://warcraft.wiki.gg/wiki/${encodeURIComponent((q.n || '').replace(/ /g, '_'))}" target="_blank" rel="noopener">Warcraft Wiki</a> (CC BY-SA)`}</span></div>` : ''}
<ol class="steps">${steps.map(x => `<li>${x}</li>`).join('')}</ol>
${v ? `<div class="mtabs">${views.map((x, n) => `<button data-mz="${n}" class="${n === mz ? 'on' : ''}">${esc(x.l)}</button>`).join('')}</div><p class="note" style="margin:4px 0">${cap}</p><div class="map" data-zoom="" data-zoomkeep=".zh"><img src="${MAP(v.z)}" alt="Map of ${esc(zn(v.z))}" loading="lazy">${icons}<button type="button" class="zh">⛶ Bigger</button></div>
<div class="legend"><span><span class="li">${SVG.start}</span>Start</span><span><span class="li">${SVG.end}</span>Hand in</span><span><span class="li">${SVG.kill}</span>Kill</span><span><span class="li">${SVG.loot}</span>Loot</span><span><span class="li">${SVG.use}</span>Click or use</span></div>` : ''}
`;
      }

      root.innerHTML = `<section class="bracket"><div class="bh"><h2>Quests</h2><p>Alliance quests for levels ${window.L60 ? '1–60. Type a quest name, or pick a zone to see every quest there. With no zone picked, choose a level range: it starts on quests near your level' : '10–40. Type a quest name, or pick a zone. With no zone picked, you see quests near your level in every zone'}. Click a quest to see what to do and where. Level colors work like in game: ${pl ? 'based on your level ' + pl + '.' : 'yellow is your level.'}</p></div>
<div class="qg">
 <div class="bar">
  <div class="fld"><label for="qfind">Find a quest</label><input type="text" id="qfind" placeholder="Type a quest name…" autocomplete="off"></div>
  <div class="fld"><label for="qzone">Zone (optional)</label><input type="text" id="qzone" placeholder="All zones near your level" autocomplete="off"><div class="dd" id="qzdd"></div></div>
  ${window.L60 ? `<div class="fld"><label for="qband">Level</label><select id="qband">${[['near', 'Near my level'], ['all', 'All levels, 1–60'], ['1-9', '1–9'], ['10-19', '10–19'], ['20-29', '20–29'], ['30-39', '30–39'], ['40-49', '40–49'], ['50-60', '50–60']].map(o => `<option value="${o[0]}"${o[0] === band ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></div>` : ''}
  <div class="sub" role="tablist"><button data-m="zone">By zone</button><button data-m="class">${esc(opt.cls || 'Class')} quests</button><button data-m="prof">Profession quests</button></div>
 </div>
 <div class="cols"><div class="list"></div><div class="det"></div></div>
 <p class="note">Quest data from QuestieDB, the open database behind the Questie add-on. Heads-up tips from Warcraft Wiki (CC BY-SA) and players' guides.${opt.cls === 'Shaman' ? ' Shaman class quests from the Blizzard API and Warcraft Tavern.' : ''} Maps from Wowhead.</p>
</div></section>`;
      const zi = root.querySelector('#qzone'), dd = root.querySelector('#qzdd'), fi = root.querySelector('#qfind');
      function showDD() {
        const s = zi.value.trim().toLowerCase();
        const m = zlist.filter(z => !s || Z[z].toLowerCase().includes(s));
        dd.innerHTML = (s ? '' : '<button data-z=""><span>All zones near your level</span><span class="n"></span></button>') + m.map(z => `<button data-z="${z}"><span>${esc(Z[z])}</span><span class="n">${zc[z]}</span></button>`).join('') || '<div class="empty">No zone</div>';
        dd.style.display = 'block';
      }
      zi.addEventListener('focus', () => { zi.value = ''; zi.placeholder = zone ? 'Pick a zone (was ' + (Z[zone] || '') + ')' : 'All zones near your level'; showDD() });
      zi.addEventListener('input', showDD);
      zi.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = dd.querySelector('button'); if (b) b.click() } if (e.key === 'Escape') dd.style.display = 'none' });
      zi.addEventListener('blur', () => setTimeout(() => { dd.style.display = 'none'; zi.placeholder = 'All zones near your level'; if (mode === 'zone') zi.value = Z[zone] || '' }, 150));
      dd.addEventListener('mousedown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); zone = b.dataset.z; mode = 'zone'; search = ''; fi.value = ''; sel = ''; dd.style.display = 'none'; zi.blur(); draw() });
      const openQ = id => { if (!Q[id]) return; search = Q[id].n || ''; fi.value = search; sel = String(id); mz = null; draw(); root.scrollIntoView({ behavior: 'smooth', block: 'start' }) };
      if (opt.single) { root.classList.add('qsingle'); search = Q[opt.single] ? Q[opt.single].n : ''; fi.value = search; sel = String(opt.single); mz = null; draw() }
      else { window.questOpen = openQ; if (window.__qOpen) { const id = window.__qOpen; window.__qOpen = null; setTimeout(() => openQ(id), 0) } }
      fi.addEventListener('input', () => { search = fi.value; sel = ''; draw() });
      const bs = root.querySelector('#qband'); if (bs) bs.addEventListener('change', () => { band = bs.value; store(K + 'band', band); zone = ''; zi.value = ''; mode = 'zone'; search = ''; fi.value = ''; sel = ''; draw() });
      root.querySelector('.sub').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.m; search = ''; fi.value = ''; sel = ''; draw() });
      root.querySelector('.list').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sel = b.dataset.q; mz = null; draw(); if (innerWidth < 600) root.querySelector('.det').scrollIntoView({ behavior: 'smooth' }) });
      root.querySelector('.det').addEventListener('click', e => { const zb = e.target.closest('.map .zh'); if (zb) { const mp = zb.closest('.map'); mp.classList.toggle('big'); zb.textContent = mp.classList.contains('big') ? '✕ Smaller' : '⛶ Bigger'; return } const m = e.target.closest('[data-mz]'); if (m) { mz = +m.dataset.mz; root.querySelector('.det').innerHTML = detail(sel); return } const a = e.target.closest('[data-go]'); if (!a) return; const g = a.dataset.go, q = Q[g]; if (q.cat) { mode = q.cat === opt.cls ? 'class' : 'prof' } else { mode = 'zone'; zone = String(q.z) } search = ''; fi.value = ''; sel = g; mz = null; draw() });
      if (!TT) { TT = document.createElement('div'); TT.className = 'qtt'; document.body.appendChild(TT) }
      root.addEventListener('mouseover', e => { const a = e.target.closest('[data-it]'); if (!a) return; const id = a.dataset.it; window.whItem.hover(TT, a, q => RI[id] ? itemTip(Object.assign({}, RI[id], q ? { q } : {})) : '') });
      root.addEventListener('mousemove', e => { if (TT.style.display !== 'block') return; let x = e.clientX + 14, y = e.clientY + 14; if (x + TT.offsetWidth > innerWidth - 8) x = e.clientX - TT.offsetWidth - 14; if (y + TT.offsetHeight > innerHeight - 8) y = innerHeight - TT.offsetHeight - 8; TT.style.left = x + 'px'; TT.style.top = y + 'px' });
      root.addEventListener('mouseout', e => { if (e.target.closest('[data-it]')) TT.style.display = 'none' });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') { const b = root.querySelector('.map.big .zh'); if (b) b.click() } });
      draw();
    }).catch(() => { root.innerHTML = '<div class="empty">Could not load the quest list. Check your connection and try again.</div>' });
  };
})();
