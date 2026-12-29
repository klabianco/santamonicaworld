// Tapirs snorkel: on the bottom of the pond, only the snout comes up, and it goes back under.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f+'.js'),'utf8')
const walk=read('walk'),areas=read('areas'),context=vm.createContext({assert,console})
vm.runInContext(read('three'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function detail(m){return m}
function H(x,z){return .12*x}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
${walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant segments'))}
${areas.slice(areas.indexOf('const tamarinTailPath='),areas.indexOf('// Parker Aviary ('))}
`,context)
vm.runInContext('var nearest=()=>null,habitatObjects=()=>[],trunkGap=()=>9',context)
const seedRandom=n=>vm.runInContext(`{let k=${n};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
vm.runInContext('{'+(()=>{
 const yard=[[-12,-12],[12,-12],[12,12],[-12,12],[-12,-12]],old=new Set(ACTORS),py=.1
 nearest=(x,z)=>({X:x,Z:-20,d:Math.abs(z+20)})
 tapirs(yard,[[2,2],[-3,4]],[0,0,4,py])
 const N=[...ACTORS].filter(a=>!old.has(a)),v=new V(),last=N.map(a=>new V()),was=[0,0]
 let dives=0,snorkels=0,tip=[9,-9],rest=-9,hidden=-9,step=0,edge=0,tilt=0
 const top=(o,skip)=>{let m=-9;o.updateWorldMatrix(true,true);const visit=q=>{if(q===skip)return;if(q.isMesh){const b=q.geometry.attributes.position;for(let k=0;k<b.count;k+=2){v.fromBufferAttribute(b,k).applyMatrix4(q.matrixWorld);m=Math.max(m,v.y)}}q.children.forEach(visit)};visit(o);return m-py}
 for(let n=0;n<60*3600;n++)N.forEach((a,i)=>{a.brain(a,n/60,1/60);const g=a.g,u=g.userData
   u.snout.getWorldPosition(v);if(n>2&&(u.dv||was[i]))step=Math.max(step,v.distanceTo(last[i]));last[i].copy(v)
   if(u.dv&&!was[i])dives++
   if(u.diving&&n%12===0){const b=new T.Box3().setFromObject(g);for(const [x,z] of [[b.min.x,g.position.z],[b.max.x,g.position.z],[g.position.x,b.min.z],[g.position.x,b.max.z]])edge=Math.max(edge,Math.hypot(x,z/.75)/4)}
   if(u.diving&&n%12===0){const y=top(u.snout);if(u.snorkel>.99){tip[0]=Math.min(tip[0],y);tip[1]=Math.max(tip[1],y);rest=Math.max(rest,top(g,u.snout))}else if(u.snorkel===0)hidden=Math.max(hidden,top(g))}
   if(u.snorkel>.99&&!a.up)snorkels++;a.up=u.snorkel>.99
   if(!u.dv)tilt=Math.max(tilt,Math.abs(g.rotation.x));was[i]=!!u.dv})
 console.log('Tapirs: dives',dives,'snorkels',snorkels,'snout above water',tip.map(q=>q.toFixed(3)).join(' to '),'rest of it',rest.toFixed(3),'between breaths',hidden.toFixed(3),'largest step',step.toFixed(3),'furthest out',edge.toFixed(2),'tilt',tilt.toFixed(3))
 assert.ok(dives>4&&snorkels>dives,'tapirs dive and snorkel')
 assert.ok(tip[0]>.04&&tip[1]<.25&&rest<.02,'only the snout shows')
 assert.ok(edge<.88,'clear of the bank');assert.ok(hidden<.0,'out of sight between breaths');assert.ok(step<.05&&tilt<.001,'smooth, and level again afterwards')
}).toString().slice(5,-1)+'}',context)
