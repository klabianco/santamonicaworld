// Starbase, Boca Chica, Texas — Earthskip 1:1 Living SpaceX Orbital Launch Site (20-Iteration Accuracy Build)
// Orchestrates modular scene builders:
//   - ./starbase-env.js      (Boca Chica terrain apron, South Bay tidal flats, Highway 4 poles/signs/fences, Village, Beach)
//   - ./starbase-vehicles.js (Super Heavy w/ waffle grid fins, Starship w/ silver flaps, Lattice Cranes, Cybertruck, LOX Semi, SPMT)
//   - ./starbase-campus.js   (Twin 146 m Mechazilla Pad A & Pad B, 22 m OLM A, 2026 Tank Farm, 3D STARBASE Wall, Rocket Garden, Starfactory)

import { buildEnvironment } from './starbase-env.js?fixtures=1';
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
const HWY_UNIT_LEN = Math.hypot(1, 0.25);
const HWY_FX = 1 / HWY_UNIT_LEN;
const HWY_FY = 0.25 / HWY_UNIT_LEN;

function nearestCybertruck(px, py, maxDist = 7.5) {
  if (px == null || py == null) return null;
  const list = S.cts.length ? S.cts : (S.ct?.group ? [S.ct] : []);
  let best = null, bd = maxDist;
  for (const ct of list) {
    if (!ct?.group) continue;
    const d = Math.hypot(px - ct.x, py - ct.y);
    if (d < bd) { bd = d; best = ct; }
  }
  return best;
}
const nearCybertruck = (px, py) => !!nearestCybertruck(px, py);
const atLaunchControl = (px, py) => px != null && py != null && Math.hypot(px - LC_CONSOLE_X, py - LC_CONSOLE_Y) < 6.4;
const nearScope = (px, py) => px != null && py != null && Math.hypot(px + 87.5, py + 104.5) < 8.0;
const nearTowerElevator = (px, py) => px != null && py != null && (
  Math.hypot(px - (TOWER_A.x - 1.5), py - (TOWER_A.y - 7.6)) < 14.5 ||
  Math.hypot(px - TOWER_A.x, py - TOWER_A.y) < 18.5
);

function ctSurfaceLift(x, y) {
  const yHwy = -68 + (x + 40) * 0.25;
  if (Math.abs(y - yHwy) < 6.8) return 0.09;
  const dx = x + 136, dy = y + 74;
  const co = Math.cos(0.26), si = Math.sin(0.26);
  const lx = dx * co + dy * si, lz = dx * si - dy * co;
  if (Math.abs(lx) < 21 && lz > 0.5 && lz < 16.5) return 0.08;
  return 0.015;
}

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
  crewArm: null,
  starshipCabin: null,
  towerLift: null,
  catchSparks: null,
  liftRiding: false,
  liftY: 8.0,
  liftDir: 1,
  boardState: '',
  boardYaw: 0,
  boardPitch: 0,
  boardHud: null,
  scope: { active: false, alt: 78, pan: 0, hud: null },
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
  envInteriors: [],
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
  // Synthesized WebAudio broadband rocket roar & methalox crackle engine
  audioCtx: null,
  noiseBuf: null,
  crackleBuf: null,
  gateBar: null,
  ledIdle: null,
  ledWarn: null,
  // Drivable Cybertruck fleet (Highway 4 spawn + all 3 at STARBASE monument plaza!)
  cts: [],
  ct: {
    group: null,
    wheels: [],
    rearBarMat: null,
    chmslMat: null,
    revMat: null,
    headBeams: null,
    steerWheel: null,
    updateScreen: null,
    cockpit: false,
    lastScrKey: '',
    active: false,
    x: -114.5,
    y: -92.1,
    ang: -0.285,
    speed: 0,
    steer: 0,
    wheelSpin: 0,
    humT: 0,
    dynCol: null,
  },
  // Diegetic HUD & webcast camera
  actBtn: null,
  actKind: '',
  driveHud: null,
  driveMphEl: null,
  proxEl: null,
  webcast: null,
  wcBrand: null,
  wcShSil: null,
  wcSsSil: null,
  wcClock: null,
  wcPhase: null,
  wcShSpeed: null,
  wcShAlt: null,
  wcLox: null,
  wcCh4: null,
  wcShLoxPct: null,
  wcShCh4Pct: null,
  wcShEngTxt: null,
  wcSsSpeed: null,
  wcSsAlt: null,
  wcSsLox: null,
  wcSsCh4: null,
  wcSsLoxPct: null,
  wcSsCh4Pct: null,
  wcSsEngTxt: null,
  wcDots: [],
  wcShipDots: [],
  wcSteps: [],
  wcArcDot: null,
  wcArcFill: null,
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
  sonicBoom2T: -1,
  clampAudioDone: false,
  rcsAudioT: 0,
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
      const sr = S.audioCtx.sampleRate;
      const len = sr * 2;
      const buf = S.audioCtx.createBuffer(1, len, sr);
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
      // Supersonic methalox shock-cell crackle impulse buffer (asymmetric sharp N-wave spikes)
      const cBuf = S.audioCtx.createBuffer(1, len, sr);
      const cData = cBuf.getChannelData(0);
      let env = 0;
      for (let i = 0; i < len; i++) {
        const r = Math.random();
        if (r > 0.991) env = (Math.random() > 0.35 ? 1 : -0.75) * (0.45 + Math.random() * 0.55);
        else env *= 0.86;
        cData[i] = Math.max(-0.95, Math.min(0.95, env + (Math.random() * 2 - 1) * 0.08));
      }
      S.crackleBuf = cBuf;
    }
    return { ctx: S.audioCtx, buf: S.noiseBuf, crackle: S.crackleBuf };
  } catch { return null; }
}

function playRaptorRoar(dur = .45, vol = .12, freq = 240, crackleK = .26, whineK = .065) {
  const a = getNoiseAudio();
  if (!a) return;
  try {
    const ctx = a.ctx;
    const now = ctx.currentTime;
    const off = Math.random() * 1.1;
    // 1. Broadband low-frequency methalox exhaust thunder
    const src = ctx.createBufferSource(); src.buffer = a.buf;
    const flt = ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = freq;
    const gn = ctx.createGain();
    gn.gain.setValueAtTime(.001, now);
    gn.gain.linearRampToValueAtTime(vol, now + .055);
    gn.gain.exponentialRampToValueAtTime(.001, now + dur);
    src.connect(flt).connect(gn).connect(ctx.destination);
    src.start(now, off); src.stop(now + dur + .02);

    // 2. Authentic supersonic Raptor acoustic crackle (shock-cell N-wave snap texture)
    if (crackleK > 0 && a.crackle) {
      const cSrc = ctx.createBufferSource(); cSrc.buffer = a.crackle;
      const cFlt = ctx.createBiquadFilter(); cFlt.type = 'bandpass';
      cFlt.frequency.value = 1850 + Math.random() * 750; cFlt.Q.value = .85;
      const cGn = ctx.createGain();
      const cVol = Math.min(.065, vol * crackleK);
      cGn.gain.setValueAtTime(.0005, now);
      cGn.gain.linearRampToValueAtTime(cVol, now + .035);
      cGn.gain.exponentialRampToValueAtTime(.0005, now + dur);
      cSrc.connect(cFlt).connect(cGn).connect(ctx.destination);
      cSrc.start(now, Math.random() * 1.1); cSrc.stop(now + dur + .02);
    }

    // 3. Subtle Raptor turbopump harmonic turbine whine (dual detuned high-pressure harmonics)
    if (whineK > 0) {
      const wVol = Math.min(.022, vol * whineK);
      const baseHz = 490 + freq * .42 + (Math.random() - .5) * 24;
      for (const [mult, type, scale] of [[1.0, 'triangle', 1.0], [2.015, 'sine', 0.45]]) {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(baseHz * mult, now);
        osc.frequency.exponentialRampToValueAtTime(baseHz * mult * 0.94, now + dur);
        const wGn = ctx.createGain();
        wGn.gain.setValueAtTime(.0003, now);
        wGn.gain.linearRampToValueAtTime(wVol * scale, now + .05);
        wGn.gain.exponentialRampToValueAtTime(.0003, now + dur);
        osc.connect(wGn).connect(ctx.destination);
        osc.start(now); osc.stop(now + dur + .02);
      }
    }
  } catch {}
}

function playSonicBoom() {
  // Iconic Starship double N-wave sonic boom crack (aft + forward shockwaves 125 ms apart) + rolling Gulf thunder!
  const a = getNoiseAudio();
  if (!a) return;
  try {
    const ctx = a.ctx;
    const now = ctx.currentTime;
    const triggerWave = (t0, peakVol, crackHz, subHz, tailDur) => {
      // Crisp N-wave supersonic crack transient
      const cSrc = ctx.createBufferSource(); cSrc.buffer = a.crackle || a.buf;
      const cFlt = ctx.createBiquadFilter(); cFlt.type = 'bandpass'; cFlt.frequency.value = crackHz; cFlt.Q.value = .65;
      const cGn = ctx.createGain();
      cGn.gain.setValueAtTime(.001, t0);
      cGn.gain.linearRampToValueAtTime(peakVol * .62, t0 + .008);
      cGn.gain.exponentialRampToValueAtTime(.001, t0 + .16);
      cSrc.connect(cFlt).connect(cGn).connect(ctx.destination);
      cSrc.start(t0, Math.random() * .8); cSrc.stop(t0 + .18);

      // Deep sub-bass overpressure punch
      const sub = ctx.createOscillator(); sub.type = 'sine';
      sub.frequency.setValueAtTime(subHz, t0);
      sub.frequency.exponentialRampToValueAtTime(28, t0 + .22);
      const sGn = ctx.createGain();
      sGn.gain.setValueAtTime(.001, t0);
      sGn.gain.linearRampToValueAtTime(peakVol * .48, t0 + .012);
      sGn.gain.exponentialRampToValueAtTime(.001, t0 + .26);
      sub.connect(sGn).connect(ctx.destination);
      sub.start(t0); sub.stop(t0 + .28);

      // Rolling Gulf coastal thunder echo tail
      const rSrc = ctx.createBufferSource(); rSrc.buffer = a.buf;
      const rFlt = ctx.createBiquadFilter(); rFlt.type = 'lowpass';
      rFlt.frequency.setValueAtTime(210, t0);
      rFlt.frequency.exponentialRampToValueAtTime(85, t0 + tailDur);
      const rGn = ctx.createGain();
      rGn.gain.setValueAtTime(.001, t0);
      rGn.gain.linearRampToValueAtTime(peakVol, t0 + .022);
      rGn.gain.exponentialRampToValueAtTime(.001, t0 + tailDur);
      rSrc.connect(rFlt).connect(rGn).connect(ctx.destination);
      rSrc.start(t0, Math.random() * .8); rSrc.stop(t0 + tailDur + .03);
    };
    triggerWave(now, .24, 1150, 92, .62);
    triggerWave(now + .128, .21, 920, 76, .88);
  } catch {}
}

function playWaterDeluge(dur = .55, vol = .09, heat = 0) {
  // High-pressure OLM A 350,000-gallon steel-plate water deluge rush (dual-band foaming spray + steam hiss!)
  const a = getNoiseAudio();
  if (!a) return;
  try {
    const ctx = a.ctx;
    const now = ctx.currentTime;
    const off = Math.random() * 1.1;
    const src = ctx.createBufferSource(); src.buffer = a.buf;
    const flt = ctx.createBiquadFilter(); flt.type = 'bandpass';
    flt.frequency.value = 1080 + heat * 460; flt.Q.value = .58;
    const gn = ctx.createGain();
    gn.gain.setValueAtTime(.001, now);
    gn.gain.linearRampToValueAtTime(vol, now + .065);
    gn.gain.exponentialRampToValueAtTime(.001, now + dur);
    src.connect(flt).connect(gn).connect(ctx.destination);
    src.start(now, off); src.stop(now + dur + .02);

    // High-pressure aerated water-curtain foam hiss layer
    const hSrc = ctx.createBufferSource(); hSrc.buffer = a.buf;
    const hFlt = ctx.createBiquadFilter(); hFlt.type = 'highpass'; hFlt.frequency.value = 2400;
    const hGn = ctx.createGain();
    hGn.gain.setValueAtTime(.0005, now);
    hGn.gain.linearRampToValueAtTime(vol * (.34 + heat * .24), now + .05);
    hGn.gain.exponentialRampToValueAtTime(.0005, now + dur);
    hSrc.connect(hFlt).connect(hGn).connect(ctx.destination);
    hSrc.start(now, (off + .4) % 1.4); hSrc.stop(now + dur + .02);
  } catch {}
}

function playRcsPuff(dur = .14, vol = .034) {
  // Crisp cold-gas Nitrogen RCS attitude-control thruster hiss
  const a = getNoiseAudio();
  if (!a) return;
  try {
    const ctx = a.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = a.buf;
    const flt = ctx.createBiquadFilter(); flt.type = 'highpass'; flt.frequency.value = 2900;
    const gn = ctx.createGain();
    gn.gain.setValueAtTime(.0005, now);
    gn.gain.linearRampToValueAtTime(vol, now + .012);
    gn.gain.exponentialRampToValueAtTime(.0005, now + dur);
    src.connect(flt).connect(gn).connect(ctx.destination);
    src.start(now, Math.random() * 1.2); src.stop(now + dur + .02);
  } catch {}
}

function playHydraulicClamp(onContact = false) {
  // Subtle Mechazilla hydraulic chopstick actuator sweep + crisp steel-on-steel catch-pin contact tone!
  const a = getNoiseAudio();
  if (!a) return;
  try {
    const ctx = a.ctx;
    const now = ctx.currentTime;
    if (!onContact) {
      // Smooth pressurized hydraulic closing hum as chopsticks swing parallel
      const osc = ctx.createOscillator(); osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(118, now + .85);
      const flt = ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 340;
      const gn = ctx.createGain();
      gn.gain.setValueAtTime(.0005, now);
      gn.gain.linearRampToValueAtTime(.032, now + .14);
      gn.gain.exponentialRampToValueAtTime(.0005, now + .88);
      osc.connect(flt).connect(gn).connect(ctx.destination);
      osc.start(now); osc.stop(now + .92);
    } else {
      // Synchronized metallic catch-pin impact thud + damped steel rail resonance + hydraulic cushion lock
      const thud = ctx.createOscillator(); thud.type = 'triangle';
      thud.frequency.setValueAtTime(142, now);
      thud.frequency.exponentialRampToValueAtTime(42, now + .28);
      const tGn = ctx.createGain();
      tGn.gain.setValueAtTime(.001, now);
      tGn.gain.linearRampToValueAtTime(.11, now + .008);
      tGn.gain.exponentialRampToValueAtTime(.001, now + .32);
      thud.connect(tGn).connect(ctx.destination);
      thud.start(now); thud.stop(now + .34);

      for (const [hz, dur, g] of [[412, .22, .034], [618, .18, .024], [886, .14, .016]]) {
        const ring = ctx.createOscillator(); ring.type = 'sine';
        ring.frequency.setValueAtTime(hz, now);
        ring.frequency.exponentialRampToValueAtTime(hz * .97, now + dur);
        const rGn = ctx.createGain();
        rGn.gain.setValueAtTime(.0005, now);
        rGn.gain.linearRampToValueAtTime(g, now + .006);
        rGn.gain.exponentialRampToValueAtTime(.0005, now + dur);
        ring.connect(rGn).connect(ctx.destination);
        ring.start(now); ring.stop(now + dur + .02);
      }
      // Pressurized hydraulic snubber hiss on cushion dip
      const hSrc = ctx.createBufferSource(); hSrc.buffer = a.buf;
      const hFlt = ctx.createBiquadFilter(); hFlt.type = 'bandpass'; hFlt.frequency.value = 680; hFlt.Q.value = 1.1;
      const hGn = ctx.createGain();
      hGn.gain.setValueAtTime(.0005, now + .04);
      hGn.gain.linearRampToValueAtTime(.048, now + .12);
      hGn.gain.exponentialRampToValueAtTime(.0005, now + .95);
      hSrc.connect(hFlt).connect(hGn).connect(ctx.destination);
      hSrc.start(now + .04, Math.random() * .8); hSrc.stop(now + .98);
    }
  } catch {}
}

function playOceanSurf(dur = 2.6, vol = .028) {
  // Smooth coastal Gulf of Mexico rolling surf wash (no crackle/whine!)
  const a = getNoiseAudio();
  if (!a) return;
  try {
    const ctx = a.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = a.buf;
    const flt = ctx.createBiquadFilter(); flt.type = 'lowpass';
    flt.frequency.setValueAtTime(210, now);
    flt.frequency.linearRampToValueAtTime(420, now + dur * .38);
    flt.frequency.exponentialRampToValueAtTime(175, now + dur);
    const gn = ctx.createGain();
    gn.gain.setValueAtTime(.0005, now);
    gn.gain.linearRampToValueAtTime(vol, now + dur * .35);
    gn.gain.exponentialRampToValueAtTime(.0005, now + dur);
    src.connect(flt).connect(gn).connect(ctx.destination);
    src.start(now, Math.random() * .6); src.stop(now + dur + .03);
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

function registerPackColliders(pk, colliders, Z0, api) {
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
      const h = c.h || 5;
      addPoly(obbCorners(c), h);
      const base = api?.packGround ? api.packGround(pk, c.cx, c.cy) : Z0;
      const z0 = c.z0 != null ? c.z0 : base - 1.0;
      const z1 = c.z1 != null ? c.z1 : base + h;
      const lx0 = Math.min(c.lx0, c.lx1), lx1 = Math.max(c.lx0, c.lx1);
      const lz0 = Math.min(c.lz0, c.lz1), lz1 = Math.max(c.lz0, c.lz1);
      api?.addPackOBB?.(pk, c.cx, c.cy, c.ry || 0, lx0, lx1, lz0, lz1, z0, z1);
    } else if (c.kind === 'circ') {
      const h = c.h || 8;
      const p = [], segs = 10;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        p.push([c.x + Math.cos(a) * c.r, c.y + Math.sin(a) * c.r]);
      }
      addPoly(p, h);
      const base = api?.packGround ? api.packGround(pk, c.x, c.y) : Z0;
      const z0 = c.z0 != null ? c.z0 : base - 1.0;
      const z1 = c.z1 != null ? c.z1 : base + h;
      api?.addPackSolid?.(pk, c.x, c.y, c.r, z0, z1);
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
  const whole = neg ? Math.ceil(a) : Math.floor(a);
  const hh = Math.floor(whole / 3600);
  const mm = Math.floor((whole % 3600) / 60);
  const ss = Math.floor(whole % 60);
  return `${neg ? 'T-' : 'T+'}${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

function toggleTowerElevator() {
  if (!S.built || !S.api) return;
  if (!S.liftRiding) {
    const px = S.api.player?.x, py = S.api.player?.y;
    if (px == null || py == null || Math.hypot(px - TOWER_A.x, py - TOWER_A.y) > 20) return;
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
  if (S.wcBrand) S.wcBrand.style.display = active ? 'block' : 'none';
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
    shThrottle = 1.0,
    shPitchDeg = 0,
    ssSpeed = 0,
    ssAltM = 0,
    ssLox = 100,
    ssCh4 = 100,
    ssLit = 0,
    ssPitchDeg = 0,
    stepIdx = 0,
    arcProgress = 0,
  } = opts;

  if (S.wcClock) S.wcClock.textContent = fmtMissionClock(clockSec);
  if (S.wcPhase) S.wcPhase.textContent = String(phase).toUpperCase();
  if (S.wcShSil) S.wcShSil.style.transform = `rotate(${Number(shPitchDeg).toFixed(1)}deg)`;
  if (S.wcSsSil) S.wcSsSil.style.transform = `rotate(${Number(ssPitchDeg).toFixed(1)}deg)`;

  // Authentic SpaceX Flight 5-8 uppercase tabular-nums monospace telemetry (SPEED KM/H & ALTITUDE KM)
  const fmtAlt = m => {
    const km = Math.max(0, m) / 1000;
    return km >= 10 ? km.toFixed(1) : km.toFixed(2);
  };
  if (S.wcShSpeed) S.wcShSpeed.textContent = String(Math.max(0, Math.round(shSpeed))).padStart(5, ' ');
  if (S.wcShAlt) S.wcShAlt.textContent = fmtAlt(shAltM);
  const shLoxPct = Math.max(2, Math.min(100, shLox));
  const shCh4Pct = Math.max(2, Math.min(100, shCh4));
  if (S.wcLox) S.wcLox.style.width = `${shLoxPct}%`;
  if (S.wcCh4) S.wcCh4.style.width = `${shCh4Pct}%`;
  if (S.wcShLoxPct) S.wcShLoxPct.textContent = `${Math.round(shLoxPct)}%`;
  if (S.wcShCh4Pct) S.wcShCh4Pct.textContent = `${Math.round(shCh4Pct)}%`;
  if (S.wcShEngTxt) S.wcShEngTxt.textContent = shLit > 0 ? `${shLit}/33` : 'B14';

  if (S.wcSsSpeed) S.wcSsSpeed.textContent = String(Math.max(0, Math.round(ssSpeed))).padStart(5, ' ');
  if (S.wcSsAlt) S.wcSsAlt.textContent = fmtAlt(ssAltM);
  const ssLoxPct = Math.max(2, Math.min(100, ssLox));
  const ssCh4Pct = Math.max(2, Math.min(100, ssCh4));
  if (S.wcSsLox) S.wcSsLox.style.width = `${ssLoxPct}%`;
  if (S.wcSsCh4) S.wcSsCh4.style.width = `${ssCh4Pct}%`;
  if (S.wcSsLoxPct) S.wcSsLoxPct.textContent = `${Math.round(ssLoxPct)}%`;
  if (S.wcSsCh4Pct) S.wcSsCh4Pct.textContent = `${Math.round(ssCh4Pct)}%`;
  if (S.wcSsEngTxt) S.wcSsEngTxt.textContent = ssLit > 0 ? `${ssLit}/6` : 'S34';

  // Pixel-exact SpaceX Flight 5-8 Super Heavy 33-Raptor ring: hollow white outlines -> pure glowing white when burning!
  const thr = Math.max(0.45, Math.min(1.0, shThrottle));
  for (let i = 0; i < S.wcDots.length; i++) {
    const dot = S.wcDots[i];
    const lit = i < shLit;
    if (lit) {
      dot.setAttribute('fill', '#ffffff');
      dot.setAttribute('stroke', '#ffffff');
      dot.setAttribute('stroke-width', '1.05');
      dot.setAttribute('fill-opacity', (0.78 + thr * 0.22).toFixed(2));
      dot.setAttribute('filter', 'url(#sbEngGlow)');
    } else {
      dot.setAttribute('fill', 'none');
      dot.setAttribute('stroke', 'rgba(255,255,255,0.42)');
      dot.setAttribute('stroke-width', '0.95');
      dot.setAttribute('fill-opacity', '1');
      dot.removeAttribute('filter');
    }
  }
  // Pixel-exact Starship 6-Raptor cluster (3 small inner SL + 3 large outer RVac): hollow white outlines -> pure glowing white!
  for (let i = 0; i < S.wcShipDots.length; i++) {
    const dot = S.wcShipDots[i];
    const lit = i < ssLit;
    if (lit) {
      dot.setAttribute('fill', '#ffffff');
      dot.setAttribute('stroke', '#ffffff');
      dot.setAttribute('stroke-width', '1.25');
      dot.setAttribute('filter', 'url(#sbEngGlow)');
    } else {
      dot.setAttribute('fill', 'none');
      dot.setAttribute('stroke', 'rgba(255,255,255,0.42)');
      dot.setAttribute('stroke-width', '1.1');
      dot.removeAttribute('filter');
    }
  }
  for (let i = 0; i < S.wcSteps.length; i++) {
    const done = i < stepIdx;
    const cur = i === stepIdx;
    S.wcSteps[i].style.color = cur ? '#ffffff' : done ? 'rgba(255,255,255,0.72)' : 'rgba(255,255,255,0.34)';
    S.wcSteps[i].style.borderBottomColor = cur ? '#ffffff' : done ? 'rgba(255,255,255,0.36)' : 'transparent';
  }
  const p = Math.max(0, Math.min(1, arcProgress));
  if (S.wcArcFill) {
    // Exact quadratic Bezier arc length (~181.5 px) for M 12 27 Q 100 -10 188 27
    const totalLen = 181.5;
    S.wcArcFill.setAttribute('stroke-dashoffset', (totalLen * (1 - p)).toFixed(1));
  }
  if (S.wcArcDot) {
    // Exact point on quadratic Bezier B(t) = (1-t)^2 P0 + 2(1-t)t P1 + t^2 P2
    const omt = 1 - p;
    const ax = omt * omt * 12 + 2 * omt * p * 100 + p * p * 188;
    const ay = omt * omt * 27 + 2 * omt * p * (-10) + p * p * 27;
    S.wcArcDot.setAttribute('cx', ax.toFixed(1));
    S.wcArcDot.setAttribute('cy', ay.toFixed(1));
  }
}

function setCybertruckDriving(on) {
  if (!S.built || !S.api) return;
  if (on && !S.ct.active) {
    // Enforce real-world proximity: walk up to ANY of the 4 Cybertrucks to get in!
    const chosen = nearestCybertruck(S.api.player?.x, S.api.player?.y);
    if (!chosen || !chosen.group) return;
    S.ct = chosen;
    const ct = chosen;
    if (S.camIdx !== 0) setCamMode(0);
    ct.active = true;
    if (ct.dynCol) ct.dynCol.active = false;
    ct.speed = 0;
    ct.steer = 0;
    ct.cockpit = false;
    S.api.setIndoorCam?.(null);
    if (S.driveCamBtn) S.driveCamBtn.textContent = '📷 Cockpit [C]';
    S.api.setCustomDrive({ active: true, speed: 0, kind: 'cybertruck' });
    const h = S.api.packGround(S.pk, ct.x, ct.y);
    S.api.syncCustomDrive(S.placeRef, ct.x, ct.y, ct.ang, h, 0);
    S.api.setCamPitch?.(0.08);
    const coachEl = document.getElementById('coach');
    if (coachEl) coachEl.style.display = 'none';
    S.api.sfx(220, .14, 'sine', .05, 0, 480);
    S.api.banner('⚡ CYBERTRUCK', 'W A S D / Arrows to drive · C for Cockpit View · E to exit');
  } else if (!on && S.ct?.active) {
    const ct = S.ct;
    ct.active = false;
    ct.speed = 0;
    ct.cockpit = false;
    if (ct.group) {
      ct.group.rotation.x = 0;
      ct.group.rotation.z = 0;
    }
    if (ct.dynCol) {
      ct.dynCol.cx = ct.x;
      ct.dynCol.cy = ct.y;
      ct.dynCol.ry = -ct.ang;
      ct.dynCol.active = true;
    }
    S.api.setCameraOverride?.(null, null);
    if (ct.rearBarMat) ct.rearBarMat.color.setHex(0xff2222);
    if (ct.chmslMat) ct.chmslMat.color.setHex(0x551212);
    if (ct.revMat) ct.revMat.color.setHex(0x1e242c);
    if (ct.updateScreen) { ct.updateScreen(0, 'P'); ct.lastScrKey = '0:P'; }
    S.api.setCustomDrive(null);
    let lx = ct.x - Math.sin(ct.ang) * 2.4;
    let ly = ct.y - Math.cos(ct.ang) * 2.4;
    const exitBlocked = (ex, ey) => {
      for (const other of S.cts) {
        if (other === ct || !other.group) continue;
        if (resolveCircleVsCollider(ex, ey, .45, { kind: 'obb', cx: other.x, cy: other.y, ry: -other.ang, lx0: -2.9, lx1: 2.9, lz0: -1.12, lz1: 1.12 })) return true;
      }
      return false;
    };
    if (exitBlocked(lx, ly)) {
      const rx = ct.x + Math.sin(ct.ang) * 2.4, ry = ct.y + Math.cos(ct.ang) * 2.4;
      if (!exitBlocked(rx, ry)) { lx = rx; ly = ry; }
    }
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
      #sbScopeHud{position:fixed;inset:0;z-index:13;display:none;pointer-events:none;background:radial-gradient(circle at 50% 50%,transparent 31%,rgba(2,5,10,.82) 38%,rgba(2,5,10,.96) 52%)}
      #sbScopeHud .sb-ret{position:absolute;left:50%;top:50%;width:min(62vh,62vw);height:min(62vh,62vw);transform:translate(-50%,-50%);border:2px solid rgba(255,255,255,.45);border-radius:50%;box-shadow:0 0 0 1px rgba(0,0,0,.6) inset}
      #sbScopeHud .sb-ret::before{content:"";position:absolute;left:50%;top:8%;bottom:8%;width:1px;background:linear-gradient(to bottom,rgba(255,255,255,.35) 0%,transparent 42%,transparent 58%,rgba(255,255,255,.35) 100%)}
      #sbScopeHud .sb-ret::after{content:"";position:absolute;top:50%;left:8%;right:8%;height:1px;background:linear-gradient(to right,rgba(255,255,255,.35) 0%,transparent 42%,transparent 58%,rgba(255,255,255,.35) 100%)}
      #sbScopeHud .sb-sbar{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);display:flex;align-items:center;gap:12px;padding:7px 16px;border-radius:999px;background:rgba(6,10,16,.88);border:1px solid rgba(255,255,255,.26);color:#f8fafc;font:700 12px "Helvetica Neue",Inter,Arial,sans-serif;letter-spacing:.08em;pointer-events:auto;white-space:nowrap}
      #sbScopeHud .sb-sbar button{cursor:pointer;border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:4px 12px;background:rgba(255,255,255,.12);color:#fff;font:700 11px "Helvetica Neue",Inter,Arial,sans-serif}
      #sbBoardHud{box-sizing:border-box;position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:15;display:none;align-items:center;gap:10px;padding:8px 16px;border-radius:999px;background:rgba(6,10,16,.90);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.26);box-shadow:0 8px 26px rgba(0,0,0,.5);color:#f8fafc;font:800 13px "Helvetica Neue",Inter,Arial,sans-serif;letter-spacing:.06em;white-space:nowrap}
      #sbBoardHud button{cursor:pointer;border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:6px 14px;background:rgba(255,255,255,.12);color:#fff;font:800 12px "Helvetica Neue",Inter,Arial,sans-serif}
      #sbBoardHud button.sb-go{background:#ffffff;color:#05080f;border-color:#ffffff}
      /* OFFICIAL SPACEX STARSHIP FLIGHT 5–8 BOTTOM WEBCAST TELEMETRY OVERLAY (Transparent Bottom Gradient Scrim!) */
      #sbWcBrand{position:fixed;top:calc(env(safe-area-inset-top,0px) + 21px);right:calc(env(safe-area-inset-right,0px) + 76px);z-index:14;display:none;pointer-events:none;font:800 12.5px "Helvetica Neue",Inter,Arial,sans-serif;letter-spacing:.42em;color:rgba(255,255,255,.82);text-transform:uppercase;text-shadow:0 1px 12px rgba(0,0,0,.62);user-select:none}
      #sbWebcast{box-sizing:border-box;position:fixed;left:0;right:0;bottom:0;z-index:14;display:none;align-items:flex-end;justify-content:space-between;gap:0;padding:30px 28px 14px;background:linear-gradient(to top,rgba(4,7,12,0.88) 0%,rgba(4,7,12,0.52) 68%,rgba(4,7,12,0) 100%);border-top:none;color:#ffffff;font-family:"Helvetica Neue",Inter,Arial,sans-serif;pointer-events:none}
      .sb-wing{display:flex;align-items:center;gap:14px;min-width:0;flex:1 1 0;padding:0 10px}
      .sb-wing.left{padding-left:0}
      .sb-wing.right{justify-content:flex-end;padding-right:0}
      .sb-vcol{display:flex;flex-direction:column;gap:5px;min-width:186px}
      .sb-vtitle{font-size:10px;font-weight:800;letter-spacing:.24em;color:rgba(255,255,255,.92);text-transform:uppercase;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.16);padding-bottom:3px;text-shadow:0 1px 6px rgba(0,0,0,.55)}
      .sb-vtag{font-family:"JetBrains Mono","SF Mono","Roboto Mono",ui-monospace,Menlo,monospace;font-size:9px;font-weight:700;letter-spacing:.12em;color:rgba(255,255,255,.68)}
      .sb-metrics{display:flex;gap:18px;align-items:flex-end;margin-top:1px}
      .sb-metric{display:flex;flex-direction:column;gap:1px}
      .sb-mlbl{font-size:8px;font-weight:700;letter-spacing:.16em;color:rgba(255,255,255,.58);text-transform:uppercase}
      .sb-mval{font-family:"JetBrains Mono","SF Mono","Roboto Mono",ui-monospace,Menlo,monospace;font-size:16px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:.03em;color:#ffffff;line-height:1.1;white-space:pre;text-shadow:0 1px 8px rgba(0,0,0,.6)}
      .sb-munit{font-family:"Helvetica Neue",Inter,Arial,sans-serif;font-size:9px;font-weight:700;letter-spacing:.1em;color:rgba(255,255,255,.68);margin-left:4px}
      .sb-bars{display:flex;flex-direction:column;gap:3px;margin-top:2px}
      .sb-brow{display:flex;align-items:center;gap:7px;font-family:"JetBrains Mono","SF Mono","Roboto Mono",ui-monospace,Menlo,monospace;font-size:8.5px;font-weight:700;letter-spacing:.1em;color:rgba(255,255,255,.78)}
      .sb-brow .sb-blbl{width:24px;color:rgba(255,255,255,.62)}
      .sb-brow .sb-bpct{width:26px;text-align:right;font-variant-numeric:tabular-nums;color:rgba(255,255,255,.58)}
      .sb-btrack{flex:1;height:3.5px;background:rgba(255,255,255,.16);border-radius:1px;overflow:hidden}
      .sb-bfill{height:100%;transition:width .16s linear;border-radius:1px}
      .sb-bfill.lox{background:linear-gradient(90deg,rgba(255,255,255,.78) 0%,#ffffff 100%)}
      .sb-bfill.ch4{background:linear-gradient(90deg,rgba(226,232,240,.72) 0%,#f8fafc 100%)}
      .sb-center-wrap{display:flex;align-items:center;justify-content:center;gap:14px;flex:0 0 auto;padding:0 10px}
      .sb-sil-wrap{width:50px;height:62px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
      #sbWcShSil,#sbWcSsSil{display:block;transform-origin:50% 50%;transition:transform .12s linear;filter:drop-shadow(0 1px 6px rgba(0,0,0,.65))}
      .sb-center{display:flex;flex-direction:column;align-items:center;justify-content:center;flex:0 0 248px;text-align:center;padding:0 8px}
      #sbWcClock{font-family:"JetBrains Mono","SF Mono","Roboto Mono",ui-monospace,Menlo,monospace;font-size:27px;font-weight:700;letter-spacing:.08em;font-variant-numeric:tabular-nums;color:#ffffff;line-height:1.02;text-shadow:0 2px 14px rgba(0,0,0,.72)}
      .sb-wtitle{font-size:9.5px;font-weight:800;letter-spacing:.26em;color:rgba(255,255,255,.86);margin-top:3px;text-transform:uppercase;text-shadow:0 1px 8px rgba(0,0,0,.65)}
      #sbWcPhase{font-size:8.5px;font-weight:700;letter-spacing:.2em;color:rgba(255,255,255,.64);margin-top:2px;text-transform:uppercase}
      .sb-steps{display:flex;gap:12px;margin-top:2px;font-size:8px;font-weight:700;letter-spacing:.16em;text-transform:uppercase}
      .sb-wstep{padding-bottom:2px;border-bottom:1.5px solid transparent;color:rgba(255,255,255,.34);transition:color .2s,border-color .2s}
      #sbWcCtrls{position:fixed;right:18px;bottom:122px;z-index:15;display:none;align-items:center;gap:6px;pointer-events:auto}
      #sbWcCtrls button{cursor:pointer;border:1px solid rgba(255,255,255,.22);background:rgba(4,7,12,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#ffffff;border-radius:4px;padding:5px 10px;font:700 10px "Helvetica Neue",Inter,Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;box-shadow:0 4px 14px rgba(0,0,0,.35);transition:background .15s,border-color .15s}
      #sbWcCtrls button:hover{background:rgba(16,24,38,.88);border-color:rgba(255,255,255,.55)}
      body.sb-webcast-on #jumpBtn, body.sb-webcast-on #diveBtn, body.sb-webcast-on .stickpad{display:none !important}
      @media (max-width: 1080px){
        .sb-vcol{min-width:158px}
        .sb-center{flex:0 0 212px}
        .sb-center-wrap{gap:8px;padding:0 4px}
        .sb-sil-wrap{width:42px;height:54px}
      }
      @media (max-width: 820px){
        #sbActBtn{bottom:164px;padding:9px 16px;font-size:13px}
        #sbDriveHud{bottom:164px;font-size:12px}
        #sbProx{bottom:216px;font-size:11px;padding:4px 10px;max-width:calc(100vw - 24px);overflow:hidden;text-overflow:ellipsis}
        #sbWcBrand{top:calc(env(safe-area-inset-top,0px) + 17px);right:calc(env(safe-area-inset-right,0px) + 64px);font-size:10.5px;letter-spacing:.32em}
        #sbWebcast{flex-wrap:wrap;padding:20px 10px 10px;gap:4px 10px;background:linear-gradient(to top,rgba(4,7,12,0.92) 0%,rgba(4,7,12,0.68) 76%,rgba(4,7,12,0) 100%)}
        .sb-center-wrap{order:-1;flex:1 0 100%;gap:10px;justify-content:center;padding:0 0 4px;margin-bottom:2px}
        .sb-center{flex:0 1 auto;padding:0 4px}
        .sb-sil-wrap{width:28px;height:34px}
        #sbWcShSil,#sbWcSsSil{width:24px;height:34px}
        #sbWcClock{font-size:16px;letter-spacing:.08em}
        .sb-wtitle{font-size:8px;letter-spacing:.18em;margin-top:1px}
        #sbWcPhase{font-size:8px;letter-spacing:.12em;margin-top:1px}
        #sbWcArcSvg,.sb-steps{display:none !important}
        .sb-wing{flex:1 1 45%;gap:8px;padding:0}
        .sb-wing svg{width:46px !important;height:46px !important}
        .sb-vcol{min-width:0;flex:1}
        .sb-vtitle{font-size:9px;letter-spacing:.1em}
        .sb-mval{font-size:12px}
        .sb-munit{font-size:8px}
        .sb-mlbl{font-size:7.5px}
        .sb-metrics{gap:8px}
        .sb-brow .sb-bpct{display:none}
        #sbWcCtrls{right:8px;bottom:118px}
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
    else if (S.actKind === 'scope') setScopeMode(true);
    else if (S.actKind === 'board') startStarshipBoarding();
  };
  document.body.appendChild(actBtn);
  S.actBtn = actBtn;

  const scopeHud = document.createElement('div');
  scopeHud.id = 'sbScopeHud';
  scopeHud.innerHTML = `<div class="sb-ret"></div><div class="sb-sbar"><span>🔭 600MM F/4 · STARBASE LIVE CAM · PAD A</span><span style="opacity:.7">W/S Tilt · A/D Pan</span><button id="sbScopeExit" type="button">Exit [E]</button></div>`;
  scopeHud.querySelector('#sbScopeExit').onclick = () => setScopeMode(false);
  document.body.appendChild(scopeHud);
  S.scope.hud = scopeHud;

  const boardHud = document.createElement('div');
  boardHud.id = 'sbBoardHud';
  boardHud.innerHTML = `<span id="sbBoardLbl">🚀 STARSHIP S34 CREW DECK</span><button id="sbBoardLaunch" class="sb-go" type="button">🔥 Launch Onboard [L]</button><button id="sbBoardExit" type="button">Disembark [E]</button>`;
  boardHud.querySelector('#sbBoardLaunch').onclick = () => triggerLaunch();
  boardHud.querySelector('#sbBoardExit').onclick = () => exitStarshipBoarding();
  document.body.appendChild(boardHud);
  S.boardHud = boardHud;

  const toggleCockpit = () => {
    if (!S.ct.active) return;
    S.ct.cockpit = !S.ct.cockpit;
    if (!S.ct.cockpit) S.api?.setCameraOverride?.(null, null);
    if (S.driveCamBtn) S.driveCamBtn.textContent = S.ct.cockpit ? '📷 Chase [C]' : '📷 Cockpit [C]';
  };
  const driveHud = document.createElement('div');
  driveHud.id = 'sbDriveHud';
  driveHud.innerHTML = `<span id="sbDriveMph">⚡ 0 MPH</span><button id="sbDriveCamBtn" type="button">📷 Cockpit [C]</button><button id="sbExitDriveBtn" type="button">Exit [E]</button>`;
  driveHud.querySelector('#sbDriveCamBtn').onclick = toggleCockpit;
  driveHud.querySelector('#sbExitDriveBtn').onclick = () => setCybertruckDriving(false);
  document.body.appendChild(driveHud);
  S.driveHud = driveHud;
  S.driveMphEl = driveHud.querySelector('#sbDriveMph');
  S.driveCamBtn = driveHud.querySelector('#sbDriveCamBtn');

  const prox = document.createElement('div');
  prox.id = 'sbProx';
  document.body.appendChild(prox);
  S.proxEl = prox;

  window.addEventListener('keydown', e => {
    if (api.player?.placeId !== 'starbase' || api.player.paused || document.activeElement?.tagName === 'INPUT') return;
    if (e.code === 'KeyL') triggerLaunch();
    else if (e.code === 'KeyE') {
      if (S.scope.active) setScopeMode(false);
      else if (S.boardState) exitStarshipBoarding();
      else if (S.ct.active) setCybertruckDriving(false);
      else if (nearCybertruck(api.player?.x, api.player?.y)) setCybertruckDriving(true);
      else if (nearScope(api.player?.x, api.player?.y)) setScopeMode(true);
      else if (nearTowerElevator(api.player?.x, api.player?.y)) startStarshipBoarding();
    }
    else if (e.code === 'Escape') {
      if (S.scope.active) setScopeMode(false);
      else if (S.boardState) exitStarshipBoarding();
    }
    else if (e.code === 'KeyC') {
      if (S.phase !== 'idle') {
        e.stopImmediatePropagation();
        e.preventDefault();
        setCamMode(S.camIdx + 1);
      } else if (S.ct.active) {
        e.stopImmediatePropagation();
        e.preventDefault();
        toggleCockpit();
      }
    }
    else if (e.code === 'KeyT') toggleTowerElevator();
    else if (e.code === 'KeyH' && S.ct.active) {
      api.sfx(370, .28, 'sawtooth', .05); api.sfx(466, .28, 'sawtooth', .045);
    }
  }, true);

  // Top-right subtle SPACEX webcast watermark (visible ONLY while phase !== 'idle', cleanly left of Phone button!)
  const brand = document.createElement('div');
  brand.id = 'sbWcBrand';
  brand.textContent = 'SPACEX';
  document.body.appendChild(brand);
  S.wcBrand = brand;

  // OFFICIAL SPACEX STARSHIP FLIGHT 5–8 BOTTOM WEBCAST TELEMETRY OVERLAY
  const wc = document.createElement('div');
  wc.id = 'sbWebcast';
  // Far-left Super Heavy 33-Raptor Ring (3 center + 10 inner + 20 outer crisp hollow white circle outlines -> pure white when lit!)
  let dotsSvg = '';
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
    dotsSvg += `<circle class="sb-rdot" cx="${(38 + Math.cos(a) * 5.4).toFixed(2)}" cy="${(38 + Math.sin(a) * 5.4).toFixed(2)}" r="2.65" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="0.95"/>`;
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    dotsSvg += `<circle class="sb-rdot" cx="${(38 + Math.cos(a) * 15.0).toFixed(2)}" cy="${(38 + Math.sin(a) * 15.0).toFixed(2)}" r="2.6" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="0.95"/>`;
  }
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 - Math.PI / 2;
    dotsSvg += `<circle class="sb-rdot" cx="${(38 + Math.cos(a) * 26.8).toFixed(2)}" cy="${(38 + Math.sin(a) * 26.8).toFixed(2)}" r="2.55" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="0.95"/>`;
  }
  // Far-right Starship 6-Raptor Cluster (3 SMALL inner sea-level circles r=4.6 + 3 LARGE outer RVac circles r=10.5 in asymmetric triangle!)
  let shipDotsSvg = '';
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
    shipDotsSvg += `<circle class="sb-sdot" cx="${(38 + Math.cos(a) * 6.2).toFixed(2)}" cy="${(38 + Math.sin(a) * 6.2).toFixed(2)}" r="4.6" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.1"/>`;
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
    shipDotsSvg += `<circle class="sb-sdot" cx="${(38 + Math.cos(a) * 19.8).toFixed(2)}" cy="${(38 + Math.sin(a) * 19.8).toFixed(2)}" r="10.5" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.15"/>`;
  }
  wc.innerHTML = `
    <div class="sb-wing left">
      <svg width="76" height="76" viewBox="0 0 76 76" style="flex-shrink:0;overflow:visible">
        <defs>
          <filter id="sbEngGlow" x="-70%" y="-70%" width="240%" height="240%">
            <feGaussianBlur stdDeviation="2.1" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <circle cx="38" cy="38" r="33.5" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="0.9"/>
        ${dotsSvg}
      </svg>
      <div class="sb-vcol">
        <div class="sb-vtitle"><span>SUPER HEAVY</span><span id="sbShEngTxt" class="sb-vtag">B14</span></div>
        <div class="sb-metrics">
          <div class="sb-metric"><span class="sb-mlbl">SPEED KM/H</span><span class="sb-mval"><span id="sbShSpeed">    0</span></span></div>
          <div class="sb-metric"><span class="sb-mlbl">ALTITUDE KM</span><span class="sb-mval"><span id="sbShAlt">0.00</span></span></div>
        </div>
        <div class="sb-bars">
          <div class="sb-brow"><span class="sb-blbl">LOX</span><div class="sb-btrack"><div id="sbWcLox" class="sb-bfill lox" style="width:99%"></div></div><span id="sbShLoxPct" class="sb-bpct">99%</span></div>
          <div class="sb-brow"><span class="sb-blbl">CH4</span><div class="sb-btrack"><div id="sbWcCh4" class="sb-bfill ch4" style="width:99%"></div></div><span id="sbShCh4Pct" class="sb-bpct">99%</span></div>
        </div>
      </div>
    </div>
    <div class="sb-center-wrap">
      <div class="sb-sil-wrap">
        <svg id="sbWcShSil" width="40" height="58" viewBox="0 0 44 64" style="overflow:visible">
          <rect x="17" y="10" width="10" height="44" rx="1" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.9)" stroke-width="1.25"/>
          <line x1="17" y1="14" x2="27" y2="14" stroke="rgba(255,255,255,0.72)" stroke-width="1"/>
          <rect x="12.2" y="15.4" width="4.8" height="2.4" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.9)" stroke-width="1.1"/>
          <rect x="27" y="15.4" width="4.8" height="2.4" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.9)" stroke-width="1.1"/>
          <line x1="18.6" y1="54" x2="18.6" y2="56.4" stroke="rgba(255,255,255,0.75)" stroke-width="1.1"/>
          <line x1="22" y1="54" x2="22" y2="56.8" stroke="rgba(255,255,255,0.75)" stroke-width="1.1"/>
          <line x1="25.4" y1="54" x2="25.4" y2="56.4" stroke="rgba(255,255,255,0.75)" stroke-width="1.1"/>
        </svg>
      </div>
      <div class="sb-center">
        <div id="sbWcClock">T-00:00:05</div>
        <div class="sb-wtitle">STARSHIP FLIGHT TEST</div>
        <div id="sbWcPhase">TERMINAL COUNT</div>
        <svg id="sbWcArcSvg" width="194" height="28" viewBox="0 0 200 33" style="display:block;margin-top:2px;overflow:visible">
          <path d="M 12 27 Q 100 -10 188 27" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="1.3" stroke-linecap="round"/>
          <path id="sbWcArcFill" d="M 12 27 Q 100 -10 188 27" fill="none" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round" stroke-dasharray="181.5" stroke-dashoffset="181.5"/>
          <circle cx="12" cy="27" r="2" fill="rgba(255,255,255,.55)"/>
          <circle cx="100" cy="8.5" r="1.6" fill="rgba(255,255,255,.38)"/>
          <circle cx="188" cy="27" r="2" fill="rgba(255,255,255,.72)"/>
          <circle id="sbWcArcDot" cx="12" cy="27" r="3.3" fill="#ffffff" stroke="#ffffff" stroke-width="1.2" filter="url(#sbEngGlow)"/>
        </svg>
        <div class="sb-steps">
          <span class="sb-wstep">LIFTOFF</span>
          <span class="sb-wstep">HOT-STAGE</span>
          <span class="sb-wstep">LANDING</span>
          <span class="sb-wstep">CATCH</span>
        </div>
      </div>
      <div class="sb-sil-wrap">
        <svg id="sbWcSsSil" width="40" height="58" viewBox="0 0 44 64" style="overflow:visible">
          <path d="M 22 8 C 25.4 12.5 27 18.8 27 25.5 L 27 53 L 17 53 L 17 25.5 C 17 18.8 18.6 12.5 22 8 Z" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.9)" stroke-width="1.25" stroke-linejoin="round"/>
          <path d="M 17.5 19 L 13.4 23 L 14.2 27.2 L 17.1 26.2 Z" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.88)" stroke-width="1.1" stroke-linejoin="round"/>
          <path d="M 26.5 19 L 30.6 23 L 29.8 27.2 L 26.9 26.2 Z" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.88)" stroke-width="1.1" stroke-linejoin="round"/>
          <path d="M 17 42 L 12.2 46.8 L 12.6 53 L 17 52.2 Z" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.88)" stroke-width="1.1" stroke-linejoin="round"/>
          <path d="M 27 42 L 31.8 46.8 L 31.4 53 L 27 52.2 Z" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.88)" stroke-width="1.1" stroke-linejoin="round"/>
          <line x1="17" y1="33" x2="27" y2="33" stroke="rgba(255,255,255,0.45)" stroke-width="0.9"/>
        </svg>
      </div>
    </div>
    <div class="sb-wing right">
      <div class="sb-vcol">
        <div class="sb-vtitle"><span>STARSHIP</span><span id="sbSsEngTxt" class="sb-vtag">S34</span></div>
        <div class="sb-metrics">
          <div class="sb-metric"><span class="sb-mlbl">SPEED KM/H</span><span class="sb-mval"><span id="sbSsSpeed">    0</span></span></div>
          <div class="sb-metric"><span class="sb-mlbl">ALTITUDE KM</span><span class="sb-mval"><span id="sbSsAlt">0.09</span></span></div>
        </div>
        <div class="sb-bars">
          <div class="sb-brow"><span class="sb-blbl">LOX</span><div class="sb-btrack"><div id="sbSsLox" class="sb-bfill lox" style="width:100%"></div></div><span id="sbSsLoxPct" class="sb-bpct">100%</span></div>
          <div class="sb-brow"><span class="sb-blbl">CH4</span><div class="sb-btrack"><div id="sbSsCh4" class="sb-bfill ch4" style="width:100%"></div></div><span id="sbSsCh4Pct" class="sb-bpct">100%</span></div>
        </div>
      </div>
      <svg width="76" height="76" viewBox="0 0 76 76" style="flex-shrink:0;overflow:visible">
        <circle cx="38" cy="38" r="33.5" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="0.9"/>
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
  S.wcShSil = wc.querySelector('#sbWcShSil');
  S.wcSsSil = wc.querySelector('#sbWcSsSil');
  S.wcClock = wc.querySelector('#sbWcClock');
  S.wcPhase = wc.querySelector('#sbWcPhase');
  S.wcShSpeed = wc.querySelector('#sbShSpeed');
  S.wcShAlt = wc.querySelector('#sbShAlt');
  S.wcLox = wc.querySelector('#sbWcLox');
  S.wcCh4 = wc.querySelector('#sbWcCh4');
  S.wcShLoxPct = wc.querySelector('#sbShLoxPct');
  S.wcShCh4Pct = wc.querySelector('#sbShCh4Pct');
  S.wcShEngTxt = wc.querySelector('#sbShEngTxt');
  S.wcSsSpeed = wc.querySelector('#sbSsSpeed');
  S.wcSsAlt = wc.querySelector('#sbSsAlt');
  S.wcSsLox = wc.querySelector('#sbSsLox');
  S.wcSsCh4 = wc.querySelector('#sbSsCh4');
  S.wcSsLoxPct = wc.querySelector('#sbSsLoxPct');
  S.wcSsCh4Pct = wc.querySelector('#sbSsCh4Pct');
  S.wcSsEngTxt = wc.querySelector('#sbSsEngTxt');
  S.wcArcDot = wc.querySelector('#sbWcArcDot');
  S.wcArcFill = wc.querySelector('#sbWcArcFill');
  S.wcDots = [...wc.querySelectorAll('.sb-rdot')];
  S.wcShipDots = [...wc.querySelectorAll('.sb-sdot')];
  S.wcSteps = [...wc.querySelectorAll('.sb-wstep')];
}

function setScopeMode(on) {
  if (!S.built || !S.api) return;
  if (on && !S.scope.active) {
    if (S.ct.active) setCybertruckDriving(false);
    S.scope.active = true;
    S.scope.alt = 78;
    S.scope.pan = 0;
    S.api.setIndoorCam?.(null);
    if (S.scope.hud) S.scope.hud.style.display = 'block';
    S.api.sfx(520, .08, 'sine', .03);
  } else if (!on && S.scope.active) {
    S.scope.active = false;
    if (S.scope.hud) S.scope.hud.style.display = 'none';
    if (S.camIdx === 0 && !S.boardState && !S.liftRiding) S.api.setCameraOverride?.(null, null);
    S.api.sfx(340, .06, 'sine', .025);
  }
}

function startStarshipBoarding() {
  if (!S.built || !S.api || S.phase !== 'idle') return;
  if (S.ct.active) setCybertruckDriving(false);
  if (S.scope.active) setScopeMode(false);
  S.liftRiding = false;
  S.boardState = 'riding_up';
  S.liftY = 7.5;
  S.boardYaw = 0;
  S.boardPitch = 0;
  S.api.setIndoorCam?.(null);
  if (S.boardHud) {
    S.boardHud.style.display = 'flex';
    const lbl = S.boardHud.querySelector('#sbBoardLbl');
    const lbtn = S.boardHud.querySelector('#sbBoardLaunch');
    if (lbl) lbl.textContent = '🛗 TOWER 1 CREW ELEVATOR · ASCENDING TO 105 M';
    if (lbtn) lbtn.style.display = 'none';
  }
  S.api.sfx(180, .22, 'sine', .04, 0, 320);
  S.api.banner('🛗 TOWER 1 CREW ELEVATOR', 'Ascending 105 m to Starship S34 Crew Access Arm...');
}

function exitStarshipBoarding() {
  if (!S.built || !S.api || !S.boardState) return;
  if (S.phase !== 'idle') resetStack();
  S.boardState = '';
  if (S.starshipCabin) S.starshipCabin.visible = false;
  if (S.boardHud) S.boardHud.style.display = 'none';
  if (S.camIdx !== 0) setCamMode(0);
  S.api.setCameraOverride?.(null, null);
  S.api.teleportLocal(S.placeRef, TOWER_A.x - 1.5, TOWER_A.y - 10.8, Math.PI / 2);
  S.api.sfx(220, .1, 'sine', .035);
}

function triggerLaunch() {
  if (!S.built || !S.api) return;
  if (S.phase !== 'idle') {
    resetStack();
    if (S.camIdx !== 0) setCamMode(0);
    if (S.boardState === 'onboard') {
      if (S.starshipCabin) S.starshipCabin.visible = true;
      S.api.banner('🚀 Starship S34 Reset on OLM A', 'Still onboard Crew Deck · Press L to launch or E to disembark');
    } else {
      S.api.banner('🚀 Returned to Launch Control', 'Starship reset on OLM A');
    }
    return;
  }
  const onboardLaunch = S.boardState === 'onboard';
  // Enforce reality: you must be physically inside SpaceX Launch Control OR onboard Starship S34's Crew Deck!
  if (!onboardLaunch && !atLaunchControl(S.api.player?.x, S.api.player?.y)) {
    S.api.banner('🎛️ Launch Control or Starship Crew Deck Required', 'Walk into Starfactory Launch Control or ride Tower 1 Elevator to board Starship S34');
    return;
  }
  if (S.ct.active) setCybertruckDriving(false);
  if (S.scope.active) setScopeMode(false);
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
  S.sonicBoom2T = -1;
  S.clampAudioDone = false;
  S.rcsAudioT = 0;
  S.rumbleT = 0;
  if (onboardLaunch) {
    // Stay INSIDE Starship S34's panoramic Crew Cabin during liftoff (press C anytime to switch to Tower/Pad webcast feeds!)
    S.camIdx = 0;
    if (S.webcast) S.webcast.style.display = 'flex';
    if (S.wcCtrlRow) S.wcCtrlRow.style.display = 'flex';
    if (S.wcBrand) S.wcBrand.style.display = 'block';
    document.body.classList.add('sb-webcast-on');
    if (S.wcCamBtn) S.wcCamBtn.textContent = '📷 Tower';
    if (S.boardHud) S.boardHud.style.display = 'none';
  } else {
    // Switch straight to live SpaceX Auto Director webcast feeds from Launch Control!
    setCamMode(1);
  }
  const coachEl = document.getElementById('coach');
  if (coachEl) coachEl.style.display = 'none';
  S.api.banner(onboardLaunch ? '🚀 ONBOARD STARSHIP S34 · T-5 SECONDS!' : '🚀 T-5 SECONDS TO LAUNCH!', 'Crew Access Arm retracting · OLM A water deluge system primed!');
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
  S.sonicBoom2T = -1;
  S.clampAudioDone = false;
  S.rcsAudioT = 0;
  if (S.booster) {
    S.booster.visible = true;
    S.booster.position.set(0, OLM_H, 0);
    S.booster.rotation.set(0, -PAD_DIR_A + Math.PI / 2, 0);
    if (S.booster.userData.frostMat) S.booster.userData.frostMat.opacity = .18;
    if (S.booster.userData.heatMat) {
      S.booster.userData.heatMat.opacity = 0;
      S.booster.userData.heatMat.color.setHex(0xff6b24);
    }
    if (S.booster.userData.rcsL) { S.booster.userData.rcsL.visible = false; S.booster.userData.rcsL.scale.set(1, 1, 1); }
    if (S.booster.userData.rcsR) { S.booster.userData.rcsR.visible = false; S.booster.userData.rcsR.scale.set(1, 1, 1); }
    if (S.booster.userData.landingPlume) { S.booster.userData.landingPlume.visible = false; S.booster.userData.landingPlume.scale.set(1, 1, 1); }
  }
  if (S.catchSparks) {
    S.catchSparks.visible = false;
    if (S.catchSparks.children[0]?.material) S.catchSparks.children[0].material.color.setHex(0xffd266);
  }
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
  if (S.delugeJets) {
    S.delugeJets.visible = false;
    S.delugeJets.scale.set(1, 1, 1);
  }
  if (S.delugeCurtain?.material) {
    S.delugeCurtain.material.color.setHex(0xecfbff);
    S.delugeCurtain.material.opacity = .72;
  }
  if (S.deluge) S.deluge.visible = false;
  if (S.padGlow) S.padGlow.visible = false;
  if (S.shockRing) {
    S.shockRing.visible = false;
    S.shockRing.position.y = 1.2;
    S.shockRing.scale.set(1, 1, 1);
  }
  if (S.padLight) {
    S.padLight.intensity = 0;
    S.padLight.color.setHex(0xff9a38);
  }
  if (S.carriage) S.carriage.position.y = OLM_H + CATCH_PIN_OFFSET;
  if (S.armL) S.armL.rotation.y = -ARM_OPEN;
  if (S.armR) S.armR.rotation.y = ARM_OPEN;
  if (S.qdArm) S.qdArm.rotation.y = 0;
  if (S.crewArm) S.crewArm.rotation.y = S.crewArm.userData?.baseRotY ?? -PAD_DIR_A;
  if (S.boardHud && S.boardState === 'onboard') {
    S.boardHud.style.display = 'flex';
    const lbtn = S.boardHud.querySelector('#sbBoardLaunch');
    if (lbtn) lbtn.style.display = 'inline-block';
  }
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
  // Register unified solid collision shapes for BOTH Cybertruck driving physics AND walking avatar (pk.blds/pk.cells + pk.solids)!
  pk.skipAutoSolids = true;
  pk.decks = pk.decks || [];
  for (const dk of env.envDecks || []) pk.decks.push(dk);
  S.envInteriors = env.envInteriors || [];
  S.colliders = [...(camp.colliders || []), ...(env.envColliders || [])];
  registerPackColliders(pk, S.colliders, Z0, api);

  // Initialize live Highway 4 SpaceX crew traffic yielding state & dynamic solid OBBs
  for (const hc of S.hwyCars) {
    hc.curSp = hc.sp;
    hc.honkCd = 0;
    const x0 = -255 + hc.u * 425;
    const y0 = -68 + (x0 + 40) * 0.25 + hc.lane;
    const h0 = packGround(pk, x0, y0);
    const ry0 = hc.dir > 0 ? .245 : .245 + Math.PI;
    hc.m.position.set(...W3(x0, y0, h0 + .09));
    hc.m.rotation.y = ry0;
    hc.dynCol = api.addPackDynSolid?.(pk, {
      kind: 'obb',
      cx: x0,
      cy: y0,
      ry: ry0,
      lx0: -2.98,
      lx1: 2.98,
      lz0: -1.16,
      lz1: 1.16,
      active: true,
    }) || null;
  }

  // Spawn ALL 4 Drivable Sculpted Stainless-Steel Cybertrucks (Highway 4 spawn + all 3 in CYBERTRUCK ONLY stalls at STARBASE sign!)
  const ctSpawns = [
    { x: -114.5, y: -92.1, ang: -0.285 },
    ...(camp.signCybertrucks || []),
  ];
  S.cts = [];
  for (const sp of ctSpawns) {
    const built = buildCybertruck(THREE, mats.cyberSteelMat, mats.darkGlass, mats.tireMat, true);
    const ctH = packGround(pk, sp.x, sp.y);
    const lift = ctSurfaceLift(sp.x, sp.y);
    built.group.position.set(...W3(sp.x, sp.y, ctH + lift));
    built.group.rotation.y = -sp.ang;
    root.add(built.group);
    const dynCol = api.addPackDynSolid?.(pk, {
      kind: 'obb',
      cx: sp.x,
      cy: sp.y,
      ry: -sp.ang,
      lx0: -2.9,
      lx1: 2.9,
      lz0: -1.12,
      lz1: 1.12,
      active: true,
    }) || null;
    S.cts.push({
      group: built.group,
      wheels: built.wheels,
      rearBarMat: built.rearBarMat,
      chmslMat: built.chmslMat,
      revMat: built.revMat,
      headBeams: built.headBeams,
      steerWheel: built.steerWheel,
      updateScreen: built.updateScreen,
      x: sp.x,
      y: sp.y,
      ang: sp.ang,
      speed: 0,
      steer: 0,
      wheelSpin: 0,
      humT: 0,
      active: false,
      cockpit: false,
      lastScrKey: '',
      dynCol,
    });
  }
  S.ct = S.cts[0];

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
    // Also collide dynamically against ALL OTHER Cybertrucks in S.cts!
    for (const other of S.cts) {
      if (other === ct || !other.group) continue;
      const oCol = { kind: 'obb', cx: other.x, cy: other.y, ry: -other.ang, lx0: -2.9, lx1: 2.9, lz0: -1.12, lz1: 1.12 };
      for (const off of [1.72, -1.72]) {
        const sx = nx + fx * off, sy = ny + fy * off;
        const res = resolveCircleVsCollider(sx, sy, 1.22, oCol);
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
        const hCol = hc.dynCol || {
          kind: 'obb',
          cx: hc.m.position.x - S.placeRef.X,
          cy: S.placeRef.Z - hc.m.position.z,
          ry: hc.m.rotation.y,
          lx0: -2.98,
          lx1: 2.98,
          lz0: -1.16,
          lz1: 1.16,
        };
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
  if (ct.dynCol) { ct.dynCol.cx = nx; ct.dynCol.cy = ny; ct.dynCol.ry = -ct.ang; }
  const h = api.packGround(S.pk, ct.x, ct.y);
  const roadLift = ctSurfaceLift(ct.x, ct.y);
  ct.group.position.set(...S.W3(ct.x, ct.y, h + roadLift));
  ct.group.rotation.y = -ct.ang;
  // Subtle Cybertruck suspension pitch & cornering roll lean for lifelike AWD handling!
  ct.group.rotation.x = Math.max(-.06, Math.min(.06, ct.steer * spAbs * .0035));
  ct.group.rotation.z = Math.max(-.04, Math.min(.04, braking ? -.032 : thr > .1 ? .022 : 0));
  ct.wheelSpin -= (ct.speed * dt) / .45;
  // Real Cybertruck Steer-by-Wire 4-Wheel Steering: rear wheels counter-steer at low speed for tight turns & track in-phase at highway speed!
  const rearSteer = spAbs < 16 ? ct.steer * .19 * (1 - spAbs / 18) : -ct.steer * .05;
  for (const w of ct.wheels) {
    w.spin.rotation.z = ct.wheelSpin;
    if (w.isFront) w.piv.rotation.y = -ct.steer * .44;
    else w.piv.rotation.y = rearSteer;
  }
  // Live-turning angular squircle steering wheel inside the Cybertruck cabin!
  if (ct.steerWheel) ct.steerWheel.rotation.x = ct.steer * 1.45;
  // Dynamic braking lightbar + CHMSL + white LED reverse lights!
  const reversing = ct.speed < -.25;
  if (ct.rearBarMat) ct.rearBarMat.color.setHex(braking ? 0xff7878 : 0xff2222);
  if (ct.chmslMat) ct.chmslMat.color.setHex(braking ? 0xff4848 : 0x551212);
  if (ct.revMat) ct.revMat.color.setHex(reversing ? 0xf2fcff : 0x1e242c);
  api.syncCustomDrive(S.placeRef, ct.x, ct.y, ct.ang, h, ct.speed);
  // Optional First-Person Cybertruck Cockpit Camera [C]: driver's eye view over squircle steering wheel, 18.5" screen & Giga-Wiper!
  if (ct.cockpit && S.api?.THREE) {
    ct.group.updateMatrixWorld(true);
    const eye = new S.api.THREE.Vector3(.02, 1.45, -.38).applyMatrix4(ct.group.matrixWorld);
    const tgt = new S.api.THREE.Vector3(16.0, 1.18, -.10).applyMatrix4(ct.group.matrixWorld);
    api.setCameraOverride?.([eye.x, eye.y, eye.z], [tgt.x, tgt.y, tgt.z]);
  }
  const mphInt = Math.round(spAbs * 2.237);
  const gear = reversing ? 'R' : spAbs > .15 ? 'D' : 'P';
  const scrKey = `${mphInt}:${gear}`;
  if (ct.updateScreen && scrKey !== ct.lastScrKey) {
    ct.lastScrKey = scrKey;
    ct.updateScreen(mphInt, gear);
  }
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

// Keep camera framing and player-facing location names on the same floor plan.
export function interiorAt(x,y){
  for(const box of S.envInteriors){
    if(x>=box.x0 && x<=box.x1 && y>=box.y0 && y<=box.y1)return box;
  }
  return null;
}

export function step(dt, api) {
  if (!S.built) return;
  const inStarbase = api.player?.placeId === 'starbase' && api.player?.mode === 'ocean';
  if (!inStarbase) {
    if (S.wasInStarbase) api.setIndoorCam?.(null);
    if (S.camIdx !== 0) setCamMode(0);
    if (S.liftRiding) { S.liftRiding = false; api.setCameraOverride?.(null, null); }
    if (S.scope.active) setScopeMode(false);
    if (S.boardState) { S.boardState = ''; if (S.starshipCabin) S.starshipCabin.visible = false; if (S.boardHud) S.boardHud.style.display = 'none'; api.setCameraOverride?.(null, null); }
    if (S.webcast) S.webcast.style.display = 'none';
    if (S.wcCtrlRow) S.wcCtrlRow.style.display = 'none';
    if (S.wcBrand) S.wcBrand.style.display = 'none';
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
    api.setIndoorCam?.(null);
  } else if (api.player?.x != null && api.player?.y != null) {
    // Walk-in interior camera framing for Starbase Village Bungalows, Airstreams & Launch Control
    const px = api.player.x, py = api.player.y;
    const room=interiorAt(px,py);
    let indoorCfg=room ? room.cam || { d: 2.35, h: 1.38, ahead: 3.0, lookY: 1.22 } : null;
    if (!indoorCfg && atLaunchControl(px, py)) {
      indoorCfg = { d: 2.55, h: 1.44, ahead: 3.6, lookY: 1.25 };
    }
    api.setIndoorCam?.(indoorCfg);
  } else {
    api.setIndoorCam?.(null);
  }
  // Strictly real-time Boca Chica local solar lighting — headlights & stadium uplights automatically turn on at real dusk/night!
  const nightK = api.night || 0;
  const beamsOn = nightK > .25;
  for (const ct of S.cts) if (ct.headBeams) ct.headBeams.visible = beamsOn;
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
  // Animated Mechazilla Tower 1 Glass/Steel Personnel Elevator & Starship S34 Crew Cabin Boarding!
  if (S.towerLift) {
    if (S.boardState === 'riding_up') {
      S.liftY = Math.min(104.5, S.liftY + 26.0 * dt);
      S.towerLift.position.y = S.liftY;
      const camPos = S.W3(TOWER_A.x + 8.5, TOWER_A.y - 7.5, S.Z0 + S.liftY + 1.5);
      const lookPos = S.W3(OLM_A.x, OLM_A.y, S.Z0 + Math.max(24, S.liftY + 2));
      api.setCameraOverride?.(camPos, lookPos);
      if (S.liftY >= 104.4) {
        S.boardState = 'onboard';
        if (S.starshipCabin) S.starshipCabin.visible = true;
        if (S.boardHud) {
          const lbl = S.boardHud.querySelector('#sbBoardLbl');
          const lbtn = S.boardHud.querySelector('#sbBoardLaunch');
          if (lbl) lbl.textContent = '🚀 STARSHIP S34 CREW DECK · 125 M';
          if (lbtn) lbtn.style.display = 'inline-block';
        }
        api.sfx(440, .14, 'sine', .04, 0, 660);
        api.banner('🚀 ONBOARD STARSHIP S34!', 'Press L to Launch into Space from the Crew Deck · A/D to look around · E to disembark');
      }
    } else if (S.boardState === 'onboard' && S.starshipCabin && S.camIdx === 0 && S.api?.THREE) {
      S.towerLift.position.y = 104.5;
      const inp = api.getMoveInput?.() || { x: 0, y: 0 };
      S.boardYaw = Math.max(-.82, Math.min(.82, S.boardYaw - (inp.x || 0) * 1.15 * dt));
      S.boardPitch = Math.max(-.38, Math.min(.48, S.boardPitch + (inp.y || 0) * .85 * dt));
      S.starshipCabin.visible = true;
      S.ship.updateMatrixWorld(true);
      const eyeL = S.starshipCabin.userData?.eyeLocal || [0, 1.54, -0.35];
      const eye = new S.api.THREE.Vector3(eyeL[0], eyeL[1], eyeL[2]).applyMatrix4(S.starshipCabin.matrixWorld);
      const look = new S.api.THREE.Vector3(
        Math.sin(S.boardYaw) * 18.0,
        1.66 + S.boardPitch * 8.5,
        Math.cos(S.boardYaw) * 18.0
      ).applyMatrix4(S.starshipCabin.matrixWorld);
      api.setCameraOverride?.([eye.x, eye.y, eye.z], [look.x, look.y, look.z]);
    } else if (S.liftRiding) {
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

  // Interactive 600mm Telephoto Scope Viewfinder at the NSF / SpaceX Media Tripod Row!
  if (S.scope.active && S.W3) {
    const inp = api.getMoveInput?.() || { x: 0, y: 0 };
    S.scope.alt = Math.max(12, Math.min(155, S.scope.alt + (inp.y || 0) * 42 * dt));
    S.scope.pan = Math.max(-28, Math.min(28, S.scope.pan + (inp.x || 0) * 26 * dt));
    const tx0 = -87.5, ty0 = -104.5;
    const dx = OLM_A.x - tx0, dy = OLM_A.y - ty0;
    // Step 56% forward along the exact tripod-to-Pad-A optical ray for crisp ~3x telephoto framing!
    const camPos = S.W3(tx0 + dx * .56, ty0 + dy * .56, S.Z0 + 2.0 + S.scope.alt * .32);
    const lookPos = S.W3(OLM_A.x + S.scope.pan, OLM_A.y - S.scope.pan * .3, S.Z0 + S.scope.alt);
    api.setCameraOverride?.(camPos, lookPos);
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
  const showCatchPurge = S.phase === 'catch' || S.phase === 'lower';
  if (showCatchPurge && S.booster) {
    // Post-catch continuous white aft cryo purge steam pouring from Super Heavy's engine skirt while suspended in Mechazilla's chopsticks (matches c_07.jpg!)
    const skirtY = S.booster.position.y - 0.8;
    const driftX = -Math.sin(PAD_DIR_A), driftZ = Math.cos(PAD_DIR_A);
    for (let i = 0; i < S.shipVents.length; i++) {
      const sv = S.shipVents[i];
      sv.visible = true;
      const u = (tNow * .46 + i * .1) % 1;
      const ang = i * 2.39996;
      const rad = 0.8 + (i % 3) * 1.15 + u * 5.2;
      sv.position.set(
        Math.cos(ang) * rad + driftX * u * 11.5,
        Math.max(2.2, skirtY - 0.6 - u * 11.5),
        Math.sin(ang) * rad + driftZ * u * 11.5
      );
      const sc = 3.8 + u * 10.5;
      sv.scale.set(sc * 1.32, sc * .92, 1);
      sv.material.color.setHex(0xf4fbff);
      sv.material.opacity = (u < .16 ? u / .16 : Math.pow(1 - u, 0.85)) * .64 * ventDim;
    }
    if (S.deluge && S.delugePuffs.length) {
      S.deluge.visible = true;
      for (let i = 0; i < S.delugePuffs.length; i++) {
        const sp = S.delugePuffs[i];
        if (i < 24) {
          sp.visible = true;
          const cyc = (tNow * .32 + sp.userData.ph) % 1;
          const ang = sp.userData.a + cyc * .45;
          const rad = 1.6 + (i % 4) * 1.1 + cyc * 9.5;
          sp.position.set(
            Math.cos(ang) * rad + driftX * cyc * 17.5,
            Math.max(1.8, skirtY - 1.4 - cyc * 21.0),
            Math.sin(ang) * rad + driftZ * cyc * 17.5
          );
          const sz = 5.2 + cyc * 14.5;
          sp.scale.set(sz * 1.42, sz * .88, 1);
          sp.material.color.setHex(0xf2f9ff);
          sp.material.opacity = (cyc < .18 ? cyc / .18 : Math.pow(1 - cyc, 0.9)) * .52 * ventDim;
        } else {
          sp.visible = false;
        }
      }
    }
  } else {
    for (const sv of S.shipVents) {
      sv.visible = showShipVents;
      if (!showShipVents) continue;
      const u = (tNow * .42 + sv.userData.ph) % 1;
      sv.position.set(4.6 + u * 19, sv.userData.y0 + u * 3.8, Math.sin(u * 6 + sv.userData.ph * 9) * 1.1);
      const sc = 2.6 + u * 7.8;
      sv.scale.set(sc * 1.45, sc * .78, 1);
      sv.material.color.setHex(0xeef8ff);
      sv.material.opacity = (u < .15 ? u / .15 : 1 - u) * .46 * ventDim;
    }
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
  // Living SpaceX Crew Highway 4 traffic (smart yielding for launch gate, walking player, all Cybertrucks & lead cars + physically solid dynamic OBBs!)
  const launchActive = S.phase !== 'idle';
  if (S.hwyCars.length && S.W3) {
    const pWalkX = (!S.ct.active && api.player?.x != null && api.player?.y != null) ? api.player.x : null;
    const pWalkY = pWalkX != null ? api.player.y : null;
    for (const hc of S.hwyCars) {
      const x = -255 + hc.u * 425;
      const y = -68 + (x + 40) * 0.25 + hc.lane;
      const fx = hc.dir > 0 ? HWY_FX : -HWY_FX;
      const fy = hc.dir > 0 ? HWY_FY : -HWY_FY;
      let blocked = launchActive && Math.abs(hc.u - .48) < .055;
      let blockedByPlayer = false;
      let emergencyStop = false;
      // Yield smoothly to walking player on Highway 4
      if (pWalkX != null) {
        const dx = pWalkX - x, dy = pWalkY - y;
        const fwd = dx * fx + dy * fy;
        const lat = -dx * fy + dy * fx;
        if (fwd > 0.5 && fwd < 13.5 && Math.abs(lat) < 2.35) {
          blocked = true;
          blockedByPlayer = true;
          if (fwd < 4.5) emergencyStop = true;
        }
      }
      // Yield to ANY Cybertruck (parked or driven) in lane
      if (!blocked) {
        for (const ct of S.cts) {
          if (!ct?.group) continue;
          const dx = ct.x - x, dy = ct.y - y;
          const fwd = dx * fx + dy * fy;
          const lat = -dx * fy + dy * fx;
          if (fwd > 0.5 && fwd < 15.5 && Math.abs(lat) < 2.85) {
            blocked = true;
            if (fwd < 6.4) emergencyStop = true;
            break;
          }
        }
      }
      // Yield to any other Highway 4 vehicle ahead traveling in same direction
      if (!blocked) {
        for (const other of S.hwyCars) {
          if (other === hc || other.dir !== hc.dir) continue;
          const ox = -255 + other.u * 425;
          const oy = -68 + (ox + 40) * 0.25 + other.lane;
          const dx = ox - x, dy = oy - y;
          const fwd = dx * fx + dy * fy;
          const lat = -dx * fy + dy * fx;
          if (fwd > 0.5 && fwd < 15.0 && Math.abs(lat) < 2.4) {
            blocked = true;
            if (fwd < 6.4) emergencyStop = true;
            break;
          }
        }
      }
      if (hc.curSp == null) hc.curSp = hc.sp;
      if (blocked) {
        hc.curSp = emergencyStop ? 0 : Math.max(0, hc.curSp - dt * .14);
      } else {
        hc.curSp = Math.min(hc.sp, hc.curSp + dt * .035);
      }
      if (blockedByPlayer && hc.curSp < .004) {
        if ((hc.honkCd -= dt) <= 0) {
          api.sfx(440, .14, 'triangle', .03);
          hc.honkCd = 4.5;
        }
      } else if (hc.honkCd > 0) {
        hc.honkCd = Math.max(0, hc.honkCd - dt);
      }
      if (hc.curSp > 1e-5) {
        hc.u += hc.dir * hc.curSp * dt;
        if (hc.u > .98) { hc.u = .98; hc.dir = -1; }
        else if (hc.u < .02) { hc.u = .02; hc.dir = 1; }
      }
      const nx = -255 + hc.u * 425;
      const ny = -68 + (nx + 40) * 0.25 + hc.lane;
      const h = api.packGround(S.pk, nx, ny);
      const ry = hc.dir > 0 ? .245 : .245 + Math.PI;
      hc.m.position.set(...S.W3(nx, ny, h + .09));
      hc.m.rotation.y = ry;
      if (hc.dynCol) {
        hc.dynCol.cx = nx;
        hc.dynCol.cy = ny;
        hc.dynCol.ry = ry;
      }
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
      S.surfAudioT = 3.1 + Math.random() * .9;
      const proxK = Math.min(1, (pxCur - 125) / 70);
      playOceanSurf(2.7, .028 * proxK);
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
  // Contextual In-World Action Button (Cybertruck, Launch Control, 600mm Scope, or Tower 1 Starship Boarding!) + Subtle Landmark Caption
  if (!S.ct.active && !S.liftRiding && !S.scope.active && !S.boardState && S.camIdx === 0 && S.phase === 'idle') {
    const px = api.player.x ?? 0, py = api.player.y ?? 0;
    if (S.actBtn) {
      if (atLaunchControl(px, py)) {
        if (S.actKind !== 'launch') { S.actKind = 'launch'; S.actBtn.innerHTML = '🚀 Initiate Starship Launch <small>L</small>'; }
        S.actBtn.style.display = 'inline-flex';
      } else if (nearCybertruck(px, py)) {
        if (S.actKind !== 'cybertruck') { S.actKind = 'cybertruck'; S.actBtn.innerHTML = '⚡ Drive Cybertruck <small>E</small>'; }
        S.actBtn.style.display = 'inline-flex';
      } else if (nearTowerElevator(px, py)) {
        if (S.actKind !== 'board') { S.actKind = 'board'; S.actBtn.innerHTML = '🚀 Board Starship S34 (Tower Elevator) <small>E</small>'; }
        S.actBtn.style.display = 'inline-flex';
      } else if (nearScope(px, py)) {
        if (S.actKind !== 'scope') { S.actKind = 'scope'; S.actBtn.innerHTML = '🔭 Look Through 600mm Telephoto Scope <small>E</small>'; }
        S.actBtn.style.display = 'inline-flex';
      } else {
        S.actKind = '';
        S.actBtn.style.display = 'none';
      }
    }
    if (S.proxEl) {
      let msg = '';
      // The room name is already in the HUD. Suppress overlapping outdoor hints.
      if (interiorAt(px,py)) msg = '';
      else if (Math.hypot(px - LAUNCH_CTRL.x, py - LAUNCH_CTRL.y) < 15 && !atLaunchControl(px, py)) msg = '🎛️ SpaceX Launch Control · Walk inside to Flight Director Console';
      else if (Math.hypot(px - TOWER_A.x, py - TOWER_A.y) < 34 && !nearTowerElevator(px, py)) msg = '🛗 Mechazilla Tower 1 · Walk to tower base to ride Crew Elevator to Starship S34';
      else if (nearestCybertruck(px, py, 20) && !nearCybertruck(px, py)) msg = '⚡ Cybertruck parked ahead · Walk closer to drive to Boca Chica Beach or Pad A [E]';
      else if (Math.hypot(px + 86, py + 68) < 13) msg = '🚪 Starbase Main Gate · Walk or drive north onto Orbital Launch Site';
      else if (Math.hypot(px + 87.5, py + 104.5) < 13) msg = '📷 NSF / Starbase Media Row · Walk closer to look through 600mm Telephoto Scope [E]';
      else if (Math.hypot(px + 154, py + 84) < 14) msg = '🔥 SpaceX Raptor 3 (280 tf · 350 bar) & Tesla Optimus Gen 2';
      else if (Math.hypot(px + 136, py + 74) < 24) msg = '📸 STARBASE Monument · Tesla Optimus Gen 2 & Cybertrucks';
      else if (Math.hypot(px + 222, py + 128) < 26) msg = '🏭 Starfactory & MegaBays 1–2 · Starship Production Complex';
      else if (Math.hypot(px + 215, py + 168) < 38) msg = '🏡 Starbase Village · Walk inside SpaceX Houses & Airstream 25FB Trailers!';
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

  // Real OLM A 350,000-Gallon Water Deluge & Volumetric Backlit Steam Eruption Stepper (T-3.5s -> T+16s!)
  const updateDeluge = (activeWater, activeSteam, ignitionHeat, waterPressure = 1.0, windDriftAge = 0) => {
    if (S.delugeWaterTex && activeWater) {
      // High-pressure upward scrolling water jets accelerating sharply under 33-Raptor blast!
      S.delugeWaterTex.offset.y -= dt * (4.2 + waterPressure * 1.4 + ignitionHeat * 3.1);
    }
    if (S.delugeJets) {
      S.delugeJets.visible = activeWater;
      if (activeWater) {
        const pRamp = Math.max(.14, Math.min(1.0, waterPressure));
        const jPulse = (.93 + Math.sin(tNow * 38) * .06 + Math.cos(tNow * 61) * .03) * (0.78 + pRamp * 0.24);
        const hPulse = (.94 + Math.sin(tNow * 29) * .07) * pRamp;
        S.delugeJets.scale.set(jPulse, hPulse, jPulse);
        // Foaming water curtain catches incandescent warm golden-orange Raptor backlighting during ignition!
        if (S.delugeCurtain?.material) {
          const h = Math.max(0, Math.min(1, ignitionHeat));
          S.delugeCurtain.material.color.setRGB(
            0.93 + h * 0.07,
            0.98 - h * 0.20,
            1.00 - h * 0.56
          );
          S.delugeCurtain.material.opacity = (.52 + pRamp * .24 + h * .14);
        }
        // Expanding white foaming splash ring on OLM A concrete apron
        const pool = S.delugeJets.children[25];
        if (pool?.material) {
          const ps = 0.72 + pRamp * 0.34 + ignitionHeat * 0.16;
          pool.scale.set(ps, ps, 1);
          pool.material.opacity = (.28 + pRamp * .28) * (1 - ignitionHeat * .18);
        }
      }
    }
    if (S.deluge && S.delugePuffs.length) {
      S.deluge.visible = activeSteam;
      if (activeSteam) {
        S.delugeAge += dt;
        // Smooth dissipation after booster clears the tower (T+6s..T+16s)
        const fadeOut = S.delugeAge > 10.5 ? Math.max(0, 1 - (S.delugeAge - 10.5) / 7.5) : 1.0;
        const surge = Math.min(1, S.delugeAge / 1.15);
        const h = Math.max(0, Math.min(1, ignitionHeat));
        // Onshore Boca Chica coastal breeze drifting dispersing steam clouds downwind across the pad!
        const windX = -Math.sin(PAD_DIR_A) * windDriftAge * 2.8 - Math.cos(PAD_DIR_A) * windDriftAge * 1.1;
        const windZ = Math.cos(PAD_DIR_A) * windDriftAge * 2.8 - Math.sin(PAD_DIR_A) * windDriftAge * 1.1;
        for (const sp of S.delugePuffs) {
          sp.visible = true;
          const d = sp.userData;
          const cyc = (S.delugeAge * (d.isCore ? .44 : .25) + d.ph) % 1;
          const dist = d.r0 + cyc * d.rSpd * (0.52 + h * 1.25) + windDriftAge * (d.isCore ? .5 : 1.15);
          const buoyancy = windDriftAge * (d.isCore ? 1.85 : 2.65) * (0.65 + cyc * 0.55);
          const rise = d.y0 + cyc * d.yRise * (0.42 + h * 0.95) + buoyancy;
          const curl = Math.sin(S.delugeAge * 1.6 + d.ph * 12) * (1.2 + windDriftAge * .35);
          sp.position.set(Math.cos(d.a) * dist + windX + curl * .4, rise, Math.sin(d.a) * dist + windZ + curl * .4);
          const sz = (d.sz0 + cyc * d.szGrow + windDriftAge * 1.35) * (0.68 + surge * 0.52);
          sp.scale.set(sz * (1.52 + windDriftAge * .03), sz * (.86 + windDriftAge * .025), 1);
          // Dynamic color shift: pure foaming cool-white water mist at T-3.5s -> incandescent golden-orange backlit steam at T-0.5s..T+6s!
          if (d.isCore) {
            sp.material.color.setRGB(
              0.94 + h * 0.06,
              0.98 - h * 0.27,
              1.00 - h * 0.68
            );
          } else {
            const outerGlow = h * 0.72;
            sp.material.color.setRGB(
              0.96 + outerGlow * 0.04,
              0.99 - outerGlow * 0.14,
              1.00 - outerGlow * 0.36
            );
          }
          const envAlpha = cyc < .14 ? (cyc / .14) : Math.pow(1 - cyc, 0.85);
          sp.material.opacity = Math.min(.90, envAlpha * (d.isCore ? (.54 + h * .38) : (.64 + h * .24)) * surge * fadeOut);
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
    if (S.crewArm) S.crewArm.rotation.y = (S.crewArm.userData?.baseRotY ?? -PAD_DIR_A) + u * 1.18;
    if (S.booster?.userData.frostMat) S.booster.userData.frostMat.opacity = .18 + u * .24;
    if (S.ship?.userData.frostMat) S.ship.userData.frostMat.opacity = .16 + u * .22;
    // REAL OLM A 350,000-GALLON STEEL-PLATE WATER DELUGE erupts dramatically at T-3.5s (S.t >= 1.5)!
    const delugeOn = S.t >= 1.5;
    const delugePressure = delugeOn ? Math.min(1, (S.t - 1.5) / 0.65) : 0;
    // All 33 Raptors ignite in staggered rings from T-0.9s -> full golden-orange backlit steam eruption at T-0.5s!
    const igHeat = S.t > 4.25 ? Math.min(1, (S.t - 4.25) / 0.52) : 0;
    updateDeluge(delugeOn, delugeOn, igHeat, delugePressure, 0);
    if (delugeOn && (S.delugeAudioT -= dt) <= 0) {
      S.delugeAudioT = .38;
      playWaterDeluge(.56, .095 * (0.55 + delugePressure * 0.45), igHeat);
    }
    if (S.trenchJet) {
      S.trenchJet.visible = S.t > 4.32;
      if (S.trenchJet.visible) {
        const tjU = Math.min(1, (S.t - 4.32) / 0.65);
        const tjF = (0.88 + Math.sin(tNow * 67) * .12) * (0.35 + tjU * 0.85);
        S.trenchJet.scale.set(tjF, tjF * 0.9, tjF);
      }
    }
    // Realistic staggered Raptor ignition ramp & high-frequency combustion flicker on padLight!
    if (S.padLight) {
      S.padLight.position.set(0, 12, 0);
      if (S.t > 4.05) {
        const ramp = Math.min(1, (S.t - 4.05) / 0.92);
        const stageStep = S.t < 4.35 ? 0.24 : S.t < 4.65 ? 0.56 : 1.0;
        const staggerFlick = 0.86 + Math.sin(tNow * 53) * 0.11 + Math.cos(tNow * 89) * 0.08 + Math.sin(tNow * 141) * 0.05;
        S.padLight.intensity = (240 + ramp * 1650 * stageStep) * staggerFlick;
        S.padLight.color.setRGB(1.0, 0.56 + ramp * 0.18, 0.18 + ramp * 0.16);
      } else {
        S.padLight.intensity = 0;
      }
    }
    if (S.t > 4.05) {
      const ramp = Math.min(1, (S.t - 4.05) / 0.92);
      api.shake?.(.08 + ramp * .16);
      if ((S.rumbleT -= dt) <= 0) {
        S.rumbleT = .30;
        playRaptorRoar(.48, .10 + ramp * .08, 190 + ramp * 90, .28, .08);
      }
    }
    const igLit = S.t < 4.05 ? 0 : S.t < 4.35 ? 3 : S.t < 4.62 ? 13 : S.t < 4.82 ? 23 : 33;
    const igThrottle = S.t < 4.05 ? 0 : Math.min(1, 0.45 + (S.t - 4.05) * 0.65);
    updateWebcast({
      phase: S.t > 4.05 ? 'RAPTOR IGNITION' : delugeOn ? 'WATER DELUGE ACTIVE' : 'TERMINAL COUNT',
      clockSec: -(5 - S.t),
      shSpeed: 0,
      shAltM: 0,
      shLox: 99,
      shCh4: 99,
      shLit: igLit,
      shThrottle: igThrottle,
      shPitchDeg: 0,
      ssSpeed: 0,
      ssAltM: 93,
      ssLox: 100,
      ssCh4: 100,
      ssLit: 0,
      ssPitchDeg: 0,
      stepIdx: 0,
      arcProgress: 0,
    });
    if (S.t >= 5) {
      S.phase = 'ascent'; S.t = 0; S.missionT = 0; S.lastAlt = OLM_H;
      if (S.bPlume) S.bPlume.visible = true;
      if (S.padGlow) S.padGlow.visible = true;
      if (S.shockRing) {
        S.shockRing.visible = true;
        S.shockRing.scale.set(1, 1, 1);
        S.shockRing.position.y = 1.2;
      }
      playRaptorRoar(.65, .21, 310, .34, .09);
      api.shake?.(.40);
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
    const flick = 0.91 + Math.sin(tNow * 44) * .08 + Math.cos(tNow * 73) * .05;
    S.bPlume.scale.set(flick, 0.85 + Math.min(0.68, S.t * .13) * flick, flick);
    // Keep water deluge & incandescent golden-orange backlit steam roaring through T+6s, then wind-drifted volumetric dissipation!
    const delugeWaterOn = S.t < 6.4;
    const delugeSteamOn = S.t < 14.0;
    const waterPress = S.t < 4.2 ? 1.0 : Math.max(0, 1 - (S.t - 4.2) / 2.2);
    const igHeat = S.t < 6.0 ? Math.pow(Math.max(0, 1 - S.t / 6.0), 0.72) : 0;
    const windDriftAge = Math.max(0, S.t - 3.6);
    updateDeluge(delugeWaterOn, delugeSteamOn, igHeat, waterPress, windDriftAge);
    if (delugeWaterOn && (S.delugeAudioT -= dt) <= 0) {
      S.delugeAudioT = .42;
      playWaterDeluge(.52, .085 * Math.max(.2, waterPress), igHeat);
    }
    if (S.trenchJet) {
      S.trenchJet.visible = S.t < 4.6;
      const ts = Math.max(.1, 1.18 - S.t * .23) * flick;
      S.trenchJet.scale.set(ts, ts, ts);
    }
    if (S.padGlow) {
      S.padGlow.visible = S.t < 9;
      S.padGlow.material.opacity = Math.max(0, .74 * (1 - S.t / 9)) * flick;
    }
    // Dynamic T-00:00 Mach ignition blast shockwave pulse radiating & lifting across OLM A apron!
    if (S.shockRing) {
      S.shockRing.visible = S.t < 2.8;
      if (S.shockRing.visible) {
        const su = S.t / 2.8;
        const pulseEase = Math.pow(su, 0.64);
        const sc = 1 + pulseEase * 9.2 + Math.sin(su * Math.PI * 3) * 0.18 * (1 - su);
        S.shockRing.scale.set(sc, sc, 1);
        S.shockRing.position.y = 1.2 + pulseEase * 2.6;
        S.shockRing.material.opacity = Math.max(0, Math.pow(1 - su, 1.35) * .72);
      }
    }
    if (S.padLight) {
      const liftoffFlick = 0.88 + Math.sin(tNow * 51) * .09 + Math.cos(tNow * 97) * .05;
      S.padLight.position.set(bx, Math.max(12, alt - 16), bz);
      S.padLight.intensity = Math.max(0, 2650 * (1 - u * .68)) * liftoffFlick;
      S.padLight.color.setRGB(1.0, 0.64 + (1 - u) * .12, 0.24 + (1 - u) * .14);
    }
    if (S.t < 6.5) api.shake?.(.24 * (1 - S.t / 6.5));
    if ((S.rumbleT -= dt) <= 0 && S.t < 11.5) {
      S.rumbleT = .27;
      playRaptorRoar(.44, .18 * Math.max(.2, 1 - u), 295 - u * 95, .30 * (1 - u * .45), .075 * (1 - u * .5));
      api.sfx(55 + Math.random() * 28, .35, 'sawtooth', .032 * Math.max(.2, 1 - u));
    }
    updateWebcast({
      phase: u > 0.55 ? 'MAX-Q · ASCENT' : 'LIFTOFF · 33 RAPTORS',
      clockSec: S.missionT,
      shSpeed: velKmh,
      shAltM: Math.max(0, alt - OLM_H),
      shLox: 98 - u * 72,
      shCh4: 98 - u * 70,
      shLit: 33,
      shThrottle: u > 0.52 && u < 0.72 ? 0.78 : 1.0,
      shPitchDeg: (tilt * 180 / Math.PI) * 2.1,
      ssSpeed: velKmh,
      ssAltM: Math.max(0, S.ship.position.y - OLM_H),
      ssLox: 100,
      ssCh4: 100,
      ssLit: 0,
      ssPitchDeg: (tilt * 180 / Math.PI) * 2.1,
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
    updateDeluge(false, false, 0, 0, 0);
    S.ship.position.y += dt * (110 + u * 240);
    S.ship.position.x += outX * dt * 45;
    S.ship.position.z += outZ * dt * 45;
    S.shipVelKmh = Math.round(Math.max(S.shipVelKmh, 1450 + u * 2400));
    S.lastShipAlt = S.ship.position.y;
    S.bPlume.visible = S.t < 1.2;
    S.booster.position.y += dt * (28 * (1 - u));
    // Vivid cold-gas Nitrogen RCS attitude puffs firing during Super Heavy hot-stage flip maneuver!
    if (S.booster.userData.rcsL && S.booster.userData.rcsR) {
      const flipRcs = u > 0.22;
      const pL = flipRcs && (Math.sin(tNow * 19) > -0.15);
      const pR = flipRcs && (Math.cos(tNow * 15) > 0.35);
      S.booster.userData.rcsL.visible = pL;
      S.booster.userData.rcsR.visible = pR;
      const scFlip = 0.85 + Math.sin(tNow * 42) * 0.28;
      S.booster.userData.rcsL.scale.set(0.95, 1.15 * scFlip, 0.95);
      S.booster.userData.rcsR.scale.set(0.9, 1.05 * scFlip, 0.9);
      if (flipRcs && (S.rcsAudioT -= dt) <= 0) {
        S.rcsAudioT = .34;
        playRcsPuff(.16, .026);
      }
    }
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
      shThrottle: 0.65,
      shPitchDeg: 19 + u * 161,
      ssSpeed: S.shipVelKmh,
      ssAltM: Math.max(0, S.ship.position.y - OLM_H),
      ssLox: 98 - u * 8,
      ssCh4: 98 - u * 7,
      ssLit: 6,
      ssPitchDeg: 19 + u * 43,
      stepIdx: 1,
      arcProgress: .42 + u * .14,
    });
    if (S.t >= 4.0) {
      S.phase = 'return'; S.t = 0; S.lastAlt = 460;
      S.sonicBoomDone = false;
      S.sonicBoom2T = -1;
      S.clampAudioDone = false;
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

    // Crisp double sonic-boom audio crack + synchronized double camera jolt as Super Heavy decelerates transonically!
    if (u > 0.24 && !S.sonicBoomDone) {
      S.sonicBoomDone = true;
      S.sonicBoom2T = 0.128;
      playSonicBoom();
      api.sfx(52, .38, 'sawtooth', .075, 0, -24);
      api.shake?.(.44);
      api.banner('💥 SONIC BOOM!', 'Super Heavy breaking sound barrier on final approach to Mechazilla!');
    }
    if (S.sonicBoom2T > 0) {
      S.sonicBoom2T -= dt;
      if (S.sonicBoom2T <= 0) {
        S.sonicBoom2T = -1;
        api.shake?.(.36);
      }
    }

    const burning = u > 0.35;
    const inHover3 = u > 0.62;
    const lp = S.booster?.userData?.landingPlume;
    if (lp) {
      // During 13-engine landing burn -> final 3-engine hover, hide fat orange liftoff bPlume at hover (u > 0.62) and light razor-tight pink-violet-white landingPlume!
      S.bPlume.visible = burning && !inHover3;
      lp.visible = burning;
    } else {
      S.bPlume.visible = burning;
    }
    // Vivid pulsing cold-gas Nitrogen RCS attitude jets during descent stabilization & fine chopstick alignment!
    if (S.booster.userData.rcsL && S.booster.userData.rcsR) {
      const inHover = u > 0.66;
      const activeRcs = u > 0.14 && u < 0.975;
      const freq = inHover ? 24 : 14;
      const pWave = Math.sin(tNow * freq) + 0.45 * Math.sin(tNow * freq * 1.73);
      const onL = activeRcs && pWave > 0.22;
      const onR = activeRcs && pWave < -0.22;
      S.booster.userData.rcsL.visible = onL;
      S.booster.userData.rcsR.visible = onR;
      const burstSc = inHover ? (0.72 + Math.abs(pWave) * 0.42) : (0.95 + Math.abs(pWave) * 0.45);
      if (onL) S.booster.userData.rcsL.scale.set(0.85 + burstSc * .2, burstSc * 1.18, 0.85 + burstSc * .2);
      if (onR) S.booster.userData.rcsR.scale.set(0.85 + burstSc * .2, burstSc * 1.18, 0.85 + burstSc * .2);
      if (S.booster.userData.rcsL.material) {
        S.booster.userData.rcsL.material.opacity = inHover ? .78 : .66;
      }
      if ((onL || onR) && (S.rcsAudioT -= dt) <= 0) {
        S.rcsAudioT = inHover ? .24 : .38;
        playRcsPuff(inHover ? .11 : .15, inHover ? .032 : .022);
      }
    }
    // Glowing hot-metal aft skirt heating through supersonic re-entry/13-engine burn, then cooling smoothly during hover!
    if (S.booster.userData.heatMat) {
      let heatOp = 0;
      let coolK = 0;
      if (u < 0.52) {
        heatOp = Math.sin(Math.min(1, u / 0.52) * Math.PI * 0.5) * 0.64;
      } else {
        coolK = (u - 0.52) / 0.48;
        heatOp = 0.64 * Math.pow(1 - coolK * 0.72, 1.35);
      }
      S.booster.userData.heatMat.opacity = heatOp;
      // Shifts smoothly from bright cherry-orange -> deep glowing ember as aft skirt cools during 3-engine hover
      S.booster.userData.heatMat.color.setRGB(
        1.0 - coolK * 0.24,
        0.44 - coolK * 0.30,
        0.14 - coolK * 0.11
      );
    }
    const litEngines = !burning ? 0 : !inHover3 ? 13 : 3;
    const retThrottle = !burning ? 0 : litEngines === 13 ? 0.92 : (0.78 - Math.max(0, u - 0.82) * 1.8);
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
      shThrottle: retThrottle,
      shPitchDeg: -(tilt * 180 / Math.PI) * 1.55,
      ssSpeed: S.shipVelKmh,
      ssAltM: Math.max(0, S.lastShipAlt - OLM_H),
      ssLox: Math.max(48, 90 - u * 26),
      ssCh4: Math.max(50, 91 - u * 24),
      ssLit: 6,
      ssPitchDeg: 62 + u * 24,
      stepIdx: 2,
      arcProgress: .56 + u * .44,
    });
    if (burning) {
      const flick = .86 + Math.sin(tNow * 50) * .10 + Math.cos(tNow * 83) * .05;
      const is13 = litEngines === 13;
      const cutFade = u > 0.94 ? Math.max(.25, 1 - (u - 0.94) / 0.06) : 1.0;
      if (S.bPlume.visible) {
        const pRad = (is13 ? .54 : .34) * flick * cutFade;
        const pLen = (is13 ? .66 : .42) * flick * cutFade;
        S.bPlume.scale.set(pRad, pLen, pRad);
      }
      if (lp && lp.visible) {
        const lpFlick = .88 + Math.sin(tNow * 62) * .09 + Math.cos(tNow * 97) * .05;
        const lpRad = (is13 ? 1.18 : 0.86) * lpFlick * cutFade;
        const lpLen = (is13 ? 1.24 : 0.92) * lpFlick * cutFade;
        lp.scale.set(lpRad, lpLen, lpRad);
      }
      if (S.padLight) {
        S.padLight.position.set(bx, Math.max(20, alt - 12), bz);
        S.padLight.intensity = (is13 ? 1650 : 980) * flick * cutFade;
        if (inHover3 && lp) S.padLight.color.setHex(0xffdcf4);
        else S.padLight.color.setHex(0xff9a38);
      }
      if ((S.rumbleT -= dt) <= 0) {
        S.rumbleT = .23;
        playRaptorRoar(.34, is13 ? .14 : .095, is13 ? 250 : 205, is13 ? .28 : .18, is13 ? .075 : .055);
      }
    } else if (S.padLight) {
      S.padLight.intensity = 0;
    }
    // Arms close smoothly from WIDE OPEN (-ARM_OPEN / +ARM_OPEN) -> PARALLEL (0.0) right as the centered booster settles onto the catch rails!
    if (u > 0.78) {
      if (!S.clampAudioDone) {
        S.clampAudioDone = true;
        playHydraulicClamp(false);
      }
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
      if (lp) lp.visible = false;
      if (S.booster.userData.rcsL) S.booster.userData.rcsL.visible = false;
      if (S.booster.userData.rcsR) S.booster.userData.rcsR.visible = false;
      if (S.padLight) S.padLight.intensity = 0;
      api.shake?.(.22);
      playHydraulicClamp(true);
      [523, 659, 784, 1046].forEach((f, i) => api.sfx(f, .15, 'triangle', .042, .08 + i * .07));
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
    // Residual hot-metal aft skirt ember smoothly cooling to zero after engine cutoff!
    if (S.booster.userData.heatMat) {
      const coolOut = Math.max(0, 1 - S.t / 3.2);
      S.booster.userData.heatMat.opacity = 0.16 * coolOut * coolOut;
      S.booster.userData.heatMat.color.setRGB(0.76 * coolOut + 0.12, 0.16 * coolOut, 0.03 * coolOut);
    }
    if (S.catchSparks) {
      S.catchSparks.position.y = S.Z0 + carY + 2.38;
      S.catchSparks.visible = S.t < 1.55;
      if (S.catchSparks.visible) {
        const st = S.t;
        const fade = Math.max(0, 1 - st / 1.55);
        for (let i = 0; i < S.catchSparks.children.length; i++) {
          const sk = S.catchSparks.children[i];
          const d = sk.userData;
          const drag = 1 - Math.min(0.45, st * 0.28);
          sk.position.set(
            d.sx + d.vx * st * drag,
            d.vy * st - 9.8 * st * st,
            d.sz + d.vz * st * drag
          );
          const streak = (0.65 + fade * 0.75) * (0.85 + (i % 3) * 0.22);
          sk.scale.set(0.85, 0.85, streak);
        }
        const spMat = S.catchSparks.children[0].material;
        spMat.opacity = Math.min(1, fade * 1.15);
        // Incandescent white-gold contact flash cooling to amber spark trails!
        const hot = Math.max(0, 1 - st / 0.45);
        spMat.color.setRGB(1.0, 0.72 + hot * 0.26, 0.24 + hot * 0.62);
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
      shPitchDeg: 0,
      ssSpeed: S.shipVelKmh,
      ssAltM: Math.max(0, S.lastShipAlt - OLM_H),
      ssLox: 58,
      ssCh4: 60,
      ssLit: 6,
      ssPitchDeg: 88,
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
      shPitchDeg: 0,
      ssSpeed: 27400,
      ssAltM: Math.max(0, S.lastShipAlt - OLM_H),
      ssLox: 44,
      ssCh4: 46,
      ssLit: 6,
      ssPitchDeg: 89,
      stepIdx: 3,
      arcProgress: 1.0,
    });
    if (S.t >= 5.0) {
      resetStack();
      api.banner('🚀 Ready for Next Flight!', 'Super Heavy back on OLM A & re-stacked at Starbase, TX.');
    }
  }
}
