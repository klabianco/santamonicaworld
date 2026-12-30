// The pygmy hippo and Wolf's monkeys: the hippo's loop and its feet, the monkeys' leaps, and the rides on its back.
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
 H=(x,z)=>82.35+Math.max(0,45-x)*.3;let hour=11;habitatClock=()=>({hour,month:11,second:1})
 const w=PYGMY_WATER,W=pygmyShare(),A=pygmyHippo(W),M=[wolfMonkey(W,0),wolfMonkey(W,1)],all=[A,...M],u=A.g.userData,v=new V(),box=new T.Box3(),mode={},joints=[u.head,u.jaw,...u.legs,...M.flatMap(m=>[m.g.userData.body,m.g.userData.head,m.g.userData.tail,m.g.userData.tip,...m.g.userData.legs])]
 const pos=all.map(a=>a.g.position.clone()),yaw=all.map(a=>a.g.rotation.y),was=joints.map(j=>j.quaternion.clone()),N=WOLF_NODES
 let hs=0,ht=0,ms=0,mt=0,joint=0,out=0,rides=[0,0],rideOn=0,rideWalk=0,offs=0,leaps=0,fill=0,foot=[9,-9],belly=9,fit=[9,-9],gap=9,both=0,shots={},inside2=0,snout=9
 for(let n=0;n<60*2400;n++){for(const a of all)a.brain(a,n/60,1/60)
   const now=u.mode+(u.goal===null?'':'>');mode[now]=(mode[now]||0)+1/60
   M.forEach((m,i)=>{const q=m.g.userData;if(q.mode==='ride'&&q.was!=='ride')rides[i]++;if(q.was==='ride'&&q.mode==='leap')offs++;if(q.mode==='leap'&&q.was!=='leap')leaps++;q.was=q.mode;fill=Math.max(fill,q.food.full)
     if(q.mode==='ride'){rideOn+=1/60;if(u.v>.15)rideWalk+=1/60}})
   if(M.every(m=>m.g.userData.mode==='ride'))both++
   if(n>60){hs=Math.max(hs,A.g.position.distanceTo(pos[0]));ht=Math.max(ht,Math.abs(wrapA(A.g.rotation.y-yaw[0])));M.forEach((m,i)=>{ms=Math.max(ms,m.g.position.distanceTo(pos[i+1]));mt=Math.max(mt,Math.abs(wrapA(m.g.rotation.y-yaw[i+1])))});joints.forEach((j,i)=>joint=Math.max(joint,j.quaternion.angleTo(was[i])))}
   all.forEach((a,i)=>{pos[i].copy(a.g.position);yaw[i]=a.g.rotation.y});joints.forEach((j,i)=>was[i].copy(j.quaternion))
   // A monkey on the ground is never under the hippo.
   for(const m of M)if(m.g.userData.mode!=='ride'&&m.g.position.y<w+.5&&m.g.userData.mode!=='leap'){const p=m.g.position;for(const k of [-.45,0,.45,.8]){const d=Math.hypot(p.x-A.g.position.x-Math.sin(A.g.rotation.y)*k,p.z-A.g.position.z-Math.cos(A.g.rotation.y)*k);gap=Math.min(gap,d)}}
   if(n%40)continue
   for(const a of all)if(!inside(a.g.position.x,a.g.position.z,PYGMY_YARD))out++
   A.g.updateMatrixWorld(true);for(const [X,Z] of [[.3,.4],[-.3,.4],[.3,-.5],[-.3,-.5],[0,1.05],[0,-.75]]){v.set(X,0,Z).applyMatrix4(A.g.matrixWorld);if(!inside(v.x,v.z,PYGMY_YARD))out++;if(Math.hypot(v.x-PYGMY_TREE[0],v.z-PYGMY_TREE[1])<.2)inside2++}
   const key=u.mode+(u.goal===null?'':'>');if(n>300&&(shots[key]=(shots[key]||0)+1)<=10)for(const l of u.legs){box.setFromObject(l,true);const d=box.min.y-pygmyGround((box.min.x+box.max.x)/2,(box.min.z+box.max.z)/2);if(u.wet<.05)foot=[Math.min(foot[0],d),Math.max(foot[1],d)]}
   if(u.mode==='eat'&&u.v<.01){v.set(0,-.1,.48).applyMatrix4(u.head.matrixWorld);snout=Math.min(snout,v.y-pygmyGround(v.x,v.z))}
   for(const m of M){const q=m.g.userData;if(q.mode==='ride'&&q.sit>.99&&(shots.fit=(shots.fit||0)+1)<25){m.g.updateMatrixWorld(true);box.setFromObject(q.body.children.find(o=>o.isMesh),true);const d=box.min.y-W.seat.y;fit=[Math.min(fit[0],d),Math.max(fit[1],d)]}}}
 // Evening: indoors within a few minutes, and out again in the morning.
 hour=20;for(let n=0;n<60*400;n++)for(const a of all)a.brain(a,n/60,1/60);const home=M.map(m=>!!m.hidden);hour=9;for(let n=0;n<1800;n++)for(const a of all)a.brain(a,n/60,1/60);const back=M.map(m=>!m.hidden)
 for(const k in mode)mode[k]=mode[k]|0
 console.log('Pygmy hippo:',JSON.stringify({mode,hs,ht,ms,mt,joint,out,trunk:inside2,rides,offs,rideOn:rideOn|0,rideWalk:rideWalk|0,leaps,fill,foot,fit,gap,snout,home,back}))
 assert.ok(rides[0]+rides[1]>=5&&offs>=4&&rideWalk>30,'monkeys ride the hippo and get off again');assert.equal(both,0,'one rider at a time')
 assert.ok(mode.soak>60&&mode.lie>200&&mode.eat>40,'it rests, eats and soaks');assert.ok(leaps>100&&fill>.7,'monkeys leap and fill their cheeks')
 assert.ok(hs<.012&&ht<.02,'the hippo moves smoothly');assert.ok(ms<.12&&mt<.16&&joint<.36,'the monkeys move smoothly');assert.equal(out,0,'inside the yard');assert.equal(inside2,0,'clear of the tree')
 assert.ok(foot[0]>-.07&&foot[1]<.07,'feet on the ground');assert.ok(fit[0]>-.09&&fit[1]<.045,'the rider sits on its back');assert.ok(gap>.4,'no monkey under the hippo')
 assert.ok(home.every(Boolean)&&back.every(Boolean),'monkeys spend the night indoors')
}).toString().slice(5,-1)+'}',context)
