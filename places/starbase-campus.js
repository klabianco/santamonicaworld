// Starbase Campus & Launch Pads Module (Iterations 4, 5, 6, 9, 11, 13, 14):
// Grounded directly in 2026 Airbus/Maxar satellite, April 2025 Street View, sb_real_pad1.jpg, & sb_real_sign.jpg!

import { makeCloudSpriteTex } from './starbase-env.js?v=3';
import {
  buildPads,
  TOWER_A,
  OLM_A,
  TOWER_B,
  OLM_B,
  OLM_H,
  BOOSTER_H,
  SHIP_H,
  TOWER_H,
  PAD_DIR_A,
  ARM_OPEN,
  ARM_CLOSED,
  CATCH_PIN_OFFSET,
} from './starbase-pads.js?v=3';
import {
  buildSuperHeavy,
  buildStarshipUpper,
  buildStarhopper,
  buildParkedSedan,
  buildLatticeCrane,
  buildCybertruck,
  buildLoxSemiTruck,
  buildCrewPickup,
  buildSpmtTransporter,
  buildOptimusBot,
  buildRaptor3Display,
} from './starbase-vehicles.js?v=3';

export {
  TOWER_A,
  OLM_A,
  TOWER_B,
  OLM_B,
  OLM_H,
  BOOSTER_H,
  SHIP_H,
  TOWER_H,
  PAD_DIR_A,
  ARM_OPEN,
  ARM_CLOSED,
  CATCH_PIN_OFFSET,
};
export const LAUNCH_CTRL = { x: -196, y: -102, ry: .26 }; // Real walk-in SpaceX Launch Control Center at the Starfactory Production Complex!

export function buildCampus(pk, root, W3, api, mats, Z0) {
  const { THREE, std, canvasTex, packGround } = api;
  const P = (x, y, z = 0) => W3(x, y, Z0 + z);
  const cloudTex = makeCloudSpriteTex(canvasTex);

  // Build Orbital Launch Pads A & B + 2026 Cryogenic Tank Farm + LR 11000 Pad Crane (dedicated starbase-pads.js module!)
  const pads = buildPads(pk, root, W3, api, mats, Z0, cloudTex);

  // Red-and-white Mack LOX semi tanker + 2 white SpaceX crew pickups + orange cones + SPMT transporter!
  const semi = buildLoxSemiTruck(THREE, mats.redMat, mats.whiteTankMat, mats.darkGlass, mats.tireMat, mats.steelMat);
  semi.position.set(...P(-53, -41, 0)); semi.rotation.y = .22; root.add(semi);
  const pk1 = buildCrewPickup(THREE, mats.whiteTankMat, mats.darkGlass, mats.tireMat);
  pk1.position.set(...P(-28, -42, 0)); pk1.rotation.y = -.35; root.add(pk1);
  const pk2 = buildCrewPickup(THREE, mats.whiteTankMat, mats.darkGlass, mats.tireMat);
  pk2.position.set(...P(-21, -40, 0)); pk2.rotation.y = .15; root.add(pk2);
  const coneGeo = new THREE.ConeGeometry(.24, .72, 8);
  for (const [cx, cy] of [[-41, -50], [-36, -49], [-24, -46], [-18, -45]]) {
    const cn = new THREE.Mesh(coneGeo, mats.orangeMat); cn.position.set(...P(cx, cy, .36)); root.add(cn);
  }
  const spmt = buildSpmtTransporter(THREE, mats.yellowMat, mats.darkSteel, mats.steelMat, mats.tireMat);
  spmt.position.set(...P(-104, -22, 0)); spmt.rotation.y = .25; root.add(spmt);

  // Shared procedural helpers & materials for 1:1 Starbase campus architectural upgrades
  const agaveMats = [std(0x456e5f, .78, .05), std(0x5b8572, .76, .05), std(0x34574a, .82, .04)];
  const mulchMat = std(0x574e43, .95, .02);
  const aluminumMat = std(0xbcc6d0, .35, .78);
  const silverTrimMat = std(0xc8d1da, .36, .74);
  const meshChairMat = std(0x1b1f26, .84, .18);
  const warmBulbMat = new THREE.MeshBasicMaterial({ color: 0xffdfa0 });
  const redBeaconMat = new THREE.MeshBasicMaterial({ color: 0xff2626 });
  const redBeaconHaloMat = new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: .45, depthWrite: false, blending: THREE.AdditiveBlending });
  const bladeGeo = new THREE.ConeGeometry(.09, .95, 5);
  bladeGeo.translate(0, .475, 0);

  const buildAgavePlant = (sc = 1, hasStalk = false) => {
    const g = new THREE.Group();
    const rings = [
      { n: 8, tilt: 1.08, s: .92, m: agaveMats[2] },
      { n: 7, tilt: .72, s: 1.0, m: agaveMats[0] },
      { n: 5, tilt: .38, s: .82, m: agaveMats[1] },
    ];
    for (let r = 0; r < rings.length; r++) {
      const rg = rings[r];
      for (let i = 0; i < rg.n; i++) {
        const a = (i / rg.n) * Math.PI * 2 + r * .45;
        const b = new THREE.Mesh(bladeGeo, rg.m);
        b.rotation.order = 'YXZ';
        b.rotation.y = a;
        b.rotation.x = rg.tilt;
        b.scale.set(sc * rg.s * 1.15, sc * rg.s, sc * rg.s * .45);
        g.add(b);
      }
    }
    if (hasStalk) {
      const stk = new THREE.Mesh(new THREE.CylinderGeometry(.025 * sc, .045 * sc, 1.85 * sc, 6), agaveMats[1]);
      stk.position.y = .92 * sc; g.add(stk);
      const bloomMat = std(0xf2ead3, .85, .02);
      for (let k = 0; k < 4; k++) {
        const bl = new THREE.Mesh(new THREE.SphereGeometry((.11 - k * .014) * sc, 6, 5), bloomMat);
        bl.position.set(Math.sin(k * 1.8) * .06 * sc, (1.35 + k * .18) * sc, Math.cos(k * 1.8) * .06 * sc);
        g.add(bl);
      }
    }
    return g;
  };

  const buildPlanterBed = (w, d, count = 3) => {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, .52, d), mats.concreteMat);
    base.position.y = .26; g.add(base);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + .16, .10, d + .16), mats.concreteMat);
    rim.position.y = .54; g.add(rim);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(w - .24, .06, d - .24), mulchMat);
    soil.position.y = .57; g.add(soil);
    for (let i = 0; i < count; i++) {
      const u = count === 1 ? 0 : (i / (count - 1) - .5);
      const ag = buildAgavePlant(.78 + (i % 2) * .22, i === Math.floor(count / 2));
      ag.position.set(u * (w - 1.25), .58, ((i % 2) - .5) * Math.min(.55, d * .28));
      g.add(ag);
    }
    return g;
  };

  const buildPlaqueStand = (title, line1, line2, accent = '#38bdf8') => {
    const g = new THREE.Group();
    const pTex = canvasTex(512, 256, (x, w, h) => {
      const gr = x.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, '#dbe2ea'); gr.addColorStop(.5, '#eef3f8'); gr.addColorStop(1, '#c3cdd8');
      x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.fillStyle = '#0c121c'; x.fillRect(10, 10, w - 20, h - 20);
      x.strokeStyle = accent; x.lineWidth = 4; x.strokeRect(16, 16, w - 32, h - 32);
      x.fillStyle = accent; x.fillRect(28, 66, w - 56, 3);
      x.fillStyle = '#f8fafc'; x.font = '900 22px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center';
      x.fillText(title, w / 2, 50);
      x.fillStyle = '#e2e8f0'; x.font = '700 18px "Helvetica Neue", Arial, sans-serif';
      x.fillText(line1, w / 2, 118);
      x.fillStyle = '#94a3b8'; x.font = '700 16px monospace';
      x.fillText(line2, w / 2, 164);
      x.fillStyle = accent; x.font = '800 14px monospace';
      x.fillText('SPACEX  ·  STARBASE, BOCA CHICA, TEXAS', w / 2, 214);
    }, false, 2);
    const flange = new THREE.Mesh(new THREE.BoxGeometry(1.15, .06, .48), mats.darkSteel);
    flange.position.y = .03; g.add(flange);
    for (const sx of [-.42, .42]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(.07, 1.06, .07), mats.darkSteel);
      post.position.set(sx, .55, -.05); post.rotation.x = .12; g.add(post);
    }
    const backing = new THREE.Mesh(new THREE.BoxGeometry(1.66, .88, .07), aluminumMat);
    backing.position.set(0, 1.15, .04); backing.rotation.x = -.42; g.add(backing);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.58, .80), new THREE.MeshBasicMaterial({ map: pTex }));
    face.position.set(0, 1.17, .082); face.rotation.x = -.42; g.add(face);
    return g;
  };

  const makeContainerMat = (baseHex, ribHex, shopLabel) => {
    const tex = canvasTex(512, 128, (x, w, h) => {
      x.fillStyle = baseHex; x.fillRect(0, 0, w, h);
      for (let rx = 8; rx < w - 8; rx += 10) {
        x.fillStyle = 'rgba(0,0,0,.24)'; x.fillRect(rx, 8, 3, h - 16);
        x.fillStyle = 'rgba(255,255,255,.11)'; x.fillRect(rx + 3, 8, 2, h - 16);
      }
      x.fillStyle = ribHex; x.fillRect(0, 0, w, 10); x.fillRect(0, h - 10, w, 10);
      x.fillRect(0, 0, 10, h); x.fillRect(w - 10, 0, 10, h);
      x.fillStyle = 'rgba(248,250,252,.92)';
      x.font = '900 34px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('S P A C E X', w / 2, h * .44);
      x.font = '700 14px monospace';
      x.fillStyle = 'rgba(226,232,240,.85)';
      x.fillText(shopLabel, w / 2, h * .76);
    }, false, 2);
    return new THREE.MeshStandardMaterial({ map: tex, roughness: .58, metalness: .35 });
  };

  const buildControllerChair = () => {
    const c = new THREE.Group();
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .36, 8), mats.darkSteel);
    hub.position.y = .24; c.add(hub);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.BoxGeometry(.035, .035, .30), mats.darkSteel);
      leg.position.set(Math.sin(a) * .14, .06, Math.cos(a) * .14);
      leg.rotation.y = a; c.add(leg);
    }
    const seat = new THREE.Mesh(new THREE.BoxGeometry(.48, .07, .46), meshChairMat);
    seat.position.y = .46; c.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(.44, .58, .05), meshChairMat);
    back.position.set(0, .80, .21); back.rotation.x = .12; c.add(back);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(.47, .05, .06), aluminumMat);
    frame.position.set(0, .74, .24); c.add(frame);
    const head = new THREE.Mesh(new THREE.BoxGeometry(.26, .14, .05), meshChairMat);
    head.position.set(0, 1.16, .24); c.add(head);
    for (const ax of [-.26, .26]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(.045, .04, .30), mats.darkSteel);
      arm.position.set(ax, .64, .02); c.add(arm);
      const post = new THREE.Mesh(new THREE.BoxGeometry(.035, .18, .04), mats.darkSteel);
      post.position.set(ax, .54, .06); c.add(post);
    }
    return c;
  };

  // LEGENDARY 2019 STARHOPPER ("Water towers can fly!") + Steel Display Pedestal, Perimeter Curbing, Plaque & Highway 4 Blast Wall!
  const hopperPad = new THREE.Mesh(new THREE.CylinderGeometry(5.55, 5.75, .24, 24), mats.concreteMat);
  hopperPad.position.set(...P(-6, -34, .12)); root.add(hopperPad);
  const hopperCurb = new THREE.Mesh(new THREE.TorusGeometry(5.52, .16, 8, 28), mats.concreteMat);
  hopperCurb.rotation.x = Math.PI / 2; hopperCurb.position.set(...P(-6, -34, .28)); root.add(hopperCurb);
  const hopperSteelBase = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.9, .30, 18), mats.darkSteel);
  hopperSteelBase.position.set(...P(-6, -34, .28)); root.add(hopperSteelBase);
  const hopper = buildStarhopper(THREE, mats.steelMat, mats.darkSteel, mats.blackMat);
  hopper.position.set(...P(-6, -34, .36));
  root.add(hopper);
  const hopperPlaque = buildPlaqueStand('STARHOPPER · 2019 · FIRST 150M HOP', 'RAPTOR SN6 · AUGUST 27, 2019', '"WATER TOWERS CAN FLY" · BOCA CHICA', '#f59e0b');
  hopperPlaque.position.set(...P(-11.4, -38.6, 0)); hopperPlaque.rotation.y = .24; root.add(hopperPlaque);
  const hwyBlastWall = new THREE.Mesh(new THREE.BoxGeometry(74, 3.4, .9), mats.blackMat);
  hwyBlastWall.position.set(...P(-2, -46, 1.7)); hwyBlastWall.rotation.y = .24; root.add(hwyBlastWall);

  // Real Highway 4 SpaceX Employee Parking Strip (10 parked Tesla Model 3s & Ford F-250 SpaceX crew pickups along the Hwy 4 shoulder!)
  const carCols = [0xf1f5f9, 0x1e293b, 0x94a3b8, 0xb91c1c, 0x1d4ed8, 0x334155];
  const carMats = carCols.map(c => std(c, .32, .48));
  for (let i = 0; i < 10; i++) {
    const cx = -36 + i * 7.8, cy = -77.5 + i * 1.9;
    const ch = packGround(pk, cx, cy);
    const car = i % 3 === 0
      ? buildCrewPickup(THREE, mats.whiteTankMat, mats.darkGlass, mats.tireMat)
      : buildParkedSedan(THREE, carMats[i % carMats.length], mats.darkGlass, mats.tireMat);
    car.position.set(...W3(cx, cy, ch + .02));
    car.rotation.y = .24 + Math.PI / 2;
    root.add(car);
  }

  // =========================================================================
  // 5. ULTRA-ACCURATE 'S T A R B A S E' MONUMENT WALL & PLAZA (Exact Match to sb_real_sign.jpg!)
  // =========================================================================
  const signG = new THREE.Group();
  signG.position.set(...P(-136, -74, 0));
  signG.rotation.y = .26;
  // Matte-black architectural composite wall with crisp vertical/horizontal panel seams
  const signWallTex = canvasTex(512, 128, (x, w, h) => {
    x.fillStyle = '#13161b'; x.fillRect(0, 0, w, h);
    for (let px = 0; px < w; px += 32) {
      x.fillStyle = 'rgba(0,0,0,.42)'; x.fillRect(px, 0, 2, h);
      x.fillStyle = 'rgba(255,255,255,.045)'; x.fillRect(px + 2, 0, 1, h);
    }
    for (let py = 32; py < h; py += 48) {
      x.fillStyle = 'rgba(0,0,0,.38)'; x.fillRect(0, py, w, 2);
      x.fillStyle = 'rgba(255,255,255,.04)'; x.fillRect(0, py + 2, w, 1);
    }
  }, true);
  signWallTex.repeat.set(3, 1);
  const signWallMat = new THREE.MeshStandardMaterial({ map: signWallTex, roughness: .74, metalness: .24 });
  const mWall = new THREE.Mesh(new THREE.BoxGeometry(36, 4.7, 1.3), signWallMat);
  mWall.position.y = 2.35; signG.add(mWall);
  // Concrete architectural coping cap + stepped concrete base curb trim
  const mCoping = new THREE.Mesh(new THREE.BoxGeometry(36.35, .18, 1.52), mats.concreteMat);
  mCoping.position.set(0, 4.76, .04); signG.add(mCoping);
  // Real Sloped Dark-Blue Photovoltaic Solar Panel Array crowning the entire 36 m STARBASE monument wall (exact match to photo 3272!)
  const solarTex = canvasTex(256, 64, (x, w, h) => {
    x.fillStyle = '#0f1f3d'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(148,184,230,.38)'; x.lineWidth = 2;
    for (let sx = 0; sx < w; sx += 16) { x.beginPath(); x.moveTo(sx, 0); x.lineTo(sx, h); x.stroke(); }
    for (let sy = 0; sy < h; sy += 16) { x.beginPath(); x.moveTo(0, sy); x.lineTo(w, sy); x.stroke(); }
  }, true);
  solarTex.repeat.set(8, 1);
  const solarRoof = new THREE.Mesh(new THREE.BoxGeometry(36.4, .18, 2.3), new THREE.MeshStandardMaterial({ map: solarTex, roughness: .22, metalness: .65 }));
  solarRoof.position.set(0, 4.96, .15); solarRoof.rotation.x = .24; signG.add(solarRoof);
  // Sloped concrete base curb running along bottom of wall + recessed reveal base trim
  const curb = new THREE.Mesh(new THREE.BoxGeometry(36.3, .42, 1.52), mats.concreteMat);
  curb.position.set(0, .21, .66); signG.add(curb);
  const curbTrim = new THREE.Mesh(new THREE.BoxGeometry(36.45, .10, 1.60), mats.towerSteel);
  curbTrim.position.set(0, .43, .68); signG.add(curbTrim);

  // Subtle upward LED accent wash gradient texture beneath each 3D silver letter
  const washTex = canvasTex(64, 128, (x, w, h) => {
    const gr = x.createLinearGradient(0, h, 0, 0);
    gr.addColorStop(0, 'rgba(214,242,255,.78)');
    gr.addColorStop(.38, 'rgba(165,222,255,.32)');
    gr.addColorStop(1, 'rgba(120,200,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
  }, false);
  const washMat = new THREE.MeshBasicMaterial({ map: washTex, transparent: true, opacity: .62, depthWrite: false, blending: THREE.AdditiveBlending });
  const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xddf4ff });

  // 8 RAZOR-SHARP 3D FREE-STANDING ILLUMINATED CHANNEL LETTERS ('S T A R B A S E') ON STEEL FEET + LED ACCENT WASH BARS + PAIRS OF VERTICAL LED SCONCE LIGHTS!
  const letters = 'STARBASE'.split('');
  const sconceMat = new THREE.MeshBasicMaterial({ color: 0xf4fcff });
  letters.forEach((ch, idx) => {
    const lx = -14.7 + idx * 4.2;
    const lTex = canvasTex(256, 320, (x, w, h) => {
      x.clearRect(0, 0, w, h);
      x.font = '900 250px "Helvetica Neue", Arial, sans-serif';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.lineWidth = 10; x.strokeStyle = '#9aa5b1';
      x.strokeText(ch, w / 2, h / 2 + 12);
      x.fillStyle = '#f8fafc';
      x.fillText(ch, w / 2, h / 2 + 12);
    }, false, 2);
    // Steel mounting feet sitting on the concrete curb
    for (const fx of [-.55, .55]) {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(.16, .36, .42), mats.darkSteel);
      foot.position.set(lx + fx, .54, .98); signG.add(foot);
    }
    // Upward linear LED accent wash bar & soft uplight gradient beneath every letter!
    const ledHousing = new THREE.Mesh(new THREE.BoxGeometry(2.55, .07, .16), aluminumMat);
    ledHousing.position.set(lx, .49, 1.12); signG.add(ledHousing);
    const ledLens = new THREE.Mesh(new THREE.BoxGeometry(2.42, .025, .09), ledStripMat);
    ledLens.position.set(lx, .53, 1.12); signG.add(ledLens);
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.85), washMat);
    wash.position.set(lx, 1.40, .68); signG.add(wash);
    // Stacked 3D extruded channel layers for real physical depth from angled views!
    for (const lz of [.88, .98, 1.08, 1.16]) {
      const lf = new THREE.Mesh(new THREE.PlaneGeometry(3.15, 3.75), new THREE.MeshBasicMaterial({ map: lTex, transparent: true, alphaTest: .15 }));
      lf.position.set(lx, 2.34, lz); signG.add(lf);
    }
    if (idx < letters.length - 1) {
      const mx = lx + 2.1;
      for (const sx of [-.24, .24]) {
        const sc = new THREE.Mesh(new THREE.BoxGeometry(.09, .40, .14), sconceMat);
        sc.position.set(mx + sx, 2.05, .70); signG.add(sc);
      }
    }
  });

  // Concrete parking apron with expansion-joint grid, wheel stops, 'CYBERTRUCK ONLY' + 'VISITOR' + 'NO PARKING' markings, Planter Beds & Upgraded Guard Booth!
  const lotTex = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#c4beb3'; x.fillRect(0, 0, w, h);
    let sd = 5151; const rn = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    for (let i = 0; i < 900; i++) { const v = 178 + Math.floor(rn() * 34); x.fillStyle = `rgb(${v},${v - 4},${v - 10})`; x.fillRect(rn() * w, rn() * h, 3, 3); }
    x.strokeStyle = 'rgba(72,68,62,.32)'; x.lineWidth = 2;
    for (let p = 0; p < w; p += 64) { x.beginPath(); x.moveTo(p, 0); x.lineTo(p, h); x.stroke(); x.beginPath(); x.moveTo(0, p); x.lineTo(w, p); x.stroke(); }
  }, true);
  lotTex.repeat.set(6, 3);
  const parkPad = new THREE.Mesh(new THREE.PlaneGeometry(40, 15), new THREE.MeshStandardMaterial({ map: lotTex, roughness: .92 }));
  parkPad.rotation.x = -Math.PI / 2; parkPad.position.set(0, .06, 8.5); signG.add(parkPad);
  // Crisp 'NO PARKING' white hatched safety zone on right side of plaza (exact match to sb_real_sign.jpg!)
  const npTex = canvasTex(256, 128, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.strokeStyle = 'rgba(248,250,252,.55)'; x.lineWidth = 5;
    for (let d = -128; d < w + 128; d += 26) {
      x.beginPath(); x.moveTo(d, 8); x.lineTo(d + 96, h - 8); x.stroke();
    }
    x.fillStyle = 'rgba(18,22,28,.72)'; x.fillRect(28, 36, w - 56, 56);
    x.strokeStyle = 'rgba(248,250,252,.94)'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12);
    x.fillStyle = 'rgba(248,250,252,.96)'; x.font = '900 30px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('NO PARKING', w / 2, h / 2 + 11);
  }, false);
  const npBox = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), new THREE.MeshBasicMaterial({ map: npTex, transparent: true }));
  npBox.rotation.x = -Math.PI / 2; npBox.position.set(14.5, .09, 11.4); signG.add(npBox);

  // Coastal concrete planter beds with Texas agave/yucca desert landscaping framing the monument plaza!
  const planterW = buildPlanterBed(4.6, 2.4, 3);
  planterW.position.set(-16.8, .06, 3.2); signG.add(planterW);
  const planterE = buildPlanterBed(4.4, 2.4, 3);
  planterE.position.set(16.8, .06, 3.2); signG.add(planterE);
  const planterEnd = buildPlanterBed(3.2, 1.6, 2);
  planterEnd.position.set(-20.6, .06, .6); signG.add(planterEnd);

  // Upgraded SpaceX Security Guard Booth (cantilevered overhang, tinted wrap-around glass, lit interior desk/monitors, mini-split AC, yellow bollards & striped barrier arm!)
  const guardG = new THREE.Group();
  guardG.position.set(22.5, 0, 1.5);
  const gPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.8, .16, 3.2), mats.concreteMat);
  gPlinth.position.y = .08; guardG.add(gPlinth);
  const gLower = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.24, 2.6), mats.blackMat);
  gLower.position.y = .78; guardG.add(gLower);
  const gUpper = new THREE.Mesh(new THREE.BoxGeometry(3.2, .42, 2.6), mats.blackMat);
  gUpper.position.y = 2.75; guardG.add(gUpper);
  // Corner brushed-steel mullions around wrap-around tinted windows
  for (const cx of [-1.56, 1.56]) {
    for (const cz of [-1.26, 1.26]) {
      const mul = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.22, .12), mats.towerSteel);
      mul.position.set(cx, 1.98, cz); guardG.add(mul);
    }
  }
  const gTintedGlass = new THREE.MeshStandardMaterial({ color: 0x102030, roughness: .12, metalness: .72, transparent: true, opacity: .54 });
  const gGlass = new THREE.Mesh(new THREE.BoxGeometry(3.16, 1.18, 2.56), gTintedGlass);
  gGlass.position.y = 1.98; guardG.add(gGlass);
  // Visible interior security desk, glowing CCTV telemetry monitors & warm ceiling light panel
  const gDesk = new THREE.Mesh(new THREE.BoxGeometry(2.3, .76, .72), mats.darkSteel);
  gDesk.position.set(0, 1.02, .48); guardG.add(gDesk);
  const gMonTex = canvasTex(128, 64, (x, w, h) => {
    x.fillStyle = '#061524'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#38bdf8'; x.lineWidth = 3; x.strokeRect(3, 3, w - 6, h - 6);
    x.fillStyle = '#22d3ee'; x.fillRect(10, 12, 48, 20); x.fillRect(66, 12, 50, 20);
    x.fillStyle = '#4ade80'; x.fillRect(10, 40, 106, 12);
  }, false);
  const gMonMat = new THREE.MeshBasicMaterial({ map: gMonTex });
  for (const mx of [-.48, .48]) {
    const gm = new THREE.Mesh(new THREE.BoxGeometry(.64, .38, .05), gMonMat);
    gm.position.set(mx, 1.62, .56); gm.rotation.x = -.12; guardG.add(gm);
  }
  const gCeilGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.5), new THREE.MeshBasicMaterial({ color: 0xffe8c2, side: THREE.DoubleSide }));
  gCeilGlow.rotation.x = Math.PI / 2; gCeilGlow.position.set(0, 2.52, 0); guardG.add(gCeilGlow);
  // Cantilevered shade roof overhang with silver fascia coping + under-canopy downlights
  const gCanopy = new THREE.Mesh(new THREE.BoxGeometry(5.5, .24, 4.7), mats.blackMat);
  gCanopy.position.set(.35, 3.06, .35); guardG.add(gCanopy);
  const gCanopyTrim = new THREE.Mesh(new THREE.BoxGeometry(5.62, .08, 4.82), aluminumMat);
  gCanopyTrim.position.set(.35, 3.20, .35); guardG.add(gCanopyTrim);
  for (const sx of [-1.2, 1.6]) {
    const soffit = new THREE.Mesh(new THREE.BoxGeometry(1.1, .03, .16), warmBulbMat);
    soffit.position.set(sx, 2.93, 1.75); guardG.add(soffit);
  }
  // Wall-mounted mini-split AC unit + fan grille + refrigerant conduit on east wall
  const acUnit = new THREE.Mesh(new THREE.BoxGeometry(.34, .66, .88), mats.whiteTankMat);
  acUnit.position.set(1.78, 1.15, -.45); guardG.add(acUnit);
  const acGrille = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .05, 12), mats.darkSteel);
  acGrille.rotation.z = Math.PI / 2; acGrille.position.set(1.96, 1.15, -.38); guardG.add(acGrille);
  const acConduit = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1.1, 6), mats.towerSteel);
  acConduit.position.set(1.68, .62, -.82); guardG.add(acConduit);
  // Yellow safety bollards protecting the guard booth corners
  for (const [bx, bz] of [[-1.95, 1.85], [1.95, 1.85], [-1.95, -1.55], [1.95, -1.55]]) {
    const bol = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 1.05, 10), mats.yellowMat);
    bol.position.set(bx, .525, bz); guardG.add(bol);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(.096, .096, .14, 10), mats.blackMat);
    band.position.set(bx, .82, bz); guardG.add(band);
  }
  // Striped mechanical security barrier arm & gate housing pedestal on east lane
  const barBox = new THREE.Mesh(new THREE.BoxGeometry(.52, 1.18, .48), mats.yellowMat);
  barBox.position.set(2.6, .59, 1.2); guardG.add(barBox);
  const barCap = new THREE.Mesh(new THREE.BoxGeometry(.56, .16, .52), mats.darkSteel);
  barCap.position.set(2.6, 1.22, 1.2); guardG.add(barCap);
  const barBeacon = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, .12, 10), new THREE.MeshBasicMaterial({ color: 0xffaa00 }));
  barBeacon.position.set(2.6, 1.36, 1.2); guardG.add(barBeacon);
  const barStripeTex = canvasTex(256, 32, (x, w, h) => {
    x.fillStyle = '#f8fafc'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#dc2626';
    for (let sx = -32; sx < w + 32; sx += 36) {
      x.beginPath(); x.moveTo(sx, 0); x.lineTo(sx + 18, 0); x.lineTo(sx + 6, h); x.lineTo(sx - 12, h); x.closePath(); x.fill();
    }
  }, false);
  const barArm = new THREE.Mesh(new THREE.BoxGeometry(4.4, .11, .07), new THREE.MeshStandardMaterial({ map: barStripeTex, roughness: .4 }));
  barArm.position.set(4.85, 1.36, 1.2); barArm.rotation.z = .16; guardG.add(barArm);
  signG.add(guardG);

  // Crisp painted white parking stall lines (with clean T-caps) + 'CYBERTRUCK ONLY' & 'VISITOR' pavement markings!
  const stallPaintMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  for (let i = -3; i <= 3; i++) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(.15, 6.5), stallPaintMat);
    line.rotation.x = -Math.PI / 2; line.position.set(i * 4.4, .085, 4.85); signG.add(line);
    const tCap = new THREE.Mesh(new THREE.PlaneGeometry(.48, .14), stallPaintMat);
    tCap.rotation.x = -Math.PI / 2; tCap.position.set(i * 4.4, .086, 8.1); signG.add(tCap);
  }
  const ctStallTex = canvasTex(256, 96, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.fillStyle = 'rgba(248,250,252,.94)'; x.font = '900 28px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('CYBERTRUCK', w / 2, 36); x.fillText('ONLY', w / 2, 72);
  }, false);
  const visStallTex = canvasTex(256, 96, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.fillStyle = 'rgba(248,250,252,.94)'; x.font = '900 32px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('VISITOR', w / 2, 58);
  }, false);
  const ctStallMat = new THREE.MeshBasicMaterial({ map: ctStallTex, transparent: true, depthWrite: false });
  const visStallMat = new THREE.MeshBasicMaterial({ map: visStallTex, transparent: true, depthWrite: false });
  for (const cx of [-11.0, -6.6, -2.2, 2.2, 6.6, 11.0]) {
    // Concrete wheel stop bumper in front of every parking stall (sb_real_sign.jpg!)
    const ws = new THREE.Mesh(new THREE.BoxGeometry(2.1, .16, .24), mats.concreteMat);
    ws.position.set(cx, .12, 1.9); signG.add(ws);
    const isVisitor = cx === -11.0 || cx === 6.6;
    const st = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.2), isVisitor ? visStallMat : ctStallMat);
    st.rotation.x = -Math.PI / 2; st.position.set(cx, .09, 7.6); signG.add(st);
  }
  // Orange safety cone + dark iron manhole cover in the plaza (sb_real_sign.jpg!)
  const pCone = new THREE.Mesh(coneGeo, mats.orangeMat); pCone.position.set(6.5, .38, 2.6); signG.add(pCone);
  const manhole = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .04, 14), mats.darkSteel);
  manhole.position.set(.5, .08, 10.6); signG.add(manhole);

  // 3 Sculpted Stainless-Steel Cybertruck spawn poses in the CYBERTRUCK ONLY stalls (converted to drivable fleet in starbase.js!)
  const co26 = Math.cos(.26), si26 = Math.sin(.26);
  const signCybertrucks = [[-6.6, 4.7, -Math.PI / 2], [2.2, 4.7, -Math.PI / 2], [11.0, 4.8, -Math.PI / 2 - .12]].map(([cx, cz, ryL]) => ({
    x: -136 + cx * co26 + cz * si26,
    y: -74 + cx * si26 - cz * co26,
    ang: -(0.26 + ryL),
  }));
  // 1:1 Animated Tesla Optimus Gen 2 Humanoid Robot greeting visitors beside the Cybertrucks at the STARBASE sign!
  const optimusBots = [];
  const opt1 = buildOptimusBot(THREE, mats.whiteTankMat, mats.blackMat, mats.darkGlass);
  opt1.position.set(-2.2, .06, 5.4); opt1.rotation.y = .12;
  signG.add(opt1); optimusBots.push(opt1);
  // Warm evening/night PointLight illuminating the STARBASE monument wall & parked Cybertrucks!
  const signLight = new THREE.PointLight(0xeef6ff, 0, 52, 1.3);
  signLight.position.set(0, 4.2, 6.5); signG.add(signLight);
  root.add(signG);

  // 1:1 SpaceX Raptor 3 Engine Display (Steel Pedestal, Perimeter Concrete Curbing & Historical Stainless Plaque) + Second Optimus Bot!
  const rapG = new THREE.Group();
  rapG.position.set(...P(-154, -84, 0));
  rapG.rotation.y = .26;
  const rapPad = new THREE.Mesh(new THREE.BoxGeometry(7.2, .14, 5.4), mats.concreteMat);
  rapPad.position.y = .07; rapG.add(rapPad);
  // Raised perimeter concrete curbing framing the Raptor 3 display plaza
  for (const cz of [-2.6, 2.6]) {
    const cH = new THREE.Mesh(new THREE.BoxGeometry(7.4, .24, .22), mats.concreteMat);
    cH.position.set(0, .14, cz); rapG.add(cH);
  }
  for (const cx of [-3.6, 3.6]) {
    const cV = new THREE.Mesh(new THREE.BoxGeometry(.22, .24, 5.4), mats.concreteMat);
    cV.position.set(cx, .14, 0); rapG.add(cV);
  }
  // Heavy dark-steel bolted engine display pedestal with gusset ribs beneath Raptor 3
  const rapBaseFlange = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.24, .10, 12), mats.darkSteel);
  rapBaseFlange.position.set(-1.3, .19, 0); rapG.add(rapBaseFlange);
  const rapPed = new THREE.Mesh(new THREE.CylinderGeometry(.82, .98, .36, 12), mats.darkSteel);
  rapPed.position.set(-1.3, .40, 0); rapG.add(rapPed);
  const rapCollar = new THREE.Mesh(new THREE.CylinderGeometry(.92, .92, .06, 16), aluminumMat);
  rapCollar.position.set(-1.3, .58, 0); rapG.add(rapCollar);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const gus = new THREE.Mesh(new THREE.BoxGeometry(.08, .32, .38), mats.towerSteel);
    gus.position.set(-1.3 + Math.sin(a) * .92, .36, Math.cos(a) * .92);
    gus.rotation.y = a; rapG.add(gus);
  }
  const rap3 = buildRaptor3Display(THREE, mats.steelMat, mats.darkSteel, mats.redMat);
  rap3.position.set(-1.3, .56, 0); rapG.add(rap3);
  const opt2 = buildOptimusBot(THREE, mats.whiteTankMat, mats.blackMat, mats.darkGlass);
  opt2.position.set(1.8, .14, .4); opt2.rotation.y = -.28;
  rapG.add(opt2); optimusBots.push(opt2);
  const rapPlaque = buildPlaqueStand('RAPTOR 3 · 280 TF · 350 BAR', '3,200+ kN THRUST · FULL-FLOW METHALOX', 'INTEGRATED COOLING · NO HEATSHIELD NEEDED', '#38bdf8');
  rapPlaque.position.set(0, .14, 2.02); rapG.add(rapPlaque);
  root.add(rapG);

  // Starship Nosecone & Stainless Barrel Ring Staging Yard (east of MegaBay 2 — iconic Boca Chica production yard sight!)
  const yardG = new THREE.Group();
  yardG.position.set(...P(-236, -12, 0));
  for (let i = 0; i < 3; i++) {
    const nx = -14 + i * 14;
    const cradle = new THREE.Mesh(new THREE.CylinderGeometry(4.7, 5.0, 1.8, 14), mats.yellowMat);
    cradle.position.set(nx, .9, 0); yardG.add(cradle);
    const noseCone = new THREE.Mesh(new THREE.ConeGeometry(4.5, 18.0, 18), mats.shipMat);
    noseCone.position.set(nx, 10.8, 0); yardG.add(noseCone);
    // 9 m stacked stainless steel barrel ring beside each nosecone
    const ringSt = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 6.2, 18, 1, true), mats.steelMat);
    ringSt.material = mats.steelMat.clone(); ringSt.material.side = THREE.DoubleSide;
    ringSt.position.set(nx, 3.1, 13.5); yardG.add(ringSt);
  }
  root.add(yardG);

  // =========================================================================
  // 6. REAL 4-VEHICLE GATE A3 ROCKET GARDEN + OPEN-LATTICE MOBILE CRANE!
  // =========================================================================
  const gardenG = new THREE.Group();
  gardenG.position.set(...P(-182, -44, 0));
  const rgSpecs = [
    { x: 24, z: -2, type: 'ship', ry: 0.15, ducts: false },
    { x: 6, z: -6, type: 'ship', ry: 3.1, ducts: false },
    { x: -12, z: -4, type: 'ship', ry: 2.8, ducts: true },
    { x: -28, z: -10, type: 'booster', ry: 0.4, ducts: false },
  ];
  for (const sp of rgSpecs) {
    // Circular perimeter concrete curbing + heavy structural steel display pedestal with welded gusset ribs
    const rgPedPad = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.4, .22, 20), mats.concreteMat);
    rgPedPad.position.set(sp.x, .11, sp.z); gardenG.add(rgPedPad);
    const rgPedCurb = new THREE.Mesh(new THREE.TorusGeometry(6.18, .15, 8, 24), mats.concreteMat);
    rgPedCurb.rotation.x = Math.PI / 2; rgPedCurb.position.set(sp.x, .24, sp.z); gardenG.add(rgPedCurb);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.6, 4.8, 16), mats.darkSteel);
    st.position.set(sp.x, 2.4, sp.z); gardenG.add(st);
    const stCollar = new THREE.Mesh(new THREE.CylinderGeometry(5.15, 5.15, .36, 16), mats.towerSteel);
    stCollar.position.set(sp.x, 4.68, sp.z); gardenG.add(stCollar);
    for (let g = 0; g < 6; g++) {
      const a = (g / 6) * Math.PI * 2;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(.32, 4.5, .85), mats.towerSteel);
      rib.position.set(sp.x + Math.sin(a) * 5.25, 2.3, sp.z + Math.cos(a) * 5.25);
      rib.rotation.y = a; gardenG.add(rib);
    }
    const veh = sp.type === 'booster'
      ? buildSuperHeavy(THREE, mats.steelMat, mats.darkSteel, mats.blackMat)
      : buildStarshipUpper(THREE, mats.shipMat, mats.steelMat, mats.blackMat, mats.darkSteel);
    veh.position.set(sp.x, 4.8, sp.z); veh.rotation.y = sp.ry; gardenG.add(veh);
    if (sp.ducts) {
      for (const dx of [-3.4, 0, 3.4]) {
        const d = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 5.8, 8), mats.yellowMat);
        d.position.set(sp.x + dx, 3.8, sp.z + 4.8); d.rotation.z = dx * .08; gardenG.add(d);
      }
      // TRUE OPEN-LATTICE Yellow/Black Mobile Crane lifting Starship nosecone!
      const rgCrane = buildLatticeCrane(THREE, mats.darkSteel, mats.yellowMat, mats.blackMat, 64, 24, .09, 1.05);
      rgCrane.position.set(sp.x + 11, 0, sp.z + 6);
      gardenG.add(rgCrane);
    }
  }
  // Horizontal-slat dark charcoal SpaceX perimeter fence on concrete curb + corrugated SPACEX containers + LOX tank + GATE A3 security portal!
  const rgCurb = new THREE.Mesh(new THREE.BoxGeometry(66, .32, .4), mats.concreteMat);
  rgCurb.position.set(-2, .16, 15.5); gardenG.add(rgCurb);
  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(66, .24, .12), mats.blackMat);
    slat.position.set(-2, .52 + i * .42, 15.5); gardenG.add(slat);
  }
  for (let px = -34; px <= 30; px += 4) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(.16, 3.1, .16), mats.darkSteel);
    post.position.set(px, 1.55, 15.5); gardenG.add(post);
  }
  // Corrugated ribbed shipping-container workshops with stenciled SPACEX branding, steel corner castings & end door bars
  const blueContMat = makeContainerMat('#1d4e89', '#143866', 'GATE A3 · SHOP 01');
  const orgContMat = makeContainerMat('#d95b14', '#9e3e0a', 'GATE A3 · GSE SHOP 02');
  for (const [cx, cMat] of [[4, blueContMat], [-10, orgContMat]]) {
    const cont = new THREE.Mesh(new THREE.BoxGeometry(12, 2.7, 2.5), cMat);
    cont.position.set(cx, 1.35, 11.5); gardenG.add(cont);
    for (const dx of [-5.96, 5.96]) {
      for (const dy of [.14, 2.56]) {
        const cast = new THREE.Mesh(new THREE.BoxGeometry(.22, .22, 2.58), mats.darkSteel);
        cast.position.set(cx + dx, dy, 11.5); gardenG.add(cast);
      }
      for (const dz of [-.45, .45]) {
        const lockBar = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 2.35, 6), aluminumMat);
        lockBar.position.set(cx + dx + (dx > 0 ? .06 : -.06), 1.35, 11.5 + dz); gardenG.add(lockBar);
      }
    }
    const cAc = new THREE.Mesh(new THREE.BoxGeometry(1.1, .45, .75), mats.whiteTankMat);
    cAc.position.set(cx - 3.6, 2.92, 11.5); gardenG.add(cAc);
  }
  const gTank = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 11, 12), mats.whiteTankMat);
  gTank.rotation.z = Math.PI / 2; gTank.position.set(24, 2.1, 10.5); gardenG.add(gTank);
  // Historical stainless informational plaque beside Gate A3 Rocket Garden
  const rgPlaque = buildPlaqueStand('STARBASE ROCKET GARDEN', 'STARSHIP PROTOTYPES & SUPER HEAVY', 'GATE A3 DISPLAY · BOCA CHICA, TX', '#38bdf8');
  rgPlaque.position.set(27.5, 0, 16.5); gardenG.add(rgPlaque);
  // Gate A3 Security Portal (steel columns, stenciled SPACEX · GATE A3 overhead beam, red/white gate arm & bollards)
  for (const gx of [31.5, 36.5]) {
    const gCol = new THREE.Mesh(new THREE.BoxGeometry(.34, 4.4, .34), mats.darkSteel);
    gCol.position.set(gx, 2.2, 15.5); gardenG.add(gCol);
    const gBol = new THREE.Mesh(new THREE.CylinderGeometry(.10, .10, 1.05, 8), mats.yellowMat);
    gBol.position.set(gx, .525, 16.3); gardenG.add(gBol);
  }
  const gateHdrTex = canvasTex(512, 96, (x, w, h) => {
    x.fillStyle = '#11151b'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#cbd5e1'; x.lineWidth = 4; x.strokeRect(4, 4, w - 8, h - 8);
    x.fillStyle = '#f8fafc'; x.font = '900 34px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('S P A C E X   ·   G A T E  A 3', w / 2, h / 2 + 2);
  }, false, 2);
  const gLintel = new THREE.Mesh(new THREE.BoxGeometry(5.6, .88, .36), mats.blackMat);
  gLintel.position.set(34.0, 4.2, 15.5); gardenG.add(gLintel);
  const gLintelSign = new THREE.Mesh(new THREE.PlaneGeometry(5.2, .76), new THREE.MeshBasicMaterial({ map: gateHdrTex, side: THREE.DoubleSide }));
  gLintelSign.position.set(34.0, 4.2, 15.70); gardenG.add(gLintelSign);
  const gateTex = canvasTex(192, 256, (x, w, h) => {
    x.fillStyle = '#14171c'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = '#ffffff'; x.font = '800 30px Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('GATE', w / 2, 68);
    x.font = '900 84px Arial, sans-serif'; x.fillText('A3', w / 2, 158);
    x.font = '700 18px Arial, sans-serif'; x.fillText('STARBASE · TX', w / 2, 214);
  }, false);
  const gPost = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.6, 8), mats.darkSteel);
  gPost.position.set(32, 1.3, 16.5); gardenG.add(gPost);
  const gSign = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.55), new THREE.MeshBasicMaterial({ map: gateTex, side: THREE.DoubleSide }));
  gSign.position.set(32, 2.2, 16.5); gSign.rotation.y = -.2; gardenG.add(gSign);
  root.add(gardenG);

  // =========================================================================
  // 7. ULTRA-ACCURATE STARFACTORY & 81 m MEGABAYS 1 & 2 (April 2025 Street View + sb_real_sign.jpg!)
  // =========================================================================
  const megaG = new THREE.Group();
  megaG.position.set(...P(-282, -48, 0));
  megaG.rotation.y = .26;
  const addAviationBeacon = (parent, x, y, z) => {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(.08, .12, 4.5, 6), mats.towerSteel);
    mast.position.set(x, y + 2.25, z); parent.add(mast);
    const lampG = new THREE.Group();
    lampG.position.set(x, y + 4.65, z);
    lampG.add(new THREE.Mesh(new THREE.SphereGeometry(.55, 8, 8), redBeaconMat));
    lampG.add(new THREE.Mesh(new THREE.SphereGeometry(1.35, 8, 8), redBeaconHaloMat));
    parent.add(lampG);
    if (Array.isArray(pads.beacons)) pads.beacons.push(lampG);
  };
  // Corrugated dark structural steel cladding texture for 81 m MegaBays 1 & 2
  const mbWallTex = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#181c22'; x.fillRect(0, 0, w, h);
    for (let sx = 0; sx < w; sx += 8) {
      x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(sx, 0, 2, h);
      x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(sx + 2, 0, 2, h);
    }
    for (let sy = 0; sy < h; sy += 64) {
      x.fillStyle = 'rgba(180,195,212,.09)'; x.fillRect(0, sy, w, 3);
    }
  }, true);
  mbWallTex.repeat.set(6, 5);
  const mbWallMat = new THREE.MeshStandardMaterial({ map: mbWallTex, roughness: .58, metalness: .44 });
  const bayDoorShutterTex = canvasTex(256, 128, (x, w, h) => {
    x.fillStyle = '#38414c'; x.fillRect(0, 0, w, h);
    for (let sy = 0; sy < h; sy += 12) {
      x.fillStyle = 'rgba(255,255,255,.10)'; x.fillRect(0, sy, w, 2);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, sy + 2, w, 3);
    }
  }, true);
  bayDoorShutterTex.repeat.set(2, 2);
  const bayShutterMat = new THREE.MeshStandardMaterial({ map: bayDoorShutterTex, roughness: .48, metalness: .56 });

  // MegaBay 1 & MegaBay 2 (81 m tall dark ribbed steel towers with horizontal structural steel banding, top glass bar, crane penthouse & FAA beacons!)
  for (const [mx, mz] of [[0, -28], [-56, -16]]) {
    const mb = new THREE.Mesh(new THREE.BoxGeometry(42, 81, 42), mbWallMat);
    mb.position.set(mx, 40.5, mz); megaG.add(mb);
    // Corner structural mega-columns + prominent horizontal structural steel banding every 13 m
    for (const cx of [-20.8, 20.8]) {
      for (const cz of [-20.8, 20.8]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(1.1, 81.2, 1.1), mats.darkSteel);
        col.position.set(mx + cx, 40.6, mz + cz); megaG.add(col);
      }
    }
    for (let y = 12; y <= 65; y += 13) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(42.9, .85, 42.9), mats.towerSteel);
      band.position.set(mx, y, mz); megaG.add(band);
    }
    const gl = new THREE.Mesh(new THREE.BoxGeometry(42.5, 6.8, 42.5), mats.darkGlass);
    gl.position.set(mx, 74, mz); megaG.add(gl);
    const mbCoping = new THREE.Mesh(new THREE.BoxGeometry(42.8, .65, 42.8), mats.towerSteel);
    mbCoping.position.set(mx, 81.2, mz); megaG.add(mbCoping);
    // Rooftop overhead gantry crane penthouse / mechanical headhouse
    const pent = new THREE.Mesh(new THREE.BoxGeometry(26, 6.4, 18), mbWallMat);
    pent.position.set(mx, 84.4, mz - 3); megaG.add(pent);
    const pentCap = new THREE.Mesh(new THREE.BoxGeometry(26.5, .45, 18.5), aluminumMat);
    pentCap.position.set(mx, 87.7, mz - 3); megaG.add(pentCap);
    for (const vx of [-7, 0, 7]) {
      const vBox = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 2.6), mats.whiteTankMat);
      vBox.position.set(mx + vx, 82.0, mz + 12); megaG.add(vBox);
    }
    // Blinking red FAA aviation warning beacons on opposite rooftop corners!
    addAviationBeacon(megaG, mx - 19.5, 81.3, mz + 19.5);
    addAviationBeacon(megaG, mx + 19.5, 81.3, mz - 19.5);
  }

  // =========================================================================
  // 7A. TOWERING 2026 STARBASE GIGABAY (~114 m / 380 ft tall! Verified 2026 Sat + Hwy 4!)
  // =========================================================================
  const gbX = -126, gbZ = -49, gbW = 54, gbD = 54, gbH = 114;
  const gbWallTex = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#151920'; x.fillRect(0, 0, w, h);
    for (let sx = 0; sx < w; sx += 8) {
      x.fillStyle = 'rgba(215,228,242,.055)'; x.fillRect(sx, 0, 2, h);
      x.fillStyle = 'rgba(0,0,0,.32)'; x.fillRect(sx + 2, 0, 2, h);
    }
    for (let sy = 0; sy < h; sy += 64) {
      x.fillStyle = 'rgba(186,200,216,.11)'; x.fillRect(0, sy, w, 3);
    }
  }, true);
  gbWallTex.repeat.set(8, 7);
  const gbWallMat = new THREE.MeshStandardMaterial({ map: gbWallTex, roughness: .54, metalness: .48 });
  const gbBody = new THREE.Mesh(new THREE.BoxGeometry(gbW, gbH, gbD), gbWallMat);
  gbBody.position.set(gbX, gbH / 2, gbZ); megaG.add(gbBody);
  // Corner structural mega-columns + crisp silver horizontal structural banding every 18 m
  for (const cx of [-gbW / 2 + .35, gbW / 2 - .35]) {
    for (const cz of [-gbD / 2 + .35, gbD / 2 - .35]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.9, gbH + .4, 1.9), mats.darkSteel);
      col.position.set(gbX + cx, gbH / 2 + .2, gbZ + cz); megaG.add(col);
      const colFlange = new THREE.Mesh(new THREE.BoxGeometry(2.05, gbH + .2, .42), silverTrimMat);
      colFlange.position.set(gbX + cx, gbH / 2 + .1, gbZ + cz); megaG.add(colFlange);
    }
  }
  for (let y = 18; y <= 108; y += 18) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(gbW + 1.1, 1.15, gbD + 1.1), silverTrimMat);
    band.position.set(gbX, y, gbZ); megaG.add(band);
  }
  // Upper panoramic glazing band + warm interior observation glow + rooftop coping
  const gbGlass = new THREE.Mesh(new THREE.BoxGeometry(gbW + .6, 6.4, gbD + .6), mats.darkGlass);
  gbGlass.position.set(gbX, 101.5, gbZ); megaG.add(gbGlass);
  const gbGlassGlow = new THREE.Mesh(
    new THREE.BoxGeometry(gbW + .9, 4.8, gbD + .9),
    new THREE.MeshBasicMaterial({ color: 0xffe4b0, transparent: true, opacity: .36, depthWrite: false })
  );
  gbGlassGlow.position.set(gbX, 101.5, gbZ); megaG.add(gbGlassGlow);
  const gbCoping = new THREE.Mesh(new THREE.BoxGeometry(gbW + 1.4, .95, gbD + 1.4), silverTrimMat);
  gbCoping.position.set(gbX, gbH + .4, gbZ); megaG.add(gbCoping);

  // Rooftop 420-ton bridge-crane penthouse / mechanical headhouse + white HVAC chiller units
  const gbPent = new THREE.Mesh(new THREE.BoxGeometry(34, 9.6, 28), gbWallMat);
  gbPent.position.set(gbX, gbH + 4.8, gbZ - 2); megaG.add(gbPent);
  const gbPentBand = new THREE.Mesh(new THREE.BoxGeometry(34.6, .85, 28.6), silverTrimMat);
  gbPentBand.position.set(gbX, gbH + 5.2, gbZ - 2); megaG.add(gbPentBand);
  const gbPentCap = new THREE.Mesh(new THREE.BoxGeometry(34.8, .65, 28.8), silverTrimMat);
  gbPentCap.position.set(gbX, gbH + 9.8, gbZ - 2); megaG.add(gbPentCap);
  for (const vx of [-11, 0, 11]) {
    const gAhu = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.2, 3.4), mats.whiteTankMat);
    gAhu.position.set(gbX + vx, gbH + 1.2, gbZ + 17.5); megaG.add(gAhu);
  }

  // Bold 'S P A C E X   G I G A B A Y' upper fascia branding on South (+Z) and East (+X) elevations!
  const gbSignTex = canvasTex(1024, 160, (x, w, h) => {
    x.fillStyle = '#0b0f16'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#94a3b8'; x.lineWidth = 5; x.strokeRect(5, 5, w - 10, h - 10);
    x.fillStyle = '#38bdf8'; x.fillRect(32, h - 22, w - 64, 4);
    x.fillStyle = '#f8fafc'; x.font = '900 58px "Helvetica Neue", Arial, sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('S P A C E X    G I G A B A Y', w / 2, h / 2 - 4);
  }, false, 2);
  const gbSignMat = new THREE.MeshBasicMaterial({ map: gbSignTex, side: THREE.DoubleSide });
  const gbSignS = new THREE.Mesh(new THREE.PlaneGeometry(46, 7.2), gbSignMat);
  gbSignS.position.set(gbX, 94.6, gbZ + gbD / 2 + .65); megaG.add(gbSignS);
  const gbSignE = new THREE.Mesh(new THREE.PlaneGeometry(46, 7.2), gbSignMat);
  gbSignE.position.set(gbX + gbW / 2 + .65, 94.6, gbZ); gbSignE.rotation.y = Math.PI / 2; megaG.add(gbSignE);

  // Dramatic Giant Vertical Sliding Bay Doors facing South (+Z) & East (+X) with recessed illuminated assembly cells!
  const addGigabayDoorCell = (faceAxis) => {
    const dg = new THREE.Group();
    if (faceAxis === 'S') {
      dg.position.set(gbX, 0, gbZ + gbD / 2 + .18);
    } else {
      dg.position.set(gbX + gbW / 2 + .18, 0, gbZ);
      dg.rotation.y = Math.PI / 2;
    }
    // Heavy structural steel door jambs + deep door header box
    for (const jx of [-14.2, 14.2]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(1.5, 84, 1.8), mats.darkSteel);
      jamb.position.set(jx, 42, .15); dg.add(jamb);
    }
    const hdr = new THREE.Mesh(new THREE.BoxGeometry(30.0, 8.2, 1.3), bayShutterMat);
    hdr.position.set(0, 80.5, .25); dg.add(hdr);
    const hdrTrim = new THREE.Mesh(new THREE.BoxGeometry(30.4, .7, 1.5), silverTrimMat);
    hdrTrim.position.set(0, 84.8, .3); dg.add(hdrTrim);
    // Retracted giant vertical sliding multi-panel steel door leaves flanking the open bay
    for (const sgn of [-1, 1]) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(5.6, 76, .75), bayShutterMat);
      leaf.position.set(sgn * 10.6, 38, .48); dg.add(leaf);
      for (let ry = 10; ry <= 70; ry += 12) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(5.8, .45, .92), silverTrimMat);
        rib.position.set(sgn * 10.6, ry, .50); dg.add(rib);
      }
    }
    // Recessed warmly illuminated Gigabay interior assembly cell
    const cellGlow = new THREE.Mesh(new THREE.PlaneGeometry(16.2, 75.5), new THREE.MeshBasicMaterial({ color: 0xfff3dc }));
    cellGlow.position.set(0, 38.0, -.02); dg.add(cellGlow);
    for (const lx of [-5.2, 0, 5.2]) {
      const fl = new THREE.Mesh(new THREE.BoxGeometry(3.4, .45, .9), warmBulbMat);
      fl.position.set(lx, 74.5, .45); dg.add(fl);
    }
    // Massive safety-yellow 420-ton internal bridge crane girder + multi-tier assembly work platforms
    const craneBeam = new THREE.Mesh(new THREE.BoxGeometry(16.0, 2.8, 2.4), mats.yellowMat);
    craneBeam.position.set(0, 69.5, .65); dg.add(craneBeam);
    for (const py of [18, 36, 54]) {
      const plat = new THREE.Mesh(new THREE.BoxGeometry(15.2, .9, 1.8), mats.yellowMat);
      plat.position.set(0, py, .48); dg.add(plat);
    }
    // Towering 9 m stainless-steel Super Heavy / Starship assembly stack visible inside the cell
    const stackCyl = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, faceAxis === 'S' ? 62 : 48, 16), mats.steelMat);
    stackCyl.position.set(0, faceAxis === 'S' ? 32 : 25, .35); dg.add(stackCyl);
    megaG.add(dg);
  };
  addGigabayDoorCell('S');
  addGigabayDoorCell('E');

  // 4 Corner Blinking Red FAA Aviation Warning Beacons atop the 114 m Gigabay (registered into pads.beacons!)
  for (const bx of [gbX - gbW / 2 + 1.5, gbX + gbW / 2 - 1.5]) {
    for (const bz of [gbZ - gbD / 2 + 1.5, gbZ + gbD / 2 - 1.5]) {
      addAviationBeacon(megaG, bx, gbH + .8, bz);
    }
  }

  // REAL STARFACTORY (architectural corrugated dark-grey/silver panel siding + precast white lower band + 2-story glass offices + HVAC + loading docks!)
  const sfWallTex = canvasTex(512, 256, (x, w, h) => {
    x.fillStyle = '#252b33'; x.fillRect(0, 0, w, h);
    for (let sx = 0; sx < w; sx += 8) {
      x.fillStyle = 'rgba(220,232,245,.075)'; x.fillRect(sx, 0, 2, h);
      x.fillStyle = 'rgba(8,10,14,.32)'; x.fillRect(sx + 2, 0, 2, h);
    }
    // Alternating architectural silver-grey & charcoal metallic fascia bands
    x.fillStyle = 'rgba(180,196,214,.14)'; x.fillRect(0, 0, w, 46);
    x.fillStyle = 'rgba(180,196,214,.10)'; x.fillRect(0, 128, w, 34);
    for (let py = 0; py < h; py += 64) {
      x.fillStyle = 'rgba(0,0,0,.38)'; x.fillRect(0, py, w, 3);
      x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(0, py + 3, w, 1);
    }
  }, true);
  sfWallTex.repeat.set(12, 2);
  const sfUpperMat = new THREE.MeshStandardMaterial({ map: sfWallTex, roughness: .46, metalness: .52 });
  const sfLowerTex = canvasTex(256, 64, (x, w, h) => {
    x.fillStyle = '#eceff3'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(90,100,112,.22)';
    for (let sx = 0; sx < w; sx += 32) x.fillRect(sx, 0, 2, h);
    x.fillRect(0, h - 6, w, 6);
  }, true);
  sfLowerTex.repeat.set(16, 1);
  const sfLower = new THREE.Mesh(new THREE.BoxGeometry(118, 6.5, 58), new THREE.MeshStandardMaterial({ map: sfLowerTex, roughness: .52, metalness: .12 }));
  sfLower.position.set(16, 3.25, 22); megaG.add(sfLower);
  const sfUpper = new THREE.Mesh(new THREE.BoxGeometry(118, 22.5, 58), sfUpperMat);
  sfUpper.position.set(16, 17.75, 22); megaG.add(sfUpper);
  const sfCoping = new THREE.Mesh(new THREE.BoxGeometry(118.6, .65, 58.6), aluminumMat);
  sfCoping.position.set(16, 29.05, 22); megaG.add(sfCoping);
  const sfRoof = new THREE.Mesh(new THREE.PlaneGeometry(116, 56), mats.whiteTankMat);
  sfRoof.rotation.x = -Math.PI / 2; sfRoof.position.set(16, 29.32, 22); megaG.add(sfRoof);

  // Illuminated blue-tinted two-story glass curtain-wall offices along Highway 4 (with visible steel mullions & warm interior office lighting!)
  const curtainTex = canvasTex(512, 256, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#183754'); gr.addColorStop(.5, '#1e466a'); gr.addColorStop(1, '#122a40');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
    const cols = 12, cw = w / cols;
    // Two stories of warm interior office lighting visible through blue-tinted glazing
    for (let floor = 0; floor < 2; floor++) {
      const fy = floor === 0 ? 18 : 142;
      const fh = 96;
      for (let c = 0; c < cols; c++) {
        const lit = ((c * 5 + floor * 3) % 4) !== 0;
        if (lit) {
          const wg = x.createLinearGradient(0, fy, 0, fy + fh);
          wg.addColorStop(0, 'rgba(255,236,196,.72)');
          wg.addColorStop(.28, 'rgba(248,216,158,.44)');
          wg.addColorStop(1, 'rgba(120,165,205,.18)');
          x.fillStyle = wg;
          x.fillRect(c * cw + 4, fy, cw - 8, fh);
          // Warm ceiling linear light bar inside each illuminated office bay
          x.fillStyle = 'rgba(255,248,228,.88)';
          x.fillRect(c * cw + 8, fy + 6, cw - 16, 6);
        }
      }
    }
    // Horizontal spandrel slab divider between Story 1 & Story 2 + glass mullion grid
    x.fillStyle = '#0e1620'; x.fillRect(0, 120, w, 16);
    x.fillRect(0, 0, w, 10); x.fillRect(0, h - 10, w, 10);
    x.fillStyle = '#18222e';
    for (let c = 0; c <= cols; c++) x.fillRect(c * cw - 2, 0, 4, h);
  }, false, 2);
  const sfGlassMat = new THREE.MeshStandardMaterial({ map: curtainTex, emissive: 0x3b2c1a, emissiveMap: curtainTex, emissiveIntensity: .55, roughness: .14, metalness: .72 });
  const sfGlass = new THREE.Mesh(new THREE.BoxGeometry(50, 14.8, 1.4), sfGlassMat);
  sfGlass.position.set(46, 9.6, 51.2); megaG.add(sfGlass);
  // Real 3D steel curtain-wall mullions + floor spandrel beam + cantilevered lobby entrance canopy
  for (let mx = 21; mx <= 71; mx += 4.16) {
    const mul = new THREE.Mesh(new THREE.BoxGeometry(.22, 15.1, .38), mats.darkSteel);
    mul.position.set(mx, 9.6, 51.95); megaG.add(mul);
  }
  for (const my of [2.2, 9.6, 17.0]) {
    const spand = new THREE.Mesh(new THREE.BoxGeometry(50.6, .42, .45), mats.towerSteel);
    spand.position.set(46, my, 51.95); megaG.add(spand);
  }
  const lobbyCanopy = new THREE.Mesh(new THREE.BoxGeometry(14, .35, 3.8), mats.blackMat);
  lobbyCanopy.position.set(46, 4.4, 53.6); megaG.add(lobbyCanopy);
  const lobbyGlow = new THREE.Mesh(new THREE.PlaneGeometry(12.5, .45), warmBulbMat);
  lobbyGlow.rotation.x = Math.PI / 2; lobbyGlow.position.set(46, 4.21, 53.6); megaG.add(lobbyGlow);

  // Bold 'S P A C E X   S T A R F A C T O R Y' fascia branding along Highway 4 & East elevations!
  const sfSignTex = canvasTex(1024, 128, (x, w, h) => {
    x.fillStyle = '#0c1016'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#64748b'; x.lineWidth = 4; x.strokeRect(4, 4, w - 8, h - 8);
    x.fillStyle = '#38bdf8'; x.fillRect(28, h - 18, w - 56, 3);
    x.fillStyle = '#f8fafc'; x.font = '900 50px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('S P A C E X    S T A R F A C T O R Y', w / 2, h / 2 - 2);
  }, false, 2);
  const sfSignMat = new THREE.MeshBasicMaterial({ map: sfSignTex, side: THREE.DoubleSide });
  const sfSign = new THREE.Mesh(new THREE.PlaneGeometry(76, 9.5), sfSignMat);
  sfSign.position.set(16, 33.8, 51.6); megaG.add(sfSign);
  const sfSignE = new THREE.Mesh(new THREE.PlaneGeometry(52, 7.2), sfSignMat);
  sfSignE.position.set(75.55, 33.0, 22); sfSignE.rotation.y = Math.PI / 2; megaG.add(sfSignE);

  // REAL 2025-2026 STARFACTORY EAST CORNER: Dramatic 45-deg Diagonal Reflective Mirror-Glass & Brushed-Silver Geometric Accent!
  const sfMirrorTex = canvasTex(256, 256, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#8fb8db'); gr.addColorStop(.28, '#4e799e');
    gr.addColorStop(.52, '#a7cde8'); gr.addColorStop(.78, '#284664'); gr.addColorStop(1, '#8fb8db');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(240,248,255,.32)'; x.lineWidth = 3;
    for (let d = -h; d < w + h; d += 32) {
      x.beginPath(); x.moveTo(d, 0); x.lineTo(d + h, h); x.stroke();
    }
  }, true, 2);
  sfMirrorTex.repeat.set(.08, .08);
  const sfMirrorMat = new THREE.MeshStandardMaterial({ map: sfMirrorTex, roughness: .12, metalness: .88 });
  const sfMatteCornerMat = std(0x14171d, .78, .20);
  // Matte-black recessed corner surround panels wrapping Starfactory's SE upper facade
  const sfCornerS = new THREE.Mesh(new THREE.BoxGeometry(24.5, 11.8, .34), sfMatteCornerMat);
  sfCornerS.position.set(62.85, 23.05, 51.14); megaG.add(sfCornerS);
  const sfCornerE = new THREE.Mesh(new THREE.BoxGeometry(.34, 22.3, 25.2), sfMatteCornerMat);
  sfCornerE.position.set(75.14, 17.75, 38.5); megaG.add(sfCornerE);
  // South-face 45-degree diagonal reflective mirror-glass wedge + twin brushed-silver geometric framing bands
  const diagShapeS = new THREE.Shape();
  diagShapeS.moveTo(57.2, 17.2); diagShapeS.lineTo(68.8, 28.8);
  diagShapeS.lineTo(74.9, 28.8); diagShapeS.lineTo(63.3, 17.2); diagShapeS.closePath();
  const diagGlassS = new THREE.Mesh(new THREE.ExtrudeGeometry(diagShapeS, { depth: .26, bevelEnabled: false }), sfMirrorMat);
  diagGlassS.position.set(0, 0, 51.22); megaG.add(diagGlassS);
  const diagTriS = new THREE.Shape();
  diagTriS.moveTo(67.2, 17.2); diagTriS.lineTo(74.9, 24.9); diagTriS.lineTo(74.9, 17.2); diagTriS.closePath();
  const diagGlassS2 = new THREE.Mesh(new THREE.ExtrudeGeometry(diagTriS, { depth: .22, bevelEnabled: false }), sfMirrorMat);
  diagGlassS2.position.set(0, 0, 51.20); megaG.add(diagGlassS2);
  for (const [bx, by, bl] of [[63.0, 23.0, 16.5], [69.1, 23.0, 16.5], [71.1, 21.1, 10.9]]) {
    const trimS = new THREE.Mesh(new THREE.BoxGeometry(bl, .42, .42), silverTrimMat);
    trimS.position.set(bx, by, 51.40); trimS.rotation.z = Math.PI / 4; megaG.add(trimS);
  }
  // East-face continuous 45-degree diagonal mirror-glass geometric slash wrapping down from SE upper corner
  const diagShapeE = new THREE.Shape();
  diagShapeE.moveTo(-29.2, 6.8); diagShapeE.lineTo(-50.8, 28.4);
  diagShapeE.lineTo(-44.6, 28.4); diagShapeE.lineTo(-26.8, 10.6); diagShapeE.lineTo(-26.8, 6.8); diagShapeE.closePath();
  const diagGlassE = new THREE.Mesh(new THREE.ExtrudeGeometry(diagShapeE, { depth: .26, bevelEnabled: false }), sfMirrorMat);
  diagGlassE.rotation.y = Math.PI / 2;
  diagGlassE.position.set(75.22, 0, 0); megaG.add(diagGlassE);
  const diagTriE = new THREE.Shape();
  diagTriE.moveTo(-36.2, 6.8); diagTriE.lineTo(-50.8, 21.4); diagTriE.lineTo(-50.8, 6.8); diagTriE.closePath();
  const diagGlassE2 = new THREE.Mesh(new THREE.ExtrudeGeometry(diagTriE, { depth: .24, bevelEnabled: false }), sfMirrorMat);
  diagGlassE2.rotation.y = Math.PI / 2;
  diagGlassE2.position.set(75.22, 0, 0); megaG.add(diagGlassE2);
  for (const [bz, by, bl] of [[40.0, 17.6, 30.6], [35.7, 19.5, 25.2], [43.5, 14.1, 20.7]]) {
    const trimE = new THREE.Mesh(new THREE.BoxGeometry(.42, .46, bl), silverTrimMat);
    trimE.position.set(75.40, by, bz); trimE.rotation.x = -Math.PI / 4; megaG.add(trimE);
  }
  const seCornerTrim = new THREE.Mesh(new THREE.BoxGeometry(.56, 22.5, .56), silverTrimMat);
  seCornerTrim.position.set(75.26, 17.75, 51.26); megaG.add(seCornerTrim);

  // Crisp White Concrete Pedestrian Crosswalk Stripes & Plaza Apron along Starfactory / Starbase Blvd edge!
  const sfApronWalk = new THREE.Mesh(new THREE.BoxGeometry(120, .10, 4.6), mats.concreteMat);
  sfApronWalk.position.set(16, .05, 53.6); megaG.add(sfApronWalk);
  const xwalkPaintMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: .72, metalness: .02 });
  const addCrosswalk = (cx, cz, count, stripeW, stripeL, spacing, horiz = false) => {
    for (let i = 0; i < count; i++) {
      const off = (i - (count - 1) / 2) * spacing;
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(horiz ? stripeL : stripeW, .025, horiz ? stripeW : stripeL),
        xwalkPaintMat
      );
      bar.position.set(horiz ? cx : cx + off, .085, horiz ? cz + off : cz);
      megaG.add(bar);
    }
    for (const sgn of [-1, 1]) {
      const edge = new THREE.Mesh(
        new THREE.BoxGeometry(horiz ? .22 : count * spacing + .4, .025, horiz ? count * spacing + .4 : .22),
        xwalkPaintMat
      );
      edge.position.set(horiz ? cx + sgn * (stripeL / 2 + .55) : cx, .085, horiz ? cz : cz + sgn * (stripeL / 2 + .55));
      megaG.add(edge);
    }
  };
  // Main Starfactory Lobby Crosswalk, Western Plaza Crosswalk, and Starfactory-to-Cafe Crosswalk
  addCrosswalk(46.0, 58.6, 7, .55, 3.8, 1.15, false);
  addCrosswalk(14.0, 58.6, 6, .55, 3.8, 1.15, false);
  addCrosswalk(77.8, 53.2, 6, .52, 3.4, 1.12, true);

  // Sleek Matte-Black Horizontal Louvered Architectural Steel Privacy Fencing atop Concrete Barrier Bases (hwy_08.jpg!)
  const louverTex = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#0e1116'; x.fillRect(0, 0, w, h);
    for (let ly = 0; ly < h; ly += 12) {
      x.fillStyle = '#202630'; x.fillRect(0, ly, w, 7);
      x.fillStyle = 'rgba(200,214,230,.12)'; x.fillRect(0, ly, w, 2);
      x.fillStyle = '#05070a'; x.fillRect(0, ly + 7, w, 5);
    }
  }, true);
  const addLouveredPerimeterFence = (x0, z0, x1, z1) => {
    const dx = x1 - x0, dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    const fg = new THREE.Group();
    fg.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
    fg.rotation.y = -Math.atan2(dz, dx);
    // Precast concrete Jersey/barrier base wall + chamfered cap
    const base = new THREE.Mesh(new THREE.BoxGeometry(len, .86, .58), mats.concreteMat);
    base.position.y = .43; fg.add(base);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(len, .12, .44), mats.concreteMat);
    cap.position.y = .92; fg.add(cap);
    // Horizontal louvered matte-black steel privacy infill panel
    const lTex = louverTex.clone();
    lTex.needsUpdate = true;
    lTex.repeat.set(Math.max(1, Math.round(len / 4)), 2);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(len, 2.28, .10), new THREE.MeshStandardMaterial({ map: lTex, roughness: .58, metalness: .42 }));
    panel.position.y = 2.14; fg.add(panel);
    // Horizontal top/mid/bottom matte-black architectural framing rails & steel posts every 4 m
    for (const ry of [1.02, 2.14, 3.28]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len + .08, .09, .18), mats.blackMat);
      rail.position.y = ry; fg.add(rail);
    }
    const nPosts = Math.max(2, Math.floor(len / 4));
    for (let i = 0; i <= nPosts; i++) {
      const px = -len / 2 + (i / nPosts) * len;
      const post = new THREE.Mesh(new THREE.BoxGeometry(.14, 2.48, .20), mats.darkSteel);
      post.position.set(px, 2.16, 0); fg.add(post);
    }
    megaG.add(fg);
  };
  // Production yard perimeter fence runs (leaving wide vehicle gate to MegaBay 2 & full access to Starfactory/Cafe!)
  addLouveredPerimeterFence(-154, 48, -88, 48);
  addLouveredPerimeterFence(-72, 48, -45, 48);
  addLouveredPerimeterFence(-156, -24, -156, 48);
  addLouveredPerimeterFence(78.5, -36, 78.5, 26);

  // Starfactory Rooftop White HVAC Chiller Arrays & Galvanized Ducting (y = 29.3)
  for (let row = 0; row < 2; row++) {
    const rz = 6 + row * 24;
    // Main galvanized supply/return duct trunk running along the chiller bank
    const mainDuct = new THREE.Mesh(new THREE.BoxGeometry(82, 1.15, 1.35), aluminumMat);
    mainDuct.position.set(14, 30.15, rz + 5.6); megaG.add(mainDuct);
    for (let i = 0; i < 4; i++) {
      const ux = -22 + i * 24;
      const ahu = new THREE.Mesh(new THREE.BoxGeometry(11.5, 3.2, 5.4), mats.whiteTankMat);
      ahu.position.set(ux, 30.9, rz); megaG.add(ahu);
      const louver = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.6, .18), mats.darkSteel);
      louver.position.set(ux, 31.1, rz + 2.75); megaG.add(louver);
      for (const fx of [-2.8, 2.8]) {
        const fan = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.45, .65, 12), mats.towerSteel);
        fan.position.set(ux + fx, 32.8, rz); megaG.add(fan);
      }
      const branchDuct = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 3.4), aluminumMat);
      branchDuct.position.set(ux, 30.15, rz + 3.8); megaG.add(branchDuct);
    }
  }

  // Starfactory Loading Dock Bays along western Highway 4 frontage with ribbed roll-up doors & yellow safety bollards!
  for (let d = 0; d < 4; d++) {
    const dx = -34 + d * 10.5;
    const dockHood = new THREE.Mesh(new THREE.BoxGeometry(5.6, .45, 2.1), mats.darkSteel);
    dockHood.position.set(dx, 5.2, 52.0); megaG.add(dockHood);
    const dockDoor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4.6, .22), bayShutterMat);
    dockDoor.position.set(dx, 2.35, 51.08); megaG.add(dockDoor);
    for (const sgn of [-1, 1]) {
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(.28, .65, .36), mats.blackMat);
      bumper.position.set(dx + sgn * 2.35, .85, 51.2); megaG.add(bumper);
      const bol = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, 1.18, 8), mats.yellowMat);
      bol.position.set(dx + sgn * 2.75, .59, 52.1); megaG.add(bol);
      const bBand = new THREE.Mesh(new THREE.CylinderGeometry(.116, .116, .16, 8), mats.blackMat);
      bBand.position.set(dx + sgn * 2.75, .92, 52.1); megaG.add(bBand);
    }
    const dockLamp = new THREE.Mesh(new THREE.BoxGeometry(.22, .32, .16), new THREE.MeshBasicMaterial({ color: d % 2 === 0 ? 0x22c55e : 0xef4444 }));
    dockLamp.position.set(dx + 2.65, 4.55, 51.22); megaG.add(dockLamp);
  }

  // Illuminated MegaBay 1 Open Hangar Door facing Highway 4 (+Z) showing Starship + Yellow 400-ton Bridge Crane + Work Platforms + Door Header!
  for (const jx of [-10.5, 10.5]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(1.1, 66, 1.4), mats.darkSteel);
    jamb.position.set(jx, 33, -6.7); megaG.add(jamb);
  }
  const mb1Shutter = new THREE.Mesh(new THREE.BoxGeometry(21.2, 6.2, .9), bayShutterMat);
  mb1Shutter.position.set(0, 64.5, -6.6); megaG.add(mb1Shutter);
  const bayLight = new THREE.Mesh(new THREE.PlaneGeometry(20, 62), new THREE.MeshBasicMaterial({ color: 0xfff3dc }));
  bayLight.position.set(0, 31, -6.8); megaG.add(bayLight);
  const bayShip = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 52, 16), mats.steelMat);
  bayShip.position.set(0, 27, -5.2); megaG.add(bayShip);
  const bCrane = new THREE.Mesh(new THREE.BoxGeometry(20, 2.4, 3.2), mats.yellowMat);
  bCrane.position.set(0, 58, -5.0); megaG.add(bCrane);
  for (const py of [14, 28, 42]) {
    const plat = new THREE.Mesh(new THREE.BoxGeometry(17.5, .8, 2.2), mats.yellowMat);
    plat.position.set(0, py, -5.5); megaG.add(plat);
  }

  // Illuminated MegaBay 2 Open Recessed Hangar Door (unobstructed Highway 4 view!) revealing warm bay floodlights + 9 m Stainless Starship Barrel Ring Jig!
  const mb2X = -56, mb2Z = 5.15;
  for (const jx of [-11.5, 11.5]) {
    const jamb2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 64, 1.8), mats.darkSteel);
    jamb2.position.set(mb2X + jx, 32, mb2Z); megaG.add(jamb2);
  }
  const mb2Shutter = new THREE.Mesh(new THREE.BoxGeometry(23.4, 7.0, 1.1), bayShutterMat);
  mb2Shutter.position.set(mb2X, 61.5, mb2Z + .1); megaG.add(mb2Shutter);
  const mb2BackGlow = new THREE.Mesh(new THREE.PlaneGeometry(22, 58), new THREE.MeshBasicMaterial({ color: 0xfff0d2 }));
  mb2BackGlow.position.set(mb2X, 29, mb2Z - .05); megaG.add(mb2BackGlow);
  // Warm interior overhead bay floodlight bars inside MegaBay 2
  for (const lx of [-6.5, 0, 6.5]) {
    const flBar = new THREE.Mesh(new THREE.BoxGeometry(3.8, .38, .85), warmBulbMat);
    flBar.position.set(mb2X + lx, 57.2, mb2Z + .35); megaG.add(flBar);
  }
  const mb2Crane = new THREE.Mesh(new THREE.BoxGeometry(21.6, 2.4, 2.6), mats.yellowMat);
  mb2Crane.position.set(mb2X, 53.5, mb2Z + .6); megaG.add(mb2Crane);
  for (const py of [16, 32]) {
    const plat2 = new THREE.Mesh(new THREE.BoxGeometry(19.5, .85, 2.0), mats.yellowMat);
    plat2.position.set(mb2X, py, mb2Z + .45); megaG.add(plat2);
  }
  // 9 m diameter (r = 4.5 m) stainless-steel Starship barrel ring sitting in a circular safety-yellow assembly/weld jig visible inside MegaBay 2!
  const jigBase = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.5, 1.6, 18), mats.yellowMat);
  jigBase.position.set(mb2X, .8, mb2Z + .35); megaG.add(jigBase);
  const jigRingMat = mats.steelMat.clone(); jigRingMat.side = THREE.DoubleSide;
  const barrelRing1 = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 9.5, 22, 1, true), jigRingMat);
  barrelRing1.position.set(mb2X, 6.3, mb2Z + .35); megaG.add(barrelRing1);
  const jigCollar = new THREE.Mesh(new THREE.TorusGeometry(4.78, .28, 8, 22), mats.yellowMat);
  jigCollar.rotation.x = Math.PI / 2; jigCollar.position.set(mb2X, 11.1, mb2Z + .35); megaG.add(jigCollar);
  const barrelRing2 = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 7.2, 22, 1, true), jigRingMat);
  barrelRing2.position.set(mb2X, 15.0, mb2Z + .35); megaG.add(barrelRing2);

  const barGlow = new THREE.MeshBasicMaterial({ color: 0xffe4b0, transparent: true, opacity: .45 });
  for (const [mx, mz] of [[0, -28], [-56, -16]]) {
    const bg = new THREE.Mesh(new THREE.BoxGeometry(42.8, 5.4, 42.8), barGlow);
    bg.position.set(mx, 74, mz); megaG.add(bg);
  }
  // Iconic Original Chamfered SpaceX High Bay (81 m tall with illuminated 'X' emblem, lit top High Bay Bar & blinking aviation beacon!)
  const hbG = new THREE.Group();
  hbG.position.set(-106, 0, 2);
  const hbBody = new THREE.Mesh(new THREE.CylinderGeometry(20, 20, 79, 8), mbWallMat);
  hbBody.position.y = 39.5; hbBody.rotation.y = Math.PI / 8; hbG.add(hbBody);
  const hbTop = new THREE.Mesh(new THREE.CylinderGeometry(20.4, 20.4, 6.2, 8), barGlow);
  hbTop.position.y = 73; hbTop.rotation.y = Math.PI / 8; hbG.add(hbTop);
  const xTex = canvasTex(128, 128, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.strokeStyle = '#f8fafc'; x.lineWidth = 14;
    x.beginPath(); x.moveTo(22, 22); x.lineTo(106, 106); x.moveTo(106, 22); x.lineTo(22, 106); x.stroke();
  }, false);
  const hbX = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshBasicMaterial({ map: xTex, transparent: true, depthWrite: false }));
  hbX.position.set(0, 56, 19.2); hbG.add(hbX);
  addAviationBeacon(hbG, 0, 79, 0);
  megaG.add(hbG);

  // Starbase Cafe / Employee Courtyard beside Starfactory (shaded white sail/umbrella picnic tables, coastal planters & warm string/patio lighting!)
  const cafeG = new THREE.Group();
  cafeG.position.set(92, 0, 44);
  const cPatio = new THREE.Mesh(new THREE.BoxGeometry(24.5, .12, 11.2), mats.concreteMat);
  cPatio.position.set(0, .06, 9.8); cafeG.add(cPatio);
  const cBody = new THREE.Mesh(new THREE.BoxGeometry(20, 5.2, 12), mats.blackMat); cBody.position.y = 2.6; cafeG.add(cBody);
  const cRoofOver = new THREE.Mesh(new THREE.BoxGeometry(22.2, .32, 14.8), mats.darkSteel);
  cRoofOver.position.set(0, 5.32, 1.0); cafeG.add(cRoofOver);
  const cSoffit = new THREE.Mesh(new THREE.PlaneGeometry(21.6, 2.8), mats.woodMat);
  cSoffit.rotation.x = Math.PI / 2; cSoffit.position.set(0, 5.14, 7.0); cafeG.add(cSoffit);
  const cGlass = new THREE.Mesh(new THREE.PlaneGeometry(17.5, 3.6), new THREE.MeshBasicMaterial({ color: 0xffebc2 }));
  cGlass.position.set(0, 2.3, 6.08); cafeG.add(cGlass);
  // Storefront aluminum mullions dividing the warm-lit cafe glass facade
  for (let mx = -8.75; mx <= 8.75; mx += 3.5) {
    const cm = new THREE.Mesh(new THREE.BoxGeometry(.12, 3.7, .16), mats.darkSteel);
    cm.position.set(mx, 2.3, 6.12); cafeG.add(cm);
  }
  const cafeTex = canvasTex(320, 64, (x, w, h) => {
    x.fillStyle = '#0f172a'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#cbd5e1'; x.lineWidth = 3; x.strokeRect(3, 3, w - 6, h - 6);
    x.fillStyle = '#f8fafc'; x.font = '900 30px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('STARBASE CAFE', w / 2, 43);
  }, false);
  const cSign = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 1.9), new THREE.MeshBasicMaterial({ map: cafeTex }));
  cSign.position.set(0, 6.15, 8.45); cafeG.add(cSign);
  // 4 Shaded white umbrella / sail picnic tables in the employee courtyard
  for (const tx of [-7.5, -2.5, 2.5, 7.5]) {
    const tz = 10.4;
    const tbl = new THREE.Mesh(new THREE.BoxGeometry(2.1, .09, 1.15), mats.woodMat);
    tbl.position.set(tx, .82, tz); cafeG.add(tbl);
    for (const bz of [-.92, .92]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.0, .07, .36), mats.woodMat);
      bench.position.set(tx, .48, tz + bz); cafeG.add(bench);
    }
    for (const lx of [-.75, .75]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(.08, .76, 1.85), mats.darkSteel);
      leg.position.set(tx + lx, .42, tz); cafeG.add(leg);
    }
    const uPole = new THREE.Mesh(new THREE.CylinderGeometry(.045, .055, 2.85, 8), aluminumMat);
    uPole.position.set(tx, 1.48, tz); cafeG.add(uPole);
    const umbrella = new THREE.Mesh(new THREE.ConeGeometry(1.95, .62, 6), mats.whiteTankMat);
    umbrella.position.set(tx, 2.95, tz); cafeG.add(umbrella);
  }
  // Courtyard coastal concrete planters with agave/yucca greenery
  for (const px of [-10.8, 10.8]) {
    const cp = buildPlanterBed(2.4, 2.2, 2);
    cp.position.set(px, .12, 13.8); cafeG.add(cp);
  }
  // Subtle warm string / patio lighting spanning sleek dark-steel perimeter posts
  const strPostXs = [-10.5, -3.5, 3.5, 10.5];
  for (const spx of strPostXs) {
    const pPole = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, 3.5, 8), mats.darkSteel);
    pPole.position.set(spx, 1.75, 14.4); cafeG.add(pPole);
  }
  const strWire = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, 21.0, 5), mats.darkSteel);
  strWire.rotation.z = Math.PI / 2; strWire.position.set(0, 3.45, 14.4); cafeG.add(strWire);
  for (let b = 0; b <= 14; b++) {
    const bx = -10.2 + b * (20.4 / 14);
    const sag = Math.sin((b / 14) * Math.PI * 3) * .12;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.075, 6, 6), warmBulbMat);
    bulb.position.set(bx, 3.38 - Math.abs(sag), 14.4); cafeG.add(bulb);
  }
  for (const sx of [-6.5, 0, 6.5]) {
    const crossWire = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 7.6, 5), mats.darkSteel);
    crossWire.rotation.x = Math.PI / 2; crossWire.position.set(sx, 3.72, 10.6); cafeG.add(crossWire);
    for (let k = 1; k <= 4; k++) {
      const bz = 7.4 + k * 1.4;
      const bulb2 = new THREE.Mesh(new THREE.SphereGeometry(.07, 6, 6), warmBulbMat);
      bulb2.position.set(sx, 3.65, bz); cafeG.add(bulb2);
    }
  }
  megaG.add(cafeG);
  root.add(megaG);

  // =========================================================================
  // 7B. REAL WALK-IN SPACEX LAUNCH CONTROL CENTER (At Starfactory Production Complex, facing Highway 4!)
  //     Players walk or drive west along Highway 4 to Launch Control and step up to the Flight Director Console to command Starship!
  // =========================================================================
  const lcG = new THREE.Group();
  lcG.position.set(...P(LAUNCH_CTRL.x, LAUNCH_CTRL.y, 0));
  lcG.rotation.y = LAUNCH_CTRL.ry;
  // Exterior concrete entry plaza connecting cleanly south to Highway 4!
  const lcApron = new THREE.Mesh(new THREE.BoxGeometry(15.6, .08, 16.5), mats.concreteMat);
  lcApron.position.set(0, .04, 2.5); lcG.add(lcApron);
  // Dark slate mission-control interior floor + subtle brushed-aluminum vestibule threshold strip
  const lcFloor = new THREE.Mesh(new THREE.BoxGeometry(13.8, .10, 9.4), mats.darkSteel);
  lcFloor.position.set(0, .08, 0); lcG.add(lcFloor);
  const lcThresh = new THREE.Mesh(new THREE.BoxGeometry(5.6, .02, .26), aluminumMat);
  lcThresh.position.set(0, .135, 4.6); lcG.add(lcThresh);
  // Overhanging matte-black architectural roof canopy + suspended dark acoustic ceiling baffles & recessed linear LED fixtures!
  const lcRoof = new THREE.Mesh(new THREE.BoxGeometry(15.4, .42, 11.4), mats.blackMat);
  lcRoof.position.set(0, 4.75, .4); lcG.add(lcRoof);
  const lcTrim = new THREE.Mesh(new THREE.BoxGeometry(15.6, .16, 11.6), mats.towerSteel);
  lcTrim.position.set(0, 4.98, .4); lcG.add(lcTrim);
  const baffleMat = std(0x12151a, .92, .08);
  for (let bz = -3.8; bz <= 3.85; bz += .95) {
    const baffle = new THREE.Mesh(new THREE.BoxGeometry(13.0, .24, .08), baffleMat);
    baffle.position.set(0, 4.38, bz); lcG.add(baffle);
  }
  const ceilGlowMat = new THREE.MeshBasicMaterial({ color: 0xe6f4ff });
  for (const cz of [-3.3, -1.4, .5, 2.4]) {
    const channel = new THREE.Mesh(new THREE.BoxGeometry(11.4, .07, .24), aluminumMat);
    channel.position.set(0, 4.50, cz); lcG.add(channel);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(11.1, .03, .14), ceilGlowMat);
    strip.position.set(0, 4.46, cz); lcG.add(strip);
  }
  // Solid back wall (north, lz=-4.6) & left/right walls (lx=±6.9) + acoustic side slats + front glass vestibule with WIDE 5.6 m open double-door entry!
  const lcBack = new THREE.Mesh(new THREE.BoxGeometry(14.0, 4.6, .32), mats.blackMat);
  lcBack.position.set(0, 2.3, -4.6); lcG.add(lcBack);
  for (const sgn of [-1, 1]) {
    // Side walls split cleanly around panoramic Starbase observation windows (z = +0.2..+4.0, y = 1.25..3.55) with sleek brushed-aluminum trim!
    const sWallRear = new THREE.Mesh(new THREE.BoxGeometry(.32, 4.6, 4.95), mats.blackMat);
    sWallRear.position.set(sgn * 6.9, 2.3, -2.275); lcG.add(sWallRear);
    const sWallFrontPier = new THREE.Mesh(new THREE.BoxGeometry(.32, 4.6, .75), mats.blackMat);
    sWallFrontPier.position.set(sgn * 6.9, 2.3, 4.375); lcG.add(sWallFrontPier);
    const sWallKnee = new THREE.Mesh(new THREE.BoxGeometry(.32, 1.25, 3.8), mats.blackMat);
    sWallKnee.position.set(sgn * 6.9, .625, 2.1); lcG.add(sWallKnee);
    const sWallLintel = new THREE.Mesh(new THREE.BoxGeometry(.32, 1.05, 3.8), mats.blackMat);
    sWallLintel.position.set(sgn * 6.9, 4.075, 2.1); lcG.add(sWallLintel);
    // Panoramic side window glass looking out over Starbase + sleek brushed-aluminum frame trim & mullions
    const sWinGlass = new THREE.Mesh(
      new THREE.BoxGeometry(.08, 2.24, 3.74),
      new THREE.MeshStandardMaterial({ color: 0x1b3750, roughness: .12, metalness: .68, transparent: true, opacity: .34, depthWrite: false })
    );
    sWinGlass.position.set(sgn * 6.9, 2.40, 2.1); lcG.add(sWinGlass);
    for (const wy of [1.25, 3.55]) {
      const hTrim = new THREE.Mesh(new THREE.BoxGeometry(.40, .11, 3.94), silverTrimMat);
      hTrim.position.set(sgn * 6.9, wy, 2.1); lcG.add(hTrim);
    }
    for (const wz of [.2, 4.0]) {
      const vTrim = new THREE.Mesh(new THREE.BoxGeometry(.40, 2.40, .11), silverTrimMat);
      vTrim.position.set(sgn * 6.9, 2.40, wz); lcG.add(vTrim);
    }
    for (const mz of [1.46, 2.74]) {
      const wMul = new THREE.Mesh(new THREE.BoxGeometry(.22, 2.26, .08), silverTrimMat);
      wMul.position.set(sgn * 6.9, 2.40, mz); lcG.add(wMul);
    }
    const wSill = new THREE.Mesh(new THREE.BoxGeometry(.38, .05, 3.92), silverTrimMat);
    wSill.position.set(sgn * 6.84, 1.22, 2.1); lcG.add(wSill);
    // Vertical acoustic wall ribs framing the north telemetry screen
    for (let i = 0; i < 4; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(.08, 4.2, .10), mats.darkSteel);
      slat.position.set(sgn * (5.6 + i * .34), 2.3, -4.40); lcG.add(slat);
    }
    // Front glass flanking panels with brushed-aluminum storefront framing (leaving wide 5.6 m walkable doorway -2.8..+2.8)
    const fGlass = new THREE.Mesh(new THREE.BoxGeometry(4.1, 4.2, .12), mats.darkGlass);
    fGlass.position.set(sgn * 4.85, 2.2, 4.6); lcG.add(fGlass);
    const fCol = new THREE.Mesh(new THREE.BoxGeometry(.22, 4.6, .26), aluminumMat);
    fCol.position.set(sgn * 2.8, 2.3, 4.6); lcG.add(fCol);
    const fMidMul = new THREE.Mesh(new THREE.BoxGeometry(.10, 4.3, .18), aluminumMat);
    fMidMul.position.set(sgn * 4.85, 2.2, 4.6); lcG.add(fMidMul);
    const fKick = new THREE.Mesh(new THREE.BoxGeometry(4.15, .24, .18), aluminumMat);
    fKick.position.set(sgn * 4.85, .24, 4.6); lcG.add(fKick);
    const fTopRail = new THREE.Mesh(new THREE.BoxGeometry(4.15, .14, .18), aluminumMat);
    fTopRail.position.set(sgn * 4.85, 4.35, 4.6); lcG.add(fTopRail);
    // Glass vestibule double-door leaf propped wide open 90 deg flush along doorway side (keeping 5.4+ m entrance 100% unobstructed!)
    const doorGlassMat = new THREE.MeshStandardMaterial({ color: 0x1e3a52, roughness: .12, metalness: .68, transparent: true, opacity: .45 });
    const dLeaf = new THREE.Group();
    dLeaf.position.set(sgn * 2.70, 0, 3.88);
    const dPane = new THREE.Mesh(new THREE.BoxGeometry(.05, 2.88, 1.24), doorGlassMat);
    dPane.position.y = 1.60; dLeaf.add(dPane);
    const dFrameTop = new THREE.Mesh(new THREE.BoxGeometry(.08, .12, 1.32), aluminumMat);
    dFrameTop.position.y = 3.06; dLeaf.add(dFrameTop);
    const dFrameBot = new THREE.Mesh(new THREE.BoxGeometry(.08, .22, 1.32), aluminumMat);
    dFrameBot.position.y = .24; dLeaf.add(dFrameBot);
    for (const dz of [-.62, .62]) {
      const stile = new THREE.Mesh(new THREE.BoxGeometry(.08, 3.0, .09), aluminumMat);
      stile.position.set(0, 1.62, dz); dLeaf.add(stile);
    }
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .85, 8), aluminumMat);
    handle.position.set(-sgn * .08, 1.32, -.44); dLeaf.add(handle);
    lcG.add(dLeaf);
  }
  // Overhead brushed-aluminum glass vestibule transom header above doorway (y = 3.22..4.48, clear overhead!)
  const transomBar = new THREE.Mesh(new THREE.BoxGeometry(5.6, .14, .22), aluminumMat);
  transomBar.position.set(0, 3.22, 4.6); lcG.add(transomBar);
  const transomGlass = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.18, .10), new THREE.MeshStandardMaterial({ color: 0x162d42, roughness: .14, metalness: .72, transparent: true, opacity: .52 }));
  transomGlass.position.set(0, 3.86, 4.6); lcG.add(transomGlass);

  // Glowing exterior roofline marquee facing Highway 4 (+z): SPACEX · LAUNCH CONTROL
  const lcSignTex = canvasTex(640, 112, (x, w, h) => {
    x.fillStyle = '#070b12'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#38bdf8'; x.lineWidth = 4; x.strokeRect(4, 4, w - 8, h - 8);
    x.fillStyle = '#f8fafc'; x.font = '900 42px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center';
    x.fillText('SPACEX  ·  LAUNCH CONTROL', w / 2, 54);
    x.fillStyle = '#38bdf8'; x.font = '700 20px monospace';
    x.fillText('STARSHIP FLIGHT DIRECTOR TERMINAL · WALK IN', w / 2, 92);
  }, false);
  const lcSign = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 2.0), new THREE.MeshBasicMaterial({ map: lcSignTex }));
  lcSign.position.set(0, 5.95, 5.95); lcG.add(lcSign);
  // Roof Starlink Dishy terminal
  const lcDishPost = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .7, 6), mats.whiteTankMat);
  lcDishPost.position.set(5.4, 5.35, -2.2); lcG.add(lcDishPost);
  const lcDishy = new THREE.Mesh(new THREE.BoxGeometry(.65, .05, .45), mats.whiteTankMat);
  lcDishy.position.set(5.4, 5.72, -2.2); lcDishy.rotation.x = -.38; lcG.add(lcDishy);

  // Crisp glowing interior wall emblem centered above telemetry screen: SPACEX · STARBASE LAUNCH CONTROL
  const emblemTex = canvasTex(768, 84, (x, w, h) => {
    x.fillStyle = '#070c14'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#38bdf8'; x.lineWidth = 3; x.strokeRect(3, 3, w - 6, h - 6);
    x.fillStyle = '#f8fafc'; x.font = '900 22px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('S P A C E X  ·  S T A R B A S E  L A U N C H  C O N T R O L', w / 2, h / 2 + 1);
  }, false, 2);
  const lcEmblem = new THREE.Mesh(new THREE.PlaneGeometry(7.2, .56), new THREE.MeshBasicMaterial({ map: emblemTex }));
  lcEmblem.position.set(0, 4.18, -4.39); lcG.add(lcEmblem);

  // Giant Live Dynamic Wall Telemetry Screen inside Launch Control (Crisp SpaceX Mission-Control Grid!)
  const monCv = document.createElement('canvas');
  monCv.width = 1024; monCv.height = 320;
  const monCtx = monCv.getContext('2d');
  const monTex = new THREE.CanvasTexture(monCv);
  monTex.colorSpace = THREE.SRGBColorSpace;
  const drawMonitor = (statusLine, subLine, accent = '#4ade80') => {
    const W = 1024, H = 320;
    const up = String(statusLine || '').toUpperCase();
    const isCount = up.includes('COUNTDOWN');
    const isAsc = up.includes('LIFTOFF');
    const isRet = up.includes('RETURN');
    const isCatch = up.includes('CATCH');
    const tMatch = up.match(/T-\d\d:\d\d/);
    const clockTxt = tMatch ? tMatch[0] : isAsc ? 'T+ LIVE' : isRet ? 'T+ RETURN' : isCatch ? 'CATCH OK' : 'T-00:00:05';
    const bLox = isCatch ? 7 : isRet ? 16 : isAsc ? 64 : 99.4;
    const bCh4 = isCatch ? 8 : isRet ? 18 : isAsc ? 66 : 99.2;
    const sLox = isCatch ? 58 : isRet ? 74 : 100.0;
    const sCh4 = isCatch ? 60 : isRet ? 76 : 100.0;

    monCtx.fillStyle = '#040911'; monCtx.fillRect(0, 0, W, H);
    // Subtle mission-control telemetry grid
    monCtx.strokeStyle = 'rgba(56,189,248,0.08)'; monCtx.lineWidth = 1;
    for (let gx = 32; gx < W; gx += 32) { monCtx.beginPath(); monCtx.moveTo(gx, 0); monCtx.lineTo(gx, H); monCtx.stroke(); }
    for (let gy = 32; gy < H; gy += 32) { monCtx.beginPath(); monCtx.moveTo(0, gy); monCtx.lineTo(W, gy); monCtx.stroke(); }
    monCtx.strokeStyle = '#38bdf8'; monCtx.lineWidth = 4; monCtx.strokeRect(4, 4, W - 8, H - 8);

    // Top Header Bar + T-Clock Badge
    monCtx.fillStyle = '#091524'; monCtx.fillRect(8, 8, W - 16, 48);
    monCtx.fillStyle = '#38bdf8'; monCtx.fillRect(8, 56, W - 16, 2);
    monCtx.fillStyle = '#e2e8f0'; monCtx.font = '900 20px "Helvetica Neue", Arial, sans-serif'; monCtx.textAlign = 'left';
    monCtx.fillText('SPACEX  ·  STARBASE LAUNCH CONTROL  ·  OLM PAD A', 22, 39);
    monCtx.fillStyle = '#0f2238'; monCtx.fillRect(W - 224, 14, 206, 36);
    monCtx.strokeStyle = accent; monCtx.lineWidth = 2; monCtx.strokeRect(W - 224, 14, 206, 36);
    monCtx.fillStyle = accent; monCtx.font = '900 22px monospace'; monCtx.textAlign = 'center';
    monCtx.fillText(clockTxt, W - 121, 39);

    // Left Column: Live Propellant Tank Bars (LOX / CH4 for Booster & Ship)
    monCtx.fillStyle = '#07111e'; monCtx.fillRect(18, 70, 232, 232);
    monCtx.strokeStyle = 'rgba(56,189,248,.38)'; monCtx.lineWidth = 1.5; monCtx.strokeRect(18, 70, 232, 232);
    monCtx.fillStyle = '#38bdf8'; monCtx.font = '800 14px monospace'; monCtx.textAlign = 'left';
    monCtx.fillText('PROPELLANT LOAD', 30, 93);
    const drawBar = (lbl, pct, y, col) => {
      monCtx.fillStyle = '#cbd5e1'; monCtx.font = '700 13px monospace'; monCtx.textAlign = 'left';
      monCtx.fillText(lbl, 30, y);
      monCtx.textAlign = 'right'; monCtx.fillStyle = '#f8fafc';
      monCtx.fillText(`${pct.toFixed(1)}%`, 238, y);
      monCtx.fillStyle = 'rgba(148,163,184,.18)'; monCtx.fillRect(30, y + 7, 208, 12);
      monCtx.fillStyle = col; monCtx.fillRect(30, y + 7, Math.max(4, (pct / 100) * 208), 12);
    };
    drawBar('B14 LOX', bLox, 126, '#38bdf8');
    drawBar('B14 CH4', bCh4, 172, '#7dd3fc');
    drawBar('S34 LOX', sLox, 218, '#60a5fa');
    drawBar('S34 CH4', sCh4, 264, '#93c5fd');

    // Center Mission Telemetry Main Display
    monCtx.fillStyle = '#07111e'; monCtx.fillRect(264, 70, 504, 232);
    monCtx.strokeStyle = 'rgba(56,189,248,.38)'; monCtx.lineWidth = 1.5; monCtx.strokeRect(264, 70, 504, 232);
    monCtx.fillStyle = '#94a3b8'; monCtx.font = '800 13px monospace'; monCtx.textAlign = 'left';
    monCtx.fillText('PRIMARY VEHICLE TELEMETRY  ·  BOOSTER B14 / SHIP S34', 280, 93);
    monCtx.fillStyle = accent; monCtx.font = '900 22px monospace';
    monCtx.fillText(statusLine, 280, 140);
    monCtx.fillStyle = '#facc15'; monCtx.font = '800 16px monospace';
    monCtx.fillText(subLine, 280, 178);
    // Booster & Ship Telemetry Rows
    monCtx.strokeStyle = 'rgba(148,163,184,.25)'; monCtx.beginPath(); monCtx.moveTo(280, 200); monCtx.lineTo(752, 200); monCtx.stroke();
    monCtx.fillStyle = '#cbd5e1'; monCtx.font = '700 14px monospace';
    monCtx.fillText(`SUPER HEAVY B14 : ${isAsc ? '33 RAPTORS FULL' : isRet ? '3-ENG HOVER' : isCatch ? 'CAUGHT ON ARMS' : '33 RAPTORS NOMINAL'}`, 280, 226);
    monCtx.fillText(`STARSHIP S34    : ${isRet || isCatch ? 'SECO · ORBITAL' : '6 RAPTORS ARMED · CHILL OK'}`, 280, 250);
    monCtx.fillStyle = '#38bdf8'; monCtx.font = '700 13px monospace';
    monCtx.fillText('FLIGHT DIRECTOR CONSOLE · PRESS [L] TO INITIATE LAUNCH', 280, 286);

    // Right Column: Go/No-Go Range & Weather Poll Matrix
    monCtx.fillStyle = '#07111e'; monCtx.fillRect(782, 70, 224, 232);
    monCtx.strokeStyle = 'rgba(56,189,248,.38)'; monCtx.lineWidth = 1.5; monCtx.strokeRect(782, 70, 224, 232);
    monCtx.fillStyle = '#38bdf8'; monCtx.font = '800 14px monospace'; monCtx.textAlign = 'left';
    monCtx.fillText('LAUNCH POLL', 796, 93);
    const pollRows = [
      ['RANGE', 'GO', '#4ade80'],
      ['WEATHER', 'GO', '#4ade80'],
      ['PAD A OLM', 'GO', '#4ade80'],
      ['DELUGE', isCount || isAsc ? 'ACTIVE' : 'ARMED', isCount || isAsc ? '#38bdf8' : '#4ade80'],
      ['MECHAZILLA', isCatch ? 'LOCKED' : 'ARMED', '#4ade80'],
    ];
    pollRows.forEach(([k, v, c], idx) => {
      const py = 128 + idx * 38;
      monCtx.fillStyle = '#cbd5e1'; monCtx.font = '700 14px monospace'; monCtx.textAlign = 'left';
      monCtx.fillText(k, 796, py);
      monCtx.fillStyle = c; monCtx.textAlign = 'right'; monCtx.font = '900 14px monospace';
      monCtx.fillText(v, 992, py);
    });
    monTex.needsUpdate = true;
  };
  drawMonitor('LOX 99.4% · CH4 99.2% · 33 RAPTORS GO', 'MECHAZILLA CHOPSTICKS ARMED · PAD A CLEAR');
  const lcMonFrame = new THREE.Mesh(new THREE.BoxGeometry(10.85, 3.22, .12), mats.darkSteel);
  lcMonFrame.position.set(0, 2.28, -4.43); lcG.add(lcMonFrame);
  const lcMon = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 3.0), new THREE.MeshBasicMaterial({ map: monTex }));
  lcMon.position.set(0, 2.28, -4.36); lcG.add(lcMon);

  // REAL FLIGHT 5 LAUNCH CONTROL (f5_01.jpg): 2 Realistic White Wall-Mounted Mini-Split AC Indoor Units above Telemetry Monitors!
  const miniSplitMat = std(0xf1f5f9, .42, .08);
  const miniLouverMat = std(0x1e2530, .65, .20);
  const acLedMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
  for (const sgn of [-1, 1]) {
    const msG = new THREE.Group();
    msG.position.set(sgn * 4.55, 4.14, -4.29);
    const msBody = new THREE.Mesh(new THREE.BoxGeometry(1.22, .34, .26), miniSplitMat);
    msG.add(msBody);
    const msTopVent = new THREE.Mesh(new THREE.BoxGeometry(1.08, .02, .12), miniLouverMat);
    msTopVent.position.set(0, .175, -.02); msG.add(msTopVent);
    const msSlot = new THREE.Mesh(new THREE.BoxGeometry(1.10, .06, .04), miniLouverMat);
    msSlot.position.set(0, -.10, .12); msG.add(msSlot);
    const msVane = new THREE.Mesh(new THREE.BoxGeometry(1.08, .04, .03), miniSplitMat);
    msVane.position.set(0, -.12, .145); msVane.rotation.x = .38; msG.add(msVane);
    const msDisp = new THREE.Mesh(new THREE.BoxGeometry(.14, .05, .01), miniLouverMat);
    msDisp.position.set(.42, .02, .132); msG.add(msDisp);
    const msLed = new THREE.Mesh(new THREE.BoxGeometry(.05, .02, .012), acLedMat);
    msLed.position.set(.42, .02, .136); msG.add(msLed);
    const msLine = new THREE.Mesh(new THREE.BoxGeometry(1.2, .08, .07), miniSplitMat);
    msLine.position.set(sgn * 1.18, -.06, -.08); msG.add(msLine);
    lcG.add(msG);
  }

  // REAL FLIGHT 5 LAUNCH CONTROL (f5_01.jpg): 2x2 LiveU Multi-Camera Pad/Engine Feed Wall Monitors on Left & Right Side Walls!
  const liveUTex = canvasTex(1024, 600, (x, w, h) => {
    x.fillStyle = '#050a12'; x.fillRect(0, 0, w, h);
    const pad = 10, qw = (w - pad * 3) / 2, qh = (h - pad * 3) / 2;
    const drawQuad = (col, row, title, sub, drawScene) => {
      const qx = pad + col * (qw + pad), qy = pad + row * (qh + pad);
      x.save();
      x.beginPath(); x.rect(qx, qy, qw, qh); x.clip();
      drawScene(qx, qy, qw, qh);
      // Camera OSD header & footer bars
      x.fillStyle = 'rgba(4,9,18,.78)'; x.fillRect(qx, qy, qw, 34);
      x.fillStyle = 'rgba(4,9,18,.72)'; x.fillRect(qx, qy + qh - 28, qw, 28);
      // LiveU red LIVE badge + signal bars
      x.fillStyle = '#ef4444'; x.fillRect(qx + 10, qy + 8, 52, 18);
      x.fillStyle = '#ffffff'; x.font = '900 11px monospace'; x.textAlign = 'center';
      x.fillText('● LIVE', qx + 36, qy + 21);
      x.fillStyle = '#f8fafc'; x.font = '800 14px monospace'; x.textAlign = 'left';
      x.fillText(title, qx + 72, qy + 22);
      x.fillStyle = '#4ade80';
      for (let b = 0; b < 4; b++) x.fillRect(qx + qw - 34 + b * 6, qy + 20 - b * 3, 4, 6 + b * 3);
      x.fillStyle = '#38bdf8'; x.font = '700 12px monospace'; x.textAlign = 'left';
      x.fillText(`LiveU · ${sub}`, qx + 12, qy + qh - 10);
      x.fillStyle = '#cbd5e1'; x.textAlign = 'right';
      x.fillText('60FPS · 1080P', qx + qw - 12, qy + qh - 10);
      x.restore();
      x.strokeStyle = '#38bdf8'; x.lineWidth = 2; x.strokeRect(qx, qy, qw, qh);
    };

    // Top-Left: STARLINK DRONE 1 · PAD A WIDE
    drawQuad(0, 0, 'STARLINK DRONE 1 · PAD A WIDE', 'ALT 118M · HDG 074° · LOCK', (qx, qy, qw, qh) => {
      const sky = x.createLinearGradient(0, qy, 0, qy + qh);
      sky.addColorStop(0, '#0f2947'); sky.addColorStop(.62, '#3a6a94'); sky.addColorStop(.66, '#b8a88a'); sky.addColorStop(1, '#3b4a56');
      x.fillStyle = sky; x.fillRect(qx, qy, qw, qh);
      // Mechazilla Tower 1 + Chopsticks + Starship stack + cryo tanks
      x.fillStyle = '#18202a'; x.fillRect(qx + qw * .48, qy + 52, 26, 152);
      x.strokeStyle = '#64748b'; x.lineWidth = 2;
      for (let ty = 60; ty < 196; ty += 16) {
        x.beginPath(); x.moveTo(qx + qw * .48, qy + ty); x.lineTo(qx + qw * .48 + 26, qy + ty + 14); x.stroke();
      }
      x.fillStyle = '#cbd5e1'; x.fillRect(qx + qw * .48 - 22, qy + 88, 22, 7);
      x.fillStyle = '#e2e8f0'; x.fillRect(qx + qw * .42, qy + 72, 16, 130);
      x.fillStyle = '#1e293b'; x.fillRect(qx + qw * .42, qy + 72, 16, 48);
      for (let t = 0; t < 4; t++) { x.fillStyle = '#e5edf5'; x.fillRect(qx + qw * .64 + t * 20, qy + 158, 12, 42); }
      x.strokeStyle = 'rgba(56,189,248,.45)'; x.lineWidth = 1.5;
      x.strokeRect(qx + qw * .35, qy + 56, qw * .30, 150);
    });

    // Top-Right: OLM A · 33 RAPTOR ENGINE BAY (crisp circular 33-Raptor cluster graphic!)
    drawQuad(1, 0, 'OLM A · 33 RAPTOR ENGINE BAY', '33/33 NOMINAL · CHILL OK', (qx, qy, qw, qh) => {
      x.fillStyle = '#070e18'; x.fillRect(qx, qy, qw, qh);
      const cx = qx + qw * .44, cy = qy + qh * .52, R = 84;
      x.strokeStyle = '#475569'; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, R + 12, 0, Math.PI * 2); x.stroke();
      x.fillStyle = '#111827'; x.beginPath(); x.arc(cx, cy, R + 8, 0, Math.PI * 2); x.fill();
      const drawRing = (n, rad, er, col) => {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          const ex = cx + Math.cos(a) * rad, ey = cy + Math.sin(a) * rad;
          x.fillStyle = '#1e293b'; x.beginPath(); x.arc(ex, ey, er + 2.2, 0, Math.PI * 2); x.fill();
          x.fillStyle = col; x.beginPath(); x.arc(ex, ey, er, 0, Math.PI * 2); x.fill();
        }
      };
      // Real Super Heavy 33-Raptor layout: 20 outer + 10 middle + 3 center = 33!
      drawRing(20, 72, 7.2, '#38bdf8');
      drawRing(10, 42, 7.8, '#4ade80');
      drawRing(3, 14, 7.8, '#22d3ee');
      x.fillStyle = '#e2e8f0'; x.font = '800 13px monospace'; x.textAlign = 'left';
      x.fillText('OUTER 20 : GO', qx + qw * .68, qy + 106);
      x.fillText('MID   10 : GO', qx + qw * .68, qy + 132);
      x.fillText('CTR    3 : GO', qx + qw * .68, qy + 158);
      x.fillStyle = '#4ade80'; x.fillText('330 BAR NOM', qx + qw * .68, qy + 188);
    });

    // Bottom-Left: SOUTH PAD DECK PTZ · DELUGE
    drawQuad(0, 1, 'SOUTH PAD DECK PTZ · DELUGE', 'WATER PLATE · 125 PSI ARMED', (qx, qy, qw, qh) => {
      const bg = x.createLinearGradient(0, qy, 0, qy + qh);
      bg.addColorStop(0, '#162536'); bg.addColorStop(.55, '#3b4a58'); bg.addColorStop(1, '#262b30');
      x.fillStyle = bg; x.fillRect(qx, qy, qw, qh);
      // OLM legs & steel ring + deluge steam spray
      x.fillStyle = '#334155'; x.fillRect(qx + 68, qy + 92, qw - 136, 26);
      for (const lx of [105, 190, 290, 375]) { x.fillStyle = '#64748b'; x.fillRect(qx + lx, qy + 114, 24, 96); }
      const mist = x.createRadialGradient(qx + qw * .5, qy + 205, 16, qx + qw * .5, qy + 195, 160);
      mist.addColorStop(0, 'rgba(226,242,255,.78)'); mist.addColorStop(.55, 'rgba(186,220,248,.30)'); mist.addColorStop(1, 'rgba(186,220,248,0)');
      x.fillStyle = mist; x.fillRect(qx, qy + 95, qw, 160);
      x.strokeStyle = 'rgba(250,204,21,.65)'; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(qx + qw / 2 - 22, qy + qh / 2); x.lineTo(qx + qw / 2 + 22, qy + qh / 2);
      x.moveTo(qx + qw / 2, qy + qh / 2 - 22); x.lineTo(qx + qw / 2, qy + qh / 2 + 22); x.stroke();
    });

    // Bottom-Right: TOWER 1 CHOPSTICK CAM
    drawQuad(1, 1, 'TOWER 1 CHOPSTICK CAM', 'CATCH ARMS · MECHAZILLA LOCK', (qx, qy, qw, qh) => {
      const bg = x.createLinearGradient(0, qy, 0, qy + qh);
      bg.addColorStop(0, '#10243a'); bg.addColorStop(1, '#25394f');
      x.fillStyle = bg; x.fillRect(qx, qy, qw, qh);
      // Perspective Mechazilla dual arms framing stainless Super Heavy top & grid fins
      x.fillStyle = '#334155';
      x.beginPath(); x.moveTo(qx + 18, qy + 250); x.lineTo(qx + 165, qy + 108); x.lineTo(qx + 190, qy + 118); x.lineTo(qx + 65, qy + 250); x.closePath(); x.fill();
      x.beginPath(); x.moveTo(qx + qw - 18, qy + 250); x.lineTo(qx + qw - 165, qy + 108); x.lineTo(qx + qw - 190, qy + 118); x.lineTo(qx + qw - 65, qy + 250); x.closePath(); x.fill();
      // Stainless booster body + grid fins between arms
      const stg = x.createLinearGradient(qx + qw / 2 - 42, 0, qx + qw / 2 + 42, 0);
      stg.addColorStop(0, '#7e8c9a'); stg.addColorStop(.5, '#e2e8f0'); stg.addColorStop(1, '#586675');
      x.fillStyle = stg; x.fillRect(qx + qw / 2 - 40, qy + 72, 80, 175);
      x.fillStyle = '#0f172a'; x.fillRect(qx + qw / 2 - 66, qy + 106, 26, 18); x.fillRect(qx + qw / 2 + 40, qy + 106, 26, 18);
      x.strokeStyle = '#4ade80'; x.lineWidth = 2;
      x.strokeRect(qx + qw / 2 - 74, qy + 92, 148, 52);
    });
  }, false, 2);
  const liveUMat = new THREE.MeshBasicMaterial({ map: liveUTex });
  for (const sgn of [-1, 1]) {
    const luG = new THREE.Group();
    luG.position.set(sgn * 6.68, 2.55, -2.15);
    luG.rotation.y = sgn < 0 ? Math.PI / 2 : -Math.PI / 2;
    const luBezel = new THREE.Mesh(new THREE.BoxGeometry(3.32, 1.98, .10), mats.darkSteel);
    luG.add(luBezel);
    const luScr = new THREE.Mesh(new THREE.PlaneGeometry(3.16, 1.84), liveUMat);
    luScr.position.z = .056; luG.add(luScr);
    const luLed = new THREE.Mesh(new THREE.BoxGeometry(.08, .025, .02), acLedMat);
    luLed.position.set(1.48, -.94, .055); luG.add(luLed);
    lcG.add(luG);
  }

  // Miniature SpaceX Telemetry Console Screen Textures for Controller Rows & Flight Director Monitors
  const makeMiniScrMat = (hdr, barCol, mode) => {
    const tex = canvasTex(256, 144, (x, w, h) => {
      x.fillStyle = '#050d18'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#38bdf8'; x.lineWidth = 3; x.strokeRect(3, 3, w - 6, h - 6);
      x.fillStyle = '#0c1f35'; x.fillRect(6, 6, w - 12, 24);
      x.fillStyle = '#38bdf8'; x.font = '800 12px monospace'; x.fillText(hdr, 12, 22);
      if (mode === 0) {
        for (let r = 0; r < 4; r++) {
          x.fillStyle = 'rgba(148,163,184,.2)'; x.fillRect(14, 42 + r * 22, 160, 10);
          x.fillStyle = barCol; x.fillRect(14, 42 + r * 22, 95 + ((r * 29) % 60), 10);
          x.fillStyle = '#4ade80'; x.fillRect(190, 42 + r * 22, 48, 10);
        }
      } else if (mode === 1) {
        x.strokeStyle = '#38bdf8'; x.lineWidth = 2.5;
        x.beginPath(); x.moveTo(18, 124); x.quadraticCurveTo(128, 18, 238, 124); x.stroke();
        x.fillStyle = '#4ade80'; x.beginPath(); x.arc(128, 72, 6, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#f8fafc'; x.font = '800 13px monospace'; x.fillText('FLIGHT DIRECTOR · GO', 42, 124);
      } else {
        x.strokeStyle = '#94a3b8'; x.lineWidth = 2; x.beginPath(); x.arc(72, 84, 34, 0, Math.PI * 2); x.stroke();
        x.fillStyle = '#4ade80';
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          x.beginPath(); x.arc(72 + Math.cos(a) * 22, 84 + Math.sin(a) * 22, 3.5, 0, Math.PI * 2); x.fill();
        }
        x.fillStyle = '#e2e8f0'; x.font = '700 12px monospace';
        x.fillText('33 RAPTORS GO', 124, 68); x.fillText('PAD A : ARMED', 124, 90); x.fillText('WX    : 100%', 124, 112);
      }
    }, false);
    return new THREE.MeshBasicMaterial({ map: tex });
  };
  const wingScrMatL = makeMiniScrMat('PROP / GNC TELEMETRY', '#38bdf8', 0);
  const wingScrMatR = makeMiniScrMat('RAPTOR / PAD MONITOR', '#4ade80', 2);
  const fdScrMatC = makeMiniScrMat('FLIGHT DIRECTOR MASTER', '#4ade80', 1);

  // Flight Controller Desk Rows (left & right wings leaving wide center aisle to Flight Director console!) + Ergonomic Black Mesh Chairs!
  for (const sgn of [-1, 1]) {
    for (const dz of [-1.8, 1.2]) {
      const desk = new THREE.Mesh(new THREE.BoxGeometry(3.4, .82, .85), mats.darkSteel);
      desk.position.set(sgn * 4.2, .50, dz); lcG.add(desk);
      const deskTop = new THREE.Mesh(new THREE.BoxGeometry(3.46, .06, .90), mats.blackMat);
      deskTop.position.set(sgn * 4.2, .93, dz); lcG.add(deskTop);
      for (const ox of [-.9, .9]) {
        const sx = sgn * 4.2 + ox;
        const mStand = new THREE.Mesh(new THREE.BoxGeometry(.07, .24, .06), mats.darkSteel);
        mStand.position.set(sx, 1.06, dz - .24); lcG.add(mStand);
        const scr = new THREE.Mesh(new THREE.BoxGeometry(.82, .48, .05), ox < 0 ? wingScrMatL : wingScrMatR);
        scr.position.set(sx, 1.24, dz - .22); scr.rotation.x = -.15; lcG.add(scr);
        const kbd = new THREE.Mesh(new THREE.BoxGeometry(.46, .03, .16), mats.blackMat);
        kbd.position.set(sx, .97, dz + .14); lcG.add(kbd);
        // Ergonomic black mesh flight-controller chair neatly tucked at every station (well outside central aisle!)
        const chair = buildControllerChair();
        chair.position.set(sx, .13, dz + .56);
        lcG.add(chair);
      }
    }
  }

  // Sleek Curved Central Flight Director Launch Console (lz = -1.6, walkable straight up from +z!)
  const fdG = new THREE.Group();
  fdG.position.set(0, .13, -1.6);
  const fdCore = new THREE.Mesh(new THREE.BoxGeometry(1.48, .92, .80), mats.darkSteel);
  fdCore.position.set(0, .46, 0); fdG.add(fdCore);
  const fdCoreTop = new THREE.Mesh(new THREE.BoxGeometry(1.54, .06, .86), mats.blackMat);
  fdCoreTop.position.set(0, .94, 0); fdG.add(fdCoreTop);
  const fdAccentStrip = new THREE.Mesh(new THREE.BoxGeometry(1.42, .03, .04), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  fdAccentStrip.position.set(0, .12, .42); fdG.add(fdAccentStrip);
  for (const sgn of [-1, 1]) {
    const wing = new THREE.Group();
    wing.position.set(sgn * .92, 0, .09);
    wing.rotation.y = -sgn * .32;
    const wBody = new THREE.Mesh(new THREE.BoxGeometry(.76, .92, .74), mats.darkSteel);
    wBody.position.set(0, .46, 0); wing.add(wBody);
    const wTop = new THREE.Mesh(new THREE.BoxGeometry(.80, .06, .80), mats.blackMat);
    wTop.position.set(0, .94, 0); wing.add(wTop);
    const wTrim = new THREE.Mesh(new THREE.BoxGeometry(.80, .03, .04), aluminumMat);
    wTrim.position.set(0, .97, .40); wing.add(wTrim);
    fdG.add(wing);
  }
  // Triple glowing angled telemetry monitors on the curved Flight Director desk
  const fdMonSpecs = [
    { x: -.78, z: -.18, ry: .28, mat: wingScrMatL },
    { x: 0, z: -.26, ry: 0, mat: fdScrMatC },
    { x: .78, z: -.18, ry: -.28, mat: wingScrMatR },
  ];
  for (const ms of fdMonSpecs) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(.06, .28, .06), mats.darkSteel);
    arm.position.set(ms.x, 1.08, ms.z - .04); fdG.add(arm);
    const monG = new THREE.Group();
    monG.position.set(ms.x, 1.24, ms.z);
    monG.rotation.order = 'YXZ';
    monG.rotation.y = ms.ry; monG.rotation.x = -.18;
    monG.add(new THREE.Mesh(new THREE.BoxGeometry(.76, .46, .05), mats.blackMat));
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(.70, .40), ms.mat);
    screen.position.z = .028; monG.add(screen);
    fdG.add(monG);
  }
  // Physical illuminated red/green GO/NO-GO status button bank & keyswitch console + guarded red LAUNCH button!
  const panelPlate = new THREE.Mesh(new THREE.BoxGeometry(1.26, .06, .34), aluminumMat);
  panelPlate.position.set(0, .99, .18); panelPlate.rotation.x = .22; fdG.add(panelPlate);
  const goBtnMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const armBtnMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const noGoMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  for (let b = 0; b < 5; b++) {
    const gBtn = new THREE.Mesh(new THREE.BoxGeometry(.075, .04, .06), b === 4 ? armBtnMat : goBtnMat);
    gBtn.position.set(-.52 + b * .10, 1.03, .17); fdG.add(gBtn);
  }
  // Physical metallic launch keyswitch with chrome collar & vertical key blade
  const ksCollar = new THREE.Mesh(new THREE.CylinderGeometry(.045, .052, .05, 10), aluminumMat);
  ksCollar.position.set(.26, 1.03, .18); fdG.add(ksCollar);
  const ksBlade = new THREE.Mesh(new THREE.BoxGeometry(.016, .09, .06), mats.yellowMat);
  ksBlade.position.set(.26, 1.08, .18); fdG.add(ksBlade);
  // Secondary red ABORT / NO-GO guarded switch on right flank
  const abortBtn = new THREE.Mesh(new THREE.BoxGeometry(.08, .04, .07), noGoMat);
  abortBtn.position.set(.46, 1.03, .17); fdG.add(abortBtn);
  // Iconic central glowing red LAUNCH pushbutton with brushed-aluminum bezel
  const launchBezel = new THREE.Mesh(new THREE.CylinderGeometry(.13, .15, .04, 14), aluminumMat);
  launchBezel.position.set(.04, 1.01, .19); fdG.add(launchBezel);
  const launchKey = new THREE.Mesh(new THREE.CylinderGeometry(.10, .11, .08, 14), new THREE.MeshBasicMaterial({ color: 0xff3b30 }));
  launchKey.position.set(.04, 1.05, .19); fdG.add(launchKey);
  lcG.add(fdG);

  const lcLight = new THREE.PointLight(0xdbeafe, 65, 22, 1.6);
  lcLight.position.set(0, 3.9, -.5); lcG.add(lcLight);
  root.add(lcG);

  // Cybertruck Off-Road Sand Dust Plume Sprites (kicks up golden Boca Chica sand when driving on dunes/beach!)
  const ctDust = [];
  for (let i = 0; i < 8; i++) {
    const dp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, color: 0xdcc79e, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    dp.visible = false;
    dp.userData = { age: 9, x: 0, y: 0, z: 0 };
    root.add(dp); ctDust.push(dp);
  }

  // Living Highway 4 SpaceX Crew Traffic (cruising Highway 4 & pausing at Launch Roadblock Gate during launch!)
  const hwyCars = [];
  const c1 = buildCrewPickup(THREE, mats.whiteTankMat, mats.darkGlass, mats.tireMat);
  root.add(c1);
  hwyCars.push({ m: c1, u: .18, dir: 1, sp: .028, lane: -2.0 });
  const c2 = buildCybertruck(THREE, mats.cyberSteelMat || mats.steelMat, mats.darkGlass, mats.tireMat);
  root.add(c2);
  hwyCars.push({ m: c2, u: .76, dir: -1, sp: .034, lane: 2.0 });
  const c3 = buildParkedSedan(THREE, std(0xb91c1c, .30, .50), mats.darkGlass, mats.tireMat);
  root.add(c3);
  hwyCars.push({ m: c3, u: .52, dir: 1, sp: .036, lane: -2.0 });

  // =========================================================================
  // 8. UNIFIED SOLID COLLISION SHAPES FOR ENTIRE STARBASE CAMPUS (OBBs + Circles)
  //    Used by BOTH Cybertruck rigid-body physics AND walking avatar (pk.blds/pk.cells)!
  // =========================================================================
  const colliders = [...(pads.padColliders || [])];
  const addOBB = (cx, cy, ry, lx0, lx1, lz0, lz1, h = 6) => colliders.push({ kind: 'obb', cx, cy, ry, lx0, lx1, lz0, lz1, h });
  const addCirc = (x, y, r, h = 10) => colliders.push({ kind: 'circ', x, y, r, h });
  // Starhopper + Plaque Stand + Highway 4 Blast Wall + Parked Fleet (Semi, Pickups, SPMT, Employee Parking Strip)
  addCirc(-6, -34, 5.6, 20);
  addCirc(-11.4, -38.6, .65, 1.8);
  addOBB(-2, -46, .24, -37.2, 37.2, -.65, .65, 3.6);
  addOBB(-53, -41, .22, -7.7, 9.0, -1.5, 1.5, 4.2);
  addOBB(-28, -42, -.35, -3.1, 3.08, -1.15, 1.15, 2.2);
  addOBB(-21, -40, .15, -3.1, 3.08, -1.15, 1.15, 2.2);
  addOBB(-104, -22, .25, -5.9, 5.9, -4.85, 4.85, 14.5);
  addOBB(-104, -22, .25, 5.8, 7.55, -1.85, 1.85, 2.7);
  for (let i = 0; i < 10; i++) {
    const isPk = i % 3 === 0;
    addOBB(-36 + i * 7.8, -77.5 + i * 1.9, .24 + Math.PI / 2, isPk ? -3.1 : -2.4, isPk ? 3.08 : 2.4, isPk ? -1.12 : -1.0, isPk ? 1.12 : 1.0, isPk ? 2.2 : 1.6);
  }
  // STARBASE Monument Wall & Concrete Curb + Coastal Planters + Guard Booth & Barrier Pedestal + Optimus Gen 2 (opt1)!
  addOBB(-136, -74, .26, -18.3, 18.3, -.9, 1.5, 5.2);
  addOBB(-136, -74, .26, -19.2, -14.4, 1.9, 4.5, 1.2);
  addOBB(-136, -74, .26, 14.5, 19.1, 1.9, 4.5, 1.2);
  addOBB(-136, -74, .26, -22.3, -18.9, -.3, 1.5, 1.2);
  addOBB(-136, -74, .26, 20.6, 24.4, -.1, 3.1, 3.2);
  addOBB(-136, -74, .26, 24.6, 25.6, 2.2, 3.2, 1.6);
  const opt1X = -136 + (-2.2) * co26 + 5.4 * si26;
  const opt1Y = -74 + (-2.2) * si26 - 5.4 * co26;
  addCirc(opt1X, opt1Y, .48, 1.85);
  // Raptor 3 Display Plaza (tight colliders for Raptor 3 pedestal, Optimus Gen 2 opt2, & Plaque Stand) + Staging Yard
  addCirc(-154 + (-1.3) * co26, -84 + (-1.3) * si26, 1.25, 4.2);
  addCirc(-154 + 1.8 * co26 + 0.4 * si26, -84 + 1.8 * si26 - 0.4 * co26, .48, 1.85);
  addOBB(-154, -84, .26, -.75, .75, 1.75, 2.30, 1.6);
  for (let i = 0; i < 3; i++) {
    const nx = -14 + i * 14;
    addCirc(-236 + nx, -12, 5.1, 18);
    addCirc(-236 + nx, -12 - 13.5, 4.7, 6.5);
  }
  // Gate A3 Rocket Garden Perimeter Fence + Gate Portal Column + Shipping Containers + LOX Tank + 4 Rockets + Mobile Crane
  addOBB(-182, -44, 0, -35.2, 31.8, 14.9, 16.1, 3.2);
  addOBB(-182, -44, 0, 36.0, 37.0, 14.9, 16.1, 4.4);
  addOBB(-182, -44, 0, -2.2, 10.2, 10.1, 12.9, 2.8);
  addOBB(-182, -44, 0, -16.2, -3.8, 10.1, 12.9, 2.8);
  addOBB(-182, -44, 0, 18.4, 29.6, 8.6, 12.4, 4.0);
  addOBB(-182, -44, 0, -8.5, 5.2, -1.7, 5.7, 10.0);
  for (const sp of rgSpecs) addCirc(-182 + sp.x, -44 - sp.z, 6.2, 50);
  // Starfactory + MegaBay 1 + MegaBay 2 + Original High Bay + 2026 Gigabay + Louvered Perimeter Fence + Starbase Cafe (in megaG frame at -282, -48, ry = 0.26)
  addOBB(-282, -48, .26, -43.2, 75.2, -7.2, 51.2, 30);
  addOBB(-282, -48, .26, -21.2, 21.2, -49.2, -6.8, 81);
  addOBB(-282, -48, .26, -77.2, -34.8, -37.2, 5.2, 81);
  addOBB(-282, -48, .26, -126, -86, -18, 22, 80);
  addOBB(-282, -48, .26, gbX - gbW / 2 - .5, gbX + gbW / 2 + .5, gbZ - gbD / 2 - .5, gbZ + gbD / 2 + .5, gbH + 2);
  addOBB(-282, -48, .26, -154.5, -87.5, 47.5, 48.5, 3.5);
  addOBB(-282, -48, .26, -72.5, -44.5, 47.5, 48.5, 3.5);
  addOBB(-282, -48, .26, -156.5, -155.5, -24.5, 48.5, 3.5);
  addOBB(-282, -48, .26, 78.0, 79.0, -36.5, 26.5, 3.5);
  addOBB(-282, -48, .26, 81.8, 102.2, 37.8, 50.2, 5.5);
  for (const px of [-10.8, 10.8]) addOBB(-282, -48, .26, 92 + px - 1.3, 92 + px + 1.3, 44 + 12.6, 44 + 15.0, 1.2);
  // Walk-In SpaceX Launch Control Center walls (back, left, right, front glass wings — keeping 5.6 m front doorway & central aisle wide open!)
  addOBB(LAUNCH_CTRL.x, LAUNCH_CTRL.y, LAUNCH_CTRL.ry, -7.1, 7.1, -4.85, -4.35, 4.8);
  addOBB(LAUNCH_CTRL.x, LAUNCH_CTRL.y, LAUNCH_CTRL.ry, -7.15, -6.65, -4.8, 4.8, 4.8);
  addOBB(LAUNCH_CTRL.x, LAUNCH_CTRL.y, LAUNCH_CTRL.ry, 6.65, 7.15, -4.8, 4.8, 4.8);
  addOBB(LAUNCH_CTRL.x, LAUNCH_CTRL.y, LAUNCH_CTRL.ry, -7.1, -2.75, 4.4, 4.8, 4.8);
  addOBB(LAUNCH_CTRL.x, LAUNCH_CTRL.y, LAUNCH_CTRL.ry, 2.75, 7.1, 4.4, 4.8, 4.8);
  addOBB(LAUNCH_CTRL.x, LAUNCH_CTRL.y, LAUNCH_CTRL.ry, -1.25, 1.25, -2.08, -1.12, 1.4);
  for (const sgn of [-1, 1]) for (const dz of [-1.8, 1.2]) addOBB(LAUNCH_CTRL.x, LAUNCH_CTRL.y, LAUNCH_CTRL.ry, sgn * 4.2 - 1.75, sgn * 4.2 + 1.75, dz - .48, dz + .48, 1.4);

  return {
    ...pads,
    signLight,
    signCybertrucks,
    hwyCars,
    ctDust,
    optimusBots,
    drawMonitor,
    colliders,
  };
}
