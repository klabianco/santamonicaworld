/* One racket game for every sport: how the ball flies, spins and bounces, the rules, the score, one-button swings, and a computer player. Plain maths, no scene.
   Court: origin on the ground at the middle of the net. u runs along the court, v across it, h up. Side 0 plays at u < 0 and side 1 at u > 0;
   a player's own right is +v for side 0 and -v for side 1. Meters, seconds.
   The whole match M is plain JSON. It moves in fixed 1/360 s steps, so two computers given the same shot see exactly the same flight.
     M.score = { pts: [a, b], games: [a, b] }    M.level 0..3 (how forgiving, and how good the computer player is)
     players[k] = { u, v, run (0..1), dir (angle of the run, atan2(dv, du)), swT (when the swing began: the racket meets the ball .16 s later, .22 on a serve), swK (its kind), ready }
     M.last = { by, kind, q, late }              the last hit; late < 0: pressed early, > 0: pressed late (seconds)
   step() returns everything that happened since the last step(), including hits made by swing() and news from applyShot() and applyPoint().
   (Not modelled: pickleball's no-volley zone and two-bounce rule. Kids just play.) */
export const H = 1/360, CONTACT = .16, SERVE_CONTACT = .22;
export const SPORTS = {
  tennis: { len: 23.77, wid: 8.23, dbl: 10.97, svc: 6.40, netMid: .914, netPost: 1.07, post: 6.4, back: 6.4, side: 3.66, r: .0335,   // (6.4 m behind the baseline and 3.66 m beside the court: the usual space around one)
    g: 9.81, drag: .018, lift: .008, up: .74, along: .72, run: 5.4, reach: 1.35, maxH: 2.75, stand: .5, comfy: 1, off: .75,
    v: [13.2, 21.5], volley: [13, 20], smash: [19, 30], serve: [14.5, 27], cpuV: [12.8, 16, 19.5, 22.5], cpuServe: [12.5, 16.5, 21, 26], minT: .5,
    toss: 5.8, hand: 1.1, margin: [1.35, .5], clear: [.75, .3], lobT: 2.15, dropU: 2.7, first: 4, win: 2, games: 3 },
  pickle: { len: 13.41, wid: 6.10, dbl: 6.10, svc: 2.13, netMid: .86, netPost: .91, post: 3.35, back: 2, side: 1.2, r: .037,          // (Guess: 2 m behind and 1.2 m beside; pass opts.back and opts.side)
    g: 9.81, drag: .045, lift: .004, up: .66, along: .76, run: 3.8, reach: 1.3, maxH: 2.4, stand: .35, comfy: .8, off: .65,
    v: [7.6, 11.5], volley: [7.5, 11], smash: [10, 15], serve: [7.4, 10], cpuV: [7.3, 9.1, 11.2, 12.8], cpuServe: [7, 7.8, 8.6, 9.4], minT: .45,
    toss: 0, hand: .8, margin: [.95, .4], clear: [.45, .22], lobT: 1.7, dropU: 1.6, first: 5, win: 1, games: 1 } };
// How forgiving each level is to the person playing
const EASE = [
  { early: .5, best: .06, fade: .34, drift: 1, reach: .4, back: .75, wild: 0, home: .6 },
  { early: .42, best: .05, fade: .29, drift: .75, reach: .25, back: .58, wild: .9, home: .45 },
  { early: .36, best: .04, fade: .25, drift: .5, reach: .08, back: .25, wild: 1.3, home: .3 },
  { early: .32, best: .033, fade: .21, drift: .3, reach: 0, back: .12, wild: 1.5, home: .2 }];
// How good the computer player is. miss: always there; fast: added for a perfectly timed shot; far: added for a long run; tired: added per shot in the rally
const CPU = [
  { run: .64, react: .3, q: .3, miss: .045, fast: .13, far: .12, tired: .008, fault: .06, wide: .35, away: .1, trick: 0 },
  { run: .84, react: .2, q: .5, miss: .03, fast: .08, far: .1, tired: .005, fault: .12, wide: .65, away: .5, trick: .05 },
  { run: 1.03, react: .13, q: .72, miss: .018, fast: .055, far: .06, tired: .004, fault: .15, wide: .82, away: .7, trick: .08 },
  { run: 1.1, react: .08, q: .88, miss: .015, fast: .045, far: .04, tired: .003, fault: .18, wide: .95, away: .85, trick: .1 }];
const LEAD = .12;   // press this long before the ball arrives and it's perfect (a swing takes that long)
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, k) => a + (b - a)*k, r2 = x => Math.round(x*100)/100 + 0, num = Number.isFinite;
const face = who => who ? -1 : 1, copy = s => ({ pts: s.pts.slice(), games: s.games.slice() });
const isCpu = (M, k) => M.cpu === k || M.auto[k];   // (auto: somebody called cpuStep() for this side)
const rnd = M => { let a = M.rs = (M.rs + 0x6D2B79F5) | 0; a = Math.imul(a ^ a >>> 15, 1 | a); a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a; return ((a ^ a >>> 14) >>> 0)/4294967296; };
const bell = M => (rnd(M) + rnd(M) + rnd(M) - 1.5)*1.15;   // (about -1.7..1.7, mostly near 0)
const courts = {};
export function courtOf(M){ if (M === lastM && lastC) return lastC; const C = findCourt(M); lastM = M; return lastC = C; }
let lastM = null, lastC = null;
function findCourt(M){ const id = `${M.sport}|${M.scale}|${M.back}|${M.side}`; let C = courts[id]; if (C) return C; const S = SPORTS[M.sport], k = M.scale;
  C = { ...S, L: S.len*k/2, W: S.wid*k/2, svc: S.svc*k, post: S.post*k, back: M.back ?? S.back*k, side: M.side ?? S.side*k, dropU: S.dropU*k, margin: S.margin.map(m => m*k) }; return courts[id] = C; }
export const netAt = (C, v) => lerp(C.netMid, C.netPost, Math.min(1, Math.abs(v)/C.post));

export function newMatch(sport, opts = {}){
  const S = SPORTS[sport], server = opts.server ? 1 : 0, P = () => ({ u: 0, v: 0, run: 0, dir: 0, swT: -9, swK: '', ready: false });
  const M = { sport, scale: opts.scale || 1, back: opts.back ?? null, side: opts.side ?? null, level: clamp(Math.round(opts.level || 0), 0, 3), games: opts.games || S.games, cpu: opts.cpu ?? null, remote: opts.remote ?? null,
    rs: (opts.seed ?? 1) | 0, n: 0, acc: 0, t: 0, phase: 'serve', phT: 0, wait: 0, first: server, server, fault: 0, players: [P(), P()], ball: null, score: { pts: [0, 0], games: [0, 0] },
    rally: 0, seq: 0, pt: null, shot: null, last: null, plan: null, hitT: 0, press: [null, null], zone: [null, null], lock: [0, 0], mv: [[0, 0], [0, 0]], cpuPlan: [null, null], auto: [false, false], ev: [] };
  for (const k of [0, 1]){ [M.players[k].u, M.players[k].v] = spot(M, k); M.players[k].dir = k ? Math.PI : 0; }
  return M; }
// Which half you serve from (+1: the +v half). Your own right first, then left, and so on
const serveSide = M => face(M.server)*((M.score.pts[0] + M.score.pts[1]) % 2 ? -1 : 1);
function spot(M, k){ const C = courtOf(M), s = serveSide(M); return k === M.server ? [-face(k)*(C.L + .15), s*Math.min(1, C.W*.3)] : [-face(k)*(C.L + C.stand + .3), -s*C.W*.5]; }

// ---- the ball ----
function fly(C, b, dt){ const f2 = b.vu*b.vu + b.vv*b.vv, sp = Math.sqrt(f2 + b.vh*b.vh), k = C.drag*sp, m = b.spin*C.lift*sp, fl = Math.sqrt(f2) || 1e-9;   // (topspin pulls it down, backspin floats it)
  const au = -k*b.vu + m*b.vh*b.vu/fl, av = -k*b.vv + m*b.vh*b.vv/fl, ah = -C.g - k*b.vh - m*fl;
  b.u += (b.vu + au*dt/2)*dt; b.v += (b.vv + av*dt/2)*dt; b.h += (b.vh + ah*dt/2)*dt; b.vu += au*dt; b.vv += av*dt; b.vh += ah*dt; }
function land(C, b){ if (b.h > C.r || b.vh >= 0) return false; b.h = C.r; const k = clamp(C.along + b.spin*.14, .4, .92); b.vu *= k; b.vv *= k; b.vh = b.vh > -.35 ? 0 : -b.vh*C.up*(1 + b.spin*.1); b.spin *= .5; return true; }
// Tennis serves land short of the service line; pickleball serves go past the kitchen. Both go corner to corner (b.serve: which half it was hit from)
const goodLanding = (M, C, b) => { const u = Math.abs(b.u); if ((b.by ? b.u > 0 : b.u < 0) || u > C.L + C.r || Math.abs(b.v) > C.W + C.r) return false;
  return !b.serve || b.v*b.serve <= C.r && (M.sport === 'pickle' ? u >= C.svc - C.r : u <= C.svc + C.r); };
const mine = M => M.remote == null || M.ball.by === M.remote;   // against a friend, the side the ball is going to decides

function ballStep(M){ const C = courtOf(M), b = M.ball, live = M.phase === 'rally', u0 = b.u, v0 = b.v, h0 = b.h; fly(C, b, H);
  if (u0*b.u <= 0 && u0 !== b.u && Math.abs(b.v) < C.post){ const k = u0/(u0 - b.u), v = lerp(v0, b.v, k), h = lerp(h0, b.h, k), top = netAt(C, v) + C.r;
    if (h < top){ M.ev.push({ k: 'net', at: [0, r2(v), r2(h)] });
      if (h > top - .045){ b.vu *= .55; b.vv *= .6; b.vh = Math.max(1.1, Math.abs(b.vh)*.3); b.h = Math.max(b.h, top); b.spin = 0; b.cord = 1; }   // it clips the tape and trickles over
      else { b.u = Math.sign(u0)*(C.r + .01); b.vu *= -.12; b.vv *= .25; b.vh *= .2; b.spin = 0; b.netted = 1; }
      M.plan = null; } }
  const far = C.L + C.back, wide = C.W + C.side + (M.sport === 'tennis' ? 2 : 0); let wall = false;
  if (Math.abs(b.u) > far){ b.u = Math.sign(b.u)*far; b.vu *= -.25; b.vv *= .5; wall = true; } if (Math.abs(b.v) > wide){ b.v = Math.sign(b.v)*wide; b.vv *= -.25; b.vu *= .5; wall = true; }
  const down = land(C, b);
  if (down){ b.bounces++; const good = b.bounces === 1 ? goodLanding(M, C, b) : null; if (b.bounces < 6) M.ev.push({ k: 'bounce', at: [r2(b.u), r2(b.v), 0], in: good ?? true, n: b.bounces }); M.plan = null;
    if (!live) return;
    if (b.bounces === 1){ if (good && b.serve && b.cord) return again(M, 'let'); if (!good) return missed(M, C, b); }
    else if (b.bounces === 2 && mine(M)) return point(M, b.by, twice(M, b)); }
  if (live && wall){ if (!b.bounces) missed(M, C, b); else if (mine(M)) point(M, b.by, twice(M, b)); } }
function again(M, k){ M.ev.push(k === 'let' ? { k: 'let' } : { k: 'fault', n: M.fault }); M.phase = 'point'; M.phT = M.t; M.wait = 1.1; }   // (a let or a first fault: a breath, then serve again)
function missed(M, C, b){ const by = b.by, net = b.netted;
  if (b.serve){ if (!M.fault){ M.fault = 1; return again(M, 'fault'); } if (!mine(M)) return; M.fault = 2; M.ev.push({ k: 'fault', n: 2 }); return point(M, 1 - by, two(by, 'Two missed serves. Toss, then tap when the ball is at the top!', 'They missed both serves!')); }
  if (!mine(M)) return;
  const long = Math.abs(b.u) > C.L; point(M, 1 - by, net ? two(by, 'Into the net!', 'They hit the net!') : long ? two(by, 'Just too long!', 'Their shot went long!') : two(by, 'Just too wide!', 'Their shot went wide!')); }
const two = (who, a, b) => who ? [b, a] : [a, b];
const twice = (M, b) => b.serve ? two(b.by, 'Ace! They never touched it!', 'What a serve! Get ready for the next one') : two(b.by, 'Great shot! They couldn\'t reach it!', 'It bounced twice. Tap when the ball gets to you!');

// ---- the score ----
function point(M, to, why){ if (M.phase !== 'rally') return; award(M.score, to, M); settle(M, to, why); M.pt = { seq: M.seq, to, score: copy(M.score) }; }
function award(s, to, M){ const S = SPORTS[M.sport], p = s.pts; p[to]++; if (p[to] >= S.first && p[to] - p[1 - to] >= S.win){ s.games[to]++; if (M.sport === 'tennis' || s.games[to] < M.games) s.pts = [0, 0]; } }
function settle(M, to, why, before = M.games0 || [0, 0]){ const g = M.score.games; M.ev.push({ k: 'point', to, why }); if (g[0] + g[1] > before[0] + before[1]) M.ev.push({ k: 'game', to }); M.games0 = g.slice();
  M.fault = 0; M.press = [null, null]; M.plan = null; M.phase = 'point'; M.phT = M.t; M.wait = 2.1; nextServer(M, to);
  if (g[0] >= M.games || g[1] >= M.games){ M.phase = 'over'; M.ev.push({ k: 'over', to: g[0] > g[1] ? 0 : 1 }); } }
function nextServer(M, to){ const g = M.score.games; M.server = M.sport === 'tennis' ? (M.first + g[0] + g[1]) % 2 : to; }   // (tennis: a new server each game. Pickleball: whoever won the rally)
export function scoreText(M, who){ const a = M.score.pts[who], b = M.score.pts[1 - who], g = M.score.games, serving = M.server === who, N = [0, 15, 30, 40];
  if (M.sport === 'pickle') return { points: `${a} - ${b}`, games: M.games > 1 ? `${g[who]} - ${g[1 - who]}` : '', serving };
  return { points: a >= 3 && b >= 3 ? a === b ? 'Deuce' : a > b ? 'Advantage you' : 'Advantage them' : `${N[Math.min(3, a)]} - ${N[Math.min(3, b)]}`, games: `${g[who]} - ${g[1 - who]}`, serving }; }

// ---- where the ball is going, and where to stand for it ----
function makePlan(M){ const C = courtOf(M), b = { ...M.ball }, who = 1 - b.by, f = face(who), p = M.players[who], human = !isCpu(M, who), old = M.plan, dt = 1/120;
  const R = { seq: M.seq, land: null, meet: null }, speed = C.run*(human ? .9 : CPU[M.level].run), atNet = -p.u*f < C.L*.55; let best = 1e9, t = 0;
  for (let i = 0; i < 540; i++){ const u0 = b.u; fly(C, b, dt); t += dt;
    if (u0*b.u <= 0 && Math.abs(b.v) < C.post && b.h < netAt(C, b.v) + C.r) break;
    if (land(C, b)){ b.bounces++; if (!R.land) R.land = [b.u, b.v, M.t + t]; if (b.bounces > 1) break; }
    if (Math.abs(b.u) > C.L + C.back) break;
    if (b.u*f > -.25 || b.h < .3 || b.h > C.maxH - .15 || (!b.bounces && (b.serve || !atNet))) continue;
    const su = b.u - f*.35, fore = { v: b.v - f*C.off, k: 1 }, back = { v: b.v + f*C.off*.9, k: -1 };
    for (const w of [fore, back]){ const far = Math.hypot(su - p.u, w.v - p.v), late = Math.max(0, far/speed - t), c = Math.min(b.bounces ? 9 : .7, Math.abs(b.h - C.comfy)*1.1) + late*7 + far*.22 + (w.k < 0 ? .1 : 0) - (old?.hand === w.k ? .15 : 0) + (b.bounces ? 0 : -.6);
      if (c < best){ best = c; R.meet = [clamp(su, -C.L - C.back + .3, C.L + C.back - .3), w.v, b.h, M.t + t]; R.hand = w.k; R.ball = [b.u, b.v]; } } }
  return M.plan = R; }
const planOf = M => !M.ball || M.phase !== 'rally' ? null : M.plan?.seq === M.seq ? M.plan : makePlan(M);
// land: [u, v, seconds from now] of the next bounce. meet: [u, v, height of the ball there, seconds from now] where whoever it's going to should stand
export function predict(M){ const P = planOf(M); if (!P) return { land: null, meet: null }; const { land: l, meet: m } = P, left = t => Math.max(0, t - M.t); return { land: l && l[2] >= M.t ? [l[0], l[1], left(l[2])] : null, meet: m && [m[0], m[1], m[2], left(m[3])] }; }

// ---- hitting ----
// Find the hit that lands at (tu, tv) after about T seconds and clears the net; takes longer (a higher arc) if it has to
function aimAt(C, b, tu, tv, T, clear){ const q = {}; let vu = (tu - b.u)/T, vv = (tv - b.v)/T, vh = C.g*T/2 - b.h/T, over = 9;
  for (let go = 0; go < 30; go++){
    for (let k = 0; k < 5; k++){ Object.assign(q, b, { vu, vv, vh }); const n = Math.ceil(T*120), dt = T/n; over = 9; for (let i = 0; i < n; i++){ const u0 = q.u; fly(C, q, dt); if (u0*q.u <= 0 && u0 !== q.u) over = q.h - netAt(C, q.v); }
      const eu = tu - q.u, ev = tv - q.v, eh = C.r - q.h; vu += eu/T; vv += ev/T; vh += eh/T; if (Math.abs(eu) + Math.abs(ev) + Math.abs(eh) < .01) break; }
    if (over >= clear || T > 2.6) break; T *= 1.05; }
  b.vu = vu; b.vv = vv; b.vh = vh; return over; }
function strike(M, who, { q, aim = [0, 0], late = 0, err = '', cpu = false }){
  const C = courtOf(M), p = M.players[who], o = M.players[1 - who], f = face(who), b = M.ball, serve = M.phase === 'toss' || M.phase === 'serve', L = M.level, A = CPU[L], D = EASE[L];
  const fwd = aim[0]*f, side = aim[1], right = (b.v - p.v)*f, inside = -p.u*f < C.L*.62; let kind = serve ? 'serve' : b.h > 1.85 ? 'smash' : !b.bounces ? 'volley' : right >= 0 ? 'forehand' : 'backhand';
  if (!serve && Math.abs(fwd) > .55 && Math.abs(fwd) > Math.abs(side)*.8){ if (fwd < 0) kind = 'lob'; else if (!inside && kind !== 'smash') kind = 'drop'; }   // (up at the net, holding forward just means "hit it")
  const nb = { u: r2(b.u), v: r2(b.v), h: r2(Math.max(b.h, .12)), vu: 0, vv: 0, vh: 0, spin: 0, by: who, bounces: 0, serve: 0, cord: 0, netted: 0 };
  const m = lerp(C.margin[0], C.margin[1], q), W = C.W - m; let tu, tv, v, T, clear = lerp(C.clear[0], C.clear[1], q);
  if (serve){ const s = nb.serve = serveSide(M), lat = Math.abs(side) > .25 ? clamp(-side*s, -1, 1) : (rnd(M)*2 - 1)*(cpu ? A.wide : .5), pk = M.sport === 'pickle';
    tv = -s*clamp(C.W*(.5 + lat*.42), Math.min(m*.6, C.W*.3), C.W - m*.6); tu = pk ? lerp(C.svc + .7, C.L - .5, .35 + .5*q) : C.svc - lerp(1.5, .55, q); v = cpu ? C.cpuServe[L]*lerp(.88, 1.06, q) : lerp(C.serve[0], C.serve[1], q*q); if (M.fault) v *= .86; nb.spin = pk ? .1 : .25; clear = pk ? .3 : .16; }
  else { const deep = .66 + .16*q, idle = o.v > 0 ? -1 : 1;
    tu = C.L*(deep + (rnd(M) - .5)*.1); tv = Math.abs(side) > .25 ? clamp(side*1.15, -1, 1)*W : cpu ? 0 : idle*W*(.25 + .3*q)*(.6 + rnd(M)*.5);
    const V = kind === 'smash' ? C.smash : kind === 'volley' ? C.volley : C.v; v = cpu ? C.cpuV[L]*lerp(.92, 1.08, q)*(kind === 'smash' ? 1.2 : 1) : lerp(V[0], V[1], q*q*.75 + q*.25); nb.spin = kind === 'smash' ? .1 : kind === 'volley' ? -.1 : lerp(.15, .5, q);
    if (cpu){ if (!L && Math.abs(o.u) < C.L*.55) v *= 1.3;   // (come up to the net and even the easiest one gives you something to volley)
      const to = rnd(M) < A.away ? -Math.sign(o.v || rnd(M) - .5)*A.wide*(.6 + .4*rnd(M)) : (rnd(M)*2 - 1)*A.wide; tv = L ? to*W : clamp(o.v + (rnd(M)*2 - 1)*1.5*M.scale, -W, W); if (Math.abs(side) > .25) tv = side*W; }
    if (kind === 'volley' && Math.abs(side) > .55) tu = C.L*.55;                                       // (angled away)
    if (kind === 'lob'){ tu = C.L*lerp(.74, .9, q); T = C.lobT*lerp(.92, 1.05, q); nb.spin = .1; clear = 1.5; }
    if (kind === 'drop'){ tu = C.dropU*lerp(1.35, .9, q); T = .85; nb.spin = -.6; clear = lerp(.4, .16, q); } }
  if (!cpu && D.wild){ const w = D.wild*(1 - q)*M.scale; tu += bell(M)*w*(serve ? .9 : 1.7); tv += bell(M)*w*1.1; if (q < .3 && rnd(M) < (.3 - q)*D.wild) err = 'net'; }    // (level 0 never misses because of timing)
  if (err === 'out'){ if (serve) tu = C.svc + .35 + rnd(M)*.8; else if (rnd(M) < .5) tu = C.L + .3 + rnd(M)*1.1; else tv = (tv < 0 ? -1 : 1)*(C.W + .25 + rnd(M)*.8); if (serve && M.sport === 'pickle') tu = C.L + .4; }
  T = Math.max(C.minT*Math.sqrt(M.scale), T || Math.hypot(f*tu - nb.u, tv - nb.v)/v); const over = aimAt(C, nb, f*tu, tv, T, clear);
  if (err === 'net'){ const tn = Math.max(.08, -nb.u/nb.vu); nb.vh -= (over + netAt(C, 0)*(.2 + rnd(M)*.35))/tn; }
  for (const k of ['vu', 'vv', 'vh', 'spin']) nb[k] = r2(nb[k]);   // (rounded, so a friend's computer flies exactly the same ball)
  launch(M, nb, { by: who, kind, q: r2(q), late: r2(late) }); }
function launch(M, b, last){ const serve = !!b.serve; M.rally = serve ? 0 : M.rally + 1; M.ball = b; M.seq++; M.phase = 'rally'; M.phT = M.hitT = M.t; M.last = last; M.plan = null; M.press = [null, null]; M.zone = [null, null]; M.cpuPlan = [null, null];
  const p = M.players[last.by]; p.swK = last.kind; if (M.t - p.swT > .3) p.swT = M.t - (serve || last.kind === 'smash' ? SERVE_CONTACT : CONTACT);
  M.shot = { seq: M.seq, by: last.by, kind: last.kind, q: last.q, rally: M.rally, fault: M.fault ? 1 : 0, b: [b.u, b.v, b.h, b.vu, b.vv, b.vh, b.spin], p: [r2(p.u), r2(p.v)] };
  if (serve) M.ev.push({ k: 'serve', by: last.by, q: last.q }); M.ev.push({ k: 'hit', by: last.by, kind: last.kind, q: last.q, at: [b.u, b.v, b.h], late: last.late }); }

const reachOf = (M, C, who) => C.reach + (isCpu(M, who) ? 0 : EASE[M.level].reach);
function canHit(M, who){ const b = M.ball; if (M.phase !== 'rally' || !b || b.by === who || b.netted || b.bounces > 1) return false;
  const C = courtOf(M), p = M.players[who], f = face(who), D = EASE[M.level], du = (b.u - p.u)*f, dv = Math.abs(b.v - p.v), R = reachOf(M, C, who);
  if (b.u*f > -.05 || dv > R || du > R || b.h > C.maxH || (b.serve && !b.bounces)) return false;
  if (!b.bounces && b.h < .4 && b.vh < 0) return false;                                                 // (about to bounce at your feet: let it)
  if (du <= .35 && du >= -.6 - D.back) return true;
  return du > .35 && b.bounces === 1 && (b.vh < 0 && b.h < .3 || -b.vu*f < 1.5); }                       // (last chance before the second bounce, or it's barely moving: lunge)
// Seconds until the ball gets to this player
function comingIn(M, who){ const P = planOf(M), p = M.players[who], b = M.ball, f = face(who); if (canHit(M, who)) return 0; const m = P?.meet, gap = (b.u - p.u)*f - .35, v = -b.vu*f; let t = gap > 0 && v > .5 ? gap/v : 0;
  if (m && (Math.hypot(...M.mv[who]) < .15 || Math.hypot(m[0] - p.u, m[1] - p.v) < .8)) t = m[3] - M.t; return Math.max(0, t); }
const quality = (D, off) => clamp(1 - (Math.abs(off) - D.best)/D.fade*.85, .15, 1);
export function swing(M, who, o = {}){
  const no = why => ({ ok: false, q: 0, why }), p = M.players[who], D = EASE[M.level], C = courtOf(M), aim = o.aim && num(o.aim[0]) && num(o.aim[1]) ? [clamp(o.aim[0], -1, 1), clamp(o.aim[1], -1, 1)] : [0, 0];
  if (!p || who === M.remote) return no(''); if (M.phase === 'over') return no('The match is over'); if (M.phase === 'point') return no('Get ready');
  if (M.phase === 'serve'){ if (who !== M.server) return no('Wait for their serve'); if (M.t - M.phT < .25) return no('Get ready');
    if (!C.toss){ M.ball = held(M); strike(M, who, { q: o.cpu ? o.cpu.q : lerp(.55, .85, rnd(M)), aim, err: o.cpu?.err, cpu: !!o.cpu }); return { ok: true, q: M.last.q, why: '' }; }
    M.phase = 'toss'; M.phT = M.t; M.ball = held(M); M.ball.vh = C.toss; M.press = [null, null]; p.swK = 'serve'; M.ev.push({ k: 'toss', by: who }); return { ok: true, q: 0, why: '' }; }
  if (M.phase === 'toss'){ if (who !== M.server) return no('Wait for their serve'); if (M.press[who]) return no(''); const at = Math.max(M.t + LEAD, M.phT + .3), late = at - (M.phT + C.toss/C.g + LEAD), q = o.cpu ? o.cpu.q : quality({ best: D.best + .04, fade: .5 }, late);
    M.press[who] = { t: M.t, at, aim, q, late, cpu: o.cpu || null }; p.swT = at - SERVE_CONTACT; p.swK = 'serve'; return { ok: true, q, why: late < -.12 ? 'A little early' : late > .12 ? 'A little late' : '' }; }
  const b = M.ball; if (!b || b.by === who) return no('Wait for the ball'); if (M.t < M.lock[who]) return no('');
  const wait = comingIn(M, who), old = M.press[who];
  if (wait > D.early + LEAD){ if (M.level > 1) M.lock[who] = M.t + .25; p.swT = M.t; p.swK = 'forehand'; return no('Too early! Wait for the ball'); }
  if (old && M.level > 1) return { ok: true, q: quality(D, wait - LEAD), why: '' };                      // (harder levels: your first tap counts. Easier: your latest)
  const m = planOf(M)?.meet, z = M.zone[who], late = z == null ? LEAD - wait : LEAD + M.t - z, q = o.cpu ? o.cpu.q : quality(D, late);
  M.press[who] = { t: M.t, aim, n: old ? old.n + 1 : 0, cpu: o.cpu || null }; if (!old || M.t - p.swT > .3) p.swK = m && m[2] > 1.85 ? 'smash' : m && (m[1] - p.v)*face(who) + (planOf(M).hand || 1)*.75 < 0 ? 'backhand' : 'forehand';
  if (canHit(M, who)) contact(M, who); return { ok: true, q, why: late < -.15 ? 'A little early' : late > .15 ? 'A little late' : '' }; }
const held = M => { const p = M.players[M.server], f = face(M.server), C = courtOf(M); return { u: p.u + f*.35, v: p.v + f*.25, h: C.hand, vu: 0, vv: 0, vh: 0, spin: 0, by: M.server, bounces: 0, serve: 0, cord: 0, netted: 0 }; };
function contact(M, who){ const a = M.press[who], D = EASE[M.level], C = courtOf(M), p = M.players[who], b = M.ball, mv = M.mv[who], z = M.zone[who] ?? M.t, late = LEAD + a.t - z, far = Math.max(0, Math.abs(b.v - p.v) - .95)/.8;
  if (a.cpu?.err === 'air'){ M.press[who] = null; M.lock[who] = M.t + 9; p.swT = M.t - CONTACT; return; }
  const q = a.cpu ? a.cpu.q : Math.max(.12, quality(D, late)*(1 - .3*Math.min(1, far))*Math.max(.4, 1 - .2*(a.n || 0)));   // (stretched right out, or tapping like mad: not so clean)
  strike(M, who, { q, aim: !a.cpu && Math.hypot(...mv) > .25 ? mv : a.aim, late, err: a.cpu?.err || '', cpu: !!a.cpu }); }

// ---- running ----
function go(M, k, du, dv, sp){ const C = courtOf(M), p = M.players[k], f = face(k), l = Math.hypot(du, dv); if (l < .004 || sp <= 0){ p.run = Math.max(0, p.run - H*8); return; }
  p.u += du/l*Math.min(l, sp*H); p.v += dv/l*Math.min(l, sp*H); p.u = clamp(p.u*f, -C.L - C.back + .4, -.5)*f; p.v = clamp(p.v, -C.W - C.side + .3, C.W + C.side - .3);
  p.run += (clamp(sp/C.run, 0, 1) - p.run)*H*12; p.dir = Math.atan2(dv, du); }
function runStep(M, k){ const C = courtOf(M), p = M.players[k], f = face(k), D = EASE[M.level], human = !isCpu(M, k), mv = M.mv[k], mag = Math.min(1, Math.hypot(mv[0], mv[1])), ph = M.phase; p.ready = false;
  if (k === M.remote) return;                                                                          // (their own computer moves them)
  if (ph === 'over' || ph === 'toss' && k === M.server){ go(M, k, 0, 0, 0); return; }
  if (ph === 'point'){ if (M.t - M.phT < .5) return go(M, k, 0, 0, 0); const [u, v] = spot(M, k); return go(M, k, u - p.u, v - p.v, C.run*.8); }
  if (ph === 'serve' && k === M.server){ const s = serveSide(M); if (mag > .15 && human){ go(M, k, 0, mv[1], C.run*.4*Math.abs(mv[1])); p.v = s*clamp(p.v*s, .5, C.W - .2); } else go(M, k, 0, 0, 0); p.ready = true; return; }
  const m = ph === 'rally' && M.ball.by !== k ? planOf(M)?.meet : null;
  if (m){ const du = m[0] - p.u, dv = m[1] - p.v, l = Math.hypot(du, dv), left = m[3] - M.t; p.ready = l < .5;
    if (!human){ if (mag > .02) return go(M, k, mv[0]*9, mv[1]*9, C.run*mag); return go(M, k, 0, 0, 0); }
    if (M.zone[k] != null) return go(M, k, -f, 0, mag > .15 || M.press[k] ? 0 : C.run*D.drift*.55*(D.back > .5 ? 1 : 0));   // (nearly past you: easier levels step back with it, to give you longer)
    const set = l < .9 && left < .4 || M.press[k];                                                     // (the ball's here: your feet plant and the stick aims instead)
    if (mag > .15 && !set) return go(M, k, mv[0]*9, mv[1]*9, C.run*mag);
    return go(M, k, du, dv, C.run*(set ? Math.max(.6, D.drift) : D.drift)*clamp(l*5, .1, 1)); }
  if (mag > .15) return go(M, k, mv[0]*9, mv[1]*9, C.run*mag);
  if (human && ph === 'rally' && M.ball.by === k && M.t - M.hitT > .3){ const du = -f*(C.L + C.stand) - p.u, dv = -p.v, l = Math.hypot(du, dv); return go(M, k, -p.u*f < C.L*.5 ? 0 : du, dv, C.run*D.home*clamp(l*2, 0, 1)); }   // (drift back to the middle; if you came up to the net, stay there)
  go(M, k, 0, 0, 0); }

// ---- the computer player: decides where to run and when to press. step() calls it for opts.cpu; calling it yourself as well does no harm ----
export function cpuStep(M, who, dt){ if (who === M.remote || M.phase === 'over') return; const A = CPU[M.level], C = courtOf(M), p = M.players[who], f = face(who), mv = M.mv[who] = [0, 0]; M.auto[who] = true;
  const steer = (u, v, sp) => { const du = u - p.u, dv = v - p.v, l = Math.hypot(du, dv); if (l > .06){ const s = sp*Math.min(1, l*3); mv[0] = du/l*s; mv[1] = dv/l*s; } }, fuzz = () => clamp(A.q + bell(M)*.16, .1, 1);
  if (M.phase === 'serve'){ if (who === M.server && M.t - M.phT > 1.1) swing(M, who, { cpu: serveIdea(M, A, fuzz) }); return; }
  if (M.phase === 'toss'){ if (who === M.server && !M.press[who] && M.t - M.phT > C.toss/C.g) swing(M, who, { cpu: serveIdea(M, A, fuzz) }); return; }
  if (M.phase !== 'rally') return; const b = M.ball;
  if (b.by === who){ if (M.t - M.hitT > .25) steer(-f*(C.L + C.stand), clamp(M.players[1 - who].v*-.12, -.6, .6), A.run*.75); return; }
  const m = planOf(M)?.meet; if (!m) return; let I = M.cpuPlan[who];
  if (!I){ const q = M.last?.q ?? .5, far = Math.hypot(m[0] - p.u, m[1] - p.v)/(C.run*A.run*Math.max(.3, m[3] - M.t - A.react)), miss = A.miss + A.fast*q*q + A.far*clamp(far - .5, 0, 1) + A.tired*Math.min(30, M.rally), r = rnd(M);   // it makes up its mind as the ball leaves your racket
    const err = rnd(M) < miss ? r < .42 ? 'out' : r < .75 ? 'net' : 'air' : ''; let aim = [0, 0]; if (!err && M.level && rnd(M) < (Math.abs(M.players[1 - who].u) < C.L*.5 ? .35 : A.trick)) aim = [Math.abs(M.players[1 - who].u) < C.L*.5 || rnd(M) < .4 ? -f : f, 0];
    I = M.cpuPlan[who] = { err, aim, q: fuzz(), seq: M.seq, off: bell(M)*.02 }; }
  if (M.t - M.hitT > A.react) steer(m[0], m[1], A.run);
  if (!M.press[who] && M.t >= m[3] - LEAD + I.off && Math.abs(b.v - p.v) < C.reach + .5) swing(M, who, { aim: I.aim, cpu: { q: I.q, err: I.err } }); }
const serveIdea = (M, A, fuzz) => ({ q: fuzz(), err: rnd(M) < (M.fault ? A.fault*.25 : A.fault) ? rnd(M) < .5 ? 'out' : 'net' : '' });

// ---- time ----
function tick(M){ M.n++; M.t = M.n*H; const C = courtOf(M);
  if (M.cpu != null && M.n % 6 === 0) cpuStep(M, M.cpu, H*6);
  if (M.phase === 'rally' && M.n % 36 === 0 && M.zone[1 - M.ball.by] == null) makePlan(M);   // (once the ball's in reach, the plan stands)
  runStep(M, 0); runStep(M, 1);
  if (M.phase === 'point' && M.t - M.phT > M.wait){ M.phase = 'serve'; M.phT = M.t; M.ball = null; M.rally = 0; M.press = [null, null]; M.lock = [0, 0]; for (const k of [0, 1]) if (k !== M.remote) [M.players[k].u, M.players[k].v] = spot(M, k); }
  if (M.phase === 'toss'){ const b = M.ball, a = M.press[M.server]; b.vh -= C.g*H; b.h += b.vh*H;
    if (a && M.t >= a.at) strike(M, M.server, { q: a.q, aim: Math.hypot(...M.mv[M.server]) > .25 && !a.cpu ? M.mv[M.server] : a.aim, late: a.late, err: a.cpu?.err || '', cpu: !!a.cpu });
    else if (!a && b.vh < 0 && b.h < C.hand){ M.phase = 'serve'; M.phT = M.t; M.ball = null; } return; }    // (never pressed: catch it and try again)
  if (!M.ball) return; ballStep(M); if (M.phase !== 'rally') return;
  const w = 1 - M.ball.by; if (w === M.remote) return; const a = M.press[w], p = M.players[w];
  if (canHit(M, w)){ M.zone[w] ??= M.t; if (a) contact(M, w); }
  else if (a){ const wait = comingIn(M, w); if (wait <= CONTACT && M.t - p.swT > .5) p.swT = M.t - CONTACT + wait; if (M.t - a.t > EASE[M.level].early + LEAD + .3){ M.press[w] = null; M.ev.push({ k: 'whiff', by: w, why: 'Get closer to the ball!' }); } } }
export function step(M, dt, input){
  for (const k of [0, 1]) if (input?.[k]?.mv){ const [a, b] = input[k].mv; M.auto[k] = false; M.mv[k] = [num(a) ? clamp(a, -1, 1) : 0, num(b) ? clamp(b, -1, 1) : 0]; } else if (!isCpu(M, k)) M.mv[k] = [0, 0];
  M.acc += clamp(num(dt) ? dt : 0, 0, .25); let n = Math.floor(M.acc/H + 1e-6); M.acc = Math.max(0, M.acc - n*H); while (n-- > 0) tick(M);
  const ev = M.ev; M.ev = []; return ev; }

// ---- playing a friend: tell them about your shot, and hear about theirs ----
export const shotOf = M => M.shot ? { ...M.shot, b: M.shot.b.slice(), p: M.shot.p.slice() } : null;   // { seq, by, kind, q, rally, fault, b: [u, v, h, vu, vv, vh, spin], p: [u, v] }
export function applyShot(M, s, age = 0){
  if (!s || !num(s.seq) || s.seq <= M.seq || (s.by !== 0 && s.by !== 1) || !Array.isArray(s.b) || s.b.length < 7 || !s.b.every(num) || M.phase === 'over') return false;
  const C = courtOf(M), B = s.b, lim = [C.L + C.back, C.W + C.side, 4, 60, 60, 40, 1], [u, v, h, vu, vv, vh, spin] = lim.map((x, i) => clamp(B[i], -x, x)), p = M.players[s.by];
  if (Array.isArray(s.p) && s.p.every(num) && s.p.length > 1){ p.u = clamp(s.p[0], -lim[0], lim[0]); p.v = clamp(s.p[1], -lim[1], lim[1]); }
  const kind = String(s.kind || 'forehand'); if (kind === 'serve'){ M.server = s.by; M.fault = s.fault ? 1 : 0; }
  launch(M, { u, v, h: Math.max(h, .04), vu, vv, vh, spin, by: s.by, bounces: 0, serve: kind === 'serve' ? v < 0 ? -1 : 1 : 0, cord: 0, netted: 0 }, { by: s.by, kind, q: num(s.q) ? clamp(s.q, 0, 1) : .5, late: 0 });
  M.seq = M.shot.seq = s.seq; if (num(s.rally)) M.rally = M.shot.rally = Math.max(0, s.rally | 0);
  const m = makePlan(M).meet, most = m ? Math.max(0, m[3] - M.t - .55) : 1;                              // (however late the news, you always get half a second to swing)
  for (let n = Math.round(clamp(num(age) ? age : 0, 0, Math.min(1.5, most))/H); n > 0 && M.phase === 'rally'; n--) ballStep(M);
  M.plan = null; return true; }
export const pointOf = M => M.pt ? { seq: M.pt.seq, to: M.pt.to, score: copy(M.pt.score) } : null;
export function applyPoint(M, pt){ const g = pt?.score?.games, p = pt?.score?.pts, ok = a => Array.isArray(a) && a.length === 2 && a.every(x => Number.isInteger(x) && x >= 0 && x < 999);
  if (!pt || !num(pt.seq) || (pt.to !== 0 && pt.to !== 1) || !ok(g) || !ok(p) || M.pt && pt.seq < M.pt.seq) return false;
  const s = M.score, same = [0, 1].every(k => s.pts[k] === p[k] && s.games[k] === g[k]); if (same && M.pt?.seq === pt.seq) return false;
  const fresh = M.pt?.seq !== pt.seq, before = s.games.slice(); M.score = copy(pt.score); M.pt = { seq: pt.seq, to: pt.to, score: copy(pt.score) };
  if (pt.seq < M.seq){ nextServer(M, pt.to); M.games0 = g.slice(); if (M.phase === 'rally' && M.ball?.serve) M.server = M.ball.by; return true; }                       // (we've played on since: just put the score right)
  M.seq = pt.seq; if (fresh) settle(M, pt.to, two(pt.to, 'Your point!', 'Their point'), before); else { nextServer(M, pt.to); M.games0 = g.slice(); if (Math.max(...g) >= M.games && M.phase !== 'over'){ M.phase = 'over'; M.ev.push({ k: 'over', to: g[0] > g[1] ? 0 : 1 }); } }
  return true; }
