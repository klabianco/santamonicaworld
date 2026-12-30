// Burmese star tortoises: they bask, plod one at a time and eat, staying on their terrace and clear of each other.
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
 let hour=12;habitatClock=()=>({month:11,hour});H=()=>84.2
 const before=new Set(ACTORS);starTortoises();const A=[...ACTORS].filter(a=>!before.has(a)),v=new V(),[cx,cz,rx,rz]=STAR_TERRACE;assert.equal(A.length,3)
 const S=A.map(a=>{const u=a.g.userData,j=[u.head,...u.legs];return {a,u,g:a.g,p:a.g.position,j,was:j.map(x=>x.quaternion.clone()),hp:u.head.position.clone(),lp:a.g.position.clone(),lq:a.g.quaternion.clone(),mode:null}})
 const r={walks:0,eats:0,basks:0,eating:0,walking:0,step:0,turn:0,joint:0,slide:0,both:0,gap:9,rock:9,edge:9,foot:[9,-9],low:9,bite:9,speed:0},low=(o,f)=>{let d=9;o.traverse(m=>{if(!m.isMesh||m===f)return;const q=m.geometry.attributes.position;for(let i=0;i<q.count;i+=2){v.fromBufferAttribute(q,i);m.localToWorld(v);d=Math.min(d,v.y-starTerrace(v.x,v.z))}});return d}
 const run=(from,to)=>{for(let n=from;n<to;n++){for(const a of A)a.brain(a,n/60,1/60)
   let moving=0
   for(const s of S){const m=s.u.mode;if(m!==s.mode){if(s.mode)r[{walk:'walks',eat:'eats',bask:'basks'}[m]]++;s.mode=m}if(s.u.v>.002)moving++;if(m==='eat')r.eating+=1/60;if(m==='walk')r.walking+=1/60;r.speed=Math.max(r.speed,s.u.v)
     if(n>120){r.step=Math.max(r.step,s.p.distanceTo(s.lp));r.turn=Math.max(r.turn,s.g.quaternion.angleTo(s.lq));s.j.forEach((x,i)=>r.joint=Math.max(r.joint,x.quaternion.angleTo(s.was[i])));r.slide=Math.max(r.slide,s.hp.distanceTo(s.u.head.position))}
     s.lp.copy(s.p);s.lq.copy(s.g.quaternion);s.hp.copy(s.u.head.position);s.j.forEach((x,i)=>s.was[i].copy(x.quaternion))}
   if(moving>1)r.both++
   if(n%60)continue
   for(const s of S){for(const o of S)if(o!==s)r.gap=Math.min(r.gap,Math.hypot(o.p.x-s.p.x,o.p.z-s.p.z)-o.u.r-s.u.r);for(const [x,z,q] of STAR_ROCKS)r.rock=Math.min(r.rock,Math.hypot(x-s.p.x,z-s.p.z)-q-s.u.r);r.edge=Math.min(r.edge,1-Math.hypot((s.p.x-cx)/rx,(s.p.z-cz)/rz))}
   if(n%600)continue
   for(const s of S){s.g.updateMatrixWorld(true);r.low=Math.min(r.low,low(s.u.body),low(s.u.head));for(const l of s.u.legs){const d=low(l);r.foot[0]=Math.min(r.foot[0],d);if(s.u.v<.001&&s.u.flop<.01)r.foot[1]=Math.max(r.foot[1],d)}
     if(s.u.mode==='eat'&&s.u.nod>.9){s.u.head.localToWorld(v.set(0,.02,.26));r.bite=Math.min(r.bite,Math.hypot(v.x-STAR_FOOD[0],v.z-STAR_FOOD[1]))}}}}
 run(0,60*1500);hour=23;run(60*1500,60*1800);const night=r.walks;run(60*1800,60*2000)
 console.log('Star tortoises:',JSON.stringify(r))
 assert.equal(r.walks,night,'no walks at night');assert.ok(S.every(s=>s.u.tuck>.99),'tucked in at night')
 assert.ok(r.walks>=5&&r.eats>=1&&r.basks>=3&&r.eating>60,'walks, basks and eats');assert.ok(r.step<.003&&r.turn<.03&&r.joint<.05&&r.slide<.01,'smooth');assert.equal(r.both,0,'one walks at a time');assert.ok(r.speed<.08)
 assert.ok(r.gap>-.02&&r.rock>-.04&&r.edge>.05,'clear of each other, the plants and the edge');assert.ok(r.low>-.004&&r.foot[0]>-.015&&r.foot[1]<.012,'on the ground');assert.ok(r.bite<.17,'reaches the greens')
}).toString().slice(5,-1)+'}',context)
