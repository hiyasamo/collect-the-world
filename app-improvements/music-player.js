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
function cover(){try{lpw&&lpw.classList.toggle('mp-nocv',!art||!art.getAttribute('src')||(typeof DEFART!=='undefined'&&art.src===DEFART))}catch(e){}}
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
window.CTWMusic={readLyrics};
})();
