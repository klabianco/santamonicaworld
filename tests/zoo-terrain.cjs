// Compare streamed terrain directly with the original full-resolution mesh.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=file=>fs.readFileSync(__dirname+'/../wild-walk/'+file,'utf8')
const walk=read('walk.js')
const block=(a,b)=>walk.slice(walk.indexOf(a),walk.indexOf(b,walk.indexOf(a)))
const code=[read('three.js'),`
const gameHost=true
globalThis.window={parent:rendererRealm}
const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(),tex=null
const paving=m=>m, H=(x,z)=>Math.sin(x*.19)+Math.cos(z*.1)+.002*x*z
let cpu=false
`,block('const farGround=', 'function block('),`
const chunks=[]
for(const [x,z] of [[-480,-300],[120,-20],[480,580]]){
 const t={x,z}
 terrain(t)
 const actual=t.ground.geometry
 const old=new T.PlaneGeometry(40,40,40,40),{position,uv}=old.attributes
 for(let i=0;i<position.count;i++){
   const X=x+20+position.getX(i),Z=z+20-position.getY(i)
   position.setXYZ(i,X,H(X,Z),Z);uv.setXY(i,(X+480)/1000,1-(Z+300)/900)
 }
 old.computeVertexNormals()
 for(const key of ['position','normal','uv'])assert.deepEqual([...actual.attributes[key].array],[...old.attributes[key].array])
 assert.ok(actual.attributes.position.array instanceof rendererRealm.Float32Array)
 assert.ok(actual.index.array instanceof rendererRealm.Uint16Array)
 assert.deepEqual([...actual.index.array.subarray(0,9600)],[...old.index.array])
 assert.deepEqual([...actual.index.array.subarray(9600)],farGround)
 groundLod(t,74);assert.equal(actual.drawRange.count,9600)
 groundLod(t,74.1);assert.equal(actual.drawRange.start,9600)
 chunks.push(t.ground)
}
assert.equal(chunks[0].material,chunks[1].material)
assert.notEqual(chunks[0].geometry.index,chunks[1].geometry.index)
assert.equal(chunks[0].geometry.index.array,chunks[1].geometry.index.array)
cpu=true
const t={x:40,z:20}
terrain(t)
assert.equal(t.ground.geometry.index.count,9600)
`]
vm.runInNewContext(code.join('\n;\n'),{assert,rendererRealm:{Uint16Array,Float32Array},console:{warn(){}}},{timeout:9000})
console.log('Streaming terrain matches original vertices, normals, UVs and triangle indices')
