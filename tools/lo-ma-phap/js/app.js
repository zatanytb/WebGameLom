/* Lò Ma Pháp – tính Đá Ma Năng / Tinh Thể Thần Lực.
   Trạng thái = (bậc s, vị trí p) với p = cấp × 10 + số vị trí đã lên cấp kế (truyền năng lần lượt vị trí 1→10). */
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = (v, d = 2) => (+v).toLocaleString('vi-VN', { maximumFractionDigits: d });
  const N = LMP.slots, MAXLV = LMP.maxLv, LAST = LMP.stages.length - 1;
  const STONE = LMP.items.stone[1], CRYS = LMP.items.crystal[1];
  const cap = s => LMP.stages[s].limit || MAXLV;            // cấp truyền năng tối đa ở bậc s
  const cost = lv => LMP.refine[lv]?.[2] || 0;              // Đá Ma Năng 1 vị trí lên lv → lv+1
  const pct = lv => (LMP.refine[lv]?.[1] || 0) / 100;       // % chỉ số gốc trang bị ở cấp lv
  const stoneBetween = (p0, p1) => { let t = 0; for (let q = p0; q < p1; q++) t += cost(Math.floor(q / N)); return t; };
  const posTxt = p => { const L = Math.floor(p / N), k = p % N; return k ? `cấp ${L} (${k}/10 vị trí đã lên ${L + 1})` : `cấp ${L} (đủ 10 vị trí)`; };
  const parseN = s => {
    let t = String(s ?? '').trim().replace(/\s/g, '');
    t = t.includes('.') && /\.\d{3}(\D|$)/.test(t) && !/[kKmM]$/.test(t) ? t.replace(/\./g, '') : t.replace(',', '.');
    const m = t.match(/^(\d*\.?\d+)([kKmM]?)$/);
    return m ? Math.round(parseFloat(m[1]) * ({ k: 1e3, m: 1e6 }[m[2].toLowerCase()] || 1)) : 0;
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- trạng thái ---------- */
  const KEY = 'lmp';
  const st = Object.assign({ s: 0, L: 0, k: 0, stone: '', crystal: '', tS: 1, tL: 2 }, JSON.parse(localStorage.getItem(KEY) || '{}'));
  const save = () => localStorage.setItem(KEY, JSON.stringify(st));
  const ids = { cS: 's', cL: 'L', cK: 'k', hStone: 'stone', hCrystal: 'crystal', tS: 'tS', tL: 'tL' };
  for (const [id, k] of Object.entries(ids)) {
    $('#' + id).value = st[k];
    $('#' + id).oninput = () => { st[k] = $('#' + id).type === 'number' ? +$('#' + id).value || 0 : $('#' + id).value; if (id === 'tS') autoTL(); save(); draw(); };
  }
  $('#cS').max = $('#tS').max = LAST;
  $('#cL').max = $('#tL').max = MAXLV;
  function autoTL() { st.tL = cap(clamp(st.tS, 0, LAST)); $('#tL').value = st.tL; }
  $('#rules').textContent = LMP.rules;

  /* ---------- tính ---------- */
  function cur() {
    const s = clamp(Math.round(st.s), 0, LAST);
    const L = clamp(Math.round(st.L), 0, cap(s));
    const k = L >= cap(s) ? 0 : clamp(Math.round(st.k), 0, N - 1);
    return { s, p: L * N + k, L, k };
  }
  function need(s, p, t, pt) {
    let stone = 0, crys = 0, q = p;
    for (let b = s; b < t; b++) { stone += stoneBetween(q, cap(b) * N); crys += LMP.stages[b].cost; q = cap(b) * N; }
    stone += stoneBetween(q, pt);
    return { stone, crys };
  }
  function reach(s, p, stone, crys) {
    let b = s, q = p, block = '';
    for (;;) {
      if (q < cap(b) * N) {
        const c = cost(Math.floor(q / N));
        if (stone < c) { block = `truyền năng tiếp cần ${fmt(c)} ${STONE} (thiếu ${fmt(c - stone)})`; break; }
        stone -= c; q++;
      } else {
        if (b >= LAST) { block = 'đã tối đa'; break; }
        const c = LMP.stages[b].cost;
        if (crys < c) { block = `đột phá bậc ${b + 1} cần ${fmt(c)} ${CRYS} (thiếu ${fmt(c - crys)})`; break; }
        crys -= c; b++;
      }
    }
    return { b, q, stone, crys, block };
  }
  const attrMap = s => Object.fromEntries(LMP.stages[s].attr);

  function draw() {
    const c = cur(), stone = parseN(st.stone), crys = parseN(st.crystal);
    const hint = [];
    if (c.s !== st.s || c.L !== st.L) hint.push(`Bậc ${c.s} chỉ cho truyền năng tới cấp ${cap(c.s)}, đã chỉnh lại.`);
    if (c.L === cap(c.s) && c.s < LAST) hint.push(`Cả 10 vị trí đã đạt cấp ${cap(c.s)} → có thể đột phá bậc ${c.s + 1} với ${fmt(LMP.stages[c.s].cost)} ${CRYS}.`);
    else hint.push(`Bậc ${c.s}: truyền năng tối đa cấp ${cap(c.s)}. Còn ${fmt(cap(c.s) * N - c.p)} lần truyền năng (${fmt(stoneBetween(c.p, cap(c.s) * N))} ${STONE}) mới được đột phá.`);
    $('#cHint').innerHTML = hint.join('<br>');

    // lên được tới đâu
    const r = reach(c.s, c.p, stone, crys);
    const gainLv = r.q - c.p;
    $('#reach').innerHTML = `
      <div class="lm-line"><span>Lên được tới</span><b class="lm-big">Bậc ${r.b} · ${posTxt(r.q)}</b></div>
      <div class="lm-line"><span>Số lần truyền năng</span><b>+${fmt(gainLv)} lần · đột phá +${r.b - c.s} bậc</b></div>
      <div class="lm-line"><span>${STONE} còn dư</span><b>${fmt(r.stone)}</b></div>
      <div class="lm-line"><span>${CRYS} còn dư</span><b>${fmt(r.crys)}</b></div>
      <div class="lm-line"><span>Dừng vì</span><b class="bad">${esc(r.block)}</b></div>`;

    // mục tiêu
    const t = clamp(Math.round(st.tS), 0, LAST);
    const tL = clamp(Math.round(st.tL), 0, cap(t));
    const pt = tL * N;
    if (t < c.s || (t === c.s && pt < c.p)) {
      $('#need').innerHTML = '<p class="lm-hint bad">Mục tiêu thấp hơn hiện tại.</p>';
    } else {
      const n = need(c.s, c.p, t, pt);
      const ms = Math.max(0, n.stone - stone), mc = Math.max(0, n.crys - crys);
      $('#need').innerHTML = `
        ${tL !== Math.round(st.tL) ? `<p class="lm-hint bad">Bậc ${t} chỉ cho tới cấp ${cap(t)}, đã tính theo cấp ${tL}.</p>` : ''}
        <div class="lm-line"><span>Tới</span><b>Bậc ${t} · cấp ${tL} (cả 10 vị trí)</b></div>
        <div class="lm-line"><span>Cần ${STONE}</span><b class="lm-big">${fmt(n.stone)}</b></div>
        <div class="lm-line"><span>Cần ${CRYS}</span><b class="lm-big">${fmt(n.crys)}</b></div>
        <div class="lm-line"><span>Còn thiếu ${STONE}</span><b class="${ms ? 'bad' : 'ok'}">${ms ? fmt(ms) : 'Đủ'}</b></div>
        <div class="lm-line"><span>Còn thiếu ${CRYS}</span><b class="${mc ? 'bad' : 'ok'}">${mc ? fmt(mc) : 'Đủ'}</b></div>`;
    }

    // chỉ số
    const avgNow = (pct(c.L) * (N - c.k) + pct(c.L + 1) * c.k) / N;
    const A0 = attrMap(c.s), A1 = attrMap(t), A2 = attrMap(r.b);
    $('#stats').innerHTML = `<div class="lm-scroll"><table class="tt-tbl"><thead><tr><th>Chỉ số</th><th class="n">Hiện tại</th><th class="n">Lên được (số đang có)</th><th class="n">Mục tiêu</th></tr></thead><tbody>
      <tr><td>ATK / HP / DEF mỗi trang bị (% chỉ số gốc của món đó)</td><td class="n">+${fmt(avgNow)}%${c.k ? ' (trung bình)' : ''}</td><td class="n">+${fmt((pct(Math.floor(r.q / N)) * (N - r.q % N) + pct(Math.floor(r.q / N) + 1) * (r.q % N)) / N)}%</td><td class="n">+${fmt(pct(tL))}%</td></tr>
      ${Object.keys(LMP.attrs).map(a => `<tr><td>${esc(LMP.attrs[a])}</td><td class="n">${fmt(A0[a] || 0)}</td><td class="n ${(A2[a] || 0) > (A0[a] || 0) ? 'up' : ''}">${fmt(A2[a] || 0)}</td><td class="n ${(A1[a] || 0) > (A0[a] || 0) ? 'up' : ''}">${fmt(A1[a] || 0)}</td></tr>`).join('')}
    </tbody></table></div>
    <p class="lm-hint">Truyền năng cộng ATK, HP, DEF theo % chỉ số gốc của trang bị đang mặc ở vị trí đó (đổi trang bị không mất cấp). Phá Giáp, Chống Đỡ, Cổ Vũ, Kháng Đồng Hành… là điểm cộng thẳng.</p>`;

    // bảng bậc
    const short = { 1068: 'Phá Giáp', 1069: 'BQ Phá Giáp', 1071: 'Chống Đỡ', 1072: 'BQ Chống Đỡ', 1074: 'Cổ Vũ ĐH', 1075: 'BQ Cổ Vũ ĐH', 1077: 'Kháng ĐH', 1078: 'BQ Kháng ĐH' };
    let rows = '';
    for (let b = 0; b <= LAST; b++) {
      const from = b ? cap(b - 1) : 0, to = cap(b);
      const fill = stoneBetween(from * N, to * N);           // mỗi bước p là 1 vị trí → đã gồm cả 10 vị trí
      const prev = b ? attrMap(b - 1) : {}, now = attrMap(b);
      const up = Object.keys(now).filter(a => now[a] !== (prev[a] || 0) && now[a] > 0).map(a => `${short[a]} ${fmt(now[a])}`).join(', ');
      let left = '';
      if (b > c.s || (b === c.s)) { const n = need(c.s, c.p, b, cap(b) * N); left = b === c.s && c.p >= cap(b) * N ? '—' : `${fmt(n.stone)} / ${fmt(n.crys)}`; }
      rows += `<tr class="${b === c.s ? 'cur' : b === t ? 'tgt' : ''}" data-b="${b}" style="cursor:pointer"><td>${b}</td><td class="n">${to}</td><td class="n">+${fmt(pct(to))}%</td><td class="n">${fmt(fill)}</td><td class="n">${LMP.stages[b].cost ? fmt(LMP.stages[b].cost) : '—'}</td><td>${up}</td><td class="n">${left}</td></tr>`;
    }
    $('#stageTbl').innerHTML = `<thead><tr><th>Bậc</th><th class="n">Cấp tối đa</th><th class="n">Truyền năng</th><th class="n">${STONE} lấp đầy bậc (10 vị trí)</th><th class="n">${CRYS} lên bậc kế</th><th>Mở / tăng ở bậc này</th><th class="n">Cần từ hiện tại (Đá / Tinh Thể)</th></tr></thead><tbody>${rows}</tbody>`;
    document.querySelectorAll('#stageTbl tr[data-b]').forEach(tr => tr.onclick = () => { st.tS = +tr.dataset.b; $('#tS').value = st.tS; autoTL(); save(); draw(); });

    // bảng cấp
    let lr = '';
    for (const [lv, p, co] of LMP.refine) lr += `<tr class="${lv === c.L ? 'cur' : ''}"><td>${lv}</td><td class="n">+${fmt(p / 100)}%</td><td class="n">${co ? fmt(co) : '—'}</td><td class="n">${co ? fmt(co * N) : '—'}</td></tr>`;
    $('#lvTbl').innerHTML = `<thead><tr><th>Cấp</th><th class="n">% chỉ số gốc</th><th class="n">${STONE} lên cấp kế (1 vị trí)</th><th class="n">× 10 vị trí</th></tr></thead><tbody>${lr}</tbody>`;
  }
  draw();
})();
