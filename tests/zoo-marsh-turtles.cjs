// The wood and spotted turtles of Marsh Meadows: they bask, swim and haul out, and the young one climbs onto the big one's back.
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
${areas.slice(areas.indexOf('// The wood and spotted turtles of Marsh Meadows'),areas.indexOf('function basecampCrocodile('))}
${areas.slice(areas.indexOf('// Turtles sharing one log.'),areas.indexOf('function basecampMarsh('))}
${areas.slice(areas.indexOf('const tamarinTailPath='),areas.indexOf('// Parker Aviary ('))}
`,context)
vm.runInContext('var nearest=()=>null,habitatObjects=()=>[],trunkGap=()=>9',context)
vm.runInContext(`{let k=${+process.env.ZOO_SEED||2718};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
for(const hour of [10,22])vm.runInContext('{const hour='+hour+';'+(()=>{
 habitatClock=()=>({hour,month:11,second:1});const wy=84.9,x0=211,z0=463.9,x1=215.5,z1=466.4,a=Math.atan2(z0-z1,x1-x0),len=Math.hypot(x1-x0,z1-z0),ex=(x1-x0)/len,ez=(z1-z0)/len,old=new Set(ACTORS)
 // Open water on the visitors' side of the log.
 const swims=(p,q,m)=>{const o=(q[0]-x0)*Math.sin(a)+(q[1]-z0)*Math.cos(a);return o>m&&o<3&&Math.abs(q[0]-x0)<7}
 marshTurtles([x0,z0,x1,z1,.28,.1],wy,a,[[.28,1],[.336,.42,true],[.415,.55],[.71,.55]],swims)
 const N=[...ACTORS].filter(a=>!old.has(a)),T0=N.map(a=>a.g.userData.turtle),lp=N.map(a=>a.g.position.clone()),lq=N.map(a=>a.g.quaternion.clone()),box=new T.Box3(),box2=new T.Box3(),seen=N.map(()=>new Set()),was=N.map(()=>'')
 assert.equal(N.length,4);assert.equal(T0[1].mode,'atop')
 let step=0,turn=0,climbs=0,atop=0,swimGap=9,ride=[9,-9],belly=[9,-9],left=0,basks=0,wet=0,sunk=9;const frames=60*3000
 for(let n=0;n<frames;n++){for(const b of N)b.brain(b,n/60,1/60)
   N.forEach((b,i)=>{const p=b.g.position,m=T0[i].mode;if(!Number.isFinite(p.lengthSq()+b.g.quaternion.x))throw Error('turtle position')
     if(m!=='slide'&&was[i]!=='slide')step=Math.max(step,p.distanceTo(lp[i]));lp[i].copy(p);turn=Math.max(turn,b.g.quaternion.angleTo(lq[i]));lq[i].copy(b.g.quaternion);seen[i].add(m);if(i===1&&m==='atop'&&was[1]==='up')climbs++;was[i]=m
     if(m==='bask'||m==='atop')basks++;else if(m==='swim'||m==='back')wet++
     if(i&&m!=='swim'&&m!=='back')return
     N.forEach((c,j)=>{if(j>i&&(T0[j].mode==='swim'||T0[j].mode==='back')&&(m==='swim'||m==='back'))swimGap=Math.min(swimGap,p.distanceTo(c.g.position)/(.105*(T0[i].size+T0[j].size)))})})
   if(T0[1].mode==='atop'){atop++;if(T0[0].mode!=='bask')left++}
   if(n%240===0)N.forEach((b,i)=>{const m=T0[i].mode;if(m!=='atop'&&(m!=='bask'||T0[i].k<1))return
     b.g.updateMatrixWorld(true);box.setFromObject(b.g,true);const s=T0[i].s,q=s/len,top=wy+.05+.1*q+.28-.005
     if(m==='bask')belly=[Math.min(belly[0],box.min.y-top),Math.max(belly[1],box.min.y-top)]
     else if(T0[i].k===1){const h=b.g.position.y-N[0].g.position.y;ride=[Math.min(ride[0],h),Math.max(ride[1],h)]}})}
 console.log('Marsh turtles at',hour,JSON.stringify({climbs,atop:+(atop/frames).toFixed(2),step:+step.toFixed(4),turn:+turn.toFixed(4),swimGap:+swimGap.toFixed(2),ride:ride.map(v=>+v.toFixed(4)),belly:belly.map(v=>+v.toFixed(4)),left,basks,wet}),seen.map(s=>[...s].join(' ')).join(' | '))
 assert.ok(step<.012&&turn<.09,'smooth')
 assert.equal(left,0,'the big turtle stays put while it is sat on')
 if(hour===10){assert.ok(climbs>=3&&atop/frames>.2,'climbs up again and again');for(const s of seen)for(const m of ['bask','slide','swim','back','climb'])assert.ok(s.has(m),m);assert.ok(ride[0]>.07&&ride[1]<.095,'on top of the shell');assert.ok(belly[0]>-.024&&belly[1]<.003,'on the log, whose sides curve away under the feet');assert.ok(swimGap>.55,'swimmers keep apart')}
 else for(const m of was)assert.equal(m,'swim','in the water at night')
 for(const b of [...ACTORS])if(!old.has(b))ACTORS.delete(b)
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
