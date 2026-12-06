/* Two-column profession route: best way vs other options. Data: data/prof_routes.json */
(function () {
  const BASE = 'https://zedward88.github.io/Wow-Character-Guides/';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let DATA = null, wait = null;
  const load = () => wait || (wait = fetch(BASE + 'data/prof_routes.json?v=2').then(r => r.json()).then(d => (DATA = d)).catch(() => (DATA = {})));
  const CSS = `.prt{margin:0 0 18px}.prt table{width:100%;border-collapse:collapse;table-layout:fixed}.prt th,.prt td{vertical-align:top;padding:8px 10px;border-top:1px solid var(--line,#e3e3e8);text-align:left}
.prt th{font-size:13px;color:var(--muted,#667)}.prt td.sk{width:78px;font-weight:700;white-space:nowrap}.prt .best{background:rgba(46,160,90,.08)}.prt .pskp{background:rgba(200,60,60,.05);font-size:13px}
.prt .rn{font-weight:700}.prt .chv{vertical-align:-1px;margin-right:5px}.prt .lrn,.prt .gry{font-size:11px;font-weight:600;color:#888;border:1px solid #ccc;border-radius:6px;padding:0 5px;margin-right:5px}.prt .chx{font-size:13px}.prt .mt{font-size:13px}.prt .fr{font-size:12px;color:var(--muted,#667)}.prt .why{font-size:13px;margin-top:3px}.prt .alt>div{margin-bottom:8px}.prt .pskp>div{margin-bottom:6px}
.prt tr.cur td{box-shadow:inset 0 0 0 9999px rgba(255,209,0,.12)}.prt tr.cur td.sk::after{content:'★ You';display:block;color:#b8860b;font-size:12px}.prt tr.done{opacity:.5}.prt .nt{font-size:13px;margin-top:6px;color:#8a5a00}
@media (max-width:700px){.prt table,.prt tbody,.prt tr,.prt td{display:block;width:auto}.prt thead{display:none}.prt td.sk{width:auto}.prt td.best::before{content:'Best way';display:block;font-size:12px;color:#2e7d4f;font-weight:700}.prt td.alt::before{content:'Other options';display:block;font-size:12px;color:#556;font-weight:700}.prt td.pskp::before{content:'Skip unless you will eat it';display:block;font-size:12px;color:#a33;font-weight:700}}`;
  const rng = r => r.split('-').map(Number);
  const CH = (col, n) => `<svg class="chv" viewBox="0 0 ${n * 7 + 3} 12" width="${(n * 7 + 3) * 1.35}" height="16" aria-hidden="true">${[...Array(n)].map((_, i) => `<path d="M${1 + i * 7} 1.5 L${6 + i * 7} 6 L${1 + i * 7} 10.5" fill="none" stroke="#1a1408" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M${1 + i * 7} 1.5 L${6 + i * 7} 6 L${1 + i * 7} 10.5" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`;
  const chev = (c, cur) => { if (!c) return ''; if (cur < c[0]) return `<span class="lrn">learn at ${c[0]}</span>`; if (cur < c[1]) return CH('#ff8a00', 2); if (cur < c[2]) return CH('#ffd100', 1); if (cur < c[3]) return CH('#40c040', 1); return '<span class="gry">grey</span>' };
  const html = (name, cur) => {
    const p = DATA && DATA[name]; if (!p) return '';
    const rows = p.rows.map(r => {
      const [a, b] = rng(r.r), here = cur >= a && cur < b, done = cur >= b;
      const it = x => `<div><div class="rn">${chev(x.c, cur)}${esc(x.n)}</div>${x.mats ? `<div class="mt">${esc(x.mats)}</div>` : ''}${x.from ? `<div class="fr">${esc(x.from)}</div>` : ''}${x.why ? `<div class="why">${esc(x.why)}</div>` : ''}</div>`;
      return `<tr class="${here ? 'cur' : done ? 'done' : ''}"><td class="sk">${esc(r.r)}</td><td class="best">${it(r.best)}${r.note ? `<div class="nt">${esc(r.note)}</div>` : ''}</td><td class="alt">${(r.alt || []).map(it).join('')}</td><td class="pskp">${(r.skip || []).map(x => `<div><b>${esc(x.n)}</b>: ${esc(x.why)}</div>`).join('') || '—'}</td></tr>`;
    }).join('');
    return `<section class="bracket prt"><div class="bh"><h2>${esc(name)}: best way and other options</h2><p>${esc(p.intro)}</p>${p.chev ? `<p class="chx">${CH('#ff8a00', 2)} ${CH('#ffd100', 1)} ${CH('#40c040', 1)} ${esc(p.chev)}</p>` : ''}</div><table><thead><tr><th style="width:78px">Skill</th><th>Best way</th><th>Other options</th><th>Skip unless you'll eat it</th></tr></thead><tbody>${rows}</tbody></table><p class="src" style="margin-top:6px">${esc(p.src)}</p></section>`;
  };
  window.profRoute = (name, P) => {
    if (!document.getElementById('prtcss')) { const st = document.createElement('style'); st.id = 'prtcss'; st.textContent = CSS; document.head.appendChild(st) }
    const cur = P && P.cur || 0;
    if (DATA) return html(name, cur);
    const id = 'prt' + Math.random().toString(36).slice(2);
    load().then(() => { const el = document.getElementById(id); if (el) el.outerHTML = html(name, cur) || '' });
    return `<div id="${id}"></div>`;
  };
  load();
})();
