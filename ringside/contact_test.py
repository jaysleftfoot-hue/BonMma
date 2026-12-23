"""Evaluate fighter-space joint tracks, independent of playback rate or skin color."""
from math import dist
from pathlib import Path
import sys,json
bank=json.loads((Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).with_name('BonRig.json')).read_text())
# Spins and throws move limbs faster than the basic exchanges
FAST={'exchange/'+k for k in 'backfist spinkick wheelkick calfkick flyknee superman questionkick teep suplex slam hiptoss blast anklepick single uppercut overhand liver onetwo legkick headkick crossupper jabover jab cross jab-body cross-body uppercut-body overhand-body onetwo-body crossupper-body jabover-body'.split()}
worstFast=0
results={};frames=0;worst=0;longest=0;peak=0;slips=0;touch={}
for key,move in bank['moves'].items():
 for variant in (['frames'] if 'frames' in move else ['standard','heavy']):
  prev=None
  for j,row in enumerate(move[variant]):
   frames+=1
   a,x,b,y=row[:4] if variant=='frames' else (row[0],-15,row[1],15)
   pts={}
   for i,(cell,off,sgn) in enumerate([(a,x,1),(b,y,-1)]):
    p,mode,_=bank['poses'][cell];flat=mode in ('flat','bottom','out')
    def world(pt):return [off+sgn*pt[0],pt[1]]
    for k in 'hnp':pts[i,k]=world(p[k])
    for k in 'abcd':
     elbow,f=p[k]
     o=p['p'] if k in 'cd' else [p['n'][0]+((3 if k=='a' else 0) if flat else (-3 if k=='a' else 2)),p['n'][1]+(0 if flat else 2)]
     longest=max(longest,dist(elbow,o),dist(elbow,f))
     pts[i,k+'0']=world(elbow);pts[i,k]=world(f)
   for name,s in [('heads',dist(pts[0,'h'],pts[1,'h'])),('gloves',min(dist(pts[i,k],pts[1-i,'h']) for i in range(2) for k in 'ab'))]:
    if s<(9 if name=='heads' else 4):results[name]=results.get(name,0)+1
   if prev:
    peak=max(peak,max(dist(pts[i,'h'],prev[i,'h']) for i in range(2)))
    step=max(dist(pts[k],prev[k]) for k in pts)
    if key in FAST:worstFast=max(worstFast,step)
    else:worst=max(worst,step)
    if key in ['exchange/jab','exchange/cross','exchange/hook']:
     slips+=sum(pts[0,k]!=prev[0,k] for k in 'cd')
   prev=pts
   if variant=='frames' and j==round(.4*(len(move[variant])-1)):
    hit={'jab':'b','cross':'a','hook':'a','dirty':'a','elbow':'a0','gnpguard':'a','gnpside':'a','gelbowguard':'a0','gelbowside':'a0','gnpback':'a','upelbow':'a0'}.get(key.split('/')[1])
    if hit:
     i=int(key=='exchange/upelbow')
     touch[key]=round(dist(pts[i,hit],pts[1-i,'h']),2)
print(len(bank['moves']),'tracks,',frames,'samples. Intrusions',results,'foot slips',slips,'peak head step',round(peak,1),'peak joint step',round(worst,1),'longest segment',round(longest,1))
print('Contact distances',touch)
if len(sys.argv)==1:
 assert not results and not slips and peak<8 and worst<11 and worstFast<15 and longest<=15
 assert all(4<=v<=8 for v in touch.values())
