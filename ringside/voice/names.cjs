// Every name the announcer needs, for make_voice.py
const path=require('path'),G=path.join(__dirname,'../../local/game/');for(const f of ['data','engine','maker'])require(G+f+'.js');const M=MMA,mk=M.maker,F=new Set,L=new Set,N=new Set;
for(const f of M.roster){const p=f.name.split(' ');if(p.length>1){F.add(p[0]);L.add(p.slice(1).join(' '))}else L.add(p[0]);N.add(f.nick)}
F.add('Dom');L.add('Marioni');N.add('The Dinner Demolisher');N.add('The Prospect');mk.homes.forEach(h=>{h.f.split(' ').forEach(x=>F.add(x));h.l.split(' ').forEach(x=>L.add(x))});mk.nicks.forEach(x=>N.add(x));
process.stdout.write(JSON.stringify({first:[...F],last:[...L],nick:[...N]}))
