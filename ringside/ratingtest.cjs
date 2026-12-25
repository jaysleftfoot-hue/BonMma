// Hidden overalls and style ratings
const assert=require('assert'),{M,S,mk,rate}=require('./balance.cjs'),dom=require('./dom.js').fighter
for(const s of S)for(let o=55;o<=95;o+=5){
 const f=mk(s,o);assert(Math.abs(M.overall(f)-o)<=(o>90?6:3),s+' '+o+' reads '+M.overall(f))
 for(const k of M.STATS)assert(f[k]>=10&&f[k]<=99)
}
const at=s=>mk(s,90),feet=f=>(M.mix(f,'str')+f.def+M.mix(f,'spd'))/3,mat=f=>(M.mix(f,'wre')+f.sub+f.gof+f.gdf)/4
for(const s of ['Boxer','Kickboxer'])assert(feet(at(s))-mat(at(s))>30,s)
for(const s of ['Wrestler','Submission'])assert(mat(at(s))-feet(at(s))>8,s)
assert(Math.abs(feet(at('All-rounder'))-mat(at('All-rounder')))<6)
for(const f of [...M.roster,dom]){const o=M.overall(f);assert(o>=65&&o<=100,f.name+o);assert(M.STATS.every(k=>f[k]>0))}
for(const k of M.STATS)assert.equal(dom[k],M.ratings(dom.style,95)[k],'dom.js '+k)
const v=M.create('vance','renn',3,1);M.startRound(v,{area:'feet',tempo:'normal'},{area:'ground',tempo:'normal'})
assert(M.odds(v,0,'jab')>M.odds(v,1,'jab')+.12)
v.pos='guard';v.top=0;const top=M.odds(v,0,'pass');v.top=1;assert(M.odds(v,1,'pass')>top+.08)
// offence and defence are separate on the feet and on the mat
const base={style:'All-rounder',ai:{strike:1,grapple:1,sub:1},...M.ratings('All-rounder',80)},duel=(x,y)=>{const s=M.create({...base,id:'a',name:'A A'},{...base,id:'b',name:'B B'},3,1);M.startRound(s,{area:'feet',tempo:'normal'},{area:'feet',tempo:'normal'});Object.assign(s.f[0],x);Object.assign(s.f[1],y);return s}
const at2=(pos,k,x,y)=>{const s=duel(x,y);s.pos=pos;s.top=['range','clinch'].includes(pos)?null:0;return M.odds(s,0,k)}
for(const [pos,k,off,def] of [['range','cross','psp','def'],['range','headkick','ksp','def'],['guard','gnp','gof','gdf'],['guard','pass','gof','gdf'],['mount','armbarT','sub','gdf']]){
 const o=at2(pos,k,{},{});assert(at2(pos,k,{[off]:99},{})>o,k+off);assert(at2(pos,k,{},{[def]:99})<o,k+def)
 for(const other of ['psp','ksp','gof','sub'].filter(z=>z!==off&&!(k==='gnp'&&z==='psp')))assert.equal(at2(pos,k,{[other]:99},{}),o)   // punches on the mat use the hands too
 for(const other of ['def','gdf'].filter(z=>z!==def))assert.equal(at2(pos,k,{},{[other]:99}),o)
}
// clinch defence is a hidden mix: both defences help, and one glaring hole hurts
for(const k of ['elbow','trip']){const o=at2('clinch',k,{},{});assert(at2('clinch',k,{},{def:95})<o);assert(at2('clinch',k,{},{gdf:95})<o)}
for(const k of ['elbow','trip'])for(const r of ['psp','gof'])assert(at2('clinch',k,{[r]:99},{})>at2('clinch',k,{},{}),k+r)
// jiu-jitsu decides which submissions exist for a fighter, by his real rating and not the staged one
const known=id=>Object.keys(M.subNeed).filter(k=>M.knows(M.roster.find(f=>f.id===id),k)).length
assert(known('renn')>=14&&known('vance')<=3&&known('brusk')>known('quill')&&known('vance')>=2)
for(const id of ['vance','renn']){const s=M.create(id,'callo',3,1);M.startRound(s,{area:'ground',tempo:'normal'},{area:'ground',tempo:'normal'});s.pos='guard';s.top=1;assert.equal(M.legal(s,0).includes('triangle'),id==='renn')
 for(const pos of ['guard','side','mount','back'])for(const top of [0,1]){s.pos=pos;s.top=top;assert(M.legal(s,0).length>=3)}}
assert(M.clinchDef({def:90,gdf:50},false)<M.clinchDef({def:75,gdf:72},false));assert(!Object.values(M.STAT_NAMES).some(n=>/clinch/i.test(n)))
// seventeen fighters, five per specialty, plus Crab in boxing and Christian in jiu-jitsu, spread out, and nobody's overall on the menu
{const all=[...M.roster,dom];assert.equal(all.length,17);assert.equal(new Set(all.map(f=>f.id)).size,17);assert.equal(new Set(all.map(f=>f.name.split(' ').pop())).size,17)
 for(const sp of M.specs){const g=all.filter(f=>f.spec===sp).map(M.overall);assert.equal(g.length,sp==='Wrestling'?5:6);assert(Math.max(...g)-Math.min(...g)>=18,sp+g)}
 const mean=(sp,k)=>all.filter(f=>f.spec===sp).reduce((t,f,i,l)=>t+M.mix(f,k)/l.length,0);assert(mean('Boxing','psp')>mean('Wrestling','psp')+8&&mean('Wrestling','wre')>mean('Boxing','wre')+20&&mean('Jiu-jitsu','sub')>mean('Wrestling','sub')+8)}
// techniques: kits only, animated or borrowing a real hold, and in style
{const tracks=require('./extra.json'),holds=require('./sub.json'),tech=Object.entries(M.moves).filter(([k,m])=>m.tech&&!M.retired.includes(k));assert(tech.length>=20)
 for(const [k,m] of tech){assert(m.kind==='sub'?holds[m.art]&&M.subNeed[k]:tracks[m.base||k],k);assert(m.hit.length&&m.miss.length);assert(!M.knows({sub:99},k)&&M.knows({sub:99,kit:[k]},k),k)}
 for(const f of [...M.roster,dom]){assert(f.kit.length>=2&&f.kit.every(k=>M.moves[k]?.tech&&M.knows(f,k)),f.name+f.kit.filter(k=>!M.knows(f,k)))}
 // on the feet everybody has the same four basics, and nothing retired is reachable
 {const s=M.create({...M.roster[0],kit:[]},'dunmo',3,1);M.startRound(s,{area:'feet',tempo:'normal'},{area:'feet',tempo:'normal'});assert.deepEqual(M.legal(s,0).filter(k=>M.moves[k].kind==='strike').sort(),['cross','headkick','jab','legkick']);for(const k of ['jab','cross','uppercut','overhand','legkick','headkick'])assert(tracks[k],k)}
 const s=M.create('vance','dunmo',3,1);M.startRound(s,{area:'feet',tempo:'normal'},{area:'feet',tempo:'normal'});assert(M.legal(s,0).includes('upquick')&&!M.legal(s,0).includes('spinkick')&&M.legal(s,1).includes('spinkick'))}
// slots: no more than two learned punches and two learned kicks each, plus one named signature
for(const f of [...M.roster,dom]){assert(f.sigName&&f.sigs.length===1&&M.typeOf(f.sigs[0])&&M.knows(f,f.sigs[0]),f.name);for(const t of ['punch','kick'])assert(f.kit.filter(k=>M.typeOf(k)===t&&k!==f.sigs[0]).length<=M.types[t].slots,f.name+t)}
assert.equal(new Set([...M.roster,dom].map(f=>f.sigName)).size,17)
// Alex's rule: his friends are 90 or better in Quick Fight
for(const f of [dom,...M.roster.filter(f=>['crab','manager'].includes(f.id))])assert(M.overall(f)>=90,f.name+M.overall(f));
{const c=M.roster.find(f=>f.id==='crab');assert(c.ppw>=95&&c.def>=90&&c.gdf>=88&&c.tdd>=88&&c.gof<=45);assert(M.overall({...c,...c.career})<80)}
assert.deepEqual([dom.sigs,dom.sigName],[[M.signatures.dom[0]],M.signatures.dom[1]])
// one punch, two targets: the engine chooses, body habits and body work show, and every version has art
{const tracks=require('./extra.json');for(const k of [...M.types.punch.basic,...M.types.punch.learned]){const b=M.moves[k].base||k;assert(tracks[b]&&tracks[b+'-body']&&M.target.hit[k],k)}
 const lean=(habit,setup=()=>{})=>{let b=0,n=0;for(let i=1;i<1500;i++){const s=M.create({...M.roster[0],tend:{body:habit}},'brusk',3,i*7919);M.startRound(s,{area:'feet',tempo:'normal'},{area:'feet',tempo:'normal'});setup(s);for(const e of M.step(s,'cross','circle'))if(e.target&&!e.flow){n++;b+=e.target==='body';if((e.kind==='hit'||e.kind==='big')&&!setup.length){const x=e.view.f[1];assert(e.target==='body'?x.body<100&&x.head===100:x.head<100&&x.body===100)}}}return b/n}
 const flat=lean(50);assert(flat>.15&&flat<.45,'neutral '+flat);assert(lean(95)>flat+.25);assert(lean(5)<flat-.1);assert(lean(50,s=>{s.f[1].body=45})>flat+.06);assert(lean(50,s=>{s.f[1].stun=2})<flat-.08)}
// The overall weight, then what the engine really does with it
for(const [g,w] of [[0,50],[10,75]])assert(Math.abs(M.winChance(g)-w)<1e-9)
for(let g=0;g<40;g++)assert(M.winChance(g+1)>M.winChance(g));assert(Math.abs(M.winChance(-10)-25)<1e-9)
const {all}=require('./balance.cjs'),seen=[[0,40],[10,40],[20,40]].map(([g,n])=>{const w=all(99,99-g,n)*100;assert(Math.abs(w-M.winChance(g))<5,'gap '+g+' '+w);return g+': '+w.toFixed(0)+'%'})
// styles swing close fights and fade in mismatches
const wb=g=>rate(mk('Wrestler',90-g),mk('Boxer',90),500)
assert(wb(0)>.56);assert(wb(8)>.26);assert(wb(20)<.32)
for(const a of S)for(const b of S)assert(Math.abs(M.styleWin(a,b)+M.styleWin(b,a)-100)<1e-9)
// staging leaves the visible ratings alone and is fair in both corners
const [x,y]=M.matchup(M.roster[0],M.roster[1]),[y2,x2]=M.matchup(M.roster[1],M.roster[0]);for(const k of M.STATS){assert(Math.abs(x[k]-x2[k])<1e-9&&Math.abs(y[k]-y2[k])<1e-9)}
console.log('Ratings verified. Better fighter wins by gap',seen.join(', '))
