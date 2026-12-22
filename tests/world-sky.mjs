import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { createWorldSky, daylight, skyLocation, skyTime, sunPosition, zooLocation } from '../js/world-sky.js';
import { stillWater } from '../js/graphics.js';
const T = createRequire(import.meta.url)('../wild-walk/three.js');
const html = readFileSync(new URL('../index.html',import.meta.url),'utf8');
const part = (a,b) => html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const rad = Math.PI/180;
const at = deg => ({alt:deg*rad,az:Math.PI/2});
const winter = Date.UTC(2026,11,22,3);
const sm = skyLocation(), wharf = skyLocation(null,true);
const places = vm.runInNewContext(part('const PLACES = [','for (const P of PLACES)')+'PLACES',
  {SF:{X:0},finisterraPlacement:()=>({}),CHRISTMAS_TOUR_MODULE:''});
const cities = [sm,wharf,zooLocation,...places.map(p=>skyLocation(p))];

// The same real instant is night in California and midday in Japan. Preview
// hours refer to the local date, even across midnight and the DST boundary.
for (const g of cities){
  assert.equal(skyTime(g,null,winter),winter);
  const sky = daylight(sunPosition(g,winter),true);
  assert.equal(sky.night,g.id==='kyoto'?0:1,g.id);
  assert.equal(sky.mode,g.id==='kyoto'?'photo':'phys',g.id);
  assert.ok(sunPosition(g,skyTime(g,12,winter)).alt > 14*rad,g.id);
  assert.ok(sunPosition(g,skyTime(g,'0',winter)).alt < 0,g.id);
}
assert.equal(skyTime(sm,'19.05',winter),Date.UTC(2026,11,22,3,3));
assert.equal(skyTime(zooLocation,0,winter),Date.UTC(2026,11,21,8));
assert.equal(skyTime(wharf,-1,winter),Date.UTC(2026,11,22,7));
assert.equal(skyTime(sm,'bad',winter),winter);
assert.equal(skyTime(sm,12,Date.UTC(2026,2,8,9)),Date.UTC(2026,2,8,19));
assert.equal(skyTime(sm,12,Date.UTC(2026,10,1,8)),Date.UTC(2026,10,1,20));
assert.ok(Math.abs(sunPosition(sm,winter).alt-sunPosition(zooLocation,winter).alt)<rad);
assert.equal(daylight(at(12),false).photoMix,0);
assert.equal(daylight(at(4),true).photoMix,0);
assert.equal(daylight(at(9),true).photoMix,.5);
assert.equal(daylight(at(14),true).photoMix,1);
let last=0;
for(let i=-100;i<=160;i++){
  const {photoMix,night} = daylight(at(i/10),true);
  assert.ok(photoMix>=last && photoMix-last<.016);
  assert.ok(!night || !photoMix);
  last=photoMix;
}

// Exercise the same location and preview selection used by the game loop.
const game={skyLocation,skyTime:(g,h)=>skyTime(g,h,winter),sunPosition,zooLocation,URLSearchParams,location:{search:'?hour=19.05'},
  mode:'ocean',ocean:{x:0},U:1,inSFu:()=>false,zooVisit:null,
  placeAtX:()=>places.find(p=>p.id==='mv_christmas')};
vm.runInNewContext(part('const SKYCLOCK =','function skyAxes()')+'this.clock=SKYCLOCK',game);
Object.assign(game.clock,{hourPlace:'mv_christmas',hourOverride:14});
assert.match(game.localCityClock(),/2:00 PM/);
assert.ok(game.sunNow().alt>0);
game.zooVisit={};
assert.equal(game.skyGeo(),zooLocation);
assert.match(game.localCityClock(),/7:03 PM/);
assert.ok(game.sunNow().alt<0);
game.zooVisit=null;
assert.match(game.localCityClock(),/2:00 PM/);
for(const mode of ['pool','race','results']){
  game.mode=mode;
  assert.equal(game.skyGeo(),sm);
  assert.equal(game.skyHour(sm),'19.05');
}

// Do not spend a large download on an expired daylight preview. A blocked
// mobile connection can recover on the next online event, without a reload.
const downloads=[],timers=[],listeners={};
Object.assign(game,{LOWMEM:false,worldSky:{state:daylight(at(30),false)},
  loadSky:url=>downloads.push(url),setTimeout:fn=>timers.push(fn),
  addEventListener:(name,fn)=>listeners[name]=fn});
vm.runInNewContext(part('let requestedSky =','function applySky('),game);
game.requestSkyPhoto();
game.requestSkyPhoto();
assert.deepEqual(downloads,['assets/sky_s.hdr.wasm']);
game.worldSky.state=daylight(at(-20),true);
timers.shift()();
assert.equal(downloads.length,1);
game.worldSky.state=daylight(at(30),false);
game.LOWMEM=true;
game.requestSkyPhoto();
listeners.online();
game.requestSkyPhoto();
assert.equal(downloads.length,3);
assert.equal(timers.length,0);
game.clock.photo={};
listeners.online();
game.requestSkyPhoto();
assert.equal(downloads.length,3);

// No WebGL context needed here. Chrome exercises the actual Three Sky shader.
class Sky extends T.Mesh {
  constructor(){
    super(new T.BoxGeometry(),new T.ShaderMaterial({
      uniforms:{turbidity:{},rayleigh:{},mieCoefficient:{},mieDirectionalG:{},sunPosition:{value:new T.Vector3()}},
      fragmentShader:'#include <tonemapping_fragment>'
    }));
  }
}
const sky = createWorldSky(T,Sky,()=>.5), water = new T.Scene(),pool = new T.Scene();
// Most cities build ponds or rivers before they attach any of their streets.
// Exercise that path with the real uniforms so an obsolete name fails here.
const pond = new T.Group();
vm.runInNewContext(part('const SUN = worldSky.light','const pmrem =')+
  part('// the water: rivers and ponds','// streets and paths, draped'),{
  THREE:T,worldSky:sky,stillWater,WATER_NORM:new T.Texture(),g:pond,
  D:{water:[{p:[[0,0],[0,4],[4,4],[4,0]]}]},P:{style:'getty'},pk:{},
  packE:()=>43,W3:(x,y,z)=>[x,z,-y]
});
assert.equal(pond.children.length,1);
const program={uniforms:{},vertexShader:'',fragmentShader:''};
pond.children[0].material.onBeforeCompile(program);
assert.equal(program.uniforms.uHaze.value,sky.horizon);
assert.equal(program.uniforms.uZenith.value,sky.top);
assert.equal(program.uniforms.uSunDir.value,sky.light);
const camera = new T.PerspectiveCamera(62,1,.04,190);
camera.position.set(135000,47,-212);
const photo = new T.Texture();
for (const sc of [water,pool]){
  sc.fog=new T.FogExp2(0x00bbcc,.1);
  sky.attach(sc);
  sky.set(at(-20),photo);
  sky.follow(sc,camera);
  const {sky:dome,stars} = sc.userData;
  assert.equal(sky.waterUniforms.uSkyMix,dome.material.uniforms.photoMix);
  assert.equal(sky.waterUniforms.uSkyMap,dome.material.uniforms.skyPhoto);
  assert.equal(sky.waterUniforms.uSkyMap.value,null);
  assert.ok(stars.visible && dome.visible && !sc.background);
  assert.ok(stars.position.equals(camera.position) && dome.position.equals(camera.position));
  assert.ok(stars.scale.x<camera.far && stars.scale.x>.9*camera.far);
  assert.equal(sky.state.day,0);
  assert.ok(sky.light.y>0 && sky.solar.y<0);
  sky.follow(sc,camera,true);
  assert.ok(!stars.visible && !dome.visible);
  assert.equal(sc.background,sc.fog.color);
  sky.set(at(30),null);
  sky.follow(sc,camera);
  assert.ok(!stars.visible && dome.visible && !sc.background);
  sky.set(at(30),photo);
  sky.follow(sc,camera);
  assert.equal(sky.waterUniforms.uSkyMap.value,photo);
  assert.equal(sky.waterUniforms.uSkyMix.value,1);
  assert.ok(!stars.visible && !dome.visible && sc.background===photo);
  sky.follow(sc,camera,true);
  assert.equal(sc.background,sc.fog.color);
  camera.far=4000;
}
assert.equal(water.userData.sky.material,pool.userData.sky.material);
assert.equal(water.userData.stars.geometry,pool.userData.stars.geometry);

// A zoo draw must not change the next frame's scene exposure or clear mode.
const zoo=new T.Scene(),draws=[];
const flags={toneMapping:T.NoToneMapping,toneMappingExposure:.38,autoClear:true};
const renderer={...flags,render(scene,cam){
  assert.equal(cam,camera);
  draws.push([scene===zoo,this.toneMapping,this.toneMappingExposure,this.autoClear]);
}};
sky.drawBehind(renderer,zoo,camera);
assert.deepEqual(draws,[[false,T.ACESFilmicToneMapping,sky.state.exposure,true],[true,T.NoToneMapping,.38,false]]);
renderer.render=()=>{throw new Error('interrupted')};
assert.throws(()=>sky.drawBehind(renderer,zoo,camera),/interrupted/);
for(const k in flags)assert.equal(renderer[k],flags[k]);
console.log('Shared sky passed for',cities.map(g=>g.id).join(', '),'and swim modes');
