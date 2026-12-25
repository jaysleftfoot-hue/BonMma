import sys,re,glob,subprocess,wave,time,numpy as np,sherpa_onnx as so
sys.path.insert(0,'/tmp/tts')
from kokoro_onnx.tokenizer import Tokenizer
T=Tokenizer();D=glob.glob('/tmp/bon/zv/*')[0]+'/'
tok={l.rstrip('\n').rsplit(None,1)[0] for l in open(D+'tokens.txt') if l.strip()}
src=open('/home/claude/bonmma/ringside/voice/make_voice.py').read();SAY=dict(l.split(' ',1) for l in re.search(r"SAY=dict\(.*?'''(.*?)'''",src,re.S)[1].split('\n'))
SAY['BonMMA']='bˈɑːn ˌɛm ˌɛm ˈeɪ';SAY['Bon']='bˈɑːn'
def ipa(w):return SAY.get(w) or T.phonemize(w,'en-us').strip()
def build(texts):
  ws=sorted({w for t in texts for w in re.findall(r"[A-Za-zé'-]+",t)});L=open(D+'lexicon.txt').read();miss=set();out=[]
  for w in ws:
    p=ipa(w).replace(' ','').replace('ɡ','ɡ');q=[c for c in p if c in tok];miss|={c for c in p if c not in tok};out.append(f"{w.lower()} {' '.join(q)}");out.append(f"{w} {' '.join(q)}")
  open('/tmp/bon/lex.txt','w').write(L.rstrip('\n')+'\n'+'\n'.join(dict.fromkeys(out))+'\n');print('missing symbols',miss)
def make(ref,rt,texts,out,speed=1.,steps=8):
  build(texts+[rt]);g=lambda p:glob.glob(D+p)[0]
  tts=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(zipvoice=so.OfflineTtsZipvoiceModelConfig(tokens=D+'tokens.txt',encoder=g('*encoder*.onnx'),decoder=g('*decoder*.onnx'),vocoder='/tmp/bon/vocos_24khz.onnx',data_dir=D+'espeak-ng-data',lexicon='/tmp/bon/lex.txt'),num_threads=2)))
  w=wave.open(ref);a=(np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.).astype(np.float32);c=so.GenerationConfig();c.reference_audio=a;c.reference_sample_rate=w.getframerate();c.reference_text=rt;c.num_steps=steps;c.speed=speed
  for n,t in enumerate(texts):
    x=tts.generate(t,c);s=np.array(x.samples);print(t,'%.1fs'%(len(s)/x.sample_rate));wv=wave.open(f'{out}{n}.wav','w');wv.setparams((1,2,x.sample_rate,0,'NONE',''));wv.writeframes((np.clip(s,-1,1)*32767).astype(np.int16).tobytes())
if __name__=='__main__':
  L=['Christian Morrissey!','Jacob Crabtree!','Ladies and gentlemen!','Murad Gasanov!']
  make('/tmp/bon/q.wav','The quick brown dog jumps over the lazy fox. The quick brown dog jumps over the lazy fox.',L,'/tmp/bon/t')
  subprocess.run('ffmpeg -loglevel error -y -i /tmp/bon/r2.wav -af loudnorm=I=-18 -ar 24000 /tmp/bon/s2.wav',shell=True)
  make('/tmp/bon/s2.wav','Introducing, in the blue corner!',L,'/tmp/bon/u')
