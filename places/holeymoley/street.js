/* Holey Moley's street front on the 3rd Street Promenade: the tall steel-and-glass entrance with the checked golfer cut-out, the
   recessed black doors, the LOOK UP! mural banner, the ribbed siding with the HOLEY MOLEY letters, and the sidewalk out front
   (planters with cacti, pink and black leaf-cut fence panels, turf, the giant golf ball, A-frame signs, the patio and its string lights).
   Plan coordinates (see plan.js), level 0: x = 0 is the shopfront and the sidewalk is at negative x; y from the north side wall (0 to 15.6);
   h up from flat ground. Everything above h = 5.75 (the balcony) belongs to another set.
   From a description of a visit: what is there and roughly where is from that; sizes, spacing, exact colours, the mural's art and the
   A-frame wording are GUESSES. Our own drawings throughout: no photos, no copied artwork, no faces. */
export function* build(K){ const T = K.THREE, R = (n => () => (n = (n*16807) % 2147483647)/2147483647)(2026);
  K.level(0); K.zone(-9, 0, -1, 17, 0xffffff, 1); K.zone(0, 1.3, .4, 6, 0xf2ece4, .95); K.zone(0, .6, 6.1, 8.1, 0xd8d2cc, .8);
  const DOOR = K.plan ? K.plan.DOOR : 3.1, D0 = DOOR - .95, D1 = DOOR + .95, steel = 0x18191c, white = 0xf1f0ec, GLASS_TOP = 4.6, BAND = 5.75;

  // ---- pictures: one atlas (letters, fence pattern, A-frame face, golfer) and the mural; the glass is the shell's
  const AW = 1024, AH = 512, atlas = K.tex('hm-street-atlas', AW, AH, (g, w, h) => { g.clearRect(0, 0, w, h); signArt(g); fenceArt(g); boardArt(g); golferArt(g); });
  const mural = K.tex('hm-street-mural', 1024, 512, muralArt);
  const glass = K.tex('hm-glass', 64, 64, (g, w) => { g.fillStyle = 'rgba(190,215,235,.16)'; g.fillRect(0, 0, w, w); });
  const RX = { '+x': Math.PI/2, '-x': -Math.PI/2, '+y': 0, '-y': Math.PI };
  // a picture from part of the atlas, [px, py, pw, ph] in canvas pixels, its middle at x, y, h
  const pic = (x, y, h, w, ht, face, [px, py, pw, ph], o = {}) => { const g = new T.PlaneGeometry(w, ht), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (px + u.getX(i)*pw)/AW, 1 - (py + (1 - u.getY(i))*ph)/AH); return K.geo(g, { ...o, x, y, h, ry: (RX[face] ?? 0) + (o.turn || 0), tex: atlas }); };
  yield;

  // ---- the shopfront wall itself: end piers, the black base behind the mural, the white pillar
  K.box(-.12, .05, 0, .4, 0, BAND, 0x2a2b2f); K.box(-.12, .05, 15.0, 15.6, 0, BAND, 0x2a2b2f);
  K.box(-.06, .05, 8.5, 15.0, 0, GLASS_TOP, 0x111113);
  K.box(-.22, .05, 8.0, 8.5, 0, GLASS_TOP, white);

  // ---- the tall entrance, y .4 to 6: black steel grid of small panes, street door in the middle of its north half
  { const y0 = .4, y1 = 6, cols = 9, rows = 8, xf = -.07;
    for (let i = 0; i <= cols; i++){ const y = y0 + (y1 - y0)*i/cols, heavy = i === 0 || i === cols, t = heavy ? .07 : .028;
      if (y > D0 - .02 && y < D1 + .02) { K.box(xf - .02, .02, y - t, y + t, 2.55, GLASS_TOP, steel, { solid: false, seg: 3 }); continue; }
      K.box(xf - (heavy ? .03 : 0), .02, y - t, y + t, 0, GLASS_TOP, steel, { solid: false, seg: 3 }); }
    for (let j = 0; j <= rows; j++){ const h = GLASS_TOP*j/rows, t = j === 0 || j === rows ? .06 : .022;
      for (const [a, b] of [[y0, D0], [D1, y1]]) K.box(xf, .02, a, b, Math.max(0, h - t), h + t, steel, { solid: false, seg: 3 });
      if (h > 2.6) K.box(xf, .02, D0, D1, h - t, h + t, steel, { solid: false, seg: 3 }); }
    // the door frame: a heavy surround, the opening itself left clear
    K.box(xf - .04, .04, D0 - .07, D0, 0, 2.62, steel, { solid: false }); K.box(xf - .04, .04, D1, D1 + .07, 0, 2.62, steel, { solid: false }); K.box(xf - .04, .04, D0 - .07, D1 + .07, 2.5, 2.62, steel, { solid: false });
    for (const [a, b] of [[y0, D0], [D1, y1]]){ K.panel(-.03, (a + b)/2, GLASS_TOP/2, b - a, GLASS_TOP, '-x', { tex: glass, glow: true, alpha: 2 }); K.solid(-.12, .05, a, b, 3); }
    K.panel(-.03, DOOR, (2.62 + GLASS_TOP)/2, D1 - D0, GLASS_TOP - 2.62, '-x', { tex: glass, glow: true, alpha: 2 });
    K.box(-.12, .05, y1, 6.2, 0, GLASS_TOP, steel); }
  yield;

  // ---- behind the glass: the checked golfer cut-out in mid-swing, about 3 m tall, with big tropical leaves at its feet
  pic(.55, 4.55, 1.5, 2.4, 3.0, '-x', [770, 258, 252, 252], { alpha: 2 });
  K.box(.6, .66, 4.3, 4.8, 0, .12, 0x222222, { solid: false });
  K.box(.3, 1.1, 3.95, 5.85, 0, .55, white, { solid: false }); K.box(.32, 1.08, 3.97, 5.83, .5, .53, 0x3a2e26, { solid: false });
  { const leaf = new T.Shape(); leaf.moveTo(0, 0); leaf.bezierCurveTo(.32, .18, .36, .7, 0, 1.05); leaf.bezierCurveTo(-.36, .7, -.32, .18, 0, 0);
    const lg = new T.ExtrudeGeometry(leaf, { depth: .012, bevelEnabled: false, curveSegments: 6 });
    for (let i = 0; i < 9; i++){ const y = 4.1 + R()*1.65, s = .6 + R()*.45; K.geo(lg, { x: .5 + R()*.5, y, h: .52, s, rx: -.25 - R()*.5, ry: R()*6.28, rz: (y < 4.9 ? 1 : -1)*(.2 + R()*.7), order: 'YXZ', color: [0x2f7a3a, 0x3d8c43, 0x276b33][i % 3] }); }
    for (let i = 0; i < 9; i++) K.cyl(.5 + R()*.5, 4.1 + R()*1.65, .5, .9 + R()*.4, .012, .012, 0x2f6b2e, { n: 4, solid: false }); }
  yield;

  // ---- the recessed pair of black paneled glass doors, y 6.2 to 8
  { const xd = .4, a = 6.2, b = 8.0;
    K.box(-.12, xd, a, a + .06, 0, GLASS_TOP, 0x141416); K.box(-.12, xd, b - .06, b, 0, GLASS_TOP, 0x141416);
    K.box(-.12, xd + .02, a, b, 2.72, 2.8, 0x141416, { solid: false }); K.box(-.08, .02, a, b, 2.8, GLASS_TOP, steel, { solid: false });
    K.panel(-.1, (a + b)/2, 3.7, b - a - .2, 1.7, '-x', { tex: glass, glow: true, alpha: 2 });
    for (let k = 1; k < 4; k++) K.box(-.13, -.09, a + (b - a)*k/4 - .02, a + (b - a)*k/4 + .02, 2.8, GLASS_TOP, steel, { solid: false });
    for (const [c0, c1] of [[a + .06, (a + b)/2 - .01], [(a + b)/2 + .01, b - .06]]){ const m = (c0 + c1)/2, w = c1 - c0;
      K.box(xd, xd + .06, c0, c1, 0, 2.72, 0x101012, { solid: false });
      K.panel(xd - .005, m, 1.85, w - .22, 1.4, '-x', { tex: glass, glow: true, alpha: 2 });
      for (const hh of [.12, .95, 2.58]) K.box(xd - .04, xd, c0 + .05, c1 - .05, hh, hh + .1, 0x1e1f22, { solid: false });
      for (const yy of [c0 + .05, c1 - .1]) K.box(xd - .04, xd, yy, yy + .05, .12, 2.68, 0x1e1f22, { solid: false });
      K.box(xd - .09, xd - .05, (m > (a + b)/2 ? c0 + .1 : c1 - .14), (m > (a + b)/2 ? c0 + .14 : c1 - .1), .9, 1.5, 0xb8b8b8, { solid: false }); }
    K.solid(xd - .05, xd + .06, a, b, 3); K.box(-.12, xd + .06, a, b, -.02, .01, 0x2a2a2a, { solid: false }); }
  yield;

  // ---- the mural banner, y 8.5 to 15
  K.box(-.1, -.06, 8.55, 14.95, .18, 4.48, 0x060607, { solid: false });
  K.panel(-.105, 11.75, 2.33, 6.3, 4.22, '-x', { tex: mural });
  yield;

  // ---- the siding band, h 4.6 to 5.75: off-white horizontal ribs, HOLEY MOLEY letters over the entrance, GOLF CLUB under
  K.box(-.07, .05, 0, 15.6, GLASS_TOP, BAND, 0xeceae2, { solid: false, seg: 4 });
  K.box(-.12, .05, 0, 15.6, GLASS_TOP - .06, GLASS_TOP + .02, 0x1a1a1c, { solid: false, seg: 4 });
  for (let h = GLASS_TOP + .1; h < BAND - .03; h += .1) K.box(-.1, -.07, 0, 15.6, h - .018, h + .018, 0xf4f2ea, { solid: false, seg: 4 });
  pic(-.15, 3.2, 5.15, 4.3, 1.075, '-x', [0, 0, 1024, 256], { alpha: 1 });
  yield;

  // ---- sidewalk: planters with tall columnar cacti and low succulents
  const cactus = (x, y, h0, ht, r) => { K.cyl(x, y, h0, h0 + ht, r, r*.92, 0x4c7a46, { n: 8, solid: false }); K.ball(x, y, h0 + ht, r*.92, 0x4c7a46, { n: 8, m: 4 }); };
  const succulents = (x0, x1, y0, y1, h) => { const n = Math.round((x1 - x0)*(y1 - y0)*14); for (let i = 0; i < n; i++){ const x = x0 + R()*(x1 - x0), y = y0 + R()*(y1 - y0), r = .06 + R()*.07; K.geo(new T.ConeGeometry(r, r*1.1, 6), { x, y, h: h + r*.5, color: [0x8fb59a, 0x6d9b6a, 0xa7c49a, 0x7aa58e][i % 4] }); } };
  const planter = (x0, x1, y0, y1, ht, cacti) => { K.box(x0, x1, y0, y1, 0, ht, white); K.box(x0 + .05, x1 - .05, y0 + .05, y1 - .05, ht, ht + .01, 0x3b3029, { solid: false });
    for (const [u, v, t] of cacti) cactus(x0 + (x1 - x0)*u, y0 + (y1 - y0)*v, ht, t, .085 + t*.012); succulents(x0 + .08, x1 - .08, y0 + .08, y1 - .08, ht); };
  planter(-1.0, -.25, .45, 1.95, .6, [[.4, .3, 1.7], [.6, .7, 2.2], [.3, .75, 1.2]]);
  planter(-3.1, -2.35, 6.25, 7.9, .6, [[.5, .3, 1.9], [.45, .72, 1.4]]);
  planter(-.8, -.2, 9.0, 10.3, .55, [[.5, .4, 1.5]]);
  planter(-.8, -.2, 13.4, 14.7, .55, [[.5, .6, 1.8]]);
  planter(-4.35, -3.6, 14.55, 15.4, .6, [[.5, .5, 2.0]]);
  yield;

  // ---- a strip of turf, the giant dimpled golf ball on its wooden tee, the hot pink leaf-cut panels round it
  { const g = new T.PlaneGeometry(2.6, 1.7, 4, 3); K.geo(g, { x: -1.5, y: 5.15, h: .015, rx: -Math.PI/2, color: 0x3f8a3c }); }
  { const r = .55, b = new T.IcosahedronGeometry(r, 14), P = b.attributes.position, col = [], V = new T.Vector3(), C = [];
    for (let i = 0; i < 160; i++){ const t = Math.acos(1 - 2*(i + .5)/160), p = Math.PI*(1 + Math.sqrt(5))*i; C.push(new T.Vector3(Math.sin(t)*Math.cos(p), Math.cos(t), Math.sin(t)*Math.sin(p))); }
    for (let i = 0; i < P.count; i++){ V.fromBufferAttribute(P, i).normalize(); let m = 0; for (const c of C) m = Math.max(m, V.dot(c)); const k = m > .996 ? .78 : m > .99 ? .88 : m > .984 ? .95 : 1; col.push(k, k, k); }
    b.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    K.cyl(-1.5, 5.15, 0, .5, .05, .07, 0xc6955a, { n: 10, solid: false }); K.cyl(-1.5, 5.15, .5, .58, .07, .2, 0xc6955a, { n: 12, solid: false });
    K.geo(b, { x: -1.5, y: 5.15, h: .58 + r - .04, color: 0xf6f6f3 }); K.solid(-2.0, -1.0, 4.65, 5.65, 1.6); }
  const fence = (x0, y0, x1, y1, color, ht = 1.0) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L/2)), ang = Math.atan2(x1 - x0, y1 - y0) - Math.PI/2;
    for (let i = 0; i < n; i++){ const u = (i + .5)/n, x = x0 + (x1 - x0)*u, y = y0 + (y1 - y0)*u; pic(x, y, .08 + ht/2, L/n - .08, ht, '+y', [2, 258, 508, 252], { alpha: 2, color, turn: ang }); }
    for (let i = 0; i <= n; i++){ const u = i/n, x = x0 + (x1 - x0)*u, y = y0 + (y1 - y0)*u; K.box(x - .04, x + .04, y - .04, y + .04, 0, ht + .12, color === 0xff3d9a ? 0xd8327f : 0x111111, { solid: false }); }
    const m = Math.ceil(L/.3); for (let i = 0; i <= m; i++){ const u = i/m, x = x0 + (x1 - x0)*u, y = y0 + (y1 - y0)*u; K.solid(x - .05, x + .05, y - .05, y + .05, ht); } };
  fence(-2.95, 4.3, -2.95, 6.1, 0xff3d9a); fence(-2.95, 4.3, -2.2, 4.3, 0xff3d9a);
  yield;

  // ---- the patio farther south: black leaf-cut panels, closed tan umbrellas, string lights on black poles
  fence(-4.45, 8.65, -4.45, 15.45, 0x151515); fence(-4.45, 8.65, -1.7, 8.65, 0x151515);
  for (const y of [10.7, 13.3]){ K.box(-2.85, -2.35, y - .25, y + .25, 0, .08, 0x1b1b1b, { solid: false }); K.cyl(-2.6, y, 0, 2.7, .025, .025, 0x8a7a63, { n: 6 });
    K.geo(new T.LatheGeometry([[.03, 0], [.07, .06], [.12, .35], [.13, .7], [.1, .95], [.045, 1.08], [.02, 1.12]].map(([a, b]) => new T.Vector2(a, b)), 10), { x: -2.6, y, h: 1.5, color: 0xc9b28c });
    K.ball(-2.6, y, 2.72, .035, 0x6f6150, { n: 6, m: 4 }); }
  const poles = [[-4.45, 8.65], [-4.45, 12.05], [-4.45, 15.45]], top = 3.3;
  for (const [x, y] of poles){ K.cyl(x, y, 0, top + .1, .045, .04, 0x111111, { n: 8 }); K.box(x - .18, x + .18, y - .18, y + .18, 0, .06, 0x111111, { solid: false }); }
  const wall = (y) => [-.12, y, GLASS_TOP - .25];
  const strand = (a, b) => { const pts = [], n = 10; for (let i = 0; i <= n; i++){ const u = i/n; pts.push([a[0] + (b[0] - a[0])*u, a[1] + (b[1] - a[1])*u, a[2] + (b[2] - a[2])*u - Math.sin(u*Math.PI)*.35]); }
    K.tube(pts, .006, 0x1a1a1a, { n: 3, seg: 20 }); const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(2, Math.round(L/.55));
    for (let i = 1; i < k; i++){ const u = i/k, p = [a[0] + (b[0] - a[0])*u, a[1] + (b[1] - a[1])*u, a[2] + (b[2] - a[2])*u - Math.sin(u*Math.PI)*.35]; K.ball(p[0], p[1], p[2] - .05, .03, 0xfff1c4, { glow: true, n: 6, m: 4 }); } };
  const P = poles.map(([x, y]) => [x, y, top]);
  strand(P[0], wall(10.35)); strand(wall(10.35), P[1]); strand(P[1], wall(13.75)); strand(wall(13.75), P[2]); strand(P[0], wall(7.3)); strand(P[0], P[1]); strand(P[1], P[2]);
  yield;

  // ---- two black A-frame signs, off to the sides of the path to the door
  const aframe = (x, y, turn) => { for (const s of [-1, 1]){ const dx = Math.cos(turn)*s*.17, dy = -Math.sin(turn)*s*.17, ry = turn + s*Math.PI/2;
      K.geo(new T.BoxGeometry(.62, .92, .025), { x: x + dx, y: y + dy, h: .46, ry, rx: -.18, order: 'YXZ', color: 0x141414 });
      pic(x + dx*1.1, y + dy*1.1, .47, .52, .72, '+y', [514, 258, 252, 252], { turn: ry, rx: -.18, order: 'YXZ' }); }
    K.solid(x - .32, x + .32, y - .32, y + .32, .95); };
  aframe(-3.3, 1.3, 0); aframe(-3.5, 5.0, 0);
  yield;

  // ---- the art, all drawn here (atlas: letters at the top; below them, fence pattern, A-frame face, golfer cut-out)
  function signArt(g){ const word = 'HOLEY MOLEY', cols = ['#e63b2e', '#f7c51e', '#2f6fd6', '#2e9e4f', '#f28a1d', null, '#2f6fd6', '#e63b2e', '#2e9e4f', '#f28a1d', '#f7c51e'];
    g.save(); g.font = '900 150px "Arial Black", Nunito, Arial, sans-serif'; g.textBaseline = 'alphabetic'; const ws = [...word].map(c => g.measureText(c).width), tw = ws.reduce((a, b) => a + b, 0) + 10*(word.length - 1);
    const s = Math.min(1, 980/tw); let x = (1024 - tw*s)/2; g.translate(0, 0); g.lineJoin = 'round';
    [...word].forEach((c, i) => { const w = ws[i]*s; if (c !== ' '){ g.save(); g.translate(x + w/2, 160 + (i % 2 ? -5 : 4)); g.rotate((i % 3 - 1)*.05); g.scale(s, 1);
        g.lineWidth = 16; g.strokeStyle = '#1b1b1d'; g.strokeText(c, -ws[i]/2, 0); g.fillStyle = cols[i]; g.fillText(c, -ws[i]/2, 0); g.restore(); } x += w + 10*s; });
    g.font = '800 46px "Arial Black", Nunito, Arial, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#141414'; g.fillText('G O L F   C L U B', 512, 234); g.restore(); }
  function fenceArt(g){ const X = 0, Y = 256, w = 512, h = 256; g.save(); g.beginPath(); g.rect(X, Y, w, h); g.clip(); g.fillStyle = '#ffffff'; g.fillRect(X, Y, w, h);
    g.globalCompositeOperation = 'destination-out'; const leaf = (cx, cy, L, a) => { g.save(); g.translate(cx, cy); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L*.32, -L*.2, L*.75, -L*.18, L, 0); g.bezierCurveTo(L*.75, L*.18, L*.32, L*.2, 0, 0); g.fill(); g.restore(); };
    for (let i = 0; i < 7; i++){ const cx = X + 40 + i*72, base = Y + h - 18; for (let k = 0; k < 5; k++){ const cy = base - 20 - k*40 - (i % 2)*18, a = -Math.PI/2 + (k % 2 ? .75 : -.75); leaf(cx, cy, 38 - k*2, a); } g.fillRect(cx - 2, Y + 30, 4, h - 48); }
    g.globalCompositeOperation = 'source-over'; g.restore(); g.save(); g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.strokeRect(X + 6, Y + 6, w - 12, h - 12); g.restore(); }
  function boardArt(g){ const X = 512, Y = 256, w = 256, h = 256; g.save(); g.fillStyle = '#17181a'; g.fillRect(X, Y, w, h); g.strokeStyle = '#d9d4c8'; g.lineWidth = 3; g.strokeRect(X + 10, Y + 10, w - 20, h - 20);
    g.textAlign = 'center'; g.fillStyle = '#f3efe4'; g.font = '900 30px "Arial Black", Nunito, Arial'; g.fillText('HOLEY MOLEY', X + w/2, Y + 52); g.font = '700 18px Nunito, Arial'; g.fillText('GOLF CLUB', X + w/2, Y + 78);
    g.fillStyle = '#ff3d9a'; g.fillRect(X + 26, Y + 96, w - 52, 38); g.fillStyle = '#17181a'; g.font = '900 24px "Arial Black", Nunito, Arial'; g.fillText('27 HOLES', X + w/2, Y + 124);
    g.fillStyle = '#f3efe4'; g.font = '700 20px Nunito, Arial'; g.fillText('MINI GOLF • BAR', X + w/2, Y + 170); g.font = '900 34px "Arial Black", Nunito, Arial'; g.fillText('↑', X + w/2, Y + 214); g.font = '700 16px Nunito, Arial'; g.fillText('UPSTAIRS', X + w/2, Y + 236); g.restore(); }
  function golferArt(g){ const X = 768, Y = 256, S = 256, sx = S/2.4*1.5, sy = S/3*1.5, P = (x, y) => [x*sx + 14, S - 8 - y*sy];
    // a 1.85 m figure in mid follow-through, drawn in meters (x right, y up) and scaled 1.5 times, to a cut-out about 2.9 m tall: a black outline, checks inside
    const figure = (q, e) => { const line = (pts, w) => { q.beginPath(); pts.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](...P(x, y))); q.lineWidth = w*sx + e; q.stroke(); };
      q.lineCap = q.lineJoin = 'round';
      line([[.38, .04], [.5, .5], [.66, .95]], .17); line([[1.18, .1], [1.0, .48], [.8, .95]], .17);                 // lead leg straight, trail leg bent, heel up
      line([[.73, .93], [.7, 1.47]], .36);                                                                           // body, turned to the target
      line([[.62, 1.44], [.48, 1.62], [.42, 1.78]], .11); line([[.8, 1.44], [.62, 1.66], [.44, 1.8]], .11);          // both arms up past the head
      q.beginPath(); q.arc(...P(.74, 1.68), .118*sx + e/2, 0, 7); q.fill(); line([[.66, 1.78], [.86, 1.77]], .06);  // head and cap brim
      line([[.3, .02], [.48, .05]], .08); line([[1.1, .06], [1.24, .14]], .08); };                                 // shoes
    const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = a.height = b.width = b.height = S;
    const qa = a.getContext('2d'), qb = b.getContext('2d'); qa.fillStyle = qa.strokeStyle = '#111'; figure(qa, 7);
    qa.lineCap = 'round'; qa.lineWidth = 4; qa.beginPath(); qa.moveTo(...P(.43, 1.79)); qa.lineTo(...P(1.36, 1.28)); qa.stroke();
    qb.fillStyle = qb.strokeStyle = '#fff'; figure(qb, 0); qb.globalCompositeOperation = 'source-atop'; const cell = 12;
    for (let i = 0; i < S/cell; i++) for (let j = 0; j < S/cell; j++){ qb.fillStyle = (i + j) % 2 ? '#141414' : '#f4f4f4'; qb.fillRect(i*cell, j*cell, cell, cell); }
    qa.drawImage(b, 0, 0); g.drawImage(a, X, Y); }
  function muralArt(g, W, H){ g.save(); g.scale(1, H/661); const w = 1024, h = 661; g.fillStyle = '#0b0b0d'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++){ g.fillStyle = ['#ff3d9a', '#f7c51e', '#35c7c0', '#ffffff'][i % 4]; g.globalAlpha = .55; g.beginPath(); g.arc(R()*w, R()*h, 1.5 + R()*2.5, 0, 7); g.fill(); } g.globalAlpha = 1;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 170px "Arial Black", Nunito, Arial, sans-serif'; g.font = '900 150px "Arial Black", Nunito, Arial, sans-serif'; g.fillStyle = '#ff3d9a'; g.fillText('LOOK UP!', 602, 136); g.fillStyle = '#ffffff'; g.fillText('LOOK UP!', 594, 128);
    // a white cartoon glove pointing up, at the left
    g.save(); g.translate(112, 214); g.scale(.85, .85); g.fillStyle = '#ffffff'; g.strokeStyle = '#0b0b0d'; g.lineWidth = 6; const rr = (x, y, ww, hh, r) => { g.beginPath(); g.roundRect(x, y, ww, hh, r); g.fill(); g.stroke(); };
    rr(-58, -40, 116, 110, 34); rr(-22, -190, 44, 170, 22); rr(22, -52, 34, 58, 16); rr(-56, -52, 34, 58, 16); rr(-84, -10, 40, 70, 18); rr(-46, 62, 92, 34, 10); g.restore();
    // the hot pink strip
    g.fillStyle = '#ff2e8a'; g.fillRect(0, 262, w, 92); g.fillStyle = '#0b0b0d'; g.font = '900 70px "Arial Black", Nunito, Arial, sans-serif'; g.fillText('27 HOLES OF FUN', 512, 310);
    // a burger
    g.save(); g.translate(230, 500); g.fillStyle = '#e8a33c'; g.beginPath(); g.ellipse(0, -38, 92, 56, 0, Math.PI, 0); g.fill(); g.fillStyle = '#fff3c8'; for (let i = 0; i < 9; i++){ g.beginPath(); g.ellipse(-60 + i*15, -64 + (i % 2)*12, 4, 2.5, .3, 0, 7); g.fill(); }
    g.fillStyle = '#4fb34a'; g.fillRect(-98, -38, 196, 14); g.fillStyle = '#e8442e'; g.fillRect(-90, -24, 180, 12); g.fillStyle = '#f7c51e'; g.beginPath(); g.moveTo(-96, -12); g.lineTo(96, -12); g.lineTo(70, 6); g.lineTo(-70, 6); g.fill();
    g.fillStyle = '#6b3a1f'; g.fillRect(-94, -10, 188, 30); g.fillStyle = '#e8a33c'; g.beginPath(); g.roundRect(-92, 20, 184, 34, 16); g.fill(); g.restore();
    // two cocktails
    for (const [x, c] of [[800, '#35c7c0'], [905, '#ff8a2e']]){ g.save(); g.translate(x, 470); g.fillStyle = c; g.beginPath(); g.moveTo(-55, -70); g.lineTo(55, -70); g.lineTo(0, -5); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.moveTo(-60, -76); g.lineTo(60, -76); g.lineTo(0, -2); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(0, -2); g.lineTo(0, 90); g.moveTo(-40, 92); g.lineTo(40, 92); g.stroke(); g.fillStyle = '#e8442e'; g.beginPath(); g.arc(30, -82, 12, 0, 7); g.fill(); g.strokeStyle = '#f7c51e'; g.lineWidth = 5; g.beginPath(); g.moveTo(-10, -60); g.lineTo(-38, -128); g.stroke(); g.restore(); }
    // two players putting, as flat shapes with plain round heads (no faces)
    const player = (x, y, col, flip) => { g.save(); g.translate(x, y); g.scale(flip, 1); g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = 26;
      g.beginPath(); g.moveTo(-18, 120); g.lineTo(-6, 40); g.lineTo(14, 120); g.stroke(); g.lineWidth = 40; g.beginPath(); g.moveTo(-6, 40); g.lineTo(6, -40); g.stroke(); g.lineWidth = 16; g.beginPath(); g.moveTo(6, -30); g.lineTo(36, 30); g.stroke();
      g.beginPath(); g.arc(10, -78, 26, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.moveTo(36, 30); g.lineTo(46, 126); g.lineTo(66, 126); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(98, 124, 8, 0, 7); g.fill(); g.restore(); };
    player(440, 492, '#f7c51e', 1); player(640, 492, '#35c7c0', -1);
    g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.beginPath(); g.moveTo(540, 618); g.lineTo(540, 520); g.stroke(); g.fillStyle = '#ff2e8a'; g.beginPath(); g.moveTo(540, 520); g.lineTo(582, 534); g.lineTo(540, 548); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.ellipse(540, 620, 16, 5, 0, 0, 7); g.fill();
    g.restore(); }
}
