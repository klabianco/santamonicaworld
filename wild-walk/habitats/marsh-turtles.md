# Marsh Meadows: wood and spotted turtles

Notes for `basecampTurtle` and `marshTurtles` in `wild-walk/areas.js`. Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| MT1 | San Diego Zoo Wildlife Alliance, "Shell Game": "Spotted turtles and wood turtles are two species that call the Marsh Meadows habitat at Wildlife Explorers Basecamp home. The group of spotted turtles have settled into their home very well; they are growing and have already welcomed three offspring." "They are usually seen swimming and interacting with other turtles in the habitat or basking on logs, in the sunshine." | 2024-09-02 | https://sandiegozoowildlifealliance.org/story-hub/2024/09/02/shell-game |
| MT2 | The photos in MT1: a smooth black shell with small scattered yellow spots and thin pale seams; a brown, ridged wood turtle shell with orange on the neck and legs; necks stretched up. | 2024-09-02 | same page |
| MT3 | ZOONOOZ, "Soaking Up the Sun": "Lying flat on their plastron (bottom shell), sticking their head out, stretching their legs and splaying their feet as wide as possible helps them maximize their exposure to the sun. Fresh water turtles, like the Pacific pond turtle above, may even climb on top of each other in an effort to get the best sunbathing spot." | 2019-06-25 | https://sandiegozoowildlifealliance.org/story-hub/zoonooz/soaking-up-the-sun |

## Changelog
### 2026-12-29: a young turtle basks on a bigger one's back
- Source: MT1, MT2, MT3.
- Before: one spotted turtle and two wood turtles, each alone on its spot, standing stiffly. The shells were bumpy, with the yellow spots in a grid.
- Change:
  - The spotted turtles are now a group of three, one of them young.
  - The young one plods along the log, scrambles up the wood turtle's shell and basks on top for 1.5 to 3 minutes. Then it climbs down, swims and does it again. The wood turtle draws its head in while it is climbed on, and stays put until the other is off.
  - Basking turtles lie flat with the neck out and up and the legs stretched and spread (MT3).
  - They slip down the log's side into the water, paddle with their backs awash, keep clear of each other and haul out again. At night they stay in the water.
  - Both shells were rebuilt from the photos (MT2).
- Where to stand: the glass walk down to Cool Critters, near (212, 466.5). The log is about 2 m away on the entrance side.
- Check:
  - `tests/zoo-marsh-turtles.cjs` follows the log for 50 simulated minutes by day and by night, on six random sequences. The young one climbs up 11 to 13 times and is on top a little over half the time. Nothing jumps, nobody leaves while sat on, and swimmers do not collide.
  - That test found two faults, fixed before shipping: at the start the wood turtle could swim away from under the young one, and turtles jumped 2 cm as they began to haul out.
  - Before and after from the walk; about 60 frames per second in both, no page errors. Checked in the standalone preview, not the full game.
- Verified: both species, the group with offspring, basking on logs (MT1), the basking pose, and that freshwater turtles climb on each other for the best spot (MT3).
- Estimates: that a spotted turtle climbs on a wood turtle here (MT3 names a different species and no exhibit), three spotted turtles, their sizes, the log and seats, all speeds and timings, the drawn-in head, nights in the water.

### 2026-12-30: off the bank
- A turtle that was blocked could swim on without checking the bank, and once came 1 cm nearer than it should. It now checks, and tries an angle to either side.
