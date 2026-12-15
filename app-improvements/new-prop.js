/* 게임으로 생긴 소품을 방에 바로 놓아 주기 (2026-12-15 지희)
   - 스탬프북(냥고고 첫 5연승) · 카드 상자(빗길 우편배달 10판, 판을 더 깨면 은빛·반짝이·빛나는 상자) · 피운 꽃 화분(바람꽃 처음 다 피우기)
   - 받는 순간 방의 원래 자리에 놓여요(창고에서 꺼낼 필요 없어요)
   - 게임을 닫고 방이 보이면 그 소품이 반짝이고 말풍선 「✨ 새 소품」 + 「바로 꾸미기」(꾸미기가 켜지고 그 소품이 골라져 있어요)
   - 말풍선은 한 번만. 다른 데를 누르면 사라져요. 넓은 방에서 화면 밖이면 그쪽으로 방을 밀어 보여 줘요
   기록: R.newP = {소품 키: 본 단계} (새 필드). 처음 한 번은 이미 받은 소품을 본 것으로 적어 둬요(이미 창고에 넣어 둔 걸 다시 꺼내지 않게) */
(function(){
'use strict';
const P=[
  {k:'stampbook',n:'스탬프북',st:()=>{try{return window.CTWStamp&&CTWStamp.count()>0?1:0}catch(e){return 0}},why:()=>'냥고고 5연승 선물이에요'},
  {k:'cardbox',n:'카드 상자',st:()=>{try{return window.CTWRain&&CTWRain.boxStage?(+CTWRain.boxStage()||0):0}catch(e){return 0}},
    why:s=>['','빗길 우편배달 10판 선물이에요','카드 상자가 은빛이 됐어요','카드 상자에 반짝이가 붙었어요','빛나는 카드를 받았어요'][s]||'',
    title:s=>s>1?'✨ 카드 상자가 바뀌었어요':'✨ 새 소품: 카드 상자'},
  {k:'wfdone',n:'피운 꽃 화분',st:()=>{try{return window.CTWWishFlower&&CTWWishFlower.done()>0?1:0}catch(e){return 0}},why:()=>'바람꽃을 다 피웠어요'}];
let queue=[],showing=null,bub=null,timer=0;
const C=()=>window.CTWRoom;
function seen(){if(!R.newP||typeof R.newP!=='object'){R.newP={};P.forEach(p=>{const s=p.st();if(s)R.newP[p.k]=s});saveR()}return R.newP}
/* 방이 보이고 위를 덮은 창(게임·창고·설정)이 없을 때만 */
function clear(){const A=C();if(!A||!A.ready||A.edit)return false;const room=A.room;if(!room||room.offsetParent===null||document.hidden)return false;
  const v=(room.parentElement||room).getBoundingClientRect(),x=Math.max(10,Math.min(innerWidth-10,v.left+v.width/2)),y=Math.max(10,Math.min(innerHeight-10,v.top+Math.min(v.height,innerHeight)/2));
  const e=document.elementFromPoint(x,y);return !!e&&(room.contains(e)||(room.parentElement&&room.parentElement.contains(e)))}
function check(){const A=C();if(!A||!A.ready)return;/* 처음 적어 두기는 세 기능이 다 불러와진 뒤에(늦게 불러와져서 이미 받은 걸 새것으로 알면 안 돼요) */if(!R.newP&&!(window.CTWStamp&&window.CTWRain&&window.CTWWishFlower))return;const S0=seen();
  P.forEach(p=>{const s=p.st(),was=+S0[p.k]||0;if(s<=was||queue.some(q=>q.p===p)||(showing&&showing.p===p))return;
    const f=A.L.find(q=>q.k===p.k);if(!f){S0[p.k]=s;saveR();return}
    /* 처음 받을 때만 방에 꺼내 놓아요. 업그레이드는 방에 있을 때만 반짝 */
    if(!was&&A.hid(f)){const o=A.S[f.k]||{};delete o.hid;A.S[f.k]=o;try{A.apply(f);A.reorder()}catch(e){}saveR()}
    if(A.hid(f)){S0[p.k]=s;saveR();return}
    queue.push({p,s,f})});
  if(!showing&&queue.length&&clear())show(queue.shift())}
function panTo(f){try{const W=window.CTWWide;if(!W||!W.on())return;const r=f.el.getBoundingClientRect(),v=(C().room.parentElement||C().room).getBoundingClientRect();
  if(r.left<v.left+10||r.right>v.right-10)W.set(W.off()+((v.left+v.width/2)-(r.left+r.width/2)))}catch(e){}}
function css(){if(document.getElementById('ctwNewCss'))return;const s=document.createElement('style');s.id='ctwNewCss';
  s.textContent='.ctwNewGlow{animation:ctwNG 1.1s ease-in-out 4 alternate}'
  +'@keyframes ctwNG{from{filter:drop-shadow(0 0 2px #fff7b0)}to{filter:drop-shadow(0 0 7px #fff7b0) drop-shadow(0 0 14px #ffd54a)}}'
  +'.ctwNewSp{position:absolute;z-index:60;pointer-events:none;color:#ffcf3f;text-shadow:0 0 6px #fff;line-height:1;animation:ctwNS 1.2s ease-in-out infinite alternate}'
  +'@keyframes ctwNS{from{transform:scale(.6) rotate(0);opacity:.35}to{transform:scale(1.15) rotate(25deg);opacity:1}}'
  +'#ctwNewB{position:fixed;z-index:9990;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;background:#fffdf8;border:2px solid #4a3b36;border-radius:18px;padding:8px 14px 10px;text-align:center;font-family:"Gamja Flower",sans-serif;color:#4a3b36;box-shadow:0 4px 14px rgba(0,0,0,.16);white-space:nowrap;line-height:1.25;animation:ctwNB .35s ease-out}'
  +'#ctwNewB.dn{transform:translate(-50%,0)}'
  +'#ctwNewB b{font-size:19px;font-weight:400}#ctwNewB small{font-size:14px;color:#9a8374;margin:1px 0 7px}'
  +'#ctwNewB button{font-family:inherit;font-size:17px;border:0;background:#4a3b36;color:#fff;border-radius:14px;padding:4px 16px;cursor:pointer}'
  +'#ctwNewB:after{content:"";position:absolute;left:var(--ax,50%);bottom:-9px;margin-left:-8px;border:8px solid transparent;border-top-color:#4a3b36;border-bottom:0}'
  +'#ctwNewB.dn:after{bottom:auto;top:-9px;border-top:0;border-bottom:8px solid #4a3b36}'
  +'@keyframes ctwNB{from{opacity:0;margin-top:8px}to{opacity:1;margin-top:0}}';
  document.head.appendChild(s)}
function close(){if(bub){bub.remove();bub=null}document.removeEventListener('pointerdown',outside,true);window.removeEventListener('resize',close);showing=null;setTimeout(check,600)}
function outside(e){if(bub&&!bub.contains(e.target))close()}
function show(q){const A=C(),f=q.f,p=q.p;showing=q;css();panTo(f);
  const S0=seen();S0[p.k]=q.s;saveR();
  /* 반짝: 4번 숨쉬듯 빛나고, 둘레에 반짝이 */
  f.el.classList.remove('ctwNewGlow');void f.el.offsetWidth;f.el.classList.add('ctwNewGlow');setTimeout(()=>f.el.classList.remove('ctwNewGlow'),4600);
  const b=A.boxOf(f),room=A.room,sp=[];[[-4,-2,'✧',16],[b[2]+1,1,'✦',20],[b[2]*.45,-5,'✦',14],[-2,b[3]+.5,'✦',18],[b[2]+2,b[3]-1,'✧',15]].forEach((d,i)=>{const e=document.createElement('span');e.className='ctwNewSp';e.textContent=d[2];e.style.left=(b[0]+d[0])+'%';e.style.top=(b[1]+d[1])+'%';e.style.fontSize=d[3]+'px';e.style.animationDelay=(i*.18)+'s';room.appendChild(e);sp.push(e)});
  setTimeout(()=>sp.forEach(e=>e.remove()),5200);
  /* 말풍선 */
  setTimeout(()=>{if(showing!==q)return;const r=f.el.getBoundingClientRect();const B=bub=document.createElement('div');B.id='ctwNewB';B.setAttribute('role','dialog');
    B.innerHTML='<b></b><small></small><button type="button">바로 꾸미기</button>';
    B.querySelector('b').textContent=(p.title?p.title(q.s):'✨ 새 소품: '+p.n);B.querySelector('small').textContent=p.why(q.s);
    document.body.appendChild(B);
    const up=r.top>140,cx=r.left+r.width/2;B.classList.toggle('dn',!up);B.style.top=(up?r.top-10:r.bottom+10)+'px';
    const w=B.offsetWidth,lx=Math.max(w/2+8,Math.min(innerWidth-w/2-8,cx));B.style.left=lx+'px';B.style.setProperty('--ax',Math.max(18,Math.min(w-18,w/2+(cx-lx)))+'px');
    B.querySelector('button').onclick=e=>{e.stopPropagation();close();try{if(A.enterSel)A.enterSel(f)}catch(x){}};
    setTimeout(()=>{document.addEventListener('pointerdown',outside,true);window.addEventListener('resize',close)},300)},450)}
setInterval(check,800);
window.CTWNewProp={check,showing:()=>!!showing,bubble:()=>bub};
})();
