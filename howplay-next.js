/* "How you play" panel (preview). Each guide sets window.HOWPLAY before this file loads:
   {spec:[[value,label,rec]], role:[...], lean:[...], lvl:[...], lvlDef:[...], note:'...'}
   Choices change the gear score weights (window.GWREF) and redraw the open tab, so % BIS tags and picks follow them.
   Saved per guide in this browser. One talent spec until 40, so talents follow Spec only. */
(function () {
  const H = window.HOWPLAY, GW = window.GWREF; if (!H || !GW) return;
  const BASE = JSON.parse(JSON.stringify(GW));
  const KEY = 'howplay:' + location.pathname.split('/').pop();
  const DMG = ['Strength', 'Agility', 'Attack Power', 'Ranged Attack Power', 'Crit%', 'Hit%', 'Critical Strike', 'Hit', 'Expertise', 'Haste', 'Spell Power', 'Spell Damage', 'Frost Damage', 'Fire Damage', 'Nature Damage', 'Arcane Damage', 'MDPS', 'RDPS'];
  const MANA = ['Intellect', 'Spirit', 'Mana every 5 sec', 'Mana Regeneration per 5 sec'];
  const SURV = ['Stamina', 'Armor', 'Bonus Armor', 'Defense', 'Dodge', 'Dodge%', 'Parry', 'Parry%', 'Block', 'Block%', 'Block Value'];
  const HEAL = ['Intellect', 'Spirit', 'Mana every 5 sec', 'Mana Regeneration per 5 sec', 'Spell Power', 'Spell Healing', 'Healing'];
  const LEAN = { mana: [[MANA, 1.4]], damage: [[DMG, 1.2], [MANA, 0.75]], survival: [[SURV, 1.5]] };
  const WITH = { solo: [[SURV, 1.15], [MANA, 1.1]], tank: [[SURV, 0.85], [DMG, 1.1]], healer: [[MANA, 0.9], [DMG, 1.05]], damage: [[SURV, 1.05]] };
  const ROLE = { heal: [[HEAL, 1.8], [['Strength', 'Agility', 'Attack Power', 'MDPS', 'RDPS', 'Expertise'], 0.4]], tank: [[SURV, 1.4]], damage: [] };
  const rec = k => (H[k].find(o => o[2]) || H[k][0])[0];
  let st = { spec: rec('spec'), role: rec('role'), lean: rec('lean'), lvl: H.lvlDef || ['solo'] };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')) } catch (e) { }
  const baseOf = () => (H.gw && H.gw[st.spec]) || BASE;
  let TP0 = null, ROT0 = null;
  const mul = (keys, f) => keys.forEach(k => { if (GW[k] != null) GW[k] = +(GW[k] * f).toFixed(3); else if (f > 1 && HEAL.includes(k) && k !== 'Spirit') GW[k] = 0.5 * f });
  function apply() {
    const B = baseOf(); Object.keys(GW).forEach(k => { if (!(k in B)) delete GW[k] }); Object.assign(GW, JSON.parse(JSON.stringify(B)));
    const roleMain = String(st.role).split('+')[0]; window.HPROLE = st.role;
    (ROLE[roleMain] || []).forEach(([k, f]) => mul(k, f));
    (LEAN[st.lean] || []).forEach(([k, f]) => mul(k, f));
    (st.lvl || []).forEach(w => (WITH[w] || []).forEach(([k, f]) => mul(k, f)));
    const lab = o => (H[o].find(x => x[0] === st[o]) || [, ''])[1];
    if (H.tal && H.tal[st.spec] && window.TALREF) window.TALREF.splice(0, window.TALREF.length, ...H.tal[st.spec]);
    if (H.nw && H.nw[st.spec] && window.STEPSREF && window.STEPSREF[0]) window.STEPSREF[0].nw = H.nw[st.spec];
    // Rotations tab follows the spec too: H.rot[spec] = {note, rows} replaces the page's ROT (window.ROTREF).
    const RR = window.ROTREF; if (RR && H.rot) { if (!ROT0) ROT0 = RR.slice(); const R = H.rot[st.spec]; RR.splice(0, RR.length, ...((R && R.rows) || ROT0)); window.ROTNOTE = (R && R.note) || null }
    // Header tips (armor, stat priority, weapon) follow the spec: H.keys[spec] = [html, ...] fills the .keys .hk lines in order.
    const HK = [...document.querySelectorAll('header .keys .hk')]; if (HK.length && H.keys) { HK.forEach(d => { if (d.dataset.h0 == null) d.dataset.h0 = d.innerHTML }); const K = H.keys[st.spec]; HK.forEach((d, i) => { d.innerHTML = K && K[i] != null ? K[i] : d.dataset.h0 }) }
    const TP = window.TPLANREF; if (TP && H.tplan) { if (!TP0) TP0 = { label: TP.label, spec: TP.spec, src: TP.src, why: TP.why }; Object.assign(TP, TP0, H.tplan[st.spec] || {}) }
    GW.label = B.label + ' · tuned for: ' + lab('role') + ', ' + lab('lean');
    if (window.GEARCTX) window.GEARCTX.label = GW.label;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sel = (k, title) => `<label class="hp-f"><span>${title}</span><select data-k="${k}">${H[k].map(o => `<option value="${esc(o[0])}"${o[0] === st[k] ? ' selected' : ''}>${esc(o[1])}${o[2] ? ' (Recommended)' : ''}</option>`).join('')}</select></label>`;
  const LV = [['solo', 'Solo'], ['tank', 'With a tank'], ['healer', 'With a healer'], ['damage', 'With a damage dealer']];

  // "How your gear is scored": the weights behind every % BIS tag, Compare and the Armory, in plain words.
  const pc = f => (f >= 1 ? '+' : '−') + Math.round(Math.abs(f - 1) * 100) + '%';
  const GRP = { SURV: 'survival stats (Stamina, armor, Defense, dodge, block)', DMG: 'damage stats', MANA: 'mana stats (Intellect, Spirit, mana per 5)', HEAL: 'healing stats' };
  const grpName = keys => keys === SURV ? GRP.SURV : keys === DMG ? GRP.DMG : keys === MANA ? GRP.MANA : keys === HEAL ? GRP.HEAL : 'melee stats';
  const eff = list => (list || []).map(([k, f]) => grpName(k) + ' ' + pc(f)).join(', ');
  function why() {
    const L = +(window.GEARCTX && window.GEARCTX.level) || 1, f = Math.min(1, Math.pow(L / 60, 1.5));
    const T = window.TALREF || [], TW = window.TALWREF || [], TV = window.TALVREF || [];
    const have = [], soon = [];
    TW.forEach(r => { const t = T.find(x => x[1] === r[0]); if (!t) return; (parseInt(t[0]) <= L ? have : soon).push([parseInt(t[0]), r[0], r[2] || '']) });
    soon.sort((a, b) => a[0] - b[0]);
    const roleMain = String(st.role).split('+')[0], lab = k => (H[k].find(x => x[0] === st[k]) || [, ''])[1];
    const ch = [];
    if ((ROLE[roleMain] || []).length) ch.push('<b>' + esc(lab('role')) + '</b> in dungeons: ' + esc(eff(ROLE[roleMain])));
    if ((LEAN[st.lean] || []).length) ch.push('<b>' + esc(lab('lean')) + '</b>: ' + esc(eff(LEAN[st.lean])));
    (st.lvl || []).forEach(w => { const n = (LV.find(x => x[0] === w) || [, w])[1]; if ((WITH[w] || []).length) ch.push('Leveling <b>' + esc(n.toLowerCase()) + '</b>: ' + esc(eff(WITH[w]))) });
    const lvlRules = TV.map(r => (L >= r[0] ? '<b>Now:</b> ' : '<b>From ' + r[0] + ':</b> ') + esc(r[2] || ''));
    return `<details class="hp-why" open><summary>How your gear is scored</summary><ul>
      <li><b>Starting point for your spec:</b> ${esc(baseOf().label || '')}.</li>
      ${ch.length ? `<li><b>Your choices above:</b> ${ch.join('; ')}.</li>` : ''}
      ${have.length ? `<li><b>Your talents (at level ${L}):</b> ${have.map(x => esc(x[1]) + ' (' + esc(x[2]) + ')').join('; ')}.</li>` : ''}
      ${soon.length ? `<li><b>Coming with later talents:</b> ${soon.slice(0, 3).map(x => esc(x[1]) + ' at ' + x[0]).join(', ')}.</li>` : ''}
      <li><b>Your level:</b> hit, crit, dodge, parry, block chance and Defense count ${Math.round(f * 100)}% of their level 60 value at level ${L}, since damage and health are small this early. They grow as you level.</li>
      ${lvlRules.map(x => '<li>' + x + '</li>').join('')}
      <li><b>Item stats</b> are checked against WoW Forever (Wowhead's Forever data). Each % BIS compares an item with the best one this guide knows that you can wear at that level: dungeon drops, quests and crafts, including your group's.</li>
      <li>Want to play differently? Change the drop-downs: the % BIS tags, Compare and the Armory update right away.</li></ul></details>`;
  }
  function draw(box) {
    const isRec = k => st[k] === rec(k);
    const changed = ['spec', 'role', 'lean'].some(k => !isRec(k));
    const lab = k => (H[k].find(x => x[0] === st[k]) || [, ''])[1];
    box.innerHTML = `<div class="hp-h"><b>How you play</b> <span>${esc(H.note || '')}</span></div>
      <div class="hp-row">${sel('spec', 'Spec (talents)')}${sel('role', 'In dungeons')}${sel('lean', 'Stat lean')}
      <fieldset class="hp-f"><span>Leveling</span><div class="hp-ck">${LV.map(([v, t]) => `<label><input type="checkbox" value="${v}"${(st.lvl || []).includes(v) ? ' checked' : ''}> ${t}</label>`).join('')}</div></fieldset></div>
      <p class="hp-now">You play: <b>${esc(lab('spec'))}</b> · <b>${esc(lab('role'))}</b> in dungeons · <b>${esc(lab('lean'))}</b> · leveling ${esc((st.lvl || []).map(v => (LV.find(x => x[0] === v) || [, v])[1].toLowerCase()).join(' + ') || 'solo')}.
      ${!isRec('spec') ? ' <span class="hp-warn">' + (H.tal && H.tal[st.spec] ? 'The Talents, Rotations and My plan tabs now follow this choice.' : (window.L60 ? 'This is only to compare.' : 'One spec until 40: this is only to compare.') + ' The compare talent build is coming next.') + '</span>' : (window.L60 ? ' Talents: from level 40 you can keep two specs.' : ' Talents: one spec until 40; your gear covers your backup role.')}
      ${changed ? ' <button type="button" class="hp-reset">Back to Recommended</button>' : ''}</p>${why()}`;
  }
  function redraw() { const t = document.querySelector('[role=tab][aria-selected=true][id^="t-"]'); if (t) t.click() }
  function init() {
    const lead = document.querySelector('header .lead'); if (!lead || document.querySelector('.hp')) return;
    const css = document.createElement('style'); css.textContent = `.hp-why{margin:8px 0 2px;font-size:12.5px;line-height:1.45}.hp-why summary{cursor:pointer;font-weight:800}.hp-why ul{margin:6px 0 0;padding-left:18px}.hp-why li{margin:2px 0}.hp{margin:10px 0 4px;padding:10px 12px;border:1px solid rgba(201,162,74,.55);border-radius:10px;background:rgba(201,162,74,.08);font:13px/1.4 system-ui,sans-serif}.hp-h span{opacity:.75;margin-left:6px}.hp-row{display:flex;flex-wrap:wrap;gap:8px 14px;margin-top:6px}.hp-f{display:flex;flex-direction:column;gap:2px;border:0;padding:0;margin:0}.hp-f>span{font-size:11px;text-transform:uppercase;letter-spacing:.04em;opacity:.7}.hp-f select{font:inherit;padding:3px 6px;border-radius:6px}.hp-ck{display:flex;flex-wrap:wrap;gap:2px 10px}.hp-now{margin:8px 0 0}.hp-warn{color:#ffd56a}.hp-reset{font:inherit;margin-left:6px;padding:1px 8px;border-radius:6px;cursor:pointer}`;
    document.head.appendChild(css);
    const box = document.createElement('section'); box.className = 'hp'; lead.after(box);
    apply(); draw(box);
    box.addEventListener('change', e => {
      const s = e.target.closest('select'); if (s) { st[s.dataset.k] = s.value; if (s.dataset.k === 'spec') { const r = (H.specRole || {})[s.value]; st.role = r && H.role.some(o => o[0] === r) ? r : rec('role') } }
      if (e.target.type === 'checkbox') st.lvl = [...box.querySelectorAll('.hp-ck input:checked')].map(x => x.value);
      try { localStorage.setItem(KEY, JSON.stringify(st)) } catch (e) { }
      apply(); draw(box); redraw();
    });
    box.addEventListener('click', e => { if (e.target.closest('.hp-reset')) { st = { spec: rec('spec'), role: rec('role'), lean: rec('lean'), lvl: H.lvlDef || ['solo'] }; try { localStorage.removeItem(KEY) } catch (e) { } apply(); draw(box); redraw() } });
    redraw();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 0);
})();
