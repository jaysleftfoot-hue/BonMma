from PIL import Image
import os,json
os.chdir(os.path.dirname(__file__))
def rgb(s):return tuple(bytes.fromhex(s))
def recolor(a,changes,path):
 im=a.copy()
 pal=im.getpalette()
 for i in range(0,len(pal),3):pal[i:i+3]=changes.get(tuple(pal[i:i+3]),pal[i:i+3])
 im.putpalette(pal)
 im.save(path,transparency=im.getpixel((0,0)))
def pal(s,t):return dict(zip(map(rgb,s.split()),map(rgb,t.split())))
blue=pal('821835 e92641 ff6460','143578 217ddd 50caff')
src='542537 904337 c46b45 e49660 ffca89 2a1a21 593739'
v,b=[Image.open('extra%d.png'%i).convert('P',palette=Image.Palette.ADAPTIVE,colors=64,dither=Image.Dither.NONE) for i in (0,1)]
r=Image.open('rig.png').convert('P',palette=Image.Palette.ADAPTIVE,colors=64,dither=Image.Dither.NONE)
for f,col in dict(vance=src,brusk=src,renn='753539 ad553c cd8052 e3ad7c ffd5ac 15131c 423745',dunmo='301527 45222a 643728 7a4a30 bc7752 120c0a 2e2028',callo='481d2e 6c3832 934f35 a86b45 eaa46a 33241c 634632',quill='562038 893a36 bb6647 d59a6c ffd3a0 8c2f1b e3773a').items():
 colors=pal(src,col)
 for i in (0,1):recolor(b if f=='brusk' else v,colors|(blue if i else {}),f+'-x%d.png'%i)
 if col!=src:recolor(r,colors,f+'-strike.png')
