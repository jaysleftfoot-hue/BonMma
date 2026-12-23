// Demo is open. The career host saves the returned list of fighter IDs.
const DomGuest=(()=>{
 const fighter={id:'dom',name:'Dom',nick:'The Dinner Demolisher',style:'Power wrestler',
  str:74,pow:87,wre:83,sub:68,def:68,chin:85,car:71,spd:64,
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
