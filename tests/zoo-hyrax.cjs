// The rock hyraxes' day: morning huddle, feeding ring and alarm, in a simple yard with the real fence functions.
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
vm.runInContext('var nearest=()=>null,habitatObjects=()=>[],trunkGap=()=>9',context)
const seedRandom=n=>vm.runInContext(`{let k=${n};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
// Hyraxes feed in a ring, rumps in and heads out, only after the morning's sunbathing.
seedRandom(+process.env.ZOO_SEED||2718)
for(const hour of [14,9])vm.runInContext('{const hour='+hour+';'+(()=>{
 trunkGap=()=>9;lifeCam=null
 const keep=[habitatClock,nearest,habitatObjects],old=new Set(ACTORS);for(const a of old)a.g.visible=false
 habitatClock=()=>({hour,month:11,second:1});nearest=(x,z)=>({X:x,Z:-200,d:Math.abs(z+200)});habitatObjects=()=>[]
 hyraxes([],(x,z)=>x>74&&x<106&&z>-196&&z<-178)
 const N=[...ACTORS].filter(a=>!old.has(a)),last=N.map(a=>a.g.position.clone()),muzzle=new T.Box3();let full=0,rings=0,was=false,step=0,low=9,tight=9,up=[0,0],heads=[0,0]
 for(let n=0;n<60*(hour===9?400:900);n++){
   N.forEach((a,i)=>{a.brain(a,n/60,1/60);step=Math.max(step,a.g.position.distanceTo(last[i]));last[i].copy(a.g.position)})
   if(n%15)continue
   const c=new V();for(const a of N)c.addScaledVector(a.g.position,1/N.length)
   const out=N.filter(a=>{const x=a.g.position.x-c.x,z=a.g.position.z-c.z;return Math.hypot(x,z)<.6&&Math.abs(wrapA(Math.atan2(x,z)-a.g.rotation.y))<.3}).length,on=out===N.length
   if(on){full+=.25;if(!was)rings++
     N.forEach((a,i)=>{const k=i?1:0;heads[k]++;if(a.g.userData.head.rotation.x<.4)up[k]++;if(n%90===0){a.g.updateMatrixWorld(true);low=Math.min(low,muzzle.setFromObject(a.g.userData.head,true).min.y)}for(const b of N)if(b!==a)tight=Math.min(tight,b.g.position.distanceTo(a.g.position))})}
   was=on
 }
 console.log('Hyraxes at',hour,'rings',rings,'seconds in a full ring',full,'largest step',step.toFixed(3),...(full?['lowest muzzle',low.toFixed(3),'closest pair',tight.toFixed(2),'male looks up',(up[0]/heads[0]).toFixed(2),'others',(up[1]/heads[1]).toFixed(2)]:[]))
 if(N.length!==5||step>.04)throw Error('hyraxes jump')
 if(hour===9?rings:rings<2||full<100||low<-.015||low>.03||tight<.28||up[0]/heads[0]<1.4*up[1]/heads[1])throw Error('hyrax feeding ring')
 for(const a of N)ACTORS.delete(a);for(const a of old)a.g.visible=true
 ;[habitatClock,nearest,habitatObjects]=keep
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
// The alarm sends all five to the foot of a boulder, dead still, and they feed again afterwards. One boulder sits on the
// yard's edge: hyraxes that hid outside the yard could never walk back.
seedRandom(+process.env.ZOO_SEED||2718)
vm.runInContext('{'+(()=>{
 trunkGap=()=>9;lifeCam=null
 const keep=[habitatClock,nearest,habitatObjects],old=new Set(ACTORS);for(const a of old)a.g.visible=false
 habitatClock=()=>({hour:14,month:11,second:1});nearest=(x,z)=>({X:x,Z:-170,d:Math.abs(z+170)});habitatObjects=()=>[]
 const rocks=[[84,-178.6,2],[97,-178.6,2]],yard=[[74,-196],[106,-196],[106,-178],[74,-178],[74,-196]]
 hyraxes([],(x,z)=>z<-173.5,rocks)
 const N=[...ACTORS].filter(a=>!old.has(a)),last=N.map(a=>a.g.position.clone()),room=p=>Math.min(...rocks.map(([u,v,s])=>Math.hypot(p.x-u,(p.z-v)/.85)-.866*s))
 let alarms=0,at=-99,top=0,near=9,far=0,out=0,creep=0,idle=0;const moved=N.map(()=>0),spot=N.map(a=>a.g.position.clone())
 for(let n=0;n<60*1500;n++){const t=n/60;let fast=0
   N.forEach((a,i)=>{const p=a.g.position;a.brain(a,t,1/60);const d=p.distanceTo(last[i]);top=Math.max(top,d*60);if(d*60>1.8)fast++;last[i].copy(p);if(t-at>9&&t-at<20)creep=Math.max(creep,d)
     if(p.distanceTo(spot[i])>.3){spot[i].copy(p);moved[i]=t}idle=Math.max(idle,t-moved[i])})
   if(fast&&t-at>40){at=t;alarms++}
   if(Math.abs(t-at-12)<.009)for(const a of N){const p=a.g.position,r=room(p);near=Math.min(near,r);far=Math.max(far,r);if(!insideBy(p.x,p.z,yard,.2))out++}
 }
 console.log('Hyrax alarms',alarms,'top speed',top.toFixed(1),'rock gap',near.toFixed(2),far.toFixed(2),'outside',out,'creep while hiding',creep.toFixed(4),'longest rest s',idle.toFixed(0))
 if(!alarms||top>3||near<.1||far>.4||out||creep>.0005||idle>260)throw Error('hyrax alarm')
 for(const a of N)ACTORS.delete(a);for(const a of old)a.g.visible=true
 ;[habitatClock,nearest,habitatObjects]=keep
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
console.log('Hyrax ring and alarm passed')
