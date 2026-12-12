// The foyer and kitchen plates are part of the floor plan. Keep each circuit
// independent of the shared warm material used by exterior and patio bulbs.
export function install({THREE,rg,y2,add,box,std,tone}){
  const {suiteStart,suiteShift}=rg.userData.plan;
  const lights = rg.children.filter(mesh=>mesh.isPointLight);
  const ivory = std(0xf4f0e6,.58);
  const fittings = rg.children.filter(mesh=>mesh.isMesh && mesh.material?.isMeshBasicMaterial &&
    mesh.material.color.getHex()===0xfff0cc);
  function circuit(id,name,level,d,w,h,yaw,existing,x,z,fixture){
    const light = lights.find(l=>Math.abs(l.position.x-x)<.1 && Math.abs(l.position.z-z)<.1);
    if(!light) return;
    const power = light.intensity;
    const bulbs = new THREE.MeshBasicMaterial({color:0xfff0cc});
    for (const mesh of fittings){
      const p=mesh.position;
      if(fixture(p.x,p.y-y2,p.z)){
        mesh.material=bulbs;
        mesh.userData.noBatch=true;
      }
    }
    // A flush ceiling diffuser gives direct feedback downstairs, where the
    // existing point lights are tucked just above the ceiling.
    if(level===1){
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(.135,.135,.024,20),bulbs);
      lens.position.set(x,2.507,z);
      lens.userData.noBatch=true;
      rg.add(lens);
    }
    const plate = new THREE.Group();
    plate.position.set(d,h+(level===2?y2:0),w);
    plate.rotation.y=yaw;
    rg.add(plate);
    if(!existing) box(plate,.08,.12,.012,0,0,-.006,ivory);
    const rocker = box(plate,.036,.071,.012,0,0,.007,ivory);
    rocker.userData.noBatch=true;
    const indicator = new THREE.MeshBasicMaterial({color:0xffce73});
    const led = box(rocker,.016,.004,.002,0,.021,.0065,indicator);
    led.userData.noBatch=true;
    let on=true;
    function update(){
      // Keeping intensity at zero preserves the renderer's compiled light count.
      light.intensity=on?power:0;
      bulbs.color.setHex(on?0xfff0cc:0x797973);
      rocker.rotation.x=on?-.16:.16;
      indicator.color.setHex(on?0xffce73:0x474442);
    }
    update();
    add({
      save:()=>on, restore(value){on=value; update();},
      id:'light-'+id,level,d,w,h,reach:1.22,
      label:()=> '💡 '+name+' lights '+(on?'off':'on'),
      go(){
        on=!on;
        update();
        tone(on?870:655,.038,'triangle',.035);
        tone(on?440:380,.024,'sine',.025,.02);
      }
    });
  }
  const none=()=>false;
  circuit('foyer','Foyer',1,3.01,3.834,1.18,Math.PI,true,2.2,2.2,none);
  circuit('garage','Garage',1,3.08,4.012,1.18,0,false,3.8,6.4,none);
  circuit('living','Living room',2,5.67,6.068,1.18,Math.PI,false,5.65,3.18,
    (d,h,w)=>d>7.8 && d<8.5 && w<2.4 && Math.abs(h-2.07)<.02);
  circuit('kitchen','Kitchen',2,10.189,2.435,1.18,-Math.PI/2,true,12.1,2.1,
    (d,h,w)=>d>11 && d<13 && w<2.5 && Math.abs(h-2.65)<.02);
  circuit('suite','Suite',2,suiteStart+.012,6.71,1.32,Math.PI/2,false,7.84+suiteShift,7.44,
    (d,h,w)=>d>7.4+suiteShift && d<8.3+suiteShift && Math.abs(w-7.44)<.05 && Math.abs(h-2.474)<.02);
}
