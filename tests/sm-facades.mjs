import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {init,buildSMCT,buildWil530,buildSixth1519,buildSite1435,buildNBeach} from '../places/sm_stage2.js';

const THREE = createRequire(import.meta.url)('../wild-walk/three.js');
const boxes = [], solids = [];
const P3 = (s,t,y) => [s,y,t];
const landH = (s,t) => .015*s-.025*t;
const spec = (s,t0,ht)=>[{s,t0,ht,c:0xffffff}];
init({
  THREE,landH,XST:{broadway:-207},LAND_BOXES:boxes,addSolid:(...p)=>solids.push(p),
  std:color=>new THREE.MeshStandardMaterial({color}),
  canvasTex:()=>new THREE.Texture(),mergeStatic(){},
  NBEACH:[{s:275.2,t:-1111.8,ht:5.8},{},{},{}],
  CITY:{bldgs:[
    {box:[275.2,-1111.8,313,-1095.6],base:1,top:7,h:6},
    {box:[1031.8,-724.4,1076.8,-675],top:70,h:41.8},
    {box:[961.2,-816.7,1006.6,-771.4],top:35,h:8.4},
    {box:[1030.6,-195.2,1076,-161],top:50,h:21.3}
  ]},
  SMCT:spec(1031.8,-724.4,6), WIL530:spec(961.2,-816.7,18.4),
  SIXTH1218:spec(0,0,1), SIXTH1519:spec(1030.6,-195.2,17.6)
});
const run=r=>{ if(r?.next) for(const _ of r); };   // (some builders work in slices)
for(const build of [buildSMCT,buildWil530,buildSixth1519]){
  const group=new THREE.Group();
  run(build(group,P3));
  assert.equal(boxes.length,1);
  const box=boxes.pop();
  let hit=false;
  group.traverse(o=>{
    if(o.geometry?.type!=='BoxGeometry')return;
    const {min,max}=new THREE.Box3().setFromObject(o);
    const bounds=[min.x,min.z,max.x,max.z,max.y];
    if(bounds.every((v,i)=>Math.abs(v-box[i])<.001))hit=true;
  });
  assert(hit,build.name+' tower collision must match the raised roof mesh');
}

const beach=new THREE.Group(), roofs=[];
run(buildNBeach(beach,P3));
beach.traverse(mesh=>{
  if(mesh.material?.color.getHex()===0x6b4b3f && mesh.material.side===THREE.DoubleSide) roofs.push(mesh);
});
assert(roofs.length>=2,'North Beach houses have double-sided hipped roofs');
assert(roofs.every(m=>m.material===roofs[0].material),'same-color roofs share their material');

const site=new THREE.Group();
run(buildSite1435(site,P3));
const sides=site.children[0].children.filter(m=>m.geometry?.type==='BufferGeometry'&&m.geometry.attributes.uv);
assert.equal(sides.length,4);
for(const mesh of sides){
  const pos=mesh.geometry.attributes.position;
  for(let i=0;i<pos.count;i+=6){
    const s=pos.getX(i),t=pos.getZ(i);
    assert(Math.abs(pos.getY(i)-landH(s,t))<.001,'panel follows street grade');
    for(let j=0;j<=10;j++){
      const x=s+(pos.getX(i+1)-s)*j/10,z=t+(pos.getZ(i+1)-t)*j/10;
      assert(solids.some(([a,b,r])=>Math.hypot(a-x,b-z)<r+.3),'no walking between posts');
    }
  }
}
console.log('Verified North Beach roofs, three raised roofs and four graded, solid construction fences');
