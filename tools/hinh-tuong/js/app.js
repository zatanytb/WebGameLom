/* Hình Tượng – dữ liệu: js/data.js (HT, tự sinh bằng genhinhtuong.py). Chỉ hiển thị, không tính toán. */
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = (a, v) => HT.attrs[a][1] ? (v / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + '%' : v.toLocaleString('vi-VN');
  const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase();
  const rgb = c => `rgb(${c.join(',')})`;
  const LIST = { tt: HT.fashion, dh: HT.titles, kh: HT.frames };
  $('nTt').textContent = HT.fashion.length; $('nDh').textContent = HT.titles.length; $('nKh').textContent = HT.frames.length;

  let tab = 'tt', stat = '';
  const statIds = [...new Set(HT.fashion.flatMap(f => f.stats[0]?.map(s => s[0]) || []))];
  $('statSeg').innerHTML = `<button data-s="" class="on">Tất cả</button>` + statIds.map(a => `<button data-s="${a}">${esc(HT.attrs[a][0].replace(' toàn trận', ''))}</button>`).join('');

  const cardTt = f => {
    const first = f.stats[0] || [], last = f.stats[f.stats.length - 1] || [];
    return `<article class="ht-card tt">
      <div class="ht-ic">${f.img ? `<img src="img/tt/${f.id}.webp" alt="" loading="lazy">` : '<span>?</span>'}</div>
      <div class="ht-info"><h3>${esc(f.name)}</h3>
        ${last.map(([a, v], i) => `<div class="ht-stat"><span>${esc(HT.attrs[a][0])}</span><b>+${fmt(a, first[i]?.[1] ?? 0)} <i>→</i> +${fmt(a, v)}</b></div>`).join('')
          || '<div class="ht-stat none">Không có chỉ số sở hữu</div>'}
        ${f.stats.length ? `<small>Sao 1 → sao ${f.stats.length} · cần ${f.pieces} vật phẩm "${esc(f.name)}"</small>` : ''}
      </div></article>`;
  };
  const cardDh = t => `<article class="ht-card dh">
      <div class="ht-ban">${t.img ? `<img src="img/dh/${t.id}.webp" alt="" loading="lazy">` : ''}
        ${t.col ? `<span class="ht-tn${t.name.length > 14 ? ' xl' : t.name.length > 10 ? ' l' : ''}" style="--c1:${rgb(t.col[0])};--c2:${rgb(t.col[1])};--c3:${rgb(t.col[2])}">${esc(t.name)}</span>` : ''}</div>
      <h3>${esc(t.name)}</h3>${t.how ? `<p>${esc(t.how)}</p>` : ''}</article>`;
  const cardKh = k => `<article class="ht-card kh">
      <div class="ht-fr">${k.img ? `<img src="img/kh/${k.id}.webp" alt="" loading="lazy">` : ''}</div>
      <h3>${esc(k.name)}${k.vip ? ' <em>VIP</em>' : ''}</h3>${k.how ? `<p>${esc(k.how)}</p>` : ''}</article>`;

  function render() {
    const q = norm($('q').value.trim());
    let list = LIST[tab].filter(x => !q || norm(x.name + ' ' + (x.how || '')).includes(q));
    if (tab === 'tt' && stat) list = list.filter(f => f.stats[0]?.some(s => String(s[0]) === stat));
    const card = { tt: cardTt, dh: cardDh, kh: cardKh }[tab];
    $('grid').className = `ht-grid g-${tab}`;
    $('grid').innerHTML = list.map(card).join('');
    $('empty').hidden = list.length > 0;
  }
  function showTab(t) {
    tab = t;
    document.querySelectorAll('#tabs button').forEach(b => { const on = b.dataset.tab === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    $('statSeg').hidden = t !== 'tt';
    history.replaceState(null, '', '#' + t);
    render();
  }
  $('tabs').onclick = e => { const b = e.target.closest('button[data-tab]'); if (b) showTab(b.dataset.tab); };
  $('statSeg').onclick = e => { const b = e.target.closest('button[data-s]'); if (!b) return; stat = b.dataset.s;
    $('statSeg').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); render(); };
  $('q').oninput = render;
  const TABS = ['tt', 'dh', 'kh'];
  const h = location.hash.slice(1);
  showTab(TABS.includes(h) ? h : 'tt');
  window.addEventListener('hashchange', () => { const t = location.hash.slice(1); if (TABS.includes(t)) showTab(t); });
})();
