import json,glob,re,sys,numpy as np
sys.path.insert(0,'/tmp/bon');import real,lab
real_=json.load(open('/tmp/bon/real.json'));out=dict(real_);bad=[]
for f in sorted(glob.glob('/tmp/bon/out/*.json')):
  k,t,score,c,s,dur,h,ref=json.load(open(f))
  if k in out:continue
  x,sr=lab.rd(f[:-5]+'.wav');real.sr=sr
  hh=int(.01*sr);d=real.db(x,hh);i=np.where(d>max(d.max()-38,-48))[0];x=x[max(0,i[0]-3)*hh:(i[-1]+8)*hh].copy();n=int(.006*sr);x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n)
  out[k]=real.pack(x)
  if c<.55:bad.append((k,round(c,2),h))
json.dump(out,open('/home/claude/bonmma/ringside/voice/voice.json','w'),separators=(',',':'),ensure_ascii=False)
print(len(out),'clips',round(sum(v[1] for v in out.values())),'s, weak:',len(bad),bad[:40])
