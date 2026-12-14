/* 오류 기록: 앱에서 오류가 나면 폰 안에 조용히 적어 둬요 (최근 40개).
   ⋯ 메뉴 「오류 기록」에서 보고 [복사하기]로 보내 줄 수 있어요.
   - 저장 키 'ctw.errlog' (백업 파일에는 안 들어가요). 쓴 글 내용은 담지 않고, 오류 문구·위치·화면 이름만 적어요.
   - 이 파일은 <head>에서 가장 먼저 읽혀서, 다른 코드보다 먼저 오류를 받을 준비를 해요. */
(function(){
'use strict';
const KEY='ctw.errlog',MAX=40;
const load=()=>{try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}};
const keep=a=>{try{localStorage.setItem(KEY,JSON.stringify(a.slice(-MAX)))}catch(e){}};
const where=()=>{try{const s=document.getElementById('sub');const cs=(typeof curSub!=='undefined'&&s&&!s.hidden)?curSub:'';return (window.R&&R.look||'')+(cs?'/'+cs:'')}catch(e){return ''}};
const cut=(s,n)=>String(s==null?'':s).replace(/\s+/g,' ').slice(0,n);
function add(kind,msg,src){
  msg=cut(msg,300);if(!msg)return;
  /* 확장 프로그램이나 개발 중 메시지는 빼요 */
  if(/^Script error\.?$/.test(msg)||/extension:\/\//.test(src||''))return;
  const a=load(),last=a[a.length-1],now=Date.now();
  if(last&&last.m===msg&&last.s===src&&now-last.t<600000){last.n=(last.n||1)+1;last.t=now;keep(a);return}
  a.push({t:now,k:kind,m:msg,s:cut(src,160),w:where()});keep(a)}
window.addEventListener('error',e=>{const el=e.target;
  if(el&&el!==window&&el.tagName){/* 그림·스크립트·스타일 파일을 못 불러온 경우 */const sv=v=>v&&typeof v==='object'&&'baseVal' in v?v.baseVal:v;/* SVG 그림은 주소가 글자가 아니라 SVGAnimatedString이라 baseVal로 읽어요 */const u=String(sv(el.currentSrc)||sv(el.src)||sv(el.href)||el.getAttribute('href')||el.getAttribute('xlink:href')||'');if(!u||/^data:/.test(u))return;
    if(/^blob:/.test(u))return;/* 내가 고른 파일(영상 등)은 그 기능이 자세히 적어요 */
    if(/fonts\.(googleapis|gstatic)\.com|open-meteo/.test(u)&&!navigator.onLine)return;add('file',el.tagName.toLowerCase()+' 못 불러옴',String(u).replace(location.origin,''));return}
  add('error',e.message||(e.error&&e.error.message),(String(e.filename||'').replace(location.origin,''))+':'+(e.lineno||0)+':'+(e.colno||0))},true);
window.addEventListener('unhandledrejection',e=>{const r=e.reason;add('promise',r&&(r.message||r.name)||String(r),r&&r.stack?cut(String(r.stack).split('\n')[1]||'',160).trim().replace(location.origin,''):'')});
window.addEventListener('ctw:save',e=>{if(e.detail&&e.detail.ok===false)add('save','저장 실패 (저장 공간을 확인해 주세요)','')});

const T=(s,v)=>(window.T?window.T(s,v):s);
const fmt=t=>{const d=new Date(t),p=n=>String(n).padStart(2,'0');return (d.getMonth()+1)+'/'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())};
function report(){const a=load();const lines=['[세상수집가 오류 기록]',
  '날짜 '+new Date().toLocaleString(),'화면 '+innerWidth+'×'+innerHeight+' · '+((window.CTWI18N&&CTWI18N.lang)||'ko')+' · '+(window.R&&R.look||''),navigator.userAgent,''];
  a.slice().reverse().forEach(x=>lines.push(fmt(x.t)+(x.n>1?' ×'+x.n:'')+' ['+x.k+'] '+x.m+(x.s?' @ '+x.s:'')+(x.w?' ('+x.w+')':'')));
  if(!a.length)lines.push('(오류 없음)');return lines.join('\n')}
const CSS=".ctw-errlog{position:fixed;inset:0;z-index:100002;background:rgba(60,45,45,.35);display:flex;align-items:center;justify-content:center;padding:16px;font-family:'Gamja Flower',sans-serif}.ctw-errlog .el-in{width:100%;max-width:360px;max-height:100%;overflow-y:auto;box-sizing:border-box;background:#fffaf3;border:2px solid #5a4444;border-radius:20px;padding:16px;color:#4a3b36}.ctw-errlog h3{margin:0 0 6px;text-align:center;font-weight:400;font-size:22px}.ctw-errlog p{margin:0 0 10px;font-size:15px;line-height:1.45;color:#7a6a64;text-align:center}.ctw-errlog ol{margin:0 0 12px;padding:8px 10px 8px 26px;max-height:46vh;overflow-y:auto;background:#fff;border:1.5px solid #ead8d0;border-radius:12px;font:12px/1.45 ui-monospace,Menlo,monospace;color:#5a4a44;word-break:break-all}.ctw-errlog li{margin:3px 0}.ctw-errlog .el-bt{display:flex;gap:8px}.ctw-errlog .el-bt button{flex:1;min-height:44px;border-radius:22px;border:1.5px solid #4a3b36;background:#fff;color:#4a3b36;font:400 17px 'Gamja Flower',sans-serif}.ctw-errlog .el-bt .ok{background:#4a3b36;color:#fff}";
function show(){const old=document.querySelector('.ctw-errlog');if(old)old.remove();if(!document.getElementById('ctwErrCss')){const st=document.createElement('style');st.id='ctwErrCss';st.textContent=CSS;document.head.appendChild(st)}const a=load();
  const o=document.createElement('div');o.className='ctw-errlog';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.innerHTML='<div class="el-in"><h3>'+T('오류 기록')+'</h3><p>'+T(a.length?'앱에서 난 오류예요. 문제를 알릴 때 [복사하기]로 보내 주세요. 쓴 글 내용은 들어 있지 않아요.':'오류 기록이 없어요. 잘 돌아가고 있어요 👍')+'</p>'
    +(a.length?'<ol data-noi18n></ol>':'')+'<div class="el-bt">'+(a.length?'<button type="button" data-a="clr">'+T('지우기')+'</button><button type="button" data-a="cp">'+T('복사하기')+'</button>':'')+'<button type="button" data-a="x" class="ok">'+T('닫기')+'</button></div></div>';
  const ol=o.querySelector('ol');if(ol)a.slice().reverse().forEach(x=>{const li=document.createElement('li');li.textContent=fmt(x.t)+(x.n>1?' ×'+x.n:'')+' · '+x.m+(x.w?' ('+x.w+')':'');ol.appendChild(li)});
  document.body.appendChild(o);
  o.addEventListener('click',async e=>{e.stopPropagation();if(e.target===o){o.remove();return}const b=e.target.closest('button[data-a]');if(!b)return;const k=b.dataset.a;
    if(k==='x'){o.remove();return}
    if(k==='clr'){keep([]);o.remove();try{toast(T('오류 기록을 지웠어요'))}catch(x){}return}
    if(k==='cp'){const txt=report();let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(x){}
      if(!ok){const ta=document.createElement('textarea');ta.value=txt;ta.style.cssText='position:fixed;opacity:0;top:0;left:0';document.body.appendChild(ta);ta.select();try{ok=document.execCommand('copy')}catch(x){}ta.remove()}
      try{toast(T(ok?'복사했어요. 메시지에 붙여 넣어 보내 주세요':'복사하지 못했어요'))}catch(x){}}})}
window.CTWErr={add,list:load,report,show,clear:()=>keep([])};
})();
