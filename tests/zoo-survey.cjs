// Measure the floor used by the controller, including the final terrain
// edits, deck profiles, staircase landings and synthetic connections.
// Run standalone as a smoke test, or with --json from zoo-survey.py.
const assert=require('node:assert/strict'),vm=require('node:vm')
const {context,program}=require('./zoo-scene.cjs')()
const json=process.argv.includes('--json')
if(json)context.console.log=()=>{}
context.rows=[]
program.push(`
for(const [id,[name,width,bridge,line]] of data.paths.entries()){
  const parts=segments.filter(s=>s.id===id)
  const samples=[],kinds=new Set()
  let distance=0
  const doors=id>=75&&id<=77||id>=85&&id<=87
  const limit=visitorLimit(id)
  const use=ZooPaths.exterior(id)?'exterior':id===6?'retired':doors?'lift doors':
    limit?.screen?(limit.i?'to construction screen':'closed'):limit||id===4?'to gate':id>204?'inferred link':'visitor'
  for(const s of parts){
    const n=Math.ceil(s.l*2)
    kinds.add(s.level?(id>=74&&id<=77?'platform':'steps'):s.deck?'deck':'ground')
    for(let k=0;k<n;k++){
      const t=(k+.5)/n,x=s.x+t*s.a,z=s.z+t*s.b
      const floor=surfaceY(s,t)
      assert.ok(Number.isFinite(floor))
      samples.push([x,z,distance+t*s.l,floor])
    }
    distance+=s.l
  }
  assert.equal(!samples.length,use==='retired')
  rows.push({name,use,width,kind:[...kinds].join('+'),distance,line,samples})
}
`)
vm.runInNewContext(program.join('\n;\n'),context,{timeout:90000})
const rows=context.rows
assert.equal(rows.length,214)
assert.deepEqual(rows.flatMap((r,i)=>r.use==='exterior'?[i]:[]),[45,46,49,88,90,138])
assert.equal(rows.filter(r=>r.use==='lift doors').length,6)
assert.equal(rows.filter(r=>r.use==='inferred link').length,9)
if(json)process.stdout.write(JSON.stringify(rows))
else {
  // The player-facing profiles must refer to today's actual walk, even
  // if only a landing or one of the terrain blend strips has changed.
  const fs=require('node:fs'),base=__dirname+'/../docs/zoo/'
  const csv=fs.readFileSync(base+'path-survey.csv','utf8').trim()
  const profiles=JSON.parse(fs.readFileSync(base+'path-views/profiles.json','utf8'))
  assert.ok(!csv.includes('"'),'Survey reader expects comma-free plain fields')
  const [keys,...lines]=csv.split(/\r?\n/).map(line=>line.split(','))
  assert.equal(keys.join(','),'id,osm_way,version,way_edit_utc,path_name,game_access,surface,width_m,length_m,samples,terrain_hits,band_hits,comparison,compared,median_abs_m,p90_abs_m,gps_pixel_within_6m,gps_pixel_within_12m,other_level_hits')
  const osm=new Set()
  assert.equal(lines.length,rows.length)
  let samples=0,features=0,laser=0,marks=0
  for(const [i,r] of rows.entries()){
    assert.equal(lines[i].length,keys.length,'Malformed record '+i)
    const record=Object.fromEntries(keys.map((k,j)=>[k,lines[i][j]]))
    const shape=profiles[i]
    assert.equal(+record.id,i)
    if(i<205){
      assert.match(record.osm_way,/^\d+$/)
      assert.match(record.way_edit_utc,/^\d{4}-\d{2}-\d{2}$/)
      assert.ok(+record.version>0&&!osm.has(record.osm_way))
      osm.add(record.osm_way)
    }else assert.equal(record.osm_way,'')
    assert.equal(record.path_name,r.name)
    assert.equal(record.game_access,r.use)
    assert.equal(record.surface,r.kind)
    assert.equal(+record.width_m,r.width)
    assert.ok(Math.abs(+record.length_m-r.distance)<.00501)
    assert.equal(+record.samples,r.samples.length)
    if(!['visitor','inferred link'].includes(r.use)){
      assert.ok(!shape&&!record.gps_pixel_within_6m&&!record.gps_pixel_within_12m)
      continue
    }
    assert.ok(shape,'Missing profile '+i)
    assert.equal(shape.line.length,r.line.length)
    assert.equal(shape.height.length,r.samples.length)
    const close=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<.00501
    for(const [j,[x,z]] of shape.line.entries()){
      assert.ok(close(x,r.line[j][0])&&close(z,r.line[j][1]),'Changed centreline '+i+' point '+j)
    }
    const errors=[]
    let flagged=0
    for(const [j,[distance,height,ref,other]] of shape.height.entries()){
      const [,,s,h]=r.samples[j]
      assert.ok(close(distance,s)&&close(height,h),'Re-run zoo-survey.py for path '+i+' sample '+j)
      if(other!=null){
        assert.ok(ref===null&&Number.isFinite(other)&&(i===121||i===136))
        flagged++
      }
      if(ref!=null){
        assert.ok(Number.isFinite(ref))
        errors.push(Math.abs(h-ref))
      }
    }
    assert.equal(flagged,+record.other_level_hits)
    assert.equal(errors.length,+record.compared)
    if(errors.length){
      errors.sort((a,b)=>a-b)
      for(const [fraction,field] of [[.5,'median_abs_m'],[.9,'p90_abs_m']]){
        const q=fraction*(errors.length-1),k=Math.floor(q),a=errors[k]
        const expected=a+((errors[k+1]??a)-a)*(q-k)
        assert.ok(record[field]&&Math.abs(+record[field]-expected)<.01001,field+' for '+i)
      }
    }else assert.ok(!record.median_abs_m&&!record.p90_abs_m)
    const near=+record.gps_pixel_within_6m,far=+record.gps_pixel_within_12m
    assert.ok(record.gps_pixel_within_6m&&record.gps_pixel_within_12m&&near>=0&&near<=far&&far<=r.samples.length)
    features++
    samples+=r.samples.length
    laser+=errors.length
    marks+=near
  }
  assert.equal(Object.keys(profiles).length,features)
  assert.deepEqual([features,samples,marks,laser],[196,20070,14100,12818])
  console.log(rows.length+' entries, '+rows.reduce((n,r)=>n+r.samples.length,0)+' controller heights at ≤0.5 m spacing')
  console.log(features,'route profiles,',samples,'samples,',laser,'laser comparisons,',marks,'near the public GPS layer')
}
