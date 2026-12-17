// Discover the hardware only in the furnished group for this visit.
// A ring touches one pendant (key, fob or lanyard) at an end. Require
// several on the same board to avoid picking up knobs or lamp fittings.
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
  let meshes,side;
  for(const board of boards){
    const p=board.position,{width,height}=board.geometry.parameters;
    const sets=pairs.filter(([ring,piece])=>{
      const q=ring.position;
      return Math.abs(q.x-p.x)<width/2 && Math.abs(q.z-p.z)<.08 &&
        Math.abs(q.y-p.y)<height/2+piece.geometry.parameters.height+.03;
    });
    if(sets.length<2) continue;
    meshes=[...new Set(sets.flat())];
    side=Math.sign(sets[0][0].position.z-p.z);
    break;
  }
  if(!meshes || !side) return null;
  const extents=new THREE.Box3();
  for(const mesh of meshes){
    mesh.userData.noBatch=true;
    mesh.updateMatrix();
    if(!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    extents.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix));
  }
  const center=extents.getCenter(new THREE.Vector3());
  const point=group.localToWorld(center.clone()),inverse=group.matrixWorld.clone().invert();
  const taps=extents.clone().expandByScalar(.08);
  let taken=false;
  function restore(value){
    taken=value===true;
    for(const mesh of meshes) mesh.visible=!taken;
  }
  const action={
    id:'keys',point,
    label:()=>taken?'🔑 Hang up keys':'🔑 Take keys',
    go(){
      const next=!taken;
      const callback=next?api.takeKeys:api.returnKeys;
      if(callback?.call(api,hook)===false) return false;
      restore(next);
      return true;
    }
  };
  const hook={
    meshes,point,restore,putBack:()=>restore(false),snapshot:()=>taken,get taken(){return taken;},
    select(d,w,level,heading,ray){
      const x=center.x-d,z=center.z-w,range=Math.hypot(x,z);
      if(level!==1 || z*side>=0 || range>1.55) return null;
      if(ray){
        const local=ray.clone().applyMatrix4(inverse);
        return local.direction.z*side<0 && local.intersectsBox(taps)?action:null;
      }
      const forward=new THREE.Vector3(Math.cos(heading),0,Math.sin(heading)).transformDirection(inverse);
      return forward.x*x+forward.z*z>range*.76?action:null;
    }
  };
  return hook;
}
