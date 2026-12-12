// Moving parts are installed after the static camera and footing survey.
export function install({THREE,rg,y2,stair,box,frame,withAvatar,add,tone}){
  const {d1,w0,w1}=stair;
  const {suiteShift,stepD,lampWall}=rg.userData.plan;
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

  // A fixed open hall door used to cut the tub off from the rest of the
  // room. Both leaves now turn back against a wall and stay clear inside.
  function bathDoor(name,x,z,base,span,closed,open,range){
    const leaf=new THREE.Group();
    leaf.name=name; leaf.position.set(x,y2+base,z);rg.add(leaf);
    const height=name==='suite-bath-door'?2.047:2.002;
    box(leaf,span,height,.034,span/2,height/2+.005,0,enamel);
    for(const side of [-1,1]){
      const rose=new THREE.Mesh(new THREE.CylinderGeometry(.038,.038,.014,16),dark);
      rose.rotation.x=Math.PI/2;rose.position.set(span-.066,.99,.022*side);leaf.add(rose);
      box(leaf,.021,.021,.044,span-.066,.99,.044*side,dark);
      box(leaf,.111,.017,.017,span-.112,.99,.063*side,dark);
    }
    swing(leaf,closed,open,range);
  }
  bathDoor('hall-bath-door',9.91,5.028,.027,.739,0,Math.PI-.104,(d,w,l)=>
    l===2 && w>3.76 && d>8.46 && d<11.28 ? Math.hypot(Math.max(0,w-5.04),Math.max(0,9.91-d,d-10.65)) : Infinity);
  bathDoor('suite-bath-door',7.101+suiteShift,7.826,.183,.861,Math.PI/2,0,(d,w,l)=>
    l===2 && w>6.2 && w<9.12 && d<8.54+suiteShift ? Math.hypot(Math.max(0,7.1+suiteShift-d),Math.max(0,6.96-w,w-7.83)) : Infinity);

  // Slide the right panel behind the left, in its own track. Allow for
  // shoulder clearance when approaching at speed or during a scene swap.
  const {start,end}=rg.userData.nookSlider;
  const glass=new THREE.MeshStandardMaterial({color:0xc6e0eb,transparent:true,
    opacity:.16,depthWrite:false,roughness:.19,side:THREE.DoubleSide});
  function patioDoor(name,x,z,width,yaw,trim){
    const slider=new THREE.Group();
    slider.name=name;slider.rotation.y=yaw;
    slider.position.set(x,y2+.036,z);rg.add(slider);
    box(slider,width-.044,2.015,.008,width/2,1.035,0,glass);
    for(const d of [.022,width-.022]) box(slider,.044,2.079,.037,d,1.0395,0,trim);
    for(const y of [.031,2.048]) box(slider,width,.062,.041,width/2,y,0,trim);
    for(const sign of [-1,1]){
      for(const h of [.89,1.04]) box(slider,.021,.016,.048,.046,h,sign*.034,dark);
      box(slider,.019,.166,.019,.046,.965,sign*.052,dark);
    }
    const dx=Math.cos(yaw),dz=-Math.sin(yaw);
    let travel=0,stay=0;
    frame((dt,d,w,level)=>{
      const along=(d-x)*dx+(w-z)*dz, across=(w-z)*dx-(d-x)*dz;
      const dist=level===2?Math.hypot(across,Math.max(-along,0,along-width)):Infinity;
      stay=dist<1.56 ? .9 : Math.max(0,stay-dt);
      const clearance=Math.max(0,(1.56-dist)/1.08);
      travel=Math.min(1,Math.max(clearance,travel+(stay?1.7:-1.16)*dt));
      const offset=width*travel*travel*(3-2*travel);
      slider.position.x=x+dx*offset;slider.position.z=z+dz*offset;
    });
  }
  patioDoor('nook-slider',start,5.138,end-start,0,enamel);
  patioDoor('bunk-slider',11.451+suiteShift,8.516,.872,Math.PI/2,dark);

  // Rolling without slip on three inclined lanes. Use the height drop to
  // compute speed, losing a little energy at each turn and the catch tray.
  const track=rg.userData.marbleTrack;
  const marble=new THREE.Mesh(new THREE.SphereGeometry(.025,14,10),
    new THREE.MeshStandardMaterial({color:0xe62e39,roughness:.21,emissive:0x751122}));
  marble.name='bunk-marble';rg.add(marble);
  const times=[0];
  let speed=0;
  for(let i=1;i<track.length;i++){
    const [w,h]=track[i],[a,b]=track[i-1],length=Math.hypot(w-a,h-b);
    const next=Math.sqrt(speed*speed+10/7*9.81*(b-h));
    times.push(times[i-1]+2*length/(speed+next));
    speed=next*(length<.1 ? .951 : .975);
  }
  const duration=times.at(-1);
  let elapsed=0,running=false;
  function placeBall(){
    const i=times.findIndex(t=>t>=elapsed);
    if(i<1){marble.position.set(11.269+suiteShift,y2+track[0][1]+.031,track[0][0]);return;}
    const [a,b]=track[i-1],[w,h]=track[i];
    let t=(elapsed-times[i-1])/(times[i]-times[i-1]);
    if(i===1)t*=t;
    marble.position.set(11.269+suiteShift,y2+b+(h-b)*t+.031,a+(w-a)*t);
  }
  placeBall();
  add({id:'marble-run',d:11.239+suiteShift,w:7.231,h:1.201,level:2,reach:1.47,radius:.37,minFacing:.48,
    label:()=>running?'🔴 Reset marble':'🔴 Roll marble',
    go(){running=!running;elapsed=0;placeBall();tone(690,.064,'sine',.029);},
    save:()=>[elapsed,running],
    restore(state){
      elapsed=Math.max(0,Math.min(duration,state[0]));
      running=state[1] && elapsed<duration;
      placeBall();
    },
    tick(dt,near){
      if(!running)return;
      elapsed=Math.min(duration,elapsed+dt);
      placeBall();
      if(elapsed>=duration){running=false;if(near)tone(916,.078,'sine',.038);}
    }
  });

  patioDoor('bedroom-slider',2.317,7.346,.854,-Math.PI/2,enamel);
  patioDoor('living-slider',2.317,4.446,.854,-Math.PI/2,enamel);

  // The ensuite door runs behind the fixed right pane, on the inside track.
  const shower=new THREE.Group();
  shower.name='ensuite-slider'; rg.add(shower);
  shower.position.set(7.775+suiteShift,y2+.245,8.448);
  box(shower,.725,1.995,.01,.3625,.998,0,glass);
  for(const x of [.009,.716])box(shower,.018,1.995,.017,x,.998,0,enamel);
  box(shower,.023,.204,.046,.651,.985,-.019,dark);
  let opening=0;
  frame((dt,d,w,l)=>{
    const dist=l===2 && d>7.7+suiteShift && d<8.54+suiteShift ? Math.abs(w-8.4) : Infinity;
    const target=Math.min(1,Math.max(0,(1.14-dist)/.71));
    // Snap only if needed for body clearance on fast approaches and live swaps.
    opening=Math.max(target,opening-1.65*dt);
    shower.position.x=7.775+suiteShift-.685*opening*opening*(3-2*opening);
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
  mirror('hall-mirror',11.205,4.39,y2+1.57,.725,.86,-Math.PI/2,(d,w,l)=>l===2 && d>8.46 && d<11.28 && w>3.76 && w<5.24);
  mirror('vanity-mirror',7.85+suiteShift,6.251,y2+1.696,.739,.863,0,(d,w,l)=>l===2 && d>6.97+suiteShift && d<8.54+suiteShift && w>6.2 && w<9.12);
  mirror('closet-mirror',6.626+suiteShift,7.937,y2+1.239,.619,2.105,Math.PI,(d,w,l)=>l===2 && d>stepD && d<7.08+suiteShift && w>4.86 && w<7.99);
  mirror('bedroom-mirror',6.564,8.235,y2+1.12,.292,1.388,-Math.PI/2,(d,w,l)=>l===2 && d>2.3 && d<6.62 && w>6.2 && w<lampWall);
  mirror('entry-mirror',2.565,.273,1.057,.69,1.96,0,(d,w,l)=>l===1 && d>1.35 && d<3.63 && w<3.88);
  mirror('mantel-mirror',2.72,3.70,y2+2.11,.555,.555,Math.PI/2,(d,w,l)=>l===2 && d>2.68 && d<6.65 && w<6.1,true);
  mirror('dining-mirror',10.145,1.675,y2+1.365,.714,.606,-Math.PI/2,(d,w,l)=>l===2 && d>4.8 && d<10.21 && w<3.65);
  mirror('sink-mirror',14.069,2.85,y2+1.35,.32,.32,-Math.PI/2,(d,w,l)=>l===2 && d>10.19 && d<14.12 && w<4.2,true);
}
