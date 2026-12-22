// Reptile Walk. Exercise the two real tile hooks, the original building
// shells, the walking controller, sightlines from path 135 and the bench.
const vm=require('node:vm')
const {program,context}=require('./zoo-scene.cjs')()
function check(){
 globalThis.window={ZooHands}
 const hooks=AREA_HOOKS.filter(([x,z])=>x===67&&z===414||x===32&&z===430)
 assert.equal(hooks.length,2)
 const count=()=>new Set([...trailSolids.solids.values()].flat()).size
 const signs=[],seats=[],label=placard,register=ZooHands.bench
 placard=(g,x,y,z,w,h,b,rows,a)=>signs.push({g:group(g,x,y,z,a),w,h,rows})
 ZooHands.bench=(...q)=>{seats.push(q);register(...q)}
 const load=()=>{
   gameHost={}
   for(const [,,build] of hooks)build()
   gameHost=null
 }
 // Load and leave both tiles. Static surfaces may rebuild. Collision
 // volumes and the fixed seat must remain unique on subsequent visits.
 parts=[]
 load()
 const initial=count()
 parts=[];signs.length=0
 for(const id of [90,91])structure(id,data.blocks[id])
 load()
 placard=label;ZooHands.bench=register
 assert.equal(count(),initial)
 assert.equal(seats.length,1)
 assert.equal(signs.map(p=>p.rows.map(r=>r[0]).join(' ')).join(' / '),'AMPHIBIANS / CALIFORNIA NATIVE SPECIES / TURTLES')
 bake(scene);scene.updateMatrixWorld(true)
 const model=scene.children.at(-1)
 const ray=new T.Raycaster()
 function hit(origin,target){
   const dir=target.clone().sub(origin)
   ray.far=dir.length()
   ray.set(origin,dir.normalize())
   return ray.intersectObject(model,false)[0]
 }
 function eye(x,z,h=H(x,z)){return new V(x,h+1.65,z)}
 const p=id=>data.paths[id][3],a=p(134),b=p(136)
 for(const [w,h,fov,x,z,turtles] of [
   [1240,765,62,80.25,407.99],[390,844,78,81.83,406.72],
   [1240,765,62,41.35,432.36,true],[390,844,78,41.35,432.36,true],
   [1240,765,62,...b[4],true],[390,844,78,...b[4],true]
 ]){
   const camera=new T.PerspectiveCamera(fov,w/h,.04,190)
   camera.position.copy(eye(x,z,trailSurface(x,z,H(x,z)).h))
   if(turtles)camera.lookAt(38.2,84.39,431.46)
   else camera.lookAt(74.88,86.87,411.73)
   camera.updateMatrixWorld(true)
   for(const sign of turtles?signs.slice(2):signs.slice(0,2)){
     for(const u of [-1,1])for(const v of [-1,1]){
       const target=sign.g.localToWorld(new V(u*sign.w*.49,v*sign.h*.49,-.014))
       const clip=target.clone().project(camera)
       assert.ok(Math.abs(clip.x)<1&&Math.abs(clip.y)<1,'Clipped '+sign.rows[0][0]+' '+w+' '+clip.x)
       const found=hit(camera.position,target)
       assert.ok(!found||found.point.distanceTo(target)<.06,'Hidden '+sign.rows[0][0])
     }
   }
 }
 // Follow the deck from the concrete approach to the lower ramp.
 // The bare earth under this roof used to cause a 68 cm side drop.
 let drop=0,grade=0
 for(let j=5;j<=8;j++){
   const [x,z]=b[j-1],[X,Z]=b[j],dx=X-x,dz=Z-z,l=Math.hypot(dx,dz)
   let last=H(x,z)
   for(let u=.04;u<l;u+=.04){
     const height=v=>H(x+(dx*u-dz*v)/l,z+(dz*u+dx*v)/l)
     const h=height(0)
     grade=Math.max(grade,Math.abs(h-last)/.04)
     assert.ok(h-last<.001,'Unexpected rise toward the lower ramp '+[j,u])
     last=h
     if(j===6){
       const across=height(-1.15)-height(1.15)
       drop=Math.max(drop,Math.abs(across))
       assert.ok(h>=80.90&&h<=80.98&&across>=0&&across<.04,'Wrong deck fall '+[u,h,across])
     }
   }
 }
 assert.ok(Math.abs(H(...b[4])-81.22)<.04&&Math.abs(H(...b[7])-80.93)<.05&&Math.abs(H(...b[8])-80.09)<.07)
 assert.ok(grade<.10,'Discontinuous ramp '+grade)
 let railTests=0
 for(const j of [4,7]){
   const [x,z]=b[j],[X,Z]=b[j+1],dx=X-x,dz=Z-z,l=Math.hypot(dx,dz)
   const point=(u,v)=>[x+(dx*u-dz*v)/l,z+(dz*u+dx*v)/l]
   for(const side of [-1,1]){
     for(let u=0;u<=l;u+=.12){
       const [a,c]=point(u,side*.9),foot=trailSurface(a,c,H(a,c))
       assert.ok(Math.hypot(foot.x-a,foot.z-c)<.02,'Rail narrows the approach '+[j,u,side])
     }
     for(const u of j===4?[1.49,2.13]:[1.1,3.1,5.72,7.14,8.97]){
       const [a,c]=point(u,side*1.47),floor=H(a,c)
       const top=hit(new V(a,floor+1.16,c),new V(a,floor+.87,c))
       assert.ok(top,'Missing upper handrail '+[j,u,side])
       const [f,g]=point(u,side*1.31),foot=trailSurface(f,g,H(f,g))
       assert.ok(Math.hypot(foot.x-f,foot.z-g)>.04,'Missing rail contact '+[j,u,side])
       railTests++
     }
   }
 }
 let rays=0,least=Infinity
 for(const route of [a,b.slice(5,7)])for(let j=1;j<route.length;j++){
   const [x,z]=route[j-1],[X,Z]=route[j],dx=X-x,dz=Z-z,l=Math.hypot(dx,dz)
   for(let u=.24;u<l-.12;u+=.4)for(const offset of [-.78,0,.78]){
     const q=x+(dx*u-dz*offset)/l,t=z+(dz*u+dx*offset)/l,h=H(q,t)
     const foot=trailSurface(q,t,h)
     assert.ok(Math.hypot(foot.x-q,foot.z-t)<.02,'Side contact '+[q,t])
     const origin=new V(q,h+.03,t),roof=hit(origin,new V(q,h+6,t))
     assert.ok(roof&&roof.point.y-h>2.18,'Low or missing roof at '+[q,t])
     least=Math.min(least,roof.point.y-h)
     rays++
   }
 }
 const cards=[]
 ZooReptile.foliage(cards)
 assert.ok(cards.length>=12)
 for(const [x,y,z,w] of cards)assert.ok(ZooPaths.clear(x,z,w/2,data),'Plant inside path at '+[x,z])
 const route=[...p(140).slice().reverse(),...p(135).slice().reverse().slice(1),...a.slice().reverse().slice(1),
   ...p(133).slice(1,-1).reverse(),...b.slice(1,-1),...p(137).slice(1),...p(139).slice(1)]
 let dist=0,delta=0
 for(const points of [route,route.slice().reverse()])for(const brisk of [false,true]){
   const dt=brisk?1/60:1/30,[x,y]=points[0]
   Object.assign(walker,{x,y,gh:H(x,y),vx:0,vy:0})
   for(const [u,v] of points.slice(1)){
     for(let i=0;;i++){
       const dx=u-walker.x,dz=v-walker.y,d=Math.hypot(dx,dz)
       if(d<.071)break
       assert.ok(i<660,'Blocked on approach to '+[u,v]+' at '+[walker.x,walker.y])
       const old=walker.gh
       EarthMotion.onFoot(walker,dx/d,dz/d,EarthMotion.footSpeed(brisk),dt)
       dist+=EarthMotion.step(walker,dt,trailSurface,Math.hypot(walker.vx,walker.vy)*dt,.5)
       delta=Math.max(delta,Math.abs(walker.gh-old))
     }
   }
 }
 assert.ok(delta<.04,'Unexpected vertical step '+delta)
 const [[x,z,angle,y]]=seats
 const u=x+S(angle),v=z+C(angle)
 const spot=trailSurface(u,v,H(u,v))
 assert.ok(Math.hypot(spot.x-u,spot.z-v)<.02)
 const contact=trailSurface(x,z,y)
 assert.ok(Math.hypot(contact.x-x,contact.z-z)>.32,'Bench without collision')
 gameHost={}
 roadHeight=spot.h
 cam.position.set(u,spot.h+1.65,v);walker.ang=Math.atan2(z-v,x-u)
 assert.ok(ZooHands.toggleSeat()&&gameHost.seated,'Cannot use the bench')
 assert.ok(Math.hypot(cam.position.x-x,cam.position.z-z)<.02)
 assert.ok(ZooHands.stand(true)&&!gameHost.seated,'Cannot leave the bench')
 assert.ok(Math.hypot(cam.position.x-u,cam.position.z-v)<.02)
 console.log('Reptile Walk '+dist.toFixed(1)+' m both directions, max change '+delta.toFixed(3)+' m')
 console.log('Maximum fall across the deck '+drop.toFixed(3)+' m over 2.30 m, steepest ramp '+(100*grade).toFixed(1)+'%')
 console.log(rays+' clear roof checks, minimum '+least.toFixed(2)+' m. '+railTests+' rail contacts, bench, return and three signs checked.')
}
vm.runInNewContext([...program,'('+check.toString()+')()'].join('\n;\n'),context,{timeout:28000})
