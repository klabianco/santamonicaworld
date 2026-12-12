const assert = require('node:assert/strict');
require('../js/earth-motion.js');
const { height, steer, step } = EarthMotion;
const grid = new Uint16Array([100,200,300,400,500,600]);
assert.equal(height(grid,3,2,1.5,.5,.01),4);
assert.equal(height(grid,3,2,100,2),600);
assert.equal(height(grid,3,2,-1,-1),100);
const p = {x:0,y:0,gh:8,vx:0,vy:0};
steer(p,1,1,1.4,.125);
assert.ok(Math.abs(Math.hypot(p.vx,p.vy)-1.4)<1e-6);
const surface = (x,z,h) => ({x,z,h:h+.04,surface:'bridge'});
assert.ok(step(p,.1,surface,.14,.5)>0);
assert.equal(p.surface,'bridge');
const start = {...p};
assert.equal(step(p,.1,()=>null,.14,.5),0);
assert.equal(step(p,.1,surface,.14,.02),0);
assert.equal(step(p,.1,surface,.05,.5),0);
assert.deepEqual(p,start);
console.log('Verified terrain sampling, diagonal speed, bridge steps and blocked movement');
for (const units of [1,40]) for (const fps of [30,60,120]) for (const running of [false,true]){
  const actor={vx:0,vy:0}, dt=1/fps, target=running?3.35:1.4;
  let distance=0;
  for (let i=0;i<11*fps;i++){
    EarthMotion.onFoot(actor,1,1,EarthMotion.footSpeed(running),dt,units);
    const v=Math.hypot(actor.vx,actor.vy)/units;
    if(!i) assert.ok(v<target);
    if(i>=fps) distance+=v*dt;
  }
  assert.ok(Math.abs(distance-10*target)<.001);
  for(let i=0;i<fps/2;i++) EarthMotion.onFoot(actor,0,0,0,dt,units);
  assert.equal(Math.hypot(actor.vx,actor.vy),0);
}
console.log('Verified steady walking and running, acceleration and stopping at 30, 60 and 120 fps in both coordinate systems');
for(const fps of [30,60,120]){
  const person={x:2,y:4,ang:Math.PI-.05};
  const target=-Math.PI+.05;
  EarthMotion.face(person,target,1/fps);
  assert.ok(person.ang>Math.PI-.05);
  for(let i=0;i<fps;i++) EarthMotion.face(person,target,1/fps);
  assert.ok(Math.abs(person.ang-(Math.PI+.05))<1e-6);
  assert.equal(person.turning,0);
  assert.ok(person.turnPh>0);
  assert.equal(EarthMotion.face(person,person.ang+Math.PI,1/fps),0);
  assert.deepEqual([person.x,person.y],[2,4]);
}
console.log('Verified stationary turns, shortest rotation and no forward motion while facing away');
