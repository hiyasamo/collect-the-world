/* 여행자 수첩 1단계 (2026-12-16, 디자인·제안: 동생, 정한 사람: 지희)
   - 방의 캐리어(tcase, 누르는 자리 #hTravel). 처음엔 창고에 있어요: 여행 갈 때 꺼내 쓰는 소품(지희)
   - 수첩(목록) → 새 여행(제목·나라·도시·출발/도착·함께 가는 사람·표지 8종) → 여행 표지 → 짐 꾸리기(준비물) · 날짜별 일정 → 여행 마치기 → 여권에 도장
   - 도장은 마친 여행의 도시마다 하나(여행 ID + 도시). 여행을 고치면 도장도 같이 바뀌어요(따로 저장 안 하고 여행 기록에서 만들어요)
   - 2단계(다음): 예약 정보 · 여행 일기(TODAY에 연결) · 가계부 · 국내/세계 지도 · 결산 엽서 / 3단계: 스티커·캐리어 꾸미기
   기록: R.travel = {trips:[{id,title,country,cities,start,end,people,cover,done,doneAt,pack:[{id,t,ok}],plan:{'YYYY-MM-DD':[{id,time,t,kind,url,ok}]}}], wishes:[], passport:{nick,design}} (날짜는 이 폰의 현지 YYYY-MM-DD). 스킨마다 따로 생기지 않아요. */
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
function svgText(name){if(!SV[name])SV[name]=fetch('travel/'+name+'.svg?v=1').then(r=>r.ok?r.text():'').catch(()=>'');return SV[name]}
function fillSvg(host){host.querySelectorAll('[data-svg]').forEach(el=>{const name=el.dataset.svg;let f={};try{f=JSON.parse(el.dataset.f||'{}')}catch(e){}
  svgText(name).then(txt=>{if(!txt||!el.isConnected)return;const doc=new DOMParser().parseFromString(txt,'image/svg+xml'),sv=doc.documentElement;if(!sv||sv.nodeName!=='svg')return;
    sv.querySelectorAll('script,foreignObject').forEach(x=>x.remove());sv.querySelectorAll('[data-field]').forEach(t=>{const k=t.getAttribute('data-field');if(k&&f[k]!=null){t.textContent=String(f[k]);const n=[...String(f[k])].length;if(n>10&&t.getAttribute('font-size')){t.setAttribute('font-size',Math.max(9,+t.getAttribute('font-size')*10/n).toFixed(1))}}});
    sv.removeAttribute('width');sv.removeAttribute('height');sv.setAttribute('aria-hidden','true');el.replaceChildren(document.importNode(sv,true))})})}
const svg=(name,f,cls)=>'<span class="'+(cls||'tvsv')+'" data-svg="'+name+'" data-f="'+esc(JSON.stringify(f||{}))+'"></span>';
const coverF=t=>({title:t.title||T('나의 여행'),date:(t.start||'').slice(0,7).replace('-','.')});
/* ---------- 화면 ---------- */
let V={v:'home'},edit=null,dayI=0;
const B=()=>$('tvb');
const bk=(lab,to)=>'<div class="tvbk"><button type="button" data-go="'+esc(JSON.stringify(to))+'">‹ '+esc(lab)+'</button></div>';
function render(){const b=B();if(!b)return;b.innerHTML=({home:rHome,form:rForm,trip:rTrip,pack:rPack,plan:rPlan,pass:rPass})[V.v]();bind();fillSvg(b)}
function go(v){V=v;edit=null;if(v.v==='plan')dayI=v.d||0;render();const s=$('sub')&&$('sub').querySelector('.sbody');if(s)s.scrollTop=0}
function rHome(){const t=TV(),done=t.trips.filter(x=>x.done),cs=new Set(),ct=new Set();done.forEach(x=>{if(x.country)ct.add(x.country.trim());cities(x).forEach(c=>cs.add(c))});
  const L=t.trips.slice().sort((a,b)=>(b.start||'').localeCompare(a.start||''));
  return '<div class="tvhero"><img alt="" src="'+esc(caseSrc())+'"><b>'+T('나의 여행 수첩')+'</b><small>'+T('{a}번의 여행 · {b}개국 · {c}개 도시',{a:done.length,b:ct.size,c:cs.size})+'</small></div>'
    +'<button type="button" class="tvr" data-go=\'{"v":"form"}\'><span>+ '+T('새 여행 만들기')+'</span><i>›</i></button>'
    +L.map(x=>'<button type="button" class="tvr" data-go=\''+esc(JSON.stringify({v:'trip',id:x.id}))+'\'><span>'+esc(x.title||T('나의 여행'))+' <small>· '+esc(fmtD(x.start))+(x.end&&x.end!==x.start?' – '+esc(fmtD(x.end)):'')+'</small></span><em>'+status(x)+'</em><i>›</i></button>').join('')
    +'<button type="button" class="tvr" data-go=\'{"v":"pass"}\'><span>'+T('나의 여권')+' <small>· '+T('도장 {n}개',{n:stamps().length})+'</small></span><i>›</i></button>'
    +'<p class="tvnote">'+T('여행이 끝나면 「여행 마치기」를 눌러 여권에 도장을 받아요.')+'</p>'}
function caseSrc(){try{const A=window.CTWRoom,f=A&&A.L.find(q=>q.k==='tcase');if(f){const im=f.el&&f.el.querySelector('img');return (im&&im.src)||f.src||''}}catch(e){}return ''}
function rForm(){const t=V.id?trip(V.id):null,f=edit||(edit=t?JSON.parse(JSON.stringify(t)):{title:'',country:'',cities:'',start:key(new Date()),end:key(addD(new Date(),2)),people:'',cover:'cover1'});
  return bk(t?T('여행 표지'):T('수첩'),t?{v:'trip',id:t.id}:{v:'home'})+'<h2 class="tvh">'+(t?T('여행 고치기'):T('어디로 떠날까요?'))+'</h2>'
    +'<label class="tvf"><span>'+T('여행 제목')+'</span><input id="tvti" maxlength="40" value="'+esc(f.title)+'" placeholder="'+T('오사카의 봄')+'"></label>'
    +'<div class="tvf2"><label class="tvf"><span>'+T('나라')+'</span><input id="tvco" maxlength="30" value="'+esc(f.country)+'" placeholder="'+T('일본')+'"></label><label class="tvf"><span>'+T('도시 (여러 곳은 쉼표로)')+'</span><input id="tvci" maxlength="80" value="'+esc(f.cities)+'" placeholder="'+T('오사카, 교토')+'"></label></div>'
    +'<div class="tvf2"><label class="tvf"><span>'+T('출발일')+'</span><input id="tvst" type="date" value="'+esc(f.start)+'"></label><label class="tvf"><span>'+T('도착일')+'</span><input id="tven" type="date" value="'+esc(f.end)+'"></label></div>'
    +'<label class="tvf"><span>'+T('함께 가는 사람')+'</span><input id="tvpe" maxlength="60" value="'+esc(f.people)+'" placeholder="'+T('나 혼자')+'"></label>'
    +'<div class="tvf"><span>'+T('표지')+'</span><div class="tvcov">'+[1,2,3,4,5,6,7,8].map(i=>'<button type="button" data-cov="cover'+i+'" class="'+(f.cover==='cover'+i?'on':'')+'">'+svg('cover'+i,coverF(f),'tvsv')+'</button>').join('')+'</div></div>'
    +'<div class="tvrow"><span></span><button type="button" class="tvok" id="tvsv">'+T('저장')+'</button></div>'}
function rTrip(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const pk=t.pack||[],pl=Object.values(t.plan||{}).reduce((a,x)=>a+x.length,0);
  return bk(T('수첩'),{v:'home'})+'<div class="tvcover">'+svg(t.cover||'cover1',coverF(t),'tvsv big')+'</div>'
    +'<p class="tvsub">'+esc([t.country,cities(t).join(' · ')].filter(Boolean).join(' · '))+'<br>'+esc(range(t))+' · '+nights(t)+(t.people?' · '+esc(t.people):'')+'</p>'
    +'<button type="button" class="tvr" data-go=\''+esc(JSON.stringify({v:'pack',id:t.id}))+'\'><span>'+T('짐 꾸리기')+'</span><em>'+(pk.length?pk.filter(x=>x.ok).length+' / '+pk.length:'')+'</em><i>›</i></button>'
    +'<button type="button" class="tvr" data-go=\''+esc(JSON.stringify({v:'plan',id:t.id}))+'\'><span>'+T('날짜별 일정')+'</span><em>'+(pl?T('{n}곳',{n:pl}):'')+'</em><i>›</i></button>'
    +(t.done?'<button type="button" class="tvr" data-go=\'{"v":"pass"}\'><span>'+T('여권에서 도장 보기')+'</span><em>'+T('다녀옴')+'</em><i>›</i></button>':'<button type="button" class="tvr tvfin" id="tvfin"><span>✈ '+T('여행 마치기')+'</span><em>'+T('여권에 도장')+'</em><i>›</i></button>')
    +'<p class="tvnote">'+T('예약 정보 · 여행 일기 · 경비 · 지도 · 결산 엽서는 다음에 생겨요.')+'</p>'
    +'<div class="tvrow"><button type="button" class="tvdel" id="tvdl">'+T('여행 지우기')+'</button><span></span>'+(t.done?'<button type="button" class="tvcn" id="tvun">'+T('다시 여행 중으로')+'</button>':'')+'<button type="button" class="tvcn" data-go=\''+esc(JSON.stringify({v:'form',id:t.id}))+'\'>'+T('고치기')+'</button></div>'}
function rPack(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const pk=t.pack=t.pack||[],ok=pk.filter(x=>x.ok).length;
  const prev=TV().trips.filter(x=>x.id!==t.id&&(x.pack||[]).length).sort((a,b)=>(b.start||'').localeCompare(a.start||''))[0];
  return bk(T('여행 표지'),{v:'trip',id:t.id})+'<h2 class="tvh">'+T('가방에 챙길 것들')+'</h2>'
    +'<div class="tvbar"><i style="width:'+(pk.length?ok/pk.length*100:0)+'%"></i></div><p class="tvsub l">'+T('{a} / {b} 준비 완료',{a:ok,b:pk.length})+'</p>'
    +pk.map(x=>'<div class="tvck"><button type="button" class="ck'+(x.ok?' on':'')+'" data-ck="'+x.id+'" aria-pressed="'+!!x.ok+'" aria-label="'+esc(x.t)+'"></button><span class="'+(x.ok?'done':'')+'">'+esc(x.t)+'</span><button type="button" class="x" data-rm="'+x.id+'" aria-label="'+T('빼기')+'">✕</button></div>').join('')
    +'<div class="tvadd"><input id="tvpi" maxlength="40" placeholder="'+T('챙길 것')+'"><button type="button" class="tvok" id="tvpa">'+T('더하기')+'</button></div>'
    +'<div class="tvrow">'+(pk.length?'':'<button type="button" class="tvcn" id="tvpb">'+T('기본 목록 넣기')+'</button>')+(prev?'<button type="button" class="tvcn" id="tvpp">'+T('이전 목록 불러오기')+'</button>':'')+'</div>'}
function rPlan(){const t=trip(V.id);if(!t){V={v:'home'};return rHome()}const ds=days(t);dayI=Math.max(0,Math.min(ds.length-1,dayI));const k=ds[dayI],L=(t.plan&&t.plan[k])||[];const d=dOf(k);
  let s=bk(T('여행 표지'),{v:'trip',id:t.id})+'<div class="tvn"><button type="button" id="tvdp"'+(dayI?'':' disabled')+'>'+T('이전')+'</button><b>'+fmtD(k)+' ('+esc(wday(d))+')<small>'+T('{a}일차 / {b}일',{a:dayI+1,b:ds.length})+'</small></b><button type="button" id="tvdn"'+(dayI<ds.length-1?'':' disabled')+'>'+T('다음')+'</button></div>';
  s+=L.map((x,i)=>edit&&edit.id===x.id?planForm(x,i,L.length):'<button type="button" class="tvr tvpl'+(x.ok?' ok':'')+'" data-pe="'+x.id+'"><span><b>'+esc(x.time||'')+'</b> '+esc(x.t)+'</span><em>'+T(kindN(x.kind))+'</em></button>').join('');
  if(edit&&edit.id==='new')s+=planForm({id:'new',time:'',t:'',kind:'see',url:''},L.length,L.length+1);
  if(!L.length&&!(edit&&edit.id==='new'))s+='<p class="tvnote">'+T('이 날 갈 곳을 적어요.')+'</p>';
  s+='<div class="tvrow"><button type="button" class="tvcn" id="tvpn">+ '+T('장소 추가')+'</button></div>';
  return s}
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
/* ---------- 묶기 ---------- */
function arm(btn,fn,lab){if(btn.classList.contains('arm')){fn();return}const o=btn.innerHTML;btn.classList.add('arm');btn.textContent=lab||T('한 번 더 누르면 지워요');setTimeout(()=>{if(btn.isConnected){btn.classList.remove('arm');btn.innerHTML=o}},3000)}
function bind(){const b=B();
  b.querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>{try{go(JSON.parse(x.dataset.go))}catch(e){}});
  if(V.v==='form'){const up=()=>{edit.title=$('tvti').value;edit.country=$('tvco').value;edit.cities=$('tvci').value;edit.start=$('tvst').value;edit.end=$('tven').value;edit.people=$('tvpe').value};
    ['tvti','tvco','tvci','tvst','tven','tvpe'].forEach(i=>$(i).addEventListener('input',up));
    b.querySelectorAll('[data-cov]').forEach(x=>x.onclick=()=>{up();edit.cover=x.dataset.cov;render()});
    $('tvsv').onclick=()=>{up();const f=edit;if(!f.title.trim()){toast(T('여행 제목을 적어 주세요'));$('tvti').focus();return}if(!f.start){toast(T('출발일을 골라 주세요'));return}if(f.end&&f.end<f.start){toast(T('도착일이 출발일보다 빨라요'));return}
      const t=TV();let x=V.id&&trip(V.id);if(!x){x={id:'t'+uid(),pack:[],plan:{},done:false};t.trips.push(x)}
      x.title=f.title.trim();x.country=f.country.trim();x.cities=f.cities.trim();x.start=f.start;x.end=f.end||f.start;x.people=f.people.trim();x.cover=f.cover||'cover1';save();go({v:'trip',id:x.id})}}
  if(V.v==='trip'){const t=trip(V.id);
    if($('tvfin'))$('tvfin').onclick=e=>arm(e.currentTarget,()=>{t.done=true;t.doneAt=Date.now();save();toast(T('여권에 도장이 찍혔어요'));go({v:'pass'})},T('한 번 더 누르면 여행을 마쳐요'));
    if($('tvun'))$('tvun').onclick=()=>{t.done=false;delete t.doneAt;save();render()};
    $('tvdl').onclick=e=>arm(e.currentTarget,()=>{const tv=TV();tv.trips=tv.trips.filter(x=>x.id!==t.id);save();go({v:'home'})})}
  if(V.v==='pack'){const t=trip(V.id),pk=t.pack;
    b.querySelectorAll('[data-ck]').forEach(x=>x.onclick=()=>{const it=pk.find(y=>y.id===x.dataset.ck);if(it){it.ok=!it.ok;save();render()}});
    b.querySelectorAll('[data-rm]').forEach(x=>x.onclick=()=>{t.pack=pk.filter(y=>y.id!==x.dataset.rm);save();render()});
    const add=()=>{const v=$('tvpi').value.trim();if(!v)return;v.split(/[,，\n]/).map(s=>s.trim()).filter(Boolean).forEach(s=>pk.push({id:uid(),t:s,ok:false}));save();render();const i=$('tvpi');if(i)i.focus()};
    $('tvpa').onclick=add;$('tvpi').onkeydown=e=>{if(e.key==='Enter')add()};
    if($('tvpb'))$('tvpb').onclick=()=>{BASIC.forEach(s=>pk.push({id:uid(),t:T(s),ok:false}));save();render()};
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
    if($('tvpsv'))$('tvpsv').onclick=()=>{p.nick=$('tvnk').value.trim();save();edit=null;render()}}}
/* 방 화면 위 「‹ 방」: 수첩 안쪽 화면이면 한 칸씩 돌아가요 */
window.tvBack=()=>{if(V.v==='home')return false;const t=V.id;go(V.v==='trip'||V.v==='pass'||(V.v==='form'&&!t)?{v:'home'}:{v:'trip',id:t});return true};
window.tvOpen=()=>{TV();V={v:'home'};edit=null;render()};
window.CTWTravel={data:TV,stamps,go};
})();
