/* 저장 지킴이 (정리 프로젝트 4번)
   1) 저장이 실패하면: 사라지는 토스트 대신 화면 위에 띠를 계속 띄워요. 다음 저장이 되면 저절로 사라져요.
   2) 저장 공간이 80% 넘게 차면: 사흘에 한 번 알려줘요 (기록 칸 5MB 기준 + 폰 저장소).
   3) 마지막 백업 뒤로 기록이 30개 넘게 늘었으면: 14일이 안 지났어도 백업을 권해요 (사흘에 한 번까지).
   4) ⋯ 메뉴 「저장 공간」: 기록·사진·영상이 얼마나 차 있는지, 백업은 언제 했는지 보여줘요.
   - 이 파일은 기록을 바꾸거나 지우지 않아요. 새로 쓰는 키는 ctw.space.ask, ctw.bk.n, ctw.bk.seen (백업 파일에는 안 들어가요). */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const T=(s,v)=>(window.T?window.T(s,v):s);
/* 기록 칸(localStorage)은 글자 수로 재요: 크롬 약 500만 자(10MB), 사파리(아이폰) 약 250만 자(5MB) */
const SAFARI=/^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent||'');
const LS_LIMIT=SAFARI?2.5e6:5e6,WARN=.8,DAY=864e5,GROW=30;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},set=(k,v)=>{try{localStorage.setItem(k,String(v))}catch(e){}};
const mb=b=>{const m=b/1048576;return m>=1024?(m/1024).toFixed(m>=10240?0:1)+'GB':m.toFixed(m<10?1:0)+'MB'};

const CSS=`#ctwSave{position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:99985;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 12px;border-radius:14px;background:#fff4ef;border:1.5px solid #e2a493;box-shadow:0 6px 18px rgba(90,50,40,.18);font:400 16px/1.35 "Gamja Flower",sans-serif;color:#7a3a2c;max-width:520px;margin:0 auto}
#ctwSave[hidden]{display:none}
#ctwSave b{font-weight:400;flex:1 1 100%;padding-right:28px}
#ctwSave .x{position:absolute;right:6px;top:6px}
#ctwSave button{flex:none;min-height:36px;padding:0 12px;border-radius:18px;border:1.5px solid #c96f5b;background:#fff;color:#7a3a2c;font:400 15px "Gamja Flower",sans-serif}
#ctwSave button.k{background:#c96f5b;color:#fff}
#ctwSave .x{border:0;background:none;width:32px;padding:0;font-size:15px}
#ctwSpace{position:fixed;inset:0;z-index:99990;background:rgba(80,60,70,.25);display:flex;align-items:flex-end;justify-content:center;font-family:"Gamja Flower",sans-serif}
#ctwSpace .wc{position:relative;width:100%;max-width:420px;max-height:100%;overflow-y:auto;background:#fffaf3;border:2.5px solid #5a4444;border-bottom:0;border-radius:22px 22px 0 0;padding:16px 18px calc(18px + env(safe-area-inset-bottom,0px));box-sizing:border-box;color:#4a3b36}
#ctwSpace h3{margin:0 0 12px;text-align:center;font-weight:400;font-size:24px}
#ctwSpace .x{position:absolute;right:14px;top:12px;width:36px;height:36px;border-radius:50%;border:1.5px solid #e6cfd8;background:#fff;color:#8a7a74;padding:0;font-size:15px}
#ctwSpace .row{margin:0 0 12px}
#ctwSpace .row p{display:flex;justify-content:space-between;margin:0 0 4px;font-size:17px}
#ctwSpace .row small{color:#8a7a74;font-size:14px}
#ctwSpace .sgbar{display:block;height:10px;border-radius:5px;background:#efe3dc;overflow:hidden}
#ctwSpace .sgbar i{display:block;margin:0;height:100%;background:#7f9f7a;border-radius:5px}
#ctwSpace .sgbar i.hi{background:#d9875f}
#ctwSpace .tip{margin:4px 0 14px;padding:10px 12px;border-radius:12px;background:#f6eee8;font-size:15px;line-height:1.5;color:#6e5f58}
#ctwSpace .tip p{margin:0 0 3px}
#ctwSpace .bt{display:flex;gap:8px}
#ctwSpace .bt button{flex:1;min-height:46px;border-radius:23px;border:1.5px solid #4a3b36;background:#fff;color:#4a3b36;font:400 18px "Gamja Flower",sans-serif}
#ctwSpace .bt button.k{background:#4a3b36;color:#fff}`;

/* ---------- 쓰는 양 재기 ---------- */
function lsUsed(){let n=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);n+=k.length+(localStorage.getItem(k)||'').length}}catch(e){}return n}
async function est(){try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();return {usage:e.usage||0,quota:e.quota||0}}}catch(e){}return {usage:0,quota:0}}
async function persisted(){try{return !!(navigator.storage&&navigator.storage.persisted&&await navigator.storage.persisted())}catch(e){return false}}
/* 기록 개수 (백업을 권할 때만 써요) */
function count(){let n=0;try{n+=items.length}catch(e){}
  try{n+=(R.photos||[]).length+Object.keys((R.dpg&&R.dpg.t)||{}).length+Object.keys(R.diary||{}).length+(R.memos||[]).length+((R.nv&&R.nv.list)||[]).length+((R.bk&&R.bk.list)||[]).length+(R.gal||[]).length+((R.mv&&R.mv.list)||[]).length}catch(e){}
  return n}
function backup(){try{if(typeof closeSub==='function'&&window.curSub)closeSub()}catch(e){}try{openBackup();return true}catch(e){return false}}

/* ---------- 1) 저장 실패 띠 ---------- */
let bar=null,hush=0;
function showBar(){if(Date.now()<hush)return;if(!bar){bar=document.createElement('div');bar.id='ctwSave';bar.setAttribute('role','alert');document.body.appendChild(bar);
    bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('x')){bar.hidden=true;hush=Date.now()+60000;return}if(b.dataset.a==='bk')backup();if(b.dataset.a==='sp')show()})}
  bar.innerHTML='<b>⚠ '+T('저장이 안 되고 있어요. 지금 쓴 내용이 사라질 수 있어요.')+'</b><button type="button" class="k" data-a="bk">'+T('백업하기')+'</button><button type="button" data-a="sp">'+T('저장 공간')+'</button><button type="button" class="x" aria-label="'+T('닫기')+'">✕</button>';bar.hidden=false}
function hideBar(){if(bar)bar.hidden=true}
window.addEventListener('ctw:save',e=>{const d=e.detail||{};if(d.ok===false)showBar();else if(d.ok===true)hideBar()});

/* ---------- 4) 저장 공간 창 ---------- */
async function show(){close();const ls=lsUsed(),e=await est(),p=await persisted(),bk=+get('geulmoum.bk')||0;
  const lp=Math.min(1,ls/LS_LIMIT),op=e.quota?Math.min(1,e.usage/e.quota):0;
  const o=document.createElement('div');o.id='ctwSpace';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',T('저장 공간'));
  const row=(name,used,cap,frac,note)=>'<div class="row"><p><span>'+name+'</span><span>'+used+(cap?' / '+cap:'')+'</span></p><div class="sgbar"><i class="'+(frac>=WARN?'hi':'')+'" style="width:'+Math.max(2,Math.round(frac*100))+'%"></i></div>'+(note?'<small>'+note+'</small>':'')+'</div>';
  const days=bk?Math.floor((Date.now()-bk)/DAY):-1;
  const standalone=(()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(x){return false}})();
  o.innerHTML='<div class="wc"><button type="button" class="x" aria-label="'+T('닫기')+'">✕</button><h3>'+T('저장 공간')+'</h3>'
    +row(T('글·설정 (기록 칸)'),mb(ls*2),'≈'+mb(LS_LIMIT*2),lp,T('일기·메모·방 꾸미기 같은 글자 기록이에요.'))
    +(e.quota?row(T('사진·그림·음악·영상'),mb(e.usage),mb(e.quota),op,''):'')
    +'<div class="tip"><p>· '+(days<0?T('아직 백업한 적이 없어요.'):days===0?T('오늘 백업했어요.'):T('마지막 백업: {n}일 전',{n:days}))+'</p>'
    +'<p>· '+(p?T('이 폰이 기록을 지우지 않고 보관하고 있어요.'):standalone?T('폰 저장 공간이 모자라면 기록이 지워질 수도 있어요. 가끔 백업해 두세요.'):T('홈 화면에 앱을 추가하면 기록이 더 안전하게 보관돼요.'))+'</p>'
    +(lp>=WARN||op>=WARN?'<p>· '+T('공간이 거의 찼어요. 백업을 만든 뒤, 안 쓰는 사진·영상을 지우면 공간이 생겨요.')+'</p>':'')+'</div>'
    +'<div class="bt"><button type="button" data-a="x">'+T('닫기')+'</button><button type="button" class="k" data-a="bk">'+T('백업 파일 만들기')+'</button></div></div>';
  o.addEventListener('click',ev=>{if(ev.target===o||ev.target.closest('.x')||ev.target.closest('[data-a="x"]')){close();return}if(ev.target.closest('[data-a="bk"]')){close();backup()}});
  document.body.appendChild(o);try{window.CTWI18N&&CTWI18N.translate()}catch(x){}return {ls,lp,op,persisted:p}}
function close(){const o=$('ctwSpace');if(o)o.remove()}

/* ---------- 2·3) 앱을 열 때 한 번 살펴보기 ---------- */
async function check(){const now=Date.now();
  /* 백업한 순간의 기록 개수를 기억해 둬요 (백업하면 geulmoum.bk 시각이 바뀌어요) */
  const bk=+get('geulmoum.bk')||0;if(String(bk)!==get('ctw.bk.seen')){set('ctw.bk.seen',bk);set('ctw.bk.n',count())}
  if(document.querySelector('#bm:not([hidden]),#ctwSpace,#sub:not([hidden])'))return;
  /* 2) 공간이 거의 찼으면 */
  const ls=lsUsed(),e=await est(),full=ls/LS_LIMIT>=WARN||(e.quota&&e.usage/e.quota>=WARN);
  if(full&&now-(+get('ctw.space.ask')||0)>3*DAY){set('ctw.space.ask',now);const r=await show();if(r){const h=$('ctwSpace').querySelector('h3');if(h)h.textContent=T('저장 공간이 거의 찼어요')}return}
  /* 3) 마지막 백업 뒤로 기록이 많이 늘었으면 (14일 알림은 index.html에 원래 있어요) */
  const n=count(),base=+get('ctw.bk.n')||0,ask=+get('geulmoum.bkask')||0;
  if(bk&&n-base>=GROW&&now-bk>3*DAY&&now-ask>3*DAY){set('geulmoum.bkask',now);if(backup()){const m=$('bmsg');if(m)m.textContent=T('마지막 백업 뒤로 기록이 {n}개 늘었어요. 폰의 앱 데이터가 지워지면 기록이 사라질 수 있어요. 지금 파일로 저장해 둘까요?',{n:n-base})}}}

function boot(){const sc=document.createElement('style');sc.textContent=CSS;document.head.appendChild(sc);
  /* 처음 화면(표지)과 원래 있던 14일 백업 알림이 지나간 뒤에 살펴봐요 */
  setTimeout(()=>{check().catch(()=>{})},7000)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CTWSpace={show,check,lsUsed,count,_bar:showBar};
})();
