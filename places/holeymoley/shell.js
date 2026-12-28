/* The building itself: floors, walls, the black ceiling with its ducts, and the long skylight down the north side. The sets stand inside it. */
import { W, D, UP, CEIL, WELL, BOX } from './plan.js';
import { cutHoles } from '../../js/floors.js?v=1';
export function* build(K){ const R = (n => () => (n = (n*16807) % 2147483647)/2147483647)(1315), c = CEIL[1];
  K.level(1);
  // the big vinyl checkers, set on the diagonal: charcoal, dark green, white
  const chk = K.tex('hm-checks', 512, 512, (g, w) => { g.fillStyle = '#34383b'; g.fillRect(0, 0, w, w); const q = w/4, cols = ['#34383b', '#cfcac4', '#34383b', '#22472f', '#2a2d30', '#34383b', '#cfcac4', '#34383b', '#22472f', '#34383b', '#2a2d30', '#cfcac4', '#34383b', '#cfcac4', '#22472f', '#2a2d30']; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++){ g.fillStyle = cols[i*4 + j]; g.fillRect(i*q, j*q, q, q); } for (let k = 0; k < 2600; k++){ g.fillStyle = `rgba(${R() < .5 ? '255,255,255' : '0,0,0'},.05)`; g.fillRect(R()*w, R()*w, 2, 2); } }, true);
  const turf = K.tex('hm-turf', 256, 256, (g, w) => { g.fillStyle = '#3a6245'; g.fillRect(0, 0, w, w); for (let k = 0; k < 6000; k++){ g.fillStyle = `rgba(${40 + R()*50|0},${80 + R()*60|0},${50 + R()*40|0},.4)`; g.fillRect(R()*w, R()*w, 1.5, 1.5); } }, true);
  const floor = (rects, tex, tile, col, h = 0, turn) => { for (const [a, b, p, q] of rects){ const g = new K.THREE.PlaneGeometry(b - a, q - p, Math.max(1, Math.ceil((b - a)/.45)), Math.max(1, Math.ceil((q - p)/.45))), u = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < u.count; i++){ const X = P.getX(i) + (a + b)/2, Y = (p + q)/2 - P.getY(i); turn ? u.setXY(i, (X + Y)*.7071/tile, (X - Y)*.7071/tile) : u.setXY(i, X/tile, Y/tile); } K.geo(g, { x: (a + b)/2, y: (p + q)/2, h, rx: -Math.PI/2, tex, color: col }); } };
  floor(cutHoles([5.7, 24, 0, W], [WELL]), chk, 2.4, 0xffffff, 0, true); yield;
  floor([[24, D, 0, W]], turf, 1.2, 0xffffff); yield;
  // the outside walls, dark grey up here
  const wall = 0x6a6d76;
  K.box(5.7, D, -.12, 0, 0, c, wall, { solid: false }); K.box(5.7, D, W, W + .12, 0, c, wall, { solid: false }); K.box(D, D + .12, 0, W, 0, c, wall, { solid: false });
  for (const [a, b, p, q] of [[0, D, -.3, .06], [0, D, W - .06, W + .3], [D - .06, D + .3, 0, W]]) K.solid(a, b, p, q, 3); yield;
  // the black ceiling: deck, beams, the big round ducts, pipes and track lights
  const sky = [5.7, 27.6, .15, 3.1], blk = 0x34343e;
  for (const [a, b, p, q] of cutHoles([5.7, D, 0, W], [sky])) K.box(a, b, p, q, c, c + .1, blk, { solid: false, seg: 1.2 });
  for (let x = 7; x < D; x += 3.1) K.box(x, x + .16, 3.1, W, c - .32, c, 0x2a2a33, { solid: false, seg: 1.5 });
  for (const y of [7.6, 11.4]) K.geo(new K.THREE.CylinderGeometry(.27, .27, D - 7, 14, 24, true), { x: (D + 6)/2, y, h: c - .62, rz: Math.PI/2, color: 0x3a3a46 });
  for (const y of [5.4, 9.4, 13.2]){ K.box(6, D - .5, y, y + .05, c - .42, c - .38, 0x15151a, { solid: false, seg: 3 }); for (let x = 7; x < D - 1; x += 1.7){ K.cyl(x, y + .02, c - .66, c - .42, .06, .05, 0x101014, { n: 8 }); K.ball(x, y + .02, c - .67, .045, [0xff4fd8, 0x7a5cff, 0x46a8ff, 0xffd9a0][(x*3 | 0) % 4], { glow: true, n: 8, m: 6 }); } } yield;
  // the skylight: white grid, daylight behind it
  const day = K.tex('hm-skylight', 512, 128, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#fdfcff'); q.addColorStop(1, '#e6ddf4'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#8f8a9c'; for (let x = 0; x <= w; x += 16) g.fillRect(x, 0, 3, h); for (let y = 0; y <= h; y += 16) g.fillRect(0, y, w, 3); g.fillStyle = '#5c5868'; for (let x = 0; x <= w; x += 128) g.fillRect(x - 3, 0, 8, h); }, true);
  K.outdoor(true); { const g = new K.THREE.PlaneGeometry(sky[1] - sky[0], sky[3] - sky[2]), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i)*5); K.geo(g, { x: (sky[0] + sky[1])/2, y: (sky[2] + sky[3])/2, h: c + .5, rx: Math.PI/2, tex: day, glow: true }); } K.outdoor(false);
  for (const [a, b, p, q] of [[sky[0], sky[1], sky[2] - .1, sky[2] - .01], [sky[0], sky[1], sky[3] + .01, sky[3] + .1], [sky[1] + .01, sky[1] + .1, sky[2], sky[3]]]) K.box(a, b, p, q, c + .11, c + .55, 0xd8d4e0, { solid: false });
  for (let x = 7.5; x < 27; x += 3) K.light(x, 1.7, c - .3, 0xe8e0ff, .5, 6.2); yield;
  // columns
  for (const [x, y] of [[16.4, 5.4], [23.9, 7.6], [36.6, 8.95]]){ K.box(x - .16, x + .16, y - .16, y + .16, 0, c, 0x33343c); }
  // the glass wall onto the balcony, black steel frames; the doors stand open
  const x0 = 5.62, x1 = 5.78, steel = 0x17181b, glass = K.tex('hm-glass', 64, 64, (g, w) => { g.fillStyle = 'rgba(190,215,235,.16)'; g.fillRect(0, 0, w, w); });
  for (const [a, b] of [[0, 7.2], [9.2, W]]){ for (let y = a; y <= b + .01; y += (b - a)/Math.round((b - a)/1.05)) K.box(x0, x1, y - .035, y + .035, 0, 3.4, steel, { solid: false }); for (const h of [0, .95, 1.8, 2.6, 3.36]) K.box(x0, x1, a, b, h, h + .06, steel, { solid: false }); K.panel(5.7, (a + b)/2, 1.7, b - a, 3.4, '-x', { tex: glass, glow: true, alpha: 2 }); K.solid(x0, x1, a, b, 3); }
  K.box(x0, x1, 0, W, 3.4, c, 0x2b2c30, { solid: false }); for (const [y, s] of [[7.2, -1], [9.2, 1]]){ const m = y + s*.05; for (const xx of [4.75, 5.55]) K.box(xx, xx + .06, m - .03, m + .03, 0, 2.6, steel, { solid: false }); for (const h of [0, .95, 1.8, 2.54]) K.box(4.75, 5.61, m - .03, m + .03, h, h + .06, steel, { solid: false }); K.solid(4.75, 5.61, m - .03, m + .03, 2.6); }
  // the room light: daylight by the windows, purple dusk over the course
  K.zone(5.7, D, 0, W, 0x9a8ad8, 1.15); K.zone(5.7, 16, 0, W, 0xe4d8e0, 1.12); K.zone(0, 5.7, 0, W, 0xffffff, 1); K.zone(16, 24, 5, 15.6, 0xc4b0dc, 1.15);
  for (let x = 26; x < D - 8; x += 4) K.light(x, 7, c - .5, x % 8 < 4 ? 0x8a5cff : 0xc05cff, 1.05, 7);
  for (const y of [3, 8, 13]) K.light(6.4, y, 2.2, 0xfff0d8, .55, 6); yield; }
