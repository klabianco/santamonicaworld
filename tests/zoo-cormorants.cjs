// The African Marsh cormorants: every nest behaviour turns up, nothing jumps, and the diver stays in the pond.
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
 const old=new Set(ACTORS),edge=(k,q=1)=>[4.1*q*Math.cos(k),2.6*q*Math.sin(k)]
 cormorantColony({nests:[[5,1.6,0],[3,.8,-3]],perch:[[6,2.4,0,0],[-4.3,.5,0,1]],lvl:0,edge})
 const N=[...ACTORS].filter(a=>!old.has(a)),birds=N.flatMap(a=>(a.g.userData.pair||[a.g])),tip=b=>b.userData.head.localToWorld(new V(0,0,.13)),last=birds.map(()=>null)
 let jump=0,out=0,deep=0,cross=9,worst=''
 for(let n=0;n<60*600;n++){for(const a of N)a.brain(a,n/60,1/60)
   const s=N[4].g,p=s.position;if((p.x/4.1)**2+(p.z/2.6)**2>.95)out++;deep=Math.min(deep,p.y)
   if(n%5===0){birds.forEach((b,i)=>{b.updateWorldMatrix(true,true);const q=tip(b);if(last[i]&&!(i===6&&N[4].g.userData.act!=='swim')){const d=q.distanceTo(last[i]);if(d>jump){jump=d;worst=i+' '+N.map(a=>a.g.userData.act).join(' ')}};last[i]=q})
     for(const a of N)if(a.g.userData.act==='twine'){const [A,D]=a.g.userData.pair.map(b=>b.userData.up.getWorldPosition(new V()));cross=Math.min(cross,A.distanceTo(D))}}}
 const seen=N.map(a=>Object.keys(a.g.userData.seen).sort().join('/'))
 console.log('Cormorants:',birds.length,'behaviours',seen.join(' | '),'fastest bill move in 5 frames',jump.toFixed(3),worst,'diver outside',out,'deepest',deep.toFixed(2),'necks within',cross.toFixed(3))
 assert.equal(N.length,5);for(const s of seen.slice(0,2))assert.equal(s,'rest/sticks/twine/wave');assert.equal(seen[3],'dry/preen/rest');assert.equal(seen[4],'dive/swim/under')
 assert.ok(jump<.2,'no jumps');assert.equal(out,0);assert.ok(cross<.14,'necks meet')
}).toString().slice(5,-1)+'}',context)
