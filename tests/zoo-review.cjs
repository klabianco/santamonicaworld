// Check that each geometry baseline is mapped to at least one evidence row.
// Rows include alternate poses, scenery and placeholders, not a species count.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'..')
const sizes=require('./zoo-model-metres.json')
const progress=require('../docs/zoo/review-progress.json')
const records=['hoof-primates','mammals','birds'].flatMap(id=>require('../docs/zoo/review-'+id+'.json'))
const habitats=new Set(records.map(r=>r.habitat))
assert.deepEqual([...new Set(records.flatMap(r=>r.variants))].sort(),Object.keys(sizes).sort())
for(const row of records){
 for(const key of ['habitat','species','source','date','notes'])assert(row[key]?.trim(),key+' missing '+row.species)
 assert(['documented','representative','unverified'].includes(row.status),row.species)
 if(!row.source.startsWith('https://'))assert(fs.existsSync(path.join(root,row.source)),row.source)
 for(const test of row.tests)assert(fs.existsSync(path.join(__dirname,test)),test)
}
for(const [habitat,record] of Object.entries(progress)){
 assert(habitats.has(habitat),habitat)
 assert.equal(record.passes.length,6)
 assert(record.passes.every(note=>typeof note==='string'))
}
console.log(habitats.size+' habitat groups, '+records.length+' placements, '+Object.keys(sizes).length+' model variants')
const images=path.join(root,'docs/zoo/review')
const names=require('../docs/zoo/review/names.json')
assert.deepEqual(names.slice().sort(),Object.keys(sizes).sort())
function jpeg(name){
 const b=fs.readFileSync(path.join(images,name+'.jpg'))
 assert(b.readUInt16BE(0)===0xffd8&&b.readUInt16BE(b.length-2)===0xffd9,name)
}
for(const [i] of names.entries())for(const angle of ['side','front'])jpeg(angle+'-'+String(i).padStart(2,'0'))
for(const frame of [75890,75938,75993,76039,76114,76127])for(const stage of ['before','after'])jpeg(stage+'-'+frame)
for(const {gallery,references} of Object.values(progress)){
 if(!gallery||gallery==='giraffe')continue
 for(const stage of ['before','after'])jpeg(stage+'-'+gallery)
 for(const [label,url] of references)assert(label&&new URL(url).protocol==='https:')
}
