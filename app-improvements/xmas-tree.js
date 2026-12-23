/* 크리스마스 트리 (2026-12-23 그림·소리: 동생 ctw-christmas-tree, 지희: 창고 소품으로)
   - 방 소품 k xtree, 누르는 자리 #xtr. 처음엔 창고에 들어 있어요(천사 인형 창고 → 놀기·마음 → 방에 두기).
   - 그림은 스킨마다 다른 트리: room2(흑백)·room3(고양이)·room4(세이지)·room6(따뜻한)·room7(곰)·room9(카페)·room10(공주)/xtree.png
     (동생 PNG를 배경 지운 분홍 자국만 빼서 그대로)
   - 짧게 누르면 오르골 징글벨(xmas/jingle-bells.mp3, 8.4초)이 한 번 흐르고, 트리 위 전구가 음마다 차례로 켜졌다 흐려져요.
     다시 누르면 바로 멈춰요. 길게 누르기·끌기는 다른 소품처럼 꾸미기.
   - 꾸미기를 켜거나, 스킨을 바꾸거나, 다른 화면을 열거나, 앱을 내리거나, 트리를 창고에 넣으면 소리와 불빛을 멈춰요.
   - 배경음악이 켜져 있었으면 캐럴 동안만 쉬었다가 다시 켜요.
   - 전구 자리·음 시각: xmas/tree.json (동생 lights.json·cue-times.json). 움직임 줄이기 설정이면 전구를 한 번에 은은하게.
   - 기록은 아무것도 남기지 않아요(위치·크기는 다른 소품과 같은 방 배치 기록). */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const T=(s)=>typeof window.T==='function'?window.T(s):s;
const SK={'room2/':'bw','room3/':'cat','room4/':'sage','room6/':'warm','room7/':'bear','room9/':'cafe','room10/':'eu'};
let D=null,au=null,ov=null,raf=0,ci=0,bgWas=false,playing=false,look='';
const reduced=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const tree=()=>{const A=window.CTWRoom;return A&&A.L?A.L.find(q=>q.k==='xtree'):null};
function skin(f){const src=(f&&f.el&&(f.el.getAttribute('src')||(f.el.querySelector&&f.el.querySelector('img')&&f.el.querySelector('img').getAttribute('src'))))||'';const m=src.match(/(room\d+\/)xtree\.png/);return m&&SK[m[1]]||((typeof R!=='undefined'&&R.look&&D&&D.lights[R.look])?R.look:'sage')}
function data(){if(D)return Promise.resolve(D);return fetch('xmas/tree.json?v=1').then(r=>r.json()).then(j=>D=j)}
function box(f){const el=f.el,rm=el&&el.offsetParent;if(!el||!rm)return null;return {l:el.offsetLeft,t:el.offsetTop,w:el.offsetWidth,h:el.offsetHeight,rm,tf:getComputedStyle(el).transform}}
function lightsOn(f){const b=box(f);if(!b||!D)return null;const L=D.lights[skin(f)]||D.lights.sage;
  const o=document.createElement('div');o.className='xtl';o.setAttribute('aria-hidden','true');
  Object.assign(o.style,{left:b.l+'px',top:b.t+'px',width:b.w+'px',height:b.h+'px',transform:b.tf==='none'?'':b.tf,zIndex:(+getComputedStyle(f.el).zIndex||1)+1});
  L.forEach(p=>{const s=document.createElement('i');s.style.left=(p.x*100)+'%';s.style.top=(p.y*100)+'%';s.style.setProperty('--c',p.color);o.appendChild(s)});
  b.rm.appendChild(o);return o}
function stop(fade){playing=false;cancelAnimationFrame(raf);raf=0;
  if(au){try{au.pause()}catch(e){}au.onended=null;au=null}
  const o=ov;ov=null;if(o){if(fade){o.classList.add('end');setTimeout(()=>o.remove(),380)}else o.remove()}
  const h=$('xtr');if(h)h.setAttribute('aria-pressed','false');
  if(bgWas){bgWas=false;try{if(typeof musicStart==='function'&&typeof musicOn!=='undefined'&&!musicOn)musicStart()}catch(e){}}}
function tick(){if(!playing||!au)return;const A=window.CTWRoom,f=tree();
  if(!f||(A&&(A.edit||A.hid(f)))||document.hidden||(typeof curSub!=='undefined'&&curSub)||(typeof R!=='undefined'&&R.look!==look)){stop(false);return}
  const ms=au.currentTime*1000,cues=D.cues.notesMs;
  while(ci<cues.length&&ms>=cues[ci]){const L=ov?ov.children:[];if(L.length&&!reduced()){const s=L[ci%L.length];s.classList.remove('on');void s.offsetWidth;s.classList.add('on')}ci++}
  raf=requestAnimationFrame(tick)}
function play(){const f=tree();if(!f)return;
  /* 소리는 누른 순간에 바로 시작해요(폰에서 막히지 않게). 전구 자리는 그다음에 */
  au=new Audio('xmas/jingle-bells.mp3?v=1');au.preload='auto';
  try{if(typeof musicOn!=='undefined'&&musicOn&&typeof musicStop==='function'){bgWas=true;musicStop()}}catch(e){}
  const p=au.play();playing=true;ci=0;look=typeof R!=='undefined'?R.look:'';
  const h=$('xtr');if(h)h.setAttribute('aria-pressed','true');
  au.onended=()=>stop(true);
  if(p&&p.catch)p.catch(()=>{stop(false);if(typeof toast==='function')toast(T('소리를 켜지 못했어요. 한 번 더 눌러 주세요'))});
  data().then(()=>{if(!playing)return;ov=lightsOn(f);if(ov&&reduced())ov.classList.add('calm');raf=requestAnimationFrame(tick)}).catch(()=>{})}
function boot(){const h=$('xtr');if(!h||!window.CTWRoom||!CTWRoom.ready){setTimeout(boot,400);return}
  if(!h._xt){h._xt=1;h.setAttribute('aria-pressed','false');h.addEventListener('click',e=>{e.stopPropagation();const A=window.CTWRoom;if(A&&A.edit)return;if(playing)stop(false);else play()})}
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop(false)})}
const st=document.createElement('style');st.textContent=`
.xtl{position:absolute;pointer-events:none}
.xtl i{position:absolute;width:15%;min-width:11px;aspect-ratio:1;transform:translate(-50%,-50%) scale(.6);border-radius:50%;opacity:0;background:radial-gradient(circle,#fff 0 16%,var(--c) 30%,color-mix(in srgb,var(--c) 55%,transparent) 50%,transparent 70%)}
.xtl i.on{animation:xtl 1.1s ease-out forwards}
@keyframes xtl{0%{opacity:0;transform:translate(-50%,-50%) scale(.6)}12%{opacity:1;transform:translate(-50%,-50%) scale(1.15)}40%{opacity:.95;transform:translate(-50%,-50%) scale(1)}100%{opacity:.45;transform:translate(-50%,-50%) scale(.9)}}
.xtl.calm i{opacity:.8;transform:translate(-50%,-50%);transition:opacity .5s}
.xtl.end i{transition:opacity .35s;opacity:0!important;animation:none}`;
document.head.appendChild(st);
boot();
window.CTWXmas={play,stop,playing:()=>playing,data:()=>data()};
})();
