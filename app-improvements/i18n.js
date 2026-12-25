/* 여러 나라 말 틀 (한국어 · English · 日本語)
   - 한국어가 기본이에요. 한국어일 때는 아무 일도 하지 않아요(앱이 지금과 똑같이 돌아가요).
   - 사전: i18n/en.js, i18n/ja.js  →  window.CTWDICT.en = {'한국어 문장':'English', ...}
   - 코드에서: T('기록 검색'), T('{n}개 꺼내기',{n:3})  — 사전에 없으면 한국어 그대로 보여줘요.
   - 화면에 박힌 글자(버튼·제목·안내 등)는 사전에 같은 문장이 있으면 알아서 바꿔 끼워요.
     바꾸면 안 되는 곳(사용자가 쓴 글)은 data-noi18n 을 붙이거나 아래 SKIP 에 넣어요.
   - 언어는 localStorage 'geulmoum.lang' 에 저장해요(백업에 함께 들어가요). 시험용: 주소 뒤에 ?lang=en
   - 이 파일은 다른 코드보다 먼저 읽혀야 해요(index.html <head> 맨 앞). */
(function(){
'use strict';
const LANGS={ko:'한국어',en:'English',ja:'日本語'},KEY='geulmoum.lang';
let lang='ko';
try{const q=new URLSearchParams(location.search).get('lang');if(q&&LANGS[q])localStorage.setItem(KEY,q);const s=localStorage.getItem(KEY);if(s&&LANGS[s])lang=s;
  /* 처음 설치한 사람(기록이 하나도 없음)은 폰 언어로 시작: 한국어·일본어 폰은 그 말, 나머지는 영어 */
  else if(!localStorage.getItem('geulmoum.room.v1')&&!localStorage.getItem('geulmoum.v1')){const nl=String((navigator.languages&&navigator.languages[0])||navigator.language||'ko').toLowerCase();lang=nl.startsWith('ko')?'ko':nl.startsWith('ja')?'ja':'en';localStorage.setItem(KEY,lang)}}catch(e){}
window.CTWDICT=window.CTWDICT||{};
const D=()=>window.CTWDICT[lang]||{};
function fill(s,v){return v?String(s).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):s}
function T(ko,v){if(lang==='ko')return fill(ko,v);const t=D()[ko];if(t!=null&&t!=='')return fill(t,v);try{const r=tr(ko);if(r)return fill(r,v)}catch(e){}return fill(ko,v)}
/* 날짜·숫자: 나라별 모양으로 */
const LOC={ko:'ko-KR',en:'en-US',ja:'ja-JP'};
function date(d,opt){try{return new Intl.DateTimeFormat(LOC[lang],opt||{month:'long',day:'numeric',weekday:'short'}).format(d instanceof Date?d:new Date(d))}catch(e){return String(d)}}
function num(n,opt){try{return new Intl.NumberFormat(LOC[lang],opt).format(n)}catch(e){return String(n)}}
function set(l){if(!LANGS[l])return;try{localStorage.setItem(KEY,l)}catch(e){}location.reload()}
window.T=T;
/* 이 폰에서 앱을 처음 연 순간인지 (방을 빈 방으로 시작할 때 써요) */
try{window.CTW_FRESH=!localStorage.getItem('geulmoum.room.v1')&&!localStorage.getItem('geulmoum.v1')}catch(e){window.CTW_FRESH=false}
window.CTWI18N={get lang(){return lang},langs:LANGS,t:T,date,num,set,translate:()=>scan(document.body)};
if(lang==='ko')return;
/* --- 여기부터는 한국어가 아닐 때만 --- */
try{document.documentElement.lang=lang}catch(e){}
/* 나라별 줄바꿈·좁은 칸: 한국어용 '단어 안 끊기'(keep-all)는 띄어쓰기가 없는 일본어를 넘치게 해요 */
document.write('<style id="ctwI18nCss">'
 +'html[lang=ja] body *{word-break:normal!important;line-break:strict}'
 +'html:not([lang=ko]) #fuS .tb button{white-space:nowrap;padding-left:3px!important;padding-right:3px!important}'
 +'html:not([lang=ko]) .dcb{white-space:nowrap;font-size:.82em!important;letter-spacing:-.02em}'
 +'html:not([lang=ko]) .mv2-hd .record-actions{width:auto!important;min-width:max-content;gap:6px}html:not([lang=ko]) .mv2-hd .mv2-pick{white-space:nowrap;width:auto!important;min-width:44px;padding:0 6px}'
 +'</style>');
/* 사전 읽기: 화면이 그려지기 전에 */
document.write('<script src="i18n/'+lang+'.js?v=111"><\/script>');
/* 일본어: 손글씨 글꼴(요모기)을 감자꽃 이름으로 덧붙여, 가나·한자도 손글씨로 보이게 */
if(lang==='ja'){fetch('https://fonts.googleapis.com/css2?family=Yomogi&display=swap').then(r=>r.ok?r.text():'').then(css=>{if(!css)return;const st=document.createElement('style');st.id='ctwJaFont';st.textContent=css.replace(/font-family:\s*'Yomogi'/g,"font-family:'Gamja Flower'");document.head.appendChild(st)}).catch(()=>{})}
/* 화면 글자 바꿔 끼우기 */
/* 사용자가 쓴 글이 보이는 곳 (사전에 같은 말이 있어도 바꾸지 않아요) */
const SKIP='textarea,input,script,style,[contenteditable=""],[contenteditable="true"],[data-noi18n],#dtx,.rte,.dsr > span,.sr small';
const ATTR=['placeholder','aria-label','title','data-placeholder','data-ph'];
const busy=new WeakSet();
/* 한국어 날짜·시간 모양 알아보기: 사전에 없을 때, 나라별 모양으로 다시 써요 */
const WK='일월화수목금토',WS={en:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],ja:['日','月','火','水','木','金','土']},WL={en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],ja:['日曜日','月曜日','火曜日','水曜日','木曜日','金曜日','土曜日']};
const wS=c=>WS[lang][WK.indexOf(c)],wL=c=>WL[lang][WK.indexOf(c)];
const F=(o,y,m,d)=>date(new Date(+y||2000,(+m||1)-1,+d||1),o);
const tm=(ap,h,mi)=>{let H=+h%12;if(ap==='오후')H+=12;return new Intl.DateTimeFormat(LOC[lang],{hour:'numeric',minute:'2-digit'}).format(new Date(2000,0,1,H,+mi))};
const PAT=[
 [/^(\d{4})년 (\d{1,2})월 (\d{1,2})일 \(([일월화수목금토])\)$/,m=>F({year:'numeric',month:'long',day:'numeric',weekday:'short'},m[1],m[2],m[3])],
 [/^(\d{4})년 (\d{1,2})월 (\d{1,2})일 ([일월화수목금토])요일$/,m=>F({year:'numeric',month:'long',day:'numeric',weekday:'long'},m[1],m[2],m[3])],
 [/^(\d{4})년 (\d{1,2})월 (\d{1,2})일$/,m=>F({year:'numeric',month:'long',day:'numeric'},m[1],m[2],m[3])],
 [/^(\d{4})년 (\d{1,2})월$/,m=>F({year:'numeric',month:'long'},m[1],m[2])],
 [/^(\d{1,2})월 (\d{1,2})일 \(([일월화수목금토])\)$/,m=>lang==='ja'?m[1]+'月'+m[2]+'日('+wS(m[3])+')':wS(m[3])+', '+F({month:'long',day:'numeric'},0,m[1],m[2])],
 [/^(\d{1,2})월 (\d{1,2})일$/,m=>F({month:'long',day:'numeric'},0,m[1],m[2])],
 [/^(\d{1,2})월$/,m=>F({month:'long'},0,m[1])],
 [/^(\d{1,2})\/(\d{1,2}) \(([일월화수목금토])\)$/,m=>lang==='ja'?m[1]+'/'+m[2]+' ('+wS(m[3])+')':wS(m[3])+' '+m[1]+'/'+m[2]],
 [/^([일월화수목금토])요일 (\d{1,2})\/(\d{1,2})$/,m=>wL(m[1])+' '+m[2]+'/'+m[3]],
 [/^(\d{4})\.(\d{1,2})\.(\d{1,2}) \(([일월화수목금토])\)$/,m=>lang==='ja'?m[1]+'.'+m[2]+'.'+m[3]+' ('+wS(m[4])+')':wS(m[4])+' '+m[1]+'.'+m[2]+'.'+m[3]],
 [/^([일월화수목금토])$/,(m,attr)=>attr?null:wS(m[1])],
 [/^([일월화수목금토])요일$/,m=>wL(m[1])],
 [/^(\d+)일차$/,m=>fill(D()['{n}일차']||'{n}일차',{n:m[1]})],
 [/^(\d+)일$/,m=>fill(D()['{n}일']||'{n}일',{n:m[1]})],
 [/^(\d+)개$/,m=>fill(D()['{n}개']||'{n}개',{n:m[1]})],
 [/^(.*?)\s*·\s*(오전|오후) (\d{1,2}):(\d{2})$/,m=>{const pre=D()[m[1].trim()]||m[1];return (pre?pre+' · ':'')+tm(m[2],m[3],m[4])}],
 [/^(오전|오후) (\d{1,2}):(\d{2})$/,m=>tm(m[1],m[2],m[3])]];
/* 날짜 + 뒷말: '2027년 1월 돌아보기' → 사전 '{date} 돌아보기' */
const LEAD=/^(\d{4}년 \d{1,2}월(?: \d{1,2}일)?(?: \([일월화수목금토]\))?|\d{1,2}월 \d{1,2}일(?: \([일월화수목금토]\))?|\d{1,2}\/\d{1,2} \([일월화수목금토]\)) (.+)$/;
function tr(k,attr){const d=D();const t=d[k];if(t!=null&&t!=='')return t;
  for(const [re,f] of PAT){const m=k.match(re);if(m){try{const r=f(m,attr);if(r&&r!==k&&!/undefined/.test(r))return r}catch(e){}}}
  const m=k.match(LEAD);if(m){const tpl=d['{date} '+m[2]];if(tpl){const dd=tr(m[1]);if(dd)return fill(tpl,{date:dd})}}
  /* 숫자가 든 문장: '올해 읽은 책 3권' → 사전 '올해 읽은 책 {n}권' (숫자가 둘이면 {n}, {n2}) */
  if(/\d/.test(k)){const v={};let i=0;const tpl=k.replace(/\d+(?:[.,]\d+)*/g,x=>{i++;const key=i===1?'n':'n'+i;v[key]=x;return '{'+key+'}'});const t2=d[tpl];if(t2)return fill(t2,v)}
  return null}
window.CTWI18N.tr=tr;
function trText(n){const raw=n.nodeValue;if(!raw)return;const k=raw.trim();if(!k||!/[가-힣]/.test(k))return;const t=tr(k);if(t==null||t===''||t===k)return;
  const p=n.parentElement;if(p&&p.closest(SKIP))return;busy.add(n);n.nodeValue=raw.replace(k,t)}
function trAttr(el){if(el.closest&&el.closest('[data-noi18n]'))return;for(const a of ATTR){const v=el.getAttribute&&el.getAttribute(a);if(v&&/[가-힣]/.test(v)){const t=tr(v.trim(),1);if(t)el.setAttribute(a,t)}}}
function scan(root){if(!root)return;if(root.nodeType===3){trText(root);return}if(root.nodeType!==1)return;if(root.matches&&root.matches('script,style'))return;
  trAttr(root);const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n;while((n=w.nextNode())){if(n.nodeType===3)trText(n);else trAttr(n)}}
function start(){scan(document.body);
  new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData'){if(busy.has(m.target)){busy.delete(m.target);continue}trText(m.target)}else if(m.type==='attributes')trAttr(m.target);else m.addedNodes.forEach(scan)}})
   .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
