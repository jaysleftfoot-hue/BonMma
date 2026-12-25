// The dive: from anywhere, at any moment, the fight ends and he has lost
const assert=require('assert'),{M}=require('./balance.cjs'),plan={area:'feet',tempo:'normal'}
for(const [pos,top] of [['range',null],['clinch',null],['guard',0],['guard',1],['mount',1],['back',0]])for(const i of [0,1])for(const x of ['none','sub','shot']){
 if(x==='sub'&&top==null||x==='shot'&&top!=null)continue
 const s=M.create('vance','brusk',3,7);M.startRound(s,plan,plan);s.pos=pos;s.top=top;if(x==='sub')s.sub={n:1,by:top,id:'kimura',grip:40};if(x==='shot')s.shot={by:1,id:'takedown',call:['sprawl','drive'],deep:.5}
 s.fall=i;const ev=M.step(s,M.think(s,0),M.think(s,1));assert.equal(s.phase,'over');assert.equal(s.result.winner,1-i);assert(s.result.dive&&/TKO|Submission/.test(s.result.method));assert(ev.length&&ev.at(-1).kind==='end'&&ev.every(e=>!/undefined|[{}]/.test(e.text)))}
// Double or Nothing: twice the slam, and tiring when it is stuffed
const slam=id=>{let d=0,n=0,gas=0,k=0;for(let i=0;i<2500;i++){const s=M.create(id,'quill',3,i*31+1);s.f[0].gamble=id==='king';M.startRound(s,{area:'ground',tempo:'normal'},plan);s.shot={by:0,id:'blast',call:['drive','sprawl'],deep:.6};const b=s.f[1].body,g=s.f[0].stam;M.step(s);if(s.top===0){d+=b-s.f[1].body;n++}else{gas+=g-s.f[0].stam;k++}}return [d/n,gas/k]}
const K=M.roster.find(f=>f.id==='king'),plain={...K,id:'x',gamble:false};M.roster.push(plain);const a=slam('king'),b=slam('x');assert(a[0]>b[0]*1.7&&a[1]>b[1]+4,JSON.stringify([a,b]))
console.log('Dive and Double or Nothing verified. Slam '+a[0].toFixed(1)+' against '+b[0].toFixed(1)+', a stuffed one costs '+a[1].toFixed(0)+' gas against '+b[1].toFixed(0))
