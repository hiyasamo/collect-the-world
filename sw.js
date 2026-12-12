/* 앱 설치용 서비스워커
   - 앱 본체(index.html, 코드)는 항상 최신 파일을 먼저 받아오고, 인터넷이 끊기면 받아둔 파일을 보여줘요.
   - assets/i/ 그림은 이름에 내용 지문이 들어 있어서 바뀌지 않아요. 한 번 받으면 폰에 두고 다시 안 받아요.
   - 구글 글꼴도 한 번 받으면 폰에 두어서, 인터넷이 없어도 글씨가 보여요. */
const C='ctw-v2',IMG='ctw-img-v1',FNT='ctw-font-v1';
const keep=res=>res&&(res.ok||res.type==='opaque');
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==IMG&&k!==FNT).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.host==='fonts.gstatic.com'){e.respondWith(caches.open(FNT).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(keep(res))c.put(r,res.clone());return res}))));return}
  if(u.host==='fonts.googleapis.com'){e.respondWith(caches.open(FNT).then(c=>fetch(r).then(res=>{if(keep(res))c.put(r,res.clone());return res}).catch(()=>c.match(r))));return}
  if(u.origin!==location.origin)return;
  if(u.pathname.indexOf('/assets/i/')>=0){
    e.respondWith(caches.open(IMG).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));return}
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r)))});
