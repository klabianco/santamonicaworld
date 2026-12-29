// Leopards roll on their backs on the ground: right over, from side to side, in touch with the ground and clear of boulders.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f+'.js'),'utf8')
const walk=read('walk'),areas=read('areas'),context=vm.createContext({assert,console})
vm.runInContext(read('three'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function detail(m){return m}
function H(x,z){return .12*x}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
${walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant segments'))}
${areas.slice(areas.indexOf('const tamarinTailPath='),areas.indexOf('// Parker Aviary ('))}
`,context)
vm.runInContext('var nearest=()=>null,habitatObjects=()=>[],trunkGap=()=>9',context)
const seedRandom=n=>vm.runInContext(`{let k=${n};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
vm.runInContext('{'+(()=>{
 nearest=(x,z)=>({X:x,Z:-20,d:Math.abs(z+20)})
 const yard=[[-9,-9],[9,-9],[9,9],[-9,9],[-9,-9]],rocks=[[-4,-5,2.2],[5,6,1.4]],old=new Set(ACTORS)
 leapingCats(yard,[7,4,-2,0],'leopard',{start:[1,1],rocks,firs:[],ramps:[]})
 const N=[...ACTORS].filter(a=>!old.has(a)),last=N.map(a=>[a.g.position.clone(),0,new V()]),was=[0,0],v=new V()
 let rolls=0,most=0,least=9,step=0,spin=0,slide=0,gap=[9,-9],paw=9,rock=9,time=0,jumps=0
 const low=o=>{let m=9;o.traverse(q=>{if(!q.isMesh)return;const b=q.geometry.attributes.position;for(let k=0;k<b.count;k+=2){v.fromBufferAttribute(b,k).applyMatrix4(q.matrixWorld);m=Math.min(m,v.y-H(v.x,v.z))}});return m}
 for(let n=0;n<60*2400;n++)N.forEach((a,i)=>{
   a.brain(a,n/60,1/60);const g=a.g,u=g.userData,b=u.body,on=u.rolling>0,L=last[i]
   const jump=g.position.distanceTo(L[0]);if(g.position.y<H(g.position.x,g.position.z)+.01&&L[0].y<H(L[0].x,L[0].z)+.01)step=Math.max(step,jump);L[0].copy(g.position)
   if(on||was[i]){spin=Math.max(spin,Math.abs(b.rotation.z-L[1]));slide=Math.max(slide,b.position.distanceTo(L[2]))}
   L[1]=b.rotation.z;L[2].copy(b.position)
   if(on&&!was[i]){rolls++;most=0}
   if(on){time+=1/60;most=Math.max(most,u.rolling);if(jump>.001)jumps++;rock=Math.min(rock,rockGap(rocks,g.position.x,g.position.z))
     if(n%10===0){g.updateWorldMatrix(true,true);const q=low({traverse:f=>f(b.children.find(m=>m.isMesh))});gap=[Math.min(gap[0],q),Math.max(gap[1],q)];for(const l of u.legs)paw=Math.min(paw,low(l))}}
   if(!on&&was[i])least=Math.min(least,most)
   was[i]=on})
 console.log('Leopard rolls',rolls,'time s',time.toFixed(0),'over',least.toFixed(2),'body to ground',gap.map(q=>q.toFixed(3)).join(),'paw',paw.toFixed(3),'turn',spin.toFixed(3),'slide',slide.toFixed(3),'step',step.toFixed(3),'to a boulder',rock.toFixed(2))
 if(rolls<8||least<3.4||gap[0]<-.03||gap[1]>.06||paw<-.09||spin>.08||slide>.06||jumps||step>.06||rock<.3)throw Error('leopard roll')
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
console.log('Leopard rolling passed')
