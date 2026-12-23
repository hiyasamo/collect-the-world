/* 게임기 · 냥똥땅 (2026-12-23 동생 nyang-piano.html, 지희: 난이도는 보통 하나 · 이름 없음)
   - 게임은 games/nyang-piano.html 을 그대로 iframe 으로 띄워요(53곡·곡 열기 그대로, 3곡 연속 축하송은 뺌).
   - 기록은 R.game.piano 새 칸에만: best {곡 id: 최고 점수}, streak(연속 성공 0~2). 백업에 같이 들어가요.
   - 화면을 닫으면 iframe 을 없애서 소리도 같이 멈춰요. 뒤로 가면 게임기 고르는 화면(rain-post.js). */
(function(){
'use strict';
if(typeof document==='undefined'||typeof SUBS==='undefined'||typeof openSub!=='function')return;
const $=id=>document.getElementById(id),svG=$('svG');if(!svG)return;
const d=document.createElement('div');d.className='sw np-sw';d.id='svNP';d.hidden=true;svG.parentNode.insertBefore(d,svG.nextSibling);
SUBS.piano=['svNP','냥똥땅'];
const T_=(s)=>typeof T==='function'?T(s):s;
d.innerHTML='<header class="record-header np-hd"><button type="button" class="record-back" data-record-back><span aria-hidden="true">‹</span> '+T_('게임기')+'</button><b class="record-title">'+T_('냥똥땅')+'</b></header><div class="np-fr" id="npFr"></div>';
const SRC='games/nyang-piano.html?v=2';
function show(){const f=$('npFr');if(f.firstChild)return;const i=document.createElement('iframe');i.src=SRC;i.title=T_('냥똥땅');i.setAttribute('allow','autoplay');f.appendChild(i)}
function hide(){const f=$('npFr');if(f)f.replaceChildren()}
const oo=openSub;openSub=function(k){const r=oo.apply(this,arguments);if(k==='piano'){try{$('sub').style.background='#535e3b'}catch(e){}show()}else hide();return r};
const oc=closeSub;closeSub=function(){const was=typeof curSub!=='undefined'?curSub:null;if(was==='piano')hide();return oc.apply(this,arguments)};
window.CTWPiano={box(){R.game=R.game&&typeof R.game==='object'?R.game:{streak:0};if(!R.game.piano||typeof R.game.piano!=='object')R.game.piano={};return {g:R.game.piano,save:()=>saveR()}},
  frame:()=>$('npFr')&&$('npFr').querySelector('iframe')};
})();
