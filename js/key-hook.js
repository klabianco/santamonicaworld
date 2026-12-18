// Discover individual keys on the wall rack in a furnished visit.
// Each [ring, piece] pair is tracked independently so players take and
// hang back ONE key at a time instead of grabbing all three at once.
export function makeKeyHook(THREE,group,api){
  const rings=[], pendants=[], boards=[];
  for(const mesh of group.children){
    if(!mesh.isMesh || !mesh.visible || mesh.isInstancedMesh) continue;
    const {type,parameters:p}=mesh.geometry;
    if(type==='TorusGeometry' && p.radius<.05 && mesh.position.y<2) rings.push(mesh);
    if(type!=='BoxGeometry') continue;
    if(p.width<.055 && p.depth<.02 && p.height>.04 && p.height<.65) pendants.push(mesh);
    if(p.width>.12 && p.width<.5 && p.height>.15 && p.height<.55 && p.depth<.06) boards.push(mesh);
  }
  const pairs=[];
  for(const ring of rings){
    const p=ring.position;
    const piece=pendants.find(m=>{
      const q=m.position, gap=Math.abs(p.y-q.y)-m.geometry.parameters.height/2;
      return Math.abs(p.x-q.x)<.012 && Math.abs(p.z-q.z)<.012 && gap>=0 && gap<.055;
    });
    if(piece) pairs.push([ring,piece]);
  }
  let sets=null, side=0;
  for(const board of boards){
    const p=board.position,{width,height}=board.geometry.parameters;
    const matched=pairs.filter(([ring,piece])=>{
      const q=ring.position;
      return Math.abs(q.x-p.x)<width/2 && Math.abs(q.z-p.z)<.08 &&
        Math.abs(q.y-p.y)<height/2+piece.geometry.parameters.height+.03;
    });
    if(matched.length<2) continue;
    sets=matched.sort((a,b)=>a[0].position.x-b[0].position.x);
    side=Math.sign(sets[0][0].position.z-p.z);
    break;
  }
  if(!sets || !side) return null;

  const keyNames=['House key','Car key','Spare key'];
  const slots=sets.map((pair,idx)=>{
    const box=new THREE.Box3();
    for(const mesh of pair){
      mesh.userData.noBatch=true;
      mesh.updateMatrix();
      if(!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      box.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix));
    }
    const center=box.getCenter(new THREE.Vector3());
    return {
      index:idx,
      name:keyNames[idx] || ('Key #'+(idx+1)),
      meshes:pair,
      center,
      point:group.localToWorld(center.clone()),
      box:box.clone().expandByScalar(.016),
      taken:false
    };
  });

  const allMeshes=slots.flatMap(s=>s.meshes);
  const extents=new THREE.Box3();
  for(const s of slots) extents.union(s.box);
  const center=extents.getCenter(new THREE.Vector3());
  const point=group.localToWorld(center.clone());
  const inverse=group.matrixWorld.clone().invert();
  const rackBox=extents.clone().expandByScalar(.014);

  function syncVis(){
    for(const s of slots) for(const m of s.meshes) m.visible=!s.taken;
  }
  function restore(value){
    if(Array.isArray(value)){
      const set=new Set(value);
      for(const s of slots) s.taken=set.has(s.index);
    } else if(typeof value==='number'){
      for(const s of slots) s.taken=s.index<value;
    } else {
      const one=value===true;
      for(const s of slots) s.taken=one && s.index===0;
    }
    syncVis();
  }
  function makeAction(slot,hangingBack){
    return {
      id:'keys-'+slot.index,
      point:slot.point,
      label:()=>hangingBack ? ('🔑 Hang up '+slot.name) : ('🔑 Take '+slot.name),
      go(){
        if(hangingBack){
          if(!slot.taken) return false;
          if(api.returnKeys?.call(api,hook,slot.name,slots.filter(s=>s.taken).length-1)===false) return false;
          slot.taken=false;
          syncVis();
          return true;
        }
        if(slot.taken) return false;
        if(api.takeKeys?.call(api,hook,slot.name,slots.filter(s=>s.taken).length+1)===false) return false;
        slot.taken=true;
        syncVis();
        return true;
      }
    };
  }

  const hook={
    meshes:allMeshes,
    slots,
    point,
    restore,
    putBack(){ for(const s of slots) s.taken=false; syncVis(); },
    snapshot:()=>slots.filter(s=>s.taken).map(s=>s.index),
    get taken(){ return slots.some(s=>s.taken); },
    select(d,w,level,heading,ray){
      const x=center.x-d, z=center.z-w, range=Math.hypot(x,z);
      if(level!==1 || z*side>=0 || range>1.55) return null;
      if(ray){
        const local=ray.clone().applyMatrix4(inverse);
        if(local.direction.z*side>=0) return null;
        // Prefer the exact single key aimed at by the ray!
        let bestSlot=null, bestDist=Infinity;
        for(const s of slots){
          const hit=local.intersectBox(s.box,new THREE.Vector3());
          if(hit){
            const dist=hit.distanceTo(local.origin);
            if(dist<bestDist){ bestDist=dist; bestSlot=s; }
          }
        }
        if(bestSlot) return makeAction(bestSlot,bestSlot.taken);
        if(!local.intersectsBox(rackBox)) return null;
      } else {
        const forward=new THREE.Vector3(Math.cos(heading),0,Math.sin(heading)).transformDirection(inverse);
        if(forward.x*x+forward.z*z<=range*.76) return null;
      }
      // Proximity fallback: take ONE hanging key (first available), or hang back ONE taken key.
      const nextAvailable=slots.find(s=>!s.taken);
      if(nextAvailable) return makeAction(nextAvailable,false);
      const nextTaken=slots.find(s=>s.taken);
      return nextTaken ? makeAction(nextTaken,true) : null;
    }
  };
  return hook;
}
