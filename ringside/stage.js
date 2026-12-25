// THE BODIES ON SCREEN. Joins the authored clips (what each man tries to do) to physics.js (what happens to him).
// Draws every clip in the fight: strikes, clinch, takedowns, the mat and submissions. The outcome always comes from the engine.
const PH=bodyPhysics,worlds={},reachOf={}
// Where and when a strike lands, read from the clip itself: the limb that travels furthest, at full stretch
function strikeInfo(key){
 if(reachOf[key]!==undefined)return reachOf[key]
 const B=M.looks.bank,rows=B.moves[key]?.frames;let best=null
 if(rows)for(const n of ['a1','b1','c1','d1','a0']){
  const at=j=>PH.flat(B.poses[rows[j][0]][0])[PH.I[n]],[x0,y0]=at(0)
  for(let j=6;j<Math.min(30,rows.length);j++){const [x,y]=at(j),d=(x-x0)*1.15+Math.abs(y-y0)*.5-(n==='a0'?5:0);if(!best||d>best.d+.4)best={d,limb:n,j}}
 }
 return reachOf[key]=best&&best.d>5?best:null
}
function world(cv,f){
 const id=cv.id;let W=worlds[id]
 if(!W||W.ids!==f[0].id+f[1].id||id==='cv'&&W.f!==f)W=worlds[id]={ids:f[0].id+f[1].id,f,ab:[PH.body(0,-15),PH.body(1,15)],last:time,event:null,hit:false,out:null,y:73,sparks:[],seed:1,tiles:[],slow:0}
 W.f=f;return W
}
const noiseOf=W=>{W.seed=(W.seed*16807)%2147483647;return W.seed/2147483647}
function sweat(W,at,vx,vy,power){
 const n=Math.round(3+power*4);for(let i=0;i<n&&W.sparks.length<48;i++){const s=(noiseOf(W)-.5)*70,l=Math.hypot(vx,vy)||1;W.sparks.push({x:at.x,y:at.y,vx:vx/l*(40+60*noiseOf(W))*power**.5+s*.5,vy:vy/l*50-30-40*noiseOf(W)+s*.3,t:.25+.35*noiseOf(W),c:i%3?'#d7efff':'#8fc4ee'})}
}
// key: clip in the bank. rows: [{i, pose id, overlay pose id, x}] back to front
function bodies(x,w,f,key,j,rows,y,o={}){
 const B=M.looks.bank,W=world(state.cv,f),e=o.menu?null:state.acts.event,fresh=e!==W.event;
 const real=Math.max(0,Math.min(100,time-W.last))/1000;W.last=time
 if(fresh){W.event=e;W.hit=false;W.age=0;W.slow=0;W.jolt=false}
 W.age+=real;W.slow=Math.max(0,W.slow-real)
 const dt=real*(W.slow>0?.35:1),down=e&&/is DOWN!/.test(e.text||''),strike=e&&!down&&key.startsWith('exchange/')&&['hit','big','miss'].includes(e.kind)&&M.moves[e.action]?.kind==='strike',ko=e?.koBeat||e?.kind==='end'&&['KO','TKO'].includes(e.method)&&e.top==null
 const info=e&&key.startsWith('exchange/')?strikeInfo(key):null,lands=strike&&e.kind!=='miss'
 const me=e?.who,him=me==null?null:1-me,mv=M.moves[e?.action]||{},zone=e?.target==='body'||mv.area==='body'?'body':mv.area==='legs'?'legs':'head'
 for(const r of rows){
  const b=W.ab[r.i],F=f[r.i],now=state.v.f?.[r.i]||F
  let row=B.poses[r.id],at=r.x
  // The man who is hit does not act out a reaction. He holds his guard and the punch does the rest
  if(lands&&r.i===him&&e.top==null&&!down){const z=B.moves[key].frames[0];row=B.poses[z[2]];at=me?-z[3]:z[3]}
  const mat=!['stand','highKick','behind'].includes(row[1])
  // On the mat the top man's body goes where his weight is: forward over his opponent, or sitting back
  if(state.v.g&&state.v.top===r.i&&!state.v.sub)at+=(b.dir||(r.i?-1:1))*state.v.g.lean*3.2
  const far=b.pts&&Math.abs(at-b.x)>46
  if(now.stun&&!mat&&!b.limp)at+=Math.sin(time/170+r.i*2)*2.2                                       // hurt: the legs will not hold still
  PH.aim(b,row[0],at,dt,{mat,teleport:!b.pts||far&&!b.limp})
  b.row=row
  const goal=mat?1:Math.max(.5,.8+.2*(now.stam??100)/100-(now.stun?.3:0)-((now.head??100)<30?.06:0))
  if(!b.limp)b.tone+=Math.max(-1,Math.min(1,goal-b.tone))*Math.min(1,dt*(b.tone<.6?2.6:4))
 }
 W.ab.forEach(PH.release);PH.K.wall=w/2-14;PH.K.fence=w/2-5                    // the cage is as wide as the picture
 if(info&&strike&&W.ab[me]?.pts&&W.ab[him]?.pts){
  const A=W.ab[me],D=W.ab[him],spot=PH.spot(D,zone),k=e.koBeat==='impact'?Math.min(1,W.age/.9):1-Math.abs(j-info.j)/7
  if(lands&&!W.hit&&k>0)PH.reach(A,info.limb,spot,Math.min(1,k*1.3))
  if(!W.hit&&(e.koBeat==='impact'?W.age>=.92:j>=info.j)){
   W.hit=true
   const tip=PH.joint(A,info.limb),pose=B.poses[B.moves[key].frames[info.j][0]][0],was=B.poses[B.moves[key].frames[Math.max(0,info.j-4)][0]][0],n=PH.I[info.limb]
   // Direction comes from how the limb was really travelling
   const p=PH.flat(pose)[n],q=PH.flat(was)[n],vx=(p[0]-q[0])*A.dir+A.dir*3+A.vx*.03,vy=(p[1]-q[1])*.9
   const force=Math.max(.4,Math.min(2.5,(mv.dmg||8)/9*((mv.limb==='kick'?f[me].kpw:f[me].ppw)/85||1)**1.3*(lands&&e.clean!=null?.72+.56*e.clean:1)*(e.kind==='big'?1.25:1)*(1+(80-(f[him].chin||80))/220)))
   if(lands){
    const P=force*(e.top!=null?.4:e.origin?.pos==='clinch'?.75:1)*(ko?1.35:1)
    PH.hit(D,zone,vx,vy,P);sweat(W,spot,vx,vy,P);tip.vx*=.3;tip.vy*=.3;A.vx-=A.dir*force*5
    if(e.koBeat==='impact'){PH.drop(D);W.out=him;W.slow=.55}
   }else if(e.top==null){PH.overreach(A,Math.min(1.6,force*.8))}
  }
 }
 if(e?.parry==='success'&&!W.hit&&j>=14){W.hit=true;const A=W.ab[1-me];for(const n of ['a0','a1','b0','b1']){A.local[PH.I[n]]=.35;const p=PH.joint(A,n);p.vy+=90}A.vx+=A.dir*18}
 // A scramble: whoever makes a move on the mat throws his weight into it, and the other man gives or holds
 if(e&&mv.kind==='grapple'&&!mv.td&&e.origin?.top!=null&&!W.jolt&&W.age>.2&&W.ab[me]?.pts&&W.ab[him]?.pts){W.jolt=true;const A=W.ab[me],D=W.ab[him],hard=e.kind==='miss'?20:34;A.vx+=A.dir*hard;D.vx+=A.dir*hard*.6;PH.hit(D,'body',A.dir*.5,-.35,e.kind==='miss'?.35:.6)}
 // Knocked down: his legs go, then he comes to on his back
 if(down){const D=W.ab[him];if(!W.jolt){W.jolt=true;PH.hit(D,'head',W.ab[me].dir,-.1,1.3);PH.drop(D)}else if(D.limp&&W.age>.62)PH.wake(D,.12)}
 else if(ko&&e.koBeat!=='impact'&&W.out==null){W.out=him;PH.hit(W.ab[him],'head',W.ab[me].dir,.1,1.6);PH.drop(W.ab[him])}
 // Landing from a takedown
 if(e&&(e.stage==='finish'||!e.stage&&mv.td)&&e.kind!=='miss'&&!W.jolt&&W.age>.42){W.jolt=true;const D=W.ab[state.v.top==null?him:1-state.v.top];if(D.pts){PH.hit(D,'body',(W.ab[1-D.side].dir)*.4,1,(mv.slam||/DUMPS|SLAM/i.test(e.text)?1.5:.7)*(e.force||1));sweat(W,PH.spot(D,'body'),0,-1,.5)}}
 for(const b of W.ab)if(b.limp&&W.out!==b.side&&!down)PH.wake(b,.15)
 PH.step(W.ab,dt)
 for(const s of W.sparks){s.t-=dt;s.vy+=300*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.y>-.5){s.y=-.5;s.vx*=.4;s.vy=0}}
 W.sparks=W.sparks.filter(s=>s.t>0)
 W.y+=(y-W.y)*Math.min(1,real*14)
 // Drawing. The bodies are redrawn 30 times a second, like the clips were
 const cx=Math.floor(w/2),Y=Math.round(W.y),paintNow=!W.drawn||time-W.drawn>=30||fresh;if(paintNow)W.drawn=time
 const order=rows.map(r=>({...r}));if(rows[0]?.over>=0)order.push({...rows[0],id:rows[0].over,overlay:true})
 for(const [n,r] of order.entries()){
  const b=W.ab[r.i],V=PH.view(b),row=r.overlay?B.poses[r.id]:b.row,F=f[r.i]
  x.save();x.translate(cx+V.x,Y);x.scale(r.i?-1:1,1)
  if(!r.overlay){x.fillStyle='#33394b45';x.beginPath();x.ellipse(b.limp?0:0,1,b.limp?19:14,2,0,0,7);x.fill()}
  const role=r.lead?'lead':'partner',layer=r.overlay?'overlay':'body',authored=rigs.custom?.(F,key)||skinOf(F)==='dom'&&F.id==='dom'&&!b.limp&&V.off<1.6&&b.row===B.poses[r.id]&&!B.moves[key].generated
  if(authored&&r.cell){r.cell(x)}
  else{
   if(paintNow||!W.tiles[n]){
    let pose=V.pose
    if(r.overlay){const z=PH.flat(row[0]);pose=PH.pack(z.map(([u,v],i)=>[u+(b.pts[i].x-b.x-b.want[i][0])*b.dir,v+b.pts[i].y-b.want[i][1]]))}
    // The head turns with the neck. Limp men have no say in it
    const loose=b.limp||b.tone<.45&&row[1]!=='stand',q=b.row[0],rest=Math.atan2(q.h[0]-q.n[0],-(q.h[1]-q.n[1])),deg=v=>Math.round(v*180/Math.PI/15)*15
    const tilt=loose?deg(V.neck):row[1]==='stand'?Math.max(-60,Math.min(60,deg((V.neck-rest)*.9))):0
    W.tiles[n]=M.looks.live(F,r.i,[pose,loose?'free':row[1],r.overlay?row[2]:row[2],tilt,loose?Math.abs(V.lean)>.8:null])
   }
   if(W.tiles[n])x.drawImage(W.tiles[n],-36,-58)
  }
  x.restore()
 }
 for(const s of W.sparks){x.fillStyle=s.c;x.fillRect(Math.round(cx+s.x),Math.round(Y+s.y),1,1)}
}
const physical=f=>!reduce&&M.physics!==false&&f.every(p=>M.looks.available(p))
// Turn a clip frame into two bodies, in the clip's own drawing order
function clipRows(f,key,j,who,{avoid=0,anchor=0,y=73}={}){
 const [a,ax,b,bx,z,front]=M.looks.bank.moves[key].frames[j],s=who?-1:1
 let rows=[{i:1-who,id:avoid?M.looks.bank.moves[key].frames[0][2]:b,x:s*(bx+avoid),lead:false},{i:who,id:a,x:s*ax,lead:true}]
 if(front)rows.reverse();rows[0].over=z;return rows
}
