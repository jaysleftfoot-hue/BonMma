(()=>{
const M=MMA,original=M.draw,atlas=new Image,clips=CLIPS,ads=ADS.map(url=>{let a=new Image;a.src=url;return a})
let reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
RIG_FACTORY
const rigs=M.rigs=createBonRig(RIG_SKINS,'vance'),skinOf=rigs.skin
atlas.src='RIG'
const shots=['punch','bodyPunch','lowKick','bodyKick','highKick']
let state,time=0,prev=0,lastAd=-1,slow=false,freeze=false
const $=id=>document.getElementById(id)
$('slow').onclick=()=>{slow=!slow;$('slow').setAttribute('aria-pressed',slow)}
$('freeze').onclick=()=>{freeze=!freeze;$('freeze').textContent=freeze?'Resume':'Pause'}
M.draw=(cv,f,v,acts=[],tick=0)=>{
 const same=state?.cv===cv&&state.f[0].id===f[0].id&&state.f[1].id===f[1].id;
 if(state?.cv!==cv||state.f[0].id!==f[0].id||state.f[1].id!==f[1].id||state.f[0].rig?.skin!==f[0].rig?.skin||cv.id==='cv'&&state.acts!==acts||cv.id==='ocv'&&state.v.winner!==v.winner)state={cv,f,v,acts,start:time,from:same&&cv.id==='cv'&&acts.event?.motion?.blend&&!acts.event.koBeat?state.actors:null};
 state.v=v
 f.forEach((p,i)=>{sheet(skinOf(p)+i);sheet(skinOf(p)+'-strike')})
 state.tick=tick
}
document.fonts?.load?.('10px "Bon Block"');document.fonts?.load?.('16px "Bon Text"') // canvas text cannot wait for a stylesheet
const holds=GRAB_DATA,gripSheets={}
for(const [k,url] of Object.entries(GRAB_ART)){
 const im=new Image;im.src=url;gripSheets[k]=im
}
let grappling=true,epoch=0
$('switch').onclick=()=>{grappling=!grappling;epoch=time;$('switch').textContent=grappling?'Strikes':'Grabs';freeze=false;$('freeze').textContent='Pause'}
function grabScene(menu,v,acts,t){
 if(reduce&&menu)return
 if(menu&&grappling){
  const reel=[['tieup',0],['trip',0],['pin',0],['takeback',0],['neck',0],['stuffed',1],['takedown',1],['hold',1],['pass',1],['mount',1]]
  const clock=(time-epoch)/1300,[clip,who]=reel[Math.floor(clock)%reel.length]
  return [clip,who,Math.min(24,Math.floor(clock%1*30))]
 }
 const event=acts.grab
 if(!event){
  if(!menu&&v.top!=null&&!acts.includes('topPunch')){
   const mode=({guard:'hold',mount:'mount',side:'pin',back:'neck'})[v.pos]
   if(mode)return [mode,v.top,mode==='mount'?24:0]
  }
  if(!menu&&v.pos==='clinch'&&!acts.some(Boolean))return ['tieup',0,24]
  return
 }
 let {action,who,landed}=event
 if(!landed){
  action=({tieup:'denied',trip:'balance',takedown:'stuffed',breakoff:'balance'})[action]||'pressure'
 }
 if(action==='pressure'||['kimura','triangle','armbarT','rnc'].includes(action)){
  if(v.top==null)return
  action=v.pos==='back'?'neck':v.pos==='guard'?'hold':'pin'
  who=v.top
 }
 // A takedown is fought over halfway: hold at the hips, then carry on from there or get stuffed from there
 const part=acts.event?.stage,run=Math.floor(t*.45),step=part==='in'?(reduce?12:Math.min(12,run)):reduce?24:Math.min(24,run+(part?11:0))
 if(action==='breakoff')return ['tieup',who,24-step]
 if(holds[action])return [action,who,step]
}
function renderGrip(x,w,f,[clip,who,j],menu){
 if(physical(f)&&M.looks.bank.moves['grab/'+clip]?.frames){
  const floor=['hold','pin','neck','pass','mount','takeback'].includes(clip)?1:['trip','takedown'].includes(clip)?Math.max(0,(j-12)/12):0,rows=clipRows(f,'grab/'+clip,j,who)
  return bodies(x,w,f,'grab/'+clip,j,rows,74-3*floor,{menu})
 }
 let [first,ax,second,bx,overlay]=holds[clip][j]
 const ground=['hold','pin','neck','pass','mount','takeback'].includes(clip)
 const mat=ground?1:['trip','takedown'].includes(clip)?Math.max(0,(j-12)/12):0
 const actors=[[second,bx,1-who],[first,ax,who]]
 if(clip==='neck'||clip==='takeback'&&j>17)actors.reverse()
 if(overlay>=0)actors.push([overlay,...actors[0].slice(1)])
 for(const [pose,offset,i] of actors){
  const id=skinOf(f[i]),alt=gripSheets[id],sheet=alt||gripSheets.base
  const cell=alt?2*pose+i:4*pose+2*Number(rigs.heavy(f[i]))+i
  x.save();x.translate(Math.floor(w/2)+(who?-offset:offset),Math.round(74-3*mat));x.scale(i?-1:1,1)
  if(pose!==overlay){x.fillStyle='#33394b45';x.beginPath();x.ellipse(0,1,14,2,0,0,7);x.fill()}
  rigs.paint(x,f[i],i,'grab/'+clip,j,i===who?'lead':'partner',pose===overlay?'overlay':'body',sheet,cell)
  x.restore()
 }
}

M.board=BonBoard.mount($('videoboard'))
const tmp=document.createElement('canvas')
function draw(now){
 requestAnimationFrame(draw)
 if(!state)return
 let {cv,f,v,acts,start,tick}=state,menu=cv.id==='tcv'
 const dt=Math.max(0,Math.min(50,now-prev));prev=now
 if(menu? !freeze:!M.stop)time+=dt*(menu&&slow?.35:1)
 const pool=M.adPool?.length?M.adPool:[0,1,2,3,4,5] // in career, your sponsors get the banner
 let ad=pool[Math.floor(now/5000)%pool.length]
 if(ads[ad].naturalWidth&&ad!==lastAd){M.sprite.img.cage=ads[ad];lastAd=ad}
 let bg=M.sprite.img.cage
 if(!bg)return
 if(cv.id==='ocv'){
  if(cv.width!==304||cv.height!==172){cv.width=304;cv.height=172}
  const frame=reduce||M.handRaised?30:Math.max(0,Math.min(30,Math.floor((time-start-260)/32)))
  if(state.decisionFrame!==frame&&bg.naturalWidth){M.looks.ceremony(cv.getContext('2d'),f,v.winner,frame,bg);state.decisionFrame=frame}
  return
 }
 const zoom=document.getElementById('app').classList.contains('focus'),x=cv.getContext('2d'),w=Math.min(180,Math.max(zoom?82:112,Math.round(82*(cv.clientWidth||112)/(cv.clientHeight||82))))
 if(cv.width!==w*2){cv.width=w*2;cv.height=164}
 x.setTransform(2,0,0,2,0,0)
 x.imageSmoothingEnabled=false
 let a=acts.findIndex(p=>shots.includes(p)),n=shots.indexOf(acts[a]),hit=acts[1-a]==='hurt',t=(time-start)*.06*(M.quick?2:1)
 if(menu&&!reduce){
  let seq=[[0,0],[0,1],[1,2],[1,0],[0,4],[1,3]],idx=Math.floor(time/1150)%seq.length
  ;[a,n]=seq[idx];t=time%1150*.06;hit=idx!==3
 }
 const ex=exchange(menu,v,acts,t)
 const active=atlas.naturalWidth&&v.pos==='range'&&v.top==null&&!reduce&&(n>=0||!acts.some(Boolean))
 const hold=grabScene(menu,v,acts,t)
 if(ex&&f.every((p,i)=>sheet(skinOf(p)+i).naturalWidth)){
  if(acts.event?.koBeat)knockoutShot(x,w,f,ex,acts.event.koBeat,t/.06,bg);else{x.drawImage(bg,Math.floor(w/2)-90,-2);playExchange(x,w,f,ex,menu)}
 }else if(hold&&f.every(p=>(gripSheets[skinOf(p)]||gripSheets.base).naturalWidth)){
  x.drawImage(bg,Math.floor(w/2)-90,-2)
  state.actors=null;renderGrip(x,w,f,hold,menu)
 }else if(!active){
  state.actors=null;original(tmp,f.map(p=>skinOf(p)==='dom'?{...p,id:'dom'}:M.looks.available(p)?p:{...p,id:skinOf(p)}),v,acts,tick);x.drawImage(tmp,Math.floor(w/2)-90,-2)
 }else{
  x.drawImage(bg,Math.floor(w/2)-90,-2)
  if(n<0&&physical(f)){                                             // standing and waiting: guard, breathing, footwork
   const rows=[0,1].map(i=>{const q=rigs.heavy(f[i]),at=M.looks.bank.moves['strike/idle'][q?'heavy':'standard'],frame=Math.floor(time*(q?.035:.047)+i*19)%48
    return {i,id:at[frame%at.length][0],x:i?15:-15,lead:true,cell:c=>rigs.paint(c,f[i],i,'strike/idle',frame,'lead','body',sheet(skinOf(f[i])+'-strike'),clips[Number(q)+''+i+'idle'][frame])}})
   bodies(x,w,f,'strike/idle',0,rows,74,{menu})
  }else{
  state.actors=null;const u=n<0?0:Math.max(0,Math.min(1,(t-8)/15,(54-t)/18)),drive=u*u*(3-2*u)
  const walk=0,contact=n<2?25:27
  const elapsed=t-contact
  for(const i of (a===1?[0,1]:[1,0])){
   const heavy=rigs.heavy(f[i]),dir=i?-1:1,attacker=i===a
   let frame=Math.floor(time*(heavy?.035:.047)+i*19)%48,clip='idle'
   if(n>=0&&t>=6&&t<55&&(attacker||hit)){
    clip=(attacker?'':'r')+n;frame=Math.floor(t)-6
   }
   const cell=clips[Number(heavy)+''+i+clip][frame]
   const step=attacker||hit?0:-6
   const at=Math.floor(w/2)+walk-dir*(15-Math.round(drive*step))
   x.save();x.translate(at,74);x.scale(dir,1)
   x.fillStyle='#33394b45';x.beginPath();x.ellipse(0,1,14,2,0,0,7);x.fill()
   rigs.paint(x,f[i],i,'strike/'+(clip==='idle'?'idle':shots[n]),frame,clip==='idle'||attacker?'lead':'partner','body',sheet(skinOf(f[i])+'-strike'),cell)
   x.restore()
  }
  if(hit&&elapsed>=0&&elapsed<5){
   x.fillStyle='#ffecad'
   for(let j=0;j<8;j++){
    const r=4+elapsed*1.65
    x.fillRect(Math.round(w/2+walk+(a?-1:1)*11+r*Math.cos(j*.785)),Math.round([36,49,62,49,37][n]+r*Math.sin(j*.785)),2,1)
   }
  }
  }
 }
 x.drawImage(bg,0,14,180,2,0,0,w,12);x.setTransform(1,0,0,1,0,0);x.drawImage(bg,0,4,180,10,0,0,w*2,14)

}
requestAnimationFrame(draw)
})()
;(()=>{
const app=document.getElementById('app')
for(const id of ['stage','menu']){
 const b=document.createElement('button')
 b.className='expand';b.textContent='⛶  Cage'
 b.onclick=()=>{const on=app.classList.toggle('focus');b.textContent=on?'Exit cage':'⛶  Cage'}
 const box=document.getElementById(id)
 if(id==='menu'){const shot=document.createElement('div'),cv=document.getElementById('tcv');shot.className='shot';cv.before(shot);shot.append(cv,b)}
 else box.appendChild(b)
}
new MutationObserver(()=>{if(document.querySelector('[data-call],#res,#bell')){app.classList.remove('focus');document.querySelectorAll('.expand').forEach(b=>b.textContent='⛶  Cage')}}).observe(document.getElementById('acts'),{childList:true})
})()

