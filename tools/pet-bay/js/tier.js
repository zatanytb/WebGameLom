/* =====================================================================
   XẾP HẠNG THÚ CƯNG BAY – FILE NÀY SỬA TAY (genpetbay.py không đụng tới)
   ---------------------------------------------------------------------
   PB_PET_TIERS / PB_LINE_TIERS bên dưới: tier pet và tier dòng nên chọn, ghi bằng tên (trang tự đổi ra id)
   PB_RANK.<hệ>.note  : 1 câu nhận xét chung cho hệ (để '' nếu không có)
   PB_TIPS.<hệ>.<pet> : riêng 1 con – lines = dòng nên chọn (thay cho bảng dòng của hệ), note = nhận xét
   Tên ↔ id: xem bảng ở cuối file.
   ===================================================================== */
const PB_RANK_UPDATED = '';          // vd '05/12/2026' – để '' thì không hiện

/* TIER PET – mỗi dòng: Tên pet : tier của 8 hệ theo thứ tự
   Kiếm  Rìu  Cung  Nỏ  Thú Vương  Linh Tôn  Pháp Sư Đỏ  Pháp Sư Vàng
   Tier: S+ S A B (B là hạng cuối), ghi "-" nếu chưa xếp hệ đó; cả 8 hệ giống nhau thì ghi "Tất cả A".
   Tên gõ không dấu cũng được. Thứ tự dòng = thứ tự trong cùng 1 tier. */
const PB_PET_TIERS = `
#                         Kiếm Rìu Cung Nỏ  TV  LT  PSĐ PSV
Tinh Linh Ánh Trăng     : A    S+  A    S   A   A   A   A
Đêm Đom Đóm             : S    S+  S    S+  S   S   S   S
Mèo Ma Thuật            : S    S   S    S   S   S   S+  S+
Thần Mèo                : S+   A   S+   A   A   S+  A   A
Long Lanh Nước          : A    A   A    A   S+  S+  A   A
Michelle                : A    A   A    S+  A   A   A   A
Thần Chim Horus         : S    S   S    S   S   S   S   S
Anubis                  : S    S   S    S   S   S   S   S
Trăng Trói Linh Hồn     : A    A   A    A   A   A   A   A
Chiến Binh Mật Ngọt     : S+   A   S+   A   A   S+  A   A
Mây Giông               : S    S   S    S   S   S   S+  S+
Peter Pan Axit Lactic   : B    B   B    B   S+  S+  B   B
Phù Thủy Bí Ngô         : B    B   B    B   B   B   S+  S+
Sứ Giả Ngày Nắng        : A    A   A    S   A   A   A   A
Doanh Nghiệp Xung Kích  : A    S   B    B   B   B   B   B
Daruma                  : A    A   A    A   A   A   A   A
Bướm Nhỏ Giòn Tan       : A    A   A    A   A   A   A   A
Sứa Du Lịch             : A    A   A    A   A   A   A   A
Tiếng Chuông            : A    A   A    A   B   B   B   B
Xạ Thủ Tam Chiêu        : B    B   A    A   B   B   B   B
Mê Phong Diệp           : B    B   B    B   B   B   B   B
Trợ Lý AI               : B    B   B    B   S   S   B   B
Bóng Dừa                : B    B   A    S   B   B   B   B
Trứng Xào Cà Chua       : A    A   A    A   A   A   A   A
A Ninh Hiếu Chiến       : A    B   A    B   B   B   B   B
Cacao Axit Lactic       : B    B   B    B   B   B   B   B
Cừu Bơm Hơi             : B    B   B    B   B   B   B   B
Ánh Nến Lập Lòe         : B    B   B    B   B   B   B   B
Beelzemon               : A    S   A    S+  B   B   B   B
Megidramon              : A    S   A    S   B   B   B   B
Gallantmon              : A    A   A    A   A   A   A   A
Impmon                  : B    B   B    B   B   B   B   B
Guilmon                 : B    B   B    B   B   B   B   B
Phi Hành Gia B.Duck     : S    S   A    A   A   A   A   A
Phi Hành Gia Pinky      : B    B   B    B   B   B   B   B
Phi Hành Gia Teal       : B    B   B    B   B   B   B   B
`;

/* TIER DÒNG CHỈ SỐ – cùng cách ghi như tier pet: Tên dòng : tier của 8 hệ (hoặc "Tất cả S+").
   Dòng không có ở đây thì không hiện trong bảng "Dòng nên chọn". Tên dòng xem tab "Dòng chỉ số". */
const PB_LINE_TIERS = `
#                                Kiếm Rìu  Cung Nỏ   TV   LT   PSĐ  PSV
# Lam
Liên Kích Nấm                  : B    B    A    S+   B    B    B    B
Phản Đòn                       : A    S+   B    B    B    B    B    B
Cường Hóa Phím A               : A    B    B    B    B    B    B    B
Kỹ năng Thiên Phú              : B    B    B    B    B    B    S    S
Được cường hóa rồi, xông lên!  : B    B    B    B    S    S    B    B
Buff Phẫn Nộ                   : A    S+   A    S+   B    B    B    B
Tránh Né Thùng Sắt             : S+   S+   S+   S+   S+   S+   S+   S+
Năng Lực Tái Sinh              : S+   S    S+   S    S    S    S    S

# Vàng
Siêu Liên Kích Quần Thể        : B    B    B    S    B    B    B    B
Siêu Phản Đòn                  : A    S    B    B    B    B    B    B
Phím A Siêu Cấp                : A    B    B    B    B    B    B    B
Thêm Điểm Siêu Cấp             : B    B    B    B    B    B    S    S
Mất Kiểm Soát Hoàn Toàn        : B    B    B    B    S    S    B    B
Phòng Vệ Chính Đáng            : A    A    A    A    A    A    A    A
Phòng Vệ Chuẩn Xác             : A    A    A    A    A    A    A    A
Phản Đòn Vô Hiệu               : A    A    A    A    A    A    A    A
Siêu Thù Dai                   : A    A    A    A    A    A    A    A
Cùng Chung Mối Thù             : A    A    A    A    A    A    A    A
Đồ Thị Cứu Quốc                : B    B    B    B    B    B    B    B
Gặp Mạnh Biến Mạnh             : B    S    B    S    B    B    B    B
Trị Liệu Nhanh                 : B    B    B    B    B    B    B    B
Miễn trạng thái bất thường     : B    B    B    S    B    B    B    B
Kéo Dài Tuổi Thọ               : A    A    A    A    A    A    A    A
Thể Chất Dễ Giận               : A    S    A    S    S    S    S    S
Tường Đồng Vách Sắt            : B    B    B    B    B    B    B    B

# 7 Màu
Liên Minh Lớn Siêu Cấp         : B    B    A    S    S    S    B    B
Tấn Công Toàn Diện             : A    A    A    S    B    B    B    B
Thuật Thao Tác Toàn Năng       : A    S    B    B    S    S    B    B
Thuật Thao Tác Ngược           : A    S    B    B    B    B    B    B
Vũ Trụ Nhỏ Bùng Nổ             : B    B    B    B    S    S    S    S
Tấn Công Bùng Nổ Vô Hạn        : A    B    A    B    B    B    S    S
Bản Tính Bùng Nổ               : S    S+   S    S+   S+   S+   S+   S+
Bắn Đa Diện                    : B    B    A    S+   B    B    B    B
Phổ Biến Như Lông Vũ           : B    B    A    S    B    B    B    B
Xé Toạc Đường Gió              : S    A    S    A    A    A    S+   S+
Mộng Cảnh Vô Hạn               : B    B    B    B    B    B    S+   S+
Phản Kích Đòn Nặng             : S+   S    B    B    B    B    B    B
Bạo Nộ Cuồng Trảm              : S+   S+   S+   S+   S+   S+   S+   S+
Thần Dụ Tiếp Xúc               : B    B    B    B    S    S    B    B
Ánh Sáng Bí Ẩn                 : B    B    B    B    S    S    B    B
Đánh Thẳng Cổng Vận Mệnh       : S+   S+   S+   S+   S+   S+   S+   S+
Cấm Vượt Tốc Độ                : S+   S+   S+   S+   S+   S+   S+   S+
Ăng-ten Dẫn Sét                : S    S    S    S    S    S    S    S
Nhiễu Tốc Độ Thời Gian         : S+   S+   S+   S+   S+   S+   S+   S+

# Tím đậm
Tuy Nhanh Mà Chậm              : B    B    A    S    B    B    B    B
Mài Dao Cùn Chém Quái Nhỏ      : A    S    B    B    B    B    B    B
Kỹ Năng Áp Đảo                 : B    B    B    B    B    B    S+   S+
Khí Trơ                        : B    B    B    B    B    B    S+   S+
Đao Sau Lưng                   : A    S    B    B    B    B    B    B
Tấn Công Đơn Phương            : B    B    A    S    B    B    B    B
Sống Lâu Hơn Ai                : S    A    S    A    A    A    A    A
Phòng Thủ Hồ Giấy              : S    A    S    A    A    A    A    A
Đại Sư Da Giòn                 : A    S+   A    S+   S+   S+   S+   S+
Khó Đứng Vững                  : A    S+   A    S+   S+   S+   S+   S+
Mũ Giáp Chắc Chắn              : B    B    B    B    B    B    B    B
Vững Chắc Là Nhất              : B    B    B    B    B    B    B    B
Mũi Tên Tẩm Độc                : B    B    B    S    B    B    B    B
Đạo Trung Dụng                 : B    S    B    B    B    B    B    B
Đôi Bên Làm Khó                : B    B    B    B    B    B    A    A
Thăng Trầm Lên Xuống           : B    B    B    B    A    A    B    B
Đồng Đội Tự Do                 : B    B    A    S    B    B    B    B
Chờ Đợi Tin Vui                : A    S    B    B    B    B    B    B
Hại Người Lợi Ta               : B    B    B    B    B    B    S+   S+
Lợi Người Hại Mình             : B    B    B    B    S+   S+   B    B
Cùng Thuyền Vượt Dòng          : B    B    B    B    S+   S+   B    B
Khắc Kỷ Trị Thương             : B    B    B    B    S+   S+   B    B
`;

const PB_CLASSES = [
  { id: 'kiem',         name: 'Kiếm',         color: '#7cc4ff' },
  { id: 'riu',          name: 'Rìu',          color: '#ff9a5c' },
  { id: 'cung',         name: 'Cung',         color: '#7be08a' },
  { id: 'no',           name: 'Nỏ',           color: '#3fd6c6' },
  { id: 'thu-vuong',    name: 'Thú Vương',    color: '#e0b060' },
  { id: 'linh-ton',     name: 'Linh Tôn',     color: '#c08cff' },
  { id: 'phap-su-do',   name: 'Pháp Sư Đỏ',   color: '#ff6b7a' },
  { id: 'phap-su-vang', name: 'Pháp Sư Vàng', color: '#ffd35a' },
];
const PB_TIERS = ['S+', 'S', 'A', 'B'];

const pbEmpty = () => ({ pets: {}, lines: {}, note: '' });
const PB_RANK = {
  'kiem':         pbEmpty(),
  'riu':          pbEmpty(),
  'cung':         pbEmpty(),
  'no':           pbEmpty(),
  'thu-vuong':    pbEmpty(),
  'linh-ton':     pbEmpty(),
  'phap-su-do':   pbEmpty(),
  'phap-su-vang': pbEmpty(),
};

const PB_TIPS = {
  // 'kiem': { 3007: { lines: [3007], note: 'Thần Mèo nên lấy Bản Tính Bùng Nổ.' } },
};

/* ---------- Tên ↔ id ----------
   Thú Cưng Bay
   1001 A Ninh Hiếu Chiến · 1002 Ánh Nến Lập Lòe · 1003 Bóng Dừa · 1004 Cừu Bơm Hơi · 1005 Trứng Xào Cà Chua · 1006 Trợ Lý AI · 1007 Cacao Axit Lactic
   2001 Doanh Nghiệp Xung Kích · 2002 Mây Giông · 2003 Xạ Thủ Tam Chiêu · 2004 Chiến Binh Mật Ngọt · 2005 Phù Thủy Bí Ngô · 2006 Tiếng Chuông
   2007 Sứ Giả Ngày Nắng · 2008 Sứa Du Lịch · 2009 Mê Phong Diệp · 2010 Bướm Nhỏ Giòn Tan · 2011 Peter Pan Axit Lactic · 2016 Daruma
   3001 Anubis · 3002 Đêm Đom Đóm · 3003 Trăng Trói Linh Hồn · 3004 Thần Chim Horus · 3005 Mèo Ma Thuật · 3006 Long Lanh Nước · 3007 Thần Mèo
   3008 Michelle · 3012 Tinh Linh Ánh Trăng · 9001 Phi Hành Gia Teal · 9002 Phi Hành Gia Pinky · 9003 Phi Hành Gia B.Duck
   12001 Guilmon · 12002 Impmon · 13001 Gallantmon · 13002 Megidramon · 13003 Beelzemon
   Dòng chỉ số: xem tab "Dòng chỉ số" (id = PB_ENT trong data.js), các dòng hay dùng:
   2001 Siêu Liên Kích Quần Thể · 2002 Siêu Phản Đòn · 2003 Phím A Siêu Cấp · 2004 Thêm Điểm Siêu Cấp · 2005 Mất Kiểm Soát Hoàn Toàn
   3001 Liên Minh Lớn Siêu Cấp · 3002 Tấn Công Toàn Diện · 3003 Thuật Thao Tác Toàn Năng · 3004 Thuật Thao Tác Ngược
   3005 Vũ Trụ Nhỏ Bùng Nổ · 3006 Tấn Công Bùng Nổ Vô Hạn · 3007 Bản Tính Bùng Nổ
   5001 Tuy Nhanh Mà Chậm · 5002 Mài Dao Cùn Chém Quái Nhỏ · 5003 Kỹ Năng Áp Đảo · 5004 Khí Trơ · 5005 Đao Sau Lưng · 5006 Tấn Công Đơn Phương
*/
