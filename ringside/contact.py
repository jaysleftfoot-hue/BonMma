from joints import *
def lockfeet(p,x,j,side,clip):
 # Reach the lead foot first, then collect the rear foot.
 if clip in ('tieup','denied','stuffed','takedown'):
  if j>=(12 if clip in ('tieup','denied') else 5):return
  for k in 'cd':
   f=p[k][1]
   if f[1]!=0:continue
   if clip in ('takedown','stuffed'):
    if k=='c':foot=[-28*side-x,0]
    else:continue
   else:
    start=(-28 if k=='c' else -12)*side
    end=(-19 if k=='c' else -3)*side
    t=min(1,max(0,(j-(6 if k=='c' else 0))/6))
    if clip=='denied':end-=2*side
    foot=[(round(start+(end-start)*t)-x)*side,-round(2*sin(pi*t))]
   planted(p,k,foot)
def contact(name,j,p,x,r,y):
 dist=y-x
 def target(point,dx=0,dy=0):return [dist-point[0]+dx,point[1]+dy]
 def grip(who,k,point,t):
  who[k][1]=lerp(who[k][1],point,max(0,min(t,1)))
 lockfeet(p,x,j,1,name)
 if name in ('tieup','denied'):lockfeet(r,y,j,-1,name)
 if name in ('tieup','trip','balance','denied'):
  u=min(1,(j-4)/5) if name in ('tieup','denied') else 1
  if name=='denied':u=min(u,(15-j)/4)
  if name=='trip':u=min(u,(16-j)/4)
  grip(p,'a',target(r['n'],0,2),u)
  grip(p,'b',target(r['n'],1,-2),u)
  grip(r,'a',target(p['n'],0,3),u)
  grip(r,'b',target(p['n'],0,5),u)
 if name in ('takedown','stuffed'):
  u=min((j-2)/4,(17-j)/4)
  grip(p,'a',target(lerp(r['p'],r['d'][0],.72),1,1),u)
  grip(p,'b',target(r['p'],2,1),u)
  grip(r,'a',target(p['n'],0,-1),min((j-2)/4,(18-j)/3))
  grip(r,'b',target(p['n'],2,-3),min((j-2)/4,(18-j)/3))
 if name in ('trip','balance') and 3<=j<=12:
  u=min((j-3)/3,(12-j)/5,1)
  f=lerp(p['d'][1],[dist-r['d'][1][0]+1,-4],u)
  p['d']=solve(p['p'],p['d'][0],f,False,-1)
 if name in ('neck','takeback'):
  u=1 if name=='neck' else (j-17)/6
  grip(p,'a',target(r['n'],2,-1),u)
  grip(p,'b',target(r['n'],0,1),u)
  grip(r,'a',target(p['a'][1],2,1),u)
 if name in ('pass','mount','hold','pin','takedown','trip','takeback'):
  u=1 if name not in ('takedown','trip','takeback') else (j-15)/5 if name!='takeback' else (10-j)/5
  grip(p,'a',target(r['n'],1,-2),u)
  grip(p,'b',target(r['a'][0],-1,-1),u)
  grip(r,'a',target(p['n'],0,3),u)
  grip(r,'b',target(p['a'][0],0,0),u)
 for q in [p,r]:
  flat=q['h'][1]>=-12
  arms(q,flat)
  for k in 'cd':
   joint,foot=q[k]
   if foot[1]==0 and q['p'][1]<-12:
    planted(q,k,foot)
   elif flat or q['p'][1]>-13:
    if joint[1]>-5 and foot[1]>=-2:
     q[k][0][1]=min(-3,joint[1])
    elif foot[1]<-3 and not flat:
     q[k]=solve(q['p'],joint,foot,False,-1)
   q[k][0][1]=min(-3,q[k][0][1])
   q[k][1][1]=min(0,q[k][1][1])
 return p,x,r,y
