// A panda picks a leafy stalk, sniffs it, strips the leaves through its teeth and eats the wad from its paw.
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
 const g=pandaActor(0,0,0),u=g.userData,life=pandaLife(),a={seed:.4,rest:true},box=new T.Box3(),seen={},r={wads:0,rejects:0,low:9,step:0,stalk:0,grip:0,tip:0,bare:0,reach:9},paw=i=>u.legs[i].localToWorld(new V(0,-.431,.082)),at=u.legs.map(()=>new V())
 let was=null,first=true,mouthful=0
 for(let n=0;n<60*900;n++){const t=n/60;life(g,t,1/60,'graze',a);const d=a.wd,s=d?.s;g.updateMatrixWorld(true)
   if(s!==was){if(s==='reach'&&was==='sniff')r.rejects++;if(!s&&was==='eat'){r.wads++;assert.ok(u.sprays.every(q=>!q.visible),'a bare stalk is left')}seen[s||'other']=(seen[s||'other']||0)+1;was=s}
   u.legs.forEach((l,i)=>{const p=paw(i);if(n>300)r.step=Math.max(r.step,p.distanceTo(at[i]));at[i].copy(p)})
   if(n<300||n%5)continue
   for(const l of u.legs)r.low=Math.min(r.low,box.setFromObject(l,true).min.y)
   const m=u.head.localToWorld(new V(0,-.14,.35)),p=u.bam.worldToLocal(paw(0));r.grip=Math.max(r.grip,Math.hypot(p.y,p.z));assert.ok(p.x>-.21&&p.x<.67,'the paw holds the stalk '+p.x)
   if(s==='strip'&&d.k>1.2){const q=u.bam.worldToLocal(m);r.stalk=Math.max(r.stalk,Math.hypot(q.y,q.z));mouthful=Math.max(mouthful,u.mouthful.visible?u.mouthful.scale.x:0)}
   if(s==='reach'&&d.k>1.2&&d.k<1.6)r.reach=Math.min(r.reach,box.setFromObject(u.legs[0],true).min.y)
   if(s==='eat'&&d.k>1.2){assert.ok(u.wad.visible);r.tip=Math.max(r.tip,u.wad.getWorldPosition(new V()).distanceTo(m));const q=u.wad.worldToLocal(paw(1));r.wadPaw=Math.max(r.wadPaw||0,Math.hypot(q.y,q.z))}
 }
 // The meal ends in the middle of a wad: nothing is left hanging in the air.
 while(a.wd?.s!=='eat')life(g,1e3,1/60,'graze',a);for(let i=0;i<300;i++)life(g,1e3+i/60,1/60,'walk',a);assert.ok(!u.wad.visible&&!u.mouthful.visible&&!u.bam.visible&&!a.wd,'all put away')
 assert.ok(Math.abs(u.legs[1].position.x-.228)<1e-6)
 console.log('Panda wads in 15 minutes of eating:',JSON.stringify({...r,mouthful}),JSON.stringify(seen))
 assert.ok(r.wads>=8&&r.wads<=30&&r.rejects>0&&r.rejects<r.wads,'often, and some stalks are put back')
 assert.ok(r.low>-.002,'paws stay above the ground');assert.ok(r.step<.035,'paws move smoothly');assert.ok(r.grip<.001&&r.stalk<.01,'stalk in the paw and through the teeth');assert.ok(r.tip<.05&&r.wadPaw<.03&&mouthful>.95,'the wad runs from paw to mouth')
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
