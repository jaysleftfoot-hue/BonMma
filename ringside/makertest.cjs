// Made fighters, the career division they fill, and unlocking the named roster in Fight Now
const assert=require('assert');require('../local/game/data.js');require('../local/game/engine.js');MMA.dom=require('./dom.js');if(!MMA.roster.some(f=>f.id==='dom'))MMA.roster.push(MMA.dom.fighter)
require('../local/game/maker.js');require('../local/game/career.js')
const M=MMA,K=M.maker,C=M.career,clone=x=>JSON.parse(JSON.stringify(x))
let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647
const faces=new Set(),names=new Set(),styles={}
for(let i=1;i<4000;i++){const ovr=60+i%36,f=K.make({seed:i*7919,ovr});faces.add(JSON.stringify(f.look));names.add(f.name);styles[f.style]=(styles[f.style]||0)+1
 assert(Math.abs(M.overall(f)-ovr)<=4,f.name+M.overall(f)+' '+ovr);assert.equal(f.name.split(' ').length,2);assert(f.nick&&f.home&&f.bio&&f.tag&&M.specs.includes(f.spec)&&M.styles[f.style])
 for(const k of M.STATS)assert(f[k]>=10&&f[k]<=99);for(const k of M.HIDDEN)assert(f.hidden[k]>=0&&f.hidden[k]<=100);for(const k of M.TENDS)assert(M.tend(f,k)>=0&&M.tend(f,k)<=100)
 for(const k of f.kit)assert(M.moves[k].tech&&M.knows(f,k)&&!M.retired.includes(k),k);for(const t of ['punch','kick'])assert(f.kit.filter(k=>M.typeOf(k)===t).length<=M.types[t].slots)
 if(f.sigs){assert(M.typeOf(f.sigs[0])&&M.knows(f,f.sigs[0]));assert(f.sigName)}
 for(const k of ['d','s','m','t','h','a','b','r','g','l'])assert(/^#[0-9a-f]{6}$/i.test(f.look[k]));assert(K.cuts.includes(f.look.cut)&&K.cuts.includes(f.look.frame))}
assert(faces.size>3900&&names.size>600,'variety '+faces.size+' '+names.size);for(const s in M.styles)assert(styles[s]>300,s)
// same seed, same man; a new overall or style keeps the face and the name
{const a=K.make({seed:77,ovr:70}),b=K.make({seed:77,ovr:90,style:'Brawler'});assert.deepEqual(a,K.make({seed:77,ovr:70}));assert.deepEqual([a.name,a.nick,a.look,a.home],[b.name,b.nick,b.look,b.home]);assert(M.overall(b)>M.overall(a)+12)}
// nobody shares a name with the roster, and none is a real champion
const pro=/pereira|silva|jones|nurmagomedov|mcgregor|adesanya|usman|oliveira|poirier|gaethje|holloway|volkanovski|makhachev|ngannou|miocic|cormier|khabib|chimaev|topuria|edwards|aldo|diaz|sterling|yan$|dvalishvili|figueiredo|moreno|pantoja|costa|santos/i
for(const h of K.homes)for(const n of h.l.split(' ')){assert(!pro.test(n),n);assert(!M.roster.some(f=>f.name.endsWith(' '+n)),n)}
// they fight full fights against everyone
for(let i=0;i<250;i++){const s=M.create(K.make({seed:i*31+5,ovr:64+i%30}),i%3?K.make({seed:i*77+9,ovr:64+i%30}):M.roster[i%M.roster.length],3,i);while(s.phase!=='over'){if(s.phase==='plan')M.startRound(s,M.planAI(s,0),M.planAI(s,1));else{for(const j of [0,1]){const m=M.moment(s,j);if(m)M.choose(s,j,m,M.chooseAI(s,j,m))}for(const e of M.step(s,M.think(s,0),M.think(s,1)))assert(!/undefined|[{}]/.test(e.text),e.text)}}}
// Fight Now: six starters, two a specialty, the other eleven are career bosses
assert.equal(C.STARTERS.length,6);assert.equal(C.BOSSES.length,11);assert.equal(C.BOSSES[0],'dom');assert(!C.BOSSES.includes('king')&&C.UNLOCKS.includes('king'));for(const sp of M.specs)assert.equal(C.STARTERS.filter(id=>M.roster.find(f=>f.id===id).spec===sp).length,2)
{const s=C.normalize({});for(const f of M.roster)assert.equal(C.isOpen(s,f.id),C.STARTERS.includes(f.id))}
// every career is a different division with all eleven bosses in it
const start=()=>{const s=C.normalize({});return [s,C.start(s,{face:K.seed(),name:'Test Man',style:'Boxer'})]}
const [s1,a]=start(),[,b]=start();assert.equal(a.ladder.length,C.SIZE);assert.equal(a.ladder[0],'dom');assert(C.BOSSES.every(id=>a.ladder.includes(id)));assert(a.ladder.filter(id=>b.ladder.includes(id)).length<=C.BOSSES.length+2)
{const o=a.ladder.slice(0,-1).map(id=>M.overall(C.fighter(id,a)));for(let i=1;i<o.length;i++)assert(o[i]<=o[i-1]+5)}
assert.equal(JSON.stringify(C.normalize(clone(s1))),JSON.stringify(s1));assert(JSON.stringify(s1).length<6000)
// beating a boss opens him for good, once, whoever holds the belt; losing, drawing and made fighters open nobody
// Crab is always the first boss: nobody else with a lock is offered before you meet him, and he calls after two fights
for(let k=0;k<60;k++){const [s,c]=start();for(let n=0;n<4;n++){const of=C.offers(c),names=of.filter(o=>o.boss&&!o.title).map(o=>o.id);
 if(n<C.CALLOUT)assert.deepEqual(names,[],'too early');else if(!c.h2h.crab){assert.equal(of[0].id,'crab');assert(of[0].first&&of.length<=4);assert.deepEqual(names,['crab'])}
 assert(of.length>=3);const o=of[0];c.pick=o.id;const f=C.book(c,k*99+n);if(o.id==='crab')assert(M.overall(C.fighter('crab',c))<80&&M.overall(M.roster.find(f=>f.id==='crab'))>=90);
 f.f.forEach(x=>x.rs.push({kicks:0,td:0,kd:0,slams:0}));f.phase='over';f.result={winner:n===2?1:0,method:'KO',detail:'x',round:1,time:50};const r=C.finish(s,f);if(n===1)assert(r.news.some(x=>x.startsWith('BOSS FIGHT')))}}
const beat=(s,c,id,res)=>{c.bout={opp:id,title:false,rival:false,s:null};const f=M.create(C.me(c),C.fighter(id,c),3,5);f.f.forEach(x=>x.rs.push({kicks:0,td:0,kd:0,slams:0}));f.phase='over';f.result={winner:res,method:'KO',round:1};return C.finish(s,f,0,rnd)}
{const [s,c]=start();beat(s,c,'renn',1);beat(s,c,'renn',null);beat(s,c,c.ladder.find(id=>c.pool[id]),0);assert.deepEqual(s.unlocked,[]);const n=beat(s,c,'renn',0);assert.deepEqual(s.unlocked,['renn']);assert(n.news.some(x=>/Kaito Renn is unlocked/.test(x)));assert(!beat(s,c,'renn',0).news.some(x=>/unlocked/.test(x)));assert.deepEqual(s.unlocked,['renn']);assert(C.isOpen(s,'renn')&&!C.isOpen(s,'dom'))
 // unlocks outlive the career, and the next one no longer marks him
 C.start(s,{face:3,name:'Next',style:'Wrestler'});assert.deepEqual(s.unlocked,['renn']);assert(!C.locked(s.career,'renn')&&C.locked(s.career,'dom'));assert(C.start(s,{base:'renn',name:'As Renn'}))}
// a boss you climbed past stays on offer
// THE BOOKIE: never before the third fight, only outside New Game Plus. Five bars end the career
{const [s,c]=start();assert(!c.ladder.includes('king'));for(let i=0;i<2;i++){assert(!c.bets.offer);c.pick=C.offers(c)[0].id;const f=C.book(c,i);assert(!c.bout.fix);f.f.forEach(x=>x.rs.push({kicks:0,td:0,kd:0,slams:0}));f.phase='over';f.result={winner:0,method:'KO',round:1};C.finish(s,f,0,()=>0)}
 assert(c.bets.offer,'he calls');assert(C.passBet(c)&&!c.bets.offer&&c.bets.taken===0&&!C.takeBet(c));
 const run=(res,extra={})=>{c.bets.offer=true;c.bets.mad=0;assert(C.takeBet(c)&&c.bets.on);c.pick=C.offers(c)[0].id;const pay=C.betPay(c,C.offers(c)[0]),f=C.book(c,9);assert(f&&c.bout.fix===pay&&pay>=600);assert.equal(JSON.stringify(C.normalize(clone(s)).career.bets),JSON.stringify(c.bets));f.f.forEach(x=>x.rs.push({kicks:0,td:0,kd:0,slams:0}));f.phase='over';f.result={winner:res,method:'TKO',round:2,...extra};const m=c.money,r=C.finish(s,f,0,()=>0);assert.equal(c.money,m+r.total);return [r,pay]}
 let [r,pay]=run(1,{dive:true});assert(r.pay.some(p=>/services rendered/.test(p.label)&&p.amt===pay)&&c.bets.taken===1&&!c.bets.on&&!c.revoked);
 [r]=run(0);assert(r.pay.some(p=>/collecting/.test(p.label)&&p.amt<0)&&c.bets.taken===2&&c.bets.mad===4&&!c.bets.offer,'he is angry');
 [r]=run(1,{dive:true,round:1});assert(c.bets.taken===4&&r.news.some(x=>/Final warning/.test(x)),'round one counts twice');
 const open=[...s.unlocked];[r]=run(1);assert(c.revoked&&r.news.some(x=>/CONTRACT REVOKED/.test(x)));assert.equal(C.book(c,1),null);assert.equal(C.retire(s),null);assert(!C.takeBet(c));assert(C.normalize(clone(s)).career.revoked);assert.deepEqual(s.unlocked,open)}
// in New Game Plus he fights instead: a boss on the ladder, beaten once and he is yours, and nobody calls
{const [s]=start();s.unlocked=['dom'];s.hall=[{name:'Old Man',nick:'x',style:'Boxer',face:3,base:'p-soto',rec:[14,3,0],titles:1,defenses:1,best:88,kit:[],lvl:3,cash:900,gen:1}];const c=C.start(s,{face:9,name:'Plus Man',style:'Boxer',coach:0});assert.equal(c.gen,2);assert(c.ladder.includes('king')&&c.ladder.length===C.SIZE&&C.locked(c,'king'));assert.equal(JSON.stringify(C.normalize(clone(s))),JSON.stringify(s));
 for(let i=0;i<8;i++){const r=beat(s,c,c.ladder.find(id=>c.pool[id]),0);assert(!c.bets.offer)}c.bets.offer=true;assert(!C.takeBet(c));beat(s,c,'king',0);assert(s.unlocked.includes('king'))}
// Christian is always the last man before Dom: #1 from the start, hidden until you are close, and there is no title shot around him
for(let t=0;t<40;t++){const [s,c]=start();assert.equal(c.ladder[1],C.LAST);c.h2h.crab=[1,0,0];s.unlocked.push('crab');c.open.push('crab');const at=r=>{c.ladder=c.ladder.filter(x=>x!=='me');c.ladder.splice(r,0,'me')}
 c.streak=5;for(const r of [12,8,5,4]){at(r);assert(!C.offers(c).some(o=>o.id===C.LAST||o.id==='dom'),'too early '+r)}
 for(const r of [3,2,1]){at(r);const of=C.offers(c);assert(of[0].id===C.LAST&&of[0].last&&!of.some(o=>o.id==='dom'),'in the way '+r);assert(of.length>=3&&of.length<=4)}
 c.hype=50;assert(C.sponsorOffers(c).some(x=>x.id==='manager'));assert(C.signSponsor(c,'manager'));const n=beat(s,c,C.LAST,0);assert(s.unlocked.includes(C.LAST)&&!c.sponsors.some(x=>x.id==='manager')&&!C.sponsorOffers(c).some(x=>x.id==='manager'));assert(n.news.some(x=>/off the menu/.test(x)));at(1);assert(C.offers(c).some(o=>o.id==='dom'&&o.title))}
{const [s,c]=start();c.h2h.crab=[0,1,0];c.ladder=c.ladder.filter(x=>x!=='me');c.ladder.splice(2,0,'me');const o=C.offers(c).filter(x=>x.boss&&x.rank>2);assert(o.length>=1)}
// long careers stay whole: full division, unique names, nobody lost, saves stable
for(let t=0;t<12;t++){const [s,c]=start();let made=new Set(Object.keys(c.pool));for(let i=0;i<60;i++){const o=C.offers(c);assert(o.length>=1&&o.length<=4&&new Set(o.map(x=>x.id)).size===o.length);if(C.needsContract(c))C.signContract(c,'steady');beat(s,c,o[Math.floor(rnd()*o.length)].id,rnd()<.62?0:1);Object.keys(c.pool).forEach(x=>made.add(x))
  assert.equal(c.ladder.length,C.SIZE);assert.equal(new Set(c.ladder).size,C.SIZE);assert(C.BOSSES.every(id=>c.ladder.includes(id)));assert.equal(Object.keys(c.pool).length,C.SIZE-1-C.BOSSES.length);const n=c.ladder.filter(id=>id!=='me').map(id=>C.fighter(id,c).name.split(' ').pop());assert.equal(new Set(n).size,n.length)}
 assert(made.size>14,'new blood '+made.size);assert.equal(JSON.stringify(C.normalize(clone(s))),JSON.stringify(s))}
console.log('Maker verified.',faces.size,'faces,',names.size,'names. Division of',C.SIZE,'with',C.BOSSES.length,'bosses, unlocks and turnover hold up')
// COACH MODE: a career is LIMIT fights, age tells, and the retired fighter coaches the next one, for ever
{const [s,c]=start();assert.equal(C.retire(s),null);const before=()=>c.stats.psp;let prime
 for(let i=0;i<C.LIMIT;i++){assert(!C.done(c));if(C.needsContract(c))C.signContract(c,'steady');if(i===C.PRIME)prime=before();c.pick=C.offers(c)[0].id;beat(s,c,c.pick,i%4?0:1)}
 assert(C.done(c)&&C.left(c)===0&&C.age(c)>30);assert(c.stats.psp<prime-4);assert.equal(C.book(c,1),null);assert.equal(JSON.stringify(C.normalize(clone(s))),JSON.stringify(s))
 c.kit=['uppower','teep','heelhook'];c.money=1e6;const h=C.retire(s);assert.equal(s.career,null);assert.deepEqual(s.hall,[h]);assert.equal(h.gen,1);assert(h.lvl>=3&&h.lvl<=5&&h.cash<=6000);assert.equal(C.retire(s),null)
 // locked until this save has beaten Dom: a coach is refused, the wall still remembers him
 {const lockedSave=clone(s);lockedSave.unlocked=lockedSave.unlocked.filter(x=>x!=='dom');assert(!C.plusOpen(lockedSave));const k=C.start(lockedSave,{face:4,name:'No Coach',style:'Boxer',coach:0});assert.equal(k.coach,null);assert.equal(k.gen,1);assert.equal(lockedSave.hall.length,1);
  k.ladder=['dom','me',...k.ladder.filter(x=>x!=='dom'&&x!=='me')];k.bout={opp:'dom',title:true,rival:false,s:null};const f=M.create(C.me(k),C.fighter('dom',k),5,5);f.f.forEach(x=>x.rs.push({kicks:0,td:0,kd:0,slams:0}));f.phase='over';f.result={winner:0,method:'KO',round:1};const n=C.finish(lockedSave,f,0,rnd);assert(k.belt&&C.plusOpen(lockedSave)&&n.news.some(x=>/New Game Plus/.test(x)))}
 s.unlocked=[...new Set([...s.unlocked,'dom'])];assert(C.plusOpen(s));
 const p=C.perks(h),plain=(C.normalize({}),start()[1]),n=C.start(s,{face:9,name:'Second Man',style:'Boxer',coach:0});assert.equal(n.gen,2);assert.equal(n.coach.name,h.name);assert(M.overall(C.me(n))>=M.overall(C.me(plain))+p.start-1);assert(n.hidden.iq>plain.hidden.iq&&n.money>plain.money)
 // he teaches what he knew, in one session, wherever you train; jiu-jitsu still has to be good enough
 assert(!C.gym('rec').moves.includes('uppower'));assert(C.learn(n,'uppower')&&n.kit.includes('uppower'));assert.equal(C.lessons(n).find(l=>l.id==='heelhook').state,'locked')
 const drill=p.drills.find(k=>C.gym('rec').drills.includes(k)),key=Object.keys(C.drills[drill].up)[0];n.stats[key]=plain.stats[key]=40;assert(C.gain(n,key,drill)>C.gain(plain,key,drill))
 assert.equal(JSON.stringify(C.normalize(clone(s))),JSON.stringify(s))
 // advice: always a real option, and better coaches are right more often
 const opt=[['a',.2],['b',.9],['c',-.6]],right=lvl=>{const k={coach:{...h,lvl}};let w=0;for(let i=0;i<4000;i++){const x=C.advice(k,opt,rnd());assert(['a','b','c'].includes(x));w+=x==='b'}return w/4000};const lo=right(1),hi=right(5);assert(Math.abs(lo-.62)<.04&&Math.abs(hi-.9)<.03);assert.equal(C.advice({},opt),null)
 // endless: ten generations, the wall stays short, opponents harden but stop hardening
 let strength=[];for(let g=2;g<12;g++){const k=s.career;strength.push(k.ladder.filter(id=>k.pool[id]).reduce((t,id)=>t+k.pool[id].ovr,0)/Object.keys(k.pool).length);k.rec=[12,9,0];assert(C.retire(s));C.start(s,{face:g,name:'Gen '+g,style:'Brawler',coach:0});assert.equal(s.career.gen,g+1)}
 assert(s.hall.length<=12&&strength.at(-1)>strength[0]+2&&strength.at(-1)<strength[0]+6);assert.equal(s.hall[0].coach,'Gen 9');assert(JSON.stringify(s).length<20000)}
for(const bad of [{hall:'x'},{hall:[null,{name:'a'},{name:'b',style:'Sumo',rec:[],kit:[]}]}])assert.deepEqual(C.normalize(bad).hall,[])
assert.equal(C.start(C.normalize({}),{face:2,name:'First',style:'Boxer'}).ladder[0],'dom');if(C.PLUS_CHAMP)assert(M.roster.some(f=>f.id===C.PLUS_CHAMP))
console.log('New Game Plus and coach mode verified. Careers run',C.LIMIT,'fights, ten generations deep')
