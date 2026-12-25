// No DOM or game state dependency. One registry per game or preview.
function createBonRig(skins, fallback) {
 const profiles=new Map()
 if(!Object.prototype.hasOwnProperty.call(skins,fallback))throw Error('Missing default skin')
 const profile=f=>profiles.get(f.id)||f.rig||{}
 function skin(f){
  const id=profile(f).skin||f.id
  return Object.prototype.hasOwnProperty.call(skins,id)?id:fallback
 }
 function register(id,{skin:look,moves={}}={}){
  if(look&&!Object.prototype.hasOwnProperty.call(skins,look))throw Error('Unknown skin '+look)
  profiles.set(id,{skin:look,moves:{...moves}})
 }
 // Replacement art uses the same root, timing, orientation and layer as the base.
 function paint(ctx,f,corner,key,frame,role,layer,image,cell,cols=32){
  const custom=profile(f).moves?.[key]?.[role]?.[layer]
  const replacement=custom?.[corner]
  if(key.startsWith('exchange/')&&replacement?.naturalWidth===21*72)frame=Math.floor(frame/2)
  if(replacement?.naturalWidth>=72*(frame+1)&&replacement.naturalHeight>=64){
   image=replacement;cell=frame;cols=image.naturalWidth/72
  }else if(!profiles.has(f.id)){
   const original=skin(f)==='dom'&&image?.naturalWidth&&!globalThis.MMA?.looks?.bank.moves[key]?.generated
   const tile=!original&&globalThis.MMA?.looks?.sprite(f,corner,key,frame,role,layer)
   if(tile){ctx.drawImage(tile,-36,-58);return}
  }
  ctx.drawImage(image,72*(cell%cols),64*Math.floor(cell/cols),72,64,-36,-58,72,64)
 }
 // Joint-space import for another renderer. Offsets are in the lead's coordinate system.
 function sample(bank,key,progress,lead,partner){
  const move=bank.moves[key]
  if(!move)throw Error('Unknown clip '+key)
  const variant=f=>move[skins[skin(f)].heavy?'heavy':'standard']
  const u=Math.min(1,Math.max(0,progress))
  const at=rows=>rows[Math.round(u*(rows.length-1))]
  const [a,x,b,y,z,front]=move.frames?at(move.frames):[at(variant(lead))[0],-15,at(variant(partner))[1],15,-1,0]
  const layer=(role,id,offset)=>({role,offset,pose:bank.poses[id]})
  const result=[layer('partner',b,y),layer('lead',a,x)]
  if(front)result.reverse()
  if(z>=0)result.push(layer(result[0].role,z,result[0].offset))
  return result
 }
 // Bespoke career art keeps its own frames
 const custom=(f,key)=>!!profile(f).moves?.[key]
 return {sample,register,custom,remove:id=>profiles.delete(id),skin,heavy:f=>skins[skin(f)].heavy,paint}
}
if(typeof module!=='undefined'&&module.exports)module.exports=createBonRig

