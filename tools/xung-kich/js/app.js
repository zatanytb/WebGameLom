/* =====================================================================
   Event Xung Kích – dữ liệu: js/data.js (XK, tự sinh từ game bằng genxungkich.py)
   Trạng thái nằm trên link: #276&g=1&v=50000  (event · số lần gộp · tổng đã làm trong event)
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const nf = new Intl.NumberFormat('vi-VN');
  const n = v => nf.format(v);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } },
                  set(k, v) { try { localStorage.setItem(k, v); } catch {} } };

  const IMG = '../../assets/img/item/';
  const SHORT = { 276: 'Đeo Lưng', 263: 'Cầu Nguyện', 275: 'Thông Thần', 278: 'Tướng Tinh', 277: 'Thủ Hộ Linh', 268: 'Đồng Hành',
                  270: 'Kỹ Năng', 266: 'Thú Cưỡi', 265: 'Công Nghệ', 267: 'Võ Hồn', 269: 'Di Vật', 309: 'Bí Bảo' };
  const EV = Object.fromEntries(XK.events.map(e => [e.id, e]));
  const TIER = Object.fromEntries(XK.tiers.map(([k, name, match, ok]) => [k, { k, name, match, ok }]));

  const st = { ev: XK.events[0].id, g: '1', v: null };

  /* ---------- vật phẩm ---------- */
  const item = (id, cnt, big) => {
    const [name, q, img] = XK.items[id] || ['?', 1, 0];
    return `<span class="xk-it q${q}${big ? ' big' : ''}" title="${esc(name)}${cnt != null ? ' ×' + n(cnt) : ''}">`
      + (img ? `<img src="${IMG}${id}.webp" alt="${esc(name)}" loading="lazy">` : `<i>${esc(name.slice(0, 2))}</i>`)
      + (cnt != null ? `<b>${n(cnt)}</b>` : '') + '</span>';
  };
  const items = list => list.map(([id, c]) => item(id, c)).join('');
  const sum = lists => {
    const m = new Map();
    lists.flat().forEach(([id, c]) => m.set(id, (m.get(id) || 0) + c));
    return [...m];
  };
  const named = list => list.map(([id, c]) => `<span class="xk-nm">${item(id)}<b>${n(c)}</b> ${esc(XK.items[id]?.[0])}</span>`).join('');

  /* ---------- dữ liệu event hiện tại ---------- */
  const cur = () => {
    const e = EV[st.ev], [tg, rg] = e.tiers[st.g];
    const rounds = XK.tasks[tg];
    let start = 0;
    const rs = rounds.map((r, i) => {
      const o = { i, start, end: r.steps[r.steps.length - 1][0], steps: r.steps, chest: r.chest };
      start = o.end;
      return o;
    });
    return { e, tg, rg, rounds: rs, full: rs[rs.length - 1].end, ranks: XK.ranks[rg] };
  };
  const desc = (e, v) => esc(e.desc.replace('##1', n(v)));

  /* ---------- tabs ---------- */
  function renderTabs() {
    $('tabs').innerHTML = XK.events.map(e => `<button data-ev="${e.id}" class="${e.id === st.ev ? 'on' : ''}">
      <i><img src="${IMG}${e.icon}.webp" alt=""></i><span>${SHORT[e.id] || e.name}</span></button>`).join('');
  }
  $('tabs').onclick = ev => {
    const b = ev.target.closest('button[data-ev]');
    if (!b) return;
    st.ev = +b.dataset.ev; st.v = null;
    render();
  };

  /* ---------- cụm server ---------- */
  function renderTiers() {
    $('tiers').innerHTML = XK.tiers.map(([k, name, , ok]) =>
      `<button role="radio" aria-checked="${k === st.g}" data-g="${k}" class="${k === st.g ? 'on' : ''}">${name}</button>`).join('');
  }
  $('tiers').onclick = ev => {
    const b = ev.target.closest('button[data-g]');
    if (!b) return;
    st.g = b.dataset.g; store.set('xk-g', st.g);
    render();
  };

  /* ---------- tính theo tổng đã làm ---------- */
  function progress(c, v) {
    const done = [], chests = [];
    let next = null, at = c.rounds[c.rounds.length - 1];
    for (const r of c.rounds) {
      for (const s of r.steps) {
        if (v >= s[0]) done.push(s[2]);
        else if (!next) next = { r, s };
      }
      if (v >= r.end) chests.push(r.chest);
    }
    if (next) at = next.r;
    return { done, chests, next, at, got: sum([...done, ...chests]) };
  }

  function renderCalc(c) {
    const e = c.e, v = st.v;
    const allGot = sum(c.rounds.flatMap(r => [...r.steps.map(s => s[2]), r.chest]));
    const p = v != null ? progress(c, v) : null;
    const got = p ? p.got : allGot;
    const back = e.cost ? (got.find(([id]) => id === e.cost) || [0, 0])[1] : 0;
    const spent = v != null ? Math.min(v, c.full) : c.full;

    let status = '';
    if (p) {
      const pct = Math.min(100, v / c.full * 100);
      const inRound = Math.max(0, Math.min(v, p.at.end) - p.at.start);
      status = `<div class="xk-prog"><div class="xk-bar"><i style="width:${pct}%"></i>${c.rounds.slice(0, -1).map(r =>
          `<u style="left:${r.end / c.full * 100}%"></u>`).join('')}</div>
        <p>${v >= c.full ? `<b class="ok">Đã hoàn thành cả 4 vòng</b> – vượt ${n(v - c.full)} không có thêm thưởng mốc.`
          : `Đang ở <b>Vòng ${p.at.i + 1}/4</b> · thanh trong game hiện <b>${n(inRound)}/${n(p.next.s[1])}</b>`}</p>
        ${p.next ? `<p>Mốc kế tiếp: <b>${desc(e, p.next.s[1])}</b> (vòng ${p.next.r.i + 1}) – còn thiếu <b>${n(p.next.s[0] - v)}</b>.
          Hết cả 4 vòng còn thiếu <b>${n(c.full - v)}</b>.</p>` : ''}</div>`;
    }

    $('calc').innerHTML = `
      <div class="xk-box">
        <h3>Nhập số lượng muốn xả hoặc đã xả</h3>
        <label class="xk-field"><span>Tổng cả event <small>(${esc(e.desc.replace('##1', '…'))})</small></span>
          <input id="vIn" type="number" inputmode="numeric" min="0" placeholder="Bỏ trống = xem thưởng nhận được khi làm hết 4 vòng" value="${v ?? ''}"></label>
        <div class="xk-conv">
          <span>Hoặc nhập như trong game:</span>
          <label><select id="rSel">${c.rounds.map(r => `<option value="${r.i}" ${p && p.at.i === r.i ? 'selected' : ''}>Vòng ${r.i + 1}/4</option>`).join('')}</select></label>
          <label><input id="pIn" type="number" inputmode="numeric" min="0" placeholder="số trên thanh"></label>
        </div>
        <em class="xk-hint">Trong game thanh tiến độ chỉ đếm từ đầu vòng đang chạy. Ví dụ Vòng 4 hiện 8462 thì tổng = mốc cuối vòng 3 + 8462.</em>
        <div class="xk-quick">${c.rounds.map(r => `<button data-v="${r.end}">Hết vòng ${r.i + 1} · ${n(r.end)}</button>`).join('')}
          ${v != null ? '<button data-v="">Xoá</button>' : ''}</div>
      </div>
      <div class="xk-out">
        <small>Để lấy hết mốc của 4 vòng cần</small>
        <div class="xk-big">${item(e.icon)}<b>${desc(e, c.full)}</b></div>
        ${status}
        <h4>${p ? 'Đã nhận từ mốc + rương vòng' : 'Tổng thưởng mốc + rương của 4 vòng'}</h4>
        <div class="xk-got">${got.length ? named(got) : '<span class="xk-none">Chưa đạt mốc nào.</span>'}</div>
        ${back ? `<p class="xk-net">Nhận lại <b>${n(back)} ${esc(XK.items[e.cost][0])}</b> → thực tế chỉ tốn
          <b>${n(spent - back)}</b> (${(back / spent * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}% được hoàn lại).</p>` : ''}
      </div>`;

    const vIn = $('vIn');
    vIn.onchange = () => { const x = parseInt(vIn.value); st.v = Number.isFinite(x) && x >= 0 ? x : null; render(); };
    const conv = () => {
      const r = c.rounds[+$('rSel').value], x = parseInt($('pIn').value);
      if (!Number.isFinite(x) || x < 0) return;
      st.v = r.start + x; render();
    };
    $('pIn').onchange = conv;
    $('rSel').onchange = conv;
    $('calc').querySelectorAll('.xk-quick button').forEach(b => b.onclick = () => {
      st.v = b.dataset.v === '' ? null : +b.dataset.v; render();
    });
  }

  /* ---------- 4 vòng ---------- */
  function renderRounds(c) {
    const v = st.v, p = v != null ? progress(c, v) : null;
    $('taskSub').textContent = `· ${TIER[st.g].name} · 4 vòng × ${c.rounds[0].steps.length} mốc`;
    $('rounds').innerHTML = c.rounds.map(r => {
      const fin = v != null && v >= r.end;
      return `<div class="xk-round ${fin ? 'fin' : ''} ${p && p.at === r && !fin ? 'now' : ''}">
        <div class="xk-rh"><b>Vòng ${r.i + 1}/4</b><span>tổng ${n(r.start)} → ${n(r.end)}</span></div>
        <div class="xk-chest"><span>Rương hoàn thành vòng</span><div>${items(r.chest)}</div>${fin ? '<em>Đã nhận</em>' : ''}</div>
        ${r.steps.map(s => {
          const ok = v != null && v >= s[0];
          const nx = p && p.next && p.next.s === s;
          return `<div class="xk-step ${ok ? 'ok' : ''} ${nx ? 'nx' : ''}">
            <div class="xk-sd"><b>${desc(c.e, s[1])}</b><small>tổng cả event ${n(s[0])}</small></div>${items(s[2])}</div>`;
        }).join('')}</div>`;
    }).join('');
  }

  /* ---------- thưởng xếp hạng ---------- */
  function renderRank(c) {
    const shared = XK.tiers.filter(([k]) => EV[st.ev].tiers[k][1] === c.rg).map(([, name]) => name);
    $('rankSub').textContent = shared.length > 1 ? `· giống nhau ở: ${shared.join(', ')}` : `· ${TIER[st.g].name}`;
    $('rank').innerHTML = c.ranks.map(([a, b, rw]) => {
      const lb = a === b ? a : b >= 9999 ? `${a}+` : `${a}–${b}`;
      return `<div class="xk-rr ${a <= 3 && a === b ? 'm' + a : ''}"><span class="xk-rk">${lb}</span><div>${items(rw)}</div></div>`;
    }).join('');
  }

  /* ---------- link ---------- */
  function readHash() {
    const h = new URLSearchParams(location.hash.slice(1).replace(/^(\d+)/, 'e=$1'));
    if (EV[+h.get('e')]) st.ev = +h.get('e');
    const g = h.get('g') ?? store.get('xk-g');
    if (TIER[g]) st.g = g;
    const v = parseInt(h.get('v'));
    st.v = Number.isFinite(v) && v >= 0 ? v : null;
  }
  const writeHash = () => history.replaceState(null, '', `#${st.ev}&g=${st.g}${st.v != null ? '&v=' + st.v : ''}`);

  function render() {
    const c = cur();
    renderTabs(); renderTiers(); renderCalc(c); renderRounds(c); renderRank(c);
    writeHash();
  }

  readHash();
  render();
  window.addEventListener('hashchange', () => { readHash(); render(); });
})();
