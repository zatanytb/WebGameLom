/* =====================================================================
   Đề xuất Phụ Ma theo hệ – SỬA TAY file này (không tự sinh).
   Mỗi hệ:
     sets : các cách ghép bộ; mỗi cách là 1 danh sách [tên bộ, số viên]
            ví dụ [ [['Tiếng Gầm Rực Lửa', 4], ['Trái Tim Cương Nghị', 2]],   ← cách 1
                    [['Tường Đồng Vách Sắt', 4], ['Tùy ý', 2]] ]              ← cách 2
            (tên bộ phải đúng như trong game thì mới hiện biểu tượng)
     mains: chỉ số chính cho vị trí IV (Sát thương), V (Giảm sát thương), VI (Đặc biệt), nhiều lựa chọn thì ghi nhiều mục
     subs : dòng phụ nên nhắm, xếp từ quan trọng nhất
     note : ghi chú ngắn
   Hệ nào để trống (sets rỗng) thì trang ghi "Chưa có đề xuất".
   ===================================================================== */
const PM_REC = [
  { id: 'kiem', name: 'Kiếm',
    sets: [[['Tường Đồng Vách Sắt', 4], ['Tùy ý', 2]]],
    mains: { 4: ['Sát thương đánh thường', 'Sát thương phản kích'], 5: ['Giảm ST tùy hệ'], 6: ['Kháng Bạo', 'Giảm ST kỹ năng'] },
    subs: ['Giảm sát thương (loại nào cũng được)', 'Sát thương đánh thường toàn trận', 'Sát thương phản kích toàn trận'],
    note: 'Hệ Kiếm chơi sát thương phản kích cuối game mới có dame, đầu game nên chơi sát thương đánh thường. Mỗi bộ đều nhắm đến mục tiêu khác nhau nên phải chú ý.' },

  { id: 'riu', name: 'Rìu',
    sets: [[['Tiếng Gầm Rực Lửa', 4], ['Trái Tim Cương Nghị', 2]], [['Tường Đồng Vách Sắt', 4], ['Tiếng Gầm Rực Lửa', 2]]],
    mains: { 4: ['Sát thương phản kích'], 5: ['Tùy ý'], 6: ['Sát thương bạo kích', 'Kháng Bạo', 'Giảm ST kỹ năng'] },
    subs: ['Sát thương phản kích toàn trận'],
    note: 'Bộ 4 Kháng bạo PVP với Rìu/Nỏ/Thú tốt hơn.' },

  { id: 'cung', name: 'Cung',
    sets: [[['Tường Đồng Vách Sắt', 4], ['Tùy ý', 2]]],
    mains: { 4: ['Sát thương đánh thường'], 5: ['Tùy ý'], 6: ['Kháng Bạo', 'Giảm ST kỹ năng'] },
    subs: ['Né', 'Bỏ Qua Né', 'Giảm sát thương', 'Sát thương đánh thường toàn trận'],
    note: 'Chơi cung khi lông vũ khoảng từ 40.000 trở lên.' },

  { id: 'no', name: 'Nỏ',
    sets: [[['Tiếng Gầm Rực Lửa', 4], ['Gió Bão Dữ Dội', 2]]],
    mains: { 4: ['Sát thương liên kích'], 5: ['Tùy ý'], 6: ['Sát thương bạo kích', 'Kháng Bạo', 'Giảm ST kỹ năng'] },
    subs: ['Sát thương liên kích toàn trận'],
    note: 'Cần có 1 bộ cho nỏ để PVE.' },

  { id: 'thu-vuong', name: 'Thú Vương',
    sets: [[['Cùng Chung Mối Thù', 4], ['Tường Đồng Vách Sắt', 2]]],
    mains: { 4: ['Sát thương đồng hành'], 5: ['Tùy ý'], 6: ['Kháng Bạo', 'Giảm ST kỹ năng'] },
    subs: ['Sát thương bạo kích đồng hành'],
    note: 'Không cần đập dòng phụ "ST Đồng Hành" vì nó cộng ít.' },

  { id: 'linh-ton', name: 'Linh Tôn',
    sets: [[['Cùng Chung Mối Thù', 4], ['Tường Đồng Vách Sắt', 2]], [['Tường Đồng Vách Sắt', 4], ['Tùy ý', 2]]],
    mains: { 4: ['Sát thương đồng hành', 'Sát thương đánh thường'], 5: ['Tùy ý'], 6: ['Kháng Bạo', 'Giảm ST kỹ năng'] },
    subs: ['Sát thương bạo kích đồng hành', 'Né', 'Bỏ qua né', 'Giảm sát thương'],
    note: 'Linh Tôn có nhiều lối chơi: chơi thuần thì giống Thú Vương, chơi tank thì giống Cung.' },

  { id: 'phap-su-do', name: 'Pháp Sư Đỏ',
    sets: [[['Nộ Nguyên Tố', 4], ['Tường Đồng Vách Sắt', 2]]],
    mains: { 4: ['Sát thương kỹ năng'], 5: ['Tùy ý'], 6: ['Kháng Bạo', 'Giảm ST kỹ năng'] },
    subs: ['Sát thương bạo kích kỹ năng'],
    note: '' },

  { id: 'phap-su-vang', name: 'Pháp Sư Vàng',
    sets: [[['Nộ Nguyên Tố', 4], ['Tường Đồng Vách Sắt', 2]], [['Tường Đồng Vách Sắt', 4], ['Tùy ý', 2]]],
    mains: { 4: ['Sát thương kỹ năng', 'Sát thương đánh thường'], 5: ['Tùy ý'], 6: ['Kháng Bạo', 'Giảm ST kỹ năng'] },
    subs: ['Sát thương bạo kích kỹ năng'],
    note: 'Muốn chơi kiểu tank thì nâng như hệ Kiếm.' },
];
