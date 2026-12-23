"""Export joint animation tracks independent of the renderer and fighter IDs."""
import os,sys,subprocess,json
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
def read(name):return json.loads(Path(name+'.json').read_text())
out={'version':1,'anchor':[36,58],'size':[72,64],'poses':[],'moves':{}}
index={}
def pose(row):
 key=json.dumps(row,sort_keys=True)
 if key not in index:
  index[key]=len(index);out['poses'].append(row)
 return index[key]
def load(file):
 subprocess.run([sys.executable,file+'.py'],env=dict(os.environ,RIG_EXPORT='1'),check=True)
 rows=read(file+'.bones');Path(file+'.bones.json').unlink()
 return rows
for group,module,source in [('exchange','exchanges','extra'),('grab','grabs','grab'),('sub','subs','sub')]:
 cells=load(module)
 for name,clip in read(source).items():
  track=[]
  for j,row in enumerate(clip['frames'] if group=='sub' else clip):
   a,x,b,y,z=row[:5]
   rev=bool(row[5]) if len(row)>5 else name in ('rnc','neck') or (name=='takeback' and j>17)
   track.append([pose(cells[a]),x,pose(cells[b]),y,pose(cells[z]) if z>=0 else -1,int(rev)])
  out['moves'][group+'/'+name]={'frames':track}
cells=load('rig');db=read('clips')
for i,name in enumerate(['punch','bodyPunch','lowKick','bodyKick','highKick','idle']):
 variants={}
 for h,body in enumerate(['standard','heavy']):
  def ids(k):return [pose(cells[j]) for j in db[str(h)+'0'+k]]
  variants[body]=list(zip(ids('idle' if i==5 else str(i)),ids('idle' if i==5 else 'r'+str(i))))
 out['moves']['strike/'+name]=variants
Path('BonRig.json').write_text(json.dumps(out,separators=(',',':')))
print(len(out['moves']),'tracks,',len(index),'joint poses')
