// The camels' greeting: one walks up, they stand muzzle to muzzle and blow in turn, then part.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f+'.js'),'utf8')
const walk=read('walk'),areas=read('areas'),context=vm.createContext({assert,console,performance:{now:()=>0}})
vm.runInContext(read('three'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function detail(m){return m}
function H(x,z){return .04*x+.15*Math.sin(z*.3)}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
${walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant segments'))}
${areas.slice(areas.indexOf('const tamarinTailPath='),areas.indexOf('// Parker Aviary ('))}
`,context)
vm.runInContext('var nearest=()=>null,habitatObjects=()=>[],trunkGap=()=>9',context)
const seedRandom=n=>vm.runInContext(`{let k=${n};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
vm.runInContext('{'+(()=>{
 const yard=[[-12,-10],[12,-10],[12,10],[-12,10],[-12,-10]],old=new Set(ACTORS)
 const herd=camelHerd(yard,{speed:1,leg:1.3,swing:.38,space:3,graze:1.1,pause:[3,9],gait:'pace',atGoal:camelKush,extra:camelLife})
 herd(()=>camelActor(-5,0,1.2,true));herd(()=>camelActor(5,2,-.6,false))
 const N=[...ACTORS].filter(a=>!old.has(a)),[A,Z]=N.map(a=>a.g),tip=g=>g.userData.nose.localToWorld(new V(0,0,.09)),last=[],nod=[]
 let met=0,fall=0,rise=0,was=false,step=0,spin=0,jerk=0,near=9,gap=[9,0],level=0,face=0,out=0,blows=[0,0],up=[false,false],both=0,long=0,since=0,foot=0,ears=0
 for(let n=0;n<60*1500;n++){performance.now=()=>n/.06;for(const a of N)a.brain(a,n/60,1/60)
   const m=A.userData.meet,on=!!m;if(on&&!was){met++;since=n}if(!on&&was)long=Math.max(long,(n-since)/60);was=on
   N.forEach(({g},i)=>{const p=g.position,l=last[i];if(l){step=Math.max(step,Math.hypot(p.x-l[0],p.z-l[2]));fall=Math.max(fall,Math.abs(p.y-l[1]));if(on)rise=Math.max(rise,Math.abs(p.y-l[1]));spin=Math.max(spin,Math.abs(wrapA(g.rotation.y-l[3])));jerk=Math.max(jerk,Math.abs(g.userData.head.rotation.x-l[4]))}
     last[i]=[p.x,p.y,p.z,g.rotation.y,g.userData.head.rotation.x];if(!insideBy(p.x,p.z,yard,0))out++
     const b=on&&g.userData.blow>.9;if(b&&!up[i])blows[i]++;up[i]=b})
   if(on)near=Math.min(near,A.position.distanceTo(Z.position))
   if(m==='greet'){if(up[0]&&up[1])both++;for(const g of [A,Z])g.updateWorldMatrix(true,true);const a=tip(A),b=tip(Z);if(up[0]||up[1]){const d=a.distanceTo(b);gap=[Math.min(gap[0],d),Math.max(gap[1],d)];level=Math.max(level,Math.abs(a.y-b.y));face=Math.max(face,Math.abs(Math.PI-Math.abs(wrapA(A.rotation.y-Z.rotation.y))));ears=Math.max(ears,A.userData.ears[0].rotation.x)
     if(n%30===0)for(const g of [A,Z])foot=Math.max(foot,Math.abs(stockSupport(g)+g.position.y-H(g.position.x,g.position.z)))}}}
 console.log('Camels:',JSON.stringify({met,long,step,fall,rise,spin,jerk,near,gap,level,face,blows,both,foot,ears},(k,v)=>typeof v==='number'?+v.toFixed(3):v))
 assert.ok(met>=3&&met<=16&&long<75,'greetings '+met+' '+long);assert.ok(blows[0]>2&&blows[1]>2&&!both,'they take turns')
 assert.ok(gap[0]>.03&&gap[1]<.45&&level<.2&&face<.15,'muzzle to muzzle');assert.ok(near>3.5,'never overlap')
 assert.ok(step<.025&&rise<.02&&fall<.06&&spin<.04&&jerk<.12&&!out,'no jumps');assert.ok(foot<.002&&ears>.4)
}).toString().slice(5,-1)+'}',context)
