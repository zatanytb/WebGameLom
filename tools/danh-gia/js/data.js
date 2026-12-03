/* =====================================================================
   ĐÁNH GIÁ TRANG BỊ – dữ liệu
   ---------------------------------------------------------------------
   THÊM TRANG BỊ: thêm 1 mục vào DG_ITEMS:
     id      : mã không dấu, cũng là tên ảnh trong img/ (img/<id>.jpg, img/<id>-skill.png)
     cat     : 'than-khi' | 'thu-cuoi' | 'canh'   (Đeo Lưng tính chung vào 'canh')
     name    : tên trang bị
     skill   : { name, desc }  – kỹ năng thêm (mô tả bị cắt thì để "…" ở cuối)
     own     : { stat, value } – hiệu ứng sở hữu ở 1 sao
     tier    : xếp hạng cho từng hệ: 'S+' | 'S' | 'A' | 'B' | 'C'  (bỏ trống hệ nào = chưa xếp)
     note    : (tuỳ chọn) nhận xét ngắn của Zatan
   ===================================================================== */
const DG_CONFIG = {
  demo: true,            // true = hiện dòng "Bản thử – xếp hạng chưa chính thức"
  updated: '04/12/2026', // ngày cập nhật hiện ở cuối trang
};

const DG_TIERS = ['S+', 'S', 'A', 'B', 'C'];

const DG_CATS = [
  { id: 'than-khi', name: 'Thần Khí', ownLabel: 'Hiệu ứng sở hữu thần khí' },
  { id: 'thu-cuoi', name: 'Thú Cưỡi', ownLabel: 'Hiệu ứng sở hữu thú cưỡi' },
  { id: 'canh',     name: 'Cánh',     ownLabel: 'Hiệu ứng sở hữu cánh' },
];

/* 8 hệ chính – màu dùng cho nút chọn hệ */
const DG_CLASSES = [
  { id: 'kiem',         name: 'Kiếm',         color: '#7cc4ff' },
  { id: 'riu',          name: 'Rìu',          color: '#ff9a5c' },
  { id: 'cung',         name: 'Cung',         color: '#7be08a' },
  { id: 'no',           name: 'Nỏ',           color: '#3fd6c6' },
  { id: 'thu-vuong',    name: 'Thú Vương',    color: '#e0b060' },
  { id: 'linh-ton',     name: 'Linh Tôn',     color: '#c08cff' },
  { id: 'phap-su-do',   name: 'Pháp Sư Đỏ',   color: '#ff6b7a' },
  { id: 'phap-su-vang', name: 'Pháp Sư Vàng', color: '#ffd35a' },
];

/* Xếp hạng bên dưới đang là SỐ LIỆU THỬ để xem giao diện – hãy sửa lại theo đánh giá thật. */
const DG_ITEMS = [
  {
    id: 'riu-gai-kiem',
    cat: 'than-khi',
    name: 'Rìu Gai Kiếm Phá Quân',
    skill: {
      name: 'Phá Quân',
      desc: 'Nhận 10% Giảm Sát Thương cuối cùng, 20% Liên Kích và 20% Phản Kích. Mỗi khi Đánh Thường trúng 15 lần, Liên Kích trúng 25 lần hoặc Phản Kích trúng 8 lần, gây cho toàn bộ địch 1500% ST kỹ năng, 300% ST đánh thường hiện tại, 300% ST liên kích hiện tại, 300% ST phản kích hiện tại (mọi sát thương đều có thể Bạo Kích và bỏ qua Miễn ST), đồng thời hồi HP bằng 80% sát thương gây ra lần này cho bản thân (mỗi lần hồi không quá 3% HP tối đa của bản thân, lượng hồi không chịu ảnh hưởng của suy giảm PVP) và giảm 2% Kỹ năng giảm ST, Đánh thường giảm ST, Giảm ST liên kích, Giảm ST phản kích của mục tiêu đến hết trận, cộng dồn tối đa 10 lần.',
    },
    own: { stat: 'Tấn công toàn trận', value: '10%' },
    tier: { 'riu': 'S+', 'no': 'S+', 'kiem': 'S', 'cung': 'C', 'thu-vuong': 'C', 'linh-ton': 'C', 'phap-su-do': 'C', 'phap-su-vang': 'C' },
  },
  {
    id: 'duoi-theo-luu-quang',
    cat: 'than-khi',
    name: 'Đuổi Theo Lưu Quang',
    skill: {
      name: 'Bay Tới Trăng',
      desc: 'Cứ mỗi 8 giây, Tấn Công và Phòng Thủ của bản thân tăng 4%, Miễn ST tăng 2%, duy trì đến khi kết thúc chiến đấu, cộng dồn tối đa 4 lần. Sau khi cộng dồn đủ, nhận thêm 30% Tốc Độ Đánh, Tốc Độ Hồi Năng Lượng, Tốc Độ Đánh của Đồng Hành và HP Tối Đa, duy trì đến khi kết thúc chiến đấu, đồng thời lập tức Hồi phục 30% HP Tối Đa (giá trị Hồi phục không bị ảnh hưởng bởi giảm hiệu lực PVP) (ngay sau khi bắt đầu chiến đấu sẽ cộng dồn 1 lần; cứ mỗi 1% Tốc Độ Di Chuyển vượt quá giá trị ban đầu, tốc độ cộng dồn tăng 2%).',
    },
    own: { stat: 'Tấn công toàn trận', value: '10%' },
    tier: { 'cung': 'S+', 'no': 'S', 'kiem': 'A', 'riu': 'A', 'thu-vuong': 'A', 'linh-ton': 'A', 'phap-su-do': 'A', 'phap-su-vang': 'A' },
  },
  {
    id: 'soi-ma-lua-chay',
    cat: 'thu-cuoi',
    name: 'Sói Ma Lửa Cháy',
    skill: {
      name: 'Thiên Lang Phần Tinh',
      desc: 'Sau khi bắt đầu trận đấu, tăng 10% Tấn Công và 16% Kháng Bạo Kích Cuối Cùng. Khi HP lần đầu giảm dưới 39%, tự thanh tẩy và miễn sát thương trong 1 giây, đưa HP bản thân về đúng 10% HP tối đa, đồng thời nhận khiên bằng 45% HP tối đa (giá trị khiên không chịu ảnh hưởng từ suy giảm PVP hoặc hiệu ứng phá khiên). Trong thời gian có khiên, giảm 100% hiệu quả Hồi phục HP của bản thân, bỏ qua hiệu ứng khống chế và tăng 10% giảm sát thương…',
    },
    own: { stat: 'HP toàn trận', value: '10%' },
    tier: { 'riu': 'S', 'no': 'S', 'thu-vuong': 'S', 'linh-ton': 'A', 'phap-su-do': 'A', 'phap-su-vang': 'A', 'kiem': 'B', 'cung': 'B' },
  },
  {
    id: 'the-gioi-vo-trung',
    cat: 'canh',
    name: 'Thế Giới Trong Vỏ Trứng',
    skill: {
      name: 'Vươn Tới Tự Do',
      desc: 'Nhận 16% Liên Kích và 16% Phản Kích. Mỗi khi bản thân Liên Kích trúng 6 lần, hồi 2% HP đã mất và tăng 1% tấn công cho bản thân đến hết trận, cộng dồn tối đa 20 lần. Mỗi khi bản thân Phản Kích trúng 3 lần, hồi 2% HP đã mất và tăng 2% phòng thủ cho bản thân đến hết trận, cộng dồn tối đa 20 lần.',
    },
    own: { stat: 'DEF toàn trận', value: '10%' },
    tier: { 'no': 'S+', 'riu': 'S+', 'kiem': 'S', 'cung': 'C', 'thu-vuong': 'C', 'linh-ton': 'C', 'phap-su-do': 'C', 'phap-su-vang': 'C' },
  },
];
