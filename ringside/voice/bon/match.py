"""Bring a take in line with the rest of Bon: same pitch range, same tone, same punch, so the 8-bit effect bites the same way."""
import numpy as np,parselmouth,json,base64,subprocess
from parselmouth.praat import call
from scipy.signal import resample_poly
BANDS=[(80,250),(250,500),(500,1000),(1000,2000),(2000,4000),(4000,8000)]
def curve(x,sr):
  f=np.abs(np.fft.rfft(x))**2;q=np.fft.rfftfreq(len(x),1/sr);t=f[(q>=80)&(q<8000)].sum();return np.array([10*np.log10(f[(q>=a)&(q<b)].sum()/t+1e-9) for a,b in BANDS])
def mid(x,sr):
  p=parselmouth.Sound(x.astype(float),sr).to_pitch(None,65,450).selected_array['frequency'];return np.median(p[p>0])
def match(x,sr,pitch,tone,down=.62):
  k=pitch/mid(x,sr);k=max(down,min(1,k))
  if k<.93:
    s=parselmouth.Sound(x.astype(float),sr);m=call(s,'To Manipulation',.01,65,450);p=call(m,'Extract pitch tier');call(p,'Multiply frequencies',0,s.duration,k);call([m,p],'Replace pitch tier');x=call(m,'Get resynthesis (overlap-add)').values[0]
  for _ in range(3):                                    # tone: nudge each band toward the others
    d=np.clip(tone-curve(x,sr),-14,8);F=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/sr);c=[np.sqrt(a*b) for a,b in BANDS];F*=10**(np.interp(np.log(np.maximum(q,1)),np.log(c),d)/20);x=np.fft.irfft(F,len(x))
  h=int(.02*sr);e=np.sqrt(np.convolve(x*x,np.ones(h)/h,'same')+1e-9);g=(e/np.percentile(e,95))**-.35;x=x*np.minimum(g,4);return (x/np.abs(x).max()).astype(np.float32)
