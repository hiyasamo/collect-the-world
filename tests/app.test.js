/* 2) 앱 점검: 실제 브라우저(폰 크기)로 열어서 방·화면·잠금·백업·번역이 돌아가는지 */
const test=require('node:test'),assert=require('node:assert');
const {open,stop}=require('./helpers');
test.after(stop);
const noErr=(errors,what)=>assert.deepStrictEqual(errors,[],what+'에서 오류가 났어요');

test('처음 설치: 천사 인형만 있는 빈 방 + 인사 말풍선',async()=>{const {page,ctx,errors}=await open({seed:null,wait:1500});
  const vis=await page.evaluate(()=>CTWRoom.L.filter(f=>!CTWRoom.hid(f)).map(f=>f.k));
  assert.ok(vis.includes('doll'),'천사 인형이 보여야 해요');assert.ok(vis.every(k=>k==='doll'||k==='vase'),'천사 인형 말고는 창고에 있어야 해요: '+vis);
  await page.waitForSelector('.ctw-dollhi',{timeout:5000});
  noErr(errors,'처음 설치');await ctx.close()});

const SKINS=[['sage','b4'],['bw','b2'],['cat','b3'],['bear','bx_bear'],['cafe','bx_cafe'],['warm','bx_warm'],['sageT','bx_sageT'],['warmT','bx_warmT']];
for(const [look,bg] of SKINS)test('스킨 '+look+': 방이 뜨고 그림이 다 보여요',async()=>{const {page,ctx,errors}=await open({seed:{look,bg,cur:'s_'+look,goRoom:1},wait:1200});
  const r=await page.evaluate(()=>{const A=CTWRoom,v=A.L.filter(f=>!A.hid(f));const broken=v.filter(f=>{const i=f.el&&(f.el.tagName==='IMG'?f.el:f.el.querySelector('img'));return i&&i.getAttribute('src')&&(!i.complete||!i.naturalWidth)}).map(f=>f.k);return {look:R.look,n:v.length,broken}});
  assert.strictEqual(r.look,look);assert.ok(r.n>=3,'보이는 물건이 너무 적어요 ('+r.n+')');assert.deepStrictEqual(r.broken,[],'그림이 안 뜬 물건');
  noErr(errors,look+' 방');await ctx.close()});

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

test('오류 기록: 오류를 적어 두고 ⋯ 메뉴에서 보여줘요',async()=>{const {page,ctx}=await open({seed:{}});
  await page.evaluate(()=>{CTWErr.clear();setTimeout(()=>{throw new Error('점검용 오류')},0)});await page.waitForTimeout(300);
  const a=await page.evaluate(()=>CTWErr.list());assert.ok(a.some(x=>x.m.includes('점검용 오류')),'오류가 기록되지 않았어요');
  assert.ok(!(await page.evaluate(async()=>{const o=await CTWBackup.create();return JSON.stringify(o).includes('점검용 오류')})),'오류 기록이 백업에 들어가면 안 돼요');
  await page.click('#ctwRoomFab');await page.waitForTimeout(200);await page.click('.ctw-rpop [data-a="오류 기록"]');await page.waitForSelector('.ctw-errlog li');
  assert.ok((await page.textContent('.ctw-errlog')).includes('점검용 오류'));
  await page.evaluate(()=>CTWErr.clear());await ctx.close()});

test('평소에 열 때는 오류 기록이 비어 있어요',async()=>{const {page,ctx}=await open({seed:{},wait:1500});
  await page.evaluate(()=>{openSub('dm');closeSub();openSub('memo');closeSub()});await page.waitForTimeout(300);
  assert.deepStrictEqual(await page.evaluate(()=>CTWErr.list().map(x=>x.m+' @ '+x.s)),[]);await ctx.close()});

/* ---- 처음 실행·업데이트 코드가 기존 배치를 건드리지 않는지 ---- */
const DONE={noPastel:1,bear2:1,bearWin:1,cafeTbl:1,sk2:1};
test('기존 사용자: 옮겨 둔 배치는 다시 열어도 그대로',async()=>{const lay={window:{x:10,y:12},diary:{hid:1},memo:{x:40,y:30,z:1.3}};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',furn:lay,furnBy:{sage:lay}},DONE)});
  const get=()=>page.evaluate(()=>({w:CTWRoom.S.window,d:CTWRoom.S.diary,m:CTWRoom.S.memo,dh:CTWRoom.hid(CTWRoom.L.find(f=>f.k==='diary'))}));
  let r=await get();assert.deepStrictEqual([r.w.x,r.w.y,r.d.hid,r.m.z,r.dh],[10,12,1,1.3,true]);
  for(let i=0;i<2;i++){await page.reload();await page.waitForFunction(()=>window.CTWRoom&&CTWRoom.ready);await page.waitForTimeout(500)}
  r=await get();assert.deepStrictEqual([r.w.x,r.w.y,r.d.hid,r.m.z,r.dh],[10,12,1,1.3,true],'다시 열었더니 배치가 바뀌었어요');
  noErr(errors,'기존 배치');await ctx.close()});

test('처음 설치: 다시 열어도 빈 방 그대로',async()=>{const {page,ctx,errors}=await open({seed:null,wait:1000});
  await page.reload();await page.waitForFunction(()=>window.CTWRoom&&CTWRoom.ready);await page.waitForTimeout(800);
  const vis=await page.evaluate(()=>CTWRoom.L.filter(f=>!CTWRoom.hid(f)).map(f=>f.k));assert.ok(vis.every(k=>k==='doll'||k==='vase'),'다시 열었더니 물건이 나왔어요: '+vis);
  noErr(errors,'처음 설치 다시 열기');await ctx.close()});

test('곰 방 창문 이어받기(A5)는 한 번만, 자리 그대로',async()=>{const d=Object.assign({},DONE);delete d.bearWin;
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',furnBy:{bear:{window:{hid:1},xpwin:{x:2,y:16,z:1.6}}}},d)});
  const r=await page.evaluate(()=>({f:R.bearWin,w:R.furnBy.bear.window,x:R.furnBy.bear.xpwin}));
  assert.strictEqual(r.f,1);assert.deepStrictEqual(r.w,{x:2,y:16,z:1.6});assert.ok(r.x,'예전 기록은 지우지 않아요');
  noErr(errors,'곰 방 창문');await ctx.close()});

test('처음 고른 스킨은 빈 방, 원래 방으로 돌아오면 배치 그대로',async()=>{const lay={window:{x:10,y:12}};
  const {page,ctx,errors}=await open({seed:Object.assign({look:'sage',bg:'b4',cur:'s_sage',furn:lay,furnBy:{sage:lay}},DONE)});
  const go=async s=>{await page.evaluate(()=>CTWRoom.open('set'));await page.click('#fuS button[data-s="'+s+'"]');await page.click('.ctw-skinpv .go, #fuS .go, button:has-text("이 스킨으로 바꾸기")');
    await page.waitForEvent('load');await page.waitForFunction(()=>window.CTWRoom&&CTWRoom.ready);await page.waitForTimeout(600)};
  await go('s_cafe');const vis=await page.evaluate(()=>CTWRoom.L.filter(f=>!CTWRoom.hid(f)).map(f=>f.k));
  assert.strictEqual(await page.evaluate(()=>R.look),'cafe');assert.ok(vis.every(k=>k==='doll'||k==='vase'),'새 스킨이 빈 방이 아니에요: '+vis);
  await go('s_sage');const w=await page.evaluate(()=>CTWRoom.S.window);assert.deepStrictEqual([w.x,w.y],[10,12],'원래 방 배치가 바뀌었어요');
  noErr(errors,'스킨 바꾸기');await ctx.close()});

/* TV 영상 · 디지털 액자 */
const inside=(a,b,pad=2)=>a[0]>=b[0]-pad&&a[1]>=b[1]-pad&&a[0]+a[2]<=b[0]+b[2]+pad&&a[1]+a[3]<=b[1]+b[3]+pad;
for(const [look,bg] of SKINS)test('스킨 '+look+': TV 화면·디지털 액자 화면이 그림 안에 맞아요',async()=>{const {page,ctx,errors}=await open({seed:{look,bg,cur:'s_'+look,goRoom:1},wait:1200});
  const r=await page.evaluate(()=>{const A=CTWRoom,df=A.L.find(q=>q.k==='dframe'),tv=A.L.find(q=>q.k==='tv'),hid0=!!A.hid(df);
    for(const f of [df,tv]){A.S[f.k]=Object.assign(A.S[f.k]||{},{hid:0,z:1.7});A.apply(f)}
    const bx=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]};const img=df.el.tagName==='IMG'?df.el:df.el.querySelector('img');
    return {hid0,tv:bx(tv.el),tvv:bx(document.getElementById('tvv')),df:bx(df.el),dfr:bx(document.getElementById('dfr')),img:!!(img&&img.complete&&img.naturalWidth),empty:document.getElementById('dfr').classList.contains('empty')}});
  assert.ok(r.hid0,'기존 사용자 방에 디지털 액자가 갑자기 나오면 안 돼요');assert.ok(r.img,'액자 그림이 안 떠요');
  assert.ok(inside(r.tvv,r.tv),'TV 영상 화면이 TV 밖으로 나갔어요');assert.ok(inside(r.dfr,r.df),'사진 화면이 액자 밖으로 나갔어요');assert.ok(r.dfr[2]>r.df[2]*.5,'사진 화면이 너무 작아요');
  assert.ok(r.empty,'사진이 없으면 빈 화면 안내가 보여야 해요');
  noErr(errors,look+' TV·액자');await ctx.close()});

test('TV 영상: 못 여는 건 거절, 긴 건 TV용으로 바꿔 넣고, 틀고, 백업에는 안 들어가요',async()=>{const path=require('path'),FX=f=>path.join(__dirname,'fixtures',f);
  const {page,ctx,errors}=await open({seed:{look:'warm',bg:'bx_warm',cur:'s_warm',goRoom:1},wait:1200});
  await page.click('#tvv');await page.waitForSelector('#tvS');
  const add=async f=>{const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.click('#tvS button[data-add]')]);await fc.setFiles(f);
    await page.waitForFunction(()=>{const e=document.querySelector('#tvS .er');return e&&e.textContent&&!/확인하는/.test(e.textContent)&&!document.querySelector('#tvS .cv')},null,{timeout:30000});return page.$eval('#tvS .er',e=>e.textContent)};
  assert.match(await add({name:'broken.mp4',mimeType:'video/mp4',buffer:Buffer.alloc(2*1024*1024)}),/열 수 없는/);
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

test('창고 기능 칸에서 디지털 액자를 꺼내요',async()=>{const {page,ctx,errors}=await open({seed:{look:'sage',bg:'b4',cur:'s_sage',goRoom:1}});
  await page.evaluate(()=>CTWRoom.open('fn'));await page.click('#fuS button[data-put="dfr"]');await page.waitForTimeout(400);
  assert.strictEqual(await page.evaluate(()=>CTWRoom.hid(CTWRoom.L.find(q=>q.k==='dframe'))),false,'액자가 방에 안 나왔어요');
  assert.ok(await page.$('#fuS button[data-out="tvv"]'),'TV도 기능 칸에 있어야 해요');
  noErr(errors,'디지털 액자 꺼내기');await ctx.close()});

test('빗길 우편배달: 첫 판은 힌트 따라 배달, 다음 판은 골목이 바뀌고 엽서가 젖어요',async()=>{const {page,ctx,errors}=await open({seed:{}});
  await page.evaluate(()=>openSub('game'));await page.click('#svGS .gs-card[data-g="rain"]');
  await page.click('#rpOv button[data-a="help"]');await page.click('#rpOv button[data-a="start"]');
  assert.ok(await page.evaluate(()=>CTWRain.state().tut),'처음 한 판은 쉬운 골목이어야 해요');
  const t0=Date.now();let st='';
  while(Date.now()-t0<60000){const s=await page.evaluate(()=>{const x=CTWRain.state();return {st:x.st,mv:x.mv,h:document.getElementById('rpHint').className}});st=s.st;
    if(st!=='play')break;
    if(!s.mv&&!/wait/.test(s.h))await page.evaluate(()=>CTWRain.step());await page.waitForTimeout(50)}
  assert.strictEqual(st,'won','우편함까지 못 갔어요');
  assert.strictEqual(await page.evaluate(()=>R.game.rpTut),1,'첫 판을 마치면 기억해야 해요');
  await page.click('#rpOv button[data-a="again"]');
  const c=await page.evaluate(()=>{const s=CTWRain.state(),c=CTWRain.course();return {tut:s.tut,hz:s.hz,at:c.P.map(p=>p.i).concat(c.D.map(d=>d.i))}});
  assert.ok(!c.tut&&c.hz>=6,'새 골목은 위험한 곳이 6군데 이상이어야 해요: '+c.hz);
  assert.ok(c.at.every((a,i)=>c.at.every((b,k)=>k===i||Math.abs(a-b)>=2)),'위험한 칸이 붙어 있어요: '+c.at);
  /* 깊은 물을 밟아도 바로 끝나지 않고 엽서가 한 칸 젖어요 */
  await page.waitForTimeout(400);
  const r=await page.evaluate(async()=>{const c=CTWRain.course(),p=c.P[0];c.D.length=0;p.on=0.001;CTWRain._set({idx:p.i-1});
    for(let n=0;n<40&&CTWRain.state().idx<p.i;n++){CTWRain.step();await new Promise(r=>setTimeout(r,100))}await new Promise(r=>setTimeout(r,300));return CTWRain.state()});
  assert.strictEqual(r.st,'play','한 번 밟았다고 끝나면 안 돼요');assert.ok(r.wet>=1,'엽서가 젖어야 해요');
  noErr(errors,'빗길 우편배달');await ctx.close()});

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
