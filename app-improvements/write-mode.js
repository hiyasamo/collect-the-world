/* TODAY·Weekly 쓰기 모드 / 꾸미기 모드, Calendar 꾸미기 정리
   - 쓰기 모드: 키보드 위 버튼 한 줄, 스티커는 눌리지 않아 글자 자리에 바로 커서가 감, 쓰는 줄이 늘 보이게 따라감
   - 꾸미기 모드: 키보드가 올라오지 않음, 글은 잠깐 잠기고 스티커만 움직임
   - 스티커 층을 글 종이(원래 속지의 같은 자리)에 맞춰 위쪽 칸이 접히거나 펼쳐져도 스티커가 글과 함께 움직임
   기록 형식은 바꾸지 않아요(TODAY 새 스티커의 y 값만 같은 기준으로 맞춰 저장). */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const sub=$('sub');if(!sub)return;
const body=sub.querySelector('.sbody');
const make=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e};
const btn=(cls,html,label,fn)=>{const b=make('button',cls,html);b.type='button';b.setAttribute('aria-label',label);b.addEventListener('mousedown',e=>e.preventDefault());b.onclick=fn;return b};
const I={ok:'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',photo:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="9" cy="11" r="2"/><path d="m4 18 5-5 4 4 3-3 4 4"/></svg>',
 deco:'<svg viewBox="0 0 24 24"><path d="M12 3l1.8 4.6L18.5 9l-4.7 1.6L12 15l-1.8-4.4L5.5 9l4.7-1.4Z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z"/></svg>',
 cal:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4"/></svg>',
 kb:'<svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="11" rx="2"/><path d="M6 8h1m3 0h1m3 0h1m3 0h1M7 11h10M9 19l3 2 3-2"/></svg>',
 add:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
 pen:'<svg viewBox="0 0 24 24"><path d="M4 20l1-5L16 4l4 4L9 19Z"/><path d="M14 6l4 4"/></svg>',
 hl:'<svg viewBox="0 0 24 24"><path d="M8 15l-1 3 3-1 9-9-2-2Z"/><path d="M4 21h16"/></svg>'};
const lab=(icon,text)=>'<span class="wm-ic">'+icon+'</span><span>'+text+'</span>';
const blurAll=()=>{document.activeElement?.blur?.()};

/* 키보드 높이: 크게 바뀔 때만 반영해 화면이 들썩이지 않게
   (안드로이드는 viewport의 interactive-widget=resizes-content 덕분에 화면 자체가 키보드 위로 줄어서 보통 0이에요) */
let kb=0;const kbHooks=[];
function readKb(){const v=window.visualViewport;const k=v?Math.max(0,Math.round(innerHeight-v.height-v.offsetTop)):0;if(Math.abs(k-kb)>40||(k===0&&kb!==0)){kb=k;document.documentElement.style.setProperty('--wm-kb',kb+'px');kbHooks.forEach(f=>f())}}
window.visualViewport?.addEventListener('resize',readKb);window.visualViewport?.addEventListener('scroll',readKb);window.addEventListener('resize',readKb);readKb();

const sheets=[];
let pinch=null;

function setup(cfg){
  const tw=$(cfg.sheet),sv=$(cfg.view);if(!tw||!sv)return null;
  const ol=tw.querySelector('.dol');
  const orig=label=>[...tw.querySelectorAll('.dti')].find(b=>b.getAttribute('aria-label')===label);
  const isPub=()=>tw.classList.contains('pub');
  const editors=()=>cfg.editors(tw);
  const focusedEditor=()=>editors().includes(document.activeElement);
  tw.classList.add('wm');
  const S={cfg,tw,mode:'write'};

  /* 위쪽 줄 */
  const nav=tw.querySelector('.ctw-nav');
  const mid=make('div','wm-mid');const title=make('strong','wm-title',cfg.title);const status=make('span','wm-status','');status.setAttribute('role','status');mid.append(title,status);
  const finish=()=>{if(S.mode==='deco')setMode('write');(isPub()?$(cfg.edId):$(cfg.pubId))?.click();sync()};
  const doneBtn=btn('wm-done','완료','기록 마치기',finish);
  /* doneBottom(2026-12-18 지희, 오늘의 기록만): 「완료」는 아래 도구줄 오른쪽 끝에. 위쪽 자리는 제목이 가운데 오게 비워 둬요 */
  if(cfg.doneBottom)doneBtn.classList.add('wm-done-off'),doneBtn.tabIndex=-1,doneBtn.setAttribute('aria-hidden','true');
  if(nav){nav.insertBefore(mid,nav.querySelector('.ctw-nav-brand'));nav.append(doneBtn)}
  const setStatus=t=>{if(status.textContent!==t)status.textContent=t};
  window.addEventListener('ctw:save',e=>{if(!active())return;const d=e.detail||{};setStatus(d.ok===false?'저장하지 못했어요':'저장됨 · '+new Date(d.at||Date.now()).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'}))});

  /* 기분·활동 한 줄 (TODAY) */
  const quick=cfg.quick?tw.querySelector('.ctw-quick-record'):null;let chip=null;
  const entry=()=>((typeof R!=="undefined"&&R)&&R.dpg&&R.dpg.t&&R.dpg.t[tw.dataset.recordDate])||{};
  if(quick){chip=btn('wm-chip','','오늘의 기분과 활동 펼치기',()=>{quick.classList.toggle('wm-open');syncChip();anchor()});quick.prepend(chip);
    new MutationObserver(()=>syncChip()).observe(quick,{subtree:true,attributes:true,attributeFilter:['aria-pressed']})}
  function syncChip(){if(!chip)return;const e=entry(),D=window.CTWDaily;const sum=D?D.summary(e):'';const face=D&&e.mood?D.face(e.mood):'';
    chip.innerHTML='<span class="wm-chip-face">'+face+'</span><span class="wm-chip-text">'+(sum?sum.replace(/[<&>]/g,''):'오늘의 기분과 활동')+'</span><span class="wm-chip-more">'+(quick.classList.contains('wm-open')?'접기 ︿':(sum?'바꾸기 ›':'고르기 ›'))+'</span>'}

  /* 아래 버튼 줄 */
  const bar=make('div','wm-bar');bar.hidden=true;document.body.appendChild(bar);
  const rowW=make('div','wm-row'),rowD=make('div','wm-row'),rowP=make('div','wm-row');
  const bKb=btn('wm-b',lab(I.kb,'내리기'),'키보드 내리기',blurAll);
  let bCal=null;
  if(cfg.photo)rowW.append(btn('wm-b',lab(I.photo,'사진'),'사진 붙이기',()=>{setMode('deco',true);orig(cfg.photo)?.click()}));
  rowW.append(btn('wm-b',lab(I.deco,'꾸미기'),'스티커로 꾸미기',()=>setMode('deco')));
  if(cfg.date){bCal=btn('wm-b',lab(I.cal,'날짜'),'다른 날짜 고르기',()=>orig(cfg.date)?.click());rowW.append(bCal)}
  if(cfg.doneBottom)rowW.append(btn('wm-b wm-primary wm-done-b',lab(I.ok,'완료'),'기록 마치기',()=>{blurAll();finish()}));
  rowW.append(bKb);
  rowD.append(btn('wm-b',lab(I.add,'스티커'),'스티커 고르기',()=>{window.CTWWeekPen?.off();openTray()}));
  if(cfg.photo)rowD.append(btn('wm-b',lab(I.photo,'사진'),'사진 붙이기',()=>orig(cfg.photo)?.click()));
  /* 형광펜(week-pen.js, 2026-12-18): 오늘의 기록·나의 일주일. 달력은 week-pen.js가 아래 줄에 직접 끼워요 */
  if(cfg.pen)rowD.append(btn('wm-b wm-pen',lab(I.hl,'형광펜'),'형광펜으로 긋기',()=>window.CTWWeekPen?.toggle()));
  rowD.append(btn('wm-b wm-primary','꾸미기 끝','꾸미기 끝내고 글쓰기로',()=>setMode('write')));
  rowP.append(btn('wm-b wm-primary',lab(I.pen,'다시 수정하기'),'다시 수정하기',()=>{$(cfg.edId)?.click();sync()}));
  bar.append(rowW,rowD,rowP);
  S.bar=bar;

  const active=()=>!sub.hidden&&!sv.hidden;
  const trayEl=()=>document.querySelector('.ctw-panel-slot[data-sheet="'+cfg.sheet+'"] .dtray')||tw.querySelector('.dtray');
  function openTray(){const t=trayEl();if(t&&t.hidden)orig('스티커')?.click()}
  function closePanels(){tw.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}
  function setEditable(on){editors().forEach(el=>{if(el.tagName==='INPUT'||el.tagName==='TEXTAREA')el.readOnly=!on;else el.contentEditable=on?'true':'false'})}
  function setMode(m,noTray){
    if(m==='deco'&&isPub()){window.toast?.('다시 수정을 누르면 꾸밀 수 있어요');return}
    S.mode=m;
    if(m==='deco'){blurAll();setEditable(false);if(!noTray)setTimeout(openTray,0)}
    else{if(cfg.pen)window.CTWWeekPen?.off();closePanels();if(!isPub())setEditable(true);window.dpFlush?.()}
    sync()}
  S.setMode=setMode;
  function sync(){
    const on=active();
    if(on){
      document.body.classList.toggle('wm-on',true);
      document.body.classList.toggle('wm-deco',S.mode==='deco');
      document.body.classList.toggle('wm-write',S.mode!=='deco');
      document.body.classList.toggle('wm-typing',S.mode!=='deco'&&focusedEditor());
    }
    bar.hidden=!on;
    const pub=isPub();
    rowW.hidden=!(S.mode==='write'&&!pub);rowD.hidden=S.mode!=='deco';rowP.hidden=!(S.mode==='write'&&pub);
    bKb.hidden=!focusedEditor();if(bCal)bCal.hidden=!bKb.hidden;
    doneBtn.textContent=pub?'다시 수정':'완료';doneBtn.classList.toggle('wm-done-pub',pub);
    if(on&&!status.textContent)setStatus(pub?'기록을 마쳤어요':'쓰면 바로 저장돼요');
    syncChip();anchor()}
  S.sync=sync;S.active=active;

  /* 화면 열림·날짜 바뀜 */
  let lastKey=null;const keyOf=()=>tw.dataset[cfg.keyAttr];
  function onShow(){
    if(!active()){if(S.mode==='deco'){S.mode='write';if(!isPub())setEditable(true)}bar.hidden=true;syncBody();return}
    if(keyOf()!==lastKey){lastKey=keyOf();S.mode='write';if(!isPub())setEditable(true);if(quick)quick.classList.remove('wm-open');status.textContent='';sync();if(cfg.showEnd)setTimeout(showEnd,250)}
    else sync()}
  new MutationObserver(onShow).observe(sv,{attributes:true,attributeFilter:['hidden']});
  new MutationObserver(onShow).observe(sub,{attributes:true,attributeFilter:['hidden']});
  new MutationObserver(()=>{lastKey=null;onShow()}).observe(tw,{attributes:true,attributeFilter:['data-'+cfg.keyAttr.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())]});
  new MutationObserver(()=>{if(active())sync()}).observe(tw,{attributes:true,attributeFilter:['class']});

  /* 스티커 층을 글 종이에 맞추기 */
  let olTop=null,olH=null;
  function anchor(){if(!ol||!tw.clientWidth||!cfg.anchor)return;const a=cfg.anchor(tw);if(!a)return;
    if(olTop===null||Math.abs(a.top-olTop)>.5||(a.height!=null&&Math.abs(a.height-(olH||0))>.5)){olTop=a.top;olH=a.height;tw.style.setProperty('--wm-ol-top',a.top+'px');if(a.height!=null)tw.style.setProperty('--wm-ol-h',a.height+'px')}}
  S.anchor=anchor;S.olTopPx=()=>olTop||0;
  if(window.ResizeObserver&&cfg.anchor){const ro=new ResizeObserver(()=>anchor());ro.observe(tw);quick&&ro.observe(quick);cfg.anchorTargets?.(tw).forEach(x=>x&&ro.observe(x))}

  /* 쓰는 줄이 늘 보이게 */
  function limits(){const b=bar.hidden?innerHeight:bar.getBoundingClientRect().top;const n=nav?nav.getBoundingClientRect().bottom:0;return{top:Math.max(0,n)+8,bottom:b-14}}
  S.limits=limits;
  /* 커서 위치: 빈 줄·줄 바뀜 자리에서는 브라우저가 커서 자리를 못 줄 때가 있어
     문단 전체 크기를 커서로 잘못 읽으면 화면이 확 내려갔다 돌아와요. 한 글자 범위로 다시 재고, 그래도 이상하면 움직이지 않아요. */
  const lineH=el=>parseFloat(getComputedStyle(el).lineHeight)||30;
  function caretRect(lh){const s=getSelection();if(!s||!s.rangeCount)return null;const r=s.getRangeAt(0);
    const ok=rc=>rc&&(rc.height||rc.width)&&rc.height<=lh*1.6;
    let rc=r.getClientRects()[0];if(ok(rc))return rc;
    if(r.collapsed){const n=r.startContainer,o=r.startOffset;
      if(n.nodeType===3&&n.length){const x=document.createRange();if(o>0){x.setStart(n,o-1);x.setEnd(n,o);const a=x.getClientRects();rc=a[a.length-1]}else{x.setStart(n,0);x.setEnd(n,1);rc=x.getClientRects()[0]}if(ok(rc))return rc}
      else if(n.nodeType===1){const c=n.childNodes[o]||n.childNodes[o-1];if(c&&c.nodeType===1){rc=c.getBoundingClientRect();if(ok(rc))return rc}}}
    rc=r.getBoundingClientRect();return ok(rc)?rc:null}
  let fr=0,composing=false;
  function keepCaret(){cancelAnimationFrame(fr);fr=requestAnimationFrame(()=>{if(!active()||S.mode==='deco'||!focusedEditor()||!body)return;const el=document.activeElement;const lh=lineH(el);
    const rc=(el.tagName==='INPUT'||el.tagName==='TEXTAREA')?el.getBoundingClientRect():caretRect(lh);if(!rc)return;const L=limits();
    // 아래로 갈 때는 한 줄 여유를 더 두고 한 번에 움직여서, 글자마다 화면이 들썩이지 않게
    if(rc.bottom>L.bottom)body.scrollTop+=Math.ceil(rc.bottom-L.bottom+lh);else if(rc.top<L.top)body.scrollTop-=Math.ceil(L.top-rc.top+6)})}
  kbHooks.push(keepCaret);
  tw.addEventListener('compositionstart',()=>{composing=true});
  tw.addEventListener('compositionend',()=>{composing=false;keepCaret()});
  tw.addEventListener('input',keepCaret);
  // 한글 조합 중에는 커서 이동 신호가 아주 잦아서, 조합 중엔 글자가 들어올 때(input)만 따라가요
  document.addEventListener('selectionchange',()=>{if(!composing&&focusedEditor())keepCaret()});
  tw.addEventListener('focusin',()=>{sync();setTimeout(keepCaret,120);setTimeout(keepCaret,450)});
  tw.addEventListener('focusout',()=>setTimeout(()=>{if(active())sync()},0));
  function showEnd(){const tx=editors()[0];if(!active()||!body||!tx||!(tx.textContent||'').trim())return;const r=document.createRange();r.selectNodeContents(tx);r.collapse(false);let rc=r.getClientRects()[0];if(!rc)rc=(tx.lastElementChild||tx).getBoundingClientRect();
    const L=limits();if(rc.bottom>L.bottom-40)body.scrollTop+=rc.bottom-(L.bottom-40)}

  /* 고른 스티커가 아래 조절창에 가려지지 않게 */
  let sf=0;
  function selVisible(){cancelAnimationFrame(sf);sf=requestAnimationFrame(()=>{if(S.mode!=='deco'||!body)return;const el=tw.querySelector('.dol .dob.sel');if(!el)return;const r=el.getBoundingClientRect();
    const layer=document.querySelector('.ctw-sticker-controls');const lt=layer&&!layer.hidden&&layer.offsetHeight?layer.getBoundingClientRect().top:bar.getBoundingClientRect().top;
    const topLim=(nav?nav.getBoundingClientRect().bottom:0)+8,botLim=lt-16;
    if(r.bottom>botLim)body.scrollTop+=Math.ceil(r.bottom-botLim);else if(r.top<topLim)body.scrollTop-=Math.ceil(topLim-r.top)})}
  if(ol)new MutationObserver(()=>setTimeout(selVisible,60)).observe(ol,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});

  sheets.push(S);
  return S;
}
function syncBody(){const s=sheets.find(x=>x.active());if(!s){document.body.classList.remove('wm-on','wm-deco','wm-write','wm-typing')}}

/* ---------- TODAY ---------- */
const T=setup({sheet:'dtw',view:'svDT',title:'오늘의 기록',doneBottom:true,pen:true,keyAttr:'recordDate',pubId:'dtPub',edId:'dtEd',photo:'사진 붙이기',date:'날짜 이동',quick:true,showEnd:true,
  editors:tw=>[$('dtx'),$('dtl')].filter(Boolean),
  // 원래 속지에서 글이 시작하던 높이(355/899 cqw)를 글 칸 위쪽에 맞춰요.
  anchor:tw=>{const tx=$('dtx');return tx?{top:tx.offsetTop-355/899*tw.clientWidth}:null},
  anchorTargets:tw=>[$('dtx')]});
// TODAY에 새로 붙인 스티커·사진은 "보이는 화면 가운데"에 오도록 같은 기준으로 맞춰요.
if(T){const tw=T.tw,ol=tw.querySelector('.dol');
  const entry=()=>((typeof R!=="undefined"&&R)&&R.dpg&&R.dpg.t&&R.dpg.t[tw.dataset.recordDate])||{};
  let before={k:null,n:0};const mark=()=>{before={k:tw.dataset.recordDate,n:(entry().ob||[]).length}};
  document.addEventListener('pointerdown',e=>{if(e.target.closest('.ctw-panel-slot[data-sheet="dtw"] .dtray .grid button, #dtw .dtray .grid button'))mark()},true);
  tw.querySelector('input[type=file]')?.addEventListener('click',mark,true);
  if(ol)new MutationObserver(()=>{const k=tw.dataset.recordDate,e=entry(),n=(e.ob||[]).length;
    if(before.k===k&&n===before.n+1&&T.active()){const o=e.ob[n-1];before={k,n};if(o&&!o.wm){o.y=Math.max(4,o.y-T.olTopPx()/tw.clientWidth*100);o.wm=1;const el=ol.children[n-1];if(el)el.style.top=o.y+'cqw';try{saveR()}catch(x){}}}
  }).observe(ol,{childList:true});
}

/* ---------- Weekly ---------- */
// 원래 주간 속지에서 월~일 칸은 268~1623(전체 1750) 자리였어요. 지금 칸 위치에 그 비율로 맞춰요.
setup({sheet:'dww',view:'svDW',title:'나의 일주일',keyAttr:'weekStart',pubId:'dwPub',edId:'dwEd',pen:true,
  editors:tw=>[...tw.querySelectorAll('.wrt')],
  anchor:tw=>{const rows=tw.querySelector('.ctw-week-rows');if(!rows||!rows.offsetHeight)return null;const h=rows.offsetHeight*1750/1355;return{top:rows.offsetTop-268/1750*h,height:h}},
  anchorTargets:tw=>[tw.querySelector('.ctw-week-rows')]});

/* ---------- Calendar: 꾸미기 중에는 보기 탭·요약을 숨기고, 스티커 층을 날짜 칸에 맞추기 ---------- */
(()=>{const kw=$('dkw');if(!kw)return;kw.classList.add('wm-cal');
  const grid=kw.querySelector('.ctw-calendar-grid');
  function anchor(){if(!grid||!grid.offsetHeight)return;
    // 원래 달력 속지: 날짜 칸 x 35~863(899), y 591~1669(1750)
    const W=grid.offsetWidth*899/828,H=grid.offsetHeight*1750/1078;
    kw.style.setProperty('--wm-kol-left',(grid.offsetLeft-35/899*W)+'px');kw.style.setProperty('--wm-kol-top',(grid.offsetTop-591/1750*H)+'px');
    kw.style.setProperty('--wm-kol-w',W+'px');kw.style.setProperty('--wm-kol-h',H+'px')}
  if(window.ResizeObserver&&grid){const ro=new ResizeObserver(anchor);ro.observe(grid);ro.observe(kw)}anchor();
  new MutationObserver(()=>document.body.classList.toggle('wm-kedit',kw.classList.contains('kedit'))).observe(kw,{attributes:true,attributeFilter:['class']});
  const sv=$('svDK');new MutationObserver(()=>{if(sv.hidden)document.body.classList.remove('wm-kedit');else{anchor();document.body.classList.toggle('wm-kedit',kw.classList.contains('kedit'))}}).observe(sv,{attributes:true,attributeFilter:['hidden']});
})();

/* ---------- 꾸미기 모드: 두 손가락으로 크기·각도 ---------- */
function activeSheet(){return sheets.find(s=>s.active())}
function selRanges(){const s=activeSheet();const id=s?s.cfg.sheet:($('svDK')&&!$('svDK').hidden?'dkw':null);if(!id)return null;
  const p=document.querySelector('.ctw-panel-slot[data-sheet="'+id+'"] .dsel')||$(id).querySelector('.dsel');if(!p)return null;const r=p.querySelectorAll('input[type=range]');return r.length>=2?{sz:r[0],ro:r[1],sheet:$(id)}:null}
document.addEventListener('touchstart',e=>{if(e.touches.length!==2)return;const s=activeSheet();const deco=s?s.mode==='deco':document.body.classList.contains('wm-kedit');if(!deco)return;
  const R2=selRanges();if(!R2||!R2.sheet.querySelector('.dol .dob.sel'))return;
  const[a,b]=e.touches;pinch={d0:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),a0:Math.atan2(b.clientY-a.clientY,b.clientX-a.clientX),s0:+R2.sz.value,r0:+R2.ro.value,sz:R2.sz,ro:R2.ro};R2.sz.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));e.preventDefault()},{passive:false,capture:true});
document.addEventListener('touchmove',e=>{if(!pinch||e.touches.length!==2)return;e.preventDefault();const[a,b]=e.touches;const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),ang=Math.atan2(b.clientY-a.clientY,b.clientX-a.clientX);
  const s=Math.max(+pinch.sz.min,Math.min(+pinch.sz.max,Math.round(pinch.s0*d/pinch.d0))),r=Math.max(+pinch.ro.min,Math.min(+pinch.ro.max,Math.round(pinch.r0+(ang-pinch.a0)*180/Math.PI)));
  if(+pinch.sz.value!==s){pinch.sz.value=s;pinch.sz.dispatchEvent(new Event('input',{bubbles:true}))}if(+pinch.ro.value!==r){pinch.ro.value=r;pinch.ro.dispatchEvent(new Event('input',{bubbles:true}))}},{passive:false,capture:true});
document.addEventListener('touchend',e=>{if(!pinch||e.touches.length>=2)return;pinch.sz.dispatchEvent(new Event('change',{bubbles:true}));pinch.sz.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));pinch=null},{capture:true});

window.CTWWrite={sheets};
sheets.forEach(s=>s.sync());syncBody();
})();
