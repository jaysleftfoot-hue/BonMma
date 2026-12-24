// Pure SVG renderer. Coordinates are shared by both corners, with text kept upright.
// Only the digits, so the round clock can tick without redrawing the panel
function fightClock(value){
 const clock=Math.max(0,Math.floor(value)),time=Math.floor(clock/60)+':'+String(clock%60).padStart(2,'0'),white='#f8f9ff'
 const rect=(x,y,w,h,color)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" />`
 let svg=''
 // Chunky timer digits drawn as pixels, independent of the platform font.
 const digits=['0e11131519110e','040c040404040e','0e11010204081f','1e01010e01011e','02060a121f0202','1f10101e01011e','0e10101e11110e','1f010204080808','0e11110e11110e','0e11110f01010e']
 let x=172
 for(const c of time){
  const col=clock<=10?'#ff8075':white
  if(c===':'){svg+=rect(x,35,3,3,col)+rect(x,44,3,3,col);x+=7;continue}
  digits[c].match(/../g).forEach((row,y)=>{
   for(let b=0;b<5;b++)if(parseInt(row,16)&(16>>b))svg+=rect(x+b*3,31+y*3,3,3,col)
  })
  x+=17
 }
 return svg
}
function fightPanel(fighters,view,rounds,previous){
 const red='#ff6269',blue='#62c7ff',gold='#ffda56',white='#f8f9ff'
 const escape=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
 const clamp=n=>Math.max(0,Math.min(100,Math.round(n)||0))
 const rect=(x,y,w,h,color,attr='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" ${attr}/>`
 const type=(str,x,y,size,color,anchor='middle',weight=700)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${+(size*1.5).toFixed(1)}">${escape(str)}</text>`
 const clock=Math.max(0,Math.floor(view.clock)),time=Math.floor(clock/60)+':'+String(clock%60).padStart(2,'0')
 const round=view.round||1
 let svg=rect(0,0,400,86,'#10141e'),desc=[time+' remaining, round '+round+' of '+rounds]
 svg+='<path d="M150 0H250L240 21V72L248 86H152L160 72V21Z" fill="#060910"/>'
 svg+=type('RD '+round+' / '+rounds,200,19,12,'#ffdf79')
 svg+='<g id="hudclock">'+fightClock(clock)+'</g>'
 for(let i=0;i<rounds;i++)svg+=rect(200-rounds*5+i*10+1,66,8,4,i+1===round?gold:i+1<round?'#adb5c7':'#3c4354')
 for(let side=0;side<2;side++){
  const f=view.f[side],color=side?blue:red,m=x=>side?400-x:x
  const bar=(x,y,w,h,c,a)=>rect(side?400-x-w:x,y,w,h,c,a)
  const label=(s,x,y,size,col,end=false,w=700)=>type(s,m(x),y,size,col,side!==Number(end)?'end':'start',w)
  const name=fighters[side].name.trim().split(/\s+/).pop().toUpperCase()
  desc.push(name+(f.stun?', hurt':''))
  svg+=`<g transform="translate(${m(0)} 0) scale(${side?-1:1} 1)">
  <path fill="${side?'#165897':'#a12238'}" d="M0 0H150L159 19H0Z"/>
  <path fill="${color}" d="M0 0H150L151 2H0ZM6 16L11 5H15L10 16ZM13 16L18 5H22L17 16Z"/></g>`
  svg+=label(name.slice(0,11),28,15,Math.min(14,(f.stun?75:116)/(.63*name.length)),white,false,800)
  if(f.stun)svg+=bar(108,3,40,14,'#ffe171')+type('HURT',m(128),14,10,'#26131a')
  for(const [i,[key,title]] of [['head','HEAD'],['body','BODY'],['legs','LEGS'],['stam','GAS']].entries()){
   const energy=i===3,value=clamp(f[key]),low=value<(energy?20:35)
   const y=24+i*14+(energy?3:0),h=energy?10:8,start=44,width=83
   const ink=energy?gold:low?'#ff814d':(side?'#90d6ff':'#ffa0a0')
   desc.push((energy?'stamina':title)+' '+value+' percent')
   if(energy){
    svg+=bar(8,64,143,1,'#343b4a')
    svg+=`<path transform="translate(${side?382:7} 66)" fill="${gold}" d="M5 0H11L7 6H11L2 16L4 9H0Z"/>`
   }
   svg+=label(title,energy?20:7,y+8,energy?10:10.5,energy?gold:'#cbd3e1')
   svg+=bar(start,y,width,h,'#343d4e')
   const w=value?Math.max(1,Math.round(width*value/100)):0
   if(w)svg+=bar(start,y,w,h,ink)+bar(start,y,w,1,'#ffffff','opacity=".32"')
   const prev=previous?.[side]?.[key],loss=Math.round(width*clamp(prev)/100)-w
   if(!energy&&loss>0)svg+=bar(start+w,y,loss,h,'#ffefe1','class="damage"')
   const count=energy?10:5
   for(let j=1;j<count;j++)svg+=bar(start+Math.round(j*width/count),y,1,h,'#10141e')
   svg+=label(value,151,y+8,11,low?'#ff9b76':energy?gold:white,true)
  }
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 86" width="400" height="86" font-family="Bon Text,ui-monospace,monospace" shape-rendering="crispEdges" role="img" aria-label="${escape(desc.join(', '))}">${svg}</svg>`
}
if(typeof module!=='undefined'&&module.exports)module.exports=fightPanel
