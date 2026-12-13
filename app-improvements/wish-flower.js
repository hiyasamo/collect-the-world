/* 바람꽃 화분 (2026-12 지희 기획, 그림: 동생)
   - 바람을 하나 적을 때마다 씨앗 봉투 5개 중 하나를 골라 심어요. 하루 최대 3번, 한 화분에 씨앗 50개(꽃마다 10개).
   - 봉투는 무늬만 달라요. 봉투마다 어떤 꽃인지는 화분을 시작할 때 무작위로 정해지고, 꽃이 활짝 피기 전까지는 몰라요.
   - 꽃 5종(라벤더·튤립·데이지·수국·은방울꽃)은 씨앗 10개 동안 7단계 그림(wishflower/<꽃>-1~7.png)으로 자라요.
   - 다섯 꽃이 다 피면 그동안 적은 바람이 엔딩 크레딧으로 흐르고, 「피운 꽃 화분」을 방 소품으로 받아요.
   - 저장: R.wf = {cur:{st:시작일, mp:[봉투→꽃], s:[{d:날짜, t:바람, p:봉투}]}, done:[{st, en, mp, s}]}
     (예전 바람 씨앗 기록 R.wish는 지우지 않고 그대로 둬요. 화면에서만 뺐어요.)
   - 방 소품: 바람꽃 화분(k wishpot, 누르는 자리 #wsp), 피운 꽃 화분(k wfdone, #wfd).
     화분 그림은 스킨 폴더의 wishpot-pot.png(동생 그림 340×240)에 꽃을 얹어 캔버스로 그려요. 흑백 방(room2)은 wishflower/bw/. */
(function(){
'use strict';
if(typeof R==='undefined')return;
const $=id=>document.getElementById(id);
const T=(s,v)=>(window.T?window.T(s,v):String(s).replace(/\{(\w+)\}/g,(m,k)=>v&&v[k]!=null?v[k]:m));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FL=['lavender','tulip','daisy','hydrangea','lily'],NAME=['라벤더','튤립','데이지','수국','은방울꽃'];
const PER=10,DAY=3,TOTAL=FL.length*PER;
/* 씨앗 개수(0~10) → 그림 단계(1~7)와 그 단계 안에서의 크기 */
const STG=[0,1,2,3,3,4,4,5,5,6,7],SUB=[0,1,1,.9,1,.92,1,.92,1,1,1];
/* 동생 README의 흙 자리(원본 픽셀): 이 구간 안쪽에 다섯 꽃을 같은 간격으로 심어요 */
const SOIL={room2:{y:138,left:30,right:308},room3:{y:136,left:19,right:320},room4:{y:137,left:19,right:320},room4t:{y:123,left:19,right:320},room6:{y:111,left:19,right:320},room6t:{y:128,left:24,right:317},room7:{y:113,left:48,right:294},room9:{y:138,left:19,right:320}};
const CW=340,CH=528,HEAD=288,SC=.72,DY=[0,3,-1,3,1],DRAW=[0,4,1,3,2];
const KO=()=>!window.CTWI18N||!CTWI18N.lang||CTWI18N.lang==='ko';
const jo=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-0xAC00;return w+(c>=0&&c<11172&&c%28?a:b)};
const P2=n=>String(n).padStart(2,'0'),today=()=>{const d=new Date();return d.getFullYear()+'-'+P2(d.getMonth()+1)+'-'+P2(d.getDate())},dot=s=>String(s||'').replace(/-/g,'.');

/* ---------- 기록 ---------- */
function perm(){const a=[0,1,2,3,4];for(let i=4;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function D(){if(!R.wf||typeof R.wf!=='object')R.wf={};const w=R.wf;if(!Array.isArray(w.done))w.done=[];
  if(!w.cur||typeof w.cur!=='object'||!Array.isArray(w.cur.s)||!Array.isArray(w.cur.mp)||w.cur.mp.length!==5)w.cur={st:'',mp:perm(),s:[]};return w}
const seeds=()=>D().cur.s;
const packLeft=p=>PER-seeds().filter(x=>x.p===p).length;
function counts(cur){cur=cur||D().cur;const c=[0,0,0,0,0];cur.s.forEach(x=>{const f=cur.mp[x.p];if(f!=null&&c[f]<PER)c[f]++});return c}
const todayN=()=>seeds().filter(x=>x.d===today()).length;
const allDone=()=>counts().every(n=>n>=PER);

/* ---------- 그림 ---------- */
const room=()=>{const A=window.CTWRoom;return (A&&A.XK&&A.XK.dir)||({sage:'room4/',bw:'room2/',cat:'room3/'})[A&&A.LK]||'room4/'};
const skin=()=>room().replace(/\/$/,'');
const IM={};function img(src){if(!IM[src])IM[src]=new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});return IM[src]}
const flowerSrc=(f,st,bw)=>'wishflower/'+(bw?'bw/':'')+FL[f]+'-'+st+'.png';
function xs(sk){const s=SOIL[sk]||SOIL.room4,l=s.left+30,r=s.right-30;return [0,1,2,3,4].map(i=>l+(r-l)*i/4)}
/* 화분 + 꽃을 캔버스 하나에 그려요 (크기 340×528, k배) */
async function paint(cv,c,sk,k,top){sk=sk||skin();k=k||1;top=top||0;const bw=sk==='room2',s=SOIL[sk]||SOIL.room4,X=xs(sk);
  const pot=await img(sk+'/wishpot-pot.png');const fl=await Promise.all(c.map((n,i)=>n?img(flowerSrc(i,STG[n],bw)):null));
  cv.width=CW*k;cv.height=(CH-top)*k;const x=cv.getContext('2d');x.setTransform(k,0,0,k,0,-top*k);x.clearRect(0,0,CW,CH);
  if(pot)x.drawImage(pot,0,HEAD,CW,240);
  DRAW.forEach(i=>{const im=fl[i];if(!im)return;const z=SUB[c[i]],w=200*SC*z,h=400*SC*z;x.drawImage(im,X[i]-w/2,HEAD+s.y+6+DY[i]-h,w,h)});
  return cv}
/* 방 안의 화분 그림을 지금 자란 모습으로 바꿔요 (창고에 있으면 안 바꿔요) */
let lastKey='',blobUrl='';
async function applyPot(force){const A=window.CTWRoom;if(!A||!A.ready)return;const f=A.L.find(q=>q.k==='wishpot');if(!f||A.hid(f))return;
  const im=f.el&&(f.el.tagName==='IMG'?f.el:f.el.querySelector('img'));if(!im)return;
  const c=counts(),key=skin()+':'+c.join(','),empty=!c.some(Boolean);
  /* 창고에서 꺼내면 방 코드가 빈 화분 그림을 다시 넣어요: 그때도 다시 그려요 */
  if(!force&&key===lastKey&&(empty||im.src===blobUrl))return;lastKey=key;
  if(empty){if(blobUrl&&im.src===blobUrl)im.src=f.src||(room()+'wishpot.png');return}
  try{const cv=await paint(document.createElement('canvas'),c);cv.toBlob(b=>{if(!b)return;const u=URL.createObjectURL(b);im.src=u;if(blobUrl)setTimeout(((o)=>()=>URL.revokeObjectURL(o))(blobUrl),2000);blobUrl=u},'image/png')}catch(e){}}

/* ---------- 화면 ---------- */
const GF='"Gamja Flower",sans-serif';
{const st=document.createElement('style');st.textContent=`
#wfS{position:fixed;inset:0;z-index:9998;background:rgba(80,60,70,.28);display:flex;align-items:flex-end;justify-content:center;font-family:${GF}}
#wfS .wc{position:relative;width:100%;max-width:440px;max-height:94dvh;overflow:auto;background:#fffaf3;border-radius:22px 22px 0 0;padding:14px 16px calc(14px + env(safe-area-inset-bottom,0px));box-sizing:border-box;color:#4a3b36;text-align:center}
#wfS h3{margin:2px 0 0;padding:0 40px;font:400 26px ${GF}}
#wfS .sub{margin:0 0 4px;font-size:16px;color:#a8958c}
#wfS .x{position:absolute;right:12px;top:10px;width:38px;height:38px;border-radius:50%;border:1.6px solid #e6c4c4;background:#fff;color:#b58f8f;font-size:16px;padding:0}
#wfS canvas.big{width:min(62vw,240px);height:auto;display:block;margin:4px auto -2px}
#wfS .bl{font-size:15px;color:#8a7d74;margin:2px 0 8px;min-height:1.2em}
#wfS .pk{display:flex;gap:6px;justify-content:center;margin:4px 0 6px}
#wfS .pk button{width:62px;border:0;background:none;padding:4px 0;font:400 14px ${GF};color:#8a7d74;border-radius:12px}
#wfS .pk button img{display:block;width:48px;height:56px;margin:0 auto 2px;object-fit:contain}
#wfS .pk button.on{background:#eef3fb;box-shadow:inset 0 0 0 2px #6b94c9;color:#4a3b36}
#wfS .pk button:disabled{opacity:.35}
#wfS .hint{font-size:15px;color:#a8958c;margin:2px 0 6px}
#wfS textarea{width:100%;box-sizing:border-box;height:72px;font:400 19px ${GF};border:1.5px solid #ead8d0;border-radius:12px;padding:10px;background:#fff;color:#4a3b36;resize:none;outline:none}
#wfS .bt{display:flex;gap:10px;justify-content:center;margin-top:10px;flex-wrap:wrap}
#wfS .bt button{font:400 20px ${GF};border:2px solid #6b94c9;background:#fff;border-radius:14px;padding:6px 20px;color:#4a3b36;min-height:44px}
#wfS .bt button.pri{background:#6b94c9;color:#fff}
#wfS .ls button{display:flex;align-items:center;gap:10px;width:100%;font:400 18px ${GF};border:1.5px solid #ead8d0;background:#fff;border-radius:14px;padding:6px 12px;margin:6px 0;color:#4a3b36;text-align:left}
#wfS .ls img{width:54px;height:84px;object-fit:contain;flex:none}
.wfseed{position:absolute;pointer-events:none;z-index:45;width:12px;height:16px}
.wfdt{position:absolute;width:5px;height:5px;border-radius:50%;background:#8a6a4a;pointer-events:none;z-index:41;animation:wfdt .8s ease-out forwards}
@keyframes wfdt{0%{transform:translate(0,0);opacity:1}50%{transform:translate(calc(var(--dx)*.6),var(--dy));opacity:1}100%{transform:translate(var(--dx),4px);opacity:0}}
.wfsp{position:absolute;pointer-events:none;font-size:18px;text-shadow:0 0 6px #fff,0 0 12px currentColor;animation:wfsp 1.1s ease-out forwards;z-index:46}
@keyframes wfsp{0%{transform:scale(0) rotate(0);opacity:0}25%{opacity:1}100%{transform:scale(1.5) rotate(120deg) translate(var(--dx),var(--dy));opacity:0}}
.wfwob{animation:wfwob .9s ease-in-out;transform-origin:50% 95%}
@keyframes wfwob{0%,100%{transform:rotate(0)}20%{transform:rotate(-3deg)}45%{transform:rotate(2.5deg)}70%{transform:rotate(-1.5deg)}}
#wfB{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(60,50,56,.32);font-family:${GF}}
#wfB .card{position:relative;width:250px;padding:18px 10px 16px;border-radius:22px;background:#fffaf3;text-align:center;color:#4a3b36;box-shadow:0 12px 30px rgba(0,0,0,.18)}
#wfB .fl{position:relative;width:140px;height:230px;margin:0 auto}
#wfB .fl img{position:absolute;left:0;bottom:0;width:140px;height:280px;object-fit:contain;transform-origin:50% 100%}
#wfB .b6{animation:wfB6 1.1s ease-in forwards}
#wfB .b7{opacity:0;animation:wfB7 1.2s cubic-bezier(.3,1.6,.5,1) .75s forwards}
@keyframes wfB6{0%{transform:scale(1)}60%{transform:scale(1.04) rotate(-2deg)}100%{transform:scale(1.02);opacity:0}}
@keyframes wfB7{0%{opacity:0;transform:scale(.82) rotate(-4deg)}35%{opacity:1}70%{transform:scale(1.07) rotate(2deg)}100%{opacity:1;transform:scale(1) rotate(0)}}
#wfB h4{margin:6px 0 0;font:400 25px ${GF};opacity:0;animation:wfIn .5s ease 1.5s forwards}
#wfB p{margin:2px 0 0;font-size:16px;color:#a8958c;opacity:0;animation:wfIn .5s ease 1.7s forwards}
@keyframes wfIn{to{opacity:1}}
#wfB .sp{position:absolute;pointer-events:none;font-size:20px;opacity:0;animation:wfSp 1.2s ease-out forwards}
@keyframes wfSp{0%{opacity:0;transform:scale(.2)}30%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1.4) rotate(140deg)}}
#wfC{position:fixed;inset:0;z-index:9999;background:#2e2a35;color:#f3eadf;font-family:${GF};overflow:hidden;opacity:0;transition:opacity 1.2s}
#wfC.on{opacity:1}
#wfC .roll{position:absolute;left:0;right:0;top:100%;text-align:center;padding:0 24px;will-change:transform}
#wfC h2{font:400 36px ${GF};color:#ffd9ea;margin:0 0 30px}
#wfC .ln{font-size:24px;line-height:1.3;margin:0 0 28px}
#wfC .end{margin-top:50px;color:#cbbfd6;font-size:20px;line-height:1.8}
#wfC .end img{width:170px;height:auto;display:block;margin:0 auto 10px}
#wfC .end b{display:block;font-weight:400;font-size:24px;color:#ffd9ea;margin-top:6px}
#wfC .fd{position:absolute;left:0;right:0;height:110px;pointer-events:none;z-index:2}
#wfC .fd.t{top:0;background:linear-gradient(#2e2a35,rgba(46,42,53,0))}
#wfC .fd.b{bottom:0;height:calc(170px + env(safe-area-inset-bottom,0px));background:linear-gradient(rgba(46,42,53,0),#2e2a35 55%)}
#wfC .bt{position:absolute;left:0;right:0;bottom:calc(34px + env(safe-area-inset-bottom,0px));display:flex;justify-content:center;gap:10px;padding:0 12px;z-index:3}
#wfC .bt button{font:400 19px ${GF};white-space:nowrap;border:1.5px solid #f3eadf;background:#3a3542;color:#f3eadf;border-radius:14px;padding:6px 16px;min-height:44px}
#wfC .bt .vs{border-color:#ffd9ea;color:#ffd9ea;background:#4a3d4c}
@media (prefers-reduced-motion:reduce){#wfB .b6,#wfB .b7,#wfB h4,#wfB p,#wfB .sp{animation-duration:.01s!important;animation-delay:0s!important}.wfwob{animation:none}}`;document.head.appendChild(st)}

function close(){const o=$('wfS');if(o)o.remove()}
function sheet(html){close();const o=document.createElement('div');o.id='wfS';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',T('바람꽃 화분'));
  o.innerHTML='<div class="wc"><button type="button" class="x" aria-label="'+esc(T('닫기'))+'">✕</button>'+html+'</div>';
  o.addEventListener('click',e=>{if(e.target===o||e.target.closest('.x'))close()});document.body.appendChild(o);return o}
const bloomedNames=c=>c.map((n,i)=>n>=PER?T(NAME[i]):null).filter(Boolean);
let pick=-1;
async function open(){const w=D(),c=counts(),n=seeds().length,tn=todayN();
  if(allDone()){const o=sheet('<h3>'+esc(T('꽃이 다 피었어요 🌸'))+'</h3><p class="sub">'+esc(dot(w.cur.st)+' ~ '+dot(w.cur.en||today()))+'</p><canvas class="big"></canvas><div class="bt"><button type="button" class="pri" data-a="cr">'+esc(T('💐 크레딧 보고 화분 받기'))+'</button></div>');
    paint(o.querySelector('canvas'),c,null,2,104);o.querySelector('[data-a="cr"]').onclick=()=>{close();credits(w.cur,{give:true})};return}
  if(pick<0||packLeft(pick)<=0)pick=[0,1,2,3,4].find(p=>packLeft(p)>0);
  const full=tn>=DAY,bn=bloomedNames(c);
  const packs=[0,1,2,3,4].map(p=>{const left=packLeft(p);return '<button type="button" data-p="'+p+'"'+(left<=0?' disabled':'')+(p===pick&&left>0?' class="on"':'')+' aria-label="'+esc(T('씨앗 봉투 {n}',{n:p+1})+' · '+(left>0?T('남은 씨앗 {n}개',{n:left}):T('다 심었어요')))+'"><img src="wishflower/packet-'+(p+1)+'.png" alt="">'+esc(left>0?T('남은 {n}',{n:left}):T('다 심음'))+'</button>'}).join('');
  const o=sheet('<h3>'+esc(T('바람꽃 화분'))+'</h3><p class="sub">'+esc(T('씨앗 {n} / {t}',{n,t:TOTAL})+' · '+T('오늘 {n} / {m}',{n:tn,m:DAY}))+'</p>'
    +'<canvas class="big" role="img" aria-label="'+esc(T('바람꽃 화분'))+'"></canvas>'
    +'<p class="bl">'+esc(bn.length?T('핀 꽃: {f}',{f:bn.join(' · ')}):T('봉투를 골라 바람을 심어요 · 피기 전엔 무슨 꽃인지 몰라요'))+'</p>'
    +(full?'<p class="hint">'+esc(T('오늘은 씨앗을 다 심었어요. 내일 또 만나요 🌱'))+'</p>'
      :'<div class="pk" role="radiogroup" aria-label="'+esc(T('씨앗 봉투'))+'">'+packs+'</div><textarea maxlength="120" placeholder="'+esc(T('내가 바라는 것을 적어요…'))+'"></textarea><div class="bt"><button type="button" class="pri" data-a="ok">'+esc(T('🌱 심기'))+'</button></div>')
    +(w.done.length?'<div class="bt"><button type="button" data-a="past">'+esc(T('피운 꽃 화분 {n}개',{n:w.done.length}))+'</button></div>':''));
  paint(o.querySelector('canvas'),c,null,2,104);
  const ta=o.querySelector('textarea');if(ta){['keydown','keyup','input','compositionstart','compositionend'].forEach(t=>ta.addEventListener(t,ev=>ev.stopPropagation()));setTimeout(()=>{try{ta.focus({preventScroll:true})}catch(e){}},60)}
  o.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b&&!b.disabled){pick=+b.dataset.p;o.querySelectorAll('.pk button').forEach(x=>x.classList.toggle('on',x===b));return}
    const a=e.target.closest('[data-a]');if(!a)return;
    if(a.dataset.a==='past'){close();openPast();return}
    if(a.dataset.a==='ok'){const t=(ta.value||'').trim();if(!t){toast(T('바람을 적어 주세요'));return}if(todayN()>=DAY){toast(T('오늘은 씨앗을 다 심었어요. 내일 또 만나요 🌱'));return}if(pick<0||packLeft(pick)<=0){toast(T('씨앗 봉투를 골라 주세요'));return}
      plant(pick,t)}})}
function plant(p,t){const w=D(),before=counts(),f=w.cur.mp[p];if(!w.cur.st)w.cur.st=today();w.cur.s.push({d:today(),t,p});const after=counts();
  if(after.every(n=>n>=PER))w.cur.en=today();saveR();close();
  fx(f,()=>{applyPot(true).then(()=>{wob();const bloom=after[f]>=PER&&before[f]<PER;if(bloom)bloomCard(f,()=>{if(allDone())setTimeout(()=>credits(w.cur,{give:true}),300)});else if(STG[after[f]]!==STG[before[f]])spark(f,8);else spark(f,3)})})}
/* 씨앗이 화분 흙으로 톡 떨어지고 흙이 튀어요 (예전 바람 씨앗 연출 그대로) */
function potBox(){const A=window.CTWRoom,f=A&&A.L.find(q=>q.k==='wishpot');const el=f&&f.el;const rm=el&&el.parentNode;if(!el||!rm)return null;return {el,rm,r:el.getBoundingClientRect(),pr:rm.getBoundingClientRect()}}
function soilPt(f){const b=potBox();if(!b)return null;const sk=skin(),s=SOIL[sk]||SOIL.room4,X=xs(sk);return {b,x:b.r.left-b.pr.left+X[f]/CW*b.r.width,y:b.r.top-b.pr.top+(HEAD+s.y+4)/CH*b.r.height}}
function fx(f,cb){try{const P=soilPt(f);if(!P)return cb();const el=document.createElement('div');el.className='wfseed';el.innerHTML='<svg viewBox="0 0 12 16" width="12" height="16" style="overflow:visible"><ellipse cx="6" cy="8" rx="5" ry="7" fill="#c9a27a" stroke="#4a3b36" stroke-width="1.2"/></svg>';
    const x=P.x-6,y0=Math.max(0,P.y-90),y1=P.y-10;el.style.left=x+'px';el.style.top=y0+'px';P.b.rm.appendChild(el);
    if(!el.animate){el.remove();return cb()}
    const an=el.animate([{transform:'translateY(0) rotate(0)'},{transform:'translateY('+(y1-y0)+'px) rotate(25deg)'}],{duration:700,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'});
    an.onfinish=()=>{el.remove();for(let i=0;i<10;i++){const d=document.createElement('span');d.className='wfdt';d.style.left=(P.x-2)+'px';d.style.top=(y1+6)+'px';d.style.setProperty('--dx',(Math.random()*44-22)+'px');d.style.setProperty('--dy',(-8-Math.random()*20)+'px');P.b.rm.appendChild(d);setTimeout(()=>d.remove(),900)}cb()}}catch(e){cb()}}
function wob(){const b=potBox();if(!b)return;b.el.classList.remove('wfwob');void b.el.offsetWidth;b.el.classList.add('wfwob');setTimeout(()=>b.el.classList.remove('wfwob'),1000)}
function spark(f,n){const P=soilPt(f);if(!P)return;const cols=['#fff7b0','#ffd1e6','#c8e6ff','#ffffff'];for(let i=0;i<n;i++){const s=document.createElement('span');s.className='wfsp';s.textContent=i%3?'✦':'✧';s.style.color=cols[i%4];
  s.style.left=(P.x-14+Math.random()*28)+'px';s.style.top=(P.y-30-Math.random()*P.b.r.height*.45)+'px';s.style.setProperty('--dx',(Math.random()*40-20)+'px');s.style.setProperty('--dy',(-10-Math.random()*30)+'px');s.style.animationDelay=(i*45)+'ms';P.b.rm.appendChild(s);setTimeout(()=>s.remove(),2200)}}
/* 꽃이 피는 순간: 반쯤 핀 봉오리가 톡 벌어지며 활짝, 반짝이 */
function bloomCard(f,cb){const bw=skin()==='room2',o=document.createElement('div');o.id='wfB';o.setAttribute('role','status');
  o.innerHTML='<div class="card"><div class="fl"><img class="b6" src="'+flowerSrc(f,6,bw)+'" alt=""><img class="b7" src="'+flowerSrc(f,7,bw)+'" alt=""></div><h4>'+esc(T('{f} 피었어요!',{f:KO()?jo(NAME[f],'이','가'):T(NAME[f])}))+'</h4><p>'+esc(T('이 봉투는 {f} 씨앗이었어요',{f:T(NAME[f])}))+'</p></div>';
  document.body.appendChild(o);const card=o.querySelector('.fl'),cols=['#fff7b0','#ffd1e6','#d9c8ff','#c8e6ff','#ffffff'];
  for(let i=0;i<16;i++){const s=document.createElement('span');s.className='sp';s.textContent=i%3?'✦':'✧';s.style.color=cols[i%5];s.style.left=(40+Math.random()*60)+'px';s.style.top=(10+Math.random()*80)+'px';s.style.setProperty('--dx',(Math.random()*120-60)+'px');s.style.setProperty('--dy',(-20-Math.random()*60)+'px');s.style.animationDelay=(900+i*40)+'ms';card.appendChild(s)}
  let done=false;const end=()=>{if(done)return;done=true;o.remove();spark(f,14);cb&&cb()};o.addEventListener('click',end);setTimeout(end,3200)}
/* ---------- 엔딩 크레딧 ---------- */
let WA=null,wFade=null,wasBg=false;
function orgel(on){try{if(on){if(!WA){WA=new Audio('wish.mp3');WA.loop=true;WA.preload='auto'}clearInterval(wFade);WA.currentTime=0;WA.volume=0;let v=0;wFade=setInterval(()=>{v=Math.min(.85,v+.06);try{WA.volume=v}catch(e){}if(v>=.85)clearInterval(wFade)},120);const pr=WA.play();if(pr&&pr.catch)pr.catch(()=>clearInterval(wFade))}
  else if(WA&&!WA.paused){clearInterval(wFade);const a=WA;let v=a.volume;wFade=setInterval(()=>{v=Math.max(0,v-.05);try{a.volume=v}catch(e){}if(v<=0){clearInterval(wFade);a.pause()}},120)}}catch(e){}}
const norm=s=>String(s).toLowerCase().replace(/[\s.,!?~…·'"]+/g,'');
function uniq(a){const seen=new Set(),out=[];a.forEach(t=>{const k=norm(t);if(k&&!seen.has(k)){seen.add(k);out.push(t)}});return out}
function credits(pot,opt){opt=opt||{};close();const old=$('wfC');if(old)old.remove();
  try{wasBg=typeof musicOn!=='undefined'&&musicOn;if(wasBg)musicStop()}catch(e){wasBg=false}
  const c=document.createElement('div');c.id='wfC';const lines=uniq((pot.s||[]).map(x=>x.t));
  c.innerHTML='<div class="fd t"></div><div class="fd b"></div><div class="roll"><h2>'+esc(T('나의 바람'))+'</h2>'+lines.map(t=>'<div class="ln">'+esc(t)+'</div>').join('')+'<div class="end"><img src="'+room()+'wfdone.png" alt="">'+esc(dot(pot.st)+' ~ '+dot(pot.en||today()))+'<b>'+esc(T('당신의 바람이 꽃이 되었어요 🌸'))+'</b></div></div><div class="bt"><button type="button" data-a="re">'+esc(T('↺ 다시 보기'))+'</button>'+(opt.give?'<button type="button" class="vs" data-a="give">'+esc(T('💐 꽃 화분 받기'))+'</button>':'<button type="button" data-a="x">'+esc(T('닫기'))+'</button>')+'</div>';
  document.body.appendChild(c);requestAnimationFrame(()=>c.classList.add('on'));orgel(true);
  const roll=c.querySelector('.roll');let raf=0;const run=()=>{const H=roll.offsetHeight,V=innerHeight,dur=Math.max(14000,(H+V)/38*1000),t0=performance.now();cancelAnimationFrame(raf);const tick=n=>{const p=Math.min(1,(n-t0)/dur);roll.style.transform='translateY('+(-p*(H+V*.6))+'px)';if(p<1)raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)};run();
  c.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if(a==='re'){run();return}
    cancelAnimationFrame(raf);orgel(false);c.remove();try{if(wasBg){window.__noWind=1;musicStart();setTimeout(()=>{window.__noWind=0},400)}}catch(x){}
    if(a==='give')give()})}
function give(){const w=D();if(!counts().every(n=>n>=PER))return;const cur=w.cur;w.done.push({st:cur.st,en:cur.en||today(),mp:cur.mp,s:cur.s});w.cur={st:'',mp:perm(),s:[]};saveR();lastKey='';applyPot(true);
  /* 받은 꽃 화분은 방에 바로 놓아요 (이미 나와 있으면 그대로) */
  setTimeout(()=>{try{const A=window.CTWRoom,f=A&&A.L.find(q=>q.k==='wfdone');if(f&&A.hid(f)&&window.CTWCatalog&&CTWCatalog.place)CTWCatalog.place('wfd');else toast(T('꽃 화분을 받았어요 💐'))}catch(e){toast(T('꽃 화분을 받았어요 💐'))}},200)}
/* ---------- 피운 꽃 화분 ---------- */
function openPast(){const P=D().done;if(!P.length)return;
  const o=sheet('<h3>'+esc(T('피운 꽃 화분'))+'</h3><p class="sub">'+esc(T('화분을 누르면 그때의 바람이 다시 흘러요'))+'</p><div class="ls">'+P.map((p,i)=>'<button type="button" data-i="'+i+'"><img src="'+room()+'wfdone.png" alt="">'+esc(dot(p.st)+' ~ '+dot(p.en))+' · '+esc(T('바람 {n}개',{n:p.s.length}))+'</button>').reverse().join('')+'</div>');
  o.querySelector('.ls').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)credits(P[+b.dataset.i],{})})}

/* ---------- 방에 연결 ---------- */
function boot(){const A=window.CTWRoom,h=$('wsp'),hd=$('wfd');if(!A||!A.ready||!h){setTimeout(boot,400);return}
  if(!h._wf){h._wf=1;h.addEventListener('click',e=>{e.stopPropagation();open()})}
  if(hd&&!hd._wf){hd._wf=1;hd.addEventListener('click',e=>{e.stopPropagation();openPast()})}
  const lab=()=>{try{h.setAttribute('aria-label',T('바람꽃 화분')+' · '+T('씨앗 {n} / {t}',{n:seeds().length,t:TOTAL}));if(hd)hd.setAttribute('aria-label',T('피운 꽃 화분')+' · '+T('{n}개',{n:D().done.length}))}catch(e){}};
  lab();applyPot(true);setInterval(()=>{if(!document.hidden){lab();applyPot(false)}},2500)}
boot();
window.CTWWishFlower={open,openPast,counts,done:()=>D().done.length,seeds:()=>seeds().length,paint,_give:give,_D:D};
})();
