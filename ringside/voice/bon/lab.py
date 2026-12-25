import sys,wave,numpy as np,glob,re,sherpa_onnx as so,json
sys.path.insert(0,'/tmp/bon');import say
D=say.D;d='/tmp/tts/sherpa-onnx-whisper-small.en/'
asr=so.OfflineRecognizer.from_whisper(encoder=d+'small.en-encoder.int8.onnx',decoder=d+'small.en-decoder.int8.onnx',tokens=d+'small.en-tokens.txt',num_threads=1)
import os
sp=[f for f in glob.glob('/tmp/bon/wespeaker*.onnx') if os.path.getsize(f)>1e6][0];spk=so.SpeakerEmbeddingExtractor(so.SpeakerEmbeddingExtractorConfig(model=sp,num_threads=1))
def rd(f):
  w=wave.open(f);return (np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.).astype(np.float32),w.getframerate()
def emb(x,sr):
  s=spk.create_stream();s.accept_waveform(sr,x);s.input_finished();v=np.array(spk.compute(s));return v/np.linalg.norm(v)
def hear(x,sr):
  n=int(len(x)*16000/sr);y=np.interp(np.arange(n)*sr/16000,np.arange(len(x)),x).astype(np.float32);s=asr.create_stream();s.accept_waveform(16000,np.concatenate([np.zeros(4000,np.float32),y,np.zeros(8000,np.float32)]));asr.decode_stream(s);return s.result.text.strip()
REF={'a':'And now introducing! And now introducing! And now introducing!','b':'And now, in the red corner! And the red corner!','c':'In the blue corner! In the blue corner!','d':'In the red corner! And the blue corner!','e':'Introducing, in the blue corner!','f':'Introducing, in the red corner!','g':'Welcome to the main event of the evening! Fighting out of Detroit, Michigan, with a record of twelve wins and three losses.','h':'Judges, are you ready? Fighters, are you ready?','i':'Then somebody please feed the cat, because this one is for all the cheese!','j':'He is quick! He is dangerous! And he just fixed the vending machine!'}
me=np.mean([emb(*rd(f'/tmp/bon/ref_{k}.wav')) for k in REF],0);me/=np.linalg.norm(me)
def engine(texts):
  say.build(texts+list(REF.values()));g=lambda p:glob.glob(D+p)[0]
  return so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(zipvoice=so.OfflineTtsZipvoiceModelConfig(tokens=D+'tokens.txt',encoder=g('*encoder*.onnx'),decoder=g('*decoder*.onnx'),vocoder='/tmp/bon/vocos_24khz.onnx',data_dir=D+'espeak-ng-data',lexicon='/tmp/bon/lex.txt'),num_threads=1)))
def gen(tts,t,k,speed=1.,steps=8):
  a,sr=rd(f'/tmp/bon/ref_{k}.wav');c=so.GenerationConfig();c.reference_audio=a;c.reference_sample_rate=sr;c.reference_text=REF[k];c.num_steps=steps;c.speed=speed;x=tts.generate(t,c);return np.array(x.samples,np.float32),x.sample_rate
def save(f,x,sr):
  w=wave.open(f,'w');w.setparams((1,2,sr,0,'NONE',''));w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())
if __name__=='__main__':
  for k in REF:print('real',k,'like me %.2f'%(emb(*rd(f'/tmp/bon/ref_{k}.wav'))@me),hear(*rd(f'/tmp/bon/ref_{k}.wav')))
  L=['Wade, The Landlord, Whitlock!','Emeka, Cold Soup, Okonjo!','Bruno, Hot Mic, Villaseca!'];tts=engine(L)
  for k in 'aceghij':
    for n,t in enumerate(L):
      x,sr=gen(tts,t,k);save(f'/tmp/bon/L_{k}{n}.wav',x,sr);print(k,'%.2f'%(emb(x,sr)@me),'%.1fs'%(len(x)/sr),t,'->',hear(x,sr))
