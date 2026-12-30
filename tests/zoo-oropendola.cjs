// The oropendola colony: one female strips bark and weaves, another drops into her nest and climbs out; nests swing gently.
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
 let hour=11;H=()=>0;habitatClock=()=>({month:4,hour});const old=new Set(ACTORS);oropendolaColony(0,0)
 const N=[...ACTORS].filter(a=>!old.has(a));assert.equal(N.length,2);const seen=[{},{}],was=['',''],last=[null,null],la=[null,null],inv=new T.Matrix4(),v=new V(),head=new V(),nests=()=>N[0].g.userData.nests
 let step=0,turn=0,swing=0,deep=0,poke=0,carried=0,low=9,night=0,clash=9
 for(let n=0;n<60*900;n++){if(n===60*780)hour=22;N.forEach((a,i)=>{a.brain(a,n/60,1/60);const g=a.g,u=g.userData,m=u.mode+(u.inside||'');g.updateMatrixWorld(true)
     if(m!==was[i]){seen[i][m]=(seen[i][m]||0)+1;if(m==='weave'&&u.carry>.5)carried++;if(n>60*840&&m==='fly')night++;was[i]=m}
     if(last[i])step=Math.max(step,g.position.distanceTo(last[i]));last[i]=g.position.clone();if(la[i])turn=Math.max(turn,g.quaternion.angleTo(la[i]));la[i]=g.quaternion.clone();low=Math.min(low,g.position.y)
     if(u.hid&&u.inside===1){const s=nests()[0];s.updateMatrixWorld(true);inv.copy(s.matrixWorld).invert();u.head.getWorldPosition(head).applyMatrix4(inv);deep=Math.min(deep,head.y);poke=Math.max(poke,Math.hypot(head.x,head.z-.055))}})
   clash=Math.min(clash,N[0].g.position.distanceTo(N[1].g.position));for(const q of nests())swing=Math.max(swing,Math.abs(q.rotation.x))}
 console.log('Oropendolas:',JSON.stringify({seen,step,turn,swing,deep,poke,carried,low,night,clash}))
 assert(seen[0].weave>=10&&seen[0].bark>=10,'weaves and fetches');assert.equal(carried,seen[0].weave,'always arrives with a strip');assert(seen[1].mouth1>=6&&Math.abs(seen[1].mouth3-seen[1].mouth1)<=1,'in and out of the nest')
 assert(deep<-.7&&poke<.12,'her head stays inside the bag');assert(step<.09,'no jumps '+step);assert(turn<.16,'no snaps '+turn);assert(swing>.03&&swing<.3,'nests swing gently '+swing);assert(low>3,'stays up in the tree');assert(night<=2,'settles at night');assert(clash>.3,'the two keep apart '+clash)
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
