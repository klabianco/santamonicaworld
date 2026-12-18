# Desert Dunes: the fennec fox

Behaviour notes for the fennec fox (`fennecFox` in `wild-walk/life.js`; placed in `desertDunes` in `areas.js`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| F1 | San Diego Zoo Wildlife Alliance Library fact sheet "Fennec Fox", Behavior & Ecology: "Primarily nocturnal; use dens during the day"; Grooming: "Lick forepaws to groom head, like a cat (Rosevear 1974)". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/fennec-fox/behavior |
| F2 | Same fact sheet, Physical Characteristics: "Largest ears of any canid ... relative to body size"; tympanic bullae "Provide exceptional hearing". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/fennec-fox/characteristics |
| F3 | Same fact sheet, Behavior & Ecology, Activity Cycle: "Primarily nocturnal; use dens during the day"; "Peak activity period: 19:00 to 05:00"; "Very active after dusk"; "Also active before sunrise". | read 2026-12-18 | https://ielc.libguides.com/sdzg/factsheets/fennec-fox/behavior |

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

### 2026-12-18: up and trotting about after dusk
- Source: F3.
- Before: the fox lay resting and grooming at all hours, and it had no legs.
- Change (`fennecAwake`, `fennecRun`):
  - The fox now has four slim legs, hidden while it lies.
  - Once the real San Diego sun is below about 3 degrees (before 07:00 or from 17:00 when the host gives no sun), it stands and trots about the yard at about 1.1 m/s with the diagonal legs moving together.
  - Every 2-6 m it stops for 1.5-6 s to sniff the sand, head down and ears turning, then trots on.
  - It keeps at least 0.25 m clear of the dunes, boulders and prairie-dog mounds, and 0.9 m inside the yard edge.
  - Once the sun is back up, it trots home and lies down in its old place.
- Check (clock set to 18:30, then 12:30):
  - In 90 s it trotted 43.5 m and sniffed 54% of the time. It never left the yard and came no closer than 0.41 m to a mound.
  - The standing fox's body sits 0.08 m higher than when lying, so its feet are at ground level.
  - When the clock moved to noon, it was home and lying down 12 s later.
  - From the nearest clear path point (7 m), the trotting fox was partly behind grass at the moment of capture. From 4.5 m the lying fox shows clearly.
  - The first version floated the fox upward (it re-read its own height every frame). That was fixed before shipping.
  - Frame rate was 60.
  - Route check: three tries before the push failed with load errors ("THREE is not defined", "GiraffeView is not defined", "ZooVenues is not defined") after a dropped connection on the overloaded local test server. The fox shipped on that run by mistake. A rerun right after passed with no errors.
- Estimates: the sun angle it wakes at, the speeds, how often it stops, the leg build, the mound clearances (the mounds' sizes are copied by hand from `desertDunes`). Dusk falls around the zoo's winter closing time, so few visitors would see it.
