// Sample baked geometry through full posture changes on a level test surface.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const read=f=>fs.readFileSync(__dirname+'/../wild-walk/'+f+'.js','utf8')
const walk=read('walk'),ctx=vm.createContext({assert,console})
vm.runInContext(read('three'),ctx)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function H(){return 0}
function detail(m){return m}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
function bottom(o){o.updateWorldMatrix(true,true);return new T.Box3().setFromObject(o,true).min.y}
function within(v,lo,hi,label){assert.ok(v>=lo&&v<=hi,label+' '+v+' outside '+lo+'..'+hi)}
const sq=squirrelActor(0,0,0);bake(sq)
for(let i=0;i<18000;i++)squirrelPose(sq.userData,i/60,1,'look',false)
within(sq.userData.body.position.y,.120,.125,'five minute sit')
for(let i=0;i<=60;i++){
 const up=i/60
 for(const mode of ['look','graze','walk','home']){
   squirrelPose(sq.userData,i/60,mode==='look'?up:0,mode,i%2===0)
   within(bottom(sq),-.004,.025,mode+' paws')
   within(bottom(sq.userData.tail),0,.15,mode+' tail')
 }
}
within(prairieGround(209.03,448.07),.199,.201,'sand')
within(prairieGround(209.86,444.07),.453,.455,'burrow slope')
within(prairieGround(...prairieHills[0]),.499,.501,'mound')
const dog=prairieDogActor(0,0,0,0),u=dog.userData;bake(dog)
for(let i=0;i<=50;i++){
 const t=i/50
 u.body.rotation.x=1.25*t;u.arms.rotation.x=-.62*t;u.head.rotation.x=-.75*t
 prairieFeet(u)
 within(bottom(dog),-.004,.003,'graze legs')
 within(bottom(u.arms),-.004,.18,'graze arms')
}
const other=prairieDogActor(1,0,0,0);bake(other)
const me={g:dog,home:[0,.2,0],a0:0,gr:{o:{g:other,held:10},k:0,ph:'go'}}
let sw=0
for(let i=0;i<360&&me.gr;i++){
 prairieGreet(me,1/60,i/60)
 if(i===0)continue
 const floor=dog.position.y
 within(bottom(dog)-floor,-.005,.004,'greeting')
 within(bottom(u.arms)-floor,-.004,.21,'greeting arms')
 sw=Math.max(sw,Math.abs(u.hind[0].rotation.x-u.hind[1].rotation.x))
}
assert.ok(sw>.6&&me.gr===null,'hind feet alternate and animal returns')
console.log('Squirrel pose and tail, prairie dog mound, grazing and greeting contact passed')
`,ctx)
