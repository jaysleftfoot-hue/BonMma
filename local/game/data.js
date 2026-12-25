// DATA: everything you tune or extend lives here. No logic.
{
// STYLES. Each number is how far that rating sits from the fighter's overall. A 90 boxer strikes at 97
// and has a 50-odd ground game; a 90 wrestler is the reverse. use = what the style is judged on.
// lift = small correction so equal overalls win equally often across the whole roster (from ringside/balance.cjs).
// Set career to false to hide career mode.
const features = {career:true};
const STATS = ['psp','ppw','ksp','kpw','def','chin','car','tdd','tsp','tpw','sub','gof','gdf'];
// STRIKING is four numbers: how fast and how hard the hands and the feet are. Together with the other man's Feet defense they
// decide every strike on the feet. See STRIKE PHYSICS below.
// TAKEDOWNS work the same way: Shot speed gets a man to the hips, Shot power finishes it, Takedown def. is reaction and hips in one.
// Offence and defence are split by where the fight is. Clinch defence is never listed: see clinchDef.
const STAT_NAMES = {psp:'Punch speed',ppw:'Punch power',ksp:'Kick speed',kpw:'Kick power',def:'Feet defense',gof:'Ground offense',gdf:'Ground defense',tsp:'Shot speed',tpw:'Shot power',tdd:'Takedown def.',sub:'Jiu-jitsu',chin:'Chin',car:'Cardio'};
const styles = {
 //                         psp ppw ksp kpw def chn car tdd tsp tpw sub gof gdf
 'Boxer':          {shape:[  6,  2,-12,-14,  5, -4, -3,-10,-30,-38,-40,-32,-22], use:[.26,.18,.04,.04,.18,.06,.08,.12,.01,.01,.02,.01,.05], lift:5.2, ai:{strike:1.5,grapple:.5,sub:.6}},
 'Kickboxer':      {shape:[  3, -5, 10,  7,  3, -7, -2,-12,-27,-39,-36,-33,-24], use:[.13,.09,.17,.15,.15,.05,.09,.13,.01,.01,.02,.01,.05], lift:2.3, ai:{strike:1.5,grapple:.4,sub:.6}},
 'Brawler':        {shape:[ -2, 15,-12,  2, -8, 13, -6, -8,-32,-14,-34,-13,-27], use:[.14,.27,.04,.08,.08,.18,.07,.1,.015,.015,.01,.04,.03], lift:7.8, ai:{strike:1.7,grapple:.5,sub:.4}},
 'Wrestler':       {shape:[-14, -5,-21,-14,-10,  2,  5,  6, 10,  6,-13,  3,  4], use:[.07,.07,.02,.03,.07,.09,.14,.16,.14,.14,.07,.13,.07], lift:-2.6, ai:{strike:.8,grapple:1.7,sub:.8}},
 'Power wrestler': {shape:[-14,  8,-22, -7,-12,  5, -6,  4,  0, 11,-15,  9, -3], use:[.07,.17,.02,.03,.06,.12,.08,.14,.125,.125,.06,.13,.05], lift:3.2, ai:{strike:1.1,grapple:1.5,sub:.85}},
 'Submission':     {shape:[-12,-22, -9,-17, -5, -1,  7, -4,  6,  0, 18,  4, 10], use:[.05,.04,.05,.03,.08,.06,.13,.08,.1,.1,.28,.1,.12], lift:-15.2, ai:{strike:.7,grapple:1.4,sub:1.9}},
 'All-rounder':    {shape:[ -4, -6, -4, -6, -4, -4, -1, -4, -4, -6, -7, -4, -4], use:[.09,.09,.08,.08,.12,.08,.12,.12,.06,.06,.1,.08,.08], lift:-0.8, ai:{strike:1,grapple:1,sub:1}},
};
// TENDENCIES, 0 to 100, 50 is neutral. What a fighter likes to do, whether or not he is good at it.
// They steer every automatic choice. twist them per fighter with tend:{...}; anything left out comes from the style.
const TENDS = ['jab','power','kicks','body','shoot','clinch','subs','parry','finish','scramble'];
const tendTable = {
 //                jab pow kck bdy sht cln sub pry fin scr
 'Boxer':         [80, 60, 15, 60, 12, 28, 15, 78, 60, 75],
 'Kickboxer':     [50, 50, 85, 45, 12, 28, 18, 55, 60, 75],
 'Brawler':       [25, 88, 30, 45, 22, 50, 12, 30, 90, 60],
 'Wrestler':      [45, 45, 25, 40, 82, 62, 35, 38, 45, 42],
 'Power wrestler':[30, 75, 20, 50, 74, 68, 35, 28, 75, 42],
 'Submission':    [42, 32, 45, 35, 70, 48, 88, 40, 38, 28],
 'All-rounder':   [55, 50, 50, 50, 50, 48, 48, 52, 52, 50],
};
// HIDDEN STATS, 0 to 100. Never shown in the game, as numbers or in words.
//   iq  = fight IQ: smart calls over habit, better game plans, quicker adjustments
//   agg = aggression: pushes the pace, rests less, takes the riskier call
//   fat = fatigue rate: how fast he tires and how little he gets back. Higher is worse. 50 is average.
// Cardio is the size of the tank, fat is how fast it leaks.
const HIDDEN = ['iq','agg','fat'];
const hiddenByStyle = {Boxer:[70,55,45],Kickboxer:[70,50,48],Brawler:[55,85,62],Wrestler:[70,60,42],'Power wrestler':[64,70,60],Submission:[78,40,44],'All-rounder':[74,50,46]};
const hidden = (f,k) => f.hidden?.[k] ?? (hiddenByStyle[f.style]||hiddenByStyle['All-rounder'])[HIDDEN.indexOf(k)];
const hiddenBy = {
 vance:{iq:80,agg:52,fat:46},dunmo:{iq:78,agg:54,fat:46},quill:{iq:48,agg:92,fat:68},'p-soto':{iq:74,agg:28,fat:50},'p-mann':{iq:52,agg:66,fat:54},
 brusk:{iq:76,agg:66,fat:36},dom:{iq:68,agg:76,fat:62},'p-hale':{iq:62,agg:58,fat:30},'p-kove':{iq:70,agg:44,fat:48},'p-york':{iq:40,agg:80,fat:74},
 callo:{iq:92,agg:48,fat:42},renn:{iq:88,agg:36,fat:42},'p-ferr':{iq:72,agg:62,fat:55},'p-aldo':{iq:84,agg:22,fat:52},'p-stra':{iq:56,agg:70,fat:58},crab:{iq:88,agg:56,fat:50},manager:{iq:90,agg:46,fat:42},king:{iq:58,agg:86,fat:54},
};
const tend = (f,k) => HIDDEN.includes(k) ? hidden(f,k) : f.tend?.[k] ?? (tendTable[f.style]||tendTable['All-rounder'])[TENDS.indexOf(k)] ?? 50;
// How each habit reads on the menu: [when high, when low]
const habits = {jab:['Works behind the jab','Rarely jabs'],power:['Loads up on power shots','Picks light shots'],kicks:['Kicks a lot','Almost never kicks'],body:['Goes to the body','Ignores the body'],
 shoot:['Shoots for takedowns','Avoids the mat'],clinch:['Likes the clinch','Stays out of the clinch'],subs:['Hunts submissions','Rarely tries submissions'],parry:['Parries and counters','Does not parry'],
 finish:['Goes wild for the finish','Careful with a hurt opponent'],scramble:['Scrambles back up','Fights off his back']};
const rnd1 = v => Math.max(10,Math.min(99,Math.round(v)));
// Ratings for a style at a given overall. twist = personal quirks on top.
const ratings = (style,ovr,twist={}) => Object.fromEntries(STATS.map((k,i)=>[k,rnd1(ovr+styles[style].lift+styles[style].shape[i]+(twist[k]||0))]));
// Rough reads used by plans, the clinch and slams, where no single limb is involved: his better weapon counts most.
const lead=(x,y)=>Math.max(x,y)*.7+Math.min(x,y)*.3;
const mix = (f,k) => k==='str'?lead(f.psp*.6+f.ppw*.4,f.ksp*.6+f.kpw*.4):k==='pow'?lead(f.ppw,f.kpw):k==='spd'?lead(f.psp,f.ksp):k==='wre'?(f.tsp+f.tpw)/2:f[k];
// HIDDEN CLINCH DEFENCE. Half stand-up, half grappling, so it is checked against both defences.
// Knees and elbows lean on feet defence, trips and tie-ups on ground defence. The weaker side counts extra:
// somebody who can only defend in one place gets found out on the fence.
const clinchDef = (f,grappling) => {const w=grappling?.35:.6;return (f.def*w+f.gdf*(1-w))*.8+Math.min(f.def,f.gdf)*.2};
// HIDDEN CLINCH OFFENCE, the same idea: knees and elbows lean on feet offence, trips and tie-ups on ground offence and takedowns.
// The better side counts extra, because a fighter leads with what he is good at.
const clinchOff = (f,grappling) => {const g=(f.gof+mix(f,'wre'))/2,w=grappling?.2:.65;const st=mix(f,'str');return (st*w+g*(1-w))*.85+Math.max(st,g)*.15};
// JIU-JITSU (sub) is its own number, apart from ground offence and defence. Wrestlers can own the ground and still not
// know these. A fighter only attempts, and only shows the animation for, techniques his rating has reached.
const subNeed = {rnc:0,kimura:0,americana:50,guillotine:55,armtriangle:60,armbarT:65,triangle:70,ankle:75,kneebar:80,omoplata:86,
 armbarG:60,northsouth:62,darce:66,toehold:72,heelhook:76,twister:82,gogoplata:88,goodboys:90};
const knows = (f,k) => !retired.includes(k)&&(f.bjj??f.sub)>=(subNeed[k]??0)&&(!moves[k]?.tech||!!f.kit?.includes(k));
// SUB TYPES AND SLOTS. Everybody has the basics. On top, a fighter carries up to two learned punches and two learned kicks
// into a fight. Takedowns and submissions have no slots. The signature is extra and can be built on any type.
const types = {
 punch:     {name:'Punch',     basic:['jab','cross'],        learned:['uppercut','upquick','uppower','upshovel','overhand','overloop','overcounter','overdrop'],slots:2},
 kick:      {name:'Kick',      basic:['legkick','headkick'], learned:['teep','spinkick','wheelkick','questionkick','flyknee'],slots:2},
 takedown:  {name:'Takedown',  basic:['takedown','trip']},
 submission:{name:'Submission',basic:['rnc','kimura','armbarT','triangle']},
};
const typeOf = k => {for(const t of ['punch','kick'])if(types[t].basic.includes(k)||types[t].learned.includes(k))return t;const m=moves[k];return m?.td?'takedown':m?.kind==='sub'?'submission':null};
// What each fighter on the roster carries beyond the basics
const kits = {
 vance:['upquick','overcounter'],dunmo:['upquick','teep','spinkick'],quill:['uppower'],'p-soto':['overcounter','upquick','teep'],'p-mann':['overloop'],
 brusk:['overdrop','single','blast'],dom:['uppower','overdrop','suplex','blast'],'p-hale':['single','blast'],'p-kove':['upshovel','slam','single'],'p-york':['overloop','slam'],
 callo:['upquick','teep','single','heelhook','armbarG'],renn:['darce','gogoplata','armbarG','anklepick','twister'],'p-ferr':['armbarG','toehold'],'p-aldo':['northsouth','darce'],'p-stra':['armbarG','northsouth','hiptoss'],
 crab:['uppower','overcounter'],
 king:['overdrop','blast','single','anklepick'],
 manager:['upshovel','darce','northsouth','armbarG','single','anklepick'],
};
// One signature each: [the move it is built on, its name]
const signatures = {
 vance:['jab','The Doorbell'],dunmo:['questionkick','High Tide'],quill:['overhand','Last Orders'],'p-soto':['cross','Half Time'],'p-mann':['upshovel','Clocking Out'],
 brusk:['slam','Piano Drop'],dom:['slam','Dinner Is Served'],'p-hale':['anklepick','Whistle Stop'],'p-kove':['hiptoss','Front Seat'],'p-york':['suplex','Barn Raiser'],
 callo:['darce','Version 604'],renn:['heelhook','Closing Time'],'p-ferr':['gogoplata','The Paid Course'],'p-aldo':['armbarG','Left Elbow'],'p-stra':['flyknee','Double Speed'],crab:['overhand','The Claw'],
 // Christian's own hold. See finisher in the moves below: only there once the other man is nearly done, and then it is over
 manager:['goodboys','Good Boys Resolution'],king:['blast','Double or Nothing'],
};
const signed = f => {const [k,name]=signatures[f.id]||[];return k?{...f,sigs:[k],sigName:name,kit:[...(f.kit||[]),...(moves[k].tech&&!f.kit?.includes(k)?[k]:[])]}:f};
// HEAD OR BODY. The engine picks for every punch thrown at range. base: chance for a neutral habit, swing: habit points per doubling
const target = {base:.27,swing:26,land:.04,out:1.05,parry:-.06,min:.05,max:.85,
 hit:{jab:['{a} jabs to the stomach.','{a} drops down and touches the body with the jab.','Jab to the belly. {d} lowers the elbows.'],cross:['{a} drives the cross into the gut!','Right hand to the body from {a}. {d} felt that one.','{a} bends the knees and sinks the cross under the ribs.'],
  uppercut:['{a} digs the uppercut into the liver! {d} folds!','{a} rips the uppercut to the body. {d} makes a noise.','Uppercut under the elbow. That one takes a second to hurt.'],overhand:['{a} fakes high and the overhand crashes into the ribs!','The big right comes down on the body. {d} buckles.'],},
 miss:['{d} takes it on the elbow.','{a} goes to the body and finds forearm.','{d} steps back and the body shot falls short.','{a} reaches for the ribs and comes up empty.']};
// The striking set is jab, cross, uppercut, overhand, low kick, high kick and the special kicks.
// These are switched off, not deleted: take a name out of this list to bring it back.
const retired = ['hook','body','bodykick','liver','backfist','superman','calfkick'];
// OVERALL, 0 to 100. Reads the ratings back through the style. Shown on the matchup panel.
// Finds the overall whose ratings carry the same weighted total, so a rating stuck at 99 does not drag it down.
const totals = {};
const overall = f => {
  const st=styles[f.style]?f.style:'All-rounder',y=styles[st],sum=r=>STATS.reduce((n,k,i)=>n+y.use[i]*(r[k]??60),0),key=st+y.lift;
  const row=totals[key]||(totals[key]=Array.from({length:101},(_,o)=>sum(ratings(st,o)))),v=sum(f);
  return row.reduce((b,x,o)=>Math.abs(x-v)<Math.abs(row[b]-v)?o:b,0);
};
// WIN ENGINE. Four things decide a fight. Each weight is in win-chance points, starting from an even 50/50 fight:
//   overall = a 10-point overall gap: 50% becomes 75%        style = the most one-sided matchup in styleOdds: 63%
//   player  = great decisions all fight (Alex's number): 60%, bad ones take off about the same or more
//   luck    = off. Alex wants speed and power to decide it, so nobody rolls for a good night any more.
//             What is left is a few hundredths of a second of timing on each strike, see STRIKE PHYSICS
// They add up on a curve, so nobody is ever at 0 or 100.
// After changing overall or luck run balance.cjs curve. After changing player run balance.cjs player and set scale.player.
const weights = {overall:25,style:13,player:10,luck:0};
const scale = {player:.0165,luck:.37};   // measured: what one point is worth inside an exchange, and in rating points
// How much rating edge the engine needs to produce each win rate. Measured by: node ringside/balance.cjs 300 curve
const edgeFor = [[50, 0], [53.5, 1], [57.1, 2], [62.2, 3], [66.8, 4], [71.4, 6], [76.4, 8], [81.2, 10], [84.7, 13], [86.9, 16], [90, 20], [91.5, 25], [94.2, 30], [97, 40]];
// Every fight is staged at one level, so two 60s and two 99s are equally even.
const LEVEL = 80;
// Hidden stats count toward the overall: at equal overalls the smarter or fitter man gives up a little rating for it.
const worth = {iq:.075,agg:.01,fat:-.108};
// STYLE MATCHUPS: win % for the row style against the column at equal overalls. Set by hand, this is where styles make fights.
// Wrestlers drag boxers down and grind out rounds, submission fighters punish wrestlers, brawlers catch submission fighters.
const styleOdds = {
 Boxer:     {Kickboxer:47,Brawler:57,Wrestler:37,'Power wrestler':40,Submission:47,'All-rounder':50},
 Kickboxer: {Brawler:55,Wrestler:42,'Power wrestler':44,Submission:49,'All-rounder':50},
 Brawler:   {Wrestler:46,'Power wrestler':48,Submission:57,'All-rounder':48},
 Wrestler:  {'Power wrestler':51,Submission:42,'All-rounder':52},
 'Power wrestler':{Submission:45,'All-rounder':50},
 Submission:{'All-rounder':48},
};
// Calibration, not design: rating points that cancel the engine's own lean for each pairing. From balance.cjs styles.
const styleEdge = {
 "Boxer":{"Kickboxer":0.8,"Brawler":-4,"Wrestler":5.7,"Power wrestler":-0.4,"Submission":1.6,"All-rounder":8.8},
 "Kickboxer":{"Boxer":-0.8,"Brawler":-3.8,"Wrestler":3.1,"Power wrestler":-0.7,"Submission":-6.7,"All-rounder":6.2},
 "Brawler":{"Boxer":4,"Kickboxer":3.8,"Wrestler":12.2,"Power wrestler":5.3,"Submission":7.2,"All-rounder":11.3},
 "Wrestler":{"Boxer":-5.7,"Kickboxer":-3.1,"Brawler":-12.2,"Power wrestler":-7.1,"Submission":2.6,"All-rounder":-2},
 "Power wrestler":{"Boxer":0.4,"Kickboxer":0.7,"Brawler":-5.3,"Wrestler":7.1,"Submission":9.2,"All-rounder":4.2},
 "Submission":{"Boxer":-1.6,"Kickboxer":6.7,"Brawler":-7.2,"Wrestler":-2.6,"Power wrestler":-9.2,"All-rounder":-7.9},
 "All-rounder":{"Boxer":-8.8,"Kickboxer":-6.2,"Brawler":-11.3,"Wrestler":2,"Power wrestler":-4.2,"Submission":7.9},
};
// Same idea per fighter: cancels what his quirks and habits add or cost, so results follow overall and style. From balance.cjs roster.
const trim = {"vance":-3.3,"brusk":-5.7,"renn":7,"dunmo":-3.6,"quill":-3,"callo":0.1,"p-soto":-4.7,"p-mann":-1.8,"p-hale":-5.6,"p-kove":-5.5,"p-york":-1.8,"p-ferr":8.5,"p-aldo":7.8,"p-stra":3.2,"dom":-3.3,"crab":-2.4,"manager":4.1,"king":-4};
const line = (t,x) => {let i=1;while(i<t.length-1&&x>t[i][0])i++;const [a,b]=t[i-1],[c,d]=t[i];return b+(d-b)*Math.max(0,Math.min(1,(x-a)/(c-a)))};
const chance = L => 100/(1+Math.exp(-L)),logit = p => Math.log(p/(100-p));
// Better overall by this much, same style, equal decisions, average night
const winChance = gap => chance(logit(50+weights.overall)/10*gap);
const styleWin = (a,b) => styleOdds[a]?.[b] ?? (styleOdds[b]?.[a]!=null?100-styleOdds[b][a]:50);
// Win % for a against b before anybody makes a decision
const parts = (a,b) => ({overall:logit(50+weights.overall)/10*(overall(a)-overall(b)),style:logit(50+weights.style)/logit(63)*logit(styleWin(a.style,b.style))});
const expected = (a,b) => {const p=parts(a,b);return chance(p.overall+p.style)};
// The two sets of ratings the engine fights with. Shape and personal quirks stay; the gap follows the curve.
function matchup(a,b,force){
  const oa=overall(a),ob=overall(b),p=expected(a,b),edge=force??Math.sign(p-50)*line(edgeFor,Math.max(p,100-p));
  const rel=HIDDEN.reduce((t,k)=>t+worth[k]*(hidden(a,k)-hidden(b,k)),0)+((styleEdge[a.style]||{})[b.style]||0)+(trim[a.id]||0)-(trim[b.id]||0);
  return [[a,oa,1],[b,ob,-1]].map(([f,o,side])=>{
    const y=styles[f.style]||styles['All-rounder'],own=ratings(styles[f.style]?f.style:'All-rounder',o);
    return Object.fromEntries(STATS.map((k,i)=>[k,Math.max(5,LEVEL+y.lift+y.shape[i]+((f[k]??60)-own[k])+side*(edge-rel)/2)]));
  });
}
const make = ({ovr,twist,career,...f}) => ({...f,...(career?{career:ratings(f.style,career,twist)}:{}),...ratings(f.style,ovr,twist),ai:{...styles[f.style].ai}});

// Personal habits on top of the style
const twists = {
 vance:{jab:88},dunmo:{kicks:92,parry:48},quill:{power:94},'p-soto':{parry:94,jab:58,finish:40},'p-mann':{body:94,jab:60},
 brusk:{shoot:90},dom:{clinch:78,power:82},'p-hale':{shoot:96,clinch:40,subs:20},'p-kove':{clinch:92,shoot:60},'p-york':{power:88,shoot:66},
 callo:{jab:62,parry:62,subs:68},renn:{subs:94,clinch:40},'p-ferr':{subs:96,shoot:40,scramble:8},'p-aldo':{subs:78,parry:55},'p-stra':{shoot:90,clinch:70,finish:70},crab:{power:92,parry:66,scramble:84,shoot:8,subs:6},manager:{subs:92,shoot:80,clinch:56,parry:54},king:{shoot:94,finish:92,power:70,parry:20},
};
// THE ROSTER: six boxers, five wrestlers, five jiu-jitsu artists (Dom is added from ringside/dom.js).
// spec = the group on the menu, tag = what the menu calls him, style = the engine profile, ovr = overall,
// career = a lower overall for career mode only. Alex's rule: his friends are 90 or better in Quick Fight.
// twist = ratings that differ from the style, rig.skin = whose art he borrows until he has his own.
const specs = ['Boxing','Wrestling','Jiu-jitsu'];
const roster = [
 {id:'vance', name:'Marrow Vance', nick:'The Lever',    spec:'Boxing',    tag:'Out-boxer',      style:'Boxer',          ovr:88, twist:{tdd:7}, skin:'#c98a5e',hair:'#2a1a12'},
 {id:'brusk', name:'Ilya Brusk',   nick:'Anvil',        spec:'Wrestling', tag:'Grinder',        style:'Wrestler',       ovr:90, twist:{tsp:1,tpw:5}, skin:'#f0bf95',hair:'#c9a24a'},
 {id:'renn',  name:'Kaito Renn',   nick:'Quiet Hands',  spec:'Jiu-jitsu', tag:'Submission ace', style:'Submission',     ovr:89, twist:{tdd:-10,tsp:5,tpw:1}, skin:'#e3ad7c',hair:'#15131c'},
 {id:'dunmo', name:'Osei Dunmore', nick:'Low Tide',     spec:'Boxing',    tag:'Kickboxer',      style:'Kickboxer',      ovr:92, twist:{tdd:-6}, skin:'#7a4a30',hair:'#120c0a'},
 {id:'quill', name:'Rafa Quill',   nick:'Last Call',    spec:'Boxing',    tag:'Brawler',        style:'Brawler',        ovr:83, twist:{tdd:-14}, skin:'#d59a6c',hair:'#8c2f1b'},
 {id:'callo', name:'Teo Calloway', nick:'Blueprint',    spec:'Jiu-jitsu', tag:'Complete game',  style:'All-rounder',    ovr:93, twist:{sub:9,gdf:3,tsp:-4,tpw:-8,tdd:4}, skin:'#a86b45',hair:'#33241c'},
 {id:'p-soto',name:'Nico Soto',    nick:'Half Step',    spec:'Boxing',    tag:'Counter puncher',style:'Boxer',          ovr:77, twist:{def:4,psp:4,ppw:-7,tdd:11}, rig:{skin:'dunmo'}, skin:'#7a4a30',hair:'#120c0a'},
 {id:'p-mann',name:'Lew Mannix',   nick:'First Shift',  spec:'Boxing',    tag:'Body puncher',   style:'Boxer',          ovr:70, twist:{ppw:7,psp:-7,chin:3,tdd:-8}, rig:{skin:'vance'}, skin:'#c98a5e',hair:'#2a1a12'},
 {id:'p-hale',name:'Murad Gasanov',     nick:'Overtime',     spec:'Wrestling', tag:'Chain wrestler', style:'Wrestler',       ovr:84, twist:{car:5,tsp:9,tpw:4,sub:-14,ppw:-4,tdd:-6}, rig:{skin:'quill'}, skin:'#d59a6c',hair:'#8c2f1b'},
 {id:'p-kove',name:'Isa Radzhabov',  nick:'Fence Post',   spec:'Wrestling', tag:'Clinch fighter', style:'Power wrestler', ovr:78, twist:{psp:6,ksp:3,gof:-5,ppw:-3,tdd:6}, rig:{skin:'callo'}, skin:'#a86b45',hair:'#33241c'},
 {id:'p-york',name:'Garth Yorke',  nick:'Barn Door',    spec:'Wrestling', tag:'Slammer',        style:'Power wrestler', ovr:71, twist:{ppw:5,kpw:4,psp:-6,tsp:-4,tpw:10,tdd:-14}, rig:{skin:'brusk'}, skin:'#f0bf95',hair:'#c9a24a'},
 {id:'p-ferr',name:'Lucas Ferraz',  nick:'Spider',       spec:'Jiu-jitsu', tag:'Guard player',   style:'Submission',     ovr:82, twist:{tsp:-8,tpw:-12,tdd:-10,sub:4,gdf:5}, rig:{skin:'callo'}, skin:'#a86b45',hair:'#33241c'},
 {id:'p-aldo',name:'Davi Moura',   nick:'The Clerk',    spec:'Jiu-jitsu', tag:'Patient grappler',style:'Submission',    ovr:76, twist:{def:5,car:3,ppw:-5,kpw:-4,tsp:-13,tpw:-6,tdd:5}, rig:{skin:'renn'}, skin:'#e3ad7c',hair:'#15131c'},
 {id:'p-stra',name:'Milo Strand',  nick:'Fast Forward', spec:'Jiu-jitsu', tag:'Scrambler',      style:'Submission',     ovr:68, twist:{tsp:15,tpw:3,ksp:8,kpw:6,psp:3,gdf:-6,tdd:-8}, rig:{skin:'vance'}, skin:'#c98a5e',hair:'#2a1a12'},
 {id:'crab',  name:'Jacob Crabtree',nick:'Crab',         spec:'Boxing',    tag:'Heavy hitter',   style:'Boxer',          ovr:94, twist:{ppw:6,psp:-13,ksp:-8,tdd:8,gdf:18,tsp:-26,tpw:-16,gof:-38,sub:-28}, career:74, rig:{skin:'vance'}, skin:'#f0bfa0',hair:'#2d1e19'},
 {id:'manager',name:'Christian Morrissey',nick:'The Manager',spec:'Jiu-jitsu',tag:'Submission closer',style:'Submission',     ovr:91, twist:{sub:6,gof:7,tsp:4,tpw:4,chin:6,def:4,ksp:-8,kpw:-6}, rig:{skin:'renn'}, skin:'#f2c4a8',hair:'#1d1519'},
 // gamble: his signature takedown hits twice as hard, and costs him when it is stopped
 {id:'king',  name:'Josh King',    nick:'Short King',   spec:'Wrestling', tag:'High roller',    style:'Wrestler',       ovr:92, twist:{tsp:2,tpw:3,ppw:4,car:-4,tdd:4,sub:-10}, gamble:true, rig:{skin:'brusk'}, skin:'#eeb39a',hair:'#5a4030'},
].map(make).map(f=>({...f,tend:twists[f.id],hidden:hiddenBy[f.id],kit:kits[f.id]}));

// MOVES. from: roles where it is legal. Roles: range, clinch, and guard/side/mount/back + Top/Bot.
// kind: strike | grapple | sub | defend. to: [position, who ends on top: 'me' | 'you' | null]
// Moves that break the unified rules (kicking a grounded head, for example) simply have no entry.
// STRIKE PHYSICS. A strike on the feet is a race. The limb covers `reach` metres at `speed` metres a second (for a rating of 80),
// and the other man has to see it and move first. Speed ratings make the trip shorter, Feet defense makes the reaction quicker,
// and both slow down when a man is tired. What separates two identical punches is `slip`: how far a fighter's timing wanders,
// in seconds. That one number decides if it lands and how flush, and how flush decides the damage and the knockout.
//   swing: how much 80 rating points change limb speed   react: seconds to see it and move, for Feet defense 80   reflex: same as swing
//   first: spread in who starts first   jolt: how much a clean shot spoils what the other man was about to throw
//   hurt / drop: how much damage and how many knockdowns an average impact is worth
//   walk: extra impact on a man who is coming forward with his own strike
const strike = {slip:.026,swing:.6,react:.19,reflex:.28,tired:.18,first:.03,jolt:.035,joltMax:.22,walk:1.12,clean:[1.42,.84],mass:.9,hurt:.285,drop:.33,ko:1.5,rock:.27,
 way:{jab:[.55,8.2],cross:[.7,8.8],hook:[.75,8.4],uppercut:[.6,7.6],upquick:[.5,8.2],uppower:[.75,7.6],upshovel:[.6,7.4],overhand:[.95,8.3],overloop:[1.05,8.1],overcounter:[.85,8.6],overdrop:[.95,8.2],
  legkick:[1.2,12],headkick:[1.7,13],teep:[1,9],spinkick:[1.5,10.5],wheelkick:[2.1,13],questionkick:[1.9,12.5],flyknee:[1.2,8.4],knee:[.6,6.5],elbow:[.4,7],dirty:[.45,6.8]},
 say:{low:['Flush!','He felt all of that.'],flush:['Flush!','Right on the button.','He felt all of that.'],graze:['{d} rolls with some of it.','It only catches a piece.','{d} was already moving.'],walk:['{d} walked right into it.','{d} was coming forward.'],
  fast:['Too fast to see.','{d} never reacted.','That got there first.']}};
const kickSet=new Set(['legkick','headkick','bodykick','calfkick','teep','spinkick','wheelkick','questionkick','flyknee','knee','upkick']);
// THE MANAGER. How a man with a finisher fights from the top: he works the body until it is open.
//   strike/sub: pull toward punches and holds until then   grind: share of every ground punch that also goes to the body   wring: taken off the body for every pull on a hold
const closing={strike:1.2,sub:.8,grind:.8,wring:8};
const S='strike',G='grapple',U='sub',D='defend';
const moves = {
 // standing
 jab:     {name:'Jab',        kind:S,from:['range'],area:'head',acc:.62,dmg:4, cost:3, ko:.01,pose:'punch',hit:['{a} snaps the jab into {d}\'s face.','Stiff jab from {a}.'],miss:['{a} paws with a jab, short.']},
 cross:   {name:'Cross',      kind:S,from:['range'],area:'head',acc:.48,dmg:8, cost:5, ko:.05,pose:'punch',hit:['{a} drives a straight right down the pipe!','Clean cross from {a}!'],miss:['{d} slips outside the cross.']},
 hook:    {name:'Hook',       kind:S,from:['range'],area:'head',acc:.40,dmg:10,cost:6, ko:.08,pose:'punch',hit:['{a} whips the left hook around the guard!','Hook lands flush for {a}!'],miss:['{a} swings a hook and hits air.']},
 body:    {name:'Body shot',  kind:S,from:['range'],area:'body',acc:.54,dmg:8, cost:5, ko:0,  pose:'bodyPunch',hit:['{a} digs one into the ribs.','{a} rips the body. {d} felt that.'],miss:['{d} takes the body shot on the elbow.']},
 legkick: {name:'Low kick',   kind:S,from:['range'],area:'legs',acc:.60,dmg:9, cost:5, ko:0,  pose:'lowKick',hit:['{a} chops the lead leg.','That low kick echoed off the cage.'],miss:['{d} checks the low kick.']},
 bodykick:{name:'Body kick',  kind:S,from:['range'],area:'body',acc:.44,dmg:12,cost:8, ko:0,  pose:'bodyKick',hit:['{a} thuds a shin into the midsection!','Body kick lands hard for {a}!'],miss:['{d} steps back and the body kick sails by.']},
 headkick:{name:'High kick',  kind:S,from:['range'],area:'head',acc:.24,dmg:19,cost:10,ko:.30,pose:'highKick',hit:['HEAD KICK! {a} lands shin to temple!'],miss:['{a} goes high. {d} leans out of it.']},
 takedown:{name:'Takedown',   kind:G,from:['range'],acc:.42,cost:9, to:['guard','me'],td:1,pose:'shoot',hit:['{a} changes levels and plants {d} on the mat!','{a} runs through a double leg!'],miss:['{d} stuffs the shot.']},
 tieup:   {name:'Clinch',     kind:G,from:['range'],acc:.60,cost:4, to:['clinch',null],pose:'clinch',hit:['{a} ties up along the fence.'],miss:['{d} shoves {a} off the tie-up.']},
 block:   {name:'High guard', kind:D,from:['range','clinch'],vs:{strike:.20,grapple:-.05},soak:.5,rec:5,pose:'block',say:'{a} shells up behind a high guard.'},
 sprawl:  {name:'Sprawl',     kind:D,from:['range','clinch'],vs:{strike:-.04,grapple:.34},soak:1,rec:3,pose:'crouch',say:'{a} drops the hips, looking for the shot.'},
 circle:  {name:'Circle out', kind:D,from:['range'],vs:{strike:.12,grapple:.10},soak:1,rec:9,pose:'stand',say:'{a} circles off and takes a breath.'},
 // parry: a read, not a wall. Engine resolves it as attempt, then success or fail. See parry below.
 parry:   {name:'Parry',      kind:'defend',from:['range'],parry:true,vs:{strike:0,grapple:-.03},soak:.85,rec:0,cost:2,pose:'block',say:'{a} has the lead hand out, waiting to parry.'},
 // TECHNIQUES. tech:1 means a fighter needs it in his kit: gyms teach them in career, kits below give them to the roster.
 // Tracks for these live in ringside/newmoves.py. Submissions with art borrow another hold's animation until theirs exists.
 uppercut:{name:'Uppercut',  note:'All-rounder. No weak side',tech:1,kind:S,from:['range'],area:'head',acc:.38,dmg:12,cost:6, ko:.11,pose:'punch',hit:['{a} splits the guard with an uppercut!','Uppercut! {d}\'s head snaps back!','{a} digs under the elbows and lifts the chin.'],miss:['The uppercut slides up {d}\'s chest.','{a} whips the uppercut and clips air.']},
 overhand:{name:'Overhand',  note:'All-rounder. Heavy hands',tech:1,kind:S,from:['range'],area:'head',acc:.34,dmg:15,cost:8, ko:.15,pose:'punch',hit:['{a} loops the overhand right over the top!','Overhand! {d} never saw where it came from!','{a} throws from the parking lot and it lands!'],miss:['{a} swings the overhand and nearly falls over.','{d} steps inside the overhand.']},
 liver:   {name:'Liver shot', tech:1,kind:S,from:['range'],area:'body',acc:.42,dmg:14,cost:7, ko:0,  pose:'bodyPunch',hit:['{a} finds the liver! {d} folds!','Left hook to the liver. That one takes a second to hurt.','{a} rips it under the ribs and {d} makes a noise.'],miss:['{d} tucks the elbow over the liver.','{a} digs for the liver and hits hip.']},
 backfist:{name:'Spinning backfist',tech:1,kind:S,from:['range'],area:'head',acc:.25,dmg:17,cost:9,ko:.20,pose:'punch',hit:['{a} spins and the backfist lands flush!','Spinning backfist! Where did that come from?'],miss:['{a} spins and finds nothing but wind.','{d} ducks the backfist. {a} was facing the crowd.']},
 superman:{name:'Superman punch',tech:1,kind:S,from:['range'],area:'head',acc:.33,dmg:13,cost:8,ko:.13,pose:'punch',hit:['{a} takes off! Superman punch lands!','{a} fakes the kick and flies in with the right!'],miss:['{a} leaps in and {d} is not there anymore.','The superman punch comes up short.']},
 teep:    {name:'Teep',      note:'Safe and cheap. Sets up the next strike',tech:1,kind:S,from:['range'],area:'body',acc:.57,dmg:8, cost:4, ko:0,  pose:'bodyKick',hit:['{a} plants the ball of the foot in the stomach.','Teep! {d} goes back three steps.','{a} keeps {d} at the end of that front kick.'],miss:['{d} brushes the teep aside.','The teep falls short.']},
 calfkick:{name:'Calf kick', tech:1,kind:S,from:['range'],area:'legs',acc:.52,dmg:13,cost:6, ko:0,  pose:'lowKick',hit:['{a} hacks the calf. {d} does not like that at all.','Calf kick! {d}\'s foot goes numb for a second.','{a} kicks low and {d} hops.'],miss:['{d} turns the shin out on the calf kick.','{d} lifts the foot in time.']},
 spinkick:{name:'Spinning back kick',note:'Crushing body shot',tech:1,kind:S,from:['range'],area:'body',acc:.29,dmg:21,cost:10,ko:0,pose:'bodyKick',hit:['{a} spins and drives the heel into the gut!','Spinning back kick! {d} folds in half!'],miss:['{a} spins and {d} slides off the line.','{d} reads the spin.']},
 wheelkick:{name:'Wheel kick',note:'Rarely lands. Ends fights',tech:1,kind:S,from:['range'],area:'head',acc:.16,dmg:26,cost:12,ko:.48,pose:'highKick',hit:['WHEEL KICK! {a}\'s heel finds the temple!','{a} spins the heel over the top! OH MY!'],miss:['The wheel kick whistles past. The front row felt it.','{a} throws the wheel kick. {d} watches it go by.']},
 questionkick:{name:'Question mark kick',note:'Fakes low, goes high',tech:1,kind:S,from:['range'],area:'head',acc:.27,dmg:18,cost:10,ko:.27,pose:'highKick',hit:['{a} sells the low kick and it goes high!','Question mark kick! {d} dropped the hands for it!'],miss:['{d} does not buy the question mark kick.','The low kick turns high and thumps the forearm.']},
 flyknee: {name:'Flying knee',note:'Best off an uppercut or teep',tech:1,kind:S,from:['range'],area:'head',acc:.23,dmg:20,cost:11,ko:.32,pose:'highKick',hit:['FLYING KNEE! {a} lands it clean!','{a} leaves the ground and the knee crashes home!'],miss:['{a} flies in with the knee and lands in a hug.','{d} sidesteps the flying knee.']},
 single:  {name:'Single leg',tech:1,kind:G,from:['range'],acc:.45,cost:8, to:['guard','me'],td:1,pose:'shoot',hit:['{a} snatches the single, stands up with it and dumps {d}!','{a} runs the pipe on the single leg!'],miss:['{d} hops, hops and kicks the leg free.','{d} whizzers out of the single.']},
 blast:   {name:'Blast double',tech:1,kind:G,from:['range'],acc:.36,cost:10,to:['side','me'],td:1,slam:5,pose:'shoot',hit:['{a} runs straight through {d} with a blast double!','Blast double! {d} goes backward and {a} lands past the legs!'],miss:['{a} charges in and {d} sprawls on top of the head.','{d} angles off the blast double.']},
 anklepick:{name:'Ankle pick',tech:1,kind:G,from:['range'],acc:.42,cost:6,to:['guard','me'],td:1,pose:'shoot',hit:['{a} pulls the head and picks the ankle. Down goes {d}!','Sneaky ankle pick from {a}!'],miss:['{a} reaches for the ankle and gets a handful of mat.','{d} steps out of the ankle pick.']},
 suplex:  {name:'Suplex',    tech:1,kind:G,from:['clinch'],acc:.33,cost:10,to:['side','me'],td:1,slam:13,pose:'clinch',hit:['{a} arches and THROWS {d}! What a suplex!','SUPLEX! The cage shook!'],miss:['{d} drops the hips and kills the suplex.','{a} heaves, but {d} blocks the hip.']},
 slam:    {name:'Body lock slam',tech:1,kind:G,from:['clinch'],acc:.41,cost:9,to:['side','me'],td:1,slam:9,pose:'clinch',hit:['{a} locks the body, lifts and SLAMS {d}!','{a} picks {d} up and puts him down hard!'],miss:['{d} widens the base. No lift for {a}.','{d} peels the body lock.']},
 hiptoss: {name:'Hip toss',  tech:1,kind:G,from:['clinch'],acc:.36,cost:7,to:['side','me'],td:1,slam:5,pose:'clinch',hit:['{a} turns the hip and {d} goes over the top!','Beautiful hip toss from {a}!'],miss:['{a} turns in and {d} steps around.','{d} sinks the weight on the hip toss.']},
 // clinch
 knee:    {name:'Knee body',  kind:S,from:['clinch'],area:'body',acc:.60,dmg:11,cost:6,ko:0,  pose:'kneeUp',hit:['{a} buries a knee in the gut.'],miss:['{d} turns the hip on the knee.']},
 dirty:   {name:'Dirty box',  kind:S,from:['clinch'],area:'head',acc:.58,dmg:8, cost:4,ko:.03,pose:'clinchPunch',hit:['{a} holds the collar and punches.'],miss:['{d} smothers the short punches.']},
 elbow:   {name:'Elbow',      kind:S,from:['clinch'],area:'head',acc:.42,dmg:13,cost:6,ko:.11,pose:'clinchPunch',hit:['Elbow over the top from {a}!'],miss:['The elbow skims past.']},
 trip:    {name:'Trip',       kind:G,from:['clinch'],acc:.46,cost:7,to:['side','me'],td:1,pose:'clinch',hit:['{a} hooks the leg and lands in side control!'],miss:['{d} keeps balance on the trip.']},
 breakoff:{name:'Break away', kind:G,from:['clinch'],acc:.72,cost:3,to:['range',null],pose:'clinch',hit:['{a} frames and breaks to open space.'],miss:['{d} keeps {a} pinned to the fence.']},
 // top
 gnp:     {name:'Punches',    kind:S,from:['guardTop','sideTop','backTop'],area:'head',acc:.58,dmg:8,cost:4,ko:0,pose:'topPunch',hit:['{a} posts and drops punches.','Short shots landing for {a}.'],miss:['{d} ties up the wrists.']},
 gelbow:  {name:'Elbows',     kind:S,from:['guardTop','sideTop'],area:'head',acc:.44,dmg:13,cost:6,ko:0,pose:'topPunch',hit:['{a} slices an elbow through the guard!'],miss:['{d} hugs tight, no room for the elbow.']},
 rain:    {name:'Rain shots', kind:S,from:['mountTop'],area:'head',acc:.64,dmg:16,cost:8,ko:0,pose:'topPunch',hit:['{a} is raining down from mount!'],miss:['{d} bucks and the shots go wide.']},
 pass:    {name:'Pass guard', kind:G,from:['guardTop'],acc:.46,cost:6,to:['side','me'],pose:'top',hit:['{a} slides the knee through to side control.'],miss:['{d} recovers the guard.']},
 mount:   {name:'To mount',   kind:G,from:['sideTop'],acc:.42,cost:6,to:['mount','me'],pose:'top',hit:['{a} steps over into full mount!'],miss:['{d} blocks the knee.']},
 takeback:{name:'Take back',  kind:G,from:['mountTop','sideTop'],acc:.36,cost:6,to:['back','me'],pose:'top',hit:['{a} has the back, both hooks in!'],miss:['{d} keeps shoulders on the mat.']},
 standup: {name:'Let them up',kind:G,from:['guardTop','sideTop'],acc:.95,cost:2,to:['range',null],pose:'top',hit:['{a} stands and waves {d} up.'],miss:['{d} holds on.']},
 control: {name:'Control',    kind:D,from:['guardTop','sideTop','mountTop','backTop'],vs:{strike:.10,grapple:.24,sub:.20},soak:.8,rec:7,pose:'top',say:'{a} settles heavy on top.'},
 kimura:  {name:'Kimura',     kind:U,from:['sideTop','guardBot'],acc:.32,cost:8,pose:'top',hit:['{a} locks up the KIMURA!'],miss:['{d} hides the arm from the kimura.']},
 rnc:     {name:'Rear choke', kind:U,from:['backTop'],acc:.44,cost:8,pose:'top',hit:['{a} slides under the chin. REAR NAKED CHOKE!'],miss:['{d} wins the hand fight, no choke.']},
 armbarT: {name:'Armbar',     kind:U,from:['mountTop'],acc:.38,cost:8,pose:'top',hit:['{a} spins off the mount. ARMBAR!'],miss:['{d} yanks the elbow free.']},
 // bottom
 triangle:{name:'Triangle',   kind:U,from:['guardBot'],acc:.29,cost:8,pose:'bottom',hit:['{a} throws the legs up. TRIANGLE!'],miss:['{d} postures out of the triangle.']},
 upelbow: {name:'Up elbow',   kind:S,from:['guardBot'],area:'head',acc:.42,dmg:5,cost:4,ko:0,pose:'bottom',hit:['{a} cuts an elbow from the bottom.'],miss:['The elbow from the back finds nothing.']},
 sweep:   {name:'Sweep',      kind:G,from:['guardBot'],acc:.32,cost:8,to:['guard','me'],pose:'bottom',hit:['{a} sweeps and comes up on top!'],miss:['{d} bases out on the sweep.']},
 getup:   {name:'Get up',     kind:G,from:['guardBot','sideBot'],acc:.36,cost:8,to:['range',null],pose:'bottom',hit:['{a} wall-walks back to the feet.'],miss:['{d} drags {a} back down.']},
 reguard: {name:'Regain guard',kind:G,from:['sideBot','mountBot'],acc:.44,cost:6,to:['guard','you'],pose:'bottom',hit:['{a} shrimps and gets the guard back.'],miss:['{d} flattens {a} out.']},
 bridge:  {name:'Bridge',     kind:G,from:['mountBot'],acc:.27,cost:10,to:['guard','me'],pose:'bottom',hit:['{a} bridges, rolls, and reverses!'],miss:['{d} rides out the bridge.']},
 turnin:  {name:'Turn in',    kind:G,from:['backBot'],acc:.40,cost:8,to:['guard','you'],pose:'bottom',hit:['{a} turns into {d} and closes the guard.'],miss:['{d} keeps the hooks in.']},
 cover:   {name:'Cover up',   kind:D,from:['guardBot','sideBot','mountBot','backBot'],vs:{strike:.22,grapple:.06,sub:.06},soak:.5,rec:5,pose:'bottom',say:'{a} covers up.'},
 fightarm:{name:'Hand fight', kind:D,from:['guardBot','sideBot','mountBot','backBot'],vs:{strike:.02,grapple:.12,sub:.30},soak:1,rec:3,pose:'bottom',say:'{a} controls the wrists.'},
 // technique submissions
 darce:     {name:'D\'arce choke',tech:1,art:'armtriangle',kind:U,from:['sideTop'],acc:.32,cost:8,pose:'top',hit:['{a} threads the arm through. D\'ARCE CHOKE!'],miss:['{d} keeps the elbow tight. No D\'arce.']},
 northsouth:{name:'North-south choke',tech:1,art:'armtriangle',kind:U,from:['sideTop'],acc:.29,cost:7,pose:'top',hit:['{a} slides around the head. NORTH-SOUTH CHOKE!'],miss:['{d} keeps the chin down in north-south.']},
 heelhook:  {name:'Heel hook',tech:1,art:'ankle',kind:U,from:['guardTop'],acc:.33,cost:8,pose:'top',hit:['{a} falls back and catches the heel. HEEL HOOK!'],miss:['{d} hides the heel and stands on it.']},
 toehold:   {name:'Toe hold',tech:1,art:'kneebar',kind:U,from:['guardTop'],acc:.31,cost:7,pose:'top',hit:['{a} bends the foot. TOE HOLD!'],miss:['{d} pulls the foot back.']},
 twister:   {name:'Twister',tech:1,art:'rnc',kind:U,from:['backTop'],acc:.34,cost:9,pose:'top',hit:['{a} hooks the leg and cranks. THE TWISTER!'],miss:['{d} squares up before the twister.']},
 armbarG:   {name:'Armbar from guard',tech:1,art:'triangle',kind:U,from:['guardBot'],acc:.31,cost:7,pose:'bottom',hit:['{a} swings the hips up. ARMBAR from the bottom!'],miss:['{d} stacks {a} and frees the arm.']},
 gogoplata: {name:'Gogoplata',tech:1,art:'omoplata',kind:U,from:['guardBot'],acc:.27,cost:8,pose:'bottom',hit:['{a} slips the shin under the chin. GOGOPLATA!'],miss:['{a} is flexible, but {d} saw that coming.']},
 // inside a locked submission: grip runs 0 (free) to 100 (tap)
 // finisher: legal only while the other man's body is under this number (Alex: 25% body health), and then it cannot fail
 goodboys:  {name:'Good Boys Resolution',tech:1,own:1,finisher:25,art:'armtriangle',kind:U,from:['guardTop','sideTop','mountTop','backTop','guardBot','sideBot','mountBot','backBot','clinch','subAtk'],acc:.95,cost:2,pose:'top',hit:['{a} has seen enough. This is being resolved!','{a} would like a word. {d} is not getting a refund!','{a} closes the shop on {d}!'],miss:['{d} slips out the back door.']},
 squeeze: {name:'Squeeze',    kind:'lock',from:['subAtk'],grip:24,cost:9,say:'{a} squeezes!'},
 adjust:  {name:'Adjust grip',kind:'lock',from:['subAtk'],grip:12,cost:3,tight:1,say:'{a} fixes the angle, tightening it.'},
 letgo:   {name:'Let go',     kind:'lock',from:['subAtk'],release:1,cost:0,say:'{a} abandons the hold.'},
 peel:    {name:'Peel grip',  kind:'lock',from:['subDef'],grip:-20,cost:6,say:'{a} peels at the grip.'},
 explode: {name:'Explode',    kind:'lock',from:['subDef'],grip:-32,cost:13,say:'{a} explodes!'},
 tap:     {name:'Tap out',    kind:'lock',from:['subDef'],tap:1,cost:0,say:'{a} taps.'},
};

// GAME PLAN, picked before every round. beats: the triangle.
// Ground beats Feet (shots come under punches), Feet beats Clinch (range punishes the walk-in),
// Clinch beats Ground (underhooks and the fence kill the shot). skill: which stats decide the fit.
const areas = {
 feet:  {name:'Feet',  beats:'clinch',skill:{str:.4,def:.25,pow:.2,spd:.15}},
 clinch:{name:'Clinch',beats:'ground',skill:{str:.25,gof:.15,wre:.15,pow:.15,def:.15,gdf:.15}},
 ground:{name:'Ground',beats:'feet',  skill:{gof:.25,gdf:.2,wre:.25,sub:.2,tdd:.1}},
};
// out: damage dealt, open: how much easier you are to hit, gas: stamina cost, rest: how often you play safe
const tempos = {
 safe:  {name:'Conservative',note:'Save gas, hard to hit',out:.77,open:-.02,gas:.92,rest:1.5},
 normal:{name:'Normal',      note:'Balanced',             out:1,   open:0,   gas:1,  rest:1},
 push:  {name:'Aggressive',  note:'Big damage, burns gas',out:1.34,open:.015,gas:1.1,rest:.45},
};
// How hard a plan pulls the fighter toward each move (1 = neutral)
const pull = {
 feet:  {takedown:.08,tieup:.08,trip:.2,breakoff:6,standup:9,getup:2.5,sweep:.7},
 clinch:{tieup:9,takedown:.05,trip:.35,breakoff:.02,standup:4,getup:3,sprawl:2},
 ground:{takedown:5,trip:5,tieup:.7,breakoff:.4,standup:.02,getup:.7,triangle:1.4,kimura:1.3,sweep:1.4},
};
const edge = {feet:{land:.03,deny:.06}, clinch:{land:.12,deny:.22}, ground:{land:.02,entry:.12}};   // size of the triangle advantage
const counter = .06;                   // Conservative picks off Aggressive
const judging = {kd:14,td:3,sub:2,ctrlSecs:45,noise:9};

// More commentary. Added to the lines above.
const more = {
 jab:[['{a} doubles up the jab.','Jab lands, and {d} blinks.','{a} pumps the jab and finds the nose.'],['{d} leans back from the jab.','{a} jabs at the gloves.']],
 cross:[['{a} sits down on the right hand!','Right hand over the top from {a}.','{a} splits the guard with the cross.'],['{a} loads up the right and {d} sees it coming.','The cross glances off the shoulder.']],
 hook:[['{a} catches {d} coming in with the hook!','Short left hook. {d} did not see it.'],['{d} ducks under the hook.','The hook whistles over the top.']],
 body:[['{a} goes downstairs and {d} winces.','Left hand to the liver from {a}.'],['{a} reaches for the body and falls short.']],
 legkick:[['{a} slams the thigh. That leg is getting red.','Calf kick from {a}. {d} resets the stance.','{a} kicks the leg out from under {d}.'],['{d} pulls the leg back in time.']],
 bodykick:[['{a} digs the shin under the elbow!'],['{d} catches the kick, then lets it go.']],
 headkick:[['{a} disguises it and the shin wraps around the neck!'],['The high kick thumps into the forearms.','{a} throws it high. Blocked.']],
 takedown:[['{a} ducks a punch and puts {d} on the canvas!','{a} snatches a single, runs the pipe, down goes {d}!'],['{a} shoots from too far out. {d} sprawls.','{d} gets a hand on the mat and stays up. Good balance.']],
 tieup:[['{a} walks {d} to the cage.','{a} gets double underhooks.'],['{a} reaches for the clinch and grabs air.','{d} pivots off the fence.']],
 knee:[['{a} pulls {d} into a knee.','Knee to the ribs along the fence.'],['The knee comes up short.']],
 dirty:[['{a} pins the head and lands uppercuts.','Little shots add up for {a} in there.'],['{d} ties up the free hand.']],
 elbow:[['{a} splits the hands with an elbow!'],['{d} ducks the elbow.']],
 trip:[['Inside trip! {a} lands on top, past the legs!'],['{d} hops out of the trip.']],
 gnp:[['{a} lands two from the top.','{a} works the short hammerfists.'],['{d} controls the posture. Nothing there.','{a} punches at the elbows.']],
 gelbow:[['{a} creates room and drops the elbow!'],['{d} jams the bicep.']],
 rain:[['{a} postures up and unloads!','Big shots from mount! {d} needs to move!'],['{d} hugs the hips and survives.']],
 pass:[['{a} steps over the leg and settles in side control.'],['{d} catches the leg in half guard.']],
 getup:[['{d} cannot hold it. {a} is back up!'],['{a} gets to a knee and gets pulled back.']],
 rnc:[['{a} has the arm under the neck! This is deep!'],['{d} tucks the chin.']],
};
for(const k in more){moves[k].hit.push(...more[k][0]);moves[k].miss.push(...more[k][1])}
const openers = {
 ground:'{a} is timing the shot under those punches. {d} came out to box.',
 feet:  '{a} is keeping it long and {d} has to walk through fire to tie up.',
 clinch:'{a} has the underhooks ready. {d} wants the mat and cannot find the hips.',
 same:  {feet:'Both want to stand. The crowd likes that.',clinch:'Both walk straight to the fence. This will be a grind.',ground:'Two grapplers, both hunting the takedown.'},
};
// DECISIONS. The fight stops on a cue and offers these calls. The AI answers the same ones.
// An option becomes an order for n exchanges:
//   move = do this first if legal, pull = favour moves, land/open = hit chance for / against you,
//   out = damage, gas = stamina cost, rest = how often to play safe, stam = instant stamina change,
//   beats = opposing calls it punishes (+land), stand/ground = only offered there, stat = what the AI looks at
const STR=n=>Object.fromEntries(['uppercut','overhand','liver','backfist','superman','teep','calfkick','spinkick','wheelkick','questionkick','flyknee','jab','cross','hook','body','legkick','bodykick','headkick','knee','dirty','elbow','gnp','gelbow','rain'].map(k=>[k,n]));
const only=(o,rest=.25)=>({...STR(rest),...o});
// Most moments settle themselves. ask:'big' may stop the fight for the player, 'small' only if the round is quiet.
const moments = {
 lock:     {ask:'big',title:'You have the {hold}!',repeat:1,options:{
   squeeze:{tend:'finish',name:'Squeeze now',note:'Biggest gain, burns your arms',n:1,move:'squeeze',w:1.3},
   adjust: {name:'Fix the angle',note:'Slower, but harder to escape',n:1,move:'adjust',w:1},
   letgo:  {name:'Let it go',note:'Save your gas, keep the position',n:1,move:'letgo',w:.06}}},
 locked:   {ask:'big',title:'You are caught in a {hold}!',repeat:1,options:{
   peel:   {name:'Peel the grip',note:'Steady and safe',n:1,move:'peel',w:1.4},
   explode:{tend:'agg',name:'Explode out',note:'Could break it, could sink it deeper',n:1,move:'explode',w:.6}}},
 hurtThem: {ask:'big',title:'{d} is hurt!',repeat:1,options:{
   swarm:  {tend:'finish',name:'Swarm',note:'Go for the finish, wide open to counters',n:2,pull:STR(2),land:.05,out:1.35,open:.12,gas:1.5,rest:.05,beats:['shell'],stat:'pow',w:1.2},
   pick:   {tend:'jab',name:'Pick your shots',note:'Accurate, no big risk',n:3,pull:{jab:1.4,cross:2,uppercut:1.6,gelbow:1.5},land:.07,rest:.4,beats:['swing'],stat:'str',w:1},
   shoot:  {tend:'shoot',name:'Put them down',note:'Take them down while they wobble',n:2,stand:1,move:'takedown',land:.16,pull:{takedown:6},beats:['tie'],stat:'wre',w:.7},
   choke:  {tend:'subs',name:'Hunt the neck',note:'Go straight for a submission',n:3,ground:1,pull:{...STR(.3),kimura:4,rnc:4,armbarT:4,takeback:3,mount:2,pass:2},land:.1,stat:'sub',w:.7}}},
 hurtMe:   {ask:'big',title:'You are hurt!',repeat:1,options:{
   shell:  {name:'Shell up',note:'Block and clear your head',n:2,open:-.05,rest:4,pull:STR(.3),stam:2,beats:['pick'],stat:'def',w:1},
   tie:    {tend:'clinch',name:'Grab hold',note:'Clinch or tie up to survive',n:2,stand:1,move:'tieup',land:.12,open:-.03,pull:{tieup:6},beats:['swarm'],stat:'wre',w:1},
   swing:  {tend:'power',name:'Swing back',note:'Trade. Someone may fall',n:2,pull:STR(2),land:.06,out:1.3,open:.07,rest:.05,beats:['swarm'],stat:'pow',w:.6},
   scramble:{tend:'scramble',name:'Scramble',note:'Fight for position right now',n:2,ground:1,pull:{getup:4,reguard:4,sweep:3,bridge:3,turnin:4},land:.1,gas:1.3,rest:.2,stat:'wre',w:1}}},
 onTop:    {ask:'small',title:'You are on top in {pos}.',options:{
   pound:  {tend:'power',name:'Ground and pound',note:'Damage now, easier to escape',n:4,pull:{...STR(2.6),pass:.3,mount:.3,takeback:.2},out:1.12,open:.03,rest:.3,beats:['hunt'],stat:'pow',w:1},
   advance:{tend:'subs',name:'Advance position',note:'Work toward mount or the back',n:4,pull:only({pass:4,mount:4,takeback:4,armbarT:2,rnc:2}),land:.07,rest:.5,beats:['wait'],stat:'wre',w:1},
   ride:   {name:'Hold them down',note:'Bank control time, catch your breath',n:4,pull:{standup:0},open:-.01,rest:3,gas:.7,beats:['up'],stat:'car',w:.6}}},
 onBottom: {ask:'small',title:'You are on the bottom in {pos}.',options:{
   up:     {tend:'scramble',name:'Get up now',note:'Best chance to stand, costs gas',n:3,pull:{getup:6,turnin:4,reguard:2.5,bridge:4},land:.08,gas:1.25,rest:.2,beats:['pound'],stat:'wre',w:1.1},
   hunt:   {tend:'subs',name:'Attack off your back',note:'Submissions and sweeps, you will eat shots',n:4,pull:{triangle:4,kimura:4,sweep:3,reguard:3,getup:.2,bridge:3},land:.07,open:.02,rest:.3,beats:['advance'],stat:'sub',w:1},
   wait:   {name:'Tie up and stall',note:'Make the referee stand you up',n:4,pull:{getup:.2,sweep:.2},open:-.07,rest:5,gas:.6,beats:['pound'],stat:'car',w:.6}}},
 fence:    {ask:'small',title:'You are locked up on the fence.',options:{
   rough:  {tend:'power',name:'Rough them up',note:'Knees, elbows, dirty boxing',n:3,pull:{knee:2.5,dirty:2.5,elbow:3,breakoff:.05},out:1.08,rest:.4,beats:['exit'],stat:'str',w:1},
   dump:   {tend:'shoot',name:'Look for the trip',note:'Ends on top if it lands',n:3,pull:{trip:8,knee:.4,dirty:.4,elbow:.4,breakoff:.05},land:.07,beats:['rough'],stat:'wre',w:1},
   exit:   {tend:'scramble',name:'Break and strike',note:'Get your space back',n:2,move:'breakoff',pull:{breakoff:8,cross:2,overhand:2},land:.07,beats:['dump'],stat:'spd',w:.8}}},
 fouled:   {title:'{d} fouled you. The referee offers you time.',repeat:1,options:{
   time:   {name:'Take the time',note:'Recover gas and clear your head',n:1,stam:12,w:1},
   wave:   {tend:'agg',name:'Wave it on',note:'Go right back at them while they apologise',n:3,land:.07,out:1.1,rest:.3,w:.7}}},
 parried:  {ask:'big',title:'Parried! {d} is wide open.',repeat:1,options:{
   fire:   {tend:'power',name:'Counter straight',note:'Highest chance to land',n:1,move:'cross',land:.05,beats:['swing'],stat:'str',w:1.2},
   high:   {tend:'kicks',name:'Counter high kick',note:'Low chance, could end it',n:1,move:'headkick',land:.06,out:1.1,stat:'pow',w:.5},
   level:  {tend:'shoot',name:'Drop for the takedown',note:'They are leaning the wrong way',n:1,move:'takedown',land:.16,stat:'wre',w:.7}}},
 rhythm:   {ask:'small',title:'{d} keeps coming behind punches.',options:{
   parry:  {tend:'parry',name:'Look to parry',note:'Time a punch and open up a counter. Kicks beat it',n:3,pull:{parry:16,...STR(.5)},beats:['swarm'],stat:'def',w:1},
   angle:  {name:'Step off the line',note:'Make them miss and catch your breath',n:3,pull:{circle:4},rest:1.2,stat:'spd',w:.8},
   under:  {tend:'shoot',name:'Shoot under it',note:'Duck the punch, take the hips',n:2,move:'takedown',pull:{takedown:6},land:.08,stat:'wre',w:.7}}},
 late:     {ask:'small',title:'Last minute of the round.',options:{
   steal:  {tend:'agg',name:'Empty the tank',note:'Steal the round, start the next one tired',n:4,pull:STR(1.5),land:.04,out:1.25,open:.04,gas:1.5,rest:.05,beats:['coast'],stat:'car',w:1},
   score:  {tend:'shoot',name:'Late takedown',note:'Judges remember it',n:3,stand:1,pull:{takedown:12,tieup:3,trip:8},land:.09,beats:['steal'],stat:'wre',w:.8},
   coast:  {name:'Protect the lead',note:'Give them nothing, save gas',n:4,open:-.03,gas:.7,rest:3,beats:['score'],stat:'def',w:.7}}},
 tired:    {ask:'small',title:'You are running out of gas.',options:{
   breathe:{name:'Slow it down',note:'Recover, give up some offence',n:3,rest:4,gas:.6,open:-.03,stam:6,w:1.2},
   dig:    {tend:'agg',name:'Dig deep',note:'Ignore it and keep swinging',n:3,rest:.3,land:.06,out:1.15,gas:1.15,w:.6},
   hang:   {tend:'clinch',name:'Lean on them',note:'Clinch and let them carry you',n:3,stand:1,move:'tieup',pull:{tieup:6},land:.08,gas:.6,stam:3,w:.7}}},
 target:   {ask:'small',title:"{d}'s {part} {verb} failing.",options:{
   hammer: {tend:'agg',name:'Go after it',note:'Everything at the weak spot',n:4,aim:4,land:.03,rest:.4,w:1.2},
   feint:  {zone:'head',tend:'kicks',name:'Fake it, go high',note:'They will drop their hands',n:3,pull:{cross:2,overhand:3,headkick:4,elbow:3},land:.05,out:1.1,rest:.4,w:.8},
   mix:    {name:'Stick to the plan',note:'Stay unpredictable, stay safe',n:3,open:-.03,w:.6}}},
};
// A career signature move: easier to land, hits harder, and the fighter goes to it more.
const signature = {land:.05,out:1.1,love:1.7};
// Parry tuning. Only punches at range can be parried. Kicks and shots beat a parry read.
const parry = {
 fits:{jab:.08,cross:0,hook:-.10,body:-.06,uppercut:-.10,overhand:-.10,liver:-.08,superman:-.10,backfist:-.16},     // what can be parried, and how much easier or harder it is
 base:.78, open:.05, habit:1.5,                             // success chance; extra land chance against a failed read; pull toward another punch after two in a row
 counter:{land:.14,out:1.2,turns:1},             // bonus on the next strike at range, and how many exchanges it lasts
 tax:4,                                          // stamina the puncher loses when parried
 win:['{a} parries the {m} and {d} is off balance!','{a} swats the {m} aside. There is the opening!'],
 lose:['{a} reaches for the parry too early.','{a} guesses wrong on the parry.'],
};
// TAKEDOWNS ARE A FIGHT. A shot that gets in only reaches the legs or the hips. Then both men answer at once:
// the shooter picks a finish, the defender picks a way out, and Takedowns against Takedown defense decides the rest.
//   edge = what each answer does to the finish chance     base = even ratings, even answers     scale = rating points per +100%
// GROUND PHYSICS. On the mat two things are always true and carry over from one exchange to the next:
//   hold: how settled the man on top is, 0 to 100. High makes everything he does easier and everything below him harder
//   lean: where his weight is, -1 sitting back to 1 far forward. The man underneath uses it: forward can be rolled, back can be stood up on
// Every move shifts both, so a near miss still gains something. Ratings push as weight against frames: Ground offense, Ground defense
// and Jiu-jitsu, all worth less when tired. One timing decides if a move works, how clean it is and what is left after it.
//   grip: what one rating point is worth   hold, punch, pull: how strongly hold (for moves, for strikes) and lean count   read: what catching him in the act is worth   flow: a clean move sets up the next one
const ground = {grip:.036, hold:1, punch:.55, pull:1.45, read:1.35, flow:.5, slip:.034, drift:.09, keep:.35, tax:1.4,
 // where each move puts the top man's weight
 lean:{gnp:.45,gelbow:.75,rain:.6,pass:.35,mount:.2,takeback:-.1,standup:-1,control:0,kimura:.4,rnc:0,armbarT:-.8,armtriangle:.5,darce:.4,northsouth:.5,twister:-.3,heelhook:-.9,toehold:-.7,kneebar:-.8,ankle:-.8},
 // which way the man underneath needs that weight to be
 want:{sweep:1,bridge:1,triangle:.8,armbarG:.7,omoplata:.6,gogoplata:.5,kimura:.4,guillotine:.7,upelbow:.4,getup:-1,reguard:-.4,turnin:-.3},
 // what the man underneath opens up by trying something
 gives:{cover:{pass:.5,mount:.5,takeback:.6,kimura:.5,armbarT:.5},fightarm:{gelbow:.5,gnp:.25,pass:.3,mount:.3},getup:{takeback:.9,rnc:.5,gnp:.3,darce:.6},sweep:{pass:.7,gelbow:.3},bridge:{armbarT:.7,takeback:.6},
  triangle:{pass:.7,gnp:.3,heelhook:.5,toehold:.5},armbarG:{pass:.7,gnp:.3},gogoplata:{pass:.7},kimura:{pass:.6,takeback:.4},reguard:{mount:.6,takeback:.5,kimura:.3},turnin:{rnc:.7,twister:.6},upelbow:{kimura:.7,pass:.3}},
 way:{gnp:[.5,6],gelbow:[.35,6],rain:[.5,6.5],upelbow:[.3,5.5]},
 // a hold is a tug of war. What the attacker does decides how much each escape is worth
 meet:{squeeze:{peel:.9,explode:1.2},adjust:{peel:.55,explode:.1}},
 say:{top:['That was close.','{a} is still moving forward.'],bottom:['It made some room.','{a} is not flat any more.'],flat:['{d} settles even heavier.','{a} pays for it.'],flow:['Smooth.','Without stopping.']}};
// SHOT PHYSICS, the same idea as STRIKE PHYSICS. First a race: he has to cover way[0] metres at way[1] metres a second before the
// other man's hips are gone. How early he gets there is how deep he is. Then a shove: Shot power against the hips. Tired men push less
// and sit lower, and legs that have been kicked hold less. One result decides the finish, the slam, the reversal and the knee.
//   deep: what being all the way in is worth   grip: how much one rating point of push or hips moves it   legs: hips lost with dead legs
const drive = {slip:.027,deep:.24,grip:.068,legs:.17,mix:.75,
 way:{takedown:[1.1,6],single:[.9,6],blast:[1.35,7],anklepick:[.7,5.4],trip:[.45,4],suplex:[.45,3.6],slam:[.45,3.8],hiptoss:[.45,4]},
 say:{deep:['Deep on the hips!','He is all the way in!','That was lightning.'],shallow:['Only one leg, though.','He is hanging on by an ankle.','{d} saw it coming.'],loose:['The grip is loose, though.','{d} has a hand inside already.']}};
const shots = {
 entry:.04, base:.35, shy:3, asks:4, secs:[2,4],
 edge:{drive:{sprawl:-.15,whizzer:.15,knee:.06,neck:-.10,roll:.02},corner:{sprawl:.15,whizzer:-.15,knee:-.02,neck:.10,roll:.02},lift:{sprawl:.03,whizzer:-.04,knee:-.18,neck:.08,roll:.12}},
 attack:{
  drive: {name:'Drive through',hint:'Beats a whizzer',cost:3,add:0,cue:'They’re driving through your hips',w:1.2},
  corner:{name:'Turn the corner',hint:'Beats a sprawl',cost:3,add:0,cue:'They’re turning the corner',w:1},
  lift:  {name:'Lift and slam',hint:'Hurts. Watch for the knee',cost:6,add:-.06,cue:'They’re trying to lift you',w:.6,slam:7}},
 defend:{
  sprawl: {name:'Sprawl',hint:'Stops a drive',cost:4,add:0,cue:'Their hips are dropping back',w:1.2,skill:{tdd:1}},
  whizzer:{name:'Whizzer',hint:'Stops a corner turn',cost:3,add:0,cue:'They’re hooking your arm',w:1,skill:{tdd:.65,gdf:.35}},
  knee:   {name:'Knee up the middle',hint:'Stops a lift. Risky',cost:5,add:.05,cue:'Their hands are on your head',w:.45,skill:{tdd:.4,pow:.35,spd:.25}},
  neck:   {name:'Grab the neck',hint:'Catch the head on a drive',cost:4,add:.05,cue:'They’re reaching for your neck',w:.5,skill:{tdd:.4,sub:.6}},
  roll:   {name:'Roll with it',hint:'Go down, scramble on top',cost:1,add:.12,cue:'They’re giving up the hips',w:.35,skill:{tdd:.45,gdf:.55}}},
 in:{range:['{a} is in on the legs!','{a} gets to the hips! {d} has to fight this.','{a} has hold of the leg. {d} is hopping!'],clinch:['{a} locks the hands around the waist!','{a} has the hips and is looking to throw!']},
 stop:{sprawl:['{d} sprawls hard and stuffs it! Nothing there for {a}.','{d} drops the hips on the back of {a}\'s neck. Stuffed!'],whizzer:['{d} hooks the arm and fights back up to the clinch!','Strong whizzer from {d}. Both men are still standing!'],
  knee:['{d} meets the shot with a knee!'],neck:['{d} catches the neck on the way in! {a} is in trouble!'],roll:['{d} stays loose and the shot slides right off.']},
 spin:['{d} sprawls and SPINS to the back! What a reversal!'],
 scramble:['{d} rolls through it and comes out ON TOP!'],
 bell:'The horn sounds with {a} still holding on to the legs.'};
// AUTOMATIC CHECKS. iq: chance to make the smart choice for the ratings instead of the habitual one,
// from hidden fight IQ. at = the IQ that passes half the time. pull: how strongly habits steer moves (points per doubling).
const checks = {iq:{at:60,base:.5,per:90,stun:.25,tired:.15},pull:30,perRound:2,small:2,smallFrom:225,grip:1.6,
  read:900,       // IQ gap: points per +100% to land
  force:290,      // aggression: points per +100% damage
  leak:260};
// FLOW. No preset combos: after every strike on the feet the fighter decides whether to keep going, and with what.
// Fight IQ makes both decisions. A clear head follows with what the last strike set up and what is open, and stops when
// the chance is gone. Without it he throws his favourites, repeats himself and swings into a closed guard.
const flow = {
 max:5,                                    // most strikes in one run
 go:.38, hit:.20, miss:-.14, hurt:.22, tired:-.22, deep:-.08,   // chance to throw another, and what moves it
 shut:-.24, open:.36,                      // only a clear head notices: opponent covering up or waiting, and a clean opening
 agg:260, tempo:{safe:-.10,normal:0,push:.08},
 fit:.15,                                  // land chance per point of set-up above 1
 out:1.12,                                 // a strike that follows one that landed hits harder
 read:.05, again:.16,                      // the opponent reads long runs, and the same strike twice, if his head is clear
 expose:.15,                               // whiff a follow-up and he counters more easily
 dmg:.88,ko:.6,                           // all strikes at range. Keeps finishes level now that they come in runs. ko: for linked ones
 // set-up: how well the second strike comes off the first. 1 is neutral
 after:{
  jab:      {cross:2.2,overhand:1.6,jab:1,uppercut:.9,legkick:1.5,headkick:1.1,teep:.9,questionkick:1.2,spinkick:.8,wheelkick:.6,flyknee:.9},
  cross:    {uppercut:1.7,jab:1.3,legkick:1.7,headkick:1.5,cross:.4,overhand:.5,teep:.8,questionkick:1.1,flyknee:.9},
  uppercut: {cross:1.9,overhand:1.7,jab:1,legkick:1.1,headkick:1,flyknee:1.3,uppercut:.5},
  overhand: {uppercut:1.4,jab:1,legkick:1.3,cross:.5,overhand:.3},
  legkick:  {cross:1.5,jab:1.2,overhand:1.3,headkick:1.2,questionkick:1.6,spinkick:1.3,wheelkick:1,flyknee:1,legkick:.6},
  teep:     {cross:1.4,jab:1.2,legkick:1.1,headkick:1.2,flyknee:1.4,spinkick:1.3,questionkick:1.2,teep:.5},
  headkick: {cross:.9,jab:.8,spinkick:1.3,wheelkick:1.1,legkick:.8},questionkick:{cross:.9,jab:.8,spinkick:1.2,legkick:.8},spinkick:{cross:.8,legkick:.8},wheelkick:{},flyknee:{uppercut:1.2,cross:.9},
 },none:.4,
 lead:{jab:1.7,teep:1.2,legkick:1.15},     // what a clear head opens with, because it sets up the rest
 hit1:['{a} follows with the {m}!','The {m} comes right behind it!','{a} flows into the {m}. It lands!','And the {m} is there too!'],
 hit2:['{a} keeps going, and the {m} lands as well!','Another one! The {m} gets through!','{a} is stringing them together. {m} finds the mark!'],
 body:['{a} drops the {m} to the body behind it!','Now the {m} goes downstairs!'],
 short:['{a} reaches for one more and the {m} misses.','{d} reads the {m} that follows.','The {m} behind it comes up short.','{d} is gone before the {m} arrives.'],
};
// PUNCH VERSIONS. The plain uppercut and overhand are all-rounders. Each version is best at one job and worse at the rest,
// so two slots means picking a style. base: whose animation, habits, set-ups and parry numbers it shares.
//   quick  = better set-ups before and after it    pierce = share of the guard and of his defence edge it ignores
//   lean   = goes to the body more, bodyOut = harder there, drain = takes more gas out of him
//   punish = {land,out} right after a parry or a miss    shot = easier takedown after it lands, for the next two exchanges
const versions = {
 upquick:    {base:'uppercut',name:'Lead uppercut',    note:'Fast and cheap. Links combos',        acc:.47,dmg:8.4, cost:4,ko:.05,quick:1.3,
  hit:['{a} pops the lead uppercut, quick as you like!','Short lead uppercut from {a}. {d} never saw it start.'],miss:['The lead uppercut brushes the glove.','{d} pulls back from the lead uppercut.']},
 uppower:    {base:'uppercut',name:'Power uppercut',   note:'Biggest knockout punch. Hard to land',acc:.31,dmg:18,cost:9,ko:.25,quick:.75,
  hit:['{a} sits down and RIPS the uppercut from the floor!','Power uppercut! {d} almost left the mat!'],miss:['{a} loads up the big uppercut and hits air.','{d} sees the big uppercut coming a mile off.']},
 upshovel:   {base:'uppercut',name:'Shovel uppercut',  note:'Goes to the body and drains gas',     acc:.38,dmg:11,cost:6,ko:.05,lean:2.6,bodyOut:1.05,drain:1.7,habit:'body',
  hit:['{a} turns the shovel uppercut over on the chin!','Shovel uppercut between the elbows from {a}!'],miss:['{d} catches the shovel uppercut on the elbow.','The shovel uppercut digs into forearm.'],
  body:['{a} shovels the uppercut into the liver! {d} lets out all his air!','Shovel uppercut under the ribs. {d} looks tired all of a sudden.']},
 overloop:   {base:'overhand',name:'Looping overhand', note:'Goes around a tight guard',           acc:.36,dmg:14,cost:7,ko:.13,pierce:.65,
  hit:['{a} loops the overhand around the glove!','The overhand comes from behind {d}\'s ear!'],miss:['{a} swings wide and spins himself around.','The looping overhand sails over the top.']},
 overcounter:{base:'overhand',name:'Counter overhand', note:'Punishes a miss or a parry',          acc:.31,dmg:13,cost:7,ko:.09,punish:{land:.11,out:1.2},
  hit:['{a} throws the overhand over the top of the punch!','{a} waits, slips and drops the counter overhand!'],miss:['{a} looks for the counter overhand and it is not there.','{d} is back in stance before the counter overhand arrives.']},
 overdrop:   {base:'overhand',name:'Dropping overhand',note:'Sets up your takedown',               acc:.40,dmg:13,cost:6,ko:.09,shot:.22,
  hit:['{a} dips like it is a takedown and the overhand lands!','{a} changes levels and drops the overhand on top!'],miss:['{a} dips and throws, and {d} backs away.','The dropping overhand falls short.']},
};
for(const k in versions){
  const v=versions[k],b=v.base,F=flow.after;
  moves[k]={...moves[b],...v};target.hit[k]=v.body||target.hit[b];parry.fits[k]=parry.fits[b];
  const q=v.quick||1;F[k]=Object.fromEntries(Object.entries(F[b]).map(([n,x])=>[n,x*(q>1?1.15:q)*(v.lean&&moves[n].area==='head'?1.15:1)]));
}
for(const last in flow.after)for(const k in versions){const v=versions[k],x=flow.after[last][v.base];if(x)flow.after[last][k]=x*(last===k||versions[last]?.base===v.base?.8:1)*(v.quick||1)}
// Decisions build a running score per fighter. step: how fast it moves, keep: how much carries over to the next one,
// auto: how much a call made on instinct counts, change: switching the plan mid-round
const decide = {step:.6,keep:.7,sting:.5,great:.31,auto:.35,change:.5};
const calls = {switches:2, gap:2, counter:.10};   // plan switches per round, exchanges between prompts, bonus for beating their call

const rules = {roundSecs:300, exchange:[4,8], matExchange:[8,12], shotExchange:[2,4], lockExchange:[7,11], stallLimit:3, foulRate:.004, foulPointAt:2, foulDQAt:4};
const judges = ['Harlow','Pike','Santoro'];
roster.forEach((f,i)=>roster[i]=signed(f));
for(const k in moves)if(moves[k].kind===S)moves[k].limb=kickSet.has(k)?'kick':'punch';
globalThis.MMA = {closing,ground,drive,strike,mix,shots,features,specs,weights,scale,parts,chance,logit,edgeFor,styleEdge,trim,winChance,styleOdds,styleWin,expected,matchup,HIDDEN,hidden,hiddenBy,TENDS,tend,twists,habits,checks,roster,styles,STATS,STAT_NAMES,ratings,clinchDef,clinchOff,subNeed,knows,kits,retired,types,typeOf,signatures,target,overall,moves,areas,tempos,pull,edge,counter,judging,openers,moments,calls,decide,parry,signature,flow,versions,rules,judges};
}

