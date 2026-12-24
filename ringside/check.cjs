global.MutationObserver=class{observe(){}}
const fs=require('fs'),vm=require('vm')
const h=fs.readFileSync('sites/bonmma/dist/index.html','utf8')
let dx,dir,ad,frame,click,els={},moves=[],calls=[]
const ctx=new Proxy({translate:(x,y)=>dx=x,scale:(a,b)=>dir=a,drawImage:(im,...args)=>{if(args.length===8&&args[2]===72)calls.push([dx,dir,...args]);else if(args.length===8&&args[1]===4) ad=im.url}},{get:(o,k)=>o[k]||(()=>{})})
const el=id=>els[id]??={id,appendChild(){},append(){},before(){},classList:{contains:()=>false},getContext:()=>ctx,insertAdjacentHTML(){},style:{} ,setAttribute(){},querySelector(){return {style:{}}}}
global.window=global
global.document={getElementById:el,createElement:el,addEventListener:(type,f)=>click=f}
global.matchMedia=()=>({matches:false})
global.Image=class{naturalWidth=1;set src(s){this.url=s;this.onload?.()}}
global.requestAnimationFrame=f=>frame=f
global.setInterval=()=>0
for(const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g)){if(m[1].includes("const glyphs="))continue;new vm.Script(m[1]).runInThisContext()}
for(let t=0;t<414;t++){calls=[];frame(t*1000/60);if(calls.length<2)throw Error('missing rig');moves.push(calls)}
fs.writeFileSync('ringside/path.json',JSON.stringify(moves))
function tap(id,dataset={}){click({target:{closest:()=>({id,dataset})}})}
MMA.roundCard=()=>Promise.resolve();tap('start');frame(7000)
;(async()=>{for(let i=0;i<3;i++){tap('bell');await Promise.resolve();tap('horn');await new Promise(r=>setTimeout(r,50));frame(7500+i*10);if(TOTT.G.s.phase==='over')break}
tap('res',{res:'1'});frame(8000);console.log(TOTT.G.s.result.method,el('ores').innerHTML.slice(0,80));tap('rematch');console.log(TOTT.G.s.phase)})()

