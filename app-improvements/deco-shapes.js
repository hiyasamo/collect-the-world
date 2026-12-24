/* 꾸미기 도형 (2026-12-24 지희: "꾸미기 문구에 색별 얇은 가로로 긴 네모, 정사각형, 동그라미, 타원, 별… 박스도 치고, 굵기 조절")
   - 「문구」 스티커 칸 끝에 도형 8개(얇은 줄·정사각형·긴 네모·동그라미·타원·별·하트·세모)가 붙어요.
   - 도형은 스티커처럼 붙이고 옮기고 돌리고 지워요. 고르면 위에 작은 줄이 떠서 색 8가지·굵기 3단계·테두리/채우기·높이(가로세로 비율)를 바꿔요.
   - 그림은 SVG로 그때그때 만들어요. 기록에는 스티커 키(o.k)만 남아요: 'p-shp-<모양>' 또는 'p-shp-<모양>~c<색>w<굵기>f<채움>a<높이%>'.
     MSK의 프로토타입에서 'p-shp-' 키를 만들어 주기 때문에, 스티커를 그리는 곳은 고치지 않고 그대로 보여요.
   - 선 굵기는 도형을 키워도 그대로(vector-effect: non-scaling-stroke). */
(function(){'use strict';if(typeof MSK==='undefined')return;
const COL=['#3b3532','#e0736a','#f2a65a','#f2c94c','#8fb36b','#6b9bd2','#b48ad8','#f4a7b9'],CN=['먹색','빨강','주황','노랑','초록','파랑','보라','분홍'];
const WS=[1.6,3,5.5],WN=['얇게','보통','굵게'];
/* 모양별 기본값: 색, 굵기, 채움, 높이(가로 100 기준) */
const SH={line:{n:'얇은 줄',c:5,w:1,f:1,a:7},sq:{n:'정사각형',c:1,w:1,f:0,a:100},rect:{n:'긴 네모',c:4,w:1,f:0,a:40},ci:{n:'동그라미',c:6,w:1,f:0,a:100},
  el:{n:'타원',c:5,w:1,f:0,a:55},star:{n:'별',c:3,w:1,f:1,a:95},heart:{n:'하트',c:7,w:1,f:0,a:90},tri:{n:'세모',c:2,w:1,f:0,a:88}};
const parse=k=>{const m=/^p-shp-([a-z]+)(?:~c(\d)w(\d)f(\d)a(\d+))?$/.exec(k);if(!m||!SH[m[1]])return null;const d=SH[m[1]];
  return m[2]==null?{sh:m[1],c:d.c,w:d.w,f:d.f,a:d.a}:{sh:m[1],c:Math.min(7,+m[2]),w:Math.min(2,+m[3]),f:+m[4]?1:0,a:Math.max(4,Math.min(300,+m[5]))}};
const keyOf=s=>'p-shp-'+s.sh+'~c'+s.c+'w'+s.w+'f'+s.f+'a'+Math.round(s.a);
function svg(s){const H=s.a,c=COL[s.c],sw=WS[s.w],p=Math.max(3,Math.min(9,H*.12)),fill=s.f?c:'none',W=100,x0=p,y0=p,x1=W-p,y1=H-p,w=x1-x0,h=y1-y0,cx=W/2,cy=H/2;
  const st='fill="'+fill+'" stroke="'+c+'" stroke-width="'+sw+'" stroke-linejoin="round" vector-effect="non-scaling-stroke"';let b;
  switch(s.sh){
    case 'line':b='<rect x="1" y="1" width="98" height="'+Math.max(1,H-2)+'" rx="'+Math.max(1,(H-2)/2)+'" '+st+'/>';break;
    case 'sq':case 'rect':b='<rect x="'+x0+'" y="'+y0+'" width="'+w+'" height="'+h+'" rx="'+Math.min(w,h)*.06+'" '+st+'/>';break;
    case 'ci':case 'el':b='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+w/2+'" ry="'+h/2+'" '+st+'/>';break;
    case 'star':{let d='';for(let i=0;i<10;i++){const r=i%2?.42:1,t=-Math.PI/2+i*Math.PI/5;d+=(i?'L':'M')+(cx+Math.cos(t)*r*w/2).toFixed(2)+' '+(y0+h*.53+Math.sin(t)*r*h*.53).toFixed(2)}b='<path d="'+d+'Z" '+st+'/>';break}
    case 'heart':{const X=v=>(x0+v*w).toFixed(2),Y=v=>(y0+v*h).toFixed(2);b='<path d="M'+X(.5)+' '+Y(1)+'C'+X(-.05)+' '+Y(.62)+' '+X(.02)+' '+Y(.02)+' '+X(.3)+' '+Y(.02)+'C'+X(.42)+' '+Y(.02)+' '+X(.48)+' '+Y(.12)+' '+X(.5)+' '+Y(.2)+'C'+X(.52)+' '+Y(.12)+' '+X(.58)+' '+Y(.02)+' '+X(.7)+' '+Y(.02)+'C'+X(.98)+' '+Y(.02)+' '+X(1.05)+' '+Y(.62)+' '+X(.5)+' '+Y(1)+'Z" '+st+'/>';break}
    case 'tri':b='<path d="M'+cx+' '+y0+'L'+x1+' '+y1+'L'+x0+' '+y1+'Z" '+st+'/>';break}
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="'+H+'" viewBox="0 0 100 '+H+'">'+b+'</svg>')}
const cache={};const urlOf=k=>{if(cache[k])return cache[k];const s=parse(k);return s?(cache[k]=svg(s)):undefined};
/* 문구 칸에 보이는 기본 8개(MSK 자체 키) + 나머지 변형은 프로토타입에서 */
Object.keys(SH).forEach(sh=>{const k='p-shp-'+sh;if(!MSK[k])MSK[k]=urlOf(k)});
try{const base=Object.getPrototypeOf(MSK);Object.setPrototypeOf(MSK,new Proxy(base||{},{get:(t,k,r)=>typeof k==='string'&&k.startsWith('p-shp-')?urlOf(k):Reflect.get(t,k,r),has:(t,k)=>typeof k==='string'&&k.startsWith('p-shp-')?!!parse(k):Reflect.has(t,k)}))}catch(e){}

/* 고른 도형 줄 */
const bar=document.createElement('div');bar.className='ctw-shp';bar.hidden=true;bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','도형 꾸미기');
const mk=(cls,html,label,fn)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.innerHTML=html;b.setAttribute('aria-label',label);b.addEventListener('mousedown',e=>e.preventDefault());b.addEventListener('pointerdown',e=>e.stopPropagation());b.onclick=fn;return b};
const row1=document.createElement('div');row1.className='ctw-shp-r';const row2=document.createElement('div');row2.className='ctw-shp-r';bar.append(row1,row2);
const bC=COL.map((c,i)=>{const b=mk('ctw-shp-c','',CN[i],()=>set({c:i}));b.style.background=c;return b});
const bW=WS.map((w,i)=>mk('ctw-shp-w','<svg viewBox="0 0 30 30"><line x1="5" y1="15" x2="25" y2="15" stroke="#3b3532" stroke-width="'+[2,4.5,8][i]+'" stroke-linecap="round"/></svg>',WN[i],()=>set({w:i})));
const bF=[mk('ctw-shp-w','<svg viewBox="0 0 30 30"><rect x="6" y="7" width="18" height="16" rx="3" fill="none" stroke="#3b3532" stroke-width="3"/></svg>','테두리만',()=>set({f:0})),
  mk('ctw-shp-w','<svg viewBox="0 0 30 30"><rect x="6" y="7" width="18" height="16" rx="3" fill="#3b3532"/></svg>','채우기',()=>set({f:1}))];
row1.append(...bC);
const hl=document.createElement('label');hl.className='ctw-shp-h';hl.innerHTML='<span>높이</span>';const hr=document.createElement('input');hr.type='range';hr.min='0';hr.max='100';hr.step='1';hr.setAttribute('aria-label','높이');hl.append(hr);
hr.addEventListener('pointerdown',e=>e.stopPropagation());
const sep=()=>{const s=document.createElement('i');s.className='ctw-shp-sep';return s};
row2.append(...bW,sep(),...bF,sep(),hl);
const sty=document.createElement('style');sty.textContent='.ctw-shp{position:fixed;z-index:2147483000;box-sizing:border-box;background:#fffdf8;border:1.5px solid #c9d3dd;border-radius:18px;box-shadow:0 6px 18px rgba(0,0,0,.12);padding:8px 10px;display:flex;flex-direction:column;gap:8px;font-family:Pretendard,system-ui,sans-serif;font-size:13px;color:#4a3b36;touch-action:none}\n.ctw-shp[hidden]{display:none}.ctw-shp-r{display:flex;align-items:center;justify-content:space-between;gap:6px}\n.ctw-shp-c{width:26px;height:26px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #d8dde2;padding:0;flex:none}\n.ctw-shp-c.on{box-shadow:0 0 0 2.5px #55708c}\n.ctw-shp-w{width:34px;height:34px;border-radius:10px;border:1.5px solid #dde2e7;background:#fff;padding:3px;flex:none;display:grid;place-items:center}\n.ctw-shp-w svg{width:24px;height:24px}.ctw-shp-w.on{background:#e6ebf0;border-color:#55708c}\n.ctw-shp-sep{width:1px;height:26px;background:#e2e6ea;flex:none}\n.ctw-shp-h{display:flex;align-items:center;gap:6px;flex:1;min-width:0}.ctw-shp-h span{white-space:nowrap}.ctw-shp-h input{flex:1;min-width:40px;accent-color:#55708c}';document.head.appendChild(sty);
document.body.appendChild(bar);
/* 높이 슬라이더: 0~100 → 높이 4~300 (가운데쯤이 정사각형). 로그 눈금이라 얇은 줄도 쉽게 */
const A2V=a=>Math.round(Math.log(a/4)/Math.log(75)*100),V2A=v=>4*Math.pow(75,v/100);
let cur=null; /* {o, el, save, panel} */
function sync(){if(!cur)return;const s=parse(cur.o.k);if(!s)return;bC.forEach((b,i)=>b.classList.toggle('on',i===s.c));bW.forEach((b,i)=>b.classList.toggle('on',i===s.w));bF.forEach((b,i)=>b.classList.toggle('on',i===s.f));hr.value=A2V(s.a)}
function set(p){if(!cur)return;const s=parse(cur.o.k);if(!s)return;Object.assign(s,p);cur.o.k=keyOf(s);const im=cur.el&&cur.el.querySelector('img');if(im)im.src=urlOf(cur.o.k);try{cur.save()}catch(e){}sync()}
hr.addEventListener('input',()=>set({a:V2A(+hr.value)}));
function place(){if(!cur)return;if(!cur.el||!cur.el.isConnected||!cur.el.offsetParent||!cur.el.classList.contains('sel')||(cur.panel&&cur.panel.hidden)){hide();return}
  const r=(cur.panel&&!cur.panel.hidden?cur.panel:cur.el).getBoundingClientRect(),bh=bar.offsetHeight||110,w=Math.min(innerWidth-16,420);
  bar.style.width=w+'px';bar.style.left=Math.round((innerWidth-w)/2)+'px';let t=r.top-bh-8;if(t<8)t=Math.min(innerHeight-bh-8,r.bottom+8);bar.style.top=Math.round(t)+'px'}
let raf=0;const loop=()=>{place();if(cur)raf=requestAnimationFrame(loop)};
function hide(){cur=null;bar.hidden=true;cancelAnimationFrame(raf)}
/* 스티커를 고를 때 각 꾸미기(오늘의 기록·나의 일주일·달력·리뷰)가 불러줘요 */
window.CTWShape={sel(o,el,save,panel){if(!o||!parse(o.k||'')){hide();return}cur={o,el,save,panel};bar.hidden=false;sync();cancelAnimationFrame(raf);loop()},hide,parse,keyOf,url:urlOf,SH};
document.addEventListener('pointerdown',e=>{if(cur&&!bar.contains(e.target)&&!(cur.el&&cur.el.contains(e.target))&&!(cur.panel&&cur.panel.contains(e.target)))setTimeout(()=>{if(cur&&!cur.el.classList.contains('sel'))hide()},0)},true);
})();
