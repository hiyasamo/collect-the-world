/* 게임기 선택 화면 + 빗길 우편배달 (동생 시안·그림 기반)
   v3 (300판): 10판씩 30장, 장마다 날씨(봄비·소나기·장마·밤비·안개·태풍)와 새 장애물.
   - 판 번호가 씨앗이라 같은 판은 늘 같은 골목이에요. 판을 만들 때 자동 풀이로 '기준 시간'을 재서, 시간 제한은 늘 풀 수 있게 정해요.
   - 별 3개: 배달 / 안 젖음 / 목표 시간 안. 3판마다 친구의 편지 한 통(rain-letters.js, 편지 k = 3k판). 편지 없는 판은 "편지 도착까지 n판".
   - 받는 사람 이름은 첫 배달 전에 물어봐요(R.game.rpTo, 새 필드). 카드함(편지함)에서 바꿀 수 있어요.
   - 예전 좋은 말 카드(rain-cards.js, 판 번호 = 카드 번호)는 편지로 바뀌기 전에 모은 것만 「예전 카드」로 보여요(R.game.rpOld = 그때의 별 문자열, 새 필드).
   - 10판을 깨면 방 소품 '카드 상자'(100판 은빛, 200판 반짝, 300판 빛나는 카드). 누르면 편지함이 열려요.
   - 저장: R.game.rps = 판마다 별 개수 문자열('0'~'3', 300자, 새 필드). 소리 끄기는 R.game.mute, 첫 판 안내 R.game.rpTut. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof SUBS==='undefined'||typeof openSub!=='function')return;
const $=id=>document.getElementById(id);
const svG=$('svG');if(!svG)return;
const A='rain/',J=A+'journey/';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SVI=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const ICO={on:SVI('<path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="M16 9q3 3 0 6m2-9q6 6 0 12"/>'),off:SVI('<path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="m16 9 5 6m0-6-5 6"/>'),go:SVI('<path d="m9 6 6 6-6 6"/>'),
  l:SVI('<path d="m15 6-6 6 6 6"/>'),r:SVI('<path d="m9 6 6 6-6 6"/>'),map:SVI('<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2Z"/><path d="M9 4v14M15 6v14"/>'),
  star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z"/></svg>'};
const muted=()=>{try{return !!(typeof R!=='undefined'&&R.game&&R.game.mute)}catch(e){return false}};
const G=()=>{R.game=R.game&&typeof R.game==='object'?R.game:{streak:0};return R.game};
function setMute(v){try{const g=G();if(v)g.mute=1;else delete g.mute;saveR()}catch(e){}}
const notice=(s,v)=>typeof T==='function'?T(s,v):(v?String(s).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):s);
const LN=()=>{try{return ({ko:0,en:1,ja:2})[window.CTWI18N&&CTWI18N.lang]||0}catch(e){return 0}};

/* ---------- 화면 만들기 ---------- */
const mk=(id)=>{const d=document.createElement('div');d.className='sw';d.id=id;d.hidden=true;svG.parentNode.insertBefore(d,svG.nextSibling);return d};
const svS=mk('svGS'),svP=mk('svRP');
SUBS.gsel=['svGS','게임기'];SUBS.rain=['svRP','빗길 우편배달'];
const BACK=t=>'<button type="button" class="record-back" data-record-back><span aria-hidden="true">‹</span> '+t+'</button>';
svS.innerHTML='<header class="record-header rp-hd">'+BACK('방')+'<b class="record-title">게임기</b></header>'+
  '<div class="gs-list">'+
  '<button type="button" class="gs-card" data-g="game"><img src="'+A+'select-nyanggogo.webp?v=1" alt=""><span class="gs-tx"><b>냥고고</b><small>울타리를 두고 도착선까지</small></span><i>'+ICO.go+'</i></button>'+
  '<button type="button" class="gs-card" data-g="rain"><img src="'+A+'select-rain-post.webp?v=1" alt=""><span class="gs-tx"><b>빗길 우편배달</b><small>골목을 건너 엽서 한 장</small></span><i>'+ICO.go+'</i></button>'+
  '<button type="button" class="gs-card" data-g="piano"><img src="'+A+'select-nyang-piano.webp?v=1" alt=""><span class="gs-tx"><b>냥똥땅</b><small>건반을 눌러 53곡 연주</small></span><i>'+ICO.go+'</i></button>'+
  '</div>';
svP.innerHTML='<header class="record-header rp-hd">'+BACK('게임기')+'<b class="record-title">빗길 우편배달</b><div class="record-actions"><button type="button" class="rp-ib" id="rpSnd"></button></div></header>'+
  '<div class="rp-top"><span id="rpLv"></span><span class="rp-time" id="rpTime"></span><button type="button" class="rp-mail" id="rpMail"><img data-src="'+J+'mailbox-hud.png" alt=""><b id="rpMailN">0</b></button></div>'+
  '<div class="rp-top rp-top2"><span class="rp-wet" id="rpWet"></span><span id="rpStep">0 / 27 걸음</span></div>'+
  '<div class="rp-stage" id="rpStage"><svg id="rpV" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 560" role="img" aria-label="비 오는 골목">'+
    '<defs><radialGradient id="rpHole"><stop offset="0" stop-color="#000"/><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>'+
    '<linearGradient id="rpFogG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f3" stop-opacity=".92"/><stop offset=".78" stop-color="#eef1f3" stop-opacity=".78"/><stop offset="1" stop-color="#eef1f3" stop-opacity="0"/></linearGradient>'+
    '<mask id="rpDarkM" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="1400"><rect width="360" height="1400" fill="#fff"/><g id="rpHoles"></g></mask></defs>'+
    '<g id="rpWorld"><image data-href="'+J+'board.webp" width="360" height="1400"/>'+
    '<g id="rpHz"></g>'+
    '<image data-href="'+J+'mailbox.png" x="154" y="32" width="52" height="68"/>'+
    '<image id="rpArw" data-href="'+A+'start-of-bicycle-pass.svg" width="52" height="28.5"/>'+
    '<g id="rpBk"><image data-href="'+J+'bike.png" width="106" height="111"/>'+
    '<g id="rpW1"></g><g id="rpW2"></g></g>'+
    '<g id="rpCats"></g>'+
    '<image id="rpCo" width="49" height="66"/>'+
    '<g id="rpDr"></g><g id="rpWind"></g>'+
    '<image id="rpSp" data-href="'+A+'splash-burst.svg" width="92" height="61.3" opacity="0"/>'+
    '<rect id="rpDark" width="360" height="1400" fill="#0b1326" opacity="0" mask="url(#rpDarkM)" pointer-events="none"/></g>'+
    '<rect id="rpFog" x="0" y="0" width="360" height="0" fill="url(#rpFogG)" pointer-events="none"/>'+
  '</svg><div class="rp-rain" id="rpRain"></div></div>'+
  '<p class="rp-hint" id="rpHint" aria-live="polite"></p><p class="rp-foot">톡 누르면 한 걸음 · 잠깐 기다려도 돼요</p>'+
  '<div class="rp-ov" id="rpOv" hidden></div>';
{const sc=document.createElement('style');sc.textContent=`#svRP #rpWorld,#svRP #rpBk{will-change:transform}
#svRP .rp-top{align-items:center;gap:8px}#svRP .rp-top2{margin-top:-2px}
#svRP .rp-time{font-size:19px;color:var(--ni);min-width:64px;text-align:center}#svRP .rp-time.low{color:#b4473a}
#svRP .rp-mail{display:inline-flex;align-items:center;gap:2px;border:0;background:none;padding:0 2px;color:var(--nb);font:400 17px "Gamja Flower",sans-serif}
#svRP .rp-mail img{width:30px;height:30px}#svRP .rp-mail.pop img{animation:rpPop .5s ease}
@keyframes rpPop{40%{transform:scale(1.35)}}
@media (max-width:350px){#svRP .rp-mf{font-size:14px}#svRP .rp-mf button{padding:0 8px;font-size:15px}#svRP .rp-lv{font-size:16px}}
#svRP .rp-wet{display:inline-flex;align-items:center;gap:5px}#svRP .rp-wet svg{width:22px;height:16px}#svRP .rp-wet .w path,#svRP .rp-wet .w rect{fill:#9cc3dd;stroke:#4f7f9e}
#svRP .rp-res{display:flex;justify-content:center;gap:6px;margin:0 0 10px}#svRP .rp-res svg{width:30px;height:22px}#svRP .rp-res .w rect,#svRP .rp-res .w path{fill:#9cc3dd;stroke:#4f7f9e}
#svRP .rp-stage{position:relative}
#svRP .rp-rain{position:absolute;inset:0;margin:auto;pointer-events:none;border-radius:10px;opacity:0;background-image:repeating-linear-gradient(100deg,rgba(255,255,255,0) 0 9px,rgba(220,232,245,.35) 9px 10px,rgba(255,255,255,0) 10px 23px);background-size:120px 120px;animation:rpRain .5s linear infinite}
#svRP .rp-rain.s1{opacity:.45}#svRP .rp-rain.s2{opacity:.8}#svRP .rp-rain.s3{opacity:1;animation-duration:.3s;background-image:repeating-linear-gradient(115deg,rgba(255,255,255,0) 0 7px,rgba(220,232,245,.45) 7px 8px,rgba(255,255,255,0) 8px 17px)}
@keyframes rpRain{to{background-position:-30px 120px}}
@media (prefers-reduced-motion:reduce){#svRP .rp-rain{animation:none}}
#svRP .rp-stars{display:flex;justify-content:center;gap:6px;margin:2px 0 10px}#svRP .rp-stars svg{width:30px;height:30px;fill:#e2d8c8}#svRP .rp-stars .on svg{fill:#e8b64c}
/* 판 고르는 지도 */
#svRP .rp-map{width:100%;max-width:400px;max-height:100%;overflow-y:auto;padding:14px 12px 16px;box-sizing:border-box;border-radius:18px;background:#fdfbf6;box-shadow:0 10px 30px rgba(40,36,30,.2);text-align:center}
#svRP .rp-mh{display:flex;align-items:center;justify-content:space-between;gap:6px}
#svRP .rp-mh button{width:40px;height:40px;border-radius:50%;border:1.5px solid var(--nl);background:#fff;color:var(--nb);display:flex;align-items:center;justify-content:center;padding:0}
#svRP .rp-mh button svg{width:22px;height:22px}#svRP .rp-mh button:disabled{opacity:.3}
#svRP .rp-mt{display:flex;flex-direction:column;align-items:center}
#svRP .rp-mt img{width:64px;height:64px}#svRP .rp-mt b{font-weight:400;font-size:22px;margin-top:2px}#svRP .rp-mt small{font-size:14px;color:var(--nm)}
#svRP .rp-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px 6px;margin:12px 0 10px}
#svRP .rp-lv{position:relative;border:0;background:none;padding:0;display:flex;flex-direction:column;align-items:center;color:var(--ni);font:400 18px "Gamja Flower",sans-serif}
#svRP .rp-lv .bg{position:relative;width:100%;max-width:54px;aspect-ratio:1;background-size:100% 100%;display:flex;align-items:center;justify-content:center}
#svRP .rp-lv.locked{color:#a9a197}#svRP .rp-lv.locked .bg span{display:none}
#svRP .rp-lv.cur .bg{animation:rpPop 1.6s ease infinite}
#svRP .rp-lv i{display:flex;gap:1px;height:12px;margin-top:1px}#svRP .rp-lv i svg{width:12px;height:12px;fill:#e2d8c8}#svRP .rp-lv i .on{fill:#e8b64c}
#svRP .rp-lv.boss .bg::after{content:"";position:absolute;right:-3px;top:-3px;width:12px;height:12px;border-radius:50%;background:#c96f5b;border:2px solid #fdfbf6}
#svRP .rp-mf{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:16px;color:var(--nm);margin-top:4px;white-space:nowrap}
#svRP .rp-mf button{display:inline-flex;align-items:center;gap:4px;min-height:42px;padding:0 12px;white-space:nowrap;border-radius:12px;border:1.5px solid var(--nl);background:#fdfbf6;color:var(--nb);font:400 17px "Gamja Flower",sans-serif}
#svRP .rp-mf button img{width:24px;height:24px}
#svRP .rp-intro{display:flex;align-items:center;gap:10px;text-align:left;background:#f4efe6;border-radius:12px;padding:8px 10px;margin:0 0 12px}
#svRP .rp-intro img{width:52px;height:52px;object-fit:contain;flex:none}#svRP .rp-intro p{margin:0;font-size:15px;line-height:1.4}
#svRP .rp-info{display:flex;justify-content:center;gap:14px;font-size:16px;color:var(--nm);margin:-2px 0 12px}
/* 카드 */
#svRP .rp-cardw{position:relative;width:min(62vw,230px);aspect-ratio:3/4;margin:2px auto 12px;transition:transform .6s cubic-bezier(.5,0,.3,1),opacity .6s}
#svRP .rp-cardw.fly{opacity:0}
#svRP .rp-new{position:absolute;left:50%;top:-10px;transform:translateX(-50%);z-index:2;white-space:nowrap;background:#c96f5b;color:#fff;border-radius:10px;padding:1px 10px;font-size:15px}
.rp-card3{position:relative;width:100%;height:100%;background:url(${J}card-face.png) center/100% 100% no-repeat;display:flex;flex-direction:column;justify-content:center;padding:16.25% 15% 13.75%;box-sizing:border-box;text-align:center;color:#4a3b36;font-family:"Gamja Flower",sans-serif}
.rp-card3 q{quotes:none;font-size:var(--fs,19px);line-height:1.45;word-break:keep-all}.rp-card3 q::before,.rp-card3 q::after{content:none}
.rp-card3 small{display:block;margin-top:8px;font-size:calc(var(--fs,19px)*.68);color:#8a7a6a}
.rp-card3 .no{position:absolute;left:0;right:0;bottom:6.5%;font-size:calc(var(--fs,19px)*.6);color:#b3a597}
.rp-card3.shiny::after{content:"";position:absolute;inset:0;background:url(${J}card-sparkle.png) center/100% 100% no-repeat;pointer-events:none}
.rp-card3.sealed{background-image:url(${J}card-sealed.png)}.rp-card3.sealed q,.rp-card3.sealed small{display:none}
/* 편지: 왼쪽 위 「○○에게」, 오른쪽 아래 보내는 사람 */
.rp-let{text-align:left}.rp-let .to{display:block;font-weight:400;font-size:calc(var(--fs,18px)*1.05);margin-bottom:.5em}.rp-let q{display:block;line-height:1.6}.rp-let small{text-align:right;margin-top:.9em;line-height:1.35}.rp-let .no{text-align:center}.rp-let.sealed .to{display:none}
#svRP .rp-wait{margin:6px 0 6px;font-size:19px}#svRP .rp-wait b{color:#c96f5b;font-weight:400}
#svRP .rp-dots{display:flex;justify-content:center;gap:6px;margin:0 0 14px}#svRP .rp-dots i{width:28px;height:8px;border-radius:4px;background:#e3dbd2}#svRP .rp-dots i.on{background:#6b94c9}
#svRP .rp-nm{display:block;margin:10px 0 14px}#svRP .rp-nm>span:first-child{display:block;font-size:19px;color:#4a3b36;margin-bottom:8px}
#svRP .rp-nm input,#rpCards .rn input{width:80%;box-sizing:border-box;font:400 20px "Gamja Flower",sans-serif;text-align:center;border:1.5px solid #e2d3c5;border-radius:12px;padding:7px;background:#fff;color:#4a3b36}
#svRP .rp-in,#rpCards .rp-in{position:relative;display:block;width:80%;margin:0 auto}
#svRP .rp-in input,#rpCards .rp-in input{display:block;width:100%;border:2px dashed #d8b9a8;background:#fffdf9;padding:9px 36px}
#svRP .rp-in input::placeholder,#rpCards .rp-in input::placeholder{color:#c9bcb2;opacity:1}
#svRP .rp-in input:focus,#rpCards .rp-in input:focus{outline:none;border-style:solid;border-color:#c09a86}
#svRP .rp-pen,#rpCards .rp-pen{position:absolute;right:11px;top:50%;transform:translateY(-50%);color:#c09a86;pointer-events:none}
#svRP .rp-nmh{display:block;font-size:14px;color:#a8958c;margin:4px 0 8px}
/* 카드함 (방에서도 열 수 있게 body에 붙여요) */
#rpCards{position:fixed;inset:0;z-index:99970;background:rgba(60,56,48,.4);display:flex;align-items:flex-end;justify-content:center;font-family:"Gamja Flower",sans-serif}
#rpCards .wc{position:relative;width:100%;max-width:460px;height:min(92dvh,760px);display:flex;flex-direction:column;background:#faf7f0;border-radius:22px 22px 0 0;padding:14px 14px calc(10px + env(safe-area-inset-bottom,0px));box-sizing:border-box;color:#49473e}
#rpCards h3{margin:0 0 2px;text-align:center;font-weight:400;font-size:24px}#rpCards .sub{text-align:center;font-size:15px;color:#7c786d;margin:0 0 10px}
#rpCards .x{position:absolute;right:14px;top:12px;width:38px;height:38px;border-radius:50%;border:1.5px solid #ded5c5;background:#fff;color:#7c786d;padding:0;font-size:16px}
#rpCards .cg{flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;align-content:start;padding:2px 2px 12px}
#rpCards .cg button{border:0;background:none;padding:0;aspect-ratio:3/4;--fs:10px}
#rpCards .cg .rp-card3 q{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
#rpCards .cg .rp-card3 small,#rpCards .cg .rp-let .to{display:none}
#rpCards .tb{display:flex;justify-content:center;gap:8px;margin:0 0 8px}#rpCards .tb button{border:1.5px solid #ded5c5;background:#fff;border-radius:12px;padding:3px 12px;font:400 16px "Gamja Flower",sans-serif;color:#7c786d;min-height:36px}#rpCards .tb button.on{background:#526e80;border-color:#526e80;color:#fff}
#rpCards .nm{display:block;margin:-6px auto 8px;border:0;background:none;color:#526e80;font:400 15px "Gamja Flower",sans-serif;text-decoration:underline;min-height:32px}
#rpCards .rn{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%}#rpCards .rn p{margin:0;font-size:18px}
#rpCards .big{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(250,247,240,.97);border-radius:22px 22px 0 0;padding:20px}
#rpCards .big .rp-card3{width:min(78vw,320px);height:auto;aspect-ratio:3/4;--fs:21px}
#rpCards .big .nv{display:flex;gap:10px}#rpCards .big .nv button{min-height:44px;padding:0 18px;border-radius:12px;border:1.5px solid #ded5c5;background:#fff;color:#526e80;font:400 18px "Gamja Flower",sans-serif}`;document.head.appendChild(sc)}

/* ---------- 골목 월드 좌표 ---------- */
const CX=180,MOVE=.30,ROAD=714;
const Y=[1336,1292,1248,1204,1160,1116,1072,1028,984,940,896,852,808,768,ROAD,692,650,608,566,524,482,440,398,356,314,270,220,154];
const END=Y.length-1,ROAD_I=14,WET_MAX=3,GRACE=.4,LEVELS=300;
const BX0=-66,BX1=426,HIT=53;
const THEMES=[['spring','봄비'],['shower','소나기'],['monsoon','장마'],['night','밤비'],['fog','안개'],['typhoon','태풍']];
/* 장마다 처음 나오는 것 */
const INTRO={2:['D','처마 물방울','그림자가 커지면 물방울이 떨어져요. 그 칸에 서 있지 마세요.','eave-drop.png'],
  4:['C','길 건너는 고양이','고양이가 지나갈 때 그 칸에 가면 멈칫하고 한 칸 물러나요.','crossing-cat-1.png'],
  6:['W','바람','바람 줄기가 보이면 곧 세게 불어요. 그 두 칸에 있으면 한 칸 뒤로 밀려요.','wind-gust.png'],
  8:['M','이끼 낀 돌','이끼 돌을 밟으면 한 칸 더 미끄러져요. 그다음 칸을 미리 보세요.','moss-stone.png'],
  11:['B2','자전거 두 대','자전거가 연달아 지나가기도 해요. 두 번째 자전거도 기다려요.','bike.png'],
  16:['N','밤비','어두운 골목이에요. 가로등과 내 주변만 잘 보여요.','lamp-glow.png'],
  21:['F','안개','안개 때문에 멀리 있는 칸이 잘 안 보여요. 가까이 가면 보여요.','weather-fog.png'],
  26:['S','태풍','바람과 비가 거세요. 모든 장애물이 빨라져요.','weather-typhoon.png']};
const chOf=n=>Math.ceil(n/10),thOf=n=>Math.floor((chOf(n)-1)/5);
let calm=false;try{calm=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}

/* ---------- 판 만들기 (판 번호가 씨앗) ---------- */
function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
function gen(n,v,cut){const r=rng(n*7919+v*104729+17),R_=(a,b)=>a+r()*(b-a),p=(n-1)/(LEVELS-1),c=chOf(n),th=thOf(n);
  const types=['P'];if(c>=2)types.push('D');if(c>=4)types.push('C');if(c>=6)types.push('W');if(c>=8)types.push('M');
  const W={P:3,D:2,C:1.4,W:th>=5?2.2:1.2,M:1};
  let H=n===1?1:Math.min(11,2+Math.floor(p*9)+(n%10===0?1:0))-(cut||0);H=Math.max(1,H);
  const used=new Set([0,1,END,END-1,ROAD_I-1,ROAD_I,ROAD_I+1]);
  /* 위험한 칸끼리는 한 칸 이상 띄워요 (시작·자전거 길 앞뒤·우편함 앞 칸은 비워 둔 칸이라 바로 옆은 괜찮아요) */
  const okEdge=new Set([1,ROAD_I-1,ROAD_I+1,END-1]);
  const free=(i,w)=>{if(i<2||i+w-1>END-2)return false;for(let k=0;k<w;k++)if(used.has(i+k))return false;const a=i-1,z=i+w;if(used.has(a)&&!okEdge.has(a))return false;if(used.has(z)&&!okEdge.has(z))return false;return true};
  const take=w=>{for(let k=0;k<300;k++){const i=2+Math.floor(r()*(END-3));if(!free(i,w))continue;for(let q=0;q<w;q++)used.add(i+q);return i}return -1};
  const P=[],D=[],C=[],Wd=[],M=[];
  /* 새로 나온 장애물은 그 장에서 꼭 한 번 */
  const newest={2:'D',3:'D',4:'C',5:'C',6:'W',7:'W',8:'M',9:'M'}[c];
  const order=[];if(newest)order.push(newest);
  while(order.length<H){let tot=0;types.forEach(k=>tot+=W[k]);let x=r()*tot,pk='P';for(const k of types){x-=W[k];if(x<=0){pk=k;break}}order.push(pk)}
  const sp=1+.5*p+(th>=5?.15:0);
  order.forEach(k=>{
    if(k==='P'){const i=take(1);if(i>0){const per=Math.max(2.4,4.4-1.6*p+R_(-.3,.3));P.push({i,per,on:Math.max(.36,.62-.24*p+R_(-.04,.04)),ph:R_(0,per)})}}
    else if(k==='D'){const i=take(1);if(i>0){const per=Math.max(1.9,3.4-1.1*p+R_(-.2,.3));D.push({i,per,ph:R_(0,per),k:-1})}}
    else if(k==='C'){const i=take(1);if(i>0){const s=(55+55*p)*R_(.85,1.15),B=[];let x=R_(0,2),d=r()<.5?1:-1;while(x<400){const dur=440/s;B.push({t0:x,dur,d,s});x+=dur+Math.max(.6,R_(.8,2.6)-1.2*p);d=-d}C.push({i,B,k:-1})}}
    else if(k==='W'){const i=take(2);if(i>0){const per=Math.max(3.4,5.4-1.6*p+R_(-.3,.3));Wd.push({i,per,ph:R_(0,per),d:r()<.5?1:-1,k:-1})}}
    else if(k==='M'){const i=take(1);if(i>0)M.push({i})}});
  /* 자전거 시간표: 느림·보통·빠름, 장마(11장)부터는 두 대가 연달아 오기도 해요 */
  const B=[];let x=n===1?1.2:R_(.2,1.5),d=r()<.5?1:-1;
  while(x<400){const s=(n===1?115:[95,125,160][Math.floor(r()*3)])*sp,dur=(BX1-BX0)/s;B.push({t0:x,dur,sp:s,d});
    const pair=c>=11&&r()<.25+.25*p;x+=dur+(pair?.35:(n===1?2.3:Math.max(.7,R_(1.2,2.6)-1.1*p)));d=-d}
  /* 밤비 장: 가로등 자리 */
  const L=th===3?[[44,1180],[318,960],[44,700],[318,470],[44,240]]:[];
  return {n,c,th,P,D,C,W:Wd,M,B,L,fog:th===4,dark:th===3,storm:th===5}}

/* ---------- 규칙 (게임과 자동 풀이가 같이 써요) ---------- */
function bikeAt(B,x){let c=null,k=-1;for(let j=0;j<B.length;j++){if(B[j].t0>x)break;c=B[j];k=j}
  if(!c||x>c.t0+c.dur)return {on:false,k,u:0,d:c?-c.d:1,x:-200,sp:0};const u=x-c.t0;return {on:true,k,u,d:c.d,sp:c.sp,x:c.d>0?BX0+c.sp*u:BX1-c.sp*u}}
const dangerAt=(L,x)=>{const b=bikeAt(L.B,x);return b.on&&Math.abs(b.x-CX)<=HIT};
const shallow=(p,x)=>((x+p.ph)%p.per)/p.per<p.on;
const dripU=(d,x)=>((x+d.ph)%d.per),dripHit=(d,x)=>dripU(d,x)>=d.per-.36;
function catAt(c,x){let s=null;for(const b of c.B){if(b.t0>x)break;s=b}if(!s||x>s.t0+s.dur)return null;const u=x-s.t0;return {x:s.d>0?-40+s.s*u:400-s.s*u,d:s.d,u,s:s.s}}
const catBlock=(c,x)=>{const a=catAt(c,x);return !!a&&Math.abs(a.x-CX)<30};
const windU=(w,x)=>((x+w.ph)%w.per),windOn=(w,x)=>windU(w,x)>=w.per-.7,windWarn=(w,x)=>{const u=windU(w,x);return u>=w.per-1.7&&u<w.per-.7};
function Eng(L,limit){this.L=L;this.limit=limit||999;this.t=0;this.idx=0;this.mv=null;this.wet=0;this.lockT=0;this.graceT=-9;this.st='play';this.why='';this.ev=[];this.pose='';this.poseT=-9;this.lastPass=-1;
  L.D.forEach(d=>d.k=-1);L.W.forEach(w=>w.k=-1);L.C.forEach(c=>c.k=-1)}
Eng.prototype={
  where(){const m=this.mv;if(!m)return this.idx;return (this.t-m.t0)/m.dur<.5?m.from:m.to},
  step(){if(this.st!=='play'||this.mv||this.t<this.lockT||this.idx>=END)return false;this.mv={from:this.idx,to:this.idx+1,t0:this.t,dur:MOVE};this.ev.push(['step']);return true},
  hurt(kind){if(this.t-this.graceT<GRACE)return;this.graceT=this.t;this.wet++;this.pose='fall';this.poseT=this.t;this.ev.push(['hurt',kind]);
    if(this.wet>=WET_MAX){this.st='fail';this.why='wet';return}
    if(kind==='bike'){this.idx=ROAD_I-1;this.mv=null;this.lockT=this.t+.5}},
  push(kind,to){this.idx=Math.max(0,to);this.mv=null;this.lockT=this.t+.45;if(kind==='wind'){this.pose='umbrella';this.poseT=this.t}this.ev.push(['push',kind])},
  land(){const m=this.mv;this.idx=m.to;this.mv=null;const i=this.idx,L=this.L,t=this.t;
    const p=L.P.find(q=>q.i===i);if(p&&!shallow(p,t)){this.hurt('water');if(this.st!=='play')return}
    if(i===ROAD_I&&dangerAt(L,t)){this.hurt('bike');if(this.st!=='play')return}
    const c=L.C.find(q=>q.i===i);if(c&&catBlock(c,t)){this.push('cat',i-1);return}
    if(i===END){this.st='won';this.ev.push(['won']);return}
    if(L.M.find(q=>q.i===i)){this.mv={from:i,to:i+1,t0:t,dur:MOVE*.85,slide:1};this.ev.push(['slide'])}},
  tick(dt){if(this.st!=='play')return;const L=this.L,pb=bikeAt(L.B,this.t);this.t+=dt;const t=this.t,b=bikeAt(L.B,t);
    if(t>=this.limit){this.st='fail';this.why='time';this.ev.push(['time']);return}
    if(b.on&&b.k!==this.lastPass&&b.u>.08){this.lastPass=b.k;if(Math.abs(this.idx-ROAD_I)<=6)this.ev.push(['bell'])}
    if(this.idx===ROAD_I&&!this.mv){const sw=pb.on&&b.on&&pb.k===b.k&&Math.min(pb.x,b.x)<=CX+HIT&&Math.max(pb.x,b.x)>=CX-HIT;if(dangerAt(L,t)||sw){this.hurt('bike');if(this.st!=='play')return}}
    const at=this.where();
    for(const d of L.D){const k=Math.floor((t+d.ph)/d.per);if(dripHit(d,t)&&d.k!==k&&at===d.i){d.k=k;this.hurt('drip');if(this.st!=='play')return}}
    for(const w of L.W){const k=Math.floor((t+w.ph)/w.per);if(windOn(w,t)&&w.k!==k&&(at===w.i||at===w.i+1)){w.k=k;this.push('wind',w.i-1);break}}
    if(!this.mv)for(const c of L.C){if(this.idx===c.i&&catBlock(c,t)){this.push('cat',c.i-1);break}}
    if(this.mv&&t-this.mv.t0>=this.mv.dur)this.land()},
  /* 다음 한 걸음이 안전한지 */
  safe(){const n=this.idx+1,t=this.t,tl=t+MOVE,L=this.L;
    const p=L.P.find(q=>q.i===n);if(p&&!shallow(p,tl))return false;
    const d=L.D.find(q=>q.i===n);if(d){for(let x=tl-.05;x<=tl+.45;x+=.05)if(dripHit(d,x))return false}
    const c=L.C.find(q=>q.i===n);if(c){for(let x=tl-.15;x<=tl+.5;x+=.05)if(catBlock(c,x))return false}
    const w=L.W.find(q=>q.i===n||q.i+1===n);if(w){const span=n===w.i?MOVE*2+.35:.35;for(let x=t;x<=tl+span;x+=.05)if(windOn(w,x))return false}
    if(L.M.find(q=>q.i===n)){const m=n+1;const p2=L.P.find(q=>q.i===m);if(p2&&!shallow(p2,tl+MOVE*.85))return false}
    if(n===ROAD_I&&![.30,.48,.65,.82,1.0].every(x=>!dangerAt(L,t+x)))return false;
    return true},
  /* 지금 서 있는 칸이 곧 위험한지 */
  urgent(){const i=this.idx,t=this.t,L=this.L;const d=L.D.find(q=>q.i===i);if(d&&dripU(d,t)>d.per-1.0)return true;
    const w=L.W.find(q=>q.i===i||q.i+1===i);if(w&&windU(w,t)>w.per-1.4)return true;return false}};
/* 자동 풀이: 기준 시간(par)을 재요. 못 풀면 판을 다시 만들어요 */
function solve(L){const e=new Eng(L,200);const dt=1/30;while(e.st==='play'&&e.t<120){if(!e.mv&&e.t>=e.lockT&&(e.safe()||e.urgent()))e.step();e.tick(dt)}return e.st==='won'?{t:e.t,wet:e.wet}:null}
const cache={};
function level(n){if(cache[n])return cache[n];let L=null,s=null;
  for(let cut=0;cut<6&&!s;cut++)for(let v=0;v<4&&!s;v++){L=gen(n,v,cut);s=solve(L);if(s&&s.wet>0)s=null}
  if(!s){L=gen(n,0,9);s=solve(L)||{t:40,wet:0}}
  const par=s.t,f=60-45*Math.pow((n-1)/(LEVELS-1),.85);
  L.par=par;L.limit=Math.ceil(Math.max(f,par*1.3+3));L.target=Math.min(L.limit,Math.ceil(par*1.15+2));
  return cache[n]=L}

/* ---------- 진행 저장 ---------- */
const stars=()=>{const s=String(G().rps||'');return s.length>=LEVELS?s:s.padEnd(LEVELS,'0')};
const starOf=n=>+stars()[n-1]||0;
const cleared=()=>{const s=stars();let k=0;while(k<LEVELS&&s[k]!=='0')k++;return k};/* 1판부터 이어서 깬 수 */
const totalStars=()=>[...stars()].reduce((a,c)=>a+(+c||0),0);
const cardsHave=()=>[...stars()].filter(c=>c!=='0').length;
function setStar(n,s){const a=stars().split('');const old=+a[n-1]||0;if(s>old){a[n-1]=String(s);G().rps=a.join('');try{saveR()}catch(e){}}return old}
const boxStage=()=>{const k=cleared();return k>=300?4:k>=200?3:k>=100?2:k>=10?1:0};

/* ---------- 좋은 말 카드 ---------- */
let cardsP=null;
function cardsReady(){if(window.CTWRainCards)return Promise.resolve(window.CTWRainCards);if(!cardsP)cardsP=new Promise(res=>{const s=document.createElement('script');s.src='app-improvements/rain-cards.js?v=2';s.onload=()=>res(window.CTWRainCards||null);s.onerror=()=>res(null);document.head.appendChild(s)});return cardsP}
function cardHtml(n,opt){const C=window.CTWRainCards,c=C&&C.list[n-1],l=LN();opt=opt||{};
  if(!c||opt.sealed)return '<div class="rp-card3 sealed"><span class="no">'+n+'</span></div>';
  const by=(C.by[c[3]]||C.by.me)[l],tx=c[l]||c[0],fs=opt.fs||(tx.length>60?15:tx.length>36?17:19);
  return '<div class="rp-card3'+(opt.shiny?' shiny':'')+'" style="--fs:'+fs+'px"><q>'+esc(tx)+'</q><small>— '+esc(by)+'</small><span class="no">No.'+n+'</span></div>'}

/* ---------- 친구의 편지 (3판마다 한 통, rain-letters.js) ---------- */
let letP=null;
function lettersReady(){if(window.CTWRainLetters)return Promise.resolve(window.CTWRainLetters);if(!letP)letP=new Promise(res=>{const s=document.createElement('script');s.src='app-improvements/rain-letters.js?v=1';s.onload=()=>res(window.CTWRainLetters||null);s.onerror=()=>res(null);document.head.appendChild(s)});return letP}
const LETS=100,letLv=k=>k*3,hasLet=k=>starOf(letLv(k))>0;
const letHave=()=>{let n=0;for(let k=1;k<=LETS;k++)if(hasLet(k))n++;return n};
const LK3=()=>['ko','en','ja'][LN()];
const toDef=()=>{const W=window.CTWRainLetters;return W?W.to[LK3()][1]:'세상수집가'};
const toName=()=>String(G().rpTo||'').trim()||toDef();
function letHtml(k,opt){const W=window.CTWRainLetters,c=W&&W.list[k-1],l=LN();opt=opt||{};
  if(!c||opt.sealed)return '<div class="rp-card3 rp-let sealed"><span class="no">'+k+'</span></div>';
  const f=W.from[thOf(letLv(k))][(k-1)%2],fr=f[l]||f[0],to=W.to[LK3()][0].replace('{n}',toName()),tx=c[l]||c[0],fs=opt.fs||(tx.length>70?15:tx.length>44?17:18);
  return '<div class="rp-card3 rp-let'+(opt.shiny?' shiny':'')+'" style="--fs:'+fs+'px"><b class="to">'+esc(to)+'</b><q>'+esc(tx)+'</q><small>'+esc(fr).replace('\n','<br>')+'</small><span class="no">No.'+k+'</span></div>'}
/* 편지로 바뀌기 전에 모은 좋은 말 카드는 그대로 「예전 카드」로 (처음 한 번 그때의 별을 적어 둬요) */
function migrate(){const g=G();if(g.rpOld==null){g.rpOld=[...stars()].some(c=>c!=='0')?stars():'';try{saveR()}catch(e){}}}
const oldCards=()=>{const o=String(G().rpOld||'');return [...o].map((c,i)=>c!=='0'&&c!==''?i+1:0).filter(Boolean)};
/* 편지를 받을 이름 */
/* 칸에 '세상수집가'가 진하게 있으면 이미 적힌 이름처럼 보여서: 적는 칸처럼(점선·연필), 안에는 연하게 '여기를 누르세요'.
   말을 줄이려고 '비워 두면 …에게 와요'와 첫 배달 카드 설명은 뺐어요(규칙은 1판 안내에 있어요). 비워 두면 여전히 「세상수집가」에게 와요 (2026-12-14 지희) */
const PEN='<svg class="rp-pen" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4-1 10.5-10.5a2.1 2.1 0 0 0-3-3L5 16l-1 4z"/><path d="M14 7l3 3"/></svg>';
const nameField=()=>'<label class="rp-nm"><span>'+esc(notice('이름을 넣고 편지를 받아 보세요'))+'</span><span class="rp-in"><input id="rpTo" maxlength="12" autocomplete="off" enterkeyhint="done" placeholder="'+esc(notice('여기를 누르세요'))+'" value="'+esc(G().rpTo||'')+'">'+PEN+'</span></label>';
function saveName(){const i=$('rpTo');if(!i)return;G().rpTo=String(i.value||'').trim().slice(0,12);try{saveR()}catch(e){}}

/* ---------- 상태 ---------- */
let eng=null,L=null,cur=1,mapCh=1,timer=0,raf=0,last=0,flash='',flashT=-9,tut=false,tutType='';
const q=s=>svP.querySelector(s);
const st=()=>eng?eng.st:'idle';

/* ---------- 소리 (WebAudio: 시작 버튼을 눌렀을 때 켜요) ---------- */
let ac=null;const buf={},live=new Set();
function audioOn(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();
      ['step','bell','splash','delivery'].forEach(n=>{fetch(A+n+'.wav').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>ac.decodeAudioData(b,ok,no))).then(b=>{buf[n]=b}).catch(()=>{})})}
    if(ac.state==='suspended')ac.resume()}catch(e){}}
function play(n,vol){try{if(muted()||!ac||!buf[n]||ac.state!=='running')return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[n];g.gain.value=vol||.5;s.connect(g);g.connect(ac.destination);s.start();live.add(s);s.onended=()=>live.delete(s)}catch(e){}}
function hush(){live.forEach(s=>{try{s.stop()}catch(e){}});live.clear()}

/* ---------- 겹쳐 뜨는 창 ---------- */
/* 창은 위쪽 줄(판·시간·우편함) 아래부터 덮어요: 우편함을 누를 수 있고, 카드가 들어가는 것도 보여요 */
function ov(html){const o=$('rpOv'),sg=$('rpStage');o.innerHTML=html;o.hidden=false;try{o.style.top=Math.max(0,sg.offsetTop-6)+'px'}catch(e){}try{window.CTWI18N&&CTWI18N.translate()}catch(e){}}
function ovClose(){const o=$('rpOv');o.hidden=true;o.innerHTML=''}
const BTN=(a,t,pri,x)=>'<button type="button" data-a="'+a+'"'+(x?' data-x="'+x+'"':'')+(pri?' class="pri"':'')+'>'+t+'</button>';
const ENV='<svg viewBox="0 0 22 16" aria-hidden="true"><rect x="1" y="1" width="20" height="14" rx="2" fill="#fdfbf6" stroke="#8a7a6a" stroke-width="1.4"/><path d="M1.5 2 11 9l9.5-7" fill="none" stroke="#8a7a6a" stroke-width="1.4"/></svg>';
const envs=n=>Array.from({length:WET_MAX},(_,i)=>'<span class="'+(i<n?'w':'')+'">'+ENV+'</span>').join('');
const starRow=(s,cls)=>'<div class="'+(cls||'rp-stars')+'">'+[1,2,3].map(k=>'<span class="'+(k<=s?'on':'')+'">'+ICO.star+'</span>').join('')+'</div>';
const thName=th=>notice(THEMES[th][1]);

/* 판 고르는 지도 */
function showMap(ch){st()==='play'&&stopLoop();ch=Math.max(1,Math.min(30,ch||chOf(Math.min(LEVELS,cleared()+1))));mapCh=ch;const open=cleared()+1,th=Math.floor((ch-1)/5);
  let g='';for(let k=1;k<=10;k++){const n=(ch-1)*10+k,s=starOf(n),lock=n>open,img=lock?'level-locked':s?'level-clear':'level-open';
    g+='<button type="button" class="rp-lv'+(lock?' locked':'')+(n===open?' cur':'')+(n%10===0?' boss':'')+'" data-lv="'+n+'"'+(lock?' aria-disabled="true"':'')+' aria-label="'+esc(notice('{n}판',{n}))+(lock?' · '+esc(notice('잠김')):' · '+s+'/3')+'"><span class="bg" style="background-image:url('+J+img+'.png)"><span>'+n+'</span></span><i>'+[1,2,3].map(j=>j<=s?ICO.star.replace('<path','<path class="on"'):ICO.star).join('')+'</i></button>'}
  ov('<div class="rp-map"><div class="rp-mh"><button type="button" data-a="ch" data-x="'+(ch-1)+'" aria-label="'+esc(notice('이전 장'))+'"'+(ch<=1?' disabled':'')+'>'+ICO.l+'</button><div class="rp-mt"><img src="'+J+'weather-'+THEMES[th][0]+'.png" alt=""><b>'+esc(notice('{n}장',{n:ch}))+' · '+esc(thName(th))+'</b><small>'+esc(notice('{a}~{b}판',{a:(ch-1)*10+1,b:ch*10}))+'</small></div><button type="button" data-a="ch" data-x="'+(ch+1)+'" aria-label="'+esc(notice('다음 장'))+'"'+(ch>=30||ch*10+1>open?' disabled':'')+'>'+ICO.r+'</button></div>'+
    '<div class="rp-grid">'+g+'</div><div class="rp-mf"><span>★ '+totalStars()+' / 900</span><button type="button" data-a="cards"><img src="'+J+'mailbox-hud.png" alt="">'+esc(notice('편지함'))+' '+letHave()+' / 100</button></div></div>');
  hud()}
/* 한 판도 안 깬 사람: 지도(★ 0/900·편지함 0/100) 대신 첫 배달부터. 편지 받을 이름도 여기서 물어봐요. 1판을 깨면 그때부터 지도가 나와요 */
function showFirst(){cur=1;L=level(1);eng=null;
  ov('<div class="rp-card rp-first"><img class="rp-art" src="'+J+'courier.png" alt=""><h3>'+esc(notice('첫 배달을 떠나요'))+'</h3>'+nameField()+
    '<div class="rp-row">'+BTN('go','✉ '+notice('첫 배달 시작'),1)+'</div></div>');hud()}
/* 편지로 바뀌기 전부터 하던 사람: 처음 한 번 이름을 물어봐요 */
function showName(){const n=letHave();
  ov('<div class="rp-card rp-first"><img class="rp-art" src="'+J+'courier.png" alt=""><h3>'+esc(notice('이제 친구의 편지가 와요'))+'</h3><p>'+esc(notice('3판마다 편지 한 통이 우편함에 도착해요.'))+(n?'<br>'+esc(notice('이미 배달한 판 몫의 편지 {n}통이 와 있어요.',{n})):'')+'<small>'+esc(notice('예전에 모은 카드는 편지함의 「예전 카드」에 그대로 있어요'))+'</small></p>'+nameField()+
    '<div class="rp-row">'+BTN('name',notice('확인'),1)+'</div></div>');hud()}
/* 판 시작 전 */
function showLevel(n){cur=n;L=level(n);eng=null;const c=chOf(n),intro=INTRO[c]&&(c-1)*10+1===n?INTRO[c]:null,s=starOf(n);
  prepStage();drawIdle();
  ov('<div class="rp-card"><h3>'+esc(notice('{n}판',{n}))+' · '+esc(thName(L.th))+'</h3>'+starRow(s)+
    (intro?'<div class="rp-intro"><img src="'+J+intro[3]+'" alt=""><p><b>'+esc(notice('새로 나와요'))+': '+esc(notice(intro[1]))+'</b><br>'+esc(notice(intro[2]))+'</p></div>':'')+
    (n===1?'<p>'+esc(notice('물이 얕아지면 건너요. 자전거가 지나간 뒤 길을 건너고, 우편함까지 걸어가요.'))+'</p>':'')+
    '<div class="rp-info"><span>⏱ '+esc(notice('제한 {s}초',{s:L.limit}))+'</span><span>★ '+esc(notice('목표 {s}초',{s:L.target}))+'</span></div>'+
    '<div class="rp-row">'+BTN('go',notice('배달 시작'),1)+BTN('map',notice('지도'))+'</div></div>');hud()}
function showFail(why){const title=why==='time'?'시간이 다 됐어요':'엽서가 흠뻑 젖었어요';
  ov('<div class="rp-card"><img class="rp-art" src="'+J+(why==='time'?'courier.png':'courier-fall.png')+'" alt=""><h3>'+esc(notice(title))+'</h3>'+(why==='time'?'':'<div class="rp-res">'+envs(WET_MAX)+'</div>')+'<p>'+esc(notice('같은 골목을 처음부터 다시 걸어 봐요.'))+'</p><div class="rp-row">'+BTN('go',notice('다시 하기'),1)+BTN('map',notice('지도'))+'</div></div>')}
function showWin(){migrate();const sec=eng.t,s=1+(eng.wet===0?1:0)+(sec<=L.target?1:0),old=setStar(cur,s),isNew=old===0,shiny=s===3,stg0=boxStageAt(cleared0),stg1=boxStage();
  const title=s===3?'완벽한 배달이에요!':eng.wet===0?'뽀송하게 배달했어요!':eng.wet===1?'살짝 젖었지만 배달했어요!':'젖은 엽서를 겨우 배달했어요!';
  const next=cur<LEVELS,k=cur%3===0?cur/3:0;
  const res='<p class="rp-next">'+esc(notice('걸린 시간 {s}초',{s:sec.toFixed(1)}))+' · '+esc(notice('목표 {s}초',{s:L.target}))+(eng.wet?' · '+esc(notice('엽서 젖음 {n}칸',{n:eng.wet})):'')+'</p>';
  const btns=()=>(next?BTN('lv',notice('다음 판'),1,cur+1):'')+BTN('map',notice('지도'),!next);
  lettersReady().then(()=>{
    /* 편지가 없는 판: 별과 "편지 도착까지 n판"만 보이고 바로 다음 판으로 */
    if(!k){const nl=Math.ceil(cur/3)*3,left=nl-cur,got=starOf(nl)>0;winDone=null;
      ov('<div class="rp-card"><h3>'+esc(notice(title))+'</h3>'+starRow(s)+(got?'':'<p class="rp-wait">✉ '+esc(notice('편지 도착까지'))+' <b>'+esc(LN()?notice(left===1?'1판 뒤':'{n}판 뒤',{n:left}):left+'판')+'</b></p><div class="rp-dots" aria-hidden="true">'+[1,2,3].map(j=>'<i'+(j<=3-left?' class="on"':'')+'></i>').join('')+'</div>')+
        '<div class="rp-row">'+btns()+'</div>'+res+'</div>');
      hud(1);if(stg1>stg0)setTimeout(()=>reward(stg1),900);return}
    ov('<div class="rp-card wide"><h3>'+esc(notice(title))+'</h3>'+starRow(s)+
      '<div class="rp-cardw" id="rpCw">'+(isNew?'<span class="rp-new">'+esc(notice('편지가 왔어요!'))+'</span>':(shiny&&old<3?'<span class="rp-new">'+esc(notice('반짝 편지가 됐어요!'))+'</span>':''))+letHtml(k,{shiny:s===3||old===3})+'</div>'+
      '<div class="rp-row" id="rpRow">'+BTN('read','📮 '+notice('다 읽었어요'),1)+'</div>'+res+'</div>');
    /* 편지는 다 읽을 때까지 그대로 있어요. 「다 읽었어요」를 누르면 우편함으로 쏙 들어가고 다음 판·지도 버튼이 나와요 */
    winDone=()=>{winDone=null;const w=$('rpCw'),m=$('rpMail'),row=$('rpRow');
      const after=()=>{hud(1);if(w&&w.isConnected)w.outerHTML='<p class="rp-next" style="margin:0 0 12px">📮 '+esc(notice('편지를 우편함에 넣었어요 · {n} / 100',{n:letHave()}))+' <button type="button" data-a="cards" style="border:0;background:none;color:var(--nb);text-decoration:underline;font:inherit">'+esc(notice('보기'))+'</button></p>';
        if(row&&row.isConnected){row.innerHTML=btns();const f=row.querySelector('button');if(f)try{f.focus()}catch(x){}}
        if(stg1>stg0)setTimeout(()=>reward(stg1),700)};
      if(!w||!m||calm){after();return}
      if(row)row.innerHTML='';const a=w.getBoundingClientRect(),b=m.getBoundingClientRect();w.style.transform='translate('+(b.left+b.width/2-(a.left+a.width/2))+'px,'+(b.top+b.height/2-(a.top+a.height/2))+'px) scale(.12)';w.classList.add('fly');
      setTimeout(after,620)}})}
let winDone=null;
let cleared0=0;const boxStageAt=k=>k>=300?4:k>=200?3:k>=100?2:k>=10?1:0;
function reward(stg){const names=['','카드 상자를 받았어요!','카드 상자가 은빛이 됐어요!','카드 상자에 반짝이가 붙었어요!','빛나는 카드를 받았어요!'],img=['','cardbox.png','cardbox-silver.png','cardbox-sparkle.png','cardbox-glow.png'];let dir='room4/';try{dir=(window.CTWRoom&&CTWRoom.XK&&CTWRoom.XK.dir)||dir}catch(e){}
  const IVm=window.CTWRoom&&!CTWRoom.XK&&({cat:window.CTW_IV3,sage:window.CTW_IV4})[CTWRoom.LK],k3=img[stg].replace(/\.png$/,''),q3=IVm&&IVm[k3]?'?v='+IVm[k3]:'';/* 폭닥고양이·세이지 새 그림 */
  ov('<div class="rp-card"><img class="rp-art" style="width:150px" src="'+dir+img[stg]+q3+'" alt=""><h3>'+esc(notice(names[stg]))+'</h3><p>'+esc(notice(stg===1?'방에 놓아 뒀어요. 누르면 받은 편지를 볼 수 있어요.':'방에 둔 카드 상자가 바뀌었어요.'))+'</p><div class="rp-row">'+BTN('map',notice('지도'),1)+'</div></div>');try{applyBox()}catch(e){}}

/* ---------- 편지함 (방의 카드 상자에서도 열어요). 예전 카드가 있으면 탭으로 ---------- */
async function showCards(focus,tab){migrate();await lettersReady();const olds=oldCards(),oldS=String(G().rpOld||'');tab=tab==='old'&&olds.length?'old':'let';if(tab==='old')await cardsReady();closeCards();
  const o=document.createElement('div');o.id='rpCards';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',notice('편지함'));
  let g='';const ids=[];
  if(tab==='old')olds.forEach(n=>{ids.push(n);g+='<button type="button" data-n="'+n+'" aria-label="'+esc(notice('카드 {n}',{n}))+'">'+cardHtml(n,{shiny:oldS[n-1]==='3',fs:10})+'</button>'});
  else for(let k=1;k<=LETS;k++){const st=starOf(letLv(k));if(st)ids.push(k);g+='<button type="button" data-n="'+k+'" aria-label="'+esc(notice('편지 {n}',{n:k}))+(st?'':' · '+esc(notice('{n}판을 깨면 와요',{n:letLv(k)})))+'">'+letHtml(k,{sealed:!st,shiny:st===3,fs:10})+'</button>'}
  const tabs=olds.length?'<div class="tb" role="tablist"><button type="button" role="tab" data-t="let" aria-selected="'+(tab==='let')+'"'+(tab==='let'?' class="on"':'')+'>'+esc(notice('편지'))+' '+letHave()+'</button><button type="button" role="tab" data-t="old" aria-selected="'+(tab==='old')+'"'+(tab==='old'?' class="on"':'')+'>'+esc(notice('예전 카드'))+' '+olds.length+'</button></div>':'';
  o.innerHTML='<div class="wc"><button type="button" class="x" aria-label="'+esc(notice('닫기'))+'">✕</button><h3>'+esc(notice('편지함'))+'</h3><p class="sub">'+(tab==='old'?esc(notice('편지로 바뀌기 전에 모은 좋은 말 카드예요')):esc(notice('{n} / 100통',{n:letHave()}))+' · '+esc(notice('3판마다 한 통씩 와요')))+'</p>'+
    (tab==='let'?'<button type="button" class="nm" data-a="to">'+esc(notice('받는 사람'))+': '+esc(toName())+' ✎</button>':'')+tabs+'<div class="cg">'+g+'</div></div>';
  document.body.appendChild(o);
  const html=(n,fs)=>tab==='old'?cardHtml(n,{shiny:oldS[n-1]==='3',fs}):letHtml(n,{shiny:starOf(letLv(n))===3,fs});
  const big=n=>{const old=o.querySelector('.big');if(old)old.remove();if(!ids.includes(n))return;const b=document.createElement('div');b.className='big';
    b.innerHTML=html(n,tab==='old'?21:18)+'<div class="nv"><button type="button" data-p="-1" aria-label="'+esc(notice('이전'))+'">‹</button><button type="button" data-c="1">'+esc(notice('닫기'))+'</button><button type="button" data-p="1" aria-label="'+esc(notice('다음'))+'">›</button></div>';
    b.onclick=e=>{e.stopPropagation();const p=e.target.closest('[data-p]');if(p){const i=ids.indexOf(n);big(ids[(i+ +p.dataset.p+ids.length)%ids.length]);return}if(e.target.closest('[data-c]')||e.target===b)b.remove()};o.querySelector('.wc').appendChild(b)};
  /* 받는 사람 이름 바꾸기 */
  const rename=()=>{const old=o.querySelector('.big');if(old)old.remove();const b=document.createElement('div');b.className='big';
    b.innerHTML='<div class="rn"><p>'+esc(notice('편지를 받을 이름'))+'</p><span class="rp-in"><input id="rpTo2" maxlength="12" autocomplete="off" placeholder="'+esc(notice('여기를 누르세요'))+'" value="'+esc(G().rpTo||'')+'">'+PEN+'</span></div><div class="nv"><button type="button" data-c="1">'+esc(notice('취소'))+'</button><button type="button" data-s="1">'+esc(notice('저장'))+'</button></div>';
    const inp=b.querySelector('input');['keydown','keyup','input'].forEach(t=>inp.addEventListener(t,ev=>ev.stopPropagation()));
    b.onclick=e=>{e.stopPropagation();if(e.target.closest('[data-s]')){G().rpTo=String(inp.value||'').trim().slice(0,12);try{saveR()}catch(x){}showCards(null,'let');return}if(e.target.closest('[data-c]')||e.target===b)b.remove()};
    o.querySelector('.wc').appendChild(b);setTimeout(()=>{try{inp.focus()}catch(x){}},50)};
  o.addEventListener('click',e=>{if(e.target===o||e.target.closest('.x')){closeCards();return}const t=e.target.closest('[data-t]');if(t){showCards(null,t.dataset.t);return}if(e.target.closest('[data-a="to"]')){rename();return}const b=e.target.closest('[data-n]');if(b)big(+b.dataset.n)});
  if(focus)big(focus)}
function closeCards(){const o=$('rpCards');if(o)o.remove()}

/* ---------- 진행 ---------- */
function begin(){cleared0=cleared();tut=cur===1;const c=chOf(cur);tutType=INTRO[c]&&(c-1)*10+1===cur?INTRO[c][0]:'';
  eng=new Eng(L,L.limit);flash='';prepStage();ovClose();audioOn();draw();loop()}
function step(){if(!eng||eng.st!=='play')return;eng.step()}
function events(){for(const e of eng.ev){const k=e[0];
    if(k==='step')play('step',.36);else if(k==='bell')play('bell',.32);
    else if(k==='hurt'){play('splash',.55);try{navigator.vibrate&&navigator.vibrate(60)}catch(x){}flash=e[1]==='water'?'깊은 물을 밟았어요! 엽서가 젖었어요':e[1]==='drip'?'물방울에 맞았어요! 엽서가 젖었어요':'자전거에 부딪혔어요! 엽서가 젖었어요';flashT=eng.t}
    else if(k==='push'){flash=e[1]==='wind'?'바람에 밀렸어요!':'고양이가 지나가요! 잠깐 멈칫';flashT=eng.t}
    else if(k==='slide'){flash='이끼에 미끄러졌어요!';flashT=eng.t}
    else if(k==='won'){play('delivery',.55);if(cur===1)finishTut();timer=setTimeout(()=>{if(st()==='won')showWin()},420)}
    else if(k==='time'){timer=setTimeout(()=>{if(st()==='fail')showFail('time')},380)}}
  if(eng.st==='fail'&&eng.why==='wet'&&!eng._f){eng._f=1;timer=setTimeout(()=>{if(st()==='fail')showFail('wet')},520)}
  eng.ev.length=0}
function finishTut(){try{const g=G();if(!g.rpTut){g.rpTut=1;saveR()}}catch(e){}}
function hintText(){if(!eng||eng.st!=='play')return ['',''];
  if(flash&&eng.t-flashT<1.6)return [flash,'wait'];
  const n=eng.idx+1,Lv=eng.L;
  if(tut||tutType){const kind=Lv.P.find(x=>x.i===n)?'P':Lv.D.find(x=>x.i===n)?'D':Lv.C.find(x=>x.i===n)?'C':Lv.W.find(x=>x.i===n||x.i+1===n)?'W':Lv.M.find(x=>x.i===n)?'M':n===ROAD_I?'B':'';
    if(kind&&(tut||kind===tutType||(tutType==='B2'&&kind==='B')))return eng.safe()?['지금 건너도 돼요','go']:['잠깐 기다려요','wait'];
    if((tut||tutType==='D')&&Lv.D.find(x=>x.i===eng.idx&&dripU(x,eng.t)>x.per-1.1))return ['물방울이 떨어져요, 얼른!','go']}
  if(eng.idx===ROAD_I)return ['건너편으로 한 걸음 더!','go'];
  if(n===END)return ['우편함까지 한 걸음!','go'];
  return ['','']}

/* ---------- 그리기 ---------- */
const NS='http://www.w3.org/2000/svg';
const sa=(el,k,v)=>{v=String(v);if(el.getAttribute(k)!==v)el.setAttribute(k,v)};/* 같은 값이면 다시 안 넣어요 (폰 깜빡임) */
const img=(href,w,h,x,y)=>{const e=document.createElementNS(NS,'image');e.setAttribute('href',href);e.setAttribute('width',w);e.setAttribute('height',h);if(x!=null){e.setAttribute('x',x);e.setAttribute('y',y)}return e};
const wheelCenters=[[22,90],[87,91]],wheelRadius=16;
const wheelSpokes=Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return '<line x1="0" y1="0" x2="'+(wheelRadius*Math.cos(a))+'" y2="'+(wheelRadius*Math.sin(a))+'"/>'}).join('');
function updateWheels(b){const deg=calm?0:b.sp*b.u/wheelRadius*180/Math.PI;wheelCenters.forEach(([x,y],i)=>{const w=q('#rpW'+(i+1));if(!w.hasChildNodes())w.innerHTML='<g stroke="#8a6e4e" stroke-width="0.65">'+wheelSpokes+'</g><circle r="2" fill="#5d6245"/>';w.setAttribute('transform','translate('+x+' '+y+') rotate('+deg.toFixed(1)+')')})}
function prepStage(){const g=q('#rpHz'),dr=q('#rpDr'),cs=q('#rpCats'),wd=q('#rpWind'),ho=q('#rpHoles');[g,dr,cs,wd,ho].forEach(e=>e.innerHTML='');if(!L)return;
  L.M.forEach(m=>g.appendChild(img(J+'moss-stone.png',76,44,CX-38,Y[m.i]-22)));
  L.L.forEach(([x,y])=>{g.appendChild(img(J+'lamp-glow.png',160,160,x-80,y-80));const c=document.createElementNS(NS,'circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',95);c.setAttribute('fill','url(#rpHole)');ho.appendChild(c)});
  if(L.dark){const c=document.createElementNS(NS,'circle');c.id='rpMe';c.setAttribute('r',120);c.setAttribute('fill','url(#rpHole)');ho.appendChild(c)}
  L.P.forEach(p=>{p.el=document.createElementNS(NS,'image');g.appendChild(p.el)});
  L.D.forEach(d=>{g.appendChild(img(J+'eave-wet-mark.png',50,18,CX-25,Y[d.i]-3));const sh=document.createElementNS(NS,'ellipse');sh.setAttribute('cx',CX);sh.setAttribute('cy',Y[d.i]+6);sh.setAttribute('fill','#2f4f63');g.appendChild(sh);
    const drop=img(J+'eave-drop.png',14,20);dr.appendChild(drop);const ring=document.createElementNS(NS,'ellipse');ring.setAttribute('cx',CX);ring.setAttribute('cy',Y[d.i]+6);ring.setAttribute('fill','none');ring.setAttribute('stroke','#a9d3ee');ring.setAttribute('stroke-width','2');g.appendChild(ring);d.sh=sh;d.drop=drop;d.ring=ring});
  L.C.forEach(c=>{c.el=img(J+'crossing-cat-1.png',60,40);c.el.setAttribute('opacity',0);cs.appendChild(c.el)});
  L.W.forEach(w=>{w.el=img(J+'wind-gust.png',120,40);w.el.setAttribute('opacity',0);wd.appendChild(w.el)});
  sa(q('#rpDark'),'opacity',L.dark?.62:L.storm?.18:0);
  const rn=$('rpRain');rn.className='rp-rain'+(L.th>=5?' s3':L.th>=2?' s2':L.th>=1?' s1':'');
  q('#rpWorld')._cam=null}
function drawIdle(){eng=null;const e=new Eng(L,L.limit);eng=e;e.st='idle';draw();eng=null}
function draw(){const e=eng;if(!e||!L)return;const t=e.t;let cy=Y[e.idx];
  if(e.mv){const k=Math.min(1,(t-e.mv.t0)/e.mv.dur),s=k*k*(3-2*k);cy=Y[e.mv.from]+(Y[e.mv.to]-Y[e.mv.from])*s}
  const camera=Math.max(0,Math.min(840,cy-389)),wd=q('#rpWorld'),cam=Math.round(camera*2)/2;if(wd._cam!==cam){wd._cam=cam;wd.style.transform='translate3d(0,'+(-cam)+'px,0)'}
  L.P.forEach(p=>{const low=shallow(p,t),w=low?91:129,h=low?40:62;sa(p.el,'href',A+(low?'puddle-low.svg':'puddle-full.svg'));sa(p.el,'x',CX-w/2);sa(p.el,'y',Y[p.i]-h/2);sa(p.el,'width',w);sa(p.el,'height',h)});
  L.D.forEach(d=>{const u=dripU(d,t),warn=Math.max(0,(u-(d.per-1.3))/1.0),fall=u>=d.per-.62;const r=8+Math.min(1,warn)*22;
    sa(d.sh,'rx',r.toFixed(1));sa(d.sh,'ry',(r*.38).toFixed(1));sa(d.sh,'opacity',warn>0?(.2+.4*Math.min(1,warn)).toFixed(2):0);
    if(fall&&u<d.per-.36){const f=(u-(d.per-.62))/.26;d.drop.setAttribute('transform','translate('+(CX-12)+' '+(Y[d.i]-188+f*170).toFixed(1)+') scale(1.7)');sa(d.drop,'opacity',1)}else sa(d.drop,'opacity',0);
    const s=u<.35?u/.35:dripHit(d,t)?.05:-1;if(s>=0){d.ring.setAttribute('rx',(12+s*30).toFixed(1));d.ring.setAttribute('ry',((12+s*30)*.38).toFixed(1));d.ring.setAttribute('opacity',(1-s).toFixed(2))}else sa(d.ring,'opacity',0)});
  L.C.forEach(c=>{const a=catAt(c,t);if(!a){sa(c.el,'opacity',0);return}sa(c.el,'opacity',1);sa(c.el,'href',J+'crossing-cat-'+(Math.floor(a.x/16)%2?2:1)+'.png');c.el.setAttribute('transform','translate('+a.x.toFixed(1)+' '+(Y[c.i]+10)+') scale('+(-a.d)+' 1) translate(-30 -36)')});
  L.W.forEach(w=>{const on=windOn(w,t),wr=windWarn(w,t);if(!on&&!wr){sa(w.el,'opacity',0);return}const u=windU(w,t),f=on?(u-(w.per-.7))/.7:(u-(w.per-1.7))/1.0,x=w.d>0?-60+f*420:420-f*420;
    sa(w.el,'opacity',on?.95:.4);w.el.setAttribute('transform','translate('+x.toFixed(1)+' '+((Y[w.i]+Y[w.i+1])/2)+') scale('+w.d+' 1) translate(-60 -20)')});
  const b=bikeAt(L.B,t),bk=q('#rpBk'),ar=q('#rpArw');sa(bk,'opacity',b.on?1:0);
  if(b.on)bk.setAttribute('transform','translate('+b.x.toFixed(1)+' '+(ROAD-78)+') scale('+b.d+' 1) translate(-53 0)');
  const nb=b.on?b:(L.B.find(c=>c.t0>t)||{d:1,t0:9e9}),nd=b.on?b.d:nb.d,soon=b.on?b.u<.55:(nb.t0-t)<1.3;sa(ar,'opacity',e.st==='play'&&soon?.9:0);
  ar.setAttribute('transform','translate('+(nd>0?12:348)+' '+(ROAD-28)+') scale('+nd+' 1)');updateWheels(b.on?b:{sp:0,u:0});
  const sp=q('#rpSp'),hitNow=e.pose==='fall'&&t-e.poseT<.5;sa(sp,'opacity',hitNow||(e.st==='fail'&&e.why==='wet')?1:0);sa(sp,'x',CX-46);sp.setAttribute('y',(cy-40).toFixed(1));
  const co=q('#rpCo'),pose=(e.pose==='fall'&&t-e.poseT<.5)||(e.st==='fail'&&e.why==='wet')?'courier-fall':(e.pose==='umbrella'&&t-e.poseT<.7)?'umbrella-flip':'courier';
  sa(co,'href',J+pose+'.png');sa(co,'x',CX-24.5);const bob=e.mv&&!calm?4*Math.sin(Math.PI*Math.min(1,(t-e.mv.t0)/e.mv.dur)):0;co.setAttribute('y',(cy-64-bob).toFixed(1));
  if(L.dark){const me=q('#rpMe');if(me){sa(me,'cx',CX);me.setAttribute('cy',(cy-20).toFixed(0))}}
  const fog=q('#rpFog');if(L.fog){const scy=cy-cam;sa(fog,'height',Math.max(0,Math.round(scy-130)))}else sa(fog,'height',0);
  $('rpStep').textContent=(e.mv?e.mv.from:e.idx)+' / '+END+' '+notice('걸음');
  const wv=$('rpWet');if(wv.dataset.n!==String(e.wet)){wv.dataset.n=String(e.wet);wv.innerHTML=envs(e.wet);wv.setAttribute('aria-label',notice('엽서가 젖은 칸')+' '+e.wet+'/'+WET_MAX)}
  const left=Math.max(0,L.limit-t),tm=$('rpTime'),tx='⏱ '+Math.ceil(left);if(tm.textContent!==tx)tm.textContent=tx;tm.classList.toggle('low',left<=5&&e.st==='play');
  const [h,c]=hintText(),hp=$('rpHint'),hint=notice(h);if(hp.textContent!==hint)hp.textContent=hint;hp.className='rp-hint'+(c?' '+c:'');
  hud()}
function hud(pop){const lv=$('rpLv'),tx=L&&!$('rpOv').querySelector('.rp-map')?notice('{n}판',{n:cur})+' · '+thName(L.th):notice('빗길 우편배달');if(lv.textContent!==tx)lv.textContent=tx;
  const mn=$('rpMailN'),n=String(letHave());if(mn.textContent!==n){mn.textContent=n;if(pop){const m=$('rpMail');m.classList.remove('pop');void m.offsetWidth;m.classList.add('pop')}}
  const sb=$('rpSnd'),m=muted();if(sb.dataset.m!==String(m)){sb.dataset.m=String(m);sb.innerHTML=m?ICO.off:ICO.on;sb.setAttribute('aria-label',notice(m?'소리 켜기':'소리 끄기'))}
  if(!eng){const tm=$('rpTime');if(L&&!$('rpOv').querySelector('.rp-map')){tm.textContent='⏱ '+L.limit}else tm.textContent=''}}
function loop(){cancelAnimationFrame(raf);last=0;
  const f=ts=>{if(!eng||eng.st!=='play'||svP.hidden||document.hidden){raf=0;return}
    if(last){eng.tick(Math.min(.1,(ts-last)/1000));events()}last=ts;draw();
    if(eng.st==='play')raf=requestAnimationFrame(f);else{raf=0;draw()}};raf=requestAnimationFrame(f)}
function stopLoop(){clearTimeout(timer);cancelAnimationFrame(raf);raf=0;last=0;hush()}
function stop(){stopLoop();try{if(ac&&ac.state==='running')ac.suspend()}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;last=0;hush()}
  else if(typeof curSub!=='undefined'&&curSub==='rain'&&st()==='play'){try{if(ac&&ac.state==='suspended')ac.resume()}catch(e){}loop()}});

/* ---------- 입력 ---------- */
svP.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(e.target.closest('header,button,.rp-ov,.rp-top'))return;if(st()!=='play')return;e.preventDefault();step()});
svP.addEventListener('click',e=>{const b=e.target.closest('[data-a],[data-lv]');
  if(b&&b.dataset.lv){if(b.getAttribute('aria-disabled')==='true'){try{toast(notice('앞 판을 먼저 깨면 열려요'))}catch(x){}return}showLevel(+b.dataset.lv);return}
  if(b){const a=b.dataset.a;
    if(a==='go'){saveName();begin()}else if(a==='name'){saveName();showMap(chOf(cur))}else if(a==='lv')showLevel(+b.dataset.x);else if(a==='map'){eng=null;showMap(chOf(cur))}
    else if(a==='ch')showMap(+b.dataset.x);else if(a==='cards')showCards();else if(a==='menu')closeSub();else if(a==='read'){if(winDone)winDone()}
    return}
  if(e.target.closest('#rpMail')){showCards();return}
  if(e.target.closest('#rpSnd')){const m=!muted();setMute(m);if(m)hush();hud();try{toast(m?'소리를 껐어요':'소리를 켰어요')}catch(x){}}});
document.addEventListener('keydown',e=>{if(typeof curSub==='undefined'||curSub!=='rain'||svP.hidden||$('rpCards'))return;
  if(e.target&&e.target.tagName==='INPUT'){if(e.key==='Enter'){e.preventDefault();const p=$('rpOv').querySelector('.pri');if(p)p.click()}return}
  if(e.key===' '||e.key==='Enter'||e.key==='ArrowUp'){
    if(!$('rpOv').hidden){if(e.target.closest&&e.target.closest('button'))return;const p=$('rpOv').querySelector('.pri');if(p){e.preventDefault();p.click()}return}
    if(e.target.closest&&e.target.closest('button'))return;e.preventDefault();step()}});
svS.addEventListener('click',e=>{const c=e.target.closest('.gs-card');if(!c)return;direct=true;openSub(c.dataset.g)});

/* ---------- 방의 카드 상자 ---------- */
function applyBox(){const A_=window.CTWRoom;if(!A_||!A_.ready)return;const f=A_.L.find(x=>x.k==='cardbox');if(!f)return;const stg=boxStage(),dir=(A_.XK&&A_.XK.dir)||({sage:'room4/',bw:'room2/',cat:'room3/'})[A_.LK]||'room4/';
  const file=['cardbox','cardbox','cardbox-silver','cardbox-sparkle','cardbox-glow'][stg]+'.png',im=f.el&&(f.el.tagName==='IMG'?f.el:f.el.querySelector('img'));
  const IVm=!A_.XK&&({cat:window.CTW_IV3,sage:window.CTW_IV4})[A_.LK],kq=file.replace(/\.png$/,''),q=IVm&&IVm[kq]?'?v='+IVm[kq]:'';/* 폭닥고양이 방 새 그림(2026-12-17)은 ?v=N */
  if(im&&stg&&!A_.hid(f)&&!String(im.getAttribute('src')||'').split('?')[0].endsWith(file)){im.src=dir+file+q;f.src=dir+file+q}
  const h=$('cbx');if(h)h.setAttribute('aria-label',notice('카드 상자 · 편지 {n}통',{n:letHave()}))}
function bootBox(){if(!window.CTWRoom||!CTWRoom.ready){setTimeout(bootBox,500);return}applyBox();setInterval(()=>{try{if(!document.hidden)applyBox()}catch(e){}},2000);const h=$('cbx');if(h&&!h._rp){h._rp=1;h.addEventListener('click',e=>{e.stopPropagation();showCards()})}}
bootBox();

/* 게임 그림은 게임을 처음 열 때 받아요 (앱을 열 때마다 골목 그림 0.8MB를 받지 않게) */
function wake(){svP.querySelectorAll('[data-href]').forEach(e=>{e.setAttribute('href',e.dataset.href);e.removeAttribute('data-href')});svP.querySelectorAll('img[data-src]').forEach(e=>{e.src=e.dataset.src;e.removeAttribute('data-src')})}
/* ---------- 앱과 연결 ---------- */
let direct=false;
const oo=openSub;
openSub=function(k){
  if(k==='game'&&!direct)k='gsel';
  direct=false;
  if(typeof curSub!=='undefined'&&curSub==='rain'&&k!=='rain')stop();
  const r=oo.call(this,k);
  if(k==='rain'){try{$('sub').style.background='#faf7f0'}catch(e){}wake();eng=null;cur=Math.min(LEVELS,cleared()+1);L=level(cur);prepStage();drawIdle();migrate();lettersReady().then(()=>{if(curSub!=='rain'||eng)return;if(!totalStars())showFirst();else if(G().rpTo==null)showName();else showMap(chOf(cur))})}
  return r};
const oc=closeSub;
closeSub=function(){
  const was=typeof curSub!=='undefined'?curSub:null;
  if(was==='rain'){stop();eng=null}
  const r=oc.apply(this,arguments);
  /* 게임에서 뒤로 가면 방이 아니라 게임 고르는 화면으로 */
  if((was==='game'||was==='rain'||was==='piano')&&(typeof curSub==='undefined'||curSub===null)){direct=false;oo.call(this,'gsel')}
  return r};
window.CTWRain={state:()=>eng?{st:eng.st,idx:eng.idx,t:eng.t,mv:!!eng.mv,wet:eng.wet,why:eng.why,lv:cur,limit:L.limit,target:L.target,tut}:{st:'idle',lv:cur},
  _set:o=>{if(!eng)return;if('t' in o)eng.t=o.t;if('idx' in o){eng.idx=o.idx;eng.mv=null}},step,safeNext:()=>!!eng&&eng.safe(),urgent:()=>!!eng&&eng.urgent(),
  level,gen,solve,course:()=>L,start:n=>{showLevel(n);begin()},map:showMap,cards:showCards,boxStage,cleared,stars,applyBox,_cardsReady:cardsReady,letters:letHave,_lettersReady:lettersReady};
})();
