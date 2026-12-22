// Drive the normal zoo presence sender and peer renderer in memory. No
// account, remote writes, Firebase connection or second browser needed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(__dirname+'/../'+file,'utf8')
const html=read('index.html')
function part(start,end){
 const a=html.indexOf(start),b=html.indexOf(end,a)
 assert.ok(a>=0&&b>a,start)
 return html.slice(a,b)
}
const code=['wild-walk/three.js','js/earth-sight.js','wild-walk/visitors.js','wild-walk/hands.js'].map(read)
code.push(part('const ZOO_X =','const directZoo ='),
 part('function zooPeerFloor(','function spawnAngle('),
 part('function friendsOnline()', '// the screens'),
 part('function barefoot(o)', 'function toggleShoes('),
 part('function mpTick(','// what another player is doing'),
 part('function drawOthers(','\n}\n')+'\n}',
 `const state={${part('sync(dt, seconds, x, z, height, angle){','pose(phase, moving, jumpV, mps, dt, body){')}
  peers:new THREE.Group(),poseTag:ZooHands.poseTag,releasePeers:ZooHands.releasePeers,peerPose:ZooHands.peerPose}
 const gameHost=state,cam=new THREE.PerspectiveCamera(),walker={ang:0},H=()=>0,trailSolids={}
 const skyRide=null,guide={open:false},METERS=40,U=1/METERS
 const others=new Map(),oceanWorld=new THREE.Group(),ocean={x:0,y:0,ang:0},save={},LOOK_GEAR=[]
 const mpReady=()=>true,mpSrc={},fbAuth=true,account=true,mpActiveKey=''
 const curChar=()=>({id:'swimmer'}),leagueBadge=()=>'',mpDisplayName=()=>'guest'
 const m=new THREE.Group(),player=m,peer=new THREE.Group()
 const lerpAngle=(a,b)=>b,angDiff=(a,b)=>a-b
 function humanSync(){}
 function showGear(){}
 function poseWalk(m){m.userData.arms.ra.sh.rotation.set(0,0,Math.PI)}
 let clock=1200,packet,mpSendT=0,mpLast=''
 const performance={now:()=>clock}
 function mpSay(me){packet=JSON.parse(JSON.stringify(me))}
 state.peers.position.x=-ZOO_X
 state.peers.add(peer)
 m.userData.kind=peer.userData.kind='swimmer'
 const limb=()=>new THREE.Object3D()
 peer.userData.arms={ra:{sh:limb(),el:limb()}}
 peer.userData.legs={ll:{hp:limb(),kn:limb()},rl:{hp:limb(),kn:limb()}}
 const arm=peer.userData.arms.ra.sh
 cam.position.set(1,1.65,0)
 peer.position.set(ZOO_X+9,1.2,0)
 assert.equal(ZooHands.action(),false,'Peer greeted from too far away')
 peer.position.x=ZOO_X+3
 assert.ok(ZooHands.action())
 assert.equal(arm.rotation.z,0,'Peer cannot wave on someone else’s behalf')
 state.sync(.3,0,1,0,0,0)
 assert.equal(packet.ac,'zoo')
 assert.equal(packet.rd,'zw:1650')
 const other={...packet,t:Date.now(),seen:clock,model:peer,kind:packet.c,sx:packet.x,sy:packet.y,sa:0,sw:packet.w}
 others.set('local-test',other)
 const viewer=zooPresence(3,0,0,Math.PI,true)
 clock+=700
 drawOthers(.7,viewer,state.peers,state.peerPose)
 assert.ok(arm.rotation.z>4,'Wave lost in transmission')
 clock+=1200
 drawOthers(1.9,viewer,state.peers,state.peerPose)
 assert.equal(arm.rotation.z,Math.PI,'Lost packet left the arm raised')
 state.seated=true
 state.sync(.3,2,1,0,-.39,0)
 assert.equal(packet.rd,'')
 assert.equal(packet.l,4)
 // The phone and collision checks must agree at vertically stacked
 // lobbies, even when the parked ocean avatar is on another continent.
 let zooVisit=state
 const friends=[{uid:'local-test'}]
 state.presence={x:other.x,y:other.y,h:81.21}
 other.w=60.15+1.2
 assert.equal(spawnOccupied(other.x,other.y,1,null,81.21),false)
 assert.equal(spawnOccupied(other.x,other.y,1,null,60.15),true)
 assert.equal(friendsOnline()[0].location,'21 m below you')
 other.c='turtle';other.w=81.21+.12
 other.x+=4*METERS
 assert.equal(friendsOnline()[0].m,4)
 assert.equal(friendsOnline()[0].dir,'east')
 assert.equal(spawnOccupied(other.x,other.y,1,null,81.21),true)
 zooVisit=null
 assert.equal(friendsOnline()[0].location,'San Diego Zoo')
 for(const tag of ['c:9:1','zw:NaN','zw:2320',{},null]){
   ZooHands.peerPose(peer.userData,tag,0)
   assert.equal(arm.rotation.z,Math.PI,'Malformed tag changed pose')
 }
 `)
vm.runInNewContext(code.join('\n;\n'),{assert,console:{warn(){}}},{timeout:3000})
console.log('In-memory wave, expiry and seated presence passed')
