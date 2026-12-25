// FIGHT INTRO: Bon calls both corners before the first round, with Cheese the cat on his shoulder.
// Everything you hear is made here with Web Audio: square waves, a triangle bass, noise, and a small formant voice.
// Bon's words and every name in the game are recorded clips in ringside/voice/voice.json, crunched to 8-bit here. A name
// somebody types is not in there, so the small synthesizer voice says that one. Setting: save.intro is 'sound', 'silent' or 'off'.
{
const M=globalThis.MMA,T=globalThis.TOTT,$=i=>document.getElementById(i);

// ---- VOICE -------------------------------------------------------------------------------------------------------
// Three resonances per sound, as [F1,F2,F3,loudness]. Consonants add shaped noise: [center, loudness]
const V={IY:[280,2250,2950],IH:[400,1950,2550],EH:[540,1820,2480],AE:[680,1700,2420],AA:[740,1120,2440],AO:[580,860,2410],UH:[450,1050,2240],UW:[310,900,2240],AH:[640,1200,2390],ER:[490,1330,1680]};
const GLIDE={EY:['EH','IY'],AY:['AA','IY'],OW:['AO','UW'],AW:['AA','UW'],OY:['AO','IY']};
const SOFT={M:[280,950,2200,.55],N:[290,1650,2600,.55],NG:[290,2200,2700,.5],L:[370,1050,2650,.7],R:[430,1250,1600,.75],W:[310,650,2200,.7],Y:[280,2200,2950,.7]};
const HISS={S:[6200,.34],SH:[3000,.36],F:[5200,.16],TH:[5600,.14],HH:[1500,.16],Z:[6000,.2,1],V:[4200,.09,1],DH:[4600,.07,1],ZH:[2900,.18,1]};
const STOP={P:[900,.3],T:[4300,.36],K:[2100,.36],B:[700,.14,1],D:[3600,.16,1],G:[1900,.16,1],CH:[3100,.4],JH:[2900,.26,1]};
// Letters to sounds, good enough for any made-up fighter
const PAIRS=[['tch','CH'],['igh','AY'],['sch','SH'],['sh','SH'],['ch','CH'],['th','TH'],['ph','F'],['ck','K'],['zh','ZH'],['kh','K'],['dg','JH'],['qu','K W'],['ng','NG'],['ee','IY'],['oo','UW'],['ea','IY'],['ou','AW'],['ow','OW'],['ai','EY'],['ay','EY'],['ei','EY'],['ey','IY'],['ie','IY'],['oi','OY'],['oy','OY'],['au','AO'],['aw','AO'],['ar','AA R'],['er','ER'],['ir','ER'],['ur','ER'],['or','AO R'],['x','K S'],['j','JH']];
const ONE={a:'AE',b:'B',c:'K',d:'D',e:'EH',f:'F',g:'G',h:'HH',i:'IH',k:'K',l:'L',m:'M',n:'N',o:'AA',p:'P',q:'K',r:'R',s:'S',t:'T',u:'AH',v:'V',w:'W',y:'Y',z:'Z'},LONG={a:'EY',e:'IY',i:'AY',o:'OW',u:'UW'};
const KNOWN={the:'DH AH',a:'AH',of:'AH V',to:'T UW',ladies:'L EY D IY Z',and:'AE N D',gentlemen:'JH EH N T AH L M EH N',this:'DH IH S',is:'IH Z',your:'Y AO R',main:'M EY N',event:'IH V EH N T',tonight:'T UW N AY T',three:'TH R IY',five:'F AY V',rounds:'R AW N D Z',for:'F AO R',title:'T AY T AH L',in:'IH N',blue:'B L UW',red:'R EH D',corner:'K AO R N ER',from:'F R AH M',lock:'L AA K',cage:'K EY JH',dom:'D AA M',bonmma:'B AA N EH M EH M EY',boxer:'B AA K S ER',wrestler:'R EH S L ER',grappler:'G R AE P L ER',slammer:'S L AE M ER',puncher:'P AH N CH ER',fighter:'F AY T ER',
 im:'AY M',bon:'B AA N',cheese:'CH IY Z',nico:'N IY K OW',isa:'IY S AA',radzhabov:'R AA JH AA B AA V',marrow:'M AE R OW',ilya:'IY L Y AA',brusk:'B R AH S K',kaito:'K AY T OW',renn:'R EH N',osei:'OW S EY',rafa:'R AA F AA',teo:'T EY OW',calloway:'K AE L OW W EY',lew:'L UW',murad:'M UW R AA D',gasanov:'G AA S AA N AA V',garth:'G AA R TH',lucas:'L UW K AH S',ferraz:'F EH R AA Z',davi:'D AA V IY',moura:'M AO R AA',milo:'M AY L OW',half:'HH AE F',clerk:'K L ER K',demolisher:'D IH M AA L IH SH ER',overtime:'OW V ER T AY M',hands:'HH AE N D Z',quiet:'K W AY AH T',spider:'S P AY D ER',tide:'T AY D',low:'L OW',blueprint:'B L UW P R IH N T'};
function sounds(word){
  const w=word.toLowerCase().normalize('NFD').replace(/[^a-z]/g,'');if(!w)return [];
  if(KNOWN[w])return KNOWN[w].split(' ');
  const silent=/[aeiou][^aeiouy]e$/.test(w),out=[];
  for(let i=0;i<w.length;){
    if(silent&&i===w.length-1)break;
    const pair=PAIRS.find(([p])=>w.startsWith(p,i));
    if(pair&&!(silent&&i+pair[0].length===w.length)){out.push(...pair[1].split(' '));i+=pair[0].length;continue}
    const c=w[i],n=w[i+1];
    if(silent&&i===w.length-3&&LONG[c])out.push(LONG[c]);
    else if(c==='c'&&/[eiy]/.test(n||''))out.push('S');
    else if(c==='y'&&i)out.push('IY');
    else if(c==='o'&&(!n||/[^aeiou]/.test(n)&&/[aeiouy]/.test(w[i+2]||'')))out.push('OW');
    else if(c==='i'&&(!n||/[aeou]/.test(n)))out.push('IY');
    else if(c==='u'&&/[^aeiou]/.test(n||'')&&/[aeiou]/.test(w[i+2]||''))out.push('UW');
    else if(c==='a'&&(!n||i&&/[aeiou]/.test(w[i+2]||'')))out.push('AA');
    else out.push(ONE[c]);
    i+=n===c&&/[^aeiou]/.test(c)?2:1;
  }
  return out;
}
const singable=p=>V[p]||GLIDE[p];
// Plan a line. A word ending in ! is held, and !! is held for the back row
function plan(text){
  let t=0;const notes=[],words=[];
  for(const word of text.split(/\s+/).filter(Boolean)){
    const list=sounds(word),hold=(word.match(/!/g)||[]).length,vowels=list.filter(singable).length;let v=0;
    words.push({text:word.replace(/!+/g,m=>m.length>1?'!':''),at:t});
    for(const p of list){
      let d=.055;
      if(singable(p)){v++;d=GLIDE[p]?.15:.115;if(hold){d*=1.35;if(v===Math.max(1,hold>1&&vowels>2?vowels-1:vowels))d=hold>1?1.05:.42}}
      else if(HISS[p])d=hold?.1:.08;else if(STOP[p])d=.075;else d=hold?.09:.065;
      d*=TUNE.rate;notes.push({p,t,d,hold:singable(p)?hold:0});t+=d;
    }
    t+=/[,.]$/.test(word)?.24:.055;
  }
  if(/!$/.test(text)&&words.length&&!/!$/.test(words.at(-1).text))words.at(-1).text+='!';
  return {notes,words,length:t};
}

// ---- SOUND -------------------------------------------------------------------------------------------------------
let ac=null,bus=null,hiss=null;
// Voice settings, picked by testing which ones a speech recognizer could follow
const TUNE={mix:.8,steps:20,q:[7,11,13],amp:[1,.8,.5],rate:1,out:1.45};
function crush(steps){const n=4096,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.round(x*steps)/steps}return c}
function rig(ctx){
  const out=ctx.createGain(),main=ctx.createGain(),limit=ctx.createDynamicsCompressor(),echo=ctx.createDelay(1),back=ctx.createGain(),wet=ctx.createGain();
  main.gain.value=.8;limit.threshold.value=-10;limit.ratio.value=8;limit.attack.value=.002;echo.delayTime.value=.19;back.gain.value=.28;wet.gain.value=.22;
  out.connect(main);main.connect(limit);out.connect(echo);echo.connect(back);back.connect(echo);echo.connect(wet);wet.connect(main);const last=ctx.createGain();last.gain.value=.72;limit.connect(last);last.connect(ctx.destination);
  const len=ctx.sampleRate*2|0,b=ctx.createBuffer(1,len,ctx.sampleRate),d=b.getChannelData(0);let hold=0;
  for(let i=0;i<len;i++){if(i%3===0)hold=Math.random()*2-1;d[i]=hold}                     // sample-and-hold noise, like the old chips
  return {ctx,out,main,noise:b,clips:new Map()};
}
const tone=(k,type,f,t,d,g)=>{const o=k.ctx.createOscillator(),a=k.ctx.createGain();o.type=type;o.frequency.value=f;a.gain.setValueAtTime(g,t);a.gain.setValueAtTime(g*.7,t+d*.5);a.gain.linearRampToValueAtTime(0,t+d);o.connect(a);a.connect(k.out);o.start(t);o.stop(t+d+.02)};
function noise(k,f,t,d,g,type='bandpass',q=.8,swell=0){
  const s=k.ctx.createBufferSource(),b=k.ctx.createBiquadFilter(),a=k.ctx.createGain();s.buffer=k.noise;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;
  if(swell){a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+swell);a.gain.linearRampToValueAtTime(0,t+d)}else{a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d)}
  s.connect(b);b.connect(a);a.connect(k.out);s.start(t,Math.random());s.stop(t+d+.02);
}
const hz=n=>440*2**((n-69)/12);
// Our own fanfare: lead, harmony, bass and drums
function fanfare(k,t){
  const b=.115,lead=[[0,57],[1,57],[2,60],[3,64],[4,69],[6,67],[7,64],[8,65],[10,64],[11,60],[12,64]],long=[4,8,12];
  for(const [i,n] of lead){const d=b*(i===12?5:long.includes(i)?2:1);tone(k,'square',hz(n),t+i*b,d*.95,.13);tone(k,'square',hz(n-(i>7&&i<12?5:12)),t+i*b,d*.95,.06)}
  for(const [i,n] of [[0,33],[2,33],[4,33],[6,33],[8,29],[10,31],[12,33]])tone(k,'triangle',hz(n+12),t+i*b,b*1.8,.34);
  for(const i of [0,4,8,12])noise(k,120,t+i*b,.12,.6,'lowpass');for(const i of [2,6,10,11])noise(k,3200,t+i*b,.09,.2);
  noise(k,5200,t+12*b,.9,.13,'highpass');return b*17;
}
const crowd=(k,t,d,g)=>{noise(k,900,t,d,g,'bandpass',.5,d*.25);noise(k,2100,t+.05,d*.9,g*.45,'bandpass',.7,d*.3)};
function sting(k,t,up){for(const [i,n] of (up?[64,67,72,76]:[57,60,64,69]).entries())tone(k,'square',hz(n),t+i*.06,i===3?.5:.07,.11);tone(k,'triangle',hz(up?36:33)*2,t,.5,.32);noise(k,110,t,.18,.7,'lowpass');noise(k,5000,t,.6,.12,'highpass')}
function bell(k,t){for(const n of [0,.26,.52])for(const [f,g] of [[1180,.12],[1770,.07],[2630,.05]])tone(k,'square',f,t+n,n===.52?.9:.24,g)}
// Cheese has one line, and he nails it
function meow(k,t,g=.3){
  const c=k.ctx,a=c.createGain(),bits=c.createWaveShaper();bits.curve=crush(12);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.05);a.gain.setValueAtTime(g,t+.34);a.gain.linearRampToValueAtTime(0,t+.62);
  for(const [q,m] of [[4,1],[5,.6]]){const f=c.createBiquadFilter(),e=c.createGain();f.type='bandpass';f.Q.value=q;e.gain.value=m*2;const hi=m<1?1.9:1;f.frequency.setValueAtTime(500*hi,t);f.frequency.linearRampToValueAtTime(1500*hi,t+.2);f.frequency.linearRampToValueAtTime(750*hi,t+.6);
    const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(520,t);o.frequency.linearRampToValueAtTime(760,t+.16);o.frequency.linearRampToValueAtTime(430,t+.62);o.connect(f);f.connect(e);e.connect(bits);o.start(t);o.stop(t+.66)}
  bits.connect(a);a.connect(k.out);
}
function speak(k,line,t,mood=1){
  const c=k.ctx,saw=c.createOscillator(),sub=c.createOscillator(),body=c.createGain(),mix=c.createGain(),bits=c.createWaveShaper(),top=c.createBiquadFilter(),vib=c.createOscillator(),depth=c.createGain();
  saw.type='sawtooth';sub.type='square';bits.curve=crush(TUNE.steps);top.type='lowpass';top.frequency.value=5200;mix.gain.value=TUNE.mix;vib.frequency.value=6.2;depth.gain.value=0;vib.connect(depth);depth.connect(saw.frequency);depth.connect(sub.frequency);
  const sg=c.createGain();sg.gain.value=.35;saw.connect(body);sub.connect(sg);sg.connect(body);body.gain.setValueAtTime(0,t);
  const bands=TUNE.q.map((q,i)=>[q,TUNE.amp[i]]).map(([q,g])=>{const f=c.createBiquadFilter(),a=c.createGain();f.type='bandpass';f.Q.value=q;a.gain.value=g*2.2;body.connect(f);f.connect(a);a.connect(mix);return f});
  mix.connect(bits);const loud=c.createGain();loud.gain.value=TUNE.out;bits.connect(top);top.connect(loud);loud.connect(k.out);
  const base=112*mood,form=(f,at,glide=.03)=>bands.forEach((b,i)=>b.frequency.setTargetAtTime(f[i],at,glide/3));
  bands.forEach((b,i)=>b.frequency.setValueAtTime([500,1500,2500][i],t));
  const pitch=(f,at,glide)=>{for(const o of [saw,sub])o.frequency.setTargetAtTime(f,at,glide)};
  for(const o of [saw,sub])o.frequency.setValueAtTime(base,t);
  const level=(g,at,s=.008)=>body.gain.setTargetAtTime(g,at,s);
  for(const n of line.notes){
    const at=t+n.t,{p,d}=n;
    if(singable(p)){
      const [x,y]=GLIDE[p]||[p,p];form(V[x],at);if(y!==x)form(V[y],at+d*.55,d*.35);level(n.hold?1:.8,at);
      if(n.hold&&d>.3){pitch(base*1.28,at,.05);pitch(base*(n.hold>1?1.75:1.5),at+d*.25,d*.22);pitch(base*1.25,at+d*.85,.06);depth.gain.setTargetAtTime(7,at+d*.4,.08);depth.gain.setTargetAtTime(0,at+d,.03)}
      else pitch(base*(1.04+.14*Math.abs(Math.sin(n.t*2.3))),at,.03);
    }else if(SOFT[p]){form(SOFT[p],at);level(SOFT[p][3],at)}
    else if(HISS[p]){level(HISS[p][2]?.3:0,at,.006);noise(k,HISS[p][0],at,d*1.25,HISS[p][1]*1.3,'bandpass',1.1,d*.3)}
    else if(STOP[p]){level(STOP[p][2]?.12:0,at,.005);noise(k,STOP[p][0],at+d*.55,.035+(p==='CH'||p==='JH')*.05,STOP[p][1]*1.6,'bandpass',.9)}
  }
  level(0,t+line.length-.04,.02);for(const o of [saw,sub,vib]){o.start(t);o.stop(t+line.length+.25)}
}

// ---- RECORDED VOICE ------------------------------------------------------------------------------------------------
const VOICE=()=>M.voice||{};
// The 8-bit part: hold each sample down to 8 kHz and keep only 32 levels, with finer steps for quiet sounds
function chip(ctx,b){
  const a=b.getChannelData(0),hold=Math.max(1,Math.round(b.sampleRate/8000));let top=.001,from=0,to=a.length;
  for(let i=0;i<a.length;i++)top=Math.max(top,Math.abs(a[i]));
  while(from<to&&Math.abs(a[from])<top*.03)from++;while(to>from&&Math.abs(a[to-1])<top*.02)to--;
  from=Math.max(0,from-(b.sampleRate*.012|0));
  const o=ctx.createBuffer(1,Math.max(1,to-from),b.sampleRate),d=o.getChannelData(0),env=[];
  for(let i=0;i<d.length;i+=hold){let v=0,n=0;for(let j=i;j<i+hold&&j<d.length;j++){v+=a[from+j];n++}
    v/=n*top;const c=Math.sign(v)*(Math.round(Math.abs(v)**.6*16)/16)**(1/.6);for(let j=i;j<i+n;j++)d[j]=c;
    const e=i/b.sampleRate/.045|0;env[e]=Math.max(env[e]||0,Math.abs(v))}
  return {buffer:o,env};
}
function load(k,keys){return Promise.all(keys.map(key=>new Promise(ok=>{
  const v=VOICE()[key];if(!v||k.clips.has(key))return ok();
  const raw=atob(v[0]),u=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u[i]=raw.charCodeAt(i);
  try{k.ctx.decodeAudioData(u.buffer,b=>{k.clips.set(key,chip(k.ctx,b));ok()},()=>ok())}catch{ok()}
})))}
function playClip(k,key,t){
  const c=k.clips.get(key);if(!c)return false;
  const s=k.ctx.createBufferSource(),f=k.ctx.createBiquadFilter(),g=k.ctx.createGain(),send=k.ctx.createGain();s.buffer=c.buffer;f.type='lowpass';f.frequency.value=6500;g.gain.value=1.15;send.gain.value=.25;
  s.connect(f);f.connect(g);g.connect(k.main);g.connect(send);send.connect(k.out);s.start(t);return true;
}
// A line is a row of clips. Anything not recorded is planned for the synthesizer instead
// whole: 'Full Name|Nickname', used when Bon really called that man in one go. Its third value says where nickname and last name start
function line(parts,whole){
  let t=0;const segs=[],words=[],W=whole&&VOICE()['w:'+whole];
  if(W){
    const at=[0,...W[2],W[1]];parts.forEach(([,text,held],i)=>{const ws=text.split(/\s+/),a=at[i],b=at[i+1];ws.forEach((w,j)=>words.push({text:w,at:a+(b-a)*.8*j/ws.length}))});
    return {segs:[{key:'w:'+whole,at:0,d:W[1],back:plan(parts.map(p=>p[1]).join(' '))}],words,length:W[1]+.05,starts:[0,...W[2]]};
  }
  for(const [key,text,held] of parts){
    const v=VOICE()[key],back=plan(text+(held?'!!':'')),d=v?v[1]:back.length,ws=text.split(/\s+/),all=text.replace(/\s/g,'').length;let at=0;
    segs.push({key:v?key:null,at:t,d,back});for(const w of ws){words.push({text:w,at:t+d*at/all});at+=w.length}
    t+=d+.05;
  }
  return {segs,words,length:t,starts:segs.map(s=>s.at)};
}
function sayLine(k,l,t,mood){for(const s of l.segs)if(!(s.key&&playClip(k,s.key,t+s.at)))speak(k,s.back,t+s.at,mood)}

// ---- SCRIPT ------------------------------------------------------------------------------------------------------
function script(s,big={}){
  const L=[{key:'ladies',say:'Ladies and gentlemen!',mood:1},{key:'cheese',say:'I’m Bon, and this is Cheese!',mood:1.05,meow:true}];
  if(big.boss)L.push({key:'boss',say:'This is a boss fight!',mood:1.1});
  if(s.rounds===5)L.push({key:'title',say:'Five rounds, for the BonMMA title!',mood:1.05});
  for(const i of [1,0]){
    const f=s.f[i],home=M.looks?.cast?.[f.id]?.home||f.home,parts=f.name.split(' '),end=parts.length>1?parts.pop():'',first=parts.join(' ');
    L.push({key:i?'blue':'red',say:`In the ${i?'blue':'red'} corner,`,who:i,note:[f.tag,home&&'from '+home].filter(Boolean).join(' '),mood:1});
    L.push(end?{who:i,call:true,mood:1.16,parts:[['f:'+first,first],['n:'+f.nick,f.nick],['l:'+end,end,1]],first,nick:f.nick,last:end}:{who:i,call:true,mood:1.16,parts:[['n:'+f.nick,f.nick],['l:'+first,first,1]],first:'',nick:f.nick,last:first});
  }
  L.push({key:'lock',say:'Lock the cage!',mood:1.22,close:true,meow:true});
  return L.map(x=>({...x,line:line(x.parts||[[x.key,x.say]],x.parts&&x.first&&`${x.first} ${x.last_||x.last}|${x.nick}`)}));
}

// The official result. title is null, 'new', 'still' or 'plain' for a belt with no history
function verdict(s,title){
  const r=s.result,w=r.winner,late=/decision|draw/i.test(r.method),min=Math.floor(r.time/60)+':'+String(r.time%60).padStart(2,'0');
  const L=[late?{key:'judges',say:'The judges have made their decision!',mood:1}:{key:'over',say:'It is all over!',mood:1.1,meow:true}];
  if(w==null)L.push({key:'draw',say:'This fight is a draw!',mood:1.05,cody:true,raise:0,last:true,note2:r.method});
  else{
    const f=s.f[w],parts=f.name.split(' '),end=parts.length>1?parts.pop():'',first=parts.join(' '),by='by:'+r.method,named={KO:'knockout',TKO:'technical knockout',DQ:'disqualification',Submission:'submission'}[r.method]||r.method.toLowerCase();
    L.push({key:by,say:'By '+named+'!',mood:1.05});
    L.push(title?{key:{new:'newchamp',still:'stillchamp',plain:'champ'}[title],say:{new:'And new',still:'And still',plain:'Your'}[title]+' BonMMA champion!',mood:1.1,cody:true,roll:true}:{key:'winner',say:'Your winner!',mood:1.1,cody:true,roll:true});
    L.push({who:w,call:true,cody:true,last:true,mood:1.16,...(end?{parts:[['f:'+first,first],['n:'+f.nick,f.nick],['l:'+end,end,1]],first,nick:f.nick,last_:end}:{parts:[['n:'+f.nick,f.nick],['l:'+first,first,1]],first:'',nick:f.nick,last_:first}),
      note2:late?`${r.method}, ${s.rounds} rounds`:`${r.method}${r.detail?' ('+r.detail+')':''}, round ${r.round}, ${min}`});
  }
  return L.map(({last_,...x})=>({...x,finale:x.last===true,last:last_,line:line(x.parts||[[x.key,x.say]],x.parts&&x.first&&`${x.first} ${last_}|${x.nick}`)}));
}

// ---- PICTURE -----------------------------------------------------------------------------------------------------
const C={K:'#101222',D:'#b06b55',S:'#dd9f80',s:'#f6c7a6',L:'#ffe2c8',f:'#d79a76',H:'#251915',h:'#49342b',B:'#3f291e',b:'#6e4a33',e:'#5f9480',
 P:'#4b1d6e',p:'#7a35ab',v:'#a961dc',G:'#f0c040',g:'#a86a1c',W:'#f2f6ff',w:'#b9c6dd',T:'#1c1f2c',t:'#343a50',N:'#141a30',n:'#2b3558',m:'#5b1420',l:'#d98078',
 O:'#f2c892',o:'#cf9457',c:'#ffe9c9',q:'#ee9f94'};
// Bon: short dark hair, full beard, freckles, one eyebrow up. Black V-neck under the show jacket
const BON=['...KKKKKK...','..KHHhHHHK..','.KHhHHHhHHK.','.KHHHhHHHHK.','.KHHsssssHK.','KKHssssEESKK','KsEEsssssSSK','KsWesssWesSK','KKsfsSSsfSKK','.KBsfSSfsBK.','.KBbBBBBbBK.','.KBBmmmmBBK.','.KBbBBBBBBK.','..KBBbBBBK..','...KKKKKK...'];
// Cheese: long cream fur, pink ears, white paws
const CHEESE=['..K.......K...','.KqK.....KqK..','.KqOKKKKKOqK..','.KOOOoOoOOOK..','KcOOOOOOOOOOK.','KOKKOOOOOKKOK.','KOeKOOOOOeKOK.','KcOOOcqcOOOcK.','.KcccmmmcccK..','.KKcccmcccKKK.','KOcccccccccOOK','KOOcccccccOOoK','KOOOcccccOOooK','KoOOOcccOOOooK','.KWWWKOWWWKooK','..KKK.KKKK.KK.'];
const cells=new Map(),AW=58,AX=25;
// pose: 0 talks, 1 points across, 2 the big finish. open is how wide Bon's mouth is. cat: 0 sits, 1 meows, 2 meows with a paw up
function announcer(pose,open,cat=0){
  const key=[pose,open,cat].join();if(cells.has(key))return cells.get(key);
  const W=AW,H=62,g=Array.from({length:H},()=>Array(W).fill(null)),X=AX;
  const put=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<W&&y>=0&&y<H)g[y][x]=c},box=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,c)};
  const limb=(pts,pal)=>{for(const rim of [1,0])for(let k=1;k<pts.length;k++){const [x0,y0,r0]=pts[k-1],[x1,y1,r1]=pts[k],n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)*2));for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n),r=r0+(r1-r0)*i/n+rim;for(let v=-Math.floor(r);v<=r;v++){const u=Math.floor(Math.sqrt(r*r-v*v));for(let h=-u;h<=u;h++){const f=(h*.8+v*.35)/r;put(x+h,y+v,rim?'K':pal[f>.55?0:f>.1?1:f>-.5?2:3])}}}}};
  const JACKET=['P','p','p','v'],SKIN=['D','S','s','L'],LEG=['N','N','n','n'],FUR=['o','O','O','c'];
  for(const d of [-1,1]){limb([[X+d*5,59,1.8],[X+d*7,59,1.6]],['K','K','n','w']);limb([[X+d*3,43,3.4],[X+d*5,56,2.8]],LEG)}
  limb([[X-9,41,2.4],[X-8,44,1.9]],SKIN);limb([[X-7,27,3.2],[X-11,34,2.8],[X-9,41,2.4]],JACKET);
  for(let y=24;y<=46;y++){const a=y<26?8:y<36?10:9+Math.floor((y-36)/5);for(let x=-a-1;x<=a+1;x++)put(X+x,y,Math.abs(x)>a||y===46?'K':x<-a+3?'v':x>a-3?'P':'p')}
  for(let k=0;k<15;k++){const a=Math.max(0,4-Math.floor(k/4));box(X-a,24+k,a*2+1,1,'T');put(X-a,24+k,'t');put(X-a-1,24+k,'G');put(X-a-2,24+k,'G');put(X+a+1,24+k,'g')}
  for(let k=0;k<4;k++)box(X-3+k,24+k,7-2*k,1,k?'S':'s');box(X,41,1,2,'G');box(X+5,30,3,2,'G');
  const y0=pose===2?7:8;limb([[X,24,2.2],[X,y0+14,2.4]],SKIN);
  BON.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='.')return;if(c==='m')c=open?'m':'l';if(open>1&&j===12&&i>3&&i<8)c='m';put(X-6+i,y0+j,c)}));
  if(open>1)box(X-2,y0+11,4,1,'W');
  // Cheese rides the shoulder, tail hanging down the sleeve
  const cx=X-20,cy=cat?8:9;limb([[cx+6,25,1.6],[cx+3,31,2.6],[cx+1,36,3],[cx-1,41,1.4]],['o','o','O','O']);for(const [x,y] of [[2,29],[3,29],[4,29],[0,33],[1,33],[2,33],[3,33],[-1,37],[0,37],[1,37]])put(cx+x,y,'o');
  if(cat>1){limb([[cx+3,20,1.8],[cx,13,1.7],[cx-1,6,1.7]],FUR);limb([[cx-1,5,1.5],[cx-1,4,1.5]],['w','W','W','W'])}
  CHEESE.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='.')return;if(c==='m')c=cat?'m':j===8&&i===6?'K':'c';put(cx+i,cy+j,c)}));
  if(cat)box(cx+6,cy+9,1,1,'q');
  // Front arm: the microphone, or the point
  if(pose===1){limb([[X+22,24,1.9],[X+27,23,1.4]],SKIN);limb([[X+8,28,3.2],[X+15,27,2.8],[X+21,25,2.3]],JACKET);box(X-10,41,4,4,'K');box(X-9,42,2,2,'w')}
  else{const my=y0+15;limb([[X+8,my,2],[X+8,my+1,2]],SKIN);limb([[X+8,28,3.2],[X+14,32,2.8],[X+9,my+3,2.3]],JACKET);box(X+4,my-4,5,6,'K');box(X+5,my-3,3,4,'w');put(X+5,my-3,'W')}
  cells.set(key,g);return g;
}
function beam(x,cx,w,on){x.fillStyle=on;for(let y=12;y<79;y++){const h=2+(y-12)*.27;x.fillRect(Math.round(cx-h),y,Math.round(h*2),1)}x.fillStyle='#fff6d02e';x.beginPath();x.ellipse(cx,78,22,3,0,0,7);x.fill()}
function scene(x,w,s,cut,since,open,still,cat=0){
  const bg=M.sprite?.img?.cage;x.setTransform(2,0,0,2,0,0);x.imageSmoothingEnabled=false;x.fillStyle='#070b18';x.fillRect(0,0,w,82);
  if(bg){x.drawImage(bg,Math.floor(w/2)-90,-2);x.drawImage(bg,0,14,180,2,0,0,w,12)}x.fillStyle='#050817b8';x.fillRect(0,0,w,82);
  if(!still)for(let i=0;i<5;i++){const r=Math.sin((Math.floor(since/140)+i*7)*127.1)*43758.5;const u=r-Math.floor(r);if(u>.55){x.fillStyle=u>.8?'#ffffff':'#8fa4d8';const px=Math.floor((u*977+i*31)%w),py=16+Math.floor((u*4099+i*5)%24);x.fillRect(px,py,1,1);if(u>.8)x.fillRect(px-1,py,3,1)}}
  const i=cut.who,has=i!=null,f=has&&s.f[i],spot=Math.round(has?w*(i?.7:.3):w/2),mx=Math.round(has?w*(i?.29:.71):w/2),face=i===0?-1:1;
  if(has)beam(x,spot,w,i?'#4aa3ff30':'#ff5a6a30');beam(x,mx,w,'#fff3c026');
  if(has&&M.introFighter){x.save();x.translate(spot,76);x.scale(i?-1:1,1);M.introFighter(x,f,i,cut.call?'win':'circle',cut.call?Math.max(0,Math.min(40,Math.floor((since-cut.times.at(-1)*1000)/15))):0);x.restore()}
  const art=announcer(has?1:cut.close?2:0,open,cat);
  for(let r=0;r<art.length;r++)for(let c=0;c<AW;c++){const v=art[r][c];if(v){x.fillStyle=C[v];x.fillRect(mx+(face>0?c-AX:AX-c),17+r,1,1)}}
  if(bg&&!s.dark){x.setTransform(1,0,0,1,0,0);x.drawImage(bg,0,4,180,10,0,0,w*2,14)}
}

// Cody between the fighters. The banner stays covered until he lifts the arm
function codyScene(cv,x,s,up){
  if(cv.width!==304||cv.height!==172){cv.width=304;cv.height=172}
  const bg=M.sprite?.img?.cage,frame=Math.max(0,Math.min(30,Math.floor(up/28)));if(!bg||!M.looks?.ceremony)return;
  M.looks.ceremony(x,s.f,s.result.winner,frame,bg);
  if(up<=0){x.save();x.setTransform(1,0,0,1,0,0);x.fillStyle='#0d1325';x.fillRect(0,0,304,28);x.fillStyle='#ffcf51';x.fillRect(0,28,304,2);x.textAlign='center';x.font='10px "Bon Block",monospace';x.fillText('OFFICIAL RESULT',152,20);x.restore()}
}
const drums=(k,t,d)=>{for(let i=0;i*.055<d;i++)noise(k,420,t+i*.055,.06,.1+.16*i*.055/d,'bandpass',.7)};

// ---- SHOW --------------------------------------------------------------------------------------------------------
const setting=()=>T.save.intro||'sound';
M.introSetting=v=>{if(v){T.save.intro=v;T.store()}return setting()};
let stop=null;
M.intro=(s,big)=>play(s,()=>script(s,big),'Fight introductions');
// Bon calls the result, then Cody raises the winner's hand. then() runs right away when the scene is off
M.outro=function(s,title,then){
  if(setting()==='off'||!s.result||!$('app')?.appendChild||!$('app').getBoundingClientRect)return then();
  M.handRaised=true;play(s,()=>verdict(s,title),'Official result',true).then(then);
};
function play(s,write,name,result){
  stop?.();const app=$('app');
  if(setting()==='off'||!app?.getBoundingClientRect||!app.appendChild)return Promise.resolve();
  const el=document.createElement('section'),cues=write(),esc=T.esc;let k=null,muted=setting()!=='sound';
  el.id='intro';el.setAttribute('role','dialog');el.setAttribute('aria-label',name);
  el.innerHTML='<canvas aria-hidden="true"></canvas><div id="callout"></div><div class="row"><button id="introsound"></button><button id="introskip" class="go">Skip</button></div>';
  app.appendChild(el);const cv=el.querySelector('canvas'),x=cv.getContext('2d'),box=el.querySelector('#callout'),sb=el.querySelector('#introsound');
  const label=()=>{sb.textContent=muted?'Sound off':'Sound on';sb.setAttribute('aria-pressed',!muted)};label();
  // Sound can only start from a tap, and this runs inside the tap on Fight
  const wake=()=>{try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A()}ac.resume?.();if(!k){k=rig(ac);k.main.gain.value=muted?0:.8}}catch{k=null}};
  wake();
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  return new Promise(resolve=>{
    let over=false,n=-1,start=0,wait=result?900:1750,prev=performance.now(),clock=0;
    const quiet=()=>{if(k){const o=k.main;o.gain.cancelScheduledValues(ac.currentTime);o.gain.setTargetAtTime(0,ac.currentTime,.03);setTimeout(()=>o.disconnect(),250);k=null}};
    const hush=()=>{if(document.hidden)done()};
    const done=()=>{if(over)return;over=true;stop=null;document.removeEventListener('visibilitychange',hush);quiet();el.remove();resolve()};
    stop=done;document.addEventListener('visibilitychange',hush);
    el.onclick=e=>{e.stopPropagation();if(e.target.closest('#introsound')){muted=!muted;M.introSetting(muted?'silent':'sound');wake();if(k)k.main.gain.setTargetAtTime(muted?0:.8,ac.currentTime,.02);label()}else if(e.target.closest('#introskip'))done()};
    const at=()=>ac?ac.currentTime+.04:0;
    if(k){load(k,cues.flatMap(c=>c.line.segs.map(v=>v.key)).filter(Boolean));if(!result)fanfare(k,at());crowd(k,at(),2.6,.09)}
    const say=q=>{
      const words=q.line.words,all=q.call?`${q.first?`<b>${esc(q.first)}</b>`:''}<i>“${esc(q.nick)}”</i><strong>${esc(q.last)}!</strong>${q.note2?`<p>${esc(q.note2)}</p>`:''}`:q.note?`<b>${esc(q.say)}</b><p>${esc(q.note)}</p>`:`<strong class="${q.close?'':'soft'}">${words.map(w=>`<span>${esc(w.text)}</span>`).join(' ')}</strong>`;
      box.className=q.who==null?'':q.who?'blue':'red';box.innerHTML=all;
      // Words land as he says them
      const parts=q.call?[...box.children]:q.note?[...box.children]:[...box.querySelectorAll('span')];
      const segs=q.line.segs,lastAt=q.line.starts.at(-1),nickAt=q.first?q.line.starts[1]:0;
      q.times=q.call?(q.first?[0,nickAt,lastAt,q.line.length]:[0,lastAt,q.line.length]):q.note?[0,.75]:words.map(w=>w.at);q.parts=parts;if(!still)parts.forEach(p=>p.style.visibility='hidden');
      if(k){sayLine(k,q.line,at(),q.mood);if(q.call){crowd(k,at()+lastAt+.7,2.6,.16);if(!q.finale)sting(k,at()+q.line.length+.05,q.who===0)}if(q.meow)meow(k,at()+q.line.length+(q.close?.75:.1));if(q.roll)drums(k,at()+q.line.length-.1,1.1);if(q.finale){fanfare(k,at()+q.line.length+.1);crowd(k,at()+q.line.length,4,.2)}if(q.close){sting(k,at()+q.line.length,true);bell(k,at()+q.line.length+.25)}if(n===0)crowd(k,at()+q.line.length-.6,1.8,.12)}
    };
    function frame(now){
      if(over)return;const dt=Math.min(100,now-prev);prev=now;clock+=dt;
      if(clock-start>=wait){n++;start=clock;if(n>=cues.length)return done();const q=cues[n];say(q);wait=q.line.length*1000+(q.finale?3400:q.roll?950:q.call?1050:q.close?1500:q.meow?820:q.note?620:330)}
      const q=cues[n]||{},t=(clock-start)/1000;
      if(q.parts)q.parts.forEach((p,i)=>{if(t>=q.times[i])p.style.visibility=''});
      const seg=q.line?.segs.find(v=>t>=v.at&&t<v.at+v.d),env=seg&&k?.clips.get(seg.key)?.env[(t-seg.at)/.045|0],open=!seg?0:env==null?Math.floor(t*9)%3:env>.42?2:env>.12?1:0;
      const w=Math.min(180,Math.max(100,Math.round(82*(cv.clientWidth||112)/(cv.clientHeight||82))));if(q.cody){codyScene(cv,x,s,!q.finale?0:(t-(q.raise??q.times.at(-2)))*1000);requestAnimationFrame(frame);return}
      if(cv.width!==w*2||cv.height!==164){cv.width=w*2;cv.height=164}
      const mew=q.meow?t-q.line.length-(q.close?.75:.1):-1,cat=mew>0&&mew<.62?(q.close?2:1):q.close&&mew>=.62?2:0;
      scene(x,w,s,n<0?{}:q,n<0?0:clock-start,open,still,cat);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);el.querySelector('#introskip').focus({preventScroll:true});
  });
}
M.introArt={verdict,TUNE,announcer,scene,plan,sounds,script,rig,fanfare,crowd,sting,bell,speak,meow,line,load,chip,sayLine};
}
