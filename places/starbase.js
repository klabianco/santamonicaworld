// Starbase, Boca Chica, Texas — Earthskip 1:1 Living SpaceX Orbital Launch Site (20-Iteration Accuracy Build)
// Orchestrates modular scene builders:
//   - ./starbase-env.js      (Boca Chica terrain apron, South Bay tidal flats, Highway 4 poles/signs/fences, Village, Beach)
//   - ./starbase-vehicles.js (Super Heavy w/ waffle grid fins, Starship w/ silver flaps, Lattice Cranes, Cybertruck, LOX Semi, SPMT)
//   - ./starbase-campus.js   (Twin 146 m Mechazilla Pad A & Pad B, 22 m OLM A, 2026 Tank Farm, 3D STARBASE Wall, Rocket Garden, Starfactory)

import { buildEnvironment } from './starbase-env.js';
import { makeSteelTex, makeCyberSteelTex, makeShipHullTex, buildCybertruck } from './starbase-vehicles.js';
import {
  buildCampus,
  TOWER_A,
  OLM_A,
  TOWER_B,
  OLM_B,
  LAUNCH_CTRL,
  OLM_H,
  BOOSTER_H,
  TOWER_H,
  PAD_DIR_A,
  ARM_OPEN,
  ARM_CLOSED,
  CATCH_PIN_OFFSET,
} from './starbase-campus.js';

// Exact world coordinates of the Flight Director Launch Console inside SpaceX Launch Control (Starfactory Production Complex)
const LC_CONSOLE_X = LAUNCH_CTRL.x + (-1.6) * Math.sin(LAUNCH_CTRL.ry);
const LC_CONSOLE_Y = LAUNCH_CTRL.y - (-1.6) * Math.cos(LAUNCH_CTRL.ry);
const nearCybertruck = (px, py) => px != null && py != null && Math.hypot(px - S.ct.x, py - S.ct.y) < 5.4;
const atLaunchControl = (px, py) => px != null && py != null && Math.hypot(px - LC_CONSOLE_X, py - LC_CONSOLE_Y) < 5.6;

const CAM_MODES = [
  { id: 'player', nextLabel: '🎬 Auto' },
  { id: 'auto', nextLabel: '📷 Tower' },
  { id: 'tower', nextLabel: '📷 Pad Cam' },
  { id: 'olm', nextLabel: '📷 Booster' },
  { id: 'booster', nextLabel: '📷 Player' },
];

const S = {
  built: false,
  pk: null,
  placeRef: null,
  W3: null,
  Z0: 2.4,
  // Campus animated refs
  booster: null,
  ship: null,
  carriage: null,
  armL: null,
  armR: null,
  qdArm: null,
  towerLift: null,
  catchSparks: null,
  liftRiding: false,
  liftY: 8.0,
  liftDir: 1,
  bPlume: null,
  sPlume: null,
  jellyfish: null,
  trenchJet: null,
  delugeJets: null,
  delugeWaterTex: null,
  delugeCurtain: null,
  deluge: null,
  delugePuffs: [],
  delugeAge: 0,
  delugeAudioT: 0,
  colliders: [],
  bumpT: 0,
  padGlow: null,
  padLight: null,
  shockRing: null,
  nightBeams: [],
  padNightLight: null,
  signLight: null,
  padBFire: null,
  padBLight: null,
  padBVents: [],
  padBTestT: 0,
  beacons: [],
  ventPuffs: [],
  shipVents: [],
  flareFlame: null,
  flareLight: null,
  surfStrips: [],
  sunShimmer: null,
  masseyVents: [],
  surfAudioT: 0,
  tankerG: null,
  drawMonitor: null,
  heliG: null,
  hRotor: null,
  gulls: [],
  hwyCars: [],
  ctDust: [],
  optimusBots: [],
  dustIdx: 0,
  dustT: 0,
  lastMonTxt: '',
  // Synthesized WebAudio broadband rocket roar engine
  audioCtx: null,
  noiseBuf: null,
  gateBar: null,
  ledIdle: null,
  ledWarn: null,
  // Drivable Cybertruck state
  ct: {
    group: null,
    wheels: [],
    rearBarMat: null,
    headBeams: null,
    active: false,
    x: -114.5,
    y: -92.1,
    ang: -0.285,
    speed: 0,
    steer: 0,
    wheelSpin: 0,
    humT: 0,
  },
  // Diegetic HUD & webcast camera
  actBtn: null,
  actKind: '',
  driveHud: null,
  driveMphEl: null,
  proxEl: null,
  webcast: null,
  wcClock: null,
  wcPhase: null,
  wcShSpeed: null,
  wcShAlt: null,
  wcLox: null,
  wcCh4: null,
  wcSsSpeed: null,
  wcSsAlt: null,
  wcSsLox: null,
  wcSsCh4: null,
  wcDots: [],
  wcShipDots: [],
  wcSteps: [],
  wcArcDot: null,
  wcCtrlRow: null,
  wcResetBtn: null,
  wcCamBtn: null,
  camIdx: 0,
  wasInStarbase: false,
  // Launch sequence
  phase: 'idle',
  t: 0,
  missionT: 0,
  lastAlt: OLM_H,
  lastShipAlt: OLM_H + BOOSTER_H,
  shipVelKmh: 0,
  lastBeep: 99,
  sonicBoomDone: false,
  rumbleT: 0,
  api: null,
};

function getNoiseAudio() {
  try {
    if (!S.audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      S.audioCtx = new AC();
    }
    if (S.audioCtx.state === 'suspended') S.audioCtx.resume().catch(() => {});
    if (!S.noiseBuf) {
      const len = S.audioCtx.sampleRate * 2;
      const buf = S.audioCtx.createBuffer(1, len, S.audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = .99765 * b0 + w * .099046;
        b1 = .96300 * b1 + w * .2965164;
        b2 = .57000 * b2 + w * 1.0526913;
        data[i] = (b0 + b1 + b2 + w * .1848) * .18; // authentic broadband pink/brown Raptor roar!
      }
      S.noiseBuf = buf;
    }
    return { ctx: S.audioCtx, buf: S.noiseBuf };
  } catch { return null; }
}

function playRaptorRoar(dur = .45, vol = .12, freq = 240) {
  const a = getNoiseAudio();
  if (!a) return;
  try {
    const src = a.ctx.createBufferSource(); src.buffer = a.buf;
    const flt = a.ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = freq;
    const gn = a.ctx.createGain();
    const now = a.ctx.currentTime;
    gn.gain.setValueAtTime(.001, now);
    gn.gain.linearRampToValueAtTime(vol, now + .06);
    gn.gain.exponentialRampToValueAtTime(.001, now + dur);
    src.connect(flt).connect(gn).connect(a.ctx.destination);
    src.start(now); src.stop(now + dur + .02);
  } catch {}
}

function playSonicBoom() {
  // Iconic Starship double N-wave sonic boom crack + rolling Gulf thunder echo!
  playRaptorRoar(.55, .28, 160);
  setTimeout(() => playRaptorRoar(.75, .24, 120), 135);
}

function playWaterDeluge(dur = .55, vol = .09) {
  // High-pressure OLM A water-cooled steel plate deluge rush (bandpass foaming spray hiss!)
  const a = getNoiseAudio();
  if (!a) return;
  try {
    const src = a.ctx.createBufferSource(); src.buffer = a.buf;
    const flt = a.ctx.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = 1150; flt.Q.value = .65;
    const gn = a.ctx.createGain();
    const now = a.ctx.currentTime;
    gn.gain.setValueAtTime(.001, now);
    gn.gain.linearRampToValueAtTime(vol, now + .07);
    gn.gain.exponentialRampToValueAtTime(.001, now + dur);
    src.connect(flt).connect(gn).connect(a.ctx.destination);
    src.start(now); src.stop(now + dur + .02);
  } catch {}
}

// =========================================================================
// UNIFIED 2D SOLID COLLISION ENGINE (OBBs + Circles -> Cybertruck & Player!)
// Local (lx, lz) inside group at W3(cx, cy, Z0) with rotation.y = ry maps to:
//   x = cx + lx*cos(ry) + lz*sin(ry)
//   y = cy + lx*sin(ry) - lz*cos(ry)
// =========================================================================
function obbCorners(c) {
  const co = Math.cos(c.ry || 0), si = Math.sin(c.ry || 0);
  const pt = (lx, lz) => [c.cx + lx * co + lz * si, c.cy + lx * si - lz * co];
  return [pt(c.lx0, c.lz0), pt(c.lx1, c.lz0), pt(c.lx1, c.lz1), pt(c.lx0, c.lz1)];
}

function registerPackColliders(pk, colliders, Z0) {
  if (!pk?.cells || !pk?.blds) return;
  const addPoly = (p, h) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [px, py] of p) {
      if (px < x0) x0 = px; if (py < y0) y0 = py;
      if (px > x1) x1 = px; if (py > y1) y1 = py;
    }
    const b = { p, box: [x0, y0, x1, y1], base: Z0, h, top: Z0 + h, k: 'solid' };
    pk.blds.push(b);
    for (let i = Math.floor(x0 / 25); i <= Math.floor(x1 / 25); i++) {
      for (let j = Math.floor(y0 / 25); j <= Math.floor(y1 / 25); j++) {
        const k = i + ',' + j;
        (pk.cells.get(k) || pk.cells.set(k, []).get(k)).push(b);
      }
    }
  };
  for (const c of colliders) {
    if (c.gateClosedOnly) continue; // dynamic roadblock bar only blocks during active launch
    if (c.kind === 'obb') {
      addPoly(obbCorners(c), c.h || 5);
    } else if (c.kind === 'circ') {
      const p = [], segs = 10;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        p.push([c.x + Math.cos(a) * c.r, c.y + Math.sin(a) * c.r]);
      }
      addPoly(p, c.h || 8);
    }
  }
}

// Push a circle (px, py, radius) out of one OBB or Circle collider; returns { hit, nx, ny, pen }
function resolveCircleVsCollider(px, py, rad, c) {
  if (c.kind === 'circ') {
    const dx = px - c.x, dy = py - c.y, d = Math.hypot(dx, dy), minD = c.r + rad;
    if (d < minD) {
      const nx = d > 1e-4 ? dx / d : 1, ny = d > 1e-4 ? dy / d : 0;
      return { hit: true, nx, ny, pen: minD - d };
    }
    return null;
  }
  const co = Math.cos(c.ry || 0), si = Math.sin(c.ry || 0);
  const dx = px - c.cx, dy = py - c.cy;
  // Inverse transform from Starbase (x, y) to local (lx, lz)
  const lx = dx * co + dy * si;
  const lz = dx * si - dy * co;
  const clx = Math.max(c.lx0, Math.min(c.lx1, lx));
  const clz = Math.max(c.lz0, Math.min(c.lz1, lz));
  const dlx = lx - clx, dlz = lz - clz;
  const dist2 = dlx * dlx + dlz * dlz;
  if (dist2 >= rad * rad) return null;
  let nlx, nlz, pen;
  if (dist2 > 1e-8) {
    const dist = Math.sqrt(dist2);
    nlx = dlx / dist; nlz = dlz / dist;
    pen = rad - dist;
  } else {
    // Center is inside OBB: push out along nearest face
    const pL = lx - c.lx0, pR = c.lx1 - lx, pB = lz - c.lz0, pT = c.lz1 - lz;
    const m = Math.min(pL, pR, pB, pT);
    if (m === pL) { nlx = -1; nlz = 0; pen = pL + rad; }
    else if (m === pR) { nlx = 1; nlz = 0; pen = pR + rad; }
    else if (m === pB) { nlx = 0; nlz = -1; pen = pB + rad; }
    else { nlx = 0; nlz = 1; pen = pT + rad; }
  }
  // Transform local normal (nlx, nlz) back to Starbase (nx, ny)
  return { hit: true, nx: nlx * co + nlz * si, ny: nlx * si - nlz * co, pen };
}

function fmtMissionClock(sec) {
  const neg = sec < 0;
  const a = Math.max(0, Math.abs(sec));
  const hh = Math.floor(a / 3600);
  const mm = Math.floor((a % 3600) / 60);
  const ss = Math.floor(a % 60);
  return `${neg ? 'T-' : 'T+'} ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

function toggleTowerElevator() {
  if (!S.built || !S.api) return;
  if (!S.liftRiding) {
    const px = S.api.player?.x, py = S.api.player?.y;
    if (px == null || py == null || Math.hypot(px - TOWER_A.x, py - TOWER_A.y) > 15) return;
  }
  if (S.ct.active) setCybertruckDriving(false);
  if (S.liftRiding) {
    S.liftRiding = false;
    S.api.setCameraOverride?.(null, null);
    S.api.banner('🛗 Exited Tower 1 Elevator', 'Back at Pad A');
  } else {
    S.camIdx = 0;
    S.liftRiding = true;
    S.liftDir = S.liftY > 75 ? -1 : 1;
    S.api.sfx(340, .14, 'sine', .05, 0, 520);
    S.api.banner('🛗 Mechazilla Tower 1 Elevator', S.liftDir > 0 ? 'Ascending to 140 m Crown Observation Deck · Press T to exit' : 'Descending to Pad A Base · Press T to exit');
  }
}

function setCamMode(idx) {
  if (S.liftRiding) S.liftRiding = false;
  S.camIdx = idx % CAM_MODES.length;
  if (S.camIdx === 0 && S.api) S.api.setCameraOverride?.(null, null);
  const lbl = CAM_MODES[S.camIdx].nextLabel;
  if (S.wcCamBtn) S.wcCamBtn.textContent = lbl;
}

function updateWebcast(opts) {
  if (!S.webcast) return;
  const active = opts && opts.phase && opts.phase !== 'idle';
  S.webcast.style.display = active ? 'flex' : 'none';
  if (S.wcCtrlRow) S.wcCtrlRow.style.display = active ? 'flex' : 'none';
  document.body.classList.toggle('sb-webcast-on', !!active);
  if (!active) return;

  const {
    phase,
    clockSec = 0,
    shSpeed = 0,
    shAltM = 0,
    shLox = 99,
    shCh4 = 99,
    shLit = 0,
    ssSpeed = 0,
    ssAltM = 0,
    ssLox = 100,
    ssCh4 = 100,
    ssLit = 0,
    stepIdx = 0,
    arcProgress = 0,
  } = opts;

  if (S.wcClock) S.wcClock.textContent = fmtMissionClock(clockSec);
  if (S.wcPhase) S.wcPhase.textContent = String(phase).toUpperCase();
  if (S.wcShSpeed) S.wcShSpeed.textContent = String(Math.max(0, Math.round(shSpeed))).padStart(4, ' ');
  if (S.wcShAlt) S.wcShAlt.textContent = shAltM >= 1000 ? `${(shAltM / 1000).toFixed(2)} KM` : `${Math.max(0, Math.round(shAltM))} M`;
  if (S.wcLox) S.wcLox.style.width = `${Math.max(2, Math.min(100, shLox))}%`;
  if (S.wcCh4) S.wcCh4.style.width = `${Math.max(2, Math.min(100, shCh4))}%`;

  if (S.wcSsSpeed) S.wcSsSpeed.textContent = String(Math.max(0, Math.round(ssSpeed))).padStart(4, ' ');
  if (S.wcSsAlt) S.wcSsAlt.textContent = ssAltM >= 1000 ? `${(ssAltM / 1000).toFixed(2)} KM` : `${Math.max(0, Math.round(ssAltM))} M`;
  if (S.wcSsLox) S.wcSsLox.style.width = `${Math.max(2, Math.min(100, ssLox))}%`;
  if (S.wcSsCh4) S.wcSsCh4.style.width = `${Math.max(2, Math.min(100, ssCh4))}%`;

  // Real SpaceX webcast engine styling: crisp bright white/cyan when burning, warm amber on 3-engine hover, dim slate when shut down!
  for (let i = 0; i < S.wcDots.length; i++) {
    const lit = i < shLit;
    S.wcDots[i].setAttribute('fill', lit ? (shLit <= 3 ? '#ff9f43' : '#f8fafc') : 'rgba(148,163,184,0.22)');
    S.wcDots[i].setAttribute('stroke', lit ? (shLit <= 3 ? '#ffb347' : '#38bdf8') : 'rgba(148,163,184,0.35)');
  }
  for (let i = 0; i < S.wcShipDots.length; i++) {
    const lit = i < ssLit;
    S.wcShipDots[i].setAttribute('fill', lit ? '#f8fafc' : 'rgba(148,163,184,0.22)');
    S.wcShipDots[i].setAttribute('stroke', lit ? '#38bdf8' : 'rgba(148,163,184,0.35)');
  }
  for (let i = 0; i < S.wcSteps.length; i++) {
    S.wcSteps[i].style.color = i <= stepIdx ? '#f8fafc' : 'rgba(148,163,184,0.45)';
    S.wcSteps[i].style.borderBottomColor = i === stepIdx ? '#38bdf8' : 'transparent';
  }
  if (S.wcArcDot) {
    const p = Math.max(0, Math.min(1, arcProgress));
    const ax = 12 + p * 176;
    const ay = 26 - Math.sin(p * Math.PI) * 20;
    S.wcArcDot.setAttribute('cx', ax.toFixed(1));
    S.wcArcDot.setAttribute('cy', ay.toFixed(1));
  }
}

function setCybertruckDriving(on) {
  if (!S.built || !S.api || !S.ct.group) return;
  const ct = S.ct;
  if (on && !ct.active) {
    // Enforce real-world proximity: you must walk up to the Cybertruck to get in!
    if (!nearCybertruck(S.api.player?.x, S.api.player?.y)) return;
    if (S.camIdx !== 0) setCamMode(0);
    ct.active = true;
    ct.speed = 0;
    ct.steer = 0;
    S.api.setCustomDrive({ active: true, speed: 0, kind: 'cybertruck' });
    const h = S.api.packGround(S.pk, ct.x, ct.y);
    S.api.syncCustomDrive(S.placeRef, ct.x, ct.y, ct.ang, h, 0);
    S.api.setCamPitch?.(-0.08);
    S.api.sfx(220, .14, 'sine', .05, 0, 480);
    S.api.banner('⚡ CYBERTRUCK', 'W A S D / Arrows to drive Highway 4, Starfactory & Boca Chica Beach · E to exit');
  } else if (!on && ct.active) {
    ct.active = false;
    ct.speed = 0;
    if (ct.rearBarMat) ct.rearBarMat.color.setHex(0xff2424);
    S.api.setCustomDrive(null);
    const lx = ct.x - Math.sin(ct.ang) * 2.4;
    const ly = ct.y - Math.cos(ct.ang) * 2.4;
    S.api.teleportLocal(S.placeRef, lx, ly, ct.ang);
    S.api.setCamPitch?.(-0.18);
    S.api.sfx(160, .09, 'square', .04);
  }
}

function mountHud(api) {
  if (S.webcast) return;
  // Diegetic Starbase UI: ONLY contextual proximity action pills (Cybertruck / Launch Control Console) + official SpaceX Webcast during real launch!
  if (!document.getElementById('starbaseHudStyle')) {
    const st = document.createElement('style');
    st.id = 'starbaseHudStyle';
    st.textContent = `
      #sbActBtn{box-sizing:border-box;position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:13;display:none;align-items:center;gap:10px;padding:11px 22px;border:2px solid rgba(255,255,255,.32);border-radius:999px;background:rgba(8,14,24,.90);backdrop-filter:blur(10px);color:#f8fafc;font:800 15px "Helvetica Neue",Inter,Arial,sans-serif;letter-spacing:.04em;box-shadow:0 8px 26px rgba(0,0,0,.48);cursor:pointer;white-space:nowrap}
      #sbActBtn small{font:800 11px "Helvetica Neue",Inter,Arial,sans-serif;background:#ffffff;color:#05080f;border-radius:6px;padding:2px 7px;letter-spacing:.06em}
      #sbDriveHud{box-sizing:border-box;position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:13;display:none;align-items:center;gap:10px;padding:7px 14px;border-radius:999px;background:rgba(6,10,16,.88);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.2);box-shadow:0 8px 24px rgba(0,0,0,.48);color:#f8fafc;font:700 13px "Helvetica Neue",Inter,Arial,sans-serif;letter-spacing:.06em;white-space:nowrap}
      #sbDriveHud button{cursor:pointer;border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:5px 12px;background:rgba(255,255,255,.1);color:#f8fafc;font:700 12px "Helvetica Neue",Inter,Arial,sans-serif}
      #sbProx{position:fixed;left:50%;bottom:74px;transform:translateX(-50%);z-index:12;display:none;padding:5px 14px;border-radius:999px;background:rgba(6,10,16,.84);border:1px solid rgba(255,255,255,.2);color:#f8fafc;font:700 12px "Helvetica Neue",Inter,Arial,sans-serif;letter-spacing:.04em;pointer-events:none;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.4)}
      /* OFFICIAL SPACEX STARSHIP WEBCAST BOTTOM TELEMETRY BAR */
      #sbWebcast{box-sizing:border-box;position:fixed;left:0;right:0;bottom:0;z-index:14;display:none;align-items:center;justify-content:space-between;gap:14px;padding:10px 26px 12px;background:linear-gradient(180deg,rgba(4,8,14,0) 0%,rgba(4,8,14,.78) 22%,rgba(4,8,14,.94) 100%);border-top:1px solid rgba(255,255,255,.12);color:#f8fafc;font-family:"Helvetica Neue",Inter,Arial,sans-serif;pointer-events:none}
      .sb-wing{display:flex;align-items:center;gap:14px;min-width:0;flex:1 1 0}
      .sb-wing.right{justify-content:flex-end}
      .sb-vcol{display:flex;flex-direction:column;gap:4px;min-width:175px}
      .sb-vtitle{font-size:11px;font-weight:800;letter-spacing:.2em;color:#f8fafc;text-transform:uppercase;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.18);padding-bottom:3px}
      .sb-metrics{display:flex;gap:16px;align-items:baseline;margin-top:1px}
      .sb-metric{display:flex;flex-direction:column}
      .sb-mlbl{font-size:9px;font-weight:700;letter-spacing:.14em;color:rgba(203,213,225,.68)}
      .sb-mval{font-size:17px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:.04em;color:#ffffff;line-height:1.15}
      .sb-munit{font-size:10px;font-weight:600;color:rgba(203,213,225,.75);margin-left:3px}
      .sb-bars{display:flex;flex-direction:column;gap:3px;margin-top:2px}
      .sb-brow{display:flex;align-items:center;gap:7px;font-size:9px;font-weight:800;letter-spacing:.12em;color:rgba(226,232,240,.8)}
      .sb-brow span{width:26px}
      .sb-btrack{flex:1;height:4px;background:rgba(255,255,255,.14);border-radius:1px;overflow:hidden}
      .sb-bfill{height:100%;transition:width .18s linear}
      .sb-center{display:flex;flex-direction:column;align-items:center;justify-content:center;flex:0 0 280px;text-align:center}
      #sbWcClock{font-size:28px;font-weight:700;letter-spacing:.12em;font-variant-numeric:tabular-nums;color:#ffffff;line-height:1.05;text-shadow:0 2px 12px rgba(0,0,0,.6)}
      #sbWcPhase{font-size:10px;font-weight:800;letter-spacing:.22em;color:#38bdf8;margin-top:3px;text-transform:uppercase}
      .sb-steps{display:flex;gap:10px;margin-top:2px;font-size:9px;font-weight:700;letter-spacing:.14em}
      .sb-wstep{padding-bottom:2px;border-bottom:2px solid transparent;color:rgba(148,163,184,.45)}
      #sbWcCtrls{position:fixed;right:16px;bottom:108px;z-index:15;display:none;align-items:center;gap:6px;pointer-events:auto}
      #sbWcCtrls button{cursor:pointer;border:1px solid rgba(255,255,255,.24);background:rgba(6,10,16,.84);backdrop-filter:blur(8px);color:#f8fafc;border-radius:6px;padding:5px 10px;font:700 11px "Helvetica Neue",Inter,Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase}
      body.sb-webcast-on #jumpBtn, body.sb-webcast-on #diveBtn, body.sb-webcast-on .stickpad{display:none !important}
      @media (max-width: 820px){
        #sbActBtn{bottom:164px;padding:9px 16px;font-size:13px}
        #sbDriveHud{bottom:164px;font-size:12px}
        #sbProx{bottom:216px;font-size:11px;padding:4px 10px;max-width:calc(100vw - 24px);overflow:hidden;text-overflow:ellipsis}
        #sbWebcast{flex-wrap:wrap;padding:6px 10px 10px;gap:4px 10px;background:rgba(4,8,14,.94)}
        .sb-center{order:-1;flex:1 0 100%;flex-direction:row;gap:10px;justify-content:center;border-bottom:1px solid rgba(255,255,255,.14);padding-bottom:5px;margin-bottom:2px}
        #sbWcClock{font-size:16px;letter-spacing:.08em}
        #sbWcPhase{font-size:9px;letter-spacing:.12em;margin-top:0}
        #sbWcArcSvg,.sb-steps{display:none !important}
        .sb-wing{flex:1 1 45%;gap:8px}
        .sb-wing svg{width:42px !important;height:42px !important}
        .sb-vcol{min-width:0;flex:1}
        .sb-vtitle{font-size:9px;letter-spacing:.1em}
        .sb-mval{font-size:12px}
        .sb-munit{font-size:8px}
        .sb-mlbl{font-size:8px}
        .sb-metrics{gap:8px}
        #sbWcCtrls{right:8px;bottom:112px}
        #sbWcCtrls button{padding:4px 7px;font-size:10px}
      }
    `;
    document.head.appendChild(st);
  }
  const actBtn = document.createElement('button');
  actBtn.id = 'sbActBtn';
  actBtn.type = 'button';
  actBtn.onclick = () => {
    if (S.actKind === 'cybertruck') setCybertruckDriving(true);
    else if (S.actKind === 'launch') triggerLaunch();
  };
  document.body.appendChild(actBtn);
  S.actBtn = actBtn;

  const driveHud = document.createElement('div');
  driveHud.id = 'sbDriveHud';
  driveHud.innerHTML = `<span id="sbDriveMph">⚡ 0 MPH</span><button id="sbExitDriveBtn" type="button">Exit [E]</button>`;
  driveHud.querySelector('#sbExitDriveBtn').onclick = () => setCybertruckDriving(false);
  document.body.appendChild(driveHud);
  S.driveHud = driveHud;
  S.driveMphEl = driveHud.querySelector('#sbDriveMph');

  const prox = document.createElement('div');
  prox.id = 'sbProx';
  document.body.appendChild(prox);
  S.proxEl = prox;

  window.addEventListener('keydown', e => {
    if (api.player?.placeId !== 'starbase' || api.player.paused || document.activeElement?.tagName === 'INPUT') return;
    if (e.code === 'KeyL') triggerLaunch();
    else if (e.code === 'KeyE') {
      if (S.ct.active) setCybertruckDriving(false);
      else if (nearCybertruck(api.player?.x, api.player?.y)) setCybertruckDriving(true);
    }
    else if (e.code === 'KeyC' && S.phase !== 'idle') setCamMode(S.camIdx + 1);
    else if (e.code === 'KeyT') toggleTowerElevator();
    else if (e.code === 'KeyH' && S.ct.active) {
      api.sfx(370, .28, 'sawtooth', .05); api.sfx(466, .28, 'sawtooth', .045);
    }
  });

  // OFFICIAL SPACEX STARSHIP BOTTOM WEBCAST TELEMETRY BAR (Super Heavy 33-Raptor | T+ Clock & Arc | Starship 6-Raptor)
  const wc = document.createElement('div');
  wc.id = 'sbWebcast';
  let dotsSvg = '';
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
    dotsSvg += `<circle class="sb-rdot" cx="${36 + Math.cos(a) * 5.6}" cy="${36 + Math.sin(a) * 5.6}" r="2.7" fill="rgba(148,163,184,0.22)" stroke="rgba(148,163,184,0.35)" stroke-width="0.9"/>`;
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    dotsSvg += `<circle class="sb-rdot" cx="${36 + Math.cos(a) * 15.2}" cy="${36 + Math.sin(a) * 15.2}" r="2.6" fill="rgba(148,163,184,0.22)" stroke="rgba(148,163,184,0.35)" stroke-width="0.9"/>`;
  }
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 - Math.PI / 2;
    dotsSvg += `<circle class="sb-rdot" cx="${36 + Math.cos(a) * 26.5}" cy="${36 + Math.sin(a) * 26.5}" r="2.5" fill="rgba(148,163,184,0.22)" stroke="rgba(148,163,184,0.35)" stroke-width="0.9"/>`;
  }
  // Starship 6-engine cluster (3 center sea-level Raptors + 3 large outer RVac nozzles)
  let shipDotsSvg = '';
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
    shipDotsSvg += `<circle class="sb-sdot" cx="${36 + Math.cos(a) * 7.2}" cy="${36 + Math.sin(a) * 7.2}" r="3.4" fill="rgba(148,163,184,0.22)" stroke="rgba(148,163,184,0.35)" stroke-width="1"/>`;
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    shipDotsSvg += `<circle class="sb-sdot" cx="${36 + Math.cos(a) * 20.5}" cy="${36 + Math.sin(a) * 20.5}" r="6.2" fill="rgba(148,163,184,0.22)" stroke="rgba(148,163,184,0.35)" stroke-width="1.2"/>`;
  }
  wc.innerHTML = `
    <div class="sb-wing left">
      <svg width="72" height="72" viewBox="0 0 72 72" style="flex-shrink:0">
        <circle cx="36" cy="36" r="33" fill="rgba(8,14,24,.72)" stroke="rgba(255,255,255,.26)" stroke-width="1.4"/>
        ${dotsSvg}
      </svg>
      <div class="sb-vcol">
        <div class="sb-vtitle"><span>SUPER HEAVY</span><span style="font-size:9px;color:rgba(148,163,184,.75)">B14</span></div>
        <div class="sb-metrics">
          <div class="sb-metric"><span class="sb-mlbl">SPEED</span><span class="sb-mval"><span id="sbShSpeed">0</span><span class="sb-munit">KM/H</span></span></div>
          <div class="sb-metric"><span class="sb-mlbl">ALTITUDE</span><span class="sb-mval" id="sbShAlt">0 M</span></div>
        </div>
        <div class="sb-bars">
          <div class="sb-brow"><span>LOX</span><div class="sb-btrack"><div id="sbWcLox" class="sb-bfill" style="width:99%;background:#e0f2fe"></div></div></div>
          <div class="sb-brow"><span>CH4</span><div class="sb-btrack"><div id="sbWcCh4" class="sb-bfill" style="width:99%;background:#bae6fd"></div></div></div>
        </div>
      </div>
    </div>
    <div class="sb-center">
      <div id="sbWcClock">T- 00:00:05</div>
      <div id="sbWcPhase">STARSHIP FLIGHT TEST</div>
      <svg id="sbWcArcSvg" width="200" height="32" viewBox="0 0 200 32" style="display:block;margin-top:2px">
        <path d="M 12 26 Q 100 -12 188 26" fill="none" stroke="rgba(255,255,255,.26)" stroke-width="1.4"/>
        <circle cx="12" cy="26" r="2.3" fill="#94a3b8"/>
        <circle cx="188" cy="26" r="2.3" fill="#38bdf8"/>
        <circle id="sbWcArcDot" cx="12" cy="26" r="3.6" fill="#ffffff" stroke="#38bdf8" stroke-width="1.4"/>
      </svg>
      <div class="sb-steps">
        <span class="sb-wstep">LIFTOFF</span>
        <span class="sb-wstep">HOT-STAGE</span>
        <span class="sb-wstep">LANDING</span>
        <span class="sb-wstep">CATCH</span>
      </div>
    </div>
    <div class="sb-wing right">
      <div class="sb-vcol">
        <div class="sb-vtitle"><span>STARSHIP</span><span style="font-size:9px;color:rgba(148,163,184,.75)">S34</span></div>
        <div class="sb-metrics">
          <div class="sb-metric"><span class="sb-mlbl">SPEED</span><span class="sb-mval"><span id="sbSsSpeed">0</span><span class="sb-munit">KM/H</span></span></div>
          <div class="sb-metric"><span class="sb-mlbl">ALTITUDE</span><span class="sb-mval" id="sbSsAlt">93 M</span></div>
        </div>
        <div class="sb-bars">
          <div class="sb-brow"><span>LOX</span><div class="sb-btrack"><div id="sbSsLox" class="sb-bfill" style="width:100%;background:#e0f2fe"></div></div></div>
          <div class="sb-brow"><span>CH4</span><div class="sb-btrack"><div id="sbSsCh4" class="sb-bfill" style="width:100%;background:#bae6fd"></div></div></div>
        </div>
      </div>
      <svg width="72" height="72" viewBox="0 0 72 72" style="flex-shrink:0">
        <circle cx="36" cy="36" r="33" fill="rgba(8,14,24,.72)" stroke="rgba(255,255,255,.26)" stroke-width="1.4"/>
        ${shipDotsSvg}
      </svg>
    </div>
  `;
  document.body.appendChild(wc);
  // Subtle SpaceX webcast broadcast-feed controls docked right above the telemetry bar (no artificial time-of-day toggle!)
  const ctrlRow = document.createElement('div');
  ctrlRow.id = 'sbWcCtrls';
  ctrlRow.innerHTML = `<button id="sbWcCam" type="button">📷 Tower</button><button id="sbWcReset" type="button">✕ Exit Feed</button>`;
  document.body.appendChild(ctrlRow);
  S.wcCtrlRow = ctrlRow;
  S.wcResetBtn = ctrlRow.querySelector('#sbWcReset');
  S.wcCamBtn = ctrlRow.querySelector('#sbWcCam');
  S.wcResetBtn.onclick = () => triggerLaunch();
  S.wcCamBtn.onclick = () => setCamMode(S.camIdx + 1);

  S.webcast = wc;
  S.wcClock = wc.querySelector('#sbWcClock');
  S.wcPhase = wc.querySelector('#sbWcPhase');
  S.wcShSpeed = wc.querySelector('#sbShSpeed');
  S.wcShAlt = wc.querySelector('#sbShAlt');
  S.wcLox = wc.querySelector('#sbWcLox');
  S.wcCh4 = wc.querySelector('#sbWcCh4');
  S.wcSsSpeed = wc.querySelector('#sbSsSpeed');
  S.wcSsAlt = wc.querySelector('#sbSsAlt');
  S.wcSsLox = wc.querySelector('#sbSsLox');
  S.wcSsCh4 = wc.querySelector('#sbSsCh4');
  S.wcArcDot = wc.querySelector('#sbWcArcDot');
  S.wcDots = [...wc.querySelectorAll('.sb-rdot')];
  S.wcShipDots = [...wc.querySelectorAll('.sb-sdot')];
  S.wcSteps = [...wc.querySelectorAll('.sb-wstep')];
}

function triggerLaunch() {
  if (!S.built || !S.api) return;
  if (S.phase !== 'idle') {
    resetStack();
    if (S.camIdx !== 0) setCamMode(0);
    S.api.banner('🚀 Returned to Launch Control', 'Starship reset on OLM A');
    return;
  }
  // Enforce reality: you must be physically inside SpaceX Launch Control at Starfactory to launch Starship!
  if (!atLaunchControl(S.api.player?.x, S.api.player?.y)) {
    S.api.banner('🎛️ Launch Control Required', 'Walk or drive west down Highway 4 to Starfactory Launch Control to command Starship');
    return;
  }
  if (S.ct.active) setCybertruckDriving(false);
  S.phase = 'countdown';
  S.t = 0;
  S.missionT = -5.0;
  S.delugeAge = 0;
  S.delugeAudioT = 0;
  S.lastAlt = OLM_H;
  S.lastShipAlt = OLM_H + BOOSTER_H;
  S.shipVelKmh = 0;
  S.lastBeep = 99;
  S.sonicBoomDone = false;
  S.rumbleT = 0;
  // Switch straight to live SpaceX Auto Director webcast feeds from Launch Control!
  setCamMode(1);
  const coachEl = document.getElementById('coach');
  if (coachEl) coachEl.style.display = 'none';
  S.api.banner('🚀 T-5 SECONDS TO LAUNCH!', 'Highway 4 roadblock closed · OLM A water deluge system primed!');
}

function resetStack() {
  S.phase = 'idle';
  S.t = 0;
  S.missionT = 0;
  S.delugeAge = 0;
  S.lastAlt = OLM_H;
  S.lastShipAlt = OLM_H + BOOSTER_H;
  S.shipVelKmh = 0;
  S.sonicBoomDone = false;
  if (S.booster) {
    S.booster.visible = true;
    S.booster.position.set(0, OLM_H, 0);
    S.booster.rotation.set(0, -PAD_DIR_A + Math.PI / 2, 0);
    if (S.booster.userData.frostMat) S.booster.userData.frostMat.opacity = .18;
    if (S.booster.userData.heatMat) S.booster.userData.heatMat.opacity = 0;
    if (S.booster.userData.rcsL) S.booster.userData.rcsL.visible = false;
    if (S.booster.userData.rcsR) S.booster.userData.rcsR.visible = false;
  }
  if (S.catchSparks) S.catchSparks.visible = false;
  updateWebcast({ phase: 'idle' });
  if (S.ship) {
    S.ship.visible = true;
    S.ship.position.set(0, OLM_H + BOOSTER_H, 0);
    S.ship.rotation.set(0, -PAD_DIR_A + Math.PI / 2, 0);
    if (S.ship.userData.frostMat) S.ship.userData.frostMat.opacity = .16;
  }
  if (S.bPlume) S.bPlume.visible = false;
  if (S.sPlume) S.sPlume.visible = false;
  if (S.jellyfish) S.jellyfish.visible = false;
  if (S.trenchJet) S.trenchJet.visible = false;
  if (S.delugeJets) S.delugeJets.visible = false;
  if (S.deluge) S.deluge.visible = false;
  if (S.padGlow) S.padGlow.visible = false;
  if (S.shockRing) S.shockRing.visible = false;
  if (S.padLight) S.padLight.intensity = 0;
  if (S.carriage) S.carriage.position.y = OLM_H + CATCH_PIN_OFFSET;
  if (S.armL) S.armL.rotation.y = -ARM_OPEN;
  if (S.armR) S.armR.rotation.y = ARM_OPEN;
  if (S.qdArm) S.qdArm.rotation.y = 0;
  if (S.gateBar) S.gateBar.rotation.z = 1.32;
  if (S.ledIdle) S.ledIdle.visible = true;
  if (S.ledWarn) S.ledWarn.visible = false;
}

export function build(pk, g, W3, api) {
  const { THREE, std, canvasTex, packGround } = api;
  S.api = api;
  S.pk = pk;
  S.placeRef = pk.place;
  S.W3 = W3;
  const Z0 = S.Z0 = packGround(pk, OLM_A.x, OLM_A.y);

  // Shared high-fidelity Starbase materials (towerSteel tuned to real silver-grey per sb_real_pad1.jpg!)
  const mats = {
    steelMat: new THREE.MeshStandardMaterial({ map: makeSteelTex(canvasTex), roughness: .24, metalness: .88 }),
    cyberSteelMat: new THREE.MeshStandardMaterial({ color: 0xd4dce4, map: makeCyberSteelTex(canvasTex), roughness: .42, metalness: .72 }),
    shipMat: new THREE.MeshStandardMaterial({ map: makeShipHullTex(canvasTex), roughness: .30, metalness: .74 }),
    towerSteel: std(0x76828e, .42, .68),
    darkSteel: std(0x282d34, .48, .62),
    blackMat: std(0x16181c, .76, .2),
    concreteMat: std(0xc6c0b6, .9, .05),
    whiteTankMat: std(0xf2f4f6, .36, .12),
    greyTankMat: std(0x4a525a, .48, .35),
    darkGlass: new THREE.MeshStandardMaterial({ color: 0x162432, roughness: .14, metalness: .78 }),
    tireMat: std(0x181a1c, .92, .05),
    yellowMat: std(0xeab308, .48, .15),
    orangeMat: std(0xf97316, .45, .1),
    redMat: std(0xc81e1e, .42, .2),
    blueContainerMat: std(0x1d4e89, .62, .25),
    woodMat: std(0x8c6d4f, .9, 0),
  };

  const root = new THREE.Group();

  // Build Environment (Terrain apron, berms, tidal flats, Hwy 4 poles/signs/fences, Launch Control deck, Village, Beach, Patrol Heli & Gulls)
  const env = buildEnvironment(pk, root, W3, api, mats, Z0);
  S.gateBar = env.gateBar; S.ledIdle = env.ledIdle; S.ledWarn = env.ledWarn; S.surfStrips = env.surfStrips;
  S.sunShimmer = env.sunShimmer; S.masseyVents = env.masseyVents || [];
  S.heliG = env.heliG; S.hRotor = env.hRotor; S.gulls = env.gulls || []; S.tankerG = env.tankerG;

  // Build Campus (Pad A/B Mechazillas, OLM A, 2026 Tank Farm, 3D STARBASE Wall, Rocket Garden, Starfactory & MegaBays)
  const camp = buildCampus(pk, root, W3, api, mats, Z0);
  Object.assign(S, camp);
  // Register unified solid collision shapes for BOTH Cybertruck driving physics AND walking avatar (pk.blds/pk.cells)!
  pk.skipAutoSolids = true;
  S.colliders = [...(camp.colliders || []), ...(env.envColliders || [])];
  registerPackColliders(pk, S.colliders, Z0);

  // Build Drivable Sculpted Stainless-Steel Cybertruck parked on Highway 4 right beside spawn!
  const driveCt = buildCybertruck(THREE, mats.cyberSteelMat, mats.darkGlass, mats.tireMat, true);
  S.ct.group = driveCt.group;
  S.ct.wheels = driveCt.wheels;
  S.ct.rearBarMat = driveCt.rearBarMat;
  S.ct.headBeams = driveCt.headBeams;
  S.ct.x = -114.5; S.ct.y = -92.1; S.ct.ang = -0.285; S.ct.active = false; S.ct.speed = 0;
  const ctH = packGround(pk, S.ct.x, S.ct.y);
  const ctRoadLift = Math.abs(S.ct.y - (-68 + (S.ct.x + 40) * 0.25)) < 6.8 ? .072 : .015;
  S.ct.group.position.set(...W3(S.ct.x, S.ct.y, ctH + ctRoadLift));
  S.ct.group.rotation.y = -S.ct.ang;
  root.add(S.ct.group);

  // Move volumetric sprites & non-depth-writing FX (water deluge steam, plumes, beams) to layer 2 so GTAO skips them (zero black AO shadows!)
  root.traverse(o => {
    if (o.isSprite) { o.layers.set(2); return; }
    if (o.isMesh && o.material && !Array.isArray(o.material) && o.material.transparent && o.material.depthWrite === false) {
      o.layers.set(2);
    }
  });

  g.add(root);
  S.built = true;
  mountHud(api);
}

function stepCybertruck(dt, api) {
  const ct = S.ct;
  if (!ct.active || !ct.group || !S.pk || !S.placeRef) return;
  const inp = api.getMoveInput?.() || { x: 0, y: 0 };
  const hb = api.getHandbrake?.() || false;
  const thr = inp.y || 0, stIn = inp.x || 0;
  const maxFwd = 29.0, maxRev = -11.0, acc = 17.5, brake = 28.0;
  let braking = false;
  if (thr > .05) {
    if (ct.speed < -.5) { ct.speed = Math.min(0, ct.speed + brake * thr * dt); braking = true; }
    else ct.speed += acc * thr * (1 - .75 * Math.min(1, Math.max(0, ct.speed / maxFwd))) * dt;
  } else if (thr < -.05) {
    if (ct.speed > .5) { ct.speed = Math.max(0, ct.speed + brake * thr * dt); braking = true; }
    else ct.speed = Math.max(maxRev, ct.speed + acc * .65 * thr * dt);
  } else {
    ct.speed -= Math.sign(ct.speed) * Math.min(Math.abs(ct.speed), (3.2 + Math.abs(ct.speed) * .12) * dt);
  }
  if (hb) { ct.speed -= Math.sign(ct.speed) * Math.min(Math.abs(ct.speed), 20 * dt); braking = true; }
  ct.speed = Math.max(maxRev, Math.min(maxFwd, ct.speed));

  ct.steer += (stIn - ct.steer) * Math.min(1, dt * 8);
  const spAbs = Math.abs(ct.speed);
  const turnRate = ct.steer * 2.1 * Math.min(1, spAbs / 3.5) * (1 - .35 * Math.min(1, spAbs / maxFwd)) * (ct.speed < 0 ? -1 : 1);
  ct.ang += turnRate * dt;

  let nx = ct.x + Math.cos(ct.ang) * ct.speed * dt;
  let ny = ct.y - Math.sin(ct.ang) * ct.speed * dt;
  nx = Math.max(-255, Math.min(192, nx));
  ny = Math.max(-180, Math.min(170, ny));

  // Real 2-sphere rigid-body vehicle hull collision (front + rear bumpers, radius 1.22 m, +/-1.72 m along heading) vs ALL solid Starbase OBBs & circles!
  const fx = Math.cos(ct.ang), fy = -Math.sin(ct.ang);
  const vx0 = fx * ct.speed, vy0 = fy * ct.speed;
  const gateClosed = S.phase !== 'idle';
  let hitMax = 0, hitNx = 0, hitNy = 0;
  for (let pass = 0; pass < 3; pass++) {
    let anyHit = false;
    for (const c of S.colliders) {
      if (c.gateClosedOnly && !gateClosed) continue;
      for (const off of [1.72, -1.72]) {
        const sx = nx + fx * off, sy = ny + fy * off;
        const res = resolveCircleVsCollider(sx, sy, 1.22, c);
        if (res && res.pen > 1e-4) {
          nx += res.nx * res.pen;
          ny += res.ny * res.pen;
          anyHit = true;
          if (res.pen > hitMax) { hitMax = res.pen; hitNx = res.nx; hitNy = res.ny; }
        }
      }
    }
    // Also collide dynamically against live moving Highway 4 SpaceX crew traffic!
    if (S.hwyCars.length && S.placeRef) {
      for (const hc of S.hwyCars) {
        const hx = hc.m.position.x - S.placeRef.X, hy = S.placeRef.Z - hc.m.position.z;
        const hCol = { kind: 'obb', cx: hx, cy: hy, ry: hc.m.rotation.y, lx0: -2.6, lx1: 2.6, lz0: -1.15, lz1: 1.15 };
        for (const off of [1.72, -1.72]) {
          const sx = nx + fx * off, sy = ny + fy * off;
          const res = resolveCircleVsCollider(sx, sy, 1.22, hCol);
          if (res && res.pen > 1e-4) {
            nx += res.nx * res.pen;
            ny += res.ny * res.pen;
            anyHit = true;
            if (res.pen > hitMax) { hitMax = res.pen; hitNx = res.nx; hitNy = res.ny; }
          }
        }
      }
    }
    if (!anyHit) break;
  }
  if (hitMax > 0) {
    // Project velocity cleanly along wall tangent & damp speed proportionally to head-on impact!
    const vn = vx0 * hitNx + vy0 * hitNy;
    if (vn < 0) {
      const impact = -vn;
      const vt = (vx0 - hitNx * vn) * fx + (vy0 - hitNy * vn) * fy;
      ct.speed = vt * Math.max(0.15, 1 - impact * 0.08);
      if (impact > 3.2 && S.bumpT <= 0) {
        S.bumpT = .35;
        api.shake?.(Math.min(.22, impact * .018));
        api.sfx(88, .18, 'triangle', Math.min(.09, impact * .007), 0, -42);
      }
    } else {
      ct.speed *= .75;
    }
  }
  if (S.bumpT > 0) S.bumpT = Math.max(0, S.bumpT - dt);
  ct.x = nx; ct.y = ny;
  const h = api.packGround(S.pk, ct.x, ct.y);
  const yHwyNow = -68 + (ct.x + 40) * 0.25;
  const roadLift = Math.abs(ct.y - yHwyNow) < 6.8 ? .072 : .015;
  ct.group.position.set(...S.W3(ct.x, ct.y, h + roadLift));
  ct.group.rotation.y = -ct.ang;
  // Subtle Cybertruck suspension pitch & cornering roll lean for lifelike AWD handling!
  ct.group.rotation.x = Math.max(-.06, Math.min(.06, ct.steer * spAbs * .0035));
  ct.group.rotation.z = Math.max(-.04, Math.min(.04, braking ? -.032 : thr > .1 ? .022 : 0));
  ct.wheelSpin -= (ct.speed * dt) / .45;
  for (const w of ct.wheels) {
    w.spin.rotation.z = ct.wheelSpin;
    if (w.isFront) w.piv.rotation.y = -ct.steer * .42;
  }
  if (ct.rearBarMat) ct.rearBarMat.color.setHex(braking ? 0xff7878 : 0xff2424);
  api.syncCustomDrive(S.placeRef, ct.x, ct.y, ct.ang, h, ct.speed);
  // Kick up golden Boca Chica sand dust plumes behind rear tires when driving off Highway 4!
  const yHwy = -68 + (ct.x + 40) * 0.25;
  const offRoad = Math.abs(ct.y - yHwy) > 6.5 || ct.x > 184;
  if (offRoad && spAbs > 4.5 && S.ctDust.length && (S.dustT -= dt) <= 0) {
    S.dustT = .09;
    const dp = S.ctDust[S.dustIdx++ % S.ctDust.length];
    dp.userData.age = 0;
    const bx = ct.x - Math.cos(ct.ang) * 2.7, by = ct.y + Math.sin(ct.ang) * 2.7;
    dp.userData.x = bx; dp.userData.y = by; dp.userData.z = h + .65;
    dp.visible = true;
  }
  if (spAbs > 2.5 && (ct.humT -= dt) <= 0) {
    ct.humT = .18;
    api.sfx(110 + spAbs * 7.5, .2, 'sine', .016);
  }
  if (S.driveMphEl) {
    S.driveMphEl.textContent = `⚡ ${Math.round(spAbs * 2.237)} MPH`;
  }
}

export function step(dt, api) {
  if (!S.built) return;
  const inStarbase = api.player?.placeId === 'starbase' && api.player?.mode === 'ocean';
  if (!inStarbase) {
    if (S.camIdx !== 0) setCamMode(0);
    if (S.liftRiding) { S.liftRiding = false; api.setCameraOverride?.(null, null); }
    if (S.webcast) S.webcast.style.display = 'none';
    if (S.wcCtrlRow) S.wcCtrlRow.style.display = 'none';
    if (S.actBtn) S.actBtn.style.display = 'none';
    if (S.driveHud) S.driveHud.style.display = 'none';
    document.body.classList.remove('sb-webcast-on');
    if (S.proxEl) S.proxEl.style.display = 'none';
    if (S.ct.active) setCybertruckDriving(false);
    S.wasInStarbase = false;
    return;
  }
  if (!S.wasInStarbase) {
    S.wasInStarbase = true;
    if (S.placeRef && Math.hypot((api.player.x ?? 0) + 128, (api.player.y ?? 0) + 118) < 4.5) {
      api.teleportLocal(S.placeRef, -120, -101, -0.64);
    }
    api.setCamPitch?.(-0.22);
  }
  if (S.driveHud) S.driveHud.style.display = (S.ct.active && S.phase === 'idle') ? 'flex' : 'none';

  if (S.ct.active) {
    stepCybertruck(dt, api);
  } else if (S.ct.group && api.player?.x != null && api.player?.y != null) {
    // Keep the parked drivable Cybertruck physically solid when walking on foot (no ghosting through it!)
    const ctCol = { kind: 'obb', cx: S.ct.x, cy: S.ct.y, ry: -S.ct.ang, lx0: -2.9, lx1: 2.9, lz0: -1.12, lz1: 1.12 };
    const hit = resolveCircleVsCollider(api.player.x, api.player.y, .42, ctCol);
    if (hit && hit.pen > 1e-3) {
      api.teleportLocal(S.placeRef, api.player.x + hit.nx * hit.pen, api.player.y + hit.ny * hit.pen, null);
    }
  }
  // Strictly real-time Boca Chica local solar lighting — headlights & stadium uplights automatically turn on at real dusk/night!
  const nightK = api.night || 0;
  if (S.ct.headBeams) S.ct.headBeams.visible = nightK > .25;
  const showLights = nightK > .22;
  for (const nb of S.nightBeams) nb.visible = showLights;
  if (S.padNightLight) S.padNightLight.intensity = showLights ? 420 : 0;
  if (S.signLight) S.signLight.intensity = showLights ? 110 : 0;

  const tNow = api.time || 0;
  // Blinking red FAA aviation beacons atop BOTH 146 m Mechazilla towers
  const blinkOn = Math.sin(tNow * 3.8) > 0;
  for (const b of S.beacons) b.visible = blinkOn;

  // Flickering orange methane pilot flame + warm firelight on Tank Farm flare stack!
  if (S.flareFlame) {
    const fl = .85 + Math.sin(tNow * 19) * .18 + Math.cos(tNow * 31) * .12;
    S.flareFlame.scale.set(fl, fl * 1.15, fl);
    if (S.flareLight) S.flareLight.intensity = (showLights ? 180 : 25) * fl;
  }
  // Animate Cybertruck off-road sand dust sprites
  for (const dp of S.ctDust) {
    if (!dp.visible) continue;
    dp.userData.age += dt;
    if (dp.userData.age > .95) { dp.visible = false; continue; }
    const u = dp.userData.age / .95;
    dp.position.set(...S.W3(dp.userData.x, dp.userData.y, dp.userData.z + u * 2.2));
    const sc = 1.6 + u * 4.2;
    dp.scale.set(sc, sc * .75, 1);
    dp.material.opacity = (1 - u) * .45;
  }
  // Slow-moving Offshore Gulf of Mexico Cargo Tanker cruising along the eastern horizon!
  if (S.tankerG && S.W3) {
    const ty = ((tNow * 3.8 + 200) % 520) - 260;
    S.tankerG.position.set(...S.W3(385, ty, 0.85));
  }
  // Animated Mechazilla Tower 1 Glass/Steel Personnel Elevator (interactive ride via T key, cleanly outside tower steel!)
  if (S.towerLift) {
    if (S.liftRiding) {
      S.liftY = Math.max(8, Math.min(140, S.liftY + S.liftDir * 22 * dt));
      S.towerLift.position.y = S.liftY;
      const camPos = S.W3(TOWER_A.x + 8.5, TOWER_A.y - 7.5, S.Z0 + S.liftY + 1.5);
      const lookPos = S.W3(OLM_A.x, OLM_A.y, S.Z0 + Math.max(24, S.liftY - 4));
      api.setCameraOverride?.(camPos, lookPos);
    } else {
      S.liftY = 74 + Math.sin(tNow * .18) * 62;
      S.towerLift.position.y = S.liftY;
    }
  }

  // Continuous soft volumetric white cryo-venting steam rising from the Orbital Tank Farm + horizontal wind-blown Starship boil-off vents!
  const ventDim = showLights ? .55 : 1.0;
  for (const vp of S.ventPuffs) {
    const u = (tNow * .18 + vp.userData.ph) % 1;
    vp.position.set(vp.userData.baseX + u * 9.5, 19 + u * 16, vp.userData.baseZ + Math.sin(u * 5 + vp.userData.ph * 8) * 2.2);
    const sc = 4.2 + u * 11.5;
    vp.scale.set(sc * 1.15, sc * .9, 1);
    vp.material.opacity = (u < .2 ? (u / .2) * .52 : (1 - u) * .54) * ventDim;
  }
  const showShipVents = S.phase === 'idle' || S.phase === 'countdown';
  for (const sv of S.shipVents) {
    sv.visible = showShipVents;
    if (!showShipVents) continue;
    const u = (tNow * .42 + sv.userData.ph) % 1;
    sv.position.set(4.6 + u * 19, sv.userData.y0 + u * 3.8, Math.sin(u * 6 + sv.userData.ph * 9) * 1.1);
    const sc = 2.6 + u * 7.8;
    sv.scale.set(sc * 1.45, sc * .78, 1);
    sv.material.opacity = (u < .15 ? u / .15 : 1 - u) * .46 * ventDim;
  }
  // Ambient cryo proof-test boil-off plumes + Periodic 5-Second Pad B Booster B15 Static Fire Test!
  for (const pv of S.padBVents) {
    const u = (tNow * .32 + pv.userData.ph) % 1;
    pv.position.set(4.6 + u * 16, pv.userData.y0 + u * 3.5, Math.sin(u * 5 + pv.userData.ph * 8) * 1.0);
    const sc = 2.4 + u * 7.2;
    pv.scale.set(sc * 1.4, sc * .75, 1);
    pv.material.opacity = (u < .15 ? u / .15 : 1 - u) * .42 * ventDim;
  }
  if (S.padBFire && S.padBLight) {
    // Periodic 5-second Pad B Static Fire every 48 s while Pad A is idle!
    const cyc = tNow % 48;
    const sfOn = S.phase === 'idle' && cyc > 18 && cyc < 23;
    S.padBFire.visible = sfOn;
    if (sfOn) {
      const fl = .88 + Math.sin(tNow * 38) * .15;
      S.padBFire.scale.set(fl, .9 + fl * .12, fl);
      S.padBLight.intensity = 1400 * fl;
    } else {
      S.padBLight.intensity = 0;
    }
  }

  // Range Safety Patrol Helicopter orbiting smoothly along Boca Chica Beach & Pad B airspace!
  if (S.heliG && S.W3) {
    const ha = tNow * .14;
    const hx = 175 + Math.cos(ha) * 78, hy = 20 + Math.sin(ha) * 95;
    S.heliG.position.set(...S.W3(hx, hy, S.Z0 + 54 + Math.sin(tNow * .8) * 3.2));
    // Heading tangent along orbit
    const dx = -Math.sin(ha) * 78, dy = Math.cos(ha) * 95;
    S.heliG.rotation.y = Math.atan2(dy, dx);
    if (S.hRotor) S.hRotor.rotation.y = tNow * 24;
  }
  // Coastal Gulf Seagulls gliding & banking gently over Boca Chica Beach
  for (const gg of S.gulls) {
    const d = gg.userData, a = tNow * d.sp + d.ph;
    const gx = d.cx + Math.cos(a) * d.r, gy = d.cy + Math.sin(a) * d.r;
    gg.position.set(...S.W3(gx, gy, S.Z0 + d.h + Math.sin(tNow * 1.4 + d.ph) * 1.6));
    gg.rotation.y = Math.atan2(Math.cos(a), -Math.sin(a));
    const flap = Math.sin(tNow * 5.2 + d.ph) * .35;
    d.wL.rotation.z = flap; d.wR.rotation.z = -flap;
  }
  // Living SpaceX Crew Highway 4 traffic (automatically yields at Launch Roadblock Gate during launch!)
  const launchActive = S.phase !== 'idle';
  if (S.hwyCars.length && S.W3) {
    for (const hc of S.hwyCars) {
      const blocked = launchActive && Math.abs(hc.u - .48) < .055;
      if (!blocked) {
        hc.u += hc.dir * hc.sp * dt;
        if (hc.u > .98) { hc.u = .98; hc.dir = -1; }
        else if (hc.u < .02) { hc.u = .02; hc.dir = 1; }
      }
      const x = -255 + hc.u * 425;
      const y = -68 + (x + 40) * 0.25 + hc.lane;
      const h = api.packGround(S.pk, x, y);
      hc.m.position.set(...S.W3(x, y, h + .07));
      hc.m.rotation.y = hc.dir > 0 ? .245 : .245 + Math.PI;
    }
  }

  // Gentle rolling Gulf of Mexico beach surf + Sunset/Sunrise Golden Specular Shimmer + Ambient Coastal Ocean Surf Audio!
  for (const sf of S.surfStrips) {
    const wave = Math.sin(tNow * 1.1 + sf.userData.ph);
    sf.position.x = S.placeRef.X + sf.userData.baseX + wave * 2.8;
    sf.material.opacity = .22 + (wave * .5 + .5) * .32;
  }
  if (S.sunShimmer) {
    const golden = S.skyPreset === 'sunset' ? .68 : (nightK > .05 && nightK < .65 ? .55 : .14);
    S.sunShimmer.material.opacity = golden * (.82 + Math.sin(tNow * 2.1) * .18);
  }
  for (const mv of S.masseyVents) {
    const u = (tNow * .22 + mv.userData.ph) % 1;
    mv.position.set(4.5 + u * 14, 24 + u * 11, Math.sin(u * 5 + mv.userData.ph * 8) * 1.8);
    const sc = 3.8 + u * 9.5;
    mv.scale.set(sc * 1.3, sc * .85, 1);
    mv.material.opacity = (u < .18 ? u / .18 : 1 - u) * .42;
  }
  // Subtle filtered pink-noise Gulf of Mexico ocean surf when standing or driving near Boca Chica Beach!
  const pxCur = api.player.x ?? 0;
  if (pxCur > 125 && S.phase === 'idle') {
    S.surfAudioT -= dt;
    if (S.surfAudioT <= 0) {
      S.surfAudioT = 3.2 + Math.random() * .9;
      const proxK = Math.min(1, (pxCur - 125) / 70);
      playRaptorRoar(2.4, .028 * proxK, 340);
    }
  }

  // Launch Roadblock Gate & Flashing Amber LED Board + Live Launch Control Deck Monitor sync!
  if (S.gateBar) {
    const tgt = launchActive ? 0 : 1.32;
    S.gateBar.rotation.z += (tgt - S.gateBar.rotation.z) * Math.min(1, dt * 4);
  }
  if (S.ledIdle && S.ledWarn) {
    S.ledIdle.visible = !launchActive;
    S.ledWarn.visible = launchActive && Math.sin(tNow * 7) > -0.35;
  }
  if (S.drawMonitor) {
    const mKey = S.phase + ':' + Math.floor(S.t);
    if (mKey !== S.lastMonTxt) {
      S.lastMonTxt = mKey;
      if (S.phase === 'idle') S.drawMonitor('LOX 99.4% · CH4 99.2% · 33 RAPTORS GO', 'MECHAZILLA CHOPSTICKS ARMED · WX 100% GO', '#4ade80');
      else if (S.phase === 'countdown') S.drawMonitor(`COUNTDOWN T-00:0${Math.max(1, Math.ceil(5 - S.t))} · WATER DELUGE`, 'HIGHWAY 4 ROADBLOCK CLOSED · STAND CLEAR', '#facc15');
      else if (S.phase === 'ascent') S.drawMonitor(`LIFTOFF · ALT ${Math.round(S.lastAlt)} m · 33 RAPTORS`, 'STAGE 1 MAX-Q ASCENT · ALL TELEMETRY NOMINAL', '#fb923c');
      else if (S.phase === 'return') S.drawMonitor(`BOOSTER RETURN · ALT ${Math.round(S.lastAlt)} m`, 'SONIC BOOM · APPROACHING MECHAZILLA CHOPSTICKS', '#38bdf8');
      else if (S.phase === 'catch') S.drawMonitor('MECHAZILLA BOOSTER CATCH CONFIRMED!', 'SUPER HEAVY SECURED ON TOWER 1 CHOPSTICKS', '#4ade80');
    }
  }

  // Animate waving Tesla Optimus Gen 2 humanoid robots!
  for (let i = 0; i < S.optimusBots.length; i++) {
    const ob = S.optimusBots[i];
    if (ob.userData?.rFore) ob.userData.rFore.rotation.z = Math.sin(tNow * 4.2 + i * 1.5) * .38;
    if (ob.userData?.headG) ob.userData.headG.rotation.y = Math.sin(tNow * 1.1 + i) * .28;
  }
  // Contextual In-World Action Button (ONLY shown when physically standing at Cybertruck or inside Launch Control!) + Subtle Landmark Caption
  if (!S.ct.active && !S.liftRiding && S.camIdx === 0 && S.phase === 'idle') {
    const px = api.player.x ?? 0, py = api.player.y ?? 0;
    if (S.actBtn) {
      if (atLaunchControl(px, py)) {
        if (S.actKind !== 'launch') { S.actKind = 'launch'; S.actBtn.innerHTML = '🚀 Initiate Starship Launch <small>L</small>'; }
        S.actBtn.style.display = 'inline-flex';
      } else if (nearCybertruck(px, py)) {
        if (S.actKind !== 'cybertruck') { S.actKind = 'cybertruck'; S.actBtn.innerHTML = '⚡ Drive Cybertruck <small>E</small>'; }
        S.actBtn.style.display = 'inline-flex';
      } else {
        S.actKind = '';
        S.actBtn.style.display = 'none';
      }
    }
    if (S.proxEl) {
      let msg = '';
      if (Math.hypot(px - LAUNCH_CTRL.x, py - LAUNCH_CTRL.y) < 14 && !atLaunchControl(px, py)) msg = '🎛️ SpaceX Launch Control · Walk inside to Flight Director Console';
      else if (Math.hypot(px + 154, py + 84) < 14) msg = '🔥 SpaceX Raptor 3 (280 tf · 350 bar) & Tesla Optimus Gen 2';
      else if (Math.hypot(px + 136, py + 74) < 24) msg = '📸 STARBASE Monument · Tesla Optimus Gen 2 & Cybertrucks';
      else if (Math.hypot(px + 222, py + 128) < 26) msg = '🏭 Starfactory & MegaBays 1–2 · Starship Production Complex';
      else if (Math.hypot(px + 6, py + 34) < 16) msg = '🚀 Starhopper (2019) · First 150 m Starship Hop!';
      else if (px > 165) msg = '🏖️ Boca Chica Beach · Gulf of Mexico Surf & 4×4 Sand Drive';
      S.proxEl.style.display = msg ? 'block' : 'none';
      if (msg) S.proxEl.textContent = msg;
    }
  } else {
    if (S.actBtn) { S.actKind = ''; S.actBtn.style.display = 'none'; }
    if (S.proxEl) S.proxEl.style.display = 'none';
  }

  // 5-Angle SpaceX Webcast Livestream Cameras: Player | Auto Director | 146 m Tower Crown | OLM Pad Close-Up | Onboard Booster Grid-Fin Cam!
  if (S.camIdx > 0 && S.W3 && S.booster && !S.liftRiding) {
    let cm = CAM_MODES[S.camIdx].id;
    // Cinematic Auto Director automatically switches angles at peak dramatic mission milestones!
    if (cm === 'auto') {
      if (S.phase === 'countdown') cm = 'olm';
      else if (S.phase === 'ascent') cm = S.t < 3.4 ? 'olm' : S.t < 8.0 ? 'tower' : 'booster';
      else if (S.phase === 'sep') cm = 'sky';
      else if (S.phase === 'return' || S.phase === 'catch' || S.phase === 'lower') cm = 'tower';
      else cm = 'tower';
    }
    const bAlt = S.booster.position.y, bX = S.booster.position.x, bZ = S.booster.position.z;
    if (cm === 'tower') {
      const camPos = S.W3(TOWER_A.x + 12, TOWER_A.y + 14, S.Z0 + (S.phase === 'catch' || S.phase === 'lower' ? 124 : TOWER_H + 5));
      const lookY = S.phase === 'catch' || S.phase === 'lower' ? Math.max(58, bAlt + 54) : Math.min(260, Math.max(40, bAlt + 42));
      const lookPos = S.W3(OLM_A.x + bX, OLM_A.y - bZ, S.Z0 + lookY);
      api.setCameraOverride?.(camPos, lookPos);
    } else if (cm === 'olm') {
      // Unobstructed SpaceX Pad-Side Broadcast Camera framing OLM A water deluge jets, billowing steam, 33 Raptors, and rising Starship!
      const camPos = S.W3(OLM_A.x - 54, OLM_A.y - 52, S.Z0 + 18.5);
      const lookPos = S.W3(OLM_A.x + bX, OLM_A.y - bZ, S.Z0 + Math.min(220, Math.max(22, bAlt + 12)));
      api.setCameraOverride?.(camPos, lookPos);
    } else if (cm === 'booster') {
      const camPos = S.W3(OLM_A.x + bX - 8.5, OLM_A.y - bZ - 6.5, S.Z0 + bAlt + 64);
      const lookPos = S.W3(OLM_A.x + bX * .35, OLM_A.y - bZ * .35, S.Z0 + Math.max(6, bAlt - 28));
      api.setCameraOverride?.(camPos, lookPos);
    } else if (cm === 'sky' && S.ship) {
      const camPos = S.W3(-118, -108, S.Z0 + 4.5);
      const lookPos = S.W3(OLM_A.x + S.ship.position.x, OLM_A.y - S.ship.position.z, S.Z0 + S.ship.position.y);
      api.setCameraOverride?.(camPos, lookPos);
    }
  }

  // Real OLM A Water Deluge & 360-Degree Volumetric Steam Eruption Stepper (runs smoothly from T-4s through T+18s!)
  const updateDeluge = (activeWater, activeSteam, ignitionHeat) => {
    if (S.delugeWaterTex && activeWater) {
      S.delugeWaterTex.offset.y -= dt * 3.8; // high-velocity upward water jets!
    }
    if (S.delugeJets) {
      S.delugeJets.visible = activeWater;
      if (activeWater) {
        const jPulse = .92 + Math.sin(tNow * 34) * .08;
        S.delugeJets.scale.set(jPulse, .94 + Math.sin(tNow * 27) * .08, jPulse);
      }
    }
    if (S.deluge && S.delugePuffs.length) {
      S.deluge.visible = activeSteam;
      if (activeSteam) {
        S.delugeAge += dt;
        const fadeOut = S.delugeAge > 13 ? Math.max(0, 1 - (S.delugeAge - 13) / 6.5) : 1.0;
        const surge = Math.min(1, S.delugeAge / 1.8);
        for (const sp of S.delugePuffs) {
          const d = sp.userData;
          // Continuous churning steam loop while deluge is active, then billows upward & disperses cleanly!
          const cyc = (S.delugeAge * (d.isCore ? .42 : .24) + d.ph) % 1;
          const dist = d.r0 + cyc * d.rSpd * (0.45 + ignitionHeat * 1.15);
          const rise = d.y0 + cyc * d.yRise * (0.4 + ignitionHeat * 0.85) + Math.max(0, S.delugeAge - 9) * 1.6;
          sp.position.set(Math.cos(d.a) * dist, rise, Math.sin(d.a) * dist);
          const sz = (d.sz0 + cyc * d.szGrow) * (0.65 + surge * 0.55);
          sp.scale.set(sz * 1.48, sz * .88, 1);
          // Smooth color transition: pure bright white water-mist before ignition -> warm backlit orange-white core during 33-Raptor blast!
          if (d.isCore) {
            sp.material.color.setHex(ignitionHeat > .25 ? 0xffd7a3 : 0xeef9ff);
          } else {
            sp.material.color.setHex(0xf6fbff);
          }
          const envAlpha = cyc < .14 ? (cyc / .14) : (1 - cyc);
          sp.material.opacity = Math.min(.88, envAlpha * (d.isCore ? (.52 + ignitionHeat * .36) : (.62 + ignitionHeat * .24)) * surge * fadeOut);
        }
      }
    }
  };

  if (S.phase === 'idle') return;
  S.t += dt;
  S.missionT += dt;

  // -------------------------------------------------------------------------
  // REAL-TIME LAUNCH -> WATER DELUGE -> HOT-STAGING -> FLIGHT 5 MECHAZILLA CATCH!
  // -------------------------------------------------------------------------
  const outX = Math.cos(PAD_DIR_A), outZ = Math.sin(PAD_DIR_A); // Seaward/outer approach vector away from Mechazilla Tower 1!
  const bYaw = -PAD_DIR_A + Math.PI / 2; // Keeps catch pins aligned directly over the two chopstick rails!

  if (S.phase === 'countdown') {
    const rem = Math.ceil(5 - S.t);
    if (rem !== S.lastBeep && rem >= 1 && rem <= 5) {
      S.lastBeep = rem;
      api.sfx(rem === 1 ? 880 : 520, .14, 'triangle', .06);
    }
    const u = Math.min(1, S.t / 5);
    if (S.qdArm) S.qdArm.rotation.y = u * 1.15;
    if (S.booster?.userData.frostMat) S.booster.userData.frostMat.opacity = .18 + u * .24;
    if (S.ship?.userData.frostMat) S.ship.userData.frostMat.opacity = .16 + u * .22;
    // REAL OLM A WATER DELUGE starts at T-4.0s (S.t > 1.0) — pressurized upward water jets + rolling white mist BEFORE Raptor ignition!
    const delugeOn = S.t > 1.0;
    const igHeat = S.t > 3.85 ? Math.min(1, (S.t - 3.85) / 0.8) : 0;
    updateDeluge(delugeOn, delugeOn, igHeat);
    if (delugeOn && (S.delugeAudioT -= dt) <= 0) {
      S.delugeAudioT = .42;
      playWaterDeluge(.58, .095);
    }
    if (S.trenchJet) S.trenchJet.visible = S.t > 3.9;
    if (S.padLight) {
      S.padLight.position.set(0, 12, 0);
      S.padLight.intensity = S.t > 3.8 ? (S.t - 3.8) * 900 : 0;
    }
    if (S.t > 3.8) {
      api.shake?.(.14);
      if ((S.rumbleT -= dt) <= 0) { S.rumbleT = .35; playRaptorRoar(.5, .14, 210); }
    }
    const igLit = S.t < 3.9 ? 0 : S.t < 4.25 ? 3 : S.t < 4.6 ? 13 : 33;
    updateWebcast({
      phase: S.t > 3.9 ? 'RAPTOR IGNITION' : delugeOn ? 'WATER DELUGE ACTIVE' : 'TERMINAL COUNT',
      clockSec: -(5 - S.t),
      shSpeed: 0,
      shAltM: 0,
      shLox: 99,
      shCh4: 99,
      shLit: igLit,
      ssSpeed: 0,
      ssAltM: 93,
      ssLox: 100,
      ssCh4: 100,
      ssLit: 0,
      stepIdx: 0,
      arcProgress: 0,
    });
    if (S.t >= 5) {
      S.phase = 'ascent'; S.t = 0; S.missionT = 0; S.lastAlt = OLM_H;
      if (S.bPlume) S.bPlume.visible = true;
      if (S.padGlow) S.padGlow.visible = true;
      api.shake?.(.38);
      api.banner('🔥 LIFTOFF OF STARSHIP!', '33 Raptor engines at full thrust · OLM A water deluge at full pressure!');
    }
  } else if (S.phase === 'ascent') {
    const u = Math.min(1, S.t / 14.0);
    const alt = OLM_H + 595 * u * u * (0.4 + 0.6 * u);
    const velKmh = Math.round(Math.max(0, (alt - S.lastAlt) / Math.max(.008, dt)) * 3.6);
    S.lastAlt = alt;
    const tilt = Math.max(0, (u - 0.35) / 0.65) * 0.16;
    const driftOut = Math.max(0, u - 0.35) * 44;
    const bx = outX * driftOut, bz = outZ * driftOut;
    S.booster.position.set(bx, alt, bz);
    S.booster.rotation.set(0, bYaw, 0);
    S.booster.rotateX(tilt); // Gravity turn leaning cleanly seaward (+outX, +outZ) over the Gulf of Mexico!
    // Lock Starship base mathematically flush to Super Heavy's hot-stage ring at every tilt angle!
    const topOff = new api.THREE.Vector3(0, BOOSTER_H, 0).applyQuaternion(S.booster.quaternion);
    S.ship.position.set(bx + topOff.x, alt + topOff.y, bz + topOff.z);
    S.ship.quaternion.copy(S.booster.quaternion);
    S.lastShipAlt = S.ship.position.y;
    S.shipVelKmh = velKmh;
    const flick = 0.92 + Math.sin(tNow * 42) * .12;
    S.bPlume.scale.set(flick, 0.85 + Math.min(0.65, S.t * .12) * flick, flick);
    // Keep water deluge & massive billowing white steam roaring across OLM A through liftoff, then gracefully dissipating!
    const delugeWaterOn = S.t < 6.5;
    const delugeSteamOn = S.t < 13.5;
    const igHeat = Math.max(0, 1 - S.t / 5.5);
    updateDeluge(delugeWaterOn, delugeSteamOn, igHeat);
    if (delugeWaterOn && (S.delugeAudioT -= dt) <= 0) {
      S.delugeAudioT = .45;
      playWaterDeluge(.52, .085 * Math.max(.2, 1 - S.t / 6.5));
    }
    if (S.trenchJet) {
      S.trenchJet.visible = S.t < 4.5;
      const ts = Math.max(.1, 1.15 - S.t * .22) * flick;
      S.trenchJet.scale.set(ts, ts, ts);
    }
    if (S.padGlow) {
      S.padGlow.visible = S.t < 9;
      S.padGlow.material.opacity = Math.max(0, .72 * (1 - S.t / 9)) * flick;
    }
    if (S.shockRing) {
      S.shockRing.visible = S.t < 2.6;
      if (S.shockRing.visible) {
        const su = S.t / 2.6;
        const sc = 1 + su * 7.5;
        S.shockRing.scale.set(sc, sc, 1);
        S.shockRing.material.opacity = (1 - su) * .58;
      }
    }
    if (S.padLight) {
      S.padLight.position.set(bx, Math.max(12, alt - 16), bz);
      S.padLight.intensity = Math.max(0, 2400 * (1 - u * .7)) * flick;
    }
    if (S.t < 6.5) api.shake?.(.22 * (1 - S.t / 6.5));
    if ((S.rumbleT -= dt) <= 0 && S.t < 11) {
      S.rumbleT = .28;
      playRaptorRoar(.42, .18 * Math.max(.2, 1 - u), 280 - u * 90);
      api.sfx(55 + Math.random() * 28, .35, 'sawtooth', .035 * Math.max(.2, 1 - u));
    }
    updateWebcast({
      phase: u > 0.55 ? 'MAX-Q · ASCENT' : 'LIFTOFF · 33 RAPTORS',
      clockSec: S.missionT,
      shSpeed: velKmh,
      shAltM: Math.max(0, alt - OLM_H),
      shLox: 98 - u * 72,
      shCh4: 98 - u * 70,
      shLit: 33,
      ssSpeed: velKmh,
      ssAltM: Math.max(0, S.ship.position.y - OLM_H),
      ssLox: 100,
      ssCh4: 100,
      ssLit: 0,
      stepIdx: 0,
      arcProgress: u * .42,
    });
    if (S.t >= 14.0) {
      S.phase = 'sep'; S.t = 0;
      if (S.sPlume) S.sPlume.visible = true;
      api.banner('✨ HOT-STAGING SEPARATION!', 'Starship 6 Raptors lit · Super Heavy flipping for Tower 1 catch!');
    }
  } else if (S.phase === 'sep') {
    const u = Math.min(1, S.t / 4.0);
    updateDeluge(false, false, 0);
    S.ship.position.y += dt * (110 + u * 240);
    S.ship.position.x += outX * dt * 45;
    S.ship.position.z += outZ * dt * 45;
    S.shipVelKmh = Math.round(Math.max(S.shipVelKmh, 1450 + u * 2400));
    S.lastShipAlt = S.ship.position.y;
    S.bPlume.visible = S.t < 1.2;
    S.booster.position.y += dt * (28 * (1 - u));
    if (S.jellyfish) {
      S.jellyfish.visible = true;
      S.jellyfish.scale.set(60 + u * 135, 92 + u * 190, 1);
      S.jellyfish.material.opacity = (1 - u * .42) * (nightK > .15 ? .82 : .42);
    }
    updateWebcast({
      phase: 'HOT-STAGING SEPARATION',
      clockSec: S.missionT,
      shSpeed: Math.round(980 * (1 - u * .55)),
      shAltM: Math.max(0, S.booster.position.y - OLM_H),
      shLox: 26,
      shCh4: 28,
      shLit: S.t < 1.2 ? 3 : 0,
      ssSpeed: S.shipVelKmh,
      ssAltM: Math.max(0, S.ship.position.y - OLM_H),
      ssLox: 98 - u * 8,
      ssCh4: 98 - u * 7,
      ssLit: 6,
      stepIdx: 1,
      arcProgress: .42 + u * .14,
    });
    if (S.t >= 4.0) {
      S.phase = 'return'; S.t = 0; S.lastAlt = 460;
      S.ship.visible = false; S.sPlume.visible = false;
      if (S.jellyfish) S.jellyfish.visible = false;
      // Pre-position Mechazilla carriage at catch height 112 m with arms WIDE OPEN outward (-ARM_OPEN / +ARM_OPEN)!
      if (S.carriage) S.carriage.position.y = 112.0;
      if (S.armL) S.armL.rotation.y = -ARM_OPEN;
      if (S.armR) S.armR.rotation.y = ARM_OPEN;
    }
  } else if (S.phase === 'return') {
    const u = Math.min(1, S.t / 11.0);
    const catchY = 112.0 - CATCH_PIN_OFFSET; // 51.75 m -> catch pins sit millimeter-flush on top of 114.375 m white chopstick rails!
    let alt, outDist, tilt;
    if (u < 0.68) {
      // Phase 1 (0..68%): Supersonic descent -> 13-Raptor deceleration burn on the seaward side (clear of Tower 1 & arms!)
      const p = u / 0.68;
      const e1 = 1 - Math.pow(1 - p, 2.6);
      alt = 460.0 + (74.0 - 460.0) * e1;
      outDist = 56.0 + (11.5 - 56.0) * e1;
      tilt = 0.22 * (1 - e1) + 0.05;
    } else {
      // Phase 2 (68..100%): 3-Raptor precision hover & horizontal slide STRAIGHT INTO the open 19.6 m chopstick slot!
      const p = (u - 0.68) / 0.32;
      const eHoriz = 1 - Math.pow(1 - Math.min(1, p / 0.78), 2.4); // Centers cleanly between the open arms BEFORE final vertical touch-down!
      const eVert = p * p * (3 - 2 * p);
      alt = 74.0 + (catchY - 74.0) * eVert;
      outDist = 11.5 * (1 - eHoriz);
      tilt = 0.05 * (1 - eHoriz);
    }
    const velKmh = Math.round(Math.abs((alt - S.lastAlt) / Math.max(.008, dt)) * 3.6);
    S.lastAlt = alt;
    const bx = outX * outDist, bz = outZ * outDist;
    S.booster.position.set(bx, alt, bz);
    S.booster.rotation.set(0, bYaw, 0);
    S.booster.rotateX(-tilt);

    if (u > 0.24 && !S.sonicBoomDone) {
      S.sonicBoomDone = true;
      playSonicBoom();
      api.sfx(52, .45, 'sawtooth', .09, 0, -24);
      api.shake?.(.42);
      api.banner('💥 SONIC BOOM!', 'Super Heavy breaking sound barrier on final approach to Mechazilla!');
    }
    const burning = u > 0.30;
    S.bPlume.visible = burning;
    if (S.booster.userData.rcsL && S.booster.userData.rcsR) {
      const pulse = Math.sin(tNow * 14);
      S.booster.userData.rcsL.visible = u > .18 && u < .96 && pulse > .25;
      S.booster.userData.rcsR.visible = u > .18 && u < .96 && pulse < -.25;
    }
    if (S.booster.userData.heatMat) {
      S.booster.userData.heatMat.opacity = u < .42 ? Math.sin(Math.min(1, u / .42) * Math.PI) * .52 : 0;
    }
    const litEngines = !burning ? 0 : u < .56 ? 13 : 3;
    S.shipVelKmh = Math.min(26500, S.shipVelKmh + Math.round(dt * 420));
    S.lastShipAlt += dt * 420;
    updateWebcast({
      phase: burning ? (litEngines === 13 ? 'BOOSTER LANDING BURN · 13 RAPTORS' : 'TOWER CATCH HOVER · 3 RAPTORS') : 'SUPERSONIC DESCENT',
      clockSec: S.missionT,
      shSpeed: velKmh,
      shAltM: Math.max(0, alt - OLM_H),
      shLox: Math.max(7, 25 - u * 18),
      shCh4: Math.max(7, 27 - u * 19),
      shLit: litEngines,
      ssSpeed: S.shipVelKmh,
      ssAltM: Math.max(0, S.lastShipAlt - OLM_H),
      ssLox: Math.max(48, 90 - u * 26),
      ssCh4: Math.max(50, 91 - u * 24),
      ssLit: 6,
      stepIdx: 2,
      arcProgress: .56 + u * .44,
    });
    if (burning) {
      const flick = .85 + Math.sin(tNow * 48) * .12;
      S.bPlume.scale.set(.48 * flick, .58 * flick, .48 * flick);
      if (S.padLight) {
        S.padLight.position.set(bx, Math.max(20, alt - 12), bz);
        S.padLight.intensity = 1350 * flick;
      }
      if ((S.rumbleT -= dt) <= 0) {
        S.rumbleT = .24;
        playRaptorRoar(.34, .11, 220);
      }
    } else if (S.padLight) {
      S.padLight.intensity = 0;
    }
    // Arms close smoothly from WIDE OPEN (-ARM_OPEN / +ARM_OPEN) -> PARALLEL (0.0) right as the centered booster settles onto the catch rails!
    if (u > 0.78) {
      const cu = Math.min(1, (u - 0.78) / 0.19);
      const easeArm = cu * cu * (3 - 2 * cu);
      const spr = ARM_OPEN * (1 - easeArm) + ARM_CLOSED * easeArm;
      if (S.armL) S.armL.rotation.y = -spr;
      if (S.armR) S.armR.rotation.y = spr;
    }
    if (S.t >= 11.0) {
      S.phase = 'catch'; S.t = 0;
      if (S.carriage) S.carriage.position.y = 112.0;
      if (S.armL) S.armL.rotation.y = -ARM_CLOSED;
      if (S.armR) S.armR.rotation.y = ARM_CLOSED;
      S.booster.position.set(0, 112.0 - CATCH_PIN_OFFSET, 0);
      S.booster.rotation.set(0, bYaw, 0);
      S.bPlume.visible = false;
      if (S.booster.userData.rcsL) S.booster.userData.rcsL.visible = false;
      if (S.booster.userData.rcsR) S.booster.userData.rcsR.visible = false;
      if (S.padLight) S.padLight.intensity = 0;
      api.shake?.(.18);
      [523, 659, 784, 1046, 1318].forEach((f, i) => api.sfx(f, .16, 'triangle', .06, i * .07));
      api.banner('🥢 BOOSTER CAUGHT!', 'Super Heavy catch pins locked cleanly onto Mechazilla chopsticks!');
    }
  } else if (S.phase === 'catch') {
    // Damped hydraulic cushion dip (112.0 -> 109.4 m) with booster pins locked flush on top of the chopstick catch rails!
    const cu = Math.min(1, S.t / 1.15);
    const cushionDip = 2.6 * (1 - Math.exp(-cu * 4.5) * Math.cos(cu * Math.PI * 1.25));
    const carY = 112.0 - cushionDip;
    if (S.carriage) S.carriage.position.y = carY;
    if (S.armL) S.armL.rotation.y = -ARM_CLOSED;
    if (S.armR) S.armR.rotation.y = ARM_CLOSED;
    S.booster.position.set(0, carY - CATCH_PIN_OFFSET, 0);
    S.booster.rotation.set(0, bYaw, 0);
    if (S.catchSparks) {
      S.catchSparks.position.y = S.Z0 + carY + 2.38;
      S.catchSparks.visible = S.t < 1.35;
      if (S.catchSparks.visible) {
        const st = S.t;
        for (const sk of S.catchSparks.children) {
          const d = sk.userData;
          sk.position.set(d.sx + d.vx * st, d.vy * st - 9.8 * st * st, d.sz + d.vz * st);
        }
        S.catchSparks.children[0].material.opacity = Math.max(0, 1 - st / 1.35);
      }
    }
    S.shipVelKmh = Math.min(27200, S.shipVelKmh + Math.round(dt * 320));
    S.lastShipAlt += dt * 360;
    updateWebcast({
      phase: 'TOWER CATCH CONFIRMED',
      clockSec: S.missionT,
      shSpeed: 0,
      shAltM: Math.max(0, (carY - CATCH_PIN_OFFSET) - OLM_H),
      shLox: 7,
      shCh4: 8,
      shLit: 0,
      ssSpeed: S.shipVelKmh,
      ssAltM: Math.max(0, S.lastShipAlt - OLM_H),
      ssLox: 58,
      ssCh4: 60,
      ssLit: 6,
      stepIdx: 3,
      arcProgress: 1.0,
    });
    if (S.t >= 4.2) { S.phase = 'lower'; S.t = 0; }
  } else if (S.phase === 'lower') {
    // Lockstep carriage lowering: carriage 109.4 -> 82.25 m (OLM_H + CATCH_PIN_OFFSET), booster pins rest flush on rails all the way down to OLM A!
    const lowU = Math.min(1, S.t / 4.2);
    const ease = lowU * lowU * (3 - 2 * lowU);
    const endCarY = OLM_H + CATCH_PIN_OFFSET;
    const carY = 109.4 + (endCarY - 109.4) * ease;
    if (S.carriage) S.carriage.position.y = carY;
    S.booster.position.set(0, carY - CATCH_PIN_OFFSET, 0);
    S.booster.rotation.set(0, bYaw, 0);
    // Once booster rests safely on OLM A (S.t > 4.2s), swing chopsticks back open cleanly!
    const openU = Math.max(0, Math.min(1, (S.t - 4.2) / 0.8));
    const spr = ARM_CLOSED + (ARM_OPEN - ARM_CLOSED) * openU;
    if (S.armL) S.armL.rotation.y = -spr;
    if (S.armR) S.armR.rotation.y = spr;
    updateWebcast({
      phase: openU > 0 ? 'CHOPSTICKS RELEASE' : 'LOWERING TO OLM A',
      clockSec: S.missionT,
      shSpeed: 0,
      shAltM: Math.max(0, (carY - CATCH_PIN_OFFSET) - OLM_H),
      shLox: 6,
      shCh4: 7,
      shLit: 0,
      ssSpeed: 27400,
      ssAltM: Math.max(0, S.lastShipAlt - OLM_H),
      ssLox: 44,
      ssCh4: 46,
      ssLit: 6,
      stepIdx: 3,
      arcProgress: 1.0,
    });
    if (S.t >= 5.0) {
      resetStack();
      api.banner('🚀 Ready for Next Flight!', 'Super Heavy back on OLM A & re-stacked at Starbase, TX.');
    }
  }
}
