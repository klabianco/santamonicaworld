// The city is built in slices: many builders are generators, and calling one without `yield*` silently builds nothing.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const files=['index.html','places/sm_stage2.js'].map(f=>[f,readFileSync(new URL('../'+f,import.meta.url),'utf8')]);
const names=new Set();
for(const [,t] of files)for(const m of t.matchAll(/function\* ?(build[A-Za-z0-9]+)\(/g))if(!m[1].endsWith('Steps'))names.add(m[1]);   // (buildOceanSteps and buildCoastSteps are stepped by hand)
assert.ok(names.size>50,'found the sliced builders');
const bad=[];
for(const [f,t] of files)for(const m of t.matchAll(/(?<![\w.])(?:M\.)?(build[A-Za-z0-9]+)\(/g)){
  if(!names.has(m[1]))continue;
  const before=t.slice(Math.max(0,m.index-12),m.index);
  // `yield* f()`, its own definition, or a task that is just that call (the task runner steps what it returns)
  if(/yield\* $|function\* ?$|=> $/.test(before))continue;
  bad.push(`${f}:${t.slice(0,m.index).split('\n').length} ${m[1]}`);
}
assert.deepEqual(bad,[],'every sliced builder is called with yield*');
console.log('build steps ok:',names.size,'sliced builders');
