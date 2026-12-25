// Good Boys Resolution: Christian's alone, only under 25 percent body health, and then nobody gets out
const assert=require('assert'),{M}=require('./balance.cjs'),plan={area:'ground',tempo:'normal'},K='goodboys',H=M.roster.find(f=>f.id==='manager')
assert(M.overall(H)>=90&&M.overall(H)<M.overall(require('./dom.js').fighter)&&H.sub===99&&H.spec==='Jiu-jitsu');assert.equal(H.sigName,'Good Boys Resolution')
for(const f of [...M.roster,require('./dom.js').fighter])assert.equal(M.knows(f,K),f.id==='manager',f.name)
let n=0
for(const [pos,top] of [['guard',0],['guard',1],['side',0],['side',1],['mount',0],['mount',1],['back',0],['back',1],['clinch',null]])for(const [bar,v,open] of [['body',24.9,true],['body',1,true],['body',25,false],['body',60,false],['head',3,false],['legs',3,false]])for(let k=0;k<6;k++){
 const s=M.create('manager','vance',3,k*91+1);M.startRound(s,plan,plan);s.pos=pos;s.top=top;s.f[1][bar]=v;assert.equal(M.legal(s,0).includes(K),open,pos+top+bar+v);assert(!M.legal(s,1).includes(K));if(!open)continue
 assert.equal(M.think(s,0),K);assert.equal(M.odds(s,0,K),1);if(top!=null)assert(M.matPrompt(s,'cover').options.some(o=>o.id===K&&o.hint==='Ends it now'))
 const ev=M.step(s,K,M.legal(s,1).find(z=>M.moves[z].kind==='defend'));assert.equal(s.phase,'over');assert.deepEqual([s.result.winner,s.result.method,s.result.detail],[0,'Submission','Good Boys Resolution']);assert(ev.some(e=>/Good Boys Resolution! /.test(e.text))&&/TAPS/.test(ev.at(-1).text));assert(ev.every(e=>!/undefined|[{}]/.test(e.text)));n++}
// from inside another hold too
{const s=M.create('manager','vance',3,4);M.startRound(s,plan,plan);s.pos='side';s.top=0;s.sub={n:1,by:0,id:'kimura',grip:20};s.f[1].body=20;assert.equal(M.think(s,0),K);assert(M.matPrompt(s,'peel').options.some(o=>o.id===K));M.step(s,K,'explode');assert.equal(s.result.detail,'Good Boys Resolution')}
// it has to turn up in real fights, without being every fight
let used=0,open=0;const N=1500;for(let k=0;k<N;k++){const i=k%2,o=M.roster[k%16],s=M.create(...(i?[o,H]:[H,o]),3,k*7919+3);while(s.phase!=='over'){if(s.phase==='plan'){M.startRound(s,M.planAI(s,0),M.planAI(s,1));continue}for(const j of [0,1]){const m=M.moment(s,j);if(m)M.choose(s,j,m,M.chooseAI(s,j,m))}M.step(s,M.think(s,0),M.think(s,1))}used+=s.result.detail==='Good Boys Resolution'}
assert(used/N>.1&&used/N<.32,'used '+used/N);console.log('Finisher verified.',n,'activations, none escaped. It ends',Math.round(used/N*100)+'% of his fights')
