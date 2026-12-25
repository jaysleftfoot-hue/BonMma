// NET: a private line between two phones. No accounts and no server of our own: both phones join the same room on a free
// public message relay (MQTT over a web socket). Everything is encrypted with a key made from the room code, so the relay
// and anyone listening on it sees only noise. Messages are numbered, resent until confirmed, and delivered in order.
{
const M=globalThis.MMA;
M.NET=2;                                         // bump when phones on an older page could not follow the fight
// Public relays, with the public logins their owners publish. The ones on the normal web port come first: strict Wi-Fi blocks the rest.
// The order is part of every room code, so bump NET when it changes
M.BROKERS=['wss://public.cloud.shiftr.io|public|public','wss://demo.tbmq.io/mqtt|demo','wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const ABC='23456789ABCDEFGHJKMNPQRSTUVWXYZ',SIZE=6,PING=3000,LOST=11000,enc=new TextEncoder(),dec=new TextDecoder();
const token=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>ABC[b%ABC.length]).join('');
const clean=v=>String(v||'').toUpperCase().replace(/O/g,'').replace(/[^2-9A-Z]/g,'').slice(0,SIZE);
const valid=code=>code.length===SIZE&&[...code].every(c=>ABC.includes(c));
// The first letter says which relay the room is on
const brokerOf=code=>ABC.indexOf(code[0])%M.BROKERS.length;
const newCode=b=>{let c;do c=token(SIZE);while(brokerOf(c)!==b);return c};
// What arrives came from another phone. No markup and no odd keys get through, whatever was sent
const safe=(v,d=0)=>typeof v==='string'?v.replace(/[<>&"`]/g,'').slice(0,600):v===null||typeof v==='boolean'||Number.isFinite(v)?v:d>14||typeof v!=='object'?null:
  Array.isArray(v)?v.map(x=>safe(x,d+1)):Object.fromEntries(Object.entries(v).filter(([k])=>!['__proto__','constructor','prototype'].includes(k)).map(([k,x])=>[safe(k),safe(x,d+1)]));

async function keys(code){
  const base=await crypto.subtle.importKey('raw',enc.encode(code),'PBKDF2',false,['deriveBits']);
  const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('bonmma room 1'),iterations:150000},base,384));
  return {key:await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),topic:'bonmma/'+Array.from(bits.slice(32),b=>b.toString(16).padStart(2,'0')).join('')};
}
// The few parts of MQTT 3.1.1 this needs
const str=s=>{const b=enc.encode(s);return [b.length>>8,b.length&255,...b]};
const packet=(head,...parts)=>{const n=parts.reduce((t,p)=>t+p.length,0),len=[];let x=n;do{let b=x%128;x=Math.floor(x/128);if(x)b|=128;len.push(b)}while(x);
  const out=new Uint8Array(1+len.length+n);out[0]=head;out.set(len,1);let at=1+len.length;for(const p of parts){out.set(p,at);at+=p.length}return out};
function relay(where,hear,on){
  const [url,user,pass]=where.split('|'),ws=new WebSocket(url,'mqtt');ws.binaryType='arraybuffer';let buf=new Uint8Array(0),up=false,ended=false;
  const end=()=>{if(ended)return;ended=true;clearTimeout(slow);clearInterval(beat);try{ws.close()}catch{}on(false)};
  const slow=setTimeout(end,6000),beat=setInterval(()=>up&&put(packet(0xC0)),20000),put=b=>{if(ws.readyState===1)ws.send(b)};
  ws.onopen=()=>put(packet(0x10,str('MQTT'),[4,2|(user?128:0)|(pass?64:0),0,60],str('bon'+token(14)),user?str(user):[],pass?str(pass):[]));
  ws.onclose=ws.onerror=end;
  ws.onmessage=e=>{
    const more=new Uint8Array(e.data),all=new Uint8Array(buf.length+more.length);all.set(buf);all.set(more,buf.length);buf=all;
    for(;;){
      let i=1,n=0,m=1,b;if(buf.length<2)return;do{if(i>=buf.length)return;b=buf[i++];n+=(b&127)*m;m*=128}while(b&128&&i<5);
      if(n>2e6)return end();if(buf.length<i+n)return;
      const type=buf[0]>>4,body=buf.slice(i,i+n);buf=buf.slice(i+n);
      if(type===2){if(body[1])return end();put(packet(0x82,[0,1],str(hear),[0]))}
      else if(type===9){if(body[2]>2)return end();up=true;clearTimeout(slow);on(true)}
      else if(type===3){const t=body[0]*256+body[1];on('data',body.slice(2+t))}
    }
  };
  return {send:(topic,data)=>up&&put(packet(0x30,str(topic),data)),end,get up(){return up&&!ended}};
}
// One end of the line. side 0 made the room, side 1 joined it. tell(event, value): 'open','peer','lost','back','msg','full','old','fail'
M.link=async({side,code,tell})=>{
  let line=null,closed=false,peer=null,lost=false,heard=0,out=[],next=1,got=0,early=new Map(),tries=0,b=code?brokerOf(code):0,k,chain=Promise.resolve(),lastTry=0;
  const id=token(10);
  if(!code)code=newCode(0);
  k=await keys(code);
  const seal=async o=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k.key,enc.encode(JSON.stringify(o)))),d=new Uint8Array(12+c.length);d.set(iv);d.set(c,12);return d};
  // Sent one after another, so sealing never puts them out of order
  const put=o=>{chain=chain.then(async()=>{if(line?.up)line.send(k.topic+'/'+(1-side),await seal({from:id,v:M.NET,ack:got,...o}))}).catch(()=>{});return chain};
  async function take(data){
    let o;try{o=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},k.key,data.slice(12))))}catch{return}
    if(closed||typeof o?.from!=='string')return;
    if(o.v!==M.NET){tell('old');return}
    if(o.full){if(side&&o.full===id&&!peer)tell('full');return}
    if(!peer){if(o.to&&o.to!==id)return;peer=o.from;heard=Date.now();tell('peer');ping()}
    if(o.from!==peer){if(!side)put({full:o.from});return}
    if(o.to&&o.to!==id)return;
    heard=Date.now();if(lost){lost=false;tell('back')}
    if(Number.isInteger(o.ack))out=out.filter(m=>m.n>o.ack);
    if(Number.isInteger(o.n)){
      if(o.n>got&&o.n<got+500)early.set(o.n,o.m);
      while(early.has(got+1)){const m=early.get(got+1);early.delete(++got);tell('msg',safe(m))}
      ping();
    }
  }
  const ping=()=>put({to:peer||undefined,ping:1});
  const resend=()=>{for(const m of out)put({to:peer,...m})};
  let takes=Promise.resolve();
  function dial(){
    if(closed)return;lastTry=Date.now();line?.end();
    const mine=line=relay(M.BROKERS[b],k.topic+'/'+side,async(what,data)=>{
      if(closed||line!==mine)return;
      if(what==='data'){takes=takes.then(()=>take(data));return}
      if(what){tries=0;tell('open',code);ping();if(peer)resend();return}
      line=null;tries++;
      // Before anyone has the code, a dead relay just means trying the next one
      if(!side&&!peer&&!opened&&tries<M.BROKERS.length){b=(b+1)%M.BROKERS.length;code=newCode(b);k=await keys(code);return dial()}
      if(!peer&&tries>=(side?3:M.BROKERS.length)){tell('fail');return}
      setTimeout(()=>{if(line===null)dial()},Math.min(6000,700*tries));
    });
  }
  let opened=false;{const t=tell;tell=(e,v)=>{if(e==='open')opened=true;if(!closed)t(e,v)}}
  const clock=setInterval(()=>{
    ping();if(!peer)return;
    if(!lost&&Date.now()-heard>LOST){lost=true;tell('lost')}
    if(lost&&Date.now()-lastTry>9000){dial();return}
    resend();
  },PING);
  const wake=()=>{if(document.visibilityState==='visible'&&!closed){if(!line?.up&&Date.now()-lastTry>1500)dial();else ping()}};
  document.addEventListener('visibilitychange',wake);
  dial();
  return {send(m){if(closed)return;const x={n:next++,m};out.push(x);if(peer)put({to:peer,...x})},
    async close(){if(closed)return;if(peer)put({to:peer,n:next++,m:{t:'bye'}});const c=chain;closed=true;clearInterval(clock);document.removeEventListener('visibilitychange',wake);await c;line?.end()},
    get code(){return code},get lost(){return lost}};
};
Object.assign(M.link,{clean,valid,safe,SIZE,newCode,brokerOf});
}
