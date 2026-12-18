/* Weekly 형광펜 (2026-12-18 지희: "여기서 형광펜으로 그리기… 직선으로 가로세로, 화살표나 중요도 표시")
   - 꾸미기 모드 아래 줄의 「형광펜」을 켜고 손가락으로 죽 그으면, 가로·세로 중 가까운 쪽으로 반듯하게 붙어요.
   - 선 / 화살표, 굵게 / 가늘게, 색 4가지. 그은 선을 톡 누르면 골라지고 「지우기」. 「되돌리기」는 마지막에 그은 것부터.
   - 저장: R.dpg.wl[주 시작일] = [{k:'l'|'a', a:[x,y], b:[x,y], c:색 번호, w:0 가늘게|1 굵게}] (좌표는 스티커 층과 같은 기준의 %).
     새 칸만 더하고 기존 기록(글·스티커)은 건드리지 않아요. 스티커 층과 같은 자리에 맞춰서 글이 늘어나도 같이 움직여요. */
(function(){
'use strict';
const ww=document.getElementById('dww');if(!ww)return;
const COL=['#ffe45c','#ffa9c4','#9fd4f5','#b6e58f'],CN=['노랑','분홍','하늘','연두'];
const NS='http://www.w3.org/2000/svg';
const lay=document.createElement('div');lay.className='wpl';lay.id='wkPen';
const svg=document.createElementNS(NS,'svg');lay.appendChild(svg);ww.appendChild(lay);
let on=false,kind='l',thick=1,col=0,sel=-1,drag=null;
const D=()=>{const g=(R.dpg=R.dpg||{});g.wl=g.wl||{};return g.wl};/* R은 index.html의 기록(전역 let) */
const key=()=>ww.dataset.weekStart||'';
const list=()=>D()[key()]||[];
const save=()=>{try{window.dpFlush?window.dpFlush():saveR()}catch(e){}};
const pub=()=>ww.classList.contains('pub');
function shape(o,W,H,ghost){
  const x1=o.a[0]/100*W,y1=o.a[1]/100*H,x2=o.b[0]/100*W,y2=o.b[1]/100*H,sw=(o.w?4.6:1.9)/100*W,g=document.createElementNS(NS,'g');
  g.setAttribute('stroke',COL[o.c]||COL[0]);g.setAttribute('stroke-width',sw);g.setAttribute('stroke-linecap','round');g.setAttribute('stroke-linejoin','round');g.setAttribute('fill','none');if(ghost)g.setAttribute('opacity','.7');
  const ln=document.createElementNS(NS,'line');ln.setAttribute('x1',x1);ln.setAttribute('y1',y1);ln.setAttribute('x2',x2);ln.setAttribute('y2',y2);g.appendChild(ln);
  if(o.k==='a'){const an=Math.atan2(y2-y1,x2-x1),L=Math.max(sw*2.2,W*.035),p=document.createElementNS(NS,'path');
    p.setAttribute('d','M'+(x2+L*Math.cos(an+2.5))+' '+(y2+L*Math.sin(an+2.5))+'L'+x2+' '+y2+'L'+(x2+L*Math.cos(an-2.5))+' '+(y2+L*Math.sin(an-2.5)));g.appendChild(p)}
  return g}
function draw(){
  const W=lay.clientWidth,H=lay.clientHeight;svg.setAttribute('width',W);svg.setAttribute('height',H);svg.setAttribute('viewBox','0 0 '+W+' '+H);
  while(svg.firstChild)svg.removeChild(svg.firstChild);if(!W||!H)return;
  list().forEach((o,i)=>{const g=shape(o,W,H);g.dataset.i=i;if(i===sel)g.classList.add('sel');svg.appendChild(g)});
  if(drag&&drag.o)svg.appendChild(shape(drag.o,W,H,true));
  syncPal()}
/* 누른 자리에서 가장 가까운 선 */
function hit(px,py){const W=lay.clientWidth,H=lay.clientHeight;let best=-1,bd=1e9;list().forEach((o,i)=>{const x1=o.a[0]/100*W,y1=o.a[1]/100*H,x2=o.b[0]/100*W,y2=o.b[1]/100*H,dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy||1;let t=((px-x1)*dx+(py-y1)*dy)/l;t=Math.max(0,Math.min(1,t));const d=Math.hypot(px-(x1+t*dx),py-(y1+t*dy)),lim=Math.max(16,(o.w?4.6:1.9)/100*W/2+10);if(d<lim&&d<bd){bd=d;best=i}});return best}
const pos=e=>{const r=lay.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top,r.width,r.height]};
/* 펜을 켠 동안엔 한 손가락은 긋기라 화면이 안 밀려요. 두 손가락으로 밀면 긋던 건 취소하고 화면을 위아래로 움직여요 */
const PT=new Map();let sc=null;const scEl=()=>document.querySelector('#sub .sbody')||document.scrollingElement;
const mid=()=>{let y=0;PT.forEach(v=>y+=v);return y/PT.size};
lay.addEventListener('pointerdown',e=>{if(!on||pub()||e.button>0)return;e.preventDefault();e.stopPropagation();PT.set(e.pointerId,e.clientY);
  if(PT.size>=2){drag=null;sc={y:mid(),t:scEl().scrollTop};draw();return}
  const p=pos(e);drag={id:e.pointerId,x:p[0],y:p[1],o:null};try{lay.setPointerCapture(e.pointerId)}catch(x){}});
lay.addEventListener('pointermove',e=>{if(!PT.has(e.pointerId))return;PT.set(e.pointerId,e.clientY);if(sc&&PT.size>=2){e.preventDefault();scEl().scrollTop=sc.t-(mid()-sc.y)}});
const ptEnd=e=>{PT.delete(e.pointerId);if(PT.size<2)sc=null};lay.addEventListener('pointerup',ptEnd);lay.addEventListener('pointercancel',ptEnd);
lay.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;e.preventDefault();const p=pos(e),dx=p[0]-drag.x,dy=p[1]-drag.y;
  if(!drag.o&&Math.hypot(dx,dy)<8)return;
  const hz=Math.abs(dx)>=Math.abs(dy),cl=(v,m)=>Math.max(0,Math.min(m,v)),ex=hz?cl(p[0],p[2]):drag.x,ey=hz?drag.y:cl(p[1],p[3]);
  drag.o={k:kind,a:[drag.x/p[2]*100,drag.y/p[3]*100],b:[ex/p[2]*100,ey/p[3]*100],c:col,w:thick};sel=-1;draw()});
function end(e){if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;try{lay.releasePointerCapture(e.pointerId)}catch(x){}
  if(d.o){const W=lay.clientWidth,H=lay.clientHeight,len=Math.hypot((d.o.b[0]-d.o.a[0])/100*W,(d.o.b[1]-d.o.a[1])/100*H);
    if(len>=14){const r=n=>Math.round(n*100)/100;d.o.a=d.o.a.map(r);d.o.b=d.o.b.map(r);const a=D()[key()]=list();a.push(d.o);save()}
    sel=-1}
  else{const i=hit(d.x,d.y);sel=i===sel?-1:i}
  draw()}
lay.addEventListener('pointerup',end);lay.addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.id){drag=null;draw()}});

/* 고르는 줄 */
const pal=document.createElement('div');pal.className='wpp';pal.hidden=true;pal.setAttribute('role','toolbar');pal.setAttribute('aria-label','형광펜 고르기');
const mk=(cls,txt,lab,fn)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=txt;if(lab)b.setAttribute('aria-label',lab);b.addEventListener('mousedown',e=>e.preventDefault());b.onclick=fn;pal.appendChild(b);return b};
const bL=mk('wpp-t','선','곧은 선',()=>{kind='l';syncPal()}),bA=mk('wpp-t','화살표','화살표',()=>{kind='a';syncPal()});
const bW=mk('wpp-t wpp-w','굵게','선 굵기 바꾸기',()=>{thick=thick?0:1;syncPal()});
const bC=COL.map((c,i)=>{const b=mk('wpp-c','',CN[i]+' 형광펜',()=>{col=i;if(sel>=0&&list()[sel]){list()[sel].c=i;save();draw()}syncPal()});b.style.background=c;return b});
const bU=mk('wpp-t','되돌리기','마지막에 그은 선 지우기',()=>{const a=list();if(!a.length)return;a.pop();if(!a.length)delete D()[key()];sel=-1;save();draw()});
const bX=mk('wpp-t wpp-x','지우기','고른 선 지우기',()=>{const a=list();if(sel<0||!a[sel])return;a.splice(sel,1);if(!a.length)delete D()[key()];sel=-1;save();draw()});
const hint=document.createElement('span');hint.className='wpp-h';hint.textContent='손가락으로 죽 그어요. 화면은 두 손가락으로 밀어요';pal.appendChild(hint);/* 아직 그은 선이 없을 때만 */
document.body.appendChild(pal);
function syncPal(){bL.classList.toggle('on',kind==='l');bA.classList.toggle('on',kind==='a');bW.textContent=thick?'굵게':'가늘게';bC.forEach((b,i)=>b.classList.toggle('on',i===col));bU.disabled=!list().length;hint.hidden=!!list().length||!!drag;bX.hidden=sel<0;
  const b=document.querySelector('.wm-pen');if(b)b.classList.toggle('on',on)}
function set(v){v=!!v&&!pub();if(v===on){syncPal();return}on=v;sel=-1;drag=null;document.body.classList.toggle('wpen-on',on);pal.hidden=!on;
  if(on){try{ww.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}catch(e){}/* 스티커 판 닫기 */
  }
  draw()}
window.CTWWeekPen={toggle:()=>set(!on),off:()=>set(false),on:()=>on,list,draw,state:()=>({on,kind,thick,col,sel})};
/* 주가 바뀌거나 화면 크기가 바뀌면 다시 그려요. 꾸미기가 끝나면 펜도 꺼요 */
new MutationObserver(()=>{sel=-1;draw()}).observe(ww,{attributes:true,attributeFilter:['data-week-start','class']});
new MutationObserver(()=>{if(on&&!document.body.classList.contains('wm-deco'))set(false)}).observe(document.body,{attributes:true,attributeFilter:['class']});
if(window.ResizeObserver)new ResizeObserver(()=>draw()).observe(lay);
window.addEventListener('resize',draw);setTimeout(draw,0);
})();
