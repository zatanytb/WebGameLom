/* =====================================================================
   MÁY NẤM – DỮ LIỆU
   ---------------------------------------------------------------------
   1. MN_CONFIG  : ngày bắt đầu tuần 1 (để tô sáng tuần hiện tại), tên chu kỳ…
   2. MN_ITEMS   : thông tin từng vật phẩm (tên, độ hiếm, kỹ năng, hiệu ứng sở hữu…)
   3. MN_SCHEDULE: vật phẩm của từng tuần

   ICON: `icon` = ảnh icon nét (img/icons/<id>.png). Nếu thiếu `icon`, web cắt tạm từ ảnh lịch
   (img/sprite-tam.webp) theo toạ độ `sprite`.
   ===================================================================== */

const MN_CONFIG = {
  // Ngày bắt đầu TUẦN 1 (yyyy-mm-dd). Để null thì không tô sáng tuần hiện tại.
  startDate: null,
  cycleTitle: 'Chu kỳ 12 tuần',
};

// rarity: 'red' (khung đỏ) | 'pink' (khung hồng)
// sprite: [x, y] góc trên-trái của icon trong img/sprite-tam.webp (ô 46×46)
// Các mục name: null = chưa có tên/thông tin → hiện "Đang cập nhật"
// scene    : ảnh lớn (khung cảnh trong game) ở đầu bảng thông tin – img/<id>.jpg
// skillIcon: icon kỹ năng – img/<id>-skill.png
const MN_ITEMS = {
  'bua': {
    name: 'Búa Hỗn Nguyên Võ Thánh', rarity: 'pink', sprite: [41, 56], icon: 'img/icons/bua.png', type: 'Thần khí',
    scene: 'img/bua.jpg', skillIcon: 'img/bua-skill.png',
    skill: { name: 'Cơn Giận Sấm Sét', desc: 'Đánh thường và liên kích gây thêm 30% ST phạm vi' },
    own: [{ stat: 'ST đánh thường toàn trận', from: '0%', to: '10%' }],
  },
  'ho': {
    name: 'Bạch Hổ', rarity: 'red', sprite: [41, 124], icon: 'img/icons/ho.png', type: 'Thú cưỡi',
    scene: 'img/ho.jpg', skillIcon: 'img/ho-skill.png',
    skill: { name: 'Bạch Hổ', desc: 'Tăng 15% sát thương phải chịu của mục tiêu có % HP thấp hơn bản thân, mục tiêu có % HP cao hơn bản thân thì tấn công giảm 10%' },
    own: [{ stat: 'ST đánh thường toàn trận', from: '0%', to: '10%' }],
  },
  'rua': {
    name: 'Thanh Ngưu', rarity: 'red', sprite: [41, 260], icon: 'img/icons/rua.png', type: 'Thú cưỡi',
    scene: 'img/rua.jpg', skillIcon: 'img/rua-skill.png',
    skill: { name: 'Thanh Ngưu', desc: 'Tăng 10% giảm ST, thời gian bị khống chế rút ngắn 30%' },
    own: [{ stat: 'ST bạo kích đồng hành', from: '0%', to: '25%' }],
  },
  'rong': {
    name: 'Nữ Vương Xanh', rarity: 'red', sprite: [41, 396], icon: 'img/icons/rong.png', type: 'Thú cưỡi',
    scene: 'img/rong.jpg', skillIcon: 'img/rong-skill.png',
    skill: { name: 'Nữ Vương Xanh', desc: 'Khi bản thân gây sát thương sẽ gây thêm cho tối đa 5 mục tiêu xung quanh (bao gồm mục tiêu chính) ST một phần bằng 10% ST ban đầu' },
    own: [{ stat: 'Buff ST bạo kích', from: '0%', to: '40%' }],
  },
  'ech': {
    name: 'Ếch Xanh Tròn', rarity: 'red', sprite: [41, 532], icon: 'img/icons/ech.png', type: 'Thú cưỡi',
    scene: 'img/ech.jpg', skillIcon: 'img/ech-skill.png',
    skill: { name: 'Ếch Xanh Tròn', desc: 'Cứ 10s tiêu diệt 1 mục tiêu địch, đồng thời trong 5s tăng 15% tấn công (Nếu mục tiêu là Boss hoặc người chơi thì sẽ làm choáng mục tiêu 1s)' },
    own: [{ stat: 'Buff Kháng Bạo', from: '0%', to: '40%' }],
  },
  'buom': {
    name: 'Bướm Cánh Tím', rarity: 'pink', sprite: [41, 668], icon: 'img/icons/buom.png', type: 'Thú cưỡi',
    scene: 'img/buom.jpg', skillIcon: 'img/buom-skill.png',
    skill: { name: 'Bướm Cánh Tím', desc: 'Sau khi chiến đấu bắt đầu lập tức gây ra 5000% sát thương phạm vi, và đánh bay mục tiêu trong phạm vi 0.5 giây, cứ 11 giây thi triển một lần' },
    own: [{ stat: 'HP toàn trận', from: '0%', to: '10%' }],
  },
  'ca-tim': {
    name: 'Diều Giấy Du Ngư', rarity: 'pink', sprite: [41, 940], icon: 'img/icons/ca-tim.png', type: 'Thú cưỡi',
    scene: 'img/ca-tim.jpg', skillIcon: 'img/ca-tim-skill.png',
    skill: { name: 'Diều Giấy Du Ngư', desc: 'Cứ kích hoạt 3 lần liên kích, sẽ gây thêm cho mục tiêu 500% ST phạm vi' },
    own: [{ stat: 'Tấn công toàn trận', from: '0%', to: '10%' }],
  },
  'xe': {
    name: 'Mô Tô Tự Động', rarity: 'pink', sprite: [41, 1076], icon: 'img/icons/xe.png', type: 'Thú cưỡi',
    scene: 'img/xe.jpg', skillIcon: 'img/xe-skill.png',
    skill: { name: 'Thời Khắc Điên Cuồng', desc: 'Cứ kích hoạt 1 lần phản kích sẽ tăng 10% ST phản kích toàn trận, duy trì 3s (Giới hạn 30%), kích hoạt phản kích trong thời gian duy trì sẽ làm mới thời gian hiệu quả' },
    own: [{ stat: 'HP toàn trận', from: '0%', to: '10%' }],
  },
  'liem': {
    name: 'Trăng Lưỡi Liềm', rarity: 'pink', sprite: [655, 124], icon: 'img/icons/liem.png', type: 'Thú cưỡi',
    scene: 'img/liem.jpg', skillIcon: 'img/liem-skill.png',
    skill: { name: 'Tiên Nhân Thượng Đỉnh', desc: 'Khi chịu ST chí mạng, Miễn Tử 3 giây, sau khi trạng thái Miễn Tử kết thúc lập tức hồi phục 10% HP tối đa' },
    own: [{ stat: 'HP toàn trận', from: '0%', to: '10%' }],
  },
  'phi-thuyen': {
    name: 'Phi Hành Khí Tinh Vân', rarity: 'pink', sprite: [655, 260], icon: 'img/icons/phi-thuyen.png', type: 'Thú cưỡi',
    scene: 'img/phi-thuyen.jpg', skillIcon: 'img/phi-thuyen-skill.png',
    skill: { name: 'Hộ Vệ Ngân Hà', desc: 'Sau khi bắt đầu chiến đấu, cứ cách 11s sẽ nhận Khiên bằng 10% HP tối đa, duy trì 8s, thời gian duy trì Khiên nhận 6% Giảm ST. Sau khi Khiên biến mất, làm sạch và tăng thêm 3% Giảm ST và 3% ATK, duy trì đến khi kết thúc chiến đấu, tối đa cộng dồn 3 lần (sau khi bắt đầu chiến đấu thi triển ngay 1 lần)' },
    own: [{ stat: 'DEF toàn trận', from: '0%', to: '10%' }],
  },
  'cao': {
    name: 'Tư Duyên', rarity: 'pink', sprite: [655, 396], icon: 'img/icons/cao.png', type: 'Thú cưỡi',
    scene: 'img/cao.jpg', skillIcon: 'img/cao-skill.png',
    skill: { name: 'Duyên Kiếp', desc: 'Cứ cách 11 giây, bắn 3 Cáo Lửa tấn công kẻ địch ngẫu nhiên (cùng 1 mục tiêu có thể bị đánh trúng nhiều lần), khiến mục tiêu bị đánh trúng chịu ST bằng 6% HP hiện tại (bỏ qua Miễn ST), đồng thời khiến tất cả hiệu quả Hồi HP của mục tiêu giảm 32%, duy trì 5 giây (sau khi bắt đầu chiến đấu thi triển ngay 1 lần)' },
    own: [{ stat: 'DEF toàn trận', from: '0%', to: '10%' }],
  },
  'ky-lan': {
    name: 'Đồng Hành Cùng Thơ', rarity: 'pink', sprite: [41, 804], icon: 'img/icons/ky-lan.png', type: 'Thú cưỡi',
    scene: 'img/ky-lan.jpg', skillIcon: 'img/ky-lan-skill.png',
    skill: { name: 'Đồng Hành Cùng Thơ', desc: 'Cứ thi triển kỹ năng 6 lần, sẽ hồi đầy năng lượng cho 1 kỹ năng' },
    own: [{ stat: 'Tấn công toàn trận', from: '0%', to: '10%' }],
  },
  'chim-xanh': {
    name: 'Vũ Dung Nguyệt Yên', rarity: 'red', sprite: [41, 464], icon: 'img/icons/chim-xanh.png', type: 'Đeo Lưng',
    scene: 'img/chim-xanh.jpg', skillIcon: 'img/chim-xanh-skill.png',
    skill: { name: 'Vũ Dung Nguyệt Yên', desc: 'Sau khi bắt đầu chiến đấu, mỗi lần thi triển kỹ năng chủ động sẽ tăng 1.5% ST kỹ năng, tối đa cộng dồn 10 lần' },
    own: [{ stat: 'HP toàn trận', from: '0%', to: '10%' }],
  },
  'quat': {
    name: 'Sắc Thanh Sơn', rarity: 'red', sprite: [95, 328], icon: 'img/icons/quat.png', type: 'Đeo Lưng',
    scene: 'img/quat.jpg', skillIcon: 'img/quat-skill.png',
    skill: { name: 'Sắc Thanh Sơn', desc: 'Sau khi bắt đầu chiến đấu, mỗi lần liên kích sẽ tăng 0.5% ST liên kích, tối đa cộng dồn 60 lần' },
    own: [{ stat: 'HP toàn trận', from: '0%', to: '10%' }],
  },
  'hoa-vang': {
    name: 'Kiếm Hồn Lăng Phong', rarity: 'red', sprite: [41, 328], icon: 'img/icons/hoa-vang.png', type: 'Đeo Lưng',
    scene: 'img/hoa-vang.jpg', skillIcon: 'img/hoa-vang-skill.png',
    skill: { name: 'Kiếm Hồn Lăng Phong', desc: 'Sau khi bắt đầu chiến đấu, mỗi lần phản kích sẽ tăng 0.5% ST phản kích, tối đa cộng dồn 60 lần' },
    own: [{ stat: 'HP toàn trận', from: '0%', to: '10%' }],
  },
  'canh': {
    name: 'Xương Thú Dật Phong', rarity: 'red', sprite: [95, 464], icon: 'img/icons/canh.png', type: 'Đeo Lưng',
    scene: 'img/canh.jpg', skillIcon: 'img/canh-skill.png',
    skill: { name: 'Xương Thú Dật Phong', desc: 'Sau khi bắt đầu chiến đấu, khiến tất cả đồng hành của bản thân mỗi lần đánh thường sẽ tăng 1.5% hệ số ST đồng hành của bản thân, tối đa cộng dồn 10 lần, mỗi đồng hành được tính độc lập.' },
    own: [{ stat: 'DEF toàn trận', from: '0%', to: '10%' }],
  },
  'qua-cau': {
    name: 'Pháp Hoàn Cầu Vồng', rarity: 'red', sprite: [149, 464], icon: 'img/icons/qua-cau.png', type: 'Đeo Lưng',
    scene: 'img/qua-cau.jpg', skillIcon: 'img/qua-cau-skill.png',
    skill: { name: 'Lưu Quang Rực Rỡ', desc: 'Nhận 10% tỷ lệ Bạo Kích Kỹ Năng. Sau khi bắt đầu chiến đấu, cứ cách 4 giây khiến lần tiếp theo kích hoạt Bạo Kích Kỹ Năng thời gian CD của tất cả kỹ năng chủ động giảm 1 giây, và tăng thêm 4% ST Bạo Kích Kỹ Năng cuối cùng, duy trì đến khi chiến đấu kết thúc, tối đa cộng dồn 5 lần.' },
    own: [{ stat: 'Tấn công toàn trận', from: '0%', to: '10%' }],
  },
  'vong-hoa': {
    name: 'Khoá Cốt Long', rarity: 'red', sprite: [203, 464], icon: 'img/icons/vong-hoa.png', type: 'Đeo Lưng',
    scene: 'img/vong-hoa.jpg', skillIcon: 'img/vong-hoa-skill.png',
    skill: { name: 'Long Nhãn Khốn Cảnh', desc: 'Sau khi bắt đầu chiến đấu, cứ cách 11 giây gây 2000% ST Kỹ Năng, 800% ST Liên Kích hiện tại và 800% ST Phản Kích hiện tại, và khiến ST Kỹ Năng, ST Liên Kích và ST Phản Kích mục tiêu phải chịu tăng 4%, tối đa cộng dồn 3 lần (sau khi trận chiến bắt đầu, thi triển ngay 1 lần)' },
    own: [{ stat: 'DEF toàn trận', from: '0%', to: '10%' }],
  },
  'mat-trang': {
    name: 'Ánh Trăng Rực Rỡ', rarity: 'red', sprite: [203, 328], icon: 'img/icons/mat-trang.png', type: 'Đeo Lưng',
    scene: 'img/mat-trang.jpg', skillIcon: 'img/mat-trang-skill.png',
    skill: { name: 'Trăng Tròn Trăng Khuyết', desc: 'Từ 0 đến 15 giây, mỗi giây tăng 3% tất cả hiệu quả hồi phục HP, 1% ATK, 2% DEF. Từ 15 đến 30 giây, mỗi giây giảm 3% tất cả hiệu quả hồi phục HP, 1% ATK, 2% DEF. Mỗi 30 giây lặp lại một lần.' },
    own: [{ stat: 'HP toàn trận', from: '0%', to: '10%' }],
  },
  'ca-xanh': {
    name: 'Hổ Giam Cầm Tức Giận', rarity: 'red', sprite: [149, 328], icon: 'img/icons/ca-xanh.png', type: 'Đeo Lưng',
    scene: 'img/ca-xanh.jpg', skillIcon: 'img/ca-xanh-skill.png',
    skill: { name: 'Thần Thú Giáng Uy', desc: 'Cứ mất 5% HP, có 40% tỷ lệ gây cho mục tiêu trong phạm vi 400% ST Kỹ Năng, 160% ST Liên Kích hiện tại, 160% ST Phản Kích hiện tại và ST bằng 1% HP tối đa của mục tiêu. Cứ mất 10% HP, có 60% tỷ lệ gây cho mục tiêu trong phạm vi 600% ST Kỹ Năng, 240% ST Liên Kích hiện tại, 240% ST Phản Kích hiện tại và ST bằng 1% HP tối đa của mục tiêu. Cứ mất 20% HP, có 100% tỷ lệ gây cho mục tiêu trong phạm vi 1000% ST Kỹ Năng, 400% ST Liên Kích hiện tại, 400% ST Phản Kích hiện tại và ST bằng 2% HP tối đa của mục tiêu' },
    own: [{ stat: 'DEF toàn trận', from: '0%', to: '10%' }],
  },
  // Vật phẩm tự chọn: không có ảnh khung cảnh → web tự vẽ bảng, liệt kê các lựa chọn
  'ii': {
    name: 'Võ Hồn Đỏ Tự Chọn 2', rarity: 'red', sprite: [41, 192], icon: 'img/ii.png',
    type: 'Võ Hồn', chip: 'Vật phẩm tự chọn', stars: 0,
    desc: 'Mở ra để tự chọn 1 Võ Hồn đỏ trong 8 loại dưới đây.',
    choices: ['ST bạo kích đồng hành', 'ST kỹ năng', 'ST đồng hành', 'Trị Liệu', 'ST BOSS', 'Hồi HP', 'ST bạo kích kỹ năng', 'Giảm ST BOSS'],
  },
};

// Nhóm vật phẩm hay xuất hiện cùng nhau
const SET_A = ['hoa-vang', 'quat', 'ca-xanh', 'mat-trang', 'ii'];
const SET_B = ['chim-xanh', 'canh', 'qua-cau', 'vong-hoa', 'ii'];
const SET_C = ['bua', 'rua', 'ho', 'liem'];
const SET_D = ['rong', 'ech', 'buom', 'phi-thuyen'];
const SET_E = ['ky-lan', 'ca-tim', 'xe', 'cao'];

const MN_SCHEDULE = {
  // Tuần 1 → 16 (chỉ diễn ra 1 lần)
  intro: [
    ['bua'], ['ho'], ['ii'], ['rua'], SET_A, ['rong'], SET_B, ['ech'],
    SET_A, ['buom'], SET_B, ['ky-lan'], SET_A, ['ca-tim'], SET_B, ['xe'],
  ],
  // Tuần 17 trở đi: lặp lại chu kỳ 12 tuần
  cycle: [
    SET_A, SET_C, SET_B, SET_D, SET_A, SET_E,
    SET_B, SET_C, SET_A, SET_D, SET_B, SET_E,
  ],
};
