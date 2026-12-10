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
  '<div class="rp-top"><span>엽서 1장</span><span id="rpStep">0 / 5 걸음</span></div>'+
  '<div class="rp-stage" id="rpStage"><svg id="rpV" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 560" role="img" aria-label="비 오는 골목">'+
    '<image href="'+A+'alley.svg" x="0" y="0" width="360" height="560"/>'+
    '<image id="rpP1" x="122" y="392.5" width="116" height="57"/><image id="rpP2" x="122" y="127.5" width="116" height="57"/>'+
    '<image href="'+A+'mailbox.svg" x="151" y="11" width="58" height="76"/>'+
    '<image id="rpArw" href="'+A+'start-of-bicycle-pass.svg" x="0" y="232" width="52" height="28.5" opacity="0"/>'+
    '<image id="rpBk" href="'+A+'bicycle.svg" x="0" y="0" width="112" height="65.8"/>'+
    '<image id="rpCo" x="0" y="0" width="46" height="58.4"/>'+
    '<image id="rpSp" href="'+A+'splash-burst.svg" x="0" y="0" width="92" height="61.3" opacity="0"/>'+
  '</svg></div>'+
  '<p class="rp-hint" id="rpHint" aria-live="polite"></p><p class="rp-foot">톡 누르면 한 걸음 · 잠깐 기다려도 돼요</p>'+
  '<div class="rp-ov" id="rpOv" hidden></div>';

/* ---------- 수치 (360×560 가상 좌표) ---------- */
const Y=[505,421,335,247,156,64],CX=180,MOVE=.18;
const P1=3.2,S1=1.7,P2=3.6,S2=1.4;
/* 쉬는 시간 0.9초 → 1.8초: 횡단로와 두 번째 웅덩이를 이어서 건널 틈이 5초 안에 꼭 오도록 늘렸어요(동생 설명서의 허용 조정) */
const BX0=-66,BX1=426,BSP=150,BREST=1.8,BTR=(BX1-BX0)/BSP,BCY=BTR+BREST,HIT=60;
const PAT=[{dir:1,ph:0},{dir:-1,ph:0},{dir:1,ph:.3}];
let pat=0,won=false;
let st='idle',idx=0,t=0,mv=null,last=0,raf=0,lockUntil=0,lastPass=-1,failFx=null,prevBike=null,landT=0;
const q=s=>svP.querySelector(s);
let calm=false;try{calm=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
const sh1=x=>(x%P1)<S1;
const sh2=x=>((x+1+PAT[pat].ph)%P2)<S2;
function bike(x){const k=Math.floor(x/BCY),u=x-k*BCY,d=(k%2?-1:1)*PAT[pat].dir;return {k,u,d,on:u<BTR,x:u<BTR?(d>0?BX0+BSP*u:BX1-BSP*u):null}}
const danger=x=>{const b=bike(x);return b.on&&Math.abs(b.x-CX)<=HIT};
const shallowAt=(i,x)=>i===1?sh1(x):sh2(x);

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
function showStart(){st='idle';ov('<div class="rp-card"><img class="rp-art" src="'+A+'courier-idle.svg" alt=""><h3>엽서 한 장 배달하기</h3><p>자전거와 물웅덩이를 보고 건너요.</p><div class="rp-row">'+BTN('start','시작',1)+BTN('menu','게임기')+'</div></div>')}
function showFail(kind){ov('<div class="rp-card"><img class="rp-art" src="'+A+'courier-idle.svg" alt=""><h3>'+(kind==='water'?'깊은 물을 밟았어요':'자전거가 가까웠어요')+'</h3><p>'+(kind==='water'?'물이 잦아들 때 건너봐요.':'자전거가 지나간 뒤 건너봐요.')+'</p><div class="rp-row">'+BTN('retry','다시 하기',1)+BTN('menu','게임기')+'</div></div>')}
function showWin(){ov('<div class="rp-card wide"><h3>엽서를 배달했어요!</h3><div class="rp-pc"><img src="'+A+'postcard-back.svg" alt=""><span>비 오는 날에도<br>네 편지가 도착했어.</span></div><div class="rp-row">'+BTN('again','한 판 더',1)+BTN('menu','게임기')+'</div><p class="rp-next">다음 판은 자전거 방향이나 웅덩이 타이밍이 조금 달라져요.</p></div>')}

/* ---------- 진행 ---------- */
function reset(){idx=0;t=0;mv=null;lastPass=-1;failFx=null;prevBike=null;last=0}
function begin(){reset();st='play';ovClose();lockUntil=performance.now()+220;audioOn();draw();loop()}
function step(){
  if(st!=='play'||mv||performance.now()<lockUntil||idx>=5)return;
  mv={from:idx,to:idx+1,t0:t};
  if(idx+1<5)play('step',.45);
}
function land(){
  idx=mv.to;mv=null;landT=t;
  if(idx===1||idx===4){if(!shallowAt(idx,t)){fail('water');return}}
  if(idx===3&&danger(t)){fail('bike');return}
  if(idx===5){st='won';won=true;play('delivery',.55);draw();setTimeout(()=>{if(st==='won')showWin()},420)}
}
function fail(kind){
  st='fail';failFx={kind,t0:performance.now()};
  if(kind==='water')play('splash',.55);
  draw();
  setTimeout(()=>{if(st==='fail')showFail(kind)},kind==='water'?420:380);
  fxLoop();
}
function fxLoop(){if(st!=='fail'||!failFx)return;draw();if(performance.now()-failFx.t0<500)requestAnimationFrame(fxLoop)}
function tick(dt){
  const t0=t;t+=dt;
  const b=bike(t);
  if(b.on&&b.k!==lastPass&&b.u>.08){lastPass=b.k;play('bell',.32)}
  if(mv&&t-mv.t0>=MOVE){t=Math.max(t,mv.t0+MOVE);land();if(st!=='play')return}
  if(idx===3&&!mv){
    /* 프레임이 길어도 지나간 자전거를 놓치지 않게 이전·현재 위치로 함께 봐요 */
    const a=bike(Math.max(t0,landT)); /* 올라선 순간부터만 따져요 */
    let hit=danger(t);
    if(!hit&&a.on&&b.on&&a.k===b.k){const lo=Math.min(a.x,b.x),hi=Math.max(a.x,b.x);hit=hi>=CX-HIT&&lo<=CX+HIT}
    if(hit){fail('bike');return}
  }
}
function hintText(){
  if(st!=='play')return ['',''];
  const L=t+MOVE;
  if(mv)return [q('#rpHint').textContent,q('#rpHint').className.replace('rp-hint','').trim()];
  if(idx===0||idx===3){const i=idx===0?1:4;const ok=shallowAt(i,L)&&shallowAt(i,L+.25);return ok?['지금 건너도 돼요','go']:['잠깐 기다려요','wait']}
  if(idx===1)return ['징검돌로 건너가요','go'];
  if(idx===2){
    /* 횡단로에 올라선 뒤 두 번째 웅덩이로 빠져나갈 틈까지 있을 때만 "지금" */
    if(danger(L)||danger(L+.15)||danger(L+.3))return ['자전거가 지나간 뒤 건너요','wait'];
    /* 올라선 뒤 0.6초 넘게 "건너도 되는" 틈이 이어질 때만 알려줘요 */
    let run=0;
    for(let b=L+.3;b<L+3.6;b+=.05){if(danger(b)||danger(b+.25))break;if(sh2(b+MOVE)&&sh2(b+MOVE+.25)){run+=.05;if(run>=.6)return ['지금 건너도 돼요','go']}else run=0}
    return ['잠깐 기다려요','wait'];
  }
  if(idx===4)return ['우체통까지 한 걸음!','go'];
  return ['',''];
}
function draw(){
  const p1=sh1(t),p2=sh2(t);
  const setP=(el,low,cy)=>{el.setAttribute('href',A+(low?'puddle-low.svg':'puddle-full.svg'));const pul=low||calm?1:1+.035*Math.sin(t*5.2);const w=116*pul,h=57*pul;el.setAttribute('x',CX-w/2);el.setAttribute('y',cy-h/2);el.setAttribute('width',w);el.setAttribute('height',h)};
  setP(q('#rpP1'),p1,Y[1]);setP(q('#rpP2'),p2,Y[4]);
  const b=bike(t),bk=q('#rpBk'),ar=q('#rpArw');
  if(b.on){bk.setAttribute('opacity',1);bk.setAttribute('transform',b.d>0?'translate('+(b.x-56)+' '+(Y[3]-38)+')':'translate('+(b.x+56)+' '+(Y[3]-38)+') scale(-1 1)');ar.setAttribute('opacity',0)}
  else{bk.setAttribute('opacity',0);
    /* 쉬는 동안: 다음에 들어올 쪽을 화살표로 알려줘요 */
    const nd=-b.d;ar.setAttribute('opacity',st==='play'?.85:0);ar.setAttribute('transform',nd>0?'translate(14 0)':'translate(346 0) scale(-1 1)')}
  let cy=Y[idx],img='courier-idle.svg';
  if(mv){const k=Math.min(1,(t-mv.t0)/MOVE),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;cy=Y[mv.from]+(Y[mv.to]-Y[mv.from])*e;img='courier-step.svg'}
  const sp=q('#rpSp');let spO=0;
  if(st==='fail'&&failFx){const k=Math.min(1,(performance.now()-failFx.t0)/240);
    if(failFx.kind==='bike')cy+=10*Math.sin(Math.min(1,k)*Math.PI/2);
    else{spO=k<1?1:Math.max(0,1-((performance.now()-failFx.t0)-240)/200);sp.setAttribute('x',CX-46);sp.setAttribute('y',Y[idx]-40)}}
  sp.setAttribute('opacity',spO);
  const co=q('#rpCo');co.setAttribute('href',A+img);co.setAttribute('x',CX-23);co.setAttribute('y',cy-36);
  $('rpStep').textContent=(mv?mv.from:idx)+' / 5 걸음';
  const [h,c]=hintText(),hp=$('rpHint');if(hp.textContent!==h)hp.textContent=h;hp.className='rp-hint'+(c?' '+c:'');
  const sb=$('rpSnd');const m=muted();if(sb.dataset.m!==String(m)){sb.dataset.m=String(m);sb.innerHTML=m?ICO.off:ICO.on;sb.setAttribute('aria-label',m?'소리 켜기':'소리 끄기')}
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
function stop(){cancelAnimationFrame(raf);raf=0;last=0;hush();try{if(ac&&ac.state==='running')ac.suspend()}catch(e){}}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(raf);raf=0;last=0;hush()}
  else if(typeof curSub!=='undefined'&&curSub==='rain'&&st==='play'){try{if(ac&&ac.state==='suspended')ac.resume()}catch(e){}loop()}
});

/* ---------- 입력 ---------- */
svP.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(e.target.closest('header,button,.rp-ov'))return;if(st!=='play')return;e.preventDefault();step()});
svP.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');
  if(b){const a=b.dataset.a;
    if(a==='start'||a==='retry')begin();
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
window.CTWRain={state:()=>({st,idx,t,pat,mv:!!mv,fail:failFx&&failFx.kind}),_set:o=>{if('t' in o)t=o.t;if('pat' in o)pat=o.pat},step,danger,sh1,sh2,bike,begin};
})();
