// The upper route and the submerged lower approach share a building.
// Follow both with the real walker, collision grid and door actors.
const vm=require('node:vm')
const {program,context}=require('./zoo-scene.cjs')()
program.push(`
const {spineless,critters,apron}=(${require('./zoo-basecamp-route.cjs')})()
const upperRoute=[...spineless,...data.paths[123][3],...critters,...data.paths[141][3].slice(0,4)]
const lowerRoute=[data.paths[130][3].at(-2),...data.paths[132][3],[205.3,467.68],
 [202.4,467.23],[199.32,466.04],[196,466.25],[193.18,466.36]]

const stairs=data.paths[data.marvelsStairs][3],lowerWalk=data.paths[data.marvelsWalk][3]
const throughStairs=[...spineless,data.paths[123][3][0],...apron,...stairs,
 ...lowerWalk.slice(7),...data.paths[122][3].slice(0,-2).reverse()]
const pastLift=[...lowerWalk,...data.paths[122][3].slice(0,-2).reverse()]
function follow(route,id,brisk,initial){
 const [x,z]=route[0],span=new Set(),places=new Set(),dt=brisk?1/60:1/30
 Object.assign(walker,{x,y:z,gh:initial??Spineless.floor(x,z)??H(x,z),vx:0,vy:0})
 let step=0,metres=0
 for(const [u,v] of route.slice(1)){
   for(let i=0;;i++){
     const a=u-walker.x,b=v-walker.y,d=Math.hypot(a,b)
     if(d<.1)break
     assert.ok(i<700,'Stalled en route to '+[u,v]+' at '+[walker.x,walker.y,walker.gh])
     EarthMotion.onFoot(walker,a/d,b/d,EarthMotion.footSpeed(brisk),dt)
     const h=walker.gh,stride=Math.hypot(walker.vx,walker.vy)*dt
     metres+=EarthMotion.step(walker,dt,trailSurface,stride,.5)
     step=Math.max(step,Math.abs(walker.gh-h))
     roadHeight=walker.gh
     if(walker.surface?.id===id)span.add(walker.surface.index)
     const room=ZooVenues.at(walker.x,walker.y)
     if(room){
       places.add(room.name)
       assert.ok(Math.abs(room.y-walker.gh)<.1,'Wrong room level at '+[walker.x,walker.y])
     }
   }
 }
 assert.ok(step<.12,'High threshold on path '+id+' ('+step+' m)')
 assert.equal(places.has('Cool Critters'),id===123||id===132)
 assert.equal(places.has('Spineless Marvels'),id===123||id===data.marvelsStairs)
 assert.equal(span.size,data.paths[id][3].length-1)
 assert.ok(metres>(id===123?152:id===132?28:id===data.marvelsStairs?146:76))
 console.log(id+' walked '+metres.toFixed(2)+' m, '+span.size+' segments, max rise or drop '+step.toFixed(3)+' m')
}
for(const [id,line] of [[123,upperRoute],[132,lowerRoute],
 [data.marvelsStairs,throughStairs],[data.marvelsWalk,pastLift]]){
 for(const brisk of [false,true]){
   follow(line,id,brisk,id===data.marvelsWalk?Spineless.lift.low:undefined)
   follow(line.slice().reverse(),id,brisk)
 }
}

// Doors must clear the same sweep from either side, and stay closed
// if a visitor stands below them. Jambs and under-door walls stay solid.
lifeCam=cam
const [west,east]=Spineless.bridgeLevels,upper=H(...data.paths[141][3][0]),lower=Spineless.poolLevel
const entries=[[data.paths[123][3][0],west],[data.paths[123][3].at(-1),east],
 [data.paths[141][3][0],upper],[data.paths[132][3].at(-1),lower]]
for(const [[x,z],h] of entries){
 const list=[...ACTORS].filter(({g})=>g.userData.glassDoors&&g.position.x===x&&g.position.z===z)
 assert.equal(list.length,1)
 const [actor]=list,{g}=actor,a=g.rotation.y
 assert.equal(g.position.y,h)
 assert.equal(g.children.length,2)
 const hits=(u,y)=>{
   const p={x:x+u*C(a),y:z-u*S(a),h:y,rad:.32,vx:0,vy:0,hits:0}
   EarthMotion.contacts(p,trailSolids)
   return p.hits>0
 }
 for(const side of [-1,1]){
   assert.ok(!hits(side*.68,h)&&hits(side*1.4,h))
   for(const [d,y,open] of [[5,h,false],[1,h,true],[.5,h-3,false]]){
     cam.position.set(x+side*d*S(a),y+1.65,z+side*d*C(a))
     actor.brain(actor,0,.08)
     for(const leaf of g.children)assert.equal(Math.abs(leaf.rotation.y)>1.5,open)
   }
 }
 assert.ok(hits(0,h-3)&&hits(0,h+2.71))
 assert.ok(Math.abs(trailSurface(x,z,h).h-h)<.001)
}
lifeCam=null
// The two Cool Critters galleries overlap in plan but remain separate.
const rising=Spineless.floor(196,468,upper)
assert.ok(rising>upper&&rising<east)
for(const h of [lower,rising]){
 roadHeight=h
 assert.equal(Spineless.floor(196,468,h),h)
 assert.equal(ZooVenues.at(196,468)?.y,h)
 assert.equal(trailSurface(196,468,h).h,h)
}
assert.equal(Spineless.floor(166,455,82.6),undefined)
const westApproach=Spineless.floor(166,455,87.35)
assert.ok(westApproach>87.35&&westApproach<west)
assert.ok(lower<data.water[3][1])
for(let x=191;x<207;x+=.25)for(let z=461;z<472;z+=.25){
 if(Spineless.floor(x,z,lower)===lower)
   assert.ok(H(x,z)<=lower,'Terrain breaks the aquarium floor at '+[x,z])
}
// Both lift approaches must have room to stand clear and must remain
// separated by the full floor height, including after reaching a wall.
for(const h of [Spineless.lift.low,west]){
 for(const u of [-.55,0,.55]){
   const [x,z]=ZooBasecamp.landing(u,1.15),q=trailSurface(x,z,h)
   assert.ok(Math.hypot(q.x-x,q.z-z,q.h-h)<.001,'Blocked lift landing')
   const [a,b]=ZooBasecamp.landing(u,0)
   const body={x:a,y:b,h,rad:.32,vx:0,vy:0,hits:0}
   EarthMotion.contacts(body,trailSolids)
   assert.ok(body.hits>0,'Walked into elevator well')
 }
}
assert.equal(data.trees.some(([x,z])=>x===170&&z===461),false)
console.log('Four glass portals, overlapping galleries, both stair flights and lift landings passed')
`)
vm.runInNewContext(program.join('\n;\n'),context,{timeout:45000})
