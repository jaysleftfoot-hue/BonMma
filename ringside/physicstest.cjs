// Bodies must be stable, honest about force, and end up on the mat when the lights go out
const assert=require('node:assert/strict'),P=require('./physics.js'),bank=require('./BonRig.json')
const pose=(k,j,r=0)=>bank.poses[bank.moves[k].frames[j][r]][0],guard=pose('exchange/jab',0),dt=1/60
const stand=()=>{const a=P.body(0,-15),b=P.body(1,15);for(let i=0;i<40;i++){P.aim(a,guard,-15,dt);P.aim(b,guard,15,dt);P.step([a,b],dt)}return [a,b]}
const run=(ab,n,f)=>{for(let i=0;i<n;i++){for(const b of ab)P.aim(b,guard,b.side?15:-15,dt);P.step(ab,dt);f?.(i)}}
const ok=b=>b.pts.every(p=>Number.isFinite(p.x+p.y)&&p.y<=.01&&Math.abs(p.x)<130),bones=b=>Math.max(...P.BONES.map(([i,j,l])=>Math.hypot(b.pts[i].x-b.pts[j].x,b.pts[i].y-b.pts[j].y)/l))
// 1. undisturbed, he does exactly what the animation says, even through a fast punch
{const ab=stand();assert(P.view(ab[0]).off<.6,'rest '+P.view(ab[0]).off);let worst=0
 for(let i=0;i<41;i++){P.aim(ab[0],pose('exchange/cross',i),-15,dt);P.aim(ab[1],guard,15,dt);P.step(ab,dt);worst=Math.max(worst,P.view(ab[0]).off)}assert(worst<4.5,'keeps up '+worst)}
// 2. more force moves him more, he recovers, and where it lands matters
const snap=(at,pow,vx=-1,vy=0)=>{const ab=stand(),n={head:'h',body:'p',legs:'c0'}[at],x0=P.joint(ab[1],n).x;P.hit(ab[1],at,-vx,vy,pow);let m=0;run(ab,70,()=>{assert(ok(ab[1]));assert(bones(ab[1])<1.9);m=Math.max(m,Math.abs(P.joint(ab[1],n).x-x0))});return [m,P.view(ab[1]).off,Math.abs(ab[1].x-15)]}
const jab=snap('head',.6),big=snap('head',1.8),body=snap('body',1.2),leg=snap('legs',1.2)
assert(big[0]>jab[0]*1.7&&jab[0]>1.5,'force '+jab+' '+big);for(const r of [jab,big,body,leg])assert(r[1]<2.5&&r[2]<3,'recovers '+r);assert(leg[0]>2&&body[0]>2)
// 3. an uppercut lifts the head, a hook does not
{const up=(()=>{const ab=stand();P.hit(ab[1],'head',.3,-1,1.4);let y=0;const y0=P.joint(ab[1],'h').y;run(ab,20,()=>{y=Math.min(y,P.joint(ab[1],'h').y-y0)});return y})();assert(up<-.9,'uppercut '+up)}
// 4. a knockout falls to the mat, stays there, and no two are the same
const falls=[]
for(const [at,vx,vy,pow] of [['head',1,0,2.2],['head',.2,-1,2.4],['head',1,.5,2.6],['body',1,0,2]]){
 const ab=stand();P.hit(ab[1],at,vx,vy,pow);P.drop(ab[1]);run(ab,150,()=>{assert(ok(ab[1]));assert(bones(ab[1])<1.6)})
 const y=ab[1].pts.map(p=>p.y);assert(Math.min(...y)>-19,'still up '+Math.min(...y).toFixed(1));assert(ab[1].still>.2,'never settles');falls.push(P.flat(P.view(ab[1]).pose).flat().map(Math.round).join())
 P.wake(ab[1]);for(let i=0;i<140;i++){ab[1].tone=Math.min(1,ab[1].tone+dt);run(ab,1)}assert(P.view(ab[1]).off<2.5,'gets up')}
assert(new Set(falls).size===falls.length)
// 5. nobody leaves the cage or stands inside the other man
{const ab=stand();for(let k=0;k<8;k++){P.hit(ab[1],'head',1,0,3);run(ab,6)}assert(Math.abs(ab[1].x)<=64);run(ab,120);assert(Math.abs(ab[1].x-15)<3)}
// 6. every authored clip can drive it
let clips=0
for(const [k,m] of Object.entries(bank.moves)){if(!m.frames)continue;clips++;const ab=stand();m.frames.forEach(([a,ax,b,bx])=>{P.aim(ab[0],bank.poses[a][0],ax,1/45);P.aim(ab[1],bank.poses[b][0],bx,1/45);P.step(ab,1/45);assert(ok(ab[0])&&ok(ab[1]),k)})}
{const ab=stand(),t=process.hrtime.bigint();run(ab,600);const ms=Number(process.hrtime.bigint()-t)/1e6/600;assert(ms<1.5,'slow '+ms);console.log(`Physics verified. Jab moves the head ${jab[0].toFixed(1)} px, a bomb ${big[0].toFixed(1)}. ${clips} clips drive it, ${ms.toFixed(2)} ms a frame`)}
