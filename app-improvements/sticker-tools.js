/* Stable sticker manipulation, clear controls and per-sheet undo. */
((root,factory)=>{
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.CTWSticker=api;
 if(typeof document!=='undefined')api.mount();
})(typeof window!=='undefined'?window:null,function(){
'use strict';
const clone=value=>value===undefined?undefined:JSON.parse(JSON.stringify(value));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const clamp=(value,min,max)=>Math.max(min,Math.min(max,Number.isFinite(+value)?+value:min));
function clampPosition(item,bounds){
 const maxY=bounds.maxY??100,hx=Math.min(49,Math.max(0,bounds.halfX||0)),hy=Math.min(maxY/2-.01,Math.max(0,bounds.halfY||0));
 return {...item,x:clamp(item.x,hx,100-hx),y:clamp(item.y,hy,maxY-hy)};
}
function mount(){
 const $=id=>document.getElementById(id),history=[],limit=12;let pending=null,noticeTimer=0;
 function scope(target){
  const root=target?.closest?.('#dtw,#dww,#dkw')||['dtw','dww','dkw'].map($).find(x=>x&&!x.closest('.sw')?.hidden);
  if(!root)return null;
  if(root.id==='dtw'){const key=root.dataset.recordDate;if(!key)return null;return{type:'today',key,root}}
  if(root.id==='dww'){const key=root.dataset.weekStart;if(!key)return null;return{type:'week',key,root}}
  const key=root.querySelector('.dkc[data-date-key]')?.dataset.dateKey?.slice(0,7);return key?{type:'month',key,root}:null;
 }
 function read(s){
  if(!s||typeof R==='undefined')return[];
  if(s.type==='today')return R.dpg?.t?.[s.key]?.ob||[];
  if(s.type==='week')return R.dpg?.wo?.[s.key]||[];
  return R.dpg?.ko?.[s.key]||[];
 }
 function write(s,value){
  R.dpg=R.dpg||{};
  if(s.type==='today'){
   R.dpg.t=R.dpg.t||{};const e=R.dpg.t[s.key]||(R.dpg.t[s.key]={});
   if(value.length)e.ob=clone(value);else delete e.ob;
  }else if(s.type==='week'){
   R.dpg.wo=R.dpg.wo||{};if(value.length)R.dpg.wo[s.key]=clone(value);else delete R.dpg.wo[s.key];
  }else{
   R.dpg.ko=R.dpg.ko||{};if(value.length)R.dpg.ko[s.key]=clone(value);else delete R.dpg.ko[s.key];
  }
 }
 const id=s=>s.type+':'+s.key;
 function begin(target,label){
  const s=scope(target);if(!s)return;
  if(pending&&id(pending.scope)===id(s))return;
  commit();pending={scope:s,before:clone(read(s)),label:label||'꾸미기'};
 }
 function commit(){
  if(!pending)return false;const after=clone(read(pending.scope)),changed=!same(pending.before,after);
  if(changed){history.push(pending);if(history.length>limit)history.shift();announce(pending.label+' 변경을 저장했어요');}
  pending=null;syncButtons();return changed;
 }
 function render(s){
  if(s.type==='today'){const[y,m,d]=s.key.split('-').map(Number);window.dpDate=new Date(y,m-1,d);window.dpT?.()}
  else if(s.type==='week'){const[y,m,d]=s.key.split('-').map(Number);window.ctwWeekDate=new Date(y,m-1,d);window.dpW?.()}
  else{const[y,m]=s.key.split('-').map(Number);window.dkSet=new Date(y,m-1,1);window.dpK?.();setTimeout(()=>s.root.querySelector('[aria-label="스티커"]')?.click(),0)}
 }
 function undo(target){
  commit();const s=scope(target);if(!s)return false;
  let i=-1;for(let n=history.length-1;n>=0;n--)if(id(history[n].scope)===id(s)){i=n;break}
  if(i<0){announce('이 화면에서 되돌릴 꾸미기가 없어요');return false}
  const action=history.splice(i,1)[0];write(s,action.before);saveR();render(s);announce(action.label+' 전으로 되돌렸어요');syncButtons();return true;
 }
 function available(s){return !!s&&history.some(x=>id(x.scope)===id(s))}
 function announce(text){
  let n=$('ctwStickerNotice');if(!n){n=document.createElement('div');n.id='ctwStickerNotice';n.className='ctw-sticker-notice';n.setAttribute('role','status');document.body.append(n)}
  n.textContent=text;n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,2200);
 }
 function syncButtons(){document.querySelectorAll('.ctw-sticker-undo').forEach(b=>{b.disabled=!available(scope(b));b.setAttribute('aria-disabled',String(b.disabled))})}
 function enhance(panel){
  const head=panel.querySelector('.ctw-panel-header');if(!head||head.dataset.stickerTools)return;
  head.dataset.stickerTools='1';const undoBtn=document.createElement('button');undoBtn.type='button';undoBtn.className='ctw-sticker-undo';undoBtn.textContent='↶ 되돌리기';undoBtn.onclick=e=>{e.preventDefault();undo(e.currentTarget)};head.insertBefore(undoBtn,head.querySelector('.ctw-panel-fold'));
  if(panel.classList.contains('dsel')){
   const help=document.createElement('p');help.className='ctw-sticker-guide';help.textContent='분홍 테두리가 선택된 스티커예요 · 끌어서 이동하세요';head.after(help);
   const range=panel.querySelector('input[type=range]');if(range&&!panel.querySelector('.ctw-size-steps')){
    const row=document.createElement('div');row.className='ctw-size-steps';
    const setSize=(b,value)=>{begin(b,'크기');range.value=clamp(value,+range.min,+range.max);range.dispatchEvent(new Event('input',{bubbles:true}));range.dispatchEvent(new Event('change',{bubbles:true}));commit()};
    // 작게·크게는 지금 크기의 약 1.2배씩, 중간은 글자 크기 기준(TODAY)
    const step=(v,dir)=>{const n=dir>0?v*1.2:v/1.2;return Math.round((Math.abs(n-v)<.5?v+dir*.5:n)*2)/2};
    const mk2=(text,cls,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=text;if(cls)b.className=cls;b.onclick=()=>fn(b);row.append(b);return b};
    mk2('− 작게','',b=>setSize(b,step(+range.value,-1)));
    const mid=mk2('중간','ctw-size-mid',b=>{const x=selectedInfo(range);if(!x||x.s.type!=='today'||typeof window.ctwStickerMid!=='function')return;setSize(b,x.item.t==='s'?window.ctwStickerMid(x.item.k):42)});
    mid.hidden=!panel.closest('[data-sheet="dtw"]')&&!panel.closest('#dtw');
    mk2('크게 +','',b=>setSize(b,step(+range.value,1)));
    panel.append(row);
   }
  }
  syncButtons();
 }
 function enhanceAll(){document.querySelectorAll('.ctw-sticker-panel').forEach(enhance)}
 function selectedInfo(input){
  const s=scope(input),layer=s?.root.querySelector('.dol'),el=layer?.querySelector('.dob.sel');if(!s||!layer||!el)return null;
  const index=[...layer.children].indexOf(el),item=read(s)[index];return index<0||!item?null:{s,layer,el,item,index};
 }
 function keepInside(input){
  const x=selectedInfo(input);if(!x)return;const lr=x.layer.getBoundingClientRect(),er=x.el.getBoundingClientRect();if(!lr.width||!lr.height)return;
  const bounds=x.s.type==='today'?{halfX:er.width/lr.width*50,halfY:er.height/lr.width*50,maxY:lr.height/lr.width*100}:{halfX:er.width/lr.width*50,halfY:er.height/lr.height*50,maxY:100};
  const fixed=clampPosition(x.item,bounds);x.item.x=fixed.x;x.item.y=fixed.y;x.el.style.left=fixed.x+'%';x.el.style.top=fixed.y+(x.s.type==='today'?'cqw':'%');
 }
 document.addEventListener('pointerdown',e=>{
  if(e.target.closest('.ctw-sticker-undo,.ctw-panel-done,.ctw-panel-fold'))return;
  if(e.target.closest('.ctw-diary .dol .dob'))begin(e.target,'위치');
  else if(e.target.matches('.ctw-sticker-panel input[type=range]'))begin(e.target,e.target.getAttribute('aria-label')?.includes('각도')?'각도':'크기');
 },true);
 const finishPointer=()=>setTimeout(commit,0);document.addEventListener('pointerup',finishPointer,true);document.addEventListener('pointercancel',finishPointer,true);
 document.addEventListener('click',e=>{
  const action=e.target.closest('.ctw-sticker-panel .grid button,.ctw-sticker-panel button.dl,#dfr,#dtp');if(!action)return;
  begin(action,action.classList.contains('dl')?'삭제':action.closest('.grid')?'추가':'모양');setTimeout(commit,0);
 },true);
 document.addEventListener('input',e=>{if(e.target.matches('.ctw-sticker-panel input[type=range]'))setTimeout(()=>keepInside(e.target),0)},true);
 document.addEventListener('change',e=>{if(e.target.matches('.ctw-sticker-panel input[type=range]'))setTimeout(commit,0)},true);
 new MutationObserver(()=>{enhanceAll();syncButtons()}).observe(document.querySelector('.ctw-sticker-controls')||document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
 enhanceAll();
 window.addEventListener('ctw:save',syncButtons);
 return{undo,begin,commit};
 }
 return{clone,same,clamp,clampPosition,mount};
});
