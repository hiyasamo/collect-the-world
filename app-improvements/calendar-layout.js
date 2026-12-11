/* 달력 아래 버튼 정리 (동생 시안 · 달력 버튼 배치)
   - 평소: 달력 아래에는 [일정·메모 | 기분 모아보기] 탭 한 줄 + 끝에 작은 스티커 버튼(꾸미기 시작)
   - 꾸미는 중: 탭 아래에 [스티커] [완료]를 같은 크기로 나란히
   - '한 달 요약'은 월 제목 줄(이전 · 2026년 12월 · 다음 | 한 달 요약)로, 좁은 폰은 제목 아래 작은 글자
   - '이 기기에 저장됨'은 위에 한 번만
   기존 버튼은 그대로 두고(숨기거나 대신 눌러줌) 배치만 바꿔요. 저장·스티커 좌표 변화 없음. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const sub=$('sub'),cal=$('dkw');if(!sub||!cal)return;
const nav=cal.querySelector('.ctw-date-nav');
/* 한 달 요약: 월 제목 줄에 작은 글자 버튼 (원래 버튼이 쓸 수 없을 때는 같이 흐리게) */
let rb=null;
if(nav&&!nav.querySelector('.ctw-cal-recap')){
  const sep=document.createElement('span');sep.className='ctw-cal-sep';sep.setAttribute('aria-hidden','true');sep.textContent='|';
  rb=document.createElement('button');rb.type='button';rb.className='ctw-cal-recap';rb.textContent='한 달 요약';rb.setAttribute('aria-haspopup','dialog');
  rb.addEventListener('click',e=>{e.stopPropagation();if(typeof window.ctwOpenRecap==='function')window.ctwOpenRecap();else document.querySelector('.ctw-recap-open')?.click()});
  nav.append(sep,rb)}
function sync(){
  const open=!sub.hidden&&typeof curSub!=='undefined'&&curSub==='dk';
  document.body.classList.toggle('ctw-cal',open);
  if(rb){const o=document.querySelector('.ctw-recap-open');rb.disabled=cal.classList.contains('kedit')||window.ctwCalendarPurpose==='pick-diary'||(!!o&&o.disabled)}
}
new MutationObserver(sync).observe(sub,{attributes:true,attributeFilter:['hidden']});
new MutationObserver(sync).observe(cal,{attributes:true,attributeFilter:['class']});
const sw=cal.closest('.sw');if(sw)new MutationObserver(sync).observe(sw,{attributes:true,attributeFilter:['hidden']});
window.addEventListener('ctw:calendar-render',sync);
setInterval(sync,800);sync();
})();
