// The klipspringer pair takes turns: one eats at the foot of the rocks while the other stands guard on its boulder.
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
seedRandom(+process.env.ZOO_SEED||2718)
for(const hour of [9,12])vm.runInContext('{const hour='+hour+';'+(()=>{
 habitatClock=()=>({hour,month:11,second:1});nearest=(x,z)=>({X:x,Z:-200,d:Math.abs(z+200)})
 const old=new Set(ACTORS),rocks=[[88.1,-191.1,2],[90.9,-189.5,2.4],[92.2,-189.2,2.6],[78.2,-178.6,2.4]],tops=[0,2,3].map(k=>{const [x,z,s]=rocks[k];return [x+s*.2,s*1.33-.05,z+s*.1]})
 klipspringers(tops,{boulders:rocks,open:(x,z)=>z>-196})
 const N=[...ACTORS].filter(a=>!old.has(a)),last=N.map(a=>a.g.position.clone()),turns=[0,0],was=[false,false],box=new T.Box3();let both=0,left=0,step=0,low=9,high=-9,inRock=9,lying=0,nod=0
 for(let n=0;n<60*900;n++){
   N.forEach((a,i)=>{a.brain(a,n/60,1/60);step=Math.max(step,a.g.position.distanceTo(last[i]));last[i].copy(a.g.position)})
   const down=N.map(a=>a.g.position.y<.02);down.forEach((v,i)=>{if(v&&!was[i])turns[i]++;was[i]=v});if(down[0]&&down[1])both++
   down.forEach((v,i)=>{if(!v)return;const g=N[i].g,p=g.position,q=N[1-i].g.position;if(q.y<2)left++;inRock=Math.min(inRock,...rocks.map(([u,w,s])=>Math.hypot(p.x-u,(p.z-w)/.85)-.866*s));nod=Math.max(nod,g.userData.head.rotation.x)
     if(n%240===0){g.updateMatrixWorld(true);const y=box.setFromObject(g,true).min.y;low=Math.min(low,y);high=Math.max(high,y)}})
   if(N.every(a=>a.g.userData.restFold===1))lying++
 }
 console.log('Klipspringers at',hour,'turns',turns.join(),'both down',both,'guard off its rock',left,'largest step',step.toFixed(3),'hooves',low.toFixed(3),high.toFixed(3),'rock gap',inRock.toFixed(2),'lying s',(lying/60).toFixed(0))
 if(N.length!==2||step>.2)throw Error('klipspringers jump')
 if(hour===12?turns[0]+turns[1]||lying<60*600:Math.min(...turns)<3||Math.abs(turns[0]-turns[1])>1||both||left||low<-.05||high>.05||inRock<.25||nod<.7)throw Error('klipspringer turns')
 for(const a of N)ACTORS.delete(a)
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
console.log('Klipspringer turns passed')
