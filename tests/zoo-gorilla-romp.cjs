// Two young gorillas romp: chase, grapple, one on its back; bodies on the ground, no jumps, clear of the troop.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f+'.js'),'utf8')
const walk=read('walk'),areas=read('areas'),context=vm.createContext({assert,console})
vm.runInContext(read('three'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function detail(m){return m}
function H(x,z){return .18*x-.15*z}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
${walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant segments'))}
${areas.match(/const GORILLA_YARD=.*/)[0]}
`,context)
vm.runInContext('var nearest=()=>({d:9,X:0,Y:0,Z:0}),stir=()=>{},habitatObjects=()=>[],trunkGap=()=>9',context)
const seedRandom=n=>vm.runInContext(`{let k=${n};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
vm.runInContext('{'+(()=>{
 let hour=10;habitatClock=()=>({month:7,hour,sun:1});const old=new Set(ACTORS);AREA_HOOKS.find(h=>h[0]===-50&&h[1]===315)[2]()
 const N=[...ACTORS].filter(a=>!old.has(a)),apes=N.filter(a=>a.g.userData.species==='gorilla');assert.equal(apes.length,5)
 const Y=[apes[2],apes[4]],seen={},time={},w=new V(),mem=new Map();let was='',step=0,who='',low=[9,-9],lie=9,third=9,hold=0,held=0,bouts=0,slide=0,out=0,turn=0,back=0,lw='',lw2=''
 const parts=u=>[u.head,...u.legs,u.legs[0].userData.forearm,u.legs[1].userData.forearm]
 for(let n=0;n<60*3000;n++){for(const a of N)a.brain(a,n/60,1/60)
  const m=Y[0].g.userData.romp||'';if(m!==was){seen[m]=(seen[m]||0)+1;if(!m&&was)bouts++}
  if(m){time[m]=(time[m]||0)+1/60;hold++}
  if(m||was){for(const a of Y){const g=a.g,u=g.userData;g.updateMatrixWorld(true)
    // World-space travel of the head, the hands and the feet in one frame.
    ;[[u.head,0,0,.4],[u.legs[0].userData.forearm,0,-.57,.19],[u.legs[1].userData.forearm,0,-.57,.19],[u.legs[2],0,-.66,.07],[u.legs[3],0,-.66,.07]].forEach(([l,x,y,z],i)=>{const k=g.uuid+i,p=l.localToWorld(new V(x,y,z)),q=mem.get(k);if(q&&was===m||q){const d=p.distanceTo(q);if(d>step){step=d;who=was+'>'+m+' part '+i}}mem.set(k,p)})
    if(!insideBy(g.position.x,g.position.z,GORILLA_YARD,1))out++
    if((m==='grapple'||m==='pin')&&u.body.rotation.x<-.4){let b=9;for(const [y,z,h2,l] of APE_TRUNK){for(let j=0;j<24;j++){const f=j*tau/24,p=u.body.localToWorld(new V(0,y+h2*Math.sin(f),z+l*Math.cos(f)));b=Math.min(b,p.y-H(p.x,p.z))}}if(b<low[0])lw=m+' '+u.body.rotation.x.toFixed(2)+' '+Y.indexOf(a);low=[Math.min(low[0],b),Math.max(low[1],b)]}
    if(m==='pin'&&u.body.rotation.x<-2.6)back+=1/60
    for(const b of apes)if(!Y.includes(b))third=Math.min(third,Math.hypot(b.g.position.x-g.position.x,b.g.position.z-g.position.z))}
   if(m==='grapple'||m==='pin'){const at=(a,x,y,z)=>a.g.userData.body.localToWorld(new V(x,y,z)),d=at(Y[0],0,1.1,.3).distanceTo(at(Y[1],0,1.1,.3));if(d<lie){lie=d;lw2=m+Y.map(a=>a.g.userData.body.rotation.x.toFixed(2))}}
  }else mem.clear()
  was=m}
 console.log('Romp:',JSON.stringify(seen),'bouts',bouts,'seconds',JSON.stringify(time,(k,v)=>typeof v==='number'?Math.round(v):v),'on its back',back|0,'s; largest step',step.toFixed(3),who,'body to ground',low.map(v=>v.toFixed(3)).join(),lw,'chests apart',lie.toFixed(2),lw2,'nearest other',third.toFixed(2),'outside',out)
 assert.ok(bouts>=5&&seen.chase>=bouts&&seen.pin>=bouts&&back>15,'chase, grapple and one on its back');assert.ok(step<.16,'no jumps '+who);assert.ok(low[0]>-.09&&low[1]<.12,'bodies rest on the bank')
 assert.ok(lie>.5,'chests stay apart');assert.equal(out,0);assert.ok(third>.6,'clear of the others')
}).toString().slice(5,-1)+'}',context)
