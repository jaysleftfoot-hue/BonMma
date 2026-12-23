// Career rules, saves, Dom's unlock and signature art. Uses the built page.
const fs=require('fs'),orig=fs.readFileSync('ringside/check.cjs','utf8')
const old={me:'quill',rec:{quill:[3,1,0]}},disk={'tott.v1':JSON.stringify(old)}
global.localStorage={getItem:k=>disk[k]??null,setItem:(k,v)=>disk[k]=String(v)}
eval(orig.slice(0,orig.indexOf('for(let t=0;')).replace('if(args.length===8&&args[2]===72)','if(args.length===8&&args[2]===72)used.push(im);if(args.length===8&&args[2]===72)').replace('const ctx=','const used=[];const ctx=')+orig.slice(orig.indexOf('function tap('),orig.indexOf("tap('start')"))+`
const assert=require('assert'),C=MMA.career,save=TOTT.save,act=MMA.careerUI.act
// an old save keeps its fighter and record and gets an empty unlock list
assert.equal(save.me,'quill');assert.deepEqual(save.rec.quill,[3,1,0]);assert.deepEqual(save.unlocked,[]);assert.equal(save.career,null)
for(const bad of [null,5,{},{unlocked:'x',career:{v:9}},{career:{v:1,me:{}}}]){const s=C.normalize(bad);assert.deepEqual(s.unlocked,[]);assert.equal(s.career,null)}
// a career from before the style ratings keeps its record and the training already done
for(const base of ['vance','brusk','callo']){
 const o={v:1,base,me:{name:'Old Hand',nick:'x',style:'x'},stats:{str:78+6,pow:71,wre:49,sub:36,def:65,chin:67,car:63,spd:69},wear:{head:5,body:0,legs:0},ladder:['callo','brusk','dom','dunmo','renn','vance','quill','me','p-hale','p-soto','p-aldo','p-york','p-mann'].filter(x=>x!==base),rec:[4,1,0],streak:2,belt:false,defenses:0,titles:0,h2h:{},log:[],sigs:['jab'],camp:2,did:[],pick:'quill',bout:{opp:'quill',s:{v:4}}}
 const s=C.normalize({unlocked:['dom'],career:JSON.parse(JSON.stringify(o))}),k=s.career
 assert.equal(k.v,2);assert.deepEqual(k.rec,[4,1,0]);assert.equal(k.ladder.indexOf('me'),o.ladder.indexOf('me'));assert.equal(k.bout,null);assert.equal(k.camp,2);assert.deepEqual(s.unlocked,['dom'])
 assert(MMA.STATS.every(z=>k.stats[z]>=10&&k.stats[z]<=99));if(base==='vance')assert(k.stats.str>=MMA.ratings('Boxer',73).str+5)
 const again=JSON.stringify(s);assert.equal(JSON.stringify(C.normalize(JSON.parse(again))),again)
}
// a style keeps its ceiling however long it trains, and the overall is never printed
{const s=C.normalize({}),k=C.start(s,{base:'vance',name:'Cap'});for(let i=0;i<300;i++){k.camp=1;C.train(k,['subs','wrestling','striking'][i%3])}
 assert(k.stats.sub<=70&&k.stats.wre<=75&&k.stats.str>=98)}
// Dom: open in the demo, locked in career, still an opponent
assert(MMA.roster.some(f=>f.id==='dom'))
assert.equal(C.start(save,{base:'dom',name:'X'}),null)
act('open');assert(el('cbody').innerHTML.includes('Dom, locked'))
act('base','vance');act('start')
const c=save.career;assert(c.ladder.includes('dom'));assert.equal(c.ladder.length,15);assert.equal(C.rank(c),14);assert.equal(c.ladder[0],'dom')
assert.equal(C.cleanName('  <b>Al$&  x</b> '),'bAl xb');assert.equal(C.cleanName(''),'')
// unlock rule through the career, every result, both corners
for(const corner of [0,1])for(const res of ['win','draw','loss']){
 const s={unlocked:[],rec:{}};C.normalize(s);const k=C.start(s,{base:'renn',name:'Kid'})
 for(let again=0;again<2;again++){
  k.bout={opp:'dom',title:false,rival:false,s:null}
  const f=MMA.create(...(corner?[C.fighter('dom'),C.me(k)]:[C.me(k),C.fighter('dom')]),3,5)
  f.f.forEach(x=>x.rs.push({}));f.phase='over';f.result={winner:res==='win'?corner:res==='loss'?1-corner:null,method:'KO',round:1}
  assert.equal(C.finish(s,{...f,phase:'fight'},corner),null)
  assert(C.finish(s,f,corner));assert.equal(C.finish(s,f,corner),null)
  assert.deepEqual(s.unlocked,res==='win'?['dom']:[])
  assert.equal(new Set(k.ladder).size,15)
 }
 const back=C.normalize(JSON.parse(JSON.stringify(s)));assert.deepEqual(back,s)
 assert.equal(!!C.start(back,{base:'dom',name:''}),res==='win')
 if(res==='win'){assert(!back.career.ladder.includes('dom'));assert.deepEqual(back.unlocked,['dom'])}
}
// parked: the menu button follows the switch
MMA.careerUI.label();assert.equal(el('gocareer').hidden,!MMA.features.career)
// camp and signatures
assert(!C.toggleSig(c,'jab'));c.rec[0]=2;assert(C.toggleSig(c,'jab'));assert(!C.toggleSig(c,'hook'))
const str=c.stats.str;act('train','striking');assert(c.stats.str>str);act('train','power');act('train','subs');act('train','cardio');assert.equal(c.camp,0)
// a signature is worth something, and survives a reload with its art
const mine=C.book(c,9);MMA.startRound(mine,{area:'feet',tempo:'normal'},{area:'feet',tempo:'normal'})
const p=MMA.odds(mine,0,'jab');mine.f[0].sigs=[];assert(p>MMA.odds(mine,0,'jab'));c.bout=null
MMA.careerUI.dress()
BON_SIG_ART.jab.body.forEach(i=>{i.naturalWidth=72*41;i.naturalHeight=64})
const strip=()=>{used.length=0;const f=[C.me(c),C.fighter('brusk')],a=[];a.event={kind:'hit',action:'jab',who:0,pos:'range',top:null,text:''};MMA.draw(el('cv'),f,{pos:'range',top:null},a);for(let t=0;t<20;t++)frame(1e6+t*30);return used.some(i=>i.url===BON_SIG_ART.jab.urls[0])}
assert(strip());MMA.rigs.register('me',{skin:'vance'});assert(!strip())
MMA.careerUI.dress();assert(strip())
// fight through the real screens: closing the app mid-fight resumes at the round break
;(async()=>{
 c.pick=C.offers(c)[0].id;act('fight');assert.equal(TOTT.G.mode,'career')
 assert.equal(JSON.parse(disk['tott.v1']).career.bout.s.round,0)
 tap('bell');tap('horn');await new Promise(r=>setTimeout(r,60))
 if(TOTT.G.s.phase==='plan'){
  const kept=C.normalize(JSON.parse(disk['tott.v1']));assert.equal(kept.career.bout.s.round,1)
  act('open');assert(el('cbody').innerHTML.includes('picks up at round 2'));act('fight');assert.equal(TOTT.G.s.round,1)
 }
 for(let i=0;i<6&&TOTT.G.s.phase!=='over';i++){tap('bell');tap('horn');await new Promise(r=>setTimeout(r,60))}
 assert.equal(TOTT.G.s.phase,'over');assert.equal(c.bout,null);assert.equal(c.log.length,1)
 tap('res',{res:'1'});assert(el('ores').innerHTML.includes('Continue career'));assert(!/undefined|NaN/.test(el('ores').innerHTML))
 act('hub');assert(!/overall/i.test(el('cbody').innerHTML));assert(el('cbody').innerHTML.includes('Fight history'));assert(!/undefined|NaN/.test(el('cbody').innerHTML))
 assert.deepEqual(save.rec.quill,[3,1,0])
 // demo fights stay out of the career
 act('quick');tap('start');assert.equal(TOTT.G.mode,'demo');for(let i=0;i<6&&TOTT.G.s.phase!=='over';i++){tap('bell');tap('horn');await new Promise(r=>setTimeout(r,60))}
 assert.equal(c.log.length,1);assert.deepEqual(save.unlocked,[])
 console.log('Career, saves, unlocks, resume and signature art verified')
})().catch(e=>{console.error(e);process.exit(1)})
`)
