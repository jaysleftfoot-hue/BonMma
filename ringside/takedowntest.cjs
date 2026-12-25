// A takedown is a fight between two men: Takedowns against Takedown defense, and what each of them does about it
const assert=require('node:assert/strict')
require('../local/game/data.js');require('../local/game/engine.js')
const M=MMA,by=id=>M.roster.find(f=>f.id===id),plan={area:'ground',tempo:'normal'}
const inOn=(a,b,seed)=>{const s=M.create(a,b,3,seed);M.startRound(s,plan,{area:'feet',tempo:'normal'});s.shot={by:0,id:'takedown',call:[null,null]};s.shot.call[0]=M.answerShot(s,0);s.shot.call[1]=M.answerShot(s,1);return s}
// 1. the ratings decide it
const rate=(a,b,n=700)=>{let w=0;for(let k=0;k<n;k++){const s=inOn(a,b,k*7919+1);M.step(s);if(s.top===0)w++}return w/n}
const man=(o)=>({...by('vance'),id:'x',...o}),W=man({tsp:92,tpw:92}),easy=rate(W,man({tdd:50})),even=rate(W,man({tdd:85})),hard=rate(W,man({tdd:99})),weak=rate(man({tsp:45,tpw:45}),man({tdd:95}))
assert(easy>even+.12&&even>hard+.04&&hard>weak+.15,[easy,even,hard,weak].join(' '))
// 1b. speed gets him there and power finishes it. Each does its own job
const entry=(o,x={},n=2500)=>{let k=0;for(let i=0;i<n;i++){const s=M.create(man(o),man({}),3,i*7919+1);M.startRound(s,plan,{area:'feet',tempo:'normal'});for(const f of s.f)for(const z of M.STATS)f[z]=f.raw[z]=80;Object.assign(s.f[0],o);Object.assign(s.f[1],x);M.step(s,'takedown','circle');k+=!!s.shot}return k/n}
const shot=(o={},x={},deep=.5)=>{const s=inOn('p-hale','callo',5);for(const f of s.f){f.raw=Object.fromEntries(M.STATS.map(z=>[z,80]));Object.assign(f,f.raw);f.sigs=[];f.game=0}for(const [f,q] of [[s.f[0],o],[s.f[1],x]]){Object.assign(f,q);for(const z in q)if(z in f.raw)f.raw[z]=q[z]}s.shot.deep=deep;return M.shotOdds(s,'drive','sprawl')}
const e0=entry({});assert(entry({tsp:99})>e0+.06&&entry({tsp:50})<e0-.08,'speed');assert(Math.abs(entry({tpw:99})-e0)<.02,'power does not get him there');assert(entry({},{tdd:99})<e0-.03&&entry({},{stam:15})>e0+.02,'reaction')
const o0=shot();assert(shot({tpw:99})>o0+.1&&shot({tpw:50})<o0-.12);assert(shot({tpw:99})-o0>shot({tsp:99})-o0+.04,'the finish is mostly power');assert(shot({},{tdd:99})<o0-.1);assert(shot({},{legs:20})>o0+.05,'kicked legs hold less');assert(shot({stam:15})<o0-.05&&shot({},{stam:15})>o0+.05);assert(shot({},{},.95)>shot({},{},.05)+.12,'depth')
// 2. every answer is best against something, and the right read is worth a lot
let right=0,wrong=0,seen=new Set(),n=0,back=0,sub=0
for(let k=0;k<1500;k++){
 const s=inOn('p-hale','callo',k*31+7),ways=M.shotWays(s,1);const odds=ways.map(d=>[d,M.shotOdds(s,s.shot.call[0],d)]).sort((a,b)=>a[1]-b[1]);seen.add(odds[0][0]);right+=odds[0][1];wrong+=odds.at(-1)[1];n++
 s.shot.call[1]=ways[k%ways.length];const ev=M.step(s);assert.equal(s.shot,null);assert(ev.length&&ev.every(e=>!/undefined|[{}]/.test(e.text)));if(s.top===1)back++;if(s.sub)sub++
}
assert(seen.size>=2&&wrong/n-right/n>.18,'reads matter '+[...seen]+(wrong-right)/n);assert(back>20,'the defender can end up on top')
// 3. the player is asked from both sides, and never too often
for(const side of [0,1]){const s=inOn('brusk','p-soto',5);s.shot.by=side;s.shot.call=[null,null];s.shot.call[side]=M.answerShot(s,side);s.shot.call[1-side]=M.answerShot(s,1-side)
 const p=M.shotPrompt(s);assert(p&&p.options.length>=3&&p.cue);for(let i=0;i<M.shots.asks;i++)M.shotCall(s,p.options[0].id);assert.equal(s.shot.call[0],p.options[0].id);assert.equal(M.shotPrompt(s),null)}
// 4. whole fights: nobody hits the mat from a takedown without a chance to answer first
let tries=0,landed=0,rounds=0
for(let k=0;k<160;k++){const s=M.create(M.roster[k%15].id,M.roster[(k*4+1)%15===k%15?(k+2)%15:(k*4+1)%15].id,3,k*101+3)
 while(s.phase!=='over'){if(s.phase==='plan'){M.startRound(s,M.planAI(s,0),M.planAI(s,1));rounds++;continue}
  for(const i of [0,1]){const m=M.moment(s,i);if(m)M.choose(s,i,m,M.chooseAI(s,i,m))}
  const was=s.shot,up=s.top==null,ev=M.step(s,M.think(s,0),M.think(s,1));if(up&&!was&&s.top!=null)assert(ev.some(e=>/is DOWN!/.test(e.text)),'jumped on: '+ev.map(e=>e.text))}
 for(const f of s.f)for(const r of f.rs){tries+=r.tdAttempts;landed+=r.td;assert(r.td<=r.tdAttempts)}}
console.log(`Takedowns verified. Lands ${Math.round(easy*100)}% against poor defense, ${Math.round(hard*100)}% against the best, ${Math.round(weak*100)}% for a bad wrestler. ${(tries/rounds).toFixed(1)} tries and ${(landed/rounds).toFixed(1)} takedowns a round, both men counted`)
