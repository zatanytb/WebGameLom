/* =====================================================================
   Bí Bảo – dữ liệu: js/data.js (BB, tự sinh từ game bằng genbibao.py)
   - Cấp 1–50: lvCost[i] = nguyên liệu để lên từ cấp i+1 → i+2; lvAttr[i] = bị động CỘNG THÊM khi đạt cấp i+1.
   - Sao 0–10: sao 0 = chưa kích hoạt. stars[s].cost = cần để lên sao s+1 ([1|2, mảnh] hoặc [3, đạo cụ thức tỉnh]);
     stars[s].base / .pas = hiệu quả cơ bản / bị động cộng thêm khi đạt sao s; stars[s].req = điều kiện thức tỉnh [1, phẩm, sao, số Bí Bảo].
   - Cơ bản = Σ base tới sao hiện tại. Bị động = Σ lvAttr tới cấp hiện tại + Σ pas tới sao hiện tại.
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const nf = new Intl.NumberFormat('vi-VN');
  const n = v => nf.format(v);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
                  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  const J = Object.fromEntries(BB.jewels.map(j => [j.id, j]));
  const S = Object.fromEntries(BB.sets.map(s => [s.id, s]));
  const QN = q => BB.quals[q][0], QC = q => 'q-' + BB.quals[q][1];
  const aName = a => BB.attrs[a][0];
  const fmt = (a, v) => BB.attrs[a][1] ? (v / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + '%' : n(v);
  const itemImg = (id, cls = 'bb-it') => BB.items[id]?.[1] ? `<img class="${cls}" src="img/i${id}.webp" alt="">` : '';
  const itemName = id => BB.items[id]?.[0] || id;
  const attrList = list => (list || []).map(([a, v]) => `${esc(aName(a))} +${fmt(a, v)}`).join(', ');
  // mọi chỉ số đều cộng dồn (khớp game: Bùa Bọ Hung Thánh Lv.40 4★ → bị động HP cơ bản 12274,8%, cơ bản ST đánh thường 12%)
  const addTo = (m, list) => { for (const [a, v] of list || []) m.set(a, (m.get(a) || 0) + v); return m; };
  const starSum = (j, s, k) => { const m = new Map(); for (let i = 1; i <= s; i++) addTo(m, j.stars[i]?.[k]); return m; };
  const lvSum = (j, lv) => { const m = new Map(); for (let i = 1; i <= lv; i++) addTo(m, j.lvAttr[i - 1]); return m; };
  const basicAt = (j, s) => [...starSum(j, s, 'base')];                       // hiệu quả cơ bản: chỉ theo sao
  const passiveAt = (j, lv, s) => [...addTo(lvSum(j, lv), [...starSum(j, s, 'pas')])];   // bị động: theo cấp + theo sao
  const reqText = (r, q) => r ? `Cần sở hữu ${r[3]} Bí Bảo ${QN(r[1])} đạt ${r[2]} sao` : '';
  const starCostText = (j, c) => !c ? '' : c[0] === 3
    ? `${itemImg(BB.awake[j.q])}${n(c[1])} ${esc(itemName(BB.awake[j.q]))}`
    : `${n(c[1])} mảnh${c[0] === 1 ? ' (kích hoạt)' : ''}`;

  /* ---------- tab ---------- */
  const TABS = ['lib', 'set', 'calc', 'draw'];
  function showTab(t) {
    document.querySelectorAll('#tabs button').forEach(b => { const on = b.dataset.tab === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    document.querySelectorAll('.bb-pane').forEach(p => p.hidden = p.dataset.pane !== t);
    history.replaceState(null, '', '#' + t);
  }
  $('tabs').onclick = e => { const b = e.target.closest('button[data-tab]'); if (b) showTab(b.dataset.tab); };

  /* =================== THƯ VIỆN =================== */
  let qual = 0;
  $('qualSeg').innerHTML = `<button data-q="0" class="on">Tất cả</button>` + [4, 3, 2, 1].map(q => `<button data-q="${q}" class="${QC(q)}">${QN(q)}</button>`).join('');
  const jCard = j => `<button class="bb-j ${QC(j.q)}" data-j="${j.id}" title="${esc(j.name)}">
      <span class="bb-jimg"><img src="img/${j.id}.webp" alt="" loading="lazy"></span><b>${esc(j.name)}</b>
      ${j.set ? `<small>${esc(S[j.set].name)}</small>` : ''}</button>`;
  function renderLib() {
    const q = norm($('q').value.trim());
    $('lib').innerHTML = [4, 3, 2, 1].filter(x => !qual || x === qual).map(x => {
      const list = BB.jewels.filter(j => j.q === x && (!q || norm(j.name + ' ' + (j.set ? S[j.set].name : '')).includes(q)));
      if (!list.length) return '';
      return `<h2 class="bb-gh ${QC(x)}">${QN(x)} <small>(${list.length})</small></h2><div class="bb-grid">${list.map(jCard).join('')}</div>`;
    }).join('') || '<p class="bb-note">Không tìm thấy Bí Bảo nào.</p>';
  }
  $('qualSeg').onclick = e => { const b = e.target.closest('button[data-q]'); if (!b) return; qual = +b.dataset.q;
    $('qualSeg').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); renderLib(); };
  $('q').oninput = renderLib;

  /* ---------- chi tiết ---------- */
  const KEY_LV = [1, 10, 20, 30, 40, 50];
  function openJ(id) {
    const j = J[id], set = j.set ? S[j.set] : null;
    $('mBox').className = `bb-mbox ${QC(j.q)}`;
    $('mBox').innerHTML = `<button class="bb-x" id="mClose" aria-label="Đóng">×</button>
      <div class="bb-mh"><span class="bb-jimg big"><img src="img/${j.id}.webp" alt=""></span>
        <div><h3 id="mTitle">${esc(j.name)}</h3><span class="bb-qt">${QN(j.q)}</span>${set ? `<span class="bb-st">Bộ ${esc(set.name)}</span>` : ''}
        <p class="bb-lore">${esc(j.desc)}</p></div></div>
      ${j.cond ? `<p class="bb-cond">Bị động có điều kiện: <b>${esc(j.cond[0])}</b> <small>(tối đa ${j.cond[1]} lần)</small></p>` : ''}
      <div class="bb-mnow">
        <div class="bb-mpick"><label><span class="bb-lb">Cấp</span><select id="mLv">${Array.from({ length: 50 }, (_, i) => `<option value="${i + 1}">Lv.${i + 1}</option>`).join('')}</select></label>
          <label><span class="bb-lb">Sao</span><select id="mS">${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}">${i + 1} sao</option>`).join('')}</select></label></div>
        <div class="bb-eff" id="mEff"></div>
      </div>
      <div class="bb-mcols">
        <div><h4>Bị động cộng từ cấp <small>(cộng dồn)</small></h4><table class="bb-tb"><tbody>
          ${KEY_LV.map(l => `<tr><td>Lv.${l}</td><td>${attrList([...lvSum(j, l)])}</td></tr>`).join('')}</tbody></table></div>
        <div><h4>Cộng từ sao <small>(cộng dồn)</small></h4><table class="bb-tb"><thead><tr><th>Sao</th><th>Cơ bản</th><th>Bị động</th></tr></thead><tbody>
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(s => `<tr><td>${s}★</td><td>${attrList(basicAt(j, s))}</td><td>${attrList([...starSum(j, s, 'pas')])}</td></tr>`).join('')}</tbody></table></div>
      </div>
      ${set ? `<div class="bb-mset"><h4>Bộ ${esc(set.name)}</h4><div class="bb-mm">${set.members.map(m => jCard(J[m])).join('')}</div></div>` : ''}
      <div class="bb-mact"><button class="bb-btn" id="mCalc">Tính nâng cấp Bí Bảo này</button></div>`;
    const eff = () => { const lv = +$('mLv').value, s = +$('mS').value;
      $('mEff').innerHTML = `<div><b>Hiệu quả cơ bản</b>${attrList(basicAt(j, s)) || '—'}</div><div><b>Hiệu quả bị động</b>${attrList(passiveAt(j, lv, s)) || '—'}</div>`; };
    $('mLv').onchange = $('mS').onchange = eff; eff();
    $('modal').hidden = false;
    $('mClose').focus();
  }
  const closeJ = () => { $('modal').hidden = true; };
  $('modal').onclick = e => {
    if (e.target === $('modal') || e.target.closest('#mClose')) return closeJ();
    if (e.target.closest('#mCalc')) { calc.j = curJ; closeJ(); fillCalc(); showTab('calc'); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const b = e.target.closest('[data-j]'); if (b) { curJ = +b.dataset.j; openJ(curJ); }
  };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('modal').hidden) closeJ(); });
  let curJ = 0;
  $('lib').onclick = e => { const b = e.target.closest('[data-j]'); if (b) { curJ = +b.dataset.j; openJ(curJ); } };

  /* =================== BỘ =================== */
  function renderSets() {
    $('sets').innerHTML = [...BB.sets].sort((a, b) => b.q - a.q).map(s => {
      const sk = s.skill;
      const skText = sk ? esc(sk.text).replace(/##(\d)/g, (_, k) => `<b>${sk.vals.map(v => v[k - 1]).join(' / ')}</b>`) : '';
      return `<article class="bb-set ${QC(s.q)}">
        <header><h3>${esc(s.name)}</h3><span class="bb-qt">${QN(s.q)}</span></header>
        <div class="bb-mm">${s.members.map(m => jCard(J[m])).join('')}</div>
        <table class="bb-tb"><thead><tr><th>Cấp bộ</th><th>Cả 3 món đạt</th><th>Hiệu quả</th></tr></thead><tbody>
          ${s.levels.map((l, i) => `<tr><td>${i + 1}</td><td>${l.star}★</td><td>${attrList(l.attrs)}</td></tr>`).join('')}</tbody></table>
        ${sk ? `<div class="bb-sk"><b>Kỹ năng bộ: ${esc(sk.name)}</b><p>${skText}</p><small>Giá trị theo cấp bộ 1 → 6</small></div>` : ''}
      </article>`;
    }).join('');
  }
  $('sets').onclick = e => { const b = e.target.closest('[data-j]'); if (b) { curJ = +b.dataset.j; openJ(curJ); } };

  /* =================== TÍNH NÂNG CẤP =================== */
  const calc = Object.assign({ j: 214012, lv0: 1, lv1: 50, s0: 0, s1: 10 }, store.get('bb-calc') || {});
  const opt = (v, cur, label) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${label}</option>`;
  function fillCalc() {
    if (!J[calc.j]) calc.j = BB.jewels[0].id;
    $('cJ').innerHTML = [4, 3, 2, 1].map(q => `<optgroup label="${QN(q)}">${BB.jewels.filter(j => j.q === q).map(j => opt(j.id, calc.j, esc(j.name))).join('')}</optgroup>`).join('');
    if (calc.lv1 < calc.lv0) calc.lv1 = calc.lv0;
    if (calc.s1 < calc.s0) calc.s1 = calc.s0;
    $('cLv0').innerHTML = Array.from({ length: 50 }, (_, i) => opt(i + 1, calc.lv0, 'Lv.' + (i + 1))).join('');
    $('cLv1').innerHTML = Array.from({ length: 51 - calc.lv0 }, (_, i) => opt(calc.lv0 + i, calc.lv1, 'Lv.' + (calc.lv0 + i))).join('');
    $('cS0').innerHTML = Array.from({ length: 11 }, (_, i) => opt(i, calc.s0, i ? i + ' sao' : 'Chưa kích hoạt')).join('');
    $('cS1').innerHTML = Array.from({ length: 11 - calc.s0 }, (_, i) => opt(calc.s0 + i, calc.s1, (calc.s0 + i) ? (calc.s0 + i) + ' sao' : 'Chưa kích hoạt')).join('');
    renderCalc();
  }
  function renderCalc() {
    const j = J[calc.j];
    store.set('bb-calc', calc);
    $('cHead').className = `bb-box bb-ch ${QC(j.q)}`;
    $('cHead').innerHTML = `<button class="bb-j ${QC(j.q)}" data-j="${j.id}"><span class="bb-jimg"><img src="img/${j.id}.webp" alt=""></span></button>
      <div><h3>${esc(j.name)}</h3><span class="bb-qt">${QN(j.q)}</span>${j.set ? `<span class="bb-st">Bộ ${esc(S[j.set].name)}</span>` : ''}
      <p class="bb-note">Lv.${calc.lv0} → Lv.${calc.lv1} · ${calc.s0}★ → ${calc.s1}★</p></div>`;
    // nguyên liệu cấp
    const lvNeed = new Map();
    for (let l = calc.lv0; l < calc.lv1; l++) { const [it, k] = j.lvCost[l - 1]; lvNeed.set(it, (lvNeed.get(it) || 0) + k); }
    let frag = 0, awake = 0; const reqs = [];
    for (let s = calc.s0; s < calc.s1; s++) {
      const st = j.stars[s]; if (!st.cost) continue;
      if (st.cost[0] === 3) awake += st.cost[1]; else frag += st.cost[1];
      if (st.req) reqs.push(`${s}★ → ${s + 1}★: ${reqText(st.req)}`);
    }
    const rows = [...lvNeed].map(([it, k]) => `<div class="bb-ct"><span>${itemImg(it)}${esc(itemName(it))}</span><b>${n(k)}</b></div>`);
    if (frag) rows.push(`<div class="bb-ct"><span><img class="bb-it" src="img/${j.id}.webp" alt="">Mảnh ${esc(j.name)}</span><b>${n(frag)}</b></div>`);
    if (awake) rows.push(`<div class="bb-ct"><span>${itemImg(BB.awake[j.q])}${esc(itemName(BB.awake[j.q]))} <small>(thức tỉnh)</small></span><b>${n(awake)}</b></div>`);
    $('cNeed').innerHTML = (rows.join('') || '<p class="bb-note">Không cần gì – cấp và sao giữ nguyên.</p>')
      + (reqs.length ? `<div class="bb-req"><b>Điều kiện thức tỉnh</b>${reqs.map(r => `<span>${esc(r)}</span>`).join('')}</div>` : '');
    // chỉ số
    const diff = (a, b) => { const m = new Map(a.map(([k, v]) => [k, [v, 0]])); for (const [k, v] of b) m.set(k, [m.get(k)?.[0] || 0, v]); return [...m]; };
    const line = (title, pairs) => `<h4>${title}</h4>` + (pairs.length ? pairs.map(([a, [x, y]]) =>
      `<div class="bb-ct"><span>${esc(aName(a))}</span><b>${fmt(a, x)} <i>→</i> <em>${fmt(a, y)}</em></b></div>`).join('') : '<p class="bb-note">—</p>');
    $('cStat').innerHTML = line(`Hiệu quả cơ bản (${calc.s0}★ → ${calc.s1}★)`, diff(basicAt(j, calc.s0), basicAt(j, calc.s1)))
      + line(`Hiệu quả bị động (Lv.${calc.lv0} ${calc.s0}★ → Lv.${calc.lv1} ${calc.s1}★)`, diff(passiveAt(j, calc.lv0, calc.s0), passiveAt(j, calc.lv1, calc.s1)));
    // bảng sao
    $('cStarSub').textContent = '· ' + j.name;
    $('cStars').innerHTML = `<table class="bb-tb"><thead><tr><th>Lên sao</th><th>Cần</th><th>Cơ bản cộng thêm</th><th>Bị động cộng thêm</th><th>Điều kiện</th></tr></thead><tbody>
      ${j.stars.slice(0, 10).map((st, s) => `<tr class="${s >= calc.s0 && s < calc.s1 ? 'on' : ''}"><td>${s ? s + '★' : 'Kích hoạt'} → ${s + 1}★</td><td>${starCostText(j, st.cost)}</td>
        <td>${attrList(j.stars[s + 1]?.base)}</td><td>${attrList(j.stars[s + 1]?.pas)}</td><td>${esc(reqText(st.req))}</td></tr>`).join('')}</tbody></table>`;
  }
  $('cJ').onchange = () => { calc.j = +$('cJ').value; fillCalc(); };
  $('cLv0').onchange = () => { calc.lv0 = +$('cLv0').value; fillCalc(); };
  $('cLv1').onchange = () => { calc.lv1 = +$('cLv1').value; renderCalc(); };
  $('cS0').onchange = () => { calc.s0 = +$('cS0').value; fillCalc(); };
  $('cS1').onchange = () => { calc.s1 = +$('cS1').value; renderCalc(); };
  $('cHead').onclick = e => { const b = e.target.closest('[data-j]'); if (b) { curJ = +b.dataset.j; openJ(curJ); } };

  /* =================== TẦM BẢO ĐỒ =================== */
  function renderDraws() {
    $('draws').innerHTML = BB.draws.map(d => {
      const tot = d.rows.reduce((s, r) => s + r[1], 0);
      return `<article class="bb-box bb-draw">
        <h3>${esc(d.name)} <small>· mỗi lần ${itemImg(d.cost[0])}${n(d.cost[1])} ${esc(itemName(d.cost[0]))}</small></h3>
        ${d.draft ? '<p class="bb-warn">Tỉ lệ kho này trong dữ liệu game còn là số giữ chỗ (trọng số 600, 601, 602…), chưa phải tỉ lệ thật – chỉ để tham khảo.</p>' : ''}
        <table class="bb-tb"><thead><tr><th>Phần thưởng</th><th>Tỉ lệ</th><th>Trung bình</th></tr></thead><tbody>
          ${d.rows.map(([nm, w]) => { const p = w / tot; const q = [4, 3, 2, 1].find(x => nm.includes(QN(x)));
            return `<tr><td class="${q ? QC(q) : ''}"><span class="bb-dn">${esc(nm)}</span></td><td>${(p * 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}%</td>
              <td>${p ? `1 / ${n(Math.round(1 / p))} lần` : '—'}</td></tr>`; }).join('')}</tbody></table>
        ${d.pity ? `<p class="bb-note">Bảo hiểm: tìm đủ <b>${n(d.pity[0])}</b> lần chắc chắn ra Bí Bảo <b>${esc(d.pity[1])}</b>.</p>` : ''}
      </article>`;
    }).join('');
  }

  /* ---------- khởi động ---------- */
  renderLib(); renderSets(); fillCalc(); renderDraws();
  const h = location.hash.slice(1);
  showTab(TABS.includes(h) ? h : 'lib');
  window.addEventListener('hashchange', () => { const t = location.hash.slice(1); if (TABS.includes(t)) showTab(t); });
})();
