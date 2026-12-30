// The ocelot: it sleeps draped along its limb, wakes, yawns, stretches and walks to a deck and back; its feet stay on the wood.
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
 let hour=12;habitatClock=()=>({month:11,hour});H=()=>85
 const A=ocelot(),g=A.g,u=g.userData,p=g.position,D=OCELOT_LIMB,v=new V(),lp=p.clone(),lq=g.quaternion.clone(),js=()=>[u.body,u.head,...u.seg,...u.legs]
 const r={step:0,turn:0,joint:0,sink:0,foot:[9,-9],edge:9,hang:-9,wood:9,tail:9},n={sleep:0,bow:0,turn:0,yawn:0},m2=v=>{const x=v.x-D.x,z=v.z-D.z;return [x*Math.sin(D.a)+z*Math.cos(D.a),v.y-D.y,x*Math.cos(D.a)-z*Math.sin(D.a)]}
 let was=js().map(m=>m.quaternion.clone()),by=u.body.position.y,mode='',yawning=false
 const low=l=>{let best=null;l.traverse(m=>{if(!m.isMesh)return;const q=m.geometry.attributes.position;for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i);m.localToWorld(v);if(!best||v.y<best.y)best=v.clone()}});return m2(best)}
 const run=(from,to)=>{for(let k=from;k<to;k++){A.brain(A,k/60,1/60);if(u.mode!==mode){mode=u.mode;if(mode in n)n[mode]++}
   if(u.yawning>.9&&!yawning){n.yawn++;yawning=true}else if(u.yawning<.5)yawning=false
   if(k>120){r.step=Math.max(r.step,p.distanceTo(lp));r.turn=Math.max(r.turn,g.quaternion.angleTo(lq));r.sink=Math.max(r.sink,Math.abs(u.body.position.y-by));js().forEach((m,i)=>r.joint=Math.max(r.joint,m.quaternion.angleTo(was[i])))}
   lp.copy(p);lq.copy(g.quaternion);by=u.body.position.y;js().forEach((m,i)=>was[i].copy(m.quaternion))
   if(k%47)continue;g.updateMatrixWorld(true)
   if(u.low<.01){const f=u.legs.map(low);r.foot=[Math.min(r.foot[0],...f.map(q=>q[1])),Math.max(r.foot[1],Math.min(...f.map(q=>q[1])))]
     for(const q of f)r.edge=Math.min(r.edge,Math.abs(q[0])<D.deck-D.half?.075-Math.abs(q[2]):Math.min(D.half-Math.abs(q[2]),D.deck+D.half-Math.abs(q[0])))}
   if(u.hang>.99){for(const l of u.legs){r.hang=Math.max(r.hang,low(l)[1]);for(const d of [-.3,-.4,-.5]){const q=m2(l.localToWorld(v.set(0,d,0)));r.wood=Math.min(r.wood,Math.hypot(q[1]+D.r,q[2])-D.r)}}
     u.seg.forEach((l,i)=>{const q=m2(l.localToWorld(v.set(0,0,-.15)));r.tail=Math.min(r.tail,Math.hypot(q[1]+D.r,q[2])-D.r)})}}}
 run(0,60*900);hour=22;run(60*900,60*1200)
 console.log('Ocelot:',JSON.stringify({n,r}))
 assert.ok(n.sleep>=4&&n.bow>=3&&n.turn>=3&&n.yawn>=4,'sleeps, yawns, stretches, walks')
 assert.ok(r.step<.008&&r.turn<.04&&r.joint<.12&&r.sink<.03,'smooth')
 assert.ok(r.foot[0]>-.02&&r.foot[1]<.02,'feet on the wood');assert.ok(r.edge>-.02,'feet never off the side')
 assert.ok(r.hang<-.1,'legs hang down');assert.ok(r.wood>.005&&r.tail>.01,'legs and tail outside the limb')
}).toString().slice(5,-1)+'}',context)
