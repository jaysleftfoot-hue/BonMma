// SECRET DEV MENU. In Defense Reel, tap Pause / Resume six times quickly. For testing only.
// The first change it makes to the save keeps a copy of the real one (tott.backup), and Restore puts that back.
{
const M=globalThis.MMA,T=globalThis.TOTT,C=M.career,$=i=>document.getElementById(i),BACK='tott.backup';
const D=M.dev={taps:[],red:'p-soto',blue:'dom',method:'KO',winner:0,bar:false,hurt:false,note:'',wipe:false};
const METHODS=['KO','TKO','Submission','DQ','Unanimous decision','Split decision','Majority decision','Unanimous draw'];
const read=k=>{try{return localStorage.getItem(k)}catch{return null}},write=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}};
const guard=()=>{if(!read(BACK))write(BACK,JSON.stringify(T.save))};
const all=()=>C.UNLOCKS.every(id=>T.save.unlocked.includes(id));
const pick=(id,side)=>id==='random'?M.maker.make({seed:M.maker.seed(),ovr:75+Math.floor(Math.random()*15)}):id;
const bout=()=>{const s=M.create(pick(D.red),pick(D.blue),T.G.rounds,(Math.random()*2**31)|0);if(D.hurt)Object.assign(s.f[1],{head:12,body:12,legs:30});return s};
const move=(c,to)=>{c.ladder=c.ladder.filter(id=>id!=='me');c.ladder.splice(to,0,'me');c.pick=null};
const btn=(a,label,on,off)=>`<button data-dev="${a}" ${on==null?'':`aria-pressed="${!!on}"`} ${off?'disabled':''}>${label}</button>`;
const people=(id,v)=>`<select id="${id}" aria-label="${id==='devred'?'Red':'Blue'} corner">${[...M.roster].map(f=>`<option value="${f.id}" ${v===f.id?'selected':''}>${T.esc(f.name)} ${M.overall(f)}</option>`).join('')}<option value="random" ${v==='random'?'selected':''}>Random fighter</option></select>`;
function secret(id){const f=M.roster.find(f=>f.id===id);if(!f)return 'A new random fighter every time.';const h=f.hidden||{};return `${T.esc(M.billed(f))}: overall ${M.overall(f)}, fight IQ ${Math.round(h.iq??50)}, aggression ${Math.round(h.agg??50)}, tires ${Math.round(h.fat??50)}`}
function html(){
  const c=T.save.career,r=c?C.rank(c):0,busy=!!c?.bout;
  return `<header><strong>DEV MENU</strong>${btn('close','Close')}</header><p class="devnote" role="status">${D.note||'Changes here are for testing. Your real save is backed up first.'}</p>
  <h3>Unlock fighters</h3><p>Tap a name to unlock him without beating him. Tap again to lock him.</p>${btn('unlock',all()?'Everyone is unlocked. Undo':'Unlock everyone',all())}<div class="g2">${C.UNLOCKS.map(id=>btn('open-'+id,T.esc(M.roster.find(f=>f.id===id)?.name||id),T.save.unlocked.includes(id))).join('')}</div>
  <h3>Any matchup</h3>${btn('hurt','Blue starts hurt',D.hurt)}
  <div class="g2">${people('devred',D.red)}${people('devblue',D.blue)}</div><p>${secret(D.red)}</p><p>${secret(D.blue)}</p>${btn('fight','Fight this matchup')}
  <h3>Cutscenes</h3><div class="g2">${btn('intro','Bon and Cheese intro')}${btn('card','Ty Ty round card')}</div>
  <div class="g2"><select id="devmethod" aria-label="Result">${METHODS.map(m=>`<option ${m===D.method?'selected':''}>${m}</option>`).join('')}</select>${btn('winner','Winner: '+(D.winner?'blue':'red'))}</div>
  <div class="g3">${btn('out-','Result')}${btn('out-new','And new')}${btn('out-still','And still')}</div>
  <h3>Fight tools</h3><div class="g2">${btn('bar','Instant win buttons',D.bar)}${btn('phys','Body physics',M.physics!==false)}</div><p>One round lasts</p><div class="g3">${[60,30,10].map(n=>btn('len-'+n,n+' sec',M.ROUND_REAL===n*1000)).join('')}</div>
  <h3>Career</h3>${c?`<p>${T.esc(M.billed(c.me))}, ${C.rankName(r)}, ${T.cash(c.money)}, overall ${M.overall(C.me(c))}${busy?'. Finish the open fight first to change rank.':''}</p>
  <div class="g2">${btn('cash','Add $10,000')}${btn('rate','All ratings +5')}${btn('heal','Heal and refill camp')}${btn('boss','First boss calls me out',null,busy)}${btn('one','Move to #1',null,busy||r===1)}${btn('belt','Give me the belt',null,busy||c.belt)}${btn('goto','Open career')}</div>`:`${btn('newcareer','Start a test career')}`}
  <h3>Save</h3><div class="g2">${btn('restore','Restore my real save',null,!read(BACK))}${btn('wipe',D.wipe?'Tap again to erase':'Erase everything')}</div>
  <p>Build ${M.BUILD||'local'}. Saves use ${Math.round(((read('tott.v1')||'').length+(read(BACK)||'').length)/102.4)/10} KB.</p>`;
}
function draw(){const el=$('dev');if(!el)return;const y=el.scrollTop;el.innerHTML=html();el.scrollTop=y}
function open(){if($('dev'))return;D.note='';D.wipe=false;const el=document.createElement('section');el.id='dev';el.setAttribute('role','dialog');el.setAttribute('aria-label','Dev menu');$('app').appendChild(el);draw();
  el.onclick=e=>{e.stopPropagation();const b=e.target.closest('[data-dev]');if(b&&!b.disabled)act(b.dataset.dev)};
  el.onchange=e=>{const v=e.target.value;if(e.target.id==='devred')D.red=v;if(e.target.id==='devblue')D.blue=v;if(e.target.id==='devmethod')D.method=v;draw()}}
const close=()=>$('dev')?.remove();
// Cutscenes play even when the player has turned them off
function forced(run){const was=T.save.intro;if(was==='off')T.save.intro='sound';const p=run();if(was==='off')T.save.intro='off';return p}
function act(a){
  const c=T.save.career;D.note='';if(a!=='wipe')D.wipe=false;
  if(a==='close')return close();
  if(a==='unlock'){guard();if(all()){T.save.unlocked=D.had||JSON.parse(read(BACK)||'{}').unlocked||[];D.note='Locks are back the way they were.'}else{D.had=[...T.save.unlocked];T.save.unlocked=[...C.UNLOCKS];D.note='Everyone is unlocked, and so is New Game Plus.'}if(c)c.open=[...T.save.unlocked]}
  if(a.startsWith('open-')){guard();const id=a.slice(5),on=T.save.unlocked.includes(id);T.save.unlocked=on?T.save.unlocked.filter(x=>x!==id):[...T.save.unlocked,id];D.had=null;if(c)c.open=[...T.save.unlocked];D.note=M.roster.find(f=>f.id===id).name+(on?' is locked again.':' is unlocked.')}
  if(a==='hurt')D.hurt=!D.hurt;
  if(a==='fight'||a==='card'){const s=bout();close();$('app').classList.remove('theater');T.begin(s);if(a==='card')M.roundCard(1);return}
  if(a==='intro'){forced(()=>M.intro(bout()));return}
  if(a==='winner')D.winner=1-D.winner;
  if(a.startsWith('out-')){const s=bout();s.result={winner:/draw/.test(D.method)?null:D.winner,method:D.method,detail:D.method==='Submission'?'Guillotine':'Cross',round:2,time:94};forced(()=>M.outro(s,a.slice(4)||null,()=>{}));return}
  if(a==='phys')M.physics=M.physics===false;
  if(a==='bar'){D.bar=!D.bar;bar()}
  if(a.startsWith('len-'))M.ROUND_REAL=a.slice(4)*1000;
  if(a==='newcareer'){guard();const n=M.maker.make({seed:M.maker.seed()});C.start(T.save,{face:M.maker.seed(),name:n.name,nick:n.nick,style:n.style});D.note='Test career started.'}
  if(c){
    if(['cash','rate','heal','one','belt','boss'].includes(a))guard();
    if(a==='cash')c.money+=10000;
    if(a==='rate')for(const k of Object.keys(c.stats))c.stats[k]=Math.min(99,c.stats[k]+5);
    if(a==='heal'){c.wear={head:0,body:0,legs:0};c.camp=C.SESSIONS;c.did=[]}
    if(a==='one'&&!c.bout){if(c.belt)c.belt=false;move(c,1)}
    if(a==='boss'&&!c.bout){T.save.unlocked=T.save.unlocked.filter(x=>x!==C.FIRST);c.open=[...T.save.unlocked];delete c.h2h[C.FIRST];c.belt=false;c.rec=[Math.max(2,c.rec[0]),c.rec[1],c.rec[2]];if(C.rank(c)<9)move(c,C.SIZE-3);c.pick=C.offers(c)[0]?.id;D.note='Crab is waiting. Tap Open career.'}
    if(a==='belt'&&!c.bout){move(c,0);c.belt=true;c.titles++;c.defenses=0;c.contract=null}
    if(['one','belt'].includes(a))c.pick=C.offers(c)[0]?.id;
    if(a==='goto'){close();$('app').classList.remove('theater');T.show('career');return}
  }
  if(a==='restore'){const b=read(BACK);if(b){for(const k of Object.keys(T.save))delete T.save[k];Object.assign(T.save,JSON.parse(b));C.normalize(T.save);write(BACK,null);D.had=null;D.note='Your real save is back.'}}
  if(a==='wipe'){if(!D.wipe){D.wipe=true;return draw()}D.wipe=false;guard();for(const k of Object.keys(T.save))delete T.save[k];Object.assign(T.save,{me:'p-soto',rec:{}});C.normalize(T.save);D.note='Erased. Restore my real save brings it back.'}
  T.store();if(T.G.screen==='menu')T.show('menu');draw();
}
// Small buttons over the fight
function bar(){
  $('devbar')?.remove();if(!D.bar)return;
  const el=document.createElement('div');el.id='devbar';el.innerHTML='<button data-end="0,KO">KO win</button><button data-end="0,Submission">Sub win</button><button data-end="1,KO">KO loss</button>';
  el.onclick=e=>{e.stopPropagation();const b=e.target.closest('[data-end]');if(b){const [w,m]=b.dataset.end.split(',');T.force(+w,m)}};$('app').appendChild(el);
}
$('freeze')?.addEventListener?.('click',()=>{
  const now=performance.now();if(!$('app').classList.contains('theater')){D.taps=[];return}
  D.taps=[...D.taps.filter(t=>now-t<2500),now];if(D.taps.length>=6){D.taps=[];open()}
});
Object.assign(D,{open,close,act});
}
