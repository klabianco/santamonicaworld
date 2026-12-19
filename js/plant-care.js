// Points are the rims of actual outdoor planters, in Three.js world metres.
// One short stream serves the whole scene. Dry planters need no frame updates.
export function createPlantCare({THREE, actions, scene, unit, hand, consume, hint, sound, now=()=>performance.now()}){
  let pouring=false, stream;
  const drop=new THREE.Matrix4().makeScale(1,1.45,1);
  const water=()=>{
    const it=hand();
    return it?.water && it.act==='drink' && it.bites>0 ? it : null;
  };

  function pour(player,p,floor,feedback){
    if(!stream){
      stream=new THREE.InstancedMesh(new THREE.SphereGeometry(.012,6,4),
        new THREE.MeshBasicMaterial({color:0x5acbff,transparent:true,opacity:.9,depthWrite:false}),24);
      stream.frustumCulled=false;
    }
    // Keep vertices close to the origin, even far from Santa Monica.
    stream.position.copy(p);
    scene.add(stream);
    pouring=true;
    let elapsed=0;
    const stop=actions.tickWith(tick), off=actions.onLeave(close);
    function close(){
      pouring=false; stop(); off(); scene.remove(stream);
    }
    function tick(dt,o){
      elapsed+=dt;
      const dx=o.x*unit-p.x, dz=o.y*unit-p.z, dist=Math.hypot(dx,dz);
      if(o!==player || !o.onLand || Math.abs(o.gh-floor)>.7 || dist>1.75)return close();
      if(elapsed>=1.2){close();hint(feedback);return;}
      const arm=Math.max(0,1-.6/Math.max(.01,dist)), h=Math.max(.4,o.gh+1.42-p.y);
      const side=.21/Math.max(.3,dist), x=dx*arm+dz*side, z=dz*arm-dx*side;
      for(let i=0;i<stream.count;i++){
        const t=(elapsed*2.1+i/stream.count)%1, r=.06*t*t;
        drop.setPosition(x*(1-t)+r*Math.sin(i*2.4), h*(1-t*t), z*(1-t)+r*Math.cos(i*2.4));
        stream.setMatrixAt(i,drop);
      }
      stream.instanceMatrix.needsUpdate=true;
    }
    tick(0,player);
  }

  return function plant(point,floor,name='plant',radius=.36){
    const p=Array.isArray(point)?new THREE.Vector3(...point):point;
    let next=0;
    return actions.add({
      point:p,kind:'plant',floor,radius,reach:1.45,
      enabled:o=>!pouring && Math.abs(o.gh-floor)<.7 && (!hand() || !!water()) && now()>=next,
      label:()=>water()?'💧 Water '+name:'🪴 How to water '+name,
      go(o){
        const cup=water();
        if(!cup){
          hint('Ask for a free cup of water at a café. Bring it here in your hand.');
          return false;
        }
        next=now()+90000;
        cup.bites--;
        consume(cup);
        const remaining=cup.bites===0?'Cup empty.':cup.bites+(cup.bites===1?' sip left.':' sips left.');
        pour(o,p,floor,'Watered the '+name+'! '+remaining);
        sound(690,.12,'sine',.045);
      }
    });
  };
}
