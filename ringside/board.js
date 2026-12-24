// Snapshot renderer. The host owns clocks, simulation and persistence.
const BonBoard=(()=>{
 const fields=['landed','thrown','kd','td','subs','ctrl']
 const count=n=>Number.isFinite(+n)?Math.max(0,Math.floor(+n)):0
 const totals=fighters=>fighters.map(f=>Object.fromEntries(fields.map(k=>[k,(f.rs||[]).reduce((sum,r)=>sum+count(r[k]),0)])))
 const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
 function render({names=['RED','BLUE'],values=[{},{}],round=1,live=true}={}){
  const text=(s,x,y,size,ink='#fafbff',anchor='middle',weight=700)=>`<text x="${x}" y="${y}" font-size="${+(size*1.5).toFixed(1)}" fill="${ink}" text-anchor="${anchor}">${esc(s)}</text>`
  const desc=['Fight totals']
  let svg=`<rect width="400" height="108" fill="#080a10"/>
  <path d="M4 5H396V97H4Z" fill="#4a5672"/><path d="M4 5H396V7H4Z" fill="#8c9bc0"/><path d="M4 95H396V97H4Z" fill="#222b42"/>
  <path fill="#0a0d14" d="M9 9H391V94H9Z"/>
  <path fill="#cc273b" d="M10 10H142V28H10Z"/>
  <path fill="#1470bb" d="M390 10H258V28H390Z"/>
  <path fill="#f4f5f7" d="M142 10H258V28H142Z"/>
  <path d="M57 0V6M343 0V6M80 0V6M320 0V6" stroke="#656d78" stroke-width="5"/>
  <path fill="#faf6ec" d="M20 15h5v8h-5Z"/>
  <text class="logo" x="200" y="25" text-anchor="middle" font-size="13" font-family="Bon Block,monospace" fill="#141922">BON<tspan fill="#dc253b">MMA</tspan></text>
  <path d="M10 29H390V48H10Z" fill="#232939"/>
  <path d="M10 48H390V70H10Z" fill="#22171f"/><path d="M10 71H390V93H10Z" fill="#101e31"/>
  <path d="M10 48H14V70H10Z" fill="#ff4d54"/><path d="M10 71H14V93H10Z" fill="#4caaff"/>`
  svg+=text(live?'FIGHT TOTALS':'MATCHUP',78,23,11)+text('ROUND '+round,324,23,11)
  const columns=[['FIGHTER',19],['STRIKES',130],['ACC',186],['KD',224],['TD',258],['SUB',295],['CTRL',353]]
  columns.forEach(([s,x],i)=>svg+=text(s,x,42,10.5,'#cdd5e4',i?'middle':'start'))
  for(let i=0;i<2;i++){
   const v=values[i]||{},name=String(names[i]).trim().split(/\s+/).pop().toUpperCase(),y=64+i*23
   const hit=count(v.landed),all=count(v.thrown),sec=count(v.ctrl)
   const row=[hit+'/'+all,all?Math.round(100*hit/all)+'%':'–',count(v.kd),count(v.td),count(v.subs),Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')]
   desc.push(name+', strikes '+row[0]+', accuracy '+row[1]+', knockdowns '+row[2]+', takedowns '+row[3]+', submission attempts '+row[4]+', control '+row[5])
   svg+=text(name.slice(0,11),19,y,Math.min(14,97/Math.min(11,name.length)),i?'#75caff':'#ff777c','start',800)
   row.forEach((s,j)=>svg+=text(s,columns[j+1][1],y,String(s).length>5?12:14,j===1?'#ffdb75':'#f4f7fd'))
  }
  for(const x of [43,117,200,283,357])svg+=`<rect x="${x-15}" y="98" width="30" height="3" fill="#8a6a2c"/><rect x="${x-9}" y="98" width="18" height="3" fill="#ffd75e"/><rect x="${x-9}" y="101" width="18" height="3" fill="#8a6a2c"/><rect x="${x-3}" y="98" width="6" height="3" fill="#fffce7"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="108" viewBox="0 0 400 108" font-family="Bon Text,ui-monospace,monospace" shape-rendering="crispEdges" role="img" aria-label="${esc(desc.join('. '))}">${svg}</svg>`
 }
 function mount(el){
  let last=''
  return {update(data){const html=render(data);if(html!==last)el.innerHTML=last=html}}
 }
 return {fields,totals,mount,render}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=BonBoard
