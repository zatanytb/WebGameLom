/* =====================================================================
   MÁY NẤM – lịch 16 tuần, vòng chu kỳ, bộ sưu tập & ngăn chi tiết
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const SPRITE = 'img/sprite-tam.webp', SPRITE_W = 847, CELL = 46;
  const INTRO = MN_SCHEDULE.intro, CYCLE = MN_SCHEDULE.cycle, N0 = INTRO.length, NC = CYCLE.length;
  const TYPES = ['Thần khí', 'Thú cưỡi', 'Đeo Lưng', 'Võ Hồn'];
  let mark = null, sel = 0, typeFilter = 'all';

  /* ---------- Tiện ích ---------- */
  function iconStyle(it, size = 54) {
    if (it.icon) return `background-image:url('${it.icon}')`;
    const k = size / CELL, [x, y] = it.sprite;   // dự phòng: cắt từ ảnh lịch
    return `background-image:url('${SPRITE}');background-size:${SPRITE_W * k}px auto;background-position:${-x * k}px ${-y * k}px`;
  }
  const ic = (id, extra = '') => { const it = MN_ITEMS[id];
    return `<button class="mn-i ${it.rarity} ${mark === id ? 'mk' : ''}" data-item="${id}" data-name="${esc(it.name)}" style="${iconStyle(it)}" aria-label="${esc(it.name || 'Vật phẩm')}" ${extra}></button>`; };
  const weeksOf = id => ({
    intro: INTRO.map((l, i) => l.includes(id) ? i + 1 : 0).filter(Boolean),
    cycle: CYCLE.map((l, i) => l.includes(id) ? N0 + i + 1 : 0).filter(Boolean),
  });
  const ownLine = it => it.own ? it.own.map(o => `${esc(o.stat)} <i>${esc(o.to)}</i>`).join(' · ')
    : it.choices ? `Chọn 1 trong ${it.choices.length} Võ Hồn` : '';
  const typeOf = it => it.type || 'Khác';
  const lead = ids => ids.find(id => MN_ITEMS[id].rarity === 'pink') || ids[0];
  function currentWeek() {
    if (!MN_CONFIG.startDate) return null;
    const w = Math.floor((Date.now() - new Date(MN_CONFIG.startDate + 'T00:00:00')) / (7 * 864e5)) + 1;
    return w >= 1 ? w : null;
  }
  const NOW = currentWeek();
  const nowCycleIdx = NOW && NOW > N0 ? (NOW - N0 - 1) % NC : -1;
  if (nowCycleIdx >= 0) sel = nowCycleIdx;

  /* ---------- Số liệu đầu trang ---------- */
  $('stats').innerHTML = [[N0, 'tuần khởi đầu'], [NC, 'tuần mỗi chu kỳ'], [Object.keys(MN_ITEMS).length, 'vật phẩm']]
    .map(([n, t]) => `<div class="mn-stat"><b>${n}</b><span>${t}</span></div>`).join('');

  /* ---------- 01 · 16 tuần ---------- */
  function renderIntro() {
    $('intro').innerHTML = INTRO.map((ids, i) => {
      const n = i + 1, solo = ids.length === 1, it = MN_ITEMS[ids[0]];
      const st = mark ? (ids.includes(mark) ? 'hit' : 'dim') : '';
      return `<article class="mn-wk ${solo ? 'solo ' + it.rarity : ''} ${st}">
        <header><span class="mn-wk-l">Tuần</span><span class="mn-wk-n">${pad(n)}</span></header>
        ${solo
          ? `<div class="mn-wk-solo">${ic(ids[0])}<div><b>${esc(it.name)}</b><small>${esc(typeOf(it))}</small></div></div>`
          : `<div class="mn-wk-set">${ids.map(id => ic(id)).join('')}</div><footer>${ids.length} vật phẩm</footer>`}
        ${NOW === n ? '<span class="mn-now">Tuần này</span>' : ''}
      </article>`;
    }).join('');
  }

  /* ---------- 02 · Vòng chu kỳ ---------- */
  function renderRing() {
    const ring = $('ring');
    ring.style.setProperty('--sa', `${sel * 360 / NC}deg`);
    ring.innerHTML = CYCLE.map((ids, i) => {
      const st = mark ? (ids.includes(mark) ? 'hit' : 'dim') : '';
      return `<button class="mn-node ${i === sel ? 'on' : ''} ${st}" style="--a:${i * 360 / NC - 90}deg" data-node="${i}" aria-label="Tuần ${N0 + i + 1}">
        <span class="mn-node-in" style="${iconStyle(MN_ITEMS[lead(ids)], 58)}"></span><b>${N0 + i + 1}</b></button>`;
    }).join('') + `<div class="mn-ring-c"><div><small>Tuần</small><b>${N0 + sel + 1}</b><span>${esc(MN_CONFIG.cycleTitle)}</span></div></div>`;
  }
  function renderDetail() {
    const ids = CYCLE[sel], w = N0 + sel + 1;
    $('detail').innerHTML = `
      <div class="mn-det-h"><b>Tuần ${w}</b>
        <div class="mn-det-nav"><button data-step="-1" aria-label="Tuần trước">‹</button><button data-step="1" aria-label="Tuần sau">›</button></div></div>
      <p class="mn-det-sub">Lặp lại vào tuần <b>${w + NC}</b>, <b>${w + 2 * NC}</b>, <b>${w + 3 * NC}</b>… ${nowCycleIdx === sel ? ' · <b>Tuần này</b>' : ''}</p>
      <div class="mn-det-list">${ids.map(id => { const it = MN_ITEMS[id];
        return `<button class="mn-row" data-open="${id}"><span class="mn-i ${it.rarity}" style="${iconStyle(it)}"></span>
          <span class="mn-row-t"><b>${esc(it.name)}</b><small>${esc(typeOf(it))} · ${ownLine(it)}</small></span><span class="mn-row-go">→</span></button>`; }).join('')}</div>`;
  }
  const renderCycle = () => { renderRing(); renderDetail(); };

  /* ---------- 03 · Bộ sưu tập ---------- */
  const ALL = Object.keys(MN_ITEMS).sort((a, b) =>
    TYPES.indexOf(typeOf(MN_ITEMS[a])) - TYPES.indexOf(typeOf(MN_ITEMS[b])) || (MN_ITEMS[a].rarity === 'pink' ? -1 : 1) - (MN_ITEMS[b].rarity === 'pink' ? -1 : 1));
  function renderTypes() {
    const cnt = t => ALL.filter(id => typeOf(MN_ITEMS[id]) === t).length;
    $('types').innerHTML = `<button data-type="all" class="${typeFilter === 'all' ? 'on' : ''}">Tất cả<span>${ALL.length}</span></button>` +
      TYPES.filter(cnt).map(t => `<button data-type="${t}" class="${typeFilter === t ? 'on' : ''}">${t}<span>${cnt(t)}</span></button>`).join('');
  }
  function renderGallery() {
    $('gallery').innerHTML = ALL.filter(id => typeFilter === 'all' || typeOf(MN_ITEMS[id]) === typeFilter).map(id => {
      const it = MN_ITEMS[id], w = weeksOf(id), n = w.intro.length + w.cycle.length;
      return `<button class="mn-card ${it.rarity} ${mark === id ? 'marked' : ''}" data-open="${id}">
        <span class="mn-i ${it.rarity}" style="${iconStyle(it)}"></span>
        <span class="mn-card-t"><small>${esc(typeOf(it))}</small><b>${esc(it.name)}</b><em>${ownLine(it)}</em><em>Xuất hiện ${n} lần trên lịch</em></span>
      </button>`;
    }).join('');
  }

  /* ---------- Ngăn chi tiết ---------- */
  const drawer = $('drawer'), dr = $('dr');
  let lastFocus = null;
  function openDrawer(id) {
    const it = MN_ITEMS[id], w = weeksOf(id), type = typeOf(it);
    const ownLabel = type === 'Đeo Lưng' ? type : type.toLowerCase();
    dr.innerHTML = `
      <div class="mn-dr-top"><button class="mn-dr-x" data-close aria-label="Đóng">✕</button></div>
      ${it.scene ? `<div class="mn-dr-hero"><img src="${it.scene}" alt="${esc(it.name)}"></div>`
                 : `<div class="mn-dr-hero gen"><span class="mn-i ${it.rarity}" style="${iconStyle(it, 120)}"></span></div>`}
      <div class="mn-dr-tags"><span class="mn-tag ${it.rarity}">${esc(type)}</span>${it.chip ? `<span class="mn-tag">${esc(it.chip)}</span>` : ''}</div>
      <h3>${esc(it.name)}</h3>
      ${it.skill ? `<div class="mn-blk"><h4>${type === 'Thú cưỡi' ? 'Kỹ năng thú cưỡi thêm' : 'Trang bị thêm kỹ năng'}</h4>
        <div class="mn-skill">${it.skillIcon ? `<img src="${it.skillIcon}" alt="">` : ''}<div><b>${esc(it.skill.name)}</b><p>${esc(it.skill.desc)}</p></div></div></div>` : ''}
      ${it.own ? `<div class="mn-blk"><h4>Hiệu ứng sở hữu ${esc(ownLabel)}</h4>
        ${it.own.map(o => `<div class="mn-own"><span>${esc(o.stat)}</span><s>${esc(o.from)}</s><i>→</i><b>${esc(o.to)}</b></div>`).join('')}</div>` : ''}
      ${it.choices ? `<div class="mn-blk"><h4>Tự chọn 1 trong ${it.choices.length}</h4><p>${esc(it.desc || '')}</p>
        <div class="mn-choices">${it.choices.map(c => `<span>${esc(c)}</span>`).join('')}</div></div>` : ''}
      <div class="mn-blk"><h4>Lịch xuất hiện</h4><div class="mn-wl">
        ${w.intro.length ? `<div><small>16 tuần khởi đầu</small>${w.intro.map(n => `<em>${pad(n)}</em>`).join('')}</div>` : ''}
        ${w.cycle.length ? `<div><small>Chu kỳ lặp (cứ ${NC} tuần lại có)</small>${w.cycle.map(n => `<em class="c">${n}</em>`).join('')}</div>` : ''}
      </div></div>
      <button class="mn-dr-cta ${mark === id ? 'off' : ''}" data-mark="${id}">${mark === id ? 'Bỏ đánh dấu trên lịch' : '✦ Đánh dấu các tuần có vật phẩm này'}</button>`;
    lastFocus = document.activeElement;
    drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    dr.scrollTop = 0; dr.querySelector('.mn-dr-x').focus({ preventScroll: true });
  }
  function closeDrawer() {
    if (!drawer.classList.contains('open')) return;
    drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  /* ---------- Đánh dấu vật phẩm trên lịch ---------- */
  function setMark(id) {
    mark = id;
    renderIntro(); renderCycle(); renderGallery();
    const bar = $('mark');
    if (!id) { bar.hidden = true; return; }
    const it = MN_ITEMS[id], w = weeksOf(id);
    bar.innerHTML = `<span class="mn-i ${it.rarity}" style="${iconStyle(it)}"></span>
      <p><b>${esc(it.name)}</b> · ${w.intro.length + w.cycle.length} tuần được đánh dấu</p><button class="x" data-unmark>Bỏ ✕</button>`;
    bar.hidden = false;
    // chuyển vòng chu kỳ tới tuần đầu tiên có vật phẩm
    const first = CYCLE.findIndex(l => l.includes(id));
    if (first >= 0) { sel = first; renderCycle(); }
  }

  /* ---------- Sự kiện ---------- */
  document.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-close]')) return closeDrawer();
    const m = t.closest('[data-mark]');
    if (m) { const id = m.dataset.mark; closeDrawer(); setMark(mark === id ? null : id);
      if (mark) setTimeout(() => $('khoi-dau').scrollIntoView({ behavior: 'smooth' }), 120); return; }
    if (t.closest('[data-unmark]')) return setMark(null);
    const node = t.closest('[data-node]');
    if (node) { sel = +node.dataset.node; return renderCycle(); }
    const step = t.closest('[data-step]');
    if (step) { sel = (sel + +step.dataset.step + NC) % NC; return renderCycle(); }
    const ty = t.closest('[data-type]');
    if (ty) { typeFilter = ty.dataset.type; renderTypes(); return renderGallery(); }
    const open = t.closest('[data-open],[data-item]');
    if (open && !t.closest('.mn-dr')) openDrawer(open.dataset.open || open.dataset.item);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeDrawer();
    if (drawer.classList.contains('open')) return;
    const inRing = document.activeElement?.closest?.('#chu-ky');
    if (inRing && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { sel = (sel + (e.key === 'ArrowRight' ? 1 : -1) + NC) % NC; renderCycle(); }
  });

  // Hiện dần từng phần khi cuộn tới
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .08 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  renderIntro(); renderCycle(); renderTypes(); renderGallery();
  // Tải sẵn ảnh lớn để mở ngăn chi tiết là hiện ngay
  window.addEventListener('load', () => Object.values(MN_ITEMS).forEach(it => { if (it.scene) new Image().src = it.scene; }));
})();
