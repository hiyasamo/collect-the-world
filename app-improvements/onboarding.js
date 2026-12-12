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
/* 빈 방에서 천사 인형이 하는 인사 말풍선: 인형을 눌러 창고가 열리면 사라져요 */
const HI={new:'어서오세요 세상수집가님♡<br>저를 누르고 방을 먼저 꾸며주세요!',skin:'짠! 아직 텅 빈 방이에요<br>저를 누르고 좋아하는 걸로 채워주세요♡'};
let hiB=null,hiN=0;
function dollHi(){
  const mode=R.dollHi;if(!mode||!HI[mode]){if(hiB){hiB.remove();hiB=null}return}
  if($('fuS')){R.dollHi=0;R.dollSeen=1;save();if(hiB){hiB.remove();hiB=null}return}
  const A=window.CTWRoom,f=A&&A.ready&&A.L&&A.L.find(q=>q.k==='doll'),sub=$('sub'),bm=$('bm');
  const off=!f||A.edit||A.hid(f)||(sub&&!sub.hidden)||(bm&&!bm.hidden)||document.documentElement.classList.contains('ctw-onb');
  if(!hiB){hiB=document.createElement('div');hiB.className='ctw-dollhi';hiB.setAttribute('role','status');hiB.innerHTML=T(HI[mode]);document.body.appendChild(hiB)}
  if(off){hiB.style.display='none';return}
  const r=f.el.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight){hiB.style.display='none';return}
  hiB.style.display='';const W=hiB.offsetWidth,h=hiB.offsetHeight;
  const cx=Math.max(10+W/2,Math.min(innerWidth-10-W/2,r.left+r.width/2));
  hiB.style.left=(cx-W/2)+'px';hiB.style.top=Math.max(8,r.top-h-12)+'px';hiB.style.setProperty('--ax',(r.left+r.width/2-(cx-W/2))+'px')}
setInterval(dollHi,300);
})();
