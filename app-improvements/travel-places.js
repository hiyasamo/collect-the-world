/* 여행자 수첩 · 장소 지도 (2026-12-20, 제안: 동생 · 결정: 지희)
   "가평과 수원을 다녀와도 경기 한 곳만 표시돼요" → 실제 지도에 장소 핀을 꽂고, 핀을 누르면 그날의 수첩으로.
   - 저장(더하기만 해요. 예전 기록은 그대로): R.travel.places=[{id,name,lat,lng,wish}] · R.travel.visits=[{id,place,date,trip?}]
     한 장소에 방문 여러 번. 같은 장소·같은 날·같은 여행은 두 번 안 들어가요. 여행을 지우면 연결(trip)만 풀리고 핀과 방문은 남아요(travel.js).
     예전 「경기」 같은 지역 표시(R.travel.marks)는 좌표로 바꾸지 않아요. 「지역 기록」에 그대로 있어요.
   - 지도: Leaflet(vendor/leaflet, 이 화면에서만 불러옴) + OpenStreetMap 표준 타일. 열쇠(API 키)·결제 없음.
     타일 정책(https://operations.osmfoundation.org/policies/tiles/): 출처 표시 항상 보이게, 미리 받기·오프라인 저장 안 함(서비스 워커는 남의 주소를 건드리지 않아요).
     타일 주소·출처·최대 배율은 TILES 한 곳에. 끄려면 on:false (window.CTW_TILES 로 덮어쓸 수 있어요).
   - 타일이 안 오거나 오프라인이면: 핀과 아래 「저장한 장소」 목록, 일지 연결은 그대로 돼요.
   - 타일 서버에는 보고 있는 지도 범위와 IP만 가요. 장소 이름·날짜는 보내지 않아요. */
(function(){
'use strict';
const TILES=Object.assign({on:true,url:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',att:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',maxZoom:19},window.CTW_TILES||{});
const T=(s,v)=>window.T?window.T(s,v):s;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const P2=n=>String(n).padStart(2,'0'),today=()=>{const d=new Date();return d.getFullYear()+'-'+P2(d.getMonth()+1)+'-'+P2(d.getDate())};
const TV=()=>{const t=window.CTWTravel.data();if(!Array.isArray(t.places))t.places=[];if(!Array.isArray(t.visits))t.visits=[];return t};
const save=()=>{try{saveR()}catch(e){}};
const okLL=p=>p&&isFinite(p.lat)&&isFinite(p.lng)&&Math.abs(p.lat)<=90&&Math.abs(p.lng)<=180;
const places=()=>TV().places.filter(p=>p&&p.id&&okLL(p));
const visitsOf=id=>TV().visits.filter(v=>v&&v.place===id).sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')));
const trips=()=>{try{return window.CTWTravel.trips()}catch(e){return []}};
const tripOf=id=>trips().find(t=>t.id===id);
const fmt=k=>{const a=String(k||'').split('-').map(Number);return a[0]&&a[1]&&a[2]?a[0]+'. '+a[1]+'. '+a[2]:T('날짜 없음')};

/* ---- 기록 ---- */
function addPlace(o){const p={id:uid(),name:String(o.name||'').trim().slice(0,40)||T('이름 없는 곳'),lat:+(+o.lat).toFixed(5),lng:+(+o.lng).toFixed(5),wish:!!o.wish};if(!okLL(p))return null;TV().places.push(p);save();return p}
function addVisit(pid,date,trip){const tv=TV(),p=tv.places.find(x=>x.id===pid);if(!p)return null;date=/^\d{4}-\d{2}-\d{2}$/.test(date||'')?date:'';trip=trip&&tripOf(trip)?trip:'';
  const dup=tv.visits.find(v=>v.place===pid&&(v.date||'')===date&&(v.trip||'')===trip);if(dup)return dup;/* 같은 날·같은 여행은 한 번만 */
  const v={id:uid(),place:pid,date};if(trip)v.trip=trip;tv.visits.push(v);p.wish=false;save();return v}
function delVisit(id){const tv=TV();tv.visits=tv.visits.filter(v=>v.id!==id);save()}
function delPlace(id){const tv=TV();tv.places=tv.places.filter(p=>p.id!==id);tv.visits=tv.visits.filter(v=>v.place!==id);save()}

/* ---- 화면 ---- */
let host=null,map=null,layer=null,L=null,view=null,sel='',mode='',form=null,tileOk=0,tileBad=0,noteT=0,libP=null;
/* view: 수첩으로 갔다 와도 보던 자리·배율 그대로 */
function lib(){if(window.L)return Promise.resolve(window.L);if(libP)return libP;
  libP=new Promise(ok=>{const c=document.createElement('link');c.rel='stylesheet';c.href='vendor/leaflet/leaflet.css?v=194';document.head.appendChild(c);
    const s=document.createElement('script');s.src='vendor/leaflet/leaflet.js?v=194';s.onload=()=>ok(window.L||null);s.onerror=()=>{libP=null;ok(null)};document.head.appendChild(s)});
  return libP}
function leave(){if(map){try{const c=map.getCenter();view={c:[c.lat,c.lng],z:map.getZoom()};map.remove()}catch(e){}}map=null;layer=null;host=null;mode='';form=null;clearTimeout(noteT)}
function mount(el){if(!el)return;if(map)leave();host=el;sel=places().some(p=>p.id===sel)?sel:'';mode='';form=null;
  el.innerHTML='<div class="tvqw"><div id="tvqm" class="tvqm" aria-label="'+esc(T('장소 지도'))+'"></div><div class="tvqx" id="tvqx" hidden><i></i></div><div class="tvqh2" id="tvqh" hidden></div>'
    +'<button type="button" class="tvqadd" id="tvqadd" aria-label="'+esc(T('장소 더하기'))+'"></button></div>'
    +'<p class="tvnote tvqn" id="tvqn" hidden></p><div id="tvqs"></div><div id="tvqli"></div>'
    +'<p class="tvsub l tvqprv">'+esc(T('지도 그림은 OpenStreetMap에서 받아 와요. 보고 있는 지도 범위와 IP가 그 서버에 전해질 수 있어요. 장소 이름과 날짜는 보내지 않아요.'))+'</p>';
  el.querySelector('#tvqadd').onclick=()=>startAdd();
  panel();list();
  lib().then(Lf=>{if(host!==el||!el.isConnected)return;if(!Lf){note(T('지도를 불러오지 못했어요. 저장한 장소와 일지 연결은 그대로 쓸 수 있어요.'));return}L=Lf;boot()})}
function note(t){const n=host&&host.querySelector('#tvqn');if(!n)return;n.hidden=!t;n.textContent=t||''}
function boot(){const P=places(),box=host.querySelector('#tvqm');
  map=L.map(box,{zoomControl:true,attributionControl:true,worldCopyJump:true,minZoom:2,maxZoom:TILES.maxZoom,tap:false});
  map.attributionControl.setPrefix(false);
  if(view)map.setView(view.c,view.z);
  else if(P.length>1)map.fitBounds(L.latLngBounds(P.map(p=>[p.lat,p.lng])).pad(.25),{maxZoom:11});
  else if(P.length===1)map.setView([P[0].lat,P[0].lng],10);
  else map.setView([36.3,127.9],7);
  tileOk=0;tileBad=0;
  if(TILES.on&&TILES.url){const tl=L.tileLayer(TILES.url,{attribution:TILES.att,maxZoom:TILES.maxZoom,crossOrigin:false});
    /* 화면에 필요한 조각을 다 불러 봤는데 하나도 안 왔으면 알려 주고, 다시 오면 안내를 지워요 */
    const MISS=T('지도 그림을 받아 오지 못했어요. 인터넷이 없거나 지도 서버가 쉬는 중일 수 있어요. 핀과 저장한 장소, 일지 연결은 그대로 쓸 수 있어요.');let ok=0,bad=0;
    tl.on('loading',()=>{ok=0;bad=0});tl.on('tileload',()=>{tileOk++;ok++;if(ok===1)note('')});tl.on('tileerror',()=>{tileBad++;bad++});
    tl.on('load',()=>{if(bad&&!ok)note(MISS)});tl.addTo(map);
    clearTimeout(noteT);noteT=setTimeout(()=>{if(map&&!tileOk)note(MISS)},5000);
  }else{map.attributionControl.addAttribution(TILES.att);note(T('지금은 지도 그림을 꺼 두었어요. 핀과 저장한 장소, 일지 연결은 그대로 쓸 수 있어요.'))}
  layer=L.layerGroup().addTo(map);
  map.on('zoomend',pins);
  map.on('moveend',()=>{const c=map.getCenter();view={c:[c.lat,c.lng],z:map.getZoom()}});
  /* 길게 누르기(끌 때는 안 떠요): 그 자리에서 장소 더하기 */
  map.on('contextmenu',e=>{if(e.originalEvent&&e.originalEvent.preventDefault)e.originalEvent.preventDefault();if(mode==='add')return;startAdd(e.latlng)});
  map.on('click',()=>{if(mode!=='add'&&sel){sel='';pins();panel()}});
  pins();hint();setTimeout(()=>{if(map)map.invalidateSize()},60)}
function hint(){const h=host&&host.querySelector('#tvqh');if(!h)return;
  const t=mode==='add'?T('지도를 움직여 위치를 맞춰요'):(!places().length?T('지도에서 장소를 길게 누르거나 ＋를 눌러 보세요'):'');h.hidden=!t;h.textContent=t;
  const x=host.querySelector('#tvqx');if(x)x.hidden=mode!=='add';const a=host.querySelector('#tvqadd');if(a)a.hidden=mode==='add'}
const icon=(p,on)=>L.divIcon({className:'tvqin '+(p.wish?'w':'v')+(on?' on':''),html:'<s></s><em>'+esc(p.name)+'</em>',iconSize:[30,30],iconAnchor:[15,34]});
/* 가까운 핀은 개수로 묶고, 확대하면 풀려요 */
function pins(){if(!map||!layer)return;layer.clearLayers();const P=places(),G=[],R0=46;
  P.forEach(p=>{const pt=map.latLngToLayerPoint([p.lat,p.lng]);let g=p.id===sel?null:G.find(g=>!g.solo&&Math.hypot(g.x-pt.x,g.y-pt.y)<R0);
    if(g){g.items.push(p);g.x=(g.x*(g.items.length-1)+pt.x)/g.items.length;g.y=(g.y*(g.items.length-1)+pt.y)/g.items.length}else G.push({x:pt.x,y:pt.y,items:[p],solo:p.id===sel})});
  G.forEach(g=>{if(g.items.length===1){const p=g.items[0],m=L.marker([p.lat,p.lng],{icon:icon(p,p.id===sel),keyboard:true,title:p.name,riseOnHover:true,zIndexOffset:p.id===sel?1000:0});
      m.on('click',e=>{L.DomEvent.stopPropagation(e);if(mode==='add')return;pick(p.id)});m.addTo(layer)}
    else{const b=L.latLngBounds(g.items.map(p=>[p.lat,p.lng])),allW=g.items.every(p=>p.wish);
      const m=L.marker(b.getCenter(),{icon:L.divIcon({className:'tvqcl'+(allW?' w':''),html:'<b>'+g.items.length+'</b>',iconSize:[42,42],iconAnchor:[21,21]}),title:T('장소 {n}곳',{n:g.items.length})});
      m.on('click',e=>{L.DomEvent.stopPropagation(e);if(mode==='add')return;map.fitBounds(b.pad(.3),{maxZoom:Math.min(TILES.maxZoom,map.getZoom()+3)})});m.addTo(layer)}})}
function pick(id,fly){sel=id;mode='';form=null;const p=places().find(x=>x.id===id);if(p&&map&&fly)map.setView([p.lat,p.lng],Math.max(map.getZoom(),11),{animate:false});pins();panel();hint();
  if(fly&&host){const w=host.querySelector('.tvqw');if(w&&w.scrollIntoView)try{w.scrollIntoView({block:'nearest'})}catch(e){}}}
function startAdd(ll){if(!host)return;sel='';mode='add';form={name:'',wish:false,date:'',trip:''};if(map&&ll)map.panTo(ll,{animate:false});pins();panel();hint();
  const i=host.querySelector('#tvqnm');if(i&&!('ontouchstart' in window))try{i.focus()}catch(e){}}
function stopAdd(){mode='';form=null;panel();hint();pins()}

/* 여행·날짜 고르기(안 골라도 돼요) */
function tripOpts(cur){const L2=trips().slice().sort((a,b)=>String(b.start||'').localeCompare(String(a.start||'')));
  return '<option value="">'+esc(T('여행 안 고름'))+'</option>'+L2.map(t=>'<option value="'+esc(t.id)+'"'+(t.id===cur?' selected':'')+'>'+esc(t.title)+' · '+esc(fmt(t.start))+'</option>').join('')}
const whenRow=(d,t)=>'<div class="tvf2"><label class="tvf"><span>'+esc(T('언제 (안 골라도 돼요)'))+'</span><input type="date" id="tvqdt" value="'+esc(d||'')+'"></label>'
  +'<label class="tvf"><span>'+esc(T('어느 여행 (안 골라도 돼요)'))+'</span><select id="tvqtr">'+tripOpts(t)+'</select></label></div>';
function panel(){const box=host&&host.querySelector('#tvqs');if(!box)return;
  /* 아래에 칸이 열리면 지도를 조금 낮춰서 둘 다 보이게 */
  const w=host.querySelector('.tvqw'),sm=!!(mode||sel);if(w&&w.classList.contains('sm')!==sm){const c=map&&map.getCenter();w.classList.toggle('sm',sm);if(map){map.invalidateSize({pan:false});map.setView(c,map.getZoom(),{animate:false})}/* 높이가 바뀌어도 보던 가운데는 그대로 */}
  if(mode==='add'){const f=form,sug=[];trips().forEach(t=>t.cities.forEach(c=>{if(sug.indexOf(c)<0&&!places().some(p=>p.name===c))sug.push(c)}));
    box.innerHTML='<div class="tvform tvqf"><h3 class="tvh3">'+esc(T('새 장소'))+'</h3>'
      +'<label class="tvf"><span>'+esc(T('장소 이름'))+'</span><input id="tvqnm" maxlength="40" value="'+esc(f.name)+'" placeholder="'+esc(T('예: 가평 아침고요수목원'))+'"></label>'
      +(sug.length?'<div class="tvqsg">'+sug.slice(0,8).map(c=>'<button type="button" data-sg="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>':'')
      +'<div class="tvkinds tvqk"><button type="button" data-pw="0" class="'+(f.wish?'':'on')+'">✓ '+esc(T('다녀온 곳'))+'</button><button type="button" data-pw="1" class="'+(f.wish?'on':'')+'">★ '+esc(T('가고 싶은 곳'))+'</button></div>'
      +(f.wish?'':whenRow(f.date,f.trip))
      +'<div class="tvrow"><button type="button" class="tvcn" id="tvqcx">'+esc(T('취소'))+'</button><button type="button" class="tvok" id="tvqsv">'+esc(T('여기에 저장'))+'</button></div></div>';
    const nm=box.querySelector('#tvqnm');nm.oninput=()=>{f.name=nm.value};
    box.querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>{f.name=b.dataset.sg;nm.value=f.name});
    box.querySelectorAll('[data-pw]').forEach(b=>b.onclick=()=>{f.wish=b.dataset.pw==='1';panel()});
    bindWhen(box,f);
    box.querySelector('#tvqcx').onclick=stopAdd;
    box.querySelector('#tvqsv').onclick=()=>{if(!String(f.name).trim()){nm.focus();if(window.toast)toast(T('장소 이름을 적어 주세요'));return}
      const c=map?map.getCenter():(view?{lat:view.c[0],lng:view.c[1]}:null);if(!c){if(window.toast)toast(T('지도가 아직 안 열렸어요'));return}
      const p=addPlace({name:f.name,lat:c.lat,lng:c.lng,wish:f.wish});if(!p)return;if(!f.wish)addVisit(p.id,f.date,f.trip);mode='';form=null;sel=p.id;pins();panel();list();hint()};
    return}
  const p=sel&&places().find(x=>x.id===sel);if(!p){box.innerHTML='';return}
  const V=visitsOf(p.id);
  if(mode==='edit'){box.innerHTML='<div class="tvform tvqf"><h3 class="tvh3">'+esc(T('장소 고치기'))+'</h3><label class="tvf"><span>'+esc(T('장소 이름'))+'</span><input id="tvqnm" maxlength="40" value="'+esc(p.name)+'"></label>'
      +'<div class="tvrow"><button type="button" class="tvdel" id="tvqdl">'+esc(T('이 장소 지우기'))+'</button><button type="button" class="tvok" id="tvqsv">'+esc(T('저장'))+'</button></div>'
      +'<div class="tvrow"><button type="button" class="tvcn" id="tvqcx">'+esc(T('취소'))+'</button></div></div>';
    box.querySelector('#tvqcx').onclick=()=>{mode='';panel()};
    box.querySelector('#tvqsv').onclick=()=>{const v=box.querySelector('#tvqnm').value.trim();if(v){p.name=v.slice(0,40);save()}mode='';pins();panel();list()};
    const dl=box.querySelector('#tvqdl');dl.onclick=()=>{if(dl.dataset.arm){delPlace(p.id);sel='';mode='';pins();panel();list();hint()}else{dl.dataset.arm='1';dl.textContent=T('한 번 더 누르면 지워져요');setTimeout(()=>{if(dl.isConnected){delete dl.dataset.arm;dl.textContent=T('이 장소 지우기')}},3000)}};
    return}
  if(mode==='visit'){const f=form||(form={date:today(),trip:''});
    box.innerHTML='<div class="tvform tvqf"><h3 class="tvh3">'+esc(p.name)+' · '+esc(T('방문 더하기'))+'</h3>'+whenRow(f.date,f.trip)
      +'<div class="tvrow"><button type="button" class="tvcn" id="tvqcx">'+esc(T('취소'))+'</button><button type="button" class="tvok" id="tvqsv">'+esc(T('저장'))+'</button></div></div>';
    bindWhen(box,f);box.querySelector('#tvqcx').onclick=()=>{mode='';form=null;panel()};
    box.querySelector('#tvqsv').onclick=()=>{addVisit(p.id,f.date,f.trip);mode='';form=null;pins();panel();list()};
    return}
  box.innerHTML='<div class="tvform tvqf tvqc"><h3 class="tvh3">'+esc(p.name)+' <i class="'+(p.wish?'w':'v')+'">'+(p.wish?esc(T('가고 싶은 곳')):esc(T('다녀온 곳'))+(V.length?' · '+esc(T('{n}번',{n:V.length})):''))+'</i></h3>'
    +(V.length?V.map(v=>{const t=v.trip&&tripOf(v.trip);return '<div class="tvqv"><div><b>'+esc(fmt(v.date))+'</b>'+(t?'<small>'+esc(t.title)+'</small>':'')+'</div>'
        +(t?'<button type="button" class="tvqgo" data-vg="'+esc(v.id)+'">'+esc(T('여행 일지 열기'))+'</button>':'')+'<button type="button" class="tvqvx" data-vx="'+esc(v.id)+'" aria-label="'+esc(T('이 방문 지우기'))+'">×</button></div>'}).join('')
      :'<p class="tvsub l">'+esc(p.wish?T('다녀오면 「다녀왔어요」를 눌러 날짜와 여행을 남겨요.'):T('아직 날짜를 남기지 않았어요.'))+'</p>')
    +'<div class="tvrow"><button type="button" class="tvcn" id="tvqed">'+esc(T('고치기'))+'</button><button type="button" class="tvok" id="tvqav">'+esc(p.wish?T('다녀왔어요'):T('방문 더하기'))+'</button></div></div>';
  box.querySelector('#tvqed').onclick=()=>{mode='edit';panel()};
  box.querySelector('#tvqav').onclick=()=>{mode='visit';form={date:today(),trip:''};panel()};
  box.querySelectorAll('[data-vx]').forEach(b=>b.onclick=()=>{if(b.dataset.arm){delVisit(b.dataset.vx);panel();list()}else{b.dataset.arm='1';b.textContent=T('지우기');b.classList.add('arm');setTimeout(()=>{if(b.isConnected){delete b.dataset.arm;b.textContent='×';b.classList.remove('arm')}},3000)}});
  box.querySelectorAll('[data-vg]').forEach(b=>b.onclick=()=>{const v=TV().visits.find(x=>x.id===b.dataset.vg),t=v&&tripOf(v.trip);if(!t)return;const i=t.days.indexOf(v.date);window.CTWTravel.go({v:'diary',id:t.id,d:i<0?0:i})})}
function bindWhen(box,f){const d=box.querySelector('#tvqdt'),s=box.querySelector('#tvqtr');if(!d||!s)return;
  d.oninput=d.onchange=()=>{f.date=d.value};
  /* 여행을 고르면 날짜가 비었거나 그 여행 밖일 때 여행 첫날로 */
  s.onchange=()=>{f.trip=s.value;const t=tripOf(f.trip);if(t&&(!f.date||f.date<t.start||f.date>t.end)){f.date=t.start;d.value=f.date;d.dispatchEvent(new Event('input',{bubbles:true}))}}}
/* 저장한 장소 목록: 지도가 안 떠도 여기서 찾아 일지로 갈 수 있어요 */
function list(){const box=host&&host.querySelector('#tvqli');if(!box)return;const P=places().slice().sort((a,b)=>a.wish-b.wish||a.name.localeCompare(b.name,'ko'));
  const nv=P.filter(p=>!p.wish).length;
  box.innerHTML='<h3 class="tvh3 tvqlh">'+esc(T('저장한 장소'))+'</h3>'+(P.length?'<p class="tvsub l">'+esc(T('다녀온 곳 {a} · 가고 싶은 곳 {b}',{a:nv,b:P.length-nv}))+'</p>'
    +P.map(p=>{const n=visitsOf(p.id).length;return '<button type="button" class="tvr tvqlr" data-pl="'+esc(p.id)+'"><span><i class="'+(p.wish?'w':'v')+'"></i>'+esc(p.name)+'</span><em>'+(p.wish?esc(T('가고 싶은 곳')):n?esc(T('{n}번',{n})):esc(T('다녀온 곳')))+' ›</em></button>'}).join('')
    :'<p class="tvsub l">'+esc(T('아직 저장한 장소가 없어요.'))+'</p>');
  box.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>pick(b.dataset.pl,true))}

window.CTWPlaces={mount,leave,map:()=>map,tiles:TILES,places,visitsOf,addPlace,addVisit,pick,startAdd,state:()=>({sel,mode,tileOk,tileBad,view})};
})();
