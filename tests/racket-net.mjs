// Tennis with a friend: tags, meeting up, and whole matches over a bad connection (late, dropped, repeated and out-of-order news).
import assert from 'node:assert/strict';
import fs from 'node:fs';
const url = f => 'data:text/javascript,' + encodeURIComponent(f), read = n => fs.readFileSync(new URL('../js/' + n, import.meta.url), 'utf8');
const EURL = url(read('racket.js')), E = await import(EURL), N = await import(url(read('racket-net.js').replace("'./racket.js'", JSON.stringify(EURL))));
const seeded = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m}: ${a} vs ${b}`);

// ---- tags ----
assert.ok(N.TAG_FITS); { const r = seeded(5);
  for (let i = 0; i < 3000; i++){ const x = (a, b) => Math.round((a + r()*(b - a))*100)/100 + 0, S = { sport: i % 2 ? 'tennis' : 'pickle', court: i % 6, side: i & 1, link: i % 3, nonce: i % 256, u: x(-18, 18), v: x(-9, 9), seq: i % 2000, sby: 1, kind: 1 + i % 7, bu: x(-15, 15), bv: x(-9, 9), bh: x(0, 3), bvu: x(-44, 44), bvv: x(-24, 24), bvh: x(-24, 24), spin: x(-1, 1), pseq: i % 2000, a: i % 15, b: 3, ga: 2, gb: 1 };
    const t = N.encode(S), D = N.decode(t); assert.equal(t.length, 40); assert.equal(JSON.stringify(t).length, 42); assert.equal(N.encode(D), t);
    for (const k in S) if (k === 'u' || k === 'v') near(D[k], S[k], .051, k); else assert.equal(D[k], S[k], k); }
  const good = N.encode({ sport: 'tennis', court: 2 }), bad = [null, undefined, 0, NaN, {}, [], () => 1, Symbol('x'), 'tennis', 'tennis:', good + 'x', good.slice(0, 39), good.replace('tennis', 'chess!'), 'tennis:' + '~'.repeat(33), 'tennis:' + '\u{1F3BE}'.repeat(16) + 'x', '__proto__:' + 'a'.repeat(30), { length: 40 }, 'x'.repeat(1e5)];
  for (const b of bad){ assert.equal(N.decode(b), null); assert.equal(N.watch(b), null); }
  let through = 0; const ABC = [...good].slice(7).concat([...N.encode({ u: 9, seq: 999, bu: 3.3, bvu: 12.21, spin: .4 })].slice(7), [...'!#$%()*+,-./0129ABCxyz{|}~ "\\<é\n']);
  for (let i = 0; i < 20000; i++){ let s = 'tennis:'; while (s.length < 40) s += ABC[Math.floor(r()*ABC.length)]; const D = N.decode(s); if (D){ through++; for (const k in D) if (k !== 'sport') assert.ok(Number.isFinite(D[k])); assert.ok(Math.abs(D.u) <= 20 && Math.abs(D.bvu) <= 45); } }
  N.encode({}); N.encode({ u: NaN, v: Infinity, seq: -4, court: 'x', bvu: 1e99, kind: {}, sport: '__proto__' });
  assert.equal(N.encode({ court: 99 }), N.encode({ court: 5 })); console.log(`tags: 40 characters, exact shots, junk refused (${through} of 20000 random strings looked real; all in range)`); }

// ---- a pretend world: computers with their own engines and a bad wire between them ----
function world(seed, { lo = .1, hi = .6, drop = .25, rep = .15, skew = 0, every = .25, sport } = {}){
  const r = seeded(seed), W = { t: 1.79e12 + seed*7919, all: [], r, hi, drop, bytes: 0, sent: 0, log: {} }; let mail = [];
  W.add = (key, o = {}) => { const c = { key, court: 0, skew: (r() - .5)*2*skew, next: 0, ev: [], on: true, frozen: false, level: 0, ...o }; c.now = () => W.t + c.skew;
    c.join = () => { c.L = N.makeLink({ sport, court: c.court, myKey: key, now: c.now, say: () => { c.next = 0; }, side: c.side || 0, rnd: r }); c.on = true; c.M = c.L.newMatch({ cpu: 1 - c.L.side, level: c.level, seed: seed*31 + key.length }); c.last = ''; }; c.join(); W.all.push(c); return c; };
  W.send = (c, tag) => { for (const d of W.all) if (d !== c) for (let n = r() < rep ? 2 : 1; n--;) if (r() >= W.drop || tag === '') mail.push({ at: W.t + (lo + r()*(W.hi - lo))*1000, to: d, from: c.key, tag }); };
  W.quit = c => { c.L.leave(); assert.equal(c.L.tag(c.M), ''); c.on = false; W.send(c, ''); };
  W.run = (secs, stop) => { const dt = 1/30; for (let T = 0; T < secs; T += dt){ W.t += dt*1000;
      if (mail.length){ const due = mail.filter(m => m.at <= W.t); if (due.length){ mail = mail.filter(m => m.at > W.t); for (const m of due) if (m.to.frozen) (m.to.held ||= new Map()).set(m.from, m.tag); else m.to.L.hear(m.from, m.tag, m.to.now()); } }
      for (const c of W.all){ if (!c.on || c.frozen) continue; if (c.held){ for (const [k, v] of c.held) c.L.hear(k, v, c.now()); c.held = null; }
        const me = c.L.side; if (c.M.phase !== 'over' && !c.idle) E.cpuStep(c.M, me, dt); const ev = E.step(c.M, dt, { [me]: { mv: c.M.mv[me] } }); ev.push(...c.L.step(c.M, dt)); c.ev.push(...ev.map(e => ({ ...e, T: W.t })));
        for (const e of ev) if (e.k === 'start'){ assert.equal(e.side, c.L.side); c.M = c.L.newMatch({ level: c.level }); } else if (e.k === 'left') c.M = c.L.newMatch({ cpu: 1 - c.L.side, level: c.level, seed: 9 });
        if ((c.next -= dt) <= 0){ c.next = every; const tag = c.L.tag(c.M); assert.ok(tag.length === 40); W.sent++; W.send(c, tag); } }
      if (stop?.()) return T; } return secs; };
  return W; }
const paired = (a, b) => a.L.state === 'playing' && b.L.state === 'playing' && a.L.peer === b.key && b.L.peer === a.key && a.L.side !== b.L.side && a.M.remote === b.L.side && b.M.remote === a.L.side;
const card = M => JSON.stringify(M.score), starts = c => c.ev.filter(e => e.k === 'start');

// ---- whole matches ----
function matches(name, n, opts, levels = [0, 1, 2, 3]){ let same = 0, done = 0, secs = 0, apart = 0, longest = 0, shots = 0, faults = 0, stuck = [], faultsApart = 0;
  for (let i = 0; i < n; i++){ const W = world(100 + i, opts), lv = levels[i % levels.length], a = W.add('ann', { level: lv }), b = W.add('bob', { level: lv }); let off = 0;
    const T = W.run(1500, () => { if (paired(a, b)){ if (card(a.M) !== card(b.M)){ off += 1/30; longest = Math.max(longest, off); apart += 1/30; } else off = 0; } return a.M.remote != null && a.M.phase === 'over' && b.M.remote != null && b.M.phase === 'over'; });
    W.run(1); secs += T; const over = a.M.phase === 'over' && b.M.phase === 'over'; done += over; shots += a.M.seq; if (!over) stuck.push(`${i}:${a.M.phase}/${b.M.phase} seq ${a.M.seq}/${b.M.seq}`);
    const f = c => c.ev.filter(e => e.k === 'fault' && e.n === 1).length; faults += f(a); faultsApart += Math.abs(f(a) - f(b));
    const w = c => c.ev.filter(e => e.k === 'over').at(-1)?.to; if (over && card(a.M) === card(b.M) && w(a) === w(b)) same++; assert.equal(starts(a).length, 1, `${name} ${i}: one start`); }
  console.log(`${name}: ${same}/${n} matches ended with the same winner and score (${done} finished), ${(secs/n/60).toFixed(1)} min and ${(shots/n).toFixed(0)} shots each; scores differed ${(apart/secs*100).toFixed(1)}% of the time, longest ${longest.toFixed(2)} s; first faults ${faults}, not seen alike ${faultsApart}${stuck.length ? '; STUCK ' + stuck.slice(0, 5).join(', ') : ''}`);
  assert.equal(same, n, name); if (!(opts.drop >= .5)) assert.equal(faultsApart, 0, 'line calls agree');   // (half the news lost: a missed first serve may never be heard of, only the second)
  return longest; }
const t0 = Date.now();
matches('good wire (.05-.15 s, no drops)', 4, { lo: .05, hi: .15, drop: 0, rep: 0 });
const L1 = matches('lossy wire (.1-.6 s, 25% dropped, repeats, reordering)', +process.env.N || 24, {}); assert.ok(L1 < 2.5, `scores apart for ${L1}`);
matches('awful wire (.2-1.2 s, 50% dropped)', +process.env.N || 5, { lo: .2, hi: 1.2, drop: .5 });
matches('clocks up to 10 s apart', 5, { skew: 5000 });
matches('pickleball, lossy wire', 12, { sport: 'pickle' });
console.log(`(${((Date.now() - t0)/1000).toFixed(1)} s)`);

// ---- meeting up ----
{ let worst = 0, sum = 0, n = 0, again = 0;
  for (let i = 0; i < 120; i++){ const W = world(500 + i), k = i % 2 ? ['zed', 'amy'] : ['amy', 'zed'], a = W.add(k[0], { side: i >> 1 & 1 }); W.run([0, .1, .4, 3][i % 4]); const b = W.add(k[1], { side: i >> 2 & 1 }), keep = a.L.side;
    const T = W.run(12, () => paired(a, b)); assert.ok(T < 12, `race ${i} never paired`); worst = Math.max(worst, T); sum += T; n++; if (i % 4 === 3) assert.equal(a.L.side, keep, 'whoever was waiting keeps their side');
    W.run(6); assert.ok(paired(a, b), `race ${i} came apart`); assert.equal(a.M.net.split(':')[1], b.M.net.split(':')[1]); assert.equal(starts(a).at(-1).server, starts(b).at(-1).server); again += starts(a).length + starts(b).length > 2; }
  console.log(`meeting: 120 of 120 pairs settled on opposite sides, ${(sum/n).toFixed(1)} s on average, ${worst.toFixed(1)} s at worst; ${again} needed a second start`); }
{ let worst = 0; for (let i = 0; i < 60; i++){ const W = world(900 + i), r = W.r, c = ['a', 'b', 'c', 'd'].slice(0, 3 + i % 2).sort(() => r() - .5).map(k => { const x = W.add(k); W.run(r()*.8); return x; });
    const ok = () => { const p = c.filter(x => c.some(y => x !== y && paired(x, y))); return p.length === (c.length & ~1); }; const T = W.run(20, ok); assert.ok(T < 20, `crowd ${i}: ${c.map(x => x.key + '>' + x.L.peer + ' ' + x.L.state)}`); worst = Math.max(worst, T); W.run(8); assert.ok(ok(), `crowd ${i} came apart`);
    if (c.length === 3) assert.ok(c.find(x => x.L.state !== 'playing').L.full, 'the third knows the court is taken'); }
  console.log(`crowds: three or four arriving together always made pairs, ${worst.toFixed(1)} s at worst`); }
{ const W = world(31), a = W.add('ann'), b = W.add('bob', { court: 1 }); W.run(8); assert.equal(a.L.state, 'alone'); assert.equal(b.L.state, 'alone'); assert.equal(N.watch(a.L.tag(a.M)).court, 0); }

const agree = (W, a, b) => assert.ok(W.run(4, () => card(a.M) === card(b.M)) < 4, `scores differ: ${card(a.M)} ${card(b.M)}`);   // (news of the latest point may still be on its way)
// ---- leaving, pausing, vanishing ----
{ const W = world(41), a = W.add('ann'); W.run(3); const b = W.add('bob'); W.run(60, () => a.M.score.pts[0] + a.M.score.pts[1] > 0); W.run(3); assert.ok(paired(a, b));
  W.quit(b); W.run(2); assert.equal(a.L.state, 'alone'); assert.ok(a.ev.some(e => e.k === 'left')); assert.equal(a.M.remote, null); W.run(20); assert.ok(a.M.seq > 0, 'plays the computer');
  const w = N.watch(a.L.tag(a.M)); assert.ok(w.ball && !w.net); b.join(); W.run(6); assert.ok(paired(a, b)); assert.equal(starts(a).length, 2); W.run(90); agree(W, a, b);
  // a short pause, then a long one: the same match goes on
  for (const [secs, lost] of [[4, 0], [12, 1]]){ const net = a.M.net, before = b.M.score.pts.join() + b.M.score.games.join(); b.frozen = true; W.run(secs); assert.equal(a.L.state, lost ? 'lost' : 'playing'); b.frozen = false; W.run(3); assert.ok(paired(a, b), 'back'); assert.equal(a.M.net, net); assert.equal(!!a.ev.some(e => e.k === 'back'), !!lost); const seq = a.M.seq; W.run(60); assert.ok(a.M.seq > seq + 4, `play goes on after a ${secs} s pause: ${seq} -> ${a.M.seq}`); agree(W, a, b); }
  // gone for good, then back after we moved on: a new match
  b.frozen = true; W.run(40); assert.equal(a.L.state, 'alone'); b.frozen = false; W.run(8); assert.ok(paired(a, b)); assert.equal(starts(a).length, 3); W.run(60); agree(W, a, b); assert.ok(a.M.seq > 3);
  // rather play the computer than wait
  b.frozen = true; W.run(8); assert.equal(a.L.state, 'lost'); a.L.free(); a.M = a.L.newMatch({ cpu: 1 - a.L.side }); W.run(5); assert.notEqual(a.L.state, 'lost'); assert.ok(a.M.remote == null); b.on = false;
  console.log('leaving, coming back, 4 s and 12 s pauses, 40 s away, and giving up on them: all fine'); }
{ const W = world(55), a = W.add('ann'), b = W.add('bob'); W.run(40); const one = a.M.net; assert.ok(a.L.rematch()); b.L.rematch(); W.run(5); assert.ok(paired(a, b)); assert.notEqual(a.M.net, one); assert.equal(a.M.net.split(':')[1], b.M.net.split(':')[1]); W.run(60); agree(W, a, b); assert.ok(a.M.seq > 3, 'a new match'); }

// ---- scores that disagree, and stuck balls ----
{ let worst = 0, n = 0; for (let i = 0; i < 20; i++){ const W = world(700 + i), a = W.add('ann'), b = W.add('bob'); W.run(200, () => a.M.pt && b.M.pt && a.M.pt.seq === b.M.pt.seq && a.M.seq === b.M.seq && a.M.seq > 12); W.run(1.5); if (a.M.pt.seq !== b.M.pt.seq) continue;
    const x = a.L.tag(a.M), caller = N.decode(x).mine ? a : b, bad = caller === a ? b : a; bad.M.score.pts = [3, 1]; bad.M.score.games = [1, 1]; if (card(bad.M) === card(caller.M)) continue; n++; worst = Math.max(worst, W.run(10, () => card(a.M) === card(b.M))); }
  console.log(`a wrong score puts itself right in ${worst.toFixed(2)} s at worst (${n} tries)`); assert.ok(n > 9); assert.ok(worst < 2); }
{ const W = world(77), a = W.add('ann'), b = W.add('bob'); W.run(5); const shot = by => ({ by, kind: 'serve', q: .5, fault: 0, b: [by ? 11.9 : -11.9, by ? -1 : 1, 2.4, by ? -17 : 17, by ? 3.4 : -3.4, .6, .2] });   // both think it was their serve
  const n = Math.max(a.M.seq, b.M.seq) + 1; for (const c of [a, b]) E.applyShot(c.M, { ...shot(c.L.side), seq: n }, 0); W.run(12); const s = a.M.seq; W.run(40); assert.ok(a.M.seq > s + 3, 'a jam clears itself'); agree(W, a, b); console.log('two serves at once: the jam clears itself'); }

// ---- junk and cheats ----
{ const W = world(88), r = W.r, a = W.add('ann'), b = W.add('bob'); W.run(6); const all = [];
  for (let i = 0; i < 1500; i++){ W.run(1/30); const t = b.L.tag(b.M), j = Math.floor(r()*40), S = { sport: 'tennis', court: 0 }; for (const k of Object.keys(N.decode(t))) if (!S[k]) S[k] = (r() - .4)*10**(r()*5); const junk = [null, undefined, 7, {}, t.slice(0, j), t.slice(0, j) + '~' + t.slice(j + 1), N.encode(S), 'tennis:', '\u0000'.repeat(40)][i % 9]; a.L.hear(i % 3 ? 'troll' + i % 40 : '__proto__', junk); all.push(junk);
    const torn = t.slice(0, j) + '~' + t.slice(j + 1); if (i % 5 === 0 && j > 6 && !N.decode(torn)) a.L.hear('bob', torn, a.now()); for (const p of a.M.players) assert.ok(Number.isFinite(p.u + p.v + p.run) && Math.abs(p.u) < 20 && Math.abs(p.v) < 10); }
  assert.ok(paired(a, b), 'strangers cannot break up a match'); W.run(40); agree(W, a, b);
  const cheat = { ...N.decode(b.L.tag(b.M)), seq: 2047, sby: b.L.side, kind: 3, pseq: 2047, mine: 1, ga: 5 }; cheat.at = (cheat.at + 60) % 8192; const sc = card(a.M), q = a.M.seq; a.L.hear('bob', N.encode(cheat), a.now()); a.L.step(a.M, 1/60); assert.equal(card(a.M), sc); assert.ok(a.M.seq <= q + 1); console.log('junk and impossible news: ignored, the match goes on'); }

// ---- people watching ----
{ const W = world(99), a = W.add('ann'), b = W.add('bob'); let n = 0, off = 0, F = null, late = 0; W.run(5);
  W.run(60, () => { const wa = N.watch(a.L.tag(a.M), W.t), wb = N.watch(b.L.tag(b.M), W.t), l = N.latestBall(wa, wb); if (!l || !(l.age < 1)) return; assert.ok(wa.u < 0 === (wa.side === 0)); if (F?.id !== l.id) F = N.flight('tennis', l); const p = F.at(l.age), M = l.by === a.L.side ? a.M : b.M;
    if (p && M.shot.seq === l.seq && M.phase === 'rally'){ n++; const d = Math.hypot(p.u - M.ball.u, p.v - M.ball.v, p.h - M.ball.h); off += d; late = Math.max(late, d); } });
  assert.ok(n > 100); console.log(`onlookers see the ball ${(off/n).toFixed(2)} m from where the hitter does (${late.toFixed(2)} at worst, ${n} looks)`); assert.ok(off/n < .8); }
console.log(`racket-net ok (${((Date.now() - t0)/1000).toFixed(1)} s)`);
