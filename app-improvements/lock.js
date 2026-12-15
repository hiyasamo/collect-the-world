/* 잠금: 다이어리 · 메모 · 소설 · 시나리오 · Work · 건강 수첩 · 타임캡슐(time-capsule.js가 CTWLock.gate로 물어봐요)
   - 비밀번호 하나(4자리)로 고른 곳만 잠가요. 한 번 풀면 앱을 다시 열 때까지(또는 3분 넘게 다른 앱에 있다 돌아올 때까지) 다 열려요.
   - 처음 열 때 한 번씩 "비밀번호를 걸까요?" 물어봐요. 안 걸면 지금처럼 바로 열려요.
   - 화면 위 자물쇠: 여기 잠그기 / 지금 바로 잠그기 / 잠금 풀기 / 잠금 설정. ⋯ 메뉴 「잠금」에서도 설정해요.
   - 기록: R.lock = {h:비밀번호 지문, s:소금, hint, on:{곳:1}, ask:{곳:1}}. 비밀번호 자체는 저장하지 않고, 백업 파일에도 넣지 않아요.
   - 재미로 거는 잠금이에요: 기록 자체를 암호로 바꾸지는 않아요. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const T=(s,v)=>(window.T?window.T(s,v):s);
const save=()=>{try{saveR()}catch(e){}};
const SEC={diary:'다이어리',memo:'메모',novel:'소설',scen:'시나리오',work:'Work',health:'건강 수첩',capsule:'타임캡슐'};
const ORDER=['diary','memo','novel','scen','work','health','capsule'];
/* curSub는 앱 본문 스크립트의 let 변수라 window에 없어요 */
const CUR=()=>{try{return curSub}catch(e){return null}};
const DIARY=['dm','dk','dt','dw','dc','ds','diary'];
let nvM='nv';          // 소설 화면이 지금 어떤 모드로 열리는지 (nv 소설 / sc 시나리오 / fm 촬영 노트)
let open=false;        // 이번에 비밀번호를 풀었는지
let hiddenAt=0;
const L=()=>{if(!R.lock||typeof R.lock!=='object')R.lock={};const l=R.lock;if(!l.on||typeof l.on!=='object')l.on={};if(!l.ask||typeof l.ask!=='object')l.ask={};return l};
const hasPin=()=>!!(R.lock&&R.lock.h);
const secOf=(k,m)=>DIARY.indexOf(k)>=0?'diary':k==='memo'?'memo':k==='wk'?'work':k==='hl'?'health':k==='nv'?((m||nvM)==='sc'?'scen':(m||nvM)==='fm'?'work':'novel'):null;
const isLocked=sec=>!!(sec&&hasPin()&&L().on[sec]);
const anyLocked=()=>hasPin()&&ORDER.some(s=>L().on[s]);
const needPin=sec=>isLocked(sec)&&!open;

/* ---------- 비밀번호 지문 ---------- */
async function digest(pin,salt){const t=salt+':'+pin;
  try{if(crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return 's2:'+[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}}catch(e){}
  let h=2166136261>>>0;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return 'f1:'+h.toString(16)}
async function check(pin){const l=L();return !!l.h&&(await digest(pin,l.s||''))===l.h}
async function setPin(pin){const l=L();l.s=Math.random().toString(36).slice(2,10)+Date.now().toString(36);l.h=await digest(pin,l.s);save()}

/* ---------- 숫자판 ---------- */
const LK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor"/></svg>';
const UL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 6.6-1.6"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor"/></svg>';
function picOf(sec){try{const A=window.CTWRoom,p={diary:'hDiary',memo:'hNote',novel:'hNovel',scen:'hEssay',work:'hClass',health:'hHealth'}[sec];/* Work 그림: 고양이 액자 대신 필통 컵 (2026-12-15) */const f=A&&A.L&&A.L.find(q=>q.p===p||q.px===p);if(f){const s=f.src||(f.el&&f.el.querySelector('img')||{}).src;if(s)return s}}catch(e){}return ''}
let padEl=null;
function closePad(){if(padEl){padEl.remove();padEl=null}document.documentElement.classList.remove('ctw-lk-on')}
/* mode: 'enter'(풀기) | 'set'(새로 정하기) | 'old'(지금 비밀번호 확인 후 바꾸기) */
function pad(opt){closePad();
  const o=document.createElement('div');o.className='ctw-lkpad';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');padEl=o;document.documentElement.classList.add('ctw-lk-on');
  const pic=picOf(opt.sec);
  o.innerHTML='<div class="lp-in"><div class="lp-e">'+(opt.sec==='diary'?'DEAR DIARY':'LOCKED')+'</div><h2></h2><p class="lp-s"></p>'
    +(pic?'<img class="lp-pic" alt="" src="'+pic+'">':'<div class="lp-ic">'+LK+'</div>')
    +'<div class="lp-dots" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="lp-msg" role="status"></div>'
    +'<div class="lp-kp">'+[1,2,3,4,5,6,7,8,9].map(n=>'<button type="button" data-n="'+n+'">'+n+'</button>').join('')+'<button type="button" class="lp-x" data-c="1">'+T('닫기')+'</button><button type="button" data-n="0">0</button><button type="button" class="lp-x" data-b="1" aria-label="'+T('지우기')+'">⌫</button></div>'
    +(opt.mode==='enter'?'<button type="button" class="lp-fg">'+T('비밀번호를 잊었어요')+'</button>':'')+'</div>';
  document.body.appendChild(o);
  const h2=o.querySelector('h2'),sub=o.querySelector('.lp-s'),dots=[...o.querySelectorAll('.lp-dots i')],msg=o.querySelector('.lp-msg');
  let step=opt.mode==='set'?'new':opt.mode==='old'?'old':'enter',val='',first='',busy=false;
  const head=()=>{h2.textContent=opt.title||T(SEC[opt.sec]||'잠금');
    sub.textContent=T(step==='new'?'새 비밀번호 4자리를 정해 주세요':step==='again'?'한 번 더 눌러 주세요':step==='old'?'지금 비밀번호를 눌러 주세요':'비밀번호 4자리를 눌러 주세요')};
  const draw=()=>dots.forEach((d,i)=>d.classList.toggle('f',i<val.length));
  const bad=t=>{o.classList.remove('bad');void o.offsetWidth;o.classList.add('bad');msg.textContent=t;val='';setTimeout(()=>{o.classList.remove('bad');draw()},450)};
  head();draw();
  async function done(){busy=true;
    if(step==='enter'||step==='old'){if(await check(val)){open=true;if(step==='old'){step='new';val='';msg.textContent='';head();draw();busy=false;return}closePad();opt.ok&&opt.ok();return}
      bad(T('앗, 다시 눌러 볼까요?'));busy=false;return}
    if(step==='new'){first=val;val='';step='again';msg.textContent='';head();draw();busy=false;return}
    if(step==='again'){if(val!==first){step='new';first='';bad(T('두 번이 달라요. 처음부터 다시 정해 볼까요?'));head();busy=false;return}
      await setPin(val);open=true;closePad();askHint(()=>{opt.ok&&opt.ok()});return}}
  o.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||busy)return;e.stopPropagation();
    if(b.dataset.n!=null){if(val.length<4){val+=b.dataset.n;draw();msg.textContent='';if(val.length===4)setTimeout(done,120)}return}
    if(b.dataset.b){val=val.slice(0,-1);draw();return}
    if(b.dataset.c){closePad();opt.no&&opt.no();return}
    if(b.classList.contains('lp-fg')){forgot(msg,opt)}});
  o.addEventListener('keydown',e=>{if(/^[0-9]$/.test(e.key)){const b=o.querySelector('[data-n="'+e.key+'"]');if(b)b.click()}else if(e.key==='Backspace'){o.querySelector('[data-b]').click()}else if(e.key==='Escape'){o.querySelector('[data-c]').click()}});
  o.tabIndex=-1;setTimeout(()=>{try{o.focus({preventScroll:true})}catch(e){}},50);
}
function forgot(msg,opt){const l=L();
  if(l.hint&&!msg.dataset.hinted){msg.dataset.hinted='1';msg.classList.add('hint');msg.textContent=T('힌트: {h}',{h:l.hint});return}
  dialog(T('비밀번호가 생각나지 않나요?'),T('잠금을 처음 상태로 돌릴 수 있어요. 기록은 하나도 지워지지 않고, 비밀번호와 힌트만 지워져요.'),[[T('취소'),null],[T('잠금 끄기'),()=>{
    const k=L();delete k.h;delete k.s;delete k.hint;k.on={};save();open=true;closePad();try{toast(T('잠금을 껐어요. 기록은 그대로예요'))}catch(e){}opt.ok&&opt.ok()}]])}
function askHint(next){const l=L();
  dialog(T('잊었을 때 볼 힌트'),T('비밀번호가 생각나지 않을 때 보여줄 말이에요. 안 써도 돼요.'),[[T('건너뛰기'),()=>next()],[T('저장'),v=>{l.hint=(v||'').trim().slice(0,40);save();next()}]],{input:l.hint||'',ph:T('예: 우리 집 고양이 생일')})}

/* ---------- 작은 대화창 ---------- */
function dialog(title,text,btns,opt){opt=opt||{};const o=document.createElement('div');o.className='ctw-lkdlg';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.innerHTML='<div class="ld-in"><h3></h3><p></p>'+(opt.input!=null?'<input type="text" maxlength="40" data-noi18n>':'')+'<div class="ld-bt">'+btns.map((b,i)=>'<button type="button" data-i="'+i+'" class="'+(i===btns.length-1?'ok':'')+'"></button>').join('')+'</div></div>';
  o.querySelector('h3').textContent=title;o.querySelector('p').textContent=text;btns.forEach((b,i)=>{o.querySelector('[data-i="'+i+'"]').textContent=b[0]});
  const inp=o.querySelector('input');if(inp){inp.value=opt.input;inp.placeholder=opt.ph||''}
  document.body.appendChild(o);
  o.addEventListener('click',e=>{e.stopPropagation();if(e.target===o&&opt.soft){o.remove();return}const b=e.target.closest('button[data-i]');if(!b)return;o.remove();const f=btns[+b.dataset.i][1];if(f)f(inp?inp.value:undefined)});
  if(inp)setTimeout(()=>inp.focus(),60);return o}

/* ---------- 열기 전에 확인 ---------- */
function gate(sec,go,cancel){
  if(!sec){go();return}
  const l=L();
  if(needPin(sec)){pad({mode:'enter',sec,ok:go,no:cancel});return}
  if(!l.ask[sec]&&!isLocked(sec)){l.ask[sec]=1;save();
    dialog(T('🔒 {name}에 비밀번호를 걸까요?',{name:T(SEC[sec])}),T('걸면 앱을 다시 열 때마다 물어봐요. 안 걸면 지금처럼 바로 열려요.'),[[T('괜찮아요'),go],[T('걸게요'),()=>turnOn(sec,go)]]);return}
  go()}
function turnOn(sec,then){const l=L();const fin=()=>{l.on[sec]=1;l.ask[sec]=1;open=true;save();try{toast(T('{name} 잠금을 켰어요',{name:T(SEC[sec])}))}catch(e){}then&&then()};
  if(!hasPin())pad({mode:'set',sec,title:T('비밀번호 정하기'),ok:fin,no:then});else if(!open)pad({mode:'enter',sec,ok:fin,no:then});else fin()}

/* openSub · nvMode 가로채기 */
function hook(){
  if(typeof window.openSub!=='function'||window.openSub._lk)return false;
  const _o=window.openSub;const w=function(k){const args=arguments,self=this;const sec=secOf(k);const cur=CUR();
    if(!sec||(cur&&secOf(cur)===sec&&!$('sub').hidden))return _o.apply(self,args);
    gate(sec,()=>_o.apply(self,args))};
  w._lk=1;window.openSub=w;try{openSub=w}catch(e){}
  if(typeof window.nvMode==='function'&&!window.nvMode._lk){const _m=window.nvMode;const m=function(x){const mm=(x==='sc'||x==='fm')?x:'nv';
      const sub=$('sub'),inNv=sub&&!sub.hidden&&CUR()==='nv';
      if(inNv){const sec=secOf('nv',mm);if(sec!==secOf('nv',nvM)&&needPin(sec)){pad({mode:'enter',sec,ok:()=>{nvM=mm;_m.call(this,x);try{window.nvList&&window.nvList()}catch(e){}}});return}}
      nvM=mm;return _m.apply(this,arguments)};m._lk=1;window.nvMode=m}
  return true}

/* 화면을 닫고 방으로 */
function toRoom(){try{window.dpFlush&&window.dpFlush()}catch(e){}try{window.wkFlush&&window.wkFlush()}catch(e){}try{if(CUR()==='diary'&&window.dSave)dSave()}catch(e){}
  document.querySelectorAll('.sw').forEach(e=>e.hidden=true);const s=$('sub');if(s)s.hidden=true;try{curSub=null}catch(e){}}

/* ---------- 화면 위 자물쇠 ---------- */
let btn=null,menu=null;
function curSec(){const s=$('sub');if(!s||s.hidden)return null;return secOf(CUR())}
function anchor(){const k=CUR();
  if(k==='dm'){const d=$('dthB');if(d&&d.offsetParent)return {r:d.getBoundingClientRect(),side:'left'}}
  if(DIARY.indexOf(k)>=0)return null;
  if(k==='memo'){const n=[...document.querySelectorAll('#svMem .mv2-new')].find(x=>x.offsetParent);if(n)return {r:n.getBoundingClientRect(),side:'left'}}
  const sw=[...document.querySelectorAll('#sub .sw')].find(x=>!x.hidden);if(!sw)return null;
  const bk=[...sw.querySelectorAll('.record-back')].find(x=>x.offsetParent);if(bk){const r=bk.getBoundingClientRect();return {r:{top:r.top,height:r.height,left:document.documentElement.clientWidth-16,right:document.documentElement.clientWidth-16},side:'edge'}}
  return null}
function placeBtn(){const sec=curSec(),a=sec&&anchor();
  if(!sec||!a||$('fuS')||padEl){if(btn)btn.hidden=true;if(menu&&!sec)closeMenu();return}
  if(!btn){btn=document.createElement('button');btn.type='button';btn.className='ctw-lkb';btn.addEventListener('click',e=>{e.stopPropagation();menu?closeMenu():openMenu()});document.body.appendChild(btn)}
  const on=isLocked(sec);btn.classList.toggle('on',on);btn.classList.toggle('flat',CUR()==='dm');btn.innerHTML=on?LK:UL;btn.setAttribute('aria-label',T(on?'{name} 잠금 켜짐':'{name} 잠그기',{name:T(SEC[sec])}));
  btn.hidden=false;const S=40,vw=document.documentElement.clientWidth;const top=a.r.top+(a.r.height-S)/2;
  const left=a.side==='left'?a.r.left-S-8:vw-16-S;btn.style.top=Math.max(4,top)+'px';btn.style.left=Math.max(4,left)+'px';
  if(menu){const r=btn.getBoundingClientRect();menu.style.top=(r.bottom+8)+'px';menu.style.right=Math.max(8,vw-r.right)+'px'}}
function closeMenu(){if(menu){menu.remove();menu=null}}
function openMenu(){closeMenu();const sec=curSec();if(!sec)return;const on=isLocked(sec);
  menu=document.createElement('div');menu.className='ctw-lkm';menu.setAttribute('role','menu');
  const it=(a,ic,t,s)=>'<button type="button" role="menuitem" data-a="'+a+'"><b>'+ic+' '+T(t)+'</b><small>'+T(s)+'</small></button>';
  menu.innerHTML=on?it('now','🔐','지금 바로 잠그기','화면을 닫고 잠가요 (자리 비울 때)')+it('off','🔓','여기 잠금 풀기','여기는 다시 그냥 열려요')+it('set','⚙️','잠금 설정','비밀번호·힌트·잠글 곳 고르기')
    :it('on','🔒','여기 잠그기','다음에 열 때부터 비밀번호를 물어요')+it('set','⚙️','잠금 설정','비밀번호·힌트·잠글 곳 고르기');
  document.body.appendChild(menu);placeBtn();
  menu.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;e.stopPropagation();const a=b.dataset.a;closeMenu();
    if(a==='on')turnOn(sec,()=>placeBtn());
    else if(a==='off'){const go=()=>{L().on[sec]=0;save();placeBtn();try{toast(T('{name} 잠금을 풀었어요',{name:T(SEC[sec])}))}catch(e){}};if(open)go();else pad({mode:'enter',sec,ok:go})}
    else if(a==='now'){open=false;toRoom();try{toast(T('잠갔어요'))}catch(e){}}
    else if(a==='set')settings()})}
document.addEventListener('pointerdown',e=>{if(menu&&!menu.contains(e.target)&&e.target!==btn&&!(btn&&btn.contains(e.target)))closeMenu()},true);

/* ---------- 잠금 설정 (⋯ 메뉴 「잠금」) ---------- */
function settings(){if(anyLocked()&&!open){pad({mode:'enter',sec:'diary',title:T('잠금 설정'),ok:settings});return}
  const old=document.querySelector('.ctw-lkset');if(old)old.remove();
  const o=document.createElement('div');o.className='ctw-lkset';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  const draw=()=>{const l=L(),p=hasPin();
    o.innerHTML='<div class="ls-in"><button type="button" class="ls-x" aria-label="'+T('닫기')+'">✕</button><h3>🔒 '+T('잠금')+'</h3><p>'+T('비밀번호 하나로 고른 곳만 잠가요')+'</p>'
      +ORDER.map(s=>'<label class="ls-r"><span>'+T(SEC[s])+'</span><input type="checkbox" data-s="'+s+'"'+(p&&l.on[s]?' checked':'')+'><i></i></label>').join('')
      +'<button type="button" class="ls-r ls-b" data-a="pin"><span>'+T(p?'비밀번호 바꾸기':'비밀번호 정하기')+'</span><em>›</em></button>'
      +'<button type="button" class="ls-r ls-b" data-a="hint"'+(p?'':' disabled')+'><span>'+T('힌트')+'<small>'+(l.hint?'':T('잊었을 때 보여줄 말'))+'</small>'+(l.hint?'<small data-noi18n></small>':'')+'</span><em>›</em></button>'
      +'<div class="ls-n">'+T('한 번 풀면 앱을 다시 열 때까지 다 열려요. 재미로 거는 잠금이라 기록 자체를 숨기지는 않아요.')+'</div></div>';
    if(l.hint){const sm=o.querySelector('[data-a="hint"] small[data-noi18n]');if(sm)sm.textContent=l.hint}};
  draw();document.body.appendChild(o);
  o.addEventListener('click',e=>{e.stopPropagation();if(e.target===o||e.target.closest('.ls-x')){o.remove();placeBtn();return}
    const b=e.target.closest('button[data-a]');if(!b)return;
    if(b.dataset.a==='pin'){if(hasPin())pad({mode:'old',sec:'diary',title:T('비밀번호 바꾸기'),ok:()=>{try{toast(T('비밀번호를 바꿨어요'))}catch(x){}draw()}});else pad({mode:'set',sec:'diary',title:T('비밀번호 정하기'),ok:draw});return}
    if(b.dataset.a==='hint')askHint(draw)});
  o.addEventListener('change',e=>{const c=e.target.closest('input[data-s]');if(!c)return;const s=c.dataset.s,l=L();
    if(c.checked){c.checked=false;turnOn(s,draw)}else{l.on[s]=0;save();draw()}})}

/* ---------- 기록 검색 · 전체 백업도 잠긴 동안엔 먼저 풀기 ---------- */
document.addEventListener('click',e=>{if(!anyLocked()||open||!e.target.closest)return;const b=e.target.closest('button');if(!b)return;
  /* 방 바깥 '기록 검색'·'전체 백업' 버튼: 잠긴 기록이 보이거나 담기니까 먼저 풀어요 */
  const util=b.classList.contains('ctw-menu-search')||(b.parentElement&&b.parentElement.classList.contains('ctw-room-utilities'));
  if(!util)return;e.stopImmediatePropagation();e.preventDefault();pad({mode:'enter',sec:'diary',title:T('잠금'),ok:()=>b.click()})},true);

/* ---------- 다른 앱에 3분 넘게 있다 오면 다시 잠가요 ---------- */
document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenAt=Date.now();closeMenu();return}
  if(!hiddenAt||Date.now()-hiddenAt<180000||!anyLocked())return;hiddenAt=0;open=false;const sec=curSec();
  if(sec&&isLocked(sec))pad({mode:'enter',sec,ok:()=>{},no:toRoom})});

function boot(){if(!hook()){setTimeout(boot,200);return}setInterval(placeBtn,400)}
boot();
window.CTWLock={settings,isLocked,secOf,gate,turnOn,get open(){return open},lockNow(){open=false;toRoom()}};
})();
