// Starbase, Boca Chica, Texas — Earthskip 1:1 Living SpaceX Orbital Launch Site (20-Iteration Accuracy Build)
// Orchestrates modular scene builders:
//   - ./starbase-env.js      (Boca Chica terrain apron, South Bay tidal flats, Highway 4 poles/signs/fences, Village, Beach)
//   - ./starbase-vehicles.js (Super Heavy w/ waffle grid fins, Starship w/ silver flaps, Lattice Cranes, Cybertruck, LOX Semi, SPMT)
//   - ./starbase-campus.js   (Twin 146 m Mechazilla Pad A & Pad B, 22 m OLM A, 2026 Tank Farm, 3D STARBASE Wall, Rocket Garden, Starfactory)

import { buildEnvironment } from './starbase-env.js';
import { makeSteelTex, makeShipHullTex, buildCybertruck } from './starbase-vehicles.js';
import { buildCampus, TOWER_A, OLM_A, TOWER_B, OLM_B, OLM_H, BOOSTER_H, TOWER_H } from './starbase-campus.js';

const SPOTS = [
  { id: 'pad', label: '📍 Pad', x: -123, y: -112, ang: -0.78, pitch: -0.26 },
  { id: 'control', label: '📍 Control', x: -105.0, y: -123.5, ang: -0.84, pitch: -0.22 },
  { id: 'sign', label: '📍 Sign', x: -127, y: -101, ang: -1.86, pitch: -0.04 },
  { id: 'garden', label: '📍 Rockets', x: -178, y: -108, ang: -1.62, pitch: -0.22 },
  { id: 'factory', label: '📍 Factory', x: -222, y: -128, ang: -2.06, pitch: -0.14 },
  { id: 'beach', label: '📍 Beach', x: 185, y: 12, ang: -0.06, pitch: -0.02 },
];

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
  delugeCurtain: null,
  deluge: null,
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
    x: -116,
    y: -106,
    ang: -0.62,
    speed: 0,
    steer: 0,
    wheelSpin: 0,
    humT: 0,
  },
  // HUD & camera
  hud: null,
  proxEl: null,
  webcast: null,
  wcPhase: null,
  wcLox: null,
  wcCh4: null,
  wcDots: [],
  wcSteps: [],
  wcArcDot: null,
  statusEl: null,
  launchBtn: null,
  driveBtn: null,
  spotBtn: null,
  camBtn: null,
  spotIdx: 0,
  camIdx: 0,
  wasInStarbase: false,
  // Launch sequence
  phase: 'idle',
  t: 0,
  lastAlt: OLM_H,
  lastBeep: 99,
  sonicBoomDone: false,
  rumbleT: 0,
  skyPreset: 'day',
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

function toggleTowerElevator() {
  if (!S.built || !S.api) return;
  if (S.ct.active) setCybertruckDriving(false);
  if (S.liftRiding) {
    S.liftRiding = false;
    S.api.setCameraOverride?.(null, null);
    S.api.banner('🛗 Exited Tower 1 Elevator', 'Back on Highway 4 Launch Vista');
  } else {
    S.camIdx = 0;
    if (S.camBtn) S.camBtn.textContent = CAM_MODES[0].nextLabel;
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
  if (S.camBtn) S.camBtn.textContent = CAM_MODES[S.camIdx].nextLabel;
}

function updateWebcast(phase, loxPct, ch4Pct, litCount, stepIdx = 0, arcProgress = 0) {
  if (!S.webcast) return;
  const active = phase !== 'idle';
  S.webcast.style.display = active ? 'flex' : 'none';
  if (!active) return;
  if (S.wcPhase) S.wcPhase.textContent = phase.toUpperCase();
  if (S.wcLox) S.wcLox.style.width = `${Math.max(4, Math.min(100, loxPct))}%`;
  if (S.wcCh4) S.wcCh4.style.width = `${Math.max(4, Math.min(100, ch4Pct))}%`;
  for (let i = 0; i < S.wcDots.length; i++) {
    const lit = i < litCount;
    S.wcDots[i].setAttribute('fill', lit ? (litCount <= 3 ? '#ff9f43' : '#4ade80') : '#243447');
  }
  for (let i = 0; i < S.wcSteps.length; i++) {
    S.wcSteps[i].style.color = i <= stepIdx ? '#38bdf8' : '#475569';
    S.wcSteps[i].style.fontWeight = i === stepIdx ? '900' : '700';
  }
  // Animate live Booster parabolic flight trajectory marker along the mini-arc!
  if (S.wcArcDot) {
    const p = Math.max(0, Math.min(1, arcProgress));
    const ax = 8 + p * 104;
    const ay = 22 - Math.sin(p * Math.PI) * 18;
    S.wcArcDot.setAttribute('cx', ax.toFixed(1));
    S.wcArcDot.setAttribute('cy', ay.toFixed(1));
  }
}

function setCybertruckDriving(on) {
  if (!S.built || !S.api || !S.ct.group) return;
  const ct = S.ct;
  if (on && !ct.active) {
    if (S.camIdx !== 0) setCamMode(0);
    ct.active = true;
    ct.speed = 0;
    ct.steer = 0;
    S.api.setCustomDrive({ active: true, speed: 0, kind: 'cybertruck' });
    const h = S.api.packGround(S.pk, ct.x, ct.y);
    S.api.syncCustomDrive(S.placeRef, ct.x, ct.y, ct.ang, h, 0);
    S.api.setCamPitch?.(-0.08);
    if (S.driveBtn) S.driveBtn.textContent = '🚶 Exit';
    S.api.sfx(220, .14, 'sine', .05, 0, 480);
    S.api.banner('⚡ CYBERTRUCK ACTIVE', 'W A S D / Arrows to drive Highway 4, Pad A/B & Boca Chica Beach · Press E to exit!');
  } else if (!on && ct.active) {
    ct.active = false;
    ct.speed = 0;
    if (ct.rearBarMat) ct.rearBarMat.color.setHex(0xff2424);
    S.api.setCustomDrive(null);
    const lx = ct.x - Math.sin(ct.ang) * 2.4;
    const ly = ct.y - Math.cos(ct.ang) * 2.4;
    S.api.teleportLocal(S.placeRef, lx, ly, ct.ang);
    S.api.setCamPitch?.(-0.18);
    if (S.driveBtn) S.driveBtn.textContent = '🚗 Cybertruck';
    if (S.phase === 'idle' && S.statusEl) S.statusEl.textContent = '🚀 PAD READY · L';
    S.api.sfx(160, .09, 'square', .04);
  }
}

function jumpToSpot(idx) {
  if (!S.placeRef || !S.api) return;
  if (S.camIdx !== 0) setCamMode(0);
  if (S.ct.active) setCybertruckDriving(false);
  S.spotIdx = idx % SPOTS.length;
  const sp = SPOTS[S.spotIdx];
  S.api.teleportLocal(S.placeRef, sp.x, sp.y, sp.ang);
  S.api.setCamPitch?.(sp.pitch);
  const next = SPOTS[(S.spotIdx + 1) % SPOTS.length];
  if (S.spotBtn) S.spotBtn.textContent = next.label;
}

function mountHud(api) {
  if (S.hud) return;
  // Responsive mobile-first CSS so Starbase HUD + Webcast telemetry look crisp on iPhone (390 px X links!) & Desktop!
  if (!document.getElementById('starbaseHudStyle')) {
    const st = document.createElement('style');
    st.id = 'starbaseHudStyle';
    st.textContent = `
      #starbaseHud{box-sizing:border-box;position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:26;display:none;align-items:center;gap:6px;flex-wrap:nowrap;justify-content:center;padding:7px 10px;border-radius:18px;background:rgba(7,16,28,.92);border:1.5px solid rgba(46,242,255,.55);box-shadow:0 8px 28px rgba(0,0,0,.45);color:#eef8ff;font:800 13px Nunito,sans-serif;max-width:calc(100vw - 20px)}
      #starbaseHud button{cursor:pointer;white-space:nowrap;font-family:Nunito,sans-serif}
      #sbWebcast{position:fixed;right:14px;top:68px;z-index:25;display:none;align-items:center;gap:10px;padding:8px 12px;border-radius:14px;background:rgba(6,14,24,.88);border:1px solid rgba(56,189,248,.45);box-shadow:0 6px 22px rgba(0,0,0,.4);color:#e2f4ff;font:800 11px Nunito,sans-serif;pointer-events:none}
      #sbProx{position:fixed;left:50%;bottom:66px;transform:translateX(-50%);z-index:25;display:none;padding:5px 12px;border-radius:999px;background:rgba(15,23,42,.88);border:1px solid rgba(56,189,248,.55);color:#e0f7ff;font:800 12px Nunito,sans-serif;pointer-events:none;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.35)}
      @media (max-width: 720px){
        #starbaseHud{bottom:154px;flex-wrap:wrap;gap:4px;padding:6px 8px;border-radius:14px;font-size:11px;width:calc(100vw - 16px);max-width:374px}
        #starbaseHud #sbMissionTxt{width:100%;text-align:center;font-size:11px;padding:2px 6px}
        #starbaseHud button{padding:5px 8px !important;font-size:11px !important;border-radius:9px !important}
        #sbWebcast{top:62px;bottom:auto;right:8px;padding:5px 8px;gap:6px;transform:scale(.82);transform-origin:top right}
        #sbProx{bottom:272px;font-size:11px;padding:4px 10px;max-width:calc(100vw - 24px);overflow:hidden;text-overflow:ellipsis}
      }
    `;
    document.head.appendChild(st);
  }
  const bar = document.createElement('div');
  bar.id = 'starbaseHud';
  bar.innerHTML = `
    <span id="sbMissionTxt" style="padding:4px 8px;border-radius:10px;background:rgba(46,242,255,.12);color:#8ff6ff;letter-spacing:.02em;white-space:nowrap">🚀 PAD READY · L</span>
    <button id="sbLaunchBtn" type="button" style="border:0;border-radius:12px;padding:7px 12px;background:linear-gradient(135deg,#ff6f28,#ff3b30);color:#fff;font:900 13px Nunito,sans-serif;box-shadow:0 3px 12px rgba(255,65,45,.45)">🚀 Launch &amp; Catch</button>
    <button id="sbDriveBtn" type="button" style="border:1px solid rgba(46,242,255,.4);border-radius:12px;padding:7px 10px;background:rgba(46,242,255,.14);color:#d8fbff;font:800 13px Nunito,sans-serif">🚗 Cybertruck</button>
    <button id="sbSpotBtn" type="button" style="border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:7px 10px;background:rgba(255,255,255,.1);color:#fff;font:800 13px Nunito,sans-serif">📍 Control</button>
    <button id="sbCamBtn" type="button" style="border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:7px 10px;background:rgba(255,255,255,.1);color:#fff;font:800 13px Nunito,sans-serif">🎬 Auto</button>
    <button id="sbSkyBtn" type="button" style="border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:7px 10px;background:rgba(255,255,255,.1);color:#fff;font:800 13px Nunito,sans-serif">🌅 Sunset</button>
  `;
  document.body.appendChild(bar);
  // Contextual Proximity Landmark & Action Chip (appears cleanly above HUD when standing near Starbase highlights!)
  const prox = document.createElement('div');
  prox.id = 'sbProx';
  document.body.appendChild(prox);
  S.proxEl = prox;
  S.hud = bar;
  S.statusEl = bar.querySelector('#sbMissionTxt');
  S.launchBtn = bar.querySelector('#sbLaunchBtn');
  S.driveBtn = bar.querySelector('#sbDriveBtn');
  S.spotBtn = bar.querySelector('#sbSpotBtn');
  S.camBtn = bar.querySelector('#sbCamBtn');
  const skyBtn = bar.querySelector('#sbSkyBtn');

  S.launchBtn.onclick = () => triggerLaunch();
  S.driveBtn.onclick = () => setCybertruckDriving(!S.ct.active);
  S.spotBtn.onclick = () => jumpToSpot(S.spotIdx + 1);
  S.camBtn.onclick = () => setCamMode(S.camIdx + 1);
  skyBtn.onclick = () => {
    // True Starbase, TX (25.997 N, -97.156 W, America/Chicago) seasonal golden sunset hour!
    const sunsetH = [17.7, 18.1, 19.25, 19.6, 19.95, 20.15, 20.1, 19.75, 19.2, 18.6, 17.55, 17.4][new Date().getMonth()];
    if (S.skyPreset === 'day') {
      S.skyPreset = 'sunset'; api.setSkyHour(sunsetH); skyBtn.textContent = '🌙 Night';
    } else if (S.skyPreset === 'sunset') {
      S.skyPreset = 'night'; api.setSkyHour(22.5); skyBtn.textContent = '☀️ Day';
    } else {
      S.skyPreset = 'day'; api.setSkyHour(13.0); skyBtn.textContent = '🌅 Sunset';
    }
  };
  window.addEventListener('keydown', e => {
    if (api.player?.placeId !== 'starbase' || api.player.paused || document.activeElement?.tagName === 'INPUT') return;
    if (e.code === 'KeyL') triggerLaunch();
    else if (e.code === 'KeyE') setCybertruckDriving(!S.ct.active);
    else if (e.code === 'KeyC') setCamMode(S.camIdx + 1);
    else if (e.code === 'KeyT') toggleTowerElevator();
    else if (e.code === 'KeyH' && S.ct.active) {
      // Cybertruck dual-tone horn!
      api.sfx(370, .28, 'sawtooth', .05); api.sfx(466, .28, 'sawtooth', .045);
    }
  });

  // Live SpaceX Webcast-style 33-Raptor Engine Ring + LOX/CH4 Propellant Telemetry Overlay!
  const wc = document.createElement('div');
  wc.id = 'sbWebcast';
  let dotsSvg = '';
  // 3 center + 10 inner + 20 outer Raptor engine ring!
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    dotsSvg += `<circle class="sb-rdot" cx="${32 + Math.cos(a) * 5.2}" cy="${32 + Math.sin(a) * 5.2}" r="2.6" fill="#243447"/>`;
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    dotsSvg += `<circle class="sb-rdot" cx="${32 + Math.cos(a) * 14.2}" cy="${32 + Math.sin(a) * 14.2}" r="2.5" fill="#243447"/>`;
  }
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    dotsSvg += `<circle class="sb-rdot" cx="${32 + Math.cos(a) * 24.5}" cy="${32 + Math.sin(a) * 24.5}" r="2.4" fill="#243447"/>`;
  }
  wc.innerHTML = `
    <svg width="64" height="64" viewBox="0 0 64 64" style="flex-shrink:0">
      <circle cx="32" cy="32" r="29" fill="rgba(15,23,42,.8)" stroke="rgba(148,163,184,.35)" stroke-width="1.5"/>
      ${dotsSvg}
    </svg>
    <div style="min-width:118px">
      <div style="font-size:10px;letter-spacing:.08em;color:#7dd3fc">SUPER HEAVY · 33 RAPTORS</div>
      <div id="sbWcPhase" style="font-size:12px;font-weight:900;color:#fff;margin:2px 0 5px">COUNTDOWN</div>
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px"><span style="width:24px;color:#93c5fd">LOX</span><div style="flex:1;height:6px;border-radius:3px;background:#1e293b;overflow:hidden"><div id="sbWcLox" style="height:100%;width:99%;background:#38bdf8"></div></div></div>
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:5px"><span style="width:24px;color:#fdba74">CH4</span><div style="flex:1;height:6px;border-radius:3px;background:#1e293b;overflow:hidden"><div id="sbWcCh4" style="height:100%;width:99%;background:#fb923c"></div></div></div>
      <svg width="120" height="26" viewBox="0 0 120 26" style="display:block;margin:2px 0 3px">
        <path d="M 8 22 Q 60 -12 112 22" fill="none" stroke="rgba(56,189,248,.32)" stroke-width="1.6" stroke-dasharray="3 2"/>
        <circle cx="8" cy="22" r="2.2" fill="#94a3b8"/><circle cx="112" cy="22" r="2.2" fill="#fb923c"/>
        <circle id="sbWcArcDot" cx="8" cy="22" r="3.4" fill="#4ade80"/>
      </svg>
      <div style="display:flex;gap:5px;font-size:9px;letter-spacing:.03em;border-top:1px solid rgba(148,163,184,.2);padding-top:4px">
        <span class="sb-wstep">LIFTOFF</span><span class="sb-wstep">SEP</span><span class="sb-wstep">BOOM</span><span class="sb-wstep">CATCH</span>
      </div>
    </div>
  `;
  document.body.appendChild(wc);
  S.webcast = wc;
  S.wcPhase = wc.querySelector('#sbWcPhase');
  S.wcLox = wc.querySelector('#sbWcLox');
  S.wcCh4 = wc.querySelector('#sbWcCh4');
  S.wcArcDot = wc.querySelector('#sbWcArcDot');
  S.wcDots = [...wc.querySelectorAll('.sb-rdot')];
  S.wcSteps = [...wc.querySelectorAll('.sb-wstep')];
}

function triggerLaunch() {
  if (!S.built || !S.api) return;
  if (S.phase !== 'idle') {
    resetStack();
    S.api.banner('🚀 Starship Reset on OLM A', 'Full stack ready for launch at Starbase, TX');
    return;
  }
  S.phase = 'countdown';
  S.t = 0;
  S.lastAlt = OLM_H;
  S.lastBeep = 99;
  S.sonicBoomDone = false;
  S.rumbleT = 0;
  // Auto-dismiss first-visit coach card on mobile/desktop so SpaceX Webcast telemetry HUD never collides with it!
  const coachEl = document.getElementById('coach');
  if (coachEl) coachEl.style.display = 'none';
  if (S.launchBtn) S.launchBtn.textContent = '↺ Reset Stack';
  S.api.banner('🚀 T-5 SECONDS TO LAUNCH!', 'Highway 4 roadblock closed · Cryo frost & water deluge active!');
}

function resetStack() {
  S.phase = 'idle';
  S.t = 0;
  S.lastAlt = OLM_H;
  S.sonicBoomDone = false;
  if (S.booster) {
    S.booster.visible = true; S.booster.position.set(0, OLM_H, 0); S.booster.rotation.set(0, 0, 0);
    if (S.booster.userData.frostMat) S.booster.userData.frostMat.opacity = .18;
    if (S.booster.userData.heatMat) S.booster.userData.heatMat.opacity = 0;
    if (S.booster.userData.rcsL) S.booster.userData.rcsL.visible = false;
    if (S.booster.userData.rcsR) S.booster.userData.rcsR.visible = false;
  }
  if (S.catchSparks) S.catchSparks.visible = false;
  updateWebcast('idle', 99, 99, 0, 0);
  if (S.ship) {
    S.ship.visible = true; S.ship.position.set(0, OLM_H + BOOSTER_H, 0); S.ship.rotation.set(0, 0, 0);
    if (S.ship.userData.frostMat) S.ship.userData.frostMat.opacity = .16;
  }
  if (S.bPlume) S.bPlume.visible = false;
  if (S.sPlume) S.sPlume.visible = false;
  if (S.jellyfish) S.jellyfish.visible = false;
  if (S.trenchJet) S.trenchJet.visible = false;
  if (S.delugeCurtain) S.delugeCurtain.visible = false;
  if (S.deluge) S.deluge.visible = false;
  if (S.padGlow) S.padGlow.visible = false;
  if (S.shockRing) S.shockRing.visible = false;
  if (S.padLight) S.padLight.intensity = 0;
  if (S.carriage) S.carriage.position.y = 86;
  if (S.armL) S.armL.rotation.y = .36;
  if (S.armR) S.armR.rotation.y = -.36;
  if (S.qdArm) S.qdArm.rotation.y = 0;
  if (S.gateBar) S.gateBar.rotation.z = 1.32;
  if (S.ledIdle) S.ledIdle.visible = true;
  if (S.ledWarn) S.ledWarn.visible = false;
  if (S.launchBtn) S.launchBtn.textContent = '🚀 Launch & Catch';
  if (S.statusEl) S.statusEl.textContent = '🚀 PAD READY · L';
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
  S.drawMonitor = env.drawMonitor; S.heliG = env.heliG; S.hRotor = env.hRotor; S.gulls = env.gulls || []; S.tankerG = env.tankerG;

  // Build Campus (Pad A/B Mechazillas, OLM A, 2026 Tank Farm, 3D STARBASE Wall, Rocket Garden, Starfactory & MegaBays)
  const camp = buildCampus(pk, root, W3, api, mats, Z0);
  Object.assign(S, camp);

  // Build Drivable Sculpted Stainless-Steel Cybertruck parked on Highway 4 right beside spawn!
  const driveCt = buildCybertruck(THREE, mats.steelMat, mats.darkGlass, mats.tireMat, true);
  S.ct.group = driveCt.group;
  S.ct.wheels = driveCt.wheels;
  S.ct.rearBarMat = driveCt.rearBarMat;
  S.ct.headBeams = driveCt.headBeams;
  S.ct.x = -116; S.ct.y = -106; S.ct.ang = -0.58; S.ct.active = false; S.ct.speed = 0;
  const ctH = packGround(pk, S.ct.x, S.ct.y);
  S.ct.group.position.set(...W3(S.ct.x, S.ct.y, ctH + .04));
  S.ct.group.rotation.y = -S.ct.ang;
  root.add(S.ct.group);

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
  for (const [ox, oy, rad] of [[TOWER_A.x, TOWER_A.y, 12], [OLM_A.x, OLM_A.y, 16], [TOWER_B.x, TOWER_B.y, 12], [OLM_B.x, OLM_B.y, 16], [-136, -74, 11]]) {
    const d = Math.hypot(nx - ox, ny - oy);
    if (d < rad && d > .01) {
      nx = ox + ((nx - ox) / d) * rad;
      ny = oy + ((ny - oy) / d) * rad;
      ct.speed *= .45;
    }
  }
  ct.x = nx; ct.y = ny;
  const h = api.packGround(S.pk, ct.x, ct.y);
  ct.group.position.set(...S.W3(ct.x, ct.y, h + .04));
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
  if (S.phase === 'idle' && S.statusEl) {
    S.statusEl.textContent = `⚡ CYBERTRUCK · ${Math.round(spAbs * 2.237)} MPH`;
  }
}

export function step(dt, api) {
  if (!S.built) return;
  const inStarbase = api.player?.placeId === 'starbase' && api.player?.mode === 'ocean';
  if (S.hud) S.hud.style.display = inStarbase ? 'flex' : 'none';
  if (!inStarbase) {
    if (S.camIdx !== 0) setCamMode(0);
    if (S.liftRiding) { S.liftRiding = false; api.setCameraOverride?.(null, null); }
    if (S.webcast) S.webcast.style.display = 'none';
    if (S.proxEl) S.proxEl.style.display = 'none';
    if (S.ct.active) setCybertruckDriving(false);
    S.wasInStarbase = false;
    return;
  }
  if (!S.wasInStarbase) {
    S.wasInStarbase = true;
    S.spotIdx = 0;
    if (S.spotBtn) S.spotBtn.textContent = SPOTS[1].label;
    if (S.placeRef && Math.hypot((api.player.x ?? 0) + 128, (api.player.y ?? 0) + 118) < 4.5) {
      api.teleportLocal(S.placeRef, -123, -112, -0.78);
    }
    api.setCamPitch?.(-0.26);
  }

  if (S.ct.active) stepCybertruck(dt, api);
  const nightK = api.night || 0;
  if (S.ct.headBeams) S.ct.headBeams.visible = nightK > .25 || S.skyPreset !== 'day';
  // Volumetric stadium floodlight beams & warm architectural uplighting automatically glow at dusk/night!
  const showLights = nightK > .22 || S.skyPreset === 'night';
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
  // Contextual Proximity Action & Landmark Info Pill!
  if (S.proxEl && !S.ct.active && !S.liftRiding && S.camIdx === 0 && S.phase === 'idle') {
    const px = api.player.x ?? 0, py = api.player.y ?? 0;
    let msg = '';
    if (Math.hypot(px - S.ct.x, py - S.ct.y) < 11.5) msg = '⚡ Cybertruck Ready · Press [E] to Drive';
    else if (Math.hypot(px + 104, py + 125) < 9.5) msg = '🔴 Launch Control Console · Press [L] to Fire Starship!';
    else if (Math.hypot(px - TOWER_A.x, py - TOWER_A.y) < 18) msg = '🛗 Mechazilla Tower 1 · Press [T] to Ride 140m Elevator!';
    else if (Math.hypot(px + 154, py + 84) < 16) msg = '🔥 SpaceX Raptor 3 (280 tf · 350 bar) & Tesla Optimus Gen 2';
    else if (Math.hypot(px + 136, py + 74) < 30) msg = '📸 STARBASE Monument · Tesla Optimus Gen 2 & Cybertrucks';
    else if (Math.hypot(px + 222, py + 128) < 28) msg = '🏭 Starfactory & MegaBays 1–2 · Starship Production Complex';
    else if (Math.hypot(px + 6, py + 34) < 18) msg = '🚀 Starhopper (2019) · First 150 m Starship Hop!';
    else if (px > 165) msg = '🏖️ Boca Chica Beach · Gulf of Mexico Surf & 4×4 Sand Drive';
    S.proxEl.style.display = msg ? 'block' : 'none';
    if (msg) S.proxEl.textContent = msg;
  } else if (S.proxEl) {
    S.proxEl.style.display = 'none';
  }

  // 5-Angle SpaceX Webcast Livestream Cameras: Player | Auto Director | 146 m Tower Crown | OLM Pad Close-Up | Onboard Booster Grid-Fin Cam!
  if (S.camIdx > 0 && S.W3 && S.booster && !S.liftRiding) {
    let cm = CAM_MODES[S.camIdx].id;
    // Cinematic Auto Director automatically switches angles at peak dramatic mission milestones!
    if (cm === 'auto') {
      if (S.phase === 'countdown') cm = 'olm';
      else if (S.phase === 'ascent') cm = S.t < 2.5 ? 'olm' : S.t < 7.5 ? 'tower' : 'booster';
      else if (S.phase === 'sep') cm = 'sky';
      else if (S.phase === 'return' || S.phase === 'catch' || S.phase === 'lower') cm = 'tower';
      else cm = 'tower';
    }
    const bAlt = S.booster.position.y, bDrift = S.booster.position.x;
    if (cm === 'tower') {
      const camPos = S.W3(TOWER_A.x + 11, TOWER_A.y + 12, S.Z0 + TOWER_H + 5);
      const lookPos = S.W3(OLM_A.x + bDrift, OLM_A.y, S.Z0 + Math.min(260, Math.max(40, bAlt + 42)));
      api.setCameraOverride?.(camPos, lookPos);
    } else if (cm === 'olm') {
      const camPos = S.W3(OLM_A.x - 24, OLM_A.y - 26, S.Z0 + 3.2);
      const lookPos = S.W3(OLM_A.x + bDrift, OLM_A.y, S.Z0 + Math.min(220, Math.max(42, bAlt + 32)));
      api.setCameraOverride?.(camPos, lookPos);
    } else if (cm === 'booster') {
      const camPos = S.W3(OLM_A.x + bDrift - 8.5, OLM_A.y - 6.5, S.Z0 + bAlt + 64);
      const lookPos = S.W3(OLM_A.x + bDrift * .35, OLM_A.y, S.Z0 + Math.max(6, bAlt - 28));
      api.setCameraOverride?.(camPos, lookPos);
    } else if (cm === 'sky' && S.ship) {
      // Dramatic upward sky tracking cam for Hot-Staging Separation & SpaceX Twilight Jellyfish Bloom!
      const camPos = S.W3(-118, -108, S.Z0 + 4.5);
      const lookPos = S.W3(OLM_A.x + S.ship.position.x, OLM_A.y, S.Z0 + S.ship.position.y);
      api.setCameraOverride?.(camPos, lookPos);
    }
  }

  if (S.phase === 'idle') return;
  S.t += dt;

  // -------------------------------------------------------------------------
  // 45-SECOND REAL-TIME LAUNCH -> STAGE SEP -> SONIC BOOM -> MECHAZILLA CATCH!
  // -------------------------------------------------------------------------
  if (S.phase === 'countdown') {
    const rem = Math.ceil(5 - S.t);
    if (rem !== S.lastBeep && rem >= 1 && rem <= 5) {
      S.lastBeep = rem;
      api.sfx(rem === 1 ? 880 : 520, .14, 'triangle', .06);
      if (S.statusEl) S.statusEl.textContent = `⏱️ T-00:0${rem} · DELUGE ACTIVE`;
    }
    const u = Math.min(1, S.t / 5);
    if (S.qdArm) S.qdArm.rotation.y = u * 1.15;
    if (S.booster?.userData.frostMat) S.booster.userData.frostMat.opacity = .18 + u * .24;
    if (S.ship?.userData.frostMat) S.ship.userData.frostMat.opacity = .16 + u * .22;
    if (S.delugeCurtain) S.delugeCurtain.visible = S.t > 1.5;
    if (S.deluge) {
      S.deluge.visible = S.t > 1.8;
      const ds = 0.55 + Math.max(0, S.t - 1.8) * 0.36;
      S.deluge.scale.set(ds, 0.55 + ds * .28, ds);
      S.deluge.rotation.y = tNow * .35;
    }
    if (S.trenchJet) S.trenchJet.visible = S.t > 3.9;
    if (S.padLight) {
      S.padLight.position.set(0, 12, 0);
      S.padLight.intensity = S.t > 3.8 ? (S.t - 3.8) * 800 : 0;
    }
    if (S.t > 3.8) {
      api.shake?.(.14);
      if ((S.rumbleT -= dt) <= 0) { S.rumbleT = .35; playRaptorRoar(.5, .14, 210); }
    }
    // Authentic staggered 33-Raptor ignition (3 center -> 13 inner -> all 33 full thrust!)
    const igLit = S.t < 3.9 ? 0 : S.t < 4.25 ? 3 : S.t < 4.6 ? 13 : 33;
    updateWebcast(S.t > 3.9 ? 'IGNITION · 33 RAPTORS' : 'T-00:0' + Math.max(1, rem), 99, 99, igLit, 0);
    if (S.t >= 5) {
      S.phase = 'ascent'; S.t = 0; S.lastAlt = OLM_H;
      if (S.bPlume) S.bPlume.visible = true;
      if (S.padGlow) S.padGlow.visible = true;
      api.shake?.(.38);
      api.banner('🔥 LIFTOFF OF STARSHIP!', '33 Raptor engines at full thrust · clearing Mechazilla!');
    }
  } else if (S.phase === 'ascent') {
    const u = Math.min(1, S.t / 14.0);
    const alt = OLM_H + 595 * u * u * (0.4 + 0.6 * u);
    const velKmh = Math.round(Math.max(0, (alt - S.lastAlt) / Math.max(.008, dt)) * 3.6);
    S.lastAlt = alt;
    const tilt = Math.max(0, (u - 0.35) / 0.65) * 0.16;
    const driftX = Math.max(0, u - 0.35) * 38;
    S.booster.position.set(driftX, alt, 0);
    S.booster.rotation.z = -tilt;
    S.ship.position.set(driftX + Math.sin(tilt) * BOOSTER_H, alt + Math.cos(tilt) * BOOSTER_H, 0);
    S.ship.rotation.z = -tilt;
    const flick = 0.92 + Math.sin(tNow * 42) * .12;
    S.bPlume.scale.set(flick, 0.85 + Math.min(0.65, S.t * .12) * flick, flick);
    if (S.delugeCurtain) S.delugeCurtain.visible = S.t < 4.5;
    if (S.trenchJet) {
      S.trenchJet.visible = S.t < 4.5;
      const ts = Math.max(.1, 1.15 - S.t * .22) * flick;
      S.trenchJet.scale.set(ts, ts, ts);
    }
    if (S.deluge) {
      S.deluge.visible = S.t < 7.5;
      const ds = 1.65 + S.t * .26;
      S.deluge.scale.set(ds, 0.95 + S.t * .12, ds);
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
      S.padLight.position.set(driftX, Math.max(12, alt - 16), 0);
      S.padLight.intensity = Math.max(0, 2400 * (1 - u * .7)) * flick;
    }
    if (S.t < 6.5) api.shake?.(.22 * (1 - S.t / 6.5));
    if ((S.rumbleT -= dt) <= 0 && S.t < 11) {
      S.rumbleT = .28;
      playRaptorRoar(.42, .18 * Math.max(.2, 1 - u), 280 - u * 90);
      api.sfx(55 + Math.random() * 28, .35, 'sawtooth', .035 * Math.max(.2, 1 - u));
    }
    if (S.statusEl) S.statusEl.textContent = `🔥 T+00:${String(Math.floor(S.t)).padStart(2, '0')} · ${Math.round(alt)} m · ${velKmh} km/h`;
    updateWebcast('MAX-Q ASCENT', 98 - u * 72, 98 - u * 70, 33, 0, u * .42);
    if (S.t >= 14.0) {
      S.phase = 'sep'; S.t = 0;
      if (S.sPlume) S.sPlume.visible = true;
      api.banner('✨ HOT-STAGING SEPARATION!', 'Starship on to orbit · Super Heavy boosting back to Mechazilla!');
    }
  } else if (S.phase === 'sep') {
    const u = Math.min(1, S.t / 4.0);
    S.ship.position.y += dt * (110 + u * 240);
    S.ship.position.x += dt * 42;
    S.bPlume.visible = S.t < 1.2;
    S.booster.position.y += dt * (28 * (1 - u));
    if (S.jellyfish) {
      S.jellyfish.visible = true;
      S.jellyfish.scale.set(60 + u * 135, 92 + u * 190, 1);
      S.jellyfish.material.opacity = (1 - u * .42) * (nightK > .15 || S.skyPreset !== 'day' ? .82 : .42);
    }
    if (S.statusEl) S.statusEl.textContent = `🛰️ STAGE SEP · BOOSTER RETURNING`;
    updateWebcast('HOT-STAGING SEP', 26, 28, S.t < 1.2 ? 3 : 0, 1, .42 + u * .14);
    if (S.t >= 4.0) {
      S.phase = 'return'; S.t = 0; S.lastAlt = 460;
      S.ship.visible = false; S.sPlume.visible = false;
      if (S.jellyfish) S.jellyfish.visible = false;
      if (S.carriage) S.carriage.position.y = 112;
      if (S.armL) S.armL.rotation.y = .48;
      if (S.armR) S.armR.rotation.y = -.48;
    }
  } else if (S.phase === 'return') {
    const u = Math.min(1, S.t / 11.0);
    const ease = 1 - Math.pow(1 - u, 3);
    const catchBaseY = 49.0, startY = 460.0;
    const alt = startY + (catchBaseY - startY) * ease;
    const velKmh = Math.round(Math.abs((alt - S.lastAlt) / Math.max(.008, dt)) * 3.6);
    S.lastAlt = alt;
    const driftX = (1 - ease) * 42, tilt = (1 - ease) * 0.24;
    S.booster.position.set(driftX, alt, 0);
    S.booster.rotation.z = -tilt;
    if (u > 0.24 && !S.sonicBoomDone) {
      S.sonicBoomDone = true;
      playSonicBoom();
      api.sfx(52, .45, 'sawtooth', .09, 0, -24);
      api.shake?.(.42);
      api.banner('💥 SONIC BOOM!', 'Super Heavy breaking sound barrier on final approach to Mechazilla!');
    }
    const burning = u > 0.30;
    S.bPlume.visible = burning;
    // Cold-gas Nitrogen RCS attitude control jets firing white puffs to align between Mechazilla's chopsticks!
    if (S.booster.userData.rcsL && S.booster.userData.rcsR) {
      const pulse = Math.sin(tNow * 14);
      S.booster.userData.rcsL.visible = u > .18 && u < .96 && pulse > .25;
      S.booster.userData.rcsR.visible = u > .18 && u < .96 && pulse < -.25;
    }
    if (S.booster.userData.heatMat) {
      S.booster.userData.heatMat.opacity = u < .42 ? Math.sin(Math.min(1, u / .42) * Math.PI) * .52 : 0;
    }
    const litEngines = !burning ? 0 : u < .56 ? 13 : 3;
    updateWebcast(burning ? (litEngines === 13 ? '13-RAPTOR DECEL BURN' : '3-RAPTOR CATCH HOVER') : 'SUPERSONIC DESCENT', Math.max(8, 25 - u * 18), Math.max(8, 27 - u * 19), litEngines, 2, .56 + u * .44);
    if (burning) {
      const flick = .85 + Math.sin(tNow * 48) * .12;
      S.bPlume.scale.set(.48 * flick, .58 * flick, .48 * flick);
      if (S.padLight) {
        S.padLight.position.set(driftX, Math.max(20, alt - 12), 0);
        S.padLight.intensity = 1350 * flick;
      }
      if ((S.rumbleT -= dt) <= 0) {
        S.rumbleT = .24;
        playRaptorRoar(.34, .11, 220);
      }
    } else if (S.padLight) {
      S.padLight.intensity = 0;
    }
    if (u > 0.72) {
      const cu = (u - 0.72) / 0.28;
      if (S.armL) S.armL.rotation.y = .48 - cu * .22;
      if (S.armR) S.armR.rotation.y = -.48 + cu * .22;
    }
    if (S.statusEl) S.statusEl.textContent = burning ? `🔥 LANDING BURN · ${Math.round(alt)} m · ${velKmh} km/h` : `⬇️ DESCENT · ${Math.round(alt)} m · ${velKmh} km/h`;
    if (S.t >= 11.0) {
      S.phase = 'catch'; S.t = 0;
      S.booster.position.set(0, 49.0, 0);
      S.booster.rotation.set(0, 0, 0);
      S.bPlume.visible = false;
      if (S.booster.userData.rcsL) S.booster.userData.rcsL.visible = false;
      if (S.booster.userData.rcsR) S.booster.userData.rcsR.visible = false;
      if (S.padLight) S.padLight.intensity = 0;
      api.shake?.(.18);
      [523, 659, 784, 1046, 1318].forEach((f, i) => api.sfx(f, .16, 'triangle', .06, i * .07));
      api.banner('🥢 BOOSTER CAUGHT!', 'Mechazilla caught Super Heavy mid-air at Starbase, TX!');
    }
  } else if (S.phase === 'catch') {
    const u = Math.min(1, S.t / 1.2);
    if (S.armL) S.armL.rotation.y = .26 - u * .12;
    if (S.armR) S.armR.rotation.y = -.26 + u * .12;
    // Incandescent metallic spark burst as Super Heavy catch pins lock onto the white chopstick rails!
    if (S.catchSparks) {
      S.catchSparks.visible = S.t < 1.35;
      if (S.catchSparks.visible) {
        const st = S.t;
        for (const sk of S.catchSparks.children) {
          const d = sk.userData;
          sk.position.set(d.sx + d.vx * st, d.vy * st - 9.8 * st * st, d.vz * st);
        }
        S.catchSparks.children[0].material.opacity = Math.max(0, 1 - st / 1.35);
      }
    }
    if (S.statusEl) S.statusEl.textContent = `🥢 BOOSTER CAUGHT BY MECHAZILLA!`;
    updateWebcast('🥢 BOOSTER CAUGHT!', 7, 8, 0, 3, 1.0);
    if (S.t >= 4.2) { S.phase = 'lower'; S.t = 0; }
  } else if (S.phase === 'lower') {
    const u = Math.min(1, S.t / 5.0);
    const ease = u * u * (3 - 2 * u);
    S.booster.position.set(0, 49.0 + (OLM_H - 49.0) * ease, 0);
    if (S.carriage) S.carriage.position.y = 112 + (85 - 112) * ease;
    if (S.statusEl) S.statusEl.textContent = `🏗️ LOWERING ONTO OLM A…`;
    updateWebcast('LOWERING TO OLM A', 6, 7, 0, 3, 1.0);
    if (S.t >= 5.0) {
      resetStack();
      api.banner('🚀 Ready for Next Flight!', 'Super Heavy back on OLM A & re-stacked at Starbase, TX.');
    }
  }
}
