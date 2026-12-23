from subs import *
from joints import solve
from constraints import tune,limit
# Each track follows a fighter, in their own right-facing coordinates.
def basepair(clip):
 i,x,r,y,_=seq[clip][-1]
 return [cells[i][0],x,cells[r][0],y]
top=basepair('hold');cross=basepair('pin');mounted=basepair('mount');rear=basepair('neck')
start=basepair('tieup')
S=poses['stand'];idle=[S,-15,S,15]
def swap(t):
 a,x,b,y=t;return [b,-y,a,-x]
def change(t,a=None,b=None,x=None,y=None):
 return [a or t[0],t[1] if x is None else x,b or t[2],t[3] if y is None else y]
def mod(src,**kw):return dict(src,**kw)
def shift(p,dx,dy):
 q=deepcopy(p)
 for k in 'hn':q[k]=[p[k][0]+dx,p[k][1]+dy]
 for k in 'ab':q[k]=[[x+dx,y+dy] for x,y in p[k]]
 return q
def target(p,k,dx=0,dy=0):return [p[k][0]+dx,p[k][1]+dy]
data={};lookup={};pieces=[]
def save(p,n,layer=None):
 sig=(str(p),n,layer)
 if sig not in lookup:lookup[sig]=len(pieces);pieces.append((p,n,layer))
 return lookup[sig]
def clip(name,keys,overlay=None,reverse=False,count=41):
 frames=[]
 for j in range(count):
  t=j*20/(count-1)
  for (lo,a),(hi,b) in zip(keys,keys[1:]):
   if t<=hi:break
  z=(t-lo)/(hi-lo);p,x,q,y=mix(a,b,z*(.42+.58*z*(3-2*z)))
  def fix(p):
   n='bottom' if p['h'][1]>=-11 else 'seated' if p['h'][0]<p['n'][0]-2 else 'stand'
   if n=='bottom' and p['h'][0]>0:n='out'
   for k in 'ab':
    origin=target(p,'n',(3 if k=='a' else 0) if n in ('bottom','out') else -3 if k=='a' else 2,0 if n in ('bottom','out') else 2)
    e,f=p[k]
    if math.dist(origin,f)>20:e,f=solve(origin,e,f)
    e[1]=min(-3,e[1]);f[1]=min(-3,f[1]);p[k]=[e,f]
   return n
  tune(name,t,p,x,q,y)
  u=fix(p);v=fix(q)
  for pose0,mode0 in ((p,u),(q,v)):limit(pose0,mode0)
  front=reverse(t) if callable(reverse) else reverse
  layer=overlay(t) if callable(overlay) else overlay
  extra=save(p,u,layer) if layer and front else save(q,v,layer) if layer else -1
  frames.append([save(p,u),x,save(q,v),y,extra,int(front)])
 data[name]=frames
def action(n,base,load,hit,recoil,layer=None,front=False):
 clip(n,[(0,base),(5,load),(8,hit),(10,recoil),(14,load),(20,base)],layer,front)
def combo(p):return mod(p,h=[-3,-39],n=[-2,-32],a=[[-6,-24],[0,-30]],b=[[4,-25],[8,-32]])
for n,load,hit,x in [
 ('jab',shift(S,-1,1),mod(S,h=[6,-40],n=[4,-33],b=[[15,-34],[25,-37]]),-14),
 ('cross',mod(S,h=[0,-39],n=[-2,-32],a=[[-8,-26],[-1,-34]]),mod(S,h=[8,-39],n=[7,-33],a=[[14,-34],[24,-37]],b=[[6,-26],[12,-33]]),-13),
 ('hook',mod(S,h=[2,-38],n=[0,-32],a=[[-6,-30],[0,-35]]),mod(S,h=[6,-38],n=[6,-32],a=[[14,-30],[21,-38]],b=[[9,-24],[13,-34]]),-10)]:
 action(n,idle,change(idle,load),change(idle,hit,x=x),change(idle,hit,combo(S),x=x))
for n,pose in [('block',poses['block']),('circle',mod(shift(S,-4,2),c=[[-9,-9],[-13,0]],d=[[4,-10],[4,0]])),('sprawl',sprawl)]:
 clip(n,[(0,idle),(5,change(idle,pose)),(12,change(idle,shift(pose,1,1))),(20,idle)])
a,_,b,_=start
for n,l,h,r in [
 ('knee',shift(a,-3,-1),mod(a,d=[[14,-23],[8,-13]],a=[[9,-29],[17,-34]]),shift(b,2,5)),
 ('dirty',mod(a,a=[[-4,-24],[4,-26]]),mod(a,a=[[6,-25],[14,-36]]),shift(b,-4,1)),
 ('elbow',mod(a,a=[[-5,-30],[2,-37]]),mod(a,n=[6,-33],a=[[14,-37],[6,-42]]),shift(b,-5,2))]:
 action(n,start,change(start,l),change(start,h),change(start,h,r),None)
for n,p in [('blockC',poses['block']),('sprawlC',dip)]:
 action(n,start,change(start,shift(a,-2,1)),change(start,p),change(start,p,shift(b,1,1)))
for pos,z in [('guard',top),('side',cross),('mount',mounted),('back',rear)]:
 a,x,b,y=z;backpos=pos=='back';dist=y-x
 front=backpos;layer='arm' if front else ('leg' if pos=='guard' else None)
 face=[dist-b['h'][0],b['h'][1]]
 cocked=mod(a,a=[[-2,-26],[4,-34]]) if not front else mod(a,a=[[-8,-24],[-4,-30]])
 punch=mod(shift(a,2,3),a=[[(face[0]+a['n'][0])//2,-14 if not front else -23],[face[0]-2,face[1]-1]])
 if not front:
  punch=mod(punch,n=[max(8,face[0]-15),-17],h=[max(11,face[0]-12),-22])
 cover=mod(b,a=[[b['h'][0]+7,b['h'][1]-4],target(b,'h',3,-8)],b=[[b['h'][0]+8,b['h'][1]-6],target(b,'h',6,-6)])
 recoil=mod(b,h=target(b,'h',-2,1))
 if pos in ['guard','back','side']:action('gnp'+pos,z,change(z,cocked),change(z,punch),change(z,punch,recoil),layer,front)
 if pos in ['guard','side']:
  elbow=mod(a,h=[face[0]-7,-16],n=[face[0]-10,-13],p=[max(2,face[0]-21),-9],a=[[face[0]-2,-8],[face[0]-7,-15]])
  action('gelbow'+pos,z,change(z,mod(a,a=[[9,-26],[3,-25]])),change(z,elbow),change(z,elbow,recoil),layer)
 if pos=='mount':
  two=mod(punch,b=[[14,-12],[18,-7]],a=[[2,-21],[6,-30]])
  clip('rain',[(0,z),(3,change(z,cocked)),(5,change(z,punch,recoil)),(8,change(z,a,cover)),(10,change(z,two,recoil)),(13,change(z,cocked)),(15,change(z,punch,cover)),(20,z)])
 jam=mod(a,a=[[8,-17],[15,-14]])
 parry=mod(cover,a=[[b['n'][0]+5,-12],[dist-13,-15]])
 action('jam'+pos,z,change(z,cocked,cover),change(z,jam,parry),change(z,shift(jam,-2,-1),parry),'armleg' if pos=='guard' else 'arm',front)
 push=shift(a,2,4) if not front else shift(a,2,1)
 grip=mod(b,a=[[b['n'][0]+8,b['n'][1]-3],[dist-a['a'][1][0],a['a'][1][1]]])
 for n,l,h,r in [('control',change(z,shift(a,-1,-1)),change(z,push,grip),change(z,shift(push,-1,1),grip)),('cover',change(z,b=grip),change(z,b=cover),change(z,push,cover)),('fightarm',change(z,b=cover),change(z,push,grip),change(z,a,shift(grip,1,-1)))]:
  action(n+pos,z,l,h,r,'arm' if pos!='guard' else 'armleg',front)
 if pos=='guard':
  up=mod(b,h=[-19,-10],n=[-13,-9],a=[[-7,-16],[-14,-20]])
  action('upelbow',z,change(z,low),change(z,land,up),change(z,shift(a,-4,-1),up),'armleg')
# Escapes, turnovers and get-ups: track the original top even if roles reverse.
squat=mod(dip,h=[5,-29],n=[3,-23],c=[[-9,-7],[-14,0]],d=[[7,-9],[9,0]])
kneel=mod(T,h=[3,-30],n=[1,-23],a=[[2,-15],[10,-20]],d=[[10,-12],[9,0]])
for pos,z in [('guard',top),('side',cross)]:
 clip('standup'+pos,[(0,z),(5,[kneel,-7,fall,4]),(10,[S,-14,sit,10]),(15,[S,-16,squat,15]),(20,idle)])
 clip('getup'+pos,[(0,z),(4,[low,-6,brace,2]),(9,[kneel,-11,sit,9]),(15,[squat,-14,dip,14]),(20,idle)])
for pos,z in [('side',cross),('mount',mounted)]:
 clip('reguard'+pos,[(0,z),(6,change(z,low,mod(F,c=[[1,-12],[9,-5]],p=[0,-8]))),(12,[kneel,-6,brace,4]),(20,top)],lambda t:'leg' if t>=9 else None)
rise=mod(G,p=[-2,-11],c=[[5,-13],[12,-1]],d=[[6,-12],[16,-1]])
roll=mod(sit,h=[-9,-18],n=[-6,-13],a=[[1,-9],[9,-5]])
for n,z in [('bridge',mounted),('sweep',top)]:
 clip(n,[(0,z),(5,[low,0,rise if n=='bridge' else brace,1]),(8,[drive,-4,roll,0]),(13,[roll,0,drive,2]),(16,[fall,0,low,4]),(20,swap(top))],lambda t:'leg' if t>16 else None,lambda t:t>=11)
clip('turnin',[(0,rear),(6,[B,-10,sit,1]),(11,[kneel,-7,fall,2]),(16,[low,-6,brace,1]),(20,top)],lambda t:'leg' if t>12 else None,lambda t:t<7)
clip('down',[(0,idle),(4,[S,-14,combo(S),15]),(10,[dip,-10,sit,6]),(15,[drive,-6,fall,2]),(20,top)])
out=deepcopy(poses['out'])
clip('ko',[(0,idle),(3,[S,-15,combo(S),15]),(7,[S,-16,tilt,11]),(10,[S,-17,sit,9]),(13,[S,-17,fall,8]),(15,[S,-17,out,8]),(20,[poses['win'],-17,out,8])])
clip('win',[(0,idle),(6,[poses['win'],-15,dip,15]),(13,[shift(poses['win'],1,1),-15,dip,15]),(20,[poses['win'],-15,dip,15])])
exec(open('newmoves.py').read())
if os.getenv('RIG_EXPORT'):
 json.dump(data,open('extra.json','w'))
 json.dump(pieces,open('exchanges.bones.json','w'))
 raise SystemExit
print(len(data),len(pieces),flush=True)
json.dump(data,open('extra.json','w'))
# Red-corner source cells. Blue and alternative skin palettes baked in separate indexed sheets.
for h in range(2):
 atlas=Image.new('RGBA',(72*32,64*((len(pieces)+31)//32)))
 for i,(p,n,ly) in enumerate(pieces):
  f=fighter(p,n,0,h,ly);l,t,r,b=f.getbbox()
  if l==0 or t==0 or r==72 or b==64:print('edge',i,p,flush=True)
  atlas.paste(f,(i%32*72,i//32*64))
 atlas.save('extra'+str(h)+'.png')
