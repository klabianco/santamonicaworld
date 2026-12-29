# Elephant Odyssey: the lions

Behaviour notes for the lion pride in `wild-walk/life.js` (`bigCats`, `lionGreet`, `lionCubs`, `roarLife`). Quotes are marked; everything else is an estimate.

## Sources
| ID | What | Date | Where |
|---|---|---|---|
| LI1 | SDZWA fact sheet "Lions, African and Asian", Behavior, Tactile communication: "Greeting ceremony": "Approach each other, sometimes with soft moans; then rub heads and sides of body together"; "Tails raised or draped over the other lion's back"; "Lean against each other"; head rubbing "often reciprocal between females, but not usually males"; "Males usually reserve greetings for other males". Social licking "less prevalent than head rubbing". Rest "up to 20-21 hours per day"; "Lions in zoos sleep 10-15 hours". Cubs "wrestle frequently from 2-6 months old". | last updated 2026-01-14 | https://ielc.libguides.com/sdzg/factsheets/lions/behavior |
| LI2 | San Diego Zoo Animals & Plants "Lion": "They spread their scent by rubbing their muzzle on tufts of grass or shrubs, and they rake the earth with their hind paws, as the paws have scent glands, too. Adult males also spray urine as a message." | page undated; read 2026-12-17 | https://zoo.sandiegozoo.org/animals/lion |
| LI3 | San Diego Zoo "Lion": "Lions sometimes lie around in crazy poses, such as on their backs with their feet in the air, or legs spread wide apart!"; "long bouts of lying around that total up to 21 hours!"; "If one lion yawns, grooms themself, or roars, it sets off a wave of yawning, grooming, or roaring!" | page undated, (c) 2026; read 2026-12-29 | https://animals.sandiegozoo.org/animals/lion |

## Changelog
### 2026-12-17: the lionesses greet
- Before: each lion walked, rested, yawned and groomed on its own; the male roared.
- Change:
  - Every several minutes one lioness gets up and walks over to the other where she lies. If she starts behind her, she goes round the side.
  - The two rub heads, the lying one turning her head into it (LI1).
  - Then the standing one walks on along her side, pressed close, with her tail raised over the other's back (LI1).
  - She only starts if there is room in the yard on that side. The male doesn't take part (LI1).
- Check:
  - A test run went through every phase.
  - First version: on the walk past, the standing lioness passed through the lying one (0.46 m centre to centre). The path now goes round the shoulder; closest approach 0.90 m with no overlap.
  - Views show heads together for the rub and the two side by side for the pass.
  - From the nearest path (about 11 m) the boulders hid the lionesses in this run; where they lie decides whether a visitor sees it.
  - No new meshes. The route check passed.
- Estimates: how often (every 4-8 minutes per lioness), each phase's timing, the tail pose. Social licking (LI1) is not added.

### 2026-12-17: the lioness licks her cub
- Source: the same fact sheet (https://ielc.libguides.com/sdzg/factsheets/lions/behavior, updated 2026-01-14), Communication:
  - "Social licking" ... "Any pride member can initiate a licking session"; "Cubs licked all over"; "In adults, licking typically on the head, neck, and shoulders".
  - It is more commonly observed "Between mothers and cubs" and "Between two females".
  - Photo caption: "Grooming and social licking strengthen the social bonds between pride members ... a lion cub is licked by her mother."
- Before: the cubs only played round the mother, stalked her tail, or rested by her. She never touched them.
- Change: every 2.5-5.5 minutes (first after 40-120 s), while the mother lies still and the cubs aren't playing, one cub comes to lie against her face, beside her forelegs, facing her chest. She turns her head to it and licks it in long downward strokes, mouth working, for 12-20 s, while the cub rolls a little into it. Then they go back to resting.
  - The cub always takes the side that's well inside the yard. The yard edge where lions rest is lined with boulders, and my first tries hid the cub inside one.
  - The licking stops if she gets up, a greeting starts, or the cubs start playing.
- Check:
  - Two licking bouts were seen in a 9-minute run. A view from above shows the cub lying at her face with her head turned to it and jaw working.
  - From the path 11 m away, the mother and cub can be seen lying together at the back of the yard.
  - Frame rate was 60, and the route check passed.
- Estimates: how often, how long, the stroke rate, the cub's pose. Female-to-female licking isn't added yet.

### 2026-12-17: muzzle-rubbing grass and raking the ground
- Source: LI2.
- Before: the lions walked, rested, greeted and roared, but never scent-marked.
- Change (`lionMark`, on all three lions):
  - About one stop in five, and no more than every 2.5-5 minutes, a lion that has just stopped walking lowers its head into the grass.
  - For about 4 s it rubs its muzzle and cheeks through the grass, its head swinging side to side and tilting.
  - Then it rakes the ground behind it with its hind paws, one then the other. This reuses the tiger's scrape and leaves a patch of scuffed earth behind its heels.
- Check:
  - The first marking came 124 s into the run, by the male. In the close view his head is down in the grass tufts.
  - From the nearest path point (15 m away, through the glass), boulders in the foreground hid all of him but his mane at that moment. It can be seen when he marks on the open grass.
  - Frame rate was 60. The route check passed. One of two test runs timed out loading on the busy machine.
- Estimates: how often, how long, the rub motion. The male's urine spray (also on that page) is not shown.

### 2026-12-29: asleep on their backs, feet in the air
- Source: LI3. The page is about lions in general, not a dated sighting of this pride.
- Before: a resting lion always lay on its belly with its head up.
- Change (`lionNap`, `lionBelly`, all three adults): every few minutes a lion that is lying down rolls right over and stays on its back for 35-85 s, forepaws limp in the air, hind legs flopped wide, head tipped to one side. A paw twitches now and then. Then it rolls back onto its belly.
  - The male's mane props his chest up, so he lies tilted with his rump on the ground.
  - A lion won't walk off or be greeted by a lioness in the middle of a nap.
- Check:
  - In 20 simulated minutes the three lions took 13 naps, about 19% of their time. In 11 of the 13, at least one spot on the nearby path had a clear line to the lion, 4-18 m away.
  - `tests/zoo-mammals.cjs` measures the roll on flat ground, both ways, for the male and a lioness: paws and tail never sink more than 5 cm, the lioness's back stays within a few cm of the ground, and up to 9 cm of the male's mane squashes under him.
  - First version: it never played, because the check for "lying down" was set lower than a lion can lie. Then the male's mane sank 20 cm and his rump hovered. Both fixed.
  - 60 fps before and after, no page errors.
- Estimates: how often, how long, which way they roll, the leg angles, the twitch. Their eyes stay open; the cat model has no eyelids.

### 2026-12-29: yawns, grooming and roars spread through the pride
- Source: LI3 (the "wave" quote). SDZWA fact sheet "Lions" (https://ielc.libguides.com/sdzg/factsheets/lions/behavior, updated 2026-12-29): lions "Typically roar while standing" but "Can produce in any body position".
- Before: each lion yawned and groomed on its own clock, and only the male roared.
- Change (`prideWave`): when an adult starts a yawn or a roar, or about one time in three when it starts grooming, the others that are lying down and free catch it 1-8 s later, the nearest first. The cubs catch yawns and grooming but don't roar or start a wave. Lionesses roar only when they join the male.
- Check, one simulated hour each (the old version with the same counters added):
  - Yawns shared by two or more lions within 9 s: 11 before, 23 after. Most lions in one wave: 2 before, 5 after.
  - Shared grooming: 36 before, 60 after. Shared roars: 0 before, 7 after.
  - Two lions yawning at once were filmed from the path 5.7 m away. In the roar filmed from 13.6 m, boulders hid all but the heads.
  - 60 fps before and after, no page errors. `tests/zoo-mammals.cjs` checks that all three reach the lionesses.
- Estimates: the delays, how often grooming spreads, that lionesses never start a roar. They roar lying down here. There is no sound.
