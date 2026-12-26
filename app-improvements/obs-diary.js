/* 나의 관찰일기 (2026-12-26 지희 기획, 거울 그림: 동생 mirror-observation)
   - 14일: 1~7일 관찰(판단 없이 바로 적기) → 7일 돌아보기(실제 수치·같이 나온 기분) → 2주차 약속(실제 한 만큼으로 미리 채움, 보상)
     → 8~14일 실행(약속마다 오늘 했음 체크 · 「10초만」 타이머, 10초면 진짜 멈춤) → 14일 마무리(못 지켜도 빨간 X 없이 실제 한 만큼으로 다음 약속)
   - 방 소품: 관찰 거울 k obsmirror, 누르는 자리 #obs. 처음엔 창고(기록하기)에 들어 있어요.
     그림 roomN/obsmirror.png(방마다 테두리, 유리는 투명) + mirror/scene/sky-*.png(지금 시간) + bloom-1~4.png(14일 동안 날짜로 자람)를
     타원으로 오려 거울 유리 뒤에 깔아요. 적은 횟수와는 상관없이 날짜로만 자라요(무리하지 않기).
   - 판단 빼기 도우미: 정해 둔 낱말(게으르다·한심하다·망했다…)만 찾아 「…라는 생각이 들었다」로 바꿀지 물어봐요. 폰 안에서만, 강요 없이.
   - 기록: R.obs(새 칸) = {runs:[{id,start,logs:[{id,ts,a,at?,m,th?,j?,jc?}],weeks:[{start,goals:[{id,t,days}],reward,chk:{날짜:[gid]},end?}],tens:[{id,ts,g,sec,m0?,m1?,note?}],done?}]}
     백업(R)에 들어가고, 의견 보내기·공유에는 안 들어가요. 다른 기록은 건드리지 않아요. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const T=(s,v)=>(window.T?window.T(s,v):String(s).replace(/\{(\w+)\}/g,(m,k)=>v&&v[k]!=null?v[k]:m));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P2=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+P2(d.getMonth()+1)+'-'+P2(d.getDate());
const dOf=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(k,n)=>{const d=dOf(k);d.setDate(d.getDate()+n);return key(d)};
const today=()=>key(new Date());
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const save=()=>{try{window.saveR&&saveR()}catch(e){}};
const toast=m=>{try{window.toast?window.toast(m):0}catch(e){}};
const SKIN={'room2/':'bw','room3/':'cat','room4/':'sage','room6/':'warm','room7/':'bear','room9/':'cafe','room10/':'eu'};

/* ---------- 기록 ---------- */
function D(){if(!R.obs||typeof R.obs!=='object')R.obs={runs:[]};if(!Array.isArray(R.obs.runs))R.obs.runs=[];return R.obs}
const cur=()=>{const r=D().runs;const x=r[r.length-1];return x&&!x.done?x:null};
const last=()=>{const r=D().runs;return r[r.length-1]||null};
const dayN=run=>run?Math.round((dOf(today())-dOf(run.start))/864e5)+1:0;
const week=run=>run&&run.weeks&&run.weeks.length?run.weeks[run.weeks.length-1]:null;
function phase(run){if(!run)return 'none';const w=week(run);if(!w)return 'obs';const wd=Math.round((dOf(today())-dOf(w.start))/864e5)+1;return w.end?'ended':(wd>=7?'endable':'exec')}
const stage=run=>{const d=run?dayN(run):0;return d<=3?1:d<=7?2:d<=11?3:4};
const skyNow=()=>{const h=new Date().getHours();return h>=5&&h<10?'morning':h>=10&&h<17?'day':h>=17&&h<20?'evening':'night'};

const ACTS=[['wake','일어남'],['sleep','잠'],['eat','먹음'],['delay','미룸'],['rest','쉼'],['work','일함'],['phone','폰']];
const jo=(w,a,b)=>{const c=String(w).charCodeAt(String(w).length-1);return w+((c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?b:a)};/* 받침 따라 와/과 */
const actN=(a,at)=>a==='etc'?(at||T('기타')):T((ACTS.find(x=>x[0]===a)||[0,a])[1]);
const MOODS=['힘듦','별로','그냥','괜찮음','좋음'];
function face(k){const m=['M8 16c1.2-1.6 2.6-2.2 4-2.2s2.8.6 4 2.2','M8.5 15.5c1-1 2.2-1.4 3.5-1.4s2.5.4 3.5 1.4','M8.5 15h7','M8.5 14.2c1 1 2.2 1.4 3.5 1.4s2.5-.4 3.5-1.4','M8 13.8c1.2 1.8 2.6 2.4 4 2.4s2.8-.6 4-2.4'][k];
  const e=k===0?'<path d="M8.6 9.6l1.6.8M15.4 9.6l-1.6.8"/>':'<circle cx="9.3" cy="10" r=".9" fill="currentColor" stroke="none"/><circle cx="14.7" cy="10" r=".9" fill="currentColor" stroke="none"/>';
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="9"/>'+e+'<path d="'+m+'"/></svg>'}
const faces=(name,on)=>'<div class="obF" role="radiogroup">'+MOODS.map((n,i)=>'<button type="button" role="radio" aria-checked="'+(on===i)+'" data-'+name+'="'+i+'" class="'+(on===i?'on':'')+'">'+face(i)+'<span>'+T(n)+'</span></button>').join('')+'</div>';

/* 판단 빼기: 정해 둔 낱말만 (폰 안에서만) */
const JW=/(게으르|게을러|한심|멍청|바보|쓰레기|망했|망쳤|최악|이\s*모양|못났|못난|실패자|구제\s*불능|글렀|형편\s*없|나는\s*안\s*돼|난\s*안\s*돼|쓸모\s*없|왜\s*이래|또\s*이러|답이\s*없)/;
const judged=s=>!!s&&JW.test(s)&&!/생각이\s*들었/.test(s);
const reframe=s=>'"'+String(s).trim().replace(/[.!?。…~]+$/,'')+'"'+T('라는 생각이 들었다');

/* ---------- 7일 돌아보기 계산 ---------- */
const hm=ts=>{const d=new Date(ts);return d.getHours()*60+d.getMinutes()};
const fmtM=m=>{m=((Math.round(m)%1440)+1440)%1440;return P2(Math.floor(m/60))+':'+P2(m%60)};
const part=ts=>{const h=new Date(ts).getHours();return h<5?'새벽':h<12?'오전':h<18?'오후':'저녁'};
function report(run){const s=run.start,e=addD(s,7),L=run.logs.filter(x=>{const k=key(new Date(x.ts));return k>=s&&k<e});
  const first={},wake=[],sleep=[];L.forEach(x=>{const k=key(new Date(x.ts));if(x.a==='wake'&&!first[k]){first[k]=1;wake.push(hm(x.ts))}if(x.a==='sleep'){let m=hm(x.ts);if(m<12*60)m+=1440;sleep.push(m)}});
  const avg=a=>a.length?a.reduce((p,c)=>p+c,0)/a.length:null,eat=L.filter(x=>x.a==='eat').length;
  const cnt={};L.forEach(x=>{const k=x.a==='etc'?'etc:'+(x.at||''):x.a;cnt[k]=(cnt[k]||0)+1});
  const top=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).slice(0,5);
  const with_=top.slice(0,4).map(k=>{const xs=L.filter(x=>(x.a==='etc'?'etc:'+(x.at||''):x.a)===k),mc={},pc={};xs.forEach(x=>{mc[x.m]=(mc[x.m]||0)+1;const p=part(x.ts);pc[p]=(pc[p]||0)+1});
    const m=+Object.keys(mc).sort((a,b)=>mc[b]-mc[a])[0],p=Object.keys(pc).sort((a,b)=>pc[b]-pc[a])[0];return {k,m,n:mc[m],p}});
  const jd=L.filter(x=>x.j).length,jc=L.filter(x=>x.jc).length,workDays=new Set(L.filter(x=>x.a==='work').map(x=>key(new Date(x.ts)))).size;
  return {n:L.length,wake:avg(wake),sleep:avg(sleep),eat:eat/7,cnt,top,with_,jd,jc,workDays}}
function suggest(rp){const g=[];
  if(rp.wake!=null){const m=Math.ceil(rp.wake/30)*30;g.push({id:uid(),t:T('{t} 전에 일어나기',{t:fmtM(m)}),days:7,base:T('지난주 평균 {t}',{t:fmtM(rp.wake)})})}
  if(rp.eat>=1){const n=Math.floor(rp.eat);g.push({id:uid(),t:T('하루 {n}끼 챙겨 먹기',{n}),days:7,base:T('지난주 하루 {n}끼',{n:(Math.round(rp.eat*10)/10)})})}
  if(rp.workDays>0)g.push({id:uid(),t:T('일 시작하기'),days:rp.workDays,base:T('지난주 {n}일',{n:rp.workDays})});
  return g.slice(0,3)}

/* ---------- 화면 ---------- */
let S={v:'home'},ten=null;
const css=`#obS{position:fixed;inset:0;z-index:9000;background:#faf7f0;color:#4a3b36;font-family:"Pretendard Variable",Pretendard,system-ui,sans-serif;display:flex;flex-direction:column}
#obS .obH{display:grid;grid-template-columns:84px 1fr 84px;align-items:center;padding:calc(10px + env(safe-area-inset-top)) 12px 8px;border-bottom:1px solid #e5dfd2;text-align:center}
#obS .obH button{border:0;background:none;font:inherit;font-size:15px;color:#4a3b36;text-align:left;padding:8px 4px;cursor:pointer}
#obS .obH b{display:block;font-weight:500;font-size:18px}#obS .obH small{font-size:11.5px;color:#8a7d70}
#obS .obB{flex:1;overflow:auto;padding:4px 18px calc(28px + env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}
#obS .obIn{max-width:520px;margin:0 auto}
#obS .obP{text-align:center;font-size:13px;color:#8a7d70;padding:12px 0 4px}
#obS .obD{display:flex;gap:5px;justify-content:center;margin-top:6px}#obS .obD i{width:13px;height:13px;border-radius:50%;border:1.2px solid #c9bdae;box-sizing:border-box}
#obS .obD i.on{background:#526e80;border-color:#526e80}#obS .obD i.t{border:2px solid #526e80}#obS .obD i.w2{border-style:dashed}#obS .obD i.w2.on{border-style:solid}
#obS .obL{font-size:14px;color:#6d6155;margin:18px 2px 8px}#obS .obL small{color:#a09284;font-size:12px}
#obS .obC{display:flex;flex-wrap:wrap;gap:6px}#obS .obC button{border:1px solid #ddd3c4;border-radius:14px;padding:6px 12px;font:inherit;font-size:14.5px;background:#fffdf7;color:#4a3b36;cursor:pointer}
#obS .obC button.on{border-color:#526e80;color:#526e80;background:#eef2f4}
#obS .obF{display:flex;justify-content:space-between}#obS .obF button{display:flex;flex-direction:column;align-items:center;gap:2px;border:0;background:none;font:inherit;font-size:12px;color:#8a7d70;padding:4px 2px;cursor:pointer;min-width:52px}
#obS .obF svg{width:32px;height:32px;color:#9a8f84}#obS .obF button.on{color:#526e80;font-weight:600}#obS .obF button.on svg{color:#526e80}
#obS .obT{width:100%;box-sizing:border-box;border:0;outline:0;resize:none;background:repeating-linear-gradient(transparent 0 29px,#e5dfd2 29px 30px);line-height:30px;font:inherit;font-size:16px;color:#4a3b36;min-height:60px;padding:0 2px}
#obS .obI{width:100%;box-sizing:border-box;border:0;border-bottom:1px solid #e5dfd2;background:none;font:inherit;font-size:16px;color:#4a3b36;padding:8px 2px;outline:0}
#obS .obHint{background:#f5ede2;border-radius:10px;padding:10px 12px;font-size:13.5px;margin-top:8px;color:#6d5a50;line-height:1.5}#obS .obHint b{font-weight:600}
#obS .obR{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}#obS .obR button{border-radius:10px;padding:6px 11px;font:inherit;font-size:13.5px;border:1px solid #d9cbbb;background:#fff;color:#4a3b36;cursor:pointer}#obS .obR button.p{background:#526e80;color:#fff;border-color:#526e80}
#obS .obGo{display:block;width:100%;text-align:center;background:#526e80;color:#fff;border:0;border-radius:14px;padding:12px;font:inherit;font-size:16px;margin-top:14px;cursor:pointer}
#obS .obGo:disabled{opacity:.45}#obS .obGo.ln{background:#fffdf7;color:#526e80;border:1px solid #526e80}
#obS .obRow{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 2px;border-bottom:1px solid #e5dfd2;font-size:15px}
#obS .obRow small{display:block;color:#8a7d70;font-size:12.5px;margin-top:1px}#obS .obRow .f svg{width:26px;height:26px;color:#526e80}
#obS .obX{border:0;background:none;color:#b3a698;font-size:15px;padding:6px;cursor:pointer}#obS .obX.arm{color:#a0605a;font-size:12.5px}
#obS .obStat{display:flex;border-top:1px solid #e5dfd2;border-bottom:1px solid #e5dfd2}#obS .obStat div{flex:1;padding:10px 4px;font-size:12px;color:#8a7d70;text-align:center}#obS .obStat div+div{border-left:1px solid #e5dfd2}#obS .obStat b{display:block;font-size:20px;color:#4a3b36;font-weight:400;margin-top:2px}
#obS .obBar{display:grid;grid-template-columns:64px 1fr 44px;gap:8px;align-items:center;font-size:13.5px;padding:5px 0}#obS .obBar i{height:6px;border-radius:3px;background:#ece5d9;display:block;overflow:hidden}#obS .obBar i i{background:#526e80;height:100%}
#obS .obNote{font-size:13.5px;color:#8a7d70;margin:12px 2px;line-height:1.55}
#obS .obTen{border:1px solid #526e80;color:#526e80;background:none;border-radius:12px;padding:5px 11px;font:inherit;font-size:13.5px;cursor:pointer;white-space:nowrap}
#obS .obChk{width:28px;height:28px;border-radius:8px;border:1.5px solid #c9bdae;background:#fff;cursor:pointer;flex:none;display:grid;place-items:center;color:#fff}#obS .obChk.on{background:#526e80;border-color:#526e80}
#obS .obRing{width:180px;height:180px;margin:22px auto 12px;border-radius:50%;display:flex;align-items:center;justify-content:center}
#obS .obRing div{width:152px;height:152px;border-radius:50%;background:#faf7f0;display:flex;flex-direction:column;align-items:center;justify-content:center}#obS .obRing b{font-size:48px;font-weight:300}#obS .obRing small{font-size:13px;color:#8a7d70}
#obS .obStop{display:block;margin:6px auto;min-width:150px;border:1px solid #ddd3c4;border-radius:20px;padding:10px 18px;background:#fffdf7;font:inherit;font-size:15px;color:#4a3b36;cursor:pointer}
#obS .obHelp{font-size:12.5px;color:#8a7d70;margin-top:18px;text-align:center}#obS .obHelp button{border:0;background:none;font:inherit;color:#8a7d70;text-decoration:underline;cursor:pointer}
#obS .obMir{position:relative;width:130px;aspect-ratio:400/520;margin:10px auto 0}#obS .obMir .obFr{margin:0;position:absolute;inset:0;width:100%;height:100%;z-index:1}
#obS select{border:0;background:none;font:inherit;font-size:12.5px;color:#526e80;padding:0;-webkit-appearance:none;appearance:none;text-decoration:underline dotted}
#obS .obStamp{display:inline-block;border:2px solid #a0605a;color:#a0605a;padding:4px 10px;transform:rotate(-6deg);font-size:13px;font-weight:600;margin:4px}
.obsc{position:absolute;z-index:0;pointer-events:none;overflow:hidden;border-radius:50%}.obsc img{position:absolute;inset:0;width:100%;height:100%;display:block}`;
function style(){if($('obCss'))return;const s=document.createElement('style');s.id='obCss';s.textContent=css;document.head.appendChild(s)}

function dots(run){const d=dayN(run),w=!!week(run);let h='';for(let i=1;i<=14;i++)h+='<i class="'+[i<d?'on':'',i===d?'t':'',i>7?'w2':''].join(' ')+'"></i>';return '<div class="obD" aria-hidden="true">'+h+'</div>'}
function head(){const run=cur();const ph=phase(run),d=dayN(run);
  const lab=!run?'':ph==='obs'?(d<=7?T('관찰 {d}일째',{d}):T('관찰 7일 끝 · 돌아볼 차례')):ph==='exec'?(today()<week(run).start?T('내일부터 약속 지키기'):T('약속 지키기 {d}일째',{d:Math.min(7,Math.round((dOf(today())-dOf(week(run).start))/864e5)+1)})):T('마무리할 차례');
  return run?'<div class="obP">'+esc(lab)+' · '+T('{n}일 중',{n:14})+dots(run)+'</div>':''}

function logForm(){const q=S.q||(S.q={a:null,at:'',m:null,th:''});const jd=judged(q.th);
  return '<div class="obL">'+T('지금 한 것')+'</div><div class="obC">'+ACTS.map(([k,n])=>'<button type="button" data-a="'+k+'" class="'+(q.a===k?'on':'')+'">'+T(n)+'</button>').join('')+'<button type="button" data-a="etc" class="'+(q.a==='etc'?'on':'')+'">+ '+T('직접')+'</button></div>'
    +(q.a==='etc'?'<input class="obI" id="obAt" maxlength="20" placeholder="'+T('무엇을 했나요')+'" value="'+esc(q.at)+'">':'')
    +'<div class="obL">'+T('기분')+'</div>'+faces('m',q.m)
    +'<div class="obL">'+T('생각 한 줄')+' <small>· '+T('안 써도 돼요')+'</small></div><textarea class="obT" id="obTh" rows="2" maxlength="140">'+esc(q.th)+'</textarea>'
    +'<div id="obJ">'+(jd&&!q.keep?jhint(q.th):'')+'</div>'
    +'<button type="button" class="obGo" id="obSave"'+(q.a&&q.m!=null?'':' disabled')+'>'+T('적기')+'</button>'
    +(q.a&&q.m==null?'<p class="obNote" style="text-align:center;margin:6px 0 0">'+T('기분도 같이 골라 주세요')+'</p>':'')}
const jhint=th=>'<div class="obHint">'+T('판단이 섞였을 수 있어요.')+'<br>'+T('「{s}」로 적을까요?',{s:'<b>'+esc(reframe(th))+'</b>'})+'<div class="obR"><button type="button" class="p" data-j="y">'+T('이렇게 적기')+'</button><button type="button" data-j="n">'+T('그대로 두기')+'</button></div></div>';

function logRow(x){return '<div class="obRow"><span>'+fmtM(hm(x.ts))+' · '+esc(actN(x.a,x.at))+(x.th?'<small>'+esc(x.th)+'</small>':'')+'</span><span style="display:flex;align-items:center;gap:4px"><span class="f" aria-label="'+T(MOODS[x.m])+'">'+face(x.m)+'</span><button type="button" class="obX" data-del="'+x.id+'" aria-label="'+T('지우기')+'">✕</button></span></div>'}

function rHome(){const run=cur(),lr=last();let s=mirrorHTML();
  if(!run){s+='<p class="obNote" style="text-align:center">'+T('14일 동안 지금의 나를 판단 없이 짧게 적어요.')+'<br>'+T('처음 7일은 있는 그대로 관찰만, 다음 7일은 실제로 한 만큼만 약속해요.')+'</p>'
      +(lr&&lr.done?'<p style="text-align:center"><span class="obStamp">'+T('관찰 완주 {n}번',{n:D().runs.filter(x=>x.done).length})+'</span></p>':'')
      +'<button type="button" class="obGo" id="obStart">'+T('14일 시작하기')+'</button>';return s}
  const ph=phase(run),d=dayN(run),w=week(run);s=head()+s;
  if(ph==='obs'&&d>=8)s+='<button type="button" class="obGo" data-go="report">'+T('7일 돌아보기')+'</button>';
  if(ph==='endable'||ph==='ended')s+='<button type="button" class="obGo" data-go="end">'+T('마무리하기')+'</button>';
  if(w&&ph!=='ended'){const k=today(),done=(w.chk&&w.chk[k])||[];
    s+='<div class="obL">'+T('이번 주 약속')+' <small>· '+T('오늘 했으면 체크')+'</small></div>'+w.goals.map(g=>'<div class="obRow"><button type="button" class="obChk'+(done.includes(g.id)?' on':'')+'" data-chk="'+g.id+'" aria-pressed="'+done.includes(g.id)+'" aria-label="'+T('오늘 했음')+'">'+(done.includes(g.id)?'✓':'')+'</button><span style="flex:1">'+esc(g.t)+'<small>'+(g.days<7?T('일주일에 {n}일',{n:g.days}):T('매일'))+' · '+T('{n}일 했음',{n:Object.values(w.chk||{}).filter(a=>a.includes(g.id)).length})+'</small></span><button type="button" class="obTen" data-ten="'+g.id+'">'+T('10초만')+'</button></div>').join('')
      +(w.reward?'<p class="obNote">'+T('다 지키면 나에게: {r}',{r:esc(w.reward)})+'</p>':'')}
  s+=(w?'<div class="obL" style="margin-top:22px">'+T('관찰은 계속 적어도 돼요')+'</div>':'')+logForm();
  if(ph==='obs'&&d===7)s+='<button type="button" class="obGo ln" data-go="report">'+T('7일 돌아보기')+'</button>';
  const tl=run.logs.filter(x=>key(new Date(x.ts))===today()).slice().reverse();
  s+='<div class="obL" style="margin-top:22px">'+T('오늘 남긴 것')+' <small>· '+T('{n}번',{n:tl.length})+'</small></div>'+(tl.length?tl.map(logRow).join(''):'<p class="obNote">'+T('아직 없어요.')+'</p>');
  s+='<div class="obHelp"><button type="button" data-go="past">'+T('지난 날 보기')+'</button> · <button type="button" id="obQuit">'+T('그만두기')+'</button></div>';
  return s}

function rPast(){const run=cur()||last();if(!run)return '';const by={};run.logs.forEach(x=>{const k=key(new Date(x.ts));(by[k]=by[k]||[]).push(x)});
  const ks=Object.keys(by).sort().reverse();return ks.length?ks.map(k=>'<div class="obL">'+esc(k.slice(5).replace('-','/'))+' · '+T('{d}일째',{d:Math.round((dOf(k)-dOf(run.start))/864e5)+1})+'</div>'+by[k].slice().reverse().map(logRow).join('')).join(''):'<p class="obNote">'+T('아직 남긴 게 없어요.')+'</p>'}

function rReport(){const run=cur();if(!run)return rHome();const rp=report(run);
  let s='<div class="obL">'+T('실제로는')+'</div><div class="obStat"><div>'+T('평균 기상')+'<b>'+(rp.wake!=null?fmtM(rp.wake):'–')+'</b></div><div>'+T('평균 취침')+'<b>'+(rp.sleep!=null?fmtM(rp.sleep):'–')+'</b></div><div>'+T('하루 식사')+'<b>'+T('{n}끼',{n:Math.round(rp.eat*10)/10})+'</b></div></div>';
  const mx=Math.max(1,...rp.top.map(k=>rp.cnt[k]));const nm=k=>k.indexOf('etc:')===0?(k.slice(4)||T('기타')):actN(k);
  s+='<div class="obL">'+T('자주 남긴 것')+'</div>'+(rp.top.length?rp.top.map(k=>'<div class="obBar"><span>'+esc(nm(k))+'</span><i><i style="width:'+(rp.cnt[k]/mx*100).toFixed(0)+'%"></i></i><span>'+T('{n}번',{n:rp.cnt[k]})+'</span></div>').join(''):'<p class="obNote">'+T('7일 동안 남긴 게 없어요. 괜찮아요, 그것도 기록이에요.')+'</p>');
  if(rp.with_.length)s+='<div class="obL">'+T('같이 나온 기분')+'</div>'+rp.with_.map(x=>'<div class="obRow"><span>'+esc(nm(x.k))+'<small>'+T('주로 {p} · {m} 함께 {n}번',{p:T(x.p),m:'「'+jo(T(MOODS[x.m]),'」와','」과').replace(/^(.*?)(」[와과])$/,'$1$2'),n:x.n})+'</small></span><span class="f">'+face(x.m)+'</span></div>').join('');
  if(rp.jd)s+='<div class="obRow"><span>'+T('판단이 섞인 생각')+'<small>'+T('{n}번 · 그중 {c}번 바꿔 적음',{n:rp.jd,c:rp.jc})+'</small></span><span class="f">'+face(2)+'</span></div>';
  s+='<button type="button" class="obGo" data-go="plan">'+T('2주차 약속 정하기')+'</button>'+help();return s}
const help=()=>'<div class="obHelp"><button type="button" id="obHelpB">'+T('힘든 날이 길게 이어지면 이야기할 곳')+' ›</button>'+(S.help?'<p class="obNote">'+T('혼자 버티기 힘든 날이 길게 이어지면 가까운 사람이나 전문가와 이야기해 보세요.')+'<br>'+T('정신건강 위기상담 1577-0199 · 자살예방 상담 109 (24시간)')+'</p>':'')+'</div>';

function rPlan(){const run=cur();if(!run)return rHome();if(!S.pl){const g=suggest(report(run));S.pl={goals:g,reward:''}}const p=S.pl;
  return '<p class="obNote">'+T('지난 7일에 실제로 한 만큼으로 채워 뒀어요. 고쳐도 되지만, 늘리진 않는 게 좋아요.')+'</p>'
    +p.goals.map((g,i)=>'<div class="obRow"><span style="flex:1"><input class="obI" data-gt="'+i+'" maxlength="40" value="'+esc(g.t)+'"><small>'+esc(g.base||'')+' · <select data-gd="'+i+'" aria-label="'+T('일주일에 며칠')+'">'+[1,2,3,4,5,6,7].map(n=>'<option value="'+n+'"'+(n===g.days?' selected':'')+'>'+(n===7?T('매일'):T('일주일에 {n}일',{n}))+'</option>').join('')+'</select></small></span><button type="button" class="obX" data-gx="'+i+'" aria-label="'+T('빼기')+'">✕</button></div>').join('')
    +(p.goals.length<5?'<button type="button" class="obR" id="obGAdd" style="border:0;background:none;color:#8a7d70;font:inherit;font-size:15px;padding:12px 2px;cursor:pointer">+ '+T('약속 더하기')+' <small style="font-size:12px">'+T('3개 이하가 좋아요')+'</small></button>':'')
    +(p.goals.length?'':'<p class="obNote">'+T('약속이 없어도 돼요. 관찰만 이어 가도 좋아요.')+'</p>')
    +'<div class="obL">'+T('다 지키면 나에게 줄 것')+'</div><textarea class="obT" id="obRw" rows="1" maxlength="40" placeholder="'+T('좋아하는 빵 먹기')+'">'+esc(p.reward)+'</textarea>'
    +'<button type="button" class="obGo" id="obPlanGo">'+T('이렇게 시작하기')+'</button>'}

function rTen(){const run=cur(),w=week(run),g=w&&w.goals.find(x=>x.id===(ten&&ten.g));if(!g)return rHome();
  let s='<p style="text-align:center;font-size:16px;margin:18px 0 0">'+esc(g.t)+'</p>';
  if(ten.st==='pre')return s+'<div class="obL">'+T('지금 마음')+' <small>· '+T('안 골라도 돼요')+'</small></div>'+faces('m0',ten.m0)+'<button type="button" class="obGo" id="obTenGo">'+T('10초 시작')+'</button><p class="obNote" style="text-align:center">'+T('10초가 되면 진짜로 멈춰요. 더 안 해도 돼요.')+'</p>';
  const left=ten.st==='run'?Math.max(0,10-ten.sec):0;const pc=Math.min(1,ten.sec/10)*100;
  s+='<div class="obRing" style="background:conic-gradient(#526e80 0 '+pc+'%,#ece5d9 '+pc+'% 100%)"><div><b id="obSec">'+(ten.st==='run'?Math.ceil(left):Math.round(ten.sec))+'</b><small>'+(ten.st==='run'?T('초'):T('초 버팀'))+'</small></div></div>';
  if(ten.st==='run')return s+'<button type="button" class="obStop" id="obTenStop">'+T('그만하기')+'</button><p class="obNote" style="text-align:center">'+T('10초가 되면 진짜로 멈춰요.')+'</p>';
  return s+'<div class="obL">'+T('해보고 나서')+'</div>'+faces('m1',ten.m1)+'<textarea class="obT" id="obTenN" rows="1" maxlength="80" placeholder="'+T('마음 한 줄')+'">'+esc(ten.note||'')+'</textarea><button type="button" class="obGo" id="obTenSave">'+T('남기기')+'</button>'}

function rEnd(){const run=cur(),w=week(run);if(!w)return rHome();if(!S.en){S.en={inc:{}}}
  const cntOf=g=>Object.values(w.chk||{}).filter(a=>a.includes(g.id)).length;const all=w.goals.length&&w.goals.every(g=>cntOf(g)>=g.days);
  let s='<p class="obNote">'+T('이번 주에 실제로 한 만큼이에요. 못 지킨 건 그만큼으로 다음 약속을 맞춰 둘게요.')+'</p>';
  s+=w.goals.map(g=>{const n=cntOf(g),ok=n>=g.days;return '<div class="obRow"><span style="flex:1">'+esc(g.t)+'<small>'+(ok?T('지켰어요 · {n}일',{n}):T('실제로 {n}일 했어요 → 다음엔 일주일에 {m}일',{n,m:n||0}))+'</small>'
    +(ok?'<span class="obR" style="margin-top:6px"><button type="button" data-inc="'+g.id+'" data-v="0" class="'+(!S.en.inc[g.id]?'p':'')+'">'+T('아직은 그대로')+'</button><button type="button" data-inc="'+g.id+'" data-v="1" class="'+(S.en.inc[g.id]?'p':'')+'">'+T('늘리고 싶어서 못 참겠어요')+'</button></span>':'')+'</span></div>'}).join('');
  if(all&&w.reward)s+='<div class="obRow"><button type="button" class="obChk'+(S.en.rw?' on':'')+'" id="obRwOk" aria-pressed="'+!!S.en.rw+'">'+(S.en.rw?'✓':'')+'</button><span style="flex:1">'+T('노력한 나에게 「{r}」 주기',{r:esc(w.reward)})+'</span></div>';
  s+='<button type="button" class="obGo" id="obMore">'+T('약속으로 7일 더')+'</button><button type="button" class="obGo ln" id="obFin">'+T('여기서 마치기')+'</button>';return s}

const TITLE={home:'나의 관찰일기',report:'7일 돌아보기',plan:'2주차 약속',ten:'10초만',end:'마무리',past:'지난 날 보기'};
function render(){const o=$('obS');if(!o)return;const v=S.v;const body=({home:rHome,report:rReport,plan:rPlan,ten:rTen,end:rEnd,past:rPast}[v]||rHome)();
  o.querySelector('.obH').innerHTML='<button type="button" id="obBack">‹ '+(v==='home'?T('방'):T('관찰일기'))+'</button><span><b>'+T(TITLE[v]||TITLE.home)+'</b>'+(v==='home'?'<small>'+T('쓰면 바로 저장돼요')+'</small>':'')+'</span><span></span>';
  const B=o.querySelector('.obIn');B.innerHTML=body;bind();refreshRoom()}
function go(v){if(ten&&ten.t){clearInterval(ten.t);ten.t=0}S.v=v;render();const b=$('obS')&&$('obS').querySelector('.obB');if(b)b.scrollTop=0}

function bind(){const o=$('obS');$('obBack').onclick=()=>{if(S.v==='home')close();else{if(S.v==='ten')ten=null;go('home')}};
  o.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
  if($('obStart'))$('obStart').onclick=()=>{D().runs.push({id:uid(),start:today(),logs:[],weeks:[],tens:[]});save();toast(T('관찰 1일째예요. 있는 그대로만 적어요.'));go('home')};
  if($('obQuit'))$('obQuit').onclick=e=>arm(e.currentTarget,()=>{const r=cur();if(r){r.done=1;r.quit=1;save()}go('home')},T('정말 그만둘까요? 한 번 더'));
  /* 바로 적기 */
  const q=S.q;
  o.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{S.q.a=b.dataset.a;render();if(S.q.a==='etc'&&$('obAt'))$('obAt').focus()});
  o.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{S.q.m=+b.dataset.m;render()});
  if($('obAt'))$('obAt').oninput=e=>{S.q.at=e.target.value};
  if($('obTh')){const th=$('obTh');th.oninput=()=>{S.q.th=th.value;S.q.keep=false;const j=$('obJ');j.innerHTML=judged(S.q.th)?jhint(S.q.th):'';bindJ()};bindJ()}
  if($('obSave'))$('obSave').onclick=()=>{const run=cur();if(!run||!S.q.a||S.q.m==null)return;const x={id:uid(),ts:Date.now(),a:S.q.a,m:S.q.m};if(S.q.a==='etc'){x.at=(S.q.at||'').trim().slice(0,20);if(!x.at)x.at=T('기타')}
    const th=(S.q.th||'').trim();if(th){x.th=th;if(S.q.j)x.jc=1,x.j=1;else if(judged(th))x.j=1}run.logs.push(x);save();S.q=null;toast(T('적었어요.'));render()};
  o.querySelectorAll('[data-del]').forEach(b=>b.onclick=e=>arm(e.currentTarget,()=>{const run=cur()||last();if(run){run.logs=run.logs.filter(x=>x.id!==b.dataset.del);save()}render()},T('지우기')));
  /* 약속 · 10초 */
  o.querySelectorAll('[data-chk]').forEach(b=>b.onclick=()=>{const w=week(cur());if(!w)return;w.chk=w.chk||{};const k=today(),a=w.chk[k]=w.chk[k]||[],i=a.indexOf(b.dataset.chk);if(i<0)a.push(b.dataset.chk);else a.splice(i,1);if(!a.length)delete w.chk[k];save();render()});
  o.querySelectorAll('[data-ten]').forEach(b=>b.onclick=()=>{ten={g:b.dataset.ten,st:'pre',sec:0,m0:null,m1:null};go('ten')});
  o.querySelectorAll('[data-m0]').forEach(b=>b.onclick=()=>{ten.m0=ten.m0===+b.dataset.m0?null:+b.dataset.m0;render()});
  o.querySelectorAll('[data-m1]').forEach(b=>b.onclick=()=>{ten.m1=+b.dataset.m1;const n=$('obTenN');if(n)ten.note=n.value;render()});
  if($('obTenGo'))$('obTenGo').onclick=()=>{ten.st='run';ten.t0=performance.now();ten.sec=0;render();ten.t=setInterval(()=>{ten.sec=(performance.now()-ten.t0)/1000;if(ten.sec>=10){ten.sec=10;stopTen()}else{const e=$('obSec');if(e)e.textContent=Math.ceil(10-ten.sec);const r=$('obS').querySelector('.obRing');if(r){const pc=ten.sec*10;r.style.background='conic-gradient(#526e80 0 '+pc+'%,#ece5d9 '+pc+'% 100%)'}}},100)};
  if($('obTenStop'))$('obTenStop').onclick=()=>{ten.sec=(performance.now()-ten.t0)/1000;stopTen()};
  if($('obTenN'))$('obTenN').oninput=e=>{ten.note=e.target.value};
  if($('obTenSave'))$('obTenSave').onclick=()=>{const run=cur();if(!run)return;run.tens=run.tens||[];const x={id:uid(),ts:Date.now(),g:ten.g,sec:Math.round(ten.sec*10)/10};if(ten.m0!=null)x.m0=ten.m0;if(ten.m1!=null)x.m1=ten.m1;const n=(ten.note||'').trim();if(n)x.note=n.slice(0,80);run.tens.push(x);save();ten=null;toast(T('남겼어요.'));go('home')};
  /* 계획 */
  o.querySelectorAll('[data-gt]').forEach(i=>i.oninput=()=>{S.pl.goals[+i.dataset.gt].t=i.value});
  o.querySelectorAll('[data-gd]').forEach(i=>i.onchange=()=>{S.pl.goals[+i.dataset.gd].days=+i.value});
  o.querySelectorAll('[data-gx]').forEach(b=>b.onclick=()=>{S.pl.goals.splice(+b.dataset.gx,1);render()});
  if($('obGAdd'))$('obGAdd').onclick=()=>{S.pl.goals.push({id:uid(),t:'',days:7,base:T('새 약속')});render();const L=o.querySelectorAll('[data-gt]');if(L.length)L[L.length-1].focus()};
  if($('obRw'))$('obRw').oninput=e=>{S.pl.reward=e.target.value};
  if($('obPlanGo'))$('obPlanGo').onclick=()=>{const run=cur();if(!run)return;const g=S.pl.goals.map(x=>({id:x.id,t:(x.t||'').trim(),days:x.days||7})).filter(x=>x.t);
    run.weeks=run.weeks||[];run.weeks.push({start:run.weeks.length?today():(addD(run.start,7)>today()?addD(run.start,7):today()),goals:g,reward:(S.pl.reward||'').trim(),chk:{}});S.pl=null;save();toast(T('약속을 정했어요.'));go('home')};
  /* 마무리 */
  o.querySelectorAll('[data-inc]').forEach(b=>b.onclick=()=>{S.en.inc[b.dataset.inc]=b.dataset.v==='1';render()});
  if($('obRwOk'))$('obRwOk').onclick=()=>{S.en.rw=!S.en.rw;render()};
  if($('obMore'))$('obMore').onclick=()=>{const run=cur(),w=week(run);if(!w)return;closeWeek(w);const next=w.goals.map(g=>{const n=cnt(w,g);const ok=n>=g.days;return {id:uid(),t:g.t,days:ok?Math.min(7,g.days+(S.en.inc[g.id]?1:0)):Math.max(1,n),base:T('지난주 {n}일',{n}),zero:!ok&&!n}});
    S.pl={goals:next.map(g=>g.zero?Object.assign(g,{t:T('{t} (하고 싶었던 마음만 적기)',{t:g.t})}):g),reward:w.reward||''};S.en=null;save();go('plan')};
  if($('obFin'))$('obFin').onclick=()=>{const run=cur(),w=week(run);if(w)closeWeek(w);run.done=1;run.end=today();S.en=null;save();toast(T('14일을 마쳤어요.'));go('home')};
  if($('obHelpB'))$('obHelpB').onclick=()=>{S.help=!S.help;render()}}
const cnt=(w,g)=>Object.values(w.chk||{}).filter(a=>a.includes(g.id)).length;
function closeWeek(w){w.end={at:today(),res:Object.fromEntries(w.goals.map(g=>[g.id,cnt(w,g)])),inc:Object.keys((S.en&&S.en.inc)||{}).filter(k=>S.en.inc[k]),rw:!!(S.en&&S.en.rw)}}
function bindJ(){const o=$('obS');o.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{if(b.dataset.j==='y'){S.q.th=reframe(S.q.th);S.q.j=1}else S.q.keep=true;render()})}
function stopTen(){if(ten.t){clearInterval(ten.t);ten.t=0}ten.st='after';render()}
function arm(b,fn,lab){if(b.classList.contains('arm')){fn();return}b.classList.add('arm');const t0=b.innerHTML;b.textContent=lab||T('한 번 더');setTimeout(()=>{if(b.isConnected){b.classList.remove('arm');b.innerHTML=t0}},2600)}

function open(){style();close();S={v:'home'};const o=document.createElement('div');o.id='obS';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',T('나의 관찰일기'));
  o.innerHTML='<div class="obH"></div><div class="obB"><div class="obIn"></div></div>';document.body.appendChild(o);document.documentElement.classList.add('ctw-sub-open');/* 「원래 크기」 단추 숨기기 */render();
  try{history.pushState({ob:1},'')}catch(e){}}
function close(){if(ten&&ten.t){clearInterval(ten.t)}ten=null;const o=$('obS');unsub();if(o){o.remove();try{if(history.state&&history.state.ob)history.back()}catch(e){}}refreshRoom()}
const unsub=()=>{const sb=$('sub');document.documentElement.classList.toggle('ctw-sub-open',!!sb&&!sb.hidden)};
window.addEventListener('popstate',()=>{if($('obS')){unsub();if(ten&&ten.t)clearInterval(ten.t);ten=null;$('obS').remove();refreshRoom()}});

/* ---------- 방 거울: 유리 뒤에 하늘 + 꽃 ---------- */
const scSrc=()=>['mirror/scene/sky-'+skyNow()+'.png','mirror/scene/bloom-'+stage(cur())+'.png'];
function mirrorHTML(){const [a,b]=scSrc();return '<div class="obMir" aria-hidden="true"><div class="obsc" style="left:20%;top:10.58%;width:60%;height:61.54%"><img alt="" src="'+a+'"><img alt="" src="'+b+'"></div><img class="obFr" alt="" src="'+mirrorThumb()+'"></div>'}
function mirrorThumb(){const f=mf(),src=f&&f.el&&f.el.querySelector(':scope > img')?f.el.querySelector(':scope > img').getAttribute('src'):'';return src||'room4/obsmirror.png'}
const mf=()=>{const A=window.CTWRoom;return A&&A.L?A.L.find(q=>q.k==='obsmirror'):null};
function refreshRoom(){const A=window.CTWRoom,f=mf();if(!f||!f.el||(A.hid&&A.hid(f))){return}const im=f.el.querySelector(':scope > img');if(!im)return;
  let sc=f.el.querySelector('.obsc');const [a,b]=scSrc();
  if(!sc){sc=document.createElement('div');sc.className='obsc';sc.innerHTML='<img alt=""><img alt="">';f.el.insertBefore(sc,im);im.style.position=getComputedStyle(im).position==='static'?'relative':im.style.position;im.style.zIndex='1'}
  const I=sc.querySelectorAll('img');if(I[0].getAttribute('src')!==a)I[0].src=a;if(I[1].getAttribute('src')!==b)I[1].src=b;
  /* 그림이 상자 안 어디에 그려졌는지(contain·object-position) 계산해서 유리 자리에 맞춰요 */
  const W=f.el.clientWidth,H=f.el.clientHeight;if(!W||!H)return;const cs=getComputedStyle(im),fit=cs.objectFit,pos=(cs.objectPosition||'50% 50%').split(' ');
  const s=fit==='fill'?null:Math.min(W/400,H/520),sx=s==null?W/400:s,sy=s==null?H/520:s,pct=(v,free)=>/%$/.test(v)?parseFloat(v)/100*free:parseFloat(v)||0;
  const ox=s==null?0:pct(pos[0]||'50%',W-400*s)+(im.offsetLeft||0),oy=s==null?0:pct(pos[1]||'50%',H-520*s)+(im.offsetTop||0);
  sc.style.left=(ox+80*sx)+'px';sc.style.top=(oy+55*sy)+'px';sc.style.width=(240*sx)+'px';sc.style.height=(320*sy)+'px'}
function boot(){const h=$('obs');if(!h||!window.CTWRoom||!CTWRoom.ready){setTimeout(boot,400);return}style();
  if(!h._ob){h._ob=1;h.addEventListener('click',e=>{e.stopPropagation();const A=window.CTWRoom;if(A&&A.edit)return;open()})}
  refreshRoom();setTimeout(boot,1500)}
window.addEventListener('resize',()=>setTimeout(refreshRoom,60));
boot();
window.CTWObs={open,close,report:()=>{const r=cur();return r?report(r):null},suggest,judged,reframe,stage:()=>stage(cur()),phase:()=>phase(cur()),day:()=>dayN(cur()),refresh:refreshRoom,
  status:()=>{const r=cur();if(!r)return '';const ph=phase(r);return ph==='obs'?T('관찰 {d}일째',{d:Math.min(dayN(r),7)}):ph==='exec'?T('약속 지키는 중'):T('마무리할 차례')}};
})();
