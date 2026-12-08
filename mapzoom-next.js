/* Map zoom, shared by the guides and planners: click a map to zoom in on that spot, drag to move around,
   pinch (or Ctrl + scroll / trackpad pinch) to zoom, and the small buttons to zoom out or go back to the start view.
   Two ways to use it:
   - MZ.wrap(box, {pins}) : box is a map box (position:relative, overflow hidden). Its contents go into a layer that
     scales; elements matching the `pins` selector keep their size.
   - MZ.attach(box, {s, x, y, apply}) : the page draws the view itself; apply(s, x, y) gets the scale and the
     top-left corner of the visible part, in % of the map.
   Boxes with a data-zoom attribute are wrapped on their own (data-zoomkeep: children to leave outside the moving layer). */
(function () {
  if (window.MZ) return;
  const CSS = `.mzv{touch-action:pan-x pan-y;cursor:zoom-in;user-select:none;-webkit-user-select:none}.mzv.mzz{touch-action:none;cursor:grab}.mzv.mzd,.mzv.mzd *{cursor:grabbing!important}
.mzv.mzmax{cursor:grab}.mzl{position:relative;transform-origin:0 0;line-height:0}.mzl img{width:100%;height:auto;display:block}.mzl.mzt{transition:transform .25s,width .25s,height .25s}.mzv img{-webkit-user-drag:none;user-select:none}
.mzc{position:absolute;right:8px;bottom:8px;z-index:6;display:flex;gap:4px;line-height:1}.mzc button{width:30px;height:30px;padding:0;border-radius:7px;border:1px solid #c9a24a;background:rgba(20,17,12,.85);color:#ffd56a;font:700 17px/1 system-ui,sans-serif;cursor:pointer}
.mzc button.mzw{width:auto;padding:0 9px;font-size:12.5px;font-weight:600}.mzc button:hover{background:rgba(60,45,15,.95)}.mzc button[disabled]{opacity:.35;cursor:default}.mzh{position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:6;background:rgba(0,0,0,.62);color:#fff;font:12px/1.3 system-ui,sans-serif;padding:3px 9px;border-radius:12px;pointer-events:none;white-space:nowrap;transition:opacity .6s}`;
  const css = () => { if (document.getElementById('mz-css')) return; const s = document.createElement('style'); s.id = 'mz-css'; s.textContent = CSS; document.head.appendChild(s) };
  const MAX = 8, STEP = 2;
  const SKIP = 'button,a,input,label,select,textarea,.mzc,[data-nozoom]';
  let hinted = 0;

  function attach(box, o) {
    if (!box || box._mz) return box && box._mz;
    css();
    const st = { s: o.s || 1, x: o.x || 0, y: o.y || 0 };
    const home = { s: st.s, x: st.x, y: st.y };
    const extraSkip = o.skip ? ',' + o.skip : '';
    box.classList.add('mzv');
    const ctl = document.createElement('div'); ctl.className = 'mzc';
    ctl.innerHTML = '<button type="button" data-z="in" title="Zoom in">+</button><button type="button" data-z="out" title="Zoom out">−</button>' + (st.s > 1.01 ? '<button type="button" class="mzw" data-z="all" title="Zoom all the way out">Whole map</button>' : '') + '<button type="button" class="mzw" data-z="home" title="' + (st.s > 1.01 ? 'Back to the close-up' : 'Back to the whole map') + '">⟲ Reset zoom</button>';
    box.appendChild(ctl);
    if (hinted < 1 && !o.nohint) { hinted++; const h = document.createElement('div'); h.className = 'mzh'; h.textContent = 'Click to zoom in · drag to move'; box.appendChild(h); setTimeout(() => { h.style.opacity = 0; setTimeout(() => h.remove(), 700) }, 3500) }
    const clamp = () => { st.s = Math.max(1, Math.min(MAX, st.s)); const w = 100 / st.s; st.x = Math.max(0, Math.min(100 - w, st.x)); st.y = Math.max(0, Math.min(100 - w, st.y)) };
    const draw = anim => {
      clamp();
      box.classList.toggle('mzz', st.s > 1.01); box.classList.toggle('mzmax', st.s >= MAX - .01);
      ctl.querySelector('[data-z=out]').disabled = st.s <= 1.01;
      ctl.querySelector('[data-z=in]').disabled = st.s >= MAX - .01;
      { const a = ctl.querySelector('[data-z=all]'); if (a) a.disabled = st.s <= 1.01 }
      ctl.querySelector('[data-z=home]').disabled = Math.abs(st.s - home.s) < .01 && Math.abs(st.x - home.x) < .1 && Math.abs(st.y - home.y) < .1;
      o.apply(st.s, st.x, st.y, anim);
    };
    // zoom so the map point under (fx, fy) (fractions of the box) stays put
    const zoomAt = (ns, fx, fy, anim) => { const px = st.x + fx * 100 / st.s, py = st.y + fy * 100 / st.s; ns = Math.max(1, Math.min(MAX, ns)); st.x = px - fx * 100 / ns; st.y = py - fy * 100 / ns; st.s = ns; draw(anim) };
    const frac = e => { const r = box.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] };
    ctl.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; const z = b.dataset.z; if (z === 'home') { Object.assign(st, home); draw(true) } else if (z === 'all') { Object.assign(st, { s: 1, x: 0, y: 0 }); draw(true) } else zoomAt(z === 'in' ? st.s * STEP : st.s / STEP, .5, .5, true) });
    const P = new Map(); let drag = null, moved = false, pinch = null;
    box.addEventListener('pointerdown', e => {
      if (e.button > 0 || e.target.closest('.mzc')) return;
      P.set(e.pointerId, [e.clientX, e.clientY]);
      if (P.size === 2) { const [a, b] = [...P.values()]; const r = box.getBoundingClientRect(); pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: st.s, fx: ((a[0] + b[0]) / 2 - r.left) / r.width, fy: ((a[1] + b[1]) / 2 - r.top) / r.height }; drag = null; moved = true; return }
      drag = { x: e.clientX, y: e.clientY, sx: st.x, sy: st.y, id: e.pointerId, t: e.target }; moved = false;
    });
    box.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId)) return;
      P.set(e.pointerId, [e.clientX, e.clientY]);
      if (pinch && P.size === 2) { const [a, b] = [...P.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); st.s = pinch.s; zoomAt(pinch.s * d / pinch.d, pinch.fx, pinch.fy); return }
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      if (st.s <= 1.01) return; // nothing to move at full view
      if (!moved) { moved = true; box.classList.add('mzd'); try { box.setPointerCapture(drag.id) } catch (_) { } }
      const r = box.getBoundingClientRect();
      st.x = drag.sx - dx / r.width * 100 / st.s; st.y = drag.sy - dy / r.height * 100 / st.s; draw();
    });
    const end = e => {
      if (!P.has(e.pointerId)) return; P.delete(e.pointerId);
      if (pinch) { if (P.size < 2) pinch = null; drag = null; return }
      box.classList.remove('mzd');
      if (drag && !moved && e.type === 'pointerup' && !drag.t.closest(SKIP + extraSkip)) { const [fx, fy] = frac(e); zoomAt(st.s >= MAX - .01 ? st.s : st.s * STEP, fx, fy, true) }
      drag = null;
    };
    box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
    // a drag must not count as a click on what's under it
    box.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false } }, true);
    box.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); const [fx, fy] = frac(e); zoomAt(st.s * Math.exp(-e.deltaY * .01), fx, fy) }, { passive: false });
    box.addEventListener('dragstart', e => e.preventDefault());
    const api = { st, home, draw, set: (s, x, y, asHome) => { Object.assign(st, { s, x, y }); if (asHome) Object.assign(home, { s, x, y }); draw(true) } };
    box._mz = api; draw();
    return api;
  }

  function wrap(box, o) {
    if (!box || box._mz) return box && box._mz;
    o = o || {};
    css();
    const lay = document.createElement('div'); lay.className = 'mzl';
    const keep = o.keep ? [...box.querySelectorAll(o.keep.split(',').map(k => ':scope > ' + k.trim()).join(','))] : [];
    [...box.childNodes].forEach(n => { if (!keep.includes(n)) lay.appendChild(n) });
    box.insertBefore(lay, box.firstChild);
    const fixed = getComputedStyle(box).aspectRatio !== 'auto';
    if (fixed) Object.assign(lay.style, { position: 'absolute', left: '0', top: '0', height: '100%' });
    lay.style.width = '100%';
    return attach(box, Object.assign({}, o, {
      apply: (s, x, y, anim) => {
        // the layer really grows (so pins and dots keep their size) and slides; the box keeps its shape
        if (fixed) { lay.classList.toggle('mzt', !!anim); lay.style.width = lay.style.height = (s * 100) + '%'; lay.style.transform = s > 1.001 ? `translate(${-x}%, ${-y}%)` : ''; if (o.onzoom) o.onzoom(s, x, y); return }
        if (s > 1.001 && !box.style.aspectRatio) { const r = box.getBoundingClientRect(); if (r.width && r.height) box.style.aspectRatio = r.width + ' / ' + r.height }
        const z = s > 1.001;
        lay.classList.toggle('mzt', !!anim);
        lay.style.position = z ? 'absolute' : ''; lay.style.left = lay.style.top = z ? '0' : '';
        lay.style.width = (s * 100) + '%'; lay.style.transform = z ? `translate(${-x}%, ${-y}%)` : '';
        if (!z) box.style.aspectRatio = '';
        if (o.onzoom) o.onzoom(s, x, y);
      }
    }));
  }

  const scan = () => document.querySelectorAll('[data-zoom]:not(.mzv)').forEach(b => wrap(b, { pins: b.dataset.zoom || '', keep: b.dataset.zoomkeep || '' }));
  const start = () => { scan(); new MutationObserver(scan).observe(document.body, { childList: true, subtree: true }) };
  window.MZ = { attach, wrap, scan };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
