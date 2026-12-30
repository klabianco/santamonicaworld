# Western lowland gorillas (Gorilla Tropics)

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| WG1 | SDZWA fact sheet "Western Lowland Gorilla", Behavior & Ecology, Activity Cycle: "Morning and afternoon feeding periods with a long mid-day rest in between"; "Morning feeding is intense - at least 2 hours"; "Weather influences length of rest period (longer on cooler days); a nest is usually not constructed". | updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/westernlowlandgorilla/behavior |
| WG2 | San Diego Zoo page: "he beats his chest with cupped hands to make a loud noise, screams, bares his teeth, and then charges forward. Sometimes he breaks off branches and shakes them at the intruder." | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/gorilla |

## Changes

### 2026-12-17: the long midday rest
- Source: WG1.
- Before: any gorilla pausing to look about had a small chance (about once a minute and a bit) of lying down for 40-90 s, at any hour.
- Change:
  - Between 11:30 and 14:30 on the visitor's clock, a pausing gorilla lies down within about 10 s and naps for 3-7 minutes.
  - At other times the chance is much lower (about once in 200 s of pausing) and naps stay 40-90 s.
  - The lying pose is the existing one, and no nest is built (as WG1 says).
- Check (same page, test clock set to 12:30 and to 9:30, troop of 5 counted every 10 s for 4 minutes):
  - 12:30: 3/5 at first, then 5/5 for most of the run, ending at 3/5.
  - 9:30: 0/5 nearly throughout, with 1/5 for one minute.
  - Path view from 17 m: a mound hides much of the yard. At noon a lying gorilla shows by the white rock.
  - Frame rate was 60. The route check passed.
- Estimates: the hours, how often and how long they nap. Weather (longer rests on cool days) isn't modelled.

### 2026-12-17: the silverback slaps the ground after drumming
- Source: the same fact sheet's Agonistic Behavior: "Ritualized display beginning with series of soft hoots, escalating to climax"; "Animal rises up to bipedal position just before climax"; "Running, slapping/tearing/throwing vegetation can occur".
- Before: the silverback rose, drummed his chest for about 3 s and dropped straight back to sitting.
- Change:
  - Half the times he drums, as he comes down he slaps the ground with one hand, twice, over 1.7 s.
  - The arm swings high (about 2.3 rad) and comes down fast.
  - Each slap stirs the nearby wild birds like the drumming does.
- Check:
  - The first drum came 105 s into the test. With random numbers biased, the slap followed.
  - Side views show the drum (both arms up), then one arm raised, then on the ground.
  - From the nearest clear path point (12.5 m) a log hides his lower half, but the raised arm and body lean show over it.
  - Frame rate was 60. The route check passed.
- Estimates: the share, timing and side. Running and tearing or throwing vegetation are not modelled.

### 2026-12-29: the silverback charges
- Source: WG2 for the charge after the chest-beating; the fact sheet's "Running, slapping" quoted above.
- Before: after drumming he dropped back to sitting, sometimes slapping the ground. He never ran. His body also snapped from sitting to standing in one frame when the display began.
- Change:
  - About half the time he now charges after drumming: up to 5 m on all fours at about 4 m/s, then he pulls up, slaps the ground twice and sits.
  - `gorillaLane` picks clear ground, toward the visitor if it can, inside the fence line, away from the pool, logs, trunks and the other gorillas. If there isn't 3 m of it he doesn't charge.
  - He now rises out of the sitting pose and sinks back into it.
- Check:
  - Two runs of 90 simulated minutes at 9:30: 17 drummings each, with 6 and 8 charges, mostly 4-5 m. The nearest another gorilla came was 1.75 m between centres. In an earlier version one walked into his path (0.4 m), so he now pulls up short.
  - From a path 12 m away the run reads clearly across the open bank. Trees, the rail and the mound can hide the start or the end.
  - The largest body tilt in one frame fell from 0.77 to 0.09 rad. 60 fps before and after, no page errors.
  - `tests/zoo-hoof-primates.cjs` checks the distance, speed, contact with the ground, and that he settles again.
- Estimates: how often (half of the drummings), the speed and distance, stopping short, and running toward the visitor.
- Not shown: screaming, baring his teeth, and shaking branches.

### 2026-12-29: two youngsters romp
- Sources:
  - WG3, zoo story "Prognosis: Evolutionary", July 2, 2026 (https://sandiegozoowildlifealliance.org/story-hub/2026/07/02/prognosis-evolutionary): the five gorillas of the bachelor troop "spend much of their time chasing, wrestling, and foraging". That troop lives at the Safari Park, not the Zoo.
  - WG4, zoo story "Troop Dynamics", September 1, 2026 (https://sandiegozoowildlifealliance.org/story-hub/2026/09/01/troop-dynamics): photo caption "Njemba and Frank romp."
  - WG1, Play: "Social play - wrestling, mock biting"; "Diminishes around 6 years of age".
  - WG2: young gorillas learn "by play fighting with other youngsters"; the adults rest "while the youngsters play".
- Before: the two smaller gorillas only walked, sat, ate and napped. Only the baby played, alone.
- Change (`gorillaRomp`, `apeReach`, `apeRest` in life.js):
  - Every few minutes the two smallest walkers meet on the open bank at (-46,319). One chases the other round, then they sit down face to face, hands on each other's shoulders, swatting and dipping their muzzles to each other's necks.
  - The smaller one goes over on its back and kicks while the bigger one leans in and mouths its belly. After two or three rounds they sit apart and go back to their day.
  - They don't start if food is out or another gorilla is close, and stop early if one walks in.
- Check: `tests/zoo-gorilla-romp.cjs`, 50 simulated minutes per seed. View: the path at (-37.6,330.5), 14 m away.
- Estimates: which two play, how often and for how long, the speeds, the place, and the smaller one always being the one that goes over. No footage could be opened, so the poses come from the words above.
- Not shown: open-mouthed play faces and laughing.
- Result: 8 to 10 romps in 50 simulated minutes on each of 12 random sequences, about one every five minutes. They use (-60,313) or (-41,314) if another gorilla is on the first spot. 60.6 fps before and after, no page errors.
- Old fault fixed on the way: a piece of food left half eaten stayed "taken" for good, so the keeper never fed that yard again. After four seconds anyone may now finish it. This also covers the elephants' hay and the bear yard in areas.js that uses `scatterFeed`.
