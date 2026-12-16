/* 바디노트 (2026-12-15, 디자인·제안: 동생, 정한 사람: 지희)
   - 방의 체중계(hscale, 누르는 자리 #hHealth)를 누르면 열려요. 방에는 체중·사진을 안 보여요.
   - 오늘: 아침 공복 체중(이것만 넣어도 저장), 목표, 어제보다 얼마나(어제 기록이 없으면 "어제 기록 없음"), 끼니(아침·점심·저녁·간식·야식 + 시각 + 메모), 운동(종류·분, 여러 건), 오늘 한 줄
   - 달력: 날짜마다 공복 체중, 식단·운동 표시. 날짜를 누르면 요약 → 기록 열기 / 이 날 기록 지우기. 빈 날은 새 기록
   - 그래프: 7일·30일·3개월·6개월·1년·전체. 날마다 점, 7일 평균(그날 포함 최근 7일 중 잰 날만), 목표 점선. 빠진 날은 점 없음. 점을 누르면 그날 기록
   - 색은 차분하게: 늘어도 줄어도 같은 색(지희 결정)
   - 2단계: 끼니 사진(여러 장, 사진만으로도 저장) · 눈바디(정면·측면·뒷면, 같은 방향 두 날짜 비교, 처음엔 가림, 화면을 나가면 다시 가림) · 월간 통계
   - 사진은 줄여서 다시 그려 저장(위치 같은 사진 정보가 빠져요), 이 폰의 IndexedDB(geulbodeum, 키 hl_…)에만. 기록에는 참조(id)만. 방·달력·사진첩에는 안 보여요
   - 백업할 때 사진을 넣을지 고르게 해요(backup.js)
   기록: R.health = {version:1, goalG, days:{'YYYY-MM-DD':{fastingG, meals:[{id,slot,time,memo,photoIds,st}], workouts:[{id,name,minutes}], body:{front,side,back}, note}}} (체중은 정수 g, 날짜는 이 폰의 현지 날짜). 다른 기록과 따로예요. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const T=(s,v)=>(window.T?window.T(s,v):s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P2=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+P2(d.getMonth()+1)+'-'+P2(d.getDate());
const dOf=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const kg=g=>(g/1000).toFixed(1);
const WD='일월화수목금토';
const SLOTS=[['breakfast','아침'],['lunch','점심'],['dinner','저녁'],['snack','간식'],['late','야식']];
const slotN=s=>(SLOTS.find(x=>x[0]===s)||[0,s])[1];
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const save=()=>{try{saveR()}catch(e){}};
const H=()=>{if(!R.health||typeof R.health!=='object')R.health={version:1,days:{}};const h=R.health;if(!h.days||typeof h.days!=='object')h.days={};if(!h.version)h.version=1;return h};
const day=(k,make)=>{const h=H();let d=h.days[k];if(!d&&make){d=h.days[k]={meals:[],workouts:[],note:''}}if(d){if(!Array.isArray(d.meals))d.meals=[];if(!Array.isArray(d.workouts))d.workouts=[]}return d};
const hasBody=d=>!!(d&&d.body&&Object.values(d.body).some(Boolean));
const empty=d=>!d||(d.fastingG==null&&!d.meals.length&&!d.workouts.length&&!(d.note||'').trim()&&!hasBody(d));
/* ---------- 사진 ---------- */
const PH={};const getPh=id=>PH[id]?Promise.resolve(PH[id]):(window.idbGet?idbGet('hl_'+id):Promise.resolve(null)).then(v=>{if(v)PH[id]=v;return v}).catch(()=>null);
async function shrinkImg(file,max,q){const url=URL.createObjectURL(file);try{const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url});const sc=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*sc));c.height=Math.max(1,Math.round(im.naturalHeight*sc));c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)}finally{URL.revokeObjectURL(url)}}
async function addPh(file){const u=await shrinkImg(file,1280,.85),id='h'+uid();await idbSet('hl_'+id,u);PH[id]=u;return id}
const delPh=id=>{if(!id)return;delete PH[id];try{idbDel('hl_'+id).catch(()=>{})}catch(e){}};
/* 끼니 음식 그림(2026-12-16, 지희): 여행자 수첩과 같은 동생 그림 deco/food01–20. 기록엔 m.st='food05'처럼 이름만 */
const FOODS=Array.from({length:20},(_,i)=>'food'+P2(i+1));
const dayPhotos=d=>d?[...(d.meals||[]).flatMap(m=>m.photoIds||[]),...Object.values(d.body||{}).filter(Boolean)]:[];
function pick(multi,cb){const f=document.createElement('input');f.type='file';f.accept='image/*';if(multi)f.multiple=true;f.style.display='none';document.body.appendChild(f);f.onchange=()=>{const fs=[...(f.files||[])];f.remove();if(fs.length)cb(fs)};f.click()}
const fillPh=()=>{const b=B();if(b)b.querySelectorAll('img[data-ph]').forEach(im=>getPh(im.dataset.ph).then(v=>{if(v)im.src=v;else im.classList.add('miss')}))};
const tidy=k=>{const h=H(),d=h.days[k];if(d&&empty(day(k)))delete h.days[k]};
const wDays=()=>Object.keys(H().days).filter(k=>H().days[k].fastingG!=null).sort();
let tab='today',cur=new Date(),calM=new Date(),selK=null,rng=7,edit=null,pt=null,bdDir='front',bdA=null,bdB=null,bdPick=null,reveal=false,stM=new Date();stM=new Date(stM.getFullYear(),stM.getMonth(),1);
cur=new Date(cur.getFullYear(),cur.getMonth(),cur.getDate());calM=new Date(cur.getFullYear(),cur.getMonth(),1);
const B=()=>$('hlb');
const ICON={today:'<path d="M4 5.5C6.5 4.5 9 4.5 12 6c3-1.5 5.5-1.5 8-.5v13c-2.5-1-5-1-8 .5-3-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13.5"/>',cal:'<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M9 3.5v4M15 3.5v4"/>',graph:'<path d="M4 18l5-6 4 3 7-9"/><path d="M15 6h5v5"/>',body:'<path d="M4 8.5h3l1.5-2h7l1.5 2h3v10H4z"/><circle cx="12" cy="13" r="3.3"/>',stat:'<path d="M6 19V11M12 19V6M18 19v-5"/><path d="M4 19.5h16"/>'};
function tabs(){return '<nav class="hlt" role="tablist">'+[['today','오늘'],['cal','달력'],['graph','그래프'],['body','눈바디'],['stat','통계']].map(([k,n])=>'<button type="button" role="tab" data-t="'+k+'" class="'+(tab===k?'on':'')+'" aria-selected="'+(tab===k)+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICON[k]+'</svg><span>'+T(n)+'</span></button>').join('')+'</nav>'}
function nav(lab){return '<div class="hln"><button type="button" class="hlp" aria-label="'+T('이전')+'">'+T('이전')+'</button><b>'+lab+'</b><button type="button" class="hlx" aria-label="'+T('다음')+'">'+T('다음')+'</button></div>'}
function render(){const b=B();if(!b)return;b.innerHTML=({today:rToday,cal:rCal,graph:rGraph,body:rBody,stat:rStat})[tab]()+tabs();bind();fillPh()}
function go(t){if(t!=='body'){reveal=false;bdPick=null}tab=t;edit=null;render();const s=b0();if(s)s.scrollTop=0}
const b0=()=>{const s=$('sub');return s&&s.querySelector('.sbody')};
/* ---------- 오늘 ---------- */
function prevW(k){const ks=wDays().filter(x=>x<k);return ks.length?ks[ks.length-1]:null}
function spark(k){const ks=wDays().filter(x=>x<=k).slice(-7);if(ks.length<2)return '<span class="hlsk0">'+T('두 번 이상 적으면 선이 그려져요')+'</span>';
  const v=ks.map(x=>H().days[x].fastingG),mn=Math.min(...v),mx=Math.max(...v),r=mx-mn||1;
  return '<svg class="hlsk" viewBox="0 0 120 30" aria-hidden="true"><polyline fill="none" stroke="#5b7a96" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="'+v.map((g,i)=>(4+i*112/(v.length-1)).toFixed(1)+','+(26-(g-mn)/r*22).toFixed(1)).join(' ')+'"/></svg>'}
/* 오늘 화면 장식(2026-12-16 동생 그림, health/icons): 그림은 alt=""만, 글자·누르는 자리는 그대로 */
const ART=(ic,cls,txt)=>'<span class="bn-art '+cls+'"><img alt="" src="health/icons/'+ic+'.svg?v=1"><span>'+txt+'</span></span>';
/* 목표 진행: 처음 잰 몸무게 S → 지금 C → 목표 G, 100×(C−S)/(G−S)를 0~100으로. 값이 없거나 S=G면 빈 상태(하트는 처음 자리) */
function goalPct(k){const h=H();if(!h.goalG)return null;const ks=Object.keys(h.days).filter(x=>h.days[x].fastingG!=null).sort();if(!ks.length)return null;const S=h.days[ks[0]].fastingG,G=h.goalG,cs=ks.filter(x=>x<=k),C=cs.length?h.days[cs[cs.length-1]].fastingG:null;
  if(C==null||S===G)return null;return Math.max(0,Math.min(100,Math.round(100*(C-S)/(G-S))))}
function rToday(){const k=key(cur),d=day(k)||{meals:[],workouts:[],note:''},h=H(),y=key(addD(cur,-1)),yd=h.days[y];
  const lab=(cur.getMonth()+1)+'월'+' '+cur.getDate()+'일'+' '+WD[cur.getDay()]+'요일'+(k===key(new Date())?' · '+T('오늘'):'');
  let s=nav(esc(lab));
  /* 체중 */
  if(edit==='w')s+='<div class="hlr hlw">'+ART('scale','bn-weight',T('아침 공복 몸무게'))+'<span class="hlin"><input id="hlwi" type="number" inputmode="decimal" step="0.1" min="20" max="300" value="'+(d.fastingG!=null?kg(d.fastingG):'')+'" placeholder="62.4"> kg</span><button type="button" class="hlok" id="hlws">'+T('저장')+'</button></div>';
  else s+='<div class="hlr hlw">'+ART('scale','bn-weight',T('아침 공복 몸무게'))+''+(d.fastingG!=null?'<b class="hlbig">'+kg(d.fastingG)+' kg</b>':'<em>'+T('아직 안 적었어요')+'</em>')+'<button type="button" class="hll" id="hlwe">'+(d.fastingG!=null?T('수정'):T('적기'))+'</button></div>';
  /* 어제보다 · 목표 */
  let df;if(d.fastingG==null)df='';else if(!yd||yd.fastingG==null)df=T('어제 기록 없음');else{const x=(d.fastingG-yd.fastingG)/1000;df=T('어제보다')+' '+(x>0?'+':x<0?'−':'±')+Math.abs(x).toFixed(1)+' kg'}
  const gp=goalPct(k);
  s+='<div class="hlr hlsm bn-goal">'+(df?'<span>'+esc(df)+'</span>':'')+'<span class="bn-track" style="--progress:'+(gp==null?0:gp)+'%"'+(gp==null?' aria-hidden="true"':' role="img" aria-label="'+esc(T('목표까지 {n}% 왔어요',{n:gp}))+'"')+'></span>'+(edit==='g'?'<span class="hlin">'+T('목표')+' <input id="hlgi" type="number" inputmode="decimal" step="0.1" min="20" max="300" value="'+(h.goalG?kg(h.goalG):'')+'" placeholder="60.0"> kg <button type="button" class="hlok" id="hlgs">'+T('저장')+'</button></span>':'<button type="button" class="hll" id="hlge">'+(h.goalG?T('목표')+' '+kg(h.goalG)+' kg':T('목표 정하기'))+'</button>')+'</div>';
  s+='<button type="button" class="hlcard" id="hlgo"><span>'+T('체중 변화')+'</span>'+spark(k)+'<span class="hll">'+T('그래프')+' ›</span></button>';
  /* 식단 */
  s+='<div class="hlh"><b>'+ART('meal','bn-meal',T('오늘의 식단'))+'</b><button type="button" class="hladd" data-add="meal" aria-label="'+T('식단 더하기')+'">+</button></div>';
  if(edit&&edit.t==='meal')s+=mealForm(d);
  s+=d.meals.length?d.meals.slice().sort((a,b)=>SLOTS.findIndex(x=>x[0]===a.slot)-SLOTS.findIndex(x=>x[0]===b.slot)||(a.time||'').localeCompare(b.time||'')).map(m=>edit&&edit.t==='meal'&&edit.id===m.id?'':'<button type="button" class="hlr hli" data-meal="'+m.id+'"><span class="hls">'+T(slotN(m.slot))+'</span><span class="hlm">'+(m.st&&FOODS.indexOf(m.st)>=0?'<img class="hlfd" alt="" src="deco/'+m.st+'.svg?v=1">':'')+esc(m.memo||'')+'</span><span class="hlt2">'+((m.photoIds||[]).length?'<i class="hlpc">'+T('사진 {n}장',{n:m.photoIds.length})+'</i> ':'')+esc(m.time||'')+'</span></button>').join(''):(edit&&edit.t==='meal'?'':'<p class="hle">'+T('+를 눌러 끼니를 적어요')+'</p>');
  /* 운동 */
  const tot=d.workouts.reduce((a,w)=>a+(+w.minutes||0),0);
  s+='<div class="hlh"><b>'+ART('shoe','bn-sport',T('오늘의 운동'))+'</b>'+(tot?'<small>'+T('모두 {n}분',{n:tot})+'</small>':'')+'<button type="button" class="hladd" data-add="wo" aria-label="'+T('운동 더하기')+'">+</button></div>';
  if(edit&&edit.t==='wo')s+=woForm(d);
  s+=d.workouts.length?'<div class="hlwo">'+d.workouts.map(w=>edit&&edit.t==='wo'&&edit.id===w.id?'':'<button type="button" class="hli2" data-wo="'+w.id+'"><span>'+esc(w.name)+'</span><b>'+(+w.minutes||0)+'분'+'</b></button>').join('')+'</div>':(edit&&edit.t==='wo'?'':'<p class="hle">'+T('+를 눌러 운동을 적어요')+'</p>');
  /* 한 줄 */
  s+='<label class="hlnote bn-note"><span class="bn-art bn-pen"><img alt="" src="health/icons/pencil.svg?v=1"><span>'+T('오늘 한 줄')+'</span></span><textarea id="hlnt" maxlength="300" rows="2" placeholder="'+T('오늘은 어땠나요?')+'">'+esc(d.note||'')+'</textarea></label>';
  return s}
function mealForm(d){const m=edit.id?d.meals.find(x=>x.id===edit.id)||{}:{slot:defSlot(),time:''};if(!edit.ph){edit.ph=(m.photoIds||[]).slice();edit.added=[]}
  return '<div class="hlf"><div class="hlslots" role="group">'+SLOTS.map(([k,n])=>'<button type="button" data-slot="'+k+'" class="'+(m.slot===k?'on':'')+'">'+T(n)+'</button>').join('')+'</div>'
    +'<div class="hlfr"><input id="hlmt" type="time" value="'+esc(edit.time!=null?edit.time:m.time||'')+'" aria-label="'+T('시각')+'"><input id="hlmm" maxlength="80" value="'+esc(edit.memo!=null?edit.memo:m.memo||'')+'" placeholder="'+T('무엇을 먹었나요')+'"></div>'
    +'<div class="hlfoods" role="group" aria-label="'+T('음식 그림')+'">'+FOODS.map(f=>'<button type="button" data-fd="'+f+'" class="'+((edit.st!==undefined?edit.st:m.st)===f?'on':'')+'" aria-pressed="'+((edit.st!==undefined?edit.st:m.st)===f)+'"><img alt="" src="deco/'+f+'.svg?v=1"></button>').join('')+'</div>'
    +'<div class="hlphs">'+edit.ph.map((id,i)=>'<span><img alt="" data-ph="'+id+'"><button type="button" class="x" data-px="'+i+'" aria-label="'+T('사진 빼기')+'">✕</button></span>').join('')+(edit.ph.length<6?'<button type="button" class="hlpadd" id="hlmp">+ '+T('사진')+'</button>':'')+'</div>'
    +'<div class="hlfb">'+(edit.id?'<button type="button" class="hldel" id="hlmd">'+T('지우기')+'</button>':'')+'<span></span><button type="button" class="hlcn" id="hlmc">'+T('취소')+'</button><button type="button" class="hlok" id="hlms">'+T('저장')+'</button></div></div>'}
function woForm(d){const w=edit.id?d.workouts.find(x=>x.id===edit.id)||{}:{name:'',minutes:''};
  return '<div class="hlf"><div class="hlfr"><input id="hlwn" maxlength="30" value="'+esc(w.name||'')+'" placeholder="'+T('산책, 홈트 같은 것')+'" list="hlwl"><span class="hlin"><input id="hlwm" type="number" inputmode="numeric" min="1" max="600" value="'+esc(w.minutes||'')+'" placeholder="30">'+'분'+'</span></div>'
    +'<datalist id="hlwl">'+[...new Set(Object.values(H().days).flatMap(x=>(x.workouts||[]).map(y=>y.name)).filter(Boolean))].slice(-12).map(n=>'<option value="'+esc(n)+'">').join('')+'</datalist>'
    +'<div class="hlfb">'+(edit.id?'<button type="button" class="hldel" id="hlwd">'+T('지우기')+'</button>':'')+'<span></span><button type="button" class="hlcn" id="hlwc">'+T('취소')+'</button><button type="button" class="hlok" id="hlwo">'+T('저장')+'</button></div></div>'}
function defSlot(){const h=new Date().getHours();return h<10?'breakfast':h<15?'lunch':h<21?'dinner':'late'}
/* ---------- 달력 ---------- */
function rCal(){const y=calM.getFullYear(),m=calM.getMonth(),first=new Date(y,m,1).getDay(),n=new Date(y,m+1,0).getDate(),tk=key(new Date()),h=H();
  let s=nav(y+'년'+' '+(m+1)+'월')+'<div class="hlcal"><div class="hlwd">'+[...WD].map(c=>'<span>'+c+'</span>').join('')+'</div><div class="hlgrid">';
  for(let i=0;i<first;i++)s+='<span></span>';
  for(let i=1;i<=n;i++){const k=y+'-'+P2(m+1)+'-'+P2(i),d=h.days[k];s+='<button type="button" data-k="'+k+'" class="'+(k===selK?'sel ':'')+(k===tk?'td ':'')+'"><b>'+i+'</b>'+(d&&d.fastingG!=null?'<small>'+kg(d.fastingG)+'</small>':'')+(d&&(d.meals&&d.meals.length||d.workouts&&d.workouts.length)?'<i>'+(d.meals&&d.meals.length?'<em class="m"></em>':'')+(d.workouts&&d.workouts.length?'<em class="w"></em>':'')+'</i>':'')+'</button>'}
  s+='</div></div>';
  if(selK){const d=h.days[selK],dd=dOf(selK);s+='<div class="hlsum"><div class="hlr"><span>'+dd.getDate()+'일'+(d&&d.fastingG!=null?' &nbsp;<b>'+kg(d.fastingG)+' kg</b>':'')+'</span><button type="button" class="hll" id="hlop">'+(d?T('기록 열기'):T('새 기록'))+' ›</button></div>'
    +(d?'<div class="hlr hlsm"><span>'+T('식단 {n}건',{n:(d.meals||[]).length})+'</span><span>'+T('운동 {n}분',{n:(d.workouts||[]).reduce((a,w)=>a+(+w.minutes||0),0)})+'</span><button type="button" class="hldel" id="hldd">'+T('이 날 기록 지우기')+'</button></div>':'')+'</div>'}
  s+='<p class="hle">'+T('숫자는 아침 공복 체중(kg)이에요.')+' <em class="m"></em>'+T('식단')+' <em class="w"></em>'+T('운동')+'</p>';
  return s}
/* ---------- 그래프 ---------- */
const RANGES=[[7,'7일'],[30,'30일'],[91,'3개월'],[182,'6개월'],[365,'1년'],[0,'전체']];
function avg7(k){const ks=wDays(),d0=key(addD(dOf(k),-6)),v=ks.filter(x=>x>=d0&&x<=k).map(x=>H().days[x].fastingG);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null}
function rGraph(){const all=wDays(),h=H(),end=pt?dOf(pt):new Date(),endK=key(end);
  let startK;if(rng){startK=key(addD(end,-(rng-1)))}else startK=all[0]||endK;
  const ks=all.filter(k=>k>=startK&&k<=endK);
  const lab=(rng?(dOf(startK).getMonth()+1)+'.'+dOf(startK).getDate()+' – '+(end.getMonth()+1)+'.'+end.getDate():T('전체'));
  let s='<div class="hln"><span></span><b>'+esc(lab)+'</b><span></span></div><div class="hlrg" role="group">'+RANGES.map(([n,l])=>'<button type="button" data-r="'+n+'" class="'+(rng===n?'on':'')+'">'+T(l)+'</button>').join('')+'</div>';
  if(!ks.length){return s+'<div class="hlgph hlg0">'+T('이 기간에는 체중 기록이 없어요')+'</div>'}
  const W=320,Hh=190,L=34,Rr=10,Tp=12,Bt=26,x0=dOf(startK).getTime(),x1=Math.max(dOf(endK).getTime(),x0+864e5);
  const vals=ks.map(k=>h.days[k].fastingG),av=ks.map(avg7);let mn=Math.min(...vals,...(h.goalG?[h.goalG]:[])),mx=Math.max(...vals,...(h.goalG?[h.goalG]:[]));
  if(mx-mn<1000){const c=(mx+mn)/2;mn=c-500;mx=c+500}const pad=(mx-mn)*.08;mn-=pad;mx+=pad;
  const X=k=>L+(dOf(k).getTime()-x0)/(x1-x0)*(W-L-Rr),Y=g=>Tp+(1-(g-mn)/(mx-mn))*(Hh-Tp-Bt);
  let g='<svg class="hlgph" viewBox="0 0 '+W+' '+Hh+'" role="img" aria-label="'+T('체중 그래프')+'">';
  const step=Math.max(500,Math.ceil((mx-mn)/4/500)*500);for(let v=Math.ceil(mn/step)*step;v<=mx;v+=step)g+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'" stroke="#e7ded3"/><text x="'+(L-6)+'" y="'+(Y(v)+4).toFixed(1)+'" text-anchor="end">'+(v/1000).toFixed(step%1000?1:0)+'</text>';
  if(h.goalG)g+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+Y(h.goalG).toFixed(1)+'" y2="'+Y(h.goalG).toFixed(1)+'" stroke="#b8a48f" stroke-dasharray="4 4" stroke-width="1.4"/>';
  const avp=ks.map((k,i)=>X(k).toFixed(1)+','+Y(av[i]).toFixed(1)).join(' ');if(ks.length>1)g+='<polyline fill="none" stroke="#8aa37c" stroke-width="2" stroke-linejoin="round" points="'+avp+'"/>';
  if(ks.length>1)g+='<polyline fill="none" stroke="#5b7a96" stroke-width="1.6" stroke-linejoin="round" points="'+ks.map(k=>X(k).toFixed(1)+','+Y(h.days[k].fastingG).toFixed(1)).join(' ')+'"/>';
  ks.forEach(k=>{g+='<circle cx="'+X(k).toFixed(1)+'" cy="'+Y(h.days[k].fastingG).toFixed(1)+'" r="'+(ks.length>60?2:3.6)+'" fill="#5b7a96"/><circle class="hlhit" data-k="'+k+'" cx="'+X(k).toFixed(1)+'" cy="'+Y(h.days[k].fastingG).toFixed(1)+'" r="11" fill="transparent"/>'});
  const lt=[startK,endK];lt.forEach((k,i)=>{const d=dOf(k);g+='<text x="'+(i?W-Rr:L)+'" y="'+(Hh-6)+'" text-anchor="'+(i?'end':'start')+'">'+(d.getMonth()+1)+'.'+d.getDate()+'</text>'});
  g+='</svg>';
  const lastK=ks[ks.length-1],lastG=h.days[lastK].fastingG,avg=vals.reduce((a,b)=>a+b,0)/vals.length,ld=dOf(lastK);
  s+=g+'<p class="hllg"><span class="a"></span>'+T('공복 체중')+' <span class="b"></span>'+T('7일 평균')+(h.goalG?' <span class="c"></span>'+T('목표'):'')+'</p>'
   +'<button type="button" class="hlr hli" data-k="'+lastK+'"><span>'+(ld.getMonth()+1)+'월'+' '+ld.getDate()+'일'+'</span><b>'+kg(lastG)+' kg ›</b></button>'
   +'<div class="hlr"><span>'+T('평균')+'</span><b>'+kg(avg)+' kg</b></div><div class="hlr"><span>'+T('최고 / 최저')+'</span><b>'+kg(Math.max(...vals))+' / '+kg(Math.min(...vals))+' kg</b></div>'
   +(h.goalG?'<div class="hlcard hlgoal">'+(lastG===h.goalG?T('목표에 닿았어요'):T('목표 {g} kg까지 {d} kg',{g:kg(h.goalG),d:kg(Math.abs(lastG-h.goalG))}))+'</div>':'');
  return s}
/* ---------- 눈바디 ---------- */
const DIRS=[['front','정면'],['side','측면'],['back','뒷면']];
const bdDays=dir=>Object.keys(H().days).filter(k=>{const d=H().days[k];return d.body&&d.body[dir]}).sort();
function bdSlot(k,which){const h=H(),d=k&&h.days[k],id=d&&d.body&&d.body[bdDir],dd=k&&dOf(k);
  let s='<div class="hlbd"><button type="button" class="hlbp'+(reveal&&id?' on':'')+'" data-bp="'+which+'" aria-label="'+(id?(reveal?T('크게 보기'):T('사진 보기')):T('날짜 선택'))+'">'
    +(id&&reveal?'<img alt="" data-ph="'+id+'">':'<svg viewBox="0 0 60 100" aria-hidden="true"><circle cx="30" cy="18" r="11"/><path d="M14 36q16-8 32 0l4 30h-8l-2 32h-20l-2-32h-8z"/></svg>'+(id?'<em>'+T('눌러서 보기')+'</em>':''))+'</button>'
    +'<b>'+(dd?(dd.getMonth()+1)+'월 '+dd.getDate()+'일':'—')+'</b><small>'+(d&&d.fastingG!=null?kg(d.fastingG)+' kg':'&nbsp;')+'</small>'
    +'<button type="button" class="hll" data-pk="'+which+'">'+T('날짜 선택')+'</button></div>';
  return s}
function rBody(){const ks=bdDays(bdDir),h=H();if(bdA&&ks.indexOf(bdA)<0)bdA=null;if(bdB&&ks.indexOf(bdB)<0)bdB=null;
  if(!bdA&&!bdB&&ks.length){bdA=ks[0];bdB=ks.length>1?ks[ks.length-1]:null}
  let s='<div class="hln"><span></span><b>'+T('두 날짜 비교')+'</b><span></span></div><div class="hlrg hldir" role="group">'+DIRS.map(([k,n])=>'<button type="button" data-dir="'+k+'" class="'+(bdDir===k?'on':'')+'">'+T(n)+'</button>').join('')+'</div>';
  s+='<div class="hlbds">'+bdSlot(bdA,'a')+bdSlot(bdB,'b')+'</div>';
  if(bdPick){s+='<div class="hlf"><p class="hle" style="margin-top:0">'+T('{d} 사진이 있는 날',{d:T((DIRS.find(x=>x[0]===bdDir)||[])[1])})+'</p><div class="hlslots">'+(ks.length?ks.map(k=>{const d=dOf(k);return '<button type="button" data-bk="'+k+'" class="'+((bdPick==='a'?bdA:bdB)===k?'on':'')+'">'+(d.getMonth()+1)+'.'+d.getDate()+'</button>'}).join(''):'<span class="hle">'+T('아직 사진이 없어요')+'</span>')+'</div></div>'}
  const da=bdA&&h.days[bdA],db=bdB&&h.days[bdB];
  if(da&&db&&da.fastingG!=null&&db.fastingG!=null){const x=(db.fastingG-da.fastingG)/1000;s+='<div class="hlcard hlgoal hldf"><span>'+T('두 날짜의 차이')+'</span><b>'+(x>0?'+':x<0?'−':'±')+Math.abs(x).toFixed(1)+' kg</b></div>'}
  s+='<div class="hlr"><span>'+T('사진 가림')+' '+(reveal?T('꺼짐'):T('켜짐'))+'</span><button type="button" class="hll" id="hlrv">'+(reveal?T('다시 가리기'):T('보기'))+'</button><button type="button" class="hll" id="hlbm">+ '+T('사진 관리')+'</button></div>';
  if(edit==='body'){const k=edit2.k,d=h.days[k],id=d&&d.body&&d.body[bdDir];
    s+='<div class="hlf"><div class="hlfr"><input id="hlbdk" type="date" value="'+k+'" max="'+key(new Date())+'"><span class="hle" style="margin:0">'+T((DIRS.find(x=>x[0]===bdDir)||[])[1])+'</span></div><div class="hlfb"><button type="button" class="hlok" id="hlbadd">'+(id?T('사진 바꾸기'):T('사진 넣기'))+'</button>'+(id?'<button type="button" class="hldel" id="hlbdel">'+T('이 사진 지우기')+'</button>':'')+'<span></span><button type="button" class="hlcn" id="hlbcn">'+T('닫기')+'</button></div></div>'}
  s+='<p class="hle">'+T('방과 달력에는 눈바디 사진이 표시되지 않아요. 가림은 잠금이 아니에요. 잠그려면 위 자물쇠를 써요.')+'</p>';
  return s}
let edit2={k:null};
function bigPh(id){getPh(id).then(v=>{if(!v)return;const o=document.createElement('div');o.id='hlBig';o.innerHTML='<img alt=""><button type="button" aria-label="'+T('닫기')+'">✕</button>';o.querySelector('img').src=v;o.onclick=()=>o.remove();document.body.appendChild(o)})}
/* ---------- 월간 통계 ---------- */
function rStat(){const y=stM.getFullYear(),m=stM.getMonth(),pre=y+'-'+P2(m+1)+'-',h=H(),ks=Object.keys(h.days).filter(k=>k.startsWith(pre)).sort();
  let s=nav(y+'년 '+(m+1)+'월');
  if(!ks.length)return s+'<div class="hlgph hlg0">'+T('이 달에는 기록이 없어요')+'</div>';
  const wk=ks.filter(k=>h.days[k].fastingG!=null),wv=wk.map(k=>h.days[k].fastingG);
  const mealD=ks.filter(k=>(h.days[k].meals||[]).length).length,woD=ks.filter(k=>(h.days[k].workouts||[]).length),mins=ks.reduce((a,k)=>a+(h.days[k].workouts||[]).reduce((b,w)=>b+(+w.minutes||0),0),0);
  const cnt={};woD.forEach(k=>{new Set((h.days[k].workouts||[]).map(w=>w.name)).forEach(n=>{cnt[n]=(cnt[n]||0)+1})});const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];
  s+='<div class="hlnote hlsc"><span>'+T('{m}월의 기록',{m:m+1})+'</span><p><b>'+wk.length+'</b>'+T('일 동안 체중을 기록했어요.')+'</p><p>'+T('운동은 총 {n}분 했어요.',{n:mins})+'</p></div>';
  if(wk.length){const a=wv[0],b=wv[wv.length-1],x=(b-a)/1000;s+='<div class="hlr"><span>'+T('월 첫 기록 → 최근')+'</span><b>'+kg(a)+' → '+kg(b)+' kg</b></div><div class="hlr"><span>'+T('이번 달 변화')+'</span><b>'+(wk.length>1?(x>0?'+':x<0?'−':'±')+Math.abs(x).toFixed(1)+' kg':'—')+'</b></div><div class="hlr"><span>'+T('평균 / 최저')+'</span><b>'+kg(wv.reduce((p,q)=>p+q,0)/wv.length)+' / '+kg(Math.min(...wv))+' kg</b></div>'}
  s+='<div class="hlr"><span>'+T('식단 기록')+'</span><b>'+mealD+'일</b></div><div class="hlr"><span>'+T('운동 일수')+'</span><b>'+woD.length+'일</b></div>'+(top?'<div class="hlr"><span>'+T('가장 자주 한 운동')+'</span><b>'+esc(top[0])+' &nbsp;'+top[1]+'일</b></div>':'');
  return s}
/* ---------- 묶기 ---------- */
function openDay(k){cur=dOf(k);tab='today';edit=null;render();const s=b0();if(s)s.scrollTop=0}
function bind(){const b=B();
  b.querySelectorAll('.hlt button').forEach(x=>x.onclick=()=>{flush();go(x.dataset.t)});
  const pv=b.querySelector('.hlp'),nx=b.querySelector('.hlx');
  if(tab==='today'){if(pv)pv.onclick=()=>{flush();cur=addD(cur,-1);edit=null;render()};if(nx)nx.onclick=()=>{flush();cur=addD(cur,1);edit=null;render()};
    const k=key(cur);
    const we=$('hlwe');if(we)we.onclick=()=>{edit='w';render();const i=$('hlwi');if(i){i.focus();i.select()}};
    const ws=$('hlws');if(ws){const sv=()=>{const v=parseFloat(String($('hlwi').value).replace(',','.'));const d=day(k,1);if(v>0&&v<400)d.fastingG=Math.round(v*1000);else if(!$('hlwi').value.trim())delete d.fastingG;else{toast(T('몸무게를 숫자로 적어 주세요'));return}tidy(k);save();edit=null;render()};ws.onclick=sv;$('hlwi').onkeydown=e=>{if(e.key==='Enter')sv()}}
    const ge=$('hlge');if(ge)ge.onclick=()=>{edit='g';render();const i=$('hlgi');if(i)i.focus()};
    const gs=$('hlgs');if(gs){const sv=()=>{const v=parseFloat(String($('hlgi').value).replace(',','.')),h=H();if(v>0&&v<400)h.goalG=Math.round(v*1000);else delete h.goalG;save();edit=null;render()};gs.onclick=sv;$('hlgi').onkeydown=e=>{if(e.key==='Enter')sv()}}
    $('hlgo').onclick=()=>{flush();pt=null;go('graph')};
    b.querySelectorAll('[data-add]').forEach(x=>x.onclick=()=>{flush();edit={t:x.dataset.add==='meal'?'meal':'wo'};render();const i=$(edit.t==='meal'?'hlmm':'hlwn');if(i)i.focus()});
    b.querySelectorAll('[data-meal]').forEach(x=>x.onclick=()=>{flush();edit={t:'meal',id:x.dataset.meal};render()});
    b.querySelectorAll('[data-wo]').forEach(x=>x.onclick=()=>{flush();edit={t:'wo',id:x.dataset.wo};render()});
    b.querySelectorAll('.hlslots button').forEach(x=>x.onclick=()=>{b.querySelectorAll('.hlslots button').forEach(y=>y.classList.toggle('on',y===x))});
    if($('hlms')){const keep=()=>{edit.memo=$('hlmm').value;edit.time=$('hlmt').value;const fd=b.querySelector('.hlfoods .on');edit.st=fd?fd.dataset.fd:'';const o=b.querySelector('.hlslots .on');edit.slot=o?o.dataset.slot:null};
      if(edit.slot)b.querySelectorAll('.hlslots button').forEach(y=>y.classList.toggle('on',y.dataset.slot===edit.slot));
      if($('hlmp'))$('hlmp').onclick=()=>{keep();pick(true,async fs=>{for(const f of fs.slice(0,6-edit.ph.length)){try{const id=await addPh(f);edit.ph.push(id);edit.added.push(id)}catch(x){toast(T('사진을 불러오지 못했어요'))}}render()})};
      b.querySelectorAll('.hlphs .x').forEach(x=>x.onclick=()=>{keep();const id=edit.ph.splice(+x.dataset.px,1)[0];if(edit.added.indexOf(id)>=0){edit.added=edit.added.filter(y=>y!==id);delPh(id)}render()});
      b.querySelectorAll('[data-fd]').forEach(x=>x.onclick=()=>{const on=!x.classList.contains('on');b.querySelectorAll('[data-fd]').forEach(y=>{const v=y===x&&on;y.classList.toggle('on',v);y.setAttribute('aria-pressed',v)})});
      $('hlmc').onclick=()=>{(edit.added||[]).forEach(delPh);edit=null;render()};
      $('hlms').onclick=()=>{const sl=(b.querySelector('.hlslots .on')||{}).dataset;const memo=$('hlmm').value.trim(),time=$('hlmt').value;const fdo=b.querySelector('.hlfoods .on'),fd=fdo?fdo.dataset.fd:'';if(!memo&&!time&&!edit.ph.length&&!fd){toast(T('무엇을 먹었는지 적거나 사진을 넣어 주세요'));return}const d=day(k,1);let m=edit.id&&d.meals.find(x=>x.id===edit.id);if(!m){m={id:uid()};d.meals.push(m)}(m.photoIds||[]).filter(id=>edit.ph.indexOf(id)<0).forEach(delPh);m.slot=sl?sl.slot:defSlot();m.time=time;m.memo=memo;m.photoIds=edit.ph.slice();if(!m.photoIds.length)delete m.photoIds;if(fd)m.st=fd;else delete m.st;save();edit=null;render()};
      if($('hlmd'))$('hlmd').onclick=e=>arm(e.currentTarget,()=>{const d=day(k,1),m=d.meals.find(x=>x.id===edit.id);(m&&m.photoIds||[]).forEach(delPh);(edit.added||[]).forEach(delPh);d.meals=d.meals.filter(x=>x.id!==edit.id);tidy(k);save();edit=null;render()})}
    if($('hlwo')){$('hlwc').onclick=()=>{edit=null;render()};$('hlwo').onclick=()=>{const n=$('hlwn').value.trim(),mi=parseInt($('hlwm').value,10);if(!n){toast(T('운동 이름을 적어 주세요'));return}if(!(mi>0)){toast(T('몇 분 했는지 적어 주세요'));return}const d=day(k,1);let w=edit.id&&d.workouts.find(x=>x.id===edit.id);if(!w){w={id:uid()};d.workouts.push(w)}w.name=n;w.minutes=Math.min(600,mi);save();edit=null;render()};
      if($('hlwd'))$('hlwd').onclick=e=>arm(e.currentTarget,()=>{const d=day(k,1);d.workouts=d.workouts.filter(x=>x.id!==edit.id);tidy(k);save();edit=null;render()})}
    const nt=$('hlnt');if(nt){let tm=0;nt.oninput=()=>{clearTimeout(tm);tm=setTimeout(flush,600)}}}
  if(tab==='cal'){if(pv)pv.onclick=()=>{calM=new Date(calM.getFullYear(),calM.getMonth()-1,1);selK=null;render()};if(nx)nx.onclick=()=>{calM=new Date(calM.getFullYear(),calM.getMonth()+1,1);selK=null;render()};
    b.querySelectorAll('.hlgrid button').forEach(x=>x.onclick=()=>{const k=x.dataset.k;if(!H().days[k]){openDay(k);return}selK=k;render()});
    if($('hlop'))$('hlop').onclick=()=>openDay(selK);
    if($('hldd'))$('hldd').onclick=e=>arm(e.currentTarget,()=>{dayPhotos(H().days[selK]).forEach(delPh);delete H().days[selK];save();selK=null;render();toast(T('이 날 기록을 지웠어요'))})}
  if(tab==='body'){
    b.querySelectorAll('[data-dir]').forEach(x=>x.onclick=()=>{bdDir=x.dataset.dir;bdA=bdB=null;bdPick=null;render()});
    b.querySelectorAll('[data-bp]').forEach(x=>x.onclick=()=>{const k=x.dataset.bp==='a'?bdA:bdB,d=k&&H().days[k],id=d&&d.body&&d.body[bdDir];if(!id){bdPick=x.dataset.bp;render();return}if(!reveal){reveal=true;render();return}bigPh(id)});
    b.querySelectorAll('[data-pk]').forEach(x=>x.onclick=()=>{bdPick=bdPick===x.dataset.pk?null:x.dataset.pk;render()});
    b.querySelectorAll('[data-bk]').forEach(x=>x.onclick=()=>{if(bdPick==='a')bdA=x.dataset.bk;else bdB=x.dataset.bk;bdPick=null;render()});
    $('hlrv').onclick=()=>{reveal=!reveal;render()};
    $('hlbm').onclick=()=>{edit=edit==='body'?null:'body';edit2.k=key(new Date());render()};
    if($('hlbdk')){$('hlbdk').onchange=()=>{if($('hlbdk').value){edit2.k=$('hlbdk').value;render()}};$('hlbcn').onclick=()=>{edit=null;render()};
      $('hlbadd').onclick=()=>pick(false,async fs=>{try{const id=await addPh(fs[0]),k=edit2.k,d=day(k,1);d.body=d.body||{};if(d.body[bdDir])delPh(d.body[bdDir]);d.body[bdDir]=id;save();if(!bdA||bdA===k)bdA=bdA||k;else if(!bdB||k>bdB)bdB=k;toast(T('사진을 넣었어요'));render()}catch(x){toast(T('사진을 불러오지 못했어요'))}});
      if($('hlbdel'))$('hlbdel').onclick=e=>arm(e.currentTarget,()=>{const k=edit2.k,d=day(k,1);if(d.body){delPh(d.body[bdDir]);delete d.body[bdDir];if(!Object.keys(d.body).length)delete d.body}tidy(k);save();render()})}}
  if(tab==='stat'){if(pv)pv.onclick=()=>{stM=new Date(stM.getFullYear(),stM.getMonth()-1,1);render()};if(nx)nx.onclick=()=>{stM=new Date(stM.getFullYear(),stM.getMonth()+1,1);render()}}
  if(tab==='graph'){b.querySelectorAll('.hlrg button').forEach(x=>x.onclick=()=>{rng=+x.dataset.r;pt=null;render()});
    b.querySelectorAll('[data-k]').forEach(x=>x.addEventListener('click',()=>openDay(x.dataset.k)))}}
function arm(btn,fn){if(btn.classList.contains('arm')){fn();return}const o=btn.innerHTML;btn.classList.add('arm');btn.textContent=T('한 번 더 누르면 지워요');setTimeout(()=>{if(btn.isConnected){btn.classList.remove('arm');btn.innerHTML=o}},3000)}
function flush(){const nt=$('hlnt');if(!nt||tab!=='today')return;const k=key(cur),v=nt.value.replace(/\s+$/,''),d=day(k,!!v);if(!d)return;if((d.note||'')===v)return;d.note=v;tidy(k);save()}
window.hlFlush=()=>{flush();reveal=false;bdPick=null;const o=$('hlBig');if(o)o.remove()};
window.CTWHealthPhotos=()=>{try{return Object.values(H().days).some(d=>dayPhotos(d).length)}catch(e){return false}};
window.hlOpen=()=>{const t=new Date();if(tab==='today'&&!edit)cur=new Date(t.getFullYear(),t.getMonth(),t.getDate());edit=null;H();render()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){flush();if(reveal){reveal=false;const o=$('hlBig');if(o)o.remove();if(tab==='body'&&B()&&B().offsetParent)render()}}});
window.CTWHealth={open:()=>{if(window.openSub)openSub('hl')},data:H,go:t=>go(t),day:k=>openDay(k)};
})();
