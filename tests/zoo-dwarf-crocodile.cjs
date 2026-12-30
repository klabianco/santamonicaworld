// The West African dwarf crocodile: rests stretched along a low limb, slips into the pool, floats, sinks and climbs back up.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f+'.js'),'utf8')
const walk=read('walk'),areas=read('areas'),context=vm.createContext({assert,console})
vm.runInContext(read('three'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function detail(m){return m}
function H(x,z){return x>9?.1:-.5}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
${walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant segments'))}
${areas.slice(areas.indexOf('const tamarinTailPath='),areas.indexOf('// Parker Aviary ('))}
`,context)
vm.runInContext('var nearest=()=>null,habitatObjects=()=>[],trunkGap=()=>9',context)
const seedRandom=n=>vm.runInContext(`{let k=${n};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
vm.runInContext('{'+(()=>{
 let hour=12;habitatClock=()=>({month:11,hour});H=(x,z)=>71.35+.2*Math.max(0,x+29.5)+.3*Math.max(0,-31.6-z)
 const A=dwarfCrocodile(),g=A.g,u=g.userData,p=g.position,v=new V(),q=new V(),box=new T.Box3(),w=DWARF_WATER,[cx,cz,rx,rz]=DWARF_POOL
 const joints=[u.head,...u.tail,...u.legs],was=joints.map(j=>j.quaternion.clone()),lp=p.clone(),lq=g.quaternion.clone()
 const solid=(x,z)=>Math.max(dwarfCrocodileGround(x,z),dwarfCrocodileLimb(x,z))
 let step=0,turn=0,joint=0,out=0,low=9,high=-9,walkLow=9,foot=[9,-9],eye=[9,-9],back=-9,sunk=-9,tail=9,mode='limb',climbs=0,dips=0,sinks=0,under=false,rest=0,over=9
 const run=(from,to)=>{for(let n=from;n<to;n++){A.brain(A,n/60,1/60)
   const on=n>60;if(on){step=Math.max(step,p.distanceTo(lp));turn=Math.max(turn,g.quaternion.angleTo(lq))}lp.copy(p);lq.copy(g.quaternion);joints.forEach((j,i)=>{if(on)joint=Math.max(joint,j.quaternion.angleTo(was[i]));was[i].copy(j.quaternion)})
   if(u.mode!==mode){u.mode==='limb'?climbs++:dips++;mode=u.mode}
   if(u.deep>.98&&!under){sinks++;under=true}else if(u.deep<.02)under=false
   if(u.mode==='limb'&&u.goal===null)rest+=1/60
   if(n%(u.v>.005?20:240))continue
   g.updateMatrixWorld(true);v.set(0,0,.43).applyMatrix4(u.head.matrixWorld);for(const s of [v,p])if(Math.hypot((s.x-cx)/rx,(s.z-cz)/rz)>1.08)out++
   for(const k of [-.5,-.25,0,.25,.42]){v.set(0,0,k).applyMatrix4(g.matrixWorld);const d=v.y-solid(v.x,v.z);walkLow=Math.min(walkLow,d);if(u.mode==='limb'&&u.goal===null){low=Math.min(low,d);high=Math.max(high,d)}}
   if(u.mode==='limb'&&u.goal===null&&u.drape>.99){over=Math.min(over,p.y-w);for(const l of u.legs){box.setFromObject(l,true);const X=(box.min.x+box.max.x)/2,z=(l.getWorldPosition(q).z<cz-.55?box.min.z:box.max.z),d=box.min.y-Math.max(solid(X,z),w-.05);foot=[Math.min(foot[0],d),Math.max(foot[1],d)]}}
   for(const l of u.tail){v.set(0,0,-.2).applyMatrix4(l.matrixWorld);tail=Math.min(tail,v.y-solid(v.x,v.z))}
   if(u.goal===null&&u.mode==='swim'){v.set(.078,.103,.165).applyMatrix4(u.head.matrixWorld);if(u.deep<.01&&u.wet>.98){eye=[Math.min(eye[0],v.y-w),Math.max(eye[1],v.y-w)];box.setFromObject(u.body,true);back=Math.max(back,box.max.y-w)}
     if(u.deep>.99){box.setFromObject(g,true);sunk=Math.max(sunk,box.max.y-w)}}}}
 run(0,60*2400);hour=23;run(60*2400,60*2700);let night=0;for(let n=60*2700;n<60*2820;n++){A.brain(A,n/60,1/60);if(u.mode==='swim')night++}
 console.log('Dwarf crocodile:',JSON.stringify({climbs,dips,sinks,rest:rest|0,step,turn,joint,out,low,high,walkLow,foot,tail,over,eye,back,sunk,night}))
 assert.ok(climbs>=2&&dips>=2&&sinks>=1&&rest>600,'rests on the limb, swims, sinks, climbs back');assert.ok(step<.006&&turn<.02&&joint<.07,'smooth');assert.equal(out,0,'inside its pool')
 assert.ok(low>-.02&&high<.05,'belly on the limb');assert.ok(walkLow>-.04,'not through the limb or bed');assert.ok(foot[0]>-.03&&foot[1]<.09,'feet hang beside the limb');assert.ok(tail>-.04,'tail clear');assert.ok(over>.1,'limb is over water')
 assert.ok(eye[0]>.004&&eye[1]<.05,'eyes just out of the water');assert.ok(back<.07,'back barely shows');assert.ok(sunk<-.01,'sinks right under');assert.equal(night,60*120,'in the water at night')
}).toString().slice(5,-1)+'}',context)
