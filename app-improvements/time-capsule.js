/* 타임캡슐: 미래의 나에게 편지 (동생 시안·그림, 지희와 정한 것 반영)
   - 방 소품 '타임캡슐 병'(px tcp, 처음엔 창고에). 편지가 없으면 빈 병, 있으면 캡슐 병 그림.
   - 쓰기 → 열 날짜 고르기(1주·한 달·100일·1년·직접) → 봉인: 캡슐이 병에 쏙, 병이 살짝 흔들리고 별빛.
   - 열 날짜(폰 날짜 기준)가 되면 병 위에 "캡슐을 여는 날이에요!", 그날 처음 앱을 열면 천사 인형도 알려줘요.
   - 열면 껍데기가 갈라지고 편지가 펼쳐져요. 다 읽고 [답장 쓰기]로 다음 미래의 나에게.
   - 잠금: lock.js의 '타임캡슐' (처음 열 때 한 번 물어봐요).
   - 저장: localStorage 'geulmoum.capsule.v1' = {v:1,list:[{id,title,body,at,open:'YYYY-MM-DD',opened,re}]}.
     geulmoum.* 키라 백업 파일에 같이 들어가요. 편지 100통, 한 통 3,000자. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const T=(s,v)=>(window.T?window.T(s,v):(v?String(s).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):s));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='geulmoum.capsule.v1',MAX=100,MAXC=3000,IMG='capsule/';
let calm=false;try{calm=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}

/* ---------- 저장 ---------- */
let rawC=null,objC=null;
function load(){try{const raw=localStorage.getItem(KEY)||'null';if(raw!==rawC){rawC=raw;objC=JSON.parse(raw)}if(objC&&Array.isArray(objC.list))return JSON.parse(rawC)}catch(e){}return {v:1,list:[]}}
/* 1초마다 확인할 때는 다시 읽지 않고 같은 걸 써요 */
function peek(){try{const raw=localStorage.getItem(KEY)||'null';if(raw!==rawC){rawC=raw;objC=JSON.parse(raw)}if(objC&&Array.isArray(objC.list))return objC}catch(e){}return {v:1,list:[]}}
function store(d){try{localStorage.setItem(KEY,JSON.stringify(d));return true}catch(e){try{window.dispatchEvent(new CustomEvent('ctw:save',{detail:{ok:false,k:'capsule'}}))}catch(x){}return false}}
const P2=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+P2(d.getMonth()+1)+'-'+P2(d.getDate());
const today=()=>ymd(new Date());
const plus=(days,months,years)=>{const d=new Date();d.setHours(12,0,0,0);if(years)d.setFullYear(d.getFullYear()+years);if(months)d.setMonth(d.getMonth()+months);if(days)d.setDate(d.getDate()+days);return ymd(d)};
const dayN=s=>{const [y,m,d]=s.split('-').map(Number);return Math.round(new Date(y,m-1,d,12).getTime()/864e5)};
const dleft=s=>dayN(s)-dayN(today());
const showDate=s=>{try{const [y,m,d]=s.split('-').map(Number);if(window.CTWI18N)return CTWI18N.date(new Date(y,m-1,d),{year:'numeric',month:'long',day:'numeric'})}catch(e){}return s.replace(/-/g,'.')};
const due=d=>d.list.filter(x=>!x.opened&&x.open<=today());
const sealed=d=>d.list.filter(x=>!x.opened);

/* ---------- 모양 ---------- */
const CSS=`#tcp::before{content:attr(data-bubble);display:none;position:absolute;left:50%;bottom:calc(100% + 10px);transform:translateX(-50%);white-space:nowrap;padding:6px 12px;border-radius:16px;background:#fffaf3;border:2px solid #5a4444;color:#4a3b36;font:400 15px "Gamja Flower",sans-serif;box-shadow:0 4px 10px rgba(70,50,40,.15);pointer-events:none;z-index:3;animation:tcBob 2.4s ease-in-out infinite}
#tcp.due::before{display:block}.fedit #tcp::before{display:none!important}
@keyframes tcBob{50%{transform:translate(-50%,-3px)}}
#tcS{position:fixed;inset:0;z-index:99975;background:rgba(80,60,70,.25);display:flex;align-items:flex-end;justify-content:center;font-family:"Gamja Flower",sans-serif}
#tcS .wc{position:relative;width:100%;max-width:440px;max-height:94dvh;overflow-y:auto;background:#fffaf3;border:2.5px solid #5a4444;border-bottom:0;border-radius:22px 22px 0 0;padding:14px 16px calc(18px + env(safe-area-inset-bottom,0px));box-sizing:border-box;color:#4a3b36}
#tcS .hd{position:relative;display:flex;align-items:center;justify-content:center;min-height:38px;margin:0 0 8px}
#tcS h3{margin:0;font-weight:400;font-size:25px;text-align:center}
#tcS .x,#tcS .bk{position:absolute;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;border:1.5px solid #e6cfd8;background:#fff;color:#8a7a74;padding:0;font-size:15px}
#tcS .x{right:0}#tcS .bk{left:0;font-size:20px}
#tcS .top{display:flex;align-items:center;gap:12px;margin:2px 0 12px}
#tcS .top img{width:74px;height:auto;flex:none}
#tcS .top p{margin:0;font-size:16px;line-height:1.5;color:#6e5f58}
#tcS .due{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:14px;background:#fff1d9;border:1.5px solid #e8c27a;margin:0 0 12px;font-size:17px}
#tcS .k{display:block;width:100%;min-height:50px;border:0;border-radius:25px;background:#6b4b3e;color:#fff;font:400 20px "Gamja Flower",sans-serif}
#tcS .k:disabled{opacity:.45}
#tcS .k2{min-height:40px;padding:0 16px;border-radius:20px;border:0;background:#c98a3a;color:#fff;font:400 17px "Gamja Flower",sans-serif;flex:none}
#tcS .ln{margin:14px 0 4px;font-size:15px;color:#8a7a74}
#tcS .it{display:flex;align-items:center;gap:10px;width:100%;text-align:left;min-height:52px;padding:8px 10px;margin:0 0 6px;border-radius:12px;border:1.5px solid #ead8d0;background:#fff;color:#4a3b36;font:400 17px "Gamja Flower",sans-serif}
#tcS .it img{width:30px;height:30px;object-fit:contain;flex:none}
#tcS .it span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tcS .it small{flex:none;font-size:14px;color:#8a7a74}
#tcS .it.ready{border-color:#e8c27a;background:#fff8ea}#tcS .it.ready small{color:#b0702a}
#tcS .em{text-align:center;color:#a8958c;font-size:16px;margin:16px 0}
#tcS .wn{margin:10px 0 0;font-size:13px;line-height:1.45;color:#8a7a74;text-align:center}
#tcS input[type=text],#tcS textarea,#tcS input[type=date]{width:100%;box-sizing:border-box;border:1.5px solid #e2d3ca;border-radius:12px;background:#fff;padding:10px 12px;font:400 18px "Gamja Flower",sans-serif;color:#4a3b36}
#tcS textarea{min-height:180px;resize:vertical;line-height:1.55;margin-top:8px}
#tcS .cnt{text-align:right;font-size:13px;color:#a8958c;margin:2px 2px 8px}
#tcS .qd{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 8px}
#tcS .qd button{min-height:38px;padding:0 12px;border-radius:19px;border:1.5px solid #e2d3ca;background:#fff;color:#6e5650;font:400 16px "Gamja Flower",sans-serif}
#tcS .qd button.on{background:#6b4b3e;border-color:#6b4b3e;color:#fff}
#tcS .when{font-size:16px;color:#6e5f58;margin:0 0 12px}
#tcS .er{color:#c9442c;font-size:15px;margin:0 0 8px;text-align:center}#tcS .er:empty{display:none}
#tcS .lt{white-space:pre-wrap;word-break:keep-all;line-height:1.7;font-size:19px;background:#fffdf6 repeating-linear-gradient(transparent 0 31px,#f0e4d6 31px 32px);border:1.5px solid #ead8d0;border-radius:12px;padding:12px 14px;margin:6px 0 12px;min-height:120px}
#tcS .meta{font-size:15px;color:#8a7a74;text-align:center;margin:0 0 4px}
#tcS .bt{display:flex;gap:8px}#tcS .bt button{flex:1}
#tcS .o{min-height:46px;border-radius:23px;border:1.5px solid #4a3b36;background:#fff;color:#4a3b36;font:400 18px "Gamja Flower",sans-serif}
#tcS .del{display:block;margin:12px auto 0;border:0;background:none;color:#b58f8f;text-decoration:underline;font:400 15px "Gamja Flower",sans-serif}
/* 연출 */
#tcS .an{position:relative;width:220px;height:240px;margin:6px auto 4px}
#tcS .an img{position:absolute;left:50%;transform:translateX(-50%)}
#tcS .an .jar{bottom:0;width:150px;transform-origin:50% 100%}
#tcS .an .lid{width:118px;top:44px;opacity:0}
#tcS .an .cap{width:46px;top:-10px}
#tcS .an .sp{width:110px;top:10px;opacity:0}
#tcS .an.seal .cap{animation:tcDrop .65s cubic-bezier(.55,0,1,.6) forwards}
#tcS .an.seal .lid{animation:tcLid .3s .7s ease-out forwards}
#tcS .an.seal .jarw{animation:tcShake .45s 1.05s ease-in-out}
#tcS .an.seal .sp,#tcS .an.open .sp{animation:tcSp .6s 1.05s ease-out forwards}
#tcS .an .jarw{position:absolute;inset:0;transform-origin:50% 100%}
@keyframes tcDrop{to{top:150px}}
@keyframes tcLid{from{opacity:0;top:4px}to{opacity:1;top:44px}}
@keyframes tcShake{25%{transform:rotate(-4deg)}50%{transform:rotate(3deg)}75%{transform:rotate(-1.5deg)}}
@keyframes tcSp{0%{opacity:0;transform:translateX(-50%) scale(.6)}40%{opacity:1}100%{opacity:0;transform:translateX(-50%) scale(1.15)}}
#tcS .an .c1{width:120px;top:60px;transform-origin:50% 100%}
#tcS .an .sl,#tcS .an .sr{width:92px;top:70px;opacity:0}
#tcS .an .lf{width:170px;top:80px;opacity:0}
#tcS .an.open .c1{animation:tcShake .45s ease-in-out,tcHide .01s .5s forwards}
#tcS .an.open .sl{animation:tcSl .6s .5s ease-out forwards}
#tcS .an.open .sr{animation:tcSr .6s .5s ease-out forwards}
#tcS .an.open .lf{animation:tcLf .6s .65s ease-out forwards}
@keyframes tcHide{to{opacity:0}}
@keyframes tcSl{0%{opacity:1;transform:translateX(-80%)}100%{opacity:1;transform:translateX(-150%) rotate(-25deg)}}
@keyframes tcSr{0%{opacity:1;transform:translateX(-20%)}100%{opacity:1;transform:translateX(50%) rotate(25deg)}}
@keyframes tcLf{0%{opacity:0;transform:translateX(-50%) scale(.3)}100%{opacity:1;transform:translateX(-50%) scale(1)}}
@media (prefers-reduced-motion:reduce){#tcS .an *{animation-duration:.01s!important;animation-delay:0s!important}}`;

/* ---------- 방의 병 ---------- */
/* 폭닥고양이 방은 그림을 새로 바꿔서(2026-12-17) 주소 끝 ?v=N을 같이 붙여요 */
const ivq=file=>{const A=window.CTWRoom,k=file.replace(/\.png$/,'');const M=A&&!A.XK&&({cat:window.CTW_IV3,sage:window.CTW_IV4})[A.LK];return M&&M[k]?'?v='+M[k]:''};
const dirOf=()=>{const A=window.CTWRoom;return (A&&A.XK&&A.XK.dir)||({sage:'room4/',bw:'room2/',cat:'room3/'})[A&&A.LK]||'room4/'};
function applyJar(){const A=window.CTWRoom;if(!A||!A.ready)return;const f=A.L.find(x=>x.k==='capsule');const d=peek(),n=sealed(d).length,dn=due(d).length,h=$('tcp');
  /* 창고에 있으면 그림을 바꾸지 않아요 (안 보이는 그림을 받지 않게) */if(f&&!A.hid(f)){const im=f.el&&(f.el.tagName==='IMG'?f.el:f.el.querySelector('img')),file=(n?'capsule':'capsule-empty')+'.png',q=ivq(file);if(im&&!String(im.getAttribute('src')||'').split('?')[0].endsWith('/'+file)){im.src=dirOf()+file+q;f.src=dirOf()+file+q}}
  if(h){h.classList.toggle('due',dn>0);h.dataset.bubble=T('캡슐을 여는 날이에요!');h.setAttribute('aria-label',T('타임캡슐')+(n?' · '+T('캡슐 {n}개',{n}):'')+(dn?' · '+T('캡슐을 여는 날이에요!'):''))}
  dollTell(dn)}
/* 그날 처음 앱을 열면 천사 인형이 알려줘요 (하루에 한 번) */
let hiB=null,hiT=0;
function dollTell(dn){const day=today();let told='';try{told=localStorage.getItem('ctw.capsule.told')||''}catch(e){}
  if(!dn||told===day){if(hiB){hiB.remove();hiB=null}return}
  const A=window.CTWRoom,f=A&&A.ready&&A.L.find(q=>q.k==='doll'),sub=$('sub');
  if(!hiB){hiB=document.createElement('div');hiB.className='ctw-dollhi';hiB.setAttribute('role','status');hiB.style.pointerEvents='auto';hiB.style.cursor='pointer';document.body.appendChild(hiB);
    hiB.addEventListener('click',()=>{markTold();open()})}
  hiB.innerHTML=esc(T('오늘 열 캡슐이 있어요!'))+'<br>'+esc(T(A&&A.L.find(q=>q.k==='capsule'&&!A.hid(q))?'타임캡슐 병을 눌러 보세요♡':'창고에서 타임캡슐 병을 꺼내 보세요♡'));
  const off=!f||A.edit||A.hid(f)||(sub&&!sub.hidden)||$('tcS')||$('fuS')||R.dollHi||document.documentElement.classList.contains('ctw-onb');
  if(off){hiB.style.display='none';return}
  const r=f.el.getBoundingClientRect();if(!r.width){hiB.style.display='none';return}
  hiB.style.display='';const W=hiB.offsetWidth,h=hiB.offsetHeight,cx=Math.max(10+W/2,Math.min(innerWidth-10-W/2,r.left+r.width/2));
  hiB.style.left=(cx-W/2)+'px';hiB.style.top=Math.max(8,r.top-h-12)+'px';hiB.style.setProperty('--ax',(r.left+r.width/2-(cx-W/2))+'px')}
function markTold(){try{localStorage.setItem('ctw.capsule.told',today())}catch(e){}if(hiB){hiB.remove();hiB=null}}

/* ---------- 창 ---------- */
let view='main';
function sheet(html){let o=$('tcS');if(!o){o=document.createElement('div');o.id='tcS';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',T('타임캡슐'));document.body.appendChild(o);
    o.addEventListener('click',e=>{if(e.target===o){close();return}act(e)})}
  o.innerHTML='<div class="wc">'+html+'</div>';try{window.CTWI18N&&CTWI18N.translate()}catch(e){}return o}
function close(){const o=$('tcS');if(o)o.remove();applyJar()}
const HD=(title,back)=>'<div class="hd">'+(back?'<button type="button" class="bk" data-a="main" aria-label="'+esc(T('뒤로'))+'">‹</button>':'')+'<h3>'+esc(title)+'</h3><button type="button" class="x" data-a="x" aria-label="'+esc(T('닫기'))+'">✕</button></div>';
function open(){const go=()=>{markTold();main()};try{if(window.CTWLock&&CTWLock.gate){CTWLock.gate('capsule',go);return}}catch(e){}go()}
function main(msg){view='main';const d=load(),dn=due(d),s=sealed(d).filter(x=>x.open>today()).sort((a,b)=>a.open<b.open?-1:1),op=d.list.filter(x=>x.opened).sort((a,b)=>b.opened-a.opened);
  const item=(x,cls,right)=>'<button type="button" class="it '+cls+'" data-id="'+x.id+'"><img src="'+IMG+(x.opened?'letter-unfold.png':'capsule-closed.png')+'" alt=""><span>'+esc(x.title||T('제목 없는 편지'))+'</span><small>'+esc(right)+'</small></button>';
  sheet(HD(T('타임캡슐'))+
    '<div class="top"><img src="'+dirOf()+(sealed(d).length?'capsule':'capsule-empty')+'.png'+ivq(sealed(d).length?'capsule.png':'capsule-empty.png')+'" alt=""><p>'+esc(T('미래의 나에게 편지를 보내요. 정한 날이 되면 캡슐을 열 수 있어요.'))+'<br><b>'+esc(T('캡슐 {n}개',{n:sealed(d).length}))+'</b> · '+esc(T('열어 본 편지 {n}통',{n:op.length}))+'</p></div>'+
    (msg?'<p class="er" style="color:#5f7f5a">'+esc(msg)+'</p>':'')+
    (dn.length?'<div class="due"><span>🎉 '+esc(T('오늘 열 수 있는 캡슐이 {n}개 있어요',{n:dn.length}))+'</span><button type="button" class="k2" data-a="open1" data-id="'+dn[0].id+'">'+esc(T('열기'))+'</button></div>':'')+
    '<button type="button" class="k" data-a="write"'+(d.list.length>=MAX?' disabled':'')+'>✉ '+esc(T('미래의 나에게 편지 쓰기'))+'</button>'+
    (d.list.length>=MAX?'<p class="wn">'+esc(T('편지는 100통까지 보관할 수 있어요. 열어 본 편지를 지우면 다시 쓸 수 있어요.'))+'</p>':'')+
    (dn.length>1?'<p class="ln">'+esc(T('열 수 있어요'))+'</p>'+dn.map(x=>item(x,'ready',T('열 수 있어요'))).join(''):'')+
    (s.length?'<p class="ln">'+esc(T('기다리는 캡슐'))+'</p>'+s.map(x=>item(x,'',T('D-{n}',{n:dleft(x.open)}))).join(''):'')+
    (op.length?'<p class="ln">'+esc(T('열어 본 편지'))+'</p>'+op.map(x=>item(x,'',showDate(x.open))).join(''):'')+
    (!d.list.length?'<p class="em">'+esc(T('아직 보낸 캡슐이 없어요'))+'</p>':'')+
    '<p class="wn">'+esc(T('편지는 이 폰에 저장되고 백업 파일에도 들어가요. 폰 날짜를 기준으로 열려요.'))+'</p>')}
let draft={title:'',body:'',open:'',re:''};
function write(re){view='write';const d=load();if(re){const r=d.list.find(x=>x.id===re);draft={title:r&&r.title?T('답장')+': '+r.title:T('답장'),body:'',open:'',re}}else if(!draft.re&&!draft.body)draft={title:'',body:'',open:'',re:''};
  const Q=[['w',T('1주 뒤'),plus(7)],['m',T('한 달 뒤'),plus(0,1)],['h',T('100일 뒤'),plus(100)],['y',T('1년 뒤'),plus(0,0,1)]];
  sheet(HD(T('미래의 나에게'),1)+
    '<input type="text" id="tcT" maxlength="40" placeholder="'+esc(T('제목 (없어도 돼요)'))+'" value="'+esc(draft.title)+'">'+
    '<textarea id="tcB" maxlength="'+MAXC+'" placeholder="'+esc(T('미래의 나에게 하고 싶은 말을 적어 보세요'))+'">'+esc(draft.body)+'</textarea><div class="cnt" id="tcC">'+draft.body.length+' / '+MAXC+'</div>'+
    '<p class="ln" style="margin-top:4px">'+esc(T('언제 열까요?'))+'</p><div class="qd">'+Q.map(q=>'<button type="button" data-q="'+q[2]+'"'+(draft.open===q[2]?' class="on"':'')+'>'+esc(q[1])+'</button>').join('')+'<button type="button" data-a="pick"'+(draft.open&&!Q.some(q=>q[2]===draft.open)?' class="on"':'')+'>'+esc(T('직접 고르기'))+'</button></div>'+
    '<input type="date" id="tcD" min="'+plus(1)+'" value="'+(draft.open||'')+'" style="display:'+(draft.open&&!Q.some(q=>q[2]===draft.open)?'block':'none')+'">'+
    '<p class="when" id="tcW">'+whenText()+'</p><p class="er" id="tcE"></p>'+
    '<button type="button" class="k" data-a="seal">'+esc(T('봉인하기'))+'</button>'+
    '<p class="wn">'+esc(T('봉인하면 열 날짜 전에는 내용을 볼 수 없어요. 이 폰에 저장되고 백업 파일에도 들어가요.'))+'</p>');
  const o=$('tcS'),b=$('tcB'),t=$('tcT'),dt=$('tcD');
  b.addEventListener('input',()=>{draft.body=b.value;$('tcC').textContent=b.value.length+' / '+MAXC});t.addEventListener('input',()=>{draft.title=t.value});
  dt.addEventListener('change',()=>{draft.open=dt.value;$('tcW').textContent=whenText()});
  if(!re)setTimeout(()=>{try{b.focus()}catch(e){}},80)}
function whenText(){if(!draft.open)return T('열 날짜를 골라 주세요');return T('{d}에 열려요 (D-{n})',{d:showDate(draft.open),n:dleft(draft.open)})}
function seal(){const e=$('tcE'),body=(draft.body||'').trim();
  if(!body){e.textContent=T('편지 내용을 적어 주세요');return}
  if(!draft.open||draft.open<=today()){e.textContent=T('열 날짜는 내일부터 고를 수 있어요');return}
  /* 한도 확인과 저장을 한 번에 */
  const d=load();if(d.list.length>=MAX){e.textContent=T('편지는 100통까지 보관할 수 있어요. 열어 본 편지를 지우면 다시 쓸 수 있어요.');return}
  const L={id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),title:(draft.title||'').trim().slice(0,40),body:body.slice(0,MAXC),at:Date.now(),open:draft.open,opened:0};if(draft.re)L.re=draft.re;
  d.list.push(L);if(!store(d)){e.textContent=T('저장하지 못했어요. 저장 공간을 확인해 주세요. 쓴 내용은 그대로 있어요.');return}
  const when=showDate(L.open);draft={title:'',body:'',open:'',re:''};applyJar();
  anim('seal',()=>main(T('봉인했어요! {d}에 만나요',{d:when})))}
/* 연출: 봉인(캡슐이 병에 쏙) / 열기(껍데기가 갈라지고 편지가 펼쳐져요) */
function anim(kind,done){view='anim';const seal=kind==='seal';
  sheet(HD(T(seal?'봉인하는 중…':'캡슐을 여는 중…'))+'<div class="an '+kind+'">'+(seal?
    '<div class="jarw"><img class="jar" src="'+IMG+'jar-open.png" alt=""><img class="lid" src="'+IMG+'lid.png" alt=""></div><img class="cap" src="'+IMG+'capsule-closed.png" alt="">':
    '<img class="c1" src="'+IMG+'capsule-closed.png" alt=""><img class="sl" src="'+IMG+'shell-left.png" alt=""><img class="sr" src="'+IMG+'shell-right.png" alt=""><img class="lf" src="'+IMG+'letter-unfold.png" alt="">')+
    '<img class="sp" src="'+IMG+'sparkles.png" alt=""></div>');
  try{navigator.vibrate&&!calm&&navigator.vibrate(seal?[0,20,700,30]:[0,30])}catch(e){}
  setTimeout(done,calm?250:seal?1750:1450)}
function read(id){view='read';const d=load(),x=d.list.find(q=>q.id===id);if(!x){main();return}
  if(!x.opened&&x.open>today()){/* 아직: 내용은 안 보여줘요 */
    sheet(HD(T('기다리는 캡슐'),1)+'<div class="an"><img class="c1" src="'+IMG+'capsule-closed.png" alt="" style="top:40px"></div><p class="meta">'+esc(x.title||T('제목 없는 편지'))+'</p><p class="when" style="text-align:center">'+esc(T('{d}에 열려요 (D-{n})',{d:showDate(x.open),n:dleft(x.open)}))+'<br>'+esc(T('아직 열 수 없어요. 그날까지 기다려 주세요.'))+'</p>'+
      '<button type="button" class="o" style="width:100%" data-a="main">'+esc(T('목록으로'))+'</button><button type="button" class="del" data-a="del" data-id="'+x.id+'">'+esc(T('이 캡슐 지우기'))+'</button>');return}
  const show=()=>{const at=new Date(x.at);sheet(HD(x.title||T('제목 없는 편지'),1)+'<p class="meta">'+esc(T('{d}에 쓴 편지',{d:showDate(ymd(at))}))+' · '+esc(T('{d}에 열었어요',{d:showDate(ymd(new Date(x.opened||Date.now())))}))+'</p>'+
    '<div class="lt">'+esc(x.body)+'</div><div class="bt"><button type="button" class="o" data-a="main">'+esc(T('목록으로'))+'</button><button type="button" class="k" data-a="reply" data-id="'+x.id+'">✉ '+esc(T('답장 쓰기'))+'</button></div>'+
    '<button type="button" class="del" data-a="del" data-id="'+x.id+'">'+esc(T('이 편지 지우기'))+'</button>')};
  if(!x.opened){x.opened=Date.now();if(!store(d)){x.opened=0}applyJar();anim('open',show)}else show()}
function del(id){if(!confirm(T('이 편지를 지울까요? 지우면 되돌릴 수 없어요.')))return;const d=load();d.list=d.list.filter(x=>x.id!==id);store(d);applyJar();main(T('지웠어요'))}
function act(e){const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.q){draft.open=b.dataset.q;$('tcS').querySelectorAll('.qd button').forEach(x=>x.classList.toggle('on',x===b));$('tcD').style.display='none';$('tcD').value=draft.open;$('tcW').textContent=whenText();return}
  const a=b.dataset.a;
  if(a==='x'){close();return}if(a==='main'){main();return}if(a==='write'){draft={title:'',body:'',open:'',re:''};write();return}
  if(a==='pick'){$('tcS').querySelectorAll('.qd button').forEach(x=>x.classList.toggle('on',x===b));const dt=$('tcD');dt.style.display='block';try{dt.showPicker&&dt.showPicker()}catch(x){}try{dt.focus()}catch(x){}return}
  if(a==='seal'){seal();return}if(a==='reply'){write(b.dataset.id);return}if(a==='del'){del(b.dataset.id);return}
  if(a==='open1'){read(b.dataset.id);return}
  if(b.dataset.id&&b.classList.contains('it')){read(b.dataset.id)}}

/* ---------- 시작 ---------- */
function boot(){if(!$('tcp')||!window.CTWRoom||!CTWRoom.ready){setTimeout(boot,400);return}
  const sc=document.createElement('style');sc.textContent=CSS;document.head.appendChild(sc);
  $('tcp').addEventListener('click',e=>{e.stopPropagation();open()});
  applyJar();setInterval(applyJar,1000);/* 자정이 지나거나 앱으로 돌아오면 다시 확인 (1초마다 가볍게) */
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)applyJar()})}
boot();
window.CTWCapsule={open,list:()=>load().list,due:()=>due(load()),apply:applyJar,_today:today};
})();
