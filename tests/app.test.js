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
