// Career rules, money, gyms, saves and Dom's unlock. Uses the built page.
const fs=require('fs'),orig=fs.readFileSync('ringside/check.cjs','utf8')
const old={me:'quill',rec:{quill:[3,1,0]}},disk={'tott.v1':JSON.stringify(old)}
global.localStorage={getItem:k=>disk[k]??null,setItem:(k,v)=>disk[k]=String(v)}
eval(orig.slice(0,orig.indexOf('for(let t=0;'))+orig.slice(orig.indexOf('function tap('),orig.indexOf("tap('start')"))+`
const assert=require('assert'),C=MMA.career,save=TOTT.save,act=MMA.careerUI.act,html=()=>el('cbody').innerHTML
const clone=x=>JSON.parse(JSON.stringify(x)),stable=s=>assert.equal(JSON.stringify(C.normalize(clone(s))),JSON.stringify(s))
const over=(k,opp,winner,extra={},corner=0)=>{const f=MMA.create(...(corner?[C.fighter(opp),C.me(k)]:[C.me(k),C.fighter(opp)]),3,5);f.f.forEach(x=>x.rs.push({kicks:0,td:0,kd:0,slams:0}));Object.assign(f.f[corner].rs[0],extra.rs);f.phase='over';f.result={winner,method:extra.method||'KO',round:1,totals:extra.totals};return f}
// an old save keeps its records and gets an empty unlock list. Its fighter is locked now, so a starter steps in
assert.equal(save.me,'p-soto');assert.deepEqual(save.rec.quill,[3,1,0]);assert.deepEqual(save.unlocked,[]);assert.equal(save.career,null)
for(const bad of [null,5,{},{unlocked:'x',career:{v:9}},{career:{v:1,me:{}}}]){const s=C.normalize(bad);assert.deepEqual(s.unlocked,[]);assert.equal(s.career,null)}
// careers from both earlier versions keep the record, rank, training and unlocks, and gain money and a gym
for(const v of [1,2])for(const base of ['vance','brusk','callo']){
 const o={v,base,me:{name:'Old Hand',nick:'x',style:MMA.roster.find(f=>f.id===base).style},stats:{str:84,pow:71,wre:49,sub:36,def:65,chin:67,car:63,spd:69},wear:{head:5,body:0,legs:0},ladder:['callo','brusk','dom','dunmo','renn','vance','quill','me','p-hale','p-soto','p-aldo','p-york','p-mann'].filter(x=>x!==base),rec:[4,1,0],streak:2,belt:false,defenses:0,titles:0,h2h:{},log:[],sigs:['jab'],camp:2,did:[],pick:'quill',bout:{opp:'quill',s:{v:4}}}
 const s=C.normalize({unlocked:['dom'],career:clone(o)}),k=s.career
 assert.equal(k.v,5);assert.deepEqual(k.rec,[4,1,0]);assert.equal(k.ladder.length,C.SIZE);assert(Math.abs(k.ladder.indexOf('me')/(C.SIZE-1)-o.ladder.indexOf('me')/(o.ladder.length-1))<.05);assert.equal(k.bout,null);assert.deepEqual(s.unlocked,['dom'])
 assert(k.money>=1500&&k.gym==='rec'&&k.hype>0);assert(MMA.STATS.every(z=>k.stats[z]>=10&&k.stats[z]<=99));stable(s)
}
// Dom: open in the demo, locked in career, champion of the ladder
assert(MMA.roster.some(f=>f.id==='dom'));assert.equal(C.start(save,{base:'dom',name:'X'}),null);assert.equal(C.start(save,{base:'vance',style:'Sumo'}),null)
assert.equal(C.start(save,{base:'renn',name:'X'}),null);act('open');assert(!html().includes('cb-dom')&&!html().includes('cb-renn')&&html().includes('cb-p-soto'));act('base','p-soto');act('style','Kickboxer');act('start')
const c=save.career;assert.equal(c.me.style,'Kickboxer');assert.equal(c.ladder.length,C.SIZE);assert.equal(C.rank(c),C.SIZE-1);assert.equal(c.ladder[0],'dom');stable(save)
assert.equal(C.cleanName('  <b>Al$&  x</b> '),'bAl xb')
MMA.careerUI.label();assert.equal(el('gocareer').hidden,!MMA.features.career)
for(const corner of [0,1])for(const res of ['win','draw','loss']){
 const s=C.normalize({}),k=C.start(s,{base:'p-soto',name:'Kid'})
 for(let again=0;again<2;again++){
  k.bout={opp:'dom',title:false,rival:false,s:null};const f=over(k,'dom',res==='win'?corner:res==='loss'?1-corner:null,{},corner)
  assert.equal(C.finish(s,{...f,phase:'fight'},corner),null);assert(C.finish(s,f,corner));assert.equal(C.finish(s,f,corner),null)
  assert.deepEqual(s.unlocked,res==='win'?['dom']:[]);assert.equal(new Set(k.ladder).size,C.SIZE)
 }
 stable(s);assert.equal(!!C.start(clone(s),{base:'dom',name:''}),res==='win')
}
// every gym, drill, technique and sponsor is complete
for(const g of C.gyms){assert(g.drills.every(k=>C.drills[k])&&g.moves.every(k=>MMA.moves[k].tech)&&g.drills.includes('recover'),g.id);assert(Object.keys(g.boost).every(k=>g.drills.includes(k)))}
const taught=new Set(C.gyms.flatMap(g=>g.moves));for(const [k,m] of Object.entries(MMA.moves))if(m.tech&&!m.own&&!MMA.retired.includes(k))assert(taught.has(k),'nobody teaches '+k)
assert.deepEqual([0,1,2,3].map(t=>Math.max(...C.gyms.filter(g=>g.tier===t).map(g=>g.join))),[0,900,6000,25000]);assert.equal(new Set(C.sponsors.map(x=>x.ad)).size,6)
// money gates the gyms, join fees are paid once, busy fighters cannot move
{const s=C.normalize({}),k=C.start(s,{base:'p-mann',name:'Cash'});assert(!C.changeGym(k,'bell'));k.money=C.gymCost(k,'bell')-1;assert(!C.changeGym(k,'bell'));k.money++;assert(C.changeGym(k,'bell'));assert.equal(k.money,0);assert.equal(k.camp,4)
 k.money=5000;assert(C.changeGym(k,'rec'));assert.equal(k.money,5000);assert(C.changeGym(k,'bell'));assert.equal(k.money,5000-C.gym('bell').dues);k.money=1e6;k.bout={};assert(!C.changeGym(k,'gold'));k.bout=null
 // training stops at the gym's level, goes further at a better one, and keeps the style's shape
 const push=(d,n=60)=>{for(let i=0;i<n;i++){k.camp=1;C.train(k,d)}};push('striking');const local=k.stats.psp;assert(!C.preview(k,'striking').ok);C.changeGym(k,'elite');push('striking');assert(k.stats.psp>local);push('subs');push('mat');assert(k.stats.sub<=70)
 const iq=k.hidden.iq;push('film',40);assert(k.hidden.iq>iq&&k.hidden.iq<=99);push('stamina',40);assert(k.hidden.fat>=1&&k.hidden.fat<20)
 // techniques: two sessions, rating gates, and then legal in a fight
 assert(!C.learn(k,'crossupper'));k.camp=5;assert(C.learn(k,'wheelkick'));assert(!k.kit.includes('wheelkick'));assert(C.learn(k,'wheelkick'));assert.deepEqual(k.kit,['wheelkick']);assert.equal(k.camp,3);assert(!C.learn(k,'wheelkick'));assert(!C.learn(k,'gogoplata'))
 const f=MMA.create(C.me(k),C.fighter('brusk'),3,1);MMA.startRound(f,{area:'feet',tempo:'normal'},{area:'feet',tempo:'normal'});assert(MMA.legal(f,0).includes('wheelkick')&&!MMA.legal(f,1).includes('wheelkick'))
 // broke fighters drop to the free gym instead of going negative
 k.bout={opp:'brusk',title:false,rival:false,s:null};k.money=0;const r=C.finish(s,over(k,'brusk',1));assert(k.money>=0);assert.equal(k.gym,'rec');assert(r.news.some(n=>n.includes('cannot cover dues')));stable(s)}
// sponsors: slots, hype, goals, renewals, and the one that hates losing its champion
{const s=C.normalize({}),k=C.start(s,{base:'p-mann',name:'Ad'});assert.deepEqual(C.sponsorOffers(k).map(x=>x.id).sort(),['cheese','crabs']);assert(!C.signSponsor(k,'dom'));assert(C.signSponsor(k,'cheese')&&C.signSponsor(k,'crabs'));k.hype=90;assert(!C.signSponsor(k,'bows'));assert(C.dropSponsor(k,'crabs'));assert(C.signSponsor(k,'dom'))
 k.bout={opp:'brusk',title:false,rival:false,s:null};const m=k.money,r=C.finish(s,over(k,'brusk',0,{rs:{td:3}}));assert.equal(k.money,m+r.total);assert(r.pay.some(p=>/Cheesesnacks bonus/.test(p.label))&&r.pay.some(p=>/Dinner Service bonus/.test(p.label)));assert(k.sponsors.every(x=>x.left===2))
 k.bout={opp:'dom',title:false,rival:false,s:null};C.finish(s,over(k,'dom',0));assert(!k.sponsors.some(x=>x.id==='dom'));assert(!C.sponsorOffers(k).some(x=>x.id==='dom'));stable(s)
 for(const x of C.sponsors)for(const f of [over(k,'brusk',0),over(k,'brusk',1,{totals:[[1,1]],method:'Unanimous decision'}),over(k,'brusk',null)])assert.equal(typeof x.test(f,0),'boolean')}
// early on sponsors match the purse, as champion they are pocket change
{const s=C.normalize({}),k=C.start(s,{base:'p-mann',name:'Big'}),two=()=>C.sponsors.map(x=>C.sponsorPay(k,x).pay).sort((a,b)=>b-a).slice(0,2).reduce((a,b)=>a+b),lo=C.purse(k,{});assert(C.sponsorPay(k,C.sponsor('cheese')).pay+C.sponsorPay(k,C.sponsor('crabs')).pay>lo.show+lo.win)
 k.ladder=['me',...k.ladder.filter(x=>x!=='me')];k.belt=true;k.hype=100;k.pick=C.offers(k)[0].id;assert(C.needsContract(k));assert.equal(C.book(k,1),null);assert(C.signContract(k,'ppv'));assert(!C.signContract(k,'steady'));assert(C.purse(k,{}).show>30*two());assert(C.book(k,1));k.bout=null}
// retired moves in an old save become their replacements
{const s=C.normalize({}),k=C.start(s,{base:'p-mann',name:'Old'});k.kit=['liver','superman','overhand','calfkick'];k.v=3;k.sigs=['hook','jab'];delete k.sig;delete k.equip;k.learn={backfist:1};const n=C.normalize(clone(s)).career;assert.deepEqual(n.kit,['uppercut','overhand','teep']);assert.equal(n.sig.move,'jab');assert.equal(n.v,5);assert.deepEqual(n.equip,{punch:['uppercut','overhand'],kick:['teep']});assert(!('sigs' in n));assert.deepEqual(n.learn,{});for(const g of C.gyms)assert(!g.moves.some(x=>MMA.retired.includes(x)))}
// a career from before punch and kick had their own ratings keeps what it trained
{const s=C.normalize({}),k=C.start(s,{base:'p-mann',name:'Before'}),b={...k.stats},t=k.stats;for(const z of ['psp','ppw','ksp','kpw'])delete t[z];Object.assign(t,{str:70+5.2+7+8,pow:70+5.2-2+10,spd:70+5.2+3+4});const n=C.normalize(clone(s)).career.stats;
 assert(!('str' in n)&&!('pow' in n)&&!('spd' in n));assert(Math.abs(n.psp-b.psp-6)<1.1&&Math.abs(n.ppw-b.ppw-10)<1.1&&n.ksp>b.ksp&&n.kpw>b.kpw,JSON.stringify([b,n]));assert.equal(n.def,b.def);stable(C.normalize(clone(s)))}
{const s=C.normalize({}),k=C.start(s,{base:'brusk',name:'Shots',style:'Wrestler'})||C.start(s,{base:'p-mann',name:'Shots',style:'Wrestler'}),b={...k.stats},t=k.stats;delete t.tsp;delete t.tpw;t.wre=70-2.6+8+6;const n=C.normalize(clone(s)).career.stats;assert(!('wre' in n)&&Math.abs(n.tsp-b.tsp-6)<1.2&&Math.abs(n.tpw-b.tpw-6)<1.2,JSON.stringify([b,n]))}
// preset combos in a save become single punches, slots and signature included
{const s=C.normalize({}),k=C.start(s,{base:'p-mann',name:'Combo'});k.kit=['onetwo','jabover'];k.equip.punch=['onetwo','jabover'];k.sig={move:'onetwo',name:'Half Time'};k.learn={crossupper:1};const n=C.normalize(clone(s)).career;assert.deepEqual([n.kit,n.equip.punch,n.sig,n.learn],[['uppercut','overhand'],['uppercut','overhand'],{move:'cross',name:'Half Time'},{}])}
// combination work trains fight IQ and hands together, and never lowers a high IQ
{const s=C.normalize({}),k=C.start(s,{base:'p-mann',name:'Flow'});k.gym='bell';k.camp=4;const q=k.hidden.iq,h=k.stats.psp;assert(C.train(k,'combos'));assert(k.hidden.iq>q&&k.stats.psp>h);k.hidden.iq=90;C.train(k,'combos');assert.equal(k.hidden.iq,90)}
// the real screens, start to finish
assert(html().includes('Pick your next fight'));for(const t of ['gym','money','me','fight']){act('tab',t);assert(!/undefined|NaN|\\[object/.test(html()),t)}
act('tab','money');act('sponsor','cheese');assert.equal(c.sponsors.length,1);act('tab','gym');act('learn','uppercut');act('learn','uppercut');assert(html().includes('You learned the uppercut'));act('train','striking');assert.equal(c.camp,0);act('tab','fight')
// two punch slots, two kick slots, one signature on any type
{const s=C.normalize({}),k=C.start(s,{base:'p-mann',name:'Slot Man'});k.kit=['uppercut','overhand','teep','spinkick','flyknee','single'];assert(!C.equip(k,'onetwo')&&!C.equip(k,'jab')&&!C.equip(k,'single'));assert(C.equip(k,'uppercut')&&C.equip(k,'overhand'));assert(C.equip(k,'teep')&&C.equip(k,'flyknee')&&!C.equip(k,'spinkick'));assert(C.equip(k,'overhand'))
 const legal=()=>{const f=MMA.create(C.me(k),C.fighter('brusk'),3,1);MMA.startRound(f,{area:'feet',tempo:'normal'},{area:'feet',tempo:'normal'});return MMA.legal(f,0)};let l=legal();for(const m of ['jab','cross','legkick','headkick','uppercut','teep','flyknee','single'])assert(l.includes(m),m);for(const m of ['overhand','spinkick'])assert(!l.includes(m),m)
 assert(!C.setSig(k,'jab','X'));k.rec[0]=2;assert(!C.setSig(k,'wheelkick','X'));assert(C.setSig(k,'spinkick','  The $Sock {a} Drop '));assert.equal(k.sig.name,'The Sock a Drop');l=legal();assert(l.includes('spinkick'))
 for(const [t,m] of [['punch','cross'],['kick','headkick'],['takedown','takedown'],['submission','kimura']]){assert(C.sigMoves(k,t).includes(m));assert(C.setSig(k,m,''));assert.equal(k.sig.name,'Man Special')}
 stable(s)}
c.rec[0]=2;act('tab','me');act('build','open');act('sigtype','takedown');act('sigmove','takedown');el('cbody').oninput({target:{id:'signame',value:'Test Drop'}});act('build','save');assert.deepEqual(c.sig,{move:'takedown',name:'Test Drop'});assert(html().includes('Test Drop'));assert(!/undefined|NaN/.test(html()));act('equip','uppercut');assert.deepEqual(c.equip.punch,[]);act('equip','uppercut');assert.deepEqual(c.equip.punch,['uppercut']);{const kit=c.kit;c.kit=[...kit,'overloop','upshovel'];act('equip','overloop');act('equip','upshovel');assert.deepEqual(c.equip.punch,['overloop','upshovel']);act('tab','me');assert(html().includes('Swap for looping overhand'));c.kit=kit;c.equip.punch=['uppercut']}act('tab','fight');c.rec[0]=0
const seen=()=>JSON.parse(disk['tott.v1']).career
;(async()=>{
 c.pick=C.offers(c)[0].id;act('fight');assert.equal(TOTT.G.mode,'career');assert.deepEqual(MMA.adPool,[0]);assert.equal(seen().bout.s.round,0)
 tap('bell');tap('horn');await new Promise(r=>setTimeout(r,60))
 if(TOTT.G.s.phase==='plan'){assert.equal(C.normalize(JSON.parse(disk['tott.v1'])).career.bout.s.round,1);act('open');assert(html().includes('picks up at round 2'));act('fight');assert.equal(TOTT.G.s.round,1)}
 for(let i=0;i<6&&TOTT.G.s.phase!=='over';i++){tap('bell');tap('horn');await new Promise(r=>setTimeout(r,60))}
 assert.equal(TOTT.G.s.phase,'over');assert.equal(c.bout,null);assert.equal(c.log.length,1);assert(c.money>500)
 tap('res',{res:'1'});assert(el('ores').innerHTML.includes('Payday')&&el('ores').innerHTML.includes('Cheesesnacks'));assert(!/undefined|NaN/.test(el('ores').innerHTML))
 act('hub');assert(html().includes('Payday: $'));act('tab','me');assert(html().includes('Fight history'));assert(!/undefined|NaN/.test(html()));stable(save)
 act('quick');tap('start');assert.equal(TOTT.G.mode,'demo');assert.equal(MMA.adPool,null);for(let i=0;i<6&&TOTT.G.s.phase!=='over';i++){tap('bell');tap('horn');await new Promise(r=>setTimeout(r,60))}
 assert.equal(c.log.length,1);assert.deepEqual(save.unlocked,[])
 console.log('Career, gyms, money, sponsors, contracts, old saves, unlocks and resume verified')
})().catch(e=>{console.error(e);process.exit(1)})
`)
