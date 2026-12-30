// The bateleur pair: flights from perch to perch inside the aviary, and the greeting bow, bill down at the feet.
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
const yard=areas.match(/const BATELEUR_YARD=(.*)/)[1],per=areas.match(/const BATELEUR_PERCHES=(.*)/)[1]
vm.runInContext('{const p='+yard+',rows='+per+';'+(()=>{
 H=()=>83.5;const old=new Set(ACTORS),seats=rows.map(([x,z,y,a])=>[-1,1].map(s=>[x+s*Math.cos(a)*.68,y,z-s*Math.sin(a)*.68]))
 for(const [x,,z] of seats.flat())assert(insideBy(x,z,p,.9),'a wing clears the net at '+x+' '+z)
 bateleurPair(seats,[96,-143.6],(x,z)=>insideBy(x,z,p,.85));const N=[...ACTORS].filter(a=>!old.has(a));assert.equal(N.length,2)
 const prev=N.map(a=>a.g.position.clone()),fl=[false,false],bw=[false,false],box=new T.Box3(),v=new V();let turn=0;const yaw=N.map(a=>a.g.rotation.y);let step=0,flights=0,bows=0,gap=9,near=9,out=0,rock=0,span=0,top=0,both=0,face=0;const bill=[9,-9]
 for(let n=0;n<60*900;n++){N.forEach((a,i)=>{a.brain(a,n/60,1/60);const g=a.g,q=g.position,u=g.userData;step=Math.max(step,q.distanceTo(prev[i]));prev[i].copy(q);top=Math.max(top,q.y);turn=Math.max(turn,Math.abs(wrapA(g.rotation.y-yaw[i])));yaw[i]=g.rotation.y
     const f=(u.flying||0)>.5;if(f&&!fl[i])flights++;fl[i]=f;rock=Math.max(rock,Math.abs(g.rotation.z))
     if(!insideBy(q.x,q.z,p,.6))out++
     const b=(u.bow||0)>.97;if(b&&!bw[i]){bows++;g.updateMatrixWorld(true);box.setFromObject(u.head,true);const low=box.min.y-q.y;bill[0]=Math.min(bill[0],low);bill[1]=Math.max(bill[1],low)
       const o=N[1-i].g.position;assert(q.distanceTo(o)<1.5);face=Math.max(face,Math.abs(wrapA(Math.atan2(o.x-q.x,o.z-q.z)-g.rotation.y)))}bw[i]=b
     if(f&&n%5===0){g.updateMatrixWorld(true);box.setFromObject(u.body,true);span=Math.max(span,box.getSize(v).length());for(const [x,z] of [[box.min.x,box.min.z],[box.max.x,box.max.z]])if(!inside(x,z,p))out++}})
   gap=Math.min(gap,N[0].g.position.distanceTo(N[1].g.position));if(fl[0]&&fl[1])both++}
 console.log('Bateleurs:',JSON.stringify({step,turn,flights,bows,gap,out,rock,span,top,bill,face}))
 assert(flights>=20&&bows>=12);assert(gap>.95,'never collide '+gap);assert(turn<.13,'no sudden turns '+turn);assert.equal(out,0,'inside the net');assert(rock>.2&&rock<.5);assert(step<.16);assert(top<88);assert(bill[0]>-.03&&bill[1]<.07,'bill at the feet '+bill);assert(face<.12)
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
