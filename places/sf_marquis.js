import {curtains} from '../js/fixture-kit.js?v=1';
// San Francisco Marriott Marquis & SoMa Heroes — Lazy ES Module extracted from index.html
let THREE, publicActions, std, canvasTex, labelTex, shrinkCanvas, mergeGeometries, mulberry, clamp, lerp, TAU, inPoly, packE, packGround, placeTexture, addSeat, makeCarModel, MAXANI, MQ, MQ_STAIR, MQ_DESK, mqXY, mqAB, mqIn, mqTowerH, mqDeskHole, mqTG, mqTY, mqTRect, mqTBlk, mqTSign, mqLoungeT, mqLoungeB, SOMA_PEOPLE, YBG_TERR, ybgZT, pitStair;
function bindApi(api) {
  ({ THREE, publicActions, std, canvasTex, labelTex, shrinkCanvas, mergeGeometries, mulberry, clamp, lerp, TAU, inPoly, packE, packGround, placeTexture, addSeat, makeCarModel, MAXANI, MQ, MQ_STAIR, MQ_DESK, mqXY, mqAB, mqIn, mqTowerH, mqDeskHole, mqTG, mqTY, mqTRect, mqTBlk, mqTSign, mqLoungeT, mqLoungeB, SOMA_PEOPLE, YBG_TERR, ybgZT, pitStair } = api);
}
export function buildPit(pk, g, W3, api) { bindApi(api); return _buildPit(pk, g, W3); }
export function build(pk, g, W3, api) { bindApi(api); buildMarquis(pk, g, W3); buildSomaHeroes(pk, g, W3); }

const MQ_BOOTHS = [[-30.65,-28.19,-43.15,-38.24,1,"110","Backroads"],[-30.65,-28.19,-48.06,-43.15,1,"108","Avantgarde Vacations"],[-30.65,-28.19,-52.98,-48.06,1,"106","American Classic Tours"],[-30.65,-28.19,-60.39,-52.98,1,"104","Alexander+Roberts"],[-30.65,-28.19,-65.31,-60.39,1,"102","Gohagan & Company · AHI International"],[-30.65,-28.19,-70.22,-65.31,1,"100","AAA Exclusive Vacations"],
  [-35.56,-33.11,-40.69,-38.24,-1,"115","Celtic Tours Vacations"],[-35.56,-33.11,-45.61,-40.69,-1,"113","Avanti Destinations"],[-35.56,-33.11,-50.52,-45.61,-1,"111","Audley Travel"],[-35.56,-33.11,-52.98,-50.52,-1,"109","ACIS"],[-35.56,-33.11,-57.94,-52.98,-1,"107","AmaWaterways"],[-35.56,-33.11,-62.85,-57.94,-1,"105","ALG Vacations"],[-35.56,-33.11,-67.76,-62.85,-1,"103","Adventures by Disney · National Geographic Expeditions by Private Jet"],[-35.56,-33.11,-70.22,-67.76,-1,"101","Abercrombie & Kent USA"],
  [-38.06,-35.56,-40.69,-38.24,1,"208","Exoticca Travel"],[-38.06,-35.56,-43.15,-40.69,1,"206","Elite Voyages"],[-38.06,-35.56,-50.52,-43.15,1,"204","DH Travel Services"],[-38.06,-35.56,-65.31,-50.52,1,"202","Collette"],[-38.06,-35.56,-70.22,-65.31,1,"200","CIE Tours"],
  [-42.97,-40.52,-55.43,-38.24,-1,"205–213","EF Education First: Adventures, Go Ahead Tours, Ultimate Break, Educational Tours, Travel"],[-42.97,-40.52,-65.31,-55.43,-1,"203","Delta Vacations"],[-42.97,-40.52,-70.22,-65.31,-1,"201","Classic Vacations"],
  [-45.43,-42.97,-43.15,-38.24,1,"308","Great Rail Journeys"],[-45.43,-42.97,-48.06,-43.15,1,"306","Grand Circle Corporation"],[-45.43,-42.97,-62.85,-48.06,1,"304","Globus Family of Brands"],[-45.43,-42.97,-67.76,-62.85,1,"302","G Adventures"],[-45.43,-42.97,-70.22,-67.76,1,"300","Europe Express"],
  [-50.34,-47.88,-43.15,-35.73,-1,"307","Holiday Vacations"],[-50.34,-47.88,-60.39,-43.15,-1,"305","Goway Travel"],[-50.34,-47.88,-67.76,-60.39,-1,"303","Gate 1 Travel"],[-50.34,-47.88,-70.22,-67.76,-1,"301","Flight Centre Travel Group · Blue-Roads Touring"],
  [-52.80,-50.34,-43.15,-38.24,1,"414","Affordable World (Ritz Tours) · Ritz Tours & Peony Tours"],[-52.80,-50.34,-48.06,-43.15,1,"412","Railbookers Group"],[-52.80,-50.34,-50.52,-48.06,1,"410","Pleasant Holidays"],[-52.80,-50.34,-55.43,-50.52,1,"408","Mayflower Cruises & Tours"],[-52.80,-50.34,-62.85,-55.43,1,"406","Kensington Tours"],[-52.80,-50.34,-65.31,-62.85,1,"404","HX Expeditions"],[-52.80,-50.34,-67.76,-65.31,1,"402","Hurtigruten"],[-52.80,-50.34,-70.22,-67.76,1,"400","Homeric Tours"],
  [-57.71,-55.20,-45.61,-38.24,-1,"413","SITA World Tours"],[-57.71,-55.20,-50.52,-45.61,-1,"411","Premier World Discovery"],[-57.71,-55.20,-52.98,-50.52,-1,"409","Perillo Tours"],[-57.71,-55.20,-57.94,-52.98,-1,"407","Majestic Vacations & TinMa · ScholarTrip"],[-57.71,-55.20,-60.39,-57.94,-1,"405","Lindblad Expeditions"],[-57.71,-55.20,-65.31,-60.39,-1,"403","Intrepid Travel"],[-57.71,-55.20,-70.22,-65.31,-1,"401","HBX Group"],
  [-60.17,-57.71,-40.69,-35.73,1,"510","VBT Bicycling Vacations & Country Walkers"],[-60.17,-57.71,-48.06,-40.69,1,"508","WorldStrides"],[-60.17,-57.71,-50.52,-48.06,1,"506","Windstar Cruises"],[-60.17,-57.71,-65.31,-50.52,1,"504","Tauck"],[-60.17,-57.71,-67.76,-65.31,1,"502","Swain Destinations"],[-60.17,-57.71,-70.22,-67.76,1,"500","Scenic Luxury Cruises & Tours · Emerald Cruises & Tours"],
  [-65.08,-62.62,-40.69,-38.24,-1,"521","Uniworld and Luxury Gold"],[-65.08,-62.62,-43.15,-40.69,-1,"519","Trafalgar and Contiki"],[-65.08,-62.62,-45.61,-43.15,-1,"517","The Travel Corporation USA"],[-65.08,-62.62,-48.06,-45.61,-1,"515","Destination America"],[-65.08,-62.62,-50.52,-48.06,-1,"513","Contiki"],[-65.08,-62.62,-52.98,-50.52,-1,"511","African Travel and Lion World Travel"],[-65.08,-62.62,-55.43,-52.98,-1,"509","AAT Kings"],[-65.08,-62.62,-60.39,-55.43,-1,"507","Viking Cruises"],[-65.08,-62.62,-62.85,-60.39,-1,"505","Travel Answers"],[-65.08,-62.62,-67.76,-62.85,-1,"503","TCS World Travel"],[-65.08,-62.62,-70.22,-67.76,-1,"501","Sky Vacations"]];
// Salons 1-6: the A2A tables 1-45 (rounds with 4 chairs) and the premier listing tables A, B, C: [a, b, label]
const MQ_ROUNDS = (() => { const out = [], xs = [-67.26, -69.91, -72.51, -75.16], ys = [-37.13, -39.73, -42.33, -44.93, -47.58, -50.18, -52.78, -55.39, -57.99, -60.64, -63.24];
  ys.forEach((a, r) => xs.forEach((b, c) => out.push([a, b, String(42 - r*4 + c)]))); return out; })();
const MQ_PREMIER = [[-65.93, -71.35, '1', ''], [-68.49, -68.27, 'A', 'AFAR Media'], [-68.49, -71.4, 'B', 'AXA Assistance'], [-68.49, -74.48, 'C', 'Vox Group']];
// (Dec 2026, from Marriott's 2021 floor plans of the two meeting levels, read off with each ballroom's listed size as the key)
// the Golden Gate columns: [a, b, half along a, half along b]; square ones (3 ft) in A, B, C and the Prefunction, tall piers (3 x 8.5 ft) in A and B
const MQ_GG_COLS = [[-57.17, -34.92], [-57.17, -43.14], [-57.17, -26.56], [-65.17, -34.92], [-73.12, -34.92], [-73.12, -43.14], [-65.03, -43.14], [-79.39, -34.92], [-79.39, -38.99], [-79.39, -26.59], [-73.12, -26.59], [-65.17, -26.59],
  [-83.11, -76.44], [-73.98, -76.44], [-65.17, -76.44], [-57.17, -76.44], [-83.11, -43.14], [-84.46, -34.92], [-84.46, -38.99], [-84.54, -26.59],
  [-50.08, -68.3], [-45.53, -68.3], [-49.97, -51.31], [-45.45, -51.31], [-51.35, -60.95], [-45.45, -60.95], [-49.97, -43.14], [-49.97, -34.92]].map(([a, b]) => [a, b, .47, .47])
  .concat([[-57.53, -59.89], [-57.53, -51.34], [-57.53, -68.3], [-82.37, -51.5], [-82.37, -60], [-82.37, -68.3]].map(([a, b]) => [a, b, 1.3, .47]));
// the Yerba Buena level: where each salon's door is on its Assembly hall (a: Salons 15 down to 10 on the Howard Street side, 1 to 6 on the Mission side)
const MQ_YB_DOORS = { w: [-76.01, -69.19, -62.36, -55.57, -48.98, -42.06], e: [-75.54, -68.71, -62.02, -55.2, -48.41, -41.24] };
// the South and North Registration counters (c: b0, b1) and behind each the passage, men's, women's and passage (b), on the gardens side
const MQ_YB_WC = [{ nm: 'South', c: [-194.77, -184.02], b: [-199.04, -196.61, -196.31, -189.26, -188.96, -182.95, -182.65, -180.19] }, { nm: 'North', c: [-147.43, -136.61], b: [-151.7, -149.37, -149.07, -142.02, -141.72, -135.82, -135.52, -132.96] }];
// the floors: rects [a0, b0, a1, b1, ceiling, flags]; flags: d = a doorway, n = no ceiling (open to the floor above), g = glass along a0 (the street front), k = carpet kind
function mqLayout(zL, base){ const zG = zL - 5.5, zY = zG - 5, zV = base + 116.2, zR = base + 87.15, R = (a0, b0, a1, b1, c, f = {}) => ({ a0, b0, a1, b1, c, ...f });
  const doors = (aa0, aa1, list, f = {}) => list.map(([b0, b1]) => R(aa0, b0, aa1, b1, 2.4, { d: 1, ...f }));
  const ybN = [[-33.64, -31.9], [-35.95, -34.21], [-43.17, -41.44], [-45.49, -43.75], [-52.76, -51.03], [-55.07, -53.34], [-61.96, -60.18], [-64.27, -62.54]];
  // (Dec 2026, the lobby level as Google's indoor map of the hotel has it: in from the 4th Street doors past the bell stand into the lobby, the big
  //  curved front desk round its north side, the grand staircase and its two escalators up to the Atrium on the true north-south line (45 degrees
  //  to the streets), the guest elevators' cores to the east, B55 behind its glass to the north, the hall south to the Pantry and Mission Street)
  const LB = { k: 'lobby', nm: 'Marriott Marquis lobby' };
  const lobby = { z: zL, name: 'Lobby', rects: [R(-92.1, -27.2, -81, -12, 4.6, { ...LB, g: 1 }), R(-92.7, -27, -92.1, -21, 3.4, { d: 1, k: 'lobby', open: 1 }),
    R(-81, -40, -58, -12, 4.6, { ...LB, tray: 1 }),
    // (Dec 2026, pass 2, the rest of Google's indoor map: B55's glass runs along the north lobe and then on the diagonal to the closed room east of it;
    //  open lobby round that room's south face (the lounge's wall) to the guest elevators' three cores, which stand where the indoor map draws them,
    //  two elevator lobbies through them west to east, a corridor down their east side, the restroom hall north of it, a small elevator core by the gift
    //  shop, and open lobby south of the cores to the hall down to the meeting levels. The B2 plan has the same cores about 3.5 m east and 3 m north:
    //  the B2 plan's fit and the indoor map disagree by that much, and the lobby follows the indoor map, which is tied to the street.)
    R(-66, -12, -60.6, -8.2, 4.6, { ...LB, gb1: 1 }), R(-60.6, -12, -54.4, -7.1, 4.6, { ...LB, noWalls: 1 }), R(-58, -22.3, -54.4, -12, 4.6, LB),
    R(-58, -29.6, -41.4, -22.3, 4.6, LB), R(-45.2, -22.3, -39.6, -12.5, 3.2, { k: 'lobby', nm: 'Restrooms' }), R(-41.4, -50.3, -38.4, -22.3, 3.4, LB), R(-38.4, -39, -31.4, -33.2, 3, { k: 'stone', nm: 'Elevators' }),
    R(-38.4, -57.6, -35.2, -50.3, 3.4, LB), R(-35.2, -57.6, -29.4, -46.6, 3.2, { k: 'wood', nm: 'Gift Shop' }),
    R(-66, -48, -58, -40, 4.6, { ...LB, n: 1, noWalls: 1, nm: 'The grand staircase' }), R(-58, -53, -56, -50.3, 4.2, LB), R(-56, -62, -38.4, -50.3, 4.2, LB),
    R(-54.9, -85.2, -41.4, -76.2, 6.5, { k: 'drive', n: 1, noWalls: 1, nm: 'Porte-cochère (Mission Street)' }),
    // (the hall from the porte-cochère and the Pantry to the escalators down to the meeting levels, where the B2 plan has them, 'to lobby')
    R(-62, -76.2, -38.1, -62, 4.2, { k: 'stone', nm: 'Marriott Marquis lobby' }), R(-29.3, -76.2, -27, -62, 4.2, { k: 'stone', nm: 'Marriott Marquis lobby' }), R(-38.1, -76.2, -29.3, -72.4, 4.2, { k: 'stone', nm: 'Marriott Marquis lobby' }), R(-38.1, -63.6, -29.3, -62, 4.2, { k: 'stone', nm: 'Marriott Marquis lobby' }), R(-38.4, -62, -29.3, -57.9, 4.2, { k: 'stone', nm: 'Marriott Marquis lobby' }),
    // (B55 north of the lobby, along 4th Street, its glass front and door onto the lobby by the booths; the Mission Street Pantry and its seating court under the Atrium: places are guesses)
    R(-92.1, -10.7, -66, 7.6, 4.2, { k: 'wood', g: 1, nm: 'B55 Craft House & Kitchen' }), R(-66, -8.1, -60.6, 7.6, 4.2, { k: 'wood', gb0: 1, nm: 'B55 Craft House & Kitchen' }), R(-65.8, -8.2, -64, -8.1, 2.6, { d: 1, k: 'wood' }),
    R(-60.6, -7.1, -50.4, 7.6, 4.6, { k: 'wood', nm: 'B55 Craft House & Kitchen' }),
    // (the guest elevators where Marriott's plans put the tower's core: a hall off the lobby, two elevator lobbies between three banks of cabs)
    R(-58, -50.3, -50.4, -29.6, 4.2, { k: 'lobby', nm: 'Elevators · Guest Rooms' }), R(-50.4, -37.3, -41.4, -33.2, 3, { k: 'stone', nm: 'Elevators · Guest Rooms' }), R(-50.4, -45.8, -41.4, -42.5, 3, { k: 'stone', nm: 'Elevators · The View Lounge' }), R(-80, -62, -56, -53, 4.2, { k: 'tile', nm: 'Mission Street Pantry' }), R(-80, -72.5, -62, -62, 3.6, { k: 'tile', nm: 'Mission Street Pantry' })], blocks: [], walled: false, wallC: 0xeceae4, slots: true, hole: (a, b) => MQ_STAIR.hole(a, b, 'L') || mqDeskHole(a, b) };
  // up the tower: The View Lounge on the 39th floor, under the big fan window (open 4 PM to midnight), and a guest room on the 30th floor looking northeast (a guess)
  const lounge = { z: zV, name: 'The View Lounge', rects: [R(-51.65, -40.85, -34.35, -24.85, 8.8, { k: 'lounge', nm: 'The View Lounge · 39th floor', noWalls: 1, n: 1 })], blocks: [mqLoungeB([-38.6, -36, -37.2, -28]), mqLoungeB([-35.6, -36.2, -35, -27.8])], walled: true, box: [-58, -48, -28, -18] };
  const room = { z: zR, name: 'Guest room', rects: [R(-24.6, 8.4, -17.6, 12.6, 2.7, { k: 'room', nm: 'Guest room · 30th floor', ga1: 1 })], blocks: [[-22.65, 8.4, -20.55, 10.6], [-23.6, 12.05, -20.4, 12.6], [-18.45, 9.4, -17.6, 11.8]], walled: true, box: [-30, 4, -14, 17] };
  const gg = { z: zG, name: 'Golden Gate level (B2)', rects: [R(-86.7, -29.6, -75.1, -11, 5.5, { n: 1, k: 'gold', nm: 'Golden Gate Foyer' }), R(-86.7, -11, -75.1, 42.4, 4.5, { k: 'gold', nm: 'Golden Gate Foyer' }), R(-86.7, -70.5, -75.1, -29.6, 4.5, { k: 'gold', nm: 'Golden Gate Foyer' }),
    R(-86.7, -79.2, -83.9, -70.5, 4.5, { k: 'gold', nm: 'Golden Gate Foyer' }), R(-76.8, -79.2, -75.1, -70.5, 4.5, { k: 'gold', nm: 'Golden Gate Foyer' }), R(-86.7, -83, -75.1, -79.2, 4.5, { k: 'gold', nm: 'Golden Gate Foyer' }),
    // (the Golden Gate Ballroom, 116 x 197 ft, as Marriott lists it: A 116 x 66 ft and B 116 x 59 ft, 14 ft ceilings; C 116 x 72 ft as C1, C2, C3 side by side, 63 ft deep, 9.5-10 ft ceilings)
    R(-74.8, 22.4, -39.4, 42.4, 4.3, { k: 'teal', nm: 'Golden Gate A' }), R(-74.8, 4, -39.4, 22.1, 4.3, { k: 'teal', nm: 'Golden Gate B' }), R(-74.8, 1.4, -39.4, 3.7, 2.9, { k: 'gold', nm: 'Golden Gate C corridor' }),
    R(-74.8, -17.8, -63.5, 1.1, 3, { k: 'teal', nm: 'Golden Gate C1' }), R(-63.2, -17.8, -50.8, 1.1, 2.9, { k: 'teal', nm: 'Golden Gate C2' }), R(-50.5, -17.8, -39.4, 1.1, 2.9, { k: 'teal', nm: 'Golden Gate C3' }),
    ...doors(-75.1, -74.8, [[35, 37.5], [28, 30.5], [15, 17.5], [9, 11.5], [-8, -6], [1.6, 3.5]], { k: 'teal' }), R(-58, 1.1, -56, 1.4, 2.4, { d: 1, k: 'teal' }), R(-46, 1.1, -44, 1.4, 2.4, { d: 1, k: 'teal' })], blocks: [], walled: true, box: [-87.5, -84, -39, 43] };
  const yb = { z: zY, name: 'Yerba Buena level (Lower B2)', rects: [R(-74.8, -64.6, -30, -28.2, 7.5, { k: 'blue', nm: 'Yerba Buena Ballroom · Salons 7 & 8' }), R(-73.1, -78, -32.07, -64.6, 5.6, { k: 'blue', nm: 'Yerba Buena Ballroom · Salons 1-6' }),
    R(-86.7, -70.5, -75.1, -22.4, 4.5, { k: 'gold', nm: 'Yerba Buena Ballroom Foyer' }), R(-86.7, -82.9, -83.9, -70.5, 5, { n: 1, k: 'gold', nm: 'Yerba Buena Ballroom Foyer' }), R(-76.8, -82.9, -75.1, -70.5, 5, { n: 1, k: 'gold', nm: 'Yerba Buena Ballroom Foyer' }), R(-83.9, -82.9, -76.8, -79.2, 5, { n: 1, k: 'gold', nm: 'Yerba Buena Ballroom Foyer' }),
    R(-29.7, -82.9, -22.5, -22.4, 3.5, { k: 'plain', nm: 'Service corridor' }), R(-22.2, -78, 2.5, -28.2, 7, { k: 'blue', nm: 'Yerba Buena Salon 9' }),
    R(-97.6, -27.7, -87, -22.4, 3.5, { k: 'teal', nm: 'Nob Hill D' }), R(-97.6, -34.6, -87, -28, 3.5, { k: 'teal', nm: 'Nob Hill C' }), R(-97.6, -41.4, -87, -34.9, 3.5, { k: 'teal', nm: 'Nob Hill B' }), R(-97.6, -48.1, -87, -41.7, 3.5, { k: 'teal', nm: 'Nob Hill A' }),
    ...doors(-75.1, -74.8, [[-33.64, -31.81], [-35.95, -34.21], [-43.17, -41.44], [-45.49, -43.75], [-52.76, -51.03], [-55.07, -53.34], [-61.96, -60.18], [-64.27, -62.44]], { k: 'blue' }), R(-75.1, -73.86, -73.1, -69.91, 2.4, { d: 1, k: 'blue' }),
    ...doors(-30, -29.7, ybN, { k: 'blue' }), ...doors(-22.5, -22.2, [[-33.6, -31.9], [-45.5, -43.8], [-55.1, -53.3], [-64.3, -62.5]], { k: 'blue' }),
    ...doors(-87, -86.7, [[-25.9, -24.4], [-32.2, -30.7], [-39, -37.5], [-45.8, -44.3]], { k: 'teal' })], blocks: [], walled: true, box: [-98.5, -84, 3.5, -21.5] };
  // (the Yerba Buena Ballroom is kept open and clear now that the 2026 USTOA conference has wrapped)
  // the second level: the Atrium, five stories tall under the glass roof at Mission & 4th (Marriott lists it 97 x 75 ft), up the grand staircase from the lobby
  //   (the photos show the staircase coming up into the Atrium's north side; where it starts in the lobby is a guess)
  for (const q of yb.rects) if (/^Nob Hill/.test(q.nm || '')) q.c = 4.08;   // (13.4 ft, Marriott's table)
  // (Nov 30, to the floor plans: turn both levels; the old Golden Gate Foyer (the first six) gives way to the real Prefunction east of the
  //  ballroom, 161 x 86 ft and 10.5 ft high, the escalators to the lobby in it, and the Mission Tunnel Corridor south under Mission Street)
  gg.rects = gg.rects.slice(6).map(q => mqTRect(q, mqTG)); gg.box = [-88, -121.5, -25.3, -19.5];
  // (Nov 30, the rest of Marriott's B2 plan: the Prefunction narrows in front of the guest elevators at its far end; the Golden Gate Registration A and B
  //  counters with Juniper behind them; Willow at the Mission Street end; the hall past Walnut, the Business Center and Laurel; the Mission Tunnel
  //  Corridor leaves from beside the escalators to the lobby)
  { const pf = { k: 'gold', nm: 'Golden Gate Prefunction' }, rm = (nm, a0, b0, a1, b1, c = 3.05) => R(a0, b0, a1, b1, c, { k: 'teal', nm }), dr = (a0, b0, a1, b1) => R(a0, b0, a1, b1, 2.4, { d: 1, k: 'teal' }), tun = { k: 'gold', nm: 'Mission Tunnel Corridor · to the Yerba Buena Ballroom' };
    gg.rects.push(R(-51.6, -76.7, -38.1, -46.6, 3.2, pf), R(-51.6, -46.6, -47, -26.5, 3.2, pf),
      R(-38.1, -76.7, -29.3, -72.4, 3.2, pf), R(-38.1, -72.4, -29.3, -63.6, 3.2, { ...pf, n: 1 }), R(-38.1, -63.6, -29.3, -62.4, 3.2, pf), R(-38.1, -50.8, -29.3, -46.6, 3, pf),
      R(-29.3, -76.7, -25.4, -46.6, 3, { k: 'gold', nm: 'Golden Gate level hall' }),
      R(-47, -42.6, -38.4, -40.3, 2.8, { k: 'stone', nm: 'Elevators' }), R(-47, -33.1, -38.4, -30.3, 2.8, { k: 'stone', nm: 'Elevators' }),
      rm('Juniper', -37.8, -62.1, -29.6, -51.1), dr(-35, -51.1, -32.5, -50.8), rm('Willow', -51.6, -84.8, -44.7, -77), dr(-48.6, -77, -46.6, -76.7),
      rm('Walnut', -31, -81.5, -20, -77), dr(-29, -77, -27, -76.7), rm('Laurel', -25.1, -60.4, -20, -51.5), dr(-25.4, -57, -25.1, -55),
      R(-25.1, -76.4, -20, -63.2, 2.8, { k: 'plain', nm: 'Business Center' }), dr(-25.4, -71, -25.1, -69),
      R(-38.1, -84.8, -31.3, -76.7, 3, tun), R(-36, -121, -27.5, -84.8, 3, tun)); gg.box = [-88, -121.5, -19.5, -19.5]; }
  // (Dec 2026, Marriott's 2021 Golden Gate Ballroom plan, about 0.27 m to the point: the restrooms at the end of the hall past Laurel through a little
  //  vestibule, men's then women's; and the columns (MQ_GG_COLS), which stop you)
  { const wc = (nm, a0, b0, a1, b1) => R(a0, b0, a1, b1, 2.7, { k: 'tile', nm }), dr = (a0, b0, a1, b1) => R(a0, b0, a1, b1, 2.3, { d: 1, k: 'tile' });
    gg.rects.push(R(-29.3, -46.6, -20.67, -41.4, 3, { k: 'gold', nm: 'Restrooms' }), wc('Restrooms · Men', -29.3, -41.1, -24.85, -33.7), dr(-28.2, -41.4, -26.6, -41.1), wc('Restrooms · Women', -24.55, -41.1, -20.67, -33.7), dr(-23.4, -41.4, -21.8, -41.1));
    for (const [a, b, ha, hb] of MQ_GG_COLS) gg.blocks.push([a - ha, b - hb, a + ha, b + hb]);
    for (const q of gg.rects) if (q.k === 'gold' && !/Tunnel/.test(q.nm || '')) q.k = 'ggc';
    // (Dec 2026, a visitor's photos and the B2 plan's door marks: Golden Gate A's doors are just west of the A/B partition and B's just east of it;
    //  the stretch of A's wall facing the foot of the stairs has no doors, only the shallow alcove where the registration desk stands)
    gg.rects = gg.rects.filter(q => !(q.d && Math.abs(q.a0 + 51.9) < .05 && Math.abs(q.a1 + 51.6) < .05 && q.b1 < -45));
    const A = gg.rects.find(q => q.nm === 'Golden Gate A'); A.a1 = -53.9;
    gg.rects.push(R(-53.9, -80.4, -51.9, -77, A.c, { k: A.k, nm: A.nm }), R(-53.9, -69, -51.9, -60.4, A.c, { k: A.k, nm: A.nm }), R(-53.6, -76.7, -51.6, -69.3, 2.9, { k: 'ggc', nm: 'Golden Gate Prefunction' }),
      R(-51.9, -65.8, -51.6, -61.7, 2.4, { d: 1, k: 'teal' }), R(-51.9, -60.3, -51.6, -56.4, 2.4, { d: 1, k: 'teal' })); }   // (Dec 2026, visitor photos: the streaky plum and tan carpet, not the chevrons)
  // (the Yerba Buena level: Salon 9 beyond Salons 7 & 8, 147 x 83.9 ft; Salons 10-15 at the far end; the foyer and the service corridor run on to them)
  yb.rects = yb.rects.filter(q => q.nm !== 'Yerba Buena Salon 9' && !(q.d && q.a0 === -22.5)).map(q => mqTRect(q, mqTY)); yb.blocks = yb.blocks.map(k => mqTBlk(k, mqTY)); yb.box = [-115, -213.5, -13, -116];
  yb.rects.push(R(-81.45, -197.5, -36.65, -171.9, 7.47, { k: 'blue', nm: 'Yerba Buena Salon 9' }), R(-79.38, -209.55, -38.35, -197.5, 5.64, { k: 'blue', nm: 'Yerba Buena Salons 10-15' }),
    R(-36.35, -213, -24.75, -177.7, 4.5, { k: 'gold', nm: 'Yerba Buena Ballroom Foyer' }), R(-88.95, -213, -81.75, -177.7, 3.5, { k: 'plain', nm: 'Service corridor' }),
    R(-36.65, -191.5, -36.35, -189, 2.4, { d: 1, k: 'blue' }), R(-36.65, -181, -36.35, -178.5, 2.4, { d: 1, k: 'blue' }), R(-38.35, -205, -36.35, -202.5, 2.4, { d: 1, k: 'blue' }),
    R(-81.75, -194, -81.45, -192.3, 2.4, { d: 1, k: 'blue' }), R(-81.75, -181.5, -81.45, -179.8, 2.4, { d: 1, k: 'blue' }));
  // (Dec 2026, the rest of Marriott's 2021 Yerba Buena Ballroom plan, about 0.34 m to the point with the ballroom as the key: the Assembly halls
  //  down both ends of the ballroom, a door into each of Salons 10-15 and Salons 1-6 and double doors up to the service corridor; the foyer on to
  //  the Howard Street wall; the South and North Registration counters on the gardens side, each with a men's and a women's restroom behind it
  //  down a passage at either end; the elevator past the escalator. The foyer's ceiling is 11.9 ft (Marriott's Grand Assembly); the halls' a guess)
  { const fy = { k: 'gold', nm: 'Yerba Buena Ballroom Foyer' }, dr = (a0, b0, a1, b1, k = 'gold', c = 2.4) => R(a0, b0, a1, b1, c, { d: 1, k }), wc = (nm, a0, b0, a1, b1) => R(a0, b0, a1, b1, 2.7, { k: 'tile', nm });
    for (const q of yb.rects){ if (q.nm === fy.nm && !q.n) q.c = 3.63; if (q.nm === 'Service corridor' && q.b0 < -212) q.b0 = -214.6; }
    yb.rects.push(R(-36.35, -223.6, -24.75, -213, 3.63, fy),
      R(-80.5, -214.6, -36.35, -209.85, 3.63, { k: 'gold', nm: 'Assembly · Salons 10-15' }), dr(-81.75, -214.3, -80.5, -210.15),
      R(-81.75, -121.8, -78.44, -117.2, 3.5, { k: 'plain', nm: 'Service corridor' }), dr(-78.44, -121.5, -78.14, -117.5), R(-78.14, -121.8, -36.35, -117.2, 3.63, { k: 'gold', nm: 'Assembly · Salons 1-6' }),
      R(-24.75, -122.3, -13.85, -117.2, 3.63, { k: 'gold', nm: 'Elevator' }));
    for (const a of MQ_YB_DOORS.w) yb.rects.push(dr(a - 1.1, -209.85, a + 1.1, -209.55, 'blue'));
    for (const a of MQ_YB_DOORS.e) yb.rects.push(dr(a - 1.1, -122.1, a + 1.1, -121.8, 'blue'));
    for (const W of MQ_YB_WC){ const [l0, l1, m0, m1, w0, w1, r0, r1] = W.b, ps = { k: 'tile', nm: 'Restrooms' };
      yb.rects.push(R(-24.45, l0, -13.85, l1, 2.7, ps), dr(-24.75, l0 + .1, -24.45, l1 - .1, 'tile'), wc('Restrooms · Men', -20.74, m0, -13.85, m1), dr(-19.4, l1, -17.6, m0, 'tile'),
        wc('Restrooms · Women', -20.74, w0, -13.85, w1), dr(-19.4, w1, -17.6, r0, 'tile'), R(-24.45, r0, -13.85, r1, 2.7, ps), dr(-24.75, r0 + .1, -24.45, r1 - .1, 'tile'));
      yb.blocks.push([-25.65, W.c[0], -24.75, W.c[1]]); }
    yb.box = [-115, -225, -13, -116]; }
  // (Nov 30: where Marriott's second-level plan has it, set in from both streets behind the Foothill rooms, the grand staircase coming up inside it)
  const zA = zL + 5.5, at = { k: 'gold', nm: 'Atrium · 2nd level', n: 1 }, atr = { z: zA, name: 'Atrium (2nd level)', rects: [R(-81.2, -64.5, -58.5, -40, 14.7, { ...at, nf: 1 })], blocks: [], walled: true, box: [-82, -65.5, -57.5, -39], hole: (a, b) => MQ_STAIR.hole(a, b, 'A') };
  // (Nov 30, the rest of Marriott's second-level plan round the Atrium, read off sfodtf04 at about 0.108 m to the pixel with the Atrium as the key:
  //  the foyer round three sides of it; M Club Lounge and SoMa side by side toward Jessie Street; Foothill C past the north foyer; Foothill G2, G1 and
  //  H along the Mission Street side; Foothill D, E and F along 4th Street. Ceilings from Marriott's room table: C 11.5 ft, E-H 10.5 ft, D, SoMa 10 ft.
  //  Foothill A, B, I and J (in the tower core and behind C) aren't built; the door spots are read from the plan's door marks.)
  { const fy = { k: 'gold', nm: 'Second level foyer' }, rm = (nm, a0, b0, a1, b1, c) => R(a0, b0, a1, b1, c, { k: 'teal', nm }), dr = (a0, b0, a1, b1) => R(a0, b0, a1, b1, 2.4, { d: 1, k: 'teal' });
    atr.rects.push(R(-58.2, -75.6, -55.3, -36.7, 3.2, fy), R(-81.5, -39.7, -58.2, -36.7, 3.2, fy), R(-84, -75.6, -81.5, -36.7, 3.2, fy), R(-81.5, -75.6, -58.2, -64.8, 3.2, fy),
      dr(-81.5, -49, -81.2, -47), dr(-81.5, -57, -81.2, -55), dr(-72, -64.8, -70, -64.5), dr(-58.5, -60, -58.2, -58), dr(-76, -40, -74, -39.7),   // (the Atrium's doors)
      rm('Foothill C', -55, -76, -41.6, -60.3, 3.5), dr(-55.3, -66, -55, -64), rm('M Club Lounge', -66.4, -36.4, -52.6, -20.2, 3.05), dr(-62, -36.7, -60, -36.4), rm('SoMa', -85.5, -36.4, -66.7, -22.9, 3.05), dr(-76, -36.7, -74, -36.4),
      rm('Foothill H', -66.6, -84.3, -59.6, -75.9, 3.2), dr(-64, -75.9, -62, -75.6), rm('Foothill G2', -75.8, -84.3, -66.9, -75.9, 3.2), dr(-72, -75.9, -70, -75.6), rm('Foothill G1', -85, -84.3, -76.1, -75.9, 3.2), dr(-80, -75.9, -78, -75.6),
      rm('Foothill D', -88.4, -51, -84.3, -41.3, 3.05), dr(-84.3, -47, -84, -45), rm('Foothill E', -91.7, -64.6, -84.3, -52.2, 3.2), dr(-84.3, -59, -84, -57), rm('Foothill F', -91.2, -75.6, -84.3, -66.5, 3.2), dr(-84.3, -71, -84, -69),
      // (Dec 1: the rest of sfodtf04, same scale and key: the elevator hall in front of the tower's guest elevators, Foothill A and B beside them toward
      //  Jessie Street, Foothill J and I down the narrow hall past C. Ceilings: A and B 8 ft from the room table; I and J 8 ft too, a guess)
      R(-55.3, -60.3, -49.58, -36.45, 3.2, fy), R(-52.6, -36.45, -49.58, -25.37, 3.2, fy), R(-49.58, -27.2, -38.37, -25.37, 3.2, fy), R(-58.2, -78.3, -55.3, -75.4, 3.2, fy), R(-55.3, -78.3, -41.6, -76.6, 3.2, fy),
      rm('Foothill A', -38.37, -30.01, -31.36, -21.06, 2.44), dr(-38.67, -27.2, -38.37, -25.5), rm('Foothill B', -51.09, -25.37, -39.66, -19.88, 2.44), dr(-45, -25.67, -42, -25.37),
      rm('Foothill J', -52.17, -83.48, -41.6, -78.3, 2.44), dr(-45, -78.3, -43, -78), rm('Foothill I', -55.83, -83.48, -52.38, -78.3, 2.44), dr(-54.8, -78.3, -53.2, -78));
    atr.box = [-92, -85, -30, -19.5]; }
  return { zL, zG, zY, zV, zR, zA, levels: [lobby, gg, yb, lounge, room, atr], ramps: [[-38.1, -72.4, -29.3, -63.6, zG, zL, 'Stairs & escalators: Lobby ↔ Golden Gate level (B2)', 'escstair', 'b'],   // (Dec 2026: they run along b, the foot toward the Mission Tunnel Corridor, as the B2 plan draws them and a visitor described)
    [-34.65, -129.6, -27.55, -120.9, zY, zG, 'Escalator: Golden Gate (B2) ↔ Yerba Buena (Lower B2)']], rr: MQ_STAIR.ramps(zL, zA) }; }
// The meeting levels as the hotel's own floor plans have them (Marriott's B2 and Lower B2 plans, 2026): they were first laid out turned half
// round (and the Yerba Buena level on the wrong side of Mission Street), so what's drawn for them in that first layout is turned back here.
// The Golden Gate Ballroom lies along 4th Street with A by Mission; the Yerba Buena Ballroom is across Mission, under the Metreon block,
// along 4th Street from Salons 1-6 by Mission to Salons 10-15 toward Howard, reached down the Mission Tunnel Corridor. Each is its own inverse.
function mqSignMeshes(list, g, W3){ for (let s = 0; s < list.length; s += 8){ const part = list.slice(s, s + 8), cv = document.createElement('canvas'); cv.width = 1024; cv.height = 1024; const c2 = cv.getContext('2d'), pos = [], uv = [];
    part.forEach((S, i) => { const y0 = i*128; c2.fillStyle = S.bg || '#1d2a44'; c2.fillRect(0, y0, 1024, 128); c2.fillStyle = S.fg || '#f4efe2'; c2.textAlign = 'center'; c2.textBaseline = 'middle';
      if (S.sub){ c2.font = 'bold 50px "Helvetica Neue", Arial, sans-serif'; c2.fillText(S.t, 512, y0 + 42, 990); c2.font = '36px "Helvetica Neue", Arial, sans-serif'; c2.fillText(S.sub, 512, y0 + 96, 990); }
      else { c2.font = `bold ${S.t.length > 30 ? 52 : 70}px "Helvetica Neue", Arial, sans-serif`; c2.fillText(S.t, 512, y0 + 66, 990); }
      const [x, y] = mqXY(S.a, S.b), [dx, dy] = mqXY(S.da, S.db), ux = -dy, uy = dx, hw = S.w/2, hh = S.w/16, z = S.z, ox = x + dx*.06, oy = y + dy*.06;   // (u: along the sign, to its right as you face it)
      const A = W3(ox - ux*hw, oy - uy*hw, z - hh), B = W3(ox + ux*hw, oy + uy*hw, z - hh), C = W3(ox + ux*hw, oy + uy*hw, z + hh), D = W3(ox - ux*hw, oy - uy*hw, z + hh), v0 = 1 - (y0 + 128)/1024, v1 = 1 - y0/1024;
      pos.push(...A, ...B, ...C, ...A, ...C, ...D); uv.push(0, v0, 1, v0, 1, v1, 0, v0, 1, v1, 0, v1); });
    cv.__text = 2; const tex = new THREE.CanvasTexture(shrinkCanvas(cv)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = MAXANI; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }))); } }
/* The lobby as it is now (Dec 2026), from Google's indoor map of the lobby level and the hotel's own photos (Marriott's gallery: "Front Desk",
   "Lobby" x2, "Lobby Staircase"). The front desk is a long curve round the lobby's north side (on the indoor map a crescent about 10 m from
   its middle): pods with white tops over black fronts that lean out, lit along the bottom, on white plinths; behind it a wall of white and
   taupe faceted panels with a lit cove along the top under a gray soffit with downlights; ELITE MEMBERS hung over the pod by the doors.
   By B55's glass, gray booths with wood end blocks between tall black rod screens, smoked-glass drum pendants and black hex tables with
   orange insides. On the elevator core's west face, a lounge: a gray banquette under a white marble wall with lit floating shelves, black
   slats with little lights, red high-back swivel chairs, orange chairs round an orange table, a brushed steel column, a dark wood ceiling
   over it and a dark striped rug. The bell stand by the 4th Street doors and the concierge desk by the staircase are on the indoor map; how
   they look, and where the booths and the lounge sit, are guesses. */
function mqLobbyDecor(g, P3, L){ const zL = L.zL, zA = L.zA, lob = L.levels[0], parts = new Map(), R4 = Math.PI/4, signs = [], S = MQ_STAIR, D = MQ_DESK;
  const add = (m, q) => (parts.get(m) || parts.set(m, []).get(m)).push(q.index ? q.toNonIndexed() : q);
  const box = (m, a, b, z, la, lb, h, th = 0) => { const q = new THREE.BoxGeometry(la, h, lb); q.rotateY(R4 + th); q.translate(...P3(a, b, z + h/2)); add(m, q); };
  const cyl = (m, a, b, z, r, h, r2 = r, n = 18) => { const q = new THREE.CylinderGeometry(r2, r, h, n); q.translate(...P3(a, b, z + h/2)); add(m, q); };
  const quad = (m, A, B, C, Dd, uv) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...B, ...C, ...A, ...C, ...Dd], 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv || [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); q.computeVertexNormals(); add(m, q); };
  const dirOf = (a, b, ta, tb) => { const [x0, , z0] = P3(a, b, 0), [x1, , z1] = P3(ta, tb, 0), d = Math.hypot(x1 - x0, z1 - z0) || 1; return [(x1 - x0)/d, (z1 - z0)/d]; };
  const seat = (a, b, y, ta, tb, la = 0, lb = 0, len = 0) => { const [x, , z] = P3(a, b, 0); addSeat(x, z, { y, f: dirOf(a, b, ta, tb), a: len ? dirOf(a, b, a + la, b + lb) : null, len }); };
  const blk = (a0, b0, a1, b1) => lob.blocks.push([Math.min(a0, a1), Math.min(b0, b1), Math.max(a0, a1), Math.max(b0, b1)]);
  const facetT = canvasTex(1024, 512, (c, w, h) => { const n = 16, s = w/n, R = mulberry(21); for (let j = 0; j < h/s; j++) for (let i = 0; i < n; i++){ const x = i*s, y = j*s, cx = x + s/2, cy = y + s/2, tp = R() < .18;   // (white pyramids, here and there a taupe one)
      const ax = cx + (R() - .5)*s*.5, ay = cy + (R() - .5)*s*.5; for (const [k, sh] of [[0, 252], [1, 212], [2, 238], [3, 190]]){ const v = tp ? sh - 34 : sh; c.fillStyle = tp ? `rgb(${v},${v - 5},${v - 14})` : `rgb(${v},${v},${v - 2})`; c.beginPath(); c.moveTo(ax, ay); const P = [[x - .5, y - .5], [x + s + .5, y - .5], [x + s + .5, y + s + .5], [x - .5, y + s + .5]]; c.lineTo(...P[k]); c.lineTo(...P[(k + 1) % 4]); c.closePath(); c.fill(); } } }, true);
  const marbleT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#eeece8'; c.fillRect(0, 0, w, h); const R = mulberry(5); for (let i = 0; i < 40; i++){ c.strokeStyle = `rgba(105,103,100,${.22 + R()*.4})`; c.lineWidth = .5 + R()*2.6; c.beginPath(); let x = R()*w, y = R()*h; c.moveTo(x, y); for (let k = 0; k < 7; k++){ x += (R() - .3)*90; y += (R() - .5)*50; c.lineTo(x, y); } c.stroke(); } }, true);
  const graniteT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4a3a2c'; c.fillRect(0, 0, w, h); const R = mulberry(8); for (let i = 0; i < 2600; i++){ c.fillStyle = R() < .5 ? `rgba(${170 + R()*60},${140 + R()*50},${90 + R()*40},.55)` : `rgba(${20 + R()*30},${15 + R()*20},${10 + R()*15},.6)`; c.fillRect(R()*w, R()*h, 1 + R()*4, 1 + R()*3); } }, true);
  const chevT = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#f2f2f0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#141414'; c.lineWidth = 14; for (let x = -h; x < w + h; x += 64){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x + h/2, h/2); c.lineTo(x, h); c.stroke(); } }, true);
  const rodT = canvasTex(256, 512, (c, w, h) => { c.clearRect(0, 0, w, h); const R = mulberry(14); c.fillStyle = '#101112'; for (let x = 3; x < w; x += 9 + R()*6){ const y0 = R() < .4 ? R()*h*.35 : 0, y1 = R() < .4 ? h - R()*h*.3 : h; c.fillRect(x, y0, 6, y1 - y0); } for (let k = 0; k < 4; k++){ const y = R()*h; c.fillRect(0, y, w*(.3 + R()*.5), 5); } }, true);
  const rugT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#23262e'; c.fillRect(0, 0, w, h); const R = mulberry(3); for (let y = 0; y < h; y += 7){ c.strokeStyle = R() < .5 ? 'rgba(130,135,145,.35)' : 'rgba(70,74,84,.6)'; c.lineWidth = 2 + R()*3; c.beginPath(); for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x/60 + y/40)*4); c.stroke(); } }, true);
  const woodCT = canvasTex(512, 512, (c, w, h) => { const R = mulberry(17); for (let y = 0; y < h; y += 24) for (let x = -R()*80; x < w; x += 70 + R()*90){ const v = 52 + R()*30; c.fillStyle = `rgb(${v + 14},${v + 4},${v - 4})`; c.fillRect(x, y, 160, 23); } }, true);
  const chanT = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#76787b'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32){ const g2 = c.createLinearGradient(x, 0, x + 32, 0); g2.addColorStop(0, '#5f6164'); g2.addColorStop(.5, '#7e8083'); g2.addColorStop(1, '#5f6164'); c.fillStyle = g2; c.fillRect(x, 0, 32, h); } }, true);   // (channel-tufted gray upholstery)
  const M = { white: std(0xf4f3ef, .3), black: std(0x121314, .35, .2), glow: new THREE.MeshBasicMaterial({ color: 0xf6efff }), cove: new THREE.MeshBasicMaterial({ color: 0xfff6e6 }), soffit: std(0x77797a, .85), ceilW: std(0xf2f1ec, .8),
    facet: new THREE.MeshStandardMaterial({ map: facetT, roughness: .55 }), monitor: std(0x0b0b0c, .3, .4), plant: std(0x4d6b3a, .8), pot: std(0x5a5b5d, .7), red: std(0xb3121c, .6), redC: std(0xc0182a, .75), orange: std(0xe0571b, .7),
    gray: new THREE.MeshStandardMaterial({ map: chanT, roughness: .9 }), grayD: std(0x55575a, .9), wood: std(0x9a7650, .6), woodD: std(0x5b4433, .6), steel: std(0xa8abae, .25, .85), marble: new THREE.MeshStandardMaterial({ map: marbleT, roughness: .25 }), shelfGlow: new THREE.MeshBasicMaterial({ color: 0xfff3dc }),
    rods: new THREE.MeshStandardMaterial({ map: rodT, alphaTest: .5, side: THREE.DoubleSide, roughness: .5 }), smoke: new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: .1, metalness: .3, transparent: true, opacity: .8 }), lampG: new THREE.MeshBasicMaterial({ color: 0xffd9a0 }),
    rug: new THREE.MeshStandardMaterial({ map: rugT, roughness: .95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), woodC: new THREE.MeshStandardMaterial({ map: woodCT, roughness: .8, side: THREE.DoubleSide }),
    carpet: std(0x2a2b2f, .95), granite: new THREE.MeshStandardMaterial({ map: graniteT, roughness: .3 }), chev: new THREE.MeshStandardMaterial({ map: chevT, roughness: .5, metalness: .3 }), escStep: std(0x7d8186, .4, .7),
    glass: new THREE.MeshStandardMaterial({ color: 0xbcd3db, transparent: true, opacity: .28, roughness: .05, side: THREE.DoubleSide }), pier: std(0xf1efe9, .7), b55glass: new THREE.MeshStandardMaterial({ color: 0x2b3238, metalness: .4, roughness: .08, transparent: true, opacity: .45, side: THREE.DoubleSide }) };
  for (const [k, m] of Object.entries(M)){ m.side = THREE.DoubleSide; if (!m.isMeshStandardMaterial || k === 'glass' || k === 'b55glass' || k === 'smoke') continue;   // (lit from within, like the rest of the hotel's rooms: the lobby is bright)
    if (m.map){ m.emissive = new THREE.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = k === 'facet' || k === 'marble' ? .42 : k === 'woodC' ? .6 : .22; } else m.emissive = m.color.clone().multiplyScalar(k === 'white' || k === 'pier' || k === 'ceilW' ? .4 : k === 'soffit' ? .5 : .26); }
  rodT.repeat.set(1, 1); rugT.repeat.set(1.5, 1.5); woodCT.repeat.set(2, 2);
  // ---- the front desk round the arc ----
  const at = (r, t) => [D.c[0] + r*Math.cos(t), D.c[1] + r*Math.sin(t)], tan = t => t + Math.PI/2;
  const arcBox = (m, r0, r1, t0, t1, z, h, n) => { n = n || Math.max(1, Math.ceil((t1 - t0)*((r0 + r1)/2)/.9)); for (let k = 0; k < n; k++){ const ta = t0 + (t1 - t0)*k/n, tb = t0 + (t1 - t0)*(k + 1)/n, tm = (ta + tb)/2, rm = (r0 + r1)/2, [a, b] = at(rm, tm), len = 2*rm*Math.sin((tb - ta)/2) + .03;
    box(m, a, b, z, r1 - r0, len, h, tm); } };   // (a ring segment: its depth along the radius, its length round the arc)
  const deg = Math.PI/180, pods = [[14, 37], [40, 77], [80, 117], [121, 147]].map(([a0, a1]) => [a0*deg, a1*deg]);
  for (const [t0, t1] of pods){ arcBox(M.white, 10.4, 11.05, t0, t1, zL, .56); arcBox(M.glow, 10.36, 10.4, t0 + .004, t1 - .004, zL + .01, .04);   // (the plinth, set back; the strip of light under the black front)
    arcBox(M.black, 10.05, 10.42, t0, t1, zL + .56, .46); arcBox(M.white, 10, 11.1, t0, t1, zL + 1.02, .08); arcBox(M.white, 10.6, 11.15, t0, t1, zL + .74, .05);   // (the black front, the white top; the clerks' work top)
    for (let t = t0 + .03; t < t1 - .02; t += .075){ const [a, b] = at(10.55, t); box(M.monitor, a, b, zL + 1.1, .04, .5, .32, t); }
    for (let t = t0 + .06; t < t1; t += .16){ const [a, b] = at(10.3, t); box(M.pot, a, b, zL + 1.1, .3, .3, .14, t); box(M.plant, a, b, zL + 1.24, .26, .26, .1, t); } }
  { const [a, b] = at(10.4, 60*deg); box(M.red, a, b, zL + 1.1, .14, .14, .3); }
  // (each pod's black front comes down to a point at its ends, as in the photo: a wedge of black over the white plinth)
  for (const [t0, t1] of pods) for (const [te, dir] of [[t0, 1], [t1, -1]]){ const r = 10.03, [ea, eb] = at(r, te), [ia, ib] = at(r, te + dir*.75/r); quad(M.black, P3(ea, eb, zL + .56), P3(ia, ib, zL + .56), P3(ea, eb, zL + .1), P3(ea, eb, zL + .1)); }
  // the faceted wall behind it, the lit cove along its top, the gray soffit with downlights out over the desk, the white ceiling's edge
  { const n = 60, R1 = 12.05, H = 3.25, Lw = (D.t1 - D.t0)*R1; for (let k = 0; k < n; k++){ const ta = D.t0 + (D.t1 - D.t0)*k/n, tb = D.t0 + (D.t1 - D.t0)*(k + 1)/n, [a0, b0] = at(R1, ta), [a1, b1] = at(R1, tb), u0 = ta*R1/9.6, u1 = tb*R1/9.6;
      quad(M.facet, P3(a0, b0, zL), P3(a1, b1, zL), P3(a1, b1, zL + H), P3(a0, b0, zL + H), [u0, 0, u1, 0, u1, H/4.8, u0, 0, u1, H/4.8, u0, H/4.8]);
      quad(M.cove, P3(a0, b0, zL + H), P3(a1, b1, zL + H), P3(a1, b1, zL + 3.4), P3(a0, b0, zL + 3.4));
      const [c0, d0] = at(7.9, ta), [c1, d1] = at(7.9, tb);
      quad(M.soffit, P3(c0, d0, zL + 3.4), P3(c1, d1, zL + 3.4), P3(a1, b1, zL + 3.4), P3(a0, b0, zL + 3.4));   // (the soffit's underside)
      quad(M.ceilW, P3(c0, d0, zL + 3.4), P3(c1, d1, zL + 3.4), P3(c1, d1, zL + 4.6), P3(c0, d0, zL + 4.6)); }   // (its edge up to the ceiling)
    for (let t = D.t0 + .05; t < D.t1; t += .09) for (const rr of [9, 11]){ const [a, b] = at(rr, t), q = new THREE.CircleGeometry(.08, 10); q.rotateX(Math.PI/2); q.translate(...P3(a, b, zL + 3.38)); add(M.cove, q); } }
  { const t = 46*deg, [a, b] = at(9.6, t); signs.push({ t: 'ELITE MEMBERS', a, b, z: zL + 2.55, da: -Math.cos(t), db: -Math.sin(t), w: 1.5, bg: '#5d5f62', fg: '#ffffff' }); cyl(M.black, a, b, zL + 2.65, .006, .75); }
  { const t = 80*deg, [a, b] = at(12, t); signs.push({ t: 'CHECK-IN', a, b, z: zL + 2.75, da: -Math.cos(t), db: -Math.sin(t), w: 2.6, bg: '#f3f2ee', fg: '#2a2a2a' }); }
  // ---- B55's glass along the north lobe and on the diagonal to the closed room (Google's indoor map), its door at the west end; along the glass the
  //      booths as in the hotel's photo: gray channel-tufted banquettes with patterned pillows, their backs to the glass, light oak blocks between the
  //      runs with tall black rod screens standing on them, black hex tables with orange insides, smoked-glass drums overhead ----
  const wdir = (a, b, da, db) => { const [x0, , z0] = P3(a, b, 0), [x1, , z1] = P3(a + da, b + db, 0); return Math.atan2(-(z1 - z0), x1 - x0); };
  const obox = (m, a, b, z, L, W, h, da, db) => { const q = new THREE.BoxGeometry(L, h, W); q.rotateY(wdir(a, b, da, db)); q.translate(...P3(a, b, z + h/2)); add(m, q); };
  const pillowT = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#e9e7e3'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8d8a86'; c.lineWidth = 3; const R = mulberry(9); for (let k = 0; k < 9; k++){ c.beginPath(); const x = R()*w, y = R()*h; c.moveTo(x, y); c.lineTo(x + (R() - .5)*70, y + (R() - .5)*70); c.lineTo(x + (R() - .5)*70, y + (R() - .5)*70); c.closePath(); c.stroke(); } }, true);
  M.pillow = new THREE.MeshStandardMaterial({ map: pillowT, roughness: .9, side: THREE.DoubleSide }); M.pillow.emissive = new THREE.Color(0xffffff); M.pillow.emissiveMap = pillowT; M.pillow.emissiveIntensity = .3;
  const glassRun = (A, B) => { const L2 = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(L2/1.6)); for (let k = 0; k < n; k++){ const f0 = k/n, f1 = (k + 1)/n, a0 = A[0] + (B[0] - A[0])*f0, b0 = A[1] + (B[1] - A[1])*f0, a1 = A[0] + (B[0] - A[0])*f1, b1 = A[1] + (B[1] - A[1])*f1;
      quad(M.b55glass, P3(a0, b0, zL), P3(a1, b1, zL), P3(a1, b1, zL + 4.6), P3(a0, b0, zL + 4.6)); cyl(M.black, a0, b0, zL, .04, 4.6, .04, 6); } cyl(M.black, B[0], B[1], zL, .04, 4.6, .04, 6); };
  { box(M.black, -64, -8.25, zL, .08, .08, 2.6); box(M.black, -65.9, -8.25, zL + 2.55, 3.8, .08, .1);   // (B55's door at the west end)
    glassRun([-64, -8.25], [-60.6, -8.25]); glassRun([-60.6, -8.25], [-60.6, -7.1]); glassRun([-60.6, -7.1], [-54.4, -13.7]);
    for (let a = -60.6; a < -54.4; a += .5){ const bl = -7.1 - (Math.min(a + .5, -54.4) + 60.6)*1.0645; blk(a, bl - .12, a + .5, -7.1); }   // (the far side of the diagonal glass is B55)
    signs.push({ t: 'B55 Craft House & Kitchen', a: -62.3, b: -8.32, z: zL + 3.55, da: 0, db: -1, w: 4.2, bg: '#1c1c1c', fg: '#e9b65c' }); }
  // a run of booths along the glass from A to B: [kind, length] items; booth = a banquette, oak = a light oak block (with a rod screen on it if r)
  const boothRow = (A, B, items) => { const L0 = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0])/L0, (B[1] - A[1])/L0]; const nv = [d[1], -d[0]];   // (the lobby side of the glass)
    const at = (s, o) => [A[0] + d[0]*s + nv[0]*o, A[1] + d[1]*s + nv[1]*o]; let s = .15;
    for (const [kind, L] of items){ const sm = s + L/2;
      if (kind === 'booth'){ obox(M.gray, ...at(sm, .55), zL, L, .78, .45, ...d); obox(M.gray, ...at(sm, .18), zL + .45, L, .24, .62, ...d); obox(M.gray, ...at(sm, .5), zL + .45, L - .1, .7, .1, ...d);   // (seat, back, cushion)
        for (let p = s + .5; p < s + L - .3; p += 1.1){ const [pa, pb] = at(p, .38); const q = new THREE.BoxGeometry(.42, .42, .13); q.rotateX(-.25); q.rotateY(wdir(pa, pb, ...nv) + Math.PI/2); q.translate(...P3(pa, pb, zL + .78)); add(M.pillow, q); }
        { const [sa, sb] = at(sm, .55), [fa, fb] = at(sm, 2.5); seat(sa, sb, zL + .47, fa, fb, d[0], d[1], L - .4); }
        for (const f of L > 3.4 ? [.25, .5, .75] : [.3, .7]){ const [ta, tb] = at(s + L*f, 1.45); cyl(M.black, ta, tb, zL, .26, .5, .26, 6); cyl(M.orange, ta, tb, zL + .08, .2, .34, .2, 6); cyl(M.black, ta, tb, zL + .5, .27, .03, .27, 6); blk(ta - .27, tb - .27, ta + .27, tb + .27); }
        { const [pa, pb] = at(sm, 1.2); cyl(M.black, pa, pb, zL + 2.95, .008, 1.65); cyl(M.smoke, pa, pb, zL + 2.55, .5, .44, .46, 20); cyl(M.lampG, pa, pb, zL + 2.6, .17, .05, .17, 10); } }
      else { obox(M.wood, ...at(sm, .45), zL, L, .9, .5, ...d); obox(M.woodD, ...at(sm, .45), zL, L - .06, .84, .08, ...d);   // (a light oak block, dark plinth)
        if (kind === 'oakR'){ const [ra, rb] = at(sm, .5), q = new THREE.PlaneGeometry(1.1, 3.4); q.rotateY(wdir(ra, rb, ...nv)); q.translate(...P3(ra, rb, zL + .5 + 1.7)); add(M.rods, q); } }
      for (let p = s + .2; p < s + L; p += .4){ const [ka, kb] = at(p, .5); blk(ka - .3, kb - .3, ka + .3, kb + .3); }
      s += L; } };
  boothRow([-64, -8.25], [-60.6, -8.25], [['oakR', .55], ['booth', 2.6]]);
  boothRow([-60.6, -7.1], [-54.4, -13.7], [['oakR', .5], ['booth', 2.5], ['oakR', 1.3], ['booth', 4.4]]);
  // B55 seen through the glass, as in the photo: dark inside, the bar with its lit back bar and TVs, clusters of little globe lights
  { const A = [-60.6, -7.1], B = [-54.4, -13.7], L0 = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0])/L0, (B[1] - A[1])/L0], ni = [-d[1], d[0]], at = (s2, o) => [A[0] + d[0]*s2 + ni[0]*o, A[1] + d[1]*s2 + ni[1]*o];
    const tv = new THREE.MeshBasicMaterial({ color: 0x2d6fae }), dark = std(0x1d1a18, .7);
    obox(dark, ...at(4.6, 4.6), zL, 9, .2, 4.6, ...d); obox(M.shelfGlow, ...at(4.6, 4.45), zL + 1.25, 6.5, .1, .05, ...d); obox(M.shelfGlow, ...at(4.6, 4.45), zL + 1.75, 6.5, .1, .05, ...d);
    for (const s2 of [1.8, 4.6, 7.4]) obox(tv, ...at(s2, 4.48), zL + 2.3, 1.3, .05, .74, ...d);
    obox(M.woodD, ...at(4.6, 3.2), zL, 6.2, .7, 1.05, ...d); obox(M.black, ...at(4.6, 3.2), zL + 1.05, 6.4, .8, .06, ...d);
    for (const s2 of [2, 4.6, 7.2]) for (let k = 0; k < 7; k++){ const [ga, gb] = at(s2 + Math.cos(k*2.4)*.45, 2.1 + Math.sin(k*2.4)*.45), q = new THREE.SphereGeometry(.07, 8, 6); q.translate(...P3(ga, gb, zL + 3 + (k % 3)*.22)); add(M.lampG, q); } }
  // ---- the lounge, on the south face of the closed room north of the elevator cores (Google's indoor map: a wall 9.2 m long at b -22.3 from a -54.4
  //      to -45.2, open lobby in front of it to the cores). Drawn in its own frame, a wall at a = -50.78 facing -a, and turned onto that wall: shelves at
  //      the west end, slats to the east, as the photo has them seen from the lobby (where it sits is still a guess) ----
  { const P3o = P3, blk0 = blk, box0 = box, cyl0 = cyl, seat0 = seat; {
    const T = (a, b) => [-45.2 - (b + 29.4)*1.12, a + 28.42], P3 = (a, b, z) => P3o(...T(a, b), z), blk = (a0, b0, a1, b1) => { const [x0, y0] = T(a0, b0), [x1, y1] = T(a1, b1); blk0(x0, y0, x1, y1); },
      box = (m, a, b, z, la, lb, h, th = 0) => box0(m, ...T(a, b), z, lb*(lb > 1 ? 1.12 : 1), la, h, th), cyl = (m, a, b, ...r) => cyl0(m, ...T(a, b), ...r),
      seat = (a, b, y, ta, tb, la = 0, lb = 0, len = 0) => seat0(...T(a, b), y, ...T(ta, tb), -lb, la, len), R4L = R4 + Math.PI/2;
  { const aw = -50.78, b0 = -29.4, b1 = -21.2, bm = -23.15;   // (marble from bm north, slats south of it)
    quad(M.marble, P3(aw, bm - 2.2, zL), P3(aw, b1, zL), P3(aw, b1, zL + 3.4), P3(aw, bm - 2.2, zL + 3.4), [0, 0, 1.6, 0, 1.6, 1.1, 0, 0, 1.6, 1.1, 0, 1.1]);
    for (const z of [1.45, 2.05, 2.65, 3.15]){ box(M.woodD, aw - .14, -23.3, zL + z, .28, 3.7, .05); box(M.shelfGlow, aw - .02, -23.3, zL + z - .14, .02, 3.6, .12); }
    for (const [db, h, col] of [[-1.6, .3, M.black], [-.9, .45, M.black], [.2, .25, M.red], [.9, .4, M.black], [1.4, .2, M.white]]) box(col, aw - .15, bm + db, zL + 2.1, .16, .16, h);
    quad(M.marble, P3(aw, b0, zL), P3(aw, bm - 2.2, zL), P3(aw, bm - 2.2, zL + 3.4), P3(aw, b0, zL + 3.4), [0, 0, 1, 0, 1, 1.1, 0, 0, 1, 1.1, 0, 1.1]);
    for (let b = b0 + .12; b < bm - 2.3; b += .21){ box(M.black, aw - .12, b, zL + .62, .04, .04, 2.78); if (((b*13) % 1) < .3) cyl(M.cove, aw - .16, b, zL + 1.2 + ((b*7.3) % 1.6), .04, .07, .04, 8); }
    box(M.woodD, aw - .3, (b0 + bm - 2.2)/2, zL, .6, bm - 2.2 - b0, .62); blk(aw - .6, b0, aw, bm - 2.2);   // (the wood credenza under the slats, planters on it)
    for (let b = b0 + .6; b < bm - 2.6; b += .9) box(M.pot, aw - .3, b, zL + .62, .3, .6, .12);
    box(M.grayD, aw - .5, (bm - 2 + b1)/2, zL, .95, b1 - bm + 1.8, .44); box(M.grayD, aw - .12, (bm - 2 + b1)/2, zL + .44, .22, b1 - bm + 1.8, .5); seat(aw - .55, (bm - 2 + b1)/2, zL + .46, aw - 3, (bm - 2 + b1)/2, 0, 1, b1 - bm + 1.4); blk(aw - 1, bm - 2.1, aw, b1);
    for (const b of [-23.8, -21.9]){ cyl(M.black, aw - 1.6, b, zL, .22, .42, .3, 14); cyl(M.black, aw - 1.6, b, zL + .42, .3, .04); blk(aw - 1.9, b - .3, aw - 1.3, b + .3); }
    cyl(M.white, aw - 2.5, -22.85, zL, .24, .48, .24, 16); blk(aw - 2.75, -23.1, aw - 2.25, -22.6);
    const swivel = (a, b, ta, tb) => { cyl(M.black, a, b, zL, .28, .04); cyl(M.black, a, b, zL + .04, .03, .3); cyl(M.redC, a, b, zL + .34, .34, .14, .36);   // (a red high-back swivel chair: its shell curves round you and rises behind)
      const [x0, , z0] = P3(a, b, 0), [x1, , z1] = P3(ta, tb, 0), face = Math.atan2(x1 - x0, z1 - z0), sh = new THREE.CylinderGeometry(.4, .34, .8, 20, 1, true, Math.PI*.35, Math.PI*1.3); sh.rotateY(face); sh.translate(...P3(a, b, zL + .82)); add(M.redC, sh);
      seat(a, b, zL + .5, ta, tb); blk(a - .38, b - .38, a + .38, b + .38); };
    swivel(aw - 3.2, -23.9, aw - 1.6, -23.8); swivel(aw - 3.1, -21.9, aw - 1.6, -21.9);
    const oc = (a, b, ta, tb) => { for (const [sa, sb] of [[-.22, -.22], [.22, -.22], [-.22, .22], [.22, .22]]) box(M.woodD, a + sa, b + sb, zL, .04, .04, .45); box(M.orange, a, b, zL + .45, .55, .55, .1); const [da, db] = [a - ta, b - tb], d = Math.hypot(da, db) || 1; box(M.orange, a + da/d*.24, b + db/d*.24, zL + .55, Math.abs(db) > Math.abs(da) ? .55 : .1, Math.abs(db) > Math.abs(da) ? .1 : .55, .4); seat(a, b, zL + .52, ta, tb); blk(a - .32, b - .32, a + .32, b + .32); };
    { const ta = aw - 2.1, tb = -27.1; cyl(M.orange, ta, tb, zL, .34, .62, .34, 6); blk(ta - .35, tb - .35, ta + .35, tb + .35); oc(ta - .85, tb, ta, tb); oc(ta + .85, tb, ta, tb); oc(ta, tb - .85, ta, tb); oc(ta, tb + .85, ta, tb); }
    const q = new THREE.PlaneGeometry(4.6, 8.4); q.rotateX(-Math.PI/2); q.rotateY(R4L); q.translate(...P3(aw - 2.35, (b0 + b1)/2, zL + .025)); add(M.rug, q);
    { const q2 = new THREE.PlaneGeometry(4.4, 8.4); q2.rotateX(Math.PI/2); q2.rotateY(R4L); q2.translate(...P3(aw - 2.2, (b0 + b1)/2, zL + 3.45)); add(M.woodC, q2); box(M.woodD, aw - 4.4, (b0 + b1)/2, zL + 3.45, .06, 8.4, 1.15); }   // (the dark wood ceiling over it, and its edge)
    cyl(M.steel, aw - 2.9, -21.7, zL, .42, 4.6, .42, 24); blk(aw - 3.35, -22.15, aw - 2.45, -21.25);   // (the brushed steel column, in front of the shelves' far end)
    box(M.marble, aw - .5, b0 + .55, zL, 1, .9, 1.95); box(M.glow, aw - .5, b0 + .55, zL + .02, 1.04, .94, .04); blk(aw - 1.05, b0 + .05, aw, b0 + 1.05);   // (the white marble pier at the slats' end, lit at its foot)
    for (const [db, z, h, col] of [[-1.3, 2.71, .18, M.pot], [-.4, 2.71, .32, M.black], [.6, 2.11, .2, M.white], [1.3, 2.11, .12, M.orange], [-1.1, 1.51, .25, M.black], [.1, 1.51, .14, M.red], [1.6, 1.51, .3, M.black], [-.2, 3.21, .22, M.black]]) cyl(col, aw - .14, bm + db, zL + z, .07, h, .09, 10);
    for (let b = b0 + .3; b < bm - 2.4; b += .63) for (const z of [1.2, 2.1, 2.9]) if (((b*31 + z*7) % 1) < .45) cyl(M.cove, aw - .17, b, zL + z, .05, .08, .05, 8); } } }
  // ---- the guest elevators (Google's indoor map: three cores, two lobbies through them; Marriott's B2 plan has the same two lobbies between three banks):
  //      brushed steel doors in bronze frames, three a side, a lit call button by each; the small elevator core by the gift shop ----
  { const steel = std(0xb8bcc0, .35, .8), frame = std(0x6b5a44, .5, .5);
    for (const [bw, s2, list] of [[-37.3, 1, [-48.6, -45.9, -43.2]], [-33.2, -1, [-48.6, -45.9, -43.2]], [-45.8, 1, [-48.6, -45.9, -43.2]], [-42.5, -1, [-48.6, -45.9, -43.2]], [-39, 1, [-36.6, -33.4]]]) for (const a of list){
      box(frame, a, bw + s2*.03, zL, 1.5, .06, 2.55); box(steel, a - .28, bw + s2*.07, zL, .54, .03, 2.25); box(steel, a + .28, bw + s2*.07, zL, .54, .03, 2.25); box(M.lampG, a + .95, bw + s2*.07, zL + 1.05, .08, .02, .14); }
    for (const [b, t, sub] of [[-35.25, 'Guest Rooms', 'Elevators'], [-44.15, 'The View Lounge · 39', 'Elevators · Guest Rooms']]){ signs.push({ t, sub, a: -50.5, b, z: zL + 2.75, da: -1, db: 0, w: 2.6, bg: '#2a2622', fg: '#e9d8a6' }); }
    signs.push({ t: 'Elevators', a: -38.35, b: -36.1, z: zL + 2.55, da: -1, db: 0, w: 1.8, bg: '#2a2622', fg: '#efe6d2' }); }
  // ---- the restroom hall north of the cores (the indoor map's Male Bathroom off its east side), the gift shop by the small core ----
  signs.push({ t: 'Restrooms', a: -42.4, b: -12.6, z: zL + 2.6, da: 0, db: -1, w: 1.8, bg: '#2a2622', fg: '#efe6d2' }, { t: 'Men', a: -39.65, b: -19.3, z: zL + 2.2, da: -1, db: 0, w: .9, bg: '#2a2622', fg: '#efe6d2' }, { t: 'Women', a: -45.15, b: -16.5, z: zL + 2.2, da: 1, db: 0, w: 1.1, bg: '#2a2622', fg: '#efe6d2' });
  for (const [a, b, da] of [[-39.62, -19.3, -1], [-45.18, -16.5, 1]]) box(M.woodD, a, b, zL, .05, 1, 2.3);
  { for (let b = -57.4; b < -50.3; b += 1.4){ const e = Math.min(-50.3, b + 1.4); if (b > -55.2 && b < -52.4) continue; quad(M.glass, P3(-35.2, b, zL), P3(-35.2, e, zL), P3(-35.2, e, zL + 3.2), P3(-35.2, b, zL + 3.2)); box(M.black, -35.2, b, zL, .06, .06, 3.2); }   // (its glass front, the door in the middle)
    box(M.black, -35.2, -53.8, zL + 2.45, .08, 2.9, .08); signs.push({ t: 'Gift Shop', sub: 'Snacks · Sundries · San Francisco gifts', a: -35.3, b: -53.8, z: zL + 2.8, da: -1, db: 0, w: 2.6, bg: '#1d1d1d', fg: '#f0e6d0' });
    for (const [a0, b0, la, lb] of [[-29.7, -52.1, .6, 10.6], [-32.3, -46.9, 5.2, .5]]){ box(M.woodD, a0, b0, zL, la, lb, 2.1); for (const z of [.4, .9, 1.4, 1.9]) box(M.white, a0 + (la < 1 ? -.32 : 0), b0 + (lb < 1 ? -.27 : 0), zL + z, la < 1 ? .05 : la, lb < 1 ? .05 : lb, .03); blk(a0 - la/2 - .1, b0 - lb/2 - .1, a0 + la/2 + .1, b0 + lb/2 + .1); }   // (shelves round the walls)
    for (const b of [-55.6, -50.4]){ box(M.white, -32.2, b, zL, 1.6, .7, .9); blk(-33.1, b - .45, -31.3, b + .45); } box(M.woodD, -30.8, -56.7, zL, 1.6, .7, 1.05); box(M.white, -30.8, -56.7, zL + 1.05, 1.7, .8, .05); blk(-31.7, -57.6, -29.9, -56.2); }   // (two tables of gifts, the till)
  // ---- the Hertz counter at the lobby's south edge, by the hall down to the meeting levels (Google's indoor map; how it looks is a guess) ----
  { box(M.black, -56.2, -61.2, zL, 2.2, .7, 1.05); box(M.white, -56.2, -61.2, zL + 1.05, 2.3, .8, .05); box(M.black, -56.2, -61.95, zL, 2.6, .1, 2.6); blk(-57.4, -62, -55, -60.8);
    signs.push({ t: 'Hertz', sub: 'Car Rental', a: -56.2, b: -61.88, z: zL + 2.2, da: 0, db: 1, w: 1.9, bg: '#ffd100', fg: '#111111' }); }
  // ---- CONCIERGE in black letters on the faceted wall at the desk's east end (the hotel's photo of the booths shows it there) ----
  { const t = 26*deg, [a, b] = at(11.98, t); signs.push({ t: 'CONCIERGE', a, b, z: zL + 2.65, da: -Math.cos(t), db: -Math.sin(t), w: 2.4, bg: '#f2f1ed', fg: '#1b1b1b' }); }
  // ---- the bell stand (along the wall by the 4th Street doors) and the concierge desk (by the staircase) ----
  { const A0 = -80.75, A1 = -79.75, B0 = -33.8, B1 = -30.2, tp = (a, b, z) => P3(a, b, zL + z), taupe = std(0x7a6a5a, .5, .3); taupe.side = THREE.DoubleSide; taupe.emissive = taupe.color.clone().multiplyScalar(.2);   // (from a visitor photo: a white front cut on a slant over a taupe base)
    quad(M.white, tp(A1 + .25, B0, 1.1), tp(A1 + .25, B1, 1.1), tp(A1, B1, .35), tp(A1, B0, .8)); quad(taupe, tp(A1, B0, .8), tp(A1, B1, .35), tp(A1 - .1, B1, 0), tp(A1 - .1, B0, 0));
    for (const b of [B0, B1]) quad(M.white, tp(A0, b, 0), tp(A1 - .1, b, 0), tp(A1 + .25, b, 1.1), tp(A0, b, 1.1)); quad(M.white, tp(A0, B0, 1.1), tp(A1 + .25, B0, 1.1), tp(A1 + .25, B1, 1.1), tp(A0, B1, 1.1)); box(M.monitor, -80.2, -32, zL + 1.12, .04, .5, .34); blk(A0 - .25, B0 - .1, A1 + .3, B1 + .1); }
  signs.push({ t: 'Bell Stand', a: -80.98, b: -32, z: zL + 2.4, da: 1, db: 0, w: 2, bg: '#2a2622', fg: '#efe6d2' });
  for (const [a, b] of [[-79.4, -35.2], [-79.4, -28.6]]){ box(M.steel, a, b, zL + .1, 1.1, .6, .04); for (const [sa, sb] of [[-.5, -.25], [.5, -.25], [-.5, .25], [.5, .25]]) cyl(M.steel, a + sa, b + sb, zL + .1, .018, 1.6); box(M.steel, a, b, zL + 1.7, 1.1, .05, .05); blk(a - .6, b - .35, a + .6, b + .35); }
  box(M.black, -69, -39.25, zL + .5, 5, .3, .5); box(M.white, -69, -39.35, zL, 5, .5, .5); box(M.white, -69, -39.3, zL + 1, 5.1, .6, .07); blk(-71.6, -39.7, -66.4, -38.95); signs.push({ t: 'Concierge', a: -69, b: -39.92, z: zL + 2.6, da: 0, db: 1, w: 2.2, bg: '#2a2622', fg: '#efe6d2' });
  // ---- the grand staircase and its escalators (MQ_STAIR) ----
  { const H = zA - zL, tU = Math.atan2(S.u[1], S.u[0]), BP = (u, p, z) => P3(...S.at(u, p), z), line = u => zL + H*clamp(u/S.len, 0, 1), n = 34, d = S.len/n;
    for (let k = 0; k < n; k++){ const [a, b] = S.at((k + .5)*d, 0), top = zL + (k + 1)*H/n; box(M.carpet, a, b, zL - .02, d + .01, 2*S.sw, top - zL + .02, tU); box(M.steel, ...S.at(k*d + .02, 0), top - .03, .05, 2*S.sw, .03, tU);   // (the steps, their steel nosings)
      for (const s2 of [-1, 1]){ const [ea, eb] = S.at((k + .5)*d, s2*S.esc); box(M.escStep, ea, eb, zL - .02, d + .01, 2*S.ew, top - zL + .02, tU); } }
    // a solid run along the stair from the foot (u0) to the top, across p0..p1, from the floor up to the stair's line plus h0 at the bottom and h1 at the top
    const run = (m, p0, p1, h, u0 = -.25, uv) => { const P = (u, p, z) => BP(u, p, z), u1 = S.len, z0 = line(u0) + h, z1 = line(u1) + h, F2 = [];
      quad(m, P(u0, p0, z0), P(u1, p0, z1), P(u1, p1, z1), P(u0, p1, z0), uv ? [0, 0, uv, 0, uv, .2, 0, 0, uv, .2, 0, .2] : null);   // (top)
      for (const p of [p0, p1]) quad(m, P(u0, p, zL), P(u1, p, zL), P(u1, p, z1), P(u0, p, z0), uv ? [0, 0, uv, 0, uv, 1, 0, 0, uv, 1, 0, 1] : null);   // (sides)
      quad(m, P(u0, p0, zL), P(u0, p1, zL), P(u0, p1, z0), P(u0, p0, z0)); };   // (the end at the foot)
    for (const s2 of [-1, 1]){ run(M.granite, s2*S.sw, s2*(S.sw + .55), .82, -.4, 4);   // (the brown granite balustrades, wide polished tops, a steel rail on posts along each)
      { const pp = s2*(S.sw + .2), L2 = Math.hypot(S.len + .4, H), rl = new THREE.CylinderGeometry(.03, .03, L2, 8); rl.rotateX(Math.PI/2); const v0 = new THREE.Vector3(...BP(-.4, pp, zL + 1.05)), v1 = new THREE.Vector3(...BP(S.len, pp, zA + 1.05)); rl.lookAt(v1.clone().sub(v0)); rl.translate(...v0.add(v1).multiplyScalar(.5).toArray()); add(M.steel, rl);
        for (let u = 0; u <= S.len; u += 1.6) cyl(M.steel, ...S.at(u, pp), line(u) + .8, .02, .26, .02, 6); }
      run(M.chev, s2*(S.sw + .55), s2*(S.esc - S.ew - .12), .55, .2, 6);   // (the black and white chevron panels out to the escalator)
      run(M.steel, s2*(S.esc + S.ew + .02), s2*(S.esc + S.ew + .22), .15, -.2);   // (the escalator's outer side)
      for (const p of [S.esc - S.ew - .06, S.esc + S.ew + .06]){ const pp = s2*p, A = BP(-.3, pp, zL + .15), B = BP(S.len, pp, zA + .15), C = BP(S.len, pp, zA + 1.05), E = BP(-.3, pp, zL + 1.05); quad(M.glass, A, B, C, E);
        const L2 = Math.hypot(S.len + .3, H), rl = new THREE.CylinderGeometry(.045, .045, L2, 8); rl.rotateX(Math.PI/2); const v0 = new THREE.Vector3(...BP(-.3, pp, zL + 1.05)), v1 = new THREE.Vector3(...BP(S.len, pp, zA + 1.05)); rl.lookAt(v1.clone().sub(v0)); rl.translate(...v0.add(v1).multiplyScalar(.5).toArray()); add(M.black, rl); }
      for (let u = .8; u < S.len - .5; u += 2.1){ const [a, b] = S.at(u, s2*(S.sw - .01)); box(M.cove, a, b, line(u) + .25, .14, .02, .14, tU); }   // (the round step lights in the granite)
      { const [a, b] = S.at(.4, s2*6.1); box(M.pier, a, b, zL, 1.2, 1.2, H, tU); } }   // (the big white piers either side of the foot)
    for (const pp of [-.07, .07]){ const L2 = Math.hypot(S.len + .2, H), rl = new THREE.CylinderGeometry(.03, .03, L2, 8); rl.rotateX(Math.PI/2); const v0 = new THREE.Vector3(...BP(-.2, pp, zL + .95)), v1 = new THREE.Vector3(...BP(S.len, pp, zA + .95)); rl.lookAt(v1.clone().sub(v0)); rl.translate(...v0.add(v1).multiplyScalar(.5).toArray()); add(M.steel, rl); }
    for (let u = 0; u <= S.len; u += 2.5) cyl(M.steel, ...S.at(u, 0), line(u), .03, .95, .03, 8);   // (the double rail up the middle, on posts)
    // the well's edges: up from the lobby's ceiling to the Atrium floor where the lobby opens into it, the slab edge round the well, a glass rail round it upstairs
    quad(M.ceilW, P3(-66, -40, zL + 4.6), P3(-58, -40, zL + 4.6), P3(-58, -40, zA), P3(-66, -40, zA)); quad(M.ceilW, P3(-58, -48, zL + 4.2), P3(-58, -40, zL + 4.2), P3(-58, -40, zA), P3(-58, -48, zA));
    for (const [u0, p0, u1, p1] of [[0, -S.half, 0, S.half], [0, -S.half, S.len, -S.half], [0, S.half, S.len, S.half]]){ quad(M.ceilW, BP(u0, p0, zA - .45), BP(u1, p1, zA - .45), BP(u1, p1, zA), BP(u0, p0, zA)); quad(M.glass, BP(u0, p0, zA), BP(u1, p1, zA), BP(u1, p1, zA + 1.05), BP(u0, p0, zA + 1.05)); }
    { const C = [[-81.2, -64.5], [-58.5, -64.5], [-58.5, -40], [-81.2, -40]].map(([a, b]) => new THREE.Vector2(a, b)), Hh = [[0, -S.half], [0, S.half], [S.len, S.half], [S.len, -S.half]].map(([u, p]) => new THREE.Vector2(...S.at(u, p))), pts = [...C, ...Hh], pos = [];   // (the Atrium floor's underside, seen from the stair's foot: white)
      for (const t of THREE.ShapeUtils.triangulateShape(C, [Hh])) for (const i of t) pos.push(...P3(pts[i].x, pts[i].y, zA - .06)); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length/3*2).fill(0), 2)); q.computeVertexNormals(); add(M.ceilW, q); }
    signs.push({ t: 'Atrium', sub: '2nd level · up the grand staircase', a: S.at(-.15, 0)[0], b: S.at(-.15, 0)[1], z: zL + 4.15, da: -S.u[0], db: -S.u[1], w: 3.6, bg: '#2a2622', fg: '#e9d8a6' }); }
  // ---- from two visitor photos of the lobby (one in from the doors, one back at the front desk). Seen in them:
  //      round columns in dark brushed metal; white ceiling trays edged in wood with a lit cove, long slot lights in pairs running toward the desk
  //      (a few short ones orange and cyan); teal high-back swivel chairs on a dark rug in front of the booths; the big red heart and the pink
  //      panel between the desk and the booths; charcoal mats with the red-orange M between glass and steel rails; dark wood by the doors; rope
  //      lines at the desk; and for the holidays, trees by the columns and wreaths behind the desk. Sizes come from a person in the photos
  //      (columns 1.1 m, about 9 x 10 m apart; trees 4 m; the heart 2.1 m). Guesses: each thing's exact spot (the photos don't fix it on the
  //      indoor map), the ceiling trays' edges, the heart's painting, the pink panel's wall. ----
  { const lit = (c, k, r = .6, m = 0) => { const q = std(c, r, m); q.side = THREE.DoubleSide; q.emissive = new THREE.Color(c).multiplyScalar(k); return q; };
    const brushT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#6d6865'; c.fillRect(0, 0, w, h); const R = mulberry(31); for (let y = 0; y < h; y += 1){ const v = 98 + R()*16; c.fillStyle = `rgba(${v},${v - 4},${v - 8},.5)`; c.fillRect(0, y, w, 1); } }, true);
    brushT.repeat.set(1, 4); const colM = new THREE.MeshStandardMaterial({ map: brushT, roughness: .38, metalness: .55, emissive: 0xffffff, emissiveMap: brushT, emissiveIntensity: .12 });
    const bandT = canvasTex(512, 64, (c, w, h) => { const R = mulberry(23); for (let y = 0; y < h; y += 16) for (let x = -R()*60; x < w; x += 60 + R()*70){ const v = R()*34; c.fillStyle = `rgb(${128 + v},${92 + v},${62 + v*.8})`; c.fillRect(x, y, 140, 15); } }, true);
    const bandM = new THREE.MeshStandardMaterial({ map: bandT, roughness: .7, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: bandT, emissiveIntensity: .45 });
    const [slot, slotO, slotC] = [0xffffff, 0xff9a2e, 0x2cc4ea].map(color => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })), ceilB = lit(0xf6f4ee, .62, .9);
    const flat = (m, a, b, z, la, lb) => quad(m, P3(a - la/2, b - lb/2, z), P3(a + la/2, b - lb/2, z), P3(a + la/2, b + lb/2, z), P3(a - la/2, b + lb/2, z));
    // the columns, a ring of small spots near the top of each
    const COLS = [[-75, -20], [-75.4, -28.8], [-65, -29.6]];   // (you come in between the first two)
    for (const [a, b] of COLS){ cyl(colM, a, b, zL, .55, 4.6, .55, 32); cyl(M.black, a, b, zL, .57, .1, .57, 32); blk(a - .5, b - .5, a + .5, b + .5);
      { const q = new THREE.TorusGeometry(.8, .012, 5, 28); q.rotateX(Math.PI/2); q.translate(...P3(a, b, zL + 3.95)); add(M.steel, q); }
      for (let k = 0; k < 4; k++){ const t = k*Math.PI/2 + .4, ca = a + .8*Math.cos(t), cb = b + .8*Math.sin(t); cyl(M.steel, ca, cb, zL + 3.8, .035, .14, .035, 8); cyl(M.glow, ca, cb, zL + 3.79, .03, .012, .03, 8); } }
    // the ceiling: a lower white ceiling with trays in it, a wood band and a lit cove round each tray
    const zC = zL + 4.22, TR = [[-74, -28, -68.2, -21.4], [-74, -39.3, -66, -30.6], [-80.3, -28, -76.2, -21.2], [-63.8, -38.6, -58.7, -30.6], [-63.2, -28.6, -58.7, -14]];
    { const V2 = (a, b) => new THREE.Vector2(a, b), C = [V2(-81, -40), V2(-58, -40), V2(-58, -12), V2(-81, -12)], Hs = TR.map(([a0, b0, a1, b1]) => [V2(a0, b0), V2(a0, b1), V2(a1, b1), V2(a1, b0)]), pts = [...C, ...Hs.flat()], pos = [];
      for (const t of THREE.ShapeUtils.triangulateShape(C, Hs)) for (const i of t) pos.push(...P3(pts[i].x, pts[i].y, zC));
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length/3*2).fill(0), 2)); q.computeVertexNormals(); add(ceilB, q);
      for (const [a0, b0, a1, b1] of [[-81, -40, -58, -40], [-58, -40, -58, -12], [-66, -12, -58, -12]]) quad(ceilB, P3(a0, b0, zC), P3(a1, b1, zC), P3(a1, b1, zL + 4.6), P3(a0, b0, zL + 4.6)); }   // (its edge, where the lobby opens into higher rooms)
    for (const [a0, b0, a1, b1] of TR){ for (const [x0, y0, x1, y1] of [[a0, b0, a1, b0], [a1, b0, a1, b1], [a1, b1, a0, b1], [a0, b1, a0, b0]]){ const L2 = Math.hypot(x1 - x0, y1 - y0)/2.4;
        quad(bandM, P3(x0, y0, zC - .02), P3(x1, y1, zC - .02), P3(x1, y1, zC + .24), P3(x0, y0, zC + .24), [0, 0, L2, 0, L2, 1, 0, 0, L2, 1, 0, 1]); quad(M.cove, P3(x0, y0, zC + .24), P3(x1, y1, zC + .24), P3(x1, y1, zL + 4.59), P3(x0, y0, zL + 4.59)); }
      flat(ceilB, (a0 + a1)/2, (b0 + b1)/2, zL + 4.585, a1 - a0, b1 - b0); const n = Math.max(1, Math.round((a1 - a0)/2.2)), lb = b1 - b0 - 1.1; for (let k = 0; k < n; k++){ const a = a0 + (k + .5)*(a1 - a0)/n; for (const d of [-.32, .32]) flat(slot, a + d, (b0 + b1)/2, zL + 4.565, .1, lb); } }
    for (const [a, b, m] of [[-80.2, -24.2, slotC], [-70.6, -22.6, slotO], [-70.1, -20.4, slotO], [-70.4, -24.3, slotC]]) flat(m, a, b, zC - .012, .07, 1.1);
    // dark wood on the wall and the ceiling by the bell stand
    { const uvW = [0, 0, 2.4, 0, 2.4, 1, 0, 0, 2.4, 1, 0, 1]; quad(M.woodC, P3(-80.96, -40, zL), P3(-80.96, -27.2, zL), P3(-80.96, -27.2, zC), P3(-80.96, -40, zC), uvW); quad(M.woodC, P3(-81, -39.9, zC - .03), P3(-76.2, -39.9, zC - .03), P3(-76.2, -30.6, zC - .03), P3(-81, -30.6, zC - .03), uvW); }
    // in from the doors: the patterned carpet, glass and steel rails either side, the mat with the M (it reads from inside, going out) and the plain one
    const matT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#2d2c2e'; c.fillRect(0, 0, w, h); const R = mulberry(44); for (let k = 0; k < 5000; k++){ const v = 30 + R()*40; c.fillStyle = `rgba(${v},${v},${v},.5)`; c.fillRect(R()*w, R()*h, 2, 2); }
      c.textAlign = 'center'; c.fillStyle = '#e8432a'; c.font = 'bold 190px Georgia, serif'; c.fillText('M', w/2, h*.56); c.fillStyle = '#d9d6d2'; c.font = '600 44px Arial, sans-serif'; c.fillText('MARRIOTT', w/2, h*.7); }, false, true);
    const off = (f, u) => { const q = new THREE.MeshStandardMaterial({ roughness: .97, polygonOffset: true, polygonOffsetFactor: f, polygonOffsetUnits: f*2, side: THREE.DoubleSide, ...u }); return q; };
    const matM = off(-3, { map: matT, emissive: 0xffffff, emissiveMap: matT, emissiveIntensity: .25 }), matP = off(-2, { color: 0x2b2a2c });
    quad(M.rug, P3(-91.8, -26.4, zL + .03), P3(-86.4, -26.4, zL + .03), P3(-86.4, -21.6, zL + .03), P3(-91.8, -21.6, zL + .03), [0, 0, 1.5, 0, 1.5, 1.3, 0, 0, 1.5, 1.3, 0, 1.3]);
    quad(matM, P3(-82.4, -22.8, zL + .035), P3(-82.4, -25.2, zL + .035), P3(-84.8, -25.2, zL + .035), P3(-84.8, -22.8, zL + .035), [1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1]); flat(matP, -81.2, -24, zL + .035, 2.3, 3.6);
    for (const b of [-25.9, -22.1]){ const A0 = -89, A1 = -85; quad(M.glass, P3(A0, b, zL + .12), P3(A1, b, zL + .12), P3(A1, b, zL + .82), P3(A0, b, zL + .82)); blk(A0, b - .08, A1, b + .08);
      for (let a = A0; a <= A1 + .01; a += 2) box(M.steel, a, b, zL, .07, .04, 1); for (const z of [.72, .98]) box(M.steel, (A0 + A1)/2, b, zL + z, A1 - A0 + .5, .05, .05); box(M.steel, A1 + .25, b, zL + .72, .05, .05, .31); }
    // rope lines at the front desk
    { const ts = [58, 70, 82, 94, 106].map(t => t*deg); ts.forEach((t, k) => { const [a, b] = at(7, t); cyl(M.steel, a, b, zL, .15, .03, .15, 14); cyl(M.steel, a, b, zL, .025, .98, .025, 8); blk(a - .08, b - .08, a + .08, b + .08);
        if (k && k !== 3){ const [a0, b0] = at(7, ts[k - 1]), A = new THREE.Vector3(...P3(a0, b0, zL + .9)), B = new THREE.Vector3(...P3(a, b, zL + .9)), mid = A.clone().add(B).multiplyScalar(.5); mid.y -= .5; add(M.black, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, mid, B), 10, .02, 6)); } }); }
    // the dark rug along the booths and the teal high-back swivel chairs on it, facing the lobby
    { const A = [-60.6, -7.1], d = [.685, -.729], nv = [-.729, -.685], on = (s2, o) => [A[0] + d[0]*s2 + nv[0]*o, A[1] + d[1]*s2 + nv[1]*o], teal = lit(0x0b6474, .2, .8);
      const rugB = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#25272d'; c.fillRect(0, 0, w, h); const R = mulberry(52); for (let k = 0; k < 70; k++){ c.strokeStyle = R() < .3 ? 'rgba(70,125,160,.6)' : 'rgba(95,100,112,.5)'; c.lineWidth = 1 + R()*4; const x = R()*w, y = R()*h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + R()*110, y + (R() - .5)*12); c.stroke(); } }, true);
      quad(off(-2, { map: rugB, emissive: 0xffffff, emissiveMap: rugB, emissiveIntensity: .2 }), P3(...on(.2, 1), zL + .03), P3(...on(8.9, 1), zL + .03), P3(...on(8.9, 4.1), zL + .03), P3(...on(.6, 3.7), zL + .03), [0, 0, 3, 0, 3, 1, 0, 0, 3, 1, 0, 1]);
      for (const s2 of [1.2, 2.4, 5.4, 6.6, 8.2]){ const [a, b] = on(s2, 3.05), [fa, fb] = on(s2, 6), [x0, , z0] = P3(a, b, 0), [x1, , z1] = P3(fa, fb, 0), face = Math.atan2(x1 - x0, z1 - z0);
        for (let k = 0; k < 4; k++){ const q = new THREE.BoxGeometry(.6, .025, .05); q.rotateY(k*Math.PI/4); if (k % 2 === 0){ q.translate(...P3(a, b, zL + .04)); add(M.steel, q); } }
        cyl(M.steel, a, b, zL + .04, .03, .34, .03, 8); cyl(teal, a, b, zL + .36, .28, .12, .36, 18);
        const sh = new THREE.CylinderGeometry(.36, .37, .86, 20, 1, true, Math.PI*.62, Math.PI*.76); sh.rotateY(face); sh.translate(...P3(a, b, zL + .87)); add(teal, sh);   // (the high back)
        const arm = new THREE.CylinderGeometry(.375, .36, .26, 20, 1, true, Math.PI*.35, Math.PI*1.3); arm.rotateY(face); arm.translate(...P3(a, b, zL + .58)); add(teal, arm);
        seat(a, b, zL + .5, fa, fb); blk(a - .36, b - .36, a + .36, b + .36); } }
    // the red heart on its black base, streaks of paint across the top, and the pink panel on the wall past it
    { const a = -62.4, b = -16.9, th = wdir(a, b, .685, -.729), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(-.25, .35, -1, .75, -1, 1.28); sh.bezierCurveTo(-1, 1.8, -.25, 1.95, 0, 1.45); sh.bezierCurveTo(.25, 1.95, 1, 1.8, 1, 1.28); sh.bezierCurveTo(1, .75, .25, .35, 0, 0);
      const q = new THREE.ExtrudeGeometry(sh, { depth: .25, bevelEnabled: true, bevelThickness: .24, bevelSize: .12, bevelOffset: -.12, bevelSegments: 6, curveSegments: 16 }), pa = q.attributes.position, uv = new Float32Array(pa.count*2); for (let i = 0; i < pa.count; i++){ uv[i*2] = (pa.getX(i) + 1)/2; uv[i*2 + 1] = pa.getY(i)/1.8; } q.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      const heartT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c3121f'; c.fillRect(0, 0, w, h); const R = mulberry(61), P = ['#f4c430', '#2f9e8f', '#f2f0ea', '#3d6fd0', '#ef7fb0']; for (let k = 0; k < 46; k++){ c.strokeStyle = P[R()*P.length | 0]; c.lineWidth = 3 + R()*6; const x = R()*w, y = R()*h*.3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y - 16, x + 28, y + R()*12); c.stroke(); } }, false);
      q.translate(0, 0, -.125); q.rotateY(th); q.translate(...P3(a, b, zL + .34)); add(new THREE.MeshStandardMaterial({ map: heartT, roughness: .25, emissive: 0xffffff, emissiveMap: heartT, emissiveIntensity: .25 }), q);
      obox(M.black, a, b, zL, 1.2, .9, .36, .685, -.729); blk(a - .8, b - .8, a + .8, b + .8);
      const pinkT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c9668f'; c.fillRect(0, 0, w, h); const R = mulberry(71); for (let y = 0; y < h; y += 7) for (let x = -R()*30; x < w; x += 26 + R()*40){ const v = R()*70; c.fillStyle = `rgba(${190 + v*.8},${90 + v},${130 + v},.8)`; c.fillRect(x, y + R()*3, 24 + R()*40, 5); } }, true);
      quad(new THREE.MeshStandardMaterial({ map: pinkT, roughness: .4, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: pinkT, emissiveIntensity: .5 }), P3(-65.93, -11.9, zL + .1), P3(-65.93, -8.6, zL + .1), P3(-65.93, -8.6, zL + 3.6), P3(-65.93, -11.9, zL + 3.6)); }
    // the holidays (Nov 20 to Jan 6, or ?xmas=1 for testing): a tree by each column, wreaths on the wall behind the desk
    { const now = new Date(), md = (now.getMonth() + 1)*100 + now.getDate(); if (md >= 1120 || md <= 106 || /[?&]xmas=1/.test(location.search)){
        const R = mulberry(88), needT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#12301b'; c.fillRect(0, 0, w, h); const N = mulberry(90); for (let k = 0; k < 2600; k++){ const x = N()*w, y = N()*h, v = N(); c.strokeStyle = `rgb(${24 + v*44},${62 + v*66},${32 + v*40})`; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (N() - .5)*12, y + 4 + N()*9); c.stroke(); } }, true),
          green = new THREE.MeshStandardMaterial({ map: needT, roughness: .95, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: needT, emissiveIntensity: .25 }), red = lit(0xb5121b, .35, .25, .3), silver = lit(0xd4d6d8, .3, .2, .6), pearl = lit(0xe9e4d4, .3, .5), bulbs = new THREE.MeshBasicMaterial({ color: 0xffe2a0 }), balls = [red, red, silver, silver, pearl];
        const ball = (m, pos, r) => { const q = new THREE.IcosahedronGeometry(r, 1); q.translate(...pos); add(m, q); }, bulb = pos => { const q = new THREE.OctahedronGeometry(.024); q.translate(...pos); add(bulbs, q); };
        for (const [a, b] of [[-73.6, -20.9], [-74, -29.7], [-65.6, -31.1]]){ const H = 4, r0 = .82, rAt = h => r0*(1 - h/H) + .04;
          for (let k = 0; k < 18; k++){ const h0 = .06 + k*.195, q = new THREE.ConeGeometry(rAt(h0) + .05 + (k % 2)*.03, .78, 22, 1, true); { const pp = q.attributes.position; for (let i = 0; i < pp.count; i++) if (pp.getY(i) < 0){ const f = 1 + ((i*7 + k*3) % 5 - 2)*.035; pp.setX(i, pp.getX(i)*f); pp.setZ(i, pp.getZ(i)*f); } } q.rotateY(k*.5); q.translate(...P3(a, b, zL + h0 + .39)); add(green, q); }
          for (let k = 0; k < 150; k++){ const h = .12 + Math.pow(R(), 1.5)*(H - .4), t = k*2.39996, r = rAt(h) + .02; ball(balls[R()*balls.length | 0], P3(a + r*Math.cos(t), b + r*Math.sin(t), zL + h), (.035 + R()*.06)*(1.15 - h/H*.5)); }
          for (let k = 0; k < 220; k++){ const h = .08 + Math.pow(R(), 1.4)*(H - .2), t = R()*Math.PI*2, r = rAt(h) + .05; bulb(P3(a + r*Math.cos(t), b + r*Math.sin(t), zL + h)); }
          blk(a - .7, b - .7, a + .7, b + .7); }
        for (const t0 of [38, 48, 58, 92, 102, 112]){ const t = t0*deg, r = 11.86, [a, b] = at(r, t), c = new THREE.Vector3(...P3(a, b, zL + 2.1)), [tx, , tz] = P3(...at(r, t + .05), 0), ux = tx - c.x, uz = tz - c.z, ul = Math.hypot(ux, uz), on = (w, rr) => [c.x + ux/ul*Math.cos(w)*rr, c.y + Math.sin(w)*rr, c.z + uz/ul*Math.cos(w)*rr];
          const q = new THREE.TorusGeometry(.46, .13, 7, 22); q.rotateY(Math.atan2(-uz, ux)); q.translate(c.x, c.y, c.z); add(green, q);
          for (let k = 0; k < 22; k++){ const w = k/22*Math.PI*2, [x, y, z] = on(w, .36 + R()*.2), [ia, ib] = at(r - .13, t), [jx, , jz] = P3(ia, ib, 0), dx = jx - c.x, dz = jz - c.z; ball(balls[R()*balls.length | 0], [x + dx, y, z + dz], .04 + R()*.03); bulb([x + dx*1.2 + (R() - .5)*.08, y + (R() - .5)*.12, z + dz*1.2]); } } } } }
  // ---- the 4th Street front: dark behind the glass either side of the lobby's entry ----
  quad(M.black, P3(-92.2, -36.9, zL), P3(-92.2, -27.2, zL), P3(-92.2, -27.2, zL + 5.5), P3(-92.2, -36.9, zL + 5.5)); quad(M.black, P3(-92.2, -16.4, zL), P3(-92.2, -10.7, zL), P3(-92.2, -10.7, zL + 5.5), P3(-92.2, -16.4, zL + 5.5));
  for (const [m, arr] of parts){ const me = new THREE.Mesh(mergeGeometries(arr), m); me.receiveShadow = true; g.add(me); }
  return signs; }
/* Upstairs, as in the hotel's photos (2026). The View Lounge (39th floor): under the glass vault behind the big fan window, whose bronze
   ribs curve in overhead; charcoal hexagon carpet; dark gray banquettes along the walls, black round tables with glass tops on gold
   rims, green velvet armchairs and gold drum stools by the window; the bar in front of a lit stone back bar. A king room (about
   300 sq ft, like the hotel's standard king): the bed against a tall beige headboard wall with dark stripes, a mauve sofa with yellow
   and magenta cushions under the window, a long white credenza with the TV, a round white table, a pink armchair, sheer curtains.
   (The furniture layout in both is a guess from the photos.) */
function mqUpstairsDecor(g, P3, L){ const zV = L.zV, zR = L.zR, lounge = L.levels[3], parts = new Map(), R4 = Math.PI/4;
  // (Nov 30: the lounge was laid out with its fan window to the southeast; the window really faces 4th Street, so the whole room is turned a
  //  quarter round about its middle, with mqLoungeT)
  let LR = false; const tf = (a, b) => LR ? mqLoungeT(a, b) : [a, b], rr = () => LR ? -Math.PI/2 : 0, P3L = (a, b, z) => P3(...tf(a, b), z), tb4 = k => { if (!LR) return k; const [a0, b0] = tf(k[0], k[1]), [a1, b1] = tf(k[2], k[3]); return [Math.min(a0, a1), Math.min(b0, b1), Math.max(a0, a1), Math.max(b0, b1)]; };
  const add = (m, q) => (parts.get(m) || parts.set(m, []).get(m)).push(q.index ? q.toNonIndexed() : q);
  const box = (m, a, b, z, la, lb, h) => { [a, b] = tf(a, b); const q = new THREE.BoxGeometry(la, h, lb); q.rotateY(R4 + rr()); q.translate(...P3(a, b, z + h/2)); add(m, q); };
  const cyl = (m, a, b, z, r, h, r2 = r, n = 18) => { [a, b] = tf(a, b); const q = new THREE.CylinderGeometry(r2, r, h, n); q.translate(...P3(a, b, z + h/2)); add(m, q); };
  const plane = (m, a, b, z, w, h, rotY, flat) => { [a, b] = tf(a, b); const q = new THREE.PlaneGeometry(w, h); if (flat) q.rotateX(-Math.PI/2); q.rotateY(rotY + rr()); q.translate(...P3(a, b, z)); add(m, q); };
  const dirOf = (a, b, ta, tb) => { const [x0, , z0] = P3(a, b, 0), [x1, , z1] = P3(ta, tb, 0), d = Math.hypot(x1 - x0, z1 - z0) || 1; return [(x1 - x0)/d, (z1 - z0)/d]; };
  const seat = (a, b, y, ta, tb, la, lb, len) => { [a, b] = tf(a, b); [ta, tb] = tf(ta, tb); if (LR && len) [la, lb] = [lb, -la]; const [x, , z] = P3(a, b, 0); addSeat(x, z, { y, f: dirOf(a, b, ta, tb), a: len ? dirOf(a, b, a + la, b + lb) : null, len: len || 0 }); };
  const stone = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#d9d4cb'; c.fillRect(0, 0, w, h); const R = mulberry(9); for (let i = 0; i < 70; i++){ c.strokeStyle = `rgba(${90 + R()*40},${85 + R()*35},${80 + R()*30},${.25 + R()*.35})`; c.lineWidth = 1 + R()*5; c.beginPath(); let x = R()*w, y = R()*h; c.moveTo(x, y); for (let k = 0; k < 6; k++){ x += (R() - .4)*120; y += (R() - .5)*60; c.lineTo(x, y); } c.stroke(); } }, true);
  const headTex = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#c9b99c'; c.fillRect(0, 0, w, h); const R = mulberry(4); for (let i = 0; i < 4000; i++){ c.fillStyle = `rgba(${120 + R()*60},${105 + R()*50},${80 + R()*40},.35)`; c.fillRect(R()*w, R()*h, 1 + R()*3, 6 + R()*14); }
      c.fillStyle = '#3a3632'; for (const x of [0, 168, 336, 504]) c.fillRect(x, 0, 10, h); }, false);
  const M = { dark: std(0x302e2d, .85), ceil: std(0x262524, .9), seatG: std(0x4a4a4d, .7), black: std(0x121212, .25, .3), glassTop: new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: .05, metalness: .6 }), gold: std(0xc8a046, .3, .85),
    green: std(0x2f5a3a, .9), lintel: new THREE.MeshStandardMaterial({ color: 0x302e2d, roughness: .85, side: THREE.DoubleSide }), lamp: new THREE.MeshBasicMaterial({ color: 0xfff0cc }), stone: new THREE.MeshStandardMaterial({ map: stone, roughness: .3 }), bottles: new THREE.MeshBasicMaterial({ color: 0xd9a35a }), art: std(0xe8e4dc, .6),
    linen: std(0xf6f5f1, .8), head: new THREE.MeshStandardMaterial({ map: headTex, roughness: .9 }), mauve: std(0x9a6f78, .9), yellow: std(0xd8b335, .8), magenta: std(0x9c2752, .8), cred: std(0xe9e8e4, .5), tv: std(0x0c0c0d, .2, .3),
    pink: std(0xc98a98, .9), chairG: std(0x8e9093, .85), rug: std(0x8b8d90, .95), curtain: new THREE.MeshStandardMaterial({ color: 0xf4f2ec, transparent: true, opacity: .55, side: THREE.DoubleSide, roughness: 1 }), wood: std(0x5a4636, .6) };
  M.rug.polygonOffset = true; M.rug.polygonOffsetFactor = -2; M.rug.polygonOffsetUnits = -4;
  // ---- The View Lounge ----
  LR = true; const zc = zV + 4.2;   // (the back of the room has a low dark ceiling; the front is open up into the vault)
  plane(M.dark, -50.98, -30.1, zV + 2.1, 11.8, 4.2, R4 + Math.PI/2); plane(M.dark, -35.02, -30.1, zV + 2.1, 11.8, 4.2, -R4); plane(M.dark, -43, -24.22, zV + 2.1, 16, 4.2, R4);   // (walls)
  { const q = new THREE.PlaneGeometry(16, 11.8); q.rotateX(Math.PI/2); q.rotateY(R4 + rr()); q.translate(...P3L(-43, -30.1, zc)); add(M.ceil, q); }
  { const sh = new THREE.Shape(), r = 8, y0 = zc - (zV - .2), x0 = Math.sqrt(r*r - y0*y0); sh.moveTo(x0, y0); for (let k = 0; k <= 24; k++){ const t = Math.asin(y0/r) + (Math.PI - 2*Math.asin(y0/r))*k/24; sh.lineTo(Math.cos(t)*r, Math.sin(t)*r); } sh.lineTo(x0, y0);
    const q = new THREE.ShapeGeometry(sh); q.rotateY(R4 + Math.PI + rr()); q.translate(...P3L(-43, -36, zV - .2)); add(M.lintel, q); }   // (the wall over the opening where the vault ends)
  for (let a = -49; a <= -37; a += 3) for (let b = -34.5; b <= -26; b += 3){ const q = new THREE.CircleGeometry(.12, 10); q.rotateX(Math.PI/2); q.translate(...P3L(a, b, zc - .02)); add(M.lamp, q); }
  // banquettes along the side wall and the back wall, with black round tables
  box(M.seatG, -50.45, -30.5, zV, .9, 11, .45); box(M.seatG, -50.85, -30.5, zV + .45, .2, 11, .6); seat(-50.3, -30.5, zV + .47, -48, -30.5, 0, 1, 10.6); lounge.blocks.push(tb4([-51, -36, -50, -25]));
  box(M.seatG, -44, -24.65, zV, 12, .9, .45); box(M.seatG, -44, -24.3, zV + .45, 12, .2, .6); seat(-44, -24.8, zV + .47, -44, -27, 1, 0, 11.6); lounge.blocks.push(tb4([-50, -25.1, -38, -24.2]));
  const table = (a, b, r = .38) => { cyl(M.gold, a, b, zV, .2, .05); cyl(M.black, a, b, zV + .05, .04, .5); cyl(M.gold, a, b, zV + .55, r + .02, .04); cyl(M.glassTop, a, b, zV + .59, r, .02); };
  for (const b of [-34.5, -31.5, -28.5]) table(-49.3, b); for (const a of [-48, -45, -42]) table(a, -26.1);
  // green velvet armchairs and gold drum stools by the window, round tables between
  const arm = (a, b, ta, tb) => { box(M.green, a, b, zV, .75, .75, .42); const [da, db] = [a - ta, b - tb], L2 = Math.hypot(da, db) || 1; box(M.green, a + da/L2*.32, b + db/L2*.32, zV + .42, Math.abs(db) > Math.abs(da) ? .75 : .14, Math.abs(db) > Math.abs(da) ? .14 : .75, .45); seat(a, b, zV + .45, ta, tb); };
  for (const a of [-47.5, -43, -38.5]){ table(a, -38.8, .32); arm(a - .9, -38.4, a, -38.8); arm(a + .9, -38.4, a, -38.8); cyl(M.gold, a, -39.9, zV, .24, .45); }
  for (const [a, b] of [[-45.2, -33], [-40.8, -33], [-45.2, -29], [-40.8, -29]]){ table(a, b); arm(a, b - 1, a, b); arm(a, b + 1, a, b); }
  // the bar: a black counter with a stone top and gold foot rail, stools; the lit stone back bar with bottles
  box(M.black, -37.9, -32, zV, 1.1, 8, 1.05); box(M.stone, -37.9, -32, zV + 1.05, 1.3, 8.2, .05); box(M.gold, -38.55, -32, zV + .18, .04, 8, .04);
  for (let b = -35.5; b <= -28.5; b += 1){ cyl(M.gold, -39.15, b, zV, .03, .72); cyl(M.black, -39.15, b, zV + .72, .2, .07); seat(-39.15, b, zV + .78, -37.9, b); }
  plane(M.stone, -35.04, -32, zV + 2.1, 8.4, 4.2, -R4); for (const z of [1.2, 1.8, 2.4]){ box(M.wood, -35.3, -32, zV + z, .45, 7.6, .04); for (let b = -35.4; b <= -28.6; b += .32) cyl(M.bottles, -35.3, b + ((z*7) % .2), zV + z + .04, .045, .3, .03, 6); }
  plane(M.art, -50.98, -26.4, zV + 2.4, 1, 1.3, R4 + Math.PI/2); plane(M.art, -50.98, -34.6, zV + 2.4, 1, 1.3, R4 + Math.PI/2);
  LR = false;
  // ---- the king room ----
  plane(M.rug, -21.4, 10.4, zR + .045, 3.6, 3.4, R4, true);
  plane(M.head, -21.6, 8.43, zR + 1.3, 3.4, 2.6, -3*R4);
  box(M.wood, -21.6, 9.5, zR, 2.05, 2.15, .32); box(M.linen, -21.6, 9.55, zR + .32, 2, 2.1, .3); box(M.linen, -21.6, 10.4, zR + .62, 2.02, .9, .04);   // (the bed, its white duvet)
  for (const a of [-22.1, -21.1]) box(M.linen, a, 8.72, zR + .62, .8, .32, .2); box(M.magenta, -21.6, 8.95, zR + .64, .5, .14, .28);
  const center=P3(-21.6,9.55,zR+.66), [dx,dz]=dirOf(-21.6,9.55,-21.6,8.43);
  const [ox,,oz]=P3(0,0,zR), [ax,az]=dirOf(0,0,1,0), [bx,bz]=dirOf(0,0,0,1);
  const room=(o,x,z)=>{
    const a=(x-ox)*ax+(z-oz)*az, b=(x-ox)*bx+(z-oz)*bz;
    return a>-24.6 && a< -17.5 && b>8.3 && b<12.7;
  };
  publicActions.bed({point:center,center,floor:zR,yaw:Math.atan2(dz,dx),name:'the guest bed',enabled:room});
  for (const a of [-23.15, -20.05]){ box(M.cred, a, 8.65, zR, .5, .45, .55); cyl(M.black, a, 8.65, zR + .55, .07, .35); const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,.22,12),M.linen);
    lamp.position.set(...P3(a,8.65,zR+1.01));g.add(lamp);
    publicActions.light({point:lamp.position,floor:zR,enabled:room},lamp,g);
  }
  box(M.cred, -22, 12.32, zR, 3.2, .5, .72); box(M.tv, -22, 12.52, zR + 1.25, 1.3, .05, .75);   // (the credenza and the TV)
  box(M.mauve, -18.05, 10.6, zR, .85, 2.3, .42); box(M.mauve, -17.75, 10.6, zR + .42, .25, 2.3, .45); box(M.yellow, -17.95, 10.1, zR + .45, .14, .42, .34); box(M.magenta, -17.95, 11.1, zR + .45, .14, .42, .34); seat(-18.15, 10.6, zR + .47, -20, 10.6, 0, 1, 2.1);
  cyl(M.cred, -19.3, 12.05, zR, .05, .72); cyl(M.cred, -19.3, 12.05, zR + .72, .38, .03); box(M.chairG, -19.95, 12.05, zR, .5, .5, .46); box(M.chairG, -20.17, 12.05, zR + .46, .06, .5, .4); seat(-19.95, 12.05, zR + .47, -19.3, 12.05);
  box(M.pink, -19.1, 8.95, zR, .75, .75, .42); box(M.pink, -19.1, 8.62, zR + .42, .75, .12, .45); seat(-19.1, 9.05, zR + .45, -19.1, 10.5); box(M.pink, -19.1, 9.75, zR, .5, .45, .38);
  const panels=[8.75,12.25].map(b=>{
    const panel=new THREE.Mesh(new THREE.PlaneGeometry(.7,2.6),M.curtain);
    panel.rotation.y=R4+Math.PI/2;
    panel.position.set(...P3(-17.68,b,zR+1.3));g.add(panel);
    return panel;
  });
  curtains(publicActions,{point:P3(-17.68,9.05,zR+1.25),floor:zR,reach:1.9,enabled:room},
    panels,offset=>P3(-17.68,10.5+offset,zR+1.3),4.2,.7);
  for (const [m, arr] of parts){ const me = new THREE.Mesh(mergeGeometries(arr), m); me.receiveShadow = true; g.add(me); } }
/* The meeting levels' finishes, from the hotel's own photos of its ballrooms and pre-function spaces (Nov 2026): ring pendants of light
   down the foyers, dark textured wall panels with framed black-and-white art, sconces; in the ballrooms long slot lights across the
   ceiling and pilasters down the walls. (Which photo shows which room, and the spacing, are guesses.) */
function mqMeetDecor(g, P3raw, L){ let P3 = P3raw; const P3G = (a, b, z) => P3raw(...mqTG(a, b), z), P3Y = (a, b, z) => P3raw(...mqTY(a, b), z), parts = new Map(), R4 = Math.PI/4, add = (m, q) => (parts.get(m) || parts.set(m, []).get(m)).push(q.index ? q.toNonIndexed() : q);
  const ring = (m, a, b, z, r, t) => { const q = new THREE.TorusGeometry(r, t, 6, 36); q.rotateX(Math.PI/2); q.translate(...P3(a, b, z)); add(m, q); };
  const box = (m, a, b, z, la, lb, h, rot = 0) => { const q = new THREE.BoxGeometry(la, h, lb); q.rotateY(R4 + rot); q.translate(...P3(a, b, z + h/2)); add(m, q); };
  const panelTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#2c2a29'; c.fillRect(0, 0, w, h); const R = mulberry(12); for (let i = 0; i < 900; i++){ c.fillStyle = `rgba(${70 + R()*40},${66 + R()*36},${62 + R()*30},.6)`; c.fillRect(R()*w, R()*h, 2 + R()*5, 2 + R()*5); } }, true);
  const artTex = canvasTex(256, 192, (c, w, h) => { c.fillStyle = '#f3f1ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8e6e0'; c.fillRect(18, 18, w - 36, h - 36); c.strokeStyle = '#222'; const R = mulberry(5); for (let i = 0; i < 14; i++){ c.lineWidth = 1 + R()*5; c.beginPath(); c.moveTo(30 + R()*(w - 60), 30 + R()*(h - 60)); c.lineTo(30 + R()*(w - 60), 30 + R()*(h - 60)); c.stroke(); } }, false);
  const M = { ring: new THREE.MeshBasicMaterial({ color: 0xfff3d8 }), wire: std(0x222222, .4, .6), panel: new THREE.MeshStandardMaterial({ map: panelTex, roughness: .9 }), art: new THREE.MeshStandardMaterial({ map: artTex, roughness: .6 }), sconce: new THREE.MeshBasicMaterial({ color: 0xffe9c2 }), slot: new THREE.MeshBasicMaterial({ color: 0xfffaf0 }), pil: std(0xe4dccd, .8) };
  const near = (b, list) => list.some(v => Math.abs(b - v) < 3.2);
  // (the Golden Gate Prefunction, in its real place: ring pendants under its 10.5 ft ceiling, panels with art on its long east wall)
  P3 = P3raw; { const z = L.zG;   // (Dec 2026: the Golden Gate level's ring pendants are gone: visitor photos show lit coves and square downlights, in mqPlanDecor)
    for (const b of [-74.4, -65.6, -61.6, -49.6]){ box(M.panel, -25.44, b, z + .6, .04, 2.6, 2.1); box(M.art, -25.48, b, z + 1.2, .03, 1.1, .9); }
    for (let b = -220; b <= -181; b += 8){ ring(M.ring, -30.55, b, L.zY + 3.5, 1.1, .045); }   // (and down the Yerba Buena foyer's new length)
    // (the foyer's gardens-side wall west of the South Registration: the counters, passages and Nob Hill doors take the rest)
    for (const b of [-210.5, -203]){ box(M.panel, -24.79, b, L.zY + .9, .04, 3.2, 2.6); box(M.art, -24.83, b, L.zY + 1.5, .03, 1.3, 1); for (const d of [-2.1, 2.1]) box(M.sconce, -24.83, b + d, L.zY + 2.1, .1, .14, .45); } }
  for (const [z, b0, b1, skip] of [[L.zY, -68, -24, [-40, -66, -62.3, -57.65, -52]]]){ P3 = P3Y;
    for (let b = b0; b <= b1; b += 8){ ring(M.ring, -80.9, b, z + 3.5, 1.1, .045); const q = new THREE.CylinderGeometry(.006, .006, .95, 4); q.translate(...P3(-80.9, b, z + 4.0)); add(M.wire, q); }
    for (let b = b0 + 4; b <= b1; b += 12){ if (near(b, skip)) continue; box(M.panel, -86.66, b, z + .9, .04, 3.2, 2.6); box(M.art, -86.62, b, z + 1.5, .03, 1.3, 1);   // (the panel and its picture on the foyer's outer wall)
      for (const d of [-2.1, 2.1]) box(M.sconce, -86.62, b + d, z + 2.1, .1, .14, .45); } }
  // the ballrooms: slot lights at an angle across the ceiling, pilasters down the long walls
  for (const [a0, b0, a1, b1, z, c, T] of [[-74.8, -64.6, -30, -28.2, L.zY, 7.5, P3Y], [-73.1, -78, -32.07, -64.6, L.zY, 5.6, P3Y], [-74.8, 4, -39.4, 42.4, L.zG, 4.3, P3G], [-81.45, -197.5, -36.65, -171.9, L.zY, 7.47, P3raw], [-79.38, -209.55, -38.35, -197.5, L.zY, 5.64, P3raw]]){ P3 = T;
    for (let a = a0 + 3; a < a1 - 2; a += 4.5) for (let b = b0 + 2.5; b < b1 - 2; b += 6) box(M.slot, a, b, z + c - .06, .12, 3, .04, .5);
    for (let a = a0 + 4; a < a1 - 1; a += 6) for (const b of [b0 + .15, b1 - .15]) box(M.pil, a, b, z, .6, .3, c - .05); }
  for (const [m, arr] of parts) g.add(new THREE.Mesh(mergeGeometries(arr), m)); }
/* What Marriott's 2021 floor plans add on the meeting levels (Dec 2026): the Golden Gate columns, the restrooms on both levels, the South and
   North Registration counters, the Assembly halls' salon doors and lights, the Yerba Buena elevator, the loading dock's doors and the stair exit
   at the Howard Street end. (How the restrooms, counters and doors look is a guess: the plans show only where they are.) */
function mqPlanDecor(g, P3, L){ const zG = L.zG, zY = L.zY, gg = L.levels[1], yb = L.levels[2], R4 = Math.PI/4, parts = new Map(), signs = [];
  const add = (m, q) => (parts.get(m) || parts.set(m, []).get(m)).push(q.index ? q.toNonIndexed() : q), box = (m, a, b, z, la, lb, h) => { const q = new THREE.BoxGeometry(la, h, lb); q.rotateY(R4); q.translate(...P3(a, b, z + h/2)); add(m, q); };
  const ring = (m, a, b, z, r) => { const q = new THREE.TorusGeometry(r, .04, 6, 32); q.rotateX(Math.PI/2); q.translate(...P3(a, b, z)); add(m, q); };
  const M = { col: std(0xe4dccd, .8), counter: std(0xe9e4da, .5), top: std(0x3a3532, .35), back: std(0x4a3a2e, .6), porc: std(0xf7f7f5, .2), vanity: std(0xd9d4cc, .3), part: std(0x8d8780, .45, .2), mirror: std(0xcfd8dc, .05, .9),
    steel: std(0xb8bcc0, .35, .8), frame: std(0x6b5a44, .5, .5), dock: std(0x8a8e93, .5, .4), bar: std(0x2a2a2a, .4, .6), ring: new THREE.MeshBasicMaterial({ color: 0xfff3d8 }), btn: new THREE.MeshBasicMaterial({ color: 0xffe2a8 }) };
  // the Golden Gate columns, each up to its room's ceiling: cream, a stainless strip down each corner and a dark metal base (visitor photos, Dec 2026)
  M.col = std(0xe7dfd0, .6); M.trim = std(0xa9a49c, .3, .8); M.base = std(0x4d4b4a, .4, .6);
  for (const [a, b, ha, hb] of MQ_GG_COLS){ const q = gg.rects.find(r => !r.d && mqIn(r, a, b)), h = q ? q.c : 3.2; box(M.base, a, b, zG, ha*2 + .03, hb*2 + .03, .12); box(M.col, a, b, zG + .12, ha*2, hb*2, h - .12);
    for (const sa of [-1, 1]) for (const sb of [-1, 1]) box(M.trim, a + sa*ha, b + sb*hb, zG + .12, .04, .04, h - .12); }
  // a strip along a wall: ax 'a' (the wall is at a = v, running along b) or 'b' (at b = v); s: which way is into the room; f0..f1 along the wall
  const strip = (m, z, ax, v, s, f0, f1, d, z0, h) => ax === 'a' ? box(m, v + s*d/2, (f0 + f1)/2, z + z0, d, f1 - f0, h) : box(m, (f0 + f1)/2, v + s*d/2, z + z0, f1 - f0, d, h);
  const blk = (V, ax, v, s, f0, f1, d) => { const p0 = Math.min(v, v + s*d), p1 = Math.max(v, v + s*d); V.blocks.push(ax === 'a' ? [p0, f0, p1, f1] : [f0, p0, f1, p1]); };
  // a restroom: the vanity with basins and a mirror along one wall, a row of stalls along another, urinals in the men's ([ax, v, s, from, to] each)
  const wc = (V, z, van, st, uri) => {
    { const [ax, v, s, f0, f1] = van; strip(M.part, z, ax, v, s, f0, f1, .5, 0, .8); strip(M.vanity, z, ax, v, s, f0, f1, .56, .8, .06); strip(M.mirror, z, ax, v, s, f0, f1, .03, 1.05, 1); blk(V, ax, v, s, f0, f1, .6);
      for (let f = f0 + .5; f < f1 - .3; f += .8) strip(M.porc, z, ax, v + s*.12, s, f - .2, f + .2, .3, .8, .08); }
    { const [ax, v, s, f0, f1] = st, n = Math.max(1, Math.floor((f1 - f0)/.95)), w = (f1 - f0)/n;
      for (let k = 0; k <= n; k++){ const f = f0 + k*w; strip(M.part, z, ax, v, s, f - .015, f + .015, 1.5, .3, 1.8); }   // (the dividers)
      for (let k = 0; k < n; k++){ const f = f0 + k*w; strip(M.part, z, ax, v + s*1.47, s, f + .06, f + w - .06, .03, .3, 1.8); }   // (their doors)
      blk(V, ax, v, s, f0, f1, 1.55); }
    if (uri){ const [ax, v, s, list] = uri; for (const f of list){ strip(M.porc, z, ax, v, s, f - .2, f + .2, .35, .45, .65); strip(M.part, z, ax, v, s, f + .38, f + .41, .6, .3, 1.2); blk(V, ax, v, s, f - .25, f + .25, .4); } } };
  // the Golden Gate restrooms past Laurel: the vestibule's two doors, men's then women's
  wc(gg, zG, ['a', -29.3, 1, -40.2, -36.6], ['b', -33.7, -1, -29.1, -25.05], ['a', -24.85, -1, [-40.1, -39.2, -38.3]]);
  wc(gg, zG, ['a', -20.67, -1, -40.4, -36.8], ['b', -33.7, -1, -24.35, -20.87]);
  signs.push({ t: 'Men', a: -27.4, b: -41.43, z: zG + 2.5, da: 0, db: -1, w: 1 }, { t: 'Women', a: -22.6, b: -41.43, z: zG + 2.5, da: 0, db: -1, w: 1.1 }, { t: 'Restrooms', a: -27.35, b: -46.75, z: zG + 2.6, da: 0, db: -1, w: 2 });
  // the Yerba Buena level: each registration counter in front of its dark backdrop; the restrooms behind it, down the passages at its ends
  for (const W of MQ_YB_WC){ const [c0, c1] = W.c, [l0, l1, m0, m1, w0, w1, r0, r1] = W.b, mid = (c0 + c1)/2, len = c1 - c0;
    box(M.counter, -25.3, mid, zY, .7, len, 1.05); box(M.top, -25.32, mid, zY + 1.05, .8, len + .06, .04); box(M.back, -24.79, mid, zY + .9, .04, len, 1.6);
    if (W.nm === 'South') signs.push({ t: 'South Registration A · B', a: -24.85, b: mid, z: zY + 2.6, da: -1, db: 0, w: 5 });
    for (const b of W.nm === 'South' ? [(l0 + l1)/2, (r0 + r1)/2] : [(l0 + l1)/2]) signs.push({ t: 'Restrooms', a: -24.8, b, z: zY + 2.75, da: -1, db: 0, w: 2.2 });   // (the North's other one is already up)
    wc(yb, zY, ['a', -20.74, 1, m0 + .6, m0 + 3.8], ['a', -13.85, -1, m0 + .3, m1 - .3], ['b', m1, -1, [-19.2, -18.3, -17.4]]);
    wc(yb, zY, ['a', -20.74, 1, w0 + .4, w0 + 3.6], ['a', -13.85, -1, w0 + .3, w1 - .3]);
    signs.push({ t: 'Men', a: -18.5, b: l1 - .03, z: zY + 2.5, da: 0, db: -1, w: 1 }, { t: 'Women', a: -18.5, b: r0 + .03, z: zY + 2.5, da: 0, db: 1, w: 1.1 }); }
  // the Assembly halls: ring lights down the middle, each salon's name over its door
  for (let a = -77; a < -37; a += 7.6) for (const b of [-212.22, -119.5]) ring(M.ring, a, b, zY + 3.45, .6);
  MQ_YB_DOORS.w.forEach((a, k) => signs.push({ t: `Salon ${15 - k}`, a, b: -209.9, z: zY + 2.6, da: 0, db: -1, w: 1.6 }));
  MQ_YB_DOORS.e.forEach((a, k) => signs.push({ t: `Salon ${k + 1}`, a, b: -121.75, z: zY + 2.6, da: 0, db: 1, w: 1.6 }));
  // the elevator past the escalator, steel doors in a bronze frame; the loading dock's steel doors at the service corridor's end; the stair exit
  box(M.frame, -23.05, -117.23, zY, 1.5, .06, 2.55); for (const d of [-.28, .28]) box(M.steel, -23.05 + d, -117.27, zY, .54, .03, 2.25); box(M.btn, -22.1, -117.27, zY + 1.05, .08, .02, .14);
  signs.push({ t: 'Elevator', a: -23.05, b: -117.3, z: zY + 2.75, da: 0, db: -1, w: 1.4 });
  for (const [a, b, s] of [[-84.45, -214.56, 1], [-83.35, -214.56, 1], [-219.9, -36.31, 0], [-218.8, -36.31, 0]]){ if (s){ box(M.dock, a, b, zY, 1.06, .04, 2.3); box(M.bar, a, b + .05, zY + 1, .9, .03, .06); } else { box(M.dock, b, a, zY, .04, 1.06, 2.3); box(M.bar, b + .05, a, zY + 1, .03, .9, .06); } }
  signs.push({ t: 'Howard Street Loading Dock', a: -83.9, b: -214.5, z: zY + 2.75, da: 0, db: 1, w: 3.2, bg: '#444', fg: '#ddd' }, { t: 'EXIT', a: -36.27, b: -219.35, z: zY + 2.6, da: 1, db: 0, w: 1, bg: '#1b1b1b', fg: '#ff4a3d' });
  // ---- the Golden Gate level as in visitor photos (Dec 2026) ----
  const texOf = (w0, draw) => new THREE.MeshStandardMaterial({ map: canvasTex(w0, w0, draw, true), roughness: .6 });
  M.reliefW = texOf(256, (c, w, h) => { c.fillStyle = '#ecebe7'; c.fillRect(0, 0, w, h); const R = mulberry(5); for (let i = 0; i < 220; i++){ const x = R()*w, y = R()*h, l = 14 + R()*46; c.fillStyle = '#ffffff'; c.fillRect(x, y, 3, l); c.fillStyle = '#c4c0b8'; c.fillRect(x + 3, y + 2, 2, l); } });   // (the white panels with raised bars by the ballroom doors)
  M.woodTile = texOf(256, (c, w, h) => { c.fillStyle = '#6a5446'; c.fillRect(0, 0, w, h); const R = mulberry(13); for (let i = 0; i < 160; i++){ c.fillStyle = R() < .5 ? 'rgba(40,28,20,.35)' : 'rgba(150,120,98,.3)'; c.fillRect(R()*w, 0, 1 + R()*3, h); } c.fillStyle = 'rgba(25,18,14,.8)'; c.fillRect(0, 0, w, 3); c.fillRect(0, 0, 3, h); });   // (the wood-look tile down the stair's sides)
  M.reliefW.emissive = new THREE.Color(0xffffff); M.reliefW.emissiveMap = M.reliefW.map; M.reliefW.emissiveIntensity = .22;
  M.soffit = std(0xf3f1ec, .7); M.coveL = new THREE.MeshBasicMaterial({ color: 0xfff1d8 }); M.doorWood = std(0x4e3526, .55); M.frost = new THREE.MeshStandardMaterial({ color: 0xe4ecef, roughness: .3, transparent: true, opacity: .78 }); M.steel2 = std(0xc4c8cc, .25, .9);
  M.banq = std(0x3b3540, .9); M.otto = std(0x5c3a63, .85); M.hiTop = std(0x3a3836, .5, .3); M.hiLeg = std(0x8d8a86, .35, .7); M.stool = std(0x4a4b50, .85); M.bezel = std(0x111214, .4, .3);
  // white beams over the column lines with a lit cove down each side of them (the Prefunction's ceiling)
  for (const [a, bA, bB] of [[-45.5, -70.5, -47.2], [-50, -76.4, -27.5]]){ box(M.soffit, a, (bA + bB)/2, zG + 2.9, .95, bB - bA, .3); for (const s of [-1, 1]) box(M.coveL, a + s*.52, (bA + bB)/2, zG + 3.15, .06, bB - bA, .03); }
  // the ballroom doors along the Prefunction: dark wood frames, both leaves open flat to the wall, frosted glass and a steel push bar on each
  // a pair of doors in a wall: dark wood jambs and head, both leaves swung open square into the room behind (two frosted panels and a steel lever each)
  //   ax 'a': the wall runs along b at a = w0..w1 (into: which way the leaves open), the opening f0..f1 along b; ax 'b': the other way round
  const doorPair = (ax, w0, w1, f0, f1, into, z = zG) => { const P = (u, v) => ax === 'a' ? [u, v] : [v, u], bx = (m, u, v, zz, lu, lv, h) => { const [a, b] = P(u, v), [la, lb] = ax === 'a' ? [lu, lv] : [lv, lu]; box(m, a, b, zz, la, lb, h); };
    const wm = (w0 + w1)/2, tw = w1 - w0 + .1, face = into > 0 ? w1 : w0, L = Math.min(1.2, (f1 - f0)/2 - .05);
    for (const f of [f0 - .07, f1 + .07]) bx(M.doorWood, wm, f, z, tw, .14, 2.45); bx(M.doorWood, wm, (f0 + f1)/2, z + 2.38, tw, f1 - f0 + .28, .24);
    for (const f of [f0 + .03, f1 - .03]){ const c = face + into*L/2; bx(M.doorWood, c, f, z, L, .05, 2.3); for (const [z0, h] of [[1.05, 1.0], [.3, .6]]) bx(M.frost, c, f, z + z0, L - .2, .07, h); bx(M.steel2, face + into*(L - .12), f, z + 1, .05, .1, .14); } };
  // the ballrooms' doors along the Prefunction (as the plan's door marks have them: A's west of the A/B partition, B's east of it, C's), opening out
  for (const [b0, b1] of [[-65.8, -61.7], [-60.3, -56.4], [-41.5, -39.6], [-32, -30]]) doorPair('a', -51.9, -51.6, b0, b1, 1);
  for (const [b, wd] of [[-54.6, 1.4], [-50.5, 1.4], [-46.4, 1.4]]) box(M.reliefW, -51.57, b, zG, .04, wd, 2.95);   // (white panels with raised bars on the wall between)
  // the small rooms' doors, opening in, and a big ring light in each (a visitor's photo of one, Dec 2026; which rooms have the ring is a guess)
  doorPair('b', -51.1, -50.8, -35, -32.5, -1); doorPair('b', -77, -76.7, -48.6, -46.6, -1); doorPair('b', -77, -76.7, -29, -27, -1); doorPair('a', -25.4, -25.1, -57, -55, 1); doorPair('a', -25.4, -25.1, -71, -69, 1);
  for (const [a, b, c] of [[-33.7, -56.6, 3.05], [-48.15, -80.9, 3.05], [-25.5, -79.25, 3.05], [-22.55, -55.95, 3.05], [-22.55, -69.8, 2.8]]){ ring(M.coveL, a, b, zG + c - .55, .8); box(M.hiLeg, a, b, zG + c - .55, .03, .03, .55); }
  // the banquette with purple cube ottomans in the narrow end, between the two elevator halls
  { const b0 = -39.6, b1 = -33.6, a = -47.35; box(M.banq, a, (b0 + b1)/2, zG, .7, b1 - b0, .45); box(M.banq, -47.07, (b0 + b1)/2, zG + .45, .14, b1 - b0, .5); gg.blocks.push([-47.7, b0, -47, b1]);
    const [x, , z] = P3(a - .05, (b0 + b1)/2, 0), [x2, , z2] = P3(a - 1, (b0 + b1)/2, 0), [x3, , z3] = P3(a, b1, 0), d = Math.hypot(x2 - x, z2 - z) || 1, e = Math.hypot(x3 - x, z3 - z) || 1;
    addSeat(x, z, { y: zG + .47, f: [(x2 - x)/d, (z2 - z)/d], a: [(x3 - x)/e, (z3 - z)/e], len: b1 - b0 - .4 });
    for (const b of [-38.6, -36.6, -34.6]){ box(M.otto, -48.5, b, zG, .46, .46, .44); gg.blocks.push([-48.75, b - .25, -48.25, b + .25]); } }
  // high-top tables with stools along the back hall, the art on the other wall
  for (const b of [-60.6, -58.2, -55.8, -53.4]){ box(M.hiTop, -28.95, b, zG + 1.02, .7, 1.6, .05); for (const sb of [-.72, .72]) for (const sa of [-.3, .3]) box(M.hiLeg, -28.95 + sa, b + sb, zG, .04, .04, 1.02); gg.blocks.push([-29.3, b - .82, -28.6, b + .82]);
    for (const sb of [-.4, .4]){ box(M.stool, -28.3, b + sb, zG + .72, .42, .42, .08); box(M.stool, -28.07, b + sb, zG + .8, .06, .42, .4); for (const k of [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]]) box(M.hiLeg, -28.3 + k[0], b + sb + k[1], zG, .03, .03, .72); } }
  // the stairs from the lobby: wood-look tile up both sides of the opening, and over its foot the white soffit with the welcome screen
  { const zL = L.zL, lob = L.levels[0], z0 = zG + 3.2, z1 = zL + 4.2, n = Math.round((z1 - z0)/1.1), hz = (z1 - z0)/n, B0 = -72.4, B1 = -63.6;
    for (const aw of [-38.13, -29.27]) for (let b = B0; b < B1 - .05; b += 1.1) for (let k = 0; k < n; k++) box(M.woodTile, aw, Math.min(b + .55, B1 - .55), z0 + k*hz, .05, 1.1, hz);
    lob.blocks.push([-38.3, B0, -37.95, B1], [-29.45, B0, -29.1, B1]);
    box(M.soffit, -33.7, (B0 + B1)/2, zL + 4.2, 8.8, B1 - B0, .06); for (let b = B0 + 1.1; b < B1 - .5; b += 2.2) for (const a of [-36.3, -31.1]) box(M.coveL, a, b, zL + 4.18, .18, .18, .02);   // (the ceiling over the opening, with its downlights)
    box(M.soffit, -33.7, B0 - .4, zL + 1.2, 8.8, .8, 3); box(M.soffit, -33.7, B0 - .25, zL - 1.1, 8.8, .5, 2.3); lob.blocks.push([-38.1, B0 - .8, -29.3, B0]);
    box(M.bezel, -33.7, B0 + .02, zL + 2.1, 5.1, .04, .95);
    signs.push({ t: 'WELCOME TO THE', sub: 'SAN FRANCISCO MARRIOTT MARQUIS', a: -33.7, b: B0 + .06, z: zL + 2.58, da: 0, db: 1, w: 4.9, bg: '#0d1b33', fg: '#63e0ff' }); }
  for (const [m, arr] of parts){ const me = new THREE.Mesh(mergeGeometries(arr), m); me.receiveShadow = true; g.add(me); }
  return signs; }
/* The Golden Gate level (clean hotel event setup: lounge groups and bars in B, without temporary conference banners). */
function mqGGDecor(g, P3, L){ const em = (c, k = .3) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: .8 }); m.emissive = new THREE.Color(c).multiplyScalar(k); return m; }, zG = L.zG, gg = L.levels[1], parts = new Map(), R4 = Math.PI/4, add = (m, q) => (parts.get(m) || parts.set(m, []).get(m)).push(q.index ? q.toNonIndexed() : q), signs = [];
  const box = (m, a, b, z, la, lb, h) => { const q = new THREE.BoxGeometry(la, h, lb); q.rotateY(R4); q.translate(...P3(a, b, z + h/2)); add(m, q); };
  const dirOf = (a, b, ta, tb) => { const [x0, , z0] = P3(a, b, 0), [x1, , z1] = P3(ta, tb, 0), d = Math.hypot(x1 - x0, z1 - z0) || 1; return [(x1 - x0)/d, (z1 - z0)/d]; };
  const M = { top: std(0xf6f6f2, .4), bar: em(0x2a2522, .2), wood: std(0x6b4a33, .6), sofa: std(0x6f7277, .9) };
  for (const [a, b] of [[-44, 9], [-44, 17]]){ box(M.sofa, a, b, zG, .9, 2.2, .45); box(M.sofa, a + .4, b, zG + .45, .2, 2.2, .45); box(M.wood, a - 1.2, b, zG, .7, 1.2, .42); const [x, , z] = P3(a - .05, b, 0); addSeat(x, z, { y: zG + .47, f: dirOf(a, b, a - 2, b), a: dirOf(a, b, a, b + 1), len: 2 }); gg.blocks.push([a - .45, b - 1.1, a + .5, b + 1.1]); }
  for (const [m, arr] of parts){ const me = new THREE.Mesh(mergeGeometries(arr), m); me.receiveShadow = true; g.add(me); }
  return signs; }
// The hotel's own Golden Gate Registration A and B counters + guest elevator lobbies on B2
function mqRegDecor(g, P3, L){ const zG = L.zG, gg = L.levels[1], R4 = Math.PI/4, parts = new Map(), signs = [];
  const add = (m, q) => (parts.get(m) || parts.set(m, []).get(m)).push(q.index ? q.toNonIndexed() : q), box = (m, a, b, z, la, lb, h) => { const q = new THREE.BoxGeometry(la, h, lb); q.rotateY(R4); q.translate(...P3(a, b, z + h/2)); add(m, q); };
  const M = { wood: std(0x3e2c21, .5), stone: std(0xb9b2a8, .3) };
  // the hotel's own counters, Golden Gate Registration A and B, where the B2 plan has them beside the stairs (dark wood in the photos)
  for (const [b0, b1] of [[-68.6, -61.1], [-58.4, -50.9]]){ box(M.wood, -40.65, (b0 + b1)/2, zG, .8, b1 - b0, 1.05); box(M.stone, -40.65, (b0 + b1)/2, zG + 1.05, .9, b1 - b0 + .06, .04); gg.blocks.push([-41.1, b0, -40.2, b1]); }
  // the guest elevators (Marriott's B2 plan: two lobbies between three banks of cabs): brushed steel doors in bronze frames, a call button by each pair
  { const steel = std(0xb8bcc0, .35, .8), frame = std(0x6b5a44, .5, .5), btn = new THREE.MeshBasicMaterial({ color: 0xffe2a8 });
    for (const z of [zG]) for (const [bw, s] of [[-42.6, 1], [-40.3, -1], [-33.1, 1], [-30.3, -1]]) for (const a of [-45.6, -42.7, -39.8]){   // (the lobby's are drawn with the lobby, where Google's indoor map puts its cores)
      add(frame, (() => { const q = new THREE.BoxGeometry(1.5, 2.55, .06); q.rotateY(R4); q.translate(...P3(a, bw + s*.03, z + 1.275)); return q; })());
      box(steel, a - .28, bw + s*.07, z, .54, .03, 2.25); box(steel, a + .28, bw + s*.07, z, .54, .03, 2.25); box(btn, a + .95, bw + s*.07, z + 1.05, .08, .02, .14); } }
  for (const [m, arr] of parts){ const me = new THREE.Mesh(mergeGeometries(arr), m); me.receiveShadow = true; g.add(me); }
  return signs; }
/* The Atrium and the grand staircase, as in the hotel's photos (2026): five stories of cream balconies round a big room under the glass
   roof, dark lanterns on the piers between them, a gray, brown and orange chevron carpet; gray sectional sofas and pink accent chairs in
   groups behind dark perforated screens, long white work tables with orange chairs, little round white tables. The staircase comes up
   between paneled sides of pale wood with brass rails. (Where each group sits and the balcony heights are guesses from the photos.) */
function mqAtriumDecor(g, P3, L){ const zA = L.zA, zL = L.zL, atr = L.levels[5], parts = new Map(), R4 = Math.PI/4, signs = [], add = (m, q) => (parts.get(m) || parts.set(m, []).get(m)).push(q.index ? q.toNonIndexed() : q);
  const box = (m, a, b, z, la, lb, h) => { const q = new THREE.BoxGeometry(la, h, lb); q.rotateY(R4); q.translate(...P3(a, b, z + h/2)); add(m, q); };
  const cyl = (m, a, b, z, r, h, r2 = r, n = 14) => { const q = new THREE.CylinderGeometry(r2, r, h, n); q.translate(...P3(a, b, z + h/2)); add(m, q); };
  const dirOf = (a, b, ta, tb) => { const [x0, , z0] = P3(a, b, 0), [x1, , z1] = P3(ta, tb, 0), d = Math.hypot(x1 - x0, z1 - z0) || 1; return [(x1 - x0)/d, (z1 - z0)/d]; };
  const seat = (a, b, y, ta, tb, la = 0, lb = 0, len = 0) => { const [x, , z] = P3(a, b, 0); addSeat(x, z, { y, f: dirOf(a, b, ta, tb), a: len ? dirOf(a, b, a + la, b + lb) : null, len }); };
  const lat = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c9a57a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a6a48'; c.lineWidth = 5; for (let k = -h; k < w; k += 32){ c.beginPath(); c.moveTo(k, 0); c.lineTo(k + h, h); c.stroke(); c.beginPath(); c.moveTo(k + h, 0); c.lineTo(k, h); c.stroke(); } }, true);
  const scr = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#4a4c50'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2b2e'; for (let y = 6; y < h; y += 12) for (let x = 6 + (y % 24 ? 6 : 0); x < w; x += 12) c.fillRect(x, y, 5, 5); }, true);
  const M = { cream: std(0xe8e1d2, .7), creamD: new THREE.MeshStandardMaterial({ color: 0xe8e1d2, roughness: .8, side: THREE.DoubleSide }), glass: std(0x3b4652, .25, .4), lantern: std(0x2a2826, .6, .3), glow: new THREE.MeshBasicMaterial({ color: 0xfff0cf }), wood: new THREE.MeshStandardMaterial({ map: lat, roughness: .7 }), stone: std(0xdcd6ca, .5), brass: std(0xc9a24a, .3, .8),
    sofa: std(0x9a9c9f, .9), pink: std(0xc2285e, .75), orange: std(0xe2581f, .7), white: std(0xf1f0ec, .4), screen: new THREE.MeshStandardMaterial({ map: scr, roughness: .8, side: THREE.DoubleSide }), black: std(0x1d1d1f, .5, .3) };
  // the balconies: three tiers round the south, east and west walls, each a cream parapet with the dark glass of the corridor behind; lanterns on the piers
  const A0 = -81.2, A1 = -58.5, B0 = -64.5, B1 = -40;   // (Nov 30: Marriott's second-level plan, 75 ft across)
  for (const z of [4.4, 7.8, 11.2]){ for (const [a, b, la, lb] of [[(A0 + A1)/2, B0 + .45, A1 - A0, .9], [A0 + .45, (B0 + B1)/2, .9, B1 - B0], [A1 - .45, (B0 + B1)/2, .9, B1 - B0]]){ box(M.cream, a, b, zA + z, la, lb, 1.15); box(M.glass, a + (la < 1 ? Math.sign(a - (A0 + A1)/2)*.4 : 0), b + (lb < 1 ? -.4 : 0), zA + z + 1.15, la < 1 ? .05 : la, lb < 1 ? .05 : lb, 2.1); }
    for (let a = A0 + 3; a < A1 - 1; a += 4){ box(M.cream, a, B0 + .5, zA + z - 1.2, .5, 1, 1.2); cyl(M.lantern, a, B0 + 1.15, zA + z - .5, .14, .4, .26, 8); cyl(M.glow, a, B0 + 1.15, zA + z - .58, .12, .06, .12, 8); }
    for (let b = B0 + 3; b < B1 - 1; b += 4) for (const a of [A0 + .5, A1 - .5]){ box(M.cream, a, b, zA + z - 1.2, 1, .5, 1.2); cyl(M.lantern, a + Math.sign((A0 + A1)/2 - a)*.65, b, zA + z - .5, .14, .4, .26, 8); cyl(M.glow, a + Math.sign((A0 + A1)/2 - a)*.65, b, zA + z - .58, .12, .06, .12, 8); } }
  // (the grand staircase comes up through the floor here: drawn with the lobby, mqLobbyDecor)

  // furniture: lounge groups behind screens, long work tables with orange chairs, round white side tables (sittable)
  const sofa = (a, b, len, ta, tb) => { const alongA = Math.abs(ta - a) < Math.abs(tb - b); box(M.sofa, a, b, zA, alongA ? len : .9, alongA ? .9 : len, .42); const ba = alongA ? a : a - Math.sign(ta - a)*.35, bb = alongA ? b - Math.sign(tb - b)*.35 : b; box(M.sofa, ba, bb, zA + .42, alongA ? len : .2, alongA ? .2 : len, .4);
    seat(a, b, zA + .45, ta, tb, alongA ? 1 : 0, alongA ? 0 : 1, len - .3); atr.blocks.push([a - (alongA ? len/2 : .45), b - (alongA ? .45 : len/2), a + (alongA ? len/2 : .45), b + (alongA ? .45 : len/2)]); };
  const pinkChair = (a, b, ta, tb) => { box(M.pink, a, b, zA, .8, .8, .45); const [da, db] = [a - ta, b - tb], d = Math.hypot(da, db) || 1; box(M.pink, a + da/d*.34, b + db/d*.34, zA + .45, Math.abs(db) > Math.abs(da) ? .8 : .14, Math.abs(db) > Math.abs(da) ? .14 : .8, .55); seat(a, b, zA + .47, ta, tb); };
  const screen = (a, b, la, lb) => { box(M.screen, a, b, zA, la, lb, 1.9); atr.blocks.push([a - la/2 - .05, b - lb/2 - .05, a + la/2 + .05, b + lb/2 + .05]); };
  for (const [a, b] of [[-77.5, -61], [-68.5, -61], [-77.5, -44], [-77.5, -52.5]]){ sofa(a, b - 1.4, 3, a, b); sofa(a - 1.9, b, 2.2, a, b); pinkChair(a + 1.6, b + .9, a, b); cyl(M.white, a, b, zA, .35, .45, .38); screen(a, b + 2.4, 3.8, .06); }
  for (const [a, b] of [[-73, -53.5], [-73, -57.5]]){ box(M.white, a, b, zA, 5, 1, .75); atr.blocks.push([a - 2.5, b - .5, a + 2.5, b + .5]); for (let k = -2; k <= 2; k++) for (const s2 of [-1, 1]){ const ca = a + k*1.05, cb = b + s2*.85; cyl(M.black, ca, cb, zA, .03, .45); box(M.orange, ca, cb, zA + .45, .44, .44, .06); box(M.orange, ca, cb + s2*.2, zA + .5, .44, .05, .42); seat(ca, cb, zA + .48, ca, b); } }
  for (const [a, b] of [[-79.6, -51.5], [-66.3, -56.5], [-61.2, -60]]){ cyl(M.white, a, b, zA, .32, .5, .32); pinkChair(a + .9, b, a, b); pinkChair(a - .9, b, a, b); }
  signs.push({ t: 'SoMa · M Club Lounge  →', a: -72.5, b: -40.05, z: zA + 3, da: 0, db: -1, w: 3.6, bg: '#2a2622', fg: '#efe6d2' },
    { t: 'Elevators', sub: 'Lobby · Guest Rooms', a: -49.6, b: -37.5, z: zA + 2.45, da: -1, db: 0, w: 2.4, bg: '#2a2622', fg: '#efe6d2' }, { t: 'Foothill A · B', a: -50.9, b: -36.2, z: zA + 2.6, da: -1, db: 0, w: 2.6, bg: '#2a2622', fg: '#efe6d2' },
    { t: 'Foothill G · H  →', a: -72.5, b: -64.45, z: zA + 2.6, da: 0, db: 1, w: 3, bg: '#2a2622', fg: '#efe6d2' }, { t: 'Foothill D · E · F', a: -81.15, b: -52, z: zA + 2.6, da: 1, db: 0, w: 3, bg: '#2a2622', fg: '#efe6d2' },
    ...[['Foothill C', -55.32, -65, -1, 0], ['M Club Lounge', -61, -36.72, 0, -1], ['SoMa', -75, -36.72, 0, -1], ['Foothill H', -63, -75.58, 0, 1], ['Foothill G2', -71, -75.58, 0, 1], ['Foothill G1', -79, -75.58, 0, 1], ['Foothill D', -83.98, -46, 1, 0], ['Foothill E', -83.98, -58, 1, 0], ['Foothill F', -83.98, -70, 1, 0], ['Foothill A', -38.69, -26.35, -1, 0], ['Foothill B', -43.5, -25.69, 0, -1], ['Foothill J', -44, -77.98, 0, 1], ['Foothill I', -54, -77.98, 0, 1]].map(([t, a, b, da, db]) => ({ t, a, b, z: zA + 2.6, da, db, w: 2, bg: '#2a2622', fg: '#efe6d2' })));
  for (const [m, arr] of parts){ const me = new THREE.Mesh(mergeGeometries(arr), m); me.receiveShadow = true; g.add(me); }
  return signs; }
/* B55 Craft House & Kitchen and the Mission Street Pantry, as in the hotel's photos (2026). B55: a long bar in front of backlit shelves of
   bottles with TVs over it, globe-cluster chandeliers, high-top tables with copper metal stools, a long communal table with green chairs,
   dark wood floor. The Pantry: a white front with its lit name over the door, white lattice panels and a green mosaic column; inside, gray
   metal tables of snacks, glass pastry cases, the coffee counter, a wall of drinks fridges and black pendant lamps; out front a seating court
   of wood tables with wire chairs and a long counter with green stools. (The rooms' places in the hotel and their layouts are guesses.) */
function mqDiningDecor(g, P3, L){ const zL = L.zL, lob = L.levels[0], parts = new Map(), R4 = Math.PI/4, signs = [], add = (m, q) => (parts.get(m) || parts.set(m, []).get(m)).push(q.index ? q.toNonIndexed() : q);
  const box = (m, a, b, z, la, lb, h, th = 0) => { const q = new THREE.BoxGeometry(la, h, lb); q.rotateY(R4 + th); q.translate(...P3(a, b, z + h/2)); add(m, q); };
  const cyl = (m, a, b, z, r, h, r2 = r, n = 12) => { const q = new THREE.CylinderGeometry(r2, r, h, n); q.translate(...P3(a, b, z + h/2)); add(m, q); };
  const ball = (m, a, b, z, r) => { const q = new THREE.SphereGeometry(r, 10, 8); q.translate(...P3(a, b, z)); add(m, q); };
  const dirOf = (a, b, ta, tb) => { const [x0, , z0] = P3(a, b, 0), [x1, , z1] = P3(ta, tb, 0), d = Math.hypot(x1 - x0, z1 - z0) || 1; return [(x1 - x0)/d, (z1 - z0)/d]; };
  const seat = (a, b, y, ta, tb) => { const [x, , z] = P3(a, b, 0); addSeat(x, z, { y, f: dirOf(a, b, ta, tb) }); };
  const M = { dark: std(0x2b211b, .5), wood: std(0x6b4a33, .55), top: std(0xd8d2c6, .3), glow: new THREE.MeshBasicMaterial({ color: 0xfff1d0 }), shelfGlow: new THREE.MeshBasicMaterial({ color: 0xbfe6de }), bottle: new THREE.MeshBasicMaterial({ color: 0xc98a3a }),
    tv: std(0x111214, .3, .3), field: new THREE.MeshBasicMaterial({ color: 0x2f7d3b }), copper: std(0xb07a4f, .35, .75), green: std(0x1f4d3a, .7), black: std(0x18191b, .5, .3), white: std(0xf3f2ee, .5), gray: std(0x7d8085, .4, .5),
    case: new THREE.MeshStandardMaterial({ color: 0xcfe3ea, transparent: true, opacity: .3, roughness: .05, metalness: .2 }), pastry: std(0xd99a4e, .7), fridge: new THREE.MeshBasicMaterial({ color: 0xe9f3ff }), mosaic: std(0x4f9a52, .5), lime: std(0x8fc73e, .6), lattice: std(0xf6f6f2, .5) };
  // ---- B55 ----
  box(M.dark, -76.5, -1.25, zL, .75, 12.5, 1.05); box(M.top, -76.5, -1.25, zL + 1.05, .9, 12.7, .05); lob.blocks.push([-77, -7.6, -76, 5.1]);   // (the bar)
  for (const z of [1.1, 1.75, 2.4]){ box(M.shelfGlow, -73.15, -1.25, zL + z - .05, .08, 12.4, .5); for (let b = -7.2; b <= 4.7; b += .34) cyl(M.bottle, -73.4, b + ((z*9) % .2), zL + z, .045, .3, .03, 6); }
  for (const b of [-5, -1.25, 2.5]){ box(M.tv, -73.2, b, zL + 3, .1, 2, 1.1); box(M.field, -73.27, b, zL + 3.06, .02, 1.85, .98); }
  for (let b = -7; b <= 4.6; b += 1.05){ cyl(M.copper, -77.4, b, zL, .03, .74); cyl(M.copper, -77.4, b, zL + .74, .19, .05); seat(-77.4, b, zL + .78, -76.5, b); }
  for (const a of [-88.6, -85]) for (let b = -7.6; b <= 6; b += 3.4){ cyl(M.dark, a, b, zL, .05, 1.02); cyl(M.dark, a, b, zL + 1.02, .42, .04); lob.blocks.push([a - .42, b - .42, a + .42, b + .42]);
    for (const [da, db] of [[-.75, 0], [.75, 0], [0, -.75], [0, .75]]){ cyl(M.copper, a + da, b + db, zL, .03, .7); cyl(M.copper, a + da, b + db, zL + .7, .18, .05); seat(a + da, b + db, zL + .74, a, b); } }
  box(M.wood, -81, -2, zL, 1.1, 10, .76); lob.blocks.push([-81.55, -7, -80.45, 3]); for (let b = -6.3; b <= 2.4; b += .96) for (const s2 of [-1, 1]){ const ca = -81 + s2*.85; box(M.green, ca, b, zL, .45, .45, .46); box(M.green, ca + s2*.2, b, zL + .46, .05, .45, .44); seat(ca, b, zL + .48, -81, b); }
  for (const [a, b] of [[-86.8, -3], [-81, -1], [-86.8, 4]]){ cyl(M.black, a, b, zL + 3.2, .01, 1, .01, 4); for (let k = 0; k < 9; k++){ const t = k*2.4, r = .25 + (k % 3)*.18; ball(M.glow, a + Math.cos(t)*r, b + Math.sin(t)*r, zL + 3.05 - (k % 3)*.12, .09); } }
  // ---- the Mission Street Pantry ----
  // (Dec 2026, from a guest's photo of Nov 2026: a charcoal band over the open front with the name lit on a pale panel and Peet's Coffee under it,
  //  "coffee · food · beer & wine" along the band, white lattice screens of irregular cells either side, the green mosaic column, a dark stone
  //  wall with a TV; out front, a black wavy ribbon chandelier lit underneath over the tables)
  const zP = zL, voro = canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const R = mulberry(23), P = []; for (let i = 0; i < 22; i++) P.push([R()*w, R()*h]); const img = c.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ let d1 = 1e9, d2 = 1e9; for (const [px, py] of P) for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]){ const d = Math.hypot(x - px - ox, y - py - oy); if (d < d1){ d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
        if (d2 - d1 < 3.2){ const i = (y*w + x)*4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 246; img.data[i + 3] = 255; } } c.putImageData(img, 0, 0); }, true);
  const Mv = new THREE.MeshStandardMaterial({ map: voro, alphaTest: .5, side: THREE.DoubleSide, roughness: .5 }); Mv.emissive = new THREE.Color(0xffffff); Mv.emissiveMap = voro; Mv.emissiveIntensity = .3;
  const band = std(0x2f3033, .6); band.emissive = new THREE.Color(0x2f3033).multiplyScalar(.3); const stoneD = std(0x3b3a39, .35); stoneD.emissive = new THREE.Color(0x3b3a39).multiplyScalar(.25);
  box(band, -71, -62, zP + 2.75, 18, .35, .95); box(M.glow, -71, -61.8, zP + 3.68, 18, .05, .04); box(M.white, -79.3, -62, zP, 1.4, .3, 2.75); box(M.white, -62.7, -62, zP, 1.4, .3, 2.75);
  box(M.mosaic, -71, -62, zP, .6, .6, 2.75); lob.blocks.push([-71.35, -62.35, -70.65, -61.65], [-80, -62.2, -78.55, -61.8], [-63.45, -62.2, -62, -61.8]);
  box(stoneD, -67.3, -61.95, zP, 4.4, .12, 2.75); box(M.tv, -67.3, -61.86, zP + 1.55, 1.5, .05, .85); box(M.field, -67.3, -61.83, zP + 1.6, 1.38, .02, .75); lob.blocks.push([-69.5, -62.1, -65.1, -61.8]);
  for (const a of [-77.2, -64.2]){ const q = new THREE.PlaneGeometry(1.7, 2.3); q.rotateY(Math.PI/4); q.translate(...P3(a, -61.75, zP + 1.25)); add(Mv, q); }
  signs.push({ t: 'MISSION STREET PANTRY', sub: "Peet's Coffee", a: -74.5, b: -61.8, z: zP + 3.2, da: 0, db: 1, w: 3.6, bg: '#cdd2d7', fg: '#2a2a2c' }, { t: 'coffee  ·  food  ·  beer & wine', a: -66.8, b: -61.8, z: zP + 3.2, da: 0, db: 1, w: 5, bg: '#2f3033', fg: '#ececec' });
  { const pts = []; for (let k = 0; k <= 24; k++){ const f = k/24; pts.push([-78 + f*15, -57.2 + Math.sin(f*Math.PI*3)*1.4]); }   // (the ribbon chandelier over the tables)
    for (let k = 0; k < pts.length - 1; k++){ const [a0, b0] = pts[k], [a1, b1] = pts[k + 1], am = (a0 + a1)/2, bm = (b0 + b1)/2, L2 = Math.hypot(a1 - a0, b1 - b0) + .04, th = Math.atan2(b1 - b0, a1 - a0);
      box(M.black, am, bm, zP + 3.2, L2, .55, .1, th); box(M.glow, am, bm, zP + 3.19, L2, .45, .015, th); } }
  for (const a of [-78.6, -75]){ box(M.gray, a, -65.5, zP, 1.6, .9, .8); for (let k = 0; k < 8; k++) box([M.pastry, M.lime, M.white][k % 3], a - .6 + (k % 4)*.4, -65.7 + Math.floor(k/4)*.4, zP + .8, .3, .3, .18); lob.blocks.push([a - .85, -66, a + .85, -65]); }
  for (const a of [-72.5, -69.5]){ box(M.black, a, -69.6, zP, 1.6, .8, .85); box(M.case, a, -69.6, zP + .85, 1.6, .8, .55); for (let k = 0; k < 6; k++) box(M.pastry, a - .55 + (k % 3)*.55, -69.75 + Math.floor(k/3)*.3, zP + .95, .3, .2, .1); lob.blocks.push([a - .85, -70, a + .85, -69.2]); }
  box(M.wood, -75.5, -72.1, zP, 5, .7, .95); box(M.black, -76.8, -72.15, zP + .95, .6, .5, .55); box(M.black, -75.6, -72.15, zP + .95, .6, .5, .55); box(M.tv, -75.5, -72.45, zP + 2.2, 4, .05, .8); box(M.glow, -75.5, -72.42, zP + 2.25, 3.8, .02, .7); lob.blocks.push([-78, -72.5, -73, -71.7]);
  box(M.fridge, -62.25, -67.2, zP, .5, 8.5, 2.3); for (let k = 0; k < 4; k++) for (let b = -71.2; b < -63.2; b += .3) box([M.lime, M.pastry, M.field, M.bottle][(((k + Math.round(b*3)) % 4) + 4) % 4], -62.55, b, zP + .25 + k*.5, .12, .1, .28); lob.blocks.push([-62.6, -71.5, -62, -63]);
  for (const [a, b] of [[-74, -67.5], [-70, -66.3], [-66.5, -68]]){ cyl(M.black, a, b, zP + 2.9, .01, .7, .01, 4); cyl(M.black, a, b, zP + 2.55, .35, .35, .05, 14); }
  // the seating court: wood tables with wire chairs, and the long counter with green stools along its north side
  for (const [a, b] of [[-77.5, -58.5], [-73.5, -58.5], [-69.5, -58.5], [-65.5, -58.5], [-61.5, -58.5]]){ cyl(M.black, a, b, zP, .05, .72); box(M.dark, a, b, zP + .72, .8, 1.2, .04); lob.blocks.push([a - .4, b - .6, a + .4, b + .6]);
    for (const [da, db] of [[-.65, -.35], [-.65, .35], [.65, -.35], [.65, .35]]){ box(M.gray, a + da, b + db, zP + .42, .42, .42, .04); box(M.lime, a + da, b + db, zP + .46, .38, .38, .04); for (const [la, lb] of [[-.17, -.17], [.17, .17], [-.17, .17], [.17, -.17]]) box(M.gray, a + da + la, b + db + lb, zP, .02, .02, .42); box(M.gray, a + da + Math.sign(da)*.2, b + db, zP + .46, .03, .38, .42); seat(a + da, b + db, zP + .49, a, b + db); } }
  box(M.gray, -73.8, -53.55, zP, 10.4, .5, 1.05); lob.blocks.push([-79, -53.8, -68.6, -53.3]); for (let a = -78.4; a <= -69; a += 1.1){ cyl(M.black, a, -54.2, zP, .03, .74); cyl(M.lime, a, -54.2, zP + .74, .18, .07); seat(a, -54.2, zP + .8, a, -53.55); }
  signs.push({ t: 'Mission Street Pantry  ↓', a: -57, b: -43.5, z: zL + 3.4, da: 0, db: 1, w: 2.6, bg: '#2f3033', fg: '#ececec' });
  for (const [m, arr] of parts){ const me = new THREE.Mesh(mergeGeometries(arr), m); me.receiveShadow = true; g.add(me); }
  return signs; }
/* Street life round the Marquis: people walking both sidewalks of 4th Street and Mission Street, a few guests with bags waiting under
   the Mission Street canopy with a yellow cab and two rideshare cars pulled in at the hotel's driveway there, and people sitting out on the big
   lawn in Yerba Buena Gardens (on blankets, in pairs and alone). Simple shapes, instanced (cheap on the iPad); walkers turn at the ends
   and wait for you to pass. (How many and where exactly: a guess from Street View and photos of a sunny afternoon.) */
function somaPeople(g, pk, W3){
  // Fake sidewalk crowd walkers removed — only real players & real AI Builder agents walk the streets.
  const [dx, dy] = mqXY(-1, 0), yaw = Math.atan2(dy, dx);
  for (const [a, col] of [[-53, 0xf2c200], [-46.6, 0x1b1c1f], [-40.2, 0xc9ccd1]]){ const m = makeCarModel(col), b = -90.4, [x, y] = mqXY(a, b); m.position.set(...W3(x, y, packGround(pk, x, y))); m.rotation.y = yaw; g.add(m);
    if (col === 0xf2c200){ const sg = new THREE.Mesh(new THREE.BoxGeometry(.5, .22, .14), new THREE.MeshBasicMaterial({ color: 0xfff6c8 })); sg.position.set(0, 1.62, 0); m.add(sg); } }
  SOMA_PEOPLE.list = null; }
// (Nov 30: the walkers nearest you are real people, the same body other players have, in their jacket colors; farther off they stay
//  simple shapes, cheap on the iPad)
function _buildPit(pk, g, W3){ const H = pk.pit, P = H.pit, F = H.floor, parts = new Map(), add = (m, q) => (parts.get(m) || parts.set(m, []).get(m)).push(q.index ? q.toNonIndexed() : q);
  const brick = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5e4c40'; c.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++){ const t = ((i*7 + j*13) % 9)/9; c.fillStyle = `rgb(${132 + t*30|0},${70 + t*16|0},${54 + t*10|0})`; c.fillRect(i*32 + (j % 2 ? 16 : 0) + 1, j*16 + 1, 30, 14); } }), roughness: .85, side: THREE.DoubleSide });
  brick.map.repeat.set(.25, .25); const wallM = new THREE.MeshStandardMaterial({ map: brick.map, color: 0xd8cfc4, roughness: .9, side: THREE.DoubleSide }), gran = std(0xb9b2a8, .6), rail = std(0x2f3436, .4, .6), glassM = std(0x22313b, .12, .5), escM = std(0x80868b, .35, .7);
  const seg = (m, x0, y0, x1, y1, z, h, w) => { const L = Math.hypot(x1 - x0, y1 - y0); if (L < .05) return; const q = new THREE.BoxGeometry(L, h, w); q.rotateY(Math.atan2(y1 - y0, x1 - x0)); q.translate(...W3((x0 + x1)/2, (y0 + y1)/2, z + h/2)); add(m, q); };
  const wp = [], wu = [], quad = (x0, y0, za0, zb0, x1, y1, za1, zb1) => { const A = W3(x0, y0, za0), B = W3(x1, y1, za1), C = W3(x1, y1, zb1), D = W3(x0, y0, zb0), L = Math.hypot(x1 - x0, y1 - y0); wp.push(...A, ...B, ...C, ...A, ...C, ...D); wu.push(0, za0/4, L/4, za1/4, L/4, zb1/4, 0, za0/4, L/4, zb1/4, 0, zb0/4); };
  { const sh = new THREE.Shape(P.map(([x, y]) => new THREE.Vector2(x, y))), q = new THREE.ShapeGeometry(sh), pos = q.attributes.position; for (let k = 0; k < pos.count; k++){ const [wx, , wz] = W3(pos.getX(k), pos.getY(k), 0); pos.setXYZ(k, wx, F + .02, wz); } q.computeVertexNormals(); add(brick, q); }   // (the brick floor)
  // the walls round the pit, and the granite cap and railing along the top, open where the stairs come down
  const railRun = (pts) => { if (pts.length < 2) return; const [x0, y0] = pts[0], [x1, y1] = pts[pts.length - 1], z = Math.max(packE(pk, x0, y0), packE(pk, x1, y1)); seg(gran, x0, y0, x1, y1, z - .25, .45, .6); seg(rail, x0, y0, x1, y1, z + 1.02, .07, .07); seg(rail, x0, y0, x1, y1, z + .55, .04, .04);
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L/2.2)); for (let k = 0; k <= n; k++){ const x = lerp(x0, x1, k/n), y = lerp(y0, y1, k/n); seg(rail, x - .03, y, x + .03, y, z + .2, .85, .06); } };
  for (let i = 0; i < P.length; i++){ const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L/.5)); let run = [];
    for (let k = 0; k < n; k++){ const xa = lerp(x0, x1, k/n), ya = lerp(y0, y1, k/n), xb = lerp(x0, x1, (k + 1)/n), yb = lerp(y0, y1, (k + 1)/n);
      if (pitStair(H, (xa + xb)/2, (ya + yb)/2, .4)){ railRun(run); run = []; continue; } quad(xa, ya, F, packE(pk, xa, ya), xb, yb, F, packE(pk, xb, yb)); if (!run.length) run.push([xa, ya]); run.push([xb, yb]); }
    railRun(run); }
  // the stairs: steps of about 17 cm, walled at the sides, a railing along the top of each side; at the east end an escalator beside the steps
  for (const s of H.stairs){ const drop = s.top - F, n = Math.ceil(drop/.17), run = s.L/n, px = (u, v) => [s.t[0] + s.ux*u - s.uy*v, s.t[1] + s.uy*u + s.ux*v];
    for (let k = 0; k < n; k++){ const [xa, ya] = px(k*run, 0), [xb, yb] = px((k + 1)*run, 0); seg(gran, xa, ya, xb, yb, F - .02, s.top - (k + 1)*drop/n - F + .02, s.w); }
    for (const v of [-s.w/2, s.w/2]){ for (let k = 0; k < n; k++){ const [xa, ya] = px(k*run, v), [xb, yb] = px((k + 1)*run, v), z = s.top - (k + 1)*drop/n; quad(xa, ya, z, packE(pk, xa, ya), xb, yb, z, packE(pk, xb, yb)); }
      const [xa, ya] = px(0, v), [xb, yb] = px(s.L, v); railRun([[xa, ya], [xb, yb]]); }
    if (s.esc){ const v = s.w/2 - .75, [xa, ya] = px(0, v), [xb, yb] = px(s.L, v), L3 = Math.hypot(s.L, drop), q = new THREE.BoxGeometry(L3, .9, 1.3); q.rotateZ(-Math.atan2(drop, s.L)); q.rotateY(Math.atan2(yb - ya, xb - xa)); q.translate(...W3((xa + xb)/2, (ya + yb)/2, (s.top + F)/2 + .2)); add(escM, q); } }
  // the shop fronts on the plaza level: glass on the nearest wall, a name board over it
  const cx = P.reduce((a, q) => a + q[0], 0)/P.length, cy = P.reduce((a, q) => a + q[1], 0)/P.length, signs = [];
  for (const [x, y, len, t, sub, bg] of [[-343.5, -174.2, 6.5, 'Powell Street Station', 'BART · Muni Metro', '#1d2a44'], [-368.8, -177.6, 4.4, 'Visitor Information Center', 'San Francisco Travel', '#7a1f2b'], [-341, -145.2, 6, 'Cable Car Coffee', null, '#3b2a20']]){
    let best = null, bd = 1e9; for (let i = 0; i < P.length; i++){ const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length], L = Math.hypot(x1 - x0, y1 - y0), u = clamp(((x - x0)*(x1 - x0) + (y - y0)*(y1 - y0))/(L*L), 0, 1), fx = lerp(x0, x1, u), fy = lerp(y0, y1, u), d = Math.hypot(x - fx, y - fy); if (d < bd){ bd = d; best = [fx, fy, (x1 - x0)/L, (y1 - y0)/L]; } }
    let [fx, fy, ux, uy] = best, nx = -uy, ny = ux; if ((cx - fx)*nx + (cy - fy)*ny < 0){ nx = -nx; ny = -ny; }
    seg(glassM, fx - ux*len/2 + nx*.06, fy - uy*len/2 + ny*.06, fx + ux*len/2 + nx*.06, fy + uy*len/2 + ny*.06, F, 2.9, .08); seg(rail, fx - ux*len/2 + nx*.1, fy - uy*len/2 + ny*.1, fx + ux*len/2 + nx*.1, fy + uy*len/2 + ny*.1, F + 2.9, .12, .1);
    const [a, b] = mqAB(fx + nx*.14, fy + ny*.14), [da, db] = mqAB(nx, ny); signs.push({ t, sub, a, b, da, db, w: Math.min(len, 5.5), z: F + 3.55, bg }); }
  { const x = -334.8, y = -160.3, top = packE(pk, x, y) + 3.4, gl = new THREE.MeshStandardMaterial({ color: 0x9fb8c2, roughness: .08, metalness: .3, transparent: true, opacity: .45, side: THREE.DoubleSide });   // (the glass elevator, 1997, from the street down to the plaza)
    seg(gl, x - 1.3, y, x + 1.3, y, F, top - F, 2.6); seg(rail, x - 1.35, y, x + 1.35, y, top, .25, 2.7); for (const [dx, dy] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) seg(rail, x + dx - .06, y + dy, x + dx + .06, y + dy, F, top - F, .12); }
  { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(wu, 2)); q.computeVertexNormals(); add(wallM, q); }
  for (const [m, arr] of parts){ const me = new THREE.Mesh(mergeGeometries(arr), m); me.castShadow = me.receiveShadow = true; g.add(me); }
  mqSignMeshes(signs, g, W3); }
function buildSomaHeroes(pk, g, W3){ const P3 = (a, b, z) => W3(...mqXY(a, b), z), gnd = (a, b) => packGround(pk, ...mqXY(a, b)), R4 = Math.PI/4, parts = new Map(),
    add = (m, q) => (parts.get(m) || parts.set(m, []).get(m)).push(q.index ? q.toNonIndexed() : q);
  const box = (m, a, b, z, la, lb, h, rot = 0) => { const q = new THREE.BoxGeometry(la, h, lb); q.rotateY(R4 + rot); q.translate(...P3(a, b, z + h/2)); add(m, q); };
  const cyl = (m, a, b, z, r, h, n = 24, r2 = r) => { const q = new THREE.CylinderGeometry(r2, r, h, n); q.translate(...P3(a, b, z + h/2)); add(m, q); };
  const brickTex = (c1, c2) => canvasTex(256, 256, (x, w, h) => { x.fillStyle = c2; x.fillRect(0, 0, w, h); for (let j = 0; j < h; j += 8) for (let i = -16; i < w; i += 32){ const o = (j/8) % 2 ? 16 : 0, R = ((i*7 + j*13) % 23)/23; x.fillStyle = c1; x.globalAlpha = .82 + R*.18; x.fillRect(i + o + 1, j + 1, 30, 6); } x.globalAlpha = 1; });
  const M = { brick: new THREE.MeshStandardMaterial({ map: brickTex('#9c4733', '#b9a493'), roughness: .9 }), stone: std(0xd8cdb6, .8), green: std(0x3f6b55, .6, .2), roof: new THREE.MeshStandardMaterial({ color: 0x5b5a58, roughness: .85, side: THREE.DoubleSide }), glass: std(0x2d3a44, .2, .4),
    sub: new THREE.MeshStandardMaterial({ map: brickTex('#a8503a', '#c7b29e'), roughness: .9 }), cube: new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#25427a'; x.fillRect(0, 0, w, h); const R = mulberry(8); for (let k = 0; k < 40; k++){ x.fillStyle = `rgba(${40 + R()*40},${70 + R()*50},${130 + R()*60},.9)`; x.beginPath(); const cx = R()*w, cy = R()*h; x.moveTo(cx, cy); x.lineTo(cx + 40 + R()*60, cy + R()*30); x.lineTo(cx + R()*40, cy + 40 + R()*50); x.fill(); } x.strokeStyle = '#162a52'; x.lineWidth = 2; for (let i = 0; i < w; i += 32){ x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }), roughness: .35, metalness: .55 }),
    botta: new THREE.MeshStandardMaterial({ map: brickTex('#8a4a39', '#9d6a58'), roughness: .85 }), stripe: new THREE.MeshStandardMaterial({ map: canvasTex(64, 256, (x, w, h) => { for (let j = 0; j < h; j += 32){ x.fillStyle = '#1a1a1a'; x.fillRect(0, j, w, 16); x.fillStyle = '#f2f0ea'; x.fillRect(0, j + 16, w, 16); } }), roughness: .5 }),
    white: new THREE.MeshStandardMaterial({ map: canvasTex(128, 256, (x, w, h) => { x.fillStyle = '#f4f3ef'; x.fillRect(0, 0, w, h); for (let j = 0; j < h; j += 4){ const s = Math.sin(j/18)*10; x.fillStyle = 'rgba(180,178,172,.35)'; x.fillRect(0, j, w, 1); x.fillStyle = 'rgba(150,148,142,.25)'; x.fillRect(40 + s, j, 6, 4); x.fillRect(96 - s, j, 5, 4); } }), roughness: .7 }),
    granite: std(0x34312f, .4, .1), gable: new THREE.MeshStandardMaterial({ color: 0x9c4733, roughness: .9, side: THREE.DoubleSide }), water: new THREE.MeshStandardMaterial({ color: 0xa9c9d8, transparent: true, opacity: .45, roughness: .05, metalness: .2, side: THREE.DoubleSide }), win: std(0x26323a, .25, .3) };
  M.brick.map.repeat.set(4, 4); M.sub.map.repeat.set(5, 3); M.botta.map.repeat.set(5, 3); M.stripe.map.repeat.set(1, 2.4); M.white.map.repeat.set(10, 4);
  // ---- St. Patrick Church: the tower on Mission Street, the nave behind ----
  { const z0 = gnd(22.5, -84) - .1, tw = 8.2;
    box(M.brick, 22.5, -80.6, z0, tw, tw, 38); for (const [da, db] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]){ const a = 22.5 + da*(tw/2 - .4), b = -80.6 + db*(tw/2 - .4); box(M.stone, a, b, z0 + 38, .9, .9, 4.2); const q = new THREE.ConeGeometry(.55, 2.2, 4); q.rotateY(R4); q.translate(...P3(a, b, z0 + 43.3)); add(M.stone, q); }
    box(M.stone, 22.5, -80.6, z0 + 37.6, tw + .4, tw + .4, .5); for (let k = -1; k <= 1; k += 2) box(M.stone, 22.5 + k*1.6, -84.75, z0 + 26, 1.4, .1, 5);   // (the belfry's louvres)
    box(M.stone, 22.5, -84.78, z0 + 4.2, 4.8, .2, .6); box(M.green, 22.5, -84.74, z0 + .9, 2.8, .1, 4.3); box(M.stone, 22.5, -84.77, z0 + .9, 3.6, .1, .3);   // (the doors)
    { const sh = new THREE.Shape(); sh.moveTo(-1.6, 0); sh.lineTo(-1.6, 4.6); sh.quadraticCurveTo(-1.4, 6.6, 0, 7.6); sh.quadraticCurveTo(1.4, 6.6, 1.6, 4.6); sh.lineTo(1.6, 0); const q = new THREE.ShapeGeometry(sh); q.rotateY(R4); q.translate(...P3(22.5, -84.8, z0 + 11)); add(M.win, q); }   // (the big Gothic window)
    for (let k = 0; k < 6; k++) box(M.stone, 22.5, -86.2 + k*.32, z0 - .6 + k*.18, 6.5, .34, .2);   // (the steps up to the doors)
    box(M.brick, 22.5, -57.5, z0, 21, 42, 15);
    { const pos = [], t3 = (...v) => pos.push(...v.flat()), e = z0 + 15, r = z0 + 23, A0 = 11.8, A1 = 33.2, B0 = -78.7, B1 = -36.3, p = (a, b, z) => P3(a, b, z);
      t3(p(A0, B0, e), p(22.5, B0, r), p(22.5, B1, r)); t3(p(A0, B0, e), p(22.5, B1, r), p(A0, B1, e)); t3(p(A1, B0, e), p(22.5, B1, r), p(22.5, B0, r)); t3(p(A1, B0, e), p(A1, B1, e), p(22.5, B1, r));
      const gq = new THREE.BufferGeometry(); gq.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gq.computeVertexNormals(); add(M.roof, gq);
      const gp = []; for (const b of [B0, B1]) gp.push(...p(A0 + .2, b, e), ...p(A1 - .2, b, e), ...p(22.5, b, r - .2)); const gg2 = new THREE.BufferGeometry(); gg2.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); gg2.computeVertexNormals(); add(M.gable, gg2); }   // (the gabled roof and its brick gables)
    for (let b = -74; b <= -42; b += 5.4) for (const a of [11.9, 33.1]){ box(M.win, a, b, z0 + 4, .2, 1.6, 7); box(M.stone, a, b, z0 + 11, .3, 2, .5); } }
  // ---- the Contemporary Jewish Museum: the substation and the cube ----
  { const z0 = gnd(60, -16) - .1; box(M.sub, 62, -16, z0, 58, 28, 15); box(M.stone, 62, -16, z0 + 14.6, 58.6, 28.6, .7);
    for (const a of [44, 62, 80]){ box(M.win, a, -30.05, z0 + 3, 4.2, .1, 7.5); const q = new THREE.CircleGeometry(2.1, 16, 0, Math.PI); q.rotateY(R4); q.translate(...P3(a, -30.08, z0 + 10.5)); add(M.win, q); }   // (the tall arched windows on Jessie Square)
    { const s = 17, q = new THREE.BoxGeometry(s, s, s); q.rotateZ(.32); q.rotateX(.18); q.rotateY(R4 + .35); q.translate(...P3(18.5, -15.5, z0 + s*.62)); add(M.cube, q); } }
  // ---- SFMOMA: Botta's front on 3rd Street round the striped cylinder, Snøhetta's white addition behind ----
  { const z0 = gnd(196, -202) - .1;
    for (const [a0, a1, b0, b1, h] of [[182.5, 200, -232, -172, 24], [200, 212, -226, -178, 30], [189, 203, -218, -186, 33]]) box(M.botta, (a0 + a1)/2, (b0 + b1)/2, z0, a1 - a0, b1 - b0, h);
    { const r = 7.6, q = new THREE.CylinderGeometry(r, r, 18, 32, 1, true); q.translate(...P3(193.5, -202, z0 + 24 + 9)); add(M.stripe, q); const top = new THREE.CircleGeometry(r, 32); top.rotateX(-Math.PI/2); top.rotateZ(.35); top.translate(...P3(193.5, -202, z0 + 41)); add(M.glass, top); }
    box(M.white, 240, -225, z0, 54, 106, 50); box(M.white, 197, -255, z0, 29, 46, 32); box(M.glass, 182.45, -202, z0, .2, 14, 4.5); }
  // ---- the footbridge over Howard Street from the gardens to Moscone South (OpenStreetMap's bridge at this spot; its height over the street a guess) ----
  { const a = 59, b0 = -274, b1 = -310, h = ybgZT(pk), L = b0 - b1;   // (it leaves the Upper Terrace at the terrace's own height) box(M.stone, a, (b0 + b1)/2, h - .5, 4.6, L, .5); for (const s2 of [-1, 1]){ box(M.water, a + s2*2.25, (b0 + b1)/2, h, .05, L, 1.1); box(M.stone, a + s2*2.3, (b0 + b1)/2, h + 2.6, .25, L, .25); for (let b = b1; b <= b0 + .01; b += L/8) box(M.stone, a + s2*2.3, b, h, .22, .22, 2.7); }
    for (const b of [b0 - 6, b1 + 6]) for (const s2 of [-1, 1]) box(M.stone, a + s2*1.6, b, gnd(a, b) - .2, .7, .7, h - gnd(a, b) - .3); }
  // ---- the MLK Memorial falls (Dec 1: 50 ft wide and 20 ft high, KQED and Secret SF; it was drawn 21 m wide and 6.6 m high) ----
  { const a = 21.6, b = -227.5, z0 = gnd(a, b - 2) - .2; box(M.granite, a, b - .9, z0, 15.2, 1.8, 6.1); box(M.granite, a, b + .35, z0 + 6.1, 15.6, .7, .35);
    const q = new THREE.PlaneGeometry(14.6, 5.9); q.rotateY(R4 + Math.PI); q.translate(...P3(a, b + .1, z0 + 3.15)); add(M.water, q); }
  // ---- the Esplanade's walks (Dec 1, from Google's satellite view: the great lawn is ringed by a checkered paver walk about 4 m wide, a circle about
  //      92 m across centred at 37.784881, -122.402675 (the north edge at 37.785295, -122.402606, Google's coordinates), with a smaller ring round the
  //      garden on its east side, read off the photo, good to a few metres) ----
  { const pav = new THREE.MeshStandardMaterial({ color: 0xc8c1b4, roughness: .92, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
    const ring = (cx, cy, r, w, a0 = 0, a1 = TAU) => { const pos = [], n = Math.max(24, Math.round((a1 - a0)*r/2)); for (let i = 0; i < n; i++){ const t0 = a0 + (a1 - a0)*i/n, t1 = a0 + (a1 - a0)*(i + 1)/n, P = (t, rr) => { const x = cx + Math.cos(t)*rr, y = cy + Math.sin(t)*rr; return W3(x, y, packGround(pk, x, y) + .07); };
        const A = P(t0, r - w/2), B = P(t0, r + w/2), C = P(t1, r + w/2), D = P(t1, r - w/2); pos.push(...A, ...B, ...C, ...A, ...C, ...D); }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.computeVertexNormals(); add(pav, q); };
    ring(134.2, -102, 46, 4); ring(159.6, -93.1, 15, 3, 1.25, 6.6); }
  // ---- Apple Union Square (Foster + Partners, 2016), on Post Street across from the square: the front to the square all glass, two storeys
  //      tall, with its two giant sliding doors; the other sides pale stone; a thin flat roof slab over all of it ----
  { const A = pk.blds.find(b => b.n === 'Apple Union Square'); if (A){ const z0 = A.base + .3, H = 14.6, sq = [-292, 237], cx = A.p.reduce((s2, v) => s2 + v[0], 0)/A.p.length, cy = A.p.reduce((s2, v) => s2 + v[1], 0)/A.p.length;
      const stoneA = std(0xe3dccb, .75), glassA = new THREE.MeshStandardMaterial({ color: 0x9fb4bf, roughness: .08, metalness: .3, transparent: true, opacity: .55, side: THREE.DoubleSide }), frameA = std(0x9a9da0, .35, .7), roofA = std(0xd6d2ca, .6); stoneA.side = roofA.side = THREE.DoubleSide;
      const quad = (m, p1, p2, p3, p4) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([...p1, ...p2, ...p3, ...p1, ...p3, ...p4], 3)); q.computeVertexNormals(); add(m, q); };
      let best = -1, bd = -1; A.p.forEach(([x, y], i) => { const [x2, y2] = A.p[(i + 1) % A.p.length], mx = (x + x2)/2, my = (y + y2)/2, L = Math.hypot(x2 - x, y2 - y); const d = L > 8 ? ((mx - cx)*(sq[0] - cx) + (my - cy)*(sq[1] - cy))/Math.hypot(sq[0] - cx, sq[1] - cy) : -1; if (d > bd){ bd = d; best = i; } });   // (the long side facing the square)
      A.p.forEach(([x, y], i) => { const [x2, y2] = A.p[(i + 1) % A.p.length], m = i === best ? glassA : stoneA; quad(m, W3(x, y, z0), W3(x2, y2, z0), W3(x2, y2, z0 + H), W3(x, y, z0 + H));
        if (i === best){ const L = Math.hypot(x2 - x, y2 - y), ux = (x2 - x)/L, uy = (y2 - y)/L, nx = uy, ny = -ux, s2 = ((x + x2)/2 - cx)*nx + ((y + y2)/2 - cy)*ny > 0 ? .06 : -.06;
          for (const f of [0, .25, .5, .75, 1]){ const q = new THREE.BoxGeometry(.18, H, .18); q.translate(...W3(x + ux*L*f + nx*s2, y + uy*L*f + ny*s2, z0 + H/2)); add(frameA, q); }   // (the mullions between the four tall panes: the middle two are the sliding doors)
          { const q = new THREE.BoxGeometry(.2, .3, .2), [wx, , wz] = W3(x, y, 0), [wx2, , wz2] = W3(x2, y2, 0); q.scale(Math.hypot(wx2 - wx, wz2 - wz)/.2, 1, 1); q.rotateY(-Math.atan2(wz2 - wz, wx2 - wx)); q.translate(...W3((x + x2)/2 + nx*s2, (y + y2)/2 + ny*s2, z0 + H - .15)); add(frameA, q); } } });
      const sh = new THREE.Shape(A.p.map(([x, y]) => new THREE.Vector2(x, y))), rg = new THREE.ShapeGeometry(sh); rg.rotateX(Math.PI/2); const pos = rg.attributes.position;
      for (let k = 0; k < pos.count; k++){ const [wx, , wz] = W3(pos.getX(k), pos.getZ(k), 0); pos.setXYZ(k, wx, z0 + H + .02, wz); } rg.computeVertexNormals(); add(roofA, rg); } }
  // ---- The Emporium's front on Market Street (Albert Pissis, 1896; kept when the store behind it was rebuilt, and again in 2006 when the
  //      mall was built behind it; the mall closed in January 2026, so its shop windows are dark): white sandstone, seven storeys (KPF): a two-storey
  //      base of shop windows round the tall arched entrance in the middle, a giant order of columns through the next four floors with arched windows
  //      on the top one, the cornice, and an attic floor (from the photo on Wikipedia's Emporium Capwell page). The bay count is approximate. Behind, the mall's glass dome (1908, 102 ft across, raised three floors in 2006 so it
  //      shows above the roof) — its spot on the roof is a guess. ----
  { const E = pk.blds.find(b => b.n === 'The Emporium'); if (E){ const z0 = E.base + .2, a0 = -292.1, a1 = -203.2, bF = 82.1, ac = (a0 + a1)/2, L = a1 - a0, sto = std(0xece7dc, .8), sto2 = std(0xd9d2c4, .85), bays = 20, bw = L/bays;
      box(sto, ac, bF - 8.75, z0, L, 17.5, 33); box(sto2, ac, bF + .25, z0, L, .5, 9.6); box(sto2, ac, bF + .3, z0 + 9.4, L + .2, .6, .5);
      for (let k = 0; k < bays; k++){ const a = a0 + (k + .5)*bw; if (k !== 9 && k !== 10){ box(M.win, a, bF + .55, z0 + .4, bw - 1.2, .1, 4.6); box(M.win, a, bF + .55, z0 + 5.9, bw - 1.8, .1, 2.6); }
        for (let fl = 0; fl < 3; fl++) box(M.win, a, bF + .06, z0 + 10.5 + fl*3.9, bw - 1.9, .1, 2.6);
        box(M.win, a, bF + .06, z0 + 22.2, bw - 1.9, .1, 2.2); { const q = new THREE.CircleGeometry((bw - 1.9)/2, 12, 0, Math.PI); q.rotateY(R4 + Math.PI); q.translate(...P3(a, bF + .07, z0 + 24.4)); add(M.win, q); }   // (the top floor's arched windows)
        box(M.win, a, bF + .06, z0 + 29.3, bw*.42, .1, 1.9); }
      for (let k = 0; k <= bays; k++){ const a = a0 + k*bw; cyl(sto, a, bF + .7, z0 + 10.4, .4, 15.2, 12); box(sto2, a, bF + .7, z0 + 9.9, 1.1, 1.1, .5); box(sto2, a, bF + .7, z0 + 25.5, 1.2, 1.2, .6); }   // (the columns, their bases and capitals)
      box(M.win, ac, bF + .55, z0, 9, .1, 8.6); { const q = new THREE.CircleGeometry(4.5, 20, 0, Math.PI); q.rotateY(R4 + Math.PI); q.translate(...P3(ac, bF + .56, z0 + 8.6)); add(M.win, q); }   // (the tall arched entrance)
      box(sto2, ac, bF + .6, z0 + 26.1, L + .6, 1.2, 1.7); box(sto, ac, bF + 1.1, z0 + 27.8, L + 1.4, 2.2, .7); box(sto2, ac, bF - .1, z0 + 33, L, .7, 1);   // (the entablature, the cornice, the parapet)
      const W = pk.blds.find(b => b.n === 'San Francisco Centre (closed)'); if (W){ const zt = W.top - .3, dome = new THREE.MeshStandardMaterial({ color: 0x7fa39b, roughness: .15, metalness: .45 }), rib = std(0x4c5b58, .5, .5);
        cyl(sto, -250, 42, zt, 13.6, 2.4, 32); const q = new THREE.SphereGeometry(15.5, 32, 8, 0, Math.PI*2, 0, 1.05); q.translate(...P3(-250, 42, zt + 2.4 - 15.5*Math.cos(1.05))); add(dome, q);
        for (let k = 0; k < 16; k++){ const t = k*Math.PI/8, r = q.parameters.radius; const rq = new THREE.TorusGeometry(r + .05, .12, 4, 24, 1.05); rq.rotateZ(Math.PI/2 - 1.05); rq.rotateY(t); rq.translate(...P3(-250, 42, zt + 2.4 - r*Math.cos(1.05))); add(rib, rq); } } } }
  ybgTerrace(pk, g, box, cyl, add, gnd, P3, M);
  for (const [m, arr] of parts){ const me = new THREE.Mesh(mergeGeometries(arr), m); me.castShadow = me.receiveShadow = true; g.add(me); } }
// the Upper Terrace (see YBG_TERR): its body, the paver top, the Sister City Gardens' beds, trees, Joyride Pizza's kiosk, the railing along
// the Esplanade side and two flights of stairs down to the Esplanade beside the falls (where the stairs are, and their width, is a guess)
function ybgTerrace(pk, g, box, cyl, add, gnd, P3, M){ const T = YBG_TERR, ZT = ybgZT(pk), am = (T.a0 + T.a1)/2, bm = (T.b0 + T.b1)/2, LA = T.a1 - T.a0, LB = T.b1 - T.b0, zlo = Math.min(gnd(T.a0, T.b0), gnd(T.a1, T.b0), gnd(T.a0, T.b1), gnd(T.a1, T.b1)) - .4;
  const conc = std(0xcdc4b4, .85), lobby = std(0x5f7684, .12, .5), soil = std(0x4a3a2c, .95), rail = std(0x6c6f70, .4, .6), leaf = [std(0x3f6b3a, .8), std(0x557a3c, .8), std(0x2f5a3a, .8)], bloom = [std(0xd96aa7, .7), std(0xb38bd6, .7), std(0xf1c84b, .7), std(0xe8eef0, .7), std(0xe36a4c, .7)];
  const pav = new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (x, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++){ x.fillStyle = (i + j) % 2 ? '#bdb6a8' : '#d9d3c6'; x.fillRect(i*32, j*32, 32, 32); } x.strokeStyle = 'rgba(90,85,78,.35)'; for (let i = 0; i <= 128; i += 32){ x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(128, i); x.stroke(); } }), roughness: .9 });
  pav.map.wrapS = pav.map.wrapT = THREE.RepeatWrapping; pav.map.repeat.set(LA/4, LB/4);
  box(conc, am, bm, zlo, LA, LB, ZT - zlo - .05);   // (the body: Moscone North's lobby and the memorial under it)
  { const q = new THREE.PlaneGeometry(LA, LB); q.rotateX(-Math.PI/2); q.rotateY(Math.PI/4); q.translate(...P3(am, bm, ZT + .01)); add(pav, q); }   // (the checkered pavers on top)
  box(lobby, am + 6, T.b0 - .06, gnd(am, T.b0 - 2) - .1, LA - 30, .12, ZT - gnd(am, T.b0 - 2) - 1.2);   // (Moscone North's glass lobby front on Howard Street)
  box(conc, am, T.b0 - .3, ZT - 1.3, LA, .6, 1.3); box(conc, am, T.b1 + .3, ZT - 1, LA, .6, 1);   // (the edge bands)
  // the railing along the Esplanade side, open at the two stairs and behind the falls' cap
  const STAIRS = [[5, 11.5], [31.5, 38]], gaps = [...STAIRS, [13.8, 29.4]].sort((p, q) => p[0] - q[0]); let a = T.a0 + .3;
  for (const [g0, g1] of [...gaps, [T.a1 - .3, T.a1]]){ if (g0 > a + .5){ box(rail, (a + g0)/2, T.b1 - .15, ZT + 1.05, g0 - a, .08, .08); for (let k = a; k <= g0 + .01; k += 1.8) box(rail, Math.min(k, g0), T.b1 - .15, ZT, .07, .07, 1.1); } a = g1; }
  // the stairs down to the Esplanade, a step 18 cm up and 30 cm deep, with a railing each side; each step is also a deck you stand on
  const decks = pk.decks || (pk.decks = []);
  for (const [s0, s1] of STAIRS){ const zb = packE(pk, ...mqXY((s0 + s1)/2, T.b1 + 12)), n = Math.max(2, Math.ceil((ZT - zb)/.18)), rise = (ZT - zb)/n;
    for (let k = 1; k < n; k++){ const h = ZT - k*rise, b0 = T.b1 + (k - 1)*.3, b1 = b0 + .3; box(conc, (s0 + s1)/2, (b0 + b1)/2, zb - .2, s1 - s0, .3, h - zb + .2);
      decks.push({ p: [[s0, b0], [s1, b0], [s1, b1], [s0, b1]].map(([u, v]) => mqXY(u, v)), h }); }
    const bEnd = T.b1 + (n - 1)*.3; for (const ar of [s0 + .05, s1 - .05]){ const v0 = new THREE.Vector3(...P3(ar, T.b1, ZT + 1)), v1 = new THREE.Vector3(...P3(ar, bEnd, zb + 1)), q = new THREE.BoxGeometry(.07, .07, v0.distanceTo(v1));
      q.applyMatrix4(new THREE.Matrix4().lookAt(v0, v1, new THREE.Vector3(0, 1, 0)).setPosition(v0.clone().add(v1).multiplyScalar(.5))); add(rail, q); } }
  // the Sister City Gardens: 18 raised beds of flowering shrubs, one for each sister city, in two rows down the terrace (bed sizes and spacing a guess)
  { const R = mulberry(118); let n = 0; for (const bb of [-238.5, -251]) for (let k = 0; k < 9; k++){ const a0 = T.a0 + 21 + k*7.4; if (a0 > T.a1 - 4) continue; n++;
      box(conc, a0, bb, ZT, 5.6, 3.2, .5); box(soil, a0, bb, ZT + .45, 5.2, 2.8, .1);
      for (let j = 0; j < 7; j++){ const q = new THREE.IcosahedronGeometry(.45 + R()*.4, 0); q.scale(1, .75, 1); q.translate(...P3(a0 - 2.2 + R()*4.4, bb - 1.1 + R()*2.2, ZT + .75)); add(j < 3 ? leaf[j % 3] : bloom[(n + j) % bloom.length], q); } } }
  // trees on the terrace: saucer magnolias and Tasmanian tree ferns among the beds (a tree tour of the gardens lists them; spots a guess)
  { const R = mulberry(77), trunk = std(0x5b4636, .9); for (let k = 0; k < 9; k++){ const a0 = T.a0 + 24 + k*7.4 + 3.7, bb = -244.8 + (R() - .5)*2; if (a0 > T.a1 - 3) continue; const fern = k % 3 === 1;
      cyl(trunk, a0, bb, ZT, fern ? .22 : .16, fern ? 2.6 : 2.2, 6); const q = fern ? new THREE.ConeGeometry(2.1, 1, 9, 1, true) : new THREE.IcosahedronGeometry(1.9, 1); if (fern) q.rotateX(Math.PI); else q.scale(1, .8, 1); q.translate(...P3(a0, bb, ZT + (fern ? 2.9 : 3.4))); add(fern ? leaf[2] : (k % 2 ? bloom[0] : leaf[1]), q); } }
  // Joyride Pizza's kiosk at the west end (OpenStreetMap's outline: about 19 by 10 m and 3.7 m high), with its name as text
  { const KA = 3.5, KB = -259, kio = std(0xeeeae2, .7); box(kio, KA, KB, ZT, 17, 8, 3.4); box(std(0x2b2b2b, .6), KA, KB, ZT + 3.4, 17.6, 8.6, .3); box(M.glass, KA, KB + 4.03, ZT + .9, 12, .06, 1.9);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(6, .9), new THREE.MeshBasicMaterial({ map: labelTex('Joyride Pizza', '#e2412f', '#ffffff', 512, 80, 54) })); sg.position.set(...P3(KA, KB + 4.36, ZT + 3.1)); sg.rotation.y = Math.PI/4 + Math.PI; g.add(sg); }
  // the name at the top of the stairs
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.2, .7), new THREE.MeshBasicMaterial({ map: labelTex('Sister City Gardens', '#2f4a36', '#f3efe2', 512, 84, 46) })); sg.position.set(...P3(40.5, T.b1 - .5, ZT + 1.6)); sg.rotation.y = Math.PI/4 + Math.PI; g.add(sg); } }
/* Market Street from 3rd to Powell, as it is (2026): the red brick sidewalks with a granite curb (the Better Market Street rebuild stopped
   at 5th Street and put off replacing the brick), the F-line's two streetcar tracks down the middle, and the Path of Gold light standards
   (1916: tall bronze-green poles with three lamps on a trident top) along both curbs. Market runs along the hotel's a axis about 100 m up
   4th Street (b ~ 100.4); the roadway about 16 m wide and the sidewalks about 10 m, from the 120 ft right of way (widths approximate). */
function somaMarketDecor(pk, g, W3){ const r = MQ.r, xy = (a, b) => [(a - b)*r, (a + b)*r], gh = (a, b) => packGround(pk, ...xy(a, b)), B0 = 100.4, CURB = 8.2, WALL = 18.3;
  const brick = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7a3a2c'; c.fillRect(0, 0, w, h); const bh = h/16, bw = w/4;
    for (let j = 0; j < 16; j++) for (let i = -1; i < 5; i++){ const x = i*bw + (j % 2 ? bw/2 : 0), t = ((i*7 + j*13) % 9)/9; c.fillStyle = `rgb(${150 + t*30|0},${62 + t*18|0},${48 + t*10|0})`; c.fillRect(x + 2, j*bh + 2, bw - 4, bh - 4); } }, true);
  const strip = (a0, a1, b0, b1, lift, pos, uv) => { const nb = Math.max(1, Math.ceil((b1 - b0)/2.5));   // (cut small both ways, so it follows the ground's shape under it)
    for (let a = a0; a < a1 - .01; a += 3) for (let k = 0; k < nb; k++){ const aa = Math.min(a + 3, a1), c0 = b0 + (b1 - b0)*k/nb, c1 = b0 + (b1 - b0)*(k + 1)/nb, P = [[a, c0], [aa, c0], [aa, c1], [a, c1]].map(([u, v]) => W3(...xy(u, v), gh(u, v) + lift));
      pos.push(...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]); if (uv) uv.push(a/2, c0/2, aa/2, c0/2, aa/2, c1/2, a/2, c0/2, aa/2, c1/2, a/2, c1/2); } };
  const bp = [], bu = [], cp = [], ap = [], rp = [];
  // the sidewalks, broken where the cross streets come in (4th and 5th on the south side, Stockton and Powell on the north)
  const runs = { s: [[-330, -318], [-290, -114], [-98, 0]], n: [[-330, -322], [-292, -121], [-107, 0]] };
  for (const [side, sg] of [['s', -1], ['n', 1]]) for (const [a0, a1] of runs[side]){ const bi = B0 + sg*CURB, bo = B0 + sg*WALL;
    strip(a0, a1, Math.min(bi + sg*.45, bo), Math.max(bi + sg*.45, bo), .1, bp, bu); strip(a0, a1, Math.min(bi, bi + sg*.45), Math.max(bi, bi + sg*.45), .12, cp, null); }
  strip(-330, 0, B0 - CURB, B0 + CURB, .075, ap, null);   // (the roadway, its full width)
  const tb = []; for (const tc of [-1.8, 1.8]){ strip(-330, 0, B0 + tc - 1.3, B0 + tc + 1.3, .085, tb, null); for (const rl of [-.72, .72]){ const b = B0 + tc + rl; strip(-330, 0, b - .06, b + .06, .1, rp, null); } }   // (the F-line's two tracks in their concrete bed)
  const mk = (arr, m, uv) => { if (!arr.length) return; const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); if (uv) q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.computeVertexNormals(); m.polygonOffset = true; m.polygonOffsetFactor = -3; m.polygonOffsetUnits = -6; const me = new THREE.Mesh(q, m); me.receiveShadow = true; g.add(me); };
  mk(ap, std(0x3f4145, .9)); mk(bp, new THREE.MeshStandardMaterial({ map: brick, roughness: .85 }), bu); mk(cp, std(0x9d9a94, .7)); mk(tb, std(0x8b8a84, .85)); mk(rp, std(0x5d6064, .3, .9));
  // the Path of Gold light standards, every 30 m along both curbs
  { const pole = std(0x4a5a46, .5, .5), lamp = new THREE.MeshBasicMaterial({ color: 0xfff1c9 }), pg = [], lg = [];
    for (const [side, sg] of [['s', -1], ['n', 1]]) for (const [a0, a1] of runs[side]) for (let a = a0 + 6; a < a1 - 3; a += 30){ const b = B0 + sg*(CURB + .9), z = gh(a, b), [x, y] = xy(a, b), P = (dx, dy, dz) => W3(x + dx, y + dy, z + dz);
      const add = (q, arr) => { arr.push(q.index ? q.toNonIndexed() : q); };
      { const q = new THREE.CylinderGeometry(.32, .42, 1.6, 10); q.translate(...P(0, 0, .8)); add(q, pg); } { const q = new THREE.CylinderGeometry(.09, .14, 7.6, 8); q.translate(...P(0, 0, 5.2)); add(q, pg); }
      for (const [dx, dy] of [[.7, 0], [-.7, 0], [0, 0]]){ const q = new THREE.SphereGeometry(.26, 10, 8); q.translate(...P(dx*.75, dy, 9.1 + (dx ? 0 : .5))); add(q, lg); }
      { const q = new THREE.BoxGeometry(1.2, .08, .08); q.translate(...P(0, 0, 8.85)); add(q, pg); } }
    g.add(new THREE.Mesh(mergeGeometries(pg), pole), new THREE.Mesh(mergeGeometries(lg), lamp)); }
  // Union Square: a granite plaza (the map's 'park' is painted stone in the ground pass), and the Dewey Monument in the middle: a granite
  // Corinthian column 97 ft (29.6 m) to the top of Victory, the bronze figure holding a trident and a wreath (1903, Robert Aitken)
  { const x = -292, y = 237, z = packGround(pk, x, y), gran = std(0xd8d2c6, .7), bron = std(0x4f5a4c, .45, .6), parts = [], pb = [], P = dz => W3(x, y, z + dz);
    const put = (q, dz, arr = parts) => { q.translate(...P(dz)); arr.push(q.index ? q.toNonIndexed() : q); };
    put(new THREE.BoxGeometry(5.2, .6, 5.2), .3); put(new THREE.BoxGeometry(4.2, 2.6, 4.2), 1.9); put(new THREE.BoxGeometry(3.4, .8, 3.4), 3.6);
    put(new THREE.CylinderGeometry(.78, .95, 20.4, 18), 14.2); put(new THREE.CylinderGeometry(1.25, .8, 1.5, 18), 25.15); put(new THREE.BoxGeometry(2.6, .45, 2.6), 26.1);
    put(new THREE.CylinderGeometry(.32, .45, 2.2, 10), 27.4, pb); put(new THREE.SphereGeometry(.26, 10, 8), 28.75, pb);
    { const q = new THREE.CylinderGeometry(.035, .035, 3.2, 6); q.rotateZ(.25); put(q, 28.4, pb); } { const q = new THREE.TorusGeometry(.32, .05, 6, 14); q.translate(.5, 0, 0); put(q, 29.2, pb); }
    g.add(new THREE.Mesh(mergeGeometries(parts), gran), new THREE.Mesh(mergeGeometries(pb), bron)); } }
function buildMarquis(pk, g, W3){ const T = pk.blds.find(b => b.mq === 'tower'); if (!T) return; const base = Math.min(...pk.blds.filter(b => b.mq).map(b => b.base)) + .3;
  { const [dx, dy] = mqXY(-93.5, -24); MQ.zL = packGround(pk, dx, dy) + .05; } MQ.L = mqLayout(MQ.zL, base); const L = MQ.L;
  const P3 = (a, b, z) => W3(...mqXY(a, b), z), P3o = P3, mqXYo = mqXY, P3G = (a, b, z) => P3(...mqTG(a, b), z), P3Y = (a, b, z) => P3(...mqTY(a, b), z), em = (c, k = .3) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: .8 }); m.emissive = new THREE.Color(c).multiplyScalar(k); return m; };
  const tri = (arr, uvs, p, q, r, s, u) => { arr.push(...p, ...q, ...r, ...p, ...r, ...s); if (uvs) uvs.push(...u); };
  const mesh = (pos, m, uv, shadow = true) => { if (!pos.length) return null; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals(); const me = new THREE.Mesh(geo, m); me.castShadow = shadow; me.receiveShadow = shadow; g.add(me); return me; };
  // the tower and its podium: on a 1.5 m grid inside their real footprints, each column as tall as its tier (the podium 6 floors); walls only where
  // a neighbor is lower, seen from outside only (so from inside the lobby you see out through the glass)
  { const cs = 1.5, A0 = -93.9, B0 = -86.7, NA = 54, NB = 109, H = new Float32Array(NA*NB), pods = pk.blds.filter(b => b.mq === 'pod'), PODH = 20.2;
    for (let j = 0; j < NB; j++) for (let i = 0; i < NA; i++){ const a = A0 + (i + .5)*cs, b = B0 + (j + .5)*cs, [x, y] = mqXY(a, b); H[j*NA + i] = inPoly(T.p, x, y) ? mqTowerH(a, b) : pods.some(p => inPoly(p.p, x, y)) ? PODH : 0; }
    // (inside the hotel's outline the map has no part over the block east of the guest elevators, from the gift shop down past the escalators to the
    //  meeting levels: it was a hole down to the street, its granite walls standing up in the lobby's halls. It's the podium, under its roof)
    for (let j = 0; j < NB; j++) for (let i = 0; i < NA; i++){ const a = A0 + (i + .5)*cs, b = B0 + (j + .5)*cs; if (!H[j*NA + i] && a > -40.5 && a < -26.5 && b > -77 && b < -44) H[j*NA + i] = PODH; }
    const hAt = (i, j) => i < 0 || j < 0 || i >= NA || j >= NB ? 0 : H[j*NA + i], wall = [], wuv = [], pw = [], puv = [], roof = [], crown = [], cuv = [], gw = [], guv = [], vc = [];
    // (the porte-cochère on Mission Street, from Street View at 760 Mission: cars drive in under the spur, 13.5 m wide, 9 m deep and 6.5 m high,
    //  between polished maroon granite walls; the hotel's glass doors at the back. The rest of the street fronts: that granite up to about 8.5 m)
    const PCH = 6.5, voidAt = (i, j) => i >= 26 && i <= 34 && j >= 1 && j <= 6, GR = 8.5;
    for (let j = 0; j < NB; j++) for (let i = 0; i < NA; i++){ const h = H[j*NA + i]; if (!h) continue; const a0 = A0 + i*cs, a1 = a0 + cs, b0 = B0 + j*cs, b1 = b0 + cs, pod = h <= 25, vd = voidAt(i, j);
      tri(roof, null, P3(a0, b0, base + h), P3(a1, b0, base + h), P3(a1, b1, base + h), P3(a0, b1, base + h));
      if (vd) tri(vc, null, P3(a0, b0, base + PCH), P3(a0, b1, base + PCH), P3(a1, b1, base + PCH), P3(a1, b0, base + PCH));   // (its ceiling)
      for (const [ni, nj, side] of [[i - 1, j, 0], [i + 1, j, 1], [i, j - 1, 2], [i, j + 1, 3]]){ let nh = hAt(ni, nj); const nv = !vd && voidAt(ni, nj); if (nh >= h && !nv) continue;
        let z0 = nh, z1 = h; if (nv){ z0 = 0; z1 = PCH; } else if (vd && !nh) z0 = PCH;   // (the walls round the porte-cochère, facing in; its open front)
        if (side === 0 && !nh && a0 < -92 && b0 > -37.5 && b1 < 8) z0 = 5.5;   // (the tall glass front on 4th Street, under the tower: the lobby)
        const [p, q] = side === 0 ? [[a0, b1], [a0, b0]] : side === 1 ? [[a1, b0], [a1, b1]] : side === 2 ? [[a0, b0], [a1, b0]] : [[a1, b1], [a0, b1]], along = side < 2 ? [p[1], q[1]] : [p[0], q[0]];
        const U0 = along[0]/(pod ? 3 : 12), U1 = along[1]/(pod ? 3 : 12), quad = (A, Bu, za, zb, k = 1, Ua = U0, Ub = U1) => tri(A, Bu, P3(p[0], p[1], base + za), P3(q[0], q[1], base + za), P3(q[0], q[1], base + zb), P3(p[0], p[1], base + zb), [Ua, za/k, Ub, za/k, Ub, zb/k, Ua, za/k, Ub, zb/k, Ua, zb/k]), G0 = along[0]/1.5, G1 = along[1]/1.5;
        if (nv){ quad(gw, guv, 0, PCH, 1.5, G0, G1); continue; }
        if (!nh && z0 < GR){ quad(gw, guv, z0, GR, 1.5, G0, G1); z0 = GR; }   // (the maroon granite at the foot of the street fronts)
        if (pod) quad(pw, puv, z0, z1); else { const ZC = 96; if (z0 < ZC) quad(wall, wuv, z0, Math.min(z1, ZC)); if (z1 > ZC) quad(crown, cuv, Math.max(z0, ZC), z1); } } }
    mesh(gw, new THREE.MeshStandardMaterial({ map: placeTexture('marqgran'), roughness: .3, metalness: .1 }), guv); mesh(vc, std(0xf2efe8, .9), null, false);   // (up top, from the 33rd floor, the jukebox: mostly glass between the piers)
    const twr = canvasTex(512, 128, (x, w, h) => { for (let k = 0; k < 3; k++){ const o = k*128; x.fillStyle = '#ddd5c4'; x.fillRect(o, 0, 128, h); x.fillStyle = '#7d7468'; x.fillRect(o + 26, 30, 76, 66); x.fillStyle = '#2b3a47'; x.fillRect(o + 31, 35, 66, 56); x.fillStyle = '#4d6a80'; x.fillRect(o + 31, 35, 66, 10); x.fillStyle = '#f1ede4'; x.fillRect(o, 0, 7, h); x.fillRect(o + 22, 96, 84, 5); }
      x.fillStyle = '#e6dfd2'; x.fillRect(384, 0, 128, h); { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9db3c4'); gr.addColorStop(.55, '#5f7d96'); gr.addColorStop(1, '#3f5a72'); x.fillStyle = gr; x.fillRect(400, 0, 96, h); }
      x.fillStyle = '#d5dde2'; x.fillRect(400, 0, 96, 3); x.fillRect(400, 62, 96, 2); x.fillRect(447, 0, 2, h); x.fillRect(400, 0, 2, h); x.fillRect(494, 0, 2, h); });   // (cream precast bays and, every fourth bay, a slot of silvery mirror glass on a fine grid, as in the photos)
    mesh(wall, new THREE.MeshStandardMaterial({ map: twr, roughness: .6, metalness: .05 }), wuv);
    const ctx = canvasTex(512, 128, (x, w, h) => { for (let k = 0; k < 2; k++){ const o = k*128; x.fillStyle = '#ddd5c4'; x.fillRect(o, 0, 128, h); x.fillStyle = '#7d7468'; x.fillRect(o + 36, 34, 56, 58); x.fillStyle = '#2b3a47'; x.fillRect(o + 40, 38, 48, 50); x.fillStyle = '#f1ede4'; x.fillRect(o, 0, 7, h); }   // (Nov 29, from the photo: up the crown the cream piers, with their small square windows, are as wide as the glass between them)
      for (let k = 2; k < 4; k++){ const o = k*128; x.fillStyle = '#4f6f8a'; x.fillRect(o, 0, 128, h); x.fillStyle = '#93adc0'; x.fillRect(o, 0, 128, 40); x.fillStyle = '#4f7391'; x.fillRect(o, 64, 128, 18); x.fillStyle = '#c9d2d8'; x.fillRect(o, 0, 3, h); x.fillRect(o + 63, 0, 2, h); x.fillRect(o, 62, 128, 3); x.fillRect(o, 125, 128, 3); } });
    mesh(crown, new THREE.MeshStandardMaterial({ map: ctx, roughness: .25, metalness: .35 }), cuv); mesh(pw, new THREE.MeshStandardMaterial({ map: placeTexture('marqpod'), roughness: .8 }), puv); mesh(roof, std(0xb9b4aa, .85)); }
  // the jukebox: glass barrel vaults over each setback, ending in a half-round fan window (rays and rings, as in the photos): down the spur to Mission,
  // along the wing to 4th Street, and the two big ones on the crown each way
  { const fanTex = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#3f6b8e'; x.fillRect(0, 0, w, h); x.fillStyle = '#6f9ab8'; x.beginPath(); x.arc(64, 64, 64, Math.PI, 0); x.arc(64, 64, 44, 0, Math.PI, true); x.fill(); x.strokeStyle = '#e8e2d4'; x.lineWidth = 3;
      for (let k = 0; k <= 12; k++){ const t = Math.PI + k*Math.PI/12; x.beginPath(); x.moveTo(64 + Math.cos(t)*10, 64 + Math.sin(t)*10); x.lineTo(64 + Math.cos(t)*64, 64 + Math.sin(t)*64); x.stroke(); }
      for (const r of [10, 26, 44, 62]){ x.beginPath(); x.arc(64, 64, r, Math.PI, 0); x.stroke(); } }, false);
    const vTex = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#3a6286'; x.fillRect(0, 0, w, h); x.fillStyle = '#7aa2bf'; x.fillRect(0, 0, w, 40); x.strokeStyle = '#d8d6cf'; x.lineWidth = 3; for (let i = 0; i <= w; i += 32){ x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } });
    const fanM = new THREE.MeshStandardMaterial({ map: fanTex, metalness: .45, roughness: .15, side: THREE.DoubleSide }), vaultM = new THREE.MeshStandardMaterial({ map: vTex, metalness: .45, roughness: .2, side: THREE.DoubleSide }), frameM = std(0xe4ddcf, .7), fans = [], vaults = [], frames = [], fansG = [], vaultsG = [];
    // (the big one over The View Lounge is real glass you can see out of: bronze ribs fanning out and curving in overhead, as in the lounge photos)
    const fanG = canvasTex(512, 512, (x, w, h) => { x.fillStyle = 'rgba(120,160,190,.28)'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3b3128'; x.lineWidth = 7; const c = 256;
        for (let k = 0; k <= 12; k++){ const t = Math.PI + k*Math.PI/12; x.beginPath(); x.moveTo(c + Math.cos(t)*30, c + Math.sin(t)*30); x.lineTo(c + Math.cos(t)*256, c + Math.sin(t)*256); x.stroke(); }
        x.lineWidth = 9; for (const r of [30, 110, 180, 250]){ x.beginPath(); x.arc(c, c, r, Math.PI, 0); x.stroke(); } x.clearRect(0, c + 2, w, h); }, false);
    const vG = canvasTex(256, 256, (x, w, h) => { x.fillStyle = 'rgba(120,160,190,.25)'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3b3128'; x.lineWidth = 8; for (let i = 0; i <= w; i += 64){ x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); x.moveTo(0, h); x.lineTo(w, h); x.stroke(); });
    const glassFanM = new THREE.MeshStandardMaterial({ map: fanG, transparent: true, depthWrite: false, metalness: .3, roughness: .08, side: THREE.DoubleSide }), glassVaultM = new THREE.MeshStandardMaterial({ map: vG, transparent: true, depthWrite: false, metalness: .3, roughness: .08, side: THREE.DoubleSide });
    // (each tier's front, at its top; Nov 30: the biggest, the one The View Lounge looks out of, faces 4th Street, as in the hotel's photo and Google's 3D view.
    //  Under each fan a glass bay narrows down the face to a point, the 'jukebox' look in the photos from Yerba Buena Gardens)
    const podsF = pk.blds.filter(q => q.mq === 'pod'), hAtAB = (a, b) => { const [x, y] = mqXY(a, b); return inPoly(T.p, x, y) ? mqTowerH(a, b) : podsF.some(q => inPoly(q.p, x, y)) ? 20.2 : 0; }, cones = [], hoods = [];
    for (const [a, b, z, r, da, db, Lv] of [[-48.15, -85.2, 24.5, 5.5, 0, -1, 4.8], [-48.4, -80, 48, 4, 0, -1, 5], [-48.4, -75, 57, 4, 0, -1, 5], [-48.4, -70, 66, 4, 0, -1, 5], [-48.4, -65, 75, 4.5, 0, -1, 5], [-48.4, -60, 105, 5, 0, -1, 7], [-48.4, -45.1, 116, 6, 0, -1, 3],
      [-52, -32.85, 116, 8, -1, 0, 6], [-43, -42, 116, 6, 0, -1, 5], [-43, -36, 126, 6.5, 0, -1, 6], [-41, -12, 116, 6, 0, 1, 5], [-43, -18, 126, 6.5, 0, 1, 6],   // (set into the crown's faces)
      [-92.4, -23.85, 48, 4.5, -1, 0, 9], [-75, -30.3, 82, 4, -1, 0, 9], [-65, -30.3, 100, 4.5, -1, 0, 8.6], [-56.4, -30.3, 116, 5, -1, 0, 4]]){
      const [dx, dy] = mqXY(da, db), rot = Math.atan2(dx, -dy), at = P3(a, b, base + z), place = q => { q.rotateY(rot); q.translate(...at); return q; };
      const big = a === -52 && b === -32.85;
      { const below = hAtAB(a + da*1.2, b + db*1.2), hc = Math.min(r*2.3, z - below - .6); if (hc > 2 && z > 30){ const q = new THREE.ConeGeometry(r*.8, hc, 16, 1, true, -Math.PI/2, Math.PI); q.rotateZ(Math.PI); q.translate(0, -hc/2, .02); cones.push(place(q)); } }
      { const q = new THREE.TorusGeometry(r + .35, .42, 6, 20, Math.PI); q.translate(0, 0, .12); hoods.push(place(q)); }
      { const q = new THREE.CylinderGeometry(r, r, Lv, 20, 1, true, -Math.PI/2, Math.PI); q.rotateX(-Math.PI/2); q.translate(0, 0, -Lv/2 + .02); (big ? vaultsG : vaults).push(place(q)); }   // (the vault runs back from the fan window, over the setback)
      { const q = new THREE.CircleGeometry(r, 20, 0, Math.PI); q.translate(0, 0, .03); (big ? fansG : fans).push(place(q)); }
      { const q = new THREE.TorusGeometry(r, .22, 6, 20, Math.PI); q.translate(0, 0, .05); frames.push(place(q)); } }
    for (const [arr, m] of [[vaults, vaultM], [fans, fanM], [frames, frameM], [vaultsG, glassVaultM], [fansG, glassFanM], [cones, vaultM], [hoods, std(0xd9d0c0, .75)]]){ if (!arr.length) continue; const me = new THREE.Mesh(mergeGeometries(arr.map(q => q.index ? q.toNonIndexed() : q)), m); me.castShadow = true; g.add(me); } }
  // the street fronts: tall glass on 4th Street with the doors and a canopy, the Mission Street doors; signs (names as text)
  const signs = [];
  { const glass = new THREE.MeshStandardMaterial({ color: 0x2c3e4a, metalness: .5, roughness: .1, transparent: true, opacity: .55, side: THREE.DoubleSide }), mull = std(0x3b3f44, .4, .6), gl = [], mu = [];
    const front = (a, b0, b1, gap) => { for (let b = b0; b < b1 - .01; b += 1.5){ const e = Math.min(b1, b + 1.5); if (gap && e > gap[0] + .01 && b < gap[1] - .01) continue; tri(gl, null, P3(a, b, base), P3(a, e, base), P3(a, e, base + 5.5), P3(a, b, base + 5.5)); const q = new THREE.BoxGeometry(.12, 5.5, .12); q.translate(...P3(a - .02, b, base + 2.75)); mu.push(q); } };
    front(-92.4, -36.9, -10.7, [-27, -21]); front(-92.4, -10.7, 7.6);   // (and B55's windows on 4th Street) { const q = new THREE.BoxGeometry(.2, .3, 26.2); q.rotateY(Math.PI/4); q.translate(...P3(-92.45, -23.8, base + 5.4)); mu.push(q); }
    for (let a = -54.9; a < -41.41; a += 1.5){ const e = Math.min(-41.4, a + 1.5); tri(gl, null, P3(e, -76.25, base), P3(a, -76.25, base), P3(a, -76.25, base + 3.4), P3(e, -76.25, base + 3.4)); const q = new THREE.BoxGeometry(.1, 3.4, .1); q.translate(...P3(a, -76.3, base + 1.7)); mu.push(q); }   // (the glass doors at the back of the porte-cochère)
    { const q = new THREE.BoxGeometry(13.5, .25, .2); q.rotateY(Math.PI/4); q.translate(...P3(-48.15, -76.3, base + 3.45)); mu.push(q); }
    // (over the porte-cochère, as at 760 Mission: a white band with the name, then a tall glass bay with three flags out over the street)
    for (let a = -53.4; a < -42.91; a += 1.5){ const e = a + 1.5; tri(gl, null, P3(a, -85.25, base + 9.4), P3(e, -85.25, base + 9.4), P3(e, -85.25, base + 19.6), P3(a, -85.25, base + 19.6)); const q = new THREE.BoxGeometry(.14, 10.2, .14); q.translate(...P3(a, -85.3, base + 14.5)); mu.push(q); }
    mesh(gl, glass, null, false); g.add(new THREE.Mesh(mergeGeometries(mu.map(q => q.index ? q.toNonIndexed() : q)), mull));
    const bronze = std(0x4a3f35, .5, .4), can = [];
    { const q = new THREE.BoxGeometry(4, .35, 9); q.rotateY(Math.PI/4); q.translate(...P3(-94.4, -24, base + 4.3)); can.push(q); }   // (the canopy over the 4th Street doors)
    { const q = new THREE.BoxGeometry(3.8, .02, 8.8); q.rotateY(Math.PI/4); q.translate(...P3(-94.4, -24, base + 4.11)); g.add(new THREE.Mesh(q, new THREE.MeshBasicMaterial({ color: 0xffd9a3 }))); }   // (its warm-lit underside)
    { const q = new THREE.BoxGeometry(14.6, 1.6, .25); q.rotateY(Math.PI/4); q.translate(...P3(-48.15, -85.32, base + 7.3)); g.add(new THREE.Mesh(q, std(0xf2efe8, .6))); }   // (the white band over the porte-cochère)
    for (const a of [-51.6, -48.15, -44.7]){ const q = new THREE.CylinderGeometry(.05, .05, 4.2, 6); q.rotateX(.7); q.translate(0, 0, 0); const [dx, dy] = mqXY(0, -1); const pole = new THREE.Mesh(q, std(0xd9d9d9, .4, .6)); pole.position.set(...P3(a, -86.5, base + 10.6)); pole.rotation.y = Math.atan2(dx, -dy); g.add(pole);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .95), new THREE.MeshStandardMaterial({ color: a < -50 ? 0x8b1a2b : a > -46 ? 0xf3f3f3 : 0x1f3a7a, side: THREE.DoubleSide, roughness: .9 })); fl.position.set(...P3(a, -87.9, base + 11.2)); fl.rotation.y = Math.atan2(dx, -dy) + Math.PI/2; g.add(fl); }   // (flags on poles out over the sidewalk: colors a guess)
    for (const [a, b] of [[-96.2, -28.3], [-96.2, -19.7]]){ const q = new THREE.CylinderGeometry(.12, .12, 4.2, 8); q.translate(...P3(a, b, packGround(pk, ...mqXY(a, b)) + 2.1)); can.push(q); }
    g.add(new THREE.Mesh(mergeGeometries(can.map(q => q.index ? q.toNonIndexed() : q)), bronze));
    signs.push({ t: 'MARRIOTT MARQUIS', a: -96.45, b: -24, z: base + 4.3, da: -1, db: 0, w: 8.6, bg: '#e6dccb', fg: '#a3162c' },   // (red letters on the stone band over the doors, as in the hotel's photo)
       { t: 'MARRIOTT MARQUIS', a: -48.15, b: -85.5, z: base + 7.3, da: 0, db: -1, w: 7.2, bg: '#f2efe8', fg: '#3a3330' },   // (the name on the white band over the porte-cochère, from Street View)
      { t: 'B55 Craft House & Kitchen', a: -92.5, b: -2, z: base + 3.6, da: -1, db: 0, w: 6, bg: '#1c1c1c', fg: '#e9b65c' }, { t: 'Mission Street Pantry', a: -70, b: -85.3, z: base + 3.6, da: 0, db: -1, w: 6, bg: '#30402f', fg: '#f3ead6' }); }
  // glass pyramids over the podium roof: the Atrium's roof, set in from 4th and Mission (seen from the tower; the satellite view shows them)
  { const geos = []; const top = base + 20.2;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++){ const q = new THREE.ConeGeometry(2.6, 2.2, 4, 1); q.rotateY(Math.PI/4 + Math.PI/4); q.translate(...P3(-79.35 + i*3.8, -62.75 + j*3.5, top + 1.1)); geos.push(q); }
    g.add(new THREE.Mesh(mergeGeometries(geos), new THREE.MeshStandardMaterial({ color: 0x6f8ea6, metalness: .5, roughness: .15, side: THREE.DoubleSide }))); }   // (both sides: they're the Atrium's glass roof, seen from under it too)
  // inside: floors, ceilings and walls of every room, cut open where a doorway or the next room joins it
  const KM = {}, kmat = k => KM[k] || (KM[k] = (() => { const m = new THREE.MeshStandardMaterial({ map: placeTexture('mq_' + k), roughness: k === 'stone' ? .35 : k === 'lobby' ? .16 : .95, metalness: k === 'lobby' ? .1 : 0, side: THREE.DoubleSide }); m.emissive = new THREE.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = k === 'lobby' ? .1 : .28; return m; })());
  const wallM = em(0xd8cdb8, .32), ceilM = em(0xf1ede4, .4), railM = new THREE.MeshStandardMaterial({ color: 0x9fb8c4, transparent: true, opacity: .35, side: THREE.DoubleSide }); wallM.side = ceilM.side = THREE.DoubleSide;
  const lamps = [];
  for (const V of L.levels){ const fl = {}, wl = [], cl = [], rl = [];
    for (const q of V.rects){ const k = q.k || 'plain'; (fl[k] || (fl[k] = { p: [], u: [] })); const F = k === 'stone' ? 2 : k === 'lobby' ? 2.4 : 2.5;
      if (q.nf){ const S = MQ_STAIR, H = [[0, -S.half], [0, S.half], [S.len, S.half], [S.len, -S.half]].map(([u, p]) => new THREE.Vector2(...S.at(u, p))), C = [[q.a0, q.b0], [q.a1, q.b0], [q.a1, q.b1], [q.a0, q.b1]].map(([a, b]) => new THREE.Vector2(a, b)), pts = [...C, ...H];   // (the floor round the stair well)
        for (const t of THREE.ShapeUtils.triangulateShape(C, [H])) for (const i of t){ const v = pts[i]; fl[k].p.push(...P3(v.x, v.y, V.z + .02)); fl[k].u.push(v.x/F, v.y/F); } }
      else tri(fl[k].p, fl[k].u, P3(q.a0, q.b0, V.z + .02), P3(q.a1, q.b0, V.z + .02), P3(q.a1, q.b1, V.z + .02), P3(q.a0, q.b1, V.z + .02), [q.a0/F, q.b0/F, q.a1/F, q.b0/F, q.a1/F, q.b1/F, q.a0/F, q.b0/F, q.a1/F, q.b1/F, q.a0/F, q.b1/F]);
      if (!q.n && !q.d){ tri(cl, null, P3(q.a0, q.b0, V.z + q.c), P3(q.a0, q.b1, V.z + q.c), P3(q.a1, q.b1, V.z + q.c), P3(q.a1, q.b0, V.z + q.c));
        const sp = q.c > 6 ? 4 : 3.2; if (q.tray); else if (V.slots && q.k === 'lobby'){ for (let a = q.a0 + 1.4; a < q.a1 - .6; a += 2.8) for (let b = q.b0 + 1.6; b < q.b1 - 1; b += 3.6){ if (mqDeskHole(a, b) || Math.hypot(a - MQ_DESK.c[0], b - MQ_DESK.c[1]) > 7.6 && Math.atan2(b - MQ_DESK.c[1], a - MQ_DESK.c[0]) > MQ_DESK.t0 && b > -27 && a < -63) continue;
            const d = new THREE.PlaneGeometry(.09, 2.2); d.rotateX(Math.PI/2); d.rotateY(Math.PI/4 + Math.PI/2); d.translate(...P3(a, b, V.z + q.c - .02)); lamps.push(d); } }   // (Dec 2026: the lobby's long slot lights, not round cans)
        else if (q.c > 2.6) for (let a = q.a0 + sp/2; a < q.a1; a += sp) for (let b = q.b0 + sp/2; b < q.b1; b += sp){ const d = q.k === 'ggc' ? new THREE.PlaneGeometry(.17, .17) : new THREE.CircleGeometry(q.c > 6 ? .45 : .22, 10); d.rotateX(Math.PI/2); d.translate(...P3(a, b, V.z + q.c - .02)); lamps.push(d); } }   // (the ceiling lights)
      // each edge: [fixed axis, value, from, to, which side the room is]
      for (const [ax, v, s0, s1] of [['a', q.a0, q.b0, q.b1], ['a', q.a1, q.b0, q.b1], ['b', q.b0, q.a0, q.a1], ['b', q.b1, q.a0, q.a1]]){ if (ax === 'a' && v === q.a0 && q.g) continue; if (ax === 'b' && ((v === q.b0 && q.gb0) || (v === q.b1 && q.gb1))) continue; if (q.noWalls || (ax === 'a' && v === q.a1 && q.ga1)) continue; if (q.open && ax === 'a') continue;
        let segs = [[s0, s1, 0]];   // (0: a full wall, a number: a lintel down to there, -1: a glass rail)
        const cut = (c0, c1, kind) => { const out = []; for (const [x0, x1, k0] of segs){ if (c1 <= x0 || c0 >= x1 || k0 !== 0){ out.push([x0, x1, k0]); continue; } if (c0 > x0) out.push([x0, c0, 0]); out.push([Math.max(x0, c0), Math.min(x1, c1), kind]); if (c1 < x1) out.push([c1, x1, 0]); } segs = out; };
        for (const o of V.rects){ if (o === q) continue; const ov = ax === 'a' ? (Math.abs(o.a1 - v) < .06 || Math.abs(o.a0 - v) < .06) && !(Math.abs(o.a0 - v) < .06 && Math.abs(o.a1 - v) < .06) : (Math.abs(o.b1 - v) < .06 || Math.abs(o.b0 - v) < .06);
          if (!ov) continue; const [c0, c1] = ax === 'a' ? [o.b0, o.b1] : [o.a0, o.a1]; if (c1 <= s0 || c0 >= s1) continue; cut(Math.max(s0, c0), Math.min(s1, c1), o.d || q.d ? Math.min(o.c, q.c) : o.c >= q.c ? 99 : o.c); }
        for (const R of L.ramps){ const on = ax === 'a' ? (Math.abs(R[0] - v) < .06 || Math.abs(R[2] - v) < .06) : (Math.abs(R[1] - v) < .06 || Math.abs(R[3] - v) < .06); if (!on) continue; const [c0, c1] = ax === 'a' ? [R[1], R[3]] : [R[0], R[2]]; if (c1 <= s0 || c0 >= s1) continue;
          const ax2 = R[8] === 'a' ? 'a' : 'b', zr = ax === ax2 ? R[4] + (R[5] - R[4])*(ax2 === 'a' ? (v - R[0])/(R[2] - R[0]) : (v - R[1])/(R[3] - R[1])) : null; cut(Math.max(s0, c0), Math.min(s1, c1), zr != null && Math.abs(zr - V.z) < .5 ? 99 : -1); }
        for (const [x0, x1, k] of segs){ const at = s => ax === 'a' ? [v, s] : [s, v]; if (k === 99) continue; const zb = k === -1 ? V.z : k > 0 ? V.z + k : V.z, zt = k === -1 ? V.z + 1.1 : V.z + q.c; if (zt - zb < .05) continue;
          tri(k === -1 ? rl : wl, null, P3(...at(x0), zb), P3(...at(x1), zb), P3(...at(x1), zt), P3(...at(x0), zt)); } } }
    for (const [k, f] of Object.entries(fl)){ const me = mesh(f.p, kmat(k), f.u, false); if (me) me.receiveShadow = false; }
    mesh(wl, V.wallC ? (KM['w' + V.wallC] || (KM['w' + V.wallC] = (() => { const m = em(V.wallC, .3); m.side = THREE.DoubleSide; return m; })())) : wallM, null, false); mesh(cl, ceilM, null, false); mesh(rl, railM, null, false); }
  if (lamps.length) g.add(new THREE.Mesh(mergeGeometries(lamps.map(q => q.index ? q.toNonIndexed() : q)), new THREE.MeshBasicMaterial({ color: 0xfff1d6 })));
  // escalators: steps, glass sides and black handrails
  { const stepM = new THREE.MeshStandardMaterial({ color: 0x5d6166, roughness: .45, metalness: .6, side: THREE.DoubleSide }), sideM = new THREE.MeshStandardMaterial({ color: 0xa9c2cc, transparent: true, opacity: .4, side: THREE.DoubleSide }), hand = std(0x151515, .4), st = [], sd = [], hd = [], cp = [], rl = [], nw = [];
    // (the stairs from the lobby: two escalators either side of a carpeted stair with stainless rails and marble newels, from visitor photos, Dec 2026)
    const rod = (P, aa, b0, b1, z0, z1, h, arr, r) => { const [xa, ya] = P(aa, b0), [xb, yb] = P(aa, b1), A = new THREE.Vector3(...W3(xa, ya, z0 + h)), B = new THREE.Vector3(...W3(xb, yb, z1 + h)), q = new THREE.CylinderGeometry(r, r, A.distanceTo(B), 8);
      q.rotateX(Math.PI/2); q.lookAt(B.clone().sub(A)); q.translate(...A.clone().add(B).multiplyScalar(.5).toArray()); arr.push(q); };
    for (const RR of L.ramps){ const [, , , , z0, z1, , kind, axis] = RR; if (kind === 'stair') continue; const sw = axis === 'a', [a0, b0, a1, b1] = sw ? [RR[1], RR[0], RR[3], RR[2]] : RR, P3 = sw ? (u, v, z) => P3o(v, u, z) : P3o, mqXY = sw ? (u, v) => mqXYo(v, u) : mqXYo, w = a1 - a0, lanes = Math.max(1, Math.round(w/1.7));   // (along a: drawn with the axes swapped)
      const LN = kind === 'escstair' ? [[0, .195, 'e'], [.195, .39, 'e'], [.39, .61, 's'], [.61, .805, 'e'], [.805, 1, 'e']].map(([f0, f1, k]) => [a0 + f0*w, a0 + f1*w, k]) : Array.from({ length: lanes }, (_, l) => [a0 + l*w/lanes, a0 + (l + 1)*w/lanes, 'e']);
      for (const [e0, e1, lk] of LN){ const la0 = e0 + .08, la1 = e1 - .08, n = Math.ceil(Math.abs(z1 - z0)/.2);
        if (lk === 's'){ const ns = Math.ceil(Math.abs(z1 - z0)/.17);   // (the stair: carpeted treads and risers, a stainless rail each side, marble newels at the foot)
          for (let s = 0; s < ns; s++){ const f0 = s/ns, f1 = (s + 1)/ns, bA = b0 + (b1 - b0)*f0, bB = b0 + (b1 - b0)*f1, zA = z0 + (z1 - z0)*f0, zB = z0 + (z1 - z0)*f1, zs = Math.max(zA, zB), lo = Math.min(zA, zB), bS = zA > zB ? bB : bA;
            tri(cp, null, P3(e0, bA, zs), P3(e1, bA, zs), P3(e1, bB, zs), P3(e0, bB, zs)); tri(cp, null, P3(e0, bS, lo), P3(e1, bS, lo), P3(e1, bS, zs), P3(e0, bS, zs)); }
          for (const aa of [e0 + .1, e1 - .1]){ rod(mqXY, aa, b0, b1, z0, z1, .9, rl, .025); const zl = Math.min(z0, z1), bl = z0 < z1 ? b0 : b1, dir = z0 < z1 ? 1 : -1;
            for (let k = 0; k <= 6; k++){ const bb = b0 + (b1 - b0)*k/6, zz = z0 + (z1 - z0)*k/6; const q = new THREE.CylinderGeometry(.02, .02, .9, 6); q.translate(...P3(aa, bb, zz + .45)); rl.push(q); }
            const q = new THREE.BoxGeometry(.3, 1, .3); q.translate(...P3(aa, bl + dir*.2, zl + .5)); nw.push(q); }
          continue; }
        for (let s = 0; s < n; s++){ const f0 = s/n, f1 = (s + 1)/n, bA = b0 + (b1 - b0)*f0, bB = b0 + (b1 - b0)*f1, zA = z0 + (z1 - z0)*f0, zB = z0 + (z1 - z0)*f1, zs = Math.max(zA, zB);
          tri(st, null, P3(la0, bA, zs), P3(la1, bA, zs), P3(la1, bB, zs), P3(la0, bB, zs)); const lo = Math.min(zA, zB); if (zs - lo > .01){ const bS = zA > zB ? bB : bA; tri(st, null, P3(la0, bS, lo), P3(la1, bS, lo), P3(la1, bS, zs), P3(la0, bS, zs)); } }
        for (const aa of [la0, la1]){ tri(sd, null, P3(aa, b0, z0), P3(aa, b1, z1), P3(aa, b1, z1 + 1), P3(aa, b0, z0 + 1)); const L2 = Math.hypot(b1 - b0, z1 - z0), q = new THREE.BoxGeometry(.08, .08, L2), [xa, ya] = mqXY(aa, b0), [xb, yb] = mqXY(aa, b1), A = new THREE.Vector3(...W3(xa, ya, z0 + 1)), B = new THREE.Vector3(...W3(xb, yb, z1 + 1));
          q.lookAt(B.clone().sub(A)); q.translate(...A.clone().add(B).multiplyScalar(.5).toArray()); hd.push(q);
          tri(sd, null, P3(aa, b0, z0 - .9), P3(aa, b1, z1 - .9), P3(aa, b1, z1), P3(aa, b0, z0)); } } }
    mesh(st, stepM, null, false); mesh(sd, sideM, null, false); g.add(new THREE.Mesh(mergeGeometries(hd.map(q => q.index ? q.toNonIndexed() : q)), hand));
    mesh(cp, std(0x3e3442, .95), null, false); if (rl.length) g.add(new THREE.Mesh(mergeGeometries(rl.map(q => q.index ? q.toNonIndexed() : q)), std(0xc8ccd0, .25, .9))); if (nw.length) g.add(new THREE.Mesh(mergeGeometries(nw.map(q => q.index ? q.toNonIndexed() : q)), std(0x6b5440, .3, .1))); }
  // (Yerba Buena Ballroom kept open and clean post-conference)
  // the lobby: front desk, the escalator well's glass, sofas
  { const zL = L.zL, desk = [], sofa = [], box = (arr, a, b, z, la, lb, h) => { const q = new THREE.BoxGeometry(la, h, lb); q.rotateY(Math.PI/4); q.translate(...P3(a, b, z + h/2)); arr.push(q); };
    signs.push(...mqLobbyDecor(g, P3, L));
     }
  mqUpstairsDecor(g, P3, L);
  mqMeetDecor(g, P3, L); signs.push(...mqRegDecor(g, P3, L), ...mqPlanDecor(g, P3, L)); signs.push(...mqGGDecor(g, P3G, { ...L, levels: L.levels.map((V, i) => i === 1 ? { blocks: { push: (...ks) => V.blocks.push(...ks.map(k => mqTBlk(k, mqTG))) } } : V) }).map(sg => mqTSign(sg, mqTG)), ...mqAtriumDecor(g, P3, L), ...mqDiningDecor(g, P3, L));
    signs.push({ t: 'THE VIEW', sub: 'Lounge · 39th floor', a: -42.15, b: -39.82, z: L.zV + 3.2, da: 0, db: 1, w: 3.4, bg: '#1b1410', fg: '#e9d8a6' });
  // the meeting levels' signs: room names over the doors (by room name, as the hotel signs them); first laid out turned round (mqTG, mqTY)
  { const zG = L.zG, zY = L.zY, G = [], Y = [];
    for (const [b, n] of [[25.75, 'Golden Gate A'], [20.35, 'Golden Gate B'], [-7, 'Golden Gate C1'], [2.55, 'Golden Gate C2 · C3 →']]) G.push({ t: n.toUpperCase(), a: -75.15, b, z: zG + 2.62, da: -1, db: 0, w: 3.2, bg: '#3a2a20', fg: '#d9d1c4' });   // (lettered on the dark band over the doors, as in the photos)
    for (const [a, n] of [[-57, 'Golden Gate C2'], [-45, 'Golden Gate C3']]) G.push({ t: n, a, b: 1.45, z: zG + 2.5, da: 0, db: 1, w: 2.8 });
    G.push({ t: 'Golden Gate Ballroom', a: -75.15, b: 14, z: zG + 2.85, da: -1, db: 0, w: 4.8, bg: '#7a5c2a' });
    for (const b of [-32.7, -43.6, -53.9]) Y.push({ t: 'Yerba Buena Salons 7 & 8', a: -75.15, b, z: zY + 3.1, da: -1, db: 0, w: 3.8 });
    Y.push({ t: 'Yerba Buena Salons 1-6', a: -75.15, b: -71.9, z: zY + 3.1, da: -1, db: 0, w: 3.8 }, { t: 'Yerba Buena Ballroom', a: -75.15, b: -48.5, z: zY + 3.2, da: -1, db: 0, w: 8, bg: '#7a5c2a' },
      { t: 'Yerba Buena Ballroom Foyer', a: -86.6, b: -40, z: zY + 3.2, da: 1, db: 0, w: 6.4 }, { t: 'Escalator up to Golden Gate & the Lobby ↑', a: -80.35, b: -70.3, z: zY + 3.2, da: 0, db: 1, w: 6.4 },
      { t: 'North Registration A · B', a: -86.6, b: -57.5, z: zY + 2.6, da: 1, db: 0, w: 5 }, { t: 'Restrooms', a: -86.6, b: -66.5, z: zY + 2.6, da: 1, db: 0, w: 2.6 });
    for (const [b, n] of [[-25.15, 'Nob Hill D'], [-31.45, 'Nob Hill C'], [-38.25, 'Nob Hill B'], [-45.05, 'Nob Hill A']]) Y.push({ t: n, a: -86.75, b, z: zY + 2.85, da: 1, db: 0, w: 2.8 });
    Y.push({ t: 'Service Corridor', a: -29.65, b: -48.4, z: zY + 2.7, da: 1, db: 0, w: 3.4, bg: '#444', fg: '#ddd' }, { t: 'Salons 7 & 8', a: -30.1, b: -48.4, z: zY + 5.6, da: -1, db: 0, w: 8, bg: '#7a5c2a' }, { t: 'Salons 1-6', a: -32.2, b: -71.3, z: zY + 4.4, da: -1, db: 0, w: 6, bg: '#7a5c2a' });
    signs.push(...G.map(q => mqTSign(q, mqTG)), ...Y.map(q => mqTSign(q, mqTY)));
    // (and what's only in the real layout: the Prefunction, the escalators to the lobby, the Mission Tunnel Corridor, Salon 9, Salons 10-15)
    signs.push({ t: 'Golden Gate Prefunction', a: -49.3, b: -26.55, z: zG + 2.55, da: 0, db: -1, w: 4.4 },
      { t: 'Juniper', a: -33.75, b: -50.75, z: zG + 2.55, da: 0, db: 1, w: 2 }, { t: 'Willow', a: -47.6, b: -76.65, z: zG + 2.55, da: 0, db: 1, w: 2 }, { t: 'Walnut', a: -28, b: -76.65, z: zG + 2.55, da: 0, db: 1, w: 2 },
      { t: 'Laurel', a: -25.45, b: -56, z: zG + 2.55, da: -1, db: 0, w: 2 }, { t: 'Business Center', a: -25.45, b: -70, z: zG + 2.55, da: -1, db: 0, w: 2.6 },
      { t: 'Elevators', sub: 'Lobby · Guest Rooms', a: -47.05, b: -41.45, z: zG + 2.45, da: -1, db: 0, w: 2 }, { t: 'Elevators', sub: 'Lobby · Guest Rooms', a: -47.05, b: -31.7, z: zG + 2.45, da: -1, db: 0, w: 2.4 }, { t: 'Stairs & escalators up to the Lobby ↑', a: -33.7, b: -72.45, z: zG + 2.9, da: 0, db: -1, w: 4.2 },
      { t: 'Mission Tunnel Corridor ↓', sub: 'to the Yerba Buena Ballroom · Salons 1-15 · Nob Hill (Lower B2)', a: -31.75, b: -76.75, z: zG + 2.5, da: 0, db: 1, w: 4.6 },
      { t: '↑ Golden Gate Ballroom · the Lobby', a: -31.75, b: -112, z: zG + 2.4, da: 0, db: -1, w: 4.4 }, { t: 'Escalator down to the Yerba Buena Ballroom ↓', a: -31.75, b: -117.3, z: zG + 2.4, da: 0, db: 1, w: 4.4 },
      { t: 'Meeting levels ↓', sub: 'Golden Gate (B2) · Yerba Buena (Lower B2)', a: -38.2, b: -66.75, z: L.zL + 3.3, da: -1, db: 0, w: 4.4 });
    for (const b of [-190.25, -179.75]) signs.push({ t: 'Yerba Buena Salon 9', a: -36.4, b, z: zY + 2.85, da: 1, db: 0, w: 3.2 });
    signs.push({ t: 'Yerba Buena Salons 10-15', a: -36.4, b: -203.75, z: zY + 2.85, da: 1, db: 0, w: 3.8 }, { t: 'Salon 9', a: -36.7, b: -184.7, z: zY + 5.6, da: 1, db: 0, w: 7, bg: '#7a5c2a' }); }
  // a cable car waiting on the Powell & Market turntable (red and cream, POWELL & HYDE on its roof sign)
  { const cc = new THREE.Group(), [tx, ty] = [-307.8, -120.8], gh = packGround(pk, tx, ty), tt = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, .1, 28), std(0x6d5a48, .8)); tt.position.set(...W3(tx, ty, gh + .05)); g.add(tt);
    const body = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.6, 2.4), std(0xb71c1c, .5)); body.position.y = 1.3; cc.add(body); const top = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.4, 2.5), std(0xf3e5c0, .5)); top.position.y = 2.8; cc.add(top);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(8.8, .25, 2.7), std(0x3e2723, .6)); roof.position.y = 3.6; cc.add(roof);
    for (const z of [-1.25, 1.25]) for (const x of [-3.5, -1.2, 1.2, 3.5]){ const p = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.4, .08), std(0x3e2723, .6)); p.position.set(x, 2.8, z); cc.add(p); }
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(3, .5), new THREE.MeshBasicMaterial({ map: labelTex('POWELL & HYDE', '#111111', '#ffffff', 512, 86, 56), side: THREE.DoubleSide })); sg.position.set(0, 4, 0); cc.add(sg);
    cc.position.set(...W3(tx, ty, gh + .1)); cc.rotation.y = Math.PI/2 + .17; g.add(cc); }
  somaMarketDecor(pk, g, W3);   // (lined up with Powell Street, about 10 degrees west of north)
  // round the map: the rest of the city as plain ground at the edge's height (the real hills and skyline beyond come later), and the bay east of the Embarcadero
  { const [bx0, by0, bx1, by1] = pk.box, st = 60, R = 1500, XE = 1000, pos = [], hh = (x, y) => packE(pk, clamp(x, bx0 + 1, bx1 - 1), clamp(y, by0 + 1, by1 - 1)) - .5;
    for (let y0 = by0 - R; y0 < by1 + R; y0 += st) for (let x0 = bx0 - R; x0 < XE; x0 += st){ const x1 = Math.min(XE, x0 + st), y1 = y0 + st; if (x0 >= bx0 && x1 <= bx1 && y0 >= by0 && y1 <= by1) continue;
      tri(pos, null, W3(x0, y0, hh(x0, y0)), W3(x1, y0, hh(x1, y0)), W3(x1, y1, hh(x1, y1)), W3(x0, y1, hh(x0, y1))); }
    const me = mesh(pos, std(0x7f7b74, 1), null, false); if (me) me.receiveShadow = true;
    const wtr = new THREE.Mesh(new THREE.PlaneGeometry(8000, 9000), new THREE.MeshStandardMaterial({ color: 0x3f6f86, roughness: .25, metalness: .2 })); wtr.rotation.x = -Math.PI/2; wtr.position.set(...W3(XE + 4000 - 10, 0, -.15)); g.add(wtr); }
  somaPeople(g, pk, W3); mqSignMeshes(signs, g, W3); }
