/* =====================================================================
   Tính Toán Tăng Cấp – Thú Cưỡi (Dây Cót Vô Hạn), Thần Khí (Búa Thần Uy), Đeo Lưng (Xu Lông Vũ)
   Dữ liệu: js/data.js (TC_MOUNT, TC_ART, TC_FEATHER). Mỗi cấp i (0-based): [tổng vật phẩm để tới cấp này, Buff %, kỹ năng %]
   Trạng thái nằm trên link: #thu-cuoi&c=7-7&p=13852&t=30-10&o=26093 · #than-khi&c=59&t=61 · #deo-lung&a=62&h=96&d=61&t=100
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const nf = new Intl.NumberFormat('vi-VN');
  const n = v => nf.format(v);
  const short = v => v >= 1e6 ? `≈ ${(v / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} triệu`
                   : v >= 1e4 ? `≈ ${(v / 1e3).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} nghìn` : '';
  const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const pctTxt = v => v.toFixed(1).replace('.', ',');
  const toInt = v => { const x = parseInt(v); return Number.isFinite(x) ? x : null; };

  /* ---------- Icon vật phẩm (vẽ tay) ---------- */
  const ICON = {
    key: '<svg class="tc-ic key" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="6" cy="7" rx="4.3" ry="3.6"/><ellipse cx="6" cy="17" rx="4.3" ry="3.6"/><circle cx="9.5" cy="12" r="2.6"/><rect x="10" y="10.8" width="11" height="2.4" rx="1"/><rect x="18.5" y="8.6" width="3" height="6.8" rx="1"/></svg>',
    ham: '<svg class="tc-ic ham" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3.5" width="12" height="7" rx="1.6" transform="rotate(-35 9 7)"/><rect x="10.3" y="9" width="2.6" height="13" rx="1.2" transform="rotate(-35 11.6 15.5)" class="h"/></svg>',
    coin: '<svg class="tc-ic coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="6.6" class="r"/><path class="f" d="M15.5 6.5c-4 .6-6.6 3.8-7 8.6l-1 2.4 1.6-1.6c4.4-.3 6.4-4.4 6.4-9.4z"/></svg>',
    gem: '<svg class="tc-ic gem" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10l5 6-10 12L2 9z"/><path class="l" d="M2 9h20M7 3l5 18M17 3l-5 18M7 3l-1.5 6M17 3l1.5 6"/></svg>',
  };

  /* ---------- Cấu hình 3 loại ---------- */
  const level = lv => ({ max: lv.length - 1, cum: i => lv[i][0], buff: i => lv[i][1], skill: i => lv[i][2],
                         step(i) { return i < this.max ? lv[i + 1][0] - lv[i][0] : 0; } });
  const MOUNT = level(TC_MOUNT), ART = level(TC_ART), FEATHER = level(TC_FEATHER);
  const tierOf = i => Math.floor(i / 10) + 1, starOf = i => i % 10 + 1;
  const TABS = {
    'thu-cuoi': {
      name: 'Thú Cưỡi', emoji: '🐎', tr: MOUNT, icon: ICON.key, item: 'Dây Cót', itemFull: 'Dây Cót Vô Hạn',
      gem: 35,              // shop: Xe 1.000 Dây Cót Vô Hạn = 35.000 Kim Cương Hồng
      intro: 'Nhập bậc, sao hiện tại và mục tiêu để biết cần bao nhiêu <b>Dây Cót Vô Hạn</b> (30 bậc × 10 sao) và bao nhiêu Kim Cương Hồng nếu phải mua.',
      skill: TC_SKILL.mount, picker: 'tierstar',
      label: i => `Bậc ${tierOf(i)} · ${starOf(i)} sao`, sub: i => `${starOf(i)}★`, group: g => `Bậc ${g + 1}`, groupCol: 'Bậc',
      fmt: i => `${tierOf(i)}-${starOf(i)}`,
      parse: s => { const m = /^(\d+)-(\d+)$/.exec(s || ''); if (!m) return null; const t = +m[1], st = +m[2];
        return t >= 1 && t <= 30 && st >= 1 && st <= 10 ? (t - 1) * 10 + st - 1 : null; },
      progLabel: 'Điểm Hạnh Phúc đang có', progHint: 'Số bên trái trên thanh "Điểm Hạnh Phúc" trong game (để trống nếu chưa có).',
      ownEx: 26093, stepTxt: 'điểm sang sao tiếp',
      quick: [['+1 sao', c => c + 1], ['Bậc tiếp theo', c => tierOf(c) < 30 ? tierOf(c) * 10 : 299], ['Tối đa 30★10', () => 299]],
      foot: '"Cả bậc" = từ 1 sao của bậc đó lên 1 sao bậc kế tiếp (bậc 30: từ 1 lên 10 sao).',
    },
    'than-khi': {
      name: 'Thần Khí', emoji: '🔨', tr: ART, icon: ICON.ham, item: 'Búa', itemFull: 'Búa Thần Uy',
      intro: 'Nhập cấp hiện tại và cấp mục tiêu để biết cần bao nhiêu <b>Búa Thần Uy</b> (Lv.1 – 300).',
      skill: TC_SKILL.art, picker: 'level',
      label: i => `Lv.${i + 1}`, sub: i => `${i + 1}`, group: g => `Lv.${g * 10 + 1}–${Math.min(ART.max + 1, g * 10 + 10)}`, groupCol: 'Cấp',
      fmt: i => `${i + 1}`, parse: s => { const v = toInt(s); return v >= 1 && v <= ART.max + 1 ? v - 1 : null; },
      progLabel: 'Tiến độ đang có', progHint: 'Số bên trái trên thanh tiến độ dưới bảng Buff trong game (để trống nếu là 0).',
      ownEx: 37521, stepTxt: 'sang cấp tiếp',
      quick: [['+1 cấp', c => c + 1], ['+10 cấp', c => c + 10],
              ['Mốc kỹ năng tiếp', c => { for (let i = c + 1; i <= ART.max; i++) if (ART.skill(i) !== ART.skill(i - 1)) return i; return ART.max; }],
              ['Tối đa Lv.300', () => ART.max]],
      foot: '"Cả nhóm" = từ cấp đầu nhóm lên cấp đầu nhóm kế tiếp (nhóm cuối: lên Lv.300).',
    },
    'deo-lung': {
      name: 'Đeo Lưng', emoji: '🪶', tr: FEATHER, icon: ICON.coin, item: 'Xu', itemFull: 'Xu Lông Vũ',
      intro: 'Mỗi lông vũ <b>ATK · HP · DEF</b> nâng riêng (Lv.1 – 250) bằng <b>Xu Lông Vũ</b>. Nhập cấp từng lông vũ để biết tổng Xu cần.',
      picker: 'feather', group: g => `Lv.${g * 10 + 1}–${Math.min(FEATHER.max + 1, g * 10 + 10)}`, groupCol: 'Cấp', sub: i => `${i + 1}`,
      ownEx: 640,
      foot: '3 lông vũ dùng chung một bảng chi phí. "Cả nhóm" = từ cấp đầu nhóm lên cấp đầu nhóm kế tiếp (nhóm cuối: lên Lv.250).',
    },
  };
  const FEATHERS = [['a', 'ATK', '#ff7a5c'], ['h', 'HP', '#3ddc84'], ['d', 'DEF', '#5cc8ff']];

  // Trạng thái riêng từng tab (đổi tab không mất số đã nhập)
  const S = {
    'thu-cuoi': { cur: 0, prog: 0, tgt: MOUNT.max, own: null },
    'than-khi': { cur: 0, prog: 0, tgt: ART.max, own: null },
    'deo-lung': { f: FEATHERS.map(() => ({ cur: 0, prog: 0, tgt: FEATHER.max })), own: null },
  };
  let tab = 'thu-cuoi';
  const open = {};                              // nhóm đang mở trong bảng tra, theo tab

  /* ---------- Link ---------- */
  function readHash() {
    const [t, ...rest] = location.hash.slice(1).split('&');
    if (TABS[t]) tab = t;
    const q = new URLSearchParams(rest.join('&')), cfg = TABS[tab], st = S[tab];
    const o = toInt(q.get('o')); st.own = o >= 0 ? o : null;
    if (cfg.picker === 'feather') {
      const tg = toInt(q.get('t'));
      FEATHERS.forEach(([k], j) => {
        const [c, p, t2] = (q.get(k) || '').split('.').map(toInt), f = st.f[j];
        if (c >= 1) f.cur = Math.min(FEATHER.max, c - 1);
        f.prog = p > 0 ? p : 0;
        const tt = t2 >= 1 ? t2 : tg >= 1 ? tg : null;
        if (tt) f.tgt = Math.min(FEATHER.max, tt - 1);
      });
      return;
    }
    const c = cfg.parse(q.get('c')), t2 = cfg.parse(q.get('t'));
    if (c !== null) st.cur = c;
    if (t2 !== null) st.tgt = t2;
    st.prog = Math.max(0, toInt(q.get('p')) || 0);
  }
  function writeHash() {
    const cfg = TABS[tab], st = S[tab], p = new URLSearchParams();
    if (cfg.picker === 'feather') {
      st.f.forEach((f, j) => p.set(FEATHERS[j][0], `${f.cur + 1}.${f.prog}.${f.tgt + 1}`));
    } else {
      p.set('c', cfg.fmt(st.cur)); if (st.prog) p.set('p', st.prog); p.set('t', cfg.fmt(st.tgt));
    }
    if (st.own !== null) p.set('o', st.own);
    history.replaceState(null, '', `#${tab}&${p}`);
  }

  /* ---------- Khung nhập ---------- */
  const ownBox = (no, cfg) => `
    <div class="mt-box"><h3><i>${no}</i>${cfg.itemFull} đang có <small>không bắt buộc</small></h3>
      <label class="mt-field"><input id="own" type="number" inputmode="numeric" min="0" placeholder="Ví dụ ${cfg.ownEx}">
        <em>Nhập để biết còn thiếu bao nhiêu${cfg.picker === 'feather' ? '' : ' và với số đang có sẽ lên tới đâu'}.</em></label></div>`;

  function buildInputs() {
    const cfg = TABS[tab];
    $('intro').innerHTML = cfg.intro;
    document.querySelectorAll('#tabs [data-tab]').forEach(b => { const on = b.dataset.tab === tab;
      b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    let left;
    if (cfg.picker === 'feather') {
      left = `
        <div class="mt-box"><h3><i>1</i>Cấp từng lông vũ</h3>
          <div class="bk-head"><span></span><span>Hiện tại</span><span>Tiến độ</span><span>Mục tiêu</span></div>
          ${FEATHERS.map(([k, name, color], j) => `
          <div class="bk-row" style="--fc:${color}">
            <b class="bk-name"><i></i>${name}</b>
            <label><small>Lv.</small><input type="number" inputmode="numeric" min="1" max="${FEATHER.max + 1}" data-f="${j}:cur" aria-label="${name} cấp hiện tại"></label>
            <label class="pg"><input type="number" inputmode="numeric" min="0" placeholder="0" data-f="${j}:prog" aria-label="${name} tiến độ"><small data-fmax="${j}"></small></label>
            <label><small>Lv.</small><input type="number" inputmode="numeric" min="1" max="${FEATHER.max + 1}" data-f="${j}:tgt" aria-label="${name} cấp mục tiêu"></label>
          </div>`).join('')}
          <p class="bk-hint">Cấp: số trên từng lông vũ trong game. Tiến độ: số bên trái thanh "Tăng cấp tiến độ" (để trống nếu là 0).</p>
          <div class="mt-quick"><span>Mục tiêu cả 3:</span>
            <button data-fq="1">+1 cấp</button><button data-fq="10">+10 cấp</button><button data-fq="eq">Bằng lông vũ cao nhất</button><button data-fq="max">Tối đa Lv.250</button></div>
        </div>
        ${ownBox(2, cfg)}`;
    } else {
      const pickCls = cfg.picker === 'level' ? 'tk-pick' : 'mt-pick';
      left = `
        <div class="mt-box"><h3><i>1</i>Hiện tại</h3>
          <div class="${pickCls}" data-pick="cur"></div>
          <label class="mt-field"><span>${cfg.progLabel} <small id="curMax"></small></span>
            <input id="prog" type="number" inputmode="numeric" min="0" placeholder="0"><em>${cfg.progHint}</em></label>
        </div>
        <div class="mt-box"><h3><i>2</i>Mục tiêu</h3>
          <div class="${pickCls}" data-pick="tgt"></div>
          <div class="mt-quick">${cfg.quick.map((q, k) => `<button data-q="${k}">${q[0]}</button>`).join('')}</div>
        </div>
        ${ownBox(3, cfg)}`;
    }
    $('calc').innerHTML = `<div class="mt-in">${left}</div><div class="mt-out" id="out" aria-live="polite"></div>`;
    $('tableTitle').innerHTML = `Bảng tra ${esc(cfg.name)} <small>· chạm vào một ${cfg.picker === 'tierstar' ? 'bậc để xem từng sao' : 'nhóm 10 cấp để xem từng cấp'}</small>`;
    render();
  }

  function renderPick(which) {
    const cfg = TABS[tab], st = S[tab], el = document.querySelector(`[data-pick="${which}"]`), i = st[which], tr = cfg.tr;
    if (cfg.picker === 'tierstar') {
      const t = tierOf(i), s = starOf(i);
      el.innerHTML = `
        <div class="mt-tier">
          <button data-act="${which}:-10" aria-label="Giảm bậc" ${t === 1 ? 'disabled' : ''}>−</button>
          <label><small>Bậc</small><select data-tier="${which}" aria-label="Bậc">
            ${Array.from({ length: 30 }, (_, k) => `<option value="${k + 1}" ${k + 1 === t ? 'selected' : ''}>${k + 1}</option>`).join('')}
          </select></label>
          <button data-act="${which}:10" aria-label="Tăng bậc" ${t === 30 ? 'disabled' : ''}>+</button>
        </div>
        <div class="mt-stars" role="group" aria-label="Sao">
          ${Array.from({ length: 10 }, (_, k) => `<button data-star="${which}:${k + 1}" class="${k < s ? 'on' : ''}" aria-label="${k + 1} sao">★</button>`).join('')}
          <b>${s} sao</b>
        </div>`;
      return;
    }
    if (!el.firstChild) el.innerHTML = `
      <div class="tk-step">
        <button data-act="${which}:-10" aria-label="Giảm 10 cấp">−10</button>
        <button data-act="${which}:-1" aria-label="Giảm 1 cấp">−</button>
        <label><small>Lv.</small><input type="number" inputmode="numeric" min="1" max="${tr.max + 1}" data-lv="${which}" aria-label="Cấp"></label>
        <button data-act="${which}:1" aria-label="Tăng 1 cấp">+</button>
        <button data-act="${which}:10" aria-label="Tăng 10 cấp">+10</button>
      </div>
      <input class="tk-range" type="range" min="1" max="${tr.max + 1}" data-range="${which}" aria-label="Kéo chọn cấp">`;
    const inp = el.querySelector('[data-lv]'), rng = el.querySelector('[data-range]');
    if (document.activeElement !== inp) inp.value = i + 1;
    rng.value = i + 1;
    rng.style.setProperty('--p', `${i / tr.max * 100}%`);
    el.querySelectorAll('[data-act]').forEach(b => { b.disabled = +b.dataset.act.split(':')[1] < 0 ? i <= 0 : i >= tr.max; });
  }

  /* ---------- Tính & hiển thị ---------- */
  const setVal = (el, v) => { if (el && document.activeElement !== el) el.value = v; };
  const ownBlock = (cfg, own, need, reach) => {
    const pct = Math.min(100, need ? own / need * 100 : 100), lack = need - own;
    const gem = cfg.gem && lack > 0 ? `<p class="mt-gemline">Mua phần còn thiếu: <span>${ICON.gem}<b>${n(lack * cfg.gem)}</b></span> Kim Cương Hồng
      <small>(mua theo Xe 1.000 ${cfg.item}: ${n(Math.ceil(lack / 1000))} xe = ${n(Math.ceil(lack / 1000) * 1000 * cfg.gem)})</small></p>` : '';
    return `<div class="mt-own ${lack <= 0 ? 'ok' : ''}">
      <div class="mt-bar"><i style="width:${pct}%"></i></div>
      <p>${lack <= 0 ? `✓ Đủ! Còn dư <b>${n(-lack)}</b> ${cfg.item}.` : `Còn thiếu <b>${n(lack)}</b> ${cfg.item} <small>(đã có ${pctTxt(pct)}%)</small>.`}</p>
      ${gem}${reach || ''}</div>`;
  };
  const partsBlock = (title, parts) => {
    if (parts.length < 2) return '';
    const top = Math.max(...parts.map(p => p[1]));
    return `<div class="mt-parts"><h4>${title}</h4>${parts.map(([name, v]) => `
      <div class="mt-part tc-part"><span>${name}</span><div><i style="width:${Math.max(1.5, v / top * 100)}%"></i></div><b>${n(v)}</b></div>`).join('')}</div>`;
  };
  const share = '<button class="mt-share" id="share">🔗 Sao chép link kết quả</button>';

  function render() {
    const cfg = TABS[tab], st = S[tab], tr = cfg.tr;
    setVal($('own'), st.own ?? '');
    if (cfg.picker === 'feather') return renderFeather();
    renderPick('cur'); renderPick('tgt');
    const c = st.cur, t = st.tgt;
    if (st.prog > Math.max(0, tr.step(c) - 1)) st.prog = Math.max(0, tr.step(c) - 1);
    $('curMax').textContent = c < tr.max ? `/ ${n(tr.step(c))}` : '(đã tối đa)';
    $('prog').disabled = c === tr.max;
    setVal($('prog'), st.prog || '');

    const out = $('out');
    if (t <= c) {
      out.innerHTML = `<div class="mt-head"><span>${cfg.label(c)}</span></div>
        <p class="mt-warn">${c === tr.max ? `${cfg.name} đã đạt cấp tối đa <b>${cfg.label(c)}</b>.` : 'Mục tiêu cần cao hơn cấp hiện tại. Chọn lại ở mục 2.'}</p>`;
      renderTable(); writeHash(); return;
    }
    const need = tr.cum(t) - tr.cum(c) - st.prog;
    let own = '';
    if (st.own !== null) {
      const total = tr.cum(c) + st.prog + st.own;
      let j = c; while (j < tr.max && tr.cum(j + 1) <= total) j++;
      own = ownBlock(cfg, st.own, need, `<p>Dùng hết ${n(st.own)} ${cfg.item} đang có → lên tới ${j === tr.max ? `<b>${cfg.label(j)}</b> (tối đa)`
        : `<b>${cfg.label(j)}</b> <small>(${n(total - tr.cum(j))} / ${n(tr.step(j))} ${cfg.stepTxt})</small>`}</p>`);
    }
    const parts = [];
    for (let g = Math.floor(c / 10); g <= Math.floor(t / 10); g++) {
      const a = Math.max(c, g * 10), b = Math.min(t, g * 10 + 10, tr.max);
      const v = tr.cum(b) - tr.cum(a) - (a === c ? st.prog : 0);
      if (v > 0) parts.push([cfg.group(g), v]);
    }
    const ups = [];
    for (let i = c + 1; i <= t; i++) if (tr.skill(i) !== tr.skill(i - 1)) ups.push(cfg.label(i));
    out.innerHTML = `
      <div class="mt-head"><span>${cfg.label(c)}</span><i>→</i><span class="to">${cfg.label(t)}</span></div>
      <div class="mt-need">
        <small>${cfg.itemFull} cần</small>
        <div class="mt-big">${cfg.icon}<b>${n(need)}</b></div>
        <small class="mt-short">${short(need)}</small>
        ${cfg.gem ? `<div class="mt-gemcost"><small>Nếu mua bằng Kim Cương Hồng</small><span>${ICON.gem}<b>${n(need * cfg.gem)}</b></span>
          <em>${short(need * cfg.gem)} · ${cfg.gem} KC Hồng / 1 ${cfg.item} (Xe 1.000 ${cfg.item} = ${n(1000 * cfg.gem)})</em></div>` : ''}
      </div>
      ${own}
      <div class="mt-gain">
        <div><small>Buff HP · ATK · DEF</small><span>${n(tr.buff(c))}% <i>→</i> <b>${n(tr.buff(t))}%</b></span><em>+${n(tr.buff(t) - tr.buff(c))}%</em></div>
        <div><small>${esc(cfg.skill.name)} · ${esc(cfg.skill.stat)}</small>
          <span>${tr.skill(c) === tr.skill(t) ? `${tr.skill(c)}%` : `${tr.skill(c)}% <i>→</i> <b>${tr.skill(t)}%</b>`}</span>
          <em>${ups.length ? `tăng ở ${ups.join(', ')}` : 'không đổi'}</em></div>
      </div>
      ${partsBlock(cfg.picker === 'tierstar' ? 'Chia theo bậc' : 'Chia theo nhóm cấp', parts)}
      ${share}`;
    renderTable(); writeHash();
  }

  function renderFeather() {
    const cfg = TABS[tab], st = S[tab], tr = FEATHER;
    let need = 0;
    const lines = st.f.map((f, j) => {
      if (f.prog > Math.max(0, tr.step(f.cur) - 1)) f.prog = Math.max(0, tr.step(f.cur) - 1);
      setVal(document.querySelector(`[data-f="${j}:cur"]`), f.cur + 1);
      setVal(document.querySelector(`[data-f="${j}:tgt"]`), f.tgt + 1);
      const pg = document.querySelector(`[data-f="${j}:prog"]`);
      setVal(pg, f.prog || ''); pg.disabled = f.cur === tr.max;
      document.querySelector(`[data-fmax="${j}"]`).textContent = f.cur < tr.max ? `/ ${n(tr.step(f.cur))}` : 'tối đa';
      const v = f.tgt > f.cur ? tr.cum(f.tgt) - tr.cum(f.cur) - f.prog : 0;
      need += v;
      return { v, f, name: FEATHERS[j][1], color: FEATHERS[j][2] };
    });
    const active = lines.filter(l => l.v > 0);
    const out = $('out');
    if (!active.length) {
      out.innerHTML = `<div class="mt-head"><span>Lông vũ ATK · HP · DEF</span></div>
        <p class="mt-warn">Chọn cấp mục tiêu cao hơn cấp hiện tại cho ít nhất một lông vũ (hoặc bấm nút ở "Mục tiêu cả 3").</p>`;
      renderTable(); writeHash(); return;
    }
    out.innerHTML = `
      <div class="mt-head">${active.map(l => `<span class="bk-chip" style="--fc:${l.color}">${l.name} Lv.${l.f.cur + 1} → ${l.f.tgt + 1}</span>`).join('')}</div>
      <div class="mt-need">
        <small>${cfg.itemFull} cần</small>
        <div class="mt-big">${cfg.icon}<b>${n(need)}</b></div>
        <small class="mt-short">${short(need)}</small>
      </div>
      ${st.own !== null ? ownBlock(cfg, st.own, need) : ''}
      <div class="bk-out">${lines.map(l => `
        <div class="bk-line ${l.v ? '' : 'off'}" style="--fc:${l.color}">
          <b class="bk-name"><i></i>${l.name}</b>
          <span>${l.v ? `Lv.${l.f.cur + 1} → <b>${l.f.tgt + 1}</b>` : `Lv.${l.f.cur + 1}`}</span>
          <span class="st">${n(tr.buff(l.f.cur))}%${l.v ? ` <i>→</i> <b>${n(tr.buff(l.f.tgt))}%</b>` : ''}</span>
          <span class="cost">${l.v ? `${cfg.icon}${n(l.v)}` : 'giữ nguyên'}</span>
        </div>`).join('')}</div>
      ${partsBlock('Chia theo lông vũ', active.map(l => [l.name, l.v]))}
      ${share}`;
    renderTable(); writeHash();
  }

  /* ---------- Bảng tra (nhóm 10 cấp) ---------- */
  function renderTable() {
    const cfg = TABS[tab], st = S[tab], tr = cfg.tr, hasSkill = !!cfg.skill;
    const ranges = cfg.picker === 'feather' ? st.f.filter(f => f.tgt > f.cur).map(f => [f.cur, f.tgt]) : st.tgt > st.cur ? [[st.cur, st.tgt]] : [];
    const inAny = (a, z) => ranges.some(([c, t]) => z >= c && a <= t);
    const opened = open[tab] || (open[tab] = new Set());
    const groups = Math.ceil((tr.max + 1) / 10);
    const rows = Array.from({ length: groups }, (_, g) => {
      const a = g * 10, z = Math.min(tr.max, a + 9), b = Math.min(tr.max, a + 10), isOpen = opened.has(g);
      const detail = isOpen ? `<div class="mt-stars-t"><div class="sh"><span>${cfg.picker === 'tierstar' ? 'Sao' : 'Cấp'}</span><span>Lên ${cfg.picker === 'tierstar' ? 'sao' : 'cấp'} tiếp</span><span>${cfg.picker === 'feather' ? 'Chỉ số' : 'Buff'}</span><span>Tổng đã dùng</span></div>${
        Array.from({ length: z - a + 1 }, (_, k) => { const i = a + k;
          return `<div class="${ranges.some(([c, t]) => i >= c && i < t) ? 'hit' : ''}"><span>${cfg.sub(i)}</span><span>${i < tr.max ? cfg.icon + n(tr.step(i)) : '—'}</span><span>${n(tr.buff(i))}%</span><span>${n(tr.cum(i))}</span></div>`;
        }).join('')}</div>` : '';
      return `<div class="mt-tr ${inAny(a, z) ? 'hit' : ''} ${isOpen ? 'open' : ''}">
        <button data-grp="${g}" aria-expanded="${isOpen}" class="${hasSkill ? '' : 'ns'}">
          <b>${cfg.group(g)}</b><span>${cfg.icon}${n(tr.cum(b) - tr.cum(a))}</span>
          <span>${n(tr.buff(a))}% → ${n(tr.buff(z))}%</span>
          ${hasSkill ? `<span>${tr.skill(a) === tr.skill(z) ? tr.skill(a) : `${tr.skill(a)}→${tr.skill(z)}`}%</span>` : ''}<i>▾</i>
        </button>${detail}</div>`;
    });
    $('table').innerHTML = `
      <div class="mt-th ${hasSkill ? '' : 'ns'}"><b>${cfg.groupCol}</b><span>${cfg.item} cả ${cfg.picker === 'tierstar' ? 'bậc' : 'nhóm'}</span>
        <span>${cfg.picker === 'feather' ? 'Chỉ số mỗi lông vũ' : 'Buff HP/ATK/DEF'}</span>${hasSkill ? `<span>${esc(cfg.skill.stat)}</span>` : ''}<i></i></div>
      ${rows.join('')}
      <p class="mt-foot">${cfg.foot} Khi mở ra: cột 2 là ${cfg.item} để lên ${cfg.picker === 'tierstar' ? 'sao' : 'cấp'} tiếp theo, cột 4 là tổng ${cfg.item} đã dùng tính từ cấp đầu tiên.</p>`;
  }

  /* ---------- Sự kiện ---------- */
  function setLevel(which, i) {
    const st = S[tab], tr = TABS[tab].tr;
    i = Math.max(0, Math.min(tr.max, Math.round(i) || 0));
    if (which === 'cur' && i !== st.cur) st.prog = 0;    // tiến độ thuộc về cấp cũ → bỏ
    st[which] = i;
    render();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-tab],[data-act],[data-star],[data-q],[data-fq],[data-grp],#share');
    if (!b) return;
    const st = S[tab], cfg = TABS[tab];
    if (b.dataset.tab) { if (b.dataset.tab !== tab) { tab = b.dataset.tab; buildInputs(); } return; }
    if (b.id === 'share') {
      navigator.clipboard?.writeText(location.href).then(() => { b.textContent = '✓ Đã sao chép link'; setTimeout(() => (b.textContent = '🔗 Sao chép link kết quả'), 1800); });
      return;
    }
    if (b.dataset.grp) { const g = +b.dataset.grp, o = open[tab]; o.has(g) ? o.delete(g) : o.add(g); return renderTable(); }
    if (b.dataset.act) { const [w, d] = b.dataset.act.split(':'); return setLevel(w, st[w] + +d); }
    if (b.dataset.star) { const [w, s] = b.dataset.star.split(':'); return setLevel(w, (tierOf(st[w]) - 1) * 10 + +s - 1); }
    if (b.dataset.q) { st.tgt = Math.max(0, Math.min(cfg.tr.max, cfg.quick[+b.dataset.q][1](st.cur))); return render(); }
    if (b.dataset.fq) {
      const q = b.dataset.fq, hi = Math.max(...st.f.map(f => f.cur));
      st.f.forEach(f => { f.tgt = Math.min(FEATHER.max, q === 'max' ? FEATHER.max : q === 'eq' ? hi : f.cur + +q); });
      return render();
    }
  });
  document.addEventListener('input', e => {
    const d = e.target.dataset, st = S[tab];
    if (d.range) return setLevel(d.range, +e.target.value - 1);
    if (d.f) {
      const [j, k] = d.f.split(':'), f = st.f[+j], v = toInt(e.target.value);
      if (k === 'prog') f.prog = Math.max(0, v || 0);
      else if (v >= 1) { const i = Math.min(FEATHER.max, v - 1); if (k === 'cur' && i !== f.cur) f.prog = 0; f[k] = i; }
      return render();
    }
    if (e.target.id === 'prog') { st.prog = Math.max(0, toInt(e.target.value) || 0); return render(); }
    if (e.target.id === 'own') { const v = toInt(e.target.value); st.own = v >= 0 ? v : null; return render(); }
  });
  document.addEventListener('change', e => {
    const d = e.target.dataset, st = S[tab];
    if (d.tier) return setLevel(d.tier, (+e.target.value - 1) * 10 + starOf(st[d.tier]) - 1);
    if (d.lv) { setLevel(d.lv, (toInt(e.target.value) || 1) - 1); e.target.value = st[d.lv] + 1; return; }
  });
  // rời ô nhập → hiện lại giá trị đã chuẩn hoá
  document.addEventListener('focusout', e => { if (e.target.matches('input[type=number]')) setTimeout(render); });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input[type=number]')) e.target.blur(); });
  addEventListener('hashchange', () => { readHash(); buildInputs(); });

  readHash(); buildInputs();
})();
