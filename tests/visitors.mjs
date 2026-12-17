import assert from 'node:assert/strict';
import { visitorMetrics } from '../js/visitors.js';
const data = new Map();
const store = {getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,v)};
let time = Date.parse('2026-12-18T12:00Z');
const events = [];
const setup = {store, clock: () => time, emit: k => events.push(k)};
const newTab = () => visitorMetrics(setup);
const count = key => events.filter(k => k === key).length;
function walk(v, place) {
  v.step(place,.05,0,0,true);
  v.step(place,.05,10,0,true); // no input
  v.input();
  v.step(place,.05,100,0,true); // teleport
  v.step(place,.05,101,0,true);
  assert.equal(count('ed_'+place+'_play'),0);
  v.step(place,.05,102,0,true);
}
const v = newTab();
walk(v,'home');
assert.equal(count('ed_public_play'),0);
walk(v,'star');
for (let i=0;i<1400;i++) v.step('star',.05,102,0,false);
assert.equal(count('ed_minute'),0);
v.input();
for (let i=0;i<6100;i++) v.step('star',.05,102+i*.1,0,true);
assert.equal(count('ed_star_five'),1);
assert.equal(count('ed_star_minute'),1);
v.zoo('open');
v.zoo('ready');
v.zoo('move');
assert.equal(count('ed_zoo_play'),0);
function tour(tab) {
  for (const action of ['open','ready','input','move','exhibit']) tab.zoo(action);
  for(let i=0;i<62;i++) tab.zoo('active');
}
tour(v);
tour(newTab());
for (const key of ['ed_play','ed_public_play','ew_play','ed_zoo_play','ew_zoo_play','ed_zoo_exhibit','ed_zoo_minute','ew_zoo_five']) assert.equal(count(key),1,key);
assert.equal(count('ed_return_play'),0);
time += 86400000; // Saturday
tour(newTab());
assert.equal(count('ed_play'),2);
assert.equal(count('ed_return_play'),1);
assert.equal(count('ew_play'),1);
time += 2*86400000; // Monday UTC
tour(newTab());
assert.equal(count('ew_play'),2);
assert.equal(count('ew_return_play'),1);
const before = events.length;
tour(visitorMetrics({...setup,store:{getItem(){throw Error('private mode')}}}));
assert.equal(events.length,before);
const locks = {request:(_,fn)=>Promise.resolve().then(fn)};
for(let i=0;i<2;i++) visitorMetrics({...setup,locks}).count('copy','zoo');
await Promise.resolve();
assert.equal(count('ed_zoo_copy'),1);
assert(events.every(k=>/^[a-z_]{1,30}$/.test(k)));
console.log('Visitor counters passed');
