/* Playing a friend at tennis (or pickleball). Each player's presence record carries one short string, sent about four times a second, and
   others only ever see the latest one: it can be skipped, repeated, late or out of order. So every tag says everything needed to catch up:
   where I am, my last shot, the last point and the whole score. Each side decides only its own misses (the engine's `remote` rule), and
   whoever called a point owns that score.
   A tag is exactly 40 characters ('tennis:' + 33), because the presence rules refuse a longer `ac`: a refused write makes the player vanish.
   Everything heard is untrusted: decode() never throws, and every number has a fixed range it cannot leave. */
import * as ENGINE from './racket.js';

const ABC = [...Array(94)].map((_, i) => String.fromCharCode(33 + i)).filter(c => !'"\\<>&\'`'.includes(c)).join(''), BASE = BigInt(ABC.length), LEN = 33;
const VAL = Object.fromEntries([...ABC].map((c, i) => [c, BigInt(i)]));
export const TAG_LEN = 7 + LEN;
const KINDS = ['', 'serve', 'forehand', 'backhand', 'volley', 'smash', 'lob', 'drop', 'toss', 'cheer', 'sad'], TICK = 20, WRAP = 8192;   // (times travel as 20 ms ticks that wrap every 164 s)
// [name, lowest, highest, how many steps between]: whole numbers when steps = high - low
const F = [['court', 0, 5, 5], ['side', 0, 1, 1], ['link', 0, 2, 2], ['settled', 0, 7, 7], ['nonce', 0, 255, 255], ['to', 0, 1023, 1023], ['echo', 0, 255, 255], ['at', 0, WRAP - 1, WRAP - 1],
  ['u', -20, 20, 400], ['v', -12, 12, 240], ['run', 0, 1, 1], ['swk', 0, 10, 10], ['swa', 0, 1.5, 15],
  ['seq', 0, 2047, 2047], ['sby', 0, 1, 1], ['kind', 0, 10, 10], ['q', 0, 1, 5], ['age', 0, 10, 500],
  ['bu', -16, 16, 3200], ['bv', -10, 10, 2000], ['bh', 0, 4, 400], ['bvu', -45, 45, 9000], ['bvv', -25, 25, 5000], ['bvh', -25, 25, 5000], ['spin', -1, 1, 200],   // (exact hundredths, like the engine's own shots, so both computers fly the same ball and agree on every line call)
  ['pseq', 0, 2047, 2047], ['pto', 0, 1, 1], ['mine', 0, 1, 1], ['a', 0, 15, 15], ['b', 0, 15, 15], ['ga', 0, 5, 5], ['gb', 0, 5, 5], ['server', 0, 1, 1], ['fault', 0, 1, 1]];
const SIZE = F.reduce((n, f) => n*BigInt(f[3] + 1), 1n), CHECK = 127n, ROOM = BASE**BigInt(LEN);
export const TAG_FITS = SIZE*CHECK <= ROOM;
const SPORT = { tennis: 1, pickle: 1 };
const num = x => Number.isFinite(x) ? x : 0, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mod = (a, n) => ((a % n) + n) % n;

/* S is flat, with the names in F; anything missing or silly becomes the nearest allowed value. */
export function encode(S){
  let n = 0n;
  for (let i = F.length - 1; i >= 0; i--){ const [k, lo, hi, st] = F[i], x = clamp(num(+S[k]), lo, hi); n = n*BigInt(st + 1) + BigInt(Math.round((x - lo)/(hi - lo)*st)); }
  n = n*CHECK + n % CHECK; let s = '';
  for (let i = 0; i < LEN; i++){ s += ABC[Number(n % BASE)]; n /= BASE; }
  return (SPORT[S.sport] ? S.sport : 'tennis') + ':' + s;
}
export function decode(str){
  if (typeof str !== 'string' || str.length !== TAG_LEN || str[6] !== ':') return null;
  const sport = str.slice(0, 6); if (!Object.hasOwn(SPORT, sport)) return null;
  let n = 0n; for (let i = TAG_LEN - 1; i > 6; i--){ const d = VAL[str[i]]; if (typeof d !== 'bigint') return null; n = n*BASE + d; }
  const c = n % CHECK; n /= CHECK; if (n >= SIZE || n % CHECK !== c) return null;
  const S = { sport };
  for (const [k, lo, hi, st] of F){ const m = BigInt(st + 1); S[k] = Math.round((lo + Number(n % m)*(hi - lo)/st)*100)/100; n /= m; }
  return S;
}

const HEAR = 6, FORGET = 25, MAXSEQ = 2040;   // seconds without news before a friend counts as gone quiet, and before we stop holding their place
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return 1 + ((h ^ h >>> 13) >>> 0) % 1023; };
const face = k => k ? -1 : 1;

/* One player's end of the link. It exists from walking onto a court until walking off (leave()).
   `side`: the side you'd like. `now()`: the shared clock, ms. `say()`: called with no arguments when something should be sent straight away (a shot, a point, a new friend).
   Every frame: `ev = racket.step(M, dt, input)` then `ev.push(...link.step(M, dt))`, and on {k:'start'} do `M = link.newMatch(opts)`.
   Link events: {k:'start', side, server, seed, peer}  a friend is here (or wants a new match): make a new match. `side` may have changed
                {k:'lost', peer}   no news for 6 s: they paused or dropped. Keep the match, or call free() to play the computer
                {k:'back', peer}   they're back and the same match goes on
                {k:'left', peer}   they walked off (or stayed quiet too long): the court is yours
                {k:'toss', by}     they threw the ball up to serve */
export function makeLink({ court = 0, myKey, now = Date.now, say = () => {}, sport = 'tennis', side = 0, engine = ENGINE, rnd = Math.random } = {}){
  const E = engine, me = String(myKey), my = hash(me), peers = new Map(); let nonce = (hash(me + now()) + Math.floor(rnd()*256)) & 255, on = true, state = 'alone', settled = 0, alone = 0, pk = null, pNonce = -1, away = 0, clash = 0, quiet = 0,
    id = '', starts = 0, seen = 0, shot = null, shotAt = 0, sentPt = '', heardPt = '', waited = 0, server = 0, seed = 1, tossed = false;
  const peerOf = () => peers.get(pk), live = p => !!p && !p.gone && p.quiet < HEAR, S = p => p.S;
  const pairs = (p, q) => p !== q && live(q) && S(p).to === q.hash && S(q).to === p.hash;
  const L = { court, sport, side: side ? 1 : 0, get state(){ return state; }, get peer(){ return state === 'alone' ? null : pk; }, get full(){ const a = [...peers.values()].filter(live); return state === 'alone' && a.some(p => a.some(q => pairs(p, q))); } };

  const fresh = () => { nonce = (nonce + 1) & 255; };
  const reset = () => { state = 'alone'; pk = null; pNonce = -1; away = clash = quiet = alone = 0; settled = 7; id = ''; shot = null; fresh(); say(); };   // (whoever keeps the court is the one others join)
  const end = ev => { ev.push({ k: 'left', peer: pk }); reset(); };
  function start(p, ev){
    const s = S(p); if (state !== 'playing' && s.side === L.side && (settled !== s.settled ? settled < s.settled : me > p.key)) L.side = 1 - s.side;   // both on one side: the one who was here first stays, or else the lower key
    state = 'playing'; pNonce = s.nonce; away = clash = quiet = 0; begin(p, ev); }
  function begin(p, ev){ const a = me < p.key ? [nonce, pNonce] : [pNonce, nonce]; seed = 1 + a[0]*256 + a[1]; server = (a[0] ^ a[1]) & 1; id = `${++starts}:${seed}`; seen = shotAt = waited = 0; shot = null; sentPt = heardPt = ''; tossed = false;
    ev.push({ k: 'start', side: L.side, server, seed, peer: p.key }); say(); }

  // The match for whoever we're playing. Pass the same sport options (games, scale) on both computers; level can differ, it only helps the person at this one
  L.newMatch = (opts = {}) => { const M = E.newMatch(sport, state === 'alone' || state === 'offered' ? opts : { ...opts, cpu: null, remote: 1 - L.side, server, seed }); if (M.remote != null) M.net = id; return M; };
  L.rematch = () => { if (state !== 'playing') return false; fresh(); const ev = []; begin(peerOf(), ev); queue.push(...ev); return true; };
  L.free = () => { if (state !== 'alone') reset(); };
  L.leave = () => { on = false; state = 'alone'; pk = null; peers.clear(); };
  const queue = [];

  // Call with every player's `ac` as it arrives; calling again with the same one is free. Anything that isn't tennis on this court means they aren't here.
  // (Arrival is timed on our own clock, whatever time comes with the record: only that can show how far apart the two clocks are)
  L.hear = (key, tag) => { key = String(key); if (!on || key === me) return; let p = peers.get(key); if (p && p.tag === tag) return;
    const s = decode(tag), at = now();
    if (!s || s.court !== court || s.sport !== sport){ if (p){ p.tag = tag; if (tag == null || typeof tag !== 'string' || s || !SPORT[tag.slice(0, 6)]) { if (!p.gone) p.goneAt = at; p.gone = true; } } return; }   // (a broken tennis tag is ignored: only a clear sign counts as leaving)
    if (!p){ if (peers.size >= 24) for (const [k, q] of peers) if (k !== pk && !live(q)){ peers.delete(k); break; } if (peers.size >= 24) return; peers.set(key, p = { key, hash: hash(key), S: s, stamp: -Infinity, n: 0, quiet: 0, gone: false, base: Infinity, odd: 0, oddAt: 0, goneAt: 0, vu: 0, vv: 0 }); }
    p.tag = tag; const ms = at + mod(s.at*TICK - at + WRAP*TICK/2, WRAP*TICK) - WRAP*TICK/2;
    if (p.gone && ms <= p.goneAt - p.base) return;                                             // (written before they left, delivered after)
    if (ms <= p.stamp){ if (!p.odd || ms < p.oddAt) p.odd = now(); p.oddAt = ms; if (now() - p.odd < 3000) return; p.base = Infinity; }   // older than what we have: it took the slow road. (Nothing but those for 3 s: their clock was put right)
    const dt = (ms - p.stamp)/1000; if (dt > .05 && dt < 1.5 && !p.gone){ const k = .6; p.vu += ((s.u - S(p).u)/dt - p.vu)*k; p.vv += ((s.v - S(p).v)/dt - p.vv)*k; } else p.vu = p.vv = 0;
    p.S = s; p.stamp = ms; p.n++; p.odd = 0; p.oddAt = 0; p.quiet = 0; p.gone = false; p.base = Math.min(p.base, at - ms); };
  // Seconds since their tag was written. Phones' clocks can be seconds apart, so count from the quickest delivery so far and call that .12 s. (Guess: a little generous on a slow line, which only gives you more time)
  const since = p => Math.max(0, now() - p.stamp - p.base + 120)/1000;

  function meet(d, ev){
    if (state === 'playing' || state === 'lost'){ const p = peerOf(), s = p?.S;
      if (!p || p.gone) return end(ev);
      if (!live(p)){ if (state === 'playing'){ state = 'lost'; ev.push({ k: 'lost', peer: pk }); } if ((quiet += d) > FORGET) end(ev); return; }
      if (s.to !== my){ if ((away += d) > (state === 'lost' ? .5 : 2)) end(ev); return; }
      away = 0; if (s.nonce !== pNonce){ const old = state; if (old === 'lost') ev.push({ k: 'back', peer: pk }); return start(p, ev); }
      if (state === 'lost'){ state = 'playing'; quiet = 0; ev.push({ k: 'back', peer: pk }); say(); }
      if (s.side === L.side && s.echo === nonce && s.link === 2){ if ((clash += d) > 1.5 && me > pk){ L.side = 1 - s.side; fresh(); start(p, ev); } } else clash = 0;
      return; }
    if (state === 'alone' && settled < 7) settled = Math.floor(Math.min(7, alone += d));   // seconds waiting here, up to 7: held still once we pick somebody, so both sides compare the same numbers
    // everyone free on this court, best first: somebody who has picked me, then whoever was here first, then the lowest key (the same order on every computer)
    const all = [...peers.values()].filter(live), picks = p => S(p).to === my && S(p).echo === nonce;
    const free = all.filter(p => (p.n > 1 || S(p).to === my) && (S(p).link < 2 || S(p).to === my) && !all.some(q => pairs(p, q)));
    free.sort((a, b) => picks(b) - picks(a) || S(b).settled - S(a).settled || (a.key < b.key ? -1 : 1));
    const p = free[0]; if (!p){ if (state === 'offered'){ state = 'alone'; pk = null; say(); } return; }
    if (pk !== p.key || state !== 'offered'){ state = 'offered'; pk = p.key; pNonce = S(p).nonce; say(); }
    pNonce = S(p).nonce; if (picks(p)) start(p, ev); }

  const usable = M => state === 'playing' || state === 'lost' ? inMatch(M) : !M.net;            // (a match left over from before is never sent)
  const inMatch = M => !!M && M.net === id && id !== '' && (state === 'playing' || state === 'lost');
  function play(M, d, ev){ const p = peerOf(), s = p?.S, k = 1 - L.side; if (!live(p) || s.nonce !== pNonce || s.side !== k) return; const q = M.players[k], lag = since(p);
    // where they are: glide to where they'll be by now
    const ahead = Math.min(lag, .35), C = E.courtOf ? E.courtOf(M) : null, U = C ? C.L + C.back : 20, V = C ? C.W + C.side : 12, f = face(k);
    const tu = clamp((s.u + clamp(p.vu, -7, 7)*ahead)*f, -U, -.2)*f, tv = clamp(s.v + clamp(p.vv, -7, 7)*ahead, -V, V), du = tu - q.u, dv = tv - q.v, far = Math.hypot(du, dv), g = far > 6 ? 1 : 1 - Math.exp(-9*d);
    q.u += du*g; q.v += dv*g; q.run += ((s.run && far > .02 ? clamp(Math.hypot(p.vu, p.vv)/5, .3, 1) : 0) - q.run)*Math.min(1, d*10); if (s.run && Math.hypot(p.vu, p.vv) > .4) q.dir = Math.atan2(p.vv, p.vu);
    if (s.swk && s.swk < 8 && s.swa < 1.5){ const t = M.t - s.swa - lag; if (t > q.swT + .4){ q.swT = t; q.swK = KINDS[s.swk]; } }   // (a swing that missed: hits set their own)
    const toss = s.swk === 8 && M.phase === 'serve'; if (toss && !tossed){ q.swK = 'serve'; ev.push({ k: 'toss', by: k }); } tossed = toss;
    if (s.echo !== nonce || s.link !== 2) return;                                                              // (still talking about an earlier match)
    // the point first, then the shot: a serve in the same tag comes after the point it carries
    if (s.pseq && s.mine && s.pseq <= M.seq + 16 && Math.max(s.ga, s.gb) <= (M.games || 5)) { if (E.applyPoint(M, { seq: s.pseq, to: s.pto, score: { pts: [s.a, s.b], games: [s.ga, s.gb] } })) heardPt = `${s.pseq}:${s.pto}`; }
    if (s.seq > M.seq && s.seq <= M.seq + 16 && s.sby === k && s.kind >= 1 && s.kind <= 7){
      E.applyShot(M, { seq: s.seq, by: k, kind: KINDS[s.kind], q: s.q, fault: s.fault, b: [clamp(s.bu*f, -20, -.02)*f, s.bv, s.bh, s.bvu, s.bvv, s.bvh, s.spin] }, s.age + lag); waited = 0; }
    // my shot has been with them far too long and nobody called it (both served at once, say): play it again. Side 0 goes first so only one does
    const b = M.ball, sh = E.shotOf(M); if (state === 'playing' && M.phase === 'rally' && b && b.by === L.side && sh?.by === L.side){ if ((waited += d) > 7 + 2*L.side){ waited = 0; E.applyShot(M, { ...sh, seq: Math.max(M.seq, s.seq) + 1 }, 0); } } else waited = 0; }

  // After the engine's own step. Returns link events, plus what the friend's news did to the match (their hit, their call)
  L.step = (M, dt) => { if (!on) return []; const d = clamp(num(dt), 0, .25), ev = queue.splice(0); for (const p of peers.values()) p.quiet += d; meet(d, ev);
    if (inMatch(M)) play(M, d, ev);
    if (M && usable(M)){ const sh = M.shot, sum = sh ? sh.seq*1000 + sh.b[3] + sh.b[4] : 0, pt = M.pt ? `${M.pt.seq}:${M.pt.to}` : '';
      if (sum !== seen){ seen = sum; if (!sh) shot = null; else if (!inMatch(M) || sh.by === L.side){ shot = E.shotOf(M); shotAt = now(); say(); } }
      if (pt !== sentPt){ sentPt = pt; if (pt) say(); } }
    return ev; };

  // What to put in your presence record. My own last shot when playing a friend; whoever hit last when playing the computer, so people nearby see the rally
  L.tag = M => { if (!on) return ''; const w = L.side, net = inMatch(M), o = { sport, court, side: w, link: state === 'alone' ? 0 : state === 'offered' ? 1 : 2, settled, nonce, to: state === 'alone' ? 0 : peerOf()?.hash || 0, echo: Math.max(0, pNonce), at: Math.floor(now()/TICK) % WRAP };
    const p = M?.players?.[w]; if (!p) return encode(o);
    o.u = p.u; o.v = p.v; o.run = p.run > .15 ? 1 : 0; if (!usable(M)) return encode(o);
    const a = M.t - p.swT, kind = KINDS.indexOf(p.swK); if (M.phase === 'toss' && M.server === w) o.swk = 8; else if (a >= -.3 && a < 1.45 && kind > 0){ o.swk = kind; o.swa = a; }
    o.server = M.server; o.fault = M.fault ? 1 : 0;
    if (shot && shot.seq <= MAXSEQ){ o.seq = shot.seq; o.sby = shot.by; o.kind = KINDS.indexOf(shot.kind); o.q = shot.q; [o.bu, o.bv, o.bh, o.bvu, o.bvv, o.bvh, o.spin] = shot.b; o.age = (now() - shotAt)/1000; o.fault = shot.fault; }
    const pt = E.pointOf(M); if (pt){ o.pseq = pt.seq; o.pto = pt.to; [o.a, o.b] = pt.score.pts; [o.ga, o.gb] = pt.score.games; while (Math.max(o.a, o.b) > 14 && Math.min(o.a, o.b) > 4){ o.a--; o.b--; } o.mine = `${pt.seq}:${pt.to}` === heardPt ? 0 : 1; }
    return encode(o); };
  return L;
}

/* For anyone nearby: what to draw for a player whose tag this is, or null. `ms`: the shared clock now, `hold`: seconds you've had this same tag (used if clocks disagree).
   { sport, court, side, net (playing a friend), u, v, run, swing: { kind, age } | null, ball: { id, by, kind, seq, age, shot } | null, score } */
export function watch(tag, ms = Date.now(), hold = 0){
  const s = decode(tag); if (!s) return null; let late = (mod(ms - s.at*TICK + WRAP*TICK/2, WRAP*TICK) - WRAP*TICK/2)/1000; if (late < 0 || late > hold + 1) late = hold + .2;
  const kind = KINDS[s.swk], hit = s.seq && s.kind >= 1 && s.kind <= 7;
  return { sport: s.sport, court: s.court, side: s.side, net: s.link === 2, u: s.u, v: s.v, run: s.run, swing: kind ? { kind, age: s.swa + late } : null,
    ball: hit ? { id: `${s.side}.${s.nonce}.${s.seq}.${s.bvu}`, by: s.sby, kind: KINDS[s.kind], seq: s.seq, age: s.age + late, shot: { seq: s.seq, by: s.sby, kind: KINDS[s.kind], q: s.q, fault: s.fault, b: [s.bu, s.bv, s.bh, s.bvu, s.bvv, s.bvh, s.spin] } } : null,
    score: { pts: [s.a, s.b], games: [s.ga, s.gb] }, server: s.server }; }
// Of the two players on a court, whose ball is in the air now (the later shot)
export const latestBall = (a, b) => !a?.ball ? b?.ball || null : !b?.ball || a.ball.age <= b.ball.age ? a.ball : b.ball;
/* The flight of a watched ball: make one when ball.id changes, then ask at(age) each frame for { u, v, h, ... }, or null once it's dead. opts: the court's { scale } */
export function flight(sport, ball, opts = {}, engine = ENGINE){ const M = engine.newMatch(sport, opts); let t = 0; const ok = engine.applyShot(M, ball.shot, 0);
  return { id: ball.id, at(age){ if (!ok || !(age >= 0) || age > 8) return null; while (t < age - 1e-3){ const d = Math.min(.1, age - t); engine.step(M, d); t += d; } return M.ball; } }; }
