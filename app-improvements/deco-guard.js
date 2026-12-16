/* 꾸미기 중 스티커를 끌 때 화면이 같이 움직이지 않게 (2026-12-16 지희: 달력에서 김밥 스티커를 아래로 끌면 방으로 가져요).
   폰 브라우저의 「당겨서 새로고침」·화면 밀기가 스티커 끌기보다 먼저 잡히면 앱이 다시 열려 방으로 돌아가요.
   꾸미기 모드(TODAY·주간·달력)에서 스티커나 손잡이를 잡고 움직이는 동안만 막아요. 스티커 기록은 건드리지 않아요. */
(()=>{'use strict';
const deco=()=>/\bwm-(deco|kedit)\b/.test(document.body.className);
let hold=false;
document.addEventListener('touchstart',e=>{hold=deco()&&!!(e.target.closest&&e.target.closest('.dol .dob,.ctw-tray-grip'))},{capture:true,passive:true});
document.addEventListener('touchmove',e=>{if(hold&&e.cancelable)e.preventDefault()},{capture:true,passive:false});
const end=e=>{if(!e.touches||!e.touches.length)hold=false};
document.addEventListener('touchend',end,{capture:true,passive:true});document.addEventListener('touchcancel',end,{capture:true,passive:true});
/* 꾸미기 중엔 화면 끝에서 당겨도 새로고침되지 않게 */
const sync=()=>document.documentElement.classList.toggle('ctw-decoing',deco());
new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});sync();
const st=document.createElement('style');st.textContent='html.ctw-decoing,html.ctw-decoing body,html.ctw-decoing #sub .sbody{overscroll-behavior-y:none}';document.head.appendChild(st);
})();
