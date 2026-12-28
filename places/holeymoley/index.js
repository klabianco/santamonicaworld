/* Puts Holey Moley together: the shell, then every set (each in its own file, each staying inside its box in plan.js). */
import * as plan from './plan.js';
import { makeKit } from './kit.js';
export { plan };
export const SETS = ['shell', 'street', 'entry', 'patio', 'bar', 'lobby', 'hole1', 'hole2', 'hole3', 'hole4', 'hole5', 'hole6', 'hole7', 'hole8', 'hole9'];
// Loads the parts. The build itself is a generator so the game can do it a slice at a time.
// (one part that won't load is left out rather than losing the store)
export async function load(names = SETS){ const mods = await Promise.all(names.map(n => import(`./${n}.js?v=1`).then(m => [n, m]).catch(e => { console.warn('Holey Moley: no', n, e?.message); return null; }))); return new Map(mods.filter(Boolean)); }
export function* build(api, mods){ const K = makeKit({ ...api, levelY: n => n ? plan.UP : 0 }); K.plan = plan;
  for (const [n, m] of mods){ K.level(1); K.inCourse(n.startsWith('hole')); K.outdoor(n === 'patio' || n === 'street'); yield* m.build(K, plan.BOX[n]); yield; }
  yield* K.finish(); return K; }
