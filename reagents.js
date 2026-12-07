/* Reagents tab: search any crafting material or crafted item and see which recipes use it, in which professions,
   what makes it, and what it's worth today (AH vs vendor). Data: data/reagents.json (WoW Forever client recipe
   data via wago.tools, prices from the US Normal Alliance AH, rebuilt daily). */
(function () {
  const BASE = 'https://zedward88.github.io/Wow-Character-Guides/';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let D = null, USES = null, MAKES = null, wait = null;
  const load = () => wait || (wait = fetch(BASE + 'data/reagents.json?v=1&d=' + new Date().toISOString().slice(0, 13)).then(r => r.json()).then(j => {
    D = j; USES = {}; MAKES = {};
    j.R.forEach((r, k) => { r[5].forEach(([i]) => (USES[i] = USES[i] || []).push(k)); if (r[2]) (MAKES[r[2]] = MAKES[r[2]] || []).push(k) });
    return j;
  }));
  const CSS = `.rg{margin:0 0 18px}.rg .keybox{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:4px 18px;font-size:13px;background:rgba(23,61,115,.05);border:1px solid rgba(23,61,115,.15);border-radius:10px;padding:10px 14px;margin:0 0 12px}
.rg .keybox ul{margin:3px 0 0;padding-left:18px}.rg .keybox li{margin:1px 0}.rg .kb-foot{grid-column:1/-1;font-size:12px;color:var(--muted,#667);margin-top:4px}
.rg .bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 10px}.rg input[type=search]{flex:1 1 320px;font:16px system-ui;padding:10px 14px;border:2px solid #173d73;border-radius:10px}
.rg .chips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}.rg .chip{border:1px solid #c9ccd6;background:#fff;border-radius:999px;padding:4px 12px;font:600 13px system-ui;cursor:pointer}.rg .chip.on{background:#173d73;color:#fff;border-color:#173d73}
.rg .card{border:1px solid var(--line,#e3e3e8);border-radius:10px;padding:10px 14px;margin:0 0 10px;background:var(--card,#fff)}.rg .nm{font-weight:800;font-size:16px}.rg .q1{color:#333}.rg .q2{color:#1a7f00}.rg .q3{color:#0070dd}.rg .q4{color:#a335ee}.rg .q0{color:#777}
.rg .pr{font-size:13px;margin:3px 0 6px}.rg .sec{font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.03em;color:#8a5a00;margin:8px 0 3px}
.rg .uses{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:2px 16px;font-size:13.5px;margin:4px 0 6px 4px}.rg .use{padding:2px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rg details.pg{margin:2px 0}.rg details.pg summary{cursor:pointer;padding:3px 0;font-size:13.5px}.rg details.pg summary:hover{background:rgba(0,0,0,.03)}.rg .pf{display:inline-block;font-size:11px;font-weight:700;border-radius:4px;padding:0 5px;margin-right:6px;background:#eef1f6;color:#33415c}
.rg .sk{color:var(--muted,#667);font-size:12px}.rg .mt{color:var(--muted,#667);font-size:12.5px}.rg .toah{color:#24507a;background:#dde9f5;border:1px solid #b9cfe6;border-radius:4px;padding:0 5px;font-weight:700}.rg .tovn{color:#7a4a12;background:#f3e6d3;border:1px solid #e0c9a6;border-radius:4px;padding:0 5px;font-weight:700}
.rg .coin{display:inline-block;width:10px;height:10px;border-radius:50%;vertical-align:-1px;margin:0 1px 0 2px;box-shadow:inset 0 -1px 0 rgba(0,0,0,.35),0 0 0 1px rgba(0,0,0,.25)}.rg .coin.cg{background:radial-gradient(circle at 35% 30%,#fffbd0,#ffd700 45%,#c99a00)}.rg .coin.cs{background:radial-gradient(circle at 35% 30%,#fff,#d8dde5 45%,#8d949e)}.rg .coin.cc{background:radial-gradient(circle at 35% 30%,#f0b48a,#a0522d 50%,#5e2b0f)}
.rg a.lnk{color:inherit;text-decoration:none;border-bottom:1px dotted rgba(0,0,0,.35);cursor:pointer}.rg .mine{background:#fff1c9;color:#7a5200}`;
  const COIN = k => `<span class="coin c${k[0]}" title="${k}"></span>`;
  const money = c => { c = Math.round(c || 0); const g = Math.floor(c / 10000), s = Math.floor(c / 100) % 100, cc = c % 100; const p = [];
    if (g) p.push(g + COIN('gold')); if (s) p.push(s + COIN('silver')); if ((!g && cc) || !p.length) p.push(cc + COIN('copper')); return `<span style="white-space:nowrap">${p.join(' ')}</span>` };
  const nm = i => (D.items[i] || ['Item ' + i])[0];
  const q = i => (D.items[i] || [0, 1])[1];
  const priceLine = i => { const p = D.price[i]; if (!p) return '<span class="mt">No price data</span>';
    const net = p[1] >= 3 ? Math.round(p[0] * .95) : 0, go = net && net >= p[2] * 1.5;
    return `AH ${p[0] ? '~' + money(p[0]) + ` <span class="mt">(${p[1]} listed)</span>` : '<span class="mt">none listed</span>'} · vendor ${money(p[2])} · ${go ? '<b class="toah">sell on the AH</b>' : '<b class="tovn">vendor it</b>'}` };
  const lnk = i => `<a class="lnk" data-q="${esc(nm(i))}">${esc(nm(i))}</a>`;
  const card = (i, mine) => {
    const uses = (USES[i] || []).map(k => D.R[k]); const makes = (MAKES[i] || []).map(k => D.R[k]);
    const byProf = {}; uses.forEach(r => (byProf[r[0]] = byProf[r[0]] || []).push(r));
    const profs = Object.keys(byProf).sort((a, b) => (mine.includes(b) - mine.includes(a)) || byProf[b].length - byProf[a].length);
    const useHtml = profs.map(pf => { const L = byProf[pf].sort((a, b) => a[4][0] - b[4][0]); const lo = L[0][4][0], hi = Math.max(...L.map(r => r[4][2]));
      return `<details class="pg"${profs.length === 1 || L.length <= 6 ? ' open' : ''}><summary><span class="pf${mine.includes(pf) ? ' mine' : ''}">${esc(pf)}</span><b>${L.length} recipe${L.length > 1 ? 's' : ''}</b>${hi ? ` <span class="sk">· skill ${lo}–${hi}</span>` : ''}</summary><div class="uses">${L.map(r => { const c = r[5].find(x => x[0] === i)[1];
        return `<div class="use">${r[2] ? lnk(r[2]) : esc(r[1])} <span class="sk">· needs ${c}${r[4][2] ? ` · skill ${r[4][0]}–${r[4][2]}` : ''}</span></div>` }).join('')}</div></details>` }).join('');
    const makeHtml = makes.map(r => `<div class="use"><span class="pf${mine.includes(r[0]) ? ' mine' : ''}">${esc(r[0])}</span>${esc(r[1])}${r[3] > 1 ? ' <span class="sk">(makes ' + r[3] + ')</span>' : ''}: <span class="mt">${r[5].map(([x, c]) => c + ' ' + lnk(x)).join(' + ')}</span></div>`).join('');
    return `<div class="card"><div class="nm q${q(i)}">${esc(nm(i))}</div><div class="pr">${priceLine(i)}</div>${uses.length ? `<div class="sec">Used in ${uses.length} recipe${uses.length > 1 ? 's' : ''}${profs.length > 1 ? ' across ' + profs.length + ' professions' : ''}</div>${useHtml}` : ''}${makes.length ? `<div class="sec">How it's made</div>${makeHtml}` : ''}${!uses.length && !makes.length ? '<p class="mt">Not used in any recipe.</p>' : ''}</div>` };
  let st = { q: '', pf: 'All' };
  window.reagentsTab = (el, opt) => {
    opt = opt || {}; const mine = opt.profs || [];
    if (!document.getElementById('rg-css')) { const s = document.createElement('style'); s.id = 'rg-css'; s.textContent = CSS; document.head.appendChild(s) }
    if (!D) { el.innerHTML = '<p class="note">Loading recipes…</p>'; load().then(() => reagentsTab(el, opt)).catch(() => { el.innerHTML = '<p class="note">Couldn\'t load the recipe data. Try again later.</p>' }); return }
    const PROFS = ['All', ...Object.keys(D.R.reduce((a, r) => (a[r[0]] = 1, a), {}))];
    el.innerHTML = `<section class="rg"><h2 style="margin:0 0 6px">Reagents</h2><div class="keybox">
<div><b>What this is</b><ul><li>Every crafting material and crafted item in WoW Forever</li><li>Which recipes use it, in which professions</li><li>How it's made, if it's crafted</li></ul></div>
<div><b>How to use it</b><ul><li>Type part of a name: "copper", "leather", "silk"</li><li>Pick a profession to narrow it down</li><li>Click a profession line to open its recipes</li><li>Click any name to look that one up</li></ul></div>
<div><b>Reading it</b><ul><li><b>needs 6</b>: how many one craft takes</li><li><b>skill 85–115</b>: from yellow to grey for that recipe</li><li><span class="pf mine">Your professions</span> are highlighted and listed first</li></ul></div>
<div><b>Worth</b><ul><li><b class="toah">sell on the AH</b> only when the AH pays at least 50% more than a vendor (after the 5% AH cut)</li><li><b class="tovn">vendor it</b> otherwise</li></ul></div>
<div class="kb-foot">Recipe data from the WoW Forever game files (via wago.tools). Prices: US Normal, Alliance AH, ${esc((D.at || '').replace('T', ' ').replace('Z', ' UTC'))}.</div></div>
<div class="bar"><input type="search" id="rgq" placeholder="Search a material or crafted item, e.g. Copper Bar" value="${esc(st.q)}" autocomplete="off"></div>
<div class="chips">${PROFS.map(p => `<button type="button" class="chip${st.pf === p ? ' on' : ''}${mine.includes(p) ? ' mine' : ''}" data-pf="${esc(p)}">${esc(p)}</button>`).join('')}</div><div id="rgres"></div></section>`;
    const res = el.querySelector('#rgres'), inp = el.querySelector('#rgq');
    const draw = () => {
      const t = st.q.trim().toLowerCase(); const inPf = i => st.pf === 'All' || (USES[i] || []).some(k => D.R[k][0] === st.pf) || (MAKES[i] || []).some(k => D.R[k][0] === st.pf);
      let ids = Object.keys(D.items).map(Number).filter(i => (USES[i] || MAKES[i]) && inPf(i));
      if (t) { const hit = ids.filter(i => nm(i).toLowerCase().includes(t)); hit.sort((a, b) => (nm(a).toLowerCase().startsWith(t) ? 0 : 1) - (nm(b).toLowerCase().startsWith(t) ? 0 : 1) || (USES[b] || []).length - (USES[a] || []).length); ids = hit }
      else ids = ids.filter(i => USES[i]).sort((a, b) => (USES[b] || []).length - (USES[a] || []).length);
      const n = ids.length; ids = ids.slice(0, 25);
      res.innerHTML = (t ? `<p class="mt">${n} match${n === 1 ? '' : 'es'}${n > 25 ? ', showing the first 25' : ''}.</p>` : `<p class="mt">Most-used materials${st.pf !== 'All' ? ' in ' + esc(st.pf) : ''}. Type above to search.</p>`) + (ids.map(i => card(i, mine)).join('') || '<p class="mt">Nothing found. Try a shorter word.</p>');
    };
    inp.addEventListener('input', () => { st.q = inp.value; draw() });
    el.querySelectorAll('.chip').forEach(b => b.onclick = () => { st.pf = b.dataset.pf; el.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b)); draw() });
    res.addEventListener('click', e => { const a = e.target.closest('a.lnk'); if (!a) return; st.q = a.dataset.q; inp.value = st.q; draw(); inp.scrollIntoView({ block: 'start', behavior: 'smooth' }) });
    draw();
  };
})();
