/* 여행자 수첩 1단계 (2026-12-16, 디자인·제안: 동생, 정한 사람: 지희)
   - 방의 캐리어(tcase, 누르는 자리 #hTravel). 처음엔 창고에 있어요: 여행 갈 때 꺼내 쓰는 소품(지희)
   - 수첩(목록) → 새 여행(제목·나라·도시·출발/도착·함께 가는 사람·표지 8종) → 여행 표지 → 짐 꾸리기(준비물) · 날짜별 일정 → 여행 마치기 → 여권에 도장
   - 도장은 마친 여행의 도시마다 하나(여행 ID + 도시). 여행을 고치면 도장도 같이 바뀌어요(따로 저장 안 하고 여행 기록에서 만들어요)
   - 2단계(2026-12-16): 예약 정보 · 여행 일기 · 가계부(직접 넣는 환율·함께 쓴 돈 나누기) · 국내/세계 지도 · 결산 엽서 / 3단계(다음): 스티커·캐리어 꾸미기
   - 4단계(2026-12-17): 단계별 흐름(어디로·일정·예약·짐·여행 중) · 여권 카드 첫 화면 · 오늘의 베스트 사진(하루 10장, ★ 대표) · 일지 안 「오늘 쓴 돈」 · 여행 끝! → 결산 엽서
   - 5단계(2026-12-18, 지희: 「초등 4학년도 쉽게」): 여행 중 화면 순서(날씨·오늘 갈 곳 체크·베스트 사진 1장·한 줄·쓴 돈·오늘 페이지) · 예약 칸 세 개 · 기본 짐 미리 · 여행 끝은 마지막 날부터 · 날짜 바꾸면 일정도 옮기기 · 나라 돈 단위 · 환율 자동(open.er-api.com, 하루 한 번) · 맨 위 줄 하나로
   - 6단계(2026-12-18): 결산 엽서를 여권으로 합쳐요(여행 하나 = 여권 한 쪽: 도장 · 대표 사진 · 요약, 「엽서」는 없앴어요) · 먹은 것 페이지(식비는 저절로) · 공유하기(여행 안내문 / 여행 결산 → 이미지 또는 PDF, 일기·사진·먹은 것은 안 들어가요)
   기록: R.travel = {trips:[{id,title,country,cities,start,end,people,cover,done,doneAt,pack:[{id,t,ok}],plan:{'YYYY-MM-DD':[{id,time,t,kind,url,ok}]}, book:[{id,kind,name,from,to,date,t1,date2,t2,memo}], diary:{'YYYY-MM-DD':{w,scene,line,ph:[사진 id … 10장],deco}}, money:{budget,rates:{통화:원},lastCur,ex:[{id,date,cat,memo,amt,cur,rate,krw,payer,split}]}, best, post, step(이어서 할 단계 1–5), cph(대표 사진 id), packInit, food:[{id,name,st(별 1–3),ph,date,ex(식비 지출 id),hide}]}], wishes:[], fx:{d,r:{통화:원}}, marks:{kr:{시도:1|2},w:{나라:1|2}}, passport:{nick,design}} (날짜는 이 폰의 현지 YYYY-MM-DD). 스킨마다 따로 생기지 않아요. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const T=(s,v)=>(window.T?window.T(s,v):s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P2=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+P2(d.getMonth()+1)+'-'+P2(d.getDate());
const dOf=k=>{const [y,m,d]=String(k).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const save=()=>{try{saveR()}catch(e){}};
const PIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="9.5" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
const KINDS=[['move','교통'],['stay','숙소'],['eat','식사'],['see','관광'],['etc','기타']];
const kindN=k=>(KINDS.find(x=>x[0]===k)||KINDS[4])[1];
const BASIC=['여권','지갑','휴대폰 충전기','멀티 어댑터','여벌 옷','세면도구','상비약'];
const TV=()=>{if(!R.travel||typeof R.travel!=='object')R.travel={};const t=R.travel;if(!Array.isArray(t.trips))t.trips=[];if(!Array.isArray(t.wishes))t.wishes=[];if(!t.passport||typeof t.passport!=='object')t.passport={};return t};
const trip=id=>TV().trips.find(x=>x.id===id);
const cities=t=>String(t.cities||'').split(/[,，·、\/]/).map(s=>s.trim()).filter(Boolean);
const days=t=>{const a=dOf(t.start),b=dOf(t.end||t.start),o=[];for(let d=a;d<=b&&o.length<60;d=addD(d,1))o.push(key(d));return o.length?o:[t.start]};
const fmtD=k=>{const d=dOf(k);return T('{m}월 {d}일',{m:d.getMonth()+1,d:d.getDate()})};
const wday=d=>{try{return d.toLocaleDateString(document.documentElement.lang||'ko',{weekday:'short'})}catch(e){return ''}};
const range=t=>{const a=dOf(t.start),b=dOf(t.end||t.start);return a.getFullYear()+'. '+(a.getMonth()+1)+'. '+a.getDate()+' — '+(a.getMonth()===b.getMonth()&&a.getFullYear()===b.getFullYear()?b.getDate():(b.getMonth()+1)+'. '+b.getDate())};
const nights=t=>{const n=days(t).length;return n>1?T('{a}박 {b}일',{a:n-1,b:n}):T('당일')};
const status=t=>{if(t.done)return T('다녀옴');const td=key(new Date());if(td<t.start)return T('준비 중');if(td<=(t.end||t.start))return T('여행 중');return T('다녀왔나요?')};
/* 도장: 마친 여행 × 도시마다 하나. 모양은 여행+도시로 정해져서 바뀌지 않아요 */
const hash=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
function stamps(){const o=[];TV().trips.filter(t=>t.done).sort((a,b)=>(a.end||a.start).localeCompare(b.end||b.start)).forEach(t=>{const cs=cities(t);(cs.length?cs:[t.country||t.title]).forEach(c=>o.push({trip:t.id,country:t.country||'',city:c,date:(t.end||t.start).replace(/-/g,'.'),design:'stamp'+P2(1+o.length%30)}))});return o}/* 도장 30종을 찍은 순서대로 돌려 써요(나라·도시와 상관없이, 2026-12-25 지희·동생) */
/* SVG 그림: 동생 원본을 한 번 받아 두고, 글자 칸(data-field)에 textContent로 넣어요 */
const SV={};
function svgText(name){if(!SV[name])SV[name]=fetch((/^deco\//.test(name)?'':'travel/')+name+'.svg?v=3').then(r=>r.ok?r.text():'').catch(()=>'');return SV[name]}
function fillSvg(host){host.querySelectorAll('[data-svg]').forEach(el=>{const name=el.dataset.svg;let f={};try{f=JSON.parse(el.dataset.f||'{}')}catch(e){}
  svgText(name).then(txt=>{if(!txt||!el.isConnected)return;const doc=new DOMParser().parseFromString(txt,'image/svg+xml'),sv=doc.documentElement;if(!sv||sv.nodeName!=='svg')return;
    sv.querySelectorAll('script,foreignObject').forEach(x=>x.remove());sv.querySelectorAll('[data-field]').forEach(t=>{const k=t.getAttribute('data-field');if(k&&f[k]!=null){t.textContent=String(f[k]);}});
    sv.removeAttribute('width');sv.removeAttribute('height');sv.setAttribute('aria-hidden','true');el.replaceChildren(document.importNode(sv,true));fit(el.firstChild,name)})})}
/* 긴 글자는 폭을 재서 줄여요(엽서는 가운데 선 안쪽까지) */
function fit(sv,name){try{const vb=(sv.getAttribute('viewBox')||'').split(/[\s,]+/).map(Number),W=vb[2]||0;if(!W)return;sv.querySelectorAll('text[data-field]').forEach(t=>{if(!t.getAttribute('data-field'))return;const x=+t.getAttribute('x')||0,mid=t.getAttribute('text-anchor')==='middle';
  let mw=mid?2*Math.min(x,W-x)*.86:(W-x)*.92;if(/^stamp/.test(name||'')&&t.getAttribute('data-field')==='city')mw=Math.min(mw,118);const L=t.getComputedTextLength();if(L>mw&&L>0){const fs=+t.getAttribute('font-size')||14;t.setAttribute('font-size',Math.max(6,fs*mw/L).toFixed(1))}})}catch(e){}}
const svg=(name,f,cls)=>'<span class="'+(cls||'tvsv')+'" data-svg="'+name+'" data-f="'+esc(JSON.stringify(f||{}))+'"></span>';
const coverF=t=>({title:t.title||T('나의 여행'),date:(t.start||'').slice(0,7).replace('-','.')});
/* ---------- 화면 ---------- */
let V={v:'home'},edit=null,dayI=0;
const B=()=>$('tvb');
/* 뒤로가기는 맨 위 머리줄 하나로(5단계) — 예전 화면의 ‹ 줄은 그리지 않아요 */
const bk=()=>'';
/* TravelDiarySkinV2 */
/* 수첩 글씨: 프리텐다드(fonts/pretendard, 앱에 같이 들어 있음)를 수첩을 처음 열 때 한 번만 불러와요 */
function loadTravelFont(){if(document.getElementById('tvFont'))return;const l=document.createElement('link');l.id='tvFont';l.rel='stylesheet';l.href='fonts/pretendard/pretendard.css?v=1';document.head.appendChild(l)}
function decorateTravelV2(v){
loadTravelFont();
const art={'bichonCase':'travel/skin-v2/tv-pack.png','case': 'travel/skin-v2/case.png', 'coins': 'travel/skin-v2/coins.svg', 'dish': 'travel/skin-v2/dish.svg', 'food': 'travel/skin-v2/food.svg', 'gear03': 'travel/skin-v2/gear03.svg', 'gear05': 'travel/skin-v2/gear05.svg', 'gear06': 'travel/skin-v2/gear06.svg', 'mail01': 'travel/skin-v2/mail01.svg', 'mail02': 'travel/skin-v2/mail02.svg', 'mail04': 'travel/skin-v2/mail04.svg', 'mail05': 'travel/skin-v2/mail05.svg', 'map': 'travel/skin-v2/map.png', 'med': 'travel/skin-v2/med.svg', 'move01': 'travel/skin-v2/move01.svg', 'move02': 'travel/skin-v2/move02.svg', 'nature04': 'travel/skin-v2/nature04.svg', 'nature05': 'travel/skin-v2/nature05.svg', 'nature08': 'travel/skin-v2/nature08.svg', 'passport': 'travel/skin-v2/passport.png', 'place01': 'travel/skin-v2/place01.svg', 'plug': 'travel/skin-v2/plug.svg', 'rain': 'travel/skin-v2/rain.svg', 'route01': 'travel/skin-v2/route01.svg', 'route03': 'travel/skin-v2/route03.svg', 'shirt': 'travel/skin-v2/shirt.svg', 'snow': 'travel/skin-v2/snow.svg', 'stamp': 'travel/skin-v2/stamp.svg', 'wallet': 'travel/skin-v2/wallet.svg', 'wash': 'travel/skin-v2/wash.svg'};

let b=document.querySelector('#tvb');b.dataset.view=v;
b.style.setProperty('--tone',({form:'#ffe9b6',pack:'#dfead8',book:'#ffdfd3',page:'#f6dede',money:'#fff0ba',deco:'#dbeaf1',food:'#fbe2ce'})[v]||'#dcecf6')
function add(el,key,size,block=false){
 if(!el||!Object.hasOwn(art,key))return;
 let x=new Image();x.src=art[key];x.width=x.height=size;x.alt='';x.className=block?'introArt':'il';el.prepend(x)
}
let hero={form:'bichonCase',pack:'gear06',book:'mail04',page:'mail02',food:'dish',trip:'gear05',deco:'mail05'}[v]
add(b.querySelector('.tvh'),hero, v==='form'?64:40)
add(b.querySelector('.tvnote'),{pass:'stamp',plan:'map',food:'food'}[v],v==='food'?70:100,true)
b.querySelectorAll('.tvh3').forEach((e,i)=>{add(e,({'오늘 갈 곳':'route01','오늘의 베스트 사진':'gear03','오늘 쓴 돈':'wallet','쓴 돈 적기':'mail04','사진·스티커 붙이기':'gear03','키링 · 네임택':'mail05'})[e.textContent.trim()]||'mail01',26);e.style.setProperty('--tone',['#dfead8','#dcecf6','#ffebba'][i%3])})
/* 여행비는 그림 머리 없이(2026-12-25 동생 시안) */

if(v==='book'||v==='diary'){
 b.querySelectorAll('.tvslot>span,button[data-wx]').forEach(el=>{
 const n=el.firstChild
 if(!n||n.nodeType!==3)return
 for(const [s,k] of Object.entries({'✈️':'move01','🏨':'place01','🚆':'move02','☀️':'nature04','☁️':'nature05','☔':'rain','❄️':'snow'})){
 if(n.data.startsWith(s)){n.data=n.data.slice(s.length);add(el,k,v==='book'?32:21);break}
 }
 })
}
/* 짐 목록 글자 앞 작은 그림은 빼요(2026-12-25 지희) */
if(v==='trip')b.querySelectorAll('.tvr span').forEach(e=>{
 const t=e.textContent.trim()
 if(t.includes('✈'))return
 add(e,{'이어서 하기':'route03','짐 꾸리기':'gear06','날짜별 일정':'route01','예약 정보':'mail04','여행 일지':'mail02','가계부':'wallet','먹은 것':'dish','공유하기':'mail01'}[t]||'move01',26)
})
if(v==='page')add(b.querySelector('.tvf span'),'nature08',24)
if(v==='plan')add(b.querySelector('.tvnote'),'move01',28)
/* 2026-12-20 지희: 빈 안내의 엽서 그림은 빼고 그 자리에 ＋ */
}

function render(){const b=B();if(!b)return;if(V.v==='sum')V.v='pass';head();b.innerHTML=shTop()+({home:rHome,stamps:rStamps,bag:rBag,form:rForm,trip:rTrip,pack:rPack,plan:rPlan,pass:rPass,book:rBook,diary:rDiary,money:rMoney,mx:rMx,fx:rFx,map:rMap,deco:rDeco,food:rFood})[V.v]();bind();fillSvg(b);framePhotos(b);fillThumbs(b);if(V.v==='map'&&V.m==='p'){if(window.CTWPlaces)window.CTWPlaces.mount($('tvql'))}else{if(window.CTWPlaces)window.CTWPlaces.leave();if(V.v==='map')paintMap()}decorateTravelV2(V.v)}
function go(v){diaryFlush();V=v;edit=null;bookOrd=false;BD.sel=null;if(v.v==='plan')dayI=v.d||0;if(v.v==='diary'){const t=trip(v.id);dayI=v.d!=null?v.d:t?todayI(t):0}if(v.v==='map')mSel='';render();const s=$('sub')&&$('sub').querySelector('.sbody');if(s)s.scrollTop=0}
/* 맨 위 줄 하나로(5단계): 앱 머리줄의 ‹ 와 제목을 여행에 맞게 바꾸고, ⋯(전체 메뉴)를 오른쪽에 둬요 */
const SHV={book:'예약',plan:'일정',pack:'짐 싸기',bag:'짐 싸기',money:'가계부'};/* 나의 캐리어(bag)도 짐 싸기와 같은 내용 */
const shK=w=>w==='bag'?'pack':w;
function head(){if(V.v==='bag'&&!V.id){try{const L=bagTrips();if(L.length)V.id=L[0].id}catch(e){}}const h=document.querySelector('#svTV .record-header');if(!h)return;const t=V.id&&trip(V.id),bb=h.querySelector('.record-back'),ti=h.querySelector('.record-title');
  const lab=V.v==='home'?T('방'):V.v==='mx'||V.v==='fx'?T('여행비'):V.v==='diary'&&V.pg?T('오늘'):t&&V.v!=='trip'&&V.v!=='pass'?(t.title||T('나의 여행')):V.v==='trip'?T('여행자 수첩'):T('수첩');
  if(bb)bb.innerHTML='<span aria-hidden="true">‹</span> '+esc(lab);if(ti)ti.textContent=V.v==='trip'?'':V.v==='pass'?T('나의 여권'):V.v==='stamps'?T('도장 모음'):V.v==='bag'?T('나의 캐리어'):t?(t.title||T('나의 여행')):T('여행자 수첩');
  /* ⋯ 는 없앴어요. 예약·일정·짐 싸기·가계부엔 그 페이지만 보내는 공유 아이콘(2026-12-26 지희) */
  const om=h.querySelector('.tvhm');if(om)om.remove();
  let m=h.querySelector('.tvhs');if(t&&SHV[V.v]){if(!m){m=document.createElement('button');m.type='button';m.className='tvhs';m.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#6f6b67" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';h.appendChild(m)}m.setAttribute('aria-label',T('{x} 공유하기',{x:T(SHV[V.v])}));m.onclick=()=>{V.sh=V.id;V.shw=V.v;render();const y=document.querySelector('#svTV .sbody,#sub .sbody');if(y)y.scrollTop=0}}else if(m)m.remove();
  let g=h.querySelector('.tvhg');if(true){/* 톱니바퀴는 수첩 모든 페이지에(2026-12-26 지희) */if(!g){g=document.createElement('button');g.type='button';g.className='tvhg';g.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#6f6b67" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';h.appendChild(g)}g.setAttribute('aria-label',T('여행자 수첩 설정'));g.onclick=fontSheet}else if(g)g.remove();tvFont()}
/* 여행자 수첩 글꼴(2026-12-25 지희 「제목·일기 내용 폰트 바꿀 수 있게, 다이어리처럼」): R.travel.font={h:제목, b:내용}. 목록은 다이어리와 같은 CTWFonts */
function tvFont(){const w=document.getElementById('svTV');if(!w)return;const f=TV().font||{},F=window.CTWFonts;
  [['h','--tvh','tvfh',x=>x],['b','--tvb','tvfb',x=>F?F.wf(x):x]].forEach(([k,v,c,m])=>{const x=f[k];if(x){const fam=m(x);if(F)F.load(fam);w.style.setProperty(v,'"'+String(fam).replace(/"/g,'')+'"');w.classList.add(c)}else{w.style.removeProperty(v);w.classList.remove(c)}})}
function fontSheet(){const F=window.CTWFonts;if(!F)return;let tab='h';const o=document.createElement('div');o.className='tvdlg tvfs';
  const G=[['b',T('기본')],['a',T('반듯한 글씨')],['h',T('손글씨')],['c',T('동글동글 귀여운 글씨')]];F.list.forEach(x=>{if(x[0])F.load(x[0])});
  const draw=()=>{const f=TV().font||{},cur=f[tab]||'';o.innerHTML='<div class="tvdlgb tvfsb" role="dialog" aria-modal="true"><b>'+T('여행자 수첩 설정')+'</b><div class="tvfst"><button type="button" data-tab="h" class="'+(tab==='h'?'on':'')+'">'+T('제목 글꼴')+'</button><button type="button" data-tab="b" class="'+(tab==='b'?'on':'')+'">'+T('일기 내용 글꼴')+'</button></div><div class="tvfsl">'
    +'<button type="button" class="tvfo'+(cur?'':' on')+'" data-f="">'+(tab==='h'?T('처음 글꼴(프리텐다드)'):T('처음 글꼴(감자꽃)'))+'</button>'
    +G.map(g=>'<i>'+g[1]+'</i><div class="tvfg">'+F.list.filter(x=>x[0]&&x[3]===g[0]).map(x=>'<button type="button" class="tvfo'+(cur===x[0]?' on':'')+'" data-f="'+esc(x[0])+'" style="font-family:\''+esc(x[0])+'\',sans-serif">'+esc(x[1])+'</button>').join('')+'</div>').join('')
    +'</div><div class="tvrow"><button type="button" class="tvcn" data-rs>'+T('처음으로')+'</button><button type="button" class="tvok" data-x>'+T('완료')+'</button></div></div>'};
  o.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===o||(b&&b.hasAttribute('data-x'))){o.remove();return}if(!b)return;const tv=TV();
    if(b.dataset.tab){tab=b.dataset.tab;draw();return}if(b.hasAttribute('data-rs')){delete tv.font;save();tvFont();draw();return}
    if(b.dataset.f!==undefined){const f=tv.font=tv.font||{};if(b.dataset.f)f[tab]=b.dataset.f;else delete f[tab];if(!f.h&&!f.b)delete tv.font;save();tvFont();const sc=o.querySelector('.tvfsl').scrollTop;draw();o.querySelector('.tvfsl').scrollTop=sc}});
  draw();(document.getElementById('svTV')||document.body).appendChild(o)}
/* 4단계 (2026-12-17 지희: "쓰기 너무 어렵다"): 여행 준비 순서대로 한 단계씩
   첫 화면 = 여권 모양 카드(여행지·날짜·같이 간 사람) + ＋ → 어디로 → 일정 → 예약 → 짐 → 여행 중(일지 + 쓴 돈) → 여행 끝! → 결산 엽서
   카드를 누르면 멈춘 단계(t.step)로, 다녀온 여행은 여행 일지로. 예전 화면(예약·가계부·지도·꾸미기·여권)은 그대로 두고 접어 둬요 */
const STEPS=[[1,'어디로','form'],[2,'일정','plan'],[3,'예약','book'],[4,'짐','pack'],[5,'여행 중','diary']];
const stepV=(t,n)=>{const s=STEPS.find(x=>x[0]===n)||STEPS[1];return {v:s[2],id:t.id}};
const over=t=>!t.done&&key(new Date())>(t.end||t.start);
const resumeV=t=>{if(t.done)return {v:'diary',id:t.id,d:0};if(over(t))return {v:'diary',id:t.id,d:days(t).length-1};if(status(t)===T('여행 중'))return {v:'diary',id:t.id};return stepV(t,t.step||2)};
function stepTop(t,n){if(!t.done&&t.step!==n){t.step=n;save()}
  return '';/* 단계 줄은 뺐어요 — 여행 메뉴에서 골라요(2026-12-25 지희) */
  return (t.done?'':'<div class="tvsteps">'+STEPS.map(([i,nm])=>'<button type="button" class="'+(i<n?'on':i===n?'on cur':'')+'" data-go=\''+esc(JSON.stringify(stepV(t,i)))+'\'><i></i><span>'+T(nm)+'</span></button>').join('')+'</div>')}
const nextBtn=(t,n,lab)=>'<button type="button" class="tvnext" data-go=\''+esc(JSON.stringify(stepV(t,n)))+'\'>'+lab+' →</button>';
const CARDC=['#587873','#a5765a','#6d6a95','#8f5d6b','#7d8a55'];
/* 2026-12-26 동생 시안(travel-notebook-home): 위 상태·제목, 가운데 네모 대표사진(없으면 바다 그림), 아래 날짜·동행 */
const CARDL=['#e8eef0','#f4e7dd','#eae8f3','#f3e4e8','#edefe1'];
const SEA='<svg class="tvcph0" viewBox="0 0 200 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="tvsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9cfd3"/><stop offset="1" stop-color="#e3e0d6"/></linearGradient></defs><rect width="200" height="130" fill="url(#tvsky)"/><circle cx="148" cy="30" r="12" fill="#f6ead0"/><path d="M0 88 L200 50 L200 82 L0 122Z" fill="#70988f"/><path d="M0 122 L200 82 L200 130 L0 130Z" fill="#dcbf9d"/></svg>';
function tripCard(x){const c=x.done?CARDL[1+hash(x.id)%4]:CARDL[0];
  return '<button type="button" class="tvpp'+(x.cph?' ph':'')+'" data-tid="'+esc(x.id)+'" style="background:'+c+'" data-go=\''+esc(JSON.stringify({v:'trip',id:x.id}))+'\'><small>PASSPORT · '+esc(status(x))+'</small>'
    +'<b>'+esc(x.title||T('나의 여행'))+'</b><i class="tvppi">'+(x.cph?'<img alt="" class="tvcph" data-tph="'+esc(x.cph)+'">':SEA)+'</i><span>'+esc(range(x))+'</span>'+(x.people?'<span>'+esc(x.people)+'</span>':'')+(over(x)?'<em class="tvask">'+T('다녀왔어요? 도장 받기')+' ›</em>':'')+'</button>'}
const SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4l1.6 4.4L16 10l-4.4 1.6L10 16l-1.6-4.4L4 10l4.4-1.6z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M18 2.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z" fill="currentColor"/></svg>';/* 반짝이 = 꾸미기(2026-12-26 동생 시안) */
function rHome(){const t=TV(),done=t.trips.filter(x=>x.done),cs=new Set(),ct=new Set();done.forEach(x=>{if(x.country)ct.add(x.country.trim());cities(x).forEach(c=>cs.add(c))});
  const L=t.trips.slice().sort((a,b)=>(a.done-b.done)||(b.start||'').localeCompare(a.start||''));
  const pp=t.passport||{};/* 홈 카드 그림은 내가 만든 여권(이름·표지) 그대로 — 2026-12-20 지희 */
  /* 2026-12-25 지희: 여권·캐리어 나란히(지도는 첫 화면에서 빼요). 여권 → 도장 모음, 캐리어 → 짐 목록, 밑 버튼으로 꾸미기 */
  const nt=bagTrips()[0],npk=nt&&nt.pack||[];
  return '<div class="tvtop2"><div class="tvtc tvtc-p"><button type="button" class="tvtci" data-go=\'{"v":"stamps"}\' aria-label="'+T('도장 모음')+'">'+passCov(pp,'tvpassc')+'</button><b>'+T('나의 여권')+'</b><small>'+T('도장 {n}개',{n:stamps().length})+' · '+T('{c}개 도시',{c:cs.size})+'</small><button type="button" class="tvspk" id="tvhpe" aria-label="'+T('여권 꾸미기')+'">'+SPK+'</button></div>'
    +'<div class="tvtc tvtc-c"><button type="button" class="tvtci" data-go=\'{"v":"bag"}\' aria-label="'+T('짐 목록')+'">'+caseThumb()+'</button><b>'+T('나의 캐리어')+'</b><small>'+(nt?esc(nt.title||T('나의 여행'))+' '+T('짐 {a} / {b}',{a:npk.filter(x=>x.ok).length,b:npk.length})+((nt.shop||[]).length?' · '+T('살 것 {n}',{n:nt.shop.length}):''):T('짐 목록'))+'</small><button type="button" class="tvspk" data-go=\'{"v":"deco"}\' aria-label="'+T('캐리어 꾸미기')+'">'+SPK+'</button></div></div>'
    +'<div class="tvhd"><b>'+T('나의 여행')+'</b></div>'
    /* 2026-12-26 지희: 위 ＋ 대신 여행 카드 옆에 「새 여행 ＋」 카드 */
    +'<div class="tvgrid">'+L.map(tripCard).join('')+'<button type="button" class="tvnewc" id="tvnew" data-go=\'{"v":"form"}\' aria-label="'+T('새 여행 만들기')+'"><b>'+T('새 여행')+'</b><i></i></button></div>'
}
/* 캐리어 그림: 방에 놓인 캐리어(스킨) + 꾸민 스티커·키링 그대로 */
function caseThumb(){const d=DECO(),keep=BD.sel;BD.sel=null;const h=boardHtml(CASE,'<img class="tvcase" alt="" src="'+esc(caseImg(!!d.charm))+'">'+charmHtml(d),d.st,'case tvthumb');BD.sel=keep;return h}
/* 짐 목록 순서: 다가오는(안 끝난) 여행 → 지난 여행(최근 먼저) */
function bagTrips(){const td=key(new Date()),L=TV().trips.slice();const a=L.filter(x=>!x.done).sort((x,y)=>(x.start||'').localeCompare(y.start||'')),b=L.filter(x=>x.done).sort((x,y)=>(y.start||'').localeCompare(x.start||''));return a.concat(b)}
function rStamps(){const st=stamps();
  return bk(T('수첩'),{v:'home'})+'<h2 class="tvh">'+T('도장 모음')+'</h2>'+(st.length?'<p class="tvsub l">'+T('다녀온 여행마다 도장이 찍혀요. 누르면 그 여행 쪽이 열려요.')+'</p><div class="tvstpg">'+st.map((x,i)=>'<button type="button" class="tvstp" style="--r:'+((hash(x.trip+x.city)%17)-8)+'deg" data-go=\''+esc(JSON.stringify({v:'pass',id:x.trip}))+'\' aria-label="'+esc(x.city+' '+x.date)+'">'+svg(x.design,{country:(x.country||'').toUpperCase(),city:x.city.toUpperCase(),date:x.date},'tvsv')+'</button>').join('')+'</div>':'<p class="tvnote">'+T('여행을 마치면 도시마다 도장이 찍혀요.')+'</p>')}
function rBag(){const L=bagTrips();if(!L.length)return bk(T('수첩'),{v:'home'})+'<h2 class="tvh">'+T('나의 캐리어')+'</h2><p class="tvnote">'+T('여행을 만들면 여기서 짐을 챙겨요.')+'</p>';
  if(!V.id||!L.some(x=>x.id===V.id))V.id=L[0].id;return rPack(1)}
function caseSrc(){try{const A=window.CTWRoom,f=A&&A.L.find(q=>q.k==='tcase');if(f){const im=f.el&&f.el.querySelector('img');return (im&&im.src)||f.src||''}}catch(e){}return ''}
function rForm(){const t=V.id?trip(V.id):null,f=edit||(edit=t?JSON.parse(JSON.stringify(t)):{title:'',country:'',cities:'',start:key(new Date()),end:key(addD(new Date(),2)),people:'',cover:''});
  return (t?stepTop(t,1):'')
    +'<h2 class="tvh">'+T('어디로 갈까요?')+'</h2>'
    +'<div class="tvf2"><label class="tvf"><span>'+T('도시 (여러 곳은 쉼표로)')+'</span><input id="tvci" maxlength="80" value="'+esc(f.cities)+'" placeholder="'+T('후쿠오카')+'"></label><label class="tvf s"><span>'+T('나라')+'</span><input id="tvco" maxlength="30" value="'+esc(f.country)+'" placeholder="'+T('일본')+'"></label></div>'
    +'<div class="tvf2"><label class="tvf"><span>'+T('출발일')+'</span><input id="tvst" type="date" value="'+esc(f.start)+'"></label><label class="tvf"><span>'+T('도착일')+'</span><input id="tven" type="date" value="'+esc(f.end)+'"></label></div>'
    +'<label class="tvf"><span>'+T('누구랑 가요? (나중에 적어도 돼요)')+'</span><input id="tvpe" maxlength="60" value="'+esc(f.people)+'" placeholder="'+T('나 혼자')+'"></label>'
    +'<label class="tvf"><span>'+T('여행 제목 (비우면 도시 이름)')+'</span><input id="tvti" maxlength="40" value="'+esc(f.title)+'" placeholder="'+esc(f.cities||T('오사카의 봄'))+'"></label>'
    +(V.cov?'<div class="tvf"><span>'+T('표지')+'</span><div class="tvcov">'+[1,2,3,4,5,6,7,8].map(i=>'<button type="button" data-cov="cover'+i+'" class="'+(f.cover==='cover'+i?'on':'')+'">'+svg('cover'+i,coverF(f),'tvsv')+'</button>').join('')+'</div></div>'
      :'<div class="tvrow"><button type="button" class="tvcn" id="tvcovb">'+T('표지 고르기')+'</button><small class="tvsm">'+T('안 고르면 저절로 정해져요')+'</small></div>')
    +(t&&f.ask?'<div class="tvask2" id="tvshq"><b>'+T('적어 둔 일정도 같이 옮길까요?')+'</b><small>'+T('갈 곳 · 일기 · 쓴 돈 · 예약이 1일차는 새 1일차로 옮겨가요. 여행이 짧아지면 남는 날은 마지막 날로 모아요.')+'</small><div class="tvrow"><button type="button" class="tvcn" data-sh="n">'+T('그대로 두기')+'</button><span></span><button type="button" class="tvok" data-sh="y">'+T('같이 옮기기')+'</button></div></div>':'')
    +'<div class="tvrow"><span></span><button type="button" class="tvok" id="tvsv">'+T('저장')+'</button></div>'}/* 새 여행도 「저장」 → 여행 메뉴(2026-12-26 지희) */
/* 여행 카드 → 이 여행 메뉴(2026-12-25 지희 손그림): 어디로·예약·일정·짐 싸기·여행 일기·가계부, 맨 아래 「여행 끝」. ⋯ 를 누르면 먹은 것·공유·고치기·지우기 */
const IC={where:'<path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',book:'<path d="M4 6h16v14H4zM4 10h16M8 4v4m8-4v4"/>',plan:'<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14m6-12v14"/>',pack:'<path d="M5 7h14v14H5zM9 7V4h6v3M9 12v5m6-5v5"/>',diary:'<path d="M12 6C9 3 5 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1v14"/>',money:'<path d="M5 3h15v18H5zM8 3v18m4-13h5m-5 4h5m-5 4h3"/>'};
const ic=k=>'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true">'+IC[k]+'</svg>';
/* 여행 첫 화면(2026-12-25 동생 시안 travel-detail-handoff, 지희 손그림 순서): 제목·편집·날짜·D-day 도장 → 여행 준비 4칸 → 여행 기록 2칸 → 여행 끝. ⋯ 는 먹은 것·공유·더치페이·지우기 */
function rTrip(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const pk=t.pack||[],pl=Object.values(t.plan||{}).reduce((a,x)=>a+x.length,0),bn=(t.book||[]).length,dn=diaryN(t),tt=total(t),cs=cities(t),td=key(new Date());
  const dd=t.start&&!t.done&&td<t.start?Math.round((dOf(t.start)-dOf(td))/864e5):null,empty=!cs.length&&!t.country&&!bn&&!pl&&!dn&&!tt;
  const cell=(k,lab,sub,to)=>'<button type="button" class="tvdc tvdc-'+k+'" data-go=\''+esc(JSON.stringify(to))+'\'>'+ic(k)+'<b>'+lab+'</b><small>'+sub+'</small></button>';
  const card=(k,lab,sub,to)=>'<button type="button" class="tvdr tvdr-'+k+'" data-go=\''+esc(JSON.stringify(to))+'\'>'+ic(k)+'<b>'+lab+'</b><small>'+sub+'</small></button>';
  /* 2026-12-26 지희: 구성은 그대로, 모양은 수첩 첫 화면·가계부와 같게(연두 카드 · 둥근 아이콘 · 형광펜 제목) */
  return '<div class="tvdh"><h2>'+esc(t.title||T('새 여행'))+'</h2>'
    +(t.start?'<p>'+esc(range(t))+'<br>'+esc([nights(t),t.people].filter(Boolean).join(' · '))+'</p>':'<p>'+T('여행지와 날짜를 정해요.')+'</p>')
    +'<button type="button" class="tvded" data-go=\''+esc(JSON.stringify({v:'form',id:t.id}))+'\'>'+T('편집')+'</button>'
    +(dd!=null?'<div class="tvdd"><b>'+(dd?'D-'+dd:'D-DAY')+'</b><small>'+T('출발까지')+'</small></div>':'')+'</div>'
    +'<h3 class="tvdl"><span>'+T('여행 준비')+'</span></h3><div class="tvdg">'
    +cell('where',T('여행지'),cs.length?esc(cs.join(' · ')):T('여행지 추가'),{v:'form',id:t.id})
    +cell('book',T('예약'),bn?T('{n}건',{n:bn}):T('예약 추가'),{v:'book',id:t.id})
    +cell('plan',T('일정'),pl?T('{n}곳',{n:pl}):T('일정 추가'),{v:'plan',id:t.id})
    +cell('pack',T('짐 싸기'),pk.length?pk.filter(x=>x.ok).length+' / '+pk.length:T('목록 열기'),{v:'pack',id:t.id})+'</div>'
    +'<h3 class="tvdl"><span>'+T('여행 기록')+'</span></h3><div class="tvdrs">'
    +card('diary',T('여행 일기'),dn?T('{n}편',{n:dn})+' ›':T('첫 일기 쓰기')+' ›',{v:'diary',id:t.id})
    +card('money',T('가계부'),tt?won(tt)+' ›':T('첫 지출 적기')+' ›',{v:'money',id:t.id})+'</div>'
    +(t.done?'<button type="button" class="tvmfin done" data-go=\''+esc(JSON.stringify({v:'pass',id:t.id}))+'\'>'+T('여권에서 보기')+'</button>':empty?'':'<button type="button" class="tvmfin" id="tvfin">'+T('여행 끝')+'</button>')
}
/* 날짜 옮기기: 예전 n일차 → 새 n일차(짧아지면 마지막 날), 여행 밖 날짜는 출발일이 바뀐 만큼 */
const hasDated=x=>Object.keys(x.plan||{}).some(k=>(x.plan[k]||[]).length)||Object.keys(x.diary||{}).length>0||((x.money&&x.money.ex)||[]).length>0||(x.book||[]).some(b=>b.date);
function shiftTrip(x,ns,ne){const od=days(x),nd=days({start:ns,end:ne}),dl=Math.round((dOf(ns)-dOf(x.start))/864e5);
  const mk=k=>{if(!k)return k;const i=od.indexOf(k);return i>=0?nd[Math.min(i,nd.length-1)]:key(addD(dOf(k),dl))};
  if(x.plan){const o={};Object.keys(x.plan).forEach(k=>{const n=mk(k);o[n]=(o[n]||[]).concat(x.plan[k]||[])});Object.keys(o).forEach(k=>o[k].sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')));x.plan=o}
  if(x.diary){const o={};Object.keys(x.diary).forEach(k=>{const n=mk(k),a=o[n],d=x.diary[k];if(!a){o[n]=d;return}
    a.scene=[a.scene,d.scene].filter(s=>s&&s.trim()).join('\n\n');if(!a.line)a.line=d.line;if(!a.w)a.w=d.w;a.ph=(a.ph||[]).concat(d.ph||[]);a.deco=(a.deco||[]).concat(d.deco||[]).slice(0,MAXD);if(!a.ph.length)delete a.ph;if(!a.deco.length)delete a.deco});x.diary=o}
  ((x.money&&x.money.ex)||[]).forEach(e=>{if(e.date)e.date=mk(e.date)});
  (x.book||[]).forEach(b=>{if(b.date)b.date=key(addD(dOf(b.date),dl));if(b.date2)b.date2=key(addD(dOf(b.date2),dl))})}
const basic=t=>BASIC.filter(x=>!(isKR(t)&&(x==='여권'||x==='멀티 어댑터')));
function rPack(bag){bag=bag===1;const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const pk=t.pack=t.pack||[];
  /* 처음 들어오면 기본 짐이 미리 들어 있어요(국내 여행은 여권·어댑터 빼고). 다 지워도 다시 넣지 않아요 */
  if(!pk.length&&!t.packInit){basic(t).forEach(x=>pk.push({id:uid(),t:T(x),ok:false}));t.packInit=1;save()}
  const ok=pk.filter(x=>x.ok).length;
  const prev=TV().trips.filter(x=>x.id!==t.id&&(x.pack||[]).length).sort((a,b)=>(b.start||'').localeCompare(a.start||''))[0];
  return (bag?bk(T('수첩'),{v:'home'})+'<h2 class="tvh">'+T('나의 캐리어')+'</h2><div class="tvchips">'+bagTrips().map(x=>'<button type="button" class="'+(x.id===t.id?'on':'')+'" data-go=\''+esc(JSON.stringify(V.ps==='shop'?{v:'bag',id:x.id,ps:'shop'}:{v:'bag',id:x.id}))+'\'>'+esc(x.title||T('나의 여행'))+' <small>'+esc((x.start||'').slice(5).replace('-','/'))+'</small></button>').join('')+'</div>':stepTop(t,4)+'<h2 class="tvh">'+T('짐 챙겼어요?')+'</h2>')+packTabs(t)
    +(V.ps==='shop'?rShop(t):'<div class="tvbar"><i style="width:'+(pk.length?ok/pk.length*100:0)+'%"></i></div><p class="tvsub l">'+T('{a} / {b} 준비 완료',{a:ok,b:pk.length})+'</p>'
    +pk.map(x=>'<div class="tvck"><button type="button" class="ck'+(x.ok?' on':'')+'" data-ck="'+x.id+'" aria-pressed="'+!!x.ok+'" aria-label="'+esc(x.t)+'"></button><span class="'+(x.ok?'done':'')+'">'+esc(x.t)+'</span><button type="button" class="x" data-rm="'+x.id+'" aria-label="'+T('빼기')+'">✕</button></div>').join('')
    +'<div class="tvadd"><input id="tvpi" maxlength="40" placeholder="'+T('챙길 것')+'"><button type="button" class="tvok" id="tvpa">'+T('더하기')+'</button></div>'
    +'<div class="tvrow">'+(pk.length?'':'<button type="button" class="tvcn" id="tvpb">'+T('기본 목록 넣기')+'</button>')+(prev?'<button type="button" class="tvcn" id="tvpp">'+T('이전 목록 불러오기')+'</button>':'')+'</div>')/* 「여행 시작 →」은 뺐어요(2026-12-26 지희) */}
/* ---------- 살 것(2026-12-26 지희): 짐 싸기 안 탭 「챙길 것 / 살 것」. t.shop=[{id,t,where?,url?,amt?,cur?,who?,ok?,exId?}] ---------- */
const PINI='<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
function packTabs(t){const n=(t.shop||[]).length;return '<div class="tvbtab tvpst"><button type="button" data-ps="pack" class="'+(V.ps!=='shop'?'on':'')+'">'+T('챙길 것')+'</button><button type="button" data-ps="shop" class="'+(V.ps==='shop'?'on':'')+'">'+T('살 것')+(n?' · '+n:'')+'</button></div>'}
const sQty=x=>Math.max(1,Math.round(+x.qty||1)),sTot=x=>(+x.amt||0)*sQty(x);
const shopKrw=(t,x)=>x.amt>0?calcKrw(t,{amt:sTot(x),cur:x.cur||'KRW',date:defDay(t)==='pre'?preK(t):defDay(t),pay:'cash'}).krw:null;
const amtTxt=(a,c)=>c==='KRW'?won(a):(+a).toLocaleString('ko-KR')+curN(c);
function rShop(t){const L=t.shop=t.shop||[],tc=tripCur(t),est=L.reduce((a,x)=>a+(shopKrw(t,x)||0),0),loc=L.filter(x=>x.amt>0&&(x.cur||tc)===tc).reduce((a,x)=>a+sTot(x),0),bought=L.filter(x=>x.ok).length,nf=V.sf||{};
  let s='<div class="tvshs"><span><small>'+T('살 것 {n}개 · {b}개 샀어요',{n:L.length,b:bought})+'</small><b>'+T('예상 약 {a}',{a:won(est)})+'</b></span>'+(tc!=='KRW'&&loc?'<span class="r">'+esc(amtTxt(loc,tc))+'<br>'+T('내 환율로 계산')+'</span>':'')+'</div>';
  if(!L.length)s+='<p class="tvnote">'+T('여행 가서 살 것이나 선물을 적어 두세요. 샀다고 체크하면 가계부에 바로 적을 수 있어요.')+'</p>';
  s+=L.map(x=>{const k=shopKrw(t,x),c=x.cur||tc,pay=V.pay&&V.pay.id===x.id;return '<div class="tvsh'+(x.ok?' ok':'')+'"><button type="button" class="ck'+(x.ok?' on':'')+'" data-sck="'+x.id+'" aria-pressed="'+!!x.ok+'" aria-label="'+esc(x.t)+'"></button>'+(x.ph?'<button type="button" class="tvshph" data-sph="'+esc(x.ph)+'" aria-label="'+T('사진 크게 보기')+'"><img alt="" data-tph="'+esc(x.ph)+'"></button>':'')+'<span class="t"><b>'+esc(x.t)+(x.who?'<i class="who">'+esc(x.who)+'</i>':'')+'</b>'
    +((x.where||x.url||x.ok)?'<small>'+(x.ok?T('샀어요')+(x.exId?' · '+T('가계부에 적음'):'')+(x.where?' · ':''):'')+esc(x.where||'')+(x.url&&/^https:\/\//.test(x.url)?' <a class="pin" href="'+esc(x.url)+'" target="_blank" rel="noopener">'+PINI+T('지도')+'</a>':'')+'</small>':'')+'</span>'
    +(x.amt>0?'<em>'+(sQty(x)>1?'<small class="u">'+T('{n}개 × {a}',{n:sQty(x),a:esc(amtTxt(x.amt,c))})+'</small>':'')+esc(amtTxt(sTot(x),c))+(c!=='KRW'&&k!=null?'<small>'+(x.ok&&x.exId?'':T('약')+' ')+won(k)+'</small>':'')+'</em>':(sQty(x)>1?'<em><small class="u">'+T('{n}개',{n:sQty(x)})+'</small></em>':''))+'<span class="bt"><button type="button" class="ed" data-sed="'+x.id+'" aria-label="'+T('고치기')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4"/></svg></button><button type="button" class="x" data-srm="'+x.id+'" aria-label="'+T('빼기')+'">✕</button></span></div>'+(pay?payBox(t,x):'')}).join('');
  if(!V.sfo)s+='<button type="button" class="tvshplus" id="tvsopen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>'+T('더하기')+'</span></button>';
  else{const ed=nf.id;s+='<div class="tvshadd"><input id="tvsn" maxlength="40" placeholder="'+T('살 것 (예: 쌀국수 라면)')+'" value="'+esc(nf.t||'')+'">'
    +'<div class="r tvshpr">'+(nf.ph?'<span class="tvshph"><img alt="" data-tph="'+esc(nf.ph)+'"></span><button type="button" class="tvcn" id="tvsphx">'+T('사진 빼기')+'</button>':'')+'<button type="button" class="tvcn" id="tvsphp">'+(nf.ph?T('사진 바꾸기'):'+ '+T('사진'))+'</button><small>'+(nf.ph?'':T('어떻게 생겼는지 사진으로 남겨 둬요'))+'</small></div>'
    +'<div class="r"><span class="lab">'+T('개수')+'</span><span class="qty"><button type="button" id="tvsq-" aria-label="'+T('하나 빼기')+'">−</button><input id="tvsq" type="number" inputmode="numeric" min="1" step="1" value="'+esc(nf.qty||1)+'" aria-label="'+T('개수')+'"><button type="button" id="tvsq+" aria-label="'+T('하나 더')+'">+</button></span></div>'
    +'<div class="r"><span class="lab">'+T('1개 가격')+'</span><span class="amt"><input id="tvsa" type="number" inputmode="decimal" min="0" step="any" placeholder="0" value="'+esc(nf.amt||'')+'"><select id="tvsc" aria-label="'+T('통화')+'">'+CUR.map(c=>'<option value="'+c+'"'+(c===(nf.cur||tc)?' selected':'')+'>'+esc(curN(c))+'</option>').join('')+'</select></span></div>'
    +'<p class="tvshsum" id="tvss"></p>'
    +'<div class="r"><input id="tvsw" maxlength="40" placeholder="'+T('구입처')+'" value="'+esc(nf.where||'')+'"><button type="button" class="tvpmap'+(nf.map||nf.url?' on':'')+'" id="tvsm" aria-label="'+T('지도 링크 추가')+'"><i>'+PIN+'</i></button></div>'
    +'<input id="tvsu" type="url" inputmode="url" maxlength="400" placeholder="'+T('지도 링크')+' https://" value="'+esc(nf.url||'')+'"'+(nf.map||nf.url?'':' hidden')+'>'
    +'<div class="r"><input id="tvsp" maxlength="20" placeholder="'+T('누구 거 · 선택')+'" value="'+esc(nf.who||'')+'"></div>'
    +'<div class="tvrow"><button type="button" class="tvcn" id="tvsx">'+T('그만두기')+'</button><button type="button" class="tvok" id="tvsadd">'+(ed?T('저장'):T('더하기'))+'</button></div></div>'}
  return s}
function payBox(t,x){const c=V.pay.cur||x.cur||tripCur(t),a=V.pay.amt!=null?V.pay.amt:(x.amt>0?sTot(x):'');return '<div class="tvpay"><b>'+T('샀어요! 실제로 얼마였어요?')+'</b><div class="tvbqa"><input id="tvya" type="number" inputmode="decimal" min="0" step="any" value="'+esc(a)+'" aria-label="'+T('실제 가격')+'"><select id="tvyc" aria-label="'+T('통화')+'">'+CUR.map(k=>'<option value="'+k+'"'+(k===c?' selected':'')+'>'+esc(curN(k))+'</option>').join('')+'</select></div><p class="tvbqk" id="tvyk"></p><div class="tvrow"><button type="button" class="tvcn" id="tvylater">'+T('나중에')+'</button><button type="button" class="tvok" id="tvyok">'+T('가계부에 적기')+'</button></div></div>'}
function rPlan(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const ds=days(t);dayI=Math.max(0,Math.min(ds.length-1,dayI));const k=ds[dayI],L=(t.plan&&t.plan[k])||[];const d=dOf(k);
  let s=stepTop(t,2)+'<div class="tvn"><button type="button" id="tvdp"'+(dayI?'':' disabled')+'>'+T('이전')+'</button><b>'+fmtD(k)+' ('+esc(wday(d))+')<small>'+T('{a}일차 / {b}일',{a:dayI+1,b:ds.length})+'</small></b><button type="button" id="tvdn"'+(dayI<ds.length-1?'':' disabled')+'>'+T('다음')+'</button></div>';
  s+=L.map((x,i)=>edit&&edit.id===x.id?planForm(x,i,L.length):'<div class="tvplw"><button type="button" class="tvr tvpl'+(x.ok?' ok':'')+'" data-pe="'+x.id+'"><span><b>'+esc(x.time||'')+'</b> '+esc(x.t)+(x.memo?'<small class="tvplm">'+esc(x.memo)+'</small>':'')+'</span><em>'+T(kindN(x.kind))+'</em></button>'+(x.url&&/^https:\/\//.test(x.url)?'<a class="tvpin" href="'+esc(x.url)+'" target="_blank" rel="noopener" aria-label="'+T('지도 열기')+'">'+PIN+'</a>':'')+'</div>').join('');
  if(edit&&edit.id==='new')s+=planForm({id:'new',time:'',t:'',kind:'see',url:''},L.length,L.length+1);
  if(!L.length&&!(edit&&edit.id==='new'))s+='<p class="tvnote">'+T('이 날 갈 곳을 적어요.')+'</p>';
  /* 2026-12-26 지희: 「다음: 짐 챙기기」 빼고 「+ 일정 추가」 가운데 */
  if(!(edit&&edit.id==='new'))s+='<div class="tvpladd"><button type="button" class="tvcn" id="tvpn">+ '+T('일정 추가')+'</button></div>';
  return s}
function planForm(x,i,n){const mu=!!x.url||edit.map;return '<div class="tvform tvplf"><div class="tvf2"><label class="tvf s"><span>'+T('시간')+'</span><input id="tvpt" type="time" value="'+esc(x.time||'')+'"></label><label class="tvf"><span>'+T('일정')+'</span><input id="tvpx" maxlength="60" value="'+esc(x.t||'')+'" placeholder="'+T('도톤보리 산책')+'"></label></div>'
  +'<label class="tvf"><span>'+T('메모')+'</span><input id="tvpme" maxlength="80" value="'+esc(x.memo||'')+'" placeholder="'+T('예약 번호, 가는 길 등')+'"></label>'
  +'<div class="tvkinds">'+KINDS.map(([k,nm])=>'<button type="button" data-kind="'+k+'" class="'+((x.kind||'etc')===k?'on':'')+'">'+T(nm)+'</button>').join('')+'</div>'
  +'<button type="button" class="tvpmap'+(mu?' on':'')+'" id="tvpmap" aria-expanded="'+mu+'"><i>'+PIN+'</i>'+T('지도 링크 추가')+'</button>'
  +'<label class="tvf tvpurl"'+(mu?'':' hidden')+'><span>'+T('지도 링크')+'</span><input id="tvpu" type="url" inputmode="url" maxlength="400" value="'+esc(x.url||'')+'" placeholder="https://"></label>'
  +(x.id!=='new'?'<label class="tvchk"><input type="checkbox" id="tvpok"'+(x.ok?' checked':'')+'> '+T('다녀왔어요')+'</label>':'')
  +'<div class="tvrow">'+(x.id!=='new'?'<button type="button" class="tvdel" id="tvpd">'+T('지우기')+'</button>'+(i>0?'<button type="button" class="tvcn" id="tvpup" aria-label="'+T('위로')+'">↑</button>':'')+(i<n-1?'<button type="button" class="tvcn" id="tvpdn" aria-label="'+T('아래로')+'">↓</button>':''):'')+(x.url&&/^https:\/\//.test(x.url)?'<a class="tvcn" href="'+esc(x.url)+'" target="_blank" rel="noopener">'+T('지도 열기')+'</a>':'')+'<span></span><button type="button" class="tvcn" id="tvpc">'+T('취소')+'</button><button type="button" class="tvok" id="tvps">'+T('저장')+'</button></div></div>'}
/* 여권(6단계): 표지 + 여행마다 한 쪽(도장 · 대표 사진 · 요약 · 가장 기억에 남는 순간). 「여행 끝!」 → 새 쪽에 도장 쾅 */
/* 여권 표지 꾸미기(2026-12-20 지희): 표지 위에 사진·스티커. 캐리어·일기와 같은 꾸미기 판을 써요. 저장은 R.travel.passport.deco(새 칸) */
/* 표지 7종(2026-12-20 동생, 방마다 하나 · travel/pp/cover-0N.webp 340×476). 예전 선 그림 표지 5종(passport1~5)은 안 써요:
   저장된 값은 그대로 두고, 새 표지를 고르기 전까지는 지금 방에 맞는 표지로 보여요.
   PASSPORT 와 이름은 그림이 아니라 글자 층(항상 보임). 스티커는 가운데(위 20% · 아래 18% · 양옆 8% 비움)에만 */
const PASSO={W:340,H:476,area:[27,95,286,295]},MAXCV=8,MAXPP=3;
const PCOV=[['pp-cover-01','흑백방','bw'],['pp-cover-02','포근한 고양이방','cat'],['pp-cover-03','세이지방','sage'],['pp-cover-04','하늘색 곰돌이방','bear'],['pp-cover-05','따뜻한 방','warm'],['pp-cover-06','고양이 카페','cafe'],['pp-cover-07','공주방','eu']];
const pcovId=p=>{const d=p&&p.design;if(PCOV.some(c=>c[0]===d))return d;let lk='';try{lk=(typeof R!=='undefined'&&R&&R.look)||''}catch(e){}return (PCOV.find(c=>c[2]===lk)||PCOV[2])[0]};
const pcovFace=(id,nick)=>'<img class="tvpci" alt="" draggable="false" src="travel/pp/'+id.slice(3)+'.webp?v=1"><b class="tvpcw" aria-hidden="true">PASSPORT</b><b class="tvpcn">'+esc(nick||T('여행자'))+'</b>';
const passCov=(p,cls)=>{const id=pcovId(p);return '<span class="tvpcov '+id+' '+(cls||'')+'" data-cov="'+id+'">'+pcovFace(id,p&&p.nick)+'<span class="tvlay">'+((p&&Array.isArray(p.deco))?p.deco:[]).map(it=>itemHtml(it,PASSO)).join('')+'</span></span>'};
function passDeco(p){const L=Array.isArray(p.deco)?p.deco:[];return '<h3 class="tvh3">'+T('표지에 사진·스티커 붙이기')+' <small>'+L.length+' / '+MAXCV+'</small></h3>'
  +boardHtml(PASSO,'<span class="tvpbg '+pcovId(p)+'">'+pcovFace(pcovId(p),p.nick)+'</span>',L,'pass '+pcovId(p))+'<div id="tvtool"></div>'
  +'<div class="tvrow"><button type="button" class="tvcn" id="tvaddph">+ '+T('사진')+'</button><button type="button" class="tvcn" id="tvpalt">'+(V.pal?T('스티커 닫기'):'+ '+T('스티커'))+'</button></div>'+(V.pal?'<div class="tvpwrap">'+palette()+'</div>':'')}
function rPass(){const tv=TV(),p=tv.passport,st=stamps(),cs=new Set(st.map(x=>x.city)),ct=new Set(st.map(x=>x.country).filter(Boolean));
  const L=tv.trips.filter(x=>x.done).sort((a,b)=>(a.end||a.start).localeCompare(b.end||b.start));let pi=L.findIndex(x=>x.id===V.id);if(pi<0)pi=L.length-1;const t=L[pi];if(t)V.id=t.id;
  let s=(V.fin?'<div class="tvfinb"><b>✈ '+T('여권에 새 쪽이 생겼어요!')+'</b><small>'+T('여행 끝! 수고했어요')+'</small></div>':'')
    +'<div class="tvpasshd">'+passCov(p)+'<div><b>'+esc(p.nick||T('여행자'))+'</b><small>'+T('{b}개국 · {c}개 도시 · 도장 {n}개',{b:ct.size,c:cs.size,n:st.length})+'</small>'
    +(edit==='pass'?'':'<button type="button" class="tvcn" id="tvpe2">'+T('여권 꾸미기')+'</button>')+'</div></div>'
    +(edit==='pass'?'<div class="tvform"><label class="tvf"><span>'+T('여권 이름')+'</span><input id="tvnk" maxlength="16" value="'+esc(p.nick||'')+'" placeholder="'+T('여행자')+'"></label><div class="tvcov tvpcl">'+PCOV.map(c=>'<button type="button" data-pp="'+c[0]+'" aria-label="'+esc(T(c[1]))+'" class="'+(pcovId(p)===c[0]?'on':'')+'"><span class="tvpcov '+c[0]+'">'+pcovFace(c[0],p.nick)+'</span></button>').join('')+'</div>'+passDeco(p)+'<div class="tvrow"><span></span><button type="button" class="tvok" id="tvpsv">'+T('저장')+'</button></div></div>':'');
  if(!t)return s+'<p class="tvnote">'+T('여행을 마치면 여권에 그 여행의 쪽이 생기고 도시마다 도장이 찍혀요.')+'</p>';
  const ms=st.filter(x=>x.trip===t.id),vn=visitedN(t),dn=diaryN(t),tot=total(t);
  s+='<div class="tvn"><button type="button"'+(pi?' data-pg="'+esc(L[pi-1].id)+'"':' disabled')+'>‹ '+T('이전')+'</button><b>'+T('{a} / {b}쪽',{a:pi+1,b:L.length})+'</b><button type="button"'+(pi<L.length-1?' data-pg="'+esc(L[pi+1].id)+'"':' disabled')+'>'+T('다음')+' ›</button></div>'
    +'<div class="tvppg'+(V.fin?' fin':'')+'"><small>PASSPORT'+(t.country?' · '+esc(t.country):'')+'</small><span class="r">'+esc(range(t))+' · '+nights(t)+'</span>'
    +'<b>'+esc(t.title||T('나의 여행'))+'</b><div class="tvppr">'+(t.cph?'<div class="tvpol"><img alt="" data-tph="'+esc(t.cph)+'"></div>':'')
    +'<div class="tvst">'+ms.map((x,i)=>'<div style="--d:'+(i*.35)+'s">'+svg(x.design,{country:(x.country||'').toUpperCase(),city:x.city.toUpperCase(),date:x.date},'tvsv')+'</div>').join('')+'</div></div>'
    +ln(T('다녀온 곳'),T('{n}곳',{n:vn}))+ln(T('일기 쓴 날'),T('{n}일',{n:dn}))+(tot?ln(T('쓴 돈'),won(tot)):'')+(t.people?ln(T('함께'),esc(t.people)):'')
    +'<label class="tvf tvone"><span>'+T('가장 기억에 남는 순간')+'</span><input id="tvbest" maxlength="30" value="'+esc(t.best||'')+'" placeholder="'+esc(lastLine(t)||T('강가의 저녁 산책'))+'"></label></div>'
    +'<div class="tvrow">'+'<button type="button" class="tvcn" data-go=\''+esc(JSON.stringify({v:'diary',id:t.id,d:0}))+'\'>'+T('여행 일기 보기')+'</button><span></span></div>'+shareBox(t);
  return s}
const lastLine=t=>{const d=t.diary||{},k=Object.keys(d).sort().reverse().find(k=>d[k]&&d[k].line);return k?d[k].line:''};
/* ---------- 먹은 것(6단계): 식비로 적은 건 이름·가격이 저절로, 사진(800px)과 별점만 더해요 ---------- */
function foods(t){const ex=((t.money&&t.money.ex)||[]).filter(e=>e.cat==='food'),F=t.food||[],o=[];
  ex.forEach(e=>{const f=F.find(x=>x.ex===e.id)||{};if(f.hide)return;o.push({key:'x:'+e.id,ex:e,f,name:f.name||e.memo||T('식비'),date:e.date||t.start})});
  F.filter(f=>!f.ex||!ex.some(e=>e.id===f.ex)).forEach(f=>{if(!f.hide)o.push({key:f.id,f,name:f.name||T('먹은 것'),date:f.date||t.start})});
  return o.sort((a,b)=>(a.date||'').localeCompare(b.date||''))}
const foodN=t=>foods(t).length;
const stars=n=>'★'.repeat(n||0)+'<i>'+'★'.repeat(3-(n||0))+'</i>';
function rFood(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const L=foods(t),place=cities(t)[0]||t.country||t.title||'';
  const card=x=>edit&&edit.key===x.key?foodForm(t,x):'<button type="button" class="tvfd" data-fd="'+esc(x.key)+'">'+(x.f.ph?'<img alt="" data-tph="'+esc(x.f.ph)+'">':'<span class="np">'+T('사진')+' ＋</span>')+'<b>'+esc(x.name)+'</b><small>'+(x.f.st?'<span class="st">'+stars(x.f.st)+'</span> · ':'')+(x.ex?esc(x.ex.cur&&x.ex.cur!=='KRW'?fmtAmt(x.ex.amt,x.ex.cur):won(x.ex.krw)):esc(md(x.date)))+'</small></button>';
  return '<h2 class="tvh">'+T('{p}에서 먹은 것',{p:esc(place)})+' <small>'+T('{n}개',{n:L.length})+'</small></h2>'
    +(edit&&!edit.key?foodForm(t,{key:'',f:{date:days(t)[V.d!=null?V.d:todayI(t)]},name:''}):'')
    +'<div class="tvfds">'+L.filter(x=>!(edit&&edit.key===x.key)).map(card).join('')+(edit?'':'<button type="button" class="tvfd add" id="tvfdn">＋<b>'+T('먹은 것 더하기')+'</b><small>'+T('식비는 저절로')+'</small></button>')+'</div>'
    +(edit&&edit.key?foodForm(t,L.find(x=>x.key===edit.key)||{key:edit.key,f:{},name:''}):'')
    +'<p class="tvnote">'+T('가계부에 식비로 적은 건 여기 저절로 들어와요. 사진과 별점만 붙이면 돼요.')+'</p>'}
function foodForm(t,x){const f=edit.d;return '<div class="tvform tvfdf">'+(f.ph?'<div class="tvbest"><img alt="" data-tph="'+esc(f.ph)+'"></div>':'')
  +'<div class="tvrow"><button type="button" class="tvcn" id="tvfdp">'+(f.ph?T('사진 바꾸기'):'+ '+T('사진'))+'</button>'+(f.ph?'<button type="button" class="tvcn" id="tvfdpx">'+T('사진 빼기')+'</button>':'')+'</div>'
  +'<label class="tvf"><span>'+T('무엇을 먹었나요?')+'</span><input id="tvfdm" maxlength="30" value="'+esc(f.name!=null?f.name:x.name||'')+'" placeholder="'+T('돈코츠 라멘')+'"></label>'
  +'<div class="tvf"><span>'+T('별점')+'</span><div class="tvkinds tvstar">'+[1,2,3].map(n=>'<button type="button" data-st="'+n+'" class="'+((f.st||0)>=n?'on':'')+'" aria-label="'+n+'">★</button>').join('')+'</div></div>'
  +'<div class="tvrow">'+(edit.key?'<button type="button" class="tvdel" id="tvfdx">'+T('지우기')+'</button>':'')+'<span></span><button type="button" class="tvcn" id="tvfdc">'+T('취소')+'</button><button type="button" class="tvok" id="tvfds">'+T('저장')+'</button></div></div>'}
function bindFood(){if(V.v!=='food')return;const t=trip(V.id),b=B();if(!t)return;if(!Array.isArray(t.food))t.food=[];
  b.querySelectorAll('[data-fd]').forEach(x=>x.onclick=()=>{const it=foods(t).find(y=>y.key===x.dataset.fd);if(!it)return;edit={key:it.key,d:Object.assign({},it.f,{name:it.f.name||it.name,_ph0:it.f.ph})};render()});
  if($('tvfdn'))$('tvfdn').onclick=()=>{edit={key:'',d:{st:0}};render();const i=$('tvfdm');if(i)i.focus()};
  if(!$('tvfds'))return;const f=edit.d,up=()=>{f.name=$('tvfdm').value};
  b.querySelectorAll('[data-st]').forEach(x=>x.onclick=()=>{up();const n=+x.dataset.st;f.st=f.st===n?0:n;render()});
  $('tvfdp').onclick=()=>{up();pick(async fl=>{try{const id=await addTvPh(fl,800);if(f.ph&&f.ph!==f._ph0)delTvPh(f.ph);f.ph=id;render()}catch(e){toast(T('사진을 못 읽었어요'))}})};
  if($('tvfdpx'))$('tvfdpx').onclick=()=>{up();if(f.ph&&f.ph!==f._ph0)delTvPh(f.ph);f.ph='';render()};
  const close=()=>{if(f.ph&&f.ph!==f._ph0)delTvPh(f.ph);edit=null;if(V.bk){go({v:'diary',id:t.id,d:V.d});return}render()};
  $('tvfdc').onclick=close;
  $('tvfds').onclick=()=>{up();const nm=f.name.trim();if(!edit.key&&!nm){toast(T('무엇을 먹었는지 적어 주세요'));$('tvfdm').focus();return}
    const isX=/^x:/.test(edit.key),exId=isX?edit.key.slice(2):'';let o=isX?t.food.find(y=>y.ex===exId):t.food.find(y=>y.id===edit.key);
    if(!o){o={id:'f'+uid()};if(isX)o.ex=exId;else o.date=f.date||days(t)[V.d!=null?V.d:todayI(t)];t.food.push(o)}
    const old=o.ph;o.name=nm;if(!o.name)delete o.name;if(f.st)o.st=f.st;else delete o.st;if(f.ph)o.ph=f.ph;else delete o.ph;save();if(old&&old!==o.ph)dropPh(t,old);edit=null;if(V.bk){go({v:'diary',id:t.id,d:V.d});return}render()};
  if($('tvfdx'))$('tvfdx').onclick=e=>arm(e.currentTarget,()=>{const isX=/^x:/.test(edit.key),exId=isX?edit.key.slice(2):'';let o=isX?t.food.find(y=>y.ex===exId):t.food.find(y=>y.id===edit.key);
    if(f.ph&&f.ph!==f._ph0)delTvPh(f.ph);const old=o&&o.ph;if(isX){if(!o){o={id:'f'+uid(),ex:exId};t.food.push(o)}o.hide=1;delete o.ph}else t.food=t.food.filter(y=>y!==o);save();if(old)dropPh(t,old);edit=null;render()},T('한 번 더 누르면 지워요'))}
/* ---------- 공유하기(6단계): 여행 안내문 / 여행 결산 → 이미지(카톡) 또는 PDF(프린트). 일기·사진·먹은 것은 넣지 않아요 ---------- */
/* ---------- PDF 가져오기(2026-12-26 지희): 앱에서 내보낸 PDF 속 데이터를 이 여행에 더해요(있던 건 그대로, 같은 건 한 번만) ---------- */
const sig=o=>JSON.stringify(o,Object.keys(o).filter(k=>!['id','o','ok','src','ph','phd','exId'].includes(k)).sort());
/* 살 것 사진: 보내기 전에 불러 두고(PHC), PDF엔 600px로 줄여 넣어요 */
async function shopPhotos(t){await Promise.all((t.shop||[]).filter(x=>x.ph).map(x=>getTvPh(x.ph).catch(()=>null)))}
function smallPh(u){try{if(!u)return null;const im=PHI[u];if(!im)return u.length<160000?u:null;const k=Math.min(1,600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.78)}catch(e){return null}}
const PHI={};
function pageData(t,w){const hd={title:t.title||'',country:t.country||'',cities:t.cities||'',start:t.start||'',end:t.end||'',people:t.people||''},cl=x=>JSON.parse(JSON.stringify(x));
  const o={app:'ctw-travel',v:1,kind:w,trip:hd};
  if(w==='book')o.book=cl(bookList(t)).map(x=>{delete x.o;return x});
  if(w==='plan'){o.plan={};Object.keys(t.plan||{}).forEach(k=>{const L=(t.plan[k]||[]).map(x=>{const y=cl(x);delete y.ok;return y});if(L.length)o.plan[k]=L})}
  if(w==='pack'){o.pack=(t.pack||[]).map(x=>({t:x.t}));o.shop=(t.shop||[]).map(x=>{const y=cl(x);delete y.ok;delete y.exId;delete y.ph;const u=x.ph&&smallPh(PHC[x.ph]);if(u)y.phd=u;return y})}
  if(w==='money'){const m=M(t);o.money={ex:cl(m.ex),xr:cl(m.xr||[])};if(m.budget)o.money.budget=m.budget}
  return o}
async function readPdfData(f){const buf=new Uint8Array(await f.arrayBuffer());let s='';for(let i=0;i<buf.length;i+=65536)s+=String.fromCharCode.apply(null,buf.subarray(i,i+65536));
  const m=s.match(/CTWDATA1:([A-Za-z0-9+\/=]+)/);if(!m)return null;try{const b=atob(m[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const d=JSON.parse(new TextDecoder().decode(u));return d&&d.app==='ctw-travel'?d:null}catch(e){return null}}
const shiftD=(k,n)=>k&&n?key(addD(dOf(k),n)):k;
function importPlan(t,d){const n=d.trip&&d.trip.start&&t.start?Math.round((dOf(t.start)-dOf(d.trip.start))/864e5):0,r={add:0,same:0};
  if(d.kind==='book'){t.book=t.book||[];const have=new Set(t.book.map(sig));(d.book||[]).forEach(x=>{const y=Object.assign({},x,{id:uid()});['date','date2'].forEach(k=>{if(y[k])y[k]=shiftD(y[k],n)});const s2=sig(y);if(have.has(s2)){r.same++;return}have.add(s2);y.o=t.book.length;t.book.push(y);r.add++})}
  if(d.kind==='plan'){t.plan=t.plan&&typeof t.plan==='object'?t.plan:{};Object.keys(d.plan||{}).forEach(k=>{const k2=shiftD(k,n),L=t.plan[k2]=t.plan[k2]||[],have=new Set(L.map(sig));(d.plan[k]||[]).forEach(x=>{const y=Object.assign({},x,{id:uid()});const s2=sig(y);if(have.has(s2)){r.same++;return}have.add(s2);L.push(y);r.add++});L.sort((a,c)=>(a.time||'99').localeCompare(c.time||'99'))})}
  if(d.kind==='pack'){t.pack=t.pack||[];const have=new Set(t.pack.map(x=>x.t));(d.pack||[]).forEach(x=>{if(!x.t)return;if(have.has(x.t)){r.same++;return}have.add(x.t);t.pack.push({id:uid(),t:x.t,ok:false});r.add++})}
  if(d.kind==='pack'&&Array.isArray(d.shop)){t.shop=t.shop||[];const hs=new Set(t.shop.map(sig));d.shop.forEach(x=>{if(!x.t)return;const y=Object.assign({},x,{id:uid()});delete y.ph;const s2=sig(y);if(hs.has(s2)){r.same++;return}hs.add(s2);if(typeof y.phd==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(y.phd)){const id='p'+uid();PHC[id]=y.phd;idbSet('tv_'+id,y.phd).catch(()=>{});y.ph=id}delete y.phd;t.shop.push(y);r.add++})}
  if(d.kind==='money'){const m=M(t),src=d.money||{},xm={};if(!Array.isArray(m.xr))m.xr=[];const hx=new Map(m.xr.map(x=>[sig(x),x.id]));
    (src.xr||[]).forEach(x=>{const y=Object.assign({},x);if(y.date)y.date=shiftD(y.date,n);const s2=sig(y);if(hx.has(s2)){xm[x.id]=hx.get(s2);return}y.id='x'+uid();xm[x.id]=y.id;hx.set(s2,y.id);m.xr.push(y)});
    const have=new Set(m.ex.map(sig));(src.ex||[]).forEach(x=>{const y=Object.assign({},x,{id:uid()});if(y.date)y.date=shiftD(y.date,n);if(y.src&&y.src.indexOf('xr:')===0)y.src=xm[y.src.slice(3)]?'xr:'+xm[y.src.slice(3)]:'manual';const s2=sig(y);if(have.has(s2)){r.same++;return}have.add(s2);m.ex.push(y);r.add++});
    if(src.budget&&!m.budget)m.budget=src.budget}
  return r}
function askImport(t,d){const KN={book:'예약',plan:'일정',pack:'짐',money:'가계부'},n=d.kind==='book'?(d.book||[]).length:d.kind==='plan'?Object.values(d.plan||{}).reduce((a,x)=>a+x.length,0):d.kind==='pack'?(d.pack||[]).length:((d.money||{}).ex||[]).length;
  const o=document.createElement('div');o.className='tvdlg';o.innerHTML='<div class="tvdlgb" role="dialog" aria-modal="true"><b>'+T('{k} {n}개를 이 여행에 넣을까요?',{k:T(KN[d.kind]||''),n})+'</b><p>'+T('「{t}」에서 보낸 PDF예요. 있던 기록은 그대로 두고, 같은 건 한 번만 넣어요.',{t:esc((d.trip&&d.trip.title)||T('나의 여행'))})+'</p><div class="tvrow"><button type="button" class="tvcn" data-x>'+T('그만두기')+'</button><button type="button" class="tvok" data-ok>'+T('넣기')+'</button></div></div>';
  const close=()=>o.remove();o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-x]'))close();else if(e.target.closest('[data-ok]')){close();const r=importPlan(t,d);save();V.sh=null;const to={book:'book',plan:'plan',pack:'pack',money:'money'}[d.kind];if(to&&V.v!==to)go({v:to,id:t.id});else render();toast(r.add?T('{n}개를 넣었어요',{n:r.add})+(r.same?' · '+T('같은 건 {n}개 건너뜀',{n:r.same}):''):T('새로 넣을 게 없어요'))}});(document.getElementById('svTV')||document.body).appendChild(o);o.querySelector('[data-ok]').focus()}
function shTop(){if(!V.sh||V.sh!==V.id||!SHV[V.v]||V.shw!==V.v)return '';return '<div class="tvshare tvshare1"><b>'+T('{x} 보내기 · 가져오기',{x:T(SHV[V.v])})+'</b><div class="tvrow2"><button type="button" class="pri" data-shh="img">'+T('이미지')+'<small>'+T('카톡으로 보기')+'</small></button><button type="button" data-shh="pdf">PDF<small>'+T('카톡 보내기 · 프린트')+'</small></button></div><b class="tvimh">'+T('받은 PDF 가져오기')+'</b><label class="tvimp"><input type="file" id="tvimf" accept=".pdf,application/pdf" hidden>'+T('PDF 고르기')+'<small>'+T('앱에서 내보낸 PDF만 돼요')+'</small></label><button type="button" class="tvcn" id="tvshx">'+T('닫기')+'</button></div>'}
function shareBox(t){if(V.sh!==t.id)return '<button type="button" class="tvr tvshr" data-sh1="'+esc(t.id)+'"><span>'+T('공유하기')+'</span><em>'+T('여행 안내문 · 여행 결산')+'</em><i>›</i></button>';
  const w=V.shw||(t.done?'sum':'guide');
  return '<div class="tvshare"><b>'+T('무엇을 보낼까요?')+'</b><div class="tvrow2"><button type="button" data-shw="guide" class="'+(w==='guide'?'on':'')+'">'+T('여행 안내문')+'<small>'+T('갈 곳 · 예약 · 짐')+'</small></button><button type="button" data-shw="sum" class="'+(w==='sum'?'on':'')+'">'+T('여행 결산')+'<small>'+T('도장 · 쓴 돈 · 정산')+'</small></button></div>'
    +'<b>'+T('어떻게 보낼까요?')+'</b><div class="tvrow2"><button type="button" class="pri" data-shh="img">'+T('이미지')+'<small>'+T('카톡으로 보기')+'</small></button><button type="button" data-shh="pdf">PDF<small>'+T('카톡 보내기 · 프린트')+'</small></button></div>'
    +'<button type="button" class="tvcn" id="tvshx">'+T('닫기')+'</button></div>'}
function bindShare(){const b=B();if(!b)return;
  b.querySelectorAll('[data-sh1]').forEach(x=>x.onclick=()=>{V.sh=x.dataset.sh1;V.shw=null;render();const el=b.querySelector('.tvshare');if(el)el.scrollIntoView({block:'center'})});
  b.querySelectorAll('[data-shw]').forEach(x=>x.onclick=()=>{V.shw=x.dataset.shw;render()});
  if($('tvshx'))$('tvshx').onclick=()=>{V.sh=null;render()};
  if($('tvimf'))$('tvimf').onchange=async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;const t=trip(V.id);if(!t)return;const d=await readPdfData(f);if(!d){toast(T('가져올 수 없는 PDF예요. 세상수집가에서 내보낸 PDF를 골라 주세요'));return}askImport(t,d)};
  b.querySelectorAll('[data-shh]').forEach(x=>x.onclick=async()=>{const t=trip(V.sh);if(!t)return;const w=V.shw||(t.done?'sum':'guide');x.disabled=true;/* 새 공유: 그 페이지만 */
    try{await shopPhotos(t);const pg=await sharePages(t,shK(w)),nm=fname(t.title||T('여행'))+' '+(SHV[w]?T(SHV[w]):w==='sum'?T('여행 결산'):T('여행 안내문'));let files;
      if(x.dataset.shh==='pdf'){const J=await Promise.all(pg.map(c=>jpeg(c)));files=[new File([pdfOf(J,SHV[w]?pageData(t,shK(w)):null)],nm+'.pdf',{type:'application/pdf'})]}
      else files=await Promise.all(pg.map((c,i)=>new Promise(ok=>c.toBlob(bl=>ok(new File([bl],nm+(pg.length>1?' '+(i+1):'')+'.jpg',{type:'image/jpeg'})),'image/jpeg',.92))));
      await shareOut(files,nm)}catch(e){toast(T('만들지 못했어요. 다시 해 주세요'))}x.disabled=false})}
const fname=s=>String(s).replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,40)||'travel';
async function shareOut(files,title){try{if(navigator.canShare&&navigator.share&&navigator.canShare({files})){await navigator.share({files,title});return}}catch(e){if(e&&e.name==='AbortError')return}
  files.forEach(f=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)});toast(T('파일로 저장했어요'))}
/* 내용 → 줄 목록 → A4 비율(1080×1527) 캔버스 여러 장 */
function guideRows(t){const o=[['h1',t.title||T('나의 여행')],['sub',[t.country,cities(t).join(' · ')].filter(Boolean).join(' · ')],['sub',range(t)+' · '+nights(t)+(t.people?' · '+t.people:'')]];
  const bkL=bookList(t);
  if(bkL.length){o.push(['h2',T('예약')]);bkL.forEach(x=>{const k=x.kind||'etc',ic={flight:'✈',stay:'🏨',move:'🚆'}[k]||'•';
    if(k==='stay')o.push(['li',ic+' '+(x.name||T('숙소'))+'  '+[x.date?T('체크인 {d} {t}',{d:md(x.date),t:x.t1||''}).trim():'',x.date2?T('체크아웃 {d} {t}',{d:md(x.date2),t:x.t2||''}).trim():''].filter(Boolean).join(' · ')]);
    else o.push(['li',ic+' '+[x.date?md(x.date):'',x.t1||'',x.from||x.to?(x.from||'?')+' → '+(x.to||'?'):'',x.name||''].filter(Boolean).join('  ')])})}
  const ds=days(t),pl=ds.filter(k=>((t.plan||{})[k]||[]).length);
  if(pl.length){o.push(['h2',T('날짜별 갈 곳')]);ds.forEach((k,i)=>{const L=(t.plan||{})[k]||[];if(!L.length)return;o.push(['h3',T('{a}일차',{a:i+1})+' · '+fmtD(k)+' ('+wday(dOf(k))+')']);L.forEach(x=>o.push(['li',(x.time?x.time+'  ':'')+x.t]))})}
  const pk=t.pack||[];if(pk.length){o.push(['h2',T('짐')]);pk.forEach(x=>o.push(['ck',x.t,!!x.ok]))}
  return o}
/* 한 페이지만(2026-12-26): 머리(제목·여행지·날짜) + 그 페이지 내용. 일기·사진은 안 넣어요 */
function pageRows(t,w){const hd=guideRows(t).slice(0,3);if(w==='money'){const r=sumRows(t),i=r.findIndex(x=>x[0]==='h2');return hd.concat(i<0?[['li',T('아직 적은 돈이 없어요.')]]:r.slice(i))}
  const g=guideRows(t).slice(3),lab={book:T('예약'),plan:T('날짜별 갈 곳'),pack:T('짐')}[w],i=g.findIndex(x=>x[0]==='h2'&&x[1]===lab);
  const sh=w==='pack'&&(t.shop||[]).length?[['h2',T('살 것')]].concat(t.shop.map(x=>[x.ph&&PHC[x.ph]?'lip':'li',(x.ok?'✓ ':'☐ ')+x.t+(x.who?' ('+x.who+')':'')+(x.where?' · '+x.where:'')+(sQty(x)>1?' · '+T('{n}개',{n:sQty(x)}):'')+(x.amt>0?' · '+amtTxt(sTot(x),x.cur||tripCur(t)):''),x.ph])):[];
  if(i<0)return hd.concat(sh.length?sh:[['h2',T(SHV[w]||'')],['li',T('아직 적은 게 없어요.')]]);
  let j=g.findIndex((x,n)=>n>i&&x[0]==='h2');if(j<0)j=g.length;return hd.concat(g.slice(i,j),sh)}
function sumRows(t){const tot=total(t),ds=days(t),o=[['h1',t.title||T('나의 여행')],['sub',[t.country,cities(t).join(' · ')].filter(Boolean).join(' · ')],['sub',range(t)+' · '+nights(t)+(t.people?' · '+t.people:'')],['stamps',t.id]];
  o.push(['kv',T('다녀온 곳'),T('{n}곳',{n:visitedN(t)})],['kv',T('일기 쓴 날'),T('{n}일',{n:diaryN(t)})]);
  if(t.best)o.push(['quote',t.best]);
  if(tot){o.push(['h2',T('쓴 돈')],['kv',T('총지출'),won(tot)],['kv',T('하루 평균'),won(tot/ds.length)]);const byC={};M(t).ex.forEach(e=>{byC[e.cat||'etc']=(byC[e.cat||'etc']||0)+(+e.krw||0)});CATS.filter(([q])=>byC[q]).forEach(([q,n])=>o.push(['kv',T(n),won(byC[q])]));
    const P=people(t);if(P.length>1){const st=settle(t);o.push(['h2',T('함께 쓴 돈 나누기')]);P.forEach(p=>o.push(['kv',who(p),T('낸 돈 {a} · 내 몫 {b}',{a:won(st.paid[p]),b:won(st.share[p])})]));
      if(st.tr.length)st.tr.forEach(([a,b2,n])=>o.push(['kv',who(a)+' → '+who(b2),won(n),1]));else o.push(['li',T('주고받을 돈이 없어요.')])}}
  return o}
async function stampImgs(id){const st=stamps().filter(x=>x.trip===id);return Promise.all(st.map(async x=>{try{const txt=await svgText(x.design);if(!txt)return null;const d=new DOMParser().parseFromString(txt,'image/svg+xml'),sv=d.documentElement;
  sv.querySelectorAll('script,foreignObject').forEach(n=>n.remove());const f={country:(x.country||'').toUpperCase(),city:x.city.toUpperCase(),date:x.date};sv.querySelectorAll('[data-field]').forEach(n=>{const k=n.getAttribute('data-field');if(f[k]!=null)n.textContent=f[k];
    /* 내보내기에서도 긴 도시 이름은 도장 폭(118)에 맞춰 줄여요 */if(k==='city'){try{const fs=+n.getAttribute('font-size')||20,c=document.createElement('canvas').getContext('2d');c.font=(n.getAttribute('font-weight')||'700')+' '+fs+'px system-ui, sans-serif';const w=c.measureText(n.textContent).width;if(w>118)n.setAttribute('font-size',Math.max(6,fs*118/w).toFixed(1))}catch(e){}}});
  const u=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(sv)],{type:'image/svg+xml'}));const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});return im}catch(e){return null}})).then(a=>a.filter(Boolean))}
async function sharePages(t,w){if(w==='pack')await shopPhotos(t);const rows=w==='sum'?sumRows(t):w==='guide'?guideRows(t):pageRows(t,w),W=1080,H=1527,M0=84,pages=[];let c,g,y=0;
  const SANS='"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif',HAND='"Gamja Flower",'+SANS;
  try{if(document.fonts&&document.fonts.load)await document.fonts.load('48px "Gamja Flower"','여행')}catch(e){}
  const page=()=>{c=document.createElement('canvas');c.width=W;c.height=H;g=c.getContext('2d');g.fillStyle='#fffaf2';g.fillRect(0,0,W,H);g.fillStyle='#587873';g.fillRect(0,0,W,18);
    g.fillStyle='#b5a89c';g.font='26px '+SANS;g.textAlign='right';g.fillText(T('세상수집가 · 여행자 수첩'),W-M0,H-48);g.textAlign='left';pages.push(c);y=96};
  const need=h=>{if(y+h>H-110)page()};
  const wrap=(tx,font,max)=>{g.font=font;const out=[];let line='';for(const ch of String(tx)){if(ch==='\n'){out.push(line);line='';continue}const tl=line+ch;if(g.measureText(tl).width>max&&line){out.push(line);line=ch}else line=tl}if(line)out.push(line);return out};
  const text=(tx,font,color,lh,ind)=>{const L=wrap(tx,font,W-2*M0-(ind||0));L.forEach(l=>{need(lh);g.font=font;g.fillStyle=color;g.fillText(l,M0+(ind||0),y+lh*.78);y+=lh})};
  page();const ST=rows.some(r=>r[0]==='stamps')?await stampImgs(t.id):[];
  const LI={};await Promise.all(rows.filter(r=>r[0]==='lip').map(r=>new Promise(ok=>{const i=new Image();i.onload=()=>{LI[r[2]]=i;PHI[PHC[r[2]]]=i;ok()};i.onerror=()=>ok();i.src=PHC[r[2]]})));
  for(const r of rows){const k=r[0];
    if(k==='h1'){text(r[1],'64px '+HAND,'#3f3530',78);y+=6}
    else if(k==='sub'){if(r[1])text(r[1],'30px '+SANS,'#7e6a5c',44)}
    else if(k==='h2'){y+=30;need(70);g.fillStyle='#587873';g.fillRect(M0,y+8,8,40);text(r[1],'40px '+HAND,'#587873',58,24);y+=6}
    else if(k==='h3'){y+=10;text(r[1],'bold 30px '+SANS,'#4a3f38',46)}
    else if(k==='li')text(r[1],'30px '+SANS,'#4a3f38',46,18)
    else if(k==='lip'){const im=LI[r[2]],sz=120;need(sz+16);const y0=y;if(im){const a=im.naturalWidth/im.naturalHeight,sw=a>1?im.naturalHeight:im.naturalWidth,sx=(im.naturalWidth-sw)/2,sy=(im.naturalHeight-sw)/2;g.save();g.beginPath();g.rect(M0+18,y0+6,sz,sz);g.clip();g.drawImage(im,sx,sy,sw,sw,M0+18,y0+6,sz,sz);g.restore();g.strokeStyle='#e5dccf';g.lineWidth=2;g.strokeRect(M0+18,y0+6,sz,sz)}
      y=y0+10;text(r[1],'30px '+SANS,'#4a3f38',46,18+sz+22);y=Math.max(y,y0+sz+16)}
    else if(k==='ck'){need(48);g.strokeStyle=r[2]?'#587873':'#a89a8e';g.lineWidth=3;g.strokeRect(M0+18,y+8,30,30);if(r[2]){g.fillStyle='#587873';g.fillRect(M0+18,y+8,30,30);g.strokeStyle='#fff';g.beginPath();g.moveTo(M0+25,y+23);g.lineTo(M0+31,y+30);g.lineTo(M0+42,y+15);g.stroke()}text(r[1],'30px '+SANS,r[2]?'#8a7a6e':'#4a3f38',46,66)}
    else if(k==='kv'){need(50);g.font=(r[3]?'bold ':'')+'30px '+SANS;g.fillStyle='#4a3f38';g.fillText(r[1],M0+18,y+36);g.textAlign='right';g.fillStyle=r[3]?'#8a5a3f':'#4a3f38';g.fillText(r[2],W-M0,y+36);g.textAlign='left';g.strokeStyle='#ece4da';g.lineWidth=2;g.beginPath();g.moveTo(M0+18,y+48);g.lineTo(W-M0,y+48);g.stroke();y+=52}
    else if(k==='quote'){y+=18;text('“'+r[1]+'”','44px '+HAND,'#8a5a3f',60);text(T('가장 기억에 남는 순간'),'26px '+SANS,'#a89a8e',40)}
    else if(k==='stamps'&&ST.length){y+=20;const sz=200,per=4;for(let i=0;i<ST.length;i+=per){need(sz+20);ST.slice(i,i+per).forEach((im,j)=>{g.save();g.translate(M0+j*(sz+22)+sz/2,y+sz/2);g.rotate(((i+j)%3-1)*.12);g.drawImage(im,-sz/2,-sz/2,sz,sz);g.restore()});y+=sz+20}}}
  return pages}
const jpeg=c=>new Promise(ok=>c.toBlob(b=>b.arrayBuffer().then(a=>ok({bytes:new Uint8Array(a),w:c.width,h:c.height})),'image/jpeg',.9));
/* JPEG 그림을 쪽마다 한 장씩 담은 PDF(A4). 글꼴을 넣지 않아도 한글이 그대로 보여요 */
function pdfOf(J,data){const enc=new TextEncoder(),parts=[],off=[];let len=0;const push=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length};
  const obj=(id,body,stream)=>{off[id]=len;push(id+' 0 obj\n'+body);if(stream){push('\nstream\n');push(stream);push('\nendstream')}push('\nendobj\n')};
  const n=J.length,PW=595.28,PH=841.89;push('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids ['+J.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] /Count '+n+' >>');
  J.forEach((j,i)=>{const P=3+3*i,C=P+1,I=P+2,cs='q '+PW+' 0 0 '+PH+' 0 0 cm /Im0 Do Q';
    obj(P,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW+' '+PH+'] /Resources << /XObject << /Im0 '+I+' 0 R >> >> /Contents '+C+' 0 R >>');
    obj(C,'<< /Length '+cs.length+' >>',enc.encode(cs));obj(I,'<< /Type /XObject /Subtype /Image /Width '+j.w+' /Height '+j.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+j.bytes.length+' >>',j.bytes)});
  /* 가져오기용 데이터(2026-12-26 지희): 보이지 않는 객체에 JSON(base64)을 넣어 둬요 */
  let N=3+3*n;if(data){const b64=btoa(Array.from(enc.encode(JSON.stringify(data)),c=>String.fromCharCode(c)).join('')),st=enc.encode('CTWDATA1:'+b64+'\n');obj(N,'<< /Type /CTWData /Length '+st.length+' >>',st);N++}
  const xo=len;let x='xref\n0 '+N+'\n0000000000 65535 f \n';for(let i=1;i<N;i++)x+=String(off[i]).padStart(10,'0')+' 00000 n \n';push(x+'trailer\n<< /Size '+N+' /Root 1 0 R >>\nstartxref\n'+xo+'\n%%EOF\n');
  return new Blob(parts,{type:'application/pdf'})}
/* ---------- 2단계 (2026-12-16): 예약 정보 · 여행 일기 · 가계부 · 지도 · 결산 엽서 ---------- */
const ko=()=>!(window.CTWI18N&&CTWI18N.lang&&CTWI18N.lang!=='ko');
const ME='@me',who=p=>p===ME?(ko()?'나':T('나 (본인)')):p;
/* 함께 가는 사람: 「용자, 아인」 → [나, 용자, 아인] (정산 순서도 이 순서) */
const people=t=>{const o=[ME];String(t.people||'').split(/[,，、·\/&+]/).map(s=>s.trim()).filter(s=>s&&!/^(나|나 혼자|혼자|me|Me)$/.test(s)&&o.indexOf(s)<0).forEach(s=>o.push(s));return o};
const won=n=>T('{n}원',{n:Math.round(n||0).toLocaleString('ko-KR')});
const CUR=['KRW','JPY','USD','EUR','CNY','TWD','HKD','THB','VND','PHP','SGD','GBP','AUD','CAD','MYR','IDR','CHF','NZD','MOP'];
/* 나라를 적으면 그 나라 돈으로 시작해요 */
const NCUR={'일본':'JPY','japan':'JPY','日本':'JPY','미국':'USD','usa':'USD','us':'USD','america':'USD','괌':'USD','guam':'USD','사이판':'USD','하와이':'USD','중국':'CNY','china':'CNY','대만':'TWD','타이완':'TWD','taiwan':'TWD','홍콩':'HKD','hong kong':'HKD','마카오':'MOP','macau':'MOP','태국':'THB','thailand':'THB','베트남':'VND','vietnam':'VND','필리핀':'PHP','philippines':'PHP','싱가포르':'SGD','singapore':'SGD','영국':'GBP','uk':'GBP','england':'GBP','호주':'AUD','australia':'AUD','캐나다':'CAD','canada':'CAD','말레이시아':'MYR','malaysia':'MYR','인도네시아':'IDR','발리':'IDR','indonesia':'IDR','스위스':'CHF','switzerland':'CHF','뉴질랜드':'NZD','new zealand':'NZD'};
['프랑스','이탈리아','스페인','독일','네덜란드','포르투갈','오스트리아','그리스','핀란드','아일랜드','벨기에','france','italy','spain','germany','netherlands','portugal','austria','greece','finland','ireland','belgium'].forEach(n=>NCUR[n]='EUR');
const tripCur=t=>NCUR[String(t.country||'').trim().toLowerCase()]||NCUR[String(t.country||'').trim()]||'KRW';
/* 환율 자동: open.er-api.com(가입 없이, 하루 한 번). 인터넷이 안 되면 마지막에 받은 값, 직접 고칠 수도 있어요 */
let fxBusy=0;
const fxR=c=>{const f=TV().fx;return f&&f.r&&f.r[c]||0};
function fxLoad(cb){const t=TV(),td=key(new Date());if((t.fx&&t.fx.d===td)||fxBusy||!window.fetch)return;fxBusy=1;
  fetch('https://open.er-api.com/v6/latest/KRW').then(r=>r.ok?r.json():null).then(j=>{fxBusy=0;if(!j||j.result!=='success'||!j.rates)return;const r={};CUR.forEach(c=>{const v=+j.rates[c];if(c!=='KRW'&&v>0)r[c]=+(1/v).toFixed(6)});t.fx={d:td,r};save();if(cb)cb()}).catch(()=>{fxBusy=0})}
const UNIT=c=>c==='JPY'||c==='VND'?100:1;
const fmtAmt=(a,c)=>(+a).toLocaleString('ko-KR',{maximumFractionDigits:2})+' '+c;
const CATS=[['air','항공'],['stay','숙소'],['food','식비'],['move','교통'],['shop','쇼핑'],['see','관광'],['ins','보험'],['rent','렌트'],['sim','유심·통신'],['fee','예약 수수료'],['etc','기타']];
const CATC={air:'#7f9fb5',stay:'#c9a27e',food:'#e0a46b',move:'#7f9f93',shop:'#d48f9e',see:'#a99bc4',ins:'#b3a58c',rent:'#8fb39a',sim:'#9ab3c9',fee:'#c4b07a',etc:'#b5aaa0'};
const catN=k=>(CATS.find(x=>x[0]===k)||['etc','기타'])[1];
const M=t=>{if(!t.money||typeof t.money!=='object')t.money={};const m=t.money;if(!Array.isArray(m.ex))m.ex=[];if(!m.rates||typeof m.rates!=='object')m.rates={};return m};
const total=t=>((t.money&&t.money.ex)||[]).reduce((a,e)=>a+(+e.krw||0),0);
/* 정산: 1원 단위 나머지는 참여자 순서대로 1원씩 더 내서 합계를 맞춰요(동생 가이드) */
function settle(t){const P=people(t),bal={},paid={},share={};P.forEach(p=>{bal[p]=0;paid[p]=0;share[p]=0});
  M(t).ex.forEach(e=>{const sp=P.filter(p=>!e.split||!e.split.length||e.split.indexOf(p)>=0);if(!sp.length)return;const k=Math.round(+e.krw||0),base=Math.floor(k/sp.length);let rem=k-base*sp.length;
    sp.forEach(p=>{const s=base+(rem>0?1:0);if(rem>0)rem--;share[p]+=s;bal[p]-=s});const py=e.payer in bal?e.payer:ME;paid[py]+=k;bal[py]+=k});
  const pos=P.filter(p=>bal[p]>0).map(p=>[p,bal[p]]),neg=P.filter(p=>bal[p]<0).map(p=>[p,-bal[p]]),tr=[];let i=0,j=0;
  while(i<neg.length&&j<pos.length){const m=Math.min(neg[i][1],pos[j][1]);if(m>0)tr.push([neg[i][0],pos[j][0],m]);neg[i][1]-=m;pos[j][1]-=m;if(!neg[i][1])i++;if(!pos[j][1])j++}
  return {P,paid,share,tr}}
const BK=[['flight','항공'],['stay','숙소'],['move','교통'],['etc','기타']];
const WX=[['sun','☀️ 맑음'],['cloud','☁️ 흐림'],['rain','☔ 비 옴'],['snow','❄️ 눈 옴']];
const diaryN=t=>Object.values(t.diary||{}).filter(d=>d&&((d.scene||'').trim()||(d.line||'').trim()||(d.deco||[]).length||(d.ph||[]).length)).length;
const visitedN=t=>Object.values(t.plan||{}).reduce((a,L)=>a+L.filter(x=>x.ok).length,0);
const md=k=>{const d=dOf(k);return P2(d.getMonth()+1)+'.'+P2(d.getDate())};
const todayI=t=>{const i=days(t).indexOf(key(new Date()));return i<0?0:i};
const dayNav=(t,ds)=>{const k=ds[dayI],d=dOf(k);return '<div class="tvn"><button type="button" id="tvdp"'+(dayI?'':' disabled')+'>'+T('이전')+'</button><b>'+fmtD(k)+' ('+esc(wday(d))+')<small>'+T('{a}일차 / {b}일',{a:dayI+1,b:ds.length})+'</small></b><button type="button" id="tvdn"'+(dayI<ds.length-1?'':' disabled')+'>'+T('다음')+'</button></div>'};
const row=(lab,em,to,cls)=>'<button type="button" class="tvr'+(cls?' '+cls:'')+'" data-go=\''+esc(JSON.stringify(to))+'\'><span>'+lab+'</span><em>'+(em||'')+'</em><i>›</i></button>';
const ln=(a,b)=>'<div class="tvln"><span>'+a+'</span><em>'+b+'</em></div>';
/* 예약 정보: 예약 번호·결제 정보 대신 시간과 장소만 */
/* 예약 순서: 처음엔 날짜·시간 순, 「순서 바꾸기」로 옮기면 그 순서(o) 그대로(2026-12-25 지희) */
let bookOrd=false;
function bookList(t){const L=(t.book||[]).slice(),byT=(a,b)=>((a.date||'')+(a.t1||'')).localeCompare((b.date||'')+(b.t1||''));if(L.length&&L.some(x=>typeof x.o==='number'))return L.sort((a,b)=>(typeof a.o==='number'?a.o:1e9)-(typeof b.o==='number'?b.o:1e9)||byT(a,b));return L.sort(byT)}
function bookMove(t,id,d){const L=bookList(t),i=L.findIndex(x=>x.id===id),j=i+d;if(i<0||j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];L.forEach((x,k)=>{x.o=k});save()}
function bookCard(x){const k=x.kind||'etc',sm=[T((BK.find(y=>y[0]===k)||BK[3])[1])];let b=esc(x.name||''),sp=[];
  if(k==='flight'||k==='move'){if(x.date)sm.push(md(x.date));if(x.name&&k==='flight')sm.push(esc(x.name));if(x.from||x.to)b=esc(x.from||'?')+' → '+esc(x.to||'?');else b=esc(x.name||'');if(x.t1)sp.push(T('출발 {t}',{t:x.t1}));if(x.t2)sp.push(T('도착 {t}',{t:x.t2}))}
  else if(k==='stay'){if(x.date&&x.date2&&x.date2>x.date){const n=Math.round((dOf(x.date2)-dOf(x.date))/864e5);sm.push(T('{n}박',{n}))}if(x.date)sp.push(T('체크인 {d} {t}',{d:md(x.date),t:x.t1||''}).trim());if(x.date2)sp.push(T('체크아웃 {d} {t}',{d:md(x.date2),t:x.t2||''}).trim())}
  else{if(x.date)sm.push(md(x.date));if(x.t1)sp.push(x.t1)}
  return '<button type="button" class="tvcard" data-be="'+x.id+'"><small>'+sm.join(' · ')+'</small><b>'+(b||'&nbsp;')+'</b>'+(sp.length?'<span>'+esc(sp.join(' · '))+'</span>':'')+(x.memo?'<span class="m">'+esc(x.memo)+'</span>':'')+'</button>'}
function bookForm(t){const x=edit.d,k=x.kind||'flight',isF=k==='flight',isS=k==='stay',isM=k==='move';
  return '<div class="tvform"><div class="tvkinds">'+BK.map(([q,n])=>'<button type="button" data-bk="'+q+'" class="'+(k===q?'on':'')+'">'+T(n)+'</button>').join('')+'</div>'
  +'<label class="tvf"><span>'+T(isF?'편명':isS?'숙소 이름':isM?'교통편':'이름')+'</span><input id="tvbn" maxlength="40" value="'+esc(x.name||'')+'" placeholder="'+T(isF?'KE723':isS?'난바의 작은 숙소':isM?'공항 급행 열차':'유니버설 입장권')+'"></label>'
  +(isF||isM?'<div class="tvf2"><label class="tvf"><span>'+T('출발지')+'</span><input id="tvbf" maxlength="30" value="'+esc(x.from||'')+'" placeholder="'+T(isF?'인천 ICN':'간사이 공항')+'"></label><label class="tvf"><span>'+T('도착지')+'</span><input id="tvbt" maxlength="30" value="'+esc(x.to||'')+'" placeholder="'+T(isF?'간사이 KIX':'난바')+'"></label></div>':'')
  +'<div class="tvf2"><label class="tvf"><span>'+T(isS?'체크인 날짜':'날짜')+'</span><input id="tvbd" type="date" value="'+esc(x.date||t.start)+'"></label><label class="tvf s"><span>'+T(isS?'체크인':isF||isM?'출발':'시각')+'</span><input id="tvb1" type="time" value="'+esc(x.t1||'')+'"></label></div>'
  +(isS?'<div class="tvf2"><label class="tvf"><span>'+T('체크아웃 날짜')+'</span><input id="tvbd2" type="date" value="'+esc(x.date2||t.end||t.start)+'"></label><label class="tvf s"><span>'+T('체크아웃')+'</span><input id="tvb2" type="time" value="'+esc(x.t2||'')+'"></label></div>':isF||isM?'<label class="tvf s"><span>'+T('도착')+'</span><input id="tvb2" type="time" value="'+esc(x.t2||'')+'"></label>':'')
  +'<label class="tvf"><span>'+T('메모 (짧게)')+'</span><input id="tvbm" maxlength="60" value="'+esc(x.memo||'')+'" placeholder="'+T('2터미널 · 조식 포함')+'"></label>'
  +'<div class="tvrow">'+(x.id?'<button type="button" class="tvdel" id="tvbx">'+T('지우기')+'</button>':'')+'<span></span><button type="button" class="tvcn" id="tvbc">'+T('취소')+'</button><button type="button" class="tvok" id="tvbs">'+T('저장')+'</button></div></div>'}
function rBook(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const L=bookList(t);
  /* 비행기·숙소·교통 칸은 처음부터 보여요(아직 없으면 「눌러서 적기」) */
  const SLOT=[['flight','✈️ 비행기'],['stay','🏨 숙소'],['move','🚆 교통']].filter(([k])=>!L.some(x=>(x.kind||'etc')===k));
  return stepTop(t,3)+'<h2 class="tvh">'+T('예약했어요!')+'</h2>'
    +(bookOrd?L.map((x,i)=>'<div class="tvbo">'+bookCard(x)+'<div class="tvboa"><button type="button" class="tvcn" data-bup="'+x.id+'" aria-label="'+T('위로')+'"'+(i?'':' disabled')+'>↑</button><button type="button" class="tvcn" data-bdn="'+x.id+'" aria-label="'+T('아래로')+'"'+(i<L.length-1?'':' disabled')+'>↓</button></div></div>').join(''):L.map(x=>edit&&edit.id===x.id?bookForm(t):bookCard(x)).join(''))
    +(bookOrd?'':SLOT.map(([k,n])=>edit&&edit.id==='new'&&edit.slot===k?bookForm(t):'<button type="button" class="tvr tvslot" data-bnew="'+k+'"><span>'+T(n)+'</span><em>'+T('눌러서 적기')+'</em><i>›</i></button>').join(''))
    +(edit&&edit.id==='new'&&!edit.slot?bookForm(t):'')
    +(edit?'':'<div class="tvrow">'+(L.length>1?'<button type="button" class="tvcn'+(bookOrd?' on':'')+'" id="tvbord">'+(bookOrd?T('순서 다 바꿨어요'):'↕ '+T('순서 바꾸기'))+'</button>':'<span></span>')+(bookOrd?'':'<button type="button" class="tvcn" id="tvbadd">+ '+T('다른 예약')+'</button>')+'</div>')
    /* 안내 문구·「다음: 일정」은 뺐어요(2026-12-26 지희) */}
/* 여행 일기(2026-12-28 지희 「우리 다이어리 일기장처럼」): 날짜 · 날씨 · 오늘 먹은 것 · 오늘의 여행 사진(하루 10장) · 오늘 갈 곳 · 줄 노트 · 오늘의 한 줄 · 아래 바(사진·꾸미기·날짜·완료).
   예전 「오늘 페이지」(V.pg)는 꾸미기 판(V.dk)으로 합쳤어요. 기록 칸은 그대로(diary[k].scene/line/w/ph/deco) */
const MAXDP=10;
/* 2026-12-29 지희 「일기장하고 다르네… 그냥 똑같이」: 여행 일기 꾸미기도 다이어리처럼 — 스티커 상자(스티커·소품·문구·여행·음식·동물), 사진은 프레임 없이, 형광펜.
   새 칸만 더해요: deco 항목의 m(다이어리 스티커 이름), 사진 fr:'none', diary[k].hl=[{a:[x,y],b:[x,y],c,w}] (x·y 모두 폭의 %) */
const HLC=['#ffe45c','#ffa9c4','#9fd4f5','#b6e58f'],HLN=['노랑','분홍','하늘','연두'],MTABS=[['s','스티커'],['e','소품'],['p','문구'],['v','여행'],['f','음식'],['a','동물']];
const mskOK=()=>typeof MSK!=='undefined'&&MSK;
const mskKeys=p=>{const M=mskOK();if(!M)return[];const old=typeof MOLD==='function'?MOLD:()=>false;return Object.keys(M).filter(k=>k[0]===p&&!old(k))};
function hlHtml(h,i){const th=h.w?4.4:2.2,x1=Math.min(h.a[0],h.b[0]),y1=Math.min(h.a[1],h.b[1]),hz=Math.abs(h.b[0]-h.a[0])>=Math.abs(h.b[1]-h.a[1]);
  const st=hz?'left:'+x1.toFixed(2)+'%;top:calc('+h.a[1].toFixed(2)+'cqw - '+(th/2)+'cqw);width:'+Math.abs(h.b[0]-h.a[0]).toFixed(2)+'%;height:'+th+'cqw':'left:calc('+h.a[0].toFixed(2)+'% - '+(th/2)+'cqw);top:'+y1.toFixed(2)+'cqw;width:'+th+'cqw;height:'+Math.abs(h.b[1]-h.a[1]).toFixed(2)+'cqw';
  return '<i class="tvhli'+(V.hs===i?' on':'')+'" data-hl="'+i+'" style="'+st+';background:'+(HLC[h.c]||HLC[0])+'"></i>'}
function dkPanel(d){if(V.dkp==='pen'){const c=V.pc|0;return '<div class="tvdkp pen"><div class="tvdkph"><b>'+T('형광펜')+'</b><small>'+T('손가락으로 죽 그어요. 화면은 두 손가락으로 밀어요')+'</small></div><div class="tvpenr">'+HLC.map((q,i)=>'<button type="button" class="col'+(i===c?' on':'')+'" data-pc2="'+i+'" style="background:'+q+'" aria-label="'+T(HLN[i])+'"></button>').join('')+'<button type="button" data-pw="0" class="'+(V.pw?'':'on')+'">'+T('가늘게')+'</button><button type="button" data-pw="1" class="'+(V.pw?'on':'')+'">'+T('굵게')+'</button></div><div class="tvpenr"><button type="button" id="tvhlu"'+((d.hl||[]).length?'':' disabled')+'>↶ '+T('되돌리기')+'</button>'+(V.hs!=null&&(d.hl||[])[V.hs]?'<button type="button" id="tvhlx" class="tvdel">'+T('지우기')+'</button>':'')+'</div></div>'}
  if(V.dkp!=='st')return '';const tb=V.mt||'s',L=mskKeys(tb);
  return '<div class="tvdkp st"><div class="tvdkph"><b>'+T('스티커 고르기')+'</b><button type="button" id="tvdkfold">'+T('접기')+'</button></div><div class="tvdkt">'+MTABS.map(([q,n])=>'<button type="button" data-mt="'+q+'" class="'+(tb===q?'on':'')+'">'+T(n)+'</button>').join('')+'</div><div class="tvdkg">'+(L.length?L.map(k=>'<button type="button" data-mk="'+esc(k)+'" aria-label="'+T('스티커 붙이기')+'"><img alt="" loading="lazy" src="'+MSK[k]+'"></button>').join(''):'<p class="tvsub">'+T('스티커를 불러오는 중이에요')+'</p>')+'</div></div>'}
function rDiary(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const ds=days(t);dayI=Math.max(0,Math.min(ds.length-1,dayI));const k=ds[dayI],d=(t.diary&&t.diary[k])||{};
  if(V.pg){V.dk=1;delete V.pg}
  const pl=(t.plan&&t.plan[k])||[],last=key(new Date())>=(t.end||t.start)||dayI===ds.length-1,ph=(d.ph||[]).slice(0,MAXDP),fd=foods(t).filter(x=>x.date===k),dk=V.dk;
  return (t.done?'<h2 class="tvh">'+T('여행 일지')+'</h2>':'')+dayNav(t,ds)
    +'<div class="tvdyw"><span>'+T('오늘의 날씨')+'</span>'+WX.map(([q,n])=>'<button type="button" data-wx="'+q+'" class="'+(d.w===q?'on':'')+'">'+T(n)+'</button>').join('')+'</div>'
    +'<div class="tvdyc" id="tvdyf"><div class="tvdyh"><b>'+T('오늘 먹은 것')+'</b><button type="button" data-go=\''+esc(JSON.stringify({v:'food',id:t.id,d:dayI}))+'\'>'+(foodN(t)?T('{n}개',{n:fd.length})+' · ':'')+T('전체 보기')+' ›</button></div>'
      +'<div class="tvdyfs">'+fd.map(x=>'<button type="button" class="tvdyfd" data-dfd="'+esc(x.key)+'">'+(x.f.ph?'<img alt="" data-tph="'+esc(x.f.ph)+'">':'<span class="tvdynp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v6a2 2 0 0 1-2 2M7 3v6M17 21V3c-2 1-3 4-3 7h3"/></svg></span>')+'<b>'+esc(x.name)+'</b>'+(x.f.st?'<small class="st">'+stars(x.f.st)+'</small>':'')+'</button>').join('')
      +'<button type="button" class="tvdyfd add" id="tvdyfa"><span class="tvdynp">＋</span><b>'+T('더하기')+'</b></button></div></div>'
    +'<div class="tvdyc" id="tvdyp"><div class="tvdyh"><b>'+T('오늘의 여행 사진')+'</b><small>'+ph.length+' / '+MAXDP+'</small></div>'
      +'<div class="tvdyps">'+ph.map(id=>'<button type="button" class="tvdyph" data-dph="'+esc(id)+'"><img alt="" data-tph="'+esc(id)+'">'+(t.cph===id?'<i>★</i>':'')+'</button>').join('')+(ph.length<MAXDP?'<button type="button" class="tvdyph add" id="tvdypa" aria-label="'+T('사진 더하기')+'">＋</button>':'')+'</div>'
      +(ph.length?'<small class="tvdyhint">'+T('사진을 누르면 크게 보고, ★ 대표 사진으로 고를 수 있어요')+'</small>':'')+'</div>'
    +'<button type="button" class="tvdyc tvdyr" id="tvdyg"><b>'+T('오늘 갈 곳')+'</b><em>'+(pl.length?T('{a} / {b} 다녀옴',{a:pl.filter(x=>x.ok).length,b:pl.length}):T('갈 곳 적기'))+' '+(V.gx&&pl.length?'⌃':'›')+'</em></button>'
    +(V.gx&&pl.length?'<div class="tvgo2 tvdygo">'+pl.map(x=>'<div class="tvck"><button type="button" class="ck'+(x.ok?' on':'')+'" data-vk="'+x.id+'" aria-pressed="'+!!x.ok+'" aria-label="'+esc(x.t)+'"></button><span class="'+(x.ok?'done':'')+'">'+(x.time?'<b>'+esc(x.time)+'</b> ':'')+esc(x.t)+'</span></div>').join('')+'<div class="tvrow"><button type="button" class="tvcn" data-go=\''+esc(JSON.stringify({v:'plan',id:t.id,d:dayI}))+'\'>'+T('갈 곳 고치기')+'</button></div></div>':'')
    +'<div class="tvstage tvdyst'+(V.dk?' edit':'')+(V.dk&&V.dkp==='pen'?' pen':'')+'" id="tvdyk"><div class="tvdywr"><textarea id="tvds" class="tvdyl"'+(V.tah&&V.tak===k?' style="height:'+V.tah+'px"':'')+' rows="8" maxlength="2000" aria-label="'+T('오늘 기억할 장면')+'" placeholder="'+T('골목 안 작은 식당에서 첫 끼를 먹었다.')+'">'+esc(d.scene||'')+'</textarea>'
    +'<label class="tvdy1"><span>'+T('오늘의 한 줄')+'</span><input id="tvdl1" maxlength="60" value="'+esc(d.line||'')+'" placeholder="'+T('길을 잃어도 좋았던 날')+'"></label></div><div class="tvhll">'+(d.hl||[]).map((h,i)=>hlHtml(h,i)).join('')+'</div><div class="tvlay">'+(d.deco||[]).map(it=>itemHtml(it,pageF)).join('')+'</div></div>'
    +(t.done?'<div class="tvrow tvend">'+row(T('여권에서 보기'),'',{v:'pass',id:t.id})+'</div><div class="tvrow"><span></span><button type="button" class="tvcn" id="tvun">'+T('다시 여행 중으로')+'</button></div>':last?'<button type="button" class="tvnext fin" id="tvfin">✈ '+T('여행 끝!')+'</button>':'')
    +(V.dk?'<div class="tvdkpad"></div><div class="tvdybar dk"><div id="tvtool"></div>'+dkPanel(d)
      +'<div class="tvdkb"><button type="button" id="tvdks" class="'+(V.dkp==='st'?'on':'')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'+T('스티커')+'</button>'
      +'<button type="button" id="tvaddph"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="9" cy="11" r="2"/><path d="m4 18 5-5 4 4 3-3 4 4"/></svg>'+T('사진')+'</button>'
      +'<button type="button" id="tvdkpen" class="'+(V.dkp==='pen'?'on':'')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 15l-1 3 3-1 9-9-2-2Z"/><path d="M4 21h16"/></svg>'+T('형광펜')+'</button>'
      +'<button type="button" class="ok" id="tvdkok">'+T('꾸미기 끝')+'</button></div></div>':'<div class="tvdybar"><button type="button" id="tvdbp"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-8 8"/></svg>'+T('사진')+'</button>'
      +'<button type="button" id="tvdbk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2"/></svg>'+T('꾸미기')+'</button>'
      +'<button type="button" id="tvdbd"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>'+T('날짜')+'</button>'
      +'<button type="button" id="tvdbo" class="ok">✓ '+T('완료')+'</button></div>')}
/* 오늘 쓴 돈: 그 날 지출만, 적으면 가계부에 저절로 모여요 */
let dT=0;
function diaryFlush(){clearTimeout(dT);if(V.v!=='diary')return;const s=$('tvds'),l=$('tvdl1');const t=trip(V.id);if(!t)return;const k=days(t)[dayI];
  if(!t.diary||typeof t.diary!=='object')t.diary={};const o=t.diary[k]||{};if(s)o.scene=s.value;if(l)o.line=l.value.trim();if(!o.scene)delete o.scene;if(!o.line)delete o.line;if(Array.isArray(o.deco)&&!o.deco.length)delete o.deco;if(Array.isArray(o.ph)&&!o.ph.length)delete o.ph;if(!(o.scene||'').trim()&&!o.line&&!o.w&&!(o.deco||[]).length&&!(o.ph||[]).length)delete t.diary[k];else t.diary[k]=o;save()}
/* 가계부 */
/* ---------- 여행비(2026-12-25 동생 시안 travel-budget-handoff · 지희) ----------
   기록은 그대로 t.money={ex,rates,budget,lastCur} + 새로 xr(환전 기록)·dutch(정산 켬). 지출엔 새 칸 pay·src·est·conf(모두 선택).
   원화는 지출마다 정수로 저장해 날짜별·항목별·전체를 같은 값으로 더해요. 과거 지출의 원화는 다시 계산하지 않아요. */
const SYM={KRW:'원',JPY:'¥',USD:'$',EUR:'€',CNY:'元',TWD:'NT$',HKD:'HK$',THB:'฿',VND:'₫',PHP:'₱',SGD:'S$',GBP:'£',AUD:'A$',CAD:'C$',MYR:'RM',IDR:'Rp',CHF:'CHF',NZD:'NZ$',MOP:'MOP$'};
const fmtC=(a,c)=>c==='KRW'?won(a):(+a).toLocaleString('ko-KR',{maximumFractionDigits:2})+' '+(SYM[c]||c);
const CAT1=['food','move','shop','see','etc'],CAT2=['air','stay','ins','rent','sim','fee'];
const xrRate=x=>x&&x.amt>0?x.krw/x.amt:0;
const xrLab=(c,r)=>{const u=UNIT(c);return T('{u} {s}당 {w}원',{u:u.toLocaleString('ko-KR'),s:SYM[c]||c,w:+(r*u).toFixed(r*u<10?2:1)})};
function xrFor(m,cur,date){return (m.xr||[]).filter(x=>x.cur===cur&&(!date||!x.date||x.date<=date)).sort((a,b)=>(b.date||'').localeCompare(a.date||''))[0]||(m.xr||[]).filter(x=>x.cur===cur)[0]||null}
const preK=t=>key(addD(dOf(t.start),-1));
function dutchOn(t){const m=M(t);return !!m.dutch||m.ex.some(e=>(e.payer&&e.payer!==ME)||(e.split&&e.split.length))}
/* 원화 계산: KRW 그대로 · 카드 청구 확정 · 환전 기록(현금) · 직접 환율 · 오늘 자동 · 없으면 미확정(null) */
function calcKrw(t,d){const m=M(t),a=+d.amt||0,c=d.cur||'KRW';if(!(a>0))return {krw:null,lab:''};if(c==='KRW')return {krw:Math.round(a),lab:''};
  if(d.pay==='card'&&+d.conf>0)return {krw:Math.round(+d.conf),lab:T('카드 청구 확정')};
  let src=d.src||'';if(!src)src=d.pay==='card'?'auto':(xrFor(m,c,d.date)?'xr:'+xrFor(m,c,d.date).id:'auto');
  if(src.indexOf('xr:')===0){const x=(m.xr||[]).find(y=>y.id===src.slice(3));if(x)return {krw:Math.round(a*xrRate(x)),rate:xrRate(x),src,lab:T('내 환전율')};src='auto'}
  if(src==='manual'&&+d.rate>0)return {krw:Math.round(a*d.rate),rate:+d.rate,src,lab:T('직접 적은 환율 · 추정'),est:1};
  const r=m.rates[c]||fxR(c);if(r>0)return {krw:Math.round(a*r),rate:r,src:'auto',lab:T('자동 환율 · 추정'),est:1};
  return {krw:null,src,lab:T('원화 미확정')}}
const exTitle=e=>e.memo||T(catN(e.cat));
function exLine(t,e){const cn=T(catN(e.cat)),sub=[e.memo&&e.memo!==cn?cn:'',e.est?T('추정'):''].filter(Boolean).join(' · ');/* 이름과 항목이 같으면 한 번만(2026-12-26) */return '<button type="button" class="tvbx" data-go=\''+esc(JSON.stringify({v:'mx',id:t.id,e:e.id}))+'\'><span><b>'+esc(exTitle(e))+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span><em>'+(e.krw==null?'<b class="un">'+T('원화 미확정')+'</b>':'<b>'+won(e.krw)+'</b>')+(e.cur&&e.cur!=='KRW'?'<small>'+esc(fmtC(e.amt,e.cur))+'</small>':'')+'</em></button>'}
/* 한 페이지 가계부(2026-12-26 지희): 지갑 카드 · 바로 적기(현지 돈 → 원화 바로) · 날짜별/항목별 막대 · 더치페이 한 줄 · 아래 접힌 칸(내 환율 · 미리 낸 돈 · 더치페이) */
const CNM={KRW:'원',VND:'동',JPY:'엔',USD:'달러',EUR:'유로',CNY:'위안',TWD:'대만 달러',HKD:'홍콩 달러',THB:'바트',PHP:'페소',SGD:'싱가포르 달러',GBP:'파운드',AUD:'호주 달러',CAD:'캐나다 달러',MYR:'링깃',IDR:'루피아',CHF:'스위스 프랑',NZD:'뉴질랜드 달러',MOP:'파타카'};
const curN=c=>T(CNM[c]||c);
const rateL=(c,r)=>{const u=UNIT(c),w=r*u;return u.toLocaleString('ko-KR')+curN(c)+' = '+(+w.toFixed(w<10?2:1)).toLocaleString('ko-KR')+T('원')};
let qd=null,mf=null;/* qd: 바로 적기 칸 · mf: 펼친 접힌 칸(r 환율 · p 미리 낸 돈 · d 더치페이) */
function rMoney(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const m=M(t),tot=total(t),P=people(t),mt=V.mt||'d',un=m.ex.filter(e=>e.krw==null).length,td=key(new Date());
  if(!qd||qd.t!==t.id)qd={t:t.id,cur:m.lastCur||tripCur(t),cat:'food',payer:ME};if(!mf||mf.t!==t.id)mf={t:t.id,o:'',x:null};
  const dt=dutchOn(t)&&P.length>1,lx=(m.xr||[]).slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')),X=mf.x||{cur:tripCur(t)==='KRW'?'USD':tripCur(t)};
  const cr=tripCur(t)==='KRW'?(lx[0]&&lx[0].cur):tripCur(t),cx=cr&&xrFor(m,cr),lr=cx&&xrRate(cx);
  /* 원 ↔ 현지 돈(2026-12-26 지희): 내 환율로 바꿔 보여주기만 해요. 고른 쪽은 money.show 에 */
  const loc=!!(lr>0&&m.show==='loc'),fm=v=>loc?Math.round(v/lr).toLocaleString('ko-KR')+curN(cx.cur):won(v),sw=lr>0?'<button type="button" class="tvbsw" id="tvbsw" aria-label="'+T('원 ↔ {c}',{c:curN(cx.cur)})+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>':'';
  let s='<div class="tvbud tvbud2"><img class="tvbudi" alt="" src="travel/skin-v2/coins.svg">'+(m.budget?'<small>'+(m.budget-tot<0?T('예산 초과'):T('남은 예산'))+'</small><div class="tvbbig"><b'+(m.budget-tot<0?' class="ov"':'')+'>'+fm(Math.abs(m.budget-tot))+'</b>'+sw+'</div><small>'+T('예산 {a} · 지출 {b}',{a:fm(m.budget),b:fm(tot)})+'</small>':'<small>'+T('쓴 돈')+'</small><div class="tvbbig"><b>'+fm(tot)+'</b>'+sw+'</div>')
    +(un?'<small class="un">'+T('원화 미확정 {n}건',{n:un})+'</small>':'')
    +(edit==='budget'?'<div class="tvadd"><input id="tvbgi" type="number" inputmode="numeric" min="0" step="1000" value="'+(m.budget||'')+'" placeholder="800000"><button type="button" class="tvok" id="tvbgs">'+T('저장')+'</button></div>':'<button type="button" class="tvcn" id="tvbg">'+(m.budget?T('예산 고치기'):T('예산 정하기'))+'</button>')+'</div>';
  /* 바로 적기 */
  s+='<div class="tvbq"><div class="tvbqa"><input id="tvqa" type="number" inputmode="decimal" min="0" step="any" placeholder="0" aria-label="'+T('쓴 금액')+'" value="'+(qd.amt!=null?esc(qd.amt):'')+'"><select id="tvqc" aria-label="'+T('통화')+'">'+CUR.map(x=>'<option value="'+x+'"'+(x===qd.cur?' selected':'')+'>'+esc(curN(x))+'</option>').join('')+'</select></div>'
    +'<p class="tvbqk" id="tvqk"></p><div class="tvkinds tvbcat">'+CAT1.map(k=>'<button type="button" data-qc="'+k+'" class="'+(qd.cat===k?'on':'')+'">'+T(catN(k))+'</button>').join('')+'</div>'
    +(dt?'<div class="tvbqp"><small>'+T('낸 사람')+'</small><div class="tvkinds">'+P.map(p=>'<button type="button" data-qp="'+esc(p)+'" class="'+(p===(qd.payer||ME)?'on':'')+'">'+esc(who(p))+'</button>').join('')+'</div></div>':'')
    +'<div class="tvbqm"><input id="tvqm" maxlength="40" placeholder="'+T('메모 (쌀국수)')+'" value="'+esc(qd.memo||'')+'"><button type="button" id="tvqs">'+T('적기')+'</button></div></div>';
  s+='<div class="tvbtab"><button type="button" data-mt="d" class="'+(mt==='d'?'on':'')+'">'+T('날짜별')+'</button><button type="button" data-mt="c" class="'+(mt==='c'?'on':'')+'">'+T('항목별')+'</button></div>';
  if(!m.ex.length)s+='<p class="tvnote">'+T('위 칸에 쓴 돈을 적어 보세요. 현지 돈으로 적으면 원화가 바로 보여요.')+'</p>';
  else if(mt==='c'){const sc=V.ms==='loc'?'loc':'all',by={};m.ex.forEach(e=>{if(sc==='loc'&&(e.date||t.start)<t.start)return;const k=e.cat||'etc';by[k]=(by[k]||0)+(+e.krw||0)});const L=Object.keys(by).filter(k=>by[k]>0).sort((a,b)=>by[b]-by[a]),mx=Math.max(1,...L.map(k=>by[k])),sum=L.reduce((a,k)=>a+by[k],0);
    s+='<div class="tvbms"><button type="button" data-ms="all" class="'+(sc==='all'?'on':'')+'">'+T('전체')+'</button><button type="button" data-ms="loc" class="'+(sc==='loc'?'on':'')+'">'+T('현지에서 쓴 돈')+'</button></div>';
    if(!L.length)s+='<p class="tvnote">'+T('아직 현지에서 쓴 돈이 없어요.')+'</p>';
    else{const pc=k=>(by[k]/sum*100),pt=k=>{const v=pc(k);return (v>=10?Math.round(v):v.toFixed(1))+'%'};let a0=-Math.PI/2,seg='';const R0=70,r0=44,P=(a,r)=>(80+r*Math.cos(a)).toFixed(2)+' '+(80+r*Math.sin(a)).toFixed(2);
      L.forEach(k=>{const a1=a0+2*Math.PI*by[k]/sum*(L.length>1?1:.9999),l=a1-a0>Math.PI?1:0;seg+='<path d="M'+P(a0,R0)+'A'+R0+' '+R0+' 0 '+l+' 1 '+P(a1,R0)+'L'+P(a1,r0)+'A'+r0+' '+r0+' 0 '+l+' 0 '+P(a0,r0)+'Z" fill="'+CATC[k]+'"/>';a0=a1});
      s+='<div class="tvbdn"><svg viewBox="0 0 160 160" aria-hidden="true">'+seg+'<text x="80" y="76" text-anchor="middle">'+(sc==='loc'?T('현지 지출'):T('총 지출'))+'</text><text x="80" y="95" text-anchor="middle" class="v">'+won(sum)+'</text></svg><div class="tvbdl">'+L.map(k=>'<div><i style="background:'+CATC[k]+'"></i><span>'+T(catN(k))+'</span><b>'+pt(k)+'</b></div>').join('')+'</div></div>'
        +L.map(k=>'<div class="tvbc"><span>'+T(catN(k))+'</span><i><i style="width:'+(by[k]/mx*100).toFixed(1)+'%;background:'+CATC[k]+'"></i></i><b>'+won(by[k])+'</b><s>'+pt(k)+'</s></div>').join('')}}
  else{const pre=t.start,G={};m.ex.forEach(e=>{const k=(e.date||t.start)<pre?'pre':(e.date||t.start);(G[k]=G[k]||[]).push(e)});
    const ks=Object.keys(G).filter(k=>k!=='pre').sort((a,b)=>b.localeCompare(a));if(G.pre)ks.push('pre');
    /* 여행 전 지출은 성격이 달라서 맨 아래 따로 한 묶음(2026-12-26 지희) */
    s+=ks.map(k=>{const L=G[k],sum=L.reduce((a,e)=>a+(+e.krw||0),0);if(k==='pre'){const op=V.pf!==0;return '<div class="tvbpre"><button type="button" class="tvbpreh" id="tvbpf" aria-expanded="'+op+'"><span>'+T('여행 전 지출')+'<small>'+T('한국에서 미리 낸 돈 · {n}건',{n:L.length})+'</small></span><b>'+won(sum)+'</b><i>'+(op?'⌄':'›')+'</i></button>'
        +(op?L.map(e=>{const cn=T(catN(e.cat)),nm=e.memo||cn;return '<button type="button" class="tvbpr" data-go=\''+esc(JSON.stringify({v:'mx',id:t.id,e:e.id}))+'\'><span>'+esc(nm)+(nm!==cn?'<i>'+cn+'</i>':'')+'</span><b>'+(e.krw==null?T('원화 미확정'):won(e.krw))+'</b></button>'}).join(''):'')+'</div>'}
      return '<div class="tvbg"><div class="tvbgh"><span>'+esc(fmtD(k))+(k===td?' · '+T('오늘'):'')+'</span><b>'+won(sum)+'</b></div>'+L.map(e=>exLine(t,e)).join('')+'</div>'}).join('')}
  if(dt&&m.ex.length){const st=settle(t),n=P.length;s+='<div class="tvbqd">'+T('더치페이 {n}명 · 1인당 {a}',{n,a:'<b>'+won(st.share[ME]||Math.round(tot/n))+'</b>'})
    +(st.tr.length?st.tr.map(([a,b,v])=>'<br>'+esc(who(a))+' → '+esc(who(b))+' <b>'+won(v)+'</b>').join(''):' · '+T('주고받을 돈이 없어요.'))+'</div>'}
  /* 접힌 칸 */
  /* 아래 세 칸 → 아이콘 3개 나란히, 누른 것만 펼쳐요(2026-12-26 지희) */
  const IC=[],BO={},ICO={r:'<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>',p:'<path d="M3 13l18-6-6 13-3-6z"/><path d="M12 14l3-3"/>',d:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M3 19c0-3 2.2-5 5-5s5 2 5 5M11 19c0-3 2.2-5 5-5s5 2 5 5"/>'},
    fold=(k,h,sub,body)=>{IC.push([k,h,sub]);BO[k]=body;return ''},preSum=m.ex.filter(e=>(e.date||t.start)<t.start).reduce((a,e)=>a+(+e.krw||0),0);
  s+='<div class="tvbqfs">'
    +fold('r',T('내 환율'),cx?esc(rateL(cx.cur,xrRate(cx))):T('정하기'),'<p class="tvnote">'+T('환전한 대로 적으면 그 비율로 원화를 계산해요')+'</p>'+
      lx.map(x=>'<div class="tvbqx'+(mf.x&&mf.x.id===x.id?' on':'')+'" data-xe="'+esc(x.id)+'"><span>'+won(x.krw)+(x.usd?' → '+esc(fmtC(x.usd,'USD')):'')+' → '+esc(fmtC(x.amt,x.cur))+'<small>'+esc(x.date&&x.date>=t.start?fmtD(x.date):T('여행 전'))+' · '+esc(xrLab(x.cur,xrRate(x)))+'</small></span></div>').join('')
      +'<label class="tvbqr"><span>'+T('한국 돈')+'</span><input id="tvxk" type="number" inputmode="numeric" min="0" step="1" value="'+(X.krw||'')+'" placeholder="50000"><em>'+T('원')+'</em></label>'
      +'<label class="tvbqr"><span>'+T('달러로 바꿈 · 선택')+'</span><input id="tvxu" type="number" inputmode="decimal" min="0" step="any" value="'+(X.usd||'')+'" placeholder="100"><em>'+T('달러')+'</em></label>'
      +'<label class="tvbqr"><span>'+T('현지 돈으로 받음')+'</span><input id="tvxa" type="number" inputmode="decimal" min="0" step="any" value="'+(X.amt||'')+'" placeholder="2500000"><select id="tvxc" aria-label="'+T('통화')+'">'+CUR.filter(x=>x!=='KRW').map(x=>'<option value="'+x+'"'+(x===X.cur?' selected':'')+'>'+esc(curN(x))+'</option>').join('')+'</select></label>'
      +'<div class="tvbqm"><p class="tvbqk" id="tvxr">—</p>'+(mf.x&&mf.x.id?'<button type="button" class="tvdel" id="tvxx">'+T('지우기')+'</button>':'')+'<button type="button" id="tvxs">'+T('저장')+'</button></div>')
    +fold('p',T('여행 전 지출'),preSum?won(preSum):T('적기'),'<p class="tvnote">'+T('항공 · 숙소 · 보험 · 렌트 · 예약비 · 유심처럼 한국에서 미리 낸 돈을 원으로 적어요.')+'</p>'+
      '<div class="tvkinds tvbcat">'+CAT2.map(k=>'<button type="button" data-pc="'+k+'" class="'+((mf.pc||'air')===k?'on':'')+'">'+T(catN(k))+'</button>').join('')+'</div>'
      +'<label class="tvbqr"><span>'+T('낸 돈')+'</span><input id="tvpa" type="number" inputmode="numeric" min="0" step="1" placeholder="370000"><em>'+T('원')+'</em></label>'
      +'<div class="tvbqm"><input id="tvpm" maxlength="40" placeholder="'+T('메모 (항공권)')+'"><button type="button" id="tvps">'+T('적기')+'</button></div>')
    +fold('d',T('더치페이'),P.length<2?T('혼자'):(m.dutch?T('켜짐'):T('꺼짐')),
      P.length<2?'<p class="tvnote">'+T('여행 정보에 같이 간 사람을 적으면 켤 수 있어요.')+'</p>':'<p class="tvnote">'+T('켜면 적을 때 「낸 사람」만 한 번 눌러요. 나머지는 똑같이 나눠서 계산해요.')+'</p><button type="button" class="tvcn" id="tvdu">'+(m.dutch?T('더치페이 끄기'):T('더치페이 켜기'))+'</button>')
    +'</div>';
  s=s.replace('<div class="tvbqfs"></div>','<div class="tvbqfs"><div class="tvbic">'+IC.map(([k,h,sub])=>'<button type="button" data-mf="'+k+'" class="'+(mf.o===k?'on':'')+'" aria-expanded="'+(mf.o===k)+'"><i><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+ICO[k]+'</svg></i><b>'+h+'</b><small>'+sub+'</small></button>').join('')+'</div>'+(mf.o&&BO[mf.o]!=null?'<div class="tvbqb">'+BO[mf.o]+'</div>':'')+'</div>');
  return s}
const dateOpts=(t,v)=>'<option value="pre"'+(v==='pre'||(v&&v<t.start)?' selected':'')+'>'+T('여행 전')+'</option>'+days(t).map(k=>'<option value="'+k+'"'+(v===k?' selected':'')+'>'+esc(fmtD(k))+(k===key(new Date())?' · '+T('오늘'):'')+'</option>').join('');
const defDay=t=>{const td=key(new Date()),ds=days(t);return td<t.start?'pre':ds.indexOf(td)>=0?td:ds[ds.length-1]};
function rMx(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const m=M(t),o=V.e&&V.e!=='new'?m.ex.find(x=>x.id===V.e):null;
  if(!edit||edit.mx!==V.e){const d=o?JSON.parse(JSON.stringify(o)):{cur:m.lastCur||tripCur(t),cat:'food',date:defDay(t),pay:'cash'};if(o&&!o.src&&o.cur&&o.cur!=='KRW'&&o.rate)d.src='manual';if(d.date&&d.date<t.start)d.date='pre';edit={mx:V.e,d,det:false,more:CAT2.indexOf(d.cat)>=0}}
  const d=edit.d,c=d.cur||'KRW',P=people(t),dt=dutchOn(t)&&P.length>1,X=(m.xr||[]).filter(x=>x.cur===c);
  const chip=k=>'<button type="button" data-cat="'+k+'" class="'+(d.cat===k?'on':'')+'">'+T(catN(k))+'</button>';
  return '<h2 class="tvh">'+(o?T('지출 고치기'):T('지출 적기'))+'</h2>'
    +'<div class="tvbsum tvbin"><div class="tvbr"><small>'+T('쓴 금액')+'</small><select id="mxc" aria-label="'+T('통화')+'">'+CUR.map(x=>'<option'+(x===c?' selected':'')+'>'+x+'</option>').join('')+'</select></div>'
    +'<label class="tvamt"><input id="mxa" type="number" inputmode="decimal" min="0" step="any" value="'+(d.amt!=null?esc(d.amt):'')+'" placeholder="0" aria-label="'+T('쓴 금액')+'"><span>'+esc(SYM[c]||c)+'</span></label><p class="tvbk" id="mxk"></p></div>'
    +'<b class="tvbl">'+T('항목')+'</b><div class="tvkinds tvbcat">'+CAT1.map(chip).join('')+(edit.more?CAT2.map(chip).join(''):'')+'</div>'+(edit.more?'':'<button type="button" class="tvlnk" id="mxmore">＋ '+T('더 보기')+'</button>')
    +'<label class="tvbrow"><span>'+T('날짜')+'</span><select id="mxd">'+dateOpts(t,d.date)+'</select></label>'
    +'<label class="tvbrow"><span>'+T('메모 · 선택')+'</span><input id="mxm" maxlength="40" value="'+esc(d.memo||'')+'" placeholder="'+T('쌀국수')+'"></label>'
    +'<button type="button" class="tvbrow tvbdet" id="mxdet" aria-expanded="'+!!edit.det+'"><span>'+T('세부 설정')+'</span><i>'+(edit.det?'⌄':'›')+'</i></button>'
    +(edit.det?'<div class="tvbdetb">'
      +'<div class="tvf"><span>'+T('결제 방식')+'</span><div class="tvkinds"><button type="button" data-pay="cash" class="'+(d.pay!=='card'?'on':'')+'">'+T('현금')+'</button><button type="button" data-pay="card" class="'+(d.pay==='card'?'on':'')+'">'+T('카드')+'</button></div></div>'
      +(c==='KRW'?'':'<div class="tvf"><span>'+T('환율')+'</span><div class="tvkinds">'+(d.pay!=='card'?X.map(x=>'<button type="button" data-src="xr:'+x.id+'" class="'+(d.src==='xr:'+x.id?'on':'')+'">'+esc(md(x.date||t.start))+' '+T('환전')+'</button>').join(''):'')+'<button type="button" data-src="auto" class="'+(d.src==='auto'?'on':'')+'">'+T('자동')+'</button><button type="button" data-src="manual" class="'+(d.src==='manual'?'on':'')+'">'+T('직접')+'</button></div></div>'
        +(d.src==='manual'?'<label class="tvf"><span>'+T('환율: {u} {c} = ? 원',{u:UNIT(c),c})+'</span><input id="mxr" type="number" inputmode="decimal" min="0" step="any" value="'+(+d.rate>0?+(d.rate*UNIT(c)).toFixed(4):'')+'"></label>':'')
        +(d.pay==='card'?'<label class="tvf"><span>'+T('카드 청구 원화 (확정되면)')+'</span><input id="mxcf" type="number" inputmode="numeric" min="0" step="1" value="'+(+d.conf>0?d.conf:'')+'"></label>':''))
      +(dt?'<div class="tvf"><span>'+T('낸 사람')+'</span><div class="tvkinds">'+P.map(p=>'<button type="button" data-py="'+esc(p)+'" class="'+(p===(d.payer||ME)?'on':'')+'">'+esc(who(p))+'</button>').join('')+'</div></div>'
        +'<div class="tvf"><span>'+T('나눌 사람')+'</span><div class="tvkinds">'+P.map(p=>'<button type="button" data-sp="'+esc(p)+'" class="'+(!d.split||!d.split.length||d.split.indexOf(p)>=0?'on':'')+'">'+esc(who(p))+'</button>').join('')+'</div></div>':'')
      +'</div>':'')
    +(o?'<div class="tvrow"><button type="button" class="tvdel" id="mxx">'+T('지우기')+'</button></div>':'')
    +'<button type="button" class="tvbfix" id="mxs">'+T('저장')+'</button>'}
function rFx(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const m=M(t),L=(m.xr||[]).slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')),o=V.x&&V.x!=='new'?L.find(x=>x.id===V.x):null;
  if(!edit||edit.fx!==(V.x||'')){edit={fx:V.x||'',d:o?JSON.parse(JSON.stringify(o)):{cur:tripCur(t)==='KRW'?'USD':tripCur(t),date:defDay(t)}};if(edit.d.date&&edit.d.date<t.start)edit.d.date='pre'}
  const d=edit.d;
  return '<h2 class="tvh">'+T('환전 기록')+'</h2>'
    +(L.length&&!o?L.map(x=>'<button type="button" class="tvbx" data-go=\''+esc(JSON.stringify({v:'fx',id:t.id,x:x.id}))+'\'><span><b>'+esc(fmtC(x.amt,x.cur))+'</b><small>'+esc(x.date&&x.date>=t.start?fmtD(x.date):T('여행 전'))+(x.usd?' · '+esc(fmtC(x.usd,'USD'))+' '+T('거쳐서'):'')+'</small></span><em><b>'+won(x.krw)+'</b><small>'+esc(xrLab(x.cur,xrRate(x)))+'</small></em></button>').join('')+'<h3 class="tvh3">'+T('새 환전')+'</h3>':'')
    +'<label class="tvf"><span>'+T('실제로 낸 원화')+'</span><input id="fxk" type="number" inputmode="numeric" min="0" step="1" value="'+(d.krw||'')+'" placeholder="150000"></label>'
    +'<div class="tvf2"><label class="tvf"><span>'+T('최종으로 받은 현지 돈')+'</span><input id="fxa" type="number" inputmode="decimal" min="0" step="any" value="'+(d.amt||'')+'" placeholder="2500000"></label><label class="tvf s"><span>'+T('통화')+'</span><select id="fxc">'+CUR.filter(x=>x!=='KRW').map(x=>'<option'+(x===d.cur?' selected':'')+'>'+x+'</option>').join('')+'</select></label></div>'
    +'<label class="tvf"><span>'+T('중간 환전 · 선택 (USD)')+'</span><input id="fxu" type="number" inputmode="decimal" min="0" step="any" value="'+(d.usd||'')+'" placeholder="100"></label>'
    +'<div class="tvf2"><label class="tvf s"><span>'+T('날짜')+'</span><select id="fxd">'+dateOpts(t,d.date)+'</select></label><label class="tvf"><span>'+T('메모 · 선택')+'</span><input id="fxm" maxlength="40" value="'+esc(d.memo||'')+'"></label></div>'
    +'<div class="tvbsum tvbrate"><div><small>'+T('내 환전율')+'</small><b class="big" id="fxr">—</b></div></div>'
    +(o?'<div class="tvrow"><button type="button" class="tvdel" id="fxx">'+T('지우기')+'</button></div>':'')
    +'<button type="button" class="tvbfix" id="fxs">'+T('환전 기록 저장')+'</button>'
    +'<p class="tvnote">'+T('환전한 돈은 지출에 넣지 않아요. 현금으로 쓴 돈은 이 환전율로 원화를 계산해요.')+'</p>'}
function bindShop(b,t){const L=t.shop=t.shop||[],rr=()=>{const y=document.querySelector('#svTV .sbody,#sub .sbody'),sc=y&&y.scrollTop;render();if(y)y.scrollTop=sc};
  const nf=()=>(V.sf=V.sf||{});
  if($('tvsopen'))$('tvsopen').onclick=()=>{V.sfo=1;V.sf={cur:(V.sf&&V.sf.cur)||tripCur(t)};rr();const i=$('tvsn');if(i)i.focus()};
  b.querySelectorAll('[data-sph]').forEach(x=>x.onclick=async e=>{e.stopPropagation();const u=await getTvPh(x.dataset.sph);if(!u)return;const o=document.createElement('div');o.className='tvlb';o.setAttribute('role','dialog');o.setAttribute('aria-label',T('사진 크게 보기'));o.innerHTML='<img alt=""><button type="button" aria-label="'+T('닫기')+'">✕</button>';o.querySelector('img').src=u;o.onclick=()=>o.remove();(document.getElementById('svTV')||document.body).appendChild(o)});
  b.querySelectorAll('[data-sed]').forEach(x=>x.onclick=e=>{if(e.target.closest('a'))return;const it=L.find(y=>y.id===x.dataset.sed);if(!it)return;V.sfo=1;V.sf={id:it.id,t:it.t,qty:sQty(it),amt:it.amt||'',cur:it.cur||tripCur(t),where:it.where||'',who:it.who||'',url:it.url||'',ph:it.ph||'',ph0:it.ph||''};rr();const i=$('tvsn');if(i)i.focus()});
  if($('tvsn')){const keep=()=>{const f=nf();f.t=$('tvsn').value;f.where=$('tvsw').value;f.amt=$('tvsa').value;f.cur=$('tvsc').value;f.who=$('tvsp').value;f.url=$('tvsu').value;f.qty=Math.max(1,Math.round(+$('tvsq').value||1));sum()},
      sum=()=>{const f=nf(),a=+f.amt,q=Math.max(1,Math.round(+f.qty||1)),c=f.cur||tripCur(t),e=$('tvss');if(!(a>0)){e.textContent='';return}const k=c==='KRW'?null:calcKrw(t,{amt:a*q,cur:c,date:defDay(t)==='pre'?preK(t):defDay(t),pay:'cash'}).krw;e.textContent=(q>1?T('{n}개 × {a}',{n:q,a:amtTxt(a,c)})+' = ':'')+amtTxt(a*q,c)+(k!=null?' · '+T('약')+' '+won(k):'')};
    ['tvsn','tvsw','tvsa','tvsp','tvsu','tvsq'].forEach(i=>$(i).addEventListener('input',keep));$('tvsc').onchange=keep;sum();
    const step=d=>{const i=$('tvsq');i.value=Math.max(1,Math.round(+i.value||1)+d);keep()};$('tvsq-').onclick=()=>step(-1);$('tvsq+').onclick=()=>step(1);
    $('tvsm').onclick=()=>{keep();nf().map=!(nf().map||nf().url);if(!nf().map)nf().url='';rr();if(nf().map)$('tvsu').focus()};
    const ph0=nf().ph0!==undefined?nf().ph0:(nf().ph0=nf().ph||'');
    $('tvsphp').onclick=()=>{keep();pick(async fl=>{try{const id=await addTvPh(fl,900),f=nf();if(f.ph&&f.ph!==f.ph0)delTvPh(f.ph);f.ph=id;rr()}catch(e){toast(T('사진을 못 읽었어요'))}})};
    if($('tvsphx'))$('tvsphx').onclick=()=>{keep();const f=nf();if(f.ph&&f.ph!==f.ph0)delTvPh(f.ph);f.ph='';rr()};
    $('tvsx').onclick=()=>{const f=nf();if(f.ph&&f.ph!==f.ph0)delTvPh(f.ph);V.sfo=0;V.sf={cur:f.cur};rr()};
    const add=()=>{keep();const f=nf(),n=(f.t||'').trim();if(!n){toast(T('살 것을 적어 주세요'));$('tvsn').focus();return}const u=(f.url||'').trim();if(u&&!/^https:\/\//.test(u)){toast(T('지도 링크는 https:// 로 시작해야 해요'));return}
      const o=f.id?L.find(y=>y.id===f.id):{id:uid()};if(!o)return;o.t=n;const w=(f.where||'').trim();if(w)o.where=w;else delete o.where;const a=+f.amt;if(a>0){o.amt=a;o.cur=f.cur||tripCur(t)}else{delete o.amt;delete o.cur}
      const q=Math.max(1,Math.round(+f.qty||1));if(q>1)o.qty=q;else delete o.qty;const p=(f.who||'').trim();if(p)o.who=p;else delete o.who;if(u)o.url=u;else delete o.url;const old=o.ph;if(f.ph)o.ph=f.ph;else delete o.ph;
      if(!f.id)L.push(o);if(old&&old!==o.ph)dropPh(t,old);const was=!!f.id;V.sf={cur:f.cur};V.sfo=was?0:1;save();rr();if(!was){const i=$('tvsn');if(i)i.focus()}};
    $('tvsadd').onclick=add;$('tvsn').onkeydown=e=>{if(e.key==='Enter')add()}}
  b.querySelectorAll('[data-srm]').forEach(x=>x.onclick=e=>arm(e.currentTarget,()=>{const gone=L.find(y=>y.id===x.dataset.srm);t.shop=L.filter(y=>y.id!==x.dataset.srm);if(gone&&gone.ph)dropPh(t,gone.ph);if(V.pay&&V.pay.id===x.dataset.srm)V.pay=null;save();rr()}));
  b.querySelectorAll('[data-sck]').forEach(x=>x.onclick=()=>{const it=L.find(y=>y.id===x.dataset.sck);if(!it)return;if(it.ok){it.ok=false;save();V.pay=null;rr();return}V.pay={id:it.id};rr();const a=$('tvya');if(a){a.focus();a.select&&a.select()}});
  if($('tvyok')){const it=L.find(y=>y.id===V.pay.id),pv=()=>{const a=+$('tvya').value,c=$('tvyc').value;V.pay.amt=$('tvya').value;V.pay.cur=c;const k=$('tvyk');if(!(a>0)){k.textContent='';return}const r=calcKrw(t,{amt:a,cur:c,date:defDay(t)==='pre'?preK(t):defDay(t),pay:'cash'});
      let d='';if(it.amt>0&&(it.cur||tripCur(t))===c&&a!==sTot(it)){const df=sTot(it)-a;d=' · '+(df>0?T('예상보다 {a} 덜 썼어요',{a:amtTxt(df,c)}):T('예상보다 {a} 더 썼어요',{a:amtTxt(-df,c)}))}k.textContent=c==='KRW'?d.replace(/^ · /,''):(r.krw==null?T('원화 미확정'):'= '+won(r.krw))+d};
    $('tvya').addEventListener('input',pv);$('tvyc').onchange=pv;pv();
    $('tvylater').onclick=()=>{it.ok=true;V.pay=null;save();rr()};
    $('tvyok').onclick=()=>{const a=+$('tvya').value,c=$('tvyc').value;if(!(a>0)){toast(T('금액을 적어 주세요'));$('tvya').focus();return}const dd=defDay(t)==='pre'?preK(t):defDay(t),r=calcKrw(t,{amt:a,cur:c,date:dd,pay:'cash'}),m=M(t);
      const o={id:uid(),date:dd,cat:'shop',amt:a,cur:c,pay:'cash',memo:(it.t+(sQty(it)>1?' ×'+sQty(it):'')).slice(0,40)};if(c==='KRW')o.rate=1;else{if(r.src)o.src=r.src;if(r.rate)o.rate=r.rate;if(r.est)o.est=1}o.krw=r.krw==null?null:r.krw;if(dutchOn(t)&&people(t).length>1)o.payer=ME;
      m.ex.push(o);it.ok=true;it.exId=o.id;V.pay=null;save();toast(T('가계부에 적었어요'));rr()}}}
function bindQuick(b,t,m){const rr=()=>{const y=document.querySelector('#svTV .sbody,#sub .sbody'),sc=y&&y.scrollTop;render();if(y)y.scrollTop=sc},dd=()=>{const d=defDay(t);return d==='pre'?preK(t):d};
  const qa=$('tvqa'),qc=$('tvqc'),qm=$('tvqm'),pv=()=>{qd.amt=qa.value===''?null:+qa.value;qd.cur=qc.value;qd.memo=qm.value;const k=$('tvqk');if(!k)return;
    k.classList.remove('need');k.onclick=null;
    if(!(+qd.amt>0)||qd.cur==='KRW'){if(qd.cur==='KRW'){k.textContent='';return}const x=xrFor(m,qd.cur);if(x){k.textContent=T('내 환율 {r}',{r:rateL(qd.cur,xrRate(x))});return}
      k.textContent=T('환율을 먼저 정해요')+' ›';k.classList.add('need');k.onclick=()=>{mf.o='r';mf.x=null;rr()};return}
    const r=calcKrw(t,{amt:qd.amt,cur:qd.cur,date:dd(),pay:'cash'});k.textContent=r.krw==null?T('원화 미확정 · 아래 「내 환율 정하기」를 해 주세요'):'= '+won(r.krw)+(r.rate?' · '+(r.est?T('자동 환율 {r}',{r:rateL(qd.cur,r.rate)}):T('내 환율 {r}',{r:rateL(qd.cur,r.rate)})):'')};
  qa.addEventListener('input',pv);qm.addEventListener('input',pv);qc.onchange=pv;pv();
  b.querySelectorAll('[data-qc]').forEach(x=>x.onclick=()=>{qd.cat=x.dataset.qc;b.querySelectorAll('[data-qc]').forEach(y=>y.classList.toggle('on',y===x))});
  b.querySelectorAll('[data-qp]').forEach(x=>x.onclick=()=>{qd.payer=x.dataset.qp;b.querySelectorAll('[data-qp]').forEach(y=>y.classList.toggle('on',y===x))});
  $('tvqs').onclick=()=>{pv();if(!(+qd.amt>0)){toast(T('금액을 적어 주세요'));qa.focus();return}const r=calcKrw(t,{amt:qd.amt,cur:qd.cur,date:dd(),pay:'cash'}),o={id:uid(),date:dd(),cat:qd.cat||'etc',amt:+qd.amt,cur:qd.cur,pay:'cash'};
    if(qd.memo.trim())o.memo=qd.memo.trim();if(o.cur==='KRW')o.rate=1;else{if(r.src)o.src=r.src;if(r.rate)o.rate=r.rate;if(r.est)o.est=1}o.krw=r.krw==null?null:r.krw;
    if(dutchOn(t)&&people(t).length>1)o.payer=qd.payer||ME;m.lastCur=o.cur;m.ex.push(o);save();qd.amt=null;qd.memo='';toast(T('적었어요'));rr()};
  b.querySelectorAll('[data-mf]').forEach(x=>x.onclick=()=>{const k=x.dataset.mf;mf.o=mf.o===k?'':k;mf.x=null;rr()});
  /* 내 환율 = 환전 기록(xr) — 예전 기록 그대로 */
  if($('tvxs')){const rd=()=>({krw:Math.round(+$('tvxk').value||0),usd:+$('tvxu').value||0,amt:+$('tvxa').value||0,cur:$('tvxc').value}),xp=()=>{const d=rd();$('tvxr').textContent=d.krw>0&&d.amt>0?'→ '+xrLab(d.cur,d.krw/d.amt):'—'};
    ['tvxk','tvxu','tvxa'].forEach(i=>$(i).addEventListener('input',xp));$('tvxc').onchange=xp;xp();
    b.querySelectorAll('[data-xe]').forEach(x=>x.onclick=()=>{const o=(m.xr||[]).find(y=>y.id===x.dataset.xe);mf.x=mf.x&&o&&mf.x.id===o.id?null:o&&JSON.parse(JSON.stringify(o));rr()});
    $('tvxs').onclick=()=>{const d=rd();if(!(d.krw>0)){toast(T('한국 돈을 적어 주세요'));$('tvxk').focus();return}if(!(d.amt>0)){toast(T('받은 현지 돈을 적어 주세요'));$('tvxa').focus();return}
      if(!Array.isArray(m.xr))m.xr=[];const o=mf.x&&mf.x.id?m.xr.find(y=>y.id===mf.x.id):null,x=o||{id:'x'+uid(),date:dd()};x.krw=d.krw;x.amt=d.amt;x.cur=d.cur;if(d.usd>0)x.usd=d.usd;else delete x.usd;if(!o)m.xr.push(x);
      if(qd.cur==='KRW'||!qd.cur)qd.cur=x.cur;save();mf.x=null;toast(T('환율을 저장했어요'));rr()};
    if($('tvxx'))$('tvxx').onclick=e=>arm(e.currentTarget,()=>{const id=mf.x.id;m.xr=m.xr.filter(y=>y.id!==id);m.ex.forEach(e=>{if(e.src==='xr:'+id)e.src='manual'});save();mf.x=null;rr()})}
  /* 미리 낸 돈: 원화로, 「여행 전」 날짜 */
  b.querySelectorAll('[data-pc]').forEach(x=>x.onclick=()=>{mf.pc=x.dataset.pc;b.querySelectorAll('[data-pc]').forEach(y=>y.classList.toggle('on',y===x))});
  if($('tvps'))$('tvps').onclick=()=>{const a=Math.round(+$('tvpa').value||0);if(!(a>0)){toast(T('금액을 적어 주세요'));$('tvpa').focus();return}const o={id:uid(),date:preK(t),cat:mf.pc||'air',amt:a,cur:'KRW',rate:1,krw:a,pay:'card'},mm=$('tvpm').value.trim();if(mm)o.memo=mm;
    if(dutchOn(t)&&people(t).length>1)o.payer=ME;m.ex.push(o);save();toast(T('적었어요'));rr()};
  if($('tvdu'))$('tvdu').onclick=()=>{if(m.dutch)delete m.dutch;else m.dutch=1;save();rr()}}
function bindBudget(b){const t=trip(V.id);if(!t)return;const m=M(t);
  if(V.v==='money'){b.querySelectorAll('[data-mt]').forEach(x=>x.onclick=()=>{V.mt=x.dataset.mt;render()});
    if($('tvbg'))$('tvbg').onclick=()=>{edit='budget';render();const i=$('tvbgi');if(i)i.focus()};
    if($('tvbgs'))$('tvbgs').onclick=()=>{const n=Math.round(+$('tvbgi').value||0);if(n>0)m.budget=n;else delete m.budget;save();edit=null;render()};
    if($('tvbsw'))$('tvbsw').onclick=()=>{if(m.show==='loc')delete m.show;else m.show='loc';save();render()};
    b.querySelectorAll('[data-ms]').forEach(x=>x.onclick=()=>{V.ms=x.dataset.ms;render()});
    if($('tvbpf'))$('tvbpf').onclick=()=>{V.pf=V.pf===0?1:0;render()};
    bindQuick(b,t,m);fxLoad(()=>{const e=$('tvqa');if(e)e.dispatchEvent(new Event('input'))})}
  if(V.v==='mx'){const d=edit.d,rd=()=>{d.amt=$('mxa').value===''?null:+$('mxa').value;d.cur=$('mxc').value;d.date=$('mxd').value;d.memo=$('mxm').value.trim();if($('mxr'))d.rate=(+$('mxr').value||0)/UNIT(d.cur);if($('mxcf'))d.conf=+$('mxcf').value||0},
      pv=()=>{rd();const r=calcKrw(t,Object.assign({},d,{date:d.date==='pre'?preK(t):d.date}));$('mxk').textContent=!(+d.amt>0)?'':d.cur==='KRW'?'':(r.krw==null?r.lab:T('약 {w}',{w:won(r.krw)})+' · '+r.lab)},rr=()=>{rd();const y=document.querySelector('#svTV .sbody,#sub .sbody'),sc=y&&y.scrollTop;render();if(y)y.scrollTop=sc};
    ['mxa','mxm','mxr','mxcf'].forEach(i=>{const e=$(i);if(e)e.addEventListener('input',pv)});$('mxd').onchange=pv;$('mxc').onchange=()=>{rd();if(d.src&&d.src.indexOf('xr:')===0)delete d.src;rr()};pv();fxLoad(pv);
    b.querySelectorAll('[data-cat]').forEach(x=>x.onclick=()=>{d.cat=x.dataset.cat;b.querySelectorAll('[data-cat]').forEach(y=>y.classList.toggle('on',y===x))});
    if($('mxmore'))$('mxmore').onclick=()=>{edit.more=true;rr()};$('mxdet').onclick=()=>{edit.det=!edit.det;rr()};
    b.querySelectorAll('[data-pay]').forEach(x=>x.onclick=()=>{d.pay=x.dataset.pay;if(d.pay==='card'&&d.src&&d.src.indexOf('xr:')===0)delete d.src;rr()});
    b.querySelectorAll('[data-src]').forEach(x=>x.onclick=()=>{d.src=x.dataset.src;if(d.src==='manual'&&!(+d.rate>0))d.rate=m.rates[d.cur]||fxR(d.cur)||0;rr()});
    b.querySelectorAll('[data-py]').forEach(x=>x.onclick=()=>{d.payer=x.dataset.py;b.querySelectorAll('[data-py]').forEach(y=>y.classList.toggle('on',y===x))});
    b.querySelectorAll('[data-sp]').forEach(x=>x.onclick=()=>{x.classList.toggle('on');if(!b.querySelector('[data-sp].on'))x.classList.add('on');const on=[...b.querySelectorAll('[data-sp].on')].map(y=>y.dataset.sp);d.split=on.length<people(t).length?on:[]});
    $('mxs').onclick=()=>{rd();if(!(+d.amt>0)){toast(T('금액을 적어 주세요'));$('mxa').focus();return}const dd=d.date==='pre'?preK(t):d.date,r=calcKrw(t,Object.assign({},d,{date:dd}));
      const o=V.e==='new'?{id:uid()}:m.ex.find(y=>y.id===V.e)||{id:uid()};o.date=dd;o.cat=d.cat||'etc';if(d.memo)o.memo=d.memo;else delete o.memo;o.amt=+d.amt;o.cur=d.cur;o.pay=d.pay==='card'?'card':'cash';
      if(d.cur==='KRW'){o.rate=1;delete o.src;delete o.est}else{if(r.src)o.src=r.src;else delete o.src;if(r.rate)o.rate=r.rate;else delete o.rate;if(r.est)o.est=1;else delete o.est}
      o.krw=r.krw==null?null:r.krw;if(o.pay==='card'&&+d.conf>0)o.conf=Math.round(+d.conf);else delete o.conf;
      if(dutchOn(t)&&people(t).length>1){o.payer=d.payer||ME;if(d.split&&d.split.length)o.split=d.split;else delete o.split}
      if(o.src==='manual'&&o.rate)m.rates[o.cur]=o.rate;m.lastCur=o.cur;if(m.ex.indexOf(o)<0)m.ex.push(o);save();go({v:'money',id:t.id,mt:V.mt})};
    if($('mxx'))$('mxx').onclick=e=>arm(e.currentTarget,()=>{m.ex=m.ex.filter(y=>y.id!==V.e);save();go({v:'money',id:t.id})})}
  if(V.v==='fx'){const d=edit.d,rd=()=>{d.krw=Math.round(+$('fxk').value||0);d.amt=+$('fxa').value||0;d.cur=$('fxc').value;d.usd=+$('fxu').value||0;d.date=$('fxd').value;d.memo=$('fxm').value.trim()},
      pv=()=>{rd();$('fxr').textContent=d.krw>0&&d.amt>0?xrLab(d.cur,d.krw/d.amt):'—'};
    ['fxk','fxa','fxu','fxm'].forEach(i=>$(i).addEventListener('input',pv));$('fxc').onchange=pv;$('fxd').onchange=pv;pv();
    $('fxs').onclick=()=>{rd();if(!(d.krw>0)){toast(T('실제로 낸 원화를 적어 주세요'));$('fxk').focus();return}if(!(d.amt>0)){toast(T('받은 현지 돈을 적어 주세요'));$('fxa').focus();return}
      if(!Array.isArray(m.xr))m.xr=[];const o=V.x&&V.x!=='new'?m.xr.find(y=>y.id===V.x):null,x=o||{id:'x'+uid()};x.krw=d.krw;x.amt=d.amt;x.cur=d.cur;x.date=d.date==='pre'?preK(t):d.date;if(d.usd>0)x.usd=d.usd;else delete x.usd;if(d.memo)x.memo=d.memo;else delete x.memo;if(!o)m.xr.push(x);save();toast(T('환전 기록을 저장했어요'));go({v:'fx',id:t.id})};
    if($('fxx'))$('fxx').onclick=e=>arm(e.currentTarget,()=>{m.xr=m.xr.filter(y=>y.id!==V.x);m.ex.forEach(e=>{if(e.src==='xr:'+V.x)e.src='manual'});save();go({v:'fx',id:t.id})})}}
/* 지도: 국내 17개 시도 · 세계 242개 국가·지역. 마친 여행의 나라·도시는 저절로 「다녀온 곳」 */
const KR=['한국','대한민국','국내','korea','south korea','韓国','대한 민국'];
const WAL={'대만':'중화민국','타이완':'중화민국','taiwan':'중화민국','중국':'중화인민공화국','china':'중화인민공화국','북한':'조선민주주의인민공화국','호주':'오스트레일리아','australia':'오스트레일리아','튀르키예':'터키','turkey':'터키','japan':'일본','日本':'일본','usa':'미국','us':'미국','america':'미국','united states':'미국','미합중국':'미국','uk':'영국','england':'영국','united kingdom':'영국','france':'프랑스','italy':'이탈리아','spain':'스페인','germany':'독일','thailand':'태국','vietnam':'베트남','philippines':'필리핀','singapore':'싱가포르','hong kong':'홍콩','macau':'마카오','canada':'캐나다','indonesia':'인도네시아','발리':'인도네시아','malaysia':'말레이시아','사이판':'북마리아나 제도','saipan':'북마리아나 제도','guam':'괌','체코공화국':'체코','czech':'체코','swiss':'스위스','switzerland':'스위스','뉴질랜드':'뉴질랜드','new zealand':'뉴질랜드','mongolia':'몽골','india':'인도'};
const KCITY={'서귀포':'제주','강릉':'강원','속초':'강원','춘천':'강원','평창':'강원','양양':'강원','원주':'강원','경주':'경북','포항':'경북','안동':'경북','울릉':'경북','전주':'전북','군산':'전북','남원':'전북','여수':'전남','목포':'전남','순천':'전남','담양':'전남','통영':'경남','거제':'경남','남해':'경남','창원':'경남','진주':'경남','수원':'경기','가평':'경기','용인':'경기','파주':'경기','화성':'경기','동탄':'경기','양평':'경기','천안':'충남','공주':'충남','태안':'충남','보령':'충남','부여':'충남','청주':'충북','단양':'충북','충주':'충북','제천':'충북','해운대':'부산','송도':'인천','강화':'인천'};
const KN=['서울','부산','대구','인천','광주','대전','울산','세종','경기','강원','충북','충남','전북','전남','경북','경남','제주'];
const MK=()=>{const t=TV();if(!t.marks||typeof t.marks!=='object')t.marks={};['kr','w'].forEach(k=>{if(!t.marks[k]||typeof t.marks[k]!=='object')t.marks[k]={}});return t.marks};
const isKR=t=>{const c=String(t.country||'').trim().toLowerCase();return !c||KR.indexOf(c)>=0};
function autoVisited(mp,names){const o=new Set(),has=n=>names.indexOf(n)>=0;
  TV().trips.filter(t=>t.done).forEach(t=>{const c=String(t.country||'').trim(),lc=c.toLowerCase();
    if(mp==='w'){if(isKR(t)&&(c||cities(t).some(x=>KCITY[x]||KN.some(r=>x.indexOf(r)===0))))o.add('대한민국');else if(c){const n=has(c)?c:WAL[lc]||WAL[c];if(n&&has(n))o.add(n)}}
    else if(isKR(t))cities(t).forEach(x=>{const n=KCITY[x]||KCITY[x.replace(/(시|군|도)$/,'')]||names.find(r=>x.indexOf(r)===0||(x.length>=2&&r.indexOf(x)===0));if(n&&has(n))o.add(n)})});
  return o}
const MAPC={};let mSel='';
function mapNames(mp){return MAPC[mp]?MAPC[mp].names:[]}
/* 장소 지도(2026-12-20, travel-places.js): 여행 지도 첫 화면은 핀을 꽂는 실제 지도. 예전 시도·나라 색칠 지도는 「지역 기록」에 그대로 */
const mapTop=m=>'<div class="tvtabs tvmtop"><button type="button" data-mt="p" class="'+(m==='p'?'on':'')+'">'+T('장소 지도')+'</button><button type="button" data-mt="kr" class="'+(m!=='p'?'on':'')+'">'+T('지역 기록')+'</button></div>';
function rMap(){if(V.m!=='kr'&&V.m!=='w')V.m='p';if(V.m==='p')return bk(T('수첩'),{v:'home'})+mapTop('p')+'<div id="tvql"></div>';
  const mp=V.m==='w'?'w':'kr';
  return bk(T('수첩'),{v:'home'})+mapTop(mp)+'<div class="tvtabs"><button type="button" data-mp="kr" class="'+(mp==='kr'?'on':'')+'">'+T('국내 지도')+'</button><button type="button" data-mp="w" class="'+(mp==='w'?'on':'')+'">'+T('세계 지도')+'</button></div>'
    +'<div class="tvmap'+(mp==='w'?' w':'')+(V.z?' z':'')+'" id="tvmap"></div>'
    +(mp==='w'?'<div class="tvrow"><span></span><button type="button" class="tvcn" id="tvmz">'+(V.z?T('작게 보기'):T('크게 보기'))+'</button></div>':'')
    +'<div class="tvf"><select id="tvmsel" aria-label="'+T('지역 고르기')+'"><option value="">'+T('지역 고르기')+'</option></select></div>'
    +'<div class="tvkinds tvmk"><button type="button" data-mk="1">'+T('다녀온 곳')+'</button><button type="button" data-mk="2">'+T('가고 싶은 곳')+'</button><button type="button" data-mk="0">'+T('지우기')+'</button></div>'
    +'<div class="tvnote" id="tvmst"></div><p class="tvsub l" id="tvmct"></p>'
    +'<p class="tvsub l">'+T('여행을 마치면 그 나라와 도시가 저절로 「다녀온 곳」이 돼요. 지도는 여행 기록용 약도라 작은 섬이나 최신 경계는 빠질 수 있어요.')+'</p>'}
function paintMap(){const mp=V.m==='w'?'w':'kr',host=$('tvmap');if(!host)return;
  const go2=()=>{const c=MAPC[mp];if(!c||!host.isConnected)return;if(!host.firstChild)host.appendChild(c.el.cloneNode(true));const sv=host.querySelector('svg');
    const marks=MK()[mp],auto=autoVisited(mp,c.names);
    sv.querySelectorAll('path[data-name]').forEach(p=>{const n=p.getAttribute('data-name'),v=auto.has(n)||marks[n]===1;p.classList.toggle('v',v);p.classList.toggle('w',!v&&marks[n]===2);p.classList.toggle('sel',n===mSel)});
    const sel=$('tvmsel');if(sel&&sel.options.length<2){c.names.slice().sort((a,b)=>a.localeCompare(b,'ko')).forEach(n=>{const o=document.createElement('option');o.value=n;o.textContent=n;sel.appendChild(o)})}if(sel)sel.value=c.names.indexOf(mSel)>=0?mSel:'';
    const vs=new Set([...auto,...Object.keys(marks).filter(n=>marks[n]===1)].filter(n=>c.names.indexOf(n)>=0)),ws=Object.keys(marks).filter(n=>marks[n]===2&&!vs.has(n));
    $('tvmct').textContent=T('다녀온 곳 {a} · 가고 싶은 곳 {b}',{a:vs.size,b:ws.length});
    const st=$('tvmst');if(st){if(!mSel)st.textContent=T('지도를 누르거나 목록에서 골라요.');else st.textContent=mSel+' · '+(vs.has(mSel)?T('다녀온 곳')+(auto.has(mSel)?' ('+T('여행 기록에서')+')':''):ws.indexOf(mSel)>=0?T('가고 싶은 곳'):T('아직 표시 안 함'))}
    document.querySelectorAll('#tvb [data-mk]').forEach(b=>b.disabled=!mSel)};
  if(MAPC[mp])return go2();
  svgText(mp==='w'?'world':'korea').then(txt=>{if(!txt)return;const doc=new DOMParser().parseFromString(txt,'image/svg+xml'),sv=doc.documentElement;if(!sv||sv.nodeName!=='svg')return;sv.querySelectorAll('script,foreignObject').forEach(x=>x.remove());sv.removeAttribute('width');sv.removeAttribute('height');
    sv.querySelectorAll('path[id]').forEach(p=>p.removeAttribute('id'));const el=document.importNode(sv,true);MAPC[mp]={el,names:[...el.querySelectorAll('path[data-name]')].map(p=>p.getAttribute('data-name'))};go2()})}
/* ---------- 3단계 (2026-12-16): 꾸미기 — 캐리어 스티커·키링/네임택, 여행 일기 사진 프레임·스티커 ----------
   동생 원본 그대로: 여행 스티커 50종(travel/st), 공용 음식·식기·사진 프레임(deco/ — 일기·바디노트도 같이 쓸 수 있게), 키링 8·네임택 5(travel/).
   저장은 원본 파일 이름 · 글자 칸 · 좌표 · 회전 · 크기만. 캐리어 좌표는 도안(168×164)의 스티커 자리 safe 안 비율이라 방을 바꿔도 그대로예요. */
const CW=168,CH=164,SAFE=[43,61,76,60],CASE={W:CW,H:CH,area:SAFE};
const STK=[['move','탈것',8],['gear','여행 소지품',8],['nature','자연',8],['place','장소',6],['route','길·표지',5],['mail','우편',5],['form','기록 양식',10],['food','음식',20],['table','식기',10]];
/* 그림 스티커 90종(2026-12-20 동생 passport-lettered, travel/pp/*.webp): 여권·캐리어는 이것만, 일기는 예전 그대로 */
const PPK=[['pp-room','방 소품',40],['pp-travel','여행',25],['pp-deco','감성 꾸미기',25]];
const isPP=s=>/^pp-(room|travel|deco)-\d\d$/.test(s||'');
/* 예전 선 그림 스티커는 여권·캐리어 고르는 칸에서 뺐어요(이미 붙인 건 그대로 보이고 뗄 수 있어요). 다시 보려면 window.CTW_OLD_STICKERS=1 */
const palCats=()=>V.v==='pass'?PPK:V.v==='deco'?(window.CTW_OLD_STICKERS?PPK.concat(STK):PPK):STK;
const stIds=c=>{const g=PPK.concat(STK).find(x=>x[0]===c)||STK[0];return Array.from({length:g[2]},(_,i)=>/^pp-/.test(c)?c+'-'+P2(i+1):c+(c==='form'?String(i+1):P2(i+1)))};
const stName=s=>/^(food|table|frame)/.test(s)?'deco/'+s:'st/'+s;
const stFile=s=>isPP(s)?'travel/pp/'+s.slice(3)+'.webp?v=1':(/^(food|table|frame)/.test(s)?'deco/':'travel/st/')+s+'.svg?v=1';
const CHARMS=['charm1','charm2','charm3','charm4','charm5','charm6','charm7','charm8','tag1','tag2','tag3','tag4','tag5'];
const DECO=()=>{const t=TV();if(!t.deco||typeof t.deco!=='object')t.deco={};if(!Array.isArray(t.deco.st))t.deco.st=[];return t.deco};
const MAXC=12,MAXD=10;
const BD={sel:null,pc:'move'};
function pos(it,o){const a=o.area;return {l:(a[0]+it.x*a[2])/o.W*100,t:(a[1]+it.y*a[3])/o.H*100,w:it.w*a[2]/o.W*100}}
const skStyle=(it,o)=>{const p=pos(it,o);return 'left:'+p.l.toFixed(2)+'%;top:'+(o.cq?(p.t*o.H/o.W).toFixed(2)+'cqw':p.t.toFixed(2)+'%')+';width:'+p.w.toFixed(2)+'%;transform:translate(-50%,-50%) rotate('+(+it.r||0)+'deg)'};
/* 영수증 스티커(form4) ↔ 가계부 (동생 03 가이드): 이어 두면 그 여행(일기면 그 날) 가계부 숫자로 저절로 바뀌어요. 직접 고치면 끊겨요 */
function receiptF(it){const L=it&&it.s==='form4'&&it.link;if(!L)return null;const t=trip(L.t);if(!t)return null;const ex=((t.money&&t.money.ex)||[]).filter(e=>!L.d||e.date===L.d),sum=ex.reduce((a,e)=>a+(+e.krw||0),0);
  if(L.d){const nm=ex.map(e=>e.memo||T(catN(e.cat))).filter(Boolean);let l1=nm.slice(0,2).join(' · ');if(nm.length>2)l1+=' …';return {line1:l1||fmtD(L.d),line2:fmtD(L.d)+' · '+T('{n}건',{n:ex.length}),line3:T('합계')+' '+won(sum)}}
  return {line1:t.title||T('나의 여행'),line2:nights(t)+' · '+T('{n}건',{n:ex.length}),line3:T('합계')+' '+won(sum)}}
/* 캐리어 영수증이 이어질 여행: 지금 여행 중인 것, 없으면 가장 최근에 떠난 것 */
function curTrip(){const L=TV().trips;if(!L.length)return null;const td=key(new Date()),now=L.filter(t=>!t.done&&t.start<=td&&td<=(t.end||t.start));const t=now[0]||L.slice().sort((a,b)=>(b.start||'').localeCompare(a.start||''))[0];return t?{t:t.id}:null}
const itemHtml=(it,o)=>'<div class="tvsk'+(BD.sel===it.id?' on':'')+'" data-sk="'+esc(it.id)+'" style="'+skStyle(it,o)+'">'+(it.ph?(it.fr==='none'?'<span class="tvphp"><img alt="" draggable="false" data-tph="'+esc(it.ph)+'"></span>':'<span class="tvph" data-ph="'+esc(it.ph)+'" data-fr="'+esc(it.fr||'frame5')+'"></span>'):it.m?'<img class="tvpng" alt="" draggable="false" src="'+((mskOK()||{})[it.m]||'')+'">':isPP(it.s)?'<img class="tvpng" alt="" draggable="false" src="'+stFile(it.s)+'">':svg(stName(it.s),receiptF(it)||it.f||{},'tvsv'))+'</div>';
/* 키링·네임택: 위 고리 가운데를 손잡이 오른쪽(116,18)에, 폭 40 (동생 가이드 35~45) */
const charmHtml=d=>d.charm&&CHARMS.indexOf(d.charm)>=0?'<div class="tvcharm" style="left:'+(96/CW*100).toFixed(2)+'%;top:'+(16/CH*100).toFixed(2)+'%;width:'+(40/CW*100).toFixed(2)+'%">'+svg(d.charm,{name:d.tag||TV().passport.nick||T('나의 가방')},'tvsv')+'</div>':'';
const caseImg=on=>{const s=caseSrc()||'room2/tcase.png';return s.replace(/tcase0?\.png/,on?'tcase0.png':'tcase.png')};
/* 방의 캐리어에도 꾸민 그대로 (스티커 층은 누르는 걸 막지 않아요) */
function caseDeco(){try{const A=window.CTWRoom;if(!A||!A.L||typeof R==='undefined'||!R)return;const f=A.L.find(q=>q.k==='tcase');if(!f||!f.el)return;const tv=R.travel||{},d=tv.deco||{},st=Array.isArray(d.st)?d.st:[];
  const im=f.el.querySelector('img.fuimg')||(f.el.tagName==='IMG'?f.el:null),want=d.charm?'tcase0.png':'tcase.png';if(im&&im.getAttribute('src')&&im.getAttribute('src').indexOf(want)<0&&/tcase0?\.png/.test(im.getAttribute('src')))im.src=im.getAttribute('src').replace(/tcase0?\.png/,want);
  if(f.el.tagName==='IMG')return;const sig=JSON.stringify([st,st.map(receiptF),d.charm||'',d.tag||'',(tv.passport||{}).nick||'']);let ly=f.el.querySelector(':scope>.tvroomdeco');if(f.el.dataset.tvd===sig&&(ly||(!st.length&&!d.charm)))return;
  f.el.dataset.tvd=sig;if(ly)ly.remove();if(!st.length&&!d.charm)return;ly=document.createElement('div');ly.className='tvroomdeco';ly.setAttribute('aria-hidden','true');
  const keep=BD.sel;BD.sel=null;ly.innerHTML=st.map(it=>itemHtml(it,CASE)).join('')+charmHtml(d);BD.sel=keep;f.el.appendChild(ly);fillSvg(ly)}catch(e){}}
setInterval(caseDeco,1500);setTimeout(caseDeco,800);
/* 사진(여행 일기): 폰 사진을 한 번 다시 그려(1280px JPEG, 사진 정보 빼고) IndexedDB `tv_…`에, 기록엔 id만 */
const PHC={};const getTvPh=id=>PHC[id]?Promise.resolve(PHC[id]):(window.idbGet?idbGet('tv_'+id):Promise.resolve(null)).then(v=>{if(v)PHC[id]=v;return v}).catch(()=>null);
async function shrinkImg(file,max,q){const url=URL.createObjectURL(file);try{const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url});const sc=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*sc));c.height=Math.max(1,Math.round(im.naturalHeight*sc));c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)}finally{URL.revokeObjectURL(url)}}
async function addTvPh(file,max){const u=await shrinkImg(file,max||1280,max?.8:.85),id='p'+uid();await idbSet('tv_'+id,u);PHC[id]=u;return id}
const delTvPh=id=>{if(!id)return;delete PHC[id];try{idbDel('tv_'+id).catch(()=>{})}catch(e){}};
const tripPhs=t=>[...new Set(Object.values(t.diary||{}).flatMap(d=>d?(d.deco||[]).filter(x=>x.ph).map(x=>x.ph).concat(d.ph||[]):[]).concat((t.food||[]).map(f=>f.ph).filter(Boolean)))];
/* 같은 사진이 앨범·페이지·대표 사진 어디에도 안 쓰일 때만 폰에서 지워요 */
const phUsed=(t,id)=>t.cph===id||(t.shop||[]).some(x=>x.ph===id)||(t.food||[]).some(f=>f.ph===id)||Object.values(t.diary||{}).some(d=>d&&((d.ph||[]).indexOf(id)>=0||(d.deco||[]).some(x=>x.ph===id)));
const dropPh=(t,id)=>{if(id&&!phUsed(t,id))delTvPh(id)};
function fillThumbs(host){host.querySelectorAll('img[data-tph]').forEach(im=>getTvPh(im.dataset.tph).then(u=>{if(u&&im.isConnected)im.src=u}))}
function pick(cb,many){const f=document.createElement('input');f.type='file';f.accept='image/*';if(many)f.multiple=true;f.style.display='none';document.body.appendChild(f);f.onchange=()=>{const L=[...(f.files||[])];f.remove();if(L.length)cb(many?L:L[0])};f.click()}
/* 프레임: data-photo=mask 경로를 고유한 clipPath로 복사 → 사진을 slice로 채우고 → 그 위에 테두리 */
function framePhotos(host){host.querySelectorAll('.tvph[data-ph]').forEach(el=>{const id=el.dataset.ph,fr=el.dataset.fr||'frame5';
  Promise.all([getTvPh(id),svgText('deco/'+fr)]).then(([u,txt])=>{if(!txt||!el.isConnected)return;const doc=new DOMParser().parseFromString(txt,'image/svg+xml'),s0=doc.documentElement;if(!s0||s0.nodeName!=='svg')return;s0.querySelectorAll('script,foreignObject').forEach(x=>x.remove());
    const sv=document.importNode(s0,true);sv.removeAttribute('width');sv.removeAttribute('height');sv.setAttribute('aria-hidden','true');const m=sv.querySelector('[data-photo="mask"]');el.replaceChildren(sv);if(!m)return;
    const NS='http://www.w3.org/2000/svg',cid='tvc'+uid(),defs=document.createElementNS(NS,'defs'),cp=document.createElementNS(NS,'clipPath'),p=document.createElementNS(NS,'path');cp.setAttribute('id',cid);p.setAttribute('d',m.getAttribute('d')||'');cp.appendChild(p);defs.appendChild(cp);
    let bb={x:0,y:0,width:120,height:120};try{const b=m.getBBox();if(b.width&&b.height)bb=b}catch(e){}
    let im;if(u){im=document.createElementNS(NS,'image');im.setAttribute('href',u);im.setAttribute('preserveAspectRatio','xMidYMid slice')}else{im=document.createElementNS(NS,'rect');im.setAttribute('fill','#e7ded3')}
    ['x','y','width','height'].forEach(k=>im.setAttribute(k,bb[k]));im.setAttribute('clip-path','url(#'+cid+')');sv.insertBefore(im,sv.firstChild);sv.insertBefore(defs,sv.firstChild)})})}
/* 꾸미기 판 */
function boardHtml(o,bg,items,cls){return '<div class="tvstage '+(cls||'')+'" style="aspect-ratio:'+o.W+'/'+o.H+'">'+bg+'<div class="tvlay">'+items.map(it=>itemHtml(it,o)).join('')+'</div></div>'}
function palette(){const C=palCats();if(!C.some(x=>x[0]===BD.pc))BD.pc=C[0][0];const c=BD.pc;return '<div class="tvtabs tvpct">'+C.map(([q,n])=>'<button type="button" data-pc="'+q+'" class="'+(c===q?'on':'')+'">'+T(n)+'</button>').join('')+'</div><div class="tvpal">'+stIds(c).map(s=>'<button type="button" data-add="'+s+'" aria-label="'+T('스티커 붙이기')+'"><img alt="" loading="lazy" src="'+stFile(s)+'"></button>').join('')+'</div>'}
function bindBoard(o){const b=B(),st=b.querySelector('.tvstage'),tool=$('tvtool');if(!st)return;
  const find=()=>o.items().find(x=>x.id===BD.sel),elOf=id=>st.querySelector('.tvsk[data-sk="'+id+'"]');
  const mark=()=>st.querySelectorAll('.tvsk').forEach(x=>x.classList.toggle('on',x.dataset.sk===BD.sel));
  const restyle=it=>{const e=elOf(it.id);if(e)e.setAttribute('style',skStyle(it,o))};
  let lt=0;
  const tl=()=>{const it=find();if(!tool)return;if(!it){tool.innerHTML='<p class="tvsub l">'+T(o.hint)+'</p>';return}
    /* 2026-12-20 지희: 「N번째 줄」 글자 칸과 「가계부 숫자 넣기」 단추는 일단 숨겨 둬요(뭔지 알기 어려워서). 적어 둔 글자·가계부 연결은 그대로 남고, 다시 켜려면 window.CTW_FORM_TOOLS=1 */
    const FT=!!window.CTW_FORM_TOOLS,isF=FT&&it.s&&/^form/.test(it.s)&&!it.link,isR=FT&&it.s==='form4'&&o.ctx;
    tool.innerHTML='<div class="tvtl"><button type="button" data-tl="l" aria-label="'+T('왼쪽으로 돌리기')+'">↺</button><button type="button" data-tl="r" aria-label="'+T('오른쪽으로 돌리기')+'">↻</button><button type="button" data-tl="m" aria-label="'+T('작게')+'">－</button><button type="button" data-tl="p" aria-label="'+T('크게')+'">＋</button><button type="button" data-tl="f">'+T('맨 앞으로')+'</button><span></span><button type="button" class="tvdel" data-tl="x">'+T('떼기')+'</button></div>'
      +(isR?'<div class="tvrow tvrc"><button type="button" class="'+(it.link?'tvcn':'tvok')+'" data-tl="rc">'+(it.link?T('가계부와 잇기 끊기'):T('가계부 숫자 넣기'))+'</button>'+(it.link?'<small>'+T('가계부 숫자로 저절로 바뀌어요')+'</small>':'')+'</div>':'')
      +(isF?'<div class="tvform">'+[1,2,3].map(i=>'<label class="tvf"><span>'+T('{n}번째 줄',{n:i})+'</span><input data-ln="line'+i+'" maxlength="24" value="'+esc((it.f||{})['line'+i]||'')+'" placeholder="'+T('비워 두면 예시 글자')+'"></label>').join('')+'</div>':'')
      +(it.ph?'<div class="tvcov tvfrs">'+(o.cq?'<button type="button" data-fr="none" class="tvfr0'+(it.fr==='none'?' on':'')+'">'+T('없음')+'</button>':'')+[1,2,3,4,5].map(i=>'<button type="button" data-fr="frame'+i+'" class="'+((it.fr||'frame5')==='frame'+i?'on':'')+'"><img alt="" src="deco/frame'+i+'.svg?v=1"></button>').join('')+'</div><div class="tvrow"><span></span><button type="button" class="tvcn" data-tl="ph">'+T('사진 바꾸기')+'</button></div>':'');
    tool.querySelectorAll('[data-tl]').forEach(x=>x.onclick=()=>{const it=find();if(!it)return;const k=x.dataset.tl;
      if(k==='l'||k==='r'){it.r=((+it.r||0)+(k==='l'?-15:15)+540)%360-180;restyle(it);o.save()}
      else if(k==='m'||k==='p'){it.w=Math.max(.1,Math.min(1.3,+(it.w*(k==='p'?1.15:1/1.15)).toFixed(3)));restyle(it);o.save()}
      else if(k==='f'){const L=o.items(),i=L.indexOf(it);L.splice(i,1);L.push(it);o.save();o.redraw()}
      else if(k==='rc'){if(it.link){const f=receiptF(it);if(f)it.f=f;delete it.link}else{const c=o.ctx();if(!c){toast(T('먼저 여행을 만들어 주세요'));return}it.link=c;delete it.f}o.save();o.redraw()}
      else if(k==='x'){const go2=()=>{const L=o.items(),i=L.indexOf(it);if(i>=0)L.splice(i,1);BD.sel=null;o.save();if(it.ph)(o.drop||delTvPh)(it.ph);o.redraw()};/* 사진은 한 번 더 눌러야 떼요(폰에 다시 안 남아서) */if(it.ph)arm(x,go2,T('한 번 더 누르면 사진을 떼요'));else go2()}
      else if(k==='ph')pick(async fl=>{try{const id=await addTvPh(fl),old=it.ph;it.ph=id;o.save();(o.drop||delTvPh)(old);o.redraw()}catch(e){toast(T('사진을 못 읽었어요'))}})});
    tool.querySelectorAll('[data-ln]').forEach(x=>x.addEventListener('input',()=>{const it=find();if(!it)return;it.f=it.f||{};const v=x.value.trim();if(v)it.f[x.dataset.ln]=v;else delete it.f[x.dataset.ln];if(!Object.keys(it.f).length)delete it.f;
      const e=elOf(it.id),tx=e&&e.querySelector('[data-field="'+x.dataset.ln+'"]');if(tx&&v)tx.textContent=v;clearTimeout(lt);lt=setTimeout(()=>{o.save();if(!v){const sp=e&&e.querySelector('.tvsv');if(sp){sp.dataset.f=JSON.stringify(it.f||{});sp.innerHTML='';fillSvg(e)}}},500)}));
    tool.querySelectorAll('[data-fr]').forEach(x=>x.onclick=()=>{const it=find();if(!it)return;it.fr=x.dataset.fr;o.save();o.redraw()})};
  st.onpointerdown=e=>{const el=e.target.closest('.tvsk');if(!el){if(BD.sel){BD.sel=null;mark();tl()}return}const it=o.items().find(x=>x.id===el.dataset.sk);if(!it)return;e.preventDefault();if(BD.sel!==it.id){BD.sel=it.id;mark();tl()}
    const r=st.getBoundingClientRect(),a=o.area,sx=e.clientX,sy=e.clientY,x0=it.x,y0=it.y;let mv=false;try{st.setPointerCapture(e.pointerId)}catch(_){}
    const yS=o.cq?r.width*a[3]/o.W:r.height*a[3]/o.H,yM=o.cq?Math.max(1,r.height/yS):1;
    st.onpointermove=ev=>{if(!mv&&Math.abs(ev.clientX-sx)+Math.abs(ev.clientY-sy)<4)return;mv=true;it.x=+Math.max(0,Math.min(1,x0+(ev.clientX-sx)/(r.width*a[2]/o.W))).toFixed(4);it.y=+Math.max(0,Math.min(yM,y0+(ev.clientY-sy)/yS)).toFixed(4);restyle(it)};
    st.onpointerup=st.onpointercancel=()=>{st.onpointermove=st.onpointerup=st.onpointercancel=null;if(mv)o.save()}};
  b.querySelectorAll('[data-pc]').forEach(x=>x.onclick=()=>{BD.pc=x.dataset.pc;const p=b.querySelector('.tvpwrap');if(p){p.innerHTML=palette();bindPal()}});
  const bindPal=()=>{b.querySelectorAll('[data-pc]').forEach(x=>x.onclick=()=>{BD.pc=x.dataset.pc;const p=b.querySelector('.tvpwrap');if(p){p.innerHTML=palette();bindPal()}});
    b.querySelectorAll('[data-add]').forEach(x=>x.onclick=()=>{const L=o.items();if(L.length>=o.max){toast(T('스티커는 {n}개까지 붙일 수 있어요',{n:o.max}));return}const s=x.dataset.add,it={id:uid(),s,x:+(.3+Math.random()*.4).toFixed(3),y:o.spawnY?o.spawnY():+(.3+Math.random()*.4).toFixed(3),w:/^form/.test(s)?o.wf:o.ws,r:0};if(s==='form4'&&o.ctx){const c=o.ctx();if(c)it.link=c}L.push(it);BD.sel=it.id;o.save();o.redraw()})};
  bindPal();tl()}
function rDeco(){const d=DECO(),bg='<img class="tvcase" alt="" src="'+esc(caseImg(!!d.charm))+'"><div class="tvsafe" style="left:'+(SAFE[0]/CW*100).toFixed(2)+'%;top:'+(SAFE[1]/CH*100).toFixed(2)+'%;width:'+(SAFE[2]/CW*100).toFixed(2)+'%;height:'+(SAFE[3]/CH*100).toFixed(2)+'%"></div>'+charmHtml(d);
  return bk(T('수첩'),{v:'home'})+'<h2 class="tvh">'+T('캐리어 꾸미기')+'</h2>'+boardHtml(CASE,bg,d.st,'case')+'<div id="tvtool"></div>'
    +'<h3 class="tvh3">'+T('스티커')+' <small>'+d.st.length+' / '+MAXC+'</small></h3><div class="tvpwrap">'+palette()+'</div>'
    +'<h3 class="tvh3">'+T('키링 · 네임택')+'</h3><div class="tvcharms"><button type="button" data-ch="" class="'+(d.charm?'':'on')+'">'+T('처음 그대로')+'</button>'+CHARMS.map(c=>'<button type="button" data-ch="'+c+'" class="'+(d.charm===c?'on':'')+'"><img alt="" src="travel/'+c+'.svg?v=1"></button>').join('')+'</div>'
    +(/^tag/.test(d.charm||'')?'<label class="tvf"><span>'+T('네임택에 적을 별명')+'</span><input id="tvtg" maxlength="10" value="'+esc(d.tag||'')+'" placeholder="'+esc(TV().passport.nick||T('나의 가방'))+'"></label>':'')
    +'<p class="tvnote">'+T('꾸민 캐리어는 방에서도 그대로 보여요. 네임택엔 별명만 적어요(주소·전화번호는 적지 않아요).')+'</p>'}
const pageO={W:300,H:220,area:[0,0,300,220]};
/* 2026-12-29 지희 「따로 빼지 말고 일기장처럼」: 여행 일기 사진·스티커는 줄 노트 위에 바로. 예전 판 좌표 그대로(폭 기준 cqw), 아래로는 글 길이만큼 */
const pageF={W:300,H:220,area:[0,0,300,220],cq:1};
/* 지출 적기(가계부·여행 일지 「오늘 쓴 돈」 같이 써요) */
function finish(t){t.done=true;t.doneAt=Date.now();delete t.step;save();go({v:'pass',id:t.id,fin:1})}
/* ---------- 묶기 ---------- */
function delTrip(t){const tv=TV();tripPhs(t).forEach(delTvPh);tv.trips=tv.trips.filter(x=>x.id!==t.id);(Array.isArray(tv.visits)?tv.visits:[]).forEach(v=>{if(v&&v.trip===t.id)delete v.trip});save()}
/* 여행 카드 꾹 누르기 → 지울까요? (2026-12-25 지희) */
function askDel(t){const o=document.createElement('div');o.className='tvdlg';o.innerHTML='<div class="tvdlgb" role="dialog" aria-modal="true"><b>'+T('「{t}」 여행을 지울까요?',{t:esc(t.title||T('나의 여행'))})+'</b><p>'+T('일정·일기·사진·가계부가 함께 지워지고 되돌릴 수 없어요.')+'</p><div class="tvrow"><button type="button" class="tvcn" data-x>'+T('그만두기')+'</button><button type="button" class="tvdel" data-ok>'+T('지우기')+'</button></div></div>';
  const close=()=>o.remove();o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-x]'))close();else if(e.target.closest('[data-ok]')){close();delTrip(t);render();try{toast(T('여행을 지웠어요'))}catch(x){}}});(document.getElementById('svTV')||document.body).appendChild(o);o.querySelector('[data-x]').focus()}
function armPress(el,fn){let tm=0,x0=0,y0=0,fired=false;const clr=()=>{clearTimeout(tm);tm=0};
  el.addEventListener('pointerdown',e=>{fired=false;x0=e.clientX;y0=e.clientY;clr();tm=setTimeout(()=>{tm=0;fired=true;try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}fn()},600)});
  el.addEventListener('pointermove',e=>{if(tm&&Math.hypot(e.clientX-x0,e.clientY-y0)>10)clr()});['pointerup','pointercancel','pointerleave'].forEach(n=>el.addEventListener(n,clr));
  el.addEventListener('contextmenu',e=>e.preventDefault());el.addEventListener('click',e=>{if(fired){e.preventDefault();e.stopImmediatePropagation();fired=false}},true)}
function arm(btn,fn,lab){if(btn.classList.contains('arm')){fn();return}const o=btn.innerHTML;btn.classList.add('arm');btn.textContent=lab||T('한 번 더 누르면 지워요');setTimeout(()=>{if(btn.isConnected){btn.classList.remove('arm');btn.innerHTML=o}},3000)}
function bind(){const b=B();
  b.querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>{try{go(JSON.parse(x.dataset.go))}catch(e){}});
  b.querySelectorAll('.tvpp[data-tid]').forEach(x=>{const t=trip(x.dataset.tid);if(t)armPress(x,()=>askDel(t))});
  if(V.v==='form'){const up=()=>{edit.title=$('tvti').value;edit.country=$('tvco').value;edit.cities=$('tvci').value;edit.start=$('tvst').value;edit.end=$('tven').value;edit.people=$('tvpe').value};
    ['tvti','tvco','tvci','tvst','tven','tvpe'].forEach(i=>$(i).addEventListener('input',up));
    b.querySelectorAll('[data-cov]').forEach(x=>x.onclick=()=>{up();edit.cover=x.dataset.cov;render()});
    if($('tvcovb'))$('tvcovb').onclick=()=>{up();V.cov=1;render()};
    b.querySelectorAll('[data-sh]').forEach(x=>x.onclick=()=>{up();edit.shift=x.dataset.sh;$('tvsv').click()});
    $('tvsv').onclick=()=>{up();const f=edit,ti=f.title.trim()||f.cities.trim()||f.country.trim();if(!ti){toast(T('어디로 가는지 적어 주세요'));$('tvci').focus();return}if(!f.start){toast(T('출발일을 골라 주세요'));return}if(f.end&&f.end<f.start){toast(T('도착일이 출발일보다 빨라요'));return}
      const t=TV();let x=V.id&&trip(V.id);const isNew=!x;
      /* 날짜를 바꾸면: 적어 둔 갈 곳·일기·쓴 돈·예약을 같이 옮길지 물어요(1일차는 새 1일차로) */
      if(!isNew&&(x.start!==f.start||(x.end||x.start)!==(f.end||f.start))&&hasDated(x)&&!f.shift){f.ask=1;render();const q=$('tvshq');if(q)q.scrollIntoView({block:'center'});return}
      if(!isNew&&f.shift==='y')shiftTrip(x,f.start,f.end||f.start);
      if(!x){x={id:'t'+uid(),pack:[],plan:{},done:false,step:2};t.trips.push(x)}
      x.title=ti;x.country=f.country.trim();x.cities=f.cities.trim();x.start=f.start;x.end=f.end||f.start;x.people=f.people.trim();x.cover=f.cover||x.cover||'cover'+(1+hash(x.id)%8);save();go({v:'trip',id:x.id})}}
  if(V.v==='trip'){const t=trip(V.id);
    if($('tvfin'))$('tvfin').onclick=e=>arm(e.currentTarget,()=>finish(t),T('한 번 더 누르면 여행을 마쳐요'));
    if($('tvun'))$('tvun').onclick=()=>{t.done=false;delete t.doneAt;save();render()};
    if($('tvdl'))$('tvdl').onclick=e=>arm(e.currentTarget,()=>{delTrip(t);go({v:'home'})})}
  if(V.v==='home'&&$('tvhpe'))$('tvhpe').onclick=()=>{go({v:'pass'});edit='pass';render()};
  if(V.v==='pack'||V.v==='bag'){const t=trip(V.id);if(!t)return;const pk=t.pack;
    b.querySelectorAll('[data-ck]').forEach(x=>x.onclick=()=>{const it=pk.find(y=>y.id===x.dataset.ck);if(it){it.ok=!it.ok;save();render()}});
    b.querySelectorAll('[data-rm]').forEach(x=>x.onclick=()=>{t.pack=pk.filter(y=>y.id!==x.dataset.rm);save();render()});
    const add=()=>{const v=$('tvpi').value.trim();if(!v)return;v.split(/[,，\n]/).map(s=>s.trim()).filter(Boolean).forEach(s=>pk.push({id:uid(),t:s,ok:false}));save();render();const i=$('tvpi');if(i)i.focus()};
    b.querySelectorAll('[data-ps]').forEach(x=>x.onclick=()=>{V.ps=x.dataset.ps;V.pay=null;render()});
    if(V.ps==='shop'){bindShop(b,t);return}
    $('tvpa').onclick=add;$('tvpi').onkeydown=e=>{if(e.key==='Enter')add()};
    if($('tvpb'))$('tvpb').onclick=()=>{basic(t).forEach(s=>pk.push({id:uid(),t:T(s),ok:false}));save();render()};
    if($('tvpp'))$('tvpp').onclick=()=>{const prev=TV().trips.filter(x=>x.id!==t.id&&(x.pack||[]).length).sort((a,c)=>(c.start||'').localeCompare(a.start||''))[0];if(!prev)return;const have=new Set(pk.map(x=>x.t));let n=0;prev.pack.forEach(x=>{if(!have.has(x.t)){pk.push({id:uid(),t:x.t,ok:false});n++}});save();render();toast(T('{n}개를 불러왔어요 (체크는 비워요)',{n}))}}
  if(V.v==='plan'){const t=trip(V.id),ds=days(t),k=ds[dayI];if(!t.plan||typeof t.plan!=='object')t.plan={};const L=t.plan[k]||[];
    $('tvdp').onclick=()=>{dayI--;edit=null;render()};$('tvdn').onclick=()=>{dayI++;edit=null;render()};
    if($('tvpn'))$('tvpn').onclick=()=>{edit={id:'new',kind:'see'};render();const i=$('tvpx');if(i)i.focus()};
    b.querySelectorAll('[data-pe]').forEach(x=>x.onclick=()=>{edit={id:x.dataset.pe};render()});
    b.querySelectorAll('[data-kind]').forEach(x=>x.onclick=()=>b.querySelectorAll('[data-kind]').forEach(y=>y.classList.toggle('on',y===x)));
    if($('tvpmap'))$('tvpmap').onclick=()=>{const f=b.querySelector('.tvpurl'),on=f.hidden;f.hidden=!on;edit.map=on;$('tvpmap').classList.toggle('on',on);$('tvpmap').setAttribute('aria-expanded',on);if(on)$('tvpu').focus()};
    if($('tvps')){const it=edit.id==='new'?null:L.find(x=>x.id===edit.id),i=it?L.indexOf(it):-1;
      $('tvpc').onclick=()=>{edit=null;render()};
      $('tvps').onclick=()=>{const tx=$('tvpx').value.trim();if(!tx){toast(T('할 일이나 장소를 적어 주세요'));return}const url=$('tvpu').value.trim();if(url&&!/^https:\/\//.test(url)){toast(T('지도 링크는 https:// 로 시작해야 해요'));return}
        const o=it||{id:uid()};o.time=$('tvpt').value;o.t=tx;o.kind=(b.querySelector('[data-kind].on')||{dataset:{}}).dataset.kind||'etc';if(url)o.url=url;else delete o.url;const me=$('tvpme')?$('tvpme').value.trim():'';if(me)o.memo=me;else delete o.memo;if($('tvpok'))o.ok=$('tvpok').checked;if(!it){L.push(o);t.plan[k]=L;if(o.time)L.sort((a,c)=>(a.time||'99').localeCompare(c.time||'99'))}save();edit=null;render()};
      if($('tvpd'))$('tvpd').onclick=e=>arm(e.currentTarget,()=>{L.splice(i,1);if(!L.length)delete t.plan[k];save();edit=null;render()});
      if($('tvpup'))$('tvpup').onclick=()=>{[L[i-1],L[i]]=[L[i],L[i-1]];save();render()};
      if($('tvpdn'))$('tvpdn').onclick=()=>{[L[i+1],L[i]]=[L[i],L[i+1]];save();render()}}}
  if(V.v==='pass'){const p=TV().passport;
    if($('tvpe2'))$('tvpe2').onclick=()=>{edit='pass';render()};
    b.querySelectorAll('[data-pp]').forEach(x=>x.onclick=()=>{p.nick=$('tvnk').value.trim();p.design=x.dataset.pp;save();render()});
    if($('tvpsv'))$('tvpsv').onclick=()=>{p.nick=$('tvnk').value.trim();save();edit=null;BD.sel=null;V.pal=0;render()};
    if($('tvnk'))$('tvnk').addEventListener('input',()=>{const v=$('tvnk').value.trim()||T('여행자');b.querySelectorAll('.tvpcn').forEach(x=>{x.textContent=v})});
    if(edit==='pass'&&$('tvtool')){let tmp=null;/* 보기만 해서는 빈 칸을 만들지 않아요 */
      const items=()=>Array.isArray(p.deco)?p.deco:(tmp||(tmp=[])),keep=()=>{const L=items();if(L.length)p.deco=L;else delete p.deco};
      const rr=()=>{if($('tvnk'))p.nick=$('tvnk').value.trim();keep();save();render()};
      bindBoard({W:PASSO.W,H:PASSO.H,area:PASSO.area,max:MAXCV,ws:.3,wf:.62,hint:'사진이나 스티커를 붙이고, 눌러 고른 뒤 끌어 옮겨요.',items,save:()=>{keep();save()},redraw:rr});
      $('tvaddph').onclick=()=>pick(async fl=>{try{const L=items();if(L.filter(x=>x.ph).length>=MAXPP){toast(T('표지 사진은 세 장까지예요'));return}if(L.length>=MAXCV){toast(T('스티커는 {n}개까지 붙일 수 있어요',{n:MAXCV}));return}
        const id=await addTvPh(fl),it={id:uid(),ph:id,fr:'frame3',x:.5,y:.4,w:.5,r:0};L.push(it);BD.sel=it.id;rr()}catch(e){toast(T('사진을 못 읽었어요'))}});
      $('tvpalt').onclick=()=>{V.pal=!V.pal;rr()}}}
  const dnav=()=>{if($('tvdp'))$('tvdp').onclick=()=>{diaryFlush();dayI--;edit=null;render()};if($('tvdn'))$('tvdn').onclick=()=>{diaryFlush();dayI++;edit=null;render()}};
  if(V.v==='book'){const t=trip(V.id);if(!Array.isArray(t.book))t.book=[];
    const rd=()=>{const d=edit.d,v=i=>$(i)?$(i).value.trim():undefined;d.name=v('tvbn');d.date=v('tvbd');d.t1=v('tvb1');d.memo=v('tvbm');['from','to','date2','t2'].forEach((k,i)=>{const x=v(['tvbf','tvbt','tvbd2','tvb2'][i]);if(x!==undefined)d[k]=x;else delete d[k]})};
    if($('tvbord'))$('tvbord').onclick=()=>{bookOrd=!bookOrd;render()};
    b.querySelectorAll('[data-bup],[data-bdn]').forEach(x=>x.onclick=()=>{bookMove(t,x.dataset.bup||x.dataset.bdn,x.dataset.bup?-1:1);render()});
    if($('tvbadd'))$('tvbadd').onclick=()=>{edit={id:'new',d:{kind:'flight'}};render();const i=$('tvbn');if(i)i.focus()};
    b.querySelectorAll('[data-bnew]').forEach(x=>x.onclick=()=>{edit={id:'new',slot:x.dataset.bnew,d:{kind:x.dataset.bnew}};render();const i=$('tvbn');if(i)i.focus()});
    b.querySelectorAll('[data-be]').forEach(x=>x.onclick=()=>{const it=t.book.find(y=>y.id===x.dataset.be);if(it){edit={id:it.id,d:JSON.parse(JSON.stringify(it))};render()}});
    b.querySelectorAll('[data-bk]').forEach(x=>x.onclick=()=>{rd();edit.d.kind=x.dataset.bk;render()});
    if($('tvbs')){$('tvbc').onclick=()=>{edit=null;render()};
      $('tvbs').onclick=()=>{rd();const d=edit.d;if(!d.name&&!d.from&&!d.to){toast(T('이름이나 장소를 적어 주세요'));return}if(d.kind==='stay'&&d.date2&&d.date&&d.date2<d.date){toast(T('체크아웃이 체크인보다 빨라요'));return}
        Object.keys(d).forEach(k=>{if(d[k]===''||d[k]==null)delete d[k]});if(edit.id==='new'){d.id=uid();if(t.book.some(x=>typeof x.o==='number'))d.o=Math.max(...t.book.map(x=>typeof x.o==='number'?x.o:-1))+1;t.book.push(d)}else{const i=t.book.findIndex(y=>y.id===edit.id);if(i>=0)t.book[i]=Object.assign({id:edit.id},d)}save();edit=null;render()};
      if($('tvbx'))$('tvbx').onclick=e=>arm(e.currentTarget,()=>{t.book=t.book.filter(y=>y.id!==edit.id);save();edit=null;render()})}}
  if(V.v==='diary'){const t=trip(V.id);dnav();
    const later=()=>{clearTimeout(dT);dT=setTimeout(diaryFlush,600)};['tvds','tvdl1'].forEach(i=>{const el=$(i);if(el){el.addEventListener('input',later);el.addEventListener('blur',diaryFlush)}});
    /* 2026-12-28 지희: 글이 길어지면 줄 노트가 같이 길어져요(안에서 따로 스크롤 안 해서 줄과 글이 안 어긋나요) */
    const ta=$('tvds');if(ta){const fit=()=>{const y=(document.querySelector('#sub .sbody')||{}).scrollTop;ta.style.height='auto';ta.style.height=Math.max(272,Math.ceil((ta.scrollHeight+2)/34)*34)+'px';V.tah=parseInt(ta.style.height);V.tak=days(t)[dayI];const sb=document.querySelector('#sub .sbody');if(sb&&y!=null)sb.scrollTop=y};fit();ta.addEventListener('input',fit);setTimeout(fit,300)}
    b.querySelectorAll('[data-wx]').forEach(x=>x.onclick=()=>{const k=days(t)[dayI];if(!t.diary||typeof t.diary!=='object')t.diary={};const o=t.diary[k]=t.diary[k]||{};o.w=o.w===x.dataset.wx?'':x.dataset.wx;b.querySelectorAll('[data-wx]').forEach(y=>y.classList.toggle('on',y.dataset.wx===o.w));diaryFlush()})}
  if(V.v==='money'||V.v==='mx'||V.v==='fx')bindBudget(b);

  if(V.v==='pass'&&$('tvbest')){const t=trip(V.id);
    let bt=0;const sb=()=>{clearTimeout(bt);const v=$('tvbest').value.trim();if(v)t.best=v;else delete t.best;save()};
    $('tvbest').addEventListener('input',()=>{clearTimeout(bt);bt=setTimeout(sb,500)});$('tvbest').addEventListener('change',sb)}
  if(V.v==='pass')b.querySelectorAll('[data-pg]').forEach(x=>x.onclick=()=>go({v:'pass',id:x.dataset.pg}));
  bindShare();bindFood();
  if(V.v==='map')b.querySelectorAll('[data-mt]').forEach(x=>x.onclick=()=>{const m=x.dataset.mt;if((V.m==='p')!==(m==='p')){V={v:'map',m};mSel='';render()}});
  if(V.v==='map'&&V.m!=='p'){
    b.querySelectorAll('[data-mp]').forEach(x=>x.onclick=()=>{if((V.m||'kr')!==x.dataset.mp){V={v:'map',m:x.dataset.mp};mSel='';render()}});
    if($('tvmz'))$('tvmz').onclick=()=>{V.z=!V.z;render()};
    $('tvmap').onclick=e=>{const p=e.target.closest&&e.target.closest('path[data-name]');if(p){mSel=p.getAttribute('data-name');paintMap()}};
    $('tvmsel').onchange=()=>{mSel=$('tvmsel').value;paintMap()};
    b.querySelectorAll('[data-mk]').forEach(x=>x.onclick=()=>{if(!mSel)return;const mk=MK()[V.m==='w'?'w':'kr'],v=+x.dataset.mk;if(v)mk[mSel]=v;else delete mk[mSel];save();paintMap()})}
  if(V.v==='deco'){const d=DECO();let tgT=0;
    bindBoard({W:CW,H:CH,area:SAFE,ctx:curTrip,max:MAXC,ws:.3,wf:.62,hint:'스티커를 눌러 고르고, 끌어서 옮겨요.',items:()=>DECO().st,save:()=>{save();caseDeco()},redraw:()=>render()});
    b.querySelectorAll('[data-ch]').forEach(x=>x.onclick=()=>{const c=x.dataset.ch;if(c)d.charm=c;else delete d.charm;save();caseDeco();render()});
    if($('tvtg'))$('tvtg').addEventListener('input',()=>{clearTimeout(tgT);tgT=setTimeout(()=>{const v=$('tvtg').value.trim();if(v)d.tag=v;else delete d.tag;save();caseDeco();const tx=b.querySelector('.tvcharm [data-field="name"]');if(tx)tx.textContent=v||TV().passport.nick||T('나의 가방')},400)})}
  if(V.v==='diary'){const t=trip(V.id),k=days(t)[dayI];let tmp=null;
    /* 보기만 해서는 빈 칸을 만들지 않아요: 처음 붙일 때 그 날 기록에 달아요 */
    const items=()=>{const o=t.diary&&t.diary[k];return o&&Array.isArray(o.deco)?o.deco:(tmp||(tmp=[]))};
    const keep=()=>{const L=items();if(!L.length)return;if(!t.diary||typeof t.diary!=='object')t.diary={};const o=t.diary[k]=t.diary[k]||{};o.deco=L};
    const rr=()=>{keep();diaryFlush();render()};
    const day=()=>{if(!t.diary||typeof t.diary!=='object')t.diary={};return t.diary[k]=t.diary[k]||{}};
    /* 오늘 페이지에 붙이는 사진: 한 페이지 다섯 장까지 */
    const onPage=id=>{const L=items();if(L.filter(x=>x.ph).length>=5){toast(T('사진은 한 페이지에 다섯 장까지예요'));return false}if(L.length>=MAXD){toast(T('스티커는 {n}개까지 붙일 수 있어요',{n:MAXD}));return false}
      const it={id:uid(),ph:id,fr:'none',x:+(.35+Math.random()*.3).toFixed(3),y:spawnY(),w:.42,r:0};L.push(it);BD.sel=it.id;V.dk=1;V.dkp='';return true};
    const spawnY=()=>{const st=$('tvdyk'),sb=document.querySelector('#sub .sbody');if(!st)return .4;const r=st.getBoundingClientRect(),vh=sb?sb.getBoundingClientRect():{top:0,bottom:innerHeight},bar=document.querySelector('#tvb .tvdybar'),bot=bar?Math.min(vh.bottom,bar.getBoundingClientRect().top):vh.bottom,mid=(Math.max(r.top,vh.top)+Math.min(r.bottom,bot))/2,u=r.width*220/300;return +Math.max(.1,Math.min(r.height/u-.1,(mid-r.top)/u)).toFixed(3)};
    if(V.dk&&V.dkp!=='pen')bindBoard(Object.assign({},pageF,{ctx:()=>({t:t.id,d:k}),max:MAXD,ws:.22,wf:.5,hint:'스티커를 고르거나 붙인 것을 톡 골라 끌어 옮겨요.',items,save:()=>{keep();diaryFlush()},redraw:rr,drop:id=>dropPh(t,id),spawnY}));
    if($('tvdkok'))$('tvdkok').onclick=()=>{keep();diaryFlush();V.dk=0;BD.sel=null;V.pal=0;V.dkp='';V.hs=null;render()};
    const tipBot=()=>{const bar=document.querySelector('#tvb .tvdybar');return bar?innerHeight-bar.getBoundingClientRect().top:120},tipAlive=()=>V.v==='diary'&&V.dk&&V.dkp==='pen'&&!!document.querySelector('#tvb .tvdyst.pen');
    const dk2=p=>{keep();diaryFlush();V.dkp=V.dkp===p?'':p;BD.sel=null;V.hs=null;render();if(window.CTWPenTip){if(V.dkp==='pen')CTWPenTip.open(tipBot(),tipAlive);else CTWPenTip.hide()}};
    if(window.CTWPenTip&&CTWPenTip.on()){if(tipAlive())CTWPenTip.place(tipBot());else CTWPenTip.hide()}
    if($('tvdks'))$('tvdks').onclick=()=>dk2('st');if($('tvdkpen'))$('tvdkpen').onclick=()=>dk2('pen');if($('tvdkfold'))$('tvdkfold').onclick=()=>dk2('st');
    b.querySelectorAll('[data-mt]').forEach(x=>x.onclick=()=>{V.mt=x.dataset.mt;rr()});
    b.querySelectorAll('[data-mk]').forEach(x=>x.onclick=()=>{const L=items();if(L.length>=MAXD){toast(T('스티커는 {n}개까지 붙일 수 있어요',{n:MAXD}));return}const k=x.dataset.mk;let w=.12;try{if(window.ctwStickerMid)w=Math.max(.05,Math.min(.8,ctwStickerMid(k)/100))}catch(e){}
      const it={id:uid(),m:k,x:+(.3+Math.random()*.4).toFixed(3),y:spawnY(),w:+w.toFixed(3),r:0};L.push(it);BD.sel=it.id;V.dkp='';rr()});
    /* 형광펜 */
    const hlL=()=>{const o=day();return o.hl=Array.isArray(o.hl)?o.hl:[]},hlSave=()=>{const o=day();if(o.hl&&!o.hl.length)delete o.hl;diaryFlush();save()};
    b.querySelectorAll('[data-pc2]').forEach(x=>x.onclick=()=>{V.pc=+x.dataset.pc2;const h=hlL()[V.hs];if(h){h.c=V.pc;hlSave()}rr()});
    b.querySelectorAll('[data-pw]').forEach(x=>x.onclick=()=>{V.pw=+x.dataset.pw;const h=hlL()[V.hs];if(h){h.w=V.pw;hlSave()}rr()});
    if($('tvhlu'))$('tvhlu').onclick=()=>{hlL().pop();V.hs=null;hlSave();rr()};
    if($('tvhlx'))$('tvhlx').onclick=()=>{const L=hlL();if(L[V.hs])L.splice(V.hs,1);V.hs=null;hlSave();rr()};
    /* 형광펜 = 다이어리 형광펜과 같게(2026-12-29 지희): 한 손가락은 긋기(가로·세로 반듯하게), 화면은 두 손가락으로 밀어요. 긋다가 아래·위 끝에 닿으면 화면이 천천히 따라가요 */
    const pst=$('tvdyk');if(V.dk&&V.dkp==='pen'&&pst){const PT=new Map(),sbE=()=>document.querySelector('#sub .sbody'),mid=()=>{let y=0;PT.forEach(v=>y+=v);return y/PT.size};let sc=null,dr=null,et=0;
      const ly=pst.querySelector('.tvhll'),pv=document.createElement('i');pv.className='tvhli';
      const P=ev=>{const r=pst.getBoundingClientRect();return [+((ev.clientX-r.left)/r.width*100).toFixed(2),+((ev.clientY-r.top)/r.width*100).toFixed(2)]};
      const upd=()=>{if(!dr||!dr.e)return;const q=P(dr.e),a=dr.a;if(!dr.h&&Math.hypot(q[0]-a[0],q[1]-a[1])<2)return;const hz=Math.abs(q[0]-a[0])>=Math.abs(q[1]-a[1]);
        dr.h={a:a.slice(),b:hz?[Math.max(0,Math.min(100,q[0])),a[1]]:[a[0],Math.max(0,q[1])],c:V.pc|0,w:V.pw?1:0};const t2=document.createElement('div');t2.innerHTML=hlHtml(dr.h,-1);if(!pv.isConnected)ly.appendChild(pv);pv.setAttribute('style',t2.firstChild.getAttribute('style'))};
      const edge=()=>{cancelAnimationFrame(et);const step=()=>{if(!dr||!dr.e)return;const el=sbE();if(!el)return;const vr=el.getBoundingClientRect(),bar=document.querySelector('#tvb .tvdybar'),bot=bar?Math.min(vr.bottom,bar.getBoundingClientRect().top):vr.bottom,y=dr.e.clientY;let v=0;if(y>bot-34)v=Math.min(9,(y-(bot-34))/4+2);else if(y<vr.top+34)v=-Math.min(9,((vr.top+34)-y)/4+2);if(!v)return;const t0=el.scrollTop;el.scrollTop=t0+v;if(el.scrollTop!==t0){upd();et=requestAnimationFrame(step)}};et=requestAnimationFrame(step)};
      pst.addEventListener('pointerdown',e=>{const hi=e.target.closest&&e.target.closest('.tvhli');if(hi&&PT.size===0){V.hs=+hi.dataset.hl;rr();return}e.preventDefault();PT.set(e.pointerId,e.clientY);
        if(PT.size>=2){dr=null;pv.remove();const el=sbE();sc={y:mid(),t:el?el.scrollTop:0};try{CTWPenTip.learned()}catch(_){}return}
        dr={id:e.pointerId,a:P(e),e:null,h:null};try{pst.setPointerCapture(e.pointerId)}catch(_){}});
      pst.addEventListener('pointermove',e=>{if(PT.has(e.pointerId)){PT.set(e.pointerId,e.clientY);if(sc&&PT.size>=2){e.preventDefault();const el=sbE();if(el)el.scrollTop=sc.t-(mid()-sc.y);return}}
        if(!dr||e.pointerId!==dr.id)return;e.preventDefault();dr.e={clientX:e.clientX,clientY:e.clientY};upd();edge()});
      const up=(e,ok)=>{PT.delete(e.pointerId);if(PT.size<2)sc=null;if(!dr||e.pointerId!==dr.id)return;cancelAnimationFrame(et);const h=dr.h;dr=null;pv.remove();
        if(ok&&h&&Math.hypot(h.b[0]-h.a[0],h.b[1]-h.a[1])>=3){hlL().push(h);V.hs=null;hlSave();rr()}else if(ok&&!h&&V.hs!=null){V.hs=null;rr()}};
      pst.addEventListener('pointerup',e=>up(e,true));pst.addEventListener('pointercancel',e=>up(e,false))}
    if($('tvaddph'))$('tvaddph').onclick=()=>pick(async fl=>{try{const id=await addTvPh(fl);if(!onPage(id))dropPh(t,id);rr()}catch(e){toast(T('사진을 못 읽었어요'))}});
    if($('tvpalt'))$('tvpalt').onclick=()=>{V.pal=!V.pal;rr()};
    /* 여행 일기(2026-12-28): 오늘의 여행 사진 하루 10장 · 크게 보기(★ 대표 · 지우기) · 먹은 것 · 아래 바 */
    const addPhs=()=>{const o=day(),n=MAXDP-(o.ph||[]).length;if(n<=0){toast(T('사진은 하루 {n}장까지예요',{n:MAXDP}));return}
      pick(async L=>{let c=0;for(const fl of L.slice(0,n)){try{const id=await addTvPh(fl);const o=day();o.ph=(o.ph||[]).concat(id);if(!t.cph)t.cph=id;c++}catch(e){}}if(L.length>n)toast(T('사진은 하루 {n}장까지예요',{n:MAXDP}));else if(!c)toast(T('사진을 못 읽었어요'));diaryFlush();save();render()},true)};
    if($('tvdypa'))$('tvdypa').onclick=addPhs;if($('tvdbp'))$('tvdbp').onclick=addPhs;
    /* 크게 보기: 옆으로 넘겨서 그 날 사진을 차례로 (2026-12-30 지희) — ‹ › 버튼도, 「2 / 4」 */
    b.querySelectorAll('[data-dph]').forEach(x=>x.onclick=()=>{const L=()=>(day().ph||[]).slice(0,MAXDP);let i=Math.max(0,L().indexOf(x.dataset.dph)),dirty=false,seq=0;
      const o=document.createElement('div');o.className='tvlb tvdylb';o.setAttribute('role','dialog');o.setAttribute('aria-label',T('사진 크게 보기'));
      o.innerHTML='<img alt="" draggable="false"><button type="button" class="x" aria-label="'+T('닫기')+'">✕</button><button type="button" class="nv p" aria-label="'+T('이전')+'">‹</button><button type="button" class="nv n" aria-label="'+T('다음')+'">›</button><span class="cnt"></span><div class="tvdylbb"><button type="button" data-a="s"></button><button type="button" data-a="d">'+T('지우기')+'</button></div>';
      const im=o.querySelector('img'),close=()=>{o.remove();document.removeEventListener('keydown',kd);if(dirty)render()};
      const show=async k=>{const l=L();if(!l.length){close();return}i=(k+l.length)%l.length;const id=l[i],my=++seq;o.querySelector('[data-a="s"]').textContent=t.cph===id?T('★ 대표 사진 빼기'):T('★ 대표 사진');o.querySelector('.cnt').textContent=l.length>1?(i+1)+' / '+l.length:'';o.querySelectorAll('.nv').forEach(q=>q.hidden=l.length<2);const da=o.querySelector('[data-a="d"]');da.classList.remove('arm');da.textContent=T('지우기');const u=await getTvPh(id);if(my===seq&&u)im.src=u};
      const kd=e=>{if(e.key==='ArrowLeft')show(i-1);else if(e.key==='ArrowRight')show(i+1);else if(e.key==='Escape')close()};document.addEventListener('keydown',kd);
      let sx=null,sy=0;im.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;im.style.transition='none'});
      im.addEventListener('pointermove',e=>{if(sx==null)return;const dx=e.clientX-sx;if(Math.abs(dx)>Math.abs(e.clientY-sy))im.style.transform='translateX('+dx+'px)'});
      const sw=e=>{if(sx==null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;im.style.transition='transform .18s';im.style.transform='';if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))show(dx<0?i+1:i-1)};
      im.addEventListener('pointerup',sw);im.addEventListener('pointercancel',()=>{sx=null;im.style.transform=''});
      o.onclick=e=>{const nv=e.target.closest&&e.target.closest('.nv');if(nv){show(nv.classList.contains('n')?i+1:i-1);return}const a=e.target.closest&&e.target.closest('[data-a]');if(!a){if(e.target===o||e.target.closest('.x'))close();return}
        const id=L()[i];if(!id)return;
        if(a.dataset.a==='s'){if(t.cph===id)delete t.cph;else t.cph=id;save();dirty=true;show(i)}
        else arm(a,()=>{const d=day();d.ph=(d.ph||[]).filter(y=>y!==id);if(t.cph===id){delete t.cph;const n=tripPhs(t).find(y=>y!==id);if(n)t.cph=n}diaryFlush();dropPh(t,id);dirty=true;show(i)},T('한 번 더 누르면 사진을 지워요'))};
      (document.getElementById('svTV')||document.body).appendChild(o);show(i)});
    b.querySelectorAll('[data-dfd]').forEach(x=>x.onclick=()=>{const it=foods(t).find(y=>y.key===x.dataset.dfd);if(!it)return;diaryFlush();go({v:'food',id:t.id,d:dayI,bk:1});edit={key:it.key,d:Object.assign({},it.f,{name:it.f.name||it.name,_ph0:it.f.ph})};render()});
    if($('tvdyfa'))$('tvdyfa').onclick=()=>{diaryFlush();go({v:'food',id:t.id,d:dayI,bk:1});edit={key:'',d:{st:0,date:k}};render();const i=$('tvfdm');if(i)i.focus()};
    if($('tvdyg'))$('tvdyg').onclick=()=>{const pl=(t.plan&&t.plan[k])||[];diaryFlush();if(!pl.length){go({v:'plan',id:t.id,d:dayI});return}V.gx=!V.gx;render()};
    if($('tvdbk'))$('tvdbk').onclick=()=>{diaryFlush();V.dk=1;V.dkp='st';BD.sel=null;V.hs=null;render()};
    if($('tvdbd'))$('tvdbd').onclick=()=>{diaryFlush();const ds=days(t),o=document.createElement('div');o.className='tvdlg';o.innerHTML='<div class="tvdlgb tvdyds" role="dialog" aria-modal="true"><b>'+T('어느 날 일기를 쓸까요?')+'</b><div>'+ds.map((q,i)=>{const dd=t.diary&&t.diary[q],has=dd&&((dd.scene||'').trim()||dd.line||(dd.ph||[]).length);return '<button type="button" data-i="'+i+'" class="'+(i===dayI?'on':'')+'">'+T('{n}일차',{n:i+1})+' <small>'+fmtD(q)+' ('+esc(wday(dOf(q)))+')</small>'+(has?'<i>✎</i>':'')+'</button>'}).join('')+'</div><div class="tvrow"><span></span><button type="button" class="tvcn" data-x>'+T('닫기')+'</button></div></div>';
      o.onclick=e=>{const x=e.target.closest&&e.target.closest('[data-i]');if(x){dayI=+x.dataset.i;edit=null;o.remove();render();return}if(e.target===o||(e.target.closest&&e.target.closest('[data-x]')))o.remove()};(document.getElementById('svTV')||document.body).appendChild(o)};
    if($('tvdbo'))$('tvdbo').onclick=()=>{keep();diaryFlush();toast(T('저장했어요'));go({v:'trip',id:t.id})};
    /* 오늘 갈 곳: 누르면 「다녀왔어요」 */
    b.querySelectorAll('[data-vk]').forEach(x=>x.onclick=()=>{const L=(t.plan&&t.plan[k])||[],it=L.find(y=>y.id===x.dataset.vk);if(!it)return;it.ok=!it.ok;rr()});
    /* 여행 끝 · 다시 여행 중으로 (「오늘 쓴 돈」은 여행 일기에서 뺐어요 — 여행비에서 적어요, 2026-12-25 지희) */
    if($('tvfin'))$('tvfin').onclick=e=>arm(e.currentTarget,()=>{diaryFlush();finish(t)},T('한 번 더 누르면 여행을 마쳐요'));
    if($('tvun'))$('tvun').onclick=()=>{t.done=false;delete t.doneAt;t.step=5;save();render()}}
}
/* 방 화면 위 「‹ 방」: 수첩 안쪽 화면이면 한 칸씩 돌아가요 */
window.tvBack=()=>{diaryFlush();if(V.v==='home')return false;const t=V.id&&trip(V.id);go(t&&(V.v==='mx'||V.v==='fx')?{v:'money',id:t.id}:t&&V.v==='food'?{v:'diary',id:t.id,d:V.d!=null?V.d:undefined}:t&&['form','plan','book','pack','diary','money','food'].indexOf(V.v)>=0?{v:'trip',id:t.id}:{v:'home'});return true};/* 여행 안 화면에서 ‹ 는 그 여행 메뉴로(2026-12-25) */
window.addEventListener('pagehide',diaryFlush);document.addEventListener('visibilitychange',()=>{if(document.hidden)diaryFlush()});
window.tvOpen=()=>{TV();V={v:'home'};edit=null;render()};
/* 새로 고침 뒤 보던 화면으로 돌아가기(resume.js): 지금 화면 알려 주기 · 그 화면으로 가기 */
window.CTWTravel={trips:()=>TV().trips.map(t=>({id:t.id,title:t.title||T('나의 여행'),start:t.start,end:t.end||t.start,cities:cities(t),days:days(t)})),view:()=>{const o={v:V.v};if(V.id)o.id=V.id;if(V.m)o.m=V.m;if(V.v==='plan'||V.v==='diary')o.d=dayI;return o},has:id=>!!trip(id),data:TV,stamps,go,settle,people,autoVisited,caseDeco,sharePages:(id,w)=>sharePages(trip(id),w),pdfOf,pageData:(id,w)=>pageData(trip(id),w),readPdfData,importPlan:(id,d)=>{const r=importPlan(trip(id),d);save();return r},jpeg,foods:id=>foods(trip(id))};
})();
