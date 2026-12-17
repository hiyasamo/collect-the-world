/* 점검 도우미: 저장소를 작은 웹서버로 띄우고, 폰 크기 브라우저로 앱을 열어요. */
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..');
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.mp3':'audio/mpeg','.woff2':'font/woff2'};
let server=null,base='',browser=null;
async function start(){
  if(!server){server=http.createServer((q,s)=>{let u=decodeURIComponent(new URL(q.url,'http://x').pathname);if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,u);
      if(!f.startsWith(ROOT)){s.writeHead(403);s.end();return}
      fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);s.end('not found');return}s.writeHead(200,{'Content-Type':MIME[path.extname(f).toLowerCase()]||'application/octet-stream'});s.end(d)})});
    await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port}
  if(!browser)browser=await chromium.launch();
  return {base,browser}}
async function stop(){if(browser)await browser.close();browser=null;if(server)await new Promise(r=>server.close(r));server=null}
/* 기존 사용자 상태: 이미 앱을 쓰던 폰처럼 (첫 안내·잠금 질문은 지나간 상태) */
const USED={onb:1,cat1:1,catSeen:1,sk1:1,thm:2,tips:{all:1,store:1,multi:1},lock:{ask:{diary:1,memo:1,novel:1,scen:1,work:1}}};
/* page를 열어요. seed: null이면 처음 설치한 폰, 객체면 그 방 기록으로 시작 */
async function open(opt={}){const {base,browser}=await start();
  const ctx=await browser.newContext(Object.assign({viewport:{width:opt.w||390,height:opt.h||844},locale:opt.locale||'ko-KR',serviceWorkers:'block'},opt.touch?{hasTouch:true,isMobile:true}:{}));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com|open-meteo\.com/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
  if(opt.seed!==null&&opt.seed!==undefined){const seed=Object.assign({},USED,opt.seed);await ctx.addInitScript(s=>{if(!localStorage.getItem('ctw-test-seeded')){localStorage.setItem('ctw-test-seeded','1');localStorage.setItem('geulmoum.v1','{}');localStorage.setItem('geulmoum.room.v1',JSON.stringify(s));localStorage.setItem('geulmoum.bk',String(Date.now()))}},seed)}
  const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{const u=r.url();if(u.startsWith(base)&&r.status()>=400)errors.push(r.status()+' '+u.slice(base.length))});
  await page.goto(base+'/index.html'+(opt.query||''));
  await page.waitForFunction(()=>window.CTWRoom&&window.CTWRoom.ready,null,{timeout:15000});
  /* 처음 설치한 폰이면 소개 그림 3장이 먼저 떠요: 점검에서는 「넘기기」로 끝까지 넘기고 시작해요 (opt.intro:true면 그대로 둬요) */
  if(opt.seed===null&&!opt.intro){for(let k=0;k<5;k++){const b=await page.$('#ctwIntro button');if(!b)break;await b.click();await page.waitForTimeout(250)}}
  /* 그다음 천사 인형 고르기: 점검에서는 세이지(새로 고침 없이 그대로 시작)를 골라요 (opt.pick:false면 그대로 둬요) */
  if(opt.seed===null&&!opt.intro&&opt.pick!==false){const b=await page.$('#ctwPick [data-lk="sage"]');if(b){await b.click();await page.waitForFunction(()=>!document.getElementById('ctwPick'),null,{timeout:8000})}}
  await page.waitForTimeout(opt.wait||800);
  return {page,ctx,errors,base}}
module.exports={start,stop,open,USED};
