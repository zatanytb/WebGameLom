/* =====================================================================
   Đánh Giá Trang Bị – vẽ tab, chọn hệ, bảng tier, thẻ trang bị, bảng chi tiết
   Trạng thái nằm trên link: #<loại>/<hệ>  (vd #thu-cuoi/kiem) → gửi link là người nhận thấy đúng bảng
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Tô màu các con số trong mô tả kỹ năng (10%, 1500%, 15 lần…) cho dễ đọc
  const fmtDesc = s => esc(s).replace(/(\d+(?:[.,]\d+)?\s?%|\d+\s(?:lần|giây))/g, '<b class="dg-num">$1</b>');
  const tierKey = t => t === 'S+' ? 'sp' : t.toLowerCase();
  const CAT_ICON = {
    'than-khi': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.5 3.5l6 6-9 9-4-1-1-4z"/><path d="M4 20l3.5-3.5"/></svg>',
    'thu-cuoi': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 18c2-5 5-8 10-8l3-4 1 4 3 2-2 2h-3l-2 4"/><path d="M7 18v2M14 18v2"/></svg>',
    'canh':     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 7C9 3 3 3 2 6c2 0 3 2 2 4 2 0 3 2 2 4 3 0 5-2 6-7z"/><path d="M12 7c3-4 9-4 10-1-2 0-3 2-2 4-2 0-3 2-2 4-3 0-5-2-6-7z"/></svg>',
  };

  const state = { cat: DG_CATS[0].id, cls: DG_CLASSES[0].id, q: '', sort: 'new' };
  const itemsOf = cat => DG_ITEMS.filter(i => i.cat === cat);
  const clsOf = id => DG_CLASSES.find(c => c.id === id);
  const catOf = id => DG_CATS.find(c => c.id === id);

  function readHash() {
    const [c, k] = decodeURIComponent(location.hash.slice(1)).split('/');
    if (catOf(c)) state.cat = c;
    if (clsOf(k)) state.cls = k;
  }
  const writeHash = () => history.replaceState(null, '', `#${state.cat}/${state.cls}`);

  function renderCats() {
    $('cats').innerHTML = DG_CATS.map(c => `
      <button class="${c.id === state.cat ? 'on' : ''}" data-cat="${c.id}">
        <i>${CAT_ICON[c.id]}</i><span>${c.name}</span><small>${itemsOf(c.id).length}</small></button>`).join('');
  }
  function renderClasses() {
    $('classes').innerHTML = DG_CLASSES.map(c => `
      <button class="${c.id === state.cls ? 'on' : ''}" data-cls="${c.id}" style="--cc:${c.color}"><i></i>${c.name}</button>`).join('');
  }

  // icon: false = chưa có ảnh kỹ năng → ô giữ chỗ;  art: false = chưa có ảnh lớn → dùng ảnh kỹ năng thay
  const skillImg = it => it.icon === false
    ? `<i class="dg-noimg" aria-hidden="true">${esc(it.name.charAt(0))}</i>`
    : `<img src="img/${it.id}-skill.png" alt="" loading="lazy">`;
  const artImg = (it, alt = '') => it.art === false
    ? (it.icon === false ? `<i class="dg-noimg big" aria-hidden="true">${esc(it.name.charAt(0))}</i>`
                         : `<img class="fb" src="img/${it.id}-skill.png" alt="${esc(alt)}" loading="lazy">`)
    : `<img src="img/${it.id}.jpg" alt="${esc(alt)}" loading="lazy">`;

  const tile = it => `
    <button class="dg-tile" data-item="${it.id}" title="${esc(it.name)}">
      ${skillImg(it)}<span>${esc(it.name)}</span></button>`;

  function renderBoard() {
    const list = itemsOf(state.cat), cls = clsOf(state.cls);
    const rows = DG_TIERS.map(t => {
      const its = list.filter(i => i.tier && i.tier[state.cls] === t);
      return `<div class="dg-row t-${tierKey(t)}"><div class="dg-tier">${t}</div>
        <div class="dg-items">${its.length ? its.map(tile).join('') : '<em>Chưa có trang bị</em>'}</div></div>`;
    });
    const unrated = list.filter(i => !i.tier || !DG_TIERS.includes(i.tier[state.cls]));
    if (unrated.length) rows.push(`<div class="dg-row t-none"><div class="dg-tier">?</div>
      <div class="dg-items">${unrated.map(tile).join('')}</div></div>`);
    $('board').style.setProperty('--cc', cls.color);
    $('board').innerHTML = `
      <header class="dg-board-h"><span><i></i>${esc(catOf(state.cat).name)} · <b>${esc(cls.name)}</b></span>
        <small>${list.length} trang bị</small></header>
      ${list.length ? rows.join('') : '<p class="dg-empty">Chưa có trang bị nào trong mục này.</p>'}`;
  }

  const badge = t => t ? `<b class="dg-badge t-${tierKey(t)}">${t}</b>` : '<b class="dg-badge t-none">–</b>';
  // Món mới ra trước (theo release 'YYYY-MM-DD'); món không có ngày (món gốc) xuống cuối, giữ thứ tự sẵn có
  const today = new Date().toISOString().slice(0, 10);
  const byNewest = list => list.map((it, i) => [it, i])
    .sort(([a, i], [b, j]) => (b.release || '').localeCompare(a.release || '') || i - j).map(([it]) => it);
  const relLabel = it => {
    if (!it.release) return '';
    const [y, m, d] = it.release.split('-');
    return it.release > today ? `<span class="dg-rel soon">Sắp ra · ${d}/${m}/${y}</span>`
                              : `<span class="dg-rel">${d}/${m}/${y}</span>`;
  };
  // Tìm theo tên: bỏ dấu + không phân biệt hoa thường ("soi lua" khớp "Sói Ma Lửa Cháy")
  const fold = s => String(s).replace(/[đĐ]/g, 'd').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const SORTS = {
    new: byNewest,
    old: list => byNewest(list).reverse(),
    name: list => [...list].sort((a, b) => a.name.localeCompare(b.name, 'vi')),
  };
  function renderCards() {
    $('allName').textContent = catOf(state.cat).name;
    const all = itemsOf(state.cat);
    const words = fold(state.q).split(/\s+/).filter(Boolean);
    const list = SORTS[state.sort](all.filter(it => { const n = fold(it.name); return words.every(w => n.includes(w)); }));
    $('count').textContent = words.length ? `${list.length} / ${all.length} trang bị` : `${all.length} trang bị`;
    document.querySelectorAll('#sort [data-sort]').forEach(b => b.classList.toggle('on', b.dataset.sort === state.sort));
    $('cards').innerHTML = list.map(it => `
      <button class="dg-card" data-item="${it.id}">
        <div class="dg-card-art">${artImg(it)}${relLabel(it)}</div>
        <div class="dg-card-body">
          <h3>${esc(it.name)}</h3>
          <p class="dg-own">${esc(it.own.stat)} <b>+${esc(it.own.value)}</b></p>
          <div class="dg-mini">${DG_CLASSES.map(c => `<span class="${c.id === state.cls ? 'on' : ''}" style="--cc:${c.color}">${badge(it.tier && it.tier[c.id])}<small>${c.name}</small></span>`).join('')}</div>
        </div></button>`).join('') || `<p class="dg-empty">${words.length
          ? `Không tìm thấy trang bị nào khớp “${esc(state.q.trim())}”.` : 'Chưa có trang bị nào trong mục này.'}</p>`;
  }

  function render() {
    renderCats(); renderClasses(); renderBoard(); renderCards(); writeHash();
  }

  /* ---------- Bảng chi tiết ---------- */
  let lastFocus = null;
  function openItem(id) {
    const it = DG_ITEMS.find(i => i.id === id); if (!it) return;
    const cat = catOf(it.cat);
    $('sheet').innerHTML = `
      <button class="dg-x" data-close aria-label="Đóng">✕</button>
      <div class="dg-art">${artImg(it, it.name)}
        <div class="dg-art-cap"><span class="dg-chip">${esc(cat.name)}</span><h3>${esc(it.name)}</h3></div></div>
      <div class="dg-sheet-body">
        <section class="dg-blk"><h4>Kỹ năng thêm</h4>
          <div class="dg-skill">${skillImg(it)}<b>${esc(it.skill.name)}</b></div>
          <p class="dg-desc clamp" id="desc">${fmtDesc(it.skill.desc)}</p>
          <button class="dg-more" id="more" hidden>Xem đầy đủ <i>▾</i></button></section>
        <section class="dg-blk"><h4>${esc(cat.ownLabel)} <small>· 1 sao</small></h4>
          <div class="dg-ownbig"><span>${esc(it.own.stat)}</span><b>+${esc(it.own.value)}</b></div></section>
        <section class="dg-blk"><h4>Xếp hạng theo hệ</h4>
          <div class="dg-tiergrid">${DG_CLASSES.map(c => `<div class="${c.id === state.cls ? 'on' : ''}" style="--cc:${c.color}">
            <span><i></i>${c.name}</span>${badge(it.tier && it.tier[c.id])}</div>`).join('')}</div></section>
        ${it.note ? `<section class="dg-blk"><h4>Nhận xét</h4><p class="dg-note">${esc(it.note)}</p></section>` : ''}
      </div>`;
    lastFocus = document.activeElement;
    $('modal').hidden = false;
    // Mô tả dài: thu gọn còn vài dòng, có nút "Xem đầy đủ" → món nào hiển thị cũng gọn như nhau
    const desc = $('desc'), more = $('more');
    more.hidden = desc.scrollHeight <= desc.clientHeight + 2;
    more.onclick = () => { const open = desc.classList.toggle('clamp') === false;
      more.innerHTML = open ? 'Thu gọn <i>▴</i>' : 'Xem đầy đủ <i>▾</i>'; };
    document.documentElement.classList.add('dg-lock');
    $('sheet').querySelector('.dg-x').focus();
  }
  function closeItem() {
    if ($('modal').hidden) return;
    $('modal').hidden = true;
    document.documentElement.classList.remove('dg-lock');
    lastFocus && lastFocus.focus && lastFocus.focus();
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-cat],[data-cls],[data-item],[data-close],[data-sort]');
    if (!t) return;
    if (t.dataset.sort) { state.sort = t.dataset.sort; return renderCards(); }
    if (t.dataset.close !== undefined) return closeItem();
    if (t.dataset.item) return openItem(t.dataset.item);
    if (t.dataset.cat) state.cat = t.dataset.cat;
    if (t.dataset.cls) state.cls = t.dataset.cls;
    render();
  });
  $('q').addEventListener('input', e => { state.q = e.target.value; renderCards(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeItem(); });
  addEventListener('hashchange', () => { readHash(); render(); });

  $('demo').hidden = !DG_CONFIG.demo;
  $('updated').textContent = DG_CONFIG.updated ? `Cập nhật ${DG_CONFIG.updated}` : '';
  readHash(); render();
})();
