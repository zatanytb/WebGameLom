/* ================== TRẠNG THÁI ================== */
let cfg, st;
function defaults(){
  cfg = { costs:{} };   // costs["grp:stat"] / costs["tier:10"] = [chi phí cấp 1, cấp 2, ...]
  st  = { plan:0, tab:0, lv5:false, budget:0, plans:Array.from({length:11},()=>({})), plans10:true };   // 10 phương án + 1 build được chia sẻ
}
function load(){
  try{ const d=JSON.parse(localStorage.getItem(LS)); if(d&&d.cfg&&d.st){ cfg=d.cfg; st=d.st;
    // bản cũ lưu nhầm giá "Bay lên" = 3616 (đúng là 1584)
    if(cfg.costs['grp:fly'] && cfg.costs['grp:fly'][0]===3616) delete cfg.costs['grp:fly'];
    return; } }catch(e){}
  defaults();
}
function save(){ try{ localStorage.setItem(LS, JSON.stringify({cfg,st})); }catch(e){} }

const K = (t,b,i)=>`${t}-${b}-${i}`;
const parseK = k=>k.split('-').map(Number);
const typeOf = k=>{ const [t,b,i]=parseK(k); const o=TAB_TYPES[t]?.[b]?.[i]; return o ?? NODE_TYPES[b][i]; };
const maxOf  = k=>{ const ty=typeOf(k); return ty ? TYPES[ty].max : TPL.nodes[parseK(k)[2]].max; };
const nameOf = k=>{ const ty=typeOf(k); return ty ? TYPES[ty].name : 'Ô chưa có dữ liệu'; };
const costKey = k=>{ const ty=typeOf(k); return ty ? 'grp:'+TYPES[ty].grp : 'tier:'+maxOf(k); };
const lvl = k=> st.plans[st.plan][k] || 0;
function setL(k,v){ if(v>0) st.plans[st.plan][k]=v; else delete st.plans[st.plan][k]; }
const fmt = n=> n.toLocaleString('vi-VN');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fit=(arr,m)=>{ const a=arr.slice(0,m); while(a.length<m) a.push(a.length?a[a.length-1]:0); return a; };

function costArr(key,max){
  let c=cfg.costs[key];
  if(!c || c.length!==max){
    const g = key.startsWith('grp:') && COST_GROUPS[key.slice(4)];
    c = c ? fit(c,max) : g ? fit(g.cost,max) : Array(max).fill(1);
    cfg.costs[key]=c;
  }
  return c;
}
function cost(k,from,to){ const c=costArr(costKey(k),maxOf(k)); let s=0; for(let L=from+1;L<=to;L++) s+=+c[L-1]||0; return s; }
function spentTab(t){ let s=0; for(let b=0;b<3;b++) TPL.nodes.forEach((_,i)=>{ const k=K(t,b,i); s+=cost(k,0,lvl(k)); }); return s; }
function spentAll(){ let s=0; for(let t=0;t<TABS.length;t++) s+=spentTab(t); return s; }

/* ================== ĐIỀU KIỆN MỞ KHÓA ================== */
// Cấp mà ô k yêu cầu ở mỗi ô liên kết phía trước (mặc định 10, "Bay lên" là 5)
const reqOf = k=>{ const ty=typeOf(k); return (ty && TYPES[ty].req) || UNLOCK_LV; };
// Cấp ô cha p phải đạt để mở ô con ch
const needFor = (ch,p)=> Math.min(reqOf(ch), maxOf(p));
// Cấp thấp nhất ô k phải giữ vì các ô phía sau đã được nâng
function keepOf(k){
  const [t,b,i]=parseK(k);
  return Math.max(0, ...CHILDREN[i].map(c=>K(t,b,c)).filter(ck=>lvl(ck)>0).map(ck=>needFor(ck,k)));
}
/* Mở nhánh: chỉ được nâng thêm 1 nhánh mới khi điểm cuối (ô 9) của nhánh đang nâng đã được cộng.
   Số nhánh được phép bắt đầu = 1 + số nhánh đã cộng điểm cuối. */
const FINAL = TPL.nodes.length-1;
const branchStarted = (t,b)=> TPL.nodes.some((_,i)=>lvl(K(t,b,i))>0);
const branchDone    = (t,b)=> lvl(K(t,b,FINAL))>0;
function branchCounts(t){ let s=0,d=0; for(let b=0;b<3;b++){ if(branchStarted(t,b)) s++; if(branchDone(t,b)) d++; } return {s,d}; }
function branchOpen(t,b){ if(branchStarted(t,b)) return true; const {s,d}=branchCounts(t); return s < 1+d; }
// Nhánh đang nâng dở (đã bắt đầu nhưng chưa có điểm cuối) — dùng để báo lỗi
const pendingBranch = t=> [0,1,2].find(b=>branchStarted(t,b) && !branchDone(t,b));
// Tất cả ô liên kết phía trước phải đạt cấp yêu cầu thì mới tăng cấp được
const parentsOk = k=>{ const [t,b,i]=parseK(k); return PARENTS[i].every(p=>{ const pk=K(t,b,p); return lvl(pk)>=needFor(k,pk); }); };
/* Giới hạn cả bảng: chỉ được cộng tối đa 4 điểm cuối (ô 9) trên cả 4 tab */
const MAX_FINALS = 4;
function finalsUsed(){ let n=0; for(let t=0;t<TABS.length;t++) for(let b=0;b<3;b++) if(branchDone(t,b)) n++; return n; }
const finalCapped = k=>{ const [,,i]=parseK(k); return i===FINAL && lvl(k)===0 && finalsUsed()>=MAX_FINALS; };
function unlocked(k){ const [t,b]=parseK(k); return branchOpen(t,b) && parentsOk(k) && !finalCapped(k); }
/* Xu tối đa khi nâng full cả bảng (theo giới hạn 4 điểm cuối):
   mỗi tab có e điểm cuối thì mở được min(3, e+1) nhánh → nâng full mọi ô (trừ điểm cuối) của các nhánh đó + e điểm cuối.
   Chọn cách chia 4 điểm cuối cho 4 tab sao cho tổng Xu lớn nhất. */
function maxXu(){
  const full=(t,b,i)=>{ const k=K(t,b,i); return cost(k,0,maxOf(k)); };
  const tabVal=TABS.map((_,t)=>{
    const br=[0,1,2].map(b=>({body:TPL.nodes.slice(0,FINAL).reduce((s,_,i)=>s+full(t,b,i),0), end:full(t,b,FINAL)}));
    const v=[];
    for(let e=0;e<=3;e++){ let best=0;
      // chọn tập nhánh mở (e+1 nhánh, tối đa 3) và e nhánh trong đó có điểm cuối
      for(let m=0;m<8;m++){ const open=[0,1,2].filter(b=>m>>b&1); if(open.length!==Math.min(3,e+1)) continue;
        const ends=open.map(b=>br[b].end).sort((a,c)=>c-a).slice(0,e); if(ends.length<e) continue;
        best=Math.max(best, open.reduce((s,b)=>s+br[b].body,0)+ends.reduce((s,x)=>s+x,0)); }
      v.push(best); }
    return v; });
  let dp=[0,-1,-1,-1,-1];   // dp[n] = Xu lớn nhất khi đã dùng n điểm cuối
  tabVal.forEach(v=>{ const nd=Array(5).fill(-1);
    dp.forEach((x,n)=>{ if(x<0) return; v.forEach((y,e)=>{ if(n+e<=MAX_FINALS) nd[n+e]=Math.max(nd[n+e],x+y); }); });
    dp=nd; });
  return Math.max(...dp);
}
function lockMsg(k){
  const [t,b]=parseK(k);
  if(finalCapped(k)) return `Cả bảng thiên phú chỉ được cộng tối đa ${MAX_FINALS} điểm cuối`;
  if(!branchOpen(t,b)){ const pb=pendingBranch(t);
    return `Cần cộng điểm cuối “${nameOf(K(t,pb,FINAL))}” của ${BRANCH_NAMES[pb]} trước mới mở được nhánh này`; }
  return `Tất cả thiên phú liên kết trước đạt cấp ${reqOf(k)} thì có thể tăng cấp`;
}
const strandsAt = (k,n)=> n<keepOf(k);
// Bỏ điểm cuối của một nhánh có làm nhánh khác mất quyền mở không?
function finalLocked(k,n){
  const [t,b,i]=parseK(k); if(i!==FINAL || n>0) return false;
  const {s,d}=branchCounts(t); return s > d;   // sau khi bỏ: d-1, cần s <= 1+(d-1)
}
function upgrade(k){
  const c=lvl(k), m=maxOf(k);
  if(c>=m) return toast('Đã đạt cấp tối đa');
  if(!unlocked(k)) return toast(lockMsg(k));
  setL(k, Math.min(m, c+(st.lv5?5:1))); render();
}
// Tất cả ô phía trước (tổ tiên) của k trong cùng nhánh
function ancestors(k){
  const [t,b,i]=parseK(k), seen=new Set(), stack=[...PARENTS[i]];
  while(stack.length){ const p=stack.pop(); if(seen.has(p)) continue; seen.add(p); stack.push(...PARENTS[p]); }
  return [...seen].map(p=>K(t,b,p));
}
// Tăng Cấp Nhanh (full=false): các ô phía trước lên Lv.10 · Tăng Cấp Hoàn Toàn (full=true): lên tối đa. Ô được chọn lên Lv.1.
function autoPlan(k,full){
  const tgt=new Map(), anc=ancestors(k), [t,b]=parseK(k);
  const chain=new Set([...anc,k]);
  anc.forEach(a=>{
    // cấp tối thiểu = yêu cầu lớn nhất của các ô con nằm trên đường tới ô được chọn
    const need=Math.max(...CHILDREN[parseK(a)[2]].map(c=>K(t,b,c)).filter(ck=>chain.has(ck)).map(ck=>needFor(ck,a)));
    tgt.set(a, Math.max(lvl(a), full ? maxOf(a) : need));
  });
  tgt.set(k, Math.max(lvl(k),1));
  let c=0; tgt.forEach((v,a)=>c+=cost(a,lvl(a),v));
  return {tgt,cost:c};
}
function applyPlan(k,full){
  const [t,b]=parseK(k); if(!branchOpen(t,b) || finalCapped(k)) return toast(lockMsg(k));
  const p=autoPlan(k,full);
  p.tgt.forEach((v,a)=>setL(a,v));
  toast(`${full?'Tăng Cấp Hoàn Toàn':'Tăng Cấp Nhanh'}: tiêu hao ${fmt(p.cost)} Xu Lông Vũ Thần`);
  render();
}
function downgrade(k){
  const c=lvl(k); if(!c) return;
  const n=Math.max(0, c-(st.lv5?5:1));
  if(strandsAt(k,n)) return toast(`Không thể giảm: ô phía sau cần ô này đạt Lv.${keepOf(k)}`);
  if(finalLocked(k,n)) return toast('Không thể giảm: nhánh khác đã được mở nhờ điểm cuối này');
  setL(k,n); render();
}

/* ================== VẼ CÂY ================== */
const svg=document.getElementById('svg'), board=document.getElementById('board');
const HOME={x:-760,y:-1030,w:1520,h:1560};
const TREE_TOP=-850;   // mép trên của cây (chữ NHÁNH ĐỎ)   // chừa khoảng trống phía trên cho thanh tab hệ nổi
let view={...HOME};
function applyView(){ svg.setAttribute('viewBox',`${view.x} ${view.y} ${view.w} ${view.h}`); placePop(); }
/* Vị trí từng ô, đo theo ảnh trong game.
   Nhánh vàng / xanh: [xa trung tâm, lệch xuống]. Hình thoi phía trên chạy ra ngoài, hình thoi phía dưới chạy xuống,
   điểm cuối nằm ở góc dưới ngoài cùng. Nhánh đỏ: [lệch ngang, xa trung tâm], đối xứng hướng lên trên. */
const R0 = 190;   // khoảng cách từ tâm tới ô gốc
const LAYOUT = [
  // vàng: 1 DEF(dưới) 2 ATK(trên) 3 ST phản kích 4 Trị liệu 5 Kháng Bạo Kích 6 Hồi phục 7 Bỏ Qua Né 8 Bỏ qua liên kích 9 Bay lên
  [[0,0],[160,130],[160,-115],[58,213],[268,203],[257,-15],[265,-210],[165,340],[403,-117],[470,240]],
  // đỏ: 1 ATK(trái) 2 HP(phải) 3..6 bốn ô Giảm ST từ trái qua phải, 7 Né, 8 Đánh thường giảm ST, 9 Hồi phục
  [[0,0],[-170,95],[170,95],[-288,203],[-57,203],[64,203],[295,203],[-178,363],[182,363],[0,520]],
  // xanh: 1 DEF(trên) 2 HP(dưới) 3 Phản kích hồi phục 4 ST đánh thường 5 ST phản kích 6 ST Bạo Kích 7 Bỏ qua liên kích 8 Bỏ Qua Né 9 Cuồng Bạo
  [[0,0],[160,-115],[160,130],[265,-210],[257,-15],[268,203],[58,213],[403,-117],[165,340],[470,240]],
];
function pos(b,[u,v]){
  if(b===0) return [-(R0+u), v];   // trái
  if(b===2) return [R0+u, v];      // phải
  return [u, -(R0+v)];             // trên
}
const R = n=> n.size==='xl'?56 : n.size==='lg'?46 : 39;
let seed=7; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
const STARS=Array.from({length:160},()=>`<circle cx="${(rnd()*2000-1000).toFixed(0)}" cy="${(rnd()*1700-1000).toFixed(0)}" r="${(rnd()*2.2+.4).toFixed(1)}" fill="#fff" opacity="${(rnd()*.6+.2).toFixed(2)}"/>`).join('');

function iconMarkup(k,x,y,r,lit){
  const [,b,i]=parseK(k), ty=typeOf(k);
  if(ty) return `<g transform="translate(${x-r*.6} ${y-r*.6}) scale(${r*1.2/100})" fill="${lit?'#fff':'#b4c0ee'}"
      stroke="${lit?BRANCH_COLORS[b][1]:'none'}" stroke-width="4">${ICON_PATHS[TYPES[ty].icon]}</g>`;
  return `<text x="${x}" y="${y+r*.33}" text-anchor="middle" font-size="${r*.95}" font-weight="700" fill="${lit?'#fff':'#b4c0ee'}">?</text>`;
}
function gradDefs(){
  return BRANCH_COLORS.map((c,b)=>`<radialGradient id="g${b}" cx="40%" cy="30%"><stop offset="0" stop-color="#fffbe8"/><stop offset=".35" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></radialGradient>`).join('')
    + `<radialGradient id="dark" cx="40%" cy="32%"><stop offset="0" stop-color="#3d4f96"/><stop offset="1" stop-color="#1a2558"/></radialGradient>`;
}

function render(){
  const t=st.tab;
  let defs=`<defs>${gradDefs()}
    <radialGradient id="hub" cx="50%" cy="38%"><stop offset="0" stop-color="#7f9cff"/><stop offset=".55" stop-color="#3546a8"/><stop offset="1" stop-color="#18215a"/></radialGradient>
    <radialGradient id="hubGlow"><stop offset=".7" stop-color="#6d84ff" stop-opacity=".35"/><stop offset="1" stop-color="#6d84ff" stop-opacity="0"/></radialGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="6"/></filter></defs>`;
  let edges='', nodes='', labels='';
  const rings=[420,700,980].map(r=>`<circle r="${r}" fill="none" stroke="#8fa6ff" stroke-opacity=".07" stroke-width="2" stroke-dasharray="2 14"/>`).join('');
  for(let b=0;b<3;b++){
    const P=LAYOUT[b].map(p=>pos(b,p)), col=BRANCH_COLORS[b];
    const line=(x1,y1,x2,y2,on)=> on
      ? `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col[0]}" stroke-width="16" stroke-opacity=".18" stroke-linecap="round"/>
         <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col[0]}" stroke-width="5" stroke-linecap="round"/>`
      : `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#2a3670" stroke-width="4" stroke-linecap="round"/>`;
    TPL.edges.forEach(([a,c])=>{ edges+=line(P[a][0],P[a][1],P[c][0],P[c][1], lvl(K(t,b,a))>0 && lvl(K(t,b,c))>0); });
    const a=ANGLES[b]*Math.PI/180, d=b===1?26:86;   // nối từ nhãn Điểm cuối ở giữa
    edges+=line(Math.cos(a)*d,Math.sin(a)*d,P[0][0],P[0][1], lvl(K(t,b,0))>0);

    let bSpent=0;
    TPL.nodes.forEach((n,i)=>{
      const k=K(t,b,i), c=lvl(k), m=maxOf(k), [x,y]=P[i], r=R(n);
      const open=unlocked(k), sel=pinned===k, can=open&&c<m, full=c>=m;
      bSpent+=cost(k,0,c);
      const C=2*Math.PI*(r+7);
      nodes+=`<g class="node${!open&&!c?' locked':''}" data-k="${k}" style="cursor:pointer">
        ${sel?`<circle cx="${x}" cy="${y}" r="${r+16}" fill="${col[0]}" opacity=".55" filter="url(#glow)"/>`:''}
        ${can?`<circle class="halo" cx="${x}" cy="${y}" r="${r+7}" fill="none" stroke="${col[0]}"/>`:''}
        <circle cx="${x}" cy="${y}" r="${r+7}" fill="#0b1230" stroke="#1d2856" stroke-width="5"/>
        ${c?'':`<circle cx="${x}" cy="${y}" r="${r+4.5}" fill="none" stroke="#e0566e" stroke-opacity=".8" stroke-width="1.6"/>`}
        ${c?`<circle cx="${x}" cy="${y}" r="${r+7}" fill="none" stroke="${col[0]}" stroke-width="5" stroke-linecap="round"
          stroke-dasharray="${C*c/m} ${C}" transform="rotate(-90 ${x} ${y})"/>`:''}
        <circle class="core" cx="${x}" cy="${y}" r="${r}" fill="${c>0||can?`url(#g${b})`:'url(#dark)'}" fill-opacity="${c>0?1:can?.72:1}" stroke="${c>0?'rgba(255,255,255,.85)':can?col[1]:'#2b3768'}" stroke-width="2.5"/>
        ${iconMarkup(k,x,y,r,c>0)}
        ${can ? `<circle cx="${x+r*.74}" cy="${y-r*.74}" r="7.5" fill="#ff4d5e" stroke="#0a1030" stroke-width="3"/>`:''}
        <rect x="${x-33}" y="${y+r+10}" width="66" height="26" rx="13" fill="${full?col[0]:'#0a1030'}" fill-opacity="${full?1:.85}" stroke="${full?'none':'#2a3670'}"/>
        <text x="${x}" y="${y+r+28}" text-anchor="middle" font-size="17" font-weight="700" fill="${full?'#1a1200':c?'#fff':'#8b96c4'}">${c}/${m}</text>
      </g>`;
    });
    const end = b===1 ? pos(1,[0,610]) : pos(b,[130,480]);
    labels+=`<g transform="translate(${end[0]} ${end[1]})">
      <text text-anchor="middle" font-size="30" font-weight="800" letter-spacing="3" fill="${col[0]}">${BRANCH_NAMES[b].toUpperCase()}</text>
      <text y="32" text-anchor="middle" font-size="20" font-weight="600" fill="#9aa6d6">${fmt(bSpent)} Xu</text></g>`;
  }
  const fu=finalsUsed();
  const hub=`<rect x="-86" y="-26" width="172" height="52" rx="26" fill="#0c1336" fill-opacity=".92"
      stroke="${fu>=MAX_FINALS?'#ffc94d':'rgba(200,215,255,.45)'}" stroke-width="2.5"/>
    <text y="9" text-anchor="middle" font-size="24" font-weight="800" fill="${fu>=MAX_FINALS?'#ffc94d':'#e6ecff'}">Điểm cuối ${fu}/${MAX_FINALS}</text>`;
  svg.innerHTML=defs+`<g>${STARS}</g>`+rings+edges+hub+nodes+labels;
  renderTabs(); renderPlans(); renderXu(); applyView(); renderPop(); save();
}
function renderTabs(){
  // hình mờ huy hiệu nhánh đang xem phía sau cây
  document.getElementById('board').style.setProperty('--wm',`url("${new URL(`../../assets/img/job/wm-${TABS[st.tab].icon}.webp?v=2`,location.href).href}")`);
  document.getElementById('tabs').innerHTML=TABS.map((tb,i)=>{ const s=spentTab(i);
    return `<button data-t="${i}" class="${i===st.tab?'on':''}"><span class="ic"><img src="../../assets/img/job/line-${tb.icon}.webp" alt="" aria-hidden="true"></span>${tb.name}${s?`<span class="sub">· ${fmt(s)}</span>`:''}</button>`; }).join('');
}
function renderXu(){
  const all=spentAll(), left=st.budget-all, fu=finalsUsed();
  const pct=st.budget>0 ? Math.min(100, all/st.budget*100) : (all?100:0);
  document.getElementById('xubar').innerHTML=`
    <div class="stat"><div class="stat-ic">${XU_ICON(26)}</div><div class="grow"><div class="lbl">Tổng Xu có</div>
      <input type="number" id="budget" min="0" value="${st.budget}" title="Mặc định = Xu tối đa để nâng full cả bảng"></div></div>
    <div class="stat"><div class="grow"><div class="lbl">Đã dùng</div>
      <div class="val">${fmt(all)}<small>tab này ${fmt(spentTab(st.tab))}</small></div></div></div>
    <div class="stat"><div class="grow"><div class="lbl">Còn lại</div>
      <div class="val ${left<0?'neg':''}">${fmt(left)}<small>${pct.toFixed(1)}% đã dùng</small></div>
      <div class="bar ${left<0?'over':''}"><i style="width:${pct}%"></i></div></div></div>
    <div class="stat"><div class="grow"><div class="lbl">Điểm cuối</div>
      <div class="val">${fu}<small>/ ${MAX_FINALS}</small></div>
      <div class="dots">${Array.from({length:MAX_FINALS},(_,i)=>`<i class="${i<fu?'on':''}"></i>`).join('')}</div></div></div>`;
  document.getElementById('budget').onchange=e=>{ st.budget=Math.max(0,+e.target.value||0); render(); };
}

/* ================== POPUP Ô THIÊN PHÚ ================== */
const pop=document.getElementById('pop'), popBg=document.getElementById('popBg');
let pinned=null, hovered=null;
const num = v=> String(+v.toFixed(4));
// số lần hiệu ứng được cộng khi ô ở cấp L
const fxSteps = (e,L)=> e.on==='odd' ? Math.ceil(L/2) : e.on==='even' ? Math.floor(L/2) : L;
function effectText(k,L){
  const ty=typeOf(k);
  if(!ty || !TYPES[ty].fx.length) return `Chưa có dữ liệu hiệu ứng (Lv.${L})`;
  return TYPES[ty].fx.map(e=>{
    const s=fxSteps(e,L);
    // vals: nhiều giá trị trong cùng một câu, mỗi giá trị nhân theo cấp
    if(e.vals) return Object.entries(e.vals).reduce((txt,[key,per])=>txt.replaceAll(`{${key}}`, num(per*s)), e.tpl);
    const v=num(e.per*s);
    return e.tpl ? e.tpl.replaceAll('{v}',v) : `${e.stat} +${v}${e.unit}`; }).join(TYPES[ty].sep||', ');
}
function badge(k){
  const [,b]=parseK(k), c=lvl(k);
  return `<svg width="76" height="76" viewBox="-50 -50 100 100" style="overflow:visible"><defs>${gradDefs()}</defs>
    <circle r="48" fill="none" stroke="${BRANCH_COLORS[b][0]}" stroke-opacity=".35" stroke-width="3"/>
    <circle r="42" fill="${c>0?`url(#g${b})`:'url(#dark)'}" stroke="rgba(255,255,255,.7)" stroke-width="2"/>
    ${iconMarkup(k,0,0,40,true)}</svg>`;
}
function renderPop(){
  const k=pinned||hovered;
  popBg.classList.toggle('show', !!pinned && !!k && parseK(k)[0]===st.tab);
  if(!k || parseK(k)[0]!==st.tab){ pop.classList.remove('show'); return; }
  const c=lvl(k), m=maxOf(k), step=Math.min(st.lv5?5:1, m-c), nxt=c+step;
  const open=unlocked(k), left=st.budget-spentAll(), need=cost(k,c,nxt);
  const sm = typeOf(k) && TYPES[typeOf(k)].small ? 'small' : '';
  const [,b]=parseK(k), can=open&&c<m;
  pop.classList.toggle('preview', !pinned);
  pop.style.setProperty('--bc',BRANCH_COLORS[b][0]); pop.style.setProperty('--bc2',BRANCH_COLORS[b][1]);
  const LOCK=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" style="flex:none;margin-top:1px"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`;
  pop.innerHTML=`<div class="pop-head">
      <div class="pop-badge ${pinned&&can?'can':''}" id="popBadge" title="${can?'Bấm để tăng cấp':''}">${badge(k)}</div>
      <div class="pop-title"><div class="pop-branch">${BRANCH_NAMES[b]} · ${TABS[st.tab].name}</div>
        <div class="pop-name">${nameOf(k)}</div>
        <div class="pop-lvrow"><span class="pop-lv">Lv. <b>${c}</b> / ${m}</span><div class="pop-prog"><i style="width:${c/m*100}%"></i></div></div></div>
      ${pinned?'<button class="pop-x" id="popX" title="Đóng (Esc)">✕</button>':''}</div>
    <div class="pop-body">
      <div class="pop-sec"><div class="pop-tag">Hiện tại</div><div class="pop-txt ${sm}">${effectText(k,c)}</div></div>
      ${c<m ? `<div class="pop-sec next"><div class="pop-tag">▲ ${open&&step>1?`Sau ${step} cấp (Lv.${nxt})`:'Cấp tiếp theo'}</div><div class="pop-txt ${sm}">${effectText(k,open?nxt:c+1)}</div></div>
        ${open ? `<div class="pop-cost"><div><small>Xu còn lại</small><b>${XU_ICON(20)}${fmt(left)}</b></div>
          <div class="need ${need>left?'bad':''}"><small>Chi phí</small><b>${XU_ICON(20)}${fmt(need)}</b></div></div>`:''}`
      : `<div class="pop-cost"><div><small>Xu còn lại</small><b>${XU_ICON(20)}${fmt(left)}</b></div></div>
        <div class="pop-max">✓ Thiên phú đã đầy cấp</div>`}
      ${!open ? `<div class="pop-lock">${LOCK}<span>${lockMsg(k)}</span></div>`:''}
    </div>
    ${pinned && !open ? (()=>{ const q=autoPlan(k,false), f=autoPlan(k,true); return `<div class="pop-btns">
        <button class="pop-auto ${q.cost>left?'gray':''}" id="popQuick"><small>Tăng Cấp Nhanh</small><span class="${q.cost>left?'bad':''}">${XU_ICON(18)}${fmt(q.cost)}</span></button>
        <button class="pop-auto ${f.cost>left?'gray':''}" id="popFull"><small>Tăng Cấp Hoàn Toàn</small><span class="${f.cost>left?'bad':''}">${XU_ICON(18)}${fmt(f.cost)}</span></button></div>`; })() : ''}
    ${pinned && open ? `<div class="pop-btns"><button class="pop-down" id="popDown" ${c?'':'disabled'} title="Giảm cấp">−</button>
      ${c<m?`<button class="pop-up ${need>left?'poor':''}" id="popUp">Tăng cấp Thiên phú</button>`:''}</div>
      ${c<m?'<div class="pop-tip">Mẹo: click thẳng vào ô trên cây để tăng cấp nhanh</div>':''}` : '<div style="height:14px"></div>'}`;
  pop.classList.add('show');
  if(pinned && can) pop.querySelector('#popBadge').onclick=()=>upgrade(k);
  if(pinned && !open){
    pop.querySelector('#popQuick').onclick=()=>applyPlan(k,false);
    pop.querySelector('#popFull').onclick=()=>applyPlan(k,true);
  }
  if(pinned && open){
    if(c<m) pop.querySelector('#popUp').onclick=()=>upgrade(k);
    pop.querySelector('#popDown').onclick=()=>downgrade(k);
  }
  if(pinned) pop.querySelector('#popX').onclick=()=>{ pinned=null; render(); };
  placePop();
}
const SHEET=matchMedia('(max-width:760px)');
// Nền tối phía sau bảng thông tin (chỉ hiện trên điện thoại): chạm ra ngoài để đóng
popBg.addEventListener('click',()=>{ pinned=null; render(); });
SHEET.addEventListener?.('change',()=>placePop());
function placePop(){
  const k=pinned||hovered; if(!k || !pop.classList.contains('show')) return;
  const g=svg.querySelector(`.node[data-k="${k}"] .core`); if(!g) return;
  const nr=g.getBoundingClientRect(), br=board.getBoundingClientRect();
  const pw=pop.offsetWidth, ph=pop.offsetHeight;
  if(SHEET.matches){
    // Điện thoại: bảng thông tin nổi to giữa màn hình (CSS lo vị trí)
    pop.style.left=pop.style.top='';
    return;
  }
  let x=nr.right-br.left+12, y=nr.top-br.top+nr.height/2-ph/2;
  if(x+pw>br.width-8) x=nr.left-br.left-pw-12;
  pop.style.left=clamp(x,8,Math.max(8,br.width-pw-8))+'px';
  pop.style.top =clamp(y,8,Math.max(8,br.height-ph-8))+'px';
}
svg.addEventListener('pointerover',e=>{ const n=e.target.closest('.node'); const k=n?n.dataset.k:null;
  if(k!==hovered){ hovered=k; if(!pinned) renderPop(); } });
svg.addEventListener('pointerleave',()=>{ hovered=null; if(!pinned) renderPop(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape' && pinned){ pinned=null; render(); } });

/* ================== KÉO / ZOOM / CLICK ================== */
let drag=null, pinch=null;
const touches=new Map();   // các ngón tay đang chạm (để chụm 2 ngón phóng to/thu nhỏ trên điện thoại)
const pinchInfo=()=>{ const [a,b]=[...touches.values()]; return {d:Math.hypot(a.x-b.x,a.y-b.y)||1, x:(a.x+b.x)/2, y:(a.y+b.y)/2}; };
svg.addEventListener('pointerdown',e=>{ if(e.button!==0) return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY}); try{ svg.setPointerCapture(e.pointerId); }catch(_){}
  if(touches.size===2){ drag=null; pinch=pinchInfo(); svg.classList.remove('panning'); return; }
  if(touches.size>2) return;
  drag={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y,moved:false,node:e.target.closest('.node')}; });
svg.addEventListener('pointermove',e=>{
  if(touches.has(e.pointerId)) touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch && touches.size>=2){ const p=pinchInfo(), s=scale();
    view.x-=(p.x-pinch.x)*s; view.y-=(p.y-pinch.y)*s;          // kéo theo tâm 2 ngón
    zoom(pinch.d/p.d,p.x,p.y); pinch=p; return; }
  if(!drag) return;
  const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
  if(!drag.moved && Math.hypot(dx,dy)<(e.pointerType==='touch'?10:5)) return;
  drag.moved=true; svg.classList.add('panning');
  const s=scale(); view.x=drag.vx-dx*s; view.y=drag.vy-dy*s; applyView(); });
const endTouch=e=>{ touches.delete(e.pointerId); if(touches.size<2) pinch=null; };
svg.addEventListener('pointercancel',e=>{ endTouch(e); drag=null; svg.classList.remove('panning'); });
// Chặn Safari/Chrome trên điện thoại tự phóng to cả trang khi chạm nhanh 2 lần hoặc chụm tay trên bảng cây
svg.addEventListener('touchend',e=>e.preventDefault(),{passive:false});
board.addEventListener('gesturestart',e=>e.preventDefault());
svg.addEventListener('pointerup',e=>{ const wasPinch=!!pinch||touches.size>1; endTouch(e);
  if(wasPinch){ drag=null; return; }
  if(!drag) return; svg.classList.remove('panning');
  const d=drag; drag=null; if(d.moved) return;
  const k = d.node ? d.node.dataset.k : null;
  pinned = k;
  // Click vào ô đủ điều kiện → tăng cấp luôn (giống nút "Tăng cấp Thiên phú")
  if(k && unlocked(k) && lvl(k)<maxOf(k)) return upgrade(k);
  render(); });
svg.addEventListener('contextmenu',e=>{ e.preventDefault(); const n=e.target.closest('.node'); if(n) downgrade(n.dataset.k); });
function scale(){ const r=svg.getBoundingClientRect(); return Math.max(view.w/r.width, view.h/r.height); }
function zoom(f,cx,cy){
  const r=svg.getBoundingClientRect(), s=scale();
  const ox=(r.width*s-view.w)/2, oy=(r.height*s-view.h)/2;
  const wx = cx==null ? view.x+view.w/2 : view.x-ox+(cx-r.left)*s;
  const wy = cy==null ? view.y+view.h/2 : view.y-oy+(cy-r.top)*s;
  const nw=clamp(view.w*f,400,4000), k=nw/view.w;
  view={x:wx-(wx-view.x)*k, y:wy-(wy-view.y)*k, w:nw, h:view.h*k}; applyView();
}
svg.addEventListener('wheel',e=>{ e.preventDefault(); zoom(e.deltaY>0?1.12:1/1.12,e.clientX,e.clientY); },{passive:false});
document.getElementById('zin').onclick=()=>zoom(1/1.25);
document.getElementById('zout').onclick=()=>zoom(1.25);
// Điện thoại dọc: đẩy cây lên cao hơn một chút để tấm thông tin ở đáy không che các ô
function homeView(){ view={...HOME};
  // Điện thoại: cây vừa khít bề ngang, bắt đầu ngay dưới thanh tab + nút Lv5 UP (bảng cao theo cây, không kéo dài theo màn hình)
  if(SHEET.matches){ const r=svg.getBoundingClientRect(), tb=document.querySelector('#board .toolbar');
    if(r.width){ const s=r.width/HOME.w, top=tb ? tb.getBoundingClientRect().bottom-r.top+4 : 0;
      view={x:HOME.x, w:HOME.w, y:TREE_TOP-top/s, h:r.height/s}; } } }
homeView(); applyView();
document.getElementById('zfit').onclick=()=>{ homeView(); applyView(); };

/* ================== ĐIỀU KHIỂN ================== */
function toast(msg){ const t=document.getElementById('toast'); t.textContent=msg; t.classList.add('show');
  clearTimeout(toast._h); toast._h=setTimeout(()=>t.classList.remove('show'),2000); }
document.getElementById('tabs').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; st.tab=+b.dataset.t; pinned=null; render(); };
/* Bộ chọn phương án kiểu trong game: tấm gỗ "Phương án N" ở giữa, bấm vào thả xuống
   danh sách các tấm gỗ treo trên 2 sợi dây (10 phương án + "Build chia sẻ" khi mở link build). */
const PLAN_COUNT = 10;
const plansEl=document.getElementById('plans');
let planMenu=null;   // null | 'pick' (đang mở danh sách) | 'save' (đang chọn chỗ lưu build chia sẻ)
const planName = i=> i===SHARED_PLAN ? '🔗 Build chia sẻ' : `Phương án ${i+1}`;
const planUsed = i=> Object.keys(st.plans[i]||{}).length>0;
function renderPlans(){
  const hasShared = st.plan===SHARED_PLAN || planUsed(SHARED_PLAN);
  const others = [...Array(PLAN_COUNT).keys(), ...(hasShared?[SHARED_PLAN]:[])].filter(i=>i!==st.plan);
  const plank = (attr,i,extra='')=>`<button class="plank ${i===SHARED_PLAN?'shared':''}" ${attr}="${i}"><span>${planName(i)}</span>${extra}${planUsed(i)?'<i class="gem" title="Đã có build"></i>':''}</button>`;
  plansEl.innerHTML=`
    <div class="wood-dd ${planMenu==='pick'?'open':''}">
      <button class="plank head ${st.plan===SHARED_PLAN?'shared':''}" id="planHead" aria-expanded="${planMenu==='pick'}">
        <span>${planName(st.plan)}</span><i class="chev"></i></button>
      <div class="wood-list">${others.map(i=>plank('data-p',i)).join('')}</div>
    </div>
    ${st.plan===SHARED_PLAN?`<div class="wood-dd save ${planMenu==='save'?'open':''}">
      <button class="plank head small" id="saveShared"><span>Lưu vào…</span><i class="chev"></i></button>
      <div class="wood-list">${[...Array(PLAN_COUNT).keys()].map(i=>plank('data-save',i,planUsed(i)?'<small>ghi đè</small>':'')).join('')}</div>
    </div>`:''}`;
}
plansEl.onclick=e=>{
  e.stopPropagation();
  const p=e.target.closest('[data-p]'), s=e.target.closest('[data-save]');
  if(e.target.closest('#planHead')){ planMenu = planMenu==='pick'?null:'pick'; return renderPlans(); }
  if(e.target.closest('#saveShared')){ planMenu = planMenu==='save'?null:'save'; return renderPlans(); }
  if(p){ planMenu=null; st.plan=+p.dataset.p; pinned=null; render(); return; }
  if(s){ const n=+s.dataset.save;
    planMenu=null; renderPlans();
    if(planUsed(n)) return zConfirm(`Phương án ${n+1} đang có build. Ghi đè bằng build được chia sẻ?`,{title:'Ghi đè phương án',okText:'Ghi đè',danger:true})
      .then(ok=>{ if(ok){ st.plans[n]=JSON.parse(JSON.stringify(st.plans[SHARED_PLAN])); st.plan=n; render(); toast(`Đã lưu build vào Phương án ${n+1}`); } }); st.plans[n]=JSON.parse(JSON.stringify(st.plans[SHARED_PLAN])); st.plan=n; render(); toast(`Đã lưu build vào Phương án ${n+1}`); }
};
document.addEventListener('click',()=>{ if(planMenu){ planMenu=null; renderPlans(); } });
document.addEventListener('keydown',e=>{ if(e.key==='Escape' && planMenu){ planMenu=null; renderPlans(); } });
const lv5Btn=document.getElementById('lv5');
lv5Btn.onclick=()=>{ st.lv5=!st.lv5; syncControls(); render(); };
document.getElementById('resetTab').onclick=async()=>{
  if(!await zConfirm(`Cài lại toàn bộ thiên phú tab “${TABS[st.tab].name}” (${planName(st.plan)})?`,{title:'Cài lại thiên phú',okText:'Cài lại',danger:true})) return;
  for(const k of Object.keys(st.plans[st.plan])) if(parseK(k)[0]===st.tab) delete st.plans[st.plan][k];
  render(); };
function syncControls(){
  lv5Btn.classList.toggle('on',st.lv5);
  renderPlans();
}

/* ================== CHIA SẺ BUILD BẰNG LINK ================== */
/* Link dạng  .../tools/thien-phu/#b=1<chuỗi>
   "1" = phiên bản định dạng. Mỗi ô (4 tab × 3 nhánh × 10 ô = 120 ô) là 1 ký tự base64url = cấp của ô (0–63).
   Các ký tự 0 ở cuối được cắt bớt cho link ngắn. */
const SHARED_PLAN = 10;   // ô phương án tạm để mở build người khác gửi (sau 10 phương án 0–9)
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const SHARE_VER = '1';
function allKeys(){ const a=[]; for(let t=0;t<TABS.length;t++) for(let b=0;b<3;b++) for(let i=0;i<TPL.nodes.length;i++) a.push(K(t,b,i)); return a; }
function encodeBuild(plan){
  return SHARE_VER + allKeys().map(k=>B64[Math.min(63,plan[k]||0)]).join('').replace(/A+$/,'');
}
function decodeBuild(s){
  if(!s || s[0]!==SHARE_VER) return null;
  const body=s.slice(1), plan={};
  if(/[^A-Za-z0-9\-_]/.test(body)) return null;
  allKeys().forEach((k,i)=>{ const v=i<body.length ? B64.indexOf(body[i]) : 0; if(v>0) plan[k]=Math.min(v,maxOf(k)); });
  return plan;
}
function shareUrl(){ return location.href.split('#')[0] + '#b=' + encodeBuild(st.plans[st.plan]); }
// Mở link có #b=... → nạp vào "Build được chia sẻ", không ghi đè phương án của người xem
function loadSharedFromHash(){
  const m=location.hash.match(/[#&]b=([^&]+)/); if(!m) return;
  const plan=decodeBuild(decodeURIComponent(m[1]));
  history.replaceState(null,'',location.pathname+location.search);
  if(!plan) return toast('Link build không hợp lệ');
  st.plans[SHARED_PLAN]=plan; st.plan=SHARED_PLAN;
  const firstTab=Object.keys(plan).map(k=>parseK(k)[0]).sort()[0];
  if(firstTab!=null) st.tab=firstTab;
  setTimeout(()=>toast('Đã mở build được chia sẻ · bấm "Lưu vào…" để giữ lại'),300);
}
async function copyText(txt){
  try{ await navigator.clipboard.writeText(txt); return true; }
  catch(e){ const ta=document.createElement('textarea'); ta.value=txt; document.body.appendChild(ta); ta.select();
    let ok=false; try{ ok=document.execCommand('copy'); }catch(_){} ta.remove(); return ok; }
}
document.getElementById('shareBtn').onclick=()=>{
  const url=shareUrl(), all=spentAll(), fu=finalsUsed();
  const finals=[]; for(let t=0;t<TABS.length;t++) for(let b=0;b<3;b++) if(branchDone(t,b)) finals.push(`${nameOf(K(t,b,FINAL))} <span class="muted">(${TABS[t].name})</span>`);
  box.innerHTML=`<h2>🔗 Chia sẻ build</h2>
    <div class="muted">Gửi link này cho bạn bè hoặc dán vào chat. Người mở link sẽ thấy đúng build của bạn trong mục “Build được chia sẻ”.</div>
    <div class="share-sum">
      <div><small>Xu đã dùng</small><b>${XU_ICON(18)}${fmt(all)}</b></div>
      <div><small>Điểm cuối</small><b>${fu} / ${MAX_FINALS}</b></div>
      <div class="wide"><small>Điểm cuối đã chọn</small><b>${finals.join(' · ')||'<span class="muted">Chưa có</span>'}</b></div>
    </div>
    <div class="share-row"><input id="shareUrl" readonly value="${url}"><button class="btn gold" id="shareCopy">Sao chép link</button></div>
    <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" id="shareClose">Đóng</button></div>`;
  modal.classList.add('show');
  const inp=box.querySelector('#shareUrl'); inp.onclick=()=>inp.select();
  box.querySelector('#shareCopy').onclick=async()=>{ const ok=await copyText(url);
    toast(ok?'Đã sao chép link build':'Không sao chép được, hãy bôi đen link và copy'); if(!ok) inp.select(); };
  box.querySelector('#shareClose').onclick=()=>modal.classList.remove('show');
  if(!all) toast('Build đang trống – hãy cộng vài ô trước khi chia sẻ');
};

/* ================== BẢNG CHI PHÍ ================== */
const modal=document.getElementById('cfgModal'), box=document.getElementById('cfgBox');
// Nút "Bảng chi phí" đã ẩn khỏi giao diện; giữ hàm openCfg() để dùng khi cần chỉnh giá Xu (gọi trong console).
modal.onclick=e=>{ if(e.target===modal) modal.classList.remove('show'); };
function groups(){
  const s=new Map();
  for(let b=0;b<3;b++) TPL.nodes.forEach((_,i)=>{ const k=K(0,b,i); s.set(costKey(k),maxOf(k)); });
  return [...s].map(([key,m])=>({key,m,label: key.startsWith('grp:') ? COST_GROUPS[key.slice(4)].label : `Ô khác, tối đa ${m} cấp (số liệu tạm)`}))
    .sort((a,b)=>(b.key.startsWith('grp')-a.key.startsWith('grp')) || a.m-b.m || (a.key<b.key?-1:1));
}
function openCfg(){
  box.innerHTML=`<h2>⚙ Bảng chi phí ${XU_ICON(22)} Xu Lông Vũ Thần</h2>
    <div class="muted">Mỗi ô là số Xu cần cho cấp 1, 2, 3… (cách nhau bởi dấu phẩy).</div>
    ${groups().map(({key,m,label})=>{ const c=costArr(key,m); return `<div class="tier"><div class="row"><b>${label}</b>
      <span class="muted">· tổng ${fmt(c.reduce((x,y)=>x+(+y||0),0))} Xu</span>
      <button class="btn sm" data-reset="${key}" style="margin-left:auto">Khôi phục mặc định</button></div>
      <textarea data-key="${key}" data-m="${m}" style="margin-top:6px">${c.join(', ')}</textarea></div>`; }).join('')}
    <h4>Sao lưu / khôi phục</h4>
    <div class="row"><button class="btn sm" id="exp">Xuất JSON</button><button class="btn sm" id="imp">Nhập JSON</button>
      <button class="btn sm danger" id="wipe">Xóa toàn bộ dữ liệu</button></div>
    <textarea id="json" style="margin-top:6px;min-height:80px" placeholder="Dán JSON vào đây rồi bấm “Nhập JSON”"></textarea>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" id="cfgCancel">Đóng</button><button class="btn gold" id="cfgSave">Lưu</button></div>`;
  const read=()=>box.querySelectorAll('textarea[data-key]').forEach(el=>{
    const arr=el.value.split(/[,;\s]+/).filter(Boolean).map(Number).map(v=>isFinite(v)?v:0);
    cfg.costs[el.dataset.key]=fit(arr,+el.dataset.m); });
  box.querySelector('#cfgSave').onclick=()=>{ read(); modal.classList.remove('show'); render(); toast('Đã lưu bảng chi phí'); };
  box.querySelector('#cfgCancel').onclick=()=>modal.classList.remove('show');
  box.querySelectorAll('[data-reset]').forEach(b=>b.onclick=()=>{ read(); delete cfg.costs[b.dataset.reset]; openCfg(); });
  box.querySelector('#exp').onclick=()=>{ read(); const j=box.querySelector('#json'); j.value=JSON.stringify({cfg,st}); j.select(); };
  box.querySelector('#imp').onclick=()=>{ try{ const d=JSON.parse(box.querySelector('#json').value); if(!d.cfg||!d.st) throw 0;
      cfg=d.cfg; st=d.st; modal.classList.remove('show'); syncControls(); render(); toast('Đã nhập dữ liệu'); }catch(e){ toast('JSON không hợp lệ'); } };
  box.querySelector('#wipe').onclick=async()=>{ if(!await zConfirm('Xóa toàn bộ cấu hình và cấp độ đã lưu?',{danger:true,okText:'Xóa'})) return;
    defaults(); st.budget=maxXu(); modal.classList.remove('show'); syncControls(); render(); };
}

/* ================== KHỞI ĐỘNG ================== */
load();
// Dữ liệu cũ (3 phương án, build chia sẻ ở ô số 3) → 10 phương án, build chia sẻ ở ô số 10
if(!st.plans10){
  const oldShared = st.plans.length===4 ? st.plans[3] : {};
  if(st.plans.length===4){ st.plans[3]={}; if(st.plan===3) st.plan=SHARED_PLAN; }
  while(st.plans.length<=SHARED_PLAN) st.plans.push({});
  st.plans[SHARED_PLAN]=oldShared; st.plans10=true;
}
while(st.plans.length<=SHARED_PLAN) st.plans.push({});
if(st.plan===SHARED_PLAN && !Object.keys(st.plans[SHARED_PLAN]).length) st.plan=0;
loadSharedFromHash();
window.addEventListener('hashchange',()=>{ loadSharedFromHash(); syncControls(); render(); });
st.budget = maxXu();   // mỗi lần vào web: Tổng Xu có = Xu tối đa để nâng full cả bảng
syncControls(); render();
window.addEventListener('resize',applyView);
