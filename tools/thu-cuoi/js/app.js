/* =====================================================================
   Tăng Cấp Thú Cưỡi – tính Dây Cót Vô Hạn từ bậc/sao hiện tại tới mục tiêu
   Dữ liệu: MT_LEVELS (js/data.js). Cấp i (0–299) = bậc floor(i/10)+1, sao i%10+1.
   Trạng thái nằm trên link: #c=7-7&p=13852&t=30-10&o=26093 → gửi link là người nhận thấy đúng phép tính
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const MAX = MT_LEVELS.length - 1;
  const cum = i => MT_LEVELS[i][0];
  const buff = i => MT_LEVELS[i][1];
  const skill = i => MT_LEVELS[i][2];
  const step = i => i < MAX ? cum(i + 1) - cum(i) : 0;           // Dây Cót để lên 1 sao từ cấp i
  const tierOf = i => Math.floor(i / 10) + 1, starOf = i => i % 10 + 1;
  const idx = (t, s) => (t - 1) * 10 + (s - 1);
  const lvName = i => `Bậc ${tierOf(i)} · ${starOf(i)} sao`;
  const nf = new Intl.NumberFormat('vi-VN');
  const n = v => nf.format(v);
  const short = v => v >= 1e6 ? `≈ ${(v / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} triệu`
                   : v >= 1e4 ? `≈ ${(v / 1e3).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} nghìn` : '';
  const KEY = '<svg class="mt-key" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="6" cy="7" rx="4.3" ry="3.6"/><ellipse cx="6" cy="17" rx="4.3" ry="3.6"/><circle cx="9.5" cy="12" r="2.6"/><rect x="10" y="10.8" width="11" height="2.4" rx="1"/><rect x="18.5" y="8.6" width="3" height="6.8" rx="1"/></svg>';
  // Giá trong shop: Xe Dây Cót Vô Hạn 1.000 cái = 35.000 Kim Cương Hồng → 1 Dây Cót = 35 KC Hồng
  const GEM_PER_KEY = 35;
  const GEM = '<svg class="mt-gem" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10l5 6-10 12L2 9z"/><path class="l" d="M2 9h20M7 3l5 18M17 3l-5 18M7 3l-1.5 6M17 3l1.5 6"/></svg>';
  const gems = keys => `${GEM}<b>${n(keys * GEM_PER_KEY)}</b>`;

  const state = { cur: 0, prog: 0, tgt: MAX, own: null };

  /* ---------- Link ---------- */
  function readHash() {
    const q = new URLSearchParams(location.hash.slice(1));
    const lv = s => { const m = /^(\d+)-(\d+)$/.exec(s || ''); if (!m) return null;
      const t = +m[1], st = +m[2]; return t >= 1 && t <= 30 && st >= 1 && st <= 10 ? idx(t, st) : null; };
    const c = lv(q.get('c')), t = lv(q.get('t'));
    if (c !== null) state.cur = c;
    if (t !== null) state.tgt = t;
    state.prog = Math.max(0, parseInt(q.get('p')) || 0);
    const o = parseInt(q.get('o')); state.own = o >= 0 ? o : null;
  }
  function writeHash() {
    const p = new URLSearchParams();
    p.set('c', `${tierOf(state.cur)}-${starOf(state.cur)}`);
    if (state.prog) p.set('p', state.prog);
    p.set('t', `${tierOf(state.tgt)}-${starOf(state.tgt)}`);
    if (state.own !== null) p.set('o', state.own);
    history.replaceState(null, '', '#' + p.toString());
  }

  /* ---------- Chọn bậc + sao ---------- */
  function renderPick(which) {
    const el = document.querySelector(`[data-pick="${which}"]`), i = state[which];
    const t = tierOf(i), s = starOf(i);
    el.innerHTML = `
      <div class="mt-tier">
        <button data-act="${which}:-" aria-label="Giảm bậc" ${t === 1 ? 'disabled' : ''}>−</button>
        <label><small>Bậc</small><select data-tier="${which}" aria-label="Bậc">
          ${Array.from({ length: 30 }, (_, k) => `<option value="${k + 1}" ${k + 1 === t ? 'selected' : ''}>${k + 1}</option>`).join('')}
        </select></label>
        <button data-act="${which}:+" aria-label="Tăng bậc" ${t === 30 ? 'disabled' : ''}>+</button>
      </div>
      <div class="mt-stars" role="group" aria-label="Sao">
        ${Array.from({ length: 10 }, (_, k) => `<button data-star="${which}:${k + 1}" class="${k < s ? 'on' : ''}" aria-label="${k + 1} sao">★</button>`).join('')}
        <b>${s} sao</b>
      </div>`;
  }
  function setLevel(which, i) {
    i = Math.max(0, Math.min(MAX, i));
    if (which === 'cur' && i !== state.cur) state.prog = 0;   // điểm Hạnh Phúc thuộc về sao cũ → bỏ
    state[which] = i;
    render();
  }

  /* ---------- Kết quả ---------- */
  function render() {
    renderPick('cur'); renderPick('tgt');
    const c = state.cur, t = state.tgt;
    const maxProg = Math.max(0, step(c) - 1);
    if (state.prog > maxProg) state.prog = maxProg;
    $('curMax').textContent = c < MAX ? `/ ${n(step(c))}` : '(đã tối đa)';
    $('prog').disabled = c === MAX;
    if (document.activeElement !== $('prog')) $('prog').value = state.prog || '';
    if (document.activeElement !== $('own')) $('own').value = state.own ?? '';

    const out = $('out');
    if (t <= c) {
      out.innerHTML = `<div class="mt-head"><span>${lvName(c)}</span></div>
        <p class="mt-warn">${c === MAX ? 'Thú cưỡi đã đạt cấp tối đa <b>Bậc 30 · 10 sao</b>.' : 'Mục tiêu cần cao hơn cấp hiện tại. Chọn lại bậc/sao ở mục 2.'}</p>`;
      renderTable(); writeHash(); return;
    }
    const need = cum(t) - cum(c) - state.prog;
    let ownHtml = '';
    if (state.own !== null) {
      const total = cum(c) + state.prog + state.own;
      let j = c; while (j < MAX && cum(j + 1) <= total) j++;
      const pct = Math.min(100, state.own / need * 100);
      const reachTxt = j === MAX ? `<b>Bậc 30 · 10 sao</b> (tối đa)`
        : `<b>${lvName(j)}</b> <small>(${n(total - cum(j))} / ${n(step(j))} điểm sang sao tiếp)</small>`;
      ownHtml = `
        <div class="mt-own ${state.own >= need ? 'ok' : ''}">
          <div class="mt-bar"><i style="width:${pct}%"></i></div>
          <p>${state.own >= need ? `✓ Đủ! Còn dư <b>${n(state.own - need)}</b> Dây Cót.` : `Còn thiếu <b>${n(need - state.own)}</b> Dây Cót <small>(đã có ${pct.toFixed(1).replace('.', ',')}%)</small>.`}</p>
          ${state.own < need ? `<p class="mt-gemline">Mua phần còn thiếu: <span>${gems(need - state.own)}</span> Kim Cương Hồng
            <small>(mua theo Xe 1.000 Dây Cót: ${n(Math.ceil((need - state.own) / 1000))} xe = ${n(Math.ceil((need - state.own) / 1000) * 1000 * GEM_PER_KEY)})</small></p>` : ''}
          <p>Dùng hết ${n(state.own)} Dây Cót đang có → lên tới ${reachTxt}</p>
        </div>`;
    }
    // Chia theo từng bậc trong khoảng
    const parts = [];
    for (let tier = tierOf(c); tier <= tierOf(t); tier++) {
      const a = Math.max(c, idx(tier, 1)), b = Math.min(t, tier === 30 ? MAX : idx(tier + 1, 1));
      const v = cum(b) - cum(a) - (a === c ? state.prog : 0);
      if (v > 0) parts.push([tier, v]);
    }
    const top = Math.max(...parts.map(p => p[1]));
    const sk = (a, b) => skill(a) === skill(b) ? `${skill(a)}%` : `${skill(a)}% <i>→</i> <b>${skill(b)}%</b>`;
    out.innerHTML = `
      <div class="mt-head"><span>${lvName(c)}</span><i>→</i><span class="to">${lvName(t)}</span></div>
      <div class="mt-need">
        <small>Dây Cót Vô Hạn cần</small>
        <div class="mt-big">${KEY}<b>${n(need)}</b></div>
        <small class="mt-short">${short(need)}</small>
        <div class="mt-gemcost"><small>Nếu mua bằng Kim Cương Hồng</small><span>${gems(need)}</span>
          <em>${short(need * GEM_PER_KEY)} · ${GEM_PER_KEY} KC Hồng / 1 Dây Cót (Xe 1.000 Dây Cót = 35.000)</em></div>
      </div>
      ${ownHtml}
      <div class="mt-gain">
        <div><small>Buff HP · ATK · DEF</small><span>${n(buff(c))}% <i>→</i> <b>${n(buff(t))}%</b></span><em>+${n(buff(t) - buff(c))}%</em></div>
        <div><small>${esc(MT_SKILL.name)} · ${esc(MT_SKILL.stat)}</small><span>${sk(c, t)}</span><em>${skill(t) > skill(c) ? `+${skill(t) - skill(c)}%` : 'không đổi'}</em></div>
      </div>
      ${parts.length > 1 ? `<div class="mt-parts"><h4>Chia theo bậc</h4>${parts.map(([tier, v]) => `
        <div class="mt-part"><span>Bậc ${tier}</span><div><i style="width:${Math.max(1.5, v / top * 100)}%"></i></div><b>${n(v)}</b></div>`).join('')}</div>` : ''}
      <button class="mt-share" id="share">🔗 Sao chép link kết quả</button>`;
    renderTable(); writeHash();
  }
  const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  /* ---------- Bảng tra 30 bậc ---------- */
  const openTiers = new Set();
  function renderTable() {
    const inRange = tier => tier >= tierOf(state.cur) && tier <= tierOf(state.tgt) && state.tgt > state.cur;
    const rows = Array.from({ length: 30 }, (_, k) => {
      const tier = k + 1, a = idx(tier, 1), b = tier === 30 ? MAX : idx(tier + 1, 1);
      const open = openTiers.has(tier);
      const stars = open ? `<div class="mt-stars-t"><div class="sh"><span>Sao</span><span>Lên sao tiếp</span><span>Buff</span><span>Tổng đã dùng</span></div>${Array.from({ length: 10 }, (_, s) => {
        const i = idx(tier, s + 1);
        return `<div class="${i >= state.cur && i < state.tgt ? 'hit' : ''}"><span>${s + 1}★</span><span>${i < MAX ? KEY + n(step(i)) : '—'}</span><span>${n(buff(i))}%</span><span>${n(cum(i))}</span></div>`;
      }).join('')}</div>` : '';
      return `<div class="mt-tr ${inRange(tier) ? 'hit' : ''} ${open ? 'open' : ''}">
        <button data-tier-row="${tier}" aria-expanded="${open}">
          <b>Bậc ${tier}</b>
          <span>${KEY}${n(cum(b) - cum(a))}</span>
          <span>${n(buff(a))}% → ${n(buff(Math.min(MAX, idx(tier, 10))))}%</span>
          <span>${skill(a)}%</span>
          <i>▾</i>
        </button>${stars}</div>`;
    });
    $('table').innerHTML = `
      <div class="mt-th"><b>Bậc</b><span>Dây Cót cả bậc</span><span>Buff HP/ATK/DEF</span><span>${esc(MT_SKILL.stat)}</span><i></i></div>
      ${rows.join('')}
      <p class="mt-foot">"Dây Cót cả bậc" = từ 1 sao của bậc đó lên 1 sao bậc kế tiếp (bậc 30: từ 1 lên 10 sao). Khi mở một bậc: cột 2 là Dây Cót để lên sao tiếp theo, cột 4 là tổng Dây Cót đã dùng tính từ Bậc 1 · 1 sao.</p>`;
  }

  /* ---------- Sự kiện ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act],[data-star],[data-q],[data-tier-row],#share');
    if (!b) return;
    if (b.id === 'share') {
      navigator.clipboard?.writeText(location.href).then(() => { b.textContent = '✓ Đã sao chép link'; setTimeout(() => (b.textContent = '🔗 Sao chép link kết quả'), 1800); });
      return;
    }
    if (b.dataset.tierRow) { const t = +b.dataset.tierRow; openTiers.has(t) ? openTiers.delete(t) : openTiers.add(t); return renderTable(); }
    if (b.dataset.act) { const [w, d] = b.dataset.act.split(':'); return setLevel(w, state[w] + (d === '+' ? 10 : -10)); }
    if (b.dataset.star) { const [w, s] = b.dataset.star.split(':'); return setLevel(w, idx(tierOf(state[w]), +s)); }
    if (b.dataset.q) {
      const c = state.cur;
      state.tgt = b.dataset.q === 'star' ? Math.min(MAX, c + 1) : b.dataset.q === 'tier' ? Math.min(MAX, idx(tierOf(c) + 1 > 30 ? 30 : tierOf(c) + 1, tierOf(c) === 30 ? 10 : 1)) : MAX;
      return render();
    }
  });
  document.addEventListener('change', e => {
    const w = e.target.dataset.tier;
    if (w) setLevel(w, idx(+e.target.value, starOf(state[w])));
  });
  $('prog').addEventListener('input', e => { state.prog = Math.max(0, parseInt(e.target.value) || 0); render(); });
  $('own').addEventListener('input', e => { const v = parseInt(e.target.value); state.own = v >= 0 ? v : null; render(); });
  $('prog').addEventListener('blur', () => { $('prog').value = state.prog || ''; });

  addEventListener('hashchange', () => { readHash(); render(); });
  readHash(); render();
})();
