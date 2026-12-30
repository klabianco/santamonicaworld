// Galapagos tortoises walk up to cactus pads and romaine, reach them with their beaks, and eat them up.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f+'.js'),'utf8')
const walk=read('walk'),areas=read('areas'),context=vm.createContext({assert,console})
vm.runInContext(read('three'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function detail(m){return m}
function H(x,z){return .08*x}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
${walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant segments'))}
${areas.slice(areas.indexOf('const tamarinTailPath='),areas.indexOf('// Parker Aviary ('))}
`,context)
vm.runInContext('var nearest=()=>null,habitatObjects=()=>[],trunkGap=()=>9',context)
const seedRandom=n=>vm.runInContext(`{let k=${n};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
vm.runInContext('const tortoiseEdge=()=>{},tortoiseGarden=()=>{}\n'+areas.slice(areas.indexOf('const TORTOISE_YARD='),areas.indexOf('function gharial('))+areas.slice(areas.indexOf('AREA_HOOKS.push([62,452,'),areas.indexOf('// Mountain lions, peccaries')),context)
vm.runInContext('{'+(()=>{
 nearest=()=>({X:0,Z:0,d:99});let food;const make=tortoiseFood;tortoiseFood=(...q)=>food=make(...q)
 const old=new Set(ACTORS);AREA_HOOKS.at(-1)[2]()
 const N=[...ACTORS].filter(a=>!old.has(a)),v=new V(),last=N.map(()=>new V()),lp=N.map(a=>a.g.position.clone()),yaw=N.map(a=>a.g.rotation.y)
 let head=0,step=0,turn=0,miss=0,low=9,meals=0,first=0,both=0,shut=0
 for(let n=0;n<60*2400;n++){let k=0;N.forEach((a,i)=>{a.brain(a,n/60,1/60);const g=a.g,u=g.userData
   if(u.eating){k++;if(!first)first=n/60}
   if(u.fd&&u.fd.on||a.was){v.set(0,.075,.58).applyMatrix4((u.head.updateWorldMatrix(true,false),u.head.matrixWorld));if(a.was)head=Math.max(head,v.distanceTo(last[i]));last[i].copy(v)
     if(u.eating&&u.reach>.995){const f=u.fd.f;miss=Math.max(miss,Math.hypot(v.x-f.x,v.y-f.g.position.y-.045,v.z-f.z));low=Math.min(low,v.y-H(v.x,v.z))}}
   if(a.was&&!u.fd)meals++;a.was=!!(u.fd&&u.fd.on)
   if(n>5)step=Math.max(step,g.position.distanceTo(lp[i]));lp[i].copy(g.position);turn=Math.max(turn,Math.abs(wrapA(g.rotation.y-yaw[i])));yaw[i]=g.rotation.y
   if(!u.eating&&!u.fd&&(u.bit.visible||u.jaw.rotation.x>.01))shut++})
   if(k>1)both++}
 console.log('Tortoises: meals',meals,'first at s',first|0,'two at once s',both/60|0,'food left',food.filter(f=>f.left).length,'beak miss',miss.toFixed(3),'beak above ground',low.toFixed(3),'beak step',head.toFixed(3),'body step',step.toFixed(3),'turn',turn.toFixed(3))
 assert.ok(meals>5&&first<120&&food.some(f=>!f.left&&!f.g.visible),'the food gets eaten')
 assert.ok(miss<.12&&low>-.01,'beaks reach the food, not the ground under it');assert.ok(head<.03&&step<.02&&turn<.02,'smooth');assert.equal(shut,0,'mouths shut afterwards')
}).toString().slice(5,-1)+'}',context)
