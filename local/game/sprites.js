// SPRITES: fighters are pixel limbs drawn from joint tables, so a new pose is one line.
// Joints: h head, n neck, p hip, a/b arms [elbow,fist], c/d legs [knee,foot]. Faces right, y up is negative.
{
const stand={h:[3,-41],n:[1,-34],p:[-1,-19],a:[[-5,-27],[5,-33]],b:[[7,-28],[12,-35]],c:[[-5,-10],[-9,0]],d:[[6,-10],[7,0]]};
const P=o=>({...stand,...o});
const poses={stand,
 punch:P({h:[7,-40],n:[4,-33],b:[[14,-34],[25,-36]]}),
 bodyPunch:P({h:[9,-34],n:[5,-28],p:[-1,-16],b:[[14,-24],[25,-23]]}),
 lowKick:P({h:[-1,-41],n:[-1,-34],d:[[11,-13],[25,-9]]}),
 bodyKick:P({h:[-6,-40],n:[-4,-33],d:[[11,-22],[25,-26]]}),
 highKick:P({h:[-10,-37],n:[-7,-31],d:[[9,-28],[24,-42]]}),
 block:P({h:[1,-39],a:[[2,-28],[8,-39]],b:[[8,-28],[10,-42]]}),
 crouch:P({h:[7,-31],n:[4,-25],p:[-4,-14],a:[[3,-18],[11,-22]],b:[[11,-18],[17,-24]],c:[[-9,-8],[-13,0]],d:[[6,-8],[8,0]]}),
 shoot:P({h:[16,-20],n:[10,-19],p:[-4,-13],a:[[14,-12],[23,-13]],b:[[17,-15],[26,-17]],c:[[-10,-5],[-18,0]],d:[[7,-9],[6,0]]}),
 hurt:P({h:[-9,-38],n:[-6,-32],a:[[-10,-25],[-4,-20]],b:[[2,-26],[7,-22]]}),
 clinch:P({h:[6,-40],n:[3,-33],a:[[8,-29],[15,-34]],b:[[11,-31],[17,-38]]}),
 clinchPunch:P({h:[7,-39],n:[4,-33],a:[[8,-29],[15,-34]],b:[[9,-42],[17,-41]]}),
 kneeUp:P({h:[1,-41],n:[1,-34],a:[[8,-29],[15,-34]],b:[[11,-31],[17,-38]],d:[[13,-23],[8,-13]]}),
 top:P({h:[10,-26],n:[5,-21],p:[-5,-11],a:[[5,-13],[13,-9]],b:[[11,-15],[18,-9]],c:[[-1,-2],[-11,-1]],d:[[2,-2],[-9,-1]]}),
 topPunch:P({h:[9,-28],n:[4,-22],p:[-5,-11],a:[[-2,-28],[4,-35]],b:[[13,-15],[20,-7]],c:[[-1,-2],[-11,-1]],d:[[2,-2],[-9,-1]]}),
 bottom:P({h:[22,-5],n:[15,-4],p:[1,-4],a:[[12,-11],[16,-15]],b:[[8,-11],[11,-16]],c:[[-4,-15],[-12,-10]],d:[[-2,-14],[-9,-13]]}),
 flat:P({h:[22,-5],n:[15,-4],p:[1,-4],a:[[12,-9],[17,-12]],b:[[9,-9],[13,-13]],c:[[-7,-7],[-15,-1]],d:[[-8,-3],[-18,-1]]}),
 seated:P({h:[8,-23],n:[7,-17],p:[4,-4],a:[[10,-10],[6,-17]],b:[[12,-10],[10,-17]],c:[[14,-9],[21,-1]],d:[[15,-7],[23,-1]]}),
 behind:P({h:[-1,-28],n:[-1,-21],p:[-5,-5],a:[[5,-15],[9,-18]],b:[[6,-13],[8,-16]],c:[[6,-10],[14,-5]],d:[[7,-8],[15,-4]]}),
 out:P({h:[-22,-4],n:[-15,-4],p:[-1,-4],a:[[-12,-1],[-20,-1]],b:[[-8,-1],[-3,-1]],c:[[7,-6],[14,-1]],d:[[8,-3],[18,-1]]}),
 win:P({a:[[-7,-40],[-9,-50]],b:[[9,-40],[11,-50]]}),
};
// Sheets: one column per pose in this order, row 0 red corner, row 1 blue corner, facing right.
const order21=Object.keys(poses),FW=72,FH=64,AX=36,AY=58,art=globalThis.MMA.art||{},K=art.scale||1,img={};
const load=(k,src)=>{if(!src)return;const i=new Image();i.onload=()=>img[k]=i;i.onerror=()=>console.warn('Missing art: '+src);i.src=src};
load('cage',art.cage);for(const id in art.fighters||{})load(id,art.fighters[id]);
let bg;
function scene(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  const r=(k,a,b,d,e)=>{x.fillStyle=k;x.fillRect(a,b,d,e)};
  r('#0c1340',0,0,w,h);
  let q=7;const n=()=>(q=q*16807%2147483647)/2147483647;
  for(let row=0;row<5;row++)for(let i=-2;i<w;i+=7){const X=i+(row%2)*3+(n()*2|0),Y=12+row*8,k=['#1a2468','#202c7a','#28368e'][n()*3|0];r(k,X,Y,5,5);r(k,X-1,Y+5,7,4)}
  for(const X of [36,90,144]){r('#fff',X-8,0,16,2);x.fillStyle='rgba(160,185,255,.10)';x.beginPath();x.moveTo(X-8,2);x.lineTo(X+8,2);x.lineTo(X+40,62);x.lineTo(X-40,62);x.fill()}
  x.fillStyle='#4456b8';for(let i=-60;i<w+60;i+=8)for(let j=0;j<42;j++){x.fillRect(i+j,20+j,1,1);x.fillRect(i-j,20+j,1,1)}
  r('#ff5a5f',0,17,w,4);r('#c23a4b',0,20,w,1);
  for(const X of [6,w-12]){r('#111b5e',X,14,6,50);r('#ffd93b',X,14,6,5)}
  r('#8fa0ea',0,60,w,2);r('#dfe6ff',0,62,w,h-62);
  r('#b9c5f7',0,h-3,w,3);
  x.fillStyle='#b9c5f7';x.beginPath();x.ellipse(w/2,74,46,8,0,0,7);x.fill();x.fillStyle='#dfe6ff';x.beginPath();x.ellipse(w/2,74,43,6.5,0,0,7);x.fill();
  return c;
}
function fighter(x,f,pose,X,Y,dir,trunk){
  const p=poses[pose]||stand,put=(k,a,b,s)=>{x.fillStyle=k;x.fillRect(Math.round(X+dir*a-s/2),Math.round(Y+b-s/2),s,s)};
  const limb=(k,a,b,s)=>{const n=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])));for(let i=0;i<=n;i++)put(k,a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,s)};
  const sh=dark(f.skin),hip=p.p,mid=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],sho=[p.n[0],p.n[1]+2];
  limb(sh,sho,p.a[0],4);limb(sh,p.a[0],p.a[1],3);put(dark(trunk),...p.a[1],6);
  limb(sh,hip,p.c[0],5);limb(sh,p.c[0],p.c[1],4);limb(dark(trunk),hip,mid(hip,p.c[0],.75),7);
  limb(f.skin,sho,hip,9);limb(sh,[sho[0]-3,sho[1]+3],[hip[0]-3,hip[1]],2);
  limb(f.skin,hip,p.d[0],5);limb(f.skin,p.d[0],p.d[1],4);limb(trunk,hip,mid(hip,p.d[0],.8),8);
  put(f.skin,...p.h,8);put(f.hair,p.h[0]-1,p.h[1]-3,7);put(f.skin,p.h[0]+1.5,p.h[1]+1,6);put('#1a1230',p.h[0]+3,p.h[1],1.5);
  limb(f.skin,sho,p.b[0],4);limb(f.skin,p.b[0],p.b[1],3);put(trunk,...p.b[1],7);
}
const dark=h=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*.68).toString(16).padStart(2,'0')).join('');
const TR=['#ff3b45','#2f9be8'];
// v: {pos,top}, acts: optional pose override per fighter, t: frame count for idle bob
function draw(cv,f,v,acts=[],t=0){
  const w=180,h=84,x=cv.getContext('2d');
  if(cv.width!==w*K){cv.width=w*K;cv.height=h*K}
  x.setTransform(K,0,0,K,0,0);x.imageSmoothingEnabled=false;
  bg=bg||scene(w,h);x.drawImage(img.cage||bg,0,0,w,h);
  const at=[];
  if(v.top==null){
    const g=v.pos==='clinch'?10:19;
    for(const i of [0,1]){const d=i?-1:1,po=acts[i]||(v.pos==='clinch'?'clinch':'stand');
      at[i]=[po,w/2-d*g+(/unch|ick/.test(po)&&v.pos==='range'?d*5:0),76+(po==='stand'&&((t+i*2)%4<2)?-1:0),d]}
  }else{
    const T=v.top,B=1-T,d=T?-1:1,off={guard:-1,side:5,mount:7,back:0}[v.pos];
    at[T]=[acts[T]||(v.pos==='back'?'behind':'top'),w/2+d*(off-6),v.pos==='side'?77:74,d];
    at[B]=[acts[B]||{guard:'bottom',side:'flat',mount:'flat',back:'seated'}[v.pos],w/2-d*6,76,d];
    if(v.pos==='back'&&acts[T]==='top')at[T][0]='behind';
    if(v.pos==='back'&&acts[B]==='bottom')at[B][0]='seated';
    if((v.pos==='side'||v.pos==='mount')&&acts[B]==='bottom')at[B][0]='flat';
  }
  x.fillStyle='rgba(27,42,140,.28)';for(const a of at)x.fillRect(Math.round(a[1]-14),77,28,2);
  const order=v.top==null?[1,0]:v.pos==='back'?[v.top,1-v.top]:[1-v.top,v.top];
  for(const i of order){const a=at[i];const tile=globalThis.MMA.looks?.sprite(f[i],i,'still/'+a[0]);
    if(tile){x.save();x.translate(Math.round(a[1]),Math.round(a[2]));x.scale(a[3],1);x.drawImage(tile,-AX,-AY);x.restore();continue}
    const im=img[f[i].id];
    if(!im){fighter(x,f[i],a[0],a[1],a[2],a[3],TR[i]);continue}
    x.save();x.translate(Math.round(a[1]),Math.round(a[2]));x.scale(a[3],1);
    x.drawImage(im,Math.max(0,order21.indexOf(a[0]))*FW*K,i*FH*K,FW*K,FH*K,-AX,-AY,FW,FH);x.restore()}
}
globalThis.MMA.draw=draw;globalThis.MMA.sprite={poses,fighter,scene,TR,img,FW,FH,AX,AY};
}
