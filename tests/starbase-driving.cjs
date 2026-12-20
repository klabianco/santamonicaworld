const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
require('../js/earth-motion.js');
const text = fs.readFileSync(__dirname+'/../places/starbase.js','utf8');
const part = (a,b)=>text.slice(text.indexOf(a),text.indexOf(b));
const S = {placeRef:{X:50,Z:40},pk:{},W3:()=>[],ctDust:[]};
const {stepCybertruck,truckBody,trafficBody} = vm.runInNewContext(
  part('function truckBody(', 'function fmtMissionClock(') +
  part('function stepCybertruck(', 'export function interiorAt(') +
  '({stepCybertruck,truckBody,trafficBody})',{S,ctSurfaceLift:()=>0}
);
const api = {resolveCircleVsSolid:EarthMotion.resolveCircleVsSolid,packGround:()=>0,sfx(){},syncCustomDrive(){}};
function drive({obstacles=[],others=[],traffic=[],phase='idle',speed=0}){
  const ct = {x:0,y:0,speed,steer:0,ang:0,active:true,group:{position:{set(){}},rotation:{}},
    wheels:[],wheelSpin:0,humT:1};
  Object.assign(S,{ct,cts:[ct,...others],hwyCars:traffic,phase,colliders:obstacles,bumpT:0});
  stepCybertruck(.016,api);
  return ct;
}
const gate = {kind:'circ',x:3,y:0,r:.5,gateClosedOnly:true};
assert.equal(drive({obstacles:[gate]}).x,0);
const hit = drive({obstacles:[gate],phase:'launch',speed:8});
assert(Math.abs(hit.x+.44)<1e-8);
assert.equal(hit.speed,0);
assert(S.bumpT>0);
const parked = {group:{},x:-5.5,y:0,ang:0};
const rear = drive({others:[parked]});
assert(Math.abs(rear.x-.34)<1e-8);
parked.dynCol=truckBody(parked);
assert.equal(drive({others:[parked]}).x,rear.x);
const traffic = [{m:{position:{x:55.5,z:40},rotation:{y:0}}}];
const front = drive({traffic});
assert(Math.abs(front.x+.42)<1e-8);
traffic[0].dynCol=trafficBody(5.5,0,0);
assert.equal(drive({traffic}).x,front.x);
console.log('Verified launch gate, braking, parked trucks and moving traffic with both bumpers');
