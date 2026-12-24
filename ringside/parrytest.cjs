// Parry outcomes: attempt, success and fail are engine results, each settled once.
const fs=require('fs'),orig=fs.readFileSync('ringside/check.cjs','utf8')
eval(orig.slice(0,orig.indexOf('for(let t=0;'))+`
const assert=require('assert'),plan={area:'feet',tempo:'normal'},seen={success:0,fail:0,kick:0,none:0,used:0,expired:0}
for(let seed=1;seed<=4000;seed++)for(const d of [0,1]){
 const a=1-d,s=MMA.create('vance','dunmo',3,seed*7919);s.f[0].kit=s.f[1].kit=['uppercut','overhand'];MMA.startRound(s,plan,plan)
 const thrown=['jab','cross','uppercut','overhand','legkick','headkick','sprawl','takedown'][seed%8],mv=[];mv[d]='parry';mv[a]=thrown
 const gas=s.f[a].stam,ev=MMA.step(s,...mv),tried=ev.filter(e=>e.parry==='attempt'),done=ev.filter(e=>e.parry&&e.parry!=='attempt')
 assert.equal(tried.length,1);assert.equal(tried[0].who,d);assert.equal(s.f[d].rs[0].tries,1)
 assert(done.length<=1)
 for(const e of ev){assert(e.action&&e.view&&e.origin);assert(!/undefined|{/.test(e.text))}
 if(['sprawl','takedown'].includes(thrown)){assert.equal(done.length,0);assert.equal(s.f[d].counter,0);seen.none++;continue}
 if(!done.length)continue
 const e=done[0];assert.equal(e.versus,thrown);assert.equal(e.who,d);assert.equal(e.kind,'parry')
 assert.equal(s.f[a].rs[0].thrown,1+ev.filter(x=>x.who===a&&x.flow&&x.link!=null&&x.action!=='parry').length)
 assert.equal(e.view.board[a].thrown,1)
 if(thrown.includes('kick')){assert.equal(e.parry,'fail');seen.kick++}
 if(e.parry==='fail'){assert.equal(s.f[d].counter,0);seen.fail++;continue}
 // success: nothing lands, the puncher pays, the window opens once
 seen.success++
 assert.equal(s.f[a].rs[0].landed,0);assert.equal(s.f[d].head,100);assert(gas-s.f[a].stam>MMA.moves[thrown].cost*.35)
 assert.equal(s.f[d].counter,1);assert.equal(s.f[d].rs[0].parries,1);assert.equal(s.cue[d],'parried')
 const m=MMA.moment(s,d);assert(m.options.length===3)
 const open=MMA.odds(s,d,'jab');s.f[d].counter=0;assert(open>MMA.odds(s,d,'jab'));s.f[d].counter=1
 const next=[];next[a]='circle';next[d]=seed%2?'cross':'circle';MMA.step(s,...next)
 assert.equal(s.f[d].counter,0);seen[seed%2?'used':'expired']++
}
for(const k in seen)assert(seen[k]>20,k+' '+seen[k])
// ordinary misses never claim a parry, in the data or in the events
for(const m of Object.values(MMA.moves))for(const t of m.miss||[])assert(!/parr/i.test(t),t)
for(let seed=1;seed<200;seed++){const s=MMA.create('vance','dunmo',3,seed);MMA.startRound(s,plan,plan);assert(MMA.step(s,'jab','block').every(e=>!e.parry))}
// art follows the event for both corners
let now=0
for(const who of [0,1])for(const parry of ['attempt','success','fail'])for(const versus of ['jab','cross','uppercut','overhand','legkick']){
 const acts=['',''];acts[who]='block';acts.event={parry,versus,who,kind:parry==='attempt'?'def':'parry',action:'parry',pos:'range',top:null,text:''}
 MMA.draw(el('cv'),MMA.roster.slice(0,2),{pos:'range',top:null},acts)
 for(let t=0;t<40;t++){calls=[];frame(now+=33);assert(calls.length>=2&&calls.every(c=>c.every(Number.isFinite)))}
}
console.log('Parry outcomes verified',JSON.stringify(seen))
`)
