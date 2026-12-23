// CAREER SCREENS. Reads and writes the save through MMA.career, starts fights through TOTT.begin.
{
const M=globalThis.MMA,C=M.career,T=globalThis.TOTT,{$,esc,save,store}=T,last=f=>f.name.split(' ').pop();
// Bespoke art for a signature move. Moves without an entry use the shared animation.
const sigArt=globalThis.BON_SIG_ART||{};
const names={str:'Striking',pow:'Power',wre:'Wrestling',sub:'Subs',def:'Defence',chin:'Chin',car:'Cardio',spd:'Speed'};
let draft={base:'vance',name:''},erase=false,news=null;

// Rebind the career fighter's look after a load or a change of signature
function dress(){
  const c=save.career;if(!M.rigs)return;
  if(!c){M.rigs.remove('me');return}
  const moves={};
  for(const k of c.sigs){
    const a=sigArt[k];if(!a||a.skin!==c.base)continue;
    a.body=a.body||a.urls.map(u=>{const im=new Image;im.src=u;return im});
    moves[a.clip]={[a.role]:{body:a.body}};
  }
  M.rigs.register('me',{skin:c.base,moves});
}
const record=r=>r[0]+'-'+r[1]+(r[2]?'-'+r[2]:'');
function label(){
  const c=save.career;
  $('gocareer').innerHTML=c?`Career<small>${esc(c.me.name)}, ${C.rankName(C.rank(c))}, ${record(c.rec)}${c.bout?'. Fight in progress':''}</small>`:'Start a career<small>Climb from the bottom of the division to the belt</small>';
}
function pair(){
  const c=save.career;
  if(!c){const t=C.template(draft.base);return [{...t,id:'me',rig:{skin:t.id}},C.template(t.id==='callo'?'brusk':'callo')]}
  return [C.me(c),C.fighter(c.bout?.opp||c.pick||C.offers(c)[0].id,c)];
}
function scene(tick=0){M.draw($('ccv'),pair(),{pos:'range',top:null},[],tick)}

function draw(){
  if(!save.career)M.rigs?.remove('me');else dress();
  $('cbody').innerHTML=save.career?hub():create();
  scene();
}
function create(){
  const list=C.playable(save),t=C.template(draft.base);
  return `<h2>Start a career</h2><p>You begin at the bottom of a 12-fighter division. Train between fights, climb the rankings and take the belt.</p>
   <h3>Fighting style and look</h3>
   <div class="g2">${list.map(p=>{const f=C.template(p.id);return `<button id="cb-${p.id}" data-c="base" data-v="${p.id}" aria-pressed="${draft.base===p.id}" ${p.open?'':'disabled'}>${p.open?f.style:'Dom, locked'}<small>${p.open?'Looks like '+last(f):'Beat him in career to unlock'}</small></button>`}).join('')}</div>
   <label>Fighter name<input id="cname" maxlength="22" autocomplete="off" autocapitalize="words" placeholder="${esc(t.name)}" value="${esc(draft.name)}"></label>
   <button class="go" id="cstart" data-c="start">Start career</button>
   <button class="quiet" id="cquick" data-c="quick">Back to quick fight</button>`;
}
function hub(){
  const c=save.career,r=C.rank(c),of=C.offers(c),foe=C.fighter(c.bout?.opp||c.pick,c),slots=C.slots(c),next=C.SLOTS.find(n=>n>c.rec[0]),wear=Object.entries(c.wear).filter(x=>x[1]>=1);
  const hurt=wear.length?'Carrying damage: '+wear.map(([z,v])=>z+' '+Math.round(100-v)+'%').join(', ')+'.':'Fully healthy.';
  const edge=id=>{const a=C.me(c),b=C.fighter(id,c),sum=f=>['str','pow','wre','sub','def','chin','car','spd'].reduce((t,k)=>t+f[k],0)/8,d=sum(a)-sum(b);return d>3?'Favoured':d<-9?'Big step up':d<-3?'Underdog':'Even fight'};
  const lockd=c.bout?'disabled':'';
  return `${news?`<div class="news" role="status">${news.map(n=>`<p>${esc(n)}</p>`).join('')}</div>`:''}
   <div class="top"><div><h2>${esc(c.me.name)}</h2><p>${record(c.rec)}${c.streak>1?', '+c.streak+' wins in a row':''}${c.defenses?', '+c.defenses+' title defence'+(c.defenses>1?'s':''):''}</p></div><b>${C.rankName(r)}</b></div>
   ${c.bout?`<p>You are in a fight with ${esc(foe.name)}. It picks up at round ${(c.bout.s?.round||0)+1}.</p>`:`
   <h3>Pick your next fight</h3>
   ${of.map(o=>{const f=C.fighter(o.id,c),h=c.h2h[o.id];return `<button class="foe" id="cf-${o.id}" data-c="pick" data-v="${o.id}" aria-pressed="${c.pick===o.id}"><b>${o.rank===0?'C':'#'+o.rank}</b><span>${esc(f.name)}<small>${f.style}${h?', you are '+record(h)+' against them':''}</small></span><em>${o.title?'Title fight<br>':o.rival?'Rival<br>':''}${edge(o.id)}</em></button>`}).join('')}
   <h3>Training camp: ${c.camp} session${c.camp===1?'':'s'} left</h3>
   <p class="dim">${hurt}</p>
   <div class="g2">${Object.entries(C.drills).map(([k,d])=>{const n=c.did.filter(x=>x===k).length,s=d.up&&Object.keys(d.up)[0];return `<button id="cd-${k}" data-c="train" data-v="${k}" ${c.camp<1||(d.heal?!wear.length:c.stats[s]>=C.CAP&&Object.keys(d.up).every(z=>c.stats[z]>=C.CAP))?'disabled':''}>${d.name}${n?' x'+n:''}<small>${d.note}${s?', '+Math.floor(c.stats[s])+(C.gain(c.stats[s])?' +'+C.gain(c.stats[s]):''):''}</small></button>`}).join('')}</div>`}
   <h3>Signature moves: ${c.sigs.length} of ${slots}</h3>
   <p class="dim">${slots?'Your fighter lands these more often, hits harder with them and goes to them more.':''}${next?` ${slots?'Another':'Your first'} slot opens at ${next} wins.`:''}</p>
   ${slots?`<div class="g3">${C.signatures.map(k=>`<button id="cs-${k}" data-c="sig" data-v="${k}" aria-pressed="${c.sigs.includes(k)}" ${lockd||(!c.sigs.includes(k)&&c.sigs.length>=slots)?'disabled':''}>${M.moves[k].name}</button>`).join('')}</div>`:''}
   <h3>Your ratings</h3>
   <div class="st">${Object.entries(names).map(([k,n])=>`<span>${n}</span><i><u style="width:${c.stats[k]}%"></u></i><span>${Math.floor(c.stats[k])}</span>`).join('')}</div>
   <h3>Rankings</h3>
   <table>${c.ladder.map((id,i)=>`<tr${id==='me'?' style="color:var(--gold)"':''}><td>${C.rankName(i)}</td><td style="text-align:left">${id==='me'?esc(c.me.name):esc(C.fighter(id,c).name)}</td><td>${c.h2h[id]?record(c.h2h[id]):''}</td></tr>`).join('')}</table>
   ${c.log.length?`<h3>Fight history</h3><table>${c.log.map(l=>`<tr><td style="color:${l.res==='W'?'var(--gold)':l.res==='L'?'var(--red)':'#fff'}">${{W:'Win',L:'Loss',D:'Draw'}[l.res]}</td><td style="text-align:left">${esc(l.opp)}${l.title?', title fight':''}</td><td>${esc(l.method)}, R${l.round}</td></tr>`).join('')}</table>`:''}
   <div class="g2"><button class="quiet" id="cquick" data-c="quick">Quick fight</button><button class="${erase?'warn':'quiet'}" id="cerase" data-c="erase">${erase?'Tap again to erase this career':'Start over'}</button></div>
   <button class="go" id="cfight" data-c="fight">${c.bout?'Resume fight':'Fight '+esc(last(foe))+(c.pick&&of.find(o=>o.id===c.pick)?.title?' for the belt':'')}</button>`;
}

function act(a,v){
  const c=save.career;
  if(a!=='erase')erase=false;
  if(a==='open'){news=null;T.show('career');$('career').scrollTop=0;return}
  if(a==='hub'){
    const r=T.G.report;
    news=r?[r.res===0?(r.to<r.from?`You move up to ${C.rankName(r.to)}.`:'You get the win.'):r.res===1?(r.to>r.from?`You drop to ${C.rankName(r.to)}.`:'You take the loss.'):'A draw. Nobody moves.',...r.news]:null;
    T.G.report=null;T.show('career');$('career').scrollTop=0;return}
  if(a==='quick'){T.show('menu');return}
  if(a==='base'){draft.base=v}
  if(a==='start'){if(!C.start(save,{base:draft.base,name:draft.name}))return;news=['Welcome to the division. Pick a fight and set your camp.'];store();draw();$('career').scrollTop=0;return}
  if(c){
    if(a==='pick'&&!c.bout)c.pick=v;
    if(a==='train')C.train(c,v);
    if(a==='sig')C.toggleSig(c,v);
    if(a==='erase'){if(erase){save.career=null;erase=false;news=null}else erase=true}
    if(a==='fight'){
      const s=c.bout?.s?JSON.parse(JSON.stringify(c.bout.s)):c.bout?(c.pick=c.bout.opp,c.bout=null,C.book(c,(Math.random()*2**31)|0)):C.book(c,(Math.random()*2**31)|0);
      if(!s){draw();return}
      dress();news=null;T.begin(s,'career');return}
  }
  store();draw();
}
$('cbody').oninput=e=>{if(e.target.id==='cname')draft.name=e.target.value};
M.careerUI={draw,act,label,scene,dress};
dress();M.boot();
}
