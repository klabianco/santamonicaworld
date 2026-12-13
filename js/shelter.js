// Bake soft contact and indirect light onto large architectural surfaces.
// All inputs live in the current scene. No saved geometry, new render pass,
// texture atlas or per-frame work. The existing staging queue slices the job.
export function* shadeRoom(T,root,lightweight=false){
  root.updateMatrixWorld(true);
  const inverse=root.matrixWorld.clone().invert(), cells=new Map(), lights=[], faces=[];
  const local=new T.Matrix4(), bounds=new T.Box3(), size=new T.Vector3(), p=new T.Vector3();
  const source=new T.Box3(), stack=[root], span=2;
  const unit=new T.BoxGeometry().attributes;
  function plainBox(g,w,h,d){
    const {position,uv,normal}=g.attributes;
    if(!uv || !normal || position.count!==24) return false;
    for(let i=0;i<24;i++){
      if(uv.getX(i)!==unit.uv.getX(i) || uv.getY(i)!==unit.uv.getY(i) ||
         normal.getX(i)!==unit.normal.getX(i) || normal.getY(i)!==unit.normal.getY(i) ||
         normal.getZ(i)!==unit.normal.getZ(i) ||
         Math.abs(position.getX(i)-w*unit.position.getX(i))>1e-5 ||
         Math.abs(position.getY(i)-h*unit.position.getY(i))>1e-5 ||
         Math.abs(position.getZ(i)-d*unit.position.getZ(i))>1e-5) return false;
    }
    return true;
  }
  function visit(box,margin,fn){
    for(let i=Math.floor((box.min.x-margin)/span);i<=Math.floor((box.max.x+margin)/span);i++)
      for(let j=Math.floor((box.min.z-margin)/span);j<=Math.floor((box.max.z+margin)/span);j++)
        fn(i+','+j);
  }
  let n=0;
  while(stack.length){
    if(++n%160===0) yield;
    const obj=stack.pop();
    if(!obj.visible || obj.isSkinnedMesh || obj.isInstancedMesh ||
       obj.userData.noBatch || /door|drawer|swing|slider/i.test(obj.name)) continue;
    stack.push(...obj.children);
    const g=obj.geometry, m=obj.material;
    if(obj.isPointLight){
      p.setFromMatrixPosition(obj.matrixWorld).applyMatrix4(inverse);
      lights.push({p:p.clone(),power:Math.min(1,obj.intensity/3.8)});
      // Warm white light from the existing bulbs, with tighter falloff
      // so it does not wash out the next room.
      obj.color.lerp(new T.Color(0xffce91),.73);
      obj.distance=Math.min(obj.distance,6);
      continue;
    }
    if(!obj.isMesh || !m?.isMeshStandardMaterial || m.transparent || !g?.attributes.position ||
       g.attributes.color || g.attributes.position.count>2000) continue;
    local.multiplyMatrices(inverse,obj.matrixWorld);
    if(!g.boundingBox) g.computeBoundingBox();
    bounds.copy(g.boundingBox).applyMatrix4(local);
    bounds.getSize(size);
    const area=size.x*size.y+size.y*size.z+size.z*size.x;
    if(!Number.isFinite(area) || area<.055 || Math.max(size.x,size.y,size.z)>30) continue;
    const item={obj,box:bounds.clone()};
    // Moving leaves/drawers should never leave a painted shadow after use.
    item.strength=Math.min(1,area*2.1)*Math.min(1,Math.min(size.x,size.y,size.z)*22);
    if(item.strength>.1) visit(bounds,0,key=>{
      if(!cells.has(key)) cells.set(key,[]);
      cells.get(key).push(item);
    });
    if(area<(lightweight ? .55 : .24) || g.type!=='BoxGeometry' ||
       m.emissiveIntensity>1 || m.userData.detail || m.onBeforeCompile!==T.Material.prototype.onBeforeCompile) continue;
    // Only subdivide unmodified boxes. Preserve authored UVs, custom outlines
    // and the identity of all handles used for interactions and collisions.
    const {width:w,height:h,depth:d}=g.parameters;
    if(!(w>0 && h>0 && d>0)) continue;
    source.setFromCenterAndSize(p.set(0,0,0),size.set(w,h,d));
    if(source.min.distanceTo(g.boundingBox.min)>1e-5 ||
       source.max.distanceTo(g.boundingBox.max)>1e-5) continue;
    if(!plainBox(g,w,h,d)) continue;
    item.matrix=local.clone();
    item.area=area;
    faces.push(item);
  }

  const normal=new T.Vector3(), basis=new T.Matrix3(), nearby=new Set(), materials=new Map();
  const step=lightweight ? .26 : .175;
  let remaining=lightweight?30000:78000;
  for(const {obj,box,matrix,area} of faces.sort((a,b)=>b.area-a.area)){
    if(remaining<100) break;
    const {width:w,height:h,depth:d}=obj.geometry.parameters;
    const pieces=x=>Math.min(52,Math.ceil(x/step));
    const gx=pieces(w),gy=pieces(h),gz=pieces(d);
    if(2*((gx+1)*(gy+1)+(gx+1)*(gz+1)+(gy+1)*(gz+1))>remaining) continue;
    const geo=new T.BoxGeometry(w,h,d,gx,gy,gz);
    const a=geo.attributes.position, ns=geo.attributes.normal, rgb=new Float32Array(a.count*3);
    remaining-=a.count;
    basis.getNormalMatrix(matrix);
    nearby.clear();
    visit(box,.65,key=>{
      for(const b of cells.get(key)||[]){
        if(b.obj!==obj && b.box.min.y<box.max.y+.65 && b.box.max.y>box.min.y-.65) nearby.add(b);
      }
    });
    // Find surfaces jutting out of the front of the receiver, such as a
    // cupboard above a backsplash. Coplanar adjoining panels cast no shade.
    const face=new T.Vector3();
    let casters=[];
    for(let i=0;i<a.count;i++){
      if((i&511)===511)yield;
      p.fromBufferAttribute(a,i).applyMatrix4(matrix);
      if(ns.getX(i)!==face.x || ns.getY(i)!==face.y || ns.getZ(i)!==face.z){
        face.fromBufferAttribute(ns,i);
        normal.copy(face).applyNormalMatrix(basis);
        casters=[];
        for(const {box:{min,max},strength} of nearby){
          const reach=normal.x*((normal.x<0?min.x:max.x)-p.x)
            +normal.y*((normal.y<0?min.y:max.y)-p.y)+normal.z*((normal.z<0?min.z:max.z)-p.z);
          if(reach>.008)casters.push({min,max,k:strength*Math.min(1,reach*8)});
        }
      }
      let shade=0;
      for(const {min,max,k} of casters){
        const x=Math.max(0,min.x-p.x,p.x-max.x);
        if(x>.65)continue;
        const z=Math.max(0,min.z-p.z,p.z-max.z);
        if(z>.65)continue;
        const y=Math.max(0,min.y-p.y,p.y-max.y);
        const d2=x*x+y*y+z*z;
        shade=Math.max(shade,k*Math.max(0,1-d2*2.4)/(1+20*d2));
      }
      let bounce=0;
      for(const light of lights){
        const r2=p.distanceToSquared(light.p);
        bounce=Math.max(bounce,light.power*Math.max(0,1-r2/15));
      }
      // Wooden floors and warm lights lift the upper portion of painted
      // walls. Keep a cooler daylight component nearer the baseboard.
      const high=Math.min(1,Math.max(0,(p.y-box.min.y)/Math.max(.5,box.max.y-box.min.y)));
      const wall=Math.abs(normal.y)<.1 && box.max.y-box.min.y>1.85;
      const warmth=wall ? .19*high : 0;
      const ambient=(1-.67*shade)*(.77+.24*bounce);
      rgb[i*3]=ambient*(.96+.25*bounce+warmth);
      rgb[i*3+1]=ambient*(1+.032*bounce);
      rgb[i*3+2]=ambient*(1.11-.22*bounce-warmth);
    }
    geo.setAttribute('color',new T.BufferAttribute(rgb,3));
    const m=obj.material;
    if(!materials.has(m)){
      const painted=m.clone();
      // The original paint simulates reflected light with a constant glow.
      // It otherwise fills every contact shadow, even behind the cupboards.
      painted.emissiveIntensity*=.54;
      painted.vertexColors=true;
      materials.set(m,painted);
    }
    obj.geometry=geo;
    obj.material=materials.get(m);
    if(area>1) yield;
  }
}
