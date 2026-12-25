/* 세상수집가 다이어리 디자인 v1. 기존 DOM과 이벤트를 재사용하는 화면 전용 모듈. */
(() => {
  'use strict';
  if (document.documentElement.dataset.ctwDiaryDesign) return;
  document.documentElement.dataset.ctwDiaryDesign = '1';
  const $ = id => document.getElementById(id);
  const roots = ['dmw','dtw','dww','dcw','dkw','dsw'].map($).filter(Boolean);
  const make = (tag, cls, text) => {const el=document.createElement(tag); if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
  const icon = name => {
    const paths = {
      home:'<path d="M4 11 12 4l8 7v10h-6v-7h-4v7H4Z"/>',
      gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
      palette:'<path d="M12 3.2a8.8 8.8 0 1 0 0 17.6c1.3 0 2-.8 2-1.8 0-.6-.3-1-.6-1.4-.3-.4-.5-.8-.5-1.3 0-1 .8-1.7 1.9-1.7h2.2a4 4 0 0 0 4-4c0-4.1-4-7.4-9-7.4Z"/><circle cx="7.4" cy="11.4" r="1.25"/><circle cx="9.3" cy="7.3" r="1.25"/><circle cx="14.2" cy="6.9" r="1.25"/><circle cx="17.3" cy="10.2" r="1.25"/>',
      back:'<path d="M15 5 8 12l7 7"/>',
      book:'<path d="M5 4h13a2 2 0 0 1 2 2v15H6a3 3 0 0 1-3-3V7a3 3 0 0 1 2-3Z"/><path d="M7 4v17m-3-4h16m-9-9h5m-5 4h4"/>',
      today:'<path d="M5 3h14l1 18H4Z"/><path d="M8 3v3m8-3v3M7 10h10m-10 4h10m-10 4h6"/>',
      week:'<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 4v17m6-12v12M3 15h18M8 2v4m8-4v2"/>',
      goal:'<path d="M5 14c0-6 14-6 14 0 0 8-14 8-14 0Z"/><path d="M12 10V5m0 3C5 8 6 2 6 2s6 0 6 6Zm0-1c0-5 6-5 6-5s0 5-6 5Z"/>',
      calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4m-9 7h2m3 0h2m3 0h1m-11 4h2m3 0h2"/>',
      star:'<path d="m12 2 2.8 6.5 7.2.7-5.5 4.7 1.7 7.1-6.2-3.7-6.2 3.7 1.7-7.1L2 9.2l7.2-.7Z"/>',
      sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
      cloud:'<path d="M6 19h12a4 4 0 0 0 0-8h-1A6 6 0 0 0 5 10a4.5 4.5 0 0 0 1 9Z"/>',
      rain:'<path d="M6 15h12a3.5 3.5 0 0 0 0-7h-1A5 5 0 0 0 7 7a4 4 0 0 0-1 8Zm2 3-1 3m6-3-1 3m6-3-1 3"/>',
      snow:'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 6l2.5-1.5M9.5 19.5 12 18l2.5 1.5"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.book)+'</svg>';
  };
  const move = (parent, ...els) => els.flat().filter(Boolean).forEach(el=>parent.appendChild(el));
  const goMenu=()=>{window.dpFlush?.();openSub('dm');};
  const goRoom=()=>{window.dpFlush?.();openSub('dm');closeSub();};
  function nav(root, menu=false) {
    const n=make('nav','ctw-nav');n.setAttribute('aria-label','다이어리 화면 이동');
    const b=make('button','ctw-nav-button');b.type='button';b.innerHTML=icon('back')+'<span>'+(menu?'방':'다이어리')+'</span>';b.onclick=menu?goRoom:goMenu;
    n.appendChild(b);n.appendChild(make('span','ctw-nav-brand','COLLECT THE WORLD'));
    if(menu&&$('dthB')){const pb=$('dthB');pb.innerHTML=icon('gear');/* 2026-12-25 지희: 팔레트 → 톱니바퀴 */pb.classList.add('ctw-nav-button');move(n,pb);}
    /* 왼쪽 위 버튼 하나로 돌아가요 (‹ 갈 곳 이름). 오른쪽 「방」 버튼은 뺐어요 */
    root.prepend(n);return n;
  }
  function heading(root, eyebrow, title, caption, accent='blue') {
    root.dataset.accent=accent;
    const h=make('header','ctw-heading');h.appendChild(make('p','ctw-eyebrow',eyebrow));
    h.appendChild(make('h1','ctw-sheet-title',title));if(caption)h.appendChild(make('p','ctw-caption',caption));
    const doodle=make('span','ctw-heading-doodle');doodle.innerHTML=icon(accent==='sage'?'goal':'star');h.appendChild(doodle);
    root.insertBefore(h,root.querySelector('.ctw-nav').nextSibling);return h;
  }
  function navDates(root, previous, label, next) {
    const row=make('div','ctw-date-nav');
    previous.textContent='이전';next.textContent='다음';move(row,previous,label,next);root.appendChild(row);return row;
  }
  function toolbar(root) {
    const buttons=[...root.querySelectorAll('.dti')].filter(b=>!b.closest('.dpanel'));
    if(!buttons.length)return;
    const bar=make('div','ctw-toolbar'),tools=make('div','ctw-tools'),save=make('div','ctw-save-tools');
    for(const b of buttons){
      const lab=b.getAttribute('aria-label')||'';
      b.appendChild(make('span','ctw-tool-label',({'사진 붙이기':'사진','날짜 이동':'날짜','스티커 붙이기':'스티커'}[lab]||lab)));
      move(/발행|수정/.test(lab)?save:tools,b);
    }
    move(bar,tools);if(save.children.length)move(bar,save);root.appendChild(bar);
  }
  for(const root of roots)root.classList.add('ctw-diary');
  const menu=$('dmw');
  if(menu){
    const cards=[...menu.querySelectorAll('.dpb')];nav(menu,true);
    const head=heading(menu,'DEAR DIARY','내 다이어리','오늘의 작은 조각들을 차곡차곡.','coral');
    const art=make('div','ctw-menu-art');art.innerHTML='<img loading="lazy" src="room4/diary.png" alt="" draggable="false">'+icon('star');head.appendChild(art);
    const grid=make('div','ctw-menu-cards');
    const defs=[['today','TODAY','오늘의 기록','내 하루를 천천히 적어요','coral'],['week','Weekly','일주일 한눈에','일곱 날의 계획과 메모','blue'],['goal','I can do it!','작은 습관 만들기','한 칸씩 채우는 30일','sage'],['calendar','Calendar','한 달의 기록','날짜마다 남기는 작은 메모','blue']];
    cards.forEach((b,i)=>{const [ic,en,ko,desc,color]=defs[i];b.dataset.color=color;b.innerHTML='<span class="ctw-card-icon">'+icon(ic)+'</span><span class="ctw-card-en">'+en+'</span><strong>'+ko+'</strong><span class="ctw-card-caption">'+desc+'</span>';grid.appendChild(b);});
    menu.appendChild(grid);const foot=make('p','ctw-menu-note','대단한 하루가 아니어도, 나의 기록이니까.');menu.appendChild(foot);
  }
  const today=$('dtw');
  if(today){
    nav(today);heading(today,'DAILY NOTE','오늘의 기록','잊고 싶지 않은 순간을 남겨요.','coral');
    navDates(today,today.querySelector('[aria-label="전날"]'),today.querySelector('.dwl'),today.querySelector('[aria-label="다음날"]'));
    const details=make('details','ctw-date-details');details.appendChild(make('summary','','날짜 직접 선택'));
    const fields=make('div','ctw-date-inputs');[['dty','년'],['dtm','월'],['dtd','일']].forEach(([id,label])=>{const nk=window.CTWI18N&&CTWI18N.lang!=='ko';const sp=make('span','',nk?T('날짜칸 '+label):label);if(nk)sp.setAttribute('data-noi18n','');move(fields,$(id),sp);});move(details,fields);today.appendChild(details);
    const weekdays=make('div','ctw-weekday-strip');[...today.querySelectorAll('.dwd')].forEach((el,i)=>{el.textContent='월화수목금토일'[i];move(weekdays,el);});today.appendChild(weekdays);
    const weather=make('div','ctw-weather');weather.appendChild(make('span','ctw-field-label','오늘의 날씨'));
    [...today.querySelectorAll('.dwx')].forEach((el,i)=>{const label=el.getAttribute('aria-label');el.innerHTML=icon(['sun','cloud','rain','snow'][i])+'<span>'+label+'</span>';move(weather,el);});today.appendChild(weather);
    $('dtx').setAttribute('aria-label','오늘의 일기');move(today,$('dtx'));
    const memo=make('label','ctw-one-line');memo.appendChild(make('span','ctw-field-label','오늘의 한 줄'));move(memo,$('dtl'));today.appendChild(memo);toolbar(today);
  }
  const weekly=$('dww');
  if(weekly){
    nav(weekly);heading(weekly,'WEEKLY PLAN','나의 일주일','할 일도, 기억하고 싶은 일도.','blue');
    navDates(weekly,weekly.querySelector('[aria-label="지난주"]'),weekly.querySelector('.dwl'),weekly.querySelector('[aria-label="다음주"]'));
    const rows=make('div','ctw-week-rows');[...weekly.querySelectorAll('.wrt')].forEach((el,i)=>{const row=make('div','ctw-week-row');row.dataset.day=i;
      const label=make('div','ctw-day-label');label.appendChild(make('span','', ['MON','TUE','WED','THU','FRI','SAT','SUN'][i]));label.appendChild(make('strong','','월화수목금토일'[i]));
      el.dataset.placeholder=(window.T||(t=>t))('계획이나 메모');move(row,label,el);rows.appendChild(row);});weekly.appendChild(rows);toolbar(weekly);
  }
  const challenge=$('dcw');
  if(challenge){
    nav(challenge);heading(challenge,'ONE LITTLE STEP','I can do it!','조금씩, 나답게 이어가는 30일.','sage');
    const goal=make('label','ctw-goal');goal.appendChild(make('span','ctw-field-label','이번에 이어갈 작은 목표'));$('dgoal').setAttribute('aria-label','30일 목표');move(goal,$('dgoal'));challenge.appendChild(goal);
    const progress=make('div','ctw-progress');progress.innerHTML='<div><span>나의 작은 발자국</span><b class="ctw-progress-count"></b></div><div class="ctw-progress-track"><i></i></div>';challenge.appendChild(progress);
    const days=make('div','ctw-challenge-grid');const buttons=[...challenge.querySelectorAll('.dcb')];buttons.forEach((b,i)=>{b.textContent=String(i+1).padStart(2,'0');days.appendChild(b);});challenge.appendChild(days);
    challenge.appendChild(make('p','ctw-footnote','완벽하지 않아도 괜찮아. 한 칸부터 다시.'));
    const update=()=>{const n=buttons.filter(b=>b.classList.contains('on')).length;progress.querySelector('b').textContent=n+' / 30';progress.querySelector('i').style.width=n/30*100+'%';};
    const observer=new MutationObserver(update);buttons.forEach(b=>observer.observe(b,{attributes:true,attributeFilter:['class']}));update();
  }
  const calendar=$('dkw');
  if(calendar){
    const memoPopup=calendar.querySelector('.dkp');
    if(memoPopup){
      const footer=memoPopup.querySelector('.dkb');
      const notice=make('p','ctw-autosave-note','입력한 내용은 자동으로 저장돼요.');
      memoPopup.insertBefore(notice,footer);
      const done=footer.querySelector('.ok');
      if(done)done.textContent='완료';
    }
    nav(calendar);heading(calendar,'MONTHLY NOTE','Calendar','한 달의 하루하루를 모아요.','blue');
    navDates(calendar,calendar.querySelector('[aria-label="이전 달"]'),calendar.querySelector('.dkt'),calendar.querySelector('[aria-label="다음 달"]'));
    const labels=make('div','ctw-calendar-weekdays');[...'월화수목금토일'].forEach(d=>labels.appendChild(make('span','',d)));calendar.appendChild(labels);
    const grid=make('div','ctw-calendar-grid');const cells=[...calendar.querySelectorAll('.dkc')];
    for(const b of cells){const num=make('span','ctw-day-number');b.appendChild(num);const update=()=>{const m=(b.getAttribute('aria-label')||'').match(/월\s*(\d+)일/);num.textContent=m?m[1]:'';};new MutationObserver(update).observe(b,{attributes:true,attributeFilter:['aria-label']});update();grid.appendChild(b);}
    calendar.appendChild(grid);
    // Empty slots keep their grid lines; a month only shows a sixth row when needed.
    let framePending=false;
    const updateWeeks=()=>{framePending=false;grid.dataset.weeks=cells.slice(35).some(b=>b.style.visibility!=='hidden')?'6':'5';};
    new MutationObserver(()=>{if(!framePending){framePending=true;requestAnimationFrame(updateWeeks);}}).observe(grid,{subtree:true,attributes:true,attributeFilter:['style','aria-label']});updateWeeks();
    calendar.appendChild(make('p','ctw-calendar-hint','날짜를 누르면 일정과 메모를 적을 수 있어요.'));toolbar(calendar);
    const done=calendar.querySelector('.kdone');if(done)calendar.appendChild(done);
  }
  const search=$('dsw');
  if(search){nav(search);heading(search,'FIND A MEMORY','기록 찾기','기억나는 단어로 하루를 찾아요.','blue');const label=make('label','ctw-search-field');label.appendChild(make('span','ctw-field-label','어떤 기록을 찾고 있나요?'));move(label,$('dsq'));search.appendChild(label);move(search,search.querySelector('.dsl'));}
  function syncTheme(){
    const theme=(typeof R!=='undefined'&&R.dthm)||{};
    for(const root of roots){root.style.setProperty('--ctw-paper',theme.bg||'#faf7f0');const hf=theme.font&&theme.font!=='MyHand'?(window.CTWWF?window.CTWWF(theme.font):theme.font):'';root.style.setProperty('--ctw-hand',hf?'"'+hf+'","Gamja Flower", sans-serif':'"Gamja Flower",sans-serif');}
    const title=menu?.querySelector('.ctw-sheet-title');if(title)title.textContent=theme.title||'내 다이어리';
  }
  // 다이어리 첫 화면 제목이 길면(일본어, 직접 쓴 제목, 큰 글꼴) 공책 그림에 겹치지 않게 한 줄 안에서 글자를 줄여요.
  const menuTitle=menu?.querySelector('.ctw-sheet-title');
  const fitTitle=()=>{const t=menuTitle;if(!t||!t.clientWidth)return;t.style.fontSize='';let fs=parseFloat(getComputedStyle(t).fontSize)||38;const rg=document.createRange(),w=()=>{rg.selectNodeContents(t);return rg.getBoundingClientRect().width},room=t.clientWidth-12;while(w()>room&&fs>20){fs-=1;t.style.fontSize=fs+'px';}};
  if(menuTitle){new MutationObserver(fitTitle).observe(menuTitle,{childList:true,characterData:true,subtree:true});if(window.ResizeObserver)new ResizeObserver(fitTitle).observe(menuTitle);if(document.fonts){document.fonts.addEventListener('loadingdone',fitTitle);document.fonts.ready.then(fitTitle);}}
  const originalMenuImage=menu?.querySelector(':scope > img');if(originalMenuImage)new MutationObserver(syncTheme).observe(originalMenuImage,{attributes:true,attributeFilter:['src']});syncTheme();
  const sub=$('sub');const updateActive=()=>{const active=roots.some(root=>!root.closest('.sw').hidden);sub.classList.toggle('ctw-diary-active',active&&!sub.hidden);};
  new MutationObserver(updateActive).observe(sub,{attributes:true,attributeFilter:['hidden'],subtree:true});updateActive();
})();
