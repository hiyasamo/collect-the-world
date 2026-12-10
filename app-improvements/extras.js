/* 작은 보완: 뒤로가기 버튼, 가벼운 백업, 안 쓰는 일기 사진 정리 */
(() => {
'use strict';
const $=id=>document.getElementById(id);

/* 1) Movie·Book·Memo·Work·Links 화면 위에 뒤로가기 */
for(const id of ['svMV','svBK','svMem','svWK','svLK']){const sw=$(id);if(!sw||sw.querySelector('.cx-back'))continue;
  const row=document.createElement('div');row.className='cx-back';const b=document.createElement('button');b.type='button';b.innerHTML='<span aria-hidden="true">‹</span> 뒤로';b.setAttribute('aria-label','뒤로 가기');b.onclick=()=>closeSub();row.appendChild(b);sw.prepend(row)}

/* 2) 백업 창: 음악 빼고 가볍게 저장 + 3) 안 쓰는 일기 사진 정리 */
function openStore(){return new Promise((ok,no)=>{const r=indexedDB.open('geulbodeum');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function dpKeys(){const db=await openStore();try{if(!db.objectStoreNames.contains('m'))return[];return await new Promise((ok,no)=>{const t=db.transaction('m','readonly'),q=t.objectStore('m').getAllKeys();q.onsuccess=()=>ok(q.result.filter(k=>typeof k==='string'&&k.startsWith('dp_')));q.onerror=()=>no(q.error)})}finally{db.close()}}
async function delKeys(keys){const db=await openStore();try{await new Promise((ok,no)=>{const t=db.transaction('m','readwrite'),s=t.objectStore('m');keys.forEach(k=>s.delete(k));t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})}finally{db.close()}}
function usedPhotoIds(){const used=new Set();const t=((typeof R!=="undefined"&&R)&&R.dpg&&R.dpg.t)||{};for(const e of Object.values(t))for(const o of (e&&e.ob)||[])if(o&&o.t==='p'&&o.id)used.add('dp_'+o.id);return used}
function ask(title,text,okText){return new Promise(res=>{let done=false;const fin=v=>{if(!done){done=true;res(v)}};
  if(!window.CTWUI||!CTWUI.dialog){fin(true);return}
  const d=CTWUI.dialog(title,(body,dlg)=>{const p=document.createElement('p');p.textContent=text;const row=document.createElement('div');row.className='ctw-actions';
    const no=document.createElement('button');no.type='button';no.className='ctw-action';no.textContent='취소';no.onclick=()=>{fin(false);dlg.close()};
    const ok=document.createElement('button');ok.type='button';ok.className='ctw-action';ok.textContent=okText;ok.onclick=()=>{fin(true);dlg.close()};
    row.append(no,ok);body.append(p,row)});d.addEventListener('close',()=>fin(false))})}
async function tidy(btn){const msg=t=>{const m=$('bmsg');if(m)m.textContent=t};btn.disabled=true;
  try{window.dpFlush?.();if(typeof R==='undefined'||!R||!R.dpg||typeof R.dpg.t!=='object'){msg('일기 기록을 읽지 못해서 정리를 멈췄어요.');return}const keys=await dpKeys(),used=usedPhotoIds(),unused=keys.filter(k=>!used.has(k));
    if(!unused.length){msg('정리할 사진이 없어요. 일기에 붙어 있는 사진만 남아 있어요.');return}
    const yes=await ask('안 쓰는 사진 정리','일기에서 지운 사진 '+unused.length+'장이 저장 공간에 남아 있어요. 정리할까요? 지금 일기에 붙어 있는 사진은 그대로예요.','정리하기');
    if(!yes){msg('정리를 취소했어요.');return}
    await delKeys(unused);msg('안 쓰는 사진 '+unused.length+'장을 정리했어요.')}
  catch(e){msg('사진을 정리하지 못했어요. '+(e.message||''))}finally{btn.disabled=false}}
if(typeof bmReset==='function'){const base=bmReset;bmReset=function(){base.apply(this,arguments);const bar=$('bbar');if(!bar||!$('bex'))return;
  const light=document.createElement('button');light.id='bexl';light.type='button';light.textContent='음악 빼고 가볍게 저장';light.onclick=()=>doExport({noMusic:true});
  const clean=document.createElement('button');clean.id='btidy';clean.type='button';clean.textContent='안 쓰는 사진 정리';clean.onclick=()=>tidy(clean);
  $('bex').after(light);bar.append(clean);
  const m=$('bmsg');if(m&&!m.dataset.cx){m.textContent+=' 음악이 많으면 "음악 빼고 가볍게 저장"이 더 빨라요. 이 파일로 덮어써도 이 기기의 음악은 그대로 남아요.'}}}
})();
