// Demo is open. The career host saves the returned list of fighter IDs.
const DomGuest=(()=>{
 const fighter={id:'dom',name:'Dom Marioni',nick:'The Dinner Demolisher',style:'Power wrestler',spec:'Wrestling',tag:'Power wrestler',
  // MMA.ratings('Power wrestler', 95). Change both together, see styles in local/game/data.js
  psp:84,ppw:99,ksp:76,kpw:91,def:86,chin:99,car:92,tdd:99,tsp:98,tpw:99,sub:83,gof:99,gdf:95,
  skin:'#f0a780',hair:'#281d22',ai:{strike:1.1,grapple:1.5,sub:.85},tend:{clinch:78,power:82},kit:['uppower','overdrop','suplex','blast','slam'],sigs:['slam'],sigName:'Dinner Is Served',hidden:{iq:68,agg:76,fat:62}}
 function available(mode,unlocked=[]){return mode==='demo'||unlocked.includes('dom')}
 function afterFight({mode,unlocked=[],fight,playerCorner}){
  if(mode!=='career'||![0,1].includes(playerCorner)||fight?.phase!=='over'||
     fight.f?.[1-playerCorner]?.id!=='dom'||fight.result?.winner!==playerCorner||
     unlocked.includes('dom'))return unlocked
  return [...unlocked,'dom']
 }
 return {fighter,available,afterFight}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=DomGuest
