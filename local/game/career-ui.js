// CAREER SCREENS. Reads and writes the save through MMA.career, starts fights through TOTT.begin.
{
const M=globalThis.MMA,C=M.career,T=globalThis.TOTT,{$,esc,cash,save,store}=T,last=f=>f.name.split(' ').pop();
let quit=false;          // retirement asked once
let build=null;          // the signature being put together: {type,move,name}
const roll=()=>{const face=M.maker.seed(),f=M.maker.make({seed:face});return {base:null,face,style:f.style,name:f.name,nick:f.nick,coach:0}};
let draft=roll(),erase=false,news=null,tab='fight';
const record=r=>r[0]+'-'+r[1]+(r[2]?'-'+r[2]:'');
// The career fighter wears the look he was made with
const dress=()=>M.looks?.wear('me',C.skinOf(save.career||draft).id);
function label(){
  const c=save.career;
  $('gocareer').hidden=!M.features.career;
  $('gocareer').innerHTML=c?`Career<small>${esc(c.me.name)}, ${C.rankName(C.rank(c))}, ${record(c.rec)}, ${cash(c.money)}${c.bout?'. Fight in progress':''}</small>`:'Start a career<small>Gyms, sponsors, money and a belt with Dom attached to it</small>';
}
function pair(){
  const c=save.career;
  if(!c){const t=C.skinOf(draft);return [{...t,look:null,id:'me',rig:{skin:t.rig?.skin||t.id}},C.template('dom')]}
  return [C.me(c),C.fighter(c.bout?.opp||c.pick||C.offers(c)[0].id,c)];
}
function scene(tick=0){M.draw($('ccv'),pair(),{pos:'range',top:null},[],tick)}
const btn=(id,a,v,html,{on,off,cls=''}={})=>`<button id="${id}" data-c="${a}" data-v="${v??''}" class="${cls}" ${on==null?'':`aria-pressed="${!!on}"`} ${off?'disabled':''}>${html}</button>`;

function draw(){
  dress();
  const c=save.career;
  if(c&&!c.bout&&!C.offers(c).some(o=>o.id===c.pick))c.pick=C.offers(c)[0].id;
  if(c?.revoked)tab='fight';
  $('cbody').innerHTML=c?({fight:fightTab,gym:gymTab,money:moneyTab,me:meTab}[tab])(c):create();
  $('ctabs').hidden=!c;
  if(c)$('ctabs').innerHTML=[['fight','Fight'],['gym','Gym'+(c.camp&&!c.bout?` (${c.camp})`:'')],['money','Money'],['me','Fighter']].map(([k,n])=>btn('ct-'+k,'tab',k,n,{on:tab===k})).join('');
  scene();
}
const face=id=>M.looks?`<img alt="" src="${M.looks.portrait(id)}">`:'';
const faceOf=(c,id)=>face(id==='me'?C.skinOf(c).id:C.fighter(id,c).id);   // fighter() introduces a made man to the art first
const legacy=h=>h.titles?(h.titles>1?h.titles+'-time champion':'Former champion')+(h.defenses?`, ${h.defenses} defense${h.defenses>1?'s':''}`:''):h.rec[0]>=14?'Contender':h.rec[0]>=8?'Veteran':'Journeyman';
const plain=k=>C.drills[k].name.toLowerCase();
function coachCard(h){
  const p=C.perks(h);
  return `<div class="card on roll">${face(C.skinOf(h).id)}<div><h4>Coach ${esc(M.billed(h))}<b>Level ${p.level}</b></h4><p class="tags">${legacy(h)}, ${record(h.rec)}, generation ${h.gen}</p></div></div>
   <p class="dim">Starts you ${p.start} overall higher${p.cash?` with ${cash(p.cash)} from his savings`:''}. Drills ${p.drills.map(plain).join(', ')} better.${p.moves.length?` Teaches ${p.moves.map(k=>M.moves[k].name.toLowerCase()).join(', ')} in one session.`:''} Calls advice in fights, right about ${Math.round(p.right*100)}% of the time.</p>`;
}
// THE LEGACY CARD. Grade, feats, and a few lines to send to friends
const legacyCard=g=>`${front(g)}<div class="card on legacy"><h4>${esc(g.name)}<b>Grade ${esc(g.grade)}</b></h4><p>${esc(g.record)}. ${esc(g.title)}. ${g.beat} boss${g.beat===1?'':'es'} beaten.</p><p class="tags">${esc(g.end)}.</p>${g.feats.length?`<p>${g.feats.map(f=>'★ '+esc(f)).join('<br>')}</p>`:''}
   ${btn('ccopy','copy','','Copy to send friends',{cls:'go2'})}<p class="tags" id="copied" role="status"></p><textarea id="copytext" readonly rows="6" hidden aria-label="Career summary">${esc(g.text)}</textarea></div>`;
const endCard=()=>save.career?C.legacy(save.career):save.legacy;
// No clipboard, or it said no: show the text so it can be selected by hand
function copy(){
  const g=endCard();if(!g)return;
  const said=t=>{const el=$('copied');if(el)el.textContent=t};
  const byHand=()=>{const t=$('copytext');if(t){t.hidden=false;t.focus?.();t.select?.()}said('Could not copy. Press and hold the text below to copy it.')};
  try{const c=globalThis.navigator?.clipboard;if(!c?.writeText)return byHand();return c.writeText(g.text).then(()=>said('Copied. Now go brag.'),byHand)}catch{byHand()}
}
// Call your shot, and the tape
function preFight(c,o){
  if(!o)return '';
  const a=C.arc(c,o.id),f=C.fighter(o.id,c),mine=C.called(c,o.id);
  let h=a?`<div class="card arc"><h4>${a.label}<b>Bigger purse</b></h4><p>${esc(last(f))}: ${a.line}</p></div>`:'';
  if(C.canCall(c,o))h+=`<h3>Call your shot <small>(optional)</small></h3><div class="g2 shots">${Object.entries(C.SHOTS).map(([k,x])=>btn('cshot-'+k,'shot',k,`${x.name}<small>${x.note}</small>`,{on:mine===k})).join('')}</div>${mine?`<p class="dim">You: ${C.SHOTS[mine].said}</p>`:''}`;
  if(c.tape===o.id){const p=C.tapePreview(c);h+=`<div class="card on"><h4>Tape studied</h4><p>Expect him ${{feet:'on the feet',clinch:'in the clinch',ground:'on the mat'}[p.his]}. Start with ${M.areas[p.area].name.toLowerCase()}, ${M.tempos[p.tempo].name.toLowerCase()}. You read him better tonight.</p></div>`}
  else h+=btn('ctape','study','',`Study the tape<small>${c.camp?'1 camp session. One-fight edge and a plan.':'No sessions left'}</small>`,{off:!c.camp});
  return h;
}
// Things waiting for an answer. All can be ignored
function inbox(c){
  let h='';
  if(C.shortOpen(c)){const f=C.fighter(c.short.opp,c),p=C.shortPurse(c);h+=`<div class="boss short"><strong>SHORT NOTICE</strong>${face(c.short.opp)}<div><b>${esc(M.billed(f))} (${C.rankName(C.rank(c,c.short.opp))})</b><p>His opponent dropped out. Fight him now: no camp, your damage comes with you.</p><p class="tags">${cash(p.show)} to show, +${cash(p.win)} to win, and a bigger jump up the rankings.</p></div></div><div class="g2">${btn('cshort','short','take','Take it and fight',{cls:'warn'})}${btn('cnoshort','short','pass','Pass')}</div>`}
  const d=C.dilemma(c);
  if(d){h+=`<div class="card on dilemma"><h4>${d.title}</h4><div class="roll">${face(d.who)}<p>${C.FRIEND[d.who]}: ${d.text}</p></div>
     <div class="g2">${C.choices(c).map(o=>btn('cdil-'+o.id,'dilemma',o.id,`${o.label}<small>${o.gain}</small><small class="nums">Cost: ${o.cost}</small>`,{off:!o.ok})).join('')}</div>${btn('cdil-pass','dilemma','pass','Not today',{cls:'quiet'})}</div>`}
  if(c.injury){const x=C.INJURIES[c.injury.type],cost=C.healCost(c);h+=`<div class="card injury"><h4>${x.name}<b>${c.injury.left} fight${c.injury.left>1?'s':''}</b></h4><p>${x.note}</p>${btn('cheal','heal','',`Pay the doctor ${cash(cost)}`,{off:c.money<cost})}</div>`}
  return h;
}
function guests(c){
  const list=C.partners(c);if(!list.length)return '';
  return `<h3>Guest training partner</h3><p class="dim">A boss you beat joins one camp. Fee plus 1 session, and you learn his move.</p><div class="g2">${list.map(p=>btn('cgp-'+p.id,'hire',p.id,`${face(C.fighter(p.id,c).id)}${esc(last(C.fighter(p.id,c)))}<small>${M.moves[p.move].name}, ${cash(p.fee)}</small>${p.why?`<small>${p.why}</small>`:''}`,{off:!!c.bout||!!p.why})).join('')}</div>`;
}
// The end of the road: what he did, and who is next
function farewell(c){
  const lvl=C.coachLevel(c),h={...c,rec:c.rec,defenses:c.most||0};
  return `<div class="card on"><h4>${esc(M.billed(c.me))} retires<b>${C.age(c)}</b></h4><p>${legacy(h)}. ${record(c.rec)}. Best overall ${Math.max(c.best||0,M.overall(C.me(c)))}.</p><p class="tags">Career earnings ${cash(c.earned.purse+c.earned.sponsor)}. ${C.plusOpen(save)?` He will be a level ${lvl} coach.`:''}</p></div>
   ${legacyCard(C.legacy(c))}
   <p>${C.plusOpen(save)?'The gloves come off, but he is not done. Find him a fighter and he takes the corner.':'The gloves come off. His name goes on the wall, but Dom still has the belt. Beat him to unlock New Game Plus, and your retired fighters can coach.'}</p>
   ${btn('cretire','retire','yes',C.plusOpen(save)?'Become the coach':'Start the next career',{cls:'go'})}`;
}
function create(){
  const looks=C.playable(save).filter(l=>l.open),me=C.skinOf(draft);
  return `${save.legacy?`<details class="past"><summary>Last career: ${esc(save.legacy.name)}, grade ${esc(save.legacy.grade)}</summary>${legacyCard(save.legacy)}</details>`:''}<h2>Start a career</h2><p>You start at the bottom of ${C.SIZE===18?'an':'a'} ${C.SIZE}-man division with ${cash(500)}, a free gym and no sponsors. Every career gets a new set of opponents. Beat the named fighters among them to unlock them in Fight Now.</p>
   <div class="card on roll">${face(me.id)}<div><h4>${esc(M.billed({name:draft.name||me.name,nick:draft.nick||'The Prospect'}))}</h4><p class="tags">${draft.face!=null?me.home:''}</p></div></div>
   ${btn('croll','roll','all','Random fighter<small>New face, name and style</small>',{cls:'go2'})}
   <div class="g2">${btn('crface','roll','face','New face only')}${btn('crname','roll','name','New name only')}</div>
   ${C.plusOpen(save)&&save.hall.length?`<div class="g2">${btn('cplus','coach',Math.max(0,draft.coach),'New Game Plus<small>Coached, tougher division</small>',{on:draft.coach>=0})}${btn('cfresh','coach',-1,'Normal career<small>On your own</small>',{on:draft.coach<0})}</div>${draft.coach<0?'':`<h3>Your coach</h3>${coachCard(save.hall[draft.coach]||save.hall[0])}${save.hall.length>1?`<div class="g3">${save.hall.map((h,i)=>btn('co-'+i,'coach',i,`${face(C.skinOf(h).id)}${esc(last(h))}<small>Level ${h.lvl}</small>`,{on:draft.coach===i})).join('')}</div>`:''}`}`:C.plusOpen(save)?'<p class="dim">New Game Plus is unlocked. Finish a career and that fighter can coach the next one.</p>':'<p class="dim">Beat Dom for the belt to unlock New Game Plus, where your retired fighters coach the next one.</p>'}
   <h3>Fighting style</h3>
   ${M.specs.map(sp=>`<p class="dim">${sp}</p><div class="g3">${C.STYLES.filter(s=>s[1]===sp).map(([s])=>btn('cy-'+s.replace(/\W/g,''),'style',s,s==='Submission'?'Submission ace':s,{on:draft.style===s})).join('')}</div>`).join('')}
   <h3>Or wear a fighter you have unlocked</h3>
   <div class="looks">${looks.map(l=>btn('cb-'+l.id,'base',l.id,`${face(l.id)}${last(C.template(l.id))}`,{on:draft.face==null&&draft.base===l.id})).join('')}</div>
   <label>Name<input id="cname" maxlength="22" autocomplete="off" autocapitalize="words" placeholder="${esc(me.name)}" value="${esc(draft.name)}"></label>
   <label>Nickname<input id="cnick" maxlength="22" autocomplete="off" autocapitalize="words" placeholder="The Prospect" value="${esc(draft.nick)}"></label>
   ${btn('cstart','start','','Start career',{cls:'go'})}
   ${btn('cquick','quick','','Back to quick fight',{cls:'quiet'})}`;
}
const head=c=>`${tab==='fight'?moment(c):''}${news?`<div class="news" role="status">${news.map(n=>`<p>${esc(n)}</p>`).join('')}</div>`:''}
   <div class="top"><div><h2>${esc(M.billed(c.me))}</h2><p>${record(c.rec)}${c.streak>1?', '+c.streak+' wins in a row':''}${c.defenses?', '+c.defenses+' title defense'+(c.defenses>1?'s':''):''}</p><p class="dim">Age ${C.age(c)}, ${C.left(c)} fight${C.left(c)===1?'':'s'} left${c.coach?', coached by '+esc(last(c.coach)):''}</p><p class="money">${cash(c.money)}</p></div><b>${C.rankName(C.rank(c))}</b></div>`;
// What you know about the man you picked
function scout(f){
  const look=M.looks?.cast[f.id]||f,read=M.TENDS.map(k=>[k,M.tend(f,k)-50]).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1])).slice(0,2).map(([k,v])=>M.habits[k][v>0?0:1]).join('. ')+'.';
  const kit=(f.kit||[]).filter(k=>M.knows({sub:f.sub,kit:f.kit},k)).map(k=>M.moves[k].name).join(', ');
  return `<div class="card"><h4>${esc(M.billed(f))}<b>${M.overall(f)}</b></h4><p class="tags">${f.tag} from ${esc(look.home||'parts unknown')}</p><p>${esc(look.bio||'')}</p><p class="tags">${read}${kit?' Carries: '+kit+'.':''}${f.sigName?` Signature: ${esc(f.sigName)} (${M.moves[f.sigs[0]].name.toLowerCase()}).`:''}</p></div>`;
}
// The front page and the belt
const PAGES={S:'A LEGEND WALKS',A:'END OF AN ERA',B:'ONE LAST BOW',C:'GLOVES HUNG UP',D:'CALLS IT A DAY',F:'BANNED FOR LIFE'};
const surname=name=>name.split(' ').pop().toUpperCase();
const picture=(src,alt)=>src?`<img class="scene" alt="${esc(alt)}" src="${src}">`:'';
const front=g=>g.look&&M.looks?picture(M.looks.paper(C.skinOf(g.look).id,PAGES[g.grade]||PAGES.D,surname(g.name)+', '+g.record),'Front page: '+(PAGES[g.grade]||PAGES.D)):'';
function moment(c){
  if(!M.looks||c.bout)return '';
  const id=C.skinOf(c).id;
  if(c.moment==='belt')return picture(M.looks.belt(id,surname(c.me.name)),'And new champion, '+c.me.name);
  if(c.moment==='boss')return picture(M.looks.paper(id,'CRAB GETS CRACKED',surname(c.me.name)+' PASSES THE TEST'),'Front page: Crab gets cracked');
  return '';
}
// Josh King and his napkin
const bars=n=>`<div class="heat"><span>Commission</span>${Array.from({length:C.BETS},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>`;
function bookie(c,o){
  const b=c.bets,josh=`${face(C.BOOKIE)}`;
  if(c.bout)return c.bout.fix?`<div class="bet on"><strong>THE FIX IS IN</strong>${josh}<div><p>Lose this one and ${cash(c.bout.fix)} is yours. There is a button for it in the fight.</p></div></div>`:'';
  if(!b.offer&&!b.on)return b.taken?bars(b.taken):'';
  const pay=cash(C.betPay(c,o));
  if(b.on)return `<div class="bet on"><strong>THE FIX IS IN</strong>${josh}<div><b>Josh “Short King” King</b><p>“${pay} when you lose. Make it look good. Not in round one, please.”</p></div>${bars(b.taken)}</div>`;
  return `<div class="bet"><strong>JOSH KING IS CALLING</strong>${josh}<div><b>Josh “Short King” King</b><p>“I have a feeling about your next fight. A bad one. ${pay} says you have it too.”</p><p class="tags">${b.taken+1>=C.BETS?'This is the bet that ends your career.':`Taking it fills a bar at the commission. ${C.BETS} bars and your contract is revoked.`}</p></div>${bars(b.taken)}<div class="g2">${btn('cbet','bet','take','Take the bet',{cls:'warn'})}${btn('cnobet','bet','pass','Hang up')}</div></div>`;
}
function revoked(c){
  return head(c)+`<div class="bet on"><strong>CONTRACT REVOKED</strong>${face(C.BOOKIE)}<div><p>${esc(M.billed(c.me))} took ${C.BETS} bars’ worth of bets, and the commission can count. Banned for life at ${record(c.rec)}.</p><p>Josh King: “Who is this? New phone.”</p></div>${bars(C.BETS)}</div>
   ${legacyCard(C.legacy(c))}
   <p>The money, the gyms and the ranking are gone. Fighters you unlocked stay unlocked.</p>${btn('crestart','restart','','Start over from nothing',{cls:'go'})}`;
}
function fightTab(c){
  if(c.revoked)return revoked(c);
  const of=C.offers(c),foe=C.fighter(c.bout?.opp||c.pick,c),wear=Object.entries(c.wear).filter(x=>x[1]>=1),o=of.find(o=>o.id===c.pick);
  if(C.done(c))return head(c)+farewell(c);
  if(C.needsContract(c)&&!c.bout)return head(c)+`<h3>You hold the belt. Pick your contract.</h3>${C.contracts.map(k=>`<div class="card on"><h4>${k.name}<b>${cash(k.show+k.hype*c.hype)}</b></h4><p>${k.note}.</p><p class="tags">${k.fights} fights, plus ${cash(k.win)} for every win</p>${btn('ck-'+k.id,'contract',k.id,'Sign it',{cls:'go2'})}</div>`).join('')}`;
  const p=c.bout?.purse||C.purse(c,o),sp=c.sponsors.reduce((t,x)=>t+x.pay,0);
  const booked=c.bout?.tape?'<p class="dim">Tape studied: your plan shows before each round.</p>':'';
  return head(c)+`${c.bout?`<p>You are in a fight with ${esc(M.billed(foe))}. It picks up at round ${(c.bout.s?.round||0)+1}.</p>${booked}${bookie(c)}`:`
   ${inbox(c)}${of.some(o=>o.first)?`<div class="boss"><strong>BOSS FIGHT</strong>${face(C.FIRST)}<div><b>${esc(M.billed(C.fighter(C.FIRST,c)))}</b><p>“You skipped your homework. See me in the cage.”</p><p class="tags">Heavy hands, and hard to hit anywhere. He has no idea what to do on top of you.</p></div></div>`:''}${of.some(o=>o.last)?`<div class="boss"><strong>BOSS FIGHT</strong>${face(C.LAST)}<div><b>${esc(M.billed(C.fighter(C.LAST,c)))}</b><p>“You asked for the manager. That’s me.”</p><p class="tags">Beat him and Dom is next. Protect your body. Under 25% body health, Good Boys Resolution cannot be escaped.</p></div></div>`:''}${bookie(c,o)}<h3>Pick your next fight</h3>
   ${of.map(o=>{const f=C.fighter(o.id,c),h=c.h2h[o.id];return btn('cf-'+o.id,'pick',o.id,`<b>${o.rank===0?'C':'#'+o.rank}</b>${face(o.id)||'<span></span>'}<span>${esc(M.billed(f))}<small>${f.tag}${h?', you are '+record(h)+' against him':f.record?', '+f.record.join('-'):''}</small></span><em>${o.boss?'<i>Unlocks him</i><br>':''}${o.title?'Title fight<br>':o.rival?'Rival<br>':''}${C.arc(c,o.id)?C.arc(c,o.id).label+'<br>':''}${C.outlook(c,o.id)}</em>`,{on:c.pick===o.id,cls:'foe'})}).join('')}${preFight(c,o)}`}
   <details class="bout-info"><summary>Scouting &amp; purse</summary>${scout(foe)}
   <div class="card"><h4>${p.name}${c.contract?`<b>${c.contract.left} left</b>`:''}</h4><div class="purse"><span>To show up</span><b>${cash(p.show)}</b><span>To win</span><b>+${cash(p.win)}</b><span>To finish him</span><b>+${cash(p.finish)}</b><span>Sponsors</span><b class="money">+${cash(sp)}</b></div></div>
   </details>
   ${!c.bout&&c.camp?`<p>You still have ${c.camp} training session${c.camp>1?'s':''} in the Gym tab.</p>`:''}
   ${!c.bout&&c.sponsors.length<C.SPONSOR_SLOTS&&C.sponsorOffers(c).length?'<p>You have an open sponsor slot in the Money tab.</p>':''}
   <p class="dim">${wear.length?'Carrying damage: '+wear.map(([z,v])=>z+' '+Math.round(100-v)+'%').join(', ')+'.':'Fully healthy.'}</p>
   ${btn('cfight','fight','',c.bout?'Resume fight':(o?.boss&&!o.title?'Boss fight: ':'Fight ')+esc(last(foe))+(o?.title?' for the belt':''),{cls:'go'})}
   ${btn('cquick','quick','','Leave career for quick fight',{cls:'quiet'})}`;
}
function gymTab(c){
  const g=C.gym(c.gym),busy=!!c.bout;
  return head(c)+`<div class="card on"><h4>${g.name}<b>${g.dues?cash(g.dues)+' a camp':'Free'}</b></h4><p>${g.line}</p><p class="tags">${g.city}. ${g.spec}. Can take you to about ${g.level} overall.</p></div>
   <h3>Training camp: ${c.camp} session${c.camp===1?'':'s'} left</h3>
   <div class="g2">${g.drills.map(k=>{const d=C.drills[k],p=C.preview(c,k),n=c.did.filter(x=>x===k).length;return btn('cd-'+k,'train',k,`${d.name}${n?' x'+n:''}<small>${d.note}</small><small>${p.ok?p.text+(g.boost[k]?', specialty':'')+(C.coached(c,k)>1?', coach':''):p.why}</small>`,{off:busy||c.camp<1||!p.ok})}).join('')}</div>
   <h3>Techniques taught here</h3>
   <p class="dim">Two sessions each${c.coach?', one if your coach knew it':''}. Yours for life once learned. Fill your slots in the Fighter tab.</p>
   <div class="g2">${C.lessons(c).map(l=>btn('cl-'+l.id,'learn',l.id,`${M.moves[l.id].name}${l.coach?' (coach)':''}${['punch','kick'].includes(M.typeOf(l.id))?tell(l.id):''}<small>${l.state==='known'?'Learned':l.state==='locked'?l.why:l.done?`${l.done} of ${l.need} sessions done`:{strike:M.moves[l.id].area==='head'?'Strike to the head':M.moves[l.id].area==='legs'?'Kick to the legs':'Strike to the body',grapple:'Takedown',sub:'Submission'}[M.moves[l.id].kind]}</small>`,{off:busy||l.state!=='ready'||c.camp<1})).join('')}</div>
   ${guests(c)}
   <h3>Other gyms</h3>
   ${C.gyms.filter(x=>x.id!==c.gym).map(x=>{const own=c.joined.includes(x.id),cost=C.gymCost(c,x.id),can=c.money>=cost;return `<div class="card"><h4>${x.name}<b>${['Free','Local','Pro','Elite'][x.tier]}</b></h4><p>${x.line}</p><p class="tags">${x.city}. ${x.spec}. ${x.sessions} sessions a camp, up to about ${x.level} overall.</p><p class="tags">Teaches ${x.moves.map(k=>M.moves[k].name.toLowerCase()+(c.kit.includes(k)?' (known)':'')).join(', ')}.</p>
     ${btn('cg-'+x.id,'gym',x.id,`${own?'Move back':'Join'}${cost?' for '+cash(cost):''}<small>${x.join&&!own?cash(x.join)+' to join, then '+cash(x.dues)+' a camp':x.dues?cash(x.dues)+' a camp':'Always free'}</small>`,{off:busy||!can})}${can?'':`<p class="tags">You need ${cash(cost-c.money)} more.</p>`}</div>`}).join('')}`;
}
function moneyTab(c){
  const offers=C.sponsorOffers(c),full=c.sponsors.length>=C.SPONSOR_SLOTS,later=C.sponsors.filter(x=>x.hype>c.hype);
  const e=c.earned,all=e.purse+e.sponsor;
  return head(c)+`<div class="card"><h4>Hype<b>${Math.round(c.hype)}</b></h4><p>Wins, finishes, knockdowns and slams build hype. Hype raises sponsor money.</p></div>
   <h3>Your sponsors: ${c.sponsors.length} of ${C.SPONSOR_SLOTS}</h3>
   ${c.sponsors.map(y=>{const x=C.sponsor(y.id);return `<div class="card on"><h4>${x.name}<b>${cash(y.pay)} a fight</b></h4><p class="tags">+${cash(y.bonus)} bonus: ${x.goal.toLowerCase()}. ${y.left} fight${y.left>1?'s':''} left.${x.perkNote?' '+x.perkNote+'.':''}</p>${btn('cx-'+y.id,'drop',y.id,'Drop them',{cls:'quiet',off:!!c.bout})}</div>`}).join('')||'<p class="dim">Nobody on your shorts yet.</p>'}
   <h3>Offers from the cage banners</h3>
   ${offers.map(x=>{const p=C.sponsorPay(c,x);return `<div class="card"><h4>${x.name}<b>${cash(p.pay)} a fight</b></h4><p>“${x.line}”</p><p class="tags">+${cash(p.bonus)} bonus: ${x.goal.toLowerCase()}. ${C.SPONSOR_FIGHTS} fights.${x.perkNote?' '+x.perkNote+'.':''}</p>${btn('cs-'+x.id,'sponsor',x.id,full?'Both slots are full':'Sign',{off:full})}</div>`}).join('')||`<p class="dim">${c.bout?'Finish your fight first.':'No open offers right now.'}</p>`}
   ${later.length?`<p class="dim">Not calling yet: ${later.map(x=>`${x.name} (hype ${x.hype})`).join(', ')}.</p>`:''}
   <h3>Career earnings</h3>
   <div class="card"><div class="purse"><span>Purses</span><b>${cash(e.purse)}</b><span>Sponsors</span><b class="money">${cash(e.sponsor)}${all?` (${Math.round(e.sponsor/all*100)}%)`:''}</b></div></div>`;
}
const nm=k=>M.moves[k].name;
// With both slots full, a tap swaps out the one equipped longest
const swap=(c,k)=>{const t=M.typeOf(k),e=c.equip[t]||[];if(!c.bout&&!e.includes(k)&&e.length>=M.types[t]?.slots)C.equip(c,e[0]);return C.equip(c,k)};
// What a strike is for, and its numbers
const tell=k=>{const m=M.moves[k],pc=x=>Math.round(x*100)+'%';return `<small>${m.note||''}</small><small class="nums">Lands ${pc(m.acc)}, damage ${m.dmg}<br>${m.ko?`KO ${pc(m.ko)}, g`:'G'}as ${m.cost}</small>`};
function loadout(c){
  const row=t=>{const T=M.types[t],own=c.kit.filter(k=>M.typeOf(k)===t),e=c.equip[t];
    return `<h3>${T.name} slots: ${e.length} of ${T.slots}</h3><p class="dim">Always yours: ${T.basic.map(k=>nm(k).toLowerCase()).join(', ')}.</p>
     ${own.length?`<div class="g2">${own.map(k=>btn('ce-'+k,'equip',k,nm(k)+tell(k)+`<small>${e.includes(k)?'In your loadout':e.length>=T.slots?'Swap for '+nm(e[0]).toLowerCase():'Tap to equip'}</small>`,{on:e.includes(k),off:!!c.bout})).join('')}</div>`:`<p class="dim">Learn ${t==='punch'?'punches at a boxing gym':'special kicks at a kickboxing gym'} to fill these.</p>`}`};
  const others=c.kit.filter(k=>!['punch','kick'].includes(M.typeOf(k)));
  return row('punch')+row('kick')+(others.length?`<h3>Grappling, no slots needed</h3><p>${others.map(nm).join(', ')}.</p>`:'');
}
function signature(c){
  if(!C.sigOpen(c))return `<h3>Signature move</h3><p class="dim">Your signature slot opens at ${C.SIG_WINS} wins. You will build it on a punch, kick, takedown or submission and name it yourself.</p>`;
  if(!build)return `<h3>Signature move</h3>${c.sig?`<div class="card on"><h4>${esc(c.sig.name)}<b>${M.types[M.typeOf(c.sig.move)].name}</b></h4><p class="tags">Built on the ${nm(c.sig.move).toLowerCase()}. Lands more often, hits harder, and you go to it more.</p></div>`:'<p class="dim">Your slot is open.</p>'}${btn('sg-open','build','open',c.sig?'Change signature':'Build your signature',{off:!!c.bout})}`;
  const list=C.sigMoves(c,build.type);
  return `<h3>Build your signature</h3><p class="dim">1. What kind of move is it?</p>
   <div class="g2">${Object.entries(M.types).map(([t,T])=>btn('st-'+t,'sigtype',t,T.name,{on:build.type===t})).join('')}</div>
   <p class="dim">2. Which one is it built on?</p>
   <div class="g3">${list.map(k=>btn('sm-'+k,'sigmove',k,nm(k),{on:build.move===k})).join('')}</div>
   <label>3. Name it<input id="signame" maxlength="22" autocomplete="off" autocapitalize="words" placeholder="${esc(last(c.me))} Special" value="${esc(build.name)}"></label>
   <div class="g2">${btn('sg-no','build','cancel','Cancel')}${btn('sg-yes','build','save','Save signature',{cls:'go2',off:!build.move})}</div>`;
}
function meTab(c){
  const f=C.me(c),rows=[...Object.entries(M.STAT_NAMES).map(([k,n])=>[n,c.stats[k]]),['Fight IQ',c.hidden.iq],['Stamina',100-c.hidden.fat]];
  return head(c)+`<div class="card"><h4>Your fighter<b>${M.overall(f)}</b></h4><p class="tags">${c.me.style}. Overall ${M.overall(f)}. Knows ${Object.keys(M.subNeed).filter(k=>M.knows(f,k)).length} submissions.</p></div>
   ${loadout(c)}
   ${signature(c)}
   <h3>Ratings</h3>
   <div class="st">${rows.map(([n,v])=>`<span>${n}</span><i><u style="width:${v}%"></u></i><span>${Math.floor(v)}</span>`).join('')}</div>
   <h3>Rankings</h3>
   <table>${c.ladder.map((id,i)=>`<tr${id==='me'?' style="color:var(--gold)"':''}><td>${C.rankName(i)}</td><td style="text-align:left">${faceOf(c,id)}${id==='me'?esc(c.me.name):esc(C.fighter(id,c).name)}${C.locked(c,id)?' <small class="lock">Unlock</small>':''}</td><td>${c.h2h[id]?record(c.h2h[id]):''}</td></tr>`).join('')}</table>
   ${c.log.length?`<h3>Fight history</h3><table>${c.log.map(l=>`<tr><td style="color:${l.res==='W'?'var(--gold)':l.res==='L'?'var(--red)':'#fff'}">${{W:'Win',L:'Loss',D:'Draw'}[l.res]}</td><td style="text-align:left">${esc(l.opp)}${l.title?', title fight':''}</td><td>${esc(l.method)}, R${l.round}</td></tr>`).join('')}</table>`:''}
   ${C.fights(c)>=C.EARLY&&!c.bout?btn('cretire','retire',quit?'yes':'ask',quit?'Tap again to retire for good':C.plusOpen(save)?'Retire and coach the next one':'Retire early',{cls:quit?'warn':''}):''}
   ${btn('cerase','erase','',erase?'Tap again to erase this career':'Start over',{cls:erase?'warn':'quiet'})}`;
}

function act(a,v){
  const c=save.career,top=()=>{$('career').scrollTop=0};
  if(a!=='erase')erase=false;if(a!=='retire')quit=false;
  if(a==='open'){news=null;tab='fight';T.show('career');top();return}
  if(a==='hub'){
    const r=T.G.report;
    news=r?[r.res===0?(r.to<r.from?`You move up to ${C.rankName(r.to)}.`:'You get the win.'):r.res===1?(r.to>r.from?`You drop to ${C.rankName(r.to)}.`:'You take the loss.'):'A draw. Nobody moves.',`Payday: ${cash(r.total)}.`,...r.news]:null;
    T.G.report=null;tab='fight';T.show('career');top();return}
  if(a==='quick'){T.show('menu');return}
  if(a==='copy'){copy();return}
  if(a==='tab'){tab=v;news=null;build=null;draw();top();return}
  if(a==='base'){draft.base=v;draft.face=null}
  if(a==='roll'){const n=roll();if(v==='all')draft={...n,coach:draft.coach};if(v==='face'){draft.face=n.face;draft.base=null}if(v==='name'){draft.name=n.name;draft.nick=n.nick}}
  if(a==='style')draft.style=v;if(a==='coach')draft.coach=+v;
  if(a==='start'){if(!C.start(save,draft))return;tab='fight';news=['Welcome to the division.',...(save.career.coach?[`Coach ${last(save.career.coach)} is in your corner. The division remembers him, so nobody will take you lightly.`]:[]),'Sign a sponsor in the Money tab, train in the Gym tab, then pick a fight.'];store();draw();top();return}
  if(c){
    if(a==='pick'&&!c.bout)c.pick=v;
    if(a==='train')C.train(c,v);
    if(a==='learn'){const had=c.kit.length;C.learn(c,v);news=c.kit.length>had?[`You learned the ${M.moves[v].name.toLowerCase()}.`]:null}
    if(a==='gym'&&C.changeGym(c,v)){news=[`Welcome to ${C.gym(v).name}.`];top()}
    if(a==='bet'){if(v==='take'?C.takeBet(c):C.passBet(c))news=[v==='take'?'Deal. Josh King hangs up before you can change your mind.':'You hang up. He is already calling somebody else.']}
    if(a==='restart'&&c.revoked){save.legacy=C.legacy(c);save.career=null;draft=roll();tab='fight';news=null;store();draw();top();return}
    if(a==='sponsor'&&C.signSponsor(c,v))news=[`${C.sponsor(v).name} is on your shorts and the cage banner.`];
    if(a==='drop')C.dropSponsor(c,v);
    if(a==='contract'&&C.signContract(c,v))news=['Signed. Now defend it.'];
    if(a==='equip')swap(c,v);
    if(a==='shot')C.callShot(c,v);
    if(a==='study'&&C.study(c))news=null;
    if(a==='dilemma'){const said=C.decide(c,v);if(said){news=[said];top()}}
    if(a==='heal'&&C.healInjury(c))news=['The doctor signs you off.'];
    if(a==='hire'){const p=C.partners(c).find(p=>p.id===v);if(C.hire(c,v)){news=[`${last(C.fighter(v,c))} came to camp. You learned the ${M.moves[p.move].name.toLowerCase()}.`];top()}}
    if(a==='short'){if(v==='pass')c.short=null;else if(C.takeShort(c))a='fight'}
    if(a==='sigtype'&&build){build.type=v;build.move=null}
    if(a==='sigmove'&&build)build.move=v;
    if(a==='build'){
      if(v==='open')build=c.sig?{type:M.typeOf(c.sig.move),move:c.sig.move,name:c.sig.name}:{type:'punch',move:null,name:''};
      else{if(v==='save'&&C.setSig(c,build.move,build.name))news=[`${c.sig.name} is your signature.`];build=null}
    }
    if(a==='retire'){if(v!=='yes'){quit=true}else if(C.retire(save)){quit=false;draft=roll();tab='fight';news=null;store();draw();top();return}}
    if(a==='erase'){if(erase){save.career=null;draft=roll();erase=false;news=null;top()}else erase=true}
    if(a==='fight'){
      const big=C.offers(c).find(o=>o.id===c.pick),fresh=!c.bout;
      const seed=(Math.random()*2**31)|0;let s=c.bout?.s?JSON.parse(JSON.stringify(c.bout.s)):null;
      if(!s){if(c.bout){c.pick=c.bout.opp;c.bout=null}s=C.book(c,seed)}
      if(!s){draw();return}
      dress();news=null;T.begin(s,'career');
      // Bon and Cheese come out for bosses and title fights
      if(fresh&&(big?.boss||big?.title))M.intro?.(s,{boss:!!big.boss&&!big.title,title:!!big.title});return}
  }
  store();draw();
}
$('cbody').oninput=e=>{if(e.target.id==='cname')draft.name=e.target.value;if(e.target.id==='cnick')draft.nick=e.target.value;if(e.target.id==='signame'&&build)build.name=e.target.value};
M.careerUI={draw,act,label,scene,dress};
dress();M.boot();
}

