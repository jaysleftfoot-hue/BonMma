// CAREER: pure rules, no DOM and no timers. Everything lives in the player's save as plain JSON.
// save.unlocked  guest fighter IDs won in career. Survives starting a new career.
// save.career    the current career, or null.
{
const M=globalThis.MMA,STATS=M.STATS;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),last=n=>n.split(' ').pop();
const template=id=>M.roster.find(f=>f.id===id)||(M.dom?.fighter.id===id?M.dom.fighter:null);

// Everyone on the roster, best hidden overall first. That makes Dom the champion.
const LADDER=[...M.roster.filter(f=>f.id!=='dom'),M.dom.fighter].sort((a,b)=>M.overall(b)-M.overall(a)).map(f=>f.id);
const START=69;                                     // a new career fighter's overall
const SESSIONS=3,SIG_WINS=2;                       // wins that open the one signature slot
const MOVE_SESSIONS=2;                             // camp sessions to learn a technique
const STYLES=[['Boxer','Boxing'],['Kickboxer','Boxing'],['Brawler','Boxing'],['Wrestler','Wrestling'],['Power wrestler','Wrestling'],['Submission','Jiu-jitsu'],['All-rounder','Jiu-jitsu']];

// DRILLS. up: ratings, iq / stamina: the two hidden stats career can train, heal: old damage
const drills={
 striking: {name:'Hands',          note:'Feet offense',        up:{str:1}},
 power:    {name:'Power',          note:'Harder shots',        up:{pow:1}},
 defence:  {name:'Head movement',  note:'Feet defense, speed', up:{def:1,spd:.6}},
 kicks:    {name:'Pads and shins', note:'Feet offense, speed', up:{str:.8,spd:.6}},
 wrestling:{name:'Takedowns',      note:'Takedowns, ground offense',up:{wre:1,gof:.6}},
 sprawl:   {name:'Sprawls',        note:'TD defense, ground defense',up:{tdd:1,gdf:.6}},
 combos:   {name:'Combinations',   note:'Fight IQ, feet offense',up:{str:.6},iq:3},
 subs:     {name:'Submissions',    note:'Jiu-jitsu',           up:{sub:1,gof:.3}},
 mat:      {name:'Rolling',        note:'Ground defense',      up:{gdf:1,sub:.4}},
 cardio:   {name:'Road work',      note:'Cardio, chin',        up:{car:1,chin:.4}},
 stamina:  {name:'Engine room',    note:'Tire slower',         stamina:5},
 film:     {name:'Film study',     note:'Fight IQ',            iq:5},
 recover:  {name:'Recover',        note:'Heal old damage',     heal:12},
};
// GYMS. level: how good a gym can make you, as an overall for your style. boost: drills it teaches better.
// join is paid once, dues at the start of every camp.
const gyms=[
 {id:'rec',   tier:0,name:'Bonnaroo Rec Center',    city:'Your hometown',   spec:'Everything, badly', join:0,dues:0,level:74,sessions:3,line:'The heavy bag is a duffel full of towels. It is free.',
  drills:['striking','defence','wrestling','sprawl','mat','cardio','recover'],boost:{},moves:['uppercut','overhand','single']},
 {id:'bell',  tier:1,name:'Second Bell Boxing',     city:'Detroit, USA',    spec:'Boxing',            join:900,dues:180,level:83,sessions:4,line:'The coach counts everything in jabs. Lunch is forty jabs.',
  drills:['striking','power','defence','combos','cardio','recover'],boost:{striking:1.4,defence:1.3},moves:['uppercut','upquick','upshovel','overloop']},
 {id:'shin',  tier:1,name:'Shin Street Kickboxing', city:'Rotterdam, NL',   spec:'Kickboxing',        join:900,dues:180,level:83,sessions:4,line:'Nobody here has felt their legs since 2019.',
  drills:['kicks','power','defence','cardio','recover'],boost:{kicks:1.5},moves:['teep','flyknee','upquick']},
 {id:'barn',  tier:1,name:'The Barn Wrestling Club',city:'Iowa, USA',       spec:'Wrestling',         join:900,dues:180,level:83,sessions:4,line:'It is an actual barn. The goat is undefeated.',
  drills:['wrestling','sprawl','power','cardio','recover'],boost:{wrestling:1.4,sprawl:1.3},moves:['overdrop','single','anklepick','slam']},
 {id:'open',  tier:1,name:'Open Mat Jiu-jitsu',     city:'Osaka, Japan',    spec:'Jiu-jitsu',         join:900,dues:180,level:83,sessions:4,line:'Above a karaoke bar. You will be choked to power ballads.',
  drills:['subs','mat','wrestling','cardio','recover'],boost:{subs:1.4,mat:1.4},moves:['armbarG','northsouth','darce']},
 {id:'gold',  tier:2,name:'Golden Era Boxing',      city:'Mexico City, MX', spec:'Boxing',            join:9000,dues:1600,level:91,sessions:4,line:'Six world champions trained here. Two of them still owe dues.',
  drills:['striking','power','defence','combos','film','stamina','cardio','recover'],boost:{striking:1.5,power:1.4,defence:1.3,combos:1.7},moves:['uppower','overcounter','upquick','upshovel']},
 {id:'tiger', tier:2,name:'Black Lotus Muay Thai',  city:'Bangkok, TH',     spec:'Kickboxing',        join:9000,dues:1600,level:91,sessions:4,line:'Training starts at five. So does the second training.',
  drills:['kicks','power','defence','combos','film','stamina','cardio','recover'],boost:{kicks:1.6,stamina:1.3},moves:['spinkick','questionkick','flyknee']},
 {id:'mount', tier:2,name:'Mountain Wrestling Camp',city:'Dagestan',        spec:'Wrestling',         join:9000,dues:1600,level:91,sessions:4,line:'You carry a teammate up the hill. Then he carries his opinion of you down.',
  drills:['wrestling','sprawl','power','film','stamina','cardio','recover'],boost:{wrestling:1.5,sprawl:1.4,stamina:1.3},moves:['blast','hiptoss','suplex']},
 {id:'river', tier:2,name:'River City Fight Team',  city:'Manaus, Brazil',  spec:'Jiu-jitsu',         join:9000,dues:1600,level:91,sessions:4,line:'Everybody smiles. Everybody is about to take your back.',
  drills:['subs','mat','wrestling','film','stamina','cardio','recover'],boost:{subs:1.5,mat:1.4},moves:['toehold','heelhook','twister']},
 {id:'elite', tier:3,name:'BonMMA Performance Center',city:'Las Vegas, USA',spec:'Everything',        join:40000,dues:6000,level:99,sessions:5,line:'There is a machine that tells you how tired you are. It is never wrong.',
  drills:['striking','kicks','power','defence','combos','wrestling','sprawl','subs','mat','film','stamina','cardio','recover'],boost:{film:1.4,stamina:1.4,recover:1.6,striking:1.2,wrestling:1.2,subs:1.2},moves:['wheelkick','suplex','gogoplata','twister','uppower','overcounter','heelhook']},
];
const gym=id=>gyms.find(g=>g.id===id);
// SPONSORS. The five banners over the cage. They pay per fight, scaled by hype, plus a bonus when the fight sells their thing.
const sponsors=[
 {id:'cheese',ad:0,name:'Cheesesnacks',            line:'Now with traces of cheese.',        hype:0, pay:300,bonus:350,goal:'Finish the fight',       test:(s,i)=>s.result.winner===i&&!s.result.totals},
 {id:'crabs', ad:4,name:'Crabs Tutoring',          line:'Tutoring done the Kentucky way.',   hype:0, pay:220,bonus:400,goal:'Win on the scorecards',  test:(s,i)=>s.result.winner===i&&!!s.result.totals,perk:'iq',perkNote:'+1 fight IQ a fight'},
 {id:'bows',  ad:1,name:'Bows Sock Co',            line:'Now 100% guaranteed less crust.',   hype:8, pay:280,bonus:320,goal:'Land 4 kicks',           test:(s,i)=>sum(s,i,'kicks')>=4},
 {id:'tyty',  ad:3,name:"Ty Ty's Famous Soul Food",line:'Famous on his street.',             hype:18,pay:360,bonus:300,goal:'Hear the final horn',    test:s=>!!s.result.totals,perk:'heal',perkNote:'Heals a little damage a fight'},
 {id:'dom',   ad:2,name:"Dom's Dinner Service",    line:'Delivery if Dom is up.',            hype:35,pay:650,bonus:600,goal:'Score 3 takedowns',      test:(s,i)=>sum(s,i,'td')>=3,perkNote:'Ends the night you beat Dom'},
];
const SPONSOR_SLOTS=2,SPONSOR_FIGHTS=3;
const sponsor=id=>sponsors.find(x=>x.id===id);
const sum=(s,i,k)=>s.f[i].rs.reduce((t,r)=>t+(r[k]||0),0);
const sponsorPay=(c,x)=>{const m=1+c.hype/55;return {pay:round(x.pay*m),bonus:round(x.bonus*m)}};
const round=n=>n>=10000?Math.round(n/500)*500:n>=1000?Math.round(n/50)*50:Math.round(n/10)*10;
// PURSES. Your deal follows your rank. A champion signs his own contract instead.
const deals=[
 {id:'title',  name:'Title shot',      show:26000,win:26000},
 {id:'contend',name:'Contender deal',  show:9000, win:9000, max:3},
 {id:'main',   name:'Main card deal',  show:2600, win:2600, max:6},
 {id:'under',  name:'Undercard deal',  show:550,  win:550,  max:10},
 {id:'prospect',name:'Prospect deal',  show:220,  win:220,  max:99},
];
const contracts=[
 {id:'steady',name:'Guaranteed money', fights:3,show:95000,win:35000,hype:0,   note:'The same big check every fight'},
 {id:'ppv',   name:'Pay-per-view cut', fights:3,show:45000,win:20000,hype:1900,note:'A smaller check plus a cut that grows with your hype'},
];
const TRAVEL=120;                                    // corner, flights, tape
function purse(c,o){
  if(c.belt){const k=contracts.find(k=>k.id===c.contract?.id)||contracts[0];return {name:k.name,show:round(k.show+k.hype*c.hype),win:k.win,finish:round(k.show*.3)}}
  const r=rank(c),d=o?.title?deals[0]:deals.slice(1).find(d=>r<=d.max);
  return {name:d.name,show:d.show,win:d.win,finish:round(d.show*.5)};
}
function signContract(c,id){if(!c.belt||c.bout||c.contract?.left>0||!contracts.some(k=>k.id===id))return false;c.contract={id,left:contracts.find(k=>k.id===id).fights};return true}
const needsContract=c=>c.belt&&!(c.contract?.left>0);
const sponsorOffers=c=>c.bout?[]:sponsors.filter(x=>x.hype<=c.hype&&!c.sponsors.some(y=>y.id===x.id)&&!(x.id==='dom'&&c.beatDom));
function signSponsor(c,id){
  if(c.sponsors.length>=SPONSOR_SLOTS||!sponsorOffers(c).some(x=>x.id===id))return false;
  c.sponsors.push({id,...sponsorPay(c,sponsor(id)),left:SPONSOR_FIGHTS});return true;
}
function dropSponsor(c,id){if(c.bout)return false;const n=c.sponsors.length;c.sponsors=c.sponsors.filter(x=>x.id!==id);return c.sponsors.length<n}
// Join pays the fee once. Changing gym always pays that gym's dues for this camp.
function gymCost(c,id){const g=gym(id);return (c.joined.includes(id)?0:g.join)+g.dues}
function changeGym(c,id){
  const g=gym(id);if(!g||c.bout||c.gym===id||c.money<gymCost(c,id))return false;
  c.money-=gymCost(c,id);if(!c.joined.includes(id))c.joined.push(id);
  c.gym=id;c.camp=Math.max(0,g.sessions+(c.extra||0)-c.did.length);return true;
}
// The ceiling: a gym can only build what it understands, and a style never outgrows its shape
const cap=(c,k,level=99)=>{const y=M.styles[c.me.style],i=STATS.indexOf(k);return clamp(level+y.lift+y.shape[i]+3,30,99)};
// Ratings before the style rework (career v1), used once to carry old training over
const OLD={vance:[87,80,58,45,74,76,72,78],brusk:[71,78,86,66,70,84,84,68],renn:[60,56,70,90,68,68,82,74],dunmo:[84,72,54,48,75,68,76,84],quill:[79,93,70,52,63,92,68,70],callo:[75,70,75,74,74,74,78,74],dom:[74,87,83,68,68,85,71,64]};
function migrate(c){
  const t=template(c.base),now=M.ratings(t.style,START);c.me.style=t.style;
  ['str','pow','wre','sub','def','chin','car','spd'].forEach((k,i)=>{now[k]=clamp(now[k]+clamp((c.stats?.[k]||0)-(OLD[c.base][i]-9),-5,40),10,cap(c,k))});
  c.stats=now;c.v=2;
}
const fresh=()=>({money:500,hype:0,gym:'rec',joined:['rec'],kit:[],learn:{},sponsors:[],contract:null,hidden:{iq:45,agg:50,fat:62},earned:{purse:0,sponsor:0},skid:0,beatDom:false,extra:0});
// v2 had no money or gyms: start with savings and hype that match the record so far
function addMoney(c){const f=fresh();for(const k in f)if(c[k]===undefined)c[k]=f[k];c.money+=c.rec[0]*350;c.hype=clamp(c.rec[0]*5-c.rec[1]*3,0,70);if(c.belt)c.money+=40000;c.v=3}
// LOADOUT. c.kit is everything learned. c.equip is what goes into the fight: two punches, two kicks. c.sig is the signature.
const known=c=>({sub:c.stats.sub,kit:c.kit});
const slotted=k=>['punch','kick'].includes(M.typeOf(k));
function equip(c,k){
  const t=M.typeOf(k);if(c.bout||!slotted(k)||!c.kit.includes(k))return false;
  const e=c.equip[t];if(e.includes(k))c.equip[t]=e.filter(x=>x!==k);else if(e.length<M.types[t].slots)e.push(k);else return false;
  return true;
}
// Moves of one type a signature can be built on
const sigMoves=(c,t)=>Object.keys(M.moves).filter(k=>M.typeOf(k)===t&&M.knows(known(c),k));
const sigOpen=c=>c.rec[0]>=SIG_WINS||!!c.sig;
function setSig(c,k,name){
  if(c.bout||!sigOpen(c))return false;
  if(!k){c.sig=null;return true}
  if(!sigMoves(c,M.typeOf(k)).includes(k))return false;
  c.sig={move:k,name:cleanName(name)||last(c.me.name)+' Special'};return true;
}
// v3 had three unnamed signature moves and no slots
function addSlots(c){c.equip={punch:[],kick:[]};for(const k of c.kit)if(slotted(k)&&c.equip[M.typeOf(k)].length<M.types[M.typeOf(k)].slots)c.equip[M.typeOf(k)].push(k);const k=(c.sigs||[]).find(k=>M.typeOf(k)&&M.knows(known(c),k));c.sig=k?{move:k,name:last(c.me.name)+' Special'}:null;delete c.sigs;c.v=4}

// Any older or damaged save becomes a valid one. Existing fields are kept.
function normalize(save){
  const s=save&&typeof save==='object'?save:{};
  s.rec=s.rec&&typeof s.rec==='object'?s.rec:{};
  s.unlocked=Array.isArray(s.unlocked)?[...new Set(s.unlocked.filter(x=>typeof x==='string'))]:[];
  const c=s.career;
  if(!c||typeof c!=='object'||![1,2,3,4].includes(c.v)||!c.me?.name||!template(c.base)||!Array.isArray(c.ladder)||!c.ladder.includes('me'))s.career=null;
  else{
    if(c.v===1)migrate(c);
    if(c.v===2)addMoney(c);
    if(!gym(c.gym))c.gym='rec';c.joined=[...new Set(['rec',...(c.joined||[])])].filter(gym);c.sponsors=(c.sponsors||[]).filter(x=>sponsor(x.id));// moves taken out of the game turn into their closest replacement
    {const swap={liver:'uppercut',backfist:'overhand',superman:'overhand',calfkick:'teep',onetwo:'uppercut',crossupper:'uppercut',jabover:'overhand'},sig={onetwo:'cross',crossupper:'uppercut',jabover:'overhand'};
     for(const t of ['punch','kick'])if(c.equip?.[t])c.equip[t]=c.equip[t].map(k=>swap[k]||k);if(sig[c.sig?.move])c.sig.move=sig[c.sig.move];c.kit=[...new Set((c.kit||[]).map(k=>swap[k]||k))].filter(k=>M.moves[k]?.tech);for(const k in c.learn||{})if(swap[k])delete c.learn[k]}
    if(!Number.isFinite(c.money))c.money=0;c.hype=clamp(+c.hype||0,0,100);
    // ratings added since this save was made start at the style's level
    {const base=M.ratings(c.me.style,START);for(const k of STATS)if(typeof c.stats[k]!=='number')c.stats[k]=base[k]}
    c.ladder=c.ladder.filter(id=>id==='me'||fighter(id));
    for(const id of LADDER)if(id!==c.base&&!c.ladder.includes(id))c.ladder.push(id);   // fighters added in later versions
    if(c.v===3)addSlots(c);
    for(const t of ['punch','kick'])c.equip[t]=[...new Set(c.equip?.[t]||[])].filter(k=>c.kit.includes(k)&&M.typeOf(k)===t).slice(0,M.types[t].slots);
    if(c.sig&&(!M.typeOf(c.sig.move)||!M.knows(known(c),c.sig.move)))c.sig=null;
    if(c.bout&&(!c.ladder.includes(c.bout.opp)||c.bout.s&&c.bout.s.v!==M.STATE))c.bout=null;
    if(c.pick&&!c.ladder.includes(c.pick))c.pick=null;
  }
  return s;
}
const cleanName=n=>String(n||'').replace(/[^\p{L}\p{N} .'-]/gu,'').replace(/\s+/g,' ').trim().slice(0,22);
// Any look on the roster can be worn with any style. Dom's look is locked until he is beaten.
const playable=save=>[...M.roster.filter(f=>f.id!=='dom').map(f=>f.id),'dom'].map(id=>({id,open:id!=='dom'||M.dom.available('career',save.unlocked)}));

function start(save,{base,name,style,nick}){
  const t=template(base);style=style||t?.style;
  if(!t||!M.styles[style]||!playable(save).some(p=>p.id===base&&p.open))return null;
  save.career={v:4,base,me:{name:cleanName(name)||t.name,nick:cleanName(nick)||'The Prospect',style},stats:M.ratings(style,START),wear:{head:0,body:0,legs:0},
    ladder:[...LADDER.filter(id=>id!==base),'me'],rec:[0,0,0],streak:0,belt:false,defenses:0,titles:0,h2h:{},log:[],equip:{punch:[],kick:[]},sig:null,camp:SESSIONS,did:[],pick:null,bout:null,...fresh()};
  save.career.pick=offers(save.career)[0].id;
  return save.career;
}
const rank=(c,id='me')=>c.ladder.indexOf(id);
const rankName=n=>n===0?'Champion':'#'+n;
// Full engine record for an opponent. The champion and defences get harder over time.
function fighter(id,c){
  const t=template(id);
  if(!t)return null;
  const f={...t,ai:{...t.ai}},more=c?.belt?Math.min(6,1+c.defenses):0;
  if(more)for(const k of STATS)f[k]=clamp(f[k]+more,10,99);
  return f;
}
function me(c){
  const t=template(c.base);
  return {id:'me',skin:t.skin,hair:t.hair,...c.stats,name:c.me.name,nick:c.me.nick,style:c.me.style,ai:{...M.styles[c.me.style].ai},rig:{skin:t.rig?.skin||c.base},sigs:c.sig?[c.sig.move]:[],sigName:c.sig?.name,
    kit:[...new Set([...c.kit.filter(k=>!slotted(k)),...c.equip.punch,...c.equip.kick,...(c.sig&&M.moves[c.sig.move].tech?[c.sig.move]:[])])],hidden:{...c.hidden},
    start:Object.fromEntries(['head','body','legs'].map(z=>[z,Math.round(100-c.wear[z])]))};
}
const isRival=(c,id)=>{const h=c.h2h[id];return !!h&&(h[1]>0||h[0]+h[1]+h[2]>1)};
// Up to three fights to choose from. A title shot needs #1, or #2 on a two-fight streak.
function offers(c){
  const r=rank(c),out=[];
  const put=i=>{const id=c.ladder[i];if(id&&id!=='me'&&!out.includes(id))out.push(id)};
  if(r===0)[1,2,3].forEach(put);
  else{
    if(r===1||(r===2&&c.streak>=2))put(0);
    for(let i=r-1;i>=1&&out.length<3;i--)put(i);
    for(let i=r+1;out.length<3&&i<c.ladder.length;i++)put(i);
    const rival=c.ladder.find((id,i)=>i>0&&id!=='me'&&isRival(c,id)&&c.h2h[id][1]>c.h2h[id][0]&&Math.abs(i-r)<=5);
    if(rival&&!out.includes(rival))out[2]=rival;
  }
  return out.map(id=>({id,rank:rank(c,id),title:r===0||rank(c,id)===0,rival:isRival(c,id)}));
}
// Points one session adds to a rating at the current gym, before the drill's own weight
function gain(c,k,drill){const g=gym(c.gym),room=cap(c,k,g.level)-c.stats[k];if(room<=0)return 0;return Math.min(room,(room>11?4:room>4?3:1.5)*(g.boost[drill]||1))}
// What a drill would do right now: {ok, why, text}
function preview(c,k){
  const d=drills[k],g=gym(c.gym);if(!d||!g.drills.includes(k))return {ok:false,why:'Not taught here'};
  if(d.heal){const w=Object.values(c.wear).some(v=>v>0);return {ok:w,why:w?'':'Nothing to heal',text:'heals '+Math.round(d.heal*(g.boost[k]||1))}}
  if(d.iq&&d.up){const n=Math.min(g.level-c.hidden.iq,d.iq*(g.boost[k]||1));if(n>=1)return {ok:true,text:'+'+Math.round(n)}}
  else if(d.iq){const n=Math.min(g.level-c.hidden.iq,d.iq*(g.boost[k]||1));return n>=1?{ok:true,text:'+'+Math.round(n)}:{ok:false,why:'Maxed here'}}
  if(d.stamina){const n=Math.min(c.hidden.fat-(100-g.level),d.stamina*(g.boost[k]||1));return n>=1?{ok:true,text:'+'+Math.round(n)}:{ok:false,why:'Maxed here'}}
  const lead=Object.keys(d.up)[0],n=gain(c,lead,k)*d.up[lead],any=Object.keys(d.up).some(s=>gain(c,s,k)>0);
  return any?{ok:true,text:n>=1?'+'+Math.round(n):'+1 on the side'}:{ok:false,why:'Maxed here'};
}
function train(c,k){
  if(c.camp<1||c.bout||!preview(c,k).ok)return false;
  const d=drills[k],g=gym(c.gym),b=g.boost[k]||1;
  if(d.heal)for(const z in c.wear)c.wear[z]=Math.max(0,c.wear[z]-d.heal*b);
  else if(d.iq&&!d.up)c.hidden.iq=Math.min(g.level,c.hidden.iq+d.iq*b);
  else if(d.stamina)c.hidden.fat=Math.max(100-g.level,c.hidden.fat-d.stamina*b);
  else{if(d.iq)c.hidden.iq=Math.max(c.hidden.iq,Math.min(g.level,c.hidden.iq+d.iq*b));for(const s in d.up)c.stats[s]+=gain(c,s,k)*d.up[s]}
  c.camp--;c.did.push(k);return true;
}
// Techniques taught here: {id, state: known | locked | ready, done, need, why}
const lessons=c=>gym(c.gym).moves.map(id=>{
  const need=M.subNeed[id],short=need&&c.stats.sub<need;
  return {id,done:c.learn[id]||0,need:MOVE_SESSIONS,state:c.kit.includes(id)?'known':short?'locked':'ready',why:short?'Needs jiu-jitsu '+need:''};
});
function learn(c,id){
  const l=lessons(c).find(l=>l.id===id);if(!l||l.state!=='ready'||c.camp<1||c.bout)return false;
  c.learn[id]=(c.learn[id]||0)+1;c.camp--;c.did.push('move');
  if(c.learn[id]>=MOVE_SESSIONS){delete c.learn[id];c.kit.push(id);if(slotted(id)&&c.equip[M.typeOf(id)].length<M.types[M.typeOf(id)].slots)c.equip[M.typeOf(id)].push(id)}
  return true;
}
// How a matchup looks on paper, in words only. The overall itself stays hidden.
function outlook(c,id){const p=M.expected(me(c),fighter(id,c));return p>62?'Favoured':p<20?'Big step up':p<40?'Underdog':'Even fight'}
// Sign the fight. bout.s holds the engine state between rounds, so a closed app resumes instead of losing the fight.
function book(c,seed){
  const o=offers(c).find(o=>o.id===c.pick);
  if(!o||c.bout||needsContract(c))return null;
  c.bout={opp:o.id,title:o.title,rival:o.rival,purse:purse(c,o),s:null};
  return M.create(me(c),fighter(o.id,c),o.title?5:3,seed);
}
// Apply a finished fight exactly once. A second call does nothing because the bout is gone.
function finish(save,s,corner=0,rnd=Math.random){
  const c=save.career;
  if(!c?.bout||s?.phase!=='over'||s.f[1-corner].id!==c.bout.opp||s.f[corner].id!=='me')return null;
  const {opp,title,rival}=c.bout,deal=c.bout.purse||purse(c,{title}),w=s.result.winner,res=w===corner?0:w==null?2:1,r0=rank(c),o0=rank(c,opp),wasChamp=c.belt;
  const h=c.h2h[opp]=c.h2h[opp]||[0,0,0];h[res]++;c.rec[res]++;
  // MONEY: the purse first, then the banners
  const pay=[],add=(label,amt,kind)=>{pay.push({label,amt});c.money+=amt;if(kind)c.earned[kind]+=amt};
  const finished=res===0&&!s.result.totals;
  add(deal.name+', show money',deal.show,'purse');
  if(res===0)add('Win bonus',deal.win,'purse');
  if(finished)add('Finish bonus',deal.finish,'purse');
  const move=(id,to)=>{c.ladder.splice(rank(c,id),1);c.ladder.splice(to,0,id)},news=[];
  if(res===0){
    c.streak++;
    if(o0<r0)move('me',o0);
    if(title&&!wasChamp){c.belt=true;c.contract=null;c.titles++;c.defenses=0;news.push('New champion!')}
    else if(wasChamp){c.defenses++;news.push('Title defence number '+c.defenses+'.')}
    if(rival)news.push('That one settles a score with '+last(s.f[1-corner].name)+'.');
  }else if(res===1){
    c.streak=0;
    if(wasChamp){c.belt=false;c.defenses=0;move(opp,0);news.push('You lose the belt.')}
    else if(o0>r0)move(opp,r0);
    else if(c.skid>0&&r0<c.ladder.length-1)move('me',r0+1);          // one loss to a better man costs nothing, two in a row do
    if(s.result.method==='KO'){c.stats.chin=Math.max(40,c.stats.chin-1);news.push('A clean knockout takes something out of your chin.')}
  }else c.streak=0;
  // Weeks off heal most of the damage. The rest comes to the next camp with you.
  for(const z in c.wear)c.wear[z]=clamp(Math.round(c.wear[z]*.4+(100-s.f[corner][z])*.32-6+(z==='head'&&res===1&&/KO/.test(s.result.method)?6:0)),0,35);
  const had=save.unlocked;
  save.unlocked=M.dom.afterFight({mode:'career',unlocked:had,fight:s,playerCorner:corner});
  if(save.unlocked.length>had.length)news.push('Dom is unlocked! You can now start a career as The Dinner Demolisher.');
  if(opp==='dom'&&res===0)c.beatDom=true;
  for(const y of c.sponsors){
    const x=sponsor(y.id),hit=x.test(s,corner);
    add(x.name,y.pay,'sponsor');if(hit)add(x.name+' bonus: '+x.goal.toLowerCase(),y.bonus,'sponsor');
    if(x.perk==='iq')c.hidden.iq=Math.min(90,c.hidden.iq+1);
    if(x.perk==='heal')c.mealHeal=true;
    if(--y.left<1)news.push('Your deal with '+x.name+' is up. They may want to renew.');
  }
  if(c.beatDom&&c.sponsors.some(y=>y.id==='dom'))news.push("Dom's Dinner Service has cancelled your account.");
  c.sponsors=c.sponsors.filter(y=>y.left>0&&!(y.id==='dom'&&c.beatDom));
  c.skid=res===1?c.skid+1:0;
  if(c.skid>=3&&c.sponsors.length){const y=c.sponsors.pop();news.push(sponsor(y.id).name+' pulls out after three straight losses.')}
  c.hype=clamp(c.hype+(res===0?6+(finished?4:0)+(rival?3:0)+(title?12:0):res===1?-6:1)+Math.min(4,sum(s,corner,'kd')+sum(s,corner,'slams')),0,100);
  add('Corner and travel',-TRAVEL);
  if(c.contract&&--c.contract.left<1&&c.belt)news.push('Your championship contract is up. Time to negotiate.');
  if(!c.belt)c.contract=null;
  // Next camp's dues come out now
  {const g=gym(c.gym);if(g.dues){if(c.money>=g.dues)add(g.name+' dues',-g.dues);else{c.gym='rec';news.push(`You cannot cover dues at ${g.name}. Back to the ${gym('rec').name} until you can.`)}}}
  c.money=Math.max(0,c.money);
  const open=c.rec[0]===SIG_WINS&&!c.sig;
  if(res===0&&open)news.push('Your signature slot is open. Build and name it in the Fighter tab.');
  // The rest of the division fights too: one neighbouring pair may swap, never the champion
  const i=2+Math.floor(rnd()*(c.ladder.length-2)),up=c.ladder[i-1],dn=c.ladder[i];
  if(dn&&up!=='me'&&dn!=='me'&&rnd()<.5){c.ladder[i-1]=dn;c.ladder[i]=up;news.push(`${last(fighter(dn).name)} beat ${last(fighter(up).name)} to take ${rankName(i-1)}.`)}
  c.log.unshift({opp:s.f[1-corner].name,res:'WLD'[res],method:s.result.method,round:s.result.round,title});c.log.length=Math.min(c.log.length,20);
  if(c.mealHeal){for(const z in c.wear)c.wear[z]=Math.max(0,c.wear[z]-5);delete c.mealHeal}
  c.extra=res===0&&rival?1:0;c.bout=null;c.did=[];c.camp=gym(c.gym).sessions+c.extra;c.pick=offers(c)[0]?.id||null;
  return {res,news,pay,total:pay.reduce((t,p)=>t+p.amt,0),from:r0,to:rank(c),title};
}
M.career={normalize,start,playable,STYLES,offers,fighter,me,train,preview,lessons,learn,equip,sigMoves,sigOpen,setSig,SIG_WINS,book,finish,rank,rankName,isRival,drills,gyms,gym,gymCost,changeGym,sponsors,sponsor,sponsorPay,sponsorOffers,signSponsor,dropSponsor,SPONSOR_SLOTS,SPONSOR_FIGHTS,contracts,signContract,needsContract,purse,template,gain,SESSIONS,MOVE_SESSIONS,TRAVEL,cap,outlook,cleanName};
}
