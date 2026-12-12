/* 게임기 선택 화면 + 빗길 우편배달 (동생 시안·구현 설명 기반)
   저장하지 않아요: 점수·엽서·패턴은 메모리에만. 소리 끄기만 냥고고와 같은 R.game.mute를 함께 써요. */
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
  '<div class="rp-top"><span>엽서 1장</span><span id="rpStep">0 / 27 걸음</span></div>'+
  '<div class="rp-stage" id="rpStage"><svg id="rpV" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 560" role="img" aria-label="비 오는 골목">'+
    '<g id="rpWorld"><image href="'+A+'journey/board.webp" width="360" height="1400"/>'+
    '<image id="rpP1"/><image id="rpP2"/>'+
    '<image href="'+A+'journey/mailbox.png" x="154" y="32" width="52" height="68"/>'+
    '<image id="rpArw" href="'+A+'start-of-bicycle-pass.svg" width="52" height="28.5"/>'+
    '<g id="rpBk"><image href="'+A+'journey/bike.png" width="106" height="111"/>'+
    '<g id="rpW1"></g><g id="rpW2"></g></g>'+
    '<image id="rpCo" width="49" height="66"/>'+
    '<image id="rpSp" href="'+A+'splash-burst.svg" width="92" height="61.3" opacity="0"/></g>'+
  '</svg></div>'+
  '<p class="rp-hint" id="rpHint" aria-live="polite"></p><p class="rp-foot">톡 누르면 한 걸음 · 잠깐 기다려도 돼요</p>'+
  '<div class="rp-ov" id="rpOv" hidden></div>';

/* ---------- 골목 월드 좌표 ---------- */
const CX=180,MOVE=.30, ROAD=714;
const Y=[1336,1292,1248,1204,1160,1116,1072,1028,984,940,896,852,808,768,ROAD,692,650,608,566,524,482,440,398,356,314,270,220,154];
const END=Y.length-1, ROAD_I=14, WATERS=[4,20], SAFE=[0,11,16];
const BX0=-66,BX1=426,BSP=115,BREST=2.3,BTR=(BX1-BX0)/BSP,BCY=BTR+BREST,HIT=53;
const PAT=[1,-1];
let pat=0, won=false, checkpoint=0, timer=0;
let st='idle',idx=0,t=0,mv=null,last=0,raf=0,lockUntil=0,lastPass=-1,failFx=null;
const q=s=>svP.querySelector(s);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function bike(x){
  const k=Math.floor(x/BCY),u=x-k*BCY,d=(k%2?-1:1)*PAT[pat];
  return {k,u,d,on:u<BTR,x:d>0?BX0+BSP*u:BX1-BSP*u};
}
const danger=x=>{const b=bike(x);return b.on&&Math.abs(b.x-CX)<=HIT};
const shallow=(i,x)=>(x+(i===4?0:1.1))%3.8<2.25;
const notice=s=>typeof T==='function'?T(s):s;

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
function showStart(){
  st='idle';
  ov('<div class="rp-card"><h3>'+notice('엽서 한 장 배달하기')+'</h3><div class="rp-row">'+
    BTN('start',notice('배달 시작'),1)+BTN('help',notice('하는 법'))+'</div></div>');
}
function showHelp(){
  ov('<div class="rp-card"><h3>'+notice('하는 법')+'</h3><img src="'+A+'alley.svg" alt="" style="display:block;margin:auto;width:auto;height:min(34dvh,220px)">'+
    '<p>'+notice('물이 얕아지면 건너요. 자전거가 지나간 뒤 길을 건너고, 우편함까지 걸어가요.')+'</p><div class="rp-row">'+BTN('start',notice('배달 시작'),1)+'</div></div>');
}
function showFail(kind){ov('<div class="rp-card"><img class="rp-art" src="'+A+'journey/courier.png" alt=""><h3>'+(kind==='water'?'깊은 물을 밟았어요':'자전거가 가까웠어요')+'</h3><p>'+(kind==='water'?'물이 잦아들 때 건너봐요.':'자전거가 지나간 뒤 건너봐요.')+'</p><div class="rp-row">'+BTN('retry','다시 하기',1)+BTN('menu','게임기')+'</div></div>')}
function showWin(){ov('<div class="rp-card wide"><h3>엽서를 배달했어요!</h3><div class="rp-pc"><img src="'+A+'postcard-back.svg" alt=""><span>비 오는 날에도<br>네 편지가 도착했어.</span></div><div class="rp-row">'+BTN('again','한 판 더',1)+BTN('menu','게임기')+'</div><p class="rp-next">다음 판은 자전거가 반대편에서 와요.</p></div>')}

/* ---------- 진행 ---------- */
function reset(resume=false){
  clearTimeout(timer);
  if(!resume)checkpoint=0;
  idx=checkpoint;t=0;mv=null;lastPass=-1;failFx=null;last=0;
}
function begin(resume=false){reset(resume);st='play';ovClose();lockUntil=performance.now()+220;audioOn();draw();loop()}
function step(){
  if(st!=='play'||mv||performance.now()<lockUntil||idx>=END)return;
  mv={from:idx,to:idx+1,t0:t};play('step',.36);
}
function land(){
  idx=mv.to;mv=null;
  if(WATERS.includes(idx)&&!shallow(idx,t)){fail('water');return}
  if(idx===ROAD_I&&danger(t)){fail('bike');return}
  if(SAFE.includes(idx))checkpoint=idx;
  if(idx===END){
    st='won';won=true;play('delivery',.55);draw();
    timer=setTimeout(()=>{if(st==='won')showWin()},420);
  }
}
function fail(kind){
  st='fail';failFx=kind;
  if(kind==='water')play('splash',.55);
  draw();
  timer=setTimeout(()=>{if(st==='fail')showFail(kind)},280);
}
function tick(dt){
  const previous=bike(t);
  t+=dt;
  const b=bike(t);
  if(b.on&&b.k!==lastPass&&b.u>.08){
    lastPass=b.k;
    if(Math.abs(idx-ROAD_I)<=6)play('bell',.32);
  }
  if(idx===ROAD_I){
    const sweeps=previous.on&&b.on&&previous.k===b.k&&
      Math.min(previous.x,b.x)<=CX+HIT&&Math.max(previous.x,b.x)>=CX-HIT;
    if(danger(t)||sweeps){fail('bike');return}
  }
  if(mv&&t-mv.t0>=MOVE)land();
}
function hintText(){
  if(st!=='play')return ['',''];
  const next=idx+1;
  if(WATERS.includes(next))return shallow(next,t+MOVE)?['지금 건너도 돼요','go']:['잠깐 기다려요','wait'];
  if(next===ROAD_I){
    const clear=[.30,.48,.65,.82,1.0].every(delay=>!danger(t+delay));
    return clear?['지금 건너도 돼요','go']:['자전거가 지나가요','wait'];
  }
  if(idx===ROAD_I)return ['건너편으로 한 걸음 더!','go'];
  if(next===END)return ['우편함까지 한 걸음!','go'];
  return ['', ''];
}
const wheelCenters=[[22,90],[87,91]];
const wheelRadius=16;
const wheelSpokes=Array.from({length:8},(_,i)=>{
  const angle=i*Math.PI/4;
  return '<line x1="0" y1="0" x2="'+(wheelRadius*Math.cos(angle))+'" y2="'+(wheelRadius*Math.sin(angle))+'"/>';
}).join('');
function updateWheels(b){
  const degrees=calm?0:BSP*b.u/wheelRadius*180/Math.PI;
  wheelCenters.forEach(([x,y],i)=>{
    const wheel=q('#rpW'+(i+1));
    if(!wheel.hasChildNodes()){
      wheel.innerHTML='<g stroke="#8a6e4e" stroke-width="0.65">'+wheelSpokes+'</g><circle r="2" fill="#5d6245"/>';
    }
    wheel.setAttribute('transform','translate('+x+' '+y+') rotate('+degrees+')');
  });
}

function draw(){
  let cy=Y[idx];
  if(mv){
    const k=Math.min(1,(t-mv.t0)/MOVE),e=k*k*(3-2*k);
    cy=Y[mv.from]+(Y[mv.to]-Y[mv.from])*e;
  }
  const camera=Math.max(0,Math.min(840,cy-389));
  q('#rpWorld').setAttribute('transform','translate(0 '+(-camera)+')');
  WATERS.forEach((i,j)=>{
    const el=q('#rpP'+(j+1)),low=shallow(i,t),w=low?91:129,h=low?40:62;
    el.setAttribute('href',A+(low?'puddle-low.svg':'puddle-full.svg'));
    el.setAttribute('x',CX-w/2);el.setAttribute('y',Y[i]-h/2);
    el.setAttribute('width',w);el.setAttribute('height',h);
  });
  const b=bike(t),bk=q('#rpBk'),ar=q('#rpArw');
  bk.setAttribute('opacity',b.on?1:0);
  bk.setAttribute('transform','translate('+b.x+' '+(ROAD-78)+') scale('+b.d+' 1) translate(-53 0)');
  ar.setAttribute('opacity',st==='play'&&(!b.on||b.u<.55)?.9:0);
  ar.setAttribute('transform','translate('+((b.on?b.d:-b.d)>0?12:348)+' '+(ROAD-28)+') scale('+ (b.on?b.d:-b.d)+' 1)');
  updateWheels(b);
  const sp=q('#rpSp');
  sp.setAttribute('opacity',st==='fail'&&failFx==='water'?1:0);
  sp.setAttribute('x',CX-46);sp.setAttribute('y',cy-40);
  const co=q('#rpCo');
  co.setAttribute('href',A+'journey/courier.png');
  co.setAttribute('x',CX-24.5);
  const bob=mv&&!calm?4*Math.sin(Math.PI*Math.min(1,(t-mv.t0)/MOVE)):0;
  co.setAttribute('y',cy-64-bob);
  $('rpStep').textContent=(mv?mv.from:idx)+' / '+END+' '+notice('걸음');
  const [h,c]=hintText(),hp=$('rpHint'),hint=notice(h);
  if(hp.textContent!==hint)hp.textContent=hint;
  hp.className='rp-hint'+(c?' '+c:'');
  const sb=$('rpSnd'),m=muted();
  if(sb.dataset.m!==String(m)){sb.dataset.m=String(m);sb.innerHTML=m?ICO.off:ICO.on;sb.setAttribute('aria-label',notice(m?'소리 켜기':'소리 끄기'))}
}
function loop(){
  cancelAnimationFrame(raf);last=0;
  const f=ts=>{
    if(st!=='play'||svP.hidden||document.hidden){raf=0;return}
    if(last){const dt=Math.min(.1,(ts-last)/1000);tick(dt)}
    last=ts;
    if(st==='play'||st==='won'){draw()}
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
    if(a==='start')begin();
    else if(a==='retry')begin(true);
    else if(a==='help')showHelp();
    else if(a==='again'){pat=(pat+1)%PAT.length;begin()}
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
  if(k==='rain'){try{$('sub').style.background='#faf7f0'}catch(e){}pat=won?pat:0;reset();st='idle';draw();showStart()}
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
window.CTWRain={state:()=>({st,idx,t,pat,mv:!!mv,fail:failFx}),_set:o=>{if('t' in o)t=o.t;if('pat' in o)pat=o.pat},step,danger,sh1:x=>shallow(4,x),sh2:x=>shallow(20,x),bike,begin};
})();
