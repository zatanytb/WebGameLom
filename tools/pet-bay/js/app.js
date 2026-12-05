/* =====================================================================
   Thú Cưng Bay – thư viện, máy tính lai tạo, dòng chỉ số
   Link: #thu-vien | #thu-vien/<pet> | #xep-hang/<hệ> | #lai-tao/<bố>/<mẹ>/<con muốn> | #dong
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const jav = id => `<i class="jav"><img src="../../assets/img/job/${id}.webp" alt="" loading="lazy"></i>`; // ảnh nhân vật nam bậc cuối của hệ
  const fmtDesc = s => esc(s).replace(/(\d+(?:[.,]\d+)?\s?%|\d+(?:[.,]\d+)?\s?(?:lần|giây|s)\b)/g, '<b class="pb-num">$1</b>');
  const fold = s => String(s).replace(/[đĐ]/g, 'd').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const pct = v => (v >= 10 ? v.toFixed(1) : v >= 1 ? v.toFixed(2) : v.toFixed(3)).replace(/\.?0+$/, '').replace('.', ',') + '%';
  const fmtN = n => n.toLocaleString('vi-VN');
  const dur = s => { if (s >= 172800 && s % 86400 === 0) return `${s / 86400} ngày`; const h = Math.floor(s / 3600), m = Math.round(s % 3600 / 60);
    return s === 0 ? 'Không' : h && m ? `${h} giờ ${m} phút` : h ? `${h} giờ` : `${m} phút`; };

  const Q = { 1: { n: 'Thường', c: '#4fa3ff' }, 2: { n: 'Cao Cấp', c: '#ffb340' }, 3: { n: 'Hiếm', c: '#b57dff' } };
  const EC = { 1: ['Lam', '#4fa3ff'], 2: ['Vàng', '#ffc940'], 3: ['7 Màu', '#ff7ad9'], 4: ['Xám', '#8b93a7'],
               5: ['Tím đậm', '#8f5bff'], 6: ['Biến thể', '#ff6f91'], 7: ['Gia Viên', '#4fd38a'] };
  const SER = s => s === 9 ? 'B.Duck' : s >= 12 ? 'Digimon' : '';
  const clsOf = id => PB_CLASSES.find(c => c.id === id);
  const tierKey = t => t === 'S+' ? 'sp' : t ? t.toLowerCase() : 'none';
  const tierOf = (cls, id) => PB_TIERS.find(t => ((PB_RANK[cls] || {}).pets || {})[t]?.includes(id));
  const tBadge = t => `<b class="pb-badge t-${tierKey(t)}">${t || '–'}</b>`;
  const PET = Object.fromEntries(PB_PETS.map(p => [p.id, p]));
  // Bảng tier dạng chữ trong tier.js ("Tên : 8 tier" hoặc "Tên : Tất cả A") → PB_RANK.<hệ>.pets / .lines
  const key = s => fold(s).replace(/[^a-z0-9]/g, '');
  const ENT_BY = Object.fromEntries(Object.entries(PB_ENT).map(([e, v]) => [key(v[0]), +e]));
  const PET_BY = Object.fromEntries(PB_PETS.map(p => [key(p.n), p.id]));
  const readTiers = (text, find, field, what) => (typeof text === 'string' ? text : '').split('\n').forEach(line => {
    const m = line.match(/^([^#:]+?)\s*:\s*(.+)$/); if (!m) return;
    const id = find[key(m[1])];
    if (!id) return console.warn(`tier.js: không thấy ${what}`, m[1]);
    const all = fold(m[2]).trim().match(/^tat ca\s+(\S+)$|^(\S+)\s+tat ca$/);   // "Tất cả A" / "A tất cả" = cả 8 hệ
    (all ? PB_CLASSES.map(() => all[1] || all[2]) : m[2].trim().split(/\s+/)).forEach((t, i) => {
      t = t.toUpperCase(); const c = PB_CLASSES[i];
      if (!c || !PB_TIERS.includes(t)) return;
      const box = (PB_RANK[c.id] = PB_RANK[c.id] || { pets: {}, lines: {}, note: '' })[field];
      PB_TIERS.forEach(x => (box[x] || []).includes(id) && box[x].splice(box[x].indexOf(id), 1));
      (box[t] = box[t] || []).push(id);
    });
  });
  readTiers(typeof PB_PET_TIERS !== 'undefined' && PB_PET_TIERS, PET_BY, 'pets', 'pet');
  readTiers(typeof PB_LINE_TIERS !== 'undefined' && PB_LINE_TIERS, ENT_BY, 'lines', 'dòng');
  const ORDER = [...PB_PETS].sort((a, b) => (a.ser > 3) - (b.ser > 3) || a.q - b.q || a.id - b.id);
  const today = new Date().toISOString().slice(0, 10);

  const qBadge = q => `<span class="pb-q" style="--qc:${Q[q].c}">${Q[q].n}</span>`;
  const pic = (p, cls = '') => `<img class="pb-pic ${cls}" style="--qc:${Q[p.q].c}" src="img/${p.id}.webp" alt="" loading="lazy">`;
  const ecDot = c => `<i class="pb-dot c${c}"></i>`;

  const state = { cls: PB_CLASSES[0].id, tab: 'thu-vien', fq: 0, fs: 'all', q: '', fc: 0, qe: '', a: 0, b: 0, t: 0, nA: 2, nB: 2 };

  /* ---------- Tabs + link ---------- */
  function readHash() {
    const [tab, x, y, z] = decodeURIComponent(location.hash.slice(1)).split('/');
    if (['thu-vien', 'xep-hang', 'lai-tao', 'dong'].includes(tab)) state.tab = tab;
    if (tab === 'xep-hang' && clsOf(x)) state.cls = x;
    if (tab === 'lai-tao') { state.a = PET[+x] ? +x : 0; state.b = PET[+y] ? +y : 0; state.t = PET[+z] ? +z : 0; }
    return tab === 'thu-vien' && PET[+x] ? +x : 0;
  }
  function writeHash(pet) {
    let h = state.tab;
    if (state.tab === 'lai-tao' && (state.a || state.b || state.t)) h += `/${state.a}/${state.b}/${state.t}`;
    if (state.tab === 'xep-hang') h += '/' + state.cls;
    if (pet && state.tab === 'thu-vien') h += '/' + pet;
    history.replaceState(null, '', '#' + h);
  }
  function showTab() {
    document.querySelectorAll('#tabs [data-tab]').forEach(b => {
      const on = b.dataset.tab === state.tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    document.querySelectorAll('.pb-pane').forEach(p => p.hidden = p.id !== 'p-' + state.tab);
    if (state.tab === 'lai-tao') renderBreed();
    if (state.tab === 'xep-hang') renderRank();
    if (state.tab === 'dong') renderEnts();
  }

  /* ---------- Thư viện ---------- */
  function renderFilters() {
    $('fq').innerHTML = [0, 1, 2, 3].map(q => `<button data-fq="${q}" class="${state.fq === q ? 'on' : ''}" ${q ? `style="--qc:${Q[q].c}"` : ''}>${q ? Q[q].n : 'Tất cả'}</button>`).join('');
    $('fs').innerHTML = [['all', 'Tất cả'], ['base', 'Thường'], ['ev', 'Sự kiện']].map(([k, n]) =>
      `<button data-fs="${k}" class="${state.fs === k ? 'on' : ''}">${n}</button>`).join('');
  }
  function renderGrid() {
    const words = fold(state.q).split(/\s+/).filter(Boolean);
    const list = ORDER.filter(p => (!state.fq || p.q === state.fq)
      && (state.fs === 'all' || (state.fs === 'ev') === (p.ser > 3 || !!p.d))
      && words.every(w => fold(p.n + ' ' + p.sk.n + ' ' + SER(p.ser)).includes(w)));
    $('count').textContent = `${list.length} / ${PB_PETS.length} Thú Cưng Bay`;
    $('grid').innerHTML = list.map(p => `
      <button class="pb-tile" data-pet="${p.id}" style="--qc:${Q[p.q].c}">
        ${pic(p)}${SER(p.ser) || p.d ? `<em>${SER(p.ser) || 'Sự kiện'}</em>` : ''}
        <b>${esc(p.n)}</b></button>`).join('') || '<p class="pb-empty">Không tìm thấy Thú Cưng Bay nào.</p>';
  }
  function renderEggs() {
    $('eggs').innerHTML = PB_EGG.map(e => {
      const tot = e.p.reduce((s, [, w]) => s + w, 0), kt = e.k.reduce((s, [, w]) => s + w, 0);
      return `<div class="pb-egg">
        <h3>${esc(e.n)}</h3>
        <div class="pb-eggpool">${e.p.map(([id, w]) => { const p = PET[id];
          return `<button data-pet="${id}" title="${esc(p.n)}">${pic(p)}<small>${pct(w / tot * 100)}</small></button>`; }).join('')}</div>
        <p class="pb-sub">Số dòng chỉ số khi nở:</p>
        ${bars(e.k.filter(([, w]) => w).map(([k, w]) => [`${k} dòng`, w / kt * 100]))}
      </div>`; }).join('');
  }
  const bars = rows => `<div class="pb-bars">${rows.map(([l, v]) => `
    <div class="pb-bar"><span>${l}</span><i><s style="width:${Math.max(v, .6)}%"></s></i><b>${pct(v)}</b></div>`).join('')}</div>`;

  /* ---------- Chi tiết ---------- */
  let lastFocus = null, curPet = 0;
  function openPet(id) {
    const p = PET[id]; if (!p) return;
    curPet = id;
    const tot = p.e.reduce((s, [, w]) => s + w, 0);
    const groups = [1, 2, 3, 5, 4].map(c => [c, p.e.filter(([e]) => PB_ENT[e][1] === c)]).filter(([, l]) => l.length);
    const src = [...p.src, ...(p.br ? ['Lai tạo'] : [])];
    const rel = p.d ? `<span class="pb-tag ${p.d > today ? 'soon' : ''}">${p.d > today ? 'Sắp ra · ' : 'Ra mắt '}${p.d.split('-').reverse().join('/')}</span>` : '';
    $('sheet').innerHTML = `
      <button class="pb-xbtn pb-close" data-close aria-label="Đóng">✕</button>
      <header class="pb-dh" style="--qc:${Q[p.q].c}">
        ${pic(p, 'big')}
        <div><h3>${esc(p.n)}</h3>
          <div class="pb-tags">${qBadge(p.q)}${SER(p.ser) ? `<span class="pb-tag">${SER(p.ser)}</span>` : ''}${rel}<span class="pb-tag">Lv. tối đa ${p.lv}</span><span class="pb-tag">16 bậc</span></div>
          <div class="pb-stats"><span>❤️ HP <b>${fmtN(p.b[0])}</b></span><span>⚔️ ATK <b>${fmtN(p.b[1])}</b></span><span>🛡️ DEF <b>${fmtN(p.b[2])}</b></span></div>
          <small class="pb-muted">Chỉ số cơ bản Lv.1 · bậc 1</small></div>
      </header>
      <section class="pb-blk"><h4>Xếp hạng theo hệ</h4>
        <div class="pb-tiergrid" id="tgrid"></div>
        <div class="pb-tip" id="ptip"></div>
        <div class="pb-einfo" id="tipinfo" hidden></div></section>
      <section class="pb-blk"><h4>Kỹ năng chủ động</h4>
        <div class="pb-skill">${p.sk.ic ? `<img src="img/sk-${p.sk.ic}.webp" alt="">` : pic(p, 'sk')}<b>${esc(p.sk.n)}</b></div>
        <div class="pb-star"><label for="star">Bậc <b id="starN">1</b>/${p.sk.t.length}</label>
          <input type="range" id="star" min="1" max="${p.sk.t.length}" value="1"></div>
        <p class="pb-desc" id="skd"></p>
        <p class="pb-cost" id="cost"></p></section>
      <section class="pb-blk"><h4>Tăng cấp <small>· Lv.1–${p.lv}, 1 Trái Chanh Vàng = 1 EXP</small></h4>
        <div class="pb-lvin"><label>Từ Lv. <input type="number" id="lvA" min="1" max="${p.lv}" value="1" inputmode="numeric"></label>
          <span>→</span><label>Lv. <input type="number" id="lvB" min="1" max="${p.lv}" value="${p.lv}" inputmode="numeric"></label></div>
        <p class="pb-lvres" id="lvres"></p>
        <p class="pb-sub">Bậc 1 lên tối đa Lv.10. Muốn lên tiếp phải tăng bậc, mỗi bậc mở thêm 10 cấp (bậc 15 mở tới Lv.150, bậc 16 không mở thêm cấp):</p>
        <div class="pb-gates" id="gates"></div></section>
      <section class="pb-blk"><h4>Chỉ số bị động có thể ra <small>· tỷ lệ trong danh sách của con này</small></h4>
        <div class="pb-einfo" id="einfo"><span class="pb-muted">Bấm vào 1 dòng để xem hiệu quả.</span></div>
        ${groups.map(([c, l]) => `<div class="pb-egroup"><span class="pb-glabel c${c}">${ecDot(c)}${EC[c][0]}</span><div class="pb-pills">
          ${l.sort((x, y) => y[1] - x[1]).map(([e, w]) => `<button class="pb-pill c${c}" data-ent="${e}">${esc(PB_ENT[e][0])}<small>${pct(w / tot * 100)}</small></button>`).join('')}
        </div></div>`).join('')}
      </section>
      <section class="pb-blk"><h4>Nguồn</h4>
        <p class="pb-src">${src.length ? src.map(s => `<span class="pb-tag">${esc(s)}</span>`).join('') : '<span class="pb-muted">Sự kiện</span>'}</p>
        <div class="pb-acts"><button data-go-rev="${p.id}">🥚 Cặp nào lai ra con này?</button><button data-go-pair="${p.id}">Lai con này với…</button></div>
      </section>`;
    const star = $('star');
    const upd = () => {
      const s = +star.value;
      $('starN').textContent = s;
      $('skd').innerHTML = fmtDesc(p.sk.t[s - 1]);
      const done = p.c.slice(0, s - 1).reduce((a, b) => a + b, 0);
      $('cost').innerHTML = s < p.sk.t.length
        ? `Lên bậc ${s + 1}: <b>${fmtN(p.c[s - 1])}</b> Suối Mimir · tổng tới bậc ${s}: <b>${fmtN(done)}</b>`
        : `Đã tối đa – tổng <b>${fmtN(done)}</b> Suối Mimir`;
    };
    star.oninput = upd; upd();
    const LVC = PB_LV[p.q];
    const lvUpd = () => {
      const clamp = el => Math.min(p.lv, Math.max(1, Math.round(+el.value || 1)));
      const a = clamp($('lvA')), b = clamp($('lvB')), lo = Math.min(a, b), hi = Math.max(a, b);
      const need = LVC.e.slice(lo - 1, hi - 1).reduce((x, y) => x + y, 0);
      const gates = LVC.g.filter(([l]) => l < p.lv);                       // mốc Lv.150 · bậc 16 không mở thêm cấp
      const bac = Math.max(1, ...gates.filter(([l]) => l < hi).map(([, g]) => g));
      const mimir = p.c.slice(0, bac - 1).reduce((x, y) => x + y, 0);
      $('lvres').innerHTML = `Lv.${lo} → Lv.${hi}: <b>${fmtN(need)}</b> Trái Chanh Vàng
        <small>Cần tối thiểu <b class="bac">bậc ${bac}</b>${bac > 1 ? ` (từ bậc 1 tốn ${fmtN(mimir)} Suối Mimir)` : ''}</small>`;
      $('gates').innerHTML = gates.map(([l, g]) => `<span class="${l >= lo && l < hi ? 'on' : ''}"><small>Lv.${l + 1}–${Math.min(l + 10, p.lv)}</small><b>Bậc ${g}</b></span>`).join('');
    };
    $('lvA').oninput = $('lvB').oninput = lvUpd; lvUpd();
    lastFocus = lastFocus || document.activeElement;
    $('modal').hidden = false;
    document.documentElement.classList.add('pb-lock');
    writeHash(id);
    renderTip(id);
    $('sheet').scrollTop = 0;
    $('sheet').querySelector('.pb-close').focus();
  }
  function closePet() {
    if ($('modal').hidden) return;
    $('modal').hidden = true; curPet = 0;
    document.documentElement.classList.remove('pb-lock');
    writeHash();
    lastFocus && lastFocus.focus && lastFocus.focus(); lastFocus = null;
  }
  // cấp dòng = bậc của pet (1–16); cấp 17 chỉ khi pet có biến thể "Làm Mới Chỉ Số" (+1 cấp mọi dòng)
  const lvTxt = (t1, t2, t3) => t2 === t1 ? '' : `<p class="pb-max">Bậc 16 (cấp dòng 16): ${fmtDesc(t2)}</p>`
    + (t3 && t3 !== t2 ? `<p class="pb-muted">Có biến thể <b>Làm Mới Chỉ Số</b> (+1 cấp dòng → cấp 17): ${fmtDesc(t3)}</p>` : '');
  function showEnt(e, box) {
    const [n, c, t1, t2, ex, t3] = PB_ENT[e];
    box.innerHTML = `<b class="c${c}">${ecDot(c)}${esc(n)}</b>
      <p>${fmtDesc(t1)}</p>${lvTxt(t1, t2, t3)}
      ${ex.length ? `<p class="pb-muted">Không ra cùng: ${ex.filter(x => PB_ENT[x]).map(x => esc(PB_ENT[x][0])).join(', ')}</p>` : ''}`;
  }

  /* ---------- Xếp hạng ---------- */
  const linesOf = cls => PB_TIERS.flatMap(t => ((PB_RANK[cls] || {}).lines || {})[t] || []).filter(e => PB_ENT[e]);
  const pill = (e, box, bred) => `<button class="pb-pill c${PB_ENT[e][1]}" data-ent="${e}"${box ? ` data-box="${box}"` : ''}${bred ? ' title="Lấy qua lai tạo"' : ''}>${esc(PB_ENT[e][0])}${bred ? '<small>🥚 lai tạo</small>' : ''}</button>`;
  function renderTip(id) {
    if (!$('tgrid')) return;
    $('tgrid').innerHTML = PB_CLASSES.map(c => `<button data-cls="${c.id}" class="${c.id === state.cls ? 'on' : ''}" style="--cc:${c.color}">
      <span>${jav(c.id)}${c.name}</span>${tBadge(tierOf(c.id, id))}</button>`).join('');
    const c = clsOf(state.cls), tip = (PB_TIPS[state.cls] || {})[id] || {};
    const own = (tip.lines || []).filter(e => PB_ENT[e]), lines = own.length ? own : linesOf(state.cls).slice(0, 8);
    const self = e => PET[id].e.some(([x]) => x === e);                 // dòng con này tự ra được; dòng khác lấy qua lai tạo
    $('ptip').innerHTML = `<p class="pb-sub">Dòng nên chọn cho <b style="color:${c.color}">${c.name}</b>${own.length ? ' (riêng con này)' : ''}:</p>
      ${lines.length ? `<div class="pb-pills">${lines.map(e => pill(e, 'tipinfo', !self(e))).join('')}</div>
        ${lines.some(e => !self(e)) ? '<p class="pb-muted">🥚 = con này không tự ra dòng đó, phải lai với con đã có dòng đó để con lai thừa hưởng.</p>' : ''}` : '<p class="pb-muted">Chưa có – đang cập nhật.</p>'}
      ${tip.note ? `<p class="pb-tnote">${esc(tip.note)}</p>` : ''}`;
    $('tipinfo').hidden = true;
  }
  function renderRank() {
    const c = clsOf(state.cls), R = PB_RANK[state.cls] || {}, pets = R.pets || {}, lines = R.lines || {};
    $('classes').innerHTML = PB_CLASSES.map(k => `<button class="${k.id === state.cls ? 'on' : ''}" data-cls="${k.id}" style="--cc:${k.color}">${jav(k.id)}${k.name}</button>`).join('');
    const rated = new Set(PB_TIERS.flatMap(t => pets[t] || []));
    const rest = ORDER.filter(p => !rated.has(p.id));
    const tile = id => { const p = PET[id]; return p ? `<button class="pb-rtile" data-pet="${id}" title="${esc(p.n)}">${pic(p)}<span>${esc(p.n)}</span></button>` : ''; };
    const row = (t, inner) => `<div class="pb-row t-${tierKey(t)}"><div class="pb-tier">${t || '?'}</div><div class="pb-items">${inner}</div></div>`;
    $('board').style.setProperty('--cc', c.color);
    $('board').innerHTML = `
      <header class="pb-board-h"><span>${jav(c.id)}Thú Cưng Bay · <b>${c.name}</b></span>
        <small>${rated.size} / ${PB_PETS.length} đã xếp${PB_RANK_UPDATED ? ` · cập nhật ${esc(PB_RANK_UPDATED)}` : ''}</small></header>
      ${rated.size ? '' : `<p class="pb-soon">Bảng xếp hạng hệ ${c.name} đang được cập nhật – sắp có.</p>`}
      ${R.note ? `<p class="pb-tnote in">${esc(R.note)}</p>` : ''}
      ${PB_TIERS.map(t => row(t, (pets[t] || []).map(tile).join('') || '<em>Chưa có</em>')).join('')}
      ${rest.length ? row('', rest.map(p => tile(p.id)).join('')) : ''}`;
    $('linesTitle').innerHTML = `Dòng nên chọn · <span style="color:${c.color}">${c.name}</span>`;
    const anyLine = linesOf(state.cls).length;
    $('lines').innerHTML = anyLine
      ? PB_TIERS.map(t => {
          const l = (lines[t] || []).filter(e => PB_ENT[e]), pills = l.map(e => pill(e, 'linfo')).join('');
          if (t !== 'B' || !l.length) return row(t, pills || '<em>Chưa có</em>');
          // hàng B (hạng cuối) dài → thu gọn, bấm mới mở
          return row(t, `<details class="pb-fold"><summary>Xem ${l.length} dòng hạng B</summary><div class="pb-pills">${pills}</div></details>`);
        }).join('')
      : `<p class="pb-soon">Chưa có bảng dòng cho hệ ${c.name} – đang cập nhật.</p>`;
    $('linfo').hidden = true;
  }

  /* ---------- Lai tạo ---------- */
  const HYB = new Map();
  PB_HYB.forEach(r => { HYB.set(r[0] + '-' + r[1], r); HYB.set(r[1] + '-' + r[0], r); });
  function breed(a, b) {
    const r = HYB.get(a + '-' + b); if (!r) return null;
    const out = r[3].filter(([, w]) => w).map(([id, w]) => ({ id, v: w / 100 }));
    const rem = 10000 - r[3].reduce((s, [, w]) => s + w, 0);
    const tw = (PB_TPL[r[2]] || []).reduce((s, [, w]) => s + w, 0);
    if (rem > 0 && tw) (PB_TPL[r[2]] || []).forEach(([q, w]) => w && out.push({ rq: q, v: rem / 100 * w / tw }));
    return out.sort((x, y) => y.v - x.v);
  }
  const pickBtn = (id, ph) => { const p = PET[id];
    return p ? `${pic(p)}<span><b>${esc(p.n)}</b>${qBadge(p.q)}</span>` : `<i class="pb-plus">+</i><span><b>${ph}</b><small>Bấm để chọn</small></span>`; };
  function renderBreed() {
    $('pickA').innerHTML = `<button data-pick="a">${pickBtn(state.a, 'Thú Cưng Bay 1')}</button>`;
    $('pickB').innerHTML = `<button data-pick="b">${pickBtn(state.b, 'Thú Cưng Bay 2')}</button>`;
    $('pickT').innerHTML = `<button data-pick="t">${pickBtn(state.t, 'Con muốn có')}</button>`;
    // kết quả
    if (!state.a || !state.b) $('res').innerHTML = '<p class="pb-empty">Chọn đủ 2 Thú Cưng Bay để xem tỷ lệ ra con.</p>';
    else {
      const out = breed(state.a, state.b);
      $('res').innerHTML = !out ? `<p class="pb-empty warn">Tổ hợp này không thể bồi dưỡng.${[state.a, state.b].some(i => PET[i].ser >= 12)
          ? ' Thú Cưng Bay Digimon chỉ bồi dưỡng được với Digimon.' : ''}</p>`
        : `<div class="pb-kids">${out.map(k => k.id ? `
            <button class="pb-kid" data-pet="${k.id}" style="--qc:${Q[PET[k.id].q].c}">${pic(PET[k.id])}<span><b>${esc(PET[k.id].n)}</b>${qBadge(PET[k.id].q)}</span>
              <i class="pb-kbar"><s style="width:${k.v}%"></s></i><strong>${pct(k.v)}</strong></button>` : `
            <div class="pb-kid rnd" style="--qc:${Q[k.rq].c}"><i class="pb-qmark">?</i><span><b>1 con ngẫu nhiên</b>${qBadge(k.rq)}</span>
              <i class="pb-kbar"><s style="width:${k.v}%"></s></i><strong>${pct(k.v)}</strong></div>`).join('')}</div>
          ${out.some(k => k.rq) ? '<p class="pb-note">“Ngẫu nhiên” = phần còn lại của bảng lai, game chọn 1 Thú Cưng Bay theo phẩm chất ở trên.</p>' : ''}`;
    }
    // số dòng
    const opt = v => [1, 2, 3, 4].map(n => `<option value="${n}" ${n === v ? 'selected' : ''}>${n} dòng</option>`).join('');
    $('nA').innerHTML = opt(state.nA); $('nB').innerHTML = opt(state.nB);
    const row = PB_ENUM.find(r => r[0] === state.nA + state.nB);
    const tw = row ? row[1].reduce((s, [, w]) => s + w, 0) : 0;
    $('numres').innerHTML = row ? bars(row[1].filter(([, w]) => w).map(([k, w]) => [`${k} dòng`, w / tw * 100])) : '';
    // tra ngược
    renderRev();
    // thời gian
    $('times').innerHTML = `
      <p class="pb-sub">Thời gian bồi dưỡng tối thiểu theo <b>số thế hệ</b> của Thú Cưng Bay:</p>
      <div class="pb-tbl">${PB_HTIME.map(([g, s]) => `<span><small>Thế hệ ${g}</small><b>${dur(s)}</b></span>`).join('')}</div>
      ${[[0, 'Thời gian chờ (CD) khi <b>tự dùng</b> con đó bồi dưỡng, theo số lần đã dùng:'],
         [1, 'Thời gian chờ (CD) khi <b>cho mượn</b> con đó bồi dưỡng, theo số lần đã cho mượn:']].map(([k, t]) => `
      <p class="pb-sub">${t}</p>
      <table class="pb-cd"><thead><tr><th>Số lần</th>${[1, 2, 3].map(q => `<th>${qBadge(q)}</th>`).join('')}</tr></thead>
      <tbody>${PB_CD.filter(r => r[1] === k).map(([n, , l]) => `<tr><td>${n}+ lần</td>${[1, 2, 3].map(q => `<td>${dur((l.find(x => x[0] === q) || [0, 0])[1])}</td>`).join('')}</tr>`).join('')}</tbody></table>`).join('')}`;
  }
  function renderRev() {
    const t = state.t;
    if (!t) { $('rev').innerHTML = '<p class="pb-empty">Chọn con muốn có để xem những cặp lai ra nó, xếp theo tỷ lệ cao nhất.</p>'; return; }
    const seen = new Set(), rows = [];
    PB_HYB.forEach(([a, b, , kids]) => {
      const k = Math.min(a, b) + '-' + Math.max(a, b);
      if (seen.has(k)) return; seen.add(k);
      const hit = kids.find(([id, w]) => id === t && w);
      if (hit) rows.push({ a, b, v: hit[1] / 100 });
    });
    rows.sort((x, y) => y.v - x.v || (x.a === t) - (y.a === t));
    const p = PET[t], LIM = 24;
    $('rev').innerHTML = rows.length ? `
      <p class="pb-sub"><b>${rows.length}</b> cặp lai ra ${esc(p.n)} trong bảng lai${rows.length > LIM ? ` – hiện ${LIM} cặp cao nhất` : ''}:</p>
      <div class="pb-revs">${rows.slice(0, LIM).map(r => `
        <button class="pb-rev" data-pair="${r.a}-${r.b}" title="${esc(PET[r.a].n)} + ${esc(PET[r.b].n)}">
          ${pic(PET[r.a])}<em>+</em>${pic(PET[r.b])}<strong>${pct(r.v)}</strong></button>`).join('')}</div>
      <p class="pb-note">Bấm 1 cặp để xem đầy đủ tỷ lệ. Ngoài các cặp trên, ${esc(p.n)} còn có thể ra từ phần “1 con ngẫu nhiên” ${qBadge(p.q)} của các cặp khác.</p>`
      : `<p class="pb-empty">${esc(p.n)} không có trong bảng lai – chỉ nhận được từ ${p.src.length ? esc(p.src.join(', ')) : 'sự kiện'} hoặc phần “1 con ngẫu nhiên”.</p>`;
  }

  /* ---------- Chọn pet ---------- */
  let pickFor = null;
  function openPicker(which) {
    pickFor = which;
    $('ptitle').textContent = which === 't' ? 'Chọn con muốn có' : `Chọn Thú Cưng Bay ${which === 'a' ? 1 : 2}`;
    const other = which === 'a' ? state.b : which === 'b' ? state.a : 0;
    $('pgrid').innerHTML = [1, 2, 3].map(q => `<h4>${qBadge(q)}</h4><div>${ORDER.filter(p => p.q === q).map(p => {
      const no = other && !HYB.get(other + '-' + p.id);
      return `<button data-choose="${p.id}" class="${no ? 'no' : ''} ${state[which] === p.id ? 'on' : ''}" title="${esc(p.n)}${no ? ' – không lai được với con đã chọn' : ''}">${pic(p)}<small>${esc(p.n)}</small></button>`; }).join('')}</div>`).join('');
    $('picker').hidden = false;
    document.documentElement.classList.add('pb-lock');
  }
  function closePicker() {
    $('picker').hidden = true; pickFor = null;
    if ($('modal').hidden) document.documentElement.classList.remove('pb-lock');
  }

  /* ---------- Dòng chỉ số ---------- */
  const ENT_PETS = {};
  PB_PETS.forEach(p => p.e.forEach(([e]) => (ENT_PETS[e] = ENT_PETS[e] || []).push(p.id)));
  function renderEnts() {
    $('fc').innerHTML = [0, 1, 2, 3, 5, 4, 6, 7].map(c => `<button data-fc="${c}" class="${state.fc === c ? 'on' : ''} ${c ? 'c' + c : ''}">${c ? ecDot(c) + EC[c][0] : 'Tất cả'}</button>`).join('');
    const words = fold(state.qe).split(/\s+/).filter(Boolean);
    const ids = Object.keys(PB_ENT).map(Number).filter(e => {
      const [n, c, t1] = PB_ENT[e];
      return (!state.fc || c === state.fc) && words.every(w => fold(n + ' ' + t1).includes(w));
    }).sort((a, b) => [1, 2, 3, 5, 4, 6, 7].indexOf(PB_ENT[a][1]) - [1, 2, 3, 5, 4, 6, 7].indexOf(PB_ENT[b][1]) || a - b);
    $('ecount').textContent = `${ids.length} dòng`;
    $('ents').innerHTML = ids.map(e => {
      const [n, c, t1, t2, ex, t3] = PB_ENT[e], ps = ENT_PETS[e] || [];
      return `<article class="pb-ent c${c}">
        <header><b>${ecDot(c)}${esc(n)}</b><span>${EC[c][0]}</span></header>
        <p>${fmtDesc(t1)}</p>${lvTxt(t1, t2, t3)}
        ${ex.length ? `<p class="pb-muted">Không ra cùng: ${ex.filter(x => PB_ENT[x]).map(x => esc(PB_ENT[x][0])).join(', ')}</p>` : ''}
        ${c === 6 ? '<p class="pb-muted">Dòng biến thể – có thể xuất hiện khi bồi dưỡng.</p>'
          : c === 7 ? '<p class="pb-muted">Dòng Gia Viên – mọi Thú Cưng Bay đều có thể ra.</p>'
          : ps.length ? `<details><summary>${ps.length} Thú Cưng Bay có thể ra</summary><div class="pb-epets">${ps.map(id =>
            `<button data-pet="${id}" title="${esc(PET[id].n)}">${pic(PET[id])}</button>`).join('')}</div></details>` : ''}
      </article>`; }).join('') || '<p class="pb-empty">Không tìm thấy dòng nào.</p>';
  }

  /* ---------- Sự kiện ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-cls],[data-tab],[data-fq],[data-fs],[data-fc],[data-pet],[data-close],[data-ent],[data-pick],[data-choose],[data-pclose],[data-pair],[data-go-rev],[data-go-pair]');
    if (!t) return;
    const d = t.dataset;
    if (d.tab) { state.tab = d.tab; closePet(); writeHash(); return showTab(); }
    if (d.fq) { state.fq = +d.fq; renderFilters(); return renderGrid(); }
    if (d.fs) { state.fs = d.fs; renderFilters(); return renderGrid(); }
    if (d.fc !== undefined) { state.fc = +d.fc; return renderEnts(); }
    if (d.pclose !== undefined) return closePicker();
    if (d.close !== undefined) return closePet();
    if (d.choose) { state[pickFor] = +d.choose; closePicker(); writeHash(); return renderBreed(); }
    if (d.pick) return openPicker(d.pick);
    if (d.ent) {
      const box = $(d.box || 'einfo');
      document.querySelectorAll('.pb-pill.on').forEach(x => x.classList.remove('on'));
      t.classList.add('on'); box.hidden = false; return showEnt(+d.ent, box);
    }
    if (d.cls) { state.cls = d.cls; writeHash(curPet); if (curPet) renderTip(curPet); if (state.tab === 'xep-hang') renderRank(); return; }
    if (d.pair) { [state.a, state.b] = d.pair.split('-').map(Number); writeHash(); renderBreed();
      return $('pickA').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    if (d.goRev || d.goPair) {
      if (d.goRev) state.t = +d.goRev; else { state.a = +d.goPair; state.b = 0; }
      closePet(); state.tab = 'lai-tao'; writeHash(); showTab();
      return (d.goRev ? $('pickT') : $('pickA')).scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (d.pet) return openPet(+d.pet);
  });
  $('q').addEventListener('input', e => { state.q = e.target.value; renderGrid(); });
  $('qe').addEventListener('input', e => { state.qe = e.target.value; renderEnts(); });
  $('nA').addEventListener('change', e => { state.nA = +e.target.value; renderBreed(); });
  $('nB').addEventListener('change', e => { state.nB = +e.target.value; renderBreed(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('picker').hidden) closePicker(); else closePet(); } });
  addEventListener('hashchange', () => { const p = readHash(); closePicker(); if (p) openPet(p); else closePet(); showTab(); });

  const first = readHash();
  renderFilters(); renderGrid(); renderEggs(); showTab();
  if (first) openPet(first);
})();
