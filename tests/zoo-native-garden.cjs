// The native plants by the elephant pool: clear of the walkway, the pool and the tree, manzanita in flower in winter and in berry
// in summer, and flowers the wild hummingbirds can find only while they are open.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm')
program.push(`{
 const G=NATIVE_BED,pool=data.water[6][0],clock=habitatClock,known=ALOE_FLOWERS.length
 for(const [kind,list] of Object.entries(G))if(Array.isArray(list)&&kind!=='flowers')for(const [x,z,w] of list){
  const n=nearest(x,z),r=kind==='manzanita'?w*.62:w*.62
  assert.ok(!n?.s||n.d-n.s.width/2>r*.75,kind+' clear of the walkway at '+x+','+z+' '+(n.d-n.s.width/2).toFixed(2))
  assert.ok(!inside(x,z,pool),kind+' out of the pool');assert.ok(trunkGap(x,z)>.6,kind+' clear of trunks')}
 const count={};for(let month=0;month<12;month++){habitatClock=()=>({month,hour:11,second:1,sun:0});G.known=true;const keep=parts.splice(0);nativeGarden();count[month]=G.flowers.length;assert.ok(parts.length>200,'planted');parts.splice(0);parts.push(...keep)
  for(const [x,y,z] of G.flowers)assert.ok(y>H(x,z)+.03&&y<H(x,z)+1.7,'flowers on the shrubs '+(y-H(x,z)).toFixed(2))}
 console.log(JSON.stringify(count));assert.ok(count[1]>250&&count[2]>250,'full bloom in late winter');assert.ok(count[11]>15&&count[11]<count[0]&&count[0]<count[1],'opens from December');for(const m of [5,6,7,8,9,10])assert.equal(count[m],0,'no flowers in month '+m)
 G.known=false;habitatClock=()=>({month:1,hour:11,second:1,sun:0});{const keep=parts.splice(0);nativeGarden();nativeGarden();parts.splice(0);parts.push(...keep)}
 const added=ALOE_FLOWERS.length-known;assert.ok(added>40&&added<120,'hummingbirds know them once: '+added);habitatClock=clock
}`)
vm.runInNewContext(program.join('\n'),context)
