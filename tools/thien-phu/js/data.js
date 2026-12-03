/* ================== DỮ LIỆU ================== */
const LS = 'thienphu_calc_v5';
// mỗi icon có id gradient riêng (gradient nằm trong phần tử bị ẩn sẽ không hiển thị ở icon khác)
let xuId=0;
const XU_ICON = (s=18)=>{ const n=++xuId; return `<svg class="xu" viewBox="0 0 40 40" width="${s}" height="${s}" aria-hidden="true">
  <defs><radialGradient id="xuG${n}" cx="40%" cy="35%"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#f2c23a"/><stop offset="1" stop-color="#b9780f"/></radialGradient>
  <radialGradient id="xuB${n}" cx="40%" cy="35%"><stop offset="0" stop-color="#bff0ff"/><stop offset="1" stop-color="#2a7fd4"/></radialGradient></defs>
  <path d="M24 3 C36 4 39 14 37 22 C33 14 28 10 22 9 Z" fill="#f4f7ff" stroke="#9fb0cc" stroke-width="1"/>
  <circle cx="19" cy="22" r="15" fill="url(#xuG${n})" stroke="#8a5a08" stroke-width="1.5"/>
  <circle cx="19" cy="22" r="10.5" fill="none" stroke="#fff3b8" stroke-width="1.5" stroke-dasharray="2 2.5"/>
  <circle cx="19" cy="22" r="6" fill="url(#xuB${n})" stroke="#fff" stroke-width="1.5"/></svg>`; };

const TABS = [
  {name:'Cuồng Chiến', icon:'⚔'}, {name:'Thuật bắn cung', icon:'➶'},
  {name:'Phép thuật', icon:'✺'},  {name:'Ngự Thú', icon:'❦'},
];
// 3 nhánh lớn: trái (vàng, bắt đầu HP) · trên (đỏ, DEF) · phải (xanh, ATK)
const BRANCH_NAMES  = ['Nhánh Vàng','Nhánh Đỏ','Nhánh Xanh'];
const BRANCH_COLORS = [['#ffd35a','#e08a0c'],['#ff9a7a','#d8322a'],['#8ee6ff','#1d8fd0']];
const ANGLES = [180, -90, 0];
const UNLOCK_LV = 10;   // ô trước phải đạt Lv.10 (hoặc tối đa nếu ô đó ít hơn 10 cấp) mới mở ô sau

const STAT_COST = [2,3,4,4,5,5,6,6,7,9,14,20,26,32,40,48,56,65,76,100,
  115,130,145,160,175,190,205,220,235,250,265,280,295,310,325,340,355,370,385,400];
const T20_COST = [18,22,27,31,36,40,49,59,68,72,81,90,99,108,122,135,149,171,189,216];
// Các nhóm dùng chung một bảng Xu
const COST_GROUPS = {
  stat:{label:'Cường hóa HP / DEF / ATK (40 cấp)', cost:STAT_COST},
  t20: {label:'Các ô 20 cấp (Hồi phục, Kháng Bạo Kích, Trị liệu, ST phản kích, 4 ô Giảm ST)', cost:T20_COST},
  t10: {label:'Các ô 10 cấp (Bỏ qua liên kích, Bỏ Qua Né, Né, Đánh thường giảm ST)', cost:[153,193,233,277,313,357,430,550,667,787]},
  fly: {label:'Điểm cuối nhánh (Bay lên, Hồi phục, Cuồng Bạo, Trị liệu, Choáng, Đánh bay) – 1 cấp', cost:[1584]},
};
// Mỗi loại ô: tên, cấp tối đa, bảng Xu, các hiệu ứng (mỗi cấp cộng thêm "per")
const TYPES = {
  HP:      {name:'Cường hóa HP',   icon:'plus',     max:40, grp:'stat', fx:[{stat:'HP cơ bản', per:600, unit:'%'}]},
  DEF:     {name:'Cường hóa DEF',  icon:'shield',   max:40, grp:'stat', fx:[{stat:'DEF cơ bản',per:600, unit:'%'}]},
  ATK:     {name:'Cường hóa ATK',  icon:'sword',    max:40, grp:'stat', fx:[{stat:'ATK cơ bản',per:600, unit:'%'}]},
  REGEN:   {name:'Hồi phục',       icon:'regen',    max:20, grp:'t20',  fx:[{stat:'Hồi phục', per:0.01, unit:'%'}]},
  ANTICRIT:{name:'Kháng Bạo Kích', icon:'anticrit', max:20, grp:'t20',  fx:[{stat:'Buff Kháng Bạo Kích', per:10, unit:'%'}]},
  THERAPY: {name:'Trị liệu',       icon:'therapy',  max:20, grp:'t20',
            // tăng xen kẽ: cấp lẻ (1,3,5…) tăng tỷ lệ, cấp chẵn (2,4,6…) tăng lượng
            fx:[{stat:'Lượng Trị Liệu', per:0.01, unit:'%', on:'even'},{stat:'tỷ lệ Trị Liệu', per:1, unit:'%', on:'odd'}]},
  COUNTER: {name:'ST phản kích',   icon:'counter',  max:20, grp:'t20',  fx:[{stat:'ST phản kích', per:25, unit:'%'}]},
  // Nhánh đỏ: 4 ô giảm sát thương (20 cấp, cùng bảng Xu với ô 20 cấp nhánh vàng)
  DR_COUNTER:{name:'Cường hoá phản kích giảm ST', icon:'dmgred', max:20, grp:'t20', fx:[{stat:'Giảm ST phản kích', per:0.5, unit:'%'}]},
  DR_PARTNER:{name:'Giảm ST Đồng Hành',          icon:'dmgred', max:20, grp:'t20', fx:[{stat:'Giảm ST Đồng Hành', per:0.5, unit:'%'}]},
  DR_SKILL:  {name:'Giảm ST Kỹ Năng',            icon:'dmgred', max:20, grp:'t20', fx:[{stat:'Giảm ST Kỹ Năng', per:0.5, unit:'%'}]},
  DR_COMBO:  {name:'Giảm ST Liên Kích',          icon:'dmgred', max:20, grp:'t20', fx:[{stat:'Giảm ST Liên Kích', per:0.5, unit:'%'}]},
  // Nhánh đỏ: 2 ô 10 cấp + điểm cuối (giá & điều kiện giống vị trí tương ứng ở nhánh vàng)
  DODGE:   {name:'Né', icon:'ghost', max:10, grp:'t10', fx:[{stat:'Né', per:2, unit:'%'}]},
  NA_DR:   {name:'Cường hoá đánh thường giảm ST', icon:'dmgred', max:10, grp:'t10', fx:[{stat:'Đánh thường giảm ST', per:1, unit:'%'}]},
  RED_END: {name:'Hồi phục', icon:'wingsword', max:1, grp:'fly', req:5, fx:[{stat:'Hồi phục', per:0.3, unit:'%'}]},
  // Nhánh xanh ("tpl": câu hiển thị, {v} = giá trị theo cấp)
  CNT_HEAL:{name:'Phản kích hồi phục', icon:'regen', max:20, grp:'t20', small:true,
            fx:[{tpl:'Cứ kích hoạt phản kích 5 lần, hồi phục {v}% HP tối đa', per:0.05}]},
  CNT_DMG: {name:'ST phản kích',   icon:'counter', max:20, grp:'t20', fx:[{stat:'ST phản kích', per:25, unit:'%'}]},
  NA_DMG:  {name:'ST đánh thường', icon:'counter', max:20, grp:'t20', fx:[{stat:'ST đánh thường', per:25, unit:'%'}]},
  CRIT_DMG:{name:'ST Bạo Kích',    icon:'sword',   max:20, grp:'t20', fx:[{tpl:'Buff ST Bạo Kích+{v}%', per:15}]},
  BLUE_END:{name:'Cuồng Bạo', icon:'fly', max:1, grp:'fly', req:5,
            fx:[{tpl:'Khi HP dưới 20%, tăng {v}% tấn công, {v}% tốc đánh, {v}% ST bạo kích cơ bản', per:10}]},
  // Điểm cuối nhánh đỏ của 3 tab còn lại
  RED_END_BOW:  {name:'Trị liệu', icon:'bowheal', max:1, grp:'fly', req:5, fx:[{stat:'Lượng trị liệu', per:0.2, unit:'%'}]},
  RED_END_MAGIC:{name:'Choáng',   icon:'stun',    max:1, grp:'fly', req:5, fx:[{stat:'Choáng', per:15, unit:'%'}]},
  RED_END_BEAST:{name:'Đánh bay', icon:'fist',    max:1, grp:'fly', req:5, fx:[{stat:'Đánh Bay', per:4, unit:'%'}]},
  // Thuật bắn cung – nhánh vàng
  DODGE20:  {name:'Né', icon:'ghost', max:20, grp:'t20', fx:[{stat:'Né', per:1, unit:'%'}]},
  CHAIN_DMG:{name:'ST liên kích', icon:'counter', max:20, grp:'t20', fx:[{stat:'ST liên kích', per:25, unit:'%'}]},
  SKIPSTUN: {name:'Bỏ qua choáng', icon:'mush', max:10, grp:'t10', fx:[{stat:'Bỏ qua choáng', per:1.5, unit:'%'}]},
  BOW_GOLD_END:{name:'Chuẩn Bị Sẵn Sàng', icon:'boomerang', max:1, grp:'fly', req:5, small:true,
            fx:[{tpl:'Cứ 3 giây ST Bạo Kích tăng thêm {v}% (tối đa {w}%)', vals:{v:5, w:25}}]},
  // Thuật bắn cung – nhánh xanh
  CHAIN_HEAL:{name:'Liên Kích Trị Liệu', icon:'regen', max:20, grp:'t20', small:true,
            fx:[{tpl:'Cứ kích hoạt 5 lần Liên Kích, hồi phục {v}% HP tối đa', per:0.05}]},
  SKIPKNOCK20:{name:'Bỏ qua đánh bay', icon:'mush', max:20, grp:'t20', fx:[{tpl:'Bỏ Qua Đánh Bay+{v}%', per:0.1}]},
  ATKSPD:   {name:'Tốc đánh', icon:'atkspd', max:20, grp:'t20', fx:[{tpl:'Tốc Đánh cơ bản+{v}', per:0.01}]},
  BOW_BLUE_END:{name:'Bắn Đạn Liên Tục', icon:'volley', max:1, grp:'fly', req:5,
            fx:[{tpl:'Cứ 2 giây ST liên kích tăng thêm {v}% (tối đa {w}%)', vals:{v:5, w:50}}]},
  // Phép thuật – nhánh vàng
  SKILLCRIT:{name:'ST bạo kích kỹ năng', icon:'sword', max:20, grp:'t20', fx:[{stat:'ST bạo kích kỹ năng', per:4, unit:'%'}]},
  GRIEVOUS: {name:'Trọng Thương', icon:'counter', max:20, grp:'t20', small:true,
            fx:[{tpl:'Khiến hồi phục thuộc tính và lượng trị liệu của tất cả kẻ địch giảm {v}%', per:0.5}]},
  SKILL_DMG:{name:'ST kỹ năng', icon:'counter', max:20, grp:'t20', fx:[{stat:'ST kỹ năng', per:10, unit:'%'}]},
  SKIPCOUNTER:{name:'Bỏ qua phản kích', icon:'mush', max:10, grp:'t10', fx:[{stat:'Bỏ qua phản kích', per:2, unit:'%'}]},
  MAGIC_GOLD_END:{name:'Nén Thời Gian', icon:'timecomp', max:1, grp:'fly', req:5,
            fx:[{tpl:'Cứ thi triển kỹ năng 1 lần, tấn công tăng {v}% (tối đa {w}%)', vals:{v:2, w:30}}]},
  // Phép thuật – nhánh xanh
  SKILL_HEAL:{name:'Hồi Phục Kỹ Năng', icon:'skillheal', max:20, grp:'t20',
            fx:[{tpl:'Mỗi lần thi triển kỹ năng, hồi phục {v}% HP tối đa', per:0.04}]},
  ENERGY:   {name:'Hồi phục năng lượng', icon:'energy', max:20, grp:'t20', small:true,
            fx:[{tpl:'Tốc độ hồi năng lượng cơ bản của kỹ năng chủ động tăng {v}%', per:0.5}]},
  MAGIC_BLUE_END:{name:'Bạo Phát Vô Tận', icon:'meteor', max:1, grp:'fly', req:5,
            fx:[{tpl:'Khi HP lần đầu dưới 20%, tốc độ hồi phục năng lượng kỹ năng tăng nhanh 100%, duy trì 5 giây', vals:{}}]},
  // Ngự Thú – nhánh vàng
  PET_CRIT: {name:'ST bạo kích đồng hành', icon:'sword', max:20, grp:'t20', fx:[{stat:'ST Bạo Kích Đồng Hành', per:15, unit:'%'}]},
  PET_DMG:  {name:'Cường hoá ST đồng hành', icon:'counter', max:20, grp:'t20', fx:[{stat:'ST đồng hành', per:10, unit:'%'}]},
  PET_SKIPDODGE:{name:'Bỏ Qua Né Đồng Hành', icon:'mush', max:10, grp:'t10', fx:[{stat:'Bỏ Qua Né Đồng Hành', per:2, unit:'%'}]},
  BEAST_GOLD_END:{name:'Xích Diệm Chiến Hồn', icon:'flame', max:1, grp:'fly', req:5,
            fx:[{tpl:'Cứ cách 2 giây ST Đồng Hành tăng thêm {v}% (giới hạn {w}%)', vals:{v:3, w:30}}]},
  // Ngự Thú – nhánh xanh
  PET_HEAL: {name:'Trị Liệu Đồng Hành', icon:'skillheal', max:20, grp:'t20', small:true,
            fx:[{tpl:'Đồng hành cứ Đánh Thường 8 lần sẽ giúp nhân vật hồi phục {v}% HP tối đa', per:0.02}]},
  PET_ATKSPD:{name:'Tốc Đánh Đồng Hành', icon:'atkspd', max:20, grp:'t20',
            fx:[{tpl:'Tốc Đánh Đồng Hành cơ bản+{v}', per:0.005}]},
  BEAST_BLUE_END:{name:'Liên Kích Hợp Lực', icon:'mask', max:1, grp:'fly', req:5,
            fx:[{tpl:'Tỷ lệ Liên Kích Đồng Hành+{v}%', vals:{v:25}}]},
  SKIPCOMBO:{name:'Bỏ qua liên kích', icon:'mush',  max:10, grp:'t10',  fx:[{stat:'Bỏ qua liên kích', per:2, unit:'%'}]},
  SKIPDODGE:{name:'Bỏ Qua Né',        icon:'mush',  max:10, grp:'t10',  fx:[{stat:'Bỏ Qua Né', per:2, unit:'%'}]},
  // req = cấp mà mỗi ô liên kết phía trước phải đạt (mặc định 10)
  FLY:     {name:'Bay lên', icon:'fly', max:1, grp:'fly', req:5, sep:'; ', small:true,
            fx:[{stat:'15s sau khi chiến đấu, [Tốc đánh]', per:15, unit:'%'},
                {stat:'30s sau khi chiến đấu, [Tỷ lệ bạo kích]', per:20, unit:'%'},
                {stat:'45s sau khi chiến đấu, [Tấn công]', per:20, unit:'%'}]},
};

/* Khuôn 1 nhánh (liên kết giữa các ô):
     0 gốc ─┬─ 1 ─┬─ 3 ─┐
            │     └─ 4 ─┴─ 7 ─┐
            └─ 2 ─┬─ 5 ─┐     ├─ 9 (ô lớn)
                  └─ 6 ─┴─ 8 ─┘
   Vị trí vẽ từng ô nằm trong LAYOUT (đo theo ảnh trong game).                    */
const TPL = {
  nodes:[
    {max:40,size:'xl'},
    {max:40},{max:40},
    {max:20},{max:20},{max:20},{max:20},
    {max:10},{max:10},
    {max:1,size:'lg'},
  ],
  edges:[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6],[3,7],[4,7],[5,8],[6,8],[7,9],[8,9]]
};
// Loại của từng ô theo nhánh (null = chưa có số liệu)
// Nhánh vàng (trái): x dương = phía trên màn hình. 1 = DEF (dưới) → 3 ST phản kích, 4 Trị liệu → 7 Bỏ Qua Né;
//                   2 = ATK (trên) → 5 Kháng Bạo Kích, 6 Hồi phục → 8 Bỏ qua liên kích; 7 + 8 → 9 Bay lên
const NODE_TYPES = [
  ['HP', 'DEF','ATK','COUNTER','THERAPY','ANTICRIT','REGEN', 'SKIPDODGE','SKIPCOMBO','FLY'],
  // Nhánh đỏ (trên): x âm = trái. 1 = ATK → 3 Phản kích (ngoài cùng trái), 4 Đồng Hành; 2 = HP → 5 Kỹ Năng, 6 Liên Kích (ngoài cùng phải)
  //   3 + 4 → 7 Né (trái) · 5 + 6 → 8 Đánh thường giảm ST (phải) · 7 + 8 → 9 Hồi phục
  ['DEF','ATK','HP','DR_COUNTER','DR_PARTNER','DR_SKILL','DR_COMBO', 'DODGE','NA_DR','RED_END'],
  // Nhánh xanh (phải): x âm = phía trên. 1 = DEF (trên) → 3 Phản kích hồi phục (ngoài), 4 ST đánh thường;
  //   2 = HP (dưới) → 5 ST phản kích, 6 ST Bạo Kích · 3 + 4 → 7 Bỏ qua liên kích (trên) · 5 + 6 → 8 Bỏ Qua Né (dưới) · 7 + 8 → 9 Cuồng Bạo
  ['ATK','DEF','HP','CNT_HEAL','NA_DMG','CNT_DMG','CRIT_DMG', 'SKIPCOMBO','SKIPDODGE','BLUE_END'],
];
// Ô khác biệt theo tab: TAB_TYPES[tab][nhánh][ô] (ô không ghi thì dùng NODE_TYPES như Cuồng Chiến)
// Nhánh đỏ của 4 tab giống hệt nhau, chỉ khác điểm cuối (ô 9).
const TAB_TYPES = {
  // Ô 10 cấp ở hình thoi dưới của nhánh vàng và nhánh xanh luôn là "Bỏ Qua Né" ở cả 4 tab.
  // Thuật bắn cung. Nhánh vàng: 1 ATK (dưới) → 3 ST liên kích, 4 ST Bạo Kích → 7 Bỏ Qua Né;
  //                 2 DEF (trên) → 5 Né, 6 Trị liệu → 8 Bỏ qua choáng; 9 Chuẩn Bị Sẵn Sàng
  1: {0:{1:'ATK',2:'DEF',3:'CHAIN_DMG',4:'CRIT_DMG',5:'DODGE20',6:'THERAPY',7:'SKIPDODGE',8:'SKIPSTUN',9:'BOW_GOLD_END'},
      1:{9:'RED_END_BOW'},
  //                 Nhánh xanh: 1 DEF (trên) → 3 Liên Kích Trị Liệu, 4 Bỏ qua đánh bay → 7 Bỏ qua choáng;
  //                 2 HP (dưới) → 5 ST liên kích, 6 Tốc đánh → 8 Bỏ Qua Né; 9 Bắn Đạn Liên Tục
      2:{3:'CHAIN_HEAL',4:'SKIPKNOCK20',5:'CHAIN_DMG',6:'ATKSPD',7:'SKIPSTUN',8:'SKIPDODGE',9:'BOW_BLUE_END'}},
  // Phép thuật. Nhánh vàng (gốc ATK): 1 HP (dưới) → 3 ST kỹ năng, 4 Bỏ qua đánh bay → 7 Bỏ Qua Né;
  //             2 DEF (trên) → 5 Trọng Thương, 6 ST bạo kích kỹ năng → 8 Bỏ qua phản kích; 9 Nén Thời Gian
  2: {0:{0:'ATK',1:'HP',2:'DEF',3:'SKILL_DMG',4:'SKIPKNOCK20',5:'GRIEVOUS',6:'SKILLCRIT',7:'SKIPDODGE',8:'SKIPCOUNTER',9:'MAGIC_GOLD_END'},
      1:{9:'RED_END_MAGIC'},
  //             Nhánh xanh (gốc HP): 1 DEF (trên) → 3 Hồi Phục Kỹ Năng, 4 ST kỹ năng → 7 Bỏ qua phản kích;
  //             2 ATK (dưới) → 5 Hồi phục năng lượng, 6 Kháng Bạo Kích → 8 Bỏ Qua Né; 9 Bạo Phát Vô Tận
      2:{0:'HP',1:'DEF',2:'ATK',3:'SKILL_HEAL',4:'SKILL_DMG',5:'ENERGY',6:'ANTICRIT',7:'SKIPCOUNTER',8:'SKIPDODGE',9:'MAGIC_BLUE_END'}},
  // Ngự Thú. Nhánh vàng (gốc HP): 1 DEF (dưới) → 3 ST bạo kích đồng hành, 4 Cường hoá ST đồng hành → 7 Bỏ Qua Né;
  //          2 ATK (trên) → 5 Né, 6 Hồi phục → 8 Bỏ Qua Né Đồng Hành; 9 Xích Diệm Chiến Hồn
  3: {0:{3:'PET_CRIT',4:'PET_DMG',5:'DODGE20',6:'REGEN',7:'SKIPDODGE',8:'PET_SKIPDODGE',9:'BEAST_GOLD_END'},
      1:{9:'RED_END_BEAST'},
  //          Nhánh xanh (gốc ATK): 1 DEF (trên) → 3 Trị Liệu Đồng Hành, 4 Trọng Thương → 7 Bỏ Qua Né Đồng Hành;
  //          2 HP (dưới) → 5 Cường hoá ST đồng hành (ngoài), 6 Tốc Đánh Đồng Hành (trong) → 8 Bỏ Qua Né; 9 Liên Kích Hợp Lực
      2:{3:'PET_HEAL',4:'GRIEVOUS',5:'PET_DMG',6:'PET_ATKSPD',7:'PET_SKIPDODGE',8:'SKIPDODGE',9:'BEAST_BLUE_END'}},
};
const PARENTS  = TPL.nodes.map((_,i)=>TPL.edges.filter(e=>e[1]===i).map(e=>e[0]));
const CHILDREN = TPL.nodes.map((_,i)=>TPL.edges.filter(e=>e[0]===i).map(e=>e[1]));
const ICON_PATHS = {
  plus:    `<path d="M39 14H61V39H86V61H61V86H39V61H14V39H39Z"/>`,
  shield:  `<path d="M50 8L84 20V46C84 68 69 83 50 92C31 83 16 68 16 46V20Z"/>`,
  sword:   `<path d="M50 4L60 18V60H40V18Z"/><rect x="26" y="60" width="48" height="9" rx="4"/><rect x="44" y="69" width="12" height="16"/><circle cx="50" cy="90" r="7"/>`,
  regen:   `<path d="M44 6h12v12h12v12H56v12H44V30H32V18h12z"/><path d="M47 94C20 90 8 66 12 44c20 4 34 22 35 50z"/><path d="M53 94c27-4 39-28 35-50-20 4-34 22-35 50z"/>`,
  anticrit:`<path d="M50 4l9 15 15-7-3 16 15 5-12 10v11c0 22-14 34-24 40-10-6-24-18-24-40V43L14 33l15-5-3-16 15 7z"/>`,
  therapy: `<path d="M40 34h20v16h16v20H60v16H40V70H24V50h16z"/><path d="M50 2l6 22H44zM10 18l22 12-9 8zM90 18l-13 20-9-8z"/>`,
  counter: `<path d="M20 54c0-20 14-32 30-32s30 12 30 32z"/><rect x="40" y="54" width="20" height="26" rx="6"/><path d="M4 42l12-22 8 12zM96 42l-12-22-8 12zM50 98l-12-12h24z"/>`,
  dmgred:  `<path d="M50 4a46 46 0 0 1 42 28l-15 5a30 30 0 0 0-27-17z"/><path d="M50 96A46 46 0 0 1 8 68l15-5a30 30 0 0 0 27 17z"/><path d="M27 56c0-15 10-24 23-24s23 9 23 24z"/><rect x="41" y="56" width="18" height="17" rx="5"/>`,
  ghost:   `<path d="M50 8C28 8 14 26 14 48v10h72V48C86 26 72 8 50 8z"/><path d="M12 64h76l-10 18H22z"/>`,
  wingsword:`<path d="M50 4l8 12v48H42V16z"/><path d="M38 40C26 30 14 30 6 36c10 2 18 10 22 22z"/><path d="M62 40c12-10 24-10 32-4-10 2-18 10-22 22z"/><rect x="34" y="64" width="32" height="8" rx="3"/><rect x="45" y="72" width="10" height="20" rx="3"/>`,
  bowheal: `<path d="M50 4l9 12H41z"/><rect x="44" y="16" width="12" height="54"/><path d="M50 94L34 68h32z"/><path d="M12 54c0-22 14-38 32-42v11c-12 4-21 15-21 31z"/><path d="M88 54c0-22-14-38-32-42v11c12 4 21 15 21 31z"/>`,
  stun:    `<path d="M50 4c18 14 26 30 18 46-4 8-12 12-18 12s-14-4-18-12c-8-16 0-32 18-46z"/><path d="M43 62h14l-3 32h-8z"/>`,
  fist:    `<rect x="24" y="36" width="52" height="38" rx="10"/><rect x="24" y="22" width="13" height="22" rx="6"/><rect x="39" y="18" width="13" height="24" rx="6"/><rect x="54" y="20" width="13" height="22" rx="6"/><path d="M34 74h32l-4 20H38z"/>`,
  boomerang:`<path d="M6 12h60L54 28H34l40 52-16 10L6 22z"/>`,
  atkspd:  `<path d="M6 72C26 34 56 16 94 18 68 28 48 46 36 72z"/><path d="M6 72h44l-9 14H14z"/><path d="M70 40l14-6-4 14z"/>`,
  volley:  `<path d="M50 4l9 13h-6v50h-6V17h-6z"/><path d="M24 14l9 13h-6v42h-6V27h-6z"/><path d="M76 14l9 13h-6v42h-6V27h-6z"/><path d="M28 72h44l-9 20H37z"/>`,
  timecomp:`<path fill-rule="evenodd" d="M50 6a44 44 0 1 0 0.01 0zM50 22a28 28 0 1 1-0.01 0z"/><path d="M50 32l5 13 13 5-13 5-5 13-5-13-13-5 13-5z"/>`,
  skillheal:`<path d="M24 46c0-18 12-28 26-28s26 10 26 28v20c0 14-12 24-26 24S24 80 24 66z"/><path d="M8 8h8v8h8v8h-8v8H8v-8H0v-8h8z"/><path d="M76 4h8v8h8v8h-8v8h-8v-8h-8v-8h8z"/><circle cx="80" cy="64" r="6"/><circle cx="96" cy="86" r="6"/><path d="M98 58l5 4-22 32-5-4z"/>`,
  energy:  `<path d="M12 44C24 16 58 6 92 18 66 20 44 30 32 52z"/><path d="M18 60l66-8 4 8-66 12z"/><path d="M14 58l-8 16 14-4z"/><path d="M60 66l20 24-10 2-16-22z"/>`,
  meteor:  `<circle cx="66" cy="68" r="20"/><path d="M50 52L8 10l50 32z"/><circle cx="36" cy="40" r="10"/><path d="M28 32L6 26l24-2z"/><path d="M80 52L66 4l20 46z"/>`,
  flame:   `<path d="M50 4c4 16 22 24 22 46 0 8-3 14-7 18 1-10-4-16-9-20 1 10-4 18-12 20 4-8 2-16-4-22-2 10-10 14-10 24 0 4 1 8 3 11-9-5-15-14-15-27C18 30 44 24 50 4z"/><path d="M30 80h40l-6 14H36z"/><path d="M6 40l12 10-12 6zM94 40L82 50l12 6z"/>`,
  mask:    `<path d="M50 8l8 14 14-8-2 16 16 4-12 12c4 22-8 40-24 46-16-6-28-24-24-46L14 34l16-4-2-16 14 8z"/><path fill="#1a5d8f" d="M34 52l12 6-12 4zM66 52l-12 6 12 4zM42 74h16l-8 8z"/>`,
  mush:    `<path d="M10 52c0-26 18-42 40-42s40 16 40 42z"/><rect x="32" y="52" width="36" height="36" rx="10"/>`,
  fly:     `<path d="M50 4l9 14v44H41V18z"/><path d="M14 16l20 34-9 8zM86 16L66 50l9 8z"/><path d="M26 62h48l-10 12H36z"/><rect x="43" y="74" width="14" height="18" rx="3"/>`,
};

