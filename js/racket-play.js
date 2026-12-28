/* Racket games in the world: tennis at Reed Park and pickleball at PicklePop are the same game on different courts. The rules, the ball and the
   computer player are js/racket.js; playing a friend is js/racket-net.js; rackets, balls, swings and sounds are js/racket-look.js. This file joins
   them to the game: starting and stopping, the stick and the Hit button, the view, the score, and what other players nearby see.
   A court: { id, sport, n (0..5: friends can join; else null), y (ground), x, z (middle of the net, meters), a (world angle of +u), back (room for the
   camera behind the baseline), scale, name, coach: name of the computer player }. Seen along +u, +v is to the right. */
import { newMatch, step, swing, cpuStep, predict, scoreText, SPORTS } from './racket.js';   // (no ?v here: racket-net.js imports the same copy)
import { makeLink, decode, watch, latestBall, flight } from './racket-net.js?v=1';
import { makeLook, SWING_LEN } from './racket-look.js?v=1';

export function makePlay(A){   // A: what the game lends (see racketApi in index.html)
  const { THREE, U } = A, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), look = makeLook({ THREE, U, canvasTex: A.canvasTex, std: A.std });
  let snd = null, W = null, hud = null, kit = {}, foe = null; const seen = new Map(), idle = new Map();
  const xz = (c, u, v) => { const ca = Math.cos(c.a), sa = Math.sin(c.a); return [c.x + ca*u - sa*v, c.z + sa*u + ca*v]; };
  const uv = (c, x, z) => { const ca = Math.cos(c.a), sa = Math.sin(c.a), dx = x - c.x, dz = z - c.z; return [dx*ca + dz*sa, dz*ca - dx*sa]; };
  const faceOf = (c, side) => c.a + (side ? Math.PI : 0);
  const ballFor = (c, key) => { const g = new THREE.Group(), b = look.ball(c.sport); g.add(b); g.userData.noBatch = true; g.position.set(c.x, c.y, c.z); g.rotation.y = -c.a; A.world().add(g); return { g, b, key }; };
  const racketFor = (sport, color) => { const r = look.racket(sport, color); r.userData.noBatch = true; A.world().add(r); return r; };
  const drop = o => { o?.parent?.remove(o); };
  const level = () => clamp(A.save().racketLv ?? 0, 0, 3);

  // ---- the score, small, at the top: only while you play
  function drawHud(){ if (!hud){ hud = document.createElement('div'); hud.id = 'racketHud'; hud.innerHTML = '<b></b><span></span><i></i>'; document.body.appendChild(hud); }
    const M = W?.M; hud.hidden = !M || A.paused(); if (!M) return; const s = scoreText(M, W.side), t = [W.pal ? `You and ${A.nameOf(W.L.peer) || 'your friend'}` : `You and ${W.ct.coach}`, s.points, s.games ? `Games ${s.games}` : ''];
    [...hud.children].forEach((e, i) => { if (e.textContent !== t[i]) e.textContent = t[i]; }); hud.classList.toggle('mine', !!s.serving); }

  // ---- start, stop
  const opts = (ct, side) => ({ level: level(), seed: Date.now() & 0xffffff, server: side, cpu: 1 - side, scale: ct.scale, back: ct.back, side: ct.wide });
  const fresh = w => w.L ? w.L.newMatch(opts(w.ct, w.side)) : newMatch(w.ct.sport, opts(w.ct, w.side));
  function start(ct){ const o = A.ocean(); if (!o || A.paused()) return; A.initAudio(); snd ??= look.sounds(A.sfx);
    const side = ct.coachHere ? 0 : uv(ct, o.x*U, o.y*U)[0] > 0 ? 1 : 0;   // (outdoors you play the end you walked up to)
    W = { k: 'racket', ct, side, M: null, L: null, pal: false, ex: o.x, ey: o.y, ea: o.ang, t0: A.time(), tapT: -9, cam: null, ph: 0, said: 0 };
    if (ct.n != null && A.online()) W.L = makeLink({ sport: ct.sport, court: ct.n, side, myKey: A.myKey(), now: A.clock, say: A.sendNow });
    W.M = fresh(W); o.workout = W; place(o); A.setCam(o.ang); A.busy(true); A.coach('');
    A.banner(ct.sport === 'tennis' ? `🎾 Tennis with ${ct.coach}` : `🏓 Pickleball with ${ct.coach}`, W.L ? `${ct.sport === 'tennis' ? 'Tap Serve to toss the ball, then tap again to hit it' : 'Tap to serve, then tap to hit'}. A friend can join you on the other side` : 'Tap to serve, then tap again when the ball comes to you'); }
  function stop(){ const o = A.ocean(), w = W; if (!w) return; W = null; w.L?.leave(); if (hud) hud.hidden = true; A.busy(false); A.sendNow();
    o.x = w.ex; o.y = w.ey; hideKit(); const s = scoreText(w.M, w.side); if (w.M.t > 8) A.banner('Good game!', s.games ? `Games ${s.games}` : s.points); }
  function hideKit(){ if (kit.body) look.relax(kit.body); for (const k of ['me', 'ball']) drop(kit[k]?.g || kit[k]); kit = {}; if (foe){ foe.m.visible = false; A.humanSync(foe.m); drop(foe.rk); foe.rk = null; } }
  function place(o){ const P = W.M.players[W.side], [x, z] = xz(W.ct, P.u, P.v); o.x = x/U; o.y = z/U; o.ang = faceOf(W.ct, W.side); }

  // ---- every frame
  const f = () => W.side ? -1 : 1, stick = () => { const s = A.moveInput(); return s.m > .15 ? [s.y*f(), s.x*f()] : [0, 0]; };
  function tick(o, w, dt){ if (w !== W) return A.stopWorkout(); const c = w.ct, M = w.M; o.vx = o.vy = 0; o.walking = false; o.idle = 0; o.gh = c.y;
    if (!w.pal) cpuStep(M, 1 - w.side, dt);
    const ev = step(M, Math.min(dt, .1), { [w.side]: { mv: stick() } });
    if (w.L){ const here = new Set(); for (const [k, tag, at] of A.tags()){ here.add(k); w.L.hear(k, tag, at); } if (w.L.peer && !here.has(w.L.peer)) w.L.hear(w.L.peer, null); const more = w.L.step(M, dt) || []; for (const e of more) if (['start', 'lost', 'back', 'left'].includes(e.k)) friend(w, e); else ev.push(e); }
    for (const e of ev) hear(w, e); w.ph += dt*10.5; place(o); drawHud(); }
  function friend(w, e){ const n = A.nameOf(e.peer) || 'A friend';
    if (e.k === 'start'){ const again = w.pal; w.side = e.side; w.pal = true; w.cam = null; w.wonT = null; w.M = w.L.newMatch(opts(w.ct, w.side)); A.setCam(faceOf(w.ct, w.side)); hideKit(); A.banner(again ? 'New match!' : `${n} is playing you!`, w.ct.sport === 'tennis' ? 'First to 3 games' : 'First to 5'); A.sfx(880, .15, 'triangle', .05); A.sfx(1174, .2, 'triangle', .05, .12); }
    else if (e.k === 'lost') A.coach(`Waiting for ${n}...`, 4); else if (e.k === 'back') A.coach(`${n} is back!`, 2);
    else { w.pal = false; w.wonT = null; hideKit(); w.M = fresh(w); A.banner(`${n} left the court`, `${w.ct.coach} will play you`); } }
  function hear(w, e){ const M = w.M, me = w.side, b = kit.ball?.b;
    if (e.k === 'toss') snd.toss(); if (e.k === 'hit') M.sport === 'pickle' ? snd.paddle(e.q ?? .6) : snd.hit(e.q ?? .6, e.kind);
    if (e.k === 'hit' && e.by === me && e.q > .8) A.coach(e.kind === 'serve' ? 'Great serve!' : 'Great shot!', 1);
    if (e.k === 'bounce'){ snd.bounce(); b?.puff(e.at); } if (e.k === 'net') snd.net();
    if (e.k === 'fault') A.coach(e.n > 1 ? 'Double fault' : 'Fault. Second serve', 1.6); if (e.k === 'let') A.coach('Let! Serve again', 1.6);
    if (e.k === 'point'){ const won = e.to === me; w.wonT = A.time(); w.won = won; snd.point(won); const s = scoreText(M, me); A.coach(`${e.why?.[me] || (won ? 'Your point!' : 'Their point')} ${M.phase === 'over' ? '' : s.points}`, 2.4); }
    if (e.k === 'game' && M.phase !== 'over') A.coach(`${e.to === me ? 'You won the game!' : 'They won the game.'} Games ${scoreText(M, me).games}`, 2.6);
    if (e.k === 'over'){ const won = e.to === me; A.coach(''); A.banner(won ? '🏆 You win!' : 'Good match!', `${scoreText(M, me).games || scoreText(M, me).points}. Tap Play again for another`); if (won){ const S = A.save(); S.racketWins = (S.racketWins || 0) + 1; if (S.racketWins % 2 === 0 && !w.pal) S.racketLv = Math.min(3, level() + 1); A.persist(); snd.win(); } } }   // (it gets a little harder every second match you win)
  function tap(w){ const M = w.M; if (M.phase === 'over'){ w.wonT = null; if (w.pal) w.L.rematch(); else w.M = fresh(w); return; }
    const r = swing(M, w.side, { aim: stick() }); if (r && !r.ok && r.why && A.time() - w.said > 2){ w.said = A.time(); A.coach(r.why, 1.4); } }
  function label(w){ const M = w.M; if (M.phase === 'over') return '🎾 Play again'; if ((M.phase === 'serve' || M.phase === 'toss') && M.server === w.side) return M.phase === 'toss' ? '🎾 Hit it!' : w.ct.sport === 'pickle' ? '🏓 Serve' : '🎾 Serve'; return w.ct.sport === 'pickle' ? '🏓 Hit!' : '🎾 Hit!'; }

  // ---- the view: high behind your baseline, following you half way across, always looking up the court
  function cam(w, dt, pos, at, aspect){ const c = w.ct, P = w.M.players[w.side], s = f(), S = SPORTS[c.sport], half = S.len/2*(c.scale || 1), tall = aspect < 1, C = w.cam ??= { u: P.u, v: P.v*.6 }, e = 1 - Math.exp(-dt*5);
    C.u += (P.u - C.u)*e; C.v += (P.v*(tall ? .8 : .6) - C.v)*e;
    const want = tall ? 6.4 : 5, back = Math.min(want, half + (c.room ?? c.back ?? 6.2) - .5 - Math.abs(C.u)), low = want - back, up = c.roof ? Math.min(c.roof - .35, 2.6) : (tall ? 4.1 : 3.1) + low*.55,   // (backed up to the fence the camera goes up instead)
      [x, z] = xz(c, C.u - s*back, C.v), [lx, lz] = xz(c, C.u + s*((tall ? 7 : 8.5) - low*(c.roof ? 0 : 1.2)), C.v*.7);
    pos.set(x, c.y + up, z); at.set(lx, c.y + (tall ? .1 : .7), lz); }

  // ---- drawing people
  // what a player's body is doing now, from the match: tossing, swinging at the ball where it really is, turning with the racket back as it comes, or waiting
  function swingOf(P, M, side, w){ const f = side ? -1 : 1, age = M.t - (P.swT ?? -9), S = M.shot, B = M.ball, own = S && S.by === side && Math.abs(M.t - (M.hitT ?? -9)) < 1.2, D = P.run > .12 ? [Math.cos(P.dir)*f*P.run, Math.sin(P.dir)*f*P.run] : [0, 0], q = { mv: D, run: P.run > .12 };
    if (w?.wonT && (M.phase === 'point' || M.phase === 'over') && A.time() - w.wonT > .5 && age > .8) return { ...q, kind: w.won === (side === w.side) ? 'cheer' : 'sad', t: A.time() - w.wonT - .5, run: false, mv: [0, 0] };
    if (M.phase === 'toss' && M.server === side && !M.press?.[side]) return { ...q, kind: 'toss', t: M.t - M.phT };
    const m = B && B.by !== side && M.phase === 'rally' ? predict(M).meet : null, pb = m && M.plan?.ball;
    if (age >= 0 && age < (SWING_LEN[P.swK] || .85)){ const at = own ? [S.b[0], S.b[1], S.b[2], S.p?.[0] ?? P.u, S.p?.[1] ?? P.v] : pb ? [pb[0], pb[1], m[2], P.u, P.v] : null; return { ...q, kind: P.swK || 'forehand', t: age, ...(at && P.swK !== 'serve' ? { side: (at[1] - at[4])*f, front: (at[0] - at[3])*f, h: at[2] } : {}) }; }
    return m && m[3] < .95 ? { ...q, kind: 'ready', t: age, prep: clamp(1.15 - m[3]/.95, 0, 1), side: ((pb ? pb[1] : B.v) - P.v)*f < 0 ? -.7 : .7 } : { ...q, kind: 'ready', t: 9 }; }
  function person(m, rk, c, P, side, sw, ph){ const [x, z] = xz(c, P.u, P.v), human = m.userData.kind === 'swimmer', q = { ...sw, ph, sport: c.sport, now: A.time() }; m.visible = true; m.position.set(x, c.y + (human ? 1.2 : .12), z); m.rotation.set(0, -faceOf(c, side), human ? Math.PI/2 : 0);
    if (human) A.poseWalk(m, sw.run ? ph : 0, !!sw.run); m.userData.rkHold = [rk, look.poseSwing(m, q) || q]; rk.visible = true; if (human) A.shade?.(m, c.y, sw.run ? 1.3 : 2.4); }
  // the racket goes in the hand once the real body has moved (after humanSync)
  function grip(m){ const h = m.userData.rkHold; if (!h) return; m.userData.rkHold = null; h[0].visible = m.visible; if (m.visible) look.placeRacket(h[0], m, h[1]); }
  function pose(m){ const w = W; if (!w) return; kit.body = m; kit.me ??= racketFor(w.ct.sport, 0x1e88e5); person(m, kit.me, w.ct, w.M.players[w.side], w.side, swingOf(w.M.players[w.side], w.M, w.side, w), w.ph); }
  function drawFoe(c, M, side, w, dt){ if (!foe){ const m = A.buildModel('swimmer'); m.rotation.order = 'YZX'; m.userData.npcK = -7; A.world().add(m); A.dress(m, 11); foe = { m, ph: 0 }; }
    foe.rk ??= racketFor(c.sport, 0xe5484d); foe.ph += dt*10.5; foe.m.visible = true; const P = M.players[side]; person(foe.m, foe.rk, c, P, side, M.idle || swingOf(P, M, side, w), foe.ph); A.humanSync(foe.m); grip(foe.m); }
  function draw(dt){ const w = W; for (const [m, s] of seen) if (A.time() - s.t > .6 || !m.parent){ drop(s.rk); look.relax(m); m.userData.rkHold = null; seen.delete(m); }
    drawGames(dt);
    if (!w){ coachIdle(dt); return; } const c = w.ct, M = w.M; if (kit.ball && kit.ball.key !== c.id){ drop(kit.ball.g); kit.ball = null; } kit.ball ??= ballFor(c, c.id);
    const B = M.ball, p = predict(M), mine = B && B.by === 1 - w.side; kit.ball.g.visible = !!B; if (B) kit.ball.b.set({ u: B.u, v: B.v, h: B.h, speed: Math.hypot(B.vu, B.vv, B.vh), land: B.bounces ? null : p.land, meet: mine ? p.meet : null, hint: mine && level() < 3, time: A.time() }); else kit.ball.b.set(null);
    if (!w.pal) drawFoe(c, M, 1 - w.side, w, dt); }
  function coachIdle(dt){ const o = A.ocean(); if (!o) return; let best = null, bd = 45; for (const c of A.courts()) if (c.coachHere){ const d = Math.hypot(o.x*U - c.x, o.y*U - c.z); if (d < bd){ bd = d; best = c; } }   // the computer player waits on the court, warming up
    if (!best){ if (foe?.m.visible){ foe.m.visible = false; A.humanSync(foe.m); drop(foe.rk); foe.rk = null; } return; }
    const t = A.time(), S = SPORTS[best.sport], k = t % 3, P = { u: S.len/2*(best.scale || 1) - .3, v: Math.sin(t*.6)*.8 }; drawFoe(best, { idle: k < .85 ? { kind: Math.floor(t/3) % 2 ? 'forehand' : 'backhand', t: k } : { kind: 'ready', t: 9, run: true, mv: [0, Math.cos(t*.6) > 0 ? -.4 : .4] }, players: [P, P] }, 1, null, dt*.6); }


  // ---- other players: someone you're playing, or a match you're walking past
  function other(m, tag){ const now = A.time(); let s = seen.get(m); const hold = s && s.tag === tag ? now - s.tagT : 0, q = watch(tag, A.clock(), hold); if (!q) return; const c = A.courts().find(c => c.n === q.court && c.sport === q.sport); if (!c) return;
    if (!s) seen.set(m, s = { rk: racketFor(c.sport, 0xe5484d), ph: 0, u: q.u, v: q.v, swAt: -9 }); if (s.tag !== tag){ s.tag = tag; s.tagT = now; }
    const dt = clamp(now - (s.t ?? now), 0, .1); s.t = now; s.c = c; s.q = q; s.ph += dt*10.5; const w = W, mine = w?.pal && w.ct === c && A.isKey(m, w.L.peer);
    if (mine){ const k = 1 - w.side; s.play = true; person(m, s.rk, c, w.M.players[k], k, swingOf(w.M.players[k], w.M, k, w), s.ph); return; }   // (the one you're playing: where your own copy of the match has them)
    s.play = false; const e = 1 - Math.exp(-dt*9), f = q.side ? -1 : 1, du = q.u - s.u, dv = q.v - s.v, far = Math.hypot(du, dv); if (far > 5){ s.u = q.u; s.v = q.v; } else { s.u += du*e; s.v += dv*e; }
    if (q.swing && Math.abs((now - q.swing.age) - s.swAt) > .5){ s.swAt = now - q.swing.age; s.swK = q.swing.kind; } const age = now - s.swAt, run = far > .25;
    person(m, s.rk, c, { u: s.u, v: s.v }, q.side, { run, mv: run ? [du/far*f*.8, dv/far*f*.8] : [0, 0], ...(age < (SWING_LEN[s.swK] || .85) && age >= 0 ? { kind: s.swK, t: age } : { kind: 'ready', t: 9 }) }, s.ph); }
  // the ball of a match nearby, flown from its last shot; and somebody playing the computer has their opponent there too
  const games = new Map();
  function drawGames(dt){ for (const [m, s] of seen) if (s.q && !s.play && !(W && W.ct === s.c)){ const id = s.c.id, g = games.get(id) || { c: s.c, t: 0 }; games.set(id, g); if (g.t !== A.time()){ g.t = A.time(); g.a = null; g.n = 0; } g.n++; g.side = s.q.side; g.a = latestBall({ ball: g.a }, { ball: s.q.ball }); g.held = A.time() - s.tagT; g.solo = !s.q.net; }
    for (const [id, g] of games){ if (g.t !== A.time()){ drop(g.ball?.g); drop(g.rk); if (g.m){ g.m.visible = false; A.humanSync(g.m); drop(g.m); } games.delete(id); continue; } const S = SPORTS[g.c.sport], b = g.a; g.ball ??= ballFor(g.c, id);
      if (b && g.f?.id !== b.id) g.f = flight(g.c.sport, b, { scale: g.c.scale }); const B = b && g.f?.at(b.age + 0); g.ball.g.visible = !!B; if (B) g.ball.b.set({ u: B.u, v: B.v, h: B.h, speed: Math.hypot(B.vu, B.vv, B.vh), land: null, meet: null, hint: false, time: A.time() }); else g.ball.b.set(null);
      if (g.solo && g.n === 1 && !(foe?.m.visible && g.c.coachHere)){ if (!g.m){ g.m = A.buildModel('swimmer'); g.m.rotation.order = 'YZX'; g.m.userData.npcK = -7; A.world().add(g.m); A.dress(g.m, 11); g.rk = racketFor(g.c.sport, 0xe5484d); g.v = 0; }
        const k = 1 - g.side, want = B && B.by === g.side ? clamp(B.v, -4, 4) : 0, d = clamp(want - g.v, -4*dt, 4*dt), f = k ? -1 : 1; g.v += d; if (b && b.by === k && b.id !== g.hit){ g.hit = b.id; g.hitT = A.time() - Math.min(.5, b.age); } const age = A.time() - (g.hitT ?? -9), run = Math.abs(d) > dt;
        person(g.m, g.rk, g.c, { u: f*-(S.len/2*(g.c.scale || 1) + .3), v: g.v }, k, { run, mv: [0, run ? Math.sign(d)*f*.8 : 0], ...(age < .85 ? { kind: b?.kind || 'forehand', t: age + .16 } : { kind: 'ready', t: 9 }) }, A.time()*10); A.humanSync(g.m); grip(g.m); }
      else if (g.m){ g.m.visible = false; A.humanSync(g.m); if (g.rk) g.rk.visible = false; } } }

  // ---- where you can start: anywhere on or beside a court
  function spot(o){ if (!o) return null; for (const c of A.courts()){ if (Math.abs(o.x*U - c.x) + Math.abs(o.y*U - c.z) > 40 || Math.abs((o.gh ?? c.y) - c.y) > 1.5) continue; const [u, v] = uv(c, o.x*U, o.y*U), S = SPORTS[c.sport], k = c.scale || 1; if (Math.abs(u) < S.len/2*k + 4 && Math.abs(v) < (c.sport === 'tennis' ? 7.2 : 4)){ const w = [...A.tags()].map(([key, t]) => [key, decode(t)]).find(([, d]) => d && d.court === c.n && d.sport === c.sport && d.link < 2);
      return { label: `${c.sport === 'pickle' ? '🏓' : '🎾'} Play ${w ? A.nameOf(w[0]) || 'them' : c.sport === 'pickle' ? 'pickleball' : 'tennis'}`, go: () => start(c) }; } } return null; }
  return { spot, start, stop, grip, step: tick, tap, label, cam, pose, draw, other, get W(){ return W; }, tag: w => w.L ? w.L.tag(w.M) : '', look };
}
