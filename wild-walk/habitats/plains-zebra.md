# Eagle Trail plains: the zebras

Behaviour notes for the plains zebras (`plainsHerd`, `zebraRub` in `wild-walk/life.js`; yard props in `areas.js` `africanPlains`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| Z1 | San Diego Zoo Wildlife Alliance Library fact sheet "Plains Zebra", Behavior & Ecology, Other Behaviors: "Dust bath ... Roll onto the back in the dust"; "Rub head and body against objects (Estes 2012)"; "Trees, rocks, and termite mounds used to scratch". Social grooming: "Mutually clean one another's coat and mane". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/plains_zebra/behavior |

## Changelog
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
