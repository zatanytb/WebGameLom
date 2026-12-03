/* =====================================================================
   Trang soạn Hỏi đáp – chạy hoàn toàn trên trình duyệt của chủ kênh.
   Kết quả là file data/faq-data.js; web thật chỉ đổi khi file đó được cập nhật.
   ===================================================================== */
(() => {
  const DRAFT = 'zatan_faq_draft_v1';
  const $ = id => document.getElementById(id);
  const clone = o => JSON.parse(JSON.stringify(o));
  const today = () => new Date().toISOString().slice(0, 10);

  let data, sel = 0, dirty = false;
  function load() {
    try { const d = JSON.parse(localStorage.getItem(DRAFT)); if (d && d.items) { data = d; dirty = true; return; } } catch (e) {}
    data = clone(window.FAQ_DATA || { updated: today(), categories: [], items: [] });
  }
  function saveDraft() { dirty = true; try { localStorage.setItem(DRAFT, JSON.stringify(data)); } catch (e) {} showDirty(); }
  function showDirty() { $('dirty').textContent = dirty ? '● Có thay đổi chưa lưu vào file' : '✓ Đã khớp với file'; }
  function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2000); }

  /* ---------- Danh sách câu hỏi ---------- */
  const catOf = id => data.categories.find(c => c.id === id) || { icon: '•', name: 'Chưa chọn' };
  function renderList() {
    $('elist').innerHTML = data.items.length ? data.items.map((it, i) => `
      <div class="ed-li ${i === sel ? 'on' : ''}" data-i="${i}">
        <span class="ic">${catOf(it.cat).icon}</span>
        <span class="t">${it.pinned ? '📌 ' : ''}${FAQ.esc(it.q || '(Chưa có câu hỏi)')}</span>
        <span class="mv"><button data-up="${i}" title="Lên">▲</button><button data-down="${i}" title="Xuống">▼</button></span>
      </div>`).join('') : '<div class="ed-help">Chưa có câu hỏi nào. Bấm “＋ Câu hỏi mới”.</div>';
  }
  $('elist').onclick = e => {
    const up = e.target.closest('[data-up]'), dn = e.target.closest('[data-down]');
    if (up || dn) {
      const i = +(up || dn).dataset[up ? 'up' : 'down'], j = up ? i - 1 : i + 1;
      if (j < 0 || j >= data.items.length) return;
      [data.items[i], data.items[j]] = [data.items[j], data.items[i]];
      if (sel === i) sel = j; else if (sel === j) sel = i;
      saveDraft(); renderAll(); return;
    }
    const li = e.target.closest('[data-i]'); if (li) { sel = +li.dataset.i; renderAll(); }
  };
  $('add').onclick = () => {
    data.items.unshift({ _new: true, id: '', cat: data.categories[0]?.id || '', pinned: false, date: today(), q: '', a: '' });
    sel = 0; saveDraft(); renderAll(); document.querySelector('#fq')?.focus();
  };

  /* ---------- Danh mục ---------- */
  function renderCats() {
    $('ecats').innerHTML = data.categories.map((c, i) => `
      <div class="ed-cat"><input class="ic" data-ci="${i}" data-f="icon" value="${FAQ.esc(c.icon)}" maxlength="4">
        <input class="nm" data-ci="${i}" data-f="name" value="${FAQ.esc(c.name)}">
        <button class="ed-btn sm danger" data-cdel="${i}" title="Xoá danh mục">✕</button></div>`).join('');
  }
  $('ecats').oninput = e => { const el = e.target.closest('[data-ci]'); if (!el) return;
    data.categories[+el.dataset.ci][el.dataset.f] = el.value; saveDraft(); renderList(); renderForm(true); };
  $('ecats').onclick = e => { const b = e.target.closest('[data-cdel]'); if (!b) return;
    const c = data.categories[+b.dataset.cdel], n = data.items.filter(it => it.cat === c.id).length;
    if (n) return toast(`Danh mục đang có ${n} câu hỏi – hãy chuyển chúng sang danh mục khác trước`);
    data.categories.splice(+b.dataset.cdel, 1); saveDraft(); renderAll(); };
  $('addCat').onclick = async () => { const name = (await zPrompt('Tên danh mục mới:', '', { title: 'Thêm danh mục', okText: 'Thêm' }))?.trim(); if (!name) return;
    let id = FAQ.slug(name); while (data.categories.some(c => c.id === id)) id += '-2';
    data.categories.push({ id, name, icon: '📌' }); saveDraft(); renderAll(); };

  /* ---------- Form soạn câu hỏi ---------- */
  function renderForm(keepFocus) {
    const it = data.items[sel], f = $('form');
    if (!it) { f.innerHTML = '<div class="ed-help">Chọn một câu hỏi bên trái hoặc tạo câu hỏi mới.</div>'; return; }
    if (keepFocus && f.querySelector('#fq')) { renderPreview(); f.querySelector('#fcat').innerHTML = catOptions(it); return; }
    f.innerHTML = `
      <div class="ed-row">
        <label>Danh mục<select id="fcat">${catOptions(it)}</select></label>
        <label class="ed-check"><input type="checkbox" id="fpin" ${it.pinned ? 'checked' : ''}> Ghim lên đầu (Nổi bật)</label>
      </div>
      <label>Câu hỏi<input id="fq" value="${FAQ.esc(it.q)}" placeholder="Ví dụ: Tân thủ nên nâng gì trước?"></label>
      <label>Câu trả lời
        <div class="ed-tools">
          <button class="ed-btn sm" data-wrap="**">B</button>
          <button class="ed-btn sm" data-line="- ">• Gạch đầu dòng</button>
          <button class="ed-btn sm" data-line="1. ">1. Danh sách số</button>
          <button class="ed-btn sm" data-line="> ">💡 Mẹo</button>
          <button class="ed-btn sm" data-link="1">🔗 Link</button>
        </div>
        <textarea id="fa" placeholder="Viết câu trả lời…">${FAQ.esc(it.a)}</textarea>
      </label>
      <div class="ed-help">Cách viết: <code>**chữ đậm**</code> · <code>*nghiêng*</code> · <code>[tên link](https://...)</code> ·
        dòng bắt đầu bằng <code>- </code> là gạch đầu dòng · <code>1. </code> là danh sách số · <code>&gt; </code> là ô mẹo. Để trống 1 dòng để xuống đoạn mới.</div>
      <div class="ed-row" style="justify-content:space-between">
        <span class="ed-help">Mã câu hỏi (dùng trong link): <code id="fid">${FAQ.esc(it.id || '(tự tạo khi lưu)')}</code> · cập nhật ${FAQ.fmtDate(it.date)}</span>
        <button class="ed-btn danger sm" id="fdel">🗑 Xoá câu hỏi này</button>
      </div>
      <div class="ed-h" style="margin:6px 0 0">Xem trước</div>
      <div class="ed-preview" id="fprev"></div>`;
    renderPreview();
  }
  const catOptions = it => data.categories.map(c => `<option value="${c.id}" ${c.id === it.cat ? 'selected' : ''}>${c.icon} ${FAQ.esc(c.name)}</option>`).join('');
  function renderPreview() {
    const it = data.items[sel], c = catOf(it.cat);
    $('fprev').innerHTML = `<article class="faq-item open ${it.pinned ? 'pinned' : ''}">
      <div class="faq-q"><span class="faq-cat">${c.icon}</span><span class="faq-qt">${it.pinned ? '<em>📌 Nổi bật</em>' : ''}${FAQ.esc(it.q || 'Câu hỏi…')}</span></div>
      <div class="faq-a"><div class="faq-a-in"><div class="faq-body">${FAQ.render(it.a) || '<p style="opacity:.5">Câu trả lời…</p>'}</div></div></div></article>`;
  }
  // Gõ tới đâu cập nhật tới đó
  $('form').oninput = e => {
    const it = data.items[sel]; if (!it) return;
    // Câu mới: mã link tạo theo câu hỏi. Câu đã đăng: giữ nguyên mã để link cũ không bị hỏng.
    if (e.target.id === 'fq') { it.q = e.target.value; if (it._new) it.id = FAQ.slug(it.q); $('fid').textContent = it.id || '(tự tạo khi lưu)'; }
    if (e.target.id === 'fa') it.a = e.target.value;
    if (e.target.id === 'fcat') it.cat = e.target.value;
    if (e.target.id === 'fpin') it.pinned = e.target.checked;
    it.date = today(); saveDraft(); renderList(); renderPreview();
  };
  $('form').onchange = e => { if (e.target.id === 'fcat' || e.target.id === 'fpin') $('form').oninput(e); };
  $('form').onclick = async e => {
    const ta = $('fa'); if (!ta) return;
    const b = e.target.closest('[data-wrap],[data-line],[data-link]');
    if (b) {
      e.preventDefault();
      const s = ta.selectionStart, en = ta.selectionEnd, v = ta.value, picked = v.slice(s, en);
      let ins;
      if (b.dataset.wrap) ins = b.dataset.wrap + (picked || 'chữ đậm') + b.dataset.wrap;
      else if (b.dataset.line) ins = (s && v[s - 1] !== '\n' ? '\n' : '') + (picked || 'nội dung').split('\n').map(l => b.dataset.line + l).join('\n');
      else { const url = (await zPrompt('Dán đường link:', 'https://', { title: 'Chèn link', okText: 'Chèn' }))?.trim(); if (!url || url === 'https://') return; ins = `[${picked || 'tên link'}](${url})`; }
      ta.setRangeText(ins, s, en, 'end'); ta.focus(); ta.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (e.target.id === 'fdel') {
      if (!await zConfirm(`Xoá câu hỏi “${data.items[sel]?.q || '(chưa có câu hỏi)'}”?`, { title: 'Xoá câu hỏi', okText: 'Xoá', danger: true })) return;
      data.items.splice(sel, 1); sel = Math.max(0, sel - 1); saveDraft(); renderAll();
    }
  };

  /* ---------- Xuất file ---------- */
  function finalize() {
    // Mỗi câu phải có mã riêng (dùng trong link chia sẻ)
    const seen = new Set();
    data.items.forEach(it => { let id = it.id || FAQ.slug(it.q); while (seen.has(id)) id += '-2'; it.id = id; it._new = false; seen.add(id); });
    data.items = data.items.filter(it => it.q.trim());
    data.updated = today();
    const clean = { updated: data.updated, categories: data.categories,
      items: data.items.map(({ id, cat, pinned, date, q, a }) => ({ id, cat, pinned: !!pinned, date, q, a })) };
    return `/* =====================================================================
   DỮ LIỆU HỎI ĐÁP – Zatan Gaming
   ---------------------------------------------------------------------
   File này do trang soạn thảo (tools/hoi-dap/soan-thao.html) tạo ra.
   Chỉ người có quyền sửa mã nguồn web mới đăng/sửa được câu hỏi.
   Cách viết câu trả lời:
     **chữ đậm**   *chữ nghiêng*   [tên link](https://...)
     - gạch đầu dòng      1. danh sách số      > mẹo / lưu ý
   ===================================================================== */
window.FAQ_DATA = ${JSON.stringify(clean, null, 2)};
`;
  }
  function done(msg) { dirty = false; try { localStorage.removeItem(DRAFT); } catch (e) {} showDirty(); renderAll(); toast(msg); }
  $('saveFile').onclick = async () => {
    const code = finalize();
    if (!window.showSaveFilePicker) { download(code); return; }
    try {
      const h = await showSaveFilePicker({ suggestedName: 'faq-data.js', types: [{ description: 'JavaScript', accept: { 'text/javascript': ['.js'] } }] });
      const w = await h.createWritable(); await w.write(code); await w.close();
      done('Đã lưu vào file – đưa lên web là mọi người thấy câu hỏi mới');
    } catch (e) { if (e.name !== 'AbortError') toast('Không lưu được: ' + e.message); }
  };
  function download(code) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([code], { type: 'text/javascript' })); a.download = 'faq-data.js'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    done('Đã tải faq-data.js – chép đè vào tools/hoi-dap/data/');
  }
  $('download').onclick = () => download(finalize());
  $('copyCode').onclick = async () => { const code = finalize();
    let ok = false;
    try { await navigator.clipboard.writeText(code); ok = true; }
    catch (e) { const ta = document.createElement('textarea'); ta.value = code; document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (_) {} ta.remove(); }
    toast(ok ? 'Đã sao chép toàn bộ mã file faq-data.js' : 'Không sao chép được – hãy dùng nút "Tải file"'); };
  $('discard').onclick = async () => { if (!await zConfirm('Bỏ toàn bộ thay đổi chưa lưu và tải lại từ file?', { title: 'Bỏ bản nháp', okText: 'Bỏ nháp', danger: true })) return;
    try { localStorage.removeItem(DRAFT); } catch (e) {} dirty = false; data = clone(window.FAQ_DATA); sel = 0; showDirty(); renderAll(); };
  window.addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  function renderAll() { renderList(); renderCats(); renderForm(); }
  load(); showDirty(); renderAll();
})();
