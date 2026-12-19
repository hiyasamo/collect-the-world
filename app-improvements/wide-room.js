/* 넓은 방 (2026-12-15 지희, 테스터 의견 "방이 답답해요")
   - 창고 배경 칸의 「넓은 방」을 켜면, 배경이 양옆으로 반씩 넓어져 2배가 돼요. 소품 크기는 그대로예요.
   - 손가락으로 옆으로 밀면 민 만큼만 방이 움직이고, 손을 떼면 그 자리에 멈춰요(미끄러지거나 되돌아가지 않아요).
   - 지금 놓인 소품 자리는 그대로 가운데예요. 꾸미기에서 소품을 화면 끝으로 끌면 방이 같이 넘어가요.
   - 넓은 배경은 스킨 배경을 양옆으로 거울처럼 이어 붙인 그림(각 room 폴더의 bg-wide.jpg)이에요. 원래 배경 그림은 그대로예요.
   - 벽이 평평한 배경만 넓힐 수 있어요(내가 그린 배경은 아직 안 돼요. 흑백 방은 2026-12-16 동생이 넓힌 그림으로 돼요).
   - 기록: R.wide(1=켬). 소품이 옆자리에 있으면 S의 x가 0보다 작거나 100보다 커요(방 가운데 기준 %).
     넓은 방을 끄면 그런 소품은 화면 가장자리에 걸쳐 보여요(기록은 그대로).
   - 두 손가락 = 언제나 방 크기·이동(꾸미기 중에도). 모으면 작아져 양옆까지 한 화면에 보여요(최대 1/2). 크기는 #room의 CSS scale(가운데 기준).
   - 톡은 크기를 바꾸지 않아요(보기: 물건 열기, 꾸미기: 물건 고르기). 작게 볼 때만 왼쪽 위에 「원래 크기」 버튼이 떠요.
   - 두 손가락을 뗀 직후 0.3초 동안 누른 건 무시해요(늦게 떨어진 손가락이 물건을 누르지 않게).
   - 넓은 방에서 물건 크기는 꾸미기의 －/＋ 버튼으로 바꿔요(두 손가락으로 물건 크기 바꾸기는 좁은 방에서만). */
(function(){
'use strict';
/* 넓은 그림 바닥에 무늬가 없는 배경: 화면 아래 이어 까는 바닥(#ctwFloor)도 무늬 없이 하얗게 (2026-12-16 지희 "바닥무늬 다 없애줘") */
const PLAIN={b2:1};
const SUP={b2:'room2',b3:'room3',b4:'room4',bx_bear:'room7',bx_cafe:'room9',bx_warm:'room6',bx_eu:'room10'};
const room=document.getElementById('room');if(!room)return;
/* 방을 감싸는 틀: 넓은 방일 때 화면 밖으로 나간 배경을 잘라요. 좁은 방일 땐 아무 일도 안 해요 */
let vp=document.getElementById('rwv');
if(!vp){vp=document.createElement('div');vp.id='rwv';room.parentNode.insertBefore(vp,room);vp.appendChild(room);
  const p2=vp.parentNode;if(p2&&p2.style.height){p2.style.height='';p2.style.overflow=''}}
const wb=document.createElement('img');wb.id='rwide';wb.alt='';wb.setAttribute('aria-hidden','true');wb.decoding='async';
room.insertBefore(wb,room.firstChild);
const css=document.createElement('style');css.textContent=
 '#rwv{position:relative}'
+'html.ctw-wide #rwv{overflow:hidden;overflow:clip;touch-action:pan-y}'
+'#rwide{display:none}'
+'html.ctw-wide #rwide{display:block;position:absolute;left:-50%;top:0;width:200%;height:100%;max-width:none;z-index:0;pointer-events:none;user-select:none;-webkit-user-drag:none}'
+'html.ctw-wide #room{overflow:visible;background:transparent}'
+'html.ctw-wide #rimg{visibility:hidden}'
+'html.ctw-wide #fuOv{left:-50%;right:-50%}'
+'html.ctw-wide #ctwFloor{width:200%;margin-left:-50%;background-size:50% auto;background-repeat:repeat}'
+'html.ctw-wide #ctwFloorSeam{left:-50%;right:-50%;background-size:50% auto;background-repeat:repeat}'
+'#ctwWideHint{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);transform:translateX(-50%);z-index:9500;background:rgba(74,59,54,.86);color:#fffaf3;font:400 19px "Gamja Flower",sans-serif;padding:10px 18px;border-radius:22px;pointer-events:none;white-space:nowrap;transition:opacity .4s}'
+'#ctwWideHint.out{opacity:0}'
+'html.ctw-wide-z #ctwFloor,html.ctw-wide-z #ctwFloorSeam{visibility:hidden}'
+'html.ctw-wide.ctw-fl-wide #ctwFloor{background-size:100% auto;background-repeat:repeat-y}html.ctw-wide.ctw-fl-wide #ctwFloorSeam{background-size:100% auto;background-repeat:repeat-y;padding-bottom:calc(var(--fl-ar)*200%)}'
+'html.ctw-wide.ctw-wide-plain #ctwFloor,html.ctw-wide.ctw-wide-plain #ctwFloorSeam{background:#fefefe!important}html.ctw-wide.ctw-wide-plain #ctwFloor>i{display:none}'
/* 흑백 방은 기본 방 그림도 바닥 무늬를 지웠어요(2026-12-19 지희). 화면 아래 이어 까는 바닥도 넓은 방처럼 하얗게 */
+'html.ctw-fl-plain #ctwFloor,html.ctw-fl-plain #ctwFloorSeam{background:#fefefe!important}html.ctw-fl-plain #ctwFloor>i{display:none}'
+'html.ctw-wide-z #rwv{background:#efe7df}'
+'#ctwWideReset{position:fixed;left:12px;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:9400;display:none;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:20px;border:1.5px solid #d9c9bd;background:rgba(255,250,243,.94);color:#4a3b36;font:400 18px "Gamja Flower",sans-serif;box-shadow:0 2px 8px rgba(74,59,54,.15)}'
+'html.ctw-wide-z #ctwWideReset{display:flex}'
+'html.ctw-sub-open body>#ctwWideReset{display:none!important}'/* 수첩·일기 같은 화면을 열면 방 위 단추는 숨겨요 (2026-12-16 지희) */
+'#fuBar #ctwWideReset{position:static;z-index:auto;min-height:0;gap:4px;padding:4px 14px;border-radius:16px;border:1.5px solid #5a4444;background:#fff;color:#4a3b36;font-size:19px;box-shadow:none}'
+'#fuBar #ctwWideReset svg{width:16px;height:16px}';/* 꾸미기 중엔 방 위에 떠서 물건을 가리지 않게 꾸미기 단추줄 안(창고 왼쪽)에 들어가요 (2026-12-15 지희) */
document.head.appendChild(css);
const rimg=document.getElementById('rimg');
let off=0,z=1;/* off: 방이 옆으로 옮겨진 만큼(px). 0 = 가운데, +면 왼쪽 자리가 보여요. z: 방 크기(1 = 원래, 0.5 = 양옆까지 다 보임) */
const bgKey=()=>{try{return R.bg||'b2'}catch(e){return 'b2'}};
const can=()=>!!SUP[bgKey()];
const on=()=>{try{return !!R.wide&&can()}catch(e){return false}};
const fl=()=>document.getElementById('ctwFloor');
/* 가운데 기준으로 z배 했을 때 넓은 배경이 화면을 다 덮는 범위 안에서만 움직여요 */
function lim(){const W=room.offsetWidth;return [W/2-z*W,z*W-W/2]}
function setOff(x){if(!on())z=1;place();const L=lim();off=Math.max(L[0],Math.min(L[1],x));const v=on()?off.toFixed(1)+'px':'';room.style.left=v;room.style.scale=on()&&z<.999?z.toFixed(4):'';document.documentElement.classList.toggle('ctw-wide-z',on()&&z<.999);const f=fl();if(f)f.style.left=v}
function setZ(nz,x){z=Math.max(.5,Math.min(1,nz));setOff(x)}
/* 「원래 크기」: 화면 가운데에 보이던 자리를 그대로 두고 커져요 */
const rb=document.createElement('button');rb.type='button';rb.id='ctwWideReset';
rb.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span></span>';
/* 단추 자리: 꾸미기 단추줄이 있으면 그 안 「창고」 앞, 없으면 화면 왼쪽 위 */
function place(){const b=document.getElementById('fuBar'),st=b&&b.querySelector('.st');if(st){if(rb.nextSibling!==st)b.insertBefore(rb,st)}else if(rb.parentNode!==document.body&&document.body)document.body.appendChild(rb)}
if(window.MutationObserver)new MutationObserver(place).observe(document.body||document.documentElement,{childList:true});
/* 방 위 화면(#sub)이 열려 있는지: 열리면 「원래 크기」를 숨기고, 닫으면 다시 보여요 */
const subEl=document.getElementById('sub');const syncSub=()=>document.documentElement.classList.toggle('ctw-sub-open',!!subEl&&!subEl.hidden);
if(subEl&&window.MutationObserver)new MutationObserver(syncSub).observe(subEl,{attributes:true,attributeFilter:['hidden']});syncSub();
function rbLabel(){const t=window.T?T('원래 크기'):'원래 크기';rb.querySelector('span').textContent=t;rb.setAttribute('aria-label',t)}
rb.addEventListener('pointerdown',e=>e.stopPropagation(),true);
rb.onclick=e=>{e.stopPropagation();e.preventDefault();const W=room.offsetWidth,cx=innerWidth/2,u=uAt(cx);z=1;anim(260);setOff(vx(cx)-u)};
function anim(ms){const f=fl();room.style.transition='scale '+ms+'ms ease,left '+ms+'ms ease';if(f)f.style.transition='left '+ms+'ms ease';setTimeout(()=>{room.style.transition='';if(f)f.style.transition=''},ms+60)}
function sync(){const w=on();document.documentElement.classList.toggle('ctw-wide',w);document.documentElement.classList.toggle('ctw-wide-plain',w&&!!PLAIN[bgKey()]);document.documentElement.classList.toggle('ctw-fl-plain',!!PLAIN[bgKey()]);
  /* 넓은 그림을 고친 배경은 ?v=N으로 새 그림 받기: 흑백(바닥선 61%, 2026-12-16) · 폭닥고양이·세이지(바닥선 61%, 2026-12-17) */
  if(w){const k=bgKey(),src=SUP[k]+'/bg-wide.jpg'+({b2:'?v=2',b3:'?v=2',b4:'?v=2',bx_cafe:'?v=2'}[k]||'');if(wb.getAttribute('src')!==src)wb.setAttribute('src',src)}
  setOff(w?off:0);
  try{if(window.CTWRoom&&CTWRoom.ready&&CTWRoom.L)CTWRoom.L.forEach(f=>{try{CTWRoom.apply(f)}catch(e){}})}catch(e){}
  try{window.CTWRoomFit&&CTWRoomFit.fit()}catch(e){}}
function hint(){let h=document.getElementById('ctwWideHint');if(h)h.remove();h=document.createElement('div');h.id='ctwWideHint';h.textContent=(window.T?T('옆으로 밀거나, 두 손가락으로 모아 보세요'):'옆으로 밀거나, 두 손가락으로 모아 보세요');document.body.appendChild(h);
  setTimeout(()=>h.classList.add('out'),3200);setTimeout(()=>h.remove(),3700);
  /* 살짝 밀었다 돌아와서 옆에 자리가 있다는 걸 보여줘요 */
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){room.style.transition='left .45s ease';const f=fl();if(f)f.style.transition='left .45s ease';setOff(-room.offsetWidth*.18);setTimeout(()=>{setOff(0);setTimeout(()=>{room.style.transition='';if(f)f.style.transition=''},500)},650)}}
function toggle(){try{R.wide=R.wide?0:1;saveR()}catch(e){return}off=0;z=1;sync();if(R.wide){/* 창고를 닫고 방이 보일 때 알려줘요 */let n=0;const w=()=>{if(!on())return;if(document.getElementById('fuS')){if(++n<200)setTimeout(w,300);return}setTimeout(hint,250)};setTimeout(w,300)}}
/* 옆으로 밀기: 누른 채 옆으로 8px 넘게 움직이면 방을 끌어요. 세로로 움직이면 원래대로 화면이 스크롤돼요 */
let g=null,eat=0;
function isEdit(){try{return !!(window.CTWRoom&&CTWRoom.edit)}catch(e){return false}}
function dragging(){return !!room.querySelector('.drag')}
/* 두 손가락: 모으면 작게, 벌리면 크게. 손가락 사이 가운데 자리가 그대로 손가락 아래에 있게 */
const P=new Map();let pz=null;
const vx=x=>x-vp.getBoundingClientRect().left;
const uAt=x=>{const W=room.offsetWidth;return W/2+(vx(x)-off-W/2)/z};/* 화면 x → 방(가운데 칸) 기준 x(px) */
function noLong(){try{room.dispatchEvent(new PointerEvent('pointercancel'))}catch(e){}}/* 꾹 누르기(꾸미기)가 시작되지 않게 */
let pzEnd=0;
vp.addEventListener('pointerdown',e=>{if(!on()||e.button>0)return;
  /* 두 손가락을 뗀 바로 뒤에 다시 닿은 손가락은 무시(물건이 눌리지 않게) */
  if(!P.size&&Date.now()-pzEnd<300){e.stopPropagation();e.preventDefault();return}
  P.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(P.size===2){const [a,b]=[...P.values()];const mx=(a.x+b.x)/2;pz={d0:Math.max(30,Math.hypot(a.x-b.x,a.y-b.y)),z0:z,u0:uAt(mx)};g=null;noLong();return}
  if(P.size>2)return;
  g={id:e.pointerId,x:e.clientX,y:e.clientY,o:off,pan:false,t:Date.now(),sx:e.clientX,sy:e.clientY}},true);
window.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!pz||P.size<2)return;
  const [a,b]=[...P.values()],W=room.offsetWidth,mx=(a.x+b.x)/2;z=Math.max(.5,Math.min(1,pz.z0*Math.hypot(a.x-b.x,a.y-b.y)/pz.d0));
  setOff(vx(mx)-W/2-(pz.u0-W/2)*z);e.stopPropagation();e.preventDefault()},true);
function pend(e){if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(pz&&P.size<2){pz=null;eat=Date.now();pzEnd=Date.now();g=null;if(z>.97)z=1;else if(z<.53)z=.5;anim(160);setOff(off)}}
window.addEventListener('pointerup',pend,true);window.addEventListener('pointercancel',pend,true);
window.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.pan){if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.1)return;if(isEdit()&&dragging()){g=null;return}g.pan=true;g.x=e.clientX;g.o=off;return}
  setOff(g.o+(e.clientX-g.x));if(isEdit())e.stopPropagation()},true);
function end(e){if(!g||(e&&e.pointerId!==g.id))return;const gg=g;g=null;if(gg.pan)eat=Date.now()}
window.addEventListener('pointerup',end,true);window.addEventListener('pointercancel',end,true);
/* 밀고 나서 손을 뗀 자리의 물건이 열리지 않게 */
window.addEventListener('click',e=>{if(eat&&Date.now()-eat<500&&e.target&&vp.contains(e.target)){eat=0;e.stopPropagation();e.preventDefault()}},true);
/* 넓은 방 옆자리(방 틀 밖)에 둔 물건: 누르면 방 틀까지 안 가요 → 같은 자리로 방에 넘겨 열어요 (2026-12-16 지희: 왼쪽 끝 어항) */
vp.addEventListener('click',e=>{if(!on()||!window.CTWRoom||CTWRoom.edit||!CTWRoom.tapAt)return;const t=e.target;if(t&&t.closest&&t.closest('#room'))return;if(CTWRoom.tapAt(e.clientX,e.clientY)){e.stopPropagation();e.preventDefault()}});/* 방 안 클릭만 삼켜요(꾸미기 버튼·창고는 그대로) */
/* 꾸미기에서 소품을 화면 끝으로 끌면 방이 같이 넘어가요 */
let ae=null,lp=null;
window.addEventListener('pointermove',e=>{if(!on()||!isEdit()||!dragging()){ae=null;return}lp={x:e.clientX,y:e.clientY,id:e.pointerId};const W=innerWidth,E=36;
  const dir=e.clientX<E?1:e.clientX>W-E?-1:0;if(!dir){ae=null;return}if(ae)return;
  ae=setInterval(()=>{if(!on()||!isEdit()||!dragging()||!lp){clearInterval(ae);ae=null;return}const d=lp.x<E?1:lp.x>innerWidth-E?-1:0;if(!d){clearInterval(ae);ae=null;return}
    const b=off;setOff(off+d*9);if(off===b)return;
    const ov=document.getElementById('fuOv');if(ov)try{ov.dispatchEvent(new PointerEvent('pointermove',{clientX:lp.x,clientY:lp.y,pointerId:lp.id,bubbles:true,cancelable:true}))}catch(x){}},30)},true);
['pointerup','pointercancel'].forEach(t=>window.addEventListener(t,()=>{if(ae){clearInterval(ae);ae=null}lp=null},true));
/* 배경이 바뀌면(스킨·배경 고르기) 넓은 그림도 바꾸고, 넓힐 수 없는 배경이면 좁게 */
if(rimg)new MutationObserver(()=>setTimeout(sync,30)).observe(rimg,{attributes:true,attributeFilter:['src']});
window.addEventListener('resize',()=>setOff(off));rbLabel();
/* 처음 맞추기는 window.CTWWide를 만든 뒤에: 그 전에 맞추면 boxOf가 넓은 방을 모르고 옆자리 소품을 화면 가장자리로 당겨 그렸어요(다시 들어오면 물건이 밀려 보이던 것, 2026-12-15 지희) */
let tries=0;function boot(){if(window.CTWRoom&&CTWRoom.ready){sync();return}if(++tries<80)setTimeout(boot,150)}setTimeout(boot,0);
window.CTWWide={can,on,toggle,sync,off:()=>off,set:setOff,zoom:()=>z,setZ,SUP,touches:()=>P.size};
})();
