// The red-headed agamas: he warms from brown to red and blue on top of the rock, bobs, and cools under the slab; feet and tails stay on stone.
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
 let hour=12;habitatClock=()=>({month:11,hour});treeShade=()=>0;H=(x,z)=>73.6-.05*(x+42)
 const M=agama(true),W=agama(false),[ox,oz]=AGAMA_ROCK,oy=agamaBase(),v=new V(),q=new V()
 const of=A=>{const u=A.g.userData;return {A,u,g:A.g,p:A.g.position,j:[u.head,...u.tail],was:null,lp:A.g.position.clone(),lq:A.g.quaternion.clone(),r:{step:0,turn:0,joint:0,foot:[9,-9],belly:[9,-9],tail:[9,-9],leg:0,climb:0}}},all=[of(M),of(W)]
 let gap=9,reds=0,browns=0,red=false,bobs=0,bob=0,hotOut=0,inRed=0,cools=9,firstRed=0
 const run=(from,to)=>{for(let n=from;n<to;n++){for(const o of all){o.A.brain(o.A,n/60,1/60);const {r,u,g,p}=o,on=n>120
     if(on){r.step=Math.max(r.step,p.distanceTo(o.lp));r.turn=Math.max(r.turn,g.quaternion.angleTo(o.lq));if(o.was)o.j.forEach((m,i)=>r.joint=Math.max(r.joint,m.quaternion.angleTo(o.was[i])))}
     o.lp.copy(p);o.lq.copy(g.quaternion);o.was=o.j.map(m=>m.quaternion.clone())
     if(!on||n%(u.v>.01?11:331))continue
     g.updateMatrixWorld(true);r.climb=Math.max(r.climb,Math.acos(Math.min(1,v.set(0,1,0).applyQuaternion(g.quaternion).y)))
     const off=(m,x,y,z)=>{m.localToWorld(v.set(x,y,z));const a=v.x-ox,c=v.z-oz,d=v.y-oy-agamaTop(a,c);let near=Math.abs(d);for(let R=.002;R<near;R+=.002)for(let i=0;i<24;i++){const t=i*Math.PI/12,e=v.y-oy-agamaTop(a+R*Math.cos(t),c+R*Math.sin(t));if(e*d<=0)return Math.sign(d)*R;near=Math.min(near,Math.hypot(R,e))}return Math.sign(d)*near},put=(k,d)=>{r[k]=[Math.min(r[k][0],d),Math.max(r[k][1],d)]}
     // Distance to the nearest stone, below zero when inside it.
     if(v.set(0,1,0).applyQuaternion(g.quaternion).y>.93&&u.goal===null){for(const b of u.bones)put('foot',off(b.f,0,0,0));put('belly',off(u.body,0,-1.2,3));u.tail.forEach((l,k)=>put('tail',off(l,0,0,-[5,5,5,4.5][k])))}
     for(const b of u.bones){const a=b.a.localToWorld(q.set(0,-b.l,0)).clone();r.leg=Math.max(r.leg,a.distanceTo(b.b.getWorldPosition(v)),b.b.localToWorld(q.set(0,-b.l,0)).clone().distanceTo(b.f.getWorldPosition(v)))}}
   gap=Math.min(gap,M.g.position.distanceTo(W.g.position));const u=M.g.userData
   if(u.bob>0&&!bob){bobs++;assert.ok(u.heat>.75,'bobs only when warm')}bob=u.bob>0
   if(u.tint===1&&!red){reds++;red=true;firstRed||=n/60}if(u.tint<.05&&red){browns++;red=false}if(!u.out&&u.goal===null)cools=Math.min(cools,u.tint)}}
 run(0,60*1100);hour=22;run(60*1100,60*1250);const night=M.g.userData;assert.ok(!night.out&&night.tint===0,'brown and under the slab at night')
 console.log('Agamas:',JSON.stringify({reds,browns,bobs,firstRed,cools,gap,m:all[0].r,f:all[1].r}))
 assert.ok(reds>=3&&browns>=2&&bobs>=15,'turns red, bobs, cools');assert.ok(firstRed>40&&firstRed<100,'a slow change')
 assert.ok(gap>.12,'the two keep apart');for(const {r} of all){assert.ok(r.step<.008&&r.turn<.15&&r.joint<.15,'smooth');assert.ok(r.leg<1e-3,'legs joined up');assert.ok(r.foot[0]>-.015&&r.foot[1]<.015,'feet on the stone');assert.ok(r.belly[0]>-.004&&r.belly[1]<.05,'body above the stone');assert.ok(r.tail[0]>-.02&&r.tail[1]<.035,'tail lies on the stone')}
}).toString().slice(5,-1)+'}',context)
