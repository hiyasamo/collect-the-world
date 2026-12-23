/* 창가 참새 (2026-12-23 지희 「창문에 참새가 간헐적으로 나와서 창틀에 앉게」, 그림·소리: 동생 sparrow-assets)
   - 앱을 켜면 2~5초 뒤 참새가 창밖 하늘에서 작게 나타나 다가와 창틀에 앉아요(떠날 땐 다시 창밖으로 작아지며).
     두리번(갸웃)·콩콩 하며 누를 때까지 있어요. 누르면 「짹」 하고 날아가고, 2~6분 뒤 다시 와요.
   - 밤낮없이 와요(지희). 창밖이 비·눈(winCond: rain·snow)인 날, 꾸미기 중, 다른 화면, 앱을 내렸을 때, 창문을 창고에 넣었을 때는 안 와요.
   - 그림: sparrow/sparrow-{fly1,fly2,sit,look,hop}.webp (256×256, 오른쪽을 봄, 앉은 발끝 y=232). 왼쪽으로 갈 땐 좌우 뒤집기.
   - 창틀 자리: 스킨(창문 그림 폴더)마다 SILL[dir]={y: 창 높이 중 창틀 윗면, x:[앉을 수 있는 왼쪽, 오른쪽]} (창 너비 비율).
   - 움직임 줄이기면 날지 않고 창틀에 살며시 나타났다 사라져요. 기록은 남기지 않아요. */
(function(){
'use strict';
const SILL={room2:{y:0.925,x:[.16,.52]},room3:{y:0.94,x:[.22,.76]},room4:{y:0.94,x:[.26,.64]},room6:{y:0.95,x:[.3,.7]},
  room7:{y:0.895,x:[.32,.68]},room9:{y:0.93,x:[.12,.88]},room10:{y:0.97,x:[.32,.68]}};
/* 2026-12-24 지희·동생: 방마다 다른 참새(그림: 동생). sparrow/<방>-<자세>.webp, 표에 없는 창문은 기본 참새 */
const KIND={room2:'bw',room3:'cat',room4:'sage',room6:'warm',room7:'bear',room9:'cafe',room10:'eu'};let kind='';
const IMG=k=>kind?'sparrow/'+kind+'-'+k+'.webp?v=1':'sparrow/sparrow-'+k+'.webp?v=1',FR=['fly1','fly2','sit','look','hop'];
const preload=()=>FR.forEach(k=>{const i=new Image();i.src=IMG(k)});
const reduced=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const rnd=(a,b)=>a+Math.random()*(b-a);
let timer=0,bird=null,raf=0;
const win=()=>{const A=window.CTWRoom;return A&&A.L?A.L.find(q=>q.k==='window'):null};
function dirOf(f){const im=f&&f.el&&f.el.querySelector('img');const m=im&&(im.getAttribute('src')||'').match(/(room\d+)\//);return m?m[1]:'room2'}
function canCome(){const A=window.CTWRoom,f=win();if(!A||!A.ready||!f||!f.el||!f.el.offsetParent)return false;
  if(A.edit||A.hid(f)||document.hidden)return false;if(typeof curSub!=='undefined'&&curSub)return false;
  let c='clear';try{c=window.winCond?window.winCond():'clear'}catch(e){}if(c==='rain'||c==='snow')return false;
  const r=f.el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return false;return true}
/* 2026-12-24 지희: 앱을 켜면 거의 바로(2~5초) 날아오고, 누를 때까지 안 가요.
   눌러서 보낸 뒤에만 2~6분 쉬었다 와요. 다른 화면·꾸미기·비 때문에 잠깐 사라졌으면 돌아오는 대로 2~5초 뒤 다시 와요 */
function wait(ms){clearTimeout(timer);timer=setTimeout(function t(){if(bird)return;if(canCome())come();else timer=setTimeout(t,3000)},ms)}
const soon=()=>wait(rnd(2e3,5e3)),later=()=>wait(rnd(120e3,360e3));
function sched(){later()}
function gone(){cancelAnimationFrame(raf);raf=0;if(bird){bird.remove();bird=null}}
/* 날기: from→to 를 dur 동안, 날개 위·아래를 번갈아 */
/* 날기: from→to 를 dur 동안. s 는 크기(멀리 창밖 하늘에선 작게), o 는 투명도. 날개 위·아래를 번갈아 */
function fly(b,from,to,dur,done){const im=b.firstChild,t0=performance.now(),flip=to.x<from.x?-1:1;
  const fs=from.s||1,ts=to.s||1,fo=from.o!=null?from.o:1,to_=to.o!=null?to.o:1;
  const step=t=>{if(!bird||bird!==b)return;const p=Math.min(1,(t-t0)/dur),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2,arc=Math.sin(p*Math.PI)*-0.12*b._w,sc=fs+(ts-fs)*e;
    b.style.left=(from.x+(to.x-from.x)*e)+'px';b.style.top=(from.y+(to.y-from.y)*e+arc)+'px';
    b.style.opacity=String(fo+(to_-fo)*Math.min(1,p*2.2));b.style.transform='scale('+(sc*flip)+','+sc+')';
    im.src=IMG(Math.floor((t-t0)/90)%2?'fly2':'fly1');if(p<1)raf=requestAnimationFrame(step);else done()};raf=requestAnimationFrame(step)}
/* 방 안에서 제일 위(창문 누르는 자리·다른 소품보다 위)에 */
function topZ(rm){let z=1;for(const c of rm.children){const v=parseInt(getComputedStyle(c).zIndex);if(v>z&&v<1e5)z=v}return z}
function chirp(){try{const a=new Audio('sparrow/chirp.mp3?v=1');a.volume=.8;const p=a.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function come(){const f=win();if(!f||bird){sched();return}
  kind=KIND[dirOf(f)]||'';const el=f.el,rm=el.offsetParent,S=SILL[dirOf(f)]||SILL.room2,W=el.offsetWidth,H=el.offsetHeight,L=el.offsetLeft,T=el.offsetTop;
  const bw=Math.max(24,Math.min(56,W*.15)),fx=bw*.5,fy=bw*232/256;/* 발끝 기준점 */
  const sx=L+W*rnd(S.x[0],S.x[1]),sy=T+H*S.y,fromRight=Math.random()<.5;
  const b=document.createElement('button');b.type='button';b.className='ctw-sparrow';b.setAttribute('aria-label','참새');
  b.innerHTML='<img alt="" draggable="false" src="'+IMG('fly1')+'">';b._w=bw;
  Object.assign(b.style,{width:bw+'px',height:bw+'px',zIndex:String(topZ(rm)+1)});
  rm.appendChild(b);bird=b;
  /* 창밖 하늘(창 안쪽 위)에서 작게 나타나 다가오며 커져요 — 2026-12-23 지희 「창문 밖에서 날아와야지」 */
  const skyX=()=>L+W*rnd(S.x[0],S.x[1]),skyY=T+H*rnd(.18,.34);
  const sit={x:sx-fx,y:sy-fy},enter={x:skyX()-fx,y:skyY-fy*.5,s:.3,o:0};
  let leaving=false,tick=0;
  const leave=(tap)=>{if(leaving||bird!==b)return;leaving=true;clearTimeout(tick);if(tap)chirp();
    if(reduced()){b.style.transition='opacity .4s';b.style.opacity='0';setTimeout(()=>{if(bird===b)gone();sched()},450);return}
    const x0=parseFloat(b.style.left),y0=parseFloat(b.style.top);
    fly(b,{x:x0,y:y0},{x:skyX()-fx,y:T+H*rnd(.1,.24)-fy*.5,s:.25,o:0},tap?800:1200,()=>{if(bird===b)gone();sched()})};
  b.addEventListener('pointerdown',e=>e.stopPropagation());
  b.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();leave(true)});
  /* 앉아 있는 동안: 두리번·콩콩, 가끔 반대쪽 보기. 방 상태가 바뀌면 바로 날아가요 */
  const stay=()=>{const im=b.firstChild;im.src=IMG('sit');
    const beat=()=>{if(bird!==b||leaving)return;if(!canCome()){gone();soon();return}
      const r=Math.random();
      if(r<.38){im.src=IMG('look');tick=setTimeout(()=>{if(!leaving&&bird===b)im.src=IMG('sit');tick=setTimeout(beat,rnd(500,1100))},rnd(700,1300));return}
      if(r<.66&&!reduced()){im.src=IMG('hop');const nx=Math.max(L+W*S.x[0],Math.min(L+W*S.x[1],parseFloat(b.style.left)+fx+(Math.random()<.5?-1:1)*bw*.35))-fx;
        b.style.transition='left .22s ease-out';b.style.left=nx+'px';tick=setTimeout(()=>{b.style.transition='';if(!leaving&&bird===b)im.src=IMG('sit');tick=setTimeout(beat,rnd(500,1000))},240);return}
      if(r<.8)b.style.transform=b.style.transform?'':'scaleX(-1)';
      tick=setTimeout(beat,rnd(700,1400))};
    tick=setTimeout(beat,rnd(600,1000))};
  if(reduced()){Object.assign(b.style,{left:sit.x+'px',top:sit.y+'px',opacity:'0',transition:'opacity .5s'});b.firstChild.src=IMG('sit');requestAnimationFrame(()=>{b.style.opacity='1'});setTimeout(()=>{b.style.transition='';stay()},500)}
  else fly(b,enter,sit,1500,()=>{b.style.opacity='1';b.style.transform=Math.random()<.5?'scaleX(-1)':'';stay()})}
const st=document.createElement('style');st.textContent='.ctw-sparrow{position:absolute;left:0;top:0;padding:0;margin:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transform-origin:50% 90%}.ctw-sparrow img{display:block;width:100%;height:100%;pointer-events:none;-webkit-user-drag:none;user-select:none}';
document.head.appendChild(st);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(bird)gone();clearTimeout(timer)}else if(!bird)soon()});
function boot(){if(!window.CTWRoom||!CTWRoom.ready){setTimeout(boot,500);return}try{const f=CTWRoom.L.find(q=>q.k==='window');kind=KIND[dirOf(f)]||''}catch(e){}preload();soon()}
boot();
window.CTWSparrow={come:()=>{if(canCome()){gone();come();return true}return false},bird:()=>bird,leave:()=>{if(bird)bird.click()},can:canCome};
})();
