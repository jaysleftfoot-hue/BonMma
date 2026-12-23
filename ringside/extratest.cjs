const fs=require('fs'),orig=fs.readFileSync('ringside/check.cjs','utf8')
eval(orig.slice(0,orig.indexOf('for(let t=0;'))+`
const assert=require('assert'),tracks=JSON.parse(fs.readFileSync('ringside/extra.json'))
let now=0,preview=0,tests=0
const go=()=>{calls=[];frame(now+=33);assert(calls.length>=2&&calls.every(a=>a.every(Number.isFinite)));return calls.map(a=>a.slice(0,4)).join()}
for(const k of Object.keys(tracks)){
 MMA.draw(el('tcv'),MMA.roster.slice(0,2),{pos:'range',top:null})
 el('tech').value='m-'+k;el('tech').onchange()
 assert(new Set(Array.from({length:42},go)).size>=4,k);preview++
}
for(let i=0;i<6;i++)for(let top of [0,1]){
 const pair=[MMA.roster[i],MMA.roster[(i+1)%6]]
 for(let [action,pos,kind,k] of [['gelbow','guard','miss','jamguard'],['cover','guard','def','coverguard'],['gnp','guard','hit','gnpguard'],['sweep','guard','move','sweep'],['bridge','mount','move','bridge'],['turnin','back','move','turnin'],['getup','side','move','getupside'],['elbow','clinch','hit','elbow'],['cross','range','hit','cross'],['headkick','range','hit',null]]){
  let s=MMA.create(pair[0].id,pair[1].id,3,1),found=false
  for(let seed=1;seed<400&&!found;seed++){
   s=MMA.create(pair[0].id,pair[1].id,3,seed*13077)
   MMA.startRound(s,{area:'ground',tempo:'normal'},{area:'ground',tempo:'normal'})
   s.pos=pos;s.top=['range','clinch'].includes(pos)?null:top
   const who=MMA.moves[action].from.includes(pos+'Bot')?1-top:top
   let def=s.top==null?'block':who===top?'cover':'control'
   if(kind==='hit'&&MMA.moves[action].dmg>=10)kind='big';const e=MMA.step(s,...(who?[def,action]:[action,def])).find(e=>e.kind===kind&&e.action===action&&e.target!=='body')
   if(!e)continue
   assert(e.origin.pos===pos)
   if(action==='sweep'||action==='bridge')assert.equal(e.view.top,1-top)
   const a=[];a.event={...e,...e.origin};a[who]=e.pose
   MMA.draw(el('cv'),s.f,e.view,a)
   const motion=new Set()
   for(let j=0;j<30;j++){
    motion.add(go())
    if(k){const row=tracks[k][Math.min(40,Math.floor(40*(j+1)*1.98/(kind==='def'?37:kind==='big'?70:53)+1e-9))]
     let cell=row[row[5]?0:2]
     assert(calls[0][2]===cell%32*72&&calls[0][3]===Math.floor(cell/32)*64,k+' '+j)
     assert.equal(Math.sign(calls[0][1]),row[5]?1-top*2:top*2-1)
    }
   }
   assert(motion.size>=5,action);found=true;tests++
  }
  assert(found,action+' '+kind)
 }
}
console.log('Passed',preview,'preview clips and',tests,'live exchanges')
`)
