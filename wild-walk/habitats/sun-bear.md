# Sun Bear Forest: the sun bears

Behaviour notes for the sun bears in `wild-walk/life.js` (Sun Bear Forest section). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| B1 | San Diego Zoo, "Sun bear": "The sun bear's especially long tongue is perfectly suited for getting at honey and insects inside trees and other tight places"; its "front paws and long claws rip open trees in search of insects or sap"; claws "4-inch-long (10 centimeters)". | undated | https://animals.sandiegozoo.org/node/143 (the page the search returned) |
| B2 | Perth Zoo, "Sun Bear": the tongue "can protrude up to 25 cm". | undated | https://perthzoo.wa.gov.au/animal/sun-bear |
| B3 | San Diego Zoo, "Sun Bear": "They have a distinctive pigeon-toed walk, an adaptation to their arboreal lifestyle"; "large paws with hairless soles help them move about with ease high up in trees"; branches "make a nice place to build a nest for resting or sunbathing during the day". | undated, © 2026, read 2026-12-29 | https://animals.sandiegozoo.org/animals/sun-bear |

The SDZWA library has no sun bear fact sheet (its A-Z index lists brown and polar bears only).

## Changelog
### 2026-12-16: raking and the long tongue
- Before: at their nose-down stops the sun bears only lowered their heads.
- Change: at about half those stops a bear rakes the ground with its forepaws in turn for ~3 s (B1, claws), then pushes its muzzle in and flicks a long pink tongue in and out for ~4 s (B1, B2), raking and licking by turns until it moves on. The tongue is ~25 cm at the bears' size (B2).
- Check: a test run forced it, and a close side view showed the tongue out of the muzzle at full stretch and back in, and the forepaws reaching and pulling. From the Sun Bear Forest stop the bear was ~23 m away, where the tongue is a small pink flick; it reads better when a bear forages near the trail. Adds one hidden-most-of-the-time tongue mesh per bear. The route check passed (one earlier run stopped on a console error from a flaky page load; the rerun was clean).
- Estimates: how often, the timings (~3 licks a second), the tongue colour, and foraging the ground rather than a log: no log is modelled, and adding one would be a guess.

### 2026-12-29: pigeon-toed walk, and a real scramble onto the platform
- Before: the paws pointed straight ahead. At the top of the trunk a bear skipped 1.29 m onto the platform in one frame, and skipped back again. A scan of the whole zoo found the same fault in the lion-tailed macaques, the Allen's swamp monkeys and the bonobos (1.10-1.18 m).
- Change:
  - The paws turn inward, front ones most (B3).
  - `overEdge`/`climbOver`: the climber swings round the trunk, pulls itself over the edge, levels out and walks onto the deck. It turns, backs off and goes down tail first. All four species use it. `climbDown` settles it at the foot of the trunk.
  - Two monkeys that have been grooming now stand up before they part.
- Check:
  - 25 simulated minutes of each troop in the real yards: no jump over 12 cm in a frame by bears or bonobos.
  - The pigeon toes read from the glazed shelter when a bear forages near it. The platform is about 23 m off, so the scramble is small from there.
  - 60 fps, no page errors. `tests/zoo-climbers.cjs` checks all of this for bears, macaques and bonobos.
- Estimates: how far the paws turn (29 and 16 degrees), the route round the trunk, the timing, and going down tail first.
- Still open: a swamp monkey leaving the pool can pop 0.4 m down at a steep bit of bank (once in 25 minutes).
- Not shown: a nest of branches. No photo of one at the zoo was found.
