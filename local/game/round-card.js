// Pre-bell presentation. Dedicated canvas keeps decorative animation out of fight state.
{
const M=globalThis.MMA;
const colors={K:'#101222',H:'#33252a',h:'#594039',j:'#82604d',S:'#d58b75',s:'#f4b39a',L:'#ffe0bc',D:'#a45b53',B:'#213a77',b:'#417fd0',W:'#eff7ff'};
function drawTy(ctx,x,y,frame,round){
  function px(a,b,w,h,c){ctx.fillStyle=colors[c]||c;ctx.fillRect(x+a,y+b,w,h)}
  function art(a,b,rows){rows.forEach((row,j)=>[...row].forEach((q,i)=>{if(q!=='.')px(a+i,b+j,1,1,q)}))}
  // Side-parted brown hair, clean-shaven face and broad jaw, based on Ty Ty's reference.
  art(0,0,[
    '...KKKKKKK...','..KHHHjjHHK..','.KHHjjhHHHHK.','.KHhHHHHHHHK.',
    '.KHssssssSHK.','.KHsLsssSsSK.','.KHsHKsHKsSK.','.KSsWKsWKsSK.',
    '.KDsLssLsSDK.','..KsssDssSK..','..KsDDDDsSK..','...KssssSK...',
    '....KSSSK....','.....KKK.....'
  ]);
  // Raised forearms connect the sign to the hands rather than floating.
  art(-6,-1,['.KsK..............KsK.','.KsK..............KsK.','.KsK..............KsK.','.KsK..............KsK.','..KsK............KsK..','..KsK............KsK..','..KsK............KsK..','..KsK............KsK..','..KsK............KsK..','...KsK..........KsK...','...KsK..........KsK...','...KsK..........KsK...']);
  // Two raised arms supporting the round placard; a cobalt two-piece uniform.
  art(-5,12,[
    'KK................KK','KsK..............KsK','KsK..............KsK',
    '.KsK....KKKK....KsK.','.KsK..KKssssKK..KsK.','..KssKssssssssKssK..',
    '...KssssssssssssK...','....KKsBssBsKK....','.....KBbbbbBK.....',
    '.....KBbbbbBK.....','......KssssK......','......KsLsSK......',
    '......KsLsSK......','.....KBbbbbBK.....','.....KbbbbbbK.....',
    '......KBBBBK......','......KK..KK......'
  ]);
  const walk=[-2,0,2,0][frame%4], leg=(a,dx)=>{
    for(let j=0;j<12;j++){const off=Math.round(dx*j/11);px(a+off,27+j,5,1,'K');px(a+off+1,27+j,3,1,j>7?'S':'s')}
    px(a+dx-1,39,7,3,'K');px(a+dx,39,5,1,'W')
  };
  leg(1,walk);leg(8,-walk);
  // Number board sits across the hands and remains readable even at low resolution.
  px(-9,-15,31,15,'K');px(-8,-14,29,13,'#f0d170');px(-6,-12,25,9,'#182644');
  ctx.fillStyle='#fff4c7';ctx.font='bold 8px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText('R '+round,x+6,y-7);
}
M.roundCard=function(round){
  const host=document.getElementById('stage'),fight=document.getElementById('cv');
  if(!host)return Promise.resolve();
  const cv=document.createElement('canvas');cv.id='roundcard';cv.width=180;cv.height=84;cv.setAttribute('aria-hidden','true');host.appendChild(cv);
  const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
  // Match the cage canvas, not the entire stage (which also holds the score bug).
  function fit(){if(!fight?.getBoundingClientRect||!cv.style)return;const a=host.getBoundingClientRect(),b=fight.getBoundingClientRect();
    Object.assign(cv.style,{left:(b.left-a.left)+'px',top:(b.top-a.top)+'px',width:b.width+'px',height:b.height+'px'});}
  fit();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,duration=reduced?650:2350;
  return new Promise(resolve=>{
    const begin=performance.now();
    function frame(now){
      const t=Math.min(1,(now-begin)/duration),walk=reduced?0:Math.floor(t*14);
      fit();ctx.clearRect(0,0,180,84);
      ctx.fillStyle='rgba(12,16,30,.28)';ctx.fillRect(0,0,180,84);
      const x=reduced?83:Math.round(t<.32?-28+(111*t/.32):t>.68?83+125*(t-.68)/.32:83);
      const y=34+(reduced?0:walk%2);
      ctx.fillStyle='#15192d99';ctx.fillRect(x-3,77,21,3);
      drawTy(ctx,x,y,walk,round);
      ctx.fillStyle='#101a31';ctx.fillRect(58,4,64,11);ctx.fillStyle='#f8d66e';ctx.font='bold 8px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('TY TY',90,9);
      if(t<1)requestAnimationFrame(frame);else{cv.remove();resolve()}
    }
    requestAnimationFrame(frame);
  });
};
}
