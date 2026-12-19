// Doors pivot from the edge of a real cabinet. Local +Z is the front.
// The stationary carcass, structural colliders and shelves stay in place.
export function cabinet(api,group,spec,{x,y,z,w,h,material,handle,doors=1,oven=false,name='cabinet',reuse=[]}){
  const {THREE:T,publicActions:actions}=api;
  const box=(parent,width,height,depth,mat,a,b,c)=>{
    const m=new T.Mesh(new T.BoxGeometry(width,height,depth),mat);
    m.position.set(a,b,c);
    parent.add(m);
    return m;
  };
  const liner=api.std(oven?0x292826:0x404b54,.64);
  box(group,w-.014,h-.014,.012,liner,x,y,z+.009);
  const rack=api.std(oven?0x8c9093:0xe4ebed,.52);
  const shelves=h>1.5?4:2;
  for(let i=1;i<=shelves;i++){
    const b=y-h/2+h*i/(shelves+1);
    box(group,w-.055,.016,.035,rack,x,b,z+.033);
  }
  const pivots=[];
  for(let i=0;i<doors;i++){
    const sign=i===0&&doors===2?-1:1, width=w/doors;
    const pivot=new T.Group();
    pivot.position.set(x+sign*w/2,y-(oven?h/2:0),z+.058);
    group.add(pivot);
    if(reuse.length){
      for(const m of reuse){
        pivot.add(m);
        m.position.sub(pivot.position);
      }
    }else{
      box(pivot,width-.008,h,.034,material,-sign*width/2,0,0);
      box(pivot,.026,Math.min(h*.5,.52),.04,handle,-sign*(width-.065),0,.031);
    }
    pivot.traverse(m=>{m.userData.noBatch=true;});
    pivots.push([pivot,sign]);
  }
  return actions.toggle({...spec,kind:oven?'oven':'cabinet',on:'Open '+name,off:'Close '+name},p=>{
    for(const [pivot,sign] of pivots){
      if(oven)pivot.rotation.x=p*1.35;
      else pivot.rotation.y=sign*p*1.42;
    }
  });
}

// A pair of curtain panels shares a single control and closes to the window centre.
export function curtains(actions,spec,panels,position,span,width){
  for(const m of panels)m.userData.noBatch=true;
  return actions.toggle({...spec,kind:'curtains',on:'Close curtains',off:'Open curtains',duration:.8},p=>{
    const size=width+(span/2-width)*p;
    panels.forEach((m,i)=>{
      m.scale.x=size/width;
      m.position.set(...position((i?1:-1)*(span-size)/2));
    });
  });
}

// An unlocked public entrance uses the original hinge. The leaf opens before
// the player reaches the sill and waits until the swing is clear on both sides.
export function passage(api,pk,pivot,floor,width) {
  const {THREE:T,publicActions:A,addPackDynSolid}=api;
  const swing=pivot.rotation.y;
  const middle=pivot.parent.localToWorld(pivot.position.clone().add(new T.Vector3(width/2,0,0)));
  pivot.userData.noBatch=true;
  let t=0, opening=false;
  pivot.rotation.y=0;
  const barrier=addPackDynSolid(pk,{
    kind:'obb',cx:middle.x-pk.place.X,cy:pk.place.Z-middle.z,ry:0,
    lx0:-width/2,lx1:width/2,lz0:-.035,lz1:.035,z0:floor-.25,z1:floor+1.9,
    get active(){return t<.7;}
  });
  const update=A.tickWith((dt,o)=>{
    const distance=o && Math.abs(o.gh-floor)<1.05 ?
      Math.hypot(o.x*api.unit-middle.x,o.y*api.unit-middle.z):Infinity;
    opening=distance<(opening?2.45:1.95);
    if(t===Number(opening))return;
    t=Math.max(0,Math.min(1,t+(opening?1:-1)*dt/.42));
    pivot.rotation.y=swing*t*t*(3-2*t);
  });
  return ()=>{
    update();
    pivot.rotation.y=swing;
    const i=pk.dynSolids.indexOf(barrier);
    if(i>=0)pk.dynSolids.splice(i,1);
  };
}

export function drawer(api,group,spec,{x,y,z,w,h,material,handle}) {
  const {THREE:T,publicActions:A}=api, tray=new T.Group();
  const piece=(mat,width,height,depth,a,b,c)=>{
    const mesh=new T.Mesh(new T.BoxGeometry(width,height,depth),mat);
    mesh.position.set(a,b,c);
    tray.add(mesh);
  };
  piece(material,w,h,.025,0,0,0);
  piece(handle,w*.44,.022,.04,0,0,.025);
  piece(material,w-.025,.018,.29,0,-h*.43,-.15);
  for(const sign of [-1,1])piece(material,.018,h*.85,.29,sign*(w/2-.018),0,-.15);
  tray.userData.noBatch=true;
  tray.position.set(x,y,z);
  group.add(tray);
  return A.toggle({...spec,kind:'drawer',on:'Open drawer',off:'Close drawer'},p=>{tray.position.z=z+.28*p;});
}

// Keep the existing masonry. Only the flames and the warm light animate.
export function hearth(api,group,spec){
  const {THREE:T,publicActions:A}=api;
  const flame=new T.Group(), light=new T.PointLight(0xff993b,0,4,2);
  flame.position.set(...spec.point);
  flame.userData.noBatch=true;
  flame.visible=false;
  group.add(flame);
  light.position.set(-.28,.1,0);
  flame.add(light);
  const amber=new T.MeshBasicMaterial({color:0xff791b}), gold=new T.MeshBasicMaterial({color:0xffcf54});
  const tongues=[];
  for(let i=0;i<15;i++){
    const m=new T.Mesh(new T.OctahedronGeometry(.135),i%2?amber:gold);
    m.position.set(i%2?.01:-.06,0,(i-7)*.123);
    flame.add(m);tongues.push(m);
  }
  let stop,clock=0;
  const flicker=dt=>{
    clock+=dt;
    light.intensity=4.8+.5*Math.sin(clock*11)+.24*Math.sin(clock*17);
    tongues.forEach((m,i)=>{
      m.scale.y=1.5+Math.sin(i*2.32+clock*7)*.48+Math.sin(i*17+clock*4)*.31;
      m.position.y=m.scale.y*.135-.22;
      m.rotation.x=.15*Math.cos(i+clock*3);
    });
  };
  function off(){
    stop?.();stop=null;light.intensity=0;flame.visible=false;
  }
  const leave=A.onLeave(off);
  const remove=A.add({...spec,kind:'fireplace',label:()=>stop?'Turn fireplace off':'Turn fireplace on',go(){
    if(stop)off();
    else {flame.visible=true;stop=A.tickWith(flicker);flicker(0);}
  }});
  return ()=>{off();leave();remove();group.remove(flame);tongues.forEach(m=>m.geometry.dispose());amber.dispose();gold.dispose();};
}

// Share a switch across a room's lamps without changing the material of another room.
export function lightingCircuit(actions,spec,bulbs,light){
  const power=light.intensity, lit=bulbs[0].material, dim=lit.clone();
  dim.color.multiplyScalar(.3);
  if(dim.emissive)dim.emissiveIntensity=0;
  let on=true;
  for(const bulb of bulbs)bulb.userData.noBatch=true;
  const remove=actions.add({...spec,kind:'light',label:()=>on?'Turn room lights off':'Turn room lights on',go(){
    on=!on;
    light.intensity=on?power:0;
    for(const bulb of bulbs)bulb.material=on?lit:dim;
  }});
  return ()=>{remove();light.intensity=power;for(const bulb of bulbs)bulb.material=lit;dim.dispose();};
}

export function cooktop(api,group,spec,rings){
  const {THREE:T,publicActions:A}=api;
  const mat=new T.MeshBasicMaterial({color:0xff5328});
  const glow=new T.Group();
  for(const [x,y,z,r] of rings){
    const m=new T.Mesh(new T.RingGeometry(r*.78,r,24),mat);
    m.rotation.x=-Math.PI/2;
    m.position.set(x,y,z);
    glow.add(m);
  }
  group.add(glow);
  glow.visible=false;
  glow.userData.noBatch=true;
  let stop,elapsed;
  function off(){
    stop?.();stop=null;glow.visible=false;
  }
  function tick(dt,o){
    elapsed+=dt;
    if(elapsed>20 || !o || Math.abs(o.gh-spec.floor)>1 ||
       Math.hypot(o.x*api.unit-spec.point.x,o.y*api.unit-spec.point.z)>2.5)off();
  }
  const leave=A.onLeave(off);
  const remove=A.add({...spec,kind:'cooktop',label:()=>stop?'Turn stove off':'Turn stove on',go(){
    if(stop)off();
    else {elapsed=0;glow.visible=true;stop=A.tickWith(tick);}
  }});
  return ()=>{off();leave();remove();group.remove(glow);glow.children.forEach(m=>m.geometry.dispose());mat.dispose();};
}
