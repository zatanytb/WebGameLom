/* =====================================================================
   Tính Toán Tăng Cấp – Thú Cưỡi (Dây Cót Vô Hạn), Thần Khí (Búa Thần Uy), Đeo Lưng (Xu Lông Vũ)
   Dữ liệu: js/data.js (TC_MOUNT, TC_ART, TC_FEATHER). Mỗi cấp i (0-based): [tổng vật phẩm để tới cấp này, Buff %, kỹ năng %]
   Trạng thái nằm trên link: #thu-cuoi&c=7-7&p=13852&t=30-10&o=26093 · #than-khi&c=59&t=61 · #deo-lung&a=62&h=96&d=61&t=100
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const nf = new Intl.NumberFormat('vi-VN');
  const n = v => nf.format(v);
  const short = v => v >= 1e9 ? `≈ ${(v / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} tỷ`
                   : v >= 1e6 ? `≈ ${(v / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} triệu`
                   : v >= 1e4 ? `≈ ${(v / 1e3).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} nghìn` : '';
  const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const pctTxt = v => v.toFixed(1).replace('.', ',');
  const toInt = v => { const x = parseInt(v); return Number.isFinite(x) ? x : null; };

  /* ---------- Icon vật phẩm (vẽ tay) ---------- */
  const ICON = {
    key: '<svg class="tc-ic key" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="6" cy="7" rx="4.3" ry="3.6"/><ellipse cx="6" cy="17" rx="4.3" ry="3.6"/><circle cx="9.5" cy="12" r="2.6"/><rect x="10" y="10.8" width="11" height="2.4" rx="1"/><rect x="18.5" y="8.6" width="3" height="6.8" rx="1"/></svg>',
    ham: '<svg class="tc-ic ham" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3.5" width="12" height="7" rx="1.6" transform="rotate(-35 9 7)"/><rect x="10.3" y="9" width="2.6" height="13" rx="1.2" transform="rotate(-35 11.6 15.5)" class="h"/></svg>',
    coin: '<svg class="tc-ic coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="6.6" class="r"/><path class="f" d="M15.5 6.5c-4 .6-6.6 3.8-7 8.6l-1 2.4 1.6-1.6c4.4-.3 6.4-4.4 6.4-9.4z"/></svg>',
    gold: '<svg class="tc-ic gold" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="6.4" class="r"/><path class="s" d="M9.5 9.5c.6-1.3 4.4-1.6 4.9.3M14.5 14.5c-.6 1.3-4.4 1.6-4.9-.3"/></svg>',
    ore: '<svg class="tc-ic ore" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15l3-7 6-3 6 2 3 6-2 6-7 2-7-2z"/><path class="l" d="M6 8l4 4 8-5M10 12l-1 9M10 12l11 1"/></svg>',
    // vé tăng tốc 5 phút: vé cam nghiêng, mũi tên ">>" + "5min"
    ticket: '<svg class="tc-tix" viewBox="0 0 44 28" aria-hidden="true"><defs><linearGradient id="tixg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a24a"/><stop offset="1" stop-color="#c8641e"/></linearGradient></defs>'
      + '<g transform="rotate(-8 22 14)"><path d="M4 5h36a2 2 0 0 1 2 2v4a3 3 0 0 0 0 6v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a3 3 0 0 0 0-6V7a2 2 0 0 1 2-2z" fill="url(#tixg)" stroke="#7a3a10" stroke-width="1.4"/>'
      + '<path d="M7 9.5l4 4.5-4 4.5zM12 9.5l4 4.5-4 4.5z" fill="#ffe14d" stroke="#8a4a10" stroke-width=".8" stroke-linejoin="round"/>'
      + '<text x="29.5" y="19.2" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="12" fill="#fff" stroke="#6b2f0c" stroke-width="2.2" paint-order="stroke">5<tspan font-size="7">min</tspan></text></g></svg>',
    clock: '<svg class="tc-ic clock" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path class="l" d="M12 6.5V12l3.8 2.4"/></svg>',
    gem: '<svg class="tc-ic gem" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10l5 6-10 12L2 9z"/><path class="l" d="M2 9h20M7 3l5 18M17 3l-5 18M7 3l-1.5 6M17 3l1.5 6"/></svg>',
    // mảnh Đồng Hành: mảnh ghép
    frag: '<svg class="tc-ic frag" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h4.2a2.6 2.6 0 1 1 5 0H18v4.2a2.6 2.6 0 1 1 0 5V21H4v-4.6a2.6 2.6 0 1 0 0-5z"/></svg>',
    // Vé Đồng Hành
    // Vé Đồng Hành (Phiếu thẻ đồng hành): vé hồng tím nghiêng, giữa có dấu chân trắng
    pass: '<svg class="tc-tix pass" viewBox="0 0 44 28" aria-hidden="true"><defs><linearGradient id="passg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f45ad8"/><stop offset="1" stop-color="#a51c8f"/></linearGradient></defs>'
      + '<g transform="rotate(-14 22 14)"><path d="M5 5h34a2 2 0 0 1 2 2v4a3 3 0 0 0 0 6v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4a3 3 0 0 0 0-6V7a2 2 0 0 1 2-2z" fill="url(#passg)" stroke="#5c0d52" stroke-width="1.4"/>'
      + '<path d="M9 8.5v11M35 8.5v11" stroke="#ffd2f4" stroke-width="1" stroke-dasharray="1.6 1.6" opacity=".8"/>'
      + '<ellipse cx="22" cy="14" rx="9" ry="7.6" fill="#ffe8fa" stroke="#c23aa9" stroke-width=".8"/>'
      + '<g fill="#fff" stroke="#b02a98" stroke-width=".7"><path d="M22 12.6c2.3 0 4 1.9 4 3.4 0 1.3-1.2 1.6-2 1.4-.9-.2-1.3-.5-2-.5s-1.1.3-2 .5c-.8.2-2-.1-2-1.4 0-1.5 1.7-3.4 4-3.4z"/>'
      + '<ellipse cx="17.6" cy="11.6" rx="1.3" ry="1.7" transform="rotate(-20 17.6 11.6)"/><ellipse cx="20.4" cy="9.6" rx="1.3" ry="1.8"/>'
      + '<ellipse cx="23.6" cy="9.6" rx="1.3" ry="1.8"/><ellipse cx="26.4" cy="11.6" rx="1.3" ry="1.7" transform="rotate(20 26.4 11.6)"/></g></g></svg>',
  };

  /* ---------- Cấu hình 3 loại ---------- */
  const level = lv => ({ max: lv.length - 1, cum: i => lv[i][0], buff: i => lv[i][1], skill: i => lv[i][2],
                         step(i) { return i < this.max ? lv[i + 1][0] - lv[i][0] : 0; } });
  const MOUNT = level(TC_MOUNT), ART = level(TC_ART), FEATHER = level(TC_FEATHER);
  // Công Nghệ: cấp i = Lv.i (0–999); [tổng Quặng, tổng giây, chỉ số %]
  const TECH = { max: TC_TECH.length - 1, cum: i => TC_TECH[i][0], sec: i => TC_TECH[i][1], buff: i => TC_TECH[i][2],
                 step(i) { return i < this.max ? TC_TECH[i + 1][0] - TC_TECH[i][0] : 0; } };
  // Đèn Thần: cấp i = Lv.i+1 (Lv.1–35). Lên 1 cấp = mua đủ các ô (mỗi ô cùng giá Xu) rồi chờ hết thời gian.
  const LAMP = (() => {
    const cg = [0], cs = [0];
    for (let i = 0; i < TC_LAMP.length - 1; i++) { cg.push(cg[i] + TC_LAMP[i][0] * TC_LAMP[i][1]); cs.push(cs[i] + TC_LAMP[i][2]); }
    return { max: TC_LAMP.length - 1, cum: i => cg[i], sec: i => cs[i], step: i => cg[i + 1] - cg[i],
             segs: i => TC_LAMP[i][0], seg: i => TC_LAMP[i][1], wait: i => TC_LAMP[i][2], rates: i => TC_LAMP[i][3] };
  })();
  // Đồng Hành: cấp i = Lv.i+1 (Lv.1–200). cum(i) = tổng mảnh để có Lv.i+1 (Lv.1 = mở khóa 1 mảnh), mọi pet dùng chung bảng.
  const PET = (() => {
    const cum = [];
    TC_PET.cost.reduce((s, v, i) => (cum[i] = s + v), 0);
    return { max: TC_PET.cost.length - 1, cum: i => cum[i], step: i => TC_PET.cost[i + 1] || 0, buff: (i, q) => (i + 1) * TC_PET.buff[q] };
  })();
  // Mảnh của 1 pet bậc q nhận được trung bình mỗi lượt quay, ở cấp độ vòng quay L (0-based).
  // Ghép: mọi pet bậc thấp hơn coi như đã tối đa → mảnh bậc k thành 1/3 mảnh bậc k+1, cứ thế lên tới bậc q.
  // Mảnh quay trực tiếp chia cho số pet bậc q trong vòng quay; mảnh ghép ra pet "bất kỳ đã mở khóa" → chia cho số pet bậc q đã mở khóa (un).
  const petRate = (q, L, merge, un) => {
    const w = TC_PET.pool[L][1].map(v => v / 10000);
    let direct = w[q - 1], merged = 0;
    if (merge) for (let k = 1; k < q; k++) merged += w[k - 1] / TC_PET.merge ** (q - k);
    const per = TC_PET.count[q - 1];
    const unl = un || per;
    return { direct: direct / per, merged: merged / unl, total: direct / per + merged / unl, per, unl };
  };
  const PET_Q = [[6, 'Cam'], [7, 'Đỏ'], [8, 'Hồng']];
  // Quay bằng Kim Cương Hồng: 16.000 KC Hồng = 999 lượt (theo người chơi)
  const PET_GEM_SPINS = 999, PET_GEM = 16000;
  const petGem = spins => Math.ceil(spins * PET_GEM / PET_GEM_SPINS);
  const RARITY = [['Thường', '#9a9a9a'], ['Ưu', '#3f9a6e'], ['Tinh Xảo', '#5a83c8'], ['Hiếm Có', '#a965d8'], ['Trác Việt', '#c9a63a'],
    ['Sử Thi', '#e8792b'], ['Huyền Thoại', '#e2484c'], ['Bất Diệt', '#ef6b8d'], ['Siêu Việt', '#3fb0e0'], ['Mạ Vàng', '#f2b51f'], ['Vĩnh viễn', '#c9a2ff']];
  const rate = v => (v / 1000).toFixed(3).replace('.', ',');
  // Thời gian: "29 ngày 10 giờ 30 phút" và dạng giờ như trong game "706:30:00"
  const pad = v => String(v).padStart(2, '0');
  const hms = s => `${Math.floor(s / 3600)}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`;
  const dur = s => { const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    return [d && `${n(d)} ngày`, h && `${h} giờ`, m && `${m} phút`].filter(Boolean).join(' ') || '0 phút'; };
  const parseHms = s => { const p = String(s || '').trim().split(/[:.\s]+/).map(Number);
    if (!p[0] && p.length < 2 || p.some(x => !Number.isFinite(x) || x < 0)) return null;
    while (p.length < 3) p.push(0);                       // "20" = 20 giờ, "20:02" = 20 giờ 2 phút
    return p[0] * 3600 + p[1] * 60 + p[2]; };
  // Vé tăng tốc nghiên cứu: 1 vé = 5 phút, mua 1 vé = 30 Kim Cương Hồng
  const TICKET_MIN = 5, TICKET_GEM = 30;
  function ticketBlock(sec, have) {
    if (sec <= 0) return '';
    const need = Math.ceil(sec / (TICKET_MIN * 60));
    let ownTxt = '';
    if (have !== null) {
      const lack = need - have;
      ownTxt = lack <= 0
        ? `<p class="ok">✓ ${n(have)} vé đang có là đủ, còn dư <b>${n(-lack)}</b> vé.</p>`
        : `<p>Dùng hết ${n(have)} vé đang có trừ được ~${n(Math.round(have * TICKET_MIN / 60))} giờ, còn lại <b>${dur(sec - have * TICKET_MIN * 60)}</b>.</p>
           <p>Mua thêm <b>${n(lack)}</b> vé = <span>${ICON.gem}<b class="pk">${n(lack * TICKET_GEM)}</b></span> Kim Cương Hồng.</p>`;
    }
    return `<div class="tt-tix">
      <small>Tăng tốc hết bằng vé (${TICKET_MIN} phút/vé)</small>
      <div class="row"><span>${ICON.ticket}<b>${n(need)}</b> vé</span><span class="eq">=</span><span>${ICON.gem}<b class="pk">${n(need * TICKET_GEM)}</b></span></div>
      <em>${short(need * TICKET_GEM) || n(need * TICKET_GEM)} Kim Cương Hồng nếu mua toàn bộ · ${TICKET_GEM} KC Hồng / 1 vé</em>
      ${ownTxt}</div>`;
  }
  const tierOf = i => Math.floor(i / 10) + 1, starOf = i => i % 10 + 1;
  const TABS = {
    'thu-cuoi': {
      name: 'Thú Cưỡi', emoji: '🐎', tr: MOUNT, icon: ICON.key, item: 'Dây Cót', itemFull: 'Dây Cót Vô Hạn',
      gem: 35,              // shop: Xe 1.000 Dây Cót Vô Hạn = 35.000 Kim Cương Hồng
      intro: 'Nhập bậc, sao hiện tại và mục tiêu để biết cần bao nhiêu <b>Dây Cót Vô Hạn</b> (30 bậc × 10 sao) và bao nhiêu Kim Cương Hồng nếu phải mua.',
      skill: TC_SKILL.mount, picker: 'tierstar',
      label: i => `Bậc ${tierOf(i)} · ${starOf(i)} sao`, sub: i => `${starOf(i)}★`, group: g => `Bậc ${g + 1}`, groupCol: 'Bậc',
      fmt: i => `${tierOf(i)}-${starOf(i)}`,
      parse: s => { const m = /^(\d+)-(\d+)$/.exec(s || ''); if (!m) return null; const t = +m[1], st = +m[2];
        return t >= 1 && t <= 30 && st >= 1 && st <= 10 ? (t - 1) * 10 + st - 1 : null; },
      progLabel: 'Điểm Hạnh Phúc đang có', progHint: 'Số bên trái trên thanh "Điểm Hạnh Phúc" trong game (để trống nếu chưa có).',
      ownEx: 26093, stepTxt: 'điểm sang sao tiếp',
      quick: [['+1 sao', c => c + 1], ['Bậc tiếp theo', c => tierOf(c) < 30 ? tierOf(c) * 10 : 299], ['Tối đa 30★10', () => 299]],
      foot: '"Cả bậc" = từ 1 sao của bậc đó lên 1 sao bậc kế tiếp (bậc 30: từ 1 lên 10 sao).',
    },
    'than-khi': {
      name: 'Thần Khí', emoji: '🔨', tr: ART, icon: ICON.ham, item: 'Búa', itemFull: 'Búa Thần Uy',
      intro: 'Nhập cấp hiện tại và cấp mục tiêu để biết cần bao nhiêu <b>Búa Thần Uy</b> (Lv.1 – 300).',
      skill: TC_SKILL.art, picker: 'level',
      label: i => `Lv.${i + 1}`, sub: i => `${i + 1}`, group: g => `Lv.${g * 10 + 1}–${Math.min(ART.max + 1, g * 10 + 10)}`, groupCol: 'Cấp',
      fmt: i => `${i + 1}`, parse: s => { const v = toInt(s); return v >= 1 && v <= ART.max + 1 ? v - 1 : null; },
      progLabel: 'Tiến độ đang có', progHint: 'Số bên trái trên thanh tiến độ dưới bảng Buff trong game (để trống nếu là 0).',
      ownEx: 37521, stepTxt: 'sang cấp tiếp',
      quick: [['+1 cấp', c => c + 1], ['+10 cấp', c => c + 10],
              ['Mốc kỹ năng tiếp', c => { for (let i = c + 1; i <= ART.max; i++) if (ART.skill(i) !== ART.skill(i - 1)) return i; return ART.max; }],
              ['Tối đa Lv.300', () => ART.max]],
      foot: '"Cả nhóm" = từ cấp đầu nhóm lên cấp đầu nhóm kế tiếp (nhóm cuối: lên Lv.300).',
    },
    'deo-lung': {
      name: 'Đeo Lưng', emoji: '🪶', tr: FEATHER, icon: ICON.coin, item: 'Xu', itemFull: 'Xu Lông Vũ',
      intro: 'Mỗi lông vũ <b>ATK · HP · DEF</b> nâng riêng (Lv.1 – 250) bằng <b>Xu Lông Vũ</b>. Nhập cấp từng lông vũ để biết tổng Xu cần.',
      picker: 'feather', group: g => `Lv.${g * 10 + 1}–${Math.min(FEATHER.max + 1, g * 10 + 10)}`, groupCol: 'Cấp', sub: i => `${i + 1}`,
      ownEx: 640,
      foot: '3 lông vũ dùng chung một bảng chi phí. "Cả nhóm" = từ cấp đầu nhóm lên cấp đầu nhóm kế tiếp (nhóm cuối: lên Lv.250).',
    },
    'cong-nghe': {
      name: 'Công Nghệ', emoji: '⚙️', tr: TECH, icon: ICON.ore, item: 'Quặng', itemFull: 'Quặng',
      intro: '<span class="tc-note">⚠️ Chỉ tính toán <u>3 mốc cuối cùng</u> trong bảng Công Nghệ</span>'
        + '<b>ATK · HP · DEF</b> (Lv.0 – 999): tính <b>Quặng</b> và <b>thời gian nghiên cứu</b> cần để lên cấp mục tiêu.',
      picker: 'tech', gs: 50, group: g => `Lv.${g * 50 + 1}–${Math.min(TECH.max, g * 50 + 50)}`, groupCol: 'Cấp', sub: i => `${i}`,
      ownEx: 8593400,
      foot: '3 công nghệ dùng chung một bảng. Mỗi nhóm = nghiên cứu từ cấp đầu nhóm tới cấp cuối nhóm. Thời gian là thời gian gốc trong dữ liệu game, chưa trừ tăng tốc.',
    },
  };
  TABS['den-than'] = {
    name: 'Đèn Thần', emoji: '🪔', tr: LAMP, kind: 'lamp', picker: 'level', icon: ICON.gold, item: 'Xu', itemFull: 'Xu',
    intro: 'Tính <b>Xu</b>, <b>thời gian chờ</b> và <b>vé tăng tốc</b> để tăng cấp Đèn Thần (Lv.1 – 35), kèm tỉ lệ nhận trang bị theo phẩm chất.',
    label: i => `Lv.${i + 1}`, fmt: i => `${i + 1}`, parse: s => { const v = toInt(s); return v >= 1 && v <= LAMP.max + 1 ? v - 1 : null; },
    ownEx: 85104600,
    quick: [['+1 cấp', c => c + 1], ['+5 cấp', c => c + 5], ['Tối đa Lv.35', () => LAMP.max]],
  };
  TABS['dong-hanh'] = {
    name: 'Đồng Hành', emoji: '🐾', tr: PET, kind: 'pet', picker: 'level', icon: ICON.frag, item: 'vé', itemFull: 'Vé Đồng Hành',
    intro: 'Tính <b>mảnh</b> cần để nâng một Đồng Hành bậc <b>Cam · Đỏ · Hồng</b> (Lv.1 – 200) và ước tính số <b>Vé Đồng Hành</b> phải quay theo tỷ lệ vòng quay, có tính cả mảnh ghép từ bậc thấp hơn.',
    label: i => `Lv.${i + 1}`, fmt: i => `${i + 1}`, parse: s => { const v = toInt(s); return v >= 1 && v <= PET.max + 1 ? v - 1 : null; },
    ownEx: 5000,
    quick: [['+10 cấp', c => c + 10], ['+50 cấp', c => c + 50], ['Lv.100', () => 99], ['Tối đa Lv.200', () => PET.max]],
  };
  const TECHS = [['a', 'ATK', '#ff7a5c'], ['h', 'HP', '#3ddc84'], ['d', 'DEF', '#5cc8ff']].map((x, j) => [...x, TC_TECH_NAMES[j]]);
  const FEATHERS = [['a', 'ATK', '#ff7a5c'], ['h', 'HP', '#3ddc84'], ['d', 'DEF', '#5cc8ff']];

  // Trạng thái riêng từng tab (đổi tab không mất số đã nhập)
  const S = {
    'thu-cuoi': { cur: 0, prog: 0, tgt: MOUNT.max, own: null },
    'than-khi': { cur: 0, prog: 0, tgt: ART.max, own: null },
    'deo-lung': { f: FEATHERS.map(() => ({ cur: 0, prog: 0, tgt: FEATHER.max })), own: null },
    // busy = công nghệ đang nghiên cứu cấp tiếp (đã trả Quặng), left = thời gian còn lại (giây)
    'cong-nghe': { f: TECHS.map(() => ({ cur: 0, tgt: TECH.max })), busy: -1, left: null, own: null, tix: null },
    // prog = số ô đã mua ở cấp hiện tại; left = đang chờ tăng cấp, còn lại (giây)
    'den-than': { cur: 0, prog: 0, tgt: LAMP.max, own: null, left: null, tix: null },
    // q = phẩm chất (6 Cam, 7 Đỏ, 8 Hồng); pool = cấp độ vòng quay (0-based); merge = tính mảnh ghép từ bậc thấp; own = Vé Đồng Hành
    'dong-hanh': { q: 7, cur: 0, prog: 0, tgt: PET.max, pool: TC_PET.pool.length - 1, merge: true, draw: TC_PET.draws.length - 1, own: null,
                   un: { 6: null, 7: null, 8: null } },   // un = số pet bậc đó đã mở khóa (null = bằng số pet trong vòng quay)
  };
  let tab = 'thu-cuoi';
  const open = {};                              // nhóm đang mở trong bảng tra, theo tab

  /* ---------- Link ---------- */
  function readHash() {
    const [t, ...rest] = location.hash.slice(1).split('&');
    if (TABS[t]) tab = t;
    const q = new URLSearchParams(rest.join('&')), cfg = TABS[tab], st = S[tab];
    const o = toInt(q.get('o')); st.own = o >= 0 ? o : null;
    if (cfg.picker === 'tech') {
      const tg = toInt(q.get('t'));
      TECHS.forEach(([k], j) => {
        const [c, t2] = (q.get(k) || '').split('.').map(toInt), f = st.f[j];
        if (c >= 0 && c !== null) f.cur = Math.min(TECH.max, c);
        const tt = t2 !== null && t2 !== undefined ? t2 : tg;
        if (tt !== null && tt >= 0) f.tgt = Math.min(TECH.max, tt);
      });
      const b = TECHS.findIndex(x => x[0] === q.get('b'));
      st.busy = b; st.left = b >= 0 ? parseHms(q.get('r')) : null;
      const v = toInt(q.get('v')); st.tix = v >= 0 ? v : null;
      return;
    }
    if (cfg.picker === 'feather') {
      const tg = toInt(q.get('t'));
      FEATHERS.forEach(([k], j) => {
        const [c, p, t2] = (q.get(k) || '').split('.').map(toInt), f = st.f[j];
        if (c >= 1) f.cur = Math.min(FEATHER.max, c - 1);
        f.prog = p > 0 ? p : 0;
        const tt = t2 >= 1 ? t2 : tg >= 1 ? tg : null;
        if (tt) f.tgt = Math.min(FEATHER.max, tt - 1);
      });
      return;
    }
    const c = cfg.parse(q.get('c')), t2 = cfg.parse(q.get('t'));
    if (c !== null) st.cur = c;
    if (t2 !== null) st.tgt = t2;
    st.prog = Math.max(0, toInt(q.get('p')) || 0);
    if (cfg.kind === 'lamp') {
      st.left = parseHms(q.get('r'));
      const v = toInt(q.get('v')); st.tix = v >= 0 ? v : null;
    }
    if (cfg.kind === 'pet') {
      const pq = toInt(q.get('q')); if (pq >= 6 && pq <= 8) st.q = pq;
      const l = toInt(q.get('l')); if (l >= 1 && l <= TC_PET.pool.length) st.pool = l - 1;
      st.merge = q.get('m') !== '0';
      const u = toInt(q.get('u')); st.un[st.q] = u >= 1 ? Math.min(u, TC_PET.total[st.q - 1]) : null;
      const d = toInt(q.get('d')); if (d >= 1 && d <= TC_PET.draws.length) st.draw = d - 1;
    }
  }
  function writeHash() {
    const cfg = TABS[tab], st = S[tab], p = new URLSearchParams();
    if (cfg.picker === 'tech') {
      st.f.forEach((f, j) => p.set(TECHS[j][0], `${f.cur}.${f.tgt}`));
      if (st.busy >= 0) { p.set('b', TECHS[st.busy][0]); if (st.left !== null) p.set('r', hms(st.left)); }
      if (st.tix !== null) p.set('v', st.tix);
    } else if (cfg.picker === 'feather') {
      st.f.forEach((f, j) => p.set(FEATHERS[j][0], `${f.cur + 1}.${f.prog}.${f.tgt + 1}`));
    } else {
      p.set('c', cfg.fmt(st.cur)); if (st.prog) p.set('p', st.prog); p.set('t', cfg.fmt(st.tgt));
      if (cfg.kind === 'lamp') { if (st.left !== null) p.set('r', hms(st.left)); if (st.tix !== null) p.set('v', st.tix); }
      if (cfg.kind === 'pet') { p.set('q', st.q); p.set('l', st.pool + 1); if (!st.merge) p.set('m', 0); p.set('d', st.draw + 1); if (st.un[st.q]) p.set('u', st.un[st.q]); }
    }
    if (st.own !== null) p.set('o', st.own);
    history.replaceState(null, '', `#${tab}&${p}`);
  }

  /* ---------- Khung nhập ---------- */
  const ownBox = (no, cfg) => `
    <div class="mt-box"><h3><i>${no}</i>${cfg.itemFull} đang có <small>không bắt buộc</small></h3>
      <label class="mt-field"><input id="own" type="number" inputmode="numeric" min="0" placeholder="Ví dụ ${cfg.ownEx}">
        <em>Nhập để biết còn thiếu bao nhiêu${[FEATHER, TECH, LAMP].includes(cfg.tr) ? '' : ' và với số đang có sẽ lên tới đâu'}.</em></label></div>`;

  const tixBox = no => `
    <div class="mt-box"><h3><i>${no}</i>${ICON.ticket}Vé tăng tốc đang có <small>không bắt buộc</small></h3>
      <label class="mt-field"><input id="tix" type="number" inputmode="numeric" min="0" placeholder="Ví dụ 11348">
        <em>1 vé trừ ${TICKET_MIN} phút chờ, mua 1 vé = ${TICKET_GEM} Kim Cương Hồng. Nhập để biết còn phải mua bao nhiêu vé.</em></label></div>`;

  function buildInputs() {
    const cfg = TABS[tab];
    $('intro').innerHTML = cfg.intro;
    document.querySelectorAll('#tabs [data-tab]').forEach(b => { const on = b.dataset.tab === tab;
      b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    let left;
    if (cfg.picker === 'tech') {
      left = `
        <div class="mt-box"><h3><i>1</i>Cấp từng công nghệ</h3>
          <div class="bk-head tt"><span></span><span>Hiện tại</span><span>Mục tiêu</span></div>
          ${TECHS.map(([k, name, color, full], j) => `
          <div class="bk-row tt" style="--fc:${color}">
            <b class="bk-name" title="${esc(full)}"><i></i>${name}</b>
            <label><small>Lv.</small><input type="number" inputmode="numeric" min="0" max="${TECH.max}" data-t="${j}:cur" aria-label="${name} cấp hiện tại"></label>
            <label><small>Lv.</small><input type="number" inputmode="numeric" min="0" max="${TECH.max}" data-t="${j}:tgt" aria-label="${name} cấp mục tiêu"></label>
          </div>`).join('')}
          <p class="bk-hint">Cấp hiện tại: số bên trái "96/999" dưới biểu tượng công nghệ.</p>
          <div class="mt-quick"><span>Mục tiêu cả 3:</span>
            <button data-tq="1">+1 cấp</button><button data-tq="10">+10 cấp</button><button data-tq="100">+100 cấp</button><button data-tq="eq">Bằng công nghệ cao nhất</button><button data-tq="max">Tối đa Lv.999</button></div>
        </div>
        <div class="mt-box"><h3><i>2</i>Đang nghiên cứu <small>không bắt buộc</small></h3>
          <div class="tt-busy">
            <label class="sel"><select id="busy" aria-label="Công nghệ đang nghiên cứu">
              <option value="-1">Không có</option>${TECHS.map((x, j) => `<option value="${j}">${x[1]}</option>`).join('')}</select></label>
            <label class="tm">${ICON.clock}<input id="left" type="text" inputmode="numeric" placeholder="Còn lại, vd 20:02:30" aria-label="Thời gian còn lại"></label>
          </div>
          <em class="bk-hint">Nếu một công nghệ đang chạy (cấp hiện tại + 1): Quặng của cấp đó đã trả nên không tính lại, thời gian lấy theo số còn lại bạn nhập.</em>
        </div>
        ${ownBox(3, cfg)}
        ${tixBox(4)}`;
    } else if (cfg.kind === 'lamp') {
      left = `
        <div class="mt-box"><h3><i>1</i>Cấp hiện tại</h3>
          <div class="tk-pick" data-pick="cur"></div>
          <div class="ld-now">
            <label class="mt-field"><span>Ô đã mua <small id="curMax"></small></span>
              <input id="prog" type="number" inputmode="numeric" min="0" placeholder="0"></label>
            <label class="mt-field"><span>Đang chờ tăng cấp? <small>còn lại</small></span>
              <input id="left" type="text" inputmode="numeric" placeholder="vd 120:30:00"></label>
          </div>
          <em class="bk-hint">Ô đã mua: số ô xanh trên thanh dưới "Tăng cấp Đèn Thần". Nếu đã bấm Tăng cấp và đang chờ, nhập thời gian còn lại (Xu của cấp đó đã trả xong).</em>
        </div>
        <div class="mt-box"><h3><i>2</i>Cấp mục tiêu</h3>
          <div class="tk-pick" data-pick="tgt"></div>
          <div class="mt-quick">${cfg.quick.map((q, k) => `<button data-q="${k}">${q[0]}</button>`).join('')}</div>
        </div>
        ${ownBox(3, cfg)}
        ${tixBox(4)}`;
    } else if (cfg.kind === 'pet') {
      left = `
        <div class="mt-box"><h3><i>1</i>Bậc Đồng Hành</h3>
          <div class="pt-q" role="group" aria-label="Bậc Đồng Hành">${PET_Q.map(([q, short]) =>
            `<button data-pq="${q}" style="--rc:${RARITY[q - 1][1]}"><b>${short}</b><small>${RARITY[q - 1][0]}</small></button>`).join('')}</div>
          <em class="bk-hint">Mọi Đồng Hành dùng chung một bảng mảnh nên không cần chọn pet cụ thể.</em>
          <label class="mt-field"><span>Số Đồng Hành <b id="unName"></b> đã mở khóa <small id="unMax"></small></span>
            <input id="un" type="number" inputmode="numeric" min="1"><em id="unHint"></em></label>
        </div>
        <div class="mt-box"><h3><i>2</i>Cấp hiện tại</h3>
          <div class="tk-pick" data-pick="cur"></div>
          <label class="mt-field"><span>Mảnh đang có trên thanh <small id="curMax"></small></span>
            <input id="prog" type="number" inputmode="numeric" min="0" placeholder="0"><em>Số bên trái trên thanh cấp, vd "4/30" → nhập 4 (để trống nếu là 0).</em></label>
        </div>
        <div class="mt-box"><h3><i>3</i>Cấp mục tiêu</h3>
          <div class="tk-pick" data-pick="tgt"></div>
          <div class="mt-quick">${cfg.quick.map((q, k) => `<button data-q="${k}">${q[0]}</button>`).join('')}</div>
        </div>
        <div class="mt-box"><h3><i>4</i>Vòng quay Đồng Hành</h3>
          <div class="tt-busy pt-pool">
            <label class="sel"><small>Cấp độ</small><select id="pool" aria-label="Cấp độ vòng quay">
              ${TC_PET.pool.map((_, k) => `<option value="${k}">${k + 1}</option>`).join('')}</select></label>
            <label class="sel"><small>Kiểu quay</small><select id="draw" aria-label="Kiểu quay">
              ${TC_PET.draws.map(([cnt, cost], k) => `<option value="${k}">${n(cnt)} lượt / ${n(cost)} vé</option>`).join('')}</select></label>
            <label class="pt-chk pt-wide"><input type="checkbox" id="merge"><span>Tính mảnh ghép từ bậc thấp hơn <small id="mergeTxt"></small></span></label>
          </div>
          <em class="bk-hint">Cấp độ: số trong "Thông tin tỷ lệ" của vòng quay. Kiểu quay: quay 999 lượt bằng 800 vé là lợi nhất (mở từ cấp độ 15). Ghép: coi như mọi Đồng Hành bậc thấp hơn đã tối đa, cứ 3 mảnh dư → 1 mảnh bậc cao hơn, dồn dần lên tới bậc đang tính.</em>
        </div>
        ${ownBox(5, cfg)}`;
    } else if (cfg.picker === 'feather') {
      left = `
        <div class="mt-box"><h3><i>1</i>Cấp từng lông vũ</h3>
          <div class="bk-head"><span></span><span>Hiện tại</span><span>Tiến độ</span><span>Mục tiêu</span></div>
          ${FEATHERS.map(([k, name, color], j) => `
          <div class="bk-row" style="--fc:${color}">
            <b class="bk-name"><i></i>${name}</b>
            <label><small>Lv.</small><input type="number" inputmode="numeric" min="1" max="${FEATHER.max + 1}" data-f="${j}:cur" aria-label="${name} cấp hiện tại"></label>
            <label class="pg"><input type="number" inputmode="numeric" min="0" placeholder="0" data-f="${j}:prog" aria-label="${name} tiến độ"><small data-fmax="${j}"></small></label>
            <label><small>Lv.</small><input type="number" inputmode="numeric" min="1" max="${FEATHER.max + 1}" data-f="${j}:tgt" aria-label="${name} cấp mục tiêu"></label>
          </div>`).join('')}
          <p class="bk-hint">Cấp: số trên từng lông vũ trong game. Tiến độ: số bên trái thanh "Tăng cấp tiến độ" (để trống nếu là 0).</p>
          <div class="mt-quick"><span>Mục tiêu cả 3:</span>
            <button data-fq="1">+1 cấp</button><button data-fq="10">+10 cấp</button><button data-fq="eq">Bằng lông vũ cao nhất</button><button data-fq="max">Tối đa Lv.250</button></div>
        </div>
        ${ownBox(2, cfg)}`;
    } else {
      const pickCls = cfg.picker === 'level' ? 'tk-pick' : 'mt-pick';
      left = `
        <div class="mt-box"><h3><i>1</i>Hiện tại</h3>
          <div class="${pickCls}" data-pick="cur"></div>
          <label class="mt-field"><span>${cfg.progLabel} <small id="curMax"></small></span>
            <input id="prog" type="number" inputmode="numeric" min="0" placeholder="0"><em>${cfg.progHint}</em></label>
        </div>
        <div class="mt-box"><h3><i>2</i>Mục tiêu</h3>
          <div class="${pickCls}" data-pick="tgt"></div>
          <div class="mt-quick">${cfg.quick.map((q, k) => `<button data-q="${k}">${q[0]}</button>`).join('')}</div>
        </div>
        ${ownBox(3, cfg)}`;
    }
    $('calc').innerHTML = `<div class="mt-in">${left}</div><div class="mt-out" id="out" aria-live="polite"></div>`;
    $('tableTitle').innerHTML = `Bảng tra ${esc(cfg.name)} <small>· chạm vào một ${cfg.kind === 'lamp' ? 'cấp để xem tỉ lệ phẩm chất'
      : cfg.kind === 'pet' ? 'nhóm 10 cấp để xem từng cấp'
      : cfg.picker === 'tierstar' ? 'bậc để xem từng sao' : `nhóm ${cfg.gs || 10} cấp để xem từng cấp`}</small>`;
    render();
  }

  function renderPick(which) {
    const cfg = TABS[tab], st = S[tab], el = document.querySelector(`[data-pick="${which}"]`), i = st[which], tr = cfg.tr;
    if (cfg.picker === 'tierstar') {
      const t = tierOf(i), s = starOf(i);
      el.innerHTML = `
        <div class="mt-tier">
          <button data-act="${which}:-10" aria-label="Giảm bậc" ${t === 1 ? 'disabled' : ''}>−</button>
          <label><small>Bậc</small><select data-tier="${which}" aria-label="Bậc">
            ${Array.from({ length: 30 }, (_, k) => `<option value="${k + 1}" ${k + 1 === t ? 'selected' : ''}>${k + 1}</option>`).join('')}
          </select></label>
          <button data-act="${which}:10" aria-label="Tăng bậc" ${t === 30 ? 'disabled' : ''}>+</button>
        </div>
        <div class="mt-stars" role="group" aria-label="Sao">
          ${Array.from({ length: 10 }, (_, k) => `<button data-star="${which}:${k + 1}" class="${k < s ? 'on' : ''}" aria-label="${k + 1} sao">★</button>`).join('')}
          <b>${s} sao</b>
        </div>`;
      return;
    }
    if (!el.firstChild) el.innerHTML = `
      <div class="tk-step">
        <button data-act="${which}:-10" aria-label="Giảm 10 cấp">−10</button>
        <button data-act="${which}:-1" aria-label="Giảm 1 cấp">−</button>
        <label><small>Lv.</small><input type="number" inputmode="numeric" min="1" max="${tr.max + 1}" data-lv="${which}" aria-label="Cấp"></label>
        <button data-act="${which}:1" aria-label="Tăng 1 cấp">+</button>
        <button data-act="${which}:10" aria-label="Tăng 10 cấp">+10</button>
      </div>
      <input class="tk-range" type="range" min="1" max="${tr.max + 1}" data-range="${which}" aria-label="Kéo chọn cấp">`;
    const inp = el.querySelector('[data-lv]'), rng = el.querySelector('[data-range]');
    if (document.activeElement !== inp) inp.value = i + 1;
    rng.value = i + 1;
    rng.style.setProperty('--p', `${i / tr.max * 100}%`);
    el.querySelectorAll('[data-act]').forEach(b => { b.disabled = +b.dataset.act.split(':')[1] < 0 ? i <= 0 : i >= tr.max; });
  }

  /* ---------- Tính & hiển thị ---------- */
  const setVal = (el, v) => { if (el && document.activeElement !== el) el.value = v; };
  const ownBlock = (cfg, own, need, reach) => {
    const pct = Math.min(100, need ? own / need * 100 : 100), lack = need - own;
    const gem = cfg.gem && lack > 0 ? `<p class="mt-gemline">Mua phần còn thiếu: <span>${ICON.gem}<b>${n(lack * cfg.gem)}</b></span> Kim Cương Hồng
      <small>(mua theo Xe 1.000 ${cfg.item}: ${n(Math.ceil(lack / 1000))} xe = ${n(Math.ceil(lack / 1000) * 1000 * cfg.gem)})</small></p>` : '';
    return `<div class="mt-own ${lack <= 0 ? 'ok' : ''}">
      <div class="mt-bar"><i style="width:${pct}%"></i></div>
      <p>${lack <= 0 ? `✓ Đủ! Còn dư <b>${n(-lack)}</b> ${cfg.item}.` : `Còn thiếu <b>${n(lack)}</b> ${cfg.item} <small>(đã có ${pctTxt(pct)}%)</small>.`}</p>
      ${gem}${reach || ''}</div>`;
  };
  const partsBlock = (title, parts) => {
    if (parts.length < 2) return '';
    const top = Math.max(...parts.map(p => p[1]));
    return `<div class="mt-parts"><h4>${title}</h4>${parts.map(([name, v]) => `
      <div class="mt-part tc-part"><span>${name}</span><div><i style="width:${Math.max(1.5, v / top * 100)}%"></i></div><b>${n(v)}</b></div>`).join('')}</div>`;
  };
  const share = '<button class="mt-share" id="share">🔗 Sao chép link kết quả</button>';

  function render() {
    const cfg = TABS[tab], st = S[tab], tr = cfg.tr;
    setVal($('own'), st.own ?? '');
    if (cfg.picker === 'feather') return renderFeather();
    if (cfg.picker === 'tech') return renderTech();
    renderPick('cur'); renderPick('tgt');
    if (cfg.kind === 'lamp') return renderLamp();
    if (cfg.kind === 'pet') return renderPet();
    const c = st.cur, t = st.tgt;
    if (st.prog > Math.max(0, tr.step(c) - 1)) st.prog = Math.max(0, tr.step(c) - 1);
    $('curMax').textContent = c < tr.max ? `/ ${n(tr.step(c))}` : '(đã tối đa)';
    $('prog').disabled = c === tr.max;
    setVal($('prog'), st.prog || '');

    const out = $('out');
    if (t <= c) {
      out.innerHTML = `<div class="mt-head"><span>${cfg.label(c)}</span></div>
        <p class="mt-warn">${c === tr.max ? `${cfg.name} đã đạt cấp tối đa <b>${cfg.label(c)}</b>.` : 'Mục tiêu cần cao hơn cấp hiện tại. Chọn lại ở mục 2.'}</p>`;
      renderTable(); writeHash(); return;
    }
    const need = tr.cum(t) - tr.cum(c) - st.prog;
    let own = '';
    if (st.own !== null) {
      const total = tr.cum(c) + st.prog + st.own;
      let j = c; while (j < tr.max && tr.cum(j + 1) <= total) j++;
      own = ownBlock(cfg, st.own, need, `<p>Dùng hết ${n(st.own)} ${cfg.item} đang có → lên tới ${j === tr.max ? `<b>${cfg.label(j)}</b> (tối đa)`
        : `<b>${cfg.label(j)}</b> <small>(${n(total - tr.cum(j))} / ${n(tr.step(j))} ${cfg.stepTxt})</small>`}</p>`);
    }
    const parts = [];
    for (let g = Math.floor(c / 10); g <= Math.floor(t / 10); g++) {
      const a = Math.max(c, g * 10), b = Math.min(t, g * 10 + 10, tr.max);
      const v = tr.cum(b) - tr.cum(a) - (a === c ? st.prog : 0);
      if (v > 0) parts.push([cfg.group(g), v]);
    }
    const ups = [];
    for (let i = c + 1; i <= t; i++) if (tr.skill(i) !== tr.skill(i - 1)) ups.push(cfg.label(i));
    out.innerHTML = `
      <div class="mt-head"><span>${cfg.label(c)}</span><i>→</i><span class="to">${cfg.label(t)}</span></div>
      <div class="mt-need">
        <small>${cfg.itemFull} cần</small>
        <div class="mt-big">${cfg.icon}<b>${n(need)}</b></div>
        <small class="mt-short">${short(need)}</small>
        ${cfg.gem ? `<div class="mt-gemcost"><small>Nếu mua bằng Kim Cương Hồng</small><span>${ICON.gem}<b>${n(need * cfg.gem)}</b></span>
          <em>${short(need * cfg.gem)} · ${cfg.gem} KC Hồng / 1 ${cfg.item} (Xe 1.000 ${cfg.item} = ${n(1000 * cfg.gem)})</em></div>` : ''}
      </div>
      ${own}
      <div class="mt-gain">
        <div><small>Buff HP · ATK · DEF</small><span>${n(tr.buff(c))}% <i>→</i> <b>${n(tr.buff(t))}%</b></span><em>+${n(tr.buff(t) - tr.buff(c))}%</em></div>
        <div><small>${esc(cfg.skill.name)} · ${esc(cfg.skill.stat)}</small>
          <span>${tr.skill(c) === tr.skill(t) ? `${tr.skill(c)}%` : `${tr.skill(c)}% <i>→</i> <b>${tr.skill(t)}%</b>`}</span>
          <em>${ups.length ? `tăng ở ${ups.join(', ')}` : 'không đổi'}</em></div>
      </div>
      ${partsBlock(cfg.picker === 'tierstar' ? 'Chia theo bậc' : 'Chia theo nhóm cấp', parts)}
      ${share}`;
    renderTable(); writeHash();
  }

  function renderFeather() {
    const cfg = TABS[tab], st = S[tab], tr = FEATHER;
    let need = 0;
    const lines = st.f.map((f, j) => {
      if (f.prog > Math.max(0, tr.step(f.cur) - 1)) f.prog = Math.max(0, tr.step(f.cur) - 1);
      setVal(document.querySelector(`[data-f="${j}:cur"]`), f.cur + 1);
      setVal(document.querySelector(`[data-f="${j}:tgt"]`), f.tgt + 1);
      const pg = document.querySelector(`[data-f="${j}:prog"]`);
      setVal(pg, f.prog || ''); pg.disabled = f.cur === tr.max;
      document.querySelector(`[data-fmax="${j}"]`).textContent = f.cur < tr.max ? `/ ${n(tr.step(f.cur))}` : 'tối đa';
      const v = f.tgt > f.cur ? tr.cum(f.tgt) - tr.cum(f.cur) - f.prog : 0;
      need += v;
      return { v, f, name: FEATHERS[j][1], color: FEATHERS[j][2] };
    });
    const active = lines.filter(l => l.v > 0);
    const out = $('out');
    if (!active.length) {
      out.innerHTML = `<div class="mt-head"><span>Lông vũ ATK · HP · DEF</span></div>
        <p class="mt-warn">Chọn cấp mục tiêu cao hơn cấp hiện tại cho ít nhất một lông vũ (hoặc bấm nút ở "Mục tiêu cả 3").</p>`;
      renderTable(); writeHash(); return;
    }
    out.innerHTML = `
      <div class="mt-head">${active.map(l => `<span class="bk-chip" style="--fc:${l.color}">${l.name} Lv.${l.f.cur + 1} → ${l.f.tgt + 1}</span>`).join('')}</div>
      <div class="mt-need">
        <small>${cfg.itemFull} cần</small>
        <div class="mt-big">${cfg.icon}<b>${n(need)}</b></div>
        <small class="mt-short">${short(need)}</small>
      </div>
      ${st.own !== null ? ownBlock(cfg, st.own, need) : ''}
      <div class="bk-out">${lines.map(l => `
        <div class="bk-line ${l.v ? '' : 'off'}" style="--fc:${l.color}">
          <b class="bk-name"><i></i>${l.name}</b>
          <span>${l.v ? `Lv.${l.f.cur + 1} → <b>${l.f.tgt + 1}</b>` : `Lv.${l.f.cur + 1}`}</span>
          <span class="st">${n(tr.buff(l.f.cur))}%${l.v ? ` <i>→</i> <b>${n(tr.buff(l.f.tgt))}%</b>` : ''}</span>
          <span class="cost">${l.v ? `${cfg.icon}${n(l.v)}` : 'giữ nguyên'}</span>
        </div>`).join('')}</div>
      ${partsBlock('Chia theo lông vũ', active.map(l => [l.name, l.v]))}
      ${share}`;
    renderTable(); writeHash();
  }

  function renderLamp() {
    const cfg = TABS[tab], st = S[tab], tr = LAMP, c = st.cur, t = st.tgt;
    const segs = c < tr.max ? tr.segs(c) : 0, waiting = st.left !== null && c < tr.max;
    if (st.prog > segs) st.prog = segs;
    $('curMax').textContent = c < tr.max ? `/ ${segs} ô · mỗi ô ${n(tr.seg(c))} Xu` : '(đã tối đa)';
    $('prog').disabled = c === tr.max || waiting;
    $('left').disabled = c === tr.max;
    setVal($('prog'), st.prog || '');
    setVal($('left'), st.left !== null ? hms(st.left) : '');
    setVal($('tix'), st.tix ?? '');
    const out = $('out');
    if (t <= c) {
      out.innerHTML = `<div class="mt-head"><span>Lv.${c + 1}</span></div>
        <p class="mt-warn">${c === tr.max ? `Đèn Thần đã đạt cấp tối đa <b>Lv.${tr.max + 1}</b>.` : 'Cấp mục tiêu cần cao hơn cấp hiện tại. Chọn lại ở mục 2.'}</p>
        ${ratesBlock(c, c)}`;
      renderTable(); writeHash(); return;
    }
    // Xu: tổng các cấp, trừ phần đã trả ở cấp hiện tại. Thời gian: tổng thời gian chờ, cấp đang chờ tính theo số còn lại.
    const gold = tr.cum(t) - tr.cum(c) - (waiting ? tr.step(c) : st.prog * tr.seg(c));
    const sec = tr.sec(t) - tr.sec(c) - (waiting ? tr.wait(c) - Math.min(st.left, tr.wait(c)) : 0);
    const parts = [];
    for (let i = c; i < t; i++) {
      const v = i === c ? tr.step(c) - (waiting ? tr.step(c) : st.prog * tr.seg(c)) : tr.step(i);
      if (v > 0) parts.push([`Lv.${i + 1}→${i + 2}`, v]);
    }
    out.innerHTML = `
      <div class="mt-head"><span>Lv.${c + 1}</span><i>→</i><span class="to">Lv.${t + 1}</span></div>
      <div class="mt-need">
        <small>Xu cần</small>
        <div class="mt-big">${ICON.gold}<b>${n(gold)}</b></div>
        <small class="mt-short">${short(gold)}</small>
        <div class="tt-time"><small>Thời gian chờ tăng cấp</small>
          <span>${ICON.clock}<b>${dur(sec)}</b></span><em>~${n(Math.round(sec / 3600))} giờ · thời gian gốc, chưa trừ tăng tốc</em></div>
        ${ticketBlock(sec, st.tix)}
      </div>
      ${st.own !== null ? ownBlock(cfg, st.own, gold) : ''}
      ${ratesBlock(c, t)}
      ${partsBlock('Xu theo từng cấp', parts)}
      ${share}`;
    renderTable(); writeHash();
  }
  const pctOf = v => (v * 100).toLocaleString('vi-VN', { maximumFractionDigits: 4 });
  function renderPet() {
    const cfg = TABS[tab], st = S[tab], tr = PET, c = st.cur, t = st.tgt, q = st.q;
    if (st.prog > Math.max(0, tr.step(c) - 1)) st.prog = Math.max(0, tr.step(c) - 1);
    $('curMax').textContent = c < tr.max ? `/ ${n(tr.step(c))}` : '(đã tối đa)';
    $('prog').disabled = c === tr.max;
    setVal($('prog'), st.prog || '');
    setVal($('pool'), st.pool);
    setVal($('draw'), st.draw);
    $('merge').checked = st.merge;
    $('mergeTxt').textContent = `(giả định ${RARITY[q - 2][0]} trở xuống đã full Lv.${PET.max + 1})`;
    document.querySelectorAll('[data-pq]').forEach(b => b.classList.toggle('on', +b.dataset.pq === q));
    {
      const per = TC_PET.count[q - 1], all = TC_PET.total[q - 1], lim = all - per, nm = RARITY[q - 1][0];
      $('unName').textContent = nm; $('unName').style.color = RARITY[q - 1][1];
      $('unMax').textContent = `(tối đa ${all})`;
      const u = $('un'); u.max = all; u.placeholder = `${per} (bằng số pet trong vòng quay)`; setVal(u, st.un[q] ?? '');
      $('unHint').textContent = lim > 0
        ? `Gồm cả pet giới hạn/sự kiện: game có ${per} con ${nm} trong vòng quay và ${lim} con giới hạn. Mảnh ghép chỉ ra pet đã mở khóa, nên mở khóa càng nhiều thì mảnh ghép càng bị chia nhỏ.`
        : `Bậc ${nm} chỉ có ${per} con, đều nằm trong vòng quay.`;
      u.disabled = !st.merge;
    }
    const [qName, qColor] = RARITY[q - 1], r = petRate(q, st.pool, st.merge, st.un[q]), out = $('out');
    const head = `<div class="mt-head"><span class="pt-chip" style="--rc:${qColor}">${qName}</span><span>Lv.${c + 1}</span>${t > c ? `<i>→</i><span class="to">Lv.${t + 1}</span>` : ''}</div>`;
    if (t <= c) {
      out.innerHTML = `${head}<p class="mt-warn">${c === tr.max ? `Đồng Hành đã đạt cấp tối đa <b>Lv.${tr.max + 1}</b>.` : 'Cấp mục tiêu cần cao hơn cấp hiện tại. Chọn lại ở mục 3.'}</p>`;
      renderTable(); writeHash(); return;
    }
    const need = tr.cum(t) - tr.cum(c) - st.prog;
    const [dCnt, dCost] = TC_PET.draws[st.draw], perTix = r.total * dCnt / dCost;   // mảnh của pet này / 1 vé
    const spins = r.total > 0 ? Math.ceil(need / r.total) : Infinity, tix = r.total > 0 ? Math.ceil(need / perTix) : Infinity;
    // Ghép chỉ có khi mọi pet bậc dưới đã tối đa → ghi rõ giả định và số khi không tính ghép
    const lower = RARITY[q - 2], noMerge = petRate(q, st.pool, false);
    const assume = st.merge ? `<div class="pt-assume"><b>⚠️ Giả định: mọi Đồng Hành <span style="color:${lower[1]}">${lower[0]}</span> trở xuống đã full Lv.${PET.max + 1}</b>
        <p>Chỉ khi pet bậc dưới đã tối đa thì mảnh dư mới ghép lên được. ${q === 8 ? 'Hiện trong game <u>chưa ai full bậc Huyền Thoại (Đỏ)</u>, nên đây chỉ là <b>số tính trước</b>.' : 'Nếu bậc dưới chưa full, số vé thực tế sẽ cao hơn.'}</p>
        <p>Không tính ghép (chỉ quay trực tiếp): ${noMerge.total > 0 ? `<b>~${n(Math.ceil(need / (noMerge.total * dCnt / dCost)))}</b> vé` : `<b>chưa ra được</b> ở cấp độ ${st.pool + 1}`}.</p></div>` : '';
    const est = r.total > 0 ? `
      <div class="pt-est"><small>Vé Đồng Hành ước tính</small>
        <span>${ICON.pass}<b>~${n(tix)}</b> vé</span>
        <em>${short(tix) ? `${short(tix)} vé · ` : ''}≈ ${n(spins)} lượt quay (~${n(Math.ceil(spins / dCnt))} lần quay ${n(dCnt)} lượt / ${n(dCost)} vé) · trung bình ~${n(Math.round(1 / perTix))} vé ra 1 mảnh của Đồng Hành này</em>
        <div class="pt-split">
          <div><i style="width:${r.direct / r.total * 100}%"></i></div>
          <p><span class="d">Quay trực tiếp ${pctTxt(r.direct / r.total * 100)}%</span>${st.merge ? `<span class="m">Ghép từ bậc thấp ${pctTxt(r.merged / r.total * 100)}%</span>` : ''}</p>
        </div>
      </div>${assume}
      <div class="mt-gemcost"><small>Nếu quay bằng Kim Cương Hồng</small><span>${ICON.gem}<b>${n(petGem(spins))}</b></span>
        <em>${short(petGem(spins)) || n(petGem(spins))} KC Hồng · ${n(PET_GEM)} KC Hồng / ${n(PET_GEM_SPINS)} lượt (~${n(Math.ceil(spins / PET_GEM_SPINS))} lần quay)</em></div>` : `<p class="mt-warn">Ở cấp độ vòng quay ${st.pool + 1} chưa ra được mảnh ${qName}${st.merge ? '' : ' (thử bật tính mảnh ghép)'}.</p>`;
    let own = '';
    if (st.own !== null && r.total > 0) {
      const total = tr.cum(c) + st.prog + st.own * perTix;
      let j = c; while (j < tr.max && tr.cum(j + 1) <= total) j++;
      const lack = tix - st.own, pct = Math.min(100, st.own / tix * 100);
      own = `<div class="mt-own ${lack <= 0 ? 'ok' : ''}"><div class="mt-bar"><i style="width:${pct}%"></i></div>
        <p>${lack <= 0 ? `✓ Đủ (ước tính)! Còn dư ~<b>${n(-lack)}</b> vé.` : `Còn thiếu ~<b>${n(lack)}</b> vé <small>(đã có ${pctTxt(pct)}%)</small>.`}</p>
        ${lack > 0 ? `<p class="mt-gemline">Quay phần còn thiếu (~${n(Math.ceil(lack * dCnt / dCost))} lượt) bằng KC Hồng: <span>${ICON.gem}<b>${n(petGem(Math.ceil(lack * dCnt / dCost)))}</b></span></p>` : ''}
        <p>Quay hết ${n(st.own)} vé (~${n(Math.floor(st.own * dCnt / dCost))} lượt) → ~${n(Math.floor(st.own * perTix))} mảnh, lên tới khoảng ${j === tr.max ? `<b>Lv.${tr.max + 1}</b> (tối đa)`
          : `<b>Lv.${j + 1}</b> <small>(${n(Math.floor(total - tr.cum(j)))} / ${n(tr.step(j))} mảnh)</small>`}</p></div>`;
    }
    const w = TC_PET.pool[st.pool][1];
    const rates = `<div class="ld-rates"><h4>Tỷ lệ vòng quay · Cấp độ ${st.pool + 1}</h4>${RARITY.slice(0, 8).map(([name, color], k) => {
      const qq = k + 1, feeds = st.merge && qq < q, me = qq === q;
      if (!w[k] && !me) return '';
      const note = me ? `÷ ${r.per} pet${st.merge && r.unl !== r.per ? ` · ghép ÷ ${r.unl}` : ''}` : feeds ? `÷ ${TC_PET.merge ** (q - qq)} khi ghép` : '';
      return `<div class="ld-r pt-r ${me ? 'me' : feeds ? '' : 'off'}" style="--rc:${color}"><span>${name}</span><small>${note}</small><b>${pctOf(w[k] / 10000)}%</b></div>`;
    }).join('')}
      <p class="pt-foot">Mỗi lượt quay ra 1 mảnh; mảnh ${qName} chia đều cho ${r.per} Đồng Hành ${qName} trong vòng quay.${st.merge ? ` Mảnh bậc thấp hơn: cứ ${TC_PET.merge} mảnh ghép thành 1 mảnh bậc trên; mảnh ghép ra ${qName} chia đều cho ${r.unl} Đồng Hành ${qName} đã mở khóa.` : ''}</p></div>`;
    const parts = [];
    for (let g = Math.floor(c / 10); g <= Math.floor(t / 10); g++) {
      const a = Math.max(c, g * 10), b = Math.min(t, g * 10 + 10, tr.max);
      const v = tr.cum(b) - tr.cum(a) - (a === c ? st.prog : 0);
      if (v > 0) parts.push([`Lv.${a + 1}–${b + 1}`, v]);
    }
    out.innerHTML = `${head}
      <div class="mt-need">
        <small>Mảnh cần</small>
        <div class="mt-big">${ICON.frag}<b>${n(need)}</b></div>
        <small class="mt-short">${short(need)}</small>
        ${est}
      </div>
      ${own}
      <div class="mt-gain one"><div><small>Buff HP · ATK · DEF</small><span>${n(tr.buff(c, q))}% <i>→</i> <b>${n(tr.buff(t, q))}%</b></span><em>+${n(tr.buff(t, q) - tr.buff(c, q))}%</em></div></div>
      ${rates}
      ${partsBlock('Mảnh theo nhóm cấp', parts)}
      <p class="pt-note">⚠️ Số vé là <b>ước tính trung bình</b> theo tỷ lệ, thực tế có thể may/xui hơn. Tính với cấp độ vòng quay cố định${st.merge ? ', coi mọi Đồng Hành bậc thấp hơn đã tối đa' : ''}.</p>
      ${share}`;
    renderTable(); writeHash();
  }
  // Tỉ lệ nhận trang bị theo phẩm chất: cấp a → cấp b (bỏ phẩm chất 0% ở cả hai)
  function ratesBlock(a, b) {
    const ra = LAMP.rates(a), rb = LAMP.rates(b), same = a === b;
    return `<div class="ld-rates"><h4>Tỉ lệ nhận trang bị${same ? ` · Lv.${a + 1}` : ` · Lv.${a + 1} → Lv.${b + 1}`}</h4>${RARITY.map(([name, color], k) => {
      if (!ra[k] && !rb[k]) return '';
      const cls = rb[k] > ra[k] ? 'up' : rb[k] < ra[k] ? 'down' : '';
      return `<div class="ld-r" style="--rc:${color}"><span>${name}</span><b>${rate(ra[k])}%</b>${same ? '' : `<i>→</i><b class="to ${cls}">${rate(rb[k])}%</b>`}</div>`;
    }).join('')}</div>`;
  }

  function renderTech() {
    const cfg = TABS[tab], st = S[tab], tr = TECH;
    setVal($('busy'), st.busy);
    setVal($('tix'), st.tix ?? '');
    setVal($('left'), st.left !== null ? hms(st.left) : '');
    $('left').disabled = st.busy < 0;
    let ore = 0, sec = 0;
    const lines = st.f.map((f, j) => {
      setVal(document.querySelector(`[data-t="${j}:cur"]`), f.cur);
      setVal(document.querySelector(`[data-t="${j}:tgt"]`), f.tgt);
      let o = 0, s = 0;
      if (f.tgt > f.cur) {
        o = tr.cum(f.tgt) - tr.cum(f.cur); s = tr.sec(f.tgt) - tr.sec(f.cur);
        if (st.busy === j) {                              // cấp cur+1 đang chạy: Quặng đã trả, thời gian = còn lại
          const lvSec = tr.sec(f.cur + 1) - tr.sec(f.cur);
          o -= tr.step(f.cur);
          if (st.left !== null) s += Math.min(st.left, lvSec) - lvSec;
        }
      }
      ore += o; sec += s;
      return { o, s, f, on: f.tgt > f.cur, name: TECHS[j][1], color: TECHS[j][2] };
    });
    const active = lines.filter(l => l.on);
    const out = $('out');
    if (!active.length) {
      out.innerHTML = `<div class="mt-head"><span>Công nghệ ATK · HP · DEF</span></div>
        <p class="mt-warn">Chọn cấp mục tiêu cao hơn cấp hiện tại cho ít nhất một công nghệ (hoặc bấm nút ở "Mục tiêu cả 3").</p>`;
      renderTable(); writeHash(); return;
    }
    out.innerHTML = `
      <div class="mt-head">${active.map(l => `<span class="bk-chip" style="--fc:${l.color}">${l.name} Lv.${l.f.cur} → ${l.f.tgt}</span>`).join('')}</div>
      <div class="mt-need">
        <small>Quặng cần</small>
        <div class="mt-big">${ICON.ore}<b>${n(ore)}</b></div>
        <small class="mt-short">${short(ore)}</small>
        <div class="tt-time"><small>Thời gian nghiên cứu${active.length > 1 ? ' (cộng cả 3, làm lần lượt)' : ''}</small>
          <span>${ICON.clock}<b>${dur(sec)}</b></span><em>~${n(Math.round(sec / 3600))} giờ · thời gian gốc, chưa trừ tăng tốc</em></div>
      </div>
      ${ticketBlock(sec, st.tix)}
      ${st.own !== null ? ownBlock(cfg, st.own, ore) : ''}
      <div class="bk-out">${lines.map(l => `
        <div class="bk-line tt ${l.on ? '' : 'off'}" style="--fc:${l.color}">
          <b class="bk-name"><i></i>${l.name}</b>
          <span>${l.on ? `Lv.${l.f.cur} → <b>${l.f.tgt}</b>` : `Lv.${l.f.cur}`}</span>
          <span class="st">${n(tr.buff(l.f.cur))}%${l.on ? ` <i>→</i> <b>${n(tr.buff(l.f.tgt))}%</b>` : ''}</span>
          <span class="cost">${l.on ? `${ICON.ore}${n(l.o)}` : 'giữ nguyên'}</span>
          ${l.on ? `<span class="tm">${ICON.clock}${dur(l.s)}</span>` : ''}
        </div>`).join('')}</div>
      ${partsBlock('Quặng theo công nghệ', active.map(l => [l.name, l.o]))}
      ${share}`;
    renderTable(); writeHash();
  }

  /* ---------- Bảng tra (nhóm 10 cấp) ---------- */
  function renderTable() {
    const cfg = TABS[tab], st = S[tab], tr = cfg.tr, hasSkill = !!cfg.skill;
    const ranges = st.f ? st.f.filter(f => f.tgt > f.cur).map(f => [f.cur, f.tgt]) : st.tgt > st.cur ? [[st.cur, st.tgt]] : [];
    const inAny = (a, z) => ranges.some(([c, t]) => z >= c && a <= t);
    const opened = open[tab] || (open[tab] = new Set());
    if (cfg.kind === 'lamp') {
      const rows = Array.from({ length: tr.max + 1 }, (_, i) => {
        const isOpen = opened.has(i), hit = st.tgt > st.cur && i >= st.cur && i < st.tgt;
        const detail = isOpen ? `<div class="mt-stars-t ld-detail">${RARITY.map(([name, color], k) => tr.rates(i)[k]
          ? `<div class="ld-r" style="--rc:${color}"><span>${name}</span><b>${rate(tr.rates(i)[k])}%</b></div>` : '').join('')}</div>` : '';
        return `<div class="mt-tr ${hit ? 'hit' : ''} ${isOpen ? 'open' : ''}">
          <button data-grp="${i}" aria-expanded="${isOpen}" class="ld">
            <b>Lv.${i + 1}</b>
            <span>${i < tr.max ? `${ICON.gold}${n(tr.step(i))} <small>(${tr.segs(i)} × ${n(tr.seg(i))})</small>` : '— tối đa'}</span>
            <span>${i < tr.max ? `${ICON.clock}${dur(tr.wait(i))}` : ''}</span><i>▾</i>
          </button>${detail}</div>`;
      });
      $('table').innerHTML = `
        <div class="mt-th ld"><b>Cấp</b><span>Xu lên cấp tiếp</span><span>Thời gian chờ</span><i></i></div>
        ${rows.join('')}
        <p class="mt-foot">Mỗi cấp phải mua đủ các ô (mỗi ô cùng giá Xu), rồi bấm Tăng cấp và chờ hết thời gian. Chạm vào một cấp để xem tỉ lệ nhận trang bị theo phẩm chất ở cấp đó.</p>`;
      return;
    }
    if (cfg.kind === 'pet') {
      const r = petRate(st.q, st.pool, st.merge, st.un[st.q]), groups = Math.ceil((tr.max + 1) / 10);
      const [dCnt, dCost] = TC_PET.draws[st.draw];
      const tixOf = v => r.total > 0 ? `${ICON.pass}~${n(Math.ceil(v / r.total * dCost / dCnt))}` : '—';
      const rows = Array.from({ length: groups }, (_, g) => {
        const a = g * 10, z = Math.min(tr.max, a + 9), isOpen = opened.has(g);
        const v = tr.cum(z) - (a ? tr.cum(a - 1) : 0);              // mảnh để lên Lv.a+1 … Lv.z+1
        const detail = isOpen ? `<div class="mt-stars-t"><div class="sh"><span>Cấp</span><span>Mảnh để lên cấp</span><span>Buff</span><span>Tổng mảnh</span></div>${
          Array.from({ length: z - a + 1 }, (_, k) => { const i = a + k;
            return `<div class="${st.tgt > st.cur && i > st.cur && i <= st.tgt ? 'hit' : ''}"><span>${i + 1}</span><span>${ICON.frag}${n(TC_PET.cost[i])}</span><span>${n(tr.buff(i, st.q))}%</span><span>${n(tr.cum(i))}</span></div>`;
          }).join('')}</div>` : '';
        return `<div class="mt-tr ${inAny(a, z) && z > st.cur ? 'hit' : ''} ${isOpen ? 'open' : ''}">
          <button data-grp="${g}" aria-expanded="${isOpen}" class="ld">
            <b>Lv.${a + 1}–${z + 1}</b><span>${ICON.frag}${n(v)}</span><span>${tixOf(v)}</span><i>▾</i>
          </button>${detail}</div>`;
      });
      $('table').innerHTML = `
        <div class="mt-th ld"><b>Cấp</b><span>Mảnh cả nhóm</span><span>Vé ước tính</span><i></i></div>
        ${rows.join('')}
        <p class="mt-foot">Mọi Đồng Hành dùng chung bảng mảnh (Lv.1 = mở khóa bằng 1 mảnh). Vé ước tính theo bậc ${RARITY[st.q - 1][0]}, cấp độ vòng quay ${st.pool + 1}${st.merge ? ', có tính mảnh ghép' : ''}. Khi mở ra: cột 2 là mảnh để lên đúng cấp đó, cột 4 là tổng mảnh tính từ lúc mở khóa.</p>`;
      return;
    }
    if (cfg.picker === 'tech') {
      // nhóm 50 cấp, cấp 1–999: mỗi dòng = Quặng + thời gian để nghiên cứu cấp đó
      const gs = cfg.gs, groups = Math.ceil(tr.max / gs);
      const rows = Array.from({ length: groups }, (_, g) => {
        const a = g * gs + 1, z = Math.min(tr.max, a + gs - 1), isOpen = opened.has(g);
        const hitLv = i => ranges.some(([c, t]) => i > c && i <= t);
        const detail = isOpen ? `<div class="mt-stars-t tt"><div class="sh"><span>Cấp</span><span>Quặng</span><span>Thời gian</span><span>Chỉ số</span></div>${
          Array.from({ length: z - a + 1 }, (_, k) => { const i = a + k;
            return `<div class="${hitLv(i) ? 'hit' : ''}"><span>${i}</span><span>${ICON.ore}${n(tr.cum(i) - tr.cum(i - 1))}</span><span>${hms(tr.sec(i) - tr.sec(i - 1))}</span><span>${n(tr.buff(i))}%</span></div>`;
          }).join('')}</div>` : '';
        return `<div class="mt-tr ${ranges.some(([c, t]) => z > c && a <= t) ? 'hit' : ''} ${isOpen ? 'open' : ''}">
          <button data-grp="${g}" aria-expanded="${isOpen}" class="tt">
            <b>${cfg.group(g)}</b><span>${ICON.ore}${n(tr.cum(z) - tr.cum(a - 1))}</span>
            <span>${ICON.clock}${dur(tr.sec(z) - tr.sec(a - 1))}</span><span>${n(tr.buff(z))}%</span><i>▾</i>
          </button>${detail}</div>`;
      });
      $('table').innerHTML = `
        <div class="mt-th tt"><b>Cấp</b><span>Quặng cả nhóm</span><span>Thời gian cả nhóm</span><span>Chỉ số cuối nhóm</span><i></i></div>
        ${rows.join('')}
        <p class="mt-foot">${cfg.foot} Khi mở ra: Quặng và thời gian để nghiên cứu riêng cấp đó (giờ:phút:giây như trong game).</p>`;
      return;
    }
    const groups = Math.ceil((tr.max + 1) / 10);
    const rows = Array.from({ length: groups }, (_, g) => {
      const a = g * 10, z = Math.min(tr.max, a + 9), b = Math.min(tr.max, a + 10), isOpen = opened.has(g);
      const detail = isOpen ? `<div class="mt-stars-t"><div class="sh"><span>${cfg.picker === 'tierstar' ? 'Sao' : 'Cấp'}</span><span>Lên ${cfg.picker === 'tierstar' ? 'sao' : 'cấp'} tiếp</span><span>${cfg.picker === 'feather' ? 'Chỉ số' : 'Buff'}</span><span>Tổng đã dùng</span></div>${
        Array.from({ length: z - a + 1 }, (_, k) => { const i = a + k;
          return `<div class="${ranges.some(([c, t]) => i >= c && i < t) ? 'hit' : ''}"><span>${cfg.sub(i)}</span><span>${i < tr.max ? cfg.icon + n(tr.step(i)) : '—'}</span><span>${n(tr.buff(i))}%</span><span>${n(tr.cum(i))}</span></div>`;
        }).join('')}</div>` : '';
      return `<div class="mt-tr ${inAny(a, z) ? 'hit' : ''} ${isOpen ? 'open' : ''}">
        <button data-grp="${g}" aria-expanded="${isOpen}" class="${hasSkill ? '' : 'ns'}">
          <b>${cfg.group(g)}</b><span>${cfg.icon}${n(tr.cum(b) - tr.cum(a))}</span>
          <span>${n(tr.buff(a))}% → ${n(tr.buff(z))}%</span>
          ${hasSkill ? `<span>${tr.skill(a) === tr.skill(z) ? tr.skill(a) : `${tr.skill(a)}→${tr.skill(z)}`}%</span>` : ''}<i>▾</i>
        </button>${detail}</div>`;
    });
    $('table').innerHTML = `
      <div class="mt-th ${hasSkill ? '' : 'ns'}"><b>${cfg.groupCol}</b><span>${cfg.item} cả ${cfg.picker === 'tierstar' ? 'bậc' : 'nhóm'}</span>
        <span>${cfg.picker === 'feather' ? 'Chỉ số mỗi lông vũ' : 'Buff HP/ATK/DEF'}</span>${hasSkill ? `<span>${esc(cfg.skill.stat)}</span>` : ''}<i></i></div>
      ${rows.join('')}
      <p class="mt-foot">${cfg.foot} Khi mở ra: cột 2 là ${cfg.item} để lên ${cfg.picker === 'tierstar' ? 'sao' : 'cấp'} tiếp theo, cột 4 là tổng ${cfg.item} đã dùng tính từ cấp đầu tiên.</p>`;
  }

  /* ---------- Sự kiện ---------- */
  function setLevel(which, i) {
    const st = S[tab], tr = TABS[tab].tr;
    i = Math.max(0, Math.min(tr.max, Math.round(i) || 0));
    if (which === 'cur' && i !== st.cur) { st.prog = 0; if ('left' in st) st.left = null; }   // tiến độ thuộc về cấp cũ → bỏ
    st[which] = i;
    render();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-tab],[data-act],[data-star],[data-q],[data-fq],[data-tq],[data-grp],[data-pq],#share');
    if (!b) return;
    const st = S[tab], cfg = TABS[tab];
    if (b.dataset.tab) { if (b.dataset.tab !== tab) { tab = b.dataset.tab; buildInputs(); } return; }
    if (b.id === 'share') {
      navigator.clipboard?.writeText(location.href).then(() => { b.textContent = '✓ Đã sao chép link'; setTimeout(() => (b.textContent = '🔗 Sao chép link kết quả'), 1800); });
      return;
    }
    if (b.dataset.pq) { st.q = +b.dataset.pq; return render(); }
    if (b.dataset.grp) { const g = +b.dataset.grp, o = open[tab]; o.has(g) ? o.delete(g) : o.add(g); return renderTable(); }
    if (b.dataset.act) { const [w, d] = b.dataset.act.split(':'); return setLevel(w, st[w] + +d); }
    if (b.dataset.star) { const [w, s] = b.dataset.star.split(':'); return setLevel(w, (tierOf(st[w]) - 1) * 10 + +s - 1); }
    if (b.dataset.q) { st.tgt = Math.max(0, Math.min(cfg.tr.max, cfg.quick[+b.dataset.q][1](st.cur))); return render(); }
    if (b.dataset.tq) {
      const q = b.dataset.tq, hi = Math.max(...st.f.map(f => f.cur));
      st.f.forEach(f => { f.tgt = Math.min(TECH.max, q === 'max' ? TECH.max : q === 'eq' ? hi : f.cur + +q); });
      return render();
    }
    if (b.dataset.fq) {
      const q = b.dataset.fq, hi = Math.max(...st.f.map(f => f.cur));
      st.f.forEach(f => { f.tgt = Math.min(FEATHER.max, q === 'max' ? FEATHER.max : q === 'eq' ? hi : f.cur + +q); });
      return render();
    }
  });
  document.addEventListener('input', e => {
    const d = e.target.dataset, st = S[tab];
    if (d.range) return setLevel(d.range, +e.target.value - 1);
    if (d.f) {
      const [j, k] = d.f.split(':'), f = st.f[+j], v = toInt(e.target.value);
      if (k === 'prog') f.prog = Math.max(0, v || 0);
      else if (v >= 1) { const i = Math.min(FEATHER.max, v - 1); if (k === 'cur' && i !== f.cur) f.prog = 0; f[k] = i; }
      return render();
    }
    if (d.t) {
      const [j, k] = d.t.split(':'), v = toInt(e.target.value);
      if (v !== null && v >= 0) st.f[+j][k] = Math.min(TECH.max, v);
      return render();
    }
    if (e.target.id === 'left') { st.left = parseHms(e.target.value); return render(); }
    if (e.target.id === 'tix') { const v = toInt(e.target.value); st.tix = v >= 0 ? v : null; return render(); }
    if (e.target.id === 'prog') { st.prog = Math.max(0, toInt(e.target.value) || 0); return render(); }
    if (e.target.id === 'un') { const v = toInt(e.target.value); S[tab].un[S[tab].q] = v >= 1 ? Math.min(v, TC_PET.total[S[tab].q - 1]) : null; return render(); }
    if (e.target.id === 'own') { const v = toInt(e.target.value); st.own = v >= 0 ? v : null; return render(); }
  });
  document.addEventListener('change', e => {
    const d = e.target.dataset, st = S[tab];
    if (d.tier) return setLevel(d.tier, (+e.target.value - 1) * 10 + starOf(st[d.tier]) - 1);
    if (d.lv) { setLevel(d.lv, (toInt(e.target.value) || 1) - 1); e.target.value = st[d.lv] + 1; return; }
    if (e.target.id === 'busy') { st.busy = +e.target.value; if (st.busy < 0) st.left = null; return render(); }
    if (e.target.id === 'pool') { st.pool = +e.target.value; return render(); }
    if (e.target.id === 'draw') { st.draw = +e.target.value; return render(); }
    if (e.target.id === 'merge') { st.merge = e.target.checked; return render(); }
  });
  // rời ô nhập → hiện lại giá trị đã chuẩn hoá
  document.addEventListener('focusout', e => { if (e.target.matches('input[type=number],#left')) setTimeout(render); });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input[type=number],#left')) e.target.blur(); });
  addEventListener('hashchange', () => { readHash(); buildInputs(); });

  readHash(); buildInputs();
})();
