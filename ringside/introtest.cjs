// The announcer must be able to say every name, and the script must bill both corners.
const assert=require('node:assert/strict')
global.window=global;global.TOTT={save:{},store(){},esc:String}
require('../local/game/data.js');require('../local/game/engine.js');require('../local/game/maker.js');require('../local/game/intro.js')
const V=MMA.voice=JSON.parse(require('node:fs').readFileSync(__dirname+'/voice/voice.json','utf8'));
const M=MMA,A=M.introArt,ok=new Set('IY IH EH AE AA AO UH UW AH ER EY AY OW AW OY M N NG L R W Y S SH F TH HH Z V DH ZH P T K B D G CH JH'.split(' '))
let longest=0,n=0
const check=f=>{const p=f.name.split(' '),l=p.pop();for(const k of [p.length&&'f:'+p.join(' '),'n:'+f.nick,'l:'+l])if(k)assert(V[k]?.[1]>.2,'not recorded: '+k+'. Run ringside/voice/make_voice.py');for(const w of (f.name+' '+f.nick).split(' ')){const p=A.sounds(w);n++;assert(p.length||!/[a-z]/i.test(w),'silent: '+w);for(const x of p)assert(ok.has(x),w+' -> '+x);assert(p.some(x=>/^[AEIOU]/.test(x))||!/[aeiouy]/i.test(w),'no vowel: '+w)}}
M.roster.forEach(check);for(let k=0;k<400;k++)check(M.maker.make({seed:k*7919+3}))
for(let k=0;k<60;k++){const s=M.create(M.maker.make({seed:k}),M.maker.make({seed:k+999}),k%2?3:5,k),q=A.script(s)
 assert.equal(q.filter(c=>c.call).length,2);assert.equal(q.find(c=>c.call).who,1);assert(q.at(-1).close)
 longest=Math.max(longest,1.75+q.reduce((t,c)=>t+c.line.length+(c.call?1.05:c.close?1.5:c.meow?.82:c.note?.62:.33),0))}
for(const k of ['ladies','cheese','title','boss','blue','red','lock','f:Dom','l:Marioni','n:The Dinner Demolisher'])assert(V[k],k);assert(longest<36,'intro too long: '+longest)
// Every way a fight can end has a full set of recorded lines
for(const method of ['KO','TKO','Submission','DQ','Unanimous decision','Split decision','Majority decision','Split draw'])for(const t of [null,'new','still','plain'])for(const w of /draw/.test(method)?[null]:[0,1]){
 const s=M.create(M.roster[0].id,M.roster[3].id,t?5:3,4);s.result={winner:w,method,detail:'Cross',round:2,time:94}
 const q=A.verdict(s,t);assert(q.at(-1).finale&&q.at(-1).cody);for(const c of q)for(const g of c.line.segs)assert(g.key,method+' '+c.say);assert.equal(q.filter(c=>c.call).length,w==null?0:1);if(w!=null)assert.equal(q.at(-1).last,s.f[w].name.split(' ').pop())}
// every part of a called name has its own moment, whether it is one take or three clips. A missing one froze the intro once
for(const f of [...M.roster,require('./dom.js').fighter,M.maker.make({seed:5})]){const s=M.create(f,'vance',3,4),c=A.script(s).filter(q=>q.call)[1],t=c.line.starts;assert.equal(t.length,3,f.name);assert(t[0]===0&&t[1]>.2&&t[2]>t[1]+.2&&t[2]<c.line.length-.2,f.name+t);assert.equal(c.line.segs.length,V['w:'+f.name+'|'+f.nick]?1:3,f.name)}
A.announcer(0,0);A.announcer(1,1);A.announcer(2,2)
console.log('Intro verified.',n,'words pronounced, longest intro',longest.toFixed(1),'seconds')
