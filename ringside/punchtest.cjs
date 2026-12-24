// Punch versions: each one does its own job better than the plain punch it is built on
const assert=require('assert'),{M,mk}=require('./balance.cjs'),V=M.versions,feet={area:'feet',tempo:'normal'},L=M.types.punch.learned
assert.equal(L.length,8);for(const k of L){const m=M.moves[k],b=m.base||k;assert(m.note&&m.tech&&m.name.length<=18&&M.target.hit[k]?.length&&M.flow.after[k]&&k in M.parry.fits,k);assert(['uppercut','overhand'].includes(b));assert(!/undefined|\{[^ad]/.test([...m.hit,...m.miss,...M.target.hit[k]].join()),k)}
for(const k of M.types.kick.learned)assert(M.moves[k].note,k)
const man=(k,x={})=>({...mk('Boxer',85),kit:[k],hidden:{iq:60,agg:50,fat:50},...x}),set=(k,n,x)=>{const s=M.create(man(k),{...mk('Boxer',85),id:'b',...x},3,n*7919+1);M.startRound(s,feet,feet);return s}
const many=(k,prep=()=>{},foe='circle',N=4000)=>{const r={land:0,dmg:0,body:0,gas:0,ko:0};let head=0;for(let n=0;n<N;n++){const s=set(k,n);prep(s);const g=s.f[1].stam,e=M.step(s,k,foe).find(e=>e.who===0&&e.action!==0&&!e.flow&&['hit','big','miss'].includes(e.kind));if(!e)continue;if(e.kind!=='miss'){r.land++;const f=e.view.f[1];r.dmg+=200-f.head-f.body;if(e.target==='body'){r.body++;r.gas+=g-f.stam}else{head++;r.ko+=s.f[0].rs[0].kd>0}}}r.dmg/=r.land;r.gas/=r.body||1;r.body/=r.land;r.land/=N;r.ko/=head;return r}
const up=many('uppercut'),over=many('overhand'),quick=many('upquick'),power=many('uppower'),shovel=many('upshovel')
assert(quick.land>up.land+.05&&quick.dmg<up.dmg&&V.upquick.cost<M.moves.uppercut.cost)
assert(power.dmg>up.dmg*1.3&&power.ko>up.ko*1.5&&power.land<up.land-.04)
assert(shovel.body>up.body*1.6&&shovel.gas>up.gas*1.3&&shovel.ko<up.ko)
// links: the lead uppercut is set up better and sets up better
assert(M.flow.after.jab.upquick>M.flow.after.jab.uppercut&&M.flow.after.upquick.cross>M.flow.after.uppercut.cross&&M.flow.after.uppower.cross<M.flow.after.uppercut.cross)
// looping: loses less against a guard
const shut=k=>many(k,()=>{},'block').land/many(k).land;assert(shut('overloop')>shut('overhand')+.05,'loop')
// counter: ordinary until he misses or gets parried
const open=s=>{s.f[0].counter=1},gain=k=>many(k,open).land-many(k).land;assert(gain('overcounter')>gain('overhand')+.06);assert(many('overcounter').dmg<over.dmg)
{const s=set('overcounter',5);s.cue[0]='parried';const m=M.moment(s,0);assert(m.options.some(o=>o.name==='Counter overhand'));M.choose(s,0,m,'fire');assert.equal(M.think(s,0),'overcounter')}
// dropping: opens the takedown for two exchanges, then it is gone
{const s=set('overdrop',9),plain=M.odds(s,0,'takedown'),jab=M.odds(s,0,'jab');s.f[0].shot=2;assert(M.odds(s,0,'takedown')>plain+.15);assert.equal(M.odds(s,0,'jab'),jab);M.step(s,'circle','circle');assert.equal(s.f[0].shot,1);M.step(s,'circle','circle');assert.equal(s.f[0].shot,0)
 let set2=0;for(let n=0;n<300;n++){const s=set('overdrop',n);const e=M.step(s,'overdrop','circle')[1];if(s.pos==='range'&&s.phase==='fight'&&s.f[0].shot===2)set2++;}assert(set2>60)}
// no version is a must-have or a waste
const seen=L.map(k=>{let w=0;const N=1000;for(let n=0;n<N;n++){const s=set(k,n,{kit:['uppercut']});while(s.phase!=='over'){if(s.phase==='plan')M.startRound(s,feet,feet);else M.step(s,M.think(s,0),M.think(s,1))}w+=s.result.winner===0?1:s.result.winner==null?.5:0}w=w/N*100;assert(w>41&&w<61,k+' '+w);return M.moves[k].name+' '+w.toFixed(0)+'%'})
console.log('Punch versions verified.',seen.join(', '))
