// Fixtures belong to their real meshes. Coordinates at the boundary are Three.js
// world metres, even when the player and place packs use different local axes.
export function createPublicActions({THREE, unit, player, heading, pitch=()=>0, blocked, sound, lie, track}) {
  const cells = new Map(), updates = new Set(), onLeave = new Set();
  const cell = n => Math.floor(n / 4);
  const vec = p => Array.isArray(p) ? new THREE.Vector3(...p) : p;
  function add(spec) {
    const point = vec(spec.point);
    if (![point.x,point.y,point.z].every(Number.isFinite)) throw Error('Invalid fixture position');
    if(typeof spec.go!=='function' || !((spec.reach??1.65)>0 && (spec.reach??1.65)<=4)) throw Error('Invalid fixture action or reach');
    const item = {...spec,point};
    const key = cell(point.x)+','+cell(point.z);
    if (!cells.has(key)) cells.set(key,new Set());
    const bin = cells.get(key);
    bin.add(item);
    return () => {
      item.removed=true;
      if(bin.delete(item) && !bin.size)cells.delete(key);
    };
  }
  function eligible(o) {
    return o?.onLand && !o.workout && !o.bike && !o.car && !o.customDrive && !o.landJump &&
      !o.skating && !o.vehicle && !o.onBoat && !o.onShip && !o.bison && !o.climb && !o.ride && !o.sleeping && o.sitting==null && !o.looseSeat && Number.isFinite(o.gh);
  }
  function score(item,o,ray) {
    const p=item.point, x=o.x*unit, z=o.y*unit, dx=p.x-x, dz=p.z-z;
    const dist=Math.hypot(dx,dz);
    if (item.removed || dist>(item.reach??1.65) || Math.abs(o.gh-(item.floor??(p.y-1)))>1.05 ||
        (item.enabled && !item.enabled(o,x,z))) return Infinity;
    if (ray) {
      const miss=ray.distanceSqToPoint(p);
      if (miss>(item.radius??.32)**2) return Infinity;
      return miss+dist*.008;
    }
    const a=heading(), facing=(Math.cos(a)*dx+Math.sin(a)*dz)/Math.max(.01,dist);
    if (dist>.55 && facing<-.15) return Infinity;
    // Looking up selects the upper locker, looking down selects the cupboard.
    const target=Math.atan2(p.y-o.gh-1.2, Math.max(.5,dist));
    return dist-.85*facing+.56*Math.abs(target-pitch())-(item.priority||0);
  }
  function select(o,ray) {
    if (!eligible(o) || blocked()) return null;
    const cx=cell(o.x*unit),cz=cell(o.y*unit);
    let best, cost=Infinity;
    for(let i=cx-1;i<=cx+1;i++) for(let j=cz-1;j<=cz+1;j++){
      const bin=cells.get(i+','+j);
      if (!bin) continue;
      for(const item of bin){
        const s=score(item,o,ray);
        if(s<cost){best=item;cost=s;}
      }
    }
    if(!best)return null;
    const label=typeof best.label==='function'?best.label():best.label;
    return {label,fixture:best,go(sleep=false){
      // A cached HUD prompt must not reach back through a teleport or closed menu.
      if(player()!==o || !eligible(o) || blocked() || !Number.isFinite(score(best,o,ray)))return;
      o.tapGoal=null;
      if(best.go(o,sleep===true)!==false)track?.(best.kind||'fixture');
    }};
  }
  function tickWith(fn){updates.add(fn);return ()=>updates.delete(fn);}
  function tick(dt,o){for(const fn of updates)fn(dt,o);}
  function leave(o){for(const fn of onLeave)fn(o);}
  // Subscribe only while something is moving. A second tap reverses smoothly.
  function toggle(spec,apply){
    let on=false, amount=0, stop;
    const animate=dt=>{
      amount=Math.max(0,Math.min(1,amount+(on?1:-1)*dt/(spec.duration||.42)));
      apply(amount*amount*(3-2*amount));
      if(amount===Number(on)){stop();stop=null;}
    };
    const remove=add({...spec,label:()=>on?spec.off:spec.on,go(){
      on=!on;
      if(!stop)stop=tickWith(animate);
      sound(on?530:340,.065,'triangle',.04);
    }});
    return ()=>{stop?.();remove();};
  }
  function bed(spec){
    return add({radius:.65,reach:1.95,...spec,kind:'bed',label:'Lie down',
      go:(_o,sleep)=>lie(vec(spec.center),spec.yaw,spec.name||'the bed',null,sleep)});
  }
  function light(spec,shade,root) {
    const original=shade.material,mat=shade.material=original.clone(),lit=mat.color.clone();
    const light=new THREE.PointLight(0xffd79f,0,3.4,2);
    root.worldToLocal(shade.getWorldPosition(light.position));
    light.position.y-=.12;
    root.add(light);
    shade.userData.noBatch=true;
    const set=p=>{
      light.intensity=2.6*p;
      mat.color.copy(lit).multiplyScalar(.52+.48*p);
      if(mat.emissive){mat.emissive.setHex(0xffd899);mat.emissiveIntensity=p*.8;}
    };
    set(0);
    const remove=toggle({kind:'light',on:'Switch light on',off:'Switch light off',duration:.13,...spec},set);
    return ()=>{remove();light.intensity=0;root.remove(light);shade.material=original;mat.dispose();};
  }
  function water(spec,root,outlet,length,spread=.015){
    let stop, spray, elapsed=0;
    const shower=spread>.1, p=vec(spec.point);
    function close(){
      if(!stop)return;
      stop(); stop=null; onLeave.delete(close); spray.visible=false;
    }
    function run(dt,o){
      elapsed+=dt;
      if(!eligible(o) || o!==player() || Math.abs(o.gh-(spec.floor??p.y-1))>1.05 || elapsed>20 || Math.hypot(o.x*unit-p.x,o.y*unit-p.z)>3.25){close();return;}
      const a=spray.geometry.attributes.position;
      for(let i=0;i<a.count;i+=2){
        const phase=(elapsed*1.55+i*.1459)%1, t=phase*phase, angle=i*2.4;
        const r=spread*(.23+t)*(.4+(i%7)/10);
        const x=Math.cos(angle)*r,z=Math.sin(angle)*r;
        a.setXYZ(i,x,-length*t,z);
        a.setXYZ(i+1,x,-length*Math.min(1,t+(shower?.07:.19)),z);
      }
      a.needsUpdate=true;
    }
    const remove=add({...spec,kind:'water', label:()=>stop?'Turn water off':shower?'Rinse off':'Turn tap on',go(o){
      if(stop){close();return;}
      if(!spray){
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(shower?540:108),3));
        spray=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:0xb7ecff,transparent:true,opacity:.77,depthWrite:false}));
        spray.position.copy(vec(outlet));spray.frustumCulled=false;root.add(spray);
      }
      elapsed=0; spray.visible=true;stop=tickWith(run);onLeave.add(close);run(0,o);
      sound(720,.09,'sine',.025);
    }});
    return ()=>{
      remove();close();
      if(spray){root.remove(spray);spray.geometry.dispose();spray.material.dispose();spray=null;}
    };
  }
  return {onLeave:fn=>{onLeave.add(fn);return ()=>onLeave.delete(fn);},add,select,tickWith,tick,leave,toggle,water,light,bed};
}
