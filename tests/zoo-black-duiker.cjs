// The black duikers in the okapis' yard: pair and young one. Sources: wild-walk/habitats/black-duiker.md.
const assert=require('assert'),vm=require('vm')
const {program,context}=require('./zoo-scene.cjs')(true)
context.assert=assert;context.out={}
program.push(`{
 dropActors([...ACTORS]);tileActors=[];okapiForest();parts=[]
 const F=duikerFamily,all=F.all,b=F.band,okapi=[...ACTORS].filter(q=>q.g.userData.species==='okapi');assert.equal(all.length,3);assert(okapi.length>=1)
 const [hx,hz]=DUIKERS.hide,all5=[...okapi,...all],st=all.map(q=>q.g.userData.st),v=new V(),last=all.map(()=>null),seen={dart:0,tuck:0,graze:0,walk:0,lie:0},far=[0,0,0],still=[0,0,0],worst={slip:0,sink:0,air:0,stretch:0,joint:0,near:9,top:0,out:0}
 const step=1/60,mins=12;let when=''
 for(let i=0;i<mins*3600;i++){const t=i*step;for(const q of all5)q.brain(q,t,step)
   all.forEach((q,k)=>{const g=q.g,u=g.userData,s=st[k],p=g.position;seen[s.mode]=(seen[s.mode]||0)+step;if(s.lie===1&&k===2)seen.lie+=step;if(k===2){if(s.mode==='up')out.top=0;if(s.mode==='dart')out.top=Math.max(out.top||0,s.v);if(s.mode==='settle'&&out.top>=0){(out.tops=out.tops||[]).push(out.top);out.top=-1}};far[k]=Math.max(far[k],Math.hypot(s.x-hx,s.z-hz));if(k===2)worst.top=Math.max(worst.top,s.v)
     assert([p.x,p.y,p.z,g.rotation.x,g.rotation.y].every(Number.isFinite));if(!inside(p.x,p.z,OKAPI_YARD))worst.out++
     if(k<2){still[k]=s.v<.01&&s.mode==='look'&&!s.goal?still[k]+step:0;assert(still[k]<45,'a parent stands stuck')}
     g.updateMatrixWorld(true);const now=u.limbs.map(l=>{l.foot.getWorldPosition(v);const f=v.clone();l.lo.getWorldPosition(v);return {f,k:v.clone(),stand:l.stand,s:l.stretch}}),o=last[k]
     now.forEach((n,j)=>{worst.stretch=Math.max(worst.stretch,n.s);const gap=n.f.y-H(n.f.x,n.f.z);worst.sink=Math.min(worst.sink,gap);if(n.stand&&s.lie===0){if(gap>worst.air)worst.air=gap}
       if(o){const d=Math.hypot(n.f.x-o[j].f.x,n.f.z-o[j].f.z);if(n.stand&&o[j].stand&&s.lie===0&&s.go===1&&Math.abs(s.w)<.05&&(s.run<.01||s.run>.99)&&d*60>worst.slip){worst.slip=d*60;when=s.mode+' v '+s.v.toFixed(2)}
         worst.joint=Math.max(worst.joint,n.k.distanceTo(o[j].k)-s.v*step)}});last[k]=now})
   const c=st[2];if(c.mode==='dart'){out.run=(out.run||0)+step;if(out.run>(out.long||0)){out.long=out.run;out.lw=[c.x,c.z,c.home,c.goal,c.wait,c.left]}}else out.run=0
   if(i%6===0){for(let m=0;m<3;m++)for(const q of all5)if(q!==all[m]&&(q.g.userData.species!=='okapi'||st[m].v>.05)){const d=Math.hypot(q.g.position.x-st[m].x,q.g.position.z-st[m].z);if(d<worst.near){worst.near=d;out.nr=[m,q.g.userData.species,q.g.userData.who||'',st[m].mode,st[m].v,q.g.userData.st?.mode||'',q.g.userData.st?.v||0]}}}}
 out.seen=seen;out.worst=worst;out.far=far;out.band=b;out.when=when
 dropActors(tileActors);tileActors=null
}`)
vm.runInNewContext(program.join('\n'),context)
const o=context.out,w=o.worst;console.log(JSON.stringify(o,(k,v)=>typeof v==='number'?+v.toFixed(3):v))
assert(o.band.bouts>=5&&o.band.rests>=4,'she runs about, then rests, again and again')
assert(o.seen.lie>200,'most of her time is spent tucked in the ferns');assert(o.seen.dart>30)
assert(o.tops.filter(v=>v>2.2).length>=o.tops.length*.8,'nearly every outing has a real sprint');assert(w.top>2.2,'she really darts');assert(o.seen.graze>60&&o.seen.walk>20)
assert.equal(w.out,0,'they stay in the yard');assert(w.stretch<1.06,'legs do not stretch')
assert(w.sink>-.05&&w.air<.05,'hooves meet the ground');assert(w.near>.4,'nobody walks through anybody')
assert(w.joint<.09,'joints do not snap');assert(w.slip<.75,'planted hooves hold')
console.log('black duikers ok')
