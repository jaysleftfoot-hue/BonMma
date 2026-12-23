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
// Alex's win curve, then what the engine really does with it
for(const [g,w] of [[0,50],[1,50.5],[9,55],[14,80]])assert.equal(M.winChance(g),w)
for(let g=0;g<40;g++)assert(M.winChance(g+1)>M.winChance(g));assert.equal(M.winChance(-9),45)
const {all}=require('./balance.cjs'),seen=[[0,40],[9,40],[14,40],[20,30]].map(([g,n])=>{const w=all(99,99-g,n)*100;assert(Math.abs(w-M.winChance(g))<5,'gap '+g+' '+w);return g+': '+w.toFixed(0)+'%'})
// styles swing close fights and fade in mismatches
const wb=g=>rate(mk('Wrestler',90-g),mk('Boxer',90),500)
assert(wb(0)>.56);assert(wb(8)>.45);assert(wb(20)<.12)
for(const a of S)for(const b of S)assert(Math.abs(M.styleWin(a,b)+M.styleWin(b,a)-100)<1e-9)
// staging leaves the visible ratings alone and is fair in both corners
const [x,y]=M.matchup(M.roster[0],M.roster[1]),[y2,x2]=M.matchup(M.roster[1],M.roster[0]);for(const k of M.STATS){assert(Math.abs(x[k]-x2[k])<1e-9&&Math.abs(y[k]-y2[k])<1e-9)}
console.log('Ratings verified. Better fighter wins by gap',seen.join(', '))
