import assert from 'node:assert/strict';
import {footprintBounds, indexFootprint, registerRoom} from '../js/footprints.js';

const pk = {rooms:[],roomCells:new Map()}, building = {};
const shop = {pk,edgeIdx:3,ox:24,oy:-1,nx:0,ny:-1,ux:-1,uy:0,D:7,W:6};
registerRoom(building, shop);
assert.deepEqual(shop.box,[18,-8,24,-1]);
assert.deepEqual([...pk.roomCells.keys()].sort(),['0,-1','0,0','1,-1','1,0']);
const next = {...shop,ox:19,oy:-5};
registerRoom(building, next);
assert.deepEqual(building.rooms[3],[shop,next]);
assert.deepEqual(pk.rooms,[shop,next]);
assert.deepEqual(pk.roomCells.get('0,-1'),[shop,next]);
assert.deepEqual(pk.roomCells.get('1,0'),[shop]);
const roads = new Map(), segment = [[25,0],[-.1,-25]];
indexFootprint(roads,segment,footprintBounds(segment));
assert.equal(roads.size,6);
for (const entries of roads.values()) assert.equal(entries[0],segment);
console.log('Verified rotated rooms, adjacent doors, approach margins and road cells');
