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
   const lip=world(-.205,.68)
   close(lip.y,4.41,.025);close(lip.z,pose.z)
   assert(bounds(u.head).max.y<5.09,'head hits thatch')
 }
 u.drink=10;u.dc=0;u.water={x:0,z:1.78+2.49*scale,r:1.78,y:.22}
 const advance=(i)=>{ctx.giraffeLife(g,5+i*.05,.05,'look');ctx.giraffeDrink(g,5+i*.05,.05)
   if(u.spread)for(const leg of u.legs){
     close(bounds(leg).min.y,.0055*scale,.001)
     const up=new V(0,1,0).applyQuaternion(leg.userData.hoof.getWorldQuaternion(new T.Quaternion()))
     close(up.y,1)
   }
 }
 for(let i=1;i<=80;i++)advance(i)
 const lip=world(-.20,.704)
 close(lip.y,u.water.y)
 assert(u.water.z-lip.z>.7&&u.water.z-lip.z+.4<1.78,'misses water')
 for(const leg of u.legs)close(bounds(leg).min.y,0,.008)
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
   const tip=tongue.localToWorld(tongue.geometry.parameters.path.getPoint(1))
   assert(((tip.z-z)/radius)**2+((tip.y-y)/depth)**2<1,'tongue misses hay')
   f.busy=null
 }
}

// Sample successive contacts in the world frame over varied speeds and a
// mild cross-slope. The stance shin changes angle while the sole stays put.
for(const [s,yaw,fps] of [[1,0,60],[.87,1.3,30],[.78,-.8,20]]){
 ctx.yardGround=(x,z)=>.03*x-.045*z
 const g=ctx.giraffeActor(0,0,yaw,s),u=g.userData
 g.rotation.order='YXZ'
 const prev=[],contacts=[[],[],[],[]]
 let maxDrift=0,maxGap=0,checks=0
 for(let i=0;i<=fps*8;i++){
   const t=i/fps,move=(1+.21*Math.sin(2*t))/fps
   g.position.x+=Math.sin(yaw)*move;g.position.z+=Math.cos(yaw)*move
   ctx.giraffeLife(g,t,1/fps,'walk')
   if(t<.5)continue
   u.legs.forEach((l,j)=>{
     const hoof=l.userData.hoof
     const sole=hoof.localToWorld(new V(0,-.0725,0))
     const last=prev[j],gap=sole.y-ctx.yardGround(sole.x,sole.z)
     const planted=gap<.007&&Math.abs(hoof.getWorldQuaternion(new T.Quaternion()).x)<1e-6
     if(last&&planted&&last.planted){
       maxDrift=Math.max(maxDrift,sole.distanceTo(last.sole));checks++
       maxGap=Math.max(maxGap,Math.abs(gap))
     }
     if(last&&planted&&!last.planted)contacts[j].push(i)
     prev[j]={sole,planted}
   })
 }
 assert(checks>fps*14)
 assert(maxDrift<.0001,'sliding hoof '+maxDrift)
 assert(maxGap<.007,'sole gap '+maxGap)
 for(let i=0;i<2;i++){
   const rear=contacts[2+i]
   assert(rear.length>=3)
   for(let j=1;j<rear.length;j++){
     const fore=contacts[i].find(f=>f>rear[j-1])
     close((fore-rear[j-1])/(rear[j]-rear[j-1]),.14,.066)
   }
 }
 console.log(fps+' fps, '+checks+' planted samples, max drift '+(1000*maxDrift).toFixed(3)+' mm')
}
