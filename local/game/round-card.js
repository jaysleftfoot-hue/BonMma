// ROUND CARD: a short cut to the empty cage before each bell. Ty Ty walks the number across, then the fighters are back.
// It paints its own full picture on a canvas laid exactly over the fight, so nothing overlaps the fighters or the captions.
{
const M=globalThis.MMA;
const C={K:'#101222',H:'#33252a',h:'#594039',j:'#82604d',S:'#d58b75',s:'#f4b39a',L:'#ffe0bc',D:'#a45b53',W:'#f2f6ff',w:'#b9c6dd',
 B:'#1c3a80',b:'#2f6fce',l:'#6fb0ff',T:'#27304a',t:'#3d4a6e',G:'#f0c040',g:'#a86a1c',y:'#fff2a8',N:'#182644'};
// Side-parted brown hair, clean-shaven, broad jaw: Astra's head, kept as drawn
const HEAD=['...KKKKKKK...','..KHHHjjHHK..','.KHHjjhHHHHK.','.KHhHHHHHHHK.','.KHssssssSHK.','.KHsLsssSsSK.','.KHsHKsHKsSK.','.KSsWKsWKsSK.','.KDsLssLsSDK.','..KsssDssSK..','..KsDDDDsSK..','...KssssSK...','....KSSSK....'];
// Drawn letters, so the card is sharp at any size
const F={R:'1110100110011110101010011001',O:'0110100110011001100110010110',U:'1001100110011001100110010110',N:'1001110111011011100110011001',D:'1110100110011001100110011110',T:'1110010001000100010001000100',Y:'1010101010100100010001000100',
 1:'0010011000100010001000100111',2:'0110100100010010010010001111',3:'1110000100010110000100011110',4:'0010011010101010111100100010',5:'1111100010001110000100011110'};
const W=64,HT=74,MID=32;                       // sprite box; feet on the last row
const SKIN=['D','S','s','L'],SUIT=['B','b','b','l'],GOLD=['g','g','G','y'];
const cells=new Map();
// step: 0 standing, 1 and 3 one knee up, 2 passing. glint moves the sequins
function sprite(round,step,glint=0){
  const key=[round,step,glint].join();if(cells.has(key))return cells.get(key);
  const g=Array.from({length:HT},()=>Array(W).fill(null));
  const put=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<W&&y>=0&&y<HT)g[y][x]=c},box=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,c)};
  // The fighters' own brush: a chain of round stamps, whole outline first, then the shaded inside. One chain is one limb,
  // so a joint can never come apart.
  const limb=(pts,pal)=>{for(const rim of [1,0])for(let k=1;k<pts.length;k++){const [x0,y0,r0]=pts[k-1],[x1,y1,r1]=pts[k],n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)*2));
    for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n),r=r0+(r1-r0)*i/n+rim;
      for(let v=-Math.floor(r);v<=r;v++){const u=Math.floor(Math.sqrt(r*r-v*v));for(let h=-u;h<=u;h++){const f=(h*.8+v*.35)/r;put(x+h,y+v,rim?'K':pal[f>.55?0:f>.1?1:f>-.5?2:3])}}}}};
  const lift=[0,4,0,-4][step],bob=step%2?0:0;
  // Legs: flared trousers over gold boots
  for(const [sd,up] of [[-1,Math.max(0,lift)],[1,Math.max(0,-lift)]]){
    const x=MID+sd*5,f=71-up;
    limb([[x+sd,f-3,2.2],[x+sd,f,2.2],[x+sd*3,f,2]],GOLD);
    limb([[MID+sd*4,56,4.2],[x,63-up*.6,3.4],[x+sd,f-4,3.8]],SUIT);
  }
  // Body: broad shoulders, one shape from collar to belt
  for(let y=37;y<=57;y++){const w=y<39?7+(y-37)*1.5:y<46?11:y<52?11-(y-46)*.5:8.5;const a=Math.round(w);for(let x=-a-1;x<=a+1;x++)put(MID+x,y,Math.abs(x)>a?'K':x<-a+3?'l':x>a-3?'B':'b')}
  // Gold lapels, belt and buckle
  for(let k=0;k<9;k++){box(MID-5+Math.floor(k*.5),38+k,2,1,'G');box(MID+4-Math.floor(k*.5),38+k,2,1,'g')}
  for(let k=0;k<7;k++)box(MID-3+Math.ceil(k*.45),38+k,7-2*Math.ceil(k*.45),1,'W');
  box(MID-9,54,19,3,'G');box(MID-9,56,19,1,'g');box(MID-2,53,5,5,'K');box(MID-1,54,3,3,'y');
  // Sequins
  for(let y=40;y<71;y++)for(let x=0;x<W;x++)if('bBl'.includes(g[y][x]||'?')&&(x*7+y*5+glint*4)%19===0)g[y][x]=(x+y+glint)%2?'l':'W';
  // Neck, then the arms from inside the shoulder straight up to the card
  limb([[MID,37,2.4],[MID,34,2.4]],SKIN);box(MID-3,37,7,1,'W');
  for(const sd of [-1,1]){
    limb([[MID+sd*16,27,2.1],[MID+sd*16,19,2.1]],SKIN);
    limb([[MID+sd*8,41,3.6],[MID+sd*14,35,3.3],[MID+sd*16,26,3]],SUIT);
    limb([[MID+sd*16,25,2.6],[MID+sd*16,24,2.6]],GOLD);
  }
  HEAD.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=='.')put(MID-6+i,23+j,c)}));
  // The card, with his fingers over its lower edge
  box(MID-22,0,45,21,'K');box(MID-21,1,43,19,'G');box(MID-21,19,43,1,'g');box(MID-19,3,39,14,'N');
  for(const sd of [-1,1])for(let k=0;k<4;k++){const x=MID+sd*16-2+k;box(x,17,1,4,k===3?'S':k?'s':'L');put(x,16,'K')}
  cells.set(key,g);return g;
}
function word(ctx,text,x,y,size,color){
  ctx.fillStyle=color;let at=x;
  for(const ch of text){const f=F[ch];if(f)for(let i=0;i<28;i++)if(f[i]==='1')ctx.fillRect(at+i%4*size,y+Math.floor(i/4)*size,size,size);at+=(ch===' '?3:5)*size}
}
const wide=(t,z)=>([...t].reduce((n,c)=>n+(c===' '?3:5),0)-1)*z;
// One picture. w is the fight canvas width in art pixels, x his centre, t 0..1. Runs at two real pixels per art pixel.
function paint(ctx,w,bg,round,x,step,glint=0){
  ctx.setTransform(2,0,0,2,0,0);ctx.imageSmoothingEnabled=false;
  ctx.fillStyle='#0b1020';ctx.fillRect(0,0,w,82);
  if(bg){ctx.drawImage(bg,Math.floor(w/2)-90,-2);ctx.drawImage(bg,0,14,180,2,0,0,w,12)}
  ctx.setTransform(1,0,0,1,0,0);
  const name='TY TY';ctx.fillStyle='#101a31e6';ctx.fillRect(8,140,wide(name,2)+16,20);ctx.fillStyle='#f0d170';ctx.fillRect(8,140,4,20);word(ctx,name,18,143,2,'#ffffff');
  ctx.setTransform(2,0,0,2,0,0);
  const top=79-HT,left=Math.round(x)-MID;
  ctx.fillStyle='#33394b55';ctx.beginPath();ctx.ellipse(Math.round(x),78,14,2,0,0,7);ctx.fill();
  sprite(round,step,glint).forEach((r,j)=>r.forEach((c,i)=>{if(c){ctx.fillStyle=C[c];ctx.fillRect(left+i,top+j,1,1)}}));
  ctx.setTransform(1,0,0,1,0,0);
  const cx=2*Math.round(x),cy=2*top;
  word(ctx,'ROUND',cx-35,cy+13,2,'#f0d170');word(ctx,String(round),cx+36-wide(String(round),3),cy+9,3,'#ffffff');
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
      fit();const w=cv.width/2,half=w/2,off=half+26;
      const x=reduced?half:t<.3?half-off*(1-t/.3):t>.7?half+off*(t-.7)/.3:half,walking=!reduced&&(t<.3||t>.7);
      paint(ctx,w,M.sprite?.img?.cage,round,x,walking?Math.floor((now-begin)/110)%4:0,reduced?0:Math.floor((now-begin)/180)%3);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    setTimeout(done,time+1500);                      // a hidden tab stops frames: never hold up the bell
  });
};
M.roundCardArt={sprite,paint};
}
