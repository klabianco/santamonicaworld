// The toucan pair: picks a fruit, tosses it bill to bill without it ever jumping, and one bird eats it.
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
 let hour=11;H=()=>0;habitatClock=()=>({month:4,hour});const old=new Set(ACTORS),kids=new Set(scene.children);toucanPair(0,2,0)
 const N=[...ACTORS].filter(a=>!old.has(a));assert.equal(N.length,2);const [A,B_]=N,ua=A.g.userData,ub=B_.g.userData,p=new V(),q=new V()
 const fruit=scene.children.filter(o=>!kids.has(o)&&o.visible===false)[0];assert.ok(fruit,'the fruit starts hidden')
 const seen={},eaten=[0,0],throws=[0,0];let was='',jump=0,gap=0,held=0,seenF=false,last=new V(),turn=0,lq=N.map(()=>null),apart=9
 for(let n=0;n<60*900;n++){for(const a of N)a.brain(a,n/60,1/60);const m=ua.mode,w=ua.mine?0:1
   if(m!==was){seen[m]=(seen[m]||0)+1;if(m==='eat')eaten[w]++;if(m==='toss')throws[w]++;was=m}
   N.forEach((a,i)=>{const h=a.g.userData.head.quaternion;if(lq[i])turn=Math.max(turn,h.angleTo(lq[i]));lq[i]=h.clone()})
   if(fruit.visible){if(seenF)jump=Math.max(jump,fruit.position.distanceTo(last));last.copy(fruit.position);seenF=true
     if(m==='hold'&&n%5===0){const u=N[w].g.userData;N[w].g.updateMatrixWorld(true);u.tip.getWorldPosition(p);held=Math.max(held,p.distanceTo(fruit.position))}}else seenF=false
   if(n%30===0){N.forEach(a=>a.g.updateMatrixWorld(true));apart=Math.min(apart,ua.tip.getWorldPosition(p).distanceTo(ub.tip.getWorldPosition(q)))}}
 hour=22;for(let n=60*900;n<60*990;n++)for(const a of N)a.brain(a,n/60,1/60)
 console.log('Toucans:',JSON.stringify(seen),'throws',throws,'eaten',eaten,'fruit step',jump.toFixed(3),'held off tip',held.toFixed(3),'head turn',turn.toFixed(3),'bills apart',apart.toFixed(2),'night',ua.mode)
 assert.ok(seen.fly>60&&Math.min(...throws)>20&&Math.min(...eaten)>=1,'both throw, both eat');assert.ok(jump<.075&&held<.05,'the fruit never jumps');assert.ok(turn<.2&&apart>.1,'no snapping heads or crossed bills');assert.equal(ua.mode,'rest');assert.equal(fruit.visible,false)
}).toString().slice(5,-1)+'}',context)
