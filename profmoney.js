/* Professions: three ways to level, with today's auction house prices.
   Fastest way · Realistic (your own mats, plus gear for you) · Make money (still a skill-up chance / money only).
   Data: data/prof_money.json (built daily from WoW Forever recipe data + auction house house 111 prices). */
(function () {
  const BASE = 'https://zedward88.github.io/Wow-Character-Guides/';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let D = null, wait = null;
  const load = () => wait || (wait = fetch(BASE + 'data/prof_money.json?d=' + new Date().toISOString().slice(0, 10)).then(r => r.json()).then(d => (D = d)).catch(() => (D = {})));
  const CSS = `.pm{margin:0 0 18px}.pm table{width:100%;border-collapse:collapse;table-layout:fixed}.pm th,.pm td{vertical-align:top;padding:8px 10px;border-top:1px solid var(--line,#e3e3e8);text-align:left;font-size:14px}
.pm th{font-size:13px;color:var(--muted,#667)}.pm td.sk{width:74px;font-weight:700;white-space:nowrap}.pm td.f{background:rgba(46,160,90,.08)}.pm td.mo{background:rgba(240,194,90,.12)}
.pm .o{margin-bottom:8px}.pm .rn{font-weight:700}.pm .mt{font-size:12.5px;color:var(--muted,#667)}.pm .pr{font-size:12.5px}.pm .up{color:#1d6b12;font-weight:700}.pm .dn{color:#a33}
.pm .h{font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.03em;color:#8a5a00;margin:2px 0 4px}.pm .h2{margin-top:10px;color:#666}
.pm .dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:0;border:1px solid rgba(0,0,0,.35)}.pm .c-o{background:#ff8000}.pm .c-y{background:#ffd100}.pm .c-g{background:#40bf40}.pm .c-x{background:#9d9d9d}
.pm .you{display:inline-block;font-size:11px;font-weight:700;border-radius:4px;padding:0 5px;background:#fff1c9;color:#7a5200;margin-left:4px}.pm .sell{font-size:12.5px;margin-top:8px;padding-top:6px;border-top:1px dashed #ddd}
.pm tr.cur td{box-shadow:inset 0 0 0 9999px rgba(255,209,0,.12)}.pm tr.cur td.sk::after{content:'★ You';display:block;color:#b8860b;font-size:12px}.pm .key{font-size:12.5px;color:var(--muted,#667);margin:4px 0 8px}
.pm .gt .gtag{margin:2px 0 0}
@media (max-width:760px){.pm table,.pm tbody,.pm tr,.pm td{display:block;width:auto}.pm thead{display:none}.pm td.sk{width:auto}.pm td.f::before{content:'Fastest way';display:block;font-size:12px;color:#2e7d4f;font-weight:700}.pm td.re::before{content:'Realistic';display:block;font-size:12px;color:#556;font-weight:700}.pm td.mo::before{content:'Make money';display:block;font-size:12px;color:#8a5a00;font-weight:700}}`;
  const money = c => { c = Math.round(c || 0); const neg = c < 0; c = Math.abs(c); const g = Math.floor(c / 10000), s = Math.floor(c / 100) % 100, cc = c % 100; const t = (g ? g + 'g ' : '') + (s ? s + 's ' : '') + (!g && cc ? cc + 'c' : ''); return (neg ? '−' : '') + (t.trim() || '0c') };
  const col = (r, s) => s < r.c[0] ? 'o' : s < r.c[1] ? 'y' : s < r.c[2] ? 'g' : 'x';
  const CH = { o: 1, y: .7, g: .3, x: 0 };
  const CN = { o: 'Orange: a point every craft', y: 'Yellow: usually a point', g: 'Green: sometimes a point', x: 'Grey: no points' };
  const nm = i => (D.n && D.n[i]) || ('Item ' + i);
  const mats = r => r.r.map(([i, c]) => c + ' ' + nm(i)).join(' + ');
  const profit = r => r.ah ? Math.round(r.ah[0] * r.m * .95 - r.mv) : null;
  const solid = r => r.ah && r.ah[1] >= 2;
  const forYou = r => { const G = window.GEARCTX; if (!G || !r.eq || !window.gearTag) return ''; const t = Object.values(G.I || {}).find(x => x && x[0] === r.n); if (!t) return '';
    const tag = window.gearTag({ n: t[0], slot: t[2], type: t[3], stats: t[5], spells: t[6], rl: t[7] || r.rl, armor: /damage per second/.test(t[4] || '') ? '' : t[4], dps: /damage per second/.test(t[4] || '') ? t[4] : '' });
    return /% of best|Best in slot|For /.test(tag) ? tag : '' };
  const opt = (r, s, extra) => `<div class="o"><span class="dot c-${col(r, s)}" title="${CN[col(r, s)]}"></span><span class="rn">${esc(r.n)}</span>${r.m > 1 ? ` <span class="mt">(makes ${r.m})</span>` : ''}${r.s === 'V' ? ' <span class="mt">· pattern from a vendor</span>' : ''}<div class="mt">${esc(mats(r))}</div>${extra || ''}</div>`;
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
        return `<div class="o"><span class="rn">${esc(nm(i))}</span><div class="pr">AH ~${k.ah ? money(k.ah[0]) + ' (' + k.ah[1] + ' listed)' : 'none listed'} · vendor ${money(k.v)} · <b class="${vv === 'Vendor it' ? '' : 'up'}">${vv}</b></div>${cureTip}</div>` }).join('');
      return `<tr class="${cur >= a && cur < b ? 'cur' : ''}"><td class="sk">${a}–${b}</td><td class="f"><div class="rn">${esc(g[1])}</div><div class="mt">${esc(g[3] || '')}</div></td><td class="mo">${items}</td></tr>` };
    const when = (D.at || '').replace('T', ' ').replace('Z', ' UTC');
    return `<section class="pm"><h3 style="margin:0 0 4px">Skinning: what your skins are worth</h3><p class="key">For each skill range: where to skin, and whether to sell what you get on the auction house, vendor it, or keep it for Leatherworking. Prices: WoW Forever US Normal, Alliance auction house, ${esc(when)}, after the 5% AH cut.</p><table><thead><tr><th style="width:74px">Skill</th><th>Where to skin</th><th>What it's worth</th></tr></thead><tbody>${P.gath.map(row).join('')}</tbody></table></section>`;
  };

  window.profMoney = (name, P) => {
    if (!D) { load().then(() => { try { render('prof') } catch (e) {} }); return '<p class="note">Loading auction house prices…</p>' }
    if (!document.getElementById('pm-css')) { const st = document.createElement('style'); st.id = 'pm-css'; st.textContent = CSS; document.head.appendChild(st) }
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
      const fCell = fast ? opt(fast, s, `<div class="pr">Buying the mats today: ~${fast.mb != null ? money(fast.mb) : '?'} per craft (free if you skinned them)</div>`) : `<div class="o"><span class="rn">${esc(fe[1] || '')}</span></div>`;
      const rCell = (real.length ? real.map(r => opt(r, s)).join('') : '<p class="mt">Nothing else gives points here with your own mats.</p>') + mine.map(r => opt(r, s, `<div class="gt">${forYou(r)} <span class="you">For you</span></div>`)).join('');
      const mCell = `<div class="h">Still a skill-up chance</div>${mUp.length ? mUp.map(r => opt(r, s, priceLine(r))).join('') : '<p class="mt">Nothing sells for more than its mats today.</p>'}<div class="h h2">Money only (no points)</div>${mOnly.length ? mOnly.map(r => opt(r, s, priceLine(r))).join('') : '<p class="mt">Nothing worth it today.</p>'}${sell}`;
      return `<tr class="${cur >= a && cur < b ? 'cur' : ''}"><td class="sk">${a}–${b}</td><td class="f">${fCell}</td><td class="re">${rCell}</td><td class="mo">${mCell}</td></tr>`;
    }).join('');
    const when = (D.at || '').replace('T', ' ').replace('Z', ' UTC');
    return `<section class="pm"><h3 style="margin:0 0 4px">${esc(name)}: three ways to level</h3><p class="key"><b>Fastest way</b>: the plan below. <b>Realistic</b>: other recipes that still give points using your own skins plus vendor thread, salt and dye, and gear worth making for yourself. <b>Make money</b>: crafts that sell on the auction house for more than your mats are worth, first ones that can still give a point, then ones that only make money. Dots: <span class="dot c-o"></span>orange <span class="dot c-y"></span>yellow <span class="dot c-g"></span>green <span class="dot c-x"></span>grey at the start of each row. Prices: WoW Forever US Normal, Alliance auction house, ${esc(when)}, after the 5% AH cut.</p><table><thead><tr><th style="width:74px">Skill</th><th>Fastest way</th><th>Realistic</th><th>Make money</th></tr></thead><tbody>${body}</tbody></table></section>`;
  };
})();
