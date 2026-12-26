/* 천사 인형 창고 [기능] 칸 = 기능 고르기
   - 처음엔 기본 기능 4개(일기장·창문·메모지·CD 플레이어)와 꾸미기만 방에 있어요.
   - [방에 두기] 하면 그 스킨의 기본 자리(겹치면 근처 빈자리)에 놓이고, [넣어두기] 하면 창고로 들어가요.
   - 넣어둬도 기록은 그대로예요. 카드에 "일기 23편이 그대로 있어요"처럼 보여줘요.
   - 한 번만: 지금 방 배치를 R.catPrev 에 통째로 보관한 뒤 처음 쓰는 방처럼 정리해요(되돌리기 가능).
   - 별 메달은 기능 없는 장식이 돼요. 천사 인형은 넣어둘 수 없어요. */
(function(){
'use strict';
if(typeof R==='undefined')return;
const SV=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const IC={
  put:SV('<path d="M4 11.5 12 5l8 6.5"/><path d="M6 10v9h12v-9"/><path d="M12 12.5v4.5M9.75 14.75h4.5"/>'),
  out:SV('<rect x="3.5" y="5" width="17" height="4" rx="1"/><path d="M5.5 9v9.5h13V9"/><path d="M10 13h4"/>'),
  rec:SV('<path d="M7 4h10v16l-5-3.5L7 20z"/>'),
  on:SV('<circle cx="12" cy="12" r="8"/><path d="m8.5 12.2 2.4 2.4 4.6-4.8"/>'),
  g1:SV('<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>'),
  g2:SV('<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="m10.5 9.5 4 2.5-4 2.5z"/>'),
  g3:SV('<path d="M12 19.5s-7-4.3-7-9.3A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.2c0 5-7 9.3-7 9.3z"/>'),
  g0:SV('<path d="M4 11.5 12 5l8 6.5"/><path d="M6 10v9h12v-9"/>'),
  box:SV('<rect x="3.5" y="5" width="17" height="4" rx="1"/><path d="M5.5 9v9.5h13V9"/>')
};
const BASIC=['hDiary','hWin','hNote','hTv'];
const INFO={
  hDiary:['일기장','다이어리와 일주일 플랜, 달력까지 하루를 기록해요'],hWin:['창문','우리 동네 날씨에 따라 창문 날씨가 변해요'],hNote:['메모지','적고 그리고 보관하고 내보낼 수도 있어요'],hTv:['CD 플레이어','내가 가지고 있는 mp3 파일을 모아 들어요'],
  hBook:['글담기','마음에 드는 문장을 모아요'],hNovel:['소설','장면별로 글을 쓰고 책처럼 모아요'],hEssay:['시나리오','인물과 대사를 나눠 써요'],hWork:['Work','촬영 노트와 수업을 정리해요'],hClass:['수업','수업 요일·아이들·리뷰·수업료를 정리해요'],hFilm:['필름노트','촬영·연출 노트와 장면·콘티를 적어요'],hHealth:['바디노트','공복 체중·식단·운동을 적고 그래프로 봐요'],hTravel:['여행자 수첩','여행 준비물과 일정을 적고 여권에 도장을 모아요'],
  hPhoto:['그림 모음','내 그림을 모아 봐요'],hMovie:['영화 노트','본 영화를 기록해요'],hLinks:['링크 모음','자주 가는 사이트를 모아요'],hLamp:['스탠드','누르면 오르골 음악이 흘러요'],
  tvv:['TV','내가 넣은 짧은 영상이 소리 없이 반복돼요'],cbx:['카드 상자','빗길 우편배달에서 받은 편지를 봐요'],nsb:['스탬프북','냥고고 5연승 도장을 모아 봐요'],tcp:['타임캡슐','미래의 나에게 편지를 보내요'],dfr:['디지털 액자','내 사진이 몇 초마다 넘어가요'],
  hGame:['게임기','냥고고, 빗길 우편배달, 냥똥땅을 해요'],hFish:['어항','하루 한 번 오늘의 운세를 뽑아요'],wsp:['바람꽃 화분','바람을 적고 꽃씨를 심어요'],wdl:['걱정인형','걱정을 적어 종이비행기로 날려요'],obs:['나의 관찰일기','14일 동안 지금의 나를 판단 없이 적어요'],xtr:['크리스마스 트리','누르면 오르골 캐럴과 전구가 반짝여요'],wfd:['피운 꽃 화분','다 피운 꽃과 그때의 바람'],hHeart:['체크 하트','기록을 파일로 백업하고 불러와요']};
const GROUPS=[['기본 기능','g0',BASIC],['기록하기','g1',['hBook','hNovel','hEssay','hClass','hFilm','hHealth','hTravel','tcp','obs']],['보고 듣기','g2',['hPhoto','hMovie','hLinks','hLamp','tvv','dfr']],['놀기 · 마음','g3',['hGame','hFish','wsp','wdl','hHeart','cbx','nsb','wfd','xtr']]];
const ALL=GROUPS.reduce((a,g)=>a.concat(g[2]),[]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const N=(v)=>Array.isArray(v)?v.length:0;
const jo0=(w,a,b)=>{const c=String(w).charCodeAt(String(w).length-1);return w+((c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?a:b)};
/* 여러 나라 말: 한국어가 아니면 조사 없이 번역된 이름만 */
const T=window.T||((t,v)=>v?String(t).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):t);
const KO=()=>!window.CTWI18N||CTWI18N.lang==='ko';
const jo=(w,a,b)=>KO()?jo0(w,a,b):T(w);
/* 넣어둔 기능에 남아 있는 기록 */
function recs(id){try{
  if(id==='hTravel'){const n=N(R.travel&&R.travel.trips);return n?T('여행 {n}개',{n}):''}
  if(id==='hDiary'){const t=R.dpg&&R.dpg.t||{};const n=Object.keys(t).filter(k=>t[k]&&String(t[k].tx||'').trim()).length;return n?T('일기 {n}편',{n}):''}
  if(id==='hNote'){const n=N(R.memos);return n?T('메모 {n}장',{n}):''}
  if(id==='hTv'){const n=N(R.tracks);return n?T('노래 {n}곡',{n}):''}
  if(id==='hBook'){const n=N(R.bk&&R.bk.list);return n?T('책 {n}권',{n}):''}
  if(id==='hNovel'){const n=N(R.nv&&R.nv.list);return n?T('소설 {n}편',{n}):''}
  if(id==='hEssay'){const n=N(R.scn&&R.scn.list);return n?T('시나리오 {n}편',{n}):''}
  if(id==='hPhoto'){const n=N(R.gal);return n?T('그림 {n}장',{n}):''}
  if(id==='hMovie'){const n=N(R.mv&&R.mv.list);return n?T('영화 {n}편',{n}):''}
  if(id==='hLinks'){const n=N(R.links);return n?T('링크 {n}개',{n}):''}
  if(id==='tvv'){const n=N(R.tvv&&R.tvv.list);return n?T('영상 {n}편',{n}):''}
  if(id==='dfr'){const n=N(R.frame&&R.frame.list);return n?T('사진 {n}장',{n}):''}
  if(id==='tcp'){try{const n=window.CTWCapsule?CTWCapsule.list().length:0;return n?T('편지 {n}통',{n}):''}catch(e){return ''}}
  if(id==='cbx'){try{const n=window.CTWRain&&CTWRain.letters?CTWRain.letters():0;return n?T('편지 {n}통',{n}):''}catch(e){return ''}}
  if(id==='nsb'){const n=window.CTWStamp?CTWStamp.count():0;return n?T('도장 {n}개',{n}):''}
  if(id==='obs'){try{return window.CTWObs?CTWObs.status():''}catch(e){return ''}}
  if(id==='wdl'){const n=window.CTWWorry?CTWWorry.count():0;return n?T('날려 보낸 걱정 {n}개',{n}):''}
  if(id==='wsp'){const n=window.CTWWishFlower?CTWWishFlower.seeds():0;return n?T('씨앗 {n}개',{n}):''}
  if(id==='wfd'){const n=window.CTWWishFlower?CTWWishFlower.done():0;return n?T('화분 {n}개',{n}):''}
  if(id==='hGame'){const n=window.CTWStamp?CTWStamp.count():0;return n?T('도장 {n}개',{n}):''}
}catch(e){}return ''}
const API=()=>window.CTWRoom;
/* 이 기능을 지금 들고 있는 물건: 내 그림에 기능을 옮겼으면 그 그림, 아니면 원래 물건 */
function carrier(id){const A=API();if(!A)return null;const LK=A.LK;
  const u=(R.ufu||[]).find(q=>q.fn===id&&(q.sk||LK)===LK);if(u){const f=A.L.find(x=>x.uid===u.id);if(f)return f}
  /* 스탬프북은 냥고고 첫 5연승(도장 1개)부터 창고에 나와요 */if(id==='nsb'){try{if(!(window.CTWStamp&&CTWStamp.count()))return null}catch(e){return null}}
  /* 피운 꽃 화분은 바람꽃 화분을 처음 다 피우면 창고에 나와요 */if(id==='wfd'){try{if(!(window.CTWWishFlower&&CTWWishFlower.done()))return null}catch(e){return null}}
  /* 카드 상자는 우편배달 10판을 깨야 창고에 나와요 */if(id==='cbx'){try{if(!(window.CTWRain&&CTWRain.boxStage()))return null}catch(e){return null}}
  return A.L.find(x=>!x.user&&(x.p===id||x.px===id)&&!x.mv)||null}
function isCat(f){if(!f)return false;if(f.user)return !!f.fn&&ALL.indexOf(f.fn)>=0;return !f.mv&&(ALL.indexOf(f.p)>=0||ALL.indexOf(f.px)>=0)}
function srcOf(f){return f.src||(f.el&&f.el.tagName==='IMG'?f.el.src:(f.el&&f.el.querySelector('.fuimg')||{}).src)||('room/'+f.k+'.png')}
function inRoom(f){const A=API();return !!f&&!A.hid(f)}

/* ---------- 처음 한 번: 지금 방을 보관하고 처음 쓰는 방처럼 ---------- */
function firstRun(){const A=API();if(R.cat1||!A)return;
  /* 앱을 처음 설치한 사람은 천사 인형만 있는 빈 방 그대로 시작해요 */
  /* 창고 안내 말풍선은 띄우지 않아요: 처음엔 천사 인형이 일기장부터, 첫 기록 뒤에 창고를 안내해요 (onboarding.js) */if(window.CTW_FRESH){R.cur='';R.cat1=1;R.catSeen=1;try{saveR()}catch(e){}return}
  /* 이미 쓰던 방(기록이나 내 그림·세트가 있음)만 되돌리기용으로 보관해요 */
  const used=ALL.some(id=>recs(id))||(R.ufu||[]).length||(R.sets||[]).length;
  if(used){try{R.catPrev={t:Date.now(),look:R.look,bg:R.bg,cur:R.cur||'',furnBy:JSON.parse(JSON.stringify(R.furnBy||{}))}}catch(e){return}}
  const S=A.S,XK=A.XK,T={},carry={};
  ALL.forEach(id=>{const f=carrier(id);if(f)carry[f.k]=id});
  A.L.forEach(f=>{const cid=carry[f.k],old=S[f.k]||{};
    if(f.k==='doll'){T[f.k]={};return}
    if(cid){if(f.user)T[f.k]=Object.assign({},old,{hid:(BASIC.indexOf(cid)>=0||cid==='tvv')?0:1});else T[f.k]=(BASIC.indexOf(cid)>=0||cid==='tvv')?{}:{hid:1};return}
    if(f.user){T[f.k]=Object.assign({},old,{hid:1});return}
    if((f.h0&&!(XK&&XK.show&&XK.show.indexOf(f.k)>=0))||f.mv){T[f.k]={hid:1};return}
    T[f.k]={}});
  Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,T);
  /* 다른 스킨에 저장된 배치도 기본 기능만 남게 (그 스킨으로 바꾸면 그 스킨 기본 자리로) */
  const nb={};A.F.forEach(f=>{if(f.p&&ALL.indexOf(f.p)>=0&&BASIC.indexOf(f.p)<0)nb[f.k]={hid:1}});
  Object.keys(R.furnBy||{}).forEach(lk=>{if(R.furnBy[lk]===S)return;const o=JSON.parse(JSON.stringify(nb));Object.keys(R.furnBy[lk]||{}).forEach(k=>{if(k.indexOf('u_')===0)o[k]=Object.assign({},R.furnBy[lk][k],{hid:1})});R.furnBy[lk]=o});
  R.cur='';R.cat1=1;R.catSeen=0;
  try{saveR()}catch(e){}
  A.L.forEach(f=>{try{A.apply(f)}catch(e){}});try{A.reorder()}catch(e){}
}
function restore(){const p=R.catPrev;if(!p)return;R.furnBy=JSON.parse(JSON.stringify(p.furnBy||{}));R.look=p.look;R.bg=p.bg;R.cur=p.cur||'';delete R.catPrev;R.catSeen=1;R.goRoom=1;
  try{saveR()}catch(e){}try{toast('예전 방으로 돌아가는 중이에요…')}catch(e){}setTimeout(()=>{try{location.reload()}catch(e){}},400)}

/* ---------- 빈자리 찾기 ---------- */
function spot(f){const A=API(),w=f.w,h=f.h;
  const others=A.L.filter(g=>g!==f&&!A.hid(g)&&g.el&&getComputedStyle(g.el).display!=='none').map(g=>[g,A.boxOf(g)]).filter(([g,b])=>g.k==='doll'||b[2]*b[3]<420).map(q=>q[1]);/* 큰 가구(소파·책장)는 겹쳐 놓아도 되지만, 천사 인형은 크게 키워 둔 처음에도 비켜 놓아요(2026-12-18 지희) */
  const ov=(x,y)=>{let a=0;others.forEach(b=>{const ix=Math.max(0,Math.min(x+w,b[0]+b[2])-Math.max(x,b[0])),iy=Math.max(0,Math.min(y+h,b[1]+b[3])-Math.max(y,b[1]));a+=ix*iy});return a/(w*h||1)};
  const x0=Math.max(0,Math.min(100-w,f.x)),y0=Math.max(2,Math.min(96-h,f.y));
  if(ov(x0,y0)<=.15)return [x0,y0];
  let best=[x0,y0],bs=1e9;
  for(let dy=-30;dy<=30;dy+=3)for(let dx=-40;dx<=40;dx+=4){const x=x0+dx,y=y0+dy;if(x<0||x>100-w||y<2||y>96-h)continue;const sc=ov(x,y)+Math.hypot(dx,dy*1.4)*.006;if(sc<bs){bs=sc;best=[x,y]}}
  return best}

/* ---------- 알림 띠 (되돌리기) ---------- */
let snT=0;
function snack(msg,undo){let s=document.getElementById('ctwCatSnack');if(!s){s=document.createElement('div');s.id='ctwCatSnack';s.setAttribute('role','status');document.body.appendChild(s)}
  s.innerHTML='<span>'+msg+'</span>'+(undo?'<button type="button">되돌리기</button>':'');s.classList.add('on');clearTimeout(snT);
  const b=s.querySelector('button');if(b)b.onclick=e=>{e.stopPropagation();s.classList.remove('on');undo()};
  snT=setTimeout(()=>s.classList.remove('on'),5200)}
function glow(f){if(!f||!f.el)return;f.el.classList.remove('ctw-glow');void f.el.offsetWidth;f.el.classList.add('ctw-glow');setTimeout(()=>f.el&&f.el.classList.remove('ctw-glow'),3200)}

function place(id){const A=API(),f=carrier(id);if(!f)return;const S=A.S,prev=JSON.parse(JSON.stringify(S[f.k]||{}));
  let x,y;if(f.user&&prev.x!=null){x=prev.x;y=prev.y}else{[x,y]=spot(f)}
  S[f.k]={x,y,hid:0};window.__ctwFrLast=f;if(A.top)A.top(f);A.apply(f);A.reorder();try{saveR()}catch(e){}
  /* 창고는 열어 둔 채로: 기능을 여러 개 연달아 꺼낼 수 있어요 (다 고르면 ✕로 닫아요) */
  const w=document.getElementById('fuS');if(w&&w.querySelector('.ctw-cat'))render(w);else{A.closeS();try{f.el.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}}
  setTimeout(()=>glow(f),250);
  const nm=(INFO[id]||[f.n])[0];
  snack(esc(T('{name} 놓았어요 · 꾹 누르면 옮길 수 있어요',{name:jo(nm,'을','를')})),()=>{S[f.k]=Object.assign(prev,{hid:1});A.apply(f);try{saveR()}catch(e){}snack(esc(T('{name} 다시 넣어뒀어요',{name:jo(nm,'을','를')})))})}
function putAway(id,o){const A=API(),f=carrier(id);if(!f)return;const S=A.S;
  S[f.k]=Object.assign(S[f.k]||{},{hid:1});A.apply(f);try{saveR()}catch(e){}
  const nm=(INFO[id]||[f.n])[0];render(o);
  snack(esc(T('{name} 넣어뒀어요 · 기록은 그대로예요',{name:jo(nm,'을','를')})),()=>{S[f.k]=Object.assign(S[f.k]||{},{hid:0});A.apply(f);A.reorder();try{saveR()}catch(e){}const w=document.getElementById('fuS');if(w&&w.querySelector('.ctw-cat'))render(w)})}

/* ---------- [기능] 칸 그리기 ---------- */
function card(id,on){const f=carrier(id),info=INFO[id];if(!f||!info)return '';const r=on?'':recs(id);
  return '<div class="ctc'+(on?' on':'')+'"><span class="im"><img alt="" src="'+esc(srcOf(f))+'"></span><div class="tx"><b>'+esc(f.user?f.n:T(info[0]))+(on?'<em class="bd u">'+IC.on+T('사용 중')+'</em>':(BASIC.indexOf(id)>=0?'<em class="bd rc">'+T('추천')+'</em>':'')+'<em class="bd">'+T('넣어둠')+'</em>')+'</b><span>'+esc(T(info[1]))+'</span>'+(r?'<small>'+IC.rec+esc(T('{what} 그대로 있어요',{what:jo(r,'이','가')}))+'</small>':'')+'</div>'
    +(on?'<button type="button" class="bt o" data-out="'+id+'">'+IC.out+'넣어두기</button>':'<button type="button" class="bt" data-put="'+id+'">'+IC.put+'방에 두기</button>')+'</div>'}
let armR=0;
function render(o){const A=API();const w=o.querySelector('.wc');if(!w)return;
  w.querySelectorAll('.gr,.em,.ctw-cat').forEach(x=>x.remove());
  const p=w.querySelector('p');if(p)p.textContent='필요한 기능을 골라 방에 두고, 안 쓰는 건 넣어둬요';
  const ids=ALL.filter(id=>carrier(id)),on=ids.filter(id=>inRoom(carrier(id))),off=ids.filter(id=>on.indexOf(id)<0);
  /* 칸 배지는 장식처럼 「창고에 들어 있는 개수」로 맞춰요(2026-12-17 지희) — 창고를 처음 열 때와 같은 셈 */
  const tb=w.querySelector('[data-t="fn"]'),RC=window.CTWRoom;if(tb)tb.innerHTML=esc(T('기능'))+'<i class="bdg">'+(RC&&RC.L?RC.L.filter(f=>RC.hid(f)&&isCat(f)).length:off.length)+'</i>';
  const onlyBasic=on.length&&on.every(id=>BASIC.indexOf(id)>=0)&&BASIC.every(id=>on.indexOf(id)>=0||!carrier(id));
  const fr=R.fr2===1||R.fr2===2;
  let h='<div class="ctw-cat">';
  if(!off.length)h+='<h4>'+IC.box+'넣어둔 기능</h4><div class="emb">'+IC.box+'<b>넣어둔 기능이 없어요</b><span>모든 기능이 방에 있어요</span></div>';
  else if(onlyBasic)h+='<div class="emb">'+IC.put+'<b>'+T('기본 기능 {n}개가 방에 있어요',{n:on.length})+'</b><span>아래에서 필요한 기능을 골라 방에 둘 수 있어요</span></div>';
  h+='<h4><span>방에 있어요</span><i>'+T('{n}개',{n:on.length})+'</i></h4>'+(()=>{const tip='<div class="emb frt" role="status"><b>'+T('기능은 눌러서 쓰는 소품,')+'<br>'+T('장식은 방을 꾸미는 소품이에요')+'</b></div>';/* 처음 배치로 시작한 방(2026-12-19)은 이미 기능이 놓여 있어요: 처음 온 사람에겐 설명을 목록 위에 그대로 보여 줘요 */return on.length?(fr?tip:'')+on.map(id=>card(id,true)).join(''):fr?tip:'<div class="emb"><span>방에 놓인 기능이 없어요</span></div>'})();
  /* 처음 설치한 사람: 「기능」·「장식」 칸을 반짝여요(첫 물건을 놓을 때까지) */
  w.querySelectorAll('.tb [data-t="fn"],.tb [data-t="dc"]').forEach(b=>b.classList.toggle('frg',fr));
  GROUPS.forEach(g=>{const a=g[2].filter(id=>off.indexOf(id)>=0);if(a.length)h+='<h4>'+IC[g[1]]+'<span>'+(g[1]==='g0'?T('추천 · 기본 기능'):g[0])+'</span></h4>'+a.map(id=>card(id,false)).join('')});
  if(R.catPrev)h+='<button type="button" class="ctw-rest">'+(armR?'한 번 더 누르면 예전 방으로 돌아가요':'↩ 예전 방 배치로 되돌리기')+'</button><div class="ctw-note">'+(armR?'지금 고른 기능 배치는 사라지고, 정리하기 전 방으로 돌아가요':'정리하기 전 방을 그대로 보관해 두었어요')+'</div>';
  h+='</div>';w.insertAdjacentHTML('beforeend',h);
  const c=w.querySelector('.ctw-cat');
  c.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();
    if(b.dataset.put){place(b.dataset.put);return}
    if(b.dataset.out){putAway(b.dataset.out,o);return}
    if(b.classList.contains('ctw-rest')){if(!armR){armR=1;render(o);setTimeout(()=>{armR=0},6000);return}armR=0;restore()}});
  if(!R.catSeen){R.catSeen=1;try{saveR()}catch(e){}hint(false)}
}
window.CTWCatalog={isCat,fill:render,place,carrier,info:id=>INFO[id]||null/* first-tap.js: 물건 이름·한 줄 설명 */,_firstRun:firstRun};

/* ---------- 처음 안내 말풍선 ---------- */
let bub=null;
function hint(show){const d=document.getElementById('hDoll');
  if(!show){if(bub){bub.remove();bub=null}if(d)d.classList.remove('ctw-glowl');return}
  if(!d)return;if(!bub){bub=document.createElement('button');bub.type='button';bub.className='ctw-bub';bub.innerHTML='여기서 필요한 기능을 고르고<br>방을 꾸며요';bub.addEventListener('click',e=>{e.stopPropagation();const A=API();if(A)A.open('fn')});document.body.appendChild(bub)}
  d.classList.add('ctw-glowl');
  const r=d.getBoundingClientRect(),sub=document.getElementById('sub'),vis=r.width>0&&r.bottom>0&&r.top<innerHeight&&(!sub||sub.hidden)&&!document.getElementById('fuS')&&!(API()&&API().edit);
  bub.hidden=!vis;if(!vis)return;
  const bw=bub.offsetWidth,bh=bub.offsetHeight,vw=document.documentElement.clientWidth;
  const left=Math.max(8,Math.min(vw-bw-8,r.left+r.width/2-bw/2));bub.style.left=left+'px';bub.style.top=Math.max(8,r.top-bh-12)+'px';
  bub.style.setProperty('--ax',Math.max(14,Math.min(bw-14,r.left+r.width/2-left))+'px')}

/* ---------- 별 메달은 장식으로 ---------- */
function medal(){const g=document.getElementById('hGuide');if(!g||g.dataset.ctwDeco)return;g.dataset.ctwDeco='1';g.onclick=null;g.setAttribute('aria-label','별 메달 (장식)');g.tabIndex=-1;
  g.addEventListener('click',e=>{e.stopImmediatePropagation();e.preventDefault()},true)}

/* ---------- 시작 ---------- */
let tries=0;
function boot(){const A=API();if(!A||!A.ready){if(++tries<120)setTimeout(boot,250);return}
  medal();firstRun();
  const tick=()=>{if(R.cat1&&!R.catSeen)hint(true);else if(bub)hint(false)};
  tick();setInterval(tick,600);window.addEventListener('scroll',tick,{passive:true,capture:true});window.addEventListener('resize',tick)}
boot();
})();
