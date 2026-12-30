// The North American porcupine: feet on the deck, spins with quills up, eats sitting, never off the edge.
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
 H=()=>84.5;const D=TWIRL_DECK,A=twirlPorcupine(),g=A.g,u=g.userData,p=g.position,v=new V(),box=new T.Box3(),lp=p.clone(),joints=[u.head,u.tail,...u.legs,...u.rows.flatMap(r=>[r.top,r.left,r.right])],was=joints.map(j=>j.quaternion.clone())
 const seen={},time={},turns=[],foot=[9,-9],hind=[9,-9],paw={},high=[9,-9],flat=[9,-9],belly=[9,-9];let mode='',step=0,joint=0,yaw=0,y0=g.rotation.y,edge=9,peak=0,upSlow=0,spin=null,mouth=9,hold=0,tail=9,q0=g.quaternion.clone()
 const local=(o,x,y,z)=>{v.set(x,y,z).applyMatrix4(o.matrixWorld);const a=v.x-D.x,b=v.z-D.z;return [a*Math.sin(D.a)+b*Math.cos(D.a),a*Math.cos(D.a)-b*Math.sin(D.a),v.y-D.y]}
 for(let n=0;n<60*1500;n++){A.brain(A,n/60,1/60);if(u.mode!==mode){mode=u.mode;seen[mode]=(seen[mode]||0)+1}time[mode]=(time[mode]||0)+1/60
   if(n>60){step=Math.max(step,p.distanceTo(lp));joints.forEach((j,i)=>{const a=j.quaternion.angleTo(was[i]);if(a>joint){joint=a;paw.w=[i,mode,n]}});if(!u.spin)yaw=Math.max(yaw,g.quaternion.angleTo(q0));else peak=Math.max(peak,Math.abs(wrapA(g.rotation.y-y0))*60)}
   if(spin&&!u.spin)turns.push(spin.turned/6.28318);if(u.spin)spin={turned:u.turned};else spin=null
   lp.copy(p);y0=g.rotation.y;q0.copy(g.quaternion);joints.forEach((j,i)=>was[i].copy(j.quaternion))
   if(n%23)continue;g.updateMatrixWorld(true)
   for(const [X,Z] of [[0,.26],[0,-.35],[.13,0],[-.13,0]]){const q=local(g,X,.1,Z);edge=Math.min(edge,D.r+.1-Math.max(Math.abs(q[0]),Math.abs(q[1])))}
   u.legs.forEach((l,i)=>{if(i<2&&u.sit>0)return;box.setFromObject(l,true);const r=u.sit>0?hind:foot;r[0]=Math.min(r[0],box.min.y-D.y);r[1]=Math.max(r[1],box.min.y-D.y)})
   if(n%115===0){box.setFromObject(u.tail,true);tail=Math.min(tail,box.min.y-D.y);box.setFromObject(u.body,true);belly[0]=Math.min(belly[0],box.min.y-D.y)
     let h=-9;if(!u.sit&&!u.low){for(const r of u.rows){box.setFromObject(r.top,true);h=Math.max(h,box.max.y-D.y)}const r=u.up>.95?high:u.up<.02?flat:null;if(r){r[0]=Math.min(r[0],h);r[1]=Math.max(r[1],h)}}
     if(u.sit>.99){const a=local(u.head,0,-.03,.1),b=local(g,0,.054,.238),c=local(u.legs[0],0,-.08,.03);mouth=Math.min(mouth,Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]));hold=Math.max(hold,Math.hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2]))}}}
 console.log('North American porcupine:',JSON.stringify({seen,time,turns:turns.map(q=>+q.toFixed(2)),step,joint,yaw,peak,edge,foot,hind,belly,tail,high,flat,mouth,hold,worst:paw.w}))
 assert.ok(turns.length>=8&&turns.every(q=>Math.abs(q-2)<.01||Math.abs(q-3)<.01),'whole spins');assert.ok(peak>5&&peak<10,'quick');assert.ok(seen.eat>=3&&seen.doze>=1)
 assert.ok(step<.02&&joint<.2&&yaw<.05,'smooth');assert.ok(edge>.02,'on the deck');assert.ok(foot[0]>-.015&&foot[1]<.045&&hind[0]>-.02&&hind[1]<.035,'feet down');assert.ok(belly[0]>-.016&&tail>-.02,'body above the planks')
 assert.ok(high[0]>flat[1]+.02,'quills stand up');assert.ok(mouth<.07&&hold<.14,'it holds the corn to its mouth')
}).toString().slice(5,-1)+'}',context)
