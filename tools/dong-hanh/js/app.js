/* =====================================================================
   Đồng Hành – xếp đội hình 6 ô (3 phương án) + hiệu ứng ra trận
   Dữ liệu: js/data.js (DH_PETS). Link: #p=1&a=2906.2905.0.0.0.0&b=…&c=…&x=1
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const Q = { 1: ['Thường', '#9a9a9a'], 2: ['Ưu', '#3f9a6e'], 3: ['Tinh Xảo', '#5a83c8'], 4: ['Hiếm Có', '#a965d8'],
              5: ['Trác Việt', '#c9a63a'], 6: ['Sử Thi', '#e8792b'], 7: ['Huyền Thoại', '#e2484c'], 8: ['Bất Diệt', '#ef6b8d'] };
  const BY = Object.fromEntries(DH_PETS.map(p => [p.id, p]));
  const SLOTS = 6, PLANS = 3, KEY = 'zatan-dong-hanh-v1';
  const dmy = d => d ? d.split('-').reverse().join('/') : '';
  const img = p => `img/${p.id}.webp`;
  const cap = s => String(s).replace(/(^|\s)\p{Ll}/gu, m => m.toUpperCase());

  /* ---------- 2 kỹ năng kết hợp của Linh Tôn (DH_COMBO) ----------
     pos: theo chủng tộc của Đồng Hành ô 1 và ô 2 (mỗi hiệu ứng chỉ nhận 1 lần)
     num: theo số Đồng Hành ra trận thuộc cùng nhóm chủng tộc (lấy mốc lớn nhất ≤ số đó) */
  const CB = Object.fromEntries(DH_COMBO.map(c => [c.id, c]));
  const CB_LABEL = { pos: 'Theo 2 Đồng Hành đầu', num: 'Theo số Đồng Hành cùng nhóm' };
  const CB_COLOR = { pos: '#a965d8', num: '#c9a63a' };
  const groupOf = (c, r) => { const i = c.g.findIndex(g => g.r.includes(r)); return i < 0 ? c.g.length - 1 : i; };
  function comboFx(c, t) {
    const out = [];
    if (c.k === 'pos') {
      t.slice(0, 2).forEach((id, i) => {
        if (!id) return;
        const gi = groupOf(c, BY[id].r), s = c.g[gi].s.find(s => s[0] === i + 1);
        if (!s) return;
        const o = out.find(o => o.name === s[1]);
        o ? o.who.push(id) : out.push({ gi, name: s[1], lines: s[2], who: [id] });
      });
    } else {
      const cnt = c.g.map(() => []);
      t.forEach(id => id && cnt[groupOf(c, BY[id].r)].push(id));
      cnt.forEach((who, gi) => {
        const s = c.g[gi].s.filter(s => s[0] <= who.length).pop();
        if (s) out.push({ gi, k: who.length, name: s[1], lines: s[2], who });
      });
    }
    return out;
  }

  /* ---------- Trạng thái ---------- */
  let S = { plan: 0, boost: false, plans: Array.from({ length: PLANS }, () => Array(SLOTS).fill(0)) };
  let active = 0;                                   // ô đang chọn để thêm
  const F = { q: '', qual: 0, type: '' };
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.plans) S = { ...S, ...v }; } catch (e) {}
  const clean = a => Array.from({ length: SLOTS }, (_, i) => BY[a?.[i]] ? a[i] : 0);
  S.plans = Array.from({ length: PLANS }, (_, k) => clean(S.plans[k]));

  function readHash() {
    const h = new URLSearchParams(location.hash.slice(1));
    if (![...h.keys()].length) return;
    ['a', 'b', 'c'].forEach((k, j) => { if (h.has(k)) S.plans[j] = clean(h.get(k).split('.').map(Number)); });
    const p = +h.get('p'); if (p >= 1 && p <= PLANS) S.plan = p - 1;
    S.boost = h.get('x') === '1';
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    const h = new URLSearchParams();
    h.set('p', S.plan + 1);
    ['a', 'b', 'c'].forEach((k, j) => { if (S.plans[j].some(Boolean)) h.set(k, S.plans[j].join('.')); });
    if (S.boost) h.set('x', 1);
    history.replaceState(null, '', `#${h}`);
  }
  const team = () => S.plans[S.plan];
  const firstEmpty = () => { const i = team().indexOf(0); return i < 0 ? -1 : i; };

  // Cùng chủng tộc: chỉ con phẩm chất cao nhất được tính (bằng nhau → con đứng trước)
  function raceWinners(t) {
    const best = {};
    t.forEach((id, i) => { if (!id) return; const p = BY[id], b = best[p.r];
      if (b === undefined || p.q > BY[t[b]].q) best[p.r] = i; });
    return best;
  }

  /* ---------- Đội hình ---------- */
  function renderTeam() {
    $('plans').innerHTML = S.plans.map((t, k) => `<button role="tab" data-plan="${k}" class="${k === S.plan ? 'on' : ''}" aria-selected="${k === S.plan}">
      Phương án ${k + 1}<small>${t.filter(Boolean).length}/${SLOTS}</small></button>`).join('');
    $('boost').checked = S.boost;
    const t = team(), best = raceWinners(t);
    if (active >= SLOTS || (t[active] && firstEmpty() >= 0)) active = Math.max(0, firstEmpty());
    $('slots').innerHTML = t.map((id, i) => {
      const p = BY[id], dup = p && best[p.r] !== i;
      return `<button class="dh-slot ${p ? 'full' : 'empty'} ${!p && i === active ? 'act' : ''} ${dup ? 'dup' : ''}" data-slot="${i}"
          style="--qc:${p ? Q[p.q][1] : 'transparent'}" aria-label="${p ? `Ô ${i + 1}: ${esc(p.n)} – bấm để bỏ ra` : `Ô ${i + 1} trống`}">
        ${p ? `<img src="${img(p)}" alt=""><b>${esc(p.n)}</b><i class="x" aria-hidden="true">−</i>${dup ? '<em>Trùng chủng tộc</em>' : ''}`
            : `<span class="plus">+</span><b>Ô ${i + 1}</b>`}
        ${i === SLOTS - 1 ? '<small class="six">Ngự Hồn Sư</small>' : ''}
      </button>`;
    }).join('');
    const cb = $('combo');
    cb.hidden = !S.boost;
    if (S.boost) cb.innerHTML = '<h3>Kỹ năng kết hợp Linh Tôn <small>· bấm vào ô để xem hiệu ứng cụ thể</small></h3><div class="dh-cbs">'
      + DH_COMBO.map(c => {
        const fx = comboFx(c, t);
        return `<button class="dh-cb ${fx.length ? 'on' : ''}" data-info="c${c.id}" style="--qc:${CB_COLOR[c.k]}">
          <img src="img/skill-${c.id}.webp" alt="">
          <span><small>${CB_LABEL[c.k]}</small><b>${esc(c.n)}</b>
            <i>${fx.length ? fx.map(f => `✓ ${esc(f.name)}`).join('<br>') : 'Chưa kích hoạt'}</i></span>
        </button>`;
      }).join('') + '</div>';
    const n = t.filter(Boolean).length;
    $('hint').innerHTML = n === SLOTS ? 'Đội hình đã đủ 6 ô. Bấm vào một Đồng Hành trong đội để bỏ ra.'
      : `Bấm vào Đồng Hành bên dưới để thêm vào <b>ô ${active + 1}</b> (hoặc bấm một ô trống để chọn ô). Ô 6 chỉ mở cho nghề Ngự Hồn Sư (Thú Vương / Linh Tôn).`;

    const rows = t.map((id, i) => [id, i]).filter(([id]) => id);
    if (!rows.length) { $('fx').innerHTML = '<p class="dh-empty">Chưa có Đồng Hành nào trong phương án này.</p>'; return; }
    $('fx').innerHTML = `<h3>Hiệu ứng ra trận${S.boost ? ' <small>· đã cộng Vạn Linh Cùng Múa +20%</small>' : ''}</h3>` + rows.map(([id, i]) => {
      const p = BY[id], dup = best[p.r] !== i, w = BY[t[best[p.r]]];
      return `<div class="dh-fxrow ${dup ? 'dup' : ''}" style="--qc:${Q[p.q][1]}">
        <img src="${img(p)}" alt="">
        <div><b>${esc(p.n)}</b><span class="race">${esc(p.rn)}</span>
          <p>${esc(S.boost ? p.e2 : p.e)}</p>
          ${dup ? `<em>⚠️ Trùng chủng tộc ${esc(p.rn)} với <b>${esc(w.n)}</b> – hiệu ứng không cộng dồn, chỉ tính con phẩm chất cao nhất.</em>` : ''}</div>
      </div>`;
    }).join('');
  }

  /* ---------- Danh sách ---------- */
  function buildFilters() {
    $('fq').innerHTML = [[0, 'Tất cả']].concat([8, 7, 6, 5, 4, 3, 2, 1].map(q => [q, Q[q][0]]))
      .map(([q, name]) => `<button data-fq="${q}" style="--qc:${q ? Q[q][1] : '#8f9bc7'}">${name}</button>`).join('');
    $('ft').innerHTML = [['', 'Mọi loại'], ['w', 'Vòng quay'], ['lim', 'Giới hạn']]
      .map(([k, name]) => `<button data-ft="${k}">${name}</button>`).join('');
  }
  function renderGrid() {
    document.querySelectorAll('[data-fq]').forEach(b => b.classList.toggle('on', +b.dataset.fq === F.qual));
    document.querySelectorAll('[data-ft]').forEach(b => b.classList.toggle('on', b.dataset.ft === F.type));
    const words = fold(F.q).split(/\s+/).filter(Boolean), t = team();
    const races = new Set(t.filter(Boolean).map(id => BY[id].r));
    const list = DH_PETS.filter(p => (!F.qual || p.q === F.qual) && (!F.type || (F.type === 'w' ? p.w : p.lim))
      && words.every(w => fold(`${p.n} ${p.rn} ${p.e}`).includes(w)));
    $('count').textContent = `${list.length} Đồng Hành`;
    // như trong game: chỉ icon, bậc thấp ở trên – bậc cao dưới cùng; bấm icon để xem thông tin, nút +/− để thêm/bỏ
    list.sort((a, b) => a.q - b.q || a.lim - b.lim || a.id - b.id);
    $('grid').innerHTML = list.length ? list.map(p => {
      const inTeam = t.includes(p.id), clash = !inTeam && races.has(p.r);
      return `<div class="dh-tile ${inTeam ? 'in' : ''} ${clash ? 'clash' : ''}" style="--qc:${Q[p.q][1]}">
        <button class="pic" data-info="${p.id}" title="${esc(p.n)}" aria-label="Xem ${esc(p.n)}"><img src="${img(p)}" alt="${esc(p.n)}" loading="lazy"></button>
        <button class="pm" data-pet="${p.id}" aria-label="${inTeam ? 'Bỏ' : 'Thêm'} ${esc(p.n)}">${inTeam ? '−' : '+'}</button>
        ${inTeam ? '<span class="eq">Đã trang bị</span>' : ''}
      </div>`;
    }).join('') : '<p class="dh-empty">Không tìm thấy Đồng Hành phù hợp.</p>';
    renderInfo();
  }
  // Bảng thông tin khi bấm vào icon
  let infoId = 0;
  function renderInfo() {
    const box = $('info'), c = CB[String(infoId).slice(1)], p = c ? null : BY[infoId];
    box.hidden = !p && !c;
    document.body.classList.toggle('dh-lock', !box.hidden);
    if (c) return renderCombo(box, c);
    if (!p) return;
    const t = team(), inTeam = t.includes(p.id), other = t.find(id => id && id !== p.id && BY[id].r === p.r);
    box.innerHTML = `<div class="dh-pop" role="dialog" aria-modal="true" aria-label="${esc(p.n)}" style="--qc:${Q[p.q][1]}">
      <button class="close" data-close aria-label="Đóng">×</button>
      <div class="head"><img src="${img(p)}" alt="">
        <div><b>${esc(p.n)}</b>
          <div class="tags"><span class="ql">${Q[p.q][0]}</span><span class="race">${esc(p.rn)}</span>
            ${p.lim ? `<span class="lim">Giới hạn${p.d ? ` · ra mắt ${dmy(p.d)}` : ''}</span>` : p.w ? '<span class="wh">Có trong vòng quay</span>' : ''}</div></div></div>
      <h4>Hiệu ứng ra trận</h4>
      <p class="fx ${S.boost ? '' : 'on'}">${esc(p.e)}</p>
      <h4>Linh Tôn · Vạn Linh Cùng Múa (+20%)</h4>
      <p class="fx ${S.boost ? 'on' : ''}">${esc(p.e2)}</p>
      ${other ? `<p class="warn">⚠️ Đội hình đã có <b>${esc(BY[other].n)}</b> cùng chủng tộc ${esc(p.rn)} – hiệu ứng không cộng dồn, chỉ tính con phẩm chất cao nhất.</p>` : ''}
      <button class="act ${inTeam ? 'out' : ''}" data-pet="${p.id}">${inTeam ? '− Bỏ khỏi phương án ' : '+ Thêm vào phương án '}${S.plan + 1}</button>
    </div>`;
  }
  // Bảng hiệu ứng kết hợp
  function renderCombo(box, c) {
    const t = team(), fx = comboFx(c, t), on = new Map(fx.map(f => [f.gi, f]));
    const have = new Set((c.k === 'pos' ? t.slice(0, 2) : t).filter(Boolean).map(id => BY[id].r));
    const none = c.k === 'pos' ? 'Ô 1 và ô 2 của phương án này chưa có Đồng Hành.' : 'Chưa có nhóm chủng tộc nào đủ 2 Đồng Hành ra trận.';
    const groups = c.g.map((g, gi) => {
      const f = on.get(gi);
      let body;
      if (c.k === 'pos') body = `<p>${g.s[0][2].map(esc).join('<br>')}</p>`;
      else {
        const runs = [], max = g.s[g.s.length - 1][0];
        g.s.forEach(s => { const r = runs[runs.length - 1];
          if (r && r.lines.join() === s[2].join()) r.to = s[0]; else runs.push({ from: s[0], to: s[0], lines: s[2] }); });
        body = runs.map(r => `<p class="${f && f.k >= r.from && f.k <= r.to ? 'hit' : ''}"><em>${r.to === max ? `Từ ${r.from}` : r.from === r.to ? r.from : `${r.from}–${r.to}`} Đồng Hành:</em> ${r.lines.map(esc).join('<br>')}</p>`).join('');
      }
      const races = g.r.length ? g.r.map((r, i) => `<span class="${have.has(r) ? 'have' : ''}">${esc(cap(g.rn[i]))}</span>`).join('')
        : `<span>${c.k === 'pos' ? 'Không thuộc chủng tộc nào ở trên' : 'Đồng Hành không thuộc nhóm nào ở trên'}</span>`;
      return `<div class="cfx ${f ? 'on' : ''}"><b>${f ? '✓ ' : ''}${esc(g.s[0][1])}</b><div class="races">${races}</div>${body}</div>`;
    }).join('');
    box.innerHTML = `<div class="dh-pop dh-cpop" role="dialog" aria-modal="true" aria-label="${esc(c.n)}" style="--qc:${CB_COLOR[c.k]}">
      <button class="close" data-close aria-label="Đóng">×</button>
      <div class="head"><img src="img/skill-${c.id}.webp" alt=""><div><small>${CB_LABEL[c.k]}</small><b>${esc(c.n)}</b></div></div>
      <p class="desc">${esc(c.d)}${c.k === 'num' ? '. Đếm tất cả Đồng Hành đang ra trận trong 6 ô.' : ''}</p>
      <h4>Đang kích hoạt · Phương án ${S.plan + 1}</h4>
      ${fx.length ? fx.map(f => `<div class="cfx on"><b>✓ ${esc(f.name)}</b><p>${f.lines.map(esc).join('<br>')}</p>
        <small>Nhờ ${f.who.map(id => esc(BY[id].n)).join(', ')}</small></div>`).join('') : `<p class="fx">${none}</p>`}
      <h4>Tất cả hiệu ứng kết hợp</h4>${groups}
    </div>`;
  }
  const render = () => { renderTeam(); renderGrid(); save(); };

  /* ---------- Sự kiện ---------- */
  document.addEventListener('click', e => {
    if (e.target.id === 'info' || e.target.closest('[data-close]')) { infoId = 0; return renderInfo(); }
    const b = e.target.closest('[data-plan],[data-slot],[data-pet],[data-info],[data-fq],[data-ft],#share,#clear');
    if (!b) return;
    if (b.dataset.info) { infoId = b.dataset.info; return renderInfo(); }
    const t = team();
    if (b.dataset.plan) { S.plan = +b.dataset.plan; active = Math.max(0, firstEmpty()); return render(); }
    if (b.dataset.slot) { const i = +b.dataset.slot; if (t[i]) { t[i] = 0; active = i; } else active = i; return render(); }
    if (b.dataset.pet) {
      const id = +b.dataset.pet, at = t.indexOf(id);
      if (at >= 0) { t[at] = 0; active = at; }
      else {
        let i = t[active] ? firstEmpty() : active;
        if (i < 0) { $('hint').innerHTML = '⚠️ Đội hình đã đủ 6 ô – bấm vào một Đồng Hành trong đội để bỏ ra trước.'; return; }
        t[i] = id; active = Math.max(0, firstEmpty());
      }
      return render();
    }
    if (b.dataset.fq !== undefined) { F.qual = +b.dataset.fq; return renderGrid(); }
    if (b.dataset.ft !== undefined) { F.type = b.dataset.ft; return renderGrid(); }
    if (b.id === 'clear') { S.plans[S.plan] = Array(SLOTS).fill(0); active = 0; return render(); }
    if (b.id === 'share') {
      navigator.clipboard?.writeText(location.href).then(() => { b.textContent = '✓ Đã sao chép link'; setTimeout(() => (b.textContent = '🔗 Sao chép link đội hình'), 1800); });
    }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && infoId) { infoId = 0; renderInfo(); } });
  $('boost').addEventListener('change', e => { S.boost = e.target.checked; render(); });
  $('q').addEventListener('input', e => { F.q = e.target.value; renderGrid(); });
  addEventListener('hashchange', () => { readHash(); render(); });

  readHash(); buildFilters(); active = Math.max(0, firstEmpty()); render();
})();
