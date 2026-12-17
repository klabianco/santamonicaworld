// Use production colliders in small, reproducible scenes. A straight segment
// with no walls is the control so the tests exercise the load, not the feet.
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const {EarthMotion:M,ZooCarry:C}=vm.runInNewContext(['js/earth-motion.js','wild-walk/carry.js']
 .map(p=>fs.readFileSync(__dirname+'/../'+p,'utf8')).join('\n;')+'\n;({EarthMotion,ZooCarry})')
const surface=(x,z,h)=>({x,z,h})
const rail={}
M.wall(rail,12,-6,12,6,0,1,.012)
const p={x:10,y:0,gh:0,ang:0,vx:1,vy:0}
function move(dx,dz,grid=rail,people){
 p.vx=dx;p.vy=dz
 const steps=M.substeps(dx,dz)
 const support=(x,z,h)=>C.move(p,surface(x,z,h),surface,grid,people)
 for(let j=0;j<steps;j++){
   M.step(p,1/steps,support,Math.hypot(dx,dz)/steps,.5)
   assert.equal(C.contact(p.x,p.y,p.gh,p.ang,grid),null,'Passed through a solid')
 }
}
move(2.5,0)
assert.ok(Math.abs(p.x-(12-.012-.24-C.reach))<.001,'Front edge stopped in wrong place')
const stopped=p.x
move(.9,1.2)
assert.ok(Math.abs(p.x-stopped)<.001&&p.y>1.19,'Lost motion along the rail')
move(-.75,0)
assert.ok(p.x<stopped-.74,'Cannot immediately back away')
for(const sign of [-1,1]){
 const x=11.4,a=sign*Math.PI/2
 assert.ok(!C.contact(x,0,0,a,rail)&&!C.contact(x,0,0,-a,rail))
 const limit=C.pivot(x,0,0,a,-a,rail)
 assert.ok(Math.abs(limit)<Math.abs(a)&&limit*sign>0,'Turn crossed a 24 mm rail')
 assert.ok(!C.contact(x,0,0,limit,rail))
 assert.ok(Math.abs(C.pivot(x,0,0,limit,a,rail)-a)<1e-5,'Cannot reverse a blocked turn')
}
const table={}
M.addPackSolid(table,0,0,.78,-.1,.82)
for(let i=0;i<16;i++){
 const a=i*Math.PI/8
 Object.assign(p,{x:-2*Math.cos(a),y:-2*Math.sin(a),ang:a})
 move(1.95*Math.cos(a),1.95*Math.sin(a),table)
 assert.ok(Math.abs(Math.hypot(p.x,p.y)-.78-.24-C.reach)<.001,'Missed round table')
}
const corner={}
M.addPackOBB(corner,14.3,0,.3,-2.5,-1.6,-1.5,.75,0,2)
Object.assign(p,{x:10,y:0,ang:0})
move(2.3,0,corner)
assert.ok(p.x<11.8,'Missed an off-center rotated wall')
const tall={}
M.wall(tall,0,-1,0,1,1.9,2.3)
assert.ok(!C.contact(-.5,0,0,0,tall),'Overhead beam blocked the chair')
assert.ok(C.contact(-.5,0,1,0,tall),'Missed a beam at chair height')
const grid={dynSolids:[{kind:'circ',x:.66,y:.06,r:.28,z0:0,z1:.92}]}
assert.ok(C.contact(0,0,0,0,grid))
assert.ok(!C.contact(0,0,0,0,grid,grid.dynSolids[0]))
grid.dynSolids[0].active=false
assert.ok(!C.contact(0,0,0,0,grid))
const passer=(x,z,h,a)=>C.covers(x,z,a,1.85,0,.25)
Object.assign(p,{x:0,y:0,ang:0})
move(2,0,{},passer)
assert.ok(p.x<.72&&p.x>.53,'Walked into a passing visitor')
move(-.5,0,{},passer)
assert.ok(p.x<.22,'Could not move away from visitor')
console.log('Carried chair clears the rail, circular table, rotated wall, overhead beam, moved furniture and visitor')
