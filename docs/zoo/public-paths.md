# Walking the San Diego Zoo in EarthSkip

22 December 2026 · [Compare the game views](path-views/) · [Inspect the route evidence](path-views/survey.html#18) · [Download the path table](path-survey.csv) · [Walk in the game](https://earthskip.com/?place=zoo&viewpoint=monkey&hour=12)

EarthSkip is an independent reconstruction. It uses metres and preserves multiple walking levels. Survey coverage varies with trees, roofs and the age of the source. For a visit, use the Zoo’s [visit information and map links](https://zoo.sandiegozoo.org/plan-your-visit), [accessibility information](https://zoo.sandiegozoo.org/visit/guests-with-disabilities) and on-site directions. This review cannot establish a step-free route, an open gate today or exact dimensions in the real park.

## What each check can tell us

- **Route position.** All 205 original line strings match a unique OpenStreetMap highway with the same ordered vertices. This identifies the source. Some paths were subsequently shortened, shifted or connected in the game. IDs 205–213 denote nine inferred connections. The [path table](path-survey.csv) records the source way ID, version and edit date where one exists. Widths generally remain estimates. See [surfaces](paths.md).
- **Evidence of use.** The [public GPS layer](https://www.openstreetmap.org/?layers=G#map=16/32.736/-117.151) shows marks near many of the modelled paths. Of 20,070 samples along 196 visitor ways and inferred links, 14,100 (70.3%) are within 6 m of a trace pixel and 15,602 (77.7%) are within 12 m. Offset controls also find nearby marks 25.6% of the time at 6 m. Nearby paths, service vehicles, GPS drift, bridges and the thickness of a line can all create coincidental agreement. Dates, individual journeys and transport modes are unknown. We used the public raster only. No live positions, visitor accounts, phone records or individual GPS files were used.
- **Walking heights.** 12,818 samples have a usable local height comparison, including 12,294 ground samples on 133 ways and 524 deck samples on six ways. The laser data often see the roof or the valley under a bridge. We withhold comparisons at uncertain levels and use evidence from approaches, buildings and footage there.
- **Visible features and public access.** We used the [November 2026 visitor map](https://zoo.sandiegozoo.org/sites/default/files/2026-10/11-01-26_Zoo%20Map_web.pdf), [January 2026 accessibility map](https://zoo.sandiegozoo.org/sites/default/files/2026-01/Zoo_ADA_Map_01-05-26_web.pdf), [December 2026 resource map](https://zoo.sandiegozoo.org/sites/default/files/2026-12/Zoo_ADA_Map_12-18-26_web.pdf), selected Google Maps panoramas, attraction photographs and video. Maps simplify bends and some footage cuts between scenes. We checked selected ambiguous transitions in consecutive frames. The film review covers portions of the park.
- **Playability.** Route probes and browser walks test what a player can do. The [matched views](path-views/) compare two versions of EarthSkip at the same horizontal position and direction, 1.65 m above each floor. Their reference links open the real location or footage separately. Time of day, moving guests, animals and foliage can affect the view.

The 18 December resource map still shows Owens Aviary under construction. Its second page distinguishes route times, hills and stairs. The Zoo’s separate general visitor link redirected to a file labelled 18 December but returned an HTML home page during this check. We used the readable November visitor PDF for that layer.

## Google Maps spot checks

We looked at [satellite imagery near Treetops](https://www.google.com/maps/@?api=1&map_action=map&center=32.73522%2C-117.15231&zoom=19&basemap=satellite) and opened these panoramas. Links may resolve to a different image as coverage changes. The game contains original geometry and materials. These links are for visual review.

| Area | Panorama | Use and limits |
| --- | --- | --- |
| Treetops | [May 2023, Curt Sumner](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=32.7351581%2C-117.1521275&pano=CIHM0ogKEICAgICx-fL1eQ&heading=52&pitch=12&fov=90) | Plaza context and the relationship between the higher walk and structures. Separate lift footage shows the door sequence. |
| Monkey Trail | [June 2009](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=32.7348895%2C-117.1501578&pano=-zkvF29DHuUZ0tkkiV8bzw&heading=316&pitch=0&fov=90) | Historical perspective only. The newer survey and walk carry more weight. |
| Basecamp | [January 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=32.7333794%2C-117.1491165&pano=CIHM0ogKEICAgIDB1ZPvkAE&heading=97&pitch=0&fov=90) | Interior view. It cannot locate the outdoor walk. A Wild Woods panorama from August 2025 was obscured by a hedge and was excluded. |
| Skyfari East | [September 2019, Anders H](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=32.7340302%2C-117.1489717&pano=CIHM0ogKEICAgIC0mpe73wE&heading=38&pitch=-26&fov=90) | Raised approach, slatted queue edge and planting around heading 38°. Turn toward 102° for the roof. Elevations and ride clearance need separate checks. |

## Survey details

The [USGS collection report](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/metadata/CA_SanDiegoCo_D24/CA_SanDiegoCo_2_D24/reports/CA_SanDiegoCo_D24_Lidar_WU301182_Report.pdf) covers San Diego County acquisition from 9–21 November 2024. See [NOAA metadata](https://www.fisheries.noaa.gov/inport/item/80431/full-list) and [tile records](path-continuity.md). The game uses an azimuthal equidistant projection centred on 32.7375° N, 117.151° W, with x east and z south. The check reprojects USGS horizontal coordinates from NAD83(2011) UTM 11N (EPSG 6340). The heights use NAVD88 metres, GEOID18. Transform uncertainty alone can be of order 2 m horizontally. The 0.015 m vertex tolerance in the OSM source check reflects coordinate rounding.

The survey script crops 14,953,960 returns from four tiles, excluding withheld points. Samples sit at the midpoints of intervals no longer than 0.5 m on each game segment. The ground comparison takes a median of at least three class 2 points within 1.35 m if the 10–90% spread is at most 0.38 m. For open decks it looks for a 0.14 m high band within 0.93 m horizontally that contains at least five returns and 55% of the local points. It chooses a band without consulting the game height. Under the roof on way 8 we stop at 60 m. At overlapping tiles we retain one best supported observation.

Two mixed-level sections have separate hollow marks in the chart. On [121](path-views/survey.html#121) at 17.5–23.7 m along the path, 11 observations are consistent with the bridge above the walk. On [136](path-views/survey.html#136) under the turtle gallery roof at 21.5–38.6 m, seven lie on the lower bank. We retain these observations in the profiles and count them under `other_level_hits` in the CSV. The error statistics omit them. The exclusion is based on the identified structures and fixed distances along each path. We kept large differences on routes where the correct surface is still uncertain.

### Paired deck checks

Median absolute difference between the walking surface and the observed band, in metres. The earlier game is [688c6e3](https://github.com/klabianco/santamonicaworld/commit/688c6e37ecb5dec773528b383990477daf61ac75). Retain only samples within 5 cm horizontally of the same earlier path. The table excludes shifted bends, which explains differences from the full profiles. These are residuals against data used to fit the decks. Small residuals do not imply centimetre accuracy in the park.

| Location and profile | Paired samples | Earlier | Revised |
| --- | ---: | ---: | ---: |
| [Tree Tops, 8](path-views/survey.html#8) | 69 | 0.194 | 0.015 |
| [Eagle Trail, 12](path-views/survey.html#12) | 135 | 2.359 | 0.028 |
| [Monkey Trail, 18](path-views/survey.html#18) | 71 | 4.333 | 0.019 |
| [Bashor Bridge, 32](path-views/survey.html#32) | 158 | 0.105 | 0.013 |
| [Rainforest bridge, 123](path-views/survey.html#123) | 38 | 3.449 | 0.035 |

### GPS overlay and gaps

On 22 December 2026 we checked one 512 × 512 pixel viewport of the OpenStreetMap public GPS layer at zoom 16. Each pixel spans about 2 m here. We transformed the centres of 38,411 pixels with alpha at least 128 from Web Mercator into game metres and measured the nearest horizontal distance. The controls shift each sample 20 m in each cardinal direction, keeping 24,266 results more than 12 m from all tested paths. Of these, 6,203 fall within 6 m of a mark. Samples overlap and are spatially correlated. The percentages describe this particular overlay and sampling scheme.

The table lists 214 rows and 23,408 floor probes, including unused and restricted segments. The 196 comparison rows cover 9.72 km of line work, with overlapping levels, short connections and both directions of some approaches. The other 18 rows cover a retired path, six exterior lines, six lift-door approaches, two gate approaches, two approaches to construction screens and a closed path. Continuity tests also cover usable portions of restricted ways, so their counts differ.

- 50 comparison ways have no GPS mark within 6 m. 57 have no usable height comparison. Twenty lack both checks on the whole way, IDs 20, 42, 44, 55, 113, 116, 119, 126, 127, 128, 132, 135, 142, 169, 178, 179, 181, 194, 204 and 206.
- The absence of GPS marks alone never closes a path. Way 17 has no near marks along 254 m. Way 54 has only 17 of 461 samples within 6 m. The [Zoo’s Sabertooth route map](https://events.sandiegozoo.org/sites/default/files/2019-04/6018_Zoo_EventMap_sabertooth.pdf) and the 2026 maps support the corridor through Elephant Odyssey. See [Sabertooth Grill](path-sabertooth.md) and [covered walks](path-continuity.md).
- On seven ground paths the 90th percentile absolute difference exceeds 0.35 m. These are 13, 35, 60, 82, 175, 185 and 197. [175](path-views/survey.html#175) has only four comparisons. Changes in grade, kerbs, adjacent ground, uncertainty in horizontal position and mixed surfaces all need review before altering a floor. See the [ground review](path-ground.md) for the two legs of the Hippo Trail bend and [the ramp beside Terrace Lagoon](path-rondavel.md) for a raised walk with no continuous deck band.

## Where the route changed

Times refer to video playheads. Dates below identify uploads unless stated otherwise. The main [HG Virtual Tour](https://www.youtube.com/watch?v=X5ABcCKzKnE) was published 1 July 2026. Its recording date and the lens characteristics are unknown. We did not use playback speed to infer path length.

### Tree Tops, Asian Passage and the canyon

- The [design team](https://hgwarchitecture.com/project/san-diego-zoo-bashor-bridge/) and [engineers](https://www.kpff.com/project/san-diego-zoo-the-jim-and-dianne-bashor-bridge-kpff/) describe the crossing. In [Con Quests, 27 September 2024, 19:23–20:44](https://www.youtube.com/watch?v=oa72F2jMCQE&t=1163s), check the suspended planting around 19:54, the guardrail and the red tower. We placed 14 lamp posts with 28 hanging baskets along the deck. The extent of the plants and the detailed fittings are approximate.
- At **Bashor Bridge**, the game has three pass-through elevators. All three are usable from both floors. The two platforms near local XZ (−87.88, 254.09) are at approximately 81.21 and 60.15 m. [Traction151, 30 November 2020](https://www.youtube.com/watch?v=dnoIhdBy9fg&t=108s) shows the upper call at 01:52, closing at 02:57–03:01, opening around 03:24 and the lower entrance side at 03:46. Consecutive frames around 02:59.9 helped distinguish the moving door panels. The ride uses estimated acceleration and door timing. The game does not know real lift availability.
- The [Zoo accessibility guide, page 8](https://sandiegozoowildlifealliance.org/sites/default/files/2024-04/SD_Zoo_ADA_Accessibility_Guide_040224_approved.pdf#page=8), [Treetops wayfinding sheet](https://events.sandiegozoo.org/sites/default/files/2019-04/6018_Zoo_EventMap_Treetops.pdf), [Monkey Trail ride](https://www.youtube.com/watch?v=roszCmhkUEA) and [Basecamp ride](https://www.youtube.com/watch?v=0yy8xXIKJcA&t=21s) give different evidence for the other elevators. The game limits the Basecamp lift to the two visitor levels. The [Treetops lift](path-treetops.md) has four public stops. D opens at the rear as shown [at 01:43](https://www.youtube.com/watch?v=3hEeEVppCbc&t=103s).
- [HG at 57:23–59:03](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=3443s) shows grey boards, a view down to the lower route at 57:56 and the rail at 59:03. The walking controller separates the **Monkey Trail** deck from the path below at crossings. At **Eagle Trail**, compare [HG 1:04:08–1:04:46](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=3848s) and the [11 April 2022 walk at 23:37](https://www.youtube.com/watch?v=g6bLPuiEfV4&t=1417s). The deck surface and the mesh are interpretations of those views.
- See [steps, landing heights and screens](path-levels.md) for Scripps, Owens and Acacia Woodland. The number and size of individual risers are estimated. [Continuity notes](path-continuity.md) describe the hippo crossing, theatre underpass and other changes to walking surfaces.

### Terrace Lagoon and Hippo Trail

- From [Front Street](path-views/#lagroom), the [two garden gates](path-gates.md) lead to the [Terrace Lagoon footbridge](path-lagoon.md). The separate [Rondavel ramp and lower restroom approach](path-rondavel.md) lead to different levels. The films from February 2024 and June 2025 distinguish the openings, island lantern, arched red rail and small waterfalls. The [bridge profile](path-views/survey.html#40) uses 13 accepted bands after moving its axis. This shift prevents a paired comparison with the former centreline.
- On [Hippo Trail](path-views/#hippobend), the upper rail and covered windows are on opposite sides of a sloping turn. The [ground review](path-ground.md) details the corrections and uncertainties. The [profile of way 182](path-views/survey.html#182) has 206 accepted comparisons and a 90th percentile difference of 0.12 m. The low bank still obscures part of the view through the glass.

### Basecamp, Reptile Walk and Front Street

- [Zoo fact sheet](https://sandiegozoowildlifealliance.org/pressroom/wildlife-explorers-basecamp-fact-sheet-2022) and the architect’s [Rainforest](https://hgwarchitecture.com/project/san-diego-zoo-rainforest-exhibit/), [Desert Dunes](https://hgwarchitecture.com/project/san-diego-zoo-desert-dunes-exhibit/) and [Wild Woods](https://hgwarchitecture.com/project/san-diego-zoo-wild-woods-exhibit/) photographs establish exhibits and their relationship to the walk. Check [HG 47:30–49:32](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=2850s) for the Dunes and lower level. We reviewed 25 consecutive frames from [Zoo Tours, 16 January 2023, 11:01](https://www.youtube.com/watch?v=FCShq8NNCNg&t=661s) for the mesh, bench and elevated animal enclosures. The [Rainforest bridge notes](basecamp-bridge.md) describe the two levels. Exhibit positions and captive animals can change.
- At **Wild Woods**, the covered parts of ways 129 and 144 pass through the rockwork. In [Big Red Journeys, 16 March 2022, 17:16–17:47](https://www.youtube.com/watch?v=6frepmhOScY&t=1036s), 30 consecutive frames around 17:16.45 show the spray and waterfall. The bridge appears around 17:46.82. The game opens a 55 m loop past [the mapped waterfall](https://www.openstreetmap.org/node/12050031949), along the water and over the stream. Rail details, cave shape and the timing of 14 animated jets are estimates.
- [HG 51:29–52:09](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=3089s) shows the change of paving at **Centennial Plaza** and the ramp to the amphibian gallery. See [54:19](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=3259s) for the covered timber walk beside the turtle windows. The camera continues past the gharials at 54:56–55:20 and tortoises at 55:46–56:43. See [gallery evidence](path-reptile.md) and [plaza measurements](path-courts.md).
- The separate public exit follows path 149 past the Kids Store. See [Con Quests at 1:35:42](https://www.youtube.com/watch?v=oa72F2jMCQE&t=5742s). The game planner uses the entrance on 48 and the exit on 149. [Front Street and Basecamp edges](path-verges.md) describe the verge and kerb checks.

### Skyfari approaches

Compare the [Zoo ride page](https://zoo.sandiegozoo.org/activities/skyfarir-aerial-tram), [2017 terminal and tower photographs](https://liftblog.com/skyfari-san-diego-zoo-ca/) and [tower detail](https://liftblog.com/wp-content/uploads/2017/10/img_2121.jpg). The [1 June 2016 ride at 03:32](https://www.youtube.com/watch?v=VON0TsiQFJE&t=212s) shows the brown hip roof. The [26 October 2022 ride at 00:11](https://www.youtube.com/watch?v=7-8GP_wpzXg&t=11s) shows the guarded ramp. The September 2019 cabin panorama helps place the east queue.

East uses a shared approach on 35. West has separate departure and arrival walks on 62 and 61. The game uses one cable profile for visuals, the rider and checking nearby foliage. Sag, loading positions and clearances are model parameters. There is no connection to real ride telemetry.

### Polar Bear Plunge

The [Zoo’s July 2024 guide](https://sandiegozoowildlifealliance.org/story-hub/2024/07/24/chill-hidden-gems) and [10 March 2021 tour](https://www.youtube.com/watch?v=nvUGPyGqFmQ&t=18s) distinguish the submerged and shore views. At 00:18–00:30 look for a single pane, blue rail on the right and a rise to the left. The court appears at 00:40–00:55 and a second shaded view at 00:55–01:08. The [dry side at 09:45](https://www.youtube.com/watch?v=nvUGPyGqFmQ&t=585s) and [HG 1:05:35–1:06:35](https://www.youtube.com/watch?v=X5ABcCKzKnE&t=3935s) help separate the galleries. The bear statue and pale mound in the court are still missing.

The [NAIP aerial](https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer/) (tile m_3211723_ne_11_060_20220425, 25 April 2022) and the laser data distinguish two roofs. The pool has 86 returns around 69.53 m, with 10th and 90th percentiles of 69.52 and 69.55 m. The game water is at 69.50 m. The exposed approach is around 67.26–67.31 m, the exit 67.85 m and the terrace 68.11–68.23 m. Previously the lower route rose to roughly 69.4 m. The new floor beside the glass is near 67.31 m, with a separate upper terrace near 68.16 m. The ramp under the roof, glazing, depth profile and bear motion remain estimates. The simulation checks the bear against the viewing edge and bed.

### Other public approaches

See the [meerkat viewpoint](path-kopje.md), [Hua Mei Café, Panda Shop and Rocks Box](path-courts.md) and [Sabertooth Grill](path-sabertooth.md). In these areas we kept the distinction between a service window, a walk-in venue and an outdoor court. Movable tables in the real park may look different. The view from Sabertooth toward the elephant family still needs a separate habitat review.

## Reproduce the checks

The [game sampler](../../tests/zoo-survey.cjs) evaluates the controller floor on the final segment geometry. The [comparison script](../../tests/zoo-survey.py) reads saved inputs outside the game. No player device loads the laser data, source XML, GPS tiles or third-party panoramas.

Use Node 24 and a Python 3.11 or newer environment. Install `laspy[lazrs]`, `numpy`, `scipy`, `pyproj` and `pillow`. Set `SURVEY` to a scratch directory. Use a local OSM XML extract named `source.osm` containing the highway ways with version, timestamp and all referenced nodes in (south 32.7319, west −117.1564, north 32.7406, east −117.1453). If absent, `--download` requests the current highways through Overpass. The same flag obtains missing USGS tiles and checks them against the SHA-256 digests in the script. An updated source may legitimately fail to match a previous way. Inspect such rows before publishing.

```sh
python3 tests/zoo-survey.py "$SURVEY" --download --details "$SURVEY/details.csv" > "$SURVEY/heights.csv"
```

To include GPS comparisons, supply the four saved public line tiles from one zoom-16 view under `$SURVEY/traces`. The script does not contact the layer. These are the input hashes for the December comparison. Services and trace overlays change over time.

```text
ff194d523cb63903049ef75e17ec76d1026ef39edf264f3cb23faaf951621e40  source.osm
e17599faca84f11705df6ea4892a6668adc3fe45a04aa56116cd63aadecaa94d  traces/11440-26454.png
a7430c6b61a7b86a5b6d5f0c60f7d45b13b65311bf4bdb0e499948766340da89  traces/11440-26455.png
d2cdececa86c4630e4ef2c6e21735ab37492b0180e4138444f66fcc7bf15ca6d  traces/11441-26454.png
d0af10e6a6db0ff0be25c8e1484cbecc3de0b6f7554571531408c58087f9d363  traces/11441-26455.png
```

```sh
python3 tests/zoo-survey.py "$SURVEY" --traces "$SURVEY/traces" \
  --details "$SURVEY/details.csv" --graph "$SURVEY/profiles.json" > "$SURVEY/survey.csv"
diff -u docs/zoo/path-survey.csv "$SURVEY/survey.csv"
cmp docs/zoo/path-views/profiles.json "$SURVEY/profiles.json"
```

Without raw data, run the following from the site root. The first two tests check the published CSV, plot values, visitor views and map locator against the current geometry. The controller tests include the entire network, branch turns, separated crossings, estimated stairs, barriers, ride connections and planner destinations.

```sh
node tests/zoo-survey.cjs
node tests/zoo-views.cjs
node tests/zoo-path-continuity.cjs
node tests/zoo-path-levels.cjs
node tests/zoo-path-arrival.cjs
node tests/zoo-path-clearance.cjs
node tests/zoo-path-gates.cjs
node tests/zoo-path-lagoon.cjs
node tests/zoo-path-rondavel.cjs
node tests/zoo-path-hippo.cjs
node tests/zoo-elevators.cjs
node tests/zoo-navigation.cjs --all-pairs
```

For browser tests, serve the site locally, set `BASE` to its origin, and provide Chrome and `puppeteer-core`. Set `CHROME_PATH` if Chrome is outside the standard macOS location. Desktop and touch tests use real Chrome. A narrow touch viewport does not establish performance on physical mobile hardware.

```sh
node tests/browser/zoo-views.cjs "$BASE"
node tests/browser/zoo-map-zoom.cjs "$BASE"
node tests/browser/zoo-planner.cjs "$BASE"
node tests/browser/zoo-paths.cjs "$BASE" --complete
```

The arrival test simulates other players on the same floor at different angles. It exercises the displaced visitor’s route and checks boarding with the benches in place. The browser tests suppress analytics and remote writes. They cannot reproduce mobile reception, a busy public server, or real crowds.

Map and GPS source data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL. The [path table](path-survey.csv) and [route profiles](path-views/profiles.json) are available under that licence. Survey data by USGS. Aerial reference by USDA NAIP. Images in the game comparison were captured from EarthSkip.
