// Build the public exterior with the same handedness as the game.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {unpack,enterHome,leaveHome,currentVisit} from '../js/home-lock.js?v=2';
import {createCipheriv,createHash,pbkdf2Sync,randomBytes} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {build,step,installActions} from '../places/mv-home.js';

const require=createRequire(import.meta.url);
const THREE=require('../wild-walk/three.js');
require('../js/mv-camera.js');
globalThis.window=new EventTarget();
const drawing=new Proxy({},{ get:(o,k)=>k==='measureText'?()=>({width:10}):()=>drawing });
globalThis.document={createElement:()=>({getContext:()=>drawing,toDataURL:()=>''})};
const theta=.624, c=Math.cos(theta), s=Math.sin(theta);
const room={W:10,D:17.1,floor:7.8,y2:2.63,mv2Story:true,nx:c,ny:-s,ux:-s,uy:-c,ox:35,oy:-26};
const player={placeId:'mv',mode:'ocean',paused:false};
const api={
  THREE,MVCamera:globalThis.MVCamera,player,MV_HOME:{room},
  std:color=>new THREE.MeshStandardMaterial({color}),
  canvasTex:()=>new THREE.Texture({getContext:()=>new Proxy({},{get:()=>()=>{}})}),
  placeTexture:()=>new THREE.Texture(),packMask:()=>0,packGround:()=>0,packE:()=>0,inPoly:()=>false,
  lerp:(a,b,k)=>a+(b-a)*k,mulberry:()=>()=>.5,TAU:2*Math.PI,addSeat:()=>{}
};
const world=(x,y,h)=>[90000+x,h,-y];
build({},new THREE.Group(),world,api);

const {select}=room.actions;
assert.equal(room.homeGroup.entry.locked,true);
assert.equal(room.homeGroup.getObjectByName('front-door').rotation.y,Math.PI/2);
assert.equal(room.homeGroup.getObjectByName('kitchen-spout'),undefined);
assert.equal(room.homeGroup.userData.plan,undefined);
const door=select(.85,2.15,1,theta);
assert.equal(door.id,'front-door');
assert.match(door.label(),/Unlock/);
assert.equal(select(-2,2,1,theta),null);
assert.equal(select(1,2,2,theta),null);
assert.equal(select(1,4,1,theta),null);
assert.equal(select(1.9,2,1,theta),null);
const eye=room.homeGroup.localToWorld(new THREE.Vector3(.8,1.5,2.15));
const aim=target=>new THREE.Ray(eye,target.clone().sub(eye).normalize());
assert.equal(select(.8,2.15,1,theta,aim(door.point)),door);
assert.equal(select(.8,2.15,1,theta,aim(room.homeGroup.localToWorld(new THREE.Vector3(1.65,1,3.5)))),null);
let rescue;
api.teleportLocal=(...args)=>rescue=args;
const pk=api.MV_HOME.pk={place:{id:'mv'},ang:theta};
Object.assign(player,{x:room.ox+3*c-2*s,y:room.oy-3*s-2*c,h:room.floor});
step(.01,api);
assert.equal(rescue[0],pk.place);
Object.assign(player,{x:rescue[1],y:rescue[2],h:room.floor});
rescue=null;
step(.01,api);
assert.equal(rescue,null,'a return to the porch must not loop');
// Legacy tabs can already be on the roof just outside the room grid.
Object.assign(player,{x:room.ox-1.15*c-2*s,y:room.oy+1.15*s-2*c,h:room.floor+7.3});
step(.01,api);
assert.equal(rescue[0],pk.place);
assert.ok((rescue[1]-room.ox)*c-(rescue[2]-room.oy)*s < -2.4);
assert.equal(room.actions.snapshot().size,0);
console.log('Verified locked arrival, door prompt, direct taps and recovery of indoor saves');

// Exercise the shipping bundle without storing its password in any test.
const blob=readFileSync(new URL('../places/mv-room.bin',import.meta.url));
const wrapper=readFileSync(new URL('../places/mv-home.js',import.meta.url),'utf8');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const revision=hash(blob);
assert.ok(wrapper.includes(revision));
assert.equal(await unpack(blob,revision,'deliberately-invalid'),null);
const changed=Buffer.from(blob);
changed[47]^=1;
await assert.rejects(unpack(changed,revision,'test'),/revision/);

// Check a valid entry, a live revision and re-locking with a disposable room.
const testPass=randomBytes(18).toString('hex'), salt=randomBytes(16);
function seal(data){
  const nonce=randomBytes(12);
  const enc=createCipheriv('aes-256-gcm',pbkdf2Sync(testPass,salt,1000000,32,'sha256'),nonce);
  return Buffer.concat([salt,nonce,enc.update(gzipSync(data)),enc.final(),enc.getAuthTag()]);
}
const a=seal('first room'), b=seal('revised room');
const opened=await unpack(a,hash(a),testPass);
assert.equal(new TextDecoder().decode(opened.source),'first room');
assert.equal(opened.key.extractable,false);
enterHome(opened.key);
assert.equal(new TextDecoder().decode((await unpack(b,hash(b),null,currentVisit())).source),'revised room');
b[38]^=1;
assert.equal(await unpack(b,hash(b),null,currentVisit()),null);
leaveHome();
assert.equal(currentVisit(),null);
console.log('Verified rejection, tamper detection, door key lifetime and room updates');

// Stage a disposable visit and exercise the latch without room assets.
const entry=room.homeGroup.entry;
function startVisit(){
  enterHome(opened.key);
  const group=new THREE.Group(), [grid,grid2]=entry.floors();
  entry.ready={group,data:{...room,grid,grid2,homeGroup:group},seats:[],
    model:{installActions:()=>({tick(){},select(){},snapshot:()=>new Map(),restore(){}})}};
  return installActions(room,api);
}
const visit=startVisit();
assert.equal(window.WORLD_HANDS_SUPPORT,undefined,'staged visit must not claim controls');
visit.restore(visit.snapshot());
assert.equal(typeof window.WORLD_HANDS_SUPPORT,'function','activate only on commit');
assert.equal(entry.frontPassable,true);
visit.tick(10,1.65,2.15,1);
assert.ok(entry.frontPassable,'hold open when the player stops on the threshold');
visit.tick(1,2.42,2.15,1);
assert.equal(entry.frontPassable,false);
assert.equal(currentVisit(),opened.key,'latching must not unload a room under the player');
assert.equal(entry.leaf.rotation.y,Math.PI/2);
const exit=visit.select(2.42,2.15,1,theta+Math.PI);
assert.match(exit.label(),/Open front/);
exit.go();
visit.tick(.6,2.42,2.15,1);
assert.ok(entry.frontPassable);
visit.tick(1,.9,2.15,1);
assert.equal(entry.locked,true);
assert.equal(window.WORLD_HANDS_SUPPORT,undefined,'release controls on departure');
assert.equal(currentVisit(),null);
const unused=startVisit();
unused.tick(9,1.28,2.15,1);
assert.equal(entry.locked,true,'abandoned entry must relock');
console.log('Verified threshold hold, automatic latch, indoor exit and abandoned entry');
