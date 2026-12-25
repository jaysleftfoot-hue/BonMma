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
add('crab','Kentucky, USA','Owns Crabs MMA Tutoring. Hits like a truck, blocks like a shell. Just don’t ask him to pass a guard.',
 '7f4140 b56c5c dd9d83 f4c2a4 ffe3cb 2a1b17 4e362c 14224d 2a4794 ff8a3c','cap','','rash')
// Black cap, no logo but his own little crab. Navy long sleeves from collar to wrist
Object.assign(cast.crab,{u:'#1a1c2a',v:'#3a3e55',c:'#ff7a30','1':'#0a1230','2':'#142049','3':'#1f3169','4':'#35509a'})
add('manager','Marshfield, MA, USA','Runs a restaurant. Handles every complaint himself, usually by the neck. Nobody has asked for a second refund.',
 '7a3b40 b4605d d98c7c f0b99c ffdcc0 1b151d 453540 173f38 24705f ffd257','full','','apron')
// HOUSE STYLE, from Alex: new fighters are drawn like Dom. A 16-pixel head in three-quarter view with both eyes, brows, nose and mouth,
// bare chest, broad shoulders and one thing nobody else wears. face: rows for the head, drawn 8 left and 9 up of the neck joint
Object.assign(cast.manager,{e:'#4f7fa3',v:'#a8534f','1':'#8f9bb8','2':'#c3cde0','3':'#eef3fb','4':'#ffffff',
 face:'....kkkkkkk..... ..kkbbabbbbkk... .kbbaaaaaaaabk.. .kaaaaaaaaaaaak. .kaaattttttaaak. .kaamttthhhhtak. .kaamtttthhhhtk. .kasaaaamttaaaak ksdsmwettthwetk. ksdsmmttthhshhk. kskmmmtttssshhk. .kkmmttvvvvtttk. .kdmmtttttttttk. .kdmmmmmmmmmmk.. ..kkdddmmmmkk... ....kkkkkkk.....'})
add('king','Texas, USA','Yankees fan. Will bet on anything, including the national anthem. Five foot nothing, and he will give you odds on that too.',
 '7c3f3c b3625a d88e78 efb59c ffdcc6 5a4030 8a6a50 101b3a 22356b f4f6ff','short','','pins')
// Camo cap with a little gold crown, navy shorts with white pinstripes. tall: he is drawn shorter than everybody else
Object.assign(cast.king,{o:'#c2ae8b',p:'#7b7050',q:'#59613f',u:'#94826f',v:'#a5534e',c:'#ffd257',e:'#5b3a22',tall:.88,
 face:'.....kkkkkk..... ...kkopoqokk.... ..koqooopqookk.. .kqopoccccoqpk.. .koqooocccooqok. kpoookkkkkkkkkkk koqkuuuuuuuuuuuk .kakkkkkkkkkkkk. kkkkmddmttddmk.. kttkmwettthwek.. ktdkmttttthsthk. kksdmmtttsshshk. ..kdmmtvvvvvtk.. ...kdmmttttttk.. ....kddmmttkk... .....kkkkkk.....'})
add('dom','Dom’s Dinner Service','The only heavyweight with a rematch clause in his all-you-can-eat contract.',
 '70353c aa5346 d98166 f0a780 ffcf9c 281d22 58413a 6d0e2f c91639 ffd997','buzz','','glasses')
Object.assign(cast.dom,{k:'#100f21',w:'#ffefcc',v:'#76343b',j:'#a5d7ec',e:'#ff424c',u:'#48485b'})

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
 if(C.face){put(-8,-9,C.face);if(mode==='out')put(-3,-1,'kkk...kkk');ctx.restore();return}
 // Original 16x14 portrait at native size for poses outside Dom's sheets.
 if(C.detail==='glasses'){
  put(-8,-9,'....kkkk.kk..... ...kubbaabbkk... ..keabaaaaaabk.. .keaaaaamtaaakk. .keaamttthhhhk.. .kkakkkkkkthkkk. kuukkjwktkkkjwkk keukktwktktktwkk keukmkkkkkthkkk. kkukmtttthtthhhk .kkksmtttttssmk. ...kdsmttvvvvk.. ....kdsmmtttmk.. .....kkkkkkkk...')
  ctx.restore();return
 }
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
  cap:[-6,-9,'..kkkkkkk... .kvvvuuuuk.. kvvuucucuuk. kvuuuucuuuk. kuuucccccuukk kuuuucucuuuuuk kkuuuuuuuuuuuuk kbakkkkkkkkkkk .kaa........ .kaa........ ..ka........'],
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
 cap:[.2,'l...l l.l.l .lll. l...l'],
 short:[.85,'..... c.c.c ccccc ccccc'],
 full:[.6,'l.l.l l.l.l .lll. ..l.. ..l..'],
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
// A head at any angle, sampled pixel by pixel so it never blurs
const tilts=new Map()
function turned(ctx,C,[x,y],deg,out){
 const key=[Object.keys(cast).find(k=>cast[k]===C),deg,out].join()
 if(!tilts.has(key)){
  const a=canvas(48,48),o=canvas(48,48),q=a.getContext('2d'),z=o.getContext('2d'),r=deg*Math.PI/180,c=Math.cos(r),s=Math.sin(r)
  head(q,C,[24,24],'stand');if(out){q.fillStyle=C.k;q.fillRect(25,24,3,1)}
  const src=q.getImageData(0,0,48,48),to=z.createImageData(48,48)
  for(let v=0;v<48;v++)for(let u=0;u<48;u++){const i=Math.round(c*(u-24)+s*(v-24))+24,j=Math.round(-s*(u-24)+c*(v-24))+24;if(i<0||j<0||i>47||j>47)continue;for(let k=0;k<4;k++)to.data[(v*48+u)*4+k]=src.data[(j*48+i)*4+k]}
  z.putImageData(to,0,0);if(tilts.size>400)tilts.clear();tilts.set(key,o)
 }
 ctx.drawImage(tilts.get(key),x-24,y-24)
}
// Dom's own sheets swap his shorts with the corner, so his skeleton does too
const domIn=[{r:'#821835',g:'#e92641'},{r:'#143578',g:'#217ddd'}].map(c=>({...cast.dom,...c}))
const live=(f,corner,row)=>available(f)?render(who(f.id)==='dom'?domIn[corner]:cast[who(f.id)],row,corner,MMA.rigs.heavy(f)):null
// Tapered pixel brushes. Draw the silhouette first, then the shaded centres.
// tilt turns the head in 15 degree steps. lying: a limp body draws like one on the mat
function render(C,[p,mode,part,tilt=0,lying=null],blue,heavy){
 const cv=canvas(72,64),ctx=cv.getContext('2d')
 const pt=([x,y])=>[36+Math.round(x),58+Math.round(y*(C.tall||1))]
 const H=pt(p.h),P=pt(p.p),N=pt(p.n),flat=lying??['bottom','flat','out'].includes(mode)
 const S=plus(N,0,flat?0:2),sleeve=C.detail==='rash',near='smth',far='dsmt'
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
    for(let j=-u,from=-u,was=-1;j<=u+1;j++){              // one rectangle per run of the same shade
     const f=(v-.43*j)/w,c=j>u?-1:f>.64?0:f>.18?1:f>-.57?2:3
     if(c===was)continue
     if(was>=0){ctx.fillStyle=C[pal[was]];ctx.fillRect(x+from,y+v,j-from,1)}
     from=j;was=c
    }
   }
  }
 }
 function arm(back){
  const [E,F]=p[back?'b':'a'].map(pt),A=plus(S,flat?(back?0:3):(back?2:-3),0)
  const pal=sleeve?(back?'1123':'1234'):back?far:near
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
  if(C.detail==='pins')for(let t=.1;t<1.05;t+=.1)mark(plus(mix(P,hem,t),-3,0),'l..l..l');
  if(!back&&C.detail==='apron'){                            // a white waist apron over the front leg, down to the knee
   const end=mix(P,K,.93);tube(mix(P,K,.12),end,3.6,4.1,'1234')
   mark(plus(mix(P,K,.62),-2,-2),emblem)
  }else if(!back)mark(plus(hem,-2,-2),emblem)
 }
 if(part){
  if(part.includes('leg'))leg(false)
  if(part.includes('arm'))arm(false)
  return cv
 }
 arm(true);leg(true)
 tube(S,P,(heavy?6.85:5.85)+bulk,(heavy?5:4.1)+bulk,sleeve?'1234':near);tube(N,H,heavy?3.7:2.6,2.5)
 if(!flat)mark(plus(S,-3,-1),sleeve?'......... ..c...c.. ...c.c... ..ccccc.. .c.ccc.c. ..c...c..':'ttthhttth tmttttttt smmmmsmmm ssmtmstmt .smtmstt. .ssmmsmm.')
 leg(false)
 if(!flat)stamp(ctx,{...C,...gloves},plus(P,-5,-3),'kkkkkkkkkkk krrgggglllk kkkkwwwkkkk .rrggrgggr.')
 if(tilt||mode==='free')turned(ctx,C,H,tilt,mode==='free');else head(ctx,C,H,mode,H[0]>N[0])
 arm(false)
 return cv
}
// A made fighter brings his own look (local/game/maker.js). Learn it the first time he shows up
function meet(f){if(f?.look&&!cast[f.id])cast[f.id]={home:f.home,bio:f.bio,...f.look,k:'#110e20',w:'#fff4dc'};return f}
function available(f){meet(f);const id=who(f.id);return !!cast[id]&&typeof CanvasRenderingContext2D!=='undefined'}
function sprite(f,corner,key,frame,role,layer){
 if(!available(f))return
 if(who(f.id)==='dom'&&key.startsWith('still/'))return;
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
// Interpolate only compatible upright silhouettes. Dom keeps his authored sprite.
function transition(f,corner,from,to,u){
 if(who(f.id)==='dom'||!available(f)||!from||!to||from[1]!==to[1]||from[2]||to[2])return;
 const blend=(a,b)=>Array.isArray(a)?a.map((x,i)=>blend(x,b[i])):a+(b-a)*u;
 const p=Object.fromEntries(Object.keys(to[0]).map(k=>[k,blend(from[0][k],to[0][k])]));
 return render(cast[who(f.id)],[p,to[1],null],corner,MMA.rigs.heavy(f))
}
function ceremony(ctx,fighters,winner,frame,bg){
 const u=frame/30,lift=u*u*(3-2*u),floor=77,mid=76
 const ink='#0b0a1a',gold='#ffcf51'
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 const ref={k:ink,a:'#191925',b:'#343441',c:'#505567',l:'#848999',r:'#c22f40',h:'#ffc191',t:'#e9a477',m:'#bc7051',d:'#844238',s:'#60312e',w:'#f1f5ff',g:gold}
 const put=(x,y,rows)=>stamp(ctx,ref,[x,y],rows)
 ctx.save();ctx.setTransform(2,0,0,2,0,0);ctx.imageSmoothingEnabled=false
 rect(0,0,152,86,ink);ctx.drawImage(bg,-14,3)
 rect(44,18,64,9,'#0f1224')
 for(let x=46;x<107;x+=6){
  rect(x,20,4,3,'#535073');rect(x,20,4,1,'#acabca')
 }
 rect(0,16,152,49,'#06113145')
 for(const dx of [-28,0,28]){
  rect(mid+dx-12,77,24,2,'#2a284967');rect(mid+dx-9,76,18,2,'#25233b78')
 }
 // Cody's field uniform. Keep the fabric palette separate from skin and gloves.
 Object.assign(ref,{O:'#555531',V:'#85864e',T:'#c3a36b',S:'#f1d59a',B:'#704a34',D:'#392b25',N:'#243e70'})
 put(67,60,[
  '..kkkkkkkkkkkkkk..',
  '..kVSTTVOOTVVOBk..',
  '..kVVOBBOTTTOSVk..',
  '..kBTVVOBBSTTVBk..',
  '..kSTTOkkkOVVOBk..',
  '.kSSSTBk.kBTSSSTk.',
  '.kBOOOBk.kBOOOOBk.',
  '.kVSTVBk.kOTTVVBk.',
  '.kVTBOBk.kOVBTTBk.',
  '.kBOOVBk.kOVVOSBk.',
  '..kSTVOk.kOTTVBk..',
  '..kVBOOk.kOVSSOk..',
  '..kTTTBk.kBOVTBk..',
  '..kDDDDk.kDDDDDk..',
  '..kTBTBk.kBTBTBk..',
  '.kSBTTBk.kBTTBTSk.',
  'kTTBBBDk.kDBBBTTTk',
  'kkkkkkkk.kkkkkkkkk'
 ].join(' '))
 put(68,48,[
  '...kkkkkkkkkk...',
  '.kkTTBmmmmBTVkk.',
  'kSVSTOBttBOVTTVk',
  'kTVOOSVkVSTVVOBk',
  'kVTTTVBkOTSSOVBk',
  '.kBBBBBkTBBBBOk.',
  '.kSTTVBkVSTTBOk.',
  '.kVOOVBkOVVVBOk.',
  '.kTTVVBkTVBOOSk.',
  '.kVVSTOkTTOOVBk.',
  '.kOOBTTkVVSTTOk.',
  '.kTVVOBkOTTSVBk.',
  '.kkDDDDllDDDDkk.'
 ].join(' '))
 // Cap with red stitching, dark brows and a full, close-cut beard.
 ctx.save()
 if(winner===1){ctx.translate(152,0);ctx.scale(-1,1)}
 put(68,35,'......kkkkkk.... ....kkccbbbak... ...kcbbrbbbaak.. ...kbrbrbbaabak. ..kbbrrbaaaaark. .kkccccbbbaaakk. kbbbbaakkmmdkk.. .kkkkmttthtmkdk. ...mkkttkkktmtk. ...kwhmtwkkmmdk. ..khtmhttmtaak.. ..kmdmmtmmbaak.. ...kaaaaabaak... ...kadtmdaabk... ....kabbaaak.... .....kkkkkk.....')
 ctx.restore()
 function segment(a,b,width,color){
  const n=Math.max(1,Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))
  for(let j=0;j<=n;j++){
   const [x,y]=mix(a,b,j/n)
   rect(x-width,y-width,2*width+1,2*width+1,color)
  }
 }
 // Bend toward the camera at waist height, then extend overhead.
 function bend(keys,t){
  const u=t*(keys.length-1),j=Math.min(keys.length-2,Math.floor(u))
  return mix(keys[j],keys[j+1],u-j)
 }
 for(const i of [0,1]){
  const f=fighters[i],dir=i?-1:1,win=winner===i,q=win?lift:0
  meet(f);const C=cast[who(f.id)]||cast.vance
  const heavy=MMA.rigs.heavy(f),slump=winner!=null&&!win?Math.round(2*lift):0
  const glove=[Math.round(14+1*Math.sin(Math.PI*q)),Math.round(-14-37*q)]
  const wrist=[mid+dir*(glove[0]-28),floor+glove[1]+Math.round(3*q)]
  const shoulder=[mid-dir*6,52],[reach,y]=bend([[10,59],[12,59],[14,55],[15,47],[11,40]],q),joint=[mid-dir*reach,y]
  // Stitch the camo and flag to the moving arm, including the raised pose.
  for(const [size,c] of [[3,ink],[2,ref.O],[1,ref.T]]){
   segment(shoulder,joint,size,c);segment(joint,wrist,size,c)
  }
  for(const [from,to] of [[shoulder,joint],[joint,wrist]]){
   const [u,v]=mix(from,to,.33),[x,y]=mix(from,to,.72)
   put(u-1,v-1,'VS. VVO .OB')
   put(x-1,y-1,'.TT BVT OB.')
  }
  const [px,py]=mix(shoulder,joint,.43)
  if(!i)put(px-2,py-1,'NNrrr NNwww rrrrr')
  segment(mix(joint,wrist,.85),wrist,2,ref.D)

  const pose={h:[1+slump,-41+slump],n:[0,-32+slump],p:[0,-17],
   a:[[-10,-21],[-11,-12]],b:[bend([[8,-21],[10,-24],[10,-27],[11,-33],[8,-40]],q),glove],
   c:[[-6,-9],[-8,0]],d:[[6,-9],[8,0]]}
  ctx.save();ctx.translate(mid-dir*28,floor);ctx.scale(dir,1)
  ctx.drawImage(render(C,[pose,'stand',null],i,heavy),-36,-58)
  ctx.restore()
  // The official grips below the coloured glove, leaving its knuckles visible.
  put(wrist[0]-2,wrist[1]-1,'kkkkk kclbk kbbak kaaak .kkk.')
 }
 const stripe=winner==null?'#67738e':winner?'#2569e3':'#c02a40'
 rect(0,0,152,15,'#0d1325');rect(0,14,152,1,gold)
 for(const x of [0,151])for(let j=0;j<12;j++){
  const w=21-j;rect(x?152-w:0,j,w,1,stripe)
  rect(x?152-w-4:w+2,j,2,1,gold)
 }
 ctx.setTransform(1,0,0,1,0,0);ctx.textAlign='center'
 ctx.font='10px "Bon Block",monospace';ctx.fillStyle='#fff3cd'
 ctx.fillText(winner==null?'DRAW':('WINNER  /  '+fighters[winner].name.toUpperCase()),152,20,203)
 rect(102,159,100,13,'#111526');ctx.font='8px "Bon Block",monospace';ctx.fillStyle=gold
 ctx.fillText('REF · CODY',152,169)
 ctx.restore()
}
// CAREER SCENES. A front page for the big nights and the belt held up, at 160x100 and shown pixel for pixel
function scene(id){
 const cv=canvas(160,100),x=cv.getContext('2d'),C=cast[who(id)]
 x.imageSmoothingEnabled=false
 const rect=(u,v,w,h,c)=>{x.fillStyle=c;x.fillRect(u,v,w,h)}
 const words=(t,u,v,size,c,max)=>{x.font=size+'px "Bon Block",monospace';x.textAlign='center';x.fillStyle=c;x.fillText(t,u,v,max)}
 return {cv,x,C,rect,words}
}
function paper(id,headline,line){
 const {cv,x,C,rect,words}=scene(id),ink='#1d1a24',page='#e9e1cb',grey='#a89f8c'
 if(!C||typeof CanvasRenderingContext2D==='undefined')return ''
 rect(0,0,160,100,'#10162a');rect(5,3,152,96,'#000');rect(3,1,152,96,page)
 words('THE BON GAZETTE',79,11,8,ink,146)
 rect(7,14,144,1,ink);rect(7,16,144,1,ink)
 words(headline,79,28,8,'#9c1f2e',144)
 words(line,79,38,8,ink,144)
 rect(7,42,144,1,ink)
 // the photo
 rect(9,46,62,47,ink);rect(10,47,60,45,'#7d8aa8')
 for(let v=48;v<91;v+=3)for(let u=11+(v%2);u<69;u+=4)rect(u,v,1,1,'#6c7896')
 x.save();x.beginPath();x.rect(10,47,60,45);x.clip();x.translate(39,95);x.scale(3,3)
 rect(-9,-3,18,4,C.m);rect(-4,-5,8,3,C.d);head(x,C,[1,-6],'stand');x.restore()
 // columns of small print
 for(const [u,w] of [[77,35],[116,35]])for(let v=47,i=0;v<92;v+=4,i++)rect(u,v,i%5===4?w-12:w-(i*7+u)%6,2,grey)
 return cv.toDataURL()
}
function belt(id,name){
 const {cv,x,C,rect,words}=scene(id),gold='#ffd257',dark='#a5701d',ink='#110e20'
 if(!C||typeof CanvasRenderingContext2D==='undefined')return ''
 rect(0,0,160,100,'#0b1024')
 for(let v=0;v<76;v+=2){const w=14+v*.7;rect(80-w/2,v,w,2,v%4?'#1b2547':'#202c54')}
 rect(0,82,160,18,'#c9cede');rect(0,82,160,2,'#eef1fa');rect(0,97,160,3,'#8f96ad')
 for(let i=0;i<70;i++){const u=(i*53+7)%158,v=(i*29+3)%80;if(Math.abs(u-80)>24||v>60)rect(u,v,1+i%2,2,[gold,'#e92641','#3b82f6','#fff4dc'][i%4])}
 const pose={h:[0,-39],n:[0,-31],p:[0,-17],a:[[-13,-41],[-11,-55]],b:[[13,-41],[11,-55]],c:[[-6,-9],[-9,0]],d:[[6,-9],[9,0]]}
 x.drawImage(render(C,[pose,'stand',null],0,false),80-36,92-58)
 // the belt, over his head
 const y=92-59
 rect(56,y-5,48,9,ink);rect(57,y-4,46,7,'#2b2233')
 rect(68,y-9,24,17,ink);rect(69,y-8,22,15,gold);rect(69,y+4,22,3,dark);rect(74,y-5,12,8,dark);rect(77,y-3,6,4,'#fff0b0')
 for(const u of [59,97]){rect(u,y-4,5,7,ink);rect(u+1,y-3,3,5,gold)}
 for(const u of [69,88])rect(u,y-2,3,4,'#f5efd8')
 rect(10,85,140,12,ink);words('AND NEW... '+name,80,95,8,gold,134)
 return cv.toDataURL()
}
return {paper,belt,cast,portrait,sprite,transition,live,available,wear,meet,bank,ceremony}
})()

