// Hot-replaceable rules. State, meshes, input listeners and the current
// account stay with the running game. Never install listeners on import.
import {homeLevel} from './floors.js?v=2';
export function shortcut(action){
  return action?.bicycle ? 'E' : 'G';
}

export function useRideKey(key,player,current,find,initAudio){
  if(key!=='e')return false;
  // Resolve from the current position even before the next HUD frame.
  const action=find(player) || (current?.home?.id==='garage-opener' && current);
  if(!action)return false;
  initAudio();
  action.go();
  return true;
}

export function findBike(o,ray,bikeSlots,U,camHead,heldItem,THREE){
  if(!o?.onLand || o.bike || o.workout || o.car || o.customDrive || o.skating || o.vehicle ||
     o.landJump || o.sleeping || o.sitting!=null || o.looseSeat || o.bison || o.climb || o.onBoat || o.onShip || heldItem || !Number.isFinite(o.gh))return null;
  let best=null,score=Infinity;
  for(const slot of bikeSlots.values()){
    const b=slot.loan || slot;
    // Measure from the rider to the rack even while looking down the aisle.
    // Only indoor slots with a floor/room check get the extra wheel reach.
    const reach=b.reachable ? 2.55 : 2.05;
    if(!b.mesh?.visible || Math.abs(o.x-b.x)*U>reach || Math.abs(o.gh-b.h)>1) continue;
    const dx=(b.x-o.x)*U,dz=(b.y-o.y)*U,gap=Math.hypot(dx,dz);
    if(gap>reach || (b.reachable && !b.reachable(o)))continue;
    const point=b.point || new THREE.Vector3(b.x*U,b.h+.75,b.y*U);
    const facing=(dx*Math.cos(camHead)+dz*Math.sin(camHead))/Math.max(.001,gap);
    // Approaching a wheel from behind should still expose the E key.
    // Facing helps choose between adjacent racks but never hides a nearby bike.
    const cost=ray ? ray.distanceSqToPoint(point) : gap-(b.reachable ? .24 : .67)*facing;
    if(cost>=score || (ray && cost>.48*.48))continue;
    score=cost;
    best={slot,b,point};
  }
  return best;
}

export function bikeRoomAllowed(o,r,U,inHomeBuilding,roomDW,placeLocal){
  if(!r)return !inHomeBuilding(o);
  const entry=r.homeGroup?.entry;
  if(!entry?.garage || o.bike?.scooter || homeLevel(r,o.gh))return false;
  const [d,w]=roomDW(r,...placeLocal(r.pk.place,o.x*U,o.y*U));
  return entry.garage.canRide(d,w);
}
