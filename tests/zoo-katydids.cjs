// The katydid case: one pink among the green, walking, turning and cleaning feelers with their feet on the twig.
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
 const old=new Set(ACTORS);katydidHome(0,0,0,0);const N=[...ACTORS].filter(a=>!old.has(a));assert.equal(N.length,1);const A=N[0],{K,body,shin}=A.g.userData
 assert.equal(K.filter(o=>o.pink).length,1,'one pink katydid');assert.ok(K.length>=5)
 const m=new T.Matrix4(),p=new V(),foot=new V(),e=new V(),r={walk:0,lick:0,turn:0,still:0,step:0,spin:0,off:0,sink:9,slide:0,bone:0,trips:0},last=[],was=[],feet=[],home=K.map(o=>o.s)
 for(let f=0;f<60*600;f++){A.brain(A,f/60,1/60)
   K.forEach((o,i)=>{if(o.job==='walk'){r.walk++}else if(o.job==='turn')r.turn++;else if(o.job==='lick')r.lick++;else r.still++;if(Math.abs(o.s-home[i])>.05){r.trips++;home[i]=o.s}
     assert.ok(o.s>.03&&o.s<o.l-.03,'keeps to its twig')
     body.getMatrixAt(i,m);p.setFromMatrixPosition(m);e.setFromMatrixColumn(m,2).normalize();if(last[i]){r.step=Math.max(r.step,p.distanceTo(last[i]));r.spin=Math.max(r.spin,e.angleTo(was[i]))}last[i]=p.clone();was[i]=e.clone()
     for(let j=0;j<6;j++){shin.getMatrixAt(i*6+j,m);foot.set(0,1,0).applyMatrix4(m);const u=foot.x-o.p[0],v=foot.y-o.p[1],al=u*o.e[0]+v*o.e[1],d=Math.hypot(u-al*o.e[0],v-al*o.e[1],foot.z-o.d);assert.ok(Number.isFinite(d))
       if(!(j<2&&o.lick>0)){r.off=Math.max(r.off,d-.0047);r.sink=Math.min(r.sink,d-.0047)}
       const k=i*6+j;if(feet[k])r.slide=Math.max(r.slide,feet[k].distanceTo(foot));feet[k]=foot.clone();r.bone=Math.max(r.bone,foot.set(0,0,0).applyMatrix4(m).distanceTo(feet[k]))}})}
 console.log('Katydids:',JSON.stringify(r))
 assert.ok(r.walk>1500&&r.lick>1500&&r.turn>200&&r.trips>5,'they walk, turn and clean their feelers');assert.ok(r.still>r.walk,'they are mostly still')
 assert.ok(r.sink>-.0006&&r.off<.004,'feet stay on the bark');assert.ok(r.step<.0008&&r.spin<.03&&r.slide<.0025,'no jumps');assert.ok(r.bone<.0262,'legs keep their length')
}).toString().slice(5,-1)+'}',context)
