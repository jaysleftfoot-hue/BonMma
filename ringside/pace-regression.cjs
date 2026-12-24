const assert=require('node:assert/strict')
require('../local/game/data.js');require('../local/game/engine.js')
const M=MMA;
const rounds=120,stats=[];let time=0
function simulate(n){
 const s=M.create('vance','brusk',3,n*7919+11)
 while(s.phase!=='over'){
  if(s.phase==='plan'){M.startRound(s,{area:'feet',tempo:'normal'},M.planAI(s,1));continue}
  const tempo=s.f[0].plan.tempo;M.adjust(s,0,{tempo:'push'});assert.equal(s.f[0].plan.tempo,tempo)
  if(s.top!=null){
   const rival=M.think(s,1),prompt=M.matPrompt(s,rival),move=M.think(s,0);
   assert(prompt.options.every(o=>M.legal(s,0).includes(o.id)))
   M.matStep(s,move,rival)
  }else{
   for(const i of [0,1]){const m=M.moment(s,i);if(m)M.choose(s,i,m,M.chooseAI(s,i,m))}
   M.adjustAI(s,1);M.step(s,M.think(s,0),M.think(s,1))
  }
 }
 const thrown=s.f.reduce((sum,f)=>sum+f.rs.reduce((sum,r)=>sum+r.thrown,0),0)
 for(const f of s.f)for(const r of f.rs){assert(r.landed<=r.thrown);assert.equal(r.landed,r.rangeHits+r.clinchHits+r.matHits)}
 return {thrown,time:(s.round-1)*300+s.result.time}
}
for(let i=0;i<rounds;i++){const r=simulate(i);assert.deepEqual(r,simulate(i));stats.push(r.thrown);time+=r.time}
const mean=stats.reduce((a,b)=>a+b,0)/rounds;assert(mean>50,'too few strike attempts: '+mean)
console.log('Pacing and repeatability verified:',mean.toFixed(1),'attempts/fight,',(time/rounds/60).toFixed(1),'minutes/fight')
