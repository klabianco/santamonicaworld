# Desert Dunes: the fennec fox

Behaviour notes for the fennec fox (`fennecFox` in `wild-walk/life.js`; placed in `desertDunes` in `areas.js`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| F1 | San Diego Zoo Wildlife Alliance Library fact sheet "Fennec Fox", Behavior & Ecology: "Primarily nocturnal; use dens during the day"; Grooming: "Lick forepaws to groom head, like a cat (Rosevear 1974)". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/fennec-fox/behavior |
| F2 | Same fact sheet, Physical Characteristics: "Largest ears of any canid ... relative to body size"; tympanic bullae "Provide exceptional hearing". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/fennec-fox/characteristics |

## Changelog
### 2026-12-17: a live, grooming fox where visitors can see it
- Before:
  - The fox was a static model at (163.5, 476.5).
  - From the nearest path point (10 m away) it was completely hidden behind the yard's plants.
- Change:
  - It is now an animated actor, resting in the day (F1), chin up and breathing.
  - Every 45-105 s it grooms like a cat (F1). It lifts a forepaw to its muzzle and licks it for about 5 s with the head down. Then it makes about three strokes, the paw sweeping up beside the face as the head dips and tilts into it. Then it settles.
  - Its big ears (F2) turn one at a time every few seconds.
  - Moved to (170.5, 472.3) by the yard's north edge, the spot a visitor can see past the plants. It was chosen by searching yard points for a clear line of sight from a path point. The old spot was already a guess.
- Check:
  - From the nearest clear path point (4.3 m) the whole fox is in view on the sand.
  - The paw at the muzzle and the head dip show from there.
  - The first grooming started 44-53 s into the test runs.
  - Frame rate was 60. The route check passed.
- Estimates: where it lies, how often and how long it grooms, the strokes, the ear turns. The night activity, panting, sunbathing and cleaning inside the ears with the hind feet (F1, F2) are not modelled.
