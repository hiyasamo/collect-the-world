/* 의견 보내기 (⋯ 메뉴, 2026-12-15 지희)
   - 불편한 점·아이디어·바라는 것을 적고 「보내기」를 누르면, 지희의 구글 설문지(시트)에 한 줄로 쌓여요.
   - 같이 가는 것: 적은 의견, 아직 안 보낸 오류 기록(errlog.js, 쓴 글 내용 없음), 폰 기종·화면 크기·언어·스킨.
     일기·메모 같은 기록은 보내지 않아요.
   - 인터넷이 안 되면 「복사하기」로 메시지에 붙여 보낼 수 있어요.
   - 보낸 오류는 'ctw.errlog.sent'(보낸 시각)로 표시해서 다음엔 그 뒤 오류만 보내요. 오류 기록 자체는 지우지 않아요.
   - 설문지 주소는 비밀이 아니에요(누구나 여는 설문지 링크와 같아요). */
(function(){
'use strict';
const FORM='https://docs.google.com/forms/d/e/1FAIpQLSc4VkLfBvXs2voQkcTvL_y6cr_3jzU3qD38_s91aB3CkBR8xQ/formResponse';
const F={msg:'entry.1491054132',err:'entry.642049037',dev:'entry.2046690685'};
const SK='ctw.errlog.sent';
const T=(s,v)=>(window.T?window.T(s,v):s);
const sentAt=()=>{try{return +localStorage.getItem(SK)||0}catch(e){return 0}};
const fresh=()=>{try{return (window.CTWErr?CTWErr.list():[]).filter(x=>x.t>sentAt())}catch(e){return []}};
const fmt=t=>{const d=new Date(t),p=n=>String(n).padStart(2,'0');return (d.getMonth()+1)+'/'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())};
const errText=a=>a.slice().reverse().map(x=>fmt(x.t)+(x.n>1?' ×'+x.n:'')+' ['+x.k+'] '+x.m+(x.s?' @ '+x.s:'')+(x.w?' ('+x.w+')':'')).join('\n');
function dev(){let lk='';try{lk=R.look||''}catch(e){}
  const st=matchMedia('(display-mode: standalone)').matches||navigator.standalone?'설치됨':'브라우저';
  return [innerWidth+'×'+innerHeight+' @'+(devicePixelRatio||1),((window.CTWI18N&&CTWI18N.lang)||'ko'),lk,st,navigator.userAgent].join(' · ').slice(0,900)}
const CSS="#ctwFb{position:fixed;inset:0;z-index:100002;background:rgba(60,45,45,.35);display:flex;align-items:center;justify-content:center;padding:16px;font-family:'Gamja Flower',sans-serif}"
 +"#ctwFb .in{position:relative;width:100%;max-width:360px;max-height:100%;overflow-y:auto;box-sizing:border-box;background:#fffaf3;border:2px solid #5a4444;border-radius:20px;padding:18px 16px 16px;color:#4a3b36}"
 +"#ctwFb h3{margin:0 0 4px;text-align:center;font-weight:400;font-size:26px}"
 +"#ctwFb .ld{margin:0 0 12px;text-align:center;font-size:18px;line-height:1.45;color:#4a3b36}"
 +"#ctwFb textarea{display:block;width:100%;min-height:128px;box-sizing:border-box;resize:vertical;border:2px dashed #d8b9a8;border-radius:14px;background:#fffdf9;padding:12px;font:400 19px 'Gamja Flower',sans-serif;color:#4a3b36;line-height:1.45}"
 +"#ctwFb textarea:focus{outline:none;border-style:solid;border-color:#c09a86}#ctwFb textarea::placeholder{color:#c9bcb2;opacity:1}"
 +"#ctwFb .nt{margin:8px 2px 14px;font-size:15px;line-height:1.45;color:#8a766d}#ctwFb .nt button{border:0;background:none;padding:0;color:#566f84;text-decoration:underline;font:inherit;cursor:pointer}"
 +"#ctwFb .bt{display:flex;gap:8px}#ctwFb .bt button{flex:1;min-height:48px;border-radius:14px;font:400 20px 'Gamja Flower',sans-serif;cursor:pointer;border:1.5px solid #d9c9bd;background:#fff;color:#4a3b36}"
 +"#ctwFb .bt .go{flex:1.6;border:0;background:#566f84;color:#fff}#ctwFb .bt .go:disabled{opacity:.45}"
 +"#ctwFb .x{position:absolute;top:10px;right:12px;width:32px;height:32px;border-radius:50%;border:1.8px solid #e6c4c4;background:#fff;color:#b58f8f;font-size:16px;line-height:1;padding:0;display:flex;align-items:center;justify-content:center}";
function show(){const old=document.getElementById('ctwFb');if(old)old.remove();
  if(!document.getElementById('ctwFbCss')){const s=document.createElement('style');s.id='ctwFbCss';s.textContent=CSS;document.head.appendChild(s)}
  const errs=fresh();
  const o=document.createElement('div');o.id='ctwFb';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',T('의견 보내기'));
  o.innerHTML='<div class="in"><button type="button" class="x" data-a="x" aria-label="'+T('닫기')+'">✕</button><h3>'+T('의견 보내기')+'</h3>'
   +'<p class="ld">'+T('불편한 점, 아이디어, 바랐으면 하는 것')+'<br>'+T('뭐든 좋아요!')+'</p>'
   +'<textarea maxlength="2000" placeholder="'+T('여기에 적어 주세요')+'"></textarea>'
   +'<p class="nt">'+(errs.length?T('앱 오류 기록 {n}개와 폰 기종도 같이 가요.',{n:errs.length})+' <button type="button" data-a="log">'+T('오류 기록 보기')+'</button>':T('폰 기종도 같이 가요.'))+'<br>'+T('일기·메모 같은 내 기록은 보내지 않아요.')+'</p>'
   +'<div class="bt"><button type="button" data-a="cp">'+T('복사하기')+'</button><button type="button" class="go" data-a="go">'+T('보내기')+'</button></div></div>';
  document.body.appendChild(o);
  const ta=o.querySelector('textarea'),go=o.querySelector('.go');
  const upd=()=>{go.disabled=!ta.value.trim()&&!errs.length};upd();
  ['input','keydown','keyup'].forEach(t=>ta.addEventListener(t,e=>{e.stopPropagation();if(t==='input')upd()}));
  o.addEventListener('click',async e=>{e.stopPropagation();if(e.target===o){o.remove();return}const b=e.target.closest('button[data-a]');if(!b)return;const k=b.dataset.a;
    if(k==='x'){o.remove();return}
    if(k==='log'){if(window.CTWErr)CTWErr.show();return}
    const msg=ta.value.trim(),err=errText(errs),dv=dev();
    if(k==='cp'){const txt='[세상수집가 의견]\n'+(msg||'(의견 없음)')+'\n\n[기기] '+dv+(err?'\n\n[오류]\n'+err:'');let ok=false;
      try{await navigator.clipboard.writeText(txt);ok=true}catch(x){}
      if(!ok){const t2=document.createElement('textarea');t2.value=txt;t2.style.cssText='position:fixed;opacity:0;top:0;left:0';document.body.appendChild(t2);t2.select();try{ok=document.execCommand('copy')}catch(x){}t2.remove()}
      try{toast(T(ok?'복사했어요. 메시지에 붙여 넣어 보내 주세요':'복사하지 못했어요'))}catch(x){}return}
    if(k==='go'){if(go.disabled)return;if(!navigator.onLine){try{toast(T('인터넷이 연결되지 않았어요. 「복사하기」로 보내 주세요'))}catch(x){}return}
      go.disabled=true;go.textContent=T('보내는 중…');
      const body=new URLSearchParams();body.set(F.msg,msg);body.set(F.err,err.slice(0,30000));body.set(F.dev,dv);
      try{await fetch(FORM,{method:'POST',mode:'no-cors',body});
        if(errs.length)try{localStorage.setItem(SK,String(Math.max.apply(null,errs.map(x=>x.t))))}catch(x){}
        o.remove();try{toast(T('보냈어요. 고마워요!'))}catch(x){}}
      catch(x){go.disabled=false;go.textContent=T('보내기');try{toast(T('보내지 못했어요. 「복사하기」로 보내 주세요'))}catch(y){}}}});}
window.CTWFeedback={show};
})();
