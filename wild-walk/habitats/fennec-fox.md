# Desert Dunes: the fennec fox

Behaviour notes for the fennec fox (`fennecFox` in `wild-walk/life.js`; placed in `desertDunes` in `areas.js`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| F1 | San Diego Zoo Wildlife Alliance Library fact sheet "Fennec Fox", Behavior & Ecology: "Primarily nocturnal; use dens during the day"; Grooming: "Lick forepaws to groom head, like a cat (Rosevear 1974)". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/fennec-fox/behavior |
| F2 | Same fact sheet, Physical Characteristics: "Largest ears of any canid ... relative to body size"; tympanic bullae "Provide exceptional hearing". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/fennec-fox/characteristics |
| F3 | Same fact sheet, Behavior & Ecology, Activity Cycle: "Primarily nocturnal; use dens during the day"; "Peak activity period: 19:00 to 05:00"; "Very active after dusk"; "Also active before sunrise". | read 2026-12-18 | https://ielc.libguides.com/sdzg/factsheets/fennec-fox/behavior |
| F4 | SDZWA Story Hub, "New 'Kits' on the Block" (Peggy Scott): "Last month, the Zoo's Denny Sanford Wildlife Explorers Basecamp welcomed two new fennec foxes. The one-year-old brothers, Pluto and Apollo"; in Desert Dunes; "The brothers have been choosing to spend their days in their habitat and can often be found in one of the high planters, where they can keep an eye on their surroundings"; "both enjoy digging and sunbathing". Its photos show a fox sitting upright on a rock ledge in the sun with its eyes shut and nose lifted, a tan back, a pale face and legs, and very wide ears. | 2026-12-08 | https://sandiegozoowildlifealliance.org/story-hub/2026/12/08/new-kits-block |
| F5 | Fact sheet as F1, Locomotion: "Use front feet to push sand between spread hind feet (Gauthier-Pilters 1967)"; "Burrow quickly"; "Can leap vertically at least 0.6 m (2 ft)". | read 2026-12-29 | https://ielc.libguides.com/sdzg/factsheets/fennec-fox/behavior |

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

### 2026-12-29: two brothers, one on the high planter
- Source: F4.
- Before: one fox, lying on the sand, with narrow ears and one flat colour.
- Change (`fennecBrother`, `fennecSit`, `fennecActor`):
  - A second fox spends the day on a raised rock planter with sand, stones and grass. It is about 1 m above the sand, near a visitor's eye height.
  - He sits up and looks about, ears turning. Then he shuts his eyes and lifts his nose toward the sun, or lies down for a while.
  - At dusk he hops down by a boulder and trots about like his brother. In the morning he climbs back.
  - They never touch: the closest pass over six test nights was 36 cm, centre to centre.
  - Both foxes have wider ears, tan backs and eyes that close.
- Check:
  - From the path (4 m) he shows above the rail, sitting, sunning and lying. The first fox is still in view on the sand.
  - About 60 fps before and after, no page errors.
  - `tests/zoo-path-canopies.cjs` follows both through a night and the next day: no rock or fence crossed, and he ends exactly where he started. It was run with six random seeds. Early versions left him stuck behind his resting brother, so the first fox now rests at (221.15, 451.2).
- Verified: two brothers in Desert Dunes, days spent in the high planters, keeping watch, sunbathing, the sitting pose and coat.
- Estimates: which planter, its shape, size and place, the boulder step, how long each spell lasts, and coming down at dusk. We do not show which brother is which.
- Not shown: inside the burrows. Digging came in the next change.

### 2026-12-29: digging by day
- Source: F4, F5.
- Before: the fox on the sand only lay and groomed until dusk.
- Change (`fennecDig`, `fennecSand`, `fennecHollow`):
  - Every minute or two he stands, turns side-on to the rail and digs. His chest goes down and his nose into the hollow. The forepaws go in turn and throw sand back between his spread hind feet.
  - He digs for 2 to 4 seconds, lifts his head to listen, and digs again, three to five times. Then he turns round and lies down.
  - A shallow scrape stays in the sand, with loose sand round it and behind it.
- Check:
  - From the rail, about 3 m away, the digging, the flying sand and the scrape show.
  - About 60 fps, no page errors. `tests/zoo-path-canopies.cjs` follows three digging spells and checks that the sand is cleared away.
- Verified: both foxes enjoy digging (F4) and the paw technique (F5). F5 also supports the hops to the planter, which are about 0.5 m each.
- Estimates: how often and how long he digs, the pauses, the size and place of the scrape.

### 2026-12-29: a fox that could freeze on its way home
- Fault: in the morning, a fox whose straight way home just grazed a rock stopped, chose the same line again, and stood there for good.
- Fix: once blocked, it goes round by another spot first.
- Check: `tests/zoo-path-canopies.cjs` with 14 random sequences. The one that froze (seed 853 after the hyrax young were added) now digs three times by day.

### 2026-12-30: no more stand-offs at night
- Rarely, the two foxes met in a corner and stood facing each other until morning, because each only looked for places past the other. Now a fox that close to its brother steps away first. Found by `tests/zoo-path-canopies.cjs`: 27 m walked in the night instead of 110-130 m.
