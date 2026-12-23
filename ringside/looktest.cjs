// Exercise the joint renderer independently of the legacy atlas tests.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
require('../local/game/data.js')
const bank=require('./BonRig.json'), source=fs.readFileSync('ringside/looks.js','utf8')
MMA.rigs=require('./rig-core.js')(require('./skins.json'),'vance')
function createElement(){
 const pixels=new Uint32Array(72*64)
 const ctx={save(){},restore(){},rotate(){},translate(){},scale(){},fillRect(x,y,w,h){
  assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&/^#[\da-f]{6}$/i.test(this.fillStyle))
  pixels.fill(parseInt(this.fillStyle.slice(1),16),x+y*72,x+y*72+w)
 }}
 return {getContext:()=>ctx,pixels}
}
vm.runInNewContext(source,{MMA,POSE_BANK:bank,CanvasRenderingContext2D:class{},document:{createElement}})
const {sprite,cast}=MMA.looks
const seen=new Set()
for(const f of MMA.roster){
 assert.ok(cast[f.id].home&&cast[f.id].bio)
 const idle=sprite(f,0,'strike/idle',0,'lead','body')
 seen.add(Buffer.from(idle.pixels.buffer).toString('base64'))
 for(const k of ['strike/highKick','exchange/jab','sub/triangle','grab/takedown']){
  for(const i of [0,1])for(const r of ['lead','partner'])assert.ok(sprite(f,i,k,8,r,'body'))
 }
}
assert.equal(seen.size,MMA.roster.length)
for(const [group,file] of [['exchange','extra'],['sub','sub'],['grab','grab']]){
 for(const [k,track] of Object.entries(require('./'+file+'.json'))){
  const key=group+'/'+k,rows=bank.moves[key].frames
  assert.equal(rows.length,(track.frames||track).length,key)
  const j=rows.findIndex(row=>row[4]>=0)
  if(j>=0)assert.ok(sprite(MMA.roster[0],0,key,j,'partner','overlay'))
 }
}
console.log('Distinct roster tiles, both corners and joint tracks verified')
