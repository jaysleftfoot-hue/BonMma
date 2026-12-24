// Wardrobe belongs to the fighter ID. Motion and corner colours stay independent.
MMA.looks=(()=>{
const bank=POSE_BANK
const cast={}
function add(id,home,bio,colors,cut,beard='',detail=''){
 const [d,s,m,t,h,a,b,r,g,l]=colors.split(' ').map(hex=>'#'+hex)
 cast[id]={home,bio,cut,beard,detail,d,s,m,t,h,a,b,r,g,l,k:'#110e20',w:'#fff4dc'}
}
add('vance','Detroit, USA','His jab has its own agent. His right hand is still taking meetings.',
 '542537 904337 c46b45 e49660 ffca89 36202c 794038 531430 bf1936 ffd995','bun','chin','band')
add('brusk','Riga, Latvia','Used to move pianos. Still charges extra for taking you upstairs.',
 '803d3c bd6b4b df9462 f0bf95 ffdeb1 98471d f1ae43 202e46 436489 eefaff','crop','full')
add('renn','Osaka, Japan','Runs a midnight open mat above a karaoke bar. Taps have to be visual.',
 '713339 aa543d d88456 e9af83 ffd5ac 1c1a2c 48445d 174b56 128e91 99fff0','fringe','','wrap')
add('dunmo','Accra, Ghana','Paid for his first gym with kickboxing purses. The heavy bags are still under warranty. Somehow.',
 '301527 52262c 773d2d 955237 d88a54 211529 623442 174130 25834f ffcb38','locs','chin','ink')
add('quill','Cork, Ireland','Once knocked out a man during a pub quiz. The answer was still Lisbon.',
 '782937 b45039 e08255 f7ad78 ffdbac 962c20 ff6928 431a42 852767 ff9f43','hawk','full','band')
add('callo','Bristol, England','Keeps a spreadsheet of every mistake he’s made. You’re looking at version 604.',
 '481d2e 743432 994f35 b97046 f3ad69 2a1924 724038 361d4a 632182 6de4ff','fade','trim','ink')
add('p-soto','San Juan, Puerto Rico','His corner counts the beat between punches. The judges keep clapping on one and three.',
 '572232 903a30 bd6039 dd8e57 ffc383 9c5427 ffe999 6a1936 e33d54 7cffff','bleach','','wrap')
add('p-mann','Liverpool, England','Docks foreman. Says he’s never missed a shift. His cousin has been clocking him in since March.',
 '773337 b76049 e99670 f5bb92 ffe1bb 43212b 874535 613411 d37a17 fff183','bald','stache','ink')
add('p-hale','Khasavyurt, Dagestan','Chains takedowns until the whistle. Once spent nine minutes wrestling a coach who’d swallowed his.',
 '592635 914236 bc704b e4a16c ffd094 241721 553033 0d353a 156256 85f2b1','curls','long')
add('p-kove','Makhachkala, Dagestan','Perfected his clinch in freestyle practice. His brothers say he learned it fighting for the front seat.',
 '642938 a14e39 cf8154 e9ac72 ffdaaa 45272b 85503f 451725 9e2032 ffe6ab','buzz','trim','wrap')
add('p-york','Possum Bend, TN, USA','His racist rant cost him every sponsor except the scrapyard. Then his mom saw the clip.',
 '8c343a c55541 e5865e f6ad7c ffdaab 9a4a23 ffc04a 1e2d4a 3c63a0 ff6657','mullet','bars','band')
add('p-ferr','Manaus, Brazil','Teaches spider guard for free. Escapes are in the paid course.',
 '341629 5b2828 88412b b26137 ea9854 201727 553139 815218 ecb527 147452','fro','','wrap')
add('p-aldo','Recife, Brazil','Files every submission by date, joint and side. Still waiting on a left elbow to finish the set.',
 '672735 9d4431 c86b40 e99859 ffc57f 30202a 694039 142760 2251c7 fff8cd','rows','chin','ink')
add('p-stra','Malmö, Sweden','Posted a scramble tutorial at double speed. Had to slow it down to prove it was real.',
 '813849 ba6153 e38b71 f6b996 ffe5c1 812568 ff76cb 37216b 733eb1 f2ff6b','spikes','','band')
cast.dom={home:'Dom’s Dinner Service',bio:'The only heavyweight with a rematch clause in his all-you-can-eat contract.'}

const plus=([x,y],u,v)=>[x+u,y+v]
const mix=([x,y],[u,v],t)=>[Math.round(x+(u-x)*t),Math.round(y+(v-y)*t)]
function stamp(ctx,C,[x,y],pattern){
 pattern.split(' ').forEach((row,j)=>[...row].forEach((c,i)=>{
  if(c!=='.'){ctx.fillStyle=C[c];ctx.fillRect(x+i,y+j,1,1)}
 }))
}
// Local head coordinates. Rotate the whole assembly including hair and jaw.
function head(ctx,C,[x,y],mode,reverse=false){
 ctx.save();ctx.translate(x,y)
 if(['bottom','flat','out'].includes(mode)){
  if(reverse)ctx.scale(-1,1)
  ctx.rotate(-Math.PI/2)
 }else if(mode==='seated')ctx.scale(-1,1)
 const put=(u,v,rows)=>stamp(ctx,C,[u,v],rows)
 put(-5,-6,'..kkkkkk... .kmmttthk.. ksmmtthhhk. ksmttttttk. kdsmttthhk. ksmstmtkkk. kdtsmtkwkk. .kssmmtthtk .kdsmmtmkk. ..kdsmmttk. ...kkmtttk. .....kkkk..')
 const cuts={
  bun:[-5,-6,'..kkkkkk. .kbbbaabk kaaaaaaaak kabaaabbak kaaam.... kaa......',-10,-4,'..kkk.. .kbbak. kbaaalk kaaaarl .kaaak. ..kkk..'],
  crop:[-5,-7,'.kkk.kkkk kbbbkbabbk kbaaaaaaak kaabbbbaak kaa......'],
  fringe:[-6,-7,'...kk..kk... .kkbbkkabkk. kabbaaaababk kaaaaaaaaaak .kaaaak.akak .kaaa.k..ka. ..ka.....k..'],
  locs:[-8,-8,'...kk.kk.kk.. ..kbakbakbak. .kaabakabaakk .kakaaaaaaaak kakakaaakakak kakakak..k.k. kakakak...... klkak........ kaklk........ .kak......... ..k..........'],
  hawk:[-3,-10,'..kk.kk. .kbakbbk kbbabbbk kabaaabk kaaaaaak .kaaaak.'],
  fade:[-5,-7,'..kkkkkk. .kbbbbbbk kaaaaaaaak kaaaaaaaak kbbbb.... kss......'],
  bleach:[-6,-8,'..kk.kk.kk. .kbbkbbkbbk kbbbbbbbbbk .kabbabbabk .kaaaaaaaa. .ksss......'],
  bald:[-4,-5,'...thhh. ..thh..'],
  curls:[-6,-8,'...kk.kk... .kkbakbakk. kbaabaaaabk kaabaaabaak .kaaaaaaaak .kaaaak..k. .kaa.......'],
  buzz:[-5,-6,'..kkkkkk. .kbbababk kababababk kbbb..... kss......'],
  mullet:[-6,-7,'..kkkkkkk. .kbbbbbbbk .kaaaabbbak .kaaabaaaa. .kaaa..... .kaa...... kba....... kaa....... kbak...... kaabk..... kbbak..... .kkk......'],
  fro:[-8,-10,'....kk.kkkk... ..kkbbkabbakk. .kbaababaaabkk kbaaabaaaaaaak kaaabaaaaaaaak .kaaaaaaaaakk. kaaaaaaakk.... .kaaaaa....... .kkaaa........ ...kk.........'],
  rows:[-6,-7,'...kk.kk.kk ..kbakbakak .kbakbakbak kabakakakak .kaa.k.k... kaak....... kak........ .k.........'],
  spikes:[-6,-10,'....k...k.. .k.kbk.kbk. .kbkbbkbak. kbbbbabbabk .kaaabaaaaak .kaaaaaaakk. .ksss.......']
 }
 const [u,v,h,...extra]=cuts[C.cut];put(u,v,h);if(extra.length)put(...extra)
 const jaw={
  chin:'......aak .....kaak ......kk.',
  full:'a...aaaak aaaaaabbk kaabaaabk .kaaaaak. ..kkkkk..',
  long:'a.......k aa....aak kaaaaaaak .kaabaak. .kaaaaak. ..kaaak.. ...kkk...',
  trim:'b.......k abaaa...k .kaaaaaak ..kkkkkk.',
  stache:'...aaaaak ..kaabbak',
  bars:'..aaaaaak ..abbbbak ..ak...ak ..ak...ak ..k.....k'
 }
 if(jaw[C.beard])put(-3,2,jaw[C.beard])
 if(mode==='out')put(1,0,'kkk')
 ctx.restore()
}
// Shoulder / torso fullness and hip emblem. No change to reach or root.
const build={
 bun:[0,'ll... .ll.. ..ll. ...ll'],crop:[.25,'lllll ..... lllll'],
 fringe:[-.35,'..l.. .lll. ..l..'],locs:[.22,'l.l.. .l.l. ..l.l ...l.'],
 hawk:[.36,'...ll ..ll. .lll. ..l.. .l...'],fade:[0,'ll.ll l...l ..l.. l...l ll.ll'],
 bleach:[-.32,'l...l .l.l. ..l..'],bald:[.65,'llll. l..l. l..l. llll.'],
 curls:[.45,'..l.. .l.l. l...l .l.l. ..l..'],buzz:[.7,'ll.ll ll.ll ll.ll ll.ll'],
 mullet:[.48,'..w.. wwwww .www. w...w'],fro:[-.22,'..l.. .lll. llwll .lll. ..l..'],
 rows:[.14,'l.l.l l.l.l l.l.l l.l.l'],spikes:[-.45,'ll... .ll.. ..ll. ...ll']
}
const faces=new Map(),cache=new Map()
// A career fighter keeps his own ID and wears somebody's look
const worn={},who=id=>worn[id]||id
function wear(id,look){if(look)worn[id]=look;else delete worn[id]}
function canvas(w,h){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv
}
function portrait(id){
 id=who(id)
 if(!faces.has(id)){
  if(id==='dom')return 'DOM_ICON'
  if(!cast[id]||typeof CanvasRenderingContext2D==='undefined')return ''
  const cv=canvas(20,20)
  head(cv.getContext('2d'),cast[id],[11,11],'stand')
  faces.set(id,cv.toDataURL())
 }
 return faces.get(id)
}
// Tapered pixel brushes. Draw the silhouette first, then the shaded centres.
function render(C,[p,mode,part],blue,heavy){
 const cv=canvas(72,64),ctx=cv.getContext('2d')
 const pt=([x,y])=>[36+Math.round(x),58+Math.round(y)]
 const H=pt(p.h),P=pt(p.p),N=pt(p.n),flat=['bottom','flat','out'].includes(mode)
 const S=plus(N,0,flat?0:2),near='smth',far='dsmt'
 const [bulk,emblem]=build[C.frame||C.cut] // made fighters roll their frame apart from their hair
 const gloves=blue?{r:'#163486',g:'#2375ef',l:'#68dfff'}:{r:'#8c1231',g:'#ee203b',l:'#ff7361'}
 const mark=(at,rows)=>stamp(ctx,C,at,rows)
 function tube(A,B,r,s,pal=near){
  const n=Math.max(1,Math.abs(A[0]-B[0]),Math.abs(A[1]-B[1]))
  for(const rim of [1,0])for(let i=0;i<=n;i++){
   const [x,y]=mix(A,B,i/n),w=r+(s-r)*i/n+rim
   for(let v=-Math.floor(w);v<=w;v++){
    const u=Math.floor(Math.sqrt(w*w-v*v))
    if(rim){ctx.fillStyle=C.k;ctx.fillRect(x-u,y+v,2*u+1,1);continue}
    for(let j=-u;j<=u;j++){
     const f=(v-.43*j)/w
     ctx.fillStyle=C[pal[f>.64?0:f>.18?1:f>-.57?2:3]];ctx.fillRect(x+j,y+v,1,1)
    }
   }
  }
 }
 function arm(back){
  const [E,F]=p[back?'b':'a'].map(pt),A=plus(S,flat?(back?0:3):(back?2:-3),0)
  const pal=back?far:near
  tube(A,E,(heavy?3.75:3.15)+bulk*.65,2.15,pal);tube(E,F,2.4,1.7,pal)
  if(!back){
   if(C.detail==='ink')mark(plus(A,-2,-2),'.dd.d d..d. d.ddd .d.d. ..d..')
   if(C.detail==='band')mark(plus(mix(A,E,.52),-2,-1),'krrrk lgggl')
  }
  mark(plus(mix(E,F,.69),-2,-1),'kwwwk kdddk')
  stamp(ctx,{...C,...gloves},plus(F,-3,-3),'.kkkkk. kllglgk klggggk krgggrk krrkrkk .kkkkk.')
 }
 function leg(back){
  const [K,F]=p[back?'d':'c'].map(pt),B=F[1]>=56?plus(F,0,-2):F
  const pal=back?far:near
  tube(P,K,(heavy?4.1:3.5)+bulk*.6,2.4,pal);tube(K,B,2.5,1.55,pal)
  if(F[1]>=56)mark(plus(B,K[1]>=53&&F[0]<K[0]?-5:-2,-1),K[1]>=53&&F[0]<K[0]?'....ktk. ..kkmtk. kttmssk. kkkkkkk.':'kttk.... ksmtkkk. ksmttttk kkkkkkkk')
  else{
   const dx=B[0]-K[0],dy=B[1]-K[1]
   const tip=dy<0&&dx>3?[3,dy<-3?-2:0]:dx<0&&-dx>Math.abs(dy)?[-3,1]:flat?[1,-3]:[3,1]
   tube(B,plus(B,...tip),1.55,1,pal)
  }
  if(C.detail==='wrap')mark(plus(mix(K,B,.77),-2,-1),'kwwwk klllk')
  const hem=mix(P,K,.68)
  tube(P,hem,4,3.5,back?'rrgg':'rggg')
  if(!back)mark(plus(hem,-2,-2),emblem)
 }
 if(part){
  if(part.includes('leg'))leg(false)
  if(part.includes('arm'))arm(false)
  return cv
 }
 arm(true);leg(true)
 tube(S,P,(heavy?6.85:5.85)+bulk,(heavy?5:4.1)+bulk);tube(N,H,heavy?3.7:2.6,2.5)
 if(!flat)mark(plus(S,-3,-1),'ttthhttth tmttttttt smmmmsmmm ssmtmstmt .smtmstt. .ssmmsmm.')
 leg(false)
 if(!flat)stamp(ctx,{...C,...gloves},plus(P,-5,-3),'kkkkkkkkkkk krrgggglllk kkkkwwwkkkk .rrggrgggr.')
 head(ctx,C,H,mode,H[0]>N[0]);arm(false)
 return cv
}
// A made fighter brings his own look (local/game/maker.js). Learn it the first time he shows up
function meet(f){if(f?.look&&!cast[f.id])cast[f.id]={home:f.home,bio:f.bio,...f.look,k:'#110e20',w:'#fff4dc'};return f}
function available(f){meet(f);const id=who(f.id);return id!=='dom'&&!!cast[id]&&typeof CanvasRenderingContext2D!=='undefined'}
function sprite(f,corner,key,frame,role,layer){
 if(!available(f))return
 const heavy=MMA.rigs.heavy(f),move=bank.moves[key]
 const pose=move?.frames?move.frames[frame]?.[layer==='overlay'?4:role==='lead'?0:2]:
  move?.[heavy?'heavy':'standard'][frame]?.[role==='lead'?0:1]
 const still=key.startsWith('still/')?key.slice(6):null
 const row=still?[MMA.sprite.poses[still]||MMA.sprite.poses.stand,still,null]:bank.poses[pose]
 if(!row)return
 const id=[who(f.id),corner,heavy,still||pose].join('/')
 if(!cache.has(id)){
  if(cache.size>=240)cache.delete(cache.keys().next().value)
  cache.set(id,render(cast[who(f.id)],row,corner,heavy))
 }
 return cache.get(id)
}
return {cast,portrait,sprite,available,wear,meet}
})()
