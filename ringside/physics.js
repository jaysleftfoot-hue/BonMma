// BODY PHYSICS. No DOM and no game rules. The fight engine still decides who lands, how hard, and who wins, from the ratings.
// This decides how two bodies react. Every fighter is 11 weighted joints tied together by bones. The old animation frames are
// what the muscles try to do; momentum, gravity, balance and the other man decide what really happens.
//   tone: how much of the body the fighter still controls. 1 is fresh, 0 is unconscious
// Units: one art pixel is about 4 cm. x runs along the cage from its middle, y is up-negative, the mat is y = 0.
const bodyPhysics=(()=>{
const NAMES=['h','n','p','a0','a1','b0','b1','c0','c1','d0','d1'],I=Object.fromEntries(NAMES.map((n,i)=>[n,i]));
const MASS=[1.1,2.2,3,.7,.6,.7,.6,1.2,.8,1.2,.8];
// Bones: [from, to, natural length, stiffness of the joint limit]
const BONES=[['h','n',7.4],['n','p',15.2],['n','a0',9.2],['a0','a1',11],['n','b0',9],['b0','b1',9.4],['p','c0',10.2],['c0','c1',11],['p','d0',10.4],['d0','d1',11]].map(([a,b,l])=>[I[a],I[b],l]);
// Joints that cannot fold flat: a limp body still has a spine and hips
const LIMITS=[['h','p',18],['n','c0',13],['n','d0',13],['p','c1',5],['p','d1',5],['n','a1',5],['n','b1',5]].map(([a,b,l])=>[I[a],I[b],l]);
const K={g:380,step:1/240,wall:62,fence:70,follow:30,root:9,rootDamp:1.05,recover:3.2,friction:24,stride:5};
const flat=p=>[p.h,p.n,p.p,p.a[0],p.a[1],p.b[0],p.b[1],p.c[0],p.c[1],p.d[0],p.d[1]];
const pack=q=>({h:q[0],n:q[1],p:q[2],a:[q[3],q[4]],b:[q[5],q[6]],c:[q[7],q[8]],d:[q[9],q[10]]});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),hyp=Math.hypot;

function body(side,x){
  return {side,dir:side?-1:1,x,vx:0,tx:x,tone:1,limp:false,local:NAMES.map(()=>1),pts:null,want:null,wantV:null,push:NAMES.map(()=>[0,0]),feet:[null,null],mat:false,still:0,pose:null};
}
// What the muscles aim for: an authored pose in the fighter's own coordinates, and where he wants to stand
function aim(b,pose,x,dt,{mat=false,teleport=false}={}){
  const q=flat(pose).map(([u,v])=>[u*b.dir,v]);
  if(!b.pts||teleport){b.x=b.tx=x;b.vx=0;b.pts=q.map(([u,v])=>({x:x+u,y:v,vx:0,vy:0}));b.want=q;b.wantV=q.map(()=>[0,0]);b.feet=[null,null]}
  const dtv=Math.max(dt,1/120);
  // Smooth the 30-a-second frames, and remember how fast the target moves so a clean punch does not lag behind it
  const s=1-Math.exp(-dtv/.022);
  b.want.forEach((w,i)=>{const nx=w[0]+(q[i][0]-w[0])*s,ny=w[1]+(q[i][1]-w[1])*s;b.wantV[i]=[(nx-w[0])/dtv,(ny-w[1])/dtv];w[0]=nx;w[1]=ny});
  b.tx=x;b.mat=mat;
}
// One hit. at: head, body or legs. (vx,vy) is the direction it came from, power about 1 for a solid punch
function hit(b,at,vx,vy,power){
  const l=hyp(vx,vy)||1,ux=vx/l,uy=vy/l,J=power*150,add=(n,k,lift=0)=>{const p=b.pts[I[n]],m=MASS[I[n]];p.vx+=ux*J*k/m;p.vy+=(uy*J*k-lift*J)/m};
  const loose=(list,to)=>list.forEach(n=>b.local[I[n]]=Math.min(b.local[I[n]],to));
  if(at==='head'){add('h',1);add('n',.35);if(uy<-.3)for(const [n,k] of [['h',1.3],['n',2.2],['p',1.1]]){const p=b.pts[I[n]];p.vy+=uy*J*k/MASS[I[n]]}   // an uppercut lifts the whole man
    loose(['h'],clamp(.46-power*.12,.2,1));loose(['n','a0','b0'],clamp(.8-power*.18,.2,1))}
  else if(at==='legs'){add('c0',.75);add('c1',.5);add('d0',.25);add('p',.2,-.12);loose(['c0','c1'],clamp(.4-power*.12,.06,1));loose(['p','d0'],.6)}
  else{add('p',2.1);add('n',.5);loose(['p','n'],clamp(.55-power*.15,.12,1));loose(['h','a0','b0'],clamp(.7-power*.12,.25,1));
    b.pts[I.h].vx-=ux*J*.3;b.pts[I.h].vy+=J*.22}                                          // folds over the punch
  b.vx+=ux*power*(at==='legs'?16:34);b.still=0;
  for(const p of b.pts){p.vy=Math.max(p.vy,-150);p.vx=clamp(p.vx,-330,330)}                            // nobody gets punched out of the building
}
// His own miss carries him forward. Big swings carry him further
function overreach(b,power){b.vx+=b.dir*power*22;b.pts[I.n].vx+=b.dir*power*30;b.pts[I.h].vx+=b.dir*power*26}
const joint=(b,n)=>b.pts[I[n]],spot=(b,at)=>{const p=b.pts,m=(i,j,u)=>({x:p[i].x+(p[j].x-p[i].x)*u,y:p[i].y+(p[j].y-p[i].y)*u});return at==='head'?p[0]:at==='legs'?p[7]:m(1,2,.6)};
// Pull one hand or foot onto something, so a punch that lands lands where the man really is
function reach(b,n,to,k){const t=b.push[I[n]],p=b.want[I[n]],dx=clamp(to.x-(b.x+p[0]),-14,14)*k,dy=clamp(to.y-p[1],-12,12)*k;t[0]=dx;t[1]=dy}

function sub(b,h){
  if(b.limp&&b.still>.35){b.still+=h;return}                                                           // at rest: let him lie
  const P=b.pts,limp=b.limp,T=limp?0:b.tone;
  // Balance: he walks himself back to where he wants to be, but only as fast as his legs allow
  const a=clamp((b.tx-b.x)*K.root**2-b.vx*2*K.root*K.rootDamp,-900,900)*(limp?0:.25+.75*T);
  b.vx+=a*h;if(limp)b.vx*=Math.exp(-6*h);b.x+=b.vx*h;
  if(Math.abs(b.x)>K.wall){b.x=Math.sign(b.x)*K.wall;b.vx*=-.45}                                    // off the fence
  const w=K.follow;
  for(let i=0;i<P.length;i++){
    const p=P[i],m=T*b.local[i],tx=b.x+b.want[i][0]+b.push[i][0],ty=b.want[i][1]+b.push[i][1];
    let gx=tx,gy=ty;
    if(i===8||i===10){                                                                               // feet: plant, then step
      const f=i===8?0:1,F=b.feet[f];
      if(!limp&&!b.mat&&b.want[i][1]>-1.5){
        if(!F)b.feet[f]={x:tx,t:1};
        else if(F.t<1){F.t=Math.min(1,F.t+h/.10);gx=F.from+(tx-F.from)*F.t;gy=-3.4*Math.sin(Math.PI*F.t);if(F.t>=1)F.x=tx}
        else if((Math.abs(tx-F.x)>K.stride||Math.abs(tx-F.x)>1&&(F.wait=(F.wait||0)+h)>.22)&&(b.feet[1-f]?.t??1)>=1){F.from=F.x;F.t=0;F.wait=0;gx=F.x}
        else gx=F.x;
      }else b.feet[f]=null;
    }
    const s=w*w*m*m,c=2*w*m,ff=m>.85?1:0;
    let ax=(gx-p.x)*s+((b.wantV[i][0]*ff+b.vx)-p.vx)*c,ay=(gy-p.y)*s+(b.wantV[i][1]*ff-p.vy)*c;
    ay+=K.g*(1-m);
    p.vx+=ax*h;p.vy+=ay*h;
    if(m<.9){const d=Math.exp(-(1-m)*(limp?1.9:1.1)*h);p.vx*=d;p.vy*=d}
    p.ox=p.x;p.oy=p.y;p.x+=p.vx*h;p.y+=p.vy*h;
  }
  // Bones keep their length. While he has control the length comes from the pose, which leans and foreshortens
  for(let n=0;n<4;n++){
    for(const [i,j,l] of BONES){
      const A=P[i],B=P[j],q=b.want,at=T*Math.min(b.local[i],b.local[j]),pose=hyp(q[i][0]+b.push[i][0]-q[j][0]-b.push[j][0],q[i][1]+b.push[i][1]-q[j][1]-b.push[j][1]),L=l+(pose-l)*Math.min(1,at*1.4);
      const dx=B.x-A.x,dy=B.y-A.y,d=hyp(dx,dy)||.01,e=(d-L)/d*(limp?1:.85),wa=1/MASS[i],wb=1/MASS[j],k=e/(wa+wb);
      A.x+=dx*k*wa;A.y+=dy*k*wa;B.x-=dx*k*wb;B.y-=dy*k*wb;
    }
    if(T<.7)for(const [i,j,l] of LIMITS){
      const A=P[i],B=P[j],dx=B.x-A.x,dy=B.y-A.y,d=hyp(dx,dy)||.01;if(d>=l)continue;
      const e=(d-l)/d*.6*(1-T),wa=1/MASS[i],wb=1/MASS[j],k=e/(wa+wb);A.x+=dx*k*wa;A.y+=dy*k*wa;B.x-=dx*k*wb;B.y-=dy*k*wb;
    }
    for(let i=0;i<P.length;i++){const r=FLOOR[i],p=P[i];if(p.y>-r)p.y=-r;if(Math.abs(p.x)>K.fence)p.x=Math.sign(p.x)*K.fence}
  }
  let speed=0;
  for(let i=0;i<P.length;i++){
    const p=P[i];p.vx=(p.x-p.ox)/h;p.vy=(p.y-p.oy)/h;
    if(p.y>=-FLOOR[i]-.01&&(limp||b.local[i]*T<.6)){const d=Math.exp(-K.friction*h);p.vx*=d;if(p.vy>0)p.vy=0}          // the mat grabs him
    const v=hyp(p.vx,p.vy);if(v>520){p.vx*=520/v;p.vy*=520/v}
    if(limp&&p.vy<-75)p.vy=-75
    speed=Math.max(speed,v);
  }
  if(limp&&P[1].y<P[2].y-6&&P[2].y>-13&&(b.slump=(b.slump||0)+h)<1.6){const to=Math.sign(P[1].x-P[2].x)||-b.dir;P[1].vx+=to*260*h;P[0].vx+=to*260*h;b.still=0}      // nobody sleeps sitting up
  if(limp){b.x=P[2].x;b.vx=P[2].vx;b.tx=b.x}
  for(let i=0;i<b.local.length;i++)b.local[i]=Math.min(1,b.local[i]+h*(limp?0:K.recover)*(1.1-.35*(1-b.local[i])));
  b.still=speed<(limp?26:6)?b.still+h:0;
}
const FLOOR=[3,3,3,1,1.5,1,1.5,1.5,0,1.5,0];
// Two standing men cannot share the same space
function separate(a,b){
  if(a.limp||b.limp||a.mat||b.mat)return;
  const [l,r]=a.x<b.x?[a,b]:[b,a],gap=9-(r.x-l.x);if(gap>0){l.x-=gap*.3;r.x+=gap*.3;const v=(l.vx+r.vx)/2;if(l.vx>r.vx){l.vx=v;r.vx=v}}
}
function step(bodies,dt){
  let t=clamp(dt,0,.05);
  while(t>1e-6){const h=Math.min(K.step,t);for(const b of bodies)if(b?.pts)sub(b,h);if(bodies[0]?.pts&&bodies[1]?.pts)separate(...bodies);t-=h}
}
const release=b=>{b.push.forEach(p=>{p[0]*=.7;p[1]*=.7})};
// Lights out. He keeps whatever momentum he has
function drop(b){if(!b.limp){b.limp=true;b.slump=0;b.feet=[null,null];b.vx=0;for(const p of b.pts){p.vx=clamp(p.vx,-72,72);p.vy=clamp(p.vy,-70,140)}}}
// Back in charge of his legs, a little at a time
function wake(b,tone=.15){if(b.limp){b.limp=false;b.tone=tone;b.tx=b.x;b.vx=0}}
// The pose to draw, around the fighter's own feet. off: how far physics has moved him from the authored frame
function view(b){
  const x=Math.round(b.x),q=b.pts.map(p=>[(p.x-x)*b.dir,p.y]);let off=0;
  for(let i=0;i<q.length;i++)off=Math.max(off,hyp(q[i][0]-b.want[i][0]*b.dir,q[i][1]-b.want[i][1]));
  const t=b.pts[0],n=b.pts[1],s=b.pts[2];
  return {x,pose:pack(q),off,lean:Math.atan2((n.x-s.x)*b.dir,-(n.y-s.y)),neck:Math.atan2((t.x-n.x)*b.dir,-(t.y-n.y))};
}
return {K,NAMES,I,BONES,body,aim,hit,overreach,reach,release,step,drop,wake,view,joint,spot,flat,pack};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=bodyPhysics;
