/* 스티커 고르기 창 손잡이 (2026-12-16 지희): 가운데 ^ 를 위로 끌면 창이 커지고, 아래로 끌면 작아져요. 톡 누르면 크게 ↔ 원래대로.
   스티커 칸은 더 작게(한 줄에 더 많이). 높이는 이 폰에만 기억(ctw.trayH, 기록·백업과 상관없음). */
(()=>{'use strict';
const KEY='ctw.trayH',MIN=170;let h=0;try{h=+localStorage.getItem(KEY)||0}catch(e){}
const maxH=()=>{const v=window.visualViewport,vh=v?v.height:innerHeight,dock=document.querySelector('.ctw-floating-tools:not([hidden])'),wm=document.querySelector('.wm-bar');const below=Math.max(dock?dock.offsetHeight:0,wm&&wm.offsetParent?wm.offsetHeight:0);return Math.max(MIN,Math.round(vh-below-120))};
function apply(p){if(h>0){const v=Math.min(maxH(),Math.max(MIN,h))+'px';p.style.setProperty('height',v,'important');p.style.setProperty('max-height',v,'important');p.classList.add('ctw-tray-big')}else{p.style.removeProperty('height');p.style.removeProperty('max-height');p.classList.remove('ctw-tray-big')}const g=p.querySelector('.ctw-tray-grip');if(g)g.setAttribute('aria-expanded',String(h>0))}
const save=()=>{try{h>0?localStorage.setItem(KEY,String(Math.round(h))):localStorage.removeItem(KEY)}catch(e){}};
const kick=()=>window.dispatchEvent(new Event('resize'));
function grip(p){if(p.querySelector('.ctw-tray-grip'))return;const head=p.querySelector('.ctw-panel-header');if(!head)return;
  const g=document.createElement('button');g.type='button';g.className='ctw-tray-grip';g.setAttribute('aria-label',(window.CTWI18N&&CTWI18N.t?CTWI18N.t('스티커 창 크기'):'스티커 창 크기'));g.innerHTML='<svg viewBox="0 0 40 16" aria-hidden="true"><path d="M6 12 20 4 34 12" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  head.appendChild(g);let d=null;
  g.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const r=p.getBoundingClientRect().height;d={id:e.pointerId,y:e.clientY,h0:r,moved:false};try{g.setPointerCapture(e.pointerId)}catch(_){}});
  g.addEventListener('pointermove',e=>{if(!d||d.id!==e.pointerId)return;const dy=d.y-e.clientY;if(Math.abs(dy)>6)d.moved=true;if(!d.moved)return;h=Math.min(maxH(),Math.max(MIN,d.h0+dy));apply(p);kick()});
  const end=e=>{if(!d||d.id!==e.pointerId)return;const was=d;d=null;if(!was.moved){h=h>0?0:maxH()}else if(h<=MIN+12)h=0;apply(p);save();kick()};
  g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end);
  g.addEventListener('click',e=>{e.stopPropagation()});
  g.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();const cur=p.getBoundingClientRect().height;h=Math.min(maxH(),Math.max(MIN,cur+(e.key==='ArrowUp'?60:-60)));if(h<=MIN)h=0;apply(p);save();kick()}else if(e.key==='Enter'||e.key===' '){e.preventDefault();h=h>0?0:maxH();apply(p);save();kick()}});
  apply(p)}
function all(){document.querySelectorAll('.ctw-sticker-panel.dtray').forEach(grip)}
all();setTimeout(all,800);document.addEventListener('pointerdown',e=>{if(e.target.closest('.wm-bar,.ctw-floating-tools,.dtools'))setTimeout(all,0)},true);
window.addEventListener('resize',()=>{if(h>0)document.querySelectorAll('.ctw-sticker-panel.dtray').forEach(p=>{const m=maxH();if(p.getBoundingClientRect().height>m+1)apply(p)})});
window.CTWTrayGrip={get:()=>h,set:v=>{h=v;save();document.querySelectorAll('.ctw-sticker-panel.dtray').forEach(apply);kick()}};
})();
