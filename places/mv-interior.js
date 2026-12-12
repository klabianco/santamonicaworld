// Moving parts are installed after the static camera and footing survey.
export function install({THREE,rg,y2,stair,box,frame,withAvatar}){
  const {d1,w0,w1}=stair;
  const enamel=new THREE.MeshStandardMaterial({color:0xf6f6f4,emissive:0x787771,roughness:.54});
  const post=(g,w,width=.025)=>box(g,.027,.78,width,0,.4,w,enamel);
  // The latch is on the right seen from below (2:19). Fold back toward
  // the stairs, clear of the pulled-out chair and the path to the kitchen.
  const pivot=w0+.093, span=w1-pivot-.068;
  const frameD=d1+.046;
  const fixed=new THREE.Group(), leaf=new THREE.Group();
  fixed.position.set(frameD,y2,pivot);
  leaf.name='stair-gate'; fixed.add(leaf); rg.add(fixed);
  post(fixed,-.025,.037); post(fixed,span+.025,.037);
  for(const h of [.04,.764]){
    box(leaf,.028,.031,span,0,h,span/2,enamel);
    box(fixed,.046,.052,.049,0,h,0,enamel);
  }
  for(let i=0;i<=12;i++) post(leaf,span*i/12,(i===0 || i===12) ? .024 : .012);
  box(leaf,.061,.065,.164,.002,.75,span-.064,enamel);
  box(fixed,.045,.04,.051,0,.75,span+.026,enamel);
  // Both leaves turn away from the centreline. Start at a walking reach,
  // hold open during the turn, and never sweep through an arriving player.
  function swing(node,from,to,range){
    let progress=0,hold=0;
    frame((dt,d,w,level)=>{
      const distance=level ? range(d,w,level) : Infinity;
      if(distance<1.55) hold=.85;
      else hold=Math.max(0,hold-dt);
      const clearance=Math.min(1,Math.max(0,(1.55-distance)/.52));
      progress=Math.max(clearance,Math.min(1,Math.max(0,progress+dt*(hold?3.2:-1.55))));
      node.rotation.y=from+(to-from)*progress*progress*(3-2*progress);
    });
  }
  swing(leaf,0,-Math.PI/2,(d,w)=>{
    if(w>w1+.04 && d<d1-.15)return Infinity;
    return Math.hypot(d-frameD,Math.max(pivot-w,0,w-w1));
  });

  // The smooth white door is hinged on the street side (1:19–1:21).
  // The garage face is flush with the jamb when closed.
  const entry=rg.userData.garageEntry;
  const slab=new THREE.Group();
  slab.name='foyer-garage-door';
  slab.position.set(entry.d+.02,.008,entry.w-.02);
  slab.rotation.y=Math.PI/2;
  rg.add(slab);
  const dark=new THREE.MeshStandardMaterial({color:0x302724,metalness:.44,roughness:.51});
  const length=entry.width-.024;
  box(slab,.038,2.017,length,0,1.009,length/2,enamel);
  for(const sign of [-1,1]){
    const plate=new THREE.Mesh(new THREE.CylinderGeometry(.034,.034,.012,16),dark);
    plate.rotation.z=Math.PI/2; plate.position.set(sign*.025,1,length-.058); slab.add(plate);
    box(slab,.04,.019,.02,sign*.046,1,length-.058,dark);
    box(slab,.017,.017,.121,sign*.064,1,length-.105,dark);
  }
  swing(slab,Math.PI/2,0,(d,w,level)=>{
    if(level!==1 || d>3.65 || d<1.58) return Infinity;
    return Math.hypot(w-entry.w,Math.max(entry.d-d,0,d-entry.d-entry.width));
  });

  // Slide the right panel behind the left, in its own track. Allow for
  // shoulder clearance when approaching at speed or during a scene swap.
  const {start,end}=rg.userData.nookSlider;
  const slider=new THREE.Group(), width=end-start;
  slider.name='nook-slider';
  slider.position.set(start,y2+.036,5.138);
  rg.add(slider);
  const glass=new THREE.MeshStandardMaterial({color:0xc6e0eb,transparent:true,
    opacity:.16,depthWrite:false,roughness:.19,side:THREE.DoubleSide});
  box(slider,width-.044,2.015,.008,width/2,1.035,0,glass);
  for(const d of [.022,width-.022]) box(slider,.044,2.079,.037,d,1.0395,0,enamel);
  for(const y of [.031,2.048]) box(slider,width,.062,.041,width/2,y,0,enamel);
  for(const sign of [-1,1]){
    for(const h of [.89,1.04]) box(slider,.021,.016,.048,.046,h,sign*.034,dark);
    box(slider,.019,.166,.019,.046,.965,sign*.052,dark);
  }
  let travel=0, stay=0;
  frame((dt,d,w,level)=>{
    const dist=level===2 ? Math.hypot(w-5.14,Math.max(start-d,0,d-end)) : Infinity;
    stay=dist<1.56 ? .9 : Math.max(0,stay-dt);
    const clearance=Math.max(0,(1.56-dist)/1.08);
    travel=Math.min(1,Math.max(clearance,travel+(stay?1.7:-1.16)*dt));
    slider.position.x=start+width*travel*travel*(3-2*travel);
  });

  // Look through the exact bounds of each mirror from the reflected eye.
  // Limit work to the matching room, and reuse the last view while still.
  let reflecting=false;
  const halfTurn=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI);
  function mirror(name,d,w,height,width,tall,yaw,inRoom,round=false){
    const surface=new THREE.MeshBasicMaterial({color:0xc4bfb1});
    const pane=new THREE.Mesh(round ? new THREE.CircleGeometry(width/2,48) : new THREE.PlaneGeometry(width,tall),surface);
    pane.name=name;
    pane.position.set(d,height,w);
    pane.rotation.y=yaw;
    rg.add(pane);
    const eye=new THREE.Vector3(),last=new THREE.Vector3(),view=new THREE.PerspectiveCamera();
    let target,enabled=false,at=-Infinity,failed=false;
    frame((dt,x,z,level)=>{enabled=!!level && inRoom(x,z,level)});
    surface.addEventListener('dispose',()=>target?.dispose());
    pane.onBeforeRender=(renderer,scene,camera)=>{
      if(!enabled || reflecting || failed || !camera.isPerspectiveCamera || scene.overrideMaterial || renderer.xr?.isPresenting) return;
      const now=performance.now();
      if(now-at<65) return;
      pane.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld));
      if(eye.z<.025 || eye.z>7 || (now-at<300 && last.distanceToSquared(eye)<.000025)) return;
      last.copy(eye); at=now;
      const prev=renderer.getRenderTarget(), shadows=renderer.shadowMap.autoUpdate, auto=scene.matrixWorldAutoUpdate;
      try {
        if(!target){
          const size=round?192:tall>1?512:320;
          target=new THREE.WebGLRenderTarget(Math.round(size*width/tall),size);
          target.texture.repeat.x=-1; target.texture.offset.x=1;
          surface.map=target.texture; surface.color.setHex(0xf7f5f2); surface.needsUpdate=true;
        }
        view.position.copy(eye); view.position.z*=-1;
        pane.localToWorld(view.position);
        pane.getWorldQuaternion(view.quaternion).multiply(halfTurn);
        view.near=eye.z; view.far=eye.z+16;
        view.projectionMatrix.makePerspective(eye.x-width/2,eye.x+width/2,tall/2-eye.y,-tall/2-eye.y,view.near,view.far);
        view.projectionMatrixInverse.copy(view.projectionMatrix).invert();
        view.layers.mask=camera.layers.mask;
        reflecting=true; pane.visible=false;
        renderer.shadowMap.autoUpdate=false; scene.matrixWorldAutoUpdate=false;
        renderer.setRenderTarget(target);
        renderer.clear();
        const draw=()=>renderer.render(scene,view);
        if(withAvatar) withAvatar(draw); else draw();
      } catch(err){
        failed=true; surface.map=null; surface.color.setHex(0xc4bfb1); surface.needsUpdate=true;
        console.warn('Finisterra reflection unavailable',err);
      } finally {
        renderer.setRenderTarget(prev);
        renderer.shadowMap.autoUpdate=shadows; scene.matrixWorldAutoUpdate=auto;
        pane.visible=true; reflecting=false;
      }
    };
  }
  mirror('entry-mirror',2.565,.273,1.057,.69,1.96,0,(d,w,l)=>l===1 && d>1.35 && d<3.63 && w<3.88);
  mirror('mantel-mirror',2.72,3.70,y2+2.11,.555,.555,Math.PI/2,(d,w,l)=>l===2 && d>2.68 && d<6.65 && w<6.1,true);
  mirror('dining-mirror',10.145,1.675,y2+1.365,.714,.606,-Math.PI/2,(d,w,l)=>l===2 && d>4.8 && d<10.21 && w<3.65);
  mirror('sink-mirror',14.069,2.85,y2+1.35,.32,.32,-Math.PI/2,(d,w,l)=>l===2 && d>10.19 && d<14.12 && w<4.2,true);
}
