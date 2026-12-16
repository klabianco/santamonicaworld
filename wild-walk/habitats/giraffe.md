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

## Open discrepancies (next)
1. The yard's browse feeder is invented: a wooden post with an arm and leaf balls. S1 shows a tall dark steel pole with a round thatched cap and a conical wire hay basket at about mid-height, with a grey trough near its foot. Height is unmeasured: the adult's head is level with the basket, so about 4.5 m, estimated.
2. Leg spotting (see above).
3. The "Giraffe" placard at the rail bay: no photo yet confirms it.
4. The western lobe of `GIRAFFE_YARD` (x < 15) reads as dense tree canopy in the aerial. Need a photo or the official map to confirm it's giraffe yard.
