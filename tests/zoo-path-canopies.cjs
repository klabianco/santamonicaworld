// Both levels of the Basecamp viewing walks with streamed scenery.
// Use a repeatable night/day run to catch old Desert Dunes waypoints.
const vm=require('node:vm')
const {program,context}=require('./zoo-scene.cjs')(true)
program.unshift('Math.random=(()=>{let s=853;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})()')
program.push(`{
 const count=()=>new Set([...trailSolids.solids.values()].flat()).size
 const names=['prairie dog','burrowing owl','fennec fox']
 const desert=()=>[...ACTORS].filter(a=>names.includes(a.g.userData.species))
 const initial=desert(),solids=count()
 assert.equal(initial.length,8)
 dropActors(initial)
 assert.equal(desert().length,0)
 parts=[]
 tileActors=[]
 // Midday, whatever the real clock says: the fox brother naps in the evening.
 const clock=habitatClock;habitatClock=()=>({...clock(),hour:12})
 for(const build of [ZooCanopies.dunes,ZooCanopies.rainforest])build()
 const animals=desert()
 assert.equal(count(),solids,'Duplicate contact on return to the bridge')
 assert.deepEqual(names.map(s=>animals.filter(a=>a.g.userData.species===s).length),[5,1,2])
 const [fox,brother]=animals.filter(a=>a.g.userData.species==='fennec fox'),bg=brother.g,perch=bg.position.clone(),was=perch.clone(),turned=new V()
 let jump=0,close=9,seen=new Set(),low=9,high=0
 assert.ok(perch.y-H(perch.x,perch.z)-.2>.8,'He starts up on the planter')
 const dogs=animals.filter(a=>a.g.userData.species==='prairie dog')
 const owl=animals.find(a=>a.g.userData.species==='burrowing owl').g
 assert.ok(Math.abs(owl.position.y-H(owl.position.x,owl.position.z)-1.10)<.02)
 for(const a of animals)assert.ok(inside(a.g.position.x,a.g.position.z,DUNES_YARD))
 const root=fox.g,home=root.position.clone(),rest=home.y
 assert.ok(Math.abs(rest-H(home.x,home.z)-.2)<.005)
 let t=0,distance=0,missing=0,peak=0
 habitatClock=clock
 gameHost={zooHour:21}
 habitatTime=null
 let digs=0,sand=0,was2=root.rotation.y,spin=0,dug=null,flash=0,rise0=0
 const tick=dt=>{
   const old=root.position.clone()
   t+=dt
   for(const a of animals)a.brain(a,t,dt)
   const {x,y,z}=root.position,D=root.userData.dig
   if(D&&!dug)digs++;dug=D;if(D)spin=Math.max(spin,Math.abs(wrapA(root.rotation.y-was2))/dt);was2=root.rotation.y
   if(D?.sand)sand++;if(D)flash=Math.max(flash,Math.abs(y-rise0)/dt);rise0=y
   jump=Math.max(jump,bg.position.distanceTo(was)/dt);was.copy(bg.position);seen.add(bg.userData.perch)
   close=Math.min(close,Math.hypot(was.x-x,was.z-z));const up=was.y-H(was.x,was.z)-.2;low=Math.min(low,up);high=Math.max(high,up)
   if(bg.userData.perch==='run'&&!fennecClear(was.x,was.z,was.x,was.z))missing++
   distance+=Math.hypot(x-old.x,z-old.z)
   if(!fennecClear(x,z,x,z))missing++
   const rise=y-H(x,z)-.2
   peak=Math.max(peak,rise)
   assert.ok(rise>-.025&&rise<.091,'Fox off sand '+[x,z,rise])
   for(const dog of dogs){
     const p=dog.g.position
     assert.ok(inside(p.x,p.z,DUNES_YARD)&&p.x<214.4)
     if(dog.g.userData.under)assert.ok(prairieBurrows.some(([x,z])=>Math.hypot(x-p.x,z-p.z)<.27),'Dives only at a burrow')
     else assert.ok(Math.abs(p.y-prairieGround(p.x,p.z))<.02,'Burrow contact')
   }
 }
 for(let i=0;i<9000;i++)tick(1/30)
 console.log('Night walk',distance.toFixed(2),'m,',missing,'blocked frames, peak lift',peak.toFixed(3))
 gameHost.zooHour=12
 habitatTime=null
 for(let i=0;i<900;i++)tick(1/30)
 for(let i=0;i<36000&&!(bg.position.distanceTo(perch)<.01&&seen.has('bask')&&seen.has('lie'));i++)tick(1/30)
 for(let i=0;i<9000&&digs<3;i++)tick(1/30)
 console.log('Digging spells',digs,'with sand flying',(sand/30).toFixed(1),'s, fastest turn',spin.toFixed(2),'rad/s, body rise',flash.toFixed(2),'m/s')
 assert.ok(digs>2&&sand>300&&spin<2.3&&flash<.3,'He digs by day')
 // The longest spell, five scoops of 3.8 s with 2.4 s listens, takes about 36 s from start to finish.
 let left=0;for(;left<1200&&root.userData.dig;left++)tick(1/30)
 console.log('Last spell over after',(left/30).toFixed(1),'s')
 assert.ok(!root.userData.dig&&root.userData.body.rotation.x===0&&root.children.every(m=>!m.isPoints),'Sand cleared away')
 console.log('Brother: back on the planter within',bg.position.distanceTo(perch).toFixed(3),'fastest',jump.toFixed(2),'m/s, closest to the other fox',close.toFixed(2),'height',low.toFixed(2),'to',high.toFixed(2),[...seen].join(' '))
 assert.ok(bg.position.distanceTo(perch)<.02&&jump<4.5&&close>.33&&low>-.03,'Brother climbs down and back')
 for(const s of ['run','hop','watch','bask','lie'])assert.ok(seen.has(s),'Never '+s)
 console.log('Resting offset',root.position.distanceTo(home).toFixed(3))
 assert.equal(missing,0,'Crossed an exhibit partition or rock')
 assert.ok(distance>36&&root.position.distanceTo(home)<.13&&root.userData.awake===0)
 gameHost=null
 tileActors=null
 parts=[]
 ZooWoods.build()
 assert.equal(count(),solids,'Grotto contacts duplicated')
 // Shoot down through the reconstructed rock roof after rebuilding the
 // tile. All public approaches stay clear at standing eye height.
 bake(scene)
 const cave=scene.children.at(-1),ray=new T.Raycaster(),up=new V(0,1,0)
 let roof=0,n=0,minimum=Infinity
 for(const s of segments.filter(s=>s.id===129||s.id===144)){
   for(let j=0,steps=Math.ceil(s.l/.25);j<=steps;j++){
     const f=j/steps,x=s.x+s.a*f,z=s.z+s.b*f,h=H(x,z)
     const floor=trailSurface(x,z,h)
     assert.ok(floor&&Math.hypot(floor.x-x,floor.z-z)<.024,'Blocked passage '+[s.id,x,z])
     ray.set(new V(x,h+.20,z),up)
     const first=ray.intersectObject(cave,false)[0]
     n++
     if(first){
       roof++
       minimum=Math.min(minimum,first.distance+.2)
       assert.ok(first.distance>2,'Low rock ceiling at '+[x,z,h,first.distance])
     }
   }
 }
 assert.ok(roof>n*.9,'Missing covered section')
 console.log('Wild Woods',roof+'/'+n,'under cover, minimum clearance',minimum.toFixed(2),'m')
 for(const line of ZooWoods.pads)for(const [x,z] of line){
   const y=ZooWoods.wetLevel(x,z)
   assert.ok(Math.abs(y-H(x,z))<.15,'Raised water at '+[x,z,y])
 }
 for(const [x,z] of [[271.71,447.03],[271.63,448.64],[271.43,445.86],[271.6,444.36]]){
   const p=trailSurface(x,z,H(x,z))
   assert.ok(p&&Math.hypot(p.x-x,p.z-z)<.04,'Passage through the water')
 }
 console.log('Desert Dunes, Rainforest and Wild Woods return checks passed')
}`)
vm.runInNewContext(program.join('\n;\n'),context,{timeout:90000})
