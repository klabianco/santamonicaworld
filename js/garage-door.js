// Sectional overhead door. X is depth into the garage and Z runs along the
// opening. The caller supplies a jamb, a material and the authorised floor.
export function createGarageDoor(THREE,root,{d,w,width,height,material,camera,locked,rideDepth=0,seconds=2.6}){
  const group=new THREE.Group();
  group.name='garage-door';
  group.position.set(d,0,w);
  root.add(group);
  const parts=4, span=height/parts, radius=.28, arc=radius*Math.PI/2;
  const straightBase=height-.08, offsetTarget=.23, overTravel=.12;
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
  let daylight=.85, lightTimer=0, lightGlow=0;
  let updateDaylight=null, updateOpenerLight=null;
  const cleanup=[];
  const cells=[];

  const smooth=t=>{
    const c=Math.max(0,Math.min(1,t));
    return c*c*(3-2*c);
  };
  // Plain BufferGeometry copies keep 3D struts, stiles and hinges invisible
  // to MVCamera.build so the static camera array stays strictly the 4 panels.
  function plainBox(sx,sy,sz){
    const tmp=new THREE.BoxGeometry(sx,sy,sz);
    const geo=new THREE.BufferGeometry().copy(tmp);
    tmp.dispose();
    return geo;
  }

  // The rollers follow a vertical track, a quarter-turn bend (R=0.28 m) and
  // the horizontal ceiling rail at y=2.33 m (rollers centred in 2.34..2.40 m).
  function track(s,straight){
    if(s<=straight) return [0,s];
    const bend=Math.min(arc,s-straight)/radius;
    return [radius*(1-Math.cos(bend))+Math.max(0,s-straight-arc),straight+radius*Math.sin(bend)];
  }
  function pose(){
    const k=smooth(progress);
    const pull=smooth(k/.12);
    const offset=offsetTarget*pull;
    // Keep all four sections flush and vertical when closed; ease the top
    // section into the curved track as the door clears the wood header.
    const straight=height-(height-straightBase)*smooth(k/.16);
    const lift=smooth((k-.08)/.92);
    let s=lift*(straightBase+arc+overTravel);
    let [x,y]=track(s,straight);
    for(const mesh of panels){
      // Locate the next hinge by chord length so the panels stay rigid
      // and the two edges touching each hinge never drift apart.
      let next=s+span;
      if(s<straight+arc && next>straight){
        let lo=next,hi=next+arc;
        for(let i=0;i<14;i++){
          const mid=(lo+hi)/2,[u,v]=track(mid,straight);
          if(Math.hypot(u-x,v-y)<span) lo=mid; else hi=mid;
        }
        next=hi;
      }
      const [u,v]=track(next,straight);
      mesh.position.set(offset+(x+u)/2,(y+v)/2,0);
      mesh.rotation.z=-Math.atan2(u-x,v-y);
      x=u;y=v;s=next;
    }
    linkage?.(k);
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

  function makeInteriorTextures(){
    if(typeof document==='undefined') return null;
    const cv=document.createElement('canvas');
    cv.width=1024; cv.height=512;
    const ctx=cv.getContext('2d');
    if(!ctx) return null;
    // Stamped uninsulated cream-ivory steel interior (t087/t088/t089/t095).
    ctx.fillStyle='#e4dfd3';
    ctx.fillRect(0,0,1024,512);
    const rowH=512/parts;
    for(let r=0;r<parts;r++){
      const y0=r*rowH;
      const g=ctx.createLinearGradient(0,y0,0,y0+rowH);
      g.addColorStop(0,'#d4cfc3');
      g.addColorStop(.09,'#ebe7dc');
      g.addColorStop(.52,'#e3ded2');
      g.addColorStop(.91,'#dad5c9');
      g.addColorStop(1,'#c6c0b3');
      ctx.fillStyle=g;
      ctx.fillRect(0,y0,1024,rowH);
      // Rolled top/bottom steel section channels and seam shadow.
      ctx.fillStyle='#aba599';
      ctx.fillRect(0,y0,1024,3);
      ctx.fillStyle='#f3f0e7';
      ctx.fillRect(0,y0+3,1024,2);
      ctx.fillStyle='#b6b0a3';
      ctx.fillRect(0,y0+rowH-4,1024,4);
      // Subtle stamped recessed panel lines in each bay.
      if(r>0){
        for(let c=0;c<4;c++){
          const bx=c*256+26, bw=204;
          ctx.strokeStyle='rgba(145,139,128,0.22)';
          ctx.lineWidth=2;
          ctx.strokeRect(bx,y0+18,bw,rowH-36);
        }
      }
    }
    // Soft ambient shadow beside each of the 5 vertical galvanized stiles.
    for(const f of [.02,.25,.50,.75,.98]){
      const sx=f*1024;
      const sg=ctx.createLinearGradient(sx-18,0,sx+18,0);
      sg.addColorStop(0,'rgba(72,68,62,0)');
      sg.addColorStop(.32,'rgba(72,68,62,0.14)');
      sg.addColorStop(.5,'rgba(72,68,62,0.18)');
      sg.addColorStop(.68,'rgba(72,68,62,0.14)');
      sg.addColorStop(1,'rgba(72,68,62,0)');
      ctx.fillStyle=sg;
      ctx.fillRect(sx-18,0,36,512);
    }
    // Top-row recessed window backing shadow (3D frames & sunlit glass sit on panels[3]).
    for(let c=0;c<4;c++){
      const wx=c*256+26, wy=22, ww=204, wh=78;
      ctx.fillStyle='#c9c4b8';
      ctx.fillRect(wx-4,wy-4,ww+8,wh+8);
      ctx.fillStyle='#ddeaf4';
      ctx.fillRect(wx,wy,ww,wh);
    }
    const panelTex=new THREE.CanvasTexture(cv);
    panelTex.colorSpace=THREE.SRGBColorSpace;
    panelTex.needsUpdate=true;

    // Clear top-row window glass texture with subtle outdoor sky & Mission Viejo trees (t088).
    const wcv=document.createElement('canvas');
    wcv.width=256; wcv.height=128;
    const wctx=wcv.getContext('2d');
    if(wctx){
      const sky=wctx.createLinearGradient(0,0,0,128);
      sky.addColorStop(0,'#f4f9ff');
      sky.addColorStop(.55,'#e6f2fc');
      sky.addColorStop(1,'#d4e6f2');
      wctx.fillStyle=sky;
      wctx.fillRect(0,0,256,128);
      // Soft sunlit distant tree crown silhouette visible through clear upper glass.
      wctx.fillStyle='rgba(124,158,108,0.28)';
      for(const [cx,cy,rx,ry] of [[42,108,58,34],[116,96,64,42],[196,104,68,38],[156,74,42,26]]){
        wctx.beginPath(); wctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2); wctx.fill();
      }
      wctx.fillStyle='rgba(255,255,255,0.26)';
      wctx.beginPath();
      wctx.moveTo(0,18); wctx.lineTo(132,0); wctx.lineTo(174,0); wctx.lineTo(0,48);
      wctx.closePath(); wctx.fill();
    }
    const winTex=new THREE.CanvasTexture(wcv);
    winTex.colorSpace=THREE.SRGBColorSpace;
    winTex.needsUpdate=true;

    // Soft radial glow texture for the opener courtesy light halo (Layer 2).
    const gcv=document.createElement('canvas');
    gcv.width=64; gcv.height=64;
    const gctx=gcv.getContext('2d');
    if(gctx){
      const rad=gctx.createRadialGradient(32,32,2,32,32,31);
      rad.addColorStop(0,'rgba(255,244,214,0.88)');
      rad.addColorStop(.45,'rgba(255,232,182,0.34)');
      rad.addColorStop(1,'rgba(255,220,160,0)');
      gctx.fillStyle=rad;
      gctx.fillRect(0,0,64,64);
    }
    const glowTex=new THREE.CanvasTexture(gcv);
    glowTex.colorSpace=THREE.SRGBColorSpace;
    glowTex.needsUpdate=true;

    return {panelTex,winTex,glowTex};
  }

  function clearInterior(){
    for(let i=cleanup.length-1;i>=0;i--) cleanup[i]();
    cleanup.length=0;
    updateDaylight=null;
    updateOpenerLight=null;
    linkage=null;
    lightTimer=0;
    lightGlow=0;
  }

  // The inward finish belongs to the current visit. Keep it on the
  // original hidden mesh for disposal and release our references on lock.
  function interior(mesh,cameraBounds){
    if(!grid || locked() || !mesh?.material) return;
    clearInterior();

    const textures=makeInteriorTextures();
    const steelIn=textures
      ? new THREE.MeshStandardMaterial({
          map:textures.panelTex, roughness:.56, metalness:.06,
          emissive:0x363430, emissiveIntensity:.42
        })
      : mesh.material;
    const galvMat=new THREE.MeshStandardMaterial({
      color:0xb2b7bc, roughness:.38, metalness:.72,
      emissive:0x1b1d20, emissiveIntensity:.22
    });
    const galvDark=new THREE.MeshStandardMaterial({
      color:0x646a70, roughness:.46, metalness:.65
    });
    const flangeMat=new THREE.MeshStandardMaterial({
      color:0xe2ddd1, roughness:.56, metalness:.06,
      emissive:0x34322e, emissiveIntensity:.36
    });
    const nylonMat=new THREE.MeshStandardMaterial({color:0xdedad0,roughness:.62});
    const rubberMat=new THREE.MeshStandardMaterial({color:0x1e2024,roughness:.92});
    const winGlassMat=new THREE.MeshStandardMaterial({
      map:textures?.winTex || null,
      color:0xf4f9ff, roughness:.16, metalness:.10,
      emissive:new THREE.Color(0xeef6ff), emissiveIntensity:.85
    });

    const disposables=[galvMat,galvDark,flangeMat,nylonMat,rubberMat,winGlassMat];
    if(textures){
      disposables.push(steelIn,textures.panelTex,textures.winTex,textures.glowTex);
    }
    const trackGeo=g=>{disposables.push(g);return g;};

    // Shared plain-BufferGeometry primitives for moving 3D interior hardware.
    const stileGeo=trackGeo(plainBox(.014,span-.010,.056));
    const flangeGeo=trackGeo(plainBox(.016,.020,width-.04));
    const strutWebGeo=trackGeo(plainBox(.046,.048,width-.06));
    const strutLipGeo=trackGeo(plainBox(.052,.008,width-.06));
    const hingePlateGeo=trackGeo(plainBox(.015,.088,.048));
    const hingePinGeo=trackGeo(new THREE.CylinderGeometry(.0085,.0085,.058,8));
    hingePinGeo.rotateX(Math.PI/2);
    const rollerStemGeo=trackGeo(new THREE.CylinderGeometry(.005,.005,.095,6));
    rollerStemGeo.rotateX(Math.PI/2);
    const rollerWheelGeo=trackGeo(new THREE.CylinderGeometry(.021,.021,.014,10));
    rollerWheelGeo.rotateX(Math.PI/2);
    const sealGeo=trackGeo(plainBox(.042,.028,width));
    const opBrkGeo=trackGeo(plainBox(.032,span-.04,.072));
    const opEarGeo=trackGeo(plainBox(.044,.056,.010));
    const opPinGeo=trackGeo(new THREE.CylinderGeometry(.006,.006,.046,8));
    opPinGeo.rotateX(Math.PI/2);
    const winPaneGeo=trackGeo(new THREE.PlaneGeometry(.94,.29));
    const winTopGeo=trackGeo(plainBox(.014,.022,.984));
    const winSideGeo=trackGeo(plainBox(.014,.29,.022));

    const stileZ=[-width/2+.075,-width/4,0,width/4,width/2-.075];
    const addDetail=(parent,geo,mat,x,y,z)=>{
      const m=new THREE.Mesh(geo,mat);
      m.position.set(x,y,z);
      m.userData.noBatch=m.userData.noCollide=true;
      parent.add(m);
      return m;
    };

    // Mount 1:1 3D galvanized stiles, section lips, hinges, rollers, reinforcing
    // U-strut, center operator bracket & framed top windows directly on panels[0..3].
    for(let i=0;i<parts;i++){
      const holder=new THREE.Group();
      holder.name='garage-panel-detail-'+i;
      holder.userData.noBatch=holder.userData.noCollide=true;
      panels[i].add(holder);
      cleanup.push(()=>panels[i].remove(holder));

      // Top & bottom rolled steel section lips.
      addDetail(holder,flangeGeo,flangeMat,.030,span/2-.012,0);
      addDetail(holder,flangeGeo,flangeMat,.030,-span/2+.012,0);
      // Five vertical galvanized stiles running full height including between windows.
      for(const sz of stileZ){
        addDetail(holder,stileGeo,galvMat,.029,0,sz);
      }
      // Side track rollers on left & right ends of each section.
      for(const sign of [-1,1]){
        const rz=sign*(width/2-.035);
        addDetail(holder,rollerStemGeo,galvDark,.044,span/2-.042,rz+sign*.025);
        addDetail(holder,rollerWheelGeo,nylonMat,.044,span/2-.042,rz+sign*.065);
      }
      // Stamped leaf hinges + hinge barrels across the 3 horizontal seams.
      if(i<parts-1){
        for(const sz of stileZ){
          addDetail(holder,hingePlateGeo,galvMat,.036,span/2-.004,sz);
          addDetail(holder,hingePinGeo,galvDark,.045,span/2,sz);
        }
      }
      // Bottom charcoal rubber weatherstrip on lowest panel.
      if(i===0){
        addDetail(holder,sealGeo,rubberMat,0,-span/2-.012,0);
      }
      // Full-width galvanized U-channel reinforcing strut right under the window row (t087/t088/t095).
      if(i===2){
        addDetail(holder,strutWebGeo,galvMat,.046,span/2-.044,0);
        addDetail(holder,strutLipGeo,galvMat,.049,span/2-.022,0);
        addDetail(holder,strutLipGeo,galvMat,.049,span/2-.066,0);
      }
      // Top section: 4 clear daylight-lit windows with 3D cream frames + tall center operator bracket (t087/t088).
      if(i===parts-1){
        for(let c=0;c<4;c++){
          const bz=(c-1.5)*(width/4);
          const wy=.022;
          const pane=addDetail(holder,winPaneGeo,winGlassMat,.024,wy,bz);
          pane.rotation.y=Math.PI/2;
          addDetail(holder,winTopGeo,flangeMat,.030,wy+.156,bz);
          addDetail(holder,winTopGeo,flangeMat,.030,wy-.156,bz);
          addDetail(holder,winSideGeo,flangeMat,.030,wy,bz-.481);
          addDetail(holder,winSideGeo,flangeMat,.030,wy,bz+.481);
        }
        // Heavy vertical galvanized center operator reinforcement bracket + clevis pin.
        addDetail(holder,opBrkGeo,galvMat,.039,0,0);
        addDetail(holder,opEarGeo,galvDark,.060,.13,-.018);
        addDetail(holder,opEarGeo,galvDark,.060,.13,.018);
        addDetail(holder,opPinGeo,galvDark,.072,.13,0);
      }
    }

    const daySky=new THREE.Color(0xeef6ff), nightSky=new THREE.Color(0x0b1526);
    const dayTint=new THREE.Color(0xf4f9ff), nightTint=new THREE.Color(0x16243a);
    updateDaylight=factor=>{
      const f=Math.max(0,Math.min(1,factor));
      winGlassMat.color.copy(nightTint).lerp(dayTint,f);
      winGlassMat.emissive.copy(nightSky).lerp(daySky,f);
      winGlassMat.emissiveIntensity=.06+.86*f;
      if(steelIn!==mesh.material){
        steelIn.emissiveIntensity=.10+.34*f;
      }
      flangeMat.emissiveIntensity=.08+.30*f;
    };
    updateDaylight(daylight);

    // The door arm connects the upper hinge bracket to the overhead trolley.
    // Replace the 4 coarse static boxes with an articulated 1:1 trolley, bent
    // steel J-arm, white braided release cord and crimson-red T-bar handle.
    function connect(){
      const host=mesh.parent;
      if(!host) return null;
      const found=host.children.filter(o=>{
        const b=o.geometry?.parameters,p=o.position;
        return o.geometry?.type==='BoxGeometry' && Math.abs(p.z-w)<.035 &&
          p.x>d && p.x<d+.7 && p.y>height-.55 && p.y<height+.3 &&
          b.depth<.14 && b.width<.36;
      });
      const cordOld=found.find(o=>o.geometry.parameters.height>.38);
      const armOld=found.find(o=>o.geometry.parameters.height>.2 && o!==cordOld);
      const handleOld=found.find(o=>o.position.y<height-.25);
      const carOld=found.find(o=>o.position.y>height+.1);
      const legacy=[carOld,armOld,cordOld,handleOld].filter(Boolean);
      for(const o of legacy){
        o.userData.noBatch=o.userData.noCollide=true;
        const prevVis=o.visible;
        o.visible=false;
        cleanup.push(()=>{o.visible=prevVis;});
        // Remove static camera bounds for the moving opener hardware so the
        // camera boom never snags on an invisible box near the rail.
        const p=o.getWorldPosition(new THREE.Vector3());
        const idx=cameraBounds?.findIndex(b=>Math.hypot(b.x-p.x,b.y-p.y,b.z-p.z)<.001);
        if(idx>=0) cameraBounds.splice(idx,1);
      }

      const railY=carOld ? carOld.position.y+.03 : 2.35;
      const startTrolleyX=carOld ? Math.max(.62,carOld.position.x) : .64;

      const rig=new THREE.Group();
      rig.name='garage-opener-rig';
      rig.userData.noBatch=rig.userData.noCollide=true;
      host.add(rig);
      cleanup.push(()=>host.remove(rig));

      const cordMat=new THREE.MeshStandardMaterial({color:0xeeeae0,roughness:.88});
      const redHandleMat=new THREE.MeshStandardMaterial({
        color:0xd9231a, roughness:.40, metalness:.06,
        emissive:0x360806, emissiveIntensity:.35
      });
      disposables.push(cordMat,redHandleMat);

      // Trolley carriage riding cleanly along the galvanized opener rail.
      const trolley=new THREE.Group();
      trolley.name='garage-trolley';
      trolley.position.set(startTrolleyX,railY,w);
      rig.add(trolley);
      addDetail(trolley,trackGeo(plainBox(.18,.062,.086)),galvMat,0,0,0);
      addDetail(trolley,trackGeo(plainBox(.076,.042,.040)),galvDark,.015,-.042,0);
      addDetail(trolley,trackGeo(plainBox(.064,.016,.018)),galvDark,-.052,-.056,0);

      // Articulated steel J-arm pinned directly between top panel clevis & trolley.
      const armBar=new THREE.Mesh(trackGeo(plainBox(.014,1,.028)),galvMat);
      armBar.userData.noBatch=armBar.userData.noCollide=true;
      rig.add(armBar);
      const armPin=new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(.007,.007,.044,8)),galvDark);
      armPin.rotation.x=Math.PI/2;
      armPin.userData.noBatch=armPin.userData.noCollide=true;
      rig.add(armPin);

      // Thin white braided emergency release cord + crimson-red T-bar handle + white knot (t091/t093).
      const cordGeo=trackGeo(new THREE.CylinderGeometry(.0035,.0035,1,6));
      const cordMesh=new THREE.Mesh(cordGeo,cordMat);
      cordMesh.userData.noBatch=cordMesh.userData.noCollide=true;
      cordMesh.name='garage-release-cord';
      rig.add(cordMesh);

      const handleGrp=new THREE.Group();
      handleGrp.userData.noBatch=handleGrp.userData.noCollide=true;
      handleGrp.name='garage-release-handle';
      rig.add(handleGrp);
      addDetail(handleGrp,trackGeo(plainBox(.022,.019,.098)),redHandleMat,0,0,0);
      const collarGeo=trackGeo(new THREE.CylinderGeometry(.0085,.011,.024,8));
      addDetail(handleGrp,collarGeo,redHandleMat,0,.018,0);
      const knotGeo=trackGeo(new THREE.SphereGeometry(.0065,6,5));
      addDetail(handleGrp,knotGeo,cordMat,0,-.012,0);

      // Upgrade the opener motor light lens + subtle Layer-2 courtesy glow halo (t091/t093).
      const lens=host.children.find(o=>{
        const b=o.geometry?.parameters,p=o.position;
        return o.geometry?.type==='BoxGeometry' && Math.abs(p.z-w)<.12 &&
          p.x>3.1 && p.x<3.6 && p.y>2.1 && p.y<2.45 && b.width<.08 && b.depth>.14 && b.depth<.36;
      });
      if(lens){
        const prevMat=lens.material;
        const lensMat=new THREE.MeshStandardMaterial({
          color:0xfff7e2, roughness:.32,
          emissive:new THREE.Color(0xfff0c4), emissiveIntensity:.45
        });
        lens.material=lensMat;
        lens.userData.noBatch=true;
        disposables.push(lensMat);
        cleanup.push(()=>{lens.material=prevMat;});

        const haloMat=new THREE.MeshBasicMaterial({
          map:textures?.glowTex || null,
          color:0xffe8b0, transparent:true, opacity:0,
          depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide
        });
        disposables.push(haloMat);
        const halo=new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(.58,.46)),haloMat);
        halo.position.set(lens.position.x-.03,lens.position.y-.04,lens.position.z);
        halo.rotation.y=-Math.PI/2;
        halo.layers.set(2);
        halo.userData.noBatch=halo.userData.noCollide=true;
        rig.add(halo);

        const haloDown=new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(.52,.52)),haloMat);
        haloDown.position.set(lens.position.x+.12,lens.position.y-.12,lens.position.z);
        haloDown.rotation.x=Math.PI/2;
        haloDown.layers.set(2);
        haloDown.userData.noBatch=haloDown.userData.noCollide=true;
        rig.add(haloDown);

        updateOpenerLight=glow=>{
          lensMat.emissiveIntensity=.38+1.35*glow;
          haloMat.opacity=.42*glow;
          halo.visible=haloDown.visible=glow>.01;
        };
        updateOpenerLight(lightGlow);
      }

      const topPanel=panels[parts-1];
      const baseCordLen=.56;
      return k=>{
        // Exact world-aligned clevis position on panels[3] in host (rg) coordinates.
        const rot=topPanel.rotation.z, c=Math.cos(rot), sn=Math.sin(rot);
        const clevisX=d+topPanel.position.x+.072*c-.13*sn;
        const clevisY=topPanel.position.y+.072*sn+.13*c;

        const trolleyX=Math.min(3.26,Math.max(startTrolleyX,clevisX+.34));
        const pivotY=railY-.045;
        trolley.position.set(trolleyX,railY,w);

        const dx=trolleyX-clevisX, dy=pivotY-clevisY;
        const armLen=Math.max(.08,Math.hypot(dx,dy));
        armBar.position.set((clevisX+trolleyX)/2,(clevisY+pivotY)/2,w);
        armBar.scale.y=armLen;
        armBar.rotation.z=-Math.atan2(dx,dy);
        armPin.position.set(trolleyX,pivotY,w);

        // Retract the white cord & crimson T-handle clear of the rider's head when open.
        const cordX=trolleyX-.052;
        const cordTop=railY-.062;
        const cordLen=baseCordLen*(1-.74*k);
        cordMesh.scale.y=cordLen;
        cordMesh.position.set(cordX,cordTop-cordLen/2,w);
        handleGrp.position.set(cordX,cordTop-cordLen-.01,w);
      };
    }

    linkage=connect();
    const prevMeshVis=mesh.visible;
    mesh.visible=false;
    cleanup.push(()=>{
      mesh.visible=prevMeshVis;
      for(const dObj of disposables) dObj.dispose?.();
    });
    for(const p of panels) p.material=[material,steelIn];
    pose();
  }
  function reset(){
    clearInterior();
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
    lightTimer=18;
    if(!open) block(true);
    return true;
  }
  function tick(dt,depth,along){
    if(!grid) return;
    if(locked()) return reset();
    if(!open && progress>0 && occupied(depth,along)){ open=true; lightTimer=18; }
    const t=Math.max(0,Math.min(1,progress+(open?dt:-dt)/seconds));
    const isMoving=t!==progress;
    if(isMoving){
      progress=t;
      lightTimer=Math.max(lightTimer,16);
      pose();
    }
    if(lightTimer>0) lightTimer=Math.max(0,lightTimer-dt);
    const targetGlow=lightTimer>0 ? Math.min(1,lightTimer/2.5) : 0;
    if(Math.abs(targetGlow-lightGlow)>.005){
      lightGlow+=(targetGlow-lightGlow)*Math.min(1,dt*5.5);
      updateOpenerLight?.(lightGlow);
    }
    block(!open || progress<1);
  }
  function restore(state){
    if(!grid || locked() || !Number.isFinite(state?.progress)) return;
    open=!!state.open;
    progress=Math.min(1,Math.max(0,state.progress));
    pose();
    block(!open || progress<1);
  }
  function setDaylight(factor){
    if(!Number.isFinite(factor)) return;
    const clamped=Math.max(0,Math.min(1,factor));
    if(Math.abs(clamped-daylight)<.01) return;
    daylight=clamped;
    updateDaylight?.(daylight);
  }
  pose();
  return {point,bounds,bind,interior,toggle,tick,reset,restore,setDaylight,snapshot:()=>({progress,open}),
    canRide(depth,along){
      if(!rideDepth || Math.abs(along-w)>width/2-.32 || depth>rideDepth)return false;
      if(depth<d-.54)return true;
      return !!grid && !locked() && (!blocked || depth>d+.54);
    },
    get open(){return open;}, get progress(){return progress;},
    get moving(){return progress>0 && progress<1;},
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
