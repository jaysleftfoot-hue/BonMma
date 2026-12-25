const tracks=EXTRA_CLIPS,artURLs=EXTRA_SHEETS,loaded={}
function sheet(k){
 if(!artURLs[k]&&/\d$/.test(k))k='vance'+k.slice(-1)
 if(!artURLs[k])return atlas
 if(!loaded[k]){const im=new Image;loaded[k]=im;im.src=artURLs[k]}
 return loaded[k]
}
const labels={legkick:'Low kick',headkick:'High kick',liver:'Liver shot',backfist:'Spinning backfist',superman:'Superman punch',calfkick:'Calf kick',spinkick:'Spinning back kick',wheelkick:'Wheel kick',flyknee:'Flying knee',questionkick:'Question mark kick',single:'Single leg',blast:'Blast double',anklepick:'Ankle pick',slam:'Body lock slam',hiptoss:'Hip toss',gnp:'Ground punch',gelbow:'Ground elbow',fightarm:'Hand fight',jam:'Bicep jam',control:'Posture control',cover:'Cover up',blockC:'Clinch block',sprawlC:'Clinch sprawl',dirty:'Short uppercut',upelbow:'Elbow from guard',standup:'Disengage',getup:'Get up',reguard:'Recover guard',turnin:'Turn in',down:'Knockdown',ko:'Knockout',rain:'Mounted barrage',win:'Victory'}
const defenseKeys=[],avoidMove={},peakFrame={}
function buildDefense(bank){
 const base=bank.poses[0][0]
 const blend=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>blend(v,b[i],t)):Math.round(a+(b-a)*t)
 const mix=(a,b,t)=>Object.fromEntries(Object.keys(base).map(k=>[k,blend(a[k],b[k]||a[k],t)]))
 const smooth=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t))
 const point=(p,mode='stand')=>bank.poses.push([p,mode,null])-1
 const shell={h:[0,-38],n:[0,-31],p:[-1,-17],a:[[1,-25],[4,-39]],b:[[8,-27],[7,-41]],d:[[8,-10],[7,0]]}
 const slip={...shell,h:[-6,-36],n:[-4,-30],a:[[-6,-23],[-2,-35]],b:[[4,-24],[7,-34]]}
 const catchHand={...shell,b:[[8,-30],[15,-38]]}
 const ribs={...shell,h:[1,-36],n:[0,-30],b:[[8,-23],[9,-34]],a:[[1,-24],[5,-36]]}
 const read={b:[[9,-30],[17,-36]],a:[[-2,-27],[5,-37]]}
 const ready={h:[5,-39],n:[3,-32],p:[1,-18],b:[[9,-26],[12,-34]],a:[[-2,-27],[7,-37]],d:[[9,-10],[9,0]]}
 const duck={...ribs,h:[1,-28],n:[0,-22],p:[-3,-12],a:[[-3,-18],[4,-29]],b:[[8,-17],[9,-29]],c:[[-10,-7],[-9,0]],d:[[9,-7],[7,0]]}
 const lean={...slip,h:[-10,-37],n:[-8,-31],p:[-2,-19],a:[[-9,-23],[-6,-34]],b:[[0,-24],[5,-32]]}
 const brace={...ribs,p:[-4,-18],b:[[6,-23],[9,-31]],a:[[-3,-24],[3,-35]]}
 const defs=[
 ['parry-attempt','Parry · range finder','block',read,0],
 ['parry-fail','Parry · early reach','block',{...ready,b:[[12,-30],[20,-30]],a:[[-5,-24],[2,-31]]},-2],
 ['pull','Jab · pull back','jab',{...slip,h:[-5,-41],n:[-4,-34]},2],
 ['outside','Cross · outside slip','cross',slip,2],
 ['weave','Overhand · roll under','overhand',duck,0],
 ['pivot','Uppercut · hip pivot','uppercut',lean,2],
 ['checkKick','Low kick · shin check','legkick',{...shell,h:[-3,-41],n:[-4,-34],p:[-4,-20],c:[[-6,-10],[-9,0]],d:[[8,-19],[6,-8]]},0],
 ['sway','Head kick · lean back','headkick',lean,2],
 ['pushAway','Teep · sweep aside','teep',{...brace,b:[[6,-24],[9,-22]]},5],
 ['stepOut','Spinning kick · retreat','spinkick',brace,8],
 ['wheelRoll','Wheel kick · roll','wheelkick',duck,0],
 ['kneePull','Flying knee · pull','flyknee',lean,4],
 ['feintRead','Question kick · evade','questionkick',lean,3],
 ['hipTurn','Knee · hip turn','knee',{...ribs,p:[-6,-18],h:[2,-39],b:[[5,-26],[14,-30]],d:[[1,-11],[5,0]]},3],
 ['smother','Clinch · biceps frame','dirty',{...shell,b:[[7,-25],[14,-32]]},2],
 ['elbowSlip','Elbow · shoulder roll','elbow',slip,3],
 ]
 const combos={}
 const punches=['jab','cross','uppercut','overhand',...Object.keys(combos)]
 for(const k of punches){
  const last=combos[k]||k,name=labels[k]||k
  if(combos[k])defs.push(['avoid-'+k,name+' · double slip',k,last==='cross'?slip:last==='uppercut'?lean:duck,2])
  defs.push(['shield-'+k,name+' · rib shield',k+'-body',last==='uppercut'?brace:ribs,last==='overhand'?2:1])
  defs.push(['parry-'+k,'Parry · '+name,k,last==='overhand'?shell:last==='uppercut'?ribs:catchHand,0])
 }
 // Use the contact time of the final punch for combination defenses.
 for(const [key,name,src,target,shift] of defs){
  const solo=src==='block',parry=!solo&&key.startsWith('parry-')
  const code=src.replace('-body',''),combo=combos[code],last=combo||code
  const hit=combo?(code==='onetwo'?20:22):16
  const origin=bank.moves['exchange/'+src]?.frames
  if(!origin||!tracks[src]||!tracks.block)continue
  const start=origin[0],rest=bank.poses[start[solo?0:2]][0]
  const frames=[],cells=[]
  if(!solo&&!parry)avoidMove[src]=key
  peakFrame[key]=hit
  for(let j=0;j<=40;j++){
   const ramp=(l,r)=>smooth((j-l)/(r-l))
   const u=ramp(hit-12,hit-1)*(1-ramp(hit+7,39))
   const turn=ramp(hit-1,hit+6)*(1-ramp(hit+7,38))
   const first=combo?ramp(1,8)*(1-ramp(11,18)):0
   let [a,x,b,y]=origin[j], [aa,,bb]=tracks[src][j]
   let pose=mix(rest,src.endsWith('-body')?brace:slip,first)
   pose=mix(pose,target,u)
   if(!solo){
    // Never inherit the struck fighter's knockback. Step the rear foot first.
    y=start[3]+Math.round(shift*u)
    if(key!=='checkKick'){
     const step=Math.abs(shift)>3
     for(const leg of ['c','d']){
      const lag=leg==='c'?-4:3
      const travel=step?Math.round(shift*(smooth((j-hit+12-lag)/10)-smooth((j-hit-7-lag)/10))):0
      pose[leg][1]=[rest[leg][1][0]+y-start[3]-travel,step?-Math.round(2*Math.sin(Math.PI*travel/shift)):0]
     }
    }
    if(target===duck)pose=mix(pose,ready,ramp(hit+5,hit+11)*(1-ramp(hit+11,40)))
    if(key==='feintRead')pose=mix(pose,brace,ramp(2,8)*(1-ramp(8,15)))
    if(src.endsWith('-body')){
     // Stop each punch at the forearm, including the first beat of a combination.
     const [p,mode]=bank.poses[a],guard=y-x-pose.b[0][0]-2
     const blocked={...p}
     for(const hand of ['a','b']){
      const [elbow,fist]=p[hand],over=Math.max(0,fist[0]-guard)
      if(over>0)blocked[hand]=[[elbow[0]-Math.round(over*.55),elbow[1]+Math.round(over*.4)],[guard,fist[1]]]
     }
     a=point(blocked,mode)
    }
    if(parry){
     const arm=last==='jab'?'b':'a',hand=last==='cross'?'a':'b'
     const [p,mode]=bank.poses[a], [elbow,fist]=p[arm]
     const lift=last==='overhand'?-6:last==='uppercut'?10:8
     const stop=last==='uppercut'?11:13
     const grip=ramp(hit-5,hit)*(1-ramp(hit+7,hit+13))
     const tip=blend(fist,[y-x-stop+Math.round(2*turn),last==='uppercut'?-35+Math.round(lift*turn):last==='overhand'?-40+Math.round(lift*turn):-38+Math.round(lift*turn)],grip)
     const joint=elbow.map((v,i)=>v+Math.round((tip[i]-fist[i])*.55))
     a=point({...p,[arm]:[joint,tip]},mode)
     const touch=[y-x-tip[0]-4,tip[1]+(lift<0?3:-3)]
     pose=mix(pose,{[hand]:[[touch[0]-4,Math.round((touch[1]-19)/2)],touch]},grip)
     pose=mix(pose,ready,ramp(hit+8,hit+13)*(1-ramp(hit+13,40)))
    }
    b=point(pose)
    bb=tracks[start[3]===10?'blockC':'block'][j][0]
   }else{
    a=point(pose);x=start[1]-Math.round(shift*u)
   }
   // A parry event belongs to the defender. Mirror both world anchors.
   const pair=(l,r)=>parry?[r,-y,l,-x,-1,0]:[l,x,r,y,-1,1]
   frames.push(pair(a,b));cells.push(pair(aa,bb))
  }
  bank.moves['exchange/'+key]={frames,generated:true};tracks[key]=cells
  labels[key]=name;defenseKeys.push(key)
 }
}
buildDefense(M.looks.bank)
const title=k=>labels[k]||(k.endsWith('-body')?title(k.slice(0,-5))+' to the body':k.replace(/^(.*?)(guard|side|mount|back)?$/,(_,a,b)=>(labels[a]||a[0].toUpperCase()+a.slice(1))+(b?' · '+b:'')))
const reel=[...new Set([...defenseKeys,'jab','cross','uppercut','overhand','legkick','headkick','spinkick','wheelkick','questionkick','flyknee','teep','jab-body','cross-body','uppercut-body','overhand-body','suplex','slam','jamguard','gnpguard','coverguard','gelbowguard','upelbow','sweep',...Object.keys(tracks)])].filter(k=>!M.retired.includes(k)&&!/^(onetwo|crossupper|jabover)/.test(k)) // preset combos are gone, see MMA.flow
picker.innerHTML='<option value="motion">Fight exchanges</option>'+picker.innerHTML+'<optgroup label="Individual exchanges">'+reel.map(k=>'<option value="m-'+k+'">'+title(k)+'</option>').join('')+'</optgroup>'
const choose=picker.onchange
let single=null
picker.onchange=()=>{
 if(picker.value!=='motion'&&!picker.value.startsWith('m-'))return choose()
 single=tracks[picker.value.slice(2)]?picker.value.slice(2):null
 mode='motion';grappling=false;resetReel()
}
picker.value='motion';picker.onchange()
function knockoutBeat(e,next,result){
 if(reduce||result?.method!=='KO'||result.winner!==e.who)return null
 if(e.kind==='end')return 'fall'
 if(next?.kind==='end'&&next.who===e.who&&e.pose&&['big','hit'].includes(e.kind))return 'impact'
 return null
}
M.knockoutBeat=knockoutBeat
// One fighter alone, for the introductions. Works for Dom and career looks too
M.introFighter=(x,f,i,k,j)=>{M.looks.meet?.(f);const cell=tracks[k]?.[j]?.[0];if(cell==null)return;x.fillStyle='#33394b66';x.beginPath();x.ellipse(0,1,14,2,0,0,7);x.fill();rigs.paint(x,f,i,'exchange/'+k,j,'lead','body',sheet(skinOf(f)+i),cell)}
const koDuration=M.koDuration={impact:1450,fall:2450}
function finishFrame(key,beat,ms){
 if(beat==='fall'){
  // The falling rig starts with five neutral frames. Enter at the first recoil.
  return Math.min(40,5+Math.floor(ms<1580?ms/79:20+(ms-1580)/43))
 }
 const contact=key==='onetwo'?20:['crossupper','jabover'].includes(key)?22:16
 if(ms<360)return Math.floor((contact-6)*ms/360)
 if(ms<920)return contact-6+Math.floor((ms-360)*6/560)
 if(ms<1110)return contact
 return contact+Math.min(2,Math.floor((ms-1110)/120))
}
function knockoutShot(x,w,f,ex,beat,ms,bg){
 const [key,who,j]=ex,dir=who?-1:1
 const row=M.looks.bank?.moves['exchange/'+key]?.frames?.[j];const id=row?.[2],bx=row?.[3]??15
 const [hx,hy]=M.looks.bank?.poses[id]?.[0]?.h||[0,-36]
 const cx=Math.round(w/2+dir*(bx-hx)),cy=73+hy
 const hit=beat==='impact',age=ms-920,burst=hit&&age>=0&&age<360
 const zoom=1+.21*(hit?Math.min(1,ms/920):Math.max(0,1-ms/2000))
 x.save()
 x.translate(w/2,41);x.scale(zoom,zoom);x.translate(-w/2,-41)
 x.drawImage(bg,Math.floor(w/2)-90,-2)
 if(burst){
  x.fillStyle=age<100?'#100d21':'rgba(17,8,33,.55)'
  x.fillRect(0,0,w,82)
  x.save();x.translate(cx,cy)
  for(let i=0;i<18;i++){
   x.rotate(Math.PI/9)
   x.fillStyle=i%3?'#e65227':'#ffcc45'
   x.fillRect(9+Math.floor(age/19),-1,9+(i*17)%28,i%2?1:2)
  }
  x.restore()
 }
 playExchange(x,w,f,ex,false)
 if(burst){
  const r=age/360
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,d=(i%2?11:17)*r+3
   x.fillStyle=i%2?'#fff9cd':'#ffab32'
   x.fillRect(Math.round(cx+d*Math.cos(a)),Math.round(cy+d*Math.sin(a)),2,2)
  }
  if(age<150){
   x.fillStyle='#fff7d3'
   x.fillRect(cx-7,cy-1,15,2);x.fillRect(cx-1,cy-7,2,15)
   x.fillRect(cx-3,cy-3,6,6)
  }
 }
 x.restore()
}
const matClip=k=>/guard$|side$|mount$|back$|^(upelbow|rain|turnin|bridge|sweep)$/.test(k)&&!/^getup|^standup|(out|in)side$|(pull|lean)-?back$/.test(k)
function exchange(menu,v,acts,t){
 if(menu){
  if(mode!=='motion')return
  const u=(time-epoch)/1500,k=single||reel[Math.floor(u)%reel.length]
  return [k,0,reduce?16:Math.min(40,Math.floor(u%1*46))]
 }
 const e=acts.event
 if(!e){
  const winner=acts.indexOf('win')
  if(winner>=0)return [acts.includes('out')?'ko':'win',winner,40]
  return
 }
 const art=k=>M.moves[k]?.base||k // versions of a punch share its art until they have their own
 const {pos,top,kind,who}=e,action=tracks[e.action]?e.action:art(e.action),versus=tracks['parry-'+e.versus]||tracks[e.versus]?e.versus:art(e.versus)
 let k=action,lead=top??who
 if(e.koBeat==='fall'&&tracks.ko)return ['ko',who,finishFrame('ko',e.koBeat,t/.06)]
 if(kind==='end'&&['KO','TKO'].includes(e.method))return top==null?['ko',who,reduce?40:Math.min(40,Math.floor(t/2))]:['control'+pos,top,20]
 // Parry fallback until bespoke frames exist. Keyed on event.parry, never on commentary.
 if(e.parry){
  const p=Math.min(1,t/(e.motion?.clip*.06||(e.parry==='success'?53:37))),j=Math.floor(40*p)
  if(e.parry==='success'&&tracks['parry-'+versus])return ['parry-'+versus,who,reduce?16:j]
  // success: the puncher's own track, with the defender swaying just off the end of it
  if(e.parry==='success'&&tracks[versus])return [versus,1-who,reduce?16:j,Math.round(4*Math.sin(Math.PI*p))]
  return [tracks['parry-'+e.parry]?'parry-'+e.parry:'block',who,reduce?16:j]
 }
 if(e.text.includes('is DOWN!'))k='down'
 else if(!['hit','miss','def','move','big'].includes(kind)||kind==='big'&&!e.pose)return
 else if(e.target==='body'&&tracks[action+'-body'])k=action+'-body'
 else if(tracks[action+pos])k=action+pos
 else if(pos==='clinch'&&tracks[action+'C'])k=action+'C'
 if(!tracks[k])return
 if(e.koBeat==='impact')return [k,who,finishFrame(k,e.koBeat,t/.06)]
 const p=Math.min(1,t/(e.motion?.clip*.06||(e.flow?(kind==='big'?50:36):kind==='def'?37:kind==='big'?70:53))) // linked strikes play quicker
 let j=Math.floor(40*p),avoid=0
 if(e.stage==='in')j=Math.min(19,Math.floor(26*p));else if(e.stage==='finish')j=Math.min(40,18+Math.floor(24*p)) // takedowns stop at the hips until both men have answered
 if(kind==='miss'){
  const defense=avoidMove[action+(e.target==='body'?'-body':'')]||['slip-'+action,'avoid-'+action,'miss-'+action].find(k=>tracks[k])
  if(defense)return [defense,lead,reduce?16:j]
  if(['gnp','gelbow','rain'].includes(action))k='jam'+pos
  else if(['jab','cross','hook','dirty','elbow','knee','uppercut','overhand','backfist','superman'].includes(action))avoid=Math.round(7*Math.sin(Math.PI*p))
  else j=Math.round(12*Math.sin(Math.PI*p))
 }
 return [k,lead,reduce?kind==='miss'?0:kind==='move'||k==='down'?40:16:j,avoid]
}
function playExchange(x,w,f,[k,who,j,avoid],menu){
 if(physical(f)&&M.looks.bank.moves['exchange/'+k]?.frames){
  const key='exchange/'+k,mat=matClip(k),y=73-2*(mat?1:/^(standup|getup)/.test(k)?Math.max(0,1-j/40*1.7):k==='down'?Math.max(0,j/20-1):0)
  const rows=clipRows(f,key,j,who,{avoid}),t=tracks[k][j]
  for(const r of rows)r.cell=c=>rigs.paint(c,f[r.i],r.i,key,avoid&&!r.lead?0:j,r.lead?'lead':'partner','body',sheet(skinOf(f[r.i])+r.i),r.lead?t[0]:avoid?tracks[k][0][2]:t[2])
  return bodies(x,w,f,key,j,rows,y,{menu})
 }
 let [a,ax,b,bx,z,rev]=tracks[k][j]
 if(avoid){b=tracks[k][0][2];bx+=avoid}
 const actors=[[b,bx,1-who],[a,ax,who]]
 if(rev)actors.reverse()
 if(z>=0)actors.push([z,...actors[0].slice(1)])
 const mat=/guard$|side$|mount$|back$|^(upelbow|rain|turnin|bridge|sweep)$/.test(k)&&!/^getup|^standup|(out|in)side$|(pull|lean)-?back$/.test(k)
 const u=j/40
 const grounded=mat?1:/^(standup|getup)/.test(k)?Math.max(0,1-u*1.7):k==='down'?Math.max(0,u*2-1):0
 const age=time-state.start,blend=!menu&&!state.acts.event?.koBeat&&state.acts.event?.motion?.blend||0;
 const q=blend?Math.min(1,age/blend):1,uBlend=q*q*(3-2*q),nextActors=[];
 for(const [cell,off,i] of actors){
  const overlay=cell===z,anchor=Math.floor(w/2)+(who?-off:off),y=73-2*grounded;
  const frame=avoid&&i!==who&&!overlay?0:j,role=i===who?'lead':'partner';
  const pose=M.looks.bank.poses[M.looks.bank.moves['exchange/'+k]?.frames?.[frame]?.[overlay?4:role==='lead'?0:2]];
  const prev=!overlay&&q<1&&state.from?.[i],compatible=prev&&prev.grounded===grounded;
  const at=compatible?prev.x+(anchor-prev.x)*uBlend:anchor,ay=compatible?prev.y+(y-prev.y)*uBlend:y;
  x.save();x.translate(Math.round(at),Math.round(ay));x.scale(i?-1:1,1)
  if(!overlay){x.fillStyle='#33394b45';x.beginPath();x.ellipse(0,1,14,2,0,0,7);x.fill()}
  const tile=compatible&&M.looks.transition?.(f[i],i,prev.pose,pose,uBlend);
  if(tile)x.drawImage(tile,-36,-58);else rigs.paint(x,f[i],i,'exchange/'+k,frame,role,overlay?'overlay':'body',sheet(skinOf(f[i])+i),cell)
  if(!overlay)nextActors[i]={x:at,y:ay,pose,grounded};
  x.restore()
 }
 state.actors=nextActors;

}
if(reduce){
 const button=$('freeze'),pause=button.onclick
 button.textContent='Play'
 button.onclick=()=>{reduce=false;resetReel();button.onclick=pause}
}

