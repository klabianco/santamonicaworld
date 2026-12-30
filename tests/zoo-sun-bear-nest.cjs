// A sun bear climbs into its nest, scoops in leafy sprigs with its forepaws, lounges facing the visitors, and climbs down.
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
const ANDEAN_YARD=[[55,161],[80,134],[65,121],[43,138],[55,161]]
{const near=(x,z)=>x>-57&&x<-21&&z>144&&z<166
const W=sunBearNest(-36.4,165.9,[-37.5,173.8]);sunBears([-39.1,H(-40)+3.6,150,-40],near,W)
const A=[...ACTORS],B=A.filter(a=>a.g.userData.species),last=B.map(a=>a.g.position.clone()),yaw=B.map(a=>a.g.rotation.y),v=new V(),w=new V(),parts=B.map(a=>[a.g.userData.body,a.g.userData.head,...a.g.userData.legs]),was=parts.map(q=>q.map(o=>[o.rotation.x,o.rotation.y,o.rotation.z,o.position.y,o.position.z]))
let step=0,turn=0,joint=0,shift=0,visits=0,lounge=0,scoops=0,reach=0,aim=0,both=0,sprig=0,wilt=0,floor=[9,-9],inNest=B.map(()=>false),sp=W.sprigs.map(l=>l.position.clone()),pop=0
assert.equal(B.length,2);const secs=2400
for(let n=0;n<60*secs;n++){const pre=W.twigs.map(q=>q.in);for(const a of A)a.brain(a,n/60,1/60)
 let lying=0
 B.forEach((a,i)=>{const g=a.g,u=g.userData,p=g.position;assert.ok(Number.isFinite(p.lengthSq()+g.rotation.y),'lost')
   if(n>60){step=Math.max(step,p.distanceTo(last[i]));turn=Math.max(turn,Math.abs(wrapA(g.rotation.y-yaw[i])))}last[i].copy(p);yaw[i]=g.rotation.y
   const here=Math.hypot(p.x-W.x,p.z-W.z)<.45&&Math.abs(p.y-W.y)<.02
   parts[i].forEach((o,k)=>{const q=[o.rotation.x,o.rotation.y,o.rotation.z,o.position.y,o.position.z];if(here)q.forEach((x,j)=>{const d=Math.abs(x-was[i][k][j]);if(j<3)joint=Math.max(joint,d);else shift=Math.max(shift,d)});was[i][k]=q})
   if(here&&!inNest[i]){inNest[i]=true;visits++}if(p.y<W.y-1)inNest[i]=false
   if(here&&u.lie===1){lying++;lounge+=1/60;aim=Math.max(aim,Math.abs(wrapA(g.rotation.y-W.yaw)))
     if(n%120===0){g.updateMatrixWorld(true);const y=new T.Box3().setFromObject(u.body.children.find(m=>m.isMesh)||u.body,true).min.y-W.y;floor=[Math.min(floor[0],y),Math.max(floor[1],y)]}
     W.twigs.forEach((q,k)=>{if(pre[k]<.05&&q.in>=.05){scoops++;g.updateMatrixWorld(true);v.set(0,-.46,.1).applyMatrix4(u.legs[k%2].matrixWorld);W.sprigs[k].getWorldPosition(w);reach=Math.max(reach,v.distanceTo(w))}})}})
 both=Math.max(both,lying)
 W.sprigs.forEach((l,k)=>{const d=l.position.distanceTo(sp[k]);if(n&&W.twigs[k].grown>.02&&l.scale.x>.02)pop=Math.max(pop,d);sp[k].copy(l.position)})}
console.log('Sun bear nest:',JSON.stringify({visits,lounge:lounge|0,scoops,reach:+reach.toFixed(3),step:+step.toFixed(4),turn:+turn.toFixed(4),joint:+joint.toFixed(4),shift:+shift.toFixed(4),aim:+aim.toFixed(3),both,floor:floor.map(q=>+q.toFixed(3)),pop:+pop.toFixed(3)}))
assert.ok(visits>=3&&scoops>=visits*8-8&&scoops<=visits*8,'builds and lounges');assert.ok(lounge>200,'lounges');assert.ok(both<2,'one at a time')
assert.ok(step<.03&&turn<.08&&joint<.12&&shift<.02&&pop<.04,'smooth')
assert.ok(reach<.15,'the paw meets the sprig');assert.ok(aim<.13,'faces the visitors');assert.ok(floor[0]>-.12&&floor[1]<.06,'lying in the bowl')}
`,ctx)
