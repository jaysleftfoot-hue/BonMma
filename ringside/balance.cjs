// Balance tools, run by hand after changing styles, moves, tendencies or the engine:
//   node ringside/balance.cjs 100          report: style against style, finishes, and the win curve
//   node ringside/balance.cjs 400 styles   prints new styleEdge values for local/game/data.js
//   node ringside/balance.cjs 300 match    run after styles: fine-tunes styleEdge against the styleOdds targets
//   node ringside/balance.cjs 120 roster   prints new trim values, one per fighter
//   node ringside/balance.cjs 300 curve    prints new edgeFor values for local/game/data.js
require('../local/game/data.js');require('../local/game/engine.js')
const M=MMA,S=Object.keys(M.styles);let sd=1
const mk=(st,o)=>({id:st+o,name:'A '+st.split(' ')[0],style:st,...M.ratings(st,o),ai:{...M.styles[st].ai}})
const res={}
function f(a,b){
 const s=M.create(a,b,3,sd+=7919)
 while(s.phase!=='over'){
  if(s.phase==='plan')M.startRound(s,M.planAI(s,0),M.planAI(s,1))
  else{for(const i of [0,1]){const m=M.moment(s,i);if(m)M.choose(s,i,m,M.chooseAI(s,i,m));M.adjustAI(s,i)}M.step(s,M.think(s,0),M.think(s,1))}
 }
 const k=s.result.method.replace(/^\w+ d/,'D');res[k]=(res[k]||0)+1
 return s.result.winner==null?.5:+(s.result.winner===0)
}
const rate=(a,b,n)=>{let t=0;for(let i=0;i<n;i++)t+=i%2?f(a,b):1-f(b,a);return t/n}
const all=(hi,lo,n)=>{let t=0;for(const a of S)for(const b of S)t+=rate(mk(a,hi),mk(b,lo),n);return t/S.length**2}
module.exports={M,S,mk,rate,f,all}
if(require.main===module){
 const N=+process.argv[2]||100,job=process.argv[3]
 if(job==='styles'){
  M.forceEdge=0;const E=M.styleEdge;for(const a of S)E[a]??={}
  for(let it=0;it<5;it++)for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){
   const a=S[i],b=S[j],w=rate(mk(a,85),mk(b,85),N);E[a][b]=(E[a][b]||0)+(w-.5)*(it<1?28:it<3?18:9);E[b][a]=-E[a][b]
  }
  for(const a of S)for(const b in E[a])E[a][b]=+E[a][b].toFixed(1)
  console.log(JSON.stringify(E))
 }else if(job==='match'){                                   // second pass: aims straight at styleOdds, for pairings that react steeply
  const E=M.styleEdge;for(let it=0;it<5;it++){const ch=[];for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){const a=S[i],b=S[j],w=rate(mk(a,85),mk(b,85),N);ch.push([a,b,(w-M.styleWin(a,b)/100)*(it<2?14:7)])}
   for(const [a,b,d] of ch){E[a][b]+=d;E[b][a]=-E[a][b]}}
  for(const a of S)for(const b in E[a])E[a][b]=+E[a][b].toFixed(1)
  console.log(JSON.stringify(E))
 }else if(job==='roster'){
  const R=[...M.roster,require('../ringside/dom.js').fighter],T=M.trim
  for(let it=0;it<4;it++){
   const off={};for(const f of R)off[f.id]=0
   for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const d=rate(R[i],R[j],N)-M.expected(R[i],R[j])/100;off[R[i].id]+=d/14;off[R[j].id]-=d/14}
   for(const f of R)T[f.id]=(T[f.id]||0)+off[f.id]*(it<2?45:28)
  }
  for(const k in T)T[k]=+T[k].toFixed(1)
  console.log(JSON.stringify(T))
 }else if(job==='curve'){
  const pts=[0,1,2,3,4,6,8,10,13,16,20,25,30,40].map(e=>{M.forceEdge=e;let t=0;for(const a of S)for(const b of S)for(let i=0;i<N;i++){M.forceEdge=i%2?e:-e;t+=i%2?f(mk(a,85),mk(b,85)):1-f(mk(b,85),mk(a,85))}t/=N;return [+(t/49*100).toFixed(1),e]})
  pts[0][0]=50;console.log(JSON.stringify(pts))
 }else{
  console.log('equal overalls, actual (target)')
  for(const a of S)console.log(a.padEnd(15),S.map(b=>((rate(mk(a,85),mk(b,85),N*2)*100).toFixed(0)+' ('+M.styleWin(a,b)+')').padStart(9)).join(''))
  const n=Object.values(res).reduce((a,b)=>a+b);console.log(Object.entries(res).map(([k,v])=>k+' '+(v/n*100).toFixed(0)).join(', '))
  for(const g of [0,1,5,9,12,14,16,20,25])console.log('99 v',99-g,'target',M.winChance(g)+'%','actual',(all(99,99-g,N)*100).toFixed(1)+'%')
 
  console.log('lower-rated wrestler against a boxer',[0,5,10,15,20].map(g=>'-'+g+': '+(rate(mk('Wrestler',90-g),mk('Boxer',90),N*4)*100).toFixed(0)+'%').join('  '))
 }
}
