/* 실수로 앱이 다시 열리거나 닫히지 않게 (2026-12-18 지희: "실수로 새로고침 진짜 많이 해", "방에서 양쪽 끝에 가려고 밀다가 앱 밖으로 나가져")
   1) 당겨서 새로고침 끄기: 앱 전체에서 화면을 아래로 당겨도 새로고침되지 않아요(꾸미기 중에만 막던 걸 넓혔어요).
   2) 방에서 뒤로 가기(폰 가장자리 밀기)가 들어와도 앱이 닫히지 않게: 맨 밑에 '받침' 기록을 하나 깔고, 거기까지 뒤로 가면 다시 앞으로 돌려놔요.
      다른 화면(일기·여행 수첩…)의 뒤로 가기는 ui.js가 그대로 닫아 줘요.
      브라우저 규칙: 화면을 한 번도 안 건드리고 뒤로 가기만 두 번 연달아 하면 닫혀요(일부러 나갈 땐 이렇게). 그래서 화면을 만질 때마다 받침을 다시 깔아요.
   기록(R)은 건드리지 않아요. */
(function(){
'use strict';
const css=document.createElement('style');css.textContent='html,body{overscroll-behavior-y:none}';document.head.appendChild(css);
function arm(){try{
  let s=history.state||{};
  if(!s.ctwBase&&!s.ctwGuard&&!s.ctwSheet){history.replaceState(Object.assign({},s,{ctwBase:1}),'');s=history.state||{}}
  if(s.ctwBase&&!s.ctwGuard)history.pushState({ctwGuard:1},'')}catch(e){}}
/* 처음 만질 때 깔고(브라우저는 손대지 않은 페이지가 넣은 기록을 건너뛰어요), 그 뒤로도 만질 때마다 확인 */
['pointerdown','keydown'].forEach(t=>window.addEventListener(t,arm,{capture:true,passive:true}));
/* 받침까지 뒤로 왔으면 바로 다시 앞으로 (ui.js가 열린 화면을 닫은 다음에) */
window.addEventListener('popstate',()=>setTimeout(arm,0));
window.CTWStay={arm};
})();
