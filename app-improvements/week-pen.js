/* 형광펜 처음 쓰는 사람에게 말풍선 (2026-12-29 지희 「두 손가락으로 밀면 안 그어지고 글을 올렸다 내렸다 할 수 있다고」)
   다이어리(나의 일주일 · 오늘의 기록 · 달력)와 여행자 수첩 일기장이 같이 써요. 「알겠어요」나 두 손가락으로 한 번 밀면 다시 안 떠요, 안 그러면 형광펜 켤 때 3번까지.
   기록: R.penTip={n:보여준 횟수, done:1} (새 칸) */
(function(){'use strict';
  let el=null,alive=null,iv=0;
  const st=()=>{try{return (typeof R!=='undefined'&&R&&(R.penTip=R.penTip||{}))||{}}catch(e){return {}}},sv=()=>{try{saveR()}catch(e){}};
  const tr=t=>{try{return typeof T==='function'?T(t):t}catch(e){return t}};
  function hide(){clearInterval(iv);iv=0;alive=null;if(el){el.remove();el=null}}
  function place(bot){if(el&&bot!=null)el.style.bottom=Math.max(70,Math.round(bot)+14)+'px'}
  function open(bot,isAlive){const o=st();if(o.done||(o.n|0)>=3){hide();return false}o.n=(o.n|0)+1;sv();hide();alive=isAlive||null;
    el=document.createElement('div');el.className='ctw-ptip';el.setAttribute('role','status');
    el.innerHTML='<div class="r"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 30V12a3 3 0 0 1 6 0v12M23 22v-12a3 3 0 0 1 6 0v14"/><path d="M29 24c4 0 7 2 7 6v4c0 5-4 9-9 9h-3c-4 0-6-2-8-5l-5-8a3 3 0 0 1 5-3l1 2"/><path d="M40 8v10M37 11l3-3 3 3M37 15l3 3 3-3"/></svg><p></p></div><button type="button"></button>';
    el.querySelector('p').innerHTML=tr('<b>한 손가락</b>으로 죽 그으면 형광펜,<br><b>두 손가락</b>으로 밀면 안 그어지고<br>글을 올렸다 내렸다 할 수 있어요');
    const b=el.querySelector('button');b.textContent=tr('알겠어요');b.addEventListener('mousedown',e=>e.preventDefault());b.onclick=learned;
    document.body.appendChild(el);place(bot);if(alive)iv=setInterval(()=>{try{if(!alive())hide()}catch(e){hide()}},400);return true}
  function learned(){const o=st();if(!o.done){o.done=1;sv()}hide()}
  window.CTWPenTip={open,place,hide,learned,on:()=>!!el};
})();
/* 다이어리 형광펜 (2026-12-18 지희: "형광펜으로 그리기… 직선으로 가로세로, 화살표나 중요도 표시" → "오늘의 기록이나 달력에도 넣어줘")
   - 나의 일주일 · 오늘의 기록 · 달력의 꾸미기에서 「형광펜」을 켜고 손가락으로 죽 그으면, 가로·세로 중 가까운 쪽으로 반듯하게 붙어요.
   - 선 / 화살표, 굵게 / 가늘게, 색 4가지. 그은 선을 톡 누르면 골라지고 「지우기」. 「되돌리기」는 마지막에 그은 것부터.
   - 저장(새 칸만 더해요. 글·스티커 기록은 안 건드려요): [{k:'l'|'a', a:[x,y], b:[x,y], c:색 번호, w:0 가늘게|1 굵게}]
       나의 일주일 R.dpg.wl[주 시작일] · 오늘의 기록 R.dpg.tl[날짜] · 달력 R.dpg.kl['YYYY-MM']
     좌표는 그 속지 스티커 층(.dol)과 같은 기준이라 스티커처럼 글과 같이 움직여요:
       일주일·달력은 층 너비·높이의 %, 오늘의 기록은 스티커처럼 x·y 모두 너비의 %(글이 길어져도 자리가 안 밀리게). */
(function(){
'use strict';
const COL=['#ffe45c','#ffa9c4','#9fd4f5','#b6e58f'],CN=['노랑','분홍','하늘','연두'];
const NS='http://www.w3.org/2000/svg',$=id=>document.getElementById(id);
const calKey=kw=>{const e=calKey.el&&calKey.el.isConnected?calKey.el:(calKey.el=[...kw.querySelectorAll('*')].find(x=>!x.children.length&&/^\d{4}년 \d{1,2}월$/.test(x.textContent.trim())));const m=e&&e.textContent.match(/(\d{4})년 (\d{1,2})월/);return m?m[1]+'-'+String(m[2]).padStart(2,'0'):''};
const CFG=[
  {id:'dww',view:'svDW',st:'wl',yw:0,key:w=>w.dataset.weekStart||'',attr:'data-week-start'},
  {id:'dtw',view:'svDT',st:'tl',yw:1,key:w=>w.dataset.recordDate||'',attr:'data-record-date'},
  {id:'dkw',view:'svDK',st:'kl',yw:0,key:calKey,cal:1}];
let on=false,kind='l',thick=1,col=0,sel=-1,drag=null,cur=null;
const save=()=>{try{window.dpFlush?window.dpFlush():saveR()}catch(e){}};
const SH=CFG.map(c=>{const ww=$(c.id);if(!ww)return null;const lay=document.createElement('div');lay.className='wpl';lay.id='pen-'+c.id;const svg=document.createElementNS(NS,'svg');lay.appendChild(svg);ww.appendChild(lay);
  const s=Object.assign({ww,lay,svg},c);
  s.D=()=>{const g=(R.dpg=R.dpg||{});g[c.st]=g[c.st]||{};return g[c.st]};/* R은 index.html의 기록(전역 let) */
  s.k=()=>c.key(ww);s.list=()=>s.D()[s.k()]||[];s.pub=()=>ww.classList.contains('pub');
  s.vis=()=>{const v=$(c.view),sub=$('sub');return !!v&&!v.hidden&&!!sub&&!sub.hidden};
  s.deco=()=>c.cal?ww.classList.contains('kedit'):document.body.classList.contains('wm-deco');
  return s}).filter(Boolean);
if(!SH.length)return;
if(SH.find(s=>s.id==='dww'))SH.find(s=>s.id==='dww').lay.id='wkPen';
const active=()=>SH.find(s=>s.vis())||null;
/* 긋다가 손가락이 화면 아래(고르는 줄 바로 위)나 위 끝에 닿으면 화면이 천천히 따라 움직여요. 아래쪽 날까지 한 번에 그을 수 있어요 */
let et=0;function edge(s){cancelAnimationFrame(et);const step=()=>{if(!drag||!drag.e||!drag.o){return}const top=(document.querySelector('.ctw-nav')||{getBoundingClientRect:()=>({bottom:0})}).getBoundingClientRect().bottom,bot=pal.hidden?innerHeight:pal.getBoundingClientRect().top,y=drag.e.clientY,el=scEl();
    let v=0;if(y>bot-34)v=Math.min(9,(y-(bot-34))/4+2);else if(y<top+34)v=-Math.min(9,((top+34)-y)/4+2);if(!v)return;
    const t=el.scrollTop;el.scrollTop=t+v;if(el.scrollTop!==t){s.upd();et=requestAnimationFrame(step)}};et=requestAnimationFrame(step)}
function shape(s,o,W,H,ghost){
  const Y=s.yw?W:H,x1=o.a[0]/100*W,y1=o.a[1]/100*Y,x2=o.b[0]/100*W,y2=o.b[1]/100*Y,sw=(o.w?4.6:1.9)/100*W,g=document.createElementNS(NS,'g');
  g.setAttribute('stroke',COL[o.c]||COL[0]);g.setAttribute('stroke-width',sw);g.setAttribute('stroke-linecap','round');g.setAttribute('stroke-linejoin','round');g.setAttribute('fill','none');if(ghost)g.setAttribute('opacity','.7');
  const ln=document.createElementNS(NS,'line');ln.setAttribute('x1',x1);ln.setAttribute('y1',y1);ln.setAttribute('x2',x2);ln.setAttribute('y2',y2);g.appendChild(ln);
  if(o.k==='a'){const an=Math.atan2(y2-y1,x2-x1),L=Math.max(sw*2.2,W*.035),p=document.createElementNS(NS,'path');
    p.setAttribute('d','M'+(x2+L*Math.cos(an+2.5))+' '+(y2+L*Math.sin(an+2.5))+'L'+x2+' '+y2+'L'+(x2+L*Math.cos(an-2.5))+' '+(y2+L*Math.sin(an-2.5)));g.appendChild(p)}
  return g}
function draw(s){
  if(!s){SH.forEach(draw);return}
  const {lay,svg}=s,W=lay.clientWidth,H=lay.clientHeight;svg.setAttribute('width',W);svg.setAttribute('height',H);svg.setAttribute('viewBox','0 0 '+W+' '+H);
  while(svg.firstChild)svg.removeChild(svg.firstChild);if(!W||!H)return;
  s.list().forEach((o,i)=>{const g=shape(s,o,W,H);g.dataset.i=i;if(s===cur&&i===sel)g.classList.add('sel');svg.appendChild(g)});
  if(s===cur&&drag&&drag.o)svg.appendChild(shape(s,drag.o,W,H,true));
  if(s===cur||!cur)syncPal()}
/* 누른 자리에서 가장 가까운 선 */
function hit(s,px,py){const W=s.lay.clientWidth,Y=s.yw?W:s.lay.clientHeight;let best=-1,bd=1e9;s.list().forEach((o,i)=>{const x1=o.a[0]/100*W,y1=o.a[1]/100*Y,x2=o.b[0]/100*W,y2=o.b[1]/100*Y,dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy||1;let t=((px-x1)*dx+(py-y1)*dy)/l;t=Math.max(0,Math.min(1,t));const d=Math.hypot(px-(x1+t*dx),py-(y1+t*dy)),lim=Math.max(16,(o.w?4.6:1.9)/100*W/2+10);if(d<lim&&d<bd){bd=d;best=i}});return best}
/* 펜을 켠 동안엔 한 손가락은 긋기라 화면이 안 밀려요. 두 손가락으로 밀면 긋던 건 취소하고 화면을 위아래로 움직여요 */
const PT=new Map();let sc=null;const scEl=()=>document.querySelector('#sub .sbody')||document.scrollingElement;
const mid=()=>{let y=0;PT.forEach(v=>y+=v);return y/PT.size};
SH.forEach(s=>{const lay=s.lay,pos=e=>{const r=lay.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top,r.width,r.height]};
  lay.addEventListener('pointerdown',e=>{if(!on||cur!==s||s.pub()||e.button>0)return;e.preventDefault();e.stopPropagation();PT.set(e.pointerId,e.clientY);
    if(PT.size>=2){drag=null;sc={y:mid(),t:scEl().scrollTop};draw(s);try{CTWPenTip.learned()}catch(x){}return}
    const p=pos(e);drag={id:e.pointerId,x:p[0],y:p[1],o:null};try{lay.setPointerCapture(e.pointerId)}catch(x){}});
  lay.addEventListener('pointermove',e=>{if(PT.has(e.pointerId)){PT.set(e.pointerId,e.clientY);if(sc&&PT.size>=2){e.preventDefault();scEl().scrollTop=sc.t-(mid()-sc.y);return}}
    if(!drag||e.pointerId!==drag.id)return;e.preventDefault();drag.e={clientX:e.clientX,clientY:e.clientY};edge(s);upd(s)});
  function upd(){const e=drag&&drag.e;if(!e)return;const p=pos(e),dx=p[0]-drag.x,dy=p[1]-drag.y;
    if(!drag.o&&Math.hypot(dx,dy)<8)return;
    const Y=s.yw?p[2]:p[3],hz=Math.abs(dx)>=Math.abs(dy),cl=(v,m)=>Math.max(0,Math.min(m,v)),ex=hz?cl(p[0],p[2]):drag.x,ey=hz?drag.y:cl(p[1],p[3]);
    drag.o={k:kind,a:[drag.x/p[2]*100,drag.y/Y*100],b:[ex/p[2]*100,ey/Y*100],c:col,w:thick};sel=-1;draw(s)}
  s.upd=upd;
  function end(e){PT.delete(e.pointerId);if(PT.size<2)sc=null;if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;try{lay.releasePointerCapture(e.pointerId)}catch(x){}
    if(d.o){const W=lay.clientWidth,Y=s.yw?W:lay.clientHeight,len=Math.hypot((d.o.b[0]-d.o.a[0])/100*W,(d.o.b[1]-d.o.a[1])/100*Y);
      if(len>=14&&s.k()){const r=n=>Math.round(n*100)/100;d.o.a=d.o.a.map(r);d.o.b=d.o.b.map(r);const a=s.D()[s.k()]=s.list();a.push(d.o);save()}
      sel=-1}
    else{const i=hit(s,d.x,d.y);sel=i===sel?-1:i}
    draw(s)}
  lay.addEventListener('pointerup',end);lay.addEventListener('pointercancel',e=>{PT.delete(e.pointerId);if(PT.size<2)sc=null;if(drag&&e.pointerId===drag.id){drag=null;draw(s)}});
  if(s.attr)new MutationObserver(()=>{if(cur===s)sel=-1;draw(s)}).observe(s.ww,{attributes:true,attributeFilter:[s.attr,'class']});
  else new MutationObserver(()=>draw(s)).observe(s.ww,{attributes:true,attributeFilter:['class']});
  if(window.ResizeObserver)new ResizeObserver(()=>draw(s)).observe(lay)});
window.addEventListener('ctw:calendar-render',()=>{const s=SH.find(x=>x.cal);if(s){if(cur===s)sel=-1;draw(s)}});

/* 고르는 줄 */
const pal=document.createElement('div');pal.className='wpp';pal.hidden=true;pal.setAttribute('role','toolbar');pal.setAttribute('aria-label','형광펜 고르기');
const mk=(cls,txt,lab,fn)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=txt;if(lab)b.setAttribute('aria-label',lab);b.addEventListener('mousedown',e=>e.preventDefault());b.onclick=fn;pal.appendChild(b);return b};
const L=()=>cur?cur.list():[];
const bL=mk('wpp-t','선','곧은 선',()=>{kind='l';syncPal()}),bA=mk('wpp-t','화살표','화살표',()=>{kind='a';syncPal()});
const bW=mk('wpp-t wpp-w','굵게','선 굵기 바꾸기',()=>{thick=thick?0:1;syncPal()});
const bC=COL.map((c,i)=>{const b=mk('wpp-c','',CN[i]+' 형광펜',()=>{col=i;if(sel>=0&&L()[sel]){L()[sel].c=i;save();draw(cur)}syncPal()});b.style.background=c;return b});
const drop=()=>{if(cur&&!L().length)delete cur.D()[cur.k()]};
const bU=mk('wpp-t wpp-u','','되돌리기',()=>{const a=L();if(!a.length)return;a.pop();drop();sel=-1;save();draw(cur)});
const bX=mk('wpp-t wpp-x','지우기','고른 선 지우기',()=>{const a=L();if(sel<0||!a[sel])return;a.splice(sel,1);drop();sel=-1;save();draw(cur)});
bU.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5 4 9l4 4"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>';/* 한 줄에 다 들어가게 그림 버튼으로(2026-12-18 지희: 펜을 켜면 일요일이 가려져요) */
const hint=document.createElement('span');hint.className='wpp-h';hint.textContent='손가락으로 죽 그어요. 화면은 두 손가락으로 밀어요';hint.hidden=true;document.body.appendChild(hint);/* 아직 그은 선이 없을 때만. 고르는 줄 바로 위에 띄워요 */
document.body.appendChild(pal);
/* 달력은 아래 줄을 ui.js가 만들어서, 꾸미기 줄(스티커 · 꾸미기 완료)에 「형광펜」을 끼워 넣어요 */
const kb=document.createElement('button');kb.type='button';kb.className='wpp-kbtn';kb.setAttribute('aria-label','형광펜으로 긋기');kb.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 15l-1 3 3-1 9-9-2-2Z"/><path d="M4 21h16"/></svg><span>형광펜</span>';
kb.addEventListener('mousedown',e=>e.preventDefault());kb.onclick=()=>set(!on);
function dockBtn(){const row=document.querySelector('.ctw-floating-tools .ctw-proxy-row');if(!row||!document.body.classList.contains('ctw-cal')){if(kb.isConnected)kb.remove();return}
  if(kb.parentNode!==row||kb.previousElementSibling!==row.firstElementChild)row.insertBefore(kb,row.children[1]||null)}/* 스티커 바로 다음 */
function place(){const bar=[...document.querySelectorAll('.wm-bar,.ctw-floating-tools')].find(b=>!b.hidden&&getComputedStyle(b).display!=='none'&&b.getBoundingClientRect().height>0);/* 고정 자리(fixed)라 offsetParent로는 못 봐요 */
  const b=bar?Math.max(0,innerHeight-bar.getBoundingClientRect().top):0;pal.style.bottom=bar?b+'px':'';hint.style.bottom=(b+pal.offsetHeight)+'px'}
function syncPal(){bL.classList.toggle('on',kind==='l');bA.classList.toggle('on',kind==='a');bW.textContent=thick?'굵게':'가늘게';bC.forEach((b,i)=>b.classList.toggle('on',i===col));bU.disabled=!L().length;hint.hidden=!on||!!L().length||!!drag||(window.CTWPenTip&&CTWPenTip.on());bX.hidden=sel<0;bU.hidden=sel>=0;/* 고른 선이 있으면 되돌리기 자리에 지우기 */
  document.querySelectorAll('.wm-pen').forEach(b=>b.classList.toggle('on',on));kb.classList.toggle('on',on)}
function set(v){const s=active();v=!!v&&!!s&&!s.pub()&&s.deco();if(v===on&&(!v||s===cur)){syncPal();return}
  on=v;sel=-1;drag=null;PT.clear();sc=null;const old=cur;cur=v?s:null;document.body.classList.toggle('wpen-on',on);SH.forEach(x=>x.lay.classList.toggle('on',x===cur));pal.hidden=!on;
  if(on){try{s.ww.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}catch(e){}/* 스티커 판 닫기 */place();setTimeout(place,60);setTimeout(()=>{if(!on||!window.CTWPenTip)return;const pb=()=>pal.hidden?110:innerHeight-pal.getBoundingClientRect().top;CTWPenTip.open(pb(),()=>on&&!pal.hidden);syncPal()},90)}else if(window.CTWPenTip)CTWPenTip.hide();
  if(old&&old!==cur)draw(old);if(cur)draw(cur);syncPal()}
window.CTWWeekPen={toggle:()=>set(!on),off:()=>set(false),on:()=>on,list:()=>(cur||active()||SH[0]).list(),draw:()=>draw(),state:()=>({on,kind,thick,col,sel,sheet:cur?cur.id:null})};
/* 꾸미기가 끝나거나 다른 화면으로 가면 펜도 꺼요 */
const guard=()=>{dockBtn();if(on&&(!cur||!cur.vis()||!cur.deco()))set(false)};
new MutationObserver(guard).observe(document.body,{attributes:true,attributeFilter:['class']});
SH.forEach(s=>{const v=$(s.view);if(v)new MutationObserver(()=>{guard();draw(s)}).observe(v,{attributes:true,attributeFilter:['hidden']})});
{const dk=document.querySelector('.ctw-floating-tools');if(dk)new MutationObserver(dockBtn).observe(dk,{childList:true,subtree:true})}
window.addEventListener('resize',()=>{draw();if(on)place()});setTimeout(()=>{draw();dockBtn()},0);
})();
