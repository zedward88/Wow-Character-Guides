/* "My zone" tab, shared by the character guides: everything for the zone you're questing in.
   Data: quests.json + data/quest_rewards.json (QuestieDB + Blizzard API), data/zones/{zone}.json (ore and herb spots, QuestieDB),
   data/trainers.json, data/recipes.json, data/dungeons.json (QuestieDB). Maps: Wowhead.
   Usage: zoneTab(element, {level:25, key:'g', zones:'Ashenvale, then Wetlands', gear:['123',...], profs:[{n:'Mining',cur:127,cap:150}], skinUrl:'...'}) */
(function () {
  const BASE = 'https://zedward88.github.io/Wow-Character-Guides/';
  const MAP = z => 'https://wow.zamimg.com/images/wow/classicplus/maps/enus/zoom/' + z + '.jpg';
  const WH = 'https://www.wowhead.com/forever/';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v) } catch (e) { return null } };
  const DV = '12'; const J = {}; const get = f => J[f] || (J[f] = fetch(BASE + f + '?v=' + DV).then(r => r.ok ? r.json() : null).catch(() => null));
  const QC = ['#9d9d9d', '#fff', '#1eff00', '#0070dd', '#a335ee'];
  const CSS = `
.zg{display:grid;gap:14px}.zg section.zs{border:1px solid var(--line,#ccd);border-radius:12px;background:var(--panel,#fff);padding:12px 14px}
.zg h3{margin:0 0 6px;font-size:17px}.zg .sub{font-size:13px;color:var(--mute,#667);margin:0 0 8px}
.zg .pick{display:flex;gap:10px;align-items:center;flex-wrap:wrap;position:relative}.zg .pick input{font:inherit;padding:8px 10px;border-radius:8px;border:1px solid var(--line,#ccd);min-width:240px;background:var(--panel,#fff);color:inherit}
.zg .dd{position:absolute;top:100%;left:0;z-index:30;max-height:300px;overflow:auto;background:var(--panel,#fff);border:1px solid var(--line,#ccd);border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.18);display:none;min-width:260px}
.zg .dd button{display:block;width:100%;text-align:left;border:0;background:none;padding:7px 10px;font:inherit;color:inherit;cursor:pointer}.zg .dd button:hover{background:rgba(23,61,115,.1)}
.zg .chips{display:flex;flex-wrap:wrap;gap:6px}.zg .chips button{border:1px solid var(--line,#ccd);background:var(--panel,#fff);color:inherit;border-radius:999px;padding:5px 12px;font:inherit;font-size:13px;cursor:pointer}.zg .chips button.on{background:#173d73;color:#fff;border-color:#173d73}
.zg .q{display:grid;grid-template-columns:36px 1fr;gap:8px;padding:7px 8px;border-bottom:1px solid var(--line,#e3e6ee)}.zg .q.lo{opacity:.55}
.zg .lv{font-weight:700;text-align:center;border-radius:6px;padding:2px 0;align-self:start}.zg .lv.g{background:#ccc;color:#333}.zg .lv.gr{background:#7fbf7f;color:#063}.zg .lv.y{background:#f0d36a;color:#4a3a00}.zg .lv.o{background:#f0a35a;color:#4a2200}.zg .lv.r{background:#e57373;color:#400}
.zg .gv{font-size:12px;color:var(--mute,#667)}.zg .star{color:#d4a20b;font-weight:700}
.zg .gear{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px}.zg .gear div{border:1px solid #e8c45a;border-radius:10px;padding:8px 10px;background:rgba(240,194,90,.08)}
.zg .mapw{position:relative;line-height:0;border-radius:10px;overflow:hidden;border:1px solid var(--line,#ccd)}.zg .mapw img{width:100%;height:auto}
.zg .dot{position:absolute;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;filter:drop-shadow(0 0 1px #000) drop-shadow(0 0 .5px #000)}
.zg .pin{position:absolute;font-size:22px;line-height:1;transform:translate(-50%,-100%);filter:drop-shadow(0 2px 2px rgba(0,0,0,.7));cursor:pointer}
.zg .pn{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;line-height:0;z-index:1;filter:drop-shadow(0 1px 1px rgba(0,0,0,.7))}.zg .pn{transform:scale(var(--ps,1))}.zg .pn.hl{z-index:3;animation:zpul 1s ease-in-out 3;transform:scale(calc(var(--ps,1)*1.6))}.zg .zin{position:relative;transform-origin:0 0;transition:transform .3s}.zg .zt{position:absolute;left:10px;top:10px;z-index:4;line-height:1.2;display:flex;border-radius:10px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.6);border:2px solid #14110c}.zg .zt button{border:0;background:rgba(20,17,12,.85);color:#f3e6c4;font:inherit;font-size:14px;font-weight:700;padding:8px 14px;cursor:pointer}.zg .zt button.on{background:#ffd100;color:#14110c}.zg .zt button+button{border-left:1px solid #5a4a2a}@keyframes zpul{50%{box-shadow:0 0 0 6px rgba(255,209,0,.8)}}.zg .pn.off{display:none}
.zg .leg{display:flex;flex-wrap:wrap;gap:6px 12px;margin:6px 0}.zg .leg label{display:flex;align-items:center;gap:5px;font-size:13px;cursor:pointer}.zg .leg svg{background:#3b3a33;border-radius:4px;padding:1px}.zg .pb{display:inline-flex;align-items:center;gap:4px}.zg .pb svg{background:#2a2a24;border-radius:3px}
.zg .pgrid{display:flex;flex-direction:column-reverse;gap:10px;margin-top:8px}.zg .pgrid>div:first-child{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:0 10px;align-content:start}.zg .pgrid>div:first-child>.sub{grid-column:1/-1}.zg .pgrid .mapw{max-width:none}
.zg .ngrid{display:grid;grid-template-columns:1fr;gap:12px;align-items:start;margin-top:8px}@media (max-width:700px){.zg .pn{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;line-height:0;z-index:1;filter:drop-shadow(0 1px 1px rgba(0,0,0,.7))}.zg .pn{transform:scale(var(--ps,1))}.zg .pn.hl{z-index:3;animation:zpul 1s ease-in-out 3;transform:scale(calc(var(--ps,1)*1.6))}.zg .zin{position:relative;transform-origin:0 0;transition:transform .3s}.zg .zt{position:absolute;left:10px;top:10px;z-index:4;line-height:1.2;display:flex;border-radius:10px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.6);border:2px solid #14110c}.zg .zt button{border:0;background:rgba(20,17,12,.85);color:#f3e6c4;font:inherit;font-size:14px;font-weight:700;padding:8px 14px;cursor:pointer}.zg .zt button.on{background:#ffd100;color:#14110c}.zg .zt button+button{border-left:1px solid #5a4a2a}@keyframes zpul{50%{box-shadow:0 0 0 6px rgba(255,209,0,.8)}}.zg .pn.off{display:none}
.zg .leg{display:flex;flex-wrap:wrap;gap:6px 12px;margin:6px 0}.zg .leg label{display:flex;align-items:center;gap:5px;font-size:13px;cursor:pointer}.zg .leg svg{background:#3b3a33;border-radius:4px;padding:1px}.zg .pb{display:inline-flex;align-items:center;gap:4px}.zg .pb svg{background:#2a2a24;border-radius:3px}
.zg .pgrid{display:flex;flex-direction:column-reverse;gap:10px;margin-top:8px}.zg .pgrid>div:first-child{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:0 10px;align-content:start}.zg .pgrid>div:first-child>.sub{grid-column:1/-1}.zg .pgrid .mapw{max-width:none}
.zg .ngrid{grid-template-columns:1fr}}
.zg .nodes{display:flex;flex-wrap:wrap;gap:4px}.zg .nodes label{display:flex;align-items:center;gap:6px;border:1px solid var(--line,#ccd);border-radius:8px;padding:6px 8px;font-size:14px;cursor:pointer}.zg .nodes label .gv{margin-left:4px}
.zg .nall{display:flex;gap:6px;margin-bottom:4px}.zg .nall button{border:1px solid var(--line,#ccd);background:var(--panel,#fff);color:inherit;border-radius:8px;padding:5px;font:inherit;font-size:13px;cursor:pointer}
.zg .nodes label.no{opacity:.5}.zg .nodes i{width:9px;height:9px;border-radius:50%;display:inline-block;filter:drop-shadow(0 0 1px #000)}
.zg .stop.mine{border-left:5px solid #d4a20b;background:rgba(240,194,90,.16)}.zg .ptag{display:inline-block;font-size:12px;font-weight:700;border-radius:999px;padding:1px 8px;margin-right:6px;background:#e3e6ee;color:#334}.zg .stop.mine .ptag{background:#d4a20b;color:#fff}
.zg .stop{display:flex;justify-content:space-between;gap:8px;align-items:center;border:1px solid var(--line,#e3e6ee);border-radius:8px;padding:6px 8px;margin:4px 0}
.zg .stop button,.zg .bt{border:1px solid #173d73;background:#173d73;color:#fff;border-radius:8px;padding:4px 10px;font:inherit;font-size:13px;cursor:pointer;white-space:nowrap}
.zg iframe{width:100%;border:0;min-height:600px;display:block}
`;
  const ZCOL = ['#e67e22', '#bdc3c7', '#95a5a6', '#f1c40f', '#ecf0f1', '#c0392b', '#3498db', '#9b59b6', '#1abc9c', '#e84393', '#2ecc71', '#fd79a8'];
  const QCM = { POOR: '#9d9d9d', COMMON: '#ffffff', UNCOMMON: '#1eff00', RARE: '#0070dd', EPIC: '#a335ee' };
  const itemTip = it => `<div style="color:${QCM[it.q] || '#fff'};font-weight:700">${esc(it.n)}</div>${it.bind ? `<div>${esc(it.bind)}</div>` : ''}${it.slot || it.type ? `<div style="display:flex;justify-content:space-between;gap:16px"><span>${esc(it.slot || '')}</span><span>${esc(it.type || '')}</span></div>` : ''}${it.dmg ? `<div style="display:flex;justify-content:space-between;gap:16px"><span>${esc(it.dmg)}</span><span>${esc(it.spd || '')}</span></div><div>${esc(it.dps || '')}</div>` : ''}${it.armor ? `<div>${esc(it.armor)}</div>` : ''}${(it.stats || []).map(x => `<div>${esc(x)}</div>`).join('')}${it.req ? `<div>${esc(it.req)}</div>` : ''}${(it.spells || []).map(x => `<div style="color:#1eff00">${esc(x)}</div>`).join('')}${it.desc ? `<div style="color:#ffd100">"${esc(it.desc)}"</div>` : ''}<div style="opacity:.6;margin-top:4px;font-size:11px">Click for Wowhead</div>`;
  let TT = null;
  function lvColor(l, pl) { const d = l - pl; return d >= 5 ? 'r' : d >= 3 ? 'o' : d >= -2 ? 'y' : d >= -(pl < 20 ? 6 : pl < 40 ? 8 : 10) ? 'gr' : 'g' }
  function skillColor(req, cur) { return cur < req ? 'no' : cur < req + 25 ? 'orange' : cur < req + 50 ? 'yellow' : cur < req + 100 ? 'green' : 'grey' }

  window.zoneTab = function (root, opt) {
    if (!document.getElementById('zg-css')) { const s = document.createElement('style'); s.id = 'zg-css'; s.textContent = CSS; document.head.appendChild(s) }
    root.innerHTML = '<p class="note">Loading zone data…</p>';
    Promise.all([get('quests.json'), get('data/quest_rewards.json'), get('data/trainers.json'), get('data/recipes.json'), get('data/dungeons.json'), get('data/gear_drops.json')]).then(([QD, RW, TR, REC, DG, GD]) => build(root, opt, QD, RW || { q: {}, items: {} }, TR || [], REC || {}, DG || [], GD || {}));
  };

  function build(root, opt, QD, RW, TR, REC, DG, GD) {
    const K = (opt.key || 'x') + 'zone';
    const Q = QD.q, Z = QD.zones, pl = opt.level || 1;
    const gear = new Set((opt.gear || []).map(String));
    const profs = opt.profs || [];
    const prof = n => profs.find(p => p.n === n);
    // zone list: zones with quests, plus a few cities
    const zc = {}; Object.values(Q).forEach(q => { if (q.z && !q.cat) zc[q.z] = (zc[q.z] || 0) + 1 });
    const zones = Object.keys(Z).filter(z => zc[z] || ['1519', '1537', '1657'].includes(z)).sort((a, b) => Z[a].localeCompare(Z[b]));
    const guess = () => { const t = (opt.zones || '').toLowerCase(); let best = null, at = 1e9; zones.forEach(z => { const i = t.indexOf(Z[z].toLowerCase().replace(/ mountains| forest| foothills/, '')); if (i >= 0 && i < at) { at = i; best = z } }); return best };
    let zone = store(K) || guess() || zones[0];
    if (!Z[zone]) zone = guess() || zones[0];

    function draw() {
      store(K, zone);
      root.innerHTML = `<section class="bracket"><div class="bh"><h2>My zone</h2><p>Pick the zone you're questing in to see its quests, gear worth chasing, ore, herbs and skinning spots, recipe vendors, trainers and dungeons, all in one place.</p></div><div class="zg">
<div class="pick"><b>I'm questing in</b><input id="zgin" value="${esc(Z[zone])}" autocomplete="off" placeholder="Type a zone…"><div class="dd" id="zgdd"></div></div>
<div id="zgbody"></div>
<p class="note">Quests, trainers, vendors, dungeons and ore and herb spots from QuestieDB (WoW Forever data, GPLv3); rewards from Blizzard's quest data; maps from Wowhead.</p></div></section>`;
      const inp = root.querySelector('#zgin'), dd = root.querySelector('#zgdd');
      const show = () => { const t = inp.value.trim().toLowerCase(); const m = zones.filter(z => !t || Z[z].toLowerCase().includes(t) || inp.value === Z[zone]); dd.innerHTML = m.map(z => `<button type="button" data-z="${z}">${esc(Z[z])}${zc[z] ? ` <span class="gv">· ${zc[z]} quests</span>` : ''}</button>`).join(''); dd.style.display = 'block' };
      inp.addEventListener('focus', () => { inp.select(); show() }); inp.addEventListener('input', show);
      inp.addEventListener('blur', () => setTimeout(() => { dd.style.display = 'none'; inp.value = Z[zone] }, 150));
      dd.addEventListener('mousedown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); zone = b.dataset.z; draw() });
      body();
    }

    function body() { get('data/zones/' + zone + '.json').then(N => body2(N || {})) }
    function body2(N) {
      const el = root.querySelector('#zgbody');
      const zq = Object.entries(Q).filter(([, q]) => q.z == zone && (!q.cat || q.cat === opt.cls)).sort((a, b) => a[1].l - b[1].l);
      const rew = id => { const r = RW.q[id]; return r ? [...(r.items || []), ...(r.choice || [])].map(String) : [] };
      const gearQ = zq.map(([id, q]) => [id, q, rew(id).filter(i => gear.has(i))]).filter(x => x[2].length);
      const iname = i => { const it = RW.items[i]; const LC = { POOR: '#7a7a7a', UNCOMMON: '#1a8a00', RARE: '#0062c4', EPIC: '#8a2bd1' }; const c = it && LC[it.q] ? `color:${LC[it.q]};` : ''; return `<a href="${WH}item=${i}" target="_blank" rel="noopener" data-it="${i}" style="${c}font-weight:600">${it ? esc(it.n) : 'item ' + i}</a>${gear.has(String(i)) ? '<span class="star"> ⭐</span>' : ''}` };
      const zn = z => Z[z] || '';
      let h = '';
      // gear
      h += `<section class="zs" data-s="gear"><h3>⭐ Gear worth targeting here</h3>${gearQ.length ? `<p class="sub">Quest rewards in ${esc(Z[zone])} that are on your guide's gear plan.</p><div class="gear">${gearQ.map(([id, q, its]) => `<div>${its.map(iname).join(', ')}<div class="gv">from <a href="${WH}quest=${id}" target="_blank" rel="noopener">${esc(q.n)}</a> · quest level ${q.l}${q.r ? ', pick up at ' + q.r : ''}</div></div>`).join('')}</div>` : `<p class="sub">No quest reward here is on your guide's gear plan.</p>`}</section>`;
      const drops = []; Object.entries(GD).forEach(([iid, L]) => { if (!gear.has(iid)) return; L.filter(d => d[2] == zone).forEach(d => drops.push([iid, d])) });
      if (drops.length) h = h.replace('</section>', `<p class="sub" style="margin-top:10px"><b>Drops here</b>: mobs in ${esc(Z[zone])} that drop gear from your plan.</p><div class="gear">${drops.map(([iid, d]) => `<div>${iname(iid)}<div class="gv">from <a href="${WH}npc=${d[0]}" target="_blank" rel="noopener">${esc(d[1])}</a> · level ${d[5] === d[6] ? d[5] : d[5] + '–' + d[6]}${d[7] === 1 || d[7] === 2 ? ' · elite' : ''} <button type="button" class="bt" data-map='${esc(JSON.stringify({ n: d[1], sub: 'Drops it', z: +zone, zn: Z[zone], x: d[3], y: d[4], id: d[0] }))}'>📍 Map</button></div></div>`).join('')}</div></section>`);
      // quests
      h += `<section class="zs" data-s="quests"><h3>📜 Quests here (${zq.length})</h3><p class="sub">Colors are for your level ${pl}; grey ones give little XP. ⭐ = a reward on your gear plan. Open the Quests tab for maps and steps.</p><input type="search" class="zqs" placeholder="🔍 Search these quests (name, mob, item, reward)…" style="font:inherit;padding:8px 10px;border-radius:8px;border:1px solid var(--line,#ccd);width:100%;max-width:460px;margin:0 0 8px;background:var(--panel,#fff);color:inherit"><div class="zqe gv" style="display:none">No quest here matches.</div>${zq.map(([id, q]) => { const c = lvColor(q.l, pl); const st = rew(id).some(i => gear.has(i)); const g = (q.s || [])[0]; const xp = (RW.q[id] && RW.q[id].xp) || q.xp; const txt = [q.n, q.txt, ...(q.o || []).flatMap(o => [o.n, ...(o.from || []).map(f => f.n)]), ...rew(id).map(i => (RW.items[i] || {}).n || ''), g && g.n].join(' ').toLowerCase(); return `<div class="q${c === 'g' ? ' lo' : ''}" data-q="${esc(txt)}"><span class="lv ${c}">${q.l}</span><div>${st ? '<span class="star">⭐ </span>' : ''}<a href="${WH}quest=${id}" target="_blank" rel="noopener">${esc(q.n)}</a>${xp ? ` <span class="gv">· ${(+xp).toLocaleString()} XP</span>` : ''}${q.r && pl < q.r ? ` <span class="gv">· pick up at ${q.r}</span>` : ''}${q.cat ? ` <span class="gv">· ${esc(q.cat)} quest</span>` : ''}${rew(id).length ? `<div class="gv">Rewards: ${rew(id).map(iname).join(', ')}</div>` : ''}<div class="gv">${esc(q.txt || '')}${g && g.n ? ` · from ${esc(g.n)}${g.p && g.p[0] ? ' ' + Math.round(g.p[0][0]) + ', ' + Math.round(g.p[0][1]) : ''}` : ''}</div></div></div>` }).join('') || '<p class="sub">No Alliance quests here in the data.</p>'}</section>`;
      // gathering
      h += `<section class="zs" data-s="nodes" id="zgnodes"><h3>⛏️ Ore and 🌿 herbs</h3><p class="sub">Loading spots…</p></section>`;
      // skinning
      if (opt.skinUrl && prof('Skinning')) h += `<section class="zs" data-s="skin"><h3>🔪 Best skinning here</h3><iframe id="zgskin" title="Skinning in this zone" src="${esc(opt.skinUrl + '&only=1&zone=' + zone)}"></iframe></section>`;
      // professions
      const myP = profs.map(p => p.n);
      const tr = TR.filter(t => t.z == zone).sort((a, b) => (myP.includes(b.p) - myP.includes(a.p)) || a.p.localeCompare(b.p));
      const rc = []; Object.entries(REC).forEach(([p, L]) => L.forEach(r => { const v = r.v.filter(v => v.z == zone); if (v.length) rc.push({ p, r, v }) }));
      rc.sort((a, b) => (myP.includes(b.p) - myP.includes(a.p)) || a.p.localeCompare(b.p) || a.r.sk - b.r.sk);
      const G = { wing: 'M2 12c3-1 5-3 6-7 1 3 0 5-1 6 2-1 4-1 6-3-1 3-3 5-6 6 2 0 4 0 5-1-2 2-5 3-10 2z', mug: 'M3 4h7v9H3zM10 6h2.5a1.5 1.5 0 0 1 1.5 1.5v2A1.5 1.5 0 0 1 12.5 11H10M4.5 2.5h4', bread: 'M3 9c0-3 2.5-5 5-5s5 2 5 5v4H3zM6 7v3M8 6.5v3.5M10 7v3', hammer: 'M2 4l5-2 2 2-2 2zM7 6l7 7-1.5 1.5-7-7', flask: 'M6 2h4M7 2v4l-4 7.5h10L9 6V2', paw: 'M5 9c1.5-1.5 4.5-1.5 6 0s1 4-3 4-4.5-2.5-3-4zM3.5 6.5a1 1.3 0 1 0 .1 0M6.5 3.5a1 1.3 0 1 0 .1 0M9.5 3.5a1 1.3 0 1 0 .1 0M12.5 6.5a1 1.3 0 1 0 .1 0', book: 'M2 3.5c2-1 4-1 6 .5 2-1.5 4-1.5 6-.5v9.5c-2-1-4-1-6 .5-2-1.5-4-1.5-6-.5zM8 4v9.5', star: 'M8 1.5l1.9 4.2 4.6.4-3.5 3 1.1 4.5L8 11.2 3.9 13.6 5 9.1l-3.5-3 4.6-.4z', scroll: 'M4 3h8v10H4zM3 3h2M11 13h2M6 6h4M6 8.5h4M6 11h2', skull: 'M8 2C4.5 2 3 4.5 3 7c0 1.8.8 3 2 3.6V13h6v-2.4c1.2-.6 2-1.8 2-3.6 0-2.5-1.5-5-5-5zM6 7.2a1 1 0 1 0 .1 0M10 7.2a1 1 0 1 0 .1 0', crown: 'M2 12.5h12M2.5 11 1.5 4.5l3.5 3L8 2.5l3 5 3.5-3-1 6.5z', swirl: 'M8 8m-1 0a1 1 0 1 1 2 0a2.5 2.5 0 1 1-5 0a4 4 0 1 1 8 0a5.5 5.5 0 1 1-11 0' };
      const PK = { flight: ['wing', '#8fe06a', 'Flight master'], inn: ['mug', '#f2c15c', 'Innkeeper'], food: ['bread', '#e6a35c', 'Food and drink'], repair: ['hammer', '#cfd4dc', 'Repairs'], reag: ['flask', '#c49cf5', 'Reagents and supplies'], stable: ['paw', '#d39a5c', 'Stable master'], class: ['book', '#79b2ff', 'Class trainer'], rare: ['crown', '#dfe3ea', 'Rare'], rarel: ['crown', '#ffd24a', 'Rare elite'], dun: ['swirl', '#c49cff', 'Dungeon entrance'], prof: ['book', '#79b2ff', 'Trainer'], mine: ['star', '#ffd100', 'Your profession'], rec: ['scroll', '#8fdc9c', 'Recipe vendor'] };
      const fillG = { wing: 1, bread: 1, star: 1, skull: 1, book: 1, crown: 1 };
      const ico = (k, sz) => { const g = PK[k][0]; const f = fillG[g] ? PK[k][1] : 'none'; return `<svg viewBox="0 0 16 16" width="${sz}" height="${sz}" aria-hidden="true"><path d="${G[g]}" fill="${f}" stroke="#14110c" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="${G[g]}" fill="${f}" stroke="${PK[k][1]}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"/></svg>` };
      let PID = 0;
      const pinWrap = (list, pins, legKeys) => {
        const L = legKeys.filter(k => pins.some(p => p.k === k));
        let S = 1, x0 = 0, y0 = 0;
        const md = a => a.slice().sort((p, q) => p - q)[a.length >> 1]; const cx = md(pins.map(p => p.x)), cy = md(pins.map(p => p.y)); const core = pins.filter(p => Math.hypot(p.x - cx, p.y - cy) < 12); const far = pins.length - core.length;
        if (core.length > 1 && core.length >= pins.length * .6) { const xs = core.map(p => p.x), ys = core.map(p => p.y); const sp = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) + 10; if (sp < 60) { S = Math.min(5, 100 / sp); const w = 100 / S; x0 = Math.max(0, Math.min(100 - w, (Math.max(...xs) + Math.min(...xs)) / 2 - w / 2)); y0 = Math.max(0, Math.min(100 - w, (Math.max(...ys) + Math.min(...ys)) / 2 - w / 2)) } }
        const placed = []; const pos = pins.map(p => { let x = p.x, y = p.y, n = 0; const near = () => placed.some(q => Math.hypot(q[0] - x, q[1] - y) < 2.6 / S); while (near() && n < 12) { n++; const a = n * 2.4, r = 2.6 / S * (1 + n / 6); x = p.x + Math.cos(a) * r; y = p.y + Math.sin(a) * r } placed.push([x, y]); return [x, y] });
        const zid = 'zm' + (++PID);
        return `${L.length > 1 ? `<div class="leg">${L.map(k => `<label><input type="checkbox" data-pk="${k}" checked>${ico(k, 18)}${PK[k][2]}</label>`).join('')}</div>` : ''}<div class="pgrid"><div>${list}</div><div class="pmc"><div class="mapw" id="${zid}" data-s="${S}" data-x="${x0}" data-y="${y0}"><div class="zin">${'<img src="' + MAP(zone) + '" alt="Map of ' + esc(Z[zone]) + '">'}${pins.map((p, i) => `<span class="pn" data-pid="${p.pid}" data-pk="${p.k}" style="left:${pos[i][0]}%;top:${pos[i][1]}%" title="${esc(p.n)} · ${esc(p.sub)} (${Math.round(p.x)}, ${Math.round(p.y)})">${ico(p.k, 20)}</span>`).join('')}</div>${S > 1.2 ? `<div class="zt"><button type="button" data-zt="${zid}" data-zv="1">🔍 Close-up</button><button type="button" data-zt="${zid}" data-zv="0">🗺️ Whole zone</button></div>` : ''}</div>${S > 1.2 && far ? `<p class="sub" style="margin-top:4px">Zoomed in on the main cluster. ${far} more ${far === 1 ? 'spot is' : 'spots are'} outside it: tap Whole zone.</p>` : ''}</div></div>`
      };
      const zoomSet = (mw, on) => { const S = on ? +mw.dataset.s : 1; const zi = mw.querySelector('.zin'); zi.style.transform = on ? `scale(${S}) translate(${-mw.dataset.x}%, ${-mw.dataset.y}%)` : ''; zi.style.setProperty('--ps', 1 / S); mw.querySelectorAll('[data-zv]').forEach(b => b.classList.toggle('on', (b.dataset.zv === '1') === !!on)); mw.dataset.on = on ? 1 : 0 };
      const pinBtn = (pins, k, o) => { const pid = ++PID; pins.push(Object.assign({ pid, k }, o)); return `<button type="button" class="pb" data-pin="${pid}" title="Show on the map">${ico(k, 15)}</button>` };
      const stopBtn = t => `<button type="button" data-map='${esc(JSON.stringify({ n: t.n, sub: t.sub, z: t.z, zn: t.zn || Z[zone], x: t.x, y: t.y, id: t.id }))}'>📍 Map</button>`;
      const P1 = [];
      { const L1 = `${tr.length ? `<p class="sub"><b>Trainers</b> (your professions first)</p>${tr.map(t => `<div class="stop${myP.includes(t.p) ? ' mine' : ''}"><span><span class="ptag">${myP.includes(t.p) ? '★ ' : ''}${esc(t.p)}</span><b>${esc(t.n)}</b> <span class="gv">${esc(t.sub)} · ${Math.round(t.x)}, ${Math.round(t.y)}</span></span>${pinBtn(P1, myP.includes(t.p) ? 'mine' : 'prof', t)}</div>`).join('')}` : '<p class="sub">No profession trainers in this zone.</p>'}
${rc.length ? `<p class="sub" style="margin-top:10px"><b>Recipes sold here</b> (your professions first)</p>${rc.map(({ p, r, v }) => { const P = prof(p); const can = P ? (P.cur >= r.sk ? ' · <b>you can learn it</b>' : ' · you need ' + r.sk) : ''; return `<div class="stop${P ? ' mine' : ''}"><span><span class="ptag">${P ? '★ ' : ''}${esc(p)}</span><a href="${WH}item=${r.id}" target="_blank" rel="noopener">${esc(r.n)}</a> <span class="gv">skill ${r.sk}${can} · ${esc(v[0].n)}</span></span>${pinBtn(P1, 'rec', Object.assign({ sub: 'Recipe vendor: ' + r.n }, v[0]))}</div>` }).join('')}` : '<p class="sub" style="margin-top:10px">No vendor recipes sold in this zone.</p>'}`; h += `<section class="zs" data-s="prof"><h3>🛠️ Trainers and recipe vendors here</h3>${pinWrap(L1, P1, ['mine', 'prof', 'rec'])}</section>`; }
      // dungeons
      const dz = DG.filter(d => d.loc.some(l => l[0] == zone));
      // rares
      const rares = (N.rare || []);
      const P2 = []; { const L = `${rares.length ? `<p class="sub">Rare spawns often drop better loot. They don't stand there all the time: check the spot as you pass.</p>${rares.map(r => `<div class="stop"><span><span class="lv ${lvColor(r.b, pl)}" style="display:inline-block;min-width:44px;margin-right:6px">${r.a === r.b ? r.a : r.a + '–' + r.b}</span><a href="${WH}npc=${r.id}" target="_blank" rel="noopener"><b>${esc(r.n)}</b></a> <span class="gv">${r.r === 2 ? 'rare elite' : 'rare'} · ${Math.round(r.p[0][0])}, ${Math.round(r.p[0][1])}</span></span>${pinBtn(P2, r.r === 2 ? 'rarel' : 'rare', { n: r.n, sub: r.r === 2 ? 'Rare elite' : 'Rare', z: +zone, zn: Z[zone], x: r.p[0][0], y: r.p[0][1], id: r.id })}</div>`).join('')}` : '<p class="sub">No rare spawns listed for this zone.</p>'}`; h += `<section class="zs" data-s="rare"><h3>👑 Rares and named mobs</h3>${pinWrap(L, P2, ['rarel', 'rare'])}</section>`; }
      // town services
      const SVL = { flight: '🦅 Flight masters', inn: '🛏️ Innkeepers', food: '🍞 Food and drink', repair: '🔨 Repairs', reag: '🧪 Reagents and supplies', stable: '🐾 Stable masters', class: '📘 Class trainers' };
      const svc = (N.svc || []); const by = {}; svc.forEach(v => (by[v.k] = by[v.k] || []).push(v));
      const P3 = []; { const L = `${svc.length ? Object.keys(SVL).filter(k => by[k]).map(k => `<p class="sub" style="margin-top:8px"><b>${SVL[k]}</b></p>${by[k].filter(v => k !== 'class' || !opt.cls || v.sub.includes(opt.cls)).concat(k === 'class' && opt.cls && !by[k].some(v => v.sub.includes(opt.cls)) ? [] : []).map(v => `<div class="stop"><span><b>${esc(v.n)}</b> <span class="gv">${esc(v.sub)} · ${Math.round(v.p[0])}, ${Math.round(v.p[1])}</span></span>${pinBtn(P3, k, { n: v.n, sub: v.sub, z: +zone, zn: Z[zone], x: v.p[0], y: v.p[1], id: v.id })}</div>`).join('') || `<p class="gv">None for your class here.</p>`}`).join('') : '<p class="sub">No town services listed for this zone.</p>'}`; h += `<section class="zs" data-s="town"><h3>🏘️ Town services</h3>${pinWrap(L, P3, ['flight', 'inn', 'food', 'repair', 'reag', 'stable', 'class'])}</section>`; }
      // next zone
      const med = {}; Object.values(Q).forEach(q => { if (q.z && !q.cat) (med[q.z] = med[q.z] || []).push(q.l) });
      const mid = L => { const a = L.slice().sort((x, y) => x - y); return a[Math.floor(a.length / 2)] };
      const here = med[zone] ? mid(med[zone]) : pl;
      const pct = (L, f) => { const a = L.slice().sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(a.length * f))] };
      const skip = new Set(['1519', '1537', '1657', '3358', '3277', '2597', ...DG.flatMap(d => [d.id, ...(d.alt || [])]).map(String)]);
      const ref = Math.max(pl, here - 2); if (ref > 15) ['1','12','141','14','85','215'].forEach(z => skip.add(z));
      const nexts = Object.keys(med).filter(z => z != zone && !skip.has(z) && med[z].length >= 8 && Z[z]).map(z => [z, mid(med[z]), pct(med[z], .2), pct(med[z], .8), med[z].filter(l => l >= ref && l <= ref + 5).length]).filter(x => x[2] <= ref + 4 && x[3] >= ref + 2 && x[1] >= ref - 3 && x[1] <= ref + 6 && x[4] >= 3).sort((a, b) => b[4] - a[4]).slice(0, 4);
      h += `<section class="zs" data-s="next"><h3>➡️ Where next</h3><p class="sub">Quests in ${esc(Z[zone])} are mostly around level ${here}. These zones have the most quests from level ${ref} to ${ref + 5}:</p>${nexts.map(x => `<div class="stop"><span><b>${esc(Z[x[0]])}</b> <span class="gv">most quests ${x[2]}–${x[3]} · ${x[4]} quests at level ${ref}–${ref + 5}</span></span><button type="button" class="bt" data-goz="${x[0]}">Open this zone</button></div>`).join('') || '<p class="gv">No clear next zone in the data.</p>'}</section>`;
      const P4 = []; { const L = `${dz.length ? dz.map(d => { const l = d.loc.find(l => l[0] == zone); const ids = [d.id, ...(d.alt || [])]; const nq = Object.values(Q).filter(q => ids.includes(+q.z)).length; return `<div class="stop"><span><b>${esc(d.n)}</b> <span class="gv">entrance at ${Math.round(l[1])}, ${Math.round(l[2])}${nq ? ' · ' + nq + ' quests for it (see the Quests tab)' : ''}</span></span>${pinBtn(P4, 'dun', { n: d.n, sub: 'Dungeon entrance', z: +zone, zn: Z[zone], x: l[1], y: l[2], id: 0 })}</div>` }).join('') : '<p class="sub">No dungeon entrance in this zone.</p>'}`; h += `<section class="zs" data-s="dun"><h3>🏰 Dungeons here</h3>${pinWrap(L, P4, ['dun'])}</section>`; }
      const tabsDef = [['gear', '⭐ Gear', gearQ.length + drops.length], ['quests', '📜 Quests', zq.length], ['nodes', '⛏️ Ore & herbs', ''], ['skin', '🔪 Skinning', ''], ['prof', '🛠️ Trainers & recipes', tr.length + rc.length], ['dun', '🏰 Dungeons', dz.length], ['rare', '👑 Rares', (N.rare || []).length], ['town', '🏘️ Town', (N.svc || []).length], ['next', '➡️ Where next', '']].filter(t => h.includes('data-s="' + t[0] + '"'));
      let cur = store(K + 's') || 'quests'; if (!tabsDef.find(t => t[0] === cur)) cur = 'quests';
      el.innerHTML = `<div class="chips zsub" role="tablist">${tabsDef.map(t => `<button type="button" role="tab" data-sub="${t[0]}" class="${t[0] === cur ? 'on' : ''}">${t[1]}${t[2] !== '' ? ` <span class="gv" style="color:inherit;opacity:.75">${t[2]}</span>` : ''}</button>`).join('')}</div>` + h;
      const showSub = k => { cur = k; store(K + 's', k); el.querySelectorAll('[data-sub]').forEach(b => b.classList.toggle('on', b.dataset.sub === k)); el.querySelectorAll('section.zs[data-s]').forEach(sx => sx.style.display = sx.dataset.s === k ? '' : 'none') };
      el.querySelector('.zsub').addEventListener('click', e => { const b = e.target.closest('[data-sub]'); if (b) showSub(b.dataset.sub) });
      showSub(cur);
      const qs = el.querySelector('.zqs'); if (qs) qs.addEventListener('input', () => { const t = qs.value.trim().toLowerCase(); let n = 0; el.querySelectorAll('section[data-s="quests"] .q').forEach(r => { const ok = !t || r.dataset.q.includes(t); r.style.display = ok ? '' : 'none'; if (ok) n++ }); el.querySelector('.zqe').style.display = n ? 'none' : '' });
      if (!TT) { TT = document.createElement('div'); TT.className = 'qtt'; TT.style.cssText = 'position:fixed;z-index:9999;max-width:300px;background:#0b1526;color:#eee;border:1px solid #6d7a99;border-radius:6px;padding:8px 10px;font-size:13px;line-height:1.35;pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,.5);display:none'; document.body.appendChild(TT) }
      el.addEventListener('mouseover', e => { const a = e.target.closest('[data-it]'); if (!a || !RW.items[a.dataset.it]) return; TT.innerHTML = itemTip(RW.items[a.dataset.it]); TT.style.display = 'block' });
      el.addEventListener('mousemove', e => { if (TT.style.display !== 'block') return; let x = e.clientX + 14, y = e.clientY + 14; if (x + TT.offsetWidth > innerWidth - 8) x = e.clientX - TT.offsetWidth - 14; if (y + TT.offsetHeight > innerHeight - 8) y = innerHeight - TT.offsetHeight - 8; TT.style.left = x + 'px'; TT.style.top = y + 'px' });
      el.addEventListener('mouseout', e => { if (e.target.closest('[data-it]')) TT.style.display = 'none' });
      el.querySelectorAll('[data-goz]').forEach(b => b.addEventListener('click', () => { zone = b.dataset.goz; draw() }));
      el.querySelectorAll('[data-map]').forEach(b => b.addEventListener('click', () => { const t = JSON.parse(b.dataset.map); if (window.trainerMap) window.trainerMap(t) }));
      el.querySelectorAll('[data-pin]').forEach(b => b.addEventListener('click', () => { const sec = b.closest('.zs'); const pn = sec && sec.querySelector('.pn[data-pid="' + b.dataset.pin + '"]'); if (!pn) return; sec.querySelectorAll('.pn.hl').forEach(x => x.classList.remove('hl')); pn.classList.remove('off'); void pn.offsetWidth; pn.classList.add('hl'); const mw = pn.parentElement; const r = mw.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) mw.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }));
      el.querySelectorAll('.mapw[data-s]').forEach(mw => zoomSet(mw, +mw.dataset.s > 1.2));
      el.querySelectorAll('[data-zt]').forEach(b => b.addEventListener('click', () => zoomSet(document.getElementById(b.dataset.zt), b.dataset.zv === '1')));
      el.querySelectorAll('[data-pk]').forEach(c => { if (c.tagName === 'INPUT') c.addEventListener('change', () => c.closest('.zs').querySelectorAll('.pn[data-pk="' + c.dataset.pk + '"]').forEach(p => p.classList.toggle('off', !c.checked))) });
      const ifr = el.querySelector('#zgskin'); if (ifr) addEventListener('message', e => { if (e.data && e.data.skp && e.source === ifr.contentWindow) ifr.style.height = (e.data.skp + 10) + 'px' });
      nodes();
    }

    function nodes() {
      const sec = root.querySelector('#zgnodes'); if (!sec) return;
      get('data/zones/' + zone + '.json').then(N => {
        if (!N || (!Object.keys(N.ore || {}).length && !Object.keys(N.herb || {}).length)) { sec.innerHTML = '<h3>⛏️ Ore and 🌿 herbs</h3><p class="sub">No ore or herb spots in this zone.</p>'; return }
        const SKL = { 'Copper Vein': 1, 'Tin Vein': 65, 'Silver Vein': 75, 'Ooze Covered Silver Vein': 75, 'Incendicite Mineral Vein': 65, 'Lesser Bloodstone Deposit': 75, 'Iron Deposit': 125, 'Indurium Mineral Vein': 150, 'Gold Vein': 155, 'Ooze Covered Gold Vein': 155, 'Mithril Deposit': 175, 'Ooze Covered Mithril Deposit': 175, 'Truesilver Deposit': 230, 'Ooze Covered Truesilver Deposit': 230, 'Dark Iron Deposit': 230, 'Small Thorium Vein': 245, 'Ooze Covered Thorium Vein': 245, 'Rich Thorium Vein': 275, 'Ooze Covered Rich Thorium Vein': 275, 'Peacebloom': 1, 'Silverleaf': 1, 'Earthroot': 15, 'Mageroyal': 50, 'Briarthorn': 70, 'Stranglekelp': 85, 'Bruiseweed': 100, 'Wild Steelbloom': 115, 'Grave Moss': 120, 'Kingsblood': 125, 'Liferoot': 150, 'Fadeleaf': 160, 'Goldthorn': 170, "Khadgar's Whisker": 185, 'Wintersbite': 195, 'Firebloom': 205, 'Purple Lotus': 210, "Arthas' Tears": 220, 'Sungrass': 230, 'Blindweed': 235, 'Ghost Mushroom': 245, 'Gromsblood': 250, 'Golden Sansam': 260, 'Dreamfoil': 270, 'Mountain Silversage': 280, 'Plaguebloom': 285, 'Icecap': 290, 'Black Lotus': 300 };
        const mi = prof('Mining'), he = prof('Herbalism');
        let kind = store(K + 'k') || (mi ? 'ore' : he ? 'herb' : (Object.keys(N.ore || {}).length ? 'ore' : 'herb'));
        if (!Object.keys(N[kind] || {}).length) kind = kind === 'ore' ? 'herb' : 'ore';
        const types = Object.keys(N[kind] || {}).sort((a, b) => SKL[a] - SKL[b]);
        const P = kind === 'ore' ? mi : he;
        const off = new Set(JSON.parse(store(K + 'off') || '[]'));
        const NC = { 'Copper Vein': '#c87533', 'Tin Vein': '#a3a39a', 'Silver Vein': '#e3e6ee', 'Ooze Covered Silver Vein': '#e3e6ee', 'Incendicite Mineral Vein': '#ff7f50', 'Lesser Bloodstone Deposit': '#9b1b30', 'Iron Deposit': '#6e6e6e', 'Indurium Mineral Vein': '#7a8b99', 'Gold Vein': '#ffd700', 'Ooze Covered Gold Vein': '#ffd700', 'Mithril Deposit': '#6fa8dc', 'Ooze Covered Mithril Deposit': '#6fa8dc', 'Truesilver Deposit': '#f4f4ff', 'Ooze Covered Truesilver Deposit': '#f4f4ff', 'Dark Iron Deposit': '#3a2a2a', 'Small Thorium Vein': '#3cb371', 'Ooze Covered Thorium Vein': '#3cb371', 'Rich Thorium Vein': '#1f7a4d', 'Ooze Covered Rich Thorium Vein': '#1f7a4d',
          'Peacebloom': '#f7f3c9', 'Silverleaf': '#c3ccd6', 'Earthroot': '#8b5a2b', 'Mageroyal': '#c04080', 'Briarthorn': '#a0412d', 'Stranglekelp': '#2e8b57', 'Bruiseweed': '#7b4fa0', 'Wild Steelbloom': '#8fa3b3', 'Grave Moss': '#556b2f', 'Kingsblood': '#c0392b', 'Liferoot': '#6b8e23', 'Fadeleaf': '#b8b0d8', 'Goldthorn': '#d4a017', "Khadgar's Whisker": '#3ea0a0', 'Wintersbite': '#a8d8f0', 'Firebloom': '#ff6a1a', 'Purple Lotus': '#8e44ad', "Arthas' Tears": '#7fa8d8', 'Sungrass': '#f4d03f', 'Blindweed': '#6d5f8a', 'Ghost Mushroom': '#dde9e3', 'Gromsblood': '#8b1a1a', 'Golden Sansam': '#f1c40f', 'Dreamfoil': '#5dade2', 'Mountain Silversage': '#a9b8c2', 'Plaguebloom': '#9acd32', 'Icecap': '#e0f4ff', 'Black Lotus': '#1a1a1a' };
        const col = {}; types.forEach((t, i) => col[t] = NC[t] || ZCOL[i % ZCOL.length]);
        const dots = types.filter(t => !off.has(t)).map(t => N[kind][t].map(p => `<span class="dot" style="left:${p[0]}%;top:${p[1]}%;background:${col[t]}" title="${esc(t)} (${p[0]}, ${p[1]})"></span>`).join('')).join('');
        sec.innerHTML = `<h3>${kind === 'ore' ? '⛏️ Ore' : '🌿 Herbs'} in ${esc(Z[zone])}</h3><div class="chips"><button type="button" data-k="ore" class="${kind === 'ore' ? 'on' : ''}"${Object.keys(N.ore || {}).length ? '' : ' disabled'}>⛏️ Ore${mi ? ` (you: ${mi.cur})` : ''}</button><button type="button" data-k="herb" class="${kind === 'herb' ? 'on' : ''}"${Object.keys(N.herb || {}).length ? '' : ' disabled'}>🌿 Herbs${he ? ` (you: ${he.cur})` : ''}</button></div>
<div class="ngrid"><div><div class="nall"><button type="button" data-all="1">Select all</button><button type="button" data-all="0">Deselect all</button></div><div class="nodes">${types.map(t => { const c = P ? skillColor(SKL[t], P.cur) : ''; return `<label class="${c === 'no' ? 'no' : ''}" title="Needs ${SKL[t]} skill"><input type="checkbox" data-t="${esc(t)}" ${off.has(t) ? '' : 'checked'}><i style="background:${col[t]}"></i>${esc(t)} <span class="gv">${SKL[t]}${P ? (c === 'no' ? ' · too low' : c === 'grey' ? ' · no skill-ups' : ' · ' + c) : ''}</span></label>` }).join('')}</div></div>
<div class="mapw"><img src="${MAP(zone)}" alt="Map of ${esc(Z[zone])}">${dots}</div></div>
<p class="sub" style="margin-top:6px">Each dot is a spot where that ${kind === 'ore' ? 'vein' : 'herb'} can appear. ${kind === 'ore' ? 'Veins share spots, so the same dot can be copper one time and tin the next. ' : ''}Skill numbers are the Classic requirements.${P ? ' Colors: orange always gives a skill point, yellow usually, green rarely, grey never.' : ''}</p>`;
        sec.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { store(K + 'k', b.dataset.k); nodes() }));
        sec.querySelectorAll('[data-all]').forEach(b => b.addEventListener('click', () => { types.forEach(t => b.dataset.all === '1' ? off.delete(t) : off.add(t)); store(K + 'off', JSON.stringify([...off])); nodes() }));
        sec.querySelectorAll('[data-t]').forEach(c => c.addEventListener('change', () => { c.checked ? off.delete(c.dataset.t) : off.add(c.dataset.t); store(K + 'off', JSON.stringify([...off])); nodes() }));
      });
    }
    draw();
  };
})();
