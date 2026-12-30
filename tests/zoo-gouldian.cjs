// Gouldian finches on the front twig: the male wipes his beak, bobs, then stands tall; the female sometimes answers; quiet at night.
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
 let hour=11;H=()=>0;habitatClock=()=>({month:4,hour});const old=new Set(ACTORS);gouldTwig()
 const N=[...ACTORS].filter(a=>!old.has(a));assert.equal(N.length,3)
 const by=r=>N.find(a=>a.g.userData.role===r),m=by('male'),f=by('female'),w=by('watch'),st=m.g.userData.st,seen={},order=[],prev=N.map(a=>a.g.position.clone())
 let was=st.ph,step=0,near=9,lift=0,tip=9,replies=0,rw=0,night=0,toward=0,away=0,tall=0,turn=0;const hq=N.map(()=>null),bill=new V()
 for(let n=0;n<60*1200;n++){if(n===60*1000)hour=20
   N.forEach((a,i)=>{a.brain(a,n/60,1/60);const p=a.g.position;step=Math.max(step,p.distanceTo(prev[i]));prev[i].copy(p);lift=Math.max(lift,p.y-1.42)
     const q=a.g.userData.head.quaternion.clone();if(hq[i])turn=Math.max(turn,q.angleTo(hq[i]));hq[i]=q})
   near=Math.min(near,m.g.position.distanceTo(f.g.position),f.g.position.distanceTo(w.g.position))
   if(st.ph!==was){seen[st.ph]=(seen[st.ph]||0)+1;order.push(st.ph);if(n>60*1030)night++;was=st.ph}
   if(n%3===0&&(m.g.userData.wk||f.g.userData.wk))for(const b of [m,f])if(b.g.userData.wk){b.g.updateMatrixWorld(true);bill.set(0,-.0022,.0232);b.g.userData.head.localToWorld(bill);tip=Math.min(tip,bill.y-1.42)}
   const r=f.g.userData.wk;if(r&&!rw)replies++;rw=r
   if(st.ph==='show'&&st.k>1){tall=Math.max(tall,-m.g.userData.body.rotation.x);m.g.updateMatrixWorld(true);const a=new V(),b=new V(0,0,.02);m.g.userData.head.localToWorld(a);m.g.userData.head.localToWorld(b);b.sub(a).z*(f.g.position.z-m.g.position.z)>0?toward++:away++}}
 console.log('Gouldian finches:',JSON.stringify({seen,step,near,lift,tip,replies,night,toward,away,tall,turn}))
 assert(seen.show>=15);for(let i=0;i+5<order.length;i+=6)assert.equal(order.slice(i,i+6).join(),'near,wipe,bob,show,back,rest')
 assert(replies>0&&replies<seen.show*.85,'she answers sometimes');assert(step<.02);assert(near>.07&&near<.11,'stops beside her '+near);assert(lift<.02)
 assert(tip>-.012&&tip<.012,'bill reaches the twig '+tip);assert.equal(away,0,'he faces her');assert(tall>1);assert(turn<.5);assert.equal(night,0)
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
