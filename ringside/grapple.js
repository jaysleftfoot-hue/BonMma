const holds=GRAB_DATA,gripSheets={}
for(const [k,url] of Object.entries(GRAB_ART)){
 const im=new Image;im.src=url;gripSheets[k]=im
}
let grappling=true,epoch=0
$('switch').onclick=()=>{grappling=!grappling;epoch=time;$('switch').textContent=grappling?'Strikes':'Grabs';freeze=false;$('freeze').textContent='Pause'}
function grabScene(menu,v,acts,t){
 if(reduce)return
 if(menu&&grappling){
  const reel=[['tieup',0],['trip',0],['pin',0],['takeback',0],['neck',0],['stuffed',1],['takedown',1],['hold',1],['pass',1],['mount',1]]
  const clock=(time-epoch)/1300,[clip,who]=reel[Math.floor(clock)%reel.length]
  return [clip,who,Math.min(24,Math.floor(clock%1*30))]
 }
 const event=acts.grab
 if(!event)return
 let {action,who,landed}=event
 if(!landed){
  action=({tieup:'denied',trip:'balance',takedown:'stuffed',breakoff:'balance'})[action]||'pressure'
 }
 if(action==='pressure'||['kimura','triangle','armbarT','rnc'].includes(action)){
  if(v.top==null)return
  action=v.pos==='back'?'neck':v.pos==='guard'?'hold':'pin'
  who=v.top
 }
 const step=Math.min(24,Math.floor(t*.45))
 if(action==='breakoff')return ['tieup',who,24-step]
 if(holds[action])return [action,who,step]
}
function renderGrip(x,w,f,[clip,who,j]){
 let [first,ax,second,bx]=holds[clip][j]
 const actors=[[second,bx,1-who],[first,ax,who]]
 if(clip==='neck'||clip==='takeback'&&j>17)actors.reverse()
 for(const [pose,offset,i] of actors){
  const id=f[i].id,alt=gripSheets[id],sheet=alt||gripSheets.base
  const cell=alt?2*pose+i:4*pose+2*Number(id==='brusk')+i
  x.save();x.translate(Math.floor(w/2)+(who?-offset:offset),74);x.scale(i?-1:1,1)
  x.fillStyle='#33394b45';x.beginPath();x.ellipse(0,1,14,2,0,0,7);x.fill()
  x.drawImage(sheet,cell%32*72,Math.floor(cell/32)*64,72,64,-36,-58,72,64)
  x.restore()
 }
}
