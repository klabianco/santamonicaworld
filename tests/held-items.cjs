// Load the save migration, HUD and U action from the game without a renderer.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
function section(start,end){
  const a=html.indexOf(start), b=html.indexOf(end,a);
  assert.ok(a>=0 && b>a,start);
  return html.slice(a,b);
}
const noop=()=>{};
let water=0, saved;
const ctx={
  ocean:{onLand:true}, save:{}, paused:false, time:10, initAudio:noop, banner:noop,
  sfx:noop, feed:noop, markGuestDirty:noop, quench:n=>water+=n,
  persist:()=>{saved=ctx.bagSafe(ctx.treat);}
};
vm.runInNewContext([
  section('function restoreItem(', '// Two saves of the same player'),
  section('const BAG_MAX =','function bagPut(')+'this.bagSafe=bagSafe;',
  section('const ACT_DO =','\n'),
  section('function useTreat(', '// A reusable ceramic cup')
].join('\n'),ctx);
const old={n:'Fresh Home Coffee',e:'☕',act:'sip',bites:2};
const fresh={n:'Fresh coffee',e:'☕',act:'drink',bites:4};
const sv=ctx.migrate({hand:{...old},bag:[{...old,bites:1},{...fresh},{act:'eat',e:'🥞',bites:3}]});
assert.equal(sv.hand.act,'drink');
assert.equal(sv.bag[0].act,'drink');
assert.equal(sv.bag[0].bites,1);
assert.deepEqual(sv.bag[1],fresh);
assert.equal(sv.bag[2].act,'eat');
assert.equal(ctx.treatLabel(sv.bag[2]),'🥞 Eat');
assert.equal(ctx.treatLabel({e:'☕',act:'unknown'}),'');
assert.equal(ctx.restoreItem({e:'☕'}).bites,4);
assert.equal(ctx.bagSafe(old).act,'drink');
for (const item of [sv.hand,sv.bag[0],sv.bag[1],ctx.restoreItem({...old})]){
  ctx.treat=item;
  const count=item.bites;
  water=0;
  for(let i=1;i<=count;i++){
    assert.equal(ctx.treatLabel(ctx.treat),'☕ Drink');
    ctx.useTreat();
    assert.equal(water,i*10);
    if(i<count) assert.equal(saved.bites,count-i);
  }
  assert.equal(ctx.treat,null);
  assert.equal(saved,null);
}
console.log('Verified old, fresh, restored and backpack coffee, sip counts, thirst and empty hands');
