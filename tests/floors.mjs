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
console.log('floors ok');
