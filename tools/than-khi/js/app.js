/* =====================================================================
   Tăng Cấp Thần Khí – tính Búa Thần Uy từ cấp hiện tại tới mục tiêu
   Dữ liệu: TK_LEVELS (js/data.js), TK_LEVELS[i] = Lv.i+1. Giao diện dùng chung CSS với trang Thú Cưỡi (mt-*).
   Trạng thái nằm trên link: #c=59&p=0&t=300&o=37521
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const TOP = TK_LEVELS.length;                         // cấp tối đa (300)
  const at = lv => TK_LEVELS[lv - 1];
  const cum = lv => at(lv)[0], buff = lv => at(lv)[1], skill = lv => at(lv)[2];
  const step = lv => lv < TOP ? cum(lv + 1) - cum(lv) : 0;  // Búa để lên 1 cấp từ lv
  const nf = new Intl.NumberFormat('vi-VN');
  const n = v => nf.format(v);
  const short = v => v >= 1e6 ? `≈ ${(v / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} triệu`
                   : v >= 1e4 ? `≈ ${(v / 1e3).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} nghìn` : '';
  const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  // Búa Thần Uy (vẽ tay)
  const HAM = '<svg class="mt-key tk-ham" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3.5" width="12" height="7" rx="1.6" transform="rotate(-35 9 7)"/><rect x="10.3" y="9" width="2.6" height="13" rx="1.2" transform="rotate(-35 11.6 15.5)" class="h"/></svg>';
  // Các cấp mà kỹ năng sở hữu tăng
  const SKILL_UP = Array.from({ length: TOP }, (_, i) => i + 1).filter(lv => lv > 1 && skill(lv) !== skill(lv - 1));

  const state = { cur: 1, prog: 0, tgt: TOP, own: null };
  const clamp = lv => Math.max(1, Math.min(TOP, Math.round(lv) || 1));

  function readHash() {
    const q = new URLSearchParams(location.hash.slice(1));
    if (q.get('c')) state.cur = clamp(+q.get('c'));
    if (q.get('t')) state.tgt = clamp(+q.get('t'));
    state.prog = Math.max(0, parseInt(q.get('p')) || 0);
    const o = parseInt(q.get('o')); state.own = o >= 0 ? o : null;
  }
  function writeHash() {
    const p = new URLSearchParams();
    p.set('c', state.cur); if (state.prog) p.set('p', state.prog);
    p.set('t', state.tgt); if (state.own !== null) p.set('o', state.own);
    history.replaceState(null, '', '#' + p.toString());
  }

  function renderPick(which) {
    const el = document.querySelector(`[data-pick="${which}"]`), lv = state[which];
    if (!el.firstChild) el.innerHTML = `
      <div class="tk-step">
        <button data-act="${which}:-10" aria-label="Giảm 10 cấp">−10</button>
        <button data-act="${which}:-1" aria-label="Giảm 1 cấp">−</button>
        <label><small>Lv.</small><input type="number" inputmode="numeric" min="1" max="${TOP}" data-lv="${which}" aria-label="Cấp"></label>
        <button data-act="${which}:1" aria-label="Tăng 1 cấp">+</button>
        <button data-act="${which}:10" aria-label="Tăng 10 cấp">+10</button>
      </div>
      <input class="tk-range" type="range" min="1" max="${TOP}" data-range="${which}" aria-label="Kéo chọn cấp">`;
    const inp = el.querySelector('[data-lv]'), rng = el.querySelector('[data-range]');
    if (document.activeElement !== inp) inp.value = lv;
    rng.value = lv;
    rng.style.setProperty('--p', `${(lv - 1) / (TOP - 1) * 100}%`);
    el.querySelectorAll('[data-act]').forEach(b => { const d = +b.dataset.act.split(':')[1];
      b.disabled = d < 0 ? lv <= 1 : lv >= TOP; });
  }
  function setLevel(which, lv) {
    lv = clamp(lv);
    if (which === 'cur' && lv !== state.cur) state.prog = 0;
    state[which] = lv;
    render();
  }

  function render() {
    renderPick('cur'); renderPick('tgt');
    const c = state.cur, t = state.tgt;
    if (state.prog > Math.max(0, step(c) - 1)) state.prog = Math.max(0, step(c) - 1);
    $('curMax').textContent = c < TOP ? `/ ${n(step(c))}` : '(đã tối đa)';
    $('prog').disabled = c === TOP;
    if (document.activeElement !== $('prog')) $('prog').value = state.prog || '';
    if (document.activeElement !== $('own')) $('own').value = state.own ?? '';

    const out = $('out');
    if (t <= c) {
      out.innerHTML = `<div class="mt-head"><span>Lv.${c}</span></div>
        <p class="mt-warn">${c === TOP ? `Thần Khí đã đạt cấp tối đa <b>Lv.${TOP}</b>.` : 'Cấp mục tiêu cần cao hơn cấp hiện tại. Chọn lại ở mục 2.'}</p>`;
      renderTable(); writeHash(); return;
    }
    const need = cum(t) - cum(c) - state.prog;
    let ownHtml = '';
    if (state.own !== null) {
      const total = cum(c) + state.prog + state.own;
      let j = c; while (j < TOP && cum(j + 1) <= total) j++;
      const pct = Math.min(100, state.own / need * 100);
      ownHtml = `
        <div class="mt-own ${state.own >= need ? 'ok' : ''}">
          <div class="mt-bar"><i style="width:${pct}%"></i></div>
          <p>${state.own >= need ? `✓ Đủ! Còn dư <b>${n(state.own - need)}</b> Búa.` : `Còn thiếu <b>${n(need - state.own)}</b> Búa <small>(đã có ${pct.toFixed(1).replace('.', ',')}%)</small>.`}</p>
          <p>Dùng hết ${n(state.own)} Búa đang có → lên tới ${j === TOP ? `<b>Lv.${TOP}</b> (tối đa)` : `<b>Lv.${j}</b> <small>(${n(total - cum(j))} / ${n(step(j))} sang cấp tiếp)</small>`}</p>
        </div>`;
    }
    // Chia theo nhóm 10 cấp
    const parts = [];
    for (let g = Math.floor((c - 1) / 10); g <= Math.floor((t - 1) / 10); g++) {
      const a = Math.max(c, g * 10 + 1), b = Math.min(t, g * 10 + 11 > TOP ? TOP : g * 10 + 11);
      const v = cum(b) - cum(a) - (a === c ? state.prog : 0);
      if (v > 0) parts.push([`Lv.${g * 10 + 1}–${Math.min(TOP, g * 10 + 10)}`, v]);
    }
    const top = Math.max(...parts.map(p => p[1]));
    const ups = SKILL_UP.filter(lv => lv > c && lv <= t);
    out.innerHTML = `
      <div class="mt-head"><span>Lv.${c}</span><i>→</i><span class="to">Lv.${t}</span></div>
      <div class="mt-need">
        <small>Búa Thần Uy cần</small>
        <div class="mt-big">${HAM}<b>${n(need)}</b></div>
        <small class="mt-short">${short(need)}</small>
      </div>
      ${ownHtml}
      <div class="mt-gain">
        <div><small>Buff HP · ATK · DEF</small><span>${n(buff(c))}% <i>→</i> <b>${n(buff(t))}%</b></span><em>+${n(buff(t) - buff(c))}%</em></div>
        <div><small>${esc(TK_SKILL.name)} · ${esc(TK_SKILL.stat)}</small>
          <span>${skill(c) === skill(t) ? `${skill(c)}%` : `${skill(c)}% <i>→</i> <b>${skill(t)}%</b>`}</span>
          <em>${ups.length ? `tăng ở ${ups.map(l => 'Lv.' + l).join(', ')}` : 'không đổi'}</em></div>
      </div>
      ${parts.length > 1 ? `<div class="mt-parts"><h4>Chia theo nhóm cấp</h4>${parts.map(([name, v]) => `
        <div class="mt-part tk-part"><span>${name}</span><div><i style="width:${Math.max(1.5, v / top * 100)}%"></i></div><b>${n(v)}</b></div>`).join('')}</div>` : ''}
      <button class="mt-share" id="share">🔗 Sao chép link kết quả</button>`;
    renderTable(); writeHash();
  }

  /* ---------- Bảng tra theo nhóm 10 cấp ---------- */
  const open = new Set();
  function renderTable() {
    const groups = Math.ceil(TOP / 10);
    const rows = Array.from({ length: groups }, (_, g) => {
      const a = g * 10 + 1, z = Math.min(TOP, a + 9), b = Math.min(TOP, a + 10);
      const hit = state.tgt > state.cur && z >= state.cur && a <= state.tgt;
      const isOpen = open.has(g);
      const detail = isOpen ? `<div class="mt-stars-t"><div class="sh"><span>Cấp</span><span>Lên cấp tiếp</span><span>Buff</span><span>Tổng đã dùng</span></div>${
        Array.from({ length: z - a + 1 }, (_, k) => { const lv = a + k;
          return `<div class="${lv >= state.cur && lv < state.tgt ? 'hit' : ''}"><span>${lv}</span><span>${lv < TOP ? HAM + n(step(lv)) : '—'}</span><span>${n(buff(lv))}%</span><span>${n(cum(lv))}</span></div>`; }).join('')}</div>` : '';
      return `<div class="mt-tr ${hit ? 'hit' : ''} ${isOpen ? 'open' : ''}">
        <button data-grp="${g}" aria-expanded="${isOpen}">
          <b>Lv.${a}–${z}</b><span>${HAM}${n(cum(b) - cum(a))}</span>
          <span>${n(buff(a))}% → ${n(buff(z))}%</span><span>${skill(a) === skill(z) ? skill(a) : `${skill(a)}→${skill(z)}`}%</span><i>▾</i>
        </button>${detail}</div>`;
    });
    $('table').innerHTML = `
      <div class="mt-th"><b>Cấp</b><span>Búa cả nhóm</span><span>Buff HP/ATK/DEF</span><span>${esc(TK_SKILL.stat)}</span><i></i></div>
      ${rows.join('')}
      <p class="mt-foot">"Búa cả nhóm" = từ cấp đầu nhóm lên cấp đầu nhóm kế tiếp (nhóm cuối: lên Lv.${TOP}). Khi mở một nhóm: cột 2 là Búa để lên cấp tiếp theo, cột 4 là tổng Búa đã dùng tính từ Lv.1.</p>`;
  }

  /* ---------- Sự kiện ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act],[data-q],[data-grp],#share');
    if (!b) return;
    if (b.id === 'share') {
      navigator.clipboard?.writeText(location.href).then(() => { b.textContent = '✓ Đã sao chép link'; setTimeout(() => (b.textContent = '🔗 Sao chép link kết quả'), 1800); });
      return;
    }
    if (b.dataset.grp) { const g = +b.dataset.grp; open.has(g) ? open.delete(g) : open.add(g); return renderTable(); }
    if (b.dataset.act) { const [w, d] = b.dataset.act.split(':'); return setLevel(w, state[w] + +d); }
    if (b.dataset.q) {
      const c = state.cur, q = b.dataset.q;
      state.tgt = clamp(q === 'max' ? TOP : q === 'skill' ? (SKILL_UP.find(lv => lv > c) || TOP) : c + +q);
      return render();
    }
  });
  document.addEventListener('input', e => {
    const w = e.target.dataset.range;
    if (w) return setLevel(w, +e.target.value);
  });
  document.addEventListener('change', e => {
    const w = e.target.dataset.lv;
    if (w) { setLevel(w, +e.target.value); e.target.value = state[w]; }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.lv) e.target.blur(); });
  $('prog').addEventListener('input', e => { state.prog = Math.max(0, parseInt(e.target.value) || 0); render(); });
  $('own').addEventListener('input', e => { const v = parseInt(e.target.value); state.own = v >= 0 ? v : null; render(); });
  $('prog').addEventListener('blur', () => { $('prog').value = state.prog || ''; });
  addEventListener('hashchange', () => { readHash(); render(); });
  readHash(); render();
})();
