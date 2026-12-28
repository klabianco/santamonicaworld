// Exercise actual trip cleanup and map landing without building the renderer.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const src = require('node:fs').readFileSync(__dirname + '/../index.html','utf8');
const part = (a,b) => src.slice(src.indexOf(a), src.indexOf(b,src.indexOf(a)));
const calls = [];
const home = {room:{D:8,rowMin:-20,rowMax:20,actions:{lock(){calls.push('lock');}}}};
const o = {workout:{k:'sit'}, bike:{}, looseSeat:{}, car:{type:'truck'}, skates:true, landJump:true, jumps:2};
const leave = vm.runInNewContext(part('function leaveForTravel(', 'function boothZapSmPlace(')+'leaveForTravel', {
  publicActions:{ leave(){calls.push('leave');} }, looseSeats:{ returnSeat(o){o.looseSeat=null;} },
  stopWorkout(){o.workout=null;}, returnBike(o){o.bike=null;}, parkCar(c){calls.push(c.type);},
  MV_HOME:home, myCar:{}, PLACE_API:{}, MATTER:{}, U:.1,
  restoreFooting(){calls.push('restore');}, $:()=>({classList:{remove(){}}})
});
leave(o);
assert.deepEqual(calls, ['leave','lock','truck']);
for(const key of ['workout','bike','looseSeat','car','skates','landJump','jumps']) assert(!o[key],key);
calls.length = 0;
o.sleeping = {exit:{x:12,y:5,z:8}};
leave(o,true);
assert.deepEqual(calls,['leave','lock','restore']);
assert.deepEqual([o.x,o.y,o.gh,o.sleeping],[120,80,5,null]);

const pk = {place:{X:0,Z:0},cells:new Map()};
const SF = {X:100,Z:200,walk:new Uint8Array(100),bid:new Uint8Array(100),W:10,H:10,x0:0,y0:0,LAND:1};
const env = { U:1, SF, MV_HOME:home, sfDeckH:()=>null, packAt:()=>pk,
  packMask:()=>0, packBld:(_,x,y)=>Math.abs(x)<6&&Math.abs(y)<6,
  packRoomAt:()=>null, packGround:()=>4, roomDW:(_,x,y)=>[x,y], bodyContacts(){}, landST:(x,y)=>[x,y] };
const land = vm.runInNewContext(part('function localMapLanding(', 'function boothMountLocalMap(')+'localMapLanding', env);
const outside = land(pk,0,0);
assert(outside.s > 6 && outside.gz === 4.5 && Math.cos(outside.ang)<0,'face the building from level ground');
home.pk = pk;
env.packBld = ()=>false;
const locked = land(pk,1,0);
assert(locked.s < -2.4 || locked.s >= 8.5,'avoid the entire private row');
env.packMask = ()=>1;
assert.equal(land(pk,0,0),null,'do not send players into a lake');
assert.equal(land(null,5,5),null,'do not send players into the bay');
SF.walk.fill(1); SF.bid[55]=1;
const pier = land(null,5,5);
assert(pier.s!==105||pier.t!==195,'avoid wharf roofs');
console.log('Verified travel cleanup, bed exit, private boundaries and map pin landings');

// GPU warming is optional. A second pack cannot evict a queued coast, and
// an upload failure must release the deferred builder instead of retrying.
const coastGroup={children:[{traverse(){}}],traverse(){}};
const queue=[],timers=[];
const warm={
  gpuWarmActive:true,gpuWarmGen:0, GPU_WARM_Q:queue, LOWMEM:false, coastGroup,
  gpuWarmedRoots:new Set(),gpuWarmedNodes:new Set(),smDepthWarmed:false,smShadersDone:false,
  composer:null, teleporting:false, zooVisit:null, paused:false, oceanWorld:{}, ocean:null,
  renderer:{getContext:()=>null},gpuUploadGroupSlice:()=>false,setTimeout:fn=>timers.push(fn)
};
vm.runInNewContext(part('function pumpGpuWarmQueue(', 'function warmPackBg('),warm);
warm.queueGroupGpuWarm(coastGroup);
warm.queueGroupGpuWarm({});
assert.equal(queue[0].root,coastGroup);
warm.gpuWarmActive=false;
warm.pumpGpuWarmQueue();
timers.shift()();
assert.equal(timers.length,0);
assert.equal(warm.gpuWarmActive,false);
assert.equal(warm.smShadersDone,true);

(async()=>{
  const panel={hidden:false,querySelector:()=>panel,style:{}};
  const fail={
    ...warm, smShadersQueued:true, smShadersDone:false, worldPrewarmTimer:0,
    ocean:{bike:{}}, document:{body:{append(){}}}, $:()=>panel, sfx(){},
    loadPack:async()=>false, openBooth(){panel.hidden=false;}, console:{warn(){}},
    performance:{now:()=>1},leaveForTravel(o){o.bike=null;},freshTrip:()=>false
  };
  const zap = vm.runInNewContext(part('async function zapTo(', '/* 3rd Street between Wilshire')+'zapTo',fail);
  await zap({name:'Unavailable',pack:{group:{}}});
  assert(fail.ocean.bike);
  assert.equal(fail.teleporting,false);
  assert.equal(fail.smShadersQueued,false);
  assert.match(panel.textContent,/Could not load Unavailable/);
  console.log('Verified GPU fallback, interrupted warm-up and failed destination handling');
})().catch(error=>{console.error(error);process.exitCode=1;});
