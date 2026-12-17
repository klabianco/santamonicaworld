// Adapt the hardware in a furnished visit, never the public shell.
// Resolve the switch from the existing light plate and the bikes from
// their paired wheel transforms. No private scene data in the player save.
export function garageFixtures(T,group,room,api,garage){
  const nodes=group.children, entry=group.userData.garageEntry;
  const world=(x,y,z)=>group.localToWorld(new T.Vector3(x,y,z));
  const inverse=group.matrixWorld.clone().invert();
  const panel=nodes.find(o=>o.geometry?.type==='PlaneGeometry' &&
    Math.abs(o.geometry.parameters.width-4.88)<.03 && Math.abs(o.geometry.parameters.height-2.13)<.03);
  const plate=nodes.find(o=>entry && o.isGroup && Math.abs(o.position.z-entry.w)<.05 &&
    o.position.z>entry.w && Math.abs(o.position.x-entry.d-entry.width)<.55 &&
    Math.abs(o.position.y-1.18)<.1);
  const fixtures=[], slots=[];
  function fixture(id,p,reach,label,go){
    const point=world(p.x,p.y,p.z);
    fixtures.push({id,p,point,reach,label,go});
  }
  let indicator;
  if(entry){
    const p=plate?.position.clone() || new T.Vector3(entry.d+entry.width+.27,1.18,entry.w+.012);
    p.y+=.31;
    const box=(w,h,d,y,z,mat)=>{
      const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
      mesh.position.set(p.x,p.y+y,p.z+z);
      mesh.userData.noBatch=true;group.add(mesh);return mesh;
    };
    box(.105,.168,.032,0,.004,api.std(0x333638));
    box(.081,.09,.016,-.015,.025,api.std(0xeee4cd));
    indicator=new T.MeshBasicMaterial({color:0xffba45});
    box(.038,.011,.013,.053,.025,indicator);
    p.z+=.037;
    fixture('garage-opener',p,1.65,()=>garage.open?'Close garage':'Open garage',()=>{
      if(!garage.toggle(lastD,lastW))return;
      api.sfx?.(560,.07,'triangle',.042);
      api.sfx?.(86,2.5,'triangle',.035,.06,garage.open?22:-18);
    });
    // Match the metal seat above the shoe shelf adjacent to the stairs.
    const seat=nodes.find(o=>{
      const b=o.geometry?.parameters,p=o.position;
      return b && b.depth>.85 && b.depth<1.25 && b.width>.27 && b.width<.45 &&
        b.height<.08 && p.y>.39 && p.y<.49 && p.z<entry.w && Math.abs(p.x-entry.d)<1.65;
    });
    if(seat){
      const p=seat.position.clone();p.y+=seat.geometry.parameters.height/2;
      const point=world(p.x,p.y,p.z);
      fixture('shoe-bench',p,1.28,()=> 'Sit on shoe bench',()=>api.sitAt(point,[-room.nx,room.ny]));
    }
  }
  let lastD=0,lastW=0;
  function select(d,w,level,heading,ray){
    if(level!==1 || !entry)return null;
    const forward=new T.Vector3(Math.cos(heading),0,Math.sin(heading)).transformDirection(inverse);
    for(const f of fixtures){
      const opener=f.id==='garage-opener';
      if(opener ? w<entry.w : w>entry.w || d<1.8)continue;
      const x=f.p.x-d,z=f.p.z-w,len=Math.hypot(x,z);
      if(len>f.reach)continue;
      if(ray ? ray.distanceSqToPoint(f.point)>(opener?.135:.39)**2 :
        x*forward.x+z*forward.z<len*(opener?.3:.42))continue;
      return f;
    }
    return null;
  }
  const matrix=new T.Matrix4(), color=new T.Color();
  // Match each frame by both wheel hubs. Added furnishings can reorder
  // the batches or append more pieces after the last bike.
  const center=(mesh,i)=>{mesh.getMatrixAt(i,matrix);return new T.Vector3().setFromMatrixPosition(matrix);};
  const batches=nodes.filter(o=>o.isInstancedMesh && o.instanceColor && o.count>=18);
  for(const wheels of nodes){
    if(!wheels.isInstancedMesh || wheels.geometry.type!=='TorusGeometry' ||
       wheels.geometry.parameters.radius<=.18 || wheels.geometry.parameters.radius>=.4)continue;
    for(let i=0;i+1<wheels.count;i+=2){
      const rear=center(wheels,i), front=center(wheels,i+1);
      const spacing=rear.distanceTo(front);
      if(spacing<.55 || spacing>1.3 || Math.abs(rear.y-front.y)>.06)continue;
      let parts,base;
      for(const batch of batches){
        for(let k=0;k<=batch.count-18;k++){
          if(center(batch,k).distanceTo(rear)>.01 || center(batch,k+5).distanceTo(front)>.01)continue;
          parts=batch;base=k;break;
        }
        if(parts)break;
      }
      if(!parts)continue;
      const p=rear.lerp(front,.5);
      parts.getColorAt(base+10,color);
      const paint=color.getHex();
      const saved=[];
      for(const [mesh,start,count] of [[wheels,i,2],[parts,base,18]]){
        mesh.userData.noBatch=true;
        for(let k=start;k<start+count;k++){
          mesh.getMatrixAt(k,matrix);saved.push([mesh,k,matrix.clone()]);
        }
      }
      const {top,off,cell,m,n:rows}=room.grid, cells=[];
      for(let a=0;a<rows;a++){
        if(Math.abs((a+.5)*cell-off-p.x)>.23)continue;
        for(let b=0;b<m;b++)if(Math.abs((b+.5)*cell-p.z)<.55 && top[a*m+b]===1)cells.push(a*m+b);
      }
      const zero=new T.Matrix4().makeScale(0,0,0);
      let visible=true;
      const display={userData:{},get visible(){return visible;},set visible(value){
        if(value===visible)return;
        visible=value;
        for(const [mesh,k,mat] of saved)mesh.setMatrixAt(k,visible?mat:zero);
        wheels.instanceMatrix.needsUpdate=parts.instanceMatrix.needsUpdate=true;
        for(const k of cells)top[k]=visible?1:0;
      }};
      const point=world(p.x,p.y*2.35,p.z);
      const aisle=world(p.x,0,p.z-1.18);
      const ang=Math.atan2(room.ny,-room.nx);
      const id=slots.length;
      slots.push({id:room.id+'-bike-'+id,mesh:display,point,color:paint,noBasket:true,
        name:['the charcoal bike','the red bike','the green bike','the blue bike'][id] || 'bike',
        ...api.bikeLocation?.(point,aisle,ang,room.floor),
        reachable:o=>!room.homeGroup.parent?.entry?.locked && api.onGarageFloor(o,room)});
    }
  }
  let notified=false;
  return {select, panel, slots,
    attach(){for(const slot of slots)api.registerParkedBike?.(slot);},
    detach(){for(const slot of slots)api.releaseBikeSlot?.(slot);},
    tick(dt,d,w,level){
      lastD=d;lastW=w;
      garage.tick(dt,level===1?d:Infinity,w);
      if(!notified && !api.registerParkedBike && slots.length && level===1 && w>6 && d>.3 && d<4.5){
        notified=true;
        api.banner?.('Bike controls updated','Reload the game once and enter again to ride.');
      }
      indicator?.color.setHex(garage.passable?0x88efb1:0xffba45);
    }};
}
