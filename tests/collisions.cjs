const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
require('../js/earth-motion.js');
const html = fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const section = (start,end) => html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)));
const ctx = {
  EarthMotion, U:1/40, METERS:40, parked:[], coastCars:{cars:[]},
  packAtWorld:()=>null, placeAtX:()=>null, inSFu:()=>false,
  landH:()=>0, landXY:(s,t)=>[(s+7.5)*40,t*40],
  coastX:()=>0, onPierNow:()=>false, LAND_BOXES:[], CITY:{bldgs:[]},
  bldIndex(){}, bldCells:new Map(), bldKey:(x,y)=>x+','+y,
  solidPush(){}, shopGlass(){}, steepStop(){}, groundAt:()=>0,
  inFairLobby:()=>false, roomAt:()=>null
};
vm.runInNewContext(section('const VEH_T =','\n};')+'\n};\n'+
  section('const wallCache =','function placeWalkH')+
  'this.models=Object.keys(VEH_T);this.booths=boothSolids;',ctx);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' vs '+b);
const actor=(x,y,vx,vy)=>({x:x*40,y:y*40,vx:vx*40,vy:vy*40,gh:0,jumpY:.95});
for(const type of ctx.models){
  const dims=ctx.vehicleSize({type});
  assert.ok(dims.L>3 && dims.W>1 && dims.height>1,type);
  for(const angle of [0,.73,Math.PI/2]){
    const ux=Math.cos(angle),uy=Math.sin(angle);
    const car={x:0,y:0,type,h:0,ang:angle};
    ctx.parked.length=0;ctx.coastCars.cars.length=0;
    if(type==='bus')ctx.coastCars.cars.push({type,wx:0,wy:0,wh:0,wa:angle,vis:true});
    else ctx.parked.push(car);
    for(const air of [true,false]){
      const p=actor(-ux*9,-uy*9,ux*20,uy*20);
      ctx.moveOnLand(p,1,air);
      close(Math.hypot(p.x,p.y)/40,dims.L/2+.32);
      close(Math.hypot(p.vx,p.vy),0);
      const q=actor(-uy*4,ux*4,uy*12,-ux*12);
      ctx.moveOnLand(q,1,air);
      close(Math.hypot(q.x,q.y)/40,dims.W/2+.32);
    }
  }
}
console.log('Verified pedestrian clearance against '+ctx.models.length+' vehicle models including bus, grounded and airborne');
ctx.parked.length=ctx.coastCars.cars.length=0;
EarthMotion.wall(ctx.booths,12,-20,12,20,0,3,.015);
for(const fps of [5,30,60,120]){
  const p=actor(10,0,10,1.5);
  for(let i=0;i<fps;i++)ctx.moveOnLand(p,1/fps);
  close(p.x/40,12-.335);close(p.y/40,1.5);close(p.vx,0);close(p.vy,60);
}
// Use the Promenade's actual instance lists with a nonzero coast offset.
// Only rendering and seat registration are stubbed here.
Object.assign(ctx,{bench:{},lamp:{},bol:{},instanceOf(){},addSeat(){}});
vm.runInNewContext(
  ['const XST =','const PROM =','const PROM_DINOS ='].map(prefix=>section(prefix,';')+';').join('\n')+
  section('const bs = [], ls = [], bo = [];','// Aug 2026 Google Street View: bright lime-green'),ctx);
for(const fps of [5,30,120]){
  const approach=(s,t,vx,vy,props={})=>{
    const p=Object.assign(actor(s+7.5,t,vx,vy),props);
    for(let i=0;i<fps;i++)ctx.moveOnLand(p,1/fps,p.landJump);
    return [p.x/40-7.5,p.y/40];
  };
  // From the front and side, including a slide along the bench face.
  close(approach(649,-467,-5,0)[0],647+.27+.32);
  close(approach(649,-467,-5,.35)[1],-466.65);
  close(approach(659,-470,0,6)[1],-467-.9-.32);
  close(approach(644,-465,7,0)[0],645.5-.28-.32);
  close(approach(644,-465,10,0,{bike:true})[0],645.5-.28-.5);
  close(approach(644,-465,7,0,{landJump:true,jumpY:1.1})[0],645.5-.1-.32);
  for(const t of [-823.5,-424.5,-216.5]){
    close(approach(649.1,t-2,0,6)[1],t-.15-.32);
    close(approach(650.2,t-2,0,6)[1],t+4);
    close(approach(649.1,t-2,0,6,{landJump:true,jumpY:1.1})[1],t+4);
  }
}
const chair={x:660,z:-566,y:.42,f:[1,0],loose:{height:.42}};
ctx.streetChair(chair);
chair.onSurface(true);
assert.ok(ctx.streetBlocked(660,-566,0,.32));
chair.onSurface(false);
assert.ok(!ctx.streetBlocked(660,-566,0,.32));
chair.x+=2;
chair.onSurface(true);
assert.ok(ctx.streetBlocked(662,-566,0,.32));
assert.ok(!ctx.streetBlocked(660,-566,0,.32));
console.log('Verified Promenade bench ends, lampposts, bike clearance, bollard gaps and relocated chairs');
const pk={data:{},place:{X:500,Z:250},cells:new Map()};
ctx.packAtWorld=()=>pk;
EarthMotion.wall(pk,-4,0,-.48,0,0,3);
EarthMotion.wall(pk,.48,0,4,0,0,3);
EarthMotion.wall(pk,-4,0,4,0,2.3,3);
for(const x of [-2,0,2]){
  const p=actor(500+x,252,0,-5);
  ctx.moveOnLand(p,1);
  close(p.y/40,x===0?247:250.33);
}
const car=ctx.vehicleSize({type:'tesla3'}),bus=ctx.vehicleSize({type:'bus'});
const offset=bus.L/2+car.W/2;
assert.equal(EarthMotion.carContact(offset+.01,0,Math.PI/2,car,0,bus),null);
const hit=EarthMotion.carContact(offset-.1,0,Math.PI/2,car,0,bus);
close(hit.pen,.1);close(hit.nx,1);
console.log('Verified thin walls, sliding, open door clearance, overhead structures and perpendicular car/bus contact');
const rectangle={p:[[0,0],[4,0],[4,4],[0,4]],box:[0,0,4,4],base:0,top:5};
pk.cells.set('0,0',[rectangle]);
const walker=actor(498,248,8,0);
ctx.moveOnLand(walker,.8);
close(walker.x/40,499.67);
ctx.packAtWorld=()=>null;
ctx.inSFu=()=>true;
ctx.SF={X:500,Z:250,x0:0,y0:0,W:4,H:4,bid:new Uint16Array(16).fill(1),LAND:0,data:{b:[{...rectangle,hh:5}]}};
ctx.sfLocal=(x,y)=>[x-500,250-y];
ctx.sfDeckH=()=>null;
const wharf=actor(498,248,8,0);
ctx.moveOnLand(wharf,.8);
close(wharf.x/40,499.67);
console.log('Verified building footprints at the edge of city and wharf grid cells');

// Finisterra roads and sidewalks sit above the raw terrain. Both triangles
// of a sloped slab should support the player, including the shared diagonal.
const paved=ctx.indexPavement(new Float32Array([
  5,1,4, 9,2,4, 5,1,8, 5,1,8, 9,2,4, 9,2,8,
  5,1.11,4, 5,1.11,5, 9,2.11,4,
  5,4,4, 5,4,4, 5,4,4
]));
close(paved(7,6,0),1.5);
close(paved(5.5,6,0),1.125);
close(paved(8,7,0),1.75);
close(paved(6,4.1,0),1.36);
close(paved(6,4.1,2),2);
close(paved(5,4,0),1.11);
close(paved(4.9,4,0),0);
console.log('Verified sloped pavement, curbs, shared edges and unpaved terrain');
