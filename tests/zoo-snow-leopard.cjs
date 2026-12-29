// Snow leopards use their big boulder as a scent post: a cheek rubbed along it, and often a rake with the claws.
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
vm.runInContext('{'+(()=>{
 nearest=(x,z)=>({X:x,Z:-20,d:Math.abs(z+20)})
 const yard=[[-14,-14],[14,-14],[14,14],[-14,14],[-14,-14]],big=[-4,-5,2.26],rocks=[big,[6,7,1.4]],old=new Set(ACTORS)
 leapingCats(yard,[9,3,-2,0],'snow',{start:[5,2],rocks,firs:[],ramps:[]})
 const N=[...ACTORS].filter(a=>!old.has(a)),last=N.map(a=>a.g.position.clone()),v=new V(),was=[0,0],stuck=[0,0]
 let rubs=0,rakes=0,step=0,cheek=[9,-9],paw=[9,-9],clash=0,longest=0
 const gap=o=>{let m=9;o.traverse(q=>{if(!q.isMesh)return;const b=q.geometry.attributes.position;for(let k=0;k<b.count;k+=2){v.fromBufferAttribute(b,k).applyMatrix4(q.matrixWorld);m=Math.min(m,(Math.hypot((v.x-big[0])/2.26,(v.y-.791)/1.469,(v.z-big[1])/1.921)-1)*2)}});return m}
 for(let n=0;n<60*1800;n++){N.forEach((a,i)=>{
   a.brain(a,n/60,1/60);const g=a.g,u=g.userData,M=u.mark,d=g.position.distanceTo(last[i]);last[i].copy(g.position)
   const on=M&&M.rock&&M.end&&!u.leap&&g.position.y<.01&&(M.rake?M.rake.k<M.rake.end:M.scr||M.k<M.rub)?(M.rake?2:1):0
   if(on&&was[i])step=Math.max(step,d);if(on===1&&!was[i])rubs++;if(on===2&&was[i]===1)rakes++
   stuck[i]=on?stuck[i]+1/60:0;longest=Math.max(longest,stuck[i])
   if(on&&N[1-i].g.userData.leap==='up')clash++
   if(on===1&&M.near&&Math.abs(M.k-3)<.009){g.updateMatrixWorld(true);const q=gap(u.head);cheek=[Math.min(cheek[0],q),Math.max(cheek[1],q)]}
   if(on===2&&Math.abs(M.rake.k-6.5)<.009){g.updateMatrixWorld(true);const q=Math.min(gap(u.legs[0]),gap(u.legs[1]));paw=[Math.min(paw[0],q),Math.max(paw[1],q)]}
   was[i]=on})}
 console.log('Snow leopard rubs',rubs,'rakes',rakes,'largest step',step.toFixed(3),'cheek to rock',cheek.map(q=>q.toFixed(2)).join(),'paw to rock',paw.map(q=>q.toFixed(2)).join(),'leaps onto a marking cat',clash,'longest mark s',longest.toFixed(0))
 if(rubs<4||rakes<1||step>.05||cheek[0]<-.12||cheek[1]>.03||paw[0]<-.12||paw[1]>.1||clash||longest>30)throw Error('snow leopard marking')
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
console.log('Snow leopard marking passed')
