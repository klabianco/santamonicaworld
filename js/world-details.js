// Each named function builds one independent visual detail in anchor-local metres.
// Use "world" for a global position or "placeId/packId" for a streamed area.
// Keep materials and parameters local so edits can be detected independently.
export const details = {
  'mv/finisterra/house': {
    porchLight({THREE,root,std}) {
      // Wall at d=1.60, over the existing 27826 plaque. Keep the light
      // off the collision grid and use a local wash instead of an extra
      // scene light, so fitting it never recompiles the world's shaders.
      root.position.set(1.45,2.125,3.10);
      const bronze=std(0x412d22,.40,.48);
      const rim=std(0x211c1b,.46,.37);
      const glass=new THREE.MeshBasicMaterial({color:0xffe3a4});
      function part(geometry,material,x,y,z){
        const mesh=new THREE.Mesh(geometry,material);
        mesh.position.set(x,y,z);
        root.add(mesh);
        return mesh;
      }
      part(new THREE.BoxGeometry(.024,.235,.104),bronze,.137,0,0);
      part(new THREE.BoxGeometry(.093,.033,.038),rim,.095,.104,0);
      const ring=(top,bottom,h,y,mat)=>part(new THREE.CylinderGeometry(top,bottom,h,6),mat,0,y,0);
      ring(.093,.071,.216,0,glass);
      ring(.105,.105,.019,.116,rim);
      ring(.030,.116,.066,.158,bronze);
      ring(.073,.080,.017,-.115,rim);
      ring(.077,.026,.046,-.146,bronze);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        const bar=part(new THREE.BoxGeometry(.008,.226,.008),rim,.082*Math.sin(a),0,.082*Math.cos(a));
        bar.rotation.set(.102,a,0,'YXZ');
      }
      for(const y of [.20,-.178]) part(new THREE.SphereGeometry(.018,10,7),bronze,0,y,0);
      const side=64,pixels=new Uint8Array(side*side*4);
      for(let i=0;i<side*side;i++){
        const x=(i%side+.5)/side*2-1,y=(Math.floor(i/side)+.5)/side*2-1;
        const light=Math.max(0,1-Math.hypot(x,y));
        pixels.set([255,183,86,Math.round(190*light*light)],4*i);
      }
      const map=new THREE.DataTexture(pixels,side,side);
      map.magFilter=THREE.LinearFilter;
      map.needsUpdate=true;
      const wash=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
      part(new THREE.PlaneGeometry(.88,1.01),wash,.146,-.01,0).rotation.y=-Math.PI/2;
    }
  }
};
