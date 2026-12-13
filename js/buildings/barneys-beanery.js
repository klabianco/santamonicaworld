// Earthskip — Barney's Beanery (1351 3rd St Promenade, Santa Monica)
// 1:1 photo- & 360°-verified exterior & interior rebuild grounded in real Google Places photos,
// Threshold 360 indoor tour of 1351 3rd St Promenade, and Santa Monica walkthrough video:
// - Exterior: green/white striped awning + 'Barney's Beanery' valance, dark-green steel pergola with
//   draped scalloped green shade sails & string lights, alternating green/white picket fence + flowerboxes,
//   rainbow-striped outdoor booths, red/lime/white umbrellas, bronze patio heater, '1351' numerals & host chalkboard.
// - Zone A (Front Open Hubcap Brick Porch, d = 0..4.15 m): red-brick north wall plastered with 45+ vintage chrome
//   hubcaps + ceiling hubcaps + round 'Barney's Beanery · HISTORIC ROUTE 66 · EST. 1920' shield, dark-green vinyl booths,
//   and wide-open multi-pane wooden French glass double doors crowned by the giant mounted silver shark + green EXIT sign.
// - Zone B (Main Bar & Motorcycle Booth Hall, d = 4.3..18.6 m):
//   * LEFT (North): massive honey-wood main bar, glowing crimson backlit backbar, 5 sticker-covered red-lit columns,
//     50+ draft beer taps, checkered 'BARNEY'S BEANERY SANTA MONICA' arch, glowing teal beer coolers, 5 neon lava lamps,
//     giant pull-down projection screen, stacked sports TVs, and 10 high-backed leather swivel captain barstools.
//   * RIGHT (South): yellow/red 'THE ORIGINAL Barney's Beanery' mural, ATM, green/white striped alcove + L-booth &
//     collage-decal tables, angled vintage surfboard/vinyl shelf, row of rainbow-striped booths backed by a low divider
//     topped with the FULL-SIZE WHITEWALL CHROME CHOPPER MOTORCYCLE, and a walkable South Side Dining Bay behind it!
//   * CEILING: V-shaped angled timber chutes densely plastered in hundreds of US license plates + multicolor fairy lights
//     + red-glass cone pendants + mounted ceiling projector.
// - Zone C (Back Ground-Floor Billiards & Game Hall, d = 18.6..26.5 m): yellow/black caution-striped threshold,
//   'COLD BEER' back-left archway, 2 full-size interactive green-felt pool tables (playable break-shot!), giant back-wall
//   sports projection screen, wall cue rack, chalkboard, vintage neon Route 66 jukebox & high-top cocktail tables.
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

function makeCollageTableTex(canvasTex) {
  return canvasTex(512, 256, (x, w, h) => {
    x.fillStyle = '#c89b5a';
    x.fillRect(0, 0, w, h);
    const cols = ['#f4ecd8', '#e63946', '#ffd166', '#2a9d8f', '#1d3557', '#f77f00', '#eae2b7', '#d62828'];
    for (let i = 0; i < 42; i++) {
      const px = ((i * 89) % (w - 64)) + 8;
      const py = ((i * 53) % (h - 44)) + 6;
      const pw = 38 + (i * 19) % 44;
      const ph = 26 + (i * 13) % 28;
      x.save();
      x.translate(px + pw / 2, py + ph / 2);
      x.rotate((((i * 7) % 9) - 4) * .09);
      x.fillStyle = cols[i % cols.length];
      x.fillRect(-pw / 2, -ph / 2, pw, ph);
      x.strokeStyle = 'rgba(20,12,8,.55)';
      x.lineWidth = 2;
      x.strokeRect(-pw / 2, -ph / 2, pw, ph);
      x.fillStyle = i % 2 ? '#1a1a1a' : '#fff8e8';
      x.fillRect(-pw / 2 + 5, -ph / 2 + 6, pw - 10, 5);
      x.fillRect(-pw / 2 + 5, -ph / 2 + 15, (pw - 10) * .72, 4);
      x.restore();
    }
    // Glossy amber resin glaze
    x.fillStyle = 'rgba(120,65,20,.16)';
    x.fillRect(0, 0, w, h);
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
      ['#1b4d2e', '#ffe49e', 'CALIFORNIA', '3LXM591'],
      ['#f5e4b4', '#1d3557', 'COLORADO', '2281-IT'],
      ['#c9382b', '#ffeb99', 'ARIZONA', 'SM-1351'],
      ['#264653', '#9ee6ff', 'NEVADA', 'LA-90401'],
      ['#e9c46a', '#2a180f', 'NEW JERSEY', 'M56-26B'],
      ['#2d6a4f', '#ffffff', 'OREGON', 'WGO 118'],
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

function makeHubcapTex(canvasTex) {
  return canvasTex(128, 128, (x, w, h) => {
    const cx = w / 2, cy = h / 2;
    const gd = x.createRadialGradient(cx - 10, cy - 10, 6, cx, cy, 58);
    gd.addColorStop(0, '#f2f4f8');
    gd.addColorStop(.35, '#a8b0bc');
    gd.addColorStop(.68, '#4e5560');
    gd.addColorStop(.86, '#dce2ea');
    gd.addColorStop(1, '#343a42');
    x.fillStyle = gd;
    x.beginPath(); x.arc(cx, cy, 60, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#252930'; x.lineWidth = 4;
    x.beginPath(); x.arc(cx, cy, 44, 0, Math.PI * 2); x.stroke();
    x.beginPath(); x.arc(cx, cy, 18, 0, Math.PI * 2); x.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      x.strokeStyle = i % 2 ? '#e6ebf2' : '#2a2f36';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(cx + Math.cos(a) * 19, cy + Math.sin(a) * 19);
      x.lineTo(cx + Math.cos(a) * 43, cy + Math.sin(a) * 43);
      x.stroke();
    }
  }, false);
}

function makeHazardStripeTex(canvasTex) {
  return canvasTex(256, 64, (x, w, h) => {
    x.fillStyle = '#18181b';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#facc15';
    for (let sx = -64; sx < w + 64; sx += 36) {
      x.beginPath();
      x.moveTo(sx, h);
      x.lineTo(sx + 18, h);
      x.lineTo(sx + 34, 0);
      x.lineTo(sx + 16, 0);
      x.closePath();
      x.fill();
    }
  }, true);
}

export const BARNEYS_BEANERY = {
  name: "Barney's Beanery",
  address: '1351 3rd St Promenade, Santa Monica, CA',

  buildExterior({ B, g, grp, P3, bx, at, landH, canvasTex, addSeatST, openStoreHere }) {
    const pBase = landH(B.s - 1.8, -452.7);
    const IRN = 0x1d2126, WOD = 0x8e5630, WOD2 = 0x5c361e, GRN = 0x1e5c36, GRN2 = 0x2b6e42, LIME = 0x6ca33b, RED_UMB = 0xc8232c, CRM = 0xf4f2ea;
    const pbx = (s0, s1, t0, t1, y0, y1, hex) => bx(s0, s1, t0, t1, y0, y1, hex, pBase);
    const eg = new THREE.Group();

    // 1. Wide green-and-white vertical striped fabric awning (barneys_p4.jpg & barneys_p8.jpg) spanning Barney's ~8.85 m frontage!
    const aPos = [], aCol = [], ccA = new THREE.Color();
    const aQuad = (a, b, c, d, hex) => {
      aPos.push(...a, ...b, ...c, ...a, ...c, ...d);
      ccA.setHex(hex);
      for (let q = 0; q < 6; q++) aCol.push(ccA.r, ccA.g, ccA.b);
    };
    const ta0 = B.t0 + .15, ta1 = B.t0 + 8.68, segs = 17, sw = (ta1 - ta0) / segs;
    const sW = B.s - .04, sF = B.s - 2.02, yTop = pBase + 3.48, yFr = pBase + 2.74, yVal = pBase + 2.46;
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

    // Crisp white valance reading "Barney's Beanery" in green italic serif (barneys_p4.jpg & barneys_p8.jpg)
    const valTex = canvasTex(512, 72, (x, w, h) => {
      x.fillStyle = '#f6f5ee'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#1b5531'; x.font = 'italic 900 44px Georgia, serif';
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText("Barney's Beanery", w / 2, h / 2 + 2);
    }, false);
    const valSign = new THREE.Mesh(new THREE.PlaneGeometry(2.9, .27), new THREE.MeshBasicMaterial({ map: valTex }));
    valSign.position.set(...P3(sF - .02, (ta0 + ta1) / 2, pBase + 2.60));
    valSign.rotation.y = -Math.PI / 2;
    eg.add(valSign);

    // 2. Dark-green steel patio pergola frame + downward-draped scalloped dark-green shade swags + warm string lights (barneys_p8.jpg!)
    const pS = B.s - 3.68, ptN = ta0 + .08, ptS = ta1 - .08, gapN = -454.05, gapS = -451.65;
    const pergH = 2.64;
    pbx(pS - .05, pS + .05, ptN, ptS, pergH, pergH + .07, GRN);
    for (const ptPost of [ptN + .06, gapN, gapS, ptS - .06]) {
      pbx(pS - .05, pS + .05, ptPost - .04, ptPost + .04, 0, pergH, GRN);
      pbx(pS, sF + .08, ptPost - .035, ptPost + .035, pergH, pergH + .065, GRN);
    }
    // Smooth catenary scalloped dark-green fabric shade swags hanging gently DOWNWARD under the pergola rafters (barneys_p8.jpg!)
    const sailPos = [];
    const sBay0 = pS + .08, sBay1 = sF - .04;
    const nSwags = 7, swagW = (ptS - ptN - .16) / nSwags;
    for (let k = 0; k < nSwags; k++) {
      const tA = ptN + .08 + k * swagW, steps = 6;
      for (let i = 0; i < steps; i++) {
        const u0 = i / steps, u1 = (i + 1) / steps;
        const t0s = tA + u0 * swagW, t1s = tA + u1 * swagW;
        const sag0 = Math.sin(u0 * Math.PI) * .20, sag1 = Math.sin(u1 * Math.PI) * .20;
        const p00 = P3(sBay0, t0s, pBase + pergH - sag0);
        const p10 = P3(sBay1, t0s, pBase + pergH - sag0);
        const p11 = P3(sBay1, t1s, pBase + pergH - sag1);
        const p01 = P3(sBay0, t1s, pBase + pergH - sag1);
        sailPos.push(...p00, ...p10, ...p11, ...p00, ...p11, ...p01);
      }
    }
    const sailGeo = new THREE.BufferGeometry();
    sailGeo.setAttribute('position', new THREE.Float32BufferAttribute(sailPos, 3));
    sailGeo.computeVertexNormals();
    eg.add(new THREE.Mesh(sailGeo, new THREE.MeshStandardMaterial({ color: 0x1d5938, roughness: .88, side: THREE.DoubleSide })));
    const bulbM = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
    for (let t = ptN + .35; t <= ptS - .35; t += .62) {
      const bm = new THREE.Mesh(new THREE.SphereGeometry(.040, 6, 5), bulbM);
      bm.position.set(...P3(pS + .08, t, pBase + pergH - .07));
      eg.add(bm);
      const bm2 = new THREE.Mesh(new THREE.SphereGeometry(.036, 6, 5), bulbM);
      bm2.position.set(...P3(sF + .08, t, pBase + 2.55));
      eg.add(bm2);
    }

    // Brass vertical '1351' address strip on the south storefront column (barneys_p4.jpg & frame_07.jpg)
    const numTex = canvasTex(128, 256, (x, w, h) => {
      x.fillStyle = '#d8ccb2'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#241c16'; x.font = '900 50px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      ['1', '3', '5', '1'].forEach((ch, idx) => x.fillText(ch, w / 2, 42 + idx * 56));
    }, false);
    const numP = new THREE.Mesh(new THREE.PlaneGeometry(.24, .74), new THREE.MeshBasicMaterial({ map: numTex }));
    numP.position.set(...P3(B.s - .14, ta1 - .14, pBase + 2.18));
    numP.rotation.y = -Math.PI / 2;
    eg.add(numP);

    // 3. Alternating DARK-GREEN & WHITE wooden picket patio fence + rustic flower boxes (barneys_p4.jpg & barneys_p8.jpg!)
    const drawStripedFence = (tA, tB) => {
      pbx(pS - .06, pS + .06, tA, tB, .94, 1.03, GRN);
      pbx(pS - .05, pS + .05, tA, tB, 0, .22, GRN);
      let k = 0;
      for (let t = tA + .06; t < tB - .10; t += .20, k++) {
        pbx(pS - .035, pS + .035, t, Math.min(tB - .04, t + .15), .22, 1.04, k % 2 ? CRM : GRN2);
      }
      const fbLen = Math.min(1.65, Math.max(.85, tB - tA - .45)), fm = (tA + tB) / 2;
      pbx(pS - .28, pS - .05, fm - fbLen / 2, fm + fbLen / 2, .62, .86, WOD);
      pbx(pS - .30, pS - .04, fm - fbLen / 2 - .02, fm + fbLen / 2 + .02, .84, .88, WOD2);
      const flCols = [0xe63946, 0x9b5de5, 0xff9f1c, 0xf8f9fa, 0xf15bb5, 0xffd166];
      for (let ft = fm - fbLen / 2 + .14, fi = 0; ft < fm + fbLen / 2 - .08; ft += .22, fi++) {
        at(new THREE.SphereGeometry(.11, 6, 5), 0x2d6a36, pS - .16, ft, pBase + .91, 0);
        at(new THREE.SphereGeometry(.075, 6, 5), flCols[fi % flCols.length], pS - .19, ft + .03, pBase + .98, 0);
      }
    };
    drawStripedFence(ptN, gapN);
    drawStripedFence(gapS, ptS);
    for (const rt of [ptN, ptS]) {
      pbx(pS, B.s, rt - .06, rt + .06, .94, 1.03, GRN);
      pbx(pS, B.s, rt - .05, rt + .05, 0, .22, GRN);
      let k = 0;
      for (let rs = pS + .08; rs < B.s - .12; rs += .22, k++) {
        pbx(rs, Math.min(B.s - .04, rs + .17), rt - .035, rt + .035, .22, 1.04, k % 2 ? CRM : GRN2);
      }
    }

    // 4. Outdoor Promenade Patio Seating: Rainbow-striped booths + warm varnished wood tables + condiments (barneys_p4.jpg & barneys_p8.jpg!)
    const rainbowMat = new THREE.MeshStandardMaterial({ map: makeRainbowTex(canvasTex), roughness: .42 });
    const woodMat = new THREE.MeshStandardMaterial({ color: WOD, roughness: .68 });
    const woodDarkMat = new THREE.MeshStandardMaterial({ color: WOD2, roughness: .78 });
    for (const [tt, ts, hasBack] of [[ptN + 1.15, B.s - 1.65, true], [gapN - .95, B.s - 2.35, true], [gapS + 1.25, B.s - 1.85, false]]) {
      pbx(ts - .44, ts + .44, tt - .48, tt + .48, .72, .77, WOD);
      at(new THREE.CylinderGeometry(.04, .04, .72, 8), IRN, ts, tt, pBase + .36, 0);
      at(new THREE.CylinderGeometry(.26, .28, .04, 10), IRN, ts, tt, pBase + .02, 0);
      pbx(ts - .06, ts + .02, tt - .10, tt - .02, .77, .94, 0xc8232c);
      pbx(ts + .04, ts + .12, tt - .10, tt - .02, .77, .93, 0xe8b923);
      for (const ds of [-.68, .68]) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(.44, .12, 1.08), rainbowMat);
        seat.position.set(...P3(ts + ds, tt, pBase + .42)); eg.add(seat);
        const base = new THREE.Mesh(new THREE.BoxGeometry(.44, .36, 1.08), woodDarkMat);
        base.position.set(...P3(ts + ds, tt, pBase + .18)); eg.add(base);
        if (hasBack || ds < 0) {
          const backCush = new THREE.Mesh(new THREE.BoxGeometry(.14, .68, 1.04), rainbowMat);
          backCush.position.set(...P3(ts + ds + (ds > 0 ? .18 : -.18), tt, pBase + .80)); eg.add(backCush);
          const backWood = new THREE.Mesh(new THREE.BoxGeometry(.06, .76, 1.10), woodMat);
          backWood.position.set(...P3(ts + ds + (ds > 0 ? .26 : -.26), tt, pBase + .82)); eg.add(backWood);
        }
        addSeatST(ts + ds, tt, pBase + .48, -ds, 0, 0, 0, 0, openStoreHere);
      }
    }

    // 5. Three Patio Umbrellas (Red, Lime-Green, Red/White — barneys_p8.jpg & barneys_p4.jpg) + Bronze Patio Heat Lamp + Welcome A-Frame!
    for (const [ut, us, col] of [[ptN + 1.10, B.s - 1.75, RED_UMB], [gapN - .85, B.s - 2.40, LIME], [gapS + 1.30, B.s - 1.95, RED_UMB]]) {
      at(new THREE.CylinderGeometry(.03, .035, 2.52, 8), 0x8b6a48, us, ut, pBase + 1.26, 0);
      at(new THREE.ConeGeometry(1.25, .38, 8), col, us, ut, pBase + 2.50, Math.PI / 8);
    }
    const hs = pS - .18, ht = ptS - .12;
    at(new THREE.CylinderGeometry(.24, .26, .82, 12), 0x6b4a36, hs, ht, pBase + .41, 0);
    at(new THREE.CylinderGeometry(.045, .05, 1.35, 8), 0x8c6348, hs, ht, pBase + 1.48, 0);
    at(new THREE.CylinderGeometry(.14, .14, .34, 10), 0x2b2420, hs, ht, pBase + 2.26, 0);
    at(new THREE.ConeGeometry(.44, .14, 14), 0x9c7254, hs, ht, pBase + 2.48, 0);

    // Classic 'WELCOME PLEASE WAIT' chalkboard A-frame right beside the patio entrance (frame_03.jpg!)
    const chalkTex = canvasTex(256, 320, (x, w, h) => {
      x.fillStyle = '#f4f0e4'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#1b4d2e'; x.font = '900 28px Georgia, serif'; x.textAlign = 'center';
      x.fillText("BARNEY'S", w / 2, 42);
      x.font = '700 20px Nunito, sans-serif';
      x.fillText('SANTA MONICA', w / 2, 70);
      x.fillStyle = '#1d2226'; x.fillRect(16, 92, w - 32, h - 108);
      x.fillStyle = '#f8f9fa'; x.font = '800 30px Georgia, serif';
      x.fillText('WELCOME', w / 2, 154);
      x.font = '700 22px Nunito, sans-serif';
      x.fillText('PLEASE WAIT', w / 2, 198);
      x.fillStyle = '#ffe066'; x.font = '800 18px Nunito, sans-serif';
      x.fillText('PATIO · BAR · POOL', w / 2, 252);
    }, false);
    const aBoard = new THREE.Mesh(new THREE.BoxGeometry(.08, .92, .54), new THREE.MeshStandardMaterial({ map: chalkTex, roughness: .75 }));
    aBoard.position.set(...P3(pS + .35, gapS + .22, pBase + .46));
    aBoard.rotation.z = .12;
    eg.add(aBoard);

    g.add(eg);
  },

  buildInterior({ r, g, mergeStatic, y0, y1, inw, T0, T1, front, back, S, B, quad, glow, P3, canvasTex, addSeatST, openStoreHere, sfx, banner, openMusic }) {
    const D = r.D, W = T1 - T0, H = y1 - y0;
    const BR = 0x7e4d2b, HONEY = 0xa86c36, BR2 = 0x3b2214, DARK_WOOD = 0x26150c, RED = 0xb81d24, GRN_VINYL = 0x1e6b3a, IRN = 0x1a1d22, BRS = 0xd4aa4a, FELT = 0x166e3a;
    const PLT = [0x1b4d2e, 0xc83a2b, 0x2b5fa3, 0xe8b923, 0xf2ede2, 0xd86b24];
    const ig = new THREE.Group(), interactive = [];
    r.spots = [];

    const rainbowMat = new THREE.MeshStandardMaterial({ map: makeRainbowTex(canvasTex), roughness: .42 });
    const greenVinylMat = new THREE.MeshStandardMaterial({ color: GRN_VINYL, roughness: .44 });
    const collageMat = new THREE.MeshStandardMaterial({ map: makeCollageTableTex(canvasTex), roughness: .32, metalness: .08 });
    const platesCeilTex = makePlatesCeilingTex(canvasTex);
    platesCeilTex.repeat.set(3.5, 1);
    const platesMat = new THREE.MeshStandardMaterial({ map: platesCeilTex, roughness: .52, metalness: .22, side: THREE.DoubleSide });
    const honeyMat = new THREE.MeshStandardMaterial({ color: HONEY, roughness: .45 });
    const woodMat = new THREE.MeshStandardMaterial({ color: BR, roughness: .72 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: DARK_WOOD, roughness: .88 });
    const railMat = new THREE.MeshStandardMaterial({ color: IRN, roughness: .45, metalness: .55 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd0d6de, roughness: .36, metalness: .76 });
    const glassDoorMat = new THREE.MeshStandardMaterial({ color: 0x9fc2d8, roughness: .15, metalness: .2, transparent: true, opacity: .30, depthWrite: false });
    const warmBulbMat = new THREE.MeshBasicMaterial({ color: 0xfff0c2 });
    const redShadeMat = new THREE.MeshBasicMaterial({ color: 0xe62b20, side: THREE.DoubleSide });
    const greenShadeMat = new THREE.MeshStandardMaterial({ color: 0x1e5c36, roughness: .38, metalness: .28, side: THREE.DoubleSide });
    const amberShadeMat = new THREE.MeshBasicMaterial({ color: 0xffb732, side: THREE.DoubleSide });

    // ==================== 1. HARDWOOD PLANK FLOOR, DARK CEILING & WARM BRICK WALLS ====================
    const floorTex = canvasTex(512, 512, (x, w, h) => {
      x.fillStyle = '#5a3822'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) {
        const py = i * 32;
        x.fillStyle = i % 2 ? '#6b4429' : '#51311d';
        x.fillRect(0, py, w, 30);
        x.fillStyle = '#2e190d'; x.fillRect(0, py + 30, w, 2);
        x.fillRect(((i * 137) % 380) + 40, py, 2, 30);
      }
    }, true);
    floorTex.repeat.set(Math.max(5, D / 2.2), Math.max(3, W / 2.2));
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(D - .16, W - .04), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .64, metalness: .06, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    fl.rotation.x = -Math.PI / 2;
    fl.position.set(...P3((front + back) / 2, (T0 + T1) / 2, y0 + .035));
    ig.add(fl);

    const ceilM = new THREE.Mesh(new THREE.PlaneGeometry(D - .16, W - .04), new THREE.MeshStandardMaterial({ color: 0x22140d, roughness: .92 }));
    ceilM.rotation.x = Math.PI / 2;
    ceilM.position.set(...P3((front + back) / 2, (T0 + T1) / 2, y1 - .03));
    ig.add(ceilM);

    const brickTex = canvasTex(512, 256, (x, w, h) => {
      x.fillStyle = '#381f17'; x.fillRect(0, 0, w, h);
      for (let r2 = 0; r2 < 10; r2++) {
        const y = r2 * 26, off = (r2 % 2) * 32;
        for (let c = -1; c < 9; c++) {
          const shades = ['#703322', '#5b271c', '#7c3d2a', '#4f2218', '#683021'];
          x.fillStyle = shades[(r2 * 7 + c * 3 + 99) % shades.length];
          x.fillRect(c * 64 + off + 2, y + 2, 60, 22);
        }
      }
    }, true);
    brickTex.repeat.set(Math.max(6, Math.round(D / 3.0)), 2.2);
    const wallMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: .9, side: THREE.DoubleSide });
    const wallH = H - 1.05, wallCy = y0 + 1.08 + wallH / 2;
    const northWall = new THREE.Mesh(new THREE.PlaneGeometry(D - .30, wallH), wallMat);
    northWall.position.set(...P3((front + back) / 2, T0 + .04, wallCy)); ig.add(northWall);
    const southWall = new THREE.Mesh(new THREE.PlaneGeometry(D - .30, wallH), wallMat);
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
    B(.35, D - .1, T0, T0 + .08, 0, 1.08, BR2);
    B(.35, D - .1, T1 - .08, T1, 0, 1.08, BR2);
    B(D - .12, D - .04, T0, T1, 0, 1.08, BR2);

    // ==================== 2. ZONE A — OPEN-FRONT HUBCAP BRICK ENTRY PORCH (d = 0.0 .. 4.15 m — barneys_p10.jpg & 360°!) ====================
    const porchEnd = 4.15;
    const hubMat = new THREE.MeshStandardMaterial({ map: makeHubcapTex(canvasTex), roughness: .36, metalness: .74 });
    const hubGeo = new THREE.CylinderGeometry(.17, .19, .05, 14);
    // 45 gleaming vintage chrome car hubcaps mounted across the North red-brick wall + ceiling of the front porch! (barneys_p10.jpg!)
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 8; col++) {
        const hd = .58 + col * .44, hy = y0 + 1.56 + row * .45;
        if (Math.abs(hd - 2.30) < .46 && Math.abs(hy - (y0 + 2.52)) < .46) continue;   // leave space for Route 66 Shield!
        const hc = new THREE.Mesh(hubGeo, hubMat);
        hc.position.set(...P3(S(hd), T0 + .11, hy));
        hc.rotation.x = Math.PI / 2;
        ig.add(hc);
      }
    }
    // Ceiling hubcaps overhead in the front porch (barneys_p10.jpg top!)
    for (let cd = .8; cd < porchEnd - .4; cd += .75) {
      for (let ct = T0 + .75; ct < T1 - .6; ct += 1.05) {
        const ch = new THREE.Mesh(hubGeo, hubMat);
        ch.position.set(...P3(S(cd), ct, y1 - .14));
        ig.add(ch);
      }
    }
    // Iconic round brown/cream "Barney's Beanery · HISTORIC ROUTE 66 · ESTABLISHED 1920" shield centered in the hubcap wall! (barneys_p10.jpg!)
    const r66Tex = canvasTex(256, 256, (x, w, h) => {
      x.clearRect(0, 0, w, h);
      x.fillStyle = '#3b2016'; x.beginPath(); x.arc(128, 128, 120, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#f2e6cf'; x.lineWidth = 6; x.beginPath(); x.arc(128, 128, 112, 0, Math.PI * 2); x.stroke();
      x.fillStyle = '#f2e6cf'; x.font = '900 22px Georgia, serif'; x.textAlign = 'center';
      x.fillText("BARNEY'S BEANERY", 128, 56);
      x.font = '800 16px Nunito, sans-serif'; x.fillText('ESTABLISHED 1920', 128, 214);
      x.fillStyle = '#f8f5ec'; x.beginPath(); x.roundRect(78, 76, 100, 102, 16); x.fill();
      x.strokeStyle = '#1d1d1f'; x.lineWidth = 4; x.stroke();
      x.fillStyle = '#1d1d1f'; x.font = '800 15px Nunito, sans-serif'; x.fillText('HISTORIC', 128, 100);
      x.font = '900 18px Nunito, sans-serif'; x.fillText('ROUTE', 128, 122);
      x.font = '900 44px Impact, sans-serif'; x.fillText('66', 128, 166);
    }, false);
    const r66Sign = new THREE.Mesh(new THREE.CircleGeometry(.48, 24), new THREE.MeshBasicMaterial({ map: r66Tex, transparent: true }));
    r66Sign.position.set(...P3(S(2.30), T0 + .14, y0 + 2.52));
    ig.add(r66Sign);
    // Pink/red neon wash behind the hubcap wall (barneys_p10.jpg!)
    quad(glow, P3(S(.5), T0 + .08, y0 + 2.95), P3(S(porchEnd - .2), T0 + .08, y0 + 2.95), P3(S(porchEnd - .2), T0 + .08, y0 + 3.12), P3(S(.5), T0 + .08, y0 + 3.12), 0xff2a85);

    // Helper for sit-able diner booths (supports both iconic rainbow-striped AND porch dark-green vinyl + collage tabletops!)
    const drawBooth = (dStart, tWall, sideSign, matVinyl, opts = {}) => {
      const len = opts.len || 1.92, depth = opts.depth || 1.48;
      const tIn = tWall + sideSign * .12, tOut = tWall + sideSign * depth;
      const tA = Math.min(tIn, tOut), tB = Math.max(tIn, tOut), tMid = (tA + tB) / 2, bw = tB - tA;
      B(dStart, dStart + .48, tA, tB, 0, .39, BR2);
      B(dStart, dStart + .10, tA, tB, .39, 1.12, BR2);
      B(dStart + .54, dStart + len - .54, tA + .06, tB - .06, .72, .77, HONEY);
      B(dStart + len / 2 - .05, dStart + len / 2 + .05, tMid - .06, tMid + .06, 0, .72, IRN);
      B(dStart + len - .48, dStart + len, tA, tB, 0, .39, BR2);
      B(dStart + len - .10, dStart + len, tA, tB, .39, 1.12, BR2);
      // Glossy vintage-collage laminated tabletop overlay! (barneys_sv_aimed.jpg!)
      const topMesh = new THREE.Mesh(new THREE.PlaneGeometry(len - 1.10, bw - .14), collageMat);
      topMesh.rotation.x = -Math.PI / 2;
      topMesh.position.set(...P3(S(dStart + len / 2), tMid, y0 + .778));
      ig.add(topMesh);
      // Tabletop ketchup & mustard bottles
      B(dStart + len / 2 - .06, dStart + len / 2 + .02, tMid - .08, tMid - .01, .78, .94, 0xc8232c);
      B(dStart + len / 2 + .04, dStart + len / 2 + .12, tMid - .08, tMid - .01, .78, .93, 0xe8b923);
      for (const [sd, dir] of [[dStart + .26, 1], [dStart + len - .26, -1]]) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(.44, .11, bw - .02), matVinyl);
        seat.position.set(...P3(S(sd), tMid, y0 + .44)); ig.add(seat);
        const backC = new THREE.Mesh(new THREE.BoxGeometry(.14, .68, bw - .02), matVinyl);
        backC.position.set(...P3(S(sd - dir * .13), tMid, y0 + .80)); ig.add(backC);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(.18, .06, bw + .02), honeyMat);
        cap.position.set(...P3(S(sd - dir * .16), tMid, y0 + 1.15)); ig.add(cap);
        addSeatST(S(sd + dir * .04), tMid, y0 + .48, dir * inw, 0, 0, 0, 0, openStoreHere);
      }
      if (opts.lamp) {
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, H - 2.25, 5), railMat);
        cord.position.set(...P3(S(dStart + len / 2), tMid, y0 + 2.15 + (H - 2.25) / 2)); ig.add(cord);
        const shade = new THREE.Mesh(new THREE.ConeGeometry(.24, .18, 6, 1, true), opts.lamp === 'amber' ? amberShadeMat : opts.lamp === 'green' ? greenShadeMat : redShadeMat);
        shade.position.set(...P3(S(dStart + len / 2), tMid, y0 + 2.08)); ig.add(shade);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(.055, 6, 5), warmBulbMat);
        bulb.position.set(...P3(S(dStart + len / 2), tMid, y0 + 2.02)); ig.add(bulb);
      }
    };

    // Dark-green vinyl booths inside the Hubcap Brick Entry Porch (barneys_p10.jpg!)
    drawBooth(.65, T0, 1, greenVinylMat, { len: 1.62, depth: 1.45, lamp: 'red' });
    drawBooth(2.38, T0, 1, greenVinylMat, { len: 1.62, depth: 1.45, lamp: 'amber' });
    drawBooth(.85, T1, -1, greenVinylMat, { len: 1.68, depth: 1.45, lamp: 'green' });
    // Wooden host stand right before the French glass entry doors (South side)
    B(2.95, 3.55, T1 - 1.35, T1 - .70, 0, 1.10, BR2);
    B(2.92, 3.58, T1 - 1.38, T1 - .67, 1.10, 1.16, HONEY);
    r.spots.push({
      k: 'barneys_porch', d: 2.2, t: T0 + 2.2, rad: 1.8,
      label: '🦈 Route 66 Hubcap Porch · Order',
      go: () => {
        if (sfx) sfx(580, .09, 'triangle', .04);
        if (banner) banner("🦈 Barney's Beanery · Est. 1920", 'Over 45 vintage chrome hubcaps line the brick porch — step through the French doors under the giant shark!');
        openStoreHere();
      }
    });

    // Entry Threshold Partition Wall (d = 4.15 m) with Multi-Pane Mahogany-and-Glass French Storefront Windows,
    // WIDE-OPEN Multi-Pane Wooden French Glass Double Doors, GIANT SILVER SHARK & green EXIT sign! (barneys_p10.jpg, 360_h250.jpg!)
    const doorT0 = T0 + 2.35, doorT1 = T0 + 5.15;
    // Lower dark-wood wainscot & upper header across the left & right flanking storefront walls (leaving bright glass sidelights from y = 1.02 .. 2.55!)
    B(porchEnd - .12, porchEnd + .12, T0, doorT0, 0, 1.04, BR2);
    B(porchEnd - .12, porchEnd + .12, T0, doorT0, 2.55, H, BR2);
    B(porchEnd - .12, porchEnd + .12, T0, T0 + .14, 1.04, 2.55, BR2);
    B(porchEnd - .12, porchEnd + .12, doorT0 - .14, doorT0, 1.04, 2.55, BR2);
    B(porchEnd - .12, porchEnd + .12, doorT1, T1, 0, 1.04, BR2);
    B(porchEnd - .12, porchEnd + .12, doorT1, T1, 2.55, H, BR2);
    B(porchEnd - .12, porchEnd + .12, doorT1, doorT1 + .14, 1.04, 2.55, BR2);
    B(porchEnd - .12, porchEnd + .12, T1 - .14, T1, 1.04, 2.55, BR2);
    // Solid right-back wall segment behind the Yellow Mural (d = 4.25 m) so the yellow mural has solid backing while porch side has mahogany muntin glass!
    B(porchEnd + .04, porchEnd + .13, doorT1 + .22, T1 - .14, 1.04, 2.55, BR2);
    // Glass sidelight panes & mahogany French grid muntins flanking the doorway (barneys_p10.jpg!)
    for (const [ta, tb] of [[T0 + .14, doorT0 - .14], [doorT1 + .14, T1 - .14]]) {
      const gw = tb - ta, gm = (ta + tb) / 2;
      const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(.05, 1.50, gw), glassDoorMat);
      sideGlass.position.set(...P3(S(porchEnd - .04), gm, y0 + 1.80)); ig.add(sideGlass);
      for (const my of [1.54, 2.06]) {
        const hBar = new THREE.Mesh(new THREE.BoxGeometry(.09, .055, gw), darkWoodMat);
        hBar.position.set(...P3(S(porchEnd - .04), gm, y0 + my)); ig.add(hBar);
      }
      for (let m = 1; m <= 2; m++) {
        const vBar = new THREE.Mesh(new THREE.BoxGeometry(.09, 1.52, .055), darkWoodMat);
        vBar.position.set(...P3(S(porchEnd - .04), ta + gw * m / 3, y0 + 1.80)); ig.add(vBar);
      }
    }
    B(porchEnd - .12, porchEnd + .12, doorT0, doorT1, 2.55, H, BR2);
    // Transom glass panes + vintage wooden "BARNEY'S BEANERY · EST. 1920" porch header above the French doors!
    const transMesh = new THREE.Mesh(new THREE.BoxGeometry(.06, .62, doorT1 - doorT0 - .2), glassDoorMat);
    transMesh.position.set(...P3(S(porchEnd), (doorT0 + doorT1) / 2, y0 + 2.95)); ig.add(transMesh);
    const porchHdrTex = canvasTex(512, 112, (x, w, h) => {
      x.fillStyle = '#1b4d2e'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#e8c468'; x.lineWidth = 6; x.strokeRect(5, 5, w - 10, h - 10);
      x.fillStyle = '#ffe999'; x.font = '900 42px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText("BARNEY'S BEANERY", w / 2, 44);
      x.fillStyle = '#f4f0e4'; x.font = '800 20px Nunito, sans-serif';
      x.fillText('★ HISTORIC ROUTE 66 · BAR & BILLIARDS ★', w / 2, 84);
    }, false);
    const porchHdr = new THREE.Mesh(new THREE.PlaneGeometry(2.65, .58), new THREE.MeshBasicMaterial({ map: porchHdrTex }));
    porchHdr.rotation.y = inw > 0 ? -Math.PI / 2 : Math.PI / 2;
    porchHdr.position.set(...P3(S(porchEnd - .14), (doorT0 + doorT1) / 2, y0 + 2.98)); ig.add(porchHdr);
    // Two swung-open dark-wood multi-pane French glass door leaves with real 2x4 muntin grids!
    for (const [dt, dir] of [[doorT0 + .06, 1], [doorT1 - .06, -1]]) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.45, .07), darkWoodMat);
      leaf.position.set(...P3(S(porchEnd + .56), dt + dir * .05, y0 + 1.24)); ig.add(leaf);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(.82, 1.72, .085), glassDoorMat);
      pane.position.set(...P3(S(porchEnd + .56), dt + dir * .05, y0 + 1.44)); ig.add(pane);
      for (const my of [1.02, 1.44, 1.86]) {
        const hm = new THREE.Mesh(new THREE.BoxGeometry(.84, .04, .095), darkWoodMat);
        hm.position.set(...P3(S(porchEnd + .56), dt + dir * .05, y0 + my)); ig.add(hm);
      }
      const vm = new THREE.Mesh(new THREE.BoxGeometry(.04, 1.74, .095), darkWoodMat);
      vm.position.set(...P3(S(porchEnd + .56), dt + dir * .05, y0 + 1.44)); ig.add(vm);
    }
    // Glowing green EXIT box sign right above the French doors (barneys_360_h160.jpg!)
    const exitTex = canvasTex(128, 64, (x, w, h) => {
      x.fillStyle = '#0d2b1d'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#34d399'; x.lineWidth = 4; x.strokeRect(4, 4, w - 8, h - 8);
      x.fillStyle = '#6ee7b7'; x.font = '900 38px Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('EXIT', w / 2, h / 2 + 2);
    }, false);
    const exitBox = new THREE.Mesh(new THREE.BoxGeometry(.10, .24, .44), new THREE.MeshBasicMaterial({ map: exitTex }));
    exitBox.position.set(...P3(S(porchEnd + .18), doorT1 - .42, y0 + 2.62)); ig.add(exitBox);
    // ICONIC GIANT MOUNTED SILVER SHARK hanging right over the French doors inside Zone B! (barneys_360_h250.jpg!)
    {
      const sg = new THREE.Group();
      const sharkMat = new THREE.MeshStandardMaterial({ color: 0x8f99a3, roughness: .42, metalness: .35 });
      const bellyMat = new THREE.MeshStandardMaterial({ color: 0xd9dfe6, roughness: .55 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(.22, 14, 10), sharkMat);
      body.scale.set(1.0, .88, 4.6); sg.add(body);
      const belly = new THREE.Mesh(new THREE.SphereGeometry(.18, 12, 8), bellyMat);
      belly.scale.set(.92, .55, 3.8); belly.position.set(0, -.08, .05); sg.add(belly);
      const dorsal = new THREE.Mesh(new THREE.ConeGeometry(.14, .42, 4), sharkMat);
      dorsal.position.set(0, .26, -.05); dorsal.rotation.x = -.32; sg.add(dorsal);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(.24, .58, 4), sharkMat);
      tail.position.set(0, .06, 1.05); tail.rotation.x = -Math.PI / 2 - .2; sg.add(tail);
      for (const sd of [-1, 1]) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(.36, .035, .18), sharkMat);
        fin.position.set(sd * .22, -.06, -.22); fin.rotation.z = sd * -.35; sg.add(fin);
      }
      sg.position.set(...P3(S(porchEnd + .44), (doorT0 + doorT1) / 2 - .12, y0 + 2.86));
      ig.add(sg);
    }

    // ==================== 3. ZONE B — CEILING LICENSE-PLATE CHUTES + MULTICOLOR FAIRY LIGHTS (d = 4.3 .. 19.0 m) ====================
    const mainEnd = 18.6;
    const chuteStart = 4.4, chuteLen = mainEnd - chuteStart + .4, chuteMid = chuteStart + chuteLen / 2;
    const tMidAll = (T0 + T1) / 2;
    // Two angled timber V-chutes densely plastered edge-to-edge in hundreds of vintage US license plates! (barneys_p1, p3, 360_h340!)
    for (const [ct, tilt] of [[tMidAll - 1.55, .44], [tMidAll + 1.55, -.44]]) {
      const baffle = new THREE.Mesh(new THREE.PlaneGeometry(chuteLen, 2.55), platesMat);
      baffle.position.set(...P3(S(chuteMid), ct, y1 - .86));
      baffle.rotation.x = Math.PI / 2 + tilt;
      ig.add(baffle);
      const lBeam = new THREE.Mesh(new THREE.BoxGeometry(chuteLen + .3, .20, .20), darkWoodMat);
      lBeam.position.set(...P3(S(chuteMid), ct + (tilt > 0 ? -1.08 : 1.08), y1 - 1.40));
      ig.add(lBeam);
    }
    // Multicolor glowing Christmas fairy string lights crisscrossing along the license-plate beams!
    const fairyCols = [0xff3b30, 0x34c759, 0xffcc00, 0x32ade6, 0xff2d55, 0xff9500];
    const fairyMats = fairyCols.map(c => new THREE.MeshBasicMaterial({ color: c }));
    const fairyGeo = new THREE.SphereGeometry(.044, 5, 4);
    for (let d = chuteStart + .2, fi = 0; d < mainEnd + .3; d += .48, fi++) {
      for (const [lt, dy] of [[tMidAll - 2.65, -1.48], [tMidAll - .55, -1.16], [tMidAll + .55, -1.16], [tMidAll + 2.65, -1.48]]) {
        const sag = Math.sin(d * 1.4) * .07;
        const lb = new THREE.Mesh(fairyGeo, fairyMats[(fi + Math.round(lt * 3)) % fairyMats.length]);
        lb.position.set(...P3(S(d), lt, y1 + dy + sag));
        ig.add(lb);
      }
    }
    // Exposed dark-timber cross rafters + iconic RED-GLASS CONE PENDANT LAMPS + ceiling-mounted video projector (barneys_p3.jpg!)
    for (let d = 5.0; d < D - .6; d += 2.6) {
      const bm = new THREE.Mesh(new THREE.BoxGeometry(.20, .24, W - .08), darkWoodMat);
      bm.position.set(...P3(S(d), tMidAll, y1 - .14)); ig.add(bm);
      if (d < mainEnd - .2) {
        for (const lt of [T0 + 1.85, T0 + 5.10]) {
          const cord = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1.85, 5), railMat);
          cord.position.set(...P3(S(d), lt, y1 - 1.05)); ig.add(cord);
          const shade = new THREE.Mesh(new THREE.ConeGeometry(.20, .17, 12, 1, true), redShadeMat);
          shade.position.set(...P3(S(d), lt, y1 - 1.98)); ig.add(shade);
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(.06, 7, 5), warmBulbMat);
          bulb.position.set(...P3(S(d), lt, y1 - 2.04)); ig.add(bulb);
        }
      }
    }
    // Ceiling-mounted white video projector aimed at the bar drop-down projection screen (barneys_p3.jpg!)
    const projBox = new THREE.Mesh(new THREE.BoxGeometry(.42, .16, .34), new THREE.MeshStandardMaterial({ color: 0xe6e8ec, roughness: .5 }));
    projBox.position.set(...P3(S(10.8), T0 + 4.45, y1 - 1.38)); ig.add(projBox);
    const projLens = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .06, 10), new THREE.MeshBasicMaterial({ color: 0x99d6ff }));
    projLens.rotation.x = Math.PI / 2; projLens.position.set(...P3(S(10.8), T0 + 4.26, y1 - 1.38)); ig.add(projLens);

    // ==================== 4. LEFT WALL (NORTH, T0): MASSIVE LONG HONEY-WOOD MAIN BAR (d = 4.6 .. 18.2 m) ====================
    const barStart = 4.6, barEnd = 18.2;
    B(barStart, barEnd, T0 + 1.15, T0 + 1.82, 0, 1.02, BR2);
    B(barStart - .05, barEnd + .06, T0 + 1.10, T0 + 1.94, 1.02, 1.09, HONEY);   // wide honey-amber wood bar top!
    B(barStart, barEnd, T0 + 1.94, T0 + 2.01, .18, .22, BRS);                     // gleaming brass footrail
    // Iconic CRIMSON-RED backlit backbar glow + glowing TEAL under-bar beer coolers (barneys_p1.jpg & barneys_p5.jpg!)
    quad(glow, P3(S(barStart + .1), T0 + .12, y0 + 1.04), P3(S(barEnd - .1), T0 + .12, y0 + 1.04), P3(S(barEnd - .1), T0 + .12, y0 + 2.04), P3(S(barStart + .1), T0 + .12, y0 + 2.04), 0xd91424);
    quad(glow, P3(S(barStart + .1), T0 + 1.14, y0 + .72), P3(S(barEnd - .1), T0 + 1.14, y0 + .72), P3(S(barEnd - .1), T0 + 1.14, y0 + .96), P3(S(barStart + .1), T0 + 1.14, y0 + .96), 0x14b8a6);
    // 5 tall sticker-covered red-lit fluted round bar columns cleanly framing the big screen & checkered arch bays (barneys_p5.jpg!)
    const colMat = new THREE.MeshStandardMaterial({ color: 0x9e1820, emissive: 0x5c060a, roughness: .48 });
    for (const cd of [5.30, 8.95, 12.65, 14.30, 17.55]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(.14, .16, 3.05, 12), colMat);
      col.position.set(...P3(S(cd), T0 + .34, y0 + 2.38)); ig.add(col);
    }
    // 50+ draft beer tap handles & chrome tap bridge + backlit liquor tiers along the crimson backbar!
    B(barStart + .1, barEnd - .1, T0 + .10, T0 + .52, .92, 1.02, BR2);
    B(barStart + .2, barEnd - .2, T0 + .12, T0 + .32, 1.44, 1.48, BRS);
    const tapBridge = new THREE.Mesh(new THREE.BoxGeometry(barEnd - barStart - .5, .07, .07), chromeMat);
    tapBridge.position.set(...P3(S((barStart + barEnd) / 2), T0 + .44, y0 + 1.24)); ig.add(tapBridge);
    for (let d = barStart + .35; d < barEnd - .35; d += .27) {
      B(d, d + .07, T0 + .40, T0 + .48, 1.02, 1.44, PLT[((d * 7) | 0) % PLT.length]);
      B(d + .08, d + .15, T0 + .16, T0 + .26, 1.02, 1.36, PLT[((d * 11 + 2) | 0) % PLT.length]);
      B(d + .04, d + .11, T0 + .16, T0 + .24, 1.48, 1.78, PLT[((d * 13 + 5) | 0) % PLT.length]);
    }
    // 5 GLOWING COLORFUL LAVA LAMPS right on the honey-wood bar counter! (barneys_p1.jpg & barneys_p5.jpg!)
    const lavaCols = [0xff2e93, 0x00e5ff, 0xa3ff12, 0xff6b2b, 0xbc4bff];
    for (let i = 0; i < 5; i++) {
      const ld = barStart + 1.4 + i * 2.65;
      if (ld > barEnd - .6) continue;
      const baseCone = new THREE.Mesh(new THREE.ConeGeometry(.085, .14, 10), new THREE.MeshStandardMaterial({ color: 0x8b6a48, metalness: .5, roughness: .35 }));
      baseCone.position.set(...P3(S(ld), T0 + 1.72, y0 + 1.16)); ig.add(baseCone);
      const lavaGlass = new THREE.Mesh(new THREE.ConeGeometry(.072, .34, 10), new THREE.MeshBasicMaterial({ color: lavaCols[i % lavaCols.length] }));
      lavaGlass.position.set(...P3(S(ld), T0 + 1.72, y0 + 1.38)); ig.add(lavaGlass);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(.032, .07, 8), chromeMat);
      cap.position.set(...P3(S(ld), T0 + 1.72, y0 + 1.58)); ig.add(cap);
    }
    // Iconic Black-and-White CHECKERED ARCH "BARNEY'S BEANERY · SANTA MONICA" behind the taps! (barneys_p5.jpg!)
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
    const archSign = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 1.15), new THREE.MeshBasicMaterial({ map: archTex }));
    archSign.position.set(...P3(S(15.8), T0 + .15, y0 + 2.58));
    ig.add(archSign);

    // Giant pull-down PROJECTION SCREEN over the middle of the bar (barneys_p1.jpg!) + 3 Live Sports TVs
    const projTex = canvasTex(512, 288, (x, w, h) => {
      x.fillStyle = '#182436'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#1d5b34'; x.fillRect(16, 16, w - 32, h - 72);
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 4; x.strokeRect(28, 28, w - 56, h - 96);
      x.beginPath(); x.moveTo(w / 2, 28); x.lineTo(w / 2, h - 68); x.stroke();
      x.beginPath(); x.arc(w / 2, (h - 40) / 2, 34, 0, Math.PI * 2); x.stroke();
      x.fillStyle = '#111827'; x.fillRect(0, h - 52, w, 52);
      x.fillStyle = '#ffd23f'; x.font = '900 24px Nunito, sans-serif'; x.textAlign = 'left'; x.fillText('LA LIVE SPORTS', 18, h - 18);
      x.fillStyle = '#34d399'; x.font = '900 20px Nunito, sans-serif'; x.textAlign = 'right'; x.fillText("BARNEY'S SM", w - 18, h - 18);
    }, false);
    const projSc = new THREE.Mesh(new THREE.PlaneGeometry(3.15, 1.75), new THREE.MeshBasicMaterial({ map: projTex }));
    projSc.position.set(...P3(S(10.8), T0 + .54, y0 + 2.74));
    ig.add(projSc);

    const makeTvMesh = (bg, ac, sc, lbl, tw = 1.18, th = .70) => {
      const tvTex = canvasTex(256, 144, (x, w, h) => {
        x.fillStyle = bg; x.fillRect(0, 0, w, h);
        x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 3; x.strokeRect(14, 18, w - 28, h - 54);
        x.beginPath(); x.moveTo(w / 2, 18); x.lineTo(w / 2, h - 36); x.stroke();
        x.fillStyle = 'rgba(0,0,0,.78)'; x.fillRect(0, h - 34, w, 34);
        x.fillStyle = ac; x.font = '900 16px Nunito, sans-serif'; x.textAlign = 'left'; x.fillText(sc, 10, h - 12);
        x.fillStyle = '#ffffff'; x.font = '700 12px Nunito, sans-serif'; x.textAlign = 'right'; x.fillText(lbl, w - 10, h - 13);
      }, false);
      return new THREE.Mesh(new THREE.PlaneGeometry(tw, th), new THREE.MeshBasicMaterial({ map: tvTex }));
    };
    const barTvs = [
      [6.2, '#1a5c2a', '#ffd23f', 'LA  5 - 3  SD', 'BASEBALL · 7TH'],
      [8.3, '#1a3566', '#ff8c24', 'LAL 98 - 94', 'BASKETBALL · Q4'],
      [13.4, '#243b55', '#38bdf8', 'LAK 3 - 2', 'HOCKEY · 3RD'],
    ];
    for (const [tvD, bg, ac, sc, lbl] of barTvs) {
      B(tvD - .64, tvD + .64, T0 + .05, T0 + .14, 2.10, 2.88, 0x14161a);
      const tvSc = makeTvMesh(bg, ac, sc, lbl);
      tvSc.position.set(...P3(S(tvD), T0 + .16, y0 + 2.49));
      ig.add(tvSc);
    }

    // 10 Sit-able PLUSH HIGH-BACKED LEATHER SWIVEL CAPTAIN BARSTOOLS (alternating dark brown & classic red — barneys_360_zoom_back.jpg & barneys_p1.jpg!)
    const brownLthr = new THREE.MeshStandardMaterial({ color: 0x4a2a1a, roughness: .48 });
    const redLthr = new THREE.MeshStandardMaterial({ color: 0x9e1c22, roughness: .46 });
    for (let d = barStart + .55, idx = 0; d < barEnd - .35; d += 1.32, idx++) {
      const lMat = idx % 3 === 0 ? redLthr : brownLthr;
      B(d - .20, d + .20, T0 + 2.04, T0 + 2.42, .68, .76, idx % 3 === 0 ? RED : BR2);
      B(d - .04, d + .04, T0 + 2.19, T0 + 2.27, 0, .68, 0x22262a);
      B(d - .16, d + .16, T0 + 2.08, T0 + 2.38, .20, .24, BRS);
      // High contoured leather backrest (faces the bar!)
      const bk = new THREE.Mesh(new THREE.BoxGeometry(.38, .46, .09), lMat);
      bk.position.set(...P3(S(d), T0 + 2.42, y0 + .98)); ig.add(bk);
      addSeatST(S(d), T0 + 2.22, y0 + .77, 0, -1, 0, 0, 0, openStoreHere);
    }
    // Diegetic bar order spots along the bar aisle
    for (const bd of [8.0, 14.5]) {
      r.spots.push({
        k: 'barneys_bar', d: bd, t: T0 + 2.85, rad: 1.85,
        label: "🍺 Order at Barney's Bar",
        go: () => openStoreHere()
      });
    }

    // ==================== 5. FRONT-RIGHT ENTRY CORNER (d = 4.3 .. 8.2 m, South — barneys_p3.jpg & barneys_sv_aimed.jpg!) ====================
    // Giant iconic yellow/red "THE ORIGINAL Barney's Beanery" mural on the front-right partition wall facing into the room (barneys_p3.jpg!)
    const origTex = canvasTex(512, 384, (x, w, h) => {
      x.fillStyle = '#f5d020'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#c9242b';
      x.beginPath(); x.ellipse(w / 2, 82, 118, 42, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#f5d020'; x.font = '900 26px Nunito, sans-serif'; x.textAlign = 'center';
      x.fillText('THE', w / 2, 70); x.fillText('ORIGINAL', w / 2, 98);
      x.fillStyle = '#151515'; x.font = '900 90px Georgia, serif';
      x.fillText("Barney's", w / 2, 204);
      x.fillText('Beanery', w / 2, 294);
    }, false);
    const origMural = new THREE.Mesh(new THREE.PlaneGeometry(3.15, 2.22), new THREE.MeshBasicMaterial({ map: origTex }));
    origMural.rotation.y = inw > 0 ? Math.PI / 2 : -Math.PI / 2;
    origMural.position.set(...P3(S(porchEnd + .16), T1 - 1.72, y0 + 2.25));
    ig.add(origMural);
    // Standing ATM machine right inside the French doors beside the yellow mural (barneys_p3.jpg!)
    B(porchEnd + .18, porchEnd + .62, doorT1 + .15, doorT1 + .62, 0, 1.52, 0x1e293b);
    const atmSc = new THREE.Mesh(new THREE.PlaneGeometry(.34, .26), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    atmSc.rotation.y = inw > 0 ? Math.PI / 2 : -Math.PI / 2;
    atmSc.position.set(...P3(S(porchEnd + .63), doorT1 + .38, y0 + 1.18)); ig.add(atmSc);

    // Green-and-white vertical-striped accent wall behind the front-right Rainbow Corner Booth (barneys_sv_aimed.jpg!)
    const gwStripeTex = canvasTex(256, 256, (x, w, h) => {
      for (let i = 0; i < 8; i++) {
        x.fillStyle = i % 2 ? '#f0eee6' : '#1b4d2e';
        x.fillRect(i * (w / 8), 0, w / 8 + 1, h);
      }
    }, true);
    const gwAlcove = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), new THREE.MeshStandardMaterial({ map: gwStripeTex, roughness: .75, side: THREE.DoubleSide }));
    gwAlcove.rotation.y = Math.PI;
    gwAlcove.position.set(...P3(S(6.4), T1 - .10, y0 + 2.05)); ig.add(gwAlcove);
    // Front-right Rainbow-Striped Corner Booth + angled vintage racing-stripe surfboard & vinyl-record shelf overhead (barneys_sv_aimed.jpg!)
    drawBooth(5.15, T1, -1, rainbowMat, { len: 2.15, depth: 1.65, lamp: 'amber' });
    const surfTex = canvasTex(512, 128, (x, w, h) => {
      x.fillStyle = '#f4ebd0'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#c8232c'; x.fillRect(0, 44, w, 40);
      x.fillStyle = '#1d7a6e'; x.fillRect(0, 56, w, 16);
      x.fillStyle = '#241812'; x.font = '900 22px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('SANTA MONICA · ROUTE 66', w / 2, 24);
    }, false);
    const surfBoard = new THREE.Mesh(new THREE.BoxGeometry(2.85, .09, .58), new THREE.MeshStandardMaterial({ map: surfTex, roughness: .42 }));
    surfBoard.position.set(...P3(S(6.45), T1 - .42, y0 + 2.95));
    surfBoard.rotation.z = inw > 0 ? .34 : -.34; ig.add(surfBoard);
    for (let vi = 0; vi < 5; vi++) {
      const rec = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .02, 12), railMat);
      rec.rotation.x = Math.PI / 2;
      rec.position.set(...P3(S(5.6 + vi * .44), T1 - .14, y0 + 2.75 + vi * .14)); ig.add(rec);
    }

    // ==================== 6. MID-RIGHT BOOTH ROW + CHOPPER MOTORCYCLE DIVIDER + SOUTH DINING BAY (d = 8.4 .. 18.0 m) ====================
    // Low wood & brass divider partition wall separating the Main Bar Aisle from the walkable South Side Dining Bay!
    // Leaves wide walkable openings at BOTH ends (d = 7.3..8.6 AND d = 16.4..18.6) so you can walk freely into the South Dining Bay!
    const divT = T0 + 6.45;
    B(8.6, 16.4, divT - .12, divT + .12, 0, 1.24, BR2);
    B(8.55, 16.45, divT - .15, divT + .15, 1.24, 1.30, HONEY);
    // 3 Rainbow Vertical-Striped Banquette Booths facing the main center walk aisle (barneys_360_zoom_booths.jpg!)
    for (const [bd, hasL] of [[8.7, 'amber'], [11.4, null], [14.1, 'amber']]) {
      drawBooth(bd, divT - .06, -1, rainbowMat, { len: 2.12, depth: 1.48, lamp: hasL });
    }

    // HERO PROP: FULL-SIZE 3D WHITEWALL CHROME CHOPPER MOTORCYCLE mounted right atop the divider wall! (barneys_sv_aimed.jpg, 360_zoom_booths.jpg, f_02 & f_11!)
    const motoGroup = new THREE.Group();
    const motoHeadlightMat = new THREE.MeshBasicMaterial({ color: 0xfff2c6 });
    {
      const tireMat = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: .82 });
      const wwMat = new THREE.MeshBasicMaterial({ color: 0xf7f5ee });
      const tankMat = new THREE.MeshStandardMaterial({ color: 0xc8232c, roughness: .26, metalness: .38 });
      const addWheel = (wx, rad) => {
        const tire = new THREE.Mesh(new THREE.TorusGeometry(rad, .085, 10, 24), tireMat);
        tire.position.set(wx, rad + .04, 0); motoGroup.add(tire);
        // Prominent crisp dual-sided WHITEWALL tire rings (barneys_sv_aimed.jpg & f_02!)
        for (const wz of [-.068, .068]) {
          const ww = new THREE.Mesh(new THREE.RingGeometry(rad - .11, rad - .03, 24), wwMat);
          ww.position.set(wx, rad + .04, wz);
          if (wz < 0) ww.rotation.y = Math.PI;
          motoGroup.add(ww);
        }
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(.085, .085, .16, 10), chromeMat);
        hub.rotation.x = Math.PI / 2; hub.position.set(wx, rad + .04, 0); motoGroup.add(hub);
        for (let sp = 0; sp < 8; sp++) {
          const spoke = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, rad * 1.65, 5), chromeMat);
          spoke.position.set(wx, rad + .04, 0); spoke.rotation.z = (sp / 8) * Math.PI; motoGroup.add(spoke);
        }
      };
      addWheel(-.74, .34);   // rear fat whitewall wheel
      addWheel(.80, .36);    // raked front whitewall wheel
      // Sculpted red curved front & rear fenders over the whitewall tires
      const rFend = new THREE.Mesh(new THREE.TorusGeometry(.43, .055, 8, 16, Math.PI * .72), tankMat);
      rFend.position.set(-.74, .38, 0); rFend.rotation.z = Math.PI * .22; motoGroup.add(rFend);
      const fFend = new THREE.Mesh(new THREE.TorusGeometry(.45, .042, 8, 16, Math.PI * .55), tankMat);
      fFend.position.set(.80, .40, 0); fFend.rotation.z = Math.PI * .28; motoGroup.add(fFend);
      // Chrome frame & sculpted V-twin engine cylinders + dual gleaming exhaust pipes
      const crank = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .28, 12), chromeMat);
      crank.rotation.x = Math.PI / 2; crank.position.set(-.06, .42, 0); motoGroup.add(crank);
      for (const ang of [-.42, .42]) {
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(.10, .11, .38, 12), chromeMat);
        cyl.position.set(-.06 + ang * .34, .64, 0); cyl.rotation.z = ang; motoGroup.add(cyl);
      }
      for (const ez of [-.18, .18]) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.034, .040, 1.24, 8), chromeMat);
        pipe.rotation.z = Math.PI / 2; pipe.position.set(-.42, .30, ez); motoGroup.add(pipe);
      }
      // Classic red teardrop fuel tank + low black cruiser seat + rear fender
      const tank = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 10), tankMat);
      tank.scale.set(1.65, .75, .95); tank.position.set(.18, .88, 0); motoGroup.add(tank);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(.48, .10, .28), railMat);
      seat.position.set(-.34, .74, 0); motoGroup.add(seat);
      // Long raked chrome front forks + high ape-hanger handlebars + glowing round chrome headlight!
      for (const fz of [-.11, .11]) {
        const fork = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, 1.05, 8), chromeMat);
        fork.position.set(.56, .82, fz); fork.rotation.z = .44; motoGroup.add(fork);
      }
      const hBar = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .72, 8), chromeMat);
      hBar.rotation.x = Math.PI / 2; hBar.position.set(.34, 1.24, 0); motoGroup.add(hBar);
      const hLamp = new THREE.Mesh(new THREE.CylinderGeometry(.095, .075, .14, 12), chromeMat);
      hLamp.rotation.z = Math.PI / 2; hLamp.position.set(.62, 1.06, 0); motoGroup.add(hLamp);
      const hGlass = new THREE.Mesh(new THREE.CircleGeometry(.09, 12), motoHeadlightMat);
      hGlass.rotation.y = Math.PI / 2; hGlass.position.set(.695, 1.06, 0); motoGroup.add(hGlass); interactive.push(hGlass);
      motoGroup.position.set(...P3(S(12.45), divT, y0 + 1.32));
      ig.add(motoGroup);
    }
    r.spots.push({
      k: 'barneys_chopper', d: 12.45, t: divT - 1.75, rad: 2.0,
      label: "🏍️ Rev the Barney's Chopper",
      go: () => {
        if (sfx) {
          sfx(92, .22, 'sawtooth', .06);
          setTimeout(() => sfx(138, .28, 'sawtooth', .065), 140);
          setTimeout(() => sfx(105, .32, 'sawtooth', .045), 360);
        }
        motoHeadlightMat.color.setHex(0xffffff);
        setTimeout(() => motoHeadlightMat.color.setHex(0xfff2c6), 700);
        if (banner) banner("🏍️ Barney's Route 66 Chopper!", 'VROOM! Classic whitewall V-twin cruiser perched right above the rainbow booths at 1351 3rd St Promenade.');
      }
    });

    // WALKABLE SOUTH SIDE DINING BAY behind the motorcycle divider (T0 + 6.7 .. T1, d = 8.4 .. 18.0 m — barneys_360_zoom_booths.jpg!)
    for (const [sd, idx] of [[9.0, 0], [11.8, 1], [14.6, 2]]) {
      drawBooth(sd, T1, -1, idx % 2 ? greenVinylMat : rainbowMat, { len: 1.98, depth: 1.42, lamp: idx % 2 ? 'green' : 'amber' });
    }
    // Sports TVs mounted on the South brick wall inside the Side Dining Bay
    for (const [tvD, bg, ac, sc, lbl] of [[10.6, '#1a3566', '#ffd23f', 'NFL 24 - 21', 'LIVE · 4TH'], [15.4, '#1b4d2e', '#7dffb3', 'MLS 2 - 1', 'LAFC LIVE']]) {
      B(tvD - .60, tvD + .60, T1 - .14, T1 - .05, 2.05, 2.82, 0x14161a);
      const tvS = makeTvMesh(bg, ac, sc, lbl, 1.12, .66);
      tvS.rotation.y = Math.PI;
      tvS.position.set(...P3(S(tvD), T1 - .16, y0 + 2.44)); ig.add(tvS);
    }

    // ==================== 7. ZONE C — BACK GROUND-FLOOR BILLIARDS & GAME HALL (d = 18.6 .. D — 360_zoom_back.jpg & f_05–07!) ====================
    const poolHallStart = 18.7;
    // Iconic YELLOW-AND-BLACK CAUTION-STRIPED THRESHOLD across the entrance to the Back Billiards Hall (f_06.jpg!)
    const hazTex = makeHazardStripeTex(canvasTex);
    hazTex.repeat.set(Math.max(4, W / 1.1), 1);
    const hazStrip = new THREE.Mesh(new THREE.PlaneGeometry(.24, W - .20), new THREE.MeshStandardMaterial({ map: hazTex, roughness: .65, polygonOffset: true, polygonOffsetFactor: -4 }));
    hazStrip.rotation.x = -Math.PI / 2;
    hazStrip.position.set(...P3(S(poolHallStart), tMidAll, y0 + .046));
    ig.add(hazStrip);

    // Back-left Restroom / Kitchen Hallway Archway with wooden "COLD BEER" & "RESTROOMS" sign (barneys_360_zoom_back.jpg!)
    B(18.7, 20.6, T0 + .06, T0 + .28, 0, 2.6, DARK_WOOD);
    const coldBeerTex = canvasTex(320, 96, (x, w, h) => {
      x.fillStyle = '#4a2915'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#d4aa4a'; x.lineWidth = 5; x.strokeRect(5, 5, w - 10, h - 10);
      x.fillStyle = '#ffe999'; x.font = '900 38px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('COLD BEER', w / 2, h / 2 + 2);
    }, false);
    const cbSign = new THREE.Mesh(new THREE.PlaneGeometry(1.65, .48), new THREE.MeshBasicMaterial({ map: coldBeerTex }));
    cbSign.rotation.y = inw > 0 ? -Math.PI / 2 : Math.PI / 2;
    cbSign.position.set(...P3(S(18.75), T0 + 1.05, y0 + 2.85)); ig.add(cbSign);

    // TWO FULL-SIZE 1:1 INTERACTIVE GREEN-FELT POOL TABLES ON THE GROUND FLOOR! (barneys_360_zoom_back.jpg & f_05–07!)
    const feltMat = new THREE.MeshStandardMaterial({ color: FELT, roughness: .88 });
    const poolD = Math.min(D - 4.5, 22.1);
    const poolTs = [T0 + Math.max(2.15, W * .27), T0 + Math.min(W - 2.15, W * .72)];
    poolTs.forEach((pt, tIdx) => {
      // 8-ft billiard table (2.48 m × 1.36 m, 0.81 m tall) with solid collision
      B(poolD - 1.24, poolD + 1.24, pt - .68, pt + .68, .64, .81, DARK_WOOD);
      for (const dx of [-1.06, 1.06]) for (const dt of [-.52, .52]) {
        B(poolD + dx - .08, poolD + dx + .08, pt + dt - .08, pt + dt + .08, 0, .64, DARK_WOOD);
      }
      const felt = new THREE.Mesh(new THREE.BoxGeometry(2.22, .035, 1.12), feltMat);
      felt.position.set(...P3(S(poolD), pt, y0 + .815)); ig.add(felt);
      // 6 brass/leather corner & side pockets
      for (const dx of [-1.08, 0, 1.08]) for (const dt of [-.54, .54]) {
        const pk = new THREE.Mesh(new THREE.CylinderGeometry(.065, .065, .04, 10), railMat);
        pk.position.set(...P3(S(poolD + dx), pt + dt, y0 + .82)); ig.add(pk);
      }
      // 16 individually animated 3D billiard balls (cue ball + full 15-ball triangle rack!)
      const rackSpec = [
        [-.62, 0, 0xf6f6f2],   // cue ball
        [.34, 0, 0xe8b923],
        [.41, -.042, 0x1e60a8], [.41, .042, 0xc82828],
        [.48, -.084, 0x7b2cbf], [.48, 0, 0x16181c], [.48, .084, 0xf77f00],
        [.55, -.126, 0x2b8a3e], [.55, -.042, 0x9b2226], [.55, .042, 0xe8b923], [.55, .126, 0x1e60a8],
        [.62, -.168, 0xc82828], [.62, -.084, 0x7b2cbf], [.62, 0, 0xf77f00], [.62, .084, 0x2b8a3e], [.62, .168, 0x9b2226],
      ];
      const ballMeshes = rackSpec.map(([bx2, bt2, col]) => {
        const bl = new THREE.Mesh(new THREE.SphereGeometry(.031, 8, 6), new THREE.MeshStandardMaterial({ color: col, roughness: .22 }));
        bl.position.set(...P3(S(poolD + bx2), pt + bt2, y0 + .862));
        ig.add(bl); interactive.push(bl);
        return { m: bl, rx: bx2, rt: bt2 };
      });
      // Wooden cue stick resting neatly along the table rail
      const railCue = new THREE.Mesh(new THREE.CylinderGeometry(.011, .017, 1.44, 6), honeyMat);
      railCue.rotation.z = Math.PI / 2;
      railCue.position.set(...P3(S(poolD - .15), pt - .62, y0 + .845)); ig.add(railCue);

      // 3-shade stained-glass pool lamp bar directly overhead (high enough to never occlude the back marquee!)
      const lampY = y0 + 2.58;
      const lBar = new THREE.Mesh(new THREE.BoxGeometry(1.70, .04, .05), new THREE.MeshStandardMaterial({ color: BRS, metalness: .6, roughness: .35 }));
      lBar.position.set(...P3(S(poolD), pt, lampY + .16)); ig.add(lBar);
      for (const dx of [-.56, 0, .56]) {
        const sh = new THREE.Mesh(new THREE.ConeGeometry(.22, .16, 8, 1, true), dx === 0 ? redShadeMat : greenShadeMat);
        sh.position.set(...P3(S(poolD + dx), pt, lampY + .06)); ig.add(sh);
        const bb = new THREE.Mesh(new THREE.SphereGeometry(.055, 7, 5), warmBulbMat);
        bb.position.set(...P3(S(poolD + dx), pt, lampY + .01)); ig.add(bb);
      }

      // Interactive Playable Pool Break-Shot! (Scatters balls physically with multi-ball clack SFX, then re-racks on next tap!)
      let broken = false;
      r.spots.push({
        k: 'barneys_pool_' + tIdx, d: poolD - 1.55, t: pt, rad: 1.85,
        label: `🎱 Play Pool (Table ${tIdx + 1})`,
        go: () => {
          broken = !broken;
          if (broken) {
            if (sfx) {
              sfx(1180, .06, 'triangle', .07);
              setTimeout(() => sfx(940, .05, 'triangle', .05), 55);
              setTimeout(() => sfx(1320, .05, 'triangle', .045), 115);
              setTimeout(() => sfx(820, .06, 'triangle', .035), 190);
            }
            ballMeshes.forEach((b, bi) => {
              const seed = (bi + 1) * 37 + tIdx * 17;
              const sx = -0.92 + ((seed * 29) % 184) / 100;
              const st = -0.44 + ((seed * 47) % 88) / 100;
              b.m.position.set(...P3(S(poolD + sx), pt + st, y0 + .862));
            });
            if (banner) banner(`🎱 CRACK! Clean break on Table ${tIdx + 1}!`, '2 stripes dropped on the break! Tap again to re-rack for the next game.');
          } else {
            if (sfx) sfx(520, .08, 'sine', .04);
            ballMeshes.forEach(b => b.m.position.set(...P3(S(poolD + b.rx), pt + b.rt, y0 + .862)));
            if (banner) banner(`🎱 Table ${tIdx + 1} Re-Racked!`, '15 balls racked tight — step up and break!');
          }
        }
      });
    });

    // Wall cue rack (8 wooden cues) + green chalkboard scoreboard on North back wall (barneys_360_zoom_back.jpg!)
    const cueBack = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.55, .08), darkWoodMat);
    cueBack.position.set(...P3(S(poolD), T0 + .10, y0 + 1.45)); ig.add(cueBack);
    for (let k = 0; k < 8; k++) {
      const cue = new THREE.Mesh(new THREE.CylinderGeometry(.014, .020, 1.44, 6), honeyMat);
      cue.position.set(...P3(S(poolD - .70 + k * .20), T0 + .16, y0 + 1.45)); ig.add(cue);
    }

    // Giant Back-Wall Sports Projection Screen (f_07.jpg left!) + Iconic Neon Marquee + Interactive Vintage Route 66 Jukebox!
    const backProj = new THREE.Mesh(new THREE.PlaneGeometry(3.45, 2.05), new THREE.MeshBasicMaterial({ map: projTex }));
    backProj.rotation.y = inw > 0 ? -Math.PI / 2 : Math.PI / 2;
    backProj.position.set(...P3(S(D - .16), poolTs[0], y0 + 2.38));
    ig.add(backProj);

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
      x.fillText('EST. 1920 · 1351 3RD ST PROMENADE', w / 2, 212);
    }, false);
    const neonMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.55, 1.22), new THREE.MeshBasicMaterial({ map: neonTex }));
    neonMesh.rotation.y = inw > 0 ? -Math.PI / 2 : Math.PI / 2;
    neonMesh.position.set(...P3(S(D - .16), poolTs[1], y0 + 2.96));
    ig.add(neonMesh);

    // Vintage Glowing Wurlitzer-style Route 66 Jukebox on the back-right corner (interactive!)
    const jkD = D - .62, jkT = T1 - .82;
    B(jkD - .38, jkD + .38, jkT - .42, jkT + .42, 0, 1.56, 0x3b1d14);
    const jkArch = new THREE.Mesh(new THREE.TorusGeometry(.38, .058, 8, 18, Math.PI), new THREE.MeshBasicMaterial({ color: 0xff3b9a }));
    jkArch.rotation.y = inw > 0 ? -Math.PI / 2 : Math.PI / 2;
    jkArch.position.set(...P3(S(jkD - .36), jkT, y0 + 1.48)); ig.add(jkArch);
    const jkTex = canvasTex(256, 384, (x, w, h) => {
      x.fillStyle = '#2b140d'; x.fillRect(0, 0, w, h);
      const gr = x.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#ff3b9a'); gr.addColorStop(.5, '#ffd23f'); gr.addColorStop(1, '#38bdf8');
      x.strokeStyle = gr; x.lineWidth = 14; x.strokeRect(10, 10, w - 20, h - 20);
      x.fillStyle = '#fff5d6'; x.fillRect(28, 32, w - 56, 118);
      x.fillStyle = '#1d1d1f'; x.font = '900 22px Georgia, serif'; x.textAlign = 'center';
      x.fillText('ROUTE 66', w / 2, 64);
      x.font = '800 16px Nunito, sans-serif'; x.fillText('CLASSIC JUKEBOX', w / 2, 88);
      for (let r2 = 0; r2 < 3; r2++) {
        x.fillStyle = r2 % 2 ? '#e63946' : '#2a9d8f';
        x.fillRect(40, 102 + r2 * 14, w - 80, 9);
      }
      x.fillStyle = '#b8c0cc'; x.fillRect(32, 174, w - 64, 174);
      x.fillStyle = '#2b3038';
      for (let g2 = 0; g2 < 10; g2++) x.fillRect(42, 184 + g2 * 16, w - 84, 8);
    }, false);
    const jkGlow = new THREE.Mesh(new THREE.PlaneGeometry(.66, 1.12), new THREE.MeshBasicMaterial({ map: jkTex }));
    jkGlow.rotation.y = inw > 0 ? -Math.PI / 2 : Math.PI / 2;
    jkGlow.position.set(...P3(S(jkD - .39), jkT, y0 + .96)); ig.add(jkGlow);
    r.spots.push({
      k: 'barneys_jukebox', d: jkD - 1.15, t: jkT, rad: 1.85,
      label: '🎵 Play the Route 66 Jukebox',
      go: () => {
        if (sfx) { [523, 659, 784].forEach((f, i) => sfx(f, .10, 'triangle', .04, i * .07)); }
        if (openMusic) openMusic();
        else if (banner) banner("🎵 Barney's Route 66 Jukebox", 'Spinning classic California roadhouse rock & blues!');
      }
    });

    // 2 Wooden High-Top Cocktail Tables & Barstools along the back-right edge (f_07.jpg right!)
    for (const htD of [19.8, 24.4]) {
      const htT = T1 - 1.05;
      B(htD - .36, htD + .36, htT - .36, htT + .36, 1.00, 1.06, HONEY);
      B(htD - .05, htD + .05, htT - .05, htT + .05, 0, 1.00, IRN);
      for (const ds of [-.56, .56]) {
        B(htD + ds - .16, htD + ds + .16, htT - .16, htT + .16, .68, .74, RED);
        B(htD + ds - .04, htD + ds + .04, htT - .04, htT + .04, 0, .68, IRN);
        addSeatST(S(htD + ds), htT, y0 + .74, -ds * inw, 0, 0, 0, 0, openStoreHere);
      }
    }

    // Warm overhead ambient glow strips across the Back Billiards Hall so the entire room reads vibrant & inviting!
    quad(glow, P3(S(19.6), T0 + 1.2, y1 - .06), P3(S(20.1), T0 + 1.2, y1 - .06), P3(S(20.1), T1 - 1.2, y1 - .06), P3(S(19.6), T1 - 1.2, y1 - .06), 0xffe4a8);
    quad(glow, P3(S(D - 1.8), T0 + 1.2, y1 - .06), P3(S(D - 1.3), T0 + 1.2, y1 - .06), P3(S(D - 1.3), T1 - 1.2, y1 - .06), P3(S(D - 1.8), T1 - 1.2, y1 - .06), 0xffe4a8);

    // Keep the cue balls and the switchable motorcycle light independent.
    mergeStatic?.(ig, interactive);
    g.add(ig);
    return true;
  },
};
