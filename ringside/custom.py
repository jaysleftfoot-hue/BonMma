"""Example career move. Change only the jab windup, preserving impact."""
from draw import fighter,Image
import json,copy
rig=json.load(open('BonRig.json'))
frames=rig['moves']['exchange/jab']['frames']
for corner in range(2):
 strip=Image.new('RGBA',(72*len(frames),64))
 for i,row in enumerate(frames):
  p,mode,layer=copy.deepcopy(rig['poses'][row[0]])
  drop=[0,1,2,3,4,4,2,0][i//2] if i<16 else 0
  p['b'][1][1]+=drop
  p['b'][0][1]+=drop//2
  strip.paste(fighter(p,mode,corner,False,layer),(i*72,0))
 strip.save('career-jab-'+str(corner)+'.png')
