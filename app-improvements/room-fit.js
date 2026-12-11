/* 세로로 길게 그린 스킨(900×2000, 위 120px 벽·아래 130px 바닥 여유분)을 폰 화면에 딱 맞게:
   화면보다 길면 위·아래 여유분만 잘라서 보여줘요(위:아래 = 120:130 비율로). 여유분보다 더 길면 그만큼은 지금처럼 스크롤.
   물건 자리·누르는 자리는 그림 기준 그대로라 바뀌지 않아요. 예전 스킨(898×1752)은 건드리지 않아요. */
(function(){
'use strict';
const TOP=120,BOT=130,CW=900;
let last='';
function reset(room,p){if(room.style.marginTop)room.style.marginTop='';if(p.style.height){p.style.height='';p.style.overflow=''}document.documentElement.classList.remove('ctw-fit-on')}
function fit(){
  const A=window.CTWRoom;if(!A||!A.ready)return;const room=A.room,p=room&&room.parentElement;if(!p)return;
  if(!(A.XK&&A.XK.tall)||A.edit){if(!A.edit)reset(room,p);return}
  if(room.offsetParent===null)return;
  const W=room.offsetWidth,H=room.offsetHeight,sc=W/CW;if(!W||!H)return;
  const pTop=p.getBoundingClientRect().top+window.scrollY,avail=window.innerHeight-Math.max(0,pTop);
  const E=H-avail,key=[W,H,avail].join(',');if(key===last)return;last=key;
  if(E<=0){reset(room,p);document.documentElement.classList.add('ctw-fit-on');return}
  const mt=TOP*sc,mb=BOT*sc;let t=Math.min(mt,E*TOP/(TOP+BOT)),b=Math.min(mb,E-t);if(t+b<E)t=Math.min(mt,E-b);
  room.style.marginTop=(-t).toFixed(1)+'px';p.style.height=(H-t-b).toFixed(1)+'px';p.style.overflow='clip';
  document.documentElement.classList.add('ctw-fit-on');
}
function kick(){last='';fit()}
window.addEventListener('resize',()=>setTimeout(kick,60));
if(window.visualViewport)window.visualViewport.addEventListener('resize',()=>setTimeout(kick,60));
setInterval(fit,800);setTimeout(fit,300);setTimeout(fit,1500);
window.CTWRoomFit={fit:kick};
})();
