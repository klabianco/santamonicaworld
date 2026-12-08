// Earthskip — Barney's Beanery (1351 3rd St Promenade, Santa Monica)
// Modular 1:1 exterior storefront/patio + grand 26 m × 5.2 m Route 66 roadhouse interior (bar, booths, pool tables & mezzanine).
import * as THREE from 'three';

export const BARNEYS_BEANERY = {
  name: "Barney's Beanery",
  address: '1351 3rd St Promenade, Santa Monica, CA',

  buildExterior({ B, g, grp, P3, bx, at, landH, canvasTex, addSeatST, openStoreHere }) {
    const pBase = landH(B.s - 1.3, -453.0);
    const IRN = 0x1d2126, WOD = 0x7c5334, WOD2 = 0x4e321e, GRN = 0x1f5b38, CRM = 0xf4f0e4;
    const pbx = (s0, s1, t0, t1, y0, y1, hex) => bx(s0, s1, t0, t1, y0, y1, hex, pBase);

    // 3 sloped green-and-cream striped canvas awnings (1.85 m projection, y = 3.46 -> 2.78, 0.24 m valance)
    const aPos = [], aCol = [], ccA = new THREE.Color();
    const aQuad = (a, b, c, d, hex) => {
      aPos.push(...a, ...b, ...c, ...a, ...c, ...d);
      ccA.setHex(hex);
      for (let q = 0; q < 6; q++) aCol.push(ccA.r, ccA.g, ccA.b);
    };
    for (let k = 0; k < 3; k++) {
      const ta0 = B.t0 + .42 + k * 2.48, ta1 = ta0 + 2.26, segs = 5, sw = (ta1 - ta0) / segs;
      const sW = B.s - .06, sF = B.s - 1.88, yTop = pBase + 3.46, yFr = pBase + 2.78, yVal = pBase + 2.54;
      for (let j = 0; j < segs; j++) {
        const sa = ta0 + j * sw, sb = sa + sw, hx = j % 2 ? CRM : GRN;
        aQuad(P3(sW, sa, yTop), P3(sW, sb, yTop), P3(sF, sb, yFr), P3(sF, sa, yFr), hx);
        aQuad(P3(sF, sa, yFr), P3(sF, sb, yFr), P3(sF, sb, yVal), P3(sF, sa, yVal), hx);
      }
      aQuad(P3(sW, ta0, yTop), P3(sF, ta0, yFr), P3(sW, ta0, yFr), P3(sW, ta0, yFr), GRN);
      aQuad(P3(sW, ta1, yTop), P3(sW, ta1, yFr), P3(sF, ta1, yFr), P3(sF, ta1, yFr), GRN);
      for (const tArm of [ta0 + .06, ta1 - .06]) pbx(sF + .08, sW, tArm - .025, tArm + .025, 2.74, 2.79, IRN);
    }
    const aGeo = new THREE.BufferGeometry();
    aGeo.setAttribute('position', new THREE.Float32BufferAttribute(aPos, 3));
    aGeo.setAttribute('color', new THREE.Float32BufferAttribute(aCol, 3));
    aGeo.computeVertexNormals();
    g.add(new THREE.Mesh(aGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, side: THREE.DoubleSide })));

    // Warm bistro string-light bulbs along awning underside
    const bulbM = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
    for (let t = B.t0 + .65; t <= B.t0 + 7.55; t += .62) {
      const bMesh = new THREE.Mesh(new THREE.SphereGeometry(.045, 6, 5), bulbM);
      bMesh.position.set(...P3(B.s - 1.78, t, pBase + 2.66));
      grp.add(bMesh);
    }

    // Crisp '1351' gold-on-green address plaque centered over entrance transom
    const numTex = canvasTex(256, 64, (x, w, h) => {
      x.fillStyle = '#1b4d2e'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#ffe49e'; x.lineWidth = 4; x.strokeRect(4, 4, w - 8, h - 8);
      x.fillStyle = '#ffe49e'; x.font = '900 40px Georgia, serif';
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('1351', w / 2, h / 2 + 2);
    }, false);
    const np = new THREE.Mesh(new THREE.PlaneGeometry(.92, .24), new THREE.MeshBasicMaterial({ map: numTex }));
    np.position.set(...P3(B.s - .16, -453.0, pBase + 2.66)); np.rotation.y = -Math.PI / 2; grp.add(np);

    // Enclosed 1:1 sidewalk dining patio with timber slats, iron posts, side returns & 2.3 m center entry
    const pS = B.s - 2.68, ptN = B.t0 + .28, ptS = B.t0 + 7.72, gapN = -454.15, gapS = -451.85;
    for (const [a, b] of [[ptN, gapN], [gapS, ptS]]) {
      pbx(pS - .06, pS + .06, a, b, .95, 1.03, WOD2);
      pbx(pS - .04, pS + .04, a, b, .10, .16, IRN);
      for (const yh of [.24, .44, .64, .82]) pbx(pS - .025, pS + .025, a + .04, b - .04, yh, yh + .11, WOD);
      for (let t = a; t <= b + .05; t += Math.max(.8, (b - a) / Math.max(1, Math.round((b - a) / 1.1)))) {
        pbx(pS - .045, pS + .045, t - .04, t + .04, 0, .96, IRN);
      }
    }
    for (const rt of [ptN, ptS]) {
      pbx(pS, B.s, rt - .06, rt + .06, .95, 1.03, WOD2);
      pbx(pS, B.s, rt - .04, rt + .04, .10, .16, IRN);
      for (const yh of [.24, .44, .64, .82]) pbx(pS + .04, B.s - .04, rt - .025, rt + .025, yh, yh + .11, WOD);
      for (const rs of [pS, (pS + B.s) / 2, B.s - .06]) pbx(rs - .04, rs + .04, rt - .045, rt + .045, 0, .96, IRN);
    }

    // Lush dark-slate box planters flanking entrance gap
    for (const pt of [gapN - .26, gapS + .26]) {
      pbx(pS - .30, pS + .18, pt - .24, pt + .24, 0, .62, 0x2a2e33);
      pbx(pS - .32, pS + .20, pt - .26, pt + .26, .60, .66, 0x3b4046);
      at(new THREE.SphereGeometry(.26, 8, 6), 0x2d6b34, pS - .06, pt, pBase + .82, 0);
      at(new THREE.SphereGeometry(.18, 7, 5), 0x3f8444, pS - .02, pt + (pt < -453 ? -.12 : .12), pBase + .98, 0);
    }

    // Sidewalk chalkboard menu A-frame
    const mt = gapN - .76, ms = pS - .32;
    pbx(ms - .04, ms + .04, mt - .28, mt + .28, 0, 1.06, WOD2);
    const menuTex = canvasTex(256, 320, (x, w, h) => {
      x.fillStyle = '#1b2220'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#ffe49e'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16);
      x.fillStyle = '#ffe49e'; x.font = '900 28px Georgia, serif'; x.textAlign = 'center';
      x.fillText("BARNEY'S", w / 2, 54); x.fillText('BEANERY', w / 2, 86);
      x.fillStyle = '#7de6a8'; x.font = '800 18px Nunito, sans-serif'; x.fillText('EST. 1920 · ROUTE 66', w / 2, 124);
      x.fillStyle = '#f5f2e8'; x.font = '700 20px Nunito, sans-serif';
      x.fillText('• Famous Chili', w / 2, 174); x.fillText('• Classic Burgers', w / 2, 208); x.fillText('• Patio Dining', w / 2, 242);
      x.fillStyle = '#ffd23f'; x.fillText('OPEN DAILY', w / 2, 286);
    }, false);
    const mp = new THREE.Mesh(new THREE.PlaneGeometry(.48, .72), new THREE.MeshBasicMaterial({ map: menuTex }));
    mp.position.set(...P3(ms - .05, mt, pBase + .64)); mp.rotation.y = -Math.PI / 2; grp.add(mp);

    // 3 outdoor 1:1 dining tables (0.75 m tall) + 6 sit-able chairs (0.46 m seat)
    for (const tt of [ptN + 1.05, gapN - .95, gapS + 1.10]) {
      const ts = B.s - 1.38;
      pbx(ts - .42, ts + .42, tt - .42, tt + .42, .72, .77, WOD);
      at(new THREE.CylinderGeometry(.04, .04, .72, 8), IRN, ts, tt, pBase + .36, 0);
      at(new THREE.CylinderGeometry(.26, .28, .04, 10), IRN, ts, tt, pBase + .02, 0);
      for (const ds of [-.56, .56]) {
        pbx(ts + ds - .20, ts + ds + .20, tt - .20, tt + .20, .43, .47, WOD2);
        pbx(ts + ds - .03, ts + ds + .03, tt - .16, tt + .16, 0, .44, IRN);
        pbx(ts + ds + (ds > 0 ? .16 : -.20), ts + ds + (ds > 0 ? .20 : -.16), tt - .19, tt + .19, .47, .85, IRN);
        addSeatST(ts + ds, tt, pBase + .47, -ds, 0, 0, 0, 0, openStoreHere);
      }
    }
  },

  buildInterior({ r, g, y0, y1, inw, T0, T1, front, back, S, B, quad, glow, P3, canvasTex, addSeatST, openStoreHere }) {
    const D = r.D, W = T1 - T0, H = y1 - y0;
    const BR = 0x5c3620, BR2 = 0x341e12, DARK_WOOD = 0x2a180f, RED = 0x9b1b24, RED2 = 0x73121a, BRS = 0xd2a84a, IRN = 0x1b1e23, FELT = 0x176b3a;
    const PLT = [0x1b4d2e, 0xc83a2b, 0x2b5fa3, 0xe8b923, 0xf2ede2, 0xd86b24];
    const ig = new THREE.Group();

    // 1. Grand 1:1 Historic Kress Building Interior Shell (26 m deep × 5.2 m loft ceiling)
    const floorTex = canvasTex(512, 512, (x, w, h) => {
      x.fillStyle = '#4a2e1d'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) {
        const py = i * 32;
        x.fillStyle = i % 2 ? '#563623' : '#432818';
        x.fillRect(0, py, w, 30);
        x.fillStyle = '#2a160c'; x.fillRect(0, py + 30, w, 2);
        const jx = ((i * 137) % 380) + 40;
        x.fillRect(jx, py, 2, 30);
      }
    }, true);
    floorTex.repeat.set(Math.max(4, D / 2.2), Math.max(2, W / 2.2));
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(D - .2, W - .04), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .72, metalness: .05, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    fl.rotation.x = -Math.PI / 2;
    fl.position.set(...P3((front + back) / 2, (T0 + T1) / 2, y0 + .035));
    ig.add(fl);

    const ceilM = new THREE.Mesh(new THREE.PlaneGeometry(D - .2, W - .04), new THREE.MeshStandardMaterial({ color: 0x261911, roughness: .92 }));
    ceilM.rotation.x = Math.PI / 2;
    ceilM.position.set(...P3((front + back) / 2, (T0 + T1) / 2, y1 - .03));
    ig.add(ceilM);

    // Warm roadhouse brick walls rising the full 5.2 m height (plus interior front bulkhead above the 3.5 m storefront glass)
    const brickTex = canvasTex(512, 256, (x, w, h) => {
      x.fillStyle = '#3a2219'; x.fillRect(0, 0, w, h);
      for (let r2 = 0; r2 < 10; r2++) {
        const y = r2 * 26, off = (r2 % 2) * 32;
        for (let c = -1; c < 9; c++) {
          const shades = ['#6e3424', '#5c2a1e', '#7b3c29', '#4f2419', '#673123'];
          x.fillStyle = shades[(r2 * 7 + c * 3 + 99) % shades.length];
          x.fillRect(c * 64 + off + 2, y + 2, 60, 22);
        }
      }
    }, true);
    brickTex.repeat.set(Math.max(5, Math.round(D / 3.2)), 2.4);
    const wallMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: .9, side: THREE.DoubleSide });
    const wallH = H - 1.10, wallCy = y0 + 1.12 + wallH / 2;
    const northWall = new THREE.Mesh(new THREE.PlaneGeometry(D - .35, wallH), wallMat);
    northWall.position.set(...P3((front + back) / 2, T0 + .04, wallCy));
    ig.add(northWall);
    const southWall = new THREE.Mesh(new THREE.PlaneGeometry(D - .35, wallH), wallMat);
    southWall.rotation.y = Math.PI;
    southWall.position.set(...P3((front + back) / 2, T1 - .04, wallCy));
    ig.add(southWall);
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(W - .1, wallH), wallMat);
    backWall.rotation.y = inw > 0 ? -Math.PI / 2 : Math.PI / 2;
    backWall.position.set(...P3(S(D - .06), (T0 + T1) / 2, wallCy));
    ig.add(backWall);
    // Front interior bulkhead wall above the 3.5 m storefront glass so loft ceiling seals cleanly
    if (H > 3.6) {
      const bulkH = H - 3.45;
      const frontBulk = new THREE.Mesh(new THREE.PlaneGeometry(W - .05, bulkH), wallMat);
      frontBulk.rotation.y = inw > 0 ? Math.PI / 2 : -Math.PI / 2;
      frontBulk.position.set(...P3(S(.36), (T0 + T1) / 2, y0 + 3.45 + bulkH / 2));
      ig.add(frontBulk);
    }

    // 2. Exposed Heavy Timber Loft Trusses, Industrial Ducting & Warm Green-Shaded Pendant Lamps
    const beamMat = new THREE.MeshStandardMaterial({ color: DARK_WOOD, roughness: .88 });
    const ductMat = new THREE.MeshStandardMaterial({ color: 0x3a3f46, roughness: .55, metalness: .45 });
    const shadeMat = new THREE.MeshStandardMaterial({ color: 0x1e4a2f, roughness: .35, metalness: .35 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd584 });
    // Overhead steel HVAC duct running down the center of the high ceiling
    const duct = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, D - 1.4, 12), ductMat);
    duct.rotation.z = Math.PI / 2;
    duct.position.set(...P3((front + back) / 2, (T0 + T1) / 2, y1 - .42));
    ig.add(duct);

    const mezStart = r.mezStart || Math.max(18.5, D - 6.8);
    const mezH = r.mezH || 3.15;
    for (let d = 2.0; d < D - .8; d += 2.6) {
      const bm = new THREE.Mesh(new THREE.BoxGeometry(.22, .28, W - .08), beamMat);
      bm.position.set(...P3(S(d), (T0 + T1) / 2, y1 - .16));
      ig.add(bm);
      // Side wall timber pilasters framing the bays
      for (const wt of [T0 + .12, T1 - .12]) {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(.22, H - .2, .16), beamMat);
        pil.position.set(...P3(S(d), wt, y0 + H / 2));
        ig.add(pil);
      }
      if (d < mezStart - .5) {
        const dropH = Math.max(.7, H - 3.05);
        for (const lt of [T0 + 1.15, T1 - 1.45]) {
          const rod = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, dropH, 6), beamMat);
          rod.position.set(...P3(S(d), lt, y1 - .2 - dropH / 2)); ig.add(rod);
          const shade = new THREE.Mesh(new THREE.ConeGeometry(.24, .15, 12, 1, true), shadeMat);
          shade.position.set(...P3(S(d), lt, y1 - .2 - dropH)); ig.add(shade);
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), bulbMat);
          bulb.position.set(...P3(S(d), lt, y1 - .25 - dropH)); ig.add(bulb);
        }
      }
    }

    // 3. Dark-Wood Wainscoting with Chair-Rail along Full 26 m Perimeter
    B(.4, D - .1, T0, T0 + .08, 0, 1.12, BR2);
    B(.4, D - .1, T1 - .08, T1, 0, 1.12, BR2);
    B(D - .12, D - .04, T0, T1, 0, 1.12, BR2);
    B(.4, D - .1, T0, T0 + .11, 1.11, 1.16, BR);
    B(.4, D - .1, T1 - .11, T1, 1.11, 1.16, BR);

    // 4. Dense Vintage Route 66 License-Plate & Roadhouse Wall Murals along the North Wall (2 bays!)
    const platesTex = canvasTex(1024, 384, (x, w, h) => {
      x.clearRect(0, 0, w, h);
      const tags = [
        ['#1b4d2e', '#ffe49e', 'CALIFORNIA', '66-BRNY'], ['#b82924', '#ffffff', 'ROUTE 66', 'EST 1920'],
        ['#1d4e89', '#ffd23f', 'CALIFORNIA', 'CHILI-1'], ['#f4e4b8', '#1f2933', 'ARIZONA', 'SM-1351'],
        ['#2a3a4a', '#9ee6ff', 'NEVADA', 'LA-90401'], ['#c95b1e', '#fff5d6', 'TEXAS', 'BEANERY'],
        ['#245e3b', '#ffffff', 'OREGON', 'PCH-101'], ['#6b2d5c', '#ffe28a', 'HOLLYWOOD', 'BARNEYS'],
        ['#1b3b6f', '#f4f4f0', 'ILLINOIS', 'US-66'], ['#9c1f28', '#ffdf80', 'NEW MEXICO', 'HOT-ROD'],
        ['#d9a726', '#16202a', 'CALIFORNIA', 'SURF-66'], ['#283618', '#fefae0', 'COLORADO', 'BURGER'],
      ];
      const cols = 6, rows = 3, cw = w / cols, ch = h / rows;
      for (let ry = 0; ry < rows; ry++) {
        for (let cx = 0; cx < cols; cx++) {
          const [bg, fg, st, code] = tags[(ry * cols + cx) % tags.length];
          const px = cx * cw + 8, py = ry * ch + 10, pw = cw - 16, ph = ch - 20;
          x.save();
          x.translate(px + pw / 2, py + ph / 2);
          x.rotate(((cx * 5 + ry * 7) % 5 - 2) * .025);
          x.fillStyle = bg; x.beginPath(); x.roundRect(-pw / 2, -ph / 2, pw, ph, 10); x.fill();
          x.strokeStyle = fg; x.lineWidth = 4; x.stroke();
          x.fillStyle = fg; x.font = '800 16px Nunito, sans-serif'; x.textAlign = 'center';
          x.fillText(st, 0, -ph / 2 + 22);
          x.font = '900 32px Impact, "Arial Black", sans-serif';
          x.fillText(code, 0, 16);
          x.restore();
        }
      }
    }, false);
    for (const [d0, d1] of [[1.4, 10.6], [11.2, Math.min(20.4, D - 1.2)]]) {
      if (d1 - d0 < 3) continue;
      const pp = new THREE.Mesh(new THREE.PlaneGeometry(d1 - d0, 1.75), new THREE.MeshBasicMaterial({ map: platesTex, transparent: true }));
      pp.position.set(...P3(S((d0 + d1) / 2), T0 + .09, y0 + 2.35));
      ig.add(pp);
    }

    // 5. ZONE 1 (Front & Mid South Wall, d = 1.6..12.2 m): Long Full-Service Roadhouse Bar + Dual Tap Towers + 4 Live Sports TVs
    const barEnd = Math.min(12.2, D - 2.0);
    B(1.6, barEnd, T1 - 1.52, T1 - .86, 0, 1.02, BR2);
    B(1.55, barEnd + .06, T1 - 1.62, T1 - .82, 1.02, 1.09, BR);
    B(1.6, barEnd, T1 - 1.68, T1 - 1.61, .18, .22, BRS);   // brass footrail
    // Two chrome draft beer tap towers
    for (const td of [3.8, 8.6]) {
      if (td > barEnd - .8) continue;
      B(td, td + .45, T1 - 1.32, T1 - 1.06, 1.09, 1.44, 0xc8cfd6);
      for (let k = 0; k < 5; k++) B(td + .04 + k * .08, td + .08 + k * .08, T1 - 1.38, T1 - 1.30, 1.34, 1.56, PLT[k % PLT.length]);
    }
    // Tiered backlit liquor backbar
    B(1.7, barEnd - .2, T1 - .46, T1 - .08, .92, 1.00, BR2);
    B(1.7, barEnd - .2, T1 - .38, T1 - .08, 1.36, 1.42, BR2);
    quad(glow, P3(S(1.8), T1 - .10, y0 + 1.02), P3(S(barEnd - .3), T1 - .10, y0 + 1.02), P3(S(barEnd - .3), T1 - .10, y0 + 1.35), P3(S(1.8), T1 - .10, y0 + 1.35), 0xffb347);
    for (let d = 2.0; d < barEnd - .4; d += .36) {
      B(d, d + .10, T1 - .34, T1 - .24, 1.0, 1.30, PLT[((d * 5) | 0) % PLT.length]);
      B(d + .06, d + .15, T1 - .28, T1 - .18, 1.42, 1.70, PLT[((d * 9 + 2) | 0) % PLT.length]);
    }
    // 4 Live Sports TV Screens mounted high above the bar
    const tvGames = [
      ['#1a5c2a', '#ffd23f', 'LA  5 - 3  SD', 'LIVE BASEBALL · 7TH'],
      ['#1a3566', '#ff8c24', 'LAL 98 - 94', 'LIVE BASKETBALL · Q4'],
      ['#195e3a', '#ffffff', 'LAR 24 - 17', 'SUNDAY FOOTBALL'],
      ['#143d59', '#7ef4ff', 'LAK  3 - 2', 'HOCKEY · 3RD PER'],
    ];
    const nTvs = barEnd > 10 ? 4 : 3;
    for (let k = 0; k < nTvs; k++) {
      const tvD = 2.5 + k * ((barEnd - 3.6) / Math.max(1, nTvs - 1));
      B(tvD - .62, tvD + .62, T1 - .14, T1 - .05, 2.25, 3.02, 0x14161a);
      const [bg, ac, sc, lbl] = tvGames[k % tvGames.length];
      const tvTex = canvasTex(256, 144, (x, w, h) => {
        x.fillStyle = bg; x.fillRect(0, 0, w, h);
        x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 3; x.strokeRect(14, 18, w - 28, h - 54);
        x.beginPath(); x.moveTo(w / 2, 18); x.lineTo(w / 2, h - 36); x.stroke();
        x.beginPath(); x.arc(w / 2, (h - 18) / 2, 22, 0, Math.PI * 2); x.stroke();
        x.fillStyle = 'rgba(0,0,0,.78)'; x.fillRect(0, h - 34, w, 34);
        x.fillStyle = ac; x.font = '900 16px Nunito, sans-serif'; x.textAlign = 'left'; x.fillText(sc, 10, h - 12);
        x.fillStyle = '#ffffff'; x.font = '700 12px Nunito, sans-serif'; x.textAlign = 'right'; x.fillText(lbl, w - 10, h - 13);
      }, false);
      const tvSc = new THREE.Mesh(new THREE.PlaneGeometry(1.12, .66), new THREE.MeshBasicMaterial({ map: tvTex }));
      tvSc.rotation.y = Math.PI;
      tvSc.position.set(...P3(S(tvD), T1 - .155, y0 + 2.63));
      ig.add(tvSc);
    }
    // 8 Sit-able cushioned red-leather swivel barstools (leaving clean 2.4 m wide central walkway!)
    for (let d = 2.1; d < barEnd - .3; d += 1.25) {
      B(d - .19, d + .19, T1 - 2.12, T1 - 1.74, .70, .77, RED);
      B(d - .04, d + .04, T1 - 1.97, T1 - 1.89, 0, .70, 0x22262a);
      B(d - .15, d + .15, T1 - 2.08, T1 - 1.78, .22, .25, BRS);
      addSeatST(S(d), T1 - 1.93, y0 + .77, 0, 1, 0, 0, 0, openStoreHere);
    }

    // 6. ZONE 1 & 2 (North Wall, d = 1.7..13.2 m): 4 Cozy High-Backed Red-Vinyl Diner Booths (leaves wide open access to the staircase!)
    const boothLimit = Math.min(mezStart - 5.1, D - 2.0);
    for (let d = 1.7; d + 1.9 < boothLimit; d += 2.45) {
      B(d, d + .52, T0 + .12, T0 + 1.56, 0, .46, RED);
      B(d, d + .17, T0 + .12, T0 + 1.56, .46, 1.14, RED);
      B(d + .15, d + .20, T0 + .12, T0 + 1.56, 1.10, 1.16, BR);
      B(d + .56, d + 1.40, T0 + .18, T0 + 1.50, .72, .78, BR);
      B(d + .93, d + 1.03, T0 + .78, T0 + .90, 0, .72, 0x1c1f24);
      B(d + .86, d + 1.06, T0 + .22, T0 + .38, .78, .86, 0xc8cfd6);
      B(d + .90, d + .96, T0 + .42, T0 + .48, .78, .96, 0xc8232c);
      B(d + .98, d + 1.04, T0 + .42, T0 + .48, .78, .95, 0xe8b923);
      B(d + 1.44, d + 1.96, T0 + .12, T0 + 1.56, 0, .46, RED2);
      B(d + 1.79, d + 1.96, T0 + .12, T0 + 1.56, .46, 1.14, RED);
      B(d + 1.76, d + 1.81, T0 + .12, T0 + 1.56, 1.10, 1.16, BR);
      addSeatST(S(d + .32), T0 + .86, y0 + .46, S(d + .98) - S(d + .32), 0, 0, 0, 0, openStoreHere);
      addSeatST(S(d + 1.64), T0 + .86, y0 + .46, S(d + .98) - S(d + 1.64), 0, 0, 0, 0, openStoreHere);
    }

    // 7. ZONE 3 (Rear Game Hall, d = 15.5..24.0 m): 2 Full-Size 1:1 Green-Felt Pool Tables + Overhead Pool Lamps + Cue Rack!
    if (D >= 18) {
      const poolSpots = [
        [16.8, (T0 + T1) / 2 + .3],
        [21.4, (T0 + T1) / 2 + .3],
      ];
      for (const [pd, pt] of poolSpots) {
        if (pd + 1.6 > D - 1.0) continue;
        // 1:1 8-ft billiard table: 2.50 m long (along depth) × 1.36 m wide, 0.81 m tall!
        B(pd - 1.25, pd + 1.25, pt - .68, pt + .68, .66, .80, BR2);
        B(pd - 1.14, pd + 1.14, pt - .57, pt + .57, .79, .82, FELT);
        // 4 chunky carved wood legs
        for (const dx of [-1.06, 1.06]) for (const dt of [-.52, .52]) B(pd + dx - .09, pd + dx + .09, pt + dt - .09, pt + dt + .09, 0, .68, DARK_WOOD);
        // 6 dark pocket cutouts + colorful billiard balls racked on the felt!
        for (const dx of [-1.14, 0, 1.14]) for (const dt of [-.56, .56]) B(pd + dx - .05, pd + dx + .05, pt + dt - .05, pt + dt + .05, .80, .83, 0x111316);
        const balls = [[-.55, 0, 0xf6f6f2], [.45, 0, 0xe8b923], [.55, -.07, 0x1e60a8], [.55, .07, 0xc82828], [.65, -.14, 0x7b2cbf], [.65, 0, 0x16181c], [.65, .14, 0x2b8a3e]];
        for (const [bx2, bt2, col] of balls) {
          const bl = new THREE.Mesh(new THREE.SphereGeometry(.032, 7, 5), new THREE.MeshStandardMaterial({ color: col, roughness: .22 }));
          bl.position.set(...P3(S(pd + bx2), pt + bt2, y0 + .85));
          ig.add(bl);
        }
        // Classic hanging stained-glass pool-table lamp bar directly overhead (y0 + 2.25 m — clear above 1.75 m players!)
        const lampY = pd >= mezStart - .6 ? y0 + 2.55 : y0 + 2.38;
        const ceilAnchor = pd >= mezStart - .6 ? y0 + 3.12 : y1 - .16;
        const barLen = 1.65;
        const lBar = new THREE.Mesh(new THREE.BoxGeometry(barLen, .04, .05), new THREE.MeshStandardMaterial({ color: BRS, metalness: .6, roughness: .35 }));
        lBar.position.set(...P3(S(pd), pt, lampY + .18)); ig.add(lBar);
        for (const dx of [-.65, .65]) {
          const ch = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, Math.max(.2, ceilAnchor - (lampY + .18)), 6), beamMat);
          ch.position.set(...P3(S(pd + dx), pt, (ceilAnchor + lampY + .18) / 2)); ig.add(ch);
        }
        for (const dx of [-.55, 0, .55]) {
          const sh = new THREE.Mesh(new THREE.ConeGeometry(.22, .16, 8, 1, true), shadeMat);
          sh.position.set(...P3(S(pd + dx), pt, lampY + .08)); ig.add(sh);
          const bb = new THREE.Mesh(new THREE.SphereGeometry(.06, 7, 5), bulbMat);
          bb.position.set(...P3(S(pd + dx), pt, lampY + .03)); ig.add(bb);
        }
      }
      // Wall-mounted wooden pool cue rack on south wall next to the pool tables
      B(16.0, 17.6, T1 - .14, T1 - .06, .35, 1.95, BR2);
      for (let k = 0; k < 6; k++) B(16.2 + k * .24, 16.24 + k * .24, T1 - .17, T1 - .13, .42, 1.88, 0xd8b47c);
      // High-top sports pub tables along south wall between bar and pool hall (d = 13.4..15.2 m)
      for (const td of [13.5, 15.1]) {
        if (td > D - 4) continue;
        B(td - .36, td + .36, T1 - 1.25, T1 - .53, .98, 1.04, BR);
        B(td - .05, td + .05, T1 - .94, T1 - .84, 0, .98, IRN);
        for (const dt of [-.62, .62]) {
          if (T1 - .89 + dt > T1 - .25) continue;
          B(td - .16, td + .16, T1 - .89 + dt - .16, T1 - .89 + dt + .16, .68, .74, RED);
          B(td - .03, td + .03, T1 - .89 + dt - .03, T1 - .89 + dt + .03, 0, .68, IRN);
          addSeatST(S(td), T1 - .89 + dt, y0 + .74, 0, -dt, 0, 0, 0, openStoreHere);
        }
      }
    }

    // 8. Walkable 2nd-Floor Timber Mezzanine Overlook + Grand Staircase (d = mezStart-4.8 .. D, y = 3.15 m)!
    if (D >= 20 && H >= 4.8) {
      const mezY = y0 + mezH, mezD = D - mezStart - .15;
      const stX0 = mezStart - 4.8, stX1 = mezStart + .10, stT0 = T0 + .08, stT1 = T0 + 1.55, stW = stT1 - stT0;
      const railMat = new THREE.MeshStandardMaterial({ color: IRN, roughness: .45, metalness: .55 });
      const woodMat = new THREE.MeshStandardMaterial({ color: BR, roughness: .7 });
      const darkWoodMat = new THREE.MeshStandardMaterial({ color: BR2, roughness: .82 });

      // Grand walkable 15-step wooden staircase along the North wall leading right up to the 2nd floor!
      const nSteps = 15;
      for (let i = 0; i < nSteps; i++) {
        const u0 = i / nSteps, u1 = (i + 1) / nSteps;
        const sd0 = stX0 + u0 * (stX1 - stX0), sd1 = stX0 + u1 * (stX1 - stX0);
        const sy = y0 + u1 * mezH;
        const step = new THREE.Mesh(new THREE.BoxGeometry(sd1 - sd0 + .04, .18, stW), woodMat);
        step.position.set(...P3(S((sd0 + sd1) / 2), (stT0 + stT1) / 2, sy - .08));
        ig.add(step);
      }
      // Solid timber stair stringer + sloped black-iron handrail along the open inner edge of the stairs
      const stLen = Math.hypot(stX1 - stX0, mezH), stPitch = Math.atan2(mezH, stX1 - stX0);
      const stringer = new THREE.Mesh(new THREE.BoxGeometry(stLen, .26, .10), darkWoodMat);
      stringer.position.set(...P3(S((stX0 + stX1) / 2), stT1, y0 + mezH / 2 - .10));
      stringer.rotation.z = inw > 0 ? stPitch : -stPitch;
      ig.add(stringer);
      const stRail = new THREE.Mesh(new THREE.BoxGeometry(stLen, .06, .07), woodMat);
      stRail.position.set(...P3(S((stX0 + stX1) / 2), stT1, y0 + mezH / 2 + .92));
      stRail.rotation.z = inw > 0 ? stPitch : -stPitch;
      ig.add(stRail);
      for (let i = 0; i <= 7; i++) {
        const u = i / 7, sd = stX0 + u * (stX1 - stX0), sy = y0 + u * mezH;
        const p = new THREE.Mesh(new THREE.BoxGeometry(.04, .96, .04), railMat);
        p.position.set(...P3(S(sd), stT1, sy + .45));
        ig.add(p);
      }
      // Glowing '↗ 2ND FLOOR MEZZANINE' directional sign right at the foot of the stairs!
      const upTex = canvasTex(384, 96, (x, w, h) => {
        x.fillStyle = '#1b4d2e'; x.fillRect(0, 0, w, h);
        x.strokeStyle = '#ffe49e'; x.lineWidth = 5; x.strokeRect(5, 5, w - 10, h - 10);
        x.fillStyle = '#ffe49e'; x.font = '900 30px Nunito, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText('↗ 2ND FLOOR MEZZANINE', w / 2, h / 2 + 2);
      }, false);
      const upSign = new THREE.Mesh(new THREE.PlaneGeometry(1.45, .36), new THREE.MeshBasicMaterial({ map: upTex }));
      upSign.rotation.y = inw > 0 ? -Math.PI / 2 : Math.PI / 2;
      upSign.position.set(...P3(S(stX0 - .06), (stT0 + stT1) / 2, y0 + 2.38));
      ig.add(upSign);

      // Walkable 2nd-floor mezzanine deck (top surface flush at y0 + mezH) + support columns
      const deck = new THREE.Mesh(new THREE.BoxGeometry(mezD, .20, W - .08), darkWoodMat);
      deck.position.set(...P3(S(mezStart + mezD / 2), (T0 + T1) / 2, mezY - .10));
      ig.add(deck);
      const mezFloor = new THREE.Mesh(new THREE.PlaneGeometry(mezD - .06, W - .12), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .72, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      mezFloor.rotation.x = -Math.PI / 2;
      mezFloor.position.set(...P3(S(mezStart + mezD / 2), (T0 + T1) / 2, mezY + .012));
      ig.add(mezFloor);
      for (const ct of [stT1 + .15, T1 - .35]) {
        B(mezStart - .10, mezStart + .16, ct - .12, ct + .12, 0, mezH - .15, DARK_WOOD);
      }
      // Black-iron balustrade railing overlooking the main hall (leaves clean open landing at the top of the stairs: T0..stT1!)
      const rT0 = stT1 + .05, rT1 = T1 - .10;
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(.10, .07, rT1 - rT0), woodMat);
      topRail.position.set(...P3(S(mezStart + .06), (rT0 + rT1) / 2, mezY + 1.02));
      ig.add(topRail);
      for (let t = rT0; t <= rT1; t += .28) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(.035, .98, .035), railMat);
        post.position.set(...P3(S(mezStart + .06), t, mezY + .51));
        ig.add(post);
      }
      // Upstairs sit-able mezzanine balcony cocktail tables & chairs overlooking the entire bar & pool hall!
      for (const mt of [stT1 + 1.35, (stT1 + T1) / 2 + .55, T1 - 1.15]) {
        if (mt > T1 - .7) continue;
        const md = mezStart + 2.3;
        const tbl = new THREE.Mesh(new THREE.BoxGeometry(.84, .06, .84), woodMat);
        tbl.position.set(...P3(S(md), mt, mezY + .76)); ig.add(tbl);
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .74, 8), railMat);
        ped.position.set(...P3(S(md), mt, mezY + .38)); ig.add(ped);
        for (const ds of [-.58, .58]) {
          const seat = new THREE.Mesh(new THREE.BoxGeometry(.38, .06, .38), new THREE.MeshStandardMaterial({ color: RED, roughness: .5 }));
          seat.position.set(...P3(S(md + ds), mt, mezY + .45)); ig.add(seat);
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .44, 6), railMat);
          leg.position.set(...P3(S(md + ds), mt, mezY + .22)); ig.add(leg);
          addSeatST(S(md + ds), mt, mezY + .48, -ds * inw, 0, 0, 0, 0, openStoreHere);
        }
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), bulbMat);
        lamp.position.set(...P3(S(md), mt, y1 - .38)); ig.add(lamp);
      }
      // Warm overhead mezzanine light strip + classic upstairs 'ROUTE 66 LOUNGE' neon sign on the back wall!
      quad(glow, P3(S(mezStart + 1.1), T0 + 1.1, y1 - .06), P3(S(mezStart + 1.5), T0 + 1.1, y1 - .06), P3(S(mezStart + 1.5), T1 - 1.1, y1 - .06), P3(S(mezStart + 1.1), T1 - 1.1, y1 - .06), 0xffe4a8);
      quad(glow, P3(S(D - 1.4), T0 + 1.1, y1 - .06), P3(S(D - 1.0), T0 + 1.1, y1 - .06), P3(S(D - 1.0), T1 - 1.1, y1 - .06), P3(S(D - 1.4), T1 - 1.1, y1 - .06), 0xffe4a8);
      const mezNeonTex = canvasTex(640, 160, (x, w, h) => {
        x.fillStyle = '#180d0b'; x.fillRect(0, 0, w, h);
        x.strokeStyle = '#2ef2ff'; x.lineWidth = 6; x.beginPath(); x.roundRect(10, 10, w - 20, h - 20, 20); x.stroke();
        x.shadowColor = '#ffd23f'; x.shadowBlur = 14;
        x.fillStyle = '#ffe999'; x.font = '900 44px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText('★ 2ND FLOOR LOUNGE · ROUTE 66 ★', w / 2, h / 2 + 2);
      }, false);
      const mezNeon = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(4.6, W - 1.2), 1.05), new THREE.MeshBasicMaterial({ map: mezNeonTex }));
      mezNeon.rotation.y = inw > 0 ? -Math.PI / 2 : Math.PI / 2;
      mezNeon.position.set(...P3(S(D - .14), (T0 + T1) / 2, mezY + 1.65));
      ig.add(mezNeon);
      // Large oversized sports screen hanging over the right half of the mezzanine fascia (doesn't block balcony view!)
      const bigTex = canvasTex(512, 256, (x, w, h) => {
        x.fillStyle = '#113a21'; x.fillRect(0, 0, w, h);
        x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 4; x.strokeRect(20, 20, w - 40, h - 70);
        for (let lx = 60; lx < w - 50; lx += 44) { x.beginPath(); x.moveTo(lx, 20); x.lineTo(lx, h - 50); x.stroke(); }
        x.fillStyle = 'rgba(0,0,0,.82)'; x.fillRect(0, h - 50, w, 50);
        x.fillStyle = '#ffd23f'; x.font = '900 26px Nunito, sans-serif'; x.textAlign = 'left'; x.fillText("GAME DAY AT BARNEY'S", 18, h - 17);
        x.fillStyle = '#7dffb3'; x.font = '800 20px Nunito, sans-serif'; x.textAlign = 'right'; x.fillText('LIVE HD', w - 18, h - 18);
      }, false);
      const bigFrame = new THREE.Mesh(new THREE.BoxGeometry(.10, 1.15, 2.2), railMat);
      bigFrame.position.set(...P3(S(mezStart - .06), (rT0 + rT1) / 2, mezY + 1.85)); ig.add(bigFrame);
      const bigSc = new THREE.Mesh(new THREE.PlaneGeometry(2.06, 1.02), new THREE.MeshBasicMaterial({ map: bigTex }));
      bigSc.rotation.y = inw > 0 ? -Math.PI / 2 : Math.PI / 2;
      bigSc.position.set(...P3(S(mezStart - .12), (rT0 + rT1) / 2, mezY + 1.85)); ig.add(bigSc);
    }

    // 9. Signature Glowing Multi-Color Roadhouse Neon Marquee on Back Wall
    const neonTex = canvasTex(768, 256, (x, w, h) => {
      x.fillStyle = '#180d0b'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#ff4b3e'; x.lineWidth = 8; x.beginPath(); x.roundRect(12, 12, w - 24, h - 24, 24); x.stroke();
      x.strokeStyle = '#38f48c'; x.lineWidth = 3; x.beginPath(); x.roundRect(24, 24, w - 48, h - 48, 16); x.stroke();
      x.shadowColor = '#ffd23f'; x.shadowBlur = 16;
      x.fillStyle = '#ffe999'; x.font = '900 58px Georgia, serif'; x.textAlign = 'center';
      x.fillText("BARNEY'S BEANERY", w / 2, 102);
      x.shadowColor = '#38f48c'; x.shadowBlur = 12;
      x.fillStyle = '#7dffb3'; x.font = '900 32px Nunito, sans-serif';
      x.fillText('★ FAMOUS CHILI · BURGERS · ROUTE 66 ★', w / 2, 166);
      x.shadowBlur = 0; x.fillStyle = '#ff9f87'; x.font = '800 24px Nunito, sans-serif';
      x.fillText('EST. 1920 · SANTA MONICA', w / 2, 212);
    }, false);
    const neonMesh = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(4.8, W - 1.0), 1.52), new THREE.MeshBasicMaterial({ map: neonTex }));
    neonMesh.rotation.y = inw > 0 ? -Math.PI / 2 : Math.PI / 2;
    neonMesh.position.set(...P3(S(D - .14), (T0 + T1) / 2, y0 + (D >= 20 ? 2.15 : 2.26)));
    ig.add(neonMesh);

    g.add(ig);
    return true;
  },
};
