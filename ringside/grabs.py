from draw import *
from constraints import separate,frame_grips,limit
from contact import contact as adjust
from copy import deepcopy
def mirror(q):
 return [mirror(v) for v in q] if isinstance(q[0],list) else [-q[0],q[1]]
for n in ['bottom','flat','top','topPunch']:
 poses[n]={k:mirror(q) for k,q in poses[n].items()}
for n in ['bottom','flat']:
 poses[n]['h']=[-22,-6]
poses['top']['a']=[[10,-16],[17,-10]]
poses['topPunch']['a']=[[13,-17],[21,-8]]
def key(h,n,p,a,b,c,d):
 return dict(h=h,n=n,p=p,a=a,b=b,c=c,d=d)
S=poses['stand'];C=poses['clinch'];T=poses['top'];G=poses['bottom'];F=poses['flat'];B=poses['behind'];D=poses['seated']
G['c']=[[1,-14],[10,-12]]
G['d']=[[5,-13],[13,-13]]
reach=dict(S,h=[6,-37],n=[3,-31],p=[-1,-17],a=[[6,-24],[15,-30]],b=[[12,-30],[21,-34]],d=[[9,-9],[10,0]])
wrap=dict(C,h=[7,-37],n=[3,-31],p=[-2,-17],a=[[10,-25],[17,-28]],b=[[9,-32],[17,-36]])
post=dict(S,h=[0,-40],n=[0,-33],a=[[7,-28],[16,-34]],b=[[10,-31],[18,-32]])
dip=dict(poses['crouch'],a=[[6,-17],[15,-14]],b=[[11,-21],[18,-17]])
shot=dict(poses['shoot'],a=[[13,-10],[21,-9]],b=[[16,-16],[22,-13]])
clasp=dict(shot,h=[14,-22],a=[[14,-9],[21,-12]],b=[[16,-15],[19,-18]],c=[[-9,-4],[-16,0]])
sprawl=key([12,-26],[7,-22],[-6,-16],[[12,-17],[16,-22]],[[14,-18],[19,-21]],[[-15,-10],[-22,0]],[[-4,-7],[-11,0]])
frame=dict(C,h=[2,-37],n=[1,-31],a=[[9,-24],[13,-19]],b=[[8,-25],[15,-21]])
hook=dict(wrap,d=[[9,-11],[17,-4]],a=[[9,-27],[14,-32]])
drive=key([11,-29],[7,-23],[-4,-14],[[10,-15],[17,-17]],[[14,-19],[17,-21]],[[-8,-6],[-17,0]],[[6,-8],[8,0]])
tilt=key([-6,-37],[-4,-30],[1,-16],[[3,-23],[11,-24]],[[4,-26],[12,-26]],[[8,-11],[14,-8]],[[8,-17],[16,-13]])
sit=key([-15,-24],[-11,-19],[-1,-8],[[-2,-17],[6,-20]],[[-3,-15],[5,-16]],[[7,-14],[14,-7]],[[7,-16],[13,-12]])
fall=key([-20,-14],[-14,-11],[-1,-5],[[-8,-17],[0,-20]],[[-6,-15],[2,-17]],[[3,-17],[13,-15]],[[6,-14],[14,-12]])
land=dict(T,h=[16,-18],n=[11,-15],p=[-2,-9],a=[[12,-8],[20,-5]],b=[[15,-12],[21,-7]])
low=dict(T,h=[14,-20],n=[9,-17],a=[[12,-10],[20,-8]],b=[[14,-14],[19,-9]])
brace=dict(G,a=[[-12,-14],[-5,-17]],b=[[-10,-11],[-4,-15]])
press=dict(B,h=[3,-27],n=[0,-20],a=[[9,-14],[14,-20]],b=[[8,-19],[11,-22]])
hand=dict(D,a=[[-15,-13],[-9,-19]],b=[[-13,-11],[-12,-19]])
def mix(a,b,t):
 if isinstance(a,dict):return {k:mix(a[k],b[k],t) for k in a}
 if isinstance(a,list):return [mix(x,y,t) for x,y in zip(a,b)]
 return round(a+(b-a)*t)
# Both actors use local coordinates, with the second mirrored at display time.
stand=[S,-19,S,19];tie=[C,-10,C,10];lock=[wrap,-11,frame,10];start=[dip,-17,S,17];contact=[shot,-12,frame,11];lift=[drive,-7,tilt,9];seated=[drive,-6,sit,5];impact=[land,-5,G,0];guard=[T,-5,G,0];side=[T,0,F,0];back=[B,-6,D,-6]
moves={
'tieup':[stand,[reach,-16,post,17],[reach,-12,post,13],lock,[wrap,-8,C,12],tie],
'denied':[stand,[reach,-16,S,18],[reach,-12,post,15],[dip,-16,post,16],stand],
'takedown':[stand,start,contact,[clasp,-10,frame,10],lift,seated,[low,-5,fall,2],impact,[low,-5,brace,0],guard],
'stuffed':[stand,start,contact,[shot,-13,sprawl,14],[clasp,-14,sprawl,16],[dip,-17,post,18],stand],
'trip':[tie,lock,[hook,-11,C,10],[hook,-9,tilt,10],seated,[low,-3,fall,1],[land,0,F,0],side],
'balance':[tie,lock,[hook,-11,frame,11],[wrap,-13,post,10],tie],
'pass':[guard,[low,-4,brace,0],[land,-2,mix(G,F,.55),0],side],
'mount':[side,[low,1,F,0],[land,3,F,0],[T,2,F,0]],
'hold':[guard,[low,-4,brace,0],[land,-4,brace,0],[low,-5,brace,0],guard],
'pin':[side,[low,0,F,0],[land,0,F,0],[low,0,F,0],side],
'neck':[back,[press,-6,hand,-6],[press,-7,hand,-8],back],
'takeback':[side,[low,0,F,0],[low,-3,fall,-1],[B,-6,sit,-5],back]}
cells=[];seen={};seq={}
def cell(p,n,layer=None):
 k=str(p),n,layer
 if k not in seen:seen[k]=len(cells);cells.append((p,n,layer))
 return seen[k]
for name,keys in moves.items():
 a=seq[name]=[];track=[]
 for j in range(25):
  q=j*(len(keys)-1)/24;i=min(int(q),len(keys)-2);p,x,r,y=mix(keys[i],keys[i+1],q-i)
  p,x,r,y=adjust(name,j,p,x,r,y)
  separate(p,x,r,y)
  track.append((p,x,r,y))
 # Smooth joint guides in world space. Grip and foot targets remain anchored.
 for sideIndex in (0,2):
  for k in 'abcd':
   for pt in (0,1):
    for axis in (0,1):
     def shift(j):return (1-sideIndex)*track[j][sideIndex+1] if axis==0 else 0
     line0=[v[sideIndex][k][pt][axis]+shift(j) for j,v in enumerate(track)]
     for _ in range(6):
      z=line0[:]
      for j in range(1,24):
       if pt and k in 'cd' and track[j][sideIndex][k][1][1]==0:continue
       if abs(z[j]-z[j-1])>3 or abs(z[j]-z[j+1])>3:
        line0[j]=(z[j-1]+2*z[j]+z[j+1])/4
     for j,v in enumerate(track):v[sideIndex][k][pt][axis]=round(line0[j]-shift(j))
 frame_grips(track)
 for j,(p,x,r,y) in enumerate(track):
  limit(p,"stand");limit(r,"bottom" if r["h"][1]>=-12 else "stand")
  overlay=-1
  seatedFront=name=='neck' or name=='takeback' and j>17
  if seatedFront:overlay=cell(p,'behind','arm')
  elif name in ('hold','pass') or name=='takedown' and j>=18:overlay=cell(r,'bottom','armleg' if name!='pass' or j<=11 else 'arm')
  elif name in ('mount','pin','takeback') or name=='trip' and j>=18:overlay=cell(r,'flat','arm')
  elif name in ('stuffed','takedown','trip','tieup','denied','balance'):overlay=cell(r,'stand','arm')
  a.append([cell(p,'behind' if name=='neck' else 'stand'),x,cell(r,'bottom' if r['h'][1]>=-12 else 'seated' if name=='neck' or (name=='takeback' and j>17) else 'stand'),y,overlay])
print(len(cells),flush=True)
if os.getenv('RIG_EXPORT'):
 json.dump(seq,open('grab.json','w'))
 json.dump(cells,open('grabs.bones.json','w'))
 raise SystemExit
for name,clip,idx in [('clinch','tieup',0),('bottom','hold',2),('top','hold',0),('flat','pin',2),('behind','neck',0),('seated','neck',2)]:
 poses[name]=cells[seq[clip][0 if name!='clinch' else -1][idx]][0]
for h in range(2):
 sheet=Image.new('RGBA',(1512,128))
 for b in range(2):
  for j,(n,p) in enumerate(poses.items()):sheet.paste(fighter(p,n,b,h),(72*j,64*b))
 sheet.save(['vance.png','brusk.png'][h])
atlas=Image.new('RGBA',(72*32,64*((len(cells)*4+31)//32)))
for i,(p,n,layer) in enumerate(cells):
 for h in range(2):
  for b in range(2):
   f=fighter(p,n,b,h,layer);j=i*4+h*2+b
   x,y,r,t=f.getbbox();assert x>0 and y>0 and r<72 and t<64,(i,n,p,x,y,r,t)
   atlas.paste(f,(j%32*72,j//32*64))
atlas.save('grab.png');json.dump(seq,open('grab.json','w'))
