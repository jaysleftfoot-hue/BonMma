import sys,json,numpy as np;sys.path.insert(0,'/tmp/bon');import real,lab,match
main,sr0=real.x,real.sr;T=[];P=[]
for k in ['Teo Calloway|Blueprint','Davi Moura|The Clerk','Jacob Crabtree|Crab','Christian Morrissey|The Manager','Marrow Vance|The Lever','Nico Soto|Half Step']:
  a,b,n,l=real.NAMES[k];z,_=real.cut(a,b,(n,l));T.append(match.curve(z,sr0));P.append(match.mid(z,sr0))
tone=np.mean(T,0);print('target pitch %.0f tone'%np.mean(P),tone.round())
real.x,real.sr=lab.rd('/tmp/bon/k44.wav')
from scipy.signal import butter,sosfilt
real.x=sosfilt(butter(2,75,'high',fs=real.sr,output='sos'),real.x).astype(np.float32);real.x*=.65/np.abs(real.x).max()
z,m=real.cut(3.3,9.45,(5.07,8.55));print('before %.0f'%match.mid(z,real.sr),match.curve(z,real.sr).round())
y=match.match(z,real.sr,np.mean(P)*1.12,tone);print('after %.0f'%match.mid(y,real.sr),match.curve(y,real.sr).round(),lab.hear(y,real.sr),'like me %.2f was %.2f'%(lab.emb(y,real.sr)@lab.me,lab.emb(z,real.sr)@lab.me))
o=json.load(open('/tmp/bon/real.json'));o['w:Josh King|Short King']=real.pack(y)+[m];json.dump(o,open('/tmp/bon/real.json','w'))
best=None
for d in (.62,.68,.74):
  y=match.match(z,real.sr,np.mean(P)*1.12,tone,d);h=lab.hear(y,real.sr);s=float(lab.emb(y,real.sr)@lab.me);import batch;c=batch.lev(batch.ph('Josh the Short King King'),batch.ph(h));print('try',d,'%.0f'%match.mid(y,real.sr),h,'%.2f %.2f'%(c,s))
  if best is None or c+s>best[0]+.05:best=(c+s,y,d)
print('keep',best[2]);o['w:Josh King|Short King']=real.pack(best[1])+[m];json.dump(o,open('/tmp/bon/real.json','w'))
