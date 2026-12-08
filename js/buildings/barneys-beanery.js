// Earthskip — Barney's Beanery (1351 3rd St Promenade, Santa Monica)
// Photo-accurate 1:1 exterior & 2-story interior built from real Google Places photos of 1351 3rd St Promenade:
// - Exterior: continuous green/white striped awning with 'Barney's Beanery' valance, green/white striped patio fence
//   with wooden flower boxes, rainbow-striped outdoor booths, white/lime-green umbrellas, bronze patio heater & '1351' pier sign.
// - 1st Floor: long honey-wood bar on the LEFT with glowing crimson backbar, fluted red-lit columns, 35+ beer tap handles,
//   checkered 'BARNEY'S BEANERY SANTA MONICA' arch, lava lamps on the bar, stacked sports TVs & big projection screen;
//   iconic yellow 'THE ORIGINAL Barney's Beanery' wall mural & rainbow-striped vinyl booths on the RIGHT;
//   angled ceiling chutes plastered in hundreds of vintage license plates draped in multicolor fairy lights & red glass pendants.
// - 2nd Floor (walkable via right-wall staircase): full upstairs pool hall with 2 green-felt pool tables, stained-glass pool lamps,
//   wall cue rack, rainbow lounge booths & balcony railing overlooking the entire bar and license-plate ceiling below!
import * as THREE from 'three';

function makeRainbowTex(canvasTex) {
  return canvasTex(256, 128, (x, w, h) => {
    const cols = ['#c9242b', '#e66a1f', '#f0c420', '#2b9348', '#2274a5', '#8c3b2b', '#d62828', '#f77f00', '#fcbf49', '#2a9d8f', '#264653', '#b5179e'];
    const sw = w / cols.length;
    for (let i = 0; i < cols.length; i++) {
      const gd = x.createLinearGradient(i * sw, 0, (i + 1) * sw, 0);
      gd.addColorStop(0, 'rgba(0,0,0,.22)');
      gd.addColorStop(.25, 'rgba(255,255,255,.14)');
      gd.addColorStop(.55, 'rgba(255,255,255,.04)');
      gd.addColorStop(1, 'rgba(0,0,0,.28)');
      x.fillStyle = cols[i];
      x.fillRect(i * sw, 0, sw + 1, h);
      x.fillStyle = gd;
      x.fillRect(i * sw, 0, sw + 1, h);
    }
    x.fillStyle = 'rgba(0,0,0,.18)';
    x.fillRect(0, h - 8, w, 8);
  }, true);
}

function makePlatesCeilingTex(canvasTex) {
  return canvasTex(1024, 512, (x, w, h) => {
    x.fillStyle = '#382012';
    x.fillRect(0, 0, w, h);
    const plates = [
      ['#c8232c', '#f8f2e4', 'ILLINOIS 1952', '365 182'],
      ['#9e1f26', '#ffffff', 'MISSOURI', 'RNZ 108'],
      ['#152847', '#f6c744', 'DELAWARE', 'PC 3369'],
      ['#1b3b6f', '#ffe066', 'MICHIGAN', 'TDL 866'],
      ['#e8b923', '#16202a', 'WISCONSIN', 'KD 9780'],
      ['#f4efe2', '#b82924', 'TEXAS', 'C93-XZG'],
      ['#d65a28', '#fff5d6', 'SOUTH DAKOTA', '52L 345'],
      ['#eef4f8', '#1f5b38', 'WASHINGTON', '634-PWQ'],
      ['#1b4d2e', '#ffe49e', 'CALIFORNIA', '66-BRNY'],
      ['#f5e4b4', '#1d3557', 'COLORADO', '2281-IT'],
      ['#c9382b', '#ffeb99', 'ARIZONA', 'SM-1351'],
      ['#264653', '#9ee6ff', 'NEVADA', 'LA-90401'],
      ['#e9c46a', '#2a180f', 'NEW JERSEY', 'M56-26B'],
      ['#2d6a4f', '#ffffff', 'OREGON', 'PCH-101'],
      ['#6b2d5c', '#ffe28a', 'PENNSYLVANIA', 'PA 2802'],
      ['#b5172a', '#ffffff', 'ROUTE 66', 'EST 1920'],
    ];
    const cols = 8, rows = 4, cw = w / cols, ch = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const [bg, fg, st, num] = plates[(r * cols + c * 3 + r) % plates.length];
        const px = c * cw + 4, py = r * ch + 5, pw = cw - 8, ph = ch - 10;
        x.save();
        x.translate(px + pw / 2, py + ph / 2);
        x.rotate((((c * 7 + r * 5) % 5) - 2) * .022);
        x.fillStyle = bg;
        x.beginPath(); x.roundRect(-pw / 2, -ph / 2, pw, ph, 7); x.fill();
        x.strokeStyle = fg; x.lineWidth = 3; x.stroke();
        x.fillStyle = fg; x.font = '800 12px Nunito, sans-serif'; x.textAlign = 'center';
        x.fillText(st, 0, -ph / 2 + 19);
        x.font = '900 26px Impact, "Arial Black", sans-serif';
        x.fillText(num, 0, 14);
        x.restore();
      }
    }
  }, true);
}

export const BARNEYS_BEANERY = {
  name: "Barney's Beanery",
  address: '1351 3rd St Promenade, Santa Monica, CA',

  buildExterior({ B, g, grp, P3, bx, at, landH, canvasTex, addSeatST, openStoreHere }) {
    const pBase = landH(B.s - 1.3, -453.0);
    const IRN = 0x1d2126, WOD = 0x8e5630, WOD2 = 0x5c361e, GRN = 0x1e5c36, GRN2 = 0x2b6e42, LIME = 0x6ca33b, CRM = 0xf4f2ea;
    const pbx = (s0, s1, t0, t1, y0, y1, hex) => bx(s0, s1, t0, t1, y0, y1, hex, pBase);
    const eg = new THREE.Group();

    // 1. ONE continuous wide green-and-white striped awning (bb_real_4.jpg) + 'Barney's Beanery' valance lettering!
    const aPos = [], aCol = [], ccA = new THREE.Color();
    const aQuad = (a, b, c, d, hex) => {
      aPos.push(...a, ...b, ...c, ...a, ...c, ...d);
      ccA.setHex(hex);
      for (let q = 0; q < 6; q++) aCol.push(ccA.r, ccA.g, ccA.b);
    };
    const ta0 = B.t0 + .15, ta1 = B.t0 + 7.85, segs = 15, sw = (ta1 - ta0) / segs;
    const sW = B.s - .04, sF = B.s - 1.95, yTop = pBase + 3.55, yFr = pBase + 2.82, yVal = pBase + 2.52;
    for (let j = 0; j < segs; j++) {
      const sa = ta0 + j * sw, sb = sa + sw, hx = j % 2 ? CRM : GRN;
      aQuad(P3(sW, sa, yTop), P3(sW, sb, yTop), P3(sF, sb, yFr), P3(sF, sa, yFr), hx);
      aQuad(P3(sF, sa, yFr), P3(sF, sb, yFr), P3(sF, sb, yVal), P3(sF, sa, yVal), hx);
    }
    aQuad(P3(sW, ta0, yTop), P3(sF, ta0, yFr), P3(sW, ta0, yFr), P3(sW, ta0, yFr), GRN);
    aQuad(P3(sW, ta1, yTop), P3(sW, ta1, yFr), P3(sF, ta1, yFr), P3(sF, ta1, yFr), GRN);
    const aGeo = new THREE.BufferGeometry();
    aGeo.setAttribute('position', new THREE.Float32BufferAttribute(aPos, 3));
    aGeo.setAttribute('color', new THREE.Float32BufferAttribute(aCol, 3));
    aGeo.computeVertexNormals();
    g.add(new THREE.Mesh(aGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, side: THREE.DoubleSide })));

    // White valance sign strip reading "Barney's Beanery" in green serif (exact match to bb_real_4.jpg!)
    const valTex = canvasTex(512, 72, (x, w, h) => {
      x.fillStyle = '#f6f5ee'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#1b5531'; x.font = 'italic 900 44px Georgia, serif';
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText("Barney's Beanery", w / 2, h / 2 + 2);
    }, false);
    const valSign = new THREE.Mesh(new THREE.PlaneGeometry(2.85, .28), new THREE.MeshBasicMaterial({ map: valTex }));
    valSign.position.set(...P3(sF - .02, (ta0 + ta1) / 2, pBase + 2.67));
    valSign.rotation.y = -Math.PI / 2;
    eg.add(valSign);

    // Warm string-light bulbs under awning edge
    const bulbM = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
    for (let t = ta0 + .3; t <= ta1 - .3; t += .58) {
      const bm = new THREE.Mesh(new THREE.SphereGeometry(.04, 6, 5), bulbM);
      bm.position.set(...P3(sF + .08, t, pBase + 2.68));
      eg.add(bm);
    }

    // Vertical '1351' address strip on the right pillar + transom plaque (bb_real_4.jpg)
    const numTex = canvasTex(128, 256, (x, w, h) => {
      x.fillStyle = '#d8ccb2'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#241c16'; x.font = '900 50px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      ['1', '3', '5', '1'].forEach((ch, idx) => x.fillText(ch, w / 2, 42 + idx * 56));
    }, false);
    const numP = new THREE.Mesh(new THREE.PlaneGeometry(.24, .74), new THREE.MeshBasicMaterial({ map: numTex }));
    numP.position.set(...P3(B.s - .14, ta1 - .14, pBase + 2.18));
    numP.rotation.y = -Math.PI / 2;
    eg.add(numP);

    // 2. Iconic GREEN-AND-WHITE VERTICAL-STRIPED WOOD PATIO FENCE + WOODEN FLOWER BOXES (bb_real_4.jpg!)
    const pS = B.s - 2.68, ptN = B.t0 + .22, ptS = B.t0 + 7.72, gapN = -454.15, gapS = -451.85;
    const drawStripedFence = (tA, tB) => {
      pbx(pS - .06, pS + .06, tA, tB, .94, 1.03, GRN);
      pbx(pS - .05, pS + .05, tA, tB, 0, .24, GRN);
      let k = 0;
      for (let t = tA + .06; t < tB - .12; t += .22, k++) {
        pbx(pS - .035, pS + .035, t, Math.min(tB - .04, t + .18), .24, .94, k % 2 ? CRM : GRN2);
      }
      // Rustic wooden planter box hanging on the Promenade side bursting with colorful flowers!
      const fbLen = Math.min(1.55, Math.max(.85, tB - tA - .45)), fm = (tA + tB) / 2;
      pbx(pS - .28, pS - .05, fm - fbLen / 2, fm + fbLen / 2, .64, .88, WOD);
      pbx(pS - .30, pS - .04, fm - fbLen / 2 - .02, fm + fbLen / 2 + .02, .86, .90, WOD2);
      const flCols = [0xe63946, 0x9b5de5, 0xff9f1c, 0xf8f9fa, 0xf15bb5, 0xffd166];
      for (let ft = fm - fbLen / 2 + .14, fi = 0; ft < fm + fbLen / 2 - .08; ft += .22, fi++) {
        at(new THREE.SphereGeometry(.11, 6, 5), 0x2d6a36, pS - .16, ft, pBase + .93, 0);
        at(new THREE.SphereGeometry(.075, 6, 5), flCols[fi % flCols.length], pS - .19, ft + .03, pBase + 1.00, 0);
      }
    };
    drawStripedFence(ptN, gapN);
    drawStripedFence(gapS, ptS);
    // Side return fences closing both patio ends cleanly to the building wall
    for (const rt of [ptN, ptS]) {
      pbx(pS, B.s, rt - .06, rt + .06, .94, 1.03, GRN);
      pbx(pS, B.s, rt - .05, rt + .05, 0, .24, GRN);
      let k = 0;
      for (let rs = pS + .08; rs < B.s - .12; rs += .24, k++) {
        pbx(rs, Math.min(B.s - .04, rs + .20), rt - .035, rt + .035, .24, .94, k % 2 ? CRM : GRN2);
      }
    }

    // 3. RAINBOW-STRIPED VINYL BOOTHS RIGHT ON THE OUTDOOR PATIO! (bb_real_4.jpg!)
    const rainbowMat = new THREE.MeshStandardMaterial({ map: makeRainbowTex(canvasTex), roughness: .42 });
    const woodMat = new THREE.MeshStandardMaterial({ color: WOD, roughness: .72 });
    const woodDarkMat = new THREE.MeshStandardMaterial({ color: WOD2, roughness: .78 });
    for (const [tt, hasBack] of [[ptN + 1.15, true], [gapN - .95, true], [gapS + 1.12, false]]) {
      const ts = B.s - 1.38;
      // Warm wood patio dining table + tabletop condiments
      pbx(ts - .44, ts + .44, tt - .46, tt + .46, .72, .77, WOD);
      at(new THREE.CylinderGeometry(.04, .04, .72, 8), IRN, ts, tt, pBase + .36, 0);
      at(new THREE.CylinderGeometry(.26, .28, .04, 10), IRN, ts, tt, pBase + .02, 0);
      pbx(ts - .06, ts + .02, tt - .10, tt - .02, .77, .94, 0xc8232c);   // ketchup
      pbx(ts + .04, ts + .12, tt - .10, tt - .02, .77, .93, 0xe8b923);   // mustard
      // Sit-able rainbow-striped wooden booths flanking the patio table!
      for (const ds of [-.68, .68]) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(.44, .12, 1.05), rainbowMat);
        seat.position.set(...P3(ts + ds, tt, pBase + .42)); eg.add(seat);
        const base = new THREE.Mesh(new THREE.BoxGeometry(.44, .36, 1.05), woodDarkMat);
        base.position.set(...P3(ts + ds, tt, pBase + .18)); eg.add(base);
        if (hasBack || ds < 0) {
          const backCush = new THREE.Mesh(new THREE.BoxGeometry(.14, .68, 1.02), rainbowMat);
          backCush.position.set(...P3(ts + ds + (ds > 0 ? .18 : -.18), tt, pBase + .80)); eg.add(backCush);
          const backWood = new THREE.Mesh(new THREE.BoxGeometry(.06, .76, 1.08), woodMat);
          backWood.position.set(...P3(ts + ds + (ds > 0 ? .26 : -.26), tt, pBase + .82)); eg.add(backWood);
        }
        addSeatST(ts + ds, tt, pBase + .48, -ds, 0, 0, 0, 0, openStoreHere);
      }
    }

    // 4. Three Patio Umbrellas (White, Lime-Green, White) + Tall Bronze Patio Heat Lamp (bb_real_4.jpg!)
    for (const [ut, col] of [[ptN + 1.05, CRM], [gapN - .65, LIME], [gapS + 1.05, CRM]]) {
      const us = B.s - 1.55;
      at(new THREE.CylinderGeometry(.03, .035, 2.48, 8), 0x8b6a48, us, ut, pBase + 1.24, 0);
      at(new THREE.ConeGeometry(1.18, .40, 8), col, us, ut, pBase + 2.46, Math.PI / 8);
    }
    // Classic tall bronze mushroom standing patio heater on the south-front corner
    const hs = pS - .18, ht = ptS - .12;
    at(new THREE.CylinderGeometry(.24, .26, .82, 12), 0x6b4a36, hs, ht, pBase + .41, 0);
    at(new THREE.CylinderGeometry(.045, .05, 1.35, 8), 0x8c6348, hs, ht, pBase + 1.48, 0);
    at(new THREE.CylinderGeometry(.14, .14, .34, 10), 0x2b2420, hs, ht, pBase + 2.26, 0);
    at(new THREE.ConeGeometry(.44, .14, 14), 0x9c7254, hs, ht, pBase + 2.48, 0);

    g.add(eg);
  },

  buildInterior({ r, g, y0, y1, inw, T0, T1, front, back, S, B, quad, glow, P3, canvasTex, addSeatST, openStoreHere }) {
    const D = r.D, W = T1 - T0, H = y1 - y0;
    const mezStart = r.mezStart || Math.max(17.6, D - 8.4);
    const mezH = r.mezH || 3.15;
    const BR = 0x7e4d2b, HONEY = 0xa86c36, BR2 = 0x3b2214, DARK_WOOD = 0x26150c, RED = 0xb81d24, IRN = 0x1a1d22, BRS = 0xd4aa4a, FELT = 0x166e3a;
    const PLT = [0x1b4d2e, 0xc83a2b, 0x2b5fa3, 0xe8b923, 0xf2ede2, 0xd86b24];
    const ig = new THREE.Group();

    const rainbowMat = new THREE.MeshStandardMaterial({ map: makeRainbowTex(canvasTex), roughness: .42 });
    const platesCeilTex = makePlatesCeilingTex(canvasTex);
    platesCeilTex.repeat.set(3, 1);
    const platesMat = new THREE.MeshStandardMaterial({ map: platesCeilTex, roughness: .52, metalness: .25, side: THREE.DoubleSide });
    const honeyMat = new THREE.MeshStandardMaterial({ color: HONEY, roughness: .45 });
    const woodMat = new THREE.MeshStandardMaterial({ color: BR, roughness: .72 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: DARK_WOOD, roughness: .88 });
    const railMat = new THREE.MeshStandardMaterial({ color: IRN, roughness: .45, metalness: .55 });

    // 1. Warm Honey-Amber Hardwood Plank Floor + Moody Dark Ceiling + Warm Roadhouse Brick Walls
    const floorTex = canvasTex(512, 512, (x, w, h) => {
      x.fillStyle = '#5a3822'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) {
        const py = i * 32;
        x.fillStyle = i % 2 ? '#684228' : '#4f301c';
        x.fillRect(0, py, w, 30);
        x.fillStyle = '#2e190d'; x.fillRect(0, py + 30, w, 2);
        x.fillRect(((i * 137) % 380) + 40, py, 2, 30);
      }
    }, true);
    floorTex.repeat.set(Math.max(4, D / 2.2), Math.max(2, W / 2.2));
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(D - .2, W - .04), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .68, metalness: .06, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    fl.rotation.x = -Math.PI / 2;
    fl.position.set(...P3((front + back) / 2, (T0 + T1) / 2, y0 + .035));
    ig.add(fl);

    const ceilM = new THREE.Mesh(new THREE.PlaneGeometry(D - .2, W - .04), new THREE.MeshStandardMaterial({ color: 0x24150e, roughness: .92 }));
    ceilM.rotation.x = Math.PI / 2;
    ceilM.position.set(...P3((front + back) / 2, (T0 + T1) / 2, y1 - .03));
    ig.add(ceilM);

    const brickTex = canvasTex(512, 256, (x, w, h) => {
      x.fillStyle = '#381f17'; x.fillRect(0, 0, w, h);
      for (let r2 = 0; r2 < 10; r2++) {
        const y = r2 * 26, off = (r2 % 2) * 32;
        for (let c = -1; c < 9; c++) {
          const shades = ['#6e3222', '#5b271c', '#7a3b28', '#4f2218', '#662f21'];
          x.fillStyle = shades[(r2 * 7 + c * 3 + 99) % shades.length];
          x.fillRect(c * 64 + off + 2, y + 2, 60, 22);
        }
      }
    }, true);
    brickTex.repeat.set(Math.max(5, Math.round(D / 3.2)), 2.5);
    const wallMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: .9, side: THREE.DoubleSide });
    const wallH = H - 1.05, wallCy = y0 + 1.08 + wallH / 2;
    const northWall = new THREE.Mesh(new THREE.PlaneGeometry(D - .35, wallH), wallMat);
    northWall.position.set(...P3((front + back) / 2, T0 + .04, wallCy)); ig.add(northWall);
    const southWall = new THREE.Mesh(new THREE.PlaneGeometry(D - .35, wallH), wallMat);
    southWall.rotation.y = Math.PI;
    southWall.position.set(...P3((front + back) / 2, T1 - .04, wallCy)); ig.add(southWall);
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(W - .1, wallH), wallMat);
    backWall.rotation.y = inw > 0 ? -Math.PI / 2 : Math.PI / 2;
    backWall.position.set(...P3(S(D - .06), (T0 + T1) / 2, wallCy)); ig.add(backWall);
    if (H > 3.6) {
      const bulkH = H - 3.45;
      const frontBulk = new THREE.Mesh(new THREE.PlaneGeometry(W - .05, bulkH), wallMat);
      frontBulk.rotation.y = inw > 0 ? Math.PI / 2 : -Math.PI / 2;
      frontBulk.position.set(...P3(S(.36), (T0 + T1) / 2, y0 + 3.45 + bulkH / 2)); ig.add(frontBulk);
    }

    // Perimeter dark-wood wainscoting
    B(.4, D - .1, T0, T0 + .08, 0, 1.08, BR2);
    B(.4, D - .1, T1 - .08, T1, 0, 1.08, BR2);
    B(D - .12, D - .04, T0, T1, 0, 1.08, BR2);

    // 2. SIGNATURE ANGLED LICENSE-PLATE CEILING CHUTES + MULTICOLOR FAIRY STRING LIGHTS + RED GLASS PENDANTS (bb_real_1.jpg & bb_real_3.jpg!)
    const chuteLen = Math.min(mezStart - .8, 16.5);
    const chuteMid = 1.0 + chuteLen / 2;
    // Two angled timber baffles sloping overhead down the center-left and center-right plastered edge-to-edge in vintage license plates!
    for (const [ct, tilt] of [[(T0 + T1) / 2 - 1.15, .52], [(T0 + T1) / 2 + 1.15, -.52]]) {
      const baffle = new THREE.Mesh(new THREE.PlaneGeometry(chuteLen, 2.35), platesMat);
      baffle.position.set(...P3(S(chuteMid), ct, y1 - 1.38));
      baffle.rotation.x = Math.PI / 2 + tilt;
      ig.add(baffle);
      // Heavy timber longitudinal beam framing the license-plate chute
      const lBeam = new THREE.Mesh(new THREE.BoxGeometry(chuteLen + .4, .22, .20), darkWoodMat);
      lBeam.position.set(...P3(S(chuteMid), ct + (tilt > 0 ? -.92 : .92), y1 - 2.02));
      ig.add(lBeam);
    }
    // Multicolor glowing Christmas fairy string lights crisscrossing along the license-plate beams (bb_real_1.jpg & bb_real_3.jpg!)
    const fairyCols = [0xff3b30, 0x34c759, 0xffcc00, 0x32ade6, 0xff2d55, 0xff9500];
    const fairyMats = fairyCols.map(c => new THREE.MeshBasicMaterial({ color: c }));
    const fairyGeo = new THREE.SphereGeometry(.042, 5, 4);
    for (let d = 1.2, fi = 0; d < mezStart - .5; d += .52, fi++) {
      for (const [lt, dy] of [[(T0 + T1) / 2 - 2.0, -2.10], [(T0 + T1) / 2, -1.68], [(T0 + T1) / 2 + 2.0, -2.10]]) {
        const sag = Math.sin(d * 1.4) * .08;
        const lb = new THREE.Mesh(fairyGeo, fairyMats[(fi + Math.round(lt * 3)) % fairyMats.length]);
        lb.position.set(...P3(S(d), lt, y1 + dy + sag));
        ig.add(lb);
      }
    }
    // Exposed dark-timber cross rafters + iconic RED-GLASS CONE PENDANT LAMPS (bb_real_3.jpg!)
    const redShadeMat = new THREE.MeshBasicMaterial({ color: 0xe62b20, side: THREE.DoubleSide });
    const warmBulbMat = new THREE.MeshBasicMaterial({ color: 0xfff0c2 });
    for (let d = 2.0; d < D - .8; d += 2.6) {
      const bm = new THREE.Mesh(new THREE.BoxGeometry(.20, .26, W - .08), darkWoodMat);
      bm.position.set(...P3(S(d), (T0 + T1) / 2, y1 - .15)); ig.add(bm);
      if (d < mezStart - .5) {
        for (const lt of [T0 + 1.45, T1 - 1.35]) {
          const cord = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 2.35, 5), railMat);
          cord.position.set(...P3(S(d), lt, y1 - 1.35)); ig.add(cord);
          const shade = new THREE.Mesh(new THREE.ConeGeometry(.20, .18, 12, 1, true), redShadeMat);
          shade.position.set(...P3(S(d), lt, y1 - 2.55)); ig.add(shade);
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(.065, 7, 5), warmBulbMat);
          bulb.position.set(...P3(S(d), lt, y1 - 2.62)); ig.add(bulb);
        }
      }
    }

    // 3. LEFT WALL (North, T0): THE ICONIC LONG HONEY-WOOD BAR + GLOWING CRIMSON BACKBAR + LAVA LAMPS + CHECKERED ARCH + 35+ TAPS (bb_real_1 & bb_real_5!)
    const barEnd = Math.min(15.6, mezStart - 1.4);
    B(1.5, barEnd, T0 + .86, T0 + 1.54, 0, 1.02, BR2);
    B(1.45, barEnd + .06, T0 + .82, T0 + 1.66, 1.02, 1.09, HONEY);   // warm honey-amber wood bar top!
    B(1.5, barEnd, T0 + 1.66, T0 + 1.73, .18, .22, BRS);             // gleaming brass footrail
    // Dramatic CRIMSON-RED backlit backbar glow & red-lit under-bar strip (bb_real_5.jpg!)
    quad(glow, P3(S(1.6), T0 + .12, y0 + 1.04), P3(S(barEnd - .2), T0 + .12, y0 + 1.04), P3(S(barEnd - .2), T0 + .12, y0 + 2.02), P3(S(1.6), T0 + .12, y0 + 2.02), 0xd91424);
    quad(glow, P3(S(1.6), T0 + .86, y0 + .74), P3(S(barEnd - .2), T0 + .86, y0 + .74), P3(S(barEnd - .2), T0 + .86, y0 + .96), P3(S(1.6), T0 + .86, y0 + .96), 0x14b8a6);   // glowing teal beer coolers underneath (bb_real_1.jpg!)
    // Tall red-lit fluted bar columns dividing the backbar bays (bb_real_5.jpg!)
    const colMat = new THREE.MeshStandardMaterial({ color: 0x9e1820, emissive: 0x5a060a, roughness: .45 });
    for (let cd = 2.6; cd < barEnd - .4; cd += 3.2) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(.14, .16, 2.95, 12), colMat);
      col.position.set(...P3(S(cd), T0 + .34, y0 + 2.45)); ig.add(col);
    }
    // Dense row of 36+ draft beer tap handles & backlit liquor bottles along the red backbar!
    B(1.6, barEnd - .2, T0 + .10, T0 + .46, .92, 1.02, BR2);
    for (let d = 1.9; d < barEnd - .5; d += .34) {
      B(d, d + .08, T0 + .36, T0 + .44, 1.02, 1.38, PLT[((d * 7) | 0) % PLT.length]);   // tall draft tap handles
      B(d + .10, d + .18, T0 + .16, T0 + .26, 1.02, 1.32, PLT[((d * 11 + 2) | 0) % PLT.length]);   // liquor bottles
    }
    // GLOWING COLORFUL LAVA LAMPS right on the honey-wood bar top! (bb_real_1.jpg & bb_real_5.jpg!)
    const lavaCols = [0xff2e93, 0x00e5ff, 0xa3ff12, 0xff6b2b];
    for (let i = 0; i < 4; i++) {
      const ld = 3.2 + i * 3.1;
      if (ld > barEnd - .6) continue;
      const baseCone = new THREE.Mesh(new THREE.ConeGeometry(.09, .14, 10), new THREE.MeshStandardMaterial({ color: 0x8b6a48, metalness: .5, roughness: .3 }));
      baseCone.position.set(...P3(S(ld), T0 + 1.44, y0 + 1.16)); ig.add(baseCone);
      const lavaGlass = new THREE.Mesh(new THREE.ConeGeometry(.075, .34, 10), new THREE.MeshBasicMaterial({ color: lavaCols[i % lavaCols.length] }));
      lavaGlass.position.set(...P3(S(ld), T0 + 1.44, y0 + 1.38)); ig.add(lavaGlass);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(.032, .07, 8), new THREE.MeshStandardMaterial({ color: 0xd4c8b0, metalness: .6, roughness: .25 }));
      cap.position.set(...P3(S(ld), T0 + 1.44, y0 + 1.58)); ig.add(cap);
    }
    // Iconic Black-and-White CHECKERED ARCH "BARNEY'S BEANERY SANTA MONICA" behind the bar! (bb_real_5.jpg!)
    const archTex = canvasTex(512, 224, (x, w, h) => {
      x.fillStyle = '#240b0d'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 24; i++) {
        x.fillStyle = i % 2 ? '#f4f2ea' : '#111111';
        x.fillRect(i * (w / 24), 0, w / 24 + 1, 20);
        x.fillStyle = i % 2 ? '#111111' : '#f4f2ea';
        x.fillRect(i * (w / 24), 20, w / 24 + 1, 20);
      }
      x.shadowColor = '#ff3b2f'; x.shadowBlur = 14;
      x.fillStyle = '#ffb84d'; x.font = '900 54px Georgia, serif'; x.textAlign = 'center';
      x.fillText("BARNEY'S", w / 2, 102);
      x.fillText('BEANERY', w / 2, 158);
      x.shadowBlur = 0; x.fillStyle = '#ffe49e'; x.font = '800 24px Nunito, sans-serif';
      x.fillText('SANTA MONICA', w / 2, 202);
    }, false);
    const archSign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.12), new THREE.MeshBasicMaterial({ map: archTex }));
    archSign.position.set(...P3(S(barEnd - 1.7), T0 + .15, y0 + 2.58));
    ig.add(archSign);

    // Giant white pull-down PROJECTION SCREEN over the middle of the bar + 2 Live Sports TVs (zero overlap with checkered arch!)
    const projTex = canvasTex(512, 288, (x, w, h) => {
      const gd = x.createLinearGradient(0, 0, 0, h);
      gd.addColorStop(0, '#c8dff5'); gd.addColorStop(1, '#e6eef7');
      x.fillStyle = gd; x.fillRect(0, 0, w, h);
      x.fillStyle = '#1b4d2e'; x.fillRect(16, 16, w - 32, h - 72);
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 4; x.strokeRect(28, 28, w - 56, h - 96);
      x.beginPath(); x.moveTo(w / 2, 28); x.lineTo(w / 2, h - 68); x.stroke();
      x.beginPath(); x.arc(w / 2, (h - 40) / 2, 34, 0, Math.PI * 2); x.stroke();
      x.fillStyle = '#111827'; x.fillRect(0, h - 52, w, 52);
      x.fillStyle = '#ffd23f'; x.font = '900 28px Nunito, sans-serif'; x.textAlign = 'left'; x.fillText('LA LIVE SPORTS · HD', 18, h - 18);
      x.fillStyle = '#34d399'; x.font = '900 22px Nunito, sans-serif'; x.textAlign = 'right'; x.fillText('BARNEY\'S SM', w - 18, h - 18);
    }, false);
    const projSc = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), new THREE.MeshBasicMaterial({ map: projTex }));
    projSc.position.set(...P3(S(6.8), T0 + .62, y0 + 2.75));
    ig.add(projSc);

    const tvGames = [
      ['#1a5c2a', '#ffd23f', 'LA  5 - 3  SD', 'LIVE BASEBALL · 7TH'],
      ['#1a3566', '#ff8c24', 'LAL 98 - 94', 'LIVE BASKETBALL · Q4'],
    ];
    for (const [k, tvD] of [[0, 3.2], [1, 10.6]]) {
      if (tvD > barEnd - .5) continue;
      B(tvD - .62, tvD + .62, T0 + .05, T0 + .14, 2.08, 2.86, 0x14161a);
      const [bg, ac, sc, lbl] = tvGames[k];
      const tvTex = canvasTex(256, 144, (x, w, h) => {
        x.fillStyle = bg; x.fillRect(0, 0, w, h);
        x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 3; x.strokeRect(14, 18, w - 28, h - 54);
        x.beginPath(); x.moveTo(w / 2, 18); x.lineTo(w / 2, h - 36); x.stroke();
        x.fillStyle = 'rgba(0,0,0,.78)'; x.fillRect(0, h - 34, w, 34);
        x.fillStyle = ac; x.font = '900 16px Nunito, sans-serif'; x.textAlign = 'left'; x.fillText(sc, 10, h - 12);
        x.fillStyle = '#ffffff'; x.font = '700 12px Nunito, sans-serif'; x.textAlign = 'right'; x.fillText(lbl, w - 10, h - 13);
      }, false);
      const tvSc = new THREE.Mesh(new THREE.PlaneGeometry(1.14, .68), new THREE.MeshBasicMaterial({ map: tvTex }));
      tvSc.position.set(...P3(S(tvD), T0 + .16, y0 + 2.47));
      ig.add(tvSc);
    }

    // 10 Sit-able cushioned red-vinyl swivel barstools along the left honey-wood bar!
    for (let d = 2.0; d < barEnd - .3; d += 1.28) {
      B(d - .19, d + .19, T0 + 1.76, T0 + 2.14, .70, .77, RED);
      B(d - .04, d + .04, T0 + 1.91, T0 + 1.99, 0, .70, 0x22262a);
      B(d - .15, d + .15, T0 + 1.80, T0 + 2.10, .22, .25, BRS);
      addSeatST(S(d), T0 + 1.95, y0 + .77, 0, -1, 0, 0, 0, openStoreHere);
    }

    // 4. RIGHT WALL (South, T1): GIANT ICONIC YELLOW "THE ORIGINAL Barney's Beanery" MURAL + RAINBOW-STRIPED BOOTHS (bb_real_3.jpg!)
    const origTex = canvasTex(512, 384, (x, w, h) => {
      x.fillStyle = '#f5d020'; x.fillRect(0, 0, w, h);
      // Red chili-pot emblem at top with "THE ORIGINAL"
      x.fillStyle = '#c9242b';
      x.beginPath(); x.ellipse(w / 2, 82, 118, 42, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#f5d020'; x.font = '900 26px Nunito, sans-serif'; x.textAlign = 'center';
      x.fillText('THE', w / 2, 74); x.fillText('ORIGINAL', w / 2, 102);
      // Bold black slab-serif "Barney's Beanery"
      x.fillStyle = '#151515'; x.font = '900 94px Georgia, serif';
      x.fillText("Barney's", w / 2, 224);
      x.fillText('Beanery', w / 2, 322);
    }, false);
    const origMural = new THREE.Mesh(new THREE.PlaneGeometry(3.35, 2.35), new THREE.MeshBasicMaterial({ map: origTex }));
    origMural.rotation.y = Math.PI;
    origMural.position.set(...P3(S(2.55), T1 - .09, y0 + 2.22));
    ig.add(origMural);

    // 4 Cozy High-Backed RAINBOW-STRIPED Vinyl Booths along Right (South) Wall (d = 1.6..11.8 m, leaving wide-open stairs at d = 12.8 m!)
    const drawRainbowBooth = (dStart, tWall, sideSign, baseY, addCollision = true) => {
      const tIn = tWall + sideSign * .12, tOut = tWall + sideSign * 1.56;
      const tA = Math.min(tIn, tOut), tB = Math.max(tIn, tOut), tMid = (tA + tB) / 2, bw = tB - tA;
      if (addCollision) {
        B(dStart, dStart + .50, tA, tB, 0, .39, BR2);
        B(dStart, dStart + .10, tA, tB, .39, 1.12, BR2);
        B(dStart + .56, dStart + 1.40, tA + .06, tB - .06, .72, .78, HONEY);
        B(dStart + .93, dStart + 1.03, tMid - .06, tMid + .06, 0, .72, IRN);
        B(dStart + 1.46, dStart + 1.96, tA, tB, 0, .39, BR2);
        B(dStart + 1.86, dStart + 1.96, tA, tB, .39, 1.12, BR2);
      } else {
        const tbl = new THREE.Mesh(new THREE.BoxGeometry(.84, .06, bw - .12), honeyMat);
        tbl.position.set(...P3(S(dStart + .98), tMid, baseY + .75)); ig.add(tbl);
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .72, 8), railMat);
        ped.position.set(...P3(S(dStart + .98), tMid, baseY + .36)); ig.add(ped);
      }
      // Vibrant rainbow-striped padded cushions & backrests + honey-wood top caps!
      for (const [sd, dir] of [[dStart + .28, 1], [dStart + 1.68, -1]]) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(.44, .11, bw - .02), rainbowMat);
        seat.position.set(...P3(S(sd), tMid, baseY + .44)); ig.add(seat);
        const backC = new THREE.Mesh(new THREE.BoxGeometry(.14, .68, bw - .02), rainbowMat);
        backC.position.set(...P3(S(sd - dir * .13), tMid, baseY + .80)); ig.add(backC);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(.18, .06, bw + .02), honeyMat);
        cap.position.set(...P3(S(sd - dir * .16), tMid, baseY + 1.15)); ig.add(cap);
        addSeatST(S(sd + dir * .04), tMid, baseY + .48, dir * inw, 0, 0, 0, 0, openStoreHere);
      }
    };
    for (let d = 1.6; d + 2.0 < mezStart - 5.2; d += 2.45) {
      drawRainbowBooth(d, T1, -1, y0, true);
    }

    // 5. REAR DOWNSTAIRS DINING HALL (under 2nd floor, d = mezStart+1 .. D-1): Cozy Rainbow Booths + Classic Neon Marquee
    for (const rd of [mezStart + 1.6, mezStart + 4.3]) {
      if (rd + 2.0 > D - 1.2) continue;
      drawRainbowBooth(rd, T0, 1, y0, true);
      drawRainbowBooth(rd, T1, -1, y0, true);
    }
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
    const neonMesh = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(4.6, W - 1.2), 1.44), new THREE.MeshBasicMaterial({ map: neonTex }));
    neonMesh.rotation.y = inw > 0 ? -Math.PI / 2 : Math.PI / 2;
    neonMesh.position.set(...P3(S(D - .14), (T0 + T1) / 2, y0 + 2.02));
    ig.add(neonMesh);
    // Warm lighting under the 2nd floor so rear downstairs booths feel bright & cozy!
    quad(glow, P3(S(mezStart + 2.4), T0 + 1.8, y0 + mezH - .24), P3(S(mezStart + 3.0), T0 + 1.8, y0 + mezH - .24), P3(S(mezStart + 3.0), T1 - 1.8, y0 + mezH - .24), P3(S(mezStart + 2.4), T1 - 1.8, y0 + mezH - .24), 0xffe0a0);

    // 6. WALKABLE RIGHT-WALL STAIRCASE → FULL UPSTAIRS 2ND-FLOOR POOL HALL & LOUNGE! (Pool tables upstairs like real Santa Monica!)
    if (D >= 20 && H >= 4.8) {
      const mezY = y0 + mezH, mezD = D - mezStart - .12;
      const stX0 = mezStart - 4.8, stX1 = mezStart + .10, stT0 = T1 - 1.55, stT1 = T1 - .08, stW = stT1 - stT0;

      // 15-step warm wood staircase along the right (South) wall right past the booths!
      const nSteps = 15;
      for (let i = 0; i < nSteps; i++) {
        const u0 = i / nSteps, u1 = (i + 1) / nSteps;
        const sd0 = stX0 + u0 * (stX1 - stX0), sd1 = stX0 + u1 * (stX1 - stX0);
        const sy = y0 + u1 * mezH;
        const step = new THREE.Mesh(new THREE.BoxGeometry(sd1 - sd0 + .04, .18, stW), woodMat);
        step.position.set(...P3(S((sd0 + sd1) / 2), (stT0 + stT1) / 2, sy - .08));
        ig.add(step);
      }
      const stLen = Math.hypot(stX1 - stX0, mezH), stPitch = Math.atan2(mezH, stX1 - stX0);
      const stringer = new THREE.Mesh(new THREE.BoxGeometry(stLen, .26, .10), darkWoodMat);
      stringer.position.set(...P3(S((stX0 + stX1) / 2), stT0, y0 + mezH / 2 - .10));
      stringer.rotation.z = inw > 0 ? stPitch : -stPitch; ig.add(stringer);
      const stRail = new THREE.Mesh(new THREE.BoxGeometry(stLen, .06, .07), honeyMat);
      stRail.position.set(...P3(S((stX0 + stX1) / 2), stT0, y0 + mezH / 2 + .92));
      stRail.rotation.z = inw > 0 ? stPitch : -stPitch; ig.add(stRail);
      for (let i = 0; i <= 7; i++) {
        const u = i / 7, sd = stX0 + u * (stX1 - stX0), sy = y0 + u * mezH;
        const p = new THREE.Mesh(new THREE.BoxGeometry(.04, .96, .04), railMat);
        p.position.set(...P3(S(sd), stT0, sy + .45)); ig.add(p);
      }
      // Crisp glowing '↗ UPSTAIRS POOL TABLES' sign right at the foot of the stairs!
      const upTex = canvasTex(384, 96, (x, w, h) => {
        x.fillStyle = '#1b4d2e'; x.fillRect(0, 0, w, h);
        x.strokeStyle = '#ffe49e'; x.lineWidth = 5; x.strokeRect(5, 5, w - 10, h - 10);
        x.fillStyle = '#ffe49e'; x.font = '900 28px Nunito, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText('↗ UPSTAIRS POOL HALL', w / 2, h / 2 + 2);
      }, false);
      const upSign = new THREE.Mesh(new THREE.PlaneGeometry(1.48, .36), new THREE.MeshBasicMaterial({ map: upTex }));
      upSign.rotation.y = inw > 0 ? -Math.PI / 2 : Math.PI / 2;
      upSign.position.set(...P3(S(stX0 - .06), (stT0 + stT1) / 2, y0 + 2.38));
      ig.add(upSign);

      // Walkable 2nd-Floor Pool Hall Deck + Balcony Balustrade Railing (open landing at T1 stair top!)
      const deck = new THREE.Mesh(new THREE.BoxGeometry(mezD, .20, W - .08), darkWoodMat);
      deck.position.set(...P3(S(mezStart + mezD / 2), (T0 + T1) / 2, mezY - .10)); ig.add(deck);
      const mezFloor = new THREE.Mesh(new THREE.PlaneGeometry(mezD - .06, W - .12), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      mezFloor.rotation.x = -Math.PI / 2;
      mezFloor.position.set(...P3(S(mezStart + mezD / 2), (T0 + T1) / 2, mezY + .012)); ig.add(mezFloor);
      for (const ct of [T0 + .35, stT0 - .15]) {
        B(mezStart - .10, mezStart + .16, ct - .12, ct + .12, 0, mezH - .15, DARK_WOOD);
      }
      const rT0 = T0 + .10, rT1 = stT0 - .05;
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(.10, .07, rT1 - rT0), honeyMat);
      topRail.position.set(...P3(S(mezStart + .06), (rT0 + rT1) / 2, mezY + 1.02)); ig.add(topRail);
      for (let t = rT0; t <= rT1; t += .28) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(.035, .98, .035), railMat);
        post.position.set(...P3(S(mezStart + .06), t, mezY + .51)); ig.add(post);
      }

      // TWO FULL-SIZE 1:1 GREEN-FELT POOL TABLES UPSTAIRS ON THE 2ND FLOOR! (With stained-glass pool lamps & racked balls!)
      const feltMat = new THREE.MeshStandardMaterial({ color: FELT, roughness: .88 });
      const greenShadeMat = new THREE.MeshStandardMaterial({ color: 0x1e5c36, roughness: .35, metalness: .3 });
      const poolPts = [T0 + 1.95, T1 - 2.05];
      const poolD = mezStart + 4.1;
      for (const pt of poolPts) {
        // 8-ft billiard table (2.50 m × 1.36 m, 0.81 m tall)
        const tblBody = new THREE.Mesh(new THREE.BoxGeometry(2.50, .18, 1.36), darkWoodMat);
        tblBody.position.set(...P3(S(poolD), pt, mezY + .72)); ig.add(tblBody);
        const felt = new THREE.Mesh(new THREE.BoxGeometry(2.26, .04, 1.14), feltMat);
        felt.position.set(...P3(S(poolD), pt, mezY + .81)); ig.add(felt);
        for (const dx of [-1.06, 1.06]) for (const dt of [-.52, .52]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(.16, .66, .16), darkWoodMat);
          leg.position.set(...P3(S(poolD + dx), pt + dt, mezY + .33)); ig.add(leg);
        }
        const balls = [[-.55, 0, 0xf6f6f2], [.45, 0, 0xe8b923], [.55, -.07, 0x1e60a8], [.55, .07, 0xc82828], [.65, -.14, 0x7b2cbf], [.65, 0, 0x16181c], [.65, .14, 0x2b8a3e]];
        for (const [bx2, bt2, col] of balls) {
          const bl = new THREE.Mesh(new THREE.SphereGeometry(.032, 7, 5), new THREE.MeshStandardMaterial({ color: col, roughness: .22 }));
          bl.position.set(...P3(S(poolD + bx2), pt + bt2, mezY + .86)); ig.add(bl);
        }
        // Classic stained-glass pool lamp bar directly overhead
        const lampY = mezY + 2.15;
        const lBar = new THREE.Mesh(new THREE.BoxGeometry(1.65, .04, .05), new THREE.MeshStandardMaterial({ color: BRS, metalness: .6, roughness: .35 }));
        lBar.position.set(...P3(S(poolD), pt, lampY + .16)); ig.add(lBar);
        for (const dx of [-.55, 0, .55]) {
          const sh = new THREE.Mesh(new THREE.ConeGeometry(.22, .16, 8, 1, true), dx === 0 ? redShadeMat : greenShadeMat);
          sh.position.set(...P3(S(poolD + dx), pt, lampY + .06)); ig.add(sh);
          const bb = new THREE.Mesh(new THREE.SphereGeometry(.06, 7, 5), warmBulbMat);
          bb.position.set(...P3(S(poolD + dx), pt, lampY + .01)); ig.add(bb);
        }
      }
      // Upstairs wall cue rack + sit-able balcony overlooking cocktail tables along the railing!
      const cueBack = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.55, .08), darkWoodMat);
      cueBack.position.set(...P3(S(poolD), T0 + .10, mezY + 1.15)); ig.add(cueBack);
      for (let k = 0; k < 6; k++) {
        const cue = new THREE.Mesh(new THREE.CylinderGeometry(.016, .022, 1.42, 6), honeyMat);
        cue.position.set(...P3(S(poolD - .6 + k * .24), T0 + .16, mezY + 1.15)); ig.add(cue);
      }
      for (const mt of [T0 + 1.15, (rT0 + rT1) / 2]) {
        const md = mezStart + 1.15;
        const tbl = new THREE.Mesh(new THREE.BoxGeometry(.78, .06, .78), honeyMat);
        tbl.position.set(...P3(S(md), mt, mezY + .76)); ig.add(tbl);
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .74, 8), railMat);
        ped.position.set(...P3(S(md), mt, mezY + .38)); ig.add(ped);
        for (const ds of [-.54, .54]) {
          const seat = new THREE.Mesh(new THREE.BoxGeometry(.36, .06, .36), rainbowMat);
          seat.position.set(...P3(S(md + ds), mt, mezY + .45)); ig.add(seat);
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .44, 6), railMat);
          leg.position.set(...P3(S(md + ds), mt, mezY + .22)); ig.add(leg);
          addSeatST(S(md + ds), mt, mezY + .48, -ds * inw, 0, 0, 0, 0, openStoreHere);
        }
      }

      // Bright warm ceiling light panels upstairs + glowing '★ 2ND FLOOR POOL HALL · ROUTE 66 ★' neon marquee!
      quad(glow, P3(S(mezStart + 1.2), T0 + 1.0, y1 - .06), P3(S(mezStart + 1.7), T0 + 1.0, y1 - .06), P3(S(mezStart + 1.7), T1 - 1.0, y1 - .06), P3(S(mezStart + 1.2), T1 - 1.0, y1 - .06), 0xffe8b0);
      quad(glow, P3(S(D - 1.6), T0 + 1.0, y1 - .06), P3(S(D - 1.1), T0 + 1.0, y1 - .06), P3(S(D - 1.1), T1 - 1.0, y1 - .06), P3(S(D - 1.6), T1 - 1.0, y1 - .06), 0xffe8b0);
      const mezNeonTex = canvasTex(640, 160, (x, w, h) => {
        x.fillStyle = '#180d0b'; x.fillRect(0, 0, w, h);
        x.strokeStyle = '#ff3b30'; x.lineWidth = 6; x.beginPath(); x.roundRect(10, 10, w - 20, h - 20, 20); x.stroke();
        x.shadowColor = '#ffd23f'; x.shadowBlur = 14;
        x.fillStyle = '#ffe999'; x.font = '900 30px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText('★ 2ND FLOOR POOL HALL · ROUTE 66 ★', w / 2, h / 2 + 2);
      }, false);
      const mezNeon = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(4.8, W - 1.0), 1.05), new THREE.MeshBasicMaterial({ map: mezNeonTex }));
      mezNeon.rotation.y = inw > 0 ? -Math.PI / 2 : Math.PI / 2;
      mezNeon.position.set(...P3(S(D - .14), (T0 + T1) / 2, mezY + 1.68));
      ig.add(mezNeon);
    }

    g.add(ig);
    return true;
  },
};
