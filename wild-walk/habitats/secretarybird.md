# The secretarybirds

Behaviour notes for the two secretarybirds (`secretaryActor`, `secretaryPreen` in `wild-walk/life.js`; yard and roam options in `areas.js`). Before this file they already walked the yard and stamped at the ground when they stopped. Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| SB1 | San Diego Zoo Wildlife Alliance Library fact sheet "Secretarybird", Behavior & Ecology, Activity Cycle: "Spend time preening and warming in the sun"; "Take breaks to preen, rest, dust bathe, and drink". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/secretarybird/behavior |
| SB2 | Same page, on pairs: "Sometimes pairs run over grassland with wings held above the back". It adds this may be pursuit of prey or a form of display. | 2026-01-14, read 2026-12-29 | https://ielc.libguides.com/sdzg/factsheets/secretarybird/behavior |
| SB3 | Zoonooz, "Standing Tall": "Often, the bird hunts with its crest feathers raised"; "The crest feathers are also raised as part of courtship and other social interactions". | 2016-02-01 | https://stories.sdzwa.org/zoonooz/standing-tall/ |
| SB4 | SB3's article: the birds have been observed "kicking piles of dung and tufts of grass to flush prey"; "The bird usually stomps on or pounds the prey to stun it before swallowing it whole." | 2016-02-01, read 2026-12-30 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/standing-tall |
| SB5 | SB1's fact sheet, Diet: grasshoppers head the list of what they eat; "Kill prey by stamping to death, then swallow it whole after prey is completely immobile". | 2026-01-14, read 2026-12-30 | https://ielc.libguides.com/sdzg/factsheets/secretarybird/diet |

## Changelog
### 2026-12-30: a hunt on foot
- Source: SB4, SB5, and SB3 for the raised crest.
- Before: the birds stamped at bare ground now and then. Nothing was caught or eaten.
- Change:
  - Every minute or two one bird walks up to one of two dry grass tufts, looks it over and kicks it three times.
  - A grasshopper leaps out. The bird strides after it, crest up and wings raised, and it usually leaps once more.
  - The bird stamps on it four to six times with the same foot, crouches, picks it up and swallows it with its head thrown back.
  - The legs now fold at the ankle joint, so a foot can come up high and the bird can crouch.
  - The step code shared with the paired run could freeze a bird that got within 45 cm of a trunk or tuft. Found while testing the hunt, and fixed.
- Where to stand: the path at about (-205.1, -37.2), 4 m from the nearer tuft.
- Check: `tests/zoo-secretary-hunt.cjs`, six seeds, 30 minutes each: 10 to 15 meals. 3 to 6 of the 16 to 18 hunts are given up when the way is blocked.
- Verified: kicking grass, the raised crest, stamping, swallowing whole, grasshoppers as food (SB3 to SB5, about the species).
- Estimates: that these two hunt wild grasshoppers in their yard, the tufts and their places, wings up in the chase, one bird at a time, how often, all timings. The grasshopper is about 7 cm long, 11 cm with legs and feelers. It is a prop, not a zoo resident, so it is not in the animal roster.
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
