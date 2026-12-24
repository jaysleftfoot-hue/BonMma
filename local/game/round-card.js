// ROUND CARD: a short cut to the empty cage before each bell. Ty Ty walks the number across, then the fighters are back.
// It paints its own full picture on a canvas laid exactly over the fight, so nothing overlaps the fighters or the captions.
{
const M=globalThis.MMA;
const C={K:'#101222',H:'#33252a',h:'#594039',j:'#82604d',S:'#d58b75',s:'#f4b39a',L:'#ffe0bc',D:'#a45b53',W:'#f2f6ff',w:'#b9c6dd',
 B:'#1c3a80',b:'#2f6fce',l:'#6fb0ff',T:'#27304a',t:'#3d4a6e',G:'#f0d170',g:'#b8892f',N:'#182644'};
// Side-parted brown hair, clean-shaven, broad jaw: Astra's head, kept as drawn
const HEAD=['...KKKKKKK...','..KHHHjjHHK..','.KHHjjhHHHHK.','.KHhHHHHHHHK.','.KHssssssSHK.','.KHsLsssSsSK.','.KHsHKsHKsSK.','.KSsWKsWKsSK.','.KDsLssLsSDK.','..KsssDssSK..','..KsDDDDsSK..','...KssssSK...','....KSSSK....'];
// Drawn letters, so the card is sharp at any size
const F={R:'1110100110011110101010011001',O:'0110100110011001100110010110',U:'1001100110011001100110010110',N:'1001110111011011100110011001',D:'1110100110011001100110011110',T:'1110010001000100010001000100',Y:'1010101010100100010001000100',
 1:'0010011000100010001000100111',2:'0110100100010010010010001111',3:'1110000100010110000100011110',4:'0010011010101010111100100010',5:'1111100010001110000100011110'};
const W=52,HT=72,MID=26;                       // sprite box; feet on the last row
const cells=new Map();
function sprite(round,step){
  const key=round+'/'+step;if(cells.has(key))return cells.get(key);
  const g=Array.from({length:HT},()=>Array(W).fill(null));
  const put=(x,y,c)=>{if(x>=0&&x<W&&y>=0&&y<HT)g[y][x]=c},box=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,c)};
  // A limb with a light and a dark edge
  const limb=(x0,y0,x1,y1,w,hi,mid,lo)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let k=0;k<=n;k++){const x=Math.round(x0+(x1-x0)*k/n),y=Math.round(y0+(y1-y0)*k/n),steep=Math.abs(y1-y0)>=Math.abs(x1-x0);for(let i=0;i<w;i++)put(steep?x+i:x,steep?y:y+i,i===0?hi:i===w-1?lo:mid)}};
  const lift=[0,3,0,-3][step],L=Math.max(0,lift),R=Math.max(0,-lift);
  // Legs, socks and shoes. One knee comes up at a time
  for(const [x,up] of [[MID-7,L],[MID+2,R]]){
    limb(x,56,x,66-up,5,'L','s','S');box(x,62-up,5,4,'W');box(x+4,62-up,1,4,'w');box(x-1,66-up,7,3,'T');box(x-1,66-up,7,1,'t');box(x-1,69-up,7,1,'W');
  }
  // Shorts, then a BonMMA crew shirt
  box(MID-8,49,16,8,'T');box(MID-8,49,3,8,'t');box(MID-8,49,16,1,'G');box(MID-1,55,2,3,null);
  for(let y=36;y<49;y++){const w=y<38?7:y<45?8:7;for(let x=-w;x<w;x++)put(MID+x,y,x<-w+3?'l':x>w-4?'B':'b')}
  box(MID-2,35,4,2,'S');box(MID-2,41,4,1,'W');box(MID-1,42,2,3,'W');
  // Arms: shoulder, elbow out, hand on the edge of the card. Sleeves on top
  for(const s of [-1,1]){const x=v=>s<0?MID-v-1:MID+v-2;limb(x(9),39,x(15),31,3,'L','s','S');limb(x(15),31,x(16),20,3,'L','s','S');limb(x(8),38,x(11),35,4,'l','b','B')}
  HEAD.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=='.')put(MID-7+i,22+j,c)}));
  // The card goes in front of the forearms, hands wrap its lower corners
  box(MID-21,0,42,20,'g');box(MID-21,0,42,18,'G');box(MID-19,2,38,15,'N');
  for(const x of [MID-18,MID+14]){box(x,17,4,4,'s');box(x,17,1,4,'L');box(x+3,17,1,4,'S')}
  // Outline whatever touches empty space
  const out=g.map(r=>[...r]);for(let y=0;y<HT;y++)for(let x=0;x<W;x++)if(!g[y][x]&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>g[y+b]?.[x+a]&&g[y+b][x+a]!=='K'))out[y][x]='K';
  cells.set(key,out);return out;
}
function word(ctx,text,x,y,size,color){
  ctx.fillStyle=color;let at=x;
  for(const ch of text){const f=F[ch];if(f)for(let i=0;i<28;i++)if(f[i]==='1')ctx.fillRect(at+i%4*size,y+Math.floor(i/4)*size,size,size);at+=(ch===' '?3:5)*size}
}
const wide=(t,z)=>([...t].reduce((n,c)=>n+(c===' '?3:5),0)-1)*z;
// One picture. w is the fight canvas width in art pixels, x his centre, t 0..1. Runs at two real pixels per art pixel.
function paint(ctx,w,bg,round,x,step){
  ctx.setTransform(2,0,0,2,0,0);ctx.imageSmoothingEnabled=false;
  ctx.fillStyle='#0b1020';ctx.fillRect(0,0,w,82);
  if(bg){ctx.drawImage(bg,Math.floor(w/2)-90,-2);ctx.drawImage(bg,0,14,180,2,0,0,w,12)}
  const top=78-HT+(step%2?-1:0),left=Math.round(x)-MID;
  ctx.fillStyle='#33394b55';ctx.beginPath();ctx.ellipse(Math.round(x),77,13,2,0,0,7);ctx.fill();
  sprite(round,step).forEach((r,j)=>r.forEach((c,i)=>{if(c){ctx.fillStyle=C[c];ctx.fillRect(left+i,top+j,1,1)}}));
  ctx.setTransform(1,0,0,1,0,0);
  const cx=2*Math.round(x),cy=2*top;
  word(ctx,'ROUND',cx-34,cy+12,2,'#f0d170');word(ctx,String(round),cx+34-wide(String(round),3),cy+8,3,'#ffffff');
  const name='TY TY';ctx.fillStyle='#101a31e6';ctx.fillRect(8,140,wide(name,2)+16,20);ctx.fillStyle='#f0d170';ctx.fillRect(8,140,4,20);word(ctx,name,18,143,2,'#ffffff');
  if(bg)ctx.drawImage(bg,0,4,180,10,0,0,w*2,14);
}
M.roundCard=function(round){
  const host=document.getElementById('stage'),fight=document.getElementById('cv');
  if(!host||!fight?.getBoundingClientRect)return Promise.resolve();
  const cv=document.createElement('canvas'),ctx=cv.getContext('2d');cv.id='roundcard';cv.setAttribute('aria-hidden','true');
  // Same box and same resolution as the fight picture, so it covers it exactly at every size and in cage view
  const fit=()=>{
    const a=host.getBoundingClientRect(),b=fight.getBoundingClientRect(),W2=fight.width||224,H2=fight.height||164;
    if(cv.width!==W2||cv.height!==H2){cv.width=W2;cv.height=H2}
    Object.assign(cv.style,{left:(b.left-a.left)+'px',top:(b.top-a.top)+'px',width:b.width+'px',height:b.height+'px',objectFit:getComputedStyle(fight).objectFit,objectPosition:getComputedStyle(fight).objectPosition});
  };
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,time=reduced?900:2600;
  return new Promise(resolve=>{
    let begin=null,over=false;
    const done=()=>{if(over)return;over=true;host.classList.remove('carding');cv.remove();resolve()};
    cv.onclick=done;                                 // tap to skip
    fit();host.appendChild(cv);host.classList.add('carding');
    function frame(now){
      if(over)return;begin??=now;const t=(now-begin)/time;if(t>=1)return done();
      fit();const w=cv.width/2,half=w/2,off=half+24;
      const x=reduced?half:t<.3?half-off*(1-t/.3):t>.7?half+off*(t-.7)/.3:half,walking=!reduced&&(t<.3||t>.7);
      paint(ctx,w,M.sprite?.img?.cage,round,x,walking?Math.floor((now-begin)/110)%4:0);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    setTimeout(done,time+1500);                      // a hidden tab stops frames: never hold up the bell
  });
};
M.roundCardArt={sprite,paint};
}
