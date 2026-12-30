// The naked mole-rat colony: workers run the tunnels both ways round, the queen patrols over them and comes back to the pile.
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
vm.runInContext('{'+(()=>{
 const old=new Set(ACTORS);moleColony(0,0,0,0);const N=[...ACTORS].filter(a=>!old.has(a));assert.equal(N.length,1);const A=N[0],{W,pile,front,rear,legs}=A.g.userData
 assert.equal(W.length,7);assert.ok(W[6].queen&&W.slice(0,6).every(w=>w.size<W[6].size),'the queen is the biggest')
 const n=pile.length+W.length,m=new T.Matrix4(),p=new V(),q=new V(),s=new V(),r={back:0,ahead:0,over:0,eat:0,dig:0,rest:0,patrol:0,deep:-9,step:0,turn:0,stuck:0,clash:9,seen:new Set()},last=[],still=W.map(()=>0),e0=new V(),was=[]
 for(let f=0;f<60*600;f++){A.brain(A,f/60,1/60)
   W.forEach((w,k)=>{if(w.v>.02)w.lead>0?r.ahead++:r.back++;if(w.over&&w.lift>.025)r.over++;if(w.job==='eat')r.eat++;if(w.job==='dig')r.dig++;if(w.queen)w.job==='rest'&&w.q==='n'?r.rest++:r.patrol++;r.seen.add(w.q)
     still[k]=w.v<.005?still[k]+1:0;r.stuck=Math.max(r.stuck,still[k]/60)
     front.getMatrixAt(pile.length+k,m);p.setFromMatrixPosition(m);if(f>120&&last[k])r.step=Math.max(r.step,p.distanceTo(last[k]));last[k]=p.clone()
     e0.setFromMatrixColumn(m,2).normalize();if(f>120&&was[k]){const d=e0.angleTo(was[k]);if(d>r.turn){r.turn=d;r.how=[k,f,w.job,w.p+w.q].join(' ')}};was[k]=e0.clone()
     assert.ok(Number.isFinite(p.x+p.y+p.z))
     if(f%7===0)for(const [mesh,zs] of [[front,[0,.02,.042]],[rear,[-.02,-.04]]]){mesh.getMatrixAt(pile.length+k,m);for(const z of zs){q.set(0,0,z).applyMatrix4(m);r.deep=Math.max(r.deep,moleEarth(q.x,q.y));assert.ok(q.z>.012&&q.z<.15,'inside the case')}}})
   if(f%5===0&&f>120)for(let i=0;i<W.length;i++)for(let j=0;j<i;j++){const d=last[i].distanceTo(last[j]);if(d<r.clash){r.clash=d;r.who=[i,j,f,W[i].lift.toFixed(3),W[i].z.toFixed(3),W[j].z.toFixed(3)].join(' ')}}}
 r.seen=r.seen.size;console.log('Mole-rats:',JSON.stringify(r))
 assert.ok(r.back>r.ahead*.2&&r.ahead>r.back*.2,'they run both forwards and backwards');assert.ok(r.over>60,'the queen walks over the others')
 assert.ok(r.eat>300&&r.dig>300&&r.seen>=15,'they use the larder, the digging ends and the whole maze');assert.ok(r.rest>3000&&r.patrol>3000,'the queen rests on the pile and patrols')
 assert.ok(r.deep<.004,'nobody runs into the earth');assert.ok(r.step<.009&&r.turn<.2,'no jumps');assert.ok(r.stuck<45,'nobody gets stuck');assert.ok(r.clash>.012,'they pass without merging')
}).toString().slice(5,-1)+'}',context)
