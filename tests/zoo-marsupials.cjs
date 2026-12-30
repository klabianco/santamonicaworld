// Exercise the actual Outback rigs and animation callbacks on flat and sloping ground.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {source,prepare}=require('./zoo-roster.cjs')
const ctx=vm.createContext({console:{log:console.log,warn(){}},assert})
vm.runInContext(fs.readFileSync(__dirname+'/../wild-walk/three.js','utf8'),ctx)
const walk=fs.readFileSync(__dirname+'/../wild-walk/walk.js','utf8')
const rig='const data={trees:[]};'+walk.slice(walk.indexOf('function inside('),walk.indexOf('function nearest('))+source().replace('H=()=>0','H=(x,z)=>slope*(x-.55*z)')
vm.runInContext('let slope=0;\n'+rig+'\n'+prepare.toString()+'\n('+check.toString()+')()',ctx)
function check(){
 const models=roster()
 const bounds=m=>new T.Box3().setFromObject(m,true)
 const v=new V()
 function floor(part){
   let min=Infinity
   part.traverse(m=>{
     if(!m.isMesh)return
     const position=m.geometry.attributes.position
     for(let i=0;i<position.count;i++){
       v.fromBufferAttribute(position,i).applyMatrix4(m.matrixWorld)
       min=Math.min(min,v.y-H(v.x,v.z))
     }
   })
   return min
 }
 for(const name of ['Wombat','Tasmanian devil']){
   const wombat=name==='Wombat',life=wombat?wombatLife:devilLife
   const g=prepare(models[name]),u=g.userData,body=g.children.find(m=>m.isMesh)
   g.rotation.order='YXZ'
   g.updateWorldMatrix(true,true)
   const rump=bounds(body).min.z,length=bounds(u.head).max.z-rump
   // https://animals.sandiegozoo.org/animals/wombat gives about 76 cm.
   // https://animals.sandiegozoo.org/animals/tasmanian-devil separates the 24-26 cm tail.
   if(wombat)assert(Math.abs(length-.76)<.04)
   else{
     const tail=rump-bounds(u.tail).min.z
     assert(length>=.57&&length<=.65&&tail>=.24&&tail<=.26)
   }
   let worst=0,highest=0
   for(slope of [0,.115]){
     g.position.set(0,0,0)
     g.rotation.set(0,0,0)
     Object.assign(u,{dn:100,wo:0,ww:null,wd:0,sk:0,sun:0})
     function update(t,mode){
       life(g,t,.05,mode)
       g.updateWorldMatrix(true,true)
       const gaps=u.legs.map(floor)
       worst=Math.min(worst,...gaps,floor(body),floor(u.head))
       assert(worst>-.002,name+' below terrain '+worst+' at '+t)
       assert(gaps.filter(v=>Math.abs(v)<.002).length>=2,name+' missing support '+gaps)
       return gaps
     }
     for(let i=0;i<=48;i++){
       const a=i*tau/48
       g.rotation.y=a
       g.position.x=.7*S(a)
       g.position.z=.7*C(a)
       u.legs.forEach((l,j)=>l.rotation.x=(wombat?.5:.6)*(j===0||j===3?1:-1)*S(2*a))
       highest=Math.max(highest,...update(i*.05,'walk'))
     }
     assert(highest>.008&&highest<.016)
     if(wombat)Object.assign(u,{ww:'flop',wd:2})
     else u.sun=2
     for(let i=0;i<=52;i++){
       const gaps=update(i*.05,'look')
       assert(Math.max(...gaps)<.002)
       if(i===23){
         assert(Math.abs(floor(body))<.002)
         if(wombat)assert(u.legs[0].rotation.z<0&&u.legs[1].rotation.z>0)
       }
     }
     assert(Math.min(...u.legs.map(floor))>-.002&&floor(body)>.02)
     if(wombat){
       Object.assign(u,{ww:'dig',wd:4})
       const raised=new Set()
       for(let i=0;i<=86;i++){
         const gaps=update(i*.05,'look')
         if(gaps[u.wside]>.015)raised.add(u.wside)
         assert(gaps[1-u.wside]<.002&&gaps[2]<.002&&gaps[3]<.002)
       }
       assert.equal(raised.size,2)
       assert(!u.dirt.visible)
     }else{
       u.dy=2.2
       for(let i=0;i<50;i++){
         update(i*.05,'look')
         if(i===21)assert(u.jaw.rotation.x>1)
       }
       assert(u.jaw.rotation.x<.001)
     }
   }
   slope=0
   console.log(name,{length,minimumClearance:worst,walkingPawLift:highest})
 }
 // The devils' face-off: noses close but apart, ears flushed, up on planted hind paws, and back to normal afterwards.
 const devils=[0,1].map(i=>{const g=prepare(models['Tasmanian devil']);g.rotation.order='YXZ';g.position.set(182+i*3,0,-6.5-i);return g})
 const pair=devilPair(),brains=devils.map(g=>pair(g,(a,t,dt)=>devilLife(g,t,dt,'look')))
 devils[0].userData.sun=60
 let stood=0,gaped=0,red=0,jump=0,low=9,near=9,t=0,seen=0
 const last=devils.map(g=>g.position.clone())
 for(let i=0;i<60*900;i++){
   t+=1/60
   brains.forEach((b,j)=>b({seed:j},t,1/60))
   devils.forEach((g,j)=>{jump=Math.max(jump,g.position.distanceTo(last[j]));last[j].copy(g.position);red=Math.max(red,g.userData.flush||0)})
   const up=devils.every(g=>g.rotation.x<-.8)
   if(up&&!seen)stood++
   seen=up
   if(devils[0].userData.flush>.5&&i%6===0){
     devils.forEach(g=>g.updateWorldMatrix(true,true))
     low=Math.min(low,...devils.map(floor))
     if(devils.every(g=>g.userData.jaw.rotation.x>1)&&!up)gaped++
     if(!up)near=Math.min(near,devils[0].userData.head.getWorldPosition(new V()).distanceTo(devils[1].userData.head.getWorldPosition(new V())))
   }
 }
 console.log('devil face-off',{stood,gaped,red,jump,low,near})
 assert(stood>0&&gaped>0&&red>.99)
 assert(jump<.04,'a devil jumps '+jump)
 assert(low>-.012,'a devil sinks '+low)
 // The shared meal: from opposite ends, paws planted, tugging and screaming, until one gives way.
 const ribs=devilRibs(DEVIL_MEAL.x,DEVIL_MEAL.z,DEVIL_MEAL.n),eaters=[[179.5,-6.5],[189.5,-4.5]].map(([x,z])=>{const g=devilActor(x,z,0);g.rotation.order='YXZ';return g})
 const table=devilPair(ribs),feed=eaters.map(g=>table(g,roamer(g,DEVIL_YARD,{speed:1,leg:.16,swing:.6,space:.8,bob:.03,graze:.4,pause:[1,5],turn:3,atGoal:devilHold,extra:devilLife}))),rack=ribs.userData
 const m={waits:[],since:0,meals:0,tug:0,row:0,left:0,jump:0,head:0,slip:0,low:9,rib:9,noses:9,over:0,bite:[9,0]},was=eaters.map(g=>g.position.clone()),hd=eaters.map(g=>g.userData.head.rotation.x),q=new V(),paws=[];let meet=null,part=''
 for(let i=0;i<60*1500;i++){t+=1/60;feed.forEach((b,j)=>b({seed:j},t,1/60))
   const s=table.pair[0].sp||table.pair[1].sp,meal=s?.meal?s:null
   m.since+=1/60;if(meal&&meal!==meet){m.meals++;m.waits.push(Math.round(m.since));m.since=0}if(meet&&!meal&&meet.k>meet.end)m.over++;meet=meal
   if(meal&&meal.part!==part){part=meal.part;if(part in m)m[part]++}
   const dine=meal&&table.pair.every(w=>w.sp===meal&&w.stage===2&&!w.to)
   eaters.forEach((g,j)=>{const u=g.userData;m.jump=Math.max(m.jump,g.position.distanceTo(was[j]));was[j].copy(g.position);m.head=Math.max(m.head,Math.abs(u.head.rotation.x-hd[j]));hd[j]=u.head.rotation.x
     // How far each forepaw slides while the body rocks.
     if(dine&&meal.k>1.5){const l=u.legs[0],f=-Math.sin(l.rotation.x)*.16*g.scale.x,e=table.pair[j].e,X=(g.position.x-rack.at[0])*rack.n[0]+(g.position.z-rack.at[1])*rack.n[1]-e*f;if(paws[j]!=null)m.slip=Math.max(m.slip,Math.abs(X-paws[j]));paws[j]=X}else paws[j]=null})
   if(dine&&i%9===0){eaters.forEach(g=>g.updateWorldMatrix(true,true));ribs.updateWorldMatrix(true,true);m.low=Math.min(m.low,...eaters.map(floor));m.rib=Math.min(m.rib,floor(ribs))
     m.noses=Math.min(m.noses,eaters[0].userData.head.getWorldPosition(q).distanceTo(eaters[1].userData.head.getWorldPosition(new V())))
     if(meal.part==='tug'&&meal.pk>1)eaters.forEach((g,j)=>{const tip=g.userData.head.localToWorld(new V(0,-.05,.25)),end=ribs.localToWorld(new V(0,.034,table.pair[j].e*.16));const d=tip.distanceTo(end);m.bite=[Math.min(m.bite[0],d),Math.max(m.bite[1],d)]})}
 }
 console.log('devils\' meal',m,'meat left',rack.left.toFixed(2))
 assert(m.meals>2&&m.over>=m.meals-1&&m.tug>=m.meals&&m.row>=m.meals,'they share meals')
 assert(m.jump<.04&&m.head<.09&&m.slip<.004,'smooth, with planted paws');assert(m.low>-.012&&m.rib>-.02,'nothing sinks')
 assert(m.bite[1]<.07&&m.noses>.45,'both grip the ends, heads apart')
}
