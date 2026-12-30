// Ring-tailed lemurs sunbathe: in a row facing the sun each morning, one at a time by day, never at night.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f+'.js'),'utf8')
const walk=read('walk'),areas=read('areas'),context=vm.createContext({assert,console})
vm.runInContext(read('three'),context)
vm.runInContext(`
const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=true,gameHost=null,AREA_HOOKS=[],GiraffeView={rim:[]}
function detail(m){return m}
function H(){return 0}
${walk.slice(walk.indexOf('let seed='),walk.indexOf('function animal('))}
${read('life')}
${walk.slice(walk.indexOf('function inside('),walk.indexOf('// Reject distant segments'))}
${areas.slice(areas.indexOf('const tamarinTailPath='),areas.indexOf('// Parker Aviary ('))}
`,context)
vm.runInContext('var data={trees:[[-64,-6,9]]},nearest=()=>null,habitatObjects=()=>[],trunkGap=()=>9',context)
const seedRandom=n=>vm.runInContext(`{let k=${n};Math.random=()=>((k=k*16807%2147483647)/2147483647)}`,context)
seedRandom(+process.env.ZOO_SEED||2718)
for(const hour of [9,14,21])vm.runInContext('{const hour='+hour+';'+(()=>{
 habitatClock=()=>({hour,month:11,second:1});nearest=(x,z)=>({X:-55,Z:z,Y:0,d:Math.abs(x+55),s:{width:2}})
 const perches=[[-71.51,3,-9.64],[-49.39,3.1,1.74],[-52.07,3.1,-1.9],[-52.56,3.6,-15.16],[-72.11,3.4,.01],[-51.67,3.5,4.04],[-59.92,3.6,4.12]],old=new Set(ACTORS)
 lemurTroop(perches,[[-66,-3],[-62,-9],[-69,-8],[-60,-2]],(x,z)=>x<-57.6,null)
 const G=[...ACTORS].filter(a=>!old.has(a)&&a.g.userData.zen),want=Math.atan2(38,-24),last=G.map(a=>a.g.position.clone()),yaw=G.map(a=>a.g.rotation.y),box=new T.Box3(),v=new V(),w=new V()
 const parts=G.map(a=>[a.g.userData.body,a.g.userData.head,a.g.userData.tail]),was=parts.map(q=>q.map(o=>o.quaternion.clone()))
 let rows=0,row=false,together=0,lone=0,aim=0,step=0,turn=0,joint=0,near=9,low=9,sink=9,foot=0,rest=0,shade=0,swap=0,both=0,vis=G.map(()=>false),up=9
 for(let n=0;n<60*1800;n++){for(const a of G)a.brain(a,n/60,1/60)
   const B=G.filter(a=>a.g.userData.bask===1);const all=B.length===4;if(all&&!row)rows++;row=all;if(all)together+=1/60;else if(B.length)lone+=B.length/60
   G.forEach((a,i)=>{const g=a.g,u=g.userData,p=g.position,q=u.bask||0;if(!Number.isFinite(p.lengthSq()+g.rotation.y))throw Error('lemur position')
     step=Math.max(step,p.distanceTo(last[i]));last[i].copy(p);turn=Math.max(turn,Math.abs(wrapA(g.rotation.y-yaw[i])));yaw[i]=g.rotation.y
     if(q||vis[i])parts[i].forEach((o,k)=>joint=Math.max(joint,o.quaternion.angleTo(was[i][k])));parts[i].forEach((o,k)=>was[i][k].copy(o.quaternion))
     const z=u.zen[0].a.visible;if(z===u.legs[0].visible)both++;if(z!==vis[i]){vis[i]=z;swap=Math.max(swap,q)}
     if(q===1){aim=Math.max(aim,Math.abs(wrapA(g.rotation.y-want)));if(all)shade=Math.max(shade,treeShade(p.x,p.z))
       if(n%120===0){g.updateMatrixWorld(true);box.setFromObject(u.body,true);low=Math.min(low,box.min.y);foot=Math.max(foot,box.min.y);box.setFromObject(u.tail,true);sink=Math.min(sink,box.min.y)
         let arm=9;for(const k of [0,1]){v.setFromMatrixPosition(u.zen[k+2].j.matrixWorld);const A=w.setFromMatrixPosition(u.zen[k].j.matrixWorld).clone(),D=w.setFromMatrixPosition(u.zen[k].h.matrixWorld).clone().sub(A),f=Math.max(0,Math.min(1,v.clone().sub(A).dot(D)/D.lengthSq()));arm=Math.min(arm,A.addScaledVector(D,f).distanceTo(v))}rest=Math.max(rest,arm)
         const m=new V(0,0,1).applyQuaternion(u.head.getWorldQuaternion(new T.Quaternion()));up=Math.min(up,1-Math.abs(m.y))}}
     if(all)for(const b of G)if(b!==a)near=Math.min(near,p.distanceTo(b.g.position))})}
 console.log('Ring-tails at',hour,JSON.stringify({rows,together:together|0,lone:lone|0,aim,step,turn,joint,near,low,foot,sink,rest,shade,swap,both,up}))
 assert.equal(both,0);assert.ok(step<.03&&turn<.17&&joint<.12&&swap<.02,'smooth')
 if(hour===9)assert.ok(rows>=3&&together>500&&near>.4&&shade<.31,'in a row in the sun')
 if(hour===14)assert.ok(!rows&&lone>60,'one at a time by day')
 if(hour===21)assert.ok(!rows&&!lone,'not at night')
 else assert.ok(aim<.4&&low>-.02&&foot<.05&&sink>-.04&&rest<.06&&up>.6,'the pose')
 for(const a of [...ACTORS])if(!old.has(a))ACTORS.delete(a)
}).toString().replace(/^\(\)=>\{/,'').replace(/\}$/,'')+'}',context)
