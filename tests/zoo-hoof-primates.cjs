// Measure actual baked vertices in metres, with the same pivots the walk uses.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f+'.js'),'utf8')
const walk=read('walk'),context=vm.createContext({assert,console})
vm.runInContext(read('three'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function detail(m){return m}
function H(){return 0}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
`,context)
vm.runInContext(`
function measure(label,g,ground=true){
 bake(g)
 const box=new T.Box3().setFromObject(g,true),size=box.getSize(new V())
 const body=g.userData.body||g.userData.rig||g
 const torso=new T.Box3().setFromObject(body.children.find(m=>m.isMesh),true)
 const dims={height:size.y,length:size.z,width:size.x,floor:box.min.y,back:torso.max.y}
 console.log(label,...Object.values(dims).map(x=>x.toFixed(3)))
 assert.ok(Object.values(dims).every(Number.isFinite),label+' geometry')
 if(ground)assert.ok(Math.abs(dims.floor)<.012,label+' ground')
 return dims
}
function check(n,min,max){assert.ok(n>=min&&n<=max,n+' outside '+min+'..'+max)}
console.log('animal height length width floor back')
for(const [kind,min,max] of [['zebra',1.3,1.5],['eland',1.6,1.8],['gazelle',.8,.92],['soemmerring',.8,.92]]){
 const animal=hoofedActor(0,0,kind,0)
 check(measure(kind,animal).back,min,max)
 animal.userData.head.rotation.x=1.9
 const nose=new T.Box3().setFromObject(animal.userData.head,true)
 check(nose.min.y,-.01,.05)
}
check(measure('okapi',okapiActor(0,0,0)).back,1.45,1.57)
// Sweep the same opposing diagonal swings used by roamer. Verify baked
// sole vertices after pitch and global foal scaling, independent of the solver.
for(const [animal,swing,scale] of [[okapiActor(0,0,0),.35,1],[hoofedActor(0,0,'zebra',0),.32,1],[hoofedActor(0,0,'zebra',0),.36,.62]]){
 bake(animal);animal.scale.setScalar(scale)
 for(let step=0;step<=24;step++){
   const phase=step*tau/24
   animal.userData.legs.forEach((leg,i)=>leg.rotation.x=swing*S(phase+(i===0||i===3?0:pi)))
   plantHooves(animal);animal.updateMatrixWorld(true)
   const soles=animal.userData.legs.map(leg=>new T.Box3().setFromObject(leg,true).min.y)
   check(Math.min(...soles),-.003,.003)
   check(Math.max(...soles),-.003,.032)
 }
}
const tapir=measure('tapir',tapirActor(0,0,0))
check(tapir.length,1.9,2.4);check(tapir.back,.8,1)
check(measure('camel',camelActor(0,0,0)).length,2.2,3.4)
measure('ibex',ibexActor(0,0,0,true))
check(measure('wombat',wombatActor(0,0,0)).length,.735,.83)
check(measure('koala',koalaActor(0,0,0,0),false).height,.6,.81)
measure('kangaroo',kangarooActor(0,0,0,1))
const gorilla=apeActor(0,0,0,1.05,true)
check(measure('silverback',gorilla).width,.7,1)
measure('bonobo',apeActor(0,0,0,.62,false,true))
measure('peccary',pigActor(0,0,0,'#6f675c','#d8cdb8',false))
measure('warty pig',pigActor(0,0,0,'#2e2a27','#d8cdb8',true))
measure('devil',devilActor(0,0,0))
for(const [female,scale] of [[false,1],[true,.95],[true,.7]]){
 const gibbon=gibbonActor(0,0,0,female,scale)
 measure('gibbon',gibbon,false)
 const torso=new T.Box3().setFromObject(gibbon.userData.rig.children.find(m=>m.isMesh),true)
 for(const part of [gibbon.userData.head,...gibbon.userData.arms,...gibbon.userData.lgs]){
   const contact=new T.Box3().setFromObject(part,true).intersect(torso)
   assert.ok(!contact.isEmpty()&&contact.max.y-contact.min.y>.006,'gap at gibbon limb or neck')
 }
}
measure('macaque',macaqueActor(0,0,0))
measure('baboon',baboonActor(0,0,0,0,'male'))
measure('gelada',baboonActor(0,0,0,0,'gelada'))
measure('klipspringer',klipActor(0,0,0,0))
measure('hyrax',hyraxActor(0,0,0,0))
measure('prairie dog',prairieDogActor(0,0,0,0))
measure('squirrel',squirrelActor(0,0,0))
measure('sloth',slothActor(0,0,0),false)
measure('sifaka',lemurActor(0,0,0,0,'sifaka'),false)
const ring=lemurActor(0,0,0,0,'ring')
measure('lemur',ring)
check(new T.Box3().setFromObject(ring.userData.body,true).getSize(new V()).z,.38,.46)
globalThis.stir=()=>{};Math.random=()=>.5
const state={},display=apeLife(true,false)
for(let i=0;i<2750;i++){
 display(gorilla,i*.1,.1,'look',state)
 if(gorilla.userData.body.rotation.x<=-1.24)break
}
check(measure('standing',gorilla).height,1.50,1.76)
`,context)
