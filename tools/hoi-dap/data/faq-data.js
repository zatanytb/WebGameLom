/* =====================================================================
   DỮ LIỆU HỎI ĐÁP – Zatan Gaming
   ---------------------------------------------------------------------
   File này do trang soạn thảo (tools/hoi-dap/soan-thao.html) tạo ra.
   Chỉ người có quyền sửa mã nguồn web mới đăng/sửa được câu hỏi.
   Cách viết câu trả lời:
     **chữ đậm**   *chữ nghiêng*   [tên link](https://...)
     - gạch đầu dòng      1. danh sách số      > mẹo / lưu ý
   ===================================================================== */
window.FAQ_DATA = {
  "updated": "2026-12-03",
  "categories": [
    {
      "id": "tan-thu",
      "name": "Tân thủ",
      "icon": "🌱"
    },
    {
      "id": "thien-phu",
      "name": "Thiên Phú",
      "icon": "✦"
    },
    {
      "id": "tai-nguyen",
      "name": "Tài nguyên",
      "icon": "💰"
    },
    {
      "id": "website",
      "name": "Dùng website",
      "icon": "🧭"
    }
  ],
  "items": [
    {
      "id": "bao-lau-ra-server-mot-lan",
      "cat": "tan-thu",
      "pinned": false,
      "date": "2026-12-03",
      "q": "Bao lâu ra server một lần?",
      "a": "Không cố định thời gian. Khi nào những server mới gần nhất gần đủ lượng người chơi thì sẽ mở Server tiếp theo.\nỞ thời điểm hiện tại Server mở khoảng 2-3 ngày sẽ đủ người."
    },
    {
      "id": "xu-toi-da-thien-phu",
      "cat": "tan-thu",
      "pinned": true,
      "date": "2026-12-03",
      "q": "Nâng full bảng Thiên Phú tốn tối đa bao nhiêu Xu Lông Vũ Thần?",
      "a": "Tối đa **262.992 Xu Lông Vũ Thần**.\n\nCả bảng chỉ được cộng tối đa **4 điểm cuối**, nên mở được nhiều nhất **8 nhánh**:\n- Mỗi nhánh nâng full (trừ điểm cuối): **32.082 Xu**\n- Mỗi điểm cuối: **1.584 Xu**\n- Tổng: 8 × 32.082 + 4 × 1.584 = **262.992 Xu**\n\n> Dùng [công cụ Thiên Phú](../thien-phu/index.html) để tính chính xác số Xu cho build của bạn."
    },
    {
      "id": "luu-chia-se-build",
      "cat": "website",
      "pinned": false,
      "date": "2026-12-03",
      "q": "Lưu và chia sẻ build Thiên Phú như thế nào?",
      "a": "1. Build được **tự động lưu** trên trình duyệt, có 10 phương án để thử nhiều cách nâng.\n2. Bấm **Chia sẻ build** → **Sao chép link** rồi gửi cho bạn bè.\n3. Người nhận mở link sẽ thấy build trong mục **🔗 Build chia sẻ**, bấm **Lưu vào…** để giữ lại."
    },
    {
      "id": "du-lieu-luu-o-dau",
      "cat": "website",
      "pinned": false,
      "date": "2026-12-03",
      "q": "Build của tôi được lưu ở đâu? Đổi máy có mất không?",
      "a": "Build được lưu ngay trên **trình duyệt của bạn**, không cần tài khoản.\n\n> Đổi máy, đổi trình duyệt hoặc xoá dữ liệu duyệt web thì build sẽ không còn. Hãy dùng **Chia sẻ build** để lấy link, mở link đó trên máy mới rồi bấm **Lưu vào…**."
    }
  ]
};
