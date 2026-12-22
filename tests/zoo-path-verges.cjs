// Real surface, real furniture, and the actual projected meshes before batching.
const vm=require('node:vm'),assert=require('node:assert/strict')
const {context,program}=require('./zoo-scene.cjs')()
const build=program.findIndex(code=>code.includes('ZooPaths.build();'))
assert.ok(build>0)
program.splice(build,0,`const traced=[]
for(const key of ['edge','fence','junction','cover']){
 const fn=ZooPathVerges[key]
 ZooPathVerges[key]=(...args)=>{
   const count=parts.length,ret=fn(...args)
   for(let i=count;i<parts.length;i++)traced.push([key,args,...parts[i]])
   return ret
 }
}`)
program.push(`
// Terrain uses two triangles per metre, unlike the bilinear walking sample.
function surfaceAt(x,z){
 const i=Math.floor(x),j=Math.floor(z),a=x-i,b=z-j
 return a+b<=1?H(i,j)*(1-a-b)+H(i+1,j)*a+H(i,j+1)*b:
   H(i+1,j+1)*(a+b-1)+H(i+1,j)*(1-b)+H(i,j+1)*(1-a)
}
const seen=new Set()
let checks=0,letters=0,lids=0,triangles=0
for(const [key,args,object,geometry] of traced){
 const pos=geometry.attributes.position,index=geometry.index
 const flat=key==='junction'||key==='cover'
 const privateMark=key==='junction'&&(geometry.type==='ShapeGeometry'||geometry.parameters.width>4)
 const kind=key==='edge'?(args[0]<24?'masonry':'rail'):key
 seen.add(kind)
 if(geometry.type==='ShapeGeometry')letters++
 if(geometry.type==='RingGeometry')lids++
 function check(v){
   const {x,y,z}=v
   assert.ok(Number.isFinite(x+y+z))
   const off=ZooPaths.clear(x,z,0,data)
   assert.equal(off,!flat||privateMark,kind+' misplaced at '+[x,z])
   if(flat){
     const h=y-surfaceAt(x,z)
     assert.ok(h>.001&&h<.023,'Marking sinks or floats at '+[x,z,h])
   }
   checks++
 }
 object.updateMatrix()
 const verts=[]
 for(let i=0;i<pos.count;i++){
   const p=new V().fromBufferAttribute(pos,i).applyMatrix4(object.matrix)
   check(p)
   verts.push(p)
 }
 const count=index?.count??verts.length
 triangles+=count/3
 if(!flat)continue
 for(let i=0;i<count;i+=3){
   const [a,b,c]=[i,i+1,i+2].map(j=>verts[index?index.getX(j):j])
   check(a.clone().add(b).add(c).multiplyScalar(1/3))
   for(const [p,q] of [[a,b],[b,c],[c,a]])check(p.clone().lerp(q,.5))
 }
}
assert.deepEqual([...seen].sort(),['cover','fence','junction','masonry','rail'])
assert.equal(letters,10)
assert.equal(lids,2)
console.log(triangles+' triangles, '+checks+' shoulder and ground samples')
const {p:drive,width}=ZooPathVerges.upper
const [[x,z],[u,v]]=drive,len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
const contacts=new Set([...trailSolids.solids.values()].flat())
let island=0
for(const c of contacts){
 if(c.kind!=='circ')continue
 const t=(c.x-x)*dx+(c.y-z)*dz,a=(c.y-z)*dx-(c.x-x)*dz
 if(t<2.4||t>len||Math.abs(a)>3.5)continue
 assert.ok(Math.abs(a)-c.r>=width/2,'Object intrudes into drive at '+[c.x,c.y])
 assert.ok(ZooPaths.clear(c.x,c.y,c.r,data),'Object narrows pedestrian route')
 island++
}
assert.ok(island>=5,'Missing island contacts')
for(let t=3.2;t<len;t+=.12){
 const a=x+dx*t,b=z+dz*t,p=trailSurface(a,b,H(a,b))
 assert.ok(!p||Math.hypot(p.x-a,p.z-b)>.5,'Private lane became walkable')
}
// Follow the visitor centerlines past both sides of the service fork,
// through the shelter mouth, then past the wall, rail and ironwork.
for(const [id,line] of [[205,data.paths[205][3]],[157,data.paths[157][3].slice(0,3)],
   [156,data.paths[156][3]],[21,data.paths[21][3].slice(18,29)]]){
 for(let j=1;j<line.length;j++){
   const [x,z]=line[j-1],[u,v]=line[j],steps=Math.ceil(Math.hypot(x-u,z-v)/.1)
   for(let i=0;i<=steps;i++){
     const a=x+(u-x)*i/steps,b=z+(v-z)*i/steps,p=trailSurface(a,b,H(a,b))
     assert.ok(p&&Math.hypot(p.x-a,p.z-b)<.001,'Blocked '+id+' at '+[a,b])
   }
 }
}
console.log('Front Street, Outback shelter and Center Street open. Service branch excluded.')
{
 // The upper lift walk turns left onto the wider Bistro deck. Testing
 // only the centreline misses an unsupported outside corner and two
 // short rail ends on which a player can stand over the atrium.
 const a=segments.filter(s=>s.id===80).at(-1),b=segments.find(s=>s.id===28)
 const x=a.x+a.a,z=a.z+a.b,h=surfaceY(a,1),dx=a.a/a.l,dz=a.b/a.l
 const corner=(f,w)=>[x+f*dx-w*dz,z+f*dz+w*dx]
 assert.ok(Math.hypot(x-b.x,z-b.z)<.001)
 const origin=new V(),ray=new T.Raycaster(origin,new V(0,-1,0),0,2)
 scene.updateMatrixWorld(true)
 const region=new T.Box3(new V(x-2,h-.2,z-2),new V(x+2,h+.15,z+2))
 const slabs=scene.children.filter(m=>{
   if(!m.isMesh)return false
   if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()
   return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld).intersectsBox(region)
 })
 for(const f of [-.15,.02,.21,.42,.63,.88,1.17])for(const w of [0,.19,.41,.68]){
   const [u,v]=corner(f,w)
   origin.set(u,h+1.95,v)
   const floor=ray.intersectObjects(slabs,false)[0]
   assert.ok(floor&&Math.abs(floor.point.y-h)<.02,'Missing deck at Bistro corner '+[u,v])
 }
 for(const t of [.08,.27,.56,.85,.94]){
   for(const [f,w] of [[t*b.width/2,a.width/2],[b.width/2,t*a.width/2]]){
     const [x,y]=corner(f,w),p={x,y,h,rad:.16,vx:0,vy:0,hits:0}
     EarthMotion.contacts(p,trailSolids)
     assert.ok(p.hits,'Missing guard at Bistro corner '+[x,y])
   }
 }
 console.log('Bistro corner has a continuous floor and both outside guards.')
}
`)
vm.runInNewContext(program.join('\n;\n'),context,{timeout:30000})
