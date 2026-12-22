// Scan the rendered walking envelope as well as the controller. An
// unregistered fern, overhead beam or stair nosing can clip a camera
// without blocking even one of the steering tests. This is the CPU mesh
// path, with all streamed scenery present. Chrome covers the shaders.
const assert=require('node:assert/strict'),vm=require('node:vm')
const {context,program,part,read}=require('./zoo-scene.cjs')(true,{foliage:true})
program.unshift('Math.random=(()=>{let s=57;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})()')
function scan(T,scene,parts,lines,actors,free){
 const skip=new Set()
 for(const a of actors)a.g.traverse(o=>skip.add(o))
 const {Vector3:V,Ray,Color}=T
 let probes=0,aerial=0
 const grid=new Map(),spots=[],interval=1.5
 // A centre ray plus two shoulder distances on each side. The two
 // horizontal rays check waist and eye height. The vertical catches
 // overhanging slabs between them, with clearance for a tall visitor.
 const offsets=[-.72,-.38,0,.38,.72]
 function bucket(x,z){return ((x/interval)|0)+2048*((z/interval)|0)}
 function insert(l){const key=bucket(l.x,l.z);if(!grid.has(key))grid.set(key,[]);grid.get(key).push(l)}
 for(const [id,j,x,y,z,u,h,v] of lines){
  const len=Math.hypot(u-x,v-z),n=Math.ceil(len/.68)
  const dx=(u-x)/n,dy=(h-y)/n,dz=(v-z)/n
  const dir=new V(dx,dy,dz).normalize(),l=Math.hypot(dx,dz,dy)
  for(const side of offsets)for(let i=0;i<n;i++){
   const X=x+i*dx+side*(v-z)/len,Y=y+i*dy,Z=z+i*dz-side*(u-x)/len
   if(id>=300)aerial++
   else if(side&&!free(X+dx*.5,Y+dy*.5,Z+dz*.5))continue
   const pos=new V(X,Y+.72,Z),point={id,j,side,x:X+dx*.5,y:Y+dy*.5,z:Z+dz*.5,len:l+.014,
     h1:new Ray(new V(X,Y+1.65,Z),dir),h2:new Ray(pos,dir),h3:new Ray(new V(X+dx*.5,Y+dy*.5+.34,Z+dz*.5),new V(0,1,0))}
   insert(point);probes++
  }
 }
 const a=new V(),b=new V(),c=new V(),p=new V()
 let triangles=0,tested=0,meshes=0
 const seen=new Set()
 function geometry(g,m,label){
  if(!g.attributes.position)return
  const pos=g.attributes.position,index=g.index?.array,col=g.attributes.color
  const n=index?.length??pos.count
  meshes++; triangles+=n/3
  for(let k=0;k<n;k+=3){
   const i=index?index[k]:k
   a.fromBufferAttribute(pos,i).applyMatrix4(m)
   b.fromBufferAttribute(pos,index?index[k+1]:k+1).applyMatrix4(m)
   c.fromBufferAttribute(pos,index?index[k+2]:k+2).applyMatrix4(m)
   // A segment is at most .68 m long. Bounds include half a segment
   // and the slight overlap between adjacent probes.
   const u=Math.max(a.x,b.x,c.x)+.37,v=Math.max(a.z,b.z,c.z)+.37
   const x=Math.min(a.x,b.x,c.x)-.37,z=Math.min(a.z,b.z,c.z)-.37
   const lo=Math.min(a.y,b.y,c.y)-2.1,hi=Math.max(a.y,b.y,c.y)-.07
   for(let f=(x/interval)|0;f<=((u/interval)|0);f++)for(let q=(z/interval)|0;q<=((v/interval)|0);q++){
    const rows=grid.get(f+2048*q)
    if(!rows)continue
    for(const r of rows){
     if(r.x<x||r.x>u||r.z<z||r.z>v||r.y<lo||r.y>hi)continue
     tested++
     for(const ray of [r.h1,r.h2,r.h3]){
      if(!ray.intersectTriangle(a,b,c,false,p))continue
      if(p.distanceTo(ray.origin)>(ray===r.h3?1.59:r.len))continue
      // A ray can reach across a doorway corner even though the body
      // must slide along its wall. Always test the full centreline.
      if(r.side&&r.id<300&&!free(p.x,r.y,p.z))continue
      const code=col?new Color().fromBufferAttribute(col,i).getHexString():label
      const key=[r.id,r.j,code,Math.round(p.x),Math.round(p.z),r.side].join(',')
      if(seen.has(key))break
      seen.add(key)
      spots.push([r.id,r.j,+p.x.toFixed(2),+p.z.toFixed(2),+p.y.toFixed(2),+(p.y-r.y).toFixed(2),code,ray===r.h1?'eye':ray===r.h2?'waist':'slab',r.side])
      break
     }
    }
   }
  }
 }
 scene.updateMatrixWorld(true)
 scene.traverseVisible(o=>{if(o.isMesh&&!o.isInstancedMesh&&!skip.has(o))geometry(o.geometry,o.matrixWorld,'mat'+o.id)})
 for(const [mesh,g,color]of parts)geometry(g,mesh.matrixWorld,typeof color==='string'?color:color.getHexString?.()||'color')
 assert.ok(probes-aerial>90000&&aerial>9000&&triangles>2000000&&tested>500000)
 console.log((probes-aerial)+' walking and '+aerial+' cabin probes, '+meshes+' meshes, '+triangles+' static triangles, '+tested+' candidates')
 assert.deepEqual(spots,[],'Unexpected path obstruction [way, leg, x, z, height, clearance, colour, ray, offset] '+JSON.stringify(spots.slice(0,10)))
}
context.scan=scan
program.push(read('wild-walk/rides.js').toString(),part('const trunk=new T.CylinderGeometry','function pathways()'),`
globalThis.window={ZooHands,parent:globalThis}
skyfari()
globalThis.SKYFARI=window.SKYFARI
for(const tree of data.trees){
 const [x,z]=tree
 if(clearOfTrees(x,z)||(x>=169&&x<=179&&z>=230&&z<=260)||Math.hypot(x-192.1,z-371.1)<4.5)continue
 grove(tree)
}
const lines=[]
let doors=0
// Exclude the exterior, the six shaft interiors and construction screens.
// Sill endpoints on a building outline use the public approach position.
for(const s of segments){
 if(ZooPaths.exterior(s.id)||s.id>=75&&s.id<=77||s.id>=85&&s.id<=87)continue
 const limit=visitorLimit(s.id)
 if(limit&&s.index>=limit.i)continue
 let lo=0,hi=1
 if(limit&&s.index===limit.i-1)hi=Math.min(hi,((limit.x-s.x)*s.a+(limit.z-s.z)*s.b)/s.l**2-.36/s.l)
 for(const t of [0,1]){
   const q={s,X:s.x+s.a*t,Z:s.z+s.b*t}
   const a=approachDoor(q)
   if(a===q)continue
   const f=((a.X-s.x)*s.a+(a.Z-s.z)*s.b)/s.l**2
   const foot=trailSurface(a.X,a.Z,a.Y)
   doors++
   assert.ok(foot&&Math.hypot(a.X-foot.x,a.Z-foot.z,a.Y-foot.h)<.06,'Door at '+[s.id,t])
   if(t===0)lo=Math.max(lo,f)
   else hi=Math.min(hi,f)
 }
 if(lo>=hi)continue
 const n=Math.ceil(s.l*(hi-lo)/(s.level?.4:1.6))
 const at=f=>[s.x+f*s.a,surfaceY(s,f),s.z+f*s.b]
 for(let j=0;j<n;j++)lines.push([s.id,s.index,...at(lo+(hi-lo)*j/n),...at(lo+(hi-lo)*(j+1)/n)])
}
function free(x,y,z){
 const p=trailSurface(x,z,y)
 return p&&Math.hypot(p.x-x,p.z-z)<.04
}
assert.ok(doors>7)
// Sample both directions of the ride. Include cable supports, trunks,
// branches and buildings even where no walking surface exists.
for(const side of [-1,1]){
 const id=side===1?300:301
 const at=d=>{const [x,y,z]=SKYFARI.sample(d,side);return [x,y-2.8,z]}
 for(let d=2;d<SKYFARI.total-2;d+=.5){
  lines.push([id,d,...at(d),...at(Math.min(d+.5,SKYFARI.total-2))])
 }
}
scan(T,scene,parts,lines,ACTORS,free)
// Both bent leaf cards, allowing for motion in the shader. Also check
// the space between each lift threshold and its waiting position.
const offenders={}
let seen=0
function canopyClear(candidates,id,x,h,z){
  seen++
  for(const [X,Y,Z,W,Hh] of candidates) {
   if(Math.abs(x-X)>W*.52+.05||Math.abs(z-Z)>W*.52+.05||Math.abs(h-Y)>Hh*.5+.03)continue
   const v=(h-Y)/Hh,a=X*2.17+Z*.9,c=C(a),d=S(a),u=(x-X)*c-(z-Z)*d,w=(x-X)*d+(z-Z)*c
   const inside=(s,b)=>Math.abs(s)<W*.50+.1&&Math.abs(b-W*(.135-.49*(s/W)**2-.31*v*v))<.39
   if(inside(u,w)||inside(-w,u)){
    offenders[id]=(offenders[id]||0)+1;break
   }
  }
}
for(const s of segments){
 if(ZooPaths.exterior(s.id))continue
 const candidates=patches.filter(([x,y,z,w])=>x>s.minX-w*.53-.2&&x<s.maxX+w*.53+.2&&
   z>s.minZ-w*.53-.2&&z<s.maxZ+w*.53+.2)
 for(let i=0,n=Math.ceil(s.l/1.1);i<=n;i++){
   canopyClear(candidates,s.id,s.x+i/n*s.a,surfaceY(s,i/n)+1.65,s.z+i/n*s.b)
 }
}
for(const [id,d,x,y,z] of lines)if(id>=300){
 for(const [X,Y,Z,w,h] of patches){
  if(Math.abs(x-X)>.54*w+1||Y-h/2>y+3.02||Y+h/2<y-.23)continue
  assert.ok(Math.hypot(x-X,z-Z)>.54*w+1,'Tree inside Skyfari at '+[id,d,X,Z])
 }
}
for(const stop of ZooTreetops.lift.stops)for(const out of [0,.28,.61,.91,1.15]){
 const [x,z]=ZooTreetops.landing(0,out,stop.side)
 canopyClear(patches,'lift '+stop.number,x,stop.y+1.65,z)
}
assert.ok(seen>11000)
assert.deepEqual(offenders,{},'Foliage across visitor eye level')
console.log(doors+' door approaches and '+seen+' foliage samples clear')
`)
vm.runInNewContext(program.join('\n;\n'),context,{timeout:180000})
