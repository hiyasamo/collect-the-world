/* 처음 설치한 사람에게: 첫 화면 「마음에 드는 방을 골라요」 (2026-12-18 지희는 천사 인형 고르기 → 2026-12-19 방 그림으로)
   - 스킨 7개의 천사 인형만(2026-12-18 유럽 공주 방 추가: 일곱 번째는 맨 아래 가운데) 보여줘요(방 이름·미리보기 없음). 누르면 바로 그 스킨의 빈 방(천사 인형만)으로 시작해요.
   - 한국어가 아니어도 나와요(소개 그림은 한국어일 때만).
   - 기록: R.pickPend(골라야 함, index.html B3가 처음 설치 때 적어요) · R.pick1(골랐음). 고르기 전에 앱을 닫으면 다음에 다시 떠요.
   - 이미 쓰던 사람(기록이 있는 폰)에게는 안 떠요. 고른 스킨이 지금 방(세이지)과 다르면 창고 「스킨」과 같은 방법(emptyNew + 새로 고침)으로 바꿔요. */
(function(){
'use strict';
let pend=false;try{const r=JSON.parse(localStorage.getItem('geulmoum.room.v1')||'null');pend=!!(r&&r.pickPend&&!r.pick1)}catch(e){}
if(!window.CTW_FRESH&&!pend)return;
const T=s=>{try{return typeof window.T==='function'?window.T(s):s}catch(e){return s}};
/* [스킨, 그림 폴더, 배경, 이름(읽어 주기용)] */
const SK=[['bw','room2','b2','흑백 방'],['cat','room3','b3','폭닥고양이 방'],['sage','room4','b4','세이지 방'],['bear','room7','bx_bear','하늘색 곰 방'],['warm','room6','bx_warm','따뜻한 방'],['cafe','room9','bx_cafe','고양이카페'],['eu','room10','bx_eu','유럽 공주 방']];
/* 2026-12-19 지희: 인형 대신 방을 보여 주고 고르게(그 방의 처음 배치를 찍은 그림 roomN/start.jpg). 소개 그림 3장은 없애고 이 화면이 첫 화면.
   글씨는 읽기 쉬운 고딕(지희: "폰트 안 바꿔도 될 것 같아, 가독성이 좋네") */
const css=document.createElement('style');css.textContent=
 '#ctwPick{position:fixed;inset:0;z-index:2147482990;background:#fbf4ea;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,1.6vh,14px);padding:calc(env(safe-area-inset-top,0px) + 12px) 16px calc(env(safe-area-inset-bottom,0px) + 12px);box-sizing:border-box;touch-action:none;-webkit-user-select:none;user-select:none;font-family:system-ui,-apple-system,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif}'
+'#ctwPick small{font-size:clamp(13px,3.8vw,15px);color:#b39a86}'
+'#ctwPick h2{margin:-4px 0 0;font:500 clamp(21px,6.2vw,25px)/1.25 inherit;font-family:inherit;color:#6e5646;text-align:center}'
+'#ctwPick p{margin:-4px 0 2px;font-size:clamp(12.5px,3.6vw,14px);color:#a08a78;text-align:center}'
+'#ctwPick .g{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(8px,1.5vh,12px) 10px;width:100%;max-width:380px}'
+'#ctwPick .g button{appearance:none;border:0;background:none;padding:0;margin:0;display:flex;flex-direction:column;align-items:center;gap:4px;font:inherit;font-size:clamp(12.5px,3.7vw,14px);color:#6e5646;cursor:pointer;min-width:0}'
+'#ctwPick .g img{display:block;width:100%;height:min(21vh,44vw);object-fit:cover;object-position:50% 62%;border-radius:13px;background:#f1e6d8;box-shadow:0 2px 8px rgba(110,86,70,.2);pointer-events:none;-webkit-user-drag:none;transition:box-shadow .15s,transform .15s}'
+'#ctwPick .g button:active img,#ctwPick .g button.on img{transform:scale(.97);box-shadow:0 0 0 4px #e8967a}'
+'#ctwPick .g button:last-child:nth-child(3n+1){grid-column:2}'
+'#ctwPick.go .g button:not(.on){opacity:.35}';
document.head.appendChild(css);
const o=document.createElement('div');o.id='ctwPick';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
o.innerHTML='<small>'+T('나만의 방에 하루를 모아요')+'</small><h2>'+T('마음에 드는 방을 골라요')+'</h2><p>'+T('나중에 언제든 바꿀 수 있어요')+'</p><div class="g">'+SK.map(s=>'<button type="button" data-lk="'+s[0]+'"><img alt="" src="'+s[1]+'/start.jpg?v=1"><span>'+T(s[3])+'</span></button>').join('')+'</div>';
o.setAttribute('aria-label',T('마음에 드는 방을 골라요'));
let busy=false;
function pick(s,b){if(busy)return;
  let ok=false;try{ok=typeof R!=='undefined'&&R&&typeof saveR==='function'&&window.CTWRoom&&CTWRoom.ready}catch(e){}
  if(!ok){setTimeout(()=>pick(s,b),250);b.classList.add('on');return}/* 앱이 아직 뜨는 중이면 잠깐 기다렸다가 */
  busy=true;b.classList.add('on');o.classList.add('go');
  R.pick1=1;
  if(s[0]===CTWRoom.LK){try{saveR()}catch(e){}setTimeout(()=>{o.remove();css.remove()},250);return}
  R.furnBy=R.furnBy&&typeof R.furnBy==='object'?R.furnBy:{};R.bgBy=R.bgBy||{};R.bgBy[CTWRoom.LK]=R.bg;
  if(!R.furnBy[s[0]])R.furnBy[s[0]]={};R.emptyNew=R.emptyNew||{};R.emptyNew[s[0]]=1;
  R.look=s[0];R.bg=s[2];R.cur='';R.goRoom=1;
  try{saveR()}catch(e){}
  setTimeout(()=>{try{location.reload()}catch(e){o.remove();css.remove()}},300)}
o.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[data-lk]');if(!b)return;e.stopPropagation();const s=SK.find(q=>q[0]===b.dataset.lk);if(s)pick(s,b)});
/* 아래 화면으로 누름이 가지 않게 */
['pointerdown','touchstart','mousedown'].forEach(t=>o.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
(document.body||document.documentElement).appendChild(o);
})();
