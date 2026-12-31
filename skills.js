/* Class skills tab, shared by the character guides.
   Spells and training costs: Wowhead WoW Forever class ability lists (trainer source).
   Trainer names and map spots: QuestieDB (WoW Forever data), https://github.com/Questie/QuestieDB (GPLv3).
   Usage: skillsTab(rootEl, {cls:'Shaman', level:24}) */
(function () {
  const BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '') || 'https://zedward88.github.io/Wow-Character-Guides/';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = c => { c = c || 0; const g = Math.floor(c / 10000), s = Math.floor(c % 10000 / 100), k = c % 100; return [g ? `<span class="skg">${g}g</span>` : '', s ? `<span class="sks">${s}s</span>` : '', k || (!g && !s) ? `<span class="skc">${k}c</span>` : ''].filter(Boolean).join(' ') };
  let DATA = null, LOADING = null;
  const load = () => DATA ? Promise.resolve(DATA) : (LOADING = LOADING || fetch(BASE + 'data/class_skills.json?v=1').then(r => r.json()).then(d => (DATA = d)));
  const FL = {
    talent: ['🧠', 'Only if you took this talent. Not in the totals.'],
    pet: ['🐾', 'Your pet learns this from a Pet Trainer. Not in the class totals.'],
    quest: ['📜', 'Rank 1 comes from your class quest; this rank is from the trainer.'],
    other: ['❔', 'Trainers sell this rank only if you already have rank 1. Not in the totals.']
  };
  const CSS = `.sk{font:14px/1.45 system-ui,sans-serif}.sk .skhd{display:flex;flex-wrap:wrap;gap:10px;margin:4px 0 12px}.sk .skst{flex:1 1 180px;background:#1b2433;color:#fff;border-radius:8px;padding:10px 12px}.sk .skst b{display:block;font-size:22px;line-height:1.2}.sk .skst b span{color:#ffd56a}.sk .skst .skl{font-size:12px;opacity:.85}
.sk h3{font:800 14.5px/1.3 Inter,system-ui,sans-serif;color:#1b2433;text-transform:uppercase;letter-spacing:.05em;border-bottom:2px solid #c9a24a;padding-bottom:4px;margin:16px 0 8px}
.sk .sktr{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px 12px}.sk .sktr div{padding:5px 8px;border:1px solid rgba(127,127,127,.25);border-radius:6px}.sk .sktr .cap{border-color:#c9a24a;background:#fff8e6}
.sk .sktr a{font-weight:700;cursor:pointer;text-decoration:underline}.sk .sktr small{display:block;opacity:.7}.sk .tag{font-size:10.5px;font-weight:800;background:#c9a24a;color:#14110c;border-radius:3px;padding:0 5px;margin-left:4px}
.sk table{border-collapse:collapse;width:100%}.sk th{text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:.04em;border-bottom:2px solid #c9a24a;padding:6px}.sk td{border-bottom:1px solid rgba(127,127,127,.2);padding:6px;vertical-align:top}
.sk td.lv{font-weight:800;font-size:16px;width:46px}.sk td.ct,.sk td.rn{white-space:nowrap;font-weight:700;width:96px}.sk td.rn{opacity:.75;font-weight:600}
.sk .sp{display:inline-block;margin:2px 6px 2px 0;padding:1px 7px;border-radius:4px;background:rgba(127,127,127,.1)}.sk .sp i{font-style:normal;opacity:.65;font-size:12px}.sk .sp.f{opacity:.6}.sk .sp .new{color:#1a7f00;font-weight:800;font-size:10.5px;margin-left:3px}
.sk tr.done td{opacity:.5}.sk tr.next td{background:#fff1c9}.sk tr.next td.lv::after{content:'Next';display:block;font-size:10px;font-weight:800;color:#7a5200}
.sk .skg{color:#a8780f}.sk .sks{color:#6b6b6b}.sk .skc{color:#8a4b1e}.sk .lg{font-size:12.5px;opacity:.85;margin:6px 0}.sk .lg span{margin-right:12px}.sk .skf{display:flex;gap:6px;margin:6px 0}.sk .skf button{font:700 12px/1 system-ui;border:1px solid #c9a24a;background:#fff;border-radius:5px;padding:6px 9px;cursor:pointer}.sk .skf button[aria-pressed=true]{background:#1f3a6b;color:#fff;border-color:#1f3a6b}
@media(max-width:600px){.sk th,.sk td{padding:6px 4px}.sk td.ct,.sk td.rn{white-space:normal;width:auto}.sk td.lv{width:34px}}`;
  const addCss = () => { if (document.getElementById('skcss')) return; const s = document.createElement('style'); s.id = 'skcss'; s.textContent = CSS; document.head.appendChild(s) };
  const trBox = (list, title) => !list || !list.length ? '' : `<h3>${title}</h3><div class="sktr">${list.map(t => `<div class="${t.cap ? 'cap' : ''}"><a class="skmap" data-v="${esc(JSON.stringify({ n: t.n, sub: t.sub, zn: t.zn, z: t.z, x: t.x, y: t.y, id: t.id }))}">📍 ${esc(t.n)}</a>${t.cap ? '<span class="tag">City</span>' : ''}<small>${esc(t.zn)} · ${t.x}, ${t.y}</small></div>`).join('')}</div>`;
  const sp = e => { const f = e.f && FL[e.f]; return `<span class="sp${e.f && e.f !== 'quest' ? ' f' : ''}" title="${esc(f ? f[1] : '')}">${f ? f[0] + ' ' : ''}${esc(e.n)}${e.r ? ` <i>${e.r === 1 ? 'new' : 'rank ' + e.r}</i>` : e.k ? ` <i>${esc(e.k)}</i>` : ' <i>new</i>'} · ${money(e.c)}</span>` };

  window.skillsTab = (root, o) => {
    if (!root) return; addCss(); root.innerHTML = '<div class="sk">Loading class skills…</div>';
    load().then(D => {
      const C = D.c[o.cls]; if (!C) { root.innerHTML = '<div class="sk">No skill list for this class yet.</div>'; return }
      const lvl = +o.level || 1, L = C.levels;
      const next = L.find(x => x.l > lvl) || null, cur = L.filter(x => x.l <= lvl).pop();
      const max = L[L.length - 1].l;
      const left = L.filter(x => x.l > lvl).reduce((a, x) => a + x.t, 0);
      let showAll = false;
      const draw = () => {
        const rows = L.filter(x => showAll || x.l >= (cur ? cur.l : 1)).map(x => `<tr class="${x.l < (cur ? cur.l : 0) ? 'done' : next && x.l === next.l ? 'next' : ''}"><td class="lv">${x.l}</td><td>${x.s.map(sp).join('')}${x.pt ? `<div class="lg">🐾 Pet trainer at this level: ${money(x.pt)}</div>` : ''}</td><td class="ct">${money(x.t)}</td><td class="rn">${money(x.run)}</td></tr>`).join('');
        root.innerHTML = `<div class="sk">
<div class="skhd"><div class="skst"><b>${next ? money(next.t) : '—'}</b><span class="skl">${next ? `Next training: level ${next.l}` : 'All trained to ' + max}</span></div>
<div class="skst"><b>${money(left)}</b><span class="skl">Left to train, level ${lvl + 1} to ${max}</span></div>
<div class="skst"><b>${money(L[L.length - 1].run)}</b><span class="skl">All class skills, 1 to ${max}</span></div></div>
${trBox(C.tr, `${esc(o.cls)} trainers (Alliance)`)}${o.cls === 'Hunter' ? trBox(C.pet, 'Pet trainers (Alliance)') : ''}
<p class="lg">Every ${esc(o.cls)} trainer teaches every rank. Trainers in a capital city (gold boxes) are the easiest to reach.</p>
<h3>Skills by level</h3>
<div class="lg">${Object.values(FL).map(f => `<span>${f[0]} ${esc(f[1])}</span>`).join('')}<span><i>new</i> = a skill you don't have yet</span></div>
<div class="skf"><button type="button" data-a="0" aria-pressed="${!showAll}">From my level</button><button type="button" data-a="1" aria-pressed="${showAll}">All levels 1–${max}</button></div>
<table><thead><tr><th>Level</th><th>Skills to train</th><th>Cost</th><th>Total so far</th></tr></thead><tbody>${rows}</tbody></table>
<p class="lg">Costs are what the trainer charges with no reputation discount. Data: Wowhead (WoW Forever) for skills and costs; QuestieDB for trainers.</p></div>`;
        root.querySelectorAll('.skf button').forEach(b => b.onclick = () => { showAll = b.dataset.a === '1'; draw() });
      };
      draw();
      root.onclick = e => { const a = e.target.closest('.skmap'); if (a && window.trainerMap) window.trainerMap(JSON.parse(a.dataset.v)) };
    }).catch(() => { root.innerHTML = '<div class="sk">Could not load the class skills list. Refresh to try again.</div>' });
  };
})();
