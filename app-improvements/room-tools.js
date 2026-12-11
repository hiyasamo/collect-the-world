/* 방 아래 '기록 검색 · 전체 백업' 줄 대신, 방 오른쪽 아래 작은 동그라미 버튼 하나로.
   방 사용 설명서(별 메달) 맨 위에도 같은 두 버튼을 넣어요. 기능은 원래 버튼을 그대로 눌러 써요. */
(function(){
'use strict';
const room=document.getElementById('room');if(!room)return;
const orig=()=>document.querySelector('.ctw-room-utilities');
const SV=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const I={more:SV('<circle cx="6" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18" cy="12" r="1.3" fill="currentColor"/>'),
  search:SV('<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>'),
  backup:SV('<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>')};
function run(label){const u=orig();if(!u)return;const b=[...u.querySelectorAll('button')].find(x=>x.textContent.trim()===label);if(b)b.click()}
const fab=document.createElement('button');
fab.type='button';fab.id='ctwRoomFab';fab.className='ctw-rfab';fab.setAttribute('aria-label','기록 검색 · 전체 백업');fab.setAttribute('aria-expanded','false');fab.innerHTML=I.more;
const pop=document.createElement('div');
pop.className='ctw-rpop';pop.hidden=true;pop.setAttribute('role','menu');
pop.innerHTML='<button type="button" role="menuitem" data-a="기록 검색">'+I.search+'<span>기록 검색</span></button><button type="button" role="menuitem" data-a="전체 백업">'+I.backup+'<span>전체 백업</span></button>';
/* 방 안에 넣으면 방의 '누른 자리 물건 찾기'가 먼저 가로채서, 방 바깥(화면 위)에 띄우고 방 오른쪽 아래에 맞춰 둬요 */
document.body.appendChild(fab);document.body.appendChild(pop);
function place(){
  const sub=document.getElementById('sub');
  const r=room.getBoundingClientRect(),vh=window.innerHeight,vw=document.documentElement.clientWidth;
  const show=room.offsetParent!==null&&r.width>0&&r.bottom>60&&r.top<vh-60&&(!sub||sub.hidden)&&!room.classList.contains('fedit')&&!document.getElementById('fuBar')&&!document.getElementById('rgO');
  fab.hidden=!show;if(!show){close();return}
  const right=Math.max(10,vw-r.right+12),bottom=Math.max(12,vh-r.bottom+12);
  fab.style.right=right+'px';fab.style.bottom=bottom+'px';
  pop.style.right=right+'px';pop.style.bottom=(bottom+52)+'px';
}
let raf=0;const later=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;place()})};
window.addEventListener('scroll',later,{passive:true,capture:true});window.addEventListener('resize',later);
if(window.visualViewport)window.visualViewport.addEventListener('resize',later);
setInterval(place,700);setTimeout(place,300);
function close(){pop.hidden=true;fab.setAttribute('aria-expanded','false')}
/* 방은 꾹 누르기·끌기 같은 손가락 동작을 쓰고 있어서, 이 버튼에 닿은 손가락은 방으로 넘기지 않아요 */
['pointerdown','touchstart','mousedown'].forEach(t=>{fab.addEventListener(t,e=>e.stopPropagation(),{passive:true});pop.addEventListener(t,e=>e.stopPropagation(),{passive:true})});
let lastUp=0;
function toggle(){pop.hidden=!pop.hidden;fab.setAttribute('aria-expanded',String(!pop.hidden))}
function pick(b){close();run(b.dataset.a)}
fab.addEventListener('pointerup',e=>{e.stopPropagation();lastUp=Date.now();toggle()});
fab.addEventListener('click',e=>{e.stopPropagation();if(Date.now()-lastUp<600)return;toggle()});
pop.addEventListener('pointerup',e=>{e.stopPropagation();const b=e.target.closest('[data-a]');if(!b)return;lastUp=Date.now();pick(b)});
pop.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('[data-a]');if(!b||Date.now()-lastUp<600)return;pick(b)});
document.addEventListener('pointerdown',e=>{if(!pop.hidden&&!pop.contains(e.target)&&e.target!==fab&&!fab.contains(e.target))close()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pop.hidden){close();fab.focus()}});
/* 방 사용 설명서에도 */
new MutationObserver(()=>{
  const o=document.getElementById('rgO');if(!o||o.querySelector('.ctw-rg-tools'))return;
  const wc=o.querySelector('.wc'),s=wc&&wc.querySelector('.s');if(!wc)return;
  const row=document.createElement('div');row.className='ctw-rg-tools';
  row.innerHTML='<button type="button" data-a="기록 검색">'+I.search+'<span>기록 검색</span></button><button type="button" data-a="전체 백업">'+I.backup+'<span>전체 백업</span></button>';
  row.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;e.stopPropagation();o.remove();run(b.dataset.a)});
  (s||wc.querySelector('h3')).after(row);
}).observe(document.body,{childList:true});
})();
