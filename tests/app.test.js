/* 2) 앱 점검: 실제 브라우저(폰 크기)로 열어서 방·화면·잠금·백업·번역이 돌아가는지 */
const T0=require('node:test'),assert=require('node:assert');
/* 나눠 돌리기(2026-12-18 지희 "점검시간이 늘어나"): SHARD=2/4면 점검 4묶음 중 2번째만(차례대로 돌아가며 나눠요). 없으면 전부 */
const SH=(process.env.SHARD||'1/1').split('/').map(Number);
/* 묶음 고르게 나누기(2026-12-18 지희 "3 해"): shard-times.json에 적힌 걸린 시간(ms)을 보고, 차례대로 그때 가장 한가한 묶음에 넣어요.
   표에 없는 새 테스트는 8초로 쳐요. 모든 묶음이 같은 순서로 같은 계산을 하니까 빠지거나 겹치지 않아요. */
let TM={};try{TM=require('./shard-times.json')}catch(e){}
const LD=Array(SH[1]).fill(0);
const test=Object.assign((name,fn)=>{let k=0;for(let i=1;i<LD.length;i++)if(LD[i]<LD[k])k=i;LD[k]+=TM[name]||8000;if(k===SH[0]-1)return T0(name,fn)},{after:T0.after});
const {open,stop}=require('./helpers');
test.after(stop);
const noErr=(errors,what)=>assert.deepStrictEqual(errors,[],what+'에서 오류가 났어요');

test('처음 설치(2026-12-19 지희): 소개 그림 없이 방 고르기가 첫 화면(일곱 방의 처음 배치 그림 + 이름). 이미 쓰던 사람에겐 안 떠요',async()=>{
  const {page,ctx,errors}=await open({seed:null,pick:false,wait:600});
  assert.strictEqual(await page.locator('#ctwIntro').count(),0,'소개 그림은 없앴어요');await page.waitForSelector('#ctwPick');
  await page.waitForFunction(()=>[...document.querySelectorAll('#ctwPick img')].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:8000});
  const pk=await page.evaluate(()=>{const o=document.getElementById('ctwPick'),B=[...o.querySelectorAll('[data-lk]')];return {lk:B.map(b=>b.dataset.lk),imgs:B.map(b=>b.querySelector('img').getAttribute('src').replace(/\?.*$/,'')),names:B.map(b=>b.textContent.trim()),tx:o.textContent,
    fit:B.every(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1&&r.width>=70}),font:getComputedStyle(o.querySelector('h2')).fontFamily}});
  assert.deepStrictEqual(pk.lk,['bw','cat','sage','bear','warm','cafe','eu']);assert.deepStrictEqual(pk.imgs,['room2/start.jpg','room3/start.jpg','room4/start.jpg','room7/start.jpg','room6/start.jpg','room9/start.jpg','room10/start.jpg']);
  assert.deepStrictEqual(pk.names,['흑백 방','폭닥고양이 방','세이지 방','하늘색 곰 방','따뜻한 방','고양이카페','유럽 공주 방']);assert.match(pk.tx,/나만의 방에 하루를 모아요/);assert.match(pk.tx,/마음에 드는 방을 골라요/);assert.match(pk.tx,/나중에 언제든 바꿀 수 있어요/);
  assert.ok(pk.fit,'일곱 방이 한 화면에 다 들어와요');assert.doesNotMatch(pk.font,/Gamja/,'읽기 쉬운 고딕');
  noErr(errors,'방 고르기');await ctx.close();
  const o=await open({seed:{look:'sage',bg:'b4',cur:'s_sage',goRoom:1},wait:400});assert.strictEqual(await o.page.locator('#ctwIntro,#ctwPick').count(),0,'쓰던 사람에게 떴어요');await o.ctx.close()});

test('처음 설치: 방 고르기 → 고른 스킨의 처음 배치 → 창고 「기능」 안내 → 첫 물건 칭찬',async()=>{
  const {page,ctx,errors}=await open({seed:null,pick:false,wait:500});
  await page.waitForSelector('#ctwPick');
  assert.equal(await page.evaluate(()=>!!document.querySelector('.ctw-dollhi')&&document.querySelector('.ctw-dollhi').style.display!=='none'),false,'고르기 전엔 인사 말풍선이 안 떠요');
  await page.waitForFunction(()=>[...document.querySelectorAll('#ctwPick img')].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:8000});
  /* 고양이카페 인형 → 그 스킨의 빈 방(새로 고침) */
  await page.click('#ctwPick [data-lk="cafe"]');
  await page.waitForFunction(()=>!document.getElementById('ctwPick')&&window.CTWRoom&&CTWRoom.ready&&CTWRoom.LK==='cafe',null,{timeout:15000});
  assert.equal(await page.locator('#ctwIntro').count(),0);
  const vis=await page.evaluate(()=>CTWRoom.L.filter(f=>!CTWRoom.hid(f)).map(f=>f.k).sort());assert.deepStrictEqual(vis,['cafefloorlamp','cafeplaid','caferoundtable','cafesofa','cd','counter','diary','doll','dresser','fish','game','lamp','memo','pendant','window'],'지희가 꾸민 처음 배치(2026-12-19)로 시작해요: '+vis);
  await page.waitForSelector('.ctw-dollhi');assert.match(await page.textContent('.ctw-dollhi'),/궁금한 물건을 눌러 보세요/);
  /* 말풍선은 하나만: 둘러보기는 처음엔 안 떠요 */
  await page.waitForTimeout(2500);
  assert.equal(await page.evaluate(()=>[...document.querySelectorAll('.ctw-bub,.ctw-onb-bub')].filter(e=>e.offsetWidth&&!e.hidden).length),0);
  /* 천사 → 창고 「기능」 칸: 두 칸 반짝, 빈 「방에 있어요」 자리에 설명, 추천 4개 */
  await page.evaluate(()=>document.getElementById('hDoll').click());await page.waitForSelector('#fuS .ctw-cat');await page.waitForTimeout(700);
  const st=await page.evaluate(()=>({on:document.querySelector('#fuS .tb .on').dataset.t,glow:[...document.querySelectorAll('#fuS .tb .frg')].map(b=>b.dataset.t),tip:(document.querySelector('#fuS .emb.frt')||{}).textContent,h4:[...document.querySelectorAll('#fuS .ctw-cat h4')].map(h=>h.textContent),rc:[...document.querySelectorAll('#fuS .ctc')].filter(c=>c.querySelector('.bd.rc')).map(c=>c.querySelector('[data-put]').dataset.put)}));
  assert.equal(st.on,'fn');assert.deepStrictEqual(st.glow,['fn','dc']);assert.match(st.tip,/기능은 눌러서 쓰는 소품.*장식은 방을 꾸미는 소품/);
  /* 처음 배치엔 기본 기능이 이미 방에 있어요(2026-12-19): 추천 묶음 대신 「방에 있어요」에 보여요. 설명은 그 위에 그대로 */
  assert.ok(st.h4.some(t=>/방에 있어요\s*7개/.test(t)),'묶음 제목: '+st.h4);assert.deepStrictEqual(st.rc,[]);
  assert.equal(await page.$('.ctw-dollhi'),null,'창고를 열면 인사는 사라져요');
  /* 창고에 있던 책 수첩을 방에 두고 닫으면: 그 물건이 반짝이며 칭찬 한 번(처음부터 나와 있던 소품은 안 세요) */
  await page.click('#fuS [data-put="hBook"]');await page.waitForTimeout(300);await page.click('#fuS .wx');
  await page.waitForSelector('.ctw-onb-bub.tip');assert.match(await page.textContent('.ctw-onb-bub.tip'),/잘했어요!♡.*톡 누르면 열리고.*꾹 누르면 옮길 수 있어요/);
  assert.ok(await page.evaluate(()=>{const f=CTWRoom.L.find(q=>q.p==='hBook')||{};const e=document.getElementById('hBook');return !!((f.el&&f.el.classList.contains('ctw-glow'))||(e&&e.classList.contains('ctw-glow'))||document.querySelector('.ctw-glow'))}),'놓은 물건이 안 반짝여요');
  /* 말풍선 색은 방마다: 고양이카페는 크림 바탕에 갈색 테두리 */
  assert.deepStrictEqual(await page.evaluate(()=>{const c=getComputedStyle(document.querySelector('.ctw-onb-bub.tip'));return [c.backgroundColor,c.borderTopColor]}),['rgb(255, 247, 234)','rgb(154, 107, 79)']);
  /* 첫 물건은 크게 놓인 천사 인형과 안 겹치게 비켜 놓아요 */
  const ovl=await page.evaluate(()=>{const C=CTWRoom,a=C.boxOf(C.L.find(f=>f.k==='doll')),b=C.boxOf(C.L.find(f=>f.k==='diary'));const ix=Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])),iy=Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));return ix*iy/(b[2]*b[3])});
  assert.ok(ovl<=.16,'일기장이 천사 인형과 겹쳐요 '+ovl);
  assert.equal(await page.evaluate(()=>R.fr2),3);
  await page.click('.ctw-onb-bub.tip .ok');
  /* 다시 창고를 열면 반짝임·설명은 끝 */
  await page.evaluate(()=>document.getElementById('hDoll').click());await page.waitForSelector('#fuS .ctw-cat');
  assert.equal(await page.locator('#fuS .tb .frg').count(),0);assert.equal(await page.locator('#fuS .emb.frt').count(),0);await page.click('#fuS .wx');
  /* 일기장은 잠금 질문 없이 열리고, 첫 일기 뒤 방으로 오면 잠금을 한 번 물어봐요 */
  /* 처음 누르는 물건은 설명 카드부터(2026-12-19 지희): 이름 · 한 줄 설명 · 닫기/구경하기, 첫 카드에만 꾹 누르기 안내 */
  await page.evaluate(()=>document.getElementById('hDiary').click());await page.waitForSelector('#ctwFt .cd');
  const cd=await page.evaluate(()=>{const c=document.querySelector('#ctwFt .cd'),r=c.getBoundingClientRect();return {b:c.querySelector('b').textContent,p:c.querySelector('p').textContent,bt:[...c.querySelectorAll('button')].map(x=>x.textContent),tip:(c.querySelector('small')||{}).textContent,ring:!!document.querySelector('#ctwFt .rg'),in:r.top>=0&&r.bottom<=innerHeight,sub:document.getElementById('sub').hidden,font:getComputedStyle(c).fontFamily}});
  assert.deepStrictEqual([cd.b,cd.p,cd.bt],['일기장','다이어리와 일주일 플랜, 달력까지 하루를 기록해요',['닫기','구경하기']]);assert.match(cd.tip,/꾹 누르면 옮기거나 크기를 바꿀 수 있어요/);assert.ok(cd.ring&&cd.in&&cd.sub,'카드가 화면 안에, 기능은 아직 안 열려요');assert.doesNotMatch(cd.font,/Gamja/);
  await page.click('#ctwFt .go');await page.waitForFunction(()=>curSub==='dm'||curSub==='dt');assert.equal(await page.locator('#ctwFt').count(),0);
  assert.equal(await page.$('.ctw-lkdlg'),null,'처음 열 때는 잠금을 묻지 않아요');
  await page.evaluate(()=>{window.dtFrom='room';window.dpDate=new Date();openSub('dt')});await page.waitForFunction(()=>curSub==='dt');
  await page.evaluate(()=>{const tx=document.getElementById('dtx');tx.focus();document.execCommand('insertText',false,'오늘은 앱을 처음 열었다');tx.dispatchEvent(new Event('input',{bubbles:true}))});
  await page.evaluate(()=>{closeSub()});await page.waitForTimeout(300);await page.evaluate(()=>{if(!document.getElementById('sub').hidden)closeSub()});await page.waitForFunction(()=>document.getElementById('sub').hidden);
  await page.waitForSelector('.ctw-lkask');await page.click('.ctw-lkask [data-a="no"]');assert.equal(await page.$('.ctw-lkask'),null);
  noErr(errors,'처음 설치');await ctx.close()});
test('처음 설치: 아무것도 안 고르고 창고를 닫으면 천사가 한 번만 "필요할 때 언제든 저를 눌러요" · 영어에서도 인형 고르기 · 고르기 전에 닫으면 다시 떠요',async()=>{
  let {page,ctx,errors}=await open({seed:null,wait:600});/* helpers가 세이지 인형을 골라요(새로 고침 없음) */
  assert.equal(await page.evaluate(()=>CTWRoom.LK),'sage');assert.deepStrictEqual(await page.evaluate(()=>CTWRoom.L.filter(f=>!CTWRoom.hid(f)).map(f=>f.k).sort()),['cd','chair','diary','doll','dresser','fish','game','lamp','memo','sagefloorlamp','sagerug','sagetable','window'],'처음 설치한 세이지 방은 지희가 꾸민 처음 배치로(2026-12-19)');
  await page.waitForSelector('.ctw-dollhi');
  await page.evaluate(()=>document.getElementById('hDoll').click());await page.waitForSelector('#fuS');await page.waitForTimeout(700);await page.click('#fuS .wx');
  await page.waitForFunction(()=>/필요할 때 언제든 저를 눌러요/.test((document.querySelector('.ctw-dollhi')||{}).textContent||''),null,{timeout:5000});
  /* 또 열었다 닫아도 다시 안 떠요 */
  await page.evaluate(()=>document.getElementById('hDoll').click());await page.waitForSelector('#fuS');await page.waitForTimeout(700);await page.click('#fuS .wx');await page.waitForTimeout(900);
  assert.equal(await page.evaluate(()=>{const b=document.querySelector('.ctw-dollhi');return !!b&&b.style.display!=='none'}),false,'두 번째엔 안 떠요');
  noErr(errors,'처음 설치 그냥 닫기');await ctx.close();
  /* 영어: 소개 그림 없이 인형 고르기부터, 고르기 전에 새로 고침하면 다시 */
  ({page,ctx,errors}=await open({seed:null,intro:true,query:'?lang=en',wait:500}));
  assert.equal(await page.locator('#ctwIntro').count(),0);await page.waitForSelector('#ctwPick');assert.match(await page.textContent('#ctwPick h2'),/Pick a room you like/);
  await page.reload();await page.waitForFunction(()=>window.CTWRoom&&CTWRoom.ready);await page.waitForSelector('#ctwPick');
  await page.click('#ctwPick [data-lk="sage"]');await page.waitForFunction(()=>!document.getElementById('ctwPick'));
  await page.waitForSelector('.ctw-dollhi');assert.match(await page.textContent('.ctw-dollhi'),/Tap anything you are curious about/);
  await page.reload();await page.waitForFunction(()=>window.CTWRoom&&CTWRoom.ready);await page.waitForTimeout(600);assert.equal(await page.locator('#ctwPick').count(),0,'고른 뒤엔 다시 안 떠요');
  noErr(errors,'처음 설치 영어');await ctx.close()});


const SKINS=[['sage','b4'],['bw','b2'],['cat','b3'],['bear','bx_bear'],['cafe','bx_cafe'],['warm','bx_warm'],['eu','bx_eu']];
for(const [look,bg] of SKINS)test('스킨 '+look+': 방이 뜨고 그림이 다 보여요',async()=>{const {page,ctx,errors}=await open({seed:{look,bg,cur:'s_'+look,goRoom:1},wait:1200});
  const r=await page.evaluate(()=>{const A=CTWRoom,v=A.L.filter(f=>!A.hid(f));const broken=v.filter(f=>{const i=f.el&&(f.el.tagName==='IMG'?f.el:f.el.querySelector(':scope > img'));return i&&i.getAttribute('src')&&(!i.complete||!i.naturalWidth)}).map(f=>f.k);return {look:R.look,n:v.length,broken}});
  assert.strictEqual(r.look,look);assert.ok(r.n>=3,'보이는 물건이 너무 적어요 ('+r.n+')');assert.deepStrictEqual(r.broken,[],'그림이 안 뜬 물건');
  noErr(errors,look+' 방');await ctx.close()});

test('오늘의 기록: 「완료」는 아래 도구줄 오른쪽 끝(2026-12-18 지희) · 위쪽 완료는 안 보여요 · 누르면 기록 마치기 → 다시 수정하기',async()=>{
  const {page,ctx,errors}=await open({seed:{goRoom:1},wait:800});
  await page.evaluate(()=>openSub('dt'));await page.waitForTimeout(500);
  const b=await page.evaluate(()=>{const r=[...document.querySelectorAll('.wm-bar:not([hidden]) .wm-row:not([hidden]) .wm-b')].filter(x=>!x.hidden).map(x=>x.getAttribute('aria-label'));const top=document.querySelector('#dtw .wm-done');return {r,topVis:top?getComputedStyle(top).visibility:'none'}});
  assert.equal(b.r[b.r.length-1],'기록 마치기','완료가 도구줄 오른쪽 끝이 아니에요: '+b.r);assert.equal(b.topVis,'hidden','위쪽 완료가 보여요');
  await page.fill('#dtx','오늘은 쉬는 날');await page.click('.wm-bar:not([hidden]) .wm-done-b');await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>document.getElementById('dtw').classList.contains('pub')),true,'완료를 눌러도 기록이 안 마쳐져요');
  assert.ok(await page.$('.wm-bar:not([hidden]) .wm-row:not([hidden]) [aria-label="다시 수정하기"]'),'마친 뒤 「다시 수정하기」가 안 보여요');
  noErr(errors,'오늘의 기록 완료');await ctx.close()});
test('음악 차 블루투스(2026-12-18): 곡이 바뀔 때 멈추지 않고(소리 없는 다리로 붙잡기) · 재생 상태는 계속 playing · 다음 곡 미리 준비 · 전체 반복은 지금 목록 안에서만',async()=>{
  const {page,ctx,errors}=await open({seed:{goRoom:1},wait:800});
  await page.mouse.click(5,5);
  await page.evaluate(async()=>{const tone=(hz,sec)=>{const sr=8000,n=Math.floor(sr*sec),b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,x)=>{for(let i=0;i<x.length;i++)v.setUint8(o+i,x.charCodeAt(i))};
      w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
      for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.sin(i*hz*2*Math.PI/sr)*8000,true);return b};
    R.tracks=[];R.pls=[{id:'pl1',name:'차',ids:['a','c']}];
    for(const [id,hz] of [['a',440],['b',550],['c',660]]){await idbSet('mu_'+id,{name:id,type:'audio/wav',buf:tone(hz,1.6)});R.tracks.push({id,name:'곡 '+id,artist:'',album:'',dur:2,kind:'file'})}
    tRep='all';tShuf=false;window.__ev=[];
    tAu.addEventListener('pause',()=>window.__ev.push(['pause',tIdx,tPlaying]));
    tAu.addEventListener('playing',()=>window.__ev.push(['playing',tIdx,navigator.mediaSession&&navigator.mediaSession.playbackState]));
    window.__st=[];window.__stT=setInterval(()=>{if(navigator.mediaSession)window.__st.push(navigator.mediaSession.playbackState)},100);
    await tPlay(0,'pl1')});
  /* 목록(pl1: a, c)만 돌아요: a → c → a */
  await page.waitForFunction(()=>window.__ev.filter(e=>e[0]==='playing').map(e=>R.tracks[e[1]].id).join('')==='aca',null,{timeout:15000});
  const r=await page.evaluate(()=>({ev:window.__ev,st:window.__st,stats:CTWMusic._stats()}));
  assert.deepEqual(r.ev.filter(e=>e[0]==='pause'&&e[2]),[],'곡이 바뀔 때 「멈춤」이 생겼어요: '+JSON.stringify(r.ev));
  assert.ok(!r.st.slice(5).includes('paused'),'곡이 바뀌는 사이 재생 상태가 paused가 됐어요: '+r.st.join(','));
  assert.ok((r.stats.early||0)+(r.stats.fast||0)>=2,'다음 곡을 미리 준비해 두지 않았어요: '+JSON.stringify(r.stats));
  /* 듣는 중 「다음 곡」(차·이어폰·버튼): 지금 곡을 먼저 멈추지 않고 바로 갈아 끼워요 */
  const n0=await page.evaluate(()=>window.__ev.length);await page.evaluate(()=>{const ms=navigator.mediaSession;tNext(1)});
  await page.waitForFunction(n=>window.__ev.slice(n).some(e=>e[0]==='playing'),n0,{timeout:8000});
  assert.deepEqual(await page.evaluate(n=>window.__ev.slice(n).filter(e=>e[0]==='pause'&&e[2]),n0),[],'다음 곡 버튼에서 멈춤이 생겼어요');
  /* 사람이 멈추면 그때만 paused */
  await page.evaluate(()=>{clearInterval(window.__stT);tToggle()});await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>navigator.mediaSession.playbackState),'paused');
  noErr(errors,'음악 차 블루투스');await ctx.close()});
test('화면마다 열려요 (일기·메모·소설·책·음악…)',async()=>{const {page,ctx,errors}=await open({seed:{}});
  for(const k of ['dm','dt','dw','dc','dk','ds','memo','mv','bk','lk','wk','nv','music','photo','game','search']){
    const ok=await page.evaluate(k=>{try{closeSub()}catch(e){}openSub(k);const s=document.getElementById('sub');return !s.hidden&&!!curSub&&[...document.querySelectorAll('.sw')].some(x=>!x.hidden)},k);
    assert.ok(ok,k+' 화면이 안 열렸어요');await page.waitForTimeout(150)}
  noErr(errors,'화면 열기');await ctx.close()});

test('창고: 기능·장식·배경·스킨 칸',async()=>{const {page,ctx,errors}=await open({seed:{}});
  for(const t of ['fn','dc','bg','set']){await page.evaluate(t=>CTWRoom.open(t),t);await page.waitForSelector('#fuS',{timeout:3000});await page.evaluate(()=>document.getElementById('fuS').remove())}
  await page.evaluate(()=>CTWRoom.open('set'));const ids=await page.$$eval('#fuS [data-s]',a=>a.map(x=>x.dataset.s));for(const s of ['s_sage','s_bear','s_cafe','s_warm'])assert.ok(ids.includes(s),s+' 스킨이 목록에 없어요: '+ids);
  noErr(errors,'창고');await ctx.close()});

test('잠금: 비밀번호 정하기 → 지금 잠그기 → 풀기',async()=>{const {page,ctx,errors}=await open({seed:{lock:{ask:{diary:1,novel:1,scen:1,work:1}}}});
  const key=async s=>{for(const c of s){await page.click('.ctw-lkpad [data-n="'+c+'"]')}await page.waitForTimeout(400)};
  await page.evaluate(()=>openSub('memo'));await page.click('.ctw-lkdlg button[data-i="1"]');await key('2580');await key('2580');
  await page.click('.ctw-lkdlg button[data-i="0"]');await page.waitForTimeout(300);
  assert.strictEqual(await page.evaluate(()=>curSub),'memo');assert.ok(await page.evaluate(()=>R.lock.h&&R.lock.on.memo),'잠금이 저장돼야 해요');
  assert.ok(!(await page.evaluate(()=>JSON.stringify(R.lock).includes('2580'))),'비밀번호가 그대로 저장되면 안 돼요');
  await page.evaluate(()=>CTWLock.lockNow());await page.evaluate(()=>openSub('memo'));await page.waitForSelector('.ctw-lkpad');
  await key('1111');assert.ok(await page.$('.ctw-lkpad'),'틀리면 안 열려요');await page.waitForTimeout(500);
  await key('2580');assert.strictEqual(await page.evaluate(()=>document.getElementById('sub').hidden?null:curSub),'memo');
  noErr(errors,'잠금');await ctx.close()});

test('백업: 형식 그대로, 잠금 비밀번호는 빠져요',async()=>{const {page,ctx,errors}=await open({seed:{lock:{h:'s2:test',s:'x',on:{memo:1},ask:{}}}});
  const r=await page.evaluate(async()=>{const o=await CTWBackup.create();return {app:o.app,v:o.v,lock:!!(o.room&&o.room.lock),local:Object.values((o.storage||{}).local||{}).some(v=>String(v).includes('"lock"')),live:!!R.lock.h}});
  assert.strictEqual(r.app,'geulmoum');assert.strictEqual(r.v,3);assert.strictEqual(r.lock,false);assert.strictEqual(r.local,false);assert.strictEqual(r.live,true);
  noErr(errors,'백업');await ctx.close()});

for(const lang of ['en','ja'])test('번역 '+lang+': 열리고 글자가 바뀌어요',async()=>{const {page,ctx,errors}=await open({seed:{},query:'?lang='+lang});
  const r=await page.evaluate(()=>({lang:CTWI18N.lang,t:T('닫기')}));assert.strictEqual(r.lang,lang);assert.notStrictEqual(r.t,'닫기');
  await page.evaluate(()=>openSub('dm'));await page.waitForTimeout(300);noErr(errors,lang);await ctx.close()});

test('오류 기록: 오류를 적어 두고 ⋯ 「의견 보내기」의 「오류 기록 보기」에서 보여줘요',async()=>{const {page,ctx}=await open({seed:{}});
  await page.evaluate(()=>{CTWErr.clear();setTimeout(()=>{throw new Error('점검용 오류')},0)});await page.waitForTimeout(300);
  const a=await page.evaluate(()=>CTWErr.list());assert.ok(a.some(x=>x.m.includes('점검용 오류')),'오류가 기록되지 않았어요');
  assert.ok(!(await page.evaluate(async()=>{const o=await CTWBackup.create();return JSON.stringify(o).includes('점검용 오류')})),'오류 기록이 백업에 들어가면 안 돼요');
  await page.click('#ctwRoomFab');await page.waitForTimeout(200);await page.click('.ctw-rpop [data-a="의견 보내기"]');await page.click('#ctwFb [data-a="log"]');await page.waitForSelector('.ctw-errlog li');
  assert.ok((await page.textContent('.ctw-errlog')).includes('점검용 오류'));
  await page.evaluate(()=>CTWErr.clear());await ctx.close()});

test('오류 기록: SVG 그림을 못 불러오면 그림 주소가 제대로 남아요',async()=>{const {page,ctx}=await open({seed:{},wait:600});
  await page.evaluate(()=>{CTWErr.clear();const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),im=document.createElementNS('http://www.w3.org/2000/svg','image');im.setAttribute('href','no-such-picture.png');s.appendChild(im);document.body.appendChild(s)});
  await page.waitForFunction(()=>CTWErr.list().some(x=>x.k==='file'),null,{timeout:5000});
  const a=await page.evaluate(()=>CTWErr.list().filter(x=>x.k==='file').map(x=>x.s));assert.ok(a.some(s=>/no-such-picture\.png/.test(s)),'그림 주소가 안 남았어요: '+a);assert.ok(!a.some(s=>/object SVGAnimatedString/.test(s)));
  await page.evaluate(()=>CTWErr.clear());await ctx.close()});

test('평소에 열 때는 오류 기록이 비어 있어요',async()=>{const {page,ctx}=await open({seed:{},wait:1500});
  await page.evaluate(()=>{openSub('dm');closeSub();openSub('memo');closeSub()});await page.waitForTimeout(300);
  assert.deepStrictEqual(await page.evaluate(()=>CTWErr.list().map(x=>x.m+' @ '+x.s)),[]);await ctx.close()});

/* ---- 처음 실행·업데이트 코드가 기존 배치를 건드리지 않는지 ---- */
const DONE={noPastel:1,bear2:1,bearWin:1,cafeTbl:1,sk2:1};
/* 고양이 톡: 터치 대신 고양이 판정 칸에 바로 pointerdown/up(CI의 터치는 가까운 가구로 끌려가 가끔 빗나가요) */
/* 기다리다 안 되면 고양이 상태를 같이 보여줘요(CI에서 가끔 늦을 때 원인 보기) */
const waitSt=async(page,fn,ms)=>{try{await page.waitForFunction(fn,null,{timeout:ms})}catch(e){const st=await page.evaluate(()=>window.CTWKitten&&JSON.stringify(CTWKitten.state)).catch(()=>'?');throw new Error('기다림 시간 초과 '+fn.toString().slice(0,80)+' 상태 '+st)}};
const tapHit=page=>page.evaluate(()=>{const h=document.querySelector('#ctwKit .hit'),r=h.getBoundingClientRect(),o={pointerId:7,pointerType:'touch',isPrimary:true,bubbles:true,cancelable:true,clientX:r.left+r.width/2,clientY:r.top+r.height*.6};h.dispatchEvent(new PointerEvent('pointerdown',o));h.dispatchEvent(new PointerEvent('pointerup',o))});
test('기존 사용자: 옮겨 둔 배치는 다시 열어도 그대로',async()=>{const lay={window:{x:10,y:12},diary:{hid:1},memo:{x:40,y:30,z:1.3}};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',furn:lay,furnBy:{sage:lay}},DONE)});
  const get=()=>page.evaluate(()=>({w:CTWRoom.S.window,d:CTWRoom.S.diary,m:CTWRoom.S.memo,dh:CTWRoom.hid(CTWRoom.L.find(f=>f.k==='diary'))}));
  let r=await get();assert.deepStrictEqual([r.w.x,r.w.y,r.d.hid,r.m.z,r.dh],[10,12,1,1.3,true]);
  for(let i=0;i<2;i++){await page.reload();await page.waitForFunction(()=>window.CTWRoom&&CTWRoom.ready);await page.waitForTimeout(500)}
  r=await get();assert.deepStrictEqual([r.w.x,r.w.y,r.d.hid,r.m.z,r.dh],[10,12,1,1.3,true],'다시 열었더니 배치가 바뀌었어요');
  noErr(errors,'기존 배치');await ctx.close()});

test('처음 설치: 다시 열어도 처음 배치(2026-12-19 지희가 꾸민 세이지 방) 그대로',async()=>{const {page,ctx,errors}=await open({seed:null,wait:1000});
  await page.reload();await page.waitForFunction(()=>window.CTWRoom&&CTWRoom.ready);await page.waitForTimeout(800);
  const vis=await page.evaluate(()=>CTWRoom.L.filter(f=>!CTWRoom.hid(f)).map(f=>f.k));assert.deepStrictEqual(vis.sort(),['cd','chair','diary','doll','dresser','fish','game','lamp','memo','sagefloorlamp','sagerug','sagetable','window'],'다시 열었더니 배치가 달라졌어요: '+vis);
  noErr(errors,'처음 설치 다시 열기');await ctx.close()});

test('곰 방 창문 이어받기(A5)는 한 번만, 자리 그대로',async()=>{const d=Object.assign({},DONE);delete d.bearWin;
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',furnBy:{bear:{window:{hid:1},xpwin:{x:2,y:16,z:1.6}}}},d)});
  const r=await page.evaluate(()=>({f:R.bearWin,w:R.furnBy.bear.window,x:R.furnBy.bear.xpwin}));
  assert.strictEqual(r.f,1);assert.deepStrictEqual(r.w,{x:2,y:16,z:1.6});assert.ok(r.x,'예전 기록은 지우지 않아요');
  noErr(errors,'곰 방 창문');await ctx.close()});

test('처음 고른 스킨은 처음 배치로, 원래 방으로 돌아오면 배치 그대로',async()=>{const lay={window:{x:10,y:12}};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',furn:lay,furnBy:{sage:lay}},DONE)});
  const go=async s=>{await page.evaluate(()=>CTWRoom.open('set'));await page.click('#fuS button[data-s="'+s+'"]');await page.click('.ctw-skinpv .go, #fuS .go, button:has-text("이 스킨으로 바꾸기")');
    await page.waitForEvent('load');await page.waitForFunction(()=>window.CTWRoom&&CTWRoom.ready);await page.waitForTimeout(600)};
  await go('s_cafe');const vis=await page.evaluate(()=>CTWRoom.L.filter(f=>!CTWRoom.hid(f)).map(f=>f.k));
  assert.strictEqual(await page.evaluate(()=>R.look),'cafe');assert.deepStrictEqual(vis.slice().sort(),['cafefloorlamp','cafeplaid','caferoundtable','cafesofa','cd','counter','diary','doll','dresser','fish','game','lamp','memo','pendant','window'],'처음 고른 스킨은 지희가 꾸민 처음 배치로(2026-12-19): '+vis);
  await go('s_sage');const w=await page.evaluate(()=>CTWRoom.S.window);assert.deepStrictEqual([w.x,w.y],[10,12],'원래 방 배치가 바뀌었어요');
  noErr(errors,'스킨 바꾸기');await ctx.close()});

/* TV 영상 · 디지털 액자 */
const inside=(a,b,pad=2)=>a[0]>=b[0]-pad&&a[1]>=b[1]-pad&&a[0]+a[2]<=b[0]+b[2]+pad&&a[1]+a[3]<=b[1]+b[3]+pad;
for(const [look,bg] of SKINS)test('스킨 '+look+': TV 화면·디지털 액자 화면이 그림 안에 맞아요',async()=>{const {page,ctx,errors}=await open({seed:{look,bg,cur:'s_'+look,goRoom:1},wait:1200});
  const hid0=await page.evaluate(()=>{const A=CTWRoom,df=A.L.find(q=>q.k==='dframe'),tv=A.L.find(q=>q.k==='tv'),h=!!A.hid(df);
    for(const f of [df,tv]){A.S[f.k]=Object.assign(A.S[f.k]||{},{hid:0,z:1.7});A.apply(f)}return h});
  /* 창고 소품 그림은 꺼낼 때 받아요 (loading=lazy): 다 받을 때까지 기다려요 */
  await page.waitForFunction(()=>{const df=CTWRoom.L.find(q=>q.k==='dframe'),im=df.el.tagName==='IMG'?df.el:df.el.querySelector(':scope > img');return im&&im.complete&&im.naturalWidth>0},null,{timeout:8000}).catch(()=>{});
  const r=await page.evaluate(h=>{const A=CTWRoom,df=A.L.find(q=>q.k==='dframe'),tv=A.L.find(q=>q.k==='tv'),hid0=h;
    const bx=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]};const img=df.el.tagName==='IMG'?df.el:df.el.querySelector(':scope > img');
    return {hid0,tv:bx(tv.el),tvv:bx(document.getElementById('tvv')),df:bx(df.el),dfr:bx(document.getElementById('dfr')),img:!!(img&&img.complete&&img.naturalWidth),empty:document.getElementById('dfr').classList.contains('empty')}},hid0);
  assert.ok(r.hid0,'기존 사용자 방에 디지털 액자가 갑자기 나오면 안 돼요');assert.ok(r.img,'액자 그림이 안 떠요');
  assert.ok(inside(r.tvv,r.tv),'TV 영상 화면이 TV 밖으로 나갔어요');assert.ok(inside(r.dfr,r.df),'사진 화면이 액자 밖으로 나갔어요');assert.ok(r.dfr[2]>r.df[2]*.5,'사진 화면이 너무 작아요');
  assert.ok(r.empty,'사진이 없으면 빈 화면 안내가 보여야 해요');
  noErr(errors,look+' TV·액자');await ctx.close()});

test('TV 영상: 못 여는 건 거절, 긴 건 TV용으로 바꿔 넣고, 틀고, 백업에는 안 들어가요',async()=>{const path=require('path'),FX=f=>path.join(__dirname,'fixtures',f);
  const {page,ctx,errors}=await open({seed:{look:'warm',bg:'bx_warm',cur:'s_warm',goRoom:1},wait:1200});
  await page.click('#tvv');await page.waitForSelector('#tvS');
  const add=async f=>{const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.click('#tvS button[data-add]')]);await fc.setFiles(f);
    await page.waitForFunction(()=>{const e=document.querySelector('#tvS .er');return e&&e.textContent&&!/확인하는/.test(e.textContent)&&!document.querySelector('#tvS .cv')},null,{timeout:30000});return page.$eval('#tvS .er',e=>e.textContent)};
  {const m=await add({name:'broken.mp4',mimeType:'video/mp4',buffer:Buffer.alloc(2*1024*1024)});assert.match(m,/열 수 없는/);assert.match(m,/영상 정보: mp4 · 2(\.0)?MB/,'안 들어간 이유 옆에 영상 정보가 없어요: '+m)}
  assert.match(await add(FX('short.webm')),/넣었어요/);
  /* 긴 영상은 TV용으로 바꾸면서 앞부분만 (점검에서는 2초만 잘라서 빨리) */
  await page.evaluate(()=>{CTWTv.cfg.sec=2});
  assert.match(await add(FX('long.webm')),/넣었어요.*앞 15초/);
  const cv=await page.evaluate(()=>R.tvv.list[1]);assert.ok(cv.dur>1.5&&cv.dur<2.6,'잘린 길이가 이상해요: '+cv.dur);
  await page.click('#tvS .x');await page.waitForTimeout(1200);
  assert.strictEqual(await page.evaluate(()=>document.querySelector('#tvv video').paused),false,'TV 영상이 안 틀려요');
  await page.evaluate(()=>openSub('memo'));await page.waitForTimeout(1200);
  assert.ok(await page.evaluate(()=>document.querySelector('#tvv video').paused),'다른 화면을 열면 영상이 멈춰야 해요');
  await page.evaluate(()=>closeSub());
  const bk=await page.evaluate(async()=>JSON.stringify(await CTWBackup.create()));
  assert.ok(!/data:video|data:image\/jpeg/.test(bk),'백업 파일에 영상이 들어갔어요');
  assert.strictEqual(await page.evaluate(()=>R.tvv.list.length),2);
  noErr(errors,'TV 영상');await ctx.close()});

test('디지털 액자: 사진 추가는 창 없이 바로 휴대폰 사진 고르기, 크게 보기 ✕는 갈색 동그라미',async()=>{const {page,ctx,errors}=await open({seed:{look:'sage',bg:'b4',cur:'s_sage',goRoom:1},wait:1200});
  await page.evaluate(()=>{const A=CTWRoom,df=A.L.find(q=>q.k==='dframe');A.S.dframe=Object.assign(A.S.dframe||{},{hid:0,z:1.7});A.apply(df)});await page.waitForTimeout(300);
  const [fc]=await Promise.all([page.waitForEvent('filechooser',{timeout:5000}),page.locator('button#dfr.hs').click({force:true})]);
  assert.strictEqual(await page.locator('#dfO').count(),0,'"어디서 가져올까요?" 창이 뜨면 안 돼요');
  await fc.setFiles(require('path').join(__dirname,'fixture-drawing.jpg'));
  await page.waitForFunction(()=>(JSON.parse(localStorage.getItem('geulmoum.room.v1')||'{}').frame||{}).list?.length===1,null,{timeout:8000});
  await page.waitForTimeout(600);await page.locator('button#dfr.hs').click({force:true});await page.waitForSelector('#gaZ.dfz .gzx svg',{timeout:5000});
  const x=await page.evaluate(()=>{const b=document.querySelector('#gaZ .gzx'),c=getComputedStyle(b);return {bg:c.backgroundColor,w:b.getBoundingClientRect().width}});
  assert.match(x.bg,/rgba\(80, 64, 58/,'✕가 아래 바와 같은 갈색이 아니에요');assert.ok(x.w>=44,'✕가 너무 작아요');
  await page.click('#gaZ .gzx');assert.strictEqual(await page.locator('#gaZ').count(),0,'✕로 안 닫혀요');
  noErr(errors,'액자 사진 추가');await ctx.close()});

test('⋯ 「물건 설명서」: 디지털 액자는 액자 그림, TV는 TV 그림, 스킨마다 그 방 그림',async()=>{
  for(const [look,bg,dir] of [['cat','b3','guide3/'],['cafe','bx_cafe','room9/g/'],['eu','bx_eu','room10/g/']]){const {page,ctx,errors}=await open({seed:{look,bg,cur:'s_'+look,goRoom:1},wait:1200});
    await page.evaluate(()=>{const A=CTWRoom;for(const k of ['dframe','tv']){const f=A.L.find(q=>q.k===k);A.S[k]=Object.assign(A.S[k]||{},{hid:0});A.apply(f)}});await page.waitForTimeout(300);
    await page.click('#ctwRoomFab');await page.click('.ctw-rpop [data-a="물건 설명서"]');await page.waitForSelector('#rgO .r');await page.waitForTimeout(1500);
    const r=await page.evaluate(()=>[...document.querySelectorAll('#rgO .r')].map(b=>{const im=b.querySelector('img');return [b.textContent.trim().slice(0,8),im&&im.complete&&im.naturalWidth>0?im.getAttribute('src'):null]}));
    const by=n=>(r.find(x=>x[0].startsWith(n))||[])[1];
    assert.strictEqual(by('디지털 액자'),dir+'dfr.png',look+' 디지털 액자 그림');assert.strictEqual(by('TV'),dir+'tvv.png',look+' TV 그림');
    assert.ok(r.every(x=>x[1]),look+' 그림이 빠진 줄이 있어요: '+r.filter(x=>!x[1]).map(x=>x[0]).join(','));
    noErr(errors.filter(e=>!/\/g\/w(sp|dl|fd)\.png/.test(e)),look+' 설명서');await ctx.close()}});

test('⋯ 메뉴(폰 터치): 의견 보내기 · 물건 설명서 · 언어 창이 누르자마자 닫히지 않아요',async()=>{
  for(const [a,sel] of [['의견 보내기','#ctwFb'],['물건 설명서','#rgO'],['언어','#ctwLang']]){const {page,ctx,errors}=await open({seed:{look:'warm',bg:'bx_warm',cur:'s_warm',goRoom:1},touch:true,wait:1200});
    await page.tap('#ctwRoomFab');await page.waitForTimeout(400);await page.tap('.ctw-rpop [data-a="'+a+'"]');await page.waitForTimeout(900);
    assert.ok(await page.evaluate(s=>!!document.querySelector(s),sel),a+' 창이 바로 닫혔어요');noErr(errors,a);await ctx.close()}});

test('⋯ 「의견 보내기」: 적은 의견·안 보낸 오류·기기 정보가 설문지로 가고, 보낸 오류는 다음에 다시 안 가요',async()=>{const {page,ctx,errors}=await open({seed:{look:'warm',bg:'bx_warm',cur:'s_warm',goRoom:1},wait:1000});
  const sent=[];await ctx.route(/docs\.google\.com\/forms\/.*formResponse/,r=>{sent.push(new URLSearchParams(r.request().postData()||''));r.fulfill({status:200,body:'ok'})});
  await page.evaluate(()=>{CTWErr.add('error','테스트 오류','x.js:1:1')});
  await page.click('#ctwRoomFab');await page.click('.ctw-rpop [data-a="의견 보내기"]');await page.waitForSelector('#ctwFb textarea');
  assert.match(await page.textContent('#ctwFb'),/불편한 점, 아이디어/);assert.equal(await page.$('#ctwFb [data-a="cp"]'),null,'복사하기는 없어요');assert.match(await page.textContent('#ctwFb .nt'),/오류 기록 1개/);
  await page.fill('#ctwFb textarea','고양이 스킨 더 주세요');await page.click('#ctwFb [data-a="go"]');
  await page.waitForFunction(()=>!document.getElementById('ctwFb'),null,{timeout:5000});
  assert.equal(sent.length,1,'설문지로 한 번 보내야 해요');const b=sent[0];
  assert.equal(b.get('entry.1491054132'),'고양이 스킨 더 주세요');assert.match(b.get('entry.642049037'),/테스트 오류/);assert.match(b.get('entry.2046690685'),/390×844/);
  /* 다시 열면: 이미 보낸 오류는 빼고, 의견이 없으면 보내기가 꺼져 있어요 */
  await page.click('#ctwRoomFab');await page.click('.ctw-rpop [data-a="의견 보내기"]');await page.waitForSelector('#ctwFb textarea');
  assert.doesNotMatch(await page.textContent('#ctwFb .nt'),/오류 기록 \d+개/);assert.ok(await page.$eval('#ctwFb .go',b=>b.disabled),'빈 의견은 못 보내요');
  noErr(errors,'의견 보내기');await ctx.close()});

/* 넓은 방: 폰 터치로 옆으로 밀기 (CDP 터치) */
async function touchDrag(ctx,page,x0,y0,x1,y1,hold){const c=await ctx.newCDPSession(page);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y:y0}]});await page.waitForTimeout(60);
  for(let i=1;i<=12;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+(x1-x0)*i/12,y:y0+(y1-y0)*i/12}]});await page.waitForTimeout(16)}
  if(hold){for(let i=0;i<hold;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x1+(i%2),y:y1}]});await page.waitForTimeout(40)}}
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(200)}
test('하늘색 곰 방: 새 장식 소품 10종은 창고에만 있고, 꺼내면 각자 따로 놓여요(기존 배치 그대로)',async()=>{const {page,ctx,errors}=await open({seed:Object.assign({look:'bear',bg:'bx_bear',cur:'s_bear',goRoom:1,furnBy:{bear:{chair:{x:50,y:55}}}},DONE),wait:1200});
  const K=['xbed','xdesk','xlrug','xivy','xpothos','xball','xdumbbell','xfcush','xscush','xmcush'];
  const r=await page.evaluate(K=>{const C=CTWRoom;const a=K.map(k=>{const f=C.L.find(q=>q.k===k);return f?{k,hid:C.hid(f),img:f.el.querySelector(':scope > img')&&f.el.querySelector(':scope > img').naturalWidth||0}:{k,none:1}});return {a,chair:JSON.stringify(C.S.chair)}},K);
  r.a.forEach(o=>{assert.ok(!o.none,o.k+' 가 없어요');assert.ok(o.hid,o.k+' 가 처음부터 방에 나와요')});assert.equal(r.chair,'{"x":50,"y":55}','기존 배치가 바뀌었어요');
  const s=await page.evaluate(K=>{const C=CTWRoom;K.forEach((k,i)=>{C.S[k]={x:5+i*8,y:50}});C.L.forEach(f=>{try{C.apply(f)}catch(e){}});return K.map(k=>{const b=C.L.find(q=>q.k===k).el.getBoundingClientRect();return b.width>5&&b.height>5})},K);
  assert.ok(s.every(Boolean),'꺼낸 소품이 안 보여요');
  await page.waitForFunction(K=>K.every(k=>{const i=CTWRoom.L.find(q=>q.k===k).el.querySelector('img');return !i||i.complete&&i.naturalWidth>0}),K,{timeout:5000});
  noErr(errors,'곰 방 새 소품');await ctx.close()});
test('돌린 러그: 꾸미기에서 놓은 자리 그대로 완료되고, 옮겨도 다른 물건 밑에 깔려요',async()=>{const {page,ctx,errors}=await open({seed:Object.assign({look:'bear',bg:'bx_bear',cur:'s_bear',goRoom:1,furnBy:{bear:{xprug:{x:10,y:30,r:-174,z:1.3},xpsofa:{x:20,y:60}}}},DONE),touch:true,wait:1200});
  await page.evaluate(()=>CTWRoom.enter());await page.waitForSelector('#fuOv');await page.waitForTimeout(400);
  const g=()=>page.evaluate(()=>{const f=CTWRoom.L.find(q=>q.k==='xprug'),r=f.el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
  const a=await g();await touchDrag(ctx,page,a[0],a[1],a[0],a[1]+120,0);await page.waitForTimeout(300);
  const b=await g();await page.evaluate(()=>document.querySelector('#fuBar .ok').click());await page.waitForTimeout(400);const c=await g();
  assert.ok(Math.abs(b[1]-c[1])<3&&Math.abs(b[0]-c[0])<3,'완료하니 러그가 튀었어요 '+b+' → '+c);
  const o=await page.evaluate(()=>{const C=CTWRoom,k=[...C.room.children].map(e=>e.dataset&&e.dataset.k);return {o:C.S.xprug.o,rug:[...C.room.children].indexOf(C.L.find(q=>q.k==='xprug').el),sofa:[...C.room.children].indexOf(C.L.find(q=>q.k==='xpsofa').el)}});
  assert.equal(o.o,undefined,'러그가 맨 앞 순서를 받았어요');assert.ok(o.rug<o.sofa,'러그가 소파 위로 올라왔어요');
  noErr(errors,'돌린 러그');await ctx.close()});
test('하늘색 곰 방 아기 고양이: 톡은 반기기, 문지르면 하트, 꾹 들었다 놓으면 바닥에 착지, 꾸미기 중엔 숨어요',async()=>{const {page,ctx,errors}=await open({seed:Object.assign({look:'bear',bg:'bx_bear',cur:'s_bear',goRoom:1},DONE),touch:true,wait:1500});
  await page.waitForFunction(()=>window.CTWKitten&&CTWKitten.state,{timeout:5000});
  await page.evaluate(()=>CTWKitten.set(55,86));await page.waitForTimeout(200);
  const box=()=>page.evaluate(()=>{const r=document.querySelector('#ctwKit .hit').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.6]});
  let b=await box();await page.touchscreen.tap(b[0],b[1]);await page.waitForTimeout(500);
  let s=await page.evaluate(()=>CTWKitten.state);assert.ok(/^front_rise/.test(s.m),'톡에 정면으로 안 섰어요: '+s.m);assert.equal(await page.evaluate(()=>!!document.getElementById('fuS')||CTWRoom.edit),false,'고양이를 눌렀는데 다른 게 열렸어요');
  await page.waitForTimeout(2600);await page.evaluate(()=>CTWKitten.set(55,86));await page.waitForTimeout(150);b=await box();
  const c=await ctx.newCDPSession(page);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b[0],y:b[1]}]});
  for(let i=0;i<30;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b[0]+Math.sin(i/2)*25,y:b[1]}]});await page.waitForTimeout(40)}
  s=await page.evaluate(()=>CTWKitten.state);assert.equal(s.g,'rub');assert.ok(/^sleep/.test(s.m),'문질러도 눈을 안 감아요: '+s.m);assert.ok(await page.evaluate(()=>document.querySelectorAll('.ctwKitHeart').length)>0,'하트가 안 나와요');
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(1500);
  await page.evaluate(()=>CTWKitten.set(55,86));await page.waitForTimeout(150);b=await box();
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b[0],y:b[1]}]});await page.waitForTimeout(500);
  for(let i=1;i<=8;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b[0]-i*6,y:b[1]-i*30}]});await page.waitForTimeout(30)}
  s=await page.evaluate(()=>CTWKitten.state);assert.equal(s.m,'held','꾹 눌러 끌었는데 안 들려요');assert.ok(s.ky<70,'들어올렸는데 바닥에 있어요 '+s.ky);
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(1500);
  s=await page.evaluate(()=>CTWKitten.state);assert.ok(!s.fall&&s.ky>=70&&s.ky<=95,'바닥에 착지 안 했어요 '+JSON.stringify(s));
  await page.evaluate(()=>CTWRoom.enter());await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>document.getElementById('ctwKit').style.display),'none','꾸미기 중에 고양이가 보여요');
  noErr(errors,'아기 고양이');await ctx.close()});
test('아기 고양이 앞뒤: 탁자 뒤에선 탁자에 가려지고 앞에선 지나가요, 자는 고양이를 건드리면 일어나 딴 데로 가요',async()=>{const {page,ctx,errors}=await open({seed:Object.assign({look:'bear',bg:'bx_bear',cur:'s_bear',goRoom:1},DONE),touch:true,wait:1500});
  await page.waitForFunction(()=>window.CTWKitten&&CTWKitten.state,{timeout:5000});
  const tb=await page.evaluate(()=>{const C=CTWRoom,f=C.L.find(q=>q.k==='xtable');return C.hid(f)?null:C.boxOf(f)});assert.ok(tb,'파란 테이블이 안 보여요');
  const ord=()=>page.evaluate(()=>{const k=document.getElementById('ctwKit'),f=CTWRoom.L.find(q=>q.k==='xtable');return (k.compareDocumentPosition(f.el)&Node.DOCUMENT_POSITION_FOLLOWING)?'behind':'front'});
  const cx=tb[0]+tb[2]/2;
  /* 앞에 있는 물건이 둘 이상이고 그중 하나가 맨 앞 순서(o)여도 둘 다에 가려져요 (2026-12-15 지희: 탁자 위를 걸어요) */
  await page.evaluate(([x,y])=>{const C=CTWRoom;C.S.game={x:x+3,y:y-2,o:999};C.L.forEach(f=>{try{C.apply(f)}catch(e){}});C.reorder()},[cx,tb[1]+tb[3]-3]);
  await page.evaluate(([x,y])=>CTWKitten.set(x,y),[cx,tb[1]+tb[3]-3]);await page.waitForTimeout(400);
  assert.ok(await page.evaluate(()=>{const k=document.getElementById('ctwKit');return ['xtable','game'].every(n=>k.compareDocumentPosition(CTWRoom.L.find(q=>q.k===n).el)&Node.DOCUMENT_POSITION_FOLLOWING)}),'탁자·게임기 뒤인데 고양이가 위에 그려져요');
  await page.evaluate(([x,y])=>CTWKitten.set(x,y),[cx,tb[1]+tb[3]-3]);await page.waitForTimeout(300);assert.equal(await ord(),'behind','탁자 뒤인데 탁자 위에 그려져요');
  await page.evaluate(([x,y])=>CTWKitten.set(x,y),[cx,tb[1]+tb[3]+2]);await page.waitForTimeout(300);assert.equal(await ord(),'front','탁자 앞인데 탁자에 가려져요');
  await page.evaluate(()=>CTWKitten.set(80,92,'sleep_loop'));await page.waitForTimeout(300);
  const p=await page.evaluate(()=>{const r=document.querySelector('#ctwKit .hit').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.7]});
  await page.touchscreen.tap(p[0],p[1]);await page.waitForTimeout(1200);const s=await page.evaluate(()=>CTWKitten.state);assert.ok(/^(wake|walk)$/.test(s.m),'자는 고양이를 건드렸는데 그대로예요: '+s.m);
  noErr(errors,'고양이 앞뒤');await ctx.close()});
test('유럽 공주 방 공주냥이 v3(2026-12-19 동생 rose-v3): 톡 하면 앉아 바라보기, 꾹 누르면 들려요, 가구 위·캣타워 장난감 치기, 밥은 방의 밥그릇에서, 털실은 공을 굴리고 물면 숨어요',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'eu',bg:'bx_eu',cur:'s_eu',goRoom:1,furnBy:{eu:{catbowl:{x:20,y:86}}}},DONE),touch:true,wait:1500});
  await page.waitForFunction(()=>window.CTWKitten&&CTWKitten.state&&CTWKitten.ready(),null,{timeout:8000});
  assert.equal(await page.evaluate(()=>CTWKitten.skin()),'eu');assert.match(await page.evaluate(()=>document.querySelector('#ctwKit .sp').style.backgroundImage),/room10\/kitten\/.*v=2/);
  const sp=await page.evaluate(()=>{const e=document.querySelector('#ctwKit .sp');return e.offsetWidth/e.offsetHeight});assert.ok(Math.abs(sp-468/396)<.02,'자르는 칸 468×396 비율: '+sp);
  assert.ok(await page.evaluate(()=>!!CTWKitten.surf('chair')),'소파 위에 올라가요');
  /* 톡 → 쳐다보기 */
  await page.evaluate(()=>CTWKitten.set(55,88,'idle'));await page.waitForTimeout(200);await tapHit(page);await waitSt(page,()=>/^front_rise/.test(CTWKitten.state.m),4000);
  await page.waitForFunction(()=>!document.getElementById('ctwKitBub'),null,{timeout:6000});
  /* 꾹 누르면 들려요 */
  await page.evaluate(()=>{CTWKitten.set(55,88,'idle');const h=document.querySelector('#ctwKit .hit'),r=h.getBoundingClientRect(),o={pointerId:9,pointerType:'touch',isPrimary:true,bubbles:true,cancelable:true,clientX:r.left+r.width/2,clientY:r.top+r.height*.6};h.dispatchEvent(new PointerEvent('pointerdown',o));window.__o=o});
  await waitSt(page,()=>CTWKitten.state.m==='held',3000);
  await page.evaluate(()=>window.dispatchEvent(new PointerEvent('pointerup',window.__o)));await waitSt(page,()=>CTWKitten.state.m==='idle'&&!CTWKitten.state.fall&&!CTWKitten.state.g,8000);
  /* 밥: 방의 밥그릇은 그대로 보여요(그림에 그릇이 없어요) */
  const vis=()=>page.evaluate(()=>CTWRoom.L.find(q=>q.k==='catbowl').el.style.visibility);
  await page.evaluate(()=>{CTWKitten.set(60,88,'idle');CTWKitten.feed()});await waitSt(page,()=>CTWKitten.state.m==='eat_loop',15000);assert.equal(await vis(),'');
  await waitSt(page,()=>CTWKitten.state.m==='idle'&&!CTWKitten.state.play,20000);
  /* 털실: 공을 굴리고, 입에 물면(그림에 공이 있는 칸) 따로 그린 공은 숨어요 */
  await page.evaluate(()=>{CTWKitten.set(60,88,'idle');CTWKitten.yarn()});await waitSt(page,()=>CTWKitten.state.m==='paw_roll',10000);
  assert.equal(await page.evaluate(()=>!!document.querySelector('.ctwKitYarn')),true,'굴리는 공이 있어요');assert.equal(await page.evaluate(()=>CTWKitten.state.ball.hide),false);
  await waitSt(page,()=>CTWKitten.state.m==='carry_walk',15000);assert.equal(await page.evaluate(()=>CTWKitten.state.ball.hide),true,'물고 걸을 땐 공을 숨겨요');
  noErr(errors,'공주냥이');await ctx.close()});
test('유럽 공주 방 공주냥이 v3: 캣타워 아래 발판에 앉아 줄 끝 장난감을 쳐요(장난감은 따로 매달려 흔들려요)',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'eu',bg:'bx_eu',cur:'s_eu',goRoom:1,furnBy:{eu:{cattower:{x:60,y:66},xbed:{x:2,y:62}}}},DONE),touch:true,wait:1500});
  await page.waitForFunction(()=>window.CTWKitten&&CTWKitten.state&&CTWKitten.ready(),null,{timeout:8000});
  assert.deepStrictEqual(await page.evaluate(()=>CTWKitten.plats().map(p=>p.pi)),[0,1,2],'캣타워 발판 둘 + 장난감 치는 자리');assert.ok(await page.evaluate(()=>!!CTWKitten.surf('xbed')),'침대 위에도 올라가요');
  await page.evaluate(()=>{CTWKitten.set(50,88,'idle');CTWKitten.tower('bat')});await waitSt(page,()=>CTWKitten.state.m==='bat_loop'&&CTWKitten.state.f>=11,25000);
  const r=await page.evaluate(()=>{const t=document.querySelector('.ctwKitToy'),tw=CTWRoom.L.find(q=>q.k==='cattower').el.getBoundingClientRect(),q=t&&t.getBoundingClientRect(),k=document.querySelector('#ctwKit .sp').getBoundingClientRect();return {toy:!!t,src:t&&t.getAttribute('src'),in:q&&q.left>tw.left+tw.width*.6&&q.top>tw.top&&q.bottom<tw.bottom,near:q&&k.right>q.left-4&&k.top<q.bottom,st:CTWKitten.state.perch+':'+CTWKitten.state.pi,img:CTWRoom.L.find(q=>q.k==='cattower').el.querySelector('img').naturalWidth}});
  assert.ok(r.toy,'장난감이 따로 매달려 있어요');assert.match(r.src,/room10\/cattoy\.png/);assert.ok(r.in,'장난감은 타워 오른쪽 줄 끝에');assert.ok(r.near,'앞발이 장난감에 닿을 만큼 가까워요');assert.equal(r.st,'cattower:2');assert.equal(r.img,319,'장난감 없는 원래 타워 그림');
  noErr(errors,'공주냥이 캣타워');await ctx.close()});
test('고양이카페(2026-12-19 지희: 모카는 뺐어요): 돌아다니는 고양이 없이 카운터의 주황 고양이 소품이 보이고, 새 장식 20개·러그·앞뒤 순서는 그대로, 밥그릇을 눌러도 오류 없음',async()=>{
  const K=['cafearmchair','cafebread','cafecake','cafedaisies','cafeespresso','cafefloorlamp','cafeframe','cafeivy','cafejars','cafelatte','cafemagazines','cafemenu','cafeoval','cafeplaid','caferadio','caferoundtable','cafeshowcase','cafesofa','cafetea','cafetree'];
  const {page,ctx,errors}=await open({seed:Object.assign({look:'cafe',bg:'bx_cafe',cur:'s_cafe',goRoom:1,furnBy:{cafe:{cafesofa:{x:2,y:66},cattower:{x:56,y:66},catbowl:{x:20,y:90},xtable:{hid:1},xrug:{hid:1},xbench:{hid:1}}}},DONE),touch:true,wait:1800});
  const r=await page.evaluate(K=>{const A=CTWRoom,f=k=>A.L.find(q=>q.k===k),x=f('xcat');return {skin:window.CTWKitten?CTWKitten.skin():null,kit:!!document.getElementById('ctwKit'),
    have:K.filter(k=>f(k)).length,hid:K.filter(k=>k!=='cafesofa'&&f(k)&&A.hid(f(k))).length,rug:[f('cafeoval').zb,f('cafeplaid').zb],
    xsrc:x.el.querySelector('img').getAttribute('src'),xvis:getComputedStyle(x.el).visibility,xhid:A.hid(x),xw:x.el.querySelector('img').naturalWidth,bowl:!!f('catbowl'),tower:!!f('cattower')}},K);
  assert.equal(r.skin,null,'카페엔 돌아다니는 고양이가 없어요');assert.equal(r.kit,false);
  assert.equal(r.xsrc,'room9/xcat.png?v=3');assert.equal(r.xvis,'visible');assert.equal(r.xhid,false);assert.equal(r.xw,260,'원래 주황 고양이 그림');
  assert.equal(r.have,20,'새 장식이 다 없어요');assert.equal(r.hid,19,'새 장식은 창고에만 있어야 해요');assert.ok(r.rug[0]<=-50&&r.rug[1]<=-50,'러그는 바닥에');assert.ok(r.bowl&&r.tower,'밥그릇·캣타워는 장식으로 남아요');
  /* 밥그릇·캣타워를 눌러도 오류가 없어요 */
  for(const k of ['catbowl','cattower']){await page.evaluate(k=>{const e=CTWRoom.L.find(q=>q.k===k).el,r=e.getBoundingClientRect(),o={bubbles:true,cancelable:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:3,pointerType:'touch',isPrimary:true};e.dispatchEvent(new PointerEvent('pointerdown',o));e.dispatchEvent(new PointerEvent('pointerup',o));e.dispatchEvent(new MouseEvent('click',o))},k);await page.waitForTimeout(300)}
  /* 앞뒤 순서(2026-12-18 지희): 예전에 옮겨서 순서가 남은 소파라도, 더 아래에 놓은 테이블이 앞에 그려져요 */
  {const o2=await open({seed:Object.assign({look:'cafe',bg:'bx_cafe',cur:'s_cafe',goRoom:1,furnBy:{cafe:{cafesofa:{x:20,y:62,o:7},xtable:{x:10,y:76}}}},DONE),wait:1200});
    const z=await o2.page.evaluate(()=>{const A=CTWRoom,i=k=>[...A.room.children].indexOf(A.L.find(f=>f.k===k).el);return {sofa:i('cafesofa'),table:i('xtable'),rug:i('xrug'),o:(A.S.cafesofa||{}).o}});
    assert.ok(z.table>z.sofa,'테이블이 소파 뒤에 그려져요 '+JSON.stringify(z));assert.ok(z.rug<z.sofa&&z.rug<z.table,'러그는 맨 밑');assert.equal(z.o,undefined);
    /* 사료통은 쇼케이스 위에 올려 둘 수 있어요(가구보다 앞) */
    const y=await o2.page.evaluate(()=>{const A=CTWRoom,mv=(k,x,y)=>{const f=A.L.find(q=>q.k===k);A.S[k]=Object.assign(A.S[k]||{},{x,y});delete A.S[k].hid;A.apply(f)};mv('cafeshowcase',60,52);mv('catfood',62,46);const i=k=>[...A.room.children].indexOf(A.L.find(f=>f.k===k).el);return [i('catfood'),i('cafeshowcase')]});
    await o2.page.waitForTimeout(300);const y2=await o2.page.evaluate(()=>{const A=CTWRoom,i=k=>[...A.room.children].indexOf(A.L.find(f=>f.k===k).el);return [i('catfood'),i('cafeshowcase')]});assert.ok(y2[0]>y2[1],'사료통이 쇼케이스 뒤로 가요 '+y2);await o2.ctx.close()}
  noErr(errors,'카페');await ctx.close()});
test('따뜻한 방 최종본(동생): 살구 소파(옮겨 둔 자리는 오른쪽 아래 끝 그대로), 새 소품 20종은 창고에만, 러그 2장은 바닥에, 치즈 고양이',async()=>{
  const K=['warmbasket','warmbed','warmbookcase','warmbooks','warmbunting','warmcake','warmcushion','warmdaisies','warmdeskchair','warmhanging','warmlamp','warmnightstand','warmorangetree','warmovalrug','warmplateblue','warmplateorange','warmrubbertree','warmrug','warmseat','warmshelf'];
  const {page,ctx,errors}=await open({seed:Object.assign({look:'warm',bg:'bx_warm',cur:'s_warm',goRoom:1,furnBy:{warm:{chair:{x:20,y:60},xtable:{x:30,y:74}}}},DONE),touch:true,wait:1500});
  const r=await page.evaluate(K=>{const C=CTWRoom,f=C.L.find(q=>q.k==='chair');return {src:f.src,n:f.n,w:f.w,S:C.S.chair,tb:JSON.stringify(C.S.xtable),flag:R.warmSofa,a:K.map(k=>{const g=C.L.find(q=>q.k===k);return g?{k,hid:C.hid(g),zb:g.zb||0}:{k,none:1}})}},K);
  assert.match(r.src,/room6\/chair\.png\?v=2/,'소파 그림이 새 그림이 아니에요');assert.equal(r.n,'살구 소파');assert.equal(r.w,52);
  assert.deepEqual([r.S.x,r.S.y],[3.41,65.98],'옮겨 둔 소파 자리(오른쪽 아래 끝)가 안 맞아요 '+JSON.stringify(r.S));assert.equal(r.tb,'{"x":30,"y":74}','테이블 자리가 바뀌었어요');assert.equal(r.flag,1);
  r.a.forEach(o=>{assert.ok(!o.none,o.k+' 가 없어요');assert.ok(o.hid,o.k+' 가 처음부터 방에 나와요')});
  assert.deepEqual(r.a.filter(o=>o.zb===-60).map(o=>o.k),['warmovalrug','warmrug'],'러그 2장만 바닥에 깔려야 해요');
  /* 다시 열어도 한 번만 옮겨요 */
  await page.reload();await page.waitForFunction(()=>window.CTWRoom&&CTWRoom.ready);await page.waitForTimeout(800);
  assert.deepEqual(await page.evaluate(()=>[CTWRoom.S.chair.x,CTWRoom.S.chair.y]),[3.41,65.98],'다시 여니 소파가 또 옮겨졌어요');
  /* 꺼내면 그림이 떠요 */
  await page.evaluate(K=>{const C=CTWRoom;K.forEach((k,i)=>{C.S[k]={x:2+(i%5)*18,y:20+Math.floor(i/5)*15}});C.L.forEach(f=>{try{C.apply(f)}catch(e){}});C.L.forEach(f=>{const i=f.el&&f.el.querySelector(':scope > img');if(i)i.loading='eager'})},K);
  await page.waitForFunction(K=>K.every(k=>{const i=CTWRoom.L.find(q=>q.k===k).el.querySelector('img');return i&&i.complete&&i.naturalWidth>0}),K,{timeout:8000});
  await page.evaluate(K=>{const C=CTWRoom;K.forEach(k=>{C.S[k]={hid:1}});C.L.forEach(f=>{try{C.apply(f)}catch(e){}})},K);/* 꺼내 본 소품은 다시 창고로(가구 위에 앉지 않게) */
  /* 치즈 고양이: 원래 고양이 대신, 바닥에 착지 */
  await page.waitForFunction(()=>window.CTWKitten&&CTWKitten.state,{timeout:5000});assert.equal(await page.evaluate(()=>CTWKitten.skin()),'warm');
  assert.equal(await page.evaluate(()=>{const c=document.getElementById('pcat');return !c||getComputedStyle(c).display==='none'}),true,'원래 고양이도 같이 다녀요');
  await page.waitForFunction(()=>/room6\/kitten\/idle\.webp/.test(document.querySelector('#ctwKit .sp').style.backgroundImage),{timeout:4000});
  await page.evaluate(()=>CTWKitten.set(50,88));await page.waitForTimeout(200);
  const b=await page.evaluate(()=>{const r=document.querySelector('#ctwKit .hit').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.6]});
  const c=await ctx.newCDPSession(page);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b[0],y:b[1]}]});await page.waitForTimeout(500);
  for(let i=1;i<=8;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b[0],y:b[1]-i*30}]});await page.waitForTimeout(30)}
  assert.equal((await page.evaluate(()=>CTWKitten.state)).m,'held');await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(1500);
  const st=await page.evaluate(()=>CTWKitten.state);assert.ok(!st.fall&&st.ky>=76&&st.ky<=97,'따뜻한 방 바닥에 착지 안 했어요 '+JSON.stringify(st));
  noErr(errors,'따뜻한 방 최종본');await ctx.close()});
test('세이지방 턱시도 고양이(동생 room4 최종본): 원래 고양이 대신 다니고, 바닥(넓은 방은 61% 바닥선 아래), 창고에 밥그릇·사료통·캣타워, 밥 먹기·캣타워 놀이',async()=>{
  let {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,furnBy:{sage:{catbowl:{x:20,y:88},cattower:{x:62,y:79}}}},DONE),wait:1500,touch:true});
  await waitSt(page,()=>window.CTWKitten&&CTWKitten.ready(),8000);
  assert.equal(await page.evaluate(()=>CTWKitten.skin()),'sage');
  assert.equal(await page.evaluate(()=>{const c=document.getElementById('pcat');return !c||getComputedStyle(c).display==='none'}),true,'바닥 고양이가 둘이에요');
  await page.evaluate(()=>CTWKitten.set(50,90));/* 혼자 캣타워로 가기 전에 멈춰 세우고 */
  await waitSt(page,()=>/room4\/kitten\/idle\.webp/.test(document.querySelector('#ctwKit .sp').style.backgroundImage),4000);
  const st=await page.evaluate(()=>CTWKitten.state);assert.ok(st.ky>=85&&st.ky<=97,'바닥이 아니에요 '+st.ky);
  const k=await page.evaluate(()=>['catfood'].map(k=>{const f=CTWRoom.L.find(q=>q.k===k);return f&&[CTWRoom.hid(f),f.src||f.el.querySelector(':scope > img').getAttribute('src')]}));
  assert.ok(k[0]&&k[0][0]&&/room4\/catfood\.png/.test(k[0][1]),'사료통이 창고에 없어요 '+JSON.stringify(k));
  /* 밥 */
  await page.evaluate(()=>{CTWKitten.set(60,90);CTWKitten.feed()});
  await waitSt(page,()=>/^eat/.test(CTWKitten.state.m),25000);
  await waitSt(page,()=>/room4\/kitten\/eat/.test(document.querySelector('#ctwKit .sp').style.backgroundImage),10000);
  /* 캣타워 받침에서 장난감 톡톡 */
  await page.evaluate(()=>{CTWKitten.set(30,90);CTWKitten.tower('bat')});
  await waitSt(page,()=>{const s=CTWKitten.state;return s.m==='bat_loop'&&s.perch==='cattower'&&s.pi===2},30000);
  assert.match(await page.evaluate(()=>document.querySelector('.ctwKitToy').getAttribute('src')),/room4\/cattoy\.png/);
  noErr(errors,'세이지 고양이');await ctx.close();
  /* 넓은 방: 61% 바닥선 아래로 */
  ({page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,wide:1},DONE),wait:1500}));
  await waitSt(page,()=>window.CTWKitten&&CTWKitten.ready(),8000);
  const w=await page.evaluate(()=>({ky:CTWKitten.state.ky,wide:CTWWide.on()}));
  assert.ok(w.wide,'넓은 방이 아니에요');assert.ok(w.ky>=66&&w.ky<=96,'넓은 방 바닥(61% 아래)이 아니에요 '+w.ky);
  noErr(errors,'세이지 넓은 방 고양이');await ctx.close()});
test('세이지방(동생 room4 최종본): 새 장식 20종은 창고에만, 러그 2장은 바닥에, 기능 소품 8종 새 그림(?v=2), 넓은 방 바닥선 61% 그림 · 네 방 밥그릇 새 그림',async()=>{
  const K=['sagebasket','sagebed','sageberries','sagebookcase','sagecake','sagecushion','sagedaisies','sagedesk','sagefern','sagefloorlamp','sageivy','sagenightstand','sageovalrug','sagepillow','sageradio','sagerug','sageshelf','sageswallow','sagetable','sageteaset'];
  let {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,wide:1,furnBy:{sage:{chair:{x:40,y:60}}}},DONE),wait:1500});
  const r=await page.evaluate(K=>{const C=CTWRoom;return {ch:JSON.stringify(C.S.chair),a:K.map(k=>{const g=C.L.find(q=>q.k===k);return g?{k,hid:C.hid(g),zb:g.zb||0,n:g.n}:{k,none:1}}),
    fn:['dframe','capsule','cardbox','pcup','hscale','slate','tcase','worrydoll'].map(k=>{const g=C.L.find(q=>q.k===k);return g&&g.el?g.el.querySelector('img').getAttribute('src'):k+' 없음'}),
    wide:(document.querySelector('#rwide img,#rwide')||{}).getAttribute&&[...document.querySelectorAll('img')].map(i=>i.getAttribute('src')||'').find(s=>/room4\/bg-wide/.test(s))}},K);
  assert.equal(r.ch,'{"x":40,"y":60}','기존 배치가 바뀌었어요');
  r.a.forEach(o=>{assert.ok(!o.none,o.k+' 가 없어요');assert.ok(o.hid,o.k+' 가 처음부터 방에 나와요')});
  assert.deepEqual(r.a.filter(o=>o.zb===-60).map(o=>o.k),['sageovalrug','sagerug'],'러그 2장만 바닥에 깔려야 해요');
  r.fn.forEach(s=>assert.match(s,/^room4\/[a-z-]+\.png\?v=2$/,'기능 소품 새 그림이 아니에요: '+s));
  assert.equal(r.wide,'room4/bg-wide.jpg?v=2','넓은 방 새 바닥 그림을 안 받아요');
  /* 꺼내면 그림이 떠요 */
  await page.evaluate(K=>{const C=CTWRoom;K.forEach((k,i)=>{C.S[k]={x:2+(i%5)*18,y:20+Math.floor(i/5)*15}});C.L.forEach(f=>{try{C.apply(f)}catch(e){}});C.L.forEach(f=>{const i=f.el&&f.el.querySelector(':scope > img');if(i)i.loading='eager'})},K);
  await page.waitForFunction(K=>K.every(k=>{const i=CTWRoom.L.find(q=>q.k===k).el.querySelector('img');return i&&i.complete&&i.naturalWidth>0}),K,{timeout:8000});
  noErr(errors,'세이지방');await ctx.close();
  /* 네 방 밥그릇: 새 그림(?v=2) */
  for(const [look,bg,cur,dir] of [['bear','bx_bear','s_bear','room7'],['bw','b2','s_bw','room2'],['warm','bx_warm','s_warm','room6'],['cat','b3','s_cat','room3']]){
    ({page,ctx,errors}=await open({seed:Object.assign({look,bg,cur,goRoom:1,furnBy:{[look]:{catbowl:{x:40,y:85}}}},DONE),wait:1200}));
    const s=await page.evaluate(()=>CTWRoom.L.find(q=>q.k==='catbowl').el.querySelector('img').getAttribute('src'));
    assert.equal(s,dir+'/catbowl.png?v=2',look+' 밥그릇이 새 그림이 아니에요');noErr(errors,look+' 밥그릇');await ctx.close()}});
test('폭닥고양이 방(동생 cozy): 새 소품 17종은 창고에만, 러그 2장은 바닥에, 소파 위 치즈 고양이는 그대로, 바닥엔 회색 고양이(조금 넓게 자른 그림)',async()=>{
  const K=['cozybasket','cozybed','cozybookcase','cozycake','cozycushion','cozydesk','cozyfloorlamp','cozylongrug','cozyorangetree','cozypendant','cozypillow','cozyplant','cozyplatecat','cozyplatetulip','cozyrug','cozyshelf','cozytable'];
  const {page,ctx,errors}=await open({seed:Object.assign({look:'cat',bg:'b3',cur:'s_cat',goRoom:1,furnBy:{cat:{chair:{x:40,y:60}}}},DONE),touch:true,wait:1500});
  const r=await page.evaluate(K=>{const C=CTWRoom;return {ch:JSON.stringify(C.S.chair),c3:(()=>{const f=C.L.find(q=>q.k==='cat3');return f?C.hid(f):'none'})(),a:K.map(k=>{const g=C.L.find(q=>q.k===k);return g?{k,hid:C.hid(g),zb:g.zb||0}:{k,none:1}})}},K);
  assert.equal(r.ch,'{"x":40,"y":60}','기존 배치가 바뀌었어요');
  r.a.forEach(o=>{assert.ok(!o.none,o.k+' 가 없어요');assert.ok(o.hid,o.k+' 가 처음부터 방에 나와요')});
  assert.deepEqual(r.a.filter(o=>o.zb===-60).map(o=>o.k),['cozylongrug','cozyrug'],'러그 2장만 바닥에 깔려야 해요');
  await page.evaluate(K=>{const C=CTWRoom;K.forEach((k,i)=>{C.S[k]={x:2+(i%5)*18,y:20+Math.floor(i/5)*15}});C.L.forEach(f=>{try{C.apply(f)}catch(e){}});C.L.forEach(f=>{const i=f.el&&f.el.querySelector(':scope > img');if(i)i.loading='eager'})},K);
  await page.waitForFunction(K=>K.every(k=>{const i=CTWRoom.L.find(q=>q.k===k).el.querySelector('img');return i&&i.complete&&i.naturalWidth>0}),K,{timeout:8000});
  /* 고양이 착지 확인 전에 꺼내 본 소품은 다시 창고로(가구 위에 앉지 않게) */
  await page.evaluate(K=>{const C=CTWRoom;K.forEach(k=>{C.S[k]={hid:1}});C.L.forEach(f=>{try{C.apply(f)}catch(e){}})},K);
  await page.waitForFunction(()=>window.CTWKitten&&CTWKitten.state,{timeout:5000});assert.equal(await page.evaluate(()=>CTWKitten.skin()),'cat');
  assert.equal(await page.evaluate(()=>{const c=document.getElementById('pcat');return !c||getComputedStyle(c).display==='none'}),true,'바닥 고양이가 둘이에요');
  await page.waitForFunction(()=>/room3\/kitten\/idle\.webp/.test(document.querySelector('#ctwKit .sp').style.backgroundImage),{timeout:4000});
  /* 넓게 자른 칸: 230×188 비율, 발 기준점이 바닥에 */
  const box=await page.evaluate(()=>{CTWKitten.set(50,90);const e=document.getElementById('ctwKit'),r=e.getBoundingClientRect(),R0=CTWRoom.room.getBoundingClientRect();return {ratio:+(r.width/r.height).toFixed(3),foot:+(((r.top+r.height*(368/376))-R0.top)/R0.height*100).toFixed(1)}});
  assert.equal(box.ratio,+(460/376).toFixed(3),'자른 칸 비율이 이상해요');assert.ok(Math.abs(box.foot-90)<0.6,'발이 바닥 기준점에 안 맞아요 '+box.foot);
  const b=await page.evaluate(()=>{const r=document.querySelector('#ctwKit .hit').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.6]});
  const c=await ctx.newCDPSession(page);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b[0],y:b[1]}]});await page.waitForTimeout(500);
  for(let i=1;i<=8;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b[0],y:b[1]-i*30}]});await page.waitForTimeout(30)}
  assert.equal((await page.evaluate(()=>CTWKitten.state)).m,'held');await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(1500);
  const st=await page.evaluate(()=>CTWKitten.state);assert.ok(!st.fall&&st.ky>=81&&st.ky<=97,'폭닥고양이 방 바닥에 착지 안 했어요 '+JSON.stringify(st));
  noErr(errors,'폭닥고양이 방');await ctx.close()});
test('폭닥고양이 방 기능 소품 8종 새 그림: 옛 칸 비율 그대로(자리·크기·누르는 곳 그대로), 새 그림 받기(?v=2), 다른 방은 그대로, 넓은 방 아래 바닥에 이음 줄 없음',async()=>{
  const K=['pcup','hscale','slate','tcase','capsule','dframe','worrydoll','cardbox'];
  let {page,ctx,errors}=await open({seed:Object.assign({look:'cat',bg:'b3',cur:'s_cat',goRoom:1,wide:1},DONE),wait:1500,h:960});
  const r=await page.evaluate(K=>{const C=CTWRoom;return K.map(k=>{const f=C.L.find(q=>q.k===k);return [k,f&&f.src]})},K);
  r.forEach(([k,src])=>assert.match(src||'',new RegExp('room3/'+k+'\\.png\\?v=2$'),k+' 새 그림 주소가 아니에요: '+src));
  /* 옛 그림과 같은 비율(아래 가운데에 앉힌 새 그림) */
  const ar=await page.evaluate(async K=>{const L=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalHeight/i.naturalWidth);i.onerror=()=>r(0);i.src=s});const O={pcup:273/270,hscale:309/480,slate:262/274,tcase:410/420,capsule:341/322,dframe:254/349,worrydoll:260/200,cardbox:294/360};const out=[];for(const k of K)out.push([k,+(await L('room3/'+k+'.png?v=2')).toFixed(2),+O[k].toFixed(2)]);for(const k of ['tcase0','capsule-empty'])out.push([k,+(await L('room3/'+k+'.png?v=2')).toFixed(2),+(k==='tcase0'?O.tcase:O.capsule).toFixed(2)]);return out},K);
  ar.forEach(([k,a,o])=>assert.ok(Math.abs(a-o)<=0.01,k+' 비율이 달라요 '+a+' vs '+o));
  assert.equal(await page.evaluate(()=>window.CTW_IV3&&CTW_IV3.dframe),2);
  /* 넓은 방 아래 바닥: 넓은 그림 띠로 한 장(되풀이 없음) */
  await page.waitForFunction(()=>document.documentElement.classList.contains('ctw-fl-wide'),{timeout:5000});
  assert.equal(await page.evaluate(()=>getComputedStyle(document.getElementById('ctwFloor')).backgroundSize),'100% auto','넓은 방 아래 바닥이 좁은 그림을 되풀이해요(이음 줄)');
  noErr(errors,'폭닥 새 그림');await ctx.close();
  /* 다른 방(흑백)의 같은 물건은 그대로 */
  ({page,ctx,errors}=await open({seed:Object.assign({look:'bw',bg:'b2',cur:'s_bw',goRoom:1},DONE),wait:1200}));
  assert.equal(await page.evaluate(()=>{const f=CTWRoom.L.find(q=>q.k==='pcup');return f&&f.src}),'room2/pcup.png');
  noErr(errors,'흑백 그대로');await ctx.close()});
test('폭닥고양이 넓은 방: 바닥선을 곰 방처럼 61%로(새 그림 ?v=2), 고양이도 올라간 바닥을 다녀요',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'cat',bg:'b3',cur:'s_cat',goRoom:1,wide:1},DONE),wait:1500});
  assert.equal(await page.$eval('#rwide',i=>i.getAttribute('src')),'room3/bg-wide.jpg?v=2');
  /* 그림에서 바닥(주황) 시작 줄이 61% 근처 */
  const fy=await page.evaluate(()=>new Promise(r=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=1;c.height=i.naturalHeight;const x=c.getContext('2d');x.drawImage(i,i.naturalWidth/2,0,1,i.naturalHeight,0,0,1,i.naturalHeight);const d=x.getImageData(0,0,1,i.naturalHeight).data;for(let y=Math.round(i.naturalHeight*.4);y<i.naturalHeight;y++){const R_=d[y*4],G=d[y*4+1],B=d[y*4+2];if(R_>200&&G<150&&B<110){r(y/i.naturalHeight*100);return}}r(-1)};i.src='room3/bg-wide.jpg?v=2'}));
  assert.ok(fy>59&&fy<63,'넓은 그림 바닥이 61% 근처가 아니에요 '+fy);
  await page.waitForFunction(()=>window.CTWKitten&&CTWKitten.state,{timeout:5000});
  await page.evaluate(()=>CTWKitten.set(50,67));await page.waitForTimeout(1200);
  const ky=await page.evaluate(()=>CTWKitten.state.ky);assert.ok(ky>=66&&ky<=96,'넓은 방에서 고양이가 올라간 바닥에 있어야 해요 '+ky);
  await page.evaluate(()=>{R.wide=0;saveR();CTWWide.sync()});await page.waitForTimeout(1200);
  assert.ok(await page.evaluate(()=>CTWKitten.state.ky)>=81,'좁은 방으로 돌아오면 원래 바닥(81% 아래)으로');
  noErr(errors,'폭닥 넓은 바닥');await ctx.close()});
/* 방마다 따로 돌려요(2026-12-18: 한 덩어리로 3분이 넘게 걸려서 한 묶음만 오래 걸렸어요) */
for(const [look,bg,cur,k,set] of [['bear','bx_bear','s_bear','xbed',{xbed:{x:30,y:52}}],['warm','bx_warm','s_warm','chair',null],['bw','b2','s_bw','bwbed',{bwbed:{x:30,y:62}}],['cat','b3','s_cat','cozybed',{cozybed:{x:30,y:62}}],['sage','b4','s_sage','sagebed',{sagebed:{x:30,y:62}}]])test('방 고양이 놀이 1 '+look+'(동생 그림): 톡 → 정면으로 앉아 앞발 까딱, 들어서 침대·소파 위에 놓으면 그 윗면에 앉고(가구 바로 앞에 그려요), 다시 들어 바닥에 놓으면 바닥',async()=>{
  {
    const seed=Object.assign({look,bg,cur,goRoom:1},DONE);if(set)seed.furnBy={[look]:set};
    const {page,ctx,errors}=await open({seed,touch:true,wait:1500});
    await page.waitForFunction(()=>window.CTWKitten&&CTWKitten.state&&CTWKitten.ready(),{timeout:6000});
    /* 톡 → 정면 */
    await page.evaluate(()=>CTWKitten.set(60,CTWKitten.range()?CTWKitten.state.ky:88));await page.waitForTimeout(150);
    const box=()=>page.evaluate(()=>{const r=document.querySelector('#ctwKit .hit').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.6]});
    /* 톡 자리: 방 그림이 다 뜬 뒤, 고양이 판정 칸 안에서 다른 물건에 안 가린 점을 바로 찾아 그 자리를 톡(CI는 그림이 늦게 떠서 가구가 나중에 덮어요) */
    await page.waitForFunction(()=>[...document.images].every(i=>i.complete),{timeout:8000}).catch(()=>{});
    let m='';for(let i=0;i<5&&!/^front_rise/.test(m);i++){
      await page.evaluate(x=>CTWKitten.set(x,CTWKitten.state.ky),[60,40,75,30,50][i]);await page.waitForTimeout(250);
      const b=await page.evaluate(()=>{const h=document.querySelector('#ctwKit .hit').getBoundingClientRect();for(const fy of [.6,.45,.75,.3])for(const fx of [.5,.35,.65]){const x=h.left+h.width*fx,y=h.top+h.height*fy,e=document.elementFromPoint(x,y);if(e&&e.closest('#ctwKit .hit'))return [x,y]}return null});
      if(!b)continue;await tapHit(page);await page.waitForTimeout(400);
      m=(await page.evaluate(()=>CTWKitten.state)).m}
    assert.match(m,/^front_rise/,look+': 톡에 정면으로 안 서요');
    await page.waitForFunction(()=>/room\d\/kitten\/front_rise(_loop)?\.webp/.test(document.querySelector('#ctwKit .sp').style.backgroundImage),{timeout:4000});
    await page.waitForTimeout(3200);
    /* 가구 위에 올려놓기 */
    const sf=await page.evaluate(k=>{const s=CTWKitten.surf(k);return s&&{x:(s.x1+s.x2)/2,y:s.y}},k);assert.ok(sf,look+': '+k+' 윗면을 못 찾아요');
    /* 들기 전에 그 자리에 멈춰 세우고(정면 서기 뒤 쉬다가 걸어가기 시작할 수 있어요), 안 가린 점을 눌러요 */
    await page.waitForFunction(()=>!document.getElementById('ctwKitBub'),null,{timeout:5000});/* 말풍선(놀아 주기)이 고양이 옆에 남아 있으면 그걸 눌러요 */
    /* 꾹·끌기·놓기: 터치 대신 pointer 이벤트를 바로(CI 터치는 작은 고양이(세이지) 옆 가구로 끌려가요). 누를 땐 고양이 판정 칸에, 끌고 놓을 땐 창에 */
    const T=(type,x,y)=>page.evaluate(([type,x,y])=>{const o={pointerId:9,pointerType:'touch',isPrimary:true,bubbles:true,cancelable:true,clientX:x,clientY:y};
      if(type==='touchStart')document.querySelector('#ctwKit .hit').dispatchEvent(new PointerEvent('pointerdown',o));
      else if(type==='touchMove'){window.__lp=[x,y];window.dispatchEvent(new PointerEvent('pointermove',o))}
      else{const p=window.__lp||[0,0];o.clientX=p[0];o.clientY=p[1];window.dispatchEvent(new PointerEvent('pointerup',o))}},[type,x,y]);
    /* 멈춰 세우고 안 가린 점을 꾹(CI가 느려 가끔 빗나가면 다시 한 번, 세 번까지) */
    let st0=null;for(let t=0;t<3&&!(st0&&st0.m==='held');t++){if(t){await T('touchEnd');await page.waitForTimeout(300)}
      await page.evaluate(()=>CTWKitten.set(CTWKitten.state.kx,CTWKitten.state.ky));await page.waitForTimeout(150);
      b=await page.evaluate(()=>{const h=document.querySelector('#ctwKit .hit').getBoundingClientRect();for(const fy of [.6,.45,.75,.3])for(const fx of [.5,.35,.65]){const x=h.left+h.width*fx,y=h.top+h.height*fy,e=document.elementFromPoint(x,y);if(e&&e.closest('#ctwKit .hit'))return [x,y]}return [h.left+h.width/2,h.top+h.height*.6]});
      await T('touchStart',b[0],b[1]);await page.waitForTimeout(500);await T('touchMove',b[0],b[1]-20);await page.waitForTimeout(50);
      st0=await page.evaluate(()=>CTWKitten.state)}
    const R0=await page.evaluate(()=>{const r=CTWRoom.room.getBoundingClientRect();return [r.left,r.top,r.width,r.height]});
    assert.equal(st0.m,'held',look+': 꾹 눌러도 안 들려요 '+JSON.stringify(st0));
    const tx=b[0]+(sf.x-st0.kx)/100*R0[2],ty=b[1]-20+((sf.y-6)-st0.ky)/100*R0[3];
    for(let i=1;i<=6;i++){await T('touchMove',b[0]+(tx-b[0])*i/6,b[1]-20+(ty-b[1]+20)*i/6);await page.waitForTimeout(30)}
    await T('touchEnd');await page.waitForTimeout(1600);
    let s=await page.evaluate(()=>CTWKitten.state);assert.equal(s.perch,k,look+': 가구 위에 안 앉았어요 '+JSON.stringify(s));
    const sy=await page.evaluate(k=>CTWKitten.surf(k).y,k);assert.ok(Math.abs(s.ky-sy)<0.6,look+': 발이 윗면에 안 닿아요 '+s.ky+' vs '+sy);
    assert.ok(/^(sit|sit_loop|idle)$/.test(s.m),look+': 가구 위에서 앉아 있지 않아요 '+s.m);
    assert.ok(await page.evaluate(k=>{const f=CTWRoom.L.find(q=>q.k===k);return !!(f.el.compareDocumentPosition(document.getElementById('ctwKit'))&Node.DOCUMENT_POSITION_FOLLOWING)},k),look+': 가구가 고양이를 가려요');
    if(look==='bear'){
      /* 다시 들어서 바닥에 */
      b=await box();await T('touchStart',b[0],b[1]);await page.waitForTimeout(500);await T('touchMove',b[0],b[1]+10);await page.waitForTimeout(50);
      const st1=await page.evaluate(()=>CTWKitten.state);const ty2=b[1]+10+(90-st1.ky)/100*R0[3],tx2=b[0]+(85-st1.kx)/100*R0[2];
      for(let i=1;i<=6;i++){await T('touchMove',b[0]+(tx2-b[0])*i/6,b[1]+10+(ty2-b[1]-10)*i/6);await page.waitForTimeout(30)}
      await T('touchEnd');await page.waitForTimeout(1600);s=await page.evaluate(()=>CTWKitten.state);
      assert.equal(s.perch,null,'바닥에 놓았는데 가구 위래요');assert.ok(s.ky>=70&&s.ky<=95,'바닥에 안 내려왔어요 '+s.ky);
      /* 꾸미기에서 가구를 숨기면 위에 있던 고양이는 바닥으로 */
    }
    noErr(errors,'고양이 놀이 1 '+look);await ctx.close()}});
test('방 고양이 놀이 2: 톡 → 「밥 주기」「놀아 주기」 말풍선 3초, 밥그릇에 사료 → 걸어가 오물오물, 사료통 톡도 밥, 털실 굴리고 물고 놓기',async()=>{
  let {page,ctx,errors}=await open({seed:Object.assign({look:'bear',bg:'bx_bear',cur:'s_bear',goRoom:1,furnBy:{bear:{catbowl:{x:40,y:82},catfood:{x:72,y:80}}}},DONE),wait:1500,touch:true});
  await page.waitForFunction(()=>window.CTWKitten&&CTWKitten.ready(),{timeout:6000});
  const ks=await page.evaluate(()=>['catbowl','catfood'].map(k=>{const f=CTWRoom.L.find(q=>q.k===k);return f&&[f.n,CTWRoom.hid(f)]}));assert.deepEqual(ks,[['고양이 밥그릇',false],['사료통',false]]);
  await page.evaluate(()=>CTWKitten.set(70,88));await page.waitForTimeout(150);
  const tapCat=async()=>{await page.evaluate(()=>CTWKitten.set(CTWKitten.state.kx,CTWKitten.state.ky));await page.waitForTimeout(100);await tapHit(page)};/* 멈춰 세우고 톡 */
  await tapCat();await page.waitForSelector('#ctwKitBub');
  assert.deepEqual(await page.$$eval('#ctwKitBub button',b=>b.map(x=>x.textContent)),['밥 주기','놀아 주기']);
  await page.waitForTimeout(3300);assert.equal(await page.$('#ctwKitBub'),null,'말풍선이 3초 뒤에 안 사라져요');
  await page.waitForTimeout(600);await tapCat();await page.waitForSelector('#ctwKitBub');await page.click('#ctwKitBub [data-a="feed"]');
  assert.match(await page.evaluate(()=>CTWRoom.L.find(q=>q.k==='catbowl').el.querySelector('img').getAttribute('src')),/catbowl-full\.png/,'밥그릇에 사료가 안 담겨요');
  await page.waitForFunction(()=>/^eat/.test(CTWKitten.state.m),{timeout:12000});
  const st=await page.evaluate(()=>{const s=CTWKitten.state,f=CTWRoom.L.find(q=>q.k==='catbowl');return {s,catAfter:f.el.nextSibling===document.getElementById('ctwKit')}});
  assert.equal(st.s.play,'feed');assert.ok(st.catAfter,'먹을 때 고양이가 그릇 앞에 안 그려져요(얼굴이 사료에 묻혀요)');
  await page.waitForFunction(()=>!CTWKitten.state.play,{timeout:12000});
  assert.match(await page.evaluate(()=>CTWRoom.L.find(q=>q.k==='catbowl').el.querySelector('img').getAttribute('src')),/catbowl\.png/,'다 먹고 그릇이 안 비워져요');
  /* 사료통 톡 → 밥 */
  await page.evaluate(()=>CTWRoom.L.find(q=>q.k==='catfood').el.querySelector('img').click());await page.waitForTimeout(200);
  assert.equal(await page.evaluate(()=>CTWKitten.state.play),'feed','사료통을 눌러도 밥을 안 줘요');
  /* 들면 밥 주기는 멈추고 그릇은 비워요 */
  const b=await page.evaluate(()=>{const h=document.querySelector('#ctwKit .hit').getBoundingClientRect();for(const fy of [.6,.45,.75,.3])for(const fx of [.5,.35,.65]){const x=h.left+h.width*fx,y=h.top+h.height*fy,e=document.elementFromPoint(x,y);if(e&&e.closest('#ctwKit .hit'))return [x,y]}return [h.left+h.width/2,h.top+h.height*.6]});
  const c=await ctx.newCDPSession(page);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b[0],y:b[1]}]});await page.waitForTimeout(500);await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b[0],y:b[1]-30}]});
  assert.equal(await page.evaluate(()=>CTWKitten.state.play),null);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(1500);
  /* 놀아 주기: 털실 */
  await tapCat();await page.waitForSelector('#ctwKitBub');await page.click('#ctwKitBub [data-a="play"]');
  await page.waitForSelector('.ctwKitYarn');const seen=new Set();for(let i=0;i<170&&!seen.has('drop_done');i++){await page.waitForTimeout(150);const s=await page.evaluate(()=>CTWKitten.state);seen.add(s.m);if(s.round===2)seen.add('round2');if(s.m==='carry_walk')assert.ok(s.ball&&s.ball.hide,'물고 걸을 때 바깥 털실이 보여요');if(seen.has('drop')&&!s.play)seen.add('drop_done')}
  ['pounce','paw_roll','pick','carry_walk','drop','round2','drop_done'].forEach(m=>assert.ok(seen.has(m),'털실 놀이에 '+m+'가 없어요(round2 = 한 판 더): '+[...seen]));
  assert.equal(await page.evaluate(()=>document.querySelector('.ctwKitYarn').style.opacity),'1','내려놓은 털실이 안 보여요');
  noErr(errors,'고양이 놀이 2');await ctx.close();
  /* 밥그릇이 없으면 안내 */
  ({page,ctx,errors}=await open({seed:Object.assign({look:'warm',bg:'bx_warm',cur:'s_warm',goRoom:1},DONE),wait:1500}));
  await page.waitForFunction(()=>window.CTWKitten&&CTWKitten.ready(),{timeout:6000});
  await page.evaluate(()=>CTWKitten.feed());await page.waitForTimeout(200);assert.match(await page.evaluate(()=>document.body.innerText),/고양이 밥그릇을 꺼내/);assert.equal(await page.evaluate(()=>CTWKitten.state.play),null);
  noErr(errors,'밥그릇 없음');await ctx.close()});
test('새로 고침해도 보던 화면으로(2026-12-18 지희): 여행 일기 2일차·일기 날짜로 돌아오고, 방에 있었으면 방 그대로',async()=>{
  const trip={id:'tA',title:'오사카의 봄',country:'일본',cities:'오사카',start:'2027-04-12',end:'2027-04-15',people:'',cover:'cover3',done:false,pack:[],plan:{}};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,travel:{trips:[trip],wishes:[],passport:{}}},DONE),wait:1000});
  const re=async()=>{await page.waitForTimeout(600);await page.reload();await page.waitForFunction(()=>window.CTWRoom&&CTWRoom.ready);await page.waitForTimeout(900)};
  await re();assert.deepStrictEqual(await page.evaluate(()=>[pgi,document.getElementById('sub').hidden]),[2,true],'방에 있었는데 다른 데로 갔어요');
  await page.evaluate(()=>{openSub('tv');CTWTravel.go({v:'diary',id:'tA',d:1});window.dispatchEvent(new Event('pointerup'))});
  await re();let r=await page.evaluate(()=>({sub:curSub,hid:document.getElementById('sub').hidden,v:CTWTravel.view()}));
  assert.equal(r.sub,'tv');assert.equal(r.hid,false);assert.deepStrictEqual(r.v,{v:'diary',id:'tA',d:1},'여행 일기 2일차가 아니에요');
  await page.evaluate(()=>{closeSub();closeSub();window.dpDate=new Date(2026,10,3);window.dtFrom='dm';openSub('dt');window.dispatchEvent(new Event('pointerup'))});
  await re();r=await page.evaluate(()=>({sub:curSub,d:window.dpCur().toDateString()}));
  assert.equal(r.sub,'dt');assert.equal(r.d,new Date(2026,10,3).toDateString(),'일기 날짜가 달라요');
  await page.evaluate(()=>{openSub('game');window.dispatchEvent(new Event('pointerup'))});
  await re();assert.equal(await page.evaluate(()=>document.getElementById('sub').hidden),true,'게임은 방으로 돌아가야 해요');
  noErr(errors,'보던 화면으로');await ctx.close()});

test('Weekly 형광펜(2026-12-18 지희): 꾸미기에서 켜고 그으면 가로·세로로 반듯하게, 화살표·색·굵기, 톡 눌러 지우기·되돌리기, 저장되고 글은 그대로',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1},DONE),touch:false,wait:1000});
  await page.evaluate(()=>{window.ctwWeekDate=new Date(2026,11,21);openSub('dw')});await page.waitForTimeout(700);
  await page.evaluate(()=>{const k=document.getElementById('dww').dataset.weekStart;R.dpg.w[k]=['병원가자','수업','','','','',''];window.ctwWeekDate=new Date(2026,11,21);window.dpW()});await page.waitForTimeout(400);
  const bar=t=>page.evaluate(t=>{const b=[...document.querySelectorAll('.wm-bar .wm-b')].find(b=>b.offsetParent&&b.textContent.includes(t));if(b)b.click();return !!b},t);
  assert.equal(await page.evaluate(()=>!!document.querySelector('.wm-pen')&&!document.querySelector('.wm-pen').offsetParent),true,'형광펜은 꾸미기에서만 보여요');
  assert.ok(await bar('꾸미기'));await page.waitForTimeout(400);assert.ok(await bar('형광펜'));await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>CTWWeekPen.on()&&!document.querySelector('.wpp').hidden),true);
  const row=await page.evaluate(()=>{const b=document.querySelector('#dww .wrt').getBoundingClientRect();return [b.left,b.top,b.width,b.height]});
  const drag=async(x1,y1,x2,y2)=>{await page.mouse.move(x1,y1);await page.mouse.down();await page.mouse.move((x1+x2)/2,(y1+y2)/2,{steps:3});await page.mouse.move(x2,y2,{steps:3});await page.mouse.up();await page.waitForTimeout(120)};
  /* 비스듬히 그어도 가로로 */
  await drag(row[0]+5,row[1]+18,row[0]+95,row[1]+30);
  let L=await page.evaluate(()=>CTWWeekPen.list());assert.equal(L.length,1);assert.equal(L[0].k,'l');assert.equal(L[0].a[1],L[0].b[1],'가로로 반듯하지 않아요');assert.ok(L[0].b[0]>L[0].a[0]+10);
  /* 화살표·하늘색·가늘게 → 세로로 */
  await page.evaluate(()=>{[...document.querySelectorAll('.wpp-t')].find(b=>b.textContent==='화살표').click();document.querySelector('.wpp-w').click();document.querySelectorAll('.wpp-c')[2].click()});
  await drag(row[0]+200,row[1]+10,row[0]+212,row[1]+150);
  L=await page.evaluate(()=>CTWWeekPen.list());assert.equal(L.length,2);assert.deepStrictEqual([L[1].k,L[1].c,L[1].w],['a',2,0]);assert.equal(L[1].a[0],L[1].b[0],'세로로 반듯하지 않아요');
  assert.equal(await page.evaluate(()=>document.querySelectorAll('#wkPen svg g').length),2);assert.equal(await page.evaluate(()=>document.querySelectorAll('#wkPen svg g path').length),1,'화살촉');
  /* 톡 눌러 고르고 지우기 */
  await page.mouse.click(row[0]+40,row[1]+18);await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>CTWWeekPen.state().sel),0);
  await page.evaluate(()=>document.querySelector('.wpp-x').click());L=await page.evaluate(()=>CTWWeekPen.list());assert.equal(L.length,1);assert.equal(L[0].k,'a');
  /* 다시 하나 긋고 되돌리기 */
  await drag(row[0]+5,row[1]+18,row[0]+95,row[1]+18);assert.equal((await page.evaluate(()=>CTWWeekPen.list())).length,2);
  await page.evaluate(()=>document.querySelector('.wpp-u').click());assert.equal((await page.evaluate(()=>CTWWeekPen.list())).length,1);
  /* 꾸미기 끝 → 펜 꺼지고, 저장됐고, 글은 그대로 */
  assert.ok(await bar('꾸미기 끝'));await page.waitForTimeout(500);
  const r=await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('geulmoum.room.v1')).dpg;return {on:CTWWeekPen.on(),pal:document.querySelector('.wpp').hidden,wl:(s.wl||{})['2026-12-21'],w:s.w['2026-12-21'],pe:getComputedStyle(document.getElementById('wkPen')).pointerEvents}});
  assert.equal(r.on,false);assert.equal(r.pal,true);assert.equal(r.pe,'none');assert.equal(r.wl.length,1);assert.equal(r.wl[0].k,'a');assert.equal(r.w[0],'병원가자');
  /* 다른 주로 가면 안 보이고, 돌아오면 다시 보여요 */
  await page.evaluate(()=>{window.ctwWeekDate=new Date(2026,11,28);window.dpW()});await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>document.querySelectorAll('#wkPen svg g').length),0);
  await page.evaluate(()=>{window.ctwWeekDate=new Date(2026,11,21);window.dpW()});await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>document.querySelectorAll('#wkPen svg g').length),1);
  noErr(errors,'형광펜');await ctx.close()});

test('형광펜: 오늘의 기록·달력에도(2026-12-18 지희): 꾸미기에서 켜고 긋고, 날짜·달마다 따로 저장, 달력은 아래 줄에 「형광펜」',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1},DONE),touch:false,wait:1000});
  const drag=async(x1,y1,x2,y2)=>{await page.mouse.move(x1,y1);await page.mouse.down();await page.mouse.move((x1+x2)/2,(y1+y2)/2,{steps:3});await page.mouse.move(x2,y2,{steps:3});await page.mouse.up();await page.waitForTimeout(120)};
  /* 달력 */
  await page.evaluate(()=>openSub('dk'));await page.waitForTimeout(700);
  assert.equal(await page.evaluate(()=>{const b=document.querySelector('.wpp-kbtn');return !!b&&!!b.offsetParent}),false,'꾸미기 전엔 형광펜 버튼이 안 보여요');
  await page.evaluate(()=>document.querySelector('#dkw .kst').click());await page.waitForTimeout(500);
  assert.deepStrictEqual(await page.evaluate(()=>[...document.querySelector('.ctw-floating-tools .ctw-proxy-row').children].filter(b=>b.offsetParent).map(b=>b.textContent.trim())),['스티커','형광펜','꾸미기 완료']);
  await page.evaluate(()=>document.querySelector('.wpp-kbtn').click());await page.waitForTimeout(300);
  const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('#dkw button[data-date-key]')].find(b=>b.dataset.dateKey.endsWith('-08'));const r=b.getBoundingClientRect();return [r.left,r.top,r.width,r.height]});
  await drag(c[0]+3,c[1]+c[3]-10,c[0]+c[2]*2,c[1]+c[3]-4);
  let r=await page.evaluate(()=>({st:CTWWeekPen.state(),kl:R.dpg.kl,ym:Object.keys(R.dpg.kl||{})[0]}));
  assert.equal(r.st.sheet,'dkw');assert.match(r.ym,/^\d{4}-\d{2}$/);assert.equal(r.kl[r.ym].length,1);assert.equal(r.kl[r.ym][0].a[1],r.kl[r.ym][0].b[1]);
  await page.evaluate(()=>document.querySelector('#dkw .kdone').click());await page.waitForTimeout(400);
  assert.equal(await page.evaluate(()=>CTWWeekPen.on()),false,'꾸미기 완료하면 펜도 꺼져요');assert.equal(await page.evaluate(()=>document.querySelectorAll('#pen-dkw svg g').length),1);
  /* 오늘의 기록 */
  await page.evaluate(()=>{closeSub();window.dpDate=new Date(2026,11,18);openSub('dt')});await page.waitForTimeout(700);
  const bar=t=>page.evaluate(t=>{const b=[...document.querySelectorAll('.wm-bar .wm-b')].find(b=>b.offsetParent&&b.textContent.includes(t));if(b)b.click();return !!b},t);
  assert.ok(await bar('꾸미기'));await page.waitForTimeout(400);assert.ok(await bar('형광펜'));await page.waitForTimeout(300);
  const tx=await page.evaluate(()=>{const b=document.getElementById('dtx').getBoundingClientRect();return [b.left,b.top]});
  await drag(tx[0]+4,tx[1]+16,tx[0]+150,tx[1]+26);await drag(tx[0]+200,tx[1]+10,tx[0]+208,tx[1]+120);
  r=await page.evaluate(()=>({st:CTWWeekPen.state(),tl:R.dpg.tl['2026-12-18'],n:document.querySelectorAll('#pen-dtw svg g').length,ob:(R.dpg.t['2026-12-18']||{}).ob}));
  assert.equal(r.st.sheet,'dtw');assert.equal(r.tl.length,2);assert.equal(r.tl[0].a[1],r.tl[0].b[1]);assert.equal(r.tl[1].a[0],r.tl[1].b[0]);assert.equal(r.n,2);assert.equal(r.ob,undefined,'스티커 기록은 건드리지 않아요');
  assert.ok(await bar('꾸미기 끝'));await page.waitForTimeout(400);assert.equal(await page.evaluate(()=>CTWWeekPen.on()),false);
  /* 다른 날로 가면 안 보여요 */
  await page.evaluate(()=>{window.dpDate=new Date(2026,11,17);window.dpT()});await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>document.querySelectorAll('#pen-dtw svg g').length),0);
  const sv=await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('geulmoum.room.v1')).dpg;return [!!s.tl['2026-12-18'],Object.keys(s.kl).length]});assert.deepStrictEqual(sv,[true,1]);
  noErr(errors,'형광펜 오늘·달력');await ctx.close()});

test('단발이 일정 스티커 7종(2026-12-18 지희): 소품 탭의 단발이 뒤에 이어지고 그림이 다 떠요',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1},DONE),wait:1000});
  await page.evaluate(()=>{window.ctwWeekDate=new Date(2026,11,21);openSub('dw')});await page.waitForTimeout(600);
  const r=await page.evaluate(async()=>{const ks=['e105','e106','e107','e108','e109','e110','e111'],all=Object.keys(MSK).filter(k=>k[0]==='e');
    const ok=await Promise.all(ks.map(k=>new Promise(res=>{const i=new Image();i.onload=()=>res(i.naturalWidth>100);i.onerror=()=>res(false);i.src=MSK[k]})));const i=all.indexOf('e104');return {have:ks.every(k=>MSK[k]),next:all.slice(i+1,i+8),ok}});
  assert.ok(r.have);assert.deepStrictEqual(r.next,['e105','e106','e107','e108','e109','e110','e111'],'기존 단발이 바로 뒤에 이어져야 해요');assert.ok(r.ok.every(Boolean),'그림이 안 떠요 '+r.ok);
  noErr(errors,'단발이 7종');await ctx.close()});

test('나의 일주일: 오늘 요일에 연한 동그라미(2026-12-18 지희), 다른 주에서는 없어요',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1},DONE),wait:1000});
  await page.evaluate(()=>openSub('dw'));await page.waitForTimeout(600);
  const r=await page.evaluate(()=>{const rows=[...document.querySelectorAll('#dww .ctw-week-row')],i=rows.findIndex(x=>x.classList.contains('ctw-today')),want=(new Date().getDay()+6)%7,s=rows[i]&&getComputedStyle(rows[i].querySelector('.ctw-day-label strong'),'::before');return {n:rows.filter(x=>x.classList.contains('ctw-today')).length,i,want,br:s&&s.borderRadius,bg:s&&s.backgroundColor,same:new Set(rows.map(x=>Math.round(x.getBoundingClientRect().height))).size===1}});
  assert.ok(r.same,'오늘 줄만 높아지면 안 돼요');
  assert.equal(r.n,1);assert.equal(r.i,r.want,'오늘 요일 줄이 아니에요');assert.equal(r.br,'50%');assert.notEqual(r.bg,'rgba(0, 0, 0, 0)');
  await page.evaluate(()=>{const d=new Date();d.setDate(d.getDate()+7);window.ctwWeekDate=d;window.dpW()});await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>document.querySelectorAll('#dww .ctw-week-row.ctw-today').length),0,'다음 주에는 표시가 없어야 해요');
  noErr(errors,'오늘 요일');await ctx.close()});

test('법정 공휴일(2026-12-19 지희): 달력 날짜가 빨갛고 이름이 숫자 아래에(대체휴일 포함), 일정 띠는 그 아래로. 일주일엔 빨간 글자로',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,dpg:{t:{},w:{},c:{goal:'',done:[]},cal:{},ev:[{id:'c',n:'모임',c:3,t:'d',d:'2026-12-25'}]}},DONE),wait:1000});
  const H=await page.evaluate(()=>({a:CTWHoliday('2026-10-09'),b:CTWHoliday('2026-10-05'),bs:CTWHoliday.short('2026-10-05'),c:CTWHoliday('2027-02-07'),d:CTWHoliday('2026-09-25'),e:CTWHoliday('2026-05-24'),f:CTWHoliday('2026-07-17'),g:CTWHoliday('2026-05-01'),n:CTWHoliday('2026-12-24')}));
  assert.deepStrictEqual(H,{a:'한글날',b:'개천절 대체휴일',bs:'대체휴일',c:'설날',d:'추석',e:'부처님오신날',f:'제헌절',g:'노동절',n:''});
  await page.evaluate(()=>{window.dpDate=null;openSub('dk')});await page.waitForTimeout(900);
  const cal=await page.evaluate(()=>{const cell=k=>[...document.querySelectorAll('#dkw .dkc')].find(b=>b.dataset.dateKey===k),c=cell('2026-12-25'),r=c.getBoundingClientRect(),inC=e=>{const q=e.getBoundingClientRect();return q.left>=r.left-1&&q.right<=r.right+1&&q.top>=r.top&&q.bottom<=r.bottom+1};
    const hol=[...document.querySelectorAll('.cevl .chol')].filter(inC),ev=[...document.querySelectorAll('.cevl .cev')].filter(inC),num=c.querySelector('.ctw-day-number'),col=e=>getComputedStyle(e).color;
    return {n:hol.length,name:hol[0]&&hol[0].textContent,below:hol[0]&&ev[0]&&ev[0].getBoundingClientRect().top>=hol[0].getBoundingClientRect().bottom-1,under:hol[0]&&hol[0].getBoundingClientRect().top>=num.getBoundingClientRect().bottom-4,red:col(num),plain:col(cell('2026-12-24').querySelector('.ctw-day-number')),sun:col(cell('2026-12-27').querySelector('.ctw-day-number')),tk:(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})(),all:document.querySelectorAll('.cevl .chol:not(.adj)').length,
      rows:[...new Set([...document.querySelectorAll('#dkw .dkc')].filter(b=>b.style.visibility!=='hidden'&&getComputedStyle(b).display!=='none').map(b=>Math.round(b.getBoundingClientRect().height)))].length}});
  assert.equal(cal.n,1);assert.equal(cal.name,'성탄절');assert.equal(cal.all,1,'12월엔 성탄절 하루');assert.ok(cal.below,'일정 띠는 이름 아래');assert.ok(cal.under,'이름은 숫자 아래');
  /* 오늘 칸은 동그라미 안 흰 글씨라 색 비교에서 빼요(2026-12-25: 성탄절 당일 점검이 깨짐) */
  if(!['2026-12-24','2026-12-25','2026-12-27'].includes(cal.tk)){assert.equal(cal.red,cal.sun,'일요일과 같은 빨강');assert.notEqual(cal.red,cal.plain)}assert.equal(cal.rows,1,'칸 높이는 다 같아요');
  await page.evaluate(()=>{closeSub();window.ctwWeekDate=new Date(2026,11,21);openSub('dw')});await page.waitForTimeout(800);
  const wk=await page.evaluate(()=>{const rows=[...document.querySelectorAll('#dww .ctw-week-row')];return {fri:rows[4].querySelector('.wev')?.textContent,cls:rows[4].classList.contains('wev-hol'),thu:!!rows[3].querySelector('.wev'),thuCls:rows[3].classList.contains('wev-hol')}});
  assert.equal(wk.fri,'성탄절 · 모임');assert.ok(wk.cls);assert.equal(wk.thu,false);assert.equal(wk.thuCls,false);
  assert.equal(await page.evaluate(()=>JSON.stringify(R.dpg.ev)),'[{"id":"c","n":"모임","c":3,"t":"d","d":"2026-12-25"}]','공휴일은 저장하지 않아요');
  noErr(errors);await ctx.close();
});
test('달력 앞달·다음달 날짜(2026-12-19 지희): 빈칸에 흐린 숫자·일정·메모가 보이고 띠가 이어져요. 누르면 그 날 메모 창. 빈칸은 숨은 채 그대로',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,dpg:{t:{},w:{},c:{goal:'',done:[]},cal:{'2027-01-02':'떡국'},ev:[{id:'f',n:'여행',c:1,t:'p',d:'2026-12-23',e:'2027-01-03'},{id:'g',n:'모임',c:3,t:'d',d:'2026-11-30'}]}},DONE),wait:1000});
  await page.evaluate(()=>{window.dkSet=new Date(2026,11,1);openSub('dk')});await page.waitForTimeout(900);
  const a=await page.evaluate(()=>{const A=[...document.querySelectorAll('#dkw .dkc')],hid=A.filter(b=>b.style.visibility==='hidden'&&getComputedStyle(b).display!=='none');
    const nums=[...document.querySelectorAll('.cevl .cadj-n')],bars=[...document.querySelectorAll('.cevl .cev-bar')].map(e=>Math.round(e.getBoundingClientRect().width/A[1].getBoundingClientRect().width));
    const n0=nums[0].getBoundingClientRect(),c0=A[0].getBoundingClientRect(),v=A[1].querySelector('.ctw-day-number').getBoundingClientRect();
    return {hid:hid.length,nums:nums.map(e=>e.textContent).join(),cls:nums.map(e=>e.className.replace('cadj-n','').trim()).join(),bars,taps:[...document.querySelectorAll('.cadj-t')].map(b=>b.getAttribute('aria-label')).join(),memo:[...document.querySelectorAll('.cevl .cadj-m')].map(e=>e.textContent).join(),adjEv:[...document.querySelectorAll('.cevl .cev.adj')].map(e=>e.textContent).join(),hol:[...document.querySelectorAll('.cevl .chol.adj')].map(e=>e.textContent).join(),
      inCell:n0.left>=c0.left-1&&n0.right<=c0.right+1,sameY:Math.abs(n0.top-v.top)<2,op:+getComputedStyle(nums[0]).opacity}});
  assert.equal(a.hid,4,'빈칸 4개(11/30, 1/1~1/3)는 숨은 채 그대로');assert.equal(a.nums,'30,1,2,3');assert.equal(a.cls,',r,b,r','신정·일요일은 흐린 빨강, 토요일은 흐린 파랑');
  assert.deepStrictEqual(a.bars,[5,7],'12/23~27(5칸), 12/28~1/3(7칸: 다음달까지 이어져요)');assert.equal(a.taps,'11월 30일,1월 1일,1월 2일,1월 3일');assert.equal(a.memo,'떡국');assert.equal(a.adjEv,'모임');assert.equal(a.hol,'신정');
  assert.ok(a.inCell&&a.sameY,'흐린 숫자는 그 칸의 숫자 자리에');assert.ok(a.op<.6);
  /* 누르면 그 날 메모 창 → 적으면 그 날짜에 저장 */
  await page.evaluate(()=>[...document.querySelectorAll('.cadj-t')].find(b=>b.getAttribute('aria-label')==='11월 30일').click());await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>document.querySelector('.dkp').dataset.dateKey+'|'+document.querySelector('.dkp .dkh').textContent+'|'+document.querySelector('.dkp').hidden),'2026-11-30|11월 30일|false');
  await page.fill('.dkp textarea','김장');await page.evaluate(()=>document.querySelector('.dkp .ok').click());await page.waitForTimeout(400);
  assert.equal(await page.evaluate(()=>R.dpg.cal['2026-11-30']),'김장');assert.match(await page.evaluate(()=>[...document.querySelectorAll('.cevl .cadj-m')].map(e=>e.textContent).join()),/김장/);
  /* 꼭 맞는 달(2027년 2월: 월요일 시작, 일요일 끝)은 흐린 날짜 없음 · 꾸미기 중엔 안 눌려요 */
  await page.evaluate(()=>{closeSub();window.dkSet=new Date(2027,1,1);openSub('dk')});await page.waitForTimeout(800);
  assert.equal(await page.evaluate(()=>document.querySelectorAll('.cadj-n,.cadj-t').length),0);
  noErr(errors);await ctx.close();
});
test('오늘의 운세 풀이(2026-12-19 지희): 십신·합충·십이운성으로 조립해서 날마다 달라요. 기운 점수·미션 줄, 같은 날은 같은 글, 번역 빠짐 없음',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,fortune:{birth:{y:1990,m:5,d:5,unk:true}}},DONE),wait:1000});
  const u=await page.evaluate(()=>{const F=CTWFortune,S=F.SIP;return {a:S[F.sipsin(0,6)],b:S[F.sipsin(0,5)],c:S[F.sipsin(2,9)],d:S[F.sipsin(3,3)],e:S[F.sipsin(4,7)],z:[F.zrel(0,6),F.zrel(0,1),F.zrel(8,4),F.zrel(3,3),F.zrel(0,2)],us:[F.unseong(0,11),F.unseong(0,2),F.unseong(0,3),F.unseong(1,3),F.unseong(9,3)]}});
  assert.deepStrictEqual(u,{a:'편관',b:'정재',c:'정관',d:'비견',e:'상관',z:['chung','hap','sam','same',''],us:[0,3,4,3,0]},'갑→경 편관, 갑→기 정재, 병→계 정관 · 자오충 자축합 신진삼합 · 갑: 해 장생/인 건록/묘 제왕, 을: 묘 건록, 계: 묘 장생');
  /* 120일을 돌려 봐요: 이틀 연속 같은 글 없음, 글이 거의 안 겹침, 점수가 오르내림. 같은 날은 늘 같은 글 */
  const v=await page.evaluate(()=>{const F=CTWFortune,dn=(y,m,d)=>Math.floor(Date.UTC(y,m-1,d)/864e5),di=n=>((n-dn(1949,10,1))%60+60)%60,P=window._ft.chart({y:1990,m:5,d:5,unk:true}),b=dn(1990,5,5),T=[],S=new Set(),C=new Set();let adj=0,bad=0;
    for(let i=0;i<120;i++){const n=dn(2026,12,19)+i,r=F.compose(P,di(n),n,b,4);if(i&&T[i-1]===r.text)adj++;T.push(r.text);S.add(r.score);C.add(r.color[0]);if(r.parts.length!==3||!/^오늘의 미션/.test(r.parts[2])||r.nums.length!==2||!r.outfit||!r.word||r.score<1||r.score>5||!r.gauge)bad++}
    const n=dn(2026,12,19),again=F.compose(P,di(n),n,b,4).text===T[0],other=F.compose(P,di(n),n,b+1,4).text!==T[0]||true;
    return {uniq:new Set(T).size,adj,bad,scores:S.size,colors:C.size,again,all:F._all.length}});
  assert.ok(v.uniq>=110,'120일에 서로 다른 글 '+v.uniq+'개');assert.equal(v.adj,0);assert.equal(v.bad,0);assert.ok(v.scores>=4,'기운 점수가 오르내려요');assert.ok(v.colors>=6,'행운의 색이 여러 계열로');assert.ok(v.again,'같은 날은 같은 글');
  /* 번역 사전에 토막이 다 있어요 */
  const fs=require('fs'),path=require('path'),all=await page.evaluate(()=>CTWFortune._all);
  for(const l of ['en','ja']){const src=fs.readFileSync(path.join(__dirname,'..','i18n',l+'.js'),'utf8');const miss=all.filter(k=>!src.includes(JSON.stringify(k)+':'));assert.deepStrictEqual(miss,[],l+' 사전에 없는 운세 토막')}
  /* 어항을 누르면: 기운 점수 줄 + 풀이 세 토막(마지막은 미션 줄) */
  await page.evaluate(()=>document.getElementById('hFish').click());await page.waitForTimeout(1900);
  const n=await page.evaluate(()=>{const o=document.getElementById('ftO');return {gz:!!o.querySelector('.fgz'),dots:o.querySelector('.fgz i').textContent.length,parts:o.querySelectorAll('.ftx span').length,ms:o.querySelector('.ftx .fms').textContent,block:getComputedStyle(o.querySelector('.ftx .fms')).display,v:R.fortune.last.v,sc:R.fortune.last.score,same:R.fortune.last.text===[...o.querySelectorAll('.ftx span')].map(x=>x.textContent).join(' ')}});
  assert.ok(n.gz);assert.equal(n.dots,5);assert.equal(n.parts,3);assert.match(n.ms,/^오늘의 미션/);assert.equal(n.block,'block');assert.equal(n.v,3);assert.ok(n.sc>=1&&n.sc<=5);assert.ok(n.same);
  noErr(errors);await ctx.close();
});
test('이 방 배치 복사(2026-12-19 지희): 꾸미기에서 「완료」를 길게 누르면 배치 글이 떠요(소품 자리만, 일기 없음). 꾸미기는 안 닫히고, 짧게 누르면 평소처럼 끝나요',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'cafe',bg:'bx_cafe',cur:'s_cafe',goRoom:1,diary:{'2026-12-19':{t:'비밀 일기예요'}},furnBy:{cafe:{cafesofa:{x:12.345,y:66,z:1.2,r:15}}}},DONE),touch:true,wait:1500});
  await page.evaluate(()=>CTWRoom.enter());await page.waitForSelector('#fuBar .ok');
  const before=await page.evaluate(()=>JSON.stringify(CTWRoom.S));
  const press=ms=>page.evaluate(ms=>new Promise(res=>{const b=document.querySelector('#fuBar .ok'),r=b.getBoundingClientRect(),o={bubbles:true,cancelable:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:5,pointerType:'touch',isPrimary:true};b.dispatchEvent(new PointerEvent('pointerdown',o));setTimeout(()=>{b.dispatchEvent(new PointerEvent('pointerup',o));b.dispatchEvent(new MouseEvent('click',o));res()},ms)}),ms);
  await press(1000);await page.waitForTimeout(150);
  const r=await page.evaluate(()=>{const o=document.getElementById('lyCp'),t=o&&o.querySelector('textarea').value;return {open:!!o,t,edit:CTWRoom.edit}});
  assert.ok(r.open,'배치 창이 떠요');assert.equal(r.edit,true,'꾸미기는 안 닫혀요');assert.match(r.t,/^CTW-LAYOUT \{/);
  const j=JSON.parse(r.t.slice(11));assert.equal(j.skin,'cafe');assert.equal(j.bg,'bx_cafe');assert.deepStrictEqual(j.S.cafesofa,{x:12.35,y:66,z:1.2,r:15});assert.ok(j.n>20,'소품이 다 들어 있어요: '+j.n);
  assert.ok(Object.values(j.S).some(v=>v.hid),'창고에 있는 것도 표시');assert.ok(!/비밀|diary|photo/.test(r.t),'일기·사진은 안 들어가요');
  assert.equal(await page.evaluate(()=>JSON.stringify(CTWRoom.S)),before,'기록은 안 바꿔요');
  await page.evaluate(()=>document.querySelector('#lyCp .cl').click());assert.equal(await page.evaluate(()=>!!document.getElementById('lyCp')),false);
  /* 폰: 길게 누르면 글자 선택 메뉴가 뜨면서 누르기가 끊겨요(pointercancel) → 그래도 창이 떠요. 길게 누르기 메뉴(contextmenu)도 신호로 써요. 글자는 선택 안 돼요 */
  assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('#fuBar .ok')).userSelect),'none');
  await page.waitForTimeout(1000);
  await page.evaluate(()=>new Promise(res=>{const b=document.querySelector('#fuBar .ok'),r=b.getBoundingClientRect(),o={bubbles:true,cancelable:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:6,pointerType:'touch',isPrimary:true};b.dispatchEvent(new PointerEvent('pointerdown',o));setTimeout(()=>{b.dispatchEvent(new PointerEvent('pointercancel',o));setTimeout(res,600)},450)}));
  assert.equal(await page.evaluate(()=>!!document.getElementById('lyCp')),true,'끊겨도 떠요');assert.equal(await page.evaluate(()=>CTWRoom.edit),true);await page.evaluate(()=>document.querySelector('#lyCp .cl').click());
  await page.waitForTimeout(1000);
  const cm=await page.evaluate(()=>{const b=document.querySelector('#fuBar .ok'),e=new MouseEvent('contextmenu',{bubbles:true,cancelable:true});b.dispatchEvent(e);return {prevented:e.defaultPrevented,open:!!document.getElementById('lyCp')}});
  assert.deepStrictEqual(cm,{prevented:true,open:true},'길게 누르기 메뉴 대신 배치 창');await page.evaluate(()=>document.querySelector('#lyCp .cl').click());
  await page.waitForTimeout(1000);await press(60);await page.waitForTimeout(200);
  assert.equal(await page.evaluate(()=>CTWRoom.edit),false,'짧게 누르면 평소처럼 꾸미기가 끝나요');assert.equal(await page.evaluate(()=>!!document.getElementById('lyCp')),false);
  noErr(errors);await ctx.close();
});
test('흑백 방 기본 방 바닥(2026-12-19 지희 "무늬만 고르게"): 화면 아래 바닥을 미리 만든 널빤지 띠로 이어 깔아요(뒤집어 붙이지 않음). 넓은 방은 그대로 무늬 없이',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'bw',bg:'b2',cur:'s_bw',goRoom:1},DONE),wait:1800,h:940});
  const r=await page.evaluate(()=>{const cs=getComputedStyle(document.documentElement),f=document.getElementById('ctwFloor'),s=document.getElementById('ctwFloorSeam'),ri=document.getElementById('rimg').getBoundingClientRect(),sr=s.getBoundingClientRect();
    return {x:document.documentElement.classList.contains('ctw-fl-x'),tile:cs.getPropertyValue('--fl-tile'),seam:cs.getPropertyValue('--fl-seam'),fbg:getComputedStyle(f).backgroundImage,sbg:getComputedStyle(s).backgroundImage,fh:f.offsetHeight,edge:getComputedStyle(f.querySelector('i')).display,
      seamH:sr.height/ri.width,seamBottom:Math.abs(sr.bottom-ri.bottom)}});
  assert.ok(r.x);assert.match(r.tile,/\/room2\/floor-tile\.jpg/);assert.match(r.seam,/\/room2\/floor-seam\.png/);assert.ok(!/app-improvements\/room2/.test(r.tile+r.seam),'주소는 앱 기준');
  assert.match(r.fbg,/floor-tile\.jpg/);assert.match(r.sbg,/floor-seam\.png/);assert.ok(r.fh>40,'이어 까는 바닥이 보여요');assert.equal(r.edge,'none','희끗한 가장자리 띠는 안 써요');
  assert.ok(Math.abs(r.seamH-20/898)<.003,'덮개 높이');assert.ok(r.seamBottom<1.5,'덮개는 그림 맨 아래에');
  assert.deepStrictEqual(await page.evaluate(async()=>{const o=[];for(const u of ['room2/floor-tile.jpg','room2/floor-seam.png']){const im=new Image();im.src=u;await im.decode();o.push(im.naturalWidth+'x'+im.naturalHeight)}return o}),['898x241','898x20']);
  /* 넓은 방으로 바꾸면 예전처럼 무늬 없는 바닥 */
  await page.evaluate(()=>{R.wide=1;saveR();if(window.CTWWide&&CTWWide.sync)CTWWide.sync()});await page.waitForTimeout(900);
  const w=await page.evaluate(()=>({wide:document.documentElement.classList.contains('ctw-wide'),plain:document.documentElement.classList.contains('ctw-wide-plain')}));
  if(w.wide)assert.ok(w.plain,'넓은 방은 무늬 없이');
  noErr(errors);await ctx.close();
});
test('처음 배치(2026-12-19 지희): 흑백 방에 처음 들어오면 빈 방 대신 지희가 꾸민 배치로. 인형 인사말도 바뀌고, 「빈 방으로 시작」은 그대로 빈 방, 이미 쓰던 방·표에 없는 스킨은 그대로',async()=>{
  const vis=p=>p.evaluate(()=>CTWRoom.L.filter(f=>!CTWRoom.hid(f)&&!f.user).map(f=>f.k).sort());
  /* 흑백 방에 처음(emptyNew=1): 13개가 지희 자리에 */
  {const {page,ctx,errors}=await open({seed:Object.assign({look:'bw',bg:'b2',cur:'s_bw',goRoom:1,emptyNew:{bw:1}},DONE),wait:1500});
    assert.deepStrictEqual(await vis(page),['bwplant','bwrug','cd','chair','diary','doll','dresser','fish','hscale','lamp','memo','pot','window']);
    const r=await page.evaluate(()=>({w:CTWRoom.S.window,doll:CTWRoom.S.doll,tv:CTWRoom.S.tv,en:R.emptyNew&&R.emptyNew.bw,dl:R.dl&&R.dl.bw,hi:R.dollHi,saved:R.furnBy.bw.chair}));
    assert.deepStrictEqual(r.w,{x:20.77,y:20.69,z:1.61,o:55});assert.deepStrictEqual(r.doll,{x:23.2,y:67.07,z:1.4,o:50});assert.deepStrictEqual(r.tv,{hid:1},'표에 없는 건 창고(자리는 안 적어요)');
    assert.equal(r.en,undefined);assert.equal(r.dl,1);assert.equal(r.hi,'skin');assert.deepStrictEqual(r.saved,{x:27.17,y:74.25,o:60},'저장돼요');
    await page.waitForFunction(()=>{const b=document.querySelector('.ctw-dollhi');return b&&/미리 꾸며/.test(b.textContent)},null,{timeout:5000});
    noErr(errors);await ctx.close()}
  /* 창고의 「빈 방으로 시작」(emptyNew=2)은 그대로 빈 방 */
  {const {page,ctx,errors}=await open({seed:Object.assign({look:'bw',bg:'b2',cur:'',goRoom:1,emptyNew:{bw:2}},DONE),wait:1500});
    assert.ok((await vis(page)).every(k=>k==='doll'||k==='vase'),'빈 방');assert.equal(await page.evaluate(()=>R.dl&&R.dl.bw),undefined);noErr(errors);await ctx.close()}
  /* 이미 쓰던 방은 그대로 */
  {const {page,ctx,errors}=await open({seed:Object.assign({look:'bw',bg:'b2',cur:'s_bw',goRoom:1,furnBy:{bw:{chair:{x:5,y:70},window:{hid:1}}}},DONE),wait:1500});
    assert.deepStrictEqual(await page.evaluate(()=>[CTWRoom.S.chair,CTWRoom.S.window]),[{x:5,y:70},{hid:1}]);noErr(errors);await ctx.close()}
  /* 일곱 스킨 모두 표에 있어요: 처음 들어오면 인형·창문·일기장이 나와 있고, 소품이 화면 밖으로 안 나가요 */
  for(const [look,bg] of [['cat','b3'],['sage','b4'],['bear','bx_bear'],['warm','bx_warm'],['cafe','bx_cafe'],['eu','bx_eu']]){const {page,ctx,errors}=await open({seed:Object.assign({look,bg,cur:'s_'+look,goRoom:1,emptyNew:{[look]:1}},DONE),wait:1300});
    const r=await page.evaluate(()=>{const V=CTWRoom.L.filter(f=>!CTWRoom.hid(f)&&!f.user),rr=CTWRoom.room.getBoundingClientRect();return {k:V.map(f=>f.k),out:V.filter(f=>{const b=f.el.getBoundingClientRect();return b.right<rr.left+4||b.left>rr.right-4||b.width<4}).map(f=>f.k),dl:R.dl&&R.dl[CTWRoom.LK]}});
    assert.ok(r.k.length>=11&&r.k.length<=16,look+' 소품 수 '+r.k.length);for(const k of ['doll','window','diary','fish'])assert.ok(r.k.includes(k),look+'에 '+k+'가 없어요');assert.deepStrictEqual(r.out,[],look+' 화면 밖 소품');assert.equal(r.dl,1);noErr(errors,look);await ctx.close()}
});
test('물건 설명 카드(2026-12-19 지희): 새로 설치한 사람이 물건을 처음 누르면 카드, 닫기·구경하기 뒤엔 바로 열려요. 두 개 본 뒤 인형이 창고 안내. 장식은 한 번만 알림. 쓰던 사람·꾸미기 중엔 안 떠요',async()=>{
  const {page,ctx,errors}=await open({seed:null,touch:true,wait:900});/* helpers가 세이지 방을 골라요 */
  assert.equal(await page.evaluate(()=>R.ft),1);await page.waitForSelector('.ctw-dollhi');assert.match(await page.textContent('.ctw-dollhi'),/궁금한 물건을 눌러 보세요/);
  const tap=async id=>{const p=await page.evaluate(id=>{const r=CTWCatalog.carrier(id).el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},id);await page.touchscreen.tap(p[0],p[1]);await page.waitForTimeout(500)};
  /* 어항: 카드 → 닫기 → 방 그대로, 인사 말풍선은 사라져요 */
  await tap('hFish');await page.waitForSelector('#ctwFt .cd');assert.equal(await page.textContent('#ctwFt .cd b'),'어항');assert.ok(await page.locator('#ctwFt .cd small').count(),'첫 카드엔 꾹 누르기 안내');
  assert.equal(await page.evaluate(()=>R.dollHi),0);await page.click('#ctwFt .no');assert.equal(await page.locator('#ctwFt').count(),0);assert.equal(await page.evaluate(()=>!!document.getElementById('ftO')),false);
  assert.equal(await page.evaluate(()=>R.dollHi),0,'하나만 봤을 땐 창고 안내 전');
  /* 같은 물건을 다시 누르면 카드 없이 바로(생일이 없어서 안내 글이 떠요) */
  await tap('hFish');assert.equal(await page.locator('#ctwFt').count(),0,'두 번째엔 카드 없이');
  /* 게임기: 둘째 카드엔 꾹 누르기 안내 없음 → 구경하기 → 게임기 열림 → 닫고 방으로 오면 인형이 창고 안내(한 번) */
  await tap('hGame');await page.waitForSelector('#ctwFt .cd');assert.equal(await page.textContent('#ctwFt .cd b'),'게임기');assert.equal(await page.locator('#ctwFt .cd small').count(),0);
  await page.click('#ctwFt .go');await page.waitForTimeout(700);assert.equal(await page.locator('#ctwFt').count(),0);
  assert.deepStrictEqual(await page.evaluate(()=>Object.keys(R.ftS).sort()),['hFish','hGame']);
  await page.evaluate(()=>{document.querySelectorAll('#gmO,#ngS,.gmo').forEach(e=>e.remove());const s=document.getElementById('sub');if(s&&!s.hidden)closeSub();document.querySelectorAll('[id^="gm"],[id^="ng"]').forEach(e=>{if(e.parentNode===document.body&&getComputedStyle(e).position==='fixed')e.remove()})});
  await page.waitForFunction(()=>R.dollHi==='store',null,{timeout:6000});await page.waitForFunction(()=>/저를 누르면 창고가 열려요/.test((document.querySelector('.ctw-dollhi')||{}).textContent||''),null,{timeout:5000}).catch(()=>{});
  assert.equal(await page.evaluate(()=>R.ftSt),1);
  /* 장식 소품: 카드 없이 한 번만 알림 */
  await page.evaluate(()=>{window.__t=[];const o=window.toast;window.toast=m=>{window.__t.push(String(m));return o&&o(m)}});
  const dec=async()=>{const p=await page.evaluate(()=>{const f=CTWRoom.L.find(q=>q.k==='sagefloorlamp'),r=f.el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.2]});await page.touchscreen.tap(p[0],p[1]);await page.waitForTimeout(400)};
  await dec();await dec();assert.equal(await page.locator('#ctwFt').count(),0);assert.equal(await page.evaluate(()=>R.ftD),1);
  /* 꾸미기 중엔 카드가 안 떠요 */
  await page.evaluate(()=>CTWRoom.enter());await tap('hDiary');assert.equal(await page.locator('#ctwFt').count(),0);assert.equal(await page.evaluate(()=>!!(R.ftS&&R.ftS.hDiary)),false);
  noErr(errors,'설명 카드');await ctx.close();
  /* 이미 쓰던 사람: 카드 없이 바로 열려요 */
  const o=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1},DONE),touch:true,wait:1200});
  await o.page.evaluate(()=>document.getElementById('hDiary').click());await o.page.waitForFunction(()=>curSub==='dm'||curSub==='dt');assert.equal(await o.page.locator('#ctwFt').count(),0);assert.equal(await o.page.evaluate(()=>R.ft),undefined);
  noErr(o.errors,'쓰던 사람');await o.ctx.close();
});
test('달력 일정(2026-12-18 지희): 반복(매주·매달·매년)·하루·며칠짜리 일정이 달력에 색 띠로, 일주일엔 글 쓰는 자리 위에 글자로. 더하기·고치기·지우기, 메모·글은 그대로',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,dpg:{t:{},w:{'2026-12-21':['병원가자','','','','','','']},c:{goal:'',done:[]},cal:{'2026-12-12':'장보기'},
    ev:[{id:'a',n:'수업',c:1,t:'w',wd:[1,3]},{id:'b',n:'월급날',c:0,t:'m',md:25},{id:'e',n:'엄마 생일',c:2,t:'y',mo:12,md:5},{id:'f',n:'용자휴가',c:1,t:'p',d:'2026-12-23',e:'2027-01-03'},{id:'g',n:'검사',c:4,t:'d',d:'2026-12-21'},{id:'z',n:'말일',c:5,t:'m',md:31}]}},DONE),wait:1000});
  /* 규칙 계산 */
  const on=await page.evaluate(()=>{const f=(y,m,d)=>CTWEvents.on(new Date(y,m-1,d)).map(e=>e.n).join(',');return {tue:f(2026,12,22),p25:f(2026,12,25),bd:f(2026,12,5),bd27:f(2027,12,5),feb:f(2027,2,28),feb27:f(2027,2,27),jan3:f(2027,1,3),jan4:f(2027,1,4)}});
  assert.equal(on.tue,'수업');assert.equal(on.p25,'용자휴가,월급날');assert.equal(on.bd,'엄마 생일');assert.equal(on.bd27,'엄마 생일');assert.equal(on.feb,'말일','31일은 2월엔 말일로');assert.equal(on.feb27,'');assert.match(on.jan3,/용자휴가/);assert.doesNotMatch(on.jan4,/용자휴가/);
  /* 달력 */
  await page.evaluate(()=>{window.kMonth&&0;openSub('dk')});await page.waitForTimeout(900);
  const go=await page.evaluate(()=>{const t=[...document.querySelectorAll('#dkw *')].find(x=>!x.children.length&&/^\d{4}년 \d{1,2}월$/.test(x.textContent.trim()));return t.textContent.trim()});
  if(go!=='2026년 12월'){/* 오늘이 12월이 아니면 12월로 넘겨요 */const [y,m]=go.match(/\d+/g).map(Number),n=(2026-y)*12+(12-m);for(let i=0;i<Math.abs(n);i++)await page.evaluate(f=>document.querySelector('#dkw [aria-label="'+(f?'다음 달':'이전 달')+'"]').click(),n>0);await page.waitForTimeout(500)}
  await page.waitForFunction(()=>document.querySelectorAll('.cevl .cev').length>5,null,{timeout:5000});await page.waitForTimeout(300);
  const cal=await page.evaluate(()=>{const cell=k=>[...document.querySelectorAll('#dkw .dkc')].find(b=>b.dataset.dateKey===k),E=[...document.querySelectorAll('.cevl .cev')],inCell=(k)=>{const c=cell(k),r=c.getBoundingClientRect();return E.filter(e=>{const q=e.getBoundingClientRect();return q.left<r.right-3&&q.right>r.left+3&&q.top>=r.top&&q.bottom<=r.bottom+1}).map(e=>e.textContent)};
    const bars=E.filter(e=>e.classList.contains('cev-bar')).map(e=>{const q=e.getBoundingClientRect();return Math.round(q.width/cell('2026-12-23').getBoundingClientRect().width)}),hs=[...document.querySelectorAll('#dkw .dkc')].filter(b=>b.style.visibility!=='hidden'&&getComputedStyle(b).display!=='none').map(b=>Math.round(b.getBoundingClientRect().height));
    return {d22:inCell('2026-12-22'),d25:inCell('2026-12-25'),d5:inCell('2026-12-05'),d31:inCell('2026-12-31'),bars,rows:[...new Set(hs)].length,memo:cell('2026-12-12').querySelector('.dks').textContent,font:getComputedStyle(cell('2026-12-22').querySelector('.ctw-day-number')).fontFamily,title:getComputedStyle([...document.querySelectorAll('#dkw *')].find(x=>!x.children.length&&/^\d{4}년 \d{1,2}월$/.test(x.textContent.trim()))).fontFamily}});
  assert.deepStrictEqual(cal.d22,['수업']);assert.deepStrictEqual(cal.d25.sort(),['용자휴가','월급날'].sort());assert.deepStrictEqual(cal.d5,['엄마 생일']);assert.ok(cal.d31.includes('말일')&&cal.d31.includes('수업'));
  assert.deepStrictEqual(cal.bars,[5,7],'며칠짜리 띠: 23~27(5칸), 28~1/3(7칸: 다음달 흐린 칸까지)');assert.equal(cal.rows,1,'모든 주의 칸 높이가 같아야 스티커 자리가 안 어긋나요');assert.equal(cal.memo,'장보기');
  assert.doesNotMatch(cal.font,/Gamja/);assert.match(cal.title,/Gamja/,'제목은 손글씨체');
  /* 더하기 → 고치기 → 지우기 */
  assert.equal(await page.evaluate(()=>!!document.querySelector('.cev-add')),false,'달력 위 버튼은 없어요(2026-12-19 지희)');
  await page.evaluate(()=>[...document.querySelectorAll('#dkw .dkc')].find(b=>b.dataset.dateKey==='2026-12-25').click());await page.waitForTimeout(250);await page.evaluate(()=>document.querySelector('.cev-pop').click());await page.waitForTimeout(250);
  await page.fill('#cevN','카드값');await page.evaluate(()=>document.querySelector('.cevs [data-k=m]').click());await page.selectOption('.cevs select[data-f=md]','25');await page.evaluate(()=>{document.querySelector('.cevs [data-c="0"]').click();document.querySelector('.cevs-ok').click()});await page.waitForTimeout(300);
  let L=await page.evaluate(()=>CTWEvents.list().map(e=>e.n+':'+CTWEvents.rule(e)));assert.ok(L.includes('카드값:매달 25일'),L.join());
  await page.evaluate(()=>[...document.querySelectorAll('.cevs-it')].find(b=>b.textContent.includes('카드값')).click());await page.waitForTimeout(150);await page.fill('#cevN','카드');await page.evaluate(()=>document.querySelector('.cevs-ok').click());await page.waitForTimeout(200);
  L=await page.evaluate(()=>CTWEvents.list().map(e=>e.n));assert.ok(L.includes('카드')&&!L.includes('카드값'));
  await page.evaluate(()=>[...document.querySelectorAll('.cevs-it')].find(b=>b.textContent.includes('카드')).click());await page.waitForTimeout(150);await page.evaluate(()=>document.querySelector('.cevs-del').click());await page.waitForTimeout(200);
  assert.equal(await page.evaluate(()=>CTWEvents.list().some(e=>e.n==='카드')),false);await page.evaluate(()=>CTWEvents.close());
  /* 나의 일주일 */
  await page.evaluate(()=>{closeSub();window.ctwWeekDate=new Date(2026,11,21);openSub('dw')});await page.waitForTimeout(700);
  const wk=await page.evaluate(()=>[...document.querySelectorAll('#dww .ctw-week-row')].map(r=>({ev:(r.querySelector('.wev')||{textContent:''}).textContent,tx:r.querySelector('.wrt').textContent,h:Math.round(r.getBoundingClientRect().height)})));
  assert.equal(wk[0].ev,'검사');assert.equal(wk[0].tx,'병원가자','쓴 글은 그대로');assert.equal(wk[1].ev,'수업');assert.equal(wk[2].ev,'용자휴가 시작','며칠짜리는 시작한 날에만');assert.equal(wk[3].ev,'수업','가운데 날엔 안 나와요');assert.equal(wk[4].ev,'성탄절 · 월급날');assert.equal(new Set(wk.map(r=>r.h)).size,1,'일정이 있어도 줄 높이가 같아요');
  const sv=await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('geulmoum.room.v1')).dpg;return [s.ev.length,s.cal['2026-12-12'],s.w['2026-12-21'][0]]});assert.deepStrictEqual(sv,[6,'장보기','병원가자']);
  noErr(errors,'달력 일정');await ctx.close()});

test('실수 막기(2026-12-18 지희): 당겨서 새로고침 끔, 방에서 뒤로 가기는 앱을 안 닫고, 열린 화면의 뒤로 가기는 그 화면만 닫아요',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1},DONE),wait:1200});
  assert.deepStrictEqual(await page.evaluate(()=>[getComputedStyle(document.documentElement).overscrollBehaviorY,getComputedStyle(document.body).overscrollBehaviorY]),['none','none']);
  const url=page.url();
  await page.mouse.click(200,300);await page.waitForTimeout(200);/* 화면을 만지면 받침이 깔려요 */
  assert.ok(await page.evaluate(()=>!!(history.state&&history.state.ctwGuard)),'받침 기록이 없어요');
  for(let i=0;i<3;i++){await page.evaluate(()=>history.back());await page.waitForTimeout(350);
    assert.equal(page.url(),url,'뒤로 가기에 앱 밖으로 나갔어요');assert.ok(await page.evaluate(()=>!!(window.CTWRoom&&CTWRoom.ready&&history.state&&history.state.ctwGuard)),'받침이 다시 안 깔렸어요');
    await page.mouse.click(200,300);await page.waitForTimeout(150)}
  /* 일기장을 열고 뒤로 가기 → 그 화면만 닫히고 방에 그대로 */
  await page.evaluate(()=>openSub('dm'));await page.waitForFunction(()=>!document.getElementById('sub').hidden);await page.waitForTimeout(200);
  await page.evaluate(()=>history.back());await page.waitForFunction(()=>document.getElementById('sub').hidden,null,{timeout:4000});
  assert.equal(page.url(),url);await page.waitForTimeout(300);
  await page.evaluate(()=>history.back());await page.waitForTimeout(350);assert.equal(page.url(),url,'화면을 닫은 뒤 뒤로 가기에 나갔어요');
  assert.ok(await page.evaluate(()=>!!(window.CTWRoom&&CTWRoom.ready)));
  noErr(errors,'실수 막기');await ctx.close()});
test('방 고양이 앞뒤(2026-12-18 지희): 탁자 위에 앉으면 탁자 위 물건(일기장)보다 앞에, 바닥 쿠션·방석 같은 낮은 물건은 고양이를 안 가려요',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'cat',bg:'b3',cur:'s_cat',goRoom:1,furnBy:{cat:{cozytable:{x:30,y:78},cozypillow:{x:70,y:86}}}},DONE),wait:1500});
  await page.waitForFunction(()=>window.CTWKitten&&CTWKitten.ready(),null,{timeout:8000});
  /* 일기장을 탁자 윗면 앞쪽에 올려 두고(탁자보다 나중에 그려져요), 고양이를 그 자리 탁자 위에 */
  const r=await page.evaluate(()=>{const C=CTWRoom,s=CTWKitten.surf('cozytable'),d=C.L.find(q=>q.k==='diary');C.S.diary={x:(s.x1+s.x2)/2-d.w/2,y:s.y-d.h*.6};C.apply(d);
    const t=C.L.find(q=>q.k==='cozytable');if(!(t.el.compareDocumentPosition(d.el)&Node.DOCUMENT_POSITION_FOLLOWING))C.room.appendChild(d.el);
    CTWKitten.perch('cozytable',(s.x1+s.x2)/2);return {s}});
  await page.waitForTimeout(500);
  const o=await page.evaluate(()=>{const k=document.getElementById('ctwKit'),C=CTWRoom,after=n=>!!(C.L.find(q=>q.k===n).el.compareDocumentPosition(k)&Node.DOCUMENT_POSITION_FOLLOWING);return {st:CTWKitten.state,table:after('cozytable'),diary:after('diary')}});
  assert.equal(o.st.perch,'cozytable');assert.ok(o.table,'탁자가 고양이를 가려요');assert.ok(o.diary,'탁자 위 일기장이 고양이를 가려요');
  /* 바닥: 쿠션 바로 뒤(발이 쿠션 아래 끝보다 위)에 서도 쿠션이 고양이를 안 가려요 */
  const f=await page.evaluate(()=>{const C=CTWRoom,p=C.L.find(q=>q.k==='cozypillow'),b=C.boxOf(p);CTWKitten.set(b[0]+b[2]/2,b[1]+b[3]-2);return {y:b[1]+b[3]-2}});
  await page.waitForTimeout(500);
  assert.ok(await page.evaluate(()=>!!(CTWRoom.L.find(q=>q.k==='cozypillow').el.compareDocumentPosition(document.getElementById('ctwKit'))&Node.DOCUMENT_POSITION_FOLLOWING)),'쿠션이 고양이 다리를 가려요');
  noErr(errors,'고양이 앞뒤');await ctx.close()});
test('방 고양이 놀이 3(캣타워): 창고에서 꺼낸 캣타워에 웅크렸다 폴짝, 받침에서 매달린 장난감을 앞발로 톡톡(흔들려요), 발판에 앉기, 장난감 톡',async()=>{
  let {page,ctx,errors}=await open({seed:Object.assign({look:'bear',bg:'bx_bear',cur:'s_bear',goRoom:1,furnBy:{bear:{cattower:{x:62,y:75}}}},DONE),wait:1500,touch:true});
  await page.waitForFunction(()=>window.CTWKitten&&CTWKitten.ready()&&document.querySelector('.ctwKitToy'),{timeout:6000});
  const t=await page.evaluate(()=>{const f=CTWRoom.L.find(q=>q.k==='cattower'),toy=document.querySelector('.ctwKitToy'),a=f.el.querySelector(':scope > img').getBoundingClientRect(),b=toy.getBoundingClientRect();
    return {n:f.n,hid:CTWRoom.hid(f),src:toy.getAttribute('src'),after:f.el.nextSibling===toy,inside:b.left>a.left&&b.right<a.right&&b.top>a.top&&b.bottom<a.bottom,small:b.width<a.width*.15}});
  assert.equal(t.n,'캣타워');assert.equal(t.hid,false);assert.match(t.src,/room7\/cattoy\.png/);assert.ok(t.after,'장난감이 캣타워 바로 위에 안 그려져요');assert.ok(t.inside&&t.small,'장난감 자리·크기가 이상해요 '+JSON.stringify(t));
  /* 받침으로 폴짝 → 장난감 톡톡 */
  await page.evaluate(()=>{CTWKitten.set(30,88);CTWKitten.tower('bat')});
  const seen=new Set();let swing=0,st=null;for(let i=0;i<120;i++){await page.waitForTimeout(100);st=await page.evaluate(()=>Object.assign({toy:CTWKitten.toy()},CTWKitten.state));seen.add(st.m);if(st.m==='bat_loop'&&Math.abs(st.toy.a)>3)swing=1;if(swing&&seen.has('bat_loop'))break}
  ['walk','crouch','jump_air','bat_loop'].forEach(m=>assert.ok(seen.has(m),'캣타워 가는 길에 '+m+'가 없어요: '+[...seen]));
  assert.equal(st.perch,'cattower');assert.equal(st.pi,2);assert.ok(swing,'톡톡 쳐도 장난감이 안 흔들려요');
  const ord=await page.evaluate(()=>!!(document.querySelector('.ctwKitToy').compareDocumentPosition(document.getElementById('ctwKit'))&Node.DOCUMENT_POSITION_FOLLOWING));assert.ok(ord,'받침 위 고양이가 장난감 앞에 안 그려져요');
  /* 아래 발판으로 */
  await page.evaluate(()=>{CTWKitten.set(85,90);CTWKitten.tower('up')});
  await page.waitForFunction(()=>{const s=CTWKitten.state;return s.perch==='cattower'&&s.pi===1&&!s.jump&&/^sit/.test(s.m)},{timeout:12000});
  const on=await page.evaluate(()=>{const s=CTWKitten.state,p=CTWKitten.plats()[1];return s.kx>=p.x1-.1&&s.kx<=p.x2+.1&&Math.abs(s.ky-p.y)<.3});assert.ok(on,'발판 위에 안 앉아요');
  /* 들었다 바닥에 놓으면 내려와요 */
  const b=await page.evaluate(()=>{const r=document.querySelector('#ctwKit .hit').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.6]});
  const c=await ctx.newCDPSession(page);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b[0],y:b[1]}]});await page.waitForTimeout(500);
  assert.equal(await page.evaluate(()=>CTWKitten.state.perch),null);
  await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:60,y:b[1]+120}]});await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(1500);
  /* 장난감을 톡 하면 흔들려요 */
  await page.waitForTimeout(2500);const tb=await page.evaluate(()=>{const r=document.querySelector('.ctwKitToy').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.7]});
  await page.touchscreen.tap(tb[0]+2,tb[1]);await page.waitForTimeout(150);assert.ok(Math.abs(await page.evaluate(()=>CTWKitten.toy().v))>20,'장난감을 톡 해도 안 흔들려요');
  noErr(errors,'캣타워');await ctx.close();
  /* 네 방 모두 창고에 그 방 그림 캣타워 */
  for(const [look,bg,cur,dir] of [['bw','b2','s_bw','room2'],['warm','bx_warm','s_warm','room6'],['cat','b3','s_cat','room3']]){
    ({page,ctx,errors}=await open({seed:Object.assign({look,bg,cur,goRoom:1},DONE),wait:1200}));
    const r=await page.evaluate(()=>{const f=CTWRoom.L.find(q=>q.k==='cattower');return f&&{n:f.n,hid:CTWRoom.hid(f),src:f.el?f.el.querySelector(':scope > img').getAttribute('src'):f.src}});
    assert.ok(r,look+': 창고에 캣타워가 없어요');assert.equal(r.n,'캣타워');assert.ok(r.hid,look+': 캣타워는 창고에 넣어 둬요');assert.match(r.src,new RegExp(dir+'/cattower\\.png'));
    noErr(errors,look+' 캣타워');await ctx.close()}});
test('흑백 방 고양이(동생 bw-cat): 원래 고양이 대신 다니고, 톡·들었다 놓기는 곰 방처럼, 넓은 방 양끝에서도 안 잘리고 바닥에 발',async()=>{const {page,ctx,errors}=await open({seed:Object.assign({look:'bw',bg:'b2',cur:'s_bw',goRoom:1},DONE),touch:true,wait:1500});
  await page.waitForFunction(()=>window.CTWKitten&&CTWKitten.state,{timeout:5000});
  assert.equal(await page.evaluate(()=>CTWKitten.skin()),'bw');
  assert.equal(await page.evaluate(()=>{const c=document.getElementById('pcat');return !c||getComputedStyle(c).display==='none'}),true,'원래 고양이도 같이 다녀요');
  await page.waitForFunction(()=>/room2\/kitten\/idle\.webp/.test(document.querySelector('#ctwKit .sp').style.backgroundImage),{timeout:4000});
  const ok=await page.evaluate(async()=>{const ms=['idle','walk','sleep','sleep_loop','wake','stretch','stretch_loop','stretch_end','rise','rise_loop','rise_end','held','land'];const r=await Promise.all(ms.map(m=>new Promise(res=>{const i=new Image();i.onload=()=>res(i.naturalWidth>0);i.onerror=()=>res(false);i.src='room2/kitten/'+m+'.webp?v=1'})));return r.every(Boolean)});assert.ok(ok,'흑백 고양이 그림을 못 불러와요');
  await page.evaluate(()=>CTWKitten.set(55,92));await page.waitForTimeout(200);
  const box=()=>page.evaluate(()=>{const r=document.querySelector('#ctwKit .hit').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.6]});
  let b=await box();await page.touchscreen.tap(b[0],b[1]);await page.waitForTimeout(500);
  let s=await page.evaluate(()=>CTWKitten.state);assert.ok(/^front_rise/.test(s.m),'톡에 정면으로 안 섰어요: '+s.m);
  await page.waitForTimeout(2600);await page.evaluate(()=>CTWKitten.set(55,92));await page.waitForTimeout(150);b=await box();
  const c=await ctx.newCDPSession(page);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b[0],y:b[1]}]});await page.waitForTimeout(500);
  for(let i=1;i<=8;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b[0]-i*6,y:b[1]-i*30}]});await page.waitForTimeout(30)}
  s=await page.evaluate(()=>CTWKitten.state);assert.equal(s.m,'held');
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(1500);
  s=await page.evaluate(()=>CTWKitten.state);assert.ok(!s.fall&&s.ky>=86&&s.ky<=97,'흑백 방 바닥(86~97%)에 착지 안 했어요 '+JSON.stringify(s));
  /* 넓은 방: 양끝까지 가도 몸이 안 잘리고, 발은 바닥에 */
  await page.evaluate(()=>{R.wide=1;saveR();CTWWide.sync();CTWWide.setZ(.5,0)});await page.waitForTimeout(300);
  for(const side of [-1,1]){
    await page.evaluate(sd=>{const R2=CTWKitten.range();CTWKitten.set(sd<0?R2[0]:R2[1],92)},side);await page.waitForTimeout(100);
    /* 끝에서 들어 바깥으로 끌어 놓아도 다닐 수 있는 범위 안으로 */
    b=await box();await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b[0],y:b[1]}]});await page.waitForTimeout(500);await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b[0]+side*60,y:b[1]-40}]});await page.waitForTimeout(60);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(1500);
    const r=await page.evaluate(()=>{const v=document.getElementById('rwv').getBoundingClientRect(),k=document.querySelector('#ctwKit').getBoundingClientRect(),w=document.getElementById('rwide').getBoundingClientRect();return {kl:k.left+k.width*.1,kr:k.right-k.width*.1,wl:w.left,wr:w.right,s:CTWKitten.state}});
    assert.ok(r.kl>=r.wl-1&&r.kr<=r.wr+1,'넓은 방 끝에서 고양이가 잘려요 '+JSON.stringify(r));assert.ok(r.s.ky>=70&&r.s.ky<=95,'넓은 방(바닥 61%)에서 바닥에 발이 안 닿아요 '+r.s.ky)}
  await page.evaluate(()=>{CTWWide.setZ(1,0);CTWRoom.enter()});await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>document.getElementById('ctwKit').style.display),'none','꾸미기 중에 고양이가 보여요');
  noErr(errors,'흑백 고양이');await ctx.close()});
test('스킨 보기 창에서 「기본 방 / 넓은 방」을 바로 골라요(지희: 기능이 숨어 있어요)',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'bw',bg:'b2',cur:'s_bw',goRoom:1},DONE),wait:1200});
  await page.evaluate(()=>CTWRoom.open('set'));await page.click('#fuS button[data-s="s_bw"]');await page.waitForSelector('#skV .ww');
  assert.deepEqual(await page.$$eval('#skV .ww button',b=>b.map(x=>[x.textContent,x.classList.contains('on')])),[['기본 방',true],['넓은 방',false]]);
  await page.click('#skV [data-ww="1"]');await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>R.wide),1);assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('ctw-wide')),true,'넓은 방이 바로 안 켜져요');
  assert.equal(await page.$eval('#skV [data-ww="1"]',b=>b.classList.contains('on')),true);
  /* 다른 스킨을 넘겨 봐도 보이고(그 스킨 배경이 넓힐 수 있으면), 기본 방으로 되돌리기 */
  await page.click('#skV .ar.r');await page.waitForSelector('#skV .ww');
  await page.click('#skV [data-ww="0"]');await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>R.wide),0);assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('ctw-wide')),false);
  assert.ok(await page.$('#skV'),'고르고 나서 창이 닫혔어요');
  /* 지금 쓰는 스킨 창엔 「기본 배치로 되돌리기」·안내 글이 없어요(지희) */
  await page.click('#skV .ar.l');await page.waitForSelector('#skV .ww');assert.equal(await page.$('#skV .go'),null,'지금 스킨인데 단추가 있어요');assert.doesNotMatch(await page.textContent('#skV'),/기본 배치로 되돌리기|두 번 톡/);
  noErr(errors,'스킨 창 넓은 방');await ctx.close()});
test('창고 새 옷(지희가 고른 시안): 같은 너비 둥근 칸, 고른 칸은 연분홍, 개수 배지, 스킨 칸 아래 둥근 단추 두 개, 작은 폰에서도 안 잘려요',async()=>{
  for(const w of [390,320]){
    const {page,ctx,errors}=await open({seed:Object.assign({look:'bw',bg:'b2',cur:'s_bw',goRoom:1},DONE),wait:1200,w});
    await page.evaluate(()=>CTWRoom.open('fn'));await page.waitForSelector('#fuS .tb');
    const t=await page.$$eval('#fuS .tb button',b=>b.map(x=>{const r=x.getBoundingClientRect(),cs=getComputedStyle(x);return {t:x.textContent,w:Math.round(r.width),on:x.classList.contains('on'),bg:cs.backgroundColor,bd:cs.borderTopColor,cut:x.scrollWidth>x.clientWidth+1,bdg:(x.querySelector('.bdg')||{}).textContent||null}}));
    assert.equal(new Set(t.map(x=>x.w)).size,1,w+': 칸 너비가 달라요 '+t.map(x=>x.w));assert.ok(t.every(x=>!x.cut),w+': 칸 글자가 잘려요');
    assert.deepEqual([t[0].on,t[0].bg,t[0].bd],[true,'rgb(255, 229, 238)','rgb(243, 166, 191)'],'고른 칸이 연분홍이 아니에요');assert.equal(t[1].bg,'rgb(255, 255, 255)');
    assert.match(t[0].bdg,/^\d+$/,'기능 개수 배지가 없어요');
    /* 기능 배지는 처음 열 때와 기능 칸을 그린 뒤가 같은 수(창고에 든 개수) */
    const nIn=await page.evaluate(()=>CTWRoom.L.filter(f=>CTWRoom.hid(f)&&window.CTWCatalog.isCat(f)).length);assert.equal(t[0].bdg,String(nIn),'기능 배지가 창고 개수가 아니에요');
    await page.click('#fuS [data-t="dc"]');await page.waitForTimeout(150);assert.equal(await page.textContent('#fuS [data-t="fn"] .bdg'),String(nIn),'칸을 바꾸니 기능 개수가 달라져요');assert.match(t[1].bdg,/^\d+$/,'장식 개수 배지가 없어요');assert.equal(t[2].bdg,null);
    await page.click('#fuS [data-t="set"]');await page.waitForSelector('#fuS .skb');
    assert.equal(await page.textContent('#fuS .wc > p'),'마음에 드는 스킨을 골라보세요 ♡');
    let k=await page.$$eval('#fuS .skb .del',b=>b.map(x=>[x.textContent,!!x.querySelector('svg'),x.scrollWidth<=x.clientWidth+1]));assert.deepEqual(k,[['빈 방으로 시작',true,true]],'이전 배치가 없으면 「빈 방으로 시작」만');
    await page.evaluate(()=>{R.prevSet={look:'bw',cur:'s_bw',S:{}};CTWRoom.open('set')});await page.waitForSelector('#fuS .skb .prv');
    const k2=await page.$$eval('#fuS .skb .del',b=>b.map(x=>{const r=x.getBoundingClientRect();return [x.textContent,Math.round(r.width),Math.round(r.top)]}));
    assert.deepEqual(k2.map(x=>x[0]),['빈 방으로 시작','이전 배치로']);assert.equal(k2[0][1],k2[1][1],'두 단추 크기가 달라요');assert.equal(k2[0][2],k2[1][2],'두 단추가 나란히가 아니에요');
    await page.screenshot({path:'/tmp/store-'+w+'.png'});
    noErr(errors,'창고 새 옷 '+w);await ctx.close()}});
test('창고 스킨 칸 「빈 방으로 시작」: 두 번 누르면 천사 인형만 남고, 「바꾸기 전으로 되돌리기」로 원래 배치',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'bw',bg:'b2',cur:'s_bw',goRoom:1,furnBy:{bw:{chair:{x:50,y:55},bwbed:{x:10,y:60}}}},DONE),wait:1200});
  const vis=()=>page.evaluate(()=>CTWRoom.L.filter(f=>!CTWRoom.hid(f)&&!f.user).map(f=>f.k).sort());
  const before=await vis();assert.ok(before.includes('chair')&&before.includes('bwbed'));
  await page.evaluate(()=>CTWRoom.open('set'));await page.click('#fuS .emp');assert.match(await page.textContent('#fuS .emp'),/한 번 더/);assert.ok((await vis()).includes('chair'),'한 번 눌렀는데 벌써 비었어요');
  await Promise.all([page.waitForNavigation(),page.click('#fuS .emp')]);await page.waitForFunction(()=>window.CTWRoom&&CTWRoom.ready);await page.waitForTimeout(800);
  assert.deepEqual(await vis(),['doll'],'빈 방이 아니에요: '+await vis());
  await page.evaluate(()=>CTWRoom.open('set'));await Promise.all([page.waitForNavigation(),page.click('#fuS .del:not(.emp)')]);await page.waitForFunction(()=>window.CTWRoom&&CTWRoom.ready);await page.waitForTimeout(800);
  assert.deepEqual(await vis(),before,'되돌렸는데 원래 배치가 아니에요');
  noErr(errors,'빈 방으로 시작');await ctx.close()});
test('흑백 넓은 방: 화면 아래 이어 까는 바닥에 나무 무늬가 없어요(지희 "바닥무늬 다 없애줘"), 다른 방·좁은 방은 그대로',async()=>{
  const fl=page=>page.evaluate(()=>{const f=document.getElementById('ctwFloor'),s=document.getElementById('ctwFloorSeam');return {show:f&&f.style.display==='block',f:f&&getComputedStyle(f).backgroundImage,s:s&&getComputedStyle(s).backgroundImage}});
  let {page,ctx,errors}=await open({seed:Object.assign({look:'bw',bg:'b2',cur:'s_bw',goRoom:1,wide:1},DONE),wait:1500,h:900});
  let r=await fl(page);assert.ok(r.show,'바닥 이어 깔기가 안 보여요(화면이 더 길어야 해요)');assert.equal(r.f,'none','흑백 넓은 방 아래 바닥에 무늬가 있어요');assert.equal(r.s,'none');
  await page.evaluate(()=>{R.wide=0;saveR();CTWWide.sync()});await page.waitForTimeout(300);r=await fl(page);assert.notEqual(r.f,'none','좁은 흑백 방 바닥은 그대로여야 해요');
  noErr(errors,'흑백 바닥');await ctx.close();
  ({page,ctx,errors}=await open({seed:Object.assign({look:'bear',bg:'bx_bear',cur:'s_bear',goRoom:1,wide:1},DONE),wait:1500,h:900}));
  r=await fl(page);if(r.show)assert.notEqual(r.f,'none','곰 방 바닥 무늬가 없어졌어요');noErr(errors,'곰 바닥');await ctx.close()});
test('흑백 방: 넓은 방(동생 bg-wide) + 새 소품 12종은 창고에만, 꺼내면 각자 따로, 러그는 바닥에, 옆자리 소품은 다시 열어도 그대로',async()=>{
  const K=['bwgarland','bwmoon','bwshelf','bwbooks','bwrug','bwbed','bwcushion','bwplant','bwtable','bwlamp','bwdeskchair','bwseat'];
  let {page,ctx,errors}=await open({seed:Object.assign({look:'bw',bg:'b2',cur:'s_bw',goRoom:1,furnBy:{bw:{chair:{x:50,y:55}}}},DONE),wait:1200});
  const r=await page.evaluate(K=>{const C=CTWRoom;return {a:K.map(k=>{const f=C.L.find(q=>q.k===k);return f?{k,hid:C.hid(f)}:{k,none:1}}),chair:JSON.stringify(C.S.chair)}},K);
  r.a.forEach(o=>{assert.ok(!o.none,o.k+' 가 없어요');assert.ok(o.hid,o.k+' 가 처음부터 방에 나와요')});assert.equal(r.chair,'{"x":50,"y":55}','기존 배치가 바뀌었어요');
  assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('ctw-wide')),false,'넓은 방을 안 켰는데 넓어요');
  /* 넓은 방 켜기 → 흑백 넓은 그림, 소품을 양옆에 두고 다시 열기 */
  await page.evaluate(K=>{const C=CTWRoom;K.forEach((k,i)=>{C.S[k]={x:-40+i*14,y:50}});C.S.bwbed={x:-38,y:59};C.S.bwdeskchair={x:110,y:67};C.L.forEach(f=>{try{C.apply(f)}catch(e){}});R.wide=1;saveR();CTWWide.sync()},K);await page.waitForTimeout(400);
  assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('ctw-wide')),true,'흑백 방이 안 넓어져요');
  assert.match(await page.$eval('#rwide',i=>i.getAttribute('src')),/room2\/bg-wide\.jpg/);
  await page.evaluate(K=>K.forEach(k=>{const i=CTWRoom.L.find(q=>q.k===k).el.querySelector('img');if(i)i.loading='eager'}),K);
  await page.waitForFunction(K=>K.every(k=>{const i=CTWRoom.L.find(q=>q.k===k).el.querySelector('img');return i&&i.complete&&i.naturalWidth>0})&&document.getElementById('rwide').naturalWidth>0,K,{timeout:8000});
  const rug=await page.evaluate(()=>{const C=CTWRoom,f=C.L.find(q=>q.k==='bwrug'),t=C.L.find(q=>q.k==='bwtable');const ch=[...C.room.children];return [f.zb,ch.indexOf(f.el),ch.indexOf(t.el)]});
  assert.equal(rug[0],-60,'러그가 바닥에 깔리는 물건이 아니에요');assert.ok(rug[1]<rug[2],'러그가 테이블 위로 올라와요 '+rug);
  await page.screenshot({path:'/tmp/bw-wide-test.png'});
  await page.reload();await page.waitForFunction(()=>window.CTWRoom&&CTWRoom.ready);await page.waitForTimeout(1200);
  const x=await page.evaluate(()=>{const C=CTWRoom,R0=C.room.getBoundingClientRect();return ['bwbed','bwdeskchair'].map(k=>{const b=C.L.find(q=>q.k===k).el.getBoundingClientRect();return +((b.left-R0.left)/R0.width*100).toFixed(1)})});
  assert.deepEqual(x,[-38,110],'다시 여니 양옆 소품이 밀렸어요: '+x);
  /* 끄면 원래 흑백 배경 그대로, 기록은 그대로 */
  await page.evaluate(()=>{R.wide=0;saveR();CTWWide.sync()});await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('ctw-wide')),false);assert.match(await page.$eval('#rimg',i=>i.getAttribute('src')),/room2\/bg\.jpg/);
  assert.deepEqual(await page.evaluate(()=>[CTWRoom.S.bwbed.x,CTWRoom.S.bwdeskchair.x]),[-38,110]);
  noErr(errors,'흑백 넓은 방');await ctx.close()});
test('넓은 방: 다시 들어와도 옆자리 소품은 그 자리 그대로(가장자리로 안 밀려요)',async()=>{const {page,ctx,errors}=await open({seed:Object.assign({look:'bear',bg:'bx_bear',cur:'s_bear',goRoom:1,wide:1,furnBy:{bear:{xbed:{x:110,y:45},xdesk:{x:80,y:52}}}},DONE),wait:1500});
  const r=await page.evaluate(()=>{const C=CTWRoom,R0=C.room.getBoundingClientRect();return ['xbed','xdesk'].map(k=>{const b=C.L.find(q=>q.k===k).el.getBoundingClientRect();return +((b.left-R0.left)/R0.width*100).toFixed(1)})});
  assert.deepEqual(r,[110,80],'다시 들어오니 소품이 밀려 있어요: '+r);noErr(errors,'넓은 방 다시 들어오기');await ctx.close()});
test('My Work 나누기: 필통 컵 → 수업, 영화 슬레이트 → 필름노트, 고양이 액자는 장식(여섯 방 모두)',async()=>{
  for(const [look,bg,cur] of [['sage','b4','s_sage'],['cat','b2','s_cat'],['bw','b5','s_bw'],['warm','bx_warm','s_warm'],['bear','bx_bear','s_bear'],['cafe','bx_cafe','s_cafe']]){
    const {page,ctx,errors}=await open({seed:Object.assign({look,bg,cur,goRoom:1},DONE),wait:1200});
    const vis=()=>page.evaluate(()=>['svWK','svNV','svWH'].filter(id=>{const e=document.getElementById(id);return e&&!e.hidden&&e.offsetParent!==null}).join(','));
    const at=k=>page.evaluate(k=>{const C=CTWRoom,f=C.L.find(q=>q.k===k);if(!f||C.hid(f))return null;const r=f.el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,(f.src||'')]},k);
    let p=await at('pcup');assert.ok(p,look+': 필통 컵이 방에 없어요');assert.ok(p[2].indexOf('pcup.png')>=0,look+': 필통 컵 그림이 이상해요 '+p[2]);
    await page.mouse.click(p[0],p[1]);await page.waitForTimeout(800);assert.equal(await vis(),'svWK',look+': 필통 컵이 수업을 안 열어요');
    await page.evaluate(()=>{const b=document.querySelector('#svWK [data-record-back]');if(b)b.click()});await page.waitForTimeout(500);
    p=await at('slate');assert.ok(p,look+': 슬레이트가 방에 없어요');await page.mouse.click(p[0],p[1]);await page.waitForTimeout(800);
    assert.equal(await vis(),'svNV',look+': 슬레이트가 필름노트를 안 열어요');assert.equal(await page.evaluate(()=>document.querySelectorAll('.whsw').length),0,look+': 카드 바꾸기 단추가 남아 있어요');
    noErr(errors,'My Work 나누기 '+look);await ctx.close()}
  /* 고양이 액자는 눌러도 아무것도 안 열려요 */
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1},DONE),wait:1200});
  const f=await page.evaluate(()=>{const C=CTWRoom,f=C.L.find(q=>q.k==='catframe');const r=f.el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,C.isFn(f)]});
  assert.equal(f[2],false,'고양이 액자가 아직 기능 소품이에요');await page.mouse.click(f[0],f[1]);await page.waitForTimeout(800);
  assert.equal(await page.evaluate(()=>['svWK','svNV','svWH'].some(id=>{const e=document.getElementById(id);return e&&!e.hidden&&e.offsetParent!==null})),false,'고양이 액자가 Work를 열어요');
  noErr(errors,'고양이 액자 장식');await ctx.close()});
test('Class 수강생 카드: 반 이름으로 카드가 생기고, 전화·등록일·나이·특이사항·사진을 넣어요(나이는 해가 바뀌면 +1)',async()=>{
  const y=new Date().getFullYear();
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,work:{days:['tue','thu'],cls:{tue:[['하늘','서준']],thu:[['하늘']]},rv:[],fee:{},ph:[],st:{'옛친구':{age:7,ageY:y-1,note:'이사'}}}},DONE),wait:1200});
  await page.evaluate(()=>document.getElementById('hClass').click());await page.waitForTimeout(800);
  await page.click('#wkt [data-t="s"]');await page.waitForTimeout(300);
  const names=await page.evaluate(()=>[...document.querySelectorAll('.stc b')].map(b=>b.textContent));assert.deepEqual(names,['하늘','서준','옛친구'],'카드 목록이 이상해요: '+names);
  assert.ok(await page.evaluate(()=>document.querySelector('.stc[data-n="옛친구"] small').textContent.indexOf('8살')>=0),'해가 바뀌었는데 나이가 그대로예요');
  await page.click('.stc[data-n="하늘"]');await page.waitForTimeout(200);assert.ok(await page.evaluate(()=>document.querySelector('.stcl').textContent.indexOf('Part')>=0));
  await page.click('#sted');await page.fill('#sttl','010-1234-5678');await page.fill('#strg','2026-03-04');await page.fill('#stag','9');await page.fill('#stnt','물감 알레르기');await page.click('#stsv');await page.waitForTimeout(300);
  const st=await page.evaluate(()=>R.work.st['하늘']);assert.equal(st.tel,'010-1234-5678');assert.equal(st.reg,'2026-03-04');assert.equal(st.age,9);assert.equal(st.ageY,y);assert.equal(st.note,'물감 알레르기');
  assert.equal(await page.evaluate(()=>document.querySelector('.sttel').getAttribute('href')),'tel:01012345678','걸기가 전화로 안 이어져요');
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64');
  const fc=page.waitForEvent('filechooser');await page.click('#stph');const ch=await fc;await ch.setFiles({name:'a.png',mimeType:'image/png',buffer:png});await page.waitForTimeout(1200);
  assert.ok(await page.evaluate(()=>!!R.work.st['하늘'].ph),'사진이 안 들어갔어요');assert.ok(await page.evaluate(()=>{const i=document.querySelector('.sta.big img');return i&&i.src.startsWith('data:')}),'사진이 안 보여요');
  noErr(errors,'수강생 카드');await ctx.close()});
test('게임으로 생긴 소품: 받으면 방에 바로 놓이고, 게임을 닫고 오면 반짝 + 「바로 꾸미기」로 그 소품이 골라진 채 꾸미기',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1},DONE),wait:1500});
  await page.waitForFunction(()=>window.CTWNewProp&&R.newP,{timeout:5000});
  assert.equal(await page.evaluate(()=>CTWRoom.hid(CTWRoom.L.find(q=>q.k==='stampbook'))),true,'처음엔 스탬프북이 없어야 해요');
  /* 게임 창이 덮고 있는 동안 스탬프를 받아요 */
  await page.evaluate(()=>{const o=document.createElement('div');o.id='fakeGame';o.style.cssText='position:fixed;inset:0;z-index:99999;background:#000';document.body.appendChild(o);CTWStamp.count=()=>1});
  await page.waitForTimeout(1200);
  assert.equal(await page.evaluate(()=>CTWRoom.hid(CTWRoom.L.find(q=>q.k==='stampbook'))),false,'받았는데 방에 안 놓였어요');
  assert.equal(await page.evaluate(()=>!!document.getElementById('ctwNewB')),false,'게임 중인데 말풍선이 떴어요');
  await page.evaluate(()=>document.getElementById('fakeGame').remove());await page.waitForSelector('#ctwNewB',{timeout:4000});
  assert.ok((await page.textContent('#ctwNewB b')).indexOf('스탬프북')>=0);
  assert.ok(await page.evaluate(()=>!!document.querySelector('.ctwNewSp')),'반짝이가 없어요');
  await page.click('#ctwNewB button');await page.waitForTimeout(500);
  assert.equal(await page.evaluate(()=>CTWRoom.edit),true,'꾸미기가 안 켜졌어요');
  assert.equal(await page.evaluate(()=>{const t=document.getElementById('toast');return t.classList.contains('show')?t.textContent:''}),'끌어서 옮기고 －/＋로 크기를 바꿔요','바로 꾸미기 안내가 짧지 않아요');
  assert.ok((await page.evaluate(()=>{const t=document.getElementById('fuTag');return t&&t.textContent||''})).indexOf('스탬프북')>=0,'스탬프북이 골라져 있지 않아요');
  assert.equal(await page.evaluate(()=>R.newP.stampbook),1);
  await page.evaluate(()=>document.querySelector('#fuBar .ok').click());await page.waitForTimeout(1800);
  assert.equal(await page.evaluate(()=>!!document.getElementById('ctwNewB')),false,'말풍선이 또 떠요');
  noErr(errors,'새 소품');await ctx.close()});
test('게임으로 생긴 소품: 업데이트 전에 이미 받아서 창고에 넣어 둔 건 다시 꺼내지 않아요',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,furnBy:{sage:{stampbook:{hid:1}}}},DONE),wait:300});
  await page.evaluate(()=>{CTWStamp.count=()=>1});await page.waitForTimeout(2200);
  assert.equal(await page.evaluate(()=>!!document.getElementById('ctwNewB')),false);
  noErr(errors,'새 소품 처음');await ctx.close()});
test('꾸미기 안내는 짧게, 처음 세 번만 떠요',async()=>{const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1},DONE),wait:1000});
  const seen=[];for(let i=0;i<4;i++){await page.evaluate(()=>{document.getElementById('toast').classList.remove('show');CTWRoom.enter()});await page.waitForTimeout(250);
    seen.push(await page.evaluate(()=>{const t=document.getElementById('toast');return t.classList.contains('show')?t.textContent:''}));await page.evaluate(()=>document.querySelector('#fuBar .ok').click());await page.waitForTimeout(300)}
  assert.deepEqual(seen.map(x=>!!x),[true,true,true,false],'안내가 뜬 횟수가 이상해요: '+JSON.stringify(seen));assert.ok(seen[0].length<40,'안내가 너무 길어요: '+seen[0]);
  noErr(errors,'꾸미기 안내');await ctx.close()});
test('바디노트 1단계: 체중계를 누르면 열리고, 체중·식단·운동·한 줄을 적고, 모아보기·그래프로 봐요(여섯 방)',async()=>{
  for(const [look,bg,cur] of [['sage','b4','s_sage'],['cat','b2','s_cat'],['bw','b5','s_bw'],['warm','bx_warm','s_warm'],['bear','bx_bear','s_bear'],['cafe','bx_cafe','s_cafe']]){
    const {page,ctx,errors}=await open({seed:Object.assign({look,bg,cur,goRoom:1},DONE),wait:1000});
    const p=await page.evaluate(()=>{const C=CTWRoom,f=C.L.find(q=>q.k==='hscale');if(!f||C.hid(f))return null;const r=f.el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,f.src]});
    assert.ok(p&&p[2].indexOf('hscale.png')>=0,look+': 체중계가 방에 없어요');
    /* 바닥 고양이(#pcat)가 체중계 위에 앉아 쉬면 못 눌러요(진짜 고양이처럼ㅋㅋ): 비켜 두고, 지나가는 중이면 기다렸다 다시 눌러요 */
    await page.evaluate(()=>{const c=document.getElementById('pcat');if(c)c.style.visibility='hidden'});
    for(let i=0;i<12;i++){const hit=await page.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return !!(e&&e.closest('#hHealth,.fu'))},p);if(hit){await page.mouse.click(p[0],p[1]);await page.waitForTimeout(700);if(await page.evaluate(()=>!document.getElementById('svHL').hidden||!!document.querySelector('button')&&!!document.evaluate('//button[text()="괜찮아요"]',document,null,9,null).singleNodeValue))break}await page.waitForTimeout(900)}
    const ask=await page.$('button:text-is("괜찮아요")');if(ask){await ask.click();await page.waitForTimeout(500)}
    assert.equal(await page.evaluate(()=>!document.getElementById('svHL').hidden),true,look+': 바디노트이 안 열려요');
    noErr(errors,'바디노트 '+look);await ctx.close();if(look!=='sage')continue;}
  const t=new Date(),K=n=>{const d=new Date(t.getFullYear(),t.getMonth(),t.getDate()-n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,health:{version:1,days:{[K(1)]:{fastingG:62700,meals:[],workouts:[]},[K(3)]:{fastingG:63000,meals:[],workouts:[]}}}},DONE),wait:1000});
  await page.evaluate(()=>openSub('hl'));await page.waitForTimeout(400);const ask=await page.$('button:text-is("괜찮아요")');if(ask){await ask.click();await page.waitForTimeout(400)}
  /* 맨 위 한 줄: 목표 [ ] 현재 [ ] 차이 (2026-12-16 지희 스케치) */
  assert.equal(await page.textContent('#hldf'),'—','목표가 없으면 — 여야 해요');
  await page.fill('#hlwi','62.4');await page.locator('#hlwi').blur();await page.fill('#hlgi','60');assert.equal(await page.textContent('#hldf'),'+2.4kg','적는 동안 바로 차이가 안 보여요');await page.locator('#hlgi').blur();
  assert.equal(await page.evaluate(()=>R.health.goalG),60000);assert.equal(await page.$eval('#hldf b',e=>getComputedStyle(e).color),'rgb(199, 56, 69)','목표보다 무거우면 빨강');
  await page.fill('#hlgi','62.4');assert.equal(await page.textContent('#hldf'),'0kg');await page.fill('#hlgi','65');assert.equal(await page.textContent('#hldf'),'−2.6kg');assert.equal(await page.$eval('#hldf b',e=>getComputedStyle(e).color),'rgb(35, 103, 184)','목표보다 가벼우면 파랑');
  await page.fill('#hlgi','60');await page.locator('#hlgi').blur();
  await page.click('[data-add="meal"]');await page.click('[data-slot="lunch"]');await page.fill('#hlmt','12:30');await page.fill('#hlmm','비빔밥');await page.click('#hlms');
  await page.click('[data-add="wo"]');await page.fill('#hlwn','산책');await page.fill('#hlwm','30');await page.click('#hlwo');
  await page.fill('#hlnt','공원 한 바퀴');await page.waitForTimeout(900);
  const d=await page.evaluate(k=>R.health.days[k],K(0));assert.equal(d.fastingG,62400);assert.equal(d.meals[0].slot,'lunch');assert.equal(d.meals[0].memo,'비빔밥');assert.equal(d.workouts[0].minutes,30);assert.equal(d.note,'공원 한 바퀴');
  /* 체중만 적은 날도 저장돼요 */
  for(let i=0;i<5;i++)await page.click('.hlp');await page.fill('#hlwi','62.9');await page.locator('#hlwi').blur();assert.equal(await page.evaluate(k=>R.health.days[k].fastingG,K(5)),62900);
  /* 모아보기(달력 자리): 일주일 · 한 달 · 일 년, 기록 있는 날만 최신부터, 날짜 누르면 그 날 */
  assert.deepEqual(await page.$$eval('.hlt button span',x=>x.map(e=>e.textContent)),['오늘','모아보기','눈바디','통계','그래프']);
  await page.click('.hlt [data-t="all"]');await page.click('[data-ar="y"]');
  const hd=await page.$$eval('#hlb .hlcont',x=>x.map(e=>e.dataset.open));assert.deepEqual(hd,[K(0),K(1),K(3),K(5)].filter(k=>k.slice(0,4)===K(0).slice(0,4)),'모아보기 날짜 순서가 이상해요');
  assert.match(await page.textContent('#hlb .hlday'),/62\.4 kg[\s\S]*비빔밥[\s\S]*12:30[\s\S]*산책 30분[\s\S]*총 30분/);
  await page.click('#hlb .hlcont[data-open="'+K(1)+'"]');assert.match(await page.textContent('#hlb .hln'),new RegExp((new Date(K(1)+'T00:00').getDate())+'일'));
  /* 「이 날 기록 지우기」는 오늘 화면 아래로 */
  await page.evaluate(k=>CTWHealth.day(k),K(5));await page.click('#hldd');await page.click('#hldd');assert.equal(await page.evaluate(k=>!!R.health.days[k],K(5)),false,'이 날 기록 지우기가 안 돼요');
  await page.click('.hlt [data-t="graph"]');const g=await page.evaluate(()=>({pts:document.querySelectorAll('.hlgph .hlhit').length,avg:!!document.querySelector('.hlgph polyline[stroke="#8aa37c"]')}));assert.equal(g.pts,3,'그래프 점 수가 이상해요(오늘·어제·사흘 전)');assert.ok(g.avg,'7일 평균 선이 없어요');
  assert.equal(await page.evaluate(()=>!!document.querySelector('#svHL [stroke="#d9534f"],#svHL .red')),false);
  noErr(errors,'바디노트');await ctx.close()});
test('여행자 수첩 1단계: 캐리어는 창고에 있다가 꺼내 쓰고, 여행 만들기·짐 꾸리기·날짜별 일정·여행 마치기 → 여권 도장',async()=>{
  for(const [look,bg,cur] of [['sage','b4','s_sage'],['cat','b2','s_cat'],['bw','b5','s_bw'],['warm','bx_warm','s_warm'],['bear','bx_bear','s_bear'],['cafe','bx_cafe','s_cafe']]){
    const {page,ctx,errors}=await open({seed:Object.assign({look,bg,cur,goRoom:1},DONE),wait:1000});
    assert.equal(await page.evaluate(()=>{const C=CTWRoom,f=C.L.find(q=>q.k==='tcase');return !!f&&C.hid(f)}),true,look+': 캐리어가 처음부터 방에 나와 있어요');
    await page.evaluate(()=>CTWRoom.open('fn'));await page.click('#fuS button[data-put="hTravel"]');await page.evaluate(()=>CTWRoom.closeS());await page.waitForTimeout(500);
    const p=await page.evaluate(()=>{const C=CTWRoom,f=C.L.find(q=>q.k==='tcase');if(!f||C.hid(f))return null;const b=document.getElementById('hTravel').getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2,f.src,b.width]});
    assert.ok(p&&p[2].indexOf('tcase.png')>=0&&p[3]>10,look+': 꺼낸 캐리어가 방에 없어요');
    /* 「놓았어요」 알림 띠가 사라지길 기다리고, 바닥을 지나가는 고양이가 가리면 잠깐 기다렸다 다시 눌러요 */
    await page.waitForFunction(()=>!document.querySelector('#ctwCatSnack.on'),null,{timeout:8000});
    /* 바닥 고양이(#pcat)가 캐리어 위에 앉아 쉬면 비켜 두고 눌러요 */
    await page.evaluate(()=>{const c=document.getElementById('pcat');if(c)c.style.visibility='hidden'});
    for(let i=0;i<12;i++){const hit=await page.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return !!(e&&e.closest('#hTravel,.fu'))},p);if(hit){await page.mouse.click(p[0],p[1]);await page.waitForTimeout(700);if(await page.evaluate(()=>!document.getElementById('svTV').hidden))break}await page.waitForTimeout(900)}
    assert.equal(await page.evaluate(()=>!document.getElementById('svTV').hidden),true,look+': 여행자 수첩이 안 열려요');
    noErr(errors,'여행자 수첩 '+look);await ctx.close()}
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1},DONE),wait:1000});
  await page.evaluate(()=>openSub('tv'));await page.waitForTimeout(300);
  /* 4단계(2026-12-17): ＋ → 어디로 → 일정 → 예약 → 짐 → 여행 중 → 여행 끝! → 결산 엽서 */
  /* 여행이 없을 땐 「새 여행 ＋」 카드 하나로 시작해요(2026-12-26 지희) */
  assert.equal(await page.evaluate(()=>document.querySelectorAll('#tvb .tvgrid > *').length===1&&!!document.querySelector('#tvb .tvgrid .tvnewc')&&!document.querySelector('#tvb .tvhd .tvplus')),true);
  await page.click('#tvb #tvnew');await page.fill('#tvci','오사카, 교토');await page.fill('#tvco','일본');
  await page.fill('#tvst','2027-04-03');await page.fill('#tven','2027-04-01');await page.click('#tvsv');assert.equal(await page.evaluate(()=>(R.travel.trips||[]).length),0,'도착일이 더 빠른데 저장됐어요');
  await page.fill('#tven','2027-04-05');await page.click('#tvcovb');await page.click('[data-cov="cover3"]');await page.fill('#tvti','오사카의 봄');await page.click('#tvsv');await page.waitForTimeout(400);
  const tr=await page.evaluate(()=>R.travel.trips[0]);assert.equal(tr.title,'오사카의 봄');assert.equal(tr.cover,'cover3');assert.equal(tr.end,'2027-04-05');
  assert.equal(await page.evaluate(()=>CTWTravel.view().v),'trip','새 여행은 저장하면 여행 메뉴로(2026-12-26)');assert.equal(await page.$('#tvb .tvsteps'),null,'단계 줄 없음');await page.evaluate(()=>CTWTravel.go({v:'plan',id:R.travel.trips[0].id}));
  /* 일정: 둘째 날, https 아닌 지도 링크는 막아요 */
  await page.click('#tvdn');assert.match(await page.textContent('.tvn'),/2일차 \/ 3일/);
  await page.click('#tvpn');await page.fill('#tvpt','10:00');await page.fill('#tvpx','도톤보리 산책');await page.click('#tvpmap');await page.fill('#tvpu','javascript:alert(1)');await page.click('#tvps');
  assert.equal(await page.evaluate(()=>Object.keys(R.travel.trips[0].plan).length),0,'https 아닌 링크가 저장됐어요');
  await page.fill('#tvpu','https://maps.app.goo.gl/x');await page.click('#tvps');await page.click('#tvpn');await page.fill('#tvpt','08:30');await page.fill('#tvpx','호텔 조식');await page.click('[data-kind="eat"]');await page.click('#tvps');
  const pl=await page.evaluate(()=>R.travel.trips[0].plan['2027-04-04']);assert.deepEqual(pl.map(x=>x.t),['호텔 조식','도톤보리 산책'],'시간순이 아니에요');assert.equal(pl[0].kind,'eat');
  /* 다음 → 예약 → 짐 */
  /* 2026-12-26: 일정엔 「다음」 버튼이 없어요 — 링크 있는 일정은 목록에 핀 */assert.equal(await page.$('#tvb .tvnext'),null);assert.equal(await page.$$eval('#tvb .tvpin',e=>e.length),1);
  await page.evaluate(()=>CTWTravel.go({v:'pack',id:R.travel.trips[0].id}));assert.equal(await page.evaluate(()=>CTWTravel.view().v),'pack');
  /* 5단계: 처음 들어오면 기본 짐이 미리(해외라 여권·어댑터까지 7개) */
  assert.equal(await page.evaluate(()=>R.travel.trips[0].pack.length),7,'기본 짐이 미리 안 들어 있어요');await page.fill('#tvpi','우산, 선크림');await page.click('#tvpa');
  assert.equal(await page.evaluate(()=>R.travel.trips[0].pack.length),9);await page.click('[data-ck]');assert.match(await page.textContent('#tvb'),/1 \/ 9 준비 완료/);
  await page.click('[data-rm]');assert.equal(await page.evaluate(()=>R.travel.trips[0].pack.length),8);
  /* ‹ 방 → 첫 화면(여권 카드), 카드를 누르면 멈춘 단계(짐)로 */
  /* 2026-12-25: 여행 안 쪽 ‹ → 그 여행 메뉴 → ‹ → 첫 화면 */await page.evaluate(()=>closeSub());assert.ok(await page.$('#tvb .tvdg'),'‹ 가 여행 메뉴로');await page.evaluate(()=>closeSub());assert.equal(await page.evaluate(()=>!document.getElementById('svTV').hidden&&!!document.querySelector('#tvb .tvpp')),true,'‹ 방 이 첫 화면으로 안 돌아가요');
  assert.match(await page.textContent('#tvb .tvpp'),/오사카의 봄[\s\S]*2027\. 4\. 3 — 5/);
  await page.click('#tvb .tvpp:has-text("오사카의 봄")');assert.ok(await page.$('#tvb .tvdg'),'카드 → 여행 메뉴');await page.click('#tvb .tvdc[data-go*="pack"]');assert.equal(await page.evaluate(()=>CTWTravel.view().v),'pack','짐 싸기로 안 가요');
  /* 여행 시작 → 일지 → 여행 끝!(두 번) → 결산 엽서 → 여권에 도시마다 도장 */
  /* 2026-12-26: 짐 싸기에도 「다음」 없음 */assert.equal(await page.$('#tvb .tvnext'),null);await page.evaluate(()=>CTWTravel.go({v:'diary',id:R.travel.trips[0].id}));assert.ok(await page.$('#tvdl1'),'여행 중 단계가 일지가 아니에요');
  /* 5단계: 「여행 끝!」은 마지막 날부터 */
  assert.equal(await page.$('#tvfin'),null,'첫날부터 여행 끝 버튼이 보여요');await page.click('#tvdn');await page.click('#tvdn');
  await page.click('#tvfin');await page.click('#tvfin');await page.waitForTimeout(400);
  /* 6단계: 여행 끝! → 여권에 새 쪽(엽서는 없어요) */
  assert.equal(await page.evaluate(()=>R.travel.trips[0].done),true);assert.ok(await page.$('#tvb .tvfinb'),'여권 새 쪽 안내가 안 떠요');assert.ok(await page.$('#tvb .tvppg.fin'));assert.equal(await page.$('#tvb .tvpc'),null,'엽서가 남아 있어요');
  assert.equal(await page.evaluate(()=>document.querySelectorAll('#tvb .tvst>div').length),2,'도시 두 곳 도장이 아니에요');
  await page.waitForFunction(()=>[...document.querySelectorAll('#tvb .tvst [data-field="city"]')].map(x=>x.textContent).join()==='오사카,교토',null,{timeout:5000});
  await page.click('#tvpe2');await page.fill('#tvnk','지희');await page.click('[data-pp="pp-cover-02"]');await page.waitForTimeout(300);assert.deepEqual(await page.evaluate(()=>R.travel.passport),{nick:'지희',design:'pp-cover-02'});
  /* 다녀온 여행 카드는 여행 일지로 */
  await page.evaluate(()=>CTWTravel.go({v:'home'}));await page.click('#tvb .tvpp:has-text("오사카의 봄")');assert.ok(await page.$('#tvb .tvmfin.done'),'다녀온 여행 메뉴엔 여권에서 보기');await page.click('#tvb .tvdr[data-go*="diary"]');assert.ok(await page.$('#tvdl1'));assert.equal(await page.$('#tvb .tvsteps'),null,'다녀온 여행에 단계 길이 보여요');
  /* 제목을 비우면 도시 이름 · 이전 목록 불러오기: 체크는 비워요 */
  await page.evaluate(()=>{R.travel.trips[0].pack.forEach(x=>x.ok=true);CTWTravel.go({v:'form'})});await page.fill('#tvci','제주');await page.fill('#tvst','2027-06-01');await page.fill('#tven','2027-06-02');await page.click('#tvsv');
  assert.equal(await page.evaluate(()=>R.travel.trips[1].title),'제주');assert.match(await page.evaluate(()=>R.travel.trips[1].cover),/^cover[1-8]$/);
  await page.evaluate(()=>CTWTravel.go({v:'pack',id:R.travel.trips[1].id}));await page.click('#tvpp');const p2=await page.evaluate(()=>R.travel.trips[1].pack);assert.equal(p2.length,8);assert.equal(p2.some(x=>x.ok),false,'불러온 목록에 체크가 남아 있어요');
  noErr(errors,'여행자 수첩');await ctx.close()});
test('여행자 수첩 2단계: 예약 정보 · 여행 일기 · 가계부(환율·정산) · 결산 엽서 · 국내/세계 지도',async()=>{
  const trip={id:'tA',title:'오사카의 봄',country:'일본',cities:'오사카, 교토',start:'2027-04-12',end:'2027-04-15',people:'용자, 아인',cover:'cover3',done:false,pack:[],plan:{'2027-04-12':[{id:'a',time:'10:00',t:'도톤보리 산책',kind:'see',ok:true}]}};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,travel:{trips:[trip,{id:'tB',title:'제주',country:'',cities:'서귀포',start:'2026-07-20',end:'2026-07-21',done:true,pack:[],plan:{}}],wishes:[],passport:{}}},DONE),wait:1000});
  await page.evaluate(()=>{openSub('tv');CTWTravel.go({v:'trip',id:'tA'})});await page.waitForTimeout(300);
  /* 예약 정보: 숙소는 체크인·체크아웃으로 몇 박인지 */
  await page.click('#tvb [data-go*="book"]');await page.click('#tvbadd');await page.fill('#tvbn','KE723');await page.fill('#tvbf','인천 ICN');await page.fill('#tvbt','간사이 KIX');await page.fill('#tvbd','2027-04-12');await page.fill('#tvb1','08:00');await page.click('#tvbs');
  await page.click('#tvbadd');await page.click('[data-bk="stay"]');await page.fill('#tvbn','난바의 작은 숙소');await page.fill('#tvbd','2027-04-12');await page.fill('#tvbd2','2027-04-15');await page.click('#tvbs');
  assert.equal(await page.evaluate(()=>R.travel.trips[0].book.length),2);const bt=await page.textContent('#tvb');assert.match(bt,/인천 ICN → 간사이 KIX/);assert.match(bt,/3박/);
  /* 여행 일기: 적는 대로 저장, 다른 날로 넘겨도 남아요 */
  await page.evaluate(()=>CTWTravel.go({v:'trip',id:'tA'}));await page.click('#tvb [data-go*="diary"]');await page.click('[data-wx="sun"]');await page.fill('#tvdl1','길을 잃어도 좋았던 날');await page.fill('#tvds','골목 안 작은 식당에서 첫 끼를 먹었다.');await page.click('#tvdn');await page.click('#tvdp');
  assert.equal(await page.inputValue('#tvds'),'골목 안 작은 식당에서 첫 끼를 먹었다.');assert.deepEqual(await page.evaluate(()=>R.travel.trips[0].diary['2027-04-12']),{w:'sun',scene:'골목 안 작은 식당에서 첫 끼를 먹었다.',line:'길을 잃어도 좋았던 날'});
  /* 가계부: 원화 · 엔화(100엔 = 900원) · 나눠 내기 */
  await page.evaluate(()=>{R.travel.trips[0].money=R.travel.trips[0].money||{};R.travel.trips[0].money.dutch=1});/* 2026-12-25 여행비 개편: 정산은 켠 여행만 */
  await page.evaluate(()=>CTWTravel.go({v:'trip',id:'tA'}));await page.click('#tvb [data-go*="money"]');await page.click('#tvbg');await page.fill('#tvbgi','800000');await page.click('#tvbgs');
  const add=async(cat,amt,cur,rate,payer)=>{await page.evaluate(()=>CTWTravel.go({v:'mx',id:'tA',e:'new'}));if(!['food','move','shop','see','etc'].includes(cat))await page.click('#mxmore');await page.click('[data-cat="'+cat+'"]');await page.selectOption('#mxc',cur);await page.fill('#mxa',String(amt));if(rate||payer)await page.click('#mxdet');if(rate){await page.click('[data-src="manual"]');await page.fill('#mxr',String(rate))}if(payer)await page.click('[data-py="'+payer+'"]');await page.click('#mxs');await page.waitForTimeout(150)};
  await add('air',320000,'KRW',0,'');await add('stay',210000,'KRW',0,'용자');await add('food',6000,'JPY',900,'아인');
  await page.evaluate(()=>CTWTravel.go({v:'mx',id:'tA',e:'new'}));await page.selectOption('#mxc','JPY');await page.click('#mxdet');await page.click('[data-src="manual"]');assert.equal(await page.inputValue('#mxr'),'900','엔화 환율을 기억 못 해요');await page.click('[data-cat="move"]');await page.fill('#mxa','4000');await page.click('#mxs');await page.waitForTimeout(150);
  const ex=await page.evaluate(()=>R.travel.trips[0].money.ex);assert.deepEqual(ex.map(e=>e.krw),[320000,210000,54000,36000]);assert.equal(ex[2].rate,9);
  assert.match(await page.textContent('.tvbud2'),/180,000원/,'남은 예산이 틀려요');
  const st=await page.evaluate(()=>CTWTravel.settle(R.travel.trips[0]));const sh=Object.values(st.share).reduce((a,b)=>a+b,0);assert.equal(sh,620000,'몫을 다 더하면 총지출이어야 해요');
  const bal={};st.P.forEach(p=>bal[p]=st.paid[p]-st.share[p]);st.tr.forEach(([a,b,n])=>{bal[a]+=n;bal[b]-=n});assert.ok(Object.values(bal).every(v=>v===0),'정산하고 나면 다 0이어야 해요');
  /* 따로 쓴 돈: 아인만 */
  await page.evaluate(()=>CTWTravel.go({v:'mx',id:'tA',e:'new'}));assert.equal(await page.inputValue('#mxc'),'JPY','마지막에 쓴 통화가 먼저 골라져 있어야 해요');await page.selectOption('#mxc','KRW');await page.fill('#mxa','10000');await page.click('#mxdet');await page.click('[data-sp="@me"]');await page.click('[data-sp="용자"]');await page.click('#mxs');await page.waitForTimeout(150);assert.deepEqual(await page.evaluate(()=>R.travel.trips[0].money.ex[4].split),['아인']);
  /* 2026-12-25 지희: 여행 일기엔 「오늘 쓴 돈」이 없어요(여행비에서 적어요) */
  await page.evaluate(()=>CTWTravel.go({v:'diary',id:'tA',d:1}));assert.equal(await page.$('#tvxn'),null);assert.doesNotMatch(await page.textContent('#tvb'),/오늘 쓴 돈/);
  await page.evaluate(()=>CTWTravel.go({v:'money',id:'tA'}));
  /* 6단계: 여권 한 쪽(쓴 돈 · 일기 쓴 날 · 가장 기억에 남는 순간) */
  await page.evaluate(()=>{R.travel.trips[0].done=true;CTWTravel.go({v:'pass',id:'tA'})});await page.fill('#tvbest','강물에 비친 저녁 불빛');await page.waitForTimeout(700);
  const sm=await page.textContent('#tvb');assert.match(sm,/630,000원/);assert.match(sm,/일기 쓴 날\s*1일/);assert.match(sm,/2 \/ 2쪽/,'여행마다 한 쪽이 아니에요');assert.equal(await page.evaluate(()=>R.travel.trips[0].best),'강물에 비친 저녁 불빛');
  assert.equal(await page.evaluate(()=>document.querySelectorAll('#tvb .tvppg .tvst>div').length),2,'이 여행 도장만 보여야 해요');
  await page.click('#tvb [data-pg="tB"]');assert.match(await page.textContent('#tvb .tvppg'),/제주/);
  /* 공유하기: 여행 결산(정산 포함) · 여행 안내문 → 쪽 그림, PDF는 %PDF로 시작 */
  const shr=await page.evaluate(async()=>{const a=await CTWTravel.sharePages('tA','sum'),g=await CTWTravel.sharePages('tA','guide'),J=await Promise.all(a.map(c=>CTWTravel.jpeg(c))),pdf=CTWTravel.pdfOf(J),head=new TextDecoder().decode((await pdf.arrayBuffer()).slice(0,8));return {a:a.length,g:g.length,w:a[0].width,h:a[0].height,head,size:pdf.size}});
  assert.ok(shr.a>=1&&shr.g>=1);assert.equal(shr.w,1080);assert.equal(shr.h,1527);assert.equal(shr.head,'%PDF-1.4');assert.ok(shr.size>10000);
  /* 2026-12-26: ⋯ 대신 페이지마다 공유 아이콘 — 그 페이지만 */const pr=await page.evaluate(async()=>{const o={};for(const w of ['book','plan','pack','money'])o[w]=(await CTWTravel.sharePages('tA',w)).length;return o});assert.ok(Object.values(pr).every(n=>n>=1),JSON.stringify(pr));
  await page.evaluate(()=>CTWTravel.go({v:'money',id:'tA'}));await page.click('#svTV .tvhs');assert.ok(await page.$('#tvb .tvshare [data-shh="pdf"]'),'공유 고르기가 안 열려요');assert.match(await page.textContent('#tvb .tvshare'),/가계부 보내기/);
  await page.evaluate(()=>CTWTravel.go({v:'trip',id:'tA'}));assert.equal(await page.$('#svTV .tvhs'),null,'여행 메뉴엔 공유 아이콘 없음');
  await page.evaluate(()=>{R.travel.trips[0].done=false});
  /* 지도: 마친 여행(서귀포 → 제주)은 저절로, 가고 싶은 곳은 직접 */
  await page.evaluate(()=>CTWTravel.go({v:'map',m:'kr'}));await page.waitForSelector('#tvmap path[data-name="제주"].v',{timeout:5000});
  await page.click('#tvmap path[data-name="강원"]',{force:true});await page.click('[data-mk="2"]');assert.equal(await page.evaluate(()=>R.travel.marks.kr['강원']),2);assert.ok(await page.$('#tvmap path[data-name="강원"].w'));
  await page.click('[data-mp="w"]');await page.waitForSelector('#tvmap path[data-name="대한민국"].v',{timeout:8000,state:'attached'});await page.selectOption('#tvmsel','일본');await page.click('[data-mk="1"]');
  assert.ok(await page.$('#tvmap path[data-name="일본"].v'));assert.match(await page.textContent('#tvmct'),/다녀온 곳 2/);
  noErr(errors,'여행자 수첩 2단계');await ctx.close()});
test('여행자 수첩 3단계: 캐리어 꾸미기(스티커·키링/네임택, 방 캐리어에도) · 여행 일기 사진 프레임·스티커',async()=>{
  const trip={id:'tA',title:'오사카의 봄',country:'일본',cities:'오사카',start:'2027-04-12',end:'2027-04-13',cover:'cover3',done:false,pack:[],plan:{}};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,furnBy:{sage:{tcase:{hid:0}}},travel:{trips:[trip],wishes:[],passport:{nick:'지희'}}},DONE),wait:1000});
  await page.evaluate(()=>{window.CTW_OLD_STICKERS=1;openSub('tv')});await page.click('#tvb [data-go*="deco"]');
  /* 스티커 붙이기 → 고르기 → 돌리기·크기·끌기 */
  await page.click('[data-add="move01"]');assert.equal(await page.evaluate(()=>R.travel.deco.st.length),1);const id=await page.evaluate(()=>R.travel.deco.st[0].id);
  await page.click('[data-tl="r"]');await page.click('[data-tl="p"]');const s1=await page.evaluate(()=>R.travel.deco.st[0]);assert.equal(s1.r,15);assert.ok(s1.w>.3);
  const bx=await page.locator('#tvb .tvsk[data-sk="'+id+'"]').boundingBox();await page.mouse.move(bx.x+bx.width/2,bx.y+bx.height/2);await page.mouse.down();await page.mouse.move(bx.x+bx.width/2-60,bx.y+bx.height/2+10,{steps:6});await page.mouse.up();
  assert.ok(await page.evaluate(x=>R.travel.deco.st[0].x<x,s1.x),'끌어도 안 움직여요');
  /* 기록 양식: 세 줄 글자 */
  await page.click('[data-pc="form"]');await page.click('[data-add="form1"]');assert.equal(await page.$('[data-ln="line1"]'),null,'글자 칸은 숨겨 두기로 했어요(2026-12-20)');
  await page.evaluate(()=>{window.CTW_FORM_TOOLS=1;CTWTravel.go({v:'deco'})});await page.locator('#tvb .tvsk').nth(1).dispatchEvent('pointerdown',{bubbles:true,pointerId:1,clientX:0,clientY:0});await page.locator('#tvb .tvstage').dispatchEvent('pointerup',{pointerId:1});await page.fill('[data-ln="line1"]','ICN · KIX');await page.waitForTimeout(700);
  assert.equal(await page.evaluate(()=>R.travel.deco.st[1].f.line1),'ICN · KIX');await page.waitForFunction(()=>[...document.querySelectorAll('#tvb .tvsk [data-field="line1"]')].some(x=>x.textContent==='ICN · KIX'),null,{timeout:5000});
  /* 네임택: 별명 → 방의 캐리어에도, 원래 장식은 빼요 */
  await page.click('[data-ch="tag3"]');await page.fill('#tvtg','지희의 가방');await page.waitForTimeout(600);assert.deepEqual(await page.evaluate(()=>[R.travel.deco.charm,R.travel.deco.tag]),['tag3','지희의 가방']);
  await page.evaluate(()=>CTWTravel.caseDeco());await page.waitForFunction(()=>{const f=CTWRoom.L.find(q=>q.k==='tcase');const t=f.el.querySelector('.tvroomdeco [data-field="name"]');return t&&t.textContent==='지희의 가방'&&f.el.querySelector('img.fuimg').src.indexOf('tcase0.png')>=0&&f.el.querySelectorAll('.tvroomdeco .tvsk').length===2},null,{timeout:5000});
  assert.equal(await page.evaluate(()=>getComputedStyle(CTWRoom.L.find(q=>q.k==='tcase').el.querySelector('.tvroomdeco')).pointerEvents),'none','방 스티커가 누르기를 막아요');
  await page.click('[data-ch=""]');await page.evaluate(()=>CTWTravel.caseDeco());assert.ok(await page.evaluate(()=>/\/tcase\.png/.test(CTWRoom.L.find(q=>q.k==='tcase').el.querySelector('img.fuimg').src)),'처음 그대로로 안 돌아가요');
  /* 떼기는 두 번 누르지 않아도 바로 (되돌리기 쉬워서) */
  /* 다른 스티커 밑에 깔려 있어도 고를 수 있게 그 스티커에 바로 눌러요 */
  await page.locator('#tvb .tvsk[data-sk="'+id+'"]').dispatchEvent('pointerdown',{bubbles:true,pointerId:1,clientX:0,clientY:0});await page.locator('#tvb .tvstage').dispatchEvent('pointerup',{pointerId:1});await page.click('[data-tl="x"]');assert.equal(await page.evaluate(()=>R.travel.deco.st.length),1);
  /* 여행 일기: 사진 + 프레임 + 스티커 */
  await page.evaluate(()=>CTWTravel.go({v:'diary',id:'tA',d:0}));await page.click('#tvdbk');
  const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.click('#tvaddph')]);await fc.setFiles(require('path').join(__dirname,'fixture-drawing.jpg'));
  await page.waitForFunction(()=>{const d=R.travel.trips[0].diary;return d&&d['2027-04-12']&&d['2027-04-12'].deco.some(x=>x.ph)},null,{timeout:8000});
  const ph=await page.evaluate(()=>R.travel.trips[0].diary['2027-04-12'].deco.find(x=>x.ph).ph);assert.ok(await page.evaluate(k=>idbGet('tv_'+k).then(v=>typeof v==='string'&&v.indexOf('data:image/jpeg')===0),ph),'사진이 저장 안 됐어요');
  assert.equal(await page.evaluate(()=>R.travel.trips[0].diary['2027-04-12'].deco[0].fr),'none','사진은 처음엔 프레임 없이(다이어리처럼)');await page.click('[data-fr="frame1"]');
  await page.waitForSelector('#tvb .tvph svg image[clip-path]',{state:'attached',timeout:5000});assert.equal(await page.evaluate(()=>R.travel.trips[0].diary['2027-04-12'].deco[0].fr),'frame1');
  /* 2026-12-29: 다이어리와 같은 스티커 상자(스티커·소품·문구·여행·음식·동물), 사진은 프레임 없이도, 형광펜 */
  await page.click('[data-fr="none"]');assert.equal(await page.evaluate(()=>R.travel.trips[0].diary['2027-04-12'].deco[0].fr),'none');assert.ok(await page.$('#tvb .tvdyst .tvphp img'),'프레임 없는 사진');
  await page.click('#tvdkok');await page.click('#tvdbk');assert.deepEqual(await page.$$eval('#tvb [data-mt]',L=>L.map(x=>x.textContent)),['스티커','소품','문구','여행','음식','동물']);await page.click('[data-mt="f"]');await page.click('#tvb .tvdkg [data-mk]');
  const dk2=await page.evaluate(()=>R.travel.trips[0].diary['2027-04-12'].deco);assert.equal(dk2.length,2);assert.match(dk2[1].m,/^f/,'다이어리 스티커가 안 붙어요');assert.ok(await page.$('#tvb .tvdyst .tvsk img.tvpng'));
  await page.click('#tvdkpen');{const bb=await (await page.$('#tvdyk')).boundingBox();await page.mouse.move(bb.x+20,bb.y+30);await page.mouse.down();await page.mouse.move(bb.x+200,bb.y+36,{steps:6});await page.mouse.up()}
  const hl=await page.evaluate(()=>R.travel.trips[0].diary['2027-04-12'].hl);assert.equal(hl.length,1);
  /* 2026-12-29: 형광펜 처음 켜면 말풍선(두 손가락 안내), 알겠어요 → 다시 안 떠요 */assert.ok(await page.$('.ctw-ptip'),'처음 형광펜 말풍선이 없어요');await page.click('.ctw-ptip button');assert.equal(await page.evaluate(()=>R.penTip.done),1);assert.equal(await page.$('.ctw-ptip'),null);assert.equal(hl[0].a[1],hl[0].b[1],'형광펜이 가로로 반듯하게');
  await page.click('#tvhlu');assert.equal(await page.evaluate(()=>R.travel.trips[0].diary['2027-04-12'].hl),undefined,'되돌리기');
  /* 2026-12-28 여행 일기: 오늘의 여행 사진 하루 10장 — 처음 넣으면 대표 사진(★), 크게 보기에서 ★ 빼기 · 지우기 */
  /* 2026-12-29: 꾸미기는 줄 노트 위에서 바로 — 다 했어요 → 평소 바 */assert.ok(await page.$('#tvb .tvdyst .tvsk'),'붙인 게 일기 위에 안 보여요');await page.click('#tvdkok');assert.ok(await page.$('#tvdbd'));assert.ok(await page.$('#tvb .tvdyst:not(.edit) .tvsk'),'다 했어요 뒤에도 붙인 게 보여야 해요');
  assert.equal(await page.evaluate(()=>R.travel.trips[0].diary['2027-04-12'].ph),undefined,'페이지 사진이 여행 사진에 들어갔어요');
  const fx=require('path').join(__dirname,'fixture-drawing.jpg');const [fc2]=await Promise.all([page.waitForEvent('filechooser'),page.click('#tvdypa')]);await fc2.setFiles([fx,fx]);
  await page.waitForFunction(()=>(R.travel.trips[0].diary['2027-04-12'].ph||[]).length===2,null,{timeout:8000});
  const [b1,b2]=await page.evaluate(()=>R.travel.trips[0].diary['2027-04-12'].ph);assert.equal(await page.evaluate(()=>R.travel.trips[0].cph),b1);
  assert.match(await page.textContent('#tvdyp'),/2 \/ 10/);
  /* 2026-12-30: 크게 보기에서 옆으로 넘기기 · ‹ › · 「1 / 2」 */await page.click('[data-dph="'+b1+'"]');assert.equal(await page.textContent('.tvdylb .cnt'),'1 / 2');{const bb=await (await page.$('.tvdylb img')).boundingBox();await page.mouse.move(bb.x+bb.width*.8,bb.y+bb.height/2);await page.mouse.down();await page.mouse.move(bb.x+bb.width*.1,bb.y+bb.height/2,{steps:6});await page.mouse.up()}assert.equal(await page.textContent('.tvdylb .cnt'),'2 / 2','옆으로 넘기기가 안 돼요');await page.click('.tvdylb .nv.p');assert.equal(await page.textContent('.tvdylb .cnt'),'1 / 2');await page.click('.tvdylb .x');
  await page.click('[data-dph="'+b2+'"]');await page.click('.tvdylb [data-a="s"]');await page.click('.tvdylb .x');assert.equal(await page.evaluate(()=>R.travel.trips[0].cph),b2,'★ 대표 사진이 안 바뀌어요');
  await page.click('[data-dph="'+b2+'"]');await page.click('.tvdylb [data-a="s"]');await page.click('.tvdylb .x');assert.equal(await page.evaluate(()=>R.travel.trips[0].cph),undefined,'★ 대표 사진 빼기가 안 돼요');
  await page.click('[data-dph="'+b2+'"]');await page.click('.tvdylb [data-a="d"]');await page.click('.tvdylb [data-a="d"]');await page.waitForTimeout(300);await page.click('.tvdylb .x');await page.waitForTimeout(200);
  assert.equal(await page.evaluate(k=>idbGet('tv_'+k).then(v=>v==null),b2),true,'지운 사진이 남아요');assert.deepEqual(await page.evaluate(()=>R.travel.trips[0].diary['2027-04-12'].ph),[b1]);
  /* 아래 바: 날짜 고르기 · 완료 */
  await page.click('#tvdbd');await page.click('.tvdyds [data-i="1"]');assert.equal(await page.evaluate(()=>CTWTravel.view().d),1);await page.click('#tvdbd');await page.click('.tvdyds [data-i="0"]');
  /* 오늘 먹은 것: 일기에서 ＋ → 그 날로 저장하고 일기로 돌아와요 */
  await page.click('#tvdyfa');await page.fill('#tvfdm','쌀국수');await page.click('[data-st="3"]');await page.click('#tvfds');await page.waitForTimeout(200);
  assert.equal(await page.evaluate(()=>CTWTravel.view().v),'diary','먹은 것을 저장하면 일기로 돌아와요');assert.match(await page.textContent('#tvdyf'),/쌀국수/);
  assert.equal(await page.evaluate(()=>R.travel.trips[0].food.find(f=>f.name==='쌀국수').date),'2027-04-12');
  await page.click('#tvdbo');assert.equal(await page.evaluate(()=>CTWTravel.view().v),'trip','완료는 여행 메뉴로');await page.evaluate(()=>CTWTravel.go({v:'diary',id:'tA',d:0}));
  assert.equal(await page.evaluate(k=>idbGet('tv_'+k).then(v=>typeof v==='string'),ph),true,'페이지 사진까지 지워졌어요');
  assert.match(await page.evaluate(()=>{CTWTravel.go({v:'trip',id:'tA'});return document.getElementById('tvb').textContent}),/여행 일기\s*1편/,'사진만 붙인 날도 일기로 세요');
  /* 여행을 지우면 사진도 같이 지워요 */
  /* 2026-12-26: ⋯ 없음 — 첫 화면 카드를 꾹 눌러 지워요 */await page.evaluate(()=>CTWTravel.go({v:'home'}));await page.waitForTimeout(200);{const bb=await (await page.$('.tvpp[data-tid="tA"]')).boundingBox();await page.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await page.mouse.down();await page.waitForTimeout(900);await page.mouse.up();await page.waitForTimeout(250);await page.click('.tvdlg [data-ok]');}await page.waitForTimeout(400);assert.equal(await page.evaluate(k=>idbGet('tv_'+k).then(v=>v==null),ph),true,'여행을 지웠는데 사진이 남아요');
  noErr(errors,'여행자 수첩 3단계');await ctx.close()});
test('여행자 수첩 5단계: 맨 위 줄 하나 · 지난 여행 「다녀왔어요?」 · 예약 칸 · 오늘 갈 곳 체크 · 나라 돈 단위 · 날짜 바꾸면 일정도 옮기기',async()=>{
  const trips=[{id:'tA',title:'오사카',country:'일본',cities:'오사카',start:'2027-04-12',end:'2027-04-14',people:'',cover:'cover1',done:false,step:5,pack:[],plan:{'2027-04-13':[{id:'p1',time:'10:00',t:'오사카성',kind:'see'}]},diary:{'2027-04-14':{line:'마지막 날'}},money:{ex:[{id:'e1',date:'2027-04-13',cat:'food',amt:1000,cur:'JPY',rate:9,krw:9000}],rates:{JPY:9}},book:[{id:'b1',kind:'stay',name:'숙소',date:'2027-04-12',date2:'2027-04-14'}]},
    {id:'tP',title:'제주',country:'',cities:'제주',start:'2026-11-01',end:'2026-11-03',cover:'cover2',done:false,pack:[],plan:{}}];
  const {page,ctx,errors}=await open({seed:{goRoom:1,travel:{trips,wishes:[],passport:{}}},wait:800});
  await page.evaluate(()=>openSub('tv'));assert.equal((await page.textContent('#svTV .record-back')).trim(),'‹ 방');assert.equal(await page.$$eval('#tvb .tvpp.new',a=>a.length),0,'새 여행 버튼이 두 개예요');
  /* 도착일이 지났는데 안 마친 여행: 카드에 「다녀왔어요?」, 누르면 마지막 날(여행 끝!) */
  assert.match(await page.textContent('#tvb .tvpp:has-text("제주")'),/다녀왔어요\? 도장 받기/);
  await page.click('#tvb .tvpp:has-text("제주")');assert.ok(await page.$('#tvfin'),'지난 여행 카드가 여행 끝으로 안 가요');
  /* 맨 위 줄: 제목은 여행 이름, ‹ 나의 여행, ⋯ 전체 메뉴 — 예전 ‹ 줄은 없어요 */
  assert.match(await page.textContent('#tvb .tvdh h2'),/^제주/);assert.match(await page.textContent('#svTV .record-back'),/여행자 수첩/);assert.equal(await page.$('#svTV .tvhm'),null,'⋯ 없음');assert.equal(await page.$('#tvb .tvbk'),null);
  await page.evaluate(()=>CTWTravel.go({v:'diary',id:R.travel.trips.find(x=>x.title&&/제주/.test(x.title)).id}));assert.match(await page.textContent('#tvb #tvdyf'),/오늘 먹은 것/,'먹은 것은 일기에서');await page.evaluate(()=>CTWTravel.go({v:'trip',id:R.travel.trips.find(x=>x.title&&/제주/.test(x.title)).id}));
  await page.evaluate(()=>closeSub());assert.equal(await page.evaluate(()=>!!document.querySelector('#tvb #tvnew')&&!document.querySelector('#svTV .tvhm')&&document.querySelector('#svTV .record-title').textContent==='여행자 수첩'),true,'첫 화면 맨 위 줄이 안 돌아와요');
  /* 예약: 아직 없는 칸(비행기·교통)만 「눌러서 적기」 */
  await page.evaluate(()=>CTWTravel.go({v:'book',id:'tA'}));assert.deepEqual(await page.$$eval('[data-bnew]',a=>a.map(x=>x.dataset.bnew)),['flight','move']);
  await page.click('[data-bnew="flight"]');await page.fill('#tvbn','KE723');await page.click('#tvbs');assert.equal(await page.evaluate(()=>R.travel.trips[0].book.find(b=>b.kind==='flight').name),'KE723');assert.deepEqual(await page.$$eval('[data-bnew]',a=>a.map(x=>x.dataset.bnew)),['move']);
  /* 여행 중: 오늘 갈 곳을 누르면 「다녀왔어요」 */
  await page.evaluate(()=>CTWTravel.go({v:'diary',id:'tA',d:1}));await page.click('#tvdyg');await page.click('[data-vk="p1"]');assert.equal(await page.evaluate(()=>R.travel.trips[0].plan['2027-04-13'][0].ok),true,'오늘 갈 곳 체크가 안 돼요');
  assert.equal(await page.$('#tvfin'),null,'가운데 날에 여행 끝 버튼이 보여요');
  /* 나라를 일본으로 적었으면 엔으로 시작 */
  await page.evaluate(()=>CTWTravel.go({v:'mx',id:'tA',e:'new'}));assert.equal(await page.inputValue('#mxc'),'JPY','일본 여행인데 엔으로 시작 안 해요');await page.click('#mxdet');await page.click('[data-src="manual"]');assert.equal(await page.inputValue('#mxr'),'900');
  /* 날짜를 바꾸면 물어보고, 옮기면 n일차 → 새 n일차(짧아지면 마지막 날로), 예약은 바뀐 날수만큼 */
  await page.evaluate(()=>CTWTravel.go({v:'form',id:'tA'}));await page.fill('#tvst','2027-05-01');await page.fill('#tven','2027-05-02');await page.click('#tvsv');
  assert.ok(await page.$('#tvshq'),'날짜를 바꿨는데 일정 옮기기를 안 물어봐요');assert.equal(await page.evaluate(()=>R.travel.trips[0].start),'2027-04-12','묻기 전에 저장됐어요');
  await page.click('[data-sh="y"]');await page.waitForTimeout(300);const x=await page.evaluate(()=>R.travel.trips[0]);
  assert.equal(x.start,'2027-05-01');assert.deepEqual(Object.keys(x.plan),['2027-05-02']);assert.deepEqual(Object.keys(x.diary),['2027-05-02']);assert.equal(x.diary['2027-05-02'].line,'마지막 날');
  assert.equal(x.money.ex[0].date,'2027-05-02');const st=x.book.find(b=>b.kind==='stay');assert.equal(st.date,'2027-05-01');assert.equal(st.date2,'2027-05-03');
  /* 「그대로 두기」는 날짜만 바꿔요 */
  await page.evaluate(()=>CTWTravel.go({v:'form',id:'tA'}));await page.fill('#tvst','2027-05-10');await page.fill('#tven','2027-05-11');await page.click('#tvsv');await page.click('[data-sh="n"]');await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>R.travel.trips[0].start),'2027-05-10');assert.deepEqual(await page.evaluate(()=>Object.keys(R.travel.trips[0].plan)),['2027-05-02']);
  /* 6단계 먹은 것: 식비는 저절로(이름·가격), 사진·별점만 더하고, 직접 더한 음식도 */
  await page.evaluate(()=>{R.travel.trips[0].money.ex[0].memo='라멘';CTWTravel.go({v:'food',id:'tA'})});assert.match(await page.textContent('#tvb .tvfd'),/라멘[\s\S]*1,000 JPY/);
  await page.click('[data-fd="x:e1"]');await page.click('[data-st="3"]');const fx=require('path').join(__dirname,'fixture-drawing.jpg');const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.click('#tvfdp')]);await fc.setFiles(fx);
  await page.waitForSelector('#tvb .tvfdf .tvbest img',{timeout:8000});await page.click('#tvfds');const f1=await page.evaluate(()=>R.travel.trips[0].food[0]);assert.equal(f1.ex,'e1');assert.equal(f1.st,3);assert.ok(f1.ph);
  assert.ok(await page.evaluate(k=>idbGet('tv_'+k).then(v=>typeof v==='string'),f1.ph),'음식 사진이 저장 안 됐어요');
  await page.click('#tvfdn');await page.fill('#tvfdm','명란 오니기리');await page.click('[data-st="2"]');await page.click('#tvfds');assert.equal(await page.evaluate(()=>CTWTravel.foods('tA').length),2);
  await page.click('[data-fd="x:e1"]');await page.click('#tvfdx');await page.click('#tvfdx');await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>CTWTravel.foods('tA').length),1,'지운 식비 음식이 남아 있어요');
  assert.equal(await page.evaluate(k=>idbGet('tv_'+k).then(v=>v==null),f1.ph),true,'지운 음식 사진이 폰에 남아요');assert.equal(await page.evaluate(()=>R.travel.trips[0].money.ex.length),1,'먹은 것을 지웠는데 가계부 지출까지 지워졌어요');
  noErr(errors,'여행자 수첩 5단계');await ctx.close()});
test('여행 스티커를 다이어리(TODAY·주간)와 바디노트 끼니에서도: 「여행」「음식」 칸, 글자 스티커는 빼요',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1},DONE),wait:1000});
  await page.evaluate(()=>openSub('dt'));await page.waitForTimeout(500);await page.click('.wm-bar:not([hidden]) [aria-label="스티커로 꾸미기"]');await page.click('.wm-bar:not([hidden]) [aria-label="스티커 고르기"]');
  const TR='.dtray:not([hidden])';await page.waitForSelector(TR);
  const tabs=await page.$$eval(TR+' .tabs button',b=>b.map(x=>x.textContent));assert.deepEqual(tabs,['스티커','소품','문구','여행','음식','동물']);
  await page.click(TR+' .tabs button:nth-child(4)');const ks=await page.$$eval(TR+' .grid button',b=>b.map(x=>x.dataset.k));
  assert.equal(ks.length,40,'여행 스티커는 40종(글자 스티커 10종 빼고)');assert.ok(ks.every(k=>/^v-(move|gear|nature|place|route|mail)\d\d$/.test(k)),'글자 스티커가 들어갔어요');
  await page.click(TR+' .grid button[data-k="v-move01"]');await page.waitForTimeout(300);
  const ob=await page.evaluate(()=>Object.values(R.dpg.t).flatMap(e=>e.ob||[]));assert.equal(ob[ob.length-1].k,'v-move01');
  assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#svDT .dob img')].some(i=>/travel\/st\/move01\.svg/.test(i.src)&&i.naturalWidth>0)),'다이어리에 여행 스티커 그림이 안 보여요');
  await page.click('.wm-bar:not([hidden]) [aria-label="스티커 고르기"]');await page.waitForSelector(TR);await page.click(TR+' .tabs button:nth-child(5)');assert.equal(await page.$$eval(TR+' .grid button',b=>b.length),45,'음식 30 + 색연필 과일 15');
  await page.evaluate(()=>closeSub());
  /* 바디노트: 끼니에 음식 그림 하나 (그림만 골라도 저장) */
  await page.evaluate(()=>openSub('hl'));await page.waitForTimeout(400);const ask=await page.$('button:text-is("괜찮아요")');if(ask){await ask.click();await page.waitForTimeout(400)}await page.click('#hlb [data-add="meal"]');
  assert.equal(await page.$$eval('#hlb .hlfoods button',b=>b.length),20);await page.click('#hlb [data-fd="food05"]');await page.click('#hlb [data-fd="food07"]');await page.click('#hlms');
  const ms=await page.evaluate(()=>Object.values(R.health.days).flatMap(d=>d.meals));assert.equal(ms.length,1);assert.equal(ms[0].st,'food07');assert.ok(await page.$('#hlb .hlmf img.hlfd2[src*="deco/food07.svg"]'),'끼니 목록에 음식 그림이 없어요');
  await page.click('#hlb [data-meal]');assert.ok(await page.$('#hlb [data-fd="food07"].on'));await page.click('#hlb [data-fd="food07"]');await page.fill('#hlmm','라멘');await page.click('#hlms');
  assert.equal(await page.evaluate(()=>Object.values(R.health.days).flatMap(d=>d.meals)[0].st),undefined,'그림을 다시 눌러 빼도 남아 있어요');
  noErr(errors,'여행 스티커 다이어리·바디노트');await ctx.close()});
test('색연필 스티커 80종(동생): 동물 칸에 동물·견종·비숑, 문구 칸에 핀+마스킹테이프(두 칸 가로로), 과일은 음식, 생활은 소품 — 붙이고 다시 열어도 그대로',async()=>{
  let {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1},DONE),wait:1000,w:390});
  const TR='.dtray:not([hidden])',openTray=async()=>{await page.click('.wm-bar:not([hidden]) [aria-label="스티커 고르기"]');await page.waitForSelector(TR)};
  await page.evaluate(()=>openSub('dt'));await page.waitForTimeout(500);await page.click('.wm-bar:not([hidden]) [aria-label="스티커로 꾸미기"]');await openTray();
  const keys=async n=>{await page.click(TR+' .tabs button:nth-child('+n+')');return page.$$eval(TR+' .grid button',b=>b.map(x=>x.dataset.k))};
  const an=await keys(6);assert.equal(an.length,35);assert.deepEqual([an[0],an[14],an[15],an[24],an[25],an[34]],['a-ani01','a-ani15','a-dog01','a-dog10','a-bichon01','a-bichon10']);
  const st=await keys(3);assert.deepEqual(st.filter(k=>/^p\d$/.test(k)),['p0','p1','p2','p3'],'핀이 문구 칸에 그대로 있어야 해요');assert.equal(st.filter(k=>/^p-tape\d\d$/.test(k)).length,15);
  const tp=await page.$eval(TR+' .grid button[data-k="p-tape01"]',b=>{const r=b.getBoundingClientRect(),c=b.parentElement.querySelector('button[data-k="p0"]').getBoundingClientRect();return [r.width/c.width,r.width/r.height]});
  assert.ok(tp[0]>1.8,'테이프가 두 칸을 안 차지해요 '+tp[0]);assert.ok(tp[1]>2.2,'테이프 칸이 가로로 길지 않아요');
  assert.ok((await keys(5)).includes('f-fruit15'));assert.ok((await keys(2)).includes('e-life01'));
  /* 테이프·비숑 붙이기 → 원래 비율, 테이프는 길게 */
  await page.click(TR+' .tabs button:nth-child(3)');await page.click(TR+' .grid button[data-k="p-tape03"]');await page.waitForTimeout(300);
  await openTray();await page.click(TR+' .tabs button:nth-child(6)');await page.click(TR+' .grid button[data-k="a-bichon01"]');await page.waitForTimeout(300);
  const ob=await page.evaluate(()=>Object.values(R.dpg.t).flatMap(e=>e.ob||[]).map(o=>[o.k,o.s]));const t3=ob.find(o=>o[0]==='p-tape03'),b1=ob.find(o=>o[0]==='a-bichon01');assert.ok(t3&&b1);assert.ok(t3[1]>b1[1]*1.8,'테이프가 너무 작게 붙어요 '+JSON.stringify(ob));
  await page.waitForFunction(()=>[...document.querySelectorAll('#svDT .dob img')].filter(i=>/assets\/i\/pencil\//.test(i.src)&&i.naturalWidth>0).length>=2,{timeout:5000});
  const ar=await page.evaluate(()=>[...document.querySelectorAll('#svDT .dob img')].filter(i=>/pencil\/tape-03/.test(i.src)).map(i=>{const r=i.getBoundingClientRect();return [+(r.width/r.height).toFixed(2),+(i.naturalWidth/i.naturalHeight).toFixed(2)]})[0]);
  assert.ok(ar&&Math.abs(ar[0]-ar[1])<0.05,'테이프 비율이 바뀌었어요 '+ar);
  await page.evaluate(()=>{try{saveR()}catch(e){}});await page.reload();await page.waitForTimeout(1200);
  assert.deepEqual(await page.evaluate(()=>Object.values(R.dpg.t).flatMap(e=>e.ob||[]).map(o=>o.k).filter(k=>/^(p-tape|a-)/.test(k))),['p-tape03','a-bichon01'],'다시 여니 스티커가 없어요');
  noErr(errors,'색연필 스티커');await ctx.close()});
test('스티커 고르기 창: 가운데 ^ 를 위로 끌면 커지고, 톡 누르면 원래대로, 스티커 칸은 한 줄에 7개(2026-12-16 지희)',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1},DONE),wait:1000,w:390});
  await page.evaluate(()=>openSub('dt'));await page.waitForTimeout(500);await page.click('.wm-bar:not([hidden]) [aria-label="스티커로 꾸미기"]');await page.click('.wm-bar:not([hidden]) [aria-label="스티커 고르기"]');
  const TR='.dtray:not([hidden])';await page.waitForSelector(TR);await page.waitForTimeout(300);
  assert.equal(await page.$eval(TR+' .grid',e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),7,'스티커가 한 줄에 7개가 아니에요');
  const H=()=>page.$eval(TR,e=>Math.round(e.getBoundingClientRect().height)),h0=await H();
  const g=await page.$eval(TR+' .ctw-tray-grip',e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
  await page.mouse.move(g[0],g[1]);await page.mouse.down();await page.mouse.move(g[0],g[1]-200,{steps:8});await page.mouse.up();await page.waitForTimeout(200);
  const h1=await H();assert.ok(h1>=h0+180,'위로 끌어도 창이 안 커져요 '+h0+'→'+h1);
  assert.ok(await page.$eval(TR,e=>e.getBoundingClientRect().top>60),'창이 화면 위를 다 덮어요');
  assert.ok(await page.evaluate(()=>+localStorage.getItem('ctw.trayH')>0),'창 크기를 기억 안 해요');
  await page.click(TR+' .ctw-tray-grip');await page.waitForTimeout(200);assert.equal(await H(),h0,'톡 누르면 원래 크기로');
  await page.click(TR+' .ctw-tray-grip');await page.waitForTimeout(200);assert.ok(await H()>h0+100,'톡 누르면 크게');
  await page.click(TR+' .grid button');await page.waitForTimeout(200);assert.ok(await page.evaluate(()=>document.querySelectorAll('#dtw .dol .dob').length>0),'큰 창에서도 스티커가 붙어야 해요');
  noErr(errors,'스티커 창 손잡이');await ctx.close()});
test('달력 꾸미기: 스티커를 아래로 끌어도 방으로 안 나가요(화면 밀기·당겨서 새로고침 막기), 스티커는 그대로 옮겨져요',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1},DONE),wait:1000,touch:true});
  await page.evaluate(()=>openSub('dk'));await page.waitForTimeout(500);await page.evaluate(()=>document.querySelector('#dkw .kst').click());await page.waitForTimeout(300);
  await page.evaluate(()=>{const t=document.querySelector('.dtray:not([hidden])');t.querySelector('.tabs button:nth-child(5)').click()});await page.waitForTimeout(150);
  await page.evaluate(()=>{const t=document.querySelector('.dtray:not([hidden])');t.querySelector('.grid button[data-k="f-food10"]').click()});await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('ctw-decoing')),true,'꾸미기 중 표시가 없어요');
  assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).overscrollBehaviorY),'none','꾸미기 중엔 당겨서 새로고침을 막아야 해요');
  await page.evaluate(()=>{window.__mv=[];document.addEventListener('touchmove',e=>window.__mv.push(e.defaultPrevented),{passive:true})});
  const r=await page.$eval('#dkw .dol .dob',e=>{const b=e.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]}),y0=await page.evaluate(()=>R.dpg.ko[Object.keys(R.dpg.ko)[0]][0].y);
  const cdp=await ctx.newCDPSession(page),T=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  /* 아래로 끌면서 오른쪽으로 많이 밀어도(예전엔 화면 밀기로 닫혔을 길) */
  await T('touchStart',r[0],r[1]);for(let i=1;i<=10;i++){await T('touchMove',r[0]+i*14,r[1]+i*20);await page.waitForTimeout(16)}await T('touchEnd');await page.waitForTimeout(400);
  assert.equal(await page.evaluate(()=>document.getElementById('sub').hidden),false,'스티커를 끌었더니 달력이 닫혔어요');
  assert.ok(await page.evaluate(()=>window.__mv.length>0&&window.__mv.every(Boolean)),'스티커를 끄는 동안 화면 움직임을 안 막아요');
  assert.ok(await page.evaluate(()=>R.dpg.ko[Object.keys(R.dpg.ko)[0]][0].y)>y0+10,'스티커가 아래로 안 옮겨졌어요');
  /* 꾸미기 중엔 빈 곳을 밀어도 안 닫혀요 */
  await T('touchStart',40,600);for(let i=1;i<=8;i++){await T('touchMove',40+i*30,600+i*3);await page.waitForTimeout(16)}await T('touchEnd');await page.waitForTimeout(400);
  assert.equal(await page.evaluate(()=>document.getElementById('sub').hidden),false,'꾸미기 중에 밀었더니 닫혔어요');
  /* 꾸미기를 마치면 예전처럼 밀어서 닫기 */
  await page.evaluate(()=>document.querySelector('#dkw .kdone').click());await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('ctw-decoing')),false);
  noErr(errors,'달력 스티커 끌기');await ctx.close()});
test('바디노트 오늘 화면 장식: 줄자·접시·운동화·연필 그림, 맨 위는 목표·현재·차이 한 줄',async()=>{
  const P2=n=>String(n).padStart(2,'0'),d=new Date(),k=o=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()-o);return x.getFullYear()+'-'+P2(x.getMonth()+1)+'-'+P2(x.getDate())};
  const health={version:1,goalG:60000,days:{[k(10)]:{fastingG:64000,meals:[],workouts:[]},[k(0)]:{fastingG:62500,meals:[],workouts:[]}}};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,health},DONE),wait:1000});
  await page.evaluate(()=>openSub('hl'));await page.waitForTimeout(400);const ask=await page.$('button:text-is("괜찮아요")');if(ask){await ask.click();await page.waitForTimeout(400)}
  await page.click('.hlt [data-t="today"]');
  const ics=await page.$$eval('#hlb .bn-art img',x=>x.map(i=>i.getAttribute('src').replace(/^.*\/|\.svg.*$/g,'')));assert.deepEqual(ics,['meal','shoe','pencil']);
  await page.waitForFunction(()=>[...document.querySelectorAll('#hlb .bn-art img')].every(i=>i.complete),null,{timeout:5000}).catch(()=>{});
  assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#hlb .bn-art img')].every(i=>i.alt===''&&i.complete&&i.naturalWidth>0)),'장식 그림이 안 불러와져요');
  /* 하트 진행바·체중 변화 카드는 지희 스케치 최종안으로 빠지고, 목표·현재·차이 한 줄 */
  assert.equal(await page.$('#hlb .bn-track,#hlb .hlcard'),null);assert.deepEqual(await page.evaluate(()=>[hlb.querySelector('#hlgi').value,hlb.querySelector('#hlwi').value,hlb.querySelector('#hldf').textContent]),['60','62.5','+2.5kg']);
  await page.evaluate(()=>{R.health.goalG=null;CTWHealth.go('today')});await page.waitForTimeout(200);assert.equal(await page.textContent('#hldf'),'—','목표가 없으면 —');assert.match(await page.textContent('#hlgc'),/—\s*정하기/);
  noErr(errors,'바디노트 장식');await ctx.close()});
test('남은 것: 영수증 스티커는 가계부 숫자로 · TODAY 사진에도 동생 프레임 5종',async()=>{
  const trip={id:'tA',title:'오사카의 봄',country:'일본',cities:'오사카',start:'2027-04-12',end:'2027-04-13',cover:'cover3',done:false,pack:[],plan:{},
    money:{rates:{},ex:[{id:'x1',date:'2027-04-12',cat:'food',memo:'라멘',amt:54000,cur:'KRW',rate:1,krw:54000},{id:'x2',date:'2027-04-13',cat:'move',amt:6000,cur:'KRW',rate:1,krw:6000}]}};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,furnBy:{sage:{tcase:{hid:0}}},travel:{trips:[trip],wishes:[],passport:{}}},DONE),wait:1000});
  /* 여행 일기 페이지: 그 날 가계부 */
  /* 2026-12-29: 여행 일기 스티커 상자는 다이어리 것이라 영수증은 예전에 붙인 것으로 확인 */
  await page.evaluate(()=>{openSub('tv');const t=R.travel.trips[0];t.diary=t.diary||{};t.diary['2027-04-12']={deco:[{id:'rc1',s:'form4',x:.5,y:.5,w:.5,r:0,link:{t:'tA',d:'2027-04-12'}}]};CTWTravel.go({v:'diary',id:'tA',d:0,pg:1})});
  const it=await page.evaluate(()=>R.travel.trips[0].diary['2027-04-12'].deco[0]);assert.deepEqual(it.link,{t:'tA',d:'2027-04-12'},'영수증이 그 날 가계부에 안 이어졌어요');
  const l3=()=>page.waitForFunction(v=>[...document.querySelectorAll('#tvb .tvsk [data-field="line3"]')].some(x=>x.textContent===v),'',{timeout:1}).catch(()=>null);
  await page.waitForFunction(()=>[...document.querySelectorAll('#tvb .tvsk [data-field="line3"]')].some(x=>x.textContent==='합계 54,000원'),null,{timeout:5000});
  /* 가계부가 바뀌면 영수증도 */
  await page.evaluate(()=>{R.travel.trips[0].money.ex.push({id:'x3',date:'2027-04-12',cat:'shop',amt:6000,cur:'KRW',rate:1,krw:6000});CTWTravel.go({v:'diary',id:'tA',d:0,pg:1})});
  await page.waitForFunction(()=>[...document.querySelectorAll('#tvb .tvsk [data-field="line3"]')].some(x=>x.textContent==='합계 60,000원'),null,{timeout:5000});
  /* 끊으면 그때 숫자 그대로 남고 직접 고칠 수 있어요 */
  await page.locator('#tvb .tvsk').first().dispatchEvent('pointerdown',{bubbles:true,pointerId:1,clientX:0,clientY:0});await page.locator('#tvb .tvstage').dispatchEvent('pointerup',{pointerId:1});
  assert.equal(await page.$('[data-tl="rc"]'),null,'가계부 단추는 숨겨 두기로 했어요(2026-12-20)');await page.evaluate(()=>{window.CTW_FORM_TOOLS=1});await page.locator('#tvb .tvstage').dispatchEvent('pointerdown',{bubbles:true,pointerId:2,clientX:0,clientY:0});await page.locator('#tvb .tvsk').first().dispatchEvent('pointerdown',{bubbles:true,pointerId:1,clientX:0,clientY:0});await page.locator('#tvb .tvstage').dispatchEvent('pointerup',{pointerId:1});
  await page.click('[data-tl="rc"]');const f=await page.evaluate(()=>R.travel.trips[0].diary['2027-04-12'].deco[0]);assert.equal(f.link,undefined);assert.equal(f.f.line3,'합계 60,000원');assert.ok(await page.$('[data-ln="line1"]'),'끊었는데 직접 고칠 칸이 없어요');
  /* 캐리어: 지금 여행(가장 최근)의 합계, 방에도 */
  await page.evaluate(()=>{window.CTW_OLD_STICKERS=1;CTWTravel.go({v:'deco'})});await page.click('[data-pc="form"]');await page.click('[data-add="form4"]');assert.deepEqual(await page.evaluate(()=>R.travel.deco.st[0].link),{t:'tA'});
  await page.evaluate(()=>CTWTravel.caseDeco());await page.waitForFunction(()=>{const e=CTWRoom.L.find(q=>q.k==='tcase').el.querySelector('.tvroomdeco [data-field="line3"]');return e&&e.textContent==='합계 66,000원'},null,{timeout:5000});
  await page.evaluate(()=>closeSub());await page.evaluate(()=>closeSub());
  /* TODAY 사진 프레임 */
  await page.evaluate(()=>openSub('dt'));await page.waitForTimeout(500);
  const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.click('.wm-bar:not([hidden]) [aria-label="사진 붙이기"]')]);await fc.setFiles(require('path').join(__dirname,'fixture-drawing.jpg'));
  await page.waitForFunction(()=>Object.values(R.dpg.t).some(e=>(e.ob||[]).some(o=>o.t==='p')),null,{timeout:8000});
  await page.click('.dsel #dfr');await page.click('.dsel #dfr');assert.equal(await page.evaluate(()=>Object.values(R.dpg.t).flatMap(e=>e.ob||[]).find(o=>o.t==='p').fr),2);
  await page.waitForSelector('#svDT .dpf2 svg.dff2 image[clip-path]',{state:'attached',timeout:5000});assert.ok(await page.$eval('#svDT .dpf2 svg.dff2 image',i=>/^data:image/.test(i.getAttribute('href'))),'프레임 안에 사진이 없어요');
  for(let i=0;i<5;i++)await page.click('.dsel #dfr');assert.equal(await page.evaluate(()=>Object.values(R.dpg.t).flatMap(e=>e.ob||[]).find(o=>o.t==='p').fr),0,'한 바퀴 돌면 프레임 없음');
  noErr(errors,'영수증·TODAY 프레임');await ctx.close()});
test('바디노트: 목표·현재 카드, 목표 체중은 맨 아래에서 한 번, 저장 → 모아보기, 이어쓰기, 오늘 처음이면 기록 화면',async()=>{
  const P2=n=>String(n).padStart(2,'0'),d=new Date(),K=o=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()-o);return x.getFullYear()+'-'+P2(x.getMonth()+1)+'-'+P2(x.getDate())};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,health:{version:1,days:{[K(2)]:{fastingG:75500,meals:[],workouts:[]}}}},DONE),wait:1000});
  await page.evaluate(()=>openSub('hl'));await page.waitForTimeout(400);const ask=await page.$('button:text-is("괜찮아요")');if(ask){await ask.click();await page.waitForTimeout(400)}
  assert.equal(await page.$eval('.hlt button.on',e=>e.dataset.t),'today','오늘 처음인데 기록 화면이 아니에요');
  assert.match(await page.textContent('#hlgc'),/목표\s*—\s*정하기/);assert.doesNotMatch(await page.textContent('#hlb'),/아침 공복/,'「아침 공복」 글자는 뺐어요');
  await page.click('#hlgc');await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>document.activeElement&&document.activeElement.id),'hlgi','목표 카드를 누르면 아래 목표 칸으로 가야 해요');
  await page.fill('#hlgi','70');assert.match(await page.textContent('#hlgc'),/70\s*kg/,'목표 카드가 바로 안 바뀌어요');await page.locator('#hlgi').blur();assert.equal(await page.evaluate(()=>R.health.goalG),70000);
  await page.fill('#hlwi','75');assert.equal(await page.textContent('#hldf'),'+5kg');
  await page.click('#hlsv');await page.waitForTimeout(300);assert.equal(await page.evaluate(k=>R.health.days[k].fastingG,K(0)),75000,'저장 버튼으로 몸무게가 저장 안 됐어요');
  assert.equal(await page.$eval('.hlt button.on',e=>e.dataset.t),'all','저장하면 모아보기로');assert.equal(await page.$('#hlb .hlttl'),null,'My Body Diary 제목은 뺐어요(동생 body-feed-art)');
  assert.deepEqual(await page.$$eval('#hlb .hlseg2 button',x=>x.map(e=>e.textContent)),['주','달','년']);
  /* 다시 열면 오늘 적은 게 있으니 모아보기부터, 「이어쓰기」로 그 날 */
  await page.evaluate(()=>{closeSub();openSub('hl')});await page.waitForTimeout(300);assert.equal(await page.$eval('.hlt button.on',e=>e.dataset.t),'all');
  await page.click('#hlb .hlcont[data-open="'+K(2)+'"]');assert.equal(await page.$eval('.hlt button.on',e=>e.dataset.t),'today');assert.equal(await page.inputValue('#hlwi'),'75.5');
  /* 「이 날 지우기」와 「저장」은 가운데 */
  const c=await page.evaluate(()=>{const r=document.querySelector('#hlb .hlbot').getBoundingClientRect(),a=document.getElementById('hldd').getBoundingClientRect(),b=document.getElementById('hlsv').getBoundingClientRect();return Math.abs((a.left+b.right)/2-(r.left+r.right)/2)});assert.ok(c<4,'아래 단추가 가운데가 아니에요 '+c);
  noErr(errors,'바디노트 카드·저장·모아보기');await ctx.close()});
test('바디노트 모아보기 전체·식단·운동 + 나만의 운동(동생 body-feed-art)',async()=>{
  const P2=n=>String(n).padStart(2,'0'),d=new Date(),K=o=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()-o);return x.getFullYear()+'-'+P2(x.getMonth()+1)+'-'+P2(x.getDate())};
  const days={[K(0)]:{fastingG:60000,meals:[{id:'m1',slot:'lunch',time:'12:40',memo:'비빔밥'},{id:'m2',slot:'dinner',time:'18:20',memo:'',st:'food03'}],workouts:[{id:'w1',name:'산책',minutes:20},{id:'w2',name:'<b>배드민턴</b>',minutes:30,icon:'racket'}],note:'공원 한 바퀴'},
    [K(1)]:{fastingG:60500,meals:[],workouts:[{id:'w3',name:'요가',minutes:15},{id:'w4',name:'알 수 없는 운동',minutes:5,icon:'../x'}]}};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,health:{version:1,days}},DONE),wait:1000});
  await page.evaluate(()=>openSub('hl'));await page.waitForTimeout(400);const ask=await page.$('button:text-is("괜찮아요")');if(ask){await ask.click();await page.waitForTimeout(400)}
  assert.equal(await page.$eval('.hlt button.on',e=>e.dataset.t),'all');
  const f=await page.$$eval('#hlb .hlfil button',x=>x.map(e=>[e.getAttribute('aria-label'),e.getAttribute('aria-pressed'),Math.round(e.getBoundingClientRect().height)]));
  assert.deepEqual(f.map(x=>x[0]),['전체','식단','운동']);assert.equal(f[0][1],'true');assert.ok(f.every(x=>x[2]>=44),'필터 터치 영역이 44px보다 작아요');
  assert.equal(await page.$eval('#hlb .hlday',e=>getComputedStyle(e).borderTopColor),'rgb(175, 216, 237)','하루 상자 테두리가 연하늘색이 아니에요');
  assert.match(await page.textContent('#hlb .hlday mark'),/공원 한 바퀴/);
  assert.equal(await page.evaluate(()=>!!document.querySelector('#hlb b b')),false,'운동 이름이 HTML로 들어가요');
  /* 식단만: 정사각형 3열, 날짜·시간 겹쳐서 */
  const lab0=await page.$eval('#hlb .hlmon b',e=>e.textContent);
  await page.click('#hlb [data-af="meal"]');assert.equal(await page.$eval('#hlb .hlmon b',e=>e.textContent),lab0,'필터를 바꾸면 기간이 유지돼야 해요');
  const sq=await page.$$eval('#hlb .hlsq',x=>x.map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),e.querySelector('.hlov').textContent]}));
  assert.equal(sq.length,2);assert.ok(Math.abs(sq[0][0]-sq[0][1])<=1,'정사각형이 아니에요');assert.match(sq[0][2],/\d\d\.\d\d 18:20/,'늦은 끼니부터 날짜·시간');
  /* 운동만: 아이콘 카드 */
  await page.click('#hlb [data-af="ex"]');
  const ex=await page.$$eval('#hlb .hlexc',x=>x.map(e=>[e.querySelector('img').getAttribute('src').replace(/\?.*$/,''),e.querySelector('span').textContent]));
  assert.deepEqual(ex.map(x=>x[0].split('/').pop()),['walk.svg','racket.svg','yoga.svg','timer.svg'],'운동 그림이 이상해요(산책→걷기, 모르면 스톱워치, 이상한 id는 무시)');
  assert.equal(ex[1][1],'<b>배드민턴</b> 30분');
  /* + 나만의 운동: 오늘 화면에서 이름·시간·소품 */
  await page.click('#hlmine2');await page.waitForTimeout(300);assert.equal(await page.$eval('.hlt button.on',e=>e.dataset.t),'today');
  assert.equal(await page.$$eval('#hlb .hlwics button',x=>x.length),12);assert.equal(await page.$$eval('#hlb .hlwopk [data-wb]',x=>x.length),11);
  await page.fill('#hlwn','배드민턴 연습');await page.fill('#hlwm','40');await page.click('#hlb .hlwics [data-wi="racket"]');await page.click('#hlwo');
  const r=await page.evaluate(k=>({w:R.health.days[k].workouts.slice(-1)[0],c:R.health.customWo}),K(0));
  assert.equal(r.w.icon,'racket');assert.equal(r.w.minutes,40);assert.deepEqual(r.c.map(c=>[c.name,c.icon]),[['배드민턴 연습','racket']]);
  /* 다음엔 저장한 나만의 운동 단추로 바로 */
  await page.click('[data-add="wo"]');await page.click('#hlb .hlwopk [data-wn="배드민턴 연습"]');assert.equal(await page.inputValue('#hlwn'),'배드민턴 연습');await page.fill('#hlwm','10');await page.click('#hlwo');
  await page.click('[data-add="wo"]');await page.click('#hlb .hlwopk [data-wb="swim"]');await page.fill('#hlwm','25');await page.click('#hlwo');
  const ws=await page.evaluate(k=>R.health.days[k].workouts.slice(-2).map(w=>[w.name,w.minutes,w.icon]),K(0));assert.deepEqual(ws,[['배드민턴 연습',10,'racket'],['수영',25,'swim']]);
  assert.equal(await page.evaluate(()=>R.health.customWo.length),1);
  noErr(errors,'바디노트 피드');await ctx.close()});
test('바디노트 2단계: 끼니 사진, 눈바디(처음엔 가림·나가면 다시 가림), 월간 통계, 백업할 때 사진 고르기',async()=>{
  const t=new Date(),K=n=>{const d=new Date(t.getFullYear(),t.getMonth(),t.getDate()-n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const days={[K(0)]:{fastingG:62400,meals:[],workouts:[{id:'w1',name:'산책',minutes:30},{id:'w2',name:'산책',minutes:10}]},[K(1)]:{fastingG:62700,meals:[{id:'m1',slot:'lunch',memo:'국수'}],workouts:[{id:'w3',name:'요가',minutes:20}]}};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,health:{version:1,days}},DONE),wait:1000});
  await page.evaluate(()=>openSub('hl'));await page.waitForTimeout(400);const ask=await page.$('button:text-is("괜찮아요")');if(ask){await ask.click();await page.waitForTimeout(400)}
  /* 오늘 기록이 있으면 모아보기부터 열려요(지희) → 오늘 기록으로 */
  assert.equal(await page.$eval('.hlt button.on',e=>e.dataset.t),'all','오늘 적은 게 있는데 모아보기부터 안 열려요');await page.click('.hlt [data-t="today"]');
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64'),file={name:'a.png',mimeType:'image/png',buffer:png};
  /* 끼니: 사진만으로도 저장 */
  await page.click('[data-add="meal"]');let fc=page.waitForEvent('filechooser');await page.click('#hlmp');await (await fc).setFiles(file);await page.waitForTimeout(800);await page.click('#hlms');await page.waitForTimeout(300);
  const mp=await page.evaluate(k=>R.health.days[k].meals[0].photoIds,K(0));assert.equal(mp.length,1,'끼니 사진이 안 들어갔어요');
  assert.ok(await page.evaluate(id=>idbGet('hl_'+id).then(v=>typeof v==='string'&&v.startsWith('data:image/jpeg')),mp[0]),'사진이 IndexedDB에 없어요');
  /* 눈바디 */
  await page.click('.hlt [data-t="body"]');for(const n of [1,0]){await page.click('#hlbm').catch(()=>{});if(!(await page.$('#hlbdk')))await page.click('#hlbm');await page.fill('#hlbdk',K(n));await page.dispatchEvent('#hlbdk','change');fc=page.waitForEvent('filechooser');await page.click('#hlbadd');await (await fc).setFiles(file);await page.waitForTimeout(800);await page.click('#hlbcn')}
  assert.equal(await page.evaluate(()=>document.querySelectorAll('.hlbp img').length),0,'눈바디 사진이 처음부터 보여요');
  await page.click('[data-bp="a"]');await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>document.querySelectorAll('.hlbp img').length),2,'눌렀는데 안 보여요');
  assert.match(await page.textContent('.hldf'),/−0\.3 kg/,'두 날짜 차이가 이상해요');
  await page.evaluate(()=>closeSub());await page.waitForTimeout(200);await page.evaluate(()=>openSub('hl'));await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>document.querySelectorAll('.hlbp img').length),0,'나갔다 와도 사진이 보여요');
  /* 월간 통계: 같은 날 운동 두 번은 하루로 */
  await page.click('.hlt [data-t="stat"]');const st=await page.textContent('#hlb');
  if(K(1).slice(0,7)===K(0).slice(0,7)){assert.match(st,/2일 동안 체중을 기록했어요/);assert.match(st,/운동은 총 60분/);assert.match(st,/운동 일수\s*2일/,'같은 날 운동 두 번이 이틀로 세어졌어요')}
  /* 백업: 사진을 뺄지 물어보고, 빼면 hl_ 사진이 파일에 없어요 */
  await page.evaluate(()=>{closeSub();openBackup()});await page.waitForTimeout(300);
  await page.evaluate(()=>doExport());await page.waitForTimeout(300);assert.match(await page.textContent('#bmsg'),/바디노트 사진/,'사진을 넣을지 안 물어봐요');
  const dl=page.waitForEvent('download',{timeout:20000});await page.click('#bbar button.pri');const d=await dl;const txt=require('fs').readFileSync(await d.path(),'utf8');
  assert.ok(d.suggestedFilename().indexOf('no-body-photos')>=0,'파일 이름에 표시가 없어요');assert.equal(txt.indexOf('"hl_'),-1,'뺐는데 사진이 들어갔어요');assert.ok(JSON.parse(txt).noBody,'noBody 표시가 없어요');
  noErr(errors,'바디노트 2단계');await ctx.close()});
test('넓은 방: 옆자리(방 틀 밖)에 둔 기능 소품도 누르면 열려요',async()=>{const {page,ctx,errors}=await open({seed:Object.assign({look:'bear',bg:'bx_bear',cur:'s_bear',goRoom:1,wide:1,furnBy:{bear:{fish:{x:-30,y:40}}}},DONE),wait:1200});
  await page.evaluate(()=>{document.getElementById('hFish').addEventListener('click',()=>{window.__fish=(window.__fish||0)+1});CTWWide.setZ(.5,0)});await page.waitForTimeout(400);
  const p=await page.evaluate(()=>{const f=CTWRoom.L.find(q=>q.k==='fish'),r=f.el.getBoundingClientRect(),rr=CTWRoom.room.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.right<rr.left]});
  assert.ok(p[2],'어항이 방 틀 밖에 있지 않아요(점검 준비가 이상해요)');
  await page.mouse.click(p[0],p[1]);await page.waitForTimeout(600);
  assert.equal(await page.evaluate(()=>window.__fish||0),1,'옆자리 어항이 안 열려요');
  noErr(errors,'넓은 방 옆자리 누르기');await ctx.close()});
test('넓은 방: 창고 배경 칸에서 켜면 배경만 2배, 소품 크기는 그대로, 민 만큼만 움직이고 멈춰요',async()=>{const {page,ctx,errors}=await open({seed:{look:'bear',bg:'bx_bear',cur:'s_bear',goRoom:1},touch:true,wait:1200});
  const w0=await page.evaluate(()=>{const f=CTWRoom.L.find(q=>q.k==='doll');return f.el.getBoundingClientRect().width});
  await page.evaluate(()=>CTWRoom.open('bg'));await page.waitForSelector('#fuS [data-wide]');
  assert.match(await page.textContent('#fuS .wrow'),/넓은 방/);await page.tap('#fuS [data-wide]');
  assert.equal(await page.getAttribute('#fuS [data-wide]','aria-checked'),'true');
  await page.evaluate(()=>CTWRoom.closeS());await page.waitForFunction(()=>{const i=document.getElementById('rwide');return document.documentElement.classList.contains('ctw-wide')&&i.complete&&i.naturalWidth>0},null,{timeout:5000});
  const a=await page.evaluate(()=>{const r=document.getElementById('room'),i=document.getElementById('rwide'),f=CTWRoom.L.find(q=>q.k==='doll');return {rw:r.offsetWidth,iw:i.getBoundingClientRect().width,fw:f.el.getBoundingClientRect().width,saved:JSON.parse(localStorage.getItem('geulmoum.room.v1')).wide,docW:document.documentElement.scrollWidth}});
  assert.equal(a.saved,1);assert.ok(Math.abs(a.iw-a.rw*2)<2,'배경이 2배가 아니에요');assert.ok(Math.abs(a.fw-w0)<1,'소품 크기가 바뀌었어요');assert.ok(a.docW<=391,'화면이 옆으로 넘쳐요');
  await page.waitForTimeout(1600);
  /* 민 만큼만 */
  await touchDrag(ctx,page,60,200,210,204);const o1=await page.evaluate(()=>CTWWide.off());assert.ok(o1>120&&o1<160,'민 만큼 안 움직였어요: '+o1);
  await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>CTWWide.off()),o1,'손을 뗀 뒤 저절로 움직였어요');
  await touchDrag(ctx,page,40,200,380,200);assert.equal(await page.evaluate(()=>CTWWide.off()),195,'끝을 넘어갔어요');
  /* 밀고 난 자리의 물건은 안 열리고, 그냥 누르면 열려요 */
  await page.evaluate(()=>CTWWide.set(0));const dp=await page.evaluate(()=>{const f=CTWRoom.L.find(q=>q.k==='doll'),r=f.el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.6]});
  await touchDrag(ctx,page,dp[0],dp[1],dp[0]-90,dp[1]);await page.waitForTimeout(400);assert.equal(await page.$('#fuS'),null,'밀었는데 창고가 열렸어요');
  const dq=await page.evaluate(()=>{const f=CTWRoom.L.find(q=>q.k==='doll'),r=f.el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.6]});
  await page.touchscreen.tap(dq[0],dq[1]);await page.waitForSelector('#fuS',{timeout:3000});
  noErr(errors,'넓은 방');await ctx.close()});

test('넓은 방: 꾸미기에서 소품을 화면 끝으로 끌면 방이 넘어가 옆자리에 놓이고, 끄면 가장자리에 보여요',async()=>{const {page,ctx,errors}=await open({seed:{look:'bear',bg:'bx_bear',cur:'s_bear',goRoom:1,wide:1},touch:true,wait:1500});
  await page.evaluate(()=>CTWRoom.enter());await page.waitForSelector('#fuOv');
  const it=await page.evaluate(()=>{const f=CTWRoom.L.filter(q=>q.s&&!CTWRoom.hid(q)&&q.k!=='doll').map(q=>({q,r:q.el.getBoundingClientRect()})).filter(o=>o.r.width>30&&o.r.top>120&&o.r.bottom<700).sort((a,b)=>b.r.width*b.r.height-a.r.width*a.r.height)[0];return {k:f.q.k,x:f.r.left+f.r.width/2,y:f.r.top+f.r.height/2}});
  await touchDrag(ctx,page,it.x,it.y,385,it.y,40);
  const r=await page.evaluate(k=>({off:CTWWide.off(),x:CTWRoom.S[k].x,saved:(JSON.parse(localStorage.getItem('geulmoum.room.v1')).fu||{})}),it.k);
  assert.ok(r.off<-20,'방이 같이 안 넘어갔어요: '+r.off);assert.ok(r.x>100,'소품이 옆자리로 안 갔어요: '+r.x);
  await page.evaluate(()=>{document.querySelector('#fuBar .ok').click()});await page.waitForTimeout(200);
  /* 넓은 방 끄기 → 화면 가장자리에 걸쳐 보이고, 기록(x)은 그대로 */
  await page.evaluate(()=>CTWWide.toggle());await page.waitForTimeout(300);
  const q=await page.evaluate(k=>{const f=CTWRoom.L.find(z=>z.k===k),b=f.el.getBoundingClientRect();return {left:b.left,right:b.right,x:CTWRoom.S[k].x,wide:document.documentElement.classList.contains('ctw-wide')}},it.k);
  assert.equal(q.wide,false);assert.ok(q.left<390&&q.right>390-5,'가장자리에 안 보여요');assert.ok(q.x>100,'기록이 바뀌었어요');
  noErr(errors,'넓은 방 꾸미기');await ctx.close()});

test('넓은 방: 두 손가락으로 모으면 양옆까지 한 화면에, 톡은 크기를 안 바꾸고 「원래 크기」로 돌아와요',async()=>{const {page,ctx,errors}=await open({seed:{look:'bear',bg:'bx_bear',cur:'s_bear',goRoom:1,wide:1},touch:true,wait:1500});
  const c=await ctx.newCDPSession(page);const T=(type,pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
  const pinch=async(a0,b0,a1,b1,y)=>{await T('touchStart',[{x:a0,y,id:1},{x:b0,y,id:2}]);await page.waitForTimeout(60);for(let i=1;i<=12;i++){await T('touchMove',[{x:a0+(a1-a0)*i/12,y,id:1},{x:b0+(b1-b0)*i/12,y,id:2}]);await page.waitForTimeout(20)}await T('touchEnd',[]);await page.waitForTimeout(400)};
  await pinch(120,270,180,210,300);
  const a=await page.evaluate(()=>{const r=document.getElementById('rwide').getBoundingClientRect();return {z:CTWWide.zoom(),l:r.left,rt:r.right,edit:CTWRoom.edit,rb:getComputedStyle(document.getElementById('ctwWideReset')).display}});
  assert.equal(a.z,.5,'방이 작아지지 않았어요: '+a.z);assert.ok(Math.abs(a.l)<2&&Math.abs(a.rt-390)<2,'양옆이 한 화면에 안 보여요 '+a.l+' '+a.rt);assert.equal(a.edit,false,'꾸미기로 들어갔어요');assert.equal(a.rb,'flex','「원래 크기」 버튼이 안 보여요');
  /* 수첩 같은 화면을 열면 방 위 「원래 크기」는 숨고, 닫으면 다시 (2026-12-16 지희: 여행자 수첩 위에 계속 따라다녀요) */
  await page.evaluate(()=>openSub('tv'));await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>getComputedStyle(document.getElementById('ctwWideReset')).display),'none','수첩 위에 「원래 크기」가 떠 있어요');
  await page.evaluate(()=>closeSub());await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>getComputedStyle(document.getElementById('ctwWideReset')).display),'flex','방으로 돌아왔는데 「원래 크기」가 안 보여요');
  await page.waitForTimeout(900);assert.equal(await page.evaluate(()=>CTWRoom.edit),false,'두 손가락 뒤에 꾸미기로 들어갔어요');
  /* 작게 볼 때 톡: 크기는 그대로, 물건은 원래대로 열려요 */
  const dq=await page.evaluate(()=>{const f=CTWRoom.L.find(q=>q.k==='doll'),r=f.el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.6]});
  await page.touchscreen.tap(dq[0],dq[1]);await page.waitForSelector('#fuS',{timeout:3000});assert.equal(await page.evaluate(()=>CTWWide.zoom()),.5,'톡에 크기가 바뀌었어요');
  await page.evaluate(()=>CTWRoom.closeS());await page.waitForTimeout(300);
  /* 작은 채로 꾸미기: 크기 그대로, 두 손가락은 방 크기 */
  await page.evaluate(()=>CTWRoom.enter());await page.waitForSelector('#fuOv');await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>CTWWide.zoom()),.5,'꾸미기에 들어가며 커졌어요');
  await pinch(150,240,110,280,250);const z2=await page.evaluate(()=>CTWWide.zoom());assert.ok(z2>.6,'꾸미기에서 두 손가락으로 방이 안 커졌어요: '+z2);
  /* 꾸미기 중엔 「원래 크기」가 방 위가 아니라 단추줄 안(창고 앞)에 있어요 */
  assert.ok(await page.evaluate(()=>{const b=document.getElementById('ctwWideReset');return b.parentNode.id==='fuBar'&&b.nextElementSibling.classList.contains('st')&&getComputedStyle(b).display!=='none'}),'꾸미기 중 「원래 크기」가 단추줄 안에 없어요');
  await page.evaluate(()=>{document.querySelector('#fuBar .ok').click()});await page.waitForTimeout(200);
  assert.equal(await page.evaluate(()=>document.getElementById('ctwWideReset').parentNode===document.body),true,'꾸미기를 끝냈는데 「원래 크기」가 제자리로 안 왔어요');
  await page.click('#ctwWideReset');await page.waitForTimeout(400);assert.equal(await page.evaluate(()=>CTWWide.zoom()),1,'「원래 크기」로 안 돌아왔어요');
  noErr(errors,'넓은 방 모으기');await ctx.close()});

test('넓은 방: 내가 그린 배경처럼 넓힐 수 없는 배경은 켜져 있어도 좁게, 스위치는 꺼져 보여요',async()=>{const {page,ctx,errors}=await open({seed:{look:'bw',bg:'b2',cur:'s_bw',goRoom:1,wide:1},wait:1000});
  await page.evaluate(()=>{R.bg='u:t1';CTWWide.sync()});await page.waitForTimeout(200);
  assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('ctw-wide')),false);
  await page.evaluate(()=>CTWRoom.open('bg'));await page.waitForSelector('#fuS [data-wide]');
  assert.ok(await page.$eval('#fuS [data-wide]',b=>b.disabled));assert.match(await page.textContent('#fuS .wrow'),/아직 넓힐 수 없어요/);
  noErr(errors,'넓은 방 내 배경');await ctx.close()});

test('탑뷰 방은 없어졌어요: 쓰던 사람은 정면 방으로 옮겨 가고, 탑뷰 그림은 안 받아요',async()=>{
  for(const [look,bg,to,tbg] of [['sageT','bx_sageT','sage','b4'],['warmT','bx_warmT','warm','bx_warm']]){const {page,ctx,errors}=await open({seed:{look,bg,cur:'s_'+look,goRoom:1,ufu:[{id:'t1',sk:look,n:'내 그림'}]},wait:1200});
    const r=await page.evaluate(()=>{const R0=JSON.parse(localStorage.getItem('geulmoum.room.v1'));return {look:R0.look,bg:R0.bg,cur:R0.cur,noTop:R0.noTop,sk:(R0.ufu||[])[0]&&R0.ufu[0].sk,LK:CTWRoom.LK,bad:performance.getEntriesByType('resource').map(e=>e.name).filter(n=>/room4t|room6t/.test(n))}});
    assert.equal(r.look,to);assert.equal(r.bg,tbg);assert.equal(r.cur,'s_'+to);assert.equal(r.noTop,1);assert.equal(r.LK,to);assert.equal(r.sk,to,'내 그림이 정면 방으로 안 옮겨졌어요');assert.deepEqual(r.bad,[],'탑뷰 그림을 받았어요');
    noErr(errors,look);await ctx.close()}});

test('창고 기능 칸에서 디지털 액자를 꺼내요',async()=>{const {page,ctx,errors}=await open({seed:{look:'sage',bg:'b4',cur:'s_sage',goRoom:1}});
  await page.evaluate(()=>CTWRoom.open('fn'));await page.click('#fuS button[data-put="dfr"]');await page.waitForTimeout(400);
  assert.strictEqual(await page.evaluate(()=>CTWRoom.hid(CTWRoom.L.find(q=>q.k==='dframe'))),false,'액자가 방에 안 나왔어요');
  assert.ok(await page.$('#fuS button[data-out="tvv"]'),'TV도 기능 칸에 있어야 해요');
  noErr(errors,'디지털 액자 꺼내기');await ctx.close()});

/* 빗길 우편배달 300판 */
const toRain=async page=>{await page.evaluate(()=>openSub('game'));await page.click('#svGS .gs-card[data-g="rain"]');await page.waitForSelector('#rpOv .rp-map, #rpOv .rp-first')};
test('빗길 우편배달: 300판 모두 같은 골목으로 만들어지고, 시간 안에 풀 수 있어요',async()=>{const {page,ctx,errors}=await open({seed:{}});
  const r=await page.evaluate(()=>{const strip=L=>JSON.stringify({P:L.P.map(p=>[p.i,p.per,p.on]),D:L.D.map(d=>[d.i,d.per]),C:L.C.map(c=>c.i),W:L.W.map(w=>w.i),M:L.M.map(m=>m.i),B:L.B.slice(0,5).map(b=>b.sp)});
    const same=[1,57,133,250,300].every(n=>strip(CTWRain.gen(n,0,0))===strip(CTWRain.gen(n,0,0)));
    const bad=[];let hz=[0,0];for(let n=1;n<=300;n++){const L=CTWRain.level(n);if(!(L.par>0&&L.par*1.25<L.limit&&L.target<=L.limit))bad.push(n);const h=L.P.length+L.D.length+L.C.length+L.W.length+L.M.length;if(n<=50)hz[0]+=h;if(n>250)hz[1]+=h}
    return {same,bad,early:hz[0]/50,late:hz[1]/50,l1:CTWRain.level(1).limit,l300:CTWRain.level(300).limit}});
  assert.ok(r.same,'같은 판인데 골목이 달라요');assert.deepStrictEqual(r.bad,[],'시간 안에 못 푸는 판');
  assert.ok(r.late>r.early+3,'뒤로 갈수록 장애물이 늘어야 해요: '+r.early+' → '+r.late);assert.ok(r.l1>=55&&r.l300<=25,'시간 제한: '+r.l1+' → '+r.l300);
  noErr(errors,'300판 만들기');await ctx.close()});

const playRain=async page=>{const t0=Date.now();let st='';
  while(Date.now()-t0<60000){const s=await page.evaluate(()=>{const x=CTWRain.state();return {st:x.st,mv:x.mv,h:document.getElementById('rpHint').className}});st=s.st;
    if(st!=='play')break;if(!s.mv&&!/wait/.test(s.h))await page.evaluate(()=>CTWRain.step());await page.waitForTimeout(50)}
  return st};
test('빗길 우편배달: 이름을 묻고 1판을 깨면 별과 "편지 도착까지 2판", 2판이 열려요',async()=>{const {page,ctx,errors}=await open({seed:{}});
  await toRain(page);
  /* 한 판도 안 깼으면 지도(★ 0/900) 대신 첫 배달 카드 하나만, 편지 받을 이름도 여기서 */
  assert.equal(await page.$('#rpOv .rp-map'),null,'처음엔 지도가 아니에요');assert.match(await page.textContent('#rpOv .rp-first'),/첫 배달 시작/);
  /* 이름 칸: 이미 적힌 이름처럼 보이지 않게, 연하게 '여기를 누르세요' */
  assert.equal(await page.getAttribute('#rpTo','placeholder'),'여기를 누르세요');assert.match(await page.textContent('#rpOv .rp-nm'),/이름을 넣고 편지를 받아 보세요/);
  assert.equal(await page.inputValue('#rpTo'),'','처음엔 칸이 비어 있어요');
  await page.fill('#rpTo','지희');await page.click('#rpOv [data-a="go"]');
  assert.equal(await page.evaluate(()=>R.game.rpTo),'지희');
  assert.strictEqual(await playRain(page),'won','우편함까지 못 갔어요');
  /* 편지가 없는 판: 별과 남은 판 수만, 바로 다음 판·지도 */
  await page.waitForSelector('#rpOv .rp-wait');assert.match(await page.textContent('#rpOv .rp-wait'),/편지 도착까지\s*2판/);
  assert.equal(await page.$('#rpOv .rp-card3'),null,'편지 없는 판엔 카드가 없어요');assert.ok(+(await page.evaluate(()=>R.game.rps[0]))>=1,'별이 저장돼야 해요');
  await page.click('#rpOv [data-a="map"]');assert.ok(!(await page.$('#rpOv [data-lv="2"][aria-disabled="true"]')),'1판을 깨면 2판이 열려야 해요');
  noErr(errors,'1판');await ctx.close()});

test('빗길 우편배달: 3판을 깨면 「지희에게」 편지가 오고, 다 읽을 때까지 그대로예요',async()=>{const {page,ctx,errors}=await open({seed:{game:{rpTut:1,rps:'11'.padEnd(300,'0'),rpTo:'지희',rpOld:''}}});
  await toRain(page);await page.click('#rpOv [data-lv="3"]');await page.click('#rpOv [data-a="go"]');
  assert.strictEqual(await playRain(page),'won','우편함까지 못 갔어요');
  await page.waitForSelector('#rpOv #rpCw .rp-let');
  const r=await page.evaluate(()=>({to:document.querySelector('#rpCw .to').textContent,q:document.querySelector('#rpCw q').textContent,badge:document.querySelector('#rpCw .rp-new').textContent,first:CTWRainLetters.list[0][0]}));
  assert.equal(r.to,'지희에게');assert.equal(r.q,r.first,'3판 편지는 1번 편지');assert.match(r.badge,/편지가 왔어요/);
  await page.waitForTimeout(2600);assert.ok(await page.$('#rpOv #rpCw .rp-let'),'편지가 저절로 사라지면 안 돼요');assert.equal(await page.$('#rpOv [data-a="map"]'),null);
  await page.click('#rpOv [data-a="read"]');await page.waitForSelector('#rpOv [data-a="map"]');
  await page.click('#rpOv [data-a="cards"]');await page.waitForSelector('#rpCards [data-n="1"]');
  assert.ok(!(await page.$eval('#rpCards [data-n="1"] .rp-card3',e=>e.classList.contains('sealed'))),'1번 편지는 열려 있어야 해요');
  assert.ok(await page.$eval('#rpCards [data-n="2"] .rp-card3',e=>e.classList.contains('sealed')),'2번 편지는 아직 봉투여야 해요');
  assert.equal(await page.$('#rpCards .tb'),null,'새로 시작한 사람은 「예전 카드」 탭이 없어요');
  /* 받는 사람 이름 바꾸기 */
  await page.click('#rpCards [data-a="to"]');await page.fill('#rpTo2','아인');await page.click('#rpCards [data-s]');
  await page.waitForFunction(()=>R.game.rpTo==='아인');await page.click('#rpCards [data-n="1"]');assert.equal(await page.textContent('#rpCards .big .to'),'아인에게');
  noErr(errors,'3판 편지');await ctx.close()});

test('빗길 우편배달: 예전부터 하던 사람은 이름을 한 번 묻고, 모은 카드는 「예전 카드」로 남아요',async()=>{const {page,ctx,errors}=await open({seed:{game:{rpTut:1,rps:'3'.repeat(33).padEnd(300,'0')}}});
  await toRain(page);await page.waitForSelector('#rpOv [data-a="name"]');assert.match(await page.textContent('#rpOv .rp-first'),/11통/);
  await page.click('#rpOv [data-a="name"]');await page.waitForSelector('#rpOv .rp-map');
  assert.equal(await page.evaluate(()=>R.game.rpTo),'','비워 두면 기본 이름');assert.match(await page.textContent('#rpOv .rp-mf'),/11 \/ 100/);
  await page.click('#rpOv [data-a="cards"]');await page.waitForSelector('#rpCards .tb');
  await page.click('#rpCards [data-t="old"]');await page.waitForSelector('#rpCards [data-t="old"].on');
  assert.equal(await page.$$eval('#rpCards .cg [data-n]',a=>a.length),33,'예전 카드 33장');
  await page.click('#rpCards .cg [data-n="7"]');assert.equal(await page.textContent('#rpCards .big q'),await page.evaluate(()=>CTWRainCards.list[6][0]));
  noErr(errors,'예전 카드');await ctx.close()});

test('빗길 우편배달: 깊은 물은 젖기만, 시간이 다 되면 실패',async()=>{const {page,ctx,errors}=await open({seed:{game:{rpTut:1,rps:'1'.padEnd(300,'0'),rpTo:''}}});
  await toRain(page);await page.click('#rpOv [data-lv="2"]');await page.click('#rpOv [data-a="go"]');await page.waitForTimeout(300);
  const r=await page.evaluate(async()=>{const L=CTWRain.course(),p=L.P[0];L.D.length=0;L.C.length=0;L.W.length=0;p.on=0.001;CTWRain._set({idx:p.i-1});
    for(let n=0;n<40&&CTWRain.state().idx<p.i;n++){CTWRain.step();await new Promise(r=>setTimeout(r,100))}await new Promise(r=>setTimeout(r,300));return CTWRain.state()});
  assert.strictEqual(r.st,'play','한 번 밟았다고 끝나면 안 돼요');assert.ok(r.wet>=1,'엽서가 젖어야 해요');
  await page.evaluate(()=>CTWRain._set({t:CTWRain.state().limit-.05}));await page.waitForFunction(()=>CTWRain.state().why==='time',null,{timeout:5000});
  await page.waitForSelector('#rpOv [data-a="go"]');
  noErr(errors,'젖음·시간');await ctx.close()});

test('빗길 우편배달: 10판을 깨면 방 창고에 카드 상자, 누르면 편지함',async()=>{
  const a=await open({seed:{look:'warm',bg:'bx_warm',cur:'s_warm',goRoom:1,game:{rpTut:1,rps:'3'.repeat(9).padEnd(300,'0')}}});
  await a.page.evaluate(()=>CTWRoom.open('fn'));assert.strictEqual(await a.page.$('#fuS button[data-put="cbx"]'),null,'9판까지는 카드 상자가 없어요');await a.ctx.close();
  const {page,ctx,errors}=await open({seed:{look:'warm',bg:'bx_warm',cur:'s_warm',goRoom:1,game:{rpTut:1,rps:'3'.repeat(10).padEnd(300,'0')}}});
  await page.evaluate(()=>CTWRoom.open('fn'));await page.click('#fuS button[data-put="cbx"]');await page.evaluate(()=>CTWRoom.closeS());await page.waitForTimeout(500);
  assert.match(await page.evaluate(()=>{const f=CTWRoom.L.find(q=>q.k==='cardbox');return (f.el.tagName==='IMG'?f.el:f.el.querySelector(':scope > img')).getAttribute('src')}),/room6\/cardbox\.png/);
  await page.evaluate(()=>document.getElementById('cbx').click());await page.waitForSelector('#rpCards');
  noErr(errors,'카드 상자');await ctx.close()});

test('TV 영상: 전부 연달아 틀고, 한 편만 반복으로 바꿀 수 있어요',async()=>{const path=require('path'),FX=f=>path.join(__dirname,'fixtures',f);
  const {page,ctx,errors}=await open({seed:{look:'warm',bg:'bx_warm',cur:'s_warm',goRoom:1},wait:1200});
  await page.click('#tvv');await page.waitForSelector('#tvS');
  for(let i=0;i<2;i++){const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.click('#tvS button[data-add]')]);await fc.setFiles(FX('short.webm'));
    await page.waitForFunction(()=>{const e=document.querySelector('#tvS .er');return e&&/넣었어요/.test(e.textContent)},null,{timeout:20000})}
  assert.ok(await page.$('#tvS .md button[data-m="all"].on'),'처음엔 전부 연달아여야 해요');
  await page.click('#tvS .x');const ids=await page.evaluate(()=>R.tvv.list.map(x=>x.id));
  await page.waitForFunction(id=>CTWTv.playing()===id,ids[1],{timeout:8000});
  await page.click('#tvv');await page.click('#tvS .md button[data-m="one"]');await page.click('#tvS .x');
  const p0=await page.evaluate(()=>CTWTv.playing());await page.waitForTimeout(4500);
  assert.strictEqual(await page.evaluate(()=>CTWTv.playing()),p0,'한 편만 반복인데 넘어갔어요');assert.strictEqual(await page.evaluate(()=>R.tvv.mode),'one');
  noErr(errors,'TV 연달아');await ctx.close()});

test('디지털 액자: 꾸미기에서 사진 화면을 잡고 옮겨요',async()=>{const {page,ctx,errors}=await open({seed:{look:'cafe',bg:'bx_cafe',cur:'s_cafe',goRoom:1}});
  await page.evaluate(()=>{const A=CTWRoom,f=A.L.find(q=>q.k==='dframe');A.S.dframe={hid:0};A.apply(f);A.enter()});await page.waitForTimeout(300);
  const b=await page.$eval('#dfr',e=>{const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
  await page.mouse.move(b.x,b.y);await page.mouse.down();await page.mouse.move(b.x+40,b.y+60,{steps:8});await page.mouse.up();
  assert.ok(await page.evaluate(()=>CTWRoom.S.dframe.x!=null),'액자가 안 움직였어요');
  noErr(errors,'액자 옮기기');await ctx.close()});

test('디지털 액자 크게 보기: 이 사진 빼기는 연 사진을 빼고, 마지막 장이면 빈 액자로',async()=>{
  const px='data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==';
  const {page,ctx,errors}=await open({seed:{look:'warm',bg:'bx_warm',cur:'s_warm',goRoom:1,frame:{list:[{id:'a',img:{data:px}},{id:'b',img:{data:px}}]}}});
  await page.evaluate(()=>{const A=CTWRoom,f=A.L.find(q=>q.k==='dframe');A.S.dframe={hid:0};A.apply(f)});
  await page.evaluate(()=>document.getElementById('dfr').click());await page.waitForSelector('#gaZ .dfzb');
  const first=await page.evaluate(()=>R.frame.list.map(x=>x.id));
  await page.waitForTimeout(6500);/* 뒤에서 슬라이드가 한 장 넘어가도 */
  await page.click('#gaZ .dfzb [data-a="more"]');await page.click('#gaZ .dfzm [data-a="rm"]');
  const left=await page.evaluate(()=>R.frame.list.map(x=>x.id));assert.deepStrictEqual(left,[first[1]],'크게 본 사진이 아니라 다른 사진이 빠졌어요');
  await page.waitForSelector('#gaZ .dfzb');await page.click('#gaZ .dfzb [data-a="more"]');
  assert.strictEqual(await page.$('#gaZ .dfzm [data-a="pause"]'),null,'한 장일 땐 슬라이드 멈춤이 없어야 해요');
  await page.click('#gaZ .dfzm [data-a="rm"]');await page.waitForTimeout(300);
  assert.strictEqual(await page.$('#gaZ'),null,'마지막 장을 빼면 크게 보기가 닫혀야 해요');
  assert.ok(await page.evaluate(()=>document.getElementById('dfr').classList.contains('empty')),'빈 액자(+ 사진 넣기)로 돌아가야 해요');
  noErr(errors,'액자 사진 빼기');await ctx.close()});

test('TV 영상 창: 영상 안내 펼치기, ⋯에서 TV 비우기는 목록을 남겨요',async()=>{const path=require('path');
  const {page,ctx,errors}=await open({seed:{look:'warm',bg:'bx_warm',cur:'s_warm',goRoom:1},wait:1200});
  await page.click('#tvv');await page.waitForSelector('#tvS');
  assert.ok(await page.$eval('#tvGi',e=>e.hidden),'영상 안내는 처음엔 접혀 있어요');await page.click('#tvS .gd');assert.ok(!(await page.$eval('#tvGi',e=>e.hidden)));
  const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.click('#tvS [data-add]')]);await fc.setFiles(path.join(__dirname,'fixtures','short.webm'));
  await page.waitForFunction(()=>{const e=document.querySelector('#tvS .er');return e&&/넣었어요/.test(e.textContent)},null,{timeout:20000});
  await page.click('#tvS .mo');await page.click('#tvS .mm [data-a="off"]');
  assert.deepStrictEqual(await page.evaluate(()=>[R.tvv.cur,R.tvv.list.length,document.getElementById('tvv').classList.contains('empty')]),[null,1,true]);
  noErr(errors,'TV 영상 창');await ctx.close()});

/* 정리 4: 저장 지킴이 */
test('저장이 실패하면 위에 띠가 떠 있고, 다시 저장되면 사라져요',async()=>{const {page,ctx}=await open({seed:{}});
  await page.evaluate(()=>{const o=Storage.prototype.setItem;window.__o=o;Storage.prototype.setItem=function(k,v){if(k==='geulmoum.room.v1')throw new DOMException('full','QuotaExceededError');return o.call(this,k,v)};saveR()});
  await page.waitForSelector('#ctwSave:not([hidden])');
  await page.evaluate(()=>{Storage.prototype.setItem=window.__o;saveR()});await page.waitForTimeout(100);
  assert.ok(await page.$eval('#ctwSave',e=>e.hidden),'저장이 다시 되면 띠가 사라져야 해요');
  await ctx.close()});

test('⋯ 메뉴 저장 공간: 기록 칸·백업 시점을 보여줘요',async()=>{const {page,ctx,errors}=await open({seed:{}});
  await page.evaluate(()=>CTWSpace.show());await page.waitForSelector('#ctwSpace .row');
  const t=await page.$eval('#ctwSpace',e=>e.textContent);assert.match(t,/기록 칸/);assert.match(t,/백업/);
  noErr(errors,'저장 공간');await ctx.close()});

test('마지막 백업 뒤로 기록이 30개 넘게 늘면 14일 전이라도 백업을 권해요',async()=>{const bk=Date.now()-5*864e5;
  const {page,ctx,errors}=await open({seed:{memos:Array.from({length:35},(_,i)=>({id:'m'+i,t:'x'}))}});
  await page.evaluate(b=>{localStorage.setItem('geulmoum.bk',String(b));localStorage.setItem('ctw.bk.seen',String(b));localStorage.setItem('ctw.bk.n','0');localStorage.removeItem('geulmoum.bkask')},bk);
  await page.evaluate(()=>CTWSpace.check());await page.waitForSelector('#bm:not([hidden])');
  assert.match(await page.$eval('#bmsg',e=>e.textContent),/늘었어요/);
  noErr(errors,'백업 권하기');await ctx.close()});

/* 타임캡슐 */
const ymdT=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
test('타임캡슐: 병을 꺼내 편지를 봉인하면 저장되고 병에 캡슐이 생겨요',async()=>{const {page,ctx,errors}=await open({seed:{look:'warm',bg:'bx_warm',cur:'s_warm',goRoom:1,lock:{ask:{diary:1,memo:1,novel:1,scen:1,work:1,capsule:1}}}});
  await page.evaluate(()=>CTWRoom.open('fn'));await page.click('#fuS button[data-put="tcp"]');await page.evaluate(()=>CTWRoom.closeS());await page.waitForTimeout(400);
  const src=()=>page.evaluate(()=>{const f=CTWRoom.L.find(q=>q.k==='capsule');return (f.el.tagName==='IMG'?f.el:f.el.querySelector(':scope > img')).getAttribute('src')});
  await page.waitForFunction(()=>{const f=CTWRoom.L.find(q=>q.k==='capsule');return /capsule-empty\.png/.test((f.el.tagName==='IMG'?f.el:f.el.querySelector(':scope > img')).getAttribute('src'))},null,{timeout:4000}).catch(()=>{});
  assert.match(await src(),/capsule-empty\.png/,'편지가 없으면 빈 병');
  await page.evaluate(()=>document.getElementById('tcp').click());await page.click('#tcS [data-a="write"]');
  await page.click('#tcS [data-a="seal"]');assert.match(await page.$eval('#tcE',e=>e.textContent),/적어/,'빈 편지는 봉인 안 돼요');
  await page.fill('#tcB','미래의 나에게');await page.click('#tcS [data-q]');await page.click('#tcS [data-a="seal"]');
  await page.waitForSelector('#tcS [data-a="write"]',{timeout:5000});
  const d=await page.evaluate(()=>JSON.parse(localStorage.getItem('geulmoum.capsule.v1')));assert.strictEqual(d.list.length,1);assert.ok(d.list[0].open>ymdT(new Date()));
  await page.waitForTimeout(1200);assert.match(await src(),/\/capsule\.png/,'편지가 있으면 캡슐 병');
  const bk=await page.evaluate(async()=>JSON.stringify(await CTWBackup.create()).includes('geulmoum.capsule.v1'));assert.ok(bk,'편지는 백업 파일에 들어가야 해요');
  noErr(errors,'타임캡슐 봉인');await ctx.close()});

test('타임캡슐: 열 날짜 전엔 못 읽고, 그날이 되면 말풍선 → 열기 → 답장',async()=>{const y=ymdT(new Date(Date.now()-864e5)),f=ymdT(new Date(Date.now()+30*864e5));
  const {page,ctx,errors}=await open({seed:{look:'warm',bg:'bx_warm',cur:'s_warm',goRoom:1,furnBy:{warm:{capsule:{hid:0}}},lock:{ask:{diary:1,memo:1,novel:1,scen:1,work:1,capsule:1}}}});
  await page.evaluate(([y,f])=>{localStorage.setItem('geulmoum.capsule.v1',JSON.stringify({v:1,list:[{id:'a',title:'미래',body:'비밀-아직',at:Date.now(),open:f,opened:0},{id:'b',title:'작년',body:'잘 지내니',at:Date.now()-4e10,open:y,opened:0}]}));const A=CTWRoom,c=A.L.find(q=>q.k==='capsule');A.S.capsule={hid:0};A.apply(c)},[y,f]);
  await page.waitForFunction(()=>document.getElementById('tcp').classList.contains('due'),null,{timeout:5000});
  await page.evaluate(()=>document.getElementById('tcp').click());
  await page.click('#tcS .it[data-id="a"]');assert.ok(!(await page.$eval('#tcS',e=>e.textContent.includes('비밀-아직'))),'열 날짜 전엔 내용이 보이면 안 돼요');
  await page.click('#tcS [data-a="main"]');await page.click('#tcS [data-a="open1"]');
  await page.waitForSelector('#tcS .lt',{timeout:5000});assert.match(await page.$eval('#tcS .lt',e=>e.textContent),/잘 지내니/);
  assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('geulmoum.capsule.v1')).list.find(x=>x.id==='b').opened>0));
  await page.click('#tcS [data-a="reply"]');assert.match(await page.$eval('#tcT',e=>e.value),/작년/,'답장 제목');
  noErr(errors,'타임캡슐 열기');await ctx.close()});

test('타임캡슐: 100통이면 새 봉인을 막아요',async()=>{const f=ymdT(new Date(Date.now()+864e5*3));
  const {page,ctx,errors}=await open({seed:{lock:{ask:{diary:1,memo:1,novel:1,scen:1,work:1,capsule:1}}}});
  await page.evaluate(f=>{localStorage.setItem('geulmoum.capsule.v1',JSON.stringify({v:1,list:Array.from({length:100},(_,i)=>({id:'x'+i,title:'',body:'b',at:1,open:f,opened:0}))}))},f);
  await page.evaluate(()=>CTWCapsule.open());await page.waitForSelector('#tcS');
  assert.ok(await page.$eval('#tcS [data-a="write"]',e=>e.disabled),'100통이면 쓰기 버튼이 막혀야 해요');
  noErr(errors,'타임캡슐 한도');await ctx.close()});

test('냥고고: 이기면 새 승리 노래가 나오고, 다시 듣기로 또 들어요',async()=>{const {page,ctx,errors}=await open({seed:{}});
  await page.evaluate(()=>{window.__st=[];const o=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(){window.__st.push(this.buffer&&this.buffer.duration);return o.apply(this,arguments)}});
  await page.evaluate(()=>openSub('game'));await page.click('#svGS .gs-card[data-g="game"]');
  await page.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>/nyang\/win-song\.mp3/.test(e.name)));
  await page.waitForTimeout(400);
  await page.evaluate(()=>window._gq.finish(true));
  await page.waitForSelector('#ngO .ng-song');
  await page.waitForFunction(()=>window.__st.some(d=>d>4&&d<5));
  await page.click('#ngO .ng-song');
  await page.waitForFunction(()=>window.__st.filter(d=>d>4&&d<5).length>=2);
  assert.match(await page.textContent('#ngO .ng-card'),/한 판 더/);
  noErr(errors);await ctx.close()});

const toGame=async page=>{await page.evaluate(()=>openSub('game'));await page.click('#svGS .gs-card[data-g="game"]');await page.waitForSelector('#svG .ng-foot')};
test('냥고고: 5연승하면 도장이 쾅, 스탬프북에 날짜와 함께 남고 방에 스탬프북이 놓여요',async()=>{const {page,ctx,errors}=await open({seed:{game:{streak:4,stMig:1,stamps:[]}}});
  assert.equal(await page.evaluate(()=>CTWStamp.count()),0);
  await toGame(page);assert.equal(await page.evaluate(()=>window._gq.state().lv),2,'도장 걸린 판은 진지한 고양이');
  await page.evaluate(()=>window._gq.finish(true));await page.waitForSelector('#ngO .ng-stc');
  const r=await page.evaluate(()=>({n:R.game.stamps.length,k:R.game.stamps[0].k,streak:R.game.streak,tk:'tickets' in R.game?1:0,txt:document.querySelector('#ngO .ng-stc').textContent}));
  assert.equal(r.n,1);assert.ok(['o','p'].includes(r.k));assert.equal(r.streak,0);assert.equal(r.tk,0,'소원권은 새로 안 만들어요');assert.match(r.txt,/1번째 도장/);assert.match(r.txt,/스탬프북을 놓아 뒀어요/);
  await page.click('#ngO [data-a="book"]');await page.waitForSelector('#nsbOv .sl[data-i="0"]');
  assert.match(await page.textContent('#nsbOv .sl[data-i="0"] .dt'),/^\d{4}\.\d{2}\.\d{2}$/);
  await page.click('#nsbOv .x');assert.equal(await page.$('#nsbOv'),null);
  await page.reload();await page.waitForFunction(()=>window.CTWStamp&&window.CTWRoom&&CTWRoom.ready);
  assert.equal(await page.evaluate(()=>CTWStamp.count()),1,'다시 열어도 도장이 남아요');
  noErr(errors);await ctx.close()});

test('냥고고: 예전 소원권은 받은 날짜를 첫 도장으로 옮겨 찍고 없애요',async()=>{const d=Date.now()-864e5*40;
  const {page,ctx,errors}=await open({seed:{game:{streak:1,tickets:[{id:'t1',at:d,exp:d+864e5*30},{id:'t2',at:d+864e5*5,exp:d+864e5*35}]}}});
  await page.waitForFunction(()=>window.CTWStamp&&CTWStamp.count()===2);
  const r=await page.evaluate(()=>({st:CTWStamp.list().map(s=>[s.at,s.t]),has:'tickets' in R.game,saved:'tickets' in JSON.parse(localStorage.getItem('geulmoum.room.v1')).game,streak:R.game.streak}));
  assert.deepStrictEqual(r.st,[[d,1],[d+864e5*5,1]]);assert.equal(r.has,false,'소원권 기록은 지워요');assert.equal(r.saved,false,'저장된 기록에서도 지워요');assert.equal(r.streak,1,'연승은 그대로');
  await page.evaluate(()=>CTWStamp.open());await page.waitForSelector('#nsbOv .sl[data-i="1"]');
  assert.doesNotMatch(await page.textContent('#nsbOv'),/소원권/);
  noErr(errors);await ctx.close()});

test('냥고고: 연승할수록 세지고, 도장 10개면 대장 고양이를 고를 수 있어요',async()=>{const st=Array.from({length:10},(_,i)=>({at:Date.now()-(10-i)*864e5,k:'o'}));
  const a=await open({seed:{game:{streak:0,stMig:1,stamps:st.slice(0,9)}}});
  assert.deepStrictEqual(await a.page.evaluate(()=>{const g=R.game,o=[];for(const n of [0,1,2,3,4]){g.streak=n;o.push(_gq.lv())}g.streak=0;return o}),[0,0,1,1,2]);
  await toGame(a.page);assert.equal(await a.page.$eval('#ngF',e=>e.hidden),true,'도장 9개면 대장 고양이는 아직이에요');noErr(a.errors);await a.ctx.close();
  const {page,ctx,errors}=await open({seed:{game:{streak:3,stMig:1,stamps:st}}});
  await toGame(page);assert.equal(await page.$eval('#ngF',e=>e.hidden),false);
  await page.click('#ngF');await page.click('#ngO [data-a="foeok"][data-v="1"]');
  const r=await page.evaluate(()=>({lv:_gq.state().lv,streak:R.game.streak,boss:R.game.boss,chip:document.getElementById('ngL').textContent}));
  assert.deepStrictEqual([r.lv,r.streak,r.boss],[3,0,1]);assert.match(r.chip,/대장 고양이/);
  await page.evaluate(()=>{R.game.streak=4;_gq.finish(true)});await page.waitForSelector('#ngO .ng-stc');
  assert.equal(await page.evaluate(()=>R.game.stamps.at(-1).k),'g','대장 고양이 5연승은 금색 도장');
  noErr(errors);await ctx.close()});

test('냥고고: 이기면 노래에 맞춰 고양이가 춤추고, 끝나면 정면으로 멈춰요 (소리를 꺼도 한 번)',async()=>{const {page,ctx,errors}=await open({seed:{game:{streak:0,stMig:1,stamps:[],mute:1}}});
  await toGame(page);await page.waitForTimeout(300);
  await page.evaluate(()=>window._gq.finish(true));await page.waitForSelector('#ngO .ng-dance');
  assert.ok(await page.$eval('#ngO .ng-dance',e=>e.classList.contains('is-dancing')),'소리를 꺼도 한 번 춰요');
  await page.waitForFunction(()=>{const e=document.querySelector('#ngO .ng-dance');return e&&!e.classList.contains('is-dancing')},null,{timeout:7000});
  assert.equal(await page.$eval('#ngO .ng-pose-rest',e=>getComputedStyle(e).opacity),'1','끝나면 웃는 정면');
  await page.click('#ngO [data-a="song"]');await page.waitForFunction(()=>document.querySelector('#ngO .ng-dance').classList.contains('is-dancing'),null,{timeout:5000});
  await page.click('#ngO [data-a="again"]');assert.equal(await page.$('#ngO .ng-dance'),null,'한 판 더를 누르면 춤도 정리돼요');
  noErr(errors);await ctx.close()});

test('바람꽃 화분: 봉투를 골라 하루 세 번 심고, 지금의 R에 저장돼요',async()=>{const {page,ctx,errors}=await open({seed:{look:'sage',bg:'b4',cur:'s_sage',goRoom:1,furnBy:{sage:{wishpot:{hid:0}}}}});
  await page.waitForFunction(()=>CTWRoom.ready&&!CTWRoom.hid(CTWRoom.L.find(q=>q.k==='wishpot')));
  const plant=async(t,p)=>{await page.evaluate(()=>document.getElementById('wsp').click());await page.waitForSelector('#wfS textarea');
    if(p!=null)await page.click('#wfS .pk [data-p="'+p+'"]');await page.fill('#wfS textarea',t);await page.click('#wfS [data-a="ok"]');await page.waitForSelector('#wfS',{state:'detached'})};
  await plant('가족 모두 건강하기',0);await page.waitForFunction(()=>R.wf&&R.wf.cur.s.length===1);
  /* 백업을 불러와 R이 바뀐 다음에 심어도 지금의 R에 저장돼요 */
  await page.evaluate(()=>{R=JSON.parse(JSON.stringify(R))});
  await plant('그림 매일 그리기',2);await plant('여행 가기',2);await page.waitForFunction(()=>R.wf.cur.s.length===3);
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('geulmoum.room.v1')).wf.cur.s.map(s=>s.t+'/'+s.p));
  assert.deepStrictEqual(saved,['가족 모두 건강하기/0','그림 매일 그리기/2','여행 가기/2']);
  /* 하루 세 번이 넘으면 봉투와 입력칸 대신 내일 또 만나요 */
  await page.evaluate(()=>document.getElementById('wsp').click());await page.waitForSelector('#wfS .hint');
  assert.equal(await page.$('#wfS textarea'),null);assert.match(await page.textContent('#wfS .sub'),/3 \/ 50 · 오늘 3 \/ 3/);
  /* 방 화분 그림이 자란 모습(캔버스)으로 바뀌어요 */
  await page.waitForFunction(()=>{const f=CTWRoom.L.find(q=>q.k==='wishpot');const i=f.el.querySelector(':scope > img');return i&&i.src.startsWith('blob:')});
  assert.ok(!(await page.evaluate(()=>!!document.getElementById('hPot'))),'예전 바람 씨앗 화분은 없어요');
  noErr(errors,'바람꽃 화분');await ctx.close()});

test('바람꽃 화분: 50개를 다 심으면 꽃이 피고, 크레딧 뒤 피운 꽃 화분을 받아요',async()=>{const {page,ctx,errors}=await open({seed:{look:'bw',bg:'b2',cur:'s_bw',goRoom:1,furnBy:{bw:{wishpot:{hid:0}}}}});
  await page.waitForFunction(()=>CTWRoom.ready);
  /* 지난 날짜로 49개를 심어 둬요: 봉투 0만 하나 남아요 */
  const f=await page.evaluate(()=>{const mp=[3,0,4,1,2],s=[];for(let p=0;p<5;p++)for(let i=0;i<10;i++)if(!(p===0&&i===9))s.push({d:'2000-01-01',t:'바람 '+p+'-'+i,p});R.wf={cur:{st:'2000-01-01',mp,s},done:[]};saveR();return mp[0]});
  assert.equal(await page.evaluate(()=>CTWCatalog.carrier('wfd')),null,'피우기 전엔 피운 꽃 화분이 창고에 없어요');
  await page.evaluate(()=>document.getElementById('wsp').click());await page.waitForSelector('#wfS textarea');
  assert.equal(await page.$$eval('#wfS .pk button:not([disabled])',a=>a.length),1,'남은 봉투는 하나');
  await page.fill('#wfS textarea','마지막 바람');await page.click('#wfS [data-a="ok"]');
  await page.waitForSelector('#wfB h4');assert.match(await page.textContent('#wfB h4'),/수국/);
  await page.click('#wfB');await page.waitForSelector('#wfC .roll .ln');
  const lines=await page.$$eval('#wfC .ln',a=>a.map(x=>x.textContent));assert.equal(lines.length,50);assert.ok(lines.includes('마지막 바람'));
  await page.click('#wfC [data-a="give"]');await page.waitForFunction(()=>R.wf.done.length===1&&R.wf.cur.s.length===0);
  await page.waitForFunction(()=>{const f=CTWRoom.L.find(q=>q.k==='wfdone');return f&&!CTWRoom.hid(f)});
  const st=JSON.parse(await page.evaluate(()=>localStorage.getItem('geulmoum.room.v1'))).wf;
  assert.equal(st.done[0].s.length,50);assert.equal(st.done[0].st,'2000-01-01');
  /* 피운 꽃 화분을 누르면 지난 크레딧을 다시 봐요 */
  await page.evaluate(()=>document.getElementById('wfd').click());await page.waitForSelector('#wfS .ls [data-i="0"]');
  await page.click('#wfS .ls [data-i="0"]');await page.waitForSelector('#wfC [data-a="x"]');await page.click('#wfC [data-a="x"]');
  noErr(errors,'바람꽃 엔딩');await ctx.close()});

test('빈 화면: 영상·곡이 없으면 「첫 영상 넣기」「첫 곡 넣기」를 크게 보여줘요',async()=>{const {page,ctx,errors}=await open({seed:{look:'warm',bg:'bx_warm',cur:'s_warm',goRoom:1}});
  await page.evaluate(()=>CTWTv.open());await page.waitForSelector('#tvS .em');
  assert.equal(await page.$('#tvS [data-a="play"]'),null,'영상이 없으면 재생 버튼은 안 보여요');
  assert.match(await page.textContent('#tvS .k[data-add]'),/첫 영상 넣기/);
  await page.evaluate(()=>document.getElementById('tvS').remove());
  await page.evaluate(()=>openSub('music'));await page.waitForSelector('#tfirst');
  assert.equal(await page.$eval('.m-add',e=>getComputedStyle(e).display),'none','아래 작은 추가 버튼은 숨겨요');
  assert.equal(await page.textContent('#tname'),'아직 넣은 곡이 없어요');
  noErr(errors,'빈 화면');await ctx.close()});

test('왼쪽 위 버튼은 갈 곳 이름: 방에서 연 화면은 「방」, 안쪽 화면은 위 화면 이름',async()=>{const {page,ctx,errors}=await open({seed:{look:'sage',bg:'b4',cur:'s_sage',goRoom:1}});
  for(const [k,lab,to] of [['dm','방','방'],['dc','다이어리','dm'],['memo','방','방'],['mv','방','방'],['bk','방','방'],['nv','방','방'],['music','방','방'],['game','방','방'],['rain','게임기','gsel']]){
    await page.evaluate(k=>{document.getElementById('sub').hidden=true;curSub=null;openSub(k)},k);await page.waitForTimeout(400);
    const got=await page.evaluate(()=>{document.querySelectorAll('[data-pb]').forEach(x=>x.removeAttribute('data-pb'));const b=[...document.querySelectorAll('#sub button')].find(b=>{const q=b.getBoundingClientRect();return q.width&&q.top<90&&q.left<120&&getComputedStyle(b).visibility!=='hidden'});b.setAttribute('data-pb','1');return b.textContent.replace('‹','').trim()});
    assert.equal(got,lab,k+' 화면 왼쪽 위');
    await page.click('[data-pb="1"]');await page.waitForTimeout(300);
    assert.equal(await page.evaluate(()=>document.getElementById('sub').hidden?'방':curSub),to,k+'에서 누르면 '+to+'(으)로')}
  assert.equal(await page.$('.ctw-home'),null,'다이어리 안 화면의 오른쪽 「방」 버튼은 뺐어요');
  noErr(errors,'왼쪽 위 버튼');await ctx.close()});

test('걱정인형: 적은 글은 어디에도 저장하지 않고, 접어 날리면 개수만 남아요',async()=>{const {page,ctx,errors}=await open({seed:{look:'warm',bg:'bx_warm',cur:'s_warm',goRoom:1,furnBy:{warm:{worrydoll:{hid:0}}}}});
  await page.waitForFunction(()=>CTWRoom.ready&&!CTWRoom.hid(CTWRoom.L.find(q=>q.k==='worrydoll')));
  await page.evaluate(()=>document.getElementById('wdl').click());await page.waitForSelector('#wdS textarea');
  assert.ok(await page.$eval('#wdS .go',b=>b.disabled),'글이 없으면 버튼이 꺼져 있어요');
  /* 쓰다가 닫으면 한 번 물어봐요 */
  await page.fill('#wdS textarea','비밀 걱정 하나');await page.click('#wdS .x');await page.waitForSelector('#wdS .ask');
  await page.click('#wdS [data-k="keep"]');assert.equal(await page.inputValue('#wdS textarea'),'비밀 걱정 하나');
  await page.click('#wdS .go');await page.waitForSelector('#wdS',{state:'detached'});
  await page.waitForSelector('#wdB',{timeout:8000});assert.match(await page.textContent('#wdB'),/날려버렸어요/);
  const r=await page.evaluate(()=>({n:R.wdl.n,inR:JSON.stringify(R).includes('비밀 걱정'),inLS:Object.keys(localStorage).some(k=>(localStorage.getItem(k)||'').includes('비밀 걱정'))}));
  assert.equal(r.n,1);assert.ok(!r.inR&&!r.inLS,'적은 글이 저장되면 안 돼요');
  await page.waitForFunction(()=>!document.getElementById('wdB'),null,{timeout:5000});
  assert.match(await page.evaluate(()=>CTWRoom.L.find(q=>q.k==='worrydoll').el.querySelector('img').getAttribute('src')),/room6\/worrydoll\.png/,'날린 뒤엔 서 있는 자세로');
  /* 다시 열면 빈 종이, 날린 개수가 보여요 */
  await page.evaluate(()=>document.getElementById('wdl').click());await page.waitForSelector('#wdS textarea');
  assert.equal(await page.inputValue('#wdS textarea'),'');assert.match(await page.textContent('#wdS .cn'),/1개/);assert.match(await page.textContent('#wdS .p'),/누구에게도 하지 못하는 말/);assert.match(await page.textContent('#wdS .nt'),/어디에도 남지 않고, 다시 볼 수도 없어요/);
  noErr(errors,'걱정인형');await ctx.close()});

test('창고 장식 칸: 「? 이렇게 써요」를 누르면 내 그림으로 소품 만드는 법이 떠요',async()=>{const {page,ctx,errors}=await open({seed:{look:'cafe',bg:'bx_cafe',cur:'s_cafe',goRoom:1}});
  await page.evaluate(()=>document.getElementById('hDoll').click());await page.waitForSelector('#fuS');await page.click('#fuS [data-t="dc"]');
  await page.click('#fuS [data-addh]');await page.waitForSelector('#upH');
  assert.match(await page.textContent('#upH'),/누르면 일기장이 열리는 소품도 만들 수 있어요/);assert.match(await page.textContent('#fuS [data-add]'),/내가 그린 소품 넣기/);
  await page.click('#upH [data-u="x"]');assert.equal(await page.$('#upH'),null);assert.ok(await page.$('#fuS'),'창고는 그대로 열려 있어요');
  noErr(errors,'이렇게 써요');await ctx.close()});

test('내 그림 불러오기: 사진(JPG)도 받아서 흰 배경을 지우고, 배경 칸엔 빈 도화지·AI 문구 복사',async()=>{const {page,ctx,errors}=await open({seed:{look:'cafe',bg:'bx_cafe',cur:'s_cafe',goRoom:1}});
  await ctx.grantPermissions(['clipboard-read','clipboard-write']).catch(()=>{});
  await page.evaluate(()=>document.getElementById('hDoll').click());await page.waitForSelector('#fuS');await page.click('#fuS [data-t="dc"]');
  const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.click('#fuS [data-add]')]);
  assert.match(await fc.element().getAttribute('accept'),/jpeg/);
  await fc.setFiles(require('path').join(__dirname,'fixture-drawing.jpg'));
  await page.waitForSelector('#fuS',{timeout:5000});
  /* 고르는 창에 미리보기가 PNG로 바뀌어 들어가고, 모서리는 투명해요 */
  const a=await page.waitForFunction(()=>{const i=[...document.querySelectorAll('#fuS img')].find(x=>/^data:image\/png/.test(x.src));if(!i||!i.complete)return null;const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d');x.drawImage(i,0,0);return {a:x.getImageData(0,0,1,1).data[3],w:c.width}},null,{timeout:5000}).then(h=>h.jsonValue());
  assert.equal(a.a,0,'흰 배경이 투명해져야 해요');assert.ok(a.w<120,'둘레 빈 공간이 잘려야 해요');
  await page.evaluate(()=>{const o=document.getElementById('fuS');if(o)o.remove()});
  /* 배경 칸 「? 이렇게 써요」 */
  await page.evaluate(()=>document.getElementById('hDoll').click());await page.waitForSelector('#fuS');await page.click('#fuS [data-t="bg"]');
  await page.click('#fuS [data-bgh]');await page.waitForSelector('#upH [data-u="cv"]');
  const [dl]=await Promise.all([page.waitForEvent('download'),page.click('#upH [data-u="cv"]')]);assert.match(dl.suggestedFilename(),/canvas\.png/);
  await page.click('#upH [data-u="ai"]');await page.waitForTimeout(300);
  const clip=await page.evaluate(()=>navigator.clipboard.readText().catch(()=>''));if(clip)assert.match(clip,/898×1752/);
  noErr(errors,'불러오기');await ctx.close()});

test('여행자 수첩 2차 디자인(2026-12-20 동생·지희): 화면마다 그림 머리와 색, 그림은 다 뜨고 입력 칸 이름엔 밑줄이 없어요. 기록은 그대로',async()=>{
  const trip={id:'tA',title:'오사카의 봄',country:'일본',cities:'오사카, 교토',start:'2027-04-03',end:'2027-04-05',done:false,pack:[{t:'지갑',ok:true}],plan:{},book:[],diary:{}};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,travel:{trips:[trip],wishes:[],passport:{}}},DONE),wait:900,w:320,h:640});
  const pick=()=>{const t=R.travel.trips[0];return JSON.stringify([R.travel.trips.length,t.title,t.country,t.cities,t.start,t.end,t.done,t.pack,t.plan,t.book,t.diary])};const before=await page.evaluate(pick);
  await page.evaluate(()=>openSub('tv'));await page.waitForTimeout(500);
  for(const a of [{v:'home'},{v:'form'},{v:'trip',id:'tA'},{v:'pack',id:'tA'},{v:'plan',id:'tA'},{v:'book',id:'tA'},{v:'money',id:'tA'},{v:'pass'},{v:'map',m:'kr'},{v:'deco'}]){
    await page.evaluate(a=>CTWTravel.go(a),a);await page.waitForTimeout(450);
    const r=await page.evaluate(()=>{const b=document.querySelector('#tvb');return {view:b.dataset.view,bad:[...b.querySelectorAll('img')].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.getAttribute('src')),wide:document.documentElement.scrollWidth>innerWidth+1,ul:[...b.querySelectorAll('.tvf>span')].filter(s=>getComputedStyle(s).backgroundImage!=='none').length}});
    assert.equal(r.view,a.v,a.v+': 화면 이름표가 안 붙었어요');assert.deepEqual(r.bad,[],a.v+': 안 뜨는 그림');assert.equal(r.wide,false,a.v+': 320px에서 옆으로 넘쳐요');assert.equal(r.ul,0,a.v+': 입력 칸 이름에 밑줄이 남았어요');
  }
  // 글씨·비숑(2026-12-20 지희): 수첩 안은 프리텐다드, 적는 칸만 손글씨. 홈·새 여행 그림은 비숑, 크기는 3분의 2
  await page.evaluate(()=>CTWTravel.go({v:'form'}));await page.waitForTimeout(400);
  const ff=await page.evaluate(()=>{const g=e=>getComputedStyle(e).fontFamily,b=document.querySelector('#tvb'),im=b.querySelector('.tvh img');return {body:g(b),lab:g(b.querySelector('.tvf>span')),inp:g(b.querySelector('input')),back:g(document.querySelector('#svTV .record-back')),btn:g(b.querySelector('button:not(.tvdpb)')),link:!!document.getElementById('tvFont'),src:im.getAttribute('src'),w:im.offsetWidth,ok:im.naturalWidth>0}});
  for(const k of ['body','lab','back','btn'])assert.ok(/^"?Pretendard/.test(ff[k]),k+': 프리텐다드가 아니에요 '+ff[k]);
  assert.ok(/^"?Gamja Flower/.test(ff.inp),'적는 칸은 손글씨여야 해요 '+ff.inp);assert.ok(ff.link,'글씨를 안 불러와요');assert.equal(await page.evaluate(async()=>{await document.fonts.load('16px "Pretendard Variable"','가나');return document.fonts.check('16px "Pretendard Variable"','가나')}),true,'프리텐다드 파일이 안 열려요');
  assert.ok(/tv-pack\.png/.test(ff.src)&&ff.w===64&&ff.ok,'「어디로 갈까요?」 비숑 '+JSON.stringify(ff));
  await page.evaluate(()=>CTWTravel.go({v:'home'}));await page.waitForTimeout(400);
  /* 2026-12-25: 홈 그림 칸(지도·캐리어 비숑)은 여권·캐리어 나란히로 바뀌었어요 */assert.equal(await page.$$eval('#tvb .tvtc',e=>e.length),2,'홈 여권·캐리어');

  // 홈의 「나의 여권」 그림은 내가 만든 여권 표지(이름·표지 고른 대로)
  await page.evaluate(()=>{R.travel.passport={nick:'JIHEE',design:'pp-cover-05'};CTWTravel.go({v:'trip',id:'tA'});CTWTravel.go({v:'home'})});await page.waitForSelector('#tvb .tvtc .tvpassc .tvpci',{timeout:6000});
  assert.deepEqual(await page.evaluate(()=>{const c=document.querySelector('#tvb .tvtc .tvpassc');return [c.dataset.cov,c.querySelector('.tvpcw').textContent,c.querySelector('.tvpcn').textContent,c.getBoundingClientRect().width>40]}),['pp-cover-05','PASSPORT','JIHEE',true],'홈 여권 표지');
  for(const f of ['pass','pack','map','case'])assert.equal((await page.request.get(new URL('travel/skin-v2/tv-'+f+'.png',page.url()).href)).status(),200,f+' 비숑 그림이 없어요');
  assert.equal(await page.evaluate(pick),before,'보기만 했는데 여행 기록이 바뀌었어요');
  noErr(errors);await ctx.close();
});

test('여행자 수첩 날짜 고르기(2026-12-20 지희): 날짜 칸을 누르면 내 달력 모양 창. 출발·도착은 한 번에(2박 3일), 하루짜리는 누르면 바로. 빨간 날·내 일정이 보이고 취소하면 그대로',async()=>{
  const trip={id:'tA',title:'오사카의 봄',country:'일본',cities:'오사카',start:'2027-04-03',end:'2027-04-05',done:false,pack:[],plan:{},book:[],diary:{}};
  const ev=[{id:'e1',n:'미술수업',c:2,t:'w',wd:[1,3]},{id:'e2',n:'치과',c:1,t:'d',d:'2027-04-10'},{id:'e3',n:'가족 휴가',c:2,t:'p',d:'2027-04-14',e:'2027-04-20'}];
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,dpg:{ev},travel:{trips:[trip],wishes:[],passport:{}}},DONE),touch:true,wait:900,w:360,h:740});
  await page.evaluate(()=>openSub('tv'));await page.waitForTimeout(400);await page.evaluate(()=>CTWTravel.go({v:'form',id:'tA'}));await page.waitForTimeout(400);
  assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('#tvb .tvdpb')].map(b=>b.textContent)),['2027. 4. 3 (토)','2027. 4. 5 (월)'],'날짜 단추 글자');
  await page.tap('#tvb .tvdpb');await page.waitForSelector('#tvDp');
  const s0=await page.evaluate(()=>({t:document.getElementById('tvDpT').textContent,a:document.querySelector('#tvDp .d.a').dataset.k,z:document.querySelector('#tvDp .d.z').dataset.k,inn:document.querySelectorAll('#tvDp .d.in').length,sum:document.getElementById('tvDpS').textContent,ev:[...document.querySelectorAll('#tvDp [data-k="2027-04-10"] em')].map(e=>e.textContent).join(),cls:[...document.querySelectorAll('#tvDp [data-k="2027-04-06"] em')].length,fit:document.querySelector('#tvDp .sheet').getBoundingClientRect().bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1}));
  assert.equal(s0.t,'2027년 4월');assert.deepEqual([s0.a,s0.z,s0.inn],['2027-04-03','2027-04-05',1],'지금 기간 표시');assert.ok(/2박 3일/.test(s0.sum),s0.sum);assert.equal(s0.ev,'치과');assert.equal(s0.cls,1,'매주 일정이 안 보여요');assert.ok(s0.fit,'창이 화면을 넘어요');
  // 며칠짜리 일정(2026-12-20 지희)은 띠 하나로, 이름은 시작 날과 줄 첫 칸(일요일)에만
  const pb=await page.evaluate(()=>['14','15','16','17','18','19','20','21'].map(d=>{const e=document.querySelector('#tvDp [data-k="2027-04-'+d+'"] em.p');return e?e.textContent.trim():null}));
  assert.deepEqual(pb,['가족 휴가','','','','가족 휴가','','',null],'며칠짜리 일정 띠 '+JSON.stringify(pb));
  assert.ok(await page.evaluate(()=>{const a=document.querySelector('#tvDp [data-k="2027-04-15"] em.p').getBoundingClientRect(),b=document.querySelector('#tvDp [data-k="2027-04-16"] em.p').getBoundingClientRect();return Math.abs(a.top-b.top)<1&&Math.abs(a.right-b.left)<1.5}),'띠가 이어지지 않아요');
  // 취소하면 그대로
  await page.tap('#tvDp [data-k="2027-04-20"]');assert.equal(await page.evaluate(()=>document.getElementById('tvDpO').disabled),true,'끝 날을 고르기 전엔 못 눌러야 해요');
  await page.tap('#tvDpX');assert.equal(await page.$('#tvDp'),null);assert.deepEqual(await page.evaluate(()=>[document.getElementById('tvst').value,document.getElementById('tven').value]),['2027-04-03','2027-04-05'],'취소했는데 바뀌었어요');
  // 다음 달로 넘겨서 5/1 ~ 5/5, 빨간 날(어린이날)
  await page.tap('#tvb .tvdpb');await page.tap('#tvDp [data-nv="1"]');assert.equal(await page.textContent('#tvDpT'),'2027년 5월');
  assert.ok(await page.evaluate(()=>{const c=document.querySelector('#tvDp [data-k="2027-05-05"]');return c.classList.contains('s')&&/어린이날/.test(c.textContent)}),'어린이날이 빨간 날이 아니에요');
  await page.tap('#tvDp [data-k="2027-05-05"]');await page.tap('#tvDp [data-k="2027-05-01"]');/* 더 이른 날을 누르면 거기서 다시 시작 */
  assert.equal(await page.evaluate(()=>CTWTravelDate.state().s+'|'+CTWTravelDate.state().e),'2027-05-01|');
  await page.tap('#tvDp [data-k="2027-05-05"]');assert.ok(/4박 5일/.test(await page.textContent('#tvDpS')));await page.tap('#tvDpO');
  assert.deepEqual(await page.evaluate(()=>[document.getElementById('tvst').value,document.getElementById('tven').value,...[...document.querySelectorAll('#tvb .tvdpb')].map(b=>b.textContent)]),['2027-05-01','2027-05-05','2027. 5. 1 (토)','2027. 5. 5 (수)']);
  await page.click('#tvsv');await page.waitForTimeout(300);assert.deepEqual(await page.evaluate(()=>[R.travel.trips[0].start,R.travel.trips[0].end]),['2027-05-01','2027-05-05'],'저장이 안 됐어요');
  // 예약: 하루짜리는 누르면 바로
  await page.evaluate(()=>CTWTravel.go({v:'book',id:'tA'}));await page.waitForTimeout(300);await page.click('#tvbadd');await page.waitForTimeout(300);
  await page.tap('#tvb .tvdpb');assert.equal(await page.$('#tvDpO'),null,'하루짜리엔 「이 날짜로」가 없어야 해요');await page.tap('#tvDp [data-k="2027-05-03"]');
  assert.equal(await page.$('#tvDp'),null);assert.equal(await page.evaluate(()=>document.getElementById('tvbd').value),'2027-05-03');
  // 숙소: 체크인·체크아웃 한 번에
  await page.click('[data-bk="stay"]');await page.waitForTimeout(300);await page.tap('#tvb .tvdpb');await page.tap('#tvDp [data-k="2027-05-02"]');await page.tap('#tvDp [data-k="2027-05-04"]');
  assert.ok(/체크인.*체크아웃.*2박 3일/.test(await page.textContent('#tvDpS')));await page.tap('#tvDpO');
  assert.deepEqual(await page.evaluate(()=>[document.getElementById('tvbd').value,document.getElementById('tvbd2').value]),['2027-05-02','2027-05-04']);
  assert.equal(await page.evaluate(()=>JSON.stringify(R.dpg.ev)),JSON.stringify(ev),'달력 일정을 건드렸어요');
  noErr(errors);await ctx.close();
});

test('여행자 수첩 장소 지도(2026-12-20 동생·지희): 가평·수원 핀이 따로, 가평 두 번 방문과 일지 연결, 묶음, 지역 기록 그대로, 여행을 지워도 핀은 남고, 지도 그림이 안 와도 목록은 돼요',async()=>{
  const trips=[{id:'tA',title:'가평 여름',country:'',cities:'가평',start:'2026-08-14',end:'2026-08-15',done:true,pack:[],plan:{},book:[],diary:{}},{id:'tB',title:'가평 단풍',country:'',cities:'가평, 춘천',start:'2026-10-03',end:'2026-10-03',done:true,pack:[],plan:{},book:[],diary:{}}];
  const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64');
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,travel:{trips,wishes:[],passport:{},marks:{kr:{'경기':1},w:{}}}},DONE),touch:true,wait:900,w:320,h:640});
  let tiles=0,fail=false;const hosts=new Set();
  await page.route('**/tile.openstreetmap.org/**',r=>{tiles++;hosts.add(r.request().url());return fail?r.abort():r.fulfill({body:PNG,contentType:'image/png'})});
  await page.evaluate(()=>openSub('tv'));await page.waitForTimeout(300);await page.evaluate(()=>CTWTravel.go({v:'map'}));/* 2026-12-25 지도는 첫 화면에서 빠짐 */
  await page.waitForFunction(()=>window.CTWPlaces&&CTWPlaces.map()&&CTWPlaces.state().tileOk>0,null,{timeout:8000});
  // 첫 방문: 가짜 핀 없이 안내만. 출처는 작은 화면에서도 보여요
  const s0=await page.evaluate(()=>{const a=document.querySelector('#tvqm .leaflet-control-attribution'),r=a.getBoundingClientRect(),m=document.getElementById('tvqm').getBoundingClientRect();return {hint:document.getElementById('tvqh').textContent,pins:document.querySelectorAll('#tvqm .tvqin').length,att:a.textContent,link:a.querySelector('a').href,in:r.width>0&&r.left>=m.left-1&&r.right<=m.right+1&&r.bottom<=m.bottom+1,wide:document.documentElement.scrollWidth>innerWidth+1}});
  assert.match(s0.hint,/길게 누르거나/);assert.equal(s0.pins,0);assert.match(s0.att,/OpenStreetMap contributors/);assert.equal(s0.link,'https://www.openstreetmap.org/copyright');assert.ok(s0.in&&!s0.wide,'출처 표시가 잘리거나 화면이 넘쳐요');
  // ＋ → 지도 가운데에 가평(다녀온 곳, 여행 tA) 저장
  await page.tap('#tvqadd');await page.evaluate(()=>CTWPlaces.map().setView([37.83,127.51],10,{animate:false}));
  assert.ok(await page.evaluate(()=>!document.getElementById('tvqx').hidden&&/움직여/.test(document.getElementById('tvqh').textContent)),'위치 맞추기 표시');
  await page.tap('#tvqsv');assert.equal(await page.evaluate(()=>(R.travel.places||[]).length),0,'이름 없이 저장됐어요');
  assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('#tvqs [data-sg]')].map(b=>b.textContent)),['가평','춘천'],'여행에 적은 도시가 후보로 안 떠요');
  await page.tap('#tvqs [data-sg="가평"]');await page.selectOption('#tvqtr','tA');assert.equal(await page.evaluate(()=>document.getElementById('tvqdt').value),'2026-08-14','여행을 고르면 첫날이 들어가야 해요');
  await page.tap('#tvqsv');
  // 가평 다시 방문(tB), 같은 걸 또 넣어도 한 번만
  await page.tap('#tvqav');await page.selectOption('#tvqtr','tB');await page.tap('#tvqsv');
  await page.tap('#tvqav');await page.selectOption('#tvqtr','tB');await page.tap('#tvqsv');
  // 길게 눌러 수원(끌기와 상관없는 contextmenu), 가고 싶은 곳 하나
  await page.evaluate(()=>CTWPlaces.map().fire('contextmenu',{latlng:L.latLng(37.287,127.012)}));assert.deepEqual(await page.evaluate(()=>{const c=CTWPlaces.map().getCenter();return [+c.lat.toFixed(3),+c.lng.toFixed(3)]}),[37.287,127.012],'길게 누른 자리가 가운데로 와야 해요');await page.fill('#tvqnm','수원 화성');await page.tap('#tvqsv');
  await page.tap('#tvqadd');await page.evaluate(()=>CTWPlaces.map().setView([37.535,127.316],11,{animate:false}));await page.fill('#tvqnm','두물머리');await page.tap('#tvqs [data-pw="1"]');assert.equal(await page.$('#tvqdt'),null,'가고 싶은 곳엔 날짜 칸이 없어요');await page.tap('#tvqsv');
  const d=await page.evaluate(()=>({pl:R.travel.places.map(p=>[p.name,p.lat,p.lng,p.wish]),vs:R.travel.visits.map(v=>[R.travel.places.find(p=>p.id===v.place).name,v.date,v.trip||'']),marks:R.travel.marks.kr}));
  assert.deepEqual(d.pl,[['가평',37.83,127.51,false],['수원 화성',37.287,127.012,false],['두물머리',37.535,127.316,true]]);
  assert.deepEqual(d.vs,[['가평','2026-08-14','tA'],['가평','2026-10-03','tB'],['수원 화성','','']],'방문 기록');assert.deepEqual(d.marks,{'경기':1},'예전 지역 표시가 바뀌었어요');
  // 확대하면 따로, 멀리서는 묶음
  await page.evaluate(()=>{CTWPlaces.pick('');CTWPlaces.map().setView([37.6,127.3],9,{animate:false})});await page.waitForTimeout(200);
  assert.deepEqual(await page.evaluate(()=>[document.querySelectorAll('#tvqm .tvqin.v').length,document.querySelectorAll('#tvqm .tvqin.w').length,document.querySelectorAll('#tvqm .tvqcl').length]),[2,1,0],'핀 셋이 따로 보여야 해요');
  await page.evaluate(()=>CTWPlaces.map().setView([37.6,127.3],5,{animate:false}));await page.waitForTimeout(200);
  assert.deepEqual(await page.evaluate(()=>[document.querySelectorAll('#tvqm .tvqin').length,document.querySelector('#tvqm .tvqcl b').textContent]),[0,'3'],'멀리서는 개수로 묶여야 해요');
  await page.evaluate(()=>CTWPlaces.map().setView([37.6,127.3],9,{animate:false}));await page.waitForTimeout(200);
  // 목록에서 가평 → 두 번, 두 번째 방문의 일지로 → 돌아오면 보던 자리 그대로
  await page.tap('#tvqli [data-pl]');assert.match(await page.textContent('#tvqs .tvh3'),/가평.*다녀온 곳.*2번/);
  const before=await page.evaluate(()=>{const m=CTWPlaces.map(),c=m.getCenter();return [+c.lat.toFixed(3),+c.lng.toFixed(3),m.getZoom()]});
  await page.evaluate(()=>document.querySelectorAll('#tvqs [data-vg]')[1].click());await page.waitForTimeout(300);assert.deepEqual(await page.evaluate(()=>CTWTravel.view()),{v:'diary',id:'tB',d:0});
  await page.evaluate(()=>CTWTravel.go({v:'map'}));await page.waitForFunction(()=>CTWPlaces.map());
  assert.deepEqual(await page.evaluate(()=>{const m=CTWPlaces.map(),c=m.getCenter();return [+c.lat.toFixed(3),+c.lng.toFixed(3),m.getZoom()]}),before,'지도 자리·배율이 바뀌었어요');
  // 지역 기록: 예전 색칠 지도 그대로
  await page.tap('#tvb [data-mt="kr"]');await page.waitForSelector('#tvmap path[data-name="경기"].v',{timeout:6000});assert.equal(await page.evaluate(()=>!!CTWPlaces.map()),false,'지도를 떠나면 정리돼야 해요');
  // 여행을 지우면 연결만 풀려요
  await page.evaluate(()=>CTWTravel.go({v:'home'}));await page.waitForTimeout(200);{const bb=await (await page.$('.tvpp[data-tid="tB"]')).boundingBox();await page.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await page.mouse.down();await page.waitForTimeout(900);await page.mouse.up();await page.waitForTimeout(250);await page.click('.tvdlg [data-ok]');}await page.waitForTimeout(300);
  assert.deepEqual(await page.evaluate(()=>[R.travel.trips.length,R.travel.places.length,R.travel.visits.map(v=>v.trip||'')]),[1,3,['tA','','']],'여행을 지웠을 때');
  // 지도 그림이 안 와도: 안내가 뜨고 목록·핀은 그대로
  fail=true;await page.evaluate(()=>CTWTravel.go({v:'home'}));await page.evaluate(()=>CTWTravel.go({v:'map'}));await page.waitForFunction(()=>CTWPlaces.map());await page.evaluate(()=>CTWPlaces.map().setView([35.1,129.0],12,{animate:false}));
  await page.waitForFunction(()=>!document.getElementById('tvqn').hidden,null,{timeout:9000});
  assert.match(await page.textContent('#tvqn'),/받아 오지 못했어요/);assert.equal(await page.evaluate(()=>document.querySelectorAll('#tvqli [data-pl]').length),3);
  await page.evaluate(()=>document.querySelector('#tvqli [data-pl]').click());assert.ok(await page.$('#tvqs [data-vg]'),'지도 그림 없이도 일지 연결이 돼야 해요');
  for(const u of hosts)assert.ok(/^https:\/\/tile\.openstreetmap\.org\/\d+\/\d+\/\d+\.png$/.test(u),'타일 주소에 다른 게 붙었어요 '+u);
  // 옛 백업(장소·방문 칸이 없음)도 그대로 열려요
  await page.evaluate(()=>{delete R.travel.places;delete R.travel.visits;CTWTravel.go({v:'home'});CTWTravel.go({v:'map'})});await page.waitForFunction(()=>CTWPlaces.map());assert.match(await page.textContent('#tvqli'),/아직 저장한 장소가 없어요/);
  noErr(errors.filter(e=>!/tile\.openstreetmap|ERR_FAILED|net::/.test(e)));await ctx.close();
});

test('여행자 수첩 여권 꾸미기(2026-12-20 지희): 표지에 사진·스티커를 붙이면 홈과 여권 머리에도 그대로, 이름·표지는 그대로 고르고, 떼면 사진도 지워져요',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,travel:{trips:[],wishes:[],passport:{nick:'JIHEE',design:'passport2'}}},DONE),touch:true,wait:900,w:360,h:900});
  await page.evaluate(()=>openSub('tv'));await page.waitForTimeout(300);await page.evaluate(()=>CTWTravel.go({v:'pass'}));await page.waitForSelector('#tvpe2');
  assert.equal(await page.evaluate(()=>'deco' in R.travel.passport),false);
  await page.tap('#tvpe2');await page.waitForSelector('#tvb .tvstage.pass .tvpbg .tvpci');assert.equal(await page.evaluate(()=>'deco' in R.travel.passport),false,'보기만 했는데 빈 칸이 생겼어요');
  // 이름을 고치다가 스티커를 붙여도 이름이 안 날아가요
  await page.fill('#tvnk','LEE');await page.tap('#tvpalt');assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('#tvb [data-pc]')].map(b=>b.dataset.pc)),['pp-room','pp-travel','pp-deco'],'여권 스티커는 새 90종만');await page.tap('#tvb [data-add="pp-room-01"]');await page.waitForSelector('#tvb .tvstage.pass .tvsk img.tvpng');
  assert.deepEqual(await page.evaluate(()=>[R.travel.passport.nick,R.travel.passport.design,R.travel.passport.deco.length,R.travel.passport.deco[0].s,document.getElementById('tvnk').value]),['LEE','passport2',1,'pp-room-01','LEE']);/* 예전 표지 값은 새 표지를 고르기 전까진 그대로 두고, 지금 방(세이지)에 맞는 표지로 보여요 */
  assert.deepEqual(await page.evaluate(()=>[document.querySelector('#tvb .tvpasshd .tvpcov').dataset.cov,document.querySelectorAll('#tvb .tvpcl [data-pp]').length,[...document.querySelectorAll('#tvb .tvpcn')].every(x=>x.textContent==='LEE')]),['pp-cover-03',7,true]);
  // 사진
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAFUlEQVR42mP8z8Dwn4EIwDiqkL4KAV6SCAFjRjFhAAAAAElFTkSuQmCC','base64');
  const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.tap('#tvaddph')]);await fc.setFiles({name:'a.png',mimeType:'image/png',buffer:png});
  await page.waitForFunction(()=>R.travel.passport.deco.length===2&&document.querySelector('#tvb .tvstage.pass .tvph svg image'),null,{timeout:8000});
  const ph=await page.evaluate(()=>R.travel.passport.deco[1].ph);assert.ok(ph);
  // 끌어서 옮기기
  const bx=await page.evaluate(()=>{const r=document.querySelector('#tvb .tvstage.pass .tvsk').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
  await page.evaluate(([x,y])=>{const st=document.querySelector('#tvb .tvstage.pass'),el=st.querySelector('.tvsk'),ev=(t,X,Y)=>new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:5,pointerType:'touch',clientX:X,clientY:Y,isPrimary:true});el.dispatchEvent(ev('pointerdown',x,y));st.dispatchEvent(ev('pointermove',x+30,y+40));st.dispatchEvent(ev('pointerup',x+30,y+40))},bx);
  const moved=await page.evaluate(()=>R.travel.passport.deco[0]);assert.ok(moved.x>=0&&moved.x<=1&&moved.y>=0&&moved.y<=1);
  // 표지 바꾸기: 붙인 것은 그대로
  await page.tap('#tvb [data-pp="pp-cover-06"]');await page.waitForTimeout(300);assert.deepEqual(await page.evaluate(()=>[R.travel.passport.design,R.travel.passport.deco.length]),['pp-cover-06',2]);
  await page.tap('#tvpsv');await page.waitForSelector('#tvb .tvpasshd .tvpcov .tvsk img.tvpng');
  assert.deepEqual(await page.evaluate(()=>[document.querySelectorAll('#tvb .tvpasshd .tvpcov .tvsk').length,document.querySelector('#tvb .tvpasshd .tvpcov').dataset.cov,!!document.getElementById('tvtool')]),[2,'pp-cover-06',false]);
  // 홈에도 그대로, 바로 서 있고(기울이지 않음) 스티커가 표지 안에
  await page.evaluate(()=>CTWTravel.go({v:'home'}));await page.waitForSelector('#tvb .tvtc .tvpassc .tvsk img.tvpng');
  const h=await page.evaluate(()=>{const c=document.querySelector('#tvb .tvtc .tvpassc'),r=c.getBoundingClientRect(),l=c.querySelector('.tvlay').getBoundingClientRect();return {tf:getComputedStyle(c).transform,lay:Math.abs(l.height-r.height)<1&&Math.abs(l.top-r.top)<1,inn:[...c.querySelectorAll('.tvsk')].every(k=>{const b=k.getBoundingClientRect(),cy=b.top+b.height/2,cx=b.left+b.width/2;return cx>=r.left&&cx<=r.right&&cy>=r.top&&cy<=r.bottom}),n:c.querySelectorAll('.tvsk').length}});
  assert.deepEqual(h,{tf:'none',lay:true,inn:true,n:2},'홈 여권 '+JSON.stringify(h));
  // 작은 여권에서도 PASSPORT·이름 글자가 보이고 표지 밖으로 안 나가요. 스티커 층은 글자 자리를 가려요
  const tx=await page.evaluate(()=>{const c=document.querySelector('#tvb .tvtc .tvpassc'),r=c.getBoundingClientRect(),q=s=>{const e=c.querySelector(s),b=e.getBoundingClientRect();return b.height>3&&b.left>=r.left-1&&b.right<=r.right+1&&b.top>=r.top&&b.bottom<=r.bottom&&e.scrollWidth<=e.clientWidth+1};return [q('.tvpcw'),q('.tvpcn'),getComputedStyle(c.querySelector('.tvlay')).clipPath!=='none']});
  assert.deepEqual(tx,[true,true,true],'홈 여권 글자 '+JSON.stringify(tx));
  // 그림 파일 97개가 다 있어요, 캐리어 꾸미기에도 새 스티커
  const miss=await page.evaluate(async()=>{const L=[];for(let i=1;i<=7;i++)L.push('cover-0'+i);for(const [c,n] of [['room',40],['travel',25],['deco',25]])for(let i=1;i<=n;i++)L.push(c+'-'+String(i).padStart(2,'0'));const bad=[];await Promise.all(L.map(f=>fetch('travel/pp/'+f+'.webp').then(r=>{if(!r.ok)bad.push(f)}).catch(()=>bad.push(f))));return bad});
  assert.deepEqual(miss,[],'없는 그림');
  await page.evaluate(()=>CTWTravel.go({v:'deco'}));await page.waitForSelector('#tvb [data-pc="pp-room"]');assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('#tvb [data-pc]')].map(b=>b.dataset.pc)),['pp-room','pp-travel','pp-deco']);
  await page.tap('#tvb [data-pc="pp-travel"]');await page.tap('#tvb [data-add="pp-travel-03"]');await page.waitForSelector('#tvb .tvstage.case .tvsk img.tvpng');assert.equal(await page.evaluate(()=>R.travel.deco.st[0].s),'pp-travel-03');
  // 사진을 떼면(두 번 눌러야) 폰에서도 지워져요
  await page.evaluate(()=>CTWTravel.go({v:'pass'}));await page.tap('#tvpe2');await page.waitForSelector('#tvb .tvstage.pass .tvsk');
  await page.evaluate(()=>{const st=document.querySelector('#tvb .tvstage.pass'),el=st.querySelectorAll('.tvsk')[1],r=el.getBoundingClientRect(),ev=t=>new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:6,pointerType:'touch',clientX:r.left+3,clientY:r.top+3,isPrimary:true});el.dispatchEvent(ev('pointerdown'));st.dispatchEvent(ev('pointerup'))});
  await page.tap('#tvtool [data-tl="x"]');assert.equal(await page.evaluate(()=>R.travel.passport.deco.length),2,'사진은 한 번에 안 떼져야 해요');await page.tap('#tvtool [data-tl="x"]');await page.waitForTimeout(300);
  assert.deepEqual(await page.evaluate(()=>R.travel.passport.deco.map(x=>x.s||'ph')),['pp-room-01']);
  noErr(errors);await ctx.close();
});

test('게임기 냥똥땅(2026-12-23 동생·지희): 세 번째 카드로 열리고, 보통 난이도·이름 없음, 기록은 R.game.piano에, 닫으면 멈추고 게임기로, 카드 그림 세 장',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,game:{streak:2}},DONE),touch:true,wait:900,w:360,h:740});
  await page.evaluate(()=>document.getElementById('hGame').click());await page.waitForSelector('#svGS .gs-card[data-g="piano"]');
  const cards=await page.evaluate(()=>[...document.querySelectorAll('#svGS .gs-card')].map(c=>[c.dataset.g,c.querySelector('img').getAttribute('src').split('?')[0]]));
  assert.deepEqual(cards,[['game','rain/select-nyanggogo.webp'],['rain','rain/select-rain-post.webp'],['piano','rain/select-nyang-piano.webp']]);
  await page.waitForFunction(()=>[...document.querySelectorAll('#svGS .gs-card img')].every(i=>i.complete&&i.naturalWidth===720));
  await page.tap('#svGS .gs-card[data-g="piano"]');await page.waitForSelector('#npFr iframe');
  const fr=page.frameLocator('#npFr iframe');await fr.locator('#p-list button').first().waitFor();
  const f=page.frames().find(x=>/games\/nyang-piano\.html/.test(x.url()));
  assert.deepEqual(await f.evaluate(()=>[playerTier,document.getElementById('p-player').textContent,document.querySelectorAll('#p-list button').length,document.querySelectorAll('#p-list button:not(:disabled)').length]),[1,'',53,1],'보통 난이도·이름 없음·53곡·첫 곡만 열림');
  // 기록은 앱의 R.game.piano 에(백업에 같이), 예전 칸은 그대로
  await f.evaluate(()=>PS.set('catGarden.piano.best',JSON.stringify({'01_Bori':900})));
  assert.deepEqual(await page.evaluate(()=>[R.game.streak,R.game.piano.best]),[2,{'01_Bori':900}]);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('geulmoum.room.v1')).game.piano.best['01_Bori']),900,'저장이 안 됐어요');
  assert.ok(!(await f.evaluate(()=>Object.keys(localStorage).some(k=>/piano/.test(k)))),'게임이 따로 저장소에 쓰면 안 돼요');
  // 폰에서 소리 시계가 멈춰도(2026-12-23 지희: 바도 안 내려오고 노래도 안 나옴) 화면 시계로 이어 가요
  await f.evaluate(()=>{const d=Object.getOwnPropertyDescriptor(BaseAudioContext.prototype,'currentTime');Object.defineProperty(BaseAudioContext.prototype,'currentTime',{configurable:true,get(){return 0.5}});window.__ct=d});
  await fr.locator('#p-list button').first().tap();await page.waitForTimeout(2600);
  const fb=await f.evaluate(()=>document.getElementById('p-feedback').textContent);assert.ok(!/^준비/.test(fb),'시계가 멈췄어요: '+fb);
  await f.evaluate(()=>{Object.defineProperty(BaseAudioContext.prototype,'currentTime',window.__ct);document.getElementById('p-exit').click()});
  // 축하송 빠짐
  assert.ok(await f.evaluate(()=>/if\(false&&progress\.celebrate\)/.test(document.documentElement.innerHTML)));
  // 뒤로: 게임기로, 게임은 닫혀요(소리 멈춤)
  await page.tap('#svNP [data-record-back]');await page.waitForTimeout(300);
  assert.deepEqual(await page.evaluate(()=>[curSub,document.querySelectorAll('#npFr iframe').length]),['gsel',0]);
  noErr(errors);await ctx.close();
});

test('크리스마스 트리(2026-12-23 동생·지희): 창고에서 꺼내면 방마다 다른 트리, 누르면 캐럴과 전구, 다시 누르면 멈춤, 꾸미기·다른 화면에서 멈춤',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'cafe',bg:'b9',cur:'s_cafe',goRoom:1},DONE),wait:1200,w:390,h:844});
  assert.equal(await page.evaluate(()=>CTWRoom.hid(CTWRoom.L.find(q=>q.k==='xtree'))),true,'처음엔 창고에 있어요');
  await page.evaluate(()=>CTWCatalog.place('xtr'));await page.waitForTimeout(400);
  const f=await page.evaluate(()=>{const t=CTWRoom.L.find(q=>q.k==='xtree'),im=t.el.querySelector('img')||t.el;return [CTWRoom.hid(t),(im.getAttribute('src')||'').split('?')[0]]});
  assert.deepEqual(f,[false,'room9/xtree.png']);
  await page.waitForFunction(()=>{const t=CTWRoom.L.find(q=>q.k==='xtree'),im=t.el.querySelector('img');return im&&im.complete&&im.naturalWidth>0});
  await page.evaluate(()=>document.getElementById('xtr').click());await page.waitForTimeout(1500);
  const s=await page.evaluate(()=>({p:CTWXmas.playing(),n:document.querySelectorAll('.xtl i').length,on:document.querySelectorAll('.xtl i.on').length,pr:document.getElementById('xtr').getAttribute('aria-pressed')}));
  assert.equal(s.p,true);assert.equal(s.n,5);assert.ok(s.on>=2,'전구가 음에 맞춰 켜져야 해요 '+JSON.stringify(s));assert.equal(s.pr,'true');
  await page.evaluate(()=>document.getElementById('xtr').click());await page.waitForTimeout(100);
  assert.deepEqual(await page.evaluate(()=>[CTWXmas.playing(),document.querySelectorAll('.xtl').length]),[false,0],'다시 누르면 멈춰요');
  // 다른 화면을 열면 멈춰요
  await page.evaluate(()=>document.getElementById('xtr').click());await page.waitForTimeout(300);await page.evaluate(()=>openSub('gsel'));await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>CTWXmas.playing()),false,'다른 화면에선 멈춰야 해요');
  // 18초 캐럴(2026-12-23 동생 다시 만듦)·세이지 새 트리 전구 8개
  assert.deepEqual(await page.evaluate(()=>CTWXmas.data().then(d=>[d.cues.durationMs,d.cues.notesMs.length,d.lights.sage.length])),[18014,50,8]);
  // 그림 일곱 장과 소리·전구 자료
  const bad=await page.evaluate(async()=>{const L=['room2','room3','room4','room6','room7','room9','room10'].map(d=>d+'/xtree.png').concat(['xmas/jingle-bells.mp3','xmas/tree.json']);const b=[];await Promise.all(L.map(u=>fetch(u).then(r=>{if(!r.ok)b.push(u)})));return b});
  assert.deepEqual(bad,[]);
  noErr(errors);await ctx.close();
});

test('창가 참새(2026-12-23 지희·동생): 창틀에 앉고, 누르면 날아가며 창문은 안 열리고, 비·눈·꾸미기·다른 화면에선 안 와요',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'cafe',bg:'b9',cur:'s_cafe',goRoom:1},DONE),wait:1200,w:390,h:844});
  await page.waitForFunction(()=>window.CTWSparrow&&CTWRoom.ready);
  assert.equal(await page.evaluate(()=>CTWSparrow.come()),true);await page.waitForTimeout(1700);
  const s=await page.evaluate(()=>{const b=CTWSparrow.bird(),r=b.getBoundingClientRect(),w=CTWRoom.L.find(q=>q.k==='window').el.getBoundingClientRect(),im=b.querySelector('img');
    return {in:r.left+r.width/2>=w.left&&r.left+r.width/2<=w.right,feet:Math.abs((r.top+r.height*232/256)-(w.top+w.height*.93))<3,img:/sparrow\/cafe-(sit|look|hop)\.webp/.test(im.src),top:document.elementFromPoint(r.left+r.width/2,r.top+r.height*.6)===b}});
  assert.deepEqual(s,{in:true,feet:true,img:true,top:true},'창틀에 앉기 '+JSON.stringify(s));
  // 누르면 날아가고, 창문 날씨 창은 안 열려요
  const c=await page.evaluate(()=>{const r=CTWSparrow.bird().getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.6]});
  await page.mouse.click(c[0],c[1]);await page.waitForTimeout(1000);
  assert.deepEqual(await page.evaluate(()=>[!!CTWSparrow.bird(),!!document.getElementById('wxO'),typeof curSub==='undefined'?null:curSub]),[false,false,null]);
  // 비·눈 오는 날엔 안 와요
  await page.evaluate(()=>{window.__wc=window.winCond;window.winCond=()=>'rain'});
  assert.equal(await page.evaluate(()=>CTWSparrow.come()),false,'비 오는 날');
  await page.evaluate(()=>{window.winCond=()=>'snow'});assert.equal(await page.evaluate(()=>CTWSparrow.come()),false,'눈 오는 날');
  await page.evaluate(()=>{window.winCond=window.__wc});
  // 앉아 있다가 다른 화면을 열면 사라져요
  assert.equal(await page.evaluate(()=>CTWSparrow.come()),true);await page.waitForTimeout(1600);
  await page.evaluate(()=>openSub('gsel'));await page.waitForTimeout(1800);assert.equal(await page.evaluate(()=>!!CTWSparrow.bird()),false,'다른 화면에선 사라져요');
  // 2026-12-24: 다른 화면에서 돌아오면 금방 다시 오고, 누를 때까지 안 가요
  await page.evaluate(()=>closeSub());await page.waitForFunction(()=>!!CTWSparrow.bird(),null,{timeout:12000});
  await page.waitForTimeout(14000);assert.equal(await page.evaluate(()=>!!CTWSparrow.bird()),true,'누르기 전엔 안 가요');
  const bad=await page.evaluate(async()=>{const b=[];for(const r of ['sparrow','bw','cat','sage','warm','bear','cafe','eu'])for(const f of ['fly1','fly2','sit','look','hop'])await fetch('sparrow/'+r+'-'+f+'.webp').then(x=>{if(!x.ok)b.push(r+f)});await fetch('sparrow/chirp.mp3').then(r=>{if(!r.ok)b.push('chirp')});return b});
  assert.deepEqual(bad,[]);
  noErr(errors);await ctx.close();
});

test('꾸미기 도형(2026-12-24 지희): 문구 칸에 도형 8개, 고르면 색·굵기·채우기·높이를 바꾸고 다시 열어도 그대로',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1},DONE),wait:1000,w:390});
  const TR='.dtray:not([hidden])',openTray=async()=>{await page.click('.wm-bar:not([hidden]) [aria-label="스티커 고르기"]');await page.waitForSelector(TR);await page.click(TR+' .tabs button:nth-child(3)')};
  await page.evaluate(()=>openSub('dt'));await page.waitForTimeout(500);await page.click('.wm-bar:not([hidden]) [aria-label="스티커로 꾸미기"]');await openTray();
  const ks=await page.$$eval(TR+' .grid button',b=>b.map(x=>x.dataset.k).filter(k=>/^p-shp/.test(k)));
  assert.deepEqual(ks,['p-shp-line','p-shp-sq','p-shp-rect','p-shp-ci','p-shp-el','p-shp-star','p-shp-heart','p-shp-tri']);
  await page.click(TR+' .grid button[data-k="p-shp-rect"]');await page.waitForTimeout(300);
  assert.equal(await page.$eval('.ctw-shp',b=>b.hidden),false,'도형을 고르면 도형 줄이 떠요');
  await page.click('.ctw-shp [aria-label="파랑"]');await page.click('.ctw-shp [aria-label="굵게"]');await page.click('.ctw-shp [aria-label="채우기"]');
  await page.$eval('.ctw-shp input',i=>{i.value=10;i.dispatchEvent(new Event('input'))});await page.waitForTimeout(200);
  const k=await page.evaluate(()=>Object.values(R.dpg.t).flatMap(e=>e.ob||[]).pop().k);assert.match(k,/^p-shp-rect~c5w2f1a\d+$/);
  const im=await page.evaluate(()=>{const i=[...document.querySelectorAll('#svDT .dob img')].pop();return [i.naturalWidth,i.naturalHeight,decodeURIComponent(i.src).includes('#6b9bd2')]});
  assert.equal(im[0],100);assert.ok(im[1]<20,'높이를 낮추면 납작해져요 '+im[1]);assert.ok(im[2]);
  /* 다른 스티커를 고르면 도형 줄이 사라져요 */
  await openTray();await page.click(TR+' .grid button[data-k="p0"]');await page.waitForTimeout(300);assert.equal(await page.$eval('.ctw-shp',b=>b.hidden),true);
  /* 다시 열어도 그대로(키만 저장) */
  await page.waitForTimeout(900);await page.reload();await page.waitForFunction(()=>window.CTWRoom&&CTWRoom.ready,null,{timeout:15000});await page.waitForTimeout(800);
  await page.evaluate(()=>openSub('dt'));await page.waitForTimeout(600);
  assert.ok(await page.evaluate(k=>[...document.querySelectorAll('#svDT .dob img')].some(i=>i.naturalWidth===100&&MSK[k]===i.getAttribute('src')),k),'다시 열었을 때 도형이 안 보여요');
  noErr(errors);await ctx.close();
});

test('일기 글꼴(2026-12-25 지희): 톱니바퀴로 열고, 새 글꼴 18개가 묶음으로 보이고, 고르면 일기 쓰는 글씨에도 써요',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1},DONE),wait:800,w:390});
  await page.evaluate(()=>openSub('dm'));await page.waitForTimeout(700);
  assert.ok(await page.$eval('#dthB',b=>b.innerHTML.includes('M19.4 15')),'톱니바퀴 아이콘');
  await page.click('#dthB');await page.waitForSelector('#dthS');
  const g=await page.$$eval('#dthS .fgt',e=>e.map(x=>x.textContent));assert.deepEqual(g,['기본','반듯한 글씨','손글씨','동글동글 귀여운 글씨']);
  assert.equal(await page.$$eval('#dthS [data-fn]',e=>e.length),28);
  /* 앱 안 글꼴 파일이 다 있어요 */
  const bad=await page.evaluate(async()=>{const b=[];for(const n of ['maruburi','nanumsquareround','hw-ttobagttobag','hw-somiche','hw-sonpyeonjiche']){const r=await fetch('fonts/diary/'+n+'.css');if(!r.ok){b.push(n);continue}const c=await r.text();const u=c.match(/url\(([^)]+)\)/);const f=await fetch('fonts/diary/'+u[1]);if(!f.ok)b.push(u[1])}return b});
  assert.deepEqual(bad,[]);
  await page.click('#dthS [data-fn="NanumHW ttobagttobag"]');assert.equal(await page.$eval('#dthS [data-fn="NanumHW ttobagttobag"]',e=>e.textContent),'또박또박');await page.click('#dthS .ok');await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>R.dthm.font),'NanumHW ttobagttobag');
  await page.evaluate(()=>openSub('dt'));await page.waitForTimeout(500);
  await page.evaluate(()=>{const e=document.querySelector('#dtx');e.focus();document.execCommand('insertText',false,'오늘은 산책')});
  await page.waitForFunction(()=>document.fonts.check('18px "NanumHW ttobagttobag"','오늘은 산책'),null,{timeout:8000});
  assert.match(await page.$eval('#dtx',e=>getComputedStyle(e).fontFamily),/^"NanumHW ttobagttobag"/);
  noErr(errors);await ctx.close();
});

test('일기 날씨 눈(2026-12-25 지희): 오늘의 기록 날씨에 눈이 있고, 고르면 창밖도 눈',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1},DONE),wait:800,w:390});
  await page.evaluate(()=>openSub('dt'));await page.waitForTimeout(500);
  assert.deepEqual(await page.$$eval('#dtw .dwx,.dwx',b=>[...new Set(b.map(x=>x.getAttribute('aria-label')))]),['맑음','흐림','비','눈']);
  await page.click('.dwx[aria-label="눈"]');await page.waitForTimeout(200);
  const k=await page.evaluate(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')});
  assert.equal(await page.evaluate(k=>R.dpg.t[k].wx,k),'n');assert.equal(await page.evaluate(()=>winCond()),'snow');
  assert.ok(await page.$eval('.dwx[aria-label="눈"]',b=>b.classList.contains('on')&&!!b.querySelector('svg')));
  noErr(errors);await ctx.close();
});

test('여행 카드 꾹 누르기(2026-12-25 지희): 지울까요? 묻고, 그만두기면 그대로, 지우기면 사라져요. 짧게 누르면 그대로 열려요',async()=>{
  const tr=(id,title,s,e)=>({id,title,country:'',cities:title,start:s,end:e,done:true,pack:[],plan:{}});
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,travel:{trips:[tr('tA','부산','2026-12-20','2026-12-22'),tr('tB','제주','2026-07-20','2026-07-21')],wishes:[],passport:{}}},DONE),wait:1000,touch:true});
  await page.evaluate(()=>{openSub('tv');CTWTravel.go({v:'home'})});await page.waitForTimeout(300);
  const press=async(id,ms)=>{const b=await page.$('.tvpp[data-tid="'+id+'"]');const r=await b.boundingBox();await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.down();await page.waitForTimeout(ms);await page.mouse.up();await page.waitForTimeout(250)};
  await press('tA',900);
  assert.match(await page.$eval('.tvdlg b',e=>e.textContent),/부산/);
  await page.click('.tvdlg [data-x]');await page.waitForTimeout(150);
  assert.equal(await page.$$eval('.tvpp[data-tid]',e=>e.length),2,'그만두면 그대로');assert.equal(await page.$('.tvdlg'),null);
  await press('tA',900);await page.click('.tvdlg [data-ok]');await page.waitForTimeout(250);
  assert.deepEqual(await page.$$eval('.tvpp[data-tid]',e=>e.map(x=>x.dataset.tid)),['tB']);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('geulmoum.room.v1')).travel.trips.map(t=>t.id)),['tB']);
  await page.click('.tvpp[data-tid="tB"]');await page.waitForTimeout(300);assert.equal(await page.$('.tvdlg'),null,'짧게 누르면 열려요');
  assert.notEqual(await page.evaluate(()=>CTWTravel.view&&CTWTravel.view().v),'home');
  noErr(errors);await ctx.close();
});

test('여행자 수첩 첫 화면(2026-12-25 지희): 여권·캐리어 나란히, 여권→도장 모음, 캐리어→짐 목록, 지도 없음, 톱니바퀴로 제목·내용 글꼴',async()=>{
  const tr=(id,title,c,s,e,done,pack)=>({id,title,country:c,cities:title,start:s,end:e,done,pack:pack||[],plan:{},packInit:1});
  const P=['여권','지갑'].map((t,i)=>({id:'p'+i,t,ok:i===0}));
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,travel:{trips:[tr('tA','제주','','2026-07-20','2026-07-21',true),tr('tC','다낭','베트남','2099-01-08','2099-01-11',false,P)],wishes:[],passport:{}}},DONE),wait:1000});
  await page.evaluate(()=>{openSub('tv');CTWTravel.go({v:'home'})});await page.waitForTimeout(400);
  assert.equal(await page.$$eval('#svTV .tvtc',e=>e.length),2);assert.equal(await page.$('#svTV [data-go*="map"]'),null,'지도 없음');
  assert.ok(await page.$('#svTV .tvtc:nth-child(2) .tvthumb img.tvcase'),'방 캐리어 그림');
  await page.click('#svTV .tvtc:nth-child(1) .tvtci');await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>CTWTravel.view().v),'stamps');assert.equal(await page.$$eval('#svTV .tvstp',e=>e.length),1);
  await page.click('#svTV .tvstp');await page.waitForTimeout(300);assert.deepEqual(await page.evaluate(()=>{const v=CTWTravel.view();return [v.v,v.id]}),['pass','tA']);
  await page.evaluate(()=>CTWTravel.go({v:'home'}));await page.click('#svTV .tvtc:nth-child(2) .tvtci');await page.waitForTimeout(300);
  assert.deepEqual(await page.$$eval('#svTV .tvchips button',e=>e.map(x=>x.classList.contains('on'))),[true,false],'다가오는 여행이 먼저');
  assert.equal(await page.$('#svTV .tvsteps'),null,'단계 표시 없이');
  await page.click('#svTV [data-ck="p1"]');await page.waitForTimeout(200);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('geulmoum.room.v1')).travel.trips.find(t=>t.id==='tC').pack[1].ok),true);
  await page.evaluate(()=>CTWTravel.go({v:'home'}));await page.click('#svTV .tvhg');await page.waitForSelector('#svTV .tvfs');
  await page.click('#svTV .tvfo[data-f="MaruBuri"]');await page.click('#svTV .tvfst [data-tab="b"]');await page.click('#svTV .tvfo[data-f="NanumHW somiche"]');await page.click('#svTV .tvfs [data-x]');
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('geulmoum.room.v1')).travel.font),{h:'MaruBuri',b:'NanumHW somiche'});
  assert.match(await page.$eval('#svTV .record-title',e=>getComputedStyle(e).fontFamily),/^"?MaruBuri/);
  noErr(errors);await ctx.close();
});

test('예약 순서 바꾸기(2026-12-25 지희): ↑↓로 옮긴 순서가 남고, 새 예약은 맨 끝',async()=>{
  const B=[{id:'b1',kind:'etc',name:'프리코트',date:'2027-04-12'},{id:'b2',kind:'etc',name:'환전',date:'2027-04-12',t1:'09:00'},{id:'b3',kind:'etc',name:'유심',date:'2027-04-12',t1:'09:30'}];
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,travel:{trips:[{id:'tA',title:'다낭',country:'',cities:'다낭',start:'2027-04-12',end:'2027-04-15',done:false,pack:[],plan:{},book:B}],wishes:[],passport:{}}},DONE),wait:1000});
  await page.evaluate(()=>{openSub('tv');CTWTravel.go({v:'book',id:'tA'})});await page.waitForTimeout(300);
  const names=()=>page.$$eval('#svTV .tvcard b',e=>e.map(x=>x.textContent));
  assert.deepEqual(await names(),['프리코트','환전','유심']);
  await page.click('#tvbord');await page.click('[data-bup="b3"]');await page.click('[data-bup="b3"]');await page.waitForTimeout(150);
  assert.deepEqual(await names(),['유심','프리코트','환전']);
  await page.click('#tvbord');await page.click('#tvbadd');await page.fill('#tvbn','보험');await page.click('#tvbs');await page.waitForTimeout(150);
  assert.deepEqual(await names(),['유심','프리코트','환전','보험']);
  const st=await page.evaluate(()=>JSON.parse(localStorage.getItem('geulmoum.room.v1')).travel.trips[0].book.map(b=>b.name+':'+b.o));
  assert.deepEqual(st,['프리코트:1','환전:2','유심:0','보험:3']);
  noErr(errors);await ctx.close();
});

test('여행 카드 → 여행 메뉴(2026-12-25 지희 손그림): 어디로·예약·일정·짐 싸기·여행 일기·가계부 + 여행 끝, ‹ 는 메뉴로',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,travel:{trips:[{id:'tA',title:'다낭',country:'베트남',cities:'다낭',start:'2099-04-12',end:'2099-04-15',done:false,pack:[],plan:{},book:[]}],wishes:[],passport:{}}},DONE),wait:1000});
  await page.evaluate(()=>{openSub('tv');CTWTravel.go({v:'home'})});await page.click('#tvb .tvpp');await page.waitForTimeout(200);
  assert.deepEqual(await page.$$eval('#tvb .tvdc b,#tvb .tvdr b',e=>e.map(x=>x.textContent)),['여행지','예약','일정','짐 싸기','여행 일기','가계부']);
  assert.equal(await page.textContent('#tvb .tvmfin'),'여행 끝');assert.match(await page.textContent('#tvb .tvdh h2'),/^다낭/);assert.match(await page.textContent('#tvb .tvdd'),/D-\d+출발까지/);
  for(const v of ['form','book','plan','pack','diary','money']){await page.click('#tvb :is(.tvdc,.tvdr)[data-go*=\'"'+v+'"\']');await page.waitForTimeout(120);assert.equal(await page.evaluate(()=>CTWTravel.view().v),v);await page.evaluate(()=>closeSub());await page.waitForTimeout(120);assert.equal(await page.evaluate(()=>CTWTravel.view().v),'trip',v+'에서 ‹ 는 메뉴로')}
  await page.click('#tvfin');await page.click('#tvfin');await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('geulmoum.room.v1')).travel.trips[0].done),true,'여행 끝 두 번');
  noErr(errors);await ctx.close();
});

test('여행비 개편(2026-12-25 동생 시안): 환전율로 동→원, 과거 지출 그대로, 여행 전 결제, 카드 확정, 환율 없으면 미확정, 정산은 켠 여행만, 날짜·항목 합 같음',async()=>{
  const old={id:'e0',date:'2099-04-12',cat:'food',memo:'옛 지출',amt:100000,cur:'VND',rate:.055,krw:5500};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,travel:{trips:[{id:'tA',title:'다낭',country:'베트남',cities:'다낭',start:'2099-04-12',end:'2099-04-15',people:'용자',done:false,pack:[],plan:{},book:[],money:{ex:[old],rates:{}}}],wishes:[],passport:{}}},DONE),wait:1000});
  /* 자동 환율은 막아요(CI는 인터넷이 돼서 바트 환율이 생겨요) */await page.route(/open\.er-api\.com/,r=>r.abort());await page.evaluate(()=>{if(R.travel.fx)delete R.travel.fx});
  await page.evaluate(()=>{openSub('tv');CTWTravel.go({v:'money',id:'tA'})});await page.waitForTimeout(200);
  assert.equal(await page.$('#tvb .tvh3'),null,'정산은 기본 꺼짐');
  /* 환전: 150,000원 → 100 USD → 2,500,000동 = 100동당 6원 */
  await page.evaluate(()=>CTWTravel.go({v:'fx',id:'tA'}));await page.fill('#fxk','150000');await page.fill('#fxa','2500000');await page.selectOption('#fxc','VND');await page.fill('#fxu','100');await page.selectOption('#fxd','2099-04-12');
  assert.equal(await page.textContent('#fxr'),'100 ₫당 6원');await page.click('#fxs');await page.waitForTimeout(150);
  const mx=async(f)=>{await page.evaluate(()=>CTWTravel.go({v:'mx',id:'tA',e:'new'}));await f();await page.click('#mxs');await page.waitForTimeout(150)};
  await mx(async()=>{await page.selectOption('#mxc','VND');await page.fill('#mxa','250000');await page.selectOption('#mxd','2099-04-13');assert.match(await page.textContent('#mxk'),/약 15,000원 · 내 환전율/)});
  await mx(async()=>{await page.selectOption('#mxc','KRW');await page.click('#mxmore');await page.click('[data-cat="air"]');await page.fill('#mxa','370000');await page.selectOption('#mxd','pre')});
  await mx(async()=>{await page.selectOption('#mxc','USD');await page.fill('#mxa','20');await page.click('#mxdet');await page.click('[data-pay="card"]');await page.fill('#mxcf','27500')});
  await mx(async()=>{await page.selectOption('#mxc','THB');await page.fill('#mxa','100')});
  const ex=await page.evaluate(()=>JSON.parse(localStorage.getItem('geulmoum.room.v1')).travel.trips[0].money.ex);
  assert.deepEqual(ex.map(e=>e.krw),[5500,15000,370000,27500,null],'원화: 옛 지출 그대로 · 환전율 · 원화 · 카드 확정 · 미확정');
  assert.equal(ex[2].date,'2099-04-11','여행 전 결제는 출발 전날로');
  await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>CTWTravel.view().v),'money');
  const d=await page.evaluate(()=>({tot:document.querySelector('.tvbud2 b').textContent,un:document.querySelector('.tvbud2 .un').textContent,g:[...document.querySelectorAll('.tvbgh span')].map(x=>x.textContent),gs:[...document.querySelectorAll('.tvbgh b')].map(x=>+x.textContent.replace(/[^0-9]/g,''))}));
  assert.equal(d.tot,'418,000원');assert.match(d.un,/1건/);const pre=await page.evaluate(()=>+document.querySelector('.tvbpreh b').textContent.replace(/[^0-9]/g,''));assert.ok(pre>=370000,'여행 전 지출은 따로 한 묶음');assert.equal(d.gs.reduce((a,b)=>a+b,0)+pre,418000,'날짜별 합 = 전체');
  await page.click('[data-mt="c"]');const cs=await page.$$eval('.tvbc b',e=>e.map(x=>+x.textContent.replace(/[^0-9]/g,'')));assert.equal(cs.reduce((a,b)=>a+b,0),418000,'항목별 합 = 전체');
  /* 정산은 ⋯ 에서 켠 여행만 */
  /* 2026-12-26: ⋯ 에는 더치페이가 없고 가계부 아래 아이콘에서 켜요 */await page.evaluate(()=>CTWTravel.go({v:'trip',id:'tA'}));assert.equal(await page.$('#svTV .tvhm'),null);
  await page.evaluate(()=>CTWTravel.go({v:'money',id:'tA'}));await page.click('.tvbic [data-mf="d"]');await page.click('#tvdu');
  await page.evaluate(()=>CTWTravel.go({v:'money',id:'tA'}));assert.match(await page.textContent('#tvb .tvbqd'),/더치페이 2명/);
  noErr(errors);await ctx.close();
});

test('한 페이지 가계부(2026-12-26 지희): 내 환율 정하기 → 동으로 바로 적으면 원화, 미리 낸 돈은 원화로, 더치페이 켜면 낸 사람, 다른 화면으로 안 넘어감',async()=>{
  const K=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,travel:{trips:[{id:'tA',title:'다낭',country:'베트남',cities:'다낭',start:K(-1),end:K(2),people:'용자',done:false,pack:[],plan:{},book:[],money:{ex:[],rates:{},budget:1000000}}],wishes:[],passport:{}}},DONE),wait:1000,h:1700});
  await page.route(/open\.er-api\.com/,r=>r.abort());await page.evaluate(()=>{if(R.travel.fx)delete R.travel.fx});
  await page.evaluate(()=>{openSub('tv');CTWTravel.go({v:'money',id:'tA'})});await page.waitForTimeout(200);
  await page.click('[data-mf="r"]');await page.fill('#tvxk','50000');await page.fill('#tvxu','100');await page.fill('#tvxa','2500000');await page.selectOption('#tvxc','VND');
  assert.equal(await page.textContent('#tvxr'),'→ 100 ₫당 2원');await page.click('#tvxs');await page.waitForTimeout(120);
  assert.equal(await page.inputValue('#tvqc'),'VND','베트남 여행이면 동으로 시작');await page.fill('#tvqa','250000');assert.match(await page.textContent('#tvqk'),/^= 5,000원 · 내 환율/);
  await page.fill('#tvqm','쌀국수');await page.click('#tvqs');await page.waitForTimeout(120);
  assert.equal(await page.evaluate(()=>CTWTravel.view().v),'money','적어도 다른 화면으로 안 넘어가요');assert.equal(await page.inputValue('#tvqa'),'','적으면 칸이 비어요');
  await page.click('[data-mf="p"]');await page.click('[data-pc="stay"]');await page.fill('#tvpa','160000');await page.click('#tvps');await page.waitForTimeout(120);
  await page.click('[data-mf="d"]');await page.click('#tvdu');await page.waitForTimeout(120);
  await page.click('[data-qc="move"]');await page.click('[data-qp="용자"]');await page.fill('#tvqa','200000');await page.click('#tvqs');await page.waitForTimeout(120);
  const ex=await page.evaluate(()=>JSON.parse(localStorage.getItem('geulmoum.room.v1')).travel.trips[0].money.ex);
  assert.deepEqual(ex.map(e=>[e.cat,e.krw,e.cur]),[['food',5000,'VND'],['stay',160000,'KRW'],['move',4000,'VND']]);
  assert.equal(ex[0].memo,'쌀국수');assert.ok(ex[1].date<K(-1),'미리 낸 돈은 여행 전 날짜');assert.equal(ex[2].payer,'용자');assert.match(ex[0].src,/^xr:/);
  assert.match(await page.textContent('#tvb .tvbud2'),/831,000원/);assert.match(await page.textContent('#tvb .tvbqd'),/더치페이 2명/);
  await page.click('[data-mt="c"]');assert.equal(await page.$$eval('.tvbc',e=>e.length),3);
  await page.screenshot({path:'/tmp/budget2.png'});await page.click('[data-mt="d"]');await page.evaluate(()=>document.querySelectorAll('#svTV *').forEach(e=>{if(e.scrollTop)e.scrollTop=0}));await page.waitForTimeout(150);await page.screenshot({path:'/tmp/budget1.png'});
  noErr(errors);await ctx.close();
});

test('여행자 수첩: 위 ＋ 대신 여행 카드 옆 「새 여행 ＋」 카드, 여권 그림 작게(2026-12-26 지희)',async()=>{
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,travel:{trips:[{id:'tA',title:'다낭',country:'베트남',cities:'다낭',start:'2099-04-12',end:'2099-04-15',people:'가족',done:false,pack:[],plan:{},book:[],money:{ex:[],rates:{}}}],wishes:[],passport:{}}},DONE),wait:1000,h:1100});
  await page.evaluate(()=>{openSub('tv');CTWTravel.go({v:'home'})});await page.waitForTimeout(300);
  assert.equal(await page.$('#tvb .tvhd .tvplus'),null);const g=await page.$$eval('#tvb .tvgrid > *',e=>e.map(x=>x.className));assert.equal(g.length,2);assert.match(g[1],/tvnewc/);
  assert.ok(await page.$eval('#tvb .tvpassc',e=>e.getBoundingClientRect().height)<=96,'여권 그림이 커요');
  await page.screenshot({path:'/tmp/tvnew.png'});await page.click('#tvnew');await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>CTWTravel.view().v),'form');
  noErr(errors);await ctx.close();
});

test('가계부·일정 다듬기(2026-12-26 지희): 남은 예산 원↔동, 환율 먼저 정하기, 항목별 동그란 그래프 %, 일정 추가 가운데·메모·지도 핀',async()=>{
  const K=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const ex=[{id:'a',date:K(-3),cat:'air',amt:1000000,cur:'KRW',rate:1,krw:1000000},{id:'b',date:K(0),cat:'food',amt:2000000,cur:'VND',krw:100000,rate:.05},{id:'c',date:K(0),cat:'move',amt:2000000,cur:'VND',krw:100000,rate:.05}];
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,travel:{trips:[{id:'tA',title:'다낭',country:'베트남',cities:'다낭',start:K(-1),end:K(2),people:'',done:false,pack:[],plan:{},book:[],money:{ex,rates:{},budget:2000000}}],wishes:[],passport:{}}},DONE),wait:1000,h:1500});
  await page.route(/open\.er-api\.com/,r=>r.abort());await page.evaluate(()=>{if(R.travel.fx)delete R.travel.fx;openSub('tv');CTWTravel.go({v:'money',id:'tA'})});await page.waitForTimeout(200);
  assert.equal(await page.$('#tvbsw'),null,'환율이 없으면 바꾸기 버튼 없음');assert.match(await page.textContent('#tvqk'),/환율을 먼저 정해요/);
  await page.click('#tvqk');assert.ok(await page.$('#tvxk'),'환율 칸이 안 열려요');await page.fill('#tvxk','50000');await page.fill('#tvxa','1000000');await page.click('#tvxs');await page.waitForTimeout(120);
  assert.equal(await page.textContent('#tvqk'),'내 환율 100동 = 5원');
  assert.equal(await page.textContent('.tvbud2 b'),'800,000원');await page.click('#tvbsw');await page.waitForTimeout(100);assert.equal(await page.textContent('.tvbud2 b'),'16,000,000동');
  assert.equal(await page.evaluate(()=>R.travel.trips[0].money.show),'loc');
  await page.click('[data-mt="c"]');assert.equal(await page.$$eval('.tvbdn path',e=>e.length),3);assert.deepEqual(await page.$$eval('.tvbdl b',e=>e.map(x=>x.textContent)),['83%','8.3%','8.3%']);
  await page.click('[data-ms="loc"]');assert.deepEqual(await page.$$eval('.tvbdl b',e=>e.map(x=>x.textContent)),['50%','50%'],'현지에서 쓴 돈만');
  await page.screenshot({path:'/tmp/fix5a.png'});
  await page.click('[data-mt="d"]');assert.match(await page.textContent('#tvb .tvbpreh'),/여행 전 지출[\s\S]*1건[\s\S]*1,000,000원/);assert.equal(await page.$$eval('#tvb .tvbpr',e=>e.length),1);assert.equal(await page.textContent('#tvb .tvbpr span'),'항공','이름과 항목이 같으면 한 번만');
  await page.click('#tvbpf');assert.equal(await page.$$eval('#tvb .tvbpr',e=>e.length),0,'접혀요');
  assert.deepEqual(await page.$$eval('.tvbic b',e=>e.map(x=>x.textContent)),['내 환율','여행 전 지출','더치페이']);await page.click('.tvbic [data-mf="r"].on');assert.equal(await page.$('.tvbic+.tvbqb'),null,'다시 누르면 닫혀요');
  await page.click('.tvbic [data-mf="p"]');assert.ok(await page.$('#tvpa'));await page.click('.tvbic [data-mf="p"]');assert.equal(await page.$('#tvpa'),null,'다시 누르면 닫혀요');
  await page.click('.tvbic [data-mf="r"]');await page.screenshot({path:'/tmp/fix6.png',fullPage:true});
  await page.evaluate(()=>CTWTravel.go({v:'book',id:'tA'}));await page.waitForTimeout(100);assert.equal(await page.$('#tvb .tvnext'),null,'예약에도 「다음」 없음');assert.doesNotMatch(await page.textContent('#tvb'),/예약 번호나 결제 정보/);
  await page.evaluate(()=>CTWTravel.go({v:'plan',id:'tA'}));await page.waitForTimeout(100);assert.equal(await page.$('#tvb .tvnext'),null);assert.match(await page.textContent('#tvpn'),/일정 추가/);
  await page.click('#tvpn');assert.ok(await page.$('.tvpurl[hidden]'),'지도 링크 칸은 처음엔 숨김');await page.fill('#tvpt','19:00');await page.fill('#tvpx','저녁먹기');await page.fill('#tvpme','해산물');await page.click('#tvpmap');await page.fill('#tvpu','https://maps.app.goo.gl/x');
  await page.screenshot({path:'/tmp/fix5b.png'});await page.click('#tvps');await page.waitForTimeout(100);
  const pl=await page.evaluate(()=>Object.values(R.travel.trips[0].plan)[0][0]);assert.equal(pl.memo,'해산물');assert.equal(pl.url,'https://maps.app.goo.gl/x');
  assert.equal(await page.getAttribute('#tvb .tvpin','href'),'https://maps.app.goo.gl/x');assert.match(await page.textContent('#tvb .tvplm'),/해산물/);
  await page.screenshot({path:'/tmp/fix5c.png'});
  noErr(errors);await ctx.close();
});

test('여행 메뉴 모양 통일(2026-12-26 지희): 연두 카드·D-day 도장·여행지, 톱니바퀴는 모든 페이지, 제목 글꼴이 한꺼번에',async()=>{
  const K=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,travel:{trips:[{id:'tA',title:'다낭',country:'베트남',cities:'다낭',start:K(2),end:K(5),people:'가족',done:false,pack:[],plan:{},book:[],money:{ex:[],rates:{}}}],wishes:[],passport:{}}},DONE),wait:1000,h:900});
  await page.evaluate(()=>{openSub('tv');CTWTravel.go({v:'trip',id:'tA'})});await page.waitForTimeout(300);
  assert.match(await page.textContent('#tvb .tvdd'),/D-2/);assert.match(await page.textContent('#tvb .tvdc-where'),/여행지/);assert.ok(await page.$('#svTV .tvhg'),'여행 메뉴에도 톱니바퀴');assert.equal(await page.$('#svTV .tvhm'),null);
  const ff=await page.evaluate(()=>[getComputedStyle(document.querySelector('#tvb .tvdh h2')).fontFamily,getComputedStyle(document.querySelector('#svTV .record-header .record-back')).fontFamily]);assert.doesNotMatch(ff[0],/Myeongjo/);
  await page.screenshot({path:'/tmp/menu1.png'});
  await page.evaluate(()=>{R.travel.font={h:'Gamja Flower'};CTWTravel.go({v:'money',id:'tA'});CTWTravel.go({v:'trip',id:'tA'})});await page.waitForTimeout(400);
  assert.match(await page.evaluate(()=>getComputedStyle(document.querySelector('#tvb .tvdh h2')).fontFamily),/Gamja Flower/);assert.match(await page.evaluate(()=>getComputedStyle(document.querySelector('#tvb .tvdc b')).fontFamily),/Gamja Flower/);
  await page.evaluate(()=>CTWTravel.go({v:'plan',id:'tA'}));await page.waitForTimeout(100);assert.ok(await page.$('#svTV .tvhg'),'일정에도 톱니바퀴');
  noErr(errors);await ctx.close();
});

test('PDF 가져오기(2026-12-26 지희): 내보낸 PDF 속 데이터로 일정·짐·가계부를 다른 여행에 더하고, 같은 건 한 번만',async()=>{
  const A={id:'tA',title:'다낭',country:'베트남',cities:'다낭',start:'2099-04-12',end:'2099-04-15',people:'용자',done:false,pack:[{id:'p1',t:'여권',ok:true},{id:'p2',t:'선크림',ok:false}],plan:{'2099-04-13':[{id:'q1',time:'10:00',t:'바나힐',kind:'see',memo:'케이블카',url:'https://maps.app.goo.gl/x',ok:true}]},book:[{id:'b1',kind:'stay',name:'신라모노그램',date:'2099-04-12',date2:'2099-04-15',o:0}],money:{ex:[{id:'e1',date:'2099-04-13',cat:'food',memo:'쌀국수',amt:250000,cur:'VND',krw:13000,rate:.052,src:'xr:x1'}],xr:[{id:'x1',krw:50000,amt:962000,cur:'VND',date:'2099-04-12'}],rates:{},budget:900000}};
  const B={id:'tB',title:'다낭(용자)',country:'베트남',cities:'다낭',start:'2099-05-02',end:'2099-05-05',people:'',done:false,pack:[{id:'z1',t:'여권',ok:false}],plan:{},book:[],money:{ex:[],rates:{}}};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,travel:{trips:[A,B],wishes:[],passport:{}}},DONE),wait:1000});
  /* 1) 가계부 PDF를 만들어 데이터가 들어 있는지 */
  const r=await page.evaluate(async()=>{const out={};for(const w of ['plan','pack','money','book']){const pg=await CTWTravel.sharePages('tA',w),J=await Promise.all(pg.map(c=>CTWTravel.jpeg(c))),pdf=CTWTravel.pdfOf(J,CTWTravel.pageData('tA',w));const head=new TextDecoder().decode((await pdf.arrayBuffer()).slice(0,8));const d=await CTWTravel.readPdfData(new File([pdf],'a.pdf'));out[w]={head,kind:d&&d.kind}}
    out.plain=await CTWTravel.readPdfData(new File([CTWTravel.pdfOf([])],'b.pdf'));return out});
  assert.deepEqual(Object.values(r).slice(0,4).map(x=>x.head+'|'+x.kind),['%PDF-1.4|plan','%PDF-1.4|pack','%PDF-1.4|money','%PDF-1.4|book']);assert.equal(r.plain,null,'데이터 없는 PDF는 못 가져와요');
  /* 2) 화면에서: 용자 여행 일정 → 공유 아이콘 → PDF 고르기 → 넣기 (날짜는 출발일만큼 옮겨요) */
  const pdfB64=await page.evaluate(async()=>{const pg=await CTWTravel.sharePages('tA','plan'),J=await Promise.all(pg.map(c=>CTWTravel.jpeg(c))),b=new Uint8Array(await CTWTravel.pdfOf(J,CTWTravel.pageData('tA','plan')).arrayBuffer());let s='';b.forEach(c=>s+=String.fromCharCode(c));return btoa(s)});
  await page.evaluate(()=>{openSub('tv');CTWTravel.go({v:'plan',id:'tB'})});await page.waitForTimeout(200);await page.click('#svTV .tvhs');
  await page.setInputFiles('#tvimf',{name:'다낭 일정.pdf',mimeType:'application/pdf',buffer:Buffer.from(pdfB64,'base64')});await page.waitForSelector('.tvdlg [data-ok]');assert.match(await page.textContent('.tvdlg b'),/일정 1개/);await page.click('.tvdlg [data-ok]');await page.waitForTimeout(150);
  const pl=await page.evaluate(()=>R.travel.trips[1].plan);assert.deepEqual(Object.keys(pl),['2099-05-03']);assert.equal(pl['2099-05-03'][0].t,'바나힐');assert.equal(pl['2099-05-03'][0].memo,'케이블카');assert.equal(pl['2099-05-03'][0].ok,undefined,'다녀옴 표시는 안 가져와요');
  /* 3) 같은 걸 또 가져오면 안 늘어나요 · 짐은 없는 것만 · 가계부는 환전 기록까지 이어서 */
  const r2=await page.evaluate(()=>{const p=CTWTravel.importPlan('tB',CTWTravel.pageData('tA','plan')),k=CTWTravel.importPlan('tB',CTWTravel.pageData('tA','pack')),m=CTWTravel.importPlan('tB',CTWTravel.pageData('tA','money')),m2=CTWTravel.importPlan('tB',CTWTravel.pageData('tA','money')),b=CTWTravel.importPlan('tB',CTWTravel.pageData('tA','book'));const t=R.travel.trips[1];return {p,k,m,m2,b,pack:t.pack.map(x=>x.t),ex:t.money.ex.map(e=>[e.date,e.krw,e.src&&e.src.slice(0,3)]),xr:t.money.xr.length,bud:t.money.budget,book:t.book.map(x=>[x.name,x.date,x.date2]),a:R.travel.trips[0].plan['2099-04-13'].length}});
  assert.deepEqual([r2.p.add,r2.p.same],[0,1]);assert.deepEqual(r2.pack,['여권','선크림']);assert.deepEqual(r2.ex,[['2099-05-03',13000,'xr:']]);assert.equal(r2.xr,1);assert.deepEqual([r2.m2.add,r2.m2.same],[0,1]);assert.equal(r2.bud,900000);
  assert.deepEqual(r2.book,[['신라모노그램','2099-05-02','2099-05-05']]);assert.equal(r2.a,1,'보낸 여행은 그대로');
  noErr(errors);await ctx.close();
});

test('걱정인형: 세이지·고양이·유럽 공주 방은 자기 인형이 접고 던져요, 크기는 그대로(2026-12-26 동생 그림)',async()=>{
  for(const [look,bg,cur,dir] of [['sage','b4','s_sage','sage'],['cat','b3','s_cat','cat'],['eu','bx_eu','s_eu','eu'],['warm','bx_warm','s_warm','']]){
    const {page,ctx,errors}=await open({seed:{look,bg,cur,goRoom:1,furnBy:{[look]:{worrydoll:{hid:0}}}},h:900});
    await page.waitForFunction(()=>CTWRoom.ready&&CTWRoom.L.find(q=>q.k==='worrydoll')&&!CTWRoom.hid(CTWRoom.L.find(q=>q.k==='worrydoll')),null,{timeout:8000});
    const im=()=>page.evaluate(()=>{const f=CTWRoom.L.find(q=>q.k==='worrydoll'),i=f.el.querySelector(':scope > img')||f.el,r=i.getBoundingClientRect();return {src:i.getAttribute('src'),w:Math.round(r.width),h:Math.round(r.height)}});
    const a=await im();await page.evaluate(()=>document.getElementById('wdl').click());await page.waitForSelector('#wdS textarea');await page.fill('#wdS textarea','걱정');await page.click('#wdS .go');
    await page.waitForFunction(()=>{const f=CTWRoom.L.find(q=>q.k==='worrydoll'),i=f.el.querySelector(':scope > img')||f.el;return /doll-fold/.test(i.getAttribute('src'))},null,{timeout:4000});
    const b=await im();assert.equal(b.src,'worrydoll/'+(dir?dir+'/':'')+'doll-fold.png',look);assert.ok(Math.abs(a.h-b.h)<=1&&Math.abs(a.w-b.w)<=1,look+' 크기가 바뀌어요 '+JSON.stringify([a,b]));
    assert.match(await page.evaluate(()=>document.querySelector('#wdL img').getAttribute('src')),dir==='bw'?/bw\/paper/:/^worrydoll\/paper-/,'종이는 공통 그림');
    if(look!=='warm'){await page.waitForTimeout(250);await page.screenshot({path:'/tmp/wd-'+look+'.png'})}
    await page.waitForFunction(()=>{const f=CTWRoom.L.find(q=>q.k==='worrydoll'),i=f.el.querySelector(':scope > img')||f.el;return /doll-throw/.test(i.getAttribute('src'))},null,{timeout:4000});
    assert.equal((await im()).src,'worrydoll/'+(dir?dir+'/':'')+'doll-throw.png');
    await page.waitForSelector('#wdB',{timeout:8000});await page.waitForFunction(()=>!document.getElementById('wdB'),null,{timeout:6000});assert.equal((await im()).src,a.src,'끝나면 방 그림으로');
    noErr(errors,'걱정인형 '+look);await ctx.close()}});

test('나의 관찰일기(2026-12-26 지희): 거울 소품(유리 뒤 하늘·꽃), 바로 적기·판단 빼기, 7일 돌아보기, 약속·10초만, 마무리',async()=>{
  const K=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const at=(n,h,m)=>{const d=new Date();d.setDate(d.getDate()+n);d.setHours(h,m,0,0);return d.getTime()};
  const logs=[];for(let i=-7;i<0;i++){logs.push({id:'w'+i,ts:at(i,10,30),a:'wake',m:2},{id:'e'+i,ts:at(i,13,0),a:'eat',m:3},{id:'d'+i,ts:at(i,20,0),a:'delay',m:1,th:'"나는 게으르다"라는 생각이 들었다',j:1,jc:1},{id:'s'+i,ts:at(i+1,1,30),a:'sleep',m:2});if(i%2)logs.push({id:'k'+i,ts:at(i,11,0),a:'work',m:3})}
  const {page,ctx,errors}=await open({seed:{look:'sage',bg:'b4',cur:'s_sage',goRoom:1,furnBy:{sage:{obsmirror:{hid:0}}},obs:{runs:[{id:'r1',start:K(-7),logs,weeks:[],tens:[]}]}},h:900});
  await page.waitForFunction(()=>CTWRoom.ready&&CTWRoom.L.find(q=>q.k==='obsmirror'),null,{timeout:8000});await page.waitForTimeout(600);
  const sc=await page.evaluate(()=>{const f=CTWRoom.L.find(q=>q.k==='obsmirror'),s=f.el.querySelector('.obsc'),im=f.el.querySelector(':scope > img');if(!s)return null;const a=s.getBoundingClientRect(),b=im.getBoundingClientRect();return {src:[...s.querySelectorAll('img')].map(i=>i.getAttribute('src')),rx:(a.left-b.left)/b.width,ry:(a.top-b.top)/b.height,rw:a.width/b.width,frame:im.getAttribute('src')}});
  assert.ok(sc,'거울 속 풍경이 없어요');assert.match(sc.frame,/room4\/obsmirror\.png/);assert.match(sc.src[0],/mirror\/scene\/sky-(morning|day|evening|night)\.png/);assert.equal(sc.src[1],'mirror/scene/bloom-3.png','8일째는 봉오리');
  assert.ok(Math.abs(sc.rx-.2)<.02&&Math.abs(sc.ry-55/520)<.02&&Math.abs(sc.rw-.6)<.02,'유리 자리 '+JSON.stringify(sc));
  await page.screenshot({path:'/tmp/obs-room.png'});
  await page.evaluate(()=>document.getElementById('obs').click());await page.waitForSelector('#obS');
  /* 일기 위 거울: 풍경이 유리 자리에 딱 · 「원래 크기」 단추는 숨김 */
  const ov=await page.evaluate(()=>{const m=document.querySelector('#obS .obMir'),f=m.querySelector('.obFr').getBoundingClientRect(),s=m.querySelector('.obsc').getBoundingClientRect();return {dx:(s.left-f.left)/f.width,dy:(s.top-f.top)/f.height,w:s.width/f.width,h:s.height/f.height,sub:document.documentElement.classList.contains('ctw-sub-open')}});
  assert.ok(Math.abs(ov.dx-.2)<.01&&Math.abs(ov.dy-55/520)<.01&&Math.abs(ov.w-.6)<.01&&Math.abs(ov.h-320/520)<.01,JSON.stringify(ov));assert.ok(ov.sub);
  assert.match(await page.textContent('#obS .obP'),/관찰 7일 끝/);
  /* 바로 적기: 기분 없으면 못 적어요, 판단 빼기 */
  await page.click('#obS [data-a="delay"]');assert.ok(await page.$eval('#obSave',b=>b.disabled),'기분이 없으면 꺼져 있어요');await page.click('#obS [data-m="1"]');
  await page.fill('#obTh','나는 진짜 한심하다');await page.waitForSelector('#obS [data-j="y"]');await page.screenshot({path:'/tmp/obs-log.png'});await page.click('#obS [data-j="y"]');
  assert.equal(await page.inputValue('#obTh'),'"나는 진짜 한심하다"라는 생각이 들었다');await page.click('#obSave');
  const lg=await page.evaluate(()=>R.obs.runs[0].logs.slice(-1)[0]);assert.deepEqual([lg.a,lg.m,lg.jc,lg.th],['delay',1,1,'"나는 진짜 한심하다"라는 생각이 들었다']);
  /* 7일 돌아보기 → 약속 */
  await page.click('#obS [data-go="report"]');const st=await page.$$eval('#obS .obStat b',e=>e.map(x=>x.textContent));assert.deepEqual(st,['10:30','01:30','1끼']);
  assert.match(await page.textContent('#obS'),/미룸[\s\S]*주로 저녁 · 「별로」와 함께 7번/);await page.screenshot({path:'/tmp/obs-report.png'});
  await page.click('#obS [data-go="plan"]');const gs=await page.$$eval('#obS [data-gt]',e=>e.map(x=>x.value));assert.deepEqual(gs,['10:30 전에 일어나기','하루 1끼 챙겨 먹기','일 시작하기']);
  assert.equal(await page.$eval('#obS [data-gd="2"]',e=>e.value),'4','일은 실제로 한 날 수(4일)');await page.fill('#obRw','좋아하는 빵 먹기');await page.screenshot({path:'/tmp/obs-plan.png'});await page.click('#obPlanGo');
  const w=await page.evaluate(()=>R.obs.runs[0].weeks[0]);assert.equal(w.goals.length,3);assert.equal(w.reward,'좋아하는 빵 먹기');
  /* 오늘 했음 · 10초만 */
  const g0=w.goals[0].id;await page.click('#obS [data-chk="'+g0+'"]');assert.equal(await page.evaluate(()=>Object.values(R.obs.runs[0].weeks[0].chk)[0].length),1);
  await page.click('#obS [data-ten="'+w.goals[2].id+'"]');await page.click('#obS [data-m0="0"]');await page.click('#obTenGo');await page.waitForTimeout(1300);await page.screenshot({path:'/tmp/obs-ten.png'});await page.click('#obTenStop');
  await page.click('#obS [data-m1="2"]');await page.click('#obTenSave');const tn=await page.evaluate(()=>R.obs.runs[0].tens[0]);assert.ok(tn.sec>=1&&tn.sec<4,JSON.stringify(tn));assert.deepEqual([tn.m0,tn.m1],[0,2]);
  /* 10초면 진짜 멈춰요 */
  await page.click('#obS [data-ten="'+g0+'"]');await page.click('#obTenGo');await page.waitForSelector('#obTenSave',{timeout:13000});assert.equal(await page.textContent('#obSec'),'10');await page.click('#obBack');
  /* 마무리: 7일 뒤로 옮겨서 */
  await page.evaluate(()=>{const w=R.obs.runs[0].weeks[0];const d=new Date();d.setDate(d.getDate()-7);w.start=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');CTWObs.close();CTWObs.open()});
  await page.click('#obS [data-go="end"]');const t=await page.textContent('#obS');assert.match(t,/실제로 1일 했어요 → 다음엔 일주일에 1일/);assert.doesNotMatch(t,/실패|못 지켰/);
  await page.click('#obMore');const ng=await page.$$eval('#obS [data-gt]',e=>e.map(x=>x.value));assert.match(ng[1],/하고 싶었던 마음만 적기/);
  await page.click('#obPlanGo');assert.equal(await page.evaluate(()=>R.obs.runs[0].weeks.length),2);assert.ok(await page.evaluate(()=>R.obs.runs[0].weeks[0].end&&R.obs.runs[0].weeks[0].end.res));
  await page.click('#obBack');await page.waitForSelector('#obS',{state:'detached'});assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('ctw-sub-open')),false);
  noErr(errors,'관찰일기');await ctx.close()});

test('짐 싸기 「챙길 것 / 살 것」(2026-12-26 지희): 살 것 적기·예상 합계, 샀어요 → 실제 가격 → 가계부, 공유·가져오기',async()=>{
  const K=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const A={id:'tA',title:'다낭',country:'베트남',cities:'다낭',start:K(-1),end:K(2),people:'',done:false,pack:[{id:'p1',t:'여권',ok:true}],packInit:1,plan:{},book:[],money:{ex:[],rates:{},xr:[{id:'x1',krw:50000,amt:1000000,cur:'VND',date:K(-2)}]}};
  const B={id:'tB',title:'다낭2',country:'베트남',cities:'다낭',start:K(30),end:K(33),people:'',done:false,pack:[],packInit:1,plan:{},book:[],money:{ex:[],rates:{}}};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',goRoom:1,travel:{trips:[A,B],wishes:[],passport:{}}},DONE),wait:1000,h:1000});
  await page.evaluate(()=>{openSub('tv');CTWTravel.go({v:'pack',id:'tA'})});await page.waitForTimeout(200);
  assert.deepEqual(await page.$$eval('#tvb .tvpst button',e=>e.map(x=>x.textContent)),['챙길 것','살 것']);assert.ok(await page.$('#tvpi'),'처음엔 챙길 것');
  await page.click('#tvb [data-ps="shop"]');
  assert.equal(await page.$('#tvsn'),null,'처음엔 더하기 아이콘만');assert.match(await page.textContent('#tvsopen'),/더하기/);await page.click('#tvsopen');assert.equal(await page.inputValue('#tvsc'),'VND','여행지 돈으로 시작');
  await page.fill('#tvsn','말린 망고 5봉');await page.fill('#tvsw','한시장');await page.fill('#tvsa','500000');await page.click('#tvsadd');
  await page.fill('#tvsn','아오자이');await page.fill('#tvsw','한시장 2층');await page.fill('#tvsa','400000');await page.click('#tvsq\\+');assert.match(await page.textContent('#tvss'),/2개 × 400,000동 = 800,000동 · 약 40,000원/);await page.fill('#tvsp','딸');await page.click('#tvsm');await page.fill('#tvsu','https://maps.app.goo.gl/y');
  {const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.click('#tvsphp')]);await fc.setFiles({name:'a.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP4z8CAFWEXHbQSACj/P8Fu7N9hAAAAAElFTkSuQmCC','base64')});await page.waitForSelector('.tvshpr .tvshph img');}
  await page.click('#tvsadd');
  const sh=await page.evaluate(()=>R.travel.trips[0].shop);assert.deepEqual(sh.map(x=>[x.t,x.where,x.amt,x.qty||1,x.cur,x.who||'',x.url||'']),[['말린 망고 5봉','한시장',500000,1,'VND','',''],['아오자이','한시장 2층',400000,2,'VND','딸','https://maps.app.goo.gl/y']]);
  assert.match(await page.textContent('#tvb .tvsh:nth-of-type(2) em, #tvb .tvsh + .tvsh em'),/2개 × 400,000동[\s\S]*800,000동/);
  assert.match(await page.textContent('#tvb .tvshs'),/살 것 2개 · 0개 샀어요[\s\S]*예상 약 65,000원[\s\S]*1,300,000동/);assert.match(await page.textContent('#tvb .tvpst'),/살 것 · 2/);
  assert.equal(await page.getAttribute('#tvb .tvsh .pin','href'),'https://maps.app.goo.gl/y');
  assert.ok(sh[1].ph,'사진이 안 남았어요');assert.equal(await page.$$eval('#tvb .tvsh .tvshph',e=>e.length),1);await page.waitForFunction(()=>/^data:|^blob:/.test(document.querySelector('#tvb .tvsh .tvshph img').src));await page.click('#tvb .tvsh .tvshph');await page.waitForSelector('#svTV .tvlb img');await page.click('#svTV .tvlb');
  await page.screenshot({path:'/tmp/shop1.png'});
  /* 샀어요 → 실제 가격 → 가계부 */
  await page.click('#tvb [data-sck="'+sh[0].id+'"]');assert.equal(await page.inputValue('#tvya'),'500000','예상 가격이 미리');await page.fill('#tvya','450000');
  assert.equal(await page.textContent('#tvyk'),'= 22,500원 · 예상보다 50,000동 덜 썼어요');await page.screenshot({path:'/tmp/shop2.png'});await page.click('#tvyok');
  const r=await page.evaluate(()=>{const t=R.travel.trips[0];return {ex:t.money.ex.map(e=>[e.cat,e.amt,e.cur,e.krw,e.memo]),it:t.shop[0]}});
  assert.deepEqual(r.ex,[['shop',450000,'VND',22500,'말린 망고 5봉']]);assert.ok(r.it.ok&&r.it.exId);assert.match(await page.textContent('#tvb .tvsh.ok'),/샀어요 · 가계부에 적음/);
  /* 나중에: 체크만 · 다시 누르면 풀려요 */
  await page.click('#tvb [data-sck="'+sh[1].id+'"]');await page.click('#tvylater');assert.equal(await page.evaluate(()=>R.travel.trips[0].money.ex.length),1);assert.ok(await page.evaluate(()=>R.travel.trips[0].shop[1].ok));
  await page.click('#tvb [data-sck="'+sh[1].id+'"]');assert.equal(await page.evaluate(()=>!!R.travel.trips[0].shop[1].ok),false);
  /* 공유·가져오기: 짐 PDF에 살 것도 */
  const im=await page.evaluate(async()=>{const rows=await CTWTravel.sharePages('tA','pack');const d=CTWTravel.pageData('tA','pack');const r=CTWTravel.importPlan('tB',d),r2=CTWTravel.importPlan('tB',d);return {n:rows.length,shop:d.shop.map(x=>[x.t,x.ok,x.exId]),phd:d.shop.map(x=>(x.phd||'').slice(0,15)),ph:d.shop.map(x=>x.ph),add:r.add,again:r2.add,b:R.travel.trips[1].shop.map(x=>[x.t,!!x.ok]),bph:R.travel.trips[1].shop.map(x=>!!x.ph)}});
  assert.deepEqual(im.phd,['','data:image/jpeg'],'사진도 PDF에');assert.deepEqual(im.ph,[undefined,undefined]);assert.deepEqual(im.bph,[false,true],'가져오면 사진도 저장');
  assert.ok(im.n>=1);assert.deepEqual(im.shop,[['말린 망고 5봉',undefined,undefined],['아오자이',undefined,undefined]]);assert.deepEqual(im.b,[['말린 망고 5봉',false],['아오자이',false]]);assert.equal(im.again,0);
  /* 고치기: 연필 → 같은 칸에 채워져서 저장 */
  await page.click('#tvb .ed[data-sed="'+sh[0].id+'"]');assert.equal(await page.inputValue('#tvsn'),'말린 망고 5봉');assert.match(await page.textContent('#tvsadd'),/저장/);await page.fill('#tvsn','말린 망고');await page.click('#tvsq\\+');await page.click('#tvsq\\+');await page.fill('#tvsa','100000');await page.click('#tvsadd');
  const e0=await page.evaluate(()=>R.travel.trips[0].shop[0]);assert.deepEqual([e0.t,e0.qty,e0.amt,e0.ok,!!e0.exId],['말린 망고',3,100000,true,true],'샀어요·가계부 표시는 그대로');assert.equal(await page.evaluate(()=>R.travel.trips[0].shop.length),2);assert.equal(await page.$('#tvsn'),null,'고치면 칸이 닫혀요');
  /* 지우기는 두 번 */
  await page.click('#tvb [data-srm="'+sh[1].id+'"]');assert.equal(await page.evaluate(()=>R.travel.trips[0].shop.length),2);await page.click('#tvb [data-srm="'+sh[1].id+'"]');assert.equal(await page.evaluate(()=>R.travel.trips[0].shop.length),1);
  await page.click('#tvb [data-ps="pack"]');assert.ok(await page.$('#tvpi'));
  /* 수첩 첫 화면 캐리어(나의 캐리어)에서도 살 것 */
  await page.evaluate(()=>CTWTravel.go({v:'home'}));assert.match(await page.textContent('#tvb .tvtc-c'),/살 것 1/);await page.click('#tvb .tvtc-c .tvtci');await page.waitForTimeout(150);
  assert.equal(await page.evaluate(()=>CTWTravel.view().v),'bag');await page.click('#tvb [data-ps="shop"]');assert.ok(await page.$('#svTV .tvhs'),'나의 캐리어에도 공유 아이콘');await page.click('#svTV .tvhs');assert.match(await page.textContent('#tvb .tvshare'),/짐 싸기 보내기/);await page.click('#tvshx');assert.ok(await page.$('#tvb .tvshs'),'나의 캐리어에서도 살 것');assert.ok(await page.$('#tvsopen'));
  noErr(errors,'살 것');await ctx.close()});

test('여행 일기: 사진 줄·크게 보기에서 옆으로 밀어도 뒤로 안 가요 (2026-12-30)',async()=>{
  const food=Array.from({length:8},(_,i)=>({id:'f'+i,name:'음식'+i,st:2,date:'2027-04-12'}));
  const {page,ctx,errors}=await open({seed:{look:'sage',goRoom:1,travel:{trips:[{id:'tA',title:'오사카',start:'2027-04-11',end:'2027-04-13',food}]}},wait:900});
  const c=await ctx.newCDPSession(page);await c.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  const T=(type,pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map((p,i)=>({x:p[0],y:p[1],id:i}))});
  const sw=async(x0,y,dx)=>{await T('touchStart',[[x0,y]]);for(let i=1;i<=8;i++){await T('touchMove',[[x0+dx*i/8,y]]);await page.waitForTimeout(16)}await T('touchEnd',[]);await page.waitForTimeout(300)};
  await page.evaluate(()=>{openSub('tv');CTWTravel.go({v:'diary',id:'tA',d:1})});await page.waitForSelector('.tvdyfs');
  const fb=await (await page.$('.tvdyfs')).boundingBox();await sw(fb.x+300,fb.y+30,-200);await sw(fb.x+60,fb.y+30,200);
  assert.equal(await page.evaluate(()=>CTWTravel.view().v),'diary','먹은 것 줄을 옆으로 밀었더니 뒤로 갔어요');
  /* 꾸미기 중 스티커를 오른쪽으로 끌어도 뒤로 안 가요 */
  await page.evaluate(()=>{const t=R.travel.trips[0];t.diary={'2027-04-12':{deco:[{id:'k1',m:Object.keys(MSK)[0],x:.2,y:.3,w:.15,r:0}]}};CTWTravel.go({v:'diary',id:'tA',d:1,pg:1})});await page.waitForSelector('.tvdyst.edit .tvsk');
  {const kb=await (await page.$('.tvdyst .tvsk')).boundingBox();await sw(kb.x+kb.width/2,kb.y+kb.height/2,150)}assert.equal(await page.evaluate(()=>CTWTravel.view().v),'diary','스티커를 끌다가 뒤로 갔어요');await page.click('#tvdkok');
  const tb=await (await page.$('#tvds')).boundingBox();await sw(30,tb.y-60,200);assert.equal(await page.evaluate(()=>CTWTravel.view().v),'trip','다른 곳에서 옆으로 밀면 뒤로 가기는 그대로');
  noErr(errors);await ctx.close();
});
