const panel=require('./hud.js'),assert=require('assert'),fs=require('fs')
const pair=[{name:'Marrow Vance'},{name:'Ilya Brusk'}]
const f=[{head:86,body:68,legs:97,stam:54},{head:28,body:72,legs:88,stam:17,stun:2}]
const sample=panel(pair,{clock:152,round:2,f},3)
assert(sample.includes('2:32 remaining')&&sample.includes('HURT')&&sample.includes('stamina 17 percent'))
fs.writeFileSync('/tmp/score.svg',sample)
for(const clock of [0,10,59,60,300])for(let n=0;n<=100;n++){
 const v={clock,round:1,f:[0,1].map(()=>({head:n,body:n,legs:n,stam:n}))}
 const s=panel(pair,v,5,f)
 assert(!/NaN|undefined|width="-/.test(s))
 assert.equal(s.split(n+' percent').length,9)
}
console.log('505 HUD state checks passed')
