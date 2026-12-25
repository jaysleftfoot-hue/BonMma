// The ground is weight, frames and leverage, it carries over, and the player has a real say in it
const assert=require('assert'),{M,mk}=require('./balance.cjs'),T=M.ground,plan={area:'ground',tempo:'normal'}
const set=(pos,top,hold=50,lean=0,x={},y={},n=1)=>{const s=M.create({...mk('All-rounder',85),id:'a',name:'A A'},{...mk('All-rounder',85),id:'b',name:'B B'},3,n*7919+1);M.startRound(s,plan,plan);for(const f of s.f)for(const k of M.STATS)f[k]=80;Object.assign(s.f[0],x);Object.assign(s.f[1],y);s.pos=pos;s.top=top;s.g={hold,lean,flow:null};return s}
const p=(k,i,foe,...a)=>M.odds(set(...a),i,k,foe)
// 1. control helps the man on top and buries the one below
assert(p('pass',0,null,'guard',0,85)>p('pass',0,null,'guard',0,20)+.2);assert(p('sweep',1,null,'guard',0,20)>p('sweep',1,null,'guard',0,85)+.2);assert(p('gnp',0,null,'guard',0,85)>p('gnp',0,null,'guard',0,20))
// 2. weight: forward can be rolled, back can be stood up on
assert(p('sweep',1,'gelbow','guard',0)>p('sweep',1,'control','guard',0)+.08);assert(p('getup',1,'standup','guard',0)>p('getup',1,'gelbow','guard',0)+.15);assert(p('triangle',1,'gelbow','guard',0)>p('triangle',1,'control','guard',0)+.05)
// 3. and the man on top can catch him in the act
assert(p('pass',0,'triangle','guard',0)>p('pass',0,null,'guard',0)+.15);assert(p('takeback',0,'getup','side',0)>p('takeback',0,null,'side',0)+.2)
// 4. ratings and gas are the push
assert(p('pass',0,null,'guard',0,50,0,{gof:99})>p('pass',0,null,'guard',0)+.05);assert(p('pass',0,null,'guard',0,50,0,{},{gdf:99})<p('pass',0,null,'guard',0)-.05);assert(p('pass',0,null,'guard',0,50,0,{},{stam:10})>p('pass',0,null,'guard',0)+.05)
// 5. it carries over: a near miss gains something, settling down gets heavier, frames make room
{let near=0,flat=0;for(let n=0;n<600;n++){const s=set('guard',0,60,0,{},{},n),ev=M.step(s,'gnp','sweep');if(s.pos!=='guard'||s.top!==0)continue;const h=s.g.hold;if(ev.some(e=>/made some room|not flat/.test(e.text)))near+=h<52;if(ev.some(e=>/heavier|pays for it/.test(e.text)))flat+=h>54}assert(near>10&&flat>5,near+' '+flat)}
{const a=set('guard',0,50),b=set('guard',0,50);M.step(a,'control','cover');M.step(b,'pass','fightarm');assert(a.g.hold>58);assert(b.top!==0||b.pos!=='guard'||b.g.hold<50)}
// 6. holds: the answer matters, and there is no coin flip
{const s=set('guard',0);s.sub={n:1,by:0,id:'kimura',grip:50};const e=(a,d)=>{const [x,y]=M.tug(s,a,d);return x+y};assert(e('squeeze','explode')<e('squeeze','peel')-8);assert(e('adjust','explode')>e('adjust','peel')+5);assert(e('squeeze','peel')>e('adjust','peel')-8);assert.deepEqual(M.tug(s,'squeeze','peel'),M.tug(s,'squeeze','peel'))}
// 7. the prompt tells the truth: the chance on the button is the chance he gets
for(const [k,foe] of [['pass','triangle'],['gnp','cover'],['gelbow','fightarm'],['pass','sweep']]){let shown=0,hit=0,n=0;for(let i=0;i<5000;i++){const s=set('guard',0,55,0,{},{},i),q=M.matPrompt(s,foe);assert.deepEqual(q,M.matPrompt(s,foe));if(q.blind)continue;const o=q.options.find(o=>o.id===k),was=s.f[0].rs[0].landed,ev=M.matStep(s,k,foe),mine=ev.find(e=>e.who===0&&['hit','big','move','miss'].includes(e.kind));if(!mine)continue;n++;shown+=o.odds;hit+=mine.kind!=='miss'}
 assert(n>1500&&Math.abs(shown/n-hit/n*100)<7,k+' '+foe+' shown '+shown/n+' real '+hit/n*100)}
// 8. thinking pays about what Alex set for great decisions, mashing does not
const S=Object.keys(M.styles),VAL={pass:1.2,mount:1.4,takeback:1.5,sweep:1.6,getup:1.5,reguard:.9,bridge:1.6,turnin:1.1,standup:.05}
const best=(s,q)=>{const g=s.g||{hold:50},v=s.sub?o=>{const z=/([+-]?\d+)%/.exec(o.hint);return z?(s.sub.by===0?1:-1)*z[1]+o.net*.6:-99}:o=>{const m=M.moves[o.id];if(m.kind==='defend')return o.id==='control'?(65-g.hold)/80+(s.f[0].stam<35?.4:0):o.id==='fightarm'?(g.hold-45)/90:.12;return o.odds/100*(m.kind==='strike'?m.dmg/12:m.kind==='sub'?1.1:VAL[o.id]??.8)*(s.f[0].stam<20&&o.net<-5?.4:1)};return [...q.options].sort((a,b)=>v(b)-v(a))[0].id}
const run=(pol,N)=>{let w=0;for(let k=0;k<N;k++){const s=M.create({...mk(S[k%7],85),id:'a'},{...mk(S[(k/7|0)%7],85),id:'b'},3,k*7919+5);while(s.phase!=='over'){if(s.phase==='plan'){M.startRound(s,M.planAI(s,0),M.planAI(s,1));continue}
 if(s.top!=null&&!s.shot){const r=M.think(s,1),q=M.matPrompt(s,r);assert(q.options.length>=2&&q.options.every(o=>M.legal(s,0).includes(o.id)));if(!s.sub)assert(q.hold>=4&&q.hold<=96&&Math.abs(q.lean)<=1);M.matStep(s,pol==='best'?best(s,q):q.options[(k*31+s.n*17)%q.options.length].id,r)}else{if(!s.shot)for(const i of [0,1]){const m=M.moment(s,i);if(m)M.choose(s,i,m,M.chooseAI(s,i,m))}M.step(s,M.think(s,0),M.think(s,1))}
 if(s.g)assert(s.top!=null&&Number.isFinite(s.g.hold)&&Number.isFinite(s.g.lean));else assert(s.top==null||s.phase!=='fight')}
 w+=s.result.winner===0?1:s.result.winner==null?.5:0}return w/N*100}
const good=run('best',+process.env.N||1500),mash=run('mash',900);assert(good>55&&good<67,'smart '+good);assert(mash<43,'mash '+mash)
console.log('Ground physics verified. Even fight: reading the mat wins '+good.toFixed(0)+'%, mashing wins '+mash.toFixed(0)+'%')
