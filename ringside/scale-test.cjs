// Exercise the actual canvas transforms before the sprite painter, excluding finish cutaways.
// Physics is off here on purpose: this covers the authored-sheet drawing that it falls back to.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=n=>fs.readFileSync(__dirname+'/'+n,'utf8')
const subDB=JSON.parse(read('sub.json')),holds=JSON.parse(read('grab.json'))
let draws=0
const ctx=new Proxy({scale(x,y){assert.equal(Math.abs(x),1);assert.equal(y,1)}},{get:(o,k)=>o[k]||(()=>{})})
const env={physical:()=>false,subDB,holds,subKeys:Object.keys(subDB),reduce:false,xray:false,skinOf:()=> 'base',subSheets:{base:{naturalWidth:1}},gripSheets:{base:{}},rigs:{paint(){draws++}}}
vm.createContext(env)
for(const [file,name] of [['submissions.js','displaySub'],['live.js','renderGrip']]){
 const src=read(file),start=src.indexOf('function '+name+'(')
 vm.runInContext(src.slice(start,src.indexOf('\n}',start)+2),env)
}
for(const width of [82,112,147,180])for(const top of [0,1]){
 for(const key of env.subKeys)for(const phase of ['enter','miss','lock','release','finish'])for(const ms of [0,400,980,1400])env.displaySub(ctx,width,[{name:'Red'},{name:'Blue'}],{key,top,phase,ms},{})
 for(const [key,frames] of Object.entries(holds))frames.forEach((_,j)=>env.renderGrip(ctx,width,[{name:'Red'},{name:'Blue'}],[key,top,j]))
}
assert(draws>0);console.log(env.subKeys.length,'submissions,',Object.keys(holds).length,'grab tracks,',draws,'layers at native scale')
