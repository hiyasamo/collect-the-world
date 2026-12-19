/* 이 방 배치 복사 (2026-12-19 지희: "처음에 빈 방보다 기본 세팅이 나을 것 같아. 내가 하나하나 만들어 보여 줄까?")
   지희가 스킨마다 방을 꾸민 다음 그 배치를 그대로 건네받아 '처음 배치'로 넣으려고 만든 도구예요.
   - 꾸미기에서 「완료」를 길게(0.8초) 누르면 배치 글이 든 창이 떠요. 「복사」를 눌러 붙여 넣으면 돼요.
   - 들어가는 것: 스킨 이름, 배경, 넓은 방 여부, 소품마다 자리·크기·돌림·앞뒤 순서·창고에 있는지. 일기·사진·메모는 안 들어가요.
   - 평소 쓰는 사람 눈엔 안 보여요(단추를 따로 만들지 않았어요). 기록은 읽기만 하고 바꾸지 않아요. */
(function(){
'use strict';
const KEEP=['x','y','z','r','o','hid','lr','fn'];
function text(){const A=window.CTWRoom;if(!A||!A.S)return '';const out={};
  A.L.forEach(f=>{const s=A.S[f.k];if(!s)return;const o={};KEEP.forEach(k=>{const v=s[k];if(v==null||v===0&&k!=='x'&&k!=='y')return;if(typeof v==='string'&&v.length>60)return;o[k]=typeof v==='number'?Math.round(v*100)/100:v});if(Object.keys(o).length)out[f.k]=o});
  let bg='',wide=0;try{bg=String(R.bg||'');if(bg.length>40)bg='(내 그림)';wide=R.wide?1:0}catch(e){}
  const r=A.room.getBoundingClientRect();
  return 'CTW-LAYOUT '+JSON.stringify({skin:A.LK||'',bg,wide,room:[Math.round(r.width),Math.round(r.height)],n:Object.keys(out).length,S:out})}
function show(){const t=text();if(!t)return;const old=document.getElementById('lyCp');if(old)old.remove();
  const o=document.createElement('div');o.id='lyCp';o.setAttribute('role','dialog');o.setAttribute('aria-label','이 방 배치 복사');
  o.style.cssText='position:fixed;inset:0;z-index:99990;background:rgba(40,30,25,.45);display:flex;align-items:center;justify-content:center;padding:18px';
  o.innerHTML='<div style="background:#fffdf8;border-radius:18px;padding:18px 16px 14px;width:min(420px,100%);box-shadow:0 12px 40px rgba(0,0,0,.25);font-family:\'Gamja Flower\',sans-serif;color:#4a3b36"><b style="display:block;font-size:20px;margin-bottom:4px">이 방 배치 복사</b><p style="margin:0 0 10px;font-size:15px;color:#8a7468">소품 자리·크기만 들어 있어요. 일기나 사진은 없어요.</p><textarea readonly data-noi18n style="width:100%;box-sizing:border-box;height:130px;font:12px/1.4 ui-monospace,monospace;border:1px solid #e3d8cc;border-radius:10px;padding:8px;background:#faf6ef;color:#5a4a44;resize:none"></textarea><div style="display:flex;gap:8px;margin-top:10px"><button class="cp" style="flex:1;min-height:44px;border:0;border-radius:12px;background:#7f9c8a;color:#fff;font:inherit;font-size:18px">복사</button><button class="cl" style="flex:1;min-height:44px;border:1px solid #dccfc2;border-radius:12px;background:#fff;color:#4a3b36;font:inherit;font-size:18px">닫기</button></div></div>';
  const ta=o.querySelector('textarea');ta.value=t;document.body.appendChild(o);
  const say=m=>{try{toast(m)}catch(e){}};
  o.querySelector('.cp').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){try{ta.focus();ta.select();ok=document.execCommand('copy')}catch(x){}}say(ok?'배치를 복사했어요':'글을 길게 눌러 직접 복사해 주세요')};
  o.querySelector('.cl').onclick=()=>o.remove();o.addEventListener('click',e=>{if(e.target===o)o.remove()})}
let tm=0,eat=0;
let pid=null,px=0,py=0;
document.addEventListener('pointerdown',e=>{const b=e.target&&e.target.closest&&e.target.closest('#fuBar .ok');if(!b)return;pid=e.pointerId;px=e.clientX;py=e.clientY;clearTimeout(tm);tm=setTimeout(()=>{if(!document.getElementById('lyCp')){eat=Date.now();show()}},800)},true);
/* 누른 그 손가락을 떼거나 많이 움직였을 때만 그만둬요(다른 것이 화면 위를 지나가도 안 끊기게: pointerleave 는 안 봐요) */
/* 폰에서는 길게 누르면 「완료」 글자가 선택되면서(복사·모두 선택 메뉴) 누르기가 끊겼어요(2026-12-19 지희 "안 나와").
   ① 꾸미기 줄의 글자는 선택되지 않게 하고 ② 끊겨도(pointercancel) 기다리던 건 그대로 두고 ③ 길게 누르기 메뉴(contextmenu)가 뜨려 하면 그걸 신호로 바로 창을 띄워요 */
document.addEventListener('pointerup',e=>{if(pid==null||e.pointerId===pid){clearTimeout(tm);pid=null}},true);
document.addEventListener('contextmenu',e=>{if(!(e.target&&e.target.closest&&e.target.closest('#fuBar .ok')))return;e.preventDefault();e.stopPropagation();clearTimeout(tm);pid=null;if(!document.getElementById('lyCp')){eat=Date.now();show()}},true);
(function(){const c=document.createElement('style');c.textContent='#fuBar,#fuBar *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}';document.head.appendChild(c)})();
document.addEventListener('pointermove',e=>{if(e.pointerId===pid&&Math.hypot(e.clientX-px,e.clientY-py)>14){clearTimeout(tm);pid=null}},true);
/* 길게 눌러 창을 띄운 직후의 톡은 「완료」로 치지 않아요(꾸미기가 닫히지 않게) */
document.addEventListener('click',e=>{if(Date.now()-eat<900&&e.target&&e.target.closest&&e.target.closest('#fuBar .ok')){e.stopImmediatePropagation();e.preventDefault()}},true);
window.CTWLayoutCopy={text,show};
})();
