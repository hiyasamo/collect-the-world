/* 창밖 날씨: 창틀을 눌러 지역을 한 번 넣어두면, 그 지역의 실제 날씨대로 창밖이 알아서 바뀌어요.
   - 지역은 이 폰의 R.wxLoc {n:이름, la:위도, lo:경도} 에만 저장 (새 칸, 기존 기록은 건드리지 않음)
   - 날씨는 Open-Meteo(무료, 키 없음)에서 30분마다·앱을 열 때 읽고 geulmoum.wxnow 에 잠깐 보관
   - 지역이 없거나 날씨를 못 읽으면: 그날 일기 날씨 → 맑음 */
(function(){
'use strict';
const wd=document.getElementById('wdw');if(!wd||typeof R==='undefined')return;
const CK='geulmoum.wxnow',FRESH=18e5,STALE=108e5;
const P2=n=>String(n).padStart(2,'0'),tk=()=>{const d=new Date();return d.getFullYear()+'-'+P2(d.getMonth()+1)+'-'+P2(d.getDate())};
const MAPD={s:'clear',c:'cloud',u:'rain',n:'snow'};
const r1=x=>Math.round(x*10)/10;
const T=window.T||((t,v)=>v?String(t).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):t);
const LG=()=>(window.CTWI18N&&CTWI18N.lang)||'ko';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function loc(){const l=R.wxLoc;return l&&isFinite(l.la)&&isFinite(l.lo)?l:null}
function cond(c){if((c>=71&&c<=77)||c===85||c===86)return 'snow';if((c>=51&&c<=67)||(c>=80&&c<=82)||c>=95)return 'rain';if(c===3||c===45||c===48)return 'cloud';return 'clear'}
function label(c){return T(label0(c))}
function label0(c){if(c===0)return '맑음';if(c===1)return '대체로 맑음';if(c===2)return '구름 조금';if(c===3)return '흐림';if(c===45||c===48)return '안개';
  if(c>=51&&c<=57)return '이슬비';if((c>=61&&c<=67))return '비';if(c>=71&&c<=77)return '눈';if(c>=80&&c<=82)return '소나기';if(c===85||c===86)return '눈 소나기';if(c>=95)return '뇌우';return ''}
function cache(){try{const c=JSON.parse(localStorage.getItem(CK)||'null');const l=loc();if(c&&l&&c.la===l.la&&c.lo===l.lo&&typeof c.code==='number')return c}catch(e){}return null}
/* 창밖에 보여줄 날씨 */
window.winCond=()=>{const c=cache();if(c&&Date.now()-c.t<STALE)return cond(c.code);
  const e=R.dpg&&R.dpg.t&&R.dpg.t[tk()];if(e&&e.wx&&MAPD[e.wx])return MAPD[e.wx];return 'clear'};
function apply(){const l=loc();if(l&&window.winSetLoc)window.winSetLoc(l.la,l.lo);else if(window.winUpd)window.winUpd()}
let busy=false;
async function load(force){
  const l=loc();if(!l||busy)return;const c=cache();if(!force&&c&&Date.now()-c.t<FRESH)return;
  busy=true;
  try{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),8000);
    const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+l.la+'&longitude='+l.lo+'&current=weather_code,temperature_2m&timezone='+(LG()==='ko'?'Asia%2FSeoul':'auto'),{signal:ac.signal});clearTimeout(tm);
    const j=await r.json(),cu=j&&j.current;
    if(cu&&typeof cu.weather_code==='number'){try{localStorage.setItem(CK,JSON.stringify({t:Date.now(),la:l.la,lo:l.lo,code:cu.weather_code,tp:typeof cu.temperature_2m==='number'?cu.temperature_2m:null}))}catch(e){}}
  }catch(e){}
  busy=false;if(window.winUpd)window.winUpd();nowLine();
}
apply();load(false);setInterval(()=>load(false),FRESH);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load(false)});

/* 창틀 누르기 → 지역 넣기 */
let O=null;
function nowLine(){if(!O)return;const el=O.querySelector('.wxnow');if(!el)return;const l=loc(),c=cache();
  if(!l){el.innerHTML='<span class="wxem">'+T('아직 지역이 없어요')+'</span>';return}
  let t='📍 <b>'+esc(l.n&&l.n!=='내 위치'?l.n:T('내 위치'))+'</b>';
  if(c){t+=' · '+(c.tp!=null?Math.round(c.tp)+'° ':'')+esc(label(c.code));if(Date.now()-c.t>STALE)t+=' <span class="wxem">'+T('(예전 날씨)')+'</span>'}
  else t+=' · <span class="wxem">'+T(busy?'날씨 읽는 중…':navigator.onLine===false?'인터넷이 연결되면 읽어요':'날씨 읽는 중…')+'</span>';
  el.innerHTML=t}
function setLoc(n,la,lo){R.wxLoc={n:String(n||'내 위치').slice(0,40),la:r1(la),lo:r1(lo)};try{saveR()}catch(e){}apply();nowLine();load(true)}
function close(){if(O){O.remove();O=null}}
function open(){
  close();O=document.createElement('div');O.id='wxO';O.className='ctw-wxloc';
  O.innerHTML='<div class="wxc" role="dialog" aria-label="창밖 날씨 지역"><button type="button" class="wxx" aria-label="닫기">✕</button><h3>창밖 날씨</h3>'
   +'<p>지역을 넣어두면 창밖이 실제 날씨대로 알아서 바뀌어요</p><div class="wxnow"></div>'
   +'<form class="wxf"><input type="search" enterkeyhint="search" autocomplete="off" placeholder="지역 이름 (예: 수원, 해운대)" aria-label="지역 이름"><button type="submit">찾기</button></form>'
   +'<div class="wxr" aria-live="polite"></div><button type="button" class="wxme">📍 내 위치로 정하기</button><div class="wxsrc">날씨 정보: Open-Meteo.com</div></div>';
  document.body.appendChild(O);nowLine();
  const inp=O.querySelector('input'),res=O.querySelector('.wxr');
  O.addEventListener('click',e=>{if(e.target===O||e.target.closest('.wxx')){close();return}
    const b=e.target.closest('[data-i]');if(b&&O._r){const x=O._r[+b.dataset.i];setLoc(x.name,x.latitude,x.longitude);res.innerHTML='';inp.value='';try{toast(T('{name}(으)로 정했어요',{name:x.name}))}catch(_){}}});
  O.querySelector('.wxf').addEventListener('submit',async e=>{e.preventDefault();const q=inp.value.trim();if(!q)return;inp.blur();
    res.innerHTML='<div class="wxem">'+T('찾는 중…')+'</div>';
    try{const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(q)+'&count=8&format=json'+(LG()==='ko'?'&language=ko&countryCode=KR':'&language='+LG()));const j=await r.json();
      const L=(j&&j.results||[]).filter(x=>isFinite(x.latitude)&&isFinite(x.longitude));O&&(O._r=L);
      res.innerHTML=L.length?L.map((x,i)=>{const sub=[x.admin2,x.admin1].filter((v,k,a)=>v&&v!==x.name&&a.indexOf(v)===k).join(' · ');return '<button type="button" data-i="'+i+'"><b>'+esc(x.name)+'</b>'+(sub?'<span>'+esc(sub)+'</span>':'')+'</button>'}).join('')
        :'<div class="wxem">못 찾았어요. 시·군·구 이름으로 다시 넣어보세요 (예: 수원, 부산, 강남구)</div>'}
    catch(err){res.innerHTML='<div class="wxem">지금은 찾을 수 없어요. 인터넷 연결을 확인해 주세요</div>'}});
  O.querySelector('.wxme').addEventListener('click',()=>{
    if(!navigator.geolocation){res.innerHTML='<div class="wxem">이 폰에서는 위치를 쓸 수 없어요. 이름으로 넣어주세요</div>';return}
    res.innerHTML='<div class="wxem">위치 찾는 중…</div>';
    navigator.geolocation.getCurrentPosition(p=>{res.innerHTML='';setLoc('내 위치',p.coords.latitude,p.coords.longitude)},
      ()=>{res.innerHTML='<div class="wxem">위치 권한이 없어서 못 찾았어요. 이름으로 넣어주세요</div>'},{timeout:12000,maximumAge:6e5,enableHighAccuracy:false})});
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&O)close()});
function hook(){const b=document.getElementById('hWin');if(!b)return false;b.onclick=e=>{e.stopPropagation();open()};b.setAttribute('aria-label','창밖 날씨 지역 정하기');return true}
if(!hook()){let n=0;const t=setInterval(()=>{if(hook()||++n>40)clearInterval(t)},250)}
window.CTWWeather={open,load,_cache:cache};
})();
