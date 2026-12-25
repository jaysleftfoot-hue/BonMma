"""All of Bon's lines in Alex's voice. Resumable. python3 batch.py WORKER WORKERS"""
import sys,json,subprocess,re,os,random,numpy as np
sys.path.insert(0,'/tmp/bon');import lab,say
V='/home/claude/bonmma/ringside/voice/';N=json.loads(subprocess.run(['node',V+'names.cjs'],capture_output=True,text=True).stdout)
OLD=json.load(open(V+'voice.json'))
J={}
for x in N['first']:J['f:'+x]=x+'!'
for x in N['nick']:J['n:'+x]=x+'!'
for x in N['last']:J['l:'+x]=x+'!'
ROSTER=json.loads(subprocess.run(['node','-e',"require('/home/claude/bonmma/local/game/data.js');console.log(JSON.stringify([...MMA.roster,require('/home/claude/bonmma/ringside/dom.js').fighter].flatMap(f=>['f:'+f.name.split(' ')[0],'l:'+f.name.split(' ').pop(),'n:'+f.nick])))"],capture_output=True,text=True).stdout)
X={}
X.update({'ladies':'Ladies and gentlemen!','cheese':"I'm Bon, and this is Cheese!",'title':'Five rounds, for the BonMMA title!','blue':'In the blue corner!','red':'In the red corner!','over':'It is all over!','judges':'The judges have made their decision!','by:KO':'By knockout!','by:TKO':'By technical knockout!','by:Submission':'By submission!','by:DQ':'By disqualification!','by:Unanimous decision':'By unanimous decision!','by:Split decision':'By split decision!','by:Majority decision':'By majority decision!','winner':'Your winner!','draw':'This fight is a draw!','boss':'This is a boss fight!','champ':'Your BonMMA champion!','newchamp':'And new BonMMA champion!','stillchamp':'And still BonMMA champion!','lock':'Lock the cage!'})
print('not covered',[k for k in OLD if k not in J][:9])
def ph(t):return re.sub(r'[ˈˌː ,.!?\-]','',''.join(say.ipa(w) for w in re.findall(r"[A-Za-zé'-]+",t)))
near={'ɑ':'a','ɔ':'a','ɒ':'a','æ':'a','ʌ':'a','ə':'a','ɐ':'a','ɚ':'r','ɜ':'r','ɹ':'r','ɾ':'t','ɪ':'i','ᵻ':'i','ʊ':'u','ɛ':'e','z':'s','ʒ':'ʃ','ɡ':'g'}
def lev(a,b):
  a=[near.get(c,c) for c in a];b=[near.get(c,c) for c in b];p=list(range(len(b)+1))
  for i,x in enumerate(a):
    q=[i+1]
    for j,y in enumerate(b):q.append(min(p[j+1]+1,q[j]+1,p[j]+(x!=y)))
    p=q
  return 1-p[-1]/max(1,len(a),len(b))
if __name__=='__main__':
  w,W=int(sys.argv[1]),int(sys.argv[2]);os.makedirs('/tmp/bon/out',exist_ok=True)
  only=[k for k in J if k not in ROSTER]+ROSTER;keys=[k for i,k in enumerate(dict.fromkeys(only)) if i%W==w and k in J];tts=lab.engine(list(J.values()))
  for k in keys:
    f='/tmp/bon/out/'+re.sub(r'[^\w-]','_',k)
    if os.path.exists(f+'.json'):continue
    best=None
    for ref in 'cjcg':
      x,sr=lab.gen(tts,J[k],ref)
      if len(x)<sr*.3:continue
      h=lab.hear(x,sr);c=lev(ph(J[k]),ph(h)) if h else 0;s=float(lab.emb(x,sr)@lab.me);dur=len(x)/sr;want=.28+.075*len(ph(J[k]))
      score=c*1.0+min(s,.65)*.9-max(0,dur/want-2.2)*.3
      if best is None or score>best[0]:best=(score,c,s,dur,h,ref);lab.save(f+'.wav',x,sr)
      if c>.85 and s>.3 and dur<want*2:break
    json.dump([k,J[k],*best],open(f+'.json','w'));print(k,'%.2f %.2f'%best[1:3],best[4],flush=True)
