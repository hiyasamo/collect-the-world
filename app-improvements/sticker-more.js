/* 다이어리 스티커 상자에 「여행」「음식」 칸 (2026-12-16, 지희)
   여행자 수첩 스티커(동생 그림)를 TODAY · 주간 · 월간 꾸미기에서도 같이 써요. 그림 파일은 수첩과 같은 걸 써서 앱이 무거워지지 않아요.
   - 여행(v-…): 탈것 8 · 여행 소지품 8 · 자연 8 · 장소 6 · 길·표지 5 · 우편 5 = 40종. 글자를 적는 기록 양식 10종은 빼요(다이어리 스티커는 그림만 붙여서)
   - 음식(f-…): 음식 20 · 식기 10 = 30종 (deco/, 바디노트 끼니 그림도 같은 파일)
   다이어리 기록엔 지금처럼 {k:'v-move01', x, y, s, r}만 남아요. */
(function(){'use strict';if(typeof MSK==='undefined')return;
  const r=(c,n)=>Array.from({length:n},(_,i)=>c+String(i+1).padStart(2,'0'));
  const add=(pre,dir,ids)=>ids.forEach(id=>{const k=pre+'-'+id;if(!MSK[k])MSK[k]=dir+id+'.svg?v=1'});
  add('v','travel/st/',[...r('move',8),...r('gear',8),...r('nature',8),...r('place',6),...r('route',5),...r('mail',5)]);
  add('f','deco/',[...r('food',20),...r('table',10)]);
})();
