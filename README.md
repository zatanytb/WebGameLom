# Zatan Gaming – Website

Trang web tĩnh (HTML/CSS/JS thuần, không cần build) gồm trang chủ Zatan Gaming và các công cụ cho cộng đồng.

## Cấu trúc thư mục

```
WebGameLom/
├── index.html                  Trang chủ (landing page)
├── assets/                     Tài nguyên dùng chung cho mọi trang
│   ├── css/site.css            Giao diện chung: menu, trang chủ, footer (class "z-...")
│   ├── js/site.js              Cấu hình website (SITE) + vẽ menu & danh sách công cụ
│   └── img/favicon.svg         Logo / favicon
├── tools/                      Mỗi công cụ là 1 thư mục riêng
│   └── thien-phu/              Công cụ mô phỏng Thiên Phú
│       ├── index.html          Khung trang
│       ├── css/thien-phu.css   Giao diện riêng của công cụ
│       └── js/
│           ├── data.js         SỐ LIỆU: tab, nhánh, loại ô, % mỗi cấp, bảng Xu, vị trí ô
│           └── app.js          LOGIC: điều kiện mở khóa, tính Xu, vẽ cây, popup, chia sẻ build
└── .claude/launch.json         Cấu hình chạy thử máy chủ cục bộ
```

## Hỏi đáp (tools/hoi-dap/)

```
tools/hoi-dap/
├── index.html          Trang Hỏi đáp công khai (tìm kiếm, lọc danh mục, link tới từng câu)
├── soan-thao.html      Trang soạn thảo – CHỈ dành cho chủ kênh (không có trong menu)
├── data/faq-data.js    Toàn bộ câu hỏi & câu trả lời (window.FAQ_DATA)
├── css/hoi-dap.css
└── js/
    ├── faq-render.js   Chuyển câu trả lời (markdown rút gọn) thành HTML an toàn, tìm kiếm không dấu
    ├── faq.js          Logic trang công khai
    └── editor.js       Logic trang soạn thảo (nháp lưu trên trình duyệt, xuất file faq-data.js)
```

**Chỉ chủ kênh đăng được câu hỏi** vì câu hỏi nằm trong file `data/faq-data.js` của mã nguồn:
web không có chỗ nào cho người xem gửi/sửa dữ liệu. Quy trình đăng:

1. Mở `tools/hoi-dap/soan-thao.html` trên máy của bạn, thêm/sửa câu hỏi (có xem trước).
2. Bấm **Lưu vào file** → chọn `tools/hoi-dap/data/faq-data.js` (Chrome/Edge), hoặc **Tải file** rồi chép đè.
3. Đẩy thay đổi lên GitHub → web tự cập nhật.

Mỗi câu có link riêng (`.../hoi-dap/#ma-cau-hoi`) – bấm "Sao chép link câu này" để gửi cho viewer.
Mã câu hỏi được giữ nguyên khi sửa nội dung, nên link cũ không bị hỏng.

## Máy Nấm (tools/may-nam/)

Mọi dữ liệu nằm trong `tools/may-nam/js/data.js`:

- `MN_CONFIG.startDate`: ngày bắt đầu tuần 1 (`'2026-01-05'`) → web tô sáng tuần hiện tại. `null` = không tô.
- `MN_ITEMS`: thông tin từng vật phẩm (`name`, `rarity`, `stars`, `type`, `skill`, `own`, `icon`).
  Icon đang cắt tạm từ ảnh lịch (`sprite`). Có icon riêng thì bỏ vào `img/` và điền `icon: 'img/ten.png'`.
- `MN_SCHEDULE.intro` (tuần 1–16) và `MN_SCHEDULE.cycle` (chu kỳ lặp từ tuần 17).

## Đánh Giá Trang Bị (tools/danh-gia/)

Mọi dữ liệu nằm trong `tools/danh-gia/js/data.js`:

- `DG_ITEMS`: mỗi trang bị gồm `id`, `cat` (`than-khi` | `thu-cuoi` | `canh` – Đeo Lưng tính là Cánh), `name`, `skill`, `own` (hiệu ứng sở hữu 1 sao),
  `tier` (hạng `S+`/`S`/`A`/`B`/`C` cho từng hệ), `note` (nhận xét, tuỳ chọn).
- Ảnh: `img/<id>.jpg` (ảnh nền vật phẩm) và `img/<id>-skill.png` (icon kỹ năng, dùng làm icon trong bảng tier).
- `DG_CONFIG.demo = false` khi đã điền xếp hạng thật (tắt dòng "Bản thử").
- Link mở sẵn đúng bảng: `.../danh-gia/#thu-cuoi/kiem` (loại / hệ).

## Đăng web (zatangaming.com)

Web chạy trên **GitHub Pages**, tên miền mua ở Hostinger.

- `CNAME` chứa tên miền, **đừng xoá**. `.nojekyll` giúp GitHub đưa web lên nguyên trạng. `.gitignore` chặn thư mục `.claude/`.
- **Cập nhật web:** sửa file → mở GitHub Desktop → ghi chú → **Commit to main** → **Push origin** → khoảng 1 phút sau web đổi.
- Link trong web trỏ tới thư mục (`tools/thien-phu/`), không có đuôi `index.html`. Ai mở link cũ có đuôi thì thanh địa chỉ tự bỏ đuôi (`tidyUrls()` trong `site.js`).
- DNS ở Hostinger: 4 bản ghi A `@` → 185.199.108.153 / .109.153 / .110.153 / .111.153; CNAME `www` → `<tài-khoản>.github.io`.

## Chạy thử trên máy

Mở thẳng `index.html` bằng trình duyệt là dùng được. Hoặc chạy máy chủ cục bộ:

```powershell
python -m http.server 5510
```

rồi mở http://localhost:5510

## Thêm công cụ mới

1. Tạo thư mục `tools/<ten-cong-cu>/` với `index.html`, `css/`, `js/` (có thể chép từ `tools/thien-phu/`).
2. Trong `index.html` của công cụ, thêm menu chung:
   ```html
   <link rel="stylesheet" href="../../assets/css/site.css">
   ...
   <div id="z-nav" data-root="../../" data-active="<ten-cong-cu>"></div>
   ...
   <script src="../../assets/js/site.js"></script>
   ```
3. Thêm 1 mục vào `SITE.tools` trong `assets/js/site.js` (`id`, `name`, `desc`, `href`, `icon`, `color`, `tags`, `status: 'live'`).
   Menu "Công cụ" và thẻ công cụ ở trang chủ tự cập nhật.

## Đổi link mạng xã hội

Sửa `SITE.youtube`, `SITE.zalo`, `SITE.zaloPhone`, `SITE.zaloGroup` (nhóm cộng đồng) trong `assets/js/site.js`. Mọi nút YouTube/Zalo trên web dùng chung giá trị này.

## Công cụ Thiên Phú – ghi chú

- **Sửa số liệu ô:** `tools/thien-phu/js/data.js` → `TYPES` (tên, icon, số cấp, nhóm Xu, % mỗi cấp), `NODE_TYPES` / `TAB_TYPES` (ô nào ở vị trí nào).
- **Bảng Xu:** `STAT_COST`, `T20_COST`, `COST_GROUPS` trong `data.js`.
- **Quy tắc:** ô trước đạt Lv.10 (điểm cuối cần Lv.5) · mỗi điểm cuối mở thêm 1 nhánh trong tab · cả bảng tối đa 4 điểm cuối (`MAX_FINALS`).
- **Xu mặc định** khi vào web = Xu tối đa nâng full cả bảng (`maxXu()`), hiện là 262.992.
- **Link chia sẻ build:** `#b=1<chuỗi>` – mỗi ô 1 ký tự base64url (cấp của ô), theo thứ tự tab → nhánh → ô.
  Người mở link thấy build trong mục "🔗 Build được chia sẻ", không ghi đè phương án của họ.
  Nếu sau này đổi số ô / thứ tự ô, hãy tăng `SHARE_VER` và giữ cách đọc phiên bản cũ.
- Dữ liệu người dùng lưu ở `localStorage` (khóa `thienphu_calc_v5`).
