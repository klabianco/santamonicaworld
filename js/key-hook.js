// Discover individual keys on the wall rack in a furnished visit.
// Each key slot is tracked independently so players take and hang back
// ONE key at a time instead of grabbing all three at once, while never
// stealing crosshair/proximity aiming from the adjacent foyer light switch.
export function makeKeyHook(THREE,group,api){
  group.updateMatrixWorld(true);
  const rings=[], pendants=[], boards=[];
  for(const mesh of group.children){
    if(!mesh.isMesh || !mesh.visible || mesh.isInstancedMesh) continue;
    const {type,parameters:p}=mesh.geometry;
    if(type==='TorusGeometry' && p.radius<.05 && mesh.position.y<2) rings.push(mesh);
    if(type!=='BoxGeometry') continue;
    if(p.width<.065 && p.depth<.03 && p.height>.035 && p.height<.68 && mesh.position.y<2) pendants.push(mesh);
    if(p.width>.12 && p.width<.5 && p.height>.15 && p.height<.55 && p.depth<.06) boards.push(mesh);
  }
  const claimedPendants=new Set();
  const pairs=[];
  for(const ring of rings){
    const p=ring.position;
    const matchedPieces=pendants.filter(m=>{
      if(claimedPendants.has(m)) return false;
      const q=m.position, gap=Math.abs(p.y-q.y)-m.geometry.parameters.height/2;
      return Math.abs(p.x-q.x)<.016 && Math.abs(p.z-q.z)<.016 && gap>=-.015 && gap<.055;
    });
    if(matchedPieces.length){
      for(const m of matchedPieces) claimedPendants.add(m);
      pairs.push([ring,...matchedPieces]);
    }
  }
  let sets=null, side=0, matchedBoard=null;
  for(const board of boards){
    const p=board.position,{width,height}=board.geometry.parameters;
    const matched=pairs.filter(groupMeshes=>{
      const q=groupMeshes[0].position;
      const maxH=Math.max(...groupMeshes.slice(1).map(m=>m.geometry.parameters.height));
      return Math.abs(q.x-p.x)<width/2+.02 && Math.abs(q.z-p.z)<.08 &&
        Math.abs(q.y-p.y)<height/2+maxH+.05;
    });
    if(matched.length<2) continue;
    sets=matched.sort((a,b)=>a[0].position.x-b[0].position.x);
    side=Math.sign(sets[0][0].position.z-p.z) || Math.sign(sets[0][1].position.z-p.z);
    matchedBoard=board;
    break;
  }
  if(!sets || !side || !matchedBoard) return null;

  // Guard the adjacent foyer light switch (known real placement d=3.01, w=3.83, h=1.18
  // plus any live switch plate/group mounted near the wooden peg board).
  const switchPositions=[];
  const addSwitchPos=v=>{
    if(!switchPositions.some(s=>s.distanceTo(v)<.05)) switchPositions.push(v);
  };
  const bp=matchedBoard.position;
  const knownFoyerSwitch=new THREE.Vector3(3.01,1.18,3.83);
  if(Math.hypot(knownFoyerSwitch.x-bp.x,knownFoyerSwitch.z-bp.z)<.65) addSwitchPos(knownFoyerSwitch);
  for(const obj of group.children){
    if(!obj.visible || obj===matchedBoard) continue;
    const op=obj.position;
    if(op.y<.98 || op.y>1.32 || Math.abs(op.x-bp.x)>.45 || Math.abs(op.z-bp.z)>.12) continue;
    if(obj.isGroup && obj.children.length>=1){
      addSwitchPos(op.clone());
    } else if(obj.isMesh && !obj.isInstancedMesh && obj.geometry?.type==='BoxGeometry'){
      const pr=obj.geometry.parameters;
      const dims=[pr.width,pr.height,pr.depth].sort((a,b)=>a-b);
      if(dims[0]>=.006 && dims[0]<=.032 && dims[1]>=.055 && dims[1]<=.12 && pr.height>=.10 && pr.height<=.17){
        addSwitchPos(op.clone());
      }
    }
  }
  const switchGuardBoxes=switchPositions.map(sp=>new THREE.Box3(
    new THREE.Vector3(sp.x-.052,sp.y-.070,sp.z-.052),
    new THREE.Vector3(sp.x+.052,sp.y+.070,sp.z+.052)
  ));
  const inSwitchGuard=pt=>switchGuardBoxes.some(b=>b.containsPoint(pt));

  // Include any small secondary dangling meshes (e.g. fob/keys at the bottom of the green lanyard)
  // strictly below the wooden board so taking that key never leaves orphaned floating parts.
  const claimedMeshes=new Set(sets.flat());
  claimedMeshes.add(matchedBoard);
  const boardMinY=bp.y-matchedBoard.geometry.parameters.height/2;
  const slotBounds=sets.map(list=>{
    const box=new THREE.Box3();
    for(const mesh of list){
      mesh.updateMatrix();
      if(!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      box.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix));
    }
    return box;
  });
  for(const mesh of group.children){
    if(claimedMeshes.has(mesh) || !mesh.isMesh || !mesh.visible || mesh.isInstancedMesh) continue;
    const mp=mesh.position;
    if(mp.y>=boardMinY-.015 || mp.y<.55 || Math.abs(mp.z-bp.z)>.09 || inSwitchGuard(mp)) continue;
    if(!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    const sz=mesh.geometry.boundingBox.getSize(new THREE.Vector3()).multiply(mesh.scale);
    if(Math.max(sz.x,sz.y,sz.z)>.12) continue;
    let owner=-1, bestDx=.028;
    for(let i=0;i<sets.length;i++){
      const sb=slotBounds[i];
      const cx=(sb.min.x+sb.max.x)*.5, cz=(sb.min.z+sb.max.z)*.5;
      const dx=Math.abs(mp.x-cx);
      if(dx<bestDx && Math.abs(mp.z-cz)<.028 && mp.y>=sb.min.y-.09 && mp.y<=sb.max.y+.02){
        bestDx=dx; owner=i;
      }
    }
    if(owner>=0){
      sets[owner].push(mesh);
      claimedMeshes.add(mesh);
    }
  }

  // Ascending local X = right-to-left facing the garage wall in t078/t079:
  // House key (yellow coil + silver key, above switch), Car key (long green lanyard), Spare key (upper-left fob).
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
    const peg=pair[0].position.clone();
    const pegBox=new THREE.Box3(
      new THREE.Vector3(peg.x-.024,peg.y-.028,peg.z-.026),
      new THREE.Vector3(peg.x+.024,peg.y+.028,peg.z+.026)
    );
    const hitBox=box.clone().expandByScalar(.012);
    // Never let a key hit-box bleed down into the foyer light switch plate!
    for(const sw of switchGuardBoxes){
      if(hitBox.min.x<sw.max.x && hitBox.max.x>sw.min.x && hitBox.max.y>sw.max.y+.02){
        hitBox.min.y=Math.max(hitBox.min.y,sw.max.y+.004);
      }
      if(pegBox.min.x<sw.max.x && pegBox.max.x>sw.min.x && pegBox.max.y>sw.max.y+.02){
        pegBox.min.y=Math.max(pegBox.min.y,sw.max.y+.004);
      }
    }
    return {
      index:idx,
      name:keyNames[idx] || ('Key #'+(idx+1)),
      meshes:pair,
      center,
      peg,
      point:group.localToWorld(center.clone()),
      pegPoint:group.localToWorld(peg.clone()),
      box:hitBox,
      pegBox,
      taken:false
    };
  });

  const allMeshes=slots.flatMap(s=>s.meshes);
  const extents=new THREE.Box3();
  for(const s of slots) extents.union(s.box);
  const center=extents.getCenter(new THREE.Vector3());
  const point=group.localToWorld(center.clone());
  const inverse=group.matrixWorld.clone().invert();

  // Board fallback box covers ONLY the wooden peg board (never empty wall space over the switch!).
  matchedBoard.updateMatrix();
  if(!matchedBoard.geometry.boundingBox) matchedBoard.geometry.computeBoundingBox();
  const boardBox=matchedBoard.geometry.boundingBox.clone().applyMatrix4(matchedBoard.matrix);
  boardBox.min.x-=.01; boardBox.max.x+=.01;
  boardBox.min.y-=.01; boardBox.max.y+=.01;
  if(side<0) boardBox.min.z-=.032; else boardBox.max.z+=.032;
  for(const sw of switchGuardBoxes){
    if(boardBox.min.x<sw.max.x && boardBox.max.x>sw.min.x && boardBox.max.y>sw.max.y+.02){
      boardBox.min.y=Math.max(boardBox.min.y,sw.max.y+.005);
    }
  }

  function syncVis(){
    for(const s of slots) for(const m of s.meshes) m.visible=!s.taken;
  }
  function restore(value){
    if(Array.isArray(value)){
      const set=new Set(value);
      for(const s of slots) s.taken=set.has(s.index) || set.has(s.name);
    } else if(typeof value==='number' && Number.isFinite(value)){
      const n=Math.max(0,Math.min(slots.length,Math.floor(value)));
      for(const s of slots) s.taken=s.index<n;
    } else {
      const one=value===true;
      for(const s of slots) s.taken=one && s.index===0;
    }
    syncVis();
  }
  function makeAction(slot,hangingBack){
    return {
      id:'keys-'+slot.index,
      point:hangingBack ? slot.pegPoint : slot.point,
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

  const tmpHit=new THREE.Vector3();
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
        // Never steal crosshair aiming from the adjacent foyer light switch!
        for(const sw of switchGuardBoxes){
          if(local.intersectsBox(sw)) return null;
        }
        // Prefer the exact single key aimed at by the crosshair ray.
        // Taken keys only expose their empty peg box (never an invisible dangling lanyard hitbox).
        let bestSlot=null, bestScore=Infinity;
        for(const s of slots){
          const targetBox=s.taken ? s.pegBox : s.box;
          const hit=local.intersectBox(targetBox,tmpHit);
          if(hit){
            const refX=s.taken ? s.peg.x : s.center.x;
            const refZ=s.taken ? s.peg.z : s.center.z;
            const refY=s.taken ? s.peg.y : Math.max(targetBox.min.y,Math.min(targetBox.max.y,hit.y));
            const dx=hit.x-refX, dy=hit.y-refY, dz=hit.z-refZ;
            const score=dx*dx+dy*dy+dz*dz*.25;
            if(score<bestScore){ bestScore=score; bestSlot=s; }
          }
        }
        if(bestSlot) return makeAction(bestSlot,bestSlot.taken);
        // Aiming at the wooden peg board itself: pick the closest peg/slot on the board.
        const boardHit=local.intersectBox(boardBox,tmpHit);
        if(!boardHit) return null;
        let nearSlot=null, nearDist=Infinity;
        for(const s of slots){
          const dist=Math.hypot(boardHit.x-s.peg.x,(boardHit.y-s.peg.y)*.55);
          if(dist<nearDist){ nearDist=dist; nearSlot=s; }
        }
        return nearSlot ? makeAction(nearSlot,nearSlot.taken) : null;
      } else {
        const forward=new THREE.Vector3(Math.cos(heading),0,Math.sin(heading)).transformDirection(inverse);
        if(forward.x*x+forward.z*z<=range*.76) return null;
        // Yield cleanly to the foyer light switch when standing right in front of & facing it.
        if(Math.abs(forward.z)>.15){
          for(const sp of switchPositions){
            const t=(sp.z-w)/forward.z;
            if(t>0 && t<1.6){
              const aimX=d+forward.x*t;
              if(Math.abs(aimX-sp.x)<.055 && Math.abs(d-sp.x)<.10) return null;
            }
          }
        }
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
