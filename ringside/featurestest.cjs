// Career extras: legacy card, called shots, boss arcs, dilemmas, short notice, tape, cutman, guest partner, injuries,
// old saves. Uses the built page, like careertest.
const fs=require('fs'),orig=fs.readFileSync('ringside/check.cjs','utf8'),disk={}
global.localStorage={getItem:k=>disk[k]??null,setItem:(k,v)=>disk[k]=String(v)}
let clip=null,clipMode='ok'
Object.defineProperty(global,'navigator',{configurable:true,get:()=>clipMode==='none'?{}:{clipboard:{writeText:t=>clipMode==='ok'?(clip=t,Promise.resolve()):Promise.reject(Error('denied'))}}})
eval(orig.slice(0,orig.indexOf('for(let t=0;'))+orig.slice(orig.indexOf('function tap('),orig.indexOf("tap('start')"))+`
const assert=require('assert'),C=MMA.career,save=TOTT.save,act=MMA.careerUI.act,html=()=>el('cbody').innerHTML
const clone=x=>JSON.parse(JSON.stringify(x)),stable=s=>assert.equal(JSON.stringify(C.normalize(clone(s))),JSON.stringify(s))
const clean=()=>assert(!/undefined|NaN|\\[object/.test(html()),html().match(/.{60}(undefined|NaN|\\[object).{40}/)?.[0])
const never=()=>.999,always=()=>0
const fresh=(name='Kid')=>{const s=C.normalize({}),k=C.start(s,{base:'p-mann',name});return [s,k]}
const fight=(s,k,opp,res='win',{method='KO',rnd=never,hp,short}={})=>{
  if(opp){k.bout={opp,title:false,rival:false,purse:C.purse(k,{id:opp}),s:null,...(short?{short:true}:{})};if(k.shot&&k.shot[0]===opp)k.bout.shot=k.shot[1]}
  const f=MMA.create(C.me(k),C.fighter(k.bout.opp,k),3,5);f.f.forEach(x=>x.rs.push({kicks:0,td:0,kd:0,slams:0}));if(hp)Object.assign(f.f[0],hp)
  f.phase='over';f.result={winner:res==='win'?0:res==='loss'?1:null,method,round:1};return C.finish(s,f,0,rnd)}

// OLD SAVES: a career saved before these features loads with everything kept and the new fields empty
{const [s,k]=fresh('Old Timer');k.money=4321;k.rec=[5,2,0];k.kit=['uppercut'];const o=clone(s);for(const f in C.EXTRAS)delete o.career[f]
 const n=C.normalize(clone(o));assert.equal(n.career.money,4321);assert.deepEqual(n.career.rec,[5,2,0]);assert.deepEqual(n.career.kit,['uppercut'])
 for(const f in C.EXTRAS)assert.deepEqual(n.career[f],C.EXTRAS[f],f);stable(n);assert(!('legacy' in n))
 // a fight left open by an old version still finishes
 o.career.bout={opp:o.career.pick,title:false,rival:false,purse:C.purse(o.career,{}),s:null};const m=C.normalize(clone(o));assert(m.career.bout);assert(fight(m,m.career,null))
 // damaged new fields are dropped, not fatal
 const d=C.normalize({career:{...clone(s.career),shot:'x',dilemma:'nope',short:{opp:'gone'},injury:{type:'??'},seen:5},legacy:{a:1}})
 assert.equal(d.career.shot,null);assert.equal(d.career.dilemma,null);assert.equal(d.career.short,null);assert.equal(d.career.injury,null);assert.deepEqual(d.career.seen,[]);assert(!d.legacy)}
// and through the real storage key
{const [s]=fresh('Stored');for(const f in C.EXTRAS)delete s.career[f];const back=C.normalize(JSON.parse(JSON.stringify(s)));assert.equal(back.career.me.name,'Stored')}

// SCENES: the belt after a title win, the front page after the first Crab win, gone after the next fight
{const [s,k]=fresh('Page One');fight(s,k,'crab');assert.equal(k.moment,'boss');stable(s);fight(s,k,'brusk');assert.equal(k.moment,null)
 fight(s,k,'crab');assert.equal(k.moment,null,'only the first time')
 k.bout={opp:'dom',title:true,rival:false,purse:C.purse(k,{title:true}),s:null};fight(s,k,null);assert.equal(k.moment,'belt');stable(s)
 k.bout={opp:'brusk',title:true,rival:false,purse:C.purse(k,{title:true}),s:null};fight(s,k,null);assert.equal(k.moment,null,'a defense is not a new champion')
 assert.deepEqual(C.legacy(k).look,{base:k.base,face:k.face})}

// CALL YOUR SHOT: only before boss, title or rival fights, free, pays on a hit and costs on a miss
{const [s,k]=fresh();const plain=C.offers(k).find(o=>!C.canCall(k,o));k.pick=plain.id;assert(!C.callShot(k,'trash'))
 k.h2h.crab=[0,1,0];const big=C.offers(k).find(o=>C.canCall(k,o));assert(big,'a boss or rival on offer');k.pick=big.id
 const camp=k.camp;assert(C.callShot(k,'ko'));assert.equal(C.called(k,big.id),'ko');assert(C.callShot(k,'ko'));assert.equal(k.shot,null);assert(C.callShot(k,'trash'));assert.equal(k.camp,camp);stable(s)
 assert(C.book(k,1));assert.equal(k.bout.shot,'trash');assert.equal(k.shot,null);stable(s)
 const run=(kind,res,method)=>{const [s,k]=fresh();k.hype=40;k.money=10000;if(kind)k.shot=['brusk',kind];const r=fight(s,k,'brusk',res,{method});return [k.hype,r.total,k.calls]}
 const base={win:run(null,'win','KO'),loss:run(null,'loss','KO'),dec:run(null,'win','Unanimous decision'),sub:run(null,'win','Submission')}
 for(const [kind,res,method,key,hit] of [['humble','win','KO','win',1],['humble','loss','KO','loss',0],['trash','win','KO','win',1],['trash','loss','KO','loss',0],['ko','win','TKO','win',1],['ko','win','Unanimous decision','dec',0],['sub','win','Submission','sub',1],['sub','win','KO','win',0]]){
  const [hype,total,calls]=run(kind,res,method),[h0,t0]=base[key];assert.equal(calls,hit,kind+res+method)
  if(hit){assert(hype>h0,kind);kind==='humble'?assert.equal(total,t0):assert(total>t0)}else{kind==='humble'?assert(hype>=h0&&total===t0):assert(hype<h0&&total<t0,kind+res)}}
}

// BOSS ARCS: new words, bigger purse, a trilogy decider
{const [s,k]=fresh();assert.equal(C.arc(k,'brusk'),null);const p=C.purse(k,{id:'brusk'}).show
 k.h2h.brusk=[1,0,0];let a=C.arc(k,'brusk');assert.equal(a.label,'Rematch');assert.equal(C.purse(k,{id:'brusk'}).show,Math.round(p*1.25/10)*10);const l1=a.line
 k.h2h.brusk=[0,1,0];assert.notEqual(C.arc(k,'brusk').line,l1)
 k.h2h.brusk=[1,1,0];a=C.arc(k,'brusk');assert.equal(a.label,'Trilogy decider');assert.equal(C.purse(k,{id:'brusk'}).show,Math.round(p*1.5/10)*10);assert(![l1].includes(a.line))
 k.h2h.brusk=[2,0,0];assert.equal(C.arc(k,'brusk').label,'Trilogy');const made=k.ladder.find(id=>k.pool[id]);k.h2h[made]=[1,1,0];assert.equal(C.arc(k,made),null)
 for(const id of [...C.BOSSES,C.BOOKIE]){assert(C.ARCS[id],'no lines for '+id);assert.equal(C.ARCS[id].length,3)}}

// DILEMMAS: every option can be taken, gives and takes, and they come seldom
{assert(C.dilemmas.length>=10);assert.equal(new Set(C.dilemmas.map(d=>d.id)).size,C.dilemmas.length)
 const state=k=>[k.money,k.hype,k.camp,k.hidden.iq,...Object.values(k.stats),...Object.values(k.wear).map(v=>-v)]
 for(const d of C.dilemmas)for(const side of ['a','b'])for(const roll of [never,always]){
  const [s,k]=fresh();Object.assign(k,{money:100000,hype:50,dilemma:d.id,gym:'elite'});k.hidden.iq=60;for(const z in k.wear)k.wear[z]=10;k.stats.sub=60
  const was=state(k),ch=C.choices(k);assert.equal(ch.length,2);assert(ch.every(c=>c.label&&c.gain&&c.cost&&c.ok),d.id)
  assert(C.decide(k,side,roll),d.id);assert.equal(k.dilemma,null);const now=state(k),up=now.some((v,i)=>v>was[i]+1e-9),down=now.some((v,i)=>v<was[i]-1e-9)
  if(d.id==='cards'&&side==='a')assert(up!==down);else assert(up&&down,d.id+side+' needs a gain and a cost');assert(Object.values(k.wear).every(v=>v>=0&&v<=35));stable(s)}
 const [s,k]=fresh();k.dilemma='shift';k.camp=0;assert.equal(C.decide(k,'a'),null);assert.equal(k.dilemma,'shift');assert(C.decide(k,'pass'));assert.equal(k.dilemma,null)
 // over a long run: at least four fights apart, no repeats until the pool is used up
 let at=[],ids=[];for(let n=1;n<=60;n++){C.between(k,()=>.01);if(k.dilemma){at.push(k.rec[0]);ids.push(k.dilemma);k.dilemma=null}k.rec[0]++;k.limit=200}
 assert(at.every((n,i)=>!i||n-at[i-1]>=4));assert.equal(new Set(ids.slice(0,C.dilemmas.length)).size,Math.min(ids.length,C.dilemmas.length))}

// SHORT NOTICE: a higher ranked man, no camp, damage comes along, more money, a bigger jump
{const [s,k]=fresh();k.rec=[6,0,0];k.dilAt=6;const r=C.rank(k);C.between(k,()=>.1);assert(k.short);assert(C.rank(k,k.short.opp)<r);assert(k.pool[k.short.opp]);stable(s)
 const t=clone(s);assert(C.train(t.career,'striking'));assert.equal(t.career.short,null)
 k.wear.head=12;const opp=k.short.opp,at=C.rank(k,opp);assert.equal(C.shortPurse(k).show,Math.round(C.purse(k,{}).show*1.6/10)*10)
 assert(C.takeShort(k));const f=C.book(k,3);assert(f);assert.equal(f.f[0].head,88);assert.equal(k.camp,0);assert(k.bout.short&&k.bout.opp===opp);stable(s)
 const n=fight(s,k,null,'win',{method:'Unanimous decision'});assert(n.to<at||n.to===1,n.to+' '+at)}

// STUDY THE TAPE: one session, one fight, a plan and a better read
{const [s,k]=fresh();k.camp=3;const iq=k.hidden.iq;assert(C.study(k));assert.equal(k.camp,2);assert(!C.study(k));stable(s)
 const p=C.tapePreview(k);assert(MMA.areas[p.area]&&MMA.tempos[p.tempo]&&MMA.areas[p.his])
 const f=C.book(k,1);assert.equal(f.f[0].hidden.iq,iq+C.TAPE_IQ);assert.equal(k.hidden.iq,iq);assert(k.bout.tape);assert.equal(k.tape,null);stable(s);k.bout=null
 k.tape=k.ladder[1];const g=C.book(k,1);assert.equal(g.f[0].hidden.iq,iq);k.bout=null;k.camp=0;assert(!C.study(k))}

// CUTMAN: between rounds, only when hurt, once
{const [s,k]=fresh();const f=C.book(k,1);assert.deepEqual(C.cutZones(f),[]);f.round=1;assert.deepEqual(C.cutZones(f),[]);f.f[0].head=40;f.f[0].legs=90
 assert.deepEqual(C.cutZones(f),['head']);assert(!C.cutman(f,'legs'));assert(C.cutman(f,'head'));assert.equal(f.f[0].head,40+C.CUT_HEAL);assert(!C.cutman(f,'head'));assert.deepEqual(C.cutZones(f),[])
 f.round=2;assert.deepEqual(C.cutZones(f),['head']);f.round=f.rounds;f.phase='over';assert.deepEqual(C.cutZones(f),[])}

// GUEST PARTNER: beaten bosses only, a fee, a session, his move, one a camp
{const [s,k]=fresh();k.camp=3;k.money=1e5;assert.deepEqual(C.partners(k),[]);k.h2h.brusk=[1,0,0];k.h2h.dunmo=[0,1,0]
 const [p]=C.partners(k);assert.equal(C.partners(k).length,1);assert.equal(p.id,'brusk');assert(p.fee>=1500&&MMA.moves[p.move].tech)
 k.money=p.fee-1;assert(!C.hire(k,'brusk'));k.money=p.fee;assert(C.hire(k,'brusk'));assert.equal(k.money,0);assert.equal(k.camp,2);assert(k.kit.includes(p.move));assert(!C.hire(k,'brusk'));stable(s)
 for(const id of [...C.BOSSES,C.BOOKIE])k.h2h[id]=[1,0,0];k.guest=null;for(const p of C.partners(k))assert(!MMA.moves[p.move].finisher&&!MMA.moves[p.move].own,p.id)
 fight(s,k,'brusk');assert.equal(k.guest,null)}

// INJURIES: rare, mild, pay or wait two fights
{const [s,k]=fresh();k.money=1e5;fight(s,k,'brusk','loss',{rnd:()=>.1,hp:{head:30}});assert.equal(k.injury.type,'cut');assert.equal(C.me(k).start.head<=88,true);stable(s)
 const m=k.money;assert(C.healInjury(k));assert.equal(k.injury,null);assert(k.money<m)
 k.injury={type:'hand',left:2};assert.equal(C.me(k).ppw,k.stats.ppw-6);fight(s,k,'brusk');assert.equal(k.injury.left,1);fight(s,k,'brusk');assert.equal(k.injury,null)
 k.money=0;k.injury={type:'cut',left:2};assert(!C.healInjury(k))
 let n=0,x=1;const rnd=()=>(x=(x*16807)%2147483647)/2147483647;for(let i=0;i<2000;i++){const [s,k]=fresh();fight(s,k,'brusk','win',{rnd});if(k.injury)n++}assert(n/2000<.12,'too many injuries '+n)}

// LEGACY CARD and the screens
;(async()=>{
 act('base','p-soto');act('start');const c=save.career;c.camp=3
 for(const d of C.dilemmas){c.dilemma=d.id;act('tab','fight');assert(html().includes(d.title));clean()}
 c.money=50000;act('dilemma','a');assert.equal(c.dilemma,null);assert(html().includes('It cost you'))
 c.injury={type:'cut',left:2};act('tab','fight');assert(html().includes('Cut over the eye'));act('heal');assert.equal(c.injury,null)
 c.h2h.crab=[0,1,0];c.ladder.splice(c.ladder.indexOf('me'),1);c.ladder.splice(c.ladder.indexOf('crab')+1,0,'me');assert(C.offers(c).some(o=>o.id==='crab'));act('pick','crab');assert(html().includes('Rematch')&&html().includes('Call your shot'));act('shot','trash');assert.equal(c.shot[1],'trash');clean()
 c.camp=3;act('study');assert(html().includes('Tape studied'));clean()
 c.rec=[6,1,0];c.shortAt=0;c.dilAt=7;c.did=[];c.tape=null;C.between(c,()=>.1);act('tab','fight');assert(html().includes('SHORT NOTICE'));clean();act('short','pass');assert.equal(c.short,null)
 c.h2h.brusk=[1,0,0];c.camp=3;act('tab','gym');assert(html().includes('Guest training partner'));act('hire','brusk');assert(c.kit.length);clean()
 c.shortAt=0;c.did=[];C.between(c,()=>.1);act('tab','fight');act('short','take');assert.equal(TOTT.G.mode,'career');assert(c.bout.short)
 // cutman and tape show between rounds in the real fight screen
 const f=TOTT.G.s;c.bout.tape=true;f.round=1;f.phase='plan';f.cards.forEach(x=>x.push([10,9]));f.f.forEach(x=>x.plan={area:'feet',tempo:'normal'});f.f[0].head=30;tap('a-feet',{area:'feet'});assert(el('acts').innerHTML.includes('Cutman')&&el('acts').innerHTML.includes('Tape says'))
 tap('cut-head',{cut:'head'});assert.equal(f.f[0].head,38);assert(el('acts').innerHTML.includes('did what he could'));assert.equal(JSON.parse(disk['tott.v1']).career.bout.s.cut,1)
 c.bout=null
 // end of the road: farewell, early retirement, a ban
 c.rec=[20,4,0];c.titles=1;c.defenses=c.most=3;c.beltAge=26;c.beatDom=true;c.finishes=12;c.calls=3;c.limit=24
 const g=C.legacy(c);assert(['S','A'].includes(g.grade),g.grade);for(const w of ['Champion young, at 26','Beat Dom','Never took a dive','12 finishes'])assert(g.feats.includes(w),w);assert(g.text.includes('Grade '+g.grade)&&g.text.length<500)
 act('tab','fight');assert(html().includes('Copy to send friends'));clean()
 const note=()=>el('copied').textContent
 clipMode='ok';act('copy');await new Promise(r=>setTimeout(r,5));assert.equal(clip,g.text);assert(note().startsWith('Copied'))
 for(const mode of ['reject','none']){clipMode=mode;el('copied').textContent='';el('copytext').hidden=true;act('copy');await new Promise(r=>setTimeout(r,5));assert(note().startsWith('Could not copy'),mode);assert.equal(el('copytext').hidden,false)}
 act('retire','yes');assert.equal(save.career,null);assert.equal(save.legacy.grade,g.grade);assert(html().includes('Last career'));clean();stable(save)
 clipMode='ok';clip=null;act('copy');assert.equal(clip,save.legacy.text)
 act('base','p-soto');act('start');save.career.revoked=true;save.career.bets.taken=5;act('tab','fight');assert(html().includes('Grade F'));clean();act('restart');assert.equal(save.legacy.grade,'F');assert(!save.legacy.feats.includes('Never took a dive'))
 // Whole careers with every extra used at random: nothing breaks, every one ends on time
 let x=7;const rnd=()=>(x=(x*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)],seen={dil:0,short:0,injury:0,shot:0,hire:0,cut:0,fights:0}
 for(let n=0;n<12;n++){const [s,k]=fresh('Sim '+n)
  while(!k.revoked&&!C.done(k)){
   if(C.needsContract(k))C.signContract(k,'steady')
   if(k.dilemma){seen.dil++;C.decide(k,pick(['a','b','pass']),rnd)||C.decide(k,'pass')}
   if(k.injury&&rnd()<.5)C.healInjury(k)
   let short=false;if(C.shortOpen(k)){seen.short++;if(rnd()<.5)short=C.takeShort(k)}
   if(!short){k.pick=pick(C.offers(k)).id;if(rnd()<.3)C.study(k);const p=C.partners(k).find(p=>!p.why);if(p&&C.hire(k,p.id))seen.hire++;while(k.camp>0){if(!C.train(k,pick(C.gym(k.gym).drills)))break}
    if(C.callShot(k,pick(['humble','trash','ko','sub'])))seen.shot++}
   const f=C.book(k,(rnd()*1e9)|0);assert(f,'could not book')
   while(f.phase!=='over'){if(f.phase==='plan'){const z=C.cutZones(f)[0];if(z&&C.cutman(f,z))seen.cut++;MMA.startRound(f,MMA.planAI(f,0),MMA.planAI(f,1))}else MMA.step(f,MMA.think(f,0),MMA.think(f,1))}
   assert(C.finish(s,f,0,rnd));seen.fights++;if(k.injury)seen.injury++
   assert(k.money>=0&&Number.isFinite(k.money)&&k.hype>=0&&k.hype<=100);assert(MMA.STATS.every(z=>Number.isFinite(k.stats[z])));stable(s)}
  assert(C.fights(k)<=C.LIMIT);assert(C.legacy(k).text)}
 assert(seen.dil&&seen.short&&seen.shot&&seen.hire&&seen.cut,JSON.stringify(seen))
 console.log('Career extras verified, old saves included.',JSON.stringify(seen))
 process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)})
`)
