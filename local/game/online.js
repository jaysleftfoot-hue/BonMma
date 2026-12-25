// PLAY A FRIEND: the room, the two corners and what happens when a phone drops. The fight itself is in ui.js, the line in net.js.
{
const M=globalThis.MMA,T=globalThis.TOTT,C=M.career,{$,esc,save}=T;
const box=$('online'),bar=$('netbar'),face=id=>M.looks?`<img alt="" src="${M.looks.portrait(id)}">`:'';
const btn=(a,v,html,{off,on,cls=''}={})=>`<button data-net="${a}" data-v="${v??''}" class="${cls}" ${on==null?'':`aria-pressed="${!!on}"`} ${off?'disabled':''}>${html}</button>`;
const SAME='You both picked the same fighter. One of you has to change.';
let page='door',line=null,room=null,note='',typed='',sure=false,dead='';
const by=id=>M.roster.find(f=>f.id===id),open_=id=>C.isOpen(save,id);
const link=()=>location.href.split('#')[0]+'#room='+room.code;
const fresh=side=>({side,code:'',peer:false,rounds:3,me:[null,null],ready:[false,false],fighting:false});
// The line hands messages over one by one. The fight reads them through next() and pick()
function wire(side){
  let queue=[],give=null,picks=[],take=null;
  const net={side,plans:[null,null],waiting:false,sure:false,send:m=>line?.send(m),
    next:()=>queue.length?Promise.resolve(queue.shift()):new Promise(r=>give=r),
    pick:()=>picks.length?Promise.resolve(picks.shift()):new Promise(r=>take=r),
    here:async()=>{while(line?.lost&&T.net.on===net)await new Promise(r=>setTimeout(r,300))},
    push(m){if(give){const g=give;give=null;g(m)}else queue.push(m)},
    picked(id){if(take){const t=take;take=null;t(id)}else picks.push(id)},
    clear(){queue=[];picks=[];take=null},
    end(){give?.(null);take?.(null);give=take=null},
    over(){room.fighting=false}};
  return net;
}
async function connect(side,code){
  room=fresh(side);page='wait';note=side?'Looking for the room':'Making a room';dead='';draw();
  const mine=room,net=wire(side);
  if(!globalThis.WebSocket||!globalThis.crypto?.subtle){stop('This browser cannot play online. Open the game from its website.');return}
  try{line=await M.link({side,code,tell(e,v){
    if(room!==mine)return;
    if(e==='open'){room.code=v;note=side?'Knocking on the door':'';draw();if(side&&!room.timer)room.timer=setTimeout(()=>{if(room===mine&&!room.peer)stop('Nobody answered. Check the code, and that your friend still has the room open.')},15000)}
    if(e==='peer'){clearTimeout(room.timer);room.peer=true;page='room';note='';room.me[side]=pickMine();T.net.open(net);if(side)T.net.follow();tellMe();draw()}
    if(e==='lost'){show('Connection lost. Waiting for your friend to come back.');draw()}
    if(e==='back'){show('');draw()}
    if(e==='full')stop('That room already has two people in it.');
    if(e==='old')stop('One of you has an older version. Close the game on both phones, open it again and make a new room.');
    if(e==='fail')stop(side?'Could not reach the room. Check the code and your internet.':'Could not get online. Check your internet and try again.');
    if(e==='msg')hear(v,net);
  }});if(room!==mine){line?.close();return}}
  catch{if(room===mine)stop('Could not get online. Check your internet and try again.')}
}
const pickMine=()=>{const id=open_(save.me)?save.me:'p-soto';return id};
const tellMe=()=>line?.send({t:'me',id:room.me[room.side],ready:room.ready[room.side],rounds:room.rounds});
function hear(m,net){
  if(!m||typeof m!=='object')return;
  const him=1-room.side;
  if(m.t==='bye'){stop('Your friend left.');return}
  if(m.t==='me'){
    if(!by(m.id))return;
    room.me[him]=m.id;room.ready[him]=m.ready===true;if(room.side===1&&!room.fighting)room.rounds=m.rounds===5?5:3;
    if(room.side===0)go();draw();return}
  if(room.side===0){                                     // what the blue phone may ask of the red one
    const s=T.G.s;
    if(m.t==='pick')net.picked(typeof m.id==='string'?m.id:null);
    if(m.t==='plan'&&room.fighting&&!net.plans[1]&&Object.hasOwn(M.areas,m.plan?.area)&&Object.hasOwn(M.tempos,m.plan?.tempo)){net.plans[1]={area:m.plan.area,tempo:m.plan.tempo};T.net.openRound()}
    if(m.t==='area'&&s&&room.fighting)T.net.switchArea(1,m.area);
    return}
  if(m.t==='start'){if(m.s?.v!==M.STATE||!Array.isArray(m.s.f)||!m.s.f.every(f=>by(f?.id)))return;room.fighting=true;room.ready=[false,false];hide()}
  if(m.t==='same'){room.ready=[false,false];note=SAME;draw();return}
  net.push(m);
}
// Red phone: both ready, so make the fight and send it over
function go(){
  if(room.fighting||!room.ready[0]||!room.ready[1])return;
  if(room.me[0]===room.me[1]){room.ready=[false,false];note=SAME;tellMe();line.send({t:'same'});return}
  const net=T.net.on;net.clear();net.plans=[null,null];net.waiting=net.sure=false;room.fighting=true;room.ready=[false,false];
  const s=M.create(...room.me,room.rounds,(Math.random()*2**31)|0);
  line.send({t:'start',s:JSON.parse(JSON.stringify(s))});hide();T.begin(s,'net');M.intro?.(s);
}
function show(t){bar.hidden=!t;bar.innerHTML=t?`<span>${esc(t)}</span>${btn('leave','','Leave')}`:''}
const hide=()=>{box.hidden=true;$('app').inert=false};
function shut(){const l=line,n=T.net.on;clearTimeout(room?.timer);line=null;room=null;sure=false;show('');n?.end();if(n)T.net.quit();l?.close();if(T.G.screen!=='menu')T.show('menu')}
function stop(why){shut();$('intro')?.remove?.();page='door';dead=why;open()}
function open(){box.hidden=false;$('app').inert=true;draw()}
function draw(){
  if(box.hidden)return;
  const top=t=>`<header class="arcade-top">${btn(page==='door'?'home':'leave','',sure?'SURE?':'◀ BACK')}<strong>${t}</strong></header>`;
  if(page==='door'){const r=save.online;box.innerHTML=top('PLAY A FRIEND')+`<div class="net-pad">${dead?`<p class="net-note" role="alert">${esc(dead)}</p>`:''}
    <p>Two phones, one fight. One of you makes a room and sends the code to the other.</p>${btn('make','','Make a room',{cls:'go'})}
    <div class="net-or">OR</div><label for="netcode">Your friend’s code</label><input id="netcode" maxlength="9" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="ABC234" value="${esc(typed)}">${btn('join','','Join the room')}
    ${r?`<p class="dim">Against friends: ${r[0]} wins, ${r[1]} losses, ${r[2]} draws</p>`:''}</div>`;return}
  if(page==='wait'){box.innerHTML=top(room.side?'JOINING':'YOUR ROOM')+`<div class="net-pad">${!room.side&&room.code?`<p>Send this to your friend. Keep the game open while you wait.</p><div class="net-code" aria-label="Room code ${room.code.split('').join(' ')}">${room.code}</div>${btn('share','','Send invite',{cls:'go'})}<p class="net-wait" role="status">${esc(note||'Waiting for your friend')}</p>`:`<p class="net-wait" role="status">${esc(note)}</p>`}</div>`;return}
  const s=room.side,h=1-s,mine=by(room.me[s]),his=by(room.me[h]),card=(f,i)=>`<div class="net-card ${i?'blue':'red'}">${f?face(f.id):''}<small>${i===s?'YOU':'YOUR FRIEND'}</small><strong>${f?esc(M.billed(f)):'Choosing'}</strong><b>${f?M.overall(f):''}</b><em>${room.ready[i]?'READY':'Not ready'}</em></div>`;
  box.innerHTML=top('THE ROOM')+`<div class="net-pad"><div class="net-vs">${card(by(room.me[0]),0)}${card(by(room.me[1]),1)}</div>${note?`<p class="net-note" role="alert">${esc(note)}</p>`:''}
   ${s?`<p class="dim">${room.rounds} rounds. Your friend sets the length.</p>`:`<div class="row">${btn('rounds',3,'3 rounds',{on:room.rounds===3,off:room.ready[0]})}${btn('rounds',5,'5 rounds',{on:room.rounds===5,off:room.ready[0]})}</div>`}
   <div class="net-picks">${M.roster.map(f=>{const ok=open_(f.id);return btn('pick',f.id,`${face(f.id)}<span>${esc(f.name.split(' ').pop())}</span>${ok?`<i>${M.overall(f)}</i>`:'<i>LOCK</i>'}`,{on:f.id===room.me[s],off:!ok||room.ready[s]||f.id===room.me[h]})}).join('')}</div>
   <p class="dim">You can pick anyone you have unlocked on this phone.</p>
   ${btn('ready','',room.ready[s]?(room.ready[h]?'Starting':'Waiting for your friend. Tap to change'):'Ready',{cls:'go'})}</div>`;
}
async function share(){
  const text=`Fight me in BonMMA. Room ${room.code}`,url=link();
  try{if(navigator.share){await navigator.share({text,url});return}}catch(e){if(e?.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text+' '+url);note='Invite copied. Paste it to your friend.'}catch{note='Read them the code above.'}draw();
}
function act(a,v){
  if(a!=='leave')sure=false;
  if(a==='home'){box.hidden=true;$('app').inert=false;dead='';M.lobby();return}
  if(a==='make')return connect(0);
  if(a==='join'){typed=$('netcode').value;const code=M.link.clean(typed);if(!M.link.valid(code)){dead='A code has 6 letters and numbers. Check it with your friend.';draw();return}return connect(1,code)}
  if(a==='leave'){if(room?.peer&&!sure&&!line?.lost){sure=true;draw();return}shut();page='door';dead='';open();return}
  if(a==='share')return share();
  if(!room?.peer)return;
  const s=room.side;note='';
  if(a==='pick'&&!room.ready[s]&&open_(v)&&v!==room.me[1-s]){room.me[s]=v;save.me=v;T.store();tellMe()}
  if(a==='rounds'&&!s&&!room.ready[0]){room.rounds=+v===5?5:3;tellMe()}
  if(a==='ready'){room.ready[s]=!room.ready[s];tellMe();if(!s)go()}
  if(room)draw();
}
const press=e=>{const b=e.target.closest?.('[data-net]');if(!b||b.disabled)return;e.stopPropagation();act(b.dataset.net,b.dataset.v)};
if(box.addEventListener){box.addEventListener('click',press);bar.addEventListener('click',press);box.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='netcode')act('join')})}
// The two buttons that sit on the fight screens
function fightButton(id){
  const net=T.net.on;if(!net)return;
  if(id==='netagain'){T.show('menu');T.G.s=null;page='room';note='';room.ready[room.side]=false;tellMe();open();return}
  if(!net.sure){net.sure=true;T.net.redraw();return}
  shut();page='door';dead='';open();
}
// An invite link opens straight into the room
function invited(){
  const m=/[#&]room=([^&]+)/.exec(globalThis.location?.hash||'');if(!m)return;
  history.replaceState?.(null,'',location.pathname+location.search);const code=M.link.clean(m[1]);if(!M.link.valid(code)||room)return;
  $('lobby').hidden=true;typed=code;box.hidden=false;$('app').inert=true;connect(1,code);
}
M.online={open(){page='door';dead='';open()},invited,act,fightButton,get room(){return room}};
globalThis.addEventListener?.('hashchange',invited);
setTimeout(invited,0);
}
