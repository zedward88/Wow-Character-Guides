/* Reagents tab: search any crafting material or crafted item and see which recipes use it, in which professions,
   what makes it, and what it's worth today (AH vs vendor). Data: data/reagents.json (WoW Forever client recipe
   data via wago.tools, prices from the US Normal Alliance AH, rebuilt daily). */
(function () {
  const BASE = 'https://zedward88.github.io/Wow-Character-Guides/';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let D = null, USES = null, MAKES = null, wait = null;
  const load = () => wait || (wait = fetch(BASE + 'data/reagents.json?v=4&d=' + new Date().toISOString().slice(0, 13)).then(r => r.json()).then(j => {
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
.rg .ic{width:22px;height:22px;border-radius:4px;border:1px solid #333;vertical-align:middle;margin-right:7px;flex:0 0 auto;display:inline-block}.rg .hd .ic{width:36px;height:36px}.rg .hd{display:flex;align-items:center;gap:6px;cursor:help}.rg .hd .vd{margin-left:10px}
.rg .use{display:flex;align-items:center;gap:6px;padding:3px 4px;border-radius:6px;cursor:help;white-space:nowrap}.rg .use:hover{background:rgba(0,0,0,.04)}.rg .un{font-weight:700;overflow:hidden;text-overflow:ellipsis}.rg .use .sk{flex:0 0 auto}.rg .src{font-weight:700;color:#173d73}.rg .lrn{margin:2px 0 10px 4px;padding:6px 10px;border-left:3px solid #c9a24a;background:rgba(201,162,74,.08);border-radius:0 8px 8px 0;font-size:13.5px;line-height:1.5}.rg .lrn .lvd{padding-left:10px}.rg .vmap,.rg .vmore{cursor:pointer;text-decoration:underline;text-decoration-style:dotted;text-underline-offset:2px}.rg .vmap:hover,.rg .vmore:hover{color:#0b5bd3;text-decoration-style:solid}.rg .use .vd{margin-left:auto;flex:0 0 auto;font-size:12.5px}
.rg .uses{display:block!important}.rg .tonx{color:#3d5a2a;background:#e6efdc;border:1px solid #c8dbb5;border-radius:4px;padding:0 5px;font-weight:700}.rg .tosm{color:#555;background:#eceff3;border:1px solid #d5d9e0;border-radius:4px;padding:0 5px;font-weight:700}
.rgtip{position:fixed;z-index:9999;max-width:340px;background:#0c0f1a;border:1px solid #6b6b6b;border-radius:6px;padding:8px 10px;color:#fff;font:13px/1.35 system-ui,sans-serif;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.5)}.rgtip .tn{font-weight:700;font-size:14px}.rgtip .r{display:flex;justify-content:space-between;gap:14px;white-space:nowrap}.rgtip .dim{color:#bbb}.rgtip .g{color:#1eff00}.rgtip .tot{border-top:1px solid #444;margin-top:2px;padding-top:2px;font-weight:700}.rgtip .toah{color:#24507a;background:#dde9f5;border-radius:4px;padding:0 5px;font-weight:700}.rgtip .tovn{color:#7a4a12;background:#f3e6d3;border-radius:4px;padding:0 5px;font-weight:700}.rgtip .tonx{color:#3d5a2a;background:#e6efdc;border-radius:4px;padding:0 5px;font-weight:700}.rgtip .tosm{color:#444;background:#e2e5ea;border-radius:4px;padding:0 5px;font-weight:700}.rgtip .sec{margin-top:6px;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:#ffd100}.rgtip .coin{display:inline-block;width:10px;height:10px;border-radius:50%;vertical-align:-1px;margin:0 1px 0 2px}.rgtip .coin.cg{background:#ffd700}.rgtip .coin.cs{background:#d8dde5}.rgtip .coin.cc{background:#a0522d}
.rg .bk{border:0;background:#173d73;color:#fff;border-radius:8px;padding:6px 14px;font:700 14px system-ui;cursor:pointer;margin:0 0 10px}.rg a.lnk{color:inherit;text-decoration:none;border-bottom:1px dotted rgba(0,0,0,.35);cursor:pointer}.rg .mine{background:#fff1c9;color:#7a5200}`;
  const COIN = k => `<span class="coin c${k[0]}" title="${k}"></span>`;
  const money = c => { c = Math.round(c || 0); const g = Math.floor(c / 10000), s = Math.floor(c / 100) % 100, cc = c % 100; const p = [];
    if (g) p.push(g + COIN('gold')); if (s) p.push(s + COIN('silver')); if ((!g && cc) || !p.length) p.push(cc + COIN('copper')); return `<span style="white-space:nowrap">${p.join(' ')}</span>` };
  const nm = i => (D.items[i] || ['Item ' + i])[0];
  const ICO = i => { const n = (D.items[i] || [])[2]; return `<img class="ic" src="https://wow.zamimg.com/images/wow/icons/medium/${n || 'inv_misc_questionmark'}.jpg" alt="" loading="lazy" onerror="this.src='https://wow.zamimg.com/images/wow/icons/medium/inv_misc_questionmark.jpg'">` };
  const TT = []; const tt = h => { TT.push(h); return TT.length - 1 }; let tip = null;
  const hook = () => { if (tip) return; tip = document.createElement('div'); tip.className = 'rgtip'; tip.style.display = 'none'; document.body.appendChild(tip);
    document.addEventListener('mouseover', e => { const b = e.target.closest && e.target.closest('.rg [data-tt]'); if (!b) return; tip.innerHTML = TT[+b.dataset.tt] || ''; tip.style.display = 'block';
      const r = b.getBoundingClientRect(); let x = r.right + 10; if (x + 340 > innerWidth) x = Math.max(4, r.left - 340); tip.style.left = x + 'px'; tip.style.top = Math.max(4, Math.min(r.top, innerHeight - tip.offsetHeight - 8)) + 'px' });
    document.addEventListener('mouseout', e => { if (e.target.closest && e.target.closest('.rg [data-tt]')) tip.style.display = 'none' });
    addEventListener('scroll', () => { if (tip) tip.style.display = 'none' }, { passive: true }) };
  const AHX = 1.5; const net = (a, n) => n >= 3 ? Math.round(a * .95) : 0;
  const best = (a, n, v) => { const x = net(a, n); return x && x >= v * AHX ? ['ah', x] : ['vn', v] };
  const TAG = { ah: '<b class="toah">sell on the AH</b>', vn: '<b class="tovn">vendor it</b>' };
  const q = i => (D.items[i] || [0, 1])[1];
  const priceLine = i => { const p = D.price[i]; if (!p) return '<span class="mt">No price data</span>';
    const net = p[1] >= 3 ? Math.round(p[0] * .95) : 0, go = net && net >= p[2] * 1.5;
    return `AH ${p[0] ? '~' + money(p[0]) + ` <span class="mt">(${p[1]} listed)</span>` : '<span class="mt">none listed</span>'} · vendor ${money(p[2])} · ${go ? '<b class="toah">sell on the AH</b>' : '<b class="tovn">vendor it</b>'}` };
  const lnk = i => `<a class="lnk" data-q="${esc(nm(i))}">${esc(nm(i))}</a>`;
  const RK = n => n < 150 ? 2 : n < 225 ? 3 : 4;
  const trainers = (prof, learn) => { const L = (D.tr || {})[prof] || []; const need = RK(learn); const city = /Stormwind|Ironforge|Darnassus/;
    const ok = L.filter(t => t[5] >= need); return (ok.length ? ok : L).slice().sort((a, b) => (city.test(b[2]) - city.test(a[2])) || a[5] - b[5]).slice(0, 3) };
  // a vendor or trainer you can click to see on the map (uses the guide's trainer map popup)
  const spot = (n, sub, zn, z, x, y, id) => ({ n, sub, zn, z, x, y, id });
  const vSpot = v => spot(v[0], v[6] || 'Sells the recipe', v[1], v[4], v[7] ?? v[2], v[8] ?? v[3], v[5]);
  const tSpot = t => spot(t[0], t[1], t[2], t[6], t[8] ?? t[3], t[9] ?? t[4], t[7]);
  const mapA = (s, label) => window.trainerMap && s.z ? `<a class="vmap" data-v="${esc(JSON.stringify(s))}" title="Show ${esc(s.n)} on the map">📍 ${label}</a>` : label;
  const SRC = r => { if (r[7] === 'V') { const pat = r[12]; if (!pat) return '<span class="src">buy the recipe</span>'; const v = pat[2][0] || [];
      const rest = pat[2].slice(1);
      return `<span class="src">buy recipe ${money(pat[0])} · ${v[0] ? mapA(vSpot(v), esc(v[0]) + (v[1] ? ', ' + esc(v[1]) : '')) : 'a vendor'}${rest.length ? ` <a class="vmore" data-vs="${esc(JSON.stringify(rest.map(vSpot)))}">+${rest.length} more</a>` : ''}</span>` }
    if (r[7] === 'P') { const pp = r[13]; return `<span class="src">pattern: drop or quest${pp && pp[1] && pp[2] ? ' · AH ~' + money(pp[1]) : ''}</span>` }
    const t = trainers(r[0], r[6])[0]; return `<span class="src">trainer${t ? ' · ' + mapA(tSpot(t), esc(t[2])) : ''}</span>` };
  const craftOf = r => { const [, , it, m, , , , , mv, ah, cnt, v] = r; const prod = best(ah, cnt, v * m); const val = prod[0] === 'ah' ? Math.round(ah * m * .95) : v * m; return { prod, val, worth: it && val > mv * 1.1 } };
  const rowTT = r => { const [prof, n, it, m, c, mats, learn, src, mv, ah, cnt, v, pat] = r; const k = craftOf(r);
    const unit = x => { const p = D.price[x]; return !p ? 0 : p[1] >= 3 && p[0] ? p[0] : p[2] };
    const total = mats.reduce((a, [x, q2]) => a + unit(x) * q2, 0);
    const where = src === 'V' && pat ? `<div class="sec">Learn it</div><div>Buy the recipe for ${money(pat[0])}${pat[1] ? ' (needs ' + esc(prof) + ' ' + pat[1] + ')' : ''} from:</div>${pat[2].map(x => `<div class="dim">${esc(x[0])}, ${esc(x[1])} ${x[2]}, ${x[3]}</div>`).join('')}` :
      src === 'P' ? `<div class="sec">Learn it</div><div>Not taught by a trainer. The pattern drops from a monster, or comes from a quest or reputation. No vendor sells it.</div>${r[13] && r[13][1] && r[13][2] ? `<div>On the AH now: ~${money(r[13][1])} <span class="dim">(${r[13][2]} listed)</span></div>` : '<div class="dim">None on the AH right now.</div>'}` :
      `<div class="sec">Learn it</div><div>From a ${esc(prof)} trainer at about skill ${learn}${RK(learn) > 2 ? ' (' + ['', '', 'Journeyman', 'Expert', 'Artisan'][RK(learn)] + ' trainer or higher)' : ''}:</div>${trainers(prof, learn).map(t => `<div class="dim">${esc(t[0])}, ${esc(t[2])} ${t[3]}, ${t[4]}</div>`).join('')}`;
    const w = it && D.items[it] && D.items[it][3] || ['', '', ''];
    const isFor = it ? `<div class="sec">What it is</div>${w[0] ? `<div>${esc(w[0])}</div>` : ''}${w[1] ? `<div class="g">${esc(w[1])}</div>` : ''}${w[2] ? `<div class="dim">${esc(w[2])}</div>` : ''}${(USES[it] || []).length ? `<div class="dim">Used in ${(USES[it] || []).length} other recipe${(USES[it] || []).length > 1 ? 's' : ''}</div>` : ''}${!w[0] && !w[1] && !(USES[it] || []).length ? '<div class="dim">No details yet</div>' : ''}` : '';
    return `<div class="tn">${esc(n)}${m > 1 ? ' <span class="dim">(makes ' + m + ')</span>' : ''}</div><div class="dim">${esc(prof)}${c[2] ? ' · gives points until ' + c[2] : ''}</div>${isFor}
<div class="sec">What it takes</div>${mats.map(([x, q2]) => { const p = D.price[x]; return `<div class="r"><span>${q2} × ${esc(nm(x))}</span><span class="dim">${p && p[1] >= 3 && p[0] ? 'AH ~' + money(p[0] * q2) : p ? 'vendor ' + money(p[2] * q2) : ''}</span></div>` }).join('')}<div class="r tot"><span>Total</span><span>~${money(total)}</span></div>${where}
${it ? `<div class="sec">Money in your pocket</div><div class="r"><span>Sell the mats</span><span>~${money(mv)}</span></div><div class="r"><span>Craft it, sell on the AH</span><span>${cnt >= 3 && ah ? '~' + money(Math.round(ah * m * .95)) : '<span class="dim">none on the AH</span>'}</span></div><div class="r"><span>Craft it, vendor it</span><span>~${money(v * m)}</span></div><div class="dim" style="font-size:11.5px">AH amounts are after the 5% AH cut.</div><div style="margin-top:4px">${k.worth ? `<b class="tonx">craft it</b> then ${TAG[k.prod[0]]}` : '<b class="tosm">sell the mats</b>'}</div>` : '<div class="sec">Enchant</div><div>Put it on your gear or a friend\'s.</div>'}` };
  const verdict = r => { if (!r[2]) return '<b class="tonx">enchant</b>'; const k = craftOf(r); return k.worth ? `<b class="tonx">craft it</b> then ${TAG[k.prod[0]]}` : '<b class="tosm">sell the mats</b>' };
  // where to learn a recipe, written out in the opened item's "How it's made" part, with map links
  const learnHtml = r => { const [prof, , , , , , learn, src, , , , , pat] = r; const at = s => ` <span class="mt">· ${esc(s.zn)} ${(+s.x).toFixed(1)}, ${(+s.y).toFixed(1)}</span>`;
    if (src === 'V' && pat) return `<div class="lrn"><b>Learn it:</b> buy the recipe for ${money(pat[0])}${pat[1] ? ' (needs ' + esc(prof) + ' ' + pat[1] + ')' : ''} from${pat[2].map(v => { const s = vSpot(v); return `<div class="lvd">${mapA(s, '<b>' + esc(s.n) + '</b>')}${s.sub ? ' <span class="mt">· ' + esc(s.sub) + '</span>' : ''}${at(s)}</div>` }).join('')}</div>`;
    if (src === 'P') { const pp = r[13]; return `<div class="lrn"><b>Learn it:</b> not taught by a trainer. The pattern drops from a monster, or comes from a quest or reputation; no vendor sells it.${pp && pp[1] && pp[2] ? ` On the AH now for about ${money(pp[1])} (${pp[2]} listed).` : ' None on the AH right now.'}${pp ? ` <a href="https://www.wowhead.com/forever/item=${pp[0]}" target="_blank" rel="noopener">Where it drops (Wowhead)</a>` : ''}</div>` }
    const T = trainers(prof, learn); return `<div class="lrn"><b>Learn it:</b> from a ${esc(prof)} trainer at about skill ${learn}${RK(learn) > 2 ? ' (' + ['', '', 'Journeyman', 'Expert', 'Artisan'][RK(learn)] + ' or higher)' : ''}${T.map(t => { const s = tSpot(t); return `<div class="lvd">${mapA(s, '<b>' + esc(s.n) + '</b>')} <span class="mt">· ${esc(s.sub)}</span>${at(s)}</div>` }).join('')}</div>` };
  const card = (i, mine) => {
    const uses = (USES[i] || []).map(k => D.R[k]).filter(r => st.pf === 'All' || r[0] === st.pf); const makes = (MAKES[i] || []).map(k => D.R[k]);
    const byProf = {}; uses.forEach(r => (byProf[r[0]] = byProf[r[0]] || []).push(r));
    const profs = Object.keys(byProf).sort((a, b) => (mine.includes(b) - mine.includes(a)) || byProf[b].length - byProf[a].length);
    const p = D.price[i]; const mv0 = p ? best(p[0], p[1], p[2])[0] : 'vn';
    const selfTT = tt(`<div class="tn">${esc(nm(i))}</div><div class="r"><span>AH</span><span>${p && p[0] ? '~' + money(p[0]) + ' <span class="dim">(' + p[1] + ' listed)</span>' : 'none listed'}</span></div><div class="r"><span>Vendor</span><span>${money(p ? p[2] : 0)}</span></div>`);
    const useHtml = profs.map(pf => { const L = byProf[pf].sort((a, b) => a[6] - b[6]);
      return `<details class="pg"${profs.length === 1 || L.length <= 8 ? ' open' : ''}><summary><span class="pf${mine.includes(pf) ? ' mine' : ''}">${esc(pf)}</span><b>${L.length} recipe${L.length > 1 ? 's' : ''}</b></summary><div class="uses">${L.map(r => { const c = r[5].find(x => x[0] === i)[1];
        return `<div class="use" data-tt="${tt(rowTT(r))}">${r[2] ? ICO(r[2]) : '<span class="ic"></span>'}<span class="un q${r[2] ? q(r[2]) : 1}">${r[2] ? `<a class="lnk" data-q="${esc(nm(r[2]))}">${esc(r[1])}</a>` : esc(r[1])}</span><span class="sk">skill ${r[6]} · ${c}× · ${SRC(r)}</span><span class="vd">${verdict(r)}</span></div>` }).join('')}</div></details>` }).join('');
    const makeHtml = makes.map(r => `<div class="use" data-tt="${tt(rowTT(r))}"><span class="pf${mine.includes(r[0]) ? ' mine' : ''}">${esc(r[0])}</span>${esc(r[1])}: <span class="mt">${r[5].map(([x, c]) => c + ' ' + lnk(x)).join(' + ')}</span></div>${learnHtml(r)}`).join('');
    return `<div class="card"><div class="hd" data-tt="${selfTT}">${ICO(i)}<span class="nm q${q(i)}">${esc(nm(i))}</span><span class="vd">${p ? TAG[mv0] : ''}</span></div>${uses.length ? `<div class="sec">What you can make with it (${uses.length})</div>${useHtml}` : '<p class="mt">Not used in any recipe: just sell it.</p>'}${makes.length ? `<div class="sec">How it's made</div>${makeHtml}` : ''}</div>` };
  let st = { q: '', pf: 'All', hist: [] };
  window.reagentsTab = (el, opt) => {
    opt = opt || {}; const mine = opt.profs || [];
    hook();
    if (!document.getElementById('rg-css')) { const s = document.createElement('style'); s.id = 'rg-css'; s.textContent = CSS; document.head.appendChild(s) }
    if (!D) { el.innerHTML = '<p class="note">Loading recipes…</p>'; load().then(() => reagentsTab(el, opt)).catch(() => { el.innerHTML = '<p class="note">Couldn\'t load the recipe data. Try again later.</p>' }); return }
    const PROFS = ['All', ...Object.keys(D.R.reduce((a, r) => (a[r[0]] = 1, a), {}))];
    el.innerHTML = `<section class="rg"><h2 style="margin:0 0 6px">Reagents</h2><div class="keybox">
<div><b>Found something in your bags?</b><ul><li>Search its name (part of it is fine)</li><li>See everything you can make with it, in every profession</li><li>Pick a profession to see only its recipes</li><li>Click any name to look that one up; <b>← Back</b> takes you to the last one</li></ul></div>
<div><b>Each recipe line</b><ul><li><b>skill 85</b>: the skill you can learn it at</li><li><b>6×</b>: how many one craft takes</li><li>Where you learn it: <b>trainer</b>, a vendor <b>recipe</b> and its price, or a <b>drop / quest</b> (hover for which trainer or vendor, and where)</li></ul></div>
<div><b>Craft it or sell the mats?</b><ul><li><b class="tonx">craft it</b> when the crafted item is worth clearly more than selling the mats on the AH</li><li><b class="tosm">sell the mats</b> otherwise</li></ul></div>
<div><b>AH or vendor</b><ul><li><b class="toah">sell on the AH</b> only when the AH pays at least 50% more than a vendor (after the 5% AH cut)</li><li><b class="tovn">vendor it</b> otherwise</li><li>Hover any line for prices, mats and where to buy the recipe</li></ul></div>
<div class="kb-foot">Recipe data from the WoW Forever game files (via wago.tools). Prices: US Normal, Alliance AH, ${esc((D.at || '').replace('T', ' ').replace('Z', ' UTC'))}.</div></div>
<div class="bar"><input type="search" id="rgq" placeholder="What&#39;s in your bags? e.g. Copper Bar, Linen Cloth, Boar Meat" value="${esc(st.q)}" autocomplete="off"></div><div class="chips">${PROFS.map(p => `<button type="button" class="chip${st.pf === p ? ' on' : ''}${mine.includes(p) ? ' mine' : ''}" data-pf="${esc(p)}">${esc(p)}</button>`).join('')}</div><div id="rgback"></div>
<div id="rgres"></div></section>`;
    const res = el.querySelector('#rgres'), inp = el.querySelector('#rgq');
    const draw = () => {
      const t = st.q.trim().toLowerCase(); const inPf = i => st.pf === 'All' || (USES[i] || []).some(k => D.R[k][0] === st.pf) || (MAKES[i] || []).some(k => D.R[k][0] === st.pf);
      let ids = Object.keys(D.items).map(Number).filter(i => (USES[i] || MAKES[i]) && inPf(i));
      if (t) { const hit = ids.filter(i => nm(i).toLowerCase().includes(t)); hit.sort((a, b) => (nm(a).toLowerCase().startsWith(t) ? 0 : 1) - (nm(b).toLowerCase().startsWith(t) ? 0 : 1) || (USES[b] || []).length - (USES[a] || []).length); ids = hit }
      else ids = ids.filter(i => USES[i]).sort((a, b) => (USES[b] || []).length - (USES[a] || []).length);
      const n = ids.length; ids = ids.slice(0, t ? 15 : 10);
      TT.length = 0;
      res.innerHTML = (t ? `<p class="mt">${n} match${n === 1 ? '' : 'es'}${n > 15 ? ', showing the first 15' : ''}.</p>` : '<p class="mt">Most-used materials. Type above to search.</p>') + (ids.map(i => card(i, mine)).join('') || '<p class="mt">Nothing found. Try a shorter word.</p>');
    };
    inp.addEventListener('input', () => { st.q = inp.value; draw() });
    const back = el.querySelector('#rgback');
    const drawBack = () => { back.innerHTML = st.hist.length ? `<button type="button" class="bk">← Back to “${esc(st.hist[st.hist.length - 1] || 'all')}”</button>` : '' };
    back.addEventListener('click', e => { if (!e.target.closest('.bk')) return; st.q = st.hist.pop() || ''; inp.value = st.q; draw(); drawBack() });
    el.querySelectorAll('.chip').forEach(b => b.onclick = () => { st.pf = b.dataset.pf; el.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b)); draw() });
    inp.addEventListener('input', () => { st.hist = []; drawBack() });
    res.addEventListener('click', e => { const vm = e.target.closest('a.vmap'); if (vm) { e.preventDefault(); e.stopPropagation(); if (tip) tip.style.display = 'none'; window.trainerMap(JSON.parse(vm.dataset.v)); return }
      const mo = e.target.closest('a.vmore'); if (mo) { e.preventDefault(); e.stopPropagation(); mo.outerHTML = JSON.parse(mo.dataset.vs).map(x => ' · ' + mapA(x, esc(x.n) + (x.zn ? ', ' + esc(x.zn) : ''))).join(''); return } });
    res.addEventListener('click', e => { const a = e.target.closest('a.lnk'); if (!a) return; st.hist.push(st.q); st.q = a.dataset.q; inp.value = st.q; draw(); drawBack(); inp.scrollIntoView({ block: 'start', behavior: 'smooth' }) });
    drawBack();
    draw();
  };
})();
