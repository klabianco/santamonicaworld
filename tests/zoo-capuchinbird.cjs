// The capuchinbirds' call: breathe in, lean back, cowl out; the second bird answers part way through; quiet at night.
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
 let hour=11;H=()=>0;habitatClock=()=>({month:4,hour});const old=new Set(ACTORS);capuchinCall(0,2,0)
 const N=[...ACTORS].filter(a=>!old.has(a));assert.equal(N.length,2);const calls=[0,0],was=[-1,-1],lq=[null,null],lags=[],start=[0,0],p0=N.map(a=>a.g.position.clone())
 let turn=0,both=0,back=0,fwd=0,cowl=0,idle=0,quiet=0,night=0
 for(let n=0;n<60*1000;n++){if(n===60*900)hour=22;N.forEach((a,i)=>{a.brain(a,n/60,1/60);const u=a.g.userData
     if(was[i]<0&&u.q>=0){calls[i]++;start[i]=n;if(n>60*930)night++;if(i!==u.st.lead)lags.push((n-start[u.st.lead])/60)}was[i]=u.q
     const q=a.g.quaternion.clone().multiply(u.body.quaternion).multiply(u.head.quaternion);if(lq[i])turn=Math.max(turn,q.angleTo(lq[i]));lq[i]=q
     if(u.q>3&&u.q<4){back=Math.min(back,u.lean);cowl=Math.max(cowl,u.ruff)}if(u.q>1&&u.q<1.7)fwd=Math.max(fwd,u.lean);if(u.q<0)idle=Math.max(idle,Math.abs(u.jaw.rotation.x)*(u.ruff<.02));assert(a.g.position.distanceTo(p0[i])<1e-9,'feet stay put')})
   if(N.every(a=>a.g.userData.q>1.9&&a.g.userData.q<4.3))both+=1/60;if(N.every(a=>a.g.userData.q<0))quiet+=1/60}
 console.log('Capuchinbirds:',JSON.stringify({calls,lag:[Math.min(...lags),Math.max(...lags)],turn,both,quiet,back,fwd,cowl,idle,night}))
 assert(calls[0]>40&&Math.abs(calls[0]-calls[1])<=1,'both call '+calls);assert(Math.min(...lags)>1.7&&Math.max(...lags)<2.6,'answers part way through');assert(both>5,'overlap');assert(quiet>250,'rests between bouts');assert(back<-.5&&fwd>.2,'tips forward, then leans back');assert(cowl>.95);assert(turn<.09,'smooth '+turn);assert(idle<.03,'bill shut at rest');assert.equal(night,0)
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
