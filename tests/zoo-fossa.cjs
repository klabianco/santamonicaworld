// The fossa climbs its tree and comes down head first, keeps to its side of the wall, and doesn't walk through its log.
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
trunkGap=()=>9;lifeCam=null
const inside=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[e,f]=p[j];if((b>z)!==(f>z)&&x<(e-a)*(z-b)/(f-b)+a)c=!c}return c}
const wall=[[-8,2.2],[-1,2.2],[3,1.6],[9,.4]],data={rails:[]},nearest=()=>({X:0,Z:-9,d:9});data.rails[10]=['retaining_wall',wall]
fossaLife(0,H(0,0),0,()=>true,[.3,-2.4,2.1])
const a=[...ACTORS].pop(),g=a.g,p=g.position,u=g.userData,was0=p.clone(),rot0=g.quaternion.clone(),seen={},nose=new V(),tail=new V()
let step=0,turn=0,log=0,climbs=0,was=null,top=0,hopped=0
for(let n=0;n<60*2400;n++){a.brain(a,n/60,1/60)
 const d=p.distanceTo(was0),q=2*Math.acos(Math.min(1,Math.abs(g.quaternion.dot(rot0)))),up=p.y-H(p.x,p.z);was0.copy(p);rot0.copy(g.quaternion)
 if(n){step=Math.max(step,d);turn=Math.max(turn,q)}
 assert.ok([p.x,p.y,p.z].every(Number.isFinite))
 const c=u.climb||null;if(c&&!was)climbs++;was=c
 assert.ok(up>-.01,'under the ground')
 for(let i=1;i<wall.length;i++){const [ax,az]=wall[i-1],[bx,bz]=wall[i];if(p.x>=ax&&p.x<bx)assert.ok(p.z<az+(bz-az)*(p.x-ax)/(bx-ax)-.4,'over the wall')}
 if(up<.02&&Math.abs(p.x)<1.6&&Math.abs(p.z-.2-p.x*.12)<.3)log++
 if(up>.3&&!c)hopped++
 if(c==='up'||c==='down'){top=Math.max(top,up);g.updateWorldMatrix(true,true);u.head.localToWorld(nose.set(0,0,.15));u.tail.localToWorld(tail.set(0,0,-.3))
   if(c==='up')assert.ok(nose.y>tail.y+.5,'goes up head first');else assert.ok(nose.y<tail.y-.5,'comes down head first')
   assert.ok(Math.hypot(nose.x-.3,nose.z+2.4)>.17,'nose in the trunk');seen[c]=1}}
console.log('Fossa: climbs',climbs,'top',top.toFixed(2),'largest step',step.toFixed(3),'largest turn',turn.toFixed(3),'frames in log',log,'on log',hopped)
assert.ok(climbs>4&&seen.up&&seen.down&&hopped>0);assert.ok(step<.08,'no jumps');assert.ok(turn<.15,'no snaps');assert.equal(log,0)
`,ctx)
