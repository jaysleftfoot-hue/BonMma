const fs=require('fs'),orig=fs.readFileSync('ringside/check.cjs','utf8')
eval(orig.slice(0,orig.indexOf('for(let t=0;'))+orig.slice(orig.indexOf('function tap('),orig.indexOf('tap(\'start\')'))+`
const assert=require('assert')
assert(el('picks').innerHTML.includes('Locked: Dom'));assert(!el('picks').innerHTML.includes('data-id="dom"'));{TOTT.save.unlocked=['dom'];TOTT.show('menu');assert(el('picks').innerHTML.includes('data-id="dom"'));}
tap('p-dom',{id:'dom'});tap('start')
const elem=el('videoboard'),cv=el('cv')
cv.clientWidth=390;cv.clientHeight=213;frame(33)
assert(elem.innerHTML.includes('MARIONI, strikes 0/0'))
assert(el('hud').innerHTML.includes('MARIONI'))
assert.equal(MMA.rigs.skin({id:'dom'}),'dom')
for(const playerCorner of [0,1]){
 const fight=MMA.create(...(playerCorner?['dom','brusk']:['brusk','dom']),3,18)
 const guest=MMA.dom,after=(mode,winner,unlocked=[])=>guest.afterFight({playerCorner,mode,unlocked,fight:{...fight,phase:'over',result:{winner}}})
 assert(guest.available('demo')&&!guest.available('career'))
 assert.deepEqual(after('career',playerCorner),['dom'])
 assert.deepEqual(after('demo',playerCorner),[])
 assert.deepEqual(after('career',null),[])
 assert.deepEqual(after('career',1-playerCorner),[])
 assert.deepEqual(after('career',playerCorner,['dom']),['dom'])
 const plan={area:'ground',tempo:'normal'}
 MMA.startRound(fight,plan,plan)
 for(const action of ['cross','headkick','takedown','gnp','triangle']){
  const a=[],who=1-playerCorner,pos=['gnp','triangle'].includes(action)?'guard':'range',top=pos==='range'?null:action==='triangle'?playerCorner:who
  a.event={action,who,pos,top,kind:'hit',text:''}
  if(action==='headkick')a[who]='highKick'
  if(action==='takedown')a.grab={action,who,landed:true}
  if(action==='triangle')a.submission={key:action,top,phase:'enter'}
  MMA.draw(cv,fight.f,{top,pos},a)
  for(let t=0;t<31;t++){calls=[];frame(1000+5000*playerCorner+t*30);assert(calls.length>=2)}
 }
}
let events=0
for(let seed=1;seed<=25;seed++){
 const s=MMA.create(...(seed%2?['dom','brusk']:['vance','dom']),3,seed*9921)
 const plan={area:'feet',tempo:'normal'}
 MMA.startRound(s,plan,plan)
 for(let j=0;j<15&&s.phase==='fight';j++){
  const before=BonBoard.totals(s.f)
  const out=MMA.step(s,MMA.think(s,0),MMA.think(s,1))
  for(const e of out){
   events++;assert(!e.text.includes('undefined'))
   if(e.kind==='def')assert.equal(e.view.board[0].landed,before[0].landed)
   for(const i of [0,1])for(const k of BonBoard.fields)assert(e.view.board[i][k]>=before[i][k])
  }
  if(out.length)assert.deepStrictEqual(out.at(-1).view.board,BonBoard.totals(s.f))
 }
}
const totals=BonBoard.totals([{rs:[{ctrl:50,kd:1},{ctrl:44,kd:1}]},{rs:[]}])
assert.equal(totals[0].kd,2)
assert(BonBoard.render({values:totals}).includes('1:34'))
console.log('Verified Dom in both corners, unlock rules, cumulative totals and',events,'event snapshots')
`)
