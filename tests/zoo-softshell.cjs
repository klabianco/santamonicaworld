// The softshell turtle that shares the gharials' pool: buries itself, strikes at fish, swims off and comes home, smoothly.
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
 H=()=>-.55;nearest=(x,z)=>({X:12,Z:z,d:Math.abs(12-x)});habitatClock=()=>({month:6,hour:12})
 const [cx,cz]=SOFTSHELL_PIT,pool=[[9,443],[9.5,452],[6.9,456],[5.7,461],[1,461],[-5,456],[-4.5,452],[1,446],[9,443]],old=new Set(ACTORS);gharials(pool,0,[[10.6,448.5],[12,446]])
 const N=[...ACTORS].filter(a=>!old.has(a)),T0=N.find(a=>/softshell/.test(a.g.userData.species||'')),G=N.filter(a=>a.g.userData.jaw),F=N.find(a=>a.g.userData.fish).g.userData.fish,g=T0.g,u=g.userData,last=g.position.clone(),q=new V()
 let ly=g.rotation.y,step=0,turn=0,was='',digs=0,strikes=0,caught=0,far=0,reach=0,hold=0,clash=9,away=0,longest=0,over=0,gulps=0,tip=-9,jerk=0;const nose=new V(),wasNose=new V()
 for(let n=0;n<60*1500;n++){for(const a of N)a.brain(a,n/60,1/60)
   const m=u.mode;step=Math.max(step,g.position.distanceTo(last));last.copy(g.position);turn=Math.max(turn,Math.abs(wrapA(g.rotation.y-ly)));ly=g.rotation.y
   if(m==='breathe'){u.head.updateWorldMatrix(true,false);nose.set(0,.012,.155).applyMatrix4(u.head.matrixWorld);if(was===m)jerk=Math.max(jerk,nose.distanceTo(wasNose));wasNose.copy(nose);tip=Math.max(tip,nose.y)}
   if(m!==was){if(m==='breathe')gulps++;if(m==='dig')digs++;if(m==='strike')strikes++;was=m}
   far=Math.max(far,Math.hypot(last.x-cx,last.z-cz));if(m==='swim'||m==='home'){away+=1/60;longest=Math.max(longest,away);for(const a of G){const X=last.x-a.g.position.x,Z=last.z-a.g.position.z,s=Math.sin(a.g.rotation.y),c=Math.cos(a.g.rotation.y),k=Math.max(-2,Math.min(2,X*s+Z*c));clash=Math.min(clash,Math.hypot(X-s*k,Z-c*k))}}else{away=0;if(m==='lie')for(const a of G){const X=cx-a.g.position.x,Z=cz-a.g.position.z,s=Math.sin(a.g.rotation.y),c=Math.cos(a.g.rotation.y),k=Math.max(-2,Math.min(2,X*s+Z*c));if(Math.hypot(X-s*k,Z-c*k)<.5)over+=1/60}}
   if(m==='strike')reach=Math.max(reach,u.len+.15);const f=F.find(f=>f.held);if(m==='draw'&&f&&f.p.distanceTo(g.position)<1.2){u.head.updateWorldMatrix(true,false);hold=Math.max(hold,f.p.distanceTo(q.set(0,0,.1).applyMatrix4(u.head.matrixWorld)));if(!u.ate){caught++;u.ate=1}}else if(m!=='draw')u.ate=0}
 console.log('Softshell: gulps',gulps,'nose above water',tip.toFixed(3),'nose step',jerk.toFixed(4),'digs',digs,'strikes',strikes,'caught',caught,'reach',reach.toFixed(2),'fish off the snout',hold.toFixed(3),'step',step.toFixed(4),'turn',turn.toFixed(4),'furthest',far.toFixed(1),'longest swim s',longest|0,'closest to a gharial',clash.toFixed(2),'gharial over the pit s',over|0)
 assert.ok(gulps>=2&&tip>.01&&tip<.06&&jerk<.006,'comes up for air');assert.ok(digs>=5&&strikes>=8&&caught>=2&&caught<strikes,'digs in and strikes');assert.ok(reach>.45&&reach<.75&&hold<.12,'about two feet');assert.ok(step<.02&&turn<.05,'smooth');assert.ok(longest<150&&far>1.5,'swims off and comes home');assert.ok(clash>.25,'keeps clear of the gharials');assert.ok(over<8,'gharials go round the pit')
}).toString().slice(5,-1)+'}',context)
