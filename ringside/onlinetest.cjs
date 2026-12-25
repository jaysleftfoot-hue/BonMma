// PLAY A FRIEND: the engine asks either corner fairly, and the line survives drops, repeats, strangers and junk
const assert=require('assert'),path=__dirname+'/../local/game/';
require(path+'data.js');require(path+'engine.js');const M=globalThis.MMA;
const plan=()=>({area:'ground',tempo:'normal'});
// 1. Two people choosing at once: every prompt is legal, hides the other man's move, and neither corner is favored
{let wins=[0,0],mat=[0,0],shots=[0,0];
 const smart=p=>{let best=null,v=-1;for(const o of p.options){const x=o.odds??(/([+-]\d+)%/.exec(o.hint)?50+ +RegExp.$1:30);if(x>v){v=x;best=o.id}}return best};
 const A=M.roster[2].id,B=M.roster[7].id;
 for(let k=0;k<400;k++){const flip=k%2,s=M.create(flip?B:A,flip?A:B,3,k*7919+3);let who=k%4<2?0:1;                 // who thinks; the other goes on instinct
  while(s.phase!=='over'){if(s.phase==='plan'){M.startRound(s,plan(),plan());assert(!s.mats);continue}
   if(s.shot){for(const i of [0,1]){const p=M.shotPrompt(s,i,true);if(!p)continue;shots[i]++;assert(p.options.length&&p.options.every(o=>M.shotWays(s,i).includes(o.id)));assert(/right now/.test(p.cue));M.shotCall(s,i===who?p.options[0].id:null,i)}M.step(s)}
   else if(s.top!=null){const auto=[M.think(s,0),M.think(s,1)],p=[0,1].map(i=>M.matPrompt(s,auto[1-i],i,true));
    p.forEach((q,i)=>{mat[i]++;assert(q.options.every(o=>M.legal(s,i).includes(o.id)));assert(/right now/.test(q.cue));if(!s.sub){assert.equal(q.top,s.top===i);assert(q.title.endsWith(s.top===i?'Top':'Bottom'))}else assert(q.title.includes(s.sub.by===i?'Finish':'Escape'));
     // what blue sees must not depend on what red is about to do
     const other=M.legal(s,1-i).find(m=>m!==auto[1-i]);if(other)assert.deepEqual(M.matPrompt(s,other,i,true),q)});
    M.matDuel(s,[0,1].map(i=>i===who?smart(p[i]):i&&k%3?'nonsense':null),auto,p)}
   else M.step(s,M.think(s,0),M.think(s,1))}
  if(s.result.winner!=null)wins[s.result.winner===who?0:1]++;assert.deepEqual(JSON.parse(JSON.stringify(s)).result,s.result)}
 assert(mat[0]>500&&mat[1]===mat[0]&&shots[0]>50&&shots[1]>50);console.log('mat prompts',mat,'shot prompts',shots,'thinker/instinct',wins)}
// 2. The one-player prompts are what they always were
{const s=M.create(M.roster[1].id,M.roster[2].id,3,11);M.startRound(s,plan(),plan());let seen=0;while(s.phase==='fight'){if(s.top!=null&&!s.shot){const r=M.think(s,1),p=M.matPrompt(s,r);seen++;assert(!/right now/.test(p.cue));M.matStep(s,p.options[0].id,r)}else M.step(s,M.think(s,0),M.think(s,1))}}

// 3. THE LINE, over a pretend relay that can lose, repeat and cut
const relay={subs:new Set(),lose:0,twice:0,down:false,seen:[]};
globalThis.WebSocket=class{
 constructor(){this.readyState=0;setTimeout(()=>{if(relay.down)return this.close();this.readyState=1;this.onopen?.()},2)}
 send(b){const t=b[0]>>4,at=()=>{let i=1;while(b[i++]&128);return i};
  if(t===1)this.back([0x20,2,0,0]);
  if(t===8){const i=at()+2,n=b[i]*256+b[i+1];this.topic=Buffer.from(b.slice(i+2,i+2+n)).toString();relay.subs.add(this);this.back([0x90,3,0,1,0])}
  if(t===3){const i=at(),n=b[i]*256+b[i+1],topic=Buffer.from(b.slice(i+2,i+2+n)).toString();relay.seen.push(Buffer.from(b.slice(i+2+n)));if(Math.random()<relay.lose)return;
   for(const s of relay.subs)if(s.topic===topic)for(let k=0;k<(Math.random()<relay.twice?2:1);k++){const c=Math.ceil(b.length/2);s.back(b.slice(0,c));s.back(b.slice(c))}}}   // in two pieces, as the network may
 back(b){setTimeout(()=>this.readyState===1&&this.onmessage?.({data:new Uint8Array(b).buffer}),1)}
 close(){if(this.readyState===3)return;this.readyState=3;relay.subs.delete(this);setTimeout(()=>this.onclose?.(),1)}};
globalThis.document={addEventListener(){},removeEventListener(){},visibilityState:'visible'};
const real=setInterval,every=globalThis.setInterval=(f,ms)=>real(f,ms/40);const now=Date.now;const zero=now();Date.now=()=>zero+(now()-zero)*40;     // a minute passes in 1.5 seconds
require(path+'net.js');const nap=ms=>new Promise(r=>setTimeout(r,ms)),until=async(f,why)=>{for(let i=0;i<600;i++){if(f())return;await nap(10)}throw Error('waited too long: '+why)};
const side=async(side,code)=>{const x={log:[],msgs:[]};x.line=await M.link({side,code,tell(e,v){e==='msg'?x.msgs.push(v):x.log.push(e);if(e==='open')x.code=v}});return x};
(async()=>{
 assert.equal(M.link.clean(' ab-c 2o34 '),'ABC234');assert(M.link.valid('ABC234'));assert(!M.link.valid('ABC23'));assert(!M.link.valid('ABC231'));
 for(const b of M.BROKERS.keys())for(let i=0;i<40;i++){const c=M.link.newCode(b);assert(M.link.valid(c));assert.equal(M.link.brokerOf(c),b)}
 const nasty=M.link.safe(JSON.parse('{"a":"<img src=x onerror=1>","__proto__":{"x":1},"n":1e999,"l":[{"b\\"<":true}]}'));assert(!/[<>"]/.test(nasty.a+Object.keys(nasty.l[0])));assert.equal(nasty.x,undefined);assert.equal(nasty.n,null);
 const red=await side(0);await until(()=>red.code,'a code');const blue=await side(1,red.code);await until(()=>red.log.includes('peer')&&blue.log.includes('peer'),'both in the room');
 // a third phone is turned away and cannot slip anything in
 const third=await side(1,red.code);await until(()=>third.log.includes('full'),'full');third.line.send({t:'pick',id:'x'});third.line.close();
 // a wrong code hears nothing
 const wrong=await side(1,M.link.newCode(0));await nap(120);assert(!wrong.log.includes('peer'));wrong.line.close();
 // losses and repeats: all of it arrives, once, in order
 relay.lose=.3;relay.twice=.3;for(let i=0;i<60;i++){red.line.send({i});blue.line.send({i})}
 await until(()=>red.msgs.length>=60&&blue.msgs.length>=60,'60 messages');for(const x of [red,blue])assert.deepEqual(x.msgs.map(m=>m.i),[...Array(60).keys()]);
 // the relay goes away in the middle and comes back
 relay.lose=relay.twice=0;relay.down=true;for(const s of [...relay.subs])s.close();red.line.send({i:60});blue.line.send({i:60});await until(()=>red.log.includes('lost')&&blue.log.includes('lost'),'noticed');
 relay.down=false;await until(()=>red.msgs.length===61&&blue.msgs.length===61&&red.log.includes('back')&&blue.log.includes('back'),'came back');
 // nothing readable ever crossed the relay
 assert(relay.seen.length>100&&relay.seen.every(b=>!b.includes('ping')&&!b.includes(red.code)));
 blue.line.close();await until(()=>red.msgs.at(-1).t==='bye','goodbye');red.line.close();
 console.log('Play a friend verified');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
