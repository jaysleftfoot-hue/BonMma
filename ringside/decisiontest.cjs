// About two decisions a round, everything else automatic and shaped by tendencies and the hidden overall
const assert=require('assert'),{M,S,mk}=require('./balance.cjs');let sd=7,rounds=0,asked=0,full=0,two=0
for(let k=0;k<500;k++){
 const s=M.create(M.roster[k%6],M.roster[(k+1+k%5)%6],3,sd+=7919);let q=0
 while(s.phase!=='over'){
  if(s.phase==='plan'){M.startRound(s,M.planAI(s,0),M.planAI(s,1));rounds++;q=0;continue}
  for(const i of [0,1]){const m=M.moment(s,i);if(!m)continue
   const stop=!i&&M.wants(s,i,m),pick=M.chooseAI(s,i,m);assert(m.options.some(o=>o.id===pick))
   M.choose(s,i,m,pick,stop);if(stop){asked++;q++}assert.equal(s.calls.at(-1).manual,stop)}
  assert(q<=3);M.step(s,M.think(s,0),M.think(s,1));if(s.phase==='plan'){full++;two+=q>=1&&q<=3}
 }
}
const per=asked/rounds;assert(per>1.4&&per<2.3,'decisions per round '+per);assert(two/full>.85)
// habits show up in what fighters do
const share=(id,set)=>{let n=0,t=0;for(let k=0;k<60;k++){const s=M.create(id,'callo',3,k*91+5);M.startRound(s,{area:'feet',tempo:'normal'},{area:'feet',tempo:'normal'});for(let j=0;j<14&&s.phase==='fight';j++){if(s.pos==='range'){const x=M.think(s,0);t++;n+=set.includes(x)}M.step(s,M.think(s,0),M.think(s,1))}}return n/t}
const kicks=['legkick','bodykick','headkick'];assert(share('dunmo',kicks)>2*share('vance',kicks));assert(share('vance',['jab'])>1.5*share('quill',['jab']))
// a better fighter passes the fight IQ check more often, a hurt one less
const pass=(o,stun=0)=>{const s=M.create(mk('Boxer',o),mk('Boxer',80),3,3);s.f[0].stun=stun;let n=0;for(let i=0;i<4000;i++)n+=M.iq(s,0);return n/4000}
assert(pass(95)>pass(70)+.3);assert(pass(90,1)<pass(90)-.15)
for(const f of [...M.roster,require('./dom.js').fighter])for(const t of M.TENDS){const v=M.tend(f,t);assert(v>=0&&v<=100&&M.habits[t].length===2)}
console.log('Decisions verified,',per.toFixed(2),'a round')
