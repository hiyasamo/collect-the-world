/* Stable IDs keep labels editable without changing saved records. */
(function(root){
'use strict';
const moods=[{id:'joy',label:'기쁨',color:'#b76f5e',paper:'#f8e9df'},{id:'calm',label:'편안함',color:'#667b5d',paper:'#eaf0df'},{id:'okay',label:'보통',color:'#55798e',paper:'#e5edf0'},{id:'tired',label:'지침',color:'#916d39',paper:'#f2ead8'},{id:'sad',label:'속상함',color:'#80658e',paper:'#eee6f2'}];
const activities=[{id:'family',label:'가족'},{id:'art',label:'그림'},{id:'reading',label:'독서'},{id:'walk',label:'산책'},{id:'exercise',label:'운동'},{id:'rest',label:'휴식'}];
function summary(e={}){const t=(typeof window!=='undefined'&&window.T)||(s=>s);return [moods.find(x=>x.id===e.mood)?.label,...activities.filter(x=>e.activities?.includes(x.id)).map(x=>x.label)].filter(Boolean).map(x=>t(x)).join(' · ')}
function select(entry,kind,id){if(kind==='mood'&&!moods.some(x=>x.id===id)||kind==='activity'&&!activities.some(x=>x.id===id)||!['mood','activity'].includes(kind))throw Error('지원하지 않는 기록 선택');const out={...entry};if(kind==='mood'){if(out.mood===id)delete out.mood;else out.mood=id}else{const list=[...new Set(out.activities||[])];out.activities=list.includes(id)?list.filter(x=>x!==id):[...list,id];if(!out.activities.length)delete out.activities}return out}
function hasRecord(e={}){return !!(e.tx||e.ln||e.wx||e.ob?.length||e.mood||e.activities?.length)}
const faces={joy:'<path d="M10 12q2-3 4 0m6 0q2-3 4 0M11 19q6 8 12 0Z"/>',calm:'<path d="m10 12 4 1m6 0 4-1m-12 8q5 4 10 0"/>',okay:'<circle cx="12" cy="13" r=".7"/><circle cx="22" cy="13" r=".7"/><path d="M13 21h8"/>',tired:'<path d="M10 13h4m6 0h4m-10 9q3-3 6 0m-5-18 3 3-3 3"/>',sad:'<path d="m10 12 4-2m6 0 4 2m-12 11q5-5 10 0M24 17q-3 4 0 4t0-4Z"/>'};
function face(id){if(!Object.hasOwn(faces,id))return '';return '<svg viewBox="0 0 34 34" aria-hidden="true"><path class="ctw-face-paper" d="M17 3C7 2 2 9 3 18c1 9 7 14 16 13 9-1 13-7 12-16C30 7 25 2 17 3Z"/>'+faces[id]+'</svg>'}
function monthly(records={},month,legacy={}){
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))throw Error('월 형식이 맞지 않아요');
 const [year,mo]=month.split('-').map(Number),daysInMonth=new Date(year,mo,0).getDate();
 const dates=[...new Set([...Object.keys(records),...Object.keys(legacy)])].filter(k=>{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(k)||k.slice(0,7)!==month)return false;
  const d=Number(k.slice(8));if(d<1||d>daysInMonth)return false;
  const e=records[k]||{},old=legacy[k]||{};return hasRecord(e)||!!(old.text||old.wx||old.mood);
 }).sort().reverse();
 return {month,daysInMonth,dates,
  moods:moods.map(m=>({...m,dates:dates.filter(k=>records[k]?.mood===m.id)})),
  activities:activities.map(a=>({...a,dates:dates.filter(k=>Array.isArray(records[k]?.activities)&&records[k].activities.includes(a.id))})),
  moodDays:dates.filter(k=>moods.some(m=>m.id===records[k]?.mood)).length,
  activityDays:dates.filter(k=>Array.isArray(records[k]?.activities)&&activities.some(a=>records[k].activities.includes(a.id))).length};
}
const api={moods,activities,summary,select,hasRecord,face,monthly};root.CTWDaily=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
