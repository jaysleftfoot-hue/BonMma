// The announcer must be able to say every name, and the script must bill both corners.
const assert=require('node:assert/strict')
global.window=global;global.TOTT={save:{},store(){},esc:String}
require('../local/game/data.js');require('../local/game/engine.js');require('../local/game/maker.js');require('../local/game/intro.js')
const M=MMA,A=M.introArt,ok=new Set('IY IH EH AE AA AO UH UW AH ER EY AY OW AW OY M N NG L R W Y S SH F TH HH Z V DH ZH P T K B D G CH JH'.split(' '))
let longest=0,n=0
const check=f=>{for(const w of (f.name+' '+f.nick).split(' ')){const p=A.sounds(w);n++;assert(p.length||!/[a-z]/i.test(w),'silent: '+w);for(const x of p)assert(ok.has(x),w+' -> '+x);assert(p.some(x=>/^[AEIOU]/.test(x))||!/[aeiouy]/i.test(w),'no vowel: '+w)}}
M.roster.forEach(check);for(let k=0;k<400;k++)check(M.maker.make({seed:k*7919+3}))
for(let k=0;k<60;k++){const s=M.create(M.maker.make({seed:k}),M.maker.make({seed:k+999}),k%2?3:5,k),q=A.script(s)
 assert.equal(q.filter(c=>c.call).length,2);assert.equal(q.find(c=>c.call).who,1);assert(q.at(-1).close)
 longest=Math.max(longest,1.75+q.reduce((t,c)=>t+c.line.length+(c.call?1.05:c.close?1.5:c.meow?.82:c.note?.62:.33),0))}
assert(longest<32,'intro too long: '+longest)
A.announcer(0,0);A.announcer(1,1);A.announcer(2,2)
console.log('Intro verified.',n,'words pronounced, longest intro',longest.toFixed(1),'seconds')
