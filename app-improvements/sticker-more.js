/* 다이어리 스티커 상자에 「여행」「음식」 칸 (2026-12-16, 지희)
   여행자 수첩 스티커(동생 그림)를 TODAY · 주간 · 월간 꾸미기에서도 같이 써요. 그림 파일은 수첩과 같은 걸 써서 앱이 무거워지지 않아요.
   - 여행(v-…): 탈것 8 · 여행 소지품 8 · 자연 8 · 장소 6 · 길·표지 5 · 우편 5 = 40종. 글자를 적는 기록 양식 10종은 빼요(다이어리 스티커는 그림만 붙여서)
   - 음식(f-…): 음식 20 · 식기 10 = 30종 (deco/, 바디노트 끼니 그림도 같은 파일)
   다이어리 기록엔 지금처럼 {k:'v-move01', x, y, s, r}만 남아요. */
(function(){'use strict';if(typeof MSK==='undefined')return;
  const r=(c,n)=>Array.from({length:n},(_,i)=>c+String(i+1).padStart(2,'0'));
  const add=(pre,dir,ids)=>ids.forEach(id=>{const k=pre+'-'+id;if(!MSK[k])MSK[k]=dir+id+'.svg?v=1'});
  add('v','travel/st/',[...r('move',8),...r('gear',8),...r('nature',8),...r('place',6),...r('route',5),...r('mail',5)]);
  add('f','deco/',[...r('food',20),...r('table',10)]);
})();
/* TODAY 사진 프레임 (2026-12-16, 동생 04 가이드 · 지희): 「프레임」을 누를 때마다 없음 → 기본 → 원형 → 사각 → 폴라로이드 → 우표 → 흰테두리.
   기록은 지금처럼 o.fr 숫자만(0 없음, 1 기본, 2~6 = deco/frame1–5). 사진은 그대로 두고, 프레임의 data-photo=mask 모양으로 잘라 그 위에 테두리를 그려요. */
(function(){'use strict';
  const BOX={frame1:[14,14,92,92],frame2:[14,14,92,92],frame3:[14,12,92,76],frame4:[20,19,80,82],frame5:[15,15,90,90]};
  const TX={};const txt=n=>TX[n]||(TX[n]=fetch('deco/'+n+'.svg?v=1').then(r=>r.ok?r.text():'').catch(()=>''));
  let seq=0;const NS='http://www.w3.org/2000/svg';
  function put(box,name,url){if(!BOX[name])return;box.dataset.fr2=name;
    txt(name).then(t=>{if(!t||box.dataset.fr2!==name)return;const doc=new DOMParser().parseFromString(t,'image/svg+xml'),s0=doc.documentElement;if(!s0||s0.nodeName!=='svg')return;s0.querySelectorAll('script,foreignObject').forEach(x=>x.remove());
      const sv=document.importNode(s0,true);sv.removeAttribute('width');sv.removeAttribute('height');sv.setAttribute('class','dff2');sv.setAttribute('aria-hidden','true');
      const m=sv.querySelector('[data-photo="mask"]'),b=BOX[name],cid='ctwfr'+(++seq),defs=document.createElementNS(NS,'defs'),cp=document.createElementNS(NS,'clipPath'),p=document.createElementNS(NS,'path');
      cp.setAttribute('id',cid);p.setAttribute('d',m?m.getAttribute('d'):'M0 0H120V120H0Z');cp.appendChild(p);defs.appendChild(cp);
      let im;if(url){im=document.createElementNS(NS,'image');im.setAttribute('href',url);im.setAttribute('preserveAspectRatio','xMidYMid slice')}else{im=document.createElementNS(NS,'rect');im.setAttribute('fill','#eee6dc')}
      ['x','y','width','height'].forEach((k,i)=>im.setAttribute(k,b[i]));im.setAttribute('clip-path','url(#'+cid+')');sv.insertBefore(im,sv.firstChild);sv.insertBefore(defs,sv.firstChild);
      const old=box.querySelector('svg.dff2');if(old)old.replaceWith(sv);else box.insertBefore(sv,box.firstChild)})}
  try{const st=document.createElement('style');st.textContent='.dpf.dpf2 svg.dff2{display:block;width:100%;height:auto;pointer-events:none}';document.head.appendChild(st)}catch(e){}
  window.CTWFrame={put,names:['프레임 없음','기본 프레임','원형','사각','폴라로이드','우표','흰테두리']};
})();
