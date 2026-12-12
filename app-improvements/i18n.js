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
try{const q=new URLSearchParams(location.search).get('lang');if(q&&LANGS[q])localStorage.setItem(KEY,q);const s=localStorage.getItem(KEY);if(s&&LANGS[s])lang=s}catch(e){}
window.CTWDICT=window.CTWDICT||{};
const D=()=>window.CTWDICT[lang]||{};
function fill(s,v){return v?String(s).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):s}
function T(ko,v){if(lang==='ko')return fill(ko,v);const t=D()[ko];return fill(t!=null&&t!==''?t:ko,v)}
/* 날짜·숫자: 나라별 모양으로 */
const LOC={ko:'ko-KR',en:'en-US',ja:'ja-JP'};
function date(d,opt){try{return new Intl.DateTimeFormat(LOC[lang],opt||{month:'long',day:'numeric',weekday:'short'}).format(d instanceof Date?d:new Date(d))}catch(e){return String(d)}}
function num(n,opt){try{return new Intl.NumberFormat(LOC[lang],opt).format(n)}catch(e){return String(n)}}
function set(l){if(!LANGS[l])return;try{localStorage.setItem(KEY,l)}catch(e){}location.reload()}
window.T=T;
window.CTWI18N={get lang(){return lang},langs:LANGS,t:T,date,num,set,translate:()=>scan(document.body)};
if(lang==='ko')return;
/* --- 여기부터는 한국어가 아닐 때만 --- */
try{document.documentElement.lang=lang}catch(e){}
/* 나라별 줄바꿈·좁은 칸: 한국어용 '단어 안 끊기'(keep-all)는 띄어쓰기가 없는 일본어를 넘치게 해요 */
document.write('<style id="ctwI18nCss">'
 +'html[lang=ja] body *{word-break:normal!important;line-break:strict}'
 +'html:not([lang=ko]) #fuS .tb button{white-space:nowrap;padding-left:3px!important;padding-right:3px!important}'
 +'</style>');
/* 사전 읽기: 화면이 그려지기 전에 */
document.write('<script src="i18n/'+lang+'.js?v=2"><\/script>');
/* 일본어: 손글씨 글꼴(요모기)을 감자꽃 이름으로 덧붙여, 가나·한자도 손글씨로 보이게 */
if(lang==='ja'){fetch('https://fonts.googleapis.com/css2?family=Yomogi&display=swap').then(r=>r.ok?r.text():'').then(css=>{if(!css)return;const st=document.createElement('style');st.id='ctwJaFont';st.textContent=css.replace(/font-family:\s*'Yomogi'/g,"font-family:'Gamja Flower'");document.head.appendChild(st)}).catch(()=>{})}
/* 화면 글자 바꿔 끼우기 */
const SKIP='textarea,input,script,style,[contenteditable=""],[contenteditable="true"],[data-noi18n]';
const ATTR=['placeholder','aria-label','title'];
const busy=new WeakSet();
function trText(n){const raw=n.nodeValue;if(!raw)return;const k=raw.trim();if(!k||!/[가-힣]/.test(k))return;const t=D()[k];if(t==null||t===''||t===k)return;
  const p=n.parentElement;if(p&&p.closest(SKIP))return;busy.add(n);n.nodeValue=raw.replace(k,t)}
function trAttr(el){if(el.closest&&el.closest('[data-noi18n]'))return;for(const a of ATTR){const v=el.getAttribute&&el.getAttribute(a);if(v&&/[가-힣]/.test(v)){const t=D()[v.trim()];if(t)el.setAttribute(a,t)}}}
function scan(root){if(!root)return;if(root.nodeType===3){trText(root);return}if(root.nodeType!==1)return;if(root.matches&&root.matches('script,style'))return;
  trAttr(root);const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n;while((n=w.nextNode())){if(n.nodeType===3)trText(n);else trAttr(n)}}
function start(){scan(document.body);
  new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData'){if(busy.has(m.target)){busy.delete(m.target);continue}trText(m.target)}else if(m.type==='attributes')trAttr(m.target);else m.addedNodes.forEach(scan)}})
   .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
