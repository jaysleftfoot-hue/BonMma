// Demo is open. The career host saves the returned list of fighter IDs.
const DomGuest=(()=>{
 const fighter={id:'dom',name:'Dom',nick:'The Dinner Demolisher',style:'Power wrestler',
  // MMA.ratings('Power wrestler', 88). Change both together, see styles in local/game/data.js
  str:75,pow:95,def:76,spd:75,chin:93,car:82,tdd:92,wre:94,sub:73,
  skin:'#f0a780',hair:'#281d22',ai:{strike:1.1,grapple:1.5,sub:.85}}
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
