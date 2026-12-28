// The shared floors, stairs and escalators (js/floors.js)
import assert from 'node:assert/strict';
import * as F from '../js/floors.js';
const plan={levels:[{y:0,ceil:4,holes:[]},{y:5,ceil:4,holes:[[4,12,1,3]]}],ramps:[{x0:4,x1:12,y0:1,y1:2,ha:0,hb:5,axis:'x',move:.5},{x0:4,x1:12,y0:2,y1:3,ha:0,hb:5,axis:'x',move:-.5}]};
assert.equal(F.walkHeight(plan,8,6,.3),0,'under the upper floor you stay downstairs');
assert.equal(F.walkHeight(plan,8,6,5.3),5,'upstairs you stay upstairs');
// walk up and down the stairs without ever jumping a floor
for(const dir of [1,-1]){let ref=dir>0?.3:5.3,last=null;for(let k=0;k<=100;k++){const x=dir>0?3+k*.1:13-k*.1,h=F.walkHeight(plan,x,1.5,ref);if(last!=null)assert.ok(Math.abs(h-last)<.12,`smooth at ${x.toFixed(1)}: ${last} -> ${h}`);last=h;ref=h+.3;}assert.equal(last,dir>0?5:0);}
// standing still on an escalator takes you all the way
for(const [y,x0,end,h1] of [[1.5,4.1,12,5],[2.5,11.9,4,0]]){let x=x0,ref=F.walkHeight(plan,x0,y,x0>8?5.3:.3);for(let k=0;k<2000;k++){const h=F.walkHeight(plan,x,y,ref+.3),c=F.carry(plan,x,y,h,1/60);ref=h;if(!c)break;x+=c[0];}assert.ok(Math.abs(x-end)<.02,'carried to the end');assert.ok(Math.abs(ref-h1)<.05);}
assert.equal(F.levelAt(plan.levels,3),0);assert.equal(F.levelAt(plan.levels,4.5),1);
assert.equal(F.ceilingLevel(plan.levels,0,8,1.5),1,'over the well, the ceiling is the next one up');assert.equal(F.ceilingLevel(plan.levels,0,8,6),0);
const area=L=>L.reduce((n,[a,b,c,d])=>n+(b-a)*(d-c),0);assert.ok(Math.abs(area(F.cutHoles([0,20,0,10],[[4,12,1,3],[10,14,2,6]]))-(200-16-16+2))<1e-9,'slab with overlapping wells');
const G=F.solidGrid(10,5);G.solid(2,3,1,2,.9);assert.ok(Math.abs(G.at(2.5,1.5)-.9)<1e-6);assert.equal(G.at(6,4),0);
assert.equal(F.gridAt(null,1,1),0);assert.equal(F.gridAt({...G,off:1},1.5,1.5),G.at(2.5,1.5),'a grid that starts before 0');
// a closed-in stair is a wall from the side; a lip still carries the height past its ends, but doesn't widen it
const shop={levels:[{y:-4},{y:0,holes:[[2,9,0,6]]}],ramps:[{x0:2,x1:8,y0:2,y1:4,ha:0,hb:-4,solid:true}]};
assert.equal(F.walkHeight(shop,3.5,3,-3.7),-1,'the side of a closed-in stair');assert.equal(F.walkHeight(shop,8.5,3,.3),-4);assert.equal(F.walkHeight(shop,1,3,.3),0);
const lane={x0:0,x1:2,y0:0,y1:10,ha:0,hb:5,axis:'y',move:.5,lip:.3};
assert.ok(F.onRamp(lane,1,-.2)&&F.onRamp(lane,1,10.2)&&!F.onRamp(lane,2.1,5));assert.equal(F.rampH(lane,1,10.2),5);assert.equal(F.carry({ramps:[lane]},1,10.1,5,1),null,'the ride ends at the comb plate');
// stacked flights: the one at your feet, or none
const flights=[{x0:0,x1:10,y0:0,y1:2,ha:0,hb:5},{x0:0,x1:10,y0:0,y1:2,ha:5,hb:10}];
assert.equal(F.rampAtFeet(flights,5,1,2),2.5);assert.equal(F.rampAtFeet(flights,5,1,7),7.5);assert.equal(F.rampAtFeet(flights,5,1,20),null);assert.equal(F.rampAtFeet(flights,11,1,2),null);
// a house: walls (3 m) on your own floor block you, they never drop you to the other one
const house={slack:.7,levels:[{y:0,top:()=>3},{y:2.6,top:x=>x>5?3:0}],ramps:[]};
assert.equal(F.walkHeight(house,6,1,2.6),5.6);assert.equal(F.walkHeight(house,1,1,2.6),2.6);assert.equal(F.walkHeight(house,1,1,1.8),3);
assert.equal(F.deckOver(0,5,.3),0,'under the pier');assert.equal(F.deckOver(0,5,5.3),5);assert.equal(F.deckOver(0,1,.3),1,'a low deck is a step');
for(const h of [-1,0,1.8,2,2.6,5])assert.equal(F.homeLevel({floor:.1},h),F.levelAt([{y:.1},{y:2.73}],h,2.63-F.HALFWAY));
console.log('floors ok');
