// An Amur leopard walks out along the mesh passageway above the path, stops over the visitors, turns at the gate and comes back.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm')
const seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 const D=LEOPARD_CHUTE,yard=data.blocks[54][0]
 // The tunnel starts at the yard's fence, crosses one path with room to spare, and ends at the snow leopards' fence.
 let head=9,over=0;for(let s=0;s<=D.ends[1];s+=.1)for(const w of [-D.half,0,D.half]){const [x,z]=chuteAt(s,w),n=nearest(x,z);if(n.d<1.9){head=Math.min(head,D.y-.13-H(x,z));over++}}
 assert.ok(over>40&&head>3,'headroom '+head)
 for(const [s,w] of [[D.ends[0],-D.half],[D.ends[1],D.half]]){const [x,z]=chuteAt(s,w);let d=9;const q=data.blocks[55][0];for(let j=1;j<q.length;j++){const [a,b]=q[j-1],u=q[j][0]-a,v=q[j][1]-b,f=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));d=Math.min(d,Math.hypot(x-a-u*f,z-b-v*f))}assert.ok(d<.25,'gate gap '+d)}
 const net=[];parts=[];leopardChute(net,'#222');assert.equal(net.length%9,0);assert.ok(parts.length>30);parts=[]
 dropActors([...ACTORS]);tileActors=null;YARD_SOLIDS.length=0
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 leapingCats(yard,[-211.54,57.82,339.79,1.9],'leopard',{start:[-198,333],rocks:[[-217.7,342.3,1],[-203.9,336.7,1.7],[-203.9,331.8,2],[-209.9,336.5,1.7]],firs:[],ramps:[],chute:D})
 const N=[...ACTORS];assert.equal(N.length,2)
 const last=N.map(a=>[a.g.position.clone(),a.g.rotation.y]),was=[null,null],v=new V(),who=[0,0],seen={};let trips=0,home=0,step=0,turn=0,side=-9,tailOut=-9,paw=[9,-9],both=0,time=0
 for(let i=0;i<60*60*25;i++){let on=0
  N.forEach((a,j)=>{a.brain(a,i/60,1/60);const g=a.g,u=g.userData,p=g.position,c=u.chute;assert.ok(Number.isFinite(p.lengthSq()+g.rotation.y+u.head.rotation.x))
   if(c){on++;time++;seen[c]=(seen[c]||0)+1}
   if(c&&!was[j]){trips++;who[j]++}if(!c&&was[j])home++
   if(c&&was[j]){step=Math.max(step,p.distanceTo(last[j][0]));turn=Math.max(turn,Math.abs(wrapA(g.rotation.y-last[j][1])))}
   if(c&&i%13===0){g.updateMatrixWorld(true)
     const s=(p.x-D.x)*D.ux+(p.z-D.z)*D.uz;let low=9
     g.traverse(o=>{if(!o.isMesh)return;let q=o,tail=false,leg=false;while(q&&q!==g){if(q===u.tail)tail=true;if(u.legs.includes(q))leg=true;q=q.parent}
       const A=o.geometry.attributes.position;for(let n=0;n<A.count;n+=3){v.fromBufferAttribute(A,n).applyMatrix4(o.matrixWorld);const w=Math.abs((v.x-D.x)*D.uz-(v.z-D.z)*D.ux);if(s>0){if(tail)tailOut=Math.max(tailOut,w-D.half);else side=Math.max(side,w-D.half)}if(leg)low=Math.min(low,v.y-D.y)}})
     paw=[Math.min(paw[0],low),Math.max(paw[1],low)]}
   was[j]=c;last[j][0].copy(p);last[j][1]=g.rotation.y})
  both=Math.max(both,on)}
 console.log('seed',${seed},'trips',trips,'home',home,'by',who.join('+'),'share',(time/(60*60*25)).toFixed(2),'headroom',head.toFixed(2),'step',step.toFixed(3),'turn',turn.toFixed(3),'past the mesh',side.toFixed(3),'tail',tailOut.toFixed(3),'paws',paw.map(q=>q.toFixed(3)).join(),JSON.stringify(seen))
 assert.ok(trips>=5&&trips<=16&&home>=trips-1&&both===1,'trips');assert.ok(step<.03&&turn<.05,'jump');assert.ok(side<-.005&&tailOut<.06,'through the mesh');assert.ok(paw[0]>-.02&&paw[1]<.06,'paws');assert.ok(seen.watch&&seen.lie)
 Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
