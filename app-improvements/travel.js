/* 여행자 수첩 1단계 (2026-12-16, 디자인·제안: 동생, 정한 사람: 지희)
   - 방의 캐리어(tcase, 누르는 자리 #hTravel). 처음엔 창고에 있어요: 여행 갈 때 꺼내 쓰는 소품(지희)
   - 수첩(목록) → 새 여행(제목·나라·도시·출발/도착·함께 가는 사람·표지 8종) → 여행 표지 → 짐 꾸리기(준비물) · 날짜별 일정 → 여행 마치기 → 여권에 도장
   - 도장은 마친 여행의 도시마다 하나(여행 ID + 도시). 여행을 고치면 도장도 같이 바뀌어요(따로 저장 안 하고 여행 기록에서 만들어요)
   - 2단계(2026-12-16): 예약 정보 · 여행 일기 · 가계부(직접 넣는 환율·함께 쓴 돈 나누기) · 국내/세계 지도 · 결산 엽서 / 3단계(다음): 스티커·캐리어 꾸미기
   - 4단계(2026-12-17): 단계별 흐름(어디로·일정·예약·짐·여행 중) · 여권 카드 첫 화면 · 오늘의 베스트 사진(하루 10장, ★ 대표) · 일지 안 「오늘 쓴 돈」 · 여행 끝! → 결산 엽서
   - 5단계(2026-12-18, 지희: 「초등 4학년도 쉽게」): 여행 중 화면 순서(날씨·오늘 갈 곳 체크·베스트 사진 1장·한 줄·쓴 돈·오늘 페이지) · 예약 칸 세 개 · 기본 짐 미리 · 여행 끝은 마지막 날부터 · 날짜 바꾸면 일정도 옮기기 · 나라 돈 단위 · 환율 자동(open.er-api.com, 하루 한 번) · 맨 위 줄 하나로
   기록: R.travel = {trips:[{id,title,country,cities,start,end,people,cover,done,doneAt,pack:[{id,t,ok}],plan:{'YYYY-MM-DD':[{id,time,t,kind,url,ok}]}, book:[{id,kind,name,from,to,date,t1,date2,t2,memo}], diary:{'YYYY-MM-DD':{w,scene,line,ph:[사진 id … 10장],deco}}, money:{budget,rates:{통화:원},lastCur,ex:[{id,date,cat,memo,amt,cur,rate,krw,payer,split}]}, best, post, step(이어서 할 단계 1–5), cph(대표 사진 id), packInit}], wishes:[], fx:{d,r:{통화:원}}, marks:{kr:{시도:1|2},w:{나라:1|2}}, passport:{nick,design}} (날짜는 이 폰의 현지 YYYY-MM-DD). 스킨마다 따로 생기지 않아요. */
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
function stamps(){const o=[];TV().trips.filter(t=>t.done).sort((a,b)=>(a.end||a.start).localeCompare(b.end||b.start)).forEach(t=>{const cs=cities(t);(cs.length?cs:[t.country||t.title]).forEach(c=>o.push({trip:t.id,country:t.country||'',city:c,date:(t.end||t.start).replace(/-/g,'.'),design:'stamp'+P2(1+hash(t.id+'|'+c)%12)}))});return o}
/* SVG 그림: 동생 원본을 한 번 받아 두고, 글자 칸(data-field)에 textContent로 넣어요 */
const SV={};
function svgText(name){if(!SV[name])SV[name]=fetch((/^deco\//.test(name)?'':'travel/')+name+'.svg?v=2').then(r=>r.ok?r.text():'').catch(()=>'');return SV[name]}
function fillSvg(host){host.querySelectorAll('[data-svg]').forEach(el=>{const name=el.dataset.svg;let f={};try{f=JSON.parse(el.dataset.f||'{}')}catch(e){}
  svgText(name).then(txt=>{if(!txt||!el.isConnected)return;const doc=new DOMParser().parseFromString(txt,'image/svg+xml'),sv=doc.documentElement;if(!sv||sv.nodeName!=='svg')return;
    sv.querySelectorAll('script,foreignObject').forEach(x=>x.remove());sv.querySelectorAll('[data-field]').forEach(t=>{const k=t.getAttribute('data-field');if(k&&f[k]!=null){t.textContent=String(f[k]);}});
    sv.removeAttribute('width');sv.removeAttribute('height');sv.setAttribute('aria-hidden','true');el.replaceChildren(document.importNode(sv,true));fit(el.firstChild,name)})})}
/* 긴 글자는 폭을 재서 줄여요(엽서는 가운데 선 안쪽까지) */
function fit(sv,name){try{const vb=(sv.getAttribute('viewBox')||'').split(/[\s,]+/).map(Number),W=vb[2]||0;if(!W)return;sv.querySelectorAll('text[data-field]').forEach(t=>{if(!t.getAttribute('data-field'))return;const x=+t.getAttribute('x')||0,mid=t.getAttribute('text-anchor')==='middle';
  let mw=mid?2*Math.min(x,W-x)*.86:(W-x)*.92;if(/^postcard/.test(name))mw=Math.min(mw,170);const L=t.getComputedTextLength();if(L>mw&&L>0){const fs=+t.getAttribute('font-size')||14;t.setAttribute('font-size',Math.max(6,fs*mw/L).toFixed(1))}})}catch(e){}}
const svg=(name,f,cls)=>'<span class="'+(cls||'tvsv')+'" data-svg="'+name+'" data-f="'+esc(JSON.stringify(f||{}))+'"></span>';
const coverF=t=>({title:t.title||T('나의 여행'),date:(t.start||'').slice(0,7).replace('-','.')});
/* ---------- 화면 ---------- */
let V={v:'home'},edit=null,dayI=0;
const B=()=>$('tvb');
/* 뒤로가기는 맨 위 머리줄 하나로(5단계) — 예전 화면의 ‹ 줄은 그리지 않아요 */
const bk=()=>'';
function render(){const b=B();if(!b)return;head();b.innerHTML=({home:rHome,form:rForm,trip:rTrip,pack:rPack,plan:rPlan,pass:rPass,book:rBook,diary:rDiary,money:rMoney,sum:rSum,map:rMap,deco:rDeco})[V.v]();bind();fillSvg(b);framePhotos(b);fillThumbs(b);if(V.v==='map')paintMap()}
function go(v){diaryFlush();V=v;edit=null;BD.sel=null;if(v.v==='plan')dayI=v.d||0;if(v.v==='diary'){const t=trip(v.id);dayI=v.d!=null?v.d:t?todayI(t):0}if(v.v==='map')mSel='';render();const s=$('sub')&&$('sub').querySelector('.sbody');if(s)s.scrollTop=0}
/* 맨 위 줄 하나로(5단계): 앱 머리줄의 ‹ 와 제목을 여행에 맞게 바꾸고, ⋯(전체 메뉴)를 오른쪽에 둬요 */
function head(){const h=document.querySelector('#svTV .record-header');if(!h)return;const t=V.id&&trip(V.id),bb=h.querySelector('.record-back'),ti=h.querySelector('.record-title');
  const lab=V.v==='home'?T('방'):t&&(V.v==='money'||V.v==='sum')&&!V.fin?T('여행 일지'):V.v==='diary'&&V.pg?T('오늘'):T('나의 여행');
  if(bb)bb.innerHTML='<span aria-hidden="true">‹</span> '+esc(lab);if(ti)ti.textContent=t&&V.v!=='trip'?(t.title||T('나의 여행')):T('여행자 수첩');
  let m=h.querySelector('.tvhm');if(t&&V.v!=='trip'){if(!m){m=document.createElement('button');m.type='button';m.className='tvhm';m.textContent='⋯';h.appendChild(m)}m.setAttribute('aria-label',T('전체 메뉴'));m.onclick=()=>go({v:'trip',id:V.id})}else if(m)m.remove()}
/* 4단계 (2026-12-17 지희: "쓰기 너무 어렵다"): 여행 준비 순서대로 한 단계씩
   첫 화면 = 여권 모양 카드(여행지·날짜·같이 간 사람) + ＋ → 어디로 → 일정 → 예약 → 짐 → 여행 중(일지 + 쓴 돈) → 여행 끝! → 결산 엽서
   카드를 누르면 멈춘 단계(t.step)로, 다녀온 여행은 여행 일지로. 예전 화면(예약·가계부·지도·꾸미기·여권)은 그대로 두고 접어 둬요 */
const STEPS=[[1,'어디로','form'],[2,'일정','plan'],[3,'예약','book'],[4,'짐','pack'],[5,'여행 중','diary']];
const stepV=(t,n)=>{const s=STEPS.find(x=>x[0]===n)||STEPS[1];return {v:s[2],id:t.id}};
const over=t=>!t.done&&key(new Date())>(t.end||t.start);
const resumeV=t=>{if(t.done)return {v:'diary',id:t.id,d:0};if(over(t))return {v:'diary',id:t.id,d:days(t).length-1};if(status(t)===T('여행 중'))return {v:'diary',id:t.id};return stepV(t,t.step||2)};
function stepTop(t,n){if(!t.done&&t.step!==n){t.step=n;save()}
  return (t.done?'':'<div class="tvsteps">'+STEPS.map(([i,nm])=>'<button type="button" class="'+(i<n?'on':i===n?'on cur':'')+'" data-go=\''+esc(JSON.stringify(stepV(t,i)))+'\'><i></i><span>'+T(nm)+'</span></button>').join('')+'</div>')}
const nextBtn=(t,n,lab)=>'<button type="button" class="tvnext" data-go=\''+esc(JSON.stringify(stepV(t,n)))+'\'>'+lab+' →</button>';
const CARDC=['#587873','#a5765a','#6d6a95','#8f5d6b','#7d8a55'];
function tripCard(x){const c=x.done?CARDC[1+hash(x.id)%4]:CARDC[0];
  return '<button type="button" class="tvpp" style="background:'+c+'" data-go=\''+esc(JSON.stringify(resumeV(x)))+'\'><small>PASSPORT · '+esc(status(x))+'</small>'+(over(x)?'<em class="tvask">'+T('다녀왔어요? 도장 받기')+' ›</em>':'')+(x.cph?'<img alt="" class="tvcph" data-tph="'+esc(x.cph)+'">':'')
    +'<b>'+esc(x.title||T('나의 여행'))+'</b><span>'+esc(range(x))+'</span>'+(x.people?'<span>'+esc(x.people)+'</span>':'')+'</button>'}
function rHome(){const t=TV(),done=t.trips.filter(x=>x.done),cs=new Set(),ct=new Set();done.forEach(x=>{if(x.country)ct.add(x.country.trim());cities(x).forEach(c=>cs.add(c))});
  const L=t.trips.slice().sort((a,b)=>(a.done-b.done)||(b.start||'').localeCompare(a.start||''));
  return '<button type="button" class="tvpass" data-go=\'{"v":"pass"}\'><span>'+T('나의 여권')+'</span><small>'+T('{a}번의 여행 · {b}개국 · {c}개 도시',{a:done.length,b:ct.size,c:cs.size})+' · '+T('도장 {n}개',{n:stamps().length})+'</small><i>›</i></button>'
    +'<div class="tvhd"><b>'+T('나의 여행')+'</b><button type="button" class="tvplus" id="tvnew" data-go=\'{"v":"form"}\' aria-label="'+T('새 여행 만들기')+'">＋</button></div>'
    +'<div class="tvgrid">'+L.map(tripCard).join('')+'</div>'
    +(L.length?'':'<p class="tvnote">'+T('＋를 누르면 어디로 갈지부터 차례로 물어봐요.')+'</p>')
    +'<div class="tvmini"><button type="button" data-go=\'{"v":"map"}\'>'+T('여행 지도')+'</button><button type="button" data-go=\'{"v":"deco"}\'>'+T('캐리어 꾸미기')+'</button></div>'}
function caseSrc(){try{const A=window.CTWRoom,f=A&&A.L.find(q=>q.k==='tcase');if(f){const im=f.el&&f.el.querySelector('img');return (im&&im.src)||f.src||''}}catch(e){}return ''}
function rForm(){const t=V.id?trip(V.id):null,f=edit||(edit=t?JSON.parse(JSON.stringify(t)):{title:'',country:'',cities:'',start:key(new Date()),end:key(addD(new Date(),2)),people:'',cover:''});
  return (t?stepTop(t,1):'<div class="tvsteps">'+STEPS.map(([i,nm])=>'<button type="button" disabled class="'+(i===1?'on cur':'')+'"><i></i><span>'+T(nm)+'</span></button>').join('')+'</div>')
    +'<h2 class="tvh">'+T('어디로 갈까요?')+'</h2>'
    +'<div class="tvf2"><label class="tvf"><span>'+T('도시 (여러 곳은 쉼표로)')+'</span><input id="tvci" maxlength="80" value="'+esc(f.cities)+'" placeholder="'+T('후쿠오카')+'"></label><label class="tvf s"><span>'+T('나라')+'</span><input id="tvco" maxlength="30" value="'+esc(f.country)+'" placeholder="'+T('일본')+'"></label></div>'
    +'<div class="tvf2"><label class="tvf"><span>'+T('출발일')+'</span><input id="tvst" type="date" value="'+esc(f.start)+'"></label><label class="tvf"><span>'+T('도착일')+'</span><input id="tven" type="date" value="'+esc(f.end)+'"></label></div>'
    +'<label class="tvf"><span>'+T('누구랑 가요? (나중에 적어도 돼요)')+'</span><input id="tvpe" maxlength="60" value="'+esc(f.people)+'" placeholder="'+T('나 혼자')+'"></label>'
    +'<label class="tvf"><span>'+T('여행 제목 (비우면 도시 이름)')+'</span><input id="tvti" maxlength="40" value="'+esc(f.title)+'" placeholder="'+esc(f.cities||T('오사카의 봄'))+'"></label>'
    +(V.cov?'<div class="tvf"><span>'+T('표지')+'</span><div class="tvcov">'+[1,2,3,4,5,6,7,8].map(i=>'<button type="button" data-cov="cover'+i+'" class="'+(f.cover==='cover'+i?'on':'')+'">'+svg('cover'+i,coverF(f),'tvsv')+'</button>').join('')+'</div></div>'
      :'<div class="tvrow"><button type="button" class="tvcn" id="tvcovb">'+T('표지 고르기')+'</button><small class="tvsm">'+T('안 고르면 저절로 정해져요')+'</small></div>')
    +(t&&f.ask?'<div class="tvask2" id="tvshq"><b>'+T('적어 둔 일정도 같이 옮길까요?')+'</b><small>'+T('갈 곳 · 일기 · 쓴 돈 · 예약이 1일차는 새 1일차로 옮겨가요. 여행이 짧아지면 남는 날은 마지막 날로 모아요.')+'</small><div class="tvrow"><button type="button" class="tvcn" data-sh="n">'+T('그대로 두기')+'</button><span></span><button type="button" class="tvok" data-sh="y">'+T('같이 옮기기')+'</button></div></div>':'')
    +(t?'<div class="tvrow"><span></span><button type="button" class="tvok" id="tvsv">'+T('저장')+'</button></div>':'<button type="button" class="tvnext" id="tvsv">'+T('다음: 일정 짜기')+' →</button>')}
function rTrip(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const pk=t.pack||[],pl=Object.values(t.plan||{}).reduce((a,x)=>a+x.length,0);
  return bk(T('나의 여행'),{v:'home'})+'<h2 class="tvh">'+T('전체 메뉴')+'</h2><div class="tvcover">'+svg(t.cover||'cover1',coverF(t),'tvsv big')+'</div>'
    +'<p class="tvsub">'+esc([t.country,cities(t).join(' · ')].filter(Boolean).join(' · '))+'<br>'+esc(range(t))+' · '+nights(t)+(t.people?' · '+esc(t.people):'')+'</p>'
    +(t.done?'':row(T('이어서 하기'),T(STEPS[(t.step||2)-1][1]),stepV(t,t.step||2),'tvgo'))
    +'<button type="button" class="tvr" data-go=\''+esc(JSON.stringify({v:'pack',id:t.id}))+'\'><span>'+T('짐 꾸리기')+'</span><em>'+(pk.length?pk.filter(x=>x.ok).length+' / '+pk.length:'')+'</em><i>›</i></button>'
    +'<button type="button" class="tvr" data-go=\''+esc(JSON.stringify({v:'plan',id:t.id}))+'\'><span>'+T('날짜별 일정')+'</span><em>'+(pl?T('{n}곳',{n:pl}):'')+'</em><i>›</i></button>'
    +row(T('예약 정보'),(t.book||[]).length?T('{n}건',{n:t.book.length}):'',{v:'book',id:t.id})
    +row(T('여행 일지'),diaryN(t)?T('{n}편',{n:diaryN(t)}):'',{v:'diary',id:t.id})
    +row(T('가계부'),total(t)?won(total(t)):'',{v:'money',id:t.id})
    +row(T('결산 엽서'),'',{v:'sum',id:t.id})
    +(t.done?'<button type="button" class="tvr" data-go=\'{"v":"pass"}\'><span>'+T('여권에서 도장 보기')+'</span><em>'+T('다녀옴')+'</em><i>›</i></button>':'<button type="button" class="tvr tvfin" id="tvfin"><span>✈ '+T('여행 끝!')+'</span><em>'+T('여권에 도장')+'</em><i>›</i></button>')
    +'<div class="tvrow"><button type="button" class="tvdel" id="tvdl">'+T('여행 지우기')+'</button><span></span>'+(t.done?'<button type="button" class="tvcn" id="tvun">'+T('다시 여행 중으로')+'</button>':'')+'<button type="button" class="tvcn" data-go=\''+esc(JSON.stringify({v:'form',id:t.id}))+'\'>'+T('고치기')+'</button></div>'}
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
function rPack(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const pk=t.pack=t.pack||[];
  /* 처음 들어오면 기본 짐이 미리 들어 있어요(국내 여행은 여권·어댑터 빼고). 다 지워도 다시 넣지 않아요 */
  if(!pk.length&&!t.packInit){basic(t).forEach(x=>pk.push({id:uid(),t:T(x),ok:false}));t.packInit=1;save()}
  const ok=pk.filter(x=>x.ok).length;
  const prev=TV().trips.filter(x=>x.id!==t.id&&(x.pack||[]).length).sort((a,b)=>(b.start||'').localeCompare(a.start||''))[0];
  return stepTop(t,4)+'<h2 class="tvh">'+T('짐 챙겼어요?')+'</h2>'
    +'<div class="tvbar"><i style="width:'+(pk.length?ok/pk.length*100:0)+'%"></i></div><p class="tvsub l">'+T('{a} / {b} 준비 완료',{a:ok,b:pk.length})+'</p>'
    +pk.map(x=>'<div class="tvck"><button type="button" class="ck'+(x.ok?' on':'')+'" data-ck="'+x.id+'" aria-pressed="'+!!x.ok+'" aria-label="'+esc(x.t)+'"></button><span class="'+(x.ok?'done':'')+'">'+esc(x.t)+'</span><button type="button" class="x" data-rm="'+x.id+'" aria-label="'+T('빼기')+'">✕</button></div>').join('')
    +'<div class="tvadd"><input id="tvpi" maxlength="40" placeholder="'+T('챙길 것')+'"><button type="button" class="tvok" id="tvpa">'+T('더하기')+'</button></div>'
    +'<div class="tvrow">'+(pk.length?'':'<button type="button" class="tvcn" id="tvpb">'+T('기본 목록 넣기')+'</button>')+(prev?'<button type="button" class="tvcn" id="tvpp">'+T('이전 목록 불러오기')+'</button>':'')+'</div>'+(t.done?'':nextBtn(t,5,T('여행 시작')))}
function rPlan(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const ds=days(t);dayI=Math.max(0,Math.min(ds.length-1,dayI));const k=ds[dayI],L=(t.plan&&t.plan[k])||[];const d=dOf(k);
  let s=stepTop(t,2)+'<div class="tvn"><button type="button" id="tvdp"'+(dayI?'':' disabled')+'>'+T('이전')+'</button><b>'+fmtD(k)+' ('+esc(wday(d))+')<small>'+T('{a}일차 / {b}일',{a:dayI+1,b:ds.length})+'</small></b><button type="button" id="tvdn"'+(dayI<ds.length-1?'':' disabled')+'>'+T('다음')+'</button></div>';
  s+=L.map((x,i)=>edit&&edit.id===x.id?planForm(x,i,L.length):'<button type="button" class="tvr tvpl'+(x.ok?' ok':'')+'" data-pe="'+x.id+'"><span><b>'+esc(x.time||'')+'</b> '+esc(x.t)+'</span><em>'+T(kindN(x.kind))+'</em></button>').join('');
  if(edit&&edit.id==='new')s+=planForm({id:'new',time:'',t:'',kind:'see',url:''},L.length,L.length+1);
  if(!L.length&&!(edit&&edit.id==='new'))s+='<p class="tvnote">'+T('이 날 갈 곳을 적어요.')+'</p>';
  s+='<div class="tvrow"><button type="button" class="tvcn" id="tvpn">+ '+T('장소 추가')+'</button></div>';
  return s+(t.done?'':nextBtn(t,3,T('다음: 예약')))}
function planForm(x,i,n){return '<div class="tvform"><div class="tvf2"><label class="tvf s"><span>'+T('시각')+'</span><input id="tvpt" type="time" value="'+esc(x.time||'')+'"></label><label class="tvf"><span>'+T('할 일·장소')+'</span><input id="tvpx" maxlength="60" value="'+esc(x.t||'')+'" placeholder="'+T('도톤보리 산책')+'"></label></div>'
  +'<div class="tvkinds">'+KINDS.map(([k,nm])=>'<button type="button" data-kind="'+k+'" class="'+((x.kind||'etc')===k?'on':'')+'">'+T(nm)+'</button>').join('')+'</div>'
  +'<label class="tvf"><span>'+T('지도 링크 (있으면)')+'</span><input id="tvpu" type="url" inputmode="url" maxlength="400" value="'+esc(x.url||'')+'" placeholder="https://"></label>'
  +(x.id!=='new'?'<label class="tvchk"><input type="checkbox" id="tvpok"'+(x.ok?' checked':'')+'> '+T('다녀왔어요')+'</label>':'')
  +'<div class="tvrow">'+(x.id!=='new'?'<button type="button" class="tvdel" id="tvpd">'+T('지우기')+'</button>'+(i>0?'<button type="button" class="tvcn" id="tvpup" aria-label="'+T('위로')+'">↑</button>':'')+(i<n-1?'<button type="button" class="tvcn" id="tvpdn" aria-label="'+T('아래로')+'">↓</button>':''):'')+(x.url&&/^https:\/\//.test(x.url)?'<a class="tvcn" href="'+esc(x.url)+'" target="_blank" rel="noopener">'+T('지도 열기')+'</a>':'')+'<span></span><button type="button" class="tvcn" id="tvpc">'+T('취소')+'</button><button type="button" class="tvok" id="tvps">'+T('저장')+'</button></div></div>'}
function rPass(){const t=TV(),p=t.passport,st=stamps(),cs=new Set(st.map(x=>x.city)),ct=new Set(st.map(x=>x.country).filter(Boolean));
  return bk(T('수첩'),{v:'home'})+'<div class="tvcover">'+svg(p.design||'passport1',{nickname:p.nick||T('여행자')},'tvsv big')+'</div>'
    +'<p class="tvsub">'+T('{b}개국 · {c}개 도시 · 도장 {n}개',{b:ct.size,c:cs.size,n:st.length})+'</p>'
    +(edit==='pass'?'<div class="tvform"><label class="tvf"><span>'+T('여권 이름')+'</span><input id="tvnk" maxlength="16" value="'+esc(p.nick||'')+'" placeholder="'+T('여행자')+'"></label><div class="tvcov">'+[1,2,3,4,5].map(i=>'<button type="button" data-pp="passport'+i+'" class="'+((p.design||'passport1')==='passport'+i?'on':'')+'">'+svg('passport'+i,{nickname:p.nick||T('여행자')},'tvsv')+'</button>').join('')+'</div><div class="tvrow"><span></span><button type="button" class="tvok" id="tvpsv">'+T('저장')+'</button></div></div>'
      :'<div class="tvrow"><span></span><button type="button" class="tvcn" id="tvpe2">'+T('여권 꾸미기')+'</button></div>')
    +(st.length?'<div class="tvst">'+st.map(x=>'<div>'+svg(x.design,{country:(x.country||'').toUpperCase(),city:x.city.toUpperCase(),date:x.date},'tvsv')+'</div>').join('')+'</div>':'<p class="tvnote">'+T('여행을 마치면 도시마다 도장이 찍혀요.')+'</p>')}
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
const CATS=[['air','항공'],['stay','숙박'],['food','식비'],['move','교통'],['shop','쇼핑'],['see','관광'],['etc','기타']];
const catN=k=>(CATS.find(x=>x[0]===k)||CATS[6])[1];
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
function rBook(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const L=(t.book||[]).slice().sort((a,b)=>((a.date||'')+(a.t1||'')).localeCompare((b.date||'')+(b.t1||'')));
  /* 비행기·숙소·교통 칸은 처음부터 보여요(아직 없으면 「눌러서 적기」) */
  const SLOT=[['flight','✈️ 비행기'],['stay','🏨 숙소'],['move','🚆 교통']].filter(([k])=>!L.some(x=>(x.kind||'etc')===k));
  return stepTop(t,3)+'<h2 class="tvh">'+T('예약했어요?')+'</h2>'
    +L.map(x=>edit&&edit.id===x.id?bookForm(t):bookCard(x)).join('')
    +SLOT.map(([k,n])=>edit&&edit.id==='new'&&edit.slot===k?bookForm(t):'<button type="button" class="tvr tvslot" data-bnew="'+k+'"><span>'+T(n)+'</span><em>'+T('눌러서 적기')+'</em><i>›</i></button>').join('')
    +(edit&&edit.id==='new'&&!edit.slot?bookForm(t):'')
    +(edit?'':'<div class="tvrow"><span></span><button type="button" class="tvcn" id="tvbadd">+ '+T('다른 예약')+'</button></div>')
    +'<p class="tvnote">'+T('예약 번호나 결제 정보 대신 필요한 시간과 장소만 남겨요.')+'</p>'+(t.done?'':nextBtn(t,4,T('다음: 짐 챙기기')))}
/* 여행 일기: 날마다 날씨 · 오늘 기억할 장면 · 오늘 한 줄 (적는 대로 저장) */
function rDiary(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const ds=days(t);dayI=Math.max(0,Math.min(ds.length-1,dayI));const k=ds[dayI],d=(t.diary&&t.diary[k])||{};
  /* 오늘 페이지: 기억할 장면 글 + 사진(5장)·스티커 붙이기 */
  if(V.pg)return '<h2 class="tvh">'+T('오늘 페이지')+'</h2>'+dayNav(t,ds)
    +'<label class="tvf"><span>'+T('오늘 기억할 장면')+'</span><textarea id="tvds" class="tvlined" rows="5" maxlength="2000" placeholder="'+T('골목 안 작은 식당에서 첫 끼를 먹었다.')+'">'+esc(d.scene||'')+'</textarea></label>'
    +diaryDeco(t,k)+'<button type="button" class="tvnext sub" id="tvpgb">‹ '+T('오늘로 돌아가기')+'</button>';
  const pl=(t.plan&&t.plan[k])||[],last=key(new Date())>=(t.end||t.start)||dayI===ds.length-1,dn=(d.deco||[]).length,ph=(d.deco||[]).filter(x=>x.ph).length;
  return stepTop(t,5)+(t.done?'<h2 class="tvh">'+T('여행 일지')+'</h2>':'')+dayNav(t,ds)
    +'<div class="tvkinds tvwx">'+WX.map(([q,n])=>'<button type="button" data-wx="'+q+'" class="'+(d.w===q?'on':'')+'">'+T(n)+'</button>').join('')+'</div>'
    +'<h3 class="tvh3">'+T('오늘 갈 곳')+(pl.length?' <small>'+T('{a} / {b} 다녀옴',{a:pl.filter(x=>x.ok).length,b:pl.length})+'</small>':'')+'</h3>'
    +(pl.length?'<div class="tvgo2">'+pl.map(x=>'<div class="tvck"><button type="button" class="ck'+(x.ok?' on':'')+'" data-vk="'+x.id+'" aria-pressed="'+!!x.ok+'" aria-label="'+esc(x.t)+'"></button><span class="'+(x.ok?'done':'')+'">'+(x.time?'<b>'+esc(x.time)+'</b> ':'')+esc(x.t)+'</span></div>').join('')+'</div>':'')
    +'<div class="tvrow"><button type="button" class="tvcn" data-go=\''+esc(JSON.stringify({v:'plan',id:t.id,d:dayI}))+'\'>'+(pl.length?T('갈 곳 고치기'):'+ '+T('갈 곳 적기'))+'</button></div>'
    +bestPh(t,d)
    +'<label class="tvf tvone"><span>'+T('오늘 한 줄')+'</span><input id="tvdl1" maxlength="60" value="'+esc(d.line||'')+'" placeholder="'+T('길을 잃어도 좋았던 날')+'"></label>'
    +dayMoney(t,k)
    +'<button type="button" class="tvr tvpgr" id="tvpgo"><span>'+T('오늘 페이지')+'</span><em>'+((d.scene||'').trim()||dn?[(d.scene||'').trim()?T('글'):'',ph?T('사진 {n}장',{n:ph}):'',dn-ph?T('스티커 {n}개',{n:dn-ph}):''].filter(Boolean).join(' · '):T('글 · 사진 · 스티커'))+'</em><i>›</i></button>'
    +'<div class="tvrow tvend">'+row(T('결산 엽서 보기'),'',{v:'sum',id:t.id})+'</div>'
    +(t.done?'<div class="tvrow"><span></span><button type="button" class="tvcn" id="tvun">'+T('다시 여행 중으로')+'</button></div>':last?'<button type="button" class="tvnext fin" id="tvfin">✈ '+T('여행 끝!')+'</button>':'<p class="tvsub">'+T('「여행 끝!」은 마지막 날에 나와요.')+'</p>')}
/* 오늘의 베스트 사진: 하루 한 장(1280px JPEG로 줄여 IndexedDB에), ★는 여행 대표 사진(첫 화면 카드·엽서) */
const MAXP=1;
function bestPh(t,d){const id=(d.ph||[])[0];
  return '<h3 class="tvh3">'+T('오늘의 베스트 사진')+'</h3>'+(id?'<div class="tvbest"><img alt="" data-tph="'+esc(id)+'">'+(t.cph===id?'<i>★</i>':'')+'</div>'
      +'<div class="tvrow"><button type="button" class="tvcn" id="tvpsc">'+(t.cph===id?T('★ 대표 사진 빼기'):T('★ 대표 사진'))+'</button><button type="button" class="tvcn" id="tvbpc">'+T('바꾸기')+'</button><span></span><button type="button" class="tvdel" id="tvpsx">'+T('지우기')+'</button></div>'
    :'<button type="button" class="tvbest add" id="tvbp">＋ '+T('오늘 제일 좋은 사진 한 장')+'</button>')}
/* 오늘 쓴 돈: 그 날 지출만, 적으면 가계부에 저절로 모여요 */
function dayMoney(t,k){const ex=((t.money&&t.money.ex)||[]).filter(e=>e.date===k),sum=ex.reduce((a,e)=>a+(+e.krw||0),0);
  return '<h3 class="tvh3">'+T('오늘 쓴 돈')+(sum?' <small>'+won(sum)+'</small>':'')+'</h3>'
    +ex.map(e=>edit&&edit.id===e.id?exForm(t):exRow(e,0)).join('')
    +(edit&&edit.id==='new'?exForm(t):'<div class="tvrow"><button type="button" class="tvcn" id="tvxn">+ '+T('지출 적기')+'</button><span></span><button type="button" class="tvcn" data-go=\''+esc(JSON.stringify({v:'money',id:t.id}))+'\'>'+T('가계부 전체')+' ›</button></div>')}
const exRow=(e,dt)=>'<button type="button" class="tvr tvex" data-xe="'+e.id+'"><span>'+(dt?esc(md(e.date||''))+' · ':'')+T(catN(e.cat))+(e.memo?' <small>'+esc(e.memo)+'</small>':'')+'</span><em>'+won(e.krw)+(e.cur&&e.cur!=='KRW'?'<small>'+esc(fmtAmt(e.amt,e.cur))+'</small>':'')+'</em></button>';
let dT=0;
function diaryFlush(){clearTimeout(dT);if(V.v!=='diary')return;const s=$('tvds'),l=$('tvdl1');const t=trip(V.id);if(!t)return;const k=days(t)[dayI];
  if(!t.diary||typeof t.diary!=='object')t.diary={};const o=t.diary[k]||{};if(s)o.scene=s.value;if(l)o.line=l.value.trim();if(!o.scene)delete o.scene;if(!o.line)delete o.line;if(Array.isArray(o.deco)&&!o.deco.length)delete o.deco;if(Array.isArray(o.ph)&&!o.ph.length)delete o.ph;if(!(o.scene||'').trim()&&!o.line&&!o.w&&!(o.deco||[]).length&&!(o.ph||[]).length)delete t.diary[k];else t.diary[k]=o;save()}
/* 가계부 */
function exForm(t){const x=edit.d,P=people(t),m=M(t),cur=x.cur||m.lastCur||tripCur(t),u=UNIT(cur),r=x.rate||m.rates[cur]||fxR(cur)||0,ds=days(t);
  return '<div class="tvform"><div class="tvkinds">'+CATS.map(([q,n])=>'<button type="button" data-cat="'+q+'" class="'+((x.cat||'food')===q?'on':'')+'">'+T(n)+'</button>').join('')+'</div>'
  +'<div class="tvf2"><label class="tvf s"><span>'+T('날짜')+'</span><select id="tvxd">'+ds.map(k=>'<option value="'+k+'"'+((x.date||ds[todayI(t)])===k?' selected':'')+'>'+esc(fmtD(k))+'</option>').join('')+'</select></label><label class="tvf"><span>'+T('내용')+'</span><input id="tvxm" maxlength="40" value="'+esc(x.memo||'')+'" placeholder="'+T('라멘 두 그릇')+'"></label></div>'
  +'<div class="tvf2"><label class="tvf"><span>'+T('금액')+'</span><input id="tvxa" type="number" inputmode="decimal" min="0" step="any" value="'+(x.amt!=null?esc(x.amt):'')+'"></label><label class="tvf s"><span>'+T('통화')+'</span><select id="tvxc">'+CUR.map(c=>'<option'+(c===cur?' selected':'')+'>'+c+'</option>').join('')+'</select></label></div>'
  +'<label class="tvf" id="tvxrw"'+(cur==='KRW'?' hidden':'')+'><span id="tvxrl">'+T('환율: {u} {c} = ? 원',{u,c:cur})+(!m.rates[cur]&&fxR(cur)&&!x.rate?' · '+T('오늘 자동'):'')+'</span><input id="tvxr" type="number" inputmode="decimal" min="0" step="any" value="'+(r?+(r*u).toFixed(4):'')+'"></label>'
  +'<p class="tvsub l" id="tvxk"></p>'
  +(P.length>1?'<div class="tvf"><span>'+T('낸 사람')+'</span><div class="tvkinds">'+P.map(p=>'<button type="button" data-py="'+esc(p)+'" class="'+(p===(x.payer||ME)?'on':'')+'">'+esc(who(p))+'</button>').join('')+'</div></div>'
    +'<div class="tvf"><span>'+T('같이 쓴 사람')+'</span><div class="tvkinds">'+P.map(p=>'<button type="button" data-sp="'+esc(p)+'" class="'+(!x.split||!x.split.length||x.split.indexOf(p)>=0?'on':'')+'">'+esc(who(p))+'</button>').join('')+'</div></div>':'')
  +'<div class="tvrow">'+(x.id?'<button type="button" class="tvdel" id="tvxx">'+T('지우기')+'</button>':'')+'<span></span><button type="button" class="tvcn" id="tvxcn">'+T('취소')+'</button><button type="button" class="tvok" id="tvxs">'+T('저장')+'</button></div></div>'}
function rMoney(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const m=M(t),tot=total(t),P=people(t);
  const byC={};m.ex.forEach(e=>{byC[e.cat||'etc']=(byC[e.cat||'etc']||0)+(+e.krw||0)});
  const L=m.ex.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  let s=bk(T('여행 일지'),{v:'diary',id:t.id})+'<div class="tvbud">'+(m.budget?'<small>'+T('남은 예산')+'</small><b'+(m.budget-tot<0?' class="ov"':'')+'>'+won(m.budget-tot)+'</b><small>'+T('예산 {a} · 지출 {b}',{a:won(m.budget),b:won(tot)})+'</small>':'<small>'+T('쓴 돈')+'</small><b>'+won(tot)+'</b>')
    +(edit==='budget'?'<div class="tvadd"><input id="tvbgi" type="number" inputmode="numeric" min="0" step="1000" value="'+(m.budget||'')+'" placeholder="800000"><button type="button" class="tvok" id="tvbgs">'+T('저장')+'</button></div>':'<button type="button" class="tvcn" id="tvbg">'+(m.budget?T('예산 고치기'):T('예산 정하기'))+'</button>')+'</div>';
  s+=CATS.filter(([q])=>byC[q]).map(([q,n])=>ln(T(n),won(byC[q]))).join('');
  s+='<h3 class="tvh3">'+T('쓴 돈 적기')+'</h3>'+(edit&&edit.id==='new'?exForm(t):'<div class="tvrow"><button type="button" class="tvcn" id="tvxn">+ '+T('지출 더하기')+'</button></div>');
  s+=L.map(e=>edit&&edit.id===e.id?exForm(t):exRow(Object.assign({},e,{date:e.date||t.start}),1)).join('');
  if(P.length>1&&m.ex.length){const st=settle(t);s+='<h3 class="tvh3">'+T('함께 쓴 돈 나누기')+'</h3>'+P.map(p=>ln(esc(who(p)),T('낸 돈 {a} · 내 몫 {b}',{a:won(st.paid[p]),b:won(st.share[p])}))).join('')
    +(st.tr.length?st.tr.map(([a,b,n])=>'<div class="tvln tvtr"><span>'+esc(who(a))+' → '+esc(who(b))+'</span><em>'+won(n)+'</em></div>').join(''):'<p class="tvsub l">'+T('주고받을 돈이 없어요.')+'</p>')}
  s+='<p class="tvnote">'+T('환율은 처음 쓸 때 그날 환율을 저절로 넣고(ExchangeRate-API), 고치면 이 여행 내내 그 값을 써요. 원화는 1원 단위로 맞춰요.')+'</p>'+row(T('결산 엽서 보기'),'',{v:'sum',id:t.id});
  return s}
/* 결산 엽서 */
function rSum(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const ds=days(t),tot=total(t),vn=visitedN(t),dn=diaryN(t),pc=t.post||('postcard'+(1+hash(t.id)%5));
  const f={city:cities(t).join(' · ')||t.country||t.title||'',date:md(t.start)+' – '+md(t.end||t.start),summary:nights(t)+(vn?' · '+T('{n}곳',{n:vn}):''),cost:tot?won(tot):'',memo:t.best||''};
  return bk(T('여행 일지'),{v:'diary',id:t.id,d:0})+(V.fin?'<div class="tvfinb"><b>✈ '+T('여행 끝! 수고했어요')+'</b><small>'+T('여권에 도시마다 도장이 찍혔어요')+'</small></div>':'')
    +(t.cph?'<div class="tvpol"><img alt="" data-tph="'+esc(t.cph)+'"></div>':'')+'<div class="tvpc">'+svg(pc,f,'tvsv')+'</div>'
    +(V.fin?'<div class="tvrow"><button type="button" class="tvok" data-go=\'{"v":"pass"}\'>'+T('여권에서 도장 보기')+'</button><span></span><button type="button" class="tvcn" data-go=\''+esc(JSON.stringify({v:'home'}))+'\'>'+T('닫기')+'</button></div>':'')
    +(edit==='post'?'<div class="tvcov tvpcs">'+[1,2,3,4,5].map(i=>'<button type="button" data-pcd="postcard'+i+'" class="'+(pc==='postcard'+i?'on':'')+'">'+svg('postcard'+i,f,'tvsv')+'</button>').join('')+'</div>':'<div class="tvrow"><span></span><button type="button" class="tvcn" id="tvpcc">'+T('엽서 바꾸기')+'</button></div>')
    +ln(T('다녀온 곳'),T('{n}곳',{n:vn}))+ln(T('남긴 일기'),T('{n}편',{n:dn}))+ln(T('총지출'),won(tot))+ln(T('하루 평균'),won(tot/ds.length))
    +'<label class="tvf tvone"><span>'+T('가장 기억에 남는 순간')+'</span><input id="tvbest" maxlength="30" value="'+esc(t.best||'')+'" placeholder="'+T('강가의 저녁 산책')+'"></label>'
    +'<p class="tvsub l">'+T('다녀온 곳은 일정에서 「다녀왔어요」를 체크한 곳이에요. 하루 평균은 총지출을 여행 날수로 나눠요.')+'</p>'
    +(t.done?row(T('여권에서 도장 보기'),'',{v:'pass'}):'')+row(T('여행 목록으로'),'',{v:'home'})}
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
function rMap(){const mp=V.m==='w'?'w':'kr';
  return bk(T('수첩'),{v:'home'})+'<div class="tvtabs"><button type="button" data-mp="kr" class="'+(mp==='kr'?'on':'')+'">'+T('국내 지도')+'</button><button type="button" data-mp="w" class="'+(mp==='w'?'on':'')+'">'+T('세계 지도')+'</button></div>'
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
const stIds=c=>{const g=STK.find(x=>x[0]===c)||STK[0];return Array.from({length:g[2]},(_,i)=>c+(c==='form'?String(i+1):P2(i+1)))};
const stName=s=>/^(food|table|frame)/.test(s)?'deco/'+s:'st/'+s;
const stFile=s=>(/^(food|table|frame)/.test(s)?'deco/':'travel/st/')+s+'.svg?v=1';
const CHARMS=['charm1','charm2','charm3','charm4','charm5','charm6','charm7','charm8','tag1','tag2','tag3','tag4','tag5'];
const DECO=()=>{const t=TV();if(!t.deco||typeof t.deco!=='object')t.deco={};if(!Array.isArray(t.deco.st))t.deco.st=[];return t.deco};
const MAXC=12,MAXD=10;
const BD={sel:null,pc:'move'};
function pos(it,o){const a=o.area;return {l:(a[0]+it.x*a[2])/o.W*100,t:(a[1]+it.y*a[3])/o.H*100,w:it.w*a[2]/o.W*100}}
const skStyle=(it,o)=>{const p=pos(it,o);return 'left:'+p.l.toFixed(2)+'%;top:'+p.t.toFixed(2)+'%;width:'+p.w.toFixed(2)+'%;transform:translate(-50%,-50%) rotate('+(+it.r||0)+'deg)'};
/* 영수증 스티커(form4) ↔ 가계부 (동생 03 가이드): 이어 두면 그 여행(일기면 그 날) 가계부 숫자로 저절로 바뀌어요. 직접 고치면 끊겨요 */
function receiptF(it){const L=it&&it.s==='form4'&&it.link;if(!L)return null;const t=trip(L.t);if(!t)return null;const ex=((t.money&&t.money.ex)||[]).filter(e=>!L.d||e.date===L.d),sum=ex.reduce((a,e)=>a+(+e.krw||0),0);
  if(L.d){const nm=ex.map(e=>e.memo||T(catN(e.cat))).filter(Boolean);let l1=nm.slice(0,2).join(' · ');if(nm.length>2)l1+=' …';return {line1:l1||fmtD(L.d),line2:fmtD(L.d)+' · '+T('{n}건',{n:ex.length}),line3:T('합계')+' '+won(sum)}}
  return {line1:t.title||T('나의 여행'),line2:nights(t)+' · '+T('{n}건',{n:ex.length}),line3:T('합계')+' '+won(sum)}}
/* 캐리어 영수증이 이어질 여행: 지금 여행 중인 것, 없으면 가장 최근에 떠난 것 */
function curTrip(){const L=TV().trips;if(!L.length)return null;const td=key(new Date()),now=L.filter(t=>!t.done&&t.start<=td&&td<=(t.end||t.start));const t=now[0]||L.slice().sort((a,b)=>(b.start||'').localeCompare(a.start||''))[0];return t?{t:t.id}:null}
const itemHtml=(it,o)=>'<div class="tvsk'+(BD.sel===it.id?' on':'')+'" data-sk="'+esc(it.id)+'" style="'+skStyle(it,o)+'">'+(it.ph?'<span class="tvph" data-ph="'+esc(it.ph)+'" data-fr="'+esc(it.fr||'frame5')+'"></span>':svg(stName(it.s),receiptF(it)||it.f||{},'tvsv'))+'</div>';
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
async function addTvPh(file){const u=await shrinkImg(file,1280,.85),id='p'+uid();await idbSet('tv_'+id,u);PHC[id]=u;return id}
const delTvPh=id=>{if(!id)return;delete PHC[id];try{idbDel('tv_'+id).catch(()=>{})}catch(e){}};
const tripPhs=t=>[...new Set(Object.values(t.diary||{}).flatMap(d=>d?(d.deco||[]).filter(x=>x.ph).map(x=>x.ph).concat(d.ph||[]):[]))];
/* 같은 사진이 앨범·페이지·대표 사진 어디에도 안 쓰일 때만 폰에서 지워요 */
const phUsed=(t,id)=>t.cph===id||Object.values(t.diary||{}).some(d=>d&&((d.ph||[]).indexOf(id)>=0||(d.deco||[]).some(x=>x.ph===id)));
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
function palette(){const c=BD.pc;return '<div class="tvtabs tvpct">'+STK.map(([q,n])=>'<button type="button" data-pc="'+q+'" class="'+(c===q?'on':'')+'">'+T(n)+'</button>').join('')+'</div><div class="tvpal">'+stIds(c).map(s=>'<button type="button" data-add="'+s+'" aria-label="'+T('스티커 붙이기')+'"><img alt="" loading="lazy" src="'+stFile(s)+'"></button>').join('')+'</div>'}
function bindBoard(o){const b=B(),st=b.querySelector('.tvstage'),tool=$('tvtool');if(!st)return;
  const find=()=>o.items().find(x=>x.id===BD.sel),elOf=id=>st.querySelector('.tvsk[data-sk="'+id+'"]');
  const mark=()=>st.querySelectorAll('.tvsk').forEach(x=>x.classList.toggle('on',x.dataset.sk===BD.sel));
  const restyle=it=>{const e=elOf(it.id);if(e)e.setAttribute('style',skStyle(it,o))};
  let lt=0;
  const tl=()=>{const it=find();if(!tool)return;if(!it){tool.innerHTML='<p class="tvsub l">'+T(o.hint)+'</p>';return}
    const isF=it.s&&/^form/.test(it.s)&&!it.link,isR=it.s==='form4'&&o.ctx;
    tool.innerHTML='<div class="tvtl"><button type="button" data-tl="l" aria-label="'+T('왼쪽으로 돌리기')+'">↺</button><button type="button" data-tl="r" aria-label="'+T('오른쪽으로 돌리기')+'">↻</button><button type="button" data-tl="m" aria-label="'+T('작게')+'">－</button><button type="button" data-tl="p" aria-label="'+T('크게')+'">＋</button><button type="button" data-tl="f">'+T('맨 앞으로')+'</button><span></span><button type="button" class="tvdel" data-tl="x">'+T('떼기')+'</button></div>'
      +(isR?'<div class="tvrow tvrc"><button type="button" class="'+(it.link?'tvcn':'tvok')+'" data-tl="rc">'+(it.link?T('가계부와 잇기 끊기'):T('가계부 숫자 넣기'))+'</button>'+(it.link?'<small>'+T('가계부 숫자로 저절로 바뀌어요')+'</small>':'')+'</div>':'')
      +(isF?'<div class="tvform">'+[1,2,3].map(i=>'<label class="tvf"><span>'+T('{n}번째 줄',{n:i})+'</span><input data-ln="line'+i+'" maxlength="24" value="'+esc((it.f||{})['line'+i]||'')+'" placeholder="'+T('비워 두면 예시 글자')+'"></label>').join('')+'</div>':'')
      +(it.ph?'<div class="tvcov tvfrs">'+[1,2,3,4,5].map(i=>'<button type="button" data-fr="frame'+i+'" class="'+((it.fr||'frame5')==='frame'+i?'on':'')+'"><img alt="" src="deco/frame'+i+'.svg?v=1"></button>').join('')+'</div><div class="tvrow"><span></span><button type="button" class="tvcn" data-tl="ph">'+T('사진 바꾸기')+'</button></div>':'');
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
    st.onpointermove=ev=>{if(!mv&&Math.abs(ev.clientX-sx)+Math.abs(ev.clientY-sy)<4)return;mv=true;it.x=+Math.max(0,Math.min(1,x0+(ev.clientX-sx)/(r.width*a[2]/o.W))).toFixed(4);it.y=+Math.max(0,Math.min(1,y0+(ev.clientY-sy)/(r.height*a[3]/o.H))).toFixed(4);restyle(it)};
    st.onpointerup=st.onpointercancel=()=>{st.onpointermove=st.onpointerup=st.onpointercancel=null;if(mv)o.save()}};
  b.querySelectorAll('[data-pc]').forEach(x=>x.onclick=()=>{BD.pc=x.dataset.pc;const p=b.querySelector('.tvpwrap');if(p){p.innerHTML=palette();bindPal()}});
  const bindPal=()=>{b.querySelectorAll('[data-pc]').forEach(x=>x.onclick=()=>{BD.pc=x.dataset.pc;const p=b.querySelector('.tvpwrap');if(p){p.innerHTML=palette();bindPal()}});
    b.querySelectorAll('[data-add]').forEach(x=>x.onclick=()=>{const L=o.items();if(L.length>=o.max){toast(T('스티커는 {n}개까지 붙일 수 있어요',{n:o.max}));return}const s=x.dataset.add,it={id:uid(),s,x:+(.3+Math.random()*.4).toFixed(3),y:+(.3+Math.random()*.4).toFixed(3),w:/^form/.test(s)?o.wf:o.ws,r:0};if(s==='form4'&&o.ctx){const c=o.ctx();if(c)it.link=c}L.push(it);BD.sel=it.id;o.save();o.redraw()})};
  bindPal();tl()}
function rDeco(){const d=DECO(),bg='<img class="tvcase" alt="" src="'+esc(caseImg(!!d.charm))+'"><div class="tvsafe" style="left:'+(SAFE[0]/CW*100).toFixed(2)+'%;top:'+(SAFE[1]/CH*100).toFixed(2)+'%;width:'+(SAFE[2]/CW*100).toFixed(2)+'%;height:'+(SAFE[3]/CH*100).toFixed(2)+'%"></div>'+charmHtml(d);
  return bk(T('수첩'),{v:'home'})+'<h2 class="tvh">'+T('캐리어 꾸미기')+'</h2>'+boardHtml(CASE,bg,d.st,'case')+'<div id="tvtool"></div>'
    +'<h3 class="tvh3">'+T('스티커')+' <small>'+d.st.length+' / '+MAXC+'</small></h3><div class="tvpwrap">'+palette()+'</div>'
    +'<h3 class="tvh3">'+T('키링 · 네임택')+'</h3><div class="tvcharms"><button type="button" data-ch="" class="'+(d.charm?'':'on')+'">'+T('처음 그대로')+'</button>'+CHARMS.map(c=>'<button type="button" data-ch="'+c+'" class="'+(d.charm===c?'on':'')+'"><img alt="" src="travel/'+c+'.svg?v=1"></button>').join('')+'</div>'
    +(/^tag/.test(d.charm||'')?'<label class="tvf"><span>'+T('네임택에 적을 별명')+'</span><input id="tvtg" maxlength="10" value="'+esc(d.tag||'')+'" placeholder="'+esc(TV().passport.nick||T('나의 가방'))+'"></label>':'')
    +'<p class="tvnote">'+T('꾸민 캐리어는 방에서도 그대로 보여요. 네임택엔 별명만 적어요(주소·전화번호는 적지 않아요).')+'</p>'}
const pageO={W:300,H:220,area:[0,0,300,220]};
function diaryDeco(t,k){const d=(t.diary&&t.diary[k])||{},L=d.deco||[];return '<h3 class="tvh3">'+T('사진·스티커 붙이기')+' <small>'+T('사진 {a} / 5',{a:L.filter(x=>x.ph).length})+'</small></h3>'+boardHtml(pageO,'<div class="tvpaper"></div>',L,'page')+'<div id="tvtool"></div>'
  +'<div class="tvrow"><button type="button" class="tvcn" id="tvaddph">+ '+T('사진')+'</button><button type="button" class="tvcn" id="tvpalt">'+(V.pal?T('스티커 닫기'):'+ '+T('스티커'))+'</button></div>'+(V.pal?'<div class="tvpwrap">'+palette()+'</div>':'')}
/* 지출 적기(가계부·여행 일지 「오늘 쓴 돈」 같이 써요) */
function bindEx(t,nd,rr){const b=B(),m=M(t),P=people(t);
    if($('tvxn'))$('tvxn').onclick=()=>{edit={id:'new',d:Object.assign({cat:'food',cur:m.lastCur||tripCur(t)},nd)};rr();const i=$('tvxa');if(i)i.focus()};
    b.querySelectorAll('[data-xe]').forEach(x=>x.onclick=()=>{const it=m.ex.find(y=>y.id===x.dataset.xe);if(it){edit={id:it.id,d:JSON.parse(JSON.stringify(it))};rr()}});
    if(!$('tvxs'))return;const one=(sel)=>b.querySelectorAll(sel).forEach(x=>x.onclick=()=>b.querySelectorAll(sel).forEach(y=>y.classList.toggle('on',y===x)));one('[data-cat]');one('[data-py]');
      b.querySelectorAll('[data-sp]').forEach(x=>x.onclick=()=>{x.classList.toggle('on');if(!b.querySelector('[data-sp].on'))x.classList.add('on');prev()});
      const rate=()=>{const c=$('tvxc').value;return c==='KRW'?1:(+$('tvxr').value||0)/UNIT(c)};
      const prev=()=>{const c=$('tvxc').value,a=+$('tvxa').value||0,r=rate(),k=Math.round(a*r),sp=b.querySelectorAll('[data-sp].on').length||1;$('tvxk').textContent=a&&r?(c==='KRW'?'':fmtAmt(a,c)+' = ')+won(k)+(P.length>1&&sp>1?' · '+T('{n}명이 나눠요',{n:sp}):''):''};
      const fill=()=>{const c=$('tvxc').value,u=UNIT(c),r=m.rates[c]||fxR(c);$('tvxrw').hidden=c==='KRW';$('tvxrl').textContent=T('환율: {u} {c} = ? 원',{u,c})+(!m.rates[c]&&fxR(c)?' · '+T('오늘 자동'):'');$('tvxr').value=r?+(r*u).toFixed(4):'';prev()};
      $('tvxc').onchange=fill;
      /* 환율을 아직 못 받았으면 받아서 빈 칸에 넣어요 */
      fxLoad(()=>{const c=$('tvxc')&&$('tvxc').value;if(c&&c!=='KRW'&&$('tvxr')&&!$('tvxr').value)fill()});
      $('tvxa').addEventListener('input',prev);$('tvxr').addEventListener('input',prev);prev();
      $('tvxcn').onclick=()=>{edit=null;rr()};
      $('tvxs').onclick=()=>{const a=+$('tvxa').value,c=$('tvxc').value,r=rate();if(!(a>0)){toast(T('금액을 적어 주세요'));$('tvxa').focus();return}if(!(r>0)){toast(T('환율을 적어 주세요'));$('tvxr').focus();return}
        const o=edit.id==='new'?{id:uid()}:m.ex.find(y=>y.id===edit.id)||{id:uid()};o.date=$('tvxd').value;o.cat=(b.querySelector('[data-cat].on')||{dataset:{}}).dataset.cat||'etc';o.memo=$('tvxm').value.trim();if(!o.memo)delete o.memo;o.amt=a;o.cur=c;o.rate=r;o.krw=Math.round(a*r);
        if(P.length>1){o.payer=(b.querySelector('[data-py].on')||{dataset:{py:ME}}).dataset.py;const sp=[...b.querySelectorAll('[data-sp].on')].map(x=>x.dataset.sp);if(sp.length&&sp.length<P.length)o.split=sp;else delete o.split}
        if(c!=='KRW')m.rates[c]=r;m.lastCur=c;if(m.ex.indexOf(o)<0)m.ex.push(o);save();edit=null;rr()};
      if($('tvxx'))$('tvxx').onclick=e=>arm(e.currentTarget,()=>{m.ex=m.ex.filter(y=>y.id!==edit.id);save();edit=null;rr()})}
function finish(t){t.done=true;t.doneAt=Date.now();delete t.step;save();toast(T('여권에 도장이 찍혔어요'));go({v:'sum',id:t.id,fin:1})}
/* ---------- 묶기 ---------- */
function arm(btn,fn,lab){if(btn.classList.contains('arm')){fn();return}const o=btn.innerHTML;btn.classList.add('arm');btn.textContent=lab||T('한 번 더 누르면 지워요');setTimeout(()=>{if(btn.isConnected){btn.classList.remove('arm');btn.innerHTML=o}},3000)}
function bind(){const b=B();
  b.querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>{try{go(JSON.parse(x.dataset.go))}catch(e){}});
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
      x.title=ti;x.country=f.country.trim();x.cities=f.cities.trim();x.start=f.start;x.end=f.end||f.start;x.people=f.people.trim();x.cover=f.cover||x.cover||'cover'+(1+hash(x.id)%8);save();go(isNew?stepV(x,2):resumeV(x))}}
  if(V.v==='trip'){const t=trip(V.id);
    if($('tvfin'))$('tvfin').onclick=e=>arm(e.currentTarget,()=>finish(t),T('한 번 더 누르면 여행을 마쳐요'));
    if($('tvun'))$('tvun').onclick=()=>{t.done=false;delete t.doneAt;save();render()};
    $('tvdl').onclick=e=>arm(e.currentTarget,()=>{const tv=TV();tripPhs(t).forEach(delTvPh);tv.trips=tv.trips.filter(x=>x.id!==t.id);save();go({v:'home'})})}
  if(V.v==='pack'){const t=trip(V.id),pk=t.pack;
    b.querySelectorAll('[data-ck]').forEach(x=>x.onclick=()=>{const it=pk.find(y=>y.id===x.dataset.ck);if(it){it.ok=!it.ok;save();render()}});
    b.querySelectorAll('[data-rm]').forEach(x=>x.onclick=()=>{t.pack=pk.filter(y=>y.id!==x.dataset.rm);save();render()});
    const add=()=>{const v=$('tvpi').value.trim();if(!v)return;v.split(/[,，\n]/).map(s=>s.trim()).filter(Boolean).forEach(s=>pk.push({id:uid(),t:s,ok:false}));save();render();const i=$('tvpi');if(i)i.focus()};
    $('tvpa').onclick=add;$('tvpi').onkeydown=e=>{if(e.key==='Enter')add()};
    if($('tvpb'))$('tvpb').onclick=()=>{basic(t).forEach(s=>pk.push({id:uid(),t:T(s),ok:false}));save();render()};
    if($('tvpp'))$('tvpp').onclick=()=>{const prev=TV().trips.filter(x=>x.id!==t.id&&(x.pack||[]).length).sort((a,c)=>(c.start||'').localeCompare(a.start||''))[0];if(!prev)return;const have=new Set(pk.map(x=>x.t));let n=0;prev.pack.forEach(x=>{if(!have.has(x.t)){pk.push({id:uid(),t:x.t,ok:false});n++}});save();render();toast(T('{n}개를 불러왔어요 (체크는 비워요)',{n}))}}
  if(V.v==='plan'){const t=trip(V.id),ds=days(t),k=ds[dayI];if(!t.plan||typeof t.plan!=='object')t.plan={};const L=t.plan[k]||[];
    $('tvdp').onclick=()=>{dayI--;edit=null;render()};$('tvdn').onclick=()=>{dayI++;edit=null;render()};
    $('tvpn').onclick=()=>{edit={id:'new',kind:'see'};render();const i=$('tvpx');if(i)i.focus()};
    b.querySelectorAll('[data-pe]').forEach(x=>x.onclick=()=>{edit={id:x.dataset.pe};render()});
    b.querySelectorAll('[data-kind]').forEach(x=>x.onclick=()=>b.querySelectorAll('[data-kind]').forEach(y=>y.classList.toggle('on',y===x)));
    if($('tvps')){const it=edit.id==='new'?null:L.find(x=>x.id===edit.id),i=it?L.indexOf(it):-1;
      $('tvpc').onclick=()=>{edit=null;render()};
      $('tvps').onclick=()=>{const tx=$('tvpx').value.trim();if(!tx){toast(T('할 일이나 장소를 적어 주세요'));return}const url=$('tvpu').value.trim();if(url&&!/^https:\/\//.test(url)){toast(T('지도 링크는 https:// 로 시작해야 해요'));return}
        const o=it||{id:uid()};o.time=$('tvpt').value;o.t=tx;o.kind=(b.querySelector('[data-kind].on')||{dataset:{}}).dataset.kind||'etc';if(url)o.url=url;else delete o.url;if($('tvpok'))o.ok=$('tvpok').checked;if(!it){L.push(o);t.plan[k]=L;if(o.time)L.sort((a,c)=>(a.time||'99').localeCompare(c.time||'99'))}save();edit=null;render()};
      if($('tvpd'))$('tvpd').onclick=e=>arm(e.currentTarget,()=>{L.splice(i,1);if(!L.length)delete t.plan[k];save();edit=null;render()});
      if($('tvpup'))$('tvpup').onclick=()=>{[L[i-1],L[i]]=[L[i],L[i-1]];save();render()};
      if($('tvpdn'))$('tvpdn').onclick=()=>{[L[i+1],L[i]]=[L[i],L[i+1]];save();render()}}}
  if(V.v==='pass'){const p=TV().passport;
    if($('tvpe2'))$('tvpe2').onclick=()=>{edit='pass';render()};
    b.querySelectorAll('[data-pp]').forEach(x=>x.onclick=()=>{p.nick=$('tvnk').value.trim();p.design=x.dataset.pp;save();render()});
    if($('tvpsv'))$('tvpsv').onclick=()=>{p.nick=$('tvnk').value.trim();save();edit=null;render()}}
  const dnav=()=>{if($('tvdp'))$('tvdp').onclick=()=>{diaryFlush();dayI--;edit=null;render()};if($('tvdn'))$('tvdn').onclick=()=>{diaryFlush();dayI++;edit=null;render()}};
  if(V.v==='book'){const t=trip(V.id);if(!Array.isArray(t.book))t.book=[];
    const rd=()=>{const d=edit.d,v=i=>$(i)?$(i).value.trim():undefined;d.name=v('tvbn');d.date=v('tvbd');d.t1=v('tvb1');d.memo=v('tvbm');['from','to','date2','t2'].forEach((k,i)=>{const x=v(['tvbf','tvbt','tvbd2','tvb2'][i]);if(x!==undefined)d[k]=x;else delete d[k]})};
    if($('tvbadd'))$('tvbadd').onclick=()=>{edit={id:'new',d:{kind:'flight'}};render();const i=$('tvbn');if(i)i.focus()};
    b.querySelectorAll('[data-bnew]').forEach(x=>x.onclick=()=>{edit={id:'new',slot:x.dataset.bnew,d:{kind:x.dataset.bnew}};render();const i=$('tvbn');if(i)i.focus()});
    b.querySelectorAll('[data-be]').forEach(x=>x.onclick=()=>{const it=t.book.find(y=>y.id===x.dataset.be);if(it){edit={id:it.id,d:JSON.parse(JSON.stringify(it))};render()}});
    b.querySelectorAll('[data-bk]').forEach(x=>x.onclick=()=>{rd();edit.d.kind=x.dataset.bk;render()});
    if($('tvbs')){$('tvbc').onclick=()=>{edit=null;render()};
      $('tvbs').onclick=()=>{rd();const d=edit.d;if(!d.name&&!d.from&&!d.to){toast(T('이름이나 장소를 적어 주세요'));return}if(d.kind==='stay'&&d.date2&&d.date&&d.date2<d.date){toast(T('체크아웃이 체크인보다 빨라요'));return}
        Object.keys(d).forEach(k=>{if(d[k]===''||d[k]==null)delete d[k]});if(edit.id==='new'){d.id=uid();t.book.push(d)}else{const i=t.book.findIndex(y=>y.id===edit.id);if(i>=0)t.book[i]=Object.assign({id:edit.id},d)}save();edit=null;render()};
      if($('tvbx'))$('tvbx').onclick=e=>arm(e.currentTarget,()=>{t.book=t.book.filter(y=>y.id!==edit.id);save();edit=null;render()})}}
  if(V.v==='diary'){const t=trip(V.id);dnav();
    const later=()=>{clearTimeout(dT);dT=setTimeout(diaryFlush,600)};['tvds','tvdl1'].forEach(i=>{const el=$(i);if(el){el.addEventListener('input',later);el.addEventListener('blur',diaryFlush)}});
    b.querySelectorAll('[data-wx]').forEach(x=>x.onclick=()=>{const k=days(t)[dayI];if(!t.diary||typeof t.diary!=='object')t.diary={};const o=t.diary[k]=t.diary[k]||{};o.w=o.w===x.dataset.wx?'':x.dataset.wx;b.querySelectorAll('[data-wx]').forEach(y=>y.classList.toggle('on',y.dataset.wx===o.w));diaryFlush()})}
  if(V.v==='money'){const t=trip(V.id),m=M(t),P=people(t);
    if($('tvbg'))$('tvbg').onclick=()=>{edit='budget';render();const i=$('tvbgi');if(i)i.focus()};
    if($('tvbgs'))$('tvbgs').onclick=()=>{const n=Math.round(+$('tvbgi').value||0);if(n>0)m.budget=n;else delete m.budget;save();edit=null;render()};
    bindEx(t,{},render)}

  if(V.v==='sum'){const t=trip(V.id);
    if($('tvpcc'))$('tvpcc').onclick=()=>{edit='post';render()};
    b.querySelectorAll('[data-pcd]').forEach(x=>x.onclick=()=>{t.post=x.dataset.pcd;save();edit=null;render()});
    let bt=0;const sb=()=>{clearTimeout(bt);const v=$('tvbest').value.trim();if(v)t.best=v;else delete t.best;save();const tx=b.querySelector('.tvpc [data-field="memo"]');if(tx)tx.textContent=v};
    $('tvbest').addEventListener('input',()=>{clearTimeout(bt);bt=setTimeout(sb,500)});$('tvbest').addEventListener('change',sb)}
  if(V.v==='map'){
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
      const it={id:uid(),ph:id,fr:'frame3',x:+(.35+Math.random()*.3).toFixed(3),y:.47,w:.42,r:0};L.push(it);BD.sel=it.id;V.pg=1;return true};
    bindBoard({W:300,H:220,area:[0,0,300,220],ctx:()=>({t:t.id,d:k}),max:MAXD,ws:.22,wf:.5,hint:'사진이나 스티커를 붙이고, 눌러 고른 뒤 끌어 옮겨요.',items,save:()=>{keep();diaryFlush()},redraw:rr,drop:id=>dropPh(t,id)});
    if($('tvpgo'))$('tvpgo').onclick=()=>{diaryFlush();V.pg=1;render();const s=$('sub')&&$('sub').querySelector('.sbody');if(s)s.scrollTop=0};
    if($('tvpgb'))$('tvpgb').onclick=()=>{keep();diaryFlush();V.pg=0;BD.sel=null;render()};
    if($('tvaddph'))$('tvaddph').onclick=()=>pick(async fl=>{try{const id=await addTvPh(fl);if(!onPage(id))dropPh(t,id);rr()}catch(e){toast(T('사진을 못 읽었어요'))}});
    if($('tvpalt'))$('tvpalt').onclick=()=>{V.pal=!V.pal;rr()};
    /* 베스트 사진: 하루 한 장 · 바꾸기 · ★ 대표 · 지우기 */
    const best=()=>(day().ph||[])[0];
    if($('tvbp'))$('tvbp').onclick=()=>pick(async fl=>{try{const id=await addTvPh(fl),o=day();o.ph=[id].concat((o.ph||[]).slice(1));if(!t.cph)t.cph=id;diaryFlush();save();render()}catch(e){toast(T('사진을 못 읽었어요'))}});
    if($('tvbpc'))$('tvbpc').onclick=()=>pick(async fl=>{try{const id=await addTvPh(fl),o=day(),old=(o.ph||[])[0];o.ph=[id].concat((o.ph||[]).slice(1));if(t.cph===old)t.cph=id;diaryFlush();save();dropPh(t,old);render()}catch(e){toast(T('사진을 못 읽었어요'))}});
    if($('tvpsc'))$('tvpsc').onclick=()=>{const id=best();if(!id)return;if(t.cph===id)delete t.cph;else t.cph=id;save();rr()};
    if($('tvpsx'))$('tvpsx').onclick=e=>arm(e.currentTarget,()=>{const o=day(),id=best();if(!id)return;o.ph=(o.ph||[]).slice(1);if(t.cph===id){delete t.cph;const n=tripPhs(t).find(x=>x!==id);if(n)t.cph=n}diaryFlush();dropPh(t,id);render()},T('한 번 더 누르면 사진을 지워요'));
    /* 오늘 갈 곳: 누르면 「다녀왔어요」 */
    b.querySelectorAll('[data-vk]').forEach(x=>x.onclick=()=>{const L=(t.plan&&t.plan[k])||[],it=L.find(y=>y.id===x.dataset.vk);if(!it)return;it.ok=!it.ok;rr()});
    /* 오늘 쓴 돈 · 여행 끝 · 다시 여행 중으로 */
    bindEx(t,{date:k},()=>{diaryFlush();render()});
    if($('tvfin'))$('tvfin').onclick=e=>arm(e.currentTarget,()=>{diaryFlush();finish(t)},T('한 번 더 누르면 여행을 마쳐요'));
    if($('tvun'))$('tvun').onclick=()=>{t.done=false;delete t.doneAt;t.step=5;save();render()}}
}
/* 방 화면 위 「‹ 방」: 수첩 안쪽 화면이면 한 칸씩 돌아가요 */
window.tvBack=()=>{diaryFlush();if(V.v==='home')return false;const t=V.id&&trip(V.id);go(t&&(V.v==='money'||V.v==='sum')&&!V.fin?{v:'diary',id:t.id,d:t.done?0:undefined}:{v:'home'});return true};
window.addEventListener('pagehide',diaryFlush);document.addEventListener('visibilitychange',()=>{if(document.hidden)diaryFlush()});
window.tvOpen=()=>{TV();V={v:'home'};edit=null;render()};
window.CTWTravel={data:TV,stamps,go,settle,people,autoVisited,caseDeco};
})();
