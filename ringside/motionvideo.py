from extrapreview import *
from PIL import ImageFont
import subprocess
video=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','896x656','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','../BonMMA-Contact.mp4'],stdin=subprocess.PIPE)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30)
for i,(k,title) in enumerate([('jamguard','BICEP JAM'),('hook','HOOK'),('gnpguard','GROUND PUNCH'),('gelbowguard','GROUND ELBOW'),('sweep','SWEEP'),('getupguard','GET UP'),('knee','CLINCH KNEE'),('jab','JAB'),('ko','KNOCKOUT')]):
 for j in range(41):
  a=scene(k,j,i%2 if i>3 else 0)
  if i in (0,2,3,4):a=a.crop((14,17,98,79))
  a=a.convert('RGB').resize((896,656),0);d=ImageDraw.Draw(a)
  d.rectangle((0,0,896,91 if i not in (0,2,3,4) else 62),'#10121c');d.text((20,22 if i not in (0,2,3,4) else 10),'BONMMA',font=font,fill='#ff545b')
  d.text((876,22 if i not in (0,2,3,4) else 10),title,font=font,fill='#ffdf68',anchor='ra')
  d.rectangle((0,650,896*(j+1)//41,656),'#ffdf68')
  video.stdin.write(a.tobytes())
video.stdin.close();assert video.wait()==0
