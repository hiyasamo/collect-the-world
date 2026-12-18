/* TV 영상 · 디지털 액자 빈 화면 안내
   - TV(#tvv): 내가 넣은 짧은 영상을 소리 없이 반복해요. 방을 떠나거나 앱을 내리면 멈춰요.
   - 제한: 최대 5편, 한 편당 15초·10MB, 모두 합쳐 30MB. 폰으로 찍은 큰 영상은 TV용으로 작게 바꿔서 넣어요(아래 convert).
   - 영상 파일은 이 폰의 따로 된 저장소(IndexedDB 'ctw-video')에만 두고, 첫 버전은 백업 파일에 넣지 않아요.
     목록은 R.tvv = {list:[{id,name,dur,size,at}], cur:틀고 있는 id} (새 필드). 작은 그림은 'id:th'로 영상 저장소에.
   - 디지털 액자(#dfr)에 사진이 없으면 '+ 사진 넣기', TV에 영상이 없으면 '+ 영상 넣기'. 작게 줄이면 '+'만. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T=(s,v)=>(window.T?window.T(s,v):s);
const save=()=>{try{saveR()}catch(e){}};
const MAX_N=5,MAX_B=10*1024*1024,MAX_ALL=30*1024*1024;
const st=()=>{if(!R.tvv||typeof R.tvv!=='object')R.tvv={};const v=R.tvv;if(!Array.isArray(v.list))v.list=[];return v};

/* ---------- 영상 저장소 ---------- */
let dbp=null;
function db(){if(!dbp)dbp=new Promise((res,rej)=>{const q=indexedDB.open('ctw-video',1);q.onupgradeneeded=()=>{q.result.createObjectStore('v')};q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});return dbp}
async function put(id,blob){const d=await db();return new Promise((res,rej)=>{const t=d.transaction('v','readwrite');t.objectStore('v').put(blob,id);t.oncomplete=()=>res();t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}
async function get(id){const d=await db();return new Promise((res,rej)=>{const q=d.transaction('v').objectStore('v').get(id);q.onsuccess=()=>res(q.result||null);q.onerror=()=>rej(q.error)})}
async function del(id){const d=await db();return new Promise(res=>{const t=d.transaction('v','readwrite');t.objectStore('v').delete(id);t.oncomplete=()=>res();t.onerror=()=>res()})}

/* ---------- 빈 화면 안내 (+ 영상 넣기 / + 사진 넣기) ---------- */
const CSS=`#tvv{display:block}#tvv{overflow:visible!important}#tvv video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000;pointer-events:none;border-radius:inherit;opacity:0;transition:opacity .6s ease}#tvv video.on{opacity:1}
#tvv::after{right:-20%;top:-30%}/* 기능 반짝이는 TV 화면 밖 오른쪽 위 테두리에 */
#tvv .ctw-ph,#dfr .ctw-ph{position:absolute;inset:0;display:none;align-items:center;justify-content:center;text-align:center;font:400 13px/1.15 "Gamja Flower",sans-serif;pointer-events:none;padding:2px;box-sizing:border-box;white-space:nowrap}
#tvv .ctw-ph{color:#efe6df}#tvv.empty .ctw-ph{display:flex}#tvv.empty video{display:none}#tvv .ctw-ph{border-radius:inherit;background:#2e2a28}
#dfr .ctw-ph{color:#7a6a64;background:#f6efe7}#dfr.empty .ctw-ph{display:flex}
#tvv .ctw-ph b,#dfr .ctw-ph b{font-weight:400;border:1.2px dashed currentColor;border-radius:8px;padding:2px 6px;opacity:.85}
#tvv.tiny .ctw-ph b,#dfr.tiny .ctw-ph b{padding:0 4px;font-size:15px}
#tvv .ctw-play{position:absolute;right:4%;bottom:6%;display:none;font:700 10px sans-serif;color:#fff;background:rgba(0,0,0,.45);border-radius:6px;padding:1px 5px;pointer-events:none}
#tvv.blocked .ctw-play{display:block}
#tvS{position:fixed;inset:0;z-index:99990;background:rgba(80,60,70,.25);display:flex;align-items:flex-end;justify-content:center;font-family:"Gamja Flower",sans-serif}
#tvS .wc{width:100%;max-width:420px;max-height:100%;overflow-y:auto;background:#fffaf3;border:2.5px solid #5a4444;border-bottom:0;border-radius:22px 22px 0 0;padding:14px 16px calc(18px + env(safe-area-inset-bottom,0px));box-sizing:border-box;color:#4a3b36}
#tvS .hd{position:relative;display:flex;align-items:center;justify-content:center;min-height:38px;margin:0 0 10px}
#tvS h3{margin:0;text-align:center;font-weight:400;font-size:25px}
#tvS .x{position:absolute;right:0;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;border:1.5px solid #e6cfd8;background:#fff;color:#8a7a74;padding:0;font-size:15px}
#tvS .er{margin:0 0 8px;text-align:center;white-space:pre-line;font-size:15px;line-height:1.45;color:#c9442c}
#tvS .er:empty{display:none}
#tvS .er.ok{color:#5f7f5a}
#tvS .md{display:flex;gap:4px;background:#efe3dc;border-radius:24px;padding:4px;margin:0 0 12px}
#tvS .md button{flex:1;min-height:42px;border:1.5px solid transparent;border-radius:20px;background:none;font:400 18px "Gamja Flower",sans-serif;color:#7a6a64;padding:0 4px}
#tvS .md button.on{background:#fffaf3;border-color:#d9c3b8;color:#4a3b36;box-shadow:0 1px 4px rgba(90,60,50,.14)}
#tvS .vl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin:0 2px 14px}
#tvS .vl button{position:relative;aspect-ratio:1;border-radius:12px;border:0;background:#f3ece6;padding:0;overflow:hidden;color:#b8a79f;font:400 26px "Gamja Flower",sans-serif}
#tvS .vl button img{width:100%;height:100%;object-fit:cover;display:block}
#tvS .vl button small{position:absolute;right:6px;bottom:4px;font:600 12px sans-serif;color:#fff;text-shadow:0 0 3px rgba(0,0,0,.8)}
#tvS .vl button.on{box-shadow:0 0 0 2px #fffaf3,0 0 0 5px #8a5a44}
#tvS .vl button.cur::after{content:"";position:absolute;left:7px;top:7px;border-style:solid;border-width:7px 0 7px 11px;border-color:transparent transparent transparent #fff;filter:drop-shadow(0 0 2px rgba(0,0,0,.6))}
#tvS .vl button.miss{color:#c9442c;font-size:13px}
#tvS .vl button.add{border:1.5px solid #e2d3ca;background:#f8f1ec;color:#8a6e5e}
#tvS .vl button.add.full{color:#c4b2a8;font-size:13px;line-height:1.3}
#tvS .k{display:block;width:100%;min-height:50px;border:0;border-radius:25px;background:#6b4b3e;color:#fff;font:400 21px "Gamja Flower",sans-serif}
#tvS .k:disabled{opacity:.45}
#tvS .em{text-align:center;padding:12px 4px 12px;color:#8a7d74;font:400 18px "Gamja Flower",sans-serif;line-height:1.5}
#tvS .em svg{display:block;margin:0 auto 8px}
#tvS .em b{display:block;font-weight:400;color:#4a3b36;font-size:21px}
#tvS .ft{position:relative;display:flex;align-items:center;justify-content:space-between;margin:12px 2px 0}
#tvS .gd{border:0;background:none;padding:6px 0;color:#6b4b3e;text-decoration:underline;text-underline-offset:4px;font:400 17px "Gamja Flower",sans-serif}
#tvS .mo{border:0;background:none;width:44px;height:36px;padding:0;color:#6b4b3e;font:700 20px sans-serif;letter-spacing:1px;border-radius:18px}
#tvS .mo[aria-expanded="true"]{background:#efe3dc}
#tvS .gi{margin:6px 0 0;padding:10px 12px;border-radius:12px;background:#f6eee8;font-size:15px;line-height:1.55;color:#6e5f58}
#tvS .gi p{margin:0 0 4px}#tvS .gi p:last-child{margin:0;color:#a9705f}
#tvS .mm{position:absolute;right:0;bottom:calc(100% + 6px);min-width:190px;background:#fffaf3;border:1.5px solid #e2d3ca;border-radius:14px;box-shadow:0 8px 24px rgba(70,50,40,.18);padding:6px;z-index:2}
#tvS .mm button{display:block;width:100%;text-align:left;min-height:42px;border:0;background:none;border-radius:10px;padding:0 12px;font:400 18px "Gamja Flower",sans-serif;color:#4a3b36}
#tvS .mm button:active{background:#f3ece6}#tvS .mm button:disabled{opacity:.4}
#tvS .mm button.dl{color:#b4473a}
#tvS .wc{position:relative}
#tvS .cv{text-align:center;margin:4px 0 10px}
#tvS .cv .pv{width:160px;height:100px;margin:0 auto 6px;border-radius:10px;overflow:hidden;background:#2e2a28}
#tvS .cv .pv video{width:100%;height:100%;object-fit:cover;display:block}
#tvS .cv .pt{margin:0;font-size:17px}
#tvS .cv .pb{height:8px;border-radius:4px;background:#efe3dc;overflow:hidden;margin:6px 10px}
#tvS .cv .pb i{display:block;height:100%;width:0;background:#6e5650;transition:width .3s}
#tvS .cv .ph{margin:0 0 6px;font-size:13px;color:#a8958c}
#tvS .cv .cn{min-height:36px;padding:0 18px;border-radius:18px;border:1.5px solid #c9b4ac;background:#fff;color:#6e5650;font:400 16px "Gamja Flower",sans-serif}`;
function ph(el,txt){let p=el.querySelector('.ctw-ph');if(!p){p=document.createElement('span');p.className='ctw-ph';p.setAttribute('aria-hidden','true');p.innerHTML='<b></b>';el.appendChild(p)}p.dataset.t=txt;
  const tiny=el.classList.contains('tiny');p.firstChild.textContent=tiny?'+':T(txt)}
const RO=window.ResizeObserver?new ResizeObserver(es=>es.forEach(e=>{const el=e.target,w=e.contentRect.width;el.classList.toggle('tiny',w>0&&w<74);const p=el.querySelector('.ctw-ph');if(p&&p.dataset.t)p.firstChild.textContent=el.classList.contains('tiny')?'+':T(p.dataset.t)})):null;

/* ---------- 디지털 액자 빈 화면 ---------- */
function frameUi(){const d=$('dfr');if(!d)return;ph(d,'+ 사진 넣기');if(RO)RO.observe(d);
  const upd=()=>{const e=d.classList.contains('empty');d.setAttribute('aria-label',T(e?'+ 사진 넣기':'디지털 액자 크게 보기'))};upd();
  new MutationObserver(upd).observe(d,{attributes:true,attributeFilter:['class']})}

/* ---------- TV ----------
   R.tvv.mode: 'all'(전부 연달아, 기본) | 'one'(한 편만 반복). R.tvv.cur는 처음 틀 영상(저장), 지금 나오는 영상(pid)은 저장하지 않아요.
   영상 두 개를 겹쳐 두고, 다음 영상을 미리 불러 놨다가 앞 영상이 끝나면 살짝 겹치며 넘어가요(까맣게 깜빡이지 않게). */
let tv=null,V=[],act=0,pid=null,blocked=false;
const mode=()=>st().mode==='one'?'one':'all';
const playable=()=>st().list.filter(x=>!x.miss);
const vid=()=>V[act];
function mkV(){const v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.setAttribute('muted','');v.preload='auto';v.disablePictureInPicture=true;v.setAttribute('aria-hidden','true');v.dataset.id='';
  v.addEventListener('ended',()=>{if(v===vid())next()});return v}
function tvUi(){tv=$('tvv');if(!tv)return false;
  V=[mkV(),mkV()];V[0].classList.add('on');V.forEach(v=>tv.appendChild(v));
  ph(tv,'+ 영상 넣기');const pl=document.createElement('span');pl.className='ctw-play';pl.textContent='▶';tv.appendChild(pl);if(RO)RO.observe(tv);
  tv.addEventListener('click',e=>{e.stopPropagation();const v=vid();if(blocked&&v.src){v.play().then(()=>{blocked=false;tv.classList.remove('blocked')}).catch(()=>{})}sel=null;openSheet()});
  return true}
function clear(v){if(v.dataset.url)URL.revokeObjectURL(v.dataset.url);v.dataset.url='';v.dataset.id='';v.pause();v.removeAttribute('src');try{v.load()}catch(e){}}
async function fill(v,id){if(v.dataset.id===id&&v.dataset.url)return true;let b=null;try{b=await get(id)}catch(e){}
  if(!b){const it=st().list.find(x=>x.id===id);if(it){it.miss=1;save()}return false}
  clear(v);const u=URL.createObjectURL(b);v.dataset.url=u;v.dataset.id=id;v.src=u;return true}
/* 지금 영상 다음 차례 (없는 영상은 건너뛰어요) */
function after(id){const L=playable();if(L.length<2)return null;const i=L.findIndex(x=>x.id===id);return L[(i+1)%L.length].id}
async function prep(){const a=vid(),b=V[1-act],nx=mode()==='all'?after(pid):null;
  a.loop=!nx;if(!nx){if(b.dataset.id)clear(b);return}
  if(b.dataset.id!==nx&&!(await fill(b,nx))){a.loop=true}}
async function next(){const a=vid(),b=V[1-act];
  if(!b.dataset.id||mode()!=='all'){a.currentTime=0;tick(true);return}
  pid=b.dataset.id;try{b.currentTime=0}catch(e){}act=1-act;b.classList.add('on');a.classList.remove('on');
  tick(true);setTimeout(()=>{if(a!==vid())a.pause()},700);upd();prep()}
async function load(start){const v=st();if(start!==undefined)pid=start;
  if(!pid||!v.list.find(x=>x.id===pid&&!x.miss))pid=v.cur;
  const it=v.list.find(x=>x.id===pid&&!x.miss);
  if(!it){pid=null;if(v.cur&&!v.list.find(x=>x.id===v.cur&&!x.miss)){v.cur=null;save()}V.forEach(clear);tv.classList.add('empty');tv.setAttribute('aria-label',T('+ 영상 넣기'));return}
  const a=vid();if(a.dataset.id!==it.id){if(!(await fill(a,it.id))){pid=null;return load()}try{a.currentTime=0}catch(e){}}
  tv.classList.remove('empty');tv.setAttribute('aria-label',T('TV 영상'));tick(true);upd();prep()}
function upd(){const o=$('tvS');if(!o)return;const L=playable(),n=L.findIndex(x=>x.id===pid);const h=o.querySelector('.mh');if(h)h.textContent=hint(L,n);
  o.querySelectorAll('.vl button[data-id]').forEach(b=>b.classList.toggle('cur',b.dataset.id===pid))}
function hint(L,n){if(mode()==='one')return T('고른 영상 하나만 계속 틀어요');if(L.length<2)return T('영상이 두 편 이상이면 차례로 이어서 틀어요');
  const seq=L.map((x,i)=>i+1).join(' → ')+' → '+T('다시 1번부터');return n>=0?seq+' · '+T('지금 {n}번 틀고 있어요',{n:n+1}):seq}
/* 방이 보일 때만 틀고, 화면을 열거나 앱을 내리면 멈춰요 */
function visible(){const s=$('sub');if(document.hidden||(s&&!s.hidden)||$('tvS'))return false;const A=window.CTWRoom;if(!A||!A.ready)return false;const f=A.L&&A.L.find(q=>q.k==='tv');if(!f||A.hid(f))return false;const r=tv.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.top<innerHeight}
function tick(force){const v=vid();if(!v||!v.src)return;const on=visible();
  if(on&&(v.paused||force)){const p=v.play();if(p&&p.catch)p.then(()=>{blocked=false;tv.classList.remove('blocked')}).catch(()=>{blocked=true;tv.classList.add('blocked')})}
  else if(!on&&!v.paused)v.pause();
  const b=V[1-act];if(b&&!b.paused&&!b.classList.contains('on'))b.pause()}

/* ---------- TV 영상 창 ---------- */
let sel=null;
function fmtS(s){s=Math.round(s||0);return '0:'+String(s).padStart(2,'0')}
function mb(b){const m=b/1048576;return !m?'0':m<.1?'0.1':m.toFixed(m<10?1:0)}
let guide=false;
/* 영상이 하나도 없을 때 보이는 선 TV 그림 (재생 표시) */
const TVI='<svg viewBox="0 0 64 56" width="64" height="56" aria-hidden="true" fill="none" stroke="#6b4b3e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="10" width="52" height="34" rx="8"/><path d="M27 21v12l10-6z" fill="#e9b9a6"/><path d="M22 50h20"/></svg>';
function openSheet(msg,ok){closeSheet();const v=st(),all=mode()==='all',L=playable();
  if(sel==null||!v.list.find(x=>x.id===sel))sel=all?((L[0]||v.list[0]||{}).id||null):(v.cur||(v.list[0]&&v.list[0].id)||null);
  const o=document.createElement('div');o.id='tvS';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',T('TV 영상'));
  const tiles=v.list.map((it,i)=>'<button type="button" data-id="'+it.id+'" class="'+(it.id===sel?'on ':'')+(it.id===pid?'cur ':'')+(it.miss?'miss':'')+'" aria-label="'+T('영상 {n}',{n:i+1})+(it.id===pid?' · '+T('재생 중'):'')+'" aria-pressed="'+(it.id===sel)+'">'+(it.miss?T('없음'):'🎞')+'<small>'+fmtS(it.dur)+'</small></button>');
  const full=v.list.length>=MAX_N;
  tiles.push('<button type="button" class="add'+(full?' full':'')+'" data-add="1" aria-label="'+(full?T('영상은 5편까지 넣을 수 있어요'):T('영상 넣기'))+'">'+(full?'+<br>5/5':'+')+'</button>');
  const used=v.list.reduce((a,x)=>a+(x.size||0),0),sIt=v.list.find(x=>x.id===sel);
  const MM='<div class="mm" role="menu" hidden><button type="button" role="menuitem" class="dl" data-a="del"'+(sel?'':' disabled')+'>'+T('선택한 영상 지우기')+'</button><button type="button" role="menuitem" data-a="off"'+(v.cur||pid?'':' disabled')+'>'+T('TV 비우기')+'</button></div>';
  o.innerHTML='<div class="wc"><div class="hd"><h3>'+T('TV 영상')+'</h3><button type="button" class="x" aria-label="'+T('닫기')+'">✕</button></div>'
    +(v.list.length?'<div class="md" role="radiogroup" aria-label="'+T('재생 방식')+'"><button type="button" role="radio" data-m="all" aria-checked="'+all+'"'+(all?' class="on"':'')+'>'+T('연속 재생')+'</button><button type="button" role="radio" data-m="one" aria-checked="'+!all+'"'+(all?'':' class="on"')+'>'+T('한 편 반복')+'</button></div>'
      +'<p class="er" role="status"></p><div class="vl">'+tiles.join('')+'</div>'
      +'<button type="button" class="k" data-a="play"'+(sIt&&!sIt.miss?'':' disabled')+'>'+T('선택한 영상 재생')+'</button>'
      :'<p class="er" role="status"></p><div class="em">'+TVI+'<b>'+T('아직 TV가 비어 있어요')+'</b><span>'+T('5~10초 짧은 영상을 넣으면')+'<br>'+T('TV에서 소리 없이 반복돼요')+'</span></div>'
      +'<button type="button" class="k" data-add="1">＋ '+T('첫 영상 넣기')+'</button>')
    +'<div class="ft"><button type="button" class="gd" aria-expanded="'+guide+'" aria-controls="tvGi">'+T('영상 안내')+'</button><button type="button" class="mo" aria-label="'+T('더 보기')+'" aria-haspopup="menu" aria-expanded="false">⋯</button>'+MM+'</div>'
    +'<div class="gi" id="tvGi"'+(guide?'':' hidden')+'><p>· '+T('5~10초 영상이 잘 어울려요.')+'</p><p>· '+T('한 편당 최대 15초·10MB, 최대 5편·모두 합쳐 30MB까지 넣을 수 있어요. (지금 {n}편 · {mb}MB)',{n:v.list.length,mb:mb(used)})+'</p><p>· '+T('폰으로 찍은 큰 영상은 TV에 맞게 작게 바꿔서 넣고, 15초보다 길면 앞 15초만 넣어요.')+'</p><p>· '+T('영상은 이 폰에만 저장되고, 아직 백업 파일에는 들어가지 않아요.')+'</p></div>'
    +'</div>';
  if(msg){const er=o.querySelector('.er');er.textContent=msg;if(ok)er.classList.add('ok')}
  document.body.appendChild(o);tick();
  /* 작은 그림은 영상 저장소에서 꺼내 와요. 백업으로 옮긴 폰처럼 영상이 없으면 '없음'으로 */
  v.list.forEach(it=>{if(it.miss)return;get(it.id+':th').then(async th=>{const b=o.querySelector('button[data-id="'+it.id+'"]');if(th&&b&&o.isConnected){b.firstChild.replaceWith(Object.assign(document.createElement('img'),{alt:'',src:th}));return}
    if(!th&&!(await get(it.id))){it.miss=1;if(st().cur===it.id)st().cur=null;save();if(o.isConnected&&!busy)openSheet(msg,ok)}}).catch(()=>{})});
  const mm=o.querySelector('.mm'),mo=o.querySelector('.mo'),menu=on=>{mm.hidden=!on;mo.setAttribute('aria-expanded',String(on))};
  o.addEventListener('click',async e=>{e.stopPropagation();if(e.target===o||e.target.closest('.x')){closeSheet();return}if(busy)return;
    const b=e.target.closest('button');if(!b||b.disabled){menu(false);return}
    if(b.classList.contains('mo')){menu(mm.hidden);return}
    if(!b.closest('.mm'))menu(false);
    if(b.classList.contains('gd')){guide=!guide;o.querySelector('.gi').hidden=!guide;b.setAttribute('aria-expanded',String(guide));return}
    if(b.dataset.add){if(st().list.length>=MAX_N){const er=o.querySelector('.er');er.classList.remove('ok');er.textContent=T('영상은 5편까지 넣을 수 있어요. 하나를 지우고 다시 골라 주세요.');return}pick();return}
    if(b.dataset.id){sel=b.dataset.id;openSheet();return}
    const v=st();
    if(b.dataset.m){if(b.dataset.m!==mode()){if(b.dataset.m==='one')v.mode='one';else delete v.mode;if(v.mode==='one'&&pid&&pid!==v.cur){v.cur=pid}save();sel=null;await prep();openSheet()}return}
    const a=b.dataset.a;
    if(a==='play'){if(sel){v.cur=sel;save();await load(sel);try{toast(T('TV에 틀었어요'))}catch(x){}}closeSheet();return}
    /* TV 비우기: 틀던 영상만 끄고 목록은 그대로 */
    if(a==='off'){v.cur=null;pid=null;save();await load();openSheet(T('TV를 비웠어요. 영상 목록은 그대로예요.'),1);return}
    if(a==='del'){const id=sel,nx=after(id);v.list=v.list.filter(x=>x.id!==id);if(v.cur===id)v.cur=mode()==='all'&&nx&&nx!==id?nx:null;if(pid===id)pid=v.cur;sel=null;save();
      V.forEach(x=>{if(x.dataset.id===id)clear(x)});await del(id);await del(id+':th');await load();openSheet();try{toast(T('영상을 지웠어요'))}catch(x){}}})}
function closeSheet(){if(job)job.cancel();const o=$('tvS');if(o){o.remove();setTimeout(()=>tick(),50)}}
function pick(){const i=document.createElement('input');i.type='file';i.accept='video/mp4,video/*';i.onchange=()=>{const f=i.files&&i.files[0];if(f)add(f)};i.click()}
/* ---------- 영상 고르기 → 확인 → (필요하면) TV용으로 바꾸기 → 저장 ----------
   폰으로 찍은 영상은 크고(10초에 20~60MB) 화질이 높아서, 이 폰에서 직접 재생하며 작은 그림판(canvas)에 그리고
   MediaRecorder로 다시 녹화해요(긴 쪽 480px, 약 0.7Mbps → 15초에 1~2MB). 소리는 넣지 않아요.
   15초보다 길면 앞 15초만. 바꾸는 데는 영상 길이만큼 걸려요. */
const CFG={sec:15,keepB:4*1024*1024,maxIn:500*1024*1024,edge:480,fps:24,bps:700000};
const fcc=(d,o)=>String.fromCharCode(d.getUint8(o),d.getUint8(o+1),d.getUint8(o+2),d.getUint8(o+3));
/* MP4·MOV 머리말에서 길이와 영상 형식(avc1=H.264, hvc1/hev1=HEVC)을 읽어요. 재생하지 않아도 알 수 있어요 */
async function mp4Info(file){let off=0,moov=null;
  for(let n=0;n<64&&off+8<=file.size;n++){const d=new DataView(await file.slice(off,off+16).arrayBuffer());let sz=d.getUint32(0);const ty=fcc(d,4);
    if(sz===1)sz=d.getUint32(8)*4294967296+d.getUint32(12);else if(sz===0)sz=file.size-off;if(sz<8)return null;
    if(ty==='moov'){if(sz>32*1024*1024)return null;moov=new DataView(await file.slice(off,off+sz).arrayBuffer());break}
    off+=sz}
  if(!moov)return null;const out={};let vide=false;
  (function walk(a,b){let o=a;while(o+8<=b){let sz=moov.getUint32(o),h=8;const ty=fcc(moov,o+4);if(sz===1){sz=moov.getUint32(o+12)+moov.getUint32(o+8)*4294967296;h=16}else if(sz===0)sz=b-o;if(sz<8||o+sz>b)break;const d=o+h;
    if(ty==='mvhd'){const v1=moov.getUint8(d)===1,ts=moov.getUint32(d+(v1?20:12)),du=v1?moov.getUint32(d+24)*4294967296+moov.getUint32(d+28):moov.getUint32(d+16);if(ts)out.dur=du/ts}
    else if(ty==='trak'){vide=false;walk(d,o+sz)}
    else if(ty==='mdia'||ty==='minf'||ty==='stbl'||ty==='moov')walk(d,o+sz);
    else if(ty==='hdlr')vide=fcc(moov,d+8)==='vide';
    else if(ty==='stsd'&&vide&&!out.codec&&d+16<=o+sz)out.codec=fcc(moov,d+12);
    o+=sz}})(0,moov.byteLength);
  return out}
const isHevc=c=>c==='hvc1'||c==='hev1';
/* 정말 이 폰에서 열리는지: 화면 밖에 붙인 영상으로 머리말만 불러 봐요 (그림 만들기는 기다리지 않아요) */
let hold=null;
function holder(){if(!hold||!hold.isConnected){hold=document.createElement('div');hold.setAttribute('aria-hidden','true');hold.style.cssText='position:fixed;left:-400px;top:0;width:160px;height:90px;overflow:hidden;opacity:.01;pointer-events:none';document.body.appendChild(hold)}return hold}
function probe(file){return new Promise(res=>{const u=URL.createObjectURL(file),v=document.createElement('video');let done=false;
  const fin=r=>{if(done)return;done=true;clearTimeout(to);v.onloadedmetadata=v.onerror=null;res(Object.assign({url:u,el:v},r))};
  const to=setTimeout(()=>fin({err:'timeout'}),12000);
  v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';
  v.onloadedmetadata=()=>{if(!v.videoWidth){fin({err:'novideo'});return}fin({dur:isFinite(v.duration)?v.duration:0,w:v.videoWidth,h:v.videoHeight})};
  v.onerror=()=>fin({err:'error',code:v.error&&v.error.code});
  holder().appendChild(v);v.src=u;try{v.load()}catch(e){}})}
function drop(p){try{p.el.pause();p.el.removeAttribute('src');p.el.load()}catch(e){}try{p.el.remove()}catch(e){}URL.revokeObjectURL(p.url)}
function seek(v,t){return new Promise(r=>{if(Math.abs(v.currentTime-t)<.02){r();return}const f=()=>{v.removeEventListener('seeked',f);r()};v.addEventListener('seeked',f);setTimeout(f,3000);try{v.currentTime=t}catch(e){f()}})}
function thumbOf(v){try{const c=document.createElement('canvas'),k=96/Math.max(v.videoWidth,v.videoHeight);c.width=Math.max(1,Math.round(v.videoWidth*k));c.height=Math.max(1,Math.round(v.videoHeight*k));c.getContext('2d').drawImage(v,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.7)}catch(e){return ''}}
async function quickThumb(p,dur){const v=p.el;await Promise.race([seek(v,Math.min(.6,(dur||1)/3)),new Promise(r=>setTimeout(r,3000))]);return v.readyState>=2?thumbOf(v):''}
function recMime(){if(!window.MediaRecorder||!MediaRecorder.isTypeSupported)return '';
  return ['video/mp4;codecs=avc1.42E01E','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(m=>{try{return MediaRecorder.isTypeSupported(m)}catch(e){return false}})||''}
let job=null;
function convert(p,len,ui){return new Promise(res=>{const v=p.el,mime=recMime();
  const c=document.createElement('canvas');if(!mime||!c.captureStream){res({err:'norec'});return}
  const k=Math.min(1,CFG.edge/Math.max(v.videoWidth,v.videoHeight));c.width=Math.max(2,Math.round(v.videoWidth*k/2)*2);c.height=Math.max(2,Math.round(v.videoHeight*k/2)*2);
  const g=c.getContext('2d'),draw=()=>{try{g.drawImage(v,0,0,c.width,c.height)}catch(e){}};
  let rec,chunks=[],th='',last=-1,stall=0,end=false,iv=0;
  const st=c.captureStream(CFG.fps);
  try{rec=new MediaRecorder(st,{mimeType:mime,videoBitsPerSecond:CFG.bps})}catch(e){res({err:'norec'});return}
  rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  const finish=r=>{if(end)return;end=true;clearInterval(iv);try{v.pause()}catch(e){}document.removeEventListener('visibilitychange',vis);
    if(r){try{rec.stop()}catch(e){}st.getTracks().forEach(t=>t.stop());res(r);return}
    rec.onstop=()=>{st.getTracks().forEach(t=>t.stop());const b=new Blob(chunks,{type:mime.split(';')[0]});res(b.size?{blob:b,th,dur:Math.min(len,v.currentTime||len)}:{err:'empty'})};try{rec.stop()}catch(e){res({err:'stop'})}};
  const vis=()=>{if(!document.hidden&&!end)v.play().catch(()=>{})};document.addEventListener('visibilitychange',vis);
  job={cancel:()=>finish({cancel:1})};
  if(ui&&ui.box){v.removeAttribute('style');ui.box.appendChild(v)}
  (async()=>{await seek(v,0);draw();
    try{rec.start(500)}catch(e){finish({err:'start'});return}
    try{await v.play()}catch(e){finish({err:'play'});return}
    const frame=()=>{if(end)return;draw();if(!th&&v.currentTime>=Math.min(.6,len/3))th=thumbOf(v);if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(frame)};
    if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(frame);
    iv=setInterval(()=>{if(end)return;if(!v.requestVideoFrameCallback)draw();if(!th&&v.currentTime>=Math.min(.6,len/3))th=thumbOf(v);
      const t=v.currentTime;if(ui&&ui.pg)ui.pg(Math.min(99,Math.round(t/len*100)));
      if(t>=len-.04||v.ended){finish();return}
      if(!document.hidden){if(t===last){stall+=1;if(stall>240)finish({err:'stall'})}else stall=0}last=t},1000/CFG.fps)})()})}
function convUi(){const o=$('tvS');if(!o)return null;const had=o.querySelector('.cv');if(had)had.remove();const w=o.querySelector('.wc');o.querySelectorAll('.vl button,.k,.mo,.md button').forEach(b=>b.disabled=true);
  const d=document.createElement('div');d.className='cv';d.innerHTML='<div class="pv"></div><p class="pt" role="status"></p><div class="pb"><i></i></div><p class="ph">'+T('다 될 때까지 이 화면을 켜 두세요')+'</p><button type="button" class="cn">'+T('취소')+'</button>';
  const em=o.querySelector('.em');if(em)em.hidden=true;w.insertBefore(d,o.querySelector('.vl')||em);const er=o.querySelector('.er');if(er)er.textContent='';
  const pt=d.querySelector('.pt'),bar=d.querySelector('.pb i');const pg=n=>{pt.textContent=T('TV용으로 바꾸는 중이에요… {p}%',{p:n});bar.style.width=n+'%'};pg(0);
  d.querySelector('.cn').onclick=e=>{e.stopPropagation();if(job)job.cancel()};return {box:d.querySelector('.pv'),pg}}
const log=(m)=>{try{window.CTWErr&&CTWErr.add('video',m,'tv-video')}catch(x){}};
let busy=false;
async function add(file){const v=st();if(busy)return;
  if(v.list.length>=MAX_N){openSheet(T('영상은 5편까지 넣을 수 있어요. 하나를 지우고 다시 골라 주세요.'));return}
  if(file.size>CFG.maxIn){openSheet(T('파일이 너무 커요. 500MB 이하 영상으로 골라 주세요.'));return}
  busy=true;try{await add2(file,v)}finally{busy=false;job=null}}
async function add2(file,v){
  openSheet(T('영상을 확인하는 중이에요…'));
  let info=null;try{info=await mp4Info(file)}catch(e){}
  const p=await probe(file),what=(file.type||'?')+' '+mb(file.size)+'MB'+(info&&info.codec?' '+info.codec:'');
  /* 폰이 화면 밖 영상을 안 불러와서 시간만 지난 경우: 보이는 자리에 놓고 틀어 보면서 한 번 더 기다려요 */
  let ui=null;
  if(p.err==='timeout'&&info&&info.dur){ui=convUi();if(ui){ui.box.appendChild(p.el);try{p.el.play().catch(()=>{})}catch(e){}
    await new Promise(r=>{let n=0;const t=setInterval(()=>{if(p.el.videoWidth||p.el.error||++n>40){clearInterval(t);r()}},200)});
    if(p.el.videoWidth){p.err=null;p.dur=isFinite(p.el.duration)?p.el.duration:0;try{p.el.pause()}catch(e){}}}}
  /* 안 들어갈 때 이유와 함께 영상 정보도 보여 줘요(2026-12-18 지희, 테스터 "10초짜리 영상이 안 올라가요": 화면을 찍어 보내면 바로 원인을 알 수 있게) */
  const dsec=Math.round(((p.dur||(info&&info.dur)||0))*10)/10,detail='\n'+T('영상 정보: {a}',{a:[(file.type||'').replace('video/','')||T('형식 모름'),mb(file.size)+'MB',dsec?T('{n}초',{n:dsec}):'',info&&info.codec?info.codec:''].filter(Boolean).join(' · ')});
  if(p.err){drop(p);log('영상 열기 실패('+p.err+(p.code?' '+p.code:'')+'): '+what);
    openSheet(T(info&&isHevc(info.codec)?'고효율(HEVC) 영상이라 이 폰에서 열 수 없어요. 카메라 설정에서 고효율 동영상을 끄고 찍은 영상으로 골라 주세요.':'이 폰에서 열 수 없는 영상이에요. 다른 영상으로 골라 주세요.')+detail);return}
  const dur=p.dur||(info&&info.dur)||0,lim=CFG.sec+.5;
  const plain=!ui&&file.size<=CFG.keepB&&dur&&dur<=lim&&(/webm/.test(file.type)||(info&&info.codec==='avc1'));
  let blob=file,th='',out=dur;
  if(plain){th=await quickThumb(p,dur)}
  else{const len=Math.min(dur||CFG.sec,CFG.sec);if(!ui)ui=convUi();const r=await convert(p,len,ui);
    if(r.cancel){drop(p);openSheet(T('영상 넣기를 취소했어요.'));return}
    if(r.err){drop(p);log('TV용 변환 실패('+r.err+'): '+what);openSheet(T(r.err==='norec'?'이 폰(브라우저)은 큰 영상을 TV용으로 바꾸는 기능이 없어요. 15초·4MB 이하의 일반(H.264) 영상은 그대로 넣을 수 있어요.':r.err==='stall'||r.err==='play'?'영상이 재생되다 멈춰서 TV용으로 바꾸지 못했어요. 화면을 켜 둔 채로 다시 해 보거나 다른 영상으로 골라 주세요.':'영상을 TV용으로 바꾸지 못했어요. 다시 해 보거나 다른 영상으로 골라 주세요.')+detail);return}
    blob=r.blob;th=r.th;out=r.dur}
  drop(p);
  if(blob.size>MAX_B){openSheet(T('이 영상은 {mb}MB라서 넣을 수 없어요. 10MB 이하로 골라 주세요.',{mb:mb(blob.size)}));return}
  const used=v.list.reduce((a,x)=>a+(x.size||0),0);
  if(used+blob.size>MAX_ALL){openSheet(T('영상은 모두 합쳐 30MB까지 넣을 수 있어요. 하나를 지우고 다시 골라 주세요.'));return}
  const id='tv_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  try{await put(id,blob)}catch(e){log('영상 저장 실패: '+(e&&e.name||e));openSheet(T('저장 공간이 부족해서 영상을 넣지 못했어요. 원래 영상은 그대로예요.'));return}
  if(th)try{await put(id+':th',th)}catch(e){}
  v.list.push({id,name:String(file.name||'').slice(0,60),dur:Math.round(out*10)/10,size:blob.size,at:Date.now()});sel=id;
  if(!v.cur)v.cur=id;save();await load();
  const cut=!plain&&dur>lim;
  openSheet(T(v.cur===id?'넣었어요. TV에서 틀고 있어요':'넣었어요. [선택한 영상 재생]을 누르면 TV에 나와요')+(cut?' '+T('(앞 15초만 넣었어요)'):''),1)}

function boot(){if(!$('tvv')||!window.CTWRoom||!window.CTWRoom.ready){setTimeout(boot,300);return}
  const sc=document.createElement('style');sc.textContent=CSS;document.head.appendChild(sc);
  frameUi();if(!tvUi())return;load();
  document.addEventListener('visibilitychange',()=>tick());setInterval(()=>tick(),900)}
boot();
window.CTWTv={open:openSheet,add,list:()=>st().list,reload:load,playing:()=>pid,next,cfg:CFG,_get:get,_info:mp4Info};
})();
