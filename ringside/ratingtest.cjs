// Hidden overalls and style ratings
const assert=require('assert'),{M,S,mk,rate}=require('./balance.cjs'),dom=require('./dom.js').fighter
for(const s of S)for(let o=55;o<=95;o+=5){
 const f=mk(s,o);assert(Math.abs(M.overall(f)-o)<=(o>90?6:3),s+' '+o+' reads '+M.overall(f))
 for(const k of M.STATS)assert(f[k]>=10&&f[k]<=99)
}
const at=s=>mk(s,90),feet=f=>(f.str+f.def+f.spd)/3,mat=f=>(f.wre+f.sub)/2
for(const s of ['Boxer','Kickboxer'])assert(feet(at(s))-mat(at(s))>30,s)
for(const s of ['Wrestler','Submission'])assert(mat(at(s))-feet(at(s))>8,s)
assert(Math.abs(feet(at('All-rounder'))-mat(at('All-rounder')))<6)
for(const f of [...M.roster,dom]){const o=M.overall(f);assert(o>80&&o<=100,f.name+o);assert(M.STATS.every(k=>f[k]>0))}
for(const k of M.STATS)assert.equal(dom[k],M.ratings(dom.style,88)[k],'dom.js '+k)
const v=M.create('vance','renn',3,1);M.startRound(v,{area:'feet',tempo:'normal'},{area:'ground',tempo:'normal'})
assert(M.odds(v,0,'jab')>M.odds(v,1,'jab')+.12)
v.pos='guard';v.top=0;const top=M.odds(v,0,'pass');v.top=1;assert(M.odds(v,1,'pass')>top+.12)
// better fighters win more, no style is a free win
let six=0,n=0;const avg=S.map(a=>{let t=0;for(const b of S){if(a!==b)t+=rate(mk(a,86),mk(b,86),70);six+=rate(mk(a,86),mk(b,76),24);n++}return t/6})
assert(six/n>.66&&six/n<.86,'10 point gap '+six/n);avg.forEach((w,i)=>assert(w>.38&&w<.62,S[i]+' '+w))
console.log('Ratings verified. Ten point gap wins',Math.round(six/n*100)+'%, styles',avg.map(x=>Math.round(x*100)).join(' '))
