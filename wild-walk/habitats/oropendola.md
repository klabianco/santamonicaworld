# Crested oropendolas (Parker Aviary)

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| OR1 | SDZWA Story Hub (ZOONOOZ), "Park It at Parker", on Parker Aviary: "the crested oropendolas weave their hanging nests". | 2018-10-22 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/park-it-at-parker |
| OR2 | University of the West Indies species sheet: "large, long, extravagant, pendulous baskets that are carefully woven by females out of strips of bark, coconut fibres, palm fibres or roots. They are usually 3-6 feet in length"; many nests in one tree. | undated; read 2026-12-29 | https://sta.uwi.edu/fst/lifesciences/sites/default/files/lifesciences/documents/ogatt/Psarocolius_decumanus%20-%20Crested%20Oropendola%20or%20Cornbird.pdf |
| OR3 | Wikipedia, "Crested oropendola": females about 37 cm, duller and with a minimal crest; chestnut rump, yellow outer tail, pale bill, blue eye. | read 2026-12-29 | https://en.wikipedia.org/wiki/Crested_oropendola |
| OR4 | Wikimedia Commons photos: bird in profile; nests hanging from branch ends. | 2024-08-09; 2010-08-09 | https://commons.wikimedia.org/wiki/File:Psarocolius_decumanus_nests_eucalypt.jpg |

## Changes

### 2026-12-29: a nest colony
- Source: OR1 (weaving here), OR2 (shape, size, materials).
- Before: oropendolas perched and flew in the aviary, with no nests.
- Change (`oropendolaActor`, `oropendolaNest`, `oropendolaColony`):
  - A tree by the aviary's south-west corner carries five hanging nests, four finished (1.1 m) and one half built.
  - One female strips bark from the trunk, carries it to the half-built nest and works it in for 16-28 s, then goes back for more.
  - Another drops head first into a finished nest, stays 14-26 s while it swings, and climbs out.
- Best view: the path south of the aviary, near (-18, 284), looking up.
- Check: `tests/zoo-oropendola.cjs` (15 simulated minutes, several seeds); about 60 frames per second before and after, no page errors.
- Estimates: the tree and its place, how many nests, that they nest there today, the weaving motions, all timings.
- Not done: the half-built nest does not grow; the male's display.
