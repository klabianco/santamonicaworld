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

  // Plain BufferGeometry boxes so small wall/overhead fittings never interfere
  // with camera bounds or batching.
  const plainBox=(sx,sy,sz)=>{
    const tmp=new T.BoxGeometry(sx,sy,sz);
    const geo=new T.BufferGeometry().copy(tmp);
    tmp.dispose();
    return geo;
  };
  const makeWarningTex=()=>{
    if(typeof document==='undefined') return null;
    const cv=document.createElement('canvas');
    cv.width=256; cv.height=360;
    const ctx=cv.getContext('2d');
    if(!ctx) return null;
    // Authentic white vinyl garage safety sticker beside the opener button (t106/t107).
    ctx.fillStyle='#f2efe8';
    ctx.fillRect(0,0,256,360);
    ctx.strokeStyle='#c7c2b8';
    ctx.lineWidth=4;
    ctx.strokeRect(2,2,252,356);
    // Safety-orange WARNING header band.
    ctx.fillStyle='#d95322';
    ctx.fillRect(10,10,236,42);
    ctx.fillStyle='#1a1714';
    ctx.font='bold 27px Arial, sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText('WARNING',138,32);
    // Caution triangle badge on left of header.
    ctx.fillStyle='#f8d247';
    ctx.beginPath();
    ctx.moveTo(34,17); ctx.lineTo(48,43); ctx.lineTo(20,43);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle='#1a1714';
    ctx.font='bold 18px Arial, sans-serif';
    ctx.fillText('!',34,34);
    // Red circle-with-slash entrapment hazard pictogram.
    ctx.strokeStyle='#c92a22';
    ctx.lineWidth=9;
    ctx.beginPath(); ctx.arc(128,118,46,0,Math.PI*2); ctx.stroke();
    ctx.fillStyle='#2a2c30';
    ctx.fillRect(98,104,60,8);
    ctx.fillRect(108,114,40,34);
    ctx.beginPath(); ctx.moveTo(96,86); ctx.lineTo(160,150); ctx.stroke();
    // Crisp printed safety notice lines underneath.
    ctx.fillStyle='#3b3936';
    for(let row=0;row<10;row++){
      const y=184+row*15;
      const w=row%4===3 ? 132 : (row===0 ? 210 : 196-(row*13)%34);
      ctx.fillRect(22,y,w,row===0 ? 5 : 3.5);
    }
    const tex=new T.CanvasTexture(cv);
    tex.colorSpace=T.SRGBColorSpace;
    tex.needsUpdate=true;
    return tex;
  };

  let indicator, rxSensorLed;
  if(entry){
    const hw=new T.Group();
    hw.name='garage-wall-hardware';
    hw.userData.noBatch=hw.userData.noCollide=true;
    group.add(hw);
    const put=(geo,mat,x,y,z)=>{
      const m=new T.Mesh(geo,mat);
      m.position.set(x,y,z);
      m.userData.noBatch=m.userData.noCollide=true;
      hw.add(m);
      return m;
    };

    // 1:1 slim vertical black doorbell-style opener push-button mounted right
    // on the garage-to-foyer door casing edge (t106/t107), with backlit bar
    // and thin twisted low-voltage bell wire entering under the WARNING decal.
    const bx=entry.d+entry.width+.056;
    const by=plate ? plate.position.y+.32 : 1.50;
    const bz=entry.w+.014;
    const housingMat=api.std(0x202226,.48,.12);
    const bezelMat=api.std(0x141619,.55);
    const wireMat=api.std(0x8a8780,.82);
    put(plainBox(.024,.074,.018),housingMat,bx,by,bz);
    put(plainBox(.018,.058,.006),bezelMat,bx,by,bz+.008);
    indicator=new T.MeshBasicMaterial({color:0xebe7d8});
    put(plainBox(.010,.028,.008),indicator,bx,by+.002,bz+.011);

    const wirePts=[
      new T.Vector3(bx,by-.037,bz+.002),
      new T.Vector3(bx+.006,by-.053,bz+.004),
      new T.Vector3(bx+.052,by-.056,entry.w+.009),
      new T.Vector3(bx+.098,by-.045,entry.w+.003)
    ];
    put(new T.TubeGeometry(new T.CatmullRomCurve3(wirePts),12,.0024,5,false),wireMat,0,0,0);
    // Tiny wall wire entry grommet right below the WARNING sticker.
    put(plainBox(.012,.010,.008),bezelMat,bx+.100,by-.045,entry.w+.004);

    // 1:1 Garage Door Safety WARNING sticker beside the opener button (t106/t107).
    const warnTex=makeWarningTex();
    if(warnTex){
      const warnMat=new T.MeshStandardMaterial({
        map:warnTex, roughness:.76,
        emissiveMap:warnTex, emissive:0x605e58, emissiveIntensity:.28,
        polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-3
      });
      put(new T.PlaneGeometry(.135,.195),warnMat,entry.d+entry.width+.168,by+.042,entry.w+.004);
    }

    // Small clear adhesive cable clip guiding the lower power cord down the wall (t106/t107).
    const clipMat=new T.MeshStandardMaterial({color:0xdce2e8,roughness:.28,transparent:true,opacity:.62});
    put(plainBox(.024,.032,.014),clipMat,entry.d+entry.width+.345,.80,entry.w+.010);

    // Glowing green status LED on the wall-mounted black charger brick at the alcove corner (t102/t104/t106).
    const charger=nodes.find(o=>o.geometry?.type==='BoxGeometry' &&
      o.position.x>entry.d+entry.width+.55 && o.position.x<entry.d+entry.width+.95 &&
      Math.abs(o.position.z-entry.w)<.12 && Math.abs(o.position.y-1.10)<.18);
    if(charger){
      const cp=charger.position, cb=charger.geometry.parameters;
      const ledMat=new T.MeshBasicMaterial({color:0x44f27a});
      put(plainBox(.010,.014,.006),ledMat,cp.x,cp.y+.025,cp.z+cb.depth/2+.004);
      put(plainBox(.006,.014,.010),ledMat,cp.x+cb.width/2+.004,cp.y+.025,cp.z);
    }

    const p=new T.Vector3(bx,by,bz+.02);
    fixture('garage-opener',p,1.75,()=>garage.open?'Close garage':'Open garage',()=>{
      if(!garage.toggle(lastD,lastW))return;
      // Mechanical button click + opener relay clunk + motorized drive hum.
      api.sfx?.(740,.035,'square',.028);
      api.sfx?.(420,.055,'triangle',.038,.03);
      api.sfx?.(86,2.5,'triangle',.035,.06,garage.open?22:-18);
    });

    // 1:1 Overhead Garage Door Hardware: torsion springs, black grooved cable
    // drums, end bearing brackets, steel lift cables, opener wall header bracket,
    // punched-angle track/motor ceiling hangers & infrared safety photo-eyes (t082–t095).
    const galv=api.std(0xaeb3b8,.38,.72);
    const darkSteel=api.std(0x2d3036,.46,.55);
    const springSteel=api.std(0x23262b,.42,.62);
    const sensorMat=api.std(0x1f2227,.52,.18);
    const shaftX=.42, shaftY=2.33, doorW=7.0;

    // Torsion springs & center anchor bracket flanking the middle of the shaft.
    for(const zOff of [-.42,.42]){
      const spr=put(new T.CylinderGeometry(.037,.037,.58,12),springSteel,shaftX,shaftY,doorW+zOff);
      spr.rotation.x=Math.PI/2;
      const cone=put(new T.CylinderGeometry(.044,.039,.055,10),galv,shaftX,shaftY,doorW+zOff*.30);
      cone.rotation.x=Math.PI/2;
    }
    put(plainBox(.12,.14,.06),galv,.39,shaftY,doorW);

    // Grooved cable drums, end-bearing plates & vertical steel lift cables (t087/t088).
    for(const tw of [4.54,9.46]){
      const drum=put(new T.CylinderGeometry(.055,.055,.046,14),darkSteel,shaftX,shaftY,tw);
      drum.rotation.x=Math.PI/2;
      put(plainBox(.11,.13,.022),galv,.38,shaftY,tw+(tw<doorW?-.04:.04));
      put(new T.CylinderGeometry(.0024,.0024,2.24,5),darkSteel,.37,1.19,tw);
    }

    // Opener wall header bracket anchoring the central T-rail to the wood header.
    put(plainBox(.09,.085,.08),galv,.39,2.38,doorW);

    // Punched-angle diagonal track stability braces at rear of horizontal tracks (t082/t087/t095).
    for(const tw of [4.47,9.53]){
      const brace=put(plainBox(.026,.28,.026),galv,2.85,2.45,tw);
      brace.rotation.z=.72;
      put(plainBox(.032,.032,.08),galv,2.97,2.50,tw);
    }

    // Twin galvanized ceiling hanger straps & crossbar holding the opener motor (t091/t093).
    for(const mx of [3.48,3.82]){
      for(const mz of [6.83,7.17]){
        put(plainBox(.024,.18,.024),galv,mx,2.46,mz);
      }
      put(plainBox(.024,.024,.38),galv,mx,2.44,doorW);
    }

    // Lower vertical track infrared photo-eye safety sensors (~16 cm off floor).
    const txLedMat=new T.MeshBasicMaterial({color:0xffa832});
    rxSensorLed=new T.MeshBasicMaterial({color:0x45e878});
    for(const [tz,isRx] of [[4.50,false],[9.50,true]]){
      const inward=tz<doorW ? 1 : -1;
      put(plainBox(.055,.044,.032),galv,.35,.16,tz);
      put(plainBox(.048,.032,.038),sensorMat,.38,.16,tz+inward*.024);
      const lens=put(new T.CylinderGeometry(.009,.009,.012,8),darkSteel,.38,.16,tz+inward*.044);
      lens.rotation.x=Math.PI/2;
      put(plainBox(.007,.007,.007),isRx ? rxSensorLed : txLedMat,.406,.168,tz+inward*.024);
    }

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
  let lastD=0,lastW=0,clock=0;
  function select(d,w,level,heading,ray){
    if(level!==1 || !entry)return null;
    const forward=new T.Vector3(Math.cos(heading),0,Math.sin(heading)).transformDirection(inverse);
    for(const f of fixtures){
      const opener=f.id==='garage-opener';
      if(opener ? w<entry.w : w>entry.w || d<1.8)continue;
      const x=f.p.x-d,z=f.p.z-w,len=Math.hypot(x,z);
      if(len>f.reach)continue;
      if(ray ? ray.distanceSqToPoint(f.point)>(opener?.155:.39)**2 :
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
      lastD=d;lastW=w;clock+=dt||0;
      garage.tick(dt,level===1?d:Infinity,w);
      const day=api.sunDay ?? (api.night!=null ? 1-api.night : .85);
      garage.setDaylight?.(day);
      if(!notified && !api.registerParkedBike && slots.length && level===1 && w>6 && d>.3 && d<4.5){
        notified=true;
        api.banner?.('Bike controls updated','Reload the game once and enter again to ride.');
      }
      if(indicator){
        if(garage.moving) indicator.color.setHex(Math.sin(clock*10)>0 ? 0xffd275 : 0xf2b548);
        else indicator.color.setHex(garage.passable ? 0xcdf7dc : 0xebe7d8);
      }
      if(rxSensorLed){
        const obstructed=level===1 && Math.abs(d-.153)<1.0 && Math.abs(w-7)<2.6;
        rxSensorLed.color.setHex(obstructed ? (Math.sin(clock*14)>0 ? 0xffa832 : 0x453218) : 0x45e878);
      }
    }};
}
