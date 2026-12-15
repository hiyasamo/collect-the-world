/* 하늘색 곰 방 아기 고양이 (2026-12-15, 그림·소리: 동생, 정한 사람: 지희)
   - 혼자 바닥을 걷고 쉬고, 가끔 자고(쿨쿨) 기지개 켜고 두 발로 서요
   - 톡 → 두 발로 서서 반겨요("냥?")
   - 살살 문지르기 → 눈 감고 편안, 하트가 몽글몽글("냐~", 몇 초에 한 번만)
   - 꾹 눌러 들어올리기 → 대롱대롱, 놓으면 "냐!" 하고 떨어져 "톡" 착지
   - 꾸미기 중엔 숨어요. 넓은 방에선 양옆까지 다녀요
   그림: room7/kitten/*.webp (동작마다 한 줄로 이은 그림, 한 칸 225×183 = 원본 480×480에서 (15,90)~(465,456)을 반으로)
   원본 기준점(발) (240,448) → 칸 안 (225,358)/2, 목덜미 잡는 점 (254,218) → (239,128)/2 (오른쪽을 보면 좌우 반전)
   기록은 안 남겨요(고양이 자리는 매번 새로) */
(function(){
'use strict';
const DIR='room7/kitten/',V='?v=1';
const N={idle:1,walk:20,sleep:18,sleep_loop:48,wake:18,stretch:15,stretch_loop:18,stretch_end:15,rise:14,rise_loop:24,rise_end:14,held:16,land:12};
const CW=450,CH=366,AX=225,AY=358,GX=239,GY=128;/* 원본 화소 기준(자른 칸) */
const SIZE=.287;/* 원본 480칸이 방 너비에서 차지하는 비율 */
const WALK=122.7*SIZE/480*100;/* 걷기 한 주기(1초)에 방 너비의 몇 %를 가나: 발이 안 미끄러지게(동생 기준) */
const FL=[70,95];/* 발이 닿는 바닥 높이 범위(방 높이 %) — 곰 방 바닥은 62%부터 */
let room,el,sp,hit,st=null,kx=50,ky=84,dir=-1,seq=[],last=0,acc=0,raf=0,on=false;
let G=null,fy=84,eatClick=0,purrAt=0,heartAt=0,fall=null;
const A={};
function snd(n){try{let a=A[n];if(!a){a=A[n]=new Audio(DIR+n+'.mp3'+V);a.preload='auto';a.volume=.8}a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
const rnd=(a,b)=>a+Math.random()*(b-a);
function xr(){const w=window.CTWWide&&CTWWide.on&&CTWWide.on();return w?[-44,144]:[10,90]}
/* ---- 동작 ---- */
function play(m,opt){st=Object.assign({m,f:0,n:N[m],loop:0},opt||{});acc=0;draw()}
function then(list){seq=list.slice();nextSeq()}
function nextSeq(){const s=seq.shift();if(!s){idle();return}if(typeof s==='function'){s();return}play(s[0],{loop:s[1]||0})}
function idle(ms){play('idle',{hold:ms!=null?ms:rnd(1200,3200)})}
function choose(){const r=Math.random();
  if(r<.55){const R=xr();let tx=rnd(R[0],R[1]);if(Math.abs(tx-kx)<12)tx=kx+(tx<kx?-14:14);tx=Math.max(R[0],Math.min(R[1],tx));dir=tx>kx?1:-1;play('walk',{tx});return}
  if(r<.75){then([['sleep'],['sleep_loop',2+Math.floor(rnd(0,3))],['wake'],()=>{if(Math.random()<.4)then([['stretch'],['stretch_loop'],['stretch_end']]);else idle()}]);return}
  if(r<.9){then([['stretch'],['stretch_loop'],['stretch_end']]);return}
  then([['rise'],['rise_loop'],['rise_end']])}
function step(dt){if(!st)return;
  if(st.m==='idle'){st.hold-=dt;if(st.hold<=0&&!G)choose();return}
  if(st.m==='walk'){const d=WALK*dt/1000;if(Math.abs(st.tx-kx)<=d){kx=st.tx;idle(rnd(700,1600));return}kx+=d*dir}
  acc+=dt;while(acc>=50){acc-=50;st.f++;
    if(st.f>=st.n){
      if(st.m==='walk'||st.m==='held'){st.f=0;continue}
      if(st.purr){if(st.m==='sleep'){play('sleep_loop',{purr:1});return}st.f=0;continue}
      if(st.loop>1){st.loop--;st.f=0;continue}
      st.f=st.n-1;nextSeq();return}}}
/* ---- 그리기 ---- */
function scale(){return room.offsetWidth*SIZE/480}
function draw(){if(!st||!el)return;const c=scale(),m=st.m,n=N[m];
  if(sp.dataset.m!==m){sp.dataset.m=m;sp.style.backgroundImage='url('+DIR+m+'.webp'+V+')';sp.style.backgroundSize=(n*100)+'% 100%'}
  const f=Math.min(st.f,n-1);sp.style.backgroundPosition=(n>1?f/(n-1)*100:0)+'% 0';
  el.style.width=CW*c+'px';el.style.height=CH*c+'px';
  const W=room.offsetWidth,H=room.offsetHeight;
  el.style.left=(kx/100*W-AX*c)+'px';el.style.top=(ky/100*H-AY*c)+'px';
  sp.style.transform=dir>0?'scaleX(-1)':'';
  hit.className='hit'+(m==='held'||m.indexOf('rise')===0?' tall':'')}
function tick(t){raf=requestAnimationFrame(tick);const dt=Math.min(100,t-(last||t));last=t;
  if(!room||!el)return;const ed=room.classList.contains('fedit');
  if(ed){if(el.style.display!=='none'){el.style.display='none';if(G)cancelG()}return}else if(el.style.display==='none')el.style.display='';
  if(room.offsetParent===null)return;
  if(fall){fallStep(dt);draw();return}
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
function down(e){if(!el||el.style.display==='none'||e.button>0||G)return;const h=e.target&&e.target.closest&&e.target.closest('#ctwKit .hit');if(!h)return;
  e.stopPropagation();e.preventDefault();eatClick=Date.now()+700;fall=null;
  G={id:e.pointerId,x0:e.clientX,y0:e.clientY,lx:e.clientX,mv:0,mode:null,sx:0};
  G.t=setTimeout(()=>{if(G&&!G.mode&&G.mv<12){G.mode='lift';fy=ky;try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}seq=[];play('held');held(G.lx,G.ly||G.y0);draw()}},380)}
function move(e){if(!G||e.pointerId!==G.id)return;e.stopPropagation();e.preventDefault();
  const dx=e.clientX-G.lx;G.mv+=Math.abs(dx)+Math.abs(e.clientY-(G.ly||G.y0));G.lx=e.clientX;G.ly=e.clientY;
  if(G.mode==='lift'){held(e.clientX,e.clientY);return}
  if(!G.mode&&G.mv>12){G.mode='rub';clearTimeout(G.t);seq=[];play('sleep',{purr:1})}
  if(G.mode==='rub'){const nw=Date.now();if(Math.abs(dx)>1&&nw-heartAt>200){heartAt=nw;heart()}if(nw-purrAt>2600){purrAt=nw;snd('meow_purr')}}}
function up(e){if(!G||e.pointerId!==G.id)return;e.stopPropagation();e.preventDefault();clearTimeout(G.t);const g=G;G=null;eatClick=Date.now()+700;
  if(g.mode==='lift'){drop();return}
  if(g.mode==='rub'){endRub();return}
  /* 톡: 두 발로 서서 반겨요 */
  snd('meow_greet');then([['rise'],['rise_loop'],['rise_end']])}
function endRub(){then([['wake'],()=>idle(rnd(900,1800))])}
function drop(){snd('meow_drop');const R=xr();kx=Math.max(R[0],Math.min(R[1],kx));
  const to=ky<FL[0]?Math.max(FL[0],Math.min(FL[1],fy)):Math.min(FL[1],ky);
  fall={y0:ky,y:to,v:0,t:0,hit:false};play('land');st.f=0}
/* 낙하: 방 높이 %로 중력. 닿기 0.2초 전부터 land 01~04, 닿으면 05 + "톡", 그 뒤 06~11 → 가만히 */
function fallStep(dt){const s=dt/1000;if(!fall.hit){fall.v+=420*s;ky=Math.min(fall.y,ky+fall.v*s);
    const rest=(fall.y-ky)/Math.max(1,fall.v);st.f=rest>.2?0:Math.min(4,1+Math.floor((.2-rest)/.05));
    if(ky>=fall.y){fall.hit=true;fall.t=0;st.f=5;snd('land')}return}
  fall.t+=dt;st.f=5+Math.floor(fall.t/50);if(st.f>=N.land){fall=null;idle(rnd(900,1800))}}
/* ---- 시작 ---- */
function css(){if(document.getElementById('ctwKitCss'))return;const s=document.createElement('style');s.id='ctwKitCss';
  s.textContent='#ctwKit{position:absolute;z-index:30;pointer-events:none}'
  +'#ctwKit .sp{position:absolute;inset:0;background-repeat:no-repeat;transform-origin:50% 50%}'
  +'#ctwKit .hit{position:absolute;left:14%;width:74%;top:34%;bottom:0;pointer-events:auto;touch-action:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}'
  +'#ctwKit .hit.tall{top:0}'
  +'.ctwKitHeart{position:absolute;z-index:31;pointer-events:none;line-height:1;text-shadow:0 1px 0 #fff;animation:ctwKitH 1.2s ease-out forwards}'
  +'@keyframes ctwKitH{0%{transform:translate(0,0) scale(.5);opacity:0}15%{opacity:1;transform:translate(0,-8px) scale(1)}100%{transform:translate(var(--dx),-70px) scale(1.1);opacity:0}}';
  document.head.appendChild(s)}
function start(){if(on)return;const C=window.CTWRoom;if(!C||!C.ready)return;if(C.LK!=='bear')return;on=true;room=C.room;css();
  el=document.createElement('div');el.id='ctwKit';el.setAttribute('aria-hidden','true');sp=document.createElement('div');sp.className='sp';hit=document.createElement('div');hit.className='hit';el.appendChild(sp);el.appendChild(hit);room.appendChild(el);
  Object.keys(N).forEach(m=>{const i=new Image();i.src=DIR+m+'.webp'+V});
  const R=xr();kx=rnd(Math.max(R[0],25),Math.min(R[1],75));ky=rnd(80,88);dir=Math.random()<.5?-1:1;idle(rnd(400,1200));
  window.addEventListener('pointerdown',down,true);window.addEventListener('pointermove',move,true);window.addEventListener('pointerup',up,true);window.addEventListener('pointercancel',up,true);
  window.addEventListener('click',e=>{if(Date.now()<eatClick){e.stopPropagation();e.preventDefault()}},true);
  ['touchstart','touchmove','contextmenu'].forEach(t=>el.addEventListener(t,e=>{e.stopPropagation();if(t!=='touchstart')e.preventDefault()},{passive:false}));
  raf=requestAnimationFrame(tick)}
let n=0;(function wait(){if(window.CTWRoom&&CTWRoom.ready){start();return}if(++n<120)setTimeout(wait,250)})();
window.CTWKitten={get state(){return st&&{m:st.m,f:st.f,kx,ky,dir,fall:!!fall,g:G&&G.mode}},el:()=>el,set(x,y){kx=x;ky=y;idle(60000);draw()}};
})();
