// The tap heights and impact planes follow the three sink meshes in mv.js.
export function install({THREE,rg,y2,add,tone,banner,give}){
  const water = new THREE.MeshBasicMaterial({color:0xbcecff,transparent:true,opacity:.76,depthWrite:false});
  const foam = new THREE.MeshBasicMaterial({color:0xf2ffff,transparent:true,opacity:.86,depthWrite:false,side:THREE.DoubleSide});
  const jet = new THREE.CylinderGeometry(.009,.0055,1,10,1,true);
  const wave = new THREE.RingGeometry(.82,1,24);

  function tap(id,d,w,h,base,kitchen=false){
    const group = new THREE.Group();
    group.position.set(d,y2+base,w);
    group.visible = false;
    rg.add(group);
    const stream = new THREE.Mesh(jet,water);
    group.add(stream);
    const rings = Array.from({length:2}, ()=>{
      const ripple = new THREE.Mesh(wave,foam);
      ripple.rotation.x=-Math.PI/2;
      group.add(ripple);
      return ripple;
    });
    // The glass sits inside the recessed kitchen sink, directly below the spout.
    let fill;
    if(kitchen){
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(.044,.034,.128,20,1,true),
        new THREE.MeshStandardMaterial({color:0xb3dfed,roughness:.15,transparent:true,opacity:.4,depthWrite:false,side:THREE.DoubleSide}));
      glass.position.y=.064;
      const lip = new THREE.Mesh(new THREE.TorusGeometry(.044,.002,5,20),foam);
      lip.rotation.x=Math.PI/2;
      lip.position.y=.128;
      fill=new THREE.Mesh(new THREE.CylinderGeometry(.04,.032,.11,20),water);
      group.add(glass,lip,fill);
    }

    let elapsed=0, running=false, full=false;
    const duration = kitchen ? 2.4 : 8;
    function shut(){
      running=full=group.visible=false;
      elapsed=0;
    }
    function draw(){
      const level=kitchen ? Math.max(0,Math.min(1,(elapsed-.16)/(duration-.16))) : 0;
      const impact=.002+level*.11;
      if(fill){
        fill.scale.y=level;
        fill.position.y=.002+level*.055;
      }
      const span=h-base-impact;
      // Gravity accelerates the leading edge from the spout to the sink.
      const fall=Math.min(span,elapsed*(1.6+4.905*elapsed));
      stream.visible=running && fall>0;
      stream.scale.set(1+.05*Math.sin(31*elapsed),fall,1);
      stream.position.y=h-base-fall/2;
      for(let i=0;i<rings.length;i++){
        const phase=(elapsed*2.2+i*.5)%1;
        const radius=(kitchen ? .031 : .063)*phase;
        rings[i].visible=running && fall>=span;
        rings[i].position.y=impact+.001;
        rings[i].scale.setScalar(radius);
      }
    }
    add({
      save:()=>[elapsed,running,full],
      restore(state){[elapsed,running,full]=state; group.visible=running||full; draw();},
      id,d,w,h,level:2,reach:1.4,
      label:()=>full ? '💧 Take water' : running ? '🚰 Turn off tap' : kitchen ? '💧 Fill a glass' : '🚰 Turn on tap',
      go(){
        if(full){
          if (give({e:'💧',n:'Cup of water',act:'drink',bites:4,water:true})===false) return;
          shut();
          tone(920,.1,'sine',.027);
          return;
        }
        tone(running?260:430,.045,'triangle',.04);
        if(running){shut();return;}
        group.visible=running=true;
        elapsed=0;
        draw();
      },
      tick(dt,near){
        if(!running && !full) return;
        if(!near){shut();return;}
        if(full) return;
        elapsed+=dt;
        if(elapsed>=duration){
          if(!kitchen){shut();return;}
          running=false;
          full=true;
          tone(840,.18,'sine',.035);
          banner('Glass filled','Take the water and tap Drink.');
        }
        draw();
      }
    });
  }

  tap('kitchen-tap',13.768,2.335,1.08,.731,true);
  for(const [id,{d,w,h,base}] of [['hall-tap',rg.userData.hallTap],['suite-tap',rg.userData.suiteTap]])
    tap(id,d,w,h,base);
}
