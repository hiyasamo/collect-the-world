/* 물건을 처음 누르면 뜨는 설명 카드 (2026-12-19 지희)
   "처음 시작할 때 안내문도 없애고 … 방에 있는 물건 눌러 보라 하고, 누르면 설명이 나오는 거야.
    설명 밑에 구경하기 누르면 해당 기능에 들어가는 거고. 어떤 물건이든 처음 누르면 그렇게 뜨는 거야."
   - 앱을 새로 설치한 사람에게만(R.ft=1, index.html B3가 처음 설치 때 적어요). 이미 쓰던 사람에겐 안 떠요.
   - 기능 물건(창고 「기능」 목록 room-catalog.js INFO에 있는 것)을 처음 누르면: 이름 · 한 줄 설명 · 「닫기」「구경하기」.
     구경하기 = 그 기능 열기. 닫기 = 방에 그대로. 어느 쪽이든 그 물건은 다음부터 바로 열려요(R.ftS[이름]=1).
   - 첫 카드 맨 아래에만 「꾹 누르면 옮기거나 크기를 바꿀 수 있어요」.
   - 장식 소품을 처음 누르면 카드 없이 한 번만 짧게 알려 줘요(R.ftD).
   - 물건을 두 개 구경하고 방으로 돌아오면 인형이 창고를 한 번 알려 줘요(R.dollHi='store', 말은 onboarding.js HI.store).
   - 천사 인형은 카드 없이 바로 창고를 열어요. 꾸미기 중·창고가 열려 있을 땐 안 떠요. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const T=s=>{try{return typeof window.T==='function'?window.T(s):s}catch(e){return s}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const on=()=>{try{return typeof R!=='undefined'&&R&&R.ft===1}catch(e){return false}};
const save=()=>{try{saveR()}catch(e){}};
const info=id=>{try{return window.CTWCatalog&&CTWCatalog.info&&CTWCatalog.info(id)}catch(e){return null}};
const css=document.createElement('style');css.textContent=
 '#ctwFt{position:fixed;inset:0;z-index:2147482000;background:rgba(60,50,40,.28);font-family:system-ui,-apple-system,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif;-webkit-user-select:none;user-select:none}'
+'#ctwFt .rg{position:fixed;border-radius:16px;box-shadow:0 0 0 3px #fff,0 0 0 6px #e8967a,0 0 22px 8px rgba(255,255,255,.7);pointer-events:none}'
+'#ctwFt .cd{position:fixed;left:50%;transform:translateX(-50%);width:min(336px,calc(100vw - 36px));box-sizing:border-box;background:#fffdf8;border-radius:20px;padding:16px 18px 14px;box-shadow:0 10px 30px rgba(0,0,0,.25);color:#4a3b36}'
+'#ctwFt .cd b{display:block;font-size:19px;font-weight:600}'
+'#ctwFt .cd p{margin:6px 0 12px;font-size:15px;line-height:1.5;color:#6a5a52}'
+'#ctwFt .bt{display:flex;gap:8px}'
+'#ctwFt .bt button{flex:1;min-height:46px;border-radius:13px;font:500 16px inherit;font-family:inherit;border:1px solid #dccfc2;background:#fff;color:#4a3b36;cursor:pointer}'
+'#ctwFt .bt button.go{flex:1.6;border:0;background:var(--ctw-hi-bt,#8fa582);color:#fff}'
+'#ctwFt .cd small{display:block;margin-top:11px;padding-top:9px;border-top:1px dashed #e3d8cc;font-size:13px;color:#a08a78;text-align:center}';
document.head.appendChild(css);
let passing=false,box=null;
function close(){if(box){box.remove();box=null}}
function show(id,el,inf){close();R.ftS=R.ftS&&typeof R.ftS==='object'?R.ftS:{};const first=!Object.keys(R.ftS).length;R.ftS[id]=1;if(R.dollHi==='hello')R.dollHi=0;save();
  let f=null;try{f=window.CTWCatalog&&CTWCatalog.carrier&&CTWCatalog.carrier(id)}catch(e){}
  const r=((f&&f.el)||el).getBoundingClientRect(),o=document.createElement('div');o.id='ctwFt';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',T(inf[0]));
  o.innerHTML=(r.width>4?'<i class="rg" style="left:'+(r.left-6)+'px;top:'+(r.top-6)+'px;width:'+(r.width+12)+'px;height:'+(r.height+12)+'px"></i>':'')
    +'<div class="cd"><b>'+esc(T(inf[0]))+'</b><p>'+esc(T(inf[1]))+'</p><div class="bt"><button type="button" class="no">'+esc(T('닫기'))+'</button><button type="button" class="go">'+esc(T('구경하기'))+'</button></div>'
    +(first?'<small>'+esc(T('물건을 꾹 누르면 옮기거나 크기를 바꿀 수 있어요'))+'</small>':'')+'</div>';
  document.body.appendChild(o);box=o;
  /* 카드는 물건 아래에, 자리가 모자라면 위에 */
  const c=o.querySelector('.cd'),h=c.offsetHeight,below=r.bottom+16,top=below+h<innerHeight-12?below:Math.max(12,r.top-16-h);c.style.top=top+'px';
  o.querySelector('.no').onclick=e=>{e.stopPropagation();close();later()};
  o.querySelector('.go').onclick=e=>{e.stopPropagation();close();passing=true;try{el.click()}finally{passing=false}};
  o.addEventListener('click',e=>{if(e.target===o){close();later()}});
  ['pointerdown','touchstart','mousedown'].forEach(t=>o.addEventListener(t,e=>e.stopPropagation(),{passive:true}))}
/* 두 개 구경한 뒤 방으로 돌아오면 인형이 창고를 알려 줘요(한 번) */
function later(){if(!on()||R.ftSt)return;if(Object.keys(R.ftS||{}).length<2)return;R.ftSt=1;R.dollHi='store';save();setTimeout(()=>{try{if(R.dollHi==='store'){R.dollHi=0;save()}}catch(e){}},14000)}
setInterval(()=>{try{if(!on()||R.ftSt||box)return;const sub=$('sub');if(sub&&!sub.hidden)return;if($('fuS')||$('ctwPick'))return;later()}catch(e){}},900);
document.addEventListener('click',e=>{if(passing||!on())return;
  const A=window.CTWRoom;if(!A||!A.ready||A.edit)return;if($('fuS')||$('ctwPick')||box)return;const sub=$('sub');if(sub&&!sub.hidden)return;
  let el=e.target,id='',inf=null;for(let k=0;el&&el!==document.body&&k<6;k++,el=el.parentElement){if(el.id&&(inf=info(el.id))){id=el.id;break}}
  if(!inf||(R.ftS&&R.ftS[id]))return;
  e.stopImmediatePropagation();e.preventDefault();show(id,el,inf)},true);
/* 장식 소품: index.html tapAt 이 불러요 */
function decor(f){try{if(!on()||R.ftD)return;R.ftD=1;save();toast(T('꾸미는 소품이에요. 꾹 누르면 옮길 수 있어요'))}catch(e){}}
window.CTWFirstTap={decor,close,get open(){return !!box}};
})();
