/* =====================================================================
   Phụ Ma Thần Khí – dữ liệu: js/data.js (PM, tự sinh từ game bằng genphuma.py)
   Cơ chế dòng phụ (theo chữ trong game + người chơi xác nhận):
   - Tới Lv.4/8/12/16/20, viên < 4 dòng: NEW_RATE (50%) ra dòng mới (bốc đều trong các dòng chưa có, bỏ dòng trùng chỉ số chính),
     còn lại cường hóa 1 dòng đang có (chia đều). Đủ 4 dòng → mỗi dòng 25%.
     NEW_RATE không có trong file game: người chơi đo 21 lần nâng viên 3 dòng → 10 lần ra dòng mới (2026-12-05).
   - Chất Ngăn Cản: 1 dòng (đã có hoặc chưa nhận) về tỉ lệ 0 ở lần đó. Chất Khôi Phục: quay lại trước lần nâng, không hoàn Tinh Hoa.
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const nf = new Intl.NumberFormat('vi-VN');
  const n = v => nf.format(v);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
                  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  const ITEM = '../../assets/img/item/';
  const QS = PM.quals, QBY = Object.fromEntries(QS.map(q => [q.q, q]));
  const SETS = Object.fromEntries(PM.sets.map(s => [s.id, s]));
  const SLOT_NAMES = ['HP', 'ATK', 'DEF', 'Sát thương', 'Giảm sát thương', 'Đặc biệt'];
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  const MAXLV = 20, MILES = PM.miles;
  const aName = a => PM.attrs[a][0];
  const fmt = (a, v) => PM.attrs[a][1] ? (v / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + '%' : n(v);
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pickW = list => { let t = list.reduce((s, x) => s + x.w, 0), r = Math.random() * t; for (const x of list) { if ((r -= x.w) < 0) return x; } return list[list.length - 1]; };
  const mainsOf = (q, slot) => PM.mains[PM.slotTypes[q][slot - 1]];
  const mainVal = (q, slot, a, lv) => (mainsOf(q, slot).find(m => m[0] === a) || [0, 0, 0])[2] * lv;
  const poolOf = q => PM.pools[QBY[q].pool].map(([a, w, init, up, cap]) => ({ a, w, init, up, cap }));
  const expBetween = (q, from, to) => PM.exp[q].slice(from - 1, to - 1).reduce((s, x) => s + x, 0);
  // EXP được giữ khi phân tách viên Lv.lv: EXP của từng cấp nhân tỉ lệ giữ của chính cấp đó
  // (khớp game: viên Hồng Lv.20 phân tách ra 200 + 30.952 = 31.152 Tinh Hoa)
  const refundExp = (q, lv) => Math.floor(PM.exp[q].slice(0, lv - 1).reduce((s, x, i) => s + x * PM.keep[q][i] / 10000, 0));
  const essIcon = `<img class="pm-ess" src="${ITEM}121.webp" alt="">`;
  // vị trí 6 ô trên bàn (node stone1–6 trong ArtifactGemView của game): ô 1–3 bên trái từ trên xuống, ô 4–6 bên phải.
  // x/y = % tâm hốc trên ảnh bàn (đo từ ảnh wheelpan 465×462), rot = góc mũi viên đá chĩa ra ngoài
  const SLOT_POS = [[36.2, 26.3, -30], [22.7, 49.9, -90], [36.2, 73.6, -150], [63.4, 26.3, 30], [77.1, 50, 90], [63.5, 73.6, 150]];
  // tâm khối viên đá (90×124) lệch xuống 11.6px so với tâm khung ảnh → đặt khung sao cho tâm khối trùng tâm hốc
  const boxPos = i => { const [x, y, r] = SLOT_POS[i], t = r * Math.PI / 180, ox = -0.7, oy = 11.6;
    return [x - (ox * Math.cos(t) - oy * Math.sin(t)) / 465 * 100, y - (ox * Math.sin(t) + oy * Math.cos(t)) / 462 * 100]; };
  const gemImg = (q, set, cls = '', slot = 0) => { const r = slot ? SLOT_POS[slot - 1][2] : 0;
    return `<span class="pm-gem ${cls}" style="--rot:${r}deg"><img src="img/gem-${q}.webp" alt=""><i style="background-image:url(img/set-${set}.webp)"></i></span>`; };
  // màu dòng phụ theo độ cao (suy từ ảnh game): bậc = số lần "mức cộng tối đa của 1 lần cường hóa" nằm trong giá trị
  const TIER_CLS = ['t-luc', 't-lam', 't-tim', 't-cam', 't-do', 't-hong'];
  const tierOf = (v, up) => TIER_CLS[Math.min(5, Math.floor(v / up[1]))];

  /* ---------- tab ---------- */
  let tab = 'sim';
  function showTab(t) {
    tab = t;
    document.querySelectorAll('#tabs button').forEach(b => { const on = b.dataset.tab === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    document.querySelectorAll('.pm-pane').forEach(p => p.hidden = p.dataset.pane !== t);
    history.replaceState(null, '', '#' + t);
  }
  $('tabs').onclick = e => { const b = e.target.closest('button[data-tab]'); if (b) showTab(b.dataset.tab); };

  const qButtons = (el, cur) => { el.innerHTML = QS.map(q => `<button data-q="${q.q}" class="q-${q.cls} ${q.q === cur ? 'on' : ''}" title="${esc(q.name)}">
      <img src="img/gem-${q.q}.webp" alt=""><span>${esc(q.color)}</span></button>`).join(''); };

  /* =================== GIẢ LẬP =================== */
  const sim = Object.assign({ q: 8, slot: 6, main: null, set: 103 }, store.get('pm-sim') || {});
  let gem = null, prev = null, block = '', logs = [];
  const tally = { ess: 0, block: 0, undo: 0, gems: 0 };

  function fillPick() {
    qButtons($('simQ'), sim.q);
    $('simSlot').innerHTML = SLOT_NAMES.map((s, i) => `<option value="${i + 1}" ${i + 1 === sim.slot ? 'selected' : ''}>Ô ${i + 1} · ${s}</option>`).join('');
    const ms = mainsOf(sim.q, sim.slot);
    if (!ms.some(m => m[0] === sim.main)) sim.main = ms[0][0];
    $('simMain').innerHTML = ms.map(m => `<option value="${m[0]}" ${m[0] === sim.main ? 'selected' : ''}>${esc(aName(m[0]))}</option>`).join('');
    $('simSet').innerHTML = PM.sets.map(s => `<option value="${s.id}" ${s.id === sim.set ? 'selected' : ''}>${esc(s.name)}</option>`).join('');
    store.set('pm-sim', sim);
    fillOwn();
  }

  /* ---------- nhập viên đang có trong game ---------- */
  const own = Array.from({ length: 4 }, () => ({ a: '', v: '' }));
  // "13,56" / "13.56%" → 1356 cho dòng %, "1.200" → 1200 cho dòng số
  const parseV = (a, s) => { s = String(s).trim().replace('%', ''); if (!s) return NaN;
    return PM.attrs[a][1] ? Math.round(parseFloat(s.replace(',', '.')) * 100) : Math.round(parseFloat(s.replace(/[.\s]/g, '').replace(',', '.'))); };
  function fillOwn() {
    const pool = poolOf(sim.q).filter(p => p.a !== sim.main);
    if (!$('ownLv').options.length) $('ownLv').innerHTML = Array.from({ length: MAXLV }, (_, l) => `<option value="${l + 1}">Lv.${l + 1}${MILES.includes(l + 1) ? ' ★' : ''}</option>`).join('');
    const lv = +$('ownLv').value;
    own.forEach(r => { if (r.a && !pool.some(p => p.a === +r.a)) { r.a = ''; r.v = ''; } });
    $('ownRows').innerHTML = own.map((r, i) => { const p = pool.find(x => x.a === +r.a);
      return `<div class="pm-ownr" data-r="${i}">
        <select data-k="a" aria-label="Dòng phụ ${i + 1}"><option value="">— Không —</option>${pool.map(x => `<option value="${x.a}" ${x.a === +r.a ? 'selected' : ''} ${own.some((o, j) => j !== i && +o.a === x.a) ? 'disabled' : ''}>${esc(aName(x.a))}</option>`).join('')}</select>
        <input data-k="v" inputmode="decimal" autocomplete="off" aria-label="Giá trị dòng ${i + 1}" value="${esc(r.v)}" placeholder="${p ? (PM.attrs[p.a][1] ? 'vd 1,25' : 'vd 120') : ''}" ${p ? '' : 'disabled'}>
        <small>${p ? `${fmt(p.a, p.init[0])} – ${fmt(p.a, ownMax(p, lv))}${ownMax(p, lv) < p.cap[1] ? ` ở Lv.${lv} (tối đa ${fmt(p.a, p.cap[1])})` : ''}` : ''}</small></div>`; }).join('');
  }
  // giá trị cao nhất 1 dòng có thể đạt ở cấp lv: ra với mức cao nhất + cường hóa mức cao nhất ở mọi mốc đã qua
  const milesTo = lv => MILES.filter(m => m <= lv).length;
  const ownMax = (p, lv) => Math.min(p.cap[1], p.init[1] + milesTo(lv) * p.up[1]);
  const needUps = (p, v) => Math.max(0, Math.ceil((v - p.init[1]) / p.up[1]));
  $('ownLv').onchange = () => fillOwn();
  const ownMsg = (t, ok) => { $('ownMsg').textContent = t; $('ownMsg').classList.toggle('bad', !ok); };
  $('ownRows').onchange = e => { const r = own[+e.target.closest('[data-r]').dataset.r];
    if (e.target.dataset.k === 'a') { r.a = e.target.value; r.v = ''; fillOwn(); $(`ownRows`).querySelector(`[data-r="${own.indexOf(r)}"] input`)?.focus(); } };
  $('ownRows').oninput = e => { if (e.target.dataset.k === 'v') own[+e.target.closest('[data-r]').dataset.r].v = e.target.value; };
  $('ownMake').onclick = () => {
    const lv = +$('ownLv').value, q = sim.q, pool = poolOf(q), passed = MILES.filter(m => m <= lv).length;
    const subs = [];
    for (const r of own) {
      if (!r.a) continue;
      const a = +r.a, p = pool.find(x => x.a === a), v = parseV(a, r.v);
      if (!Number.isFinite(v)) return ownMsg(`Nhập giá trị cho dòng ${aName(a)}.`);
      const hi = ownMax(p, lv);
      if (v < p.init[0] || v > hi) return ownMsg(`${aName(a)} ở Lv.${lv} chỉ có thể trong khoảng ${fmt(a, p.init[0])} – ${fmt(a, hi)}`
        + (hi < p.cap[1] ? ` (mới ra tối đa ${fmt(a, p.init[1])}, mỗi mốc Lv.4/8/12/16/20 cộng thêm tối đa ${fmt(a, p.up[1])}).` : '.'));
      subs.push({ a, v, n: 0, p, min: needUps(p, v) });
    }
    const [minInit, maxInit] = QBY[q].init;
    if (subs.length < minInit) return ownMsg(`Viên ${QBY[q].color} luôn có ít nhất ${minInit} dòng phụ (ngay từ Lv.1).`);
    if (subs.length > maxInit + passed) return ownMsg(`Viên ${QBY[q].color} Lv.${lv} có tối đa ${maxInit + passed} dòng phụ (mới ra ${maxInit} + ${passed} mốc đã qua).`);
    // mỗi mốc chỉ 1 lần: ra dòng mới hoặc cường hóa 1 dòng → tổng số lần cần không vượt số mốc đã qua
    const budget = passed - Math.max(0, subs.length - maxInit), need = subs.reduce((t, s) => t + s.min, 0);
    if (need > budget) return ownMsg(`Lv.${lv} mới qua ${passed} mốc${subs.length > maxInit ? ` (${subs.length - maxInit} mốc đã dùng để ra dòng mới)` : ''}, còn ${budget} lần cường hóa – các giá trị này cần ít nhất ${need} lần.`);
    // đoán số lần đã cường hóa mỗi dòng từ giá trị (không dưới mức tối thiểu, tổng không vượt số mốc)
    const mid = r => (r[0] + r[1]) / 2;
    subs.forEach(s => s.n = Math.max(s.min, Math.round((s.v - mid(s.p.init)) / mid(s.p.up))));
    while (subs.reduce((t, s) => t + s.n, 0) > budget) subs.filter(s => s.n > s.min).reduce((m, s) => s.n - s.min > m.n - m.min ? s : m).n--;
    gem = { q, slot: sim.slot, main: sim.main, set: sim.set, lv, ess: expBetween(q, 1, lv), subs: subs.map(({ a, v, n }) => ({ a, v, n })) };
    prev = null; block = ''; tally.gems++;
    logs = [`Nhập viên ${QBY[q].color} Lv.${lv} – ${subs.length ? subs.map(s => `${aName(s.a)} ${fmt(s.a, s.v)}`).join(', ') : 'chưa có dòng phụ'}`];
    $('mcOut').innerHTML = '';
    ownMsg(`Đã tạo viên ${QBY[q].color} Lv.${lv}. Tinh Hoa đã tiêu tính từ Lv.1.`, true);
    renderSim();
    $('gemCard').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  $('simQ').onclick = e => { const b = e.target.closest('button[data-q]'); if (!b) return; sim.q = +b.dataset.q; fillPick(); newGem(); };
  $('simSlot').onchange = () => { sim.slot = +$('simSlot').value; fillPick(); newGem(); };
  $('simMain').onchange = () => { sim.main = +$('simMain').value; fillPick(); newGem(); };
  $('simSet').onchange = () => { sim.set = +$('simSet').value; store.set('pm-sim', sim); if (gem) { gem.set = sim.set; renderSim(); } };
  $('simNew').onclick = () => newGem();

  // tỉ lệ ra dòng mới khi viên chưa đủ 4 dòng – đo trong game (10/21 lần với viên 3 dòng), không có trong file game
  const NEW_RATE = 0.5;
  // dòng có thể bốc ở lần nâng tới (đã bỏ dòng bị ngăn cản); w = xác suất trúng dòng đó
  function candidates(g, blocked) {
    const has = new Set(g.subs.map(s => s.a)), nb = p => String(p.a) !== String(blocked);
    const pool = poolOf(g.q).filter(p => p.a !== g.main);
    const olds = pool.filter(p => has.has(p.a) && nb(p));
    const news = g.subs.length < 4 ? pool.filter(p => !has.has(p.a) && nb(p)) : [];
    const newShare = !news.length ? 0 : !olds.length ? 1 : NEW_RATE;
    return [...olds.map(p => ({ ...p, w: (1 - newShare) / olds.length })), ...news.map(p => ({ ...p, w: newShare / news.length }))];
  }
  function rollNew(g) {
    const cnt = ri(...QBY[g.q].init);
    const pool = poolOf(g.q).filter(p => p.a !== g.main);
    g.subs = [];
    for (let i = 0; i < cnt; i++) {
      const p = pickW(pool.filter(x => !g.subs.some(s => s.a === x.a)));
      g.subs.push({ a: p.a, v: ri(...p.init), n: 0 });
    }
  }
  function nextMile(lv) { return MILES.find(m => m > lv) || MAXLV; }
  // 1 lần nâng = lên tới mốc kế tiếp; trả về mô tả
  function stepUp(g, blocked) {
    const to = nextMile(g.lv), cost = expBetween(g.q, g.lv, to);
    g.lv = to; g.ess += cost;
    const p = pickW(candidates(g, blocked));
    const s = g.subs.find(x => x.a === p.a);
    if (s) {
      const add = ri(...p.up); s.v = Math.min(p.cap[1], s.v + add); s.n++;
      return { to, cost, a: p.a, add, up: true };
    }
    const v = ri(...p.init); g.subs.push({ a: p.a, v, n: 0 });
    return { to, cost, a: p.a, add: v, up: false };
  }

  function newGem() {
    gem = { q: sim.q, slot: sim.slot, main: sim.main, set: sim.set, lv: 1, ess: 0, subs: [] };
    rollNew(gem); prev = null; block = ''; logs = []; tally.gems++;
    logs.unshift(`Tạo viên ${QBY[gem.q].color} – ${gem.subs.length ? gem.subs.map(s => `${aName(s.a)} ${fmt(s.a, s.v)}`).join(', ') : 'chưa có dòng phụ'}`);
    $('mcOut').innerHTML = '';
    renderSim();
  }

  function renderSim() {
    const g = gem, q = QBY[g.q], pool = poolOf(g.q);
    const capOf = a => pool.find(p => p.a === a);
    $('gemCard').className = `pm-card q-${q.cls}`;
    $('gemCard').innerHTML = `
      <div class="pm-gh">${gemImg(g.q, g.set, 'big', g.slot)}
        <div><b class="pm-gname">${esc(SETS[g.set].name)}·${ROMAN[g.q - 2]}</b><span class="pm-glv">Lv.${g.lv}</span><small>${esc(q.name)} · Ô ${g.slot}</small></div></div>
      <div class="pm-main"><span>${esc(aName(g.main))}</span><b>+${fmt(g.main, mainVal(g.q, g.slot, g.main, g.lv))}</b></div>
      <div class="pm-subs">${g.subs.map(s => { const c = capOf(s.a);
        return `<div class="pm-sub ${tierOf(s.v, c.up)}"><span>${esc(aName(s.a))}${s.n ? `<em>${'▲'.repeat(s.n)}</em>` : ''}</span><b>+${fmt(s.a, s.v)}</b><small>tối đa ${fmt(s.a, c.cap[1])}</small></div>`; }).join('')
        || '<div class="pm-sub none">Chưa có dòng phụ</div>'}
        ${Array.from({ length: Math.max(0, 4 - g.subs.length) }, () => '<div class="pm-sub slot">— ô dòng phụ trống —</div>').join('')}</div>
      <div class="pm-setfx"><b>Bộ 2 món:</b> ${esc(SETS[g.set].d2)}<br><b>Bộ 4 món:</b> ${esc(SETS[g.set].d4)}</div>`;

    const done = g.lv >= MAXLV;
    const to = nextMile(g.lv), cost = expBetween(g.q, g.lv, to);
    $('upTitle').textContent = done ? 'Đã tối đa Lv.20' : `Nâng Lv.${g.lv} → Lv.${to}`;
    // ngăn cản: dòng đã có trước, rồi dòng chưa nhận (khi còn chỗ)
    const has = new Set(g.subs.map(s => s.a));
    const opts = [...g.subs.map(s => s.a), ...(g.subs.length < 4 ? pool.filter(p => p.a !== g.main && !has.has(p.a)).map(p => p.a) : [])];
    if (block && !opts.includes(+block)) block = '';
    $('blockSel').innerHTML = '<option value="">Không</option>' + opts.map(a => `<option value="${a}" ${String(a) === String(block) ? 'selected' : ''}>${esc(aName(a))}${has.has(a) ? '' : ' (chưa nhận)'}</option>`).join('');
    $('blockSel').disabled = done;
    const cand = done ? [] : candidates(g, block), tw = cand.reduce((s, x) => s + x.w, 0);
    const pct = w => (w / tw * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '%';
    const newW = cand.filter(p => !has.has(p.a)).reduce((s, x) => s + x.w, 0);
    $('odds').innerHTML = done ? '' : `<div class="pm-oh">Tỉ lệ lần này</div>
      ${g.subs.map(s => { const c = cand.find(p => p.a === s.a); return `<div class="pm-od ${c ? '' : 'off'}"><span>Cường hóa ${esc(aName(s.a))}</span><b>${c ? pct(c.w) : '0% (ngăn cản)'}</b></div>`; }).join('')}
      ${g.subs.length < 4 ? `<div class="pm-od new"><span>Ra dòng mới <small>(${cand.filter(p => !has.has(p.a)).length} dòng có thể ra, mỗi dòng ${pct(cand.find(p => !has.has(p.a))?.w || 0)})</small></span><b>${pct(newW)}</b></div>` : ''}`;
    $('btnUp').disabled = done;
    $('btnUp').innerHTML = done ? 'Đã Lv.20' : `Nâng tới Lv.${to} ${essIcon}<b>${n(cost)}</b>${block ? ` + <img class="pm-ess" src="${ITEM}1291.webp" alt="">1` : ''}`;
    $('btnMax').disabled = done;

    const left = expBetween(g.q, g.lv, MAXLV);
    $('cost').innerHTML = `<h3>Đã tiêu</h3>
      <div class="pm-ct"><span>${essIcon}Tinh Hoa viên này</span><b>${n(g.ess)}</b></div>
      <div class="pm-ct"><span>${essIcon}Còn cần tới Lv.20</span><b>${n(left)}</b></div>
      <div class="pm-ct"><span><img class="pm-ess" src="${ITEM}1291.webp" alt="">Chất Ngăn Cản</span><b>${n(tally.block)}</b></div>
      <div class="pm-ct"><span><img class="pm-ess" src="${ITEM}1290.webp" alt="">Chất Khôi Phục</span><b>${n(tally.undo)}</b></div>
      <div class="pm-ct"><span>${essIcon}Tổng Tinh Hoa mọi lần đập</span><b>${n(tally.ess)}</b></div>`;
    $('log').innerHTML = logs.slice(0, 60).map(l => `<li>${l}</li>`).join('');
    fillMc();
  }

  $('blockSel').onchange = () => { block = $('blockSel').value; renderSim(); };
  // Như game: các cấp thường lên thẳng; cấp mốc (4/8/12/16/20) hiện bảng "Xem trước tăng cấp".
  // Khôi Phục = ở lại cấp ngay trước mốc (Tinh Hoa đã nạp không hoàn); Xác định = nhận kết quả, hết khôi phục được.
  function doUp(auto) {
    if (gem.lv >= MAXLV) return;
    const to = nextMile(gem.lv), pre = expBetween(gem.q, gem.lv, to - 1);
    gem.ess += pre; tally.ess += pre; gem.lv = to - 1;
    prev = JSON.parse(JSON.stringify(gem));
    const usedBlock = block;
    const r = stepUp(gem, usedBlock);
    tally.ess += r.cost; if (usedBlock) tally.block++;
    r.block = usedBlock;
    logs.unshift(`Lv.${r.to}: ${r.up ? `cường hóa <b>${esc(aName(r.a))}</b> +${fmt(r.a, r.add)}` : `ra dòng mới <b class="nw">${esc(aName(r.a))}</b> +${fmt(r.a, r.add)}`}`
      + (usedBlock ? ` <small>(ngăn ${esc(aName(+usedBlock))})</small>` : '') + ` <small>· ${n(pre + r.cost)} Tinh Hoa</small>`);
    if (auto) prev = null; else showPreview(r);
  }
  function showPreview(r) {
    const a = prev, b = gem;
    const row = (name, x, y, attr, cls = '') => `<div class="pm-pvr ${cls}"><span>${esc(name)}:</span><b>${x}</b><i>»</i><b class="nv">${y}</b>${cls ? '<u>▲</u>' : ''}</div>`;
    $('pvBody').innerHTML = row('Cấp độ', a.lv, b.lv, null, 'lv')
      + row(aName(b.main), fmt(b.main, mainVal(b.q, b.slot, b.main, a.lv)), fmt(b.main, mainVal(b.q, b.slot, b.main, b.lv)), b.main, 'up')
      + b.subs.map(s => { const o = a.subs.find(x => x.a === s.a);
          return row(aName(s.a), o ? fmt(s.a, o.v) : '—', fmt(s.a, s.v), s.a, !o ? 'up new' : o.v !== s.v ? 'up' : ''); }).join('');
    $('pvUndoN').textContent = `${n(tally.undo)} đã dùng`;
    $('preview').hidden = false;
    $('pvOk').focus();
  }
  $('btnUp').onclick = () => { doUp(false); renderSim(); };
  $('btnMax').onclick = () => { while (gem.lv < MAXLV) doUp(true); renderSim(); };
  $('pvOk').onclick = () => { prev = null; $('preview').hidden = true; renderSim(); };
  $('pvUndo').onclick = () => {
    if (!prev) return;
    const spent = gem.ess; gem = prev; gem.ess = spent; prev = null; tally.undo++;
    logs.unshift(`<span class="und">Khôi phục – ở lại Lv.${gem.lv}</span> <small>(không hoàn Tinh Hoa)</small>`);
    $('preview').hidden = true; renderSim();
  };

  /* ---------- ước tính Monte Carlo ---------- */
  function fillMc() {
    const keep = $('mcLine').value;
    const pool = poolOf(gem.q).filter(p => p.a !== gem.main);
    $('mcLine').innerHTML = pool.map(p => `<option value="${p.a}" ${String(p.a) === keep ? 'selected' : ''}>${esc(aName(p.a))}</option>`).join('');
    const k = $('mcK').value || '0';
    $('mcK').innerHTML = [0, 1, 2, 3, 4, 5].map(i => `<option value="${i}" ${String(i) === k ? 'selected' : ''}>${i ? i + ' lần' : 'Chỉ cần có dòng'}</option>`).join('');
  }
  $('mcRun').onclick = () => {
    const a = +$('mcLine').value, k = +$('mcK').value, N = 20000;
    let ok = 0, sumV = 0;
    for (let i = 0; i < N; i++) {
      const g = JSON.parse(JSON.stringify(gem));
      while (g.lv < MAXLV) stepUp(g, '');
      const s = g.subs.find(x => x.a === a);
      if (s && s.n >= k) { ok++; sumV += s.v; }
    }
    const p = ok / N * 100;
    $('mcOut').innerHTML = `<b>${p.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}%</b> số viên đạt
      <i>${esc(aName(a))}${k ? ` cường hóa ≥ ${k} lần` : ''}</i>${ok ? ` · trung bình ${fmt(a, Math.round(sumV / ok))}` : ''}
      ${p > 0 ? `<small>≈ cứ ${n(Math.max(1, Math.round(100 / p)))} viên như vầy thì 1 viên đạt</small>` : ''}`;
  };

  /* =================== BUFF 6 Ô =================== */
  const board = store.get('pm-board') || Array.from({ length: 6 }, (_, i) => ({ q: 8, main: null, lv: 20, set: 103 }));
  let pickSlot = 0;
  function renderBoard() {
    board.forEach((s, i) => { const ms = mainsOf(s.q, i + 1); if (!ms.some(m => m[0] === s.main)) s.main = ms[0][0]; });
    $('wheel').innerHTML = board.map((s, i) => { const [x, y] = boxPos(i), [cx, cy] = SLOT_POS[i];
      return `<button class="pm-wg ${i === pickSlot ? 'on' : ''}" data-w="${i}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%" title="Ô ${i + 1} · ${esc(aName(s.main))}">
        ${gemImg(s.q, s.set, '', i + 1)}</button><em class="pm-wlv" style="left:${cx}%;top:${cy + 8.5}%">Lv.${s.lv}</em>`; }).join('');
    $('slots').innerHTML = board.map((s, i) => {
      const ms = mainsOf(s.q, i + 1);
      return `<div class="pm-slot q-${QBY[s.q].cls} ${i === pickSlot ? 'on' : ''}" data-i="${i}">
        ${gemImg(s.q, s.set, '', i + 1)}
        <div class="pm-sf">
          <b>Ô ${i + 1} · ${SLOT_NAMES[i]}</b>
          <div class="pm-sfr">
            <select data-k="q">${QS.map(q => `<option value="${q.q}" ${q.q === s.q ? 'selected' : ''}>${esc(q.color)}</option>`).join('')}</select>
            <select data-k="lv">${Array.from({ length: MAXLV }, (_, l) => `<option value="${l + 1}" ${l + 1 === s.lv ? 'selected' : ''}>Lv.${l + 1}</option>`).join('')}</select>
          </div>
          <select data-k="main" ${ms.length < 2 ? 'disabled' : ''}>${ms.map(m => `<option value="${m[0]}" ${m[0] === s.main ? 'selected' : ''}>${esc(aName(m[0]))}</option>`).join('')}</select>
          <select data-k="set">${PM.sets.map(x => `<option value="${x.id}" ${x.id === s.set ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
          <span class="pm-sv">+${fmt(s.main, mainVal(s.q, i + 1, s.main, s.lv))}</span>
        </div></div>`;
    }).join('');
    const tot = new Map();
    board.forEach((s, i) => tot.set(s.main, (tot.get(s.main) || 0) + mainVal(s.q, i + 1, s.main, s.lv)));
    $('total').innerHTML = [...tot].map(([a, v]) => `<div class="pm-ct"><span>${esc(aName(a))}</span><b>+${fmt(a, v)}</b></div>`).join('');
    const cnt = {}; board.forEach(s => cnt[s.set] = (cnt[s.set] || 0) + 1);
    const fx = Object.entries(cnt).filter(([, c]) => c >= 2).map(([id, c]) => { const st = SETS[id];
      return `<div class="pm-sfx"><img src="img/set-${id}.webp" alt=""><div><b>${esc(st.name)} <small>(${c} viên)</small></b>
        <span class="on">2 món: ${esc(st.d2)}</span><span class="${c >= 4 ? 'on' : ''}">4 món: ${esc(st.d4)}</span></div></div>`; });
    $('setFx').innerHTML = fx.join('') || '<p class="pm-note">Chưa đủ 2 viên cùng bộ.</p>';
    store.set('pm-board', board);
  }
  $('wheel').onclick = e => {
    const b = e.target.closest('[data-w]'); if (!b) return;
    pickSlot = +b.dataset.w; renderBoard();
    document.querySelector(`.pm-slot[data-i="${pickSlot}"]`).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  $('slots').onfocusin = e => { const c = e.target.closest('[data-i]'); if (c && +c.dataset.i !== pickSlot) { pickSlot = +c.dataset.i;
    document.querySelectorAll('.pm-wg,.pm-slot').forEach(el => el.classList.toggle('on', +(el.dataset.w ?? el.dataset.i) === pickSlot)); } };
  $('slots').onchange = e => {
    const sel = e.target.closest('select[data-k]'), i = +e.target.closest('[data-i]').dataset.i;
    board[i][sel.dataset.k] = +sel.value; renderBoard();
  };

  /* =================== TINH HOA =================== */
  const ex = Object.assign({ q: 8, from: 1, to: 20 }, store.get('pm-exp') || {});
  function renderExp() {
    qButtons($('expQ'), ex.q);
    if (ex.to <= ex.from) ex.to = Math.min(MAXLV, ex.from + 1);
    $('expFrom').innerHTML = Array.from({ length: MAXLV - 1 }, (_, l) => `<option value="${l + 1}" ${l + 1 === ex.from ? 'selected' : ''}>Lv.${l + 1}</option>`).join('');
    $('expTo').innerHTML = Array.from({ length: MAXLV - ex.from }, (_, l) => { const v = ex.from + l + 1; return `<option value="${v}" ${v === ex.to ? 'selected' : ''}>Lv.${v}${MILES.includes(v) ? ' ★' : ''}</option>`; }).join('');
    const need = expBetween(ex.q, ex.from, ex.to);
    const miles = MILES.filter(m => m > ex.from && m <= ex.to).length;
    $('expOut').innerHTML = `${essIcon}<b>${n(need)}</b><span>Tinh Hoa · ${miles} lần ra / cường hóa dòng phụ</span>`;
    const inv = expBetween(ex.q, 1, ex.to), kept = refundExp(ex.q, ex.to);
    $('decOut').innerHTML = `${essIcon}<b>${n(QBY[ex.q].essence + kept)}</b><span>Viên ${esc(QBY[ex.q].color)} Lv.${ex.to}: ${n(QBY[ex.q].essence)} gốc + ${n(kept)} / ${n(inv)} EXP đã nạp</span>`;
    $('expTable').innerHTML = `<table class="pm-tb"><thead><tr><th>Cấp</th>${QS.map(q => `<th class="q-${q.cls}">${esc(q.color)}</th>`).join('')}</tr></thead><tbody>
      ${Array.from({ length: MAXLV - 1 }, (_, l) => `<tr class="${MILES.includes(l + 2) ? 'mile' : ''}"><td>Lv.${l + 1} → ${l + 2}${MILES.includes(l + 2) ? ' ★' : ''}</td>${QS.map(q => `<td>${n(PM.exp[q.q][l])}</td>`).join('')}</tr>`).join('')}
      <tr class="sum"><td>Lv.1 → 20</td>${QS.map(q => `<td>${n(expBetween(q.q, 1, MAXLV))}</td>`).join('')}</tr>
      <tr><td>Phân tách Lv.1</td>${QS.map(q => `<td>${n(q.essence)}</td>`).join('')}</tr>
      <tr><td>Phân tách Lv.20</td>${QS.map(q => `<td>${n(q.essence + refundExp(q.q, MAXLV))}</td>`).join('')}</tr></tbody></table>
      <p class="pm-note">★ = cấp ra hoặc cường hóa dòng phụ.</p>`;
    store.set('pm-exp', ex);
  }
  $('expQ').onclick = e => { const b = e.target.closest('button[data-q]'); if (b) { ex.q = +b.dataset.q; renderExp(); } };
  $('expFrom').onchange = () => { ex.from = +$('expFrom').value; renderExp(); };
  $('expTo').onchange = () => { ex.to = +$('expTo').value; renderExp(); };

  /* =================== TRA CỨU =================== */
  let refPool = 2001;
  function renderRef() {
    $('refSets').innerHTML = PM.sets.map(s => `<div class="pm-sfx"><img src="img/set-${s.id}.webp" alt=""><div><b>${esc(s.name)}</b>
      <span>2 món: ${esc(s.d2)}</span><span>4 món: ${esc(s.d4)}</span></div></div>`).join('');
    const pools = [...new Set(QS.map(q => q.pool))];
    const who = p => QS.filter(q => q.pool === p).map(q => q.color).join(', ');
    $('refPool').innerHTML = pools.map(p => `<button data-p="${p}" class="${p === refPool ? 'on' : ''}">${who(p)}</button>`).join('');
    $('refSub').textContent = '· số dòng lúc mới ra: ' + QS.map(q => `${q.color} ${q.init[0] === q.init[1] ? q.init[0] : q.init.join('–')}`).join(' · ');
    $('refLines').innerHTML = `<table class="pm-tb"><thead><tr><th>Dòng</th><th>Mới ra</th><th>Mỗi lần cường hóa</th><th>Tối đa</th></tr></thead><tbody>
      ${PM.pools[refPool].map(([a, , i, u, c]) => `<tr><td>${esc(aName(a))}</td><td>${fmt(a, i[0])} – ${fmt(a, i[1])}</td><td>+${fmt(a, u[0])} – ${fmt(a, u[1])}</td><td>${fmt(a, c[1])}</td></tr>`).join('')}</tbody></table>`;
    $('refMain').innerHTML = `<table class="pm-tb"><thead><tr><th>Ô</th><th>Chỉ số</th>${QS.map(q => `<th class="q-${q.cls}">${esc(q.color)}<small>Lv.1 / Lv.20</small></th>`).join('')}</tr></thead><tbody>
      ${SLOT_NAMES.map((sn, i) => mainsOf(8, i + 1).map((m, j) => `<tr>${j ? '' : `<td rowspan="${mainsOf(8, i + 1).length}">${i + 1} · ${sn}</td>`}<td>${esc(aName(m[0]))}</td>
        ${QS.map(q => { const v = mainVal(q.q, i + 1, m[0], 1); return `<td>${fmt(m[0], v)} / ${fmt(m[0], v * 20)}</td>`; }).join('')}</tr>`).join('')).join('')}</tbody></table>`;
  }
  $('refPool').onclick = e => { const b = e.target.closest('button[data-p]'); if (b) { refPool = +b.dataset.p; renderRef(); } };

  /* =================== ĐỀ XUẤT THEO HỆ (js/rec.js, sửa tay) =================== */
  function renderRec() {
    const setBy = Object.fromEntries(PM.sets.map(s => [s.name.toLowerCase(), s]));
    const recs = typeof PM_REC === 'undefined' ? [] : PM_REC;
    $('recs').innerHTML = recs.map(c => {
      const has = c.sets && c.sets.length;
      const body = !has ? '<p class="pm-rnone">Chưa có đề xuất</p>' : `
        ${(Array.isArray(c.sets[0][0]) ? c.sets : [c.sets]).map((combo, ci, all) => `<div class="pm-rsets">${all.length > 1 ? `<em class="pm-ror">Cách ${ci + 1}</em>` : ''}${combo.map(([nm, k]) => { const s = setBy[String(nm).toLowerCase()];
          return `<div class="pm-rset" ${s ? `title="2 món: ${esc(s.d2)}&#10;4 món: ${esc(s.d4)}"` : ''}>${s ? `<img src="img/set-${s.id}.webp" alt="">` : ''}<b>${esc(nm)}</b><span>${k} viên</span></div>`; }).join('')}</div>`).join('')}
        ${[4, 5, 6].filter(k => c.mains?.[k]?.length).map(k => `<div class="pm-ct"><span>Vị trí ${ROMAN[k]} <small>· ${SLOT_NAMES[k - 1]}</small></span><b>${c.mains[k].map(esc).join('<br>')}</b></div>`).join('')}
        ${c.subs?.length ? `<div class="pm-rsubs"><span class="pm-lb">Dòng phụ ưu tiên</span><ol>${c.subs.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>` : ''}
        ${c.note ? `<p class="pm-note">${esc(c.note)}</p>` : ''}`;
      return `<article class="pm-rec ${has ? '' : 'empty'}"><header><img src="../../assets/img/job/${esc(c.id)}.webp" alt=""><h3>${esc(c.name)}</h3></header>${body}</article>`;
    }).join('');
  }

  /* ---------- khởi động ---------- */
  fillPick(); newGem(); tally.gems = 0;
  renderBoard(); renderExp(); renderRef(); renderRec();
  const TABS = ['sim', 'board', 'exp', 'rec', 'ref'];
  const h = location.hash.slice(1);
  showTab(TABS.includes(h) ? h : 'sim');
  window.addEventListener('hashchange', () => { const t = location.hash.slice(1); if (TABS.includes(t)) showTab(t); });
})();
