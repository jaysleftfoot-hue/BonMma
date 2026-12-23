// CAREER: pure rules, no DOM and no timers. Everything lives in the player's save as plain JSON.
// save.unlocked  guest fighter IDs won in career. Survives starting a new career.
// save.career    the current career, or null.
{
const M=globalThis.MMA,STATS=M.STATS;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),last=n=>n.split(' ').pop();
const template=id=>M.roster.find(f=>f.id===id)||(M.dom?.fighter.id===id?M.dom.fighter:null);

// Prospects below the main roster. like picks existing art and the style, ovr is the hidden overall.
const prospects=[
 {id:'p-hale', name:'Bix Hale',     nick:'Overtime',    like:'quill',ovr:79},
 {id:'p-soto', name:'Nico Soto',    nick:'Half Step',   like:'dunmo',ovr:77},
 {id:'p-aldo', name:'Pim Aldous',   nick:'The Clerk',   like:'renn',ovr:75},
 {id:'p-york', name:'Garth Yorke',  nick:'Barn Door',   like:'brusk',ovr:72},
 {id:'p-mann', name:'Lew Mannix',   nick:'First Shift', like:'vance',ovr:70},
];
const LADDER=['callo','brusk','dom','dunmo','renn','vance','quill','p-hale','p-soto','p-aldo','p-york','p-mann'];   // champion first
const START=73;                                     // a new career fighter's hidden overall
// A style sets the ceiling: a boxer can learn to survive on the mat, never to own it
const cap=(c,k)=>clamp(107+M.styles[c.me.style].shape[STATS.indexOf(k)],40,99);
// Ratings before the style rework (career v1), used once to carry old training over
const OLD={vance:[87,80,58,45,74,76,72,78],brusk:[71,78,86,66,70,84,84,68],renn:[60,56,70,90,68,68,82,74],dunmo:[84,72,54,48,75,68,76,84],quill:[79,93,70,52,63,92,68,70],callo:[75,70,75,74,74,74,78,74],dom:[74,87,83,68,68,85,71,64]};
function migrate(c){
  const t=template(c.base),now=M.ratings(t.style,START);c.me.style=t.style;
  ['str','pow','wre','sub','def','chin','car','spd'].forEach((k,i)=>{now[k]=clamp(now[k]+clamp((c.stats?.[k]||0)-(OLD[c.base][i]-9),-5,40),10,cap(c,k))});
  c.stats=now;c.v=2;
}
const drills={
 striking:{name:'Striking', note:'Accuracy',        up:{str:1}},
 power:   {name:'Power',    note:'Harder shots',    up:{pow:1}},
 wrestling:{name:'Wrestling',note:'Takedowns, control',up:{wre:1,tdd:.7}},
 subs:    {name:'Jiu-jitsu',note:'Submissions',     up:{sub:1}},
 defence: {name:'Defence',  note:'Guard and parry', up:{def:1,spd:.5}},
 cardio:  {name:'Cardio',   note:'Gas tank, chin',  up:{car:1,chin:.34}},
 recover: {name:'Recover',  note:'Heal old damage', heal:12},
};
const SESSIONS=3,SLOTS=[2,5,9];                    // camp sessions per fight; wins that open a signature slot
const signatures=['jab','cross','hook','body','legkick','headkick','takedown','trip','elbow','gnp','rnc','triangle','armbarT','kimura','guillotine'];

// Any older or damaged save becomes a valid one. Existing fields are kept.
function normalize(save){
  const s=save&&typeof save==='object'?save:{};
  s.rec=s.rec&&typeof s.rec==='object'?s.rec:{};
  s.unlocked=Array.isArray(s.unlocked)?[...new Set(s.unlocked.filter(x=>typeof x==='string'))]:[];
  const c=s.career;
  if(!c||typeof c!=='object'||![1,2].includes(c.v)||!c.me?.name||!template(c.base)||!Array.isArray(c.ladder)||!c.ladder.includes('me'))s.career=null;
  else{
    if(c.v===1)migrate(c);
    c.ladder=c.ladder.filter(id=>id==='me'||fighter(id));
    for(const id of LADDER)if(id!==c.base&&!c.ladder.includes(id))c.ladder.push(id);   // fighters added in later versions
    c.sigs=(c.sigs||[]).filter(k=>M.moves[k]);
    if(c.bout&&(!c.ladder.includes(c.bout.opp)||c.bout.s&&c.bout.s.v!==M.STATE))c.bout=null;
    if(c.pick&&!c.ladder.includes(c.pick))c.pick=null;
  }
  return s;
}
const cleanName=n=>String(n||'').replace(/[^\p{L}\p{N} .'-]/gu,'').replace(/\s+/g,' ').trim().slice(0,22);
const playable=(save)=>[...M.roster.filter(f=>f.id!=='dom').map(f=>f.id),'dom'].map(id=>({id,open:id!=='dom'||M.dom.available('career',save.unlocked)}));

function start(save,{base,name}){
  const t=template(base);
  if(!t||!playable(save).some(p=>p.id===base&&p.open))return null;
  const stats=M.ratings(t.style,START);
  save.career={v:2,base,me:{name:cleanName(name)||t.name,nick:t.nick,style:t.style},stats,wear:{head:0,body:0,legs:0},
    ladder:[...LADDER.filter(id=>id!==base),'me'],rec:[0,0,0],streak:0,belt:false,defenses:0,titles:0,h2h:{},log:[],sigs:[],camp:SESSIONS,did:[],pick:null,bout:null};
  save.career.pick=offers(save.career)[0].id;
  return save.career;
}
const rank=(c,id='me')=>c.ladder.indexOf(id);
const rankName=n=>n===0?'Champion':'#'+n;
// Full engine record for an opponent. The champion and defences get harder over time.
function fighter(id,c){
  const p=prospects.find(p=>p.id===id),t=template(p?p.like:id);
  if(!t)return null;
  const f={...t,ai:{...t.ai}},more=c?.belt?Math.min(6,1+c.defenses):0;
  if(p)Object.assign(f,{id:p.id,name:p.name,nick:p.nick,rig:{skin:p.like}},M.ratings(t.style,p.ovr));
  if(more)for(const k of STATS)f[k]=clamp(f[k]+more,10,99);
  return f;
}
function me(c){
  const t=template(c.base);
  return {...t,...c.stats,id:'me',name:c.me.name,nick:c.me.nick,style:c.me.style,rig:{skin:c.base},sigs:[...c.sigs],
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
const gain=(c,k)=>{const room=cap(c,k)-c.stats[k];return room<=0?0:room>16?3:room>5?2:1};
function train(c,k){
  const d=drills[k];if(!d||c.camp<1||c.bout)return false;
  if(d.heal){if(!Object.values(c.wear).some(v=>v>0))return false;for(const z in c.wear)c.wear[z]=Math.max(0,c.wear[z]-d.heal)}
  else{if(Object.keys(d.up).every(s=>c.stats[s]>=cap(c,s)))return false;for(const s in d.up)c.stats[s]=Math.min(Math.max(cap(c,s),c.stats[s]),c.stats[s]+gain(c,s)*d.up[s])}
  c.camp--;c.did.push(k);return true;
}
// How a matchup looks on paper, in words only. The overall itself stays hidden.
function outlook(c,id){const d=M.overall(me(c))-M.overall(fighter(id,c));return d>4?'Favoured':d<-11?'Big step up':d<-4?'Underdog':'Even fight'}
const slots=c=>SLOTS.filter(n=>c.rec[0]>=n).length;
function toggleSig(c,k){
  if(!signatures.includes(k)||c.bout)return false;
  if(c.sigs.includes(k))c.sigs=c.sigs.filter(x=>x!==k);
  else if(c.sigs.length<slots(c))c.sigs.push(k);else return false;
  return true;
}
// Sign the fight. bout.s holds the engine state between rounds, so a closed app resumes instead of losing the fight.
function book(c,seed){
  const o=offers(c).find(o=>o.id===c.pick);
  if(!o||c.bout)return null;
  c.bout={opp:o.id,title:o.title,rival:o.rival,s:null};
  return M.create(me(c),fighter(o.id,c),o.title?5:3,seed);
}
// Apply a finished fight exactly once. A second call does nothing because the bout is gone.
function finish(save,s,corner=0,rnd=Math.random){
  const c=save.career;
  if(!c?.bout||s?.phase!=='over'||s.f[1-corner].id!==c.bout.opp||s.f[corner].id!=='me')return null;
  const {opp,title,rival}=c.bout,w=s.result.winner,res=w===corner?0:w==null?2:1,r0=rank(c),o0=rank(c,opp),wasChamp=c.belt;
  const h=c.h2h[opp]=c.h2h[opp]||[0,0,0];h[res]++;c.rec[res]++;
  const move=(id,to)=>{c.ladder.splice(rank(c,id),1);c.ladder.splice(to,0,id)},news=[];
  if(res===0){
    c.streak++;
    if(o0<r0)move('me',o0);
    if(title&&!wasChamp){c.belt=true;c.titles++;c.defenses=0;news.push('New champion!')}
    else if(wasChamp){c.defenses++;news.push('Title defence number '+c.defenses+'.')}
    if(rival)news.push('That one settles a score with '+last(s.f[1-corner].name)+'.');
  }else if(res===1){
    c.streak=0;
    if(wasChamp){c.belt=false;c.defenses=0;move(opp,0);news.push('You lose the belt.')}
    else if(o0>r0)move(opp,r0);
    else if(r0<c.ladder.length-1&&rank(c)<c.ladder.length-1)move('me',r0+1);
    if(s.result.method==='KO'){c.stats.chin=Math.max(40,c.stats.chin-1);news.push('A clean knockout takes something out of your chin.')}
  }else c.streak=0;
  // Weeks off heal most of the damage. The rest comes to the next camp with you.
  for(const z in c.wear)c.wear[z]=clamp(Math.round(c.wear[z]*.4+(100-s.f[corner][z])*.32-6+(z==='head'&&res===1&&/KO/.test(s.result.method)?6:0)),0,35);
  const had=save.unlocked;
  save.unlocked=M.dom.afterFight({mode:'career',unlocked:had,fight:s,playerCorner:corner});
  if(save.unlocked.length>had.length)news.push('Dom is unlocked! You can now start a career as The Dinner Demolisher.');
  const open=SLOTS.indexOf(c.rec[0]);
  if(res===0&&open>=0)news.push('Signature slot open. Pick a move to make your own.');
  // The rest of the division fights too: one neighbouring pair may swap, never the champion
  const i=2+Math.floor(rnd()*(c.ladder.length-2)),up=c.ladder[i-1],dn=c.ladder[i];
  if(dn&&up!=='me'&&dn!=='me'&&rnd()<.5){c.ladder[i-1]=dn;c.ladder[i]=up;news.push(`${last(fighter(dn).name)} beat ${last(fighter(up).name)} to take ${rankName(i-1)}.`)}
  c.log.unshift({opp:s.f[1-corner].name,res:'WLD'[res],method:s.result.method,round:s.result.round,title});c.log.length=Math.min(c.log.length,20);
  c.bout=null;c.camp=SESSIONS+(res===0&&rival?1:0);c.did=[];c.pick=offers(c)[0]?.id||null;
  return {res,news,from:r0,to:rank(c),title};
}
M.career={normalize,start,playable,offers,fighter,me,train,toggleSig,slots,book,finish,rank,rankName,isRival,drills,signatures,template,gain,SLOTS,SESSIONS,cap,outlook,cleanName};
}
