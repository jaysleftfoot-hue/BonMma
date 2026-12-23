"""Project contact landmarks in the shared side view, before baking either skin."""
from math import hypot,sin,cos,pi
from joints import lerp,planted

def separate(a,x,b,y):
 # Each face is 11 pixels wide. Split correction and carry the neck with it.
 dx=y-b['h'][0]-x-a['h'][0];dy=b['h'][1]-a['h'][1]
 dist=hypot(dx,dy)
 if dist>=10:return
 if dist==0:dx=dist=1
 for p,sign in ((a,-1),(b,1)):
  delta=[round(-dx*(11.0-dist)/dist/2),round(sign*dy*(11.0-dist)/dist/2)]
  for k,w in [('h',1),('n',.55)]:
   p[k]=[v+round(w*r) for v,r in zip(p[k],delta)]
   p[k][1]=min(-5,p[k][1])

def setpoint(p,k,idx,goal,w):
 old=p[k][idx];new=lerp(old,goal,min(1,max(0,w)))
 p[k][idx]=new
 other=p[k][1-idx]
 p[k][1-idx]=[v+round((u-r)*.52) for v,u,r in zip(other,new,old)]

# Career strikes: limb, joint (0 knee/elbow, 1 hand/foot), contact time, and the point on the other fighter
HITS={'uppercut':('a',1,8,'h',-4,6),'overhand':('a',1,8,'h',-5,-3),'liver':('b',1,8,'n',-6,8),'backfist':('b',1,8,'h',-6,0),'superman':('a',1,8,'h',-6,0),
 'onetwo':('a',1,10,'h',-6,1),'crossupper':('a',1,11,'h',-4,6),'jabover':('a',1,11,'h',-5,-3),'legkick':('c',1,8,'d',-1,-1),'jab-body':('b',1,8,'n',-6,8),'cross-body':('a',1,8,'n',-6,9),'uppercut-body':('a',1,8,'n',-6,9),'overhand-body':('a',1,8,'n',-6,7),'onetwo-body':('a',1,10,'n',-6,9),'crossupper-body':('a',1,11,'n',-6,9),'jabover-body':('a',1,11,'n',-6,7),'headkick':('c',1,8,'h',-6,1),'teep':('d',1,8,'p',-6,-7),'calfkick':('c',1,8,'d',-1,3),'spinkick':('d',1,8,'p',-6,-8),'wheelkick':('d',1,8,'h',-6,1),
 'flyknee':('d',0,8,'h',-7,4),'questionkick':('d',1,8,'h',-6,1)}
def tune(n,t,a,x,b,y):
 if n in HITS:
  k,j,at,part,dx,dy=HITS[n];q=b[part][0] if part=='d' else b[part]
  setpoint(a,k,j,[y-x-q[0]+dx,min(-3,q[1]+dy)],max(0,min(1,(t-at+2)/2,(at+3-t)/2)))
  # never stretch a limb to reach
  o=a['p'] if k in 'cd' else [a['n'][0]+(-3 if k=='a' else 2),a['n'][1]+2];f=a[k][1];d=hypot(f[0]-o[0],f[1]-o[1]);cap=25 if k in 'cd' else 23
  if d>cap:a[k][1]=lerp(o,f,cap/d)
 if n in ('bridge','sweep'):
  u=max(0,min(1,(t-7)/7))
  # Arc the original top to the outside of the reversing fighter.
  for p in (a,b):
   for k in ('h','n'):
    p[k][0]-=round((5 if k=='h' else 3)*sin(pi*u)**2)
 if n in ('jab','cross','hook'):
  for k,px in [('c',-24),('d',-8)]:planted(a,k,[px-x,0])
 separate(a,x,b,y)
 dist=y-x
 target=lambda p,dx,dy:[dist-p['h'][0]+dx,p['h'][1]+dy]
 w=min((t-5)/3,1,(13-t)/3)
 if n in ('jab','cross','hook','dirty','elbow'):
  k='b' if n=='jab' else 'a'
  point=target(b,-5 if n!='elbow' else -4,3 if n!='dirty' else 5)
  point[0]=min(point[0],a['n'][0]+(21 if k=='b' else 16))
  setpoint(a,k,int(n!='elbow'),point,w)
 if n.startswith(('gnp','gelbow')) or n=='rain':
  back=n.endswith('back')
  strikes=[(8,'a')] if n!='rain' else [(5,'a'),(10,'b'),(15,'a')]
  for at,k in strikes:
   w=max(0,min(1,(t-at+3)/3,(at+4-t)/2))
   point=target(b,-5 if back else -3,-1 if back else -5)
   setpoint(a,k,int(not n.startswith('gelbow')),point,w)
 if n=='upelbow':
  setpoint(b,'a',0,target(a,-4,5),min((t-5)/3,(10-t)/2))
  # Glove clears the crown as the elbow rises.
  u=max(0,min(1,(t-5)/3))
  setpoint(b,'a',1,target(a,round(6-12*u),-round(2+5*sin(pi*u))),min(t-4,1,(10-t)/2))
 if n in ('bridge','sweep'):
  u=max(0,min(1,(t-6)/3.5))
  setpoint(a,'a',1,target(b,-round(5*sin(pi*u)),round(-5*cos(pi*u))),min((t-4)/2,(11-t)/1.5))

 if n=='knee':
  a['p'][0]+=round(3*max(0,w))
  setpoint(a,'d',0,[dist-b['p'][0]-7,-24],w)
 # A hand may frame the cheek, but it should not pass through the skull.
 for p,q in ((a,b),(b,a)):
  for k in 'ab':
   f=p[k][1];h=target(q,0,0)
   dx=f[0]-h[0];dy=f[1]-h[1];d=hypot(dx,dy)
   if d<5:
    if d<1:dx,dy,d=-1,0,1
    goal=[round(h[0]+5*dx/d),min(-3,round(h[1]+5*dy/d))]
    setpoint(p,k,1,goal,1)

def limit(p,mode):
 # Keep endpoints fixed, projecting long elbows and knees into a reachable range.
 for k in 'abcd':
  joint,f=p[k];flat=mode in ('bottom','flat','out')
  o=p['p'] if k in 'cd' else [p['n'][0]+((3 if k=='a' else 0) if flat else (-3 if k=='a' else 2)),p['n'][1]+(0 if flat else 2)]
  cap=13 if k in 'cd' else 12
  for point in (o,f):
   d=hypot(joint[0]-point[0],joint[1]-point[1])
   if d>cap:joint=lerp(point,joint,cap/d)
  p[k][0]=joint

def frame_grips(track):
 # Minimize changes to the authored grip and world-space wrist speed together.
 # Candidate points surround the projected face, keeping layer choices stable.
 def sq(a,b):return (a[0]-b[0])**2+(a[1]-b[1])**2
 for side in (0,2):
  sign=1-side
  for k in 'ab':
   routes={};path=[]
   for i,row in enumerate(track):
    p,x,q,y=row[:4] if not side else (*row[2:4],*row[:2])
    h=[sign*(y-x)-q['h'][0],q['h'][1]]
    f=p[k][1]
    choices=[tuple(f)] if sq(f,h)>=17 else []
    if sq(f,h)<100:
     for j in range(16):
      point=(h[0]+round(4.8*cos(j*pi/8)),h[1]+round(4.8*sin(j*pi/8)))
      if point[1]<=-3 and sq(point,h)>=17:choices.append(point)
    layer={}
    for pt in choices:
     world=(x+sign*pt[0],pt[1])
     cost,prev=min(((r[0]+1.45*sq(world,r[2]),a) for a,r in routes.items()),default=(0,None))
     layer[pt]=cost+sq(pt,f),prev,world
    routes=layer;path.append(routes)
   pt=min(routes,key=lambda t:routes[t][0])
   for i in reversed(range(len(track))):
    setpoint(track[i][side],k,1,pt,1)
    pt=path[i][pt][1]
