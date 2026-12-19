import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {createPublicActions} from '../js/public-actions.js';
import {passage,cabinet,curtains,drawer,hearth,cooktop,lightingCircuit} from '../js/fixture-kit.js';
import {SMD} from '../data/smd.js';
const T=createRequire(import.meta.url)('../wild-walk/three.js');
const unit=1/40, floor=11, o={x:-.25/unit,y:0,onLand:true,gh:floor};
let owner=o, heading=0, pitch=0, paused=false, used=0, slept;
const A=createPublicActions({THREE:T,unit,player:()=>owner,heading:()=>heading,pitch:()=>pitch,
  blocked:()=>paused,sound(){},lie:(...args)=>{slept=args;}});
const api={THREE:T,publicActions:A,unit,std:color=>new T.MeshStandardMaterial({color}),
  addPackDynSolid:(pk,c)=>{pk.dynSolids.push(c);return c;}};
const root=new T.Group(),spec={point:[.7,12,0],floor};
const remove=A.add({...spec,label:'Use',go(){used++;}});
const prompt=A.select(o);
assert.equal(prompt.label,'Use','across the zero cell boundary');
const ray=new T.Ray(new T.Vector3(-1,12,0),new T.Vector3(1,0,0));
assert(A.select(o,ray));ray.origin.y+=1;assert.equal(A.select(o,ray),null);
for(const k of ['bike','car','vehicle','skating','workout','sleeping','looseSeat','onBoat','onShip','climb']){
  o[k]=true;prompt.go();assert.equal(A.select(o),null);delete o[k];
}
o.sitting=0;assert.equal(A.select(o),null);delete o.sitting;
heading=Math.PI;assert.equal(A.select(o),null);heading=0;
o.gh+=3;prompt.go();o.gh=floor;
owner={...o};prompt.go();owner=o;
paused=true;prompt.go();paused=false;
o.x=-20/unit;prompt.go();o.x=-.25/unit;
assert.equal(used,0);
prompt.go();remove();prompt.go();assert.equal(used,1);
assert.throws(()=>A.add({...spec,reach:6,go(){}}));
assert.equal(A.select(o),null);
const low=A.add({...spec,label:'low',go(){}}), high=A.add({...spec,point:[.7,13,0],label:'high',go(){}});
pitch=.8;assert.equal(A.select(o).label,'high');pitch=-.5;assert.equal(A.select(o).label,'low');
high();low();pitch=0;
const bed=A.bed({...spec,center:[1.2,11.55,.05],yaw:.5,name:'the bed'});
A.select(o).go();assert.deepEqual(slept[0].toArray(),[1.2,11.55,.05]);assert.equal(slept[1],.5);
assert.equal(slept[4],false);A.select(o).go(true);assert.equal(slept[4],true);bed();
let value;
const stop=A.toggle({...spec,on:'Open',off:'Close'},p=>{value=p;});
A.select(o).go();A.tick(.21,o);assert.equal(value,.5);
assert.equal(A.select(o).label,'Close');A.select(o).go();A.tick(.3,o);assert.equal(value,0);
A.select(o).go();stop();A.tick(1,o);assert.equal(value,0,'dispose stops the animation');
const lampGroup=new T.Group();root.add(lampGroup);lampGroup.position.x=2;
const shade=new T.Mesh(new T.BoxGeometry(),api.std(0xffffff)),mat=shade.material;lampGroup.add(shade);
const unlight=A.light(spec,shade,root), bulb=root.children.find(x=>x.isPointLight);
assert.equal(bulb.position.x,2);A.select(o).go();A.tick(1,o);
assert(bulb.intensity>0);unlight();assert.equal(shade.material,mat);assert(!bulb.parent);
const tap=A.water(spec,root,[.7,12.1,0],.23);
A.select(o).go();A.tick(.2,o);
const spray=root.children.find(x=>x.isLineSegments);
assert(spray.visible && [...spray.geometry.attributes.position.array].every(Number.isFinite));
o.gh+=3;A.tick(.1,o);assert(!spray.visible);o.gh=floor;
A.select(o).go();A.leave(o);assert(!spray.visible);
A.select(o).go();A.tick(21,o);assert(!spray.visible);tap();assert(!spray.parent);
const panels=[new T.Group(),new T.Group()];
const undrape=curtains(A,spec,panels,x=>[x,2,0],4,.5);
A.select(o).go();A.tick(1,o);
assert.equal(panels[0].scale.x,4);assert.equal(panels[1].position.x,1);undrape();
const unitRoot=new T.Group(),pivot=new T.Group(),pk={place:{X:20,Z:20},dynSolids:[]};
unitRoot.position.set(-.6,floor,0);unitRoot.add(pivot);pivot.rotation.y=-2;
const retire=passage(api,pk,pivot,floor,1.2);
assert(pk.dynSolids[0].active);A.tick(.5,o);assert(!pk.dynSolids[0].active);
o.y=2.2/unit;A.tick(1,o);assert.equal(pivot.rotation.y,-2);
o.y=3/unit;A.tick(1,o);assert(pk.dynSolids[0].active);
o.y=-1/unit;A.tick(1,o);assert(!pk.dynSolids[0].active);retire();assert(!pk.dynSolids.length);o.y=0;
const style={material:mat,handle:mat,x:0,y:0,z:0,w:.6,h:.35};
const slide=drawer(api,unitRoot,spec,style);A.select(o).go();A.tick(1,o);
assert.equal(unitRoot.children.at(-1).position.z,.28);slide();
const fire=hearth(api,root,spec);A.select(o).go();A.tick(.15,o);
assert.equal(A.select(o).label,'Turn fireplace off');A.leave(o);assert.equal(A.select(o).label,'Turn fireplace on');fire();
const shut=cabinet(api,root,spec,{...style,doors:2});
const [left,right]=root.children.slice(-2);A.select(o).go();A.tick(1,o);
assert(left.rotation.y<0 && right.rotation.y>0);shut();
const cooking=cooktop(api,root,{point:new T.Vector3(...spec.point),floor},[[0,1,0,.1]]);
A.select(o).go();assert.equal(A.select(o).label,'Turn stove off');
A.tick(22,o);assert.equal(A.select(o).label,'Turn stove on');
A.select(o).go();A.leave(o);assert.equal(A.select(o).label,'Turn stove on');cooking();
const main=new T.PointLight(0xffffff,12);
const cut=lightingCircuit(A,spec,[shade],main);
A.select(o).go();assert.equal(main.intensity,0);
A.select(o).go();assert.equal(main.intensity,12);cut();
// The first pin once put the shower behind a wall with the player on its roof.
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const recover=Function('U',html.slice(html.indexOf('function resumablePose('),html.indexOf('function captureLastPos('))+';return resumablePose')(unit);
const sleeper={...o,sleeping:{exit:{x:8,y:2,z:-3,ang:.4}}};
assert.deepEqual([recover(sleeper).x,recover(sleeper).y,recover(sleeper).gh],[8/unit,-3/unit,2]);
assert.equal(sleeper.x,o.x);
assert.equal(recover(o),o);
const pads=JSON.parse(html.match(/BEACH_BITS = \{ showers: (.*?), play:/)[1]);
for(const b of SMD.B){
  let x=0,z=0;
  const points=[];
  for(let i=3;i<b.length;i+=2)points.push([(x+=b[i])/5,(z+=b[i+1])/5]);
  for(const [s,t] of pads){
    if(points.every(p=>p[0]<s-1.5)||points.every(p=>p[0]>s+1.5)||
       points.every(p=>p[1]<t-1.5)||points.every(p=>p[1]>t+1.5))continue;
    assert.fail('Check shower pad against the building footprint at '+[s,t]);
  }
}
console.log('Checked touch and keyboard selection, floor and travel cleanup, doors, beds, lamps, water, kitchen, drapes, hearth and shower footprints.');
