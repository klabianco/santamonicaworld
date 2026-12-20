// One movable seat is one instance and one entry in the shared seat map.
// Keep heavy/fixed benches and built-in booths outside this controller.
export function createLooseSeats(T, seats, api) {
  const key = (x,z) => Math.floor(x/10)+','+Math.floor(z/10);
  const surfaces = new Map();
  const pose = new T.Matrix4();
  // Only cells overlapping the footprint need a floor lookup, even in dense shops.
  function surface(st, add) {
    // A movable chair's side contacts follow the same lifecycle as its seat top.
    st.onSurface?.(add);
    const r=st.loose.radius;
    for(let i=Math.floor(st.x-r);i<=Math.floor(st.x+r);i++)
      for(let j=Math.floor(st.z-r);j<=Math.floor(st.z+r);j++){
        const k=i*1000000+j;
        if(add){
          if(!surfaces.has(k)) surfaces.set(k,new Set());
          surfaces.get(k).add(st);
        }else{
          const list=surfaces.get(k);
          if(list?.delete(st)&&!list.size) surfaces.delete(k);
        }
      }
  }
  function at(x,z,h,onTop=false) {
    const list=surfaces.get(Math.floor(x)*1000000+Math.floor(z));
    if(list) for(const st of list){
      const q=st.loose;
      const level=onTop ? st.y : st.y-q.height;
      if(Math.abs(level-h)<.25 && (st.x-x)**2+(st.z-z)**2<q.radius**2) return st;
    }
  }
  function register(st,floor,room,name,radius,draw,clear){
    const angle=Math.atan2(st.f[1],st.f[0]);
    const q={name,room,radius,height:st.y-floor,origin:{x:st.x,z:st.z,h:floor,angle},draw,clear};
    Object.defineProperty(st,'loose',{value:q});
    draw(st.x,st.z,floor,angle);
    surface(st,true);
  }
  function bind(group, list, geometry, material, name, radius) {
    if (!list.length) return;
    const mesh = new T.InstancedMesh(geometry,material,list.length);
    // A moving chair must not trigger full static-tile rebuilds during a carry.
    mesh.userData.tileChecked = true;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.castShadow=mesh.receiveShadow=true;
    group.add(mesh);
    list.forEach(({st,floor,room=null},i)=>{
      register(st,floor,room,name,radius,(x,z,h,angle)=>{
        mesh.setMatrixAt(i,pose.makeRotationY(-angle).setPosition(x,h,z));
        mesh.instanceMatrix.needsUpdate=true;
      });
    });
    mesh.computeBoundingSphere();
    mesh.boundingSphere.radius+=8;
    return mesh;
  }
  // Existing furniture groups can retain their original materials and local coordinates.
  function bindObject(st,object,floor,name,radius,clear){
    // Its collision footprint moves with it in surface(), never in the static pack grid.
    object.traverse(part=>{part.userData.noBatch=part.userData.noCollide=true;});
    const initial=Math.atan2(st.f[1],st.f[0]), rotation=object.rotation.y;
    register(st,floor,null,name,radius,(x,z,h,angle)=>{
      object.parent.worldToLocal(object.position.set(x,h,z));
      object.rotation.y=rotation+initial-angle;
    },clear);
  }
  function reachable(st,o) {
    const q=st.loose;
    return !q || (Math.abs(o.gh - (st.y-q.height)) < .25 &&
      api.room(o.x,o.y) === q.room && !api.occupied(st.x,st.z,q.radius+.12));
  }
  function lift(st,o) {
    if(!st?.loose || o.looseSeat || !reachable(st,o) ||
      Math.hypot(st.x-o.x*api.units,st.z-o.y*api.units)>1.1)return false;
    const bin=key(st.x,st.z), list=seats.get(bin), i=list?.indexOf(st);
    if(!(i>=0))return false;
    list.splice(i,1);
    if(!list.length)seats.delete(bin);
    surface(st,false);
    o.looseSeat=st;
    o.tapGoal=null;
    return true;
  }
  function put(o, spot) {
    const st=o.looseSeat;
    if(!st || !spot)return false;
    const {x,z,h,angle}=spot;
    st.x=x; st.z=z; st.y=h+st.loose.height;
    st.f=[Math.cos(angle),Math.sin(angle)];
    st.loose.draw(x,z,h,angle);
    const k=key(x,z);
    if(!seats.has(k))seats.set(k,[]);
    seats.get(k).push(st);
    surface(st,true);
    o.looseSeat=null;
    return true;
  }
  function returnSeat(o){
    const st=o?.looseSeat;
    if(!st)return;
    // A forced return restores the last legal resting spot, never a new overlap.
    put(o,{x:st.x,z:st.z,h:st.y-st.loose.height,angle:Math.atan2(st.f[1],st.f[0])});
  }
  function target(o) {
    const st=o.looseSeat;
    if(!st)return;
    const r=st.loose.radius, a=o.ang, dx=Math.cos(a), dz=Math.sin(a);
    const reach=r+.42;
    return {x:o.x*api.units+reach*dx,z:o.y*api.units+reach*dz,angle:a};
  }
  function valid(o,q){
    const {origin,room}=q;
    return o.onLand && !o.bike && !o.car && !o.workout && !o.skating && !o.vehicle && !o.customDrive &&
      Math.hypot(o.x*api.units-origin.x,o.y*api.units-origin.z)<6 &&
      Math.abs(o.gh-origin.h)<.4 && api.room(o.x,o.y)===room &&
      (!o.looseSeat.accessible || o.looseSeat.accessible(o,o.x*api.units,o.y*api.units));
  }
  function carry(o){
    const q=o.looseSeat.loose;
    if(!valid(o,q)){ returnSeat(o); return false; }
    const {x,z,angle}=target(o);
    q.draw(x,z,o.gh+1-q.height,angle);
    return true;
  }
  function drop(o){
    const spot=target(o);
    if(!spot)return false;
    const q=o.looseSeat.loose;
    if(!valid(o,q))return false;
    const {x,z}=spot,r=q.radius;
    if (Math.hypot(x-q.origin.x,z-q.origin.z)>6 || api.occupied(x,z,r+.33)) return false;
    const h=api.height(x,z);
    if(!Number.isFinite(h)||Math.abs(h-o.gh)>.12||Math.abs(h-q.origin.h)>.4)return false;
    // Check the approach and whole landing footprint for tables, stairs, glass and walls.
    const flat=(px,pz)=>api.room(px/api.units,pz/api.units)===q.room &&
      Math.abs(api.height(px,pz)-h)<.1;
    if(!flat(x,z)||!flat((x+o.x*api.units)/2,(z+o.y*api.units)/2)) return false;
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      if(!flat(x+r*Math.cos(a),z+r*Math.sin(a)))return false;
    }
    if(!(q.clear || api.clear)(x,z,r,q.room))return false;
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
      for(const other of seats.get(key(x+10*i,z+10*j))||[]){
        if(Math.abs(other.y-h) > 1.25)continue;
        const dx=x-other.x,dz=z-other.z;
        const [ax,az]=other.a||[0,0],len=other.len/2||0;
        const t=Math.max(-len,Math.min(len,dx*ax+dz*az));
        if(Math.hypot(dx-t*ax,dz-t*az)<r+(other.loose?.radius||.31)+.06) return false;
      }
    return put(o,{...spot,h});
  }
  return {bind,bindObject,at,reachable,lift,carry,drop,returnSeat};
}
