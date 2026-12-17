// Sectional overhead door. X is depth into the garage and Z runs along the
// opening. The caller supplies a jamb, a material and the authorised floor.
export function createGarageDoor(THREE,root,{d,w,width,height,material,camera,locked,rideDepth=0,seconds=2.6}){
  const group=new THREE.Group();
  group.name='garage-door';
  group.position.set(d,0,w);
  root.add(group);
  const parts=4, span=height/parts, radius=.19, arc=radius*Math.PI/2;
  const panels=[];
  for(let i=0;i<parts;i++){
    const geo=new THREE.BoxGeometry(.044,span,width);
    // Keep the original four rows of the door texture in order. Pin the
    // narrow edges to the border instead of repeating the window artwork.
    const {uv,position,normal}=geo.attributes;
    for(let j=0;j<uv.count;j++){
      const side=normal.getX(j);
      uv.setXY(j,side ? .5-side*position.getZ(j)/width : .002,(uv.getY(j)+i)/parts);
    }
    // BoxGeometry's first face is +X, looking back into the garage.
    geo.clearGroups();
    geo.addGroup(0,6,1);
    geo.addGroup(6,30,0);
    const mesh=new THREE.Mesh(geo,material);
    mesh.name='garage-panel-'+i;
    mesh.userData.noBatch=mesh.userData.noCollide=true;
    mesh.castShadow=mesh.receiveShadow=true;
    group.add(mesh);
    panels.push(mesh);
  }
  const bounds=[], point=new THREE.Vector3();
  let progress=0,open=false,grid=null,blocked=false,linkage=null;
  const cells=[];

  // The rollers follow a straight run, a quarter turn and a horizontal
  // rail under the slab. Pull the closed face in behind the lintel first.
  function track(s){
    if(s<=height) return [0,s];
    const bend=Math.min(arc,s-height)/radius;
    return [radius*(1-Math.cos(bend))+Math.max(0,s-height-arc),height+radius*Math.sin(bend)];
  }
  function pose(){
    const k=progress*progress*(3-2*progress);
    const offset=.22*Math.min(1,k/.08);
    let s=Math.max(0,(k-.08)/.92)*(height+arc);
    let [x,y]=track(s);
    for(const mesh of panels){
      // Locate the next hinge by chord length so the panels stay rigid
      // and the two edges touching each hinge never drift apart.
      let next=s+span;
      if(s<height+arc && next>height){
        let lo=next,hi=next+arc;
        for(let i=0;i<14;i++){
          const mid=(lo+hi)/2,[u,v]=track(mid);
          if(Math.hypot(u-x,v-y)<span) lo=mid; else hi=mid;
        }
        next=hi;
      }
      const [u,v]=track(next);
      mesh.position.set(offset+(x+u)/2,(y+v)/2,0);
      mesh.rotation.z=-Math.atan2(u-x,v-y);
      x=u;y=v;s=next;
    }
    linkage?.(offset+x,k);
    group.updateWorldMatrix(true,true);
    point.set(panels[0].position.x,Math.max(1,panels[0].position.y),0).applyMatrix4(group.matrixWorld);
    // Open visits concatenate the camera arrays. Update these four entries
    // in place so both shallow copies follow the door throughout its travel.
    if(camera) camera.build(THREE,group).forEach((box,i)=>{
      if(bounds[i]) Object.assign(bounds[i],box);
      else bounds.push(box);
    });
  }

  // The floor grid is a copy for this visit. Preserve heights belonging to
  // the jambs and any furnishings when clearing the lower edge of the door.
  function block(value){
    if(!grid || value===blocked) return;
    for(const [index,base] of cells) grid.top[index]=value ? Math.max(height,base) : base;
    blocked=value;
  }
  // The inward finish belongs to the current visit. Keep it on the
  // original hidden mesh for disposal and release our references on lock.
  function interior(mesh,cameraBounds){
    // The door arm connects the upper hinge to a trolley. Follow the
    // rail back and gather the red pull cord clear of the rider's head.
    function connect(){
      const parts=mesh.parent?.children.filter(o=>{
        const b=o.geometry?.parameters,p=o.position;
        return o.geometry?.type==='BoxGeometry' && Math.abs(p.z-w)<.035 &&
          p.x>d && p.x<d+.7 && p.y>height-.55 && p.y<height+.3 &&
          b.depth<.14 && b.width<.36;
      }) || [];
      const cord=parts.find(o=>o.geometry.parameters.height>.38);
      const arm=parts.find(o=>o.geometry.parameters.height>.2 && o!==cord);
      const handle=parts.find(o=>o.position.y<height-.25);
      const car=parts.find(o=>o.position.y>height+.1);
      if(new Set([car,arm,cord,handle].filter(Boolean)).size!==4) return;
      const moving=[car,arm,cord,handle];
      const [start,bar,line,pull]=moving.map(o=>o.position.clone());
      for(const o of moving){
        o.userData.noBatch=o.userData.noCollide=true;
        // The static camera survey otherwise leaves an invisible obstacle
        // at the spring. A thin moving release should not shorten the boom.
        const p=o.getWorldPosition(new THREE.Vector3());
        const i=cameraBounds?.findIndex(b=>Math.hypot(b.x-p.x,b.y-p.y,b.z-p.z)<.001);
        if(i>=0) cameraBounds.splice(i,1);
      }
      const length=cord.geometry.parameters.height;
      return (travel,k)=>{
        travel-=k*(bar.x-d-arm.geometry.parameters.height/2);
        car.position.x=start.x+travel;
        arm.position.x=bar.x+travel;
        arm.position.y=bar.y+(start.y-bar.y)*k;
        arm.rotation.z=-k*Math.PI/2;
        cord.position.x=line.x+travel;
        cord.scale.y=1-.8*k;
        cord.position.y=line.y+length*.4*k;
        handle.position.x=pull.x+travel;
        handle.position.y=pull.y+length*.8*k;
      };
    }
    if(!grid || locked() || !mesh?.material) return;
    linkage=connect();
    mesh.visible=false;
    for(const panel of panels) panel.material=[material,mesh.material];
  }
  function reset(){
    linkage?.(0,0);linkage=null;
    for(const panel of panels) panel.material=material;
    block(false);
    grid=null;cells.length=0;progress=0;open=false;
    pose();
  }
  function bind(floor){
    if(locked() || !floor) return false;
    reset();
    grid=floor;
    const {off,cell,m,n,top}=grid;
    for(let i=0;i<n;i++){
      if(Math.abs((i+.5)*cell-off-d)>.19) continue;
      // Some furnished floors include the closed panel as a solid strip.
      // Remove only a full-width panel inside the clear opening. Keep
      // isolated obstacles, the side jambs and the original sill height.
      const half=width/2-.14;
      const spans=Math.floor(half/cell);
      const mid=i*m+Math.floor(w/cell);
      const panel=spans>0 && top.subarray(mid-spans,mid+spans+1).every(h=>h>=height-.1);
      for(let j=0;j<m;j++){
        const offset=Math.abs((j+.5)*cell-w);
        if(offset>width/2)continue;
        const index=i*m+j;
        cells.push([index,panel && offset<half ? 0 : top[index]]);
      }
    }
    block(true);
    return true;
  }
  const occupied=(depth,along)=>Math.abs(depth-d)<1.1 && Math.abs(along-w)<width/2+.3;
  function toggle(depth,along){
    if(!grid || locked() || (open && occupied(depth,along))) return false;
    open=!open;
    if(!open) block(true);
    return true;
  }
  function tick(dt,depth,along){
    if(!grid) return;
    if(locked()) return reset();
    if(!open && progress>0 && occupied(depth,along)) open=true;
    const t=Math.max(0,Math.min(1,progress+(open?dt:-dt)/seconds));
    if(t!==progress){progress=t;pose();}
    block(!open || progress<1);
  }
  function restore(state){
    if(!grid || locked() || !Number.isFinite(state?.progress)) return;
    open=!!state.open;
    progress=Math.min(1,Math.max(0,state.progress));
    pose();
    block(!open || progress<1);
  }
  pose();
  return {point,bounds,bind,interior,toggle,tick,reset,restore,snapshot:()=>({progress,open}),
    canRide(depth,along){
      if(!rideDepth || Math.abs(along-w)>width/2-.32 || depth>rideDepth)return false;
      if(depth<d-.54)return true;
      return !!grid && !locked() && (!blocked || depth>d+.54);
    },
    get open(){return open;}, get progress(){return progress;},
    get passable(){return !!grid && !locked() && !blocked;}};
}

// Visits already open when the moving door shipped can still have the
// old six-metre facade in the street index. Match that exact wall only.
// The index outlives room revisions, so always read the current entry.
export function syncGarageWall(room){
  const pk=room.pk;
  if(!pk?.solids || !room.homeGroup?.entry?.garage)return;
  const x=room.ox+.1*room.nx+7*room.ux, y=room.oy+.1*room.ny+7*room.uy;
  const cell=pk.solids.get(Math.floor(x/12)+','+Math.floor(y/12));
  for(const c of cell || []){
    if(c.kind!=='obb' || 'active' in c || Math.hypot(c.cx-x,c.cy-y)>.001 ||
       Math.abs(c.lx0+3)>.001 || Math.abs(c.lx1-3)>.001 ||
       c.lz0!==-.01 || c.lz1!==.01 || Math.abs(c.z0-room.floor+.25)>.001 ||
       Math.abs(Math.cos(c.ry)*room.ux+Math.sin(c.ry)*room.uy)<.9999)continue;
    const id=room.id;
    Object.defineProperty(c,'active',{get(){
      const current=pk.rooms.find(r=>r.id===id);
      return !current?.homeGroup?.entry?.garage?.passable;
    }});
  }
}
