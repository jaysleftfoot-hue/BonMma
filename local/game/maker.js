// MAKER: builds a complete random fighter from a seed. No DOM, no Math.random: the same seed and overall always give
// the same man, so a save only stores {seed, ovr}. The look is a set of pieces for ringside/looks.js, no new art needed.
{
const M=globalThis.MMA;
const dice=seed=>{let s=(seed|0)||1;return ()=>{let t=s=(s+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
// Skin ramps, shadow to highlight. Astra's, light to deep
const skins=['813849 ba6153 e38b71 f6b996 ffe5c1','803d3c bd6b4b df9462 f0bf95 ffdeb1','773337 b76049 e99670 f5bb92 ffe1bb','713339 aa543d d88456 e9af83 ffd5ac','642938 a14e39 cf8154 e9ac72 ffdaaa','592635 914236 bc704b e4a16c ffd094',
 '542537 904337 c46b45 e49660 ffca89','572232 903a30 bd6039 dd8e57 ffc383','481d2e 743432 994f35 b97046 f3ad69','341629 5b2828 88412b b26137 ea9854','301527 52262c 773d2d 955237 d88a54'];
const hairs={dark:['1c1a2c 48445d','241721 553033','2a1924 724038','36202c 794038'],brown:['43212b 874535','45272b 85503f','5a2d22 a3623a'],light:['98471d f1ae43','9a4a23 ffc04a','8a5a2c ffe08a'],red:['962c20 ff6928','7a2a1c d9603a'],wild:['812568 ff76cb','1f5a8c 6fd6ff','2c6b3a 8df08a','5a2a8c b98aff','6b6f80 e8ecf5']};
const shorts=['531430 bf1936 ffd995','202e46 436489 eefaff','174b56 128e91 99fff0','174130 25834f ffcb38','431a42 852767 ff9f43','361d4a 632182 6de4ff','613411 d37a17 fff183','0d353a 156256 85f2b1','451725 9e2032 ffe6ab','1e2d4a 3c63a0 ff6657','815218 ecb527 147452','142760 2251c7 fff8cd','37216b 733eb1 f2ff6b',
 '2b2b38 5c6078 ffd23f','5a1f2e d9486e ffe3ef','1d4a2a 5fae3c f6ffb0','6b2a10 e0561f 2fd8d0','10323f 1f7fa8 ffb347','4a4030 b59a63 3a1d4a','22222c 3b3f52 7cff5f'];
const cuts=['bun','crop','fringe','locs','hawk','fade','bleach','bald','curls','buzz','mullet','fro','rows','spikes'],beards=['','','','chin','full','long','trim','stache','bars'],details=['','ink','band','wrap','ink','band'];
// Home towns, with names that fit and a spread of skin tones (indexes above). Names are made up from parts.
const homes=[
 {c:['Knoxville, USA','Akron, USA','Boise, USA','Tulsa, USA','Fresno, USA','Mobile, USA'],f:'Wade Curtis Dale Trent Marcus Deshawn Cody Isaiah Reggie Boone Terrell Clint',l:'Hollis Pruitt Vandergrift Tolliver Buckner Haskell Mayfair Stroud Grissom Ledbetter Whitlock Crowder',s:[0,1,2,6,8,9,10]},
 {c:['Leeds, England','Cardiff, Wales','Dundee, Scotland','Galway, Ireland'],f:'Callum Rhys Declan Alfie Ewan Jamal Fergus Kieran Tobias Owen',l:'Braithwaite Ashdown Penhallow McCrindle Oduya Garrity Thackeray Llewelyn Sproat Kinsella',s:[0,1,2,3,8,10]},
 {c:['Fortaleza, Brazil','Curitiba, Brazil','Salvador, Brazil'],f:'Caio Tiago Renato Edson Bruno Mateus Ivo Jonas Heitor',l:'Brandao Quintela Sarmento Vilhena Tavora Beltrao Guedes Mourato Pacheca',s:[4,5,6,7,8,9]},
 {c:['Oaxaca, Mexico','Monterrey, Mexico','Medellin, Colombia','Rosario, Argentina'],f:'Mateo Ramiro Joaquin Emilio Hector Santi Nestor Ulises',l:'Villaseca Arrieta Montoro Quiroz Zubieta Carranco Olmedo Barragan',s:[3,4,5,6,7]},
 {c:['Kumasi, Ghana','Lagos, Nigeria','Dakar, Senegal','Douala, Cameroon'],f:'Kofi Emeka Moussa Tunde Kwame Ousmane Chidi Bako',l:'Asantewa Okonjo Diabate Mbarga Adeyoye Sarrpong Ekwueme Ndongo',s:[9,10,10]},
 {c:['Tbilisi, Georgia','Yerevan, Armenia','Almaty, Kazakhstan','Baku, Azerbaijan'],f:'Levan Tigran Daniyar Rustam Giorgi Aram Timur Zaur',l:'Beridzade Sarkandar Nurpeis Kvernadze Akhmetzhan Mamedzade Petrosani Tsiklaur',s:[2,3,4,5]},
 {c:['Gdansk, Poland','Brno, Czechia','Vilnius, Lithuania','Novi Sad, Serbia'],f:'Pawel Tomas Jonas Milan Oskar Darius Radek Goran',l:'Wrzosek Havranek Kazlausk Stanojev Bielecky Dvorsky Petraitys Jankulov',s:[0,1,2,3]},
 {c:['Sendai, Japan','Busan, South Korea','Chiang Mai, Thailand','Cebu, Philippines'],f:'Haruto Jiho Somchai Rafael Daichi Minseok Anan Joaquin',l:'Morikage Baekson Rattanak Dimaguiba Tachikawa Seomun Phromsak Catacutan',s:[2,3,4,5]},
 {c:['Auckland, New Zealand','Apia, Samoa','Darwin, Australia','Suva, Fiji'],f:'Tane Sione Lachlan Manu Jarrah Tevita Beau Koa',l:'Parewhiti Faleolo Dunstable Matagi Wainono Tuisava Corrigan Leavasa',s:[1,4,6,7,8]},
 {c:['Rotterdam, Netherlands','Lyon, France','Bergen, Norway','Hamburg, Germany'],f:'Sven Bastien Anders Lukas Yanis Pieter Idris Mikkel',l:'Vanderhaag Delacourte Torvaldsen Brinkhoff Benhaddou Roosenveld Marchetier Lindqvard',s:[0,1,2,5,9]},
];
const nicks='The Landlord|Parking Ticket|Soft Launch|The Accountant|Wet Cement|No Refunds|Tuesday|The Substitute|Loose Change|Snooze Button|Two Weeks Notice|The Intern|Cold Soup|Speed Bump|Airplane Mode|The Understudy|Extra Cheese|Bad Wi-Fi|The Plumber|Hard Reset|Leg Day|Curfew|Group Chat|The Notary|Side Quest|Dial Tone|Bear Trap|Paper Cut|The Lifeguard|Night Shift|Pop Quiz|Red Light|The Locksmith|Low Battery|Fine Print|Rush Hour|The Referee|Wrong Number|Heat Check|Dead Weight|The Tourist|Smoke Break|Jury Duty|Last Slice|Hot Mic|The Babysitter|Overdraft|Flat Tire|Thin Ice|The Mechanic|Free Trial|Unread|Quick Nap|The Neighbor|Final Notice|Half Price|Static|Sleepwalker|The Usher|Detour'.split('|');
const bios='Took up fighting after losing an argument with a vending machine. He won the rematch.|Trains in a storage unit. The unit next door has filed four complaints.|Has a day job at a bank and a night job hitting people who also have day jobs.|His entrance music is eleven minutes long. He has never let it finish early.|Learned to fight from a book. The last chapter was missing.|Undefeated in the gym parking lot. It is a different sport.|Weighs in wearing his lucky socks. Has missed weight by exactly one pair of socks.|His mother works his corner. Her advice is always to eat something.|Once fought twice in one night because nobody told him the first one was over.|Coaches youth soccer. The kids are terrified and also 9 and 0.|Quit accounting to fight. Still does his opponents\' taxes if they ask nicely.|Says he sees the punches in slow motion. His coach would like him to move in fast motion.|Got the call for his debut while moving a couch. He put the couch down first.|Has a tattoo of his own record. It needs updating.|Drinks pickle juice between rounds. Nobody has asked him to stop, but they want to.|Broke his hand on a door before his last camp. The door is ranked.|Watches film of every opponent. Falls asleep during most of them.|His cousin is his manager, driver, cut man and landlord.|Has never lost to a man with a mustache. He checks.|Shadowboxes in elevators. Takes the stairs now by request.|Believes the cage is smaller on the left side. Has data.|Was a lifeguard for six years at a pool with no water.|Fights to fund a food truck. The food truck fights back.|Bows to all four sides of an eight-sided cage.|Runs ten miles a day, mostly to get away from his roommate.|Calls every shot out loud. Lands about half.|Names his gloves. Will not tell you the names.|Got into the sport for the free towels.|Has a rematch clause with his own brother.|Plays chess between fights. Loses at that too, but quietly.'.split('|');
const sigA='Midnight|Friendly|Second|Broken|Silent|Express|Sunday|Rusty|Double|Emergency|Borrowed|Polite|Neon|Cheap|Royal|Falling'.split('|'),sigB='Delivery|Handshake|Notice|Elevator|Receipt|Alarm|Discount|Goodbye|Hammer|Invoice|Shortcut|Thunder|Curtain|Appointment|Refund|Piano'.split('|');
const tags={Boxer:['Boxer','Out-boxer','Volume puncher','Counter puncher'],Kickboxer:['Kickboxer','Kick specialist','Range striker'],Brawler:['Brawler','Slugger','Head hunter'],Wrestler:['Wrestler','Chain wrestler','Grinder'],'Power wrestler':['Power wrestler','Slammer','Clinch fighter'],Submission:['Submission ace','Guard player','Back taker'],'All-rounder':['All-rounder','Complete fighter','Opportunist']};
const specOf={Boxer:'Boxing',Kickboxer:'Boxing',Brawler:'Boxing',Wrestler:'Wrestling','Power wrestler':'Wrestling',Submission:'Jiu-jitsu','All-rounder':'Jiu-jitsu'};
// What a style likes to learn: [punches, kicks, takedowns, submissions] as how many to carry
const likes={Boxer:[2,0,0,0],Kickboxer:[1,2,0,0],Brawler:[2,1,0,0],Wrestler:[1,0,2,0],'Power wrestler':[1,0,2,0],Submission:[0,0,1,3],'All-rounder':[1,1,1,1]};
const memo=new Map();
function make({seed,ovr=75,style}){
  const key=[seed,ovr,style].join();if(memo.has(key))return memo.get(key);
  const r=dice(seed),of=a=>a[Math.floor(r()*a.length)],bell=()=>(r()+r()+r()-1.5)/1.5,some=(a,n)=>{const p=[...a],o=[];while(p.length&&o.length<n)o.push(p.splice(Math.floor(r()*p.length),1)[0]);return o};
  // Who he is. These rolls come first and never depend on overall or style, so a face keeps its name.
  const home=of(homes),name=of(home.f.split(' '))+' '+of(home.l.split(' ')),nick=of(nicks),city=of(home.c),bio=of(bios),skin=home.s[Math.floor(r()*home.s.length)];
  const tone=r()<.1?'wild':r()<.6||skin>7?'dark':r()<.6?'brown':r()<.75?'light':'red',cut=of(cuts),frame=of(cuts),heavy=r()<.35;
  const colors=(skins[skin]+' '+of(hairs[tone])+' '+of(shorts)).split(' '),look=Object.fromEntries(['d','s','m','t','h','a','b','r','g','l'].map((k,i)=>[k,'#'+colors[i]]));
  Object.assign(look,{cut,frame,beard:of(beards),detail:of(details)});
  const sigName=of(sigA)+' '+of(sigB),anyStyle=of(Object.keys(specOf)),wins=r(),losses=r();style=style||anyStyle;
  // What he can do
  const twist={};for(const k of some(M.STATS,4))twist[k]=Math.round(bell()*8);
  const stats=M.ratings(style,ovr,twist),tend={};for(const k of some(M.TENDS,3))tend[k]=Math.max(3,Math.min(97,M.tend({style},k)+Math.round(bell()*30)));
  const mid=k=>M.hidden({style},k),lim=v=>Math.max(15,Math.min(96,Math.round(v)));
  const hidden={iq:lim(mid('iq')+(ovr-80)*.5+bell()*22),agg:lim(mid('agg')+bell()*28),fat:lim(mid('fat')-(ovr-80)*.3+bell()*18)};
  const n=likes[style],live=k=>!M.retired.includes(k)&&M.moves[k].tech&&!M.moves[k].own,all=Object.keys(M.moves).filter(live),subs=all.filter(k=>M.moves[k].kind==='sub'&&stats.sub>=(M.subNeed[k]||0));
  const kit=[...some(M.types.punch.learned,n[0]),...some(M.types.kick.learned,n[1]),...some(all.filter(k=>M.moves[k].td),n[2]),...some(subs,n[3])];
  const f={id:'g-'+(seed>>>0).toString(36),made:true,name,nick,style,spec:specOf[style],tag:of(tags[style]),home:city,bio,look,...stats,ai:{...M.styles[style].ai},tend,hidden,kit,
    skin:look.t,hair:look.a,rig:{skin:heavy?'brusk':'vance'},record:[Math.round(5+wins*9+Math.max(0,ovr-70)*.35),Math.round(losses*5+Math.max(0,85-ovr)*.12)]};
  // Better fighters have a signature of their own
  if(ovr>=78){const base=of(kit.filter(k=>M.typeOf(k)).concat(style==='Boxer'?['jab','cross']:style==='Submission'?['rnc']:['cross']));f.sigs=[base];f.sigName=sigName}
  if(memo.size>400)memo.clear();memo.set(key,f);return f;
}
M.maker={make,homes,nicks,bios,cuts,specOf,seed:()=>(Math.random()*2**31)|0};
}
