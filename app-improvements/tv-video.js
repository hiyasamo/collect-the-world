/* TV 영상 · 디지털 액자 빈 화면 안내
   - TV(#tvv): 내가 넣은 짧은 영상을 소리 없이 반복해요. 방을 떠나거나 앱을 내리면 멈춰요.
   - 제한: 최대 5편, 한 편당 15초·10MB, 모두 합쳐 30MB. MP4(H.264)부터, 이 폰에서 실제로 틀리는지 확인해요.
   - 영상 파일은 이 폰의 따로 된 저장소(IndexedDB 'ctw-video')에만 두고, 첫 버전은 백업 파일에 넣지 않아요.
     목록은 R.tvv = {list:[{id,name,dur,size,at}], cur:틀고 있는 id} (새 필드). 작은 그림은 'id:th'로 영상 저장소에.
   - 디지털 액자(#dfr)에 사진이 없으면 '+ 사진 넣기', TV에 영상이 없으면 '+ 영상 넣기'. 작게 줄이면 '+'만. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const T=(s,v)=>(window.T?window.T(s,v):s);
const save=()=>{try{saveR()}catch(e){}};
const MAX_N=5,MAX_S=15.5,MAX_B=10*1024*1024,MAX_ALL=30*1024*1024;
const st=()=>{if(!R.tvv||typeof R.tvv!=='object')R.tvv={};const v=R.tvv;if(!Array.isArray(v.list))v.list=[];return v};

/* ---------- 영상 저장소 ---------- */
let dbp=null;
function db(){if(!dbp)dbp=new Promise((res,rej)=>{const q=indexedDB.open('ctw-video',1);q.onupgradeneeded=()=>{q.result.createObjectStore('v')};q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});return dbp}
async function put(id,blob){const d=await db();return new Promise((res,rej)=>{const t=d.transaction('v','readwrite');t.objectStore('v').put(blob,id);t.oncomplete=()=>res();t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}
async function get(id){const d=await db();return new Promise((res,rej)=>{const q=d.transaction('v').objectStore('v').get(id);q.onsuccess=()=>res(q.result||null);q.onerror=()=>rej(q.error)})}
async function del(id){const d=await db();return new Promise(res=>{const t=d.transaction('v','readwrite');t.objectStore('v').delete(id);t.oncomplete=()=>res();t.onerror=()=>res()})}

/* ---------- 빈 화면 안내 (+ 영상 넣기 / + 사진 넣기) ---------- */
const CSS=`#tvv{display:block}#tvv video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000;pointer-events:none}
#tvv .ctw-ph,#dfr .ctw-ph{position:absolute;inset:0;display:none;align-items:center;justify-content:center;text-align:center;font:400 13px/1.15 "Gamja Flower",sans-serif;pointer-events:none;padding:2px;box-sizing:border-box;white-space:nowrap}
#tvv .ctw-ph{color:#efe6df}#tvv.empty .ctw-ph{display:flex}#tvv.empty video{display:none}
#dfr .ctw-ph{color:#7a6a64;background:#f6efe7}#dfr.empty .ctw-ph{display:flex}
#tvv .ctw-ph b,#dfr .ctw-ph b{font-weight:400;border:1.2px dashed currentColor;border-radius:8px;padding:2px 6px;opacity:.85}
#tvv.tiny .ctw-ph b,#dfr.tiny .ctw-ph b{padding:0 4px;font-size:15px}
#tvv .ctw-play{position:absolute;right:4%;bottom:6%;display:none;font:700 10px sans-serif;color:#fff;background:rgba(0,0,0,.45);border-radius:6px;padding:1px 5px;pointer-events:none}
#tvv.blocked .ctw-play{display:block}
#tvS{position:fixed;inset:0;z-index:99990;background:rgba(80,60,70,.25);display:flex;align-items:flex-end;justify-content:center;font-family:"Gamja Flower",sans-serif}
#tvS .wc{width:100%;max-width:420px;max-height:100%;overflow-y:auto;background:#fffaf3;border:2.5px solid #5a4444;border-bottom:0;border-radius:22px 22px 0 0;padding:14px 16px calc(18px + env(safe-area-inset-bottom,0px));box-sizing:border-box;color:#4a3b36}
#tvS h3{margin:0 0 6px;text-align:center;font-weight:400;font-size:24px}
#tvS .ds{margin:0 0 8px;text-align:center;font-size:15px;line-height:1.5;color:#7a6a64}
#tvS .er{margin:0 0 8px;text-align:center;font-size:15px;line-height:1.45;color:#c9442c;min-height:0}
#tvS .er:empty{display:none}
#tvS .er.ok{color:#5f7f5a}
#tvS .vl{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px;margin:6px 0 10px}
#tvS .vl button{position:relative;aspect-ratio:1;border-radius:10px;border:1.5px solid #ead8d0;background:#f3ece6;padding:0;overflow:hidden;color:#b8a79f;font:400 24px "Gamja Flower",sans-serif}
#tvS .vl button img{width:100%;height:100%;object-fit:cover;display:block}
#tvS .vl button small{position:absolute;right:3px;bottom:2px;font:600 10px sans-serif;color:#fff;text-shadow:0 0 3px #000}
#tvS .vl button.on{outline:3px solid #6e5650;outline-offset:1px}
#tvS .vl button.cur::after{content:"▶";position:absolute;left:4px;top:3px;font:700 10px sans-serif;color:#fff;text-shadow:0 0 3px #000}
#tvS .vl button.miss{color:#c9442c;font-size:12px}
#tvS .vl button:disabled{opacity:.5}
#tvS .bt{display:flex;gap:8px}
#tvS .bt button{flex:1;min-height:44px;border-radius:22px;border:1.5px solid #4a3b36;background:#fff;color:#4a3b36;font:400 18px "Gamja Flower",sans-serif}
#tvS .bt button.k{background:#4a3b36;color:#fff}
#tvS .bt button:disabled{opacity:.45}
#tvS .off{display:block;margin:10px auto 0;border:0;background:none;color:#b58f8f;text-decoration:underline;font:400 15px "Gamja Flower",sans-serif}
#tvS .wn{margin-top:10px;font-size:13px;line-height:1.45;color:#a9705f;background:#fbefe8;border-radius:10px;padding:7px 9px;text-align:center}
#tvS .x{position:absolute;right:14px;top:12px;width:34px;height:34px;border-radius:50%;border:1.5px solid #e6cfd8;background:#fff;color:#8a7a74;padding:0;font-size:15px}
#tvS .wc{position:relative}`;
function ph(el,txt){let p=el.querySelector('.ctw-ph');if(!p){p=document.createElement('span');p.className='ctw-ph';p.setAttribute('aria-hidden','true');p.innerHTML='<b></b>';el.appendChild(p)}p.dataset.t=txt;
  const tiny=el.classList.contains('tiny');p.firstChild.textContent=tiny?'+':T(txt)}
const RO=window.ResizeObserver?new ResizeObserver(es=>es.forEach(e=>{const el=e.target,w=e.contentRect.width;el.classList.toggle('tiny',w>0&&w<74);const p=el.querySelector('.ctw-ph');if(p&&p.dataset.t)p.firstChild.textContent=el.classList.contains('tiny')?'+':T(p.dataset.t)})):null;

/* ---------- 디지털 액자 빈 화면 ---------- */
function frameUi(){const d=$('dfr');if(!d)return;ph(d,'+ 사진 넣기');if(RO)RO.observe(d);
  const upd=()=>{const e=d.classList.contains('empty');d.setAttribute('aria-label',T(e?'+ 사진 넣기':'디지털 액자 크게 보기'))};upd();
  new MutationObserver(upd).observe(d,{attributes:true,attributeFilter:['class']})}

/* ---------- TV ---------- */
let tv=null,vid=null,url='',curId=null,blocked=false;
function tvUi(){tv=$('tvv');if(!tv)return false;
  vid=document.createElement('video');vid.muted=true;vid.defaultMuted=true;vid.loop=true;vid.playsInline=true;vid.setAttribute('playsinline','');vid.setAttribute('webkit-playsinline','');vid.setAttribute('muted','');vid.preload='auto';vid.disablePictureInPicture=true;vid.setAttribute('aria-hidden','true');
  tv.appendChild(vid);ph(tv,'+ 영상 넣기');const pl=document.createElement('span');pl.className='ctw-play';pl.textContent='▶';tv.appendChild(pl);if(RO)RO.observe(tv);
  tv.addEventListener('click',e=>{e.stopPropagation();if(blocked&&vid.src){vid.play().then(()=>{blocked=false;tv.classList.remove('blocked')}).catch(()=>{})}openSheet()});
  return true}
async function load(){const v=st();const it=v.list.find(x=>x.id===v.cur);
  if(!it){curId=null;if(url){URL.revokeObjectURL(url);url=''}vid.removeAttribute('src');try{vid.load()}catch(e){}tv.classList.add('empty');tv.setAttribute('aria-label',T('+ 영상 넣기'));return}
  if(curId===it.id&&url)return;let b=null;try{b=await get(it.id)}catch(e){}
  if(!b){it.miss=1;v.cur=null;save();return load()}
  if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);curId=it.id;vid.src=url;tv.classList.remove('empty');tv.setAttribute('aria-label',T('TV 영상'));tick(true)}
/* 방이 보일 때만 틀고, 화면을 열거나 앱을 내리면 멈춰요 */
function visible(){const s=$('sub');if(document.hidden||(s&&!s.hidden)||$('tvS'))return false;const A=window.CTWRoom;if(!A||!A.ready)return false;const f=A.L&&A.L.find(q=>q.k==='tv');if(!f||A.hid(f))return false;const r=tv.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.top<innerHeight}
function tick(force){if(!vid||!vid.src)return;const on=visible();
  if(on&&(vid.paused||force)){const p=vid.play();if(p&&p.catch)p.then(()=>{blocked=false;tv.classList.remove('blocked')}).catch(()=>{blocked=true;tv.classList.add('blocked')})}
  else if(!on&&!vid.paused)vid.pause()}

/* ---------- TV 영상 창 ---------- */
let sel=null;
function fmtS(s){s=Math.round(s||0);return '0:'+String(s).padStart(2,'0')}
function mb(b){const m=b/1048576;return !m?'0':m<.1?'0.1':m.toFixed(m<10?1:0)}
function openSheet(msg,ok){closeSheet();const v=st();if(sel==null||!v.list.find(x=>x.id===sel))sel=v.cur||(v.list[0]&&v.list[0].id)||null;
  const o=document.createElement('div');o.id='tvS';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  const slots=[];for(let i=0;i<MAX_N;i++){const it=v.list[i];
    if(it)slots.push('<button type="button" data-id="'+it.id+'" class="'+(it.id===sel?'on ':'')+(it.id===v.cur?'cur ':'')+(it.miss?'miss':'')+'" aria-label="'+T('영상 {n}',{n:i+1})+'">'+(it.miss?T('없음'):'🎞')+'<small>'+fmtS(it.dur)+'</small></button>');
    else if(i===v.list.length)slots.push('<button type="button" data-add="1" aria-label="'+T('영상 넣기')+'">+</button>');
    else slots.push('<button type="button" disabled aria-hidden="true"></button>')}
  const used=v.list.reduce((a,x)=>a+(x.size||0),0);
  o.innerHTML='<div class="wc"><button type="button" class="x" aria-label="'+T('닫기')+'">✕</button><h3>📺 '+T('TV 영상')+'</h3>'
    +'<p class="ds">'+T('5~10초 영상이 잘 어울려요. 영상은 한 편당 최대 15초·10MB까지 넣을 수 있어요.')+'<br>'+T('최대 5편, 모두 합쳐 30MB까지 넣을 수 있어요. (지금 {n}편 · {mb}MB)',{n:v.list.length,mb:mb(used)})+'</p>'
    +'<p class="er" role="status"></p><div class="vl">'+slots.join('')+'</div>'
    +'<div class="bt"><button type="button" data-a="del"'+(sel?'':' disabled')+'>'+T('지우기')+'</button><button type="button" class="k" data-a="play"'+(sel&&!(v.list.find(x=>x.id===sel)||{}).miss?'':' disabled')+'>'+T(sel&&sel===v.cur?'지금 틀고 있어요':'TV에 틀기')+'</button></div>'
    +(v.cur?'<button type="button" class="off" data-a="off">'+T('영상 끄기 (TV 비우기)')+'</button>':'')
    +'<div class="wn">'+T('영상은 이 폰에만 저장되고, 아직 백업 파일에는 들어가지 않아요.')+'</div></div>';
  if(msg){const er=o.querySelector('.er');er.textContent=msg;if(ok)er.classList.add('ok')}
  document.body.appendChild(o);tick();
  /* 작은 그림은 영상 저장소에서 꺼내 와요. 백업으로 옮긴 폰처럼 영상이 없으면 '없음'으로 */
  v.list.forEach(it=>{if(it.miss)return;get(it.id+':th').then(async th=>{const b=o.querySelector('button[data-id="'+it.id+'"]');if(th&&b&&o.isConnected){b.firstChild.replaceWith(Object.assign(document.createElement('img'),{alt:'',src:th}));return}
    if(!th&&!(await get(it.id))){it.miss=1;if(st().cur===it.id)st().cur=null;save();if(o.isConnected)openSheet(msg,ok)}}).catch(()=>{})});
  o.addEventListener('click',async e=>{e.stopPropagation();if(e.target===o||e.target.closest('.x')){closeSheet();return}
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.dataset.add){pick();return}
    if(b.dataset.id){sel=b.dataset.id;openSheet();return}
    const a=b.dataset.a,v=st();
    if(a==='play'){if(sel&&sel!==v.cur){v.cur=sel;save();await load();try{toast(T('TV에 틀었어요'))}catch(x){}}closeSheet();return}
    if(a==='off'){v.cur=null;save();await load();openSheet();return}
    if(a==='del'){const id=sel;v.list=v.list.filter(x=>x.id!==id);if(v.cur===id)v.cur=null;sel=null;save();await del(id);await del(id+':th');await load();openSheet();try{toast(T('영상을 지웠어요'))}catch(x){}}})}
function closeSheet(){const o=$('tvS');if(o){o.remove();setTimeout(()=>tick(),50)}}
function pick(){const i=document.createElement('input');i.type='file';i.accept='video/mp4,video/*';i.onchange=()=>{const f=i.files&&i.files[0];if(f)add(f)};i.click()}
/* 이 폰에서 실제로 틀리는지, 길이·크기를 확인해요 */
function probe(file){return new Promise(res=>{const u=URL.createObjectURL(file),v=document.createElement('video');let done=false;
  const fin=r=>{if(done)return;done=true;clearTimeout(to);res(Object.assign({url:u,el:v},r))};
  const to=setTimeout(()=>fin({err:'play'}),10000);
  v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';
  v.onloadedmetadata=()=>{if(!v.videoWidth||!isFinite(v.duration)){fin({err:'play'});return}
    const d=v.duration;try{v.currentTime=Math.min(.6,d/3)}catch(e){fin({dur:d})}};
  v.onseeked=()=>{let th='';try{const c=document.createElement('canvas'),s=96/Math.max(v.videoWidth,v.videoHeight);c.width=Math.max(1,Math.round(v.videoWidth*s));c.height=Math.max(1,Math.round(v.videoHeight*s));c.getContext('2d').drawImage(v,0,0,c.width,c.height);th=c.toDataURL('image/jpeg',.7)}catch(e){}fin({dur:v.duration,th,w:v.videoWidth,h:v.videoHeight})};
  v.onerror=()=>fin({err:'play'});v.src=u})}
async function add(file){const v=st();
  if(v.list.length>=MAX_N){openSheet(T('영상은 5편까지 넣을 수 있어요. 하나를 지우고 다시 골라 주세요.'));return}
  if(file.size>MAX_B){openSheet(T('이 영상은 {mb}MB라서 넣을 수 없어요. 10MB 이하로 골라 주세요.',{mb:mb(file.size)}));return}
  const used=v.list.reduce((a,x)=>a+(x.size||0),0);
  if(used+file.size>MAX_ALL){openSheet(T('영상은 모두 합쳐 30MB까지 넣을 수 있어요. 하나를 지우고 다시 골라 주세요.'));return}
  openSheet(T('영상을 확인하는 중이에요…'));
  const p=await probe(file);URL.revokeObjectURL(p.url);
  if(p.err){openSheet(T('이 폰에서 틀 수 없는 영상이에요. MP4(H.264) 영상으로 골라 주세요.'));return}
  if(p.dur>MAX_S){openSheet(T('이 영상은 {s}초라서 넣을 수 없어요. 15초 이하로 잘라서 다시 골라 주세요.',{s:Math.round(p.dur)}));return}
  const id='tv_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  try{await put(id,file)}catch(e){try{window.CTWErr&&CTWErr.add('save','영상 저장 실패: '+(e&&e.name||e),'tv-video')}catch(x){}openSheet(T('저장 공간이 부족해서 영상을 넣지 못했어요. 원래 영상은 그대로예요.'));return}
  if(p.th)try{await put(id+':th',p.th)}catch(e){}
  v.list.push({id,name:String(file.name||'').slice(0,60),dur:Math.round(p.dur*10)/10,size:file.size,at:Date.now()});sel=id;
  if(!v.cur)v.cur=id;save();await load();openSheet(T(v.cur===id?'넣었어요. TV에서 틀고 있어요':'넣었어요. [TV에 틀기]를 누르면 TV에 나와요'),1)}

function boot(){if(!$('tvv')||!window.CTWRoom||!window.CTWRoom.ready){setTimeout(boot,300);return}
  const sc=document.createElement('style');sc.textContent=CSS;document.head.appendChild(sc);
  frameUi();if(!tvUi())return;load();
  document.addEventListener('visibilitychange',()=>tick());setInterval(()=>tick(),900)}
boot();
window.CTWTv={open:openSheet,add,list:()=>st().list,reload:load,_get:get};
})();
