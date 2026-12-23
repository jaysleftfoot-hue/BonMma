from draw import *
from copy import deepcopy
from joints import solve
exec(open('grabs.py').read().split('print(len')[0])
# Coordinates use a common fight plane, top athlete on the left.
def world(p,x=0,s=1):
 def pt(q):return [pt(v) for v in q] if type(q[0])==list else [x+s*q[0],q[1]]
 return {k:pt(q) for k,q in p.items()}
def base(n):
 i,x,j,y,_=seq[n][-1]
 return [world(cells[i][0],x),world(cells[j][0],y,-1)]
guard=base('hold');mount=base('mount');side=base('pin');back=base('neck')
P,Q=guard;A,Z=side
def pose(src,**kw):return dict(src,**kw)
def bent(p,x,y):return pose(p,h=[x+5,y-4],n=[x,y])
def pair(p,q):return [p,q]
catalog={}
def add(k,title,pos,bot,mid,end,focus,over):
 catalog[k]=dict(title=title,pos=pos,bot=bot,focus=focus,over=over)
 start=dict(Guard=guard,Mount=mount,Side=side,Back=back)[pos]
 keys[k]=[start,mid,end]
keys={}
# Armbar across the torso. Defending elbow tracks the hips.
bar=pose(A,h=[-11,-15],n=[-6,-10],p=[7,-5],a=[[0,-17],[5,-12]],b=[[0,-6],[6,-9]],c=[[15,-10],[24,-9]],d=[[11,-13],[19,-17]])
add('armbarT','Armbar','Mount',0,
 [pose(A,h=[3,-27],n=[6,-20],p=[7,-7],a=[[1,-13],[9,-12]],c=[[15,-16],[22,-12]]),pose(Z,a=[[13,-13],[5,-17]])],
 [bar,pose(Z,a=[[9,-8],[1,-12]],b=[[14,-12],[7,-16]])],'a0','arm')
add('armtriangle','Arm triangle','Mount',0,
 [pose(A,a=[[13,-12],[22,-10]],b=[[15,-12],[21,-6]]),pose(Z,a=[[21,-11],[18,-19]])],
 [pose(A,h=[23,-14],n=[17,-12],p=[4,-8],a=[[16,-4],[23,-5]],b=[[22,-8],[18,-6]],c=[[-5,-6],[-15,-2]]),pose(Z,a=[[23,-10],[17,-15]],b=[[12,-11],[18,-14]])],'neck','arm')
add('kimura','Kimura','Side',0,
 [pose(A,h=[9,-23],a=[[3,-10],[9,-7]],b=[[14,-14],[10,-8]]),pose(Z,a=[[10,-12],[3,-9]])],
 [pose(A,h=[6,-21],n=[4,-15],p=[-4,-9],a=[[-4,-8],[4,-4]],b=[[13,-11],[6,-6]]),pose(Z,a=[[10,-12],[4,-4]],c=[[-9,-10],[-16,-1]])],'shoulder','arm')
add('americana','Americana','Side',0,
 [pose(A,h=[17,-20],n=[12,-17],a=[[14,-10],[21,-9]]),pose(Z,a=[[17,-14],[24,-11]])],
 [pose(A,h=[17,-18],n=[13,-14],a=[[17,-7],[25,-5]],b=[[22,-15],[24,-7]]),pose(Z,a=[[17,-13],[25,-5]],b=[[10,-11],[15,-17]])],'a0','arm')
add('rnc','Rear naked choke','Back',0,
 [pose(back[0],a=[[1,-10],[10,-17]]),pose(back[1],a=[[11,-11],[4,-15]])],
 [pose(back[0],h=[-11,-27],n=[-12,-20],a=[[-6,-16],[4,-18]],b=[[-3,-24],[3,-22]],c=[[-5,-13],[5,-9]]),pose(back[1],h=[0,-22],n=[0,-16],a=[[8,-12],[1,-18]],b=[[6,-9],[3,-16]])],'neck','arm')
legs=pose(P,p=[-6,-6],n=[-14,-18],h=[-15,-25],a=[[-8,-13],[-15,-10]],b=[[-7,-17],[-12,-12]],c=[[1,-14],[10,-8]],d=[[4,-7],[11,-3]])
add('ankle','Straight ankle lock','Guard',0,
 [pose(P,a=[[-6,-15],[-12,-13]],p=[-5,-8]),pose(Q,c=[[-8,-13],[-14,-16]])],
 [legs,pose(Q,c=[[-7,-8],[-16,-13]],d=[[4,-14],[-4,-17]],a=[[11,-14],[5,-12]])],'c1','leg')
add('kneebar','Kneebar','Guard',0,
 [pose(P,h=[-4,-27],n=[-5,-20],a=[[-10,-12],[-16,-14]],p=[-4,-9]),pose(Q,c=[[-6,-13],[-15,-15]])],
 [pose(legs,h=[-26,-11],n=[-19,-9],p=[-5,-5],a=[[-22,-17],[-16,-16]],b=[[-13,-17],[-17,-14]],c=[[3,-11],[11,-6]],d=[[3,-6],[13,-3]]),pose(Q,c=[[-8,-10],[-17,-15]],d=[[7,-12],[-2,-18]])],'c0','leg')
add('triangle','Triangle choke','Guard',1,
 [pose(P,h=[7,-22],n=[4,-17]),pose(Q,c=[[1,-16],[10,-23]],d=[[-8,-11],[-2,-20]])],
 [pose(P,h=[5,-17],n=[1,-15],a=[[6,-10],[13,-9]]),pose(Q,c=[[6,-15],[-4,-20]],d=[[-7,-11],[-3,-21]],a=[[12,-14],[5,-18]])],'neck','legarm')
add('guillotine','Guillotine','Guard',1,
 [pose(P,h=[11,-19],n=[6,-16]),pose(Q,h=[18,-16],n=[14,-11],a=[[10,-16],[5,-13]])],
 [pose(P,h=[10,-13],n=[5,-13],p=[-6,-8],a=[[4,-5],[13,-6]]),pose(Q,h=[16,-24],n=[13,-17],p=[3,-6],a=[[5,-17],[8,-9]],b=[[7,-12],[10,-8]],c=[[-5,-12],[-14,-10]])],'neck','armleg')
add('omoplata','Omoplata','Guard',1,
 [pose(P,h=[9,-15],n=[4,-14]),pose(Q,h=[19,-13],n=[15,-10],c=[[3,-16],[10,-19]])],
 [pose(P,h=[10,-6],n=[4,-8],p=[-9,-8],a=[[2,-15],[-6,-11]],b=[[12,-5],[20,-4]],c=[[-15,-4],[-24,-1]],d=[[-17,-7],[-26,-2]]),pose(Q,h=[16,-25],n=[16,-18],p=[9,-5],a=[[8,-13],[1,-10]],b=[[10,-11],[5,-12]],c=[[2,-13],[-7,-9]],d=[[1,-7],[-7,-5]])],'shoulder','armleg')
add('kimuraB','Kimura','Guard',1,
 [pose(P,h=[4,-18]),pose(Q,h=[17,-17],n=[13,-12],a=[[6,-12],[1,-7]])],
 [pose(P,h=[-2,-18],n=[-2,-12],a=[[5,-10],[0,-4]]),pose(Q,h=[12,-22],n=[11,-15],p=[3,-5],a=[[4,-14],[0,-5]],b=[[4,-10],[0,-5]],c=[[-6,-11],[-15,-9]])],'shoulder','armleg')
def sample(k,j):
 a,m,b=keys[k];t=min(1,j/18)
 if t<.45:p=mix(a,m,(t/.45)**1.25)
 else:
  z=(t-.45)/.55;p=mix(m,b,z*z*(3-2*z))
 if j>18:
  actor=p[catalog[k]['bot']]
  for key in ['h','n']:actor[key][1]+=round(math.sin((j-18)*math.pi/6)*1.5)
  actor['h'][1]=min(-6,actor['h'][1]);actor['n'][1]=min(-4,actor['n'][1])
  defender=p[1-catalog[k]['bot']]
  defender['b'][1][1]+=round(math.sin((j-18)*math.pi/3)*3)
 return p
def local(p,s):
 xs=[u[0] for u in [p['h'],p['n'],p['p'],*p['a'],*p['b'],*p['c'],*p['d']]];x=round((max(xs)+min(xs))/2)
 a=world(p,-s*x,s)
 mode='bottom' if a['h'][1]>=-11 and a['h'][0]<a['p'][0] else 'seated' if a['h'][1]<-11 and a['h'][0]<a['n'][0]-2 else 'stand'
 for k in 'ab':
  shoulder=[a['n'][0]+(-3 if k=='a' else 2),a['n'][1]+(0 if mode=='bottom' else 2)]
  if math.dist(shoulder,a[k][1])>20:a[k]=solve(shoulder,*a[k])
  a[k][1][1]=min(-3,a[k][1][1])
 return a,x,mode
if __name__=='__main__':
 cells=[];seen={}
 def store(p,n,layer=None):
  sig=str(p),n,layer
  if sig not in seen:seen[sig]=len(cells);cells.append((p,n,layer))
  return seen[sig]
 for k,v in catalog.items():
  v['frames']=[];track=[]
  for j in range(25):
   p,q=sample(k,j);a,x,n=local(p,1);b,y,m=local(q,-1)
   separate(a,x,b,y)
   track.append((a,x,b,y,n,m))
  frame_grips(track)
  for a,x,b,y,n,m in track:
   limit(a,n);limit(b,m)
   fore=store(a,n,'arm') if k=='rnc' else store(b,m,v['over'])
   v['frames'].append([store(a,n),x,store(b,m),y,fore])
 if os.getenv('RIG_EXPORT'):
  json.dump(catalog,open('sub.json','w'))
  json.dump(cells,open('subs.bones.json','w'))
  raise SystemExit
 print(len(cells),flush=True)
 json.dump(catalog,open('sub.json','w'))
 width=48
 out=Image.new('RGBA',(width*72,64*((len(cells)*4+width-1)//width)))
 for i,(p,n,l) in enumerate(cells):
  for h in range(2):
   for b in range(2):
    f=fighter(p,n,b,h,l);j=i*4+2*h+b
    x,y,r,t=f.getbbox()
    if x==0 or y==0 or r==72 or t==64:print('edge',i,n,p,flush=True)
    out.paste(f,(j%width*72,j//width*64))
 out.save('sub.png')
