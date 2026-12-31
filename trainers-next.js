/* Where to train each profession, shared by the character guides.
   Trainer names, titles and map spots: QuestieDB (WoW Forever data), https://github.com/Questie/QuestieDB (GPLv3). Maps: Wowhead.
   Usage: in the Professions tab, trainerBox('Mining', {cur:45, cap:75}) returns a box; it fills in once data/trainers.json loads. */
(function () {
  const BASE = 'https://zedward88.github.io/Wow-Character-Guides/';
  /* map zoom helper (mapzoom.js), loaded once from the same folder as this file */
  const MZBASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  const mzReady = cb => { if (window.MZ) return cb(); (window.MZQ = window.MZQ || []).push(cb); if (!document.getElementById('mz-js') && MZBASE) { const s = document.createElement('script'); s.id = 'mz-js'; s.src = MZBASE + 'mapzoom.js?v=2'; s.onload = () => (window.MZQ || []).splice(0).forEach(f => f()); document.head.appendChild(s) } };
  mzReady(() => { });
  const MAP = z => 'https://wow.zamimg.com/images/wow/classicplus/maps/enus/zoom/' + z + '.jpg';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let DATA = null, loading = null, REC = null, rloading = null;
  const loadRec = () => REC ? Promise.resolve(REC) : rloading || (rloading = fetch(BASE + 'data/recipes.json').then(r => r.json()).then(d => (REC = d)));
  const money = c => { c = +c || 0; const g = Math.floor(c / 10000), s = Math.floor(c % 10000 / 100), k = c % 100; return (g ? g + 'g ' : '') + (s ? s + 's ' : '') + (k || (!g && !s) ? k + 'c' : '') };
  const CRAFT = ['Alchemy', 'Blacksmithing', 'Enchanting', 'Engineering', 'Leatherworking', 'Tailoring'];
  const RANKS = [null, 'Apprentice', 'Journeyman', 'Expert', 'Artisan'];
  const RULE = { 2: 'skill 50 and level 10', 3: 'skill 125 and level 20', 4: 'skill 200 and level 35' };
  const CAPITAL = { 'Ironforge': 0, 'Stormwind': 1, 'Darnassus': 2 };
  const CSS = `
.trn.trx{padding:8px 12px;margin:8px 0 10px}.trn.trx .nx{margin:0}.trn .trall{margin-left:6px}
.trn{margin:10px 0 14px;padding:12px 14px;border:1px solid var(--line,#ccd);border-radius:12px;background:var(--panel,#fff)}
.trn h3{margin:0 0 4px;font-size:16px}.trn .nx{margin:0 0 8px}

.trn .rks{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 8px}.trn .rks button{background:var(--panel,#fff);color:inherit;border:1px solid var(--line,#ccd);text-align:left;line-height:1.2}.trn .rks button small{display:block;color:var(--mute,#667);font-size:11px}.trn .rks button.on{background:#173d73;color:#fff;border-color:#173d73}.trn .rks button.on small{color:#cfe0ff}
.trn .nx .go{margin-left:6px;padding:3px 9px}
.trn ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:6px}
.trn li{display:flex;gap:8px;align-items:center;justify-content:space-between;border:1px solid var(--line,#e3e6ee);border-radius:8px;padding:6px 8px}
.trn li.no{opacity:.55}.trn li b{display:block}.trn li small{color:var(--mute,#667)}
.trn button{border:1px solid #173d73;background:#173d73;color:#fff;border-radius:8px;padding:5px 10px;font:inherit;font-size:13px;cursor:pointer;white-space:nowrap}
.trn .more{background:none;color:inherit;border-color:var(--line,#ccd);margin-top:8px}
.rtb{width:100%;border-collapse:collapse;font-size:14px}.rtb td,.rtb th{padding:6px 8px;border-bottom:1px solid var(--line,#e3e6ee);text-align:left;vertical-align:top}.rtb tr.up td{opacity:.7}.rtb small{color:var(--mute,#667)}.rtb .mpb{padding:2px 8px;font-size:12px;margin:2px 0}
.trm{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px}
.trm .box{background:var(--panel,#fff);color:var(--ink,#123);border-radius:12px;max-width:min(920px,96vw);max-height:94vh;overflow:auto;padding:12px}
.trm .hd{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin-bottom:8px}
.trm .hd button{border:0;background:#173d73;color:#fff;border-radius:8px;padding:6px 12px;font:inherit;cursor:pointer}
.trm .mp{position:relative;line-height:0;overflow:hidden;border-radius:8px}.trm .mp img{width:100%;height:auto;border-radius:8px}
.trm .pin{position:absolute;width:26px;height:26px;margin:-26px 0 0 -13px;line-height:normal;font-size:24px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.7))}
.trm .pin::after{content:'';position:absolute;left:3px;top:20px;width:20px;height:8px;border-radius:50%;border:3px solid #ffd34d;animation:trp 1.4s infinite}
@keyframes trp{0%,100%{opacity:1}50%{opacity:.2}}
`;
  function load() {
    if (DATA) return Promise.resolve(DATA);
    return loading || (loading = fetch(BASE + 'data/trainers.json').then(r => r.json()).then(d => (DATA = d)));
  }
  /* Ranks a trainer really teaches: t.r from the data. Without it, the title of a crafting trainer is one rank above what they teach ('Expert' teaches Journeyman). */
  const ranksOf = t => t.r || (!CRAFT.includes(t.p) ? (SEC[t.p] ? [1, 2] : [1, 2, 3, 4]) : t.sub.includes('Master') ? [4] : t.sub.includes('Artisan') ? [3] : t.sub.includes('Expert') ? [2] : t.sub.includes('Journeyman') ? [1] : []);
  const teachTxt = t => { const r = ranksOf(t); return t.spec ? 'Specialty recipes only' : r.length === 4 ? 'Teaches every rank' : r.length ? 'Teaches ' + r.map(x => RANKS[x]).join(' and ').replace(/^(.*) and (.*) and /, '$1, $2 and ') : '' };
  function nextRank(cap) { return cap <= 75 ? 2 : cap <= 150 ? 3 : cap <= 225 ? 4 : 0 }
  const INFO0 = { 1: [1, 5, 75], 2: [50, 10, 150], 3: [125, 20, 225], 4: [200, 35, 300] }, GATHER = ['Skinning', 'Mining', 'Herbalism'];
  // Gathering ranks have no level requirement in WoW Forever's trainer lists; the Artisan quests for Cooking, First Aid and Fishing need skill 225
  const infoOf = p => GATHER.includes(p) ? { 1: [1, 0, 75], 2: [50, 0, 150], 3: [125, 0, 225], 4: [200, 0, 300] } : SEC[p] ? Object.assign({}, INFO0, { 4: [225, 35, 300] }) : INFO0;
  const SEC = {
    'Cooking': { 3: { book: 'Expert Cookbook', item: 16072, who: { n: 'Shandrina', sub: 'Sells the Expert Cookbook', z: 331, zn: 'Ashenvale', x: 49.48, y: 67.09, id: 3955 } }, 4: { quest: 'Clamlette Surprise', qid: 6610, lv: 35, who: { n: 'Dirge Quikcleave', sub: 'Gives the Artisan Cooking quest', z: 440, zn: 'Tanaris (Gadgetzan)', x: 52.63, y: 28.11, id: 8125 } } },
    'First Aid': { 3: { book: 'Expert First Aid - Under Wraps', item: 16084, who: { n: 'Deneb Walker', sub: 'Sells the Expert First Aid book', z: 45, zn: 'Arathi Highlands (Stromgarde)', x: 26.97, y: 58.83, id: 2805 } }, 4: { quest: 'Triage', qid: 6624, lv: 35, who: { n: 'Doctor Gustaf VanHowzen', sub: 'Gives the Artisan First Aid quest', z: 15, zn: 'Dustwallow Marsh (Theramore)', x: 67.76, y: 48.97, id: 12939 } } },
    'Fishing': { 3: { book: 'Expert Fishing - The Bass and You', item: 16083, lv: 20, who: { n: 'Old Man Heming', sub: 'Sells the Expert Fishing book', z: 33, zn: 'Stranglethorn Vale (Booty Bay)', x: 27.42, y: 77.16, id: 2626 } }, 4: { quest: 'Nat Pagle, Angler Extreme', qid: 6607, lv: 35, who: { n: 'Nat Pagle', sub: 'Gives the Artisan Fishing quest', z: 15, zn: 'Dustwallow Marsh', x: 58.61, y: 60.06, id: 12919 } } } };
  const secHow = (p, r) => { const x = SEC[p] && SEC[p][r]; if (!x) return ''; const INFO = infoOf(p); return x.book ? `${RANKS[r]} ${esc(p)} isn't taught by trainers. At skill ${INFO[r][0]}${x.lv ? ' and level ' + x.lv : ''}, buy the book <a href="https://www.wowhead.com/forever/item=${x.item}" target="_blank" rel="noopener"><b>${esc(x.book)}</b></a> from <b>${esc(x.who.n)}</b> in ${esc(x.who.zn)} and read it.` : `${RANKS[r]} ${esc(p)} isn't taught by trainers. At skill ${INFO[r][0]} and level ${x.lv}, do the quest <a href="https://www.wowhead.com/forever/quest=${x.qid}" target="_blank" rel="noopener"><b>${esc(x.quest)}</b></a> from <b>${esc(x.who.n)}</b> in ${esc(x.who.zn)}.` };
  // Short "next rank" box shown on every section of a profession (the full list stays on Where to train).
  function fillMini(el, p, cur, cap, list) {
    const INFO = infoOf(p);
    const need = nextRank(cap), craft = CRAFT.includes(p); let lvl = 0; try { lvl = (typeof ARM !== 'undefined' && ARM.level) || 0 } catch (e) { }
    const all = `<button type="button" class="trall">All ${esc(p)} trainers →</button>`;
    if (!need) { el.innerHTML = `<p class="nx">📍 <b>You have the top rank of ${esc(p)}</b> (${cur}/${cap}). ${all}</p>`; return }
    const [sk, lv] = INFO[need]; const ready = cur >= sk && (!lvl || lvl >= lv);
    const when = ready ? `<b>You can get it now.</b>` : `At skill ${sk}${lv > 1 ? ' and level ' + lv : ''} (you're at ${cur}${lvl ? ', level ' + lvl : ''}).`;
    const sec = SEC[p] && SEC[p][need];
    let how, who;
    if (sec) { how = secHow(p, need); who = sec.who }
    else { const t = list.find(t => ranksOf(t).includes(need)); who = t; how = t ? `Train it with <b>${esc(t.n)}</b> (${esc(t.sub)}) in ${esc(t.zn)}${craft ? '' : ', or any city trainer'}.` : 'Ask a city guard for the nearest trainer.' }
    const pin = who && who.x != null ? ` <button type="button" class="mpb2" data-v='${esc(JSON.stringify(who))}'>📍 Map</button>` : '';
    el.innerHTML = `<p class="nx">📍 <b>Next: ${RANKS[need]} ${esc(p)}</b>, up to ${INFO[need][2]} skill. ${when} ${how}${pin} ${all}</p>`;
  }
  function fill(el) {
    const p = el.dataset.p, cur = +el.dataset.cur || 0, cap = +el.dataset.cap || 75;
    if (el.dataset.mini) { fillMini(el, p, cur, cap, DATA.filter(t => t.p === p).sort((a, b) => ((CAPITAL[a.zn] ?? 9) - (CAPITAL[b.zn] ?? 9)) || a.zn.localeCompare(b.zn))); return }
    const list = DATA.filter(t => t.p === p).sort((a, b) => ((CAPITAL[a.zn] ?? 9) - (CAPITAL[b.zn] ?? 9)) || a.zn.localeCompare(b.zn));
    if (!list.length) { el.innerHTML = `<h3>📍 Where to train ${esc(p)}</h3><p class="note">No Alliance trainer spots in the data yet. Ask a city guard: they can mark trainers on your map.</p>`; return }
    const need = nextRank(cap), craft = CRAFT.includes(p), INFO = infoOf(p);
    let lvl = 0; try { lvl = (typeof ARM !== 'undefined' && ARM.level) || 0 } catch (e) { }
    const have = need ? need - 1 : 4;
    const sel = +(el.dataset.sel || 0);
    const [sk, lv, cp] = INFO[sel || have];
    const ready = sel === need && cur >= sk && (!lvl || lvl >= lv);
    const chips = `<button type="button" class="rk${sel === 0 ? ' on' : ''}" data-rk="0">All trainers<small>every rank</small></button>` + [1, 2, 3, 4].map(r => `<button type="button" class="rk${r === sel ? ' on' : ''}" data-rk="${r}">${r === have ? '★ ' : ''}${RANKS[r]}${r === have ? ' · you' : r === need ? ' · next' : ''}<small>${r === 1 ? 'skill 1–75' : 'skill ' + INFO[r - 1][2] + '→' + INFO[r][2]}</small></button>`).join('');
    let nx = (sel === have || sel === 0) ? `★ <b>You're ${RANKS[have]}</b> (${cur}/${cap} skill).` + (need ? (cur >= INFO[need][0] && (!lvl || lvl >= INFO[need][1]) ? (SEC[p] && SEC[p][need] ? ` <b>You can get ${RANKS[need]} now</b>, which lets you go up to ${INFO[need][2]}. ` + secHow(p, need) : ` <b>You can train ${RANKS[need]} now</b>, which lets you go up to ${INFO[need][2]}.`) : (SEC[p] && SEC[p][need] ? ` Next is ${RANKS[need]}. ` + secHow(p, need) : ` Next is ${RANKS[need]} at skill ${INFO[need][0]}${INFO[need][1] ? ' and level ' + INFO[need][1] : ''}.`)) + ` <button type="button" class="go" data-rk="${need}">${SEC[p] && SEC[p][need] ? 'Where to get ' + RANKS[need] : 'Show ' + RANKS[need] + ' trainers'}</button>` : ' That is the top rank.') : `<b>${RANKS[sel]}</b>: learn it at ${sel === 1 ? (lv ? 'level ' + lv + ' (no skill needed)' : 'any level (no skill needed)') : 'skill ' + sk + (lv ? ' and level ' + lv : '')}. It lets you go up to ${cp} skill.`;
    if (sel === have || sel === 0) { } else if (ready) nx += ` <b>You can train it now</b> (you're at ${cur} skill${lvl ? ', level ' + lvl : ''}).`;
    else if (sel < have) nx += ` You already have this rank.`;
    else if (sel === need) nx += ` You're at ${cur} skill${lvl ? ', level ' + lvl : ''}.`;
    if (SEC[p] && sel >= 3) nx = (sel === have ? `★ <b>You're ${RANKS[have]}</b> (${cur}/${cap} skill). ` : '') + secHow(p, sel) + (sel === 4 ? '' : ` It lets you go up to ${INFO[sel][2]}.`);
    else if (SEC[p]) nx += ` Trainers only teach Apprentice and Journeyman ${esc(p)}. Expert comes from a book and Artisan from a quest.`;
    else if (!craft) nx += ` Full ${esc(p)} trainers teach every rank, so the same people show up at each one. The junior trainers in the starting areas only teach Apprentice.`;
    else if (sel >= 2) nx += ` A crafting trainer's title is one rank above what they teach, so ${sel === 2 ? 'an Expert teaches Journeyman' : sel === 3 ? 'an Artisan teaches Expert' : 'a Master teaches Artisan'}.`;
    const teaches = t => sel === 0 ? true : ranksOf(t).includes(sel);
    const secSrc = SEC[p] && sel >= 3 && SEC[p][sel];
    const rows = secSrc ? [] : list.filter(teaches);
    const li = t => `<li><span><b>${esc(t.n)}</b><small>${esc(t.sub)} · ${esc(t.zn)}${t.x != null ? ` ${Math.round(t.x)}, ${Math.round(t.y)}` : ''}</small>${sel === 0 && teachTxt(t) ? `<small style="display:block">${teachTxt(t)}</small>` : ''}</span>${t.x != null ? `<button type="button" data-tr="${DATA.indexOf(t)}">📍 Map</button>` : ''}</li>`;
    const top = rows, rest = [];
    const secLi = secSrc ? `<ul><li><span><b>${esc(secSrc.who.n)}</b><small>${esc(secSrc.who.sub)} · ${esc(secSrc.who.zn)} ${Math.round(secSrc.who.x)}, ${Math.round(secSrc.who.y)}</small></span><button type="button" class="mpb2" data-v='${esc(JSON.stringify(secSrc.who))}'>📍 Map</button></li></ul>` : '';
    el.innerHTML = `<h3>📍 Where to train ${esc(p)}${REC && REC[p] ? ` <button type="button" class="rcb" data-p="${esc(p)}" style="float:right">🛒 Recipes to buy</button>` : ''}</h3><div class="rks">${chips}</div><p class="nx">${nx}</p>${secLi ? secLi : rows.length ? `<ul>${top.map(li).join('')}</ul>${rest.length ? `<ul class="rest" style="display:none;margin-top:6px">${rest.map(li).join('')}</ul><button type="button" class="more">Show ${rest.length} more trainers</button>` : ''}` : '<p class="note">No Alliance trainer for this rank in the data.</p>'}<p class="note" style="margin:8px 0 0">Trainer spots from QuestieDB (WoW Forever data). Maps from Wowhead.</p>`;
  }
  function recipes(p, cur, cap, mode) {
    const L = (REC[p] || []);
    const pick = mode === 'now' ? L.filter(r => r.sk <= cur) : mode === 'soon' ? L.filter(r => r.sk > cur && r.sk <= Math.min(300, cur + 50)) : L;
    const m = document.querySelector('.trm.rc') || document.createElement('div'); m.className = 'trm rc';
    const chip = (k, t) => `<button type="button" class="rk${mode === k ? ' on' : ''}" data-rm="${k}">${t}</button>`;
    m.innerHTML = `<div class="box" role="dialog" aria-label="${esc(p)} recipes to buy"><div class="hd"><div><b>🛒 ${esc(p)} recipes you can buy</b><br><span class="note">You're at ${cur} skill. These are sold by vendors (trainer recipes aren't listed here).</span></div><button type="button" class="x">Close</button></div>
<div class="trn" style="margin:0;border:0;padding:0"><div class="rks">${chip('now', 'You can learn now')}${chip('soon', 'Next 50 skill')}${chip('all', 'All ' + L.length)}</div>
${pick.length ? `<table class="rtb"><thead><tr><th>Skill</th><th>Recipe</th><th>Price</th><th>Sold by</th></tr></thead><tbody>${pick.map(r => `<tr class="${r.sk > cur ? 'up' : ''}"><td>${r.sk}</td><td><a href="https://www.wowhead.com/forever/item=${r.id}" target="_blank" rel="noopener">${esc(r.n)}</a></td><td>${money(r.c)}</td><td>${r.v.map(v => `<div><b>${esc(v.n)}</b> <small>${esc(v.zn)} ${Math.round(v.x)}, ${Math.round(v.y)}</small> <button type="button" class="mpb" data-v='${esc(JSON.stringify({ n: v.n, sub: v.sub || 'Vendor', z: v.z, zn: v.zn, x: v.x, y: v.y, id: v.id }))}'>📍 Map</button></div>`).join('')}</td></tr>`).join('')}</tbody></table>` : '<p class="note">No vendor recipes in this range.</p>'}
<p class="note">Recipe vendors from QuestieDB (WoW Forever data); skill and price from Blizzard's item data. Some vendor recipes are limited stock.</p></div></div>`;
    if (!m.isConnected) {
      m.addEventListener('click', e => {
        if (e.target === m || e.target.closest('.x')) { m.remove(); return }
        const c = e.target.closest('[data-rm]'); if (c) { recipes(p, cur, cap, c.dataset.rm); return }
        const b = e.target.closest('.mpb'); if (b) popup(JSON.parse(b.dataset.v));
      });
      document.body.appendChild(m);
    }
  }
  function popup(t) {
    const m = document.createElement('div'); m.className = 'trm';
    m.innerHTML = `<div class="box" role="dialog" aria-label="${esc(t.n)} on the map"><div class="hd"><div><b>${esc(t.n)}</b> · ${esc(t.sub)}<br><span class="note">${esc(t.zn)} at ${t.x.toFixed(1)}, ${t.y.toFixed(1)} · <a href="https://www.wowhead.com/forever/npc=${t.id}" target="_blank" rel="noopener">Wowhead</a></span></div><button type="button">Close</button></div><div class="mp" data-zoom=""><img src="${MAP(t.z)}" alt="Map of ${esc(t.zn)}"><span class="pin" style="left:${t.x}%;top:${t.y}%">📍</span></div></div>`;
    const close = () => { m.remove(); removeEventListener('keydown', key) };
    const key = e => { if (e.key === 'Escape') close() };
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('.hd button')) close() });
    addEventListener('keydown', key);
    document.body.appendChild(m);
  }
  document.addEventListener('click', e => {
    const ta = e.target.closest('.trn .trall'); if (ta) { try { localStorage.setItem('gprofsub', 'train') } catch (x) { } if (window.pmRe) window.pmRe(); else { const t = document.getElementById('t-prof'); if (t) t.click() } return }
    const rb = e.target.closest('.rcb'); if (rb) { const el = rb.closest('.trn'); loadRec().then(() => recipes(rb.dataset.p, +el.dataset.cur || 0, +el.dataset.cap || 75, 'now')); return }
    const b2 = e.target.closest('.trn .mpb2'); if (b2) { popup(JSON.parse(b2.dataset.v)); return }
    const b = e.target.closest('.trn [data-tr]'); if (b && DATA) { popup(DATA[+b.dataset.tr]); return }
    const rk = e.target.closest('.trn [data-rk]'); if (rk && DATA) { const el = rk.closest('.trn'); el.dataset.sel = rk.dataset.rk; fill(el); return }
    const mo = e.target.closest('.trn .more'); if (mo) { const r = mo.parentElement.querySelector('.rest'); const open = r.style.display === 'none'; r.style.display = open ? '' : 'none'; mo.textContent = open ? 'Show fewer' : 'Show ' + r.children.length + ' more trainers' }
  });
  const obs = new MutationObserver(() => { const els = document.querySelectorAll('.trn[data-p]:not([data-done])'); if (!els.length) return; Promise.all([load(), loadRec().catch(() => null)]).then(() => els.forEach(el => { el.dataset.done = 1; fill(el) })) });
  function start() { if (!document.getElementById('trn-css')) { const s = document.createElement('style'); s.id = 'trn-css'; s.textContent = CSS; document.head.appendChild(s) } obs.observe(document.body, { childList: true, subtree: true }); obs.takeRecords(); const els = document.querySelectorAll('.trn[data-p]:not([data-done])'); if (els.length) Promise.all([load(), loadRec().catch(() => null)]).then(() => els.forEach(el => { el.dataset.done = 1; fill(el) })) }
  window.trainerMap = t => popup(t);
  window.trainerNext = (p, P) => `<div class="trn trx" data-mini="1" data-p="${esc(p)}" data-cur="${P && P.cur || 0}" data-cap="${P && P.cap || 75}"><p class="note">📍 Loading where to train…</p></div>`;
  window.trainerBox = (p, P) => `<div class="trn" data-p="${esc(p)}" data-cur="${P && P.cur || 0}" data-cap="${P && P.cap || 75}"><h3>📍 Where to train ${esc(p)}</h3><p class="note">Loading trainers…</p></div>`;
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
})();
