// Both sides of the Terrace Lagoon garden loop. Use the real scene and
// walking controller, including collision near Front Street and path 153.
const vm=require('node:vm')
const {program,context}=require('./zoo-scene.cjs')()
function check(){
 const gates=ZooGates.gates
 assert.equal(gates.length,2)
 const builders=gates.map(g=>AREA_HOOKS.find(([x,z])=>g.x===x&&g.z===z)[2])
 const count=()=>new Set([...trailSolids.solids.values()].flat()).size
 const load=()=>{parts=[];for(const build of builders)build()}
 load()
 const contacts=count(),boards=[],saved=placard
 placard=(g,x,y,z,w,h,b,rows,a=0)=>boards.push({g:group(g,x,y,z,a),w,h,text:rows[0][0]})
 load()
 placard=saved
 assert.equal(count(),contacts,'Returning duplicated gate solids')
 assert.deepEqual(boards.map(b=>b.text),['Welcome to the Terrace Lagoon','TERRACE LAGOON'])
 bake(scene);scene.updateMatrixWorld(true)
 const mesh=scene.children.at(-1)
 const ray=new T.Raycaster()
 function hit(origin,target){
   const dir=target.clone().sub(origin)
   ray.far=dir.length()
   ray.set(origin,dir.normalize())
   return ray.intersectObject(mesh,false)[0]
 }
 const route=id=>data.paths[id][3]
 let overhead=Infinity,rays=0
 for(const {x,z,a,id,across,out,post} of gates){
   const world=(u,v)=>[x+C(a)*u+S(a)*v,z-S(a)*u+C(a)*v]
   const sections=Array.from({length:21},(_,i)=>(i-10)*.096)
   if(id===41)sections.push(.134) // underside of the nameplate
   for(const u of [-.69,0,.69])for(const v of sections){
     const [px,pz]=world(u,v),h=H(px,pz)
     const roof=hit(new V(px,h+.03,pz),new V(px,h+4,pz))
     assert.ok(roof,'Missing roof '+[id,u,v])
     overhead=Math.min(overhead,roof.point.y-h)
     rays++
   }
   function contact(u,v,name){
     const [px,pz]=world(across+u,v+out)
     const body={x:px,y:pz,h:H(px,pz),hits:0,rad:.32,vx:0,vy:0}
     EarthMotion.contacts(body,trailSolids)
     assert.ok(body.hits&&Math.hypot(body.x-px,body.y-pz)>.09,'Missing '+name+' contact '+[id,u,v])
   }
   for(const u of [-1,1])for(const v of [0,-.85]){
     const swing=id===24&&u>0&&v<0?.31:0
     contact(u*(post-.218+swing),v,'gate')
   }
   contact(id===24?1.61:-1.61,.365,'retaining stone')
   if(id===41)contact(-2.48,.73,'marker')
 }
 assert.ok(overhead>1.98,'Low eave '+overhead)
 for(const [w,h,fov] of [[1240,765,62],[390,844,78]]){
   const cam=new T.PerspectiveCamera(fov,w/h,.04,190),[x,z]=route(41).at(-1)
   cam.position.set(x,H(x,z)+1.65,z)
   cam.lookAt(134.2,H(134.2,203.3)+1.81,203.3)
   cam.updateMatrixWorld(true)
   for(const board of boards){
     for(const u of [-1,1])for(const v of [-1,1]){
       const target=board.g.localToWorld(new V(u*board.w*.48,v*board.h*.48,0))
       const projected=target.clone().project(cam)
       if(w>500||board===boards[0])
         assert.ok(Math.abs(projected.x)<1&&Math.abs(projected.y)<1,'Cropped '+board.text+' at '+w)
       const obj=hit(cam.position,target)
       assert.ok(!obj||obj.point.distanceTo(target)<.028,'Hidden '+board.text+' '+[u,v]+' at '+w)
     }
   }
 }
 for(const id of [21,24,41,153]){
   const line=route(id),ramp=id===153?ZooRondavel.profile(line).y:null
   // On the adjacent ramp allow for the inset handrail, the player's
   // 32 cm radius and a small clearance at the corner.
   const edge=ramp?Math.min(.8,data.paths[id][1]*.48-.32-.042-.04):.8
   for(let i=1;i<line.length;i++){
     const [x,z]=line[i-1],[X,Z]=line[i],dx=X-x,dz=Z-z,l=Math.hypot(dx,dz)
     for(let s=0;s<l;s+=.1)for(const u of [-edge,0,edge]){
       const px=x+(dx*s-dz*u)/l,pz=z+(dz*s+dx*u)/l
       if(!gates.some(g=>Math.hypot(g.x-px,g.z-pz)<3.2))continue
       const floor=ramp?ramp[i-1]+(ramp[i]-ramp[i-1])*s/l:H(px,pz)
       const foot=trailSurface(px,pz,floor)
       assert.ok(foot&&Math.hypot(foot.x-px,foot.z-pz)<.035,'Blocked lane '+[id,px,pz,u])
     }
   }
 }
 const loop=[...route(24),...route(40).slice(1),...route(41).slice(1)]
 let distance=0,max=0
 for(const points of [loop,loop.slice().reverse()])for(const brisk of [false,true]){
   const dt=brisk?1/60:1/30,[x,y]=points[0]
   Object.assign(walker,{x,y,gh:H(x,y),vx:0,vy:0})
   for(const [u,v] of points.slice(1)){
     for(let i=0;;i++){
       const dx=u-walker.x,dz=v-walker.y,d=Math.hypot(dx,dz)
       if(d<.07)break
       assert.ok(i<470,'Stopped at '+[walker.x,walker.y]+' toward '+[u,v])
       const old=walker.gh
       EarthMotion.onFoot(walker,dx/d,dz/d,EarthMotion.footSpeed(brisk),dt)
       distance+=EarthMotion.step(walker,dt,trailSurface,Math.hypot(walker.vx,walker.vy)*dt,.5)
       max=Math.max(max,Math.abs(walker.gh-old))
     }
   }
 }
 assert.ok(max<.04,'Unexpected step '+max)
 console.log('Terrace Lagoon '+distance.toFixed(1)+' m, both gates in both directions, max step '+max.toFixed(3)+' m')
 console.log(rays+' roof checks, minimum '+overhead.toFixed(2)+' m. Title, marker, leaves and adjacent approaches clear.')
}
vm.runInNewContext([...program,'('+check.toString()+')()'].join('\n;\n'),context,{timeout:28000})
