# Eagle Trail plains: the zebras

Behaviour notes for the plains zebras (`plainsHerd`, `zebraRub` in `wild-walk/life.js`; yard props in `areas.js` `africanPlains`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| Z1 | San Diego Zoo Wildlife Alliance Library fact sheet "Plains Zebra", Behavior & Ecology, Other Behaviors: "Dust bath ... Roll onto the back in the dust"; "Rub head and body against objects (Estes 2012)"; "Trees, rocks, and termite mounds used to scratch". Social grooming: "Mutually clean one another's coat and mane". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/plains_zebra/behavior |
| Z2 | Same fact sheet, same page, read 2026-12-29. Social grooming: "Pair stands head-to-tail or looking over one another's shoulder"; "Head rests on partner's back"; "Tails swish flies from partner". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/plains_zebra/behavior |
| Z3 | San Diego Zoo zebra page: "You might see two zebras standing head to back, apparently biting each other, but they are really only nibbling". | undated (read 2026-12-29) | https://animals.sandiegozoo.org/animals/zebra |

## Changelog
### 2026-12-29: resting with their heads on each other's backs
- Source: Z2.
- Before: pairs stood head to tail and nibbled, but never rested their heads.
- Change (`pairWalk`, `pairRest`, in `plainsHerd`):
  - An idle zebra walks round a herd-mate and stands close beside it, facing the other way.
  - Each lifts its head over and lowers its chin onto the other's back. They stay for 1 to 2.5 minutes, tails flicking by each other's faces.
  - A herd spook, or no clear way in, ends it. Other adults keep their distance.
  - Both plains herds now favour the side of their yard nearer the path.
- Fixed: a zebra scratching on an acacia could walk off to groom, then snap back up to 9 m to its tree.
- Best view: the path on the south side of the yard, near (-335.6, 424.3).
- Check:
  - 5, 6 and 7 rests in three runs of 20 simulated minutes, mostly 5 to 18 m from a path (one at 28 m). Other adults stayed at least 2 m away.
  - The herd's average distance from a path went from 20 m to 9-13 m.
  - About 60 frames per second before and after, no page errors.
  - `tests/zoo-hoof-primates.cjs` follows a pair.
- Estimates: how often, how long, how close they stand, the tail rhythm, and that the herd likes the path side. Nothing was found about how this zoo's own zebras rest.

### 2026-12-17: scratching on the acacias
- Before: zebras grazed, walked, dust-bathed, groomed each other and spooked, but never used the yard's trees.
- Change:
  - Now and then (about one chance in 150 s while standing idle) a zebra walks to the nearest of its yard's three acacias within 15 m.
  - It stands side-on with its flank against the trunk and rubs back and forth along it for 10-20 s (Z1): about ±0.22 m, leaning in, neck turned to the bark, tail swishing.
  - A herd spook breaks it off.
  - `areas.js` now records the acacia positions it already places (`p.trees`). The shared seeded `R()` is called the same number of times.
- Check:
  - With the test's random numbers biased, a zebra walked to the acacia at (-310.3,405.7).
  - It stood with its centre 0.64 m from the trunk (zebra half-width 0.36 + trunk 0.22), leaning 0.1 rad.
  - Over 5 s it swayed about 0.4 m along its length.
  - Side and rear views show the flank against the trunk.
  - From the nearest path point (25 m) only the zebra's head shows above a rock in front of it.
  - Frame rate was 60. The route check passed.
- Estimates: how often, how long, the sway and lean. Rocks and termite mounds (Z1) are not used.
