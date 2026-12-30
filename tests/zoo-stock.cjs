// Exercise the baked, scaled meshes with the same leg amplitudes as the zoo.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {source,prepare}=require('./zoo-roster.cjs')
const ctx=vm.createContext({console:{log:console.log,warn(){}},assert})
vm.runInContext(fs.readFileSync(__dirname+'/../wild-walk/three.js','utf8'),ctx)
const read=name=>fs.readFileSync(__dirname+'/../wild-walk/'+name+'.js','utf8')
const walk=read('walk'),yard=read('habitats/giraffe-yard')
const terrain=walk.slice(walk.indexOf('function inside('),walk.indexOf('function nearest('))+
 yard.slice(yard.indexOf('function giraffeSandMound('),yard.indexOf('AREA_HOOKS.push([68.5'))
vm.runInContext(source()+'\n'+terrain+'\n'+prepare.toString()+'\n('+check.toString()+')()',ctx)
function check(){
 const models=roster()
 const bounds=g=>{g.updateWorldMatrix(true,true);return new T.Box3().setFromObject(g,true)}
 const heights={}
 for(const [name,swing] of [['Nubian ibex',.45],['Female ibex',.45],['Chacoan peccary',.55],
     ['Visayan warty pig',.55],['Eland',.32],['Plains gazelle',.32],['Soemmerring’s gazelle',.32],
     ['Malayan tapir',.4],['Rock hyrax',.45],['Dromedary',.38]]){
   const g=prepare(models[name]),legs=g.userData.legs
   g.rotation.order='YXZ'
   heights[name]=bounds(g).max.y
   let error=0
   for(let i=0;i<=48;i++){
     const a=swing*S(i*tau/48)
     legs.forEach((l,j)=>l.rotation.x=(name==='Dromedary'?j%2:j===0||j===3)?a:-a)
     plantStockFeet(g,H)
     error=Math.max(error,Math.abs(bounds(g).min.y))
   }
   assert(error<.001,name+' contact error '+error)
   console.log(name,'maximum vertical gap or penetration (mm)',(error*1000).toFixed(2))
   if(name==='Dromedary'){
     g.userData.kush=10
     for(let i=1;i<=220;i++){
       camelLife(g,i*.05,.05,'look')
       assert(Math.abs(bounds(g).min.y)<.001,'camel ground contact '+i)
       if(i===92){
         assert.equal(g.userData.kk,1)
         assert(bounds(g).max.y<1.7)
         assert(legs[0].userData.shin.rotation.x>2.6&&legs[3].userData.shin.rotation.x< -2.6)
       }
     }
     assert.equal(g.userData.kk,0)
     assert(Math.abs(g.position.y)<.001)
   }
 }
 for(const name of ['Nubian ibex','Female ibex','Klipspringer']){
   const g=prepare(models[name])
   g.position.y=1.34
   g.rotation.order='YXZ'
   for(let i=0;i<=80;i++){
     rockRest(g,Math.min(1,i/30,(80-i)/30))
     assert(Math.abs(bounds(g).min.y-1.34)<.001,name+' rock rest '+i)
   }
   if(name==='Klipspringer')continue
   g.position.y=0
   const a={ic:5,in:true}
   for(let i=0;i<85;i++){
     const u=g.userData
     for(const leg of u.legs)leg.rotation.x*=.75
     if(!u.ibexLie)plantStockFeet(g,H)
     ibexRest(g,i*.05,.05,i<54?'look':'rise',a)
     assert(Math.abs(bounds(g).min.y)<.001,name+' midday rest '+i)
   }
 }
 // Standing up to browse: hind soles on the ground, lips at the twigs, no jumps, and back on four feet.
 for(const [k,name] of ['Nubian ibex','Female ibex'].entries()){
   const g=prepare(models[name]),u=g.userData,[x,z,s]=IBEX_TREE.stands[k],soles=()=>u.legs.map(l=>bounds(l).min.y)
   assert(Math.abs(g.scale.x-s)<1e-6,'the stand is made for this ibex')
   assert(Math.hypot(x-IBEX_TREE.x,z-IBEX_TREE.z)>1.2)
   g.rotation.order='YXZ';g.position.set(x+.2,0,z-.2);g.rotation.y=ibexFace([x,z])+.8
   u.rear={k:0,dur:10,stand:[x,z]}
   let was=null,high=0,n=0
   for(;u.rear&&n<1500;n++){
     const up=u.rear.up,at=u.rear.k
     ibexBrowse(g,1/60)
     g.updateMatrixWorld(true)
     const lip=u.head.localToWorld(new V(0,.165,.4)),feet=soles()
     assert(Math.abs(Math.min(...feet))<.004,name+' feet '+n+' '+feet)
     if(up)assert(Math.max(feet[2],feet[3])<.004,name+' hind feet '+feet)
     if(was)assert(lip.distanceTo(was)<.075,name+' jumps '+lip.distanceTo(was)+' at '+n)
     was=lip
     if(up&&at>2&&at<8){high++
       const f=ibexFace([x,z]),reach=(lip.x-x)*Math.sin(f)+(lip.z-z)*Math.cos(f)
       assert(Math.abs(reach-IBEX_LIPS[0]*s)<.09&&Math.abs(lip.y-IBEX_LIPS[1]*s)<.05,name+' lips '+reach+' '+lip.y)
       assert(Math.min(feet[0],feet[1])>.3)}
   }
   assert(high>300&&!u.rear&&u.browseDue>=40,'it ate, came down and will wait')
   assert(Math.max(...soles())<.004&&Math.abs(u.body.rotation.x)<1e-9)
 }
 for(let i=0;i<2;i++){
   assert.equal(camelActor(0,0,0,true).userData.male,true)
   assert.equal(camelActor(0,0,0,false).userData.male,false)
 }
 assert(heights['Female ibex']<heights['Nubian ibex'])
 // Adult dimensions exclude horns and tail.
 // https://www.ultimateungulate.com/Artiodactyla/Nanger_soemmerringii.html
 const gazelle=prepare(models['Soemmerring’s gazelle']),u=gazelle.userData
 const torso=bounds(u.body.children.find(m=>m.isMesh)),neck=u.head.children.find(m=>m.isMesh)
 const length=bounds(neck).max.z-torso.min.z
 assert(torso.max.y>=.81&&torso.max.y<=.9&&length>=1.25&&length<=1.50)
 giraffeSandMound()
 assert(yardGround(68.5,85.5)>.5)
 // Measure clearances at real vertices against the mound's height sampler.
 // Each head vertex is in the neck pivot frame before animation.
 const v=new V(),positions=neck.geometry.attributes.position
 let muzzleMin=Infinity,muzzleMax=-Infinity,hornMin=Infinity,footError=0
 for(const z of [80,84,85.5,87])for(let i=0;i<8;i++){
   gazelle.position.set(68.5,0,z)
   gazelle.rotation.set(0,i*pi/4,0,'YXZ')
   plantStockFeet(gazelle,yardGround)
   gazelleGround(gazelle)
   for(let j=0;j<=8;j++){
     u.head.rotation.x=1.9*j/8
     gazelle.updateWorldMatrix(true,true)
     let muzzle=Infinity
     for(let k=0;k<positions.count;k++){
       v.fromBufferAttribute(positions,k)
       const horn=v.y>.91
       if(!horn&&v.z<.95)continue
       v.applyMatrix4(neck.matrixWorld)
       const gap=v.y-yardGround(v.x,v.z)
       if(horn)hornMin=Math.min(hornMin,gap)
       else muzzle=Math.min(muzzle,gap)
     }
     muzzleMin=Math.min(muzzleMin,muzzle)
     if(j===8)muzzleMax=Math.max(muzzleMax,muzzle)
   }
   for(const leg of u.legs){
     v.set(0,-1,0).applyMatrix4(leg.matrixWorld)
     footError=Math.max(footError,Math.abs(v.y-yardGround(v.x,v.z)))
   }
 }
 console.log('Soemmerring’s gazelle (m)',{length,shoulder:torso.max.y,muzzleMin,muzzleMax,hornMin,footError})
 assert(muzzleMin>=-.005&&muzzleMax<=.04&&hornMin>.07&&footError<.015)
}
