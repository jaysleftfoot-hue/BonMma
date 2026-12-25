"""Records Bon's voice for the fight intro. Run it again after adding a name: python3 ringside/voice/make_voice.py MODEL_DIR
MODEL_DIR holds kokoro-v1.0.int8.onnx and voices-v1.0.bin (Kokoro 82M, Apache 2.0, github.com/thewh1teagle/kokoro-onnx releases).
Needs: pip install kokoro-onnx praat-parselmouth, and ffmpeg. Writes voice.json: {key:[mp3 as base64, seconds]}.
The game turns the clips 8-bit when it plays them. Names a player types are not here: the small voice in intro.js says those."""
import sys,json,subprocess,base64,re,pathlib,numpy as np,parselmouth
from parselmouth.praat import call
from kokoro_onnx import Kokoro
D=pathlib.Path(__file__).parent;VOICE='am_michael'
# How names are said, where English spelling rules get them wrong
SAY=dict(l.split(' ',1) for l in '''Ilya ˈɪljə
Kaito kˈaɪtoʊ
Osei oʊsˈeɪ
Rafa ɹˈɑːfə
Teo tˈeɪoʊ
Murad mʊɹˈɑːd
Isa ˈiːsə
Lucas lˈuːkəs
Davi dɑːvˈiː
Deshawn dəʃˈɔːn
Terrell təɹˈɛl
Caio kˈaɪoʊ
Tiago tʃiˈɑːɡoʊ
Renato ɹɛnˈɑːtoʊ
Mateus mɐtˈeɪəs
Ivo ˈiːvoʊ
Heitor hˈeɪtɔːɹ
Mateo mɐtˈeɪoʊ
Ramiro ɹɑːmˈiːɹoʊ
Joaquin wɑːkˈiːn
Emilio ɛmˈiːlioʊ
Santi sˈɑːnti
Nestor nˈɛstɔːɹ
Ulises uːlˈiːsɛs
Emeka ɛmˈɛkə
Moussa mˈuːsə
Tunde tˈuːndeɪ
Kwame kwˈɑːmeɪ
Ousmane uːsmˈɑːn
Chidi tʃˈiːdi
Levan lɛvˈɑːn
Tigran tiːɡɹˈɑːn
Daniyar dɑːnijˈɑːɹ
Rustam ɹuːstˈɑːm
Giorgi ɡiˈɔːɹɡi
Aram ɑːɹˈɑːm
Timur tiːmˈʊɹ
Zaur zɑːˈʊɹ
Pawel pˈɑːvɛl
Tomas tˈoʊmɑːs
Milan mˈiːlɑːn
Oskar ˈɑːskɑːɹ
Radek ɹˈɑːdɛk
Haruto hˈɑːɹuːtoʊ
Somchai sˈoʊmtʃaɪ
Rafael ɹˌɑːfaɪˈɛl
Daichi dˈaɪtʃi
Minseok mˈɪnsʌk
Tane tˈɑːneɪ
Sione siːˈoʊneɪ
Lachlan lˈɑːklən
Manu mˈɑːnuː
Tevita tɛvˈiːtə
Bastien bˈæstiən
Lukas lˈuːkəs
Yanis jˈɑːnɪs
Pieter pˈiːtɚ
Idris ˈiːdɹɪs
Gasanov ɡɑːsˈɑːnɑːv
Radzhabov ɹɑːdʒˈɑːbɑːv
Ferraz fɛɹˈɑːz
Moura mˈoʊɹə
Pruitt pɹˈuːɪt
Tolliver tˈɑːlɪvɚ
McCrindle məkɹˈɪndəl
Thackeray θˈækɚɹi
Llewelyn luːˈɛlɪn
Brandao bɹændˈaʊ
Vilhena viːljˈeɪnə
Tavora tˈɑːvɔːɹə
Beltrao bɛltɹˈaʊ
Guedes ɡˈeɪdʒɪs
Mourato moʊɹˈɑːtoʊ
Pacheca pɑːʃˈeɪkə
Villaseca vˌiːjəsˈeɪkə
Arrieta ˌɑːɹiˈɛtə
Quiroz kiːɹˈoʊs
Zubieta zˌuːbiˈɛtə
Olmedo oʊlmˈeɪdoʊ
Barragan bˌɑːɹəɡˈɑːn
Asantewa ˌɑːsɑːntˈeɪwə
Okonjo oʊkˈoʊndʒoʊ
Diabate dʒˌɑːbɑːtˈeɪ
Mbarga əmbˈɑːɹɡə
Adeyoye ˌɑːdeɪjˈoʊjeɪ
Sarrpong sˈɑːɹpɔːŋ
Ekwueme ɛkwuːˈeɪmeɪ
Ndongo əndˈɔːŋɡoʊ
Beridzade bˌɛɹɪdzˈɑːdeɪ
Sarkandar sˌɑːɹkəndˈɑːɹ
Nurpeis nʊɹpˈeɪs
Kvernadze kvɛɹnˈɑːdzeɪ
Akhmetzhan ˌɑːkmɛtʒˈɑːn
Mamedzade mˌɑːmɛdzˈɑːdeɪ
Petrosani pˌɛtɹoʊsˈɑːni
Tsiklaur tsiːklˈaʊɚ
Wrzosek vʒˈoʊsɛk
Havranek hˈɑːvɹɑːnɛk
Kazlausk kˈɑːzlaʊsk
Stanojev stˈɑːnoʊjɛv
Bielecky bjɛlˈɛtski
Dvorsky dvˈɔːɹski
Petraitys pɛtɹˈaɪtɪs
Jankulov jˈɑːnkuːlɑːv
Morikage mˌɔːɹikˈɑːɡeɪ
Baekson bˈɛksən
Rattanak ɹˈɑːtənɑːk
Dimaguiba dˌiːmɑːɡˈiːbə
Tachikawa tˌɑːtʃikˈɑːwə
Seomun sˈʌmuːn
Phromsak pɹˈoʊmsɑːk
Catacutan kˌɑːtɑːkˈuːtɑːn
Parewhiti pˌɑːɹeɪwˈiːti
Faleolo fˌɑːleɪˈoʊloʊ
Matagi mɑːtˈɑːŋi
Wainono waɪnˈoʊnoʊ
Tuisava tˌuːiːsˈɑːvə
Leavasa lˌeɪəvˈɑːsə
Delacourte dˌɛləkˈɔːɹt
Marchetier mɑːɹʃˈɛtieɪ
Soto sˈoʊtoʊ
Curtis kˈɜːtɪs
Garrity ɡˈæɹɪti
Marioni mˌæɹiˈoʊni
Crabtree kɹˈæbtɹiː
Morrissey mˈɔːɹɪsi'''.split('\n'))
VOW='aeiouæɑɐɔəɚɛɜɪʊʌᵻ'
kok=Kokoro(sys.argv[1]+'/kokoro-v1.0.int8.onnx',sys.argv[1]+'/voices-v1.0.bin')
def trim(a,sr,pad=.025):
  w=int(sr*.01);e=np.sqrt(np.convolve(a*a,np.ones(w)/w,'same'));on=np.where(e>e.max()*.03)[0];return a[max(0,on[0]-int(pad*sr)):on[-1]+int(pad*2*sr)]
def speak(ph,speed=.9):
  a,sr=kok.create(ph,voice=VOICE,speed=speed,is_phonemes=True);return trim(a.astype(float),sr),sr
def ipa(t):return SAY.get(t) or kok.tokenizer.phonemize(t,'en-us')
def where(ph):
  """About how far through the word its stressed vowel sits"""
  units=[];s=False
  for c in ph:
    if c=='ˈ':s=True
    elif c in VOW:
      if units and units[-1][0]=='v' and not s:units[-1][1]+=.6
      else:units.append(['v',1.5,s]);s=False
    elif c=='ː' and units:units[-1][1]+=.5
    elif c.isalpha():units.append(['c',1,False])
  total=sum(u[1] for u in units);at=0
  for u in units:
    if u[2]:return (at+u[1]/2)/total
    at+=u[1]
  return .5
def hold(a,sr,frac,secs,lift):
  """Stretch the stressed vowel and lift the pitch through it, the way a ring announcer does"""
  s=parselmouth.Sound(a,sr);dur=s.duration;it=s.to_intensity(80,.005);pt=s.to_pitch(.005,60,320)
  ts=np.arange(.03,dur-.03,.005);sc=[]
  for t in ts:
    f=pt.get_value_at_time(t);v=np.nan_to_num(it.get_value(t));sc.append(-99 if np.isnan(f) else v-abs(t/dur-frac)*45)
  lv=np.array([-99 if x<=-90 else x+abs(t/dur-frac)*45 for x,t in zip(sc,ts)]);good=ts[lv>lv.max()-7]     # loud voiced spots are vowels: take the one nearest
  mid=good[int(np.argmin(abs(good/dur-frac)))];top=it.get_value(mid);l=r=mid
  ok=lambda t:0<t<dur and not np.isnan(pt.get_value_at_time(t)) and (it.get_value(t) or 0)>top-5
  while mid-l<.06 and ok(l-.005):l-=.005
  while r-mid<.07 and ok(r+.005):r+=.005
  k=max(1,secs/max(.03,r-l));m=call(s,'To Manipulation',.01,60,320);d=call('Create DurationTier','d',0,dur)
  for t,v in((l-.012,1),(l,k),(r,k),(r+.012,1)):call(d,'Add point',max(0,t),v)
  p=call(m,'Extract pitch tier');base=np.nanmedian([x for x in pt.selected_array['frequency'] if x>0]);call(p,'Remove points between',0,dur)
  for t,v in((0,1.05),(l,1.15),(l+(r-l)*.35,lift),(r-(r-l)*.1,lift*.97),(dur,.92)):call(p,'Add point',t,base*v)
  call([m,d],'Replace duration tier');call([m,p],'Replace pitch tier');o=call(m,'Get resynthesis (overlap-add)');return o.values[0]
def pack(a,sr):
  a=a/np.abs(a).max()*.92;n=int(.008*sr);a[:n]*=np.linspace(0,1,n);a[-n:]*=np.linspace(1,0,n)
  mp3=subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-ar','16000','-b:a','32k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=a.astype('<f4').tobytes(),capture_output=True,check=True).stdout
  return [base64.b64encode(mp3).decode(),round(len(a)/sr,3)]
if __name__=='__main__':
  names=json.loads(subprocess.run(['node',str(D/'names.cjs')],capture_output=True,text=True,check=True).stdout);out={}
  F=D/'voice.json';out=json.loads(F.read_text()) if F.exists() else {}      # keeps what is recorded. Delete a key to record it again
  save=lambda:F.write_text(json.dumps(out,separators=(',',':'),ensure_ascii=False))
  gap=lambda s,sr:np.zeros(int(s*sr))
  for x in [x for x in names['first'] if 'f:'+x not in out]:a,sr=speak(ipa(x)+'!',.85);out['f:'+x]=pack(a,sr);save()
  for x in [x for x in names['nick'] if 'n:'+x not in out]:a,sr=speak(ipa(x)+'!',.88);out['n:'+x]=pack(a,sr);save()
  for x in [x for x in names['last'] if 'l:'+x not in out]:
    p=ipa(x);a,sr=speak(p+'!',.8);out['l:'+x]=pack(hold(a,sr,where(p),.85,1.55),sr);save()
  P=lambda t:ipa(t)
  a,sr=speak(P('Ladies')+'!',.85);b,_=speak(P('and gentlemen')+'!',.85);out['ladies']=pack(np.concatenate([hold(a,sr,where(P('Ladies')),.55,1.35),gap(.02,sr),hold(b,sr,.45,.45,1.35)]),sr)
  a,sr=speak(P("I'm")+' bˈɑːn, '+P('and this is')+' tʃˈiːz!',.88);out['cheese']=pack(a,sr)
  a,sr=speak(P('Five rounds')+', '+P('for the')+' bˈɑːn ˌɛm ˌɛm ˈeɪ '+P('title')+'!',.9);out['title']=pack(a,sr)
  for c in('blue','red'):a,sr=speak(P(f'In the {c} corner')+'!',.88);out[c]=pack(a,sr)
  # The official result
  CALLS={'over':"It is all over!",'judges':'The judges have made their decision!','by:KO':'By knockout!','by:TKO':'By technical knockout!','by:Submission':'By submission!','by:DQ':'By disqualification!',
   'by:Unanimous decision':'By unanimous decision!','by:Split decision':'By split decision!','by:Majority decision':'By majority decision!','winner':'Your winner!','draw':'This fight is a draw!','boss':'This is a boss fight!'}
  for k,t in CALLS.items():
    if k not in out:a,sr=speak(P(t[:-1])+'!',.88);out[k]=pack(a,sr)
  for k,t in(('champ','Your'),('newchamp','And new'),('stillchamp','And still')):
    if k not in out:a,sr=speak(P(t)+', bˈɑːn ˌɛm ˌɛm ˈeɪ '+P('champion')+'!',.88);out[k]=pack(a,sr)
  a,sr=speak(P('Lock the')+'!',.8);b,_=speak('kˈeɪdʒ!',.8);out['lock']=pack(np.concatenate([a,gap(.04,sr),hold(b,sr,.45,1.0,1.6)]),sr)
  save();print(len(out),'clips',round(sum(v[1] for v in out.values())),'seconds',round((D/'voice.json').stat().st_size/1e6,2),'MB')
