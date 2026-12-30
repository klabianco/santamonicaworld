# Tasmanian devils

## Sources

| ID | What | Date | Where |
|---|---|---|---|
| TD1 | SDZWA fact sheet "Tasmanian Devil", Behavior & Ecology, Activity Cycle: "Usually nocturnal; will come out during the day to lie in sun". Communication also lists the "Gape - jaws held open for a few seconds, then slowly closed" (already in the walk). | updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/tasmaniandevil/behavior |
| TD2 | San Diego Zoo "Tasmanian devil": "the famous gape, or yawn, of the Tasmanian devil looks threatening" but "is more likely to express fear and uncertainty than aggression"; "the sneeze may come before a fight between devils"; "their ears flush red!" (after a nose-to-nose confrontation) | page undated, (c) 2026; read 2026-12-29 | https://animals.sandiegozoo.org/animals/tasmanian-devil |
| TD3 | The TD1 fact sheet, fighting: "the pair stood on hind limbs, pressing fore paws on opponent's shoulders or chest, and engaged in jaw wrestling"; "raises up off the ground on tail and hind limbs" | updated 2026-01-14 | as TD1 |
| TD4 | San Diego Zoo story "Wildlife-Style Feasts": "While they are mostly solitary individuals, these energetic marsupials often feed together in groups to finish off a carcass", with "growls, fierce snarls, and high-pitched screams to establish dominance" | 2024-11-06 | https://sandiegozoowildlifealliance.org/story-hub/2024/11/06/wildlife-style-feasts |
| TD5 | The TD1 fact sheet: "Devils are solitary but feed communally"; feeding clashes seldom led to contact; "After hunger is satisfied, they yield to newcomer". Its diet page: they leave "skin and larger dense bones" | updated 2026-01-14 | as TD1, and https://ielc.libguides.com/sdzg/factsheets/tasmaniandevil/diet |

## Changes

### 2026-12-17: lying in the sun
- Source: TD1.
- Before: the two devils roamed almost nonstop, with 1-5 s stops, and gaped now and then.
- Change:
  - About one stop in three, a devil flops flat on its belly, forelegs stretched out in front, hind legs out behind, chin low.
  - It lies there 40-120 s, then gets up and roams again.
  - It can still gape while lying there.
- Check:
  - A close view shows the flat sprawl.
  - From a path point 5.8 m away, with a clear line of sight, the devil lying in the yard reads plainly.
  - A second path point 5.1 m away is half blocked by the low wall when the devil faces it.
  - Frame rate was 60. The route check passed.
- Estimates: how often, how long, the pose. The fact sheet's "lie down" display (belly down, legs front and back) is a contest posture at food. The same flat pose is used here for sunning.

### 2026-12-29: the face-off
- Source: TD2, TD3. They describe devils in general, not a dated sighting at the zoo.
- Before: the two devils roamed, sunned and gaped separately, and never met.
- Change (`devilPair`, `devilSpar`), every 3-6 minutes, first after 40-100 s:
  - One devil walks up to the other and they stand nose to nose. Their ears flush red. Each jerks its head in a sneeze, then each gapes.
  - Three times in four they then stand up on their hind legs and tails, forepaws on each other, and wrestle with open jaws for 6-10 s.
  - One, picked at random, turns and trots about 3 m away. The ears fade over about 25 s.
  - It only starts where there is room, away from the log, the mound and trunks. Grass tufts aren't avoided and can hide part of it.
- Check:
  - In 30 simulated minutes there were 5-7 face-offs (three runs), 4-7 of them with a stand-up wrestle.
  - From the path it was seen 6.5 m away over the low wall, and 6.7 m away through the devils' window.
  - First version: a devil called up from sunbathing popped 6 cm to its feet in one frame. It now stands up first. The largest step is 2 cm.
  - `tests/zoo-marsupials.cjs` runs the face-off on flat ground: they gape, flush, stand up, and don't jump or sink.
  - 60 fps before and after, no page errors.
- Estimates: how often, every timing, the shade of red, how fast the ears fade, that both sneeze, how a fight is decided. The screeching isn't there: the zoo has no sound.

### 2026-12-30: the shared meal
- Source: TD4, TD5. They describe the species, not a dated sighting of these two devils.
- Before: the devils never ate.
- Change (`devilRibs`, `devilDine`, `devilMeal`):
  - A rack of ribs lies in the open, 4.5 m from the path. Best view: near (181.4, -2.0), over the low wall.
  - The devils come to opposite ends and gnaw, lifting their heads to chew. Now and then both grip it and tug it to and fro with their paws planted. Then they stop and gape at each other, ears flushing.
  - After 50-80 s one gives way and trots off. The other eats on for a while.
  - The first try is 15-40 s after they appear, once both have a clear way to the food. Meals and face-offs then take turns.
  - A yawn, nap or meal that interrupted another used to snap a devil's head round in one frame. Head speed is now capped.
  - The meat wears down over about four meals. The bones stay. A new rack appears only when the visitor is over 30 m away.
- Check: `tests/zoo-marsupials.cjs` follows 25 minutes: planted paws, mouths at the ends of the rack, heads apart, no jumps or sinking.
- Estimates: that the food is ribs, its size and place, every timing, the tugging (TD4 and TD5 don't mention it), and that they eat by day. The zoo's own feeding times and menu were not found. The screaming is silent: the zoo walk has no sound yet.
