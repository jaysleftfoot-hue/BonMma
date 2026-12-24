const tracks=EXTRA_CLIPS,artURLs=EXTRA_SHEETS,loaded={}
function sheet(k){
 if(!artURLs[k]&&/\d$/.test(k))k='vance'+k.slice(-1)
 if(!artURLs[k])return atlas
 if(!loaded[k]){const im=new Image;loaded[k]=im;im.src=artURLs[k]}
 return loaded[k]
}
const labels={legkick:'Low kick',headkick:'High kick',liver:'Liver shot',backfist:'Spinning backfist',superman:'Superman punch',calfkick:'Calf kick',spinkick:'Spinning back kick',wheelkick:'Wheel kick',flyknee:'Flying knee',questionkick:'Question mark kick',single:'Single leg',blast:'Blast double',anklepick:'Ankle pick',slam:'Body lock slam',hiptoss:'Hip toss',gnp:'Ground punch',gelbow:'Ground elbow',fightarm:'Hand fight',jam:'Bicep jam',control:'Posture control',cover:'Cover up',blockC:'Clinch block',sprawlC:'Clinch sprawl',dirty:'Short uppercut',upelbow:'Elbow from guard',standup:'Disengage',getup:'Get up',reguard:'Recover guard',turnin:'Turn in',down:'Knockdown',ko:'Knockout',rain:'Mounted barrage',win:'Victory'}
const title=k=>k.endsWith('-body')?title(k.slice(0,-5))+' to the body':k.replace(/^(.*?)(guard|side|mount|back)?$/,(_,a,b)=>(labels[a]||a[0].toUpperCase()+a.slice(1))+(b?' · '+b:''))
const reel=[...new Set(['jab','cross','uppercut','overhand','legkick','headkick','spinkick','wheelkick','questionkick','flyknee','teep','jab-body','cross-body','uppercut-body','overhand-body','suplex','slam','jamguard','gnpguard','coverguard','gelbowguard','upelbow','sweep',...Object.keys(tracks)])].filter(k=>!M.retired.includes(k)&&!/^(onetwo|crossupper|jabover)/.test(k)) // preset combos are gone, see MMA.flow
picker.innerHTML='<option value="motion">Fight exchanges</option>'+picker.innerHTML+'<optgroup label="Individual exchanges">'+reel.map(k=>'<option value="m-'+k+'">'+title(k)+'</option>').join('')+'</optgroup>'
const choose=picker.onchange
let single=null
picker.onchange=()=>{
 if(picker.value!=='motion'&&!picker.value.startsWith('m-'))return choose()
 single=tracks[picker.value.slice(2)]?picker.value.slice(2):null
 mode='motion';grappling=false;resetReel()
}
picker.value='motion';picker.onchange()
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
 if(kind==='end'&&['KO','TKO'].includes(e.method))return top==null?['ko',who,reduce?40:Math.min(40,Math.floor(t/2))]:['control'+pos,top,20]
 // Parry fallback until bespoke frames exist. Keyed on event.parry, never on commentary.
 if(e.parry){
  const p=Math.min(1,t/(e.parry==='success'?53:37)),j=Math.floor(40*p)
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
 const p=Math.min(1,t/(e.flow?(kind==='big'?50:36):kind==='def'?37:kind==='big'?70:53)) // linked strikes play quicker
 let j=Math.floor(40*p),avoid=0
 if(kind==='miss'){
  if(['gnp','gelbow','rain'].includes(action))k='jam'+pos
  else if(['jab','cross','hook','dirty','elbow','knee','uppercut','overhand','backfist','superman'].includes(action))avoid=Math.round(7*Math.sin(Math.PI*p))
  else j=Math.round(12*Math.sin(Math.PI*p))
 }
 return [k,lead,reduce?kind==='miss'?0:kind==='move'||k==='down'?40:16:j,avoid]
}
function playExchange(x,w,f,[k,who,j,avoid],menu){
 let [a,ax,b,bx,z,rev]=tracks[k][j]
 if(avoid){b=tracks[k][0][2];bx+=avoid}
 const actors=[[b,bx,1-who],[a,ax,who]]
 if(rev)actors.reverse()
 if(z>=0)actors.push([z,...actors[0].slice(1)])
 const mat=/guard$|side$|mount$|back$|^(upelbow|rain|turnin|bridge|sweep)$/.test(k)&&!/^getup|^standup|(out|in)side$|(pull|lean)-?back$/.test(k)
 const u=j/40
 const grounded=mat?1:/^(standup|getup)/.test(k)?Math.max(0,1-u*1.7):k==='down'?Math.max(0,u*2-1):0
 const scale=1+(Math.min(1.32,w/76)-1)*grounded
 for(const [cell,off,i] of actors){
  x.save();x.translate(Math.round(w/2+(who?-off:off)*scale),Math.round(73-2*grounded));x.scale(i?-scale:scale,scale)
  if(cell!==z){x.fillStyle='#33394b45';x.beginPath();x.ellipse(0,1,14,2,0,0,7);x.fill()}
  rigs.paint(x,f[i],i,'exchange/'+k,avoid&&i!==who&&cell!==z?0:j,i===who?'lead':'partner',cell===z?'overlay':'body',sheet(skinOf(f[i])+i),cell)
  x.restore()
 }
 if(menu){
  x.save();x.setTransform(1,0,0,1,0,0);x.textAlign='center';x.font='bold 11px monospace'
  x.fillStyle='#090d18ed';x.fillRect(0,149,w*2,15);x.fillStyle='#ffda54';x.fillText(title(k).toUpperCase(),w,160,w*2-10);x.restore() // on the mat: the sponsor banner is painted over the top 24 rows
 }
}
if(reduce){
 const button=$('freeze'),pause=button.onclick
 button.textContent='Play'
 button.onclick=()=>{reduce=false;resetReel();button.onclick=pause}
}
