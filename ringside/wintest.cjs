// The weighted win engine: overall, style, player decisions and luck, each worth what weights says
const assert=require('assert'),{M,S,mk}=require('./balance.cjs'),W=M.weights
let r=1;const rand=()=>(r=(r*16807)%2147483647)/2147483647
const areas=Object.keys(M.areas),plans=areas.flatMap(area=>Object.keys(M.tempos).map(tempo=>({area,tempo})))
// a player who only sees what the screen shows: the opponent's likely plan, his own strengths and the options on offer
const planned=(s,p)=>{const L=M.lean(s,1);return areas.reduce((t,a)=>t+L[a]*M.planGrade(s,0,p,{area:a,tempo:'normal'}),0)}
const fight=(a,b,pol,seed)=>{const s=M.create(a,b,3,seed)
 while(s.phase!=='over'){
  if(s.phase==='plan'){let p=M.planAI(s,0);if(pol==='careless')p=plans[Math.floor(rand()*9)];if(pol==='great')p=plans.map(x=>[x,planned(s,x)]).sort((x,y)=>y[1]-x[1])[rand()<.8?0:1][0];M.startRound(s,p,M.planAI(s,1));continue}
  for(const i of [0,1]){const m=M.moment(s,i);if(!m)continue;const man=!i&&pol!=='auto'&&M.wants(s,0,m);let k=M.chooseAI(s,i,m)
   if(man){const o=m.options.map(o=>[o.id,M.grade(s,0,m,o.id)]).sort((x,y)=>y[1]-x[1]);assert(o[0][1]>=0&&o.at(-1)[1]<=0&&o.every(x=>x[1]>=-1&&x[1]<=1));k=o[pol==='great'?(rand()<.8?0:1):Math.floor(rand()*o.length)][0]}
   const g=M.choose(s,i,m,k,man);assert(g>=-1&&g<=1);assert(Math.abs(s.f[i].game)<=1)}
  if(pol==='auto')M.adjustAI(s,0);M.adjustAI(s,1);M.step(s,M.think(s,0),M.think(s,1))}
 return s}
const won=s=>s.result.winner===0?1:s.result.winner==null?.5:0
const rate=(pol,gap,N)=>{let w=0;for(let n=0;n<N;n++)w+=won(fight(mk(S[n%7],gap<0?95+gap:95),{...mk(S[Math.floor(n/7)%7],gap<0?95:95-gap),id:'b'},pol,n*7919+17));return w/N*100}
const out={great:rate('great',0,4000),auto:rate('auto',0,4000),careless:rate('careless',0,2500)}
assert(Math.abs(out.auto-50)<3.5,'auto '+out.auto);assert(Math.abs(out.great-(50+W.player))<4,'great '+out.great);assert(out.careless<out.auto-3&&out.careless>36,'careless '+out.careless)
// skill closes a gap but does not erase it
const up=rate('great',-10,1500),down=rate('auto',-10,1500);assert(up>down+5&&up<50,'underdog '+up+' '+down)
// luck: same for both corners, fixed by the seed, and a good night is worth what the weight says
{let t=0,v=0;const N=4000;for(let n=0;n<N;n++){const l=M.create('vance','brusk',3,n*31+1).why.luck;t+=l;v+=l*l}const sd=Math.sqrt(v/N)/M.scale.luck;assert(Math.abs(t/N)<.2);assert(Math.abs(sd-W.luck)<.8,'sd '+sd);assert.equal(M.create('vance','brusk',3,99).why.luck,M.create('vance','brusk',3,99).why.luck)}
let lucky=0,ln=0;for(let n=0;ln<900;n++){const s=M.create({...mk('Boxer',85)},{...mk('Boxer',85),id:'b'},3,n*131+7),p=s.why.luck/M.scale.luck;if(p<8||p>13)continue;ln++;lucky+=won(fight(mk('Boxer',85),{...mk('Boxer',85),id:'b'},'auto',n*131+7))}
assert(lucky/ln>.54&&lucky/ln<.68,'good night '+lucky/ln)
// the breakdown mirrors for the other corner and survives a save
{const s=JSON.parse(JSON.stringify(fight('vance','brusk','great',5))),a=M.breakdown(s,0),b=M.breakdown(s,1);for(const k of ['overall','style','player','luck'])assert(Math.abs(a[k]+b[k])<1e-6,k);assert(Math.abs(a.end+b.end-100)<1e-6&&a.end>0&&a.end<100)}
console.log('Win engine verified. Even fight: great decisions '+out.great.toFixed(0)+'%, autopilot '+out.auto.toFixed(0)+'%, careless '+out.careless.toFixed(0)+'%. Ten points down: '+up.toFixed(0)+'% with great decisions, '+down.toFixed(0)+'% without')
