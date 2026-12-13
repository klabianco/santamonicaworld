// Each named function builds one independent visual detail in anchor-local metres.
// Use "world" for a global position or "placeId/packId" for a streamed area.
// Keep materials and parameters local so edits can be detected independently.
export const details = {
  'mv/finisterra/house': {
    porchLight({THREE,root,std,night=()=>0}) {
      // 0:43 and 0:59. The lantern is just above the plaque, below the
      // door head. Frosted glass in sunlight, a warm glow after dusk.
      root.position.set(1.45,1.77,3.06);
      const bronze=std(0x412d22,.40,.48);
      const rim=std(0x211c1b,.46,.37);
      const glass=std(0xddd8ca,.52);
      function part(geometry,material,x,y,z){
        const mesh=new THREE.Mesh(geometry,material);
        mesh.position.set(x,y,z);
        root.add(mesh);
        return mesh;
      }
      part(new THREE.BoxGeometry(.024,.235,.104),bronze,.137,0,0);
      part(new THREE.BoxGeometry(.093,.033,.038),rim,.095,.104,0);
      const ring=(top,bottom,h,y,mat)=>part(new THREE.CylinderGeometry(top,bottom,h,6),mat,0,y,0);
      const pane=ring(.093,.071,.216,0,glass);
      pane.name='porch-glass';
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
      // Two pairs of red and brass ornaments hung on the finials.
      const red=std(0xad1421,.24,.38), brass=std(0xd8a94e,.29,.55);
      const ball=new THREE.SphereGeometry(.026,10,7);
      for(const sign of [-1,1]){
        part(ball,brass,-.02,sign*.197,-.024).scale.setScalar(.8);
        part(ball,red,-.038,sign*.21,.015);
      }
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
      const glow=part(new THREE.PlaneGeometry(.88,1.01),wash,.146,-.01,0);
      glow.rotation.y=-Math.PI/2;
      // No extra scene light or render pass. Use the same twilight as the street.
      glass.emissive.setHex(0xffda89);
      // The lamp also lights the stucco around the plaque and the runner.
      const pool=wash.clone();
      const wall=part(new THREE.PlaneGeometry(1.46,2.52),pool,.144,-.27,0);
      wall.rotation.y=-Math.PI/2;
      const foot=part(new THREE.PlaneGeometry(1.98,1.6),pool,-.85,-1.72,-.45);
      foot.rotation.x=-Math.PI/2;
      const sync=()=>{
        const darkness=night();
        glass.emissiveIntensity=darkness;
        wash.opacity=darkness;
        pool.opacity=.62*darkness;
      };
      pane.onBeforeRender=sync;
      sync();
    }
  }
};
