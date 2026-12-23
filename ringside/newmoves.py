"""Career moves: extra punches, kicks and takedowns. Runs inside exchanges.py and uses its helpers.
Each key is (time 0-20, [attacker pose, x, defender pose, x]). Contact is at 8 unless noted in constraints.HITS."""
def flip(q):
 if isinstance(q,dict):return {k:flip(v) for k,v in q.items()}
 return [flip(v) for v in q] if isinstance(q[0],list) else [-q[0],q[1]]
guard=dict(a=[[2,-26],[8,-35]],b=[[5,-26],[10,-32]])
snap=mod(S,h=[-6,-40],n=[-3,-32],a=[[-7,-25],[-1,-30]],b=[[4,-25],[7,-31]])     # head knocked back
lift=mod(S,h=[-5,-42],n=[-2,-34],a=[[-7,-27],[-2,-32]],b=[[3,-26],[6,-31]])      # chin lifted
fold=mod(S,h=[8,-32],n=[3,-27],p=[-3,-17],a=[[1,-19],[7,-21]],b=[[7,-19],[11,-23]])   # folded at the body
spin=mod(flip(S),h=[-4,-40],n=[-1,-33],c=[[-5,-10],[-8,0]],d=[[6,-10],[7,0]])     # back turned
def air(src,up,**kw):
 q=shift(src,0,-up);q["p"]=[src["p"][0],src["p"][1]-up]
 for k in 'cd':q[k]=[[x,y-up] for x,y in src[k]]
 return mod(q,**kw)
def strike(n,load,hit,x,recoil,back=None):
 clip(n,[(0,idle),(5,change(idle,load)),(8,change(idle,hit,x=x)),(10,change(idle,hit,recoil,x=x)),(15,change(idle,back or load,recoil)),(20,idle)])
# Punches
strike('uppercut',mod(S,h=[5,-35],n=[1,-29],p=[-2,-16],a=[[-4,-21],[3,-18]]),mod(S,h=[4,-42],n=[5,-35],p=[1,-19],a=[[13,-28],[18,-37]],b=[[9,-26],[11,-34]]),-9,lift)
strike('overhand',mod(S,h=[0,-39],n=[-3,-32],a=[[-11,-36],[-5,-43]]),mod(S,h=[9,-34],n=[8,-28],p=[1,-17],a=[[15,-37],[23,-38]],b=[[7,-22],[12,-29]]),-11,mod(snap,h=[-3,-38]))
strike('liver',mod(S,h=[3,-37],n=[0,-31],p=[-2,-17],b=[[2,-22],[4,-20]]),mod(S,h=[7,-34],n=[6,-28],p=[1,-16],b=[[15,-23],[21,-27]],a=[[3,-22],[9,-31]]),-11,fold)
strike('backfist',spin,mod(S,h=[2,-40],n=[2,-33],b=[[12,-35],[23,-39]],a=[[-7,-27],[-9,-20]]),-11,snap,S)
sup=air(S,5,h=[8,-43],n=[7,-37],a=[[16,-38],[25,-40]],b=[[8,-29],[12,-36]],c=[[-9,-18],[-19,-15]],d=[[6,-16],[4,-7]])
clip('superman',[(0,idle),(4,change(idle,mod(dip,a=[[-4,-24],[2,-28]]))),(8,change(idle,sup,x=-11)),(10,change(idle,sup,snap,x=-10)),(14,change(idle,shift(S,3,2),snap,x=-12)),(20,idle)])
jabbed=mod(S,h=[5,-40],n=[4,-33],b=[[15,-34],[24,-37]]);crossed=mod(S,h=[8,-39],n=[7,-33],a=[[14,-34],[24,-37]],b=[[6,-26],[12,-33]])
clip('onetwo',[(0,idle),(4,change(idle,jabbed,x=-14)),(6,change(idle,S,combo(S),x=-13)),(10,change(idle,crossed,combo(S),x=-12)),(12,change(idle,crossed,snap,x=-12)),(20,idle)])
# Kicks
strike('teep',mod(S,h=[-2,-41],n=[-3,-33],d=[[8,-27],[11,-16]],**guard),mod(S,h=[-9,-39],n=[-7,-32],p=[1,-20],d=[[11,-27],[23,-27]],a=[[-4,-26],[2,-33]],b=[[0,-26],[5,-32]]),-13,mod(fold,h=[9,-34]))
strike('calfkick',mod(S,h=[1,-40],n=[-1,-33],c=[[-6,-10],[-12,0]]),mod(S,h=[-4,-40],n=[-3,-33],p=[2,-19],c=[[11,-12],[21,-5]],d=[[4,-10],[4,0]],a=[[-9,-26],[-7,-18]],b=[[4,-26],[9,-34]]),-11,mod(S,h=[5,-38],n=[2,-31],d=[[3,-12],[-2,-5]]))
strike('spinkick',spin,mod(S,h=[-14,-33],n=[-9,-28],p=[1,-20],d=[[12,-25],[24,-27]],a=[[-13,-20],[-8,-24]],b=[[-12,-19],[-6,-21]]),-13,fold,mod(S,h=[-3,-39],n=[-3,-32]))
strike('wheelkick',spin,mod(S,h=[-16,-28],n=[-11,-25],p=[1,-20],d=[[9,-30],[20,-37]],a=[[-15,-17],[-10,-20]],b=[[-12,-16],[-6,-18]]),-10,mod(snap,h=[-8,-38]),mod(S,h=[-3,-39],n=[-3,-32]))
knee=air(S,6,h=[4,-46],n=[3,-39],p=[2,-26],d=[[13,-32],[9,-21]],c=[[-5,-17],[-12,-12]],a=[[8,-36],[14,-41]],b=[[9,-37],[16,-39]])
clip('flyknee',[(0,idle),(4,change(idle,dip,x=-14)),(8,change(idle,knee,mod(S,h=[7,-35],n=[3,-30]),x=-8)),(10,change(idle,knee,snap,x=-7)),(15,change(idle,shift(S,2,2),snap,x=-11)),(20,idle)])
clip('questionkick',[(0,idle),(4,change(idle,mod(S,h=[-1,-41],n=[-2,-33],d=[[10,-20],[16,-11]]))),(6,change(idle,mod(S,h=[-6,-39],n=[-5,-32],d=[[10,-27],[13,-22]]),mod(S,b=[[7,-24],[11,-22]]))),(8,change(idle,mod(S,h=[-11,-35],n=[-8,-30],p=[1,-20],d=[[9,-30],[20,-38]],a=[[-9,-22],[-5,-27]],b=[[-2,-24],[4,-29]]),mod(S,b=[[7,-24],[11,-22]]),x=-11)),(10,change(idle,mod(S,h=[-11,-35],n=[-8,-30],p=[1,-20],d=[[9,-30],[20,-38]],a=[[-9,-22],[-5,-27]],b=[[-2,-24],[4,-29]]),snap,x=-11)),(15,change(idle,mod(S,h=[-1,-41],n=[-2,-33],d=[[9,-20],[11,-9]]),snap)),(20,idle)])
# Takedowns. All finish in the same top positions as the originals.
hop=mod(S,h=[-1,-40],n=[-1,-33],d=[[8,-18],[14,-13]],a=[[5,-26],[12,-26]],b=[[7,-27],[14,-28]])
grab1=mod(clasp,h=[12,-25],n=[7,-20],p=[-4,-14],a=[[11,-13],[17,-14]],b=[[13,-15],[18,-17]])
rise1=mod(S,h=[5,-37],n=[2,-31],p=[-3,-18],a=[[6,-20],[14,-19]],b=[[9,-22],[16,-21]])
clip('single',[(0,idle),(4,[dip,-16,S,15]),(7,[grab1,-13,hop,11]),(11,[rise1,-12,mod(tilt,d=[[9,-20],[17,-19]]),10]),(14,[drive,-8,sit,7]),(17,[low,-5,fall,2]),(20,top)],lambda t:'leg' if t>17 else None)
clip('blast',[(0,idle),(3,[dip,-15,S,15]),(6,[shot,-12,frame,11]),(9,[drive,-4,tilt,12]),(12,[drive,1,sit,14]),(15,[land,3,fall,8]),(20,cross)])
pickup=mod(clasp,h=[14,-17],n=[9,-15],p=[-3,-12],a=[[14,-7],[20,-5]],b=[[15,-13],[20,-20]])
clip('anklepick',[(0,idle),(5,[pickup,-14,S,14]),(8,[pickup,-13,mod(tilt,h=[-5,-38],n=[-3,-31],d=[[9,-13],[14,-6]]),12]),(12,[drive,-8,sit,8]),(16,[low,-5,fall,2]),(20,top)],lambda t:'leg' if t>17 else None)
held=mod(S,h=[-16,-39],n=[-11,-37],p=[0,-33],a=[[-7,-31],[0,-30]],b=[[-6,-34],[2,-34]],c=[[7,-27],[13,-20]],d=[[8,-31],[16,-26]])
arch=mod(S,h=[-10,-35],n=[-6,-30],p=[3,-18],a=[[2,-31],[9,-33]],b=[[4,-29],[12,-30]],c=[[-3,-9],[-7,0]],d=[[9,-10],[8,0]])
hoist=mod(S,h=[1,-38],n=[1,-31],p=[-1,-18],a=[[8,-28],[13,-33]],b=[[9,-26],[15,-29]])
waist=mod(dip,h=[8,-30],n=[5,-24],p=[-3,-15],a=[[11,-19],[18,-20]],b=[[13,-22],[19,-24]])
clip('suplex',[(0,start),(4,[waist,-9,C,9]),(8,[hoist,-7,shift(held,0,2),5]),(11,[arch,-7,shift(held,0,-4),1]),(14,[drive,-6,mod(fall,h=[-19,-20],n=[-13,-17],p=[0,-12]),4]),(17,[land,-2,F,1]),(20,cross)])
clip('slam',[(0,start),(4,[waist,-10,C,9]),(8,[hoist,-8,held,6]),(11,[hoist,-6,held,7]),(14,[drive,-3,mod(fall,p=[-1,-8]),7]),(17,[land,1,F,2]),(20,cross)])
turned=mod(flip(C),h=[-7,-37],n=[-3,-31],a=[[4,-27],[9,-31]],b=[[6,-28],[11,-32]])
bent=mod(flip(C),h=[-13,-27],n=[-8,-24],p=[1,-17],a=[[1,-26],[7,-29]],b=[[2,-24],[8,-26]])
clip('hiptoss',[(0,start),(5,[turned,-6,mod(C,h=[8,-37]),9]),(9,[bent,-5,mod(held,h=[-10,-41],n=[-6,-37],p=[2,-30]),4]),(13,[drive,-6,mod(fall,h=[-19,-18],n=[-13,-15],p=[0,-9]),6]),(17,[land,0,F,1]),(20,cross)])
# CORE STRIKES. Big wind-up, full extension, a held contact and a knockback, so each one reads at a glance.
def core(n,load,hit,x,recoil,push=20,settle=None,at=8,load2=None):
 clip(n,[(0,idle),(4,change(idle,load)),(6,change(idle,load2 or load)),(at,change(idle,hit,x=x)),(at+2,change(idle,hit,recoil,x=x,y=push-1)),(at+4,change(idle,hit,recoil,x=x,y=push)),(at+8,change(idle,settle or load,recoil,y=push-2)),(20,idle)])
core('jab',mod(S,h=[1,-39],n=[-1,-32],b=[[4,-25],[8,-31]]),mod(S,h=[7,-39],n=[5,-33],b=[[16,-34],[27,-37]],a=[[1,-25],[8,-33]]),-13,mod(snap,h=[-3,-41],n=[-1,-33]),18,S)
core('cross',mod(S,h=[-3,-38],n=[-5,-32],a=[[-13,-27],[-8,-35]],b=[[5,-28],[11,-35]]),mod(S,h=[12,-37],n=[9,-31],p=[2,-18],a=[[18,-34],[28,-37]],b=[[7,-22],[12,-30]]),-12,mod(snap,h=[-8,-39],n=[-4,-32]),21,S)
core('uppercut',mod(S,h=[7,-30],n=[2,-25],p=[-2,-15],a=[[-5,-17],[2,-12]],b=[[8,-22],[12,-29]]),mod(S,h=[2,-44],n=[4,-36],p=[2,-20],a=[[12,-31],[16,-42]],b=[[8,-25],[9,-33]],c=[[-4,-11],[-9,-2]]),-8,mod(S,h=[-8,-42],n=[-4,-34],a=[[-9,-26],[-5,-30]],b=[[2,-25],[4,-29]]),20,S)
core('overhand',mod(S,h=[-1,-39],n=[-4,-32],a=[[-12,-38],[-6,-46]],b=[[5,-26],[10,-33]]),mod(S,h=[11,-31],n=[9,-26],p=[1,-16],a=[[17,-36],[25,-36]],b=[[8,-19],[13,-26]]),-11,mod(snap,h=[-5,-35],n=[-4,-29],p=[-1,-18]),20,S,load2=mod(S,h=[3,-38],n=[1,-31],a=[[-3,-42],[6,-47]],b=[[7,-24],[11,-32]]))
lowk=mod(S,h=[-6,-39],n=[-5,-32],p=[2,-19],c=[[11,-17],[22,-13]],d=[[4,-10],[4,0]],a=[[-13,-25],[-15,-16]],b=[[3,-26],[8,-34]])
core('legkick',mod(S,h=[1,-39],n=[-1,-32],c=[[-7,-10],[-14,0]],a=[[1,-26],[8,-33]]),lowk,-11,mod(S,h=[6,-36],n=[3,-30],p=[-2,-17],d=[[1,-10],[7,-3]],a=[[0,-24],[6,-27]]),17,mod(S,h=[-1,-40],n=[-2,-33]),load2=mod(S,h=[-2,-40],n=[-3,-33],p=[1,-19],c=[[4,-14],[0,-4]],a=[[-8,-26],[-6,-19]]))
highk=mod(S,h=[-14,-33],n=[-10,-28],p=[1,-20],c=[[10,-30],[21,-39]],d=[[4,-10],[4,0]],a=[[-16,-20],[-20,-13]],b=[[-4,-23],[1,-30]])
core('headkick',mod(S,h=[1,-39],n=[-1,-32],c=[[-7,-10],[-14,0]],a=[[1,-26],[8,-33]]),highk,-10,mod(snap,h=[-10,-37],n=[-6,-31],a=[[-10,-22],[-8,-17]],b=[[1,-22],[3,-18]]),21,mod(S,h=[-6,-38],n=[-5,-31],c=[[8,-24],[7,-12]]),load2=mod(S,h=[-8,-37],n=[-6,-30],p=[1,-20],c=[[8,-28],[6,-17]],a=[[-12,-22],[-12,-14]]))
# COMBINATIONS, made only of the four punches
def poseOf(n):return {k:deepcopy(v) for k,v in pieces[data[n][19][0]][0].items()}
J,X,U,O=[poseOf(k) for k in ('jab','cross','uppercut','overhand')]
dipU=mod(S,h=[7,-30],n=[2,-25],p=[-2,-15],a=[[-5,-17],[2,-12]],b=[[8,-22],[12,-29]]);cockO=mod(S,h=[0,-39],n=[-3,-32],a=[[-9,-40],[-1,-47]],b=[[6,-25],[10,-33]])
small=mod(snap,h=[-2,-41],n=[-1,-33])
clip('onetwo',[(0,idle),(3,change(idle,J,x=-14)),(5,change(idle,J,small,x=-14,y=17)),(7,change(idle,mod(S,h=[-3,-38],n=[-5,-32],a=[[-13,-27],[-8,-35]]),small,x=-14,y=17)),(10,change(idle,X,small,x=-11,y=18)),(12,change(idle,X,mod(snap,h=[-8,-39],n=[-4,-32]),x=-11,y=21)),(16,change(idle,S,snap,y=19)),(20,idle)])
clip('crossupper',[(0,idle),(2,change(idle,mod(S,h=[-3,-38],n=[-5,-32],a=[[-13,-27],[-8,-35]]))),(5,change(idle,X,small,x=-12,y=17)),(8,change(idle,dipU,mod(fold,h=[4,-36]),x=-12,y=17)),(11,change(idle,U,mod(fold,h=[4,-37]),x=-6,y=17)),(13,change(idle,U,mod(S,h=[-8,-42],n=[-4,-34],a=[[-9,-26],[-5,-30]],b=[[2,-25],[4,-29]]),x=-6,y=21)),(17,change(idle,S,snap,x=-12,y=19)),(20,idle)])
clip('jabover',[(0,idle),(3,change(idle,J,x=-14)),(5,change(idle,J,small,x=-14,y=17)),(8,change(idle,cockO,mod(S,b=[[4,-26],[7,-33]]),x=-13,y=17)),(11,change(idle,O,mod(S,b=[[4,-26],[7,-33]]),x=-9,y=17)),(13,change(idle,O,mod(snap,h=[-5,-35],n=[-4,-29]),x=-9,y=20)),(17,change(idle,S,snap,x=-12,y=18)),(20,idle)])
# BODY VERSIONS. The engine picks head or body for every punch; the fighter drops his level and the other one folds.
low1=dict(a=[[2,-20],[9,-28]],b=[[7,-20],[12,-27]])
wince=mod(S,h=[5,-36],n=[1,-30],p=[-3,-18],a=[[1,-22],[7,-25]],b=[[6,-22],[10,-27]])
core('jab-body',mod(S,h=[4,-34],n=[1,-28],p=[-1,-16],b=[[6,-21],[10,-26]],a=[[-3,-21],[5,-28]]),mod(S,h=[8,-32],n=[6,-26],p=[0,-15],b=[[16,-25],[27,-24]],a=low1['a']),-13,wince,17,mod(S,h=[3,-36],n=[0,-30],p=[-1,-17]))
core('cross-body',mod(S,h=[0,-33],n=[-3,-27],p=[-1,-16],a=[[-12,-23],[-7,-29]],b=[[5,-22],[11,-28]]),mod(S,h=[13,-30],n=[10,-25],p=[2,-15],a=[[19,-25],[28,-24]],b=[[8,-17],[13,-24]]),-12,fold,20,mod(S,h=[3,-36],n=[0,-30],p=[-1,-17]))
core('uppercut-body',mod(S,h=[6,-29],n=[1,-24],p=[-2,-14],a=[[-7,-17],[-1,-11]],b=[[8,-21],[12,-28]]),mod(S,h=[6,-35],n=[5,-29],p=[1,-17],a=[[10,-18],[18,-24]],b=[[9,-22],[13,-30]]),-8,mod(fold,h=[10,-33],n=[4,-28],p=[-4,-19]),19,mod(S,h=[3,-36],n=[0,-30],p=[-1,-17]))
bodyO=mod(S,h=[12,-28],n=[9,-24],p=[1,-15],a=[[17,-29],[26,-24]],b=[[8,-17],[13,-24]])
core('overhand-body',mod(S,h=[-1,-39],n=[-4,-32],a=[[-12,-38],[-6,-46]],b=[[5,-26],[10,-33]]),bodyO,-11,fold,20,mod(S,h=[3,-36],n=[0,-30],p=[-1,-17]),load2=mod(S,h=[3,-37],n=[1,-30],a=[[-3,-41],[6,-45]],b=[[7,-23],[11,-31]]))
XB,UB,OB=[poseOf(k+'-body') for k in ('cross','uppercut','overhand')]
clip('onetwo-body',[(0,idle),(3,change(idle,J,x=-14)),(5,change(idle,J,small,x=-14,y=17)),(7,change(idle,mod(S,h=[0,-33],n=[-3,-27],p=[-1,-16],a=[[-12,-23],[-7,-29]]),small,x=-14,y=17)),(10,change(idle,XB,small,x=-11,y=17)),(12,change(idle,XB,fold,x=-11,y=20)),(16,change(idle,S,wince,y=18)),(20,idle)])
clip('crossupper-body',[(0,idle),(2,change(idle,mod(S,h=[-3,-38],n=[-5,-32],a=[[-13,-27],[-8,-35]]))),(5,change(idle,X,small,x=-12,y=17)),(8,change(idle,dipU,small,x=-12,y=17)),(11,change(idle,UB,small,x=-7,y=17)),(13,change(idle,UB,mod(fold,h=[10,-33],n=[4,-28],p=[-4,-19]),x=-7,y=20)),(17,change(idle,S,wince,x=-12,y=18)),(20,idle)])
clip('jabover-body',[(0,idle),(3,change(idle,J,x=-14)),(5,change(idle,J,small,x=-14,y=17)),(8,change(idle,cockO,small,x=-13,y=17)),(11,change(idle,OB,small,x=-9,y=17)),(13,change(idle,OB,fold,x=-9,y=20)),(17,change(idle,S,wince,x=-12,y=18)),(20,idle)])
