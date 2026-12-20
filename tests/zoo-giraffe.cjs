// Geometry is baked by the game's own Three.js. All coordinates here are metres.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const T=require('../wild-walk/three.js'),V=T.Vector3
function part(file,a,b){
 const src=fs.readFileSync(__dirname+'/../wild-walk/'+file+'.js','utf8')
 const i=src.indexOf(a),j=src.indexOf(b,i)
 assert(i>=0&&j>i,a)
 return src.slice(i,j)
}
const ctx={T,V,scene:new T.Scene(),pi:Math.PI,tau:2*Math.PI,C:Math.cos,S:Math.sin,cpu:false,
 GiraffeView:{eastPole:{x:10,z:15}},GIRAFFE_RANGE:[],roamer:()=>()=>{},gameHost:null,detail:m=>m,H:()=>0,yardGround:()=>0,wrapA:a=>Math.atan2(Math.sin(a),Math.cos(a))}
vm.runInNewContext([
 part('walk','let seed=','function animal('),part('life','function limb(','// Whole-animal'),
 part('visuals','function giraffeSkin(','function groundShade('),
 part('life','function giraffeLie(','// The herd:'),
 part('life','const GIRAFFE_FEEDERS=','// Flamingos:')
].join('\n'),ctx)
const close=(a,b,e=.001)=>assert(Math.abs(a-b)<e,a+' vs '+b)
const bounds=g=>{g.updateWorldMatrix(true,true);return new T.Box3().setFromObject(g,true)}
const feed=ctx.giraffeFeeder(0,5,0)
assert.equal(ctx.giraffeFeeder(0,5,0),feed)
for(const scale of [1,.94,.87,.86,.78]){
 const g=ctx.giraffeActor(0,0,0,scale),u=g.userData
 g.rotation.order='YXZ'
 const world=(y,z)=>u.head.localToWorld(new V(0,y,z))
 u.idle(0)
 const body=g.children.find(m=>m.isMesh)
 const top=bounds(body).max.y
 close(top,3.17*scale)
 close(bounds(g).max.y,5.44*scale,.02)
 close(bounds(g).min.y,0,.01)
 const head=u.head.getWorldPosition(new V())
 close(head.y-top,1.77*scale)
 const angle=()=>Math.atan2(u.head.position.y,u.head.position.z)-u.neck.rotation.x
 assert(angle()>1.21&&angle()<1.32)
 for(let i=1;i<=90;i++){
   g.position.z+=.05
   u.legs.forEach((l,j)=>l.rotation.x=.3*Math.sin(i*.13+j%2*Math.PI))
   ctx.giraffeLife(g,i*.05,.05,'walk')
   if(i%3===0)close(bounds(g).min.y,0,.03)
 }
 u.legs.forEach(l=>l.rotation.x=0)
 assert(angle()>.94&&angle()<1.1)
 g.position.set(0,0,0)
 if(scale>.8){
   const pose=ctx.giraffeBrowsePose(g,feed)
   u.head.rotation.set(pose.head,0,0);u.neck.rotation.x=pose.neck
   const lip=world(-.16,.66)
   close(lip.y,4.41,.025);close(lip.z,pose.z)
   assert(bounds(u.head).max.y<5.09,'head hits thatch')
 }
 u.drink=10;u.dc=0;u.water={x:0,z:1.78+2.49*scale,r:1.78,y:.22}
 const advance=(i)=>{ctx.giraffeLife(g,5+i*.05,.05,'look');ctx.giraffeDrink(g,5+i*.05,.05)}
 for(let i=1;i<=80;i++)advance(i)
 const lip=world(-.20,.704)
 close(lip.y,u.water.y)
 assert(u.water.z-lip.z>.7&&u.water.z-lip.z+.4<1.78,'misses water')
 for(const leg of u.legs)close(bounds(leg).min.y,0,.045)
 for(let i=81;i<=220;i++)advance(i)
 close(g.rotation.x,0);close(g.position.y,0)
 for(const leg of u.legs)close(leg.rotation.z,0)
 u.lie=10
 for(let i=221;i<=320;i++){
   advance(i)
   if(i%4===0)close(bounds(g).min.y,0,.032)
 }
 close(g.position.y,-1.46*scale,.07)
 console.log('Passed standing, walking, drinking and resting at scale',scale)
 for(let i=321;i<=440;i++)advance(i)
 close(g.position.y,0)
 for(const leg of u.legs)close(leg.userData.shin.rotation.x,0)
}

// Run the complete feeding controller through full tongue extension at each basket.
for(const [x,z,radius,y,depth] of [[10,15,.348,4.353,.22],[0,5,.5,4.5,.2]]){
 const f=ctx.giraffeFeeder(x,z,0)
 for(const s of [1,.94,.87,.86]){
   const g=ctx.giraffeActor(x,z-3,0,s)
   const browse=ctx.browser(g,{},f,s,true)
   for(let j=0;j<=120;j++)browse({seed:.55},j*.05,.05)
   const tongue=g.userData.head.children.at(-1)
   assert(tongue.visible)
   const tip=tongue.localToWorld(new V(0,0,.53))
   assert(((tip.z-z)/radius)**2+((tip.y-y)/depth)**2<1,'tongue misses hay')
   f.busy=null
 }
}
