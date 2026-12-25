import hashlib
import re,json,base64
from pathlib import Path
g=Path('local/game');d=Path('ringside')
skins=json.loads((d/'skins.json').read_text())
# looks.js draws everyone but Dom live, so the recolored fallback sheets stay in the repo and out of the page.
# Without looks, those skins fall back to the shared base art.
recolored=('renn','dunmo','callo','quill')
alts=[k for k in skins if k not in ('vance','brusk',*recolored)]
def url(p):return 'data:image/png;base64,'+base64.b64encode(p.read_bytes()).decode()
h=re.sub('<link .*?>','',(g/'index.html').read_text()).replace('Tale of the Tape','BonMMA')
h=h.replace('<div id="stage">','<div id="stage"><div id="videoboard"></div>')
h=h.replace('</head>','<style>'+(d/'board.css').read_text()+'</style></head>')
h=h.replace('</head>','<style>'+ (d/'style.css').read_text().replace('DOM_ICON',url(d/'dom-face.png'))+'</style></head>')
h=h.replace('</head>','<style>'+(d/'fixes.css').read_text()+'</style></head>')
h=h.replace(' <div class="pad arcade-setup">',''' <div id="preview"><select aria-label="Choose animation" id="tech"></select><button id="xray">X-ray on</button><button id="slow" aria-pressed="false">Slow</button><button id="freeze">Pause</button></div>
 <div class="pad arcade-setup">''',1)
ads=[url(g/'art'/('cage'+n+'.png')) for n in ('','1','2','3','4','5')]
rig=(d/'live.js').read_text().replace('RIG_FACTORY',(d/'rig-core.js').read_text()).replace('RIG_SKINS',(d/'skins.json').read_text()).replace('CLIPS', (d/'clips.json').read_text()).replace('ADS',json.dumps(ads)).replace("'RIG'",repr(url(d/'rig.png')))
extra={k:url(d/(k+'-grab.png')) for k in alts}
extra['base']=url(d/'grab.png')
rig=rig.replace('GRAB_DATA',(d/'grab.json').read_text()).replace('GRAB_ART',json.dumps(extra))
subs=json.loads((d/'sub.json').read_text())
subart={k:url(d/(k+'-sub.png')) for k in alts}
subart['base']=url(d/'sub.png')
code=(d/'submissions.js').read_text().replace('SUBCAT',json.dumps(subs)).replace('SCANURL',repr(url(d/'scan.png'))).replace('SUBART',json.dumps(subart))
urls={f.stem.replace('-x',''):url(f) for pat in ['*-x?.png','*-strike.png'] for f in sorted(d.glob(pat)) if not f.name.startswith(recolored)}
code+=(d/'more.js').read_text().replace('EXTRA_CLIPS',(d/'extra.json').read_text()).replace('EXTRA_SHEETS',json.dumps(urls))
rig=rig[:rig.index("$('switch').onclick")]+code+rig[rig.index('function grabScene'):]
rig=rig.replace(" const hold=grabScene", ''' const sub=readSubmission(menu,v,acts,t)
 if(sub){state.actors=null;displaySub(x,w,f,sub,bg);return}
 const hold=grabScene''')
looks=(d/'looks.js').read_text().replace('POSE_BANK',(d/'BonRig.json').read_text()).replace('DOM_ICON',url(d/'dom-face.png'))
rig=rig.replace('function grabScene',(d/'stage.js').read_text()+'\nfunction grabScene',1)
rig=(d/'physics.js').read_text()+';\n'+looks+';\n'+rig
def script(m):
 n=m[1];s=(g/n).read_text().replace(".name.split(' ')[1]",".name.split(' ').pop()")
 if n=='art.js':s='MMA.art='+json.dumps(dict(scale=1,cage=ads[0],fighters={k:url(d/(k+'.png')) for k in skins}))
 if n=='data.js':
  s+='\n'+(d/'dom.js').read_text()+";MMA.dom=DomGuest;if(DomGuest.available('demo'))MMA.roster.push(DomGuest.fighter);"
  moves={}
  for k,a in subs.items():
   if k in ['kimuraB','kimura','rnc','armbarT','triangle']:continue
   pos=a['pos'].lower()+('Bot' if a['bot'] else 'Top')
   moves[k]=dict(name=a['title'],kind='sub',acc=.30,cost=8,pose='bottom' if a['bot'] else 'top',hit=['{a} catches {d} in '+('an ' if a['title'][0] in 'AEIOU' else 'a ')+a['title'].lower()+'!'],miss=['{d} slips free of the '+a['title'].lower()+'.'])
   moves[k]['from']=[pos]
  s+='\nObject.assign(MMA.moves,'+json.dumps(moves)+');MMA.moves.rnc.name="Rear naked choke";'
 if n=='engine.js':
  assert 'view:{pos:s.pos' in s,'scoreboard hook missing in engine.js'
  s=(d/'board.js').read_text()+';\n'+s.replace('view:{pos:s.pos','view:{board:BonBoard.totals(s.f),pos:s.pos')
  s=s.replace("  const w=legal(s,i).map(k=>{","  const count=legal(s,i).filter(k=>M.moves[k].kind==='sub').length;const w=legal(s,i).map(k=>{").replace("    v*=O.pull", "    if(m.kind==='sub')v/=Math.max(1,count/(role(s,i)==='guardBot'?2:1))**(2/3);v*=O.pull")

  s=s.replace("who:i,kind,pose,","who:i,kind,pose,action:mv[i],origin:was,")
 if n=='sprites.js':
  s=s.replace("off={guard:-1,side:5,mount:7,back:0}","off={guard:1,side:6,mount:8,back:0}").replace("w/2-d*6,76,d","w/2-(v.pos==='back'?d*6:0),76,-d").replace("v.pos==='side'?77:74","76")
  s=s.replace("acts[T]==='top'","['top','topPunch'].includes(acts[T])")
 if n=='intro.js':s='MMA.voice='+(d/'voice'/'voice.json').read_text()+';\n'+s
 if n=='ui.js':
  s=s.replace("view=e.view;acts=[];", """view=e.view;acts=[];
      if(['grapple','sub'].includes(M.moves[e.action]?.kind)&&['miss','move','big'].includes(e.kind))acts.grab={action:e.action,who:e.who,landed:e.kind!=='miss'&&e.stage!=='stop'};
      if(e.view.sub&&['big','move'].includes(e.kind))acts.grab={action:'pressure',who:e.view.top,landed:true};""")

  s=s.replace('paused=!paused','paused=!paused;M.stop=paused').replace('rush=paused=false','rush=paused=M.stop=false').replace("if(G.opp===save.me)newOpp();","if(G.opp===save.me)newOpp();").replace("const a=by(save.me),b=by(G.opp);","const a=by(save.me),b=by(G.opp);$('switch').hidden=$('slow').hidden=$('freeze').hidden=calm;")
  s=s.replace("$('switch').hidden=$('slow').hidden=$('freeze').hidden=calm;","$('slow').hidden=$('freeze').hidden=false;$('xray').hidden=false;")
  s=s.replace("view=e.view;acts=[];", """const prior=view?.sub;view=e.view;acts=[];
      acts.event={...e,...(e.origin||e.view),method:s.result?.method};
      const attempt=M.moves[e.action]?.kind==='sub'&&['big','miss'].includes(e.kind);
      const lock=view.sub||(attempt?{by:e.who,id:e.action}:prior)
      if(lock&&view.top!=null){
       const phase=e.kind==='end'&&s.result?.method==='Submission'?'finish':attempt?(e.kind==='miss'?'miss':'enter'):view.sub?'lock':'release'
       acts.submission={key:M.moves[lock.id].art||(lock.id==='kimura'&&lock.by!==view.top?'kimuraB':lock.id),title:M.moves[lock.id].art&&M.moves[lock.id].name,pos:view.pos,top:view.top,phase,action:e.action}
      }""")
  hstart=s.index('  for(const i of [0,1])',s.index('function hud(){'))
  s=s[:hstart]+"""  $('hud').innerHTML=fightPanel(s.f,v,s.rounds,lastHudFight===s?lastHudValues:null);
  M.board.update({names:s.f.map(f=>f.name),values:v.board||BonBoard.totals(s.f),round:v.round||1,live:s.round>0});
  lastHudFight=s;lastHudValues=v.f.map(({head,body,legs})=>({head,body,legs}));
  """+s[s.index("$('posn').textContent",hstart):]
  s=s.replace('function hud(){','let lastHudFight,lastHudValues;\nfunction hud(){')
  s=(d/'hud.js').read_text()+';\n'+s
  s=rig+';\n'+s
 return '<script>'+s+'</script>'
h=re.sub('<script src="(.*?)"></script>',script,h)
# Press Start 2P and VT323, both SIL Open Font License, see ringside/fonts
faces=''.join('@font-face{font-family:"%s";font-display:block;src:url(data:font/woff2;base64,%s) format("woff2")}\n'%(n,base64.b64encode((d/'fonts'/f).read_bytes()).decode()) for n,f in (('Bon Block','press-start-2p.woff2'),('Bon Text','vt323.woff2')))
h=h.replace('</body>','<style>'+ (d/'broadcast.css').read_text()+'\n'+(d/'pixel-ui.css').read_text()+'\n'+faces+(d/'eightbit.css').read_text()+'</style></body>')
# A short fingerprint for the dev menu, so it is easy to tell which version a phone is running
h=h.replace('M.BUILD||',repr(hashlib.sha1(h.encode()).hexdigest()[:7])+'||')
Path('sites/bonmma/dist/index.html').write_text(h)

