// The floss silk trees across from the Zoo exit follow the zoo's calendar: pink in autumn, pods in winter, white fluff in spring.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f),'utf8')
const walk=read('walk.js'),areas=read('areas.js'),context=vm.createContext({assert,console,map:JSON.parse(read('map.json'))})
vm.runInContext(read('three.js'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],solids=[],trailSolids={}
const EarthMotion={addPackSolid:(s,...a)=>solids.push(a)};function H(x,z){return .01*(x-232)}
let month=0;const habitatClock=()=>({month,hour:11})
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${areas.slice(areas.indexOf('const FLOSS_TREES='),areas.indexOf('// Firespike in Fern Canyon'))}
`,context)
vm.runInContext('('+(()=>{
 const pinks=['#e0609a','#ea86b2','#d1487f'],greens=['#8f9a45','#a9a34c','#77893d','#5c8c34','#6f9d3e','#4b7a2e'],verts=(p,c)=>p.filter(q=>c.includes(q[2])).reduce((n,q)=>n+q[1].attributes.position.count,0)
 const year=[],hook=AREA_HOOKS.find(h=>Math.hypot(h[0]-232,h[1]-284)<20)[2];assert.ok(hook)
 for(month=0;month<12;month++){parts.length=0;const g0=scene.children.length;hook();assert.ok(parts.length>200);scene.updateMatrixWorld(true)
   const p=parts.slice(),box=new T.Box3(),v=new V(),reach=[];let total=0,low=99
   for(const [m,g] of p){const a=g.attributes.position;total+=a.count;assert.ok(g.attributes.normal&&g.attributes.uv);for(let i=0;i<a.count;i+=3){v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);assert.ok(Number.isFinite(v.x+v.y+v.z));box.expandByPoint(v);if(Math.hypot(v.x-232,v.z-284)>2&&Math.hypot(v.x-249,v.z-289.5)>2)low=Math.min(low,v.y-H(v.x,v.z))}}
   const count=c=>p.filter(q=>q[2]===c).length
   year.push({pink:verts(p,pinks),leaf:verts(p,greens),pods:count('#7d9a4d')+count('#93a35a'),fluff:count('#fbfaf4'),total,low,size:box.getSize(new V()).toArray()})
   for(const c of scene.children.slice(g0))scene.remove(c)}
 console.log('Floss silk year:',JSON.stringify(year.map(y=>[y.pink,y.leaf,y.pods,y.fluff,y.total,+y.low.toFixed(1)])),year[8].size.map(q=>q.toFixed(1)).join(' x '))
 const [jan,,mar,apr,,jun,,,sep,oct,,dec]=year
 assert.ok(sep.pink>4*sep.leaf&&oct.pink>4*oct.leaf,'pink in autumn, with the leaves dropped')
 assert.ok([jan,dec].every(y=>!y.pink&&y.pods>100&&!y.fluff&&y.leaf<jun.leaf*.06),'green pods on bare branches in winter')
 assert.ok([mar,apr].every(y=>y.fluff>80&&!y.pink),'white floss in spring');assert.ok(jun.leaf>0&&!jun.pink&&!jun.pods&&!jun.fluff,'green in summer')
 assert.ok(year.every(y=>y.low>2.3),'nobody walks into a branch');assert.ok(year.every(y=>y.total<200000),'light enough to build')
 assert.equal(solids.length,2);for(const [x,z,r] of solids){assert.ok(r>.4&&r<.8)
   for(const [,w,,q] of map.paths)for(let i=1;i<q.length;i++){const [a,b]=q[i-1],[c,d]=q[i],t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2||1)));assert.ok(Math.hypot(a+(c-a)*t-x,b+(d-b)*t-z)>w/2+r+1,'the trunks stand clear of every path')}}
}).toString()+')()',context)
