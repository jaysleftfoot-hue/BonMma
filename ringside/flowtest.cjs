// Flow: no preset combos. Strikes come one at a time and fight IQ decides whether and what comes next
const assert=require('assert'),{M,mk}=require('./balance.cjs'),F=M.flow,feet={area:'feet',tempo:'normal'}
for(const k of ['go','hit','miss','hurt','tired','deep','shut','open','fit','out','read','again','expose','dmg','ko'])assert.equal(typeof F[k],'number',k)
for(const k of ['onetwo','crossupper','jabover'])assert(!M.moves[k],k)
const all=[...M.types.punch.basic,...M.types.punch.learned,...M.types.kick.basic,...M.types.kick.learned]
for(const k of all){assert(F.after[k],k);for(const n in F.after[k])assert(all.includes(n),k+'>'+n)}
const man=(iq,x={})=>({...mk('Boxer',85),kit:['uppercut','overhand','teep','questionkick'],hidden:{iq,agg:50,fat:50},...x})
const fresh=(iq,seed,x)=>{const s=M.create(man(iq,x),{...mk('Boxer',85),id:'b'},3,seed);M.startRound(s,feet,feet);return s}
const sample=(iq,at,prep=()=>{},x)=>{const r={go:0,fit:0,same:0,low:0,n:3000};for(let n=0;n<r.n;n++){const s=fresh(iq,n*7919+1,x);prep(s);const k=M.follow(s,0,at);if(!k)continue;assert(M.legal(s,0).includes(k)&&M.moves[k].kind==='strike');r.go++;r.fit+=F.after[at.last][k]??F.none;r.same+=k===at.last;r.low+=M.moves[k].area!=='head'}for(const k of ['fit','same','low'])r[k]/=r.go;r.go/=r.n;return r}
const hit={last:'cross',hit:true,n:1},smart=sample(95,hit),dull=sample(25,hit)
assert(smart.fit>dull.fit+.2,'set-ups '+smart.fit+' '+dull.fit);assert(smart.same<dull.same/2);assert(smart.go>dull.go)
const block={vs:{strike:.2}},covered={last:'cross',hit:false,n:1,guard:block,waiting:true}
assert(sample(95,covered).go<sample(25,covered).go-.08);assert(sample(95,{...hit,guard:block}).low>smart.low+.05)
assert(sample(40,hit,s=>{s.f[1].stun=2}).go>sample(40,hit).go+.08);assert(sample(95,hit,s=>{s.f[0].stam=20}).go<smart.go-.1);assert.equal(sample(95,hit,s=>{s.f[0].stam=5}).go,0)
// taste still shows
assert(sample(40,hit,()=>{},{tend:{kicks:95}}).low>sample(40,hit,()=>{},{tend:{kicks:5}}).low+.1)
// events, counts and limits over whole fights
let runs=0,long=0
for(let n=0;n<400;n++){const s=M.create(M.roster[n%14],M.roster[(n+1+n%13)%14],3,n*91+7)
 while(s.phase!=='over'){if(s.phase==='plan'){M.startRound(s,M.planAI(s,0),M.planAI(s,1));continue}
  const was=s.f.map(f=>f.rs.at(-1).thrown);let last=[0,0]
  for(const e of M.step(s,M.think(s,0),M.think(s,1))){assert(!/[{}]|undefined/.test(e.text),e.text)
   if(e.flow){assert(e.flow===last[e.who]+1&&e.flow<F.max);last[e.who]=e.flow;runs++;long=Math.max(long,e.flow+1)}}
  s.f.forEach((f,i)=>assert(f.rs.at(-1).thrown-was[i]<=F.max));for(const f of s.f)assert(f.rs.at(-1).combo<=F.max)}}
assert(runs>400&&long>=4)
// same ratings, better head: more wins
let w=0;const N=1600;for(let n=0;n<N;n++){const worth=[man(90),{...man(35),id:'b'}],s=M.create(...worth,3,n*7919+3),base=M.ratings('Boxer',80);s.f.forEach(f=>M.STATS.forEach(k=>f[k]=base[k]))
 while(s.phase!=='over'){if(s.phase==='plan')M.startRound(s,feet,feet);else M.step(s,M.think(s,0),M.think(s,1))}w+=s.result.winner===0?1:s.result.winner==null?.5:0}
assert(w/N>.56,'smart wins '+w/N)
console.log('Flow verified. Set-up quality smart',smart.fit.toFixed(2),'dull',dull.fit.toFixed(2)+', smart fighter wins',Math.round(w/N*100)+'%')
