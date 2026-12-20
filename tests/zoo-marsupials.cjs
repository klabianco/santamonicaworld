// Exercise the actual Outback rigs and animation callbacks on flat and sloping ground.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {source,prepare}=require('./zoo-roster.cjs')
const ctx=vm.createContext({console:{log:console.log,warn(){}},assert})
vm.runInContext(fs.readFileSync(__dirname+'/../wild-walk/three.js','utf8'),ctx)
const rig=source().replace('H=()=>0','H=(x,z)=>slope*(x-.55*z)')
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
}
