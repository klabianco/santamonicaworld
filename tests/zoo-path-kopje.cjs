// Confirm that the mob moved once, its visitor walk is traversable and its
// small sentry is visible through the glass in the actual batched scenery.
const vm=require('node:vm')
const {program,context}=require('./zoo-scene.cjs')(true)
program.push(`{
const mob=()=>[...ACTORS].filter(a=>a.g.userData.species==='meerkat')
const countSolids=()=>new Set([...trailSolids.solids.values()].flat()).size
const [tile]=AREA_HOOKS.filter(([x,z])=>x===33&&z===-193)
const initial=mob(),before=countSolids()
assert.equal(initial.length,5,'Duplicate or missing meerkats across all loaded habitats')
assert.ok(initial.every(a=>insideBy(a.g.position.x,a.g.position.z,MEERKAT_YARD,.5)))
assert.ok(!data.trees.some(t=>!goneTree(t)&&inside(...t.slice(0,2),MEERKAT_YARD)))
dropActors(initial)
assert.equal(mob().length,0)
parts=[]
tileActors=[]
tile[2]()
assert.equal(tileActors.length,5)
assert.equal(countSolids(),before,'Duplicated glass, bench or guard when the tile returned')
assert.equal(mob().length,5)
const [plaque]=parts.find(([,g,c])=>g===box&&c==='#776f61')
for(const [fov,aspect] of [[62,854/480],[78,393/851]]){
 const camera=new T.PerspectiveCamera(fov,aspect,.04,190)
 camera.position.set(33.72,H(33.72,-197.32)+1.65,-197.32)
 camera.lookAt(plaque.position)
 camera.updateMatrixWorld(true)
 for(const side of [-1,1])for(const corner of [-1,1]){
   const point=plaque.localToWorld(new V(side*.5,corner*.5,-.5)).project(camera)
   assert.ok(Math.abs(point.x)<.95&&Math.abs(point.y)<.95,'Cropped meerkat label')
 }
}
const warning=parts.find(([,g,c])=>c==='#c46567'&&g.type==='PlaneGeometry')?.[1]
assert.ok(warning)
const post=ZooSigns.posts.find(p=>p.id===10)
assert.deepEqual([post.x,post.z],[12.7,-200.96])
assert.equal(nearest(post.x,post.z).s.id,52)
const pos=warning.attributes.position
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),z=pos.getZ(i),rise=pos.getY(i)-H(x,z)
 assert.ok(rise>.004&&rise<.011)
 assert.ok(Math.hypot(x-post.x,z-post.z)>.36,'Sign overlaps the warning strip')
 assert.equal(ZooPaths.inCourt(x,z,data),true)
}
const approach=new V(17.1,H(17.1,-198.95)+1.65,-198.95)
const disc=new V(post.x,H(post.x,post.z)+3.9,post.z)
assert.ok(EarthSight.clear(approach,disc,trailSolids,H,post),'Sign 10 is hidden behind a fixture')
// Two of the mob play-fight: grapple, one goes down, chase. Nobody jumps, sinks into the sand, or is left lying askew.
{
 const real=Math.random,romp=meerkatRomp;let k=4242;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 const N=mob(),last=N.map(a=>a.g.position.clone()),phases=new Set(),games=new Set(),low={};let side=0,rise=0,R=null
 meerkatRomp=(me,...x)=>{R=me.play;phases.add(R.ph);games.add(R);return romp(me,...x)}
 for(let i=0;i<60*900;i++){R=null;for(const a of N)a.brain(a,i/60,1/60)
   N.forEach((a,j)=>{const p=a.g.position;assert.ok(Number.isFinite(p.lengthSq()+a.g.rotation.z));side=Math.max(side,Math.hypot(p.x-last[j].x,p.z-last[j].z));rise=Math.max(rise,Math.abs(p.y-last[j].y));last[j].copy(p)})
   if(R&&i%7===0)for(const m of [R.a,R.b]){m.g.updateMatrixWorld(true);const y=new THREE.Box3().setFromObject(m.g,true).min.y-H(m.g.position.x,m.g.position.z);low[R.ph]=Math.min(low[R.ph]??9,y);assert.ok(insideBy(m.g.position.x,m.g.position.z,MEERKAT_YARD,.3),'Play left the yard')}
 }
 while(R){R=null;for(const a of N)a.brain(a,0,1/60)}
 for(let i=0;i<120;i++)for(const a of N)a.brain(a,i/60,1/60)
 console.log('Meerkat games',games.size,[...phases].join(),'step',side.toFixed(3),'rise',rise.toFixed(3),'lowest',JSON.stringify(low))
 assert.deepEqual([...phases],['come','grapple','down','up','chase'])
 assert.ok(games.size>=3&&side<.05&&rise<.12,'meerkat play')
 assert.ok(Object.values(low).every(v=>v>-.025),'meerkat sinks')
 assert.ok(N.every(a=>a.g.rotation.z===0),'left lying askew')
 Math.random=real;meerkatRomp=romp;dropActors(mob());parts=[];tileActors=[];tile[2]()
}
bake(scene)
const rockery=scene.children.at(-1),sentry=mob().find(a=>a.brainLead)
assert.ok(sentry)
for(let tick=1;tick<=18;tick++)sentry.brain(sentry,tick/30,1/30)
scene.updateMatrixWorld(true)
const head=sentry.g.userData.head.getWorldPosition(new V()),ray=new T.Raycaster()
// The existing actor treats the whole 1.1 m radius as one level.
for(const radius of [0,.65,1.09])for(let i=0;i<(radius?32:1);i++){
 const theta=i*tau/32,under=sentry.g.position.clone()
 under.x+=radius*C(theta)
 under.z+=radius*S(theta)
 under.y+=.1
 ray.set(under,new V(0,-1,0))
 const base=ray.intersectObject(rockery)[0]
 assert.ok(base&&Math.abs(base.distance-.1)<.006,'Sentry contact mismatch on the ledge')
}
for(const [x,z] of [[31.58,-198.82],[31.6,-198.05],[32.09,-197.69],[31.58,-196.75]]){
 const eye=new V(x,H(x,z)+1.65,z)
 ray.set(eye,head.clone().sub(eye).normalize())
 ray.far=eye.distanceTo(head)
 // The CPU scene retains the opaque cap, mullions, sill and rocks.
 // The clear window itself is ignored by the game's glasses.
 assert.equal(ray.intersectObject(rockery).length,0,'Blocked sentry at '+[x,z])
 assert.ok(ray.intersectObject(sentry.g,true).length,'No visible sentry at '+[x,z])
}
console.log('One five-animal mob, unchanged solids on return, four clear views through the window')
for(const [start,end,pathZ,brisk] of [[11,56,-198.82,false],[56,11,-198.82,true],[49,11,-197.95,false],[11,49,-199.58,true]]){
 const dir=Math.sign(end-start),dt=1/(brisk?60:30)
 Object.assign(walker,{x:start,y:pathZ,gh:H(start,pathZ),vx:0,vy:0})
 for(let i=0;(end-walker.x)*dir>.06;i++){
   assert.ok(i<1400,'Stalled by the glass or bus road')
   EarthMotion.onFoot(walker,dir,0,EarthMotion.footSpeed(brisk),dt)
   const old=walker.gh
   EarthMotion.step(walker,dt,trailSurface,Math.abs(walker.vx)*dt,.5)
   assert.equal(walker.surface.id,52)
   assert.ok(Math.abs(walker.y-pathZ)<.001,'Sideways contact at '+[walker.x,walker.y])
   assert.ok(Math.abs(old-walker.gh)<.05,'Abrupt step along 52')
 }
}
for(const [x,dir,edge] of [[31.58,1,-196.2],[35.1,1,-196.2],[43.71,1,-195.88],[31.58,-1,-200.52],[post.x,-1,post.z]]){
 const z=-198.82
 Object.assign(walker,{x,y:z,gh:H(x,z),vx:0,vy:0})
 for(let i=0;i<100;i++){
   EarthMotion.onFoot(walker,0,dir,EarthMotion.footSpeed(false),1/30)
   EarthMotion.step(walker,1/30,trailSurface,Math.abs(walker.vy)/30,.5)
 }
 const gap=(edge-walker.y)*dir
 assert.ok(gap>.32&&gap<.45,'Cannot approach or walked through barrier at '+[x,walker.y])
}
// The warning strip leads to a paved opening. The whole footway to
// the restrooms and lateral access across the apron must remain free.
for(const x of [-2,1,4,7,10,12]){
 for(const z of [-198.18,-196.18,-194.18,-192.18]){
   assert.ok(ZooPaths.inCourt(x,z,data),'Unpaved restroom approach at '+[x,z])
   const foot=trailSurface(x,z,H(x,z))
   assert.ok(Math.hypot(foot.x-x,foot.z-z)<.001,'Blocked restroom apron at '+[x,z])
 }
}
const [[a,b],[c,d]]=data.paths[196][3]
assert.ok(Math.abs(Math.hypot(a-4.02,b+190.24)-.75)<.001,'Route ends in the restroom wall')
for(let i=0;i<=100;i++){
 const x=a+(c-a)*i/100,z=b+(d-b)*i/100,foot=trailSurface(x,z,H(x,z))
 assert.ok(Math.hypot(foot.x-x,foot.z-z)<.001,'Blocked restroom spur at '+[x,z])
}
console.log('Sign 10, the warning strip, restroom apron and footway 196 clear')
assert.equal(ZooPaths.inCourt(31.58,-204.5,data),false,'Public paving reached the bus lane')
assert.equal(ZooPaths.inCourt(31.58,-194.8,data),false,'Public paving reached the habitat floor')
console.log('Four walks along path 52 and five contacts at the glass, bus guard and sign 10')
}`)
vm.runInNewContext(program.join('\n;\n'),context,{timeout:60000})
