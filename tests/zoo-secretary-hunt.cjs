// A secretarybird kicks a tuft, runs down the grasshopper that leaps out, stamps on it, picks it up and swallows it.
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
 lifeCam=null;for(const a of ACTORS)a.g.visible=false
 const old=new Set(ACTORS),yard=[[-211.3,-47.1],[-217.2,-25.2],[-215.4,-25.3],[-214.7,-28],[-209.6,-28.4],[-207.2,-39.3],[-204.8,-43.4],[-211.3,-47.1]]
 const tufts=SECRETARY_TUFTS.map(q=>secretaryTuft(...q));trunkGap=(x,z)=>Math.min(Math.hypot(x+212,z+32)-.3,Math.hypot(x+212,z+35)-.3,...tufts.map(q=>Math.hypot(x-q.x,z-q.z)-.1))
 const pair={on:false,next:90,rest:12,birds:[],tufts,hop:grasshopperPrey()};[[-211,-37,.3],[-212.5,-31,2.6]].forEach(([x,z,a],i)=>actor(()=>secretaryActor(x,z,a),g=>secretaryBrain(g,yard,pair,i)))
 const N=[...ACTORS].filter(a=>!old.has(a)),box=new T.Box3(),r={hunts:0,meals:0,gaveUp:0,leaps:0,step:0,foot:0,sink:9,float:0,hit:0,bill:0,close:9,out:0,runs:0},seen={},feet=u=>u.shins.map(l=>l.localToWorld(new V(0,-.3,.033)))
 const long=box.setFromObject(pair.hop).getSize(new V());console.log('Grasshopper size',long.toArray().map(v=>v.toFixed(3)).join(' '));assert.ok(long.z>.05&&long.z<.12&&long.y<.06,'grasshopper size')
 let last=N.map(a=>a.g.localToWorld(new V(0,.7,0))),lf=N.map(a=>feet(a.g.userData)),was=N.map(()=>null),f0=null,run=false
 for(let n=0;n<60*1800;n++){const t=n/60;for(const a of N)a.brain(a,t,1/60);scene.updateMatrixWorld(true)
   if(pair.on&&!run)r.runs++;run=pair.on
   r.close=Math.min(r.close,N[0].g.position.distanceTo(N[1].g.position))
   N.forEach((a,i)=>{const g=a.g,u=g.userData,h=u.hunt,m=h?.m||null,hip=g.localToWorld(new V(0,.7,0)),F=feet(u)
     {const d=hip.distanceTo(last[i]);if(d>r.step){r.step=d;r.sm=was[i]+'>'+m}}last[i]=hip;if(!inside(g.position.x,g.position.z,yard))r.out++
     if(m!==was[i]){seen[m]=(seen[m]||0)+1;if(m==='walk')r.hunts++;if(!m){if(was[i]==='gulp')r.meals++;else{r.gaveUp++;r['gave up '+was[i]]=(r['gave up '+was[i]]||0)+1}assert.ok(!pair.hop.visible&&Math.abs(g.rotation.x)<1e-9&&u.shins.every(l=>!l.rotation.x),'stands up straight afterwards')}was[i]=m}
     if(m&&m!=='walk'&&m!=='chase'){
       F.forEach((p,j)=>{const free=j===h.foot&&(m==='kick'||m==='stamp'||m==='settle');if(!free){r.sink=Math.min(r.sink,p.y);if(p.y>r.float){r.float=p.y;r.fm=m+h.k.toFixed(2)}}if(m==='bend'&&h.k>.1||m==='rise'&&h.k>.1)r.foot=Math.max(r.foot,p.distanceTo(lf[i][j]))})
       if(m==='stamp'&&h.done>0&&(h.k%.5)/.5>.7){const p=F[h.foot],q=pair.hop.position;r.hit=Math.max(r.hit,Math.hypot(p.x-q.x,p.z-q.z));r.lift=Math.max(r.lift||0,p.y)}
       if(m==='stamp')r.high=Math.max(r.high||0,F[h.foot].y)
       if(m==='bend'&&h.k>1.2){const b=u.head.localToWorld(new V(0,.207,.244));r.bill=Math.max(r.bill,b.distanceTo(pair.hop.position));r.billLow=Math.min(r.billLow??9,b.y)}
     }
     lf[i]=F})
   if(pair.hop.visible)r.leaps=Math.max(r.leaps,pair.hop.position.y)}
 console.log('Secretarybird hunts in 30 minutes:',JSON.stringify(r),JSON.stringify(seen))
 assert.ok(r.meals>=8&&r.meals<=26&&r.gaveUp<=r.meals*.8,'most hunts end in a meal');assert.ok(r.runs>=3,'the pair still runs')
 assert.ok(r.step<.06&&r.foot<.012,'no jumps, and planted feet stay put');assert.ok(r.sink>-.012&&r.float<.03,'feet on the ground')
 assert.ok(r.hit<.12&&r.lift<.06&&r.high>.2,'the stamp comes from high up and lands on the prey');assert.ok(r.bill<.07&&r.billLow>-.03,'the bill reaches it')
 assert.ok(r.close>.6&&!r.out,'apart, and inside the yard')
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
