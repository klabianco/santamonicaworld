// Sample baked geometry through full posture changes on a level test surface.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const read=f=>fs.readFileSync(__dirname+'/../wild-walk/'+f+'.js','utf8')
const walk=read('walk'),ctx=vm.createContext({assert,console})
vm.runInContext(read('three'),ctx)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function H(){return 0}
function detail(m){return m}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
function bottom(o){o.updateWorldMatrix(true,true);return new T.Box3().setFromObject(o,true).min.y}
function within(v,lo,hi,label){assert.ok(v>=lo&&v<=hi,label+' '+v+' outside '+lo+'..'+hi)}
const sq=squirrelActor(0,0,0);bake(sq)
for(let i=0;i<18000;i++)squirrelPose(sq.userData,i/60,1,'look',false)
within(sq.userData.body.position.y,.120,.125,'five minute sit')
for(let i=0;i<=60;i++){
 const up=i/60
 for(const mode of ['look','graze','walk','home']){
   squirrelPose(sq.userData,i/60,mode==='look'?up:0,mode,i%2===0)
   within(bottom(sq),-.004,.025,mode+' paws')
   within(bottom(sq.userData.tail),0,.15,mode+' tail')
 }
}
within(prairieGround(209.03,448.07),.199,.201,'sand')
within(prairieGround(209.86,444.07),.453,.455,'burrow slope')
within(prairieGround(...prairieHills[0]),.499,.501,'mound')
const dog=prairieDogActor(0,0,0,0),u=dog.userData;bake(dog)
for(let i=0;i<=50;i++){
 const t=i/50
 u.body.rotation.x=1.25*t;u.arms.rotation.x=-.62*t;u.head.rotation.x=-.75*t
 prairieFeet(u)
 within(bottom(dog),-.004,.003,'graze legs')
 within(bottom(u.arms),-.004,.18,'graze arms')
}
const other=prairieDogActor(1,0,0,0);bake(other)
const me={g:dog,home:[0,.2,0],a0:0,gr:{o:{g:other,held:10},k:0,ph:'go'}}
let sw=0
for(let i=0;i<360&&me.gr;i++){
 prairieGreet(me,1/60,i/60)
 if(i===0)continue
 const floor=dog.position.y
 within(bottom(dog)-floor,-.005,.004,'greeting')
 within(bottom(u.arms)-floor,-.004,.21,'greeting arms')
 sw=Math.max(sw,Math.abs(u.hind[0].rotation.x-u.hind[1].rotation.x))
}
assert.ok(sw>.6&&me.gr===null,'hind feet alternate and animal returns')
// A quarrel: face off, lunge, chase round the sand, and home again, with no jumps and nobody run over.
{
 for(const a of [...ACTORS])ACTORS.delete(a)
 let k=2718;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 prairieDogs([[209.86,444.07,3.1,true],[211.58,445.3,2.3,true],[209.17,446.44,1,false],[210.54,447.75,3.9,false],[212.1,448.97,.2,true]])
 const N=[...ACTORS],last=N.map(a=>a.g.position.clone()),home=N.map(a=>a.g.position.clone()),phases=new Set(),run=prairieRow
 let rows=0,row=null,seen=null,side=0,rise=0,near=9,flare=0,low=9
 prairieRow=(me,dt,t)=>{row=me.row;phases.add(row.ph);return run(me,dt,t)}
 for(let i=0;i<60*1200;i++){
   row=null;for(const a of N)a.brain(a,i/60,1/60)
   if(row&&row!==seen){rows++;seen=row}
   N.forEach((a,j)=>{const p=a.g.position;assert.ok(Number.isFinite(p.lengthSq()+a.g.rotation.y));side=Math.max(side,Math.hypot(p.x-last[j].x,p.z-last[j].z));if(!a.g.userData.under)rise=Math.max(rise,Math.abs(p.y-last[j].y));last[j].copy(p)
     flare=Math.max(flare,a.g.userData.tail.scale.x);for(let m=0;m<j;m++)near=Math.min(near,p.distanceTo(N[m].g.position))
     if(row&&i%20===0)low=Math.min(low,bottom(a.g)-p.y)})
 }
 console.log('Prairie dog quarrels',rows,[...phases].join(),'largest step',side.toFixed(3),'height step',rise.toFixed(3),'nearest',near.toFixed(2),'tail',flare.toFixed(2),'lowest',low.toFixed(3))
 assert.deepEqual([...phases],['come','stare','charge','chase','part'])
 assert.ok(rows>=5&&side<.05&&rise<.08&&near>.33&&flare>1.8&&low>-.02,'prairie dog quarrel')
 while(row){row=null;for(const a of N)a.brain(a,0,1/60)}
 N.forEach((a,j)=>assert.ok(a.g.position.distanceTo(home[j])<3.5))
}
// The alarm: call, dive, wait below, look out, all clear, climb out, home. Three go under, two stand watch.
{
 for(const a of [...ACTORS])ACTORS.delete(a)
 let k=31415;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 prairieDogs([[209.86,444.07,3.1,true],[211.58,445.3,2.3,true],[209.17,446.44,1,false],[210.54,447.75,3.9,false],[212.1,448.97,.2,true]])
 const N=[...ACTORS],home=N.map(a=>a.g.position.clone()),run=prairieAlarm,logs=new Map()
 let town=null,side=0,below=0;const last=N.map(a=>a.g.position.clone())
 prairieAlarm=(me,A,dt)=>{town=me.al.town;const L=me.al,l=logs.get(town)||logs.set(town,N.map(()=>[])).get(town);if(l[L.i].at(-1)!==L.ph)l[L.i].push(L.ph);assert.ok(L.k<60,'stuck in '+L.ph);return run(me,A,dt)}
 for(let i=0;i<60*2400;i++){
   town=null;for(const a of N)a.brain(a,i/60,1/60)
   below=Math.max(below,N.filter(a=>a.hidden).length)
   N.forEach((a,j)=>{const p=a.g.position,b=prairieBurrows[j];assert.ok(Number.isFinite(p.lengthSq()))
     if(a.g.userData.under)assert.ok(Math.hypot(p.x-b[0],p.z-b[1])<.27,'dives in its own burrow')
     else{assert.ok(!a.hidden&&Math.abs(p.y-prairieGround(p.x,p.z))<.02,'stands on the sand');assert.equal(a.g.rotation.x,0)}
     if(!a.hidden)side=Math.max(side,Math.hypot(p.x-last[j].x,p.z-last[j].z));last[j].copy(p)})
 }
 const full=[...logs.values()].slice(0,-1)
 console.log('Prairie dog alarms',full.length,'most below',below,'largest step',side.toFixed(3))
 assert.ok(full.length>=5&&below===3&&side<.06)
 for(const l of full){
   assert.equal(l.filter(q=>q.join()==='call,run,dive,down,peek,climb,home').length,1)
   assert.equal(l.filter(q=>q.join()==='alert,run,dive,down,peek,climb,home').length,2)
   assert.equal(l.filter(q=>q.join()==='watch,home').length,2)
 }
}
console.log('Squirrel pose and tail, prairie dog mound, grazing and greeting contact passed')
`,ctx)
