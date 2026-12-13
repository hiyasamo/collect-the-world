/* 냥고고 스탬프북
   - 5연승할 때마다 게임(index.html 냥고고)이 R.game.stamps에 도장을 하나 넣어요: {at: 찍은 시각, k: 'o' 주황 · 'p' 보라 · 'g' 금색(대장 고양이 5연승), t: 1이면 예전 소원권에서 옮겨 온 도장}
   - 예전 소원권(R.game.tickets)은 지우지 않아요. 스탬프북 아래 「예전 소원권」에서 계속 볼 수 있어요.
   - 방 소품 스탬프북(책 고양이, 누르는 자리 #nsb)과 게임의 연승 발바닥을 누르면 이 책이 열려요.
   - 한 쪽에 10칸. 도장 10개를 모으면 대장 고양이가 열려요. 그림: nyang/stamp-orange·purple·gold.png, nyang/stamp-paper.jpg, 스킨 폴더마다 stampbook.png */
(function(){
const $=id=>document.getElementById(id);
const T=(s,v)=>(window.T?window.T(s,v):String(s).replace(/\{(\w+)\}/g,(m,k)=>v&&v[k]!=null?v[k]:m));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PER=10,NA='nyang/';
const G=()=>{try{if(window._gq)return window._gq.D()}catch(e){}try{return R.game||{}}catch(e){return {}}};
const list=()=>{const d=G();return Array.isArray(d.stamps)?d.stamps:[]};
const tickets=()=>{const d=G();return Array.isArray(d.tickets)?d.tickets:[]};
const INK={o:['orange','#c8574b'],p:['purple','#5b5b9a'],g:['gold','#b48a2c']};
/* 도장마다 기울기가 달라요 (찍은 시각으로 정해서 열 때마다 같아요) */
const tilt=st=>((Math.floor((st.at||0)/1000)%17)-8);
function html(st,size){const k=INK[st.k]?st.k:'o';
  return '<span class="nst nst-'+k+'" style="--s:'+(size||80)+'px;--r:'+tilt(st)+'deg"><img src="'+NA+'stamp-'+INK[k][0]+'.png" alt=""><i>'+esc(T(k==='g'?'대장':'5연승'))+'</i></span>'}
const ymd=t=>{const d=new Date(t);return d.getFullYear()+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+String(d.getDate()).padStart(2,'0')};

{const sc=document.createElement('style');sc.textContent=`
.nst{position:relative;display:inline-block;width:var(--s);height:var(--s);transform:rotate(var(--r));flex:none}
.nst img{display:block;width:100%;height:100%;mix-blend-mode:multiply;opacity:.92;pointer-events:none}
.nst i{position:absolute;left:0;right:0;top:73.5%;text-align:center;font:400 calc(var(--s)*.12)/1 "Gamja Flower",sans-serif;font-style:normal;letter-spacing:.04em;pointer-events:none;opacity:.9}
.nst-o i{color:#c8574b}.nst-p i{color:#5b5b9a}.nst-g i{color:#b48a2c}
#nsbOv{position:fixed;inset:0;z-index:99970;background:rgba(60,56,48,.4);display:flex;align-items:flex-end;justify-content:center;font-family:"Gamja Flower",sans-serif}
#nsbOv .wc{position:relative;width:100%;max-width:460px;max-height:96dvh;overflow-y:auto;display:flex;flex-direction:column;align-items:center;background:#faf7f0;border-radius:22px 22px 0 0;padding:14px 14px calc(12px + env(safe-area-inset-bottom,0px));box-sizing:border-box;color:#49473e}
#nsbOv h3{margin:0 0 2px;padding:0 44px;font-weight:400;font-size:24px;line-height:1.25;text-align:center}
#nsbOv .sub{margin:0 0 10px;font-size:15px;color:#7c786d;text-align:center}
#nsbOv .x{position:absolute;right:14px;top:12px;width:38px;height:38px;border-radius:50%;border:1.5px solid #ded5c5;background:#fff;color:#7c786d;padding:0;font-size:16px;z-index:3}
#nsbOv .pg{position:relative;width:min(100%,380px);aspect-ratio:720/1000;background:#fbf4e3 url(${NA}stamp-paper.jpg) center/100% 100% no-repeat;border-radius:4px 12px 12px 4px;box-shadow:3px 4px 0 #e6dccb,0 2px 10px rgba(60,56,48,.12);container-type:inline-size;flex:none}
#nsbOv .pn{position:absolute;top:3.4%;left:0;right:0;text-align:center;font-size:5cqw;color:#7c786d}
#nsbOv .gd{position:absolute;left:12%;right:4%;top:11%;bottom:3%;display:flex;flex-wrap:wrap;justify-content:center;align-content:flex-start;gap:1.6cqw 1cqw}
#nsbOv .sl{width:32%;display:flex;flex-direction:column;align-items:center;gap:1cqw;border:0;background:none;padding:0;color:inherit;font:inherit}
#nsbOv .sl .nst{--s:20cqw!important}
#nsbOv .em{width:18cqw;height:18cqw;margin:1cqw;border-radius:50%;border:2.5px dashed #dccfb7;display:flex;align-items:center;justify-content:center;color:#cbbd9f;font-size:6cqw;box-sizing:border-box}
#nsbOv .dt{font-size:4.2cqw;color:#6d675b;min-height:1.2em}
#nsbOv .nv{display:flex;align-items:center;justify-content:space-between;width:min(100%,380px);margin:10px 0 0;color:#7c786d;font-size:17px}
#nsbOv .nv button,#nsbOv .bt{min-height:44px;padding:0 16px;border-radius:12px;border:1.5px solid #ded5c5;background:#fff;color:#526e80;font:400 18px "Gamja Flower",sans-serif}
#nsbOv .nv button:disabled{opacity:.35}
#nsbOv .old{margin-top:10px;border:0;background:none;color:#7c786d;font:400 16px "Gamja Flower",sans-serif;text-decoration:underline;min-height:40px}
#nsbOv .hint{margin:8px 0 0;font-size:15px;color:#7c786d;text-align:center}
#nsbOv .big{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#faf7f0;border-radius:22px 22px 0 0;padding:20px;text-align:center;min-height:100%;box-sizing:border-box}
#nsbOv .big h4{margin:6px 0 0;font-weight:400;font-size:24px}#nsbOv .big p{margin:0;font-size:17px;color:#6d675b}
#nsbOv .big img.tk{width:min(88vw,400px);height:auto;border-radius:8px;box-shadow:0 4px 14px rgba(60,56,48,.15)}
#nsbOv .big .row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px}`;document.head.appendChild(sc)}

let page=0;
function close(){const o=$('nsbOv');if(o)o.remove()}
function render(o){const L=list(),n=L.length,P=Math.max(1,Math.ceil(n/PER));page=Math.max(0,Math.min(P-1,page));
  const gold=L.filter(s=>s.k==='g').length;
  let sub=n?T('도장 {n}개',{n}):T('아직 도장이 없어요');if(gold)sub+=' · '+T('금색 {n}개',{n:gold});
  let g='';for(let i=0;i<PER;i++){const j=page*PER+i,st=L[j];
    g+=st?'<button type="button" class="sl" data-i="'+j+'" aria-label="'+esc(T('{n}번째 도장 · {d}',{n:j+1,d:ymd(st.at)}))+'">'+html(st,80)+'<span class="dt">'+ymd(st.at)+'</span></button>'
         :'<div class="sl" aria-hidden="true"><div class="em">'+(j+1)+'</div><span class="dt"></span></div>'}
  const tk=tickets().length;
  o.querySelector('.wc').innerHTML='<button type="button" class="x" aria-label="'+esc(T('닫기'))+'">✕</button><h3>'+esc(T('냥고고 스탬프북'))+'</h3><p class="sub">'+esc(sub)+'</p>'
    +'<div class="pg"><div class="pn">'+esc(T('{n}쪽',{n:page+1}))+'</div><div class="gd">'+g+'</div></div>'
    +(P>1?'<div class="nv"><button type="button" data-p="-1"'+(page?'':' disabled')+'>‹ '+esc(T('이전 쪽'))+'</button><span>'+(page+1)+' / '+P+'</span><button type="button" data-p="1"'+(page<P-1?'':' disabled')+'>'+esc(T('다음 쪽'))+' ›</button></div>':'')
    +'<p class="hint">'+esc(n>=10?T('대장 고양이를 5연승하면 금색 도장을 찍어 줘요'):n?T('도장 10개를 모으면 대장 고양이가 나타나요 ({n}/10)',{n}):T('냥고고에서 5연승하면 첫 도장을 찍어 줘요'))+'</p>'
    +(tk?'<button type="button" class="old" data-old="1">'+esc(T('예전 소원권 {n}장 보기',{n:tk}))+'</button>':'')}
function big(o,i){const L=list(),st=L[i];if(!st)return;const old=o.querySelector('.big');if(old)old.remove();const d=new Date(st.at);
  const b=document.createElement('div');b.className='big';
  b.innerHTML=html(st,190)+'<h4>'+esc(T('{n}번째 도장',{n:i+1}))+'</h4><p>'+esc(T('{y}년 {m}월 {d}일',{y:d.getFullYear(),m:d.getMonth()+1,d:d.getDate()}))+'</p>'
    +(st.k==='g'?'<p>'+esc(T('대장 고양이를 5연승했어요'))+'</p>':st.t?'<p>'+esc(T('예전 소원권에서 옮겨 온 도장이에요'))+'</p>':'')
    +'<div class="row"><button type="button" class="bt" data-b="-1"'+(i?'':' disabled')+'>‹</button><button type="button" class="bt" data-c="1">'+esc(T('닫기'))+'</button><button type="button" class="bt" data-b="1"'+(i<L.length-1?'':' disabled')+'>›</button></div>';
  b.onclick=e=>{e.stopPropagation();const m=e.target.closest('[data-b]');if(m&&!m.disabled){big(o,i+ +m.dataset.b);return}if(e.target.closest('[data-c]'))b.remove()};
  o.querySelector('.wc').appendChild(b)}
async function oldT(o,i){const L=tickets();if(!L.length)return;i=Math.max(0,Math.min(L.length-1,i));const prev=o.querySelector('.big');if(prev)prev.remove();
  const b=document.createElement('div');b.className='big';
  b.innerHTML='<h4>'+esc(T('예전 소원권'))+'</h4><p>'+esc(L.length>1?(i+1)+' / '+L.length:'')+'</p><img class="tk" alt="'+esc(T('소원권'))+'"><div class="row"><button type="button" class="bt" data-t="-1"'+(i?'':' disabled')+'>‹</button><button type="button" class="bt" data-s="1">'+esc(T('이미지 저장'))+'</button><button type="button" class="bt" data-c="1">'+esc(T('닫기'))+'</button><button type="button" class="bt" data-t="1"'+(i<L.length-1?'':' disabled')+'>›</button></div>';
  let cv=null;
  b.onclick=e=>{e.stopPropagation();const m=e.target.closest('[data-t]');if(m&&!m.disabled){oldT(o,i+ +m.dataset.t);return}
    if(e.target.closest('[data-s]')&&cv&&window._gq&&_gq.saveCard){_gq.saveCard(cv);return}if(e.target.closest('[data-c]'))b.remove()};
  o.querySelector('.wc').appendChild(b);
  try{cv=window._gq&&_gq.card?await _gq.card(i):null;const im=b.querySelector('img.tk');if(cv&&im)im.src=cv.toDataURL('image/png')}catch(e){}}
function open(){close();const o=document.createElement('div');o.id='nsbOv';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',T('냥고고 스탬프북'));
  o.innerHTML='<div class="wc"></div>';page=Math.max(0,Math.ceil(list().length/PER)-1);render(o);document.body.appendChild(o);
  o.addEventListener('click',e=>{if(e.target===o||e.target.closest('.x')){close();return}
    const p=e.target.closest('[data-p]');if(p&&!p.disabled){page+= +p.dataset.p;render(o);return}
    const s=e.target.closest('[data-i]');if(s){big(o,+s.dataset.i);return}
    if(e.target.closest('[data-old]'))oldT(o,tickets().length-1)})}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nsbOv')){const b=$('nsbOv').querySelector('.big');if(b)b.remove();else close()}});

/* 방의 스탬프북: 누르면 열고, 도장 수를 알려줘요 */
function boot(){const h=$('nsb');if(!h){setTimeout(boot,500);return}
  if(!h._ns){h._ns=1;h.addEventListener('click',e=>{e.stopPropagation();open()})}
  const lab=()=>{try{h.setAttribute('aria-label',T('스탬프북 · 도장 {n}개',{n:list().length}))}catch(e){}};lab();setInterval(()=>{if(!document.hidden)lab()},3000)}
boot();
window.CTWStamp={open,close,html,list,count:()=>list().length};
})();
