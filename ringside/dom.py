"""Bake Dom's original pixel head and stockier silhouette onto the common rig."""
from draw import *
from pathlib import Path
import subprocess,sys
fighter(poses['stand'],'dom_portrait',0,True,dom=True).save('dom-face.png')
def load(file):
 subprocess.run([sys.executable,file+'.py'],env=dict(os.environ,RIG_EXPORT='1'),check=True)
 path=Path(file+'.bones.json')
 rows=json.loads(path.read_text());path.unlink()
 return rows
def bake(items,name,cols=32):
 sheet=Image.new('RGBA',(cols*72,64*((len(items)+cols-1)//cols)))
 for i,(p,n,l,corner) in enumerate(items):
  if p is None:continue
  f=fighter(p,n,corner,True,l,dom=True)
  sheet.paste(f,(i%cols*72,i//cols*64))
 sheet=sheet.convert('P',palette=Image.Palette.ADAPTIVE,colors=64,dither=Image.Dither.NONE)
 sheet.save('dom'+name+'.png',transparency=sheet.getpixel((0,0)))
 print(name,len(items),flush=True)
exec(open('grabs.py').read().split('for h in range(2):')[0])
bake([(p,n,None,c) for c in (0,1) for n,p in poses.items()],'',21)
bake([(*cell,c) for cell in cells for c in (0,1)],'-grab')
bake([(*cell,c) for cell in load('subs') for c in (0,1)],'-sub')
track=load('exchanges')
for c in (0,1):bake([(*cell,c) for cell in track],'-x'+str(c))
body=load('rig');clips=json.load(open('clips.json'))
ids={i:int(k[1]) for k,indices in clips.items() if k[0]=='1' for i in indices}
bake([(*cell,ids[i]) if i in ids else (None,None,None,None) for i,cell in enumerate(body)],'-strike')
