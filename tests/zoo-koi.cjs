// The ten koi of Terrace Lagoon: they keep to open water, come to a visitor on the footbridge, gulp there, and drift off again.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f+'.js'),'utf8')
const walk=read('walk'),context=vm.createContext({assert,console})
vm.runInContext(read('three'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function detail(m){return m}
function H(x,z){return 0}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
`,context)
vm.runInContext(`{let k=${+process.env.ZOO_SEED||2718};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
vm.runInContext('var data={trees:[],water:'+JSON.stringify(JSON.parse(fs.readFileSync(path.join(__dirname,'../wild-walk/map.json'),'utf8')).water)+'};'+walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant segments')),context)
vm.runInContext('{'+(()=>{
 let hour=11;H=()=>87;habitatClock=()=>({month:4,hour});lifeCam={position:new V(143,89.7,205)}
 const [one]=[koiPond()],u=one.g.userData,F=u.fish,mesh=one.g.children.find(c=>c.isMesh),P=mesh.geometry.attributes.position;assert.equal(F.length,10)
 const r={out:0,step:0,turn:0,close:9,far:0,came:0,gulps:0,left:0,moved:0,night:0,high:0},was=F.map(f=>[f.x,f.z,f.yaw]);let n=0
 const run=(sec,each)=>{for(let i=0;i<sec*60;i++,n++){one.brain(one,n/60,1/60);F.forEach((f,j)=>{const w=was[j],d=Math.hypot(f.x-w[0],f.z-w[1]);r.moved+=d;r.step=Math.max(r.step,d);r.turn=Math.max(r.turn,Math.abs(wrapA(f.yaw-w[2])));was[j]=[f.x,f.z,f.yaw];if(!koiWater(f.x,f.z))r.out++});each?.(i)
   if(n%30===0){for(let v=0;v<P.count;v++){const y=P.getY(v);if(!(y>.004&&y<.09))r.high++}}}}
 run(240);assert.ok(r.moved/240/10>.05,'they swim about: '+r.moved);const spread=()=>F.reduce((a,f)=>a+Math.hypot(f.x-143,f.z-184.2),0)/10
 r.far=spread()
 for(const [x,side] of [[144.1,'west'],[145.4,'east']]){lifeCam.position.set(143,89.7,205);run(45);lifeCam.position.set(x,90,184.2);run(40)
   const near=F.filter(f=>f.held);r.came=side==='west'?near.length:Math.min(r.came,near.length);assert.ok(near.every(f=>side==='west'?f.x<143.6:f.x>145.9),'gathered on the visitor\'s side: '+side)
   run(6,()=>{for(const f of near)if(f.open>.8)r.gulps++;for(const a of near)for(const b of near)if(a!==b)r.close=Math.min(r.close,Math.hypot(a.x-b.x,a.z-b.z))})
   assert.ok(near.every(f=>f.deep<.1&&Math.abs(wrapA(f.spot.face-f.yaw))<.6),'at the surface, facing the visitor')}
 run(80);r.left=F.filter(f=>f.held).length
 lifeCam.position.set(143,89.7,205);hour=23;run(60);const a=r.moved;run(120);r.night=(r.moved-a)/120/10
 console.log('Koi:',JSON.stringify(r));assert.equal(r.out,0,'in open water');assert.ok(r.came>=8,'most of them come');assert.ok(r.gulps>300&&r.left===0,'they gulp, then lose interest')
 assert.ok(r.step<.014&&r.turn<.022&&r.close>.24,'smooth, and not piled up');assert.equal(r.high,0,'lies at the surface');assert.ok(r.night<.05,'quiet at night')
}).toString().slice(5,-1)+'}',context)
