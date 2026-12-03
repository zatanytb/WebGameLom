/* =====================================================================
   Hàm dùng chung cho trang Hỏi đáp và trang soạn thảo:
   chuyển câu trả lời dạng văn bản đơn giản (markdown rút gọn) thành HTML an toàn.
   ===================================================================== */
const FAQ = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Chỉ cho phép link http(s), mailto hoặc đường dẫn tương đối trong web
  const safeUrl = u => /^(https?:\/\/|mailto:|\.{0,2}\/|#)/i.test(u) || /^[\w\-./]+(\.html)?(#.*)?$/.test(u) ? u : '#';

  function inline(s) {
    let t = esc(s);
    t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
    t = t.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    t = t.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>');
    t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, txt, url) => {
      const u = safeUrl(url.replace(/&amp;/g, '&'));
      const ext = /^https?:/i.test(u);
      return `<a href="${esc(u)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${txt}</a>`;
    });
    return t;
  }

  // Khối: đoạn văn, "- " danh sách, "1. " danh sách số, "> " ô mẹo
  function render(md) {
    const lines = String(md || '').replace(/\r/g, '').split('\n');
    let html = '', i = 0;
    while (i < lines.length) {
      const l = lines[i];
      if (!l.trim()) { i++; continue; }
      if (/^\s*[-•]\s+/.test(l)) {
        let items = '';
        while (i < lines.length && /^\s*[-•]\s+/.test(lines[i])) items += `<li>${inline(lines[i++].replace(/^\s*[-•]\s+/, ''))}</li>`;
        html += `<ul>${items}</ul>`;
      } else if (/^\s*\d+[.)]\s+/.test(l)) {
        let items = '';
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) items += `<li>${inline(lines[i++].replace(/^\s*\d+[.)]\s+/, ''))}</li>`;
        html += `<ol>${items}</ol>`;
      } else if (/^\s*>\s?/.test(l)) {
        const buf = [];
        while (i < lines.length && /^\s*>\s?/.test(lines[i])) buf.push(inline(lines[i++].replace(/^\s*>\s?/, '')));
        html += `<div class="faq-tip"><span>💡</span><div>${buf.join('<br>')}</div></div>`;
      } else {
        const buf = [];
        while (i < lines.length && lines[i].trim() && !/^\s*([-•]|\d+[.)]|>)\s?/.test(lines[i])) buf.push(inline(lines[i++]));
        html += `<p>${buf.join('<br>')}</p>`;
      }
    }
    return html;
  }

  // Bỏ dấu tiếng Việt để tìm kiếm không phân biệt dấu
  const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const plain = md => String(md || '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`>#]/g, '');
  const slug = s => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || ('cau-hoi-' + Date.now().toString(36));
  const fmtDate = d => { if (!d) return ''; const [y, m, day] = d.split('-'); return `${day}/${m}/${y}`; };

  return { esc, inline, render, fold, plain, slug, fmtDate };
})();
