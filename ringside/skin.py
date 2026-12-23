from PIL import Image
import os
os.chdir(os.path.dirname(__file__))
src='542537 904337 c46b45 e49660 ffca89 2a1a21 593739'
def rgba(s):return tuple(bytes.fromhex(s))+(255,)
a=Image.open('grab.png')
for f,col in dict(renn='753539 ad553c cd8052 e3ad7c ffd5ac 15131c 423745',dunmo='301527 45222a 643728 7a4a30 bc7752 120c0a 2e2028',callo='481d2e 6c3832 934f35 a86b45 eaa46a 33241c 634632',quill='562038 893a36 bb6647 d59a6c ffd3a0 8c2f1b e3773a').items():
 table=dict(zip(map(rgba,src.split()),map(rgba,col.split())))
 def color(im):
  im=im.convert('P',palette=Image.Palette.ADAPTIVE,colors=64,dither=Image.Dither.NONE)
  pal=im.getpalette();old=pal.copy()
  for i in range(0,len(pal),3):pal[i:i+3]=table.get(tuple(old[i:i+3])+(255,),old[i:i+3])[:3]
  im.putpalette(pal);im.save(f+'.tmp.png',transparency=im.getpixel((0,0)))
 color(Image.open('vance.png'));os.replace(f+'.tmp.png',f+'.png')
 small=Image.new('RGBA',(72*32,64*((a.height//64+1)//2)))
 for j in range(a.height//64*8):
  u=j%8*288;v=j//8*64;small.paste(a.crop((u,v,u+144,v+64)),(j%16*144,j//16*64))
 color(small);os.replace(f+'.tmp.png',f+'-grab.png')
