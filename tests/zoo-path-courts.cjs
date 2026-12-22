const vm=require('node:vm')
const {program,context,read}=require('./zoo-scene.cjs')()
// Record the real table positions before the streamed mesh is batched.
const at=program.findIndex(s=>s.startsWith('const publicCourts='))
if(at<0)throw Error('Missing public court fixture')
// Include the same show aisle and measured floor that the player uses.
// Keep the card contents so the test can check the seat choices on foot.
program.splice(at,0,`
const showCard=[],ZooTours={active:false},getElement=document.getElementById
function openGuideCard(){
  showCard.length=0
  return (tag,text)=>{const el={tag,text};showCard.push(el);return el}
}
document.getElementById=()=>({hidden:true})
${read('wild-walk/day.js')}
document.getElementById=getElement
ZooDay.prepare()`)
program.splice(at,0,`
const picnics=[],chairs=[],recordTable=ZooCourts.picnic,rocksCourt=ZooCourts.build
// Only hosted visits register fixed benches. Use the same registration
// for the individually streamed tables and the static Rocks Box group.
function hostedTables(build,...args){
  const register=ZooHands.bench,host=gameHost
  gameHost={}
  ZooHands.bench=(...seat)=>{chairs.push(seat);register(...seat)}
  try{return build(...args)}
  finally{gameHost=host;ZooHands.bench=register}
}
ZooCourts.build=()=>hostedTables(rocksCourt)
ZooCourts.picnic=(x,y,z,shade,options)=>{
  picnics.push([x,y,z,options.angle])
  return hostedTables(recordTable,x,y,z,shade,options)
}`)
function audit(){
 globalThis.window={ZooHands}
 const [cafe,shop,stand]=[8,24,43].map(i=>ZooVenues.byBlock.get(i))
 const tableDistances=picnics.map(t=>Infinity)
 const a=cafe.point(0,cafe.reach),b=shop.point(0,shop.reach),c=stand.point(0,stand.reach)
 const R=data.paths[198][3].slice(0,3)
 const drink=[-110.04,59.94]
 // Follow the actual turns from the mapped tourist paths, then pass
 // the occupied tables and the outside corners on both sides of each row.
 const routes={
   centennial:[[102.04,378.68],[103.2,384],[104.08,388.3],[106.23,390.84],[111.33,394.47],
     [118.46,394.06],[121.48,394.73],[126.58,397.4],[132.36,399.69],[135.9,402.33],[142.56,405.55]],
   bowlWest:[[94.28,406.96],[99.55,403.09],[102.17,403.29],[111.4,401.53],[117.7,401.5],[118,404]],
   bowlEast:[[148.12,408.9],[142.56,405.55],[134.25,401.31],[128.2,400.39],[121.2,399.47],[118.32,397.92],[118,404]],
   bowlNorth:[[102.04,378.68],[103.5,384.07],[105.52,388.43],[110,393.4],[118.32,397.92],[118,404]],
   bowlAcross:[[99.55,403.09],[102.21,397.93],[104,393.5],[111.37,394.1],[116.4,399.89],[118,404]],
   cafe:[[-80.13,177.58],[-81.9,183.3],[-84.72,185.64],[-85.97,187.74],a,cafe.point(0,.45)],
   aisle:[a,[-87.56,191.58],[-89.75,195],[-90.67,197.97],[-92.52,201.74],b],
   east:[[-75.73,189.59],[-78.46,191.05],[-78.67,194.6],[-78.27,199],[-82.4,201.55],[-87.66,202.86],b],
   street:[[-72.29,198.09],[-79.3,202.24],[-89.3,202.79],b],
   south:[[-79.44,214.58],[-81.49,213.18],[-82.22,206.55],[-84.32,203.65],b],
   entrance:[b,shop.point(0,.8),shop.point(0,1.55-shop.d)],
   picnic:[b,[-99.21,202.77],[-103.68,202.12],[-108.55,202.53],[-109.11,205.44],[-109.53,207.88],
     [-109.86,209.98],[-110.53,211.68],[-110.3,212.95],[-107.74,214.15],[-105.4,215.36],[-102.33,215.76],
     [-101.68,213.22],[-100.66,211.21],[-100.75,208.31],[-101.4,205.76],[-99.1,203.81],b],
   inner:[a,[-87.51,191.34],[-86.76,193.12],[-85.1,196.04],[-83.05,196.75],[-82.38,194.72],[-82.88,193.4],[-81,194.08],[-78.4,193.86],[-78.3,198.4]],
   outer:[[-82.4,201.55],[-82.77,199.91],[-83.76,200.38],[-85.45,199.47],[-86.52,198.56],[-86.8,195.98],[-85.1,196.04]],
   rows:[[-103.68,202.12],[-104.22,204.35],[-105.32,205.43],[-105.61,208.42],[-106.04,209.56],[-105.47,211.71],[-106.42,213.15],[-107.74,214.15]],
   rear:[[-102.33,215.76],[-101.14,217.87],[-103.65,217.21],[-105.4,215.36]],
   boxed:[...R,[-101.63,57.83],stand.point(0,.46)],
   western:[R.at(-1),[-101.8,49.2],[-106.4,49.2],[-107.35,51.7],[-107.35,56.5],[-107.77,59.8],drink],
   drink:[drink,[-107.4,61.38],[-105.27,61.58],stand.point(0,.46)],
   eastern:[R.at(-1),[-98.82,54.67],[-98.34,56.38],[-99.91,59.9],[-102.14,61.9],stand.point(0,.46)],
   window:[c,stand.point(0,.46)]
 }
 let maxStep=0,dist=0,tries=0,menus=0
 for(const [title,route] of Object.entries(routes))for(const reverse of [false,true])for(const brisk of [false,true]){
   const points=reverse?route.slice().reverse():route,dt=brisk?1/60:1/30
   const [x,y]=points[0]
   Object.assign(walker,{x,y,gh:H(x,y),vx:0,vy:0})
   for(const [u,v] of points.slice(1)){
     for(let j=0;;j++){
       const dx=u-walker.x,dz=v-walker.y,d=Math.hypot(dx,dz)
       if(d<.075)break
       assert.ok(j<=650,'Blocked '+title+' heading for '+[u,v]+' at '+[walker.x,walker.y])
       const h=walker.gh
       EarthMotion.onFoot(walker,dx/d,dz/d,EarthMotion.footSpeed(brisk),dt)
       dist+=EarthMotion.step(walker,dt,trailSurface,Math.hypot(walker.vx,walker.vy)*dt,.5)
       const change=Math.abs(h-walker.gh)
       assert.ok(change<.022,'Height change in '+title+' at '+[walker.x,walker.y])
       maxStep=Math.max(maxStep,change)
       if(!brisk&&!reverse)for(const [i,[x,,z]] of picnics.entries())tableDistances[i]=Math.min(tableDistances[i],Math.hypot(walker.x-x,walker.y-z))
     }
   }
   if(title.startsWith('bowl')){
     cam.position.set(walker.x,walker.gh+1.65,walker.y)
     assert.equal(ZooDay.interact(),!reverse,'Bowl action at wrong location on '+title)
     if(!reverse){
       assert.equal(ZooDay.location(),'Wegeforth Bowl')
       assert.equal(showCard.filter(el=>el.tag==='button'&&/^(Front|Middle|Back) ·/.test(el.text)).length,3)
       menus++
     }
   }
   tries++
 }
 assert.equal(menus,8)
 for(const [x,z] of [[96,391],[110,389],[118,390],[126,390],[137,398],[106,406],[124,404]]){
   assert.ok(!ZooPaths.inCourt(x,z,data),'Plaza spill at '+[x,z])
 }
 assert.equal(picnics.length,13)
 for(const [i,[x,y,z,angle]] of picnics.entries()){
   assert.ok(tableDistances[i]<2.2,'No walk past table '+[x,z])
   assert.ok(ZooPaths.inCourt(x,z,data),'Table off the paving at '+[x,z])
   for(const v of [0,-.73,.73]){
     const p={x:x+S(angle)*v,y:z+C(angle)*v,h:y,rad:.24,vx:0,vy:0,hits:0}
     EarthMotion.contacts(p,trailSolids)
     assert.ok(p.hits,'Missing seat or tabletop contact '+[p.x,p.y])
   }
 }
 for(const v of [cafe,shop,stand]){
   const [x,z]=v.point(0,1.5)
   assert.ok(publicCourts.some(q=>inside(x,z,q.p)),'Door faces away from the court at '+v.name)
   const [u,w]=v.point(0,v.windowService?.45:-1)
   assert.equal(ZooVenues.at(u,w)?.name,v.name)
   const limit=trailSurface(...v.point(0,v.windowService?.12:1.3-v.d),v.y)
   const t=(limit.x-v.x)*v.s+(limit.z-v.z)*v.c
   assert.ok(t>=(v.windowService?.38:1.44-v.d),'Crossed counter at '+v.name)
 }
 // A visitor approaches a picnic bench from one of its two open ends.
 // Sit facing the table, then stand back at the same place in the aisle.
 assert.equal(chairs.length,32)
 gameHost={}
 for(const [x,z,a] of chairs){
   let ready=false
   for(const offset of [-1.22,1.22]){
     const u=x+offset*C(a)+.35*S(a),v=z-offset*S(a)+.35*C(a)
     const p=trailSurface(u,v,H(u,v))
     if(!p||Math.hypot(p.x-u,p.z-v)>.01)continue
     roadHeight=p.h
     cam.position.set(p.x,p.h+1.65,p.z);walker.ang=Math.atan2(z-p.z,x-p.x)
     if(!ZooHands.toggleSeat())continue
     ready=gameHost.seated&&Math.hypot(cam.position.x-x,cam.position.z-z)<.02
     assert.ok(ZooHands.toggleSeat()&&!gameHost.seated,'Cannot leave bench')
     assert.ok(Math.hypot(cam.position.x-u,cam.position.z-v)<.02,'Wrong stand position')
     if(ready)break
   }
   assert.ok(ready,'Inaccessible bench at '+[x,z])
 }
 gameHost=null
 const fountain=()=>new Set([...trailSolids.solids.values()].flat()
   .filter(q=>q.kind==='circ'&&Math.hypot(q.x+110.7,q.y-59.9)<.01)).size
 assert.equal(fountain(),1)
 drinkingFountain(-110.7,59.9)
 assert.equal(fountain(),1,'Extra fountain collision on return')
 // The broad shade spans 198. Check both the free headroom and the
 // actual height of the underside above the central aisle.
 scene.updateMatrixWorld(true)
 const bounds=new T.Box3(new V(-111,67,49),new V(-95,71.5,64))
 const nearby=scene.children.filter(m=>{
   if(!m.isMesh)return false
   if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()
   return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld).intersectsBox(bounds)
 })
 const origin=new V(),ray=new T.Raycaster(origin,new V(0,1,0),0,3)
 for(const [x,z] of [[-100.6,56],[-101.61,58],[-102.12,59]]){
   origin.set(x,H(x,z)+1.9,z)
   const hit=ray.intersectObjects(nearby,false)[0]
   assert.ok(hit&&hit.point.y>69.56&&hit.point.y<70.52,'Missing or low shade above path 198 at '+[x,z])
 }
 // The southwest post used to bisect the stand name in both Chrome
 // views. Check across the whole sign between the path and the counter.
 const middle=(stand.faceWidth/2-stand.offset+2.5)/2
 for(const [x,z] of [[-95.65,49.21],[-101.6,56.8]]){
   origin.set(x,H(x,z)+1.65,z)
   for(let n=-12;n<=12;n++){
     const [u,v]=stand.point(middle+n*.1,.2)
     const dir=new V(u,stand.y+2.16,v).sub(origin)
     const sightline=new T.Raycaster(origin,dir.clone().normalize(),0,dir.length()-.025)
     assert.equal(sightline.intersectObjects(nearby,false).length,0,'Hidden Rocks Box sign from '+[x,z])
   }
 }
 console.log(tries+' court walks, '+dist.toFixed(1)+' m, maximum change '+maxStep.toFixed(3)+' m per step')
 console.log('Centennial Plaza to Wegeforth Bowl, '+menus+' seating menus and return walks checked')
 console.log('Hua Mei, Panda Shop and Rocks Box approaches, '+chairs.length+' benches, shade and fountain checked')
}
vm.runInNewContext([...program,'('+audit.toString()+')()'].join('\n;\n'),context,{timeout:25000})
