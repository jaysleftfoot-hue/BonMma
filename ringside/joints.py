from math import hypot,sqrt,cos,pi,sin
def lerp(a,b,t):return [round(x+(y-x)*t) for x,y in zip(a,b)]
def solve(a,j,f,arm=True,sign=None):
 # Project the joint into the plane of the sprite, allowing for foreshortening.
 x,y=f[0]-a[0],f[1]-a[1]
 l=max(hypot(x,y),.01);u,v=x/l,y/l
 cap=20 if arm else 22
 l=min(l,cap)
 F=[round(a[0]+u*l),round(a[1]+v*l)]
 along=(j[0]-a[0])*u+(j[1]-a[1])*v
 bend=(j[1]-a[1])*u-(j[0]-a[0])*v
 r=10 if arm else 11
 if sign is not None:bend=sign*abs(bend)
 low=sqrt(max(0,(r*.79)**2-l*l/4))
 high=sqrt(max(0,r*r-l*l/4))
 b=max(low,min(high,abs(bend)))
 if bend<0:b=-b
 s=l*.5+max(-1,min(1,(along-l*.5)*.5))
 J=[round(a[0]+u*s-v*b),round(a[1]+v*s+u*b)]
 return [J,F]
def arms(p,flat=False):
 for k,off in [('a',-3),('b',2)]:
  x,y=p['n'];origin=[x+off,y+(0 if flat else 2)]
  j,f=p[k]
  # Use the original plane for bent elbows, including arms in guard.
  if hypot(f[0]-origin[0],f[1]-origin[1])<6:
   q=hypot(j[0]-origin[0],j[1]-origin[1])
   if q>0:j=lerp(origin,j,max(7,min(q,10))/q)
   p[k]=[j,f]
  else:
   p[k]=solve(origin,j,f,True,1 if not flat and f[0]>origin[0] and f[1]<origin[1]+5 else None)
  p[k][0][1]=min(-3,p[k][0][1])
  p[k][1]=[min(30,p[k][1][0]),min(-3,p[k][1][1])]
def planted(p,k,foot):
 ankle=[foot[0],foot[1]-2]
 j,_=solve(p['p'],p[k][0],ankle,False,-1)
 p[k]=[[j[0],min(-4,j[1])],foot]
def stance(p):
 for k in 'cd':
  j,f=p[k]
  if f[1]==0:planted(p,k,list(f))
 arms(p)
 return p
