/* 나의 일주일: 오늘 줄 표시 (2026-12-18 지희: "오늘 날짜는 표시되면 좋겠다")
   이번 주를 보고 있을 때만 오늘 요일 글자를 달력의 오늘처럼 동그라미로 칠해요. 기록은 안 건드려요. */
(function(){'use strict';
const ww=document.getElementById('dww');if(!ww)return;
function mark(){const k=ww.dataset.weekStart||'',m=k.match(/^(\d{4})-(\d{2})-(\d{2})$/),rows=ww.querySelectorAll('.ctw-week-row');let idx=-1;
  if(m){const s=new Date(+m[1],+m[2]-1,+m[3]),n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate()),d=Math.round((t-s)/864e5);if(d>=0&&d<7)idx=d}
  rows.forEach((r,i)=>{const on=i===idx;r.classList.toggle('ctw-today',on);const l=r.querySelector('.ctw-day-label');if(l){if(on)l.setAttribute('aria-current','date');else l.removeAttribute('aria-current')}})}
new MutationObserver(mark).observe(ww,{attributes:true,attributeFilter:['data-week-start']});
const sv=document.getElementById('svDW');if(sv)new MutationObserver(mark).observe(sv,{attributes:true,attributeFilter:['hidden']});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)mark()});
setTimeout(mark,0);window.CTWWeekToday=mark;
})();
