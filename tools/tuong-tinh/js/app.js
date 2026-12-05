/* =====================================================================
   Tướng Tinh – dữ liệu: js/data.js (TT, tự sinh từ game bằng gentuongtinh.py)
   - frags[i] = mảnh cần để lên sao i+2 từ sao i+1 (Tướng Tinh nhận được có sẵn 1 sao, tối đa 10 sao).
   - attrs[i] / power[i] = thuộc tính sở hữu / lực chiến tại sao i+1 (không cộng dồn, đã là tổng).
   - s1 chủ chiến, s2 phụ chiến, dev phát triển: text chứa ##1, ##2… = vals[sao-1][n-1]; cost[sao-1] = COST.
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const nf = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
  const n = v => nf.format(v);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
  const C = Object.fromEntries(TT.cards.map(c => [c.id, c]));
  const QN = q => TT.quals[q];
  const STARS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const fmtA = (a, v) => TT.attrs[a][1] ? n(v / 100) + '%' : '+' + n(v);
  const typeTag = t => t ? `<span class="tg-tt t${t}">${esc(TT.types[t])}</span>` : '';
  const sum = a => a.reduce((x, y) => x + y, 0);
  // thuộc tính tại 1 sao: gộp ATK/HP/DEF cơ bản khi bằng nhau
  function attrText(list) {
    const pct = list.filter(([a]) => TT.attrs[a][1]), oth = list.filter(([a]) => !TT.attrs[a][1]);
    const out = [];
    if (pct.length > 1 && pct.every(([, v]) => v === pct[0][1]))
      out.push(pct.map(([a]) => TT.attrs[a][0].replace(' cơ bản', '')).join('/') + ' cơ bản +' + fmtA(pct[0][0], pct[0][1]));
    else pct.forEach(([a, v]) => out.push(TT.attrs[a][0] + ' +' + fmtA(a, v)));
    oth.forEach(([a, v]) => out.push(TT.attrs[a][0] + ' ' + fmtA(a, v)));
    return out.join(', ');
  }

  /* =================== THƯ VIỆN =================== */
  let qual = 0, type = 0;
  $('qualSeg').innerHTML = `<button data-q="0" class="on">Tất cả</button>` + [4, 3, 2, 1].map(q => `<button data-q="${q}" class="q${q}">${QN(q)}</button>`).join('');
  $('typeSeg').innerHTML = `<button data-t="0" class="on">Mọi loại</button>` + [1, 2, 3].map(t => `<button data-t="${t}" class="t${t}">${TT.types[t]}</button>`).join('');
  const card = c => `<button class="tg-c q${c.q}" data-c="${c.id}" title="${esc(c.name)}">
      <img src="img/${c.id}.webp?v=2" alt="" loading="lazy" width="180" height="263"><b>${esc(c.name)}</b>
      <span class="tg-tags">${c.s1 ? typeTag(c.s1.type) : '<span class="tg-tt">Không chủ chiến</span>'}</span>
      <small>Mảnh tới 10★: <em>${sum(c.frags)}</em></small></button>`;
  function renderLib() {
    const q = norm($('q').value.trim());
    $('lib').innerHTML = [4, 3, 2, 1].filter(x => !qual || x === qual).map(x => {
      const list = TT.cards.filter(c => c.q === x && (!type || c.s1?.type === type) && (!q || norm(c.name).includes(q)));
      if (!list.length) return '';
      return `<h2 class="tg-gh q${x}">${QN(x)} <small>(${list.length})</small></h2><div class="tg-grid">${list.map(card).join('')}</div>`;
    }).join('') || '<p class="tg-note" style="text-align:center">Không tìm thấy Tướng Tinh nào.</p>';
  }
  const seg = (el, attr, set) => el.onclick = e => { const b = e.target.closest(`button[data-${attr}]`); if (!b) return; set(+b.dataset[attr]);
    el.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); renderLib(); };
  seg($('qualSeg'), 'q', v => qual = v);
  seg($('typeSeg'), 't', v => type = v);
  $('q').oninput = renderLib;

  // tổng mảnh theo phẩm
  $('fragSum').innerHTML = `<div class="tg-sumg">${[1, 2, 3, 4].map(q => { const c = TT.cards.find(x => x.q === q);
    return `<div class="q${q}"><span class="tg-qt">${QN(q)}</span><b>${sum(c.frags)}</b><small>mảnh (1★ → 10★)</small></div>`; }).join('')}</div>
    <div class="tg-scroll"><table class="tg-tb"><thead><tr><th>Phẩm</th>${STARS.slice(0, 9).map(s => `<th>${s}→${s + 1}★</th>`).join('')}</tr></thead><tbody>
    ${[1, 2, 3, 4].map(q => { const c = TT.cards.find(x => x.q === q); return `<tr class="q${q}"><td><span class="tg-qt">${QN(q)}</span></td>${c.frags.map(f => `<td>${f}</td>`).join('')}</tr>`; }).join('')}
    </tbody></table></div>
    <p class="tg-note">Mọi Tướng Tinh cùng phẩm cần số mảnh giống nhau. ${[1, 2, 3].map(q => esc(TT.uni[q])).join(', ')} dùng được để tăng sao Tướng Tinh cùng phẩm; phẩm UR chỉ dùng mảnh cùng tên.</p>`;
  $('rules').textContent = TT.rules;

  /* =================== CHI TIẾT =================== */
  let cur = null, star = 10;
  // các tham số ##k có đổi theo sao, theo thứ tự xuất hiện trong câu → đánh số ①②③ để khớp với bảng
  const CIRC = '①②③④⑤⑥⑦⑧⑨';
  function varying(sk) {
    const order = [...new Set([...sk.text.matchAll(/##(\d+)/g)].map(m => +m[1]))];
    return order.filter(k => { const col = sk.vals.map(v => v[k - 1]); return col.some(x => x !== col[0]); });
  }
  // thay ##k bằng giá trị ở sao đang chọn (+ mức tăng so với sao trước)
  function fill(sk, s) {
    const v = sk.vals[s - 1] || [], p = s > 1 ? sk.vals[s - 2] || [] : null, vk = varying(sk);
    return esc(sk.text).replace(/##(\d+)/g, (_, k) => {
      const x = v[k - 1]; if (x == null) return '##' + k;
      const d = p && p[k - 1] != null ? +(x - p[k - 1]).toFixed(4) : 0, idx = vk.indexOf(+k);
      return `<mark>${vk.length > 1 && idx >= 0 ? CIRC[idx] : ''}${n(x)}${d > 0 ? `<i>(+${n(d)})</i>` : ''}</mark>`;
    });
  }
  // bảng giá trị theo sao: chỉ hiện tham số có thay đổi
  function parTable(sk) {
    const vk = varying(sk);
    const rows = vk.map((k, i) => `<tr><td>${vk.length > 1 ? 'Số ' + CIRC[i] : 'Số'}</td>${sk.vals.map((v, j) =>
      `<td class="${j === star - 1 ? 'on' : ''}">${v[k - 1] == null ? '—' : n(v[k - 1])}</td>`).join('')}</tr>`);
    const cost = sk.cost.every(x => x === sk.cost[0]) ? '' : `<tr><td>COST</td>${sk.cost.map(x => `<td>${x}</td>`).join('')}</tr>`;
    if (!rows.length && !cost) return '<p class="tg-note">Giá trị không đổi theo sao.</p>';
    return `<div class="tg-scroll"><table class="tg-tb par"><thead><tr><th>Sao</th>${STARS.map(s => `<th>${s}★</th>`).join('')}</tr></thead>
      <tbody>${rows.join('')}${cost}</tbody></table></div>`;
  }
  function skBlock(title, sk, tag) {
    if (!sk) return `<div class="tg-sk"><header><b>${title}</b></header><p class="tg-none">Không có</p></div>`;
    return `<div class="tg-sk t${sk.type || 0}"><header><b>${title}</b>${tag}<span class="tg-cost">COST ${sk.cost[star - 1]}</span></header>
      <p>${fill(sk, star)}</p>${parTable(sk)}</div>`;
  }
  function renderModal() {
    const c = cur, cum = [0];
    c.frags.forEach((f, i) => cum.push(cum[i] + f));
    $('mBox').className = `tg-mbox q${c.q}`;
    $('mBox').innerHTML = `<button class="tg-x" id="mClose" aria-label="Đóng">×</button>
      <div class="tg-mh"><img src="img/${c.id}.webp?v=2" alt="">
        <div><h3 id="mTitle">${esc(c.name)}</h3>
          <div class="tg-tags"><span class="tg-qt">${QN(c.q)}</span>${c.s1 ? typeTag(c.s1.type) : ''}</div>
          <p class="tg-frag">${c.fimg ? `<img src="img/m${c.id}.webp" alt="">` : ''}Tổng <b>${sum(c.frags)} mảnh</b> để lên 1★ → 10★</p>
          <p class="tg-frag">Lực chiến ở ${star}★: <b>${n(c.power[star - 1])}</b></p>
          <p class="tg-frag">Thuộc tính sở hữu ${star}★: <b>${esc(attrText(c.attrs[star - 1]))}</b></p>
        </div></div>
      <h4>Xem kỹ năng ở sao <small>(số màu xanh = tăng so với sao trước)</small></h4>
      <div class="tg-stars" id="mStars">${STARS.map(s => `<button data-s="${s}" class="${s === star ? 'on' : ''}">${s}★</button>`).join('')}</div>
      ${skBlock('Kỹ năng Chủ Chiến', c.s1, c.s1 ? typeTag(c.s1.type) : '')}
      ${skBlock('Kỹ năng Phụ Chiến', c.s2, c.s2 ? `<span class="tg-tt t${c.s2.type}">Kích hoạt bởi chủ chiến ${esc(TT.types[c.s2.type])}</span>` : '')}
      ${skBlock('Kỹ năng Phát Triển', c.dev, '')}
      <h4>Mảnh lên sao</h4>
      <div class="tg-calc">Từ <select id="cA">${STARS.slice(0, 9).map(s => `<option value="${s}">${s}★</option>`).join('')}</select>
        lên <select id="cB">${STARS.slice(1).map(s => `<option value="${s}" ${s === 10 ? 'selected' : ''}>${s}★</option>`).join('')}</select>
        cần <output id="cOut"></output></div>
      <div class="tg-scroll"><table class="tg-tb"><thead><tr><th>Sao</th><th>Mảnh lên sao kế</th><th>Tổng mảnh từ 1★</th><th>Thuộc tính sở hữu</th><th>Lực chiến</th></tr></thead><tbody>
        ${STARS.map((s, i) => `<tr class="${s === star ? 'on' : ''}"><td>${s}★</td><td class="${i < 9 ? '' : 'mx'}">${i < 9 ? c.frags[i] : 'Tối đa'}</td>
          <td>${cum[i]}</td><td>${esc(attrText(c.attrs[i]))}</td><td>${n(c.power[i])}</td></tr>`).join('')}
      </tbody></table></div>
      ${c.q < 4 ? `<p class="tg-note">Có thể dùng ${esc(TT.uni[c.q])} thay cho mảnh ${esc(c.frag)}.</p>` : ''}`;
    const calc = () => { const a = +$('cA').value, b = +$('cB').value;
      $('cOut').textContent = b <= a ? '0 mảnh' : sum(c.frags.slice(a - 1, b - 1)) + ' mảnh'; };
    $('cA').onchange = $('cB').onchange = calc; calc();
  }
  function open(id) {
    cur = C[id]; if (!cur) return;
    renderModal();
    $('modal').hidden = false;
    document.body.style.overflow = 'hidden';
    history.replaceState(null, '', '#' + id);
    $('mClose').focus({ preventScroll: true });
  }
  function close() {
    $('modal').hidden = true; document.body.style.overflow = '';
    history.replaceState(null, '', location.pathname + location.search);
  }
  $('lib').onclick = e => { const b = e.target.closest('[data-c]'); if (b) open(+b.dataset.c); };
  $('modal').onclick = e => {
    if (e.target === $('modal') || e.target.closest('#mClose')) return close();
    const b = e.target.closest('#mStars button[data-s]');
    if (b) { const top = $('mBox').scrollTop; const a = $('cA').value, bb = $('cB').value;
      star = +b.dataset.s; renderModal(); $('cA').value = a; $('cB').value = bb; $('cA').onchange(); $('mBox').scrollTop = top; }
  };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('modal').hidden) close(); });

  renderLib();
  const h = +location.hash.slice(1); if (C[h]) open(h);
})();
