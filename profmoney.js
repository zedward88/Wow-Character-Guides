/* Professions: three ways to level, with today's auction house prices.
   Fastest way · Realistic (your own mats, plus gear for you) · Make money (still a skill-up chance / money only).
   Data: data/prof_money.json (built daily from WoW Forever recipe data + auction house house 111 prices). */
(function () {
  const BASE = 'https://zedward88.github.io/Wow-Character-Guides/';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let D = null, wait = null, IT = {}, LT = {};
  window.pmRe = () => { let g = ''; try { g = localStorage.getItem('gprof') || '' } catch (e) {} if (window.psub) window.psub(g) };
  fetch(BASE + 'data/prof_items.json?v=13&d=' + new Date().toISOString().slice(0, 10)).then(r => r.json()).then(j => { IT = j }).catch(() => {});
  fetch(BASE + 'data/loot_items.json').then(r => r.json()).then(j => { LT = j }).catch(() => {});
  const load = () => wait || (wait = fetch(BASE + 'data/prof_money.json?v=13&d=' + new Date().toISOString().slice(0, 13)).then(r => r.json()).then(d => (D = d)).catch(() => (D = {})));
  const CSS = `.pm{margin:0 0 18px}.pm table{width:100%;border-collapse:collapse;table-layout:fixed}.pm th,.pm td{vertical-align:top;padding:8px 10px;border-top:1px solid var(--line,#e3e3e8);text-align:left;font-size:14px}
.pm th{font-size:13px;color:var(--muted,#667)}.pm td.sk{width:74px;font-weight:700;white-space:nowrap}.pm td.f{background:rgba(46,160,90,.08)}.pm td.mo{background:rgba(240,194,90,.12)}
.pm .o{margin-bottom:8px}.pm .rn{font-weight:700}.pm .mt{font-size:12.5px;color:var(--muted,#667)}.pm .pr{font-size:12.5px}.pm .up{color:#1d6b12;font-weight:700}.pm .dn{color:#a33}
.pm .h{font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.03em;color:#8a5a00;margin:2px 0 4px}.pm .h2{margin-top:10px;color:#666}
.pm .dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:0;border:1px solid rgba(0,0,0,.35)}.pm .c-o{background:#ff8000}.pm .c-y{background:#ffd100}.pm .c-g{background:#40bf40}.pm .c-x{background:#9d9d9d}
.pm .you{display:inline-block;font-size:11px;font-weight:700;border-radius:4px;padding:0 5px;background:#fff1c9;color:#7a5200;margin-left:4px}.pm .sell{font-size:12.5px;margin-top:8px;padding-top:6px;border-top:1px dashed #ddd}
.pm tr.cur td{box-shadow:inset 0 0 0 9999px rgba(255,209,0,.12)}.pm tr.cur td.sk::after{content:'★ You';display:block;color:#b8860b;font-size:12px}.pm .key{font-size:12.5px;color:var(--muted,#667);margin:4px 0 8px}
.pm .gt .gtag{margin:2px 0 0}.pm .chv{vertical-align:-1px;margin-right:5px}.pm .gry{font-size:11px;font-weight:600;color:#888;border:1px solid #ccc;border-radius:6px;padding:0 5px;margin-right:5px}.pm tr.rk td{background:#173d73;color:#fff;font-weight:700;font-size:13px;padding:6px 10px}.pm .cnt{font-weight:800;margin-right:3px}.pm .coin,.pmtip .coin{display:inline-block;width:10px;height:10px;border-radius:50%;vertical-align:-1px;margin:0 1px 0 2px;box-shadow:inset 0 -1px 0 rgba(0,0,0,.35),0 0 0 1px rgba(0,0,0,.25)}.coin.cg{background:radial-gradient(circle at 35% 30%,#fffbd0,#ffd700 45%,#c99a00)}.coin.cs{background:radial-gradient(circle at 35% 30%,#ffffff,#d8dde5 45%,#8d949e)}.coin.cc{background:radial-gradient(circle at 35% 30%,#f0b48a,#a0522d 50%,#5e2b0f)}.pm .mny{white-space:nowrap}
.pm .then{font-size:12.5px;margin-top:2px}.pm .toah{color:#24507a;background:#dde9f5;border:1px solid #b9cfe6;border-radius:4px;padding:0 5px;font-weight:700}.pm .towr,.pmtip .towr{color:#5b3a8c;background:#ece4f6;border:1px solid #d3c3ea;border-radius:4px;padding:0 5px;font-weight:700}.pm .tonx{color:#3d5a2a;background:#e6efdc;border:1px solid #c8dbb5;border-radius:4px;padding:0 5px;font-weight:700}.pm [data-tt]{cursor:help}.pm .o[data-tt]:hover{background:rgba(0,0,0,.04);border-radius:6px}.pmtip .sec{margin-top:6px;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:#ffd100}.pm .tovn{color:#7a4a12;background:#f3e6d3;border:1px solid #e0c9a6;border-radius:4px;padding:0 5px;font-weight:700}.pm .then b{font-weight:700}.pm a.pmi{display:inline!important;width:auto!important;padding:0!important;margin:0!important;background:none!important;border:0!important;border-bottom:1px dotted rgba(0,0,0,.35)!important;color:inherit;text-decoration:none;cursor:help;font:inherit}.pm .q2{color:#1a7f00}.pm .q3{color:#0070dd}.pm .q4{color:#a335ee}
.rcms{margin:6px 0 8px;display:flex;gap:6px;flex-wrap:wrap}.rcm{border:1px solid #c9ccd6;background:#fff;border-radius:999px;padding:4px 12px;font:600 13px system-ui;cursor:pointer}.rcm.on{background:#173d73;color:#fff;border-color:#173d73}.pmmap{border:0;background:#173d73;color:#fff;border-radius:6px;padding:2px 8px;font:600 12px system-ui;cursor:pointer}.psubs{margin:8px 0 12px}
.pm .keybox{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:4px 18px;font-size:13px;background:rgba(23,61,115,.05);border:1px solid rgba(23,61,115,.15);border-radius:10px;padding:10px 14px;margin:0 0 10px}.pm .keybox ul{margin:3px 0 0;padding-left:18px}.pm .keybox li{margin:1px 0}.pm .kb-foot{grid-column:1/-1;font-size:12px;color:var(--muted,#667);margin-top:4px}
.pm thead th{position:sticky;top:0;z-index:2;background:#eef1f6}.pm th.hf,.pm th.hr,.pm th.hm{font-size:16px;font-weight:800;color:#1a1d29;padding:10px 12px;border-top:4px solid}.pm th.hf{background:#d6ecdd;border-top-color:#2e9a5a}.pm th.hr{background:#dfe6f0;border-top-color:#5b7aa6}.pm th.hm{background:#f5e6c4;border-top-color:#c99a2e}
.pm th small{display:block;font-weight:500;font-size:11.5px;color:var(--muted,#667)}
.pmtip{position:fixed;z-index:9999;max-width:360px;background:#0c0f1a;border:1px solid #6b6b6b;border-radius:6px;padding:8px 10px;color:#fff;font:13px/1.35 system-ui,sans-serif;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.5)}
.pmtip .tn{font-weight:700;font-size:14px}.pmtip .r{display:flex;justify-content:space-between;gap:14px;white-space:nowrap}.pmtip .g{color:#1eff00}.pmtip .y{color:#ffd100}.pmtip .dim{color:#bbb}.pmtip .t-poor{color:#9d9d9d}.pmtip .t-common{color:#fff}.pmtip .t-uncommon{color:#1eff00}.pmtip .t-rare{color:#0070dd}.pmtip .t-epic{color:#a335ee}
@media (max-width:760px){.pm table,.pm tbody,.pm tr,.pm td{display:block;width:auto}.pm thead{display:none}.pm td.sk{width:auto}.pm td.f::before{content:'Most efficient';display:block;font-size:12px;color:#2e7d4f;font-weight:700}.pm td.re::before{content:'Makes sense for you';display:block;font-size:12px;color:#556;font-weight:700}.pm td.mo::before{content:'Make money';display:block;font-size:12px;color:#8a5a00;font-weight:700}}`;
  const COIN = k => `<span class="coin c${k[0]}" title="${k}"></span>`;
  const money = c => { c = Math.round(c || 0); const neg = c < 0; c = Math.abs(c); const g = Math.floor(c / 10000), s = Math.floor(c / 100) % 100, cc = c % 100;
    const parts = []; if (g) parts.push(`${g}${COIN('gold')}`); if (s) parts.push(`${s}${COIN('silver')}`); if ((!g && cc) || !parts.length) parts.push(`${cc}${COIN('copper')}`);
    return `<span class="mny">${neg ? '−' : ''}${parts.join(' ')}</span>` };
  const CHV = (c, n) => { const ys = n === 2 ? [5, 10] : [8]; return `<svg class="chv" viewBox="0 0 12 13" width="11" height="12" aria-hidden="true">${ys.map(y => `<path d="M2 ${y} L6 ${y - 4} L10 ${y}" fill="none" stroke="#1a1408" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 ${y} L6 ${y - 4} L10 ${y}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>` };
  const CHC = { o: CHV('#ff8a00', 2), y: CHV('#ffd100', 1), g: CHV('#40c040', 1), x: '' };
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
  let tipEl = null; const TT = []; const tt = h => { TT.push(h); return TT.length - 1 };
  const hook = () => { if (window.__pmHook) return; window.__pmHook = 1; tipEl = document.createElement('div'); tipEl.className = 'pmtip'; tipEl.style.display = 'none'; document.body.appendChild(tipEl);
    const place = el => { const r = el.getBoundingClientRect(); let x = r.right + 10, y = r.top; if (x + 320 > innerWidth) x = Math.max(4, r.left - 320); tipEl.style.left = x + 'px'; tipEl.style.top = Math.max(4, Math.min(y, innerHeight - tipEl.offsetHeight - 8)) + 'px' };
    document.addEventListener('mouseover', e => { if (!e.target.closest) return; const a = e.target.closest('.pm a.pmi'), b = e.target.closest('.pm [data-tt]'); if (!a && !b) return;
      tipEl.innerHTML = a && !b ? card(a.dataset.i) : TT[+b.dataset.tt] || ''; tipEl.style.display = 'block'; place(b || a) });
    document.addEventListener('mouseout', e => { if (e.target.closest && e.target.closest('.pm a.pmi, .pm [data-tt]')) tipEl.style.display = 'none' });
    addEventListener('scroll', () => { if (tipEl) tipEl.style.display = 'none' }, { passive: true }) };
  // What to do with it once it's made: a marker only; the prices are in the hover card.
  const AHX = 1.5;
  const ahOrVendor = (a, v) => a && a >= v * AHX;
  const netAH = (r, m) => r && r.ah && r.ah[1] >= 3 ? Math.round(r.ah[0] * (m || 1) * .95) : 0;
  const TAG = { ah: '<b class="toah">sell on the AH</b>', vn: '<b class="tovn">vendor it</b>', wr: '<b class="towr">wear one</b>', nx: '<b class="tonx">use it for your next crafts</b>' };
  const isMid = r => r.n && /^(Light|Medium|Heavy|Thick|Rugged) Leather$|^Cured |Bar$|Grinding Stone$|^Bolt of |Blasting Powder$|^Copper Tube$|^Bronze Tube$|^Handful of |Rod$/.test(r.n);
  const moveOf = r => ahOrVendor(netAH(r, r.m), (r.v || 0) * r.m) ? 'ah' : 'vn';
  const USE = { Cooking: 'eat it', 'First Aid': 'use it', Alchemy: 'use it' };
  let PNAME = '';
  const marker = (r, you) => !r.i ? '<b class="tonx">enchant your gear (or a friend\'s)</b>' : (USE[PNAME] && moveOf(r) === 'vn') ? `<b class="tonx">${USE[PNAME]}</b> <span class="mt">or</span> ${TAG.vn}` : you ? `${TAG.wr} <span class="mt">extras:</span> ${TAG[moveOf(r)]}` : isMid(r) ? TAG.nx : TAG[moveOf(r)];
  const SRC = r => r.s === 'V' ? 'Pattern from a vendor' : r.s === 'P' ? 'Pattern from a drop, quest or reputation' : 'From the trainer';
  const details = (r, s, extra) => { const v = (r.v || 0) * r.m, a = netAH(r, r.m), p = profit(r), mv = moveOf(r);
    const matRow = ([i, c]) => { const k = (D.skin || {})[i]; const vb = (D.vend || {})[i]; const pr = PRICE(i);
      return `<div class="r"><span>${c} × ${esc(nm(i))}</span><span class="dim">${vb ? 'vendor ' + money(vb * c) : pr ? 'AH ~' + money(pr * c) : ''}</span></div>` };
    return `<div class="tn t-${['poor', 'common', 'uncommon', 'rare', 'epic'][r.q] || 'common'}">${esc(r.n)}${r.m > 1 ? ' <span class="dim">(makes ' + r.m + ')</span>' : ''}</div>
<div class="dim">${SRC(r)} · learn at about ${r.l}${col(r, s) !== 'x' ? '' : ' · no points at ' + s}</div>
<div class="sec">What it takes</div>${r.r.map(matRow).join('')}${extra || ''}
${r.i ? `<div class="sec">What it sells for</div><div class="r"><span>AH</span><span>${r.ah ? '~' + money(r.ah[0] * r.m) + ' <span class="dim">(' + r.ah[1] + ' listed)</span>' : 'none listed'}</span></div><div class="r"><span>Vendor</span><span>${money(v)}</span></div>` : ''}
<div class="sec">Best move</div><div>${!r.i ? 'An enchant: put it on your gear or a friend\'s.' : isMid(r) ? 'Use it for your next crafts.' : mv === 'ah' ? 'Sell on the AH.' : a ? 'Vendor it (the AH doesn\'t pay enough more).' : 'Vendor it (none on the AH).'}</div>
${p != null && r.ah && r.ah[1] >= 2 ? `<div class="r" style="margin-top:4px"><span>Mats on the AH instead</span><span>~${money(r.mv)}</span></div><div class="r"><span>${p > 0 ? 'Profit from crafting' : 'Loss from crafting'}</span><span class="${p > 0 ? 'g' : ''}">${p > 0 ? '+' : '−'}${money(Math.abs(p))}</span></div>` : ''}` };
  const PRICE = i => { const k = (D.skin || {})[i]; if (k && k.ah) return k.ah[0]; const r = Object.values(D.p || {}).flat().find(x => x.i === i); return r && r.ah ? r.ah[0] : 0 };
  const opt = (r, s, o) => { o = o || {}; const p = profit(r);
    return `<div class="o" data-tt="${tt(details(r, s, o.extra))}"><span title="${CN[col(r, s)]}">${CHC[col(r, s)]}</span>${o.cnt ? `<span class="cnt">${o.cnt}×</span>` : ''}<span class="rn">${r.i ? itl(r.i, `<span class="q${r.q}">${esc(r.n)}</span>`) : esc(r.n)}</span>${o.gt ? `<div class="gt">${o.gt} <span class="you">For you</span></div>` : ''}<div class="then">${marker(r, o.you)}${o.money && p > 0 ? ` <span class="up">+${money(p)} profit</span>` : ''}</div></div>` };
  const MAIN = { 'Leatherworking': [2318, 2319, 4234, 4304, 8170], 'Blacksmithing': [2840, 2841, 3575, 3859, 3860, 6037, 12359], 'Engineering': [2840, 2841, 3575, 3860, 6037, 12359], 'Tailoring': [2589, 2592, 4306, 4338, 14047], 'First Aid': [2589, 2592, 4306, 4338, 14047] };

  // Skinning: for each skill range, what the leather and hides you get are worth, and the best thing to do with them.
  const TIERS = [[0, [2934, 2318, 783]], [100, [2319, 4232]], [150, [4234, 4235]], [200, [4304, 8169]], [250, [8170, 8171]]];
  const CURE = { 783: 'Cured Light Hide', 4232: 'Cured Medium Hide', 4235: 'Cured Heavy Hide', 8169: 'Cured Thick Hide', 8171: 'Cured Rugged Hide' };
  const skinMoney = P => {
    if (!P || !P.gath) return '';
    const lw = (D.p || {}).Leatherworking || [];
    const cur = +P.cur || 0;
    const verdict = i => { const k = D.skin[i] || {}; const a = k.ah, v = k.v || 0; if (!a || a[1] < 3) return ['Vendor it', v];
      const net = Math.round(a[0] * .95); return ahOrVendor(net, v) ? ['Sell on the AH', net] : ['Vendor it', v] };
    const row = g => { const a = +String(g[0]).split('-')[0], b = +String(g[0]).split('-')[1]; const kw = { Light: [2934, 2318, 783], Medium: [2319, 4232], Heavy: [4234, 4235], Thick: [4304, 8169], Rugged: [8170, 8171] }; const w = Object.keys(kw).find(k => new RegExp('^' + k).test(g[1] || '')); const t = w ? kw[w] : TIERS.filter(x => a >= x[0]).pop()[1];
      const items = t.map(i => { const k = D.skin[i] || {}; const [vv] = verdict(i); const cure = CURE[i] && lw.find(r => r.n === CURE[i]);
        const rawNet = k.ah && k.ah[1] >= 3 ? Math.round(k.ah[0] * .95) : 0, rawBest = ahOrVendor(rawNet, k.v || 0) ? rawNet : (k.v || 0);
        const cNet = cure && cure.ah && cure.ah[1] >= 3 ? Math.round(cure.ah[0] * .95) : 0, cV = cure ? cure.v || 0 : 0, cBest = ahOrVendor(cNet, cV) ? cNet : cV;
        const extra = cure ? cure.r.filter(x => x[0] !== i).reduce((a, [x, c]) => a + ((D.vend || {})[x] || 0) * c, 0) : 0;
        const cureIt = cure && cBest - extra > rawBest * 1.1;
        const h = `<div class="tn">${esc(nm(i))}</div><div class="r"><span>AH</span><span>${k.ah ? '~' + money(k.ah[0]) + ' <span class="dim">(' + k.ah[1] + ' listed)</span>' : 'none listed'}</span></div><div class="r"><span>Vendor</span><span>${money(k.v)}</span></div>${cure ? `<div class="sec">Cured (Leatherworking${cure.l > cur ? ' ' + cure.l : ''})</div><div class="r"><span>${esc(cure.n)}, AH</span><span>${cure.ah ? '~' + money(cure.ah[0]) : 'none'}</span></div><div class="r"><span>${esc(cure.n)}, vendor</span><span>${money(cV)}</span></div><div class="r"><span>Salt to cure it</span><span>${money(extra)}</span></div>` : ''}<div class="sec">Best move</div><div>${cureIt ? 'Cure it first, then ' + (ahOrVendor(cNet, cV) ? 'sell on the AH.' : 'vendor it.') : cure ? 'Curing doesn\'t add enough: ' : ''}${cureIt ? '' : vv === 'Vendor it' ? 'Vendor it.' : 'Sell on the AH.'}</div>`;
        const mk = cureIt ? `<b class="tonx">cure it</b>, then ${ahOrVendor(cNet, cV) ? TAG.ah : TAG.vn}` : `${cure ? '<b>sell it raw</b>: ' : ''}${vv === 'Vendor it' ? TAG.vn : TAG.ah}`;
        return `<div class="o" data-tt="${tt(h)}"><span class="rn">${itl(i, esc(nm(i)))}</span><div class="then">${mk}</div></div>` }).join('');
      return `<tr class="${cur >= a && cur < b ? 'cur' : ''}"><td class="sk">${a}–${b}</td><td class="f"><div class="rn">${esc(g[1])}</div><div class="mt">${esc(g[3] || '')}</div></td><td class="mo">${items}</td></tr>` };
    const when = (D.at || '').replace('T', ' ').replace('Z', ' UTC');
    return `<section class="pm"><h3 style="margin:0 0 4px">Skinning: what your skins are worth</h3><div class="keybox"><div><b>Hides</b><ul><li><b class="tonx">cure it</b> when the cured hide (Leatherworking) is worth clearly more than the raw hide plus salt</li><li><b>sell it raw</b> otherwise</li></ul></div><div><b>What to do with it</b><ul><li><b class="toah">sell on the AH</b> only when the AH pays at least 50% more than a vendor (after the 5% AH cut)</li><li><b class="tovn">vendor it</b> otherwise</li></ul></div><div class="kb-foot">Hover any item for its prices. Prices: WoW Forever US Normal, Alliance AH, ${esc(when)}.</div></div><table><thead><tr><th style="width:74px">Skill</th><th>Where to skin</th><th>What it's worth</th></tr></thead><tbody>${P.gath.map(row).join('')}</tbody></table></section>`;
  };

  // Recipes to buy, as its own tab (same data as the trainer box's pop-out)
  let REC = null; const loadRec = () => REC ? Promise.resolve(REC) : fetch(BASE + 'data/recipes.json?v=2').then(r => r.json()).then(j => (REC = j)).catch(() => (REC = {}));
  window.recipesTab = (p, cur) => {
    hook(); if (!D) load();
    if (!REC || !D) { Promise.all([loadRec(), load()]).then(() => { window.pmRe() }); return '<p class="note">Loading recipes…</p>' }
    const L = REC[p] || []; let mode = 'now'; try { mode = localStorage.getItem('rcmode') || 'now' } catch (e) {}
    const pick = mode === 'now' ? L.filter(r => r.sk <= cur) : mode === 'soon' ? L.filter(r => r.sk > cur && r.sk <= Math.min(300, cur + 50)) : L;
    const chip = (k, t) => `<button type="button" class="rcm${mode === k ? ' on' : ''}" onclick="try{localStorage.setItem('rcmode','${k}')}catch(e){};pmRe()">${t}</button>`;
    const lw = ((D || {}).p || {})[p] || [];
    return `<section class="pm"><h3 style="margin:0 0 4px">🛒 ${esc(p)} recipes you can buy</h3><p class="key">You're at ${cur} skill. These patterns are sold by vendors (trainer recipes aren't listed). Hover a recipe for what it makes. A chevron shows the chance of a point at your skill; no chevron means no points.</p><div class="rcms">${chip('now', 'You can learn now')}${chip('soon', 'Next 50 skill')}${chip('all', 'All ' + L.length)}</div>
<table><thead><tr><th style="width:60px">Skill</th><th>Recipe</th><th style="width:110px">Price</th><th>Sold by</th></tr></thead><tbody>${pick.map(r => { const made = lw.find(x => x.n === r.n.replace(/^[^:]+: /, ''));
      return `<tr><td class="sk">${r.sk}</td><td>${made ? `<span title="${CN[col(made, cur)]}">${CHC[col(made, cur)]}</span>` + itl(made.i, esc(r.n)) : esc(r.n)}${made && made.ah && made.ah[1] >= 3 ? `<div class="mt">Makes an item that sells ~${money(made.ah[0])} on the AH</div>` : ''}</td><td>${money(r.c)}</td><td>${r.v.map(v => `<div><b>${esc(v.n)}</b> <span class="mt">${esc(v.zn)} ${Math.round(v.x)}, ${Math.round(v.y)}</span> <button type="button" class="pmmap" data-v='${esc(JSON.stringify({ n: v.n, sub: v.sub || 'Vendor', z: v.z, zn: v.zn, x: v.x, y: v.y, id: v.id }))}'>📍 Map</button></div>`).join('')}</td></tr>` }).join('') || '<tr><td colspan="4" class="mt">None at this skill.</td></tr>'}</tbody></table><p class="mt">Recipe vendors from QuestieDB (WoW Forever data); skill and price from Blizzard's item data. Some vendor recipes are limited stock.</p></section>`;
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.pmmap'); if (b && window.trainerMap) window.trainerMap(JSON.parse(b.dataset.v)) });
  // Sub-tabs for a crafting profession: where to train · where to farm · leveling guide · recipes to buy
  window.profSubs = (sel, P, parts) => {
    const subs = parts.worth ? [['train', '📍 Where to train'], ['farm', '🌾 Where to farm'], ['level', '💰 What it\'s worth']] : [['train', '📍 Where to train'], ['farm', '🌾 Where to farm'], ['level', '📈 Leveling guide'], ['rec', '🛒 Recipes to buy']];
    let cur = 'level'; try { cur = localStorage.getItem('gprofsub') || 'level' } catch (e) {} if (!subs.some(x => x[0] === cur)) cur = 'level';
    const bar = `<nav class="lvtabs psubs" role="tablist" aria-label="${esc(sel)} sections">${subs.map(([k, t]) => `<button role="tab" aria-selected="${k === cur}" onclick="try{localStorage.setItem('gprofsub','${k}')}catch(e){};pmRe()">${t}</button>`).join('')}</nav>`;
    return bar + (cur !== 'train' && window.trainerNext ? window.trainerNext(sel, P) : '') + (cur === 'train' ? parts.train() : cur === 'farm' ? parts.farm() : cur === 'rec' ? recipesTab(sel, +P.cur || 0) : parts.worth ? parts.worth() : parts.level());
  };

  // Mining: for each range, sell the ore or smelt it first (and what each is worth).
  const mineMoney = P => {
    if (!P || !P.gath) return '';
    const M = (D.p || {}).Mining || []; const cur = +P.cur || 0; const byName = {}; Object.entries(D.n || {}).forEach(([i, n]) => { byName[n] = +i });
    const net = i => { const k = D.skin[i] || {}; return k.ah && k.ah[1] >= 3 ? Math.round(k.ah[0] * .95) : 0 };
    const tag = (a, v) => ahOrVendor(a, v) ? `<b class="toah">sell on the AH</b> ~${money(a)}` : `<b class="tovn">vendor it</b> ${money(v)}`;
    const row = g => { const [a, b] = String(g[0]).split('-').map(Number);
      const ores = String(g[1]).split(/,\s*/).map(x => x.replace(/\s*\(.*\)/, '').trim()).map(x => byName[x]).filter(Boolean);
      const items = ores.map(o => { const k = D.skin[o] || {}; const sm = M.find(r => r.r.length === 1 && r.r[0][0] === o); const bar = sm && sm.i;
        const oa = net(o), ov = k.v || 0, bk = bar ? D.skin[bar] || {} : {}; const ba = bar ? net(bar) : 0, bv = bk.v || 0;
        const best = ahOrVendor(oa, ov) ? oa : ov, bbest = ahOrVendor(ba, bv) ? ba : bv; const smelt = bar && bbest > best * 1.1;
        const h = `<div class="tn">${esc(nm(o))}</div><div class="r"><span>Ore, AH</span><span>${k.ah ? '~' + money(k.ah[0]) + ' <span class="dim">(' + k.ah[1] + ')</span>' : 'none'}</span></div><div class="r"><span>Ore, vendor</span><span>${money(ov)}</span></div>${bar ? `<div class="r"><span>${esc(nm(bar))}, AH</span><span>${bk.ah ? '~' + money(bk.ah[0]) + ' <span class="dim">(' + bk.ah[1] + ')</span>' : 'none'}</span></div><div class="r"><span>${esc(nm(bar))}, vendor</span><span>${money(bv)}</span></div>` : ''}<div class="sec">Best move</div><div>${smelt ? 'Smelt it first: the bar is worth more than the ore.' : 'Sell the ore: smelting it doesn\'t add enough value.'} ${((smelt ? ahOrVendor(ba, bv) : ahOrVendor(oa, ov)) ? 'Sell on the AH.' : 'Vendor it (the AH doesn\'t pay enough more).')}</div>${sm ? `<div class="dim" style="margin-top:4px">Smelting gives Mining points while it has a chevron${sm.l > cur ? '; smelt at Mining ' + sm.l : ''}.</div>` : ''}`;
        const pts = sm && sm.l <= cur ? `<span title="${CN[col(sm, cur)]}">${CHC[col(sm, cur)]}</span>` : '';
        return `<div class="o" data-tt="${tt(h)}"><span class="rn">${itl(o, esc(nm(o)))}</span><div class="then">${smelt ? `${pts}<b>smelt it</b>, then ${ahOrVendor(ba, bv) ? TAG.ah : TAG.vn} the bars` : `<b>sell the ore</b>: ${ahOrVendor(oa, ov) ? TAG.ah : TAG.vn}${sm && sm.l <= cur && col(sm, cur) !== 'x' ? ` <span class="mt">(smelting still gives points ${CHC[col(sm, cur)]})</span>` : ''}`}</div></div>` }).join('') || '<p class="mt">No prices for these yet.</p>';
      return `<tr class="${cur >= a && cur < b ? 'cur' : ''}"><td class="sk">${a}–${b}</td><td class="f"><div class="rn">${esc(g[1])}</div><div class="mt">${esc(g[3] || '')}</div>${g[2] ? `<div class="mt">${esc(g[2])}</div>` : ''}</td><td class="mo">${items}</td></tr>` };
    const when = (D.at || '').replace('T', ' ').replace('Z', ' UTC');
    return `<section class="pm"><h3 style="margin:0 0 4px">Mining: sell the ore or smelt it?</h3><div class="keybox"><div><b>Sell or smelt</b><ul><li><b>smelt it</b> when the bar is worth more than the ore</li><li>Smelting gives points while it shows a chevron</li></ul></div><div><b>What to do with it</b><ul><li><b class="toah">sell on the AH</b> only when the AH pays at least 50% more than a vendor (after the 5% AH cut)</li><li><b class="tovn">vendor it</b> otherwise</li></ul></div><div class="kb-foot">Hover any ore for its prices. Prices: WoW Forever US Normal, Alliance AH, ${esc(when)}.</div></div><table><thead><tr><th style="width:74px">Skill</th><th>Where to mine</th><th>Sell or smelt</th></tr></thead><tbody>${P.gath.map(row).join('')}</tbody></table></section>`;
  };

  // Herbalism / Fishing: for each range, sell what you gather on the AH or vendor it (hover for prices).
  const gatherMoney = (name, P) => {
    if (!P || !P.gath) return ''; const cur = +P.cur || 0; const byName = {}; Object.entries(D.n || {}).forEach(([i, n]) => { byName[n] = +i });
    const cook = ((D.p || {}).Cooking || []);
    const row = g => { const [a, b] = String(g[0]).split('-').map(Number);
      const ids = String(g[1]).replace(/\([^)]*\)/g, '').split(/,\s*/).map(x => byName[x.trim()]).filter(Boolean);
      const items = ids.map(i => { const k = D.skin[i] || {}; const net = k.ah && k.ah[1] >= 3 ? Math.round(k.ah[0] * .95) : 0; const go = ahOrVendor(net, k.v || 0);
        const c = name === 'Fishing' && cook.find(r => r.r.some(x => x[0] === i));
        const h = `<div class="tn">${esc(nm(i))}</div><div class="r"><span>AH</span><span>${k.ah ? '~' + money(k.ah[0]) + ' <span class="dim">(' + k.ah[1] + ' listed)</span>' : 'none listed'}</span></div><div class="r"><span>Vendor</span><span>${money(k.v)}</span></div>${c ? `<div class="sec">Cooking</div><div>Cook it: ${esc(c.n)}${c.ah ? ' (~' + money(c.ah[0]) + ' on the AH)' : ''}</div>` : ''}<div class="sec">Best move</div><div>${go ? 'Sell on the AH.' : k.ah ? 'Vendor it (the AH doesn\'t pay enough more).' : 'Vendor it.'}</div>`;
        return `<div class="o" data-tt="${tt(h)}"><span class="rn">${itl(i, esc(nm(i)))}</span><div class="then">${go ? TAG.ah : TAG.vn}${c ? ' <span class="mt">or cook it</span>' : ''}</div></div>` }).join('') || '<p class="mt">No prices for these yet.</p>';
      return `<tr class="${cur >= a && cur < b ? 'cur' : ''}"><td class="sk">${a}–${b}</td><td class="f"><div class="rn">${esc(g[1])}</div><div class="mt">${esc(g[3] || '')}</div>${g[2] ? `<div class="mt">${esc(g[2])}</div>` : ''}</td><td class="mo">${items}</td></tr>` };
    const when = (D.at || '').replace('T', ' ').replace('Z', ' UTC');
    return `<section class="pm"><h3 style="margin:0 0 4px">${esc(name)}: what it's worth</h3><div class="keybox"><div><b>What to do with it</b><ul><li><b class="toah">sell on the AH</b> only when the AH pays at least 50% more than a vendor (after the 5% AH cut)</li><li><b class="tovn">vendor it</b> otherwise</li></ul></div><div class="kb-foot">Hover any item for its prices. Prices: WoW Forever US Normal, Alliance AH, ${esc(when)}.</div></div><table><thead><tr><th style="width:74px">Skill</th><th>Where to ${name === 'Fishing' ? 'fish' : 'pick'}</th><th>What it's worth</th></tr></thead><tbody>${P.gath.map(row).join('')}</tbody></table></section>`;
  };

  window.profMoney = (name, P) => {
    if (!D) { load().then(() => { window.pmRe() }); return '<p class="note">Loading auction house prices…</p>' }
    if (!document.getElementById('pm-css')) { const st = document.createElement('style'); st.id = 'pm-css'; st.textContent = CSS; document.head.appendChild(st) }
    hook(); TT.length = 0; PNAME = name;
    if (name === 'Skinning') return skinMoney(P);
    if (name === 'Mining') return mineMoney(P);
    if (['Herbalism', 'Fishing'].includes(name)) return gatherMoney(name, P);
    const L = (D.p || {})[name]; if (!L || !P || !(P.rows || P.gath)) return '';
    const cur = +P.cur || 0;
    const low = x => String(x || '').toLowerCase();
    const findR = n => L.find(r => r.n === n) || L.find(r => low(r.n) === low(n)) || L.find(r => r.i && low(nm(r.i)) === low(n));
    // the guide's route: either the detailed rows, or the short "Craft ×N" list
    const rows = P.rows ? P.rows.filter(r => Array.isArray(r) && ((/^\d+-\d+$/.test(r[0]) && Array.isArray(r[2])) || r[0] === 'T'))
      : P.gath.filter(g => /×\s*\d+/.test(g[1])).map(g => { const parts = String(g[1]).split(/,\s*then\s+/i).map(x => { const m = /^(.*?)\s*×\s*(\d+)/.exec(x.trim()); return m ? [+m[2], m[1].trim(), 0, 1, ''] : null }).filter(Boolean);
          return [g[0], 0, [parts[0] || [0, '', 0, 1, ''], ['n', 'Trainer', 0]], { note: g[2], mats: g[3], more: parts.slice(1) }] });
    const body = rows.map(row => {
      if (row[0] === 'T') return `<tr class="rk"><td colspan="4">Train ${esc(row[1])} (${esc(row[2])})${row[3] ? ' · ' + money(row[3]) : ''}</td></tr>`;
      const [a, b] = row[0].split('-').map(Number), s = a;
      const k = row[2].findIndex(x => x[0] === 'n'); const fe = row[2][k > 0 ? k - 1 : 0] || [];
      const fast = findR(fe[1]) || null; const xtra = row[3] && typeof row[3] === 'object' ? row[3] : null;
      const ok = r => r.l <= s && r.s !== 'P';
      const live = L.filter(r => ok(r) && s < r.c[2]);
      // Realistic: cheapest points from your own skins and vendor thread/salt/dye
      const real = live.filter(r => r.own && r.n !== fe[1]).map(r => [r.mv / CH[col(r, s)], r]).sort((x, y) => x[0] - y[0]).slice(0, 3).map(x => x[1]);
      const mine = live.filter(r => r.n !== fe[1] && !real.includes(r) && forYou(r)).slice(0, 2);
      // Make money
      const good = r => solid(r) && profit(r) > Math.max(300, r.mv * .2);
      const mUp = live.filter(good).sort((x, y) => profit(y) - profit(x)).slice(0, 2);
      const mOnly = L.filter(r => ok(r) && s >= r.c[2] && r.l <= b && good(r)).sort((x, y) => profit(y) - profit(x)).slice(0, 2);
      const leather = (fast ? fast.r.map(x => x[0]) : []).find(i => MAIN[name] && MAIN[name].includes(i)) || (MAIN[name] ? MAIN[name][0] : (fast && fast.r[0] ? fast.r[0][0] : 0));
      const sk = D.skin && D.skin[leather];
      const n = +fe[0] || 0, tr = row[2][k] || [], prep = row[2][0] && row[2][0][0] === 'cf';
      const need = row[2].slice(k + 1).filter(x => typeof x[0] === 'number').map(x => `${x[0]} ${itl(x[2], esc(x[1]))}${x[4] && /vendor/i.test(x[4]) ? ' <span class="mt">(vendor)</span>' : ''}`).join(' + ');
      const fCell = fast ? opt(fast, s, { cnt: n, you: !!forYou(fast), extra: `<div class="sec">This step</div><div>Make ${n}: ${need || (xtra && xtra.mats ? esc(xtra.mats) : mats(fast))}</div>${xtra && xtra.more && xtra.more.length ? `<div>Then: ${xtra.more.map(m => m[0] + '× ' + esc(m[1])).join(', ')}</div>` : ''}${xtra && xtra.note ? `<div class="dim">${esc(xtra.note)}</div>` : ''}${tr[2] ? `<div>Learn it: ${money(tr[2])}</div>` : ''}${prep ? '<div>Make the cured hides first.</div>' : ''}<div>Buying it all today: ~${fast.mb != null ? money(fast.mb * n) : '?'} (free if you gathered it)</div>` }) : `<div class="o"><span class="rn">${esc(fe[1] || '')}</span></div>`;
      const rCell = (real.length ? real.map(r => opt(r, s)).join('') : '<p class="mt">Nothing else gives points here with what you gather.</p>') + mine.map(r => opt(r, s, { you: true, gt: forYou(r) })).join('');
      const sellTT = sk ? tt(`<div class="tn">${esc(nm(leather))}</div><div class="r"><span>AH</span><span>${sk.ah ? '~' + money(sk.ah[0]) + ' each <span class="dim">(' + sk.ah[1] + ' listed)</span>' : 'none listed'}</span></div><div class="r"><span>Vendor</span><span>${money(sk.v)} each</span></div>`) : 0;
      const sell = sk ? `<div class="sell" data-tt="${sellTT}">Or just sell the ${esc(nm(leather))}: ${ahOrVendor(Math.round((sk.ah || [0])[0] * .95), sk.v) ? TAG.ah : TAG.vn}</div>` : '';
      const mCell = `<div class="h">Still a skill-up chance</div>${mUp.length ? mUp.map(r => opt(r, s, { money: 1 })).join('') : '<p class="mt">Nothing sells for more than its mats today.</p>'}<div class="h h2">Money only (no points)</div>${mOnly.length ? mOnly.map(r => opt(r, s, { money: 1 })).join('') : '<p class="mt">Nothing worth it today.</p>'}${sell}`;
      return `<tr class="${cur >= a && cur < b ? 'cur' : ''}"><td class="sk">${a}–${b}</td><td class="f">${fCell}</td><td class="re">${rCell}</td><td class="mo">${mCell}</td></tr>`;
    }).join('');
    const when = (D.at || '').replace('T', ' ').replace('Z', ' UTC');
    return `<section class="pm"><h3 style="margin:0 0 6px">${esc(name)} leveling guide · ${cur} / ${P.cap}</h3><div class="keybox">
<div><b>Columns</b><ul><li><b>Most efficient</b>: fewest mats per point (route from wow.gg's WoW Forever calculator)</li><li><b>Makes sense for you</b>: still gives points using what you gather plus vendor supplies, and gear worth making for yourself</li><li><b>Make money</b>: worth crafting to sell, first with a skill-up chance, then money only</li></ul></div>
<div><b>Skill-up chance</b><ul><li>${CHC.o} a point every craft</li><li>${CHC.y} usually a point</li><li>${CHC.g} sometimes a point</li><li>No chevron: no points</li></ul></div>
<div><b>What to do with it</b><ul><li><b class="toah">sell on the AH</b> only when the AH pays at least 50% more than a vendor (after the 5% AH cut), to cover the deposit you lose if it doesn't sell</li><li><b class="tovn">vendor it</b> otherwise</li><li><b class="tonx">use it for your next crafts</b></li><li><b class="towr">wear one</b>, then sell or vendor the extras</li>${USE[name] ? `<li><b class="tonx">${USE[name]}</b> for what you'll use yourself</li>` : ''}${name === 'Enchanting' ? '<li><b class="tonx">enchant your gear</b> for enchants</li>' : ''}</ul></div>
<div><b>Profit</b><ul><li>AH price (after the 5% cut) minus what its mats would sell for on the AH</li><li>The extra you make by crafting instead of just selling your mats</li></ul></div>
<div class="kb-foot">Hover any option for what it takes and what it sells for. Prices: WoW Forever US Normal, Alliance AH, ${esc(when)}.</div></div><table><table><thead><tr><th style="width:74px">Skill</th><th class="hf">Most efficient<small>fewest mats per point</small></th><th class="hr">Makes sense for you<small>still gives points, from what you gather</small></th><th class="hm">Make money<small>worth making to sell</small></th></tr></thead><tbody>${body}</tbody></table></section>`;
  };
})();
