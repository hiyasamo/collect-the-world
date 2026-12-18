/* 달력 일정 (2026-12-18 지희: "반복되는 일정 한 번에 입력… 월급날·이자·생일", 삼성 캘린더처럼 색 띠 · 며칠짜리 일정 · 또렷한 글씨)
   - 일정은 규칙만 저장해요: R.dpg.ev = [{id,n:이름,c:색 번호,t:종류,…}]
       t:'d' 하루 {d:'YYYY-MM-DD'} · 'p' 며칠 동안 {d:시작,e:끝} · 'w' 매주 {wd:[0=월…6=일]} · 'm' 매달 {md:1~31, 짧은 달은 말일} · 'y' 매년 {mo:1~12,md:1~31}
     날짜마다 글을 써넣지 않고 화면에 겹쳐 보여 줘서, 한 군데만 고치면 다 바뀌고 지워도 흔적이 없어요. 메모(R.dpg.cal)·일기·스티커 기록은 안 건드려요.
   - 달력: 날짜 칸 위에 색 띠(.cev)로. 며칠짜리는 길게 이어지고 주가 바뀌면 줄을 바꿔요. 한 칸에 4개까지, 넘으면 +n.
     칸 높이는 그 달에서 가장 바쁜 주에 맞춰 모든 주가 같이 늘어나요(스티커·형광펜 층이 달력 높이에 비례라, 주마다 다르면 자리가 어긋나서).
   - 나의 일주일: 글 쓰는 자리 맨 위에 글자로만(.wev). 네가 쓴 글은 그 아래 그대로.
   - 「+ 일정」: 이름 · 언제(하루/며칠 동안/매주/매달/매년) · 색 6가지. 아래 목록에서 고치기·지우기. */
(function(){
'use strict';
const $=id=>document.getElementById(id),kw=$('dkw'),ww=$('dww');if(!kw)return;
const COL=[['#e2cdf0','#4a3460'],['#c4e0f6','#264668'],['#fce8a0','#60480a'],['#cde8c4','#2c5428'],['#fad0d6','#70303a'],['#e8e4dc','#46403a']],CN=['보라','파랑','노랑','초록','분홍','회색'];
const P2=n=>String(n).padStart(2,'0'),DK=d=>d.getFullYear()+'-'+P2(d.getMonth()+1)+'-'+P2(d.getDate()),PD=k=>{const a=String(k).split('-').map(Number);return new Date(a[0],a[1]-1,a[2])};
const EV=()=>{const g=(R.dpg=R.dpg||{});if(!Array.isArray(g.ev))g.ev=[];return g.ev};
const save=()=>{try{window.dpFlush?window.dpFlush():saveR()}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dim=(y,m)=>new Date(y,m+1,0).getDate();
/* 그 날에 걸리는 일정 */
function hits(e,d){const k=DK(d);
  if(e.t==='d')return e.d===k;if(e.t==='p')return !!e.d&&!!e.e&&e.d<=k&&k<=e.e;
  if(e.t==='w')return Array.isArray(e.wd)&&e.wd.indexOf((d.getDay()+6)%7)>=0;
  if(e.t==='m')return d.getDate()===Math.min(+e.md||1,dim(d.getFullYear(),d.getMonth()));
  if(e.t==='y')return d.getMonth()+1===+e.mo&&d.getDate()===Math.min(+e.md||1,dim(d.getFullYear(),d.getMonth()));
  return false}
const on=d=>{const L=EV().filter(e=>e&&e.n&&hits(e,d));return L.filter(e=>e.t==='p').concat(L.filter(e=>e.t!=='p'))};/* 며칠짜리 먼저 */
const rule=e=>{const W='월화수목금토일',md=k=>{const d=PD(k);return (d.getMonth()+1)+'/'+d.getDate()};
  return e.t==='d'?md(e.d):e.t==='p'?md(e.d)+' ~ '+md(e.e):e.t==='w'?'매주 '+(e.wd||[]).slice().sort().map(i=>W[i]).join(' · '):e.t==='m'?'매달 '+e.md+'일':e.t==='y'?'매년 '+e.mo+'월 '+e.md+'일':''};

/* 법정 공휴일(holidays.js): 날짜는 빨갛게, 이름은 작은 빨간 글씨로. 내 일정이 아니라서 저장하지 않아요 */
const HOL=k=>{try{return window.CTWHoliday?window.CTWHoliday(k):''}catch(e){return ''}},HOLS=k=>{try{return window.CTWHoliday?window.CTWHoliday.short(k):''}catch(e){return ''}};

/* ---------- 달력 ---------- */
const grid=kw.querySelector('.ctw-calendar-grid');let lay=null,rq=0;
function cells(){return [...kw.querySelectorAll('.dkc')].filter(b=>b.dataset.dateKey&&b.style.visibility!=='hidden'&&getComputedStyle(b).display!=='none')}
/* 앞달·다음달 날짜(2026-12-19 지희: 삼성 캘린더처럼 이어지는 날짜를 흐린 회색으로)
   빈칸(.dkc 가 visibility:hidden)은 그대로 두고, 그 위에 겹쳐 그려요. 다른 기능들이 "숨은 칸 = 이 달이 아님"으로 알고 있어서요.
   날짜가 하나라도 있는 줄만 채워요. 누르면 그 날 메모 창이 열려요(index 의 ctwCalPop). */
const KOF=new WeakMap(),ADJ=new WeakSet(),K=b=>KOF.get(b)||b.dataset.dateKey;
function slots(){const A=[...kw.querySelectorAll('.dkc')],vis=b=>!!b.dataset.dateKey&&b.style.visibility!=='hidden',i0=A.findIndex(vis);if(i0<0)return [];
  const d0=PD(A[i0].dataset.dateKey),out=[];
  A.forEach((b,i)=>{if(getComputedStyle(b).display==='none')return;const r=Math.floor(i/7);if(!A.slice(r*7,r*7+7).some(vis))return;
    if(vis(b)){KOF.set(b,b.dataset.dateKey);ADJ.delete(b)}else{KOF.set(b,DK(new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+i-i0)));ADJ.add(b)}b._ci=i;out.push(b)});
  return out}
let tapl=null;
function renderCal(){cancelAnimationFrame(rq);rq=requestAnimationFrame(()=>{build();requestAnimationFrame(place)})}
let items=[];
function build(){if(!grid)return;if(!lay||!lay.isConnected){lay=document.createElement('div');lay.className='cevl';lay.setAttribute('aria-hidden','true');grid.appendChild(lay)}
  if(!tapl||!tapl.isConnected){tapl=document.createElement('div');tapl.className='cadjl';grid.appendChild(tapl)}
  lay.replaceChildren();tapl.replaceChildren();items=[];const C=slots();if(!C.length)return;
  const byKey={};C.forEach(b=>byKey[K(b)]={b,per:[],one:[],lanes:0});
  const all=EV().filter(e=>e&&e.n);
  /* 앞달·다음달 칸: 흐린 숫자 · 메모 · 누르는 자리 */
  C.filter(b=>ADJ.has(b)).forEach(b=>{const k=K(b),d=PD(k),n=document.createElement('span');n.className='cadj-n'+(b._ci%7===6||HOL(k)?' r':b._ci%7===5?' b':'');n.textContent=d.getDate();lay.appendChild(n);items.push({el:n,a:b,b:b,num:1});
    const t=((R.dpg||{}).cal||{})[k];if(t){const m=document.createElement('span');m.className='cadj-m';m.textContent=t;lay.appendChild(m);items.push({el:m,a:b,b:b,memo:1})}
    const tb=document.createElement('button');tb.type='button';tb.className='cadj-t';tb.setAttribute('aria-label',(d.getMonth()+1)+'월 '+d.getDate()+'일');tb.onclick=()=>{if(kw.classList.contains('kedit')||window.ctwCalendarPurpose||window.ctwMoodCalendar)return;try{window.ctwCalPop(k)}catch(e){}};tapl.appendChild(tb);items.push({el:tb,a:b,b:b,tap:1})});
  /* 공휴일 이름표(띠보다 위, 숫자 바로 아래) */
  C.forEach(b=>{const h=HOLS(K(b));b.classList.toggle('cev-hol',!!h&&!ADJ.has(b));if(!h)return;const el=document.createElement('span');el.className='chol'+(ADJ.has(b)?' adj':'');h.split('·').forEach(t=>{const i=document.createElement('i');i.textContent=t;if(t.length>5)i.className='sm';el.appendChild(i)});lay.appendChild(el);items.push({el,a:b,b:b,hol:1})});
  /* 며칠짜리: 주마다 한 토막씩, 겹치면 아래 줄로 */
  const weeks={};C.forEach(b=>{const d=PD(K(b)),mon=new Date(d.getFullYear(),d.getMonth(),d.getDate()-((d.getDay()+6)%7));(weeks[DK(mon)]=weeks[DK(mon)]||[]).push(b)});
  Object.values(weeks).forEach(W=>{const used=[];all.filter(e=>e.t==='p'&&e.d&&e.e&&e.d<=e.e).forEach(e=>{const seg=W.filter(b=>e.d<=K(b)&&K(b)<=e.e);if(!seg.length)return;
      let ln=0;while(seg.some(b=>(used[ln]||{})[K(b)]))ln++;used[ln]=used[ln]||{};seg.forEach(b=>{used[ln][K(b)]=1;byKey[K(b)].lanes=Math.max(byKey[K(b)].lanes,ln+1)});
      const el=document.createElement('span');el.className='cev cev-bar'+(seg.every(b=>ADJ.has(b))?' adj':'');el.textContent=e.n;el.style.background=(COL[e.c]||COL[1])[0];el.style.color=(COL[e.c]||COL[1])[1];lay.appendChild(el);items.push({el,a:seg[0],b:seg[seg.length-1],ln})})});
  /* 하루짜리·반복 */
  C.forEach(b=>{const d=PD(K(b)),L=all.filter(e=>e.t!=='p'&&hits(e,d)),o=byKey[K(b)],room=Math.max(0,4-o.lanes),show=L.length>room?L.slice(0,Math.max(0,room-1)):L,more=L.length-show.length;
    show.forEach(e=>{const el=document.createElement('span');el.className='cev'+(ADJ.has(b)?' adj':'');el.textContent=e.n;el.style.background=(COL[e.c]||COL[1])[0];el.style.color=(COL[e.c]||COL[1])[1];lay.appendChild(el);items.push({el,a:b,b:b,one:1})});
    if(more>0){const el=document.createElement('span');el.className='cev cev-more'+(ADJ.has(b)?' adj':'');el.textContent='+'+more;lay.appendChild(el);items.push({el,a:b,b:b,one:1})}
    b.dataset.cevLanes=o.lanes});
  kw.classList.toggle('cev-on',true)}
function place(){if(!lay||!grid)return;const TOP=33,LH=18,GAP=2,stack={},off={};
  /* 1) 가로 자리·폭을 먼저 잡고 높이를 재요 */
  items.forEach(it=>{const x=it.a.offsetLeft+2,w=it.b.offsetLeft+it.b.offsetWidth-2-x;it.el.style.left=x+'px';it.el.style.width=Math.max(8,w)+'px'});
  const vc=cells()[0],vn=vc&&vc.querySelector('.ctw-day-number'),NT=vn?Math.round(vn.getBoundingClientRect().top-vc.getBoundingClientRect().top):6;
  /* 공휴일 이름표가 있는 주는 그 높이만큼 띠를 다 같이 내려요(며칠짜리 띠가 주 안에서 한 줄로 이어지게) */
  const wk=b=>b.offsetTop;items.forEach(it=>{if(it.hol)off[wk(it.a)]=Math.max(off[wk(it.a)]||0,it.el.offsetHeight+1)});
  const C=slots();C.forEach(b=>{stack[K(b)]=(off[wk(b)]||0)+(+b.dataset.cevLanes||0)*(LH+GAP)});
  items.forEach(it=>{if(it.num||it.tap||it.memo)return;if(it.hol)it.dy=-2;else if(it.one){const k=K(it.a);it.dy=stack[k];stack[k]+=it.el.offsetHeight+GAP}else it.dy=(off[wk(it.a)]||0)+it.ln*(LH+GAP)});
  /* 2) 메모 글씨를 띠 아래로 밀고, 칸 높이를 가장 바쁜 날에 맞춰요 */
  C.forEach(b=>{const s=b.querySelector('.dks'),h=stack[K(b)]||0;if(s)s.style.marginTop=(h?h+4:3)+'px';b.style.minHeight=Math.max(77,TOP+h+6)+'px'});
  items.forEach(it=>{if(it.memo){const k=K(it.a);it.dy=(stack[k]||0)+(stack[k]?3:1);stack[k]=(stack[k]||0)+it.el.offsetHeight+4}});
  C.forEach(b=>{b.style.minHeight=Math.max(77,TOP+(stack[K(b)]||0)+6)+'px'});
  /* 3) 세로 자리 */
  requestAnimationFrame(()=>{items.forEach(it=>{if(it.tap){it.el.style.top=it.a.offsetTop+'px';it.el.style.height=it.a.offsetHeight+'px';it.el.style.left=it.a.offsetLeft+'px';it.el.style.width=it.a.offsetWidth+'px'}else it.el.style.top=(it.a.offsetTop+(it.num?NT:TOP+it.dy))+'px'})})}
window.addEventListener('ctw:calendar-render',renderCal);
if(grid&&window.ResizeObserver)new ResizeObserver(()=>{if(lay)requestAnimationFrame(place)}).observe(grid);

/* ---------- 나의 일주일: 글 쓰는 자리 맨 위에 글자로 ---------- */
function renderWeek(){if(!ww)return;const m=(ww.dataset.weekStart||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  ww.querySelectorAll('.ctw-week-row').forEach((row,i)=>{let box=row.querySelector('.wev');const dd=m?new Date(+m[1],+m[2]-1,+m[3]+i):null,/* 며칠짜리 일정은 시작한 날·끝나는 날에만 「이름 시작」「이름 끝」으로(2026-12-19 지희: 날마다 다 나오니 난리) */
      dk=dd?DK(dd):'',L=dd?on(dd).filter(e=>e.t!=='p'||e.d===dk||e.e===dk).map(e=>e.t!=='p'||e.d===e.e?e:Object.assign({},e,{n:e.n+(e.d===dk?' 시작':' 끝')})):[],hn=dd?HOL(dk):'';row.classList.toggle('wev-hol',!!hn);
    if(!L.length&&!hn){if(box)box.remove();row.style.removeProperty('--wev-h');row.classList.remove('has-wev');return}
    if(!box){box=document.createElement('div');box.className='wev';box.setAttribute('aria-label','이 날 일정');row.insertBefore(box,row.querySelector('.wrt'))}
    box.innerHTML=(hn?['<span class="wev-h">'+esc(hn.replace(/·/g,' · '))+'</span>']:[]).concat(L.map(e=>'<span style="color:'+(COL[e.c]||COL[1])[1]+'">'+esc(e.n)+'</span>')).join('<i> · </i>');
    row.classList.add('has-wev');row.style.setProperty('--wev-h',box.offsetHeight+'px')})}
if(ww){new MutationObserver(renderWeek).observe(ww,{attributes:true,attributeFilter:['data-week-start']});const sv=$('svDW');if(sv)new MutationObserver(()=>{if(!sv.hidden)renderWeek()}).observe(sv,{attributes:true,attributeFilter:['hidden']})}
const refresh=()=>{renderCal();renderWeek()};

/* ---------- 「+ 일정」 ---------- */
const sheet=document.createElement('div');sheet.className='cevs';sheet.hidden=true;sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label','일정');
sheet.innerHTML='<div class="cevs-in"><div class="cevs-hd"><button type="button" class="cevs-x" aria-label="닫기">‹ 달력</button><b class="cevs-t">일정 더하기</b></div>'
 +'<label class="cevs-l" for="cevN">이름</label><input id="cevN" type="text" maxlength="20" placeholder="월급날, 생일, 수업…" autocomplete="off">'
 +'<span class="cevs-l">언제</span><div class="cevs-k" role="group" aria-label="언제"></div><div class="cevs-w"></div>'
 +'<span class="cevs-l">색</span><div class="cevs-c" role="group" aria-label="색"></div>'
 +'<span class="cevs-l">미리 보기</span><div class="cevs-p"><span class="cev pv"></span></div>'
 +'<div class="cevs-b"><button type="button" class="cevs-del" hidden>지우기</button><button type="button" class="cevs-ok">저장</button></div>'
 +'<span class="cevs-l cevs-ll">적어 둔 일정</span><div class="cevs-list"></div></div>';
document.body.appendChild(sheet);
const q=s=>sheet.querySelector(s),KIND=[['d','하루'],['p','며칠 동안'],['w','매주'],['m','매달'],['y','매년']];
let cur=null;/* 고치는 중인 일정(복사본) */
const today=()=>DK(new Date());
function blank(date){const d=date||today(),D=PD(d);return {id:'',n:'',c:1,t:'d',d,e:d,wd:[(D.getDay()+6)%7],md:D.getDate(),mo:D.getMonth()+1}}
function drawForm(){q('.cevs-t').textContent=cur.id?'일정 고치기':'일정 더하기';q('#cevN').value=cur.n;
  q('.cevs-k').innerHTML=KIND.map(([k,n])=>'<button type="button" data-k="'+k+'" class="'+(cur.t===k?'on':'')+'" aria-pressed="'+(cur.t===k)+'">'+n+'</button>').join('');
  const W=q('.cevs-w'),sel=(n,v,from,to,suf)=>{let h='<select data-f="'+n+'" aria-label="'+suf+'">';for(let i=from;i<=to;i++)h+='<option value="'+i+'"'+(i===+v?' selected':'')+'>'+i+suf+'</option>';return h+'</select>'};
  if(cur.t==='d')W.innerHTML='<input type="date" data-f="d" value="'+cur.d+'" aria-label="날짜">';
  else if(cur.t==='p')W.innerHTML='<input type="date" data-f="d" value="'+cur.d+'" aria-label="시작하는 날"><i>~</i><input type="date" data-f="e" value="'+cur.e+'" aria-label="끝나는 날">';
  else if(cur.t==='w')W.innerHTML='<div class="cevs-wd" role="group" aria-label="요일">'+[...'월화수목금토일'].map((n,i)=>'<button type="button" data-wd="'+i+'" class="'+(cur.wd.indexOf(i)>=0?'on':'')+'" aria-pressed="'+(cur.wd.indexOf(i)>=0)+'">'+n+'</button>').join('')+'</div>';
  else if(cur.t==='m')W.innerHTML='<span>매달</span>'+sel('md',cur.md,1,31,'일')+'<small>31일은 짧은 달에는 말일로 당겨요</small>';
  else W.innerHTML='<span>매년</span>'+sel('mo',cur.mo,1,12,'월')+sel('md',cur.md,1,31,'일');
  q('.cevs-c').innerHTML=COL.map((c,i)=>'<button type="button" data-c="'+i+'" class="'+(cur.c===i?'on':'')+'" style="background:'+c[0]+'" aria-label="'+CN[i]+'" aria-pressed="'+(cur.c===i)+'"></button>').join('');
  q('.cevs-del').hidden=!cur.id;pv()}
function pv(){const p=q('.cev.pv'),c=COL[cur.c]||COL[1];p.textContent=cur.n||'일정 이름';p.style.background=c[0];p.style.color=c[1]}
function drawList(){const L=EV().filter(e=>e&&e.n),box=q('.cevs-list');q('.cevs-ll').hidden=!L.length;
  box.innerHTML=L.map(e=>{const c=COL[e.c]||COL[1];return '<button type="button" class="cevs-it" data-id="'+esc(e.id)+'"><span class="cev" style="background:'+c[0]+';color:'+c[1]+'">'+esc(e.n)+'</span><em>'+esc(rule(e))+'</em><u>고치기</u></button>'}).join('')}
function open(date,id){const e=id&&EV().find(x=>x.id===id);cur=e?Object.assign(blank(e.d||today()),JSON.parse(JSON.stringify(e))):blank(date);sheet.hidden=false;document.body.classList.add('cevs-on');drawForm();drawList();q('.cevs-in').scrollTop=0}
function close(){sheet.hidden=true;document.body.classList.remove('cevs-on');cur=null}
function clean(c){const o={id:c.id||('e'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)),n:c.n.trim().slice(0,20),c:c.c,t:c.t};
  if(c.t==='d')o.d=c.d;else if(c.t==='p'){o.d=c.d<=c.e?c.d:c.e;o.e=c.d<=c.e?c.e:c.d}else if(c.t==='w')o.wd=c.wd.slice().sort();else if(c.t==='m')o.md=+c.md;else{o.mo=+c.mo;o.md=+c.md}return o}
sheet.addEventListener('input',e=>{if(!cur)return;const t=e.target;if(t.id==='cevN'){cur.n=t.value;pv()}else if(t.dataset.f){const f=t.dataset.f;cur[f]=(f==='d'||f==='e')?(t.value||cur[f]):+t.value}});
sheet.addEventListener('change',e=>{const t=e.target;if(cur&&t.dataset.f){const f=t.dataset.f;cur[f]=(f==='d'||f==='e')?(t.value||cur[f]):+t.value}});
sheet.addEventListener('click',e=>{const t=e.target.closest('button');if(!t){if(e.target===sheet)close();return}
  if(t.classList.contains('cevs-x')){close();return}
  if(t.dataset.k){cur.t=t.dataset.k;drawForm();return}
  if(t.dataset.wd!=null){const i=+t.dataset.wd,k=cur.wd.indexOf(i);if(k>=0){if(cur.wd.length>1)cur.wd.splice(k,1)}else cur.wd.push(i);drawForm();return}
  if(t.dataset.c!=null){cur.c=+t.dataset.c;drawForm();return}
  if(t.classList.contains('cevs-it')){open(null,t.dataset.id);return}
  if(t.classList.contains('cevs-del')){const L=EV(),i=L.findIndex(x=>x.id===cur.id);if(i>=0)L.splice(i,1);save();refresh();cur=blank();drawForm();drawList();try{toast('일정을 지웠어요')}catch(x){}return}
  if(t.classList.contains('cevs-ok')){if(!cur.n.trim()){try{toast('이름을 적어 주세요')}catch(x){}q('#cevN').focus();return}
    const o=clean(cur),L=EV(),i=L.findIndex(x=>x.id===o.id);if(i>=0)L[i]=o;else L.push(o);save();refresh();try{toast(i>=0?'일정을 고쳤어요':'일정을 더했어요')}catch(x){}cur=blank(cur.d);drawForm();drawList()}});
/* 달력 위 「+ 일정」 버튼은 없앴어요(2026-12-19 지희: 아래 「일정·메모」 탭과 겹쳐 보여요). 날짜를 누르면 뜨는 메모 창에서 더해요 */
/* 날짜 메모 창에서도: 그 날짜로 바로 더하기 */
const pop=kw.querySelector('.dkp')||document.querySelector('.dkp');if(pop){const b=document.createElement('button');b.type='button';b.className='cev-pop';b.textContent='반복 일정 · 일정 · 고치기';b.onclick=()=>{const k=pop.dataset.dateKey;try{pop.querySelector('.ok').click()}catch(e){}open(k)};const f=pop.querySelector('.dkb');if(f)pop.insertBefore(b,f)}
window.CTWEvents={list:EV,on,open,close,refresh,add:o=>{const c=clean(Object.assign(blank(o.d),o));EV().push(c);save();refresh();return c.id},rule};
setTimeout(refresh,0);
})();
