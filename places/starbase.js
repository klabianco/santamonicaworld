// Starbase, Boca Chica, Texas — Earthskip 1:1 Orbital Launch Site Module
// Built from real Google Places photos of SpaceX Starbase (25.9972 N, 97.1560 W):
// - 146 m Mechazilla Launch & Catch Tower (9-bay steel lattice truss + animated carriage & 30 m chopsticks)
// - 22 m Orbital Launch Mount (6-leg concrete/steel ring deck + water deluge plume)
// - 121 m Full-Stack Starship (71 m Super Heavy Booster + 50 m Starship with black heat-shield tiles & flaps)
// - Interactive 45-second real-time Launch -> Stage Sep -> Supersonic Return -> Mechazilla Chopstick Catch!
// - Orbital Tank Farm (white/charcoal LOX & CH4 silos, horizontal bullet tanks, live cryo venting steam)
// - LR 11000 Crawler Crane, Starbase Monument Sign + Cybertruck Only Parking + 3 Cybertrucks,
//   Gate A3 Rocket Garden display Starship, and 81 m MegaBay skyline.

const TOWER = { x: 4, y: 42 };
const OLM = { x: 24, y: 34 };
const OLM_H = 22.0;          // 22 m tall Orbital Launch Mount deck
const BOOSTER_H = 71.0;      // 71 m Super Heavy Booster (9 m diameter)
const SHIP_H = 50.0;         // 50 m Starship Upper Stage (9 m diameter)
const TOWER_H = 146.0;       // 146 m Mechazilla Launch & Catch Tower

const S = {
  built: false,
  Z0: 2.4,
  booster: null,
  ship: null,
  carriage: null,
  armL: null,
  armR: null,
  qdArm: null,
  bPlume: null,
  sPlume: null,
  deluge: null,
  padGlow: null,
  padLight: null,
  beacons: [],
  ventPuffs: [],
  smokePuffs: [],
  hud: null,
  statusEl: null,
  launchBtn: null,
  spotBtn: null,
  spotMode: 'pad',
  wasInStarbase: false,
  placeRef: null,
  phase: 'idle',      // 'idle' | 'countdown' | 'ascent' | 'sep' | 'return' | 'catch' | 'lower'
  t: 0,
  lastBeep: 99,
  rumbleT: 0,
  skyPreset: 'day',
  api: null,
};

function makeSteelTex(canvasTex) {
  return canvasTex(256, 512, (x, w, h) => {
    const gd = x.createLinearGradient(0, 0, w, 0);
    gd.addColorStop(0, '#8d949c');
    gd.addColorStop(.22, '#d8dfe6');
    gd.addColorStop(.45, '#f2f6fa');
    gd.addColorStop(.68, '#b5bdc6');
    gd.addColorStop(.88, '#dce2e8');
    gd.addColorStop(1, '#8d949c');
    x.fillStyle = gd;
    x.fillRect(0, 0, w, h);
    // Horizontal stainless-steel barrel weld ring seams
    for (let y = 0; y < h; y += 22) {
      x.fillStyle = 'rgba(40,48,58,.28)';
      x.fillRect(0, y, w, 2);
      x.fillStyle = 'rgba(255,255,255,.20)';
      x.fillRect(0, y + 2, w, 1);
    }
    // Subtle vertical weld lines
    for (const vx of [42, 128, 214]) {
      x.fillStyle = 'rgba(30,38,48,.16)';
      x.fillRect(vx, 0, 1, h);
    }
  }, true);
}

function makeShipHullTex(canvasTex) {
  // Wrap around cylinder: half gleaming stainless steel (leeward), half matte-black hex heat-shield tiles (windward)!
  return canvasTex(512, 512, (x, w, h) => {
    // Gleaming stainless steel half (0..256)
    const gd = x.createLinearGradient(0, 0, w / 2, 0);
    gd.addColorStop(0, '#9aa2aa');
    gd.addColorStop(.35, '#eef3f8');
    gd.addColorStop(.7, '#c2cad2');
    gd.addColorStop(1, '#8c949c');
    x.fillStyle = gd;
    x.fillRect(0, 0, w / 2, h);
    for (let y = 0; y < h; y += 24) {
      x.fillStyle = 'rgba(30,38,48,.28)';
      x.fillRect(0, y, w / 2, 2);
    }
    // Matte-black hexagonal thermal protection tiles (256..512)
    x.fillStyle = '#181a1e';
    x.fillRect(w / 2, 0, w / 2, h);
    x.strokeStyle = 'rgba(72,78,88,.45)';
    x.lineWidth = 1;
    for (let y = 0; y < h; y += 10) {
      const off = ((y / 10) % 2) * 8;
      for (let cx = w / 2; cx < w; cx += 16) {
        x.strokeRect(cx + off, y, 15, 9);
      }
    }
    // Subtle SpaceX / US flag emblem on leeward stainless side
    x.fillStyle = '#1f2937';
    x.font = '900 18px Nunito, sans-serif';
    x.textAlign = 'center';
    x.fillText('S P A C E X', w * 0.25, h * 0.42);
  }, true);
}

function buildCybertruck(THREE, steelMat, darkGlass, tireMat) {
  const g = new THREE.Group();
  // Iconic angular stainless-steel origami wedge profile (5.68 m long, 2.03 m wide, 1.79 m tall)
  const sh = new THREE.Shape();
  sh.moveTo(-2.84, .42);
  sh.lineTo(-2.78, 1.05);
  sh.lineTo(-1.40, 1.24);
  sh.lineTo(.15, 1.78);     // sharp apex roof peak!
  sh.lineTo(2.74, 1.18);
  sh.lineTo(2.84, .44);
  sh.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(sh, { depth: 1.98, bevelEnabled: false });
  bodyGeo.translate(0, 0, -0.99);
  g.add(new THREE.Mesh(bodyGeo, steelMat));
  // Dark tinted windshield + angular side cabin windows
  const win = new THREE.Mesh(new THREE.BoxGeometry(2.35, .44, 2.01), darkGlass);
  win.position.set(-.18, 1.32, 0);
  win.rotation.z = .12;
  g.add(win);
  // Signature full-width glowing white front LED lightbar + red rear LED lightbar!
  const fBar = new THREE.Mesh(new THREE.BoxGeometry(.06, .07, 1.96), new THREE.MeshBasicMaterial({ color: 0xeefbff }));
  fBar.position.set(-2.82, 1.02, 0); g.add(fBar);
  const rBar = new THREE.Mesh(new THREE.BoxGeometry(.06, .07, 1.96), new THREE.MeshBasicMaterial({ color: 0xff2828 }));
  rBar.position.set(2.82, 1.12, 0); g.add(rBar);
  // 4 rugged black tires with angular wheel arches
  const wGeo = new THREE.CylinderGeometry(.43, .43, .30, 14);
  wGeo.rotateX(Math.PI / 2);
  for (const [wx, wz] of [[-1.78, -.92], [-1.78, .92], [1.78, -.92], [1.78, .92]]) {
    const wh = new THREE.Mesh(wGeo, tireMat);
    wh.position.set(wx, .43, wz);
    g.add(wh);
  }
  return g;
}

function buildStarshipUpper(THREE, shipMat, blackMat, darkSteel) {
  const g = new THREE.Group();
  const R = 4.5;
  // Main 32 m cylindrical hull (y = 0..32)
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 32, 28, 1), shipMat);
  cyl.position.y = 16;
  g.add(cyl);
  // 18 m ogive nosecone tapering smoothly to tip at y = 50 m (lathe profile!)
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const y = 32 + u * 18;
    const rad = R * Math.cos(u * Math.PI * 0.5) * (1 - 0.12 * u * u);
    pts.push(new THREE.Vector2(Math.max(0.08, rad), y));
  }
  const nose = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), shipMat);
  g.add(nose);
  // Matte-black ceramic nosecone tip cap
  const tip = new THREE.Mesh(new THREE.SphereGeometry(.55, 12, 8), blackMat);
  tip.position.y = 49.55;
  g.add(tip);
  // Two huge aft aerodynamic flaps (sb_real_pad1.jpg & sb_real_pad2.jpg!)
  const aftShape = new THREE.Shape();
  aftShape.moveTo(0, 0);
  aftShape.lineTo(3.9, .4);
  aftShape.lineTo(3.5, 11.5);
  aftShape.lineTo(0, 17.5);
  aftShape.closePath();
  const aftGeo = new THREE.ExtrudeGeometry(aftShape, { depth: .45, bevelEnabled: false });
  aftGeo.translate(0, 0, -0.225);
  for (const sgn of [-1, 1]) {
    const f = new THREE.Mesh(aftGeo, darkSteel);
    f.position.set(sgn * (R - .15), 1.0, 0);
    if (sgn < 0) f.scale.x = -1;
    g.add(f);
  }
  // Two forward aerodynamic flaps near the nosecone
  const fwdShape = new THREE.Shape();
  fwdShape.moveTo(0, 0);
  fwdShape.lineTo(2.7, .8);
  fwdShape.lineTo(2.2, 6.2);
  fwdShape.lineTo(0, 9.2);
  fwdShape.closePath();
  const fwdGeo = new THREE.ExtrudeGeometry(fwdShape, { depth: .36, bevelEnabled: false });
  fwdGeo.translate(0, 0, -0.18);
  for (const sgn of [-1, 1]) {
    const f = new THREE.Mesh(fwdGeo, darkSteel);
    f.position.set(sgn * (R - .85), 37.2, 0);
    if (sgn < 0) f.scale.x = -1;
    g.add(f);
  }
  // 3 Raptor Vacuum + 3 Raptor Sea-Level engine bells tucked in aft skirt
  const bellGeo = new THREE.CylinderGeometry(.38, .92, 2.2, 10);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const b = new THREE.Mesh(bellGeo, blackMat);
    b.position.set(Math.cos(a) * 2.1, -0.8, Math.sin(a) * 2.1);
    g.add(b);
  }
  return g;
}

function buildSuperHeavy(THREE, steelMat, darkSteel, blackMat) {
  const g = new THREE.Group();
  const R = 4.5;
  // 69 m gleaming stainless-steel booster cylinder + 2 m vented hot-staging interstage ring at top!
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 69, 28, 1), steelMat);
  cyl.position.y = 34.5;
  g.add(cyl);
  // Dark vented hot-staging interstage ring (y = 69..71.2)
  const hsr = new THREE.Mesh(new THREE.CylinderGeometry(R + .06, R + .06, 2.2, 24), darkSteel);
  hsr.position.y = 70.1;
  g.add(hsr);
  // 4 iconic dark-steel waffle aerodynamic grid fins near top of booster (y = 65.5 m)
  const finGeo = new THREE.BoxGeometry(3.4, .45, 2.4);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const fin = new THREE.Mesh(finGeo, darkSteel);
    fin.position.set(Math.cos(a) * (R + 1.55), 65.5, Math.sin(a) * (R + 1.55));
    fin.rotation.y = -a;
    g.add(fin);
  }
  // Two catch pins protruding below the grid fins (where Mechazilla's chopsticks grab!)
  for (const sgn of [-1, 1]) {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(1.1, .75, .75), darkSteel);
    pin.position.set(sgn * (R + .45), 63.0, 0);
    g.add(pin);
  }
  // Side aerodynamic chine raceways down the booster flanks
  for (const sgn of [-1, 1]) {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(.55, 58, .85), darkSteel);
    ch.position.set(sgn * (R + .12), 30, 0);
    g.add(ch);
  }
  // 33 Raptor engine bells arranged in outer ring (20) + inner ring (10) + center cluster (3)!
  const bellGeo = new THREE.CylinderGeometry(.28, .58, 1.8, 8);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const b = new THREE.Mesh(bellGeo, blackMat);
    b.position.set(Math.cos(a) * 3.75, -0.7, Math.sin(a) * 3.75);
    g.add(b);
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const b = new THREE.Mesh(bellGeo, blackMat);
    b.position.set(Math.cos(a) * 2.15, -0.7, Math.sin(a) * 2.15);
    g.add(b);
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const b = new THREE.Mesh(bellGeo, blackMat);
    b.position.set(Math.cos(a) * .78, -0.7, Math.sin(a) * .78);
    g.add(b);
  }
  return g;
}

function buildExhaustPlume(THREE, outerR, len, coreCol, midCol, outerCol) {
  const g = new THREE.Group();
  const c1 = new THREE.Mesh(
    new THREE.ConeGeometry(outerR * 0.48, len * 0.72, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: coreCol, transparent: true, opacity: .95, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  c1.rotation.x = Math.PI; c1.position.y = -len * 0.36;
  const c2 = new THREE.Mesh(
    new THREE.ConeGeometry(outerR * 0.85, len, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: midCol, transparent: true, opacity: .78, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  c2.rotation.x = Math.PI; c2.position.y = -len * 0.50;
  const c3 = new THREE.Mesh(
    new THREE.ConeGeometry(outerR * 1.25, len * 1.28, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: outerCol, transparent: true, opacity: .42, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  c3.rotation.x = Math.PI; c3.position.y = -len * 0.64;
  // Glowing Mach shock diamonds down the center of the Raptor plume!
  for (let i = 0; i < 5; i++) {
    const d = new THREE.Mesh(
      new THREE.OctahedronGeometry(outerR * (0.34 - i * 0.045), 0),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    d.scale.set(1, 2.2, 1);
    d.position.y = -4.5 - i * (len * 0.14);
    g.add(d);
  }
  g.add(c1, c2, c3);
  g.visible = false;
  return g;
}

function mountHud(api) {
  if (S.hud) return;
  const bar = document.createElement('div');
  bar.id = 'starbaseHud';
  bar.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:26;display:none;align-items:center;gap:7px;flex-wrap:nowrap;justify-content:center;padding:7px 11px;border-radius:18px;background:rgba(7,16,28,.90);border:1.5px solid rgba(46,242,255,.55);box-shadow:0 8px 28px rgba(0,0,0,.45);color:#eef8ff;font:800 13px Nunito,sans-serif;max-width:calc(100vw - 24px)';
  bar.innerHTML = `
    <span id="sbMissionTxt" style="padding:4px 8px;border-radius:10px;background:rgba(46,242,255,.12);color:#8ff6ff;letter-spacing:.02em;white-space:nowrap">🚀 PAD READY · PRESS L</span>
    <button id="sbLaunchBtn" type="button" style="border:0;border-radius:12px;padding:7px 13px;background:linear-gradient(135deg,#ff6f28,#ff3b30);color:#fff;font:900 13px Nunito,sans-serif;cursor:pointer;white-space:nowrap;box-shadow:0 3px 12px rgba(255,65,45,.45)">🚀 Launch &amp; Catch</button>
    <button id="sbSpotBtn" type="button" style="border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:7px 10px;background:rgba(255,255,255,.1);color:#fff;font:800 13px Nunito,sans-serif;cursor:pointer;white-space:nowrap">📍 Sign</button>
    <button id="sbSkyBtn" type="button" style="border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:7px 10px;background:rgba(255,255,255,.1);color:#fff;font:800 13px Nunito,sans-serif;cursor:pointer;white-space:nowrap">🌅 Sunset</button>
  `;
  document.body.appendChild(bar);
  S.hud = bar;
  S.statusEl = bar.querySelector('#sbMissionTxt');
  S.launchBtn = bar.querySelector('#sbLaunchBtn');
  S.spotBtn = bar.querySelector('#sbSpotBtn');
  const skyBtn = bar.querySelector('#sbSkyBtn');

  S.launchBtn.onclick = () => triggerLaunch();
  S.spotBtn.onclick = () => {
    if (!S.placeRef) return;
    if (S.spotMode === 'pad') {
      S.spotMode = 'sign';
      // Stand right in front of the STARBASE monument wall + CYBERTRUCK ONLY parking + Gate A3 Rocket Garden!
      api.teleportLocal(S.placeRef, -127, -101, -1.86);
      api.setCamPitch?.(-0.04);
      S.spotBtn.textContent = '📍 Pad';
    } else {
      S.spotMode = 'pad';
      api.teleportLocal(S.placeRef, -123, -112, -0.78);
      api.setCamPitch?.(-0.26);
      S.spotBtn.textContent = '📍 Sign';
    }
  };
  skyBtn.onclick = () => {
    // Seasonal golden-hour sunset (sun ~3 deg above horizon for warm orange Boca Chica glow year-round!)
    const sunsetH = [16.9, 17.45, 18.75, 19.2, 19.6, 19.9, 19.8, 19.3, 18.7, 17.9, 16.7, 16.52][new Date().getMonth()];
    if (S.skyPreset === 'day') {
      S.skyPreset = 'sunset'; api.setSkyHour(sunsetH); skyBtn.textContent = '🌙 Night';
    } else if (S.skyPreset === 'sunset') {
      S.skyPreset = 'night'; api.setSkyHour(22.5); skyBtn.textContent = '☀️ Day';
    } else {
      S.skyPreset = 'day'; api.setSkyHour(13.0); skyBtn.textContent = '🌅 Sunset';
    }
  };
  window.addEventListener('keydown', e => {
    if (e.code === 'KeyL' && api.player?.placeId === 'starbase' && !api.player.paused && document.activeElement?.tagName !== 'INPUT') {
      triggerLaunch();
    }
  });
}

function triggerLaunch() {
  if (!S.built || !S.api) return;
  if (S.phase !== 'idle') {
    // Reset cleanly back to full stack on the OLM
    resetStack();
    S.api.banner('🚀 Starship Reset on OLM', 'Full stack ready for launch at Starbase, TX');
    return;
  }
  S.phase = 'countdown';
  S.t = 0;
  S.lastBeep = 99;
  S.rumbleT = 0;
  if (S.launchBtn) S.launchBtn.textContent = '↺ Reset Stack';
  S.api.banner('🚀 T-5 SECONDS TO LAUNCH!', 'Starship & Super Heavy ignition sequence started at Starbase, TX!');
}

function resetStack() {
  S.phase = 'idle';
  S.t = 0;
  if (S.booster) {
    S.booster.visible = true;
    S.booster.position.set(0, OLM_H, 0);
    S.booster.rotation.set(0, 0, 0);
  }
  if (S.ship) {
    S.ship.visible = true;
    S.ship.position.set(0, OLM_H + BOOSTER_H, 0);
    S.ship.rotation.set(0, 0, 0);
  }
  if (S.bPlume) S.bPlume.visible = false;
  if (S.sPlume) S.sPlume.visible = false;
  if (S.deluge) S.deluge.visible = false;
  if (S.padGlow) S.padGlow.visible = false;
  if (S.padLight) S.padLight.intensity = 0;
  if (S.carriage) S.carriage.position.y = 86;
  if (S.armL) S.armL.rotation.y = .36;
  if (S.armR) S.armR.rotation.y = -.36;
  if (S.qdArm) S.qdArm.rotation.y = 0;
  if (S.launchBtn) S.launchBtn.textContent = '🚀 Launch & Catch';
  if (S.statusEl) S.statusEl.textContent = '🚀 STARSHIP ON PAD · READY (PRESS L)';
}

export function build(pk, g, W3, api) {
  const { THREE, std, canvasTex, mulberry, packGround } = api;
  S.api = api;
  S.placeRef = pk.place;
  const Z0 = S.Z0 = packGround(pk, OLM.x, OLM.y);
  const P = (x, y, z = 0) => W3(x, y, Z0 + z);
  const R = mulberry(259972);

  // Materials
  const steelTex = makeSteelTex(canvasTex);
  const shipTex = makeShipHullTex(canvasTex);
  const steelMat = new THREE.MeshStandardMaterial({ map: steelTex, roughness: .26, metalness: .88 });
  const shipMat = new THREE.MeshStandardMaterial({ map: shipTex, roughness: .32, metalness: .72 });
  const towerSteel = std(0x3a424c, .45, .65);
  const darkSteel = std(0x22262c, .5, .6);
  const blackMat = std(0x16181c, .75, .2);
  const concreteMat = std(0xc4beb4, .9, .05);
  const whiteTankMat = std(0xf0f2f4, .38, .12);
  const greyTankMat = std(0x4a525a, .48, .35);
  const darkGlass = new THREE.MeshStandardMaterial({ color: 0x162432, roughness: .15, metalness: .75 });
  const tireMat = std(0x181a1c, .92, .05);

  const root = new THREE.Group();

  // =========================================================================
  // 1. 146-METER MECHAZILLA LAUNCH & CATCH TOWER (OLIT, at TOWER.x, TOWER.y)
  // =========================================================================
  const towerG = new THREE.Group();
  towerG.position.set(...P(TOWER.x, TOWER.y, 0));
  const half = 6.0, bays = 9, bayH = 16.0;
  // Concrete tower pedestal
  const ped = new THREE.Mesh(new THREE.BoxGeometry(16, 4.5, 16), concreteMat);
  ped.position.y = 2.25; towerG.add(ped);
  // 4 massive vertical steel corner columns rising 146 m!
  const colGeo = new THREE.BoxGeometry(1.15, TOWER_H, 1.15);
  for (const cx of [-half, half]) for (const cz of [-half, half]) {
    const c = new THREE.Mesh(colGeo, towerSteel);
    c.position.set(cx, TOWER_H / 2, cz);
    towerG.add(c);
  }
  // 9 stacked structural lattice truss bays (horizontal beams + diagonal X-bracing on all 4 faces!)
  const hBeamX = new THREE.BoxGeometry(half * 2, .55, .55);
  const hBeamZ = new THREE.BoxGeometry(.55, .55, half * 2);
  const diagLen = Math.hypot(half * 2, bayH), diagAng = Math.atan2(bayH, half * 2);
  const diagGeoX = new THREE.BoxGeometry(diagLen, .38, .38);
  const diagGeoZ = new THREE.BoxGeometry(.38, .38, diagLen);
  for (let b = 0; b < bays; b++) {
    const yBase = 2 + b * bayH, yTop = yBase + bayH, yMid = (yBase + yTop) / 2;
    for (const sgn of [-1, 1]) {
      const hx = new THREE.Mesh(hBeamX, towerSteel); hx.position.set(0, yTop, sgn * half); towerG.add(hx);
      const hz = new THREE.Mesh(hBeamZ, towerSteel); hz.position.set(sgn * half, yTop, 0); towerG.add(hz);
      // X-braces on N/S faces
      const dx1 = new THREE.Mesh(diagGeoX, towerSteel); dx1.position.set(0, yMid, sgn * half); dx1.rotation.z = diagAng; towerG.add(dx1);
      const dx2 = new THREE.Mesh(diagGeoX, towerSteel); dx2.position.set(0, yMid, sgn * half); dx2.rotation.z = -diagAng; towerG.add(dx2);
      // X-braces on E/W faces
      const dz1 = new THREE.Mesh(diagGeoZ, towerSteel); dz1.position.set(sgn * half, yMid, 0); dz1.rotation.x = diagAng; towerG.add(dz1);
      const dz2 = new THREE.Mesh(diagGeoZ, towerSteel); dz2.position.set(sgn * half, yMid, 0); dz2.rotation.x = -diagAng; towerG.add(dz2);
    }
  }
  // Tower top crown deck, crane winch housing, lightning mast (156 m) & blinking red FAA beacons!
  const crown = new THREE.Mesh(new THREE.BoxGeometry(13.2, 1.4, 13.2), darkSteel);
  crown.position.y = TOWER_H; towerG.add(crown);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.12, .32, 11, 8), towerSteel);
  mast.position.y = TOWER_H + 5.5; towerG.add(mast);
  S.beacons = [];
  for (const [bx, by, bz] of [[0, TOWER_H + 11.2, 0], [-half, TOWER_H + 1.2, -half], [half, TOWER_H + 1.2, half]]) {
    const bm = new THREE.Mesh(new THREE.SphereGeometry(.55, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2020 }));
    bm.position.set(bx, by, bz); towerG.add(bm); S.beacons.push(bm);
  }
  // Angle from Tower (4, 42) to OLM (24, 34) in Three.js world (dx = +20, dz = -(34 - 42) = +8)
  const padDir = Math.atan2(8, 20); // ~+0.38 rad (toward OLM!)
  const padDist = Math.hypot(20, 8); // ~21.54 m!

  // Animated Mechazilla Carriage + TWO 30-meter Mechanical Chopstick Catch Arms!
  const carriage = new THREE.Group();
  carriage.position.set(0, 86, 0);
  carriage.rotation.y = -padDir;   // +X now points straight from Tower -> OLM center!
  const collar = new THREE.Mesh(new THREE.BoxGeometry(13.8, 9.5, 13.8), darkSteel);
  carriage.add(collar);
  // Two giant articulated truss Catch Arms ("Chopsticks")!
  const makeChopstick = sgn => {
    const piv = new THREE.Group();
    piv.position.set(6.4, 0, sgn * 5.2);
    const armLen = padDist + 6.5;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(armLen, 3.6, 1.45), towerSteel);
    beam.position.set(armLen / 2, 0, 0);
    piv.add(beam);
    // White-painted catch cushion rail along inner edge of each chopstick!
    const rail = new THREE.Mesh(new THREE.BoxGeometry(armLen - 4, 1.1, .55), whiteTankMat);
    rail.position.set(armLen / 2 + 1, 1.4, -sgn * .85);
    piv.add(rail);
    piv.rotation.y = sgn * .36; // resting open around Starship
    return piv;
  };
  S.armL = makeChopstick(1);
  S.armR = makeChopstick(-1);
  carriage.add(S.armL, S.armR);
  towerG.add(carriage);
  S.carriage = carriage;

  // Ship Quick-Disconnect (QD) Umbilical Swing Arm at y = 52 m
  const qd = new THREE.Group();
  qd.position.set(Math.cos(padDir) * 6.2, 52, Math.sin(padDir) * 6.2);
  qd.rotation.y = -padDir;
  const qdBeam = new THREE.Mesh(new THREE.BoxGeometry(15.5, 2.2, 2.4), darkSteel);
  qdBeam.position.set(7.75, 0, 0); qd.add(qdBeam);
  towerG.add(qd);
  S.qdArm = qd;
  root.add(towerG);

  // =========================================================================
  // 2. ORBITAL LAUNCH MOUNT (OLM, at OLM.x, OLM.y) + FULL-STACK 121m STARSHIP
  // =========================================================================
  const padG = new THREE.Group();
  padG.position.set(...P(OLM.x, OLM.y, 0));
  // Concrete launch pad deck & blast-wall berm
  const apron = new THREE.Mesh(new THREE.CylinderGeometry(36, 38, .35, 32), concreteMat);
  apron.position.y = .15; padG.add(apron);
  // 6 colossal concrete/steel OLM legs supporting the circular 22 m tall launch ring table!
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + .25;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 2.15, OLM_H, 10), darkSteel);
    leg.position.set(Math.cos(a) * 9.8, OLM_H / 2, Math.sin(a) * 9.8);
    padG.add(leg);
  }
  // Massive circular steel OLM ring deck (outer R = 11.8 m, inner flame hole R = 5.4 m)
  const ringShape = new THREE.Shape();
  ringShape.absarc(0, 0, 11.8, 0, Math.PI * 2, false);
  const ringHole = new THREE.Path();
  ringHole.absarc(0, 0, 5.4, 0, Math.PI * 2, true);
  ringShape.holes.push(ringHole);
  const ringGeo = new THREE.ExtrudeGeometry(ringShape, { depth: 3.4, bevelEnabled: false });
  ringGeo.rotateX(-Math.PI / 2);
  const ringDeck = new THREE.Mesh(ringGeo, darkSteel);
  ringDeck.position.y = OLM_H - 3.4; padG.add(ringDeck);
  // Steel water-cooled flame deflector plate beneath OLM
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 12.2, 1.4, 24), towerSteel);
  plate.position.y = .7; padG.add(plate);

  // Super Heavy Booster (71 m) + Raptor 33-engine Exhaust Plume
  const booster = buildSuperHeavy(THREE, steelMat, darkSteel, blackMat);
  booster.position.y = OLM_H;
  const bPlume = buildExhaustPlume(THREE, 6.2, 62, 0xffffff, 0xffd266, 0xff5a1f);
  bPlume.position.y = -1.2;
  booster.add(bPlume);
  padG.add(booster);
  S.booster = booster;
  S.bPlume = bPlume;

  // Starship Upper Stage (50 m) sitting atop Super Heavy at OLM_H + BOOSTER_H = 93 m (tip at 143 m!)
  const ship = buildStarshipUpper(THREE, shipMat, blackMat, darkSteel);
  ship.position.y = OLM_H + BOOSTER_H;
  const sPlume = buildExhaustPlume(THREE, 3.8, 36, 0xe8fbff, 0x5ce1ff, 0x3b82f6);
  sPlume.position.y = -1.2;
  ship.add(sPlume);
  padG.add(ship);
  S.ship = ship;
  S.sPlume = sPlume;

  // Water deluge & rocket exhaust steam cloud cluster billowing low & wide out from under OLM legs!
  const deluge = new THREE.Group();
  const steamMat = new THREE.MeshBasicMaterial({ color: 0xffeed8, transparent: true, opacity: .34, depthWrite: false });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, rad = 9 + (i % 3) * 8.5;
    const sp = new THREE.Mesh(new THREE.SphereGeometry(4.2 + (i % 4) * 1.4, 12, 10), steamMat);
    sp.scale.set(1.5, .58, 1.5);
    sp.position.set(Math.cos(a) * rad, 2.2 + (i % 3) * 1.4, Math.sin(a) * rad);
    deluge.add(sp);
  }
  deluge.visible = false;
  padG.add(deluge);
  S.deluge = deluge;

  // Dynamic blazing Raptor exhaust PointLight (illuminates Starship hull, Mechazilla steel & tank farm during liftoff & catch!)
  const padLight = new THREE.PointLight(0xff9a38, 0, 320, 1.4);
  padLight.position.set(0, 14, 0);
  padG.add(padLight);
  S.padLight = padLight;

  // Blinding launch ignition ground-glow ring
  const padGlow = new THREE.Mesh(
    new THREE.CircleGeometry(46, 32),
    new THREE.MeshBasicMaterial({ color: 0xffa838, transparent: true, opacity: .65, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  padGlow.rotation.x = -Math.PI / 2; padGlow.position.y = .45; padGlow.visible = false;
  padG.add(padGlow);
  S.padGlow = padGlow;

  // Bright stadium floodlight poles ringing the pad (illuminating Starship dramatically at night/sunset!)
  for (const [fx, fy] of [[-26, -12], [28, -14], [32, 24], [-22, 28]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.22, .35, 22, 8), darkSteel);
    pole.position.set(fx, 11, -fy); padG.add(pole);
    const head = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, .6), new THREE.MeshBasicMaterial({ color: 0xfff8e2 }));
    head.position.set(fx, 22.2, -fy); head.lookAt(0, 65, 0); padG.add(head);
  }
  root.add(padG);

  // =========================================================================
  // 3. ORBITAL CRYOGENIC TANK FARM (sb_real_pad1.jpg & sb_real_pad3.jpg)
  // =========================================================================
  const farmG = new THREE.Group();
  farmG.position.set(...P(-40, 46, 0));
  // 4 tall white vertical LOX/CH4 silos + 3 dark-charcoal subcooler tanks (exact match to sb_real_pad1.jpg!)
  const vTanks = [
    [-12, -6, 3.6, 22, whiteTankMat], [-4, -8, 3.6, 22, whiteTankMat],
    [4, -6, 3.6, 24, whiteTankMat], [-10, 5, 3.4, 20, whiteTankMat],
    [12, -2, 2.2, 25, greyTankMat], [16, -6, 2.8, 17, greyTankMat], [21, -7, 2.8, 17, greyTankMat],
  ];
  for (const [tx, ty, tr, th, tm] of vTanks) {
    const cy = new THREE.Mesh(new THREE.CylinderGeometry(tr, tr, th, 16), tm);
    cy.position.set(tx, th / 2, -ty); farmG.add(cy);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(tr, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), tm);
    dome.position.set(tx, th, -ty); farmG.add(dome);
  }
  // 4 huge horizontal white cryogenic bullet tanks
  for (let i = 0; i < 4; i++) {
    const bt = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 18, 14), whiteTankMat);
    bt.rotation.z = Math.PI / 2;
    bt.position.set(-16 + (i % 2) * 20, 3.2, 12 + Math.floor(i / 2) * 6.5);
    farmG.add(bt);
  }
  // Animated rising white cryo-vent steam puffs from the tank farm!
  S.ventPuffs = [];
  const ventMat = new THREE.MeshBasicMaterial({ color: 0xf0f7ff, transparent: true, opacity: .45, depthWrite: false });
  for (let i = 0; i < 10; i++) {
    const vp = new THREE.Mesh(new THREE.SphereGeometry(2.2, 8, 6), ventMat.clone());
    const baseX = (i % 2 ? 12 : -4), baseZ = (i % 2 ? 2 : 8);
    vp.userData = { baseX, baseZ, ph: i * .1 };
    farmG.add(vp);
    S.ventPuffs.push(vp);
  }
  root.add(farmG);

  // =========================================================================
  // 4. LR 11000 CRAWLER CRANE (sb_real_pad1.jpg)
  // =========================================================================
  const craneG = new THREE.Group();
  craneG.position.set(...P(-20, 74, 0));
  const cBase = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.2, 7.5), new THREE.MeshStandardMaterial({ color: 0x263240, roughness: .5 }));
  cBase.position.y = 2.1; craneG.add(cBase);
  const boom = new THREE.Mesh(new THREE.BoxGeometry(2.2, 112, 2.2), darkSteel);
  boom.position.set(16, 54, 0); boom.rotation.z = -.28; craneG.add(boom);
  const jib = new THREE.Mesh(new THREE.BoxGeometry(1.4, 34, 1.4), darkSteel);
  jib.position.set(39, 102, 0); jib.rotation.z = -.65; craneG.add(jib);
  root.add(craneG);

  // =========================================================================
  // 5. ICONIC 'S T A R B A S E' MONUMENT WALL + CYBERTRUCK ONLY PARKING (sb_real_sign.jpg!)
  // =========================================================================
  const signG = new THREE.Group();
  signG.position.set(...P(-136, -74, 0));
  signG.rotation.y = .26;   // angled parallel to Highway 4 facing the viewing plaza!
  // 34 m wide matte-black Starbase monument wall
  const mWall = new THREE.Mesh(new THREE.BoxGeometry(34, 4.6, 1.2), blackMat);
  mWall.position.y = 2.3; signG.add(mWall);
  // Giant illuminated 3D stainless-steel 'S  T  A  R  B  A  S  E' sign face!
  const sbTex = canvasTex(1024, 160, (x, w, h) => {
    x.fillStyle = '#0d0f12'; x.fillRect(0, 0, w, h);
    x.shadowColor = '#d8f3ff'; x.shadowBlur = 16;
    x.fillStyle = '#f4f7fa';
    x.font = '900 104px "Helvetica Neue", Arial, sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const letters = 'STARBASE'.split('');
    letters.forEach((ch, idx) => x.fillText(ch, 86 + idx * 122, h / 2 + 6));
  }, false);
  const sbFront = new THREE.Mesh(new THREE.PlaneGeometry(33.2, 4.1), new THREE.MeshBasicMaterial({ map: sbTex }));
  sbFront.position.set(0, 2.35, .64); signG.add(sbFront);
  // Concrete parking pad + white stall lines + 'CYBERTRUCK ONLY' stencil + 3 gleaming Cybertrucks!
  const parkPad = new THREE.Mesh(new THREE.PlaneGeometry(36, 14), concreteMat);
  parkPad.rotation.x = -Math.PI / 2; parkPad.position.set(0, .06, 8); signG.add(parkPad);
  for (let i = -3; i <= 3; i++) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(.14, 6.2), whiteTankMat);
    line.rotation.x = -Math.PI / 2; line.position.set(i * 4.4, .08, 4.4); signG.add(line);
  }
  const ctStallTex = canvasTex(256, 96, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.fillStyle = 'rgba(248,250,252,.88)'; x.font = '900 28px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('CYBERTRUCK', w / 2, 36); x.fillText('ONLY', w / 2, 72);
  }, false);
  for (const cx of [-6.6, -2.2, 2.2, 6.6]) {
    const st = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.2), new THREE.MeshBasicMaterial({ map: ctStallTex, transparent: true }));
    st.rotation.x = -Math.PI / 2; st.position.set(cx, .09, 7.2); signG.add(st);
  }
  // Park 3 gleaming angular stainless-steel Cybertrucks in front of the STARBASE sign!
  for (const [cx, cz, ry] of [[-6.6, 4.2, Math.PI / 2], [2.2, 4.2, Math.PI / 2], [11.0, 4.4, Math.PI / 2 - .12]]) {
    const ct = buildCybertruck(THREE, steelMat, darkGlass, tireMat);
    ct.position.set(cx, .06, cz); ct.rotation.y = ry; signG.add(ct);
  }
  root.add(signG);

  // =========================================================================
  // 6. GATE A3 ROCKET GARDEN (Walk right up to a 1:1 50m Starship! sb_real_pad2.jpg)
  // =========================================================================
  const gardenG = new THREE.Group();
  gardenG.position.set(...P(-174, -46, 0));
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.6, 4.8, 12), darkSteel);
  stand.position.y = 2.4; gardenG.add(stand);
  const displayShip = buildStarshipUpper(THREE, shipMat, blackMat, darkSteel);
  displayShip.position.y = 4.8;
  displayShip.rotation.y = 2.2;   // show gleaming stainless + black heat-shield tile split!
  gardenG.add(displayShip);
  // Iconic black 'GATE A3' SpaceX sign right beside the Rocket Garden!
  const gateTex = canvasTex(192, 256, (x, w, h) => {
    x.fillStyle = '#14171c'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = '#ffffff'; x.font = '800 30px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('GATE', w / 2, 68);
    x.font = '900 84px Arial, sans-serif'; x.fillText('A3', w / 2, 158);
    x.font = '700 18px Arial, sans-serif'; x.fillText('STARBASE · TX', w / 2, 214);
  }, false);
  const gPost = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.4, 8), darkSteel);
  gPost.position.set(-7.5, 1.2, 8.5); gardenG.add(gPost);
  const gSign = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.45), new THREE.MeshBasicMaterial({ map: gateTex, side: THREE.DoubleSide }));
  gSign.position.set(-7.5, 2.1, 8.5); gSign.rotation.y = -.55; gardenG.add(gSign);
  root.add(gardenG);

  // =========================================================================
  // 7. MEGABAY 1 & 2 + STARFACTORY SKYLINE (81 m high-bays in background! sb_real_sign.jpg)
  // =========================================================================
  const megaG = new THREE.Group();
  megaG.position.set(...P(-260, -135, 0));
  for (const [mx, mz, mw, mh, md] of [[0, 0, 42, 81, 42], [-56, 12, 42, 81, 42], [68, 22, 92, 28, 65]]) {
    const mb = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, md), blackMat);
    mb.position.set(mx, mh / 2, mz); megaG.add(mb);
    if (mh > 50) {
      // Iconic top observation glass ribbon windows on MegaBay 1 & 2!
      const gl = new THREE.Mesh(new THREE.BoxGeometry(mw + .4, 6.5, md + .4), darkGlass);
      gl.position.set(mx, mh - 7, mz); megaG.add(gl);
    }
  }
  root.add(megaG);

  // =========================================================================
  // 8. BOCA CHICA SAND DUNES COASTAL SCRUB BRUSH (sb_real_pad3.jpg)
  // =========================================================================
  const scrubCols = [0x4c5434, 0x5c5838, 0x3f4c2c, 0x6c6240];
  const scrubMats = scrubCols.map(c => std(c, .95, 0));
  const scrubGeo = new THREE.DodecahedronGeometry(1.0, 0);
  for (let i = 0; i < 120; i++) {
    const sx = -220 + R() * 430, sy = -220 + R() * 440;
    // Keep Highway 4, Viewing Plaza, and Pad concrete apron clear!
    if (sx > -72 && sx < 82 && sy > -16 && sy < 115) continue;
    if (sx > -148 && sx < -58 && sy > -102 && sy < -42) continue;
    if (Math.abs(sy - (-68 + (sx + 40) * 0.25)) < 16) continue;
    const sh = packGround(pk, sx, sy);
    if (sh < 1.1) continue;
    const m = new THREE.Mesh(scrubGeo, scrubMats[i % scrubMats.length]);
    const sc = .65 + R() * 1.45;
    m.scale.set(sc * 1.35, sc * .52, sc * 1.25);
    m.position.set(...W3(sx, sy, sh + sc * .22));
    root.add(m);
  }

  g.add(root);
  S.built = true;
  mountHud(api);
}

export function step(dt, api) {
  if (!S.built) return;
  const inStarbase = api.player?.placeId === 'starbase' && api.player?.mode === 'ocean';
  if (S.hud) S.hud.style.display = inStarbase ? 'flex' : 'none';
  if (!inStarbase) { S.wasInStarbase = false; return; }
  if (!S.wasInStarbase) {
    S.wasInStarbase = true;
    S.spotMode = 'pad';
    if (S.spotBtn) S.spotBtn.textContent = '📍 Sign';
    // Step 7 m forward clear of the teleport booth trigger so the hero vista has zero overlay pills!
    if (S.placeRef && Math.hypot((api.player.x ?? 0) + 128, (api.player.y ?? 0) + 118) < 4.5) {
      api.teleportLocal(S.placeRef, -123, -112, -0.78);
    }
    // Gently frame the entire 146 m Mechazilla tower + 121 m full-stack Starship from Highway 4 on arrival!
    api.setCamPitch?.(-0.26);
  }

  const tNow = api.time || 0;
  // Blinking red FAA aviation beacons atop 146 m Mechazilla
  const blinkOn = Math.sin(tNow * 3.8) > 0;
  for (const b of S.beacons) b.visible = blinkOn;

  // Continuous white cryo-venting steam rising from the Orbital Tank Farm!
  for (const vp of S.ventPuffs) {
    const u = (tNow * .18 + vp.userData.ph) % 1;
    vp.position.set(vp.userData.baseX + u * 9.5, 19 + u * 16, vp.userData.baseZ + Math.sin(u * 5 + vp.userData.ph * 8) * 2.2);
    const sc = 0.7 + u * 2.6;
    vp.scale.set(sc, sc * .85, sc);
    vp.material.opacity = u < .2 ? (u / .2) * .45 : (1 - u) * .48;
  }

  if (S.phase === 'idle') return;
  S.t += dt;

  // -------------------------------------------------------------------------
  // 45-SECOND REAL-TIME LAUNCH -> STAGE SEP -> RETURN -> MECHAZILLA CATCH!
  // -------------------------------------------------------------------------
  if (S.phase === 'countdown') {
    const rem = Math.ceil(5 - S.t);
    if (rem !== S.lastBeep && rem >= 1 && rem <= 5) {
      S.lastBeep = rem;
      api.sfx(rem === 1 ? 880 : 520, .14, 'triangle', .06);
      if (S.statusEl) S.statusEl.textContent = `⏱️ T-00:0${rem} · WATER DELUGE ACTIVE`;
    }
    // Swing QD arm clear & erupt massive water-deluge steam cloud under OLM!
    const u = Math.min(1, S.t / 5);
    if (S.qdArm) S.qdArm.rotation.y = u * 1.15;
    if (S.deluge) {
      S.deluge.visible = S.t > 1.8;
      const ds = 0.55 + Math.max(0, S.t - 1.8) * 0.36;
      S.deluge.scale.set(ds, 0.55 + ds * .28, ds);
      S.deluge.rotation.y = tNow * .35;
    }
    if (S.padLight) {
      S.padLight.position.set(0, 12, 0);
      S.padLight.intensity = S.t > 3.8 ? (S.t - 3.8) * 600 : 0;
    }
    if (S.t >= 5) {
      S.phase = 'ascent'; S.t = 0;
      if (S.bPlume) S.bPlume.visible = true;
      if (S.padGlow) S.padGlow.visible = true;
      api.banner('🔥 LIFTOFF OF STARSHIP!', '33 Raptor engines at full thrust · clearing Mechazilla!');
    }
  } else if (S.phase === 'ascent') {
    // 14-second dramatic liftoff from OLM (z = 22 m -> 620 m) with realistic slow gravity turn!
    const u = Math.min(1, S.t / 14.0);
    const alt = OLM_H + 595 * u * u * (0.4 + 0.6 * u);
    const tilt = Math.max(0, (u - 0.35) / 0.65) * 0.16;
    const driftX = Math.max(0, u - 0.35) * 38;
    S.booster.position.set(driftX, alt, 0);
    S.booster.rotation.z = -tilt;
    S.ship.position.set(driftX + Math.sin(tilt) * BOOSTER_H, alt + Math.cos(tilt) * BOOSTER_H, 0);
    S.ship.rotation.z = -tilt;
    // Flickering Mach-diamond Raptor plume & pad floodlight glow
    const flick = 0.92 + Math.sin(tNow * 42) * .12;
    S.bPlume.scale.set(flick, 0.85 + Math.min(0.65, S.t * .12) * flick, flick);
    if (S.deluge) {
      S.deluge.visible = S.t < 7.5;
      const ds = 1.65 + S.t * .26;
      S.deluge.scale.set(ds, 0.95 + S.t * .12, ds);
    }
    if (S.padGlow) {
      S.padGlow.visible = S.t < 9;
      S.padGlow.material.opacity = Math.max(0, .72 * (1 - S.t / 9)) * flick;
    }
    if (S.padLight) {
      S.padLight.position.set(driftX, Math.max(12, alt - 16), 0);
      S.padLight.intensity = Math.max(0, 2200 * (1 - u * .7)) * flick;
    }
    if ((S.rumbleT -= dt) <= 0 && S.t < 11) {
      S.rumbleT = .28;
      api.sfx(55 + Math.random() * 28, .35, 'sawtooth', .045 * Math.max(.2, 1 - u));
    }
    if (S.statusEl) S.statusEl.textContent = `🔥 T+00:${String(Math.floor(S.t)).padStart(2, '0')} · ALT ${Math.round(alt)} m · 33 RAPTORS`;
    if (S.t >= 14.0) {
      S.phase = 'sep'; S.t = 0;
      if (S.sPlume) S.sPlume.visible = true;
      api.banner('✨ HOT-STAGING SEPARATION!', 'Starship on to orbit · Super Heavy boosting back to Mechazilla!');
    }
  } else if (S.phase === 'sep') {
    // 4-second dramatic hot-staging: Starship streaks away into space while Super Heavy cuts engines & prepares descent
    const u = Math.min(1, S.t / 4.0);
    S.ship.position.y += dt * (110 + u * 240);
    S.ship.position.x += dt * 42;
    S.bPlume.visible = S.t < 1.2;
    S.booster.position.y += dt * (28 * (1 - u));
    if (S.statusEl) S.statusEl.textContent = `🛰️ STAGE SEP · SUPER HEAVY RETURNING TO STARBASE`;
    if (S.t >= 4.0) {
      S.phase = 'return'; S.t = 0;
      S.ship.visible = false;
      S.sPlume.visible = false;
      // Open Mechazilla chopsticks wide & raise carriage to catch altitude (112 m)!
      if (S.carriage) S.carriage.position.y = 112;
      if (S.armL) S.armL.rotation.y = .48;
      if (S.armR) S.armR.rotation.y = -.48;
    }
  } else if (S.phase === 'return') {
    // 11-second supersonic return -> 3-Raptor landing burn -> precision hover right between Mechazilla's chopsticks!
    const u = Math.min(1, S.t / 11.0);
    const ease = 1 - Math.pow(1 - u, 3);
    const catchBaseY = 49.0; // catch pins at y + 63 = 112 m (aligned right with Mechazilla carriage at 112 m!)
    const startY = 460.0;
    const alt = startY + (catchBaseY - startY) * ease;
    const driftX = (1 - ease) * 42;
    const tilt = (1 - ease) * 0.24;
    S.booster.position.set(driftX, alt, 0);
    S.booster.rotation.z = -tilt;
    // Ignite 3-engine Raptor landing burn for the final 65% of descent!
    const burning = u > 0.30;
    S.bPlume.visible = burning;
    if (burning) {
      const flick = .85 + Math.sin(tNow * 48) * .12;
      S.bPlume.scale.set(.48 * flick, .58 * flick, .48 * flick);
      if (S.padLight) {
        S.padLight.position.set(driftX, Math.max(20, alt - 12), 0);
        S.padLight.intensity = 1200 * flick;
      }
      if ((S.rumbleT -= dt) <= 0) {
        S.rumbleT = .24;
        api.sfx(68 + Math.random() * 25, .28, 'sawtooth', .035);
      }
    } else if (S.padLight) {
      S.padLight.intensity = 0;
    }
    // Slowly begin closing chopsticks as Super Heavy slides straight between the arms!
    if (u > 0.72) {
      const cu = (u - 0.72) / 0.28;
      if (S.armL) S.armL.rotation.y = .48 - cu * .22;
      if (S.armR) S.armR.rotation.y = -.48 + cu * .22;
    }
    if (S.statusEl) S.statusEl.textContent = burning ? `🔥 LANDING BURN · ALT ${Math.round(alt)} m · APPROACHING CHOPSTICKS` : `⬇️ SUPER HEAVY DESCENT · ALT ${Math.round(alt)} m`;
    if (S.t >= 11.0) {
      S.phase = 'catch'; S.t = 0;
      S.booster.position.set(0, 49.0, 0);
      S.booster.rotation.set(0, 0, 0);
      S.bPlume.visible = false;
      if (S.padLight) S.padLight.intensity = 0;
      [523, 659, 784, 1046, 1318].forEach((f, i) => api.sfx(f, .16, 'triangle', .06, i * .07));
      api.banner('🥢 BOOSTER CAUGHT!', 'Mechazilla caught Super Heavy mid-air at Starbase, TX!');
    }
  } else if (S.phase === 'catch') {
    // 4-second triumphant Chopstick clamp & hold!
    const u = Math.min(1, S.t / 1.2);
    if (S.armL) S.armL.rotation.y = .26 - u * .12;
    if (S.armR) S.armR.rotation.y = -.26 + u * .12;
    if (S.statusEl) S.statusEl.textContent = `🥢 BOOSTER CAUGHT BY MECHAZILLA!`;
    if (S.t >= 4.2) {
      S.phase = 'lower'; S.t = 0;
    }
  } else if (S.phase === 'lower') {
    // 5-second smooth lowering back down onto the Orbital Launch Mount!
    const u = Math.min(1, S.t / 5.0);
    const ease = u * u * (3 - 2 * u);
    const alt = 49.0 + (OLM_H - 49.0) * ease;
    S.booster.position.set(0, alt, 0);
    if (S.carriage) S.carriage.position.y = 112 + (85 - 112) * ease;
    if (S.statusEl) S.statusEl.textContent = `🏗️ LOWERING SUPER HEAVY ONTO LAUNCH MOUNT…`;
    if (S.t >= 5.0) {
      resetStack();
      api.banner('🚀 Ready for Next Flight!', 'Super Heavy back on the OLM & re-stacked at Starbase, TX.');
    }
  }
}
