// A full round must take one minute of action, whatever happens in it. Uses the real engine, pacing and clip timing.
const assert=require('node:assert/strict'),fs=require('node:fs')
require('../local/game/data.js');require('../local/game/engine.js')
const M=MMA,src=fs.readFileSync(__dirname+'/../local/game/ui.js','utf8')
eval(src.slice(src.indexOf('M.motionTiming='),src.indexOf('const $=i=>')))
const times=[];let slow=0,n=0
for(let k=0;k<200;k++){
 const N=M.roster.length,a=k%N,b=(a+1+k%(N-1))%N,s=M.create(M.roster[a].id,M.roster[b].id,3,k*7919+5);let spent=0
 while(s.phase!=='over'){
  if(s.phase==='plan'){M.startRound(s,M.planAI(s,0),M.planAI(s,1));spent=0;continue}
  if(s.top==null)for(const i of [0,1]){const m=M.moment(s,i);if(m)M.choose(s,i,m,M.chooseAI(s,i,m))}
  const ev=M.step(s,M.think(s,0),M.think(s,1))
  const waits=ev.map((e,i)=>['info','bell','end'].includes(e.kind)?0:M.motionTiming(e,ev[i+1]).wait)
  if(s.phase==='over')break
  const {speed,rest}=M.pace(s.clock,spent,waits)
  assert(speed>=.72&&speed<=1.3&&rest>=0);spent+=waits.reduce((a,b)=>a+b*speed,0)+rest;n++;if(speed<.8)slow++
  if(s.phase==='plan')times.push(spent/1000)
 }
}
times.sort((a,b)=>a-b)
const mid=times[times.length>>1],near=times.filter(t=>Math.abs(t-60)<=3).length/times.length
assert(Math.abs(mid-60)<1&&near>.95,`median ${mid}, near ${near}`)
console.log(`Round clock verified. ${times.length} full rounds, ${times[0].toFixed(1)} to ${times.at(-1).toFixed(1)} seconds, ${(near*100).toFixed(0)}% within 3 seconds of a minute`)
