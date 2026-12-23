from PIL import Image,ImageDraw
import random,json,math,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
poses=json.load(open('poses.json'))
def canvas(w,h,b=None):
 global im,d
 im=Image.new('RGBA',(w,h),b)
 d=ImageDraw.Draw(im)
from functools import lru_cache
@lru_cache(None)
def color(c):return tuple(bytes.fromhex(c))+(255,)
def box(x,y,w,h,c):
 if w==h==1:
  if 0<=x<im.width and 0<=y<im.height:im.putpixel((x,y),color(c))
 else:d.rectangle((x,y,x+w-1,y+h-1),'#'+c)
def line(a,b,c):d.line([a,b],'#'+c)
def cage():
 canvas(180,84,'#090e27')
 random.seed(88)
 for x in [12,43,90,137,168]:
  for r,c in [(23,'10193f'),(17,'18275a'),(11,'223571')]:
   d.polygon([(x-5,3),(x+5,3),(x+r,39),(x-r,39)],'#'+c)
  box(x-9,1,19,5,'3048a2')
  for i in range(-7,8,4):
   box(x+i,2,3,3,'91dfff');box(x+i,2,3,2,'f7ffff')
 for y in [15,23,31,40,49,56]:
  for x in range(-3,181,6):
   a=x+random.randrange(3);b=y+random.randrange(4)
   box(a-2,b+3,7,5,'101738');box(a,b,3,4,'101738');box(a,b,2,1,random.choice(['344685','253463','1e3059']))
   if random.random()<.085:box(a,b,1,1,'8fcaff')
 for i in range(-60,240,8):
  for j in range(21,59):
   for s in [-1,1]:box(i+s*j,j,1,1,'29396b')
 for y in [17,58]:
  box(0,y,180,5,'080e28');box(0,y+1,180,2,'22347a');box(0,y,180,1,'617de3')
 box(0,62,180,22,'dfe6ff');box(0,62,180,2,'a5b3ea')
 for s,colors in [(1,['671739','ce2545','ff5052']),(-1,['142d7b','156abb','42caff'])]:
  X=lambda x:x if s==1 else 179-x
  for i in range(34):
   y=18-i//6
   box(X(i),y,1,5,'0a112c');box(X(i),y,1,2,colors[1]);box(X(i),y,1,1,colors[2])
   box(X(i),60+i//4,1,5,'121c46');box(X(i),63+i//4,1,1,'4c60a3')
   box(X(i),65+i//4,1,3,'b9c5f7')
  for x,y in [(32,13),(7,15)]:
   for i,c in enumerate(['080e22',*colors,colors[1],'151939','080e22']):
    box(X(x+i),y,1,(51 if x==32 else 55),c)
   for j in range(25,52,9):
    for k in range(3):box(X(x+2+k),j+k,1,3,'ffe19a' if x==7 else '121938')
  for i in range(45):
   box(X(i+11),83-i//3,1,2,'b0beef')
   box(X(i+15),83-i//3,1,1,'c1ccf6')
 box(55,69,70,1,'b0beef')
 return im
def mid(a,b,t):return tuple(round(x+(y-x)*t) for x,y in zip(a,b))
def move(a,x,y):return a[0]+x,a[1]+y
def stamp(a,rows):
 for j,row in enumerate(rows.split()):
  for i,k in enumerate(row):
   if k!='.':box(a[0]+i,a[1]+j,1,1,C[k])
@lru_cache(4096)
def dot(w,edge,far,palette):
 size=int(w);o=Image.new('RGBA',(size*2+1,size*2+1))
 for v in range(-size,size+1):
  for u in range(-size,size+1):
   if u*u+v*v<=w*w:
    f=(v-.43*u)/w
    o.putpixel((size+u,size+v),color(palette[0 if edge else 1+sum(f<z for z in [.64,.18,-.57])]))
 return o
def tube(a,b,r,s,far=False):
 n=max(1,*[abs(x-y) for x,y in zip(a,b)])
 palette=tuple(C[c] for c in ('kdsmt' if far else 'ksmth'))
 for edge in (1,0):
  for i in range(n+1):
   x,y=mid(a,b,i/n);w=r+(s-r)*i/n+edge
   o=dot(w,edge,far,palette)
   im.paste(o,(x-int(w),y-int(w)),o)
def fighter(p,name,blue,heavy=False,layer=None,dom=False):
 global C
 C=dict(zip('kds mthabwrgl'.replace(' ',''),('100f21','542537','904337','c46b45','e49660','ffca89','2a1a21','593739','ffefcc',*(('143578','217ddd','50caff') if blue else ('821835','e92641','ff6460')))))
 if heavy:C.update(d='803d3c',s='bd6b4b',m='df9462',t='f0bf95',h='ffdeb1',a='a45f21',b='f6cc58')
 if dom:
  C.update(d='70353c',s='aa5346',m='d98166',t='f0a780',h='ffcf9c',a='281d22',b='58413a',e='48485b',v='a5d7ec',z='ff424c',j='76343b')
 canvas(72,64)
 pt=lambda a:move(a,36,58)
 H,N,P=[pt(p[k]) for k in 'hnp']
 prone=name in ('flat','bottom','out')
 S=move(N,0,2 if not prone else 0)
 def arm(k,far):
  E,F=map(pt,p[k]);A=move(S,(0 if far else 3) if prone else (2 if far else -3),0)
  tube(A,E,3.75 if heavy else 3.15,2.15,far);tube(E,F,2.4,1.7,far)
  W=mid(E,F,.69);box(W[0]-2,W[1]-1,5,3,C['k']);box(W[0]-1,W[1]-1,3,1,C['w'])
  stamp(move(F,-3,-3),'.kkkkk. kllglgk klggggk krgggrk krrkrkk .kkkkk.')
 def leg(k,far):
  K,F=map(pt,p[k]);B=move(F,0,-2) if F[1]>=56 else F
  tube(P,K,4.1 if heavy else 3.5,2.4,far);tube(K,B,2.5,1.55,far)
  if F[1]>=56 and K[1]>=53 and F[0]<K[0]:
   stamp(move(B,-5,-1),'....ktk. ..kkmtk. kttmssk. kkkkkkk.')
  elif F[1]>=56:
   stamp(move(B,-2,-1),'kttk.... ksmtkkk. ksmttttk kkkkkkkk')
  else:
   dx,dy=B[0]-K[0],B[1]-K[1]
   if dy<0 and dx>3:tip=move(B,3,-2 if dy<-3 else 0)
   elif dx<0 and abs(dx)>abs(dy):tip=move(B,-3,1)
   elif name in ('flat','bottom','out'):tip=move(B,1,-3)
   else:tip=move(B,3,min(1,56-B[1]))
   tube(B,tip,1.55,1)
  A=mid(P,K,.68)
  tube(P,A,4,3.5,True)
  for i in range(8):
   x,y=mid(P,A,i/7)
   stamp((x-3,y-3),'..rrr.. .rgggr. rglgggr rgggggr rrgggrr .rrrrr.')
  x,y=A
  if not far:
   line((x-2,y-2),(x+1,y+2),C['w']);line((x,y-2),(x+2,y+1),C['k'])
 if layer:
  if 'leg' in layer:leg('c',False)
  if 'arm' in layer:arm('a',False)
  return im
 arm('b',True);leg('d',True)
 tube(S,P,6.85 if heavy else 5.85,5 if heavy else 4.1);tube(N,H,3.7 if heavy else 2.6,2.5)
 if not prone:
  stamp(move(S,-3,-1),'ttthhttth tmttttttt smmmmsmmm ssmtmstmt .smtmstt. .ssmmsmm.')
 leg('c',False)
 if not prone:stamp(move(P,-5,-3),'kkkkkkkkkkk krrgggglllk kkkkwwwkkkk .rrggrgggr.')
 face='..kkkkkk... .kbbbbbak.. kaaaaaaaak. kaaaaaaaak. kaaaamtttk. kadsmtthhk. kamsmtkkkk. .ksmsttwkk. ..kdmmtthtk ...kdsmmkk. ....kaamtk. .....kkkk.'
 if heavy:face='.kkk.kkk... kbbbbbbbk.. kbaaaabbak. kaaaaaaaak. kassmttttk. kamsmtthhk. kamsmtkkkk. .ksmsttwkk. ..kammadmtk ...kaaamkk. ...kaaaabk. ....kkkkk..'
 if name in ("seated",):face=" ".join(row[::-1] for row in face.split())
 if prone:

  # Face up, chin toward the collarbone. The crown stays on the left.
  face="....k...... ...ktk.kk.. .kkhtkkthk. kabttkwttkk kaamtkkmmmk kaamttssmsk kaaadmtmdk. kaaaasmkk.. .kaaaak.... ..kkkk....."
  if heavy:face=face.replace("kaamt","kbbmt").replace("kaaaas","kbbbas")
  if name=="out":face=face.replace("kwt","kkt")
 if dom:
  # Sculpted waves, black frames and red-trimmed headset, painted on the head layer.
  rows=[
   '....kkkk.kk.....',
   '...kebbaabbkk...',
   '..kzabaaaaaabk..',
   '.kzaaaaamtaaakk.',
   '.kzaamttthhhhk..',
   '.kkakkkkkkthkkk.',
   'keekkvwktkkkvwkk',
   'kzekktwktktktwkk',
   'kzekmkkkkkthkkk.',
   'kkekmtttthtthhhk',
   '.kkksmtttttssmk.',
   '...kdsmttjjjjk..',
   '....kdsmmtttmk..',
   '.....kkkkkkkk...']
  assert all(len(row)==16 for row in rows)
  if name=='dom_portrait':
   canvas(16,14)
   stamp((0,0),' '.join(rows))
   return im
  if prone:
   rows=[''.join(row) for row in zip(*rows)][::-1]
   stamp(move(H,-7,-10),' '.join(rows))
  else:
   if name=='seated':rows=[r[::-1] for r in rows]
   stamp(move(H,-8,-9),' '.join(rows))
 else:stamp(move(H,-5,-5 if prone else -6),face)
 arm('a',False)
 return im
if __name__=='__main__':
 cage().convert('RGB').save('../game/art/cage.png')
 sheet=Image.new('RGBA',(1512,128))
 for b in range(2):
  for i,(name,p) in enumerate(poses.items()):sheet.paste(fighter(p,name,b),(72*i,64*b))
 sheet.save('../game/art/vance.png')
