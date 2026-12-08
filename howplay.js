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
  const mul = (keys, f) => keys.forEach(k => { if (GW[k] != null) GW[k] = +(GW[k] * f).toFixed(3); else if (f > 1 && HEAL.includes(k) && k !== 'Spirit') GW[k] = 0.5 * f });
  function apply() {
    Object.keys(GW).forEach(k => { if (!(k in BASE)) delete GW[k] }); Object.assign(GW, JSON.parse(JSON.stringify(BASE)));
    const roleMain = String(st.role).split('+')[0]; window.HPROLE = st.role;
    (ROLE[roleMain] || []).forEach(([k, f]) => mul(k, f));
    (LEAN[st.lean] || []).forEach(([k, f]) => mul(k, f));
    (st.lvl || []).forEach(w => (WITH[w] || []).forEach(([k, f]) => mul(k, f)));
    const lab = o => (H[o].find(x => x[0] === st[o]) || [, ''])[1];
    if (H.tal && H.tal[st.spec] && window.TALREF) window.TALREF.splice(0, window.TALREF.length, ...H.tal[st.spec]);
    if (H.nw && H.nw[st.spec] && window.STEPSREF && window.STEPSREF[0]) window.STEPSREF[0].nw = H.nw[st.spec];
    GW.label = BASE.label + ' · tuned for: ' + lab('role') + ', ' + lab('lean');
    if (window.GEARCTX) window.GEARCTX.label = GW.label;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sel = (k, title) => `<label class="hp-f"><span>${title}</span><select data-k="${k}">${H[k].map(o => `<option value="${esc(o[0])}"${o[0] === st[k] ? ' selected' : ''}>${esc(o[1])}${o[2] ? ' (Recommended)' : ''}</option>`).join('')}</select></label>`;
  const LV = [['solo', 'Solo'], ['tank', 'With a tank'], ['healer', 'With a healer'], ['damage', 'With a damage dealer']];
  function draw(box) {
    const isRec = k => st[k] === rec(k);
    const changed = ['spec', 'role', 'lean'].some(k => !isRec(k));
    const lab = k => (H[k].find(x => x[0] === st[k]) || [, ''])[1];
    box.innerHTML = `<div class="hp-h"><b>How you play</b> <span>${esc(H.note || '')}</span></div>
      <div class="hp-row">${sel('spec', 'Spec (talents)')}${sel('role', 'In dungeons')}${sel('lean', 'Stat lean')}
      <fieldset class="hp-f"><span>Leveling</span><div class="hp-ck">${LV.map(([v, t]) => `<label><input type="checkbox" value="${v}"${(st.lvl || []).includes(v) ? ' checked' : ''}> ${t}</label>`).join('')}</div></fieldset></div>
      <p class="hp-now">You play: <b>${esc(lab('spec'))}</b> · <b>${esc(lab('role'))}</b> in dungeons · <b>${esc(lab('lean'))}</b> · leveling ${esc((st.lvl || []).map(v => (LV.find(x => x[0] === v) || [, v])[1].toLowerCase()).join(' + ') || 'solo')}.
      ${!isRec('spec') ? ' <span class="hp-warn">' + (H.tal && H.tal[st.spec] ? 'The Talents tab and My plan now follow this choice.' : 'One spec until 40: this is only to compare. The compare talent build is coming next.') + '</span>' : ' Talents: one spec until 40; your gear covers your backup role.'}
      ${changed ? ' <button type="button" class="hp-reset">Back to Recommended</button>' : ''}</p>`;
  }
  function redraw() { const t = document.querySelector('[role=tab][aria-selected=true][id^="t-"]'); if (t) t.click() }
  function init() {
    const lead = document.querySelector('header .lead'); if (!lead || document.querySelector('.hp')) return;
    const css = document.createElement('style'); css.textContent = `.hp{margin:10px 0 4px;padding:10px 12px;border:1px solid rgba(201,162,74,.55);border-radius:10px;background:rgba(201,162,74,.08);font:13px/1.4 system-ui,sans-serif}.hp-h span{opacity:.75;margin-left:6px}.hp-row{display:flex;flex-wrap:wrap;gap:8px 14px;margin-top:6px}.hp-f{display:flex;flex-direction:column;gap:2px;border:0;padding:0;margin:0}.hp-f>span{font-size:11px;text-transform:uppercase;letter-spacing:.04em;opacity:.7}.hp-f select{font:inherit;padding:3px 6px;border-radius:6px}.hp-ck{display:flex;flex-wrap:wrap;gap:2px 10px}.hp-now{margin:8px 0 0}.hp-warn{color:#ffd56a}.hp-reset{font:inherit;margin-left:6px;padding:1px 8px;border-radius:6px;cursor:pointer}`;
    document.head.appendChild(css);
    const box = document.createElement('section'); box.className = 'hp'; lead.after(box);
    apply(); draw(box);
    box.addEventListener('change', e => {
      const s = e.target.closest('select'); if (s) st[s.dataset.k] = s.value;
      if (e.target.type === 'checkbox') st.lvl = [...box.querySelectorAll('.hp-ck input:checked')].map(x => x.value);
      try { localStorage.setItem(KEY, JSON.stringify(st)) } catch (e) { }
      apply(); draw(box); redraw();
    });
    box.addEventListener('click', e => { if (e.target.closest('.hp-reset')) { st = { spec: rec('spec'), role: rec('role'), lean: rec('lean'), lvl: H.lvlDef || ['solo'] }; try { localStorage.removeItem(KEY) } catch (e) { } apply(); draw(box); redraw() } });
    redraw();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 0);
})();
