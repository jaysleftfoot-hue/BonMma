const fs=require('fs'),orig=fs.readFileSync('ringside/check.cjs','utf8')
eval(orig.slice(0,orig.indexOf('for(let t=0;')).replace('if(args.length===8&&args[2]===72)','if(args.length===8&&args[2]===72)images.push(im);if(args.length===8&&args[2]===72)')+`
const assert=require('assert'),rig=MMA.rigs,images=[],data=JSON.parse(fs.readFileSync('ringside/BonRig.json'))
const hero={...MMA.roster[0],id:'rookie'},other=MMA.roster[1]
assert.equal(rig.skin(hero),'vance')
for(const width of [21,41]){
const strips=[0,1].map(()=>({naturalWidth:72*width,naturalHeight:64}))
rig.register(hero.id,{skin:'quill',moves:{'exchange/jab':{lead:{body:strips}}}})
assert.equal(rig.skin(hero),'quill')
let now=width*10000
for(let corner of [0,1])for(let action of ['jab','cross','gelbow','headkick','takedown','triangle']){
 const a=[],pos=['gelbow','triangle'].includes(action)?'guard':'range',top=pos==='range'?null:action==='triangle'?1-corner:corner
 a.event={kind:'hit',action,who:corner,pos,top,text:''}
 if(action==='headkick')a[corner]='highKick'
 if(action==='takedown')a.grab={action,who:corner,landed:true}
 if(action==='triangle')a.submission={key:action,top,phase:'enter'}
 MMA.draw(el('cv'),corner?[other,hero]:[hero,other],{pos,top},a)
 for(let t=0;t<32;t++){
  images.length=calls.length=0;frame(now+=30)
  assert(images.length>=2)
  assert.equal(images.includes(strips[corner]),action==='jab')
  assert(!images.includes(strips[1-corner]))
 }
}
}
rig.remove(hero.id);assert.equal(rig.skin(hero),'vance')
for(const [k,m] of Object.entries(data.moves)){
 for(let t=0;t<=50;t++)for(const item of rig.sample(data,k,t/50,hero,other)){
  assert(item.pose&&Number.isFinite(item.offset))
 }
 for(const frames of m.frames?[m.frames]:[m.standard,m.heavy])for(const row of frames){
  for(const id of row.length===2?row:[row[0],row[2],row[4]]){
   if(id===-1)continue
   const [p]=data.poses[id]
   for(const joint of 'hnpabcd')assert(p[joint].flat().every(Number.isFinite),k)
  }
 }
}
console.log('Career fallback, isolated jab override, both corners, all',Object.keys(data.moves).length,'portable tracks OK')
`)
