/* Talents tab, shared by the character guides.
   Trees: TalentsForever.com data export (CC BY 4.0), read from the WoW Forever client. https://talentsforever.com/
   Usage: talentTab(element, {cls:'shaman', level:25, now:{'Thundering Strikes':5,...}, plans:[{id,label,spec,src:{n,u,d},why:[...],steps:[[lvl,name,note],...]}], key:'g'}) */
(function () {
  const BASE = 'https://zedward88.github.io/Wow-Character-Guides/';
  const ICON = i => 'https://wow.zamimg.com/images/wow/icons/medium/' + i + '.jpg';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v) } catch (e) { return null } };
  const CACHE = {};
  const CSS = `
.tg{display:grid;gap:14px}
.tg .now{padding:12px 14px;border:1px solid var(--line,#ccd);border-radius:12px;background:var(--panel,#fff)}
.tg .now b{font-size:15px}.tg .now .pts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.tg .chip{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line,#ccd);border-radius:999px;padding:3px 10px 3px 3px;font-size:13px;background:var(--bg,#f4f6fa)}
.tg .chip img{width:22px;height:22px;border-radius:50%}
.tg .picks{display:flex;flex-wrap:wrap;gap:8px}
.tg .picks button{border:1px solid var(--line,#ccd);background:var(--panel,#fff);color:inherit;border-radius:10px;padding:8px 12px;font:inherit;cursor:pointer;text-align:left;line-height:1.25}
.tg .picks button small{display:block;color:var(--mute,#667);font-size:12px}
.tg .picks button[aria-selected=true]{background:#173d73;color:#fff;border-color:#173d73}.tg .picks button[aria-selected=true] small{color:#cfe0ff}
.tg .why{padding:12px 14px;border-left:4px solid #f0c25a;background:rgba(240,194,90,.1);border-radius:8px}
.tg .why ul{margin:6px 0;padding-left:20px}.tg .why li{margin:3px 0}
.tg .next{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:10px;background:rgba(46,204,113,.12);border:1px solid rgba(46,204,113,.5)}
.tg .next img{width:44px;height:44px;border-radius:8px;box-shadow:0 0 0 3px #2ecc71}
.tg .warn{padding:10px 14px;border-radius:8px;background:rgba(231,76,60,.08);border-left:4px solid #e67e22}
.tg .slide{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.tg .slide input{flex:1;min-width:180px;accent-color:#173d73}
.tg .trees{display:flex;flex-wrap:wrap;gap:12px}
.tg .tree{flex:1 1 230px;max-width:330px;border:1px solid var(--line,#ccd);border-radius:12px;padding:10px;background:linear-gradient(180deg,rgba(23,61,115,.10),rgba(23,61,115,.02))}
.tg .tree h4{margin:0 0 8px;display:flex;justify-content:space-between;font-size:15px}.tg .tree h4 span{font-weight:400;color:var(--mute,#667);font-size:13px}
.tg .grid{position:relative;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(7,58px);gap:0 4px;justify-items:center;align-items:center}
.tg .grid svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.tg .tl{position:relative;width:42px;height:42px;border-radius:8px;cursor:pointer;z-index:1}
.tg .tl img{width:42px;height:42px;border-radius:8px;display:block;border:2px solid #555;box-sizing:border-box;filter:grayscale(1) brightness(.6);background:#222}
.tg .tl .rk{position:absolute;right:-8px;bottom:-7px;font:700 11px/1 system-ui;background:#111;color:#bbb;border:1px solid #555;border-radius:6px;padding:2px 4px}
.tg .tl .lv{position:absolute;left:-8px;top:-8px;font:700 10px/1 system-ui;background:#173d73;color:#fff;border-radius:6px;padding:2px 4px;display:none}
.tg .tl.plan img{filter:grayscale(.35) brightness(.85);border-color:#5b8fd6;border-style:dashed}.tg .tl.plan .lv{display:block}
.tg .tl.have img{filter:none;border-color:#2ecc71}.tg .tl.have .rk{color:#2ecc71;border-color:#2ecc71}
.tg .tl.full img{border-color:#f0c25a}.tg .tl.full .rk{color:#f0c25a;border-color:#f0c25a}
.tg .tl.miss img{filter:none;border-color:#e67e22;border-style:dashed}.tg .tl.miss .rk{color:#e67e22;border-color:#e67e22}
.tg .tl.nx::after{content:'';position:absolute;inset:-9px;border-radius:50%;border:3px solid #2ecc71;animation:tgp 1.4s ease-in-out infinite}
.tg .tl.nx .lv{display:block;background:#2ecc71;color:#06240f}
@keyframes tgp{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.12);opacity:.55}}
@media (prefers-reduced-motion:reduce){.tg .tl.nx::after{animation:none}}
.tg .key{display:flex;flex-wrap:wrap;gap:12px;font-size:13px;color:var(--mute,#667)}.tg .key i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:4px;vertical-align:-1px;border:2px solid}
.tg table{width:100%;border-collapse:collapse;font-size:14px}.tg td,.tg th{padding:6px 8px;border-bottom:1px solid var(--line,#e3e6ee);text-align:left;vertical-align:top}
.tg tr.done td{color:var(--mute,#667)}.tg tr.cur td{background:rgba(46,204,113,.14);font-weight:700}
.tg td img{width:20px;height:20px;border-radius:4px;vertical-align:-5px;margin-right:6px}
.ttt{position:fixed;z-index:9999;max-width:320px;background:#0b1220;color:#e6ecf5;border:1px solid #3a4a66;border-radius:8px;padding:10px 12px;font:13px/1.4 system-ui;box-shadow:0 8px 24px rgba(0,0,0,.4);display:none;pointer-events:none}
.ttt .n{font-weight:700;font-size:14px;color:#fff}.ttt .g{color:#2ecc71}.ttt .m{color:#93a3b8}.ttt .y{color:#f0c25a}
`;
  let TT = null;
  window.talentTab = function (root, opt) {
    if (!document.getElementById('tg-css')) { const s = document.createElement('style'); s.id = 'tg-css'; s.textContent = CSS; document.head.appendChild(s) }
    root.innerHTML = '<p class="note">Loading talent trees…</p>';
    const url = (opt.base || BASE) + 'data/talents/' + opt.cls + '-tree.json';
    (CACHE[url] || (CACHE[url] = fetch(url).then(r => r.json()))).then(D => build(root, opt, D)).catch(() => { root.innerHTML = '<p class="note">Could not load the talent trees. Try reloading the page.</p>' });
  };

  function build(root, opt, D) {
    const K = (opt.key || 'x') + 'tal_';
    const info = {}; D.trees.forEach((t, ti) => t.t.forEach(x => { info[x.n] = Object.assign({ ti }, x) }));
    const pl = Math.max(9, Math.min(60, opt.level || 10));
    const now = opt.now || {};
    const nowPts = [0, 0, 0]; Object.entries(now).forEach(([n, r]) => { if (info[n]) nowPts[info[n].ti] += r });
    const specOf = steps => { const p = [0, 0, 0]; steps.forEach(s => info[s[1]] && p[info[s[1]].ti]++); return p };
    const expand = tal => { const o = []; (tal || []).forEach(([lv, n, c, t, note]) => { if (!c) return; const [a, z] = String(lv).split(/[–-]/).map(Number); for (let k = 0; k < c && a + k <= (z || a); k++) o.push([a + k, n, /^\d\/\d$/.test(note || '') ? '' : note]) }); return o };
    // Points the plan still adds are left out of "You already have this", so no talent goes past its maximum.
    const fromNow = (first, steps) => { const later = {}; steps.forEach(st => { later[st[1]] = (later[st[1]] || 0) + 1 }); const o = []; let L = 10; Object.entries(now).filter(([n]) => info[n]).sort((a, c) => info[a[0]].ti - info[c[0]].ti || info[a[0]].r - info[c[0]].r).forEach(([n, r]) => { for (let k = 0; k < Math.min(r, info[n].m - (later[n] || 0)) && L < first; k++) o.push([L++, n, 'You already have this']) }); return o };
    const builds = (opt.plans || []).map(b => { const x = Object.assign({ kind: 'plan' }, b); if (x.tal) x.steps = expand(x.tal); x.steps = (x.steps || []).filter(st => info[st[1]]); if (x.steps.length && x.steps[0][0] > 10) x.steps = fromNow(x.steps[0][0], x.steps).concat(x.steps); return x });
    (D.guides || []).forEach(g => builds.push(Object.assign({ kind: 'guide', label: g.spec + ' · ' + g.focus }, g)));
    D.popular.forEach(b => builds.push({ focus: b.focus || 'Most played',
      id: 'pop-' + b.spec, kind: 'pop', spec: b.spec, label: b.spec + ' · most popular', ends: b.ends,
      src: { n: D.src.n, u: D.src.u, d: 'Most common leveling order from ' + b.count + ' ' + D.cls + ' builds planned there (' + b.share + '% of all ' + D.cls + ' leveling builds), ' + (D.popular_note.match(/between ([^.]+)$/) || ['', '18 Sep – 4 Nov 2026'])[1].replace(/^between /, '') },
      why: (D.why || {})[b.spec] || [], steps: b.steps.map(s => [s[0], s[1]])
    }));
    builds.forEach(b => { b.pts = specOf(b.steps); b.main = D.trees[b.pts.indexOf(Math.max(...b.pts))].n; b.spec = b.spec || b.main; if (b.kind === 'plan') b.focus = b.focus || 'Your plan' });
    const kindRank = { plan: 0, guide: 1, pop: 2 };
    builds.sort((a, c) => kindRank[a.kind] - kindRank[c.kind]);
    const specs = []; builds.forEach(b => { if (!specs.includes(b.spec)) specs.push(b.spec) });
    specs.sort((a, c) => (builds.find(b => b.kind === 'plan' && b.spec === a) ? -1 : 0) - (builds.find(b => b.kind === 'plan' && b.spec === c) ? -1 : 0) || D.trees.findIndex(t => t.n === a) - D.trees.findIndex(t => t.n === c));
    // default: the build that matches your current points best
    const score = b => { const have = {}; b.steps.filter(s => s[0] <= pl).forEach(s => have[s[1]] = (have[s[1]] || 0) + 1); let m = 0; Object.keys(now).forEach(n => m += Math.min(now[n], have[n] || 0)); return m + (b.kind === 'plan' ? .5 : 0) };
    let cur = store(K + 'b'); if (!builds.find(b => b.id === cur)) cur = (builds.find(b => b.kind === 'plan') || builds.slice().sort((a, b) => score(b) - score(a))[0]).id;
    let view = pl;

    function rankAt(b, L) { const r = {}; b.steps.forEach(s => { if (s[0] <= L) r[s[1]] = (r[s[1]] || 0) + 1 }); return r }
    function nextOf(b) { const used = {}; for (const s of b.steps) { used[s[1]] = (used[s[1]] || 0) + 1; if (used[s[1]] > (now[s[1]] || 0)) return s } return null }
    function firstLv(b, n) { const l = b.steps.filter(s => s[1] === n).map(s => s[0]); return l.length ? [Math.min(...l), Math.max(...l)] : null }

    function draw() {
      store(K + 'b', cur);
      const b = builds.find(x => x.id === cur);
      const atLevel = rankAt(b, pl);
      const nextStep = nextOf(b);
      const mism = Object.keys(now).reduce((m, n) => m + Math.max(0, now[n] - (atLevel[n] || 0)), 0);
      const nowList = Object.entries(now).filter(([n]) => info[n]).sort((a, c) => info[a[0]].ti - info[c[0]].ti || info[a[0]].r - info[c[0]].r);
      const nx = nextStep && info[nextStep[1]];
      const nxRank = nextStep ? b.steps.filter(s => s[0] <= nextStep[0] && s[1] === nextStep[1]).length : 0;
      const due = nextStep && nextStep[0] <= pl;
      root.innerHTML = `<section class="bracket"><div class="bh"><h2>Talents</h2><p>Your points now, the next one circled, and where each build goes from here. Pick a build to compare. Hover (or tap) a talent for what it does.</p></div><div class="tg">
<div class="now"><b>Your talents now</b> · level ${opt.level || '?'}, ${nowPts.reduce((a, c) => a + c, 0)} points (${D.trees.map((t, i) => t.n + ' ' + nowPts[i]).join(' / ')})${opt.checked ? ' <span class="note">· from the Armory, ' + esc(opt.checked) + '</span>' : ''}
 <div class="pts">${nowList.map(([n, r]) => `<span class="chip"><img src="${ICON(info[n].i)}" alt="">${esc(n)} ${r}/${info[n].m}</span>`).join('') || '<span class="note">No points yet.</span>'}</div></div>
<div><div class="note" style="margin-bottom:6px"><b>1. Pick a spec</b></div><div class="picks specs" role="tablist">${specs.map(sp => `<button role="tab" data-s="${esc(sp)}" aria-selected="${sp === b.spec}">${esc(sp)}${builds.find(x => x.kind === 'plan' && x.spec === sp) ? '<small>your guide’s spec</small>' : '<small>' + builds.filter(x => x.spec === sp).length + ' choice' + (builds.filter(x => x.spec === sp).length > 1 ? 's' : '') + '</small>'}</button>`).join('')}</div>
<div class="note" style="margin:10px 0 6px"><b>2. Pick what you care about most</b></div><div class="picks focus" role="tablist">${builds.filter(x => x.spec === b.spec).map(x => `<button role="tab" data-b="${esc(x.id)}" aria-selected="${x.id === cur}">${x.kind === 'plan' ? '★ ' : ''}${esc(x.focus)}<small>${x.kind === 'plan' ? 'your guide · ' : x.kind === 'pop' ? 'most played · ' : ''}${esc(x.src.n.replace(/ \(.*\)$/, '').replace(/,? via .*$/, ''))} · ${x.pts.join('/')} at 60</small></button>`).join('')}</div></div>
<div class="why"><b>Why pick this path</b><ul>${b.why.map(w => '<li>' + esc(w) + '</li>').join('')}</ul>${b.ends && b.ends < 60 ? '<div class="note">This order runs to level ' + b.ends + '; the source has no reliable picks after that yet.</div>' : ''}<div class="note">Source: <a href="${esc(b.src.u)}" target="_blank" rel="noopener">${esc(b.src.n)}</a>${b.src.d ? ' · ' + esc(b.src.d) : ''}</div></div>
${nextStep && nx ? `<div class="next"><img src="${ICON(nx.i)}" alt=""><div><b>${due ? 'Spend now' + (mism ? ' (after a reset)' : '') + ': ' : 'Next point, level ' + nextStep[0] + ': '}${esc(nextStep[1])} ${nxRank}/${nx.m}</b><div class="note">${esc(D.trees[nx.ti].n)} tree, row ${nx.r}. ${esc(nx.d[Math.min(nxRank, nx.m) - 1] || '')}</div></div></div>` : `<div class="next"><div><b>${b.steps.length >= 51 ? 'Every point in this build is placed.' : 'This build’s order stops at level ' + (b.steps.length ? b.steps[b.steps.length - 1][0] : 10) + '.'}</b></div></div>`}
${mism ? `<div class="warn"><b>Heads up:</b> ${mism} of your current points ${mism === 1 ? "isn't" : "aren't"} in this build by level ${pl}. To follow it you'd reset your talents at a class trainer (orange dashed = points this build doesn't use).</div>` : ''}
<div class="slide"><label for="tgv"><b>Show the tree at level</b></label><input type="range" id="tgv" min="10" max="60" value="${view}"><b id="tgvl"></b><button type="button" id="tgback" style="display:none">Back to my level</button></div>
<div id="tgtv"></div>
<div><h3 style="margin:6px 0 6px">Talent order, level by level: ${esc(b.label)}</h3><div class="note" style="margin-bottom:6px">Done rows are grey; your next point is highlighted in green.</div><table><thead><tr><th>Level</th><th>Talent</th><th>Tree</th><th>What it does</th></tr></thead><tbody>${orderRows(b)}</tbody></table></div>
${(D.excluded || []).length ? '<p class="note"><b>Checked but left out:</b> ' + D.excluded.map(esc).join(' ') + '</p>' : ''}
<p class="note">Every build here is checked against the live talent trees: the right points in each row, and talents that need another one maxed first. Talent trees and talent text from <a href="https://talentsforever.com/" target="_blank" rel="noopener">TalentsForever.com</a> (CC BY 4.0), read from the WoW Forever game files; icons from Wowhead.</p>
</div></section>`;
      wire(b);
      drawTrees(b);
    }
    function drawTrees(b) {
      const atView = rankAt(b, view);
      const nextStep = nextOf(b);
      const showNow = view === pl;
      const tl = t => {
        const want = atView[t.n] || 0, have = now[t.n] || 0, fl = firstLv(b, t.n);
        const isNext = nextStep && nextStep[1] === t.n && view === pl;
        const rk = showNow ? have : want;
        let cls = 'tl';
        if (rk) cls += rk >= t.m ? ' have full' : ' have'; else if (fl) cls += ' plan';
        if (showNow && have && !fl) cls += ' miss';
        if (isNext) cls += ' nx';
        const lvTxt = isNext ? 'NEXT' : (fl && !rk ? 'Lv ' + fl[0] : '');
        return `<div class="${cls}" data-t="${esc(t.n)}" style="grid-column:${t.c};grid-row:${t.r}"><img src="${ICON(t.i)}" alt="${esc(t.n)}" loading="lazy"><span class="rk">${rk}/${t.m}</span>${lvTxt ? '<span class="lv">' + lvTxt + '</span>' : ''}</div>`;
      };
      const arrows = tr => tr.t.filter(t => t.q && info[t.q]).map(t => { const p = info[t.q]; const x1 = (p.c - .5) * 25, y1 = (p.r - .5) / 7 * 100, x2 = (t.c - .5) * 25, y2 = (t.r - .5) / 7 * 100; const on = (showNow ? now[t.n] : atView[t.n]) ? '#f0c25a' : '#6b7a90'; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${on}" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linecap="round" opacity=".8"/>` }).join('');
      const treePts = ti => showNow ? nowPts[ti] : Object.entries(atView).reduce((m, [n, r]) => m + (info[n] && info[n].ti === ti ? r : 0), 0);
      root.querySelector('#tgvl').textContent = view + (showNow ? ' (your level: your actual points)' : ' (this build)');
      root.querySelector('#tgback').style.display = showNow ? 'none' : '';
      root.querySelector('#tgtv').innerHTML = `<div class="trees">${D.trees.map((tr, ti) => `<div class="tree"><h4>${esc(tr.n)} <span>${treePts(ti)} pts${b.pts[ti] ? ' · build: ' + b.pts[ti] + ' by 60' : ''}</span></h4><div class="grid"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${arrows(tr)}</svg>${tr.t.map(tl).join('')}</div></div>`).join('')}</div>
<div class="key"><span><i style="border-color:#2ecc71;background:#2ecc71"></i>${showNow ? 'Your points' : 'Points by this level'}</span><span><i style="border-color:#f0c25a"></i>Maxed</span><span><i style="border-color:#2ecc71;border-radius:50%"></i>Next point (circled)</span><span><i style="border-color:#5b8fd6;border-style:dashed"></i>Later in this build (level shown)</span>${showNow ? '<span><i style="border-color:#e67e22;border-style:dashed"></i>Yours, not in this build</span>' : ''}</div>`;
      root.querySelectorAll('.tl').forEach(el => {
        el.addEventListener('mouseenter', e => tip(b, el, e)); el.addEventListener('mousemove', e => tip(b, el, e)); el.addEventListener('mouseleave', () => TT.style.display = 'none');
        el.addEventListener('click', () => { const r = el.getBoundingClientRect(); tip(b, el, { clientX: r.right, clientY: r.top }) });
      });
    }
    function tip(b, el, e) {
      const t = info[el.dataset.t]; const have = now[t.n] || 0; const fl = firstLv(b, t.n); const tot = b.steps.filter(s => s[1] === t.n).length;
      const r = Math.max(1, Math.min(t.m, have || 1));
      TT.innerHTML = `<div class="n">${esc(t.n)}</div><div class="m">${esc(D.trees[t.ti].n)} · row ${t.r}${t.r > 1 ? ' (needs ' + 5 * (t.r - 1) + ' points in this tree)' : ''}${t.q ? ' · needs ' + esc(t.q) + ' maxed' : ''}</div><div style="margin:6px 0">Rank ${r}/${t.m}: ${esc(t.d[r - 1])}</div>${t.m > 1 && r < t.m ? '<div class="m">Rank ' + t.m + ': ' + esc(t.d[t.m - 1]) + '</div>' : ''}<div class="g">You have ${have}/${t.m}</div><div class="y">${fl ? 'This build: ' + tot + ' point' + (tot > 1 ? 's' : '') + ', level ' + (fl[0] === fl[1] ? fl[0] : fl[0] + '–' + fl[1]) : 'Not in this build'}</div>`;
      TT.style.display = 'block'; const w = TT.offsetWidth, h = TT.offsetHeight; let x = e.clientX + 14, y = e.clientY + 14; if (x + w > innerWidth - 8) x = e.clientX - w - 14; if (y + h > innerHeight - 8) y = innerHeight - h - 8; TT.style.left = Math.max(8, x) + 'px'; TT.style.top = Math.max(8, y) + 'px';
    }
    function orderRows(b) {
      const r = {}; const groups = [];
      b.steps.forEach(s => { r[s[1]] = (r[s[1]] || 0) + 1; const g = groups[groups.length - 1]; if (g && g.n === s[1] && g.b === s[0] - 1 && (g.note || '') === (s[2] || '')) { g.b = s[0]; g.to = r[s[1]] } else groups.push({ a: s[0], b: s[0], n: s[1], from: r[s[1]], to: r[s[1]], note: s[2] || '' }) });
      return groups.map(g => { const t = info[g.n]; const nx = nextOf(b); const st = nx && g.n === nx[1] && g.a <= nx[0] && g.b >= nx[0] ? 'cur' : (g.b <= pl ? 'done' : ''); return `<tr class="${st}"><td>${g.a === g.b ? g.a : g.a + '–' + g.b}</td><td><img src="${ICON(t.i)}" alt="">${esc(g.n)} ${g.from === g.to ? g.to : g.from + '–' + g.to}/${t.m}</td><td>${esc(D.trees[t.ti].n)}</td><td>${esc(g.note || t.d[g.to - 1] || '')}</td></tr>` }).join('');
    }
    function wire(b) {
      root.querySelector('.picks.focus').addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; cur = x.dataset.b; draw() });
      root.querySelector('.picks.specs').addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; cur = builds.find(z => z.spec === x.dataset.s).id; draw() });
      const v = root.querySelector('#tgv'); v.addEventListener('input', () => { view = +v.value; drawTrees(b) });
      root.querySelector('#tgback').addEventListener('click', () => { view = pl; v.value = pl; drawTrees(b) });
      if (!TT) { TT = document.createElement('div'); TT.className = 'ttt'; document.body.appendChild(TT) }
      document.addEventListener('touchstart', e => { if (TT && !e.target.closest('.tl')) TT.style.display = 'none' }, { passive: true });
    }
    draw();
  }
})();
