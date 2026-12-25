import sys,json,base64,subprocess,numpy as np
sys.path.insert(0,'/tmp/bon');import lab
x,sr=lab.rd('/tmp/bon/m44.wav')
from scipy.signal import butter,sosfilt
x=sosfilt(butter(2,75,'high',fs=sr,output='sos'),x).astype(np.float32)
def db(a,h):return np.array([20*np.log10(np.sqrt(np.mean(a[i:i+h]**2))+1e-9) for i in range(0,max(1,len(a)-h),h)])
def cut(a,b,marks=(),gap=.24):
  """Trim the ends and shorten long breaths in the middle. Returns the audio and where each mark lands"""
  h=int(.01*sr);y=x[int(a*sr):int(b*sr)];on=db(y,h)>-45;i=np.where(on)[0];s,e=max(0,i[0]-4),min(len(on),i[-1]+12);keep=np.ones(len(on),bool);keep[:s]=False;keep[e:]=False
  r=0
  for k in range(s,e):
    if on[k]:r=0
    else:
      r+=1
      if r>gap*100:keep[k]=False
  out=[];prev=None
  parts=[];cur=[]
  for k in range(len(on)):
    if keep[k]:cur.append(k)
    elif cur:parts.append(cur);cur=[]
  if cur:parts.append(cur)
  z=np.zeros(0,np.float32);f=int(.006*sr)
  for p in parts:
    q=y[p[0]*h:(p[-1]+1)*h].copy();q[:f]*=np.linspace(0,1,f);q[-f:]*=np.linspace(1,0,f);z=np.concatenate([z,q])
  m=[round(float(keep[:max(0,int((t-a)*100))].sum()/100),2) for t in marks];return z,m
def pack(a):
  a=np.tanh(a/np.percentile(np.abs(a),99.3)*.8);a=a/np.abs(a).max()*.92
  mp3=subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-ar','16000','-b:a','32k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=a.astype('<f4').tobytes(),capture_output=True,check=True).stdout
  return [base64.b64encode(mp3).decode(),round(len(a)/sr,3)]
LINES=dict(ladies=(3.2,7),cheese=(8.9,12.8),boss=(13.8,16.9),title=(18.3,23.9),blue=(26.2,28.9),red=(29.5,32.3),lock=(32.5,36.2),over=(37.3,40.1),judges=(41.4,44.2),draw=(45.7,47.8),winner=(73.8,76),champ=(76.7,82.2),newchamp=(83.1,89.1),stillchamp=(89.2,96))
LINES.update({'by:Submission':(56,59.6),'by:DQ':(59.8,62.8),'by:Unanimous decision':(63.5,66.9),'by:Split decision':(67.3,69.6),'by:Majority decision':(70.1,73.2)})
q=db(x[int(48*sr):int(55.8*sr)],int(.01*sr))>-45;runs=[];r=0
for k,v in enumerate(q):
  if not v:r+=1
  else:
    if r>12:runs.append((48+(k-r)/100,48+k/100))
    r=0
print('gaps',runs);g=max([r for r in runs if 49<r[0]<53],key=lambda r:r[1]-r[0]);LINES['by:KO']=(48,sum(g)/2);LINES['by:TKO']=(sum(g)/2,55.8)
NAMES={'Marrow Vance|The Lever':(97.8,101.7,99.65,101.1),'Ilya Brusk|Anvil':(103.4,106.8,104.8,106),'Kaito Renn|Quiet Hands':(108,111.15,109.15,110.6),'Osei Dunmore|Low Tide':(112.25,116.2,113.3,115.25),'Rafa Quill|Last Call':(117.25,120.5,118.3,119.6),'Teo Calloway|Blueprint':(121.4,125,122.45,123.8),'Nico Soto|Half Step':(125.7,129.75,127.4,128.7),'Lew Mannix|First Shift':(130.1,133.55,131.35,132.55),'Murad Gasanov|Overtime':(134.15,137.55,135.25,136.4),'Isa Radzhabov|Fence Post':(138.25,141.1,138.9,139.9),'Garth Yorke|Barn Door':(141.95,144.35,142.6,143.5),'Lucas Ferraz|Spider':(145.05,147.5,146.15,146.8),'Davi Moura|The Clerk':(148.35,150.85,149.2,150.1),'Milo Strand|Fast Forward':(151.45,154.85,152.4,153.9),'Jacob Crabtree|Crab':(155.65,159.55,156.95,158.3),'Christian Morrissey|The Manager':(160.85,164.75,162.1,163.6),'Dom Marioni|The Dinner Demolisher':(168.65,173.7,169.4,172.3)}
if __name__=='__main__':
  out={}
  for k,(a,b) in LINES.items():z,_=cut(a,b);out[k]=pack(z);print('%-22s %.1fs'%(k,len(z)/sr),lab.hear(z,sr))
  for k,(a,b,n,l) in NAMES.items():z,m=cut(a,b,(n,l));out['w:'+k]=pack(z)+[m];print('%-34s %.1fs'%(k,len(z)/sr),m,lab.hear(z,sr))
  json.dump(out,open('/tmp/bon/real.json','w'))
