/* =====================================================================
   Trang Hỏi đáp (công khai, chỉ đọc)
   Dữ liệu lấy từ data/faq-data.js (window.FAQ_DATA)
   ===================================================================== */
(() => {
  const D = window.FAQ_DATA || { categories: [], items: [] };
  const $ = id => document.getElementById(id);
  const listEl = $('list'), catsEl = $('cats'), qEl = $('q');
  let cat = 'all', open = new Set();

  const catOf = id => D.categories.find(c => c.id === id) || { name: 'Khác', icon: '•' };
  // Câu ghim lên đầu, sau đó câu mới nhất
  const items = [...D.items].sort((a, b) => (b.pinned - a.pinned) || String(b.date).localeCompare(String(a.date)));

  function matches(it, words) {
    if (!words.length) return true;
    const hay = FAQ.fold(it.q + ' ' + FAQ.plain(it.a) + ' ' + catOf(it.cat).name);
    return words.every(w => hay.includes(w));
  }
  // Tô sáng từ khoá trong câu hỏi (so khớp không dấu)
  function highlight(text, words) {
    if (!words.length) return FAQ.esc(text);
    const f = FAQ.fold(text);
    const marks = Array(text.length).fill(false);
    words.forEach(w => { let i = f.indexOf(w); while (i >= 0) { for (let k = i; k < i + w.length; k++) marks[k] = true; i = f.indexOf(w, i + 1); } });
    let out = '', on = false;
    [...text].forEach((ch, i) => { if (marks[i] !== on) { out += marks[i] ? '<mark>' : '</mark>'; on = marks[i]; } out += FAQ.esc(ch); });
    return out + (on ? '</mark>' : '');
  }

  function renderCats() {
    const count = id => D.items.filter(it => id === 'all' || it.cat === id).length;
    const cats = [{ id: 'all', name: 'Tất cả', icon: '✳' }, ...D.categories.filter(c => count(c.id))];
    catsEl.innerHTML = cats.map(c => `<button data-c="${c.id}" class="${cat === c.id ? 'on' : ''}"><span>${c.icon}</span>${FAQ.esc(c.name)}<small>${count(c.id)}</small></button>`).join('');
  }

  function renderList() {
    const words = FAQ.fold(qEl.value).split(/\s+/).filter(Boolean);
    const shown = items.filter(it => (cat === 'all' || it.cat === cat) && matches(it, words));
    if (!shown.length) {
      listEl.innerHTML = `<div class="faq-empty"><div>🔍</div><b>Chưa có câu hỏi phù hợp</b><p>Thử từ khoá khác, hoặc hỏi trực tiếp Zatan ở bên dưới.</p></div>`;
      return;
    }
    // Đang tìm kiếm thì mở sẵn các câu khớp
    listEl.innerHTML = shown.map(it => {
      const c = catOf(it.cat), isOpen = open.has(it.id) || (words.length && shown.length <= 3);
      return `<article class="faq-item ${isOpen ? 'open' : ''} ${it.pinned ? 'pinned' : ''}" id="${FAQ.esc(it.id)}">
        <button class="faq-q" data-id="${FAQ.esc(it.id)}" aria-expanded="${!!isOpen}">
          <span class="faq-cat" title="${FAQ.esc(c.name)}">${c.icon}</span>
          <span class="faq-qt">${it.pinned ? '<em>📌 Nổi bật</em>' : ''}${highlight(it.q, words)}</span>
          <i class="faq-chev"></i>
        </button>
        <div class="faq-a"><div class="faq-a-in">
          <div class="faq-body">${FAQ.render(it.a)}</div>
          <div class="faq-meta"><span>${FAQ.esc(c.name)}${it.date ? ' · cập nhật ' + FAQ.fmtDate(it.date) : ''}</span>
            <button class="faq-link" data-link-id="${FAQ.esc(it.id)}">🔗 Sao chép link câu này</button></div>
        </div></div>
      </article>`;
    }).join('');
  }

  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 1800); }
  async function copy(txt) { try { await navigator.clipboard.writeText(txt); return true; } catch (e) { return false; } }

  catsEl.onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; renderCats(); renderList(); };
  qEl.oninput = () => renderList();
  listEl.onclick = async e => {
    const l = e.target.closest('[data-link-id]');
    if (l) { const url = location.href.split('#')[0] + '#' + l.dataset.linkId;
      toast(await copy(url) ? 'Đã sao chép link – gửi cho viewer là xong!' : url); return; }
    const q = e.target.closest('.faq-q'); if (!q) return;
    const id = q.dataset.id, art = q.closest('.faq-item');
    const now = !art.classList.contains('open');
    art.classList.toggle('open', now); q.setAttribute('aria-expanded', now);
    now ? open.add(id) : open.delete(id);
    history.replaceState(null, '', now ? '#' + id : location.pathname);
  };
  // Phím "/" để nhảy vào ô tìm kiếm
  document.addEventListener('keydown', e => { if (e.key === '/' && document.activeElement !== qEl) { e.preventDefault(); qEl.focus(); } });

  // Mở link dạng .../hoi-dap/#id-cau-hoi → mở và cuộn tới câu đó
  function openFromHash() {
    const id = decodeURIComponent(location.hash.slice(1)); if (!id || !D.items.some(it => it.id === id)) return;
    cat = 'all'; qEl.value = ''; open.add(id); renderCats(); renderList();
    const el = document.getElementById(id); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); }
  }
  window.addEventListener('hashchange', openFromHash);

  $('updated').textContent = D.updated ? `${D.items.length} câu hỏi · cập nhật lần cuối ${FAQ.fmtDate(D.updated)}` : '';
  renderCats(); renderList(); openFromHash();
})();
