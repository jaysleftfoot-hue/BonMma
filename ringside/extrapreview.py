from PIL import Image,ImageDraw
import json,os
os.chdir(os.path.dirname(__file__))
db=json.load(open('extra.json'))
sheets=[Image.open(n).convert('RGBA') for n in ('vance-x0.png','brusk-x1.png')]
bg=Image.open('../local/game/art/cage.png').convert('RGBA').crop((34,2,146,84))
def scene(n,j,corner=0):
 o=bg.copy();p,x,q,y,z,rev=db[n][j]
 actors=[(q,y,1-corner),(p,x,corner)]
 if rev:actors.reverse()
 if z>=0:actors.append((z,*actors[0][1:]))
 for m,(cell,offset,b) in enumerate(actors):
  u=72*(cell%32);v=64*(cell//32)
  f=sheets[b].crop((u,v,u+72,v+64));X=56+offset*(1-2*corner)
  if b:f=f.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
  if m<2:ImageDraw.Draw(o).ellipse((X-13,74,X+13,77),'#9ba9c2')
  o.alpha_composite(f,(X-36,16))
 return o
if __name__=='__main__':
 ns=['gnpguard','gelbowguard','coverguard','rain','upelbow','sweep','turnin','getupguard','knee','elbow','ko']
 out=Image.new('RGB',(78*6,55*len(ns)))
 for i,n in enumerate(ns):
  for j,t in enumerate([0,10,16,20,28,40]):out.paste(scene(n,t).crop((17,24,95,79)),(78*j,55*i))
 out.resize((936,110*len(ns)),0).save('../exproof.png')
