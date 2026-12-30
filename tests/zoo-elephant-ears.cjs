// The elephant ears by the hippo pool: a thick bank along the stone edge, every leaf clear of the water, nothing over the
// visitors' path or across the wire deck, and the same planting each time the tile returns.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm')
program.push(`{
 tileActors=[];parts=[];const [pool,lvl]=data.water[2],plants=earPlants(),again=earPlants(),before=new Set(scene.children)
 assert.deepEqual(plants,again,'the same planting each time')
 eval('('+elephantEars.toString().replace('if(cpu)return','')+')')()
 const [leaf,stem]=scene.children.filter(o=>!before.has(o)&&o.isInstancedMesh),p=leaf.geometry.attributes.position,m=new T.Matrix4(),v=new V()
 const r={plants:plants.length,leaves:leaf.count,low:9,over:0,ground:9,path:9,top:0,triangles:leaf.count*leaf.geometry.index.count/3}
 const edge=(x,z)=>Math.min(...pool.map(([a,b],i)=>{const [c,d]=pool[(i+1)%pool.length],u=c-a,w=d-b,k=Math.max(0,Math.min(1,((x-a)*u+(z-b)*w)/(u*u+w*w||1)));return Math.hypot(a+u*k-x,b+w*k-z)}))
 const paths=data.paths.filter(([n])=>n==='Hippo Trail'),off=(x,z)=>Math.min(...paths.flatMap(([,w,,l])=>l.slice(1).map(([c,d],i)=>{const [a,b]=l[i],u=c-a,q=d-b,k=Math.max(0,Math.min(1,((x-a)*u+(z-b)*q)/(u*u+q*q||1)));return Math.hypot(a+u*k-x,b+q*k-z)-w/2})))
 for(let i=0;i<leaf.count;i++){leaf.getMatrixAt(i,m);for(let j=0;j<p.count;j++){v.fromBufferAttribute(p,j).applyMatrix4(m);r.low=Math.min(r.low,v.y-lvl);r.ground=Math.min(r.ground,v.y-H(v.x,v.z));r.top=Math.max(r.top,v.y-lvl);r.path=Math.min(r.path,off(v.x,v.z));if(inside(v.x,v.z,pool))r.over=Math.max(r.over,edge(v.x,v.z))}}
 console.log(JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(3):x))
 assert.ok(r.plants>40&&r.plants<140,'a thick bank');assert.ok(r.low>.02,'leaves clear of the water, also as they sway')
 assert.ok(r.ground>-.12,'leaves above the ground');assert.ok(r.path>.1,'the path stays open');assert.ok(r.over<1.4,'the pool stays open');assert.ok(r.top<3.4,'no taller than the real ones')
 assert.ok(r.triangles<40000,'light enough');assert.equal(tileActors.length,2,'they leave with the tile')
 dropActors(tileActors);tileActors=null
}`)
vm.runInNewContext(program.join('\n'),context)
