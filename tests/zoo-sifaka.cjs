// The two sifakas meet on their bough and one grooms the other, but not while they sunbathe in the morning.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f+'.js'),'utf8')
const walk=read('walk'),areas=read('areas'),context=vm.createContext({assert,console})
vm.runInContext(read('three'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function detail(m){return m}
function H(){return 0}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
${walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant segments'))}
${areas.slice(areas.indexOf('const tamarinTailPath='),areas.indexOf('// Parker Aviary ('))}
`,context)
vm.runInContext('var data={trees:[]},nearest=()=>null,habitatObjects=()=>[],trunkGap=()=>9',context)
const seedRandom=n=>vm.runInContext(`{let k=${n};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
for(const hour of [14,8])vm.runInContext('{const hour='+hour+';'+(()=>{
 habitatClock=()=>({hour,month:11,second:1});nearest=(x,z)=>({X:-30,Z:z,d:Math.abs(x+30)})
 // The real trees' places, on flat ground.
 const perches=[[-71.51,3,-9.64],[-49.39,3.1,1.74],[-52.07,3.1,-1.9],[-52.56,3.6,-15.16],[-72.11,3.4,.01],[-51.67,3.5,4.04],[-59.92,3.6,4.12]],seats=[perches[1],[-49.24,3.1,2.15]]
 const old=new Set(ACTORS);lemurTroop(perches,[],()=>true,{seats,face:1.918})
 const N=[...ACTORS].filter(a=>!old.has(a)&&a.g.userData.species==='sifaka'),last=N.map(a=>a.g.position.clone()),yaw=N.map(a=>a.g.rotation.y),palm=new V(),mouth=new V()
 let dates=0,was=false,time=0,step=0,near=9,off=0,asked=0,combing=0,reach=9,turn=0,wide=0
 for(let n=0;n<60*2400;n++){
   for(const a of N)a.brain(a,n/60,1/60)
   N.forEach((a,i)=>{const p=a.g.position;if(!Number.isFinite(p.lengthSq()+a.g.rotation.y))throw Error('sifaka position');step=Math.max(step,p.distanceTo(last[i]));last[i].copy(p);turn=Math.max(turn,Math.abs(wrapA(a.g.rotation.y-yaw[i])));yaw[i]=a.g.rotation.y})
   near=Math.min(near,N[0].g.position.distanceTo(N[1].g.position))
   const d=N.every(a=>a.gm);if(d&&!was)dates++;was=d
   if(d){time+=1/60;if(!N.every(a=>seats.some(q=>Math.hypot(a.g.position.x-q[0],a.g.position.y-q[1],a.g.position.z-q[2])<.02)))off++
     const held=N.find(a=>a.g.userData.legs.slice(0,2).some(l=>Math.abs(l.rotation.z)>.95));if(held){asked+=1/60;const o=N[held===N[0]?1:0]
       if(n%30===0){held.g.updateMatrixWorld(true);o.g.updateMatrixWorld(true);const arm=held.g.userData.legs.slice(0,2).find(l=>Math.abs(l.rotation.z)>.95);arm.localToWorld(palm.set(0,-.17,0));o.g.userData.head.localToWorld(mouth.set(0,-.02,.12));reach=Math.min(reach,palm.distanceTo(mouth))}}}
 }
 console.log('Sifakas at',hour,'grooming dates',dates,'seconds',time.toFixed(0),'arm held out s',asked.toFixed(0),'mouth to arm',reach.toFixed(2),'closest',near.toFixed(2),'off the bough',off,'largest step',step.toFixed(2),'turn',turn.toFixed(2))
 if(N.length!==2||off||step>.3||turn>.6||near<.3)throw Error('sifaka pair')
 if(hour===8?dates:dates<3||time<120||asked<30||reach>.16)throw Error('sifaka grooming')
 for(const a of [...ACTORS])if(!old.has(a))ACTORS.delete(a)
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
console.log('Sifaka grooming passed')
