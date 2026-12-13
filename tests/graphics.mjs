import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tileBlur, trackLight, contactShade, coat } from '../js/graphics.js';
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
