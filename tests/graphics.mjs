import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tileBlur, trackLight, contactShade, coat, grassBorder, stillWater, treeCrown, windTime, contactOutput } from '../js/graphics.js';
import { shadeRoom } from '../js/shelter.js';
import { createPlants } from '../js/foliage.js';
import { decodeSky } from '../js/sky-worker.js';
const T=createRequire(import.meta.url)('../wild-walk/three.js');

// The accelerated filter should match periodic convolution across tile seams.
for (const r of [1,3,4,5]) {
  const n=16, input=Float32Array.from({length:n*n},(_,i)=>Math.sin(i*19));
  const result=tileBlur(input,n,r);
  for (let i=0;i<input.length;i++) {
    const x=i%n,y=Math.floor(i/n);
    let sum=0;
    for (let j=-r;j<=r;j++) for (let k=-r;k<=r;k++) sum+=input[(y+j+n)%n*n+(x+k+n)%n];
    assert.ok(Math.abs(result[i]-sum/((2*r+1)**2))<1e-6);
  }
}

const sun=new T.DirectionalLight();
sun.shadow.camera.left=-18;
sun.shadow.camera.right=18;
sun.shadow.mapSize.set(2048,2048);
const p=new T.Vector3(135000,217.52,-301.5);
for (const dir of [new T.Vector3(.75,.06,-.25).normalize(),new T.Vector3(0,1,0)]) {
  trackLight(sun,dir,p.x,p.y,p.z,0,true);
  assert.ok(sun.target.position.distanceTo(p)<36/2048);
  assert.ok(sun.position.clone().sub(sun.target.position).distanceTo(dir.clone().multiplyScalar(70))<1e-9);
  assert.equal(sun.shadow.needsUpdate,true);
  sun.shadow.map={};
  sun.shadow.needsUpdate=false;
  trackLight(sun,dir,p.x,p.y,p.z,10,true);
  assert.equal(sun.shadow.needsUpdate,false);
  trackLight(sun,dir,p.x,p.y+1,p.z,20,true);
  assert.equal(sun.shadow.needsUpdate,true);
  trackLight(sun,dir,p.x,p.y,p.z,30,false);
  assert.equal(sun.shadow.needsUpdate,false);
  trackLight(sun,dir,p.x,p.y,p.z,40,true);
  assert.equal(sun.shadow.needsUpdate,true);
  sun.shadow.map=null;
}

const scene=new T.Scene(), place=contactShade(T,scene), foot=scene.children[0];
place(p.x,p.y,p.z,.6);
assert.ok(foot.visible && foot.position.y>p.y);
const opacity=foot.material.opacity;
place(p.x,p.y,p.z,.6,.5);
assert.ok(foot.material.opacity<opacity);
place();
assert.ok(!foot.visible);
assert.equal(scene.children.length,1);

const keys=new Set();
for (const kind of ['aggregate','limestone','render','terrain','timber','leaves']) {
  const mat=coat(new T.MeshStandardMaterial(),kind,{});
  const shader={...T.ShaderLib.standard,uniforms:{}};
  mat.onBeforeCompile(shader);
  keys.add(mat.customProgramCacheKey());
  assert.equal(mat.userData.detail,kind);
  assert.ok(shader.vertexShader.includes('instanceMatrix*surfacePos'));
  assert.ok(shader.fragmentShader.includes('roughnessFactor=clamp'));
  assert.equal(shader.uniforms.uSurface.value.length,4);
}
assert.equal(keys.size,1);

// A known RGBE scanline with both literal and repeated runs, then real assets.
const header=Buffer.from('#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y 1 +X 8\n');
const scan=Buffer.from([2,2,0,8,136,255,136,0,136,255,8,126,127,128,129,130,131,132,133]);
const sample=decodeSky(Buffer.concat([header,scan]));
assert.deepEqual([...sample.data.slice(8,16)],[15360,0,15360,15360,16384,0,16384,15360]);
assert.throws(()=>decodeSky(Buffer.concat([header,scan.subarray(0,12)])));
for (const [file,w] of [['sky_s',1024],['sky',2048]]) {
  const {data,width,height}=decodeSky(readFileSync(new URL('../assets/'+file+'.hdr.wasm',import.meta.url)));
  assert.equal(width,w);
  assert.equal(height,w/2);
  assert.equal(data.length,w*w*2);
  assert.ok(data.some((v,i)=>i%4!==3 && v>15360));
  assert.ok(!data.some(v=>v>31743));
  const hazy=decodeSky(readFileSync(new URL('../assets/'+file+'.hdr.wasm',import.meta.url)),true);
  const mid=height*width*2;
  assert.equal(hazy.data[0],data[0]);
  assert.equal(hazy.data[data.length-2],data[data.length-2]);
  assert.ok(hazy.data[mid+2]>hazy.data[mid]);
  assert.ok(hazy.data[mid+1]>data[mid+1]);
  assert.ok(!hazy.data.some(v=>v>31743));
  assert.ok(hazy.data.every((v,i)=>i%4!==3 || v===15360));
}
console.log('Checked material batching, noise, shadows and both HDR skies');

// A thin cosmetic layer must not make the slope detector reject a walking
// step. Use the actual height sampler and keep bridge decks independent.
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const section=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const pack={visiblePaving:[]};
const floorAt=new Function('packAtWorld',
  section('function indexPavement(', 'function placeWalkH(')+
  section('function visibleFloor(', 'function render3D(')+
  'return {visibleFloor,indexPavement}')(()=>pack);
const base=35, surface=h=>floorAt.indexPavement([0,h,0, 1,h,0, 0,h,1]);
pack.visiblePaving.push(surface(base+.05),surface(base+.095),surface(base+3));
assert.equal(floorAt.visibleFloor(.2,.2,base),base+.095);
assert.equal(floorAt.visibleFloor(.8,.8,base),base);
assert.equal(pack.pavement,undefined);
assert.ok(!section('function placeWalkH(', 'function placeName(').includes('visiblePaving'));
console.log('Checked overlapping paving and independent walking height');

// Run the real hooks against Three's built-in shaders.
function shaderFor(material,name){
  const shader={...T.ShaderLib[name],uniforms:{}};
  material.onBeforeCompile(shader);
  return shader;
}
const sunRay=new T.Vector3(.3,.7,-.2).normalize(), ripple=new T.Texture();
const water=shaderFor(stillWater(T,0x335881,ripple,sunRay,new T.Color(),new T.Color()),'standard');
assert.equal(water.uniforms.uRippleMap.value,ripple);
assert.equal(water.uniforms.uSunDir.value,sunRay);
assert.equal(water.uniforms.uFlowTime,windTime);
assert.ok(water.vertexShader.includes('vFlow='));
assert.ok(water.fragmentShader.includes('vec2 ripple='));
const tuft=grassBorder(T,()=>.5,[[10,0,12],[35,1,-4]]);
assert.equal(tuft.count,2);
assert.equal(tuft.userData.noCollide,true);
const matrix=new T.Matrix4();
tuft.getMatrixAt(1,matrix);
assert.deepEqual(new T.Vector3().setFromMatrixPosition(matrix).toArray(),[35,1,-4]);
assert.equal(shaderFor(tuft.material,'lambert').uniforms.uWind,windTime);
const mock=new Proxy({},{get:()=>()=>{}});
globalThis.document={createElement:()=>({getContext:()=>mock})};
let resizes=0;
const plants=createPlants(T,canvas=>{resizes++;return canvas;});
assert.equal(resizes,0);
const tree=treeCrown(T,plants,2,()=>.5,sunRay), flower=treeCrown(T,plants,1,()=>.5,sunRay,1);
const palm=treeCrown(T,plants,3,()=>.5,sunRay,0,'fan');
assert.equal(resizes,1);
assert.equal(palm.material.map,tree.material.map);
assert.equal(tree.material.vertexColors,false);
delete globalThis.document;
assert.equal(tree.material.map,flower.material.map);
assert.equal(tree.geometry.attributes.position.count,tree.geometry.attributes.uv.count);
assert.equal(shaderFor(tree.material,'lambert').uniforms.uBreeze,windTime);
assert.equal(shaderFor(flower.material,'lambert').uniforms.uBloom.value,1);
assert.ok(shaderFor(tree.material,'lambert').fragmentShader.includes('float cluster'));

// Resizing and switching between full GTAO and the contact filter should
// use the right depth attachment with no extra draw or history buffer.
const buffers={readBuffer:{width:1280,height:720},writeBuffer:{width:1280,height:720}};
const view=new T.PerspectiveCamera(60,16/9,.05,4000);
let draws=0;
const out={material:{uniforms:{},fragmentShader:'void main() { gl_FragColor = texture2D( tDiffuse, vUv ); }'},render(){draws++;}};
contactOutput(T,buffers,out,view);
out.contact=true;
out.render(null,buffers.writeBuffer,buffers.readBuffer);
const uniforms=out.material.uniforms;
assert.equal(uniforms.uSceneDepth.value,buffers.readBuffer.depthTexture);
assert.equal(uniforms.uCamera.value.w,1);
out.contact=false;
buffers.writeBuffer.width=960;
out.render(null,buffers.readBuffer,buffers.writeBuffer);
assert.equal(uniforms.uTexel.value.x,1/960);
assert.equal(uniforms.uSceneDepth.value,buffers.writeBuffer.depthTexture);
assert.equal(uniforms.uCamera.value.w,0);
assert.equal(draws,2);
assert.ok(out.material.fragmentShader.includes('*contact()'));
console.log('Checked shared breeze, vegetation, water, depth and resize');

// An architectural bake must never tint shared paint, overwrite custom UVs,
// shift the footprint of a wall or bake the closed position of a drawer.
function interior(lightweight){
  const room=new T.Group();
  room.position.set(120064,217,90);
  room.rotation.y=1.17;
  const paint=new T.MeshStandardMaterial({emissive:0x404040});
  const wall=new T.Mesh(new T.BoxGeometry(4,2.8,.15),paint);
  const cabinet=new T.Mesh(new T.BoxGeometry(2,.65,.51),paint);
  cabinet.position.set(0,.7,.32);
  const moving=new T.Group(), drawer=cabinet.clone(), trim=cabinet.clone();
  moving.name='drawer';
  moving.add(drawer);
  trim.geometry=trim.geometry.clone();
  trim.geometry.attributes.uv.setX(18,.93);
  const light=new T.PointLight(0xffffff,3.3,8);
  light.position.set(0,1.5,1.5);
  room.add(wall,cabinet,moving,trim,light);
  room.updateMatrixWorld(true);
  const before=new T.Box3().setFromObject(wall);
  const original=drawer.geometry, custom=trim.geometry;
  for(const _ of shadeRoom(T,room,lightweight)){}
  assert.ok(new T.Box3().setFromObject(wall).equals(before));
  assert.equal(trim.geometry,custom);
  assert.equal(drawer.geometry,original);
  assert.equal(drawer.material,paint);
  assert.equal(paint.emissiveIntensity,1);
  assert.ok(wall.material.vertexColors && wall.material!==paint);
  const c=wall.geometry.attributes.color;
  assert.ok(c.array.every(Number.isFinite));
  assert.ok(Math.min(...c.array)<.55 && Math.max(...c.array)>.83);
  assert.equal(light.distance,6);
  return c.count;
}
assert.ok(interior(false)>interior(true));
console.log('Checked architectural shading and moving object isolation');

// A stable 30 Hz browser should retain detail, but a 60 Hz display
// running a slow scene must still be allowed to lower quality.
const probe=section('const displayCadence =','(function sampleBootCadence');
const meter=new Function(probe+'return displayCadence');
for(const [ms,limited] of [[1000/30,true],[1000/60,false],[1000/24,false]]){
  const clock=meter();
  for(let i=0;i<30;i++)clock.measure(ms+(i%2?3:-3));
  assert.equal(clock.limited,limited);
  for(let i=0;i<30;i++)clock.measure(1000/60);
  assert.equal(clock.limited,false);
  for(let i=0;i<30;i++)clock.measure(1000/30);
  assert.equal(clock.limited,false);
}
console.log('Checked adaptive quality on slow, capped and fast displays');
