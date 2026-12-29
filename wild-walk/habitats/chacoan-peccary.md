# The Chacoan peccaries

Behaviour notes for the three Chacoan peccaries (`pigActor`, `peccaryRub` in `wild-walk/life.js`; yard and herd in `areas.js`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| P1 | San Diego Zoo Wildlife Alliance Library fact sheet "Chacoan Peccary", Behavior & Ecology, Olfactory signals: "herd members often scent mark one another. This mutual rubbing is done as two animals stand side-by-side, in opposite direction, and each simultaneously rubs one cheek on the other's scent gland." Activity: "Adults rest in the shade ... during the heat of the day, spending the time lying close to herd members, rolling in the dirt, nuzzling each other, or grooming". | Last Updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/chacoanpeccary/behavior |
| P2 | San Diego Zoo peccary page: "They are known for their frisky hopping behavior, leaping and running in circles."; "Visitors can experience Chacoan peccaries at the San Diego Zoo." | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/peccary |
| P3 | The same page as P2: peccaries "rub each other in greeting, groom and scratch each other, and lay close together when resting." | undated, read 2026-12-29 | https://animals.sandiegozoo.org/animals/peccary |

## Changelog
### 2026-12-29: lying close together at midday
- Source: P3, and P1 for the time and the shade.
- Before: the peccaries never lay down.
- Change (`peccaryNap`, `treeShade`):
  - Between 11:00 and 15:00 the herd files over to a shaded patch by the west path. They fold down side by side, front knees first, and rest 2.5-4.5 minutes.
  - They doze with their chins low. Now and then one looks up or nuzzles its neighbour.
  - Then they get up and carry on as usual for a minute or two before the next rest.
  - The patch was found by testing many places for open ground, tree shade and a clear view from the path.
  - Also fixed: a peccary walking up for a cheek rub sometimes went straight through its partner. It now takes the near side.
- Best view: the path on the west side of the yard, near (-303.6, 290.0), about 5 m away.
- Check:
  - 4 to 6 rests in each run of 20 simulated minutes, lying together a bit over half the time.
  - The rendered tree shadow falls on the herd in the test light. The shade isn't recomputed for other sun positions beyond choosing the best of four places.
  - About 60 frames per second, no page errors.
  - First tries: they lay behind tall plants, then with their rumps to the path, and the nuzzling barely showed. Two can still brush past each other for a moment when walking.
  - `tests/zoo-peccary.cjs` covers midday and morning.
- Estimates: the hours, how long and how often, the order they lie in, the poses, and this patch.
### 2026-12-29: a frolic
- Source: P2.
- Before: the peccaries walked, grazed and rubbed cheeks, and never ran.
- Change (`peccaryFrisk`, `peccaryRing`):
  - About once a minute or two one peccary hops twice on the spot, turning in the air, then bounds round a circle 1.3-2.5 times.
  - It ends with one more hop and a shake of the head. The others stand and watch. Sometimes another starts soon after.
  - It only starts where the whole circle is clear of the fence, trees and other animals, and pulls up if something gets in the way.
  - The pale collar now lies on the coat; it used to be mostly buried, leaving a stick on each shoulder.
- Best view: the path on the west side of the yard, near (-303.6, 289.6).
- Check:
  - Close side views of the hops and the bound, and two eye-level views from the path about 8 m away.
  - About 60 frames per second before and after, no page errors.
  - `tests/zoo-hoof-primates.cjs` follows three peccaries for 20 simulated minutes.
- Estimates: how often and how long, the circle (about 4 m across), the speed (up to 2.7 m/s), the hop height (about 15 cm), the head shake, and the others watching. P2 describes peccaries in general and does not say how often adults do this.
### 2026-12-17: mutual cheek rubbing
- Before: the three peccaries walked and grazed independently.
- Change:
  - Now and then (about one chance in 70 s for an idle animal) a peccary walks up beside a resting herd-mate within 6 m and turns to stand head to tail with it.
  - The two rub their cheeks on each other's rump for 8-15 s, heads turned in and working side to side (P1). Then they wander off.
  - Neither walks away mid-rub.
- Check:
  - With the test's random numbers biased, a pair formed: centres 0.52 m apart, facing 3.13 rad apart (opposite).
  - The close side view shows each head at the other's rump.
  - From the nearest clear path point (6.6 m) the pair is plainly visible side by side.
  - 15 s later both were back to grazing/walking.
  - Frame rate was 60. The route check passed.
- Estimates: how often, how long, the spacing, the rubbing motion. Dust rolling and the scent-gland "squirt" (P1) are not modelled.
