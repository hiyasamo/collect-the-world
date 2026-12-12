/* 게임기 선택 화면 + 빗길 우편배달 (동생 시안·구현 설명 기반, v2: 판마다 바뀌는 골목·엽서 젖음 3칸)
   저장하지 않아요: 점수·골목은 메모리에만. 소리 끄기는 냥고고와 같은 R.game.mute, 첫 판 안내를 봤는지는 R.game.rpTut(새 필드). */
(function(){
'use strict';
if(typeof document==='undefined'||typeof SUBS==='undefined'||typeof openSub!=='function')return;
const $=id=>document.getElementById(id);
const svG=$('svG');if(!svG)return;
const A='rain/';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SVI=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const ICO={on:SVI('<path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="M16 9q3 3 0 6m2-9q6 6 0 12"/>'),off:SVI('<path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="m16 9 5 6m0-6-5 6"/>'),go:SVI('<path d="m9 6 6 6-6 6"/>')};
const muted=()=>{try{return !!(typeof R!=='undefined'&&R.game&&R.game.mute)}catch(e){return false}};
function setMute(v){try{R.game=R.game||{streak:0,tickets:[]};if(v)R.game.mute=1;else delete R.game.mute;saveR()}catch(e){}}

/* ---------- 화면 만들기 ---------- */
const mk=(id)=>{const d=document.createElement('div');d.className='sw';d.id=id;d.hidden=true;svG.parentNode.insertBefore(d,svG.nextSibling);return d};
const svS=mk('svGS'),svP=mk('svRP');
SUBS.gsel=['svGS','게임기'];SUBS.rain=['svRP','빗길 우편배달'];
const BACK=t=>'<button type="button" class="record-back" data-record-back><span aria-hidden="true">‹</span> '+t+'</button>';
svS.innerHTML='<header class="record-header rp-hd">'+BACK('뒤로')+'<b class="record-title">게임기</b></header>'+
  '<div class="gs-list">'+
  '<button type="button" class="gs-card" data-g="game"><img src="'+A+'select-nyanggogo.svg" alt=""><span class="gs-tx"><b>냥고고</b><small>울타리를 두고 도착선까지</small></span><i>'+ICO.go+'</i></button>'+
  '<button type="button" class="gs-card" data-g="rain"><img src="'+A+'select-rain-post.svg" alt=""><span class="gs-tx"><b>빗길 우편배달</b><small>골목을 건너 엽서 한 장</small></span><i>'+ICO.go+'</i></button>'+
  '</div>';
svP.innerHTML='<header class="record-header rp-hd">'+BACK('게임기')+'<b class="record-title">빗길 우편배달</b><div class="record-actions"><button type="button" class="rp-ib" id="rpSnd"></button></div></header>'+
  '<div class="rp-top"><span class="rp-wet" id="rpWet"></span><span id="rpStep">0 / 27 걸음</span></div>'+
  '<div class="rp-stage" id="rpStage"><svg id="rpV" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 560" role="img" aria-label="비 오는 골목">'+
    '<g id="rpWorld"><image href="'+A+'journey/board.webp" width="360" height="1400"/>'+
    '<g id="rpHz"></g>'+
    '<image href="'+A+'journey/mailbox.png" x="154" y="32" width="52" height="68"/>'+
    '<image id="rpArw" href="'+A+'start-of-bicycle-pass.svg" width="52" height="28.5"/>'+
    '<g id="rpBk"><image href="'+A+'journey/bike.png" width="106" height="111"/>'+
    '<g id="rpW1"></g><g id="rpW2"></g></g>'+
    '<image id="rpCo" width="49" height="66"/>'+
    '<g id="rpDr"></g>'+
    '<image id="rpSp" href="'+A+'splash-burst.svg" width="92" height="61.3" opacity="0"/></g>'+
  '</svg></div>'+
  '<p class="rp-hint" id="rpHint" aria-live="polite"></p><p class="rp-foot">톡 누르면 한 걸음 · 잠깐 기다려도 돼요</p>'+
  '<div class="rp-ov" id="rpOv" hidden></div>';
{const sc=document.createElement('style');sc.textContent='#svRP #rpWorld,#svRP #rpBk{will-change:transform}#svRP .rp-wet{display:inline-flex;align-items:center;gap:5px}#svRP .rp-wet svg{width:22px;height:16px}#svRP .rp-wet .w path,#svRP .rp-wet .w rect{fill:#9cc3dd;stroke:#4f7f9e}#svRP .rp-res{display:flex;justify-content:center;gap:6px;margin:0 0 10px}#svRP .rp-res svg{width:30px;height:22px}#svRP .rp-res .w rect,#svRP .rp-res .w path{fill:#9cc3dd;stroke:#4f7f9e}#svRP .rp-pc.wet1 img{filter:saturate(.85) brightness(.97)}#svRP .rp-pc.wet2 img{filter:saturate(.7) brightness(.93) hue-rotate(-8deg)}';document.head.appendChild(sc)}

/* ---------- 골목 월드 좌표 ----------
   v2(정리): 위험한 곳이 판마다 바뀌어요. 물웅덩이 2~3곳, 처마 물방울 2~3곳, 자전거 길 1곳(속도가 판마다·대마다 달라요).
   한 번 실수로 끝나지 않고 엽서가 한 칸씩 젖어요(3칸 다 젖으면 실패). 처음 한 판(R.game.rpTut 없을 때)만 쉬운 골목 + 힌트. */
const CX=180,MOVE=.30,ROAD=714;
const Y=[1336,1292,1248,1204,1160,1116,1072,1028,984,940,896,852,808,768,ROAD,692,650,608,566,524,482,440,398,356,314,270,220,154];
const END=Y.length-1,ROAD_I=14,WET_MAX=3,GRACE=.4;
const BX0=-66,BX1=426,HIT=53;
let course=null,won=false,timer=0,wet=0,graceT=-9,flash='',flashT=0,startT=0,tut=false;
let st='idle',idx=0,t=0,mv=null,last=0,raf=0,lockUntil=0,lastPass=-1,failFx=null,lastBike=null;
const q=s=>svP.querySelector(s);
let calm=false;try{calm=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
const notice=s=>typeof T==='function'?T(s):s;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const tutDone=()=>{try{return !!(R.game&&R.game.rpTut)}catch(e){return true}};
/* 골목 만들기: 위험한 칸은 서로 2칸 이상 떨어지고, 자전거 길 바로 앞뒤·시작·우편함 칸은 비워 둬요 */
function makeCourse(easy){const used=new Set([0,1,END,END-1,ROAD_I-1,ROAD_I,ROAD_I+1]);const take=()=>{for(let n=0;n<200;n++){const i=2+Math.floor(Math.random()*(END-3));if([...used].some(u=>Math.abs(u-i)<2&&u!==ROAD_I-1&&u!==ROAD_I+1)||used.has(i))continue;used.add(i);return i}return -1};
  const P=[],D=[];
  if(easy){P.push({i:5,per:3.8,on:.6,ph:0});D.push({i:20,per:3.0,ph:.4})}
  else{const np=2+(Math.random()<.5?1:0),nd=5-np+(Math.random()<.4?1:0);
    for(let k=0;k<np;k++){const i=take();if(i>0)P.push({i,per:rnd(3.0,4.4),on:rnd(.40,.50),ph:rnd(0,4)})}
    for(let k=0;k<nd;k++){const i=take();if(i>0)D.push({i,per:rnd(2.2,3.2),ph:rnd(0,3)})}}
  /* 자전거 시간표: 대마다 속도(느림·보통·빠름)와 쉬는 시간이 달라요. 방향은 번갈아 */
  const B=[];let x=easy?1.2:rnd(.2,1.5),d=Math.random()<.5?1:-1;while(x<400){const sp=easy?115:pick([95,125,160]),dur=(BX1-BX0)/sp;B.push({t0:x,dur,sp,d});x+=dur+(easy?2.3:rnd(.9,2.4));d=-d}
  return {P,D,B}}
function bike(x){const B=course.B;let c=null;for(let k=0;k<B.length;k++){if(B[k].t0>x)break;c=B[k];c.k=k}
  if(!c||x>c.t0+c.dur)return {on:false,k:c?c.k:-1,u:0,d:(c?-c.d:1),x:-200,sp:115};const u=x-c.t0;return {on:true,k:c.k,u,d:c.d,sp:c.sp,x:c.d>0?BX0+c.sp*u:BX1-c.sp*u}}
const danger=x=>{const b=bike(x);return b.on&&Math.abs(b.x-CX)<=HIT};
const shallow=(p,x)=>((x+p.ph)%p.per)/p.per<p.on;
/* 처마 물방울: 그림자가 커지다가 떨어져요. 떨어지는 순간(마지막 0.32초)에 그 칸에 있으면 맞아요 */
const dripU=(d,x)=>((x+d.ph)%d.per),dripHit=(d,x)=>dripU(d,x)>=d.per-.36;
const pAt=i=>course.P.find(p=>p.i===i),dAt=i=>course.D.find(d=>d.i===i);
function where(){if(!mv)return idx;return (t-mv.t0)/MOVE<.5?mv.from:mv.to}
/* ---------- 소리 (WebAudio: 시작 버튼을 눌렀을 때 켜요) ---------- */
let ac=null;const buf={},live=new Set();
function audioOn(){
  try{
    if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();
      ['step','bell','splash','delivery'].forEach(n=>{fetch(A+n+'.wav').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>ac.decodeAudioData(b,ok,no))).then(b=>{buf[n]=b}).catch(()=>{})})}
    if(ac.state==='suspended')ac.resume();
  }catch(e){}
}
function play(n,vol){
  try{if(muted()||!ac||!buf[n]||ac.state!=='running'||st!=='play'&&n!=='delivery'&&n!=='splash')return;
    const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[n];g.gain.value=vol||.5;s.connect(g);g.connect(ac.destination);s.start();live.add(s);s.onended=()=>live.delete(s)}catch(e){}
}
function hush(){live.forEach(s=>{try{s.stop()}catch(e){}});live.clear()}

/* ---------- 겹쳐 뜨는 창 ---------- */
function ov(html){const o=$('rpOv');o.innerHTML=html;o.hidden=false}
function ovClose(){const o=$('rpOv');o.hidden=true;o.innerHTML=''}
const BTN=(a,t,pri)=>'<button type="button" data-a="'+a+'"'+(pri?' class="pri"':'')+'>'+t+'</button>';
const ENV='<svg viewBox="0 0 22 16" aria-hidden="true"><rect x="1" y="1" width="20" height="14" rx="2" fill="#fdfbf6" stroke="#8a7a6a" stroke-width="1.4"/><path d="M1.5 2 11 9l9.5-7" fill="none" stroke="#8a7a6a" stroke-width="1.4"/></svg>';
const envs=n=>Array.from({length:WET_MAX},(_,i)=>'<span class="'+(i<n?'w':'')+'">'+ENV+'</span>').join('');
function showStart(){st='idle';
  ov('<div class="rp-card"><h3>'+notice('엽서 한 장 배달하기')+'</h3>'+(tutDone()?'<p>'+notice('골목이 판마다 바뀌어요. 엽서가 세 번 젖기 전에 우편함까지!')+'</p>':'')+'<div class="rp-row">'+
    BTN('start',notice('배달 시작'),1)+BTN('help',notice('하는 법'))+'</div></div>')}
function showHelp(){
  ov('<div class="rp-card"><h3>'+notice('하는 법')+'</h3><img src="'+A+'alley.svg" alt="" style="display:block;margin:auto;width:auto;height:min(30dvh,190px)">'+
    '<p style="text-align:left">'+notice('· 물웅덩이는 물이 얕아졌을 때 건너요.')+'<br>'+notice('· 그림자가 커지면 처마 물방울이 떨어져요. 그 칸에 서 있지 마세요.')+'<br>'+notice('· 자전거가 지나간 뒤 길을 건너요. 부딪히면 길 앞으로 돌아가요.')+'<br>'+notice('· 깊은 물·물방울·자전거에 걸릴 때마다 엽서가 한 칸씩 젖어요. 세 칸이 다 젖으면 다시 해요.')+'</p><div class="rp-row">'+BTN('start',notice('배달 시작'),1)+'</div></div>')}
function showFail(){ov('<div class="rp-card"><img class="rp-art" src="'+A+'journey/courier.png" alt=""><h3>'+notice('엽서가 흠뻑 젖었어요')+'</h3><div class="rp-res">'+envs(WET_MAX)+'</div><p>'+notice('같은 골목을 처음부터 다시 걸어 봐요.')+'</p><div class="rp-row">'+BTN('retry',notice('다시 하기'),1)+BTN('again',notice('새 골목'))+'</div></div>')}
function showWin(){const sec=Math.round(t-startT),title=wet===0?'뽀송하게 배달했어요!':wet===1?'살짝 젖었지만 배달했어요!':'젖은 엽서를 겨우 배달했어요!';
  ov('<div class="rp-card wide"><h3>'+notice(title)+'</h3><div class="rp-res">'+envs(wet)+'</div><div class="rp-pc wet'+wet+'"><img src="'+A+'postcard-back.svg" alt=""><span>'+notice('비 오는 날에도')+'<br>'+notice('네 편지가 도착했어.')+'</span></div><div class="rp-row">'+BTN('again',notice('새 골목'),1)+BTN('menu',notice('게임기'))+'</div><p class="rp-next">'+esc(notice('걸린 시간 {s}초').replace('{s}',sec))+(wet?' · '+notice('다음엔 안 젖게 배달해 봐요'):'')+'</p></div>')}

/* ---------- 진행 ---------- */
function reset(){clearTimeout(timer);idx=0;t=0;mv=null;lastPass=-1;failFx=null;last=0;wet=0;graceT=-9;flash='';startT=0;lastBike=null;course.D.forEach(d=>d.k=-1);buildHz()}
function begin(fresh){if(fresh||!course){tut=!tutDone();course=makeCourse(tut)}reset();st='play';ovClose();lockUntil=performance.now()+220;audioOn();draw();loop()}
function step(){if(st!=='play'||mv||performance.now()<lockUntil||idx>=END)return;mv={from:idx,to:idx+1,t0:t};play('step',.36)}
function hurt(kind){if(t-graceT<GRACE)return false;graceT=t;wet++;failFx=kind;
  flash=kind==='water'?'깊은 물을 밟았어요! 엽서가 젖었어요':kind==='drip'?'물방울에 맞았어요! 엽서가 젖었어요':'자전거에 부딪혔어요! 엽서가 젖었어요';flashT=t;
  play('splash',.55);try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}
  if(wet>=WET_MAX){st='fail';draw();timer=setTimeout(()=>{if(st==='fail')showFail()},520);return true}
  if(kind==='bike'){idx=ROAD_I-1;mv=null;lockUntil=performance.now()+500}
  return true}
function land(){idx=mv.to;mv=null;
  const p=pAt(idx);if(p&&!shallow(p,t)){hurt('water');if(st!=='play')return}
  if(idx===ROAD_I&&danger(t)){hurt('bike');if(st!=='play')return}
  if(idx===END){st='won';won=true;finishTut();play('delivery',.55);draw();timer=setTimeout(()=>{if(st==='won')showWin()},420)}}
function finishTut(){try{if(!R.game||!R.game.rpTut){R.game=R.game||{streak:0,tickets:[]};R.game.rpTut=1;saveR()}}catch(e){}}
function tick(dt){const previous=bike(t);t+=dt;const b=bike(t);
  if(b.on&&b.k!==lastPass&&b.u>.08){lastPass=b.k;if(Math.abs(idx-ROAD_I)<=6)play('bell',.32)}
  if(idx===ROAD_I&&!mv){const sweeps=previous.on&&b.on&&previous.k===b.k&&Math.min(previous.x,b.x)<=CX+HIT&&Math.max(previous.x,b.x)>=CX-HIT;if(danger(t)||sweeps){hurt('bike');if(st!=='play')return}}
  /* 물방울: 떨어지는 순간마다 한 번만 */
  const at=where();course.D.forEach(d=>{const k=Math.floor((t+d.ph)/d.per);if(dripHit(d,t)&&d.k!==k&&at===d.i){d.k=k;hurt('drip')}});
  if(st!=='play')return;
  if(mv&&t-mv.t0>=MOVE)land()}
/* 다음 한 걸음이 안전한지 (처음 한 판의 힌트, 점검용) */
function safeNext(){const n=idx+1,tl=t+MOVE;
  const p=pAt(n);if(p&&!shallow(p,tl))return false;
  const d=dAt(n);if(d){for(let x=tl-.05;x<=tl+.55;x+=.05)if(dripHit(d,x))return false}
  if(n===ROAD_I&&![.30,.48,.65,.82,1.0].every(delay=>!danger(t+delay)))return false;
  return true}
function hintText(){if(st!=='play')return ['',''];
  if(flash&&t-flashT<1.6)return [flash,'wait'];
  const n=idx+1;
  if(tut){const risky=pAt(n)||dAt(n)||n===ROAD_I;if(risky)return safeNext()?['지금 건너도 돼요','go']:['잠깐 기다려요','wait'];
    const d=dAt(idx);if(d&&dripU(d,t)>d.per-1.1)return ['물방울이 떨어져요, 얼른!','go']}
  if(idx===ROAD_I)return ['건너편으로 한 걸음 더!','go'];
  if(n===END)return ['우편함까지 한 걸음!','go'];
  return ['', '']}
const wheelCenters=[[22,90],[87,91]];
const wheelRadius=16;
const wheelSpokes=Array.from({length:8},(_,i)=>{const angle=i*Math.PI/4;return '<line x1="0" y1="0" x2="'+(wheelRadius*Math.cos(angle))+'" y2="'+(wheelRadius*Math.sin(angle))+'"/>'}).join('');
function updateWheels(b){const degrees=calm?0:b.sp*b.u/wheelRadius*180/Math.PI;
  wheelCenters.forEach(([x,y],i)=>{const wheel=q('#rpW'+(i+1));if(!wheel.hasChildNodes())wheel.innerHTML='<g stroke="#8a6e4e" stroke-width="0.65">'+wheelSpokes+'</g><circle r="2" fill="#5d6245"/>';wheel.setAttribute('transform','translate('+x+' '+y+') rotate('+degrees+')')})}
const NS='http://www.w3.org/2000/svg';
function buildHz(){const g=q('#rpHz'),dr=q('#rpDr');g.innerHTML='';dr.innerHTML='';
  course.P.forEach(p=>{const el=document.createElementNS(NS,'image');p.el=el;g.appendChild(el)});
  course.D.forEach(d=>{const ws=document.createElementNS(NS,'ellipse');ws.setAttribute('cx',CX);ws.setAttribute('cy',Y[d.i]+6);ws.setAttribute('rx',24);ws.setAttribute('ry',9);ws.setAttribute('fill','#3d6b86');ws.setAttribute('opacity','.22');g.appendChild(ws);/* 물방울 떨어지는 칸은 늘 젖어 있어요 */
    const sh=document.createElementNS(NS,'ellipse');sh.setAttribute('cx',CX);sh.setAttribute('cy',Y[d.i]+6);sh.setAttribute('fill','#2f4f63');g.appendChild(sh);
    const drop=document.createElementNS(NS,'path');drop.setAttribute('d','M0 -11 C4 -4 6 0 6 3 A6 6 0 0 1 -6 3 C-6 0 -4 -4 0 -11Z');drop.setAttribute('fill','#a9d3ee');drop.setAttribute('stroke','#4f7f9e');drop.setAttribute('stroke-width','1.2');dr.appendChild(drop);
    const ring=document.createElementNS(NS,'ellipse');ring.setAttribute('cx',CX);ring.setAttribute('cy',Y[d.i]+6);ring.setAttribute('fill','none');ring.setAttribute('stroke','#a9d3ee');ring.setAttribute('stroke-width','2');g.appendChild(ring);d.sh=sh;d.drop=drop;d.ring=ring})}
/* 같은 값이면 다시 안 넣어요: 그림 주소(href)를 매 프레임 다시 넣으면 폰에서 그림이 깜빡여요 */
const sa=(el,k,v)=>{v=String(v);if(el.getAttribute(k)!==v)el.setAttribute(k,v)};
function draw(){
  let cy=Y[idx];
  if(mv){const k=Math.min(1,(t-mv.t0)/MOVE),e=k*k*(3-2*k);cy=Y[mv.from]+(Y[mv.to]-Y[mv.from])*e}
  const camera=Math.max(0,Math.min(840,cy-389));
  /* 골목 그림은 한 장으로 미리 올려 두고(will-change) 위치만 옮겨요. 걸을 때 화면 전체가 다시 그려지며 깜빡이지 않게 */
  const wd=q('#rpWorld'),cam=Math.round(camera*2)/2;if(wd._cam!==cam){wd._cam=cam;wd.style.transform='translate3d(0,'+(-cam)+'px,0)'}
  course.P.forEach(p=>{const el=p.el,low=shallow(p,t),w=low?91:129,h=low?40:62;
    sa(el,'href',A+(low?'puddle-low.svg':'puddle-full.svg'));sa(el,'x',CX-w/2);sa(el,'y',Y[p.i]-h/2);sa(el,'width',w);sa(el,'height',h)});
  course.D.forEach(d=>{const u=dripU(d,t),warn=Math.max(0,(u-(d.per-1.3))/1.0),fall=u>=d.per-.62;
    const r=8+Math.min(1,warn)*22;d.sh.setAttribute('rx',r);d.sh.setAttribute('ry',r*.38);d.sh.setAttribute('opacity',warn>0?.2+.4*Math.min(1,warn):0);
    if(fall&&u<d.per-.36){const f=(u-(d.per-.62))/.26;d.drop.setAttribute('transform','translate('+CX+' '+(Y[d.i]-170+f*170)+') scale(1.7)');d.drop.setAttribute('opacity',1)}else d.drop.setAttribute('opacity',0);
    const s=u<.35?u/.35:dripHit(d,t)?.05:-1;if(s>=0){d.ring.setAttribute('rx',12+s*30);d.ring.setAttribute('ry',(12+s*30)*.38);d.ring.setAttribute('opacity',1-s)}else d.ring.setAttribute('opacity',0)});
  const b=bike(t),bk=q('#rpBk'),ar=q('#rpArw');
  sa(bk,'opacity',b.on?1:0);
  if(b.on)bk.setAttribute('transform','translate('+b.x.toFixed(1)+' '+(ROAD-78)+') scale('+b.d+' 1) translate(-53 0)');
  /* 다음 자전거가 오는 쪽 화살표 */
  const nb=b.on?b:(course.B.find(c=>c.t0>t)||{d:1}),nd=b.on?b.d:nb.d,soon=b.on?b.u<.55:(nb.t0-t)<1.3;
  sa(ar,'opacity',st==='play'&&soon?.9:0);
  ar.setAttribute('transform','translate('+(nd>0?12:348)+' '+(ROAD-28)+') scale('+nd+' 1)');
  updateWheels(b.on?b:{sp:0,u:0});
  const sp=q('#rpSp'),hitNow=failFx&&t-graceT<.5;
  sa(sp,'opacity',hitNow||st==='fail'?1:0);sp.setAttribute('x',CX-46);sp.setAttribute('y',cy-40);
  const co=q('#rpCo');sa(co,'href',A+'journey/courier.png');sa(co,'x',CX-24.5);
  const bob=mv&&!calm?4*Math.sin(Math.PI*Math.min(1,(t-mv.t0)/MOVE)):0;
  co.setAttribute('y',cy-64-bob);
  $('rpStep').textContent=(mv?mv.from:idx)+' / '+END+' '+notice('걸음');
  const wv=$('rpWet');if(wv.dataset.n!==String(wet)){wv.dataset.n=String(wet);wv.innerHTML=envs(wet);wv.setAttribute('aria-label',notice('엽서가 젖은 칸')+' '+wet+'/'+WET_MAX)}
  const [h,c]=hintText(),hp=$('rpHint'),hint=notice(h);
  if(hp.textContent!==hint)hp.textContent=hint;
  hp.className='rp-hint'+(c?' '+c:'');
  const sb=$('rpSnd'),m=muted();
  if(sb.dataset.m!==String(m)){sb.dataset.m=String(m);sb.innerHTML=m?ICO.off:ICO.on;sb.setAttribute('aria-label',notice(m?'소리 켜기':'소리 끄기'))}}
function loop(){
  cancelAnimationFrame(raf);last=0;
  const f=ts=>{
    if(st!=='play'||svP.hidden||document.hidden){raf=0;return}
    if(last){const dt=Math.min(.1,(ts-last)/1000);tick(dt)}
    last=ts;
    if(st==='play'||st==='won'||st==='fail'){draw()}
    if(st==='play')raf=requestAnimationFrame(f);else raf=0;
  };
  raf=requestAnimationFrame(f);
}
function stop(){clearTimeout(timer);cancelAnimationFrame(raf);raf=0;last=0;hush();try{if(ac&&ac.state==='running')ac.suspend()}catch(e){}}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(raf);raf=0;last=0;hush()}
  else if(typeof curSub!=='undefined'&&curSub==='rain'&&st==='play'){try{if(ac&&ac.state==='suspended')ac.resume()}catch(e){}loop()}
});

/* ---------- 입력 ---------- */
svP.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(e.target.closest('header,button,.rp-ov'))return;if(st!=='play')return;e.preventDefault();step()});
svP.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');
  if(b){const a=b.dataset.a;
    if(a==='start')begin(true);
    else if(a==='retry')begin(false);
    else if(a==='help')showHelp();
    else if(a==='again')begin(true);
    else if(a==='menu')closeSub();
    return}
  if(e.target.closest('#rpSnd')){const m=!muted();setMute(m);if(m)hush();draw();try{toast(m?'소리를 껐어요':'소리를 켰어요')}catch(x){}}
});
document.addEventListener('keydown',e=>{
  if(typeof curSub==='undefined'||curSub!=='rain'||svP.hidden)return;
  if(e.key===' '||e.key==='Enter'||e.key==='ArrowUp'){
    if(!$('rpOv').hidden){if(e.target.closest&&e.target.closest('button'))return;const p=$('rpOv').querySelector('.pri');if(p){e.preventDefault();p.click()}return}
    if(e.target.closest&&e.target.closest('button'))return;
    e.preventDefault();step()}
});
svS.addEventListener('click',e=>{const c=e.target.closest('.gs-card');if(!c)return;direct=true;openSub(c.dataset.g)});

/* ---------- 앱과 연결 ---------- */
let direct=false;
const oo=openSub;
openSub=function(k){
  if(k==='game'&&!direct)k='gsel';
  direct=false;
  if(typeof curSub!=='undefined'&&curSub==='rain'&&k!=='rain')stop();
  const r=oo.call(this,k);
  if(k==='rain'){try{$('sub').style.background='#faf7f0'}catch(e){}tut=!tutDone();course=makeCourse(tut);reset();st='idle';draw();showStart()}
  return r;
};
const oc=closeSub;
closeSub=function(){
  const was=typeof curSub!=='undefined'?curSub:null;
  if(was==='rain'){stop();st='idle'}
  const r=oc.apply(this,arguments);
  /* 게임에서 뒤로 가면 방이 아니라 게임 고르는 화면으로 */
  if((was==='game'||was==='rain')&&(typeof curSub==='undefined'||curSub===null)){direct=false;oo.call(this,'gsel')}
  return r;
};
window.CTWRain={state:()=>({st,idx,t,mv:!!mv,fail:failFx,wet,tut,hz:course?course.P.length+course.D.length+1:0}),_set:o=>{if('t' in o)t=o.t;if('idx' in o){idx=o.idx;mv=null}},step,danger,bike,begin,safeNext,course:()=>course};
})();
