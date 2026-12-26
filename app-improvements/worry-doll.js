/* 걱정인형 (2026-12 동생 제안, 그림: 동생)
   - 방의 걱정인형(k worrydoll, 누르는 자리 #wdl)을 누르면 종이 창이 열려요. "누구에게도 하지 못하는 말, 여기다가 해볼래요?" (지희 문구)
   - 「접어 날리기」를 누르면 적은 글은 바로 지우고, 인형이 빈 종이를 받아 → 접고 → 손끝에서 종이비행기로 날려요(약 3초).
     비행기는 방의 창문 속으로 날아가 작아지며 사라져요(지희 요청). 창문이 창고에 있으면 오른쪽 위 화면 밖으로.
     그다음 머리 위에 "이제 날려버렸어요!"가 2초쯤 떠요.
   - 글은 어디에도 저장하지 않아요(저장소·백업·서버 모두 아님). 날려 보낸 개수만 R.wdl.n(새 필드)에 남아요.
   - 그림: worrydoll/doll-stand|fold|throw.png (400×520, 발 200,505), paper-1|2|3.png (240×240, 중심 120,120). 흑백 방은 worrydoll/bw/.
     접기 자세 두 손 사이 (195,382), 던지기 손끝 (356,302). 방 소품 그림은 스킨 폴더의 worrydoll.png(서 있는 자세).
   - 모션 줄이기 설정이면 비행 없이 완료 말풍선만 띄워요. 도중에 방을 벗어나면 애니메이션과 타이머를 정리해요. */
(function(){
'use strict';
if(typeof R==='undefined')return;
const $=id=>document.getElementById(id);
const T=(s,v)=>(window.T?window.T(s,v):String(s).replace(/\{(\w+)\}/g,(m,k)=>v&&v[k]!=null?v[k]:m));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* 방마다 자기 인형(2026-12-26 동생 그림): 세이지·고양이·유럽 공주는 worrydoll/<방>/ 의 접기·던지기 그림과 좌표.
   그림은 방 소품 그림(worrydoll.png)과 같은 비율·발 위치로 맞춰 둬서 자세만 바뀌어요 */
const G0={W:400,H:520,FOLD:[195,382],HAND:[356,302],HEAD:[200,37]},GS={
  'room4/':{d:'worrydoll/sage/',W:400,H:520,FOLD:[198,311],HAND:[337,186],HEAD:[200,40]},
  'room3/':{d:'worrydoll/cat/',W:400,H:520,FOLD:[198,349],HAND:[327,241],HEAD:[200,90]},
  'room10/':{d:'worrydoll/eu/',W:312,H:520,FOLD:[154,289],HAND:[283,194],HEAD:[156,4]}};
const G=()=>GS[room()]||G0;let W0=400,H0=520,FOLD=G0.FOLD,HAND=G0.HAND,HEAD=G0.HEAD;
const useG=()=>{const g=G();W0=g.W;H0=g.H;FOLD=g.FOLD;HAND=g.HAND;HEAD=g.HEAD};
const D=()=>{if(!R.wdl||typeof R.wdl!=='object')R.wdl={n:0};if(typeof R.wdl.n!=='number')R.wdl.n=0;return R.wdl};
const count=()=>{try{return D().n}catch(e){return 0}};
const room=()=>{const A=window.CTWRoom;return (A&&A.XK&&A.XK.dir)||({sage:'room4/',bw:'room2/',cat:'room3/'})[A&&A.LK]||'room4/'};
const pdir=()=>room()==='room2/'?'worrydoll/bw/':'worrydoll/';/* 종이 그림 */
const dir=()=>(GS[room()]&&GS[room()].d)||pdir();/* 인형 자세 그림 */
const reduce=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const doll=()=>{const A=window.CTWRoom,f=A&&A.L&&A.L.find(q=>q.k==='worrydoll');if(!f||!f.el||A.hid(f))return null;const im=f.el.tagName==='IMG'?f.el:f.el.querySelector('img');return im?{f,im}:null};
const pre=()=>{const d=dir(),q=pdir();['doll-fold','doll-throw'].forEach(n=>{const i=new Image();i.src=d+n+'.png'});['paper-1','paper-2','paper-3'].forEach(n=>{const i=new Image();i.src=q+n+'.png'})};

/* ---------- 화면 ---------- */
const GF='"Gamja Flower",sans-serif';
{const st=document.createElement('style');st.textContent=`
#wdS{position:fixed;inset:0;z-index:9998;background:rgba(80,60,70,.28);display:flex;align-items:flex-end;justify-content:center;font-family:${GF}}
#wdS .wc{position:relative;width:100%;max-width:440px;background:#fffaf3;border-radius:22px 22px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));box-sizing:border-box;color:#4a3b36;text-align:center}
#wdS h3{margin:2px 0 2px;padding:0 40px;font:400 25px ${GF}}
#wdS .p{margin:0 0 10px;font-size:18px;color:#8a7d74}
#wdS .x{position:absolute;right:12px;top:10px;width:38px;height:38px;border-radius:50%;border:1.6px solid #e6c4c4;background:#fff;color:#b58f8f;font-size:16px;padding:0}
#wdS textarea{width:100%;box-sizing:border-box;height:110px;font:400 19px ${GF};line-height:1.5;border:1.5px solid #ead8d0;border-radius:6px;padding:12px;background:#fffdf6 repeating-linear-gradient(#fffdf6 0 27.5px,#efe4d6 27.5px 28.5px);background-position:0 11px;color:#4a3b36;resize:none;outline:none;box-shadow:0 2px 6px rgba(120,90,60,.08)}
#wdS .go{display:block;width:100%;margin:12px 0 0;min-height:48px;border:0;border-radius:24px;background:#526e80;color:#fff;font:400 21px ${GF}}
#wdS .go:disabled{opacity:.4}
#wdS .nt{margin:8px 0 0;font-size:14px;color:#a8958c}
#wdS .cn{margin:6px 0 0;font-size:15px;color:#7d8f9c}
#wdS .ask{margin:12px 0 0;padding:10px;border-radius:14px;background:#fff1ec;font-size:18px}
#wdS .ask button{font:400 18px ${GF};min-height:40px;margin:8px 4px 0;padding:2px 16px;border-radius:12px;border:1.5px solid #e6c4c4;background:#fff;color:#8a7d74}
#wdS .ask button.y{border:0;background:#c96f5b;color:#fff}
#wdL{position:fixed;inset:0;z-index:9000;pointer-events:none;overflow:hidden}
#wdL img{position:absolute;left:0;top:0;transform-origin:50% 50%;will-change:transform;filter:drop-shadow(0 1px 1.5px rgba(90,60,40,.45)) drop-shadow(0 0 1px rgba(90,60,40,.3))}
#wdL .tr{position:absolute;font-size:11px;line-height:1;color:#ffe9a8;text-shadow:0 0 4px #fff,0 0 1px #c9a56a;pointer-events:none}
#wdB{position:fixed;z-index:9001;pointer-events:none;background:#fffaf3;border:2px solid #e6d6cc;border-radius:16px;padding:7px 14px;font:400 18px ${GF};color:#4a3b36;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.12);opacity:0;transition:opacity .3s}
#wdB.on{opacity:1}
#wdB:after{content:"";position:absolute;left:var(--ax,50%);bottom:-8px;margin-left:-7px;border:7px solid transparent;border-top-color:#e6d6cc;border-bottom:0}`;document.head.appendChild(st)}

function close(){const o=$('wdS');if(o)o.remove()}
function open(){if(busy)return;close();pre();const n=count();
  const o=document.createElement('div');o.id='wdS';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',T('걱정인형'));
  o.innerHTML='<div class="wc"><button type="button" class="x" aria-label="'+esc(T('닫기'))+'">✕</button><h3>'+esc(T('걱정인형'))+'</h3><p class="p">'+esc(T('누구에게도 하지 못하는 말, 여기다가 해볼래요?'))+'</p>'+
    '<textarea maxlength="300" aria-label="'+esc(T('하지 못한 말'))+'"></textarea><button type="button" class="go" disabled>'+esc(T('접어 날리기'))+'</button>'+
    '<p class="nt">'+esc(T('어디에도 남지 않고, 다시 볼 수도 없어요.'))+'</p>'+(n?'<p class="cn">'+esc(T('지금까지 날려 보낸 걱정 {n}개',{n}))+'</p>':'')+'</div>';
  document.body.appendChild(o);
  const ta=o.querySelector('textarea'),go=o.querySelector('.go');
  ['keydown','keyup','input','compositionstart','compositionend'].forEach(t=>ta.addEventListener(t,ev=>ev.stopPropagation()));
  const sync=()=>{go.disabled=!ta.value.trim()};ta.addEventListener('input',sync);ta.addEventListener('compositionend',sync);
  setTimeout(()=>{try{ta.focus({preventScroll:true})}catch(e){}},60);
  /* 글을 쓰다 닫으면 한 번 물어봐요 */
  const tryClose=()=>{if(!ta.value.trim()){close();return}if(o.querySelector('.ask'))return;
    const a=document.createElement('div');a.className='ask';a.innerHTML=esc(T('이 글을 버릴까요?'))+'<br><button type="button" data-k="keep">'+esc(T('계속 쓰기'))+'</button><button type="button" class="y" data-k="drop">'+esc(T('버리기'))+'</button>';
    o.querySelector('.wc').appendChild(a)};
  o.addEventListener('click',e=>{
    const k=e.target.closest('[data-k]');if(k){if(k.dataset.k==='drop'){ta.value='';close()}else{const a=o.querySelector('.ask');if(a)a.remove();try{ta.focus()}catch(x){}}return}
    if(e.target===o||e.target.closest('.x')){tryClose();return}
    if(e.target.closest('.go')&&!go.disabled){
      /* 받아들이는 즉시 글을 지워요: 애니메이션에는 빈 종이만 */
      ta.value='';go.disabled=true;try{ta.blur()}catch(x){}
      const d=D();d.n++;try{saveR()}catch(x){}
      close();snd.init();fly()}})}

/* ---------- 소리 (종이 접는 스윽-톡 · 휙): 파일 없이 만들어요 ---------- */
const snd={ac:null,init(){try{if(!this.ac){const C=window.AudioContext||window.webkitAudioContext;if(C)this.ac=new C()}if(this.ac&&this.ac.state==='suspended')this.ac.resume()}catch(e){}},
  noise(dur){const a=this.ac,b=a.createBuffer(1,Math.ceil(a.sampleRate*dur),a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=a.createBufferSource();s.buffer=b;return s},
  /* 종이 접는 소리 「스윽-톡」(2026-12-14 지희가 예시 D로 골랐어요): 종이가 0.3초 스윽 미끄러지고, 0.27초에 낮고 둥근 톡 */
  fold(){try{const a=this.ac;if(!a||a.state!=='running')return;const t=a.currentTime;
      const s=this.noise(.32),h=a.createBiquadFilter(),l=a.createBiquadFilter(),g=a.createGain();h.type='highpass';h.frequency.value=900;l.type='lowpass';l.frequency.value=5000;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.15);g.gain.linearRampToValueAtTime(0,t+.3);s.connect(h);h.connect(l);l.connect(g);g.connect(a.destination);s.start(t);s.stop(t+.32);
      const t1=t+.27,o=a.createOscillator(),og=a.createGain();o.type='sine';o.frequency.value=420;og.gain.setValueAtTime(.2,t1);og.gain.exponentialRampToValueAtTime(.001,t1+.09);o.connect(og);og.connect(a.destination);o.start(t1);o.stop(t1+.1);
      const n=this.noise(.07),nl=a.createBiquadFilter(),ng=a.createGain();nl.type='lowpass';nl.frequency.value=1800;ng.gain.setValueAtTime(.24,t1);ng.gain.exponentialRampToValueAtTime(.001,t1+.06);n.connect(nl);nl.connect(ng);ng.connect(a.destination);n.start(t1);n.stop(t1+.07)}catch(e){}},
  whoosh(){try{const a=this.ac;if(!a||a.state!=='running')return;const t=a.currentTime,s=this.noise(.75),f=a.createBiquadFilter(),g=a.createGain();f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(380,t);f.frequency.exponentialRampToValueAtTime(2200,t+.55);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.12);g.gain.exponentialRampToValueAtTime(.001,t+.7);s.connect(f);f.connect(g);g.connect(a.destination);s.start(t);s.stop(t+.75)}catch(e){}}};

/* ---------- 접어 날리기 ---------- */
let busy=false,timers=[],layer=null,cur=null;
const later=(ms,fn)=>{timers.push(setTimeout(fn,ms))};
function cleanup(){timers.forEach(clearTimeout);timers=[];if(layer){layer.remove();layer=null}const b=$('wdB');if(b)b.remove();
  if(cur&&cur.im&&cur.src){cur.im.src=cur.src}cur=null;busy=false}
function bubble(d){useG();const b=document.createElement('div');b.id='wdB';b.setAttribute('role','status');b.textContent=T('이제 날려버렸어요!');document.body.appendChild(b);
  const P=d?anchor(d,HEAD):{x:innerWidth/2,y:innerHeight*.45},w=b.offsetWidth,h=b.offsetHeight,x=Math.max(8,Math.min(innerWidth-8-w,P.x-w/2)),y=Math.max(8,P.y-h-14);
  b.style.left=x+'px';b.style.top=y+'px';b.style.setProperty('--ax',(Math.max(14,Math.min(w-14,P.x-x)))+'px');
  requestAnimationFrame(()=>b.classList.add('on'));later(2000,()=>b.classList.remove('on'));later(2400,()=>{b.remove();busy=false})}
/* 인형 그림 안의 좌표 → 화면 좌표 (확대·축소·좌우 뒤집기 반영) */
function mirrored(el){try{let e=el;for(let i=0;i<3&&e;i++,e=e.parentElement){const t=getComputedStyle(e).transform;if(t&&t!=='none'){const m=new DOMMatrix(t);if(m.a<0)return true}}}catch(x){}return false}
function anchor(d,p){const r=d.im.getBoundingClientRect(),mir=mirrored(d.im),x=mir?W0-p[0]:p[0];return {x:r.left+x/W0*r.width,y:r.top+p[1]/H0*r.height,s:r.width/W0,mir}}
/* 창문 유리 가운데 (창문이 방에 없으면 null) */
function winPt(){try{const A=window.CTWRoom,f=A&&A.L.find(q=>q.k==='window');if(!f||A.hid(f))return null;const g=$('wdw'),el=(g&&g.getBoundingClientRect().width)?g:f.el;if(!el)return null;const r=el.getBoundingClientRect();if(!r.width)return null;return {x:r.left+r.width/2,y:r.top+r.height*.45,w:r.width}}catch(e){return null}}
function fly(){busy=true;const d=doll();
  if(!d||reduce()){later(350,()=>bubble(d));return}
  /* 키보드가 내려갈 때까지 잠깐 기다렸다가 시작해요 */
  later(380,()=>{const d2=doll();if(!d2){bubble(null);return}
    useG();const dr=dir(),pr=pdir();cur={im:d2.im,src:d2.im.getAttribute('src')};
    layer=document.createElement('div');layer.id='wdL';document.body.appendChild(layer);
    const pp=document.createElement('img');pp.alt='';pp.src=pr+'paper-1.png';layer.appendChild(pp);
    const A0=anchor(d2,FOLD),k=Math.max(.25,A0.s*.62),PW=240*k;pp.style.width=PW+'px';pp.style.height=PW+'px';
    const at=(x,y,sc,rot,flip)=>'translate('+(x-PW/2)+'px,'+(y-PW/2)+'px) rotate('+(rot||0)+'deg) scale('+(flip?-sc:sc)+','+sc+')';
    const mir=A0.mir,sx=innerWidth/2,sy=innerHeight*.82;
    /* 0~0.45초: 빈 종이가 두 손 앞으로, 인형은 두 손을 모아요 */
    d2.im.src=dr+'doll-fold.png';
    pp.animate([{transform:at(sx,sy,1.7,-8),opacity:0},{transform:at(A0.x,A0.y,1,0),opacity:1}],{duration:450,easing:'cubic-bezier(.3,.7,.4,1)',fill:'forwards'});
    /* 0.45~1.2초: 빈 종이 → 반쯤 접힘 → 비행기 */
    const pop=src=>{pp.src=src;pp.animate([{transform:at(A0.x,A0.y,1.1,mir?6:-6,mir)},{transform:at(A0.x,A0.y,1,0,mir)}],{duration:180,easing:'ease-out',fill:'forwards'})};
    /* 「톡」이 종이가 접히는 순간(0.52초·0.85초)에 맞게 0.27초 먼저 소리를 시작해요 */
    later(250,()=>snd.fold());later(580,()=>snd.fold());
    later(520,()=>pop(pr+'paper-2.png'));
    later(850,()=>pop(pr+'paper-3.png'));
    /* 1.2~1.55초: 던지는 팔을 뻗고, 비행기는 손끝으로 */
    later(1200,()=>{const d3=doll();if(!d3){cleanup();bubble(null);return}d3.im.src=dr+'doll-throw.png';
      const H=anchor(d3,HAND);
      pp.animate([{transform:at(A0.x,A0.y,1,0,mir)},{transform:at(H.x,H.y,1.25,mir?8:-8,mir)}],{duration:350,easing:'ease-in-out',fill:'forwards'});
      /* 1.55~2.9초: 오른쪽 위로 곡선을 그리며 화면 밖으로 */
      later(350,()=>{snd.whoosh();const C=winPt(),ks=[];
        if(C){/* 창문 속으로: 곡선을 그리며 날아가 점점 작아지다 사라져요. 창문이 반대쪽이면 비행기가 몸을 돌려요 */
          const left=C.x<H.x,cx=(H.x+C.x)/2,cy=Math.min(H.y,C.y)-Math.max(60,Math.abs(C.x-H.x)*.25);
          for(let i=0;i<=12;i++){const t=i/12,u=1-t,x=u*u*H.x+2*u*t*cx+t*t*C.x,y=u*u*H.y+2*u*t*cy+t*t*C.y,turn=left!==mir?Math.min(1,t*4):0,fx=(mir?-1:1)*(1-2*turn),sc=(1.25+.25*Math.min(1,t*5))*(1-.85*t*t);
            ks.push({transform:'translate('+(x-PW/2)+'px,'+(y-PW/2)+'px) rotate('+((fx<0?1:-1)*(10+8*Math.sin(t*3.14)))+'deg) scale('+(fx*sc)+','+sc+')',opacity:t>.85?Math.max(0,(1-t)/.15):1})}}
        else{const ex=mir?-PW:innerWidth+PW,ey=-PW,cx=H.x+(ex-H.x)*.45,cy=H.y-30;
          for(let i=0;i<=10;i++){const t=i/10,u=1-t,x=u*u*H.x+2*u*t*cx+t*t*ex,y=u*u*H.y+2*u*t*cy+t*t*ey;ks.push({transform:at(x,y,(1.25+.25*Math.min(1,t*5))*(1-.35*t),(mir?1:-1)*(8+22*t),mir)})}}
        const an=pp.animate(ks,{duration:C?1500:1350,easing:C?'cubic-bezier(.35,0,.6,1)':'cubic-bezier(.45,0,.8,.6)',fill:'forwards'});
        /* 날아가는 길에 작은 반짝이 꼬리 */
        const trail=n=>{if(!layer||n>16)return;const r=pp.getBoundingClientRect();if(r.width){const s=document.createElement('span');s.className='tr';s.textContent=n%2?'✦':'·';s.style.left=(r.left+r.width/2-4+(Math.random()*8-4))+'px';s.style.top=(r.top+r.height/2-4+(Math.random()*8-4))+'px';layer.appendChild(s);
          s.animate([{opacity:.95,transform:'scale(1)'},{opacity:0,transform:'translateY(6px) scale(.4)'}],{duration:650,fill:'forwards'})}later(85,()=>trail(n+1))};
        later(60,()=>trail(0));
        /* 창문에 닿으면 작은 반짝임 */
        if(C)later(1450,()=>{if(!layer)return;const sp=document.createElement('span');sp.textContent='✦';sp.style.cssText='position:absolute;left:'+(C.x-9)+'px;top:'+(C.y-12)+'px;font-size:18px;color:#fff7c2;text-shadow:0 0 8px #fff';layer.appendChild(sp);
          sp.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1.3)',opacity:1,offset:.4},{transform:'scale(.8)',opacity:0}],{duration:600,fill:'forwards'})});
        later(350,()=>{const d4=doll();if(d4)d4.im.src=cur?cur.src:d4.im.src});
        an.onfinish=()=>later(C?450:0,()=>{if(layer){layer.remove();layer=null}const d5=doll();if(cur&&cur.im&&cur.src)cur.im.src=cur.src;cur=null;bubble(d5)})})})})}
/* 방을 벗어나면(다른 화면·앱 숨김) 정리해요 */
setInterval(()=>{if(!busy||!layer)return;const sub=$('sub');if(document.hidden||(sub&&!sub.hidden)){cleanup()}},300);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&busy)cleanup()});

/* ---------- 방에 연결 ---------- */
function boot(){const h=$('wdl');if(!h){setTimeout(boot,400);return}
  if(!h._wd){h._wd=1;h.addEventListener('click',e=>{e.stopPropagation();const A=window.CTWRoom;if(A&&A.edit)return;open()})}
  const lab=()=>{try{const n=count();h.setAttribute('aria-label',T('걱정인형')+(n?' · '+T('날려 보낸 걱정 {n}개',{n}):''))}catch(e){}};lab();setInterval(()=>{if(!document.hidden)lab()},3000)}
boot();
window.CTWWorry={open,count,_busy:()=>busy};
})();
