/* Quick mood + activity entries reuse the original diary dates and storage. */
(() => {
'use strict';const D=CTWDaily,root=document.getElementById('dtw'),make=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text!==undefined)e.textContent=text;return e};
const stamp={family:'<circle cx="9" cy="9" r="3"/><circle cx="22" cy="9" r="3"/><path d="M3 23v-5q6-6 12 0v5m1 0v-5q6-6 12 0v5"/>',art:'<path d="m8 21 12-17 5 4L12 24Zm0 0-3 7 7-4M17 9l5 4"/>',reading:'<path d="M16 7Q9 2 3 5v21q7-3 13 1 6-4 13-1V5Q23 2 16 7Zm0 0v20M7 11h5m-5 5h5m8-5h5m-5 5h5"/>',walk:'<path d="M8 22q-4-4-1-10l4 1 1 7 4 3q3 4 0 5H6q-4-2 2-6Zm13-9q-4-4-1-10l4 1 1 7 4 3q3 4 0 5H19q-4-2 2-6Z"/>',exercise:'<path d="M9 16h14M5 10h4v12H5Zm18 0h4v12h-4ZM2 13h3v6H2Zm25 0h3v6h-3Z"/>',rest:'<path d="M7 13h17v9q-7 9-17 0Zm17 2q9-2 5 6h-5M10 3q-3 3 0 6m6-6q-3 3 0 6m6-6q-3 3 0 6"/>'};
function icon(id){return '<svg viewBox="0 0 32 32" aria-hidden="true">'+stamp[id]+'</svg>'}
const section=make('section','ctw-quick-record');section.setAttribute('aria-label','오늘의 기분과 활동');
const top=make('div','ctw-quick-title');top.append(make('span','','A LITTLE CHECK-IN'),make('p','','오늘은 어떤 하루였어?'));section.append(top);
const moodGroup=make('div','ctw-mood-choices');moodGroup.setAttribute('role','group');moodGroup.setAttribute('aria-label','오늘의 기분');
const moodButtons=D.moods.map(m=>{const b=make('button','ctw-mood-choice');b.type='button';b.setAttribute('aria-label','기분 '+m.label);b.setAttribute('aria-pressed','false');b.style.setProperty('--mood-ink',m.color);b.style.setProperty('--mood-paper',m.paper);b.innerHTML=D.face(m.id);b.append(make('span','',m.label));b.onclick=()=>choose('mood',m.id);moodGroup.append(b);return b});
section.append(moodGroup,make('p','ctw-quick-help','기분 하나만 남겨도 오늘의 기록이에요. 한 번 더 누르면 취소돼요.'));
const label=make('p','ctw-activity-label','오늘의 작은 조각들');label.append(make('span','','여러 개 골라도 좋아요'));section.append(label);
const activityGroup=make('div','ctw-activity-choices');activityGroup.setAttribute('role','group');activityGroup.setAttribute('aria-label','오늘의 활동');
const activityButtons=D.activities.map(a=>{const b=make('button','ctw-activity-choice');b.type='button';b.setAttribute('aria-label','활동 '+a.label);b.setAttribute('aria-pressed','false');b.innerHTML=icon(a.id);b.append(make('span','',a.label));b.onclick=()=>choose('activity',a.id);activityGroup.append(b);return b});section.append(activityGroup);
const state=make('p','ctw-quick-state');state.setAttribute('aria-live','polite');section.append(state);
root.querySelector('.ctw-weather').after(section);
function currentKey(){return root.dataset.recordDate}
function render(){const e=R.dpg?.t?.[currentKey()]||{},locked=!!e.pub;moodButtons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(e.mood===D.moods[i].id));b.disabled=locked});activityButtons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(!!e.activities?.includes(D.activities[i].id)));b.disabled=locked});const summary=D.summary(e);state.textContent=locked?'기록을 마쳤어요 · 바꾸려면 아래의 다시 수정을 눌러 주세요.':summary?(window.T||((t,v)=>v?String(t).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):t))('오늘의 조각 · {s}',{s:summary}):'고르지 않고 일기만 써도 괜찮아요.';section.classList.toggle('ctw-quick-locked',locked)}
function choose(kind,id){const key=currentKey();if(!key)return;const records=R.dpg.t,before=records[key];if(before?.pub)return;const next=D.select(before||{},kind,id);if(D.hasRecord(next))records[key]=next;else delete records[key];if(!saveR()){if(before)records[key]=before;else delete records[key];render();return}render()}
new MutationObserver(render).observe(root,{attributes:true,attributeFilter:['data-record-date','class']});render();
})();
