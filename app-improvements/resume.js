/* 새로 고침해도 보던 화면으로 (2026-12-18 지희: "실수로 새로고침하게 되면 방으로 가버림… 있던 페이지가 새로고침되면 안 되나?")
   - 보던 자리(탭 1·2·3, 열려 있던 화면, 일기 날짜, 여행 수첩의 여행·화면·날짜)를 이 탭의 임시 기억(sessionStorage)에 적어 둬요.
   - 앱이 '새로 고침'으로 다시 열렸을 때만 그 자리로 돌아가요. 앱을 껐다 켜면 평소처럼 방에서 시작해요.
   - 게임·검색처럼 하던 중간을 되살릴 수 없는 화면은 방으로 가요. 적다가 저장 안 된 글은 되살리지 못해요(화면만 돌아가요).
   - 기록(R)은 건드리지 않아요. */
(function(){
'use strict';
const KEY='ctw.resume.v1',OK={memo:1,dm:1,dk:1,mv:1,bk:1,lk:1,wk:1,wh:1,hl:1,tv:1,dt:1,dw:1,dc:1,diary:1,music:1,photo:1,G:1,V:1,M:1,N:1,S:1,nv:1};
const P2=n=>String(n).padStart(2,'0');
function snap(){try{
  const o={t:Date.now(),pg:typeof pgi==='number'?pgi:2,sub:(typeof curSub==='string'&&!document.getElementById('sub').hidden)?curSub:''};
  if(o.sub==='dt'){const d=window.dpCur&&window.dpCur();if(d&&!isNaN(d))o.d=d.getFullYear()+'-'+P2(d.getMonth()+1)+'-'+P2(d.getDate());o.from=window.dtFrom==='room'?'room':window.dtFrom==='dk'?'dk':'dm'}
  if(o.sub==='tv'&&window.CTWTravel&&window.CTWTravel.view)o.tv=window.CTWTravel.view();
  sessionStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
let tm=0;const later=()=>{clearTimeout(tm);tm=setTimeout(snap,400)};
['pointerup','keyup','popstate'].forEach(t=>window.addEventListener(t,later,{capture:true,passive:true}));
window.addEventListener('pagehide',snap);document.addEventListener('visibilitychange',()=>{if(document.hidden)snap()});
function back(){let o=null;try{o=JSON.parse(sessionStorage.getItem(KEY)||'null')}catch(e){}
  if(!o||Date.now()-o.t>6*3600*1000)return;
  let nav='';try{nav=(performance.getEntriesByType('navigation')[0]||{}).type||''}catch(e){}
  if(nav!=='reload')return;
  /* 처음 설치 안내 중이거나 스킨을 바꾸는 새로 고침이면 방 그대로 */
  try{if(window.CTW_FRESH||document.getElementById('ctwPick')||document.getElementById('ctwIntro'))return}catch(e){}
  try{if(o.pg>=1&&o.pg<=3&&typeof goPage==='function')goPage(o.pg)}catch(e){}
  if(!o.sub||!OK[o.sub]||typeof SUBS==='undefined'||!SUBS[o.sub])return;
  try{
    if(o.sub==='dt'){if(o.d){const a=o.d.split('-').map(Number);window.dpDate=new Date(a[0],a[1]-1,a[2])}window.dtFrom=o.from||'dm'}
    openSub(o.sub);
    if(o.sub==='tv'&&o.tv&&o.tv.v&&o.tv.v!=='home'&&window.CTWTravel&&window.CTWTravel.view&&(!o.tv.id||window.CTWTravel.has(o.tv.id)))window.CTWTravel.go(o.tv);
  }catch(e){}}
if(document.readyState==='complete')setTimeout(back,200);else window.addEventListener('load',()=>setTimeout(back,200));
window.CTWResume={snap,back};
})();
