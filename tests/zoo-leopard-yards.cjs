// The leopards' yards: soil, grass and shrubs stay inside the fences, off the path, and the cats walk round the shrubs.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm')
const at=program.findIndex(q=>q.includes('S=Math.sin,cpu=true'));program[at]='let cpu=true;'+program[at].replace('S=Math.sin,cpu=true','S=Math.sin')
const seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 const plant=leopardPlants;let shrubs=[];leopardPlants=(...a)=>{cpu=false;const s=plant(...a);cpu=true;shrubs.push(s);return s}
 dropActors([...ACTORS]);const out=[]
 for(const [n,snow] of [[54,false],[55,true]]){
  const yard=data.blocks[n][0],before=new Set(scene.children);tileActors=[];YARD_SOLIDS.length=0;shrubs=[]
  leopardCage([yard],snow);parts=[]
  const S=shrubs[0],cats=[...ACTORS],beds=scene.children.filter(o=>!before.has(o)&&o.userData.yardPlants);assert.ok(S.length>=3,'shrubs '+S.length);assert.equal(cats.length,2);assert.equal(beds.length,snow?4:2)
  let grass=0,far=0,path=9;const M=new T.Matrix4(),v=new V()
  for(const m of beds)for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);v.setFromMatrixPosition(M);assert.ok(Number.isFinite(v.lengthSq()));if(!inside(v.x,v.z,yard))far++;path=Math.min(path,nearest(v.x,v.z).d);if(m===beds[0]){grass++;assert.ok(Math.abs(v.y-H(v.x,v.z))<.03)}}
  let near=9,walked=0;const last=cats.map(a=>a.g.position.clone())
  for(let i=0;i<60*60*15;i++)cats.forEach((a,j)=>{a.brain(a,i/60,1/60);const p=a.g.position;if(p.y-H(p.x,p.z)<.1){for(const [x,z,r] of S)near=Math.min(near,Math.hypot(p.x-x,p.z-z)-r);walked+=Math.min(.1,p.distanceTo(last[j]))}last[j].copy(p)})
  out.push([snow?'snow':'amur','shrubs',S.length,'tufts',grass,'outside',far,'to path',path.toFixed(2),'cat to shrub',near.toFixed(2),'walked',walked.toFixed(0)].join(' '))
  assert.equal(far,0);assert.ok(path>1.55,'path '+path);assert.ok(near>.05,'through a shrub '+near);assert.ok(walked>60,'stuck')
  const props=tileActors;dropActors(props);tileActors=null;assert.equal(scene.children.filter(o=>o.userData.yardPlants&&!before.has(o)).length,0,'plants left behind')
 }
 console.log('seed',${seed},out.join(' | '));Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
