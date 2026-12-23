// Snapshot renderer. The host owns clocks, simulation and persistence.
const BonBoard=(()=>{
 const fields=['landed','thrown','kd','td','subs','ctrl']
 const count=n=>Number.isFinite(+n)?Math.max(0,Math.floor(+n)):0
 const totals=fighters=>fighters.map(f=>Object.fromEntries(fields.map(k=>[k,(f.rs||[]).reduce((sum,r)=>sum+count(r[k]),0)])))
 const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
 function render({names=['RED','BLUE'],values=[{},{}],round=1,live=true}={}){
  const text=(s,x,y,size,ink='#fafbff',anchor='middle',weight=700)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${ink}" text-anchor="${anchor}" font-weight="${weight}">${esc(s)}</text>`
  const desc=['Fight totals']
  let svg=`<rect width="400" height="108" fill="#080a10"/>
  <defs><linearGradient id="j-steel" x2="0" y2="100%"><stop stop-color="#6e7684"/><stop offset=".12" stop-color="#1a1f29"/><stop offset=".9" stop-color="#313746"/><stop offset="1" stop-color="#111522"/></linearGradient>
  <radialGradient id="j-light"><stop stop-color="#fffad3"/><stop offset=".35" stop-color="#ffecb5" stop-opacity=".62"/><stop offset="1" stop-color="#fff1ba" stop-opacity="0"/></radialGradient></defs>
  <path d="M4 5H396V94L381 104H19L4 94Z" fill="url(#j-steel)"/>
  <path fill="#0a0d14" d="M9 9H391V94H9Z"/>
  <path fill="#cc273b" d="M10 10H144L130 28H10Z"/>
  <path fill="#1470bb" d="M390 10H256L270 28H390Z"/>
  <path fill="#f4f5f7" d="M143 10H257L269 28H131Z"/>
  <path d="M57 0V6M343 0V6M80 0V6M320 0V6" stroke="#656d78" stroke-width="5"/>
  <path fill="#faf6ec" d="M20 15h5v8h-5Z"/>
  <text x="200" y="25" text-anchor="middle" font-size="17" font-weight="900" font-style="italic" fill="#141922" letter-spacing="1">BON<tspan fill="#dc253b">MMA</tspan></text>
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
  for(const x of [43,117,200,283,357])svg+=`<ellipse cx="${x}" cy="100" rx="26" ry="8" fill="url(#j-light)"/><rect x="${x-8}" y="98" width="16" height="3" fill="#fffce7"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="108" viewBox="0 0 400 108" font-family="Arial,Helvetica,sans-serif" role="img" aria-label="${esc(desc.join('. '))}">${svg}</svg>`
 }
 function mount(el){
  let last=''
  return {update(data){const html=render(data);if(html!==last)el.innerHTML=last=html}}
 }
 return {fields,totals,mount,render}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=BonBoard
