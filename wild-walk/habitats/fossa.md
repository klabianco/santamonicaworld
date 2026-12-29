# Fossa

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| FO1 | SDZWA fact sheet "Fossa", Behavior & Ecology. Olfaction / scent marking: "Mark flat surfaces (from Hawkins 2003)"; "Rub the anal region onto substrates to deposit anal gland secretions"; "Males, in particular, mark vertical tree trunks". It also covers climbing ("Ascend headfirst"; "The tail is held nearly straight down") and activity ("Less active at midday"). | updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/fossa/behavior |

## Changes

### 2026-12-17: scent marking on the log
- Source: FO1.
- Before: the fossa prowled its patch, walked along its log and lay on it to doze.
- Change:
  - About half the times it walks along its log, it stops partway.
  - It lowers its hindquarters onto the wood, front legs straight, hind legs tucked forward and tail lifted a little.
  - It drags them slowly forward for about 4 s, then walks on.
- Check:
  - The first 8-minute run caught no marking: log walks come only every few minutes, at 50% each.
  - For one test run the chance was set to 100%. A side view then shows the squat on the log plainly. From path points 7-9 m away, looking down from the walkway, the fossa on its log shows, but the squat is less clear from above.
  - The chance is back at 50% in the shipped code.
  - Frame rate was 60. The route check passed.
- Estimates: how often, how long, the pose. Trunk marking and headfirst climbing aren't modelled.

### 2026-12-29: climbs a tree and comes down head first
- Sources:
  - FO1: "Scale thick trunks by jumping up, off the hind limbs"; "Forelegs hug the trunk"; "The tail is held nearly straight down"; "Descend head first"; "The forelegs and hind legs alternate".
  - FO2: San Diego Zoo, "Fossa" (undated, © 2026, read 2026-12-29), https://animals.sandiegozoo.org/animals/fossa : "flexible ankle joints help it climb down a tree headfirst!"
- Before:
  - It never climbed.
  - It wandered through the retaining wall (OpenStreetMap rail 10) and through its own log, and jumped up to 0.46 m in one frame when it hopped onto the log.
- Change:
  - A bare climbing trunk stands in its patch. More than half the time it now goes to climb instead of to the log: a crouch and a leap onto the bark, small jumps up with the tail hanging, a look round, a turn on the trunk, then down head first with the legs by turns.
  - Its patch stops short of the retaining wall. It walks round the log, lines up before hopping on, and hops smoothly.
- Check:
  - 25 simulated minutes in the real page: 11 climbs, never past the wall, largest step 0.06 m, largest turn 0.09 rad in a frame.
  - From the walkway 8.4 m away, the climb shows between the tree trunks, through or over the railing.
  - 60 fps before and after, no page errors. `tests/zoo-fossa.cjs` checks which end leads up and down, the wall, the log and the steps.
- Estimates: the trunk (its place, height and branches), how high it goes (about 2 m), how often, and all the timings. The climb is modelled on the text; no footage was used. Whether the zoo's fossa has such a trunk is not confirmed.
- Still open: leaps between branches, marking trunks.
