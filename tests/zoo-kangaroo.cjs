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
 console.log('Kangaroo, two sizes on three slopes, muzzle clearance (m)',low,high)
}
