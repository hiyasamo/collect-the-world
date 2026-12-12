/* Mood overview shares the same dates, cells and diary records as the calendar. */
(() => {
'use strict';const D=CTWDaily,calendar=document.getElementById('dkw'),dock=document.querySelector('.ctw-floating-tools'),sub=document.getElementById('sub'),hint=calendar.querySelector('.ctw-calendar-hint');
let moodView=false;window.ctwMoodCalendar=false;
const tabs=document.createElement('div');tabs.className='ctw-calendar-tabs';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','달력 보기 방식');
const choices=[['일정·메모',false],['기분 모아보기',true]].map(([label,value])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(!value));b.onclick=()=>{if(window.ctwCalendarPurpose||calendar.classList.contains('kedit'))return;moodView=value;render()};tabs.append(b);return b});
const cells=[...calendar.querySelectorAll('.dkc')];
for(const cell of cells){const badge=document.createElement('span');badge.className='ctw-calendar-mood';badge.setAttribute('aria-hidden','true');cell.append(badge)}
function render(){
 const picking=window.ctwCalendarPurpose==='pick-diary',active=moodView&&!picking;
 window.ctwMoodCalendar=active;calendar.classList.toggle('ctw-mood-view',active);
 choices.forEach((b,i)=>{b.setAttribute('aria-pressed',String(active===!!i));b.disabled=picking||calendar.classList.contains('kedit')});
 // A missing mood stays empty; weather and written text never imply an emotion.
 for(const cell of cells){const key=cell.dataset.dateKey,badge=cell.querySelector('.ctw-calendar-mood');if(!key||cell.style.visibility==='hidden'){badge.replaceChildren();continue}const e=R.dpg?.t?.[key]||{},m=D.moods.find(x=>x.id===e.mood),date=key.split('-').map(Number),base=date[1]+'월 '+date[2]+'일';
  const markup=m?D.face(m.id):(D.hasRecord(e)?'<span class="ctw-mood-empty">·</span>':'');if(badge.innerHTML!==markup)badge.innerHTML=markup;
  badge.style.setProperty('--mood-ink',m?.color||'#a8a494');badge.style.setProperty('--mood-paper',m?.paper||'transparent');
  const T=window.T||(t=>t);const label=active?(window.CTWI18N&&CTWI18N.lang!=='ko'&&CTWI18N.tr?(CTWI18N.tr(base)||base):base)+' · '+(m?T('기분 '+m.label):T('기분 미선택'))+(D.hasRecord(e)?' · '+T('일기 보기'):' · '+T('기분 기록하기')):base;
  if(cell.getAttribute('aria-label')!==label)cell.setAttribute('aria-label',label);
 }
 if(active)hint.textContent='표정을 누르면 그날 일기가 열려요. 점만 있는 날은 기분을 고르지 않은 날이에요.';
 else hint.textContent=picking?'날짜를 누르면 그날의 일기가 열려요.':'날짜를 누르면 일정·메모 · 작은 점은 일기가 있는 날';
}
window.ctwSetCalendarMood=value=>{moodView=!!value;render()};
function mount(){const visible=!sub.hidden&&curSub==='dk';if(visible){if(!dock.contains(tabs))dock.prepend(tabs);tabs.hidden=false}else tabs.hidden=true;render()}
window.addEventListener('ctw:calendar-render',render);window.addEventListener('ctw:save',()=>{if(curSub==='dk')render()});
new MutationObserver(mount).observe(dock,{childList:true});new MutationObserver(mount).observe(sub,{attributes:true,subtree:true,attributeFilter:['hidden']});
new MutationObserver(render).observe(calendar,{attributes:true,attributeFilter:['class']});
mount();
})();
