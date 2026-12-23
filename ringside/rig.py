from draw import *
from joints import arms
from functools import lru_cache
def vec(a,r):
 return (round(math.cos(math.radians(a))*r),round(math.sin(math.radians(a))*r))
def ik(p,f,r=11):
 x,y=f[0]-p[0],f[1]-p[1]
 l=math.hypot(x,y);d=math.sqrt(max(0,r*r-l*l/4))/l
 return (round(p[0]+x/2+y*d),round(p[1]+y/2-x*d))
def body(x=-1,y=-19,lean=9,guard=0,arm=None,kick=None,head=2):
 P=x,y;N=move(P,*vec(lean-90,15));H=move(N,head,-7)
 a=[move(N,-4,9),move(N,4,-1-guard)]
 b=[move(N,8,8),move(N,11,-2-guard)]
 if arm:
  e=move(move(N,2,2),*vec(arm[0],10))
  b=[e,move(e,*vec(arm[1],10))]
 def leg(f):return [ik(P,move(f,0,-2),10.6),f]
 d=leg((8,0))
 if kick:
  k=move(P,*vec(kick[0],12));d=[k,move(k,*vec(kick[1],11))]
 return dict(h=H,n=N,p=P,a=a,b=b,c=leg((-9,0)),d=d)
S=body()
def mix(a,b,t):
 if isinstance(a,dict):return {k:mix(a[k],b[k],t) for k in a}
 if isinstance(a,(tuple,list)):return [mix(x,y,t) for x,y in zip(a,b)]
 return round(a+(b-a)*t)
def sample(keys,t):
 for (i,a),(j,b) in zip(keys,keys[1:]):
  if i<=t<j:return mix(a,b,(t-i)/(j-i))
 return keys[-1][1]
names=['punch','bodyPunch','lowKick','bodyKick','highKick']
def strike(i,t):
 if i<2:
  ty=-20 if not i else -17
  full=(2,ty,21 if not i else 29,-15 if not i else 15,-17 if not i else 18)
  rest=(-1,-19,9,45,-73)
  wind=(-2,-18,3,67,-79)
  v=sample([(0,rest),(11,rest),(16,wind),(20,wind),(23,(1,ty,17,28,-55 if not i else -23)),(25,full),(30,full),(33,(1,ty,19,25,-48 if not i else -28)),(38,(-1,-18,14,54,-77)),(45,rest),(72,rest)],t)
  return body(*v[:3],arm=v[3:]) if 11<t<45 else S
 target=[(0,-19,0,16,25),(0,-21,-14,-13,-8),(-1,-22,-23,-45,-40)][i-2]
 rest=(-1,-19,9,57,76);load=(-3,-18,7,47,98)
 chamber=(-3,-21,target[2],target[3]-5,88)
 v=sample([(0,rest),(8,rest),(14,load),(18,load),(23,chamber),(25,(*target[:4],target[4]+52)),(27,target),(33,target),(36,(*target[:4],target[4]+58)),(41,chamber),(46,load),(54,rest),(72,rest)],t)
 if t<=8 or t>=54:return S
 p=body(*v[:3],kick=v[3:] if 18<t<46 else None)
 if 18<t<46:
  if p["d"][1][1]>-3:p["d"][1]=(p["d"][1][0],-2)
  n=p['n'];p['b']=[move(n,8,7),move(n,10,-3)]
 return p
def react(i,t):
 t-=25 if i<2 else 27
 block=False
 brace=body(-1,-19,6,5) if block else S
 recoil=[body(-2,-19,-12,0,head=-1),body(-4,-17,19),body(-4,-18,0),body(-4,-17,21),body(-4,-18,-19,0,head=-2)][i]
 if i==2:recoil['d']=[(4,-12),(3,-3)]
 return sample([(-30,S),(-10,S),(-3,brace),(2,brace),(5,recoil),(10,recoil),(16,mix(brace,recoil,.6)),(25,brace),(35,S),(80,S)],t)
from copy import deepcopy
from math import sin,pi
def pose(n,t,h):
 if n=='idle':p=deepcopy(S);w=1
 elif n.startswith('r'):p=react(int(n[1]),t);w=min(1,abs(t-30)/12)
 else:p=strike(int(n),t);w=min(1,abs(t-26)/14)
 p=deepcopy(p)
 z=t*pi/24
 dx=round(w*(1.7*sin(z)+.55*sin(2*z)))
 dy=round(w*(1.1*sin(2*z+.6)+.45*sin(z)))
 if h:dy+=2
 for k in ['h','n','p']:
  p[k]=move(p[k],dx+(h if k!='p' else 0),dy+(h if k!='p' else 0))
 for i,k in enumerate('ab'):
  e,f=p[k]
  p[k]=[move(e,dx,dy+round(w*sin(z+i))),move(f,dx+round(w*sin(z+i*2)),dy+round(w*1.6*sin(2*z+i+1)))]
 p['h']=move(p['h'],round(w*sin(z-.5)),round(w*.7*sin(z+1)))
 for k in 'cd':
  K,F=p[k]
  if F[1]==0:
   F=move(F,(-2 if k=='c' else 2)*h,0)
   p[k]=[ik(p['p'],move(F,0,-2),10.6),F]
 # Keep the rear ankle stationary as the torso drives forward.
 if n not in ('idle',) and not n.startswith('r'):
  i=int(n);fwd=round((3 if i==4 else 1)*max(0,min(1,(t-9)/12,(47-t)/12)))
  if fwd:
   for k in ('h','n','p'):p[k]=move(p[k],fwd,0)
   for k in 'ab':p[k]=[move(v,fwd,0) for v in p[k]]
   if i>=2 and 18<t<46:p['d']=[move(v,fwd,0) for v in p['d']]
   for k in 'cd':
    f=p[k][1]
    if f[1]==0:p[k]=[ik(p['p'],move(f,0,-2),11),f]
 arms(p)
 if n in ('0','1'):
  from constraints import setpoint
  setpoint(p,'b',1,[22,-38+2*h] if n=='0' else [23,-24+2*h],min(1,(t-20)/4,(35-t)/5))
 return p
jointRows=[];frames={};sprites=[];clips={}
for h in range(2):
 for b in range(2):
  for n in ['idle']+[prefix+str(i) for prefix in ('','r') for i in range(5)]:
   a=[];clips[str(h)+str(b)+n]=a
   for t in (range(48) if n=='idle' else range(6,55)):
    p=pose(n,t,h);key=(h,b,str(p))
    if key not in frames:
     frames[key]=len(sprites);jointRows.append((p,'highKick' if n=='4' else 'stand',None));sprites.append(None if os.getenv('RIG_EXPORT') else fighter(p,jointRows[-1][1],b,h))
    a.append(frames[key])
if os.getenv('RIG_EXPORT'):
 json.dump(clips,open('clips.json','w'))
 json.dump(jointRows,open('rig.bones.json','w'))
 raise SystemExit
atlas=Image.new('RGBA',(72*32,64*((len(sprites)+31)//32)))
for j,f in enumerate(sprites):atlas.paste(f,(72*(j%32),64*(j//32)))
for f in sprites:
 x,y,r,b=f.getbbox();assert 0<x<r<72 and 0<y<b<64,(x,y,r,b)
atlas.save('rig.png');json.dump(clips,open('clips.json','w'));print(atlas.size)
