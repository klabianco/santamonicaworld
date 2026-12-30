// The dwarf mongoose pack: a lookout on the mound, quick foraging dashes, and handstand scent marking at the stone.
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
const yard=areas.match(/const MONGOOSE_YARD=(.*)/)[1],spot=areas.match(/const (MONGOOSE_STONE=.*)/)[1]
vm.runInContext('{const p='+yard+','+spot+';'+(()=>{
 H=()=>88;const [mx,mz,mh]=MONGOOSE_MOUND,st=MONGOOSE_STONE,top=88+mh+.02,old=new Set(ACTORS)
 mongoosePack(p,[mx,top,mz],st,[[mx,mz],[82.7,-188.4],[83.3,-188.2],[84.7,-188.3],[85.1,-189.6],[82.4,-189.9],[83.2,-190.6]])
 const N=[...ACTORS].filter(a=>!old.has(a));assert.equal(N.length,7)
 const prev=N.map(a=>a.g.position.clone()),was=N.map(()=>0),box=new T.Box3(),low=(o)=>{box.setFromObject(o,true);return box}
 let step=0,out=0,inMound=0,through=0,starts=0,pairs=0,watch=0,fore=[9,-9],hind=[9,-9],up=9,moved=0,overlap=0,floor=9
 for(let n=0;n<60*900;n++){let now=0
   N.forEach((a,i)=>{a.brain(a,n/60,1/60);const g=a.g,q=g.position,u=g.userData;step=Math.max(step,q.distanceTo(prev[i]));moved+=q.distanceTo(prev[i]);prev[i].copy(q)
     if(!i){assert(Math.hypot(q.x-mx,q.z-mz)<.01&&q.y===top);if(u.body.rotation.x<-1.3)watch++;return}
     if(!insideBy(q.x,q.z,p,.05))out++;if(Math.hypot(q.x-mx,q.z-mz)<.5)inMound++;const m=u.mark||0;if(q.x<st.x+(m?.03:.15)&&Math.abs(q.z-st.z)<.5)through++
     if(m>.9){now++;if(was[i]<=.9)starts++
       if(n%7===0){g.updateMatrixWorld(true);const F=u.legs.slice(0,2).map(l=>low(l).min.y-88),K=u.legs.slice(2).map(l=>low(l).min.x-st.x),head=low(u.head).min.y-88
         fore=[Math.min(fore[0],...F),Math.max(fore[1],...F)];hind=[Math.min(hind[0],...K),Math.max(hind[1],...K)];floor=Math.min(floor,head);up=Math.min(up,u.legs[2].position.y)}}
     was[i]=m})
   if(now>1)pairs++
   for(let i=1;i<7;i++)for(let j=1;j<i;j++)if(N[i].g.position.distanceTo(N[j].g.position)<.06)overlap++}
 console.log('Dwarf mongooses:',JSON.stringify({step,out,inMound,through,starts,pairs:pairs/60,watch:watch/54000,fore,hind,up,floor,moved,overlap}))
 assert.equal(out,0,'in the yard');assert.equal(inMound,0);assert.equal(through,0,'not in the stone');assert(step<.035);assert(starts>=10&&starts<60&&pairs>0);assert(watch>.75);assert(moved>300)
 assert(fore[0]>-.015&&fore[1]<.02,'forepaws on the ground '+fore);assert(hind[0]>-.012&&hind[1]<.03,'hind paws at the stone '+hind);assert(up>.15);assert(floor>-.005,'head clear of the ground '+floor);assert(overlap<60*4)
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
