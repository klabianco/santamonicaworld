// The dwarf caiman: it floats with eyes and nostrils out, sinks, and rests on its mud bank; it never leaves its pool.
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
 let hour=12;habitatClock=()=>({month:11,hour});H=(x,z)=>84.4+.14*Math.max(-4,Math.min(.6,x-179.4))
 const before=new Set(ACTORS);caimanPool();const A=[...ACTORS].find(a=>!before.has(a)),g=A.g,u=g.userData,p=g.position,v=new V(),box=new T.Box3(),w=CAIMAN_WATER,[cx,cz,rx,rz]=CAIMAN_POOL
 const joints=[u.head,...u.tail,...u.legs],was=joints.map(j=>j.quaternion.clone()),lp=p.clone(),lq=g.quaternion.clone(),solid=(x,z)=>Math.max(caimanBed(x,z),caimanBank(x,z)),P=(l,x,y,z)=>l.localToWorld(v.set(x,y,z))
 let r={climbs:0,dips:0,sinks:0,rest:0,float:0,step:0,turn:0,joint:0,out:0,through:9,belly:[9,-9],foot:[9,-9],tail:9,eye:[9,-9],nostril:[9,-9],back:-9,sunk:-9},mode='limb',under=false
 const span=(k,d)=>{r[k]=[Math.min(r[k][0],d),Math.max(r[k][1],d)]}
 const run=(from,to)=>{for(let n=from;n<to;n++){A.brain(A,n/60,1/60)
   if(n>60){r.step=Math.max(r.step,p.distanceTo(lp));r.turn=Math.max(r.turn,g.quaternion.angleTo(lq));joints.forEach((j,i)=>r.joint=Math.max(r.joint,j.quaternion.angleTo(was[i])))}
   lp.copy(p);lq.copy(g.quaternion);joints.forEach((j,i)=>was[i].copy(j.quaternion))
   if(u.mode!==mode){u.mode==='limb'?r.climbs++:r.dips++;mode=u.mode}if(u.deep>.98&&!under){r.sinks++;under=true}else if(u.deep<.02)under=false
   if(u.goal===null)r[u.mode==='limb'?'rest':'float']+=1/60
   if(n%(u.v>.005?30:240))continue
   g.updateMatrixWorld(true);P(u.head,0,0,.43);for(const s of [v,p])if(Math.hypot((s.x-cx)/rx,(s.z-cz)/rz)>1.05)r.out++
   for(const k of [-.5,-.25,0,.25,.42]){v.set(0,0,k).applyMatrix4(g.matrixWorld);const d=v.y-solid(v.x,v.z);r.through=Math.min(r.through,d);if(u.mode==='limb'&&u.goal===null)span('belly',d)}
   for(const l of u.tail){P(l,0,0,-.2);r.tail=Math.min(r.tail,v.y-solid(v.x,v.z))}
   if(u.mode==='limb'&&u.goal===null&&u.wet<.05)u.legs.forEach(l=>{let d=9;l.traverse(m=>{if(!m.isMesh)return;const q=m.geometry.attributes.position;for(let i=0;i<q.count;i+=3){v.fromBufferAttribute(q,i);m.localToWorld(v);d=Math.min(d,v.y-solid(v.x,v.z))}});span('foot',d)})
   if(u.goal===null&&u.mode==='swim'){if(u.deep<.01&&u.wet>.98){P(u.head,.078,.118,.165);span('eye',v.y-w);P(u.head,.022,.06,.392);span('nostril',v.y-w);box.setFromObject(u.body,true);r.back=Math.max(r.back,box.max.y-w)}
     if(u.deep>.99){box.setFromObject(g,true);r.sunk=Math.max(r.sunk,box.max.y-w)}}}}
 run(0,60*1100);hour=23;run(60*1100,60*1300);assert.equal(u.mode,'swim','in the water at night')
 console.log('Dwarf caiman:',JSON.stringify(r))
 assert.ok(r.climbs>=2&&r.dips>=2&&r.sinks>=1&&r.rest>120&&r.float>200,'floats, sinks and rests');assert.ok(r.step<.006&&r.turn<.02&&r.joint<.07,'smooth');assert.equal(r.out,0,'inside its pool')
 assert.ok(r.eye[0]>.005&&r.nostril[0]>0&&r.nostril[1]<.04,'eyes and nostrils just out');assert.ok(r.back<.05,'back barely shows');assert.ok(r.sunk<-.01,'sinks right under')
 assert.ok(r.through>-.05&&r.tail>-.04,'not through the bank or bed');assert.ok(r.belly[0]>-.02&&r.belly[1]<.05&&r.foot[0]>-.03&&r.foot[1]<.05,'lies on the bank')
}).toString().slice(5,-1)+'}',context)
