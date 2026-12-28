// Holey Moley's nine holes: every one can be holed, near its par, and the ball never leaves the course or gets stuck.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../js/mini-golf.js', import.meta.url), 'utf8');
const G = await import('data:text/javascript,' + encodeURIComponent(src));
const seed = n => () => (n = (n*16807) % 2147483647)/2147483647, names = [];
for (let n = 1; n <= 9; n++){
  let text = fs.readFileSync(new URL(`../places/holeymoley/hole${n}.js`, import.meta.url), 'utf8');
  const { hole: H } = await import(new URL(`../places/holeymoley/hole${n}.js`, import.meta.url)).catch(() => import('data:text/javascript,' + encodeURIComponent(text.replace(/^import .*$/gm, ''))));
  assert.equal(H.n, n); assert.ok(H.par >= 2 && H.lines?.length, H.name);
  const best = G.robot(H, 6, 12, seed(7)); assert.ok(best <= H.par + 2, `${H.name}: ${best} putts, par ${H.par}`);
  const r = seed(n + 40); for (let k = 0; k < 25; k++){ const b = G.newBall(H); G.putt(b, r()*6.283, .5 + r()*4.6); let i = 0; for (; i < 3000; i++){ const ev = G.roll(H, b, 1/60); assert.ok(Number.isFinite(b.x + b.y + b.h), H.name); if (ev.has('stop') || ev.has('cup')) break; } assert.ok(i < 3000, `${H.name}: the ball never stops`); assert.ok(b.x > 16 && b.x < 44.7 && b.y > 0 && b.y < 15.7, `${H.name}: ball at ${b.x}, ${b.y}`); }
  names.push(`${n}:${best}/${H.par}`); }
console.log('mini golf ok', names.join(' '));
