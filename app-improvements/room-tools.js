/* 방 아래 '기록 검색 · 전체 백업' 줄 대신, 방 오른쪽 아래 작은 동그라미 버튼 하나로.
   방 사용 설명서(별 메달) 맨 위에도 같은 두 버튼을 넣어요. 기능은 원래 버튼을 그대로 눌러 써요. */
(function(){
'use strict';
const room=document.getElementById('room');if(!room)return;
const orig=()=>document.querySelector('.ctw-room-utilities');
const SV=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const I={more:SV('<circle cx="6" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18" cy="12" r="1.3" fill="currentColor"/>'),
  search:SV('<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>'),
  backup:SV('<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>'),
  disk:SV('<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>'),
  bug:SV('<path d="M9 7.5a3 3 0 0 1 6 0"/><rect x="7" y="7.5" width="10" height="11" rx="5"/><path d="M12 10v8M7 12H4M20 12h-3M7.5 16.5 5 19M16.5 16.5 19 19M7.5 9 5 6.5M16.5 9 19 6.5"/>'),
lock:SV('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>'),
lang:SV('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.7 2.6 15.3 0 18M12 3c-2.6 2.7-2.6 15.3 0 18"/>'),
  guide:SV('<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/><path d="M6.5 8h2.5M6.5 11h2.5M15 8h2.5M15 11h2.5"/>'),
  talk:SV('<path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5z"/><path d="M8 10h8M8 13h5"/>'),
  help:SV('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2-2.4 3.6"/><path d="M12 17.2v.1"/>'),
  deco:SV('<path d="M4 11.5 12 5l8 6.5"/><path d="M6 10v9h12v-9"/><path d="M12 12.5v4.5M9.75 14.75h4.5"/>')};
/* 언어 고르기: 한국어 · English · 日本語 (고르면 앱을 다시 열어요) */
function langPick(){const I18=window.CTWI18N;if(!I18)return;const o0=document.getElementById('ctwLang');if(o0)o0.remove();
  const o=document.createElement('div');o.id='ctwLang';o.className='ctw-lang';o.setAttribute('data-noi18n','');
  o.innerHTML='<div class="lc" role="dialog" aria-label="Language"><b>언어 · Language · 言語</b>'+Object.entries(I18.langs).map(([k,n])=>'<button type="button" data-l="'+k+'" class="'+(I18.lang===k?'on':'')+'">'+n+(I18.lang===k?' ✓':'')+'</button>').join('')+'<button type="button" class="x">✕</button></div>';
  document.body.appendChild(o);o.addEventListener('click',e=>{if(e.target===o||e.target.closest('.x')){o.remove();return}const b=e.target.closest('[data-l]');if(!b)return;if(b.dataset.l===I18.lang){o.remove();return}I18.set(b.dataset.l)})}
function run(label){if(label==='저장 공간'){if(window.CTWSpace)window.CTWSpace.show();return}if(label==='의견 보내기'){if(window.CTWFeedback)window.CTWFeedback.show();else if(window.CTWErr)window.CTWErr.show();return}if(label==='오류 기록'){if(window.CTWErr)window.CTWErr.show();return}if(label==='잠금'){if(window.CTWLock)window.CTWLock.settings();return}if(label==='기능·꾸미기'){if(window.CTWRoom)window.CTWRoom.open('fn');return}if(label==='사용 안내'){if(window.CTWOnb)window.CTWOnb.tour();return}if(label==='물건 설명서'){if(window.CTWGuideOpen)window.CTWGuideOpen();return}if(label==='언어'){langPick();return}const u=orig();if(!u)return;const b=[...u.querySelectorAll('button')].find(x=>x.textContent.trim()===label);if(b)b.click()}
const fab=document.createElement('button');
fab.type='button';fab.id='ctwRoomFab';fab.className='ctw-rfab';fab.setAttribute('aria-label','기능·꾸미기 · 기록 검색 · 전체 백업 · 사용 안내');fab.setAttribute('aria-expanded','false');fab.innerHTML=I.more;
const pop=document.createElement('div');
pop.className='ctw-rpop';pop.hidden=true;pop.setAttribute('role','menu');
pop.innerHTML='<button type="button" role="menuitem" data-a="기능·꾸미기">'+I.deco+'<span>기능·꾸미기</span></button><button type="button" role="menuitem" data-a="기록 검색">'+I.search+'<span>기록 검색</span></button><button type="button" role="menuitem" data-a="전체 백업">'+I.backup+'<span>전체 백업</span></button><button type="button" role="menuitem" data-a="잠금">'+I.lock+'<span>잠금</span></button><button type="button" role="menuitem" data-a="저장 공간">'+I.disk+'<span>저장 공간</span></button><button type="button" role="menuitem" data-a="의견 보내기">'+I.talk+'<span>의견 보내기</span></button><button type="button" role="menuitem" data-a="사용 안내">'+I.help+'<span>사용 안내</span></button><button type="button" role="menuitem" data-a="물건 설명서">'+I.guide+'<span>물건 설명서</span></button><button type="button" role="menuitem" data-a="언어">'+I.lang+'<span data-noi18n>언어 · Language</span></button>';
/* 방 안에 넣으면 방의 '누른 자리 물건 찾기'가 먼저 가로채서, 방 바깥(화면 위)에 띄우고 방 오른쪽 아래에 맞춰 둬요 */
document.body.appendChild(fab);document.body.appendChild(pop);
function place(){
  const sub=document.getElementById('sub');
  const r=room.getBoundingClientRect(),vh=window.innerHeight,vw=document.documentElement.clientWidth;
  const show=room.offsetParent!==null&&r.width>0&&r.bottom>60&&r.top<vh-60&&(!sub||sub.hidden)&&!room.classList.contains('fedit')&&!document.getElementById('fuBar')&&!document.getElementById('rgO');
  fab.hidden=!show;if(!show){close();return}
  const fe=document.getElementById('ctwFloor'),rb=fe&&fe.style.display==='block'?fe.getBoundingClientRect().bottom:r.bottom;
  const right=Math.max(10,vw-r.right+12),bottom=Math.max(12,vh-rb+12);
  fab.style.right=right+'px';fab.style.bottom=bottom+'px';
  pop.style.right=right+'px';pop.style.bottom=(bottom+52)+'px';
}
let raf=0;const later=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;place()})};
window.addEventListener('scroll',later,{passive:true,capture:true});window.addEventListener('resize',later);
if(window.visualViewport)window.visualViewport.addEventListener('resize',later);
setInterval(place,700);setTimeout(place,300);
function close(){pop.hidden=true;fab.setAttribute('aria-expanded','false')}
/* 방은 꾹 누르기·끌기 같은 손가락 동작을 쓰고 있어서, 이 버튼에 닿은 손가락은 방으로 넘기지 않아요 */
['pointerdown','touchstart','mousedown'].forEach(t=>{fab.addEventListener(t,e=>e.stopPropagation(),{passive:true});pop.addEventListener(t,e=>e.stopPropagation(),{passive:true})});
let lastUp=0;
function toggle(){pop.hidden=!pop.hidden;fab.setAttribute('aria-expanded',String(!pop.hidden))}
function pick(b){close();run(b.dataset.a)}
fab.addEventListener('pointerup',e=>{e.stopPropagation();lastUp=Date.now();toggle()});
fab.addEventListener('click',e=>{e.stopPropagation();if(Date.now()-lastUp<600)return;toggle()});
/* 폰에서는 손을 뗀 뒤(pointerup)에 click이 한 번 더 와요. 그 사이 새 창(오류 기록·물건 설명서 등)이 떠 있으면
   그 click이 창 바깥 배경에 닿아 창이 바로 닫혀 버려요(2026-12-14 지희가 찾음). 그래서 메뉴로 연 뒤 잠깐 오는 click 하나는 삼켜요 */
function eatClick(){let tm=0;const h=e=>{e.stopPropagation();e.preventDefault();done()},done=()=>{document.removeEventListener('click',h,true);clearTimeout(tm)};document.addEventListener('click',h,true);tm=setTimeout(done,700)}
pop.addEventListener('pointerup',e=>{e.stopPropagation();const b=e.target.closest('[data-a]');if(!b)return;lastUp=Date.now();eatClick();pick(b)});
pop.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('[data-a]');if(!b||Date.now()-lastUp<600)return;pick(b)});
document.addEventListener('pointerdown',e=>{if(!pop.hidden&&!pop.contains(e.target)&&e.target!==fab&&!fab.contains(e.target))close()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pop.hidden){close();fab.focus()}});
/* 방 그림이 화면보다 짧은 폰: 아래 빈칸에 방 바닥을 이어 깔아요.
   스킨 그림 맨 아래 바닥 띠를 잘라 위아래로 뒤집어 이어 붙이고(이음매 없음), 맨 끝 테두리는 그대로 다시 붙여요. 그림·가구 자리는 건드리지 않아요. */
const fl=document.createElement('div');fl.id='ctwFloor';fl.setAttribute('aria-hidden','true');fl.innerHTML='<i></i>';
const seam=document.createElement('b');seam.id='ctwFloorSeam';seam.setAttribute('aria-hidden','true');
let flSrc='',flOk=false;
const FLT=[['room2/bg.jpg','room2/floor-tile.jpg?v=1','room2/floor-seam.png?v=1',20/898]];/* [배경 그림, 이어 까는 띠, 맨 아래 덮개, 덮개 높이÷너비] */
function flBuild(){
  /* 넓은 방이면 넓은 그림 바닥 띠로 만들어요: 좁은 그림을 옆으로 되풀이하면 이어진 자리에 세로 줄이 보였어요(2026-12-17 지희) */
  const rw=document.getElementById('rwide'),wd=document.documentElement.classList.contains('ctw-wide')&&rw&&rw.complete&&rw.naturalWidth>0;
  const im=wd?rw:document.getElementById('rimg');if(!im||!im.complete||!im.naturalWidth)return;
  const src=(wd?'w:':'')+(im.currentSrc||im.src);if(src===flSrc)return;flSrc=src;flOk=false;document.documentElement.classList.toggle('ctw-fl-wide',!!wd);
  /* 바닥이 아래로 갈수록 커지는 무늬(유럽 공주 방 헤링본)는 뒤집어 붙이면 무늬가 어긋나요(2026-12-18 지희 "바닥무늬 안맞아").
     스킨에 flx:[무늬가 모이는 높이(그림 높이의 비율), 한 줄마다 커지는 비율]이 있으면, 그 비율대로 바닥을 늘여 가며 아래로 이어 그려요. */
  const FX=window.CTWRoom&&CTWRoom.XK&&CTWRoom.XK.flx;document.documentElement.classList.toggle('ctw-fl-x',!!FX);
  /* 미리 만들어 둔 바닥 띠가 있는 배경(흑백 방 기본 그림, 2026-12-19 지희 "무늬만 고르게"): 맨 아래 띠를 뒤집어 붙이면 널빤지 줄과 이음매가 어긋나고 희끗한 띠가 생겨서,
     널빤지 네 줄을 위아래가 이어지게 편 띠(floor-tile.jpg)를 그대로 되풀이하고, 그림 맨 아래 반쪽 줄은 덮개(floor-seam.png)로 가려요. tools/bw-floor-gen.py 가 만들어요 */
  const PT=!wd&&!FX&&FLT.find(t=>src.indexOf(t[0])>=0);
  if(PT){document.documentElement.classList.add('ctw-fl-x');const ab=u=>new URL(u,document.baseURI).href;/* 꾸밈 파일(css) 기준이 아니라 앱 주소 기준으로 */document.documentElement.style.setProperty('--fl-tile','url("'+ab(PT[1])+'")');document.documentElement.style.setProperty('--fl-seam','url("'+ab(PT[2])+'")');document.documentElement.style.setProperty('--fl-ar',String(PT[3]));flOk=true;return}
  if(FX){try{
    const W=im.naturalWidth,H=im.naturalHeight,yv=H*FX[0],r=FX[1],EH=Math.round(H*.36),B=Math.round(H*.05);
    const f=y=>yv+(y-yv)/r,lo=f(H),cl=y=>Math.max(0,Math.min(H-2,y)),sm=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
    /* 널빤지 줄이 한 점으로 모이는 바닥(고양이카페)은 가로도 같은 비율로: flx 셋째(좁은 그림)·넷째(넓은 그림) 값 = 줄이 모이는 가로 자리(그림 너비의 비율). 없으면 세로만 */
    const xf=FX[wd&&FX[3]!=null?3:2],xv=xf!=null?W*xf:null;
    const row=(g,sy,k,y)=>{if(xv==null){g.drawImage(im,0,cl(sy),W,1,0,y,W,1);return}const s=Math.pow(r,k);g.drawImage(im,xv*(1-1/s),cl(sy),W/s,1,0,y,W,1)};
    /* 줄마다 나무 색이 달라서 그냥 이으면 가로 띠가 보여요: 한 줄 위(같은 무늬 자리)의 색으로 천천히 넘어가게 두 겹으로 그려요 */
    const t=document.createElement('canvas');t.width=W;t.height=EH;const x=t.getContext('2d');
    for(let y=0;y<EH;y++){let sy=H+y,k=0;while(sy>=H-1){sy=f(sy);k++}x.globalAlpha=1;row(x,sy,k,y);
      const w=sm(((sy-lo)/(H-lo)-.35)/.65);if(w>0){x.globalAlpha=w;row(x,f(sy),k+1,y)}}
    /* 그림 맨 아래 띠도 같은 방법으로 덮어서, 그림 끝과 이어 그린 바닥의 색이 맞게 */
    const e=document.createElement('canvas');e.width=W;e.height=B;const g=e.getContext('2d');
    for(let y=0;y<B;y++){const sy=H-B+y;g.globalAlpha=1;row(g,sy,0,y);const w=sm((y+1)/B);g.globalAlpha=w;row(g,f(sy),1,y)}
    document.documentElement.style.setProperty('--fl-tile','url("'+t.toDataURL('image/jpeg',.88)+'")');
    document.documentElement.style.setProperty('--fl-seam','url("'+e.toDataURL('image/jpeg',.9)+'")');
    document.documentElement.style.setProperty('--fl-ar',String(B/W));flOk=true}catch(err){flOk=false}return}
  try{
    const W=im.naturalWidth,H=im.naturalHeight,eh=Math.round(H*.012),sy=Math.round(H*.925),sh=Math.round(H*.985)-sy;
    const t=document.createElement('canvas');t.width=W;t.height=sh*2;const x=t.getContext('2d');
    x.drawImage(im,0,sy,W,sh,0,0,W,sh);x.save();x.translate(0,sh*2);x.scale(1,-1);x.drawImage(im,0,sy,W,sh,0,0,W,sh);x.restore();
    const e=document.createElement('canvas');e.width=W;e.height=eh;e.getContext('2d').drawImage(im,0,H-eh,W,eh,0,0,W,eh);
    document.documentElement.style.setProperty('--fl-tile','url("'+t.toDataURL('image/jpeg',.85)+'")');
    document.documentElement.style.setProperty('--fl-edge','url("'+e.toDataURL('image/png')+'")');
    document.documentElement.style.setProperty('--fl-ar',String(eh/W));
    flOk=true;
  }catch(err){flOk=false}
}
function flPlace(){
  const r=document.getElementById('room');if(!r)return;
  if(fl.previousElementSibling!==r)r.after(fl);
  const ri=document.getElementById('rimg');if(ri&&seam.previousElementSibling!==ri)ri.after(seam);
  flBuild();
  const shown=flOk&&r.offsetParent!==null;
  let h=0;if(shown){const top=r.getBoundingClientRect().bottom+window.scrollY;h=Math.floor(window.innerHeight-top)}
  if(h<4){fl.style.display='none';document.documentElement.classList.remove('ctw-floor-on');return}
  fl.style.display='block';fl.style.height=h+'px';document.documentElement.classList.add('ctw-floor-on');
}
const im0=document.getElementById('rimg');
if(im0){im0.addEventListener('load',()=>{flSrc='';flPlace()});new MutationObserver(()=>{flSrc='';setTimeout(flPlace,50)}).observe(im0,{attributes:true,attributeFilter:['src']})}
{const rw0=document.getElementById('rwide');if(rw0)rw0.addEventListener('load',()=>{flSrc='';flPlace()})}new MutationObserver(()=>setTimeout(flPlace,60)).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
window.addEventListener('resize',()=>setTimeout(flPlace,60));setInterval(flPlace,1500);setTimeout(flPlace,200);
/* 방 사용 설명서에도 */
new MutationObserver(()=>{
  const o=document.getElementById('rgO');if(!o||o.querySelector('.ctw-rg-tools'))return;
  const wc=o.querySelector('.wc'),s=wc&&wc.querySelector('.s');if(!wc)return;
  const row=document.createElement('div');row.className='ctw-rg-tools';
  row.innerHTML='<button type="button" data-a="기록 검색">'+I.search+'<span>기록 검색</span></button><button type="button" data-a="전체 백업">'+I.backup+'<span>전체 백업</span></button>';
  row.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;e.stopPropagation();o.remove();run(b.dataset.a)});
  (s||wc.querySelector('h3')).after(row);
}).observe(document.body,{childList:true});
})();
