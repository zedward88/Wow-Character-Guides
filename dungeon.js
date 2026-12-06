/* Dungeon Guide, shared by the character guides: pick a dungeon, see how to get there, the dungeon map with
   numbered bosses, a tip per boss, and the quests to pick up before you go (each opens inline via quests.js).
   Data: data/dungeon_guides.json (built by tools/dungeon_guides.py from QuestieDB WoW Forever + quests.json).
   Maps: Wowhead. Usage: dungeonGuide(element, {cls:'Warrior', level:24, key:'w'})
   Add ?dgpins=1 to the page URL to place boss pins: pick a boss in the list, click the map, copy the JSON. */
(function () {
  const BASE = 'https://zedward88.github.io/Wow-Character-Guides/';
  const MAP = z => 'https://wow.zamimg.com/images/wow/classicplus/maps/enus/zoom/' + z + '.jpg';
  const WH = 'https://www.wowhead.com/forever/';
  const DV = '4';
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
.dgg .zw{position:relative;overflow:hidden;border-radius:10px;border:1px solid var(--line,#ccd);background:#14110c;margin:0 auto;touch-action:none;cursor:grab;user-select:none}.dgg .zw.drag{cursor:grabbing}
.dgg .zl{position:absolute;left:0;top:0;transform-origin:0 0;line-height:0}.dgg .zl img{width:100%;height:auto;display:block;pointer-events:none;-webkit-user-drag:none}
.dgg .zc{position:absolute;right:8px;top:8px;z-index:7;display:flex;flex-direction:column;gap:4px}.dgg .zc button{width:30px;height:30px;border-radius:8px;border:1px solid #c9a24a;background:rgba(20,17,12,.88);color:#ffd56a;font:700 17px/1 system-ui,sans-serif;cursor:pointer;padding:0}.dgg .zc button:hover{background:#3a2c10}
.dgg .bp.wd{outline:2px dashed #7fd0ff;outline-offset:2px}.dgg ol.bl .mv{font-size:13px;margin-top:2px;color:#2a6f97}.dgg .tag.wd{background:rgba(127,208,255,.25);color:#1b5c80}.dgg .ro{font-size:13px;margin:10px 0 4px;padding:6px 9px;border-left:3px solid #d4a20b;background:rgba(255,209,0,.08);border-radius:4px}
.dgg .zh{position:absolute;left:8px;bottom:6px;z-index:7;font:12px/1.2 system-ui,sans-serif;color:#d8c9a3;background:rgba(20,17,12,.75);padding:3px 7px;border-radius:6px;pointer-events:none}
.dgg .key{display:flex;flex-wrap:wrap;gap:14px;font-size:13px;color:var(--mute,#667);margin:8px 0 2px;align-items:center}.dgg .key i{display:inline-block;width:16px;height:16px;border-radius:50%;border:2px solid #ffd100;background:#8b1a1a;vertical-align:-4px;margin-right:5px;box-sizing:border-box}.dgg .key i.o{background:#4a4a4a;border-color:#c9c9c9}
.dgg .wings{margin:8px 0 0;padding-top:8px;border-top:1px dashed var(--line,#ccd)}.dgg .wings b{font-size:13px;margin-right:6px}
.dgg .epin{position:absolute;font-size:22px;line-height:1;transform:translate(-50%,-100%);filter:drop-shadow(0 2px 2px rgba(0,0,0,.7));pointer-events:none}
.dgg .bp{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;border:2px solid #ffd100;background:#8b1a1a;color:#fff;font:700 11px/16px system-ui,sans-serif;text-align:center;padding:0;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.8);z-index:2}
.dgg .bp{transform:scale(var(--iz,1))}.dgg .bp.opt{background:#4a4a4a;border-color:#c9c9c9}.dgg .bp.hl,.dgg .bp:hover{transform:scale(calc(var(--iz,1)*1.35));z-index:4}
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
.dgg .emap{margin:8px 0;max-width:720px}.dgg .emap .cap{font-size:13px;color:var(--mute,#667);margin:4px 0 0;line-height:1.3}
.dgg .pe{font:12px/1.3 ui-monospace,monospace;width:100%;min-height:70px;margin-top:6px}
@media(max-width:600px){.dgg section.ds{padding:10px}.dgg h3{font-size:17px}.dgg .chips button{padding:5px 9px;font-size:12.5px}}
`;
  const addCss = () => { if (document.getElementById('dgg-css')) return; const s = document.createElement('style'); s.id = 'dgg-css'; s.textContent = CSS; document.head.appendChild(s) };

  const zmap = (z, x, y, cap) => `<div class="emap"><div class="mapw"><img loading="lazy" src="${MAP(z)}" alt="Map of ${esc(cap)}" onerror="this.closest('.emap').querySelector('.cap').insertAdjacentHTML('beforeend',' (The map image did not load.)')">${x != null ? `<span class="epin" style="left:${x}%;top:${y}%">📍</span>` : ''}</div><p class="cap">${esc(cap)}</p></div>`;

  window.dungeonGuide = function (root, opt) {
    opt = opt || {}; addCss();
    const pl = +opt.level || 0, key = 'dgsel_' + (opt.key || 'x');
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
        const pinned = bosses.filter(b => b.xy);
        const cq = d.quests.filter(q => !q.cls || q.cls === 'class' || q.cls.toLowerCase() === cls || !['warrior', 'paladin', 'hunter', 'rogue', 'priest', 'shaman', 'mage', 'warlock', 'druid'].includes(q.cls.toLowerCase()));
        const hid = d.quests.length - cq.length;
        const qrow = q => {
          const gv = q.giver || {};
          const where = gv.t === 'item' ? `Starts from <b>${esc(gv.n)}</b>, found inside the dungeon` : gv.t === 'obj' ? `Starts at <b>${esc(gv.n)}</b>${gv.zn ? ' in ' + esc(gv.zn) : ''}` : gv.n ? `<b>${esc(gv.n)}</b>${gv.zn ? ', ' + esc(gv.zn) : ''}${gv.p ? ' ' + gv.p[0] + ', ' + gv.p[1] : ''}` : 'Quest giver not known';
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
<section class="ds"><h3>Map and bosses</h3><div class="fl chips"></div><div class="mbox"><div class="nomap">Loading the map…</div></div>
<div class="key"><span><i></i>Main boss</span><span><i class="o"></i>Optional boss (rare, or off the main path)</span><span><i style="outline:2px dashed #7fd0ff;outline-offset:1px"></i>Moves around</span><span>Scroll, pinch or use + − to zoom. Drag to move around.</span></div>${edit ? '<textarea class="pe" readonly placeholder="Pin editor: pick a boss in the list, then click the map."></textarea>' : ''}
<p class="ro"><b>Numbers = run order.</b> ${d.forever ? 'This is the order early WoW Forever guides go through the dungeon (not confirmed in game yet).' : 'This is the order most dungeon guides go through it: start at 1 and work up. Gray ones are optional.'}</p><ol class="bl">${bosses.map(b => `<li data-b="${b.i}" class="${b.opt ? 'opt' : ''}"><span class="n">${b.i}</span><div><div class="bn">${b.id ? `<a href="${WH}npc=${b.id}" target="_blank" rel="noopener">${esc(b.n)}</a>` : esc(b.n)}${b.lv ? `<span class="lvl">level ${b.lv[0]}${b.lv[1] && b.lv[1] !== b.lv[0] ? '–' + b.lv[1] : ''}</span>` : ''}${b.opt ? '<span class="tag out">Optional</span>' : ''}${b.mv ? `<span class="tag wd">${{ w: 'Wanders', r: 'Rare', e: 'Event' }[b.mv[0]]}</span>` : ''}${pinned.length && !b.xy ? '<span class="tag out" title="No fixed spot on the map">Not on map</span>' : ''}</div><div class="tp">${esc(b.tip)}</div>${b.mv ? `<div class="mv">${b.mv[0] === 'w' ? '↻ ' : ''}${esc(b.mv[1])}</div>` : ''}</div></li>`).join('')}</ol>
<p class="sub" style="margin-top:8px">${pinned.length ? `${J.pinsrc ? esc(J.pinsrc) + '.' : ''} Spots are close, not exact.` : ' Boss spots are not marked on the map yet.'}</p></section>
<section class="ds"><h3>Quests for this dungeon</h3><p class="sub">Grab the "before you go" ones first, so you finish them in one run. Tap a quest name for the details.${hid ? ` ${hid} quest${hid > 1 ? 's' : ''} for other classes hidden.` : ''}</p>${qhtml}</section></div>`;

        // entrance map
        const eb = body.querySelector('.entbox');
        const eBtn = body.querySelector('[data-ent]');
        if (eBtn) eBtn.addEventListener('click', () => { if (eb.innerHTML) { eb.innerHTML = ''; return } eb.innerHTML = zmap(e0.z, e0.x, e0.y, d.n + ' entrance: ' + e0.zn + ' ' + e0.x + ', ' + e0.y) + (d.entrance[1] ? `<p class="sub">There is a second entrance at ${esc(d.entrance[1].zn)} ${d.entrance[1].x}, ${d.entrance[1].y}.</p>` : '') });

        // instance map: base image, plus floors that exist
        const mbox = body.querySelector('.mbox'), fl = body.querySelector('.fl');
        const cands = [{ f: 0, src: MAP(d.map || d.z), lab: 'Map' }].concat([1, 2, 3, 4, 5, 6, 7, 8].map(n => ({ f: n, src: MAP((d.map || d.z) + '-' + n), lab: 'Level ' + n })));
        let floor = null, selB = null;
        const tipEl = document.createElement('div'); tipEl.className = 'dtip'; tipEl.style.display = 'none';
        const crop = (J.crops || {})[String(d.map || d.z)] || [0, 0, 100, 100];
        let zv = null;
        const placeTip = p => { const zw = mbox.querySelector('.zw'); if (!zw) return; const r = zw.getBoundingClientRect(), q = p.getBoundingClientRect(); const b = bosses[p.dataset.b - 1]; tipEl.innerHTML = `<b>${b.i}. ${esc(b.n)}</b><br>${esc(b.tip)}${b.mv ? `<br><i>${esc(b.mv[1])}</i>` : ''}`; tipEl.style.left = (q.left + q.width / 2 - r.left) + 'px'; const top = q.top - r.top; tipEl.style.top = (top < 90 ? q.bottom - r.top : top) + 'px'; tipEl.style.transform = top < 90 ? 'translate(-50%,10px)' : ''; tipEl.style.display = 'block' };
        const showMap = c => {
          floor = c.f;
          fl.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.f === c.f));
          const pins = bosses.filter(b => b.xy && (b.xy[2] || 0) === c.f);
          const [x0, y0, x1, y1] = crop, cw = x1 - x0, ch = y1 - y0;
          mbox.innerHTML = `<div class="zw"><div class="zl"><img src="${c.src}" alt="Map of ${esc(d.n)}">${pins.map(b => `<button type="button" class="bp${b.opt ? ' opt' : ''}${b.mv && b.mv[0] === 'w' ? ' wd' : ''}" data-b="${b.i}" style="left:${b.xy[0]}%;top:${b.xy[1]}%" aria-label="${b.i}. ${esc(b.n)}">${b.i}</button>`).join('')}</div><div class="zc"><button type="button" data-z="in" title="Zoom in">+</button><button type="button" data-z="out" title="Zoom out">−</button><button type="button" data-z="0" title="Show the whole dungeon">⤢</button></div></div>`;
          const zw = mbox.querySelector('.zw'), zl = zw.querySelector('.zl'), img = zl.querySelector('img'); zw.appendChild(tipEl); tipEl.style.display = 'none';
          // fit the cropped area: the crop is cw% x ch% of the picture
          const fit = () => {
            const ar = (img.naturalWidth || 772) * cw / ((img.naturalHeight || 515) * ch);
            const maxW = zw.parentElement.clientWidth, maxH = Math.max(260, window.innerHeight * 0.72);
            const w = Math.min(maxW, maxH * ar); zw.style.width = w + 'px'; zw.style.height = (w / ar) + 'px';
            const lw = w * 100 / cw; zl.style.width = lw + 'px';
            zv = { w, h: w / ar, lw, lh: lw * (img.naturalHeight || 515) / (img.naturalWidth || 772), bx: -x0 / 100 * lw, by: -y0 / 100 * (lw * (img.naturalHeight || 515) / (img.naturalWidth || 772)), z: 1, tx: 0, ty: 0 };
            apply();
          };
          const clampT = () => { const v = zv; v.tx = Math.min(0, Math.max(v.w - v.w * v.z, v.tx)); v.ty = Math.min(0, Math.max(v.h - v.h * v.z, v.ty)) };
          const apply = () => { const v = zv; clampT(); zl.style.transform = `translate(${v.tx + v.bx * v.z}px,${v.ty + v.by * v.z}px) scale(${v.z})`; zl.style.setProperty('--iz', 1 / v.z); if (tipEl.style.display === 'block') { const p = zl.querySelector('.bp.hl'); p ? placeTip(p) : (tipEl.style.display = 'none') } };
          const zoomAt = (f, cx, cy) => { const v = zv, nz = Math.min(6, Math.max(1, v.z * f)); v.tx = cx - (cx - v.tx) * nz / v.z; v.ty = cy - (cy - v.ty) * nz / v.z; v.z = nz; apply() };
          if (img.complete && img.naturalWidth) fit(); else img.addEventListener('load', fit);
          window.addEventListener('resize', () => { if (zw.isConnected) fit() });
          zw.querySelector('.zc').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); if (b.dataset.z === '0') { zv.z = 1; zv.tx = zv.ty = 0; apply(); return } zoomAt(b.dataset.z === 'in' ? 1.5 : 1 / 1.5, zv.w / 2, zv.h / 2) });
          zw.addEventListener('wheel', e => { if (zv.z <= 1 && e.deltaY > 0) return; e.preventDefault(); const r = zw.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX - r.left, e.clientY - r.top) }, { passive: false });
          // drag to pan, pinch to zoom
          const pts = new Map(); let last = null, moved = 0, pinch = null;
          zw.addEventListener('pointerdown', e => { if (e.target.closest('.zc')) return; pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (pts.size === 1) last = [e.clientX, e.clientY]; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]) } });
          zw.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
            if (pts.size === 2 && pinch) { const [a, b] = [...pts.values()]; const dd = Math.hypot(a[0] - b[0], a[1] - b[1]); const r = zw.getBoundingClientRect(); zoomAt(dd / pinch, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pinch = dd; moved = 9; return }
            if (last && zv.z > 1) { const dx = e.clientX - last[0], dy = e.clientY - last[1]; moved += Math.abs(dx) + Math.abs(dy); if (moved > 4) { zw.classList.add('drag'); try { zw.setPointerCapture(e.pointerId) } catch (x) {} zv.tx += dx; zv.ty += dy; apply() } last = [e.clientX, e.clientY] } });
          const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { last = null; zw.classList.remove('drag') } };
          zw.addEventListener('pointerup', up); zw.addEventListener('pointercancel', up);
          zw.addEventListener('mouseover', e => { const p = e.target.closest('.bp'); if (p) placeTip(p) });
          zw.addEventListener('mouseout', e => { if (e.target.closest('.bp') && !e.target.closest('.bp').classList.contains('hl')) tipEl.style.display = 'none' });
          zw.addEventListener('click', e => {
            if (moved > 4) return;
            const p = e.target.closest('.bp');
            if (p && !edit) { hl(+p.dataset.b, true); placeTip(p); return }
            if (edit && selB) { const r = zl.getBoundingClientRect(); const x = Math.round((e.clientX - r.left) / r.width * 1000) / 10, y = Math.round((e.clientY - r.top) / r.height * 1000) / 10; selB.xy = c.f ? [x, y, c.f] : [x, y]; showMap(c); const ta = body.querySelector('.pe'); ta.value = JSON.stringify({ [d.k]: bosses.map(b => [b.n, b.xy]) }) }
          });
        };
        const hl = (i, scroll) => { body.querySelectorAll('ol.bl li').forEach(li => li.classList.toggle('on', +li.dataset.b === i)); body.querySelectorAll('.bp').forEach(p => p.classList.toggle('hl', +p.dataset.b === i)); if (scroll) { const li = body.querySelector(`ol.bl li[data-b="${i}"]`); li && li.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) } };
        body.querySelector('ol.bl').addEventListener('click', e => {
          if (e.target.closest('a')) return; const li = e.target.closest('li'); if (!li) return; const b = bosses[li.dataset.b - 1]; selB = b; hl(b.i);
          if (b.xy && (b.xy[2] || 0) !== floor) { const c = cands.find(c => c.f === (b.xy[2] || 0)); if (c) { showMap(c); hl(b.i) } }
          const p = body.querySelector(`.bp[data-b="${b.i}"]`); if (p) { mbox.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); setTimeout(() => placeTip(p), 350) }
        });
        const want = d.k;
        Promise.all(cands.map(c => probe(c.src))).then(ok => {
          if (cur !== want) return;
          const have = cands.filter((c, i) => ok[i]);
          if (!have.length) { mbox.innerHTML = `<div class="nomap">${d.forever ? 'Map and boss positions are not available yet for this new WoW Forever dungeon.' : 'The dungeon map did not load.'}<br>The boss list ${d.forever ? 'is' : 'still works and is'} in run order.</div>`; return }
          if (have.length > 1) { fl.innerHTML = have.map(c => `<button type="button" data-f="${c.f}">${c.lab}</button>`).join(''); fl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showMap(have.find(c => c.f === +b.dataset.f)) }) }
          const first = bosses.find(b => b.xy); showMap((first && have.find(c => c.f === (first.xy[2] || 0))) || have[0]);
        });

      };
      // quests: inline details and giver map
      body.addEventListener('click', e => {
        const wb = e.target.closest('[data-w]'); if (wb) { sel(wb.dataset.w); return }
        const gz = e.target.closest('[data-gz]');
        if (gz) { const row = gz.closest('.q'); const nx = row.nextElementSibling; if (nx && nx.classList.contains('emap')) { nx.remove(); return } row.insertAdjacentHTML('afterend', zmap(gz.dataset.gz, +gz.dataset.gx, +gz.dataset.gy, gz.dataset.gn)); return }
        const a = e.target.closest('.qn[data-q]'); if (!a) return;
        const id = a.dataset.q, host = a.closest('.q'); const open = body.querySelector('.dqp'); const same = open && open.dataset.q === id; if (open) open.remove(); if (same) return;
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
