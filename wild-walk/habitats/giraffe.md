# Urban Jungle giraffes: evidence log

Scope: the giraffe habitat and animals, from the viewing rail into the enclosure. Visitor paths, wayfinding and walk tests are Codex's.

Code: yard outline and behaviour in `life.js` (`GIRAFFE_YARD`, giraffe hooks), the giraffe model and coat in `visuals.js` (`giraffeBody`), the rail in `landmarks.js` (`giraffeRail`).

## Sources

| # | What | Date | Where | Licence |
|---|------|------|-------|---------|
| S1 | Masai giraffes in the Urban Jungle yard: thatched feeder pole with wire hay basket, grey trough, pipe-and-mesh inner fence, eucalyptus and palms behind | 2014-02-15 (EXIF) | https://commons.wikimedia.org/wiki/File:San_Diego_Zoo_Avril_2013_37.JPG | CC BY 3.0, Abujoy |
| S2 | Two Masai giraffes at a barn wall, browse hung | 2013-10-09 | https://commons.wikimedia.org/wiki/File:Giraffes_2_(11392255994).jpg | CC BY 2.0, Keith Roper |
| S3 | Masai giraffe head and neck with browse | 2013-10-09 | https://commons.wikimedia.org/wiki/File:Giraffe_(11392360793).jpg | CC BY 2.0, Keith Roper |
| S4 | Zoo fact sheet: the San Diego Zoo keeps only Masai giraffes; the Safari Park has reticulated and Rothschild's | 2016 | https://ielc.libguides.com/sdzg/factsheets/giraffes/managedcare | Fact sheet (quoted fact only) |
| S5 | Official giraffe page: the habitat is in Urban Jungle | current | https://zoo.sandiegozoo.org/animals/giraffe | Fact only |
| S6 | Yard from the rail: two wire-basket feeder poles, sand mound, pipe-and-mesh fence on a low wall, eucalyptus and palms; flowering aloe strip in front | 2022-05-03 | https://www.flickr.com/photos/15332719@N05/52052685148 | CC BY-NC-ND, festdave (look only) |
| S7 | Adults and resting giraffes at a feeder pole; bare packed dirt, mesh fence on a low wall | 2018-06-22 | https://www.flickr.com/photos/29382029@N03/42907018575 | CC BY-NC, Adam Reeder (look only) |
| S8 | Thatched feeder pole, palms, pipe fence | 2011-04-19 | https://www.flickr.com/photos/64180790@N03/5849473187 | CC BY, BrazilMedia |
| S9 | Yard corner with mesh fence and a dirt mound | 2009-01-05 | https://www.flickr.com/photos/72955168@N00/3173224630 | CC BY-NC-SA, nicvder1 (look only) |
| S10 | Thatched feeder pole beside a measuring pole | 2007-04-28 | https://www.flickr.com/photos/30841200@N00/493336751 | CC BY-NC, Mark & Kylie (look only) |
| S11 | Yard from a viewing spot with "Hello" ID panels: round shallow water basin with a rock and standpipe, two thatch-capped feeder poles, a grey hay trough raised on a post, faux-rock wall and stumps, mesh fence on a low grey wall with visitors behind it | 2024-12-25 | https://www.flickr.com/photos/32916425@N04/54237121688 | CC BY, Roller Coaster Philosophy |
| S12 | Feeder pole with thatch cap and wire basket, raised trough, faux-rock stump, barn wall with a red-brown shade sail | 2024-12-25 | https://www.flickr.com/photos/32916425@N04/54237121809 | CC BY, Roller Coaster Philosophy |
| S13 | Yard toward the south-east back fence: grey pipe top rail at ~3.3 m over wire mesh on a ~1 m ribbed grey wall, eucalyptus behind; a low sand mound in front; browse branches on the ground; an adult walking (neck ~55-60°) and a younger giraffe | 2024-12-25 | https://www.flickr.com/photos/32916425@N04/54236884786 | CC BY, Roller Coaster Philosophy |
| S14 | From the bus road's sidewalk: a low (~1 m) two-rail metal railing at the sidewalk edge, a ~2-4 m planting strip (shrubs, grasses), then the yard barrier with its wavy top pipe and a low faux-rock wall; giraffes behind it | 2011-04-29 | https://commons.wikimedia.org/wiki/File:Giraffe_watching_-_panoramio.jpg | CC BY 3.0 (Panoramio upload) |
| S15 | The yard's "Hello" giraffe ID panels: Mawe, Harriet, Saba (born July 2017), Nicky (born May 1997), Chifu (born Dec 2009); Mawe's and Harriet's birth dates are too small to read | 2024-12-25 | https://www.flickr.com/photos/32916425@N04/54237121688 (same frame as S11) | CC BY, Roller Coaster Philosophy |

Most Commons "San Diego Zoo giraffe" photos are really the Safari Park (green hills, open field). Don't use those.

## Changes

### 2026-12-15: Masai coat
- Before: a Voronoi coat with tidy polygon patches and thin cream lines (a reticulated look). Patches stopped above the legs.
- Evidence: S4 (species), S1–S3 (look): jagged, notched, star- or leaf-shaped dark chocolate patches with wide, irregular cream gaps.
- Change: three-frequency distortion for ragged outlines, a wider cream gap, darker patch tones, and patches start lower on the body.
- Estimates, not measurements: patch size, gap width, colours (judged by eye against S1–S3).
- Still open: the legs are separate meshes and stay plain. Masai spots run down to the hocks and knees (S1). Fixed below.

### 2026-12-15: feeder pole
- Before: an invented wooden post with an arm and a bundle of green leaf balls.
- Evidence: S1 shows a dark steel pole under a round thatched cap, a conical wire hay basket at an adult's head height, and a grey trough near the foot.
- Change: built that feeder (`browseFeeder` in life.js). The browsing behaviour is unchanged.
- Estimates, scaled by eye from the giraffes in S1 (pixel ratios along the pole): basket 4.05–4.7 m; cap underside ~5.4 m and top ~6.4 m; cap ~2.8 m across; trough ~1.45 × 0.6 × 0.55 m. The feeder's position in the yard is a guess, and the photo is from 2014: it may have changed since.
- Same views before and after: rail bay eye view and a close render. Draw calls 153 → 153.

### 2026-12-15: removed two unsupported hay racks
- Before: `exhibitDetails()` in visuals.js placed two wooden posts with green-filled baskets at (55,89) and (44,91). The one at (44,91) stood about 1 m from the photographed feeder.
- Evidence: no photo (S1–S3) shows wooden hay racks. S1 shows the thatched steel feeder.
- Change: removed both. Draw calls at the rail bay went from 153 to 148.
- Uncertain: the real yard may have more than one feeder. If a dated photo shows another, add it as the S1 type at the right spot.

### 2026-12-15: removed the yard boulders
- Before: `exhibitDetails()` scattered 26 boulders, 1–3 m each, on an 18 × 15 m half-ellipse around (48,86).
- Evidence: S1 and S6–S10 span 2007–2022 and show bare sandy or packed dirt in the yard. None shows a boulder.
- Change: removed them. They were the last draw of that random sequence, so nothing else moved.

### 2026-12-15: bare yard floor and the back fence
- Before: the back third of the yard was a band of shrubs and agaves, the understory that makeFoliage, the gardens and the lidar trees add everywhere. No fence closed the yard's back edge.
- Evidence: S1, S7 and S9 show bare dirt up to the back fence: galvanised pipe-framed welded mesh on a grey board wall, with eucalyptus and palms beyond it. S6 shows the same fence line.
- Change: new file `habitats/giraffe-yard.js`. `bareYardFloor()` removes ground-level foliage patches (less than 2.5 m up) inside the yard east of x = 14. The lidar tree trunks and canopies stay, because those are measured. `giraffeBackFence()` builds the fence along GIRAFFE_YARD's back edges, from (14.8,103.1) round to (80.6,57).
- Integration: one script tag in index.html, and one line in makeFoliage that removes patches. It runs after all patches are made, so the random sequence is unchanged.
- Estimates, not measurements: wall ~1.0 m, mesh top ~3.0 m, posts every ~3 m, and colours. The fence follows the OSM yard outline, whose accuracy is unknown. The western lobe (x < 15) is left as it was, because no photo covers it.
- Draw calls at the four visitor views: 142/168/177/126 (before: 143/151/163/127). They swing with where the giraffes stand.

### 2026-12-15: leg spots
- Before: the walking giraffes' legs are separate limb meshes, so the coat never reached them. Plain gold from shoulder to hoof.
- Evidence: S1, S7 and S6: Masai patches continue down the upper legs, get smaller, and stop around the knees and hocks. The lower legs are pale buff.
- Change: the coat shader is now one function, `giraffeCoat()` in visuals.js. Each leg limb gets it with an offset that maps its vertices back to body space, so the patches line up across the hip and shoulder seams. Patches are 1.55× denser below ~1.25 m, fade out from 1.12 m down to 0.72 m, and leave dark parts like the hooves alone.
- Estimates: the fade heights and the density factor, judged by eye against S1, S6 and S7.
- Draw calls are unchanged: same meshes, different shader. Measured at the visitor views; the numbers move with where the giraffes stand.

### 2026-12-15: water basin
- Before: no water in the yard.
- Evidence: S11 (Dec 2024) shows a round, shallow concrete basin with a pale rim, a rock and a short standpipe, about 10–15 m in from that viewing spot. The aerial shows a pale-rimmed teal water feature at about (64,78), ~13 m in from rail 18.
- Change: `giraffeWaterBasin()` in habitats/giraffe-yard.js.
- Estimates: position from the aerial (imagery date unknown; the outline is blurry and could be squarer than S11's round basin), ~4 m diameter, rim ~0.25 m, rock and pipe sizes.
- Still open: giraffes can walk through it. The roamer has no keep-out holes.

### 2026-12-15: raised hay trough; giraffes walk around the basin and feeder
- Before: the grey trough sat on the ground at the feeder's foot (round 2), and giraffes could walk through the basin.
- Evidence: S11 and S12 (Dec 2024) show the grey trough raised on a single post, its top about at an adult giraffe's knee to chest. Measured against the giraffes in S12 that's ~1.45 m, an estimate.
- Change: in life.js `browseFeeder()`, the trough is now a tapered grey tub on a steel post, ~2.6 m from the pole. A small generic list, `YARD_SOLIDS`, holds [x, z, radius] obstacles, and `trunkGap()` counts them, so roamers avoid basins and posts the way they avoid trunks. The basin, feeder pole and trough are registered.
- Check: over 90 s of simulation the closest a giraffe came to the basin centre was 4.7 m (radius 2.1 m).
- Estimates: the trough height, the post-to-pole distance and the tub size.

0. From S11 and S12 (Dec 2024):
   - (Fixed) The hay trough is raised on a post.
   - (Fixed) There are two thatch-capped feeder poles.
   - (Fixed) The back fence has a single top rail (S13).
   - (Fixed) Browse branches lie on the ground (S11, S13).
   - (Partly fixed) A faux-rock stump stands by the trough. The sculpted rock wall with lamps (S11) is still unplaced.
   - (Fixed) A red-brown shade sail hangs over the barn front.
   - The "Hello" giraffe ID panels are real signage. The game's "URBAN JUNGLE Giraffe" placard is still unconfirmed, and signage may be Codex's area: ask before changing it.
   - (Evidence logged, handoff to Codex: see 'visitor-side barrier evidence') The viewing spot in S11 has no tall mesh between visitors and yard, while S12 shows visitors behind mesh on a low wall at another side. Rail 18's 2.78 m mesh needs checking against a photo of each viewing stretch.
1. S6 and S7 show more than one wire-basket feeder pole, and the 2022 baskets look uncapped. Only one feeder is built. Positions are unmeasured.
2. S6 (2022) shows a raised sand mound in the yard. Location unknown.
3. Fence: S1, S6, S7 and S9 show pipe-framed mesh panels on a low solid wall base. Compare with the rail model (mesh with arched bay).
4. Leg spotting (see above).
3. The "Giraffe" placard at the rail bay: no photo yet confirms it.
4. The western lobe of `GIRAFFE_YARD` (x < 15) reads as dense tree canopy in the aerial. Need a photo or the official map to confirm it's giraffe yard.
