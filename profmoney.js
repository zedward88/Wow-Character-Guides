/* Professions: three ways to level, with today's auction house prices.
   Fastest way · Realistic (your own mats, plus gear for you) · Make money (still a skill-up chance / money only).
   Data: data/prof_money.json (built daily from WoW Forever recipe data + auction house house 111 prices). */
(function () {
  const BASE = 'https://zedward88.github.io/Wow-Character-Guides/';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let D = null, wait = null, IT = {}, LT = {};
  fetch(BASE + 'data/prof_items.json?d=' + new Date().toISOString().slice(0, 10)).then(r => r.json()).then(j => { IT = j }).catch(() => {});
  fetch(BASE + 'data/loot_items.json').then(r => r.json()).then(j => { LT = j }).catch(() => {});
  const load = () => wait || (wait = fetch(BASE + 'data/prof_money.json?d=' + new Date().toISOString().slice(0, 10)).then(r => r.json()).then(d => (D = d)).catch(() => (D = {})));
  const CSS = `.pm{margin:0 0 18px}.pm table{width:100%;border-collapse:collapse;table-layout:fixed}.pm th,.pm td{vertical-align:top;padding:8px 10px;border-top:1px solid var(--line,#e3e3e8);text-align:left;font-size:14px}
.pm th{font-size:13px;color:var(--muted,#667)}.pm td.sk{width:74px;font-weight:700;white-space:nowrap}.pm td.f{background:rgba(46,160,90,.08)}.pm td.mo{background:rgba(240,194,90,.12)}
.pm .o{margin-bottom:8px}.pm .rn{font-weight:700}.pm .mt{font-size:12.5px;color:var(--muted,#667)}.pm .pr{font-size:12.5px}.pm .up{color:#1d6b12;font-weight:700}.pm .dn{color:#a33}
.pm .h{font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.03em;color:#8a5a00;margin:2px 0 4px}.pm .h2{margin-top:10px;color:#666}
.pm .dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:0;border:1px solid rgba(0,0,0,.35)}.pm .c-o{background:#ff8000}.pm .c-y{background:#ffd100}.pm .c-g{background:#40bf40}.pm .c-x{background:#9d9d9d}
.pm .you{display:inline-block;font-size:11px;font-weight:700;border-radius:4px;padding:0 5px;background:#fff1c9;color:#7a5200;margin-left:4px}.pm .sell{font-size:12.5px;margin-top:8px;padding-top:6px;border-top:1px dashed #ddd}
.pm tr.cur td{box-shadow:inset 0 0 0 9999px rgba(255,209,0,.12)}.pm tr.cur td.sk::after{content:'★ You';display:block;color:#b8860b;font-size:12px}.pm .key{font-size:12.5px;color:var(--muted,#667);margin:4px 0 8px}
.pm .gt .gtag{margin:2px 0 0}.pm .coin,.pmtip .coin{display:inline-block;width:10px;height:10px;border-radius:50%;vertical-align:-1px;margin:0 1px 0 2px;box-shadow:inset 0 -1px 0 rgba(0,0,0,.35),0 0 0 1px rgba(0,0,0,.25)}.coin.cg{background:radial-gradient(circle at 35% 35%,#fff3a0,#e8b923 55%,#a8780b)}.coin.cs{background:radial-gradient(circle at 35% 35%,#fff,#c9ced6 55%,#80868f)}.coin.cc{background:radial-gradient(circle at 35% 35%,#ffd0a8,#c8743a 55%,#7e4316)}.pm .mny{white-space:nowrap}
.pm .then{font-size:12.5px;margin-top:2px}.pm .then b{font-weight:700}.pm a.pmi{display:inline!important;width:auto!important;padding:0!important;margin:0!important;background:none!important;border:0!important;border-bottom:1px dotted rgba(0,0,0,.35)!important;color:inherit;text-decoration:none;cursor:help;font:inherit}.pm .q2{color:#1a7f00}.pm .q3{color:#0070dd}.pm .q4{color:#a335ee}
.pm th small{display:block;font-weight:500;font-size:11.5px;color:var(--muted,#667)}
.pmtip{position:fixed;z-index:9999;max-width:290px;background:#0c0f1a;border:1px solid #6b6b6b;border-radius:6px;padding:8px 10px;color:#fff;font:13px/1.35 system-ui,sans-serif;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.5)}
.pmtip .tn{font-weight:700;font-size:14px}.pmtip .r{display:flex;justify-content:space-between;gap:12px}.pmtip .g{color:#1eff00}.pmtip .y{color:#ffd100}.pmtip .dim{color:#bbb}.pmtip .t-poor{color:#9d9d9d}.pmtip .t-common{color:#fff}.pmtip .t-uncommon{color:#1eff00}.pmtip .t-rare{color:#0070dd}.pmtip .t-epic{color:#a335ee}
@media (max-width:760px){.pm table,.pm tbody,.pm tr,.pm td{display:block;width:auto}.pm thead{display:none}.pm td.sk{width:auto}.pm td.f::before{content:'Fastest way';display:block;font-size:12px;color:#2e7d4f;font-weight:700}.pm td.re::before{content:'Realistic';display:block;font-size:12px;color:#556;font-weight:700}.pm td.mo::before{content:'Make money';display:block;font-size:12px;color:#8a5a00;font-weight:700}}`;
  const COIN = k => `<span class="coin c${k[0]}" title="${k}"></span>`;
  const money = c => { c = Math.round(c || 0); const neg = c < 0; c = Math.abs(c); const g = Math.floor(c / 10000), s = Math.floor(c / 100) % 100, cc = c % 100;
    const parts = []; if (g) parts.push(`${g}${COIN('gold')}`); if (s) parts.push(`${s}${COIN('silver')}`); if ((!g && cc) || !parts.length) parts.push(`${cc}${COIN('copper')}`);
    return `<span class="mny">${neg ? '−' : ''}${parts.join(' ')}</span>` };
  const col = (r, s) => s < r.c[0] ? 'o' : s < r.c[1] ? 'y' : s < r.c[2] ? 'g' : 'x';
  const CH = { o: 1, y: .7, g: .3, x: 0 };
  const CN = { o: 'Orange: a point every craft', y: 'Yellow: usually a point', g: 'Green: sometimes a point', x: 'Grey: no points' };
  const nm = i => (D.n && D.n[i]) || ('Item ' + i);
  const mats = r => r.r.map(([i, c]) => c + ' ' + itl(i, esc(nm(i)))).join(' + ');
  const profit = r => r.ah ? Math.round(r.ah[0] * r.m * .95 - r.mv) : null;
  const solid = r => r.ah && r.ah[1] >= 2;
  const forYou = r => { const G = window.GEARCTX; if (!G || !r.eq || !window.gearTag) return ''; const t = Object.values(G.I || {}).find(x => x && x[0] === r.n); if (!t) return '';
    const tag = window.gearTag({ n: t[0], slot: t[2], type: t[3], stats: t[5], spells: t[6], rl: t[7] || r.rl, armor: /damage per second/.test(t[4] || '') ? '' : t[4], dps: /damage per second/.test(t[4] || '') ? t[4] : '' });
    return /% of best|Best in slot|For /.test(tag) ? tag : '' };
  const itl = (i, text) => `<a class="pmi" data-i="${i}" href="https://www.wowhead.com/forever/item=${i}" target="_blank" rel="noopener">${text}</a>`;
  const card = i => { const it = IT[i] || LT[i]; if (!it) return `<div class="tn">${esc(nm(i))}</div><div class="dim">Details coming soon</div>`;
    return `<div class="tn t-${String(it.q || '').toLowerCase()}">${esc(it.n)}</div>${it.bind ? `<div>${esc(it.bind)}</div>` : ''}${(it.slot && it.slot !== 'Non-equippable') || it.type ? `<div class="r"><span>${esc(it.slot === 'Non-equippable' ? '' : it.slot || '')}</span><span>${esc(it.type || '')}</span></div>` : ''}${it.dmg ? `<div class="r"><span>${esc(it.dmg)}</span><span>${esc(it.spd || '')}</span></div><div>${esc(it.dps || '')}</div>` : ''}${it.armor ? `<div>${esc(it.armor)}</div>` : ''}${(it.stats || []).map(x => `<div>${esc(x)}</div>`).join('')}${it.req ? `<div>${esc(it.req)}</div>` : ''}${(it.spells || []).map(x => `<div class="g">${esc(x)}</div>`).join('')}${it.desc ? `<div class="y">"${esc(it.desc)}"</div>` : ''}${it.sell ? `<div class="dim">Sells to a vendor for ${money(it.sell)}</div>` : ''}${D.skin && D.skin[i] && D.skin[i].ah ? `<div class="dim">Auction house ~${money(D.skin[i].ah[0])}</div>` : ''}` };
  let tipEl = null;
  const hook = () => { if (window.__pmHook) return; window.__pmHook = 1; tipEl = document.createElement('div'); tipEl.className = 'pmtip'; tipEl.style.display = 'none'; document.body.appendChild(tipEl);
    const show = (a, e) => { tipEl.innerHTML = card(a.dataset.i); tipEl.style.display = 'block'; const r = a.getBoundingClientRect(); let x = r.right + 10, y = r.top; if (x + 300 > innerWidth) x = Math.max(4, r.left - 300); tipEl.style.left = x + 'px'; tipEl.style.top = Math.max(4, Math.min(y, innerHeight - tipEl.offsetHeight - 8)) + 'px' };
    document.addEventListener('mouseover', e => { const a = e.target.closest && e.target.closest('.pm a.pmi'); if (a) show(a, e) });
    document.addEventListener('mouseout', e => { if (e.target.closest && e.target.closest('.pm a.pmi')) tipEl.style.display = 'none' });
    addEventListener('scroll', () => { if (tipEl) tipEl.style.display = 'none' }, { passive: true }) };
  // What to do with it once it's made: wear it, sell it on the AH, or vendor it.
  const then = (r, you) => { if (you) return `<div class="then">Then: <b>wear it</b></div>`; const v = (r.v || 0) * r.m, a = r.ah && r.ah[1] >= 3 ? Math.round(r.ah[0] * r.m * .95) : 0;
    if (r.n && /^(Light|Medium|Heavy|Thick|Rugged) Leather$|^Cured /.test(r.n)) return `<div class="then">Then: <b>use it for your next crafts</b>${a ? ` (or sell ~${money(a)})` : ''}</div>`;
    return a > v * 1.25 ? `<div class="then">Then: <b>sell on the AH</b> ~${money(a)}${r.m > 1 ? ' for all ' + r.m : ''} <span class="mt">(vendor ${money(v)})</span></div>` : `<div class="then">Then: <b>vendor it</b> ${money(v)}${a ? ` <span class="mt">(AH ~${money(a)})</span>` : ''}</div>` };
  const opt = (r, s, extra) => `<div class="o"><span class="dot c-${col(r, s)}" title="${CN[col(r, s)]}"></span><span class="rn">${itl(r.i, `<span class="q${r.q}">${esc(r.n)}</span>`)}</span>${r.m > 1 ? ` <span class="mt">(makes ${r.m})</span>` : ''}${r.s === 'V' ? ' <span class="mt">· pattern from a vendor</span>' : ''}<div class="mt">${mats(r)}</div>${extra || ''}</div>`;
  const priceLine = r => { if (!r.ah) return `<div class="pr">Not on the AH today · vendor ${money(r.v * r.m)}</div>`; const p = profit(r);
    return `<div class="pr">Sells ~${money(r.ah[0] * r.m)} on the AH (${r.ah[1]} listed) · your mats worth ${money(r.mv)}${solid(r) ? ` · <span class="${p > 0 ? 'up' : 'dn'}">${p > 0 ? '+' : ''}${money(p)} each</span>` : ''}</div>` };
  const MAIN = { 'Leatherworking': [2318, 2319, 4234, 4304, 8170] };

  // Skinning: for each skill range, what the leather and hides you get are worth, and the best thing to do with them.
  const TIERS = [[0, [2934, 2318, 783]], [100, [2319, 4232]], [150, [4234, 4235]], [200, [4304, 8169]], [250, [8170, 8171]]];
  const CURE = { 783: 'Cured Light Hide', 4232: 'Cured Medium Hide', 4235: 'Cured Heavy Hide', 8169: 'Cured Thick Hide', 8171: 'Cured Rugged Hide' };
  const skinMoney = P => {
    if (!P || !P.gath) return '';
    const lw = (D.p || {}).Leatherworking || [];
    const cur = +P.cur || 0;
    const verdict = i => { const k = D.skin[i] || {}; const a = k.ah, v = k.v || 0; if (!a || a[1] < 3) return ['Vendor it', v];
      const net = Math.round(a[0] * .95); return net > v * 1.25 ? ['Sell on the AH', net] : ['Vendor it', v] };
    const row = g => { const a = +String(g[0]).split('-')[0], b = +String(g[0]).split('-')[1]; const kw = { Light: [2934, 2318, 783], Medium: [2319, 4232], Heavy: [4234, 4235], Thick: [4304, 8169], Rugged: [8170, 8171] }; const w = Object.keys(kw).find(k => new RegExp('^' + k).test(g[1] || '')); const t = w ? kw[w] : TIERS.filter(x => a >= x[0]).pop()[1];
      const items = t.map(i => { const k = D.skin[i] || {}; const [vv, val] = verdict(i); const cure = CURE[i] && lw.find(r => r.n === CURE[i]);
        const cp = cure && cure.ah && cure.ah[1] >= 3 ? Math.round(cure.ah[0] * .95 - (cure.mv - (D.skin[i] ? Math.max(Math.round((k.ah || [0])[0] * .95), k.v || 0) : 0)) ) : null;
        const cureTip = cure && cure.ah ? `<div class="mt">Leatherworkers: cured it sells ~${money(cure.ah[0])}${cure.l > cur ? ' (needs Leatherworking ' + cure.l + ')' : ''}</div>` : '';
        return `<div class="o"><span class="rn">${itl(i, esc(nm(i)))}</span><div class="pr">AH ~${k.ah ? money(k.ah[0]) + ' (' + k.ah[1] + ' listed)' : 'none listed'} · vendor ${money(k.v)} · <b class="${vv === 'Vendor it' ? '' : 'up'}">${vv}</b></div>${cureTip}</div>` }).join('');
      return `<tr class="${cur >= a && cur < b ? 'cur' : ''}"><td class="sk">${a}–${b}</td><td class="f"><div class="rn">${esc(g[1])}</div><div class="mt">${esc(g[3] || '')}</div></td><td class="mo">${items}</td></tr>` };
    const when = (D.at || '').replace('T', ' ').replace('Z', ' UTC');
    return `<section class="pm"><h3 style="margin:0 0 4px">Skinning: what your skins are worth</h3><p class="key">For each skill range: where to skin, and whether to sell what you get on the auction house, vendor it, or keep it for Leatherworking. Prices: WoW Forever US Normal, Alliance auction house, ${esc(when)}, after the 5% AH cut.</p><table><thead><tr><th style="width:74px">Skill</th><th>Where to skin</th><th>What it's worth</th></tr></thead><tbody>${P.gath.map(row).join('')}</tbody></table></section>`;
  };

  window.profMoney = (name, P) => {
    if (!D) { load().then(() => { try { render('prof') } catch (e) {} }); return '<p class="note">Loading auction house prices…</p>' }
    if (!document.getElementById('pm-css')) { const st = document.createElement('style'); st.id = 'pm-css'; st.textContent = CSS; document.head.appendChild(st) }
    hook();
    if (name === 'Skinning') return skinMoney(P);
    const L = (D.p || {})[name]; if (!L || !P || !P.rows) return '';
    const cur = +P.cur || 0;
    const rows = P.rows.filter(r => Array.isArray(r) && /^\d+-\d+$/.test(r[0]) && Array.isArray(r[2]));
    const body = rows.map(row => {
      const [a, b] = row[0].split('-').map(Number), s = a;
      const k = row[2].findIndex(x => x[0] === 'n'); const fe = row[2][k > 0 ? k - 1 : 0] || [];
      const fast = L.find(r => r.n === fe[1]) || null;
      const ok = r => r.l <= s && r.s !== 'P';
      const live = L.filter(r => ok(r) && s < r.c[2]);
      // Realistic: cheapest points from your own skins and vendor thread/salt/dye
      const real = live.filter(r => r.own && r.n !== fe[1]).map(r => [r.mv / CH[col(r, s)], r]).sort((x, y) => x[0] - y[0]).slice(0, 3).map(x => x[1]);
      const mine = live.filter(r => r.n !== fe[1] && !real.includes(r) && forYou(r)).slice(0, 2);
      // Make money
      const good = r => solid(r) && profit(r) > Math.max(300, r.mv * .2);
      const mUp = live.filter(good).sort((x, y) => profit(y) - profit(x)).slice(0, 2);
      const mOnly = L.filter(r => ok(r) && s >= r.c[2] && r.l <= b && good(r)).sort((x, y) => profit(y) - profit(x)).slice(0, 2);
      const leather = (fast ? fast.r.map(x => x[0]) : []).find(i => MAIN[name] && MAIN[name].includes(i)) || (MAIN[name] || [])[0];
      const sk = D.skin && D.skin[leather];
      const sell = sk && sk.ah ? `<div class="sell">Or just sell it: <b>${esc(nm(leather))}</b> ~${money(sk.ah[0])} each on the AH, ${money(sk.v)} at a vendor.</div>` : '';
      const fCell = fast ? opt(fast, s, `<div class="pr">Buying the mats today: ~${fast.mb != null ? money(fast.mb) : '?'} per craft (free if you skinned them)</div>${then(fast, !!forYou(fast))}`) : `<div class="o"><span class="rn">${esc(fe[1] || '')}</span></div>`;
      const rCell = (real.length ? real.map(r => opt(r, s, then(r))).join('') : '<p class="mt">Nothing else gives points here with your own mats.</p>') + mine.map(r => opt(r, s, `<div class="gt">${forYou(r)} <span class="you">For you</span></div>${then(r, 1)}`)).join('');
      const mCell = `<div class="h">Still a skill-up chance</div>${mUp.length ? mUp.map(r => opt(r, s, priceLine(r))).join('') : '<p class="mt">Nothing sells for more than its mats today.</p>'}<div class="h h2">Money only (no points)</div>${mOnly.length ? mOnly.map(r => opt(r, s, priceLine(r))).join('') : '<p class="mt">Nothing worth it today.</p>'}${sell}`;
      return `<tr class="${cur >= a && cur < b ? 'cur' : ''}"><td class="sk">${a}–${b}</td><td class="f">${fCell}</td><td class="re">${rCell}</td><td class="mo">${mCell}</td></tr>`;
    }).join('');
    const when = (D.at || '').replace('T', ' ').replace('Z', ' UTC');
    return `<section class="pm"><h3 style="margin:0 0 4px">${esc(name)}: three ways to level</h3><p class="key">Hover any item or material for its in-game card. Every option ends with what to do with it once it's made. <b>Fastest way</b>: the plan below. <b>Realistic</b>: other recipes that still give points using your own skins plus vendor thread, salt and dye, and gear worth making for yourself. <b>Make money</b>: crafts that sell on the auction house for more than your mats are worth, first ones that can still give a point, then ones that only make money. Dots: <span class="dot c-o"></span>orange <span class="dot c-y"></span>yellow <span class="dot c-g"></span>green <span class="dot c-x"></span>grey at the start of each row. Prices: WoW Forever US Normal, Alliance auction house, ${esc(when)}, after the 5% AH cut.</p><table><thead><tr><th style="width:74px">Skill</th><th>Fastest way<small>fewest mats per point</small></th><th>Realistic<small>still gives points, from your own skins</small></th><th>Make money<small>worth making to sell</small></th></tr></thead><tbody>${body}</tbody></table></section>`;
  };
})();
