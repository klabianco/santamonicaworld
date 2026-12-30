// The bubble machine runs late in the day only. Penguins run at the bubbles and burst them with the bill tip, stay on the beach,
// keep apart, and nothing jumps. Afterwards the beach goes back to normal.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random,clock=habitatClock;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 let hour=15.5;habitatClock=()=>({hour,month:11,second:1})
 dropActors([...ACTORS]);tileActors=[];capeFynbos(data.blocks[116]);parts=[]
 const all=[...ACTORS].filter(a=>a.brain),birds=all.map(a=>a.g).filter(g=>g.userData.flips),show=tileActors.find(a=>a.g.userData.show).g.userData.show,box=tileActors.map(a=>a.g).filter(g=>!g.userData.species&&!g.userData.show)[0]
 const lane=[[-108.27,112.4],[-107.28,112.4],[-106.65,114],[-106.68,125.73],[-108.27,125.73]]
 const J=g=>[g.userData.body,g.userData.head,...g.userData.legs,...g.userData.flips],last=birds.map(g=>J(g).map(o=>o.quaternion.clone())),lp=birds.map(g=>g.position.clone())
 const r={before:0,most:0,over:0,step:0,joint:0,leg:0,near:9,close:0,frames:0,out:0,sunk:0,gap:0,after:0,walked:0};let t=1
 const run=(sec,f)=>{for(let n=0;n<sec*60;n++){t+=1/60;for(const a of all)a.brain(a,t,1/60);f&&f()}}
 run(60,()=>{r.before=Math.max(r.before,show.list.length+(box.visible?1:0))})
 birds.forEach((g,i)=>{lp[i].copy(g.position);J(g).forEach((o,m)=>last[i][m].copy(o.quaternion))})
 hour=16.3
 run(420,()=>{
  r.frames++;r.most=Math.max(r.most,show.list.length)
  for(const b of show.list){if(b.x>-105)r.over++;if(b.y<H(b.x,b.z)-.02)r.sunk++}
  birds.forEach((g,i)=>{
   if(!inside(g.position.x,g.position.z,lane))r.out++
   if(g.userData.pg.play){const s=g.position.distanceTo(lp[i]);r.step=Math.max(r.step,s);r.walked+=s
    J(g).forEach((o,m)=>{const d=o.quaternion.angleTo(last[i][m]);if(m===2||m===3)r.leg=Math.max(r.leg,d);else if(d>r.joint){r.joint=d;r.who=i+' '+m}})
    for(let j=0;j<i;j++)if(birds[j].userData.pg.play){const d=Math.hypot(g.position.x-birds[j].position.x,g.position.z-birds[j].position.z);r.near=Math.min(r.near,d);if(d<.24)r.close++}}
   J(g).forEach((o,m)=>{if(!Number.isFinite(o.rotation.x+o.position.y))throw Error('unset pose');last[i][m].copy(o.quaternion)});lp[i].copy(g.position);r.gap=Math.max(r.gap,g.userData.pg.gap||0)})
 })
 r.pops=show.pops;r.each=birds.map(g=>g.userData.pg.pops||0).join()
 hour=17.2;run(30);r.after=show.list.length+(box.visible?1:0)+birds.filter(g=>g.userData.pg.play).length
 console.log('seed',${seed},JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(3):x))
 assert.equal(r.before,0,'no bubbles before the end of the day');assert.equal(r.after,0,'put away afterwards')
 assert.ok(r.most>60&&r.most<=170&&r.over>500,'a cloud that drifts out over the water');assert.equal(r.sunk,0)
 assert.ok(r.pops>=20&&r.gap<.03&&r.each.split(',').filter(n=>n>0).length>=4,'birds burst bubbles with the bill')
 assert.equal(r.out,0,'stay on the beach');assert.ok(r.step<.03&&r.joint<.17&&r.leg<.22,'nothing jumps');assert.ok(r.close<r.frames*.01,'birds keep apart')
 const props=tileActors.map(a=>a.g);dropActors(tileActors);assert.ok(props.every(o=>!o.parent),'cleaned up');tileActors=null;Math.random=real;habitatClock=clock
}`)
vm.runInNewContext(program.join('\n'),context)
