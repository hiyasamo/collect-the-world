/* Monthly counts describe saved records without interpreting emotions. */
(() => {
'use strict';const D=CTWDaily,calendar=document.getElementById('dkw'),dock=document.querySelector('.ctw-floating-tools'),sub=document.getElementById('sub');
const make=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls||'';if(text!==undefined)e.textContent=text;return e},button=(text,fn)=>{const b=make('button','ctw-action',text);b.type='button';b.onclick=fn;return b};
let active=null,lastView={month:null,filter:null};
function monthKey(){return [...calendar.querySelectorAll('.dkc')].find(c=>c.style.visibility!=='hidden'&&c.dataset.dateKey)?.dataset.dateKey.slice(0,7)}
function monthLabel(key){const[y,m]=key.split('-').map(Number);return y+'년 '+m+'월'}
function openDay(key,dialog){dialog.close();const[y,m,d]=key.split('-').map(Number);window.dpDate=new Date(y,m-1,d);window.dtFrom='dk';window.ctwRecapReturn=true;openSub('dt')}
function openRecap(){
 window.dpFlush?.();if(!monthKey())return;
 CTWUI.dialog('한 달 돌아보기',(body,dialog)=>{
  active={dialog,body};body.classList.add('ctw-recap-body');const nav=make('div','ctw-recap-nav'),title=make('strong');
  nav.append(button('지난달 요약',()=>calendar.querySelector('[aria-label="이전 달"]').click()),title,button('다음달 요약',()=>calendar.querySelector('[aria-label="다음 달"]').click()));
  const main=make('div','ctw-recap-main');body.append(nav,main);active.main=main;active.title=title;
  dialog.addEventListener('close',()=>{if(active?.dialog===dialog)active=null});render();
 });
}
function render(){
 if(!active)return;const key=monthKey();if(!key)return;
 if(lastView.month!==key)lastView={month:key,filter:null};
 const stats=D.monthly(R.dpg?.t||{},key,R.diary||{}),main=active.main;main.replaceChildren();active.title.textContent=monthLabel(key);active.dialog.setAttribute('aria-label',monthLabel(key)+' 돌아보기');
 main.append(make('p','ctw-recap-intro','일기에 남긴 작은 조각들을 모았어요. 기분을 고르지 않은 날도 기록한 날에 포함돼요.'));
 const metrics=make('div','ctw-recap-metrics');for(const[label,n]of [['기록한 날',stats.dates.length],['기분 남긴 날',stats.moodDays],['활동 남긴 날',stats.activityDays]]){const item=make('div');item.append(make('span','',label),make('strong','',n+'일'));metrics.append(item)}main.append(metrics);
 if(!stats.dates.length){const empty=make('div','ctw-recap-empty');empty.append(make('h3','','아직 비어 있는 한 달'),make('p','','한 줄, 기분 하나, 활동 하나부터 남겨도 좋아요.'),button('이 달에 기록 남기기',()=>{const now=new Date(),today=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');openDay(today.slice(0,7)===key?today:key+'-01',active.dialog)}));main.append(empty);return}
 function filter(kind,id){const p=lastView.filter;lastView.filter=p?.kind===kind&&p.id===id?null:{kind,id};render();active?.main.querySelector('.ctw-recap-entries h3')?.focus()}
 const moodSection=make('section','ctw-recap-section');moodSection.append(make('h3','','이번 달의 기분'),make('p','ctw-recap-note',(window.T||((t,v)=>v?String(t).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):t))('기분을 고른 {a}일의 기록이에요. 미선택 {b}일',{a:stats.moodDays,b:stats.dates.length-stats.moodDays})));
 const moods=make('div','ctw-recap-moods');for(const m of stats.moods){const b=button('',()=>filter('mood',m.id));b.classList.add('ctw-recap-mood');b.disabled=!m.dates.length;b.setAttribute('aria-label',(window.T||((t,v)=>v?String(t).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):t))('{name} {n}일 보기',{name:(window.T||((t,v)=>v?String(t).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):t))(m.label),n:m.dates.length}));b.setAttribute('aria-pressed',String(lastView.filter?.kind==='mood'&&lastView.filter.id===m.id));b.style.setProperty('--mood-ink',m.color);b.style.setProperty('--mood-paper',m.paper);const icon=make('span');icon.innerHTML=D.face(m.id);b.append(icon,make('span','',m.label),make('b','',m.dates.length+'일'));moods.append(b)}moodSection.append(moods);main.append(moodSection);
 const activitySection=make('section','ctw-recap-section');activitySection.append(make('h3','','함께한 활동'),make('p','ctw-recap-note','활동마다 남긴 날 수예요. 하루에 여러 활동을 고를 수 있어요.'));
 for(const a of [...stats.activities].sort((a,b)=>b.dates.length-a.dates.length)){const b=button('',()=>filter('activity',a.id));b.classList.add('ctw-recap-activity');b.disabled=!a.dates.length;b.setAttribute('aria-label',(window.T||((t,v)=>v?String(t).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):t))('{name} {n}일 보기',{name:(window.T||((t,v)=>v?String(t).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):t))(a.label),n:a.dates.length}));b.setAttribute('aria-pressed',String(lastView.filter?.kind==='activity'&&lastView.filter.id===a.id));const label=make('span','ctw-recap-activity-label');label.append(make('span','',a.label),make('b','',a.dates.length+'일'));const track=make('span','ctw-recap-track'),fill=make('i');fill.style.width=a.dates.length/stats.dates.length*100+'%';track.append(fill);b.append(label,track);activitySection.append(b)}main.append(activitySection);
 let dates=stats.dates,heading='이 달의 기록';const f=lastView.filter;if(f){const row=(f.kind==='mood'?stats.moods:stats.activities).find(x=>x.id===f.id);dates=row?.dates||[];heading=(window.T||((t,v)=>v?String(t).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):t))('{name}을 남긴 날',{name:(window.T||((t,v)=>v?String(t).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):t))(row?.label||'선택한 기록')})}
 const entries=make('section','ctw-recap-section ctw-recap-entries'),h=make('h3','',(f?heading:(window.T||((t,v)=>v?String(t).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):t))(heading))+' · '+(window.T||((t,v)=>v?String(t).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):t))('{n}일',{n:dates.length}));h.tabIndex=-1;entries.append(h);if(f)entries.append(button('모든 기록 보기',()=>{lastView.filter=null;render()}));
 if(!dates.length)entries.append(make('p','ctw-recap-note','이 항목의 기록이 없어요.'));
 for(const date of dates){const e=R.dpg?.t?.[date]||{},old=R.diary?.[date]||{},b=button('',()=>openDay(date,active.dialog));b.classList.add('ctw-recap-day');const d=new Date(+date.slice(0,4),+date.slice(5,7)-1,+date.slice(8));b.append(make('strong','',(+date.slice(5,7))+'/'+(+date.slice(8))+' ('+'일월화수목금토'[d.getDay()]+')'));const summary=D.summary(e);if(summary)b.append(make('small','',summary));{const us=make('span','',String(e.ln||e.tx||old.text||(window.T||((t,v)=>v?String(t).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):t))(e.ob?.length?'사진이나 스티커를 남긴 날':'하루의 조각을 남긴 날')).replace(/\s+/g,' ').slice(0,100));if(e.ln||e.tx||old.text)us.setAttribute('data-noi18n','');b.append(us)}entries.append(b)}main.append(entries);
}
const opener=button('한 달 요약',openRecap);opener.classList.add('ctw-recap-open');opener.setAttribute('aria-haspopup','dialog');
function mount(){const visible=!sub.hidden&&curSub==='dk';opener.hidden=!visible;opener.disabled=window.ctwCalendarPurpose==='pick-diary'||calendar.classList.contains('kedit');if(visible){const row=dock.querySelector('.ctw-proxy-row');if(row&&!row.contains(opener))row.append(opener)}}
window.ctwOpenRecap=openRecap;window.addEventListener('ctw:calendar-render',()=>{mount();render()});window.addEventListener('ctw:save',render);
new MutationObserver(mount).observe(dock,{childList:true});new MutationObserver(mount).observe(sub,{attributes:true,subtree:true,attributeFilter:['hidden']});new MutationObserver(mount).observe(calendar,{attributes:true,attributeFilter:['class']});mount();
})();
