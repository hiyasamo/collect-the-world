/* 하늘색 곰 방 아기 고양이 (2026-12-15, 그림·소리: 동생, 정한 사람: 지희)
   - 혼자 바닥을 걷고 쉬고, 가끔 자고(쿨쿨) 기지개 켜고 두 발로 서요
   - 톡 → 두 발로 서서 반겨요("냥?")
   - 살살 문지르기 → 눈 감고 편안, 하트가 몽글몽글("냐~", 몇 초에 한 번만)
   - 꾹 눌러 들어올리기 → 대롱대롱, 놓으면 "냐!" 하고 떨어져 "톡" 착지
   - 꾸미기 중엔 숨어요. 넓은 방에선 양옆까지 다녀요
   - 앞뒤 순서: 고양이 발보다 앞쪽 바닥에 놓인 가구는 고양이를 가리고, 뒤쪽 가구 앞으로는 지나가요. 러그(zb ≤ -50)는 늘 밑에(지희)
   - 가구에 가려진 자리에선 자거나 기지개를 안 켜요. 쉬는 고양이 곁을 건드리면 "냐" 하고 일어나 딴 데로 가요(지희)
   그림: room7/kitten/*.webp (동작마다 18칸씩 줄지어 이은 그림, 한 칸 225×183 = 원본 480×480에서 (15,90)~(465,456)을 반으로)
   원본 기준점(발) (240,448) → 칸 안 (225,358)/2, 목덜미 잡는 점 (254,218) → (239,128)/2 (오른쪽을 보면 좌우 반전)
   기록은 안 남겨요(고양이 자리는 매번 새로)
   흑백 방 고양이(2026-12-16 동생 bw-cat, 지희 OK): 같은 동작·같은 기준점의 흑백 그림 room2/kitten/*.webp, 소리는 곰 방 것을 같이 써요.
   흑백 방에선 원래 돌아다니던 고양이(#pcat)는 숨기고 이 고양이가 다녀요. 흑백 방 바닥은 82%부터
   따뜻한 방 치즈 고양이(2026-12-17 동생): room6/kitten/*.webp, 여기도 #pcat 대신
   캣타워(2026-12-17 지희 · 그림 동생): 창고 「장식」의 캣타워를 꺼내 두면 가끔 웅크렸다(crouch) 포물선으로 폴짝(jump_air) 발판에 올라가 앉거나 자고,
   받침에 앉아 매달린 장난감을 앞발로 톡톡(bat_loop) 쳐서 흔들어요. 장난감(cattoy.png)은 따로 그려 매다는 점을 축으로 흔들려요. 장난감을 톡 해도 흔들리고 고양이가 놀러 와요 */
(function(){
'use strict';
const CFG={bear:{dir:'room7/kitten/',v:2,size:.287,fl:[70,95],y0:[80,88],ys:[76,93]},
  bw:{dir:'room2/kitten/',v:1,size:.32,fl:[86,97],y0:[88,94],ys:[86,96],
    wide:{fl:[70,95],y0:[80,88],ys:[76,93]}},
  warm:{dir:'room6/kitten/',v:1,size:.26,fl:[76,97],y0:[80,92],ys:[78,95]},
  /* 폭닥고양이 방 회색 고양이(2026-12-17 동생 v2): 들어 올린 귀·두 발 서기 꼬리가 기존 칸 밖이라 (10,80)~(470,456)으로 조금 넓게 잘라요. 바닥은 77%부터 */
  cat:{dir:'room3/kitten/',v:1,size:.26,fl:[81,97],y0:[84,93],ys:[82,95],crop:[10,80,470,456],
    wide:{fl:[66,96],y0:[74,90],ys:[68,94]}},
  /* 세이지방 턱시도 고양이(2026-12-17 동생 room4 최종본): 지금 다니던 고양이(#pcat)와 같은 크기(.19). 걸음 폭이 달라서 tr(한 주기 183.5px).
     잠·기지개·두 발 서기는 동생이 반복 그림만 줘서 앞뒤는 웅크리기(crouch)로 이어요. 들어 올릴 땐 두 발 선 그림(held = rise 앞 16장) */
  /* 고양이카페 모카(2026-12-18 동생 room9 교체본, 지희 OK): 그동안 돌아다니는 고양이가 없던 방. 걸음 한 주기 201.6px. 바닥은 67%부터.
     잠·기지개·옆으로 서기는 반복 그림만 와서 앞뒤는 웅크리기(crouch)로 이어요. 카운터에서 자는 모카(xcat 장식)는 이 고양이가 다닐 땐 숨겨요(꾸미기 중엔 보여요) */
  /* 모카 v5(2026-12-19 동생): 잠들기·자는 반복·깨기, 기지개 시작·반복·끝, 들어 올리기(대롱대롱) 7장을 새 그림으로. 들어 올릴 때 잡는 점은 목덜미(227,166).
     옆으로 서기 시작·끝(rise·rise_end)은 가운데 장들이 작게 그려져 와서 머리 크기 기준으로 키워(3~8번 ×1.10, 9~11번 ×1.05) 넣었어요.
     지희가 화면에서 보고 정하기로 해서(12-19) 지금은 설 때마다 새 그림과 예전 웅크리기(rise_b·rise_end_b)를 번갈아 보여요(alt) */
  cafe:{dir:'room9/kitten/',v:3,size:.27,tr:201.61,fl:[78,96],y0:[82,92],ys:[79,95],hideK:'xcat',grab:[227,166],alt:1},
  /* 유럽 공주 방 공주냥이(2026-12-19 동생 rose-v3, 지희 OK): 다른 방과 같은 틀(30동작 464장)로 다시 받아서 자세 그림 23장짜리 임시판을 갈았어요.
     - 걸음 한 주기 135px, 자르는 칸 (6,72)~(474,468). 두 발 서기 자리엔 그루밍(groom_*), 톡 하면 앞발을 바닥에 붙이고 앉아 눈만 깜빡여요.
     - 이제 들어 올리기·가구 위(침대·소파·낮은 테이블·긴 수납장)·캣타워·실뭉치 굴리기가 다 돼요. 밥은 방의 밥그릇에서 먹어요.
     - 캣타워 장난감은 타워 그림의 줄 끝에 따로 매달아 흔들려요. 고양이는 아래 발판 오른쪽 끝에 앉아서 쳐요(바닥 받침에선 발이 안 닿아요) */
  eu:{dir:'room10/kitten/',v:2,size:.24,tr:135,fl:[76,96],y0:[80,92],ys:[78,95],crop:[6,72,474,468]},
  sage:{dir:'room4/kitten/',v:2,size:.25,tr:183.51,fl:[85,97],y0:[87,94],ys:[86,96],/* 2026-12-18 지희 "작아지는 버섯을 먹었나": .19 → .25(다른 방 고양이만큼), 자는 그림은 1.3배로 다시 만들었어요 */
    wide:{fl:[66,96],y0:[74,90],ys:[68,94]}}};/* 세이지 넓은 방도 바닥선 61%(2026-12-17 지희) *//* 폭닥고양이 넓은 방은 바닥선을 곰 방처럼 61%로 올렸어요(2026-12-17 지희) *//* 따뜻한 방 치즈 고양이(2026-12-17 동생 최종본): 바닥은 72%부터 *//* 흑백 넓은 방은 바닥선을 곰 방처럼 61%로 올렸어요(2026-12-16 지희) */
const CFn=()=>CF.wide&&window.CTWWide&&CTWWide.on&&CTWWide.on()?Object.assign({},CF,CF.wide):CF;
const SND='room7/kitten/',SV='?v=2';
let DIR='room7/kitten/',V='?v=2',CF=CFG.bear;
const COLS=18;/* 그림 한 장 너비를 4050px 안으로(폰 그래픽 한도 4096): 18칸마다 다음 줄 */
let altB=true;/* 처음 설 때는 새 그림부터 */
const N={rise_b:14,rise_end_b:14,idle:1,walk:20,sleep:18,sleep_loop:48,wake:18,stretch:15,stretch_loop:18,stretch_end:15,rise:14,rise_loop:24,rise_end:14,held:16,land:12,
  /* 놀이 그림(2026-12-17 동생 room*-play · cat-front-tower-final · cat-side-v4 · paw-roll-v5, 지희 OK) */
  front_rise:14,front_rise_loop:24,front_end:14,sit:1,sit_loop:24,hop_down:12,eat_start:10,eat_loop:20,eat_end:10,crouch:8,jump_air:6,bat_loop:24,pounce:12,paw_roll:16,pick:8,carry_walk:20,drop:8};
const CORE=['idle','walk','sleep','sleep_loop','wake','stretch','stretch_loop','stretch_end','rise','rise_loop','rise_end','held','land','front_rise','front_rise_loop','front_end','sit','sit_loop','hop_down'];/* 처음에 미리 받는 그림. 나머지(밥·털실·캣타워)는 쓸 때 받아요 */
let PJ=null;/* 방마다 kitten/play.json: 가구 윗면·캣타워·밥그릇·입/앞발 좌표(동생) */
let P=null;/* 가구 위에 올라가 있으면 {f} */
let CW=450,CH=366,AX=225,AY=358,GX=239,GY=128;/* 원본 화소 기준(자른 칸). 스킨마다 자르는 칸이 다르면 CFG.crop */
function setCrop(c){c=c||[15,90,465,456];CW=c[2]-c[0];CH=c[3]-c[1];AX=240-c[0];AY=448-c[1];GX=254-c[0];GY=218-c[1]}
let SIZE=.287;/* 원본 480칸이 방 너비에서 차지하는 비율 */
let WALK=122.7*SIZE/480*100;/* 걷기 한 주기(1초)에 방 너비의 몇 %를 가나: 발이 안 미끄러지게(동생 기준) */
let FL=[70,95];/* 발이 닿는 바닥 높이 범위(방 높이 %) — 곰 방 바닥은 62%부터 */
let room,el,sp,hit,st=null,kx=50,ky=84,dir=-1,seq=[],last=0,acc=0,raf=0,on=false;
let oP=0,G=null,oT=0,fy=84,eatClick=0,purrAt=0,heartAt=0,fall=null;
const A={},IM={};/* 그림을 미리 받아 풀어 두고 붙잡아 둬요(동작이 바뀔 때 깜빡이지 않게) */
function snd(n){try{let a=A[n];if(!a){a=A[n]=new Audio(SND+n+'.mp3'+SV);a.preload='auto';a.volume=.8}a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
const rnd=(a,b)=>a+Math.random()*(b-a);
/* 다닐 수 있는 가로 범위: 몸 반쪽만큼 안쪽이라 양쪽 끝에서 안 잘려요(넓은 방은 -50~150%) */
function xr(){const w=window.CTWWide&&CTWWide.on&&CTWWide.on(),m=Math.round(205*SIZE/480*100);return w?[-50+m,150-m]:[m,100-m]}
/* ---- 동작 ---- */
function load(m){if(!IM[m]&&N[m]){const i=new Image();i.src=DIR+m+'.webp'+V;IM[m]=i;try{i.decode&&i.decode().catch(()=>{})}catch(e){}}}
function play(m,opt){load(m);st=Object.assign({m,f:0,n:N[m],loop:0},opt||{});acc=0;draw()}
function then(list){seq=list.slice();nextSeq()}
function nextSeq(){const s=seq.shift();if(!s){idle();return}if(typeof s==='function'){s();return}play(s[0],{loop:s[1]||0})}
function idle(ms){play(P?'sit':'idle',{hold:ms!=null?ms:rnd(1200,3200)})}
/* ---- 앞뒤 순서 ---- */
function kb(x,y){const c=scale(),W=room.offsetWidth||1,H=room.offsetHeight||1,w=CW*c/W*100,h=CH*c/H*100,l=x-AX*c/W*100,t=y-AY*c/H*100;return [l+w*.14,t+h*.34,w*.74,h*.66]}
function items(){const C=window.CTWRoom;if(!C||!C.L)return [];return C.L.filter(f=>f.el&&f.el.parentNode===room&&!C.hid(f)&&f.el.style.display!=='none')}
function ov(a,b){return Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]))}
const FR=new Set();/* 지금 고양이를 가리는 물건: 발이 물건 아래 끝 근처를 오갈 때 깜빡이지 않게 0.8% 여유 */
/* 낮은 물건(쿠션·방석·밥그릇처럼 고양이 키의 0.85배보다 낮은 것)은 고양이를 가리지 않아요: 뒤로 지나가면 다리가 잘려 보여서(2026-12-18 지희) */
function low(b){return b[3]<CH*scale()/(room.offsetHeight||1)*100*.85}
function fronts(x,y,keep,ex){const k=kb(x,y),C=CTWRoom;return items().filter(f=>{if(f===ex||(f.zb||0)<=-50)return false;const b=C.boxOf(f),bt=b[1]+b[3];if(low(b))return false;return (keep&&FR.has(f)?bt>y-.8:bt>y+.8)&&ov(k,b)>0})}
function occluded(x,y){const k=kb(x,y),A=k[2]*k[3]||1,C=CTWRoom;return fronts(x,y).some(f=>ov(k,C.boxOf(f))/A>.25)}
function order(){if(!el)return;if(st&&(st.m==='held'||fall&&!fall.hit)){el.style.zIndex='30';return}el.style.zIndex='';
  /* 밥 먹는 동안엔 그릇 바로 앞(위)에: 얼굴이 사료 더미에 안 묻혀요(2026-12-17 지희) */
  if(T&&T.kind==='feed'&&T.eating&&T.bowl&&T.bowl.el&&T.bowl.el.parentNode===room){if(T.bowl.el.nextSibling!==el)room.insertBefore(el,T.bowl.el.nextSibling);return}
  /* 가구 위에선 그 가구와 그 위에 올려 둔 물건(일기장·시계·컵…)보다 앞에 그려요. 가구보다 더 앞(아래 끝이 더 아래)에 있는 큰 물건만 고양이를 가려요(2026-12-18 지희: 책상 위 물건에 고양이가 가려져요) */
  if(P&&P.f.el&&P.f.el.parentNode===room){const a=P.f.k==='cattower'&&TOY&&TOY.parentNode===room?TOY:P.f.el,C=CTWRoom,pb=C.boxOf(P.f),bot=pb[1]+pb[3],k=kb(kx,ky);
    const after=n=>!!(a.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_FOLLOWING);
    const ovl=items().filter(f=>f!==P.f&&(f.zb||0)>-50&&after(f.el)&&ov(k,C.boxOf(f))>0);
    let node=null;ovl.forEach(f=>{const b=C.boxOf(f);if(!low(b)&&b[1]+b[3]>bot+.8&&(!node||(node.compareDocumentPosition(f.el)&Node.DOCUMENT_POSITION_PRECEDING)))node=f.el});
    if(node){if(el.nextSibling!==node)room.insertBefore(el,node);return}
    if(!after(el)||ovl.some(f=>el.compareDocumentPosition(f.el)&Node.DOCUMENT_POSITION_FOLLOWING))room.appendChild(el);return}
  const F=fronts(kx,ky,1);FR.clear();F.forEach(f=>FR.add(f));let node=null;F.forEach(f=>{if(!node||(node.compareDocumentPosition(f.el)&Node.DOCUMENT_POSITION_PRECEDING))node=f.el});/* 앞에 있는 물건 중 DOM에서 제일 먼저 오는 것 바로 앞에 */
  if(node){if(el.nextSibling!==node)room.insertBefore(el,node);return}
  const k=kb(kx,ky),C=CTWRoom,B=items().filter(f=>ov(k,C.boxOf(f))>0);if(B.some(f=>el.compareDocumentPosition(f.el)&Node.DOCUMENT_POSITION_FOLLOWING))room.appendChild(el)}
/* 빈 자리(가구에 안 가려지는 곳) 찾기. far면 지금 자리에서 멀리 */
function spot(far){const R=xr();let best=null;for(let i=0;i<14;i++){const x=rnd(R[0],R[1]),y=Math.random()<.5?ky:rnd(CFn().ys[0],CFn().ys[1]),d=Math.abs(x-kx);if(far&&d<22)continue;if(!far&&d<10)continue;const ok=!occluded(x,y);if(ok)return [x,y];if(!best)best=[x,y]}return best||[Math.max(R[0],Math.min(R[1],kx+(kx<50?30:-30))),ky]}
function walkTo(p){if(!p){idle();return}dir=p[0]>kx?1:-1;play('walk',{tx:p[0],ty:p[1]})}
function choose(){if(busy())return;const r=Math.random();
  /* 가구 위: 앉아서 꼬리 살랑 · 가끔 자고 · 잠시 뒤 뛰어내려요 */
  if(P&&P.f.k==='cattower'){towerChoose(r);return}
  if(P){P.n=(P.n||0)+1;if(P.n>2&&r<.45||P.n>5){then([['hop_down'],hopOff]);return}if(r<.75){then([['sit_loop',2+Math.floor(rnd(0,3))]]);return}then([['sleep'],['sleep_loop',2+Math.floor(rnd(0,2))],['wake']]);return}
  if(r<.22&&Date.now()-twAt>15000&&goTower(Math.random()<.55?'bat':'up'))return;
  if(r<.55||(r<.9&&occluded(kx,ky))){walkTo(spot(false));return}
  if(r<.75){then([['sleep'],['sleep_loop',2+Math.floor(rnd(0,3))],['wake'],()=>{if(Math.random()<.4)then([['stretch'],['stretch_loop'],['stretch_end']]);else idle()}]);return}
  if(r<.9){then([['stretch'],['stretch_loop'],['stretch_end']]);return}
  /* 견주어 보기(CFG.alt): 설 때마다 새 그림(rise)과 예전 웅크리기(rise_b)를 번갈아 보여요. 지희가 고르면 하나만 남겨요 */
  if(CF.alt)altB=!altB;const ab=CF.alt&&altB?'_b':'';
  then([['rise'+ab],['rise_loop'],['rise_end'+ab]])}
function busy(){return !!(T&&T.on)||!!J}/* 밥 먹기·털실 놀이 중 */
function step(dt){if(!st)return;
  if(st.m==='idle'||st.m==='sit'&&st.hold!=null){st.hold-=dt;if(st.hold<=0&&!G)choose();return}
  if(st.m==='walk'||st.m==='carry_walk'){const W=room.offsetWidth||1,H=room.offsetHeight||1,ty=st.ty!=null?st.ty:ky,px=(st.tx-kx)/100*W,py=(ty-ky)/100*H,L=Math.hypot(px,py),d=WALK/100*W*dt/1000;if(Math.abs(px)>2)dir=px>0?1:-1;if(L<=d){kx=st.tx;ky=ty;const cb=st.cb;if(cb){st.cb=null;cb()}else idle(rnd(700,1600));return}kx+=px/L*d/W*100;ky+=py/L*d/H*100}
  if(st.mv){const k=Math.min(1,dt/Math.max(1,st.mv.t));kx+=(st.mv.x-kx)*k;ky+=(st.mv.y-ky)*k;st.mv.t=Math.max(1,st.mv.t-dt)}/* 달려들기처럼 그 자리에서 조금 옮겨 가는 동작 */
  acc+=dt;while(acc>=50){acc-=50;st.f++;
    if(st.f>=st.n){
      if(st.m==='walk'||st.m==='carry_walk'||st.m==='held'){st.f=0;continue}
      if(st.purr){if(st.m==='sleep'){play('sleep_loop',{purr:1});return}st.f=0;continue}
      if(st.loop>1){st.loop--;st.f=0;continue}
      st.f=st.n-1;nextSeq();return}}}
/* ---- 그리기 ---- */
function scale(){return room.offsetWidth*SIZE/480}
function draw(){if(!st||!el)return;const c=scale(),m=st.m,n=N[m];
  /* 다음 동작 그림이 아직 안 풀렸으면 하던 그림의 마지막 칸을 잠깐 더 보여 줘요 */
  const ready=!IM[m]||IM[m].complete&&IM[m].naturalWidth>0;
  const cols=Math.min(n,COLS),rows=Math.ceil(n/cols);
  if(sp.dataset.m!==m&&ready){sp.dataset.m=m;sp.style.backgroundImage='url('+DIR+m+'.webp'+V+')';sp.style.backgroundSize=(cols*100)+'% '+(rows*100)+'%'}
  if(sp.dataset.m===m){const f=Math.min(st.f,n-1),cx=f%cols,cy=Math.floor(f/cols);sp.style.backgroundPosition=(cols>1?cx/(cols-1)*100:0)+'% '+(rows>1?cy/(rows-1)*100:0)+'%'}
  el.style.width=CW*c+'px';el.style.height=CH*c+'px';
  const W=room.offsetWidth,H=room.offsetHeight;
  el.style.left=(kx/100*W-AX*c)+'px';el.style.top=(ky/100*H-AY*c)+'px';
  sp.style.transform=dir>0?'scaleX(-1)':'';
  hit.className='hit'+(m==='held'||m.indexOf('rise')===0||m.indexOf('front')===0?' tall':'');
  if(BB)placeBubble();if(T&&T.on)yarnFrame()}
function tick(t){raf=requestAnimationFrame(tick);const dt=Math.min(100,t-(last||t));last=t;
  if(!room||!el)return;const ed=room.classList.contains('fedit');toyTick(dt,ed);
  if(CF.baked){const bf=window.CTWRoom&&CTWRoom.L.find(q=>q.k==='catbowl');if(bf&&bf.el){const v=st&&/^eat_/.test(st.m)?'hidden':'';if(bf.el.style.visibility!==v)bf.el.style.visibility=v}}/* 그림에 밥그릇이 그려져 있으면 먹는 동안 방의 밥그릇은 숨겨요 */
  if(CF.hideK){const hf=window.CTWRoom&&CTWRoom.L.find(q=>q.k===CF.hideK);if(hf&&hf.el){const v=ed?'':'hidden';if(hf.el.style.visibility!==v)hf.el.style.visibility=v}}/* 장식 고양이는 꾸미기 중에만 */
  if(ed){if(el.style.display!=='none'){el.style.display='none';if(G)cancelG();hideBubble();stopPlay();if(J){J=null;P=null;idle()}}return}else if(el.style.display==='none')el.style.display='';
  if(room.offsetParent===null)return;
  oT+=dt;if(oT>200){oT=0;order()}
  if(fall){fallStep(dt);draw();return}
  if(J){jumpStep(dt);step(dt);draw();return}
  if(P){oP+=dt;if(oP>200){oP=0;keepPerch()}}
  else if(st&&st.m!=='held'){const f=CFn().fl;if(ky<f[0]-.5||ky>f[1]+.5)ky=Math.max(f[0],Math.min(f[1],ky))}/* 넓은 방을 켜고 끄면 바닥 높이가 달라져요 */
  step(dt);draw()}
/* ---- 하트 ---- */
function heart(){const c=scale(),W=room.offsetWidth,H=room.offsetHeight,h=document.createElement('span');h.className='ctwKitHeart';h.textContent='♥';
  h.style.left=(kx/100*W+dir*-40*c+rnd(-30,30)*c)+'px';h.style.top=(ky/100*H-210*c)+'px';h.style.fontSize=Math.max(17,82*c*rnd(.85,1.2))+'px';h.style.color=['#ff8fb1','#ffb3c7','#f7a3d8'][Math.floor(rnd(0,3))];h.style.setProperty('--dx',rnd(-24,24)+'px');
  room.appendChild(h);setTimeout(()=>h.remove(),1300)}
/* ---- 손가락 ---- */
function toRoom(x,y){const r=room.getBoundingClientRect();return [(x-r.left)/r.width*100,(y-r.top)/r.height*100]}
function held(x,y){const c=scale(),W=room.offsetWidth,H=room.offsetHeight,p=toRoom(x,y);const gx=dir>0?CW-GX:GX;
  kx=p[0]+(AX-gx)*c/W*100;ky=p[1]+(AY-GY)*c/H*100}
function cancelG(){if(!G)return;clearTimeout(G.t);if(G.mode==='lift')drop();else if(G.mode==='rub')endRub();G=null}
const REST=/^(idle|sleep|sleep_loop|stretch|stretch_loop|stretch_end)$/;
/* 쉬는 고양이 곁을 건드리면(기능 소품을 쓰려고 누르면) "냐" 하고 일어나 딴 데로 가요. 누른 물건은 그대로 열려요 */
function shoo(){if(!st||fall||busy())return;snd('meow_greet');if(P){seq=[];then(/^sleep/.test(st.m)?[['wake'],['hop_down'],hopOff]:[['hop_down'],hopOff]);return}const sl=/^sleep/.test(st.m);seq=[];const go=()=>walkTo(spot(true));if(sl)then([['wake'],go]);else go()}
function down(e){if(!el||el.style.display==='none'||e.button>0||G)return;const h=e.target&&e.target.closest&&e.target.closest('#ctwKit .hit');
  if(!h){if(st&&REST.test(st.m)&&!st.purr&&e.target&&room.contains(e.target)){const p=toRoom(e.clientX,e.clientY),k=kb(kx,ky),m=4;if(p[0]>k[0]-m&&p[0]<k[0]+k[2]+m&&p[1]>k[1]-m&&p[1]<k[1]+k[3]+m)shoo()}return}
  e.stopPropagation();e.preventDefault();eatClick=Date.now()+700;fall=null;
  G={id:e.pointerId,x0:e.clientX,y0:e.clientY,lx:e.clientX,mv:0,mode:null,sx:0};
  if(!CF.noLift)G.t=setTimeout(()=>{if(G&&!G.mode&&G.mv<12){G.mode='lift';stopPlay();J=null;hideBubble();fy=P?(surf(P.f,P.pi)||{bot:ky}).bot+2:ky;P=null;try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}seq=[];play('held');held(G.lx,G.ly||G.y0);draw();order()}},380)}
function move(e){if(!G||e.pointerId!==G.id)return;e.stopPropagation();e.preventDefault();
  const dx=e.clientX-G.lx;G.mv+=Math.abs(dx)+Math.abs(e.clientY-(G.ly||G.y0));G.lx=e.clientX;G.ly=e.clientY;
  if(G.mode==='lift'){held(e.clientX,e.clientY);return}
  if(!G.mode&&G.mv>12){if(J){G=null;return}G.mode='rub';clearTimeout(G.t);stopPlay();hideBubble();seq=[];play('sleep',{purr:1})}
  if(G.mode==='rub'){const nw=Date.now();if(Math.abs(dx)>1&&nw-heartAt>200){heartAt=nw;heart()}if(nw-purrAt>2600){purrAt=nw;snd('meow_purr')}}}
function up(e){if(!G||e.pointerId!==G.id)return;e.stopPropagation();e.preventDefault();clearTimeout(G.t);const g=G;G=null;eatClick=Date.now()+700;
  if(g.mode==='lift'){drop();return}
  if(g.mode==='rub'){endRub();return}
  /* 톡: 두 발로 서서 반겨요. 자고 있었으면 "냐" 하고 일어나 딴 데로 */
  if(st&&/^sleep/.test(st.m)&&!st.purr){shoo();return}
  if(busy())return;snd('meow_greet');then([['front_rise'],['front_rise_loop'],['front_end']]);bubble()}/* 톡: 정면을 보고 앉아 앞발 까딱 + 「밥 주기」「놀아 주기」 말풍선 3초(2026-12-17 지희) */
function endRub(){then([['wake'],()=>idle(rnd(900,1800))])}
function drop(){snd('meow_drop');const R=xr();FL=CFn().fl;kx=Math.max(R[0],Math.min(R[1],kx));
  const to=ky<FL[0]?Math.max(FL[0],Math.min(FL[1],fy)):Math.min(FL[1],ky);
  /* 침대·탁자·책상·소파·방석 위에 놓으면 그 윗면에 내려앉아요(2026-12-17 지희, 윗면 좌표: 동생) */
  const S0=surfAt(kx,ky,Math.max(to,ky));if(S0){P={f:S0.f,n:0,pi:S0.pi||0};fall={y0:ky,y:S0.y,v:0,t:0,hit:false,perch:1};play('land');st.f=0;return}
  P=null;fall={y0:ky,y:to,v:0,t:0,hit:false};play('land');st.f=0}
/* ---- 가구 위 ---- */
/* 가구 윗면을 방 % 좌표로: 그림 실제 크기(요소 상자)에 동생이 잡은 원본 픽셀 윗면을 비례해서. 돌린 가구는 안 올라가요 */
function surf(f,pi){if(f&&f.k==='cattower'){const a=towerPlats(f);return a?a[pi||0]||null:null}const d=PJ&&PJ.surfaces&&PJ.surfaces[f.k];if(!d||!f.el||f.el.style.display==='none')return null;const C=CTWRoom;if(C.hid(f)||((C.S[f.k]||{}).r||0))return null;
  const im=f.el.querySelector('img')||f.el,r=im.getBoundingClientRect(),R0=room.getBoundingClientRect();if(!r.width||!R0.width)return null;
  const l=(r.left-R0.left)/R0.width*100,t=(r.top-R0.top)/R0.height*100,w=r.width/R0.width*100,h=r.height/R0.height*100;
  return {f,x1:l+d[3]/d[0]*w,x2:l+d[4]/d[0]*w,y:t+d[2]/d[1]*h,bot:t+h}}
function surfAt(x,y,yMax){let best=null;items().forEach(f=>{(f.k==='cattower'?towerPlats(f)||[]:[surf(f)]).forEach(s=>{if(!s)return;if(x<s.x1||x>s.x2)return;if(s.y<y-4||s.y>yMax+6)return;if(!best||s.y<best.y)best=s})});return best}
function keepPerch(){if(!P||fall||J||st&&st.m==='held')return;const s=surf(P.f,P.pi);if(!s||kx<s.x1-1.5||kx>s.x2+1.5){P=null;const R=xr();kx=Math.max(R[0],Math.min(R[1],kx));fall={y0:ky,y:Math.max(FL[0],Math.min(FL[1],ky+6)),v:0,t:0,hit:false};seq=[];play('land');st.f=0;return}ky=s.y}
/* 뛰어내리기: hop_down 다음 가구 앞 바닥으로 톡 */
function hopOff(){const s=P&&surf(P.f,P.pi);FL=CFn().fl;const R=xr();P=null;kx=Math.max(R[0],Math.min(R[1],kx+dir*3));
  const to=Math.max(FL[0],Math.min(FL[1],(s?s.bot:ky)+rnd(1.5,4)));fall={y0:ky,y:to,v:0,t:0,hit:false};play('land');st.f=0}
/* 낙하: 방 높이 %로 중력. 닿기 0.2초 전부터 land 01~04, 닿으면 05 + "톡", 그 뒤 06~11 → 가만히 */
function fallStep(dt){const s=dt/1000;if(!fall.hit){fall.v+=420*s;ky=Math.min(fall.y,ky+fall.v*s);
    const rest=(fall.y-ky)/Math.max(1,fall.v);st.f=rest>.2?0:Math.min(4,1+Math.floor((.2-rest)/.05));
    if(ky>=fall.y){fall.hit=true;fall.t=0;st.f=5;snd('land');order()}return}
  fall.t+=dt;st.f=5+Math.floor(fall.t/50);if(st.f>=N.land){const pc=fall.perch;fall=null;if(pc&&P)then([['sit_loop',2+Math.floor(rnd(0,2))]]);else idle(rnd(900,1800))}}
/* ---- 놀이 2: 말풍선 · 밥 주기 · 털실 (2026-12-17 지희 · 그림 동생) ----
   톡 하면 3초 동안 「밥 주기」「놀아 주기」. 밥 주기: 방에 꺼내 둔 밥그릇에 사료가 담기고 고양이가 걸어가 오물오물(사료통을 눌러도 같아요).
   놀아 주기: 털실이 데굴 → 달려들기 → 앞발로 두 번 굴리기 → 입에 물고 걷다가 → 내려놓기. 기록은 안 남겨요 */
let BB=null,bbT=0,T=null;
function hideBubble(){clearTimeout(bbT);if(BB){BB.remove();BB=null}}
function bubble(){hideBubble();if(!room)return;const b=document.createElement('div');b.id='ctwKitBub';b.setAttribute('role','group');b.setAttribute('aria-label',tr('고양이와 놀기'));
  b.innerHTML='<button type="button" data-a="feed"><img src="assets/i/catplay/feed.png?v=1" alt=""><span>'+tr('밥 주기')+'</span></button><button type="button" data-a="play"><img src="assets/i/catplay/play.png?v=1" alt=""><span>'+tr('놀아 주기')+'</span></button>';
  ['pointerdown','pointerup','touchstart','touchend','contextmenu'].forEach(t=>b.addEventListener(t,e=>e.stopPropagation()));
  b.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();const a=e.target.closest('[data-a]');if(!a)return;hideBubble();if(a.dataset.a==='feed')feed();else yarnPlay()});
  room.appendChild(b);BB=b;placeBubble();bbT=setTimeout(hideBubble,3000)}
const tr=t=>window.CTWI18N&&CTWI18N.t?CTWI18N.t(t):t;
function placeBubble(){if(!BB||!el)return;const c=scale(),W=room.offsetWidth,H=room.offsetHeight;BB.style.left=(kx/100*W)+'px';BB.style.top=(ky/100*H-(AY-60)*c)+'px'}
function itemK(k){const C=window.CTWRoom;return C&&C.L?items().find(f=>f.k===k):null}
function rectOf(f){const im=f.el.querySelector('img')||f.el,r=im.getBoundingClientRect(),R0=room.getBoundingClientRect();return {l:(r.left-R0.left)/R0.width*100,t:(r.top-R0.top)/R0.height*100,w:r.width/R0.width*100,h:r.height/R0.height*100}}
function toast2(m){try{window.toast&&toast(m)}catch(e){}}
function stopPlay(){if(!T)return;const t=T;T=null;if(t.bowl)bowlSet(t.bowl,false);if(t.ball){const b=t.ball;b.style.opacity='0';setTimeout(()=>b.remove(),400)}}
function bowlSet(f,full){const im=f.el&&f.el.querySelector('img');if(!im)return;const src=im.getAttribute('src')||'',want=full?'catbowl-full.png':'catbowl.png';if(!src.split('?')[0].endsWith('/'+want))im.setAttribute('src',src.replace(/catbowl(-full)?\.png/,want))}
/* 가구 위면 먼저 뛰어내리고 나서 */
function ground(next){if(!P){next();return}seq=[];then([['hop_down'],()=>{hopOff();const w=()=>{if(fall){setTimeout(w,120);return}next()};setTimeout(w,120)}])}
function feed(){const f=itemK('catbowl');if(!f){toast2(tr('창고 「장식」에서 고양이 밥그릇을 꺼내 주세요'));return}
  stopPlay();seq=[];T={on:1,kind:'feed',bowl:f};bowlSet(f,true);snd('meow_greet');
  ground(()=>{if(!T||T.kind!=='feed')return;const r=rectOf(f),pj=PJ&&PJ.bowlFood||[150,53],c=scale(),W=room.offsetWidth,H=room.offsetHeight;
    const bw=PJ&&PJ.bowlWH||[300,196],fx=r.l+pj[0]/bw[0]*r.w,fy2=r.t+pj[1]/bw[1]*r.h;dir=kx>fx?-1:1;const mouth=(PJ&&PJ.points.eat_loop&&PJ.points.eat_loop[0].mouth)||[104,414];
    const tx=fx-dir*(mouth[0]-240)*c/W*100*-1,ty=fy2+(448-mouth[1])*c/H*100;const R=xr();
    const go=[Math.max(R[0],Math.min(R[1],tx)),ty];T.eatAt=go;
    play('walk',{tx:go[0],ty:go[1],cb:()=>{if(!T||T.kind!=='feed')return;dir=fx<kx?-1:1;T.eating=1;order();seq=[];then([['eat_start'],['eat_loop',3],['eat_end'],()=>{bowlSet(f,false);snd('meow_purr');heart();T=null;idle(rnd(900,1600))}])}})})}
/* 털실: 방 % 좌표의 공 하나. 고양이가 앞발로 밀 때만 굴러가요(당길 땐 안 따라와요) */
function ballEl(){const b=document.createElement('img');b.className='ctwKitYarn';b.alt='';b.src=DIR+'yarn.png'+V;room.appendChild(b);return b}
function yarnD(){return (PJ&&PJ.yarnD||51)*scale()}/* 털실 지름(px) */
function ballDraw(){if(!T||!T.ball)return;const W=room.offsetWidth,H=room.offsetHeight,d=yarnD(),b=T.ball;b.style.width=b.style.height=d+'px';b.style.left=(T.bx/100*W-d/2)+'px';b.style.top=(T.by/100*H-d)+'px';b.style.transform='rotate('+(T.rot||0)+'deg)';b.style.opacity=T.hide?'0':'1'}
function roll(dx){const W=room.offsetWidth;T.bx+=dx;T.rot=(T.rot||0)+dx/100*W/(yarnD()/2)*57.3*(dx<0?1:1)}
function pt(m,i,k){const a=PJ&&PJ.points&&PJ.points[m];const q=a&&a[Math.min(i,a.length-1)];return q&&q[k]}
/* 원본 480칸 왼쪽 보기 좌표 → 방 % (오른쪽 보기면 좌우 반전) */
function cp(x,y){const c=scale(),W=room.offsetWidth,H=room.offsetHeight;return [kx+(dir<0?(x-240):(240-x))*c/W*100,ky+(y-448)*c/H*100]}
function yarnFrame(){if(!T||T.kind!=='yarn'||!st)return;const m=st.m,i=st.f;
  if(m==='paw_roll'){const p=pt('paw_roll',i,'paw');if(p){const pp=cp(p[0],p[1]),r=yarnD()/2/room.offsetWidth*100;const want=pp[0]+(dir<0?-r:r);if(dir<0?want<T.bx:want>T.bx)roll(want-T.bx)}}
  if(m==='pick'||m==='carry_walk'||m==='drop'){const bk=pt(m,i,'baked');const y=pt(m,i,'yarn');T.hide=!!bk;if(y&&!bk){const q=cp(y[0],y[1]);T.bx=q[0];T.by=ky}}
  ballDraw()}
function yarnPlay(){stopPlay();seq=[];const R=xr();if(!PJ)return;
  if(CF.baked){/* 실뭉치가 그림에 그려져 있는 고양이: 공 없이 노는 그림만 */T={on:1,kind:'yarn'};snd('meow_greet');const R0=xr();if(kx<R0[0]+12)dir=1;else if(kx>R0[1]-12)dir=-1;
    then([['pounce'],['paw_roll',3],['pounce'],['paw_roll',2],()=>{T=null;snd('meow_purr');idle(rnd(900,1600))}]);return}
  ground(()=>{const W=room.offsetWidth;T={on:1,kind:'yarn',ball:ballEl(),rot:0};
    /* 고양이 앞쪽 바닥에 털실이 데굴데굴 */
    if(kx<R[0]+25)dir=1;else if(kx>R[1]-25)dir=-1;const ahead=dir*rnd(16,22);T.bx=kx+ahead;T.by=ky;ballDraw();snd('meow_greet');
    rollTo(kx+ahead+dir*rnd(5,9),pounceTo)})}
/* 털실이 end까지 데굴데굴(0.7초) */
function rollTo(end,cb){const T0=T;let t=0;const rl=()=>{if(!T||T!==T0)return;t+=16;const dx=(end-T.bx)*.08;roll(dx);ballDraw();if(t<700)setTimeout(rl,16);else cb()};rl()}
function contactX(){/* paw_roll 0번 앞발 끝에 털실이 닿게 고양이 자리 */const p=pt('paw_roll',0,'paw')||[162,432],c=scale(),W=room.offsetWidth,r=yarnD()/2;return T.bx-(dir<0?(p[0]-240-r/c):(240-p[0]+r/c))*c/W*100}
function pounceTo(){if(!T)return;dir=T.bx<kx?-1:1;const R=xr(),x=Math.max(R[0],Math.min(R[1],contactX()));
  seq=[];play('pounce',{mv:{x,y:T.by,t:600}});seq=[['paw_roll'],['paw_roll'],()=>pickUp()]}
function pickUp(){if(!T)return;const y=pt('pick',0,'yarn')||[100,423],c=scale(),W=room.offsetWidth;dir=T.bx<kx?-1:1;const R=xr();
  const x=Math.max(R[0],Math.min(R[1],T.bx-(dir<0?(y[0]-240):(240-y[0]))*c/W*100));
  play('walk',{tx:x,ty:T.by,cb:()=>{if(!T)return;dir=T.bx<kx?-1:1;seq=[];then([['pick'],()=>{const R2=xr(),dx=(Math.random()<.5?-1:1)*rnd(10,16),tx2=kx+dx<R2[0]||kx+dx>R2[1]?kx-dx:kx+dx,sp2=[Math.max(R2[0],Math.min(R2[1],tx2)),ky];play('carry_walk',{tx:sp2[0],ty:sp2[1],cb:()=>{then([['drop'],()=>{if(!T)return;
            /* 한 판 더(2026-12-17 지희: 너무 짧아 배로) — 내려놓은 털실을 앞발로 툭 쳐서 굴리고 다시 달려들어요 */
            if((T.round||1)<2){T.round=2;const R3=xr();let d2=dir*rnd(12,18);if(T.bx+d2<R3[0]+3||T.bx+d2>R3[1]-3)d2=-d2;then([['paw_roll'],()=>{if(T)rollTo(Math.max(R3[0],Math.min(R3[1],T.bx+d2)),pounceTo)}]);return}
            const b=T&&T.ball;T=null;snd('meow_purr');if(b){setTimeout(()=>{b.style.opacity='0';setTimeout(()=>b.remove(),500)},4000)}idle(rnd(900,1600))}])}});if(st.tx!=null)dir=st.tx>kx?1:-1}])}});if(st.tx!=null)dir=st.tx>kx?1:-1}
/* 사료통을 톡 해도 밥 주기 */
function foodTap(e){if(!room||room.classList.contains('fedit')||busy())return;const f=itemK('catfood');if(!f||!e.target||!f.el.contains(e.target))return;e.stopPropagation();e.preventDefault();feed()}
/* ---- 놀이 3: 캣타워 (2026-12-17 지희 · 그림 동생) ----
   발판(동생 tower.platforms 위·아래)과 받침(base: 장난감 밑, 집 오른쪽)을 방 % 좌표로. 타워 그림 상자에 원본 픽셀을 비례해서(크기를 바꿔도 맞아요) */
let J=null,TOY=null,TA=0,TV=0,twAt=0,batF=-1;
function tower(){const f=itemK('cattower');if(!f||!PJ||!PJ.tower)return null;const C=CTWRoom;if((C.S[f.k]||{}).r)return null;return f}
function towerPlats(f){const tw=PJ&&PJ.tower;if(!tw||!f.el||f.el.style.display==='none')return null;const C=CTWRoom;if(C.hid(f)||((C.S[f.k]||{}).r||0))return null;
  const r=rectOf(f);if(!r.w)return null;const sx=r.w/tw.size[0],sy=r.h/tw.size[1],bot=r.t+r.h;
  return tw.platforms.concat(tw.base?[tw.base]:[]).map((p,i)=>({f,pi:i,x1:r.l+p.x1*sx,x2:r.l+p.x2*sx,y:r.t+p.y*sy,bot}))}
/* 장난감 가운데(방 %) */
function toyC(f){const tw=PJ.tower,r=rectOf(f);return [r.l+tw.hang[0]*r.w/tw.size[0],r.t+(tw.hang[1]+(tw.toyC||124.5)*tw.toyScale)*r.h/tw.size[1]]}
/* 받침에서 bat_loop 앞발이 위로 쓸어 올리며 장난감을 지나가게 앉을 자리 */
function batSeat(f){const b=(towerPlats(f)||[])[2];if(!b)return null;const t=toyC(f),c=scale(),W=room.offsetWidth||1,H=room.offsetHeight||1;
  const sw=PJ.batSweep||[2,4],p2=pt('bat_loop',sw[0],'paw')||[154,346],p4=pt('bat_loop',sw[1],'paw')||[124,264];/* 앞발이 쓸어 올리는 칸(방마다 그림이 다르면 play.json batSweep) */
  const y2=b.y+(p2[1]-448)*c/H*100,y4=b.y+(p4[1]-448)*c/H*100,k=Math.max(0,Math.min(1,(t[1]-y2)/((y4-y2)||1))),px=p2[0]+(p4[0]-p2[0])*k;
  const d=t[0]<(b.x1+b.x2)/2?-1:1,x=t[0]-(d<0?(px-240):(240-px))*c/W*100;return {x:Math.max(b.x1,Math.min(b.x2,x)),y:b.y,dir:d}}
/* 장난감: 매다는 점을 축으로 흔들리는 진자. 타워 바로 다음(위)에 그려요 */
function toyTick(dt,ed){const f=PJ&&PJ.tower?itemK('cattower'):null;
  if(!f||(CTWRoom.S[f.k]||{}).r){if(TOY){TOY.remove();TOY=null}return}
  if(!TOY){const im=f.el.querySelector('img'),src=im&&im.getAttribute('src')||'';if(!/cattower\.png/.test(src))return;TOY=document.createElement('img');TOY.className='ctwKitToy';TOY.alt='';TOY.draggable=false;TOY.src=src.replace(/cattower\.png(\?[^#]*)?/,'cattoy.png');TA=0;TV=0;
    TOY.addEventListener('pointerdown',e=>{if(room.classList.contains('fedit'))return;e.stopPropagation();e.preventDefault();eatClick=Date.now()+500;nudgeToy(e.clientX>TOY.getBoundingClientRect().left+TOY.offsetWidth/2?-1:1);if(!busy()&&!P&&!fall&&!G&&st&&st.m!=='held'&&Date.now()-twAt>3000){seq=[];goTower('bat')}})}
  if(f.el.nextSibling!==TOY)room.insertBefore(TOY,f.el.nextSibling);
  TOY.style.pointerEvents=ed?'none':'';
  const s=dt/1000;TV+=(-34*TA-1.6*TV)*s;TA+=TV*s;if(Math.abs(TA)<.05&&Math.abs(TV)<.1){TA=0;TV=0}
  const tw=PJ.tower,r=rectOf(f),W=room.offsetWidth,H=room.offsetHeight,sx=r.w/100*W/tw.size[0],sy=r.h/100*H/tw.size[1],ks=tw.toyScale;
  const nw=(TOY.naturalWidth||104)*ks*sx,nh=(TOY.naturalHeight||176)*ks*sy,px=tw.toyPivot[0]*ks*sx,py=tw.toyPivot[1]*ks*sy;
  TOY.style.width=nw+'px';TOY.style.height=nh+'px';TOY.style.left=(r.l/100*W+tw.hang[0]*sx-px)+'px';TOY.style.top=(r.t/100*H+tw.hang[1]*sy-py)+'px';
  TOY.style.transformOrigin=px+'px '+py+'px';TOY.style.transform='rotate('+TA.toFixed(2)+'deg)';
  /* 고양이 앞발이 맨 위로 올라가는 칸에서 톡 */
  if(st&&st.m==='bat_loop'){const bh=PJ.batHit||[4,16],h=bh.indexOf(st.f)>=0;if(h&&batF!==st.f){batF=st.f;nudgeToy(dir)}else if(!h)batF=-1}}
function nudgeToy(d){TV+=(d<0?1:-1)*rnd(120,170)}/* 왼쪽으로 치면 아래가 왼쪽으로(시계 방향) */
/* 폴짝: 웅크렸다가 포물선으로 날아가 내려앉아요 */
function jumpTo(x,y,cb){load('crouch');load('jump_air');dir=x>kx?1:-1;seq=[];P=null;J={pre:1};
  then([['crouch'],()=>{const d=Math.hypot(x-kx,(y-ky)*1.6);J={x0:kx,y0:ky,x1:x,y1:y,t:0,d:Math.max(380,Math.min(700,d*22)),h:Math.max(5,Math.abs(y-ky)*.35+4),cb};play('jump_air',{loop:999})}])}
function jumpStep(dt){if(J.pre)return;J.t+=dt;const p=Math.min(1,J.t/J.d);kx=J.x0+(J.x1-J.x0)*p;ky=J.y0+(J.y1-J.y0)*p-J.h*4*p*(1-p);
  if(p>=1){const j=J;J=null;kx=j.x1;ky=j.y1;snd('land');j.cb()}}
/* 바닥에서 캣타워로: 받침(장난감 놀이) 또는 발판(앉기·잠) */
function goTower(kind){const f=tower();if(!f)return false;const pl=towerPlats(f);if(!pl)return false;twAt=Date.now();
  let pi,tx,ty;if(kind==='bat'&&!pl[2])kind='up';if(kind==='bat'){const b=batSeat(f);pi=2;tx=b.x;ty=b.y}else{pi=1;const p=pl[1];tx=rnd(p.x1+(p.x2-p.x1)*.3,p.x2-(p.x2-p.x1)*.25);ty=p.y}
  const R=xr();FL=CFn().fl;const side=tx+(kx>tx?1:-1)*rnd(7,11),lx=Math.max(R[0],Math.min(R[1],side)),ly=Math.max(FL[0],Math.min(FL[1],pl[0].bot+rnd(1,3)));
  load('crouch');load('jump_air');load('bat_loop');
  const up=()=>{const g=tower();if(!g||g!==f){idle();return}const p2=towerPlats(f);if(!p2){idle();return}let x=tx,y=p2[pi].y;if(pi===2){const b=batSeat(f);x=b.x;y=b.y}
    jumpTo(x,y,()=>{if(!tower()){keepPerch();idle();return}P={f,pi,n:0};if(pi===2)bat();else then([['sit_loop',2+Math.floor(rnd(0,2))]])})};
  if(P){ground(()=>{walkThen(lx,ly,up)});return true}walkThen(lx,ly,up);return true}
function walkThen(x,y,cb){dir=x>kx?1:-1;if(Math.abs(x-kx)<1.5&&Math.abs(y-ky)<1.5){cb();return}play('walk',{tx:x,ty:y,cb})}
function bat(){const f=P&&P.f;if(!f)return;const b=batSeat(f);if(!b){then([['sit_loop']]);return}kx=b.x;dir=b.dir;seq=[];then([['bat_loop',2+Math.floor(rnd(0,2))],['sit_loop']])}
function towerChoose(r){P.n=(P.n||0)+1;const pi=P.pi||0,f=P.f,pl=towerPlats(f);if(!pl){keepPerch();return}
  if(pi===2){if(P.n>3&&r<.5||P.n>5){then([['hop_down'],hopOff]);return}if(r<.75){bat();return}then([['sit_loop',2]]);return}
  if(P.n>2&&r<.35||P.n>6){then([['hop_down'],hopOff]);return}
  if(pi===1&&r<.3){const p=pl[0];jumpTo(rnd(p.x1+(p.x2-p.x1)*.25,p.x2-(p.x2-p.x1)*.25),p.y,()=>{P={f,pi:0,n:0};then([['sit_loop',2]])});return}
  if(r<.72){then([['sit_loop',2+Math.floor(rnd(0,3))]]);return}
  then([['sleep'],['sleep_loop',2+Math.floor(rnd(0,2))],['wake']])}
/* ---- 시작 ---- */
function css(){if(document.getElementById('ctwKitCss'))return;const s=document.createElement('style');s.id='ctwKitCss';
  s.textContent='#ctwKit{position:absolute;pointer-events:none}'
  +'#ctwKit .sp{position:absolute;inset:0;background-repeat:no-repeat;transform-origin:50% 50%}'
  +'#ctwKit .hit{position:absolute;left:14%;width:74%;top:34%;bottom:0;pointer-events:auto;touch-action:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}'
  +'#ctwKit .hit.tall{top:0}'
  +'#ctwKitBub{position:absolute;z-index:32;transform:translate(-50%,-100%);display:flex;gap:6px;padding:5px;border-radius:18px;background:#FFFAF5;border:1.5px solid #F3A6BF;box-shadow:0 3px 10px rgba(104,83,78,.18);animation:ctwKitB .18s ease-out}'
  +'#ctwKitBub button{display:flex;flex-direction:column;align-items:center;gap:1px;min-width:58px;min-height:52px;padding:3px 4px;border:0;border-radius:13px;background:#fff;color:#68534E;font:inherit;font-size:12px;line-height:1.1;cursor:pointer}'
  +'#ctwKitBub button:active{background:#FFE5EE}#ctwKitBub img{width:30px;height:30px}'
  +'@keyframes ctwKitB{from{opacity:0;transform:translate(-50%,-90%) scale(.9)}to{opacity:1;transform:translate(-50%,-100%)}}'
  +'.ctwKitYarn{position:absolute;z-index:29;pointer-events:none;transition:opacity .4s}'
  +'.ctwKitToy{position:absolute;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}'
  +'.ctwKitHeart{position:absolute;z-index:31;pointer-events:none;line-height:1;text-shadow:0 1px 0 #fff;animation:ctwKitH 1.2s ease-out forwards}'
  +'@keyframes ctwKitH{0%{transform:translate(0,0) scale(.5);opacity:0}15%{opacity:1;transform:translate(0,-8px) scale(1)}100%{transform:translate(var(--dx),-70px) scale(1.1);opacity:0}}';
  document.head.appendChild(s)}
function start(){if(on)return;const C=window.CTWRoom;if(!C||!C.ready)return;const cf=CFG[C.LK];if(!cf)return;on=true;CF=cf;setCrop(cf.crop);if(cf.grab){const c0=cf.crop||[15,90];GX=cf.grab[0]-c0[0];GY=cf.grab[1]-c0[1]}/* 들어 올릴 때 손가락이 잡는 점(그림마다 다르면 CFG.grab) */DIR=cf.dir;V='?v='+cf.v;SIZE=cf.size;WALK=(cf.tr||122.7)*SIZE/480*100;FL=cf.fl;room=C.room;css();
  if(C.LK==='bw'||C.LK==='warm'||C.LK==='cat'||C.LK==='sage'){document.documentElement.classList.add('ctw-kit-pet');const ps=document.createElement('style');ps.textContent='html.ctw-kit-pet #pcat{display:none!important}';document.head.appendChild(ps)}/* 원래 돌아다니던 고양이(#pcat)와 겹치지 않게 */
  el=document.createElement('div');el.id='ctwKit';el.setAttribute('aria-hidden','true');sp=document.createElement('div');sp.className='sp';hit=document.createElement('div');hit.className='hit';el.appendChild(sp);el.appendChild(hit);room.appendChild(el);
  CORE.forEach(load);fetch(DIR+'play.json'+V+'&p=4').then(r=>r.ok?r.json():null).then(j=>{PJ=j}).catch(()=>{});
  const R=xr();kx=rnd(Math.max(R[0],25),Math.min(R[1],75));ky=rnd(CFn().y0[0],CFn().y0[1]);dir=Math.random()<.5?-1:1;idle(rnd(400,1200));
  window.addEventListener('pointerdown',down,true);window.addEventListener('pointermove',move,true);window.addEventListener('pointerup',up,true);window.addEventListener('pointercancel',up,true);
  window.addEventListener('click',e=>{if(Date.now()<eatClick&&!(e.target&&e.target.closest&&e.target.closest('#ctwKitBub'))){e.stopPropagation();e.preventDefault()}},true);
  room.addEventListener('click',foodTap,true);
  ['touchstart','touchmove','contextmenu'].forEach(t=>el.addEventListener(t,e=>{e.stopPropagation();if(t!=='touchstart')e.preventDefault()},{passive:false}));
  raf=requestAnimationFrame(tick)}
let n=0;(function wait(){if(window.CTWRoom&&CTWRoom.ready){start();return}if(++n<120)setTimeout(wait,250)})();
window.CTWKitten={range:()=>xr(),skin:()=>on?Object.keys(CFG).find(k=>CFG[k]===CF):null,get state(){return st&&{m:st.m,f:st.f,kx,ky,dir,fall:!!fall,g:G&&G.mode,perch:P&&P.f.k,pi:P?P.pi||0:null,jump:!!J,play:T&&T.kind,round:T?T.round||1:null,ball:T&&T.ball?{x:T.bx,y:T.by,hide:!!T.hide}:null}},feed:()=>feed(),yarn:()=>yarnPlay(),tower:k=>{seq=[];return goTower(k||'bat')},perch:(k,x)=>{const f=itemK(k),sf=f&&surf(f);if(!sf)return false;J=null;fall=null;seq=[];P={f,n:0,pi:0};kx=x==null?(sf.x1+sf.x2)/2:x;ky=sf.y;idle(60000);draw();order();return true},toy:()=>TOY&&{a:TA,v:TV},plats:()=>{const f=tower();return f&&towerPlats(f)},batSeat:()=>{const f=tower();return f&&batSeat(f)},surf:k=>{const f=window.CTWRoom&&CTWRoom.L.find(q=>q.k===k);return f&&surf(f)},ready:()=>!!PJ,el:()=>el,set(x,y,m){kx=x;ky=y;P=null;J=null;fall=null;seq=[];if(G){clearTimeout(G.t);G=null}hideBubble();if(m)play(m,{loop:99,tx:x+(dir>0?80:-80),ty:y});else idle(60000);draw();order()},occluded:(x,y)=>occluded(x==null?kx:x,y==null?ky:y)};
})();
