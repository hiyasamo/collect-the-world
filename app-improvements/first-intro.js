/* 처음 설치한 사람에게: 앱이 열리기 전에 소개 그림 3장 (2026-12-14 지희)
   - 표지 → 앱 소개 → "처음엔 이것만 알면 돼요". 아래 「넘기기」로 끝까지 보고, 마지막은 「시작하기」.
   - 건너뛰기는 없어요. 그림은 한국어라서 한국어일 때만 보여줘요.
   - 기록: R.intro0(보기 시작함) · R.intro1(다 봤음). 중간에 앱을 닫으면 다음에 열 때 처음부터 다시 보여줘요.
   - 이미 쓰던 사람(기록이 있는 폰)에게는 안 떠요. 그림: intro/1.jpg ~ 3.jpg */
(function(){
'use strict';
/* 2026-12-19 지희: 소개 그림은 없앴어요("처음 시작할 때 안내문도 없애고 기본 스킨 고르라고 하고"). 첫 화면은 방 고르기(doll-pick.js), 설명은 물건을 처음 누를 때(first-tap.js).
   그림(intro/)과 아래 코드는 남겨 뒀어요. 되살리려면 이 줄만 지워요 */
return;
let lang='ko';try{lang=(window.CTWI18N&&window.CTWI18N.lang)||'ko'}catch(e){}
if(lang!=='ko')return;
let pend=false;try{const r=JSON.parse(localStorage.getItem('geulmoum.room.v1')||'null');pend=!!(r&&r.intro0&&!r.intro1)}catch(e){}
if(!window.CTW_FRESH&&!pend)return;
const IM=[['intro/1.jpg','세상수집가. 창작하고 기록하고 수집하고 꾸미기를 좋아하는 사람들을 위한 앱'],
  ['intro/2.jpg','앱 소개. 나만의 방에 나만의 세상을 모아요. 창작, 기록, 수집, 꾸미기'],
  ['intro/3.jpg','처음엔 이것만 알면 돼요. 물건을 톡 누르면 열려요. 꾹 누르면 꾸미기. 천사 인형은 창고. 이건 뭐지 싶을 땐 오른쪽 아래 버튼의 물건 설명서. 폰을 바꾸기 전에 전체 백업']];
/* R은 앱 코드가 만든 뒤에 써요 */
function setR(k){let t=0;const f=()=>{try{if(typeof R!=='undefined'&&R&&typeof saveR==='function'){if(!R[k]){R[k]=1;saveR()}return}}catch(e){}if(++t<120)setTimeout(f,250)};f()}
setR('intro0');
const css=document.createElement('style');css.textContent=
 '#ctwIntro{position:fixed;inset:0;z-index:2147483000;background:#fbf4ea;display:flex;flex-direction:column;padding:env(safe-area-inset-top,0px) 0 0;touch-action:none;-webkit-user-select:none;user-select:none}'
+'#ctwIntro .st{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:8px 8px 0}'
+'#ctwIntro img{display:block;max-width:100%;max-height:100%;object-fit:contain;transition:opacity .25s ease;-webkit-user-drag:none}'
+'#ctwIntro img.fd{opacity:0}'
+'#ctwIntro .bt{flex:none;padding:10px 22px calc(env(safe-area-inset-bottom,0px) + 18px);display:flex;flex-direction:column;align-items:center;gap:12px}'
+'#ctwIntro .dt{display:flex;gap:8px}#ctwIntro .dt i{width:8px;height:8px;border-radius:50%;background:#e2d2c4;transition:background .2s,width .2s}#ctwIntro .dt i.on{width:22px;border-radius:4px;background:#b98a7a}'
+'#ctwIntro button{width:100%;max-width:360px;min-height:54px;border:0;border-radius:27px;background:#4a3b36;color:#fffaf3;font:400 23px "Gamja Flower",sans-serif;letter-spacing:.5px;cursor:pointer}'
+'#ctwIntro button:active{transform:scale(.98)}';
document.head.appendChild(css);
const o=document.createElement('div');o.id='ctwIntro';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','세상수집가 소개');
o.innerHTML='<div class="st"><img alt=""></div><div class="bt"><div class="dt" aria-hidden="true">'+IM.map(()=>'<i></i>').join('')+'</div><button type="button"></button></div>';
const im=o.querySelector('img'),bt=o.querySelector('button'),dots=[...o.querySelectorAll('.dt i')];
let i=0;
function show(){im.src=IM[i][0];im.alt=IM[i][1];dots.forEach((d,k)=>d.classList.toggle('on',k===i));bt.textContent=i<IM.length-1?'넘기기':'시작하기';bt.setAttribute('aria-label',(i+1)+' / '+IM.length+' · '+bt.textContent)}
bt.onclick=e=>{e.stopPropagation();
  if(i<IM.length-1){i++;im.classList.add('fd');setTimeout(()=>{show();const done=()=>im.classList.remove('fd');if(im.complete)done();else{im.onload=done;im.onerror=done}},180);return}
  setR('intro1');o.remove();css.remove()};
/* 아래 화면으로 누름이 가지 않게 */
['pointerdown','touchstart','mousedown','click'].forEach(t=>o.addEventListener(t,e=>{if(e.target!==bt)e.stopPropagation()},{passive:true}));
show();(document.body||document.documentElement).appendChild(o);
/* 다음 그림 미리 받아두기 */
setTimeout(()=>IM.slice(1).forEach(([u])=>{const p=new Image();p.src=u}),300);
})();
