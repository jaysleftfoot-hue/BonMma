// Striking is speed against reaction, and mass times speed against the chin. No separate dice for landing, damage and knockouts
const assert=require('assert'),{M,mk}=require('./balance.cjs'),feet={area:'feet',tempo:'normal'}
const base={...mk('All-rounder',85),kit:['uppercut','overhand','teep']}
const set=(x,y,n)=>{const s=M.create({...base,id:'a'},{...base,id:'b'},3,n*7919+1);M.startRound(s,feet,feet);for(const f of s.f)for(const k of M.STATS)f[k]=80;Object.assign(s.f[0],x);Object.assign(s.f[1],y);return s}
const throwIt=(k,x={},y={},N=5000)=>{const r={land:0,dmg:0,kd:0,all:[]};for(let n=0;n<N;n++){const s=set(x,y,n),e=M.step(s,k,'circle').find(e=>e.who===0&&!e.flow&&['hit','big','miss'].includes(e.kind));if(!e||e.kind==='miss')continue;r.land++;const f=e.view.f[1],d=300-f.head-f.body-f.legs;r.dmg+=d;r.all.push([e.clean,d,e.target||'head']);r.kd+=s.phase==='over'||s.pos==='guard'}r.dmg/=r.land;r.kd/=r.land;r.land/=N;return r}
// 1. each number does its own job, and only for its own limb
for(const [k,sp,pw,sp2,pw2] of [['cross','psp','ppw','ksp','kpw'],['headkick','ksp','kpw','psp','ppw']]){
 const o=throwIt(k),fast=throwIt(k,{[sp]:99}),slow=throwIt(k,{[sp]:55}),hard=throwIt(k,{[pw]:99}),soft=throwIt(k,{[pw]:55}),other=throwIt(k,{[sp2]:99,[pw2]:99})
 assert(fast.land>o.land+.04&&slow.land<o.land-.04,k+' speed '+[slow.land,o.land,fast.land]);assert(hard.dmg>o.dmg*1.12&&soft.dmg<o.dmg*.85,k+' power '+[soft.dmg,o.dmg,hard.dmg])
 assert(Math.abs(hard.land-o.land)<.02&&Math.abs(other.land-o.land)<.02&&Math.abs(other.dmg-o.dmg)<o.dmg*.05,k+' stays in its lane');assert(fast.dmg>o.dmg,'speed is part of the impact')}
// 2. reaction and tiredness, on both sides
assert(throwIt('cross',{},{def:99}).land<throwIt('cross').land-.06);assert(throwIt('cross',{stam:20}).land<throwIt('cross').land-.03);assert(throwIt('cross',{},{stam:20}).land>throwIt('cross').land+.03)
assert(M.flight(M.moves.jab,'jab',95)<M.flight(M.moves.jab,'jab',70)&&M.flight(M.moves.jab,'jab',80)<M.flight(M.moves.headkick,'headkick',80))
// 3. one timing decides it all: the cleaner it is the more it hurts, and knockdowns only come from clean ones
{const r=throwIt('overhand',{ppw:99},{},8000),head=r.all.filter(q=>q[2]==='head').sort((a,b)=>a[0]-b[0]),mean=l=>l.reduce((t,q)=>t+q[1],0)/l.length,n=head.length/4|0;assert(mean(head.slice(-n))>mean(head.slice(0,n))*1.7)}
let kd=0,low=1;for(let n=0;n<9000;n++){const s=set({ppw:99},{chin:50,head:45},n),ev=M.step(s,'overhand','circle'),i=ev.findIndex(e=>/is DOWN!|is OUT!/.test(e.text)&&e.who===0);if(i>0&&ev[i-1].clean!=null){kd++;low=Math.min(low,ev[i-1].clean)}}
assert(kd>60&&low>.5,'knockdowns need a clean shot '+kd+' '+low)
// 4. first man there spoils the other one's shot
{const back=x=>{let l=0,t=0;for(let n=0;n<6000;n++){const s=set(x,{},n);for(const e of M.step(s,'cross','cross'))if(e.who===1&&!e.flow&&['hit','big','miss'].includes(e.kind)){t++;l+=e.kind!=='miss'}}return l/t};const q=back({psp:99,ppw:99}),w=back({psp:55,ppw:55});assert(q<w-.012,'beaten to the punch '+q+' '+w)}
// 5. numbers are always sane
for(const k in M.moves)if(M.moves[k].kind==='strike')assert(['punch','kick'].includes(M.moves[k].limb),k)
for(const v of [5,40,80,99])for(const f of ['psp','ksp','def'])for(const k of ['jab','wheelkick']){const p=M.odds(set({[f]:v},{[f]:v},1),0,k);assert(p>=.05&&p<=.95)}
const f1=throwIt('jab',{psp:99}),f0=throwIt('jab',{psp:60});console.log('Strike physics verified. Jab lands '+Math.round(f0.land*100)+'% with slow hands, '+Math.round(f1.land*100)+'% with fast ones. '+kd+' knockdowns, none from a glancing shot')
