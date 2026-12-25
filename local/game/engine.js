// ENGINE: pure fight logic. No DOM, no timers. State is plain JSON and the dice are
// seeded, so any fight can be saved, replayed, tested in Node, or ported to Swift.
{
const M = globalThis.MMA, R = M.rules;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=s=>{let t=s.seed=(s.seed+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const pick=(s,a)=>a[Math.floor(rnd(s)*a.length)];
const blankRound=()=>({dmg:0,landed:0,thrown:0,kd:0,td:0,tdAttempts:0,subs:0,ctrl:0,points:0,tries:0,parries:0,kicks:0,slams:0,body:0,combo:0,rangeHits:0,clinchHits:0,matHits:0});

function create(aId,bId,rounds=3,seed=Date.now()|0){
  // Takes a roster id or a whole fighter (career). start holds damage carried into the fight.
  const mk=x=>{const f=typeof x==='string'?M.roster.find(f=>f.id===x):x,z=f.start||{};return {...f,head:z.head??100,body:z.body??100,legs:z.legs??100,stam:100,stun:0,counter:0,shot:0,shy:0,game:0,streak:0,focus:0,fouls:0,rs:[],plan:null,order:null,switches:0}};
  const pair=[mk(aId),mk(bId)];pair.forEach(f=>{f.bjj=f.sub;f.raw=Object.fromEntries(M.STATS.map(k=>[k,f[k]??60]))});M.matchup(...pair,M.forceEdge).forEach((r,i)=>Object.assign(pair[i],r));   // see winCurve in data.js
  // LUCK: one roll per fight for who feels good tonight. Bell shaped, in rating points, + helps corner 0
  const why=M.parts(...pair.map((f,i)=>i?mk(bId):mk(aId)));why.luck=0;why.game=0;why.n=0;const st={seed};
  why.luck=(rnd(st)+rnd(st)+rnd(st)-1.5)*2*M.weights.luck*M.scale.luck;      // weights.luck is 0 now: no good or bad nights
  pair.forEach((f,i)=>{for(const k of M.STATS)f[k]=Math.max(5,f[k]+(i?-1:1)*why.luck/2)});
  return {why,v:M.STATE,n:0,cue:[null,null],asked:[{},{}],lastAsk:[-9,-9],asks:[{all:0,small:0},{all:0,small:0}],locks:0,calls:[],seed,rounds,round:0,clock:R.roundSecs,f:pair,pos:'range',top:null,sub:null,shot:null,stall:0,phase:'plan',edge:null,cards:M.judges.map(()=>[]),result:null};
}
const role=(s,i)=>s.sub?(s.sub.by===i?'subAtk':'subDef'):s.pos==='range'||s.pos==='clinch'?s.pos:s.pos+(s.top===i?'Top':'Bot');
const legal=(s,i)=>Object.keys(M.moves).filter(k=>M.moves[k].from.includes(role(s,i))&&M.knows(s.f[i],k)&&(!M.moves[k].finisher||ready(s,i,k)));
// A finisher waits until the other man's body is beaten up
const ready=(s,i,k)=>s.f[1-i].body<M.moves[k].finisher;
// A man with a finisher works for it
const closer=f=>!!f.sigs?.some(k=>M.moves[k].finisher);
const cur=f=>f.rs[f.rs.length-1];

// Hidden fatigue rate: 50 is neutral, and the gap grows as the rounds go by
const leak=(s,f)=>1+(M.hidden(f,'fat')-50)/M.checks.leak*(1+(s.round-1)*.2);
// Head or body? Habit sets the lean. A clear head also looks at what is open and what is already hurting.
function aimAt(s,i,guard,k){
  const f=s.f[i],d=s.f[1-i],T=M.target;let p=T.base*2**((M.tend(f,'body')-50)/T.swing);
  if(iq(s,i)){
    if(guard&&!guard.parry)p*=guard.vs.strike>.1?1.7:1;          // hands glued to the face
    if(d.body<d.head-18)p*=1.6;else if(d.head<d.body-18)p*=.6;   // work the weaker side
    if(d.stam<35)p*=1.25;
  }
  p*=M.moves[k]?.lean||1;                                        // some punches belong downstairs
  if(d.stun)p*=.35;                                              // hurt: go for the head
  if(f.order?.zone)p=f.order.zone==='body'?.85:.06;
  return rnd(s)<clamp(p,T.min,T.max)?'body':'head';
}
const sig=(f,k)=>f.sigName&&f.sigs?.includes(k)?`${f.sigName}! `:'';
// Which ratings meet depends on where the fight is: hands on the feet, a mix in the clinch, grappling on the mat
const ESCAPES=new Set(['getup','reguard','bridge','turnin']);
function skills(s,k,m,a,d){
  const G=m.kind==='grapple';
  if(m.kind==='sub')return [a.sub-4,d.sub*.5+d.gdf*.5,240];
  if(k==='tieup')return [M.clinchOff(a,true),M.clinchDef(d,true),240];
  if(k==='breakoff')return [M.clinchDef(a,true),M.clinchOff(d,true),260];
  if(G&&ESCAPES.has(k))return [a.gdf,d.gof*.5+M.mix(d,'wre')*.5,260];      // getting out is defence against his control
  if(G)return [a.gof,d.gdf,260];
  return [a.gof,d.gdf,220];
}
// STRIKE PHYSICS, see strike in data.js. Ratings of the limb that is doing the work
const speedOf=(f,m)=>m.limb==='kick'?f.ksp:f.psp,powerOf=(f,m)=>m.limb==='kick'?f.kpw:f.ppw;
const quick=(r,k)=>Math.max(.35,1-k+k*r/80),fresh=f=>1-M.strike.tired*(1-f.stam/100);
const wayOf=(m,k)=>M.strike.way[k]||M.strike.way[m.base]||[.8,8.5];
// Seconds from the first twitch to contact
const flight=(m,k,speed,f)=>{const [reach,v]=wayOf(m,k);return reach/(v*quick(speed,M.strike.swing)*(f?fresh(f):1))};
// Seconds the defender needs to see it and get out of the way
const reaction=(def,f)=>M.strike.react/(quick(def,M.strike.reflex)*(f?fresh(f):1));
// How much earlier than an average man against an average man this strike gets there, in seconds
function headStart(s,i,k,m){
  const a=s.f[i],d=s.f[1-i],hold=s.pos==='clinch';
  const sp=hold?speedOf(a,m)*.5+M.clinchOff(a,false)*.5:speedOf(a,m),df=hold?M.clinchDef(d,false):d.def;
  return (reaction(df,d)-M.strike.react)+(flight(m,k,80)-flight(m,k,sp,a));
}
// A head start turned into a chance: the timing error is bell shaped with a width of slip
const curve=(acc,x)=>1/(1+Math.exp(-(Math.log(acc/(1-acc))+x))),arrive=(acc,sec,slip=M.strike.slip)=>curve(acc,1.7*sec/slip);
// SHOT PHYSICS, see drive in data.js. The race to the hips
const dive=(k,speed,f)=>{const [reach,v]=M.drive.way[k]||M.drive.way.takedown;return reach/(v*quick(speed,M.strike.swing)*(f?fresh(f):1))};
function shotStart(s,i,k){
  const a=s.f[i],d=s.f[1-i],hold=s.pos==='clinch',sp=hold?a.tsp*.5+M.clinchOff(a,true)*.5:a.tsp,df=hold?d.tdd*.5+M.clinchDef(d,true)*.5:d.tdd;
  return (reaction(df,d)-M.strike.react)+(dive(k,80)-dive(k,sp,a));
}
// The shove, in rating points: how hard he drives, and how much the hips under the other man hold
const shove=f=>(blend(f,{tpw:1})*M.drive.mix+blend(f,{tsp:1})*(1-M.drive.mix))*fresh(f),hips=(f,w)=>blend(f,w)*fresh(f)*(1-M.drive.legs*(1-f.legs/100));
// How hard: the limb's weight behind it, times how fast it moves
const impact=(f,m)=>Math.max(.2,(1-M.strike.mass+M.strike.mass*powerOf(f,m)/80)*Math.sqrt(quick(speedOf(f,m),M.strike.swing)));
// Chance to land before the opponent's defensive choice is known
// GROUND PHYSICS, see ground in data.js
const matState=s=>s.g||{hold:50,lean:0,flow:null};
const weight=(f,r)=>r*fresh(f);
// Where the top man's weight is once he starts doing `move`
const leaning=(s,move)=>{const g=matState(s),v=M.ground.lean[move];return v==null?g.lean:g.lean*M.ground.keep+v*(1-M.ground.keep)};
// foe: what the other man is doing at the same moment, when it is known
function matOdds(s,i,k,m,foe){
  const a=s.f[i],d=s.f[1-i],T=M.ground,g=matState(s),top=s.top===i,held=(g.hold-50)/50*(top?1:-1);let p;
  if(m.kind==='strike'){const [reach,v]=T.way[k]||[.5,6],t=(r,f)=>reach/(v*quick(r,M.strike.swing)*(f?fresh(f):1));
    p=arrive(m.acc,(reaction(d.gdf,d)-M.strike.react)+(t(80)-t((a.psp+a.gof)/2,a)),T.slip);p=curve(p,held*T.punch)}
  else{const [x,y]=skills(s,k,m,a,d);p=curve(m.acc,(weight(a,x)-weight(d,y))*T.grip+held*T.hold)}
  const read=top?(T.gives[foe]?.[k]||0)*T.read:(T.want[k]||0)*leaning(s,foe)*T.pull;
  return curve(p,read+(g.flow&&g.flow.who===i?g.flow.v*T.flow:0));
}
function odds(s,i,k,foe){
  const m=M.moves[k],a=s.f[i],d=s.f[1-i];
  if(m.acc==null)return null;
  if(m.finisher)return ready(s,i,k)?1:0;
  const up=m.kind==='strike'&&s.top==null;let p;
  if(up){const sec=headStart(s,i,k,m);p=arrive(m.acc,sec*(m.pierce&&sec<0?1-m.pierce:1))+a.focus}
  else if(m.td)p=arrive(m.acc,shotStart(s,i,k),M.drive.slip)+a.focus;
  else if(s.top!=null)p=clamp(matOdds(s,i,k,m,foe),.01,.99)+a.focus;
  else{const [x,y,scale]=skills(s,k,m,a,d);p=m.acc+(x-y)/scale*(m.pierce&&x<y?1-m.pierce:1)+(a.stam-d.stam)/450+a.focus}
  if(a.stun)p-=.12; if(d.stun)p+=.14;
  if(m.kind==='strike'||m.kind==='grapple')p-=(100-a.legs)/900;
  p+=M.tempos[d.plan.tempo].open*(m.kind==='strike'?1:.5)+(a.plan.tempo==='safe'&&d.plan.tempo==='push'?M.counter:0)+planMod(s,i,k,m);
  if(a.sigs?.includes(k))p+=M.signature.land;
  if(a.counter&&m.kind==='strike'&&s.pos==='range')p+=M.parry.counter.land;
  if(a.shot&&m.td&&s.pos==='range')p+=M.versions.overdrop.shot;   // he is still guarding the overhand
  p+=(M.hidden(a,'iq')-M.hidden(d,'iq'))/M.checks.read;          // reading what is coming
  p+=(a.game-d.game)*M.weights.player*M.scale.player;              // who is making the better decisions
  p+=(a.order?.land||0)+(d.order?.open||0)*(m.kind==='strike'?1:.6);
  if(a.order&&d.order&&a.order.beats?.includes(d.order.id))p+=M.calls.counter;
  return clamp(p,.05,.95);
}

// The triangle pays off in the exchanges it is about, not as a flat bonus
function planMod(s,i,k,m){
  if(s.edge==null)return 0;
  const z=s.f[s.edge].plan.area,E=M.edge[z],mine=s.edge===i,entry=!!m.td,up=s.pos==='range'||s.pos==='clinch';
  if(z==='ground')return mine&&(entry||s.top===i)?(entry?E.entry:E.land):0;
  if(z==='feet')return s.pos!=='range'?0:mine&&m.kind==='strike'?E.land:!mine&&(k==='tieup'||entry)?-E.deny:0;
  return !up?0:mine&&(k==='tieup'||(s.pos==='clinch'&&m.kind==='strike'))?E.land:!mine&&entry?-E.deny:0;
}

// One pull on a hold: what the attacker gains and what the defender takes back
function tug(s,atk,def,slip=1){
  const b=s.sub.by,x=s.f[b],y=s.f[1-b],A=M.moves[atk],B=M.moves[def],pull=r=>.4+.6*r/78;
  return [A.grip*pull(x.sub)*slip*(.6+.4*x.stam/100),B.grip*pull((y.sub+y.gdf)/2)*(2-slip)*(.55+.45*y.stam/100)*(M.ground.meet[atk]?.[def]??1)];
}
function step(s,mv0,mv1){
  if(s.phase!=='fight')return [];
  const out=[],mv=[mv0,mv1];
  const held=s.shot;
  if(!held)for(const i of [0,1])if(!legal(s,i).includes(mv[i]))throw Error('Illegal move '+mv[i]+' from '+role(s,i));
  const say=(t,i,kind='info',pose,extra)=>out.push({text:t.replaceAll('{a}',s.f[i].name.split(' ').pop()).replaceAll('{d}',s.f[1-i].name.split(' ').pop()),who:i,kind,pose,
    view:{pos:s.pos,top:s.top,g:s.g&&{hold:Math.round(s.g.hold),lean:+s.g.lean.toFixed(2)},sub:s.sub&&{...s.sub},shot:s.shot&&s.shot.by,clock:s.clock,round:s.round,f:s.f.map(({head,body,legs,stam,stun})=>({head,body,legs,stam,stun}))},...extra});
  const end=(w,method,detail)=>{s.phase='over';s.result={winner:w,method,detail,round:s.round,time:R.roundSecs-s.clock}};
  s.n++;s.why.n++;s.why.game+=s.f[0].game-s.f[1].game;s.cue=[null,null];const was={pos:s.pos,top:s.top,stun:s.f.map(f=>f.stun)};let fouled=null;
  const had=s.f.map(f=>f.counter),shot=s.f.map(f=>f.shot),shy=s.f.map(f=>f.shy);
  const spent=[s.f[0].stun,s.f[1].stun];
  const [lo,hi]=held?R.shotExchange:s.sub?R.lockExchange:s.top!=null?R.matExchange:R.exchange;
  const secs=Math.min(s.clock,Math.round(lo+rnd(s)*(hi-lo)));
  s.clock-=secs;
  if(s.top!=null)cur(s.f[s.top]).ctrl+=secs;
  const tire=(i,c)=>{const f=s.f[i];f.stam=clamp(f.stam-gasCost(s,f,c,f.order?.gas||1),0,100)};

  if(s.fall!=null){tank(s.fall);return out}
  if(s.top!=null&&!s.g)pin(50,0);
  if(held)contest(held);else if(s.sub)lock(); else exchange();
  if(s.top==null)s.g=null;else if(!s.g)pin(58,.3);                // knocked down and followed to the mat

  for(const i of [0,1]){const f=s.f[i];if(spent[i]&&f.stun)f.stun--;if(had[i]&&f.counter)f.counter--;if(shot[i]&&f.shot)f.shot--;if(!held&&shy[i]&&f.shy)f.shy--;if(s.pos!=='range')f.counter=f.streak=f.shot=0}
  if(s.phase==='fight'&&s.pos!=='range'&&!s.sub&&s.stall>=R.stallLimit){s.pos='range';s.top=null;s.g=null;s.stall=0;say('The referee has seen enough stalling and resets them on the feet.',0,'ref')}
  if(s.phase==='fight')cues();
  settle();
  if(s.phase==='fight'&&s.clock<=0)bell();
  return out;

  // He was paid to lose. On the feet a light tap puts him down, on the mat he taps to nothing
  function tank(i){
    const o=1-i;s.shot=null;s.fall=null;
    if(s.top!=null){s.sub=null;say('{a} taps. {d} looks just as surprised as everybody else.',i,'end');end(o,'Submission','Nothing at all')}
    else{s.pos='range';say('{a} paws at him. It barely lands.',o,'hit','punch',{clean:.05});say('{d} goes down like a folding chair! The crowd is not buying it.',o,'end');end(o,'TKO','A light breeze')}
    s.result.dive=true;
  }
  function pin(hold,lean,flow=null){s.g={hold:clamp(hold,4,96),lean:clamp(lean,-1,1),flow}}
  // What one ground move leaves behind. ok: it worked, c: 0 clean to 1 barely, or for a miss 0 nearly to 1 nowhere near
  function shift(i,m,ok,c,was){
    const g=s.g||(pin(50,0),s.g),T=M.ground,top=was===i,flow=ok&&c<.4?{who:i,v:1-c}:null;
    if(s.top==null)return;
    if(m.kind==='strike'){if(top)g.hold=clamp(g.hold-(ok?3:7),4,96);return}
    if(m.kind!=='grapple')return;
    if(ok)return s.top===was?top?pin(54+26*(1-c),g.lean*.5,flow):pin(g.hold-20-12*(1-c),g.lean*.5,flow):pin(44+26*(1-c),.2,flow);
    g.hold=clamp(g.hold+(top?-3-6*c:c>.8?5:-13*(1-c)),4,96);
  }
  function after(i,m,ok,c,was){                                   // a word about it, when it matters
    if(was==null||m.kind!=='grapple'||s.top==null)return '';const W=M.ground.say;
    return ' '+(ok?c<.2?pick(s,W.flow):'':c<.22?pick(s,W[was===i?'top':'bottom']):c>.85&&was!==i?pick(s,W.flat):'');
  }
  // What just happened that deserves a call?
  function cues(){
    if(s.shot)return;                                          // the takedown prompt comes first
    if(s.sub){s.cue[s.sub.by]='lock';s.cue[1-s.sub.by]='locked';return}
    for(const i of [0,1]){
      const f=s.f[i],d=s.f[1-i],moved=s.pos!==was.pos||s.top!==was.top;
      s.cue[i]=d.stun>was.stun[1-i]?'hurtThem':f.stun>was.stun[i]?'hurtMe':fouled===i?'fouled'
        :moved&&s.top===i?'onTop':moved&&s.top===1-i?'onBottom':moved&&s.pos==='clinch'?'fence'
        :f.counter?'parried':s.pos==='range'&&d.streak>=2?'rhythm':s.clock<=62&&s.clock>15?'late':f.stam<26?'tired':s.top==null&&Math.min(d.legs,d.body)<62?'target':null;
    }
  }
  function settle(){
    for(const c of s.calls)if(c.left>0){
      c.left--;const i=c.who;
      if(s.phase==='over')c.left=0;
      if(c.left)continue;
      const w=s.result?.winner,v=swing(s,i)-c.base,g=s.sub?s.sub.grip:null;
      c.good=s.result?(w===i?1:-1):c.id==='lock'?(g>c.grip?1:-1):c.id==='locked'?(g==null||g<c.grip?1:-1):c.id==='hurtMe'?(v>-9?1:-1):v>3?1:v<-3?-1:0;
    }
    for(const f of s.f)if(f.order&&--f.order.n<=0)f.order=null;
  }

  function exchange(){
    const df=[0,1].map(i=>M.moves[mv[i]].kind==='defend'?M.moves[mv[i]]:null);
    let busy=false;const jolt=[0,0],exposed=[0,0],whiff=[false,false],acted=[!!df[0],!!df[1]];
    for(const i of [0,1])if(df[i]){const f=s.f[i];f.stam=clamp(f.stam+df[i].rec*f.car/75*(f.order?.matRepeat?.4:1),0,100);if(df[i].cost)tire(i,df[i].cost);
      if(df[i].parry){cur(f).tries++;say(df[i].say,i,'def',df[i].pose,{parry:'attempt'})}else say(df[i].say,i,'def',df[i].pose)}
    // Who gets there first: wind-up and flight of what each man chose, his own speed, and how eager he is
    const lands=i=>{const f=s.f[i],m=M.moves[mv[i]];return .1+(m.cost||4)*.008+(m.kind==='strike'?flight(m,mv[i],speedOf(f,m),f):m.td?dive(mv[i],f.tsp,f):.16/quick(s.top==null?M.mix(f,'spd'):s.top===i?f.gof:f.gdf,.5))
      -(M.hidden(f,'agg')-50)*.0006+(f.stun?.05:0)+rnd(s)*M.strike.first};
    const order=lands(0)<=lands(1)?[0,1]:[1,0],floor=s.top;
    if(floor!=null){                                             // both men's weight moves before anything else does
      const T=M.ground,t=s.f[floor],b=s.f[1-floor],push=weight(t,t.gof)-weight(b,b.gdf),up=mv[floor],dn=mv[1-floor];
      s.g.lean=leaning(s,up);s.g.hold=clamp(s.g.hold+push*T.drift+(up==='control'?15*quick(t.gof,.6)*fresh(t):0)+(dn==='fightarm'?-9*quick(b.gdf,.6)*fresh(b):dn==='cover'?3:0),4,96);
      tire(1-floor,T.tax*s.g.hold/100);
    }
    for(const i of order){
      const m=M.moves[mv[i]];
      if(df[i]||s.phase!=='fight')continue;
      acted[i]=true;
      if(s.sub||s.shot||!m.from.includes(role(s,i)))continue;           // the other fighter got there first
      const a=s.f[i],d=s.f[1-i],g=df[1-i];let p=clamp(odds(s,i,mv[i],floor!=null?mv[1-i]:null)-(g?.vs[m.kind]||0)*(1-(m.pierce||0))+(m.td?M.shots.entry:0),.03,.96);
      const punish=m.punish&&s.pos==='range'&&(a.counter>0||whiff[i]||exposed[i]>0)?m.punish:null;if(punish)p=clamp(p+punish.land,.03,.96);
      if(m.kind==='strike'&&exposed[i])p=clamp(p+exposed[i],.03,.96);   // he overreached in his run
      if(jolt[i])p=clamp(p-jolt[i],.03,.96);                            // he was hit first and it is coming out crooked
      tire(i,m.cost);
      if(m.kind==='strike'&&s.pos==='range')a.streak=mv[i] in M.parry.fits?a.streak+1:Math.max(0,a.streak-1);
      const read=g?.parry&&m.kind==='strike';
      if(read){                          // the parry is settled once, before the strike
        if(parried(i,mv[i])){a.counter=0;busy=true;continue}
        p=clamp(p+M.parry.open,.03,.96);
      }
      // One punch, two targets: the fighter decides as he throws it
      const zone=m.kind==='strike'&&s.pos==='range'&&M.types.punch.slots&&M.target.hit[mv[i]]?aimAt(s,i,g,mv[i]):null,use=zone==='body'?{...m,area:'body',ko:0,dmg:m.dmg*M.target.out*(m.bodyOut||1),pose:'bodyPunch',hit:M.target.hit[mv[i]],miss:M.target.miss,target:'body'}:zone?{...m,target:'head'}:m;
      if(zone==='body')p=clamp(p+M.target.land,.03,.96);
      const riposte=m.kind==='strike'&&s.pos==='range'&&a.counter>0;
      if(m.kind==='strike'||m.kind==='grapple')a.counter=0;     // one try, used whether it lands or not
      const slip=rnd(s),ok=slip<p,up=m.kind==='strike'&&s.top==null;   // slip: this strike's timing. Small is early
      const miss=ok?0:(slip-p)/(1-p),c=ok?slip/p:miss;
      const walk=up&&!acted[1-i]&&!df[1-i]&&M.moves[mv[1-i]].kind==='strike';
      if(m.kind==='strike'){
        if(!read)cur(a).thrown++;
        if(s.pos==='range'&&rnd(s)<R.foulRate){foul(i);busy=true;continue}
        const ranged=s.pos==='range';
        if(!ok){say(pick(s,use.miss),i,'miss',use.pose,{target:use.target,...(punish&&{punish:true})});if(ranged)whiff[1-i]=true}
        else{busy=true;if(up)jolt[1-i]=clamp((1-slip/p)*impact(a,m)*m.dmg*M.strike.jolt,0,M.strike.joltMax);hurt(i,up?{...use,clean:slip/p,walk}:{...use,c},g,(walk?M.strike.walk:1)*(ranged?M.flow.dmg:1)*(riposte?M.parry.counter.out:1)*(punish?punish.out:1)*(a.sigs?.includes(mv[i])?M.signature.out:1))}
        if(ranged)run(i,ok,g,acted,exposed);
        else{shift(i,m,ok,c,floor);if(s.top===i&&['gnp','rain'].includes(mv[i]))matFlurry(i,m,g,ok)}
      }else if(m.kind==='grapple'){
        if(m.td)cur(a).tdAttempts++;
        if(!ok){if(m.td)a.shy=M.shots.shy;shift(i,m,false,miss,floor);say(pick(s,m.miss)+after(i,m,false,miss,floor),i,'miss',m.pose);continue}
        if(m.td){                        // in on the legs. Now the other man gets to answer
          busy=true;s.shot={by:i,id:mv[i],call:[null,null],deep:1-slip/p};s.shot.call[i]=answerShot(s,i);s.shot.call[1-i]=answerShot(s,1-i);
          say(sig(a,mv[i])+pick(s,M.shots.in[s.pos])+(s.shot.deep>.78?' '+pick(s,M.drive.say.deep):s.shot.deep<.22?' '+pick(s,M.drive.say[s.pos==='clinch'?'loose':'shallow']):''),i,'move',m.pose,{stage:'in',deep:+s.shot.deep.toFixed(2)});continue;
        }
        busy=true;const [pos,w]=m.to;s.pos=pos;s.top=w==='me'?i:w==='you'?1-i:null;
        if(m.slam){const x=m.slam*(.7+rnd(s)*.6)*(.5+M.mix(a,'pow')/160);d.body=clamp(d.body-x,1,100);cur(a).dmg+=x;cur(a).slams++}
        shift(i,m,true,c,floor);say(sig(a,mv[i])+pick(s,m.hit)+after(i,m,true,c,floor),i,'move');
      }else{
        cur(a).subs++;
        if(m.finisher){                                           // nothing to fight: it is over
          if(s.pos==='clinch'){s.pos='guard';s.top=i}
          s.sub={n:++s.locks,by:i,id:mv[i],grip:100};say(sig(a,mv[i])+pick(s,m.hit),i,'big');say('{d} TAPS! {a} gets it done with the '+m.name+'!',i,'end');end(i,'Submission',m.name);continue
        }
        if(!ok){say(pick(s,m.miss),i,'miss');continue}
        busy=true;s.sub={n:++s.locks,by:i,id:mv[i],grip:32+Math.round(16*(1-c))};say(sig(a,mv[i])+pick(s,m.hit),i,'big');
      }
    }
    s.stall=s.pos==='range'||busy?0:s.stall+1;
  }

  // Both answers are in. Settle the takedown
  function contest(T){
    const i=T.by,a=s.f[i],d=s.f[1-i],m=M.moves[T.id],[A,D]=[T.call[i],T.call[1-i]],atk=M.shots.attack[A],def=M.shots.defend[D],from=s.pos;
    for(const k of [i,1-i])credit(s.f[k],shotGrade(s,k,T.call[k]),T.manual?.[k]?1:M.decide.auto);
    const p=shotOdds(s,A,D),x=i;s.shot=null;s.stall=0;tire(i,atk.cost);tire(1-i,def.cost);
    const stop=from==='clinch'?'trip':'takedown',edge=hips(d,{tdd:1})-shove(a);
    // One struggle. won: 0 he ran straight through him, 1 he only just got there. lost: the same for the man defending
    const roll=rnd(s),won=roll/p,lost=1-(roll-p)/(1-p),power=(.5+blend(a,{tpw:1})/160);
    if(roll<p){
      if(D==='roll'&&1-won<clamp(.30+(blend(d,{gdf:1})-blend(a,{gof:1}))/120,.08,.7)){s.pos='guard';s.top=1-i;pin(46,.2);say(pick(s,M.shots.scramble),x,'big',null,{action:T.id,stage:'finish'});return}
      s.pos=A==='lift'?'side':m.to[0];s.top=i;pin(38+34*(1-won),.4);cur(a).td++;a.shy=0;
      const bet=a.gamble&&a.sigs?.includes(T.id),slam=Math.max(m.slam||0,atk.slam||0)*(bet?2:1);
      if(slam){const h=slam*(1.35-.7*won)*power;d.body=clamp(d.body-h,1,100);cur(a).dmg+=h;cur(a).slams++}
      say(sig(a,T.id)+(A==='lift'&&!m.slam?'{a} lifts {d} up and DUMPS him!':pick(s,m.hit)),x,'move',m.pose,{action:T.id,stage:'finish',force:+(power*(1.3-.6*won)).toFixed(2)});return;
    }
    a.shy=M.shots.shy;tire(i,a.gamble&&a.sigs?.includes(T.id)?26:3);      // Double or Nothing: this is the nothing
    if(D==='neck'){s.pos='guard';s.top=i;s.sub={n:++s.locks,by:1-i,id:'guillotine',grip:34+Math.round(rnd(s)*14)};cur(d).subs++;say(pick(s,M.shots.stop.neck),x,'big',null,{action:T.id,stage:'finish'});return}
    if(D==='sprawl'&&from==='range'&&lost<clamp(.07+edge/160,0,.35)){s.pos='back';s.top=1-i;pin(50+20*lost,0);say(pick(s,M.shots.spin),x,'big',null,{action:stop,stage:'stop'});return}
    if(D==='whizzer')s.pos='clinch';else if(from==='clinch')s.pos='range';
    if(D==='knee'){say('{d} stops the shot!',x,'miss',null,{action:stop,stage:'stop'});cur(d).thrown++;s.pos='clinch';
      hurt(1-i,{...M.moves.knee,area:'head',dmg:12,ko:.15,clean:clamp(lost,0,1),hit:['{a} meets the shot with a KNEE!','Knee up the middle from {a}! {d} ran right into it!'],extra:{action:'knee'}},null,1);return}
    say(pick(s,M.shots.stop[D]),x,'miss',null,{action:stop,stage:'stop'});
  }

  // Ground punches are real independent attempts, not a multiplied stat.
  function matFlurry(i,m,g,landed){
    const a=s.f[i],d=s.f[1-i],key=mv[i];
    const max=a.order?.matRepeat||a.stam<25?0:key==='rain'&&a.stam>55?2:1;
    for(let n=1;n<=max&&s.phase==='fight'&&s.top===i&&!s.sub;n++){
      if(rnd(s)>(landed?.85:.55)*(g?.vs.strike>.15?.6:1))break;
      tire(i,m.cost*.55);cur(a).thrown++;
      const q=clamp(odds(s,i,key,mv[1-i])-(g?.vs.strike||0)-.10*n,.04,.92),u=rnd(s);landed=u<q;
      if(landed)hurt(i,{...m,c:u/q,dmg:m.dmg*.48,hit:['{a} fires another short punch.'],extra:{flow:n,volley:true}},g);
      else say('{d} blocks the follow-up.',i,'miss',m.pose,{flow:n,volley:true});
    }
  }

  // FLOW: strike after strike until the fighter stops himself, runs into something or the position changes
  function run(i,hit,g,acted,exposed){
    const a=s.f[i],F=M.flow;let landed=+hit;
    for(let n=1;n<F.max&&s.phase==='fight'&&s.pos==='range';n++){
      const last=mv[i],k=follow(s,i,{last,hit,n,guard:g,waiting:!acted[1-i]});
      if(!k)break;
      const m=M.moves[k],d=s.f[1-i],link=F.after[last]?.[k]??F.none;
      mv[i]=k;tire(i,m.cost);
      let p=odds(s,i,k)-(g?.vs.strike||0)*(1-(m.pierce||0))+(link-1)*F.fit;
      if(iq(s,1-i))p-=F.read*n+(k===last?F.again:0);
      const zone=M.target.hit[k]?aimAt(s,i,g,k):null,name=m.name.toLowerCase();if(zone==='body')p+=M.target.land;
      p=clamp(p,.03,.96);const slip=rnd(s),ok=slip<p,fill=t=>{t=t.replace('{m}',name);return t[0].toUpperCase()+t.slice(1)},extra={flow:n,link};
      const use={...m,ko:m.ko*F.ko,...(zone==='body'?{area:'body',ko:0,dmg:m.dmg*M.target.out*(m.bodyOut||1),pose:'bodyPunch'}:{}),target:zone||undefined,extra,clean:slip/p,
        hit:(zone==='body'&&hit?F.body:!hit?(zone==='body'?M.target.hit[k]:m.hit):n>1?F.hit2:F.hit1).map(fill)};
      cur(a).thrown++;
      if(ok){landed++;hurt(i,use,g,F.dmg*(hit?F.out:1)*(a.sigs?.includes(k)?M.signature.out:1))}
      else{say(fill(pick(s,F.short)),i,'miss',use.pose,{target:use.target,...extra});exposed[1-i]=F.expose}
      hit=ok;
    }
    cur(a).combo=Math.max(cur(a).combo||0,landed);
  }

  // Fighter i throws k at someone looking to parry. True if it is parried. Emits its own event either way.
  function parried(i,k){
    const a=s.f[i],d=s.f[1-i],P=M.parry,fits=k in P.fits;
    const c=fits?clamp(P.base+P.fits[k]+(d.def-a.psp)/130-(d.stun?.2:0)-(100-d.stam)/400,.05,.8):0;
    const ok=rnd(s)<c,line=(t,r)=>say(t.replace('{m}',M.moves[k].name.toLowerCase()),1-i,'parry','block',{parry:r,versus:k});
    cur(a).thrown++;                                            // counted before the event so the board matches it
    if(!ok){line(fits?pick(s,P.lose):'{a} is looking to parry a punch, and here comes something else.','fail');return false}
    cur(d).parries++;d.counter=P.counter.turns;a.streak=0;tire(i,P.tax);
    line(pick(s,P.win),'success');return true;
  }

  function hurt(i,m,g,boost=1){
    const a=s.f[i],d=s.f[1-i];
    const up=s.top==null,c=m.clean??m.c??rnd(s),flush=M.strike.clean[0]-M.strike.clean[1]*c;    // c: 0 is dead centre, 1 barely touched him
    const dmg=m.dmg*(up?M.strike.hurt:.42)*flush*(up?impact(a,m):1-M.strike.mass+M.strike.mass*powerOf(a,m)/80)*(.55+.45*a.stam/100)*(g?1-(1-g.soak)*(1-(m.pierce||0)):1)*M.tempos[a.plan.tempo].out*(a.order?.out||1)*(1+(M.hidden(a,'agg')-50)/M.checks.force)*boost;
    d[m.area]=clamp(d[m.area]-dmg,0,100);
    if(closer(a)&&s.top===i)d.body=clamp(d.body-dmg*M.closing.grind,1,100);      // everything he does on top leans on the ribs
    if(m.area==='body')tire(1-i,dmg*.5*(m.drain||1));
    if(m.shot&&s.pos==='range')a.shot=2;
    cur(a).dmg+=dmg;cur(a).landed++;cur(a)[s.top!=null?'matHits':s.pos==='clinch'?'clinchHits':'rangeHits']++;if(HABIT[m.id]==='kicks')cur(a).kicks++;
    if(m.target==='body')cur(a).body++;
    const W=M.strike.say,why=m.clean==null?null:c<.12&&m.dmg>5?'flush':c>.86?'graze':m.walk&&c<.6?'walk':c<.35&&speedOf(a,m)>d.def+14&&!m.extra?.flow?'fast':null;
    say(sig(a,m.id)+pick(s,m.hit)+(why?' '+pick(s,why==='flush'&&m.area!=='head'?W.low:W[why]):''),i,m.dmg>=10?'big':'hit',m.pose,{target:m.target,...m.extra,clean:+(1-c).toFixed(2)});
    const standing=s.top==null;
    if(m.area==='head'&&standing&&m.ko){
      const k=m.ko*M.strike.drop*impact(a,m)**M.strike.ko*(1+(100-d.head)/45)*(1.8-d.chin/100)*(g?.35:1)*(d.stun?1.7:1);
      if(c<k){                                                 // the cleanest shots are the ones that put him down
        cur(a).kd++;
        if(d.head<30||c<k*m.ko*.9){d.head=0;say('{d} is OUT! It is all over!',i,'end');return end(i,'KO',m.name)}
        d.stun=2;s.pos='guard';s.top=i;say('{d} is DOWN! {a} follows to the mat!',i,'big');return;
      }
    }
    if(d.head<=0||(s.top===i&&d.stun&&d.head<40)){say('The referee jumps in! No answer coming back.',i,'end');return end(i,'TKO',m.name)}
    if(d.body<=0){say('{d} folds over, clutching the ribs. It is stopped!',i,'end');return end(i,'TKO','Body work')}
    if(d.legs<=0){say('{d} cannot stand on that leg. It is stopped!',i,'end');return end(i,'TKO','Leg kicks')}
    if(m.area==='head'&&!d.stun&&dmg>5&&c<M.strike.rock){d.stun=2;say('{d} is rocked!',i,'big')}
  }

  function foul(i){
    const a=s.f[i];a.fouls++;fouled=1-i;
    const what=pick(s,['an eye poke','a low blow']);
    s.f[1-i].stam=clamp(s.f[1-i].stam+12,0,100);
    if(a.fouls>=R.foulDQAt){say('Another foul from {a}: '+what+'. That is a disqualification!',i,'end');return end(1-i,'DQ','Repeated fouls')}
    if(a.fouls>=R.foulPointAt){cur(a).points++;say('Time! '+what[0].toUpperCase()+what.slice(1)+' from {a}. The referee takes a point.',i,'ref')}
    else say('Time! '+what[0].toUpperCase()+what.slice(1)+' from {a}. Hard warning. {d} takes a moment.',i,'ref');
  }

  function lock(){
    const b=s.sub.by,d=1-b,A=M.moves[mv[b]],B=M.moves[mv[d]],hold=M.moves[s.sub.id].name;
    s.stall=0;
    if(A.finisher){s.sub.id=mv[b];s.sub.grip=100;cur(s.f[b]).subs++;say(sig(s.f[b],mv[b])+pick(s,A.hit),b,'big');say('{d} TAPS! {a} gets it done with the '+A.name+'!',b,'end');return end(b,'Submission',A.name)}
    if(B.tap){say(B.say,d,'end');return end(b,'Submission',hold)}
    if(A.release){s.sub=null;say(A.say,b,'move');return}
    const [dA,dB]=tug(s,mv[b],mv[d],.9+rnd(s)*.2);              // strength and what each man chose. Only a little is timing
    tire(b,A.cost);tire(d,B.cost);
    if(closer(s.f[b])){const y=s.f[d],at=y.body;y.body=clamp(y.body-M.closing.wring*(dA/20),Math.min(at,1),100)}      // his holds wring the body even when they fail
    s.sub.grip=clamp(Math.round(s.sub.grip+(dA+dB)*M.checks.grip),0,100);
    say(A.say,b,'move');say(B.say+(dB>0?' It only sinks deeper.':''),d,'move');
    if(s.sub.grip>=100){say('{d} TAPS! {a} gets it done with the '+hold.toLowerCase()+'!',b,'end');return end(b,'Submission',hold)}
    if(s.sub.grip<=0){
      s.sub=null;
      if(s.top===d&&s.pos==='guard'){}else{s.pos='guard';s.top=b}
      say('{a} is free!',d,'big');
    }
  }

  function bell(){
    if(s.shot){say(M.shots.bell,s.shot.by,'info');s.shot=null}
    say(s.sub?'Saved by the bell! The round ends with the hold still locked.':'The horn sounds. End of round '+s.round+'.',s.sub?1-s.sub.by:0,'bell');
    s.sub=null;score(s);
    if(s.round>=s.rounds)decide(s);else s.phase='plan';
  }
}

// 10-point must: damage first, then grappling impact, control only as a tiebreak-sized nudge
function score(s){
  const v=s.f.map(f=>{const r=cur(f);const J=M.judging;return r.dmg+r.kd*J.kd+r.td*J.td+r.subs*J.sub+r.ctrl/J.ctrlSecs});
  s.cards.forEach(c=>{
    const diff=v[0]-v[1]+(rnd(s)-.5)*M.judging.noise,w=diff>=0?0:1,r=[10,10];
    r[1-w]=Math.abs(diff)>42?8:9;
    c.push(r.map((x,i)=>x-cur(s.f[i]).points));
  });
}
function decide(s){
  const t=s.cards.map(c=>c.reduce((a,r)=>[a[0]+r[0],a[1]+r[1]],[0,0]));
  const n=[t.filter(x=>x[0]>x[1]).length,t.filter(x=>x[1]>x[0]).length],e=3-n[0]-n[1];
  const w=n[0]>=2?0:n[1]>=2?1:null;
  const kind=w==null?(e===3?'Unanimous':e===2?'Majority':'Split')+' draw':(n[w]===3?'Unanimous':e?'Majority':'Split')+' decision';
  s.phase='over';s.result={winner:w,method:kind,detail:t.map(x=>x.join('-')).join(', '),totals:t,round:s.round,time:R.roundSecs};
}
// Plans are {area,tempo}. Starts the next round and returns the opening call.
function startRound(s,p0,p1){
  if(s.phase!=='plan')return null;
  s.round++;
  [p0,p1].forEach((p,i)=>{
    const f=s.f[i];f.plan={...p};f.stun=0;f.counter=f.streak=f.shot=0;f.order=null;f.switches=M.calls.switches;f.rs.push(blankRound());
    if(s.round>1){f.stam=clamp(f.stam+24+f.car/5-(M.hidden(f,'fat')-50)*.1,0,100);for(const z of ['head','body'])f[z]=clamp(f[z]+4,0,100)}
  });
  [p0,p1].forEach((p,i)=>credit(s.f[i],planGrade(s,i,p,i?p0:p1),1));
  s.cue=[null,null];s.asked=[{},{}];s.lastAsk=[-9,-9];s.asks=[{all:0,small:0},{all:0,small:0}];s.n=0;setEdge(s);
  s.mat=null;delete s.mats;s.g=null;s.shot=null;s.clock=R.roundSecs;s.pos='range';s.top=null;s.sub=null;s.stall=0;s.phase='fight';
  const n=i=>s.f[i].name.split(' ').pop(),w=s.edge;
  return w==null?M.openers.same[p0.area]:M.openers[s.f[w].plan.area].replaceAll('{a}',n(w)).replaceAll('{d}',n(1-w));
}
function setEdge(s){const [p,q]=s.f.map(f=>f.plan.area);s.edge=M.areas[p].beats===q?0:M.areas[q].beats===p?1:null}

// THE TAKEDOWN FIGHT. Half the rating the engine stages this fight with, half the fighter's own number, so a man with
// great takedown defense is hard to put down whatever his overall is
const blend=(f,w)=>Object.entries(w).reduce((t,[k,x])=>t+x*(M.mix(f,k)+(f.raw?M.mix(f.raw,k):M.mix(f,k)))/2,0);
const shotWays=(s,i)=>s.shot.by===i?Object.keys(M.shots.attack):Object.keys(M.shots.defend).filter(k=>k!=='neck'||M.moves.guillotine&&M.knows(s.f[i],'guillotine'));
function shotOdds(s,A,D){                                         // finish chance once he is on the hips
  const S=M.shots,i=s.shot.by,a=s.f[i],d=s.f[1-i];
  const read=clamp(S.base+S.attack[A].add+S.defend[D].add+S.edge[A][D]+((s.shot.deep??.5)-.5)*M.drive.deep,.05,.95);
  return clamp(curve(read,(shove(a)-hips(d,S.defend[D].skill))*M.drive.grip)+(d.stun?.16:0)-(a.stun?.12:0)-(100-a.legs)/900
    +(a.sigs?.includes(s.shot.id)?M.signature.land:0)+(a.game-d.game)*M.weights.player*M.scale.player+planMod(s,i,s.shot.id,M.moves[s.shot.id])*.6,.04,.95);
}
// What the fighter does on his own. The shooter goes first, so a clear-headed defender can read him
function answerShot(s,i){
  const at=s.shot.by===i,T=at?M.shots.attack:M.shots.defend,sharp=iq(s,i),f=s.f[i];
  const w=shotWays(s,i).map(k=>{
    const c=at?shotOdds(s,k,'sprawl')-M.shots.edge[k].sprawl:1-shotOdds(s,sharp?s.shot.call[1-i]:'drive',k)+(sharp?0:M.shots.edge.drive[k]);
    return [k,T[k].w*Math.exp(c*(sharp?6:3))*(k==='lift'&&f.stam<35?.3:1)*(k==='knee'?2**((M.tend(f,'power')-60)/30):k==='neck'?2**((M.tend(f,'subs')-50)/30):1)]});
  let r=rnd(s)*w.reduce((t,x)=>t+x[1],0);for(const [k,v] of w)if((r-=v)<=0)return k;return w[0][0];
}
// -1 to 1: how good an answer was against what the other man was doing
function shotGrade(s,i,pick){
  const at=s.shot.by===i,o=s.shot.call[1-i],v=shotWays(s,i).map(k=>[k,at?shotOdds(s,k,o):1-shotOdds(s,o,k)]),x=v.map(q=>q[1]),mean=x.reduce((t,q)=>t+q)/x.length;
  return clamp(((v.find(q=>q[0]===pick)?.[1]??mean)-mean)/.13,-1,1);
}
// The question for the player, shaped like the ground prompts. Null when he has answered enough this round
// i: whose question it is. duel: the other man is a person choosing at the same moment, so there is nothing to read yet
const SECRET='They are choosing right now too.';
function shotPrompt(s,i=0,duel=false){
  if(!s.shot||(s.asks[i].shots||0)>=M.shots.asks)return null;
  const at=s.shot.by===i,T=at?M.shots.attack:M.shots.defend,o=duel?{cue:SECRET}:(at?M.shots.defend:M.shots.attack)[s.shot.call[1-i]],n=s.f[1-i].name.split(' ').pop();
  return {mat:true,shot:true,title:at?(s.shot.deep>.7?'You are deep on the hips!':s.shot.deep<.3?(s.pos==='clinch'?'Your grip is loose!':'You only have one leg!'):'You are in on the takedown!'):n+(s.shot.deep>.7?' is deep on your hips!':s.shot.deep<.3?(s.pos==='clinch'?' has a loose grip!':' only has one leg!'):s.pos==='clinch'?' has your hips!':' is in on your legs!'),cue:o.cue,
    options:shotWays(s,i).map(id=>({id,name:T[id].name,kind:'grapple',hint:T[id].hint,net:-Math.round(gasCost(s,s.f[i],T[id].cost,1))}))};
}
function shotCall(s,pick,i=0){s.asks[i].shots=(s.asks[i].shots||0)+1;if(pick&&shotWays(s,i).includes(pick)){s.shot.call[i]=pick;s.shot.manual={...s.shot.manual,[i]:true}}}
// DECISIONS
const swing=(s,i)=>{const v=s.f.map(f=>f.rs.reduce((t,r)=>t+r.dmg+r.kd*14+r.td*3+r.ctrl/30,0));return v[i]-v[1-i]};
// The call fighter i has to make right now, or null
function moment(s,i){
  const id=s.cue[i];if(!id||s.phase!=='fight')return null;
  const m=M.moments[id];
  if(!m.repeat&&(s.asked[i][id]||s.n-s.lastAsk[i]<=M.calls.gap||s.f[i].order))return null;
  const d=s.f[1-i],leg=d.legs<d.body,ok=legal(s,i);
  const fill=t=>t.replace('{d}',d.name.split(' ').pop()).replace('{pos}',{guard:'the guard',side:'side control',mount:'full mount',back:'back control'}[s.pos]||'')
    .replace('{hold}',s.sub?M.moves[s.sub.id].name.toLowerCase():'').replace('{part}',leg?'legs':'body').replace('{verb}',leg?'are':'is');
  const options=Object.entries(m.options).filter(([,o])=>!(o.stand&&s.pos!=='range')&&!(o.ground&&s.top==null)&&!(o.move&&!ok.includes(o.move))).map(([k,o])=>k==='fire'&&ok.includes('overcounter')?{id:k,name:'Counter overhand',note:'What you drilled it for'}:({id:k,name:o.name,note:o.note}));
  return options.length>1?{id,title:fill(m.title),options}:null;
}
// Should this moment stop the fight for a person? About two a round: big ones first, one small one if it is quiet,
// and a third only when somebody is badly hurt.
function wants(s,i,m){
  const lv=M.moments[m.id].ask,n=s.asks[i],C=M.checks;
  if(!lv||s.asked[i]['ask-'+m.id+(s.sub?s.sub.n:'')])return false;
  // the second small one waits, so a big moment still has room
  if(lv==='small')return n.small<C.small&&n.all<C.perRound&&s.clock<=(n.all?C.smallFrom*.45:C.smallFrom);
  return n.all<C.perRound||(/^hurt/.test(m.id)&&n.all===C.perRound);
}
// Turn a call into an order. pick=null means no call was made: the fighter just follows the plan.
function choose(s,i,m,pick,manual=false){
  if(manual){s.asks[i].all++;if(M.moments[m.id].ask==='small')s.asks[i].small++;s.asked[i]['ask-'+m.id+(s.sub?s.sub.n:'')]=1}
  s.asked[i][m.id]=1;s.lastAsk[i]=s.n;s.cue[i]=null;
  if(!pick)return;
  const g=grade(s,i,m,pick);credit(s.f[i],g,manual?1:M.decide.auto);
  const o=M.moments[m.id].options[pick],f=s.f[i],d=s.f[1-i];
  const {n,move,pull={},land,open,out,gas,rest,beats,aim}=o,p={...pull};
  const weak=d.legs<d.body?'legs':'body',zone=o.zone||(aim&&weak==='body'?'body':undefined);
  if(aim&&weak==='body')for(const k of ['jab','cross',...M.types.punch.learned])p[k]=2;
  if(aim)for(const k in M.moves)if(M.moves[k].area===(d.legs<d.body?'legs':'body'))p[k]=aim;
  f.order={zone,id:pick,name:o.name,n,move:pick==='fire'&&legal(s,i).includes('overcounter')?'overcounter':move,pull:p,land,open,out,gas,rest,beats};
  f.stam=clamp(f.stam+(o.stam||0),0,100);
  if(pick==='time')f.stun=0;
  s.calls.push({who:i,manual,id:m.id,title:m.title,name:o.name,round:s.round,clock:s.clock,left:n,base:swing(s,i),grip:s.sub?.grip,good:0,grade:g});
  return g;
}
// DECISION QUALITY, -1 to 1. Judged on what the fighter could see when he chose, never on how the dice fell.
const credit=(f,g,w)=>{f.game=clamp(f.game*M.decide.keep+(g<0?g*M.decide.sting:g)*w*M.decide.step,-1,1)};   // sting: a bad call costs less than a good one earns
// How good one answer is, before comparing it with the others: your strength against his weakness, gas, score and danger
const VS={pow:'chin',str:'def',wre:'tdd',sub:'gdf',car:'car',def:'str',spd:'spd'};
function value(s,i,id,pick){
  const f=s.f[i],d=s.f[1-i],o=M.moments[id].options[pick],lead=clamp(swing(s,i)/14,-1,1),gas=clamp((f.stam-45)/25,-1,1),grip=s.sub?.grip;
  let v=(o.stat?clamp((M.mix(f,o.stat)-M.mix(d,VS[o.stat]))/28,-1,1):0)+Math.log(o.w)*.25;
  if((o.gas||1)>1.1||pick==='explode'||pick==='squeeze')v+=gas*(gas<0?1.1:.5);
  if((o.gas||1)<.9||(o.stam&&pick!=='time')||o.rest>=3)v-=gas*(gas<0?.9:.5);
  return v+({coast:lead*1.2,steal:-lead*.9,score:-lead*.4,
    squeeze:(grip-55)/40,adjust:(55-grip)/60,letgo:-1.2+(f.stam<12?1:0),explode:(grip-55)/45,peel:(60-grip)/60,
    swarm:(55-d.head)/60,pick:(d.head-45)/90,shell:(60-f.head)/60,swing:(f.head-55)/50,
    time:(75-f.stam)/40,wave:(f.stam-75)/60,pound:(60-d.head)/70,ride:lead*.5,wait:lead*.5,hammer:.3}[pick]||0);
}
function grade(s,i,m,pick){
  const v=m.options.map(o=>value(s,i,m.id,o.id)),lo=Math.min(...v),hi=Math.max(...v),mean=v.reduce((a,b)=>a+b)/v.length;
  return clamp((value(s,i,m.id,pick)-mean)/Math.max(.35,(hi-lo)/2),-1,1);     // close calls barely count
}
// A plan is good when it suits you, beats what he brought, and you have the gas for the pace
function planGrade(s,i,p,q){
  const A=M.areas,f=s.f[i],all=Object.keys(A).map(a=>fit(s,i,a)),own=(fit(s,i,p.area)-(all[0]+all[1]+all[2])/3)/22;
  const tri=A[p.area].beats===q.area?.55:A[q.area].beats===p.area?-.55:0,behind=s.round>1&&swing(s,i)<-6;
  const pace=p.tempo==='push'?(f.stam-62)/70+(behind?.25:0):p.tempo==='safe'?(52-f.stam)/70+(behind?-.25:0):.05;
  return clamp(clamp(own,-.7,.7)+tri+clamp(pace,-.4,.4),-1,1);
}
// What decided the fight, for corner i, in win-chance points around an even 50. start = before the bell, end = with decisions and the night
function breakdown(s,i=0){
  const w=s.why,k=i?-1:1,L=p=>M.logit(clamp(p,2,98)),pts={overall:M.chance(w.overall*k)-50,style:M.chance(w.style*k)-50,
    player:w.n?clamp(w.game/w.n/M.decide.great*M.weights.player,-25,25)*k:0,luck:w.luck/M.scale.luck*k};
  const sum=(...a)=>M.chance(a.reduce((t,x)=>t+L(50+x),0));
  return {...pts,start:sum(pts.overall,pts.style),end:sum(pts.overall,pts.style,pts.player,pts.luck)};
}
function chooseAI(s,i,m){
  const f=s.f[i],ahead=swing(s,i);
  const smart=iq(s,i);
  const w=m.options.map(({id})=>{const o=M.moments[m.id].options[id];let v=o.w*Math.exp(((o.stat?f[o.stat]:78)-78)/24);
    if((o.gas||1)>1.2&&f.stam<30)v*=.4;
    if(id==='coast')v*=ahead>8?2.5:.3;if(id==='steal')v*=ahead<0?2:.7;
    if(id==='squeeze'&&f.stam<20)v*=.5;if(id==='explode'&&s.sub?.grip>70)v*=2.5;
    v*=Math.exp(grade(s,i,m,id)*(smart?.9:.15));
    const h=o.tend?2**((M.tend(f,o.tend)-50)/M.checks.pull):1;
    return [id,smart?v**2*h**.4:v**.6*h**1.5]});
  let r=rnd(s)*w.reduce((t,x)=>t+x[1],0);
  for(const [k,v] of w)if((r-=v)<=0)return k;
  return w[0][0];
}
// Change the plan mid-round. Tempo is free, a new area uses up a switch. Returns the call for the log, or null.
function adjust(s,i,{area,tempo}){
  const f=s.f[i],n=f.name.split(' ').pop();
  if(i!==0&&tempo&&tempo!==f.plan.tempo){f.plan={...f.plan,tempo};return {safe:`${n} eases off the pace.`,normal:`${n} settles into a steady pace.`,push:`${n} steps on the gas!`}[tempo]}
  if(area&&area!==f.plan.area&&f.switches>0){
    credit(f,planGrade(s,i,{...f.plan,area},s.f[1-i].plan)-planGrade(s,i,f.plan,s.f[1-i].plan),M.decide.change);
    f.switches--;f.plan={...f.plan,area};setEdge(s);
    return {feet:`${n} wants this back on the feet.`,clinch:`${n} starts walking forward, looking to tie up.`,ground:`${n} is changing levels now, looking for the mat.`}[area]}
  return null;
}
// The AI rides a plan that works and leaves one that does not
function adjustAI(s,i){
  const f=s.f[i],o=s.f[1-i],r=cur(f),q=cur(o),down=q.dmg+q.kd*14-r.dmg-r.kd*14;
  if(f.stam<25&&f.plan.tempo!=='safe')return adjust(s,i,{tempo:'safe'});
  if(s.sub||s.n<4||s.clock<50)return null;
  if(f.switches&&(s.edge===1-i||down>12)&&rnd(s)<.04+M.hidden(f,'iq')/800){
    const area=Object.keys(M.areas).find(a=>M.areas[a].beats===o.plan.area);
    if(area!==f.plan.area&&fit(s,i,area)>-14)return adjust(s,i,{area});
  }
  if(down>14&&f.stam>50&&f.plan.tempo!=='push'&&rnd(s)<.15)return adjust(s,i,{tempo:'push'});
  return null;
}

// How a plan suits fighter i against this opponent. Above 0 is a stat advantage.
const fit=(s,i,area)=>Object.entries(M.areas[area].skill).reduce((t,[k,w])=>t+(M.mix(s.f[i],k)-M.mix(s.f[1-i],k))*w,0);
// Chance the AI picks each area. The UI shows this as the scouting read.
function lean(s,i){
  const f=s.f[i],o=s.f[1-i],won=s.round?s.cards.filter(c=>{const r=c[c.length-1];return r[i]>r[1-i]}).length>=2:null;
  const w={};let t=0;
  for(const a in M.areas){
    const T=k=>M.tend(f,k),like={feet:(T('jab')+T('power')+T('kicks'))/3,clinch:T('clinch'),ground:(T('shoot')+T('subs'))/2}[a];
    let v=Math.exp(fit(s,i,a)/16)*2**((like-50)/40);
    if(f.plan){if(a===f.plan.area)v*=won?1.7:.6;if(M.areas[a].beats===o.plan.area)v*=1+M.hidden(f,'iq')/140}
    t+=w[a]=v;
  }
  for(const a in w)w[a]/=t;
  return w;
}
function planAI(s,i){
  const w=lean(s,i),f=s.f[i],o=s.f[1-i];let r=rnd(s),area='feet';
  for(const a in w){area=a;if((r-=w[a])<=0)break}
  const lead=s.cards[0].reduce((t,c)=>t+c[i]-c[1-i],0),lastRd=s.round===s.rounds-1;
  let c=f.stam<40?[.65,.3,.05]:lead<0&&lastRd?[0,.25,.75]:lead>0&&lastRd?[.5,.4,.1]:o.head<45?[.1,.4,.5]:[.25,.5,.25];
  {const p=2**((M.hidden(f,'agg')-50)/30);c=[c[0]/p,c[1],c[2]*p];const t=c[0]+c[1]+c[2];c=c.map(x=>x/t)}
  r=rnd(s);
  return {area,tempo:r<c[0]?'safe':r<c[0]+c[1]?'normal':'push'};
}

// AI: score every legal move, then pick by weight. Style weights live on each fighter.
// Which habit a move belongs to
for(const k in M.moves)M.moves[k].id=k;
const HABIT={jab:'jab',cross:'power',hook:'power',elbow:'power',dirty:'power',gelbow:'power',upelbow:'power',rain:'finish',gnp:'agg',body:'body',knee:'body',legkick:'kicks',bodykick:'kicks',headkick:'kicks',
  takedown:'shoot',trip:'shoot',uppercut:'power',overhand:'power',backfist:'power',superman:'power',liver:'body',teep:'kicks',calfkick:'kicks',spinkick:'kicks',wheelkick:'kicks',questionkick:'kicks',flyknee:'kicks',single:'shoot',blast:'shoot',anklepick:'shoot',suplex:'shoot',slam:'shoot',hiptoss:'shoot',tieup:'clinch',breakoff:'scramble',getup:'scramble',turnin:'scramble',bridge:'scramble',reguard:'subs',takeback:'subs',parry:'parry'};
const habit=(f,k)=>{const h=M.moves[k].habit||HABIT[k]||HABIT[M.moves[k].base]||(M.moves[k].kind==='sub'?'subs':null);return h?2**((M.tend(f,h)-50)/M.checks.pull):1};
// The fight IQ check. Smarter fighters read the situation; tired or hurt fighters fall back on habit.
function iq(s,i){const f=s.f[i],q=M.checks.iq;return rnd(s)<clamp(q.base+(M.hidden(f,'iq')-q.at)/q.per-(f.stun?q.stun:0)-(f.stam<30?q.tired:0),.1,.92)}
function think(s,i){
  const f=s.f[i],O=f.order||{},d=s.f[1-i],tired=f.stam<30,T=M.tempos[f.plan.tempo],pull=M.pull[f.plan.area];
  {const k=legal(s,i).find(k=>M.moves[k].finisher);if(k)return k}          // he has been waiting for this
  if(O.move){const k=O.move;O.move=null;if(legal(s,i).includes(k))return k}
  if(s.sub){
    if(s.sub.by===i)return f.stam<12&&s.sub.grip<40?'letgo':rnd(s)<(s.sub.grip>60?.75:.5)?'squeeze':'adjust';
    return rnd(s)<(s.sub.grip>70?.6:.25)&&f.stam>15?'explode':'peel';
  }
  // Knowing more moves means more variety, not more of everything: each family shares its weight
  const here=legal(s,i),crowd=(set,base)=>Math.max(1,set.length/base)**.75,strikes=crowd(here.filter(k=>M.moves[k].kind==='strike'),s.pos==='range'?4:99),downs=crowd(here.filter(k=>M.moves[k].td),1);
  const sharp=iq(s,i);                                       // a clear head leans on the best options
  const w=legal(s,i).map(k=>{
    const m=M.moves[k];let v;
    if(m.kind==='defend')v=.28+(tired?.7:0)+(f.stun?.9:0)+(f.head<30?.25:0),v*=T.rest*(O.rest??1)*(m.parry?(f.def/80)**2*2.6:1)*(s.top==null?1:k==='control'?1+Math.max(0,55-matState(s).hold)/22:k==='fightarm'?1+Math.max(0,matState(s).hold-45)/30:1);
    else{
      v=odds(s,i,k)*(m.kind==='strike'?m.dmg/8*impact(f,m):m.kind==='sub'?1.5:1)*Math.sqrt(f.ai[m.kind]||1)*(pull[k]||1);
      if(m.kind==='strike')v*=(s.top==null?1.6:1.35)/strikes;else if(m.td)v*=.5/downs*clamp(1+(shove(f)-hips(d,{tdd:1}))/90,.45,1.6);      // no point getting there if he cannot finishelse if(k==='tieup')v*=.75;
      if(m.slam)v*=1+m.slam/12;
      if(s.top===i&&closer(f)&&!ready(s,i,f.sigs[0]))v*=m.kind==='strike'?M.closing.strike:m.kind==='sub'?M.closing.sub:.8;   // grinds first, resolves later
      if(tired)v*=8/(m.cost+6)*.8;
      if(m.area&&d[m.area]<35)v*=1.6;
      if(d.stun&&m.kind==='strike')v*=1.8;
      if(m.kind==='grapple'&&s.top===1-i)v*=1.8;
      if(f.streak>=2&&k in M.parry.fits)v*=M.parry.habit;
      if(m.punish)v*=f.counter?2.2:d.streak>1?1.3:.8;                 // saves it for the opening
      if(f.shy&&m.td)v*=.12;                                         // just got stuffed: sets it up again first
      if(f.shot&&m.td)v*=sharp?3.5:1.8;                              // the overhand was the bait
      if(m.shot&&f.plan.area==='ground')v*=sharp?7:4;
      if(f.counter&&m.kind==='strike')v*=2.5;
      if(f.sigs?.includes(k))v*=M.signature.love;
      if((m.td||k==='tieup')&&f.sigs?.some(z=>M.moves[z].finisher&&ready(s,i,z)))v*=6;      // he smells it: get hold of him
      if(sharp&&s.pos==='range')v*=M.flow.lead[k]||1;
      if(k==='getup')v*=1.5;
      if(k==='standup')v*=.1;
      if(k==='breakoff')v*=.5;
    }
    v*=O.pull?.[k]??O.pull?.[m.base]??1;
    v*=m.kind==='defend'&&!m.parry?2**((50-M.hidden(f,'agg'))/42):habit(f,k)**((O.pull?.[k]??O.pull?.[m.base])>1?.4:1);
    return [k,v**(sharp?1.9:1.2)];
  });
  let r=rnd(s)*w.reduce((a,x)=>a+x[1],0);
  for(const [k,v] of w)if((r-=v)<=0)return k;
  return w[0][0];
}
// FLOW, the decision. Returns the next strike, or null to stop. at: {last, hit, n strikes so far, guard, waiting}
function follow(s,i,at){
  const f=s.f[i],d=s.f[1-i],F=M.flow,O=f.order||{},sharp=iq(s,i),tired=f.stam<30;
  let go=F.go+(at.hit?F.hit:F.miss)+F.deep*(at.n-1)+(M.hidden(f,'agg')-50)/F.agg+F.tempo[f.plan.tempo]+(d.stun?F.hurt:0);
  if(O.rest!=null)go+=O.rest<1?.08:-.15;
  if(sharp){
    if(tired)go+=F.tired;
    if(at.guard||!at.hit&&at.waiting)go+=F.shut;else if(at.hit)go+=F.open;
  }else go+=(M.tend(f,'finish')-50)/400;
  if(f.stam<8||rnd(s)>=clamp(go,.03,.9))return null;
  const w=legal(s,i).filter(k=>M.moves[k].kind==='strike').map(k=>{
    const m=M.moves[k],fit=F.after[at.last]?.[k]??F.none;
    let v=odds(s,i,k)*(m.dmg/8)*impact(f,m)*(O.pull?.[k]??O.pull?.[m.base]??1)*(f.sigs?.includes(k)?M.signature.love:1);
    if(tired)v*=8/(m.cost+6);
    if(!sharp)return [k,(v*habit(f,k)**1.5*(k===at.last?1.5:1)*fit**.4)**1.2];
    if(m.punish)v*=.7;if(m.shot&&f.plan.area==='ground')v*=1.6;
    if(m.pierce&&at.guard)v*=1.6;
    v*=fit**1.6*habit(f,k)**.6;                                   // what the last strike set up comes first
    if(at.guard?.vs.strike>.1)v*=m.area==='head'&&!M.target.hit[k]?.5:m.area==='head'?1:1.8;   // hands up: go low
    if(m.area!=='head'&&d[m.area]<45)v*=1.6;                      // finish what is already failing
    if(d.stun)v*=m.area==='head'?1.7:.5;                          // hurt: stay on the head
    if(m.cost>=10&&!d.stun&&!at.hit)v*=.3;                        // no big swings off a miss
    return [k,v**1.7];
  });
  let r=rnd(s)*w.reduce((t,x)=>t+x[1],0);
  for(const [k,v] of w)if((r-=v)<=0)return k;
  return w[0][0];
}
M.STATE=20;                                   // bump with any change to saved fight state
function gasCost(s,f,c,mult){
  return c*(s.top==null ? .35 : s.sub ? 1 : .70)*M.tempos[f.plan.tempo].gas*mult*(1.5-f.car/125)*leak(s,f)*(1+(100-f.body)/220);
}
// Fighters with a good head hide what they are about to do. Fixed by the seed, so asking twice gives the same answer
const hidden=s=>{const a=M.hidden(s.f[0],'iq'),b=M.hidden(s.f[1],'iq');return ((s.seed>>>9)%100)/100<clamp((b-a*.5-12)/110,.05,.55)};
// What the player sees: who has control, where the weight is, what they seem to be doing, and his real chance with every option
function matPrompt(s,rival,i=0,duel=false){
  const r=role(s,i),was0=duel?s.mats?.[i]:s.mat,prev=was0?.role===r?was0:{},blind=duel||hidden(s),foe=blind?null:rival,enemy=M.moves[rival],f=s.f[i],top=s.top===i,g=matState(s),lock=!!s.sub;
  const cue=duel?SECRET:blind?'Hard to read. They give nothing away':({tap:'They’re tapping',adjust:'They’re changing the angle',squeeze:'They’re squeezing hard',letgo:'Their grip is slipping',peel:'They’re prying at your hands',explode:'They’re coiling for a burst',cover:'Their hands are high',fightarm:'They’re tying up your wrists',control:'They’re settling their weight',getup:'They’re building up to stand',sweep:'Their hips are loading under you',bridge:'They’re planting their feet to roll you',standup:'They’re backing away'})[rival]||
    ({strike:top?'An elbow is coming':'They’re posturing up to hit',sub:'They’re hunting a submission',grapple:top?'Their hips are moving':'Their weight comes forward'})[enemy.kind];
  const title=lock?M.moves[s.sub.id].name+' · '+(s.sub.by!==i?'Escape':'Finish')+' · '+s.sub.grip+'%':
    ({guard:'Guard',side:'Side control',mount:'Mount',back:'Back control'})[s.pos]+' · '+(top?'Top':'Bottom');
  const options=legal(s,i).filter(k=>k!=='tap').map(id=>{
    const m=M.moves[id],repeat=!lock&&prev.last===id&&m.kind!=='defend',gas=repeat?1.25:1,recovery=(m.rec||0)*f.car/75,net=Math.round(recovery-gasCost(s,f,m.cost||0,gas));
    let hint=({control:'Get heavier',cover:'Block shots',fightarm:'Make space',letgo:'Reset'})[id]||'',odd=null;
    if(m.finisher)hint='Ends it now';
    else if(lock&&!m.release){                                       // how far this moves the hold
      const other=foe?[foe]:s.sub.by===i?['peel','explode']:['squeeze','adjust'],mean=other.reduce((t,o)=>{const [x,y]=s.sub.by===i?tug(s,id,o):tug(s,o,id);return t+(M.moves[o].release?-s.sub.grip:M.moves[o].tap?100:(x+y)*M.checks.grip)},0)/other.length;
      const move=Math.round(clamp(mean,-s.sub.grip,100-s.sub.grip));hint='Hold '+(move>0?'+':'')+(move||0)+'%';
    }else if(m.acc!=null){
      const was=f.order;f.order={land:repeat?-.1:0};odd=Math.round(100*clamp(odds(s,i,id,foe)-(foe&&enemy.kind==='defend'?enemy.vs[m.kind]||0:0),.03,.96));f.order=was;
      hint=odd+'%'+(repeat?' · again':'');
    }
    return {id,name:m.name,kind:m.kind,repeat,setup:false,net,hint,odds:odd,order:{n:1,gas,matRepeat:repeat,land:repeat?-.1:0,open:repeat?.05:0}};
  });
  // Where the weight will be while he makes that move, when it can be seen coming
  const lean=lock||top?g.lean:foe?leaning(s,foe):g.lean;
  return {mat:true,title,cue,blind,options,opening:!lock&&g.flow?.who===i,role:r,...(lock?{}:{hold:Math.round(g.hold),lean:+lean.toFixed(2),top})};
}
function matStep(s,key,rival){
  const p=matPrompt(s,rival),o=p.options.find(x=>x.id===key);
  if(!o){if(legal(s,0).includes(key))return step(s,key,rival);throw Error('Invalid ground choice')}
  s.f[0].order=o.order;
  const events=step(s,key,rival);
  s.mat=s.phase==='fight'&&role(s,0)===p.role?{role:p.role,last:key}:null;
  return events;
}
// Two people on the mat. pick: what each chose, null for instinct. auto: what each fighter would do on his own
function matDuel(s,pick,auto,prompts){
  const key=pick.map((k,i)=>prompts[i].options.some(o=>o.id===k)?k:null);
  key.forEach((k,i)=>{if(k)s.f[i].order=prompts[i].options.find(o=>o.id===k).order});
  const events=step(s,key[0]||auto[0],key[1]||auto[1]);
  s.mats=[0,1].map(i=>key[i]&&s.phase==='fight'&&role(s,i)===prompts[i].role?{role:prompts[i].role,last:key[i]}:null);
  return events;
}
Object.assign(M,{matOdds,tug,matPrompt,matStep,matDuel,shotPrompt,shotCall,shotOdds,shotWays,answerShot});
Object.assign(M,{dive,shove,hips,flight,reaction,headStart,impact,create,role,legal,odds,step,startRound,fit,lean,planAI,think,moment,wants,choose,chooseAI,grade,planGrade,breakdown,follow,iq,adjust,adjustAI});
}

