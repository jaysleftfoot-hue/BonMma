// ROUND CARD: a short cut to the empty cage before each bell. Ty Ty walks the number across, then the fighters are back.
// It paints its own full picture on a canvas laid exactly over the fight, so nothing overlaps the fighters or the captions.
{
const M=globalThis.MMA;
const C={K:'#101222',H:'#33252a',h:'#594039',j:'#82604d',S:'#d58b75',s:'#f4b39a',L:'#ffe0bc',D:'#a45b53',W:'#f2f6ff',w:'#b9c6dd',
 B:'#1c3a80',b:'#2f6fce',l:'#6fb0ff',T:'#27304a',t:'#3d4a6e',G:'#f0c040',g:'#a86a1c',y:'#fff2a8',N:'#182644',R:'#d8283c',r:'#8e1630',P:'#ff7a7a'};
// Side-parted brown hair, clean-shaven, broad jaw: Astra's head, kept as drawn
const HEAD=['...KKKKKKK...','..KHHHjjHHK..','.KHHjjhHHHHK.','.KHhHHHHHHHK.','.KHssssssSHK.','.KHsLsssSsSK.','.KHsHKsHKsSK.','.KSsWKsWKsSK.','.KDsLssLsSDK.','..KsssDssSK..','..KsDDDDsSK..','...KssssSK...','....KSSSK....'];
// Drawn letters, so the card is sharp at any size
const F={R:'1110100110011110101010011001',O:'0110100110011001100110010110',U:'1001100110011001100110010110',N:'1001110111011011100110011001',D:'1110100110011001100110011110',T:'1110010001000100010001000100',Y:'1010101010100100010001000100',
 1:'0010011000100010001000100111',2:'0110100100010010010010001111',3:'1110000100010110000100011110',4:'0010011010101010111100100010',5:'1111100010001110000100011110'};
const W=64,HT=74,MID=32;                       // sprite box; feet on the last row
const SKIN=['D','S','s','L'],SUIT=['B','b','b','l'],GOLD=['g','g','G','y'],RED=['r','R','R','P'];
// Freedom outfit: our own stars and stripes showman suit. No real logos or badges on it.
const cells=new Map();
// step: 0 standing, 1 and 3 one knee up, 2 passing. glint moves the sequins
function sprite(round,step,glint=0,bikini=false){
  const key=[round,step,glint,bikini].join();if(cells.has(key))return cells.get(key);
  const g=Array.from({length:HT},()=>Array(W).fill(null));
  const put=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<W&&y>=0&&y<HT)g[y][x]=c},box=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,c)};
  // The fighters' own brush: a chain of round stamps, whole outline first, then the shaded inside. One chain is one limb,
  // so a joint can never come apart.
  const limb=(pts,pal)=>{for(const rim of [1,0])for(let k=1;k<pts.length;k++){const [x0,y0,r0]=pts[k-1],[x1,y1,r1]=pts[k],n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)*2));
    for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n),r=r0+(r1-r0)*i/n+rim;
      for(let v=-Math.floor(r);v<=r;v++){const u=Math.floor(Math.sqrt(r*r-v*v));for(let h=-u;h<=u;h++){const f=(h*.8+v*.35)/r;put(x+h,y+v,rim?'K':pal[f>.55?0:f>.1?1:f>-.5?2:3])}}}}};
  const lift=[0,4,0,-4][step],bob=step%2?0:0;
  // Legs: striped flared trousers over red boots
  for(const [sd,up] of [[-1,Math.max(0,lift)],[1,Math.max(0,-lift)]]){
    const x=MID+sd*5,f=71-up;
    limb([[x+sd,f-3,2.2],[x+sd,f,2.2],[x+sd*3,f,2]],RED);
    if(bikini){limb([[MID+sd*4,56,4],[x,63-up*.6,2.8],[x+sd,f-2,2]],SKIN);continue}
    limb([[MID+sd*4,56,4.2],[x,63-up*.6,3.4],[x+sd,f-4,3.8]],SUIT);
    // Stripes run down the leg and follow the knee
    for(let y=52;y<=71-up;y++){const mid=y<63?MID+sd*4+sd*(y-56)/7:x+sd*(y-63)/5;for(let q=Math.round(mid)-5;q<=mid+5;q++)if((q-MID)*sd>=0&&'bBl'.includes(g[y]?.[q]||'?')){const dark=g[y][q]==='B',white=Math.floor((q-Math.round(mid)+20)/2)%2;g[y][q]=white?(dark?'w':'W'):(dark?'r':'R')}}
  }
  // Body: broad shoulders, one shape from collar to belt
  for(let y=37;y<=57;y++){const w=y<39?7+(y-37)*1.5:y<46?11:y<52?11-(y-46)*.5:8.5;const a=Math.round(w);for(let x=-a-1;x<=a+1;x++)put(MID+x,y,Math.abs(x)>a?'K':bikini?(x<-a+3?'L':x>a-3?'S':'s'):x<-a+3?'l':x>a-3?'B':'b')}
  if(bikini){
    // Coral two-piece with white piping and a gold clasp
    for(const sd of [-1,1]){
      for(let j=0;j<8;j++){
        const width=Math.min(4,1+j);
        box(MID+sd*5-width,40+j,width*2+1,1,j===7?'W':j>5?'r':'R');
        put(MID+sd*5-width,40+j,'P');
      }
      for(let j=0;j<5;j++)box(MID+sd*(7-Math.floor(j/2)),37+j,2,1,'R');
    }
    box(MID-1,45,3,2,'G');box(MID-9,47,19,1,'W');
    for(let j=0;j<7;j++){const a=9-j;box(MID-a,53+j,2*a+1,1,j===0?'W':j>4?'r':'R')}
    put(MID,51,'D');
  }else{
  // Gold lapels, belt and buckle
  for(let k=0;k<9;k++){box(MID-5+Math.floor(k*.5),38+k,2,1,'G');box(MID+4-Math.floor(k*.5),38+k,2,1,'g')}
  for(let k=0;k<7;k++)box(MID-3+Math.ceil(k*.45),38+k,7-2*Math.ceil(k*.45),1,'W');
  box(MID-9,54,19,3,'G');box(MID-9,56,19,1,'g');box(MID-2,53,5,5,'K');box(MID-1,54,3,3,'y');
  // A red and white sash from his right shoulder to the belt
  for(let y=39;y<54;y++){const x=MID-8+Math.round((y-39)*1.05);for(let k=0;k<5;k++)if(g[y][x+k]&&g[y][x+k]!=='K')g[y][x+k]=k===0||k===4?'W':k===3?'r':'R'}
  }
  // Neck, then the arms from inside the shoulder straight up to the card
  limb([[MID,37,2.4],[MID,34,2.4]],SKIN);box(MID-3,37,7,1,'W');
  for(const sd of [-1,1]){
    limb([[MID+sd*16,27,2.1],[MID+sd*16,19,2.1]],SKIN);
    limb([[MID+sd*8,41,3.6],[MID+sd*14,35,3.3],[MID+sd*16,26,3]],bikini?SKIN:SUIT);
    limb([[MID+sd*16,25,2.6],[MID+sd*16,24,2.6]],GOLD);
  }
  // White stars on the blue, taking turns to twinkle, and sparkles on the boots
  const star=(x,y,k)=>{if('bBl'.includes(g[y][x]||'?')){const hot=k%3===glint%3;g[y][x]=hot?'y':'W';for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])if('bBl'.includes(g[y+v][x+u]||'?'))g[y+v][x+u]=hot?'W':'w'}};
  [[MID+7,41],[MID+3,45],[MID+8,48],[MID-7,46],[MID-4,51],[MID-15,34],[MID+15,34],[MID-16,28],[MID+16,28],[MID-11,38],[MID+11,38]].forEach(([x,y],k)=>star(x,y,k));
  for(let y=62;y<HT;y++)for(let x=0;x<W;x++)if(g[y][x]==='R'&&y>66&&(x*5+y*3+glint*4)%11===0&&g[y+1]?.[x]!=='W')g[y][x]='P';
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
function paint(ctx,w,bg,round,x,step,glint=0,bikini=false){
  ctx.setTransform(2,0,0,2,0,0);ctx.imageSmoothingEnabled=false;
  ctx.fillStyle='#0b1020';ctx.fillRect(0,0,w,82);
  if(bg){ctx.drawImage(bg,Math.floor(w/2)-90,-2);ctx.drawImage(bg,0,14,180,2,0,0,w,12)}
  ctx.setTransform(1,0,0,1,0,0);
  const name='TY TY';ctx.fillStyle='#101a31e6';ctx.fillRect(8,140,wide(name,2)+16,20);ctx.fillStyle='#f0d170';ctx.fillRect(8,140,4,20);word(ctx,name,18,143,2,'#ffffff');
  ctx.setTransform(2,0,0,2,0,0);
  const top=79-HT,left=Math.round(x)-MID;
  ctx.fillStyle='#33394b55';ctx.beginPath();ctx.ellipse(Math.round(x),78,14,2,0,0,7);ctx.fill();
  sprite(round,step,glint,bikini).forEach((r,j)=>r.forEach((c,i)=>{if(c){ctx.fillStyle=C[c];ctx.fillRect(left+i,top+j,1,1)}}));
  ctx.setTransform(1,0,0,1,0,0);
  const cx=2*Math.round(x),cy=2*top;
  word(ctx,'ROUND',cx-35,cy+13,2,'#f0d170');word(ctx,String(round),cx+36-wide(String(round),3),cy+9,3,'#ffffff');
  if(bg)ctx.drawImage(bg,0,4,180,10,0,0,w*2,14);
}
M.roundCard=function(round){
  const host=document.getElementById('stage'),fight=document.getElementById('cv');
  if(!host||!fight?.getBoundingClientRect)return Promise.resolve();
  const cv=document.createElement('canvas'),ctx=cv.getContext('2d');cv.id='roundcard';cv.setAttribute('aria-hidden','true');
  const bikini=Math.random()<.5;
  cv.dataset.outfit=bikini?"bikini":"freedom";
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
      paint(ctx,w,M.sprite?.img?.cage,round,x,walking?Math.floor((now-begin)/110)%4:0,reduced?0:Math.floor((now-begin)/180)%3,bikini);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    setTimeout(done,time+1500);                      // a hidden tab stops frames: never hold up the bell
  });
};
M.roundCardArt={sprite,paint};
}
