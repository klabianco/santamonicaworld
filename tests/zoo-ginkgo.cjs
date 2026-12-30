// The ginkgo at Terrace Lagoon through the year: green, gold with fallen leaves, bare, and in new leaf. Leaves flutter down.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f),'utf8')
const walk=read('walk.js'),areas=read('areas.js'),context=vm.createContext({assert,console,map:JSON.parse(read('map.json'))})
vm.runInContext(read('three.js'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],solids=[],trailSolids={}
const EarthMotion={addPackSolid:(s,...a)=>solids.push(a)};function H(x,z){return inside(x,z,data.water[0][0])?86.9:88}
const data={trees:[],water:map.water},nearest=()=>null,acts=[],actor=(b,f)=>{const a={g:b()};a.brain=f(a.g);acts.push(a);return a}
${walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant segments'))}
let month=0;const habitatClock=()=>({month,hour:11})
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${areas.slice(areas.indexOf('const GINKGO='),areas.indexOf('// Firespike in Fern Canyon'))}
`,context)
vm.runInContext('('+(()=>{
 const greens=['#94b84c','#86ad45','#a3c25a','#a9b340','#98a83c','#b6b944','#5f8f3a','#6d9c43','#527f34'],golds=['#fbcb2e','#ffd94a','#efb922'],ground=['#e6b52a','#efc646','#c99a2c'],tris=(p,c)=>p.filter(q=>c.includes(q[2])).reduce((n,q)=>n+q[1].index.count/12,0)
 const [cx,cz,tall]=GINKGO,year=[];let k=5;Math.random=()=>((k=k*16807%2147483647)/2147483647);assert.ok(AREA_HOOKS.some(h=>h[2]===lagoonGinkgo))
 for(month=0;month<12;month++){parts.length=0;const g0=scene.children.length;lagoonGinkgo();scene.updateMatrixWorld(true);const p=parts.slice(),v=new V(),box=new T.Box3();let low=9,sunk=0
   for(const [m,g,c] of p){const a=g.attributes.position;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);assert.ok(Number.isFinite(v.x+v.y+v.z));if(ground.includes(c)){const wet=inside(v.x,v.z,data.water[0][0]);if(v.y<(wet?87.53:88))sunk++;assert.ok(v.y<88.2)}else{box.expandByPoint(v);if(Math.hypot(v.x-cx,v.z-cz)>1)low=Math.min(low,v.y-88)}}}
   year.push({green:tris(p,greens),gold:tris(p,golds),ground:tris(p,ground),low,sunk,size:box.getSize(new V()).toArray()});for(const c of scene.children.slice(g0))scene.remove(c)}
 console.log('Ginkgo year:',JSON.stringify(year.map(y=>[y.green,y.gold,y.ground,+y.low.toFixed(1),y.sunk])),year[6].size.map(q=>q.toFixed(1)).join(' x '))
 const [jan,feb,,apr,,,jul,,,oct,nov,dec]=year
 assert.ok(jul.green>7000&&!jul.gold&&!jul.ground,'green in summer');assert.ok(oct.green>oct.gold*4&&nov.gold>nov.green,'turning in autumn');assert.ok(dec.gold>4000&&!dec.green&&dec.ground>1000,'gold in December, with leaves on the ground')
 assert.ok(jan.gold<300&&jan.ground>500&&!feb.gold&&!feb.green,'bare in winter');assert.ok(apr.green>4000&&!apr.gold,'new leaf in spring')
 assert.ok(year.every(y=>y.low>2.1),'nobody walks into a branch');assert.ok(year[6].size[1]>8.5&&year[6].size[1]<11&&year[6].size[0]<8,'taller than it is wide')
 assert.ok(year.every(y=>y.sunk<=y.ground*.3),'leaves lie on top');assert.equal(solids.length,1);const r=solids[0][2]
 for(const [,w,,q] of map.paths)for(let i=1;i<q.length;i++){const [a,b]=q[i-1],[c,d]=q[i],t=Math.max(0,Math.min(1,((cx-a)*(c-a)+(cz-b)*(d-b))/((c-a)**2+(d-b)**2||1)));assert.ok(Math.hypot(a+(c-a)*t-cx,b+(d-b)*t-cz)>w/2+r+.6,'the trunk stands clear of every path')}
 // Falling leaves: only from November to December, one or two at a time, landing on the bank or the water.
 assert.equal(acts.length,2);const one=acts[1],F=one.g.userData.fall,landed=new Set();let most=0,drop=0,under=0;const was=F.map(f=>f.y)
 for(let n=0;n<60*180;n++){one.brain(one,n/60,1/60);let air=0;F.forEach((f,i)=>{if(f.wait<=0){const G=inside(cx+f.x,cz+f.z,data.water[0][0])?87.53:88;if(!f.down){air++;if(f.y<was[i])drop=Math.max(drop,was[i]-f.y)}else landed.add(i);if(f.y<G)under++}was[i]=f.y});most=Math.max(most,air)}
 console.log('Falling leaves:',JSON.stringify({landed:landed.size,most,drop,under}));assert.ok(landed.size>10&&most<16&&!under,'they reach the ground and lie there');assert.ok(drop<.03,'they flutter, not drop')
}).toString()+')()',context)
