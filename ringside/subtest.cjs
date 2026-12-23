const fs=require('fs')
const orig=fs.readFileSync('ringside/check.cjs','utf8')
eval(orig.slice(0,orig.indexOf('for(let t=0;')).replace("if(args.length===8&&args[2]===72)", "if(args.length===8&&[72,192].includes(args[2]))")+ `
const assert=require('assert')
const cat=JSON.parse(fs.readFileSync('ringside/sub.json'))
let now=0,tests=0
const go=()=>{calls=[];frame(now+=33);assert(calls.every(a=>a.every(Number.isFinite)))}
assert.equal(Object.values(MMA.moves).filter(m=>m.kind==='sub'&&!m.art).length,10)
for(let [k,v] of Object.entries(cat)){
 MMA.draw(el('tcv'),MMA.roster.slice(0,2),{pos:'range',top:null})
 el('tech').value=k;el('tech').onchange()
 let cuts=0
 for(let i=0;i<93;i++){go();assert(calls.length>0);if(calls[0][4]===192)cuts++}
 assert(cuts>20)
 for(let top of [0,1]){
  let move=k==='kimuraB'?'kimura':k,who=v.bot?1-top:top,success=false
  for(let seed=1;seed<400&&!success;seed++){
   let s=MMA.create('renn','dunmo',3,seed*13077)
   for(const f of s.f)f.bjj=99 // this test is about the animations, so both fighters know every technique
   MMA.startRound(s,{area:'ground',tempo:'normal'},{area:'ground',tempo:'normal'})
   s.pos=v.pos.toLowerCase();s.top=top
   assert(MMA.legal(s,who).includes(move),k)
   let def=v.bot?'control':'cover'
   let result=MMA.step(s,...(who?[def,move]:[move,def]))
   if(s.sub){
    assert(result.some(e=>e.action===move&&e.view.sub))
    let events=MMA.step(s,...(who?['tap','squeeze']:['squeeze','tap']))
    assert.equal(s.result.method,'Submission')
    assert.equal(s.result.winner,who)
    assert(events.some(e=>e.kind==='end'&&e.view.sub.id===move))
    for(let phase of ['enter','miss','lock','release','finish']){
     let acts=[];acts.submission={key:k,top,phase}
     MMA.draw(el('cv'),s.f,s,acts)
     let scans=0
     for(let n=0;n<55;n++){go();if(calls[0][4]===192)scans++}
     assert((scans>0)===(phase==='finish'))
    }
    tests++;success=true
   }
  }
  assert(success,k)
 }
}
console.log('Passed',tests,'submission variants and corners')
`+orig.slice(orig.indexOf('function tap(')))
