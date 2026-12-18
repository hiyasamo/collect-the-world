/* 음악 화면: MP3 안의 가사(USLT) 보기 · "목록 · N번째 곡" 표시 · 표지 없을 때 크림 라벨
   저장 키·IndexedDB·백업 형식은 건드리지 않아요. 이미 저장된 mu_ 원본 파일에서 가사를 읽기만 해요. */
(function(){
'use strict';
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id);
const sv=$('svM');if(!sv)return;
const hasR=()=>typeof R!=='undefined'&&R&&Array.isArray(R.tracks);

/* ---------- ID3v2 USLT 읽기 ---------- */
function readLyrics(buf){
  try{
    const u=new Uint8Array(buf);
    if(u.length<10||u[0]!==73||u[1]!==68||u[2]!==51)return '';
    const ver=u[3];if(ver<3||ver>4)return '';
    const ss=i=>((u[i]&127)<<21)|((u[i+1]&127)<<14)|((u[i+2]&127)<<7)|(u[i+3]&127);
    const be=i=>((u[i]<<24)|(u[i+1]<<16)|(u[i+2]<<8)|u[i+3])>>>0;
    const end=Math.min(10+ss(6),u.length);let p=10;
    if(u[5]&64)p+=ver===4?ss(p):be(p)+4;
    while(p+10<=end){
      const id=String.fromCharCode(u[p],u[p+1],u[p+2],u[p+3]);
      if(!/^[A-Z0-9]{4}$/.test(id))break;
      const sz=ver===4?ss(p+4):be(p+4);
      if(sz<=0||p+10+sz>u.length)break;
      if(id==='USLT'){
        const f=u.subarray(p+10,p+10+sz),enc=f[0];let i=4;
        if(enc===1||enc===2){while(i+1<f.length&&!(f[i]===0&&f[i+1]===0))i+=2;i+=2}
        else{while(i<f.length&&f[i]!==0)i++;i++}
        const txt=dec(f.subarray(i),enc).trim();
        if(txt)return txt;
      }
      p+=10+sz;
    }
  }catch(e){}
  return '';
}
function dec(a,enc){
  try{
    if(enc===1||enc===2){let le=true,i=0;
      if(a[0]===0xFE&&a[1]===0xFF){le=false;i=2}else if(a[0]===0xFF&&a[1]===0xFE)i=2;else if(enc===2)le=false;
      return new TextDecoder(le?'utf-16le':'utf-16be').decode(a.subarray(i)).replace(/\0+$/,'')}
    if(enc===3)return new TextDecoder('utf-8').decode(a).replace(/\0+$/,'');
    try{return new TextDecoder('utf-8',{fatal:true}).decode(a).replace(/\0+$/,'')}catch(e){}
    try{return new TextDecoder('euc-kr').decode(a).replace(/\0+$/,'')}catch(e){}
    return new TextDecoder('latin1').decode(a).replace(/\0+$/,'');
  }catch(e){return ''}
}

/* ---------- 화면 요소 ---------- */
const info=sv.querySelector('.m-info'),vol=sv.querySelector('.m-vol'),lpw=sv.querySelector('.m-lpw');
const btn=document.createElement('button');
btn.type='button';btn.className='mp-lyb';btn.hidden=true;
btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','mpLyp');
btn.innerHTML='가사 <i aria-hidden="true"></i>';
info&&info.appendChild(btn);
const pan=document.createElement('section');
pan.className='mp-lyp';pan.id='mpLyp';pan.hidden=true;pan.setAttribute('aria-label','가사');
pan.innerHTML='<div class="mp-lyh"><b>가사</b><button type="button" class="mp-lyx">닫기 ✕</button></div><div class="mp-lyb2"></div>';
vol&&vol.after(pan);
const body=pan.querySelector('.mp-lyb2');

let open=false,want=false,curId=null,token=0;const cache={};
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function fill(txt){
  const out=[];let gap=false;
  txt.replace(/\r\n?/g,'\n').split('\n').forEach(l=>{
    const s=l.trim();
    if(!s){gap=true;return}
    const m=s.match(/^\[([^\]]{1,40})\]$/);
    if(m){if(/^end$/i.test(m[1].trim()))return;out.push('<p class="mp-sec">'+esc(m[1].trim())+'</p>');gap=false;return}
    if(gap&&out.length)out.push('<div class="mp-gap"></div>');gap=false;
    out.push('<p>'+esc(s)+'</p>');
  });
  body.innerHTML=out.join('');
}
function setOpen(v,user){
  if(user)want=!!v;
  open=!!v&&!btn.hidden;
  pan.hidden=!open;btn.setAttribute('aria-expanded',open?'true':'false');
}
btn.addEventListener('click',e=>{e.stopPropagation();setOpen(!open,true);if(open)body.scrollTop=0});
pan.querySelector('.mp-lyx').addEventListener('click',e=>{e.stopPropagation();setOpen(false,true)});

async function loadFor(t){
  const my=++token;
  if(!t){btn.hidden=true;setOpen(false);return}
  let txt=cache[t.id];
  if(txt===undefined){
    txt='';
    try{const r=typeof idbGet==='function'?await idbGet('mu_'+t.id):null;if(r&&r.buf)txt=readLyrics(r.buf)}catch(e){}
    cache[t.id]=txt;
  }
  if(my!==token)return;
  if(!txt){btn.hidden=true;setOpen(false);body.innerHTML='';return}
  fill(txt);btn.hidden=false;body.scrollTop=0;setOpen(want);
}

/* ---------- "목록 · N번째 곡" ---------- */
function listName(v){
  if(v==='fav')return '즐겨찾기';
  if(v&&v!=='all'){const pl=(R.pls||[]).find(x=>x.id===v);if(pl)return pl.name}
  return '전체 듣기';
}
function subText(){
  try{
    if(typeof tIdx==='undefined'||tIdx<0)return null;
    const v=typeof tQV!=='undefined'?tQV:'all';
    const L=typeof vwList==='function'?vwList(v):[];
    const n=L.indexOf(tIdx);if(n<0)return null;
    return listName(v)+' · '+(n+1)+'번째 곡';
  }catch(e){return null}
}

/* ---------- 표지 없으면 크림 라벨 ---------- */
const art=$('lpart');
function cover(){try{lpw&&lpw.classList.toggle('mp-nocv',!art||!art.getAttribute('src')||(typeof DEFART!=='undefined'&&(art.src===DEFART||art.getAttribute('src')===DEFART||art.src===new URL(DEFART,location.href).href)))}catch(e){}}
if(art)new MutationObserver(cover).observe(art,{attributes:true,attributeFilter:['src']});

/* ---------- 기존 tSet 뒤에 덧붙이기 ---------- */
function after(){
  if(!hasR())return;
  const t=typeof tIdx!=='undefined'?R.tracks[tIdx]:null;
  const s=t&&subText();if(s)$('tsub').textContent=s;
  const id=t?t.id:null;
  if(id!==curId){curId=id;loadFor(t)}
  cover();
}
if(typeof tSet==='function'){
  const orig=tSet;
  tSet=function(){const r=orig.apply(this,arguments);try{after()}catch(e){}return r};
}
after();

/* ---------- 이어 듣기: 다음 곡을 미리 준비해 두었다가 곡이 끝나는 순간 바로 틀어요 ----------
   (곡이 끝난 뒤에 파일을 읽기 시작하면, 화면이 꺼져 있거나 앱이 뒤에 있을 때 폰이 재생을 막을 수 있어요) */
const say=m=>{try{toast(m)}catch(e){}};
let pre=null,preBusy=false,stats={fast:0,slow:0,early:0};
/* 폴더 안에서도 지금 나오는 곡에 표시가 맞게 */
function mark(){try{document.querySelectorAll('#tlist .trk').forEach(e=>{const d=e.querySelector('[data-i]');if(d)e.classList.toggle('on',+d.dataset.i===tIdx)})}catch(e){}}
function clearPre(){if(pre){try{if(pre.url!==tUrl)URL.revokeObjectURL(pre.url)}catch(e){}pre=null}}
function preOK(){
  if(!pre||pre.from!==tIdx)return false;
  const t=R.tracks[pre.k];if(!t||t.id!==pre.id)return false;
  const L=vwList(tQV);return !L.length||L.includes(pre.k);
}
async function prep(){
  try{
    if(preBusy||!hasR()||tIdx<0||tRep==='one')return;
    if(preOK())return;
    clearPre();
    const k=nextIdx(1,true);if(k<0||k===tIdx)return;
    const t=R.tracks[k],from=tIdx;if(!t)return;
    preBusy=true;
    const r=await idbGet('mu_'+t.id);
    preBusy=false;
    if(!r||!r.buf||tIdx!==from)return;
    pre={k,id:t.id,from,url:URL.createObjectURL(new Blob([r.buf],{type:r.type||'audio/mpeg'}))};
  }catch(e){preBusy=false}
}
if(typeof tAu!=='undefined'&&typeof nextIdx==='function'){
  tAu.addEventListener('playing',()=>{setTimeout(prep,400);setTimeout(mark,60)});
  tAu.addEventListener('timeupdate',()=>{const d=tAu.duration||0;if(d&&d-tAu.currentTime<25&&!preOK())prep()});
  const oldEnd=tAu.onended;
  let endT=0,blocked=null,busy=false;
  /* ---------- 차 블루투스(2026-12-18): 곡이 바뀌는 순간에도 이 앱이 「재생 중」으로 남게 ----------
     곡을 바꾸려고 src를 갈아 끼우면 그 짧은 순간 브라우저가 소리(오디오 포커스·MediaSession)를 놓아요.
     그때 차가 다른 음악 앱(예: 파일 앱의 예전 곡)에 「재생」을 보내 버려서, 바꾸는 동안 소리 없는 다리(bridge)를 같이 틀어 붙잡아 둬요.
     · 재생 상태(playbackState)는 사람이 멈출 때만 'paused' — 곡 바꾸는 중에도 'playing'
     · 다음 곡은 곡이 시작되자마자 미리 꺼내 두고(prep), 버튼·차의 「다음 곡」도 멈추지 않고 바로 갈아 끼워요
     · 전체 반복은 지금 듣는 목록(tQV) 안에서만 돌아요 */
  const brg=(()=>{try{const sr=8000,n=sr*6,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,x)=>{for(let i=0;i<x.length;i++)v.setUint8(o+i,x.charCodeAt(i))};
    w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
    const a=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));a.loop=true;a.preload='auto';return a}catch(e){return null}})();
  let brgT=0;
  function bridgeOn(){if(!brg)return;clearTimeout(brgT);brgT=setTimeout(bridgeOff,15000);try{if(brg.paused){const p=brg.play();if(p&&p.catch)p.catch(()=>{})}}catch(e){}stats.bridge=(stats.bridge||0)+1}
  function bridgeOff(){clearTimeout(brgT);brgT=0;try{if(brg&&!brg.paused)brg.pause()}catch(e){}}
  function msState(x){try{if('mediaSession' in navigator)navigator.mediaSession.playbackState=x}catch(e){}}
  tAu.addEventListener('playing',()=>{msState('playing');setTimeout(bridgeOff,600)});
  tAu.addEventListener('pause',()=>{if(!tPlaying){msState('paused');bridgeOff()}});
  /* 다음 곡으로 바꾸고 바로 틀기 (src를 바꾼 직후 같은 흐름에서 play) */
  function start(k,url,why){
    const t=R.tracks[k],old=tUrl;
    if(tPlaying)bridgeOn();msState('playing');
    if(t)try{msMeta(t,(typeof art!=='undefined'&&art&&art.src)||'')}catch(e){}
    tIdx=k;tKind='file';tPlaying=true;tUrl=url;
    tAu.loop=false;tAu.src=url;tAu.muted=tMuted;tAu.volume=tVol;
    const pr=tAu.play();
    if(pr&&pr.catch)pr.catch(err=>{
      tPlaying=false;bridgeOff();msState('paused');blocked={k,why,name:(err&&err.name)||'오류',at:Date.now()};stats.blocked=(stats.blocked||0)+1;
      try{mUI()}catch(e){}
      if(!document.hidden)say('다음 곡을 틀지 못했어요. ▶를 눌러 주세요');
    });
    if(old&&old!==url)setTimeout(()=>{try{URL.revokeObjectURL(old)}catch(e){}},3000);
    (async()=>{try{const art=await tArt();mUI();msMeta(t,art)}catch(e){try{mUI()}catch(x){}}mark()})();
  }
  function goPre(why){const p=pre;pre=null;stats[why]=(stats[why]||0)+1;start(p.k,p.url,why)}
  /* 미리 준비가 안 됐을 때: 파일만 빨리 꺼내서 바로 틀고, 그림은 나중에 */
  async function slowNext(){
    if(busy)return;busy=true;
    if(tPlaying)bridgeOn();
    try{
      const k=nextIdx(1,true);
      if(k<0){busy=false;bridgeOff();return oldEnd&&oldEnd.call(tAu)}
      const t=R.tracks[k];const r=t?await idbGet('mu_'+t.id):null;
      if(!r||!r.buf){busy=false;bridgeOff();return oldEnd&&oldEnd.call(tAu)}
      stats.slow++;start(k,URL.createObjectURL(new Blob([r.buf],{type:r.type||'audio/mpeg'})),'slow');
    }catch(e){try{oldEnd&&oldEnd.call(tAu)}catch(x){}}
    busy=false;
  }
  /* 곡이 끝나기 0.2초 전에 미리 다음 곡으로 넘겨요.
     곡이 '끝난' 상태가 되면 화면이 꺼져 있을 때 폰이 새 재생을 막는 경우가 있어서, 재생이 이어지는 중에 바꿔요 */
  function arm(){
    clearTimeout(endT);endT=0;
    if(!tPlaying||tAu.paused||tRep==='one')return;
    const d=tAu.duration;if(!d||!isFinite(d))return;
    const left=(d-tAu.currentTime)/(tAu.playbackRate||1);
    if(left<.25)return;
    endT=setTimeout(fire,Math.max(0,(left-.2)*1000));
  }
  function fire(){
    endT=0;
    if(!tPlaying||tAu.paused||tRep==='one')return;
    const d=tAu.duration,left=d-tAu.currentTime;
    if(left>.7){arm();return}
    if(preOK())goPre('early');
  }
  ['playing','seeked','ratechange','loadedmetadata'].forEach(ev=>tAu.addEventListener(ev,arm));
  tAu.addEventListener('pause',()=>{clearTimeout(endT);endT=0});
  let lastArm=0;tAu.addEventListener('timeupdate',()=>{const n=Date.now();if(n-lastArm>4000){lastArm=n;arm()}});
  tAu.onended=function(){
    clearTimeout(endT);endT=0;
    if(tRep==='one')return oldEnd&&oldEnd.apply(this,arguments);
    if(preOK()){goPre('fast');return}
    clearPre();slowNext();
  };
  /* 화면이 꺼진 동안 폰이 다음 곡을 막았으면, 다시 켰을 때 그 곡부터 이어서 틀어요 */
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden||!blocked)return;
    const b=blocked;blocked=null;
    if(tIdx!==b.k||tPlaying||Date.now()-b.at>30*60000)return;
    tPlaying=true;const pr=tAu.play();
    if(pr&&pr.catch)pr.catch(()=>{tPlaying=false;try{mUI()}catch(e){}say('다음 곡을 틀지 못했어요. ▶를 눌러 주세요')});
    try{mUI()}catch(e){}
    say('화면이 꺼진 동안 멈췄던 곡을 이어서 틀어요');
  });
  tAu.addEventListener('play',()=>{blocked=null});
  /* 듣는 중에 다른 곡으로 갈 때(다음·이전 버튼, 차·이어폰의 다음 곡, 목록에서 고르기):
     지금 곡을 먼저 멈추지 않고, 새 파일을 다 꺼낸 다음 그 자리에서 바로 갈아 끼워요 */
  if(typeof tPlay==='function'){const oPlay=tPlay;
    tPlay=async function(i,v){
      if(!(tPlaying&&tKind==='file'&&tIdx>=0&&!tAu.paused))return oPlay.apply(this,arguments);
      const t=R.tracks[i];if(!t)return;if(v)tQV=v;
      if(typeof musicOn!=='undefined'&&musicOn){try{musicStop()}catch(e){}}
      let url='';
      if(pre&&pre.k===i&&preOK()){url=pre.url;pre=null;stats.swapPre=(stats.swapPre||0)+1}
      else{clearPre();bridgeOn();try{const r=await idbGet('mu_'+t.id);if(r&&r.buf)url=URL.createObjectURL(new Blob([r.buf],{type:r.type||'audio/mpeg'}))}catch(e){}
        if(!url){bridgeOff();return oPlay.apply(this,arguments)}}
      start(i,url,'swap');tAu.loop=(tRep==='one');
    };}
  /* 잠금 화면·이어폰·차 버튼(AVRCP): 이 앱 목록 안에서만 움직여요 */
  try{if('mediaSession' in navigator){const ms=navigator.mediaSession;
    ms.setActionHandler('play',()=>{if(!tPlaying)tToggle();else msState('playing')});
    ms.setActionHandler('pause',()=>{if(tPlaying)tToggle()});
    ms.setActionHandler('nexttrack',()=>tNext(1));
    ms.setActionHandler('previoustrack',()=>tPrev());
    try{ms.setActionHandler('stop',()=>{if(tPlaying)tToggle()})}catch(e){}
  }}catch(e){}
}
/* ---------- 폴더(목록)를 누르면 그 폴더 전체를 반복해서 들어요 ---------- */
if(typeof fPlay==='function'){
  const of=fPlay;
  fPlay=function(v){
    try{const L=vwList(v),toggle=tIdx>=0&&tQV===v&&L.includes(tIdx);
      if(!toggle&&L.length&&tRep==='one'){tRep='all';tAu.loop=false;try{localStorage.setItem('geulmoum.rep',tRep)}catch(e){}say('한 곡 반복을 풀고 '+listName(v)+' 전체를 반복해요')}
    }catch(e){}
    clearPre();
    return of.apply(this,arguments);
  };
}
/* 반복·셔플을 바꾸면 지금 상태를 글로 알려줘요 */
const rb=$('trep'),sb=$('tshuf');
if(rb)rb.addEventListener('click',()=>{clearPre();say(tRep==='all'?'전체 반복: 목록을 끝까지 듣고 처음부터 다시':tRep==='one'?'한 곡 반복: 지금 곡만 계속':'반복 안 함: 목록 끝에서 멈춰요');setTimeout(prep,300)});
if(sb)sb.addEventListener('click',()=>{clearPre();say(tShuf?'셔플 켬: 순서를 섞어 들어요':'셔플 끔: 순서대로 들어요');setTimeout(prep,300)});
window.CTWMusic={readLyrics,_stats:()=>({...stats,pre:pre?pre.k:null})};
if(typeof window.CTWMusic==='object')window.CTWMusic._ready=()=>preOK();
})();

/* 음악 화면 왼쪽 위 "‹ 방" (일기장과 같은 모양). 화면 맨 위에만 있고, 아래로 내리면 같이 올라가요. */
(function(){
  const v=document.getElementById('svM');if(!v||v.querySelector('.mp-home'))return;
  const b=document.createElement('button');b.type='button';b.className='mp-home';b.setAttribute('aria-label','방으로 돌아가기');
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg><span>방</span>';
  b.addEventListener('click',e=>{e.stopPropagation();const s=document.getElementById('sback');if(s)s.click();else if(typeof closeSub==='function')closeSub()});
  v.insertBefore(b,v.firstChild);
})();
