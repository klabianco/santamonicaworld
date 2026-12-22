# San Diego Zoo • entrance to the giraffes

[22 December path review](public-paths.md) · [Matched game views](path-views/) · [Height and GPS comparisons](path-views/survey.html)

Reviewed 16 December 2026. Scope is the public walk through Front Street and the Outback to the Urban Jungle viewing fence. All estimates remain open accuracy issues. Use the [live walk](https://earthskip.com/?place=zoo&hour=12) to rehearse. Rely on posted signs and staff for current access and closures. [Compare six views](https://earthskip.com/docs/zoo/).

[Visitor behavior, hands and playtests](people.md) · [Path surfaces and clearances](paths.md) · [Sydney’s Grill, return paths and current measurements](sydney.md) · [Giraffe viewing rail and sign evidence](visitor-rail.md) · [Wayfinding update and sign photographs used for reference](signs.md) · [Current sign tests](https://earthskip.com/tests/zoo-benchmark.html?game&signs). The five original comparisons and timings below are a 13 December baseline.

[19 December walkthrough comparisons and remaining gaps](walkthrough-views.md)

## Evidence ledger

**Mapped** means anchored to a source feature in a specific projection. **Observed** means visible in an image, video or published by the venue. **Modeled** means derived by the simulator. **Estimated** means not field verified. The only independently checked numeric prices are those on the official pages. No tape, GNSS, inclinometer or on-site timing measurements are claimed.

| Area | Established | Still to verify or fix |
|---|---|---|
| Coordinates and orientation | Wild Walk v6 uses a local azimuthal equidistant grid, origin 32.7375° N, 117.151° W. X east, Z south. One unit per meter. | Coordinate precision is not survey accuracy. Check gate and both corners of the feeding rail by GNSS. The illustrated zoo map is rotated and stylized. |
| Terrain | v6 ground.bin is a 1001 × 901 USGS 3DEP smoothed grid sampled every meter, encoded in centimeters. Modeled walking elevations 87.5–90.6 m. | Check cross slopes and curbs, particularly at the bus stops. Older lidar cannot establish current grades. |
| Paths and forks | Entrance and Front Street use OSM 1126804580, 755054695/4, 253239208. Customer connector 1481425059 links to 1074916508 and the loop. Bus lanes 31274595 and 5945212 are foot=no. | Widths 3–8 m on this route are estimates. Survey the post-turnstile plaza, Sydney’s corner and the Outback detour. No stairs or accessibility certification inferred. |
| Distances | Ground projection of the selected line is 541.5 m. Shared controller at 1.4 m/s takes about 387 s with no stops. | Field track the same line in both directions. This is one route and may not be the shortest. |
| Entry | First-person eyes 1.65 m above sampled grade at (185.4,244.64), facing the central gate (170.4,248.86), bearing ~254.3°. Approximate start is 32.735294, −117.149022. | Height, pitch, scanner spacing, counter details and queue arrangement estimated. Seasonal boards change. |
| Junction at 8 | [Video and map comparison](sydney.md) supports the fork, red café sign, two gables and open patio. Both approaches pass the movement test. | Measure sign height and bearing, curb and seating, surface changes, planting and sightlines from Center Street. Verify the two turns beyond the patio on site. |
| Visitors | Modeled groups of 1–3 people use public paths, try to pass walkers and pause to watch nearby activity. A carried chair tests the space it sweeps during turns. Visitors make room to stand. Only the simulated visitor greeted waves back automatically. Nearby players can see a carried item, sipping and safe patio placements if they saw the pickup. Each device saves its own moves. [Checks and limits](people.md) | Crowd levels, gait, hand poses, interactivity, furniture count and prop positions are estimates. Verify access and clearance with current footage. |
| Buildings | Mapped footprints for bus loading, unloading, Sydney’s Grill, gift shop and Rondavel. | Heights from mixed-era lidar, roofing, doors, interior depth, and awning locations need photographs with scale. |
| Habitat | Giraffes in Urban Jungle confirmed by SDZ. Mapped visitor fence and habitat polygon 1481448819 match side of path. | No live tracks. Animal count, poses, feeding bay, enclosure height and back-of-house features illustrative. |
| Landscape | NAIP canopy cover and older San Diego County lidar from v6. Photos show tall palms and dense tropical understory. [Compare the modeled crowns on Monkey Trail](path-views/#canopy). | Plant species, individual branches, new trees and pruning are unmeasured. |
| Wayfinding | The November map shows 18 numbered locations. Footage shows 2 and 4 in 2024, plus 5, 6, 8, Treetops Way, the gate directory, the large entrance board and a timber arrow in 2026. Historical photographs cover 10, 11 and 17. | [Check every pole](signs.md) against a current approach from each direction, especially the partly obscured left arm at 4 and the final turns after 8. |
| Furniture | Observed gate belts, pale umbrellas, tour counter, front-plaza bronzes, planters, bus sign and mesh. | Confirm individual benches, posts, signs, lamps, banners and rail gaps. Do not infer accessibility from missing obstacles. |
| Surfaces | Gate plaza is warm-toned, street gray, enclosure sandy. v6 includes Poly Haven sky, bark and concrete. | Tints, roughness and daylight exposure need calibrated photographs. |
| Prices | USD. Official nonmember 1-day adult any day $78, adult online value day $73, general standard parking $16/day. The wallet is an informational snapshot. | Recheck when the zoo changes its calendar. Offers, local discounts, processing fees and parking for larger vehicles differ. No simulated gate fee or unseen menu prices. |

## References and reproduction

- [November 2026 guest map](https://zoo.sandiegozoo.org/sites/default/files/2026-10/11-01-26_Zoo%20Map_web.pdf) and [access map](https://zoo.sandiegozoo.org/zoo-ada-map-print). Use the guest map for landmarks and choices. Use the projected data for bearings.
- [Giraffe](https://zoo.sandiegozoo.org/animals/giraffe), [tickets](https://zoo.sandiegozoo.org/tickets) and [parking](https://zoo.sandiegozoo.org/parking).
- [OSM connector](https://www.openstreetmap.org/way/1481425059), [habitat](https://www.openstreetmap.org/way/1481448819), [OSM credits](https://www.openstreetmap.org/copyright). Data © OpenStreetMap contributors under ODbL. The connector and other mapped features are available in [urban.js](../../wild-walk/urban.js) and [map.json](../../wild-walk/map.json). The visitor route joins existing, rounded endpoints. Public API bounds −117.1512,32.7349,−117.1486,32.7379.
- [USGS elevation program](https://www.usgs.gov/3d-elevation-program), USDA NAIP [aerial raster](../../wild-walk/aerial.jpg), [Wild Walk license](../../wild-walk/LICENSE). Compared the supplied v6 ZIP against Earthskip d178bcd. Ground, map, all five JPGs, letters, Three.js and both licenses are byte-identical. Rendering, input and integration scripts differ.
- [Gate and queue photo](https://www.environmentallights.com/news/wildlife-explorers-basecamp.html), [walking footage at 00:27–00:34](https://www.youtube.com/watch?v=9u5Rlf5GflY&t=27s), [bus-tour photo](https://www.undercovertourist.com/blog/san-diego-zoo-tips/), [Sandwich Company](https://www.mapquest.com/us/california/san-diego-zoo-sandwich-company-378555475), [Sydney’s venue photographs](https://events.sandiegozoo.org/venues/sydneys-australian-outback), [keepers at the rail](https://spectrumlocalnews.com/ca/california/human-interest/2024/01/02/san-diego-zoo-grows-its-own-food-for-animals), [arched feeding barrier](https://gocity.com/en/san-diego/things-to-do/san-diego-zoo-vs-safari-park). References are for inspection only. No footage or third-party photography added to the game.

## Change log

- Baseline d178bcd. Chase camera, offset entry, missing public link, generic facades, blurry pale pavement and waist-high timber rail. Six fixed camera views and four timed actions recorded.
- Initial walk. Reconnected the graph, separated the service road, set the starting camera, and drew the route on the map. Continuous walks from gate to habitat and back pass at 30 simulated steps/s. No teleports or collision exemptions for the route test.

- Pass 1. Compared the starting view against the gate photo. Moved the two obstructing windows into the shade, left parasols on the forecourt, rooted the queue posts, and adjusted letters and pergola details. Exact positions are inferred. Collision tests passed in both directions.
- Pass 2. Compared the junction to the 00:27 frame, the gray asphalt approach to the bus queue and the warm forecourt. Added the red tours counter, bus arch and differentiated roughness, fine aggregate and slab joints on the terrain. The building shells still blocked sight through the stations. Walking tests and the full suite passed.
- Pass 3. Compared the stations against the bus-tour photo and Outback dining photographs. The open bus stations and two blue buses replace opaque blocks in the fixed Front Street and bend views. Cafe awnings and the two yellow gables now mark the route toward Sydney’s. Removed duplicate walls revealed in the first Outback capture. Bus positions and cafe dimensions remain illustrative. All 15 suites passed.
- Pass 4. Compared the giraffe view against keeper and feeding rail photos. Replaced the wooden rail at the giraffes with a dark mesh screen and curved feeding arches. Matched the land side of the fence against the mapped enclosure. Added sandy soil, hoof contact, tapered necks and legs, coat shading and independent head and tail motion. Two overlapping benchmarks produced an 867 ms stall. Discarded the contention run and repeated with one renderer. All 15 suites passed.
- Pass 5. Compared the unfinished path verges against NAIP canopy coverage, walking footage and the palm court photos. Added planted banks, palms, seats and pond railings. Thinned distant geometry, stopped redrawing the full shadow map for a hidden first-person avatar, let the aerial map load at low priority without blocking entry and kept full ground samples at tile edges. Moved the palm obscuring the cafe sign. Fixed-view benchmarks and the 15 suites passed.

## Navigation checks

Distances and turn angles below are computed from the projected line. They are model checks for later resurvey. Positive rotation is clockwise from the incoming direction. Follow the yellow line on the in-game map, accessed with **M** or **Phone → Map**. Other mapped trails remain available. Selecting a spot on the map moves you there.

| Distance from spawn | Model checkpoint | Direction of travel |
|---|---|---|
| 0 m | Outside the central gate | Face approximately 254° clockwise from north. |
| 16 m | Gate | Continue straight. The automated test also holds forward for 20 seconds without steering through the scanners. |
| 47 m | Inside plaza | Turn right about 89° toward the two-level bus station. |
| ~80 m | Number 5 | Pass the bus tour kiosk. Continue toward Urban Jungle. |
| 102–189 m | Bus stations and pond | Keep the bus platforms on the left. Follow the bend. |
| ~190 m | Number 6 | Follow Outback on Front Street. |
| 330 m | Around the Outback | Turn left about 90° toward Sydney’s. |
| ~365 m | Number 8 | Follow Urban Jungle past Center Street. Keep the red Sydney’s hangout sign to the left. |
| 398 m | Beyond Center Street | Bear left about 78° toward the koalas. |
| 436 m | Covered walkway | Continue past the first left fork with the shelter on the right. |
| 457 m | Urban Jungle branch | Take the next left, about 74°. |
| 484 m | Return path | Pass the path joining from the left. |
| 494 m | Bend at the enclosure | Turn right about 46° and keep the enclosure to the left. |
| 542 m | Giraffe viewing area | Follow the low rail to the five green panels. The December 2024 names may have changed. |

The steepest modeled 10 m window begins at 333 m and falls by about 1.02 m. This **10.2%** absolute grade needs an on-site check before it can inform access planning. It could reflect terrain smoothing by a path edge. The motion test takes a little over 6 minutes 27 seconds at ordinary pace, without queuing or viewing time.

## Performance measurements

[Raw runs, including walking and turning separately](benchmarks.json) · [Interactive before and after](https://earthskip.com/docs/zoo/) · [Start the walk in daylight](https://earthskip.com/?place=zoo&hour=12)

Desktop Chromium on macOS, WebGL, local HTTP delivery with caching available, 851 × 393 CSS pixels, no mobile hardware emulation or network throttling. The embedded game rendered at 1276 × 589. This exercises a phone-sized viewport only. The physical Pixel 5 target of ≤5 seconds and ≥30 FPS for 90% of elapsed time remains unverified. Results are individual runs and include warm caches. Do not extrapolate startup to cellular or cold public loads.

### Five successive visual passes

Each row links to six game captures from the standalone renderer. Read them left to right, top to bottom, from the gate to the giraffes. The short test walks twice and turns twice.

| Sample | Ready ms | FPS | Time ≥30 FPS | p95 ms | Max ms | Calls | Triangles | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| [Baseline](passes/before.jpg) | 1809.2 | 60 | 100% | 17.3 | 17.8 | 76.8 | 261,593 | 96.3 |
| [Route added](passes/initial.jpg) | 742.6 | 60 | 100% | 17.4 | 20.4 | 77 | 262,144 | 230.4 |
| [Pass 1](passes/p1.jpg) | 1107.2 | 60 | 100% | 17.6 | 17.8 | 79.7 | 262,773 | 224.7 |
| [Pass 2*](passes/p2.jpg) | 1139.4 | 60 | 100% | 17.4 | 17.7 | 80.3 | 247,134 | 162.7 |
| [Pass 3*](passes/p3c.jpg) | 792 | 60 | 100% | 17.2 | 17.7 | 87.1 | 268,813 | 100.1 |
| [Pass 4](passes/p4cal.jpg) | 668.7 | 60 | 100% | 17.5 | 17.7 | 91.9 | 281,100 | 121.3 |
| [Pass 5](passes/p5.jpg) | 1102.8 | 60 | 100% | 17.5 | 26.1 | 84.8 | 198,703 | 212 |

\* Additional camera samples changed two test poses during passes 2 and 3. Treat those two as diagnostic. Subsequent tests select poses by name. The contact sheets always use the same six named places. The two extra intermediate locations in the final probe are for inspection. For the full-size gate comparison, the original standalone first-person frame replaces a baseline embedded capture that clipped through the avatar. The initial lane changed by about 1 m. The other five comparisons are embedded frames. All comparison images depict the simulation.

### Embedded game, four short samples

| Sample | Ready ms | FPS | Time ≥30 FPS | p95 ms | Max ms | Calls | Triangles | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Baseline d178bcd | 1673.8 | 60 | 100% | 17.6 | 18.6 | 79.8 | 268,859 | 151.6 |
| Before packing | 1823.2 | 60 | 100% | 17.2 | 17.7 | 84.8 | 198,875 | 335.3 |
| Final run A | 1362 | 57.7 | 96% | 17.4 | 500 | 86.6 | 203,413 | 158.7 |
| Final run B | 847.6 | 59 | 98.3% | 17.4 | 215.6 | 86.6 | 203,560 | 177 |
| Final run C | 961.1 | 60 | 100% | 17.2 | 17.7 | 87.1 | 204,273 | 178.1 |

The final short tests submitted about 24% fewer triangles per frame than the baseline, with roughly seven more draw calls. Runs A and B each had a single stall in the short Front Street sample, 500 ms and 215.6 ms respectively. The short samples deliberately reposition between scenes. Run C with long-frame diagnostics did not repeat the stall. The cause is unresolved. The original short benchmark does not establish a time for the entire old walk, which lacked a pedestrian link.

### Embedded game, uninterrupted gate to fence

| Sample | Ready ms | FPS | Time ≥30 FPS | p95 ms | Max ms | Calls | Triangles | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Before packing · 3× | — | 60 | 100% | 17.5 | 33.4 | 81 | 171,427 | 388.1 |
| Final A · 3× | — | 60 | 99.9% | 17.6 | 50 | 79.9 | 171,401 | 203.4 |
| Final C · 1× | — | 60 | 100% | 17.7 | 66.7 | 80.1 | 171,372 | 226.8 |

The normal-speed walk covered 540.5 m in 386.5 s. The longest frame was 66.7 ms. One frame exceeded 50 ms. The displayed 100% is rounded to one decimal place. The browser steers toward waypoints with a 21 cm tolerance, so it cuts some corners slightly and can differ from the measured polyline by about a meter. The two accelerated traversals each covered 541.7 m in about 129.4 s. After the fifth pass, indexed buffers with packed colors and normals removed redundant geometry copies. Peak reported JS heap fell from 388.1 to 203.4 MiB in the accelerated runs. Garbage collection and other frames of the same origin can change these readings. This is a comparison of observed heap samples, without GPU allocations, decoded imagery or total process memory.

### Replay and regression testing

- [Quick test](https://earthskip.com/tests/zoo-benchmark.html?game) includes gate and Front Street walking, rotation at the bend and at the habitat, then still capture. Ready time begins when the test frame is attached and ends when the zoo loading cover is hidden and the renderer has drawn. Consecutive requestAnimationFrame callbacks define each interval. Readbacks and deliberate camera placement are outside the timed actions.
- [Normal pace on this device](https://earthskip.com/tests/zoo-benchmark.html?game&native&traverse=1) adds the full walk after the short test. The page sets the initial view once and drives the existing movement controller with forward input and steering along the line. It leaves normal collision, tile streaming and motion active. [Accelerated test](https://earthskip.com/tests/zoo-benchmark.html?game&traverse=3) stresses tile loading. A blocked waypoint gives a failure. A completed test displays JSON below the scene. Use a single foreground test tab.
- Frame rate is count divided by elapsed time. The ≥30 FPS column is the share of elapsed time in frame intervals ≤33.33 ms plus 0.5 ms of timestamp tolerance. p95 uses the nearest rank. Draw calls and triangles are mean Three.js renderer counters sampled each frame. Raw data includes maxima. Heap is a snapshot after short tests and a sampled peak over full walks, where Chromium exposes it.
- For device acceptance, log Android, browser build, screen orientation, drawing buffer, device temperature and connection. Compare three cold and three warm trials in landscape. Record visible input response and any thermal throttling. A desktop pass cannot close the phone test.
- From the repo root run `node tests/zoo-route.cjs` for a 30 Hz motion and contact test over the actual route in both directions. It covers gate alignment, cumulative distance, turn angles, next-turn prompts, grades and collision checks. The browser run exercises the renderer separately. Run all 15 suites with `for f in tests/*.cjs tests/*.mjs; do node "$f" || exit 1; done`. They include the zoo, other destinations, shared motion, collision, economy and live-world checks. This release leaves shared motion, multiplayer and the other destinations’ rendering logic unchanged.

## Repeatable reconstruction process

1. Freeze the source export, date, license, ground projection and a set of named first-person views. Use a vertical coordinate convention consistent across the mesh, paths, camera and contact tests. Check independently mapped corners before tracing details.
2. Join pedestrian edges by source ID and shared endpoints. Filter access restrictions before routing. Keep bridges on separate elevations. Here `urban.js` adapts v6 array indices. A new map export needs source-ID remapping and endpoint checks before deployment.
3. Generate distance, grade windows and turn bearings from the same polyline used for the visible map. Validate turns against primary references. Overlay field measurements separately and preserve uncertainty for unsurveyed widths and heights.
4. Test both directions using production motion. Keep named camera fixtures stable. Compare against dated, direction-matched field images at eye height. Record each discrepancy, its source and a regression test. Keep reference photos outside the shipped assets unless licensed.
5. Separate close geometry from distant detail. Measure load, stills, turns and travel independently. Record material and lighting changes alongside memory and frame timing so a better isolated image cannot hide a walking regression.
6. Validate recognition with a first-time visitor. Have them rehearse the route once, then find the real enclosure with a companion, obeying current zoo rules and closures. Log decisions, missed landmarks, detours and requests for help. This field test is outstanding.
