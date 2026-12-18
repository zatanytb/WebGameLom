/* =====================================================================
   Zatan Gaming – cấu hình & menu dùng chung cho mọi trang
   ---------------------------------------------------------------------
   THÊM CÔNG CỤ MỚI: thêm 1 mục vào SITE.tools bên dưới.
   Menu "Công cụ" và danh sách công cụ ở trang chủ sẽ tự cập nhật.
   ===================================================================== */
const SITE = {
  name: 'Zatan Gaming',
  youtube: 'https://www.youtube.com/@Zatan-Gaming',
  facebook: 'https://www.facebook.com/zatan.gaming/',
  zalo: 'https://zalo.me/0364313062',
  zaloPhone: '0364 313 062',
  zaloGroup: 'https://zalo.me/g/wqtbfm932',   // nhóm cộng đồng Zalo
  // ĐẾM LƯỢT TRUY CẬP (chỉ chạy trên zatangaming.com, không chạy khi thử trên máy).
  // Điền 1 trong 2 (để trống = tắt):
  //  - goatcounter: mã đã đăng ký ở goatcounter.com, ví dụ 'zatangaming'
  //  - cloudflareToken: token lấy ở Cloudflare → Web Analytics
  analytics: { goatcounter: 'zatangaming', cloudflareToken: '' },   // xem số liệu: https://zatangaming.goatcounter.com
  tools: [
    // App trả phí ở tên miền riêng (href là địa chỉ đầy đủ)
    {
      id: 'mo-phong-pvp',
      name: 'Mô Phỏng PVP (Trả Phí)',
      desc: 'Mô phỏng trận PvP, Boss và Hội Võ 2v2 để biết tỉ lệ thắng, xem lại diễn biến trận và dò đồ tìm bộ trang bị hợp hơn. Cần đăng nhập và mua gói theo tháng.',
      href: 'https://app.zatangaming.com/',
      icon: '⚔️',
      color: ['#ffd35a', '#ff5f6d'],
      tags: ['Tỉ lệ thắng', 'Dò đồ', 'Hội Võ 2v2'],
      status: 'live',
    },
    {
      id: 'thien-phu',
      name: 'Thiên Phú',
      desc: 'Mô phỏng bảng Thiên Phú 4 tab, tính chính xác Xu Lông Vũ Thần và chia sẻ build bằng link.',
      href: 'tools/thien-phu/',
      icon: '✦',
      img: 'assets/img/tools/thien-phu.webp',
      color: ['#ffd35a', '#ff8a5c'],
      tags: ['Tính Xu', 'Chia sẻ build'],
      status: 'live',
    },
    {
      id: 'danh-gia',
      name: 'Đánh Giá Trang Bị',
      desc: 'Bảng xếp hạng S+ đến C cho Thần Khí, Thú Cưỡi và Cánh theo từng hệ phái. Xem kỹ năng và hiệu ứng sở hữu.',
      href: 'tools/danh-gia/',
      icon: '🏆',
      img: 'assets/img/tools/danh-gia.webp',
      color: ['#ff5f6d', '#ffc371'],
      tags: ['Tier list', '8 hệ phái'],
      status: 'live',
    },
    {
      id: 'tang-cap',
      name: 'Tính Toán Tăng Cấp',
      desc: 'Tính vật phẩm cần để tăng cấp Thú Cưỡi (Dây Cót Vô Hạn), Thần Khí (Búa Thần Uy), Đeo Lưng (Xu Lông Vũ), Công Nghệ (Quặng + thời gian), Đèn Thần (Xu + thời gian chờ) và Đồng Hành (mảnh + Vé Đồng Hành).',
      href: 'tools/tang-cap/',
      icon: '📈',
      img: 'assets/img/tools/tang-cap.webp',
      color: ['#3ddc84', '#5cc8ff'],
      tags: ['Thú Cưỡi', 'Thần Khí', 'Đeo Lưng', 'Công Nghệ', 'Đèn Thần', 'Đồng Hành'],
      status: 'live',
    },
    {
      id: 'dong-hanh',
      name: 'Đồng Hành',
      desc: 'Xếp thử đội hình 6 ô Đồng Hành trong 3 phương án, xem hiệu ứng ra trận của từng Đồng Hành và cảnh báo trùng chủng tộc.',
      href: 'tools/dong-hanh/',
      icon: '🐾',
      img: 'assets/img/tools/dong-hanh.webp',
      color: ['#ff8fb3', '#ffb347'],
      tags: ['Đội hình 6 ô', 'Hiệu ứng ra trận'],
      status: 'live',
    },
    {
      id: 'pet-bay',
      name: 'Thú Cưng Bay',
      desc: 'Thư viện Thú Cưng Bay: kỹ năng theo từng bậc, dòng chỉ số bị động có thể ra, xếp hạng pet và dòng nên chọn theo hệ. Máy tính lai tạo và tra ngược cặp lai ra con mình muốn.',
      href: 'tools/pet-bay/',
      icon: '🪽',
      img: 'assets/img/tools/pet-bay.webp',
      color: ['#7fe3ff', '#b57dff'],
      tags: ['Thư viện', 'Xếp hạng theo hệ', 'Lai tạo', 'Dòng chỉ số'],
      status: 'live',
    },
    {
      id: 'xung-kich',
      name: 'Event Xung Kích',
      desc: 'Mốc nhiệm vụ 4 vòng, rương vòng và thưởng xếp hạng của 12 event Xung Kích theo số lần gộp server. Tính tiêu bao nhiêu thì đạt mốc nào, nhận lại bao nhiêu.',
      href: 'tools/xung-kich/',
      icon: '⚡',
      img: 'assets/img/tools/xung-kich.webp',
      color: ['#ff5f4a', '#ffc44d'],
      tags: ['12 event', 'Theo cụm gộp', 'Thưởng xếp hạng'],
      status: 'live',
    },
    {
      id: 'phu-ma',
      name: 'Phụ Ma Thần Khí',
      desc: 'Giả lập đập Phù Thạch: ra dòng phụ hoặc cường hóa ở Lv.4/8/12/16/20, thử Chất Ngăn Cản, Chất Khôi Phục và xem tỉ lệ. Tính Tinh Hoa, buff 6 ô và 7 bộ.',
      href: 'tools/phu-ma/',
      icon: '💎',
      img: 'assets/img/tools/phu-ma.webp',
      color: ['#b46bff', '#ff6fc4'],
      tags: ['Giả lập đập', 'Dòng phụ', 'Tinh Hoa'],
      status: 'live',
    },
    {
      id: 'bi-bao',
      name: 'Bí Bảo',
      desc: 'Thư viện 77 Bí Bảo với chỉ số theo cấp và sao, 14 bộ cùng kỹ năng bộ, tính Hồn Băng Tâm, mảnh, đạo cụ thức tỉnh cần để nâng cấp và tỉ lệ Tầm Bảo Đồ.',
      href: 'tools/bi-bao/',
      icon: '🏺',
      img: 'assets/img/tools/bi-bao.webp',
      color: ['#ffd27a', '#ff8a3d'],
      tags: ['Thư viện', 'Bộ', 'Tính nâng cấp', 'Tầm Bảo Đồ'],
      status: 'live',
    },
    {
      id: 'tuong-tinh',
      name: 'Tướng Tinh',
      desc: 'Thư viện 35 Tướng Tinh: số mảnh cần để lên từng sao, thuộc tính sở hữu và % kỹ năng Chủ Chiến, Phụ Chiến, Phát Triển ở mỗi cấp sao.',
      href: 'tools/tuong-tinh/',
      icon: '🃏',
      img: 'assets/img/tools/tuong-tinh.webp',
      color: ['#b9c4ff', '#ff7ac8'],
      tags: ['Thư viện', 'Mảnh lên sao', 'Kỹ năng theo sao'],
      status: 'live',
    },
    {
      id: 'tuoi-server',
      name: 'Tuổi Server',
      desc: 'Tra server mở ngày nào, đã mở bao lâu và các server đã gộp vào. Công cụ của lomguide.com, có hướng dẫn tiếng Việt.',
      href: 'tools/tuoi-server/',
      icon: '⏳',
      img: 'assets/img/tools/tuoi-server.webp',
      color: ['#3ddc84', '#3b82f6'],
      tags: ['Ngày mở server', 'Server gộp'],
      status: 'live',
    },
    {
      id: 'may-nam',
      name: 'Máy Nấm',
      desc: 'Lịch event Máy Nấm theo từng tuần (tuần 1–16 và chu kỳ lặp lại). Rê chuột vào vật phẩm để xem thông tin.',
      href: 'tools/may-nam/',
      icon: '🍄',
      img: 'assets/img/tools/may-nam.webp',
      color: ['#ff6b8b', '#ffb36b'],
      tags: ['Lịch event', 'Vật phẩm'],
      status: 'live',
    },
    {
      id: 'lo-ma-phap',
      name: 'Lò Ma Pháp',
      desc: 'Tính Đá Ma Năng để truyền năng và Tinh Thể Thần Lực để đột phá. Xem với số đang có lên được tới bậc nào và chỉ số Phá Giáp, Chống Đỡ, Cổ Vũ, Kháng Đồng Hành ở từng bậc.',
      href: 'tools/lo-ma-phap/',
      icon: '🔥',
      color: ['#ff9a3d', '#ff5f6d'],
      tags: ['Truyền năng', 'Đột phá', 'Đá Ma Năng'],
      status: 'live',
    },
    {
      id: 'hinh-tuong',
      name: 'Hình Tượng',
      desc: 'Toàn bộ Thời trang (kèm chỉ số sở hữu theo sao), Danh hiệu và Khung đại diện trong game, cùng cách nhận từng món.',
      href: 'tools/hinh-tuong/',
      icon: '👑',
      img: 'assets/img/tools/hinh-tuong.webp',
      color: ['#ffb38a', '#ff6fa8'],
      tags: ['Thời trang', 'Danh hiệu', 'Khung'],
      status: 'live',
    },
    {
      id: 'hoi-dap',
      name: 'Hỏi đáp',
      desc: 'Tổng hợp những câu viewer hay hỏi: tân thủ, Thiên Phú, tài nguyên… Tự tra cứu nhanh, không cần chờ trả lời.',
      href: 'tools/hoi-dap/',
      icon: '?',
      img: 'assets/img/tools/hoi-dap.webp',
      color: ['#7c6bff', '#5cc8ff'],
      tags: ['Tân thủ', 'Tra cứu nhanh'],
      status: 'live',
    },
    // Ví dụ công cụ sắp ra mắt (status: 'soon' → hiện thẻ "Sắp ra mắt", không có link)
    {
      id: 'coming-soon',
      name: 'Công cụ mới',
      desc: 'Các công cụ tính toán tiếp theo đang được phát triển. Theo dõi kênh để cập nhật sớm nhất.',
      icon: '＋',
      img: 'assets/img/tools/cong-cu-moi.webp',
      color: ['#8b9bff', '#5cc8ff'],
      tags: ['Sắp ra mắt'],
      status: 'soon',
    },
  ],
};

const ICONS = {
  youtube: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15.1V8.9l5.8 3.1z"/></svg>',
  zalo: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8.5 8.5 0 0 1-12.4 7.6L3 21l1.4-5.1A8.5 8.5 0 1 1 21 12z"/><path d="M8 9.5h5l-5 5h5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chevron: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M6 9l6 6 6-6"/></svg>',
  menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
};

const zLogo = (s = 34) => `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true">
  <defs><linearGradient id="zlg${s}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd35a"/><stop offset=".5" stop-color="#ff7a5c"/><stop offset="1" stop-color="#7c6bff"/></linearGradient></defs>
  <rect x="2" y="2" width="36" height="36" rx="11" fill="url(#zlg${s})"/>
  <path d="M12 12h16l-11 13h11v3H12l11-13H12z" fill="#fff"/></svg>`;

/* Icon công cụ: ảnh (img) nếu có, không thì emoji trên nền gradient */
const toolIc = (t, root, cls) => t.img
  ? `<i class="${cls} img"><img src="${root}${t.img}" alt="" loading="lazy"></i>`
  : `<i class="${cls}" style="background:linear-gradient(135deg,${t.color[0]},${t.color[1]})">${t.icon}</i>`;

/* Link công cụ: địa chỉ đầy đủ (https://…) thì giữ nguyên, còn lại tính từ thư mục gốc */
const toolHref = (t, root) => /^https?:/.test(t.href) ? t.href : root + t.href;

/* Vẽ menu vào <div id="z-nav" data-root="đường dẫn về gốc" data-active="id trang"> */
function renderSiteNav() {
  const el = document.getElementById('z-nav');
  if (!el) return;
  const root = el.dataset.root || '';
  const active = el.dataset.active || 'home';
  const live = SITE.tools.filter(t => t.status === 'live');
  el.className = 'z-nav';
  el.innerHTML = `
    <a class="z-brand" href="${root || './'}">${zLogo(34)}<span>Zatan<b>Gaming</b></span></a>
    <button class="z-burger" aria-label="Mở menu">${ICONS.menu}</button>
    <nav class="z-links">
      <a href="${root || './'}" class="${active === 'home' ? 'on' : ''}">Trang chủ</a>
      <div class="z-drop ${live.some(t => t.id === active && !t.nav) ? 'on' : ''}">
        <button>Công cụ ${ICONS.chevron}</button>
        <div class="z-menu">
          ${SITE.tools.map(t => t.status === 'live'
            ? `<a href="${toolHref(t, root)}" class="${t.id === active ? 'on' : ''}">${toolIc(t, root, '')}<span><b>${t.name}</b><small>${t.tags.join(' · ')}</small></span></a>`
            : `<div class="soon">${toolIc(t, root, '')}<span><b>${t.name}</b><small>Sắp ra mắt</small></span></div>`).join('')}
        </div>
      </div>
      ${SITE.tools.filter(t => t.nav && t.status === 'live').map(t => `<a href="${toolHref(t, root)}" class="${t.id === active ? 'on' : ''}">${t.name}</a>`).join('')}
      <a href="${root || './'}#cong-dong">Cộng đồng</a>
      <a class="z-pill zalo" href="${SITE.zalo}" target="_blank" rel="noopener">${ICONS.zalo}Zalo</a>
      <a class="z-pill yt" href="${SITE.youtube}" target="_blank" rel="noopener">${ICONS.youtube}YouTube</a>
    </nav>`;
  el.querySelector('.z-burger').onclick = () => el.classList.toggle('open');
  const drop = el.querySelector('.z-drop');
  drop.querySelector('button').onclick = e => { e.stopPropagation(); drop.classList.toggle('show'); };
  document.addEventListener('click', () => drop.classList.remove('show'));
}

/* Danh sách thẻ công cụ (trang chủ): <div id="z-tools" data-root=""> */
function renderToolCards() {
  const el = document.getElementById('z-tools');
  if (!el) return;
  const root = el.dataset.root || '';
  el.innerHTML = SITE.tools.map(t => {
    const inner = `
      ${toolIc(t, root, 'z-card-ic')}
      <h3>${t.name}</h3>
      <p>${t.desc}</p>
      <div class="z-tags">${t.tags.map(x => `<span>${x}</span>`).join('')}</div>
      <div class="z-card-go">${t.status === 'live' ? 'Mở công cụ →' : 'Sắp ra mắt'}</div>`;
    return t.status === 'live'
      ? `<a class="z-card" href="${toolHref(t, root)}" style="--c1:${t.color[0]};--c2:${t.color[1]}">${inner}</a>`
      : `<div class="z-card soon" style="--c1:${t.color[0]};--c2:${t.color[1]}">${inner}</div>`;
  }).join('');
}

/* Gắn link mạng xã hội vào các phần tử có data-link="youtube|zalo" */
function bindSocialLinks() {
  document.querySelectorAll('[data-link]').forEach(a => {
    const url = SITE[a.dataset.link];
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
  });
  document.querySelectorAll('[data-text="zaloPhone"]').forEach(e => e.textContent = SITE.zaloPhone);
  document.querySelectorAll('[data-year]').forEach(e => e.textContent = new Date().getFullYear());
}

/* =====================================================================
   Hộp thoại ngay trong trang – thay cho confirm()/prompt() của trình duyệt
   (một số trình duyệt nhúng tự bấm "Huỷ" các hộp thoại gốc).
   Cách dùng:  if (await zConfirm('Xoá?')) ...      const s = await zPrompt('Tên:', 'mặc định');
   ===================================================================== */
function zDialog({ title = '', message = '', input = null, okText = 'Đồng ý', cancelText = 'Huỷ', danger = false }) {
  return new Promise(resolve => {
    const wrap = document.createElement('div');
    wrap.className = 'z-dlg-wrap';
    const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    wrap.innerHTML = `<div class="z-dlg" role="dialog" aria-modal="true">
      ${title ? `<h3>${esc(title)}</h3>` : ''}
      ${message ? `<p>${esc(message)}</p>` : ''}
      ${input !== null ? `<input class="z-dlg-in" value="${esc(input)}">` : ''}
      <div class="z-dlg-btns"><button class="z-dlg-cancel">${esc(cancelText)}</button>
        <button class="z-dlg-ok ${danger ? 'danger' : ''}">${esc(okText)}</button></div></div>`;
    document.body.appendChild(wrap);
    const inp = wrap.querySelector('.z-dlg-in');
    const close = val => { wrap.classList.add('out'); setTimeout(() => wrap.remove(), 150); document.removeEventListener('keydown', key, true); resolve(val); };
    const ok = () => close(input !== null ? inp.value : true);
    const no = () => close(input !== null ? null : false);
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); no(); } if (e.key === 'Enter') { e.preventDefault(); ok(); } };
    document.addEventListener('keydown', key, true);
    wrap.querySelector('.z-dlg-ok').onclick = ok;
    wrap.querySelector('.z-dlg-cancel').onclick = no;
    wrap.onclick = e => { if (e.target === wrap) no(); };
    setTimeout(() => (inp ? (inp.focus(), inp.select()) : wrap.querySelector('.z-dlg-ok').focus()), 30);
  });
}
const zConfirm = (message, opts = {}) => zDialog({ title: opts.title || 'Xác nhận', message, okText: opts.okText || 'Đồng ý', danger: opts.danger });
const zPrompt = (message, value = '', opts = {}) => zDialog({ title: opts.title || '', message, input: value, okText: opts.okText || 'OK' });

/* Link gọn: zatangaming.com/tools/thien-phu/ thay vì .../index.html
   - Trên web: ai mở link cũ có đuôi /index.html thì thanh địa chỉ tự bỏ đuôi (giữ nguyên #...).
   - Mở thẳng file trên máy (file://) thì trình duyệt không tự mở index.html trong thư mục → thêm lại đuôi. */
function tidyUrls() {
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href]').forEach(a => {
      const h = a.getAttribute('href');
      if (/^[a-z]+:/i.test(h) || h.startsWith('#')) return;
      const [path, hash] = h.split('#');
      if (path === '' || path.endsWith('/')) a.setAttribute('href', (path || './') + 'index.html' + (hash !== undefined ? '#' + hash : ''));
    });
  } else if (/\/index\.html$/.test(location.pathname)) {
    history.replaceState(history.state, '', location.pathname.replace(/index\.html$/, '') + location.search + location.hash);
  }
}

/* Gắn mã đếm lượt truy cập (xem SITE.analytics). Không đếm khi chạy trên máy và trang soạn thảo của chủ kênh. */
function loadAnalytics() {
  const a = SITE.analytics || {};
  if (!/^(www\.)?zatangaming\.com$/.test(location.hostname) || /soan-thao/.test(location.pathname)) return;
  const add = attrs => { const s = document.createElement('script'); Object.assign(s, { async: true }); for (const k in attrs) s.setAttribute(k, attrs[k]); document.head.appendChild(s); };
  if (/^[\w-]+$/.test(a.goatcounter || ''))
    add({ 'data-goatcounter': `https://${a.goatcounter}.goatcounter.com/count`, src: 'https://gc.zgo.at/count.js' });
  if (/^[\w-]+$/.test(a.cloudflareToken || ''))
    add({ 'data-cf-beacon': JSON.stringify({ token: a.cloudflareToken }), src: 'https://static.cloudflareinsights.com/beacon.min.js', defer: '' });
}

renderSiteNav();
renderToolCards();
bindSocialLinks();
tidyUrls();
loadAnalytics();
