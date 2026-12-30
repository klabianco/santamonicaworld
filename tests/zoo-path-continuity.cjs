// Exercise every mapped visitor way, independently of the routes exposed
// by the planner. Reverse passes probe collision geometry on one-way stairs.
// Then test entrance reachability using only successful links and rides.
const vm=require('node:vm')
const {program,context,part,read}=require('./zoo-scene.cjs')(true)
// Repeatable placement and movement in the two marsh pools.
program.unshift('Math.random=(()=>{let s=132;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})()')
context.originalHeights=context.heights.slice()
context.forecourt=require('../data/zoo-trails.js').trails.forecourt.line

function audit(entranceNetwork,basecampRoute){
 globalThis.window={ZooHands}
 const ways=data.paths.map((path,id)=>({id,p:path[3],length:0,parts:[]}))
 const joints=new Map(),turns=[],errors=[]
 const fmt=x=>x.toFixed(2)
 function closed(s,f){
   const clip=visitorLimit(s.id)
   if(!clip||s.id===161)return false
   if(s.index!==clip.i-1)return s.index>=clip.i
   return (s.x+s.a*f-clip.x)*s.a+(s.z+s.b*f-clip.z)*s.b>1e-6
 }
 for(const s of segments){
   const way=ways[s.id]
   way.parts.push({s,start:way.length})
   way.length+=s.l
   for(const f of [0,1]){
     if(closed(s,f))continue
     const key=way.p[s.index+f].join(',')
     if(!joints.has(key))joints.set(key,new Map())
     const node=joints.get(key)
     if(!node.has(s.id))node.set(s.id,[])
     node.get(s.id).push({s,f,h:surfaceY(s,f)})
   }
 }
 // Each of three Bashor lift bays and the Monkey Trail landing has
 // the same XY on both floors. The wrapped staircase also revisits XY.
 // The Treetops atrium has three superimposed floors over the same
 // opening. The D staircase joins the middle walk at the same XY
 // as the lower gallery. Never merge those landings by position alone.
 const {lift:tree}=ZooTreetops
 const floors=new Map([[data.treeAlberts,tree.low],[data.treeRoom,tree.stops[1].y],
   [data.treeStair,tree.stops[1].y],...[20,80,202,204].map(id=>[id,tree.high])])
 let links=0,shafts=0,stacked=0
 for(const [key,node] of joints){
   for(const [id,a] of node)for(const [other,b] of node){
     if(id>=other)continue
     const dy=Math.min(...a.flatMap(u=>b.map(v=>Math.abs(u.h-v.h))))
     if(id>=75&&id<=77&&other===id+10){
       if(dy<19)errors.push('Collapsed lift at '+key)
       shafts++;continue
     }
     if(id===data.monkeyLower&&other===data.monkeyUpper){
       if(Math.abs(dy-(ZooMonkey.lift.high-ZooMonkey.lift.low))>.03)errors.push('Monkey lift gap at '+key)
       shafts++;continue
     }
     if(floors.has(id)&&floors.has(other)&&floors.get(id)!==floors.get(other)){
       const expected=Math.abs(floors.get(id)-floors.get(other))
       if(Math.abs(dy-expected)>.03)errors.push('Treetops floors at '+key+' separated by '+fmt(dy))
       stacked++
       continue
     }
     if(dy>.28)errors.push('Vertical gap '+id+'/'+other+' at '+key+' of '+fmt(dy)+' m')
     for(const u of a)for(const v of b)if(Math.abs(u.h-v.h)<=.28)turns.push([u,v],[v,u])
     links++
   }
 }
 assert.equal(shafts,4)
 assert.equal(stacked,14)
 function cross(s,t){
   const det=s.a*t.b-s.b*t.a
   if(Math.abs(det)<1e-8)return
   const dx=t.x-s.x,dz=t.z-s.z
   const f=(dx*t.b-dz*t.a)/det,g=(dx*s.b-dz*s.a)/det
   if(f<0||f>1||g<0||g>1)return
   return {f,g}
 }
 // A crossing without a shared vertex must leave both decks usable.
 let crossings=0,minGap=Infinity
 for(let i=0;i<segments.length;i++){
   const s=segments[i]
   for(let j=i+1;j<segments.length;j++){
     const t=segments[j]
     if(s.id===t.id||s.maxX<t.minX||s.maxZ<t.minZ||t.maxX<s.minX||t.maxZ<s.minZ)continue
     const hit=cross(s,t)
     if(!hit)continue
     const {f,g}=hit
     if(Math.min(f,1-f)<1e-6&&Math.min(g,1-g)<1e-6)continue
     const x=s.x+f*s.a,z=s.z+f*s.b,a=surfaceY(s,f),b=surfaceY(t,g)
     const label=s.id+'/'+t.id+' at '+fmt(x)+','+fmt(z)
     minGap=Math.min(minGap,Math.abs(b-a))
     if(Math.abs(b-a)<2.05)errors.push('Overlapping lanes '+label+' separated by '+fmt(Math.abs(b-a))+' m')
     for(const h of [a,b]){
       const foot=trailSurface(x,z,h)
       if(!foot||Math.hypot(foot.x-x,foot.z-z)>.02||Math.abs(foot.h-h)>.12)errors.push('Lost crossing '+label+' at height '+fmt(h))
     }
     crossings++
   }
 }
 // Map pins on the overlapping public walk should land upstairs. A
 // walker already on a lower landing stays on the floor they arrived on.
 for(const id of [80,204,data.treeAlberts,data.treeRoom])for(const {s} of ways[id].parts)for(const f of [0,.25,.5,.75,1]){
   const q=visitorPath(s.x+s.a*f,s.z+s.b*f)
   assert.ok(Math.abs(q.Y-tree.high)<.02,'Pin fell below Treetops on '+[id,s.index,f])
   const floor=surfaceY(s,f),foot=trailSurface(s.x+s.a*f,s.z+s.b*f,floor)
   assert.ok(foot&&Math.abs(foot.h-floor)<.03,'Wrong Treetops floor underfoot')
 }
 // Inspect the actual ground grid down the middle and 80 cm either side.
 // Keep roof, bridge and bank samples out of the ground-level walking lane.
 const graded=[
   [17,-4],[17,0,2],[58],[15,0,1],[24,1],[41,0,2],[193,1],[130],[55],[54,0,2],[19,0,2],
   [101,0,2],[108],[140],[120],[121,4,8],[141,15],[143],[144],[145],[129],[31,-1],[31,5,8],[112],[82],[201],[200,0,1]
 ]
 for(const [id,first=0,end] of graded){
   let peak=0
   for(const {s} of ways[id].parts.slice(first,end))for(const offset of [-.8,0,.8]){
     const n=Math.ceil(s.l/.2)
     let last
     for(let i=0;i<=n;i++){
       const x=s.x+s.a*i/n+s.b*offset/s.l,z=s.z+s.b*i/n-s.a*offset/s.l,h=H(x,z)
       if(i)peak=Math.max(peak,Math.abs(h-last)*n/s.l)
       last=h
     }
   }
   if(peak>.1)errors.push('Ground slope on '+id+' reaches '+fmt(peak*100)+'%')
 }
 for(const [id,y,k=0] of [[58,55.54,-1],[15,56.97],[19,88],[82,Bashor.low,2],[82,Bashor.low,10],[31,67.35,6],[120,88.6],[55,83.81],[129,86.50],[200,61.17],[201,61.17]]){
   if(Math.abs(H(...ways[id].p.at(k))-y)>.03)errors.push('Missed landing '+id)
 }
 for(const [id,x,z] of [[58,...ways[58].p[0]],[15,...ways[15].p.at(-1)],[19,92.06,273.79],[13,80.26,289.56],[125,244.23,463.56],[125,260.91,464.89]]){
   const raw=EarthMotion.height(originalHeights,1001,901,x+480,z+300,.01)
   if(Math.abs(raw-H(x,z))>.01)errors.push('Changed bank or lower path '+id+' at '+x+','+z)
 }

 // The finished deck must clear the bank and support the entire 26 cm
 // slab above water. Exercise the bends as well as both dry landings.
 for(const [id,water] of [[20],[28],[80],[204],[40,0],[42],[44],[61],[62],[99],[105],[107],[135],[194,6]]){
   let soil=-Infinity,gap=Infinity
   for(const {s} of ways[id].parts)for(const side of [-.8,0,.8]){
     const n=Math.ceil(s.l/.1)
     for(let i=0;i<=n;i++){
       const t=i/n,x=s.x+t*s.a+side*s.b/s.l,z=s.z+t*s.b-side*s.a/s.l,y=surfaceY(s,t)
       soil=Math.max(soil,H(x,z)-y)
       if(water!=null&&inside(x,z,data.water[water][0]))gap=Math.min(gap,y-data.water[water][1])
     }
   }
   if(soil>.05)errors.push('Terrain rises '+fmt(soil)+' m over deck '+id)
   if(water!=null&&(!Number.isFinite(gap)||gap<.30))errors.push('Check water under deck '+id)
 }
 // A deck can meet the bank on its centreline yet leave a step down
 // at the outside corner. Require support just beyond the board ends.
 for(const [id,end] of [[99,1],[105,0],[107,1],[135,1]]){
   const {s}=ways[id].parts.at(end?-1:0),f=end+(end?1:-1)*.08/s.l
   for(const side of [-1.1,0,1.1]){
     const x=s.x+f*s.a+side*s.b/s.l,z=s.z+f*s.b-side*s.a/s.l
     assert.ok(Math.abs(H(x,z)-surfaceY(s,end))<.1,'Unsupported bridge end on '+id)
   }
 }
 // The gorilla viewing deck stays level across a bank whose low
 // points lie several metres below it. Check the finished surface.
 for(const [id,k,y] of [[204,0,79.86],[80,0,79.86],[20,5,73.08],[20,-1,72.86],[42,0,72.86],[42,-1,72.86],[44,0,72.86]]){
   const {s}=ways[id].parts.at(k)
   assert.ok(s.deck&&Math.abs(surfaceY(s,k<0?1:0)-y)<.03,'Viewing deck height on '+id)
 }
 // A square end on each way leaves a triangular hole at the outside
 // of each bend. Check the real meshes on both sides of the join.
 const down=new T.Raycaster(new V(),new V(0,-1,0),0,1)
 const decks=scene.children.filter(o=>o.isMesh)
 for(const [a,b] of [[20,42],[42,44],[116,126],[126,127]]){
   const u=ways[a].parts.at(-1).s,v=ways[b].parts[0].s
   const tangent=new V(u.a/u.l+v.a/v.l,0,u.b/u.l+v.b/v.l).normalize()
   for(const w of [-.9,.9])for(const t of [-.04,-.012,.012,.04]){
     down.ray.origin.set(v.x+w*tangent.z+t*tangent.x,v.y0+.5,v.z-w*tangent.x+t*tangent.z)
     const hit=down.intersectObjects(decks,false)[0]
     assert.ok(hit&&Math.abs(hit.point.y-v.y0)<.02,'Deck seam at '+[a,b,w,t])
   }
 }
 // At Cool Critters visitors walk below the waterline between two
 // tanks. Neither a surface ripple nor an animal belongs in the aisle.
 const [pond,water]=data.water[3],pools=data.marshPools
 assert.equal(pools.length,2)
 for(const {s} of ways[132].parts){
   const n=Math.ceil(s.l/.1)
   for(const t of [.25,.5,.75])for(const sign of [-1,1]){
     const x=s.x+s.a*t,z=s.z+s.b*t
     const foot=trailSurface(x+1.15*sign*s.b/s.l,z-1.15*sign*s.a/s.l,Spineless.poolLevel)
     const side=foot&&sign*((foot.x-x)*s.b-(foot.z-z)*s.a)/s.l
     assert.ok(side>.8&&side<.95,'Missing gallery railing at '+[x,z,sign,side])
   }
   for(let i=0;i<=n;i++)for(const offset of [-1,0,1]){
     const t=i/n,x=s.x+s.a*t+s.b*offset/s.l,z=s.z+s.b*t-s.a*offset/s.l,y=surfaceY(s,t)
     assert.equal(y,Spineless.poolLevel)
     assert.ok(water-y>.6&&water-y<1,'Marsh waterline')
     assert.ok(!pools.some(p=>inside(x,z,p)),'Marsh water crosses gallery')
     assert.ok(H(x,z)<=y+.02,'Bank through gallery at '+[x,z,H(x,z),y])
   }
 }
 const marsh=[...ACTORS].filter(({g})=>inside(g.position.x,g.position.z,pond)&&
   (g.userData.species==='mallard'||g.userData.legs?.length===4))
 assert.equal(marsh.filter(({g})=>g.userData.species==='mallard').length,3)
 // Three ducks, five turtles and the crocodilian.
 assert.equal(marsh.length,9)
 const swimmers=marsh.map(a=>{
   const p=a.g.position,{species,head,tail}=a.g.userData
   return {a,p,species,head,tail,pool:pools.find(poly=>inside(p.x,p.z,poly)),start:p.clone(),margin:species==='mallard' ? .68 : tail ? .5 : .18,moved:false}
 })
 // Move them together, because turtles wait for one another.
 for(let tick=0;tick<2600;tick++){
   for(const {a} of swimmers)a.brain(a,tick*.1,.1)
   for(const q of swimmers){
     const {a,p,species,head,tail,pool,start,margin}=q
     assert.ok(pool&&insideBy(p.x,p.z,pool,margin),'Swam outside marsh at '+[p.x,p.z])
     if(species==='mallard'){
       const bill=a.g.userData.body.localToWorld(new V(0,.156,.29))
       assert.ok(bill.y-H(bill.x,bill.z)>.02,'Bill through pond bed')
     }
     if(tail){
       // The croc stretches more than a metre past its centre when it
       // turns near the bank. Check the articulated nose and tail tip.
       const nose=head.localToWorld(new V(0,.018,.495)),tip=tail.localToWorld(new V(0,-.108,-.984))
       for(const q of [nose,tip])assert.ok(inside(q.x,q.z,pool),'Croc crosses glass or bank at '+[q.x,q.z])
       assert.ok(p.y-H(p.x,p.z)>.13&&tip.y>H(tip.x,tip.z),'Croc through pond bed')
     }
     if(p.distanceTo(start)>.45)q.moved=true
   }
 }
 for(const q of swimmers)assert.ok(q.moved,'Animal stalled at '+q.start.toArray())

 function point(s,f){
   return {x:s.x+f*s.a,z:s.z+f*s.b,h:surfaceY(s,f),s}
 }
 function at(way,d){
   const {s,start}=way.parts.find(q=>q.start+q.s.l>=d)||way.parts.at(-1)
   const f=Math.min(1,Math.max(0,(d-start)/s.l))
   return point(s,f)
 }
 // These unshared terminals end at the facade itself, inside the .32 m
 // player radius. Start a short distance back only where contact requires it.
 const facades=new Set([49,79,122,124,131,150,156,159,161,195,196,198,203,204])
 function trim(way,d){
   const {x,z,h}=at(way,d)
   const foot=trailSurface(x,z,h)
   const key=way.p[d===0?0:way.p.length-1].join(',')
   if(!facades.has(way.id)||joints.get(key).size!==1||foot&&Math.hypot(foot.x-x,foot.z-z)<.01)return 0
   return Math.min(way.length*.35,.7)
 }
 // A visual post can cover the camera even if its collider was omitted.
 // Check upright cylinders in the unbaked habitat geometry against the
 // eye position and the .04 m near plane on each approaching trail.
 let posts=0
 for(const [mesh,geometry] of parts){
   if(geometry!==rod||mesh.scale.y<.9)continue
   mesh.updateWorldMatrix(true,false)
   const e=mesh.matrixWorld.elements
   if(Math.abs(e[5])<.9||Math.hypot(e[4],e[6])>.1)continue
   posts++
   const x=e[12],z=e[14],radius=Math.hypot(e[0],e[1],e[2])
   for(const s of trailCells.get(Math.floor(x/cellSize)+','+Math.floor(z/cellSize))||[]){
     const f=Math.max(0,Math.min(1,((x-s.x)*s.a+(z-s.z)*s.b)/(s.l*s.l)))
     if(Math.hypot(x-s.x-s.a*f,z-s.z-s.b*f)>radius+.04||closed(s,f))continue
     if(Math.abs(e[13]-surfaceY(s,f)-1.65)>Math.abs(e[5])/2)continue
     const way=ways[s.id],along=way.parts.find(q=>q.s===s).start+f*s.l
     if(along<trim(way,0)||along>way.length-trim(way,way.length))continue
     errors.push('Post covers camera on '+s.id+' at '+fmt(x)+','+fmt(z))
     break
   }
 }
 assert.ok(posts>0,'No habitat posts to check')
 // Rady Falls. Cast upward from the real walking level. Ignore the
 // CPU-only spheres standing in for foliage, but keep the overhang,
 // hanging rock points, handrails and any other solid geometry.
 const falls=[],material=new T.MeshBasicMaterial({side:T.DoubleSide})
 for(const [node,geo] of parts){
   const origin=node.parent?.position
   if(origin?.x!==-105.4||origin.z!==8.6||geo===ball)continue
   node.updateWorldMatrix(true,false)
   const m=new T.Mesh(geo,material)
   m.matrixWorld.copy(node.matrixWorld)
   falls.push(m)
 }
 const ray=new T.Raycaster(new V(),new V(0,1,0),.02,8)
 let lowest=Infinity
 for(const {s,start} of ways[110].parts){
   const n=Math.ceil(s.l/.1)
   for(let i=0;i<=n;i++)for(const w of [-.8,0,.8]){
     const x=s.x+s.a*i/n+s.b*w/s.l,z=s.z+s.b*i/n-s.a*w/s.l
     ray.ray.origin.set(x,H(x,z),z)
     const hit=ray.intersectObjects(falls,false)[0]
     if(hit)lowest=Math.min(lowest,hit.distance)
     else if(start+s.l*i/n>(w?3.5:2.2))errors.push('Missing Rady Falls cover at '+fmt(x)+','+fmt(z))
   }
 }
 assert.ok(Number.isFinite(lowest)&&lowest>2.25,'Rady Falls clearance '+fmt(lowest))
 material.dispose()
 const dt=1/12,speed=EarthMotion.footSpeed(false)
 const liftRuns=new Map(),passes=[]
 let distance=0,gateTests=0,liftTests=0
 function stride(dx,dz,d){
   EarthMotion.onFoot(walker,dx/d,dz/d,speed,dt)
   const limit=Math.hypot(walker.vx,walker.vy)*dt
   distance+=EarthMotion.step(walker,dt,walkingSurface,limit,.5)
 }
 function place(start){
   Object.assign(walker,{x:start.x,y:start.z,gh:start.h,surface:start.s,vx:0,vy:0})
   const foot=trailSurface(start.x,start.z,start.h)
   return foot&&Math.hypot(foot.x-start.x,foot.z-start.z)<.02&&Math.abs(foot.h-start.h)<.3
 }
 function approach(p,tolerance=.16){
   for(let tries=0;tries<24;tries++){
     const dx=p.x-walker.x,dz=p.z-walker.y,d=Math.hypot(dx,dz)
     if(d<tolerance)return Math.abs(walker.gh-p.h)>.48?'wrong floor':null
     stride(dx,dz,d)
   }
   return 'stuck'
 }
 function walk(way,from,to,end){
   const gated=end==='gate'
   const {id}=way,dir=Math.sign(to-from)
   const fail=why=>errors.push(id+(dir>0?' forward ':' reverse ')+why+' at '+fmt(walker.x)+','+fmt(walker.y))
   if(!place(at(way,from)))return fail('blocked start')
   function follow(a,b){
     const n=Math.ceil(Math.abs(b-a)/.4)
     for(let i=1;i<=n;i++){
       const p=at(way,a+(b-a)*i/n)
       // Accept a small sidestep around the perimeter post and Basecamp
       // trellis. Still require a precise arrival at each endpoint.
       const sidestep=(id===90||id===131)&&i<n
       const issue=approach(p,sidestep ? .48 : .16)
       if(issue)return issue
     }
     passes.push([id,a,b])
   }
   const issue=follow(from,gated?to-dir*.5:to)
   if(issue)return fail(issue)
   if(end==='lift'){
     const [u,v]=Bashor.local(walker.x,walker.y)
     const bay=[3,0,-2.43][id%10-5]
     if(dir*u<2.17||dir*u>2.35||Math.abs(v-bay)>1.15)return fail('missed lift door')
     liftTests++
     const back=follow(to,from)
     if(back)return fail('return '+back)
     return
   }
   if(!gated)return
   // Hold forward into the closed gate, then walk back out without resetting.
   const gate=at(way,to),{s}=gate
   const target={x:gate.x+dir*s.a/s.l,z:gate.z+dir*s.b/s.l}
   for(let n=0;n<16;n++){
     const dx=target.x-walker.x,dz=target.z-walker.y,d=Math.hypot(dx,dz)
     if(d<.05)return fail('walked through closure')
     stride(dx,dz,d)
     if((walker.x-gate.x)*(target.x-gate.x)+(walker.y-gate.z)*(target.z-gate.z)>0)return fail('crossed closure')
   }
   if(Math.hypot(walker.x-gate.x,walker.y-gate.z)>.6)return fail('premature closure')
   gateTests++
   const back=follow(to-dir*.5,from)
   if(back)return fail('return '+back)
 }
 for(const way of ways){
   const {id,parts,length}=way
   if(id===6){
     assert.equal(length,0,'The former conveyor still admits walkers')
     continue
   }
   assert.ok(length>0,'No walking segments on '+id)
   if(id===4){
     // OSM 79293453. The section behind the gate is not a public shortcut.
     walk(way,0,parts[0].s.l,'gate')
   }else if(OWENS_CLOSED&&[9,43,173].includes(id)){
     // Stop on the near side of the screen. The north stairwell and
     // the path behind the aviary must not turn into isolated public ways.
     const clip=visitorLimit(id)
     if(id===43){
       assert.equal(clip.i,0,'Owens stairs are closed')
       continue
     }
     const {s,start}=parts[clip.i-1]
     const d=start+Math.hypot(clip.x-s.x,clip.z-s.z)
     const p=at(way,d-1)
     assert.ok(Math.hypot(p.x-clip.out[0],p.z-clip.out[1])<.02,'Wrong side of Owens screen')
     if(id===9)assert.ok(Math.abs(d-2.9)<.04,'Owens northern approach length')
     else assert.ok(d>parts[8].start,'Blocked approach to drinking fountain')
     walk(way,0,d,'gate')
   }else if([75,76,77,85,86,87].includes(id)){
     // Each map line crosses the solid lift core. Approach its two
     // doors independently and walk away without entering the car.
     assert.equal(parts.length,2)
     const u=way.p.map(p=>Bashor.local(...p)[0])
     for(const [i,{s,start}] of parts.entries()){
       const origin=i?length:0
       const f=((i?-2.18:2.18)-u[i])/(u[i+1]-u[i])
       assert.ok(f>0&&f<1,'Missing entry on '+id)
       const stop=start+f*s.l
       liftRuns.set(s,Math.abs(stop-origin))
       walk(way,origin,stop,'lift')
     }
   }else{
     const a=trim(way,0),b=length-trim(way,length)
     walk(way,a,b)
     walk(way,b,a)
   }
 }
 const fullDistance=distance
 // Walk both sides of the corrected lanes. Stay inside the closed
 // facade at 204, the fence under 119, and the retaining walls around
 // Basecamp. Allow for the narrower Skyfari railings too.
 // Two inward wall bends (129 and 144) leave about 20 cm of
 // room on one side of a centered player and more on the opposite side.
 let shoulders=0
 for(const [id,first=0,end] of [...graded,[204],[20],[42],[44],[61],[62]]){
   const way=ways[id],narrow=[129,141,143,144,145].includes(id)
   const edge=id===204||id===62 ? .35 : id===121||id===61 ? .5 : narrow ? .4 : .8
   for(const {s} of way.parts.slice(first,end)){
     const limit=s===way.parts.at(-1).s ? 1-trim(way,way.length)/s.l : 1
     const n=Math.ceil(s.l/.3)
     for(const offset of [-edge,id===129||id===144 ? .18 : edge]){
       function lane(i){
         const f=limit*(offset<0?1-i/n:i/n)
         const x=s.x+s.a*f+offset*s.b/s.l,z=s.z+s.b*f-offset*s.a/s.l
         return {x,z,h:s.deck||s.level?surfaceY(s,f):H(x,z),s}
       }
       let issue=place(lane(0))?null:'blocked start'
       for(let i=1;i<=n&&!issue;i++)issue=approach(lane(i))
       if(issue)errors.push('Side '+id+'/'+s.index+' offset '+offset+' '+issue+' at '+fmt(walker.x)+','+fmt(walker.y))
       else shoulders++
     }
   }
 }
 // The inner shoulders of the through walks used to intersect the
 // first visible risers. Follow both directions past the stair toes,
 // checking the actual treads above the player as well as floor height.
 for(const [id,index] of [[34,3],[141,13]])for(const sign of [-1,1]){
   const {s}=ways[id].parts[index]
   const lane=f=>{
     const x=s.x+s.a*f+.65*s.b/s.l,z=s.z+s.b*f-.65*s.a/s.l
     return {x,z,s,h:H(x,z)}
   }
   assert.ok(place(lane(sign<0?1:0)),'Blocked lower approach on '+id)
   const n=Math.ceil(s.l/.2)
   for(let j=1;j<=n;j++){
     assert.equal(approach(lane(sign<0?1-j/n:j/n)),null,'Stair blocks path '+id)
     const {x,y:z,gh:h}=walker
     assert.ok(Math.abs(H(x,z)-h)<.09,'Through walk climbs a step on '+id)
     down.ray.origin.set(x,h+.5,z)
     const hit=down.intersectObjects(decks,false)[0]
     assert.ok(!hit||hit.point.y-h<.11,'Treads cut through path '+id)
   }
   shoulders++
 }
 // The exit marker has a physical pole and the scanner housings must
 // divert the player, while each of the three adjacent channels stays open.
 const gate=ways[149].parts[1].s
 function portal(u,v){
   const x=gate.x+(v*gate.a+u*gate.b)/gate.l,z=gate.z+(v*gate.b-u*gate.a)/gate.l
   return {x,z,h:H(x,z),s:gate}
 }
 assert.ok(!place({x:152.18,z:314.82,h:H(152.18,314.82)}),'Walked through EXIT marker')
 for(const u of [-3.09,-1.03,1.03,3.09])assert.ok(!place(portal(u,.25)),'Walked through exit scanner '+u)
 for(const u of [-2.06,0,2.06])for(const dir of [-1,1]){
   assert.ok(place(portal(u,-dir*1.8)),'Approach to exit channel '+u)
   for(let i=-5;i<=6;i++)assert.equal(approach(portal(u,dir*i*.3)),null,'Exit channel '+u)
   shoulders++
 }
 const sideDistance=distance-fullDistance
 // The two visible rails on the final metre into Albert’s must stop
 // a sideways step off the bridge without blocking the doorway.
 const door=ZooVenues.byBlock.get(25)
 for(const sign of [-1,1]){
   const [x,z]=door.point(0,.63)
   assert.ok(place({x,z,h:door.y}),'Blocked restaurant sill')
   for(let i=0;i<20;i++)stride(door.c*sign,-door.s*sign,1)
   const u=(walker.x-door.x)*door.c-(walker.y-door.z)*door.s
   assert.ok(u*sign>.7&&u*sign<.83,'Missing restaurant sill contact')
 }
 // Check that a visitor can make the turn between each pair of legs
 // that meet on one floor, not just walk up to their shared endpoint.
 function leg({s,f},k){
   const run=Math.min(1.5,.58*s.l,liftRuns.get(s)??Infinity)
   return point(s,f+(f?-1:1)*k*run/(4*s.l))
 }
 for(const [src,dest] of turns){
   let issue=place(leg(src,4))?null:'blocked start'
   for(let k=3;k>=0&&!issue;k--)issue=approach(leg(src,k))
   for(let k=1;k<=4&&!issue;k++)issue=approach(leg(dest,k))
   if(issue)errors.push('Turn '+src.s.id+' to '+dest.s.id+' '+issue+' at '+fmt(walker.x)+','+fmt(walker.y))
 }
 console.log(ways.filter(w=>w.length).length+' active ways, '+links+' at-grade joins, '+shafts+' stacked elevator pairs, '+stacked+' separate Treetops floor pairs, '+crossings+' crossings, '+fmt(minGap)+' m minimum vertical separation')
 console.log(passes.length+' completed passes, '+Math.round(fullDistance)+' m under controller, '+gateTests+' closed approaches, '+liftTests+' lift doors, '+turns.length+' turns tested, '+posts+' upright posts inspected')
 console.log(shoulders+' offset walks on graded paths and decks, '+Math.round(sideDistance)+' m extra')
 assert.equal(errors.length,0,errors.join('\n'))
 assert.equal(liftTests,12)
 entranceNetwork({ways,passes,turns,at,place,stride},basecampRoute)
}

// Derive a directed graph from the successful controller runs. A node is
// an offset on a tested section, never just an XY pair. Splitting a way
// at a locked gate or lift core must not reconnect its two halves.
function entranceNetwork({ways,passes,turns,at,place,stride},basecampRoute){
 // Hold forward beyond the newly clipped sidewalk. The park exit
 // and parking approach remain intact but the player cannot leave terrain.
 const edge=at(ways[90],0),{s}=edge
 assert.ok(ZooPaths.exterior(90)&&place(edge))
 for(let i=0;i<100;i++)stride(-s.a,-s.b,s.l)
 assert.ok(walker.y> -299&&Math.hypot(walker.x-edge.x,walker.y-edge.z)<=s.width/2&&
   Math.abs(H(walker.x,walker.y)-walker.gh)<.04,'Walked off the grid')
 assert.deepEqual(ways[90].p.at(-1),ways[92].p[0])
 const oneWay=new Set([9,33,43,48,61,62,75,76,77,85,86,87,149,165])
 const sections=[],edges=[]
 const connect=(a,b,mode='walk')=>edges.push({a,b,mode})
 for(let [id,a,b] of passes){
   if(ZooPaths.exterior(id))continue
   // 161 continues through an unclassified gate into a building. The
   // physical probe covers that stub. Do not rely on it as public access.
   if(id===161){
     const gate=ways[id].parts[0].s.l,{i,x,z}=visitorLimit(id)
     assert.ok(i===1&&Math.hypot(x+29.7,z-64.54)<.02,'Unverified gate on 161')
     a=Math.min(a,gate);b=Math.min(b,gate)
   }
   const lo=Math.min(a,b),hi=Math.max(a,b)
   let q=sections.find(s=>s.id===id&&s.lo===lo&&s.hi===hi)
   if(!q)sections.push(q={id,lo,hi,nodes:[]})
   q[b>a?'forward':'reverse']=true
 }
 function mark(id,d){
   const q=sections.find(s=>s.id===id&&d>=s.lo-1e-6&&d<=s.hi+1e-6)
   assert.ok(q,'Untested connection on '+id+' at '+d)
   let node=q.nodes.find(n=>Math.abs(n.d-d)<1e-6)
   if(!node)q.nodes.push(node={...at(ways[id],d),id,d})
   return node
 }
 const start=id=>mark(id,0),end=id=>mark(id,ways[id].length)
 const along=(s,t)=>mark(s.id,ways[s.id].parts.find(p=>p.s===s).start+t*s.l)
 for(const {id,lo,hi,forward,reverse} of sections){
   assert.ok(forward&&reverse&&hi>lo,'Incomplete controller run on '+id)
   mark(id,lo);mark(id,hi)
 }
 for(const [u,v] of turns){
   if(!ZooPaths.exterior(u.s.id)&&!ZooPaths.exterior(v.s.id))connect(along(u.s,u.f),along(v.s,v.f))
 }
 // Apply the same stop overrides as the game. No quick-travel transition
 // is added to the graph. Every target still has to be reached from 0.
 habitatArrivals(data.stops)
 checkMapTargets()
 const stops=data.stops.map(([name,[x,z]])=>{
   const n=Bashor.arrival(visitorPath(x,z,name.includes('Bridge')||name==='Eagle Trail'?name:null))
   const {s,X,Z}=n,t=((X-s.x)*s.a+(Z-s.z)*s.b)/(s.l*s.l)
   const q=along(s,t)
   assert.ok(Math.hypot(q.x-X,q.z-Z,q.h-n.Y)<.02&&place(q),'Blocked stop '+name)
   return q
 })
 // Walk each additional connection on the real floor in both directions.
 // Admit it only after reaching the other end, including its height.
 function join(a,b,via){
   for(const [u,v,line] of [[a,b,via],[b,a,via.slice().reverse()]]){
     assert.ok(place(u),'Blocked portal '+[u.x,u.z])
     for(const [x,z] of [...line,[v.x,v.z]]){
       const limit=40+Math.ceil(Math.hypot(x-walker.x,z-walker.y)*15)
       for(let i=0;;i++){
         const dx=x-walker.x,dz=z-walker.y,d=Math.hypot(dx,dz)
         if(d<.13)break
         assert.ok(i<limit,'Stuck near '+[walker.x,walker.y]+' on approach to '+[x,z])
         const h=walker.gh
         stride(dx,dz,d)
         assert.ok(Math.abs(walker.gh-h)<.14,'Abrupt floor change at '+[walker.x,walker.y])
       }
     }
     assert.ok(Math.abs(walker.gh-v.h)<.08,'Wrong floor at '+[v.x,v.z])
     connect(u,v,'passage')
   }
 }
 // Follow the exit apron to the narrow opening between the two
 // plantings. This route stays outside the scanners in both directions.
 const door=end(149)
 assert.ok(Math.hypot(door.x-forecourt[0][0],door.z-forecourt[0][1])<.01)
 assert.ok(Math.hypot(stops[0].x-forecourt.at(-1)[0],stops[0].z-forecourt.at(-1)[1])<.01)
 join(door,stops[0],forecourt.slice(1,-1))
 const upper=start(123),{spineless,critters,apron}=basecampRoute()
 join(stops[24],upper,spineless.slice(1))
 join(end(123),start(141),critters)
 const [x,z]=ZooBasecamp.landing(0,1.15),top={x,z,h:ZooBasecamp.lift.high}
 join(upper,top,apron)
 join(top,start(data.marvelsStairs),[])
 // Exercise the actual lift and only connect a boarding arm to the
 // corresponding exit on the opposite floor. A shared XY is not a ride.
 const noop=()=>{}
 Object.assign(globalThis,{keys:{},goal:null,yaw:0,pitch:0,reset:noop,updateUI:noop,
   ZooTours:{riding:false,lift:noop},ZooDay:{watching:false,travel:noop},VisitGuide:{interrupt:noop}})
 function lift(a,b,number){
   cam.position.set(a.x,a.h+1.65,a.z);roadHeight=a.h
   const offer=ZooLifts.action()
   if(number)assert.ok(offer?.site.stops.some(s=>s.number===number&&s.y===b.h),'Missing floor '+number)
   else assert.equal(offer?.to,b.h,'Missing lift at '+[a.x,a.z,a.h])
   assert.ok(ZooLifts.use(number)&&ZooLifts.active,'Lift unavailable at '+[a.x,a.z,a.h])
   for(let i=0;i<500&&ZooLifts.active;i++)ZooLifts.sample(.1)
   assert.ok(!ZooLifts.active&&Math.abs(roadHeight-b.h)<.02,'Lift at wrong floor')
   const {x,z}=cam.position
   const p=trailSurface(x,z,b.h)
   assert.ok(p&&Math.hypot(p.x-x,p.z-z,p.h-b.h)<.04,'Blocked lift exit')
   assert.ok(Math.hypot(x-b.x,z-b.z)<1.25,'Wrong lift door')
   for(let i=1;i<12;i++){
     const u=x+(b.x-x)*i/12,v=z+(b.z-z)*i/12,t=trailSurface(u,v,b.h)
     assert.ok(t&&Math.hypot(t.x-u,t.z-v,t.h-b.h)<.05,'Lift exit separated from walking route')
   }
   connect(a,b,'lift')
 }
 for(const id of [75,76,77,85,86,87]){
   const other=id>80?id-10:id+10
   const inDoor=sections.find(q=>q.id===id&&q.lo===0)
   const outDoor=sections.find(q=>q.id===other&&q.hi===ways[other].length)
   lift(mark(id,inDoor.hi),mark(other,outDoor.lo))
 }
 for(const [a,b] of [[end(data.monkeyLower),end(data.monkeyUpper)],[start(data.marvelsWalk),top]]){
   lift(a,b);lift(b,a)
 }
 // Walk between the top platform and its nearest point on 80. The
 // three lower paths begin at their respective elevator waiting spots.
 const landings=ZooTreetops.lift.stops.map(({number,side,y},i)=>{
   const [x,z]=ZooTreetops.landing(0,1.15,side)
   const id=[data.treeAlberts,data.treeRoom,data.treeDeck,80][i]
   const {s}=ways[id].parts[id===80?1:0]
   const f=((x-s.x)*s.a+(z-s.z)*s.b)/(s.l*s.l)
   assert.ok(f>=0&&f<1,'Off platform at floor '+number)
   const q=along(s,f)
   assert.ok(Math.abs(q.h-y)<.02,'Incorrect Treetops floor')
   if(id!==80){
     assert.ok(Math.hypot(x-q.x,z-q.z)<.02&&place(q),'Blocked landing at '+number)
     return {number,q}
   }
   assert.ok(Math.hypot(x-q.x,z-q.z)<1)
   const wait={x,z,h:y}
   join(q,wait,[])
   return {number,q:wait}
 })
 for(const a of landings)for(const b of landings)if(a!==b)lift(a.q,b.q,b.number)
 // A queue does not double as the station exit. Take a complete ride in
 // each direction using the real boarding check and the final disembarkation.
 window.parent=globalThis
 skyfari();globalThis.SKYFARI=window.SKYFARI
 for(const [id,station] of [[35,16],[62,17],[61,null]]){
   for(const {s} of ways[id].parts)for(const f of [.25,.75]){
     const x=s.x+s.a*f,z=s.z+s.b*f,h=surfaceY(s,f)
     const canBoard=s.index>=3&&!(id===62&&s.index===3&&f<.5)
     assert.equal(ZooSkyfari.board(data,x,z,h),canBoard?station:null,'Tram boarding at '+[id,s.index,f])
     assert.equal(ZooSkyfari.board(data,x,z,h+3),null,'Boarding from wrong height')
     // The parallel first leg of the West queue lies only 2.2 m from
     // the last one. The boarding prompt must stay on its own side.
     if(id===62&&s.index===1){
       const p=trailSurface(x-.8*s.b/s.l,z+.8*s.a/s.l,h)
       assert.equal(ZooSkyfari.board(data,p.x,p.z,p.h),null,'Boarding across the West queue rail')
     }
   }
   if(station){
     const q=stops[station]
     assert.equal(ZooSkyfari.board(data,q.x,q.z,q.h),station,'Boarding from stop '+station)
   }
 }
 gameHost={rideTime:1700000000000}
 for(const [from,to,a,b] of [[16,17,end(35),start(61)],[17,16,end(62),end(35)]]){
   cam.position.set(a.x,a.h+1.65,a.z);roadHeight=a.h
   const st=nearSkyfari()
   assert.ok(st&&st.from===from&&st.to===to,'Cannot board at '+from)
   const ticket=ZooRides.board(st.dir>0?'e':'w')
   gameHost.rideTime=1000*(ticket.departure+ticket.route.duration/2);ZooRides.tick()
   assert.ok(ZooRides.local&&ticket.d>0&&!ticket.finished)
   gameHost.rideTime=1000*(ticket.departure+ticket.route.duration+1);ZooRides.tick()
   assert.ok(ticket.finished);ZooRides.leave()
   const [x,z]=ZooSkyfari.exit(data,to)
   assert.ok(Math.hypot(b.x-x,b.z-z)<.02&&place(b),'Wrong tram exit '+to)
   connect(a,b,'tram')
 }
 // Add travel along a section in map order. Exits and approaches stop at
 // the measured door or gate. Reverse-only probes stay out of routing.
 const spans=[]
 for(const q of sections){
   q.nodes.sort((a,b)=>a.d-b.d)
   for(let i=1;i<q.nodes.length;i++){
     const a=q.nodes[i-1],b=q.nodes[i]
     spans.push({a,b,q})
     connect(a,b,q.id===48?'entry':q.id===149?'exit':'walk')
     // The screen turns 9 into a short waiting area. Allow the tested
     // walk back to the junction, without opening any closed stair.
     const reverse=q.id===9&&visitorLimit(9)?'turnBack':oneWay.has(q.id)?'reverse':'walk'
     connect(b,a,reverse)
   }
 }
 function search(origins,{reverse=false,rides=true,physical=false,skip}={}){
   const next=new Map()
   for(const e of edges){
     if(e.mode===skip||!physical&&e.mode==='reverse')continue
     if(!rides&&(e.mode==='lift'||e.mode==='tram'))continue
     const [a,b]=reverse?[e.b,e.a]:[e.a,e.b]
     if(!next.has(a))next.set(a,[])
     next.get(a).push(b)
   }
   const seen=new Set(origins)
   for(const p of seen)for(const q of next.get(p)||[])seen.add(q)
   return seen
 }
 function missing(seen,reverse=false){
   const rows=new Set()
   for(const {q,a,b} of spans)if(!seen.has(reverse?b:a))rows.add(q)
   return [...rows].map(q=>{
     if(q.id===173)return q.lo===0?'173 south':'173 north'
     if(oneWay.has(q.id)&&q.id>=75&&q.id<=87)return q.id+(q.lo===0?' in':' out')
     return String(q.id)
   })
 }
 const count=seen=>stops.filter(n=>seen.has(n)).length
 // Require the two separate scanner paths for entry and exit, even
 // though the exterior apron now connects the outside of both gates.
 const root=[stops[0]],publicWays=new Set(sections.map(q=>q.id))
 const walked=search(root,{rides:false}),all=search(root)
 const returning=search(root,{reverse:true}),strict=search(root,{reverse:true,skip:'turnBack'})
 assert.ok(!search(root,{skip:'entry'}).has(stops[4]),'Bypassed the entry scanners')
 assert.ok(!search(root,{reverse:true,skip:'exit'}).has(stops[4]),'Bypassed the exit turnstile')
 const physical=search(root,{reverse:true,physical:true,rides:false})
 console.log(publicWays.size+' visitor ways, '+sections.length+' tested sections, '+count(walked)+'/'+stops.length+' stops on foot, '+count(all)+' including rides')
 assert.equal(stops.length,26)
 assert.equal(publicWays.size,206)
 assert.equal(sections.length,212)
 assert.deepEqual(missing(walked),['61','75 out','76 out','77 out','85 out','86 out','87 out',String(data.treeAlberts)])
 assert.deepEqual(missing(all),[])
 assert.equal(count(walked),stops.length)
 assert.equal(count(all),stops.length)
 // 9 has only a short approach left before the closure. Its source
 // one-way tag has no exit. The game permits returning to the junction.
 assert.ok(!publicWays.has(43))
 assert.deepEqual(missing(returning,true),[])
 assert.deepEqual(missing(strict,true),['9'])
 assert.deepEqual(missing(physical,true),[String(data.treeAlberts)])
 assert.deepEqual(missing(search(root,{reverse:true,physical:true}),true),[])
 console.log('Ride-only sections '+missing(walked).join(', ')+'. All return to stop 0. Turn back at the screen on '+missing(strict,true).join(', '))
}

// Use the actual canvas positions and tap dispatcher. Only navigation
// and drawing are stubbed. These are rounded 21 px Arial Bold widths.
program.push(`function checkMapTargets(){
 ${part('function line(ctx,p)','function paint(el,zoom)')}
 ${part('const mapPins=[]','let focusSign=')}
 ${part('function clickZooMapAt','atlas.onclick=')}
 const widths={Entrance:91,'Panda Ridge':129,Giraffes:80,Elephants:102,'Polar bears':116,Tigers:64,Koalas:70}
 const c=new Proxy({measureText:s=>({width:widths[s]})},{get:(o,k)=>o[k]||(()=>{})})
 paintSigns(c,false)
 const dots=mapPins.filter(p=>p.r)
 assert.equal(dots.filter(p=>p.post).length,18)
 assert.equal(dots.filter(p=>!p.post).length,data.stops.length)
 assert.equal(mapPins.length-dots.length,7)
 for(const [i,a] of dots.entries())for(const b of dots.slice(0,i)){
   assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>a.r+b.r,'Overlapping zoo map dots')
 }
 let selected
 function jump(id){selected=id}
 function showSign(post){selected=post}
 // The phone and standalone button must name the actual destination.
 // Free travel cycles through the stops without a walking estimate.
 let id=0,name
 const next={firstChild:{nodeType:3}},gameHost={nextStop(label){name=label}}
 ${part('const STOP_ORDER=','// Keep path collisions')}
 const seen=new Set()
 for(let i=0;i<data.stops.length;i++){
   assert.ok(!seen.has(id),'Repeated quick-travel stop')
   seen.add(id)
   showNext()
   next.onclick()
   assert.equal(name,data.stops[selected][0])
   assert.equal(next.firstChild.textContent,'Jump to '+name+' ')
   id=selected
 }
 assert.equal(id,0,'Quick-travel cycle misses the entrance')
 for(const [width,height] of [[280,252],[326,293],[800,410]]){
   const el={getBoundingClientRect:()=>({left:11,top:39,width,height})}
   function tap(pin,x,z,dx=0,dz=0){
     selected=null
     const result=clickZooMapAt(el,11+(480+x)*width/1000+dx,39+(300+z)*height/900+dz)
     assert.equal(result,pin.post?'sign':'jump')
     assert.equal(selected,pin.post||pin.i,'Wrong zoo pin on '+width+' px map at '+[x,z])
   }
   for(const p of mapPins)for(const [dx,dz] of [[0,0],[0,-3],[0,3],[-3,0],[3,0]])tap(p,p.x,p.z,dx,dz)
   if(width<400){
     // Overlapping touch targets between Skyfari East and red 1.
     const stop=dots.find(p=>p.i===16),post=dots.find(p=>p.post?.id===1)
     for(const t of [.45,.55])tap(t<.5?stop:post,stop.x+t*(post.x-stop.x),stop.z+t*(post.z-stop.z))
   }
 }
}`)
program.push(read('wild-walk/rides.js').toString(),part('function nearSkyfari()', 'function arriveSkyfari('))
program.push('('+audit.toString()+')('+entranceNetwork.toString()+','+require('./zoo-basecamp-route.cjs')+')')
vm.runInNewContext(program.join('\n;\n'),context,{timeout:180000})
