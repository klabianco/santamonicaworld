// The motmot digs: stabs at the hole, kicks dirt out, goes in to the tail, backs out, and rests with its tail swinging.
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
 let hour=11;H=()=>0;habitatClock=()=>({month:4,hour});const old=new Set(ACTORS);motmotBank(0,0,0,-1.1,.7)
 const N=[...ACTORS].filter(a=>!old.has(a));assert.equal(N.length,1);const a=N[0],g=a.g,u=g.userData,l=g.position.clone(),lq=g.quaternion.clone(),q=new V(),seen={}
 let step=0,turn=0,was='',tip=-9,swing=[9,-9],kick=0,low=9,crossings=0,sign=0
 for(let n=0;n<60*900;n++){a.brain(a,n/60,1/60);const m=u.mode;if(n)step=Math.max(step,g.position.distanceTo(l));l.copy(g.position);if(n)turn=Math.max(turn,g.quaternion.angleTo(lq));lq.copy(g.quaternion);low=Math.min(low,g.position.y)
   if(m!==was){seen[m]=(seen[m]||0)+1;was=m}if(u.kick)kick+=1/60
   if(m==='inside'&&n%20===0){g.updateMatrixWorld(true);tip=Math.max(tip,q.set(0,0,-.24).applyMatrix4(u.tail.matrixWorld).z);assert.ok(u.head.getWorldPosition(q).z<.6,'head inside the bank')}
   if(m==='perch'){const y=u.tail.rotation.y;swing=[Math.min(swing[0],y),Math.max(swing[1],y)];if(Math.abs(y)>.3&&Math.sign(y)!==sign){sign=Math.sign(y);crossings++}}}
 hour=22;for(let n=60*900;n<60*990;n++)a.brain(a,n/60,1/60)
 console.log('Motmot:',JSON.stringify(seen),'kicking s',kick|0,'tail tip out to z',tip.toFixed(2),'tail swing',swing.map(v=>v.toFixed(2)).join('..'),'swings',crossings,'step',step.toFixed(3),'turn',turn.toFixed(3),'lowest',low.toFixed(2),'night',u.mode)
 assert.ok(seen.inside>8&&Math.abs(seen.door-2*seen.inside)<2,'digs, goes in and comes out');assert.ok(kick>60&&tip>.7,'dirt flies, tail stays in view');assert.ok(crossings>100&&swing[0]<-.45&&swing[1]>.45,'pendulum tail')
 assert.ok(step<.08&&turn<.3&&low>.1,'no jumps');assert.equal(u.mode,'perch')
}).toString().slice(5,-1)+'}',context)
