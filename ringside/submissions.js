const subDB=SUBCAT,subKeys=Object.keys(subDB),subSheets={},scan=new Image
scan.src=SCANURL
for(const [k,url] of Object.entries(SUBART)){const im=new Image;im.src=url;subSheets[k]=im}
const picker=$('tech'),xbutton=$('xray')
let mode='subs',offset=0,xray=!reduce
function resetReel(){
 epoch=time;freeze=false;$('freeze').textContent='Pause'
}
picker.innerHTML='<option value="all">All submissions</option>'+subKeys.map(k=>{
 const s=subDB[k]
 return '<option value="'+k+'">'+s.title+' · '+s.pos+' / '+(s.bot?'bottom':'top')+'</option>'
}).join('')+'<option value="grabs">Grabs &amp; takedowns</option><option value="strikes">Striking</option>'
picker.onchange=()=>{
 mode=['grabs','strikes'].includes(picker.value)?picker.value:'subs'
 grappling=mode==='grabs';offset=picker.value==='all'?-1:subKeys.indexOf(picker.value)
 resetReel()
}
offset=-1;grappling=false
xbutton.setAttribute('aria-pressed',xray)
xbutton.onclick=()=>{xray=!xray;xbutton.setAttribute('aria-pressed',xray);xbutton.textContent=xray?'X-ray on':'X-ray off'}
if(!xray)xbutton.textContent='X-ray off'
function readSubmission(menu,v,acts,t){
 if(menu&&mode==='subs'){
  const q=(time-epoch)/3100,index=offset<0?Math.floor(q)%subKeys.length:offset
  return {key:subKeys[index],top:0,phase:'reel',ms:q%1*3100}
 }
 if(menu||!acts.submission)return
 return {...acts.submission,ms:t*1000/60}
}
function displaySub(ctx,w,f,item,bg){
 const {key,top,phase,ms}=item,s=subDB[key],idx=subKeys.indexOf(key)
 const film=phase==='reel',finish=phase==='finish'||film
 const endTime=ms-(film?1450:180)
 let j=18
 if(phase==='enter'||film)j=Math.min(18,Math.floor(ms/53))
 if(phase==='miss')j=Math.max(0,Math.round(12*Math.sin(Math.PI*Math.min(1,ms/865))))
 if(phase==='release')j=Math.max(0,18-Math.floor(ms/40))
 if((j===18&&ms>980)||phase==='lock'||phase==='finish')j=18+Math.floor(ms/90)%7
 if(phase==='lock'){
  const u=Math.min(ms/960,1),wave=Math.sin(u*Math.PI)
  if(item.action==='explode')j=18-Math.round(9*Math.pow(wave,5))
  if(item.action==='peel')j=18-Math.round(5*Math.abs(Math.sin(u*2*Math.PI)))
  if(item.action==='adjust')j=18-Math.round(4*wave)+Math.round(4*wave*u)
  if(item.action==='squeeze')j=18+Math.round(6*wave)
 }
 if(reduce)j=phase==='miss'?0:18
 const cut=finish&&xray&&!reduce&&scan.naturalWidth&&endTime>=0&&endTime<950
 ctx.save()
 ctx.drawImage(bg,Math.floor(w/2)-90,-2)
 const who=s.bot?1-top:top
 if(cut){
  const step=Math.min(11,Math.floor(endTime/78)),shake=step===5?2:step===6?-1:0
  ctx.fillStyle='#040810';ctx.fillRect(0,0,w,82)
  ctx.save();ctx.translate(w/2+shake,41);ctx.scale(top?-1:1,1)
  const width=Math.max(w,116)
  ctx.drawImage(scan,step*192,idx*136,192,136,-width/2,-width*68/192,width,width*136/192)
  ctx.restore()
 }else{
  if(physical(f)&&M.looks.bank.moves['sub/'+key]?.frames){
   const rows=clipRows(f,'sub/'+key,j,top);if(key==='rnc'){rows.reverse();rows[0].over=rows[1].over;delete rows[1].over}
   bodies(ctx,w,f,'sub/'+key,j,rows,71,{menu:film})
  }else{
  const [p,ax,r,bx,z]=s.frames[j],actors=[[r,bx,1-top],[p,ax,top]]
  if(key==='rnc')actors.reverse()
  actors.push([z,...actors[0].slice(1)])
  // Use authored pose spacing and the same mat baseline as ground exchanges.
  ctx.save();ctx.translate(Math.floor(w/2),71)
  for(const [id,x,i] of actors){
   const name=skinOf(f[i]),alt=subSheets[name],sheet=alt||subSheets.base
   const cell=alt?2*id+i:4*id+2*Number(rigs.heavy(f[i]))+i,cols=alt?32:48
   ctx.save();ctx.translate(top?-x:x,0);ctx.scale(i?-1:1,1)
   if(id!==z){ctx.fillStyle='#33394b45';ctx.beginPath();ctx.ellipse(0,1,14,2,0,0,7);ctx.fill()}
   if(sheet.naturalWidth)rigs.paint(ctx,f[i],i,'sub/'+key,j,i===top?'lead':'partner',id===z?'overlay':'body',sheet,cell,cols)
   ctx.restore()
  }
  ctx.restore()}
  ctx.fillStyle='#080d17';ctx.fillRect(0,0,w,13)
  ctx.drawImage(bg,0,4,180,10,0,0,w,7)
 }
 ctx.restore()
 // Type is drawn at native display resolution, independent of mirroring.
 ctx.setTransform(1,0,0,1,0,0)
 ctx.fillStyle='#080b15ed';ctx.fillRect(0,cut?0:14,2*w,16)
 ctx.fillStyle=who?'#77d9ff':'#ff7166';ctx.fillRect(0,cut?0:14,4,16)
 ctx.textAlign='center';ctx.font='16px "Bon Text",monospace';ctx.fillStyle=who?'#77d9ff':'#ff7166'
 ctx.fillText((cut?'X-RAY  /  ':'')+(item.pos||s.pos).toUpperCase()+'  ·  '+(s.bot?'BOTTOM':'TOP')+'  /  '+f[who].name.split(' ').pop().toUpperCase(),w,cut?11:25,2*w-8)

 if(finish&&endTime>=530){
  ctx.save();ctx.translate(w,131);ctx.rotate(-.05)
  ctx.fillStyle='#bf1232';ctx.fillRect(-56,-13,112,27);ctx.fillStyle='#fff';ctx.font='12px "Bon Block",monospace';ctx.fillText('TAP OUT',0,7)
  ctx.restore()
 }
}

