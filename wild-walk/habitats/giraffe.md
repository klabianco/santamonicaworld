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

Most Commons "San Diego Zoo giraffe" photos are really the Safari Park (green hills, open field). Don't use those.

## Changes

### 2026-12-15: Masai coat
- Before: a Voronoi coat with tidy polygon patches and thin cream lines (a reticulated look). Patches stopped above the legs.
- Evidence: S4 (species), S1–S3 (look): jagged, notched, star- or leaf-shaped dark chocolate patches with wide, irregular cream gaps.
- Change: three-frequency distortion for ragged outlines, a wider cream gap, darker patch tones, and patches start lower on the body.
- Estimates, not measurements: patch size, gap width, colours (judged by eye against S1–S3).
- Still open: the legs are separate meshes and stay plain. Masai spots run down to the hocks and knees (S1).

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

## Open discrepancies (next)
1. `exhibitDetails()` scatters 26 boulders, 1–3 m each, on an 18 × 15 m ellipse around (48,86) inside the yard. S1 shows bare packed dirt with no boulders. Check more photos before removing them.
2. Leg spotting (see above).
3. The "Giraffe" placard at the rail bay: no photo yet confirms it.
4. The western lobe of `GIRAFFE_YARD` (x < 15) reads as dense tree canopy in the aerial. Need a photo or the official map to confirm it's giraffe yard.
