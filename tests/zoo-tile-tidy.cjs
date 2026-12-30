// Nests, food, pools and other loose habitat props must leave the scene with their tile. They used to pile up on every return visit.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm')
program.push(`{
 const meshes=o=>{let n=0;o.traverse(q=>{if(q.isMesh||q.isPoints)n++});return n},left=[]
 for(const [x,z,f] of AREA_HOOKS){
  let had;for(let pass=0;pass<2;pass++){had=new Set(scene.children);parts=[];tileActors=[];f();const list=tileActors;tileActors=null;dropActors(list);parts=[]}
  const n=scene.children.filter(c=>!had.has(c)&&meshes(c)).length;if(n)left.push([x,z,n])
 }
 const total=left.reduce((s,q)=>s+q[2],0);console.log('hooks',AREA_HOOKS.length,'left behind',total,JSON.stringify(left))
 assert.equal(total,0,'Loose props stay behind when their tile unloads')
}`)
vm.runInNewContext(program.join('\n'),context)
