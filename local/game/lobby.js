
(()=>{
const $=id=>document.getElementById(id),home=$('lobby'),app=$('app'),T=globalThis.TOTT
const glyphs='699f99,f9f9fe,788887,e9999e,f8e88f,f8e888,789b97,99f999,e4444e,111996,9acaa9,88888f,9f9999,9ddb99,699996,e99e88,6999b7,e99ea9,78e11e,f66666,999996,999966,999ff9,996699,996444,f1248f'.split(',')
function words(c,s,x,y,w,h,ink,slope=0){
 for(let i=0;i<s.length;i++){
  const g=glyphs[s.charCodeAt(i)-65];if(!g)continue
  if(s[i]==='M'&&w===6){
   for(let r=0;r<6;r++){
    c.fillStyle=Array.isArray(ink)?ink[r]:ink
    const left=x+30*i+Math.floor((5-r)*slope)
    for(const b of r===1?[0,1,3,4]:r===2?[0,2,4]:[0,4])c.fillRect(left+b*5,y+r*h,5,h)
   }
   continue
  }
  for(let r=0;r<6;r++)for(let b=0;b<4;b++)if(parseInt(g[r],16)&(8>>b)){
   c.fillStyle=Array.isArray(ink)?ink[r]:ink
   c.fillRect(x+(5*i+b)*w+Math.floor((5-r)*slope),y+r*h,w,h)
  }
 }
}

const c=$('marquee').getContext('2d'),box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),y,w,h)}
c.imageSmoothingEnabled=false
let seed=17
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
box(0,0,200,191,'#090b1b')
for(let i=0;i<2;i++){
 c.save();if(i){c.translate(200,0);c.scale(-1,1)}
 const palette=i?['#131a39','#173162','#18498b','#3273bf','#69cbfa']:['#29132d','#571735','#902043','#d1374b','#ff8463']
 for(let y=0;y<163;y++){
  box(0,y,100,1,palette[Math.min(2,Math.floor(y/39))])
  for(let q=0;q<3;q++)box(3+q*11+y*(.55-q*.25),y,4+y*.09,1,palette[2])
  if(y>55)box(99-(y-55)*.055,y,5+(y-55)*.055,1,'#111328')
 }
 for(let j=0;j<7;j++){
  let x=3+6*j,y=19-2*j;box(x-1,y-1,7,8,'#0b0c1f');box(x,y,5,5,palette[4]);box(x+1,y+1,3,3,'#fffdea')
 }
 for(let r=0;r<4;r++)for(let j=0;j<27;j++){
  let x=j*4,y=93+12*r+Math.floor(rand()*6)+Math.floor(x/14)
  box(x,y,3,5,rand()<.5?palette[1]:'#141328');box(x-1,y+4,5,11,'#101125')
  if(rand()<.2)box(x,y,2,1,palette[4])
 }
 box(0,122,100,4,'#070b1e');box(0,122,100,1,palette[4])
 for(let x=0;x<100;x++)for(let y=126;y<157;y++)if((x+y)%8===0||(x-y)%8===0)box(x,y,1,1,'#303054')
 box(0,156,100,7,'#15162e');box(0,163,100,12,palette[2]);box(0,164,100,2,palette[4])
 for(let x=0;x<100;x+=4)box(x,175,3,Math.floor(rand()*6),palette[1])
 c.restore()
}
for(let y=5;y>=0;y--)words(c,'BONMMA',10,30+y,6,6,y>2?'#09081c':y?'#883329':['#fffad6','#fffad6','#ffe273','#ffbf38','#ff972c','#ff6b29'],1.3)
box(35,75,130,14,'#080c22');words(c,'FIGHT NIGHT',46,79,2,1,'#ffedbc')
const bg=c.getImageData(0,0,200,191)
function draw(t){
 c.putImageData(bg,0,0)
 for(let i=0;i<2;i++){
  const tile=MMA.looks.sprite({id:i?'brusk':'dunmo'},i,'exchange/parry-attempt',Math.floor(5+5*Math.sin(t/360+i*2)),'lead','body')
  c.save();c.translate(i?150:50,171);c.scale(i?-1.5:1.5,1.5);if(tile)c.drawImage(tile,-36,-58);c.restore()
  const x=12+i*164,y=102+Math.floor(6*Math.sin(t/500+i))
  box(x,y,5,1,'#fff');box(x+2,y-2,1,5,'#fff')
 }
}
let frame,then=0
function loop(t){if(home.hidden)return;if(t-then>100){draw(t);then=t}frame=requestAnimationFrame(loop)}
const back=document.createElement('button');back.id='homeBtn';back.textContent='◀ BACK';const strip=document.createElement('header');strip.className='arcade-top';strip.innerHTML='<strong>QUICK FIGHT</strong>';strip.prepend(back);$('menu').prepend(strip)
const nav=home.querySelector('nav')
function open(){
 if(T.G.screen!=='menu')return
 app.classList.remove('theater');app.inert=true;home.hidden=false
 draw(0);cancelAnimationFrame(frame)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)frame=requestAnimationFrame(loop)
 nav.children[1].setAttribute('aria-label',T.save.career?'Continue career':'Start career')
 select(0)
}
function enter(i){
 home.hidden=true;app.inert=false;app.classList.toggle('theater',i===2)
 strip.querySelector('strong').textContent=i===2?'DEFENSE REEL':'QUICK FIGHT';
 if(i===1){$('gocareer').click();return}
 if(i===3){MMA.online.open();return}
 if($('tech')){$('tech').value=i===2?'m-parry-jab':'motion';$('tech').onchange?.()}
 $('menu').scrollTop=0;back.focus({preventScroll:true})
}
let selected=0
const options=['QUICK FIGHT','CAREER','DEFENSE REEL','PLAY A FRIEND']
function select(n){
 selected=n
 Array.from(nav.children).forEach((b,i)=>{
  const a=n===i,x=b.firstChild.getContext('2d'),s=i===1&&T.save.career?'CONTINUE CAREER':options[i]
  const palettes=[
   ['#ffb89b','#ff6555','#df3437','#b61c35','#731933','#3f0d24'],
   ['#fff7b2','#ffdf59','#ffbd30','#f69419','#b75214','#6a291b'],
   ['#acf6ff','#45cfff','#1395e9','#1564c7','#133677','#101f4b'],
   ['#d9ffc2','#7df07a','#2fb96a','#1b8a58','#125443','#0b2b2c']
  ]
  const [light,shine,top,mid,edge,base]=palettes[i]
  b.dataset.lit=String(a);b.style.setProperty('--glow',top+'65')
  const rect=(l,t,w,h,c)=>{x.fillStyle=c;x.fillRect(l,t,w,h)}
  x.clearRect(0,0,208,30)
  function slab(y,h,inset,c){
   rect(inset+3,y,202-2*inset,h,c);rect(inset+1,y+1,206-2*inset,h-2,c);rect(inset,y+3,208-2*inset,h-6,c)
  }
  slab(0,30,0,base);slab(0,28,0,edge);slab(0,25,0,a?'#fff9d6':light)
  slab(1,24,1,shine);slab(3,22,2,top)
  rect(2,13,204,10,mid);rect(3,23,202,2,edge);rect(5,24,198,1,mid)
  rect(1,4,2,17,shine);rect(205,4,2,18,edge)
  for(let row=0;row<20;row++){
   for(let z=0;z<3;z++)rect(182+6*z-Math.floor(row*.45),3+row,3,1,'#170f322e')
  }
  rect(6,3,45,1,'#ffffff88');rect(30,3,1,20,edge);rect(31,3,1,20,shine)
  const icons=[
   ['..#####..','.#.#.#.#.','.#######.','.#######.','##.#####.','########.','.######..','..####...','..####...'],
   ['#########','#.#####.#','#.#####.#','.#######.','..#####..','....#....','....#....','...###...','..#####..'],
   ['....#....','..#####..','#########','#..###..#','#...#...#','.##...##.','.###.###.','..#####..','...###...','....#....'],
   ['.##...##.','####.####','####.####','.##...##.','.........','####.####','####.####','####.####','####.####']
  ]
  for(const shadow of [1,0]){
   const ink=shadow?base:i===1?'#31182a':'#fffae7'
   icons[i].forEach((line,r)=>[...line].forEach((v,col)=>{if(v==='#')rect(7+col*2,3+r*2+shadow,2,2,ink)}))
   words(x,s,Math.round(111-(5*s.length-1)),7+shadow*2,2,2,shadow&&i===1?shine:ink)
  }
  rect(196,9,7,8,base);rect(197,10,5,5,a?'#fff696':edge);rect(197,10,3,2,a?'white':shine)
 })
}
options.forEach((s,i)=>{
 const b=document.createElement('button');b.setAttribute('aria-label',s)
 b.innerHTML='<canvas width="208" height="30" aria-hidden="true"></canvas>'
 b.onfocus=b.onpointerenter=()=>select(i);b.onclick=()=>enter(i);nav.append(b)
})
back.onclick=MMA.lobby=open
document.addEventListener('keydown',e=>{
 if(home.hidden){if(e.key==='Escape'&&T.G.screen==='menu'&&!app.classList.contains('focus')&&e.target.tagName!=='SELECT')open();return}
 if(['ArrowDown','ArrowUp','Enter',' '].includes(e.key)){
  e.preventDefault();if(e.key.startsWith('Arrow'))nav.children[(selected+(e.key==='ArrowUp'?3:1))%4].focus()
  else if(!e.repeat)enter(selected)
 }
})
open()
})()
