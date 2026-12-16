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
const delPh=id=>{if(!id)return;delete PH[id];try{delete TH[id]}catch(e){}try{idbDel('hl_'+id).catch(()=>{})}catch(e){}};
/* 끼니 음식 그림(2026-12-16, 지희): 여행자 수첩과 같은 동생 그림 deco/food01–20. 기록엔 m.st='food05'처럼 이름만 */
const FOODS=Array.from({length:20},(_,i)=>'food'+P2(i+1));
const dayPhotos=d=>d?[...(d.meals||[]).flatMap(m=>m.photoIds||[]),...Object.values(d.body||{}).filter(Boolean)]:[];
function pick(multi,cb){const f=document.createElement('input');f.type='file';f.accept='image/*';if(multi)f.multiple=true;f.style.display='none';document.body.appendChild(f);f.onchange=()=>{const fs=[...(f.files||[])];f.remove();if(fs.length)cb(fs)};f.click()}
/* 화면엔 작은 미리보기(긴 쪽 360px, 메모리에만)를 보일 때만 그려요. 원본은 그대로, 크게 보기는 원본 */
const TH={};function thumb(id){return TH[id]||(TH[id]=getPh(id).then(v=>v?new Promise(ok=>{const im=new Image();im.onload=()=>{try{const sc=Math.min(1,360/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*sc));c.height=Math.max(1,Math.round(im.naturalHeight*sc));c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.82))}catch(e){ok(v)}};im.onerror=()=>ok(v);im.src=v}):null))}
let io=null;
const fillPh=()=>{const b=B();if(!b)return;const load=im=>thumb(im.dataset.ph).then(v=>{if(v)im.src=v;else{delete TH[im.dataset.ph];im.classList.add('miss')}});const L=b.querySelectorAll('img[data-ph]');
  if(!('IntersectionObserver' in window)){L.forEach(load);return}if(io)io.disconnect();io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);load(e.target)}}),{rootMargin:'400px 0px'});L.forEach(im=>io.observe(im))};
const tidy=k=>{const h=H(),d=h.days[k];if(d&&empty(day(k)))delete h.days[k]};
const wDays=()=>Object.keys(H().days).filter(k=>H().days[k].fastingG!=null).sort();
let tab='today',cur=new Date(),rng=7,edit=null,pt=null,bdDir='front',bdA=null,bdB=null,bdPick=null,reveal=false,stM=new Date();stM=new Date(stM.getFullYear(),stM.getMonth(),1);
cur=new Date(cur.getFullYear(),cur.getMonth(),cur.getDate());
const B=()=>$('hlb');
const ICON={all:'<rect x="4" y="6.5" width="14" height="12" rx="2"/><path d="M7 4h13v11"/><path d="M6.5 16l3.5-4 3 3 2-2 3 3"/>',today:'<path d="M4 5.5C6.5 4.5 9 4.5 12 6c3-1.5 5.5-1.5 8-.5v13c-2.5-1-5-1-8 .5-3-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13.5"/>',cal:'<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M9 3.5v4M15 3.5v4"/>',graph:'<path d="M4 18l5-6 4 3 7-9"/><path d="M15 6h5v5"/>',body:'<path d="M4 8.5h3l1.5-2h7l1.5 2h3v10H4z"/><circle cx="12" cy="13" r="3.3"/>',stat:'<path d="M6 19V11M12 19V6M18 19v-5"/><path d="M4 19.5h16"/>'};
function tabs(){return '<nav class="hlt" role="tablist">'+[['today','오늘'],['all','모아보기'],['body','눈바디'],['stat','통계'],['graph','그래프']].map(([k,n])=>'<button type="button" role="tab" data-t="'+k+'" class="'+(tab===k?'on':'')+'" aria-selected="'+(tab===k)+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICON[k]+'</svg><span>'+T(n)+'</span></button>').join('')+'</nav>'}
function nav(lab){return '<div class="hln"><button type="button" class="hlp" aria-label="'+T('이전')+'">'+T('이전')+'</button><b>'+lab+'</b><button type="button" class="hlx" aria-label="'+T('다음')+'">'+T('다음')+'</button></div>'}
function render(){const b=B();if(!b)return;b.innerHTML=({today:rToday,all:rAll,graph:rGraph,body:rBody,stat:rStat})[tab]()+tabs();bind();fillPh()}
function go(t){if(t!=='body'){reveal=false;bdPick=null}tab=t;edit=null;render();const s=b0();if(s)s.scrollTop=0}
const b0=()=>{const s=$('sub');return s&&s.querySelector('.sbody')};
/* ---------- 오늘 (2026-12-16 지희 스케치 → 동생 최종안) ----------
   맨 위 한 줄: 목표 [  ] 현재 [  ] 차이 · 그래프 ›  (현재 = 이 날 아침 공복 체중, 목표 = 공통)
   차이 = 현재 − 목표를 0.1kg 정수로 계산: 많으면 빨강 +, 적으면 파랑 −, 같으면 검정 0kg, 하나라도 없으면 — */
const ART=(ic,cls,txt)=>'<span class="bn-art '+cls+'"><img alt="" src="health/icons/'+ic+'.svg?v=1"><span>'+txt+'</span></span>';
const num=v=>{const x=parseFloat(String(v==null?'':v).replace(',','.'));return x>0&&x<400?Math.round(x*10):null};
const t10=g=>g==null?null:Math.round(g/100);
function diffHtml(c10,g10){if(c10==null||g10==null)return '<b class="hldf">—</b>';const d=c10-g10,a=(Math.abs(d)/10).toFixed(1).replace(/\.0$/,'');return d>0?'<b class="hldf dfup">+'+a+'kg</b>':d<0?'<b class="hldf dfdn">−'+a+'kg</b>':'<b class="hldf dfeq">0kg</b>'}
const v1=g=>g==null?'':(g/1000).toFixed(1).replace(/\.0$/,'');
const mealsSorted=d=>(d.meals||[]).slice().sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')||SLOTS.findIndex(x=>x[0]===a.slot)-SLOTS.findIndex(x=>x[0]===b.slot));
/* 식단 칸: 첫 사진(없으면 음식 그림, 그것도 없으면 이름) 아래에 시각 */
function mealTile(m,big){const ph=(m.photoIds||[])[0],n=(m.photoIds||[]).length;
  const face=ph?'<img alt="" data-ph="'+ph+'"'+(big?' data-big="'+ph+'"':'')+'>'+(n>1?'<i class="hln2">+'+(n-1)+'</i>':''):m.st&&FOODS.indexOf(m.st)>=0?'<img class="hlfd2" alt="" src="deco/'+m.st+'.svg?v=1"><span class="hlmn">'+esc(m.memo||'')+'</span>':'<span class="hlmn only">'+esc(m.memo||T(slotN(m.slot)))+'</span>';
  return '<span class="hlmt"><span class="hlmf">'+face+'</span><small>'+esc(m.time||T(slotN(m.slot)))+'</small></span>'}
const woLine=d=>(d.workouts||[]).map(w=>esc(w.name)+' '+(+w.minutes||0)+'분').join(' · ');
const woTot=d=>(d.workouts||[]).reduce((a,w)=>a+(+w.minutes||0),0);
function rToday(){const k=key(cur),d=day(k)||{meals:[],workouts:[],note:''},h=H();
  const lab=(cur.getMonth()+1)+'월'+' '+cur.getDate()+'일'+' '+WD[cur.getDay()]+'요일'+(k===key(new Date())?' · '+T('오늘'):'');
  let s=nav(esc(lab));
  /* 맨 위: 목표 카드(보기만, 정하는 곳은 맨 아래) · 현재 카드(바로 고치기), 아래에 차이 · 그래프 (2026-12-16 지희) */
  s+='<div class="hlcards"><button type="button" class="hlc hlcg" id="hlgc" aria-label="'+T('목표 체중 정하기')+'"><small>'+T('목표')+'</small>'+(h.goalG?'<b>'+v1(h.goalG)+'<em>kg</em></b>':'<b class="no">—<em>'+T('정하기')+'</em></b>')+'</button>'
    +'<label class="hlc hlcn"><small>'+T('현재')+'</small><span class="hlcin"><input id="hlwi" type="number" inputmode="decimal" step="0.1" min="20" max="300" value="'+v1(d.fastingG)+'" placeholder="—" aria-label="'+T('아침 공복 몸무게 (kg)')+'"><em>kg</em></span></label></div>'
    +'<div class="hlcrow"><span id="hldf" aria-live="polite">'+diffHtml(t10(d.fastingG),t10(h.goalG))+'</span><button type="button" class="hll" id="hlgo">'+T('그래프')+' ›</button></div>';
    +'<label><span>'+T('현재')+'</span><input id="hlwi" type="number" inputmode="decimal" step="0.1" min="20" max="300" value="'+v1(d.fastingG)+'" placeholder="—" aria-label="'+T('아침 공복 몸무게 (kg)')+'"></label>'
    +'<span id="hldf" aria-live="polite">'+diffHtml(t10(d.fastingG),t10(h.goalG))+'</span><button type="button" class="hll" id="hlgo">'+T('그래프')+' ›</button></div>';
  /* 식단 */
  s+='<div class="hlh"><b>'+ART('meal','bn-meal',T('오늘의 식단'))+'<button type="button" class="hladd" data-add="meal" aria-label="'+T('식단 더하기')+'">+</button></b></div>';
  if(edit&&edit.t==='meal')s+=mealForm(d);
  const ms=mealsSorted(d).filter(m=>!(edit&&edit.t==='meal'&&edit.id===m.id));
  s+=ms.length?'<div class="hlmeals">'+ms.map(m=>'<button type="button" class="hlmb" data-meal="'+m.id+'" aria-label="'+esc(T(slotN(m.slot))+' '+(m.time||'')+' '+(m.memo||''))+'">'+mealTile(m)+'</button>').join('')+'</div>':(edit&&edit.t==='meal'?'':'<p class="hle">'+T('+를 눌러 끼니를 적어요')+'</p>');
  /* 운동 */
  const tot=woTot(d);
  s+='<div class="hlh"><b>'+ART('shoe','bn-sport',T('오늘의 운동'))+'<button type="button" class="hladd" data-add="wo" aria-label="'+T('운동 더하기')+'">+</button></b>'+(tot?'<small>'+T('총 {n}분',{n:tot})+'</small>':'')+'</div>';
  if(edit&&edit.t==='wo')s+=woForm(d);
  s+=d.workouts.length?'<div class="hlwo2">'+d.workouts.map(w=>edit&&edit.t==='wo'&&edit.id===w.id?'':'<button type="button" class="hli2" data-wo="'+w.id+'">'+woImg(woIcon(w),'hlwi3')+esc(w.name)+' '+(+w.minutes||0)+'분'+'</button>').join('<i aria-hidden="true">·</i>')+'</div>':(edit&&edit.t==='wo'?'':'<p class="hle">'+T('+를 눌러 운동을 적어요')+'</p>');
  /* 오늘의 하루 */
  s+='<label class="hlnote bn-note"><span class="bn-art bn-pen"><img alt="" src="health/icons/pencil.svg?v=1"><span>'+T('오늘의 하루')+'</span></span><textarea id="hlnt" maxlength="300" rows="3" placeholder="'+T('오늘은 어땠나요?')+'">'+esc(d.note||'')+'</textarea></label>';
  /* 달력 자리를 모아보기로 바꾸며 「이 날 기록 지우기」는 여기로 */
  /* 맨 아래: 목표 체중(한 번만 정하면 돼요) · 이 날 지우기 · 저장(→ 모아보기) */
  s+='<div class="hlbot"><label class="hlgset"><span>'+T('목표 체중')+'</span><input id="hlgi" type="number" inputmode="decimal" step="0.1" min="20" max="300" value="'+v1(h.goalG)+'" placeholder="—" aria-label="'+T('목표 체중 (kg)')+'"><em>kg</em></label>'
    +(h.days[k]&&!empty(day(k))?'<button type="button" class="hldel" id="hldd">'+T('이 날 지우기')+'</button>':'')
    +'<button type="button" class="hlsave" id="hlsv"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/></svg>'+T('저장')+'</button></div>';
  return s}
function mealForm(d){const m=edit.id?d.meals.find(x=>x.id===edit.id)||{}:{slot:defSlot(),time:''};if(!edit.ph){edit.ph=(m.photoIds||[]).slice();edit.added=[]}
  return '<div class="hlf"><div class="hlslots" role="group">'+SLOTS.map(([k,n])=>'<button type="button" data-slot="'+k+'" class="'+(m.slot===k?'on':'')+'">'+T(n)+'</button>').join('')+'</div>'
    +'<div class="hlfr"><input id="hlmt" type="time" value="'+esc(edit.time!=null?edit.time:m.time||'')+'" aria-label="'+T('시각')+'"><input id="hlmm" maxlength="80" value="'+esc(edit.memo!=null?edit.memo:m.memo||'')+'" placeholder="'+T('무엇을 먹었나요')+'"></div>'
    +'<div class="hlfoods" role="group" aria-label="'+T('음식 그림')+'">'+FOODS.map(f=>'<button type="button" data-fd="'+f+'" class="'+((edit.st!==undefined?edit.st:m.st)===f?'on':'')+'" aria-pressed="'+((edit.st!==undefined?edit.st:m.st)===f)+'"><img alt="" src="deco/'+f+'.svg?v=1"></button>').join('')+'</div>'
    +'<div class="hlphs">'+edit.ph.map((id,i)=>'<span><img alt="" data-ph="'+id+'"><button type="button" class="x" data-px="'+i+'" aria-label="'+T('사진 빼기')+'">✕</button></span>').join('')+(edit.ph.length<6?'<button type="button" class="hlpadd" id="hlmp">+ '+T('사진')+'</button>':'')+'</div>'
    +'<div class="hlfb">'+(edit.id?'<button type="button" class="hldel" id="hlmd">'+T('지우기')+'</button>':'')+'<span></span><button type="button" class="hlcn" id="hlmc">'+T('취소')+'</button><button type="button" class="hlok" id="hlms">'+T('저장')+'</button></div></div>'}
/* 운동 그림 (2026-12-16 동생 body-feed-art, health/icons/feed): 기본 11종 + 나만의 운동(이름 · 시간 · 소품 12개 중 하나).
   기록엔 당시 이름과 iconId를 같이 남기고, 아이콘은 이 목록에 있는 것만 써요(모르면 스톱워치). */
const WB=[['walk','걷기'],['run','러닝'],['treadmill','러닝머신'],['stairs','계단'],['bike','자전거'],['swim','수영'],['yoga','요가'],['pilates','필라테스'],['home','홈트'],['hike','등산'],['strength','근력운동']];
const WC=[['timer','스톱워치'],['shirt','운동복'],['bottle','스포츠 물병'],['racket','라켓'],['ball','공 운동'],['rope','줄넘기'],['ballet','발레슈즈'],['yoga','요가'],['strength','근력운동'],['boot','등산화'],['walk','걷기'],['bike','자전거']];
const WOK=new Set([...WB,...WC].map(x=>x[0]));
const ALIAS={'산책':'walk','조깅':'run','달리기':'run','계단 오르기':'stairs','홈 트레이닝':'home','헬스':'strength','웨이트':'strength','스트레칭':'yoga'};
const customs=()=>{const h=H();if(!Array.isArray(h.customWo))h.customWo=[];h.customWo=h.customWo.filter(c=>c&&typeof c.name==='string'&&c.name.trim());return h.customWo};
function woIcon(w){if(w&&WOK.has(w.icon))return w.icon;const n=String(w&&w.name||'').trim(),b=WB.find(x=>x[1]===n);if(b)return b[0];const c=(H().customWo||[]).find(x=>x&&x.name===n&&WOK.has(x.icon));if(c)return c.icon;return ALIAS[n]||'timer'}
const woImg=(id,cls)=>'<img class="'+(cls||'hlwi2')+'" alt="" src="health/icons/feed/'+(WOK.has(id)?id:'timer')+'.svg?v=1">';
function woForm(d){const w=edit.id?d.workouts.find(x=>x.id===edit.id)||{}:{name:'',minutes:''};if(edit.icon===undefined)edit.icon=w.name?woIcon(w):'';
  const cs=customs(),cur=edit.name!=null?edit.name:w.name||'';
  return '<div class="hlf"><div class="hlwopk" role="group" aria-label="'+T('운동 고르기')+'">'+WB.map(([id,n])=>'<button type="button" data-wb="'+id+'" data-wn="'+esc(n)+'" class="'+(cur===n?'on':'')+'">'+woImg(id)+'<span>'+T(n)+'</span></button>').join('')
    +cs.map((c,i)=>'<button type="button" data-wc="'+i+'" data-wn="'+esc(c.name)+'" class="'+(cur===c.name?'on':'')+'">'+woImg(c.icon)+'<span>'+esc(c.name)+'</span></button>').join('')
    +'<button type="button" class="hlwmine'+(edit.mine?' on':'')+'" id="hlwmine">+ '+T('나만의 운동')+'</button></div>'
    +'<div class="hlfr"><input id="hlwn" maxlength="30" value="'+esc(cur)+'" placeholder="'+T('운동 이름')+'"><span class="hlin"><input id="hlwm" type="number" inputmode="numeric" min="1" max="600" value="'+esc(edit.min!=null?edit.min:w.minutes||'')+'" placeholder="30">'+'분'+'</span></div>'
    +(edit.mine?'<div class="hlwics" role="group" aria-label="'+T('소품 고르기')+'">'+WC.map(([id,n])=>'<button type="button" data-wi="'+id+'" class="'+((edit.icon||'timer')===id?'on':'')+'" aria-pressed="'+((edit.icon||'timer')===id)+'">'+woImg(id)+'<span>'+T(n)+'</span></button>').join('')+'</div>':'')
    +'<div class="hlfb">'+(edit.id?'<button type="button" class="hldel" id="hlwd">'+T('지우기')+'</button>':'')+'<span></span><button type="button" class="hlcn" id="hlwc">'+T('취소')+'</button><button type="button" class="hlok" id="hlwo">'+T('저장')+'</button></div></div>'}
function defSlot(){const h=new Date().getHours();return h<10?'breakfast':h<15?'lunch':h<21?'dinner':'late'}
/* ---------- 모아보기 (달력 자리) ----------
   일주일(월요일 시작) · 한 달 · 일 년 · ‹ › 로 앞뒤 기간. 기록 있는 날만 최신부터: 날짜 · 공복 체중 · 식단 사진과 시각 · 운동과 총분.
   날짜를 누르면 그 날 오늘 화면, 사진을 누르면 크게. 눈바디 사진은 여기 안 나와요. 사진은 보일 때만 작은 미리보기로 그려요(원본은 그대로). */
let allR='m',allD=new Date();
function allRange(){const d=allD;if(allR==='w'){const o=(d.getDay()+6)%7,a=addD(d,-o);return [a,addD(a,6)]}if(allR==='y')return [new Date(d.getFullYear(),0,1),new Date(d.getFullYear(),11,31)];return [new Date(d.getFullYear(),d.getMonth(),1),new Date(d.getFullYear(),d.getMonth()+1,0)]}
function allLab(){const [a,b]=allRange();if(allR==='y')return a.getFullYear()+'년';if(allR==='m')return a.getFullYear()+'년'+' '+(a.getMonth()+1)+'월';return (a.getMonth()+1)+'월'+' '+a.getDate()+'일'+' – '+(b.getMonth()+1)+'월'+' '+b.getDate()+'일'}
let allF='all';
const FIL=[['all','전체'],['meal','식단'],['ex','운동']];
const md2=k=>P2(dOf(k).getMonth()+1)+'.'+P2(dOf(k).getDate());
function rAll(){const [a,b]=allRange(),ka=key(a),kb=key(b),h=H(),ks=Object.keys(h.days).filter(k=>k>=ka&&k<=kb&&!empty(day(k))).sort().reverse();
  let s='<div class="hlper"><div class="hlmon"><button type="button" class="hlp" aria-label="'+T('이전')+'">‹</button><b>'+esc(allLab())+'</b><button type="button" class="hlx" aria-label="'+T('다음')+'">›</button></div>'
    +'<div class="hlseg2" role="group">'+[['w','주','일주일'],['m','달','한 달'],['y','년','일 년']].map(([q,n,l])=>'<button type="button" data-ar="'+q+'" class="'+(allR===q?'on':'')+'" aria-pressed="'+(allR===q)+'" aria-label="'+T(l)+'">'+(window.CTWI18N&&CTWI18N.lang&&CTWI18N.lang!=='ko'?T(l):n)+'</button>').join('')+'</div></div>'
    +'<div class="hlfil" role="group">'+FIL.map(([q,n])=>'<button type="button" data-af="'+q+'" class="'+(allF===q?'on':'')+'" aria-pressed="'+(allF===q)+'" aria-label="'+T(n)+'"><i class="hlfi" style="-webkit-mask-image:url(health/icons/feed/'+(q==='ex'?'exercise':q)+'.svg?v=1);mask-image:url(health/icons/feed/'+(q==='ex'?'exercise':q)+'.svg?v=1)"></i></button>').join('')+'</div>';
  if(allF==='meal'){const L=[];ks.forEach(k=>mealsSorted(day(k)).slice().reverse().forEach(m=>L.push([k,m])));
    if(!L.length)return s+'<div class="hlgph hlg0">'+T('이 기간에는 식단 기록이 없어요')+'</div>';
    return s+'<div class="hlgrid3">'+L.map(([k,m])=>{const ph=(m.photoIds||[])[0],lab='<i class="hlov">'+md2(k)+(m.time?' '+esc(m.time):'')+'</i>';
      return ph?'<button type="button" class="hlsq" data-big="'+ph+'" aria-label="'+T('사진 크게 보기')+'"><img alt="" data-ph="'+ph+'">'+lab+'</button>':'<button type="button" class="hlsq hlsq0" data-open="'+k+'">'+(m.st&&FOODS.indexOf(m.st)>=0?'<img class="hlfd2" alt="" src="deco/'+m.st+'.svg?v=1">':'')+'<span>'+esc(m.memo||T(slotN(m.slot)))+'</span>'+lab+'</button>'}).join('')+'</div>'}
  if(allF==='ex'){const L=[];ks.forEach(k=>(day(k).workouts||[]).forEach(w=>L.push([k,w])));
    s+=L.length?'<div class="hlgrid3">'+L.map(([k,w])=>'<button type="button" class="hlexc" data-open="'+k+'"><i>'+md2(k)+'</i>'+woImg(woIcon(w),'hlexi')+'<span>'+esc(w.name)+' '+(+w.minutes||0)+'분'+'</span></button>').join('')+'</div>':'<div class="hlgph hlg0">'+T('이 기간에는 운동 기록이 없어요')+'</div>';
    return s+'<div class="hlrow0"><button type="button" class="hlmine2" id="hlmine2">+ '+T('나만의 운동')+'</button></div>'}
  if(!ks.length)return s+'<div class="hlgph hlg0">'+T('이 기간에는 기록이 없어요')+'</div>';
  let lastM='';
  ks.forEach(k=>{const d=day(k),dd=dOf(k),ms=mealsSorted(d),tot=woTot(d);
    if(allR==='y'&&k.slice(0,7)!==lastM){lastM=k.slice(0,7);s+='<div class="hlmsep">'+(dd.getMonth()+1)+'월'+'</div>'}
    s+='<section class="hlday"><div class="hldh"><b>'+(dd.getMonth()+1)+'월'+' '+dd.getDate()+'일'+' '+WD[dd.getDay()]+'요일'+'</b><span>'+(d.fastingG!=null?kg(d.fastingG)+' kg':'')+'</span><button type="button" class="hlcont" data-open="'+k+'" aria-label="'+T('이어쓰기')+'" title="'+T('이어쓰기')+'"><img alt="" src="health/icons/pencil.svg?v=1"></button></div>'
      +(ms.length?'<div class="hlrw"><small>'+T('식단')+'</small><div class="hlmeals">'+ms.map(m=>(m.photoIds||[]).length?'<button type="button" class="hlmb" data-big="'+m.photoIds[0]+'" aria-label="'+T('사진 크게 보기')+'">'+mealTile(m)+'</button>':'<button type="button" class="hlmb" data-open="'+k+'">'+mealTile(m)+'</button>').join('')+'</div></div>':'')
      +(d.workouts.length?'<div class="hlrw"><small>'+T('운동')+'</small><div class="hlwol"><span>'+woLine(d)+'</span><small>'+T('총 {n}분',{n:tot})+'</small></div></div>':'')
      +((d.note||'').trim()?'<div class="hlrw"><small>'+T('메모')+'</small><p class="hldn"><mark>'+esc(d.note.trim())+'</mark></p></div>':'')+'</section>'});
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
  s+='<p class="hle">'+T('방과 모아보기에는 눈바디 사진이 표시되지 않아요. 가림은 잠금이 아니에요. 잠그려면 위 자물쇠를 써요.')+'</p>';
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
    /* 목표·현재: 적는 동안 차이만 바꾸고, 다 적으면(change) 저장 */
    const gi=$('hlgi'),wi=$('hlwi'),upd=()=>{$('hldf').innerHTML=diffHtml(num(wi.value),num(gi.value));const g=num(gi.value),c=$('hlgc');if(c)c.querySelector('b').outerHTML=g!=null?'<b>'+(g/10).toFixed(1).replace(/\.0$/,'')+'<em>kg</em></b>':'<b class="no">—<em>'+T('정하기')+'</em></b>'};
    $('hlgc').onclick=()=>{gi.scrollIntoView({block:'center',behavior:'smooth'});setTimeout(()=>{gi.focus();gi.select()},250)};
    $('hlsv').onclick=()=>{if(document.activeElement===wi)svW();if(document.activeElement===gi)svG();flush();allD=new Date(cur);go('all');toast(T('저장했어요'))};
    /* 현재 칸은 숫자 길이만큼(kg가 숫자 바로 옆에) */
    const fitW=()=>{wi.style.width=(Math.max(1,(wi.value||'').length)*.56+.35).toFixed(2)+'em'};fitW();
    gi.oninput=upd;wi.oninput=()=>{fitW();upd()};
    const svG=()=>{const v=num(gi.value),h=H();if(v!=null)h.goalG=v*100;else if(!gi.value.trim())delete h.goalG;else{toast(T('몸무게를 숫자로 적어 주세요'));gi.value=v1(h.goalG);upd();return}save()};
    const svW=()=>{const v=num(wi.value);if(v==null&&wi.value.trim()){toast(T('몸무게를 숫자로 적어 주세요'));const d0=day(k);wi.value=v1(d0&&d0.fastingG);upd();return}const d=day(k,v!=null);if(!d)return;if(v!=null)d.fastingG=v*100;else delete d.fastingG;tidy(k);save()};
    gi.onchange=svG;wi.onchange=svW;[gi,wi].forEach(x=>x.onkeydown=e=>{if(e.key==='Enter')x.blur()});
    if($('hldd'))$('hldd').onclick=e=>arm(e.currentTarget,()=>{flush();dayPhotos(H().days[k]).forEach(delPh);delete H().days[k];save();edit=null;render();toast(T('이 날 기록을 지웠어요'))});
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
    if($('hlwo')){$('hlwc').onclick=()=>{edit=null;render()};$('hlwo').onclick=()=>{const n=$('hlwn').value.trim(),mi=parseInt($('hlwm').value,10);if(!n){toast(T('운동 이름을 적어 주세요'));return}if(!(mi>0)){toast(T('몇 분 했는지 적어 주세요'));return}const d=day(k,1);let w=edit.id&&d.workouts.find(x=>x.id===edit.id);if(!w){w={id:uid()};d.workouts.push(w)}w.name=n;w.minutes=Math.min(600,mi);const ic=edit.mine?(WOK.has(edit.icon)?edit.icon:'timer'):woIcon({name:n,icon:WB.some(x=>x[1]===n)?null:edit.icon});w.icon=ic;
        if(edit.mine&&!WB.some(x=>x[1]===n)){const cs=customs(),c=cs.find(x=>x.name===n);if(c)c.icon=ic;else cs.push({id:uid(),name:n,icon:ic})}save();edit=null;render()};
      const keepW=()=>{edit.name=$('hlwn').value;edit.min=$('hlwm').value};
      b.querySelectorAll('[data-wn]').forEach(x=>x.onclick=()=>{keepW();edit.name=x.dataset.wn;edit.mine=false;edit.icon=x.dataset.wb||((customs()[+x.dataset.wc]||{}).icon)||'timer';render();const m=$('hlwm');if(m&&!m.value)m.focus()});
      $('hlwmine').onclick=()=>{keepW();edit.mine=!edit.mine;if(edit.mine){if(WB.some(x=>x[1]===edit.name))edit.name='';if(!WOK.has(edit.icon))edit.icon='timer'}render();const i=$('hlwn');if(i&&edit.mine)i.focus()};
      b.querySelectorAll('[data-wi]').forEach(x=>x.onclick=()=>{edit.icon=x.dataset.wi;b.querySelectorAll('[data-wi]').forEach(y=>{y.classList.toggle('on',y===x);y.setAttribute('aria-pressed',y===x)})});
      if($('hlwd'))$('hlwd').onclick=e=>arm(e.currentTarget,()=>{const d=day(k,1);d.workouts=d.workouts.filter(x=>x.id!==edit.id);tidy(k);save();edit=null;render()})}
    const nt=$('hlnt');if(nt){let tm=0;nt.oninput=()=>{clearTimeout(tm);tm=setTimeout(flush,600)}}}
  if(tab==='all'){const mv=n=>{allD=allR==='w'?addD(allD,7*n):allR==='y'?new Date(allD.getFullYear()+n,0,1):new Date(allD.getFullYear(),allD.getMonth()+n,1);render()};
    if(pv)pv.onclick=()=>mv(-1);if(nx)nx.onclick=()=>mv(1);
    b.querySelectorAll('[data-ar]').forEach(x=>x.onclick=()=>{allR=x.dataset.ar;allD=new Date();render()});
    b.querySelectorAll('[data-open]').forEach(x=>x.onclick=()=>openDay(x.dataset.open));
    b.querySelectorAll('[data-big]').forEach(x=>x.onclick=()=>bigPh(x.dataset.big));
    b.querySelectorAll('[data-af]').forEach(x=>x.onclick=()=>{allF=x.dataset.af;render()});
    if($('hlmine2'))$('hlmine2').onclick=()=>{cur=dOf(key(new Date()));tab='today';edit={t:'wo',mine:true,icon:'timer'};render();const i=$('hlwn');if(i){i.scrollIntoView({block:'center'});i.focus()}}}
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
/* 열 때(지희): 오늘 처음이면 오늘 기록, 오늘 하나라도 적었으면 모아보기부터 */
window.hlOpen=()=>{const t=new Date(),k=key(t);H();edit=null;reveal=false;bdPick=null;cur=new Date(t.getFullYear(),t.getMonth(),t.getDate());if(H().days[k]&&!empty(day(k))){tab='all';allD=new Date(cur)}else tab='today';render();const s=b0();if(s)s.scrollTop=0};
document.addEventListener('visibilitychange',()=>{if(document.hidden){flush();if(reveal){reveal=false;const o=$('hlBig');if(o)o.remove();if(tab==='body'&&B()&&B().offsetParent)render()}}});
window.CTWHealth={open:()=>{if(window.openSub)openSub('hl')},data:H,go:t=>go(t),day:k=>openDay(k)};
})();
