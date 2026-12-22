// Exercise the actual WebGL geometry at all three viewing distances.
// The software walking test separately checks these envelopes against
// the zoo paths, lifts and cable cars.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {plantGeometry} from '../js/foliage.js';

const T=createRequire(import.meta.url)('../wild-walk/three.js');
const v=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
const types=['tree','palm','blade','fan'];
let meshes=0,projections=0;

for(const kind of types)for(const level of [0,1,2]){
  for(const seed of [827,1,7759,196312,524873,917876]){
    const geo=plantGeometry(T,kind,level,seed);
    const label=kind+' '+level+' '+seed;
    const {position,normal,color,uv}=geo.attributes;
    assert.ok(geo.index.count%3===0&&geo.index.count/3<850,label+' triangle budget');
    for(const attr of [position,normal,color,uv]){
      assert.equal(attr.count,position.count);
      assert.ok(attr.array.every(Number.isFinite));
    }
    assert.ok(uv.array.every(f=>f>0&&f<1));
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i);
      assert.ok(Math.hypot(v.x,v.z)<=.5&&Math.abs(v.y)<=.5,label+' oversized '+v.toArray());
      assert.ok(Math.abs(v.fromBufferAttribute(normal,i).length()-1)<1e-5,label+' normal');
    }
    for(let i=0;i<geo.index.count;i+=3){
      a.fromBufferAttribute(position,geo.index.getX(i));
      b.fromBufferAttribute(position,geo.index.getX(i+1));
      c.fromBufferAttribute(position,geo.index.getX(i+2));
      const area=b.sub(a).cross(c.sub(a)).length()*.5;
      assert.ok(area>1e-10&&area<.14,label+' degenerate or oversized face '+area);
    }

    // A full crown must retain depth from below, from the sky ride, and
    // from every approach. Check the range along oblique directions too.
    for(let i=0;i<=48;i++){
      const y=i/24-1,r=Math.sqrt(1-y*y),angle=i*2.39996;
      a.set(Math.cos(angle)*r,y,Math.sin(angle)*r);
      let lo=Infinity,hi=-Infinity;
      for(let j=0;j<position.count;j++){
        const d=v.fromBufferAttribute(position,j).dot(a);
        lo=Math.min(lo,d);hi=Math.max(hi,d);
      }
      assert.ok(hi-lo>(kind==='blade' ? .36 : .42),label+' collapsed along '+a.toArray());
      projections++;
    }
    if(seed===827)assert.deepEqual(plantGeometry(T,kind,level).attributes.position.array,position.array);
    meshes++;
  }
}
console.log(meshes+' planted volumes, '+projections+' projections, unit bounds and triangle budgets passed');
