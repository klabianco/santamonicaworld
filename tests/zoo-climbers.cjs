// Sun bears, macaques and bonobos climb onto their platforms and back without jumping, and the bears walk pigeon-toed.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const read=f=>fs.readFileSync(__dirname+'/../wild-walk/'+f+'.js','utf8')
const walk=read('walk'),ctx=vm.createContext({assert,console})
vm.runInContext(read('three'),ctx)
vm.runInContext(`{let k=${+process.env.ZOO_SEED||2718};Math.random=()=>((k=k*16807%2147483647)/2147483647)}
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function H(x,z){return .06*x}
function detail(m){return m}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
trunkGap=()=>9;inside=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[d,e]=p[j];if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c};lifeCam=null
const nobody=()=>{for(const a of [...ACTORS])ACTORS.delete(a)}
function watch(label,deck,secs,body){
 const A=[...ACTORS],last=A.map(a=>a.g.position.clone()),yaw=A.map(a=>a.g.rotation.y),tilt=A.map(a=>a.g.userData.body.rotation.x),up=A.map(()=>false)
 let step=0,turn=0,lean=0,climbs=0,downs=0,groomed=0
 for(let n=0;n<60*secs;n++)A.forEach((a,i)=>{
   a.brain(a,n/60,1/60);const g=a.g,p=g.position
   if(n>60){step=Math.max(step,p.distanceTo(last[i]));turn=Math.max(turn,Math.abs(wrapA(g.rotation.y-yaw[i])));lean=Math.max(lean,Math.abs(g.userData.body.rotation.x-tilt[i]))}
   last[i].copy(p);yaw[i]=g.rotation.y;tilt[i]=g.userData.body.rotation.x;if(g.userData.grooming)groomed++
   const y=deck(p);if(Math.abs(p.y-y)<.01){if(!up[i]){up[i]=true;climbs++}}else if(p.y<y-1&&up[i]){up[i]=false;downs++}
   assert.ok([p.x,p.y,p.z,g.rotation.y].every(Number.isFinite),label+' lost its place')
 })
 console.log(label+':',A.length,'animals, up',climbs,'down',downs,'largest step',step.toFixed(3),'turn',turn.toFixed(3),'lean',lean.toFixed(3),'grooming s',groomed/60|0)
 assert.ok(climbs>3&&downs>2,label+' climbs up and down')
 assert.ok(step<.13&&turn<.13&&lean<.2,label+' jumped')
 return groomed
}
const ANDEAN_YARD=[[55,161],[80,134],[65,121],[43,138],[55,161]]
const BONOBO_YARD=[[-77.3,343.7],[-80.6,350.1],[-79.4,355.5],[-77.9,356.7],[-75.8,358.3],[-74.9,357.2],[-64.3,363.5],[-60.8,364.5],[-55.5,364.5],[-48.2,362.6],[-40.9,344.4],[-46.2,347.6],[-52.6,350.3],[-54.5,353.7],[-61.4,352.6],[-65.1,348.9],[-66.3,346.3],[-77.3,343.7]]
const near=(x,z)=>x>-57&&x<-21&&z>144&&z<166
sunBears([-39.1,H(-40)+3.6,150,-40],near)
for(const a of ACTORS){a.g.updateMatrixWorld(true)
 // Where the claws are, compared with the middle of the leg.
 const claws=a.g.userData.legs.map(l=>{let x=0,n=0;l.children.forEach(m=>{const q=m.geometry.attributes.position,v=new V();m.updateMatrix();for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i).applyMatrix4(m.matrix);if(v.y<-.45&&Math.hypot(v.x,v.z)>.19){x+=v.x;n++}}});return x/n})
 console.log('Claws turned in, m:',claws.map(v=>v.toFixed(3)).join())
 assert.ok(claws[0]>.05&&claws[1]<-.05&&claws[2]>.03&&claws[3]<-.03,'the feet turn in')}
watch('Sun bears',()=>H(-40)+3.6,1200);nobody()
const plats=[[-29.1,H(-30)+3.3,150,-30],[-49.1,H(-50)+4,158,-50]]
assert.ok(watch('Macaques',(macaqueTroop(plats,near),p=>p.x>-40?plats[0][1]:plats[1][1]),1200)>60,'macaques groom');nobody()
// They stuff their cheeks on the ground and empty them up on a platform.
macaqueTroop(plats,near)
{const A=[...ACTORS],was=A.map(a=>a.g.userData.food.full),v=new V(),w=new V(),arm=A.map(()=>[0,0]);let bites=0,filled=0,emptied=0,low=0,jerk=0,reach=0,big=0;const k0=A.map(()=>-1)
 for(let n=0;n<60*900;n++)A.forEach((a,i)=>{a.brain(a,n/60,1/60);const u=a.g.userData,F=u.food,p=a.g.position,up=p.y>H(p.x,p.z)+2
   if(F.k>=0&&k0[i]<0){bites++;if(up)low++}
   if(F.k>1.25&&k0[i]>=0&&k0[i]<=1.25){a.g.updateWorldMatrix(true,true);u.morsel[F.arm].getWorldPosition(v);w.set(0,-.034,.12).applyMatrix4(u.head.matrixWorld);reach=Math.max(reach,v.distanceTo(w))}
   for(const j of [0,1]){const r=u.legs[j].rotation.x;if(F.k>=0&&k0[i]>=0)jerk=Math.max(jerk,Math.abs(r-arm[i][j]));arm[i][j]=r}
   if(F.full<was[i]&&!up)low++
   if(F.full>.9&&was[i]<=.9)filled++;if(F.full<=.02&&was[i]>.02)emptied++
   if(F.full>.99)big=Math.max(big,u.pouch[0].scale.y);was[i]=F.full;k0[i]=F.k})
 console.log('Cheek pouches: mouthfuls',bites,'filled',filled,'emptied up high',emptied,'in the wrong place',low,'hand to mouth',reach.toFixed(3),'arm step',jerk.toFixed(3),'pouch',big.toFixed(3))
 assert.ok(bites>30&&filled>4&&emptied>4&&low===0,'monkeys fill and empty their cheeks')
 assert.ok(reach<.09&&jerk<.14&&big>.045,'mouthfuls reach the mouth')}
nobody()
// The sloth climbs over its branch and sleeps curled in the fork, all of it slowly.
{globalThis.EarthMotion={wall(){}};globalThis.trailSolids=[];AREA_HOOKS.find(q=>q[0]===-180&&q[1]===162)[2]()
 const a=[...ACTORS][0],g=a.g,u=g.userData,v=new V(),last=u.body.getWorldPosition(new V());let step=0,turn=0,balls=0,was=0,time=0,hang=0,yaw=g.rotation.y,roll=g.rotation.z,rest=0,flat=1
 for(let n=0;n<60*3600;n++){a.brain(a,n/60,1/60);u.body.getWorldPosition(v);step=Math.max(step,v.distanceTo(last));last.copy(v)
   turn=Math.max(turn,Math.abs(wrapA(g.rotation.y-yaw)),Math.abs(g.rotation.z-roll));yaw=g.rotation.y;roll=g.rotation.z
   const ball=u.ball===1;if(ball){time+=1/60;rest=v.y-g.position.y;flat=Math.min(flat,Math.abs(Math.abs(g.rotation.z)/Math.PI))}if(ball&&!was)balls++;if(Math.abs(g.rotation.z)<.01)hang+=1/60;was=ball}
 console.log('Sloth: balls',balls,'curled s',time|0,'hanging s',hang|0,'fastest m/s',(step*60).toFixed(3),'turn rad/s',(turn*60).toFixed(2),'ball above branch',rest.toFixed(3))
 assert.ok(balls>1&&time>400&&hang>400,'the sloth hangs and curls up')
 assert.ok(step*60<.16&&turn*60<.41&&flat>.999&&rest>.2&&rest<.24,'at sloth pace, resting on the branch')}
nobody()
const frame={x:-66,z:356.5,y:H(-66),poles:[[-2.5,-2],[2.5,-2],[2.5,2],[-2.5,2]]}
for(const [x,z] of [[-56,358],[-71,352]])actor(()=>apeActor(x,z,0,.62,false,true),g=>climberApe(g,BONOBO_YARD,frame,null))
watch('Bonobos',()=>frame.y+3.08,1200)
`,ctx)
