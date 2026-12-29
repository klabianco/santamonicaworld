// Exercise the actual Outback rigs and animation callbacks on flat and sloping ground.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {source,prepare}=require('./zoo-roster.cjs')
const ctx=vm.createContext({console:{log:console.log,warn(){}},assert})
vm.runInContext(fs.readFileSync(__dirname+'/../wild-walk/three.js','utf8'),ctx)
const walk=fs.readFileSync(__dirname+'/../wild-walk/walk.js','utf8')
const rig=walk.slice(walk.indexOf('function inside('),walk.indexOf('function nearest('))+source().replace('H=()=>0','H=(x,z)=>slope*(x-.55*z)')
vm.runInContext('let slope=0;\n'+rig+'\n'+prepare.toString()+'\n('+check.toString()+')()',ctx)
function check(){
 const models=roster()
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
 TRUNKS=new Map()
 let low=0,high=0
 for(slope of [0,.1,-.21])for(const scale of [.8,1.1]){
   const g=prepare(models.Kangaroo),u=g.userData
   g.scale.setScalar(scale);g.rotation.order='YXZ'
   const a={km:'graze',seed:scale===.8?1:1.5,st:3},dt=1/60
   function tick(i,mode){
     kangarooLife(g,i*dt,dt,mode,a)
     g.updateMatrixWorld(true)
     const bottom=floor(g)
     assert(bottom>-.002,'buried in '+mode+' frame '+i+' by '+bottom)
     if(i>100&&mode==='graze'){
       for(const limb of [u.tail,u.arm1,u['arm-1']])assert(floor(limb)<.01,'missing grazing support')
       const muzzle=floor(u.head)
       low=Math.min(low||muzzle,muzzle);high=Math.max(high,muzzle)
       assert(muzzle>.004&&muzzle<.025,'incorrect grazing height '+muzzle)
     }
   }
   for(let i=0;i<185;i++)tick(i,'graze')
   assert(Math.abs(g.position.z-.22*scale)<.002,'expected a grazing step')
   const z=g.position.z
   u.yard=[[-3,-3],[3,-3],[3,z+1.12*scale],[-3,z+1.12*scale],[-3,-3]]
   a.st=.81
   for(let i=0;i<55;i++)tick(i,'graze')
   assert.equal(g.position.z,z,'pushed through fence while grazing')
   a.km='look';a.lz=true
   for(let i=0;i<112;i++)tick(i,'look')
   assert(floor(u.body)<.01&&floor(u.hind[0])<.01,'floating while resting')
   a.lz=false
   for(let i=0;i<72;i++)tick(i,'rise')
   for(let i=0;i<66;i++){
     g.rotation.y=i*.048;g.position.z+=.04*scale;tick(i,'walk')
   }
   tick(0,'look')
   assert(Math.abs(floor(u.hind[0]))<.002,'missed landing')
 }
 // A joey looks out of its mother's pouch, sinks inside, ducks while she hops and never touches the ground as she grazes.
 slope=0
 const mom=prepare({build:()=>kangarooActor(0,0,0,1,true)}),mu=mom.userData,ms={km:'look',seed:1,st:3};mom.rotation.order='YXZ'
 let up=0,hidden=0,hop=0,lowest=9,turn=0,n=0
 for(;n<60*600;n++){
   const mode=n%3600<1500?'look':n%3600<3000?'graze':'walk';if(mode==='walk')mom.position.z+=.04
   kangarooLife(mom,n/60,1/60,mode,ms);const k=mu.peek.out
   if(k>.95)up++;if(!mu.joey.visible)hidden++;if(mode==='walk'&&n%3600>3060)hop=Math.max(hop,k)
   turn=Math.max(turn,Math.abs(mu.joeyHead.rotation.y))
   if(n%20===0&&mode==='graze'&&k>.5&&n%3600>1700){mom.updateMatrixWorld(true);lowest=Math.min(lowest,floor(mu.joey))}
 }
 console.log('Joey out',(up/n).toFixed(2),'inside',(hidden/n).toFixed(2),'height while hopping',hop.toFixed(2),'lowest over the ground (m)',lowest.toFixed(3),'head turn',turn.toFixed(2))
 assert(up/n>.3&&hidden/n>.08,'the joey comes and goes');assert(hop<.35,'ducks while hopping');assert(lowest>.02,'joey touches the ground');assert(turn>.6,'looks round')
 console.log('Kangaroo, two sizes on three slopes, muzzle clearance (m)',low,high)
}
