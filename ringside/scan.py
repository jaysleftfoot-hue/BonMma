from subs import *
from PIL import ImageFilter
from math import sin,cos,atan2
def scan(k,j):
 v=catalog[k];att,defn=sample(k,18+j%6)[::(-1 if v['bot'] else 1)]
 f=v['focus'];point=defn[f[0]][int(f[1])] if len(f)==2 else defn['n']
 if f=='shoulder':point=move(point,3 if not v['bot'] else -3,0)
 if f=='neck':point=mid(point,defn['h'],.28)
 w,h=192,136
 o=Image.new('RGB',(w,h),'#040810');pen=ImageDraw.Draw(o)
 def circle(p,r,col):x,y=p;pen.ellipse((x-r,y-r,x+r,y+r),col)
 for y in range(0,h,4):pen.line((0,y,192,y),'#080f1c')
 for x in range(0,w,24):pen.line((x,0,x,h),'#0b1724')
 scale=[3.1,3.6,4,4.6,5,5.5,5.7,5.7,5.75,5.8,5.85,5.9][j]
 def at(p):return (96+round(scale*(p[0]-point[0])),68+round(scale*(p[1]-point[1])))
 def bones(p,main):
  head,neck,hips=map(at,[p['h'],p['n'],p['p']])
  light,edge,shadow,dim=('#f6fff5','#95f7ff','#277c9a','#12314b') if main else ('#357394','#224a66','#13334c','#0d1d30')
  def bone(a,b,r=3,front=True):
   for m,c in [(r+3,dim),(r+1,shadow),(r,edge),(max(1,r-2),light)]:
    pen.line([a,b],c,m*2-1);circle(a,m+1,c);circle(b,m+1,c)
  def limb(l):
   e,t=map(at,p[l]);base=hips if l in 'cd' else neck
   bone(base,e,4 if l in 'cd' else 3)
   dx,dy=t[0]-e[0],t[1]-e[1];d=max(1,math.hypot(dx,dy))
   u,v=-dy/d,dx/d
   for r in [-3,3]:bone(move(e,round(r*u),round(r*v)),move(t,round(r*u),round(r*v)),2)
   for z in range(4):
    a=move(t,round((z-1.5)*u*3),round((z-1.5)*v*3))
    b=move(a,round(dx/d*7),round(dy/d*7))
    pen.line([a,b,move(b,round(4*u),round(4*v))],edge,2)
  limb('b');limb('d')
  bone(hips,neck);bone(neck,head,3)
  for i in range(1,12):
   t=i/12;c=mid(hips,neck,t)
   circle(c,4,shadow);circle(c,3,light)
  vx,vy=hips[0]-neck[0],hips[1]-neck[1];L=max(1,math.hypot(vx,vy))
  for i in range(6):
   t=.08+i*.093
   for sign in [-1,1]:
    pts=[]
    for r in range(19):
     phi=r*math.pi/18
     u=t+.23*(1-cos(phi))/2;z=sign*sin(phi)*(15+4*sin(i*.8))
     pts.append((round(neck[0]+u*vx+z*vy/L),round(neck[1]+u*vy-z*vx/L)))
    pen.line(pts,shadow,4);pen.line(pts,edge,2)
  # skull in profile with the occiput above the spine
  theta=atan2(head[1]-neck[1],head[0]-neck[0])+math.pi/2
  direction=-1 if p is defn and not v['bot'] and k!='rnc' else 1
  if head[0]<neck[0]-8 and abs(head[1]-neck[1])<18:direction=1
  if head[0]>neck[0]+8 and abs(head[1]-neck[1])<18:direction=-1
  def sk(x,y):
   x*=direction;return move(head,round(x*cos(theta)-y*sin(theta)),round(y*cos(theta)+x*sin(theta)))
  def poly(points,c):pen.polygon([sk(*pt) for pt in points],c)
  circle(sk(-2,-4),19,shadow);circle(sk(-2,-5),17,edge);circle(sk(-1,-7),15,light)
  poly([(-12,2),(12,-8),(18,5),(14,7),(14,12),(0,13),(-5,8)],edge)
  poly([(-5,7),(2,14),(14,14),(11,20),(5,20),(-5,13)],light)
  circle(sk(8,0),6,dim);circle(sk(-6,6),4,shadow)
  poly([(13,7),(15,3),(17,7)],dim)
  for z in range(3,15,3):pen.line((sk(z,9),sk(z,14)),shadow,1)
  limb('c')
  if main and f in ('neck','c0','c1'):pass
  else:limb('a')
 bones(att,False);bones(defn,True)
 # Localised red pressure pulse, no full-screen blink
 hots=['#7e213a','#be2044','#ff1837','#ff432a','#ffa735','#fff7cb']
 power=[1,2,3,3,4,5,5,4,3,3,2,1][j]
 for r in range(19,0,-1):
  z=round((19-r)/18*power)
  for deg in range(0,360,2):
   u=math.radians(deg);x=round(96+r*cos(u));y=round(68+r*sin(u))
   if r<9 or sum(o.getpixel((x,y)))>140:pen.point((x,y),hots[z])
 if 3<=j<=9:
  rng=random.Random(388)
  for z in range(16):
   a=z*.393;r=rng.randint(25,53)
   def ray(d,da=0):return 96+round(d*cos(a+da)),68+round(d*sin(a+da))
   pen.line([ray(4+j),ray(17+j,.14),ray(21+j,.01),ray(r+j,.10)],'#ff503b' if z%2 else '#ffdb8a',1)
 for x,y in [(1,1),(-1,-1),(-1,1),(1,-1)]:
  d=31-j
  pen.line([(96+x*(d-7),68+y*d),(96+x*d,68+y*d),(96+x*d,68+y*(d-7))],'#fb3550',2)
 if j>=6 and f!="neck":
  # Fractured-glass accents over the highlighted joint.
  for rot in [0,2.3,4.5]:
   def snap(x,y):return 96+round(x*cos(rot)-y*sin(rot)),68+round(x*sin(rot)+y*cos(rot))
   pen.line([snap(x,y) for x,y in [(0,0),(4,-3),(8,2),(12,-2),(18,1)]],"#320e29",2)
   for i in range(4):
    u=16+(j-6)*4+i*6;v1=(-1)**i*(5+i*2)
    pen.polygon([snap(u,v1),snap(u-6,v1+1),snap(u-1,v1+3)],"#ffead4" if i%2 else "#ff4755")
 return o
if __name__=='__main__':
 s=Image.new('RGB',(192*12,136*len(keys)))
 for i,k in enumerate(keys):
  for j in range(12):s.paste(scan(k,j),(192*j,136*i))
 s.save('scan.png')
