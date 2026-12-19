/* 처음 쓰는 사람 안내
   1) 처음 열 때 둘러보기 4단계 (새로 시작한 사람만, 한 번만). ⋯ 메뉴 「사용 안내」로 다시 볼 수 있어요.
   2) 기능을 처음 쓸 때 한 번만 뜨는 말풍선: window.CTWOnb.tip(key, 대상, 문구)
   기록: R.onb(둘러보기 봤음), R.tips{key:1}(본 말풍선). 기존 기록은 건드리지 않아요. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const save=()=>{try{saveR()}catch(e){}};
const vis=el=>{if(!el||el.hidden)return false;const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')return false;const r=el.getBoundingClientRect();return r.width>4&&r.height>4&&r.bottom>0&&r.top<innerHeight};
const T=window.T||(s=>s);
const STEPS=[
  {t:['#hDiary'],m:'일기장을 누르면<br>오늘 하루를 적을 수 있어요'},
  {t:['#hDoll'],m:'천사 인형을 누르고<br>필요한 소품을 꺼내 보세요~'},
  {t:['#hTv','#hWin','#hNote','#hDiary'],m:'물건을 <b>꾹</b> 누르면 꾸미기가 돼요<br>끌어서 옮기고 겹쳐 놓을 수 있어요'},
  {t:['#ctwRoomFab'],m:'⋯ 버튼에는 기록 검색, 전체 백업,<br>사용 안내가 있어요'}];
let ov=null,hole=null,bub=null,list=[],idx=0,onEnd=null;
function hasData(){try{return !!((typeof items!=='undefined'&&items.length)||(R.photos&&R.photos.length)||(R.diary&&Object.keys(R.diary).length)||(R.memos&&R.memos.length)||(R.nv&&R.nv.list&&R.nv.list.length)||(R.bk&&R.bk.list&&R.bk.list.length)||R.catPrev)}catch(e){return false}}
function clear(){[ov,hole,bub].forEach(e=>e&&e.remove());ov=hole=bub=null;document.documentElement.classList.remove('ctw-onb');window.removeEventListener('resize',draw)}
function place(el,txt,foot,tip){
  const r=el.getBoundingClientRect(),pad=8;
  if(hole){hole.style.left=(r.left-pad)+'px';hole.style.top=(r.top-pad)+'px';hole.style.width=(r.width+pad*2)+'px';hole.style.height=(r.height+pad*2)+'px'}
  bub.innerHTML='<div class="m">'+txt+'</div>'+foot;
  const W=Math.min(300,innerWidth-24);bub.style.width=W+'px';
  const cx=Math.max(12+W/2,Math.min(innerWidth-12-W/2,r.left+r.width/2));bub.style.left=(cx-W/2)+'px';
  const h=bub.offsetHeight,below=r.top+r.height/2<innerHeight*.5;
  let y=below?r.bottom+pad+12:r.top-pad-12-h;y=Math.max(10,Math.min(innerHeight-h-10,y));bub.style.top=y+'px'}
function draw(){const s=list[idx];if(!s)return finish();const el=s.el;if(!vis(el)){idx++;return draw()}
  const last=idx===list.length-1;
  place(el,T(s.m),'<div class="f"><span class="n">'+(idx+1)+' / '+list.length+'</span><span><button type="button" class="sk">'+T('건너뛰기')+'</button><button type="button" class="nx">'+T(last?'시작하기':'다음')+'</button></span></div>');
  bub.querySelector('.sk').onclick=e=>{e.stopPropagation();finish()};
  bub.querySelector('.nx').onclick=e=>{e.stopPropagation();idx++;draw()}}
function finish(){clear();R.onb=1;R.catSeen=1;save();if(onEnd){const f=onEnd;onEnd=null;f()}}
function tour(force){
  if(ov)return;
  try{const fs=$('fuS');if(fs)fs.remove()}catch(e){}
  list=STEPS.filter(s=>force||!R.dollSeen||s.t[0]!=='#hDoll').map(s=>{const el=s.t.map(q=>document.querySelector(q)).find(vis);return el?{el,m:s.m}:null}).filter(Boolean);
  if(!list.length){if(!force){R.onb=1;save()}return}
  idx=0;document.documentElement.classList.add('ctw-onb');
  ov=document.createElement('div');ov.className='ctw-onb-ov';
  ['pointerdown','click','touchstart','mousedown'].forEach(t=>ov.addEventListener(t,e=>{e.stopPropagation();e.preventDefault()},{passive:false}));
  hole=document.createElement('div');hole.className='ctw-onb-hole';
  bub=document.createElement('div');bub.className='ctw-onb-bub';bub.setAttribute('role','dialog');bub.setAttribute('aria-live','polite');
  ['pointerdown','touchstart','mousedown'].forEach(t=>bub.addEventListener(t,e=>e.stopPropagation()));
  document.body.append(ov,hole,bub);window.addEventListener('resize',draw);draw()}
/* 처음 쓸 때 한 번만 뜨는 말풍선 */
let tipEl=null;
function tip(key,target,txt){
  try{R.tips=R.tips&&typeof R.tips==='object'?R.tips:{};if(R.tips[key]||ov||tipEl)return false;
    const el=typeof target==='string'?document.querySelector(target):target;if(!vis(el))return false;
    R.tips[key]=1;save();
    tipEl=document.createElement('div');tipEl.className='ctw-onb-bub tip';tipEl.setAttribute('role','status');
    const hold=bub;bub=tipEl;document.body.appendChild(tipEl);
    place(el,T(txt),'<button type="button" class="ok">'+T('알겠어요')+'</button>');bub=hold;
    /* 말풍선은 누름을 막지 않아요: 아무 데나 누르면 닫히고, 그 누름은 아래 물건에 그대로 가요 */
    const away=e=>{if(e.target&&e.target.closest&&e.target.closest('.ctw-onb-bub.tip .ok'))return;close()};
    const close=()=>{if(tipEl){tipEl.remove();tipEl=null}document.removeEventListener('pointerdown',away,true)};
    tipEl.querySelector('.ok').onclick=e=>{e.stopPropagation();close()};
    setTimeout(()=>document.addEventListener('pointerdown',away,true),0);
    const watch=setInterval(()=>{if(!tipEl){clearInterval(watch);return}if(!el.isConnected||!vis(el)){clearInterval(watch);close()}},400);
    return true}catch(e){return false}}
window.CTWOnb={tour:()=>tour(true),tip,get open(){return !!ov}};
/* 창고를 처음 열면: 여러 개 꺼내기 안내 */
new MutationObserver(()=>{const g=document.querySelector('#fuS .gr');if(g&&!(R.tips&&R.tips.multi)&&g.querySelector('[data-k]'))setTimeout(()=>tip('multi',g,'여러 개 골라서<br>한꺼번에 꺼낼 수 있어요'),250)}).observe(document.body,{childList:true});
/* 시작: 방이 준비되고 다른 창이 없을 때, 새로 시작한 사람에게만 */
let n=0;
function boot(){
  if(R.onb)return;
  if(hasData()){R.onb=1;save();return}
  const A=window.CTWRoom,c=$('cover'),sub=$('sub'),bm=$('bm');
  const busy=!A||!A.ready||A.edit||!!R.dollHi||(c&&c.isConnected&&getComputedStyle(c).display!=='none')||(sub&&!sub.hidden)||(bm&&!bm.hidden)||$('fuS')||!(vis($('hDiary'))||vis($('hDoll')));
  if(busy){if(++n<120)setTimeout(boot,500);return}
  tour(false)}
setTimeout(boot,1800);
/* 빈 방에서 천사 인형이 하는 인사 말풍선: 인형을 눌러 창고가 열리면 사라져요
   처음 설치한 사람은 'diary'(일기장을 가리켜요) → 첫 기록을 남기면 'first'(인형을 가리켜요) 순서예요. 말풍선은 늘 하나만 떠요. */
const HI={new:['어서오세요 세상수집가님♡<br>저를 누르고 방을 먼저 꾸며주세요!','doll'],skin:['짠! 아직 텅 빈 방이에요<br>저를 누르고 좋아하는 걸로 채워주세요♡','doll'],
  diary:['어서오세요 세상수집가님♡<br>일기장을 눌러 <b>오늘 한 줄</b> 남겨보세요','diary'],
  /* 처음 설치(2026-12-18 지희): 일기 대신 창고부터. hello → (창고를 그냥 닫으면) later 한 번 */
  hello:['어서오세요 세상수집가님♡<br>아직 텅 빈 방이에요<br>저를 눌러 창고를 열어 보세요','doll'],later:['필요할 때 언제든 저를 눌러요','doll'],first:['첫 기록을 남겼어요! 잘했어요♡<br>이제 저를 누르면 방을 꾸밀 수 있어요','doll'],
  store:['저를 누르면 창고가 열려요<br>더 많은 기능과 꾸미기 소품이 있어요♡','doll']};
/* 처음 배치가 있는 스킨(2026-12-19 지희: 빈 방 대신 꾸며진 방으로 시작, index 의 DL 표)은 "텅 빈 방" 대신 이 인사말 */
const HID={skin:'짠! 방을 미리 꾸며 뒀어요<br>저를 누르면 마음대로 바꿀 수 있어요♡',hello:'어서오세요 세상수집가님♡<br>궁금한 물건을 눌러 보세요'};/* 처음 설치: 물건을 누르면 설명 카드가 떠요(first-tap.js). 창고는 두 개쯤 구경한 뒤 store 로 알려 줘요 */
const hiText=m=>{try{const A=window.CTWRoom;if(HID[m]&&A&&R.dl&&R.dl[A.LK])return HID[m]}catch(e){}return HI[m][0]};
let hiB=null,hiM='',glowEl=null;
/* 말풍선 색은 방(스킨)마다(2026-12-18 지희): [바탕, 테두리, 글자, 버튼]. 새 스킨은 여기에 한 줄. 없으면 크림·갈색(onboarding.css 기본값) */
const HIC={eu:['#fffaf5','#e7b8b0','#7a5c58','#f2a69a'],bw:['#ffffff','#2b2826','#2b2826','#2b2826'],cat:['#fff6e6','#2f8f83','#5a4444','#e0703f'],sage:['#fdfbf3','#8fa582','#4a4f40','#8fa582'],bear:['#f3fbff','#8fc7e8','#56708a','#f5a9c4'],warm:['#fff1e4','#f0a57e','#6e4a3a','#ef9468'],cafe:['#fff7ea','#9a6b4f','#5a4034','#9a6b4f']};
let hicOn=0;function hiColor(){if(hicOn)return;const A=window.CTWRoom;if(!A||!A.ready)return;hicOn=1;const c=HIC[A.LK];if(!c)return;const st=document.documentElement.style;['bg','bd','tx','bt'].forEach((k,i)=>st.setProperty('--ctw-hi-'+k,c[i]))}
setInterval(()=>{if(!hicOn)hiColor()},400);
const hasDiary=()=>{try{return !!(window.dpAll&&Object.keys(window.dpAll()).length)}catch(e){return false}};
const glow=el=>{if(glowEl&&glowEl!==el)glowEl.classList.remove('ctw-glow');glowEl=el;if(el)el.classList.add('ctw-glow')};
/* 처음 설치한 사람의 창고 안내(R.fr2: 1 인사 → 2 창고를 그냥 닫음 → 3 첫 물건을 놓음, 끝) */
let frOpen=0;
function frStore(){if(R.fr2!==1&&R.fr2!==2)return;
  /* 일기 잠금은 첫 일기를 쓰고 방으로 돌아오면 한 번 */
  if($('fuS')){frOpen=1;return}if(!frOpen)return;frOpen=0;
  const A=window.CTWRoom;if(!A||!A.ready)return;
  /* 처음 배치로 시작한 방은 처음부터 나와 있던 소품을 빼고 세요(안 그러면 아무것도 안 꺼냈는데 칭찬해요) */
  const base=(R.dl&&R.dl[A.LK]&&window.CTWRoomDL)||{};
  const put=A.L.filter(f=>f.el&&!A.hid(f)&&f.k!=='doll'&&f.k!=='vase'&&!base[f.k]);
  if(put.length){R.fr2=3;if(R.dollHi==='later'||R.dollHi==='hello')R.dollHi=0;save();
    const f=put.indexOf(window.__ctwFrLast)>=0?window.__ctwFrLast:put[0];
    setTimeout(()=>{try{f.el.classList.add('ctw-glow');setTimeout(()=>f.el&&f.el.classList.remove('ctw-glow'),4200);tip('firstput',f.el,'잘했어요!♡<br>톡 누르면 열리고,<br>꾹 누르면 옮길 수 있어요')}catch(e){}},500);return}
  if(R.fr2===1){R.fr2=2;R.dollHi='later';save();setTimeout(()=>{if(R.dollHi==='later'){R.dollHi=0;save()}},9000)}}
function dollHi(){
  frStore();
  if(R.fr1===1&&R.fr2&&hasDiary()){const sb=$('sub');if(!(sb&&!sb.hidden))askLock()}
  let mode=R.dollHi;
  if(!mode||!HI[mode]){if(hiB){hiB.remove();hiB=null}glow(null);return}
  if($('fuS')){R.dollHi=0;R.dollSeen=1;save();if(hiB){hiB.remove();hiB=null}glow(null);return}
  const A=window.CTWRoom,sub=$('sub'),bm=$('bm'),inSub=sub&&!sub.hidden;
  /* 첫 기록을 남기고 방으로 돌아오면: 인형이 칭찬하고, 일기 잠금을 한 번 물어봐요 */
  if(mode==='diary'&&!inSub&&hasDiary()){mode=R.dollHi='first';save();setTimeout(askLock,700)}
  const f=A&&A.ready&&A.L&&A.L.find(q=>q.k===HI[mode][1]);
  const off=!f||A.edit||A.hid(f)||inSub||(bm&&!bm.hidden)||document.documentElement.classList.contains('ctw-onb')||$('ctwPick')||$('ctwIntro')||$('ctwFt');
  if(hiB&&hiM!==mode){hiB.remove();hiB=null}
  if(!hiB){hiB=document.createElement('div');hiB.className='ctw-dollhi';hiB.setAttribute('role','status');hiB.innerHTML=T(hiText(mode));hiM=mode;document.body.appendChild(hiB)}
  if(off){hiB.style.display='none';glow(null);return}
  glow(mode==='diary'||mode==='store'||(mode==='hello'&&hiText(mode)===HI.hello[0])?f.el:null);/* 「궁금한 물건을 눌러 보세요」일 땐 인형을 반짝이지 않아요 */
  const r=f.el.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight){hiB.style.display='none';return}
  hiB.style.display='';const W=hiB.offsetWidth,h=hiB.offsetHeight;
  const cx=Math.max(10+W/2,Math.min(innerWidth-10-W/2,r.left+r.width/2));
  hiB.style.left=(cx-W/2)+'px';hiB.style.top=Math.max(8,r.top-h-12)+'px';hiB.style.setProperty('--ax',(r.left+r.width/2-(cx-W/2))+'px')}
setInterval(dollHi,300);
/* 처음 한 번: 일기장을 누르면 다이어리 첫 화면을 건너뛰고 바로 오늘 쓰기로 (뒤로 가면 방으로) */
document.addEventListener('click',e=>{if(R.dollHi!=='diary')return;const b=e.target&&e.target.closest&&e.target.closest('#hDiary');if(!b)return;const A=window.CTWRoom;if(A&&A.edit)return;
  e.stopImmediatePropagation();e.preventDefault();window.dtFrom='room';window.dpDate=new Date();try{openSub('dt')}catch(x){}},true);
/* 첫 기록 뒤 한 번만: 일기장 잠금 묻기 (막지 않는 작은 카드, 나중에 ⋯ 잠금에서도 할 수 있어요) */
function askLock(){if(R.fr1!==1)return;R.fr1=2;save();
  try{if(window.CTWLock&&CTWLock.isLocked&&CTWLock.isLocked('diary'))return;if(R.lock&&R.lock.on&&R.lock.on.diary)return}catch(e){}
  const c=document.createElement('div');c.className='ctw-lkask';c.setAttribute('role','dialog');c.setAttribute('aria-label',T('일기장 잠금'));
  c.innerHTML='<p>🔒 '+T('일기장에 비밀번호를 걸까요?')+'</p><small>'+T('나중에 ⋯ 메뉴의 잠금에서도 할 수 있어요')+'</small><div><button type="button" data-a="no">'+T('괜찮아요')+'</button><button type="button" class="y" data-a="yes">'+T('걸게요')+'</button></div>';
  document.body.appendChild(c);
  c.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;e.stopPropagation();c.remove();
    if(b.dataset.a==='yes'){try{CTWLock.turnOn('diary')}catch(x){}}})}
window.CTWOnb.askLock=askLock;
})();
