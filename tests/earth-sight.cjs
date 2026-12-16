// Reproduce a player looking across adjoining EarthMotion grid cells.
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const code=['earth-motion','earth-sight'].map(name=>fs.readFileSync(__dirname+'/../js/'+name+'.js','utf8'))
const {EarthMotion:motion,EarthSight:sight}=vm.runInNewContext(code.join('\n;')+'\n;({EarthMotion,EarthSight})')
const eye={x:-2,y:1.65,z:11},tip={x:14,y:2.65,z:13}
const clear=grid=>sight.clear(eye,tip,grid)
const rail={}
motion.wall(rail,5.03,11.4,6.27,12.75,0,2.4,.012)
assert.ok(!clear(rail),'A thin skewed rail between sample points should occlude')
assert.ok(!sight.clear(tip,eye,rail))
assert.ok(sight.clear({...eye,y:3},tip,rail))
const beam={}
motion.addPackOBB(beam,6,12,.4,-1,1,-.15,.15,2.61,3.37)
assert.ok(clear(beam),'A beam above the eye line should not cover a sign')
const pole={}
motion.addPackSolid(pole,6,12,.025,-1,3)
assert.ok(!clear(pole))
assert.ok(sight.clear(eye,tip,pole,null,{x:6,z:12}))
assert.ok(sight.clear(eye,{...tip,z:12},pole))
assert.ok(!sight.clear(eye,tip,{},x=>x>4&&x<5?3:0))
for(const axis of ['x','y','z']){
 for(const edge of [-1.01,1.01])assert.equal(sight.score({x:0,y:0,z:0,[axis]:edge},1),Infinity)
}
assert.ok(sight.score({x:0,y:0,z:.8},14)<sight.score({x:-.8,y:0,z:.6},3))
console.log('EarthSight projection, terrain, thin walls, overhead beams and pole occlusion passed')
