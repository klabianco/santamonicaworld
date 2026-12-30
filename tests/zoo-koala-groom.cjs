// A koala combs its side and then behind its ear with the double claw of a hind foot.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f+'.js'),'utf8')
const walk=read('walk'),areas=read('areas'),context=vm.createContext({assert,console})
vm.runInContext(read('three'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function detail(m){return m}
function H(){return 0}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
${walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant segments'))}
${areas.slice(areas.indexOf('const tamarinTailPath='),areas.indexOf('// Parker Aviary ('))}
`,context)
vm.runInContext('var nearest=()=>null,habitatObjects=()=>[],trunkGap=()=>9',context)
const seedRandom=n=>vm.runInContext(`{let k=${n};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
vm.runInContext('{'+(()=>{
 lifeCam=null;for(const a of ACTORS)a.g.visible=false
 const old=new Set(ACTORS),spots=[[84,-28,.2,true,false],[80,-26,1.4,false,true],[75,-9,-2.2,false,false],[80,-2,2.8,false,false]]
 for(const [x,z,yaw,joey,male] of spots){const y=H(x,z)+1.5,up=[x+.31*Math.cos(yaw),y+.75,z-.31*Math.sin(yaw)],tree={x,z,stem:new T.Line3(new V(x,y-.2,z),new V(x+.9*Math.cos(yaw),y+2.8,z-.9*Math.sin(yaw))),fork:[x,y,z],up,yaw,busy:true};actor(()=>koalaActor(x,y,z,yaw,joey,male),g=>koalaLife(g,tree,[tree]))}
 const N=[...ACTORS].filter(a=>!old.has(a)),r={grooms:0,left:0,right:0,side:0,ear:0,sideIn:9,earIn:9,paw:0,head:0,end:0,joeySide:0,tip:0},was=N.map(()=>null),lp=[],lq=[],q=new T.Quaternion()
 const inEl=(p,c,s)=>Math.hypot((p.x-c[0])/s[0],(p.y-c[1])/s[1],(p.z-c[2])/s[2])
 for(let n=0;n<60*2400;n++){const t=n/60;for(const a of N)a.brain(a,t,1/60)
   N.forEach((a,i)=>{const g=a.g,u=g.userData,m=u.groom
     if(m||was[i]){g.updateMatrixWorld(true);const j=(m||was[i]).i,s=j?1:-1,claw=u.shins[j].localToWorld(new V(-s*.144,.018,.2)),paw=u.shins[j].localToWorld(new V(-s*.104,.004,.13)),pb=u.body.worldToLocal(paw.clone())
       if(lp[i]){r.paw=Math.max(r.paw,pb.distanceTo(lp[i]));r.head=Math.max(r.head,u.head.quaternion.angleTo(lq[i]))}
       lp[i]=pb;lq[i]=u.head.quaternion.clone();if(!m)lp[i]=null
       if(m){const c=m.clock=(m.clock||0)+1/60
         if(c>1.3&&c<2.9){const d=inEl(u.body.worldToLocal(claw.clone()),[0,.18,0],[.225,.3,.218]);r.side=Math.max(r.side,d);r.sideIn=Math.min(r.sideIn,d)}
         if(c>4.7&&c<8.8){const d=inEl(u.head.worldToLocal(claw.clone()),[0,.07,0],[.208,.18,.18]);r.ear=Math.max(r.ear,d);r.earIn=Math.min(r.earIn,d);r.tip=Math.max(r.tip,Math.abs(u.head.rotation.z))}}
     }else lp[i]=null
     if(m&&!was[i]){r.grooms++;r[m.i?'right':'left']++;if(u.joey&&m.i)r.joeySide++}
     if(!m&&was[i]){r.end=Math.max(r.end,u.feet[was[i].i].quaternion.angleTo(q),u.shins[was[i].i].quaternion.angleTo(q),Math.abs(u.head.rotation.z),Math.abs(u.body.rotation.z),u.feet[was[i].i].position.distanceTo(new V((was[i].i?1:-1)*.15,.02,.05)))}
     was[i]=m||null})}
 console.log('Koala grooming, four koalas for 40 minutes:',JSON.stringify(r))
 assert.ok(r.grooms>=12&&r.grooms<=160&&r.left&&r.right&&!r.joeySide,'they groom, on either side, never on the joey')
 assert.ok(r.side<1.25&&r.sideIn>.6,'the claws reach its side');assert.ok(r.ear<1.25&&r.earIn>.6,'the claws reach behind the ear');assert.ok(r.tip>.45&&r.tip<.7,'the head tips to the foot')
 assert.ok(r.paw<.03&&r.head<.06,'no jumps');assert.ok(r.end<.02,'settles back into its seat')
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
