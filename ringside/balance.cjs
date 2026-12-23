// Balance report, run by hand after changing styles, moves or the engine:
//   node ringside/balance.cjs 60 86        60 fights per pairing at overall 86
//   node ringside/balance.cjs 260 86 fit   also works out new lift values for styles in local/game/data.js
require('../local/game/data.js');require('../local/game/engine.js');
const M=MMA,S=Object.keys(M.styles);let sd=1;const N=+process.argv[2]||150,O=+process.argv[3]||86;
const mk=(st,o)=>({id:st+o,name:'A '+st.split(' ')[0],style:st,...M.ratings(st,o),ai:{...M.styles[st].ai}});
const res={};let nf=0;
function f(a,b){const s=M.create(a,b,3,sd+=7919);while(s.phase!=='over'){if(s.phase==='plan')M.startRound(s,M.planAI(s,0),M.planAI(s,1));else{for(const i of [0,1]){const m=M.moment(s,i);if(m)M.choose(s,i,m,M.chooseAI(s,i,m));M.adjustAI(s,i)}M.step(s,M.think(s,0),M.think(s,1))}}nf++;const k=s.result.method.replace(/^\w+ d/,'D');res[k]=(res[k]||0)+1;return s.result.winner==null?.5:+(s.result.winner===0)}
const rate=(a,b,n)=>{let t=0;for(let i=0;i<n;i++)t+=i%2?f(a,b):1-f(b,a);return t/n};
module.exports={M,S,mk,rate,f};
if(require.main===module){
if(process.argv[4])for(let it=0;it<9;it++){const w=S.map(a=>S.filter(b=>b!==a).reduce((t,b)=>t+rate(mk(a,O),mk(b,O),N),0)/6);S.forEach((a,i)=>M.styles[a].lift+=(.5-w[i])*12);const m=S.reduce((t,a)=>t+M.styles[a].lift,0)/7;S.forEach(a=>M.styles[a].lift-=m)}
console.log('lift',S.map(a=>a+' '+M.styles[a].lift.toFixed(1)).join(', '));
for(const k in res)delete res[k];nf=0;
console.log('style v style at',O);for(const a of S){const r=S.map(b=>rate(mk(a,O),mk(b,O),N*2));console.log(a.padEnd(15),r.map(x=>(x*100).toFixed(0).padStart(4)).join(''),' avg',(r.filter((_,i)=>S[i]!==a).reduce((x,y)=>x+y)/6*100).toFixed(0))}
console.log(Object.entries(res).map(([k,v])=>k+' '+(v/nf*100).toFixed(0)).join(', '));
for(const g of [0,3,6,10,15,20]){let t=0;for(const a of S)for(const b of S)t+=rate(mk(a,O),mk(b,O-g),40);console.log('gap',g,(t/49*100).toFixed(0)+'%')}}
