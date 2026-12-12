/* 메모장 개편 (동생 시안 기반)
   - 목록이 기본 화면: 검색·고정·휴지통
   - 새 메모는 바로 쓰기, 사진·꾸미기는 아래에서
   - 상세: 고정·수정·내보내기(글 복사/글 보내기/이미지로 보내기)·폰에 저장·삭제
   - 쓰던 메모 임시저장과 이어 쓰기
   기록 보존: R.memos / R.trash / IndexedDB 'mm_<id>' 그대로 사용.
   새로 더하는 칸(없을 때만): m.pc(메모지 색), m.fix(고정), m.ut(고친 시각), R.memoDraft(쓰던 메모) */
(function(){
'use strict';
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id);
const host=$('svMem');
if(!host||typeof R==='undefined')return;

/* ---------- 아이콘 ---------- */
const SV=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const IC={
  clear:SV('<path d="m6 6 12 12M18 6 6 18"/>'),
  copy:SV('<rect x="8" y="7" width="12" height="14" rx="2"/><path d="M16 3H6a2 2 0 0 0-2 2v11"/>'),
  deco:SV('<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3z"/>'),
  del:SV('<path d="M4 6h16M9 6V3h6v3M6 6l1 14h10l1-14M10 10v6m4-6v6"/>'),
  down:SV('<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>'),
  add:SV('<path d="M12 5v14M5 12h14"/>'),
  photo:SV('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-4 4 4"/>'),
  pinOff:SV('<path d="m14 3 7 7-3 1-3 3v3l-2 2-8-8 2-2h3l3-3zM9 15l-5 5"/>'),
  pinOn:SV('<path fill="currentColor" d="m14 3 7 7-3 1-3 3v3l-2 2-8-8 2-2h3l3-3z"/><path d="m9 15-5 5"/>'),
  search:SV('<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>'),
  shareImg:SV('<rect x="3" y="7" width="12" height="13" rx="2"/><path d="m4 17 4-4 3 3 3-2m3-6h4m-2-2 2 2-2 2"/><circle cx="7" cy="10.5" r=".7"/>'),
  share:SV('<path d="M12 15V3m-4 4 4-4 4 4M7 10H5v10h14V10h-2"/>'),
  draw:SV('<path d="m4 20 1-4L16 5l3 3L8 19l-4 1zM14 7l3 3"/>'),
  eraser:SV('<path d="m7 20-4-4L14 5l6 6-9 9H7zM9 10l6 6M11 20h10"/>'),
  check:SV('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  undo:SV('<path d="M8 6 3 11l5 5M3 11h11a5.5 5.5 0 0 1 0 11h-3"/>')
};

/* ---------- 메모지 색 ---------- */
const PC=[
  {bg:'#faf7f0',tape:null,name:'크림'},
  {bg:'#f4e6e8',tape:'#dcb6c4',name:'분홍'},
  {bg:'#e5edf1',tape:'#b5c9d5',name:'하늘'},
  {bg:'#ece7f2',tape:'#c9bddb',name:'보라'}
];
const pcOf=m=>{const n=+(m&&m.pc)||0;return n>0&&n<PC.length?n:0};
/* 종이 단위(종이 폭 = 100) */
const U={pad:6,font:6,line:10,tape:13,photo:60};

/* ---------- 도우미 ---------- */
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const say=t=>{try{toast(t)}catch(e){}};
const MSKS=()=>typeof MSK!=='undefined'?MSK:{};
const isOld=k=>typeof MOLD==='function'&&MOLD(k);
const PINS=typeof MPIN!=='undefined'?MPIN:['p0','p1','p2'];
const isFix=m=>m.fix!==undefined?!!m.fix:(m.st||[]).some(o=>PINS.includes(o.k));
const when=m=>m.ut||m.at||0;
function md(ts){if(!ts)return '';const d=new Date(ts);return String(d.getMonth()+1).padStart(2,'0')+'.'+String(d.getDate()).padStart(2,'0')}
function parts(txt){const L=String(txt||'').split('\n').map(s=>s.trim());const i=L.findIndex(Boolean);if(i<0)return {title:'',rest:''};return {title:L[i],rest:L.slice(i+1).filter(Boolean).join(' ')}}
function josa(w){const c=w.charCodeAt(w.length-1);if(c>=0xAC00&&c<=0xD7A3)return (c-0xAC00)%28?'이':'가';return '이(가)'}
function mark(text,q){if(!q)return esc(text);const lo=text.toLowerCase(),ql=q.toLowerCase();let out='',i=0,j;while((j=lo.indexOf(ql,i))>=0){out+=esc(text.slice(i,j))+'<mark>'+esc(text.slice(j,j+q.length))+'</mark>';i=j+q.length}return out+esc(text.slice(i))}
function snip(text,q){if(!q)return text;const j=text.toLowerCase().indexOf(q.toLowerCase());if(j<20)return text;return '…'+text.slice(j-12)}
async function photoUrl(id){
  try{if(typeof mmUrl==='function')return await mmUrl(id)}catch(e){}
  try{return (await idbGet('mm_'+id))||''}catch(e){return ''}
}
async function drawUrl(id){try{return (await idbGet('mm_'+id+'_d'))||''}catch(e){return ''}}
function dropDraw(id){try{idbDel('mm_'+id+'_d').catch(()=>{})}catch(e){}}
function cacheSet(id,u){try{if(typeof mmCache!=='undefined'){if(u)mmCache[id]=u;else delete mmCache[id]}}catch(e){}}

/* ---------- 뼈대 ---------- */
const root=document.createElement('div');
root.id='mv2';host.appendChild(root);
const fileIn=document.createElement('input');
fileIn.type='file';fileIn.accept='image/*';fileIn.hidden=true;document.body.appendChild(fileIn);

let pick=null,snackT=0;
let view='list',q='',curId=null,ed=null,sel=-1,sheet=null,dlg=null,draftT=0,askedDraft=false,exportBlob=null,decoTab=0;

/* ---------- 대화창 ---------- */
function ask(title,msg,btns){
  return new Promise(ok=>{
    closeDlg();
    const d=document.createElement('div');d.className='mv2-dlg';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
    d.innerHTML='<div class="mv2-dbox"><b>'+esc(title)+'</b>'+(msg?'<p>'+esc(msg)+'</p>':'')+'<div class="mv2-dbtns">'+btns.map((b,i)=>'<button type="button" data-i="'+i+'" class="'+(b.cls||'')+'">'+esc(b.t)+'</button>').join('')+'</div></div>';
    d.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(b){done(btns[+b.dataset.i].v);return}if(e.target===d)done(null)});
    function done(v){if(dlg!==d)return;d.remove();dlg=null;ok(v)}
    d._close=()=>done(null);
    root.appendChild(d);dlg=d;
    setTimeout(()=>{const p=d.querySelector('.mv2-pri')||d.querySelector('button');try{p.focus({preventScroll:true})}catch(e){}},30);
  });
}
function closeDlg(){if(dlg&&dlg._close)dlg._close()}

/* ---------- 목록 ---------- */
function sorted(){return R.memos.slice().sort((a,b)=>(isFix(b)-isFix(a))||(when(b)-when(a)))}
/* ---------- 여러 개 고르기 (꾹 누르기 또는 '선택') ---------- */
function longPress(box,selector,onLong){
  let tm=0,x0=0,y0=0,fired=false;
  const stop=()=>{clearTimeout(tm);tm=0};
  box.addEventListener('pointerdown',e=>{const r=e.target.closest(selector);if(!r||(e.pointerType==='mouse'&&e.button!==0))return;fired=false;x0=e.clientX;y0=e.clientY;stop();
    tm=setTimeout(()=>{tm=0;fired=true;try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}onLong(r)},480)});
  box.addEventListener('pointermove',e=>{if(tm&&Math.hypot(e.clientX-x0,e.clientY-y0)>10)stop()});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>box.addEventListener(ev,stop));
  box.addEventListener('click',e=>{if(fired){fired=false;e.preventDefault();e.stopPropagation()}},true);
  box.addEventListener('contextmenu',e=>{if(e.target.closest(selector))e.preventDefault()});
}
function pickStart(id){pick=new Set(id?[id]:[]);(view==='trash'?renderTrash:renderList)()}
function pickEnd(){pick=null;(view==='trash'?renderTrash:renderList)()}
function pickHead(total){
  const all=total>0&&pick.size===total;
  return '<header class="mv2-hd2 mv2-pickhd"><button type="button" class="mv2-back mv2-pcx">취소</button><b>'+(pick.size?pick.size+'개 선택':'메모 고르기')+'</b><div class="mv2-ha"><button type="button" class="mv2-tb mv2-pall">'+(all?'선택 해제':'전체 선택')+'</button></div></header>';
}
function pickBind(ids,refresh){
  root.querySelector('.mv2-pcx').onclick=pickEnd;
  root.querySelector('.mv2-pall').onclick=()=>{if(pick.size===ids.length)pick.clear();else ids.forEach(i=>pick.add(i));refresh()};
}
function snack(msg,undo){
  clearTimeout(snackT);let s=root.querySelector('.mv2-snack');if(s)s.remove();
  s=document.createElement('div');s.className='mv2-snack';s.setAttribute('role','status');
  s.innerHTML='<span>'+esc(msg)+'</span>'+(undo?'<button type="button">되돌리기</button>':'');
  if(undo)s.querySelector('button').onclick=()=>{clearTimeout(snackT);s.remove();undo()};
  root.appendChild(s);snackT=setTimeout(()=>{if(s.isConnected)s.remove()},5000);
}
function toTrash(ids){
  const now=Date.now(),moved=[];
  R.memos=R.memos.filter(m=>{if(ids.has(m.id)){m.del=now;moved.push(m);return false}return true});
  R.trash=R.trash||[];R.trash.unshift(...moved);saveR();return moved;
}
function renderList(){
  view='list';fitVV();curId=null;ed=null;sel=-1;sheet=null;
  root.className='mv2-v-list'+(pick?' mv2-picking':'');
  if(pick){const keep=new Set(R.memos.map(m=>m.id));[...pick].forEach(i=>{if(!keep.has(i))pick.delete(i)})}
  root.innerHTML=
    (pick?pickHead(R.memos.length):'<header class="record-header mv2-hd"><button type="button" class="record-back" data-record-back><span aria-hidden="true">‹</span> 뒤로</button><b class="record-title">메모</b><div class="record-actions">'+(R.memos.length?'<button type="button" class="mv2-tb mv2-pick">선택</button>':'')+'<button type="button" class="mv2-ib mv2-new" aria-label="새 메모">'+IC.add+'</button></div></header>')+
    '<div class="mv2-body"><label class="mv2-search">'+IC.search+'<input type="search" enterkeyhint="search" placeholder="메모 검색" aria-label="메모 검색" value="'+esc(q)+'"><button type="button" class="mv2-clr" aria-label="검색어 지우기"'+(q?'':' hidden')+'>'+IC.clear+'</button></label>'+
    '<div class="mv2-list" role="list"></div><div class="mv2-tr"></div></div>'+
    (pick?'<footer class="mv2-foot mv2-pfoot"><button type="button" class="mv2-fb mv2-pfix">'+IC.pinOff+'<span>고정</span></button><button type="button" class="mv2-fb mv2-pdel">'+IC.del+'<span>휴지통으로</span></button></footer>':'');
  const inp=root.querySelector('.mv2-search input');
  inp.addEventListener('input',()=>{q=inp.value.trim();root.querySelector('.mv2-clr').hidden=!inp.value;fillList()});
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')inp.blur()});
  root.querySelector('.mv2-clr').onclick=()=>{inp.value='';q='';root.querySelector('.mv2-clr').hidden=true;fillList();inp.focus()};
  if(pick){
    pickBind(R.memos.map(m=>m.id),()=>{fillList();pickUI()});
    root.querySelector('.mv2-pfix').onclick=()=>{
      if(!pick.size)return;const ms=R.memos.filter(m=>pick.has(m.id)),on=!ms.every(isFix);
      ms.forEach(m=>m.fix=on?1:0);saveR();say(on?ms.length+'개를 목록 위에 고정했어요':'고정을 풀었어요');pickEnd();
    };
    root.querySelector('.mv2-pdel').onclick=()=>{
      if(!pick.size)return;const moved=toTrash(pick);pick=null;renderList();
      snack(moved.length+'개를 휴지통으로 옮겼어요',()=>{const ids=new Set(moved.map(m=>m.id));R.trash=R.trash.filter(t=>!ids.has(t.id));moved.forEach(m=>{delete m.del;R.memos.push(m)});saveR();renderList();say('되돌렸어요')});
    };
  }else{
    root.querySelector('.mv2-new').onclick=()=>openEditor(null);
    const pb=root.querySelector('.mv2-pick');if(pb)pb.onclick=()=>pickStart(null);
  }
  longPress(root.querySelector('.mv2-list'),'.mv2-row',r=>{if(pick){if(!pick.has(r.dataset.id)){pick.add(r.dataset.id);fillList();pickUI()}}else pickStart(r.dataset.id)});
  fillList();pickUI();
}
function pickUI(){
  if(!pick)return;
  const h=root.querySelector('.mv2-pickhd b');if(h)h.textContent=pick.size?pick.size+'개 선택':(view==='trash'?'휴지통 메모 고르기':'메모 고르기');
  const total=view==='trash'?(R.trash||[]).length:R.memos.length,a=root.querySelector('.mv2-pall');if(a)a.textContent=total&&pick.size===total?'선택 해제':'전체 선택';
  root.querySelectorAll('.mv2-pfoot .mv2-fb').forEach(b=>b.disabled=!pick.size);
  const fx=root.querySelector('.mv2-pfix');
  if(fx){const ms=R.memos.filter(m=>pick.has(m.id)),un=ms.length&&ms.every(isFix);fx.innerHTML=(un?IC.pinOff:IC.pinOn)+'<span>'+(un?'고정 풀기':'고정')+'</span>'}
}
function fillList(){
  const box=root.querySelector('.mv2-list');if(!box)return;
  const all=sorted(),L=q?all.filter(m=>String(m.txt||'').toLowerCase().includes(q.toLowerCase())):all;
  if(!all.length){
    box.innerHTML='<div class="mv2-empty"><b>아직 메모가 없어요</b><p>생각난 일을 한 줄 적어 보세요.</p><button type="button" class="mv2-pri mv2-new2">'+IC.add+'<span>새 메모</span></button></div>';
    box.querySelector('.mv2-new2').onclick=()=>openEditor(null);
  }else if(!L.length){
    box.innerHTML='<div class="mv2-empty"><b>'+(window.T||((t,v)=>v?String(t).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):t))('{q}{j} 들어간 메모가 없어요',{q:'‘'+esc(q)+'’',j:josa(q)})+'</b><button type="button" class="mv2-sec mv2-clr2">검색어 지우기</button></div>';
    box.querySelector('.mv2-clr2').onclick=()=>root.querySelector('.mv2-clr').click();
  }else{
    box.innerHTML=L.map(m=>{
      const p=parts(m.txt),t=p.title||(m.img?'사진 메모':m.dr?'그림 메모':'꾸민 메모'),r=snip(p.rest,q),c=pcOf(m);
      const lead=m.img?'<span class="mv2-th" data-th="'+esc(m.id)+'"></span>':m.dr?'<span class="mv2-th mv2-thd" data-td="'+esc(m.id)+'"></span>':c?'<span class="mv2-dot" style="background:'+PC[c].tape+'"></span>':'';
      const on=pick&&pick.has(m.id);
      return '<button type="button" class="mv2-row'+(isFix(m)?' fix':'')+(on?' on':'')+'" role="listitem" data-id="'+esc(m.id)+'"'+(pick?' aria-pressed="'+!!on+'"':'')+'>'+(pick?'<i class="mv2-ck" aria-hidden="true">'+(on?IC.check:'')+'</i>':'')+
        (isFix(m)?'<span class="mv2-pin" aria-label="고정됨">'+IC.pinOn+'</span>':'')+lead+
        '<span class="mv2-rt"><b>'+mark(t,q)+'</b>'+(r?'<small>'+mark(r,q)+'</small>':'')+'</span><time>'+md(when(m))+'</time></button>';
    }).join('');
    box.querySelectorAll('.mv2-row').forEach(b=>b.onclick=()=>{if(pick){const id=b.dataset.id;pick.has(id)?pick.delete(id):pick.add(id);fillList();pickUI();return}openDetail(b.dataset.id)});
    box.querySelectorAll('[data-td]').forEach(async s=>{const u=await drawUrl(s.dataset.td);if(u&&s.isConnected)s.style.backgroundImage='url("'+u+'")'});
    box.querySelectorAll('[data-th]').forEach(async s=>{const u=await photoUrl(s.dataset.th);if(u&&s.isConnected)s.style.backgroundImage='url("'+u+'")'});
  }
  const tr=root.querySelector('.mv2-tr');
  if(tr){const n=pick?0:(R.trash||[]).length;tr.innerHTML=n?'<button type="button" class="mv2-trb">'+IC.del+'<span>휴지통 '+n+'</span></button>':'';const b=tr.querySelector('button');if(b)b.onclick=()=>{pick=null;renderTrash()}}
}

/* ---------- 종이 (보기·쓰기 공통) ---------- */
function paperHTML(c,editable){
  return '<div class="mv2-paper pc'+c+'" style="--pbg:'+PC[c].bg+';--tape:'+(PC[c].tape||'transparent')+'">'+(c?'<i class="mv2-tape"></i>':'')+
    '<div class="mv2-phw" hidden><img class="mv2-ph" alt=""><button type="button" class="mv2-phx" aria-label="사진 빼기"'+(editable?'':' hidden')+'>'+IC.clear+'</button></div>'+
    (editable?'<textarea class="mv2-ta" placeholder="메모를 적어 보세요" aria-label="메모 내용"></textarea>':'<div class="mv2-tx"></div>')+
    '<div class="mv2-drw" hidden><img class="mv2-dri" alt="그림"><button type="button" class="mv2-drx" aria-label="그림 빼기"'+(editable?'':' hidden')+'>'+IC.clear+'</button></div>'+
    '<div class="mv2-stl"></div></div>';
}
function drawStickers(paper,st,editable){
  const L=paper.querySelector('.mv2-stl'),S=MSKS();
  L.innerHTML=(st||[]).map((o,i)=>S[o.k]?'<img class="mv2-sk'+(editable&&i===sel?' on':'')+'" data-i="'+i+'" alt="" draggable="false" src="'+S[o.k]+'" style="left:'+o.x+'%;top:'+o.y+'cqw;width:'+o.s+'%;transform:translate(-50%,-50%) rotate('+(o.r||0)+'deg)">':'').join('');
}
function fitTA(ta){ta.style.height='auto';const lh=parseFloat(getComputedStyle(ta).lineHeight)||36,sc=ta.closest('.mv2-scroll');const min=ed&&ed.draw?lh*2:(sc?sc.clientHeight*.6:200);ta.style.height=Math.max(ta.scrollHeight,min)+'px'}

/* 글 쓰는 줄이 키보드에 가리지 않게 */
let mir=null;
function caret(ta){
  const sc=ta.closest('.mv2-scroll');if(!sc)return;
  if(!mir){mir=document.createElement('div');mir.className='mv2-tx mv2-mir';mir.setAttribute('aria-hidden','true')}
  ta.parentNode.appendChild(mir);mir.style.width=ta.clientWidth+'px';
  mir.textContent=ta.value.slice(0,ta.selectionEnd)+'\u200b';
  const y=ta.offsetTop+mir.offsetHeight;mir.remove();
  const paper=ta.closest('.mv2-paper'),top=paper.offsetTop+y,lh=parseFloat(getComputedStyle(ta).lineHeight)||36;
  if(top>sc.scrollTop+sc.clientHeight-8)sc.scrollTop=top-sc.clientHeight+lh*.6;
  else if(top-lh*1.4<sc.scrollTop)sc.scrollTop=Math.max(0,top-lh*1.6);
}
const vv=window.visualViewport;
function fitVV(){
  if(!vv)return;
  const kb=view==='edit'?Math.max(0,window.innerHeight-vv.height-vv.offsetTop):0;
  root.style.bottom=kb>40?kb+'px':'';root.classList.toggle('mv2-kb',kb>40);
  if(kb>40){const ta=root.querySelector('.mv2-ta');if(ta&&document.activeElement===ta)setTimeout(()=>caret(ta),30)}
}
if(vv){vv.addEventListener('resize',fitVV);vv.addEventListener('scroll',fitVV)}
window.addEventListener('resize',()=>{if(dv&&dv.grow)dv.grow()});

/* ---------- 상세 ---------- */
function openDetail(id){
  pick=null;
  const m=R.memos.find(x=>x.id===id);if(!m){renderList();return}
  view='detail';fitVV();curId=id;ed=null;sel=-1;exportBlob=null;
  root.className='mv2-v-detail';
  const c=pcOf(m);
  root.innerHTML=
    '<header class="mv2-hd2"><button type="button" class="mv2-back"><span aria-hidden="true">‹</span> 메모</button><b>메모</b><div class="mv2-ha"><button type="button" class="mv2-ib mv2-fix" aria-pressed="'+isFix(m)+'" aria-label="'+(isFix(m)?'고정 풀기':'목록 위에 고정')+'">'+(isFix(m)?IC.pinOn:IC.pinOff)+'</button><button type="button" class="mv2-tb mv2-edit">수정</button></div></header>'+
    '<div class="mv2-scroll">'+paperHTML(c,false)+'</div>'+
    '<footer class="mv2-foot"><button type="button" class="mv2-fb mv2-exp">'+IC.share+'<span>내보내기</span></button><button type="button" class="mv2-fb mv2-save">'+IC.down+'<span>폰에 저장</span></button><button type="button" class="mv2-fb mv2-ic mv2-delb" aria-label="삭제">'+IC.del+'</button></footer>';
  const paper=root.querySelector('.mv2-paper');
  paper.querySelector('.mv2-tx').textContent=m.txt||'';
  drawStickers(paper,m.st,false);
  if(m.img)photoUrl(m.id).then(u=>{if(u&&curId===id){const w=paper.querySelector('.mv2-phw');w.hidden=false;w.querySelector('img').src=u}});
  if(m.dr)drawUrl(m.id).then(u=>{if(u&&curId===id){const w=paper.querySelector('.mv2-drw');w.hidden=false;w.querySelector('img').src=u;paper.classList.add('hasdr')}});
  root.querySelector('.mv2-back').onclick=()=>renderList();
  root.querySelector('.mv2-edit').onclick=()=>openEditor(m);
  paper.addEventListener('dblclick',()=>openEditor(m));
  root.querySelector('.mv2-fix').onclick=()=>{const on=!isFix(m);m.fix=on?1:0;saveR();say(on?'목록 위에 고정했어요':'고정을 풀었어요');openDetail(id)};
  root.querySelector('.mv2-exp').onclick=()=>openExport(m);
  root.querySelector('.mv2-save').onclick=()=>saveToPhone(m);
  root.querySelector('.mv2-delb').onclick=async()=>{
    const p=parts(m.txt).title||'이 메모';
    const v=await ask('메모를 삭제할까요?',(window.T||((t,v)=>v?String(t).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):t))('{p}를 휴지통으로 옮겨요. 30일 안에 되살릴 수 있어요.',{p:'‘'+p+'’'}),[{t:'취소',v:0},{t:'삭제',v:1,cls:'mv2-red'}]);
    if(!v)return;
    R.memos=R.memos.filter(x=>x.id!==m.id);m.del=Date.now();R.trash=R.trash||[];R.trash.unshift(m);saveR();say('휴지통으로 옮겼어요');renderList();
  };
}

/* ---------- 쓰기 ---------- */
function openEditor(m,draft){
  pick=null;
  view='edit';curId=m?m.id:null;sel=-1;sheet=null;
  ed={id:m?m.id:null,txt:m?m.txt||'':'',pc:m?pcOf(m):0,st:m&&m.st?m.st.map(o=>({...o})):[],img:null,imgChanged:false,hadImg:!!(m&&m.img),draw:null,drawChanged:false};
  if(draft){ed.txt=draft.txt||'';ed.pc=+draft.pc||0;ed.st=(draft.st||[]).map(o=>({...o}))}
  root.className='mv2-v-edit';
  root.innerHTML=
    '<header class="mv2-hd2"><button type="button" class="mv2-back"><span aria-hidden="true">‹</span> 메모</button><b>'+(m?'메모 수정':'새 메모')+'</b><div class="mv2-ha"><button type="button" class="mv2-done">완료</button></div></header>'+
    '<div class="mv2-scroll"></div>'+
    '<div class="mv2-selbar" hidden><label>크기<input type="range" class="mv2-ss" min="6" max="60" step="1"></label><label>회전<input type="range" class="mv2-sr" min="-180" max="180" step="1"></label><button type="button" class="mv2-ib mv2-sd" aria-label="스티커 빼기">'+IC.del+'</button><button type="button" class="mv2-tb mv2-sok">다 했어요</button></div>'+
    '<footer class="mv2-foot"><button type="button" class="mv2-fb mv2-pho">'+IC.photo+'<span>사진</span></button><button type="button" class="mv2-fb mv2-drb">'+IC.draw+'<span>그리기</span></button><button type="button" class="mv2-fb mv2-deco">'+IC.deco+'<span>꾸미기</span></button></footer>'+
    '<section class="mv2-sheet" hidden aria-label="꾸미기"><div class="mv2-shd"><b>꾸미기</b><button type="button" class="mv2-sec mv2-shx">닫기</button></div><div class="mv2-tabs" role="tablist">'+['메모지','스티커','소품','핀'].map((n,i)=>'<button type="button" role="tab" data-t="'+i+'">'+n+'</button>').join('')+'</div><div class="mv2-grid"></div></section>';
  buildPaper();
  const draftImg=draft&&draft.img?idbGet('mm_draft').catch(()=>null):null;
  if(draftImg)draftImg.then(u=>{if(u&&view==='edit'){ed.img=u;ed.imgChanged=true;showPhoto()}});
  else if(m&&m.img)photoUrl(m.id).then(u=>{if(u&&view==='edit'&&ed&&!ed.imgChanged){ed.img=u;showPhoto()}});
  if(draft&&draft.dr)idbGet('mm_draft_d').then(u=>{if(u&&view==='edit'&&ed){ed.draw=u;ed.drawChanged=true;showDraw()}}).catch(()=>{});
  else if(m&&m.dr&&!(draft&&draft.dr===0))drawUrl(m.id).then(u=>{if(u&&view==='edit'&&ed&&!ed.drawChanged){ed.draw=u;showDraw()}});
  else if(m&&m.dr){ed.drawChanged=true}
  root.querySelector('.mv2-back').onclick=()=>finish();
  root.querySelector('.mv2-done').onclick=()=>finish();
  root.querySelector('.mv2-drb').onclick=()=>{closeSheet();openDraw()};
  root.querySelector('.mv2-pho').onclick=()=>{closeSheet();fileIn.click()};
  root.querySelector('.mv2-deco').onclick=()=>sheet?closeSheet():openSheet();
  root.querySelector('.mv2-shx').onclick=closeSheet;
  root.querySelectorAll('.mv2-tabs button').forEach(b=>b.onclick=()=>{decoTab=+b.dataset.t;fillSheet()});
  const ss=root.querySelector('.mv2-ss'),sr=root.querySelector('.mv2-sr');
  ss.oninput=()=>{const o=ed.st[sel];if(!o)return;o.s=+ss.value;restick();keepDraft()};
  sr.oninput=()=>{const o=ed.st[sel];if(!o)return;o.r=+sr.value;restick();keepDraft()};
  root.querySelector('.mv2-sd').onclick=()=>{if(sel<0)return;ed.st.splice(sel,1);sel=-1;restick();selUI();keepDraft()};
  root.querySelector('.mv2-sok').onclick=()=>{sel=-1;restick();selUI()};
  if(!m&&!draft)setTimeout(()=>{const ta=root.querySelector('.mv2-ta');if(ta)ta.focus()},60);
}
function buildPaper(){
  const sc=root.querySelector('.mv2-scroll');
  sc.innerHTML=paperHTML(ed.pc,true);
  const paper=sc.querySelector('.mv2-paper'),ta=paper.querySelector('.mv2-ta');
  ta.value=ed.txt;
  ta.addEventListener('input',()=>{ed.txt=ta.value;fitTA(ta);caret(ta);keepDraft()});
  ta.addEventListener('click',()=>setTimeout(()=>caret(ta),50));
  ta.addEventListener('focus',()=>{closeSheet();if(sel>=0){sel=-1;restick();selUI()}});
  requestAnimationFrame(()=>fitTA(ta));
  paper.querySelector('.mv2-phx').onclick=()=>{ed.img=null;ed.imgChanged=true;showPhoto();keepDraft()};
  paper.querySelector('.mv2-drx').onclick=e=>{e.stopPropagation();ed.draw=null;ed.drawChanged=true;showDraw();keepDraft(true)};
  paper.querySelector('.mv2-dri').onclick=()=>openDraw();
  showPhoto();showDraw();restick();bindStickers(paper);
}
function showPhoto(){
  const w=root.querySelector('.mv2-phw');if(!w)return;
  w.hidden=!ed.img;if(ed.img)w.querySelector('img').src=ed.img;
  const ta=root.querySelector('.mv2-ta');if(ta)requestAnimationFrame(()=>fitTA(ta));
}
function showDraw(){
  const w=root.querySelector('.mv2-drw');if(!w||!ed)return;
  w.hidden=!ed.draw;if(ed.draw)w.querySelector('img').src=ed.draw;
  w.closest('.mv2-paper').classList.toggle('hasdr',!!ed.draw);
  const ta=root.querySelector('.mv2-ta');if(ta)requestAnimationFrame(()=>fitTA(ta));
}
function restick(){const p=root.querySelector('.mv2-paper');if(p)drawStickers(p,ed.st,true)}
function selUI(){
  const bar=root.querySelector('.mv2-selbar');if(!bar)return;
  const o=ed&&ed.st[sel];bar.hidden=!o;root.classList.toggle('mv2-selon',!!o);
  if(o){bar.querySelector('.mv2-ss').value=o.s;bar.querySelector('.mv2-sr').value=o.r||0}
}
function bindStickers(paper){
  let drag=null;
  paper.addEventListener('pointerdown',e=>{
    const im=e.target.closest('.mv2-sk');
    if(!im){if(sel>=0&&!e.target.closest('.mv2-phx')){sel=-1;restick();selUI()}return}
    e.preventDefault();
    const i=+im.dataset.i,o=ed.st[i];if(!o)return;
    if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
    sel=i;closeSheet();restick();selUI();
    const r=paper.getBoundingClientRect();
    drag={id:e.pointerId,x0:e.clientX,y0:e.clientY,ox:o.x,oy:o.y,w:r.width,h:r.height};
    try{paper.setPointerCapture(e.pointerId)}catch(x){}
  });
  paper.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const o=ed.st[sel];if(!o)return;
    o.x=Math.max(0,Math.min(100,drag.ox+(e.clientX-drag.x0)/drag.w*100));
    o.y=Math.max(0,Math.min(drag.h/drag.w*100,drag.oy+(e.clientY-drag.y0)/drag.w*100));
    const el=paper.querySelector('.mv2-sk[data-i="'+sel+'"]');
    if(el){el.style.left=o.x+'%';el.style.top=o.y+'cqw'}
  });
  const end=e=>{if(drag&&e.pointerId===drag.id){drag=null;keepDraft()}};
  paper.addEventListener('pointerup',end);paper.addEventListener('pointercancel',end);
}
function openSheet(){
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  sel=-1;restick();selUI();
  sheet=root.querySelector('.mv2-sheet');sheet.hidden=false;root.classList.add('mv2-sheeton');fillSheet();
}
function closeSheet(){const s=root.querySelector('.mv2-sheet');if(s)s.hidden=true;sheet=null;root.classList.remove('mv2-sheeton')}
function fillSheet(){
  const g=root.querySelector('.mv2-grid');if(!g)return;
  root.querySelectorAll('.mv2-tabs button').forEach((b,i)=>{b.classList.toggle('on',i===decoTab);b.setAttribute('aria-selected',i===decoTab)});
  g.className='mv2-grid t'+decoTab;
  if(decoTab===0){
    g.innerHTML=PC.map((p,i)=>'<button type="button" class="mv2-sw'+(i===ed.pc?' on':'')+'" data-c="'+i+'" aria-label="'+p.name+' 메모지" style="background:'+p.bg+'">'+(p.tape?'<i style="background:'+p.tape+'"></i>':'')+'</button>').join('');
    g.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ed.txt=(root.querySelector('.mv2-ta')||{}).value??ed.txt;ed.pc=+b.dataset.c;buildPaper();fillSheet();keepDraft()});
    return;
  }
  const pre=['','s','e','p'][decoTab],S=MSKS();
  const keys=Object.keys(S).filter(k=>k[0]===pre&&!isOld(k));
  g.innerHTML=keys.length?keys.map(k=>'<button type="button" data-k="'+k+'"><img alt="" src="'+S[k]+'"></button>').join(''):'<p class="mv2-none">아직 없어요</p>';
  g.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>addSticker(b.dataset.k));
}
function addSticker(k){
  if(ed.st.length>=14){say('스티커는 14개까지예요');return}
  const paper=root.querySelector('.mv2-paper'),sc=root.querySelector('.mv2-scroll');
  const r=paper.getBoundingClientRect(),sr=sc.getBoundingClientRect(),n=ed.st.length;
  const vis=Math.max(0,(Math.max(sr.top,r.top)+Math.min(sr.bottom,r.bottom))/2-r.top)/r.width*100;
  let o;
  if(k==='p3')o={k,x:50,y:3,s:34,r:0};
  else if(k==='p2')o={k,x:78,y:8,s:13,r:0};
  else if(k[0]==='p')o={k,x:50,y:5,s:15,r:0};
  else if(k[0]==='e')o={k,x:35+((n*23)%35),y:Math.max(12,vis-10+((n*17)%20)),s:26,r:0};
  else o={k,x:30+((n*23)%45),y:Math.max(10,vis-10+((n*17)%20)),s:18,r:0};
  ed.st.push(o);closeSheet();sel=ed.st.length-1;restick();selUI();keepDraft();
}
fileIn.onchange=async()=>{
  const f=fileIn.files&&fileIn.files[0];fileIn.value='';if(!f||view!=='edit')return;
  try{ed.img=await blobUrl(await shrink(f,720,.8));ed.imgChanged=true;showPhoto();keepDraft(true)}catch(e){say('사진을 불러오지 못했어요')}
};

/* ---------- 그리기 (손가락·S펜) ---------- */
const DW=1200,INK=['#49473e','#526e80','#7d9471','#b97565'],WID=[5,9,16];
let dv=null;
function openDraw(){
  if(!ed||root.querySelector('.mv2-dv'))return;
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  sel=-1;restick();selUI();
  const el=document.createElement('section');el.className='mv2-dv';el.setAttribute('aria-label','그리기');
  el.innerHTML=
    '<header class="mv2-hd2"><button type="button" class="mv2-back mv2-dcx"><span aria-hidden="true">‹</span> 취소</button><b>그리기</b><div class="mv2-ha"><button type="button" class="mv2-done mv2-dok">완료</button></div></header>'+
    '<div class="mv2-dtop"><button type="button" class="mv2-sec mv2-more" aria-label="종이 늘리기">'+IC.add+'<span>늘리기</span></button><button type="button" class="mv2-sec mv2-less" aria-label="종이 줄이기" hidden>'+SV('<path d="M5 12h14"/>')+'<span>줄이기</span></button><span class="mv2-dhint"></span><label class="mv2-sw2">펜만<input type="checkbox" class="mv2-pen"><i></i></label></div>'+
    '<div class="mv2-dcb"><canvas class="mv2-cv"></canvas></div>'+
    '<div class="mv2-dopt"><div class="mv2-inks">'+INK.map((c,i)=>'<button type="button" data-c="'+i+'" aria-label="펜 색 '+(i+1)+'" style="--ink:'+c+'"></button>').join('')+'</div><div class="mv2-wids">'+WID.map((w,i)=>'<button type="button" data-w="'+i+'" aria-label="'+['가늘게','보통','굵게'][i]+'"><i style="width:'+(4+i*5)+'px;height:'+(4+i*5)+'px"></i></button>').join('')+'</div></div>'+
    '<footer class="mv2-foot"><button type="button" class="mv2-fb mv2-tp" data-t="pen">'+IC.draw+'<span>펜</span></button><button type="button" class="mv2-fb mv2-tp" data-t="eraser">'+IC.eraser+'<span>지우개</span></button><button type="button" class="mv2-fb mv2-und">'+IC.undo+'<span>되돌리기</span></button><button type="button" class="mv2-fb mv2-ic mv2-dcl" aria-label="전체 지우기">'+IC.del+'</button></footer>';
  root.appendChild(el);
  const cv=el.querySelector('canvas'),box=el.querySelector('.mv2-dcb');
  const st={el,cv,x:cv.getContext('2d'),ops:[],base:null,tool:'pen',ci:1,wi:1,penOnly:!!R.memoPen,cur:null,pid:null,sawPen:false};
  dv=st;
  /* 종이는 화면에 꽉 차게. 더 길어지면 상자 안에서 위아래로 움직여요 */
  const page=()=>Math.round(DW*Math.max(.8,(box.clientHeight-3)/Math.max(1,box.clientWidth)));
  const MAXH=DW*7;
  cv.width=DW;cv.height=page();
  const fit=()=>{const w=box.clientWidth;cv.style.width=w+'px';cv.style.height=Math.round(w*cv.height/cv.width)+'px';el.classList.toggle('mv2-long',cv.height>page()+4)};
  st.fit=fit;fit();
  /* 키보드가 내려가는 등 화면이 커지면 종이도 화면 끝까지 따라 커져요 */
  const grow=()=>{if(dv!==st)return;if(st.cur){st.late=1;return}st.late=0;const pg=page();if(cv.height<pg-2){cv.height=pg;fit();redraw()}else fit();if(st.ui)st.ui()};
  st.grow=grow;
  if(window.ResizeObserver){st.ro=new ResizeObserver(grow);st.ro.observe(box)}
  setTimeout(grow,350);setTimeout(grow,900);
  el.querySelector('.mv2-more').onclick=()=>{
    if(cv.height>=MAXH){say('종이를 더 늘릴 수 없어요');return}
    const add=page(),old=box.scrollTop;cv.height=Math.min(MAXH,cv.height+add);fit();redraw();ui();
    box.scrollTop=old+box.clientHeight*.7;
    if(!st.told){st.told=1;say(st.penOnly?'손가락으로 밀면 종이가 움직여요':'두 손가락으로 밀면 종이가 움직여요')}
  };
  const ui=()=>{
    el.querySelectorAll('.mv2-tp').forEach(b=>b.classList.toggle('on',b.dataset.t===st.tool));
    el.querySelectorAll('.mv2-inks button').forEach((b,i)=>b.classList.toggle('on',i===st.ci));
    el.querySelectorAll('.mv2-wids button').forEach((b,i)=>b.classList.toggle('on',i===st.wi));
    el.querySelector('.mv2-pen').checked=st.penOnly;
    el.querySelector('.mv2-dhint').textContent=cv.height>page()+4?(st.penOnly?'손가락으로 밀어 움직여요':'두 손가락으로 밀어 움직여요'):'';
    el.querySelector('.mv2-more').disabled=cv.height>=MAXH;
    el.querySelector('.mv2-less').hidden=!(cv.height>page()+4);
    el.querySelector('.mv2-und').disabled=!st.ops.length;
  };
  st.ui=ui;
  if(ed.draw){const im=new Image();im.onload=()=>{if(dv!==st)return;if(im.height>cv.height*im.width/DW){cv.height=Math.min(MAXH,Math.round(DW*im.height/im.width));fit()}st.base=im;redraw();ui()};im.src=ed.draw}
  el.querySelector('.mv2-dcx').onclick=cancelDraw;
  el.querySelector('.mv2-dok').onclick=doneDraw;
  el.querySelectorAll('.mv2-tp').forEach(b=>b.onclick=()=>{st.tool=b.dataset.t;ui()});
  el.querySelectorAll('.mv2-inks button').forEach((b,i)=>b.onclick=()=>{st.ci=i;st.tool='pen';ui()});
  el.querySelectorAll('.mv2-wids button').forEach((b,i)=>b.onclick=()=>{st.wi=i;ui()});
  el.querySelector('.mv2-pen').onchange=e=>{st.penOnly=e.target.checked;if(st.penOnly)R.memoPen=1;else delete R.memoPen;saveR();ui()};
  el.querySelector('.mv2-und').onclick=()=>{if(!st.ops.length)return;st.ops.pop();redraw();ui()};
  el.querySelector('.mv2-dcl').onclick=()=>{if(!st.ops.length&&!st.base)return;st.ops.push({clear:1});redraw();ui()};
  const pos=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*cv.width,(e.clientY-r.top)/r.height*cv.height,e.pointerType==='pen'&&e.pressure>0?e.pressure:.5]};
  el.querySelector('.mv2-less').onclick=async()=>{
    const pg=page();if(cv.height<=pg+4)return;
    const to=Math.max(pg,cv.height-pg);
    let has=false;try{const d=st.x.getImageData(0,to,cv.width,cv.height-to).data;for(let i=3;i<d.length;i+=16){if(d[i]>8){has=true;break}}}catch(e){has=true}
    if(has){const v=await ask('종이를 줄일까요?','줄어드는 아래쪽에 그린 그림이 지워져요. 되돌리기로 다시 살릴 수 있어요.',[{t:'그대로 두기',v:0},{t:'줄이기',v:1,cls:'mv2-red'}]);if(!v||dv!==st)return;st.ops.push({cut:to})}
    cv.height=to;fit();redraw();ui();box.scrollTop=Math.min(box.scrollTop,box.scrollHeight-box.clientHeight);
  };
  /* 손가락 두 개(펜만 모드에서는 한 개)로 밀면 긴 종이가 움직여요 */
  const tch=new Map();let pan=null;
  const avgY=()=>{let t=0;tch.forEach(v=>t+=v);return t/Math.max(1,tch.size)};
  const long=()=>cv.height>page()+4;
  cv.addEventListener('pointerdown',e=>{
    if(e.pointerType==='pen')st.sawPen=true;
    if(e.pointerType==='touch'){
      tch.set(e.pointerId,e.clientY);try{cv.setPointerCapture(e.pointerId)}catch(x){}
      if(tch.size>=2||st.penOnly){
        if(st.cur&&!st.cur.pen){st.cur=null;st.pid=null;redraw()}
        if(long()){pan={y:avgY(),moved:0};e.preventDefault();return}
        if(tch.size>=2){e.preventDefault();return}
      }
    }
    if(st.pid!==null)return;
    if(st.penOnly&&e.pointerType!=='pen'){if(!st.warned&&!long()){st.warned=1;say('지금은 펜으로만 그려져요. 손가락으로 그리려면 "펜만"을 꺼 주세요')}return}
    if(e.pointerType==='mouse'&&e.button!==0)return;
    e.preventDefault();st.pid=e.pointerId;try{cv.setPointerCapture(e.pointerId)}catch(x){}
    const er=st.tool==='eraser'||(e.pointerType==='pen'&&e.buttons===32);
    st.cur={er,c:INK[st.ci],w:er?46:WID[st.wi],pen:e.pointerType==='pen',pts:[pos(e)]};
    seg(st.x,st.cur,0);
  });
  cv.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'&&tch.has(e.pointerId)){tch.set(e.pointerId,e.clientY);if(pan){const y=avgY();box.scrollTop-=y-pan.y;pan.y=y;e.preventDefault();return}}
    if(e.pointerId!==st.pid||!st.cur)return;e.preventDefault();
    const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
    for(const ev of (evs.length?evs:[e])){const p=pos(ev),l=st.cur.pts[st.cur.pts.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])<1.5)continue;st.cur.pts.push(p);seg(st.x,st.cur,st.cur.pts.length-1)}
  });
  const up=e=>{if(tch.has(e.pointerId)){tch.delete(e.pointerId);if(pan){if(tch.size&&!(tch.size<2&&!st.penOnly))pan.y=avgY();else pan=null}}
    if(e.pointerId!==st.pid)return;st.pid=null;if(st.cur){st.ops.push(st.cur);st.cur=null;ui()}if(st.late)grow()};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  ui();
}
function seg(x,o,i){
  const P=o.pts,a=P[Math.max(0,i-1)],b=P[i];
  x.save();x.globalCompositeOperation=o.er?'destination-out':'source-over';
  x.strokeStyle=o.er?'#000':o.c;x.fillStyle=x.strokeStyle;x.lineCap='round';x.lineJoin='round';
  const w=o.w*(o.pen&&!o.er?(.45+b[2]*1.1):1);
  if(i===0){x.beginPath();x.arc(b[0],b[1],w/2,0,Math.PI*2);x.fill()}
  else{x.lineWidth=w;x.beginPath();
    if(i>=2){const p0=P[i-2],m0=[(p0[0]+a[0])/2,(p0[1]+a[1])/2],m1=[(a[0]+b[0])/2,(a[1]+b[1])/2];x.moveTo(m0[0],m0[1]);x.quadraticCurveTo(a[0],a[1],m1[0],m1[1])}
    else{x.moveTo(a[0],a[1]);x.lineTo((a[0]+b[0])/2,(a[1]+b[1])/2)}
    x.stroke()}
  x.restore();
}
function strokeAll(x,o){for(let i=0;i<o.pts.length;i++)seg(x,o,i);const n=o.pts.length;if(n>1){const a=o.pts[n-2],b=o.pts[n-1];x.save();x.globalCompositeOperation=o.er?'destination-out':'source-over';x.strokeStyle=o.er?'#000':o.c;x.lineCap='round';x.lineWidth=o.w*(o.pen&&!o.er?(.45+b[2]*1.1):1);x.beginPath();x.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);x.lineTo(b[0],b[1]);x.stroke();x.restore()}}
function redraw(){
  const st=dv;if(!st)return;const x=st.x,cv=st.cv;
  x.clearRect(0,0,cv.width,cv.height);
  let from=0;for(let i=st.ops.length-1;i>=0;i--)if(st.ops[i].clear){from=i+1;break}
  if(!from&&st.base)x.drawImage(st.base,0,0,DW,DW*st.base.height/st.base.width);
  for(let i=from;i<st.ops.length;i++){const o=st.ops[i];if(o.cut){x.clearRect(0,o.cut,cv.width,1e6);continue}if(o.pts)strokeAll(x,o)}
}
function closeDraw(){if(dv){try{if(dv.ro)dv.ro.disconnect()}catch(e){}dv.el.remove();dv=null}}
async function cancelDraw(){
  if(!dv)return;
  if(dv.ops.length){const v=await ask('그린 그림을 버릴까요?','지금 그린 내용은 저장되지 않아요.',[{t:'계속 그리기',v:0},{t:'버리기',v:1,cls:'mv2-red'}]);if(!v)return}
  closeDraw();
}
function doneDraw(){
  const st=dv;if(!st)return;
  if(st.cur){st.ops.push(st.cur);st.cur=null;st.pid=null}
  if(!st.ops.length){closeDraw();return}
  redraw();
  const cv=st.cv,d=st.x.getImageData(0,0,cv.width,cv.height).data;let bottom=-1;
  for(let y=cv.height-1;y>=0&&bottom<0;y-=2){const row=y*cv.width*4;for(let i=3;i<cv.width*4;i+=16){if(d[row+i]>8){bottom=y;break}}}
  if(bottom<0){ed.draw=null}
  else{const h=Math.min(cv.height,Math.max(Math.round(DW*.45),bottom+70));const out=document.createElement('canvas');out.width=DW;out.height=h;out.getContext('2d').drawImage(cv,0,0);ed.draw=out.toDataURL('image/png')}
  ed.drawChanged=true;closeDraw();showDraw();keepDraft(true);
  const sc=root.querySelector('.mv2-scroll'),w=root.querySelector('.mv2-drw');if(sc&&w&&!w.hidden)setTimeout(()=>{sc.scrollTop=Math.max(0,w.offsetTop+root.querySelector('.mv2-paper').offsetTop-80)},60);
}

/* ---------- 저장 ---------- */
async function finish(){
  if(!ed)return renderList();
  const ta=root.querySelector('.mv2-ta');if(ta)ed.txt=ta.value;
  const txt=ed.txt.replace(/\s+$/,'');
  let m=ed.id?R.memos.find(x=>x.id===ed.id):null;
  const empty=!txt.trim()&&!ed.img&&!ed.st.length&&!ed.draw;
  if(empty){
    clearDraft();
    if(m){
      const v=await ask('빈 메모가 됐어요','휴지통으로 옮길까요?',[{t:'계속 쓰기',v:0},{t:'휴지통으로',v:1,cls:'mv2-red'}]);
      if(!v)return;
      R.memos=R.memos.filter(x=>x.id!==m.id);m.del=Date.now();R.trash=R.trash||[];R.trash.unshift(m);saveR();say('휴지통으로 옮겼어요');
    }
    renderList();return;
  }
  const isNew=!m;
  if(isNew)m={id:uid(),rot:0,at:Date.now(),tpl:0};
  m.txt=txt;
  if(ed.pc)m.pc=ed.pc;else delete m.pc;
  if(ed.st.length)m.st=ed.st.map(o=>({...o}));else delete m.st;
  try{
    if(ed.imgChanged){
      if(ed.img){await idbSet('mm_'+m.id,ed.img);cacheSet(m.id,ed.img);m.img=1}
      else{if(m.img){try{await idbDel('mm_'+m.id)}catch(x){}}cacheSet(m.id,null);m.img=0;delete m.pp}
    }
    if(ed.drawChanged){
      if(ed.draw){await idbSet('mm_'+m.id+'_d',ed.draw);m.dr=1}
      else{if(m.dr)dropDraw(m.id);delete m.dr}
    }
  }catch(e){say('사진이나 그림을 저장하지 못했어요');return}
  m.ut=Date.now();
  if(isNew)R.memos.push(m);
  if(!saveR())return;
  clearDraft();
  say(isNew?'저장했어요':'고쳤어요');
  if(isNew)renderList();else openDetail(m.id);
}

/* ---------- 쓰던 메모 임시저장 ---------- */
function keepDraft(now){
  if(view!=='edit'||!ed)return;
  clearTimeout(draftT);
  const run=async()=>{
    if(view!=='edit'||!ed)return;
    const ta=root.querySelector('.mv2-ta');if(ta)ed.txt=ta.value;
    R.memoDraft={id:ed.id,txt:ed.txt,pc:ed.pc,st:ed.st.map(o=>({...o})),img:ed.imgChanged&&ed.img?1:0,dr:ed.drawChanged?(ed.draw?1:0):undefined,at:Date.now()};
    if(ed.imgChanged&&ed.img){try{await idbSet('mm_draft',ed.img)}catch(e){}}
    if(ed.drawChanged&&ed.draw){try{await idbSet('mm_draft_d',ed.draw)}catch(e){}}
    saveR();
  };
  if(now)run();else draftT=setTimeout(run,600);
}
function clearDraft(){clearTimeout(draftT);if(R.memoDraft){delete R.memoDraft;saveR()}try{idbDel('mm_draft').catch(()=>{});idbDel('mm_draft_d').catch(()=>{})}catch(e){}}
window.addEventListener('pagehide',()=>{if(view==='edit'&&ed){clearTimeout(draftT);const ta=root.querySelector('.mv2-ta');if(ta)ed.txt=ta.value;R.memoDraft={id:ed.id,txt:ed.txt,pc:ed.pc,st:ed.st.map(o=>({...o})),img:ed.imgChanged&&ed.img?1:0,dr:ed.drawChanged?(ed.draw?1:0):undefined,at:Date.now()}}});
async function offerDraft(){
  const d=R.memoDraft;if(!d||askedDraft||view!=='list')return;
  askedDraft=true;
  const t=parts(d.txt).title||'제목 없는 메모';
  const v=await ask('쓰던 메모가 있어요',t,[{t:'버리기',v:'drop'},{t:'이어 쓰기',v:'go',cls:'mv2-pri'}]);
  if(v==='go'){const m=d.id?R.memos.find(x=>x.id===d.id):null;openEditor(m,d)}
  else if(v==='drop')clearDraft();
}

/* ---------- 휴지통 ---------- */
function purge(){try{const lim=Date.now()-30*864e5;(R.trash||[]).forEach(t=>{if((t.del||0)<lim&&t.dr)dropDraw(t.id)})}catch(e){}try{if(typeof mmPurge==='function')mmPurge()}catch(e){}}
function renderTrash(){
  purge();
  view='trash';fitVV();curId=null;ed=null;
  const T=R.trash||[];
  if(pick){const keep=new Set(T.map(t=>t.id));[...pick].forEach(i=>{if(!keep.has(i))pick.delete(i)});if(!T.length)pick=null}
  root.className='mv2-v-trash'+(pick?' mv2-picking':'');
  const row=t=>{const left=Math.max(0,30-Math.floor((Date.now()-(t.del||0))/864e5)),p=parts(t.txt),on=pick&&pick.has(t.id),nm='<span class="mv2-rt"><b>'+esc(p.title||(t.img?'사진 메모':t.dr?'그림 메모':'꾸민 메모'))+'</b><small>'+left+'일 남음</small></span>';
    return pick?'<button type="button" class="mv2-trow mv2-tpk'+(on?' on':'')+'" data-id="'+esc(t.id)+'" aria-pressed="'+!!on+'"><i class="mv2-ck" aria-hidden="true">'+(on?IC.check:'')+'</i>'+nm+'</button>'
      :'<div class="mv2-trow" data-id="'+esc(t.id)+'">'+nm+'<button type="button" class="mv2-sec" data-a="r">되살리기</button><button type="button" class="mv2-sec mv2-red" data-a="d">완전 삭제</button></div>'};
  root.innerHTML=(pick?pickHead(T.length):'<header class="mv2-hd2"><button type="button" class="mv2-back"><span aria-hidden="true">‹</span> 메모</button><b>휴지통</b><div class="mv2-ha">'+(T.length?'<button type="button" class="mv2-tb mv2-pick">선택</button>':'')+'</div></header>')+
    '<div class="mv2-body"><p class="mv2-note">지운 메모는 30일 동안 보관돼요</p><div class="mv2-tlist">'+
    (T.length?T.map(row).join('')+(pick?'':'<button type="button" class="mv2-sec mv2-red mv2-empt">휴지통 비우기</button>')
    :'<div class="mv2-empty"><b>휴지통이 비었어요</b></div>')+'</div></div>'+
    (pick?'<footer class="mv2-foot mv2-pfoot"><button type="button" class="mv2-fb mv2-prs">'+IC.undo+'<span>되살리기</span></button><button type="button" class="mv2-fb mv2-pkill mv2-delb">'+IC.del+'<span>완전 삭제</span></button></footer>':'');
  const kill=ids=>{R.trash.filter(t=>ids.has(t.id)).forEach(t=>{if(t.img){try{idbDel('mm_'+t.id).catch(()=>{})}catch(e){}cacheSet(t.id,null)}if(t.dr)dropDraw(t.id)});R.trash=R.trash.filter(t=>!ids.has(t.id));saveR()};
  const tl=root.querySelector('.mv2-tlist');
  if(tl)longPress(tl,'.mv2-trow',r=>{if(pick){if(!pick.has(r.dataset.id)){pick.add(r.dataset.id);renderTrash()}}else pickStart(r.dataset.id)});
  if(pick){
    pickBind(T.map(t=>t.id),()=>renderTrash());
    root.querySelectorAll('.mv2-tpk').forEach(b=>b.onclick=()=>{const id=b.dataset.id;pick.has(id)?pick.delete(id):pick.add(id);renderTrash()});
    root.querySelector('.mv2-prs').onclick=()=>{if(!pick.size)return;const ids=pick,back=R.trash.filter(t=>ids.has(t.id));R.trash=R.trash.filter(t=>!ids.has(t.id));back.forEach(t=>{delete t.del;R.memos.push(t)});saveR();pick=null;say(back.length+'개를 되살렸어요');renderTrash()};
    root.querySelector('.mv2-pkill').onclick=async()=>{if(!pick.size)return;const n=pick.size;const v=await ask(n+'개를 완전히 지울까요?','지우면 되돌릴 수 없어요.',[{t:'취소',v:0},{t:'완전 삭제',v:1,cls:'mv2-red'}]);if(!v||!pick)return;kill(pick);pick=null;say(n+'개를 완전히 지웠어요');renderTrash()};
    pickUI();
    return;
  }
  const pb=root.querySelector('.mv2-pick');if(pb)pb.onclick=()=>pickStart(null);
  root.querySelector('.mv2-back').onclick=()=>renderList();
  root.querySelectorAll('.mv2-trow button').forEach(b=>b.onclick=async()=>{
    const id=b.closest('.mv2-trow').dataset.id,t=R.trash.find(x=>x.id===id);if(!t)return;
    if(b.dataset.a==='r'){R.trash=R.trash.filter(x=>x.id!==id);delete t.del;R.memos.push(t);saveR();say('되살렸어요');renderTrash();return}
    const v=await ask('완전히 지울까요?','지우면 되돌릴 수 없어요.',[{t:'취소',v:0},{t:'완전 삭제',v:1,cls:'mv2-red'}]);if(!v)return;
    if(t.img){try{idbDel('mm_'+id).catch(()=>{})}catch(e){}cacheSet(id,null)}
    if(t.dr)dropDraw(id);
    R.trash=R.trash.filter(x=>x.id!==id);saveR();renderTrash();
  });
  const eb=root.querySelector('.mv2-empt');
  if(eb)eb.onclick=async()=>{
    const v=await ask('휴지통을 비울까요?','안에 있는 메모 '+R.trash.length+'개를 완전히 지워요.',[{t:'취소',v:0},{t:'비우기',v:1,cls:'mv2-red'}]);if(!v)return;
    R.trash.forEach(t=>{if(t.img){try{idbDel('mm_'+t.id).catch(()=>{})}catch(e){}cacheSet(t.id,null)}if(t.dr)dropDraw(t.id)});R.trash=[];saveR();renderTrash();
  };
}

/* ---------- 이미지 만들기 ---------- */
async function memoCanvas(m){
  const W=1080,c=pcOf(m),P=PC[c],u=v=>W*v/100;
  const pad=u(U.pad),fs=u(U.font),lh=u(U.line),top=c?u(U.tape):u(4);
  const ld=src=>new Promise(ok=>{if(!src)return ok(null);const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
  const fam='"Gamja Flower",sans-serif';
  try{await document.fonts.load(Math.round(fs)+'px "Gamja Flower"')}catch(e){}
  const meas=document.createElement('canvas').getContext('2d');meas.font=fs+'px '+fam;
  const tw=W-pad*2,rows=[];
  for(const para of String(m.txt||'').split('\n')){let line='';for(const ch of para){if(meas.measureText(line+ch).width>tw&&line){rows.push(line);line=ch}else line+=ch}rows.push(line)}
  const pu=m.img?await photoUrl(m.id):'',pi=await ld(pu);
  const ph=pi?Math.min(u(U.photo)*pi.height/pi.width,u(90)):0;
  const du=m.dr?await drawUrl(m.id):'',di=await ld(du);
  const dw=W-pad*2,dh=di?dw*di.height/di.width:0;
  const S=MSKS();let stBottom=0;(m.st||[]).forEach(o=>{stBottom=Math.max(stBottom,u(o.y)+u(o.s)/2)});
  const H=Math.ceil(Math.max(u(70),top+(pi?ph+u(4):0)+Math.max(rows.length,di?1:3)*lh+(di?dh+u(5):0)+pad,stBottom+pad));
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  x.fillStyle=P.bg;x.fillRect(0,0,W,H);
  if(c){x.fillStyle=P.tape;x.save();x.translate(u(8),u(3));x.rotate(-.035);x.globalAlpha=.9;x.fillRect(0,0,u(22),u(6));x.restore()}
  let y=top;
  if(pi){const pw=ph*pi.width/pi.height;x.save();x.shadowColor='rgba(60,50,40,.18)';x.shadowBlur=12;x.shadowOffsetY=3;x.fillStyle='#fff';x.fillRect(pad-u(1),y-u(1),pw+u(2),ph+u(2));x.restore();x.drawImage(pi,pad,y,pw,ph);y+=ph+u(4)}
  x.strokeStyle=c?'rgba(73,71,62,.13)':'#ded5c5';x.lineWidth=Math.max(2,u(.25));
  const nLines=di?rows.length:Math.max(rows.length,Math.floor((H-y-pad/2)/lh));
  for(let i=1;i<=nLines;i++){const ly=y+i*lh-u(.4);if(ly>H-u(2))break;x.beginPath();x.moveTo(pad,ly);x.lineTo(W-pad,ly);x.stroke()}
  x.fillStyle='#49473e';x.font=fs+'px '+fam;x.textBaseline='alphabetic';
  rows.forEach((r,i)=>x.fillText(r,pad,y+i*lh+lh*.68));
  if(di){const dy=y+Math.max(rows.length,1)*lh+u(4);x.fillStyle='#fffdf7';x.strokeStyle='#ded5c5';x.lineWidth=Math.max(2,u(.3));x.beginPath();x.roundRect?x.roundRect(pad,dy,dw,dh,u(2.5)):x.rect(pad,dy,dw,dh);x.fill();x.stroke();x.drawImage(di,pad,dy,dw,dh)}
  for(const o of (m.st||[])){const im=await ld(S[o.k]);if(!im)continue;const w=u(o.s),h=w*im.height/im.width;x.save();x.translate(u(o.x),u(o.y));x.rotate((o.r||0)*Math.PI/180);x.shadowColor='rgba(60,40,30,.22)';x.shadowBlur=8;x.shadowOffsetY=2;x.drawImage(im,-w/2,-h/2,w,h);x.restore()}
  return cv;
}
const pngOf=async m=>{const cv=await memoCanvas(m);return await new Promise(r=>cv.toBlob(r,'image/png'))};
const fileName=m=>'메모-'+md(when(m)).replace('.','')+'-'+(parts(m.txt).title||'memo').replace(/[\\/:*?"<>|\s]+/g,'_').slice(0,20)+'.png';

async function saveToPhone(m){
  try{
    const blob=await pngOf(m),name=fileName(m);
    try{const d=await claude.use('downloads');if(d){await d.save({filename:name,data:blob});say('폰에 저장했어요');return}}catch(e){if(e&&(e.code==='declined'||e.name==='AbortError'))return}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);say('폰에 저장했어요');
  }catch(e){say('저장하지 못했어요')}
}

/* ---------- 내보내기 ---------- */
function openExport(m){
  closeExport();
  exportBlob=null;pngOf(m).then(b=>{exportBlob=b}).catch(()=>{});
  const s=document.createElement('section');s.className='mv2-xs';s.setAttribute('role','dialog');s.setAttribute('aria-label','내보내기');
  s.innerHTML='<div class="mv2-xbox"><div class="mv2-shd"><b>내보내기</b><button type="button" class="mv2-sec mv2-xx">닫기</button></div>'+
    '<button type="button" class="mv2-xi" data-a="copy">'+IC.copy+'<span>글 복사</span></button>'+
    '<button type="button" class="mv2-xi" data-a="text">'+IC.share+'<span>글 보내기</span></button>'+
    '<button type="button" class="mv2-xi" data-a="img">'+IC.shareImg+'<span>이미지로 보내기</span></button></div>';
  s.addEventListener('click',async e=>{
    if(e.target===s||e.target.closest('.mv2-xx')){closeExport();return}
    const b=e.target.closest('[data-a]');if(!b)return;
    const txt=String(m.txt||'');
    if(b.dataset.a==='copy'){
      let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(x){}
      if(!ok){const t=document.createElement('textarea');t.value=txt;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{ok=document.execCommand('copy')}catch(x){}t.remove()}
      say(ok?'글을 복사했어요':'복사하지 못했어요');if(ok)closeExport();return;
    }
    if(b.dataset.a==='text'){
      if(navigator.share){try{await navigator.share({text:txt});closeExport()}catch(x){if(x&&x.name!=='AbortError')say('보내지 못했어요')}return}
      try{await navigator.clipboard.writeText(txt);say('공유창이 없어 글을 복사했어요')}catch(x){say('이 기기에서는 보낼 수 없어요')}return;
    }
    if(b.dataset.a==='img'){
      const blob=exportBlob||await pngOf(m);const f=new File([blob],fileName(m),{type:'image/png'});
      if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});closeExport()}catch(x){if(x&&x.name!=='AbortError')say('보내지 못했어요')}return}
      say('이 기기에서는 이미지 보내기가 안 돼서 폰에 저장할게요');closeExport();saveToPhone(m);
    }
  });
  root.appendChild(s);
}
function closeExport(){const s=root.querySelector('.mv2-xs');if(s)s.remove()}

/* ---------- 앱과 연결 ---------- */
function back(){
  if(dlg){closeDlg();return true}
  if(root.querySelector('.mv2-xs')){closeExport();return true}
  /* 그리는 중 뒤로 가기(화면 끝에서 밀기 포함)는 버리지 않고 그림을 붙여서 돌아가요. 버리려면 위의 '취소' */
  if(root.querySelector('.mv2-dv')){const had=dv&&(dv.ops.length||dv.cur);doneDraw();if(had)say('그림을 붙였어요. 버리려면 그림의 ✕를 눌러요');return true}
  if(view==='edit'&&sheet){closeSheet();return true}
  if(view==='edit'&&sel>=0){sel=-1;restick();selUI();return true}
  if(view==='edit'){finish();return true}
  if(pick){pickEnd();return true}
  if(view==='detail'||view==='trash'){renderList();return true}
  return false;
}
window.ctwMemoBack=back;
if(typeof closeSub==='function'){
  const oc=closeSub;
  closeSub=function(){if(typeof curSub!=='undefined'&&curSub==='memo'&&!$('sub').hidden&&back())return;return oc.apply(this,arguments)};
}
if(typeof mmRender==='function'){
  mmRender=function(){purge();if(view==='edit'&&ed)return;askedDraft=false;renderList();setTimeout(offerDraft,250)};
}
window.CTWMemo={memoCanvas,parts,isFix,openDetail,renderList,_draw:()=>dv};
})();
