/* 여행자 수첩 날짜 고르기 (2026-12-20 지희: "여행자 수첩에서 캘린더 나오는 거 내 다이어리 캘린더 보여주면 좋겠어")
   - 수첩 안의 날짜 칸(input[type=date])을 누르면 폰 기본 달력 대신 내 달력 모양의 창이 아래에서 올라와요.
   - 출발일·도착일(#tvst·#tven), 숙소 체크인·체크아웃(#tvbd·#tvbd2)은 한 번에: 첫 날을 누르고 끝 날을 눌러요. 사이가 이어지고 「2박 3일」이 바로 나와요.
     하루만 고르는 칸(#tvbd 혼자)은 누르면 바로 골라지고 닫혀요.
   - 빨간 날(holidays.js)과 내가 달력에 넣어 둔 일정(R.dpg.ev, 읽기만)을 같이 보여 줘요.
   - 원래 날짜 칸은 그대로 두고(값·저장 방식 그대로) 안 보이게만 해요. 고르면 그 칸에 값을 넣고 input 이벤트를 보내서 수첩이 평소처럼 받아요. */
(function(){
'use strict';
const sv=document.getElementById('svTV');if(!sv)return;
const T=(t,v)=>window.T?window.T(t,v):t;
const P2=n=>String(n).padStart(2,'0'),DK=d=>d.getFullYear()+'-'+P2(d.getMonth()+1)+'-'+P2(d.getDate());
const PD=k=>{const a=String(k||'').split('-').map(Number);return a.length===3&&a[0]&&a[1]&&a[2]?new Date(a[0],a[1]-1,a[2]):null};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const WD=['일','월','화','수','목','금','토'];
const COL=[['#e2cdf0','#4a3460'],['#c4e0f6','#264668'],['#fce8a0','#60480a'],['#cde8c4','#2c5428'],['#fad0d6','#70303a'],['#e8e4dc','#46403a']];
const dim=(y,m)=>new Date(y,m+1,0).getDate();
/* 내 달력 일정(cal-events.js 와 같은 규칙). 읽기만 해요 */
function hits(e,d){const k=DK(d);
  if(e.t==='d')return e.d===k;if(e.t==='p')return !!e.d&&!!e.e&&e.d<=k&&k<=e.e;
  if(e.t==='w')return Array.isArray(e.wd)&&e.wd.indexOf((d.getDay()+6)%7)>=0;
  if(e.t==='m')return d.getDate()===Math.min(+e.md||1,dim(d.getFullYear(),d.getMonth()));
  if(e.t==='y')return d.getMonth()+1===+e.mo&&d.getDate()===Math.min(+e.md||1,dim(d.getFullYear(),d.getMonth()));
  return false}
const evOn=d=>{try{const L=(typeof R!=='undefined'&&R.dpg&&Array.isArray(R.dpg.ev))?R.dpg.ev:[];return L.filter(e=>e&&e.n&&hits(e,d))}catch(e){return []}};
const hol=k=>{try{return window.CTWHoliday?(window.CTWHoliday.short?window.CTWHoliday.short(k):window.CTWHoliday(k))||window.CTWHoliday(k)||'':''}catch(e){return ''}};
const nice=k=>{const d=PD(k);return d?T('{m}월 {d}일 ({w})',{m:d.getMonth()+1,d:d.getDate(),w:T(WD[d.getDay()])}):''};
const brief=k=>{const d=PD(k);return d?(d.getMonth()+1)+'. '+d.getDate()+' ('+T(WD[d.getDay()])+')':''};
const nights=(a,b)=>{const n=Math.round((PD(b)-PD(a))/864e5)+1;return n>1?T('{a}박 {b}일',{a:n-1,b:n}):T('당일')};

/* ---- 날짜 칸을 단추로 ---- */
function label(inp){const b=inp.nextElementSibling;if(!b||!b.classList.contains('tvdpb'))return;const v=inp.value,d=PD(v);
  const t=d?d.getFullYear()+'. '+(d.getMonth()+1)+'. '+d.getDate()+' ('+T(WD[d.getDay()])+')':T('날짜 고르기');
  if(b.textContent!==t)b.textContent=t;/* 같으면 안 건드려요: 화면 변화를 지켜보는 중이라 돌고 돌지 않게 */
  if(b.classList.contains('emp')!==!d)b.classList.toggle('emp',!d)}
function enhance(){sv.querySelectorAll('#tvb input[type=date]').forEach(inp=>{
  if(!inp.dataset.dp){inp.dataset.dp='1';inp.tabIndex=-1;const b=document.createElement('button');b.type='button';b.className='tvdpb';b.setAttribute('aria-haspopup','dialog');inp.after(b);
    b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();open(inp)})}
  label(inp)})}
const tvb=()=>document.getElementById('tvb');
let rq=0;new MutationObserver(()=>{if(rq)return;rq=1;Promise.resolve().then(()=>{rq=0;enhance()})}).observe(sv,{childList:true,subtree:true});
sv.addEventListener('input',e=>{if(e.target&&e.target.type==='date')label(e.target)},true);
sv.addEventListener('change',e=>{if(e.target&&e.target.type==='date')label(e.target)},true);
enhance();

/* ---- 창 ---- */
let S=null;/* {a:시작 칸,b:끝 칸|null,s,e,y,m,names:[첫,끝]} */
const $=id=>document.getElementById(id);
function put(inp,v){if(!inp||inp.value===v)return;inp.value=v;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));label(inp)}
function close(){const w=$('tvDp');if(w)w.remove();S=null;document.removeEventListener('keydown',esck,true)}
function esck(e){if(e.key==='Escape'){e.stopPropagation();close()}}
function open(inp){
  const g=id=>sv.querySelector('#'+id);let a=inp,b=null,names=null;
  if(inp.id==='tvst'||inp.id==='tven'){a=g('tvst');b=g('tven');names=[T('출발'),T('도착')]}
  else if((inp.id==='tvbd'||inp.id==='tvbd2')&&g('tvbd2')){a=g('tvbd');b=g('tvbd2');names=[T('체크인'),T('체크아웃')]}
  if(!a)return;
  const s=PD(a.value)?a.value:'',e=b&&PD(b.value)&&s&&b.value>=s?b.value:'';
  const f=PD(inp.value)||PD(s)||new Date();
  close();S={a,b,s,e:b?e:'',y:f.getFullYear(),m:f.getMonth(),names,first:true};
  const w=document.createElement('div');w.id='tvDp';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label',T('날짜 고르기'));
  w.innerHTML='<div class="sheet"><div class="top"><button type="button" class="nv" data-nv="-1" aria-label="'+esc(T('이전 달'))+'">‹</button><b id="tvDpT"></b><button type="button" class="nv" data-nv="1" aria-label="'+esc(T('다음 달'))+'">›</button></div>'
    +'<div class="sum" id="tvDpS"></div><div class="wk">'+WD.map((x,i)=>'<span class="'+(i===0?'s':i===6?'t':'')+'">'+esc(T(x))+'</span>').join('')+'</div><div class="g" id="tvDpG"></div>'
    +'<div class="bt"><button type="button" id="tvDpX">'+esc(T('취소'))+'</button>'+(b?'<button type="button" class="ok" id="tvDpO">'+esc(T('이 날짜로'))+'</button>':'')+'</div></div>';
  document.body.appendChild(w);
  w.addEventListener('click',ev=>{const t=ev.target;
    if(t===w||t.id==='tvDpX'){close();return}
    const nv=t.closest&&t.closest('[data-nv]');if(nv){const d=new Date(S.y,S.m+(+nv.dataset.nv),1);S.y=d.getFullYear();S.m=d.getMonth();draw();return}
    const c=t.closest&&t.closest('[data-k]');if(c){pick(c.dataset.k);return}
    if(t.id==='tvDpO'&&S.s&&S.e){const A=S.a,Bb=S.b,s=S.s,e=S.e;close();
      /* 끝 날을 먼저 넣어요: 수첩이 "도착이 출발보다 빠름"을 잠깐이라도 보지 않게 */
      if(Bb.value&&Bb.value<s){put(Bb,e);put(A,s)}else{put(A,s);put(Bb,e)}}
  });
  document.addEventListener('keydown',esck,true);draw()}
function pick(k){
  if(!S.b){const A=S.a;close();put(A,k);return}
  if(S.first||!S.s||(S.s&&S.e)||k<S.s){S.s=k;S.e='';S.first=false}else S.e=k;
  draw()}
function draw(){const y=S.y,m=S.m,G=$('tvDpG');if(!G)return;
  $('tvDpT').textContent=T('{y}년 {m}월',{y,m:m+1});
  const sum=$('tvDpS');
  if(S.b){sum.innerHTML=S.s&&S.e?'<span>'+esc(S.names[0])+' <b>'+esc(brief(S.s))+'</b> → '+esc(S.names[1])+' <b>'+esc(brief(S.e))+'</b></span><i>'+esc(nights(S.s,S.e))+'</i>'
      :S.s&&!S.first?'<span>'+esc(S.names[0])+' <b>'+esc(nice(S.s))+'</b> → '+esc(T('{n} 날을 눌러요',{n:S.names[1]}))+'</span>'
      :'<span>'+esc(T('{a} 날을 누르고 {b} 날을 눌러요',{a:S.names[0],b:S.names[1]}))+'</span>';
    const ok=$('tvDpO');if(ok)ok.disabled=!(S.s&&S.e)}
  else sum.innerHTML='<span>'+(S.s?'<b>'+esc(nice(S.s))+'</b>':esc(T('날짜를 누르면 바로 골라져요')))+'</span>';
  const cellH=Math.max(54,Math.min(82,((window.innerHeight||700)-304)/6));
  const first=new Date(y,m,1),lead=first.getDay(),n=dim(y,m),tot=Math.ceil((lead+n)/7)*7,today=DK(new Date());let h='';
  for(let i=0;i<tot;i++){const d=new Date(y,m,1-lead+i),k=DK(d),out=d.getMonth()!==m,wd=d.getDay(),hn=hol(k);
    let c='d'+(out?' o':'')+(wd===0||hn?' s':wd===6?' t':'')+(k===today?' today':'');
    const single=!S.b;
    if(S.s&&k===S.s)c+=' a'+(single||!S.e||S.e===S.s?' one':'');
    if(S.e&&k===S.e&&S.e!==S.s)c+=' z';
    if(S.s&&S.e&&k>S.s&&k<S.e)c+=' in';
    const tag=S.b&&S.s&&k===S.s?S.names[0]:S.b&&S.e&&k===S.e&&S.e!==S.s?S.names[1]:'';
    /* 일정: 며칠짜리는 다이어리 달력처럼 띠 하나로 잇고 이름은 시작 날과 줄 첫 칸에만. 날마다 도배하지 않아요 */
    const Ev=evOn(d),Pp=Ev.filter(e=>e.t==='p').slice(0,2),Oo=Ev.filter(e=>e.t!=='p');
    /* 며칠짜리 띠는 칸 맨 아래 같은 높이에(칸마다 들쭉날쭉하지 않게), 나머지는 날짜 아래로. 칸 높이에 들어가는 만큼만 */
    let lines=Math.max(0,Math.floor((cellH-32-(Pp.length?Pp.length*14+5:0))/13)),x='';
    if(tag&&lines>0){x+='<u>'+esc(tag)+'</u>';lines--}
    if(hn&&lines>0){x+='<small>'+esc(hn)+'</small>';lines--}/* 자리가 없으면 이름은 빼고 날짜만 빨갛게 */
    const room=lines;
    Oo.slice(0,room).forEach(e=>{const cc=COL[(+e.c||0)%COL.length];x+='<em style="background:'+cc[0]+';color:'+cc[1]+'">'+esc(e.n)+'</em>'});
    if(Pp.length)x+='<span class="pb">'+Pp.map(e=>{const cc=COL[(+e.c||0)%COL.length],st=k===e.d,en=k===e.e,nm=st||wd===0||i===0;
      return '<em class="p'+(st?' st':'')+(en?' en':'')+'" style="background:'+cc[0]+';color:'+cc[1]+'">'+(nm?esc(e.n):'&nbsp;')+'</em>'}).join('')+'</span>';
    h+='<button type="button" class="'+c+'" data-k="'+k+'" aria-label="'+esc(nice(k)+(hn?' '+hn:'')+(tag?' '+tag:''))+'"><n>'+d.getDate()+'</n>'+x+'</button>'}
  G.innerHTML=h}
window.CTWTravelDate={open:id=>{const i=sv.querySelector('#'+id);if(i)open(i)},close,state:()=>S?{s:S.s,e:S.e,y:S.y,m:S.m,range:!!S.b}:null};
})();
