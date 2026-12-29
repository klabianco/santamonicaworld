# The secretarybirds

Behaviour notes for the two secretarybirds (`secretaryActor`, `secretaryPreen` in `wild-walk/life.js`; yard and roam options in `areas.js`). Before this file they already walked the yard and stamped at the ground when they stopped. Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| SB1 | San Diego Zoo Wildlife Alliance Library fact sheet "Secretarybird", Behavior & Ecology, Activity Cycle: "Spend time preening and warming in the sun"; "Take breaks to preen, rest, dust bathe, and drink". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/secretarybird/behavior |
| SB2 | Same page, on pairs: "Sometimes pairs run over grassland with wings held above the back". It adds this may be pursuit of prey or a form of display. | 2026-01-14, read 2026-12-29 | https://ielc.libguides.com/sdzg/factsheets/secretarybird/behavior |
| SB3 | Zoonooz, "Standing Tall": "Often, the bird hunts with its crest feathers raised"; "The crest feathers are also raised as part of courtship and other social interactions". | 2016-02-01 | https://stories.sdzwa.org/zoonooz/standing-tall/ |

## Changelog
### 2026-12-17: preening breaks
- Before: a stopped bird stamped or looked about, head upright.
- Change:
  - About a quarter of the times a bird stops, it stands and preens for 8-14 s (SB1).
  - The neck bends down and round (about 1.25 rad down, 2.5 rad round) so the bill reaches back into one wing's feathers, nibbling.
  - Every few seconds it may switch sides.
  - Walking off ends it.
- Check:
  - The first preen started 37 s into the test, with the head at 1.23 / 2.6 rad.
  - Close side view: before, head upright; during, head turned back into the shoulder feathers.
  - From the nearest clear path point (3.1 m) the bent-back neck reads plainly.
  - Over 60 s, one of the two birds was preening in 36% of samples.
  - Frame rate was 60. The route check passed.
- Estimates: how often, how long, the nibble motion. Sunning, dust bathing and panting (SB1) are not modelled.

### 2026-12-29: the pair runs with wings raised, and the crest lifts
- Before: the wings were part of the body and never opened. The crest never moved. The birds only strolled.
- Change:
  - Every 2-4 minutes the two run the length of the yard side by side, wings held up over the back (SB2). They usually run back again.
  - The crest fans up during the run and whenever a bird stamps (SB3).
  - They steer round trunks, the yard's edge and each other.
- Check:
  - From the path 4.0 m away, the pair crosses the view with wings and crest up. Before and after compared.
  - 15 simulated minutes: 9 wing openings, never outside the yard, at least 0.95 m apart while running, top speed 2.6 m/s, no bird stuck.
  - Frame rate was 60 before and during the run. The bird, roster, habitat and route tests passed.
- Verified: pairs run like this in grassland, and the crest lifts when hunting and in social moments. Neither source says the San Diego Zoo's own two birds do the run.
- Estimates: how often, speed, distance, spacing, the wing angle, and the open wing's shape and colours (pale grey in front, black flight feathers).
