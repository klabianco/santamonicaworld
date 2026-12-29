// The peccaries lie down side by side in the shade at midday, get up again, and don't at other hours.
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
vm.runInContext('var data={trees:[[9,3.4,14]]},nearest=()=>null,habitatObjects=()=>[],trunkGap=()=>9',context)
const seedRandom=n=>vm.runInContext(`{let k=${n};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
for(const hour of [13,9])vm.runInContext('{const hour='+hour+';'+(()=>{
 habitatClock=()=>({hour,month:11,second:1});nearest=(x,z)=>({X:-4,Z:z,d:Math.abs(x+4)})
 const poly=[[0,0],[14,0],[14,16],[0,16],[0,0]],rub=peccaryRub(poly,[[5,8,4.6],[5,7,3.8]]),old=new Set(ACTORS)
 for(const [x,z,a] of [[3,3,1],[9,12,-2],[11,5,.4]])roam(()=>pigActor(x,z,a,'#6f675c','#d8cdb8',false),poly,{speed:.6,leg:.32,swing:.55,space:1,graze:.7,pause:[2,6],turn:2.5,extra:rub.extra,rise:rub.rise})
 const N=[...ACTORS].filter(a=>!old.has(a)),last=N.map(a=>a.g.position.clone()),box=new T.Box3()
 let naps=0,was=false,lie=0,step=0,gap=[9,0],belly=[9,-9],nuzzle=0,frolic=0,fr=false,tilt=0,out=0
 for(let n=0;n<60*1500;n++){
   N.forEach((a,i)=>{const p=a.g.position;a.brain(a,n/60,1/60);if(!Number.isFinite(p.lengthSq()))throw Error('peccary position');if(!a.g.userData.frisk)step=Math.max(step,p.distanceTo(last[i]));last[i].copy(p);if(!insideBy(p.x,p.z,poly,.3))out++})
   const f=N.some(a=>a.g.userData.frisk);if(f&&!fr)frolic++;fr=f
   const d=N.every(a=>a.g.position.y<-.18);if(d&&!was)naps++;was=d
   if(d){lie+=1/60;if(f)throw Error('peccary frolicked in its sleep')
     const q=N.map(a=>a.g.position),D=[q[0].distanceTo(q[1]),q[1].distanceTo(q[2]),q[0].distanceTo(q[2])].sort((x,y)=>x-y);gap=[Math.min(gap[0],D[0]),Math.max(gap[1],D[1])]
     if(N.some(a=>Math.abs(a.g.userData.head.rotation.y)>.8))nuzzle+=1/60
     if(n%600===0)for(const a of N){a.g.updateMatrixWorld(true);const y=box.setFromObject(a.g,true).min.y;belly=[Math.min(belly[0],y),Math.max(belly[1],y)]}}
   if(!N.some(a=>a.g.userData.nap||a.g.userData.frisk))for(const a of N)tilt=Math.max(tilt,Math.abs(a.g.rotation.x)+Math.abs(a.g.rotation.z))
 }
 console.log('Peccaries at',hour,'naps',naps,'lying together s',lie.toFixed(0),'spacing',gap.map(v=>v.toFixed(2)).join(),'lowest point',belly.map(v=>v.toFixed(3)).join(),'nuzzling s',nuzzle.toFixed(0),'frolics',frolic,'largest step',step.toFixed(3),'outside',out)
 if(N.length!==3||step>.06||out||tilt>1e-6||!frolic)throw Error('peccary day')
 if(hour===9?naps:naps<3||lie<400||gap[0]<.45||gap[1]>.75||belly[0]<-.06||belly[1]>.02||nuzzle<5)throw Error('peccary nap')
 for(const a of N)ACTORS.delete(a)
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
console.log('Peccary naps passed')
