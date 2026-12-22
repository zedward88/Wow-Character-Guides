/* Darkmoon Faire tab, shared by the character guides.
   Quests, tickets, reputation, item stats and drop rates: Wowhead WoW Forever (read Dec 12, 2026).
   Dates, Sayge answers and reputation cut-offs: Warcraft Tavern, wowforever.be, conquestcapped.com and wow.gg Forever guides.
   Recipe skill levels: this site's profession data (data/prof_db.json).
   Usage: dmfTab(rootEl, {cls:'Shaman', level:26, bags:'10 · 8 · 6 · 6'}) */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wh = (t, id, q, n) => `<a href="https://www.wowhead.com/forever/${t}=${id}" target="_blank" rel="noopener"${q != null ? ` class="q${q}"` : ''}>${esc(n)}</a>`;
  // Faire weeks (realm dates). Mulgore is Horde ground: on a PvP realm you get flagged there.
  const WEEKS = [['2026-11-09', '2026-11-15', 'Elwynn Forest'], ['2026-12-07', '2026-12-13', 'Mulgore'], ['2027-01-04', '2027-01-10', 'Elwynn Forest'], ['2027-02-08', '2027-02-14', 'Mulgore'], ['2027-03-08', '2027-03-14', 'Elwynn Forest'], ['2027-04-05', '2027-04-11', 'Mulgore']];
  // Later months follow the published rule: the Monday after the first Saturday, for 7 days, alternating Elwynn / Mulgore each month.
  const LISTED = WEEKS.length;
  for (let y = 2027, m = 4; y === 2027; m++) { if (m > 11) break;
    const sat = new Date(y, m, 1); while (sat.getDay() !== 6) sat.setDate(sat.getDate() + 1);
    const a = new Date(sat); a.setDate(a.getDate() + 2); const b = new Date(a); b.setDate(b.getDate() + 6);
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    WEEKS.push([iso(a), iso(b), (y * 12 + m) % 2 === 0 ? 'Elwynn Forest' : 'Mulgore']) }
  const WHERE = { 'Elwynn Forest': 'just south of Goldshire (42, 69)', Mulgore: 'below Thunder Bluff, near the main lift (37, 38)' };
  // Reputation: every turn-in gives 100. Each tier's quest disappears once your Darkmoon reputation reaches its cut-off.
  const TIERS = [{ t: 1, lv: 1, tix: 1, cap: 500 }, { t: 2, lv: 10, tix: 4, cap: 1100 }, { t: 3, lv: 20, tix: 8, cap: 1700 }, { t: 4, lv: 30, tix: 12, cap: 2500 }, { t: 5, lv: 40, tix: 20, cap: 0 }];
  // [tier, npc, item, item id, quality, count, quest id, source]  source: ['craft', profession, skill] or ['drop', [[where, mob levels, chance]]]
  const TURNINS = [
    [1, 'Yebb Neblegear', 'Small Furry Paw', 5134, 1, 5, 7899, ['drop', [['Darkshore: Moonstalkers', '10–20', '40–49%'], ['The Barrens: Savannah cats', '11–18', '26–43%']]]],
    [1, 'Kerri Hicks', 'Coarse Weightstone', 3240, 1, 10, 7889, ['craft', 'Blacksmithing', 25]],
    [1, 'Rinling', 'Copper Modulator', 4363, 1, 5, 7894, ['craft', 'Engineering', 65]],
    [1, 'Chronos', 'Embossed Leather Boots', 2309, 2, 3, 7881, ['craft', 'Leatherworking', 65]],
    [2, 'Yebb Neblegear', 'Torn Bear Pelt', 11407, 1, 5, 7900, ['drop', [['Ashenvale: Giant Ashenvale Bears', '29–30', '28%'], ['Wetlands: Maddened Rotclaw', '25–26', '21%'], ['Ashenvale: Elder Ashenvale Bears', '25–26', '18%'], ['Hillsbrad, Alterac, Arathi: Elder Gray Bears', '25–26', '17%'], ['Ashenvale and Hillsbrad: Ashenvale and Gray Bears', '21–23', '9–10%']]]],
    [2, 'Kerri Hicks', 'Heavy Grinding Stone', 3486, 1, 7, 7890, ['craft', 'Blacksmithing', 85]],
    [2, 'Rinling', 'Whirring Bronze Gizmo', 4375, 1, 7, 7895, ['craft', 'Engineering', 125]],
    [2, 'Chronos', 'Toughened Leather Armor', 2314, 2, 3, 7882, ['craft', 'Leatherworking', 105]],
    [3, 'Yebb Neblegear', 'Soft Bushy Tail', 4582, 1, 5, 7901, ['drop', [['Badlands: Crag Coyotes', '35–40', '23–25%'], ['Desolace: Bonepaw hyenas', '30–38', '15–43%'], ['Riverglades: coyotes and worgs', '36–40', '28–58%']]]],
    [3, 'Kerri Hicks', 'Green Iron Bracers', 3835, 2, 3, 7891, ['craft', 'Blacksmithing', 150]],
    [3, 'Rinling', 'Green Firework', 9313, 1, 36, 7896, ['craft', 'Engineering', 150]],
    [3, 'Chronos', 'Barbaric Harness', 5739, 2, 3, 7883, ['craft', 'Leatherworking', 170]],
    [4, 'Yebb Neblegear', 'Vibrant Plume', 5117, 1, 5, 7902, ['drop', [['Stonetalon: Bloodfury harpies', '26–28', '18–20%'], ['Thousand Needles: Screeching harpies', '30–31', '13–16%'], ['Feralas: Northspring harpies', '48–50', '16–18%']]]],
    [4, 'Kerri Hicks', 'Big Black Mace', 7945, 2, 1, 7892, ['craft', 'Blacksmithing', 215]],
    [4, 'Rinling', 'Mechanical Repair Kit', 11590, 1, 6, 7897, ['craft', 'Engineering', 200]],
    [4, 'Chronos', 'Turtle Scale Leggings', 8185, 2, 1, 7884, ['craft', 'Leatherworking', 215]],
    [5, 'Yebb Neblegear', 'Evil Bat Eye', 11404, 1, 10, 7903, ['drop', [['Eastern Plaguelands: Plaguebats', '53–60', '20–34%']]]],
    [5, 'Yebb Neblegear', 'Glowing Scorpid Blood', 19933, 1, 10, 8222, ['drop', [['Burning Steppes and Silithus: scorpids', '52–58', '17–28%']]]],
    [5, 'Kerri Hicks', 'Dense Grinding Stone', 12644, 1, 8, 0, ['craft', 'Blacksmithing', 215]],
    [5, 'Rinling', 'Thorium Widget', 15994, 1, 6, 7898, ['craft', 'Engineering', 260]],
    [5, 'Chronos', 'Rugged Armor Kit', 15564, 1, 8, 7885, ['craft', 'Leatherworking', 210]]
  ];
  // Ticket prizes from Gelvas Grimegate: [name, id, quality, tickets, can buy at, verdict, why]
  const PRIZES = [
    ['Darkmoon Storage Box', 19291, 2, 50, 6, 'get', 'A 14-slot bag, unique (you can own one). The best thing the Faire has for leveling: it replaces your smallest bag for good.'],
    ['Darkmoon Flower', 19295, 1, 5, 6, 'skip', 'A held-in-off-hand flower with no stats. Just for looks.'],
    ['Minor Darkmoon Prize', 19298, 1, 5, 15, 'gamble', 'A random box: mostly green gear for levels 16–21 (each piece about a 1–4% chance), a 6- or 8-slot sack, or a gem. The rare blues (Drakewing Bands, Keller\'s Girdle, Starsight Tunic) are under 1% each. By the time you have spare tickets you\'ve usually outlevelled it.'],
    ['Last Month\'s Mutton', 19292, 2, 10, 25, 'skip', 'One-hand mace for level 29: 29–54 damage, 2.50 speed, 16.6 DPS, no stats. Quest weapons at 29 beat it, so keep the tickets.'],
    ['Lesser Darkmoon Prize', 19297, 1, 12, 30, 'gamble', 'A random box of level 31–35 greens (about 2–7% each), a pattern or a gem. The Ziggler (blue gun) is 2.3%. Only with tickets left over after the bag.'],
    ['Greater Darkmoon Prize', 19296, 1, 40, 45, 'gamble', 'A random box of level 46–50 greens, gems or recipes (Stoneraven and Pattern: Mooncloth Shoulders are the rare prizes).'],
    ['Last Year\'s Mutton', 19293, 2, 50, 45, 'skip', 'One-hand mace for level 50: 44–82 damage, 2.00 speed, 31.5 DPS, no stats.'],
    ['Amulet of the Darkmoon', 19491, 4, 1200, 55, 'goal', 'Epic neck for level 60: +19 Agility, +10 Strength, +10 Stamina. A long-term goal for melee and hunters: tickets carry over from month to month.'],
    ['Orb of the Darkmoon', 19426, 4, 1200, 55, 'goal', 'Epic neck for level 60: +11 Stamina, +8 Spirit, up to +22 spell damage and healing. The caster and healer version.']
  ];
  // Sayge: [buff, effect, answers]
  const SAYGE = [['Damage', '+10% damage', '1, then 1'], ['Agility', '+10% Agility', '3, then 3'], ['Strength', '+10% Strength', '3, then 2'], ['Stamina', '+10% Stamina', '3, then 1'], ['Intellect', '+10% Intellect', '2, then 2 (or 4, then 1)'], ['Spirit', '+10% Spirit', '2, then 1 (or 4, then 2)'], ['Armor', '+10% armor', '1, then 3 (or 4, then 3)'], ['Resistance', '+25 to all resistances', '1, then 2 (or 2, then 3)']];
  const SAYGE_FOR = { tank: ['Damage', 'Your holy or threat damage is your threat, so Damage helps you hold mobs while questing. Before a hard dungeon pull, Stamina (3, then 1) or Armor (1, then 3) keeps you up.'], heal: ['Intellect', 'More mana for healing. Pick Damage on days you\'re questing.'], damage: ['Damage', 'The biggest boost for questing and dungeons: it adds 10% to everything you hit with, spells included.'], solo: ['Damage', 'Kills go faster, which is what you want when you\'re questing on your own.'] };

  const CSS = `.dmf .dmtag{font-size:11px;font-weight:800;border-radius:3px;padding:1px 6px;margin-left:4px;white-space:nowrap}.dmf .get{background:#3e9a28;color:#fff}.dmf .goal{background:#7d3fc2;color:#fff}.dmf .gamble{background:#d6a12a;color:#14110c}.dmf .skip{background:#8a8f99;color:#fff}.dmf .lock{opacity:.55}.dmf .route li{margin:4px 0}.dmf .route{padding:6px 34px 12px}.dmf .dmnav{display:flex;gap:6px;margin:0 0 12px;flex-wrap:wrap}.dmf .dmnav button{font:inherit;font-weight:700;padding:6px 14px;border-radius:999px;border:1px solid var(--line);background:transparent;color:inherit;cursor:pointer}.dmf .dmnav button[aria-selected=true]{background:var(--acc,#7d3fc2);border-color:transparent;color:#fff}.dmf tr.past td{opacity:.5}`;
  const css = () => { if (document.getElementById('dmf-css')) return; const s = document.createElement('style'); s.id = 'dmf-css'; s.textContent = CSS; document.head.appendChild(s) };
  const day = s => new Date(s + 'T12:00:00');
  const fmt = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const VERD = { get: 'Get it', goal: 'Save for it', gamble: 'Only with spare tickets', skip: 'Skip' };

  window.dmfTab = function (root, o) {
    if (!root) return; css(); o = o || {};
    const lv = +o.level || 0;
    const profs = {}; ((window.GEARCTX || {}).profs || o.profs || []).forEach(p => { profs[p.n] = +p.cur || 0 });
    const group = (window.GROUPCRAFT || []).filter(g => !(g[0] in profs));
    const role = String(window.HPROLE || o.role || 'damage').split('+')[0];
    const now = new Date();
    const cur = WEEKS.find(w => now >= day(w[0]) && now <= new Date(w[1] + 'T23:59:00'));
    const next = WEEKS.find(w => day(w[0]) > now);
    const wk = w => `${fmt(day(w[0]))}–${fmt(day(w[1]))} in ${w[2]}, ${WHERE[w[2]]}`;
    const open = cur ? `<b>It's on now:</b> ${wk(cur)}, until the end of ${fmt(day(cur[1]))}.` : `<b>Next Faire:</b> ${wk(next || WEEKS[WEEKS.length - 1])}.`;
    const pvp = w => w && w[2] === 'Mulgore' ? ' Mulgore is Horde ground: on a PvP realm you get flagged there and there are Horde guards nearby, so go as a group.' : '';

    // How each turn-in can be got by this character
    const how = r => { const s = r[7];
      if (s[0] === 'craft') { const have = profs[s[1]]; const gm = group.find(g => g[0] === s[1]);
        if (have != null && have >= s[2]) return [0, `<span class="st c">You make it</span> ${esc(s[1])} ${s[2]} (you have ${have})`];
        if (have != null) return [2, `${esc(s[1])} ${s[2]}: you have ${have}, ${s[2] - have} to go`];
        if (gm && gm[2] >= s[2]) return [1, `<span class="st q">${esc(gm[1])} makes it</span> (${esc(s[1])} ${s[2]})`];
        return [3, `${esc(s[1])} ${s[2]}, or buy it on the Auction House`] }
      const near = s[1].filter(z => { const a = parseInt(z[1]); return lv >= a - 3 && lv <= a + 10 });
      return [near.length ? 1 : 3, (near.length ? '<span class="st h">Drops where you level</span> ' : '') + s[1].map(z => `${esc(z[0])} (${z[1]}, ${z[2]})`).join('; ')] };

    // The bag route for this level, starting from no Faire reputation and the free voucher (5 tickets, 50 reputation)
    const best = TIERS.filter(t => t.lv <= lv).pop();
    let route = '';
    if (lv < 6) route = `<li>You can visit from level 6. Come back then.</li>`;
    else if (!best || best.t < 2) route = `<li>Hand in the free voucher for 5 tickets. Below level 10 the only turn-ins pay 1 ticket each, so the bag is out of reach for now: save it for level 20.</li>`;
    else {
      const AHP = { 2: 'Torn Bear Pelt', 3: 'Green Iron Bracers', 4: 'Vibrant Plume', 5: 'Dense Grinding Stone' };
      const opt = t => { const L = TURNINS.filter(r => r[0] === t).map(r => [r, how(r)]).sort((a, b) => a[1][0] - b[1][0]); return L[0][1][0] <= 1 ? L[0] : L.find(x => x[0][2] === AHP[t]) || L[0] };
      const alts = (t, p) => TURNINS.filter(r => r[0] === t && r !== p[0]).map(r => [r, how(r)]).filter(x => x[1][0] <= 1);
      const runs = t => { const T = TIERS[t - 1]; return T.cap ? Math.ceil((T.cap - 50) / 100) : 99 };
      const line = (n, p, t) => { const a = n > 1 ? alts(t, p) : []; const src = p[1][0] <= 1 ? p[1][1] + '.' : 'Buy them on the Auction House' + (p[0][7][0] === 'craft' ? ` or from a crafter (${esc(p[0][7][1])} ${p[0][7][2]})` : '') + '.';
        return `Turn in <b>${n} × ${p[0][5]} ${esc(p[0][2])}</b> (${n * p[0][5]} in all) to ${esc(p[0][1])}: ${n * TIERS[t - 1].tix} tickets. ${src}` + (a.length ? ` You can mix in ${a.map(x => `${x[0][5]} × ${esc(x[0][2])} (${esc(x[0][1])})`).join(' or ')} for any of those ${n} turn-ins: ${a.map(x => x[1][1]).join('; ')}.` : '') };
      const hi = opt(best.t), n = Math.ceil(45 / best.tix);
      const fast = n <= runs(best.t) ? `<li>Hand in the free voucher: 5 tickets.</li><li>${line(n, hi, best.t)}</li><li>Buy the Darkmoon Storage Box from Gelvas Grimegate for 50. You'll have ${5 + n * best.tix - 50} left.</li>` : '';
      // A route built on what you make or farm yourself, when the top tier would all come from the Auction House
      let own = ''; const lo = [2, 3, 4].filter(t => t < best.t).map(t => [t, opt(t)]).filter(x => x[1][1][0] <= 1).pop();
      if (lo) { const [t, p] = lo; const m = Math.min(runs(t), Math.ceil(45 / TIERS[t - 1].tix)); const got = 5 + m * TIERS[t - 1].tix; const need = 50 - got;
        own = `<li>Hand in the free voucher: 5 tickets.</li><li>${line(m, p, t)}</li>` + (need > 0 ? `<li>Then one ${best.tix}-ticket turn-in for the last ${need}: ${line(1, hi, best.t)}</li>` : '') + `<li>Buy the bag for 50. Do the higher-tier turn-in last: the lower-tier quest closes as your reputation climbs.</li>` }
      if (!fast && best.t === 2) route = `<li>Hand in the free voucher: 5 tickets.</li><li>${line(11, hi, 2)}</li><li>That's 49, one short, and that quest closes after the 11th turn-in. The last ticket needs one level-20 turn-in (8 tickets), so keep what you've collected and do it all once you're 20.</li>`;
      else if (own && hi[1][0] > 1) route = `<li><b>Using what you make or farm:</b></li><ol>${own}</ol><li><b>Fastest, if you'd rather buy from the Auction House:</b></li><ol>${fast}</ol>`;
      else route = fast }

    const rows = TURNINS.map(r => { const T = TIERS[r[0] - 1]; const ok = lv >= T.lv; const h = how(r); const old = r[0] === 1 && lv >= 10; const mine = ok && !old && h[0] <= 1;
      return `<tr class="${mine ? 'cur' : ''}${ok ? '' : ' lock'}"><td class="lvl">${T.lv}+</td><td>${r[6] ? wh('quest', r[6], null, r[5] + ' × ' + r[2]) : esc(r[5] + ' × ' + r[2])}<br><span class="src">${esc(r[1])}</span></td><td><b>${T.tix}</b></td><td class="src">${T.cap ? 'until ' + T.cap : 'no limit'}</td><td class="src">${old ? '<span class="dmtag skip">Skip</span> closes your better turn-ins. ' : ''}${h[1]}</td></tr>` }).join('');

    const prizes = PRIZES.map(p => { const ok = lv >= p[4]; return `<tr class="${p[5] === 'get' ? 'cur' : ''}${ok ? '' : ' lock'}"><td class="lvl">${p[4]}+</td><td>${wh('item', p[1], p[2], p[0])}</td><td><b>${p[3]}</b></td><td><span class="dmtag ${p[5]}">${VERD[p[5]]}</span></td><td class="src">${esc(p[6])}</td></tr>` }).join('');

    const sf = SAYGE_FOR[role] || SAYGE_FOR.damage;
    const sayge = SAYGE.map(s => `<tr class="${s[0] === sf[0] ? 'cur' : ''}"><td><b>${s[0]}</b>${s[0] === sf[0] ? ' <span class="st c">For you</span>' : ''}</td><td>${s[1]}</td><td class="src">${s[2]}</td></tr>`).join('');

    const bagNote = o.bags ? ` Your bags now: ${esc(o.bags)}.` : '';
    const yr = WEEKS.filter(w => w[0] >= '2027-01-01' && w[0] < '2028-01-01');
    const srow = (w, i) => { const past = new Date(w[1] + 'T23:59:00') < now, isNext = w === (cur || next), est = WEEKS.indexOf(w) >= LISTED;
      return `<tr class="${isNext ? 'cur' : ''}${past ? ' past' : ''}"><td class="lvl">${day(w[0]).toLocaleDateString('en-US', { month: 'long' })}</td><td><b>${fmt(day(w[0]))}–${fmt(day(w[1]))}</b>${isNext ? ' <span class="st c">' + (cur ? 'On now' : 'Next') + '</span>' : ''}${est ? ' <span class="st h">By the rule</span>' : ''}</td><td><b>${esc(w[2])}</b><br><span class="src">${esc(WHERE[w[2]])}</span></td></tr>` };
    const sched = `<section class="bracket"><div class="bh"><h2>2027 Faire dates and locations</h2><p>Monday to Sunday, realm time. It opens the Monday after the first Saturday of each month and alternates Elwynn Forest and Mulgore every month.</p></div>
<table class="stack"><thead><tr><th>Month</th><th>Dates</th><th>Where</th></tr></thead><tbody>${yr.map(srow).join('')}</tbody></table></section>
<div class="callout"><b>How sure are these?</b> January to April are the dates the WoW Forever Faire guides list. May to December, marked "By the rule", are worked out from that same rule and haven't been announced, so check closer to the date.</div>
<div class="callout"><b>Getting there.</b> <b>Elwynn Forest:</b> ${esc(WHERE['Elwynn Forest'])}, a short ride from Stormwind. <b>Mulgore:</b> ${esc(WHERE.Mulgore)}. Elwynn is Alliance ground and Mulgore is Horde ground: on a PvP realm you're flagged in the other faction's zone and its guards will attack you, so go as a group. Sayge's buff lasts 2 hours, so take it last before you head out to level.</div>`;
    const sub = localStorage.getItem('dmfsub') === 'sched' ? 'sched' : 'guide';
    root.innerHTML = `<div class="dmf"><div class="dmnav" role="tablist"><button role="tab" data-dmp="guide" aria-selected="${sub === 'guide'}">🎪 Guide</button><button role="tab" data-dmp="sched" aria-selected="${sub === 'sched'}">📅 2027 schedule</button></div>
<div data-dmpane="sched"${sub === 'sched' ? '' : ' hidden'}>${sched}</div><div data-dmpane="guide"${sub === 'guide' ? '' : ' hidden'}>
<div class="callout">${open}${pvp(cur || next)} Once a month for a week, the Faire alternates between Elwynn Forest and Mulgore. Both factions can go.</div>
<div class="callout"><b>You're level ${lv}. What's worth it for leveling:</b> the <b>14-slot Darkmoon Storage Box</b> (50 tickets) and <b>Sayge's +10% damage</b> buff, which is free every visit.${bagNote} Everything else is a gamble or a long-term goal.</div>
<section class="bracket"><div class="bh"><h2>Your route to the bag</h2><p>Assumes you haven't turned anything in at the Faire yet. If you have, ask Yebb, Kerri, Rinling and Chronos which turn-ins they still offer.</p></div><ol class="route">${route}</ol></section>
<section class="bracket"><div class="bh"><h2>Choices that matter</h2></div><ol class="rot" style="padding:14px 34px">
<li><b>Turn in at your highest tier only.</b> Every turn-in, at any tier, gives the same 100 Faire reputation, and each tier's quest disappears once your reputation passes its cut-off (about 500, 1,100, 1,700 and 2,500; guides differ by about 50). So a few cheap 1-ticket turn-ins can close the 4-ticket ones before you get to them. Skip tier 1 completely once you're 10.</li>
<li><b>Level 20 changes everything.</b> From 20 you can do the 8-ticket turn-ins, and 6 of them plus the voucher buy the bag. Below 20 you top out at 49 tickets.</li>
<li><b>Farm a level ahead.</b> Vibrant Plumes (12 tickets each, from 30) drop from Stonetalon harpies at 26–28, and Torn Bear Pelts come from the Ashenvale bears you hunt for Big Bear Meat. Keep them until you're old enough to turn them in.</li>
<li><b>Let crafts do double duty.</b> A turn-in item that still gives you skill-ups is free tickets. Check the table below for the ones marked <span class="st c">You make it</span>.</li>
<li><b>Keep Sayge's buff alive.</b> It lasts 2 hours, ends if you die, and comes back after 4 hours played (time offline doesn't count). It doesn't work in raids. Take it right before a dungeon run or a long questing session, not before a long flight.</li>
<li><b>Don't spend bag tickets on the boxes or the Mutton.</b> Tickets never expire, so leftovers can go toward the level-60 necklace.</li></ol></section>
<section class="bracket"><div class="bh"><h2>Sayge's fortune</h2><p>Talk to Sayge and pick the answers in this order (the options are numbered from the top). ${esc(sf[1])}</p></div><table class="stack"><thead><tr><th>Buff</th><th>Effect</th><th>Answers</th></tr></thead><tbody>${sayge}</tbody></table></section>
<section class="bracket"><div class="bh"><h2>Ticket turn-ins</h2><p>Highlighted rows are ones you can make or farm now. Faded rows need a higher level. Each turn-in gives 100 Faire reputation.</p></div><table class="stack"><thead><tr><th>Level</th><th>Bring</th><th>Tickets</th><th>Reputation</th><th>How you get it</th></tr></thead><tbody>${rows}</tbody></table></section>
<section class="bracket"><div class="bh"><h2>What to buy with tickets</h2><p>From Gelvas Grimegate. The level is when you can buy it.</p></div><table class="stack"><thead><tr><th>Level</th><th>Prize</th><th>Tickets</th><th>Verdict</th><th>Why</th></tr></thead><tbody>${prizes}</tbody></table></section>
<section class="bracket"><div class="bh"><h2>Also at the Faire</h2></div><ol class="rot" style="padding:14px 34px">
<li><b>Lhara</b> sells a small, changing stock of leather, herbs and salt. Worth a look if you craft.</li>
<li><b>Professor Thaddeus Paleo</b> sells a few potions and scrolls, and takes complete Darkmoon card decks (cards drop from level 45–60 mobs) for level-60 trinkets.</li>
<li><b>Flik</b> sells the Tree Frog and Wood Frog pets. The Wood Frog has limited stock, and Flik walks around the grounds.</li>
<li>The Faire's reputation only lowers the Faire's own vendor prices.</li></ol></section>
<p class="src" style="padding:0 14px">Turn-ins, tickets, reputation, item stats and drop chances from Wowhead's WoW Forever database. Dates, Sayge's answers and the reputation cut-offs from the Warcraft Tavern, wowforever.be, conquestcapped.com and wow.gg WoW Forever Faire guides.</p></div></div>`;
    root.querySelectorAll('[data-dmp]').forEach(b => b.onclick = () => { const p = b.dataset.dmp; localStorage.setItem('dmfsub', p);
      root.querySelectorAll('[data-dmp]').forEach(x => x.setAttribute('aria-selected', x === b));
      root.querySelectorAll('[data-dmpane]').forEach(x => x.hidden = x.dataset.dmpane !== p) });
  };
})();
