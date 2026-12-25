// UI: collects a plan before each round, then plays the round back live.
{
const M=globalThis.MMA;
M.motionTiming=(e,next)=>{
 const strike=['hit','miss','def','big','parry'].includes(e.kind),grapple=['grapple','sub'].includes(M.moves[e.action]?.kind),position=e.origin&&e.view&&(e.origin.pos!==e.view.pos||e.origin.top!==e.view.top);
 if(e.view?.sub||grapple||position||e.kind==='move')return {wait:e.view?.sub?1000:760,clip:760,blend:0};
 if(!strike)return {wait:95,clip:320,blend:0};
 const linked=e.flow||next?.flow||next?.parry||e.parry||e.kind==='def';
 return {wait:e.kind==='big'?690:linked?365:490,clip:e.kind==='big'?900:linked?690:820,blend:130};
};
// ROUND CLOCK. A five-minute round plays in ROUND_REAL milliseconds of action. The player's decisions and pauses are not counted.
// Each exchange gets the real time its game seconds are worth, plus or minus whatever the round is ahead or behind.
M.ROUND_REAL=60000;
M.pace=(clock,spent,waits)=>{
 const budget=(300-clock)/300*M.ROUND_REAL-spent,sum=waits.reduce((a,b)=>a+b,0);
 if(!sum)return {speed:1,rest:Math.max(0,budget)};
 const speed=Math.max(.72*Math.min(1,M.ROUND_REAL/60000),Math.min(1.3,budget/sum));       // never rushed past reading, never slow motion
 return {speed,rest:Math.max(0,budget-sum*speed)};
};
// The full billing: Nico “Half Step” Soto
M.billed=f=>{const n=String(f.name).trim().split(/\s+/);if(!f.nick)return n.join(' ');return n.length>1?`${n[0]} “${f.nick}” ${n.slice(1).join(' ')}`:`${n[0]} “${f.nick}”`};
const $=i=>document.getElementById(i),last=f=>f.name.split(' ').pop();
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const cash=n=>(n<0?'-':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US');
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const KEY='tott.v1';let save={me:'vance',rec:{}};
try{save={...save,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
M.career.normalize(save);
const open=id=>M.career.isOpen(save,id);
if(!M.roster.some(f=>f.id===save.me)||!open(save.me))save.me='p-soto';
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}};
let G={screen:'menu',opp:'p-kove',rounds:3,s:null,log:[],plan:{area:'feet',tempo:'normal'},clock:10},busy=false,skip=null,paused=false,rush=false,ask=null,answer=null,tick=0,acts=[],view=null;
// NET, set by online.js in a fight against a friend: {side, send, both, next, plans, waiting}. My corner is 1 when I joined his room
let net=null;const me=()=>net?net.side:0,foe=()=>1-me();
const by=id=>M.roster.find(f=>f.id===id);
const newOpp=()=>{const o=M.roster.filter(f=>f.id!==save.me&&open(f.id));const i=o.findIndex(f=>f.id===G.opp);G.opp=o[(i+1)%o.length].id};

function show(n){G.screen=n;$('menu').hidden=n!=='menu';$('fight').hidden=n!=='fight';$('over').hidden=n!=='over';$('career').hidden=n!=='career';({menu,fight,over,career:()=>M.careerUI.draw()})[n]()}

// Broadcast panels use the same per-round counters as the fight engine.
const tvTitle=(title,badge='BONMMA')=>`<header class="tvTitle"><strong>${title}</strong><small>${badge}</small></header>`
const tvFace=f=>{M.looks?.meet?.(f);return M.looks?`<img alt="" src="${M.looks.portrait(f.id)}">`:''}
function corners(pair,stats){
 return `<div class="corners">${pair.map((f,i)=>`<div>${tvFace(f)}<div><strong>${esc(M.billed(f))}</strong><small>${stats[i]}</small></div></div>`).join('')}<b>VS</b></div>`
}
function gauge(value,label,blue=false){
 return `<div class="dial ${blue?'blue':''}" style="--pct:${value??0}%"><strong>${value==null?'—':value+'%'}</strong><small>${label}</small></div>`
}
function meter(n,blue=false){
 return `<div class="meter ${blue?'blue':''}"><div style="width:${Math.min(100,Math.max(0,n))}%"></div></div>`
}
function duel(name,x,y,max=100,fmt=String){
 return `<div class="duel"><strong class="${x>y?'ahead':''}">${fmt(x)}</strong>${meter(x*100/max)}<label>${name}</label>${meter(y*100/max,true)}<strong class="${y>x?'ahead':''}">${fmt(y)}</strong></div>`
}
const skills=[['Striking','psp','ppw','ksp','kpw','def'],['Takedowns','tsp','tpw','tdd'],['Ground','gof','gdf','sub'],['Conditioning','chin','car']]
function tale(a,b){
 return tvTitle('Tale of the tape')+corners([a,b],[a,b].map(f=>esc(f.tag||f.style||'')))+
 `<div class="totals"><strong>${M.overall(a)}</strong><label>Overall</label><strong>${M.overall(b)}</strong></div>`+
 skills.map(([category,...keys])=>`<div class="band">${category}</div>`+keys.map(k=>duel(M.STAT_NAMES[k],a[k],b[k])).join('')).join('')
}
M.tvRatings=(f,rows)=>{
 const nums=Object.fromEntries(rows)
 return `<section class="tv">${tvTitle('Fighter ratings','CAREER')}<div class="identity">${tvFace(f)}<div><strong>${esc(M.billed(f))}</strong><small>${esc(f.style)}</small></div><b>${M.overall(f)}</b></div>${skills.map(([cat,...keys],i)=>{
 const names=keys.map(k=>M.STAT_NAMES[k])
 if(cat==='Conditioning')names.push('Fight IQ','Stamina')
 return `<div class="band">${cat}</div><div class="skills">${names.map(n=>`<div><strong>${Math.floor(nums[n])}</strong>${n}${meter(nums[n],true)}</div>`).join('')}</div>`
 }).join('')}</section>`
}
function boutStats(s,index){
 const sums=s.f.map(f=>f.rs.reduce((a,r,i)=>{
  if(index<0||index===i)for(const k in r)a[k]=k==='combo'?Math.max(a[k]||0,r[k]):(a[k]||0)+r[k]
  return a
 },{}))
 const acc=sums.map(r=>r.thrown?Math.round(100*r.landed/r.thrown):null)
 // Older career saves do not have position or attempt splits for past rounds.
 const complete=s.f.every(f=>f.rs.every((r,i)=>index>=0&&index!==i||r.rangeHits!=null))
 const splits=complete?[['At range','rangeHits'],['In clinch','clinchHits'],['On ground','matHits']]:[]
 const rows=[['Strikes landed','landed'],...splits,['Knockdowns','kd'],['Punches parried','parries'],['Longest combo','combo'],['Body punches','body'],['Kicks landed','kicks'],...(complete?[['TD attempts','tdAttempts']]:[]),['Takedowns','td'],['Sub attempts','subs'],['Control time','ctrl']]
 return `<div class="accuracy">${gauge(acc[0],sums[0].landed+' of '+sums[0].thrown)}<label>Strike<br>accuracy</label>${gauge(acc[1],sums[1].landed+' of '+sums[1].thrown,true)}</div>`+
 rows.map(([n,k])=>{
  const [a,b]=sums.map(r=>r[k]||0)
  return duel(n,a,b,Math.max(1,a+b),k==='ctrl'?mmss:String)
 }).join('')
}
function resultPanel(s){
 const r=s.result,w=r.winner
 return `<section class="tv">${tvTitle('Fight stats',w==null?'DRAW':w===me()?'VICTORY':'DEFEAT')}
 ${corners(s.f,s.f.map((f,i)=>w==null?'Draw':w===i?'Winner':'Loss'))}
 <div class="verdict">${w==null?esc(r.method):esc(last(s.f[w]))+' by '+esc(r.method)+(r.totals||!r.detail?'':' · '+esc(r.detail))}<small>${r.totals?'After '+s.rounds+' rounds':'Round '+r.round+' &nbsp; / &nbsp; '+mmss(r.time)}</small></div>
 <div class="roundTabs" role="group" aria-label="Fight statistics by round">${['All',...s.f[0].rs.map((_,i)=>'R'+(i+1))].map((n,i)=>`<button data-period="${i-1}" aria-pressed="${!i}">${n}</button>`).join('')}</div>
 <div id="tvNumbers" aria-live="polite">${boutStats(s,-1)}</div></section>`
}
function scorecards(s){
 if(!s.cards[0].length)return `<section class="ringside"><div class="cardHead"><b>Referee’s report</b><small>FINAL</small></div>
 <article class="slip finishSlip side${s.result.winner}"><header><span class="serial">R1</span><div><small>Official time</small><strong>${mmss(s.result.time)}</strong></div><div class="inkStamp">${esc(s.result.method)}</div></header>
 <p>Fight stopped before the first scorecards were due.</p></article></section>`
 const final=!!s.result.totals, names=s.f.map(f=>esc(last(f)))
 const slips=s.cards.map((card,i)=>{
  const [red,blue]=final?s.result.totals[i]:card.reduce(([x,y],[a,b])=>[x+a,y+b],[0,0])
  const pick=red===blue?2:red>blue?0:1
  const stamp=pick===2?'Even':names[pick]
  return `<article class="slip side${pick}">
   <header><span class="serial">0${i+1}</span><div><small>Ringside judge</small><strong>${esc(M.judges[i])}</strong></div>
   <div class="inkStamp">${final||pick===2?'':'LEADS · '}${stamp}</div></header>
   <div class="marks">${card.map(([a,b],j)=>`<div class="punch"><small>RD ${j+1}</small><div><b class="${a>b?'ringRed':''}">${a}</b><i>–</i><b class="${b>a?'ringBlue':''}">${b}</b></div></div>`).join('')}</div>
   <footer><small>${final?'Total':'Subtotal'}</small><strong><b>${red}</b><i>–</i><b>${blue}</b></strong></footer>
  </article>`
 }).join('')
 return `<section class="ringside"><div class="cardHead"><b>Judges’ cards</b><small>${final?'Final':'Through R'+s.cards[0].length}</small></div>
 <div class="cardKey"><strong>${names[0]}</strong><strong>${names[1]}</strong></div>${slips}</section>`
}


function menu(){
  if(!open(save.me))save.me='p-soto';
  if(G.opp===save.me||!open(G.opp))newOpp();
  const a=by(save.me),b=by(G.opp);
  const slot=G.slot==='opp'?'opp':'me',page=G.setup||'roster';
  const face=f=>M.looks?`<img alt="" src="${M.looks.portrait(f.id)}">`:'';
  $('matchBanner').innerHTML=[a,b].map((f,i)=>`<button id="${i?'pickopp':'pickme'}" class="${i?'blue':'red'}" aria-pressed="${slot===(i?'opp':'me')}">${face(f)}<span><small>${i?'BLUE CORNER':'RED CORNER'}</small><strong>${esc(M.billed(f))}</strong></span><b>${M.overall(f)}</b></button>`).join('');
  $('picks').innerHTML=M.roster.map(f=>`<button id="p-${f.id}" ${open(f.id)?'data-id="'+f.id+'"':'disabled'} class="${!open(f.id)?'shut':f.id===save.me?'me':f.id===G.opp?'opp':''}" aria-pressed="${f.id===(slot==='me'?save.me:G.opp)}" aria-label="${open(f.id)?esc(f.name):'Locked: '+esc(f.name)}">${face(f)}<span>${esc(last(f))}</span>${open(f.id)?'':'<i>LOCK</i>'}</button>`).join('')+`<small id="locked">${M.roster.filter(f=>open(f.id)).length}/${M.roster.length} UNLOCKED${M.roster.every(f=>open(f.id))?'':'. BEAT THE REST IN CAREER'}</small>`;
  const read=f=>M.TENDS.map(k=>[k,M.tend(f,k)-50]).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1])).slice(0,2).map(([k,v])=>M.habits[k][v>0?0:1]).join('. ')+'.';
  const subs=Object.keys(M.subNeed),knows=f=>subs.filter(k=>M.knows(f,k)).length+' / '+subs.length;
  const load=f=>M.types.punch.learned.concat(M.types.kick.learned).filter(k=>M.knows(f,k)).map(k=>M.moves[k].name).join(', ')||'Basics only';
  $('tape').innerHTML=page==='bio'?[a,b].map((f,i)=>{const c=M.looks?.cast[f.id];return `<article class="profile ${i?'blue':'red'}"><h3>${esc(M.billed(f))}</h3><small>${esc(c?.home||f.home||'')}</small><p>${esc(c?.bio||f.bio||'')}</p><p>${esc(read(f))}</p><small>SUBMISSIONS ${knows(f)}</small><p>${esc(f.sigName||'No signature')} · ${esc(load(f))}</p></article>`}).join(''):Object.entries(M.STAT_NAMES).map(([k,n])=>`<div class="rating"><b>${a[k]}</b><i class="red"><u style="width:${a[k]}%"></u></i><span>${esc(n)}</span><i class="blue"><u style="width:${b[k]}%"></u></i><b>${b[k]}</b></div>`).join('');
  $('picks').hidden=page!=='roster';$('matchPanel').hidden=!['match','bio'].includes(page);$('rulesPanel').hidden=page!=='rules';
  for(const id of ['setupTabs','matchPanel'])for(const btn of ($ (id).querySelectorAll?.('[data-setup]')||[]))btn.setAttribute('aria-pressed',btn.dataset.setup===page||(id==='setupTabs'&&page==='bio'&&btn.dataset.setup==='match'));
  $('ruleSummary').textContent=G.rounds+' RDS / '+(G.clock?G.clock+'s TIMER':'NO TIMER');
  $('r3').setAttribute('aria-pressed',G.rounds===3);$('r5').setAttribute('aria-pressed',G.rounds===5);
  for(const x of $('rulesPanel').querySelectorAll?.('[data-intro]')||[])x.setAttribute('aria-pressed',x.dataset.intro===(save.intro||'sound'));
  $('k10').setAttribute('aria-pressed',!!G.clock);$('k0').setAttribute('aria-pressed',!G.clock);
  const r=save.rec[a.id];$('record').textContent=r?`${last(a)}'s record: ${r[0]} wins, ${r[1]} losses, ${r[2]} draws`:`${last(a)} has not fought yet`;
  M.careerUI?.label();
  M.draw($('tcv'),[a,b],{pos:'range',top:null},[],tick);
}

const names={range:'On the feet',clinch:'In the clinch',guard:'guard',side:'side control',mount:'full mount',back:'back control'};
function hud(){
  const s=G.s,v={...(view||s)};if(shown!=null)v.clock=Math.ceil(shown);
  for(const i of [0,1]){const f=v.f[i];$('v'+i).innerHTML=`<b>${last(s.f[i])}${f.stun?' (hurt)':''}</b>`+[['head','Head'],['body','Body'],['legs','Legs'],['stam','Gas']]
    .map(([k,n])=>`<p class="${k==='stam'?'st':f[k]<35?'low':''}">${n}<i><u style="width:${f[k]}%"></u></i></p>`).join('')}
  $('clock').innerHTML=`${mmss(v.clock)}<small>Rd ${v.round||1} of ${s.rounds}</small>`;
  $('posn').textContent=v.shot!=null?`${last(s.f[v.shot])} has the ${v.pos==='clinch'?'hips':'legs'}`:v.top==null?names[v.pos]:`${last(s.f[v.top])} on top, ${names[v.pos]}`;
  $('grip').hidden=!v.sub;if(v.sub)$('grip').querySelector('u').style.width=v.sub.grip+'%';
  M.draw($('cv'),s.f,v,acts,tick);
}
const line=e=>`<p class="w${e.who} ${e.kind}">${e.t?`<time>${esc(e.t)}</time>`:''}${esc(e.text.replace(/([.!?] )([a-z])/g,(m,x,y)=>x+y.toUpperCase()))}</p>`;
// The log is the play-by-play: every strike, defense, takedown and position change, as Alex asked
function logAll(){$('log').innerHTML=G.log.map(line).join('');$('log').scrollTop=1e6}
function add(e){                                   // keeps your place if you scrolled up to reread
  const l=$('log'),end=l.scrollHeight-l.scrollTop-l.clientHeight<60;
  G.log.push(e);l.insertAdjacentHTML('beforeend',line(e));if(end)l.scrollTop=1e6}

// Josh King paid for this one
const fixed=()=>G.mode==='career'&&save.career?.bout?.fix&&G.s.fall==null?'<button id="dive">Take the dive</button>':'';
const timer=()=>net?10:G.clock;                    // against a friend there is always a clock
const leave=()=>`<button id="netleave" class="quiet">${net.sure?'Tap again to leave the fight':'Leave fight'}</button>`;
const waiting=t=>`<p class="net-wait" role="status">${t}</p>`;
function buttons(){
  const s=G.s,el=$('acts'),P=G.plan;el.className=s.phase==='fight'?'live':'';
  if(s.phase==='over'){el.innerHTML='<button class="go" id="res" data-res="1">Official result</button>';return}
  if(s.phase==='fight'){
    if(ask){
      el.innerHTML=`<h2>${esc(ask.title)}</h2>${ask.mat?`<p class="mat-cue">${esc(ask.cue||"Watch their movement")}${ask.opening?" · You have momentum!":""}</p>${ask.hold!=null?`<div class="mat-state ${ask.top?'mine':'theirs'}"><span>${ask.top?'Your':'Their'} control</span><i><u style="width:${ask.hold}%"></u></i><b>${ask.hold}</b><em>Weight ${ask.lean>.25?'forward ▶':ask.lean<-.25?'◀ back':'centered'}</em></div>`:''}`:""}${tip?says('“'+ask.options.find(o=>o.id===tip).name+'!”'):''}${timer()?`<div id="tm"><u style="animation:drain ${timer()}s linear forwards"></u></div>`:''}`+
        `<div class="choices ${ask.mat?'mat':''} ${ask.options.length>8?'many':''}">${ask.options.map(o=>`<button class="opt4" id="o-${o.id}" data-call="${o.id}">${o.name}<small>${ask.mat?`${o.hint||o.kind} · ${o.net>0?"+":""}${o.net} gas`:o.note}</small></button>`).join('')}</div>${ask.mat?'<button id="instinct">Go on instinct</button>':""}${fixed()}`;return}
    const a=s.f[me()],b=s.f[foe()],where=p=>M.areas[p.area].name.toLowerCase(),sw=a.switches;
    el.innerHTML=`${net?.waiting?waiting(esc(last(b))+' is deciding'):''}<p class="${s.edge===me()?'edge':''}">You ${where(a.plan)}, ${last(b)} ${where(b.plan)}: ${s.edge===me()?'you have the edge':s.edge===foe()?'they have the edge':'even'}</p>
     <div class="three">${Object.entries(M.areas).map(([k,x])=>`<button class="area" id="a-${k}" data-area="${k}" aria-pressed="${a.plan.area===k}" ${!sw&&a.plan.area!==k?'disabled':''}>${x.name}</button>`).join('')}</div>
     <p class="pace-line">${sw} switch${sw===1?"":"es"} left · Pace locked: ${M.tempos[a.plan.tempo].name}</p>
     ${net?leave():`<div class="row"><button id="pause">${paused?'Resume':'Pause'}</button><button id="horn">Skip to horn</button></div>${fixed()}`}`;return}
  if(net?.plans[me()]){el.innerHTML=waiting('Plan locked in. Waiting for '+esc(last(s.f[foe()])))+leave();return}
  const read=M.lean(s,1),fit=a=>{const v=M.fit(s,me(),a);return v>5?'Your edge':v<-5?'Their edge':'Even'};
  const pt=planAdvice();
  el.innerHTML=cornerWork(s)+`<p class="opt">Where do you want round ${s.round+1}?</p>${pt?says(`“${{feet:'Keep it standing',clinch:'Tie him up',ground:'Take him down'}[pt.area]}, ${{safe:'and save your gas',normal:'nice and steady',push:'and go get him'}[pt.tempo]}.”`):''}
   <div class="three">${Object.entries(M.areas).map(([k,a])=>`<button class="area" id="a-${k}" data-area="${k}" aria-pressed="${P.area===k}">${a.name}<small>beats ${a.beats}</small><small>${fit(k)}</small></button>`).join('')}</div>
   ${net?'':`<div id="read">${Object.keys(M.areas).map(k=>`<div>${last(s.f[1])} ${Math.round(read[k]*100)}%<i><u style="width:${read[k]*100}%"></u></i></div>`).join('')}</div>`}
   <div class="three t3">${Object.entries(M.tempos).map(([k,t])=>`<button class="tempo" id="t-${k}" data-tempo="${k}" aria-pressed="${P.tempo===k}">${t.name}</button>`).join('')}</div>
   <p class="opt" style="color:var(--dim)">${M.tempos[P.tempo].note}</p>
   <button class="go" id="bell">${net?'Lock in plan':'Start round '+(s.round+1)}</button>${net?leave():''}`;
}
function fight(){view=null;shown=null;acts=[];hud();buttons();logAll();if(G.s.phase==='fight')live()}

const wait=ms=>rush?Promise.resolve():new Promise(r=>{const t=setTimeout(done,ms);function done(){clearTimeout(t);skip=null;r()}skip=done});
// What the clock on screen reads, and the action time this round has used
let shown=null,spent=0;
// Let ms of action play. Pausing holds it. drain is how many game seconds come off the clock meanwhile
const play=(ms,drain=0)=>rush?Promise.resolve():new Promise(r=>{
  let left=ms,then=performance.now(),t;
  const beat=()=>{
    const now=performance.now(),dt=Math.min(250,now-then);then=now;
    if(!paused){
      const part=Math.min(1,dt/Math.max(1,left));left-=dt;spent+=dt;
      if(drain&&shown!=null){const cut=drain*part;drain-=cut;const was=Math.ceil(shown);shown-=cut;if(Math.ceil(shown)!==was)tickClock()}
    }
    if(left<=0)done();else t=setTimeout(beat,Math.min(40,left));
  };
  function done(){clearTimeout(t);skip=null;r()}
  skip=done;t=setTimeout(beat,Math.min(40,ms));
});
function tickClock(){const el=$('hudclock');if(el)el.innerHTML=fightClock(Math.ceil(shown))}
const unpaused=async()=>{while(paused&&!rush)await new Promise(r=>setTimeout(r,120))};
async function ring(){
  if(net)return lockPlan();
  if(busy)return;busy=true;const current=G.s,plan={...G.plan};const bell=$('bell');if(bell)bell.disabled=true;
  await M.roundCard?.(current.round+1);if(G.s!==current){busy=false;return}busy=false;
  const s=G.s,p=M.planAI(s,1),call=M.startRound(s,plan,p);
  add({text:`Round ${s.round}. ${last(s.f[1])} comes out ${M.tempos[p.tempo].name.toLowerCase()}, and wants it ${{feet:'on the feet',clinch:'in the clinch',ground:'on the ground'}[p.area]}.`,who:1,kind:'call'});
  add({text:call,who:s.edge??0,kind:'info'});
  rush=paused=false;shown=null;ask=null;view=null;acts=[];hud();buttons();$('log').scrollTop=1e6;live();
}
// Career coach: a word from the corner before a round and at every decision
let tip=null,planTip=null;
const mine=()=>G.mode==='career'?save.career:null;
const corner=list=>M.career.advice(mine(),list);
function planAdvice(){
  const s=G.s,c=mine();if(!c?.coach)return null;
  if(planTip?.s!==s||planTip.round!==s.round){
    const L=M.lean(s,1),v=(p)=>Object.keys(L).reduce((t,a)=>t+L[a]*M.planGrade(s,0,p,{area:a,tempo:'normal'}),0);
    planTip={s,round:s.round,area:corner(Object.keys(M.areas).map(a=>[a,v({area:a,tempo:'normal'})])),tempo:corner(Object.keys(M.tempos).map(t=>[t,v({area:'feet',tempo:t})]))};
  }
  return planTip;
}
// Your corner between rounds: the cutman when you are hurt, the tape if you studied it
function cornerWork(s){
  if(G.mode!=='career'||!save.career?.bout)return '';
  const C=M.career,zones=C.cutZones(s);let h='';
  if(zones.length)h+=`<p class="edge">Cutman: what gets the ice? <small>(optional)</small></p><div class="three">${zones.map(z=>`<button class="cut" id="cut-${z}" data-cut="${z}">${z[0].toUpperCase()+z.slice(1)}<small>${Math.round(s.f[0][z])}% +${C.CUT_HEAL}</small></button>`).join('')}</div>`;
  else if(s.round&&s.cut===s.round)h+='<p class="edge">The cutman did what he could.</p>';
  if(save.career.bout.tape){const p=C.tapePlan(s);h+=`<p class="coach">Tape says: ${M.areas[p.area].name.toLowerCase()}, ${M.tempos[p.tempo].name.toLowerCase()}. Watch for ${{feet:'him to stay standing',clinch:'the clinch',ground:'the takedown'}[p.his]}.</p>`}
  return h;
}
const says=t=>`<p class="coach">Coach ${esc(last(mine().coach))}: ${t}</p>`;
// Put a decision in front of the player. Resolves with an option id, or null when the clock runs out.
function decision(m){
  if(rush)return Promise.resolve(m.mat?null:M.chooseAI(G.s,0,m));     // skipping: the fighter goes on instinct
  ask=m;tip=m.mat?null:net?null:corner(m.options.map(o=>[o.id,M.grade(G.s,0,m,o.id)]));buttons();$('log').scrollTop=1e6;
  return new Promise(r=>{const t=timer()?setTimeout(()=>answer?.(null),timer()*1000):0;answer=v=>{clearTimeout(t);ask=answer=null;r(v)}});
}
const note=(t,who)=>{if(t)add({text:t,who,kind:'call2',t:mmss(G.s.clock)})};
// Show one exchange. False when the fight on screen has changed meanwhile
async function replay(s,events){
  // Share this exchange's real time between its moments
  const silent=(e,prev)=>['info','bell'].includes(e.kind)||e.kind==='big'&&!e.pose&&!e.view.sub&&!/is DOWN!/.test(e.text)&&prev?.pos===e.view.pos;
  const waits=events.map((e,i)=>silent(e,i?events[i-1].view:view)||e.kind==='end'?0:M.knockoutBeat?.(e,events[i+1],s.result)?M.koDuration.impact:M.motionTiming(e,events[i+1]).wait);
  const done=s.phase==='over',{speed,rest}=done?{speed:1,rest:0}:M.pace(s.clock,spent,waits),total=waits.reduce((a,b)=>a+b*speed,0)+rest,drop=(shown??s.clock)-s.clock;
  const share=ms=>total?drop*ms/total:0;
  for(const [index,e] of events.entries()){
    await unpaused();if(G.s!==s)return false;
    const motion=M.motionTiming(e,events[index+1]);
    motion.clip*=Math.min(1,speed);
    if(silent(e,view)){view=e.view;hud();add({text:e.text,who:e.who,kind:e.kind,t:mmss(view.clock)});continue;}
    view=e.view;acts=[];
    if(e.pose)acts[e.who]=e.pose;
    if(['hit','big'].includes(e.kind)&&view.top==null&&e.pose)acts[1-e.who]='hurt';
    if(e.kind==='end'&&/OUT|folds|stand on/.test(e.text)&&view.top==null){acts[e.who]='win';acts[1-e.who]='out'}
    const koBeat=M.knockoutBeat?.(e,events[index+1],s.result);
    if(acts.event){acts.event.koBeat=koBeat;acts.event.motion=motion}
    hud();add({text:e.text,who:e.who,kind:e.kind,t:mmss(e.view.clock)});
    if(e.kind==='end'){if(shown!=null){shown=s.clock;tickClock()}await play(koBeat?M.koDuration[koBeat]:1800)}
    else await play(waits[index]*speed,share(waits[index]*speed));
    if(G.s!==s)return false;
  }
  if(rest>30&&!rush){
    // Time left over: on the feet one of them circles, on the mat they hold position
    if(rest>650&&!s.shot&&s.pos==='range'&&!s.f.some(f=>f.stun)&&s.phase==='fight'){
      acts=[];acts.event={action:'circle',who:s.n%2,kind:'move',pos:'range',top:null,text:'',motion:{clip:rest,blend:130}};hud();
    }
    await play(rest,share(rest));if(G.s!==s)return false;
  }
  if(shown!=null&&!done){shown=rush?null:s.clock;hud()}
  return true;
}
// The live loop: one exchange at a time until the horn or a finish
async function live(){
  if(busy)return;busy=true;const s=G.s;
  await wait(1200);
  shown=rush?null:s.clock;spent=(300-s.clock)/300*M.ROUND_REAL;
  while(s.phase==='fight'){
    await unpaused();if(G.s!==s)return;
    let events;
    if(s.shot){                                            // somebody is in on the legs: fight it
      const prompt=rush?null:M.shotPrompt(s),choice=prompt?await decision(prompt):null;if(G.s!==s)return;if(s.phase!=='fight')break;
      if(prompt)M.shotCall(s,choice);
      if(choice)note('Your call: '+prompt.options.find(o=>o.id===choice).name+'.',0);
      buttons();events=M.step(s);
    }else if(s.top!=null){
      const w=M.moment(s,1);if(w)M.choose(s,1,w,M.chooseAI(s,1,w));
      const rival=M.think(s,1),prompt=M.matPrompt(s,rival);
      const choice=await decision(prompt);if(G.s!==s)return;if(s.phase!=='fight')break;
      const move=choice||M.think(s,0);
      if(choice)note('Your call: '+M.moves[move].name+'.',0);
      events=choice?M.matStep(s,move,rival):M.step(s,move,rival);
      if(!choice)s.mat=null;
      buttons();
    }else{
    const m=M.moment(s,0);
    let stop=false;
    if(m){
      stop=!rush&&M.wants(s,0,m);                          // only the big moments reach the player
      const c=stop?await decision(m):null;if(G.s!==s)return;if(s.phase!=='fight')break;
      const pick=c||M.chooseAI(s,0,m),name=m.options.find(o=>o.id===pick).name.toLowerCase();
      const g=M.choose(s,0,m,pick,!!c);
      if(stop&&!c){s.asks[0].all++;s.asked[0]['ask-'+m.id+(s.sub?s.sub.n:'')]=1}
      if(c)note('Your call: '+name+'. '+(g>.4?'Great read.':g>-.15?'Solid.':'Risky one.'),0);
      else if(stop)note(last(s.f[0])+' goes on instinct: '+name+'.',0);
    }
    const w=M.moment(s,1);if(w)M.choose(s,1,w,M.chooseAI(s,1,w));
    note(M.adjustAI(s,1),1);
    buttons();if(stop)$('log').scrollTop=1e6;
    events=M.step(s,M.think(s,0),M.think(s,1));
    }
    if(!await replay(s,events))return;
  }
  horn(s);
}
function horn(s){
  busy=rush=false;ask=null;shown=null;
  const n=i=>{const r=s.f[i].rs[s.f[i].rs.length-1];return `${last(s.f[i])} landed ${r.landed}${r.td?`, ${r.td} takedown${r.td>1?'s':''}`:''}${r.kd?`, ${r.kd} knockdown${r.kd>1?'s':''}`:''}`};
  if(s.phase==='plan')keep();
  if(s.phase==='plan')add({text:`${n(0)}. ${n(1)}.`,who:0,kind:'info'});
  if(s.phase==='over'){finish();buttons()}else{view=null;acts=[];hud();buttons();}
  $('log').scrollTop=1e6;
}

// AGAINST A FRIEND. The phone that made the room runs the fight and sends every exchange. Both phones play it back.
// Both corners answer at the same moment, so neither can read the other's choice
const RED=0,copyOf=x=>JSON.parse(JSON.stringify(x));
function lockPlan(){
  const s=G.s;if(busy||s.phase!=='plan'||net.plans[me()])return;
  net.plans[me()]={...G.plan};net.sure=false;buttons();
  if(me()===RED)openRound();else net.send({t:'plan',plan:{...G.plan}});
}
async function openRound(){                       // red phone only, once both plans are in
  const s=G.s;if(!net||me()!==RED||s?.phase!=='plan'||!net.plans[0]||!net.plans[1])return;
  const [p,q]=net.plans,call=M.startRound(s,p,q),want=x=>({feet:'on the feet',clinch:'in the clinch',ground:'on the ground'}[x.area]);
  const lines=[...[p,q].map((x,i)=>({text:`${i?'':`Round ${s.round}. `}${last(s.f[i])} comes out ${M.tempos[x.tempo].name.toLowerCase()}, and wants it ${want(x)}.`,who:i,kind:'call'})),{text:call,who:s.edge??0,kind:'info'}];
  net.send({t:'round',s:copyOf(s),lines});
  if(await bellRings(s,lines))friendly(s);
}
async function bellRings(s,lines){
  net.plans=[null,null];net.sure=net.waiting=false;await M.roundCard?.(s.round);if(G.s!==s||!net)return false;
  lines.forEach(add);rush=paused=false;ask=null;view=null;acts=[];shown=s.clock;spent=0;busy=true;hud();buttons();$('log').scrollTop=1e6;return true;
}
// What each corner called, told to both once it is too late to matter
function reveal(s,calls){for(const [i,name,g] of calls)note(i===me()?`Your call: ${name}.${g==null?'':g>.4?' Great read.':g>-.15?' Solid.':' Risky one.'}`:`${last(s.f[i])}: ${name}.`,i)}
async function both(prompts){
  if(prompts[1])net.send({t:'ask',m:prompts[1]});else if(prompts[0])net.send({t:'wait'});
  const far=prompts[1]?net.pick():null,ok=(p,id)=>p&&p.options.some(o=>o.id===id)?id:null;
  if(prompts[1]&&!prompts[0]){net.waiting=true;buttons()}
  const a=prompts[0]?await decision(prompts[0]):null;
  if(net&&far){net.waiting=true;buttons()}
  const b=await far;if(net)net.waiting=false;
  return [ok(prompts[0],a),ok(prompts[1],b)];
}
async function friendly(s){
  while(s.phase==='fight'){
    await net?.here();if(G.s!==s||!net)return;
    let events;const calls=[],name=(p,id)=>p.options.find(o=>o.id===id).name;
    if(s.shot){
      const p=[0,1].map(i=>M.shotPrompt(s,i,true)),c=await both(p);if(G.s!==s||!net)return;
      for(const i of [0,1])if(p[i]){M.shotCall(s,c[i],i);if(c[i])calls.push([i,name(p[i],c[i])])}
      events=M.step(s);
    }else if(s.top!=null){
      const auto=[M.think(s,0),M.think(s,1)],p=[0,1].map(i=>M.matPrompt(s,auto[1-i],i,true)),c=await both(p);if(G.s!==s||!net)return;
      for(const i of [0,1])if(c[i])calls.push([i,name(p[i],c[i])]);
      events=M.matDuel(s,c,auto,p);
    }else{
      const p=[0,1].map(i=>{const m=M.moment(s,i);return m&&M.wants(s,i,m)?m:null}),c=p[0]||p[1]?await both(p):[null,null];if(G.s!==s||!net)return;
      for(const i of [0,1]){
        const m=M.moment(s,i);if(!m)continue;
        const mine=p[i]?.id===m.id&&c[i],pick=mine||M.chooseAI(s,i,m),g=M.choose(s,i,m,pick,!!mine);
        if(mine)calls.push([i,name(m,pick).toLowerCase(),g]);
        else if(p[i]){s.asks[i].all++;s.asked[i]['ask-'+m.id+(s.sub?s.sub.n:'')]=1}
      }
      events=M.step(s,M.think(s,0),M.think(s,1));
    }
    net.send({t:'step',s:copyOf(s),events,calls});
    reveal(s,calls);buttons();
    if(!await replay(s,events))return;
  }
  horn(s);
}
// The blue phone: everything comes in order, one thing at a time
async function follow(){
  const line=net;
  while(net===line){
    const m=await line.next();if(!m||net!==line)return;
    if(m.t==='start'){begin(m.s,'net');M.intro?.(G.s);continue}
    if(G.mode!=='net'||!G.s)continue;
    if(m.t==='round'){view=null;G.s=m.s;await bellRings(G.s,m.lines)}
    else if(m.t==='note'){view=view||G.s;G.s=m.s;note(m.text,m.who);buttons()}
    else if(m.t==='wait'){line.waiting=true;buttons()}
    else if(m.t==='ask'){line.waiting=false;const id=await decision(m.m);if(net!==line)return;line.send({t:'pick',id});line.waiting=true;buttons()}
    else if(m.t==='step'){line.waiting=false;const s=G.s=m.s;reveal(s,m.calls);if(s.phase==='fight')buttons();if(await replay(s,m.events)&&s.phase!=='fight')horn(s)}
  }
}
// Changing the plan mid-round. Red decides when it counts, so blue asks
function switchArea(i,area){
  const s=G.s;if(s?.phase!=='fight'||!Object.hasOwn(M.areas,area))return;
  const text=M.adjust(s,i,{area});if(!text)return;note(text,i);buttons();net.send({t:'note',s:copyOf(s),text,who:i});
}
function quitNet(){const a=answer;net=null;G.s=null;G.mode='demo';busy=rush=paused=false;ask=answer=null;a?.(null);skip?.()}
// Career fights are saved at every round break, so closing the app resumes there
function keep(){if(G.mode==='career'&&save.career?.bout){save.career.bout.s=JSON.parse(JSON.stringify(G.s));store()}}
// Dev menu: end the fight in front of you
function force(w,method){
  const s=G.s;if(net||G.screen!=='fight'||!s||s.phase==='over'||busy&&s.phase!=='fight')return;
  if(!s.round)M.startRound(s,{...G.plan},M.planAI(s,1));
  s.phase='over';s.sub=null;s.result={winner:w,method,detail:method==='Submission'?'Guillotine':'Cross',round:s.round,time:300-s.clock};
  if(busy){rush=true;paused=M.stop=false;const a=answer;a?.(null);skip?.()}else{finish();view=null;acts=[];hud();buttons()}
}
function finish(){
  if(G.mode==='career'){G.report=M.career.finish(save,G.s,0);store();return}
  if(net){const w=G.s.result.winner,r=save.online=save.online||[0,0,0];r[w==null?2:w===me()?0:1]++;store();net.over?.();return}
  const w=G.s.result.winner,r=save.rec[G.s.f[0].id]=save.rec[G.s.f[0].id]||[0,0,0];r[w===0?0:w===1?1:2]++;store();
}

// Why it went that way: the four parts of the win engine
function decided(s){
  if(!s.why)return '';
  const b=M.breakdown(s,me()),row=(n,v,t)=>`<tr><td>${n}<small>${t}</small></td><td class="${v>1?'good':v<-1?'bad':''}">${v>0?'+':''}${Math.round(v)||0}</td></tr>`,say=(v,a,z,m)=>v>2?a:v<-2?z:m;
  return `<table><tr><th>What decided it</th><th>Points</th></tr>${row('Overall',b.overall,say(b.overall,'You were the better fighter','They were the better fighter','Dead even'))}${row('Style',b.style,say(b.style,'The matchup suited you','The matchup suited them','No edge either way'))}${row('Your decisions',b.player,say(b.player,'You out-thought them','They out-thought you','About level'))}</table>
   <p class="c">Win chance: ${Math.round(b.start)}% at the opening bell, ${Math.round(b.end)}% with your decisions. The rest came down to speed, power and timing.</p>`;
}
function over(){
  const s=G.s,mine=s.calls.filter(c=>c.who===me()&&c.manual),auto=s.calls.filter(c=>c.who===me()&&!c.manual);
  $('ores').innerHTML=resultPanel(s)+scorecards(s)+decided(s)+`
   ${G.report?.pay?`<details><summary>Payday · ${cash(G.report.total)}</summary>${G.report.pay.map(p=>`<div>${esc(p.label)}<b class="${p.amt<0?'bad':''}">${cash(p.amt)}</b></div>`).join('')}</details>`:''}
   ${auto.length?`<p class="c">Instinct calls · ${auto.filter(c=>c.good>0).length} of ${auto.length} paid off</p>`:''}
   ${mine.length?`<details><summary>Your calls · ${mine.filter(c=>c.good>0).length} of ${mine.length} paid off</summary>${mine.map(c=>`<div><div>${esc(c.name)}<small>R${c.round} ${mmss(c.clock)} · ${esc(c.title)}</small></div><b class="${c.good>0?'good':c.good<0?'bad':''}">${c.good>0?'Paid off':c.good<0?'Cost you':'Even'}</b></div>`).join('')}</details>`:''}
   ${net?'<button class="go" id="netagain">Back to the room</button>':G.mode==='career'?'<button class="go" id="again" data-c="hub">Continue career</button>':'<button class="go" id="again">Next opponent</button><button id="rematch">Rematch</button>'}`;
  drawOver();
}
const drawOver=()=>{const w=G.s.result.winner,a=[];if(w!=null)a[w]='win';M.draw($('ocv'),G.s.f,{pos:'range',top:null,winner:w,ceremony:true},a,tick)};
function begin(s,mode='demo'){
  G.mode=mode;M.adPool=mode==='career'?save.career.sponsors.map(x=>M.career.sponsor(x.id).ad):null;G.report=null;view=null;G.s=s||M.create(save.me,G.opp,G.rounds,(Math.random()*2**31)|0);busy=false;paused=rush=false;ask=answer=null;
  G.log=[{text:`${M.billed(G.s.f[0])} in the red corner. ${M.billed(G.s.f[1])} in the blue.`,who:0,kind:'info'},{text:net?'Set your plan. Nobody sees it until the bell.':`Set your plan. The blue bars show where ${last(G.s.f[1])} is likely to take it.`,who:1,kind:'def'}];
  if(G.s.round)G.log.push({text:`Back to it. Round ${G.s.round+1} is next.`,who:0,kind:'call'});
  keep();show('fight');
}

document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const d=b.dataset;
  if(d.period!=null){
   for(const el of $('ores').querySelectorAll('[data-period]'))el.setAttribute('aria-pressed',el===b)
   $('tvNumbers').innerHTML=boutStats(G.s,Number(d.period));return
  }
  if(d.setup){G.setup=d.setup;menu();return}
  if(d.c){M.careerUI.act(d.c,d.v);return}
  if(b.id==='netagain'||b.id==='netleave'){M.online.fightButton(b.id);return}
  if(d.id){
    // picking the other corner's fighter swaps the two
    if(G.slot==='opp'){if(d.id===save.me)save.me=G.opp;G.opp=d.id}
    else{if(d.id===G.opp)G.opp=save.me;save.me=d.id}
    store();menu()}
  else if(b.id==='pickme'||b.id==='pickopp'){G.slot=b.id==='pickopp'?'opp':'me';G.setup='roster';menu()}
  else if(d.call)answer?.(d.call);
  else if(d.cut){if(M.career.cutman(G.s,d.cut)){keep();hud();buttons()}}
  else if(b.id==='instinct')answer?.(null);
  else if(b.id==='dive'){G.s.fall=0;b.remove();answer?.(null)}
  else if(d.area||d.tempo){
    if(G.s.phase==='fight'){if(d.area&&net){if(me()===RED)switchArea(0,d.area);else net.send({t:'area',area:d.area})}else if(d.area)note(M.adjust(G.s,0,{area:d.area}),0);}
    else Object.assign(G.plan,d.area?{area:d.area}:{tempo:d.tempo});
    buttons()}
  else if(b.id==='k10'||b.id==='k0'){G.clock=+b.id.slice(1);menu()}
  else if(b.id==='bell'){if(!busy)ring()}
  else if(b.id==='pause'){paused=!paused;buttons()}
  else if(b.id==='horn'){rush=true;paused=M.stop=false;answer?.(null);skip?.()}
  else if(d.res){
    // Who held the belt decides between "and new" and "and still"
    const w=G.s.result?.winner,r=G.report,t=w==null||G.s.rounds!==5?null:G.mode!=='career'?'plain':r?.title?(w===0)===(r.from===0)?'still':'new':null,go=()=>show('over');
    M.handRaised=false;if(M.outro)M.outro(G.s,t,go);else go();
  }
  else if(b.id==='swap'){const o=M.roster.filter(f=>open(f.id)&&f.id!==save.me&&f.id!==G.opp);G.opp=o[Math.floor(Math.random()*o.length)].id;menu()}
  else if(b.id==='r3'||b.id==='r5'){G.rounds=+b.id[1];menu()}
  else if(d.intro){M.introSetting?.(d.intro);menu()}
  else if(b.id==='start'||b.id==='rematch'){begin();M.intro?.(G.s)}
  else if(b.id==='again'){newOpp();show('menu')}
});
if(!calm)setInterval(()=>{tick++;
  if(G.screen==='menu')M.draw($('tcv'),[by(save.me),by(G.opp)],{pos:'range',top:null},[],tick);
  else if(G.screen==='over')drawOver();
  else if(G.screen==='career')M.careerUI.scene(tick);
  else if(!busy&&G.s.phase==='plan')M.draw($('cv'),G.s.f,G.s,acts,tick);
},260);

const hot=window.claude?.hot;
hot?.snapshot(()=>({G}));
const boot=d=>{if(d?.G&&(!d.G.s||d.G.s.v===M.STATE)&&d.G.plan)G=d.G;if(!M.features.career&&(G.mode==='career'||G.screen==='career')){G.mode='demo';G.screen='menu'}if(G.mode==='career'&&!save.career||G.mode==='net')G.screen='menu';show(G.screen)};
globalThis.TOTT={net:{get on(){return net},open(n){net=n},quit:quitNet,follow,openRound,switchArea,redraw:()=>{if(G.screen==='fight'&&G.s)buttons()}},get G(){return G},save,store,show,begin,esc,mmss,cash,$,force};
M.boot=()=>hot?.ready?hot.ready(boot):boot(hot?.data);   // career-ui.js starts the game once it has loaded
}

