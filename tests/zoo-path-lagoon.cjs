// Check the footbridge at the walking surface and at eye level, including
// the moving birds beyond the rails, when the garden streams back in.
const vm=require('node:vm')
const {program,context}=require('./zoo-scene.cjs')(true,{foliage:true})
program.unshift('Math.random=(()=>{let s=238;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})()')
const setup=program.findIndex(src=>src.includes('const publicCourts='))
if(setup<0)throw Error('Missing scene hook')
program.splice(setup,0,'globalThis.window={ZooHands,parent:globalThis};gameHost={}')
function audit(){
 const [pool,level]=data.water[0],deck=segments.filter(s=>s.id===40)
 assert.equal(level,87.53)
 assert.equal(deck.length,20)
 assert.equal(deck[0].width,2.32)
 assert.deepEqual(data.paths[24][3].at(-1),[144.5,179.21])
 assert.deepEqual(data.paths[41][3][0],[145.08,188.89])
 // Reproduce taps up and down both slopes. A horizontal plane at the
 // viewer's feet missed the uphill Rondavel target by more than 5 m.
 for(const [id,i,j] of [[40,20,10],[40,10,0],[153,1,2],[153,2,1]]){
   const from=data.paths[id][3][i],to=data.paths[id][3][j]
   const at=([x,z])=>{
     const p=trailSurface(x,z,nearest(x,z).Y)
     return new V(x,p.h,z)
   }
   const eye=at(from),dest=at(to)
   eye.y+=1.65
   const hit=pickWalk(new T.Ray(eye,dest.clone().sub(eye).normalize()),eye.y-1.65)
   assert.ok(hit&&hit.distanceTo(dest)<.03,'Tap missed the approach '+[id,i,j])
 }
 const heights=[88.03,88.03,88.14,88.27,88.31,88.33,88.29,88.2,88.07,88.06]
 let previous=88.03,steps=0
 for(const [i,s] of deck.entries()){
   assert.ok(s.deck&&Math.abs(s.y0-previous)<.001&&Math.abs(s.y1-s.y0)<.087)
   if(i%2)assert.ok(Math.abs(s.y0-heights[i>>1])<=.06,'Deviation from metre bin '+i)
   previous=s.y1
   for(let j=0;j<=10;j++){
     const t=j/10,h=surfaceY(s,t),x=s.x+t*s.a,z=s.z+t*s.b
     for(const w of [-.66,0,.66]){
       const a=x+w*s.b/s.l,b=z-w*s.a/s.l,p=trailSurface(a,b,h)
       assert.ok(p&&Math.hypot(a-p.x,b-p.z)<.014&&Math.abs(h-p.h)<.016,'Bridge travel '+[a,b])
       if(i>=4&&i<16)assert.ok(H(a,b)<level-.2&&level<h-.26)
       steps++
     }
     if(i>=2&&i<18&&j===5)for(const side of [-1,1]){
       const ray=(w,height)=>EarthSight.clear({x,z,y:h+height},
         {x:x+side*w*s.b/s.l,z:z-side*w*s.a/s.l,y:h+height},trailSolids)
       assert.ok(ray(.97,.73)&&!ray(1.23,.73)&&ray(1.23,1.65),'Handrail or view '+i)
     }
   }
 }
 for(const [x,z] of ZooLagoon.lamps){
   const y=H(x,z)+.64
   assert.ok(!EarthSight.clear({x:x-.24,z,y},{x:x+.24,z,y},trailSolids),'Missing lamp at '+[x,z])
 }
 const [x,z,angle]=ZooLagoon.seat
 const a=x+1.22*S(angle),b=z+1.22*C(angle),foot=trailSurface(a,b,H(a,b))
 assert.ok(foot&&Math.hypot(foot.x-a,foot.z-b)<.02,'Seat approach')
 roadHeight=foot.h;clockMs+=2500
 cam.position.set(a,foot.h+1.65,b);walker.ang=Math.atan2(z-b,x-a)
 assert.ok(ZooHands.toggleSeat()&&gameHost.seated,'Take a seat')
 assert.ok(Math.hypot(cam.position.x-x,cam.position.z-z)<.02)
 assert.ok(ZooHands.stand(true)&&!gameHost.seated,'Stand')
 assert.ok(Math.hypot(cam.position.x-a,cam.position.z-b)<.02)
 const birds=[...ACTORS].filter(({g})=>g.userData.species==='mallard'&&inside(g.position.x,g.position.z,pool))
 assert.equal(birds.length,3)
 const walk=birds.map(()=>0)
 for(let j=0;j<7500;j++)for(const [k,bird] of birds.entries()){
   const p=bird.g.position,{x,z}=p
   bird.brain(bird,j/25,.04)
   assert.ok(insideBy(p.x,p.z,pool,.68)&&ZooLagoon.swim(p.x,p.z)&&Math.abs(p.y-level)<.05,'Duck out of water')
   walk[k]+=Math.hypot(x-p.x,z-p.z)
 }
 for(const d of walk)assert.ok(d>2,'Stranded duck')
 const count=()=>new Set([...trailSolids.solids.values()].flat()).size,n=count()
 AREA_HOOKS.find(([a,b])=>a===143&&b===186)[2]()
 assert.equal(n,count(),'Streamed duplicate obstacles')
 console.log(steps,'bridge checks, both rails, 8 lamps, usable bench, and 5 minutes of mallard movement',walk.map(d=>d.toFixed(1)))
}
program.push('('+audit.toString()+')()')
vm.runInNewContext(program.join('\n;\n'),context)
