// Game and path review share the same viewpoints. This small locator
// comes from the public game geometry, including truncation at gates.
// Regenerate it with "node tests/zoo-views.cjs --write".
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const {program,context,read}=require('./zoo-scene.cjs')()
const base=path.join(__dirname,'../docs/zoo/path-views')
program.push(read('data/zoo-views.js').toString(),`
const ways=[],raised=[]
for(const [i,[,,bridge,line]] of data.paths.entries()){
 if(!ZooPaths.mapped(i,data)||line.length<2)continue
 const limit=visitorLimit(i)
 if(limit&&!limit.i)continue
 const points=limit?[...line.slice(0,limit.i),[limit.x,limit.z]]:line
 ;(bridge?raised:ways).push(points)
}
for(const [key,[x,z,u,v,angle]] of Object.entries(ZooViewpoints)){
 const approach=visitorPath(x,z)
 assert.ok(!approach.gate&&!ZooPaths.exterior(approach.s.id),key+' outside the visitor routes')
 const n=approachDoor(Bashor.arrival(approach)),courtyard=ZooPaths.inCourt(x,z,data)
 const foot=trailSurface(x,z,n.Y)
 assert.ok(Math.hypot(x-u,z-v)>1&&Math.abs(angle)<1,key+' invalid angle')
 assert.ok(courtyard||Math.hypot(n.X-x,n.Z-z)<.001,key+' no longer on the public route')
 assert.ok(foot&&Math.hypot(foot.x-x,foot.z-z)<.02,key+' blocked')
}
assert.deepEqual(Object.keys(ZooViewpoints),Object.keys(ZooViewSegments))
globalThis.locator={keys:Object.keys(ZooViewpoints),ways,raised,water:data.water.map(([p])=>p),boundary:data.boundary}
`)
vm.runInNewContext(program.join('\n;\n'),context)
const {keys,ways,raised,water,boundary}=context.locator
const line=p=>'M'+p.map(([x,z])=>Math.round(x)+','+Math.round(z)).join(' ')
const area=p=>line(p)+'Z'
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-450 -257 960 850">
<title>EarthSkip visitor trails at the San Diego Zoo</title>
<desc>North is up. © OpenStreetMap contributors, ODbL. Some connections are estimated.</desc>
<path d="${area(boundary)}" fill="#c8d8bc"/>
<path d="${water.map(area).join('')}" fill="#75b3b5"/>
<g stroke-linecap="round" stroke-linejoin="round" fill="none">
<path stroke="#fbfaf3" stroke-width="7" d="${ways.map(line).join('')}"/>
<path stroke="#789682" stroke-width="5" d="${raised.map(line).join('')}"/>
</g></svg>\n`
const map=path.join(base,'trails.svg')
if(process.argv.includes('--write'))fs.writeFileSync(map,svg)
assert.equal(fs.readFileSync(map,'utf8'),svg,'Run node tests/zoo-views.cjs --write')
const names=vm.runInNewContext(fs.readFileSync(path.join(base,'notes.js'),'utf8')+'\nObject.keys(notes)')
assert.deepEqual(keys.slice().join(','),names.join(','))
for(const key of keys)for(const stage of ['before','now','thumb'])for(const prefix of stage==='thumb'?['']:['','phone-']){
 const bytes=fs.readFileSync(path.join(base,stage,prefix+key+'.webp'))
 assert.ok(bytes.length>1000&&bytes.toString('ascii',8,12)==='WEBP',key+' missing capture')
}
console.log(keys.length,'public viewpoints and',ways.length+raised.length,'locator paths')
